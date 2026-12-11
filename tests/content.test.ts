import initSqlJs, { type SqlJsStatic } from 'sql.js';
import { beforeAll, describe, expect, it } from 'vitest';
import { MATERI, cariMateri, materiTetangga, nomorMateri } from '../src/content';
import type { Latihan, LatihanSelect, Level } from '../src/content/types';
import { cekPerubahan } from '../src/lib/checker/mutation';
import { bacaStruktur } from '../src/lib/checker/schema-diff';
import { cekHasil } from '../src/lib/checker/select';
import { createDb, runQuery } from '../src/lib/db';

let SQL: SqlJsStatic;

beforeAll(async () => {
  SQL = await initSqlJs();
});

/** Menjalankan SQL di database contoh bersih. `persiapan` dijalankan lebih dulu (mis. PRAGMA). */
function jalankan(sql: string, persiapan?: string) {
  const db = createDb(SQL);
  try {
    if (persiapan) db.run(persiapan);
    return runQuery(db, sql);
  } finally {
    db.close();
  }
}

function hasilOk(sql: string, persiapan?: string) {
  const r = jalankan(sql, persiapan);
  if (!r.ok) throw new Error(`Query error: ${r.error}\n${sql}`);
  return r;
}

// ---------------------------------------------------------------------------
// Cek urutan deterministik untuk soal `cekUrutan: true`.
//
// Aturannya (juga tertulis di `LatihanSelect.cekUrutan`): kunci punya ORDER BY di tingkat terluar,
// setiap ekspresi ORDER BY adalah kolom hasil (nama, alias, atau nomor posisi), dan kombinasi nilai
// kolom-kolom itu unik di SELURUH hasil sebelum LIMIT. Ditambah cek empiris: hasil tetap sama
// bila SQLite membaca tabel dengan urutan terbalik (PRAGMA reverse_unordered_selects).
// ---------------------------------------------------------------------------

/** Posisi-posisi teks di luar tanda kurung dan string, untuk memecah klausa tingkat terluar. */
function kedalaman(sql: string): number[] {
  const hasil: number[] = [];
  let d = 0;
  let kutip: string | null = null;
  for (const c of sql) {
    if (kutip) {
      if (c === kutip) kutip = null;
    } else if (c === "'" || c === '"') {
      kutip = c;
    } else if (c === '(') {
      d++;
    } else if (c === ')') {
      d--;
    }
    hasil.push(kutip ? -1 : d);
  }
  return hasil;
}

/** Indeks kemunculan terakhir pola di tingkat terluar (bukan di subquery/string), atau -1. */
function cariTerluar(sql: string, pola: RegExp): number {
  const d = kedalaman(sql);
  let terakhir = -1;
  for (const m of sql.matchAll(new RegExp(pola.source, 'gi'))) {
    if (d[m.index] === 0) terakhir = m.index;
  }
  return terakhir;
}

function pecahKoma(teks: string): string[] {
  const d = kedalaman(teks);
  const bagian: string[] = [];
  let awal = 0;
  for (let i = 0; i < teks.length; i++) {
    if (teks[i] === ',' && d[i] === 0) {
      bagian.push(teks.slice(awal, i));
      awal = i + 1;
    }
  }
  bagian.push(teks.slice(awal));
  return bagian.map((b) => b.trim());
}

function tanpaTitikKoma(sql: string): string {
  return sql.trim().replace(/;\s*$/, '');
}

/** Ekspresi ORDER BY terluar dan query tanpa LIMIT/OFFSET. */
function uraikanOrderBy(sql: string): { istilah: string[]; tanpaLimit: string } | null {
  const bersih = tanpaTitikKoma(sql);
  const posOrder = cariTerluar(bersih, /\bORDER\s+BY\b/);
  if (posOrder === -1) return null;
  const posLimit = cariTerluar(bersih, /\bLIMIT\b/);
  const akhir = posLimit > posOrder ? posLimit : bersih.length;
  const klausa = bersih.slice(posOrder, akhir).replace(/^ORDER\s+BY\s+/i, '');
  const istilah = pecahKoma(klausa).map((t) =>
    t
      .replace(/\s+NULLS\s+(FIRST|LAST)\s*$/i, '')
      .replace(/\s+(ASC|DESC)\s*$/i, '')
      .replace(/\s+COLLATE\s+\w+\s*$/i, '')
      .trim(),
  );
  return { istilah, tanpaLimit: bersih.slice(0, akhir) };
}

