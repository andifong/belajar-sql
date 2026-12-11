import type { SqlJsStatic } from 'sql.js';
import type { Latihan } from '../../content';
import { cekPerubahan } from '../../lib/checker/mutation';
import { bacaStruktur, type StrukturTabel } from '../../lib/checker/schema-diff';
import { cekHasil } from '../../lib/checker/select';
import { createDb, runQuery, type Database, type QueryResult } from '../../lib/db';
import { bacaSkema } from '../../lib/db/schema';
import type { KonteksError } from '../../lib/errors';
import type { DataDiff } from '../results/DiffView';

/** Query yang error beserta nama tabel/kolom yang ada, untuk saran perbaikan salah ketik. */
function konteksError(db: Database, sql: string): KonteksError {
  const skema = bacaSkema(db);
  return { sql, tabel: Object.keys(skema), kolom: [...new Set(Object.values(skema).flat())] };
}

/** Keadaan tabel target sesudah query dijalankan, untuk latihan yang mengubah atau membuat tabel. */
export type TabelSesudah =
  | { jenis: 'isi'; nama: string; result: QueryResult }
  | { jenis: 'struktur'; nama: string; struktur: StrukturTabel }
  | {
      jenis: 'tidakAda';
      nama: string;
      /** true bila tabel ada di data contoh, lalu terhapus oleh query. */ terhapus: boolean;
    };

export type HasilJalan = {
  result: QueryResult;
  konteks?: KonteksError;
  tabelSesudah?: TabelSesudah;
};

/** Tabel yang dilihat sesudah query: isinya (`ubah`) atau strukturnya (`buat`). */
export type TabelLihat = { jenis: 'ubah' | 'buat'; tabel: string };

/**
 * Menjalankan query di database contoh yang baru dan bersih, jadi perubahan dari percobaan
 * sebelumnya tidak terbawa. Bila `lihat` diisi, keadaan tabel itu sesudah query ikut dibaca:
 * isinya (`ubah`, hanya bila query bukan SELECT) atau strukturnya (`buat`).
 */
export function jalankanBersih(SQL: SqlJsStatic, sql: string, lihat?: TabelLihat): HasilJalan {
  const db = createDb(SQL);
  try {
    const result = runQuery(db, sql);
    if (!result.ok) return { result, konteks: konteksError(db, sql) };
    if (!lihat || (lihat.jenis === 'ubah' && result.kolom.length > 0)) return { result };

    const nama = lihat.tabel;
    const struktur = bacaStruktur(db, nama);
    if (!struktur) {
      // Untuk `buat`, tabel yang belum dibuat cukup disebut bila query-nya memang perintah perubahan.
      if (lihat.jenis === 'buat' && result.kolom.length > 0) return { result };
      return {
        result,
        tabelSesudah: { jenis: 'tidakAda', nama, terhapus: adaDiDataContoh(SQL, nama) },
      };
    }
    if (lihat.jenis === 'buat')
      return { result, tabelSesudah: { jenis: 'struktur', nama, struktur } };
    const isi = runQuery(db, `SELECT * FROM "${nama.replace(/"/g, '""')}"`);
    return { result, tabelSesudah: { jenis: 'isi', nama, result: isi } };
  } finally {
    db.close();
  }
}

function adaDiDataContoh(SQL: SqlJsStatic, tabel: string): boolean {
  const db = createDb(SQL);
  try {
    return bacaStruktur(db, tabel) !== null;
  } finally {
    db.close();
  }
}

export type HasilCekJawaban =
  | { status: 'error'; error: string; konteks?: KonteksError }
  | { status: 'benar' }
  | { status: 'salah'; diff: DataDiff };

/** Menjalankan query di database bersih. Query kunci yang error adalah bug konten, jadi dilempar. */
function hasilKunci(SQL: SqlJsStatic, sqlKunci: string) {
  const db = createDb(SQL);
  try {
    const r = runQuery(db, sqlKunci);
    if (!r.ok) throw new Error(`Query kunci error: ${r.error}`);
    return r;
  } finally {
    db.close();
  }
}

/**
 * Memeriksa jawaban sebuah latihan. Query pengguna dan query kunci masing-masing dijalankan di
 * database contoh yang bersih, jadi data yang dirusak saat mencoba tidak membuat jawaban benar ditolak.
 */
export function cekJawaban(SQL: SqlJsStatic, latihan: Latihan, sql: string): HasilCekJawaban {
  try {
    if (latihan.jenis === 'select') {
      const db = createDb(SQL);
      let pengguna: QueryResult;
      try {
        pengguna = runQuery(db, sql);
        if (!pengguna.ok)
          return { status: 'error', error: pengguna.error, konteks: konteksError(db, sql) };
      } finally {
        db.close();
      }
      const kunci = hasilKunci(SQL, latihan.kunci);
      const { benar, perbedaan } = cekHasil(pengguna, kunci, { cekUrutan: latihan.cekUrutan });
      if (benar) return { status: 'benar' };
      return {
        status: 'salah',
        diff: {
          jenis: 'select',
          kolomKunci: kunci.kolom,
          kolomPengguna: pengguna.kolom,
          perbedaan,
        },
      };
    }

    const hasil = cekPerubahan(SQL, sql, latihan.kunci, latihan);
    if (!hasil.ok) {
      // Konteks dibaca dari database bersih: nama tabel/kolom yang memang ada di data contoh.
      const db = createDb(SQL);
      try {
        return { status: 'error', error: hasil.error, konteks: konteksError(db, sql) };
      } finally {
        db.close();
      }
    }
    if (hasil.benar) return { status: 'benar' };
    if (hasil.jenis === 'buat') {
      return {
        status: 'salah',
        diff: {
          jenis: 'buat',
          tabel: latihan.tabelTarget,
          perbedaanStruktur: hasil.perbedaanStruktur,
        },
      };
    }
    return {
      status: 'salah',
      diff: {
        jenis: 'ubah',
        tabel: latihan.tabelTarget,
        kolom: hasil.kolom,
        perbedaan: hasil.perbedaan,
        tidakBerubah: hasil.tidakBerubah,
        tabelHilang: hasil.tabelHilang,
      },
    };
  } catch (e) {
    // Hanya terjadi bila konten soal bermasalah (kunci error); tampilkan apa adanya.
    return { status: 'error', error: e instanceof Error ? e.message : String(e) };
  }
}
