import type { SqlJsStatic } from 'sql.js';
import { createDb, runQuery, type Database, type QueryResult } from '../db';
import { bacaStruktur, bandingkanStruktur, type PerbedaanStruktur } from './schema-diff';
import { cekHasil, type HasilTabel, type Perbedaan } from './select';

/**
 * Bagian soal yang dibutuhkan checker. `ubah` = INSERT/UPDATE/DELETE (isi tabel dibandingkan),
 * `buat` = CREATE TABLE (struktur dibandingkan). `tabelTarget` tidak peka huruf besar-kecil.
 */
export interface SoalPerubahan {
  jenis: 'ubah' | 'buat';
  tabelTarget: string;
}

export type HasilCekPerubahan =
  /** Query pengguna error: bukan "salah", tampilkan pesan error (terjemahkan dengan T4). */
  | Extract<QueryResult, { ok: false }>
  | {
      ok: true;
      jenis: 'ubah';
      benar: boolean;
      /** Nama kolom tabel target (dari kunci), untuk judul tabel perbedaan. */
      kolom: string[];
      /** Perbedaan isi tabel target: baris kurang = seharusnya ada, baris lebih = seharusnya tidak ada. */
      perbedaan: Perbedaan;
      /** Isi tabel target sama sekali tidak berubah oleh query pengguna (mis. hanya SELECT). */
      tidakBerubah: boolean;
      /** Tabel target tidak ada lagi setelah query pengguna (mis. DROP TABLE). */
      tabelHilang: boolean;
    }
  | { ok: true; jenis: 'buat'; benar: boolean; perbedaanStruktur: PerbedaanStruktur[] };

function kutip(nama: string): string {
  return `"${nama.replace(/"/g, '""')}"`;
}

/** Seluruh isi tabel, atau null bila tabel tidak ada. Nama tabel tidak peka huruf besar-kecil. */
function isiTabel(db: Database, tabel: string): HasilTabel | null {
  if (bacaStruktur(db, tabel) === null) return null;
  const r = runQuery(db, `SELECT * FROM ${kutip(tabel)}`);
  if (!r.ok) throw new Error(r.error);
  return { kolom: r.kolom, baris: r.baris };
}

/** Menjalankan query kunci di database bersih. Kunci yang error adalah bug konten, jadi dilempar. */
function jalankanKunci(SQL: SqlJsStatic, sqlKunci: string): Database {
  const db = createDb(SQL);
  const r = runQuery(db, sqlKunci);
  if (!r.ok) {
    db.close();
    throw new Error(`Query kunci error: ${r.error}`);
  }
  return db;
}

/**
 * Mengecek jawaban soal INSERT/UPDATE/DELETE atau CREATE TABLE. Query pengguna dan query kunci
 * dijalankan di database contoh bersih yang terpisah (semua pernyataannya), lalu tabel target
 * dibandingkan: isinya (urutan baris diabaikan) untuk `ubah`, strukturnya untuk `buat`.
 */
export function cekPerubahan(
  SQL: SqlJsStatic,
  sqlPengguna: string,
  sqlKunci: string,
  soal: SoalPerubahan,
): HasilCekPerubahan {
  const tabel = soal.tabelTarget;
  const dbPengguna = createDb(SQL);
  let dbKunci: Database | null = null;
  try {
    const sebelum = soal.jenis === 'ubah' ? isiTabel(dbPengguna, tabel) : null;
    const r = runQuery(dbPengguna, sqlPengguna);
    if (!r.ok) return r;

    dbKunci = jalankanKunci(SQL, sqlKunci);

    if (soal.jenis === 'buat') {
      const perbedaanStruktur = bandingkanStruktur(bacaStruktur(dbPengguna, tabel), bacaStruktur(dbKunci, tabel), tabel);
      return { ok: true, jenis: 'buat', benar: perbedaanStruktur.length === 0, perbedaanStruktur };
    }

    const kunci = isiTabel(dbKunci, tabel);
    if (!kunci) throw new Error(`Tabel ${tabel} tidak ada di hasil query kunci.`);
    const pengguna = isiTabel(dbPengguna, tabel);
    const { benar, perbedaan } = cekHasil(pengguna ?? { kolom: [], baris: [] }, kunci, { cekUrutan: false });
    const tidakBerubah = !!pengguna && !!sebelum && cekHasil(pengguna, sebelum, { cekUrutan: false }).benar;
    return { ok: true, jenis: 'ubah', benar, kolom: kunci.kolom, perbedaan, tidakBerubah, tabelHilang: !pengguna };
  } finally {
    dbPengguna.close();
    dbKunci?.close();
  }
}