/** Indeks kolom hasil untuk satu ekspresi ORDER BY; -1 bila tidak ada, -2 bila cocok >1 kolom. */
function indeksKolom(istilah: string, kolom: string[]): number {
  if (/^\d+$/.test(istilah)) {
    const i = Number(istilah) - 1;
    return i < kolom.length ? i : -1;
  }
  // Awalan tabel (`k.nama`) dibuang karena nama kolom hasil tidak memuatnya. Akibatnya
  // `k.nama` bisa cocok dengan beberapa kolom bernama sama: itu ambigu, bukan kolom pertama.
  const nama = istilah
    .replace(/^.*\./, '')
    .replace(/^["`[]|["`\]]$/g, '')
    .toLowerCase();
  const cocok = kolom.flatMap((k, i) => (k.toLowerCase() === nama ? [i] : []));
  if (cocok.length > 1) return -2;
  return cocok.length === 1 ? cocok[0] : -1;
}

/** Daftar masalah urutan; kosong berarti urutan kunci deterministik. */
function masalahUrutan(kunci: string): string[] {
  const urai = uraikanOrderBy(kunci);
  if (!urai) return ['kunci tidak punya ORDER BY di tingkat terluar'];
  const masalah: string[] = [];
  const penuh = hasilOk(urai.tanpaLimit);
  const indeks = urai.istilah.map((t) => indeksKolom(t, penuh.kolom));
  urai.istilah.forEach((t, i) => {
    if (indeks[i] === -2) {
      masalah.push(`ekspresi ORDER BY "${t}" ambigu, pakai alias atau nomor kolom`);
    } else if (indeks[i] < 0) {
      masalah.push(`ekspresi ORDER BY "${t}" harus berupa kolom hasil (nama/alias/nomor)`);
    }
  });
  if (masalah.length === 0) {
    // Seri hanya bermasalah bila baris-baris yang seri berbeda isinya; baris identik tetap
    // menghasilkan urutan yang sama.
    const dilihat = new Map<string, string>();
    for (const baris of penuh.baris) {
      const kunciUrut = JSON.stringify(indeks.map((i) => baris[i]));
      const isi = JSON.stringify(baris);
      const sebelumnya = dilihat.get(kunciUrut);
      if (sebelumnya !== undefined && sebelumnya !== isi) {
        masalah.push(
          `nilai kembar pada kolom ORDER BY: ${kunciUrut} (tambahkan kolom pemecah seri)`,
        );
        break;
      }
      dilihat.set(kunciUrut, isi);
    }
  }
  const biasa = hasilOk(kunci);
  const terbalik = hasilOk(kunci, 'PRAGMA reverse_unordered_selects = ON;');
  if (!cekHasil(terbalik, biasa, { cekUrutan: true }).benar) {
    masalah.push('urutan hasil berubah bila tabel dibaca terbalik');
  }
  return masalah;
}

describe('pemeriksa urutan (alat bantu tes ini)', () => {
  it('menerima ORDER BY dengan kolom unik, termasuk alias, nomor posisi, dan LIMIT', () => {
    expect(masalahUrutan('SELECT nama, harga FROM produk ORDER BY harga DESC, nama;')).toEqual([]);
    expect(masalahUrutan('SELECT id AS kode, nama FROM produk ORDER BY kode LIMIT 3;')).toEqual([]);
    expect(masalahUrutan('SELECT nama, harga FROM produk ORDER BY 2, 1')).toEqual([]);
  });

  it('menolak kunci tanpa ORDER BY atau dengan ORDER BY hanya di subquery', () => {
    expect(masalahUrutan('SELECT nama FROM produk;')).toHaveLength(1);
    expect(
      masalahUrutan('SELECT nama FROM (SELECT nama FROM produk ORDER BY nama LIMIT 5);'),
    ).toContain('kunci tidak punya ORDER BY di tingkat terluar');
  });

  it('menolak nilai kembar pada kolom urut, juga yang tersembunyi di balik LIMIT', () => {
    // Kota Jakarta muncul lebih dari sekali.
    expect(masalahUrutan('SELECT kota, nama FROM pelanggan ORDER BY kota;')[0]).toMatch(/kembar/);
    // Stok 25 dimiliki dua produk; LIMIT memotong di tengah seri.
    expect(
      masalahUrutan(
        'SELECT nama, stok FROM produk WHERE stok IS NOT NULL ORDER BY stok LIMIT 7;',
      )[0],
    ).toMatch(/kembar/);
  });

  it('menerima seri pada kolom urut bila baris-baris yang seri identik', () => {
    expect(masalahUrutan('SELECT kota FROM pelanggan ORDER BY kota;')).toEqual([]);
  });

  it('menolak ORDER BY berawalan tabel yang cocok dengan lebih dari satu kolom hasil', () => {
    const join = 'SELECT p.nama, k.nama FROM produk p JOIN kategori k ON k.id = p.kategori_id';
    expect(masalahUrutan(`${join} ORDER BY k.nama;`)).toContain(
      'ekspresi ORDER BY "k.nama" ambigu, pakai alias atau nomor kolom',
    );
    // Dengan nomor kolom ambiguitasnya hilang, tetapi seri dalam satu kategori tetap ketahuan.
    expect(masalahUrutan(`${join} ORDER BY 2;`)[0]).toMatch(/kembar/);
    expect(masalahUrutan(`${join} ORDER BY 2, 1;`)).toEqual([]);
  });

  it('menolak ORDER BY pada kolom yang tidak ikut ditampilkan', () => {
    expect(masalahUrutan('SELECT nama FROM produk ORDER BY harga;')[0]).toMatch(/kolom hasil/);
  });
});

// ---------------------------------------------------------------------------

describe('registri materi', () => {
  it('berisi materi SELECT sebagai materi pertama', () => {
    expect(MATERI.length).toBeGreaterThanOrEqual(1);
    expect(MATERI[0].id).toBe('select');
  });

  it('id materi unik dan berformat huruf kecil-tanda hubung', () => {
    const ids = MATERI.map((m) => m.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it('id latihan unik di seluruh materi', () => {
    const ids = MATERI.flatMap((m) => m.latihan.map((l) => l.id));
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('level berurutan: dasar, lalu menengah, lalu lanjutan', () => {
    const peringkat: Record<Level, number> = { dasar: 0, menengah: 1, lanjutan: 2 };
    const urut = MATERI.map((m) => peringkat[m.level]);
    expect(urut).toEqual([...urut].sort((a, b) => a - b));
  });

  it('cariMateri, nomorMateri, dan materiTetangga', () => {
    expect(cariMateri('select')).toBe(MATERI[0]);
    expect(cariMateri('tidak-ada')).toBeUndefined();
    expect(nomorMateri('select')).toBe(1);
    expect(nomorMateri('tidak-ada')).toBe(0);
    const { sebelumnya, berikutnya } = materiTetangga('select');
    expect(sebelumnya).toBeNull();
    expect(berikutnya).toBe(MATERI[1] ?? null);
    expect(materiTetangga('tidak-ada')).toEqual({ sebelumnya: null, berikutnya: null });
  });
});

function tidakKosong(teks: string) {
  expect(teks.trim().length).toBeGreaterThan(0);
}

function cekDaftar(daftar: string[], min: number, max: number) {
  expect(daftar.length).toBeGreaterThanOrEqual(min);
  expect(daftar.length).toBeLessThanOrEqual(max);
  daftar.forEach(tidakKosong);
}

/** Daftar masalah kunci soal SELECT; kosong berarti kunci layak dipakai checker. */
function masalahSelect(l: Pick<LatihanSelect, 'kunci' | 'cekUrutan'>): string[] {
  // query_only membuat setiap penulisan (INSERT/UPDATE/DELETE/CREATE/DROP) gagal.
  const r = jalankan(l.kunci, 'PRAGMA query_only = ON;');
  if (!r.ok) return [`kunci select harus hanya membaca dan berjalan tanpa error: ${r.error}`];
  const masalah: string[] = [];
  if (r.kolom.length === 0 || r.baris.length === 0) {
    masalah.push('kunci select harus menghasilkan baris');
  }
  // Baris yang dipilih (dan urutannya bila dinilai) tidak boleh bergantung pada urutan baca tabel.
  const terbalik = hasilOk(l.kunci, 'PRAGMA reverse_unordered_selects = ON;');
  if (!cekHasil(terbalik, r, { cekUrutan: l.cekUrutan }).benar) {
    masalah.push('hasil kunci berubah bila tabel dibaca terbalik (tidak deterministik)');
  }
  // LIMIT hanya bermakna bila urutannya tentu, walaupun urutan tidak dinilai.
  if (l.cekUrutan || cariTerluar(tanpaTitikKoma(l.kunci), /\bLIMIT\b/) !== -1) {
    masalah.push(...masalahUrutan(l.kunci));
  }
  return masalah;
}

describe('pemeriksa latihan select (alat bantu tes ini)', () => {
  const periksa = (kunci: string, cekUrutan = false) => masalahSelect({ kunci, cekUrutan });

  it('menerima kunci baca biasa, juga LIMIT dengan urutan unik', () => {
    expect(periksa('SELECT nama FROM produk;')).toEqual([]);
    expect(periksa('SELECT id, nama FROM produk ORDER BY id LIMIT 5;')).toEqual([]);
  });

  it('menolak LIMIT tanpa urutan yang tentu walau urutan tidak dinilai', () => {
    expect(periksa('SELECT nama FROM produk LIMIT 5;')).toContain(
      'hasil kunci berubah bila tabel dibaca terbalik (tidak deterministik)',
    );
  });

  it('menolak kunci yang mengubah database', () => {
    expect(periksa('DELETE FROM detail_pesanan; SELECT * FROM produk;')[0]).toMatch(
      /hanya membaca/,
    );
  });

  it('menolak kunci yang hasilnya kosong', () => {
    expect(periksa('SELECT nama FROM produk WHERE id = 0;')).toContain(
      'kunci select harus menghasilkan baris',
    );
  });
});

function cekLatihanSelect(l: LatihanSelect) {
  expect(masalahSelect(l)).toEqual([]);
}

function cekLatihanPerubahan(l: Extract<Latihan, { jenis: 'ubah' | 'buat' }>) {
  tidakKosong(l.tabelTarget);
  const soal = { jenis: l.jenis, tabelTarget: l.tabelTarget };
  expect(cekPerubahan(SQL, l.kunci, l.kunci, soal)).toMatchObject({ ok: true, benar: true });

  const tanpaPerubahan = cekPerubahan(SQL, 'SELECT 1;', l.kunci, soal);
  expect(tanpaPerubahan).toMatchObject({ ok: true, benar: false });
  if (l.jenis === 'ubah') {
    expect(tanpaPerubahan).toMatchObject({ tidakBerubah: true });
  } else {
    const bersih = createDb(SQL);
    try {
      expect(
        bacaStruktur(bersih, l.tabelTarget),
        'tabel target soal buat belum boleh ada',
      ).toBeNull();
      runQuery(bersih, l.kunci);
      expect(
        bacaStruktur(bersih, l.tabelTarget),
        'kunci harus membuat tabel target',
      ).not.toBeNull();
    } finally {
      bersih.close();
    }
  }
}

describe('pemeriksa latihan ubah/buat (alat bantu tes ini)', () => {
  const dasar = { soal: 'x', petunjuk: ['a', 'b'] as [string, string] };

  it('menerima kunci yang benar-benar mengubah atau membuat tabel target', () => {
    cekLatihanPerubahan({
      ...dasar,
      id: 'u',
      jenis: 'ubah',
      tabelTarget: 'kategori',
      kunci: "INSERT INTO kategori (nama) VALUES ('Mainan');",
    });
    cekLatihanPerubahan({
      ...dasar,
      id: 'b',
      jenis: 'buat',
      tabelTarget: 'ulasan',
      kunci: 'CREATE TABLE ulasan (id INTEGER PRIMARY KEY, isi TEXT NOT NULL);',
    });
  });

  it('menolak kunci ubah yang tidak mengubah tabel target', () => {
    expect(() =>
      cekLatihanPerubahan({
        ...dasar,
        id: 'u',
        jenis: 'ubah',
        tabelTarget: 'kategori',
        kunci: 'UPDATE produk SET stok = 0 WHERE id = 1;',
      }),
    ).toThrow();
  });

  it('menolak kunci buat untuk tabel yang sudah ada', () => {
    expect(() =>
      cekLatihanPerubahan({
        ...dasar,
        id: 'b',
        jenis: 'buat',
        tabelTarget: 'produk',
        kunci: 'CREATE TABLE IF NOT EXISTS produk (id INTEGER);',
      }),
    ).toThrow();
  });
});

for (const materi of MATERI) {
  describe(`materi "${materi.id}"`, () => {
    it('semua bagian ada dan tidak kosong', () => {
      tidakKosong(materi.title);
      tidakKosong(materi.apaItu);
      cekDaftar(materi.kapanDipakai, 1, 3);
      cekDaftar(materi.jebakan, 1, 3);
      cekDaftar(materi.tips, 1, 3);
      expect(materi.contoh.length).toBeGreaterThanOrEqual(1);
      for (const c of materi.contoh) {
        tidakKosong(c.judul);
        tidakKosong(c.penjelasan);
        tidakKosong(c.sql);
      }
    });

    it('punya 3–5 latihan, masing-masing dengan soal, kunci, dan tepat 2 petunjuk', () => {
      expect(materi.latihan.length).toBeGreaterThanOrEqual(3);
      expect(materi.latihan.length).toBeLessThanOrEqual(5);
      for (const l of materi.latihan) {
        tidakKosong(l.id);
        tidakKosong(l.soal);
        tidakKosong(l.kunci);
        expect(l.petunjuk).toHaveLength(2);
        l.petunjuk.forEach(tidakKosong);
        expect(l.petunjuk[0]).not.toBe(l.petunjuk[1]);
      }
    });

    it.each(materi.contoh.map((c) => [c.judul, c.sql]))(
      'contoh "%s" berjalan tanpa error',
      (_judul, sql) => {
        hasilOk(sql);
      },
    );

    it.each(materi.latihan.map((l) => [l.id, l]))('kunci latihan %s valid', (_id, l) => {
      if (l.jenis === 'select') cekLatihanSelect(l);
      else cekLatihanPerubahan(l);
    });
  });
}
