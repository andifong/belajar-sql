import type { Database, SqlValue } from '../db';
import { nilaiSama } from './select';

export interface KolomStruktur {
  nama: string;
  /** Tipe seperti yang ditulis di CREATE TABLE (boleh kosong). */
  tipe: string;
  notNull: boolean;
  /** Kolom INTEGER PRIMARY KEY (alias rowid): tidak pernah NULL, jadi NOT NULL-nya tidak dibandingkan. */
  aliasRowid: boolean;
  /** Teks ekspresi DEFAULT seperti ditulis, atau null bila tidak ada (DEFAULT NULL juga dianggap null). */
  default: string | null;
  /**
   * Nilai DEFAULT setelah dievaluasi dengan afinitas kolom (beserta `typeof`-nya), untuk perbandingan.
   * Null bila tidak ada DEFAULT, DEFAULT berupa CURRENT_TIME/DATE/TIMESTAMP, atau evaluasinya gagal.
   */
  nilaiDefault: { nilai: SqlValue; jenis: string } | null;
  /** Posisi di PRIMARY KEY (1, 2, ...), atau 0 bila bukan bagian PRIMARY KEY. */
  pk: number;
}

export interface ForeignKey {
  /** Semua nama dalam huruf kecil; pasangan kolom → kolomRujukan diurutkan menurut kolom. */
  kolom: string[];
  tabelRujukan: string;
  /** Kolom yang dirujuk. `REFERENCES t` tanpa kolom diartikan PRIMARY KEY tabel t. */
  kolomRujukan: string[];
}

export interface StrukturTabel {
  kolom: KolomStruktur[];
  /** Setiap constraint/indeks UNIQUE sebagai daftar nama kolom (huruf kecil, terurut), tanpa yang sama dengan PK. */
  unique: string[][];
  foreignKey: ForeignKey[];
}

/** Satu perbedaan struktur. Nama kolom memakai ejaan dari kunci, kecuali `kolomLebih`/`uniqueLebih`. */
export type PerbedaanStruktur =
  | { jenis: 'tabelTidakAda'; tabel: string }
  | { jenis: 'kolomKurang'; kolom: string }
  | { jenis: 'kolomLebih'; kolom: string }
  | { jenis: 'tipe'; kolom: string; diharapkan: string; didapat: string }
  | { jenis: 'notNull'; kolom: string; diharapkan: boolean; didapat: boolean }
  | { jenis: 'default'; kolom: string; diharapkan: string | null; didapat: string | null }
  | { jenis: 'primaryKey'; diharapkan: string[]; didapat: string[] }
  | { jenis: 'uniqueKurang'; kolom: string[] }
  | { jenis: 'uniqueLebih'; kolom: string[] }
  | ({ jenis: 'foreignKeyKurang' } & ForeignKey)
  | ({ jenis: 'foreignKeyLebih' } & ForeignKey);

function baris(db: Database, sql: string, params: SqlValue[]): SqlValue[][] {
  return db.exec(sql, params)[0]?.values ?? [];
}

const kecil = (v: SqlValue) => String(v).toLowerCase();

/**
 * Membaca struktur tabel lewat PRAGMA. Hanya tabel biasa di skema main (VIEW dan tabel TEMP tidak dihitung).
 * Nama tabel tidak peka huruf besar-kecil. Null bila tabel tidak ada.
 */
export function bacaStruktur(db: Database, tabel: string): StrukturTabel | null {
  const ada = baris(db, "SELECT 1 FROM main.sqlite_master WHERE type = 'table' AND name = ? COLLATE NOCASE", [tabel]);
  if (ada.length === 0) return null;

  const info = baris(db, "SELECT name, type, \"notnull\", dflt_value, pk FROM pragma_table_info(?, 'main')", [tabel]);
  const kolom: KolomStruktur[] = info.map(([nama, tipe, notNull, dflt, pk]) => {
    const teksTipe = String(tipe ?? '').trim();
    const teksDefault = normalkanDefault(dflt);
    return {
      nama: String(nama),
      tipe: teksTipe,
      notNull: notNull === 1,
      aliasRowid: false,
      default: teksDefault,
      nilaiDefault: teksDefault === null || waktuSekarang(teksDefault) ? null : evaluasiDefault(db, teksTipe, teksDefault),
      pk: Number(pk),
    };
  });

  const pk = kolom.filter((k) => k.pk > 0);
  if (pk.length === 1 && pk[0].tipe.toUpperCase() === 'INTEGER') pk[0].aliasRowid = true;
  const kunciPkIni = kunciDaftar(himpunanPk(kolom));

  // Indeks dengan origin 'pk' adalah PRIMARY KEY (sudah dicatat di kolom.pk), bukan UNIQUE.
  const indeks = baris(db, "SELECT name FROM pragma_index_list(?, 'main') WHERE \"unique\" = 1 AND origin <> 'pk'", [tabel]);
  const unique: string[][] = [];
  for (const [namaIndeks] of indeks) {
    const kolomIndeks = baris(db, "SELECT name FROM pragma_index_info(?, 'main') ORDER BY seqno", [namaIndeks])
      .map(([n]) => (n === null ? '(ekspresi)' : kecil(n)))
      .sort();
    const k = kunciDaftar(kolomIndeks);
    if (k !== kunciPkIni && !unique.some((u) => kunciDaftar(u) === k)) unique.push(kolomIndeks);
  }

  return { kolom, unique, foreignKey: bacaForeignKey(db, tabel) };
}

function bacaForeignKey(db: Database, tabel: string): ForeignKey[] {
  const daftarFk = new Map<number, { tabel: string; pasangan: [string, string | null][] }>();
  const fkBaris = baris(db, "SELECT id, \"table\", \"from\", \"to\" FROM pragma_foreign_key_list(?, 'main') ORDER BY id, seq", [tabel]);
  for (const [id, rujukan, dari, ke] of fkBaris) {
    const fk = daftarFk.get(Number(id)) ?? { tabel: kecil(rujukan), pasangan: [] };
    fk.pasangan.push([kecil(dari), ke === null ? null : kecil(ke)]);
    daftarFk.set(Number(id), fk);
  }
  return [...daftarFk.values()].map(({ tabel: rujukan, pasangan }) => {
    // REFERENCES t tanpa kolom: yang dirujuk adalah PRIMARY KEY tabel t (urut posisi PK).
    if (pasangan.some(([, ke]) => ke === null)) {
      const pkRujukan = baris(db, "SELECT name FROM pragma_table_info(?, 'main') WHERE pk > 0 ORDER BY pk", [rujukan]);
      pasangan = pasangan.map(([dari], i) => [dari, pkRujukan[i] ? kecil(pkRujukan[i][0]) : null]);
    }
    pasangan.sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
    return { kolom: pasangan.map(([dari]) => dari), tabelRujukan: rujukan, kolomRujukan: pasangan.map(([, ke]) => ke ?? '?') };
  });
}

function normalkanDefault(nilai: SqlValue): string | null {
  if (nilai === null) return null;
  const teks = String(nilai).trim();
  return teks.toUpperCase() === 'NULL' ? null : teks;
}

/** CURRENT_TIME/CURRENT_DATE/CURRENT_TIMESTAMP (boleh dalam kurung) dalam huruf besar, atau null bila bukan. */
function waktuSekarang(teks: string): string | null {
  const t = teks.replace(/^\(+|\)+$/g, '').trim().toUpperCase();
  return t === 'CURRENT_TIME' || t === 'CURRENT_DATE' || t === 'CURRENT_TIMESTAMP' ? t : null;
}

const TABEL_SEMENTARA = 'temp."__cek_default_t7"';

/** Mengevaluasi ekspresi DEFAULT dengan afinitas tipe kolom lewat tabel TEMP satu kolom. */
function evaluasiDefault(db: Database, tipe: string, teksDefault: string): KolomStruktur['nilaiDefault'] {
  try {
    db.run(`DROP TABLE IF EXISTS ${TABEL_SEMENTARA}`);
    db.run(`CREATE TABLE ${TABEL_SEMENTARA} (x ${tipe} DEFAULT ${teksDefault})`);
    db.run(`INSERT INTO ${TABEL_SEMENTARA} DEFAULT VALUES`);
    const [[nilai, jenis]] = baris(db, `SELECT x, typeof(x) FROM ${TABEL_SEMENTARA}`, []);
    return { nilai, jenis: String(jenis) };
  } catch {
    return null;
  } finally {
    try {
      db.run(`DROP TABLE IF EXISTS ${TABEL_SEMENTARA}`);
    } catch {
      // Abaikan: database ini hanya dipakai untuk satu kali pengecekan.
    }
  }
}

function defaultSama(p: KolomStruktur, k: KolomStruktur): boolean {
  if (p.default === null || k.default === null) return p.default === k.default;
  const waktuP = waktuSekarang(p.default);
  const waktuK = waktuSekarang(k.default);
  if (waktuP || waktuK) return waktuP === waktuK;
  if (p.nilaiDefault && k.nilaiDefault) {
    return p.nilaiDefault.jenis === k.nilaiDefault.jenis && nilaiSama(p.nilaiDefault.nilai, k.nilaiDefault.nilai);
  }
  return p.default === k.default;
}

/** Afinitas tipe menurut aturan SQLite (bagian 3.1 dokumentasi datatype3). */
export function afinitas(tipe: string): 'INTEGER' | 'TEXT' | 'BLOB' | 'REAL' | 'NUMERIC' {
  const t = tipe.toUpperCase();
  if (t.includes('INT')) return 'INTEGER';
  if (t.includes('CHAR') || t.includes('CLOB') || t.includes('TEXT')) return 'TEXT';
  if (t.includes('BLOB') || t === '') return 'BLOB';
  if (t.includes('REAL') || t.includes('FLOA') || t.includes('DOUB')) return 'REAL';
  return 'NUMERIC';
}

/** Nama kolom PRIMARY KEY sesuai urutan posisinya (ejaan asli), untuk ditampilkan. */
function kolomPk(kolom: KolomStruktur[]): string[] {
  return kolom
    .filter((k) => k.pk > 0)
    .sort((a, b) => a.pk - b.pk)
    .map((k) => k.nama);
}

/** Himpunan kolom PRIMARY KEY (huruf kecil, terurut), untuk dibandingkan tanpa peduli urutan. */
function himpunanPk(kolom: KolomStruktur[]): string[] {
  return kolomPk(kolom).map((n) => n.toLowerCase()).sort();
}

const samaNama = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();
const kunciDaftar = (kolom: string[]) => kolom.join('\u0000');
const kunciFk = (fk: ForeignKey) => [kunciDaftar(fk.kolom), fk.tabelRujukan, kunciDaftar(fk.kolomRujukan)].join('\u0001');

/**
 * Membandingkan struktur tabel pengguna dengan kunci. Nama tabel/kolom tidak peka huruf besar-kecil,
 * urutan kolom diabaikan, dan tipe dibandingkan menurut afinitas (VARCHAR(50) setara TEXT).
 * DEFAULT dibandingkan menurut nilainya (CURRENT_* menurut namanya). PK, UNIQUE, dan FK tidak peka urutan kolom.
 * Urutan hasil: per kolom kunci (kurang, tipe, NOT NULL, DEFAULT), kolom berlebih, PRIMARY KEY, UNIQUE, FOREIGN KEY.
 * CHECK, COLLATE, dan AUTOINCREMENT tidak dibandingkan.
 */
export function bandingkanStruktur(
  pengguna: StrukturTabel | null,
  kunci: StrukturTabel | null,
  tabel: string,
): PerbedaanStruktur[] {
  if (!kunci) throw new Error(`Tabel ${tabel} tidak ada di hasil query kunci.`);
  if (!pengguna) return [{ jenis: 'tabelTidakAda', tabel }];

  const hasil: PerbedaanStruktur[] = [];
  for (const k of kunci.kolom) {
    const p = pengguna.kolom.find((x) => samaNama(x.nama, k.nama));
    if (!p) {
      hasil.push({ jenis: 'kolomKurang', kolom: k.nama });
      continue;
    }
    if (afinitas(p.tipe) !== afinitas(k.tipe)) {
      hasil.push({ jenis: 'tipe', kolom: k.nama, diharapkan: k.tipe, didapat: p.tipe });
    }
    // Bila salah satu sisi alias rowid, perbedaan NOT NULL hanyalah akibat PRIMARY KEY (dilaporkan sendiri).
    if (p.notNull !== k.notNull && !p.aliasRowid && !k.aliasRowid) {
      hasil.push({ jenis: 'notNull', kolom: k.nama, diharapkan: k.notNull, didapat: p.notNull });
    }
    if (!defaultSama(p, k)) {
      hasil.push({ jenis: 'default', kolom: k.nama, diharapkan: k.default, didapat: p.default });
    }
  }
  for (const p of pengguna.kolom) {
    if (!kunci.kolom.some((k) => samaNama(k.nama, p.nama))) hasil.push({ jenis: 'kolomLebih', kolom: p.nama });
  }

  if (kunciDaftar(himpunanPk(kunci.kolom)) !== kunciDaftar(himpunanPk(pengguna.kolom))) {
    hasil.push({ jenis: 'primaryKey', diharapkan: kolomPk(kunci.kolom), didapat: kolomPk(pengguna.kolom) });
  }

  const uniqueKunci = new Set(kunci.unique.map(kunciDaftar));
  const uniquePengguna = new Set(pengguna.unique.map(kunciDaftar));
  for (const u of kunci.unique) {
    if (!uniquePengguna.has(kunciDaftar(u))) hasil.push({ jenis: 'uniqueKurang', kolom: u });
  }
  for (const u of pengguna.unique) {
    if (!uniqueKunci.has(kunciDaftar(u))) hasil.push({ jenis: 'uniqueLebih', kolom: u });
  }

  const fkKunci = new Set(kunci.foreignKey.map(kunciFk));
  const fkPengguna = new Set(pengguna.foreignKey.map(kunciFk));
  for (const fk of kunci.foreignKey) {
    if (!fkPengguna.has(kunciFk(fk))) hasil.push({ jenis: 'foreignKeyKurang', ...fk });
  }
  for (const fk of pengguna.foreignKey) {
    if (!fkKunci.has(kunciFk(fk))) hasil.push({ jenis: 'foreignKeyLebih', ...fk });
  }
  return hasil;
}

const daftar = (kolom: string[]) => `(${kolom.join(', ')})`;
const namaUnique = (kolom: string[]) => (kolom.length === 1 ? `Kolom ${kolom[0]}` : `Gabungan kolom ${daftar(kolom)}`);
const rujukan = (fk: ForeignKey) => `REFERENCES ${fk.tabelRujukan}${fk.kolomRujukan.length ? daftar(fk.kolomRujukan) : ''}`;

/** Teks penjelasan singkat (Bahasa Indonesia) untuk satu perbedaan struktur. */
export function jelaskanPerbedaanStruktur(p: PerbedaanStruktur): string {
  switch (p.jenis) {
    case 'tabelTidakAda':
      return `Tabel ${p.tabel} belum dibuat.`;
    case 'kolomKurang':
      return `Kolom ${p.kolom} belum ada.`;
    case 'kolomLebih':
      return `Kolom ${p.kolom} tidak diminta.`;
    case 'tipe':
      return `Tipe kolom ${p.kolom} seharusnya ${p.diharapkan || '(tanpa tipe)'}, bukan ${p.didapat || '(tanpa tipe)'}.`;
    case 'notNull':
      return p.diharapkan
        ? `Kolom ${p.kolom} seharusnya NOT NULL.`
        : `Kolom ${p.kolom} seharusnya boleh kosong (tanpa NOT NULL).`;
    case 'default':
      if (p.diharapkan === null) return `Kolom ${p.kolom} seharusnya tanpa DEFAULT.`;
      return p.didapat === null
        ? `Kolom ${p.kolom} seharusnya punya DEFAULT ${p.diharapkan}.`
        : `DEFAULT kolom ${p.kolom} seharusnya ${p.diharapkan}, bukan ${p.didapat}.`;
    case 'primaryKey':
      if (p.diharapkan.length === 0) return 'Tabel ini seharusnya tanpa PRIMARY KEY.';
      return p.didapat.length === 0
        ? `PRIMARY KEY seharusnya ${daftar(p.diharapkan)}, tetapi belum ada.`
        : `PRIMARY KEY seharusnya ${daftar(p.diharapkan)}, bukan ${daftar(p.didapat)}.`;
    case 'uniqueKurang':
      return `${namaUnique(p.kolom)} seharusnya UNIQUE.`;
    case 'uniqueLebih':
      return `${namaUnique(p.kolom)} tidak perlu UNIQUE.`;
    case 'foreignKeyKurang':
      return `${namaUnique(p.kolom)} seharusnya ${rujukan(p)}.`;
    case 'foreignKeyLebih':
      return `${namaUnique(p.kolom)} tidak perlu ${rujukan(p)}.`;
  }
}
