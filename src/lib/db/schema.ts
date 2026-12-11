import type { Database, SqlValue } from 'sql.js';

/** Nama tabel → daftar nama kolom, sesuai urutan tabel dibuat. */
export type Skema = Record<string, string[]>;

export function bacaSkema(db: Database): Skema {
  const skema: Skema = {};
  const tabel = db.exec(
    "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY rowid",
  );
  for (const [nama] of tabel[0]?.values ?? []) {
    const info = db.exec(`SELECT name FROM pragma_table_info(${quote(String(nama))})`);
    skema[String(nama)] = (info[0]?.values ?? []).map(([kolom]) => String(kolom));
  }
  return skema;
}

export type RingkasanTabel = { nama: string; kolom: string[]; jumlahBaris: number };

/** Daftar tabel beserta kolom dan jumlah barisnya, untuk petunjuk "tabel yang bisa dicoba". */
export function ringkasTabel(db: Database): RingkasanTabel[] {
  return Object.entries(bacaSkema(db)).map(([nama, kolom]) => ({
    nama,
    kolom,
    jumlahBaris: Number(db.exec(`SELECT COUNT(*) FROM ${identifier(nama)}`)[0].values[0][0]),
  }));
}

export type KolomStruktur = {
  nama: string;
  /** Tipe seperti yang ditulis di CREATE TABLE, mis. "INTEGER" atau "TEXT". */
  tipe: string;
  /** Bagian dari PRIMARY KEY. */
  pk: boolean;
  /** Ditulis NOT NULL. (Kolom INTEGER PRIMARY KEY tidak ditandai NOT NULL oleh SQLite.) */
  notNull: boolean;
  /** Tabel dan kolom yang dirujuk bila kolom ini FOREIGN KEY. */
  rujukan: { tabel: string; kolom: string } | null;
};

/** Struktur lengkap satu tabel: kolom, tipe, PK, FK, dan NOT NULL. Tabel tak dikenal → []. */
export function bacaStruktur(db: Database, tabel: string): KolomStruktur[] {
  const rujukan = new Map<string, { tabel: string; kolom: string }>();
  const fk = db.exec(`SELECT "from", "table", "to" FROM pragma_foreign_key_list(${quote(tabel)})`);
  for (const [dari, keTabel, keKolom] of fk[0]?.values ?? []) {
    rujukan.set(String(dari), { tabel: String(keTabel), kolom: String(keKolom) });
  }

  const info = db.exec(
    `SELECT name, type, "notnull", pk FROM pragma_table_info(${quote(tabel)}) ORDER BY cid`,
  );
  return (info[0]?.values ?? []).map(([nama, tipe, notNull, pk]) => ({
    nama: String(nama),
    tipe: String(tipe),
    pk: Number(pk) > 0,
    notNull: Number(notNull) === 1,
    rujukan: rujukan.get(String(nama)) ?? null,
  }));
}

/** Jumlah baris per halaman di penjelajah tabel. */
export const BARIS_PER_HALAMAN = 20;

/** Isi satu halaman tabel (halaman dihitung dari 0), urut sesuai rowid. */
export function bacaIsi(
  db: Database,
  tabel: string,
  halaman: number,
  ukuran = BARIS_PER_HALAMAN,
): { kolom: string[]; baris: SqlValue[][] } {
  const stmt = db.prepare(
    `SELECT * FROM ${identifier(tabel)} ORDER BY rowid LIMIT ${ukuran} OFFSET ${halaman * ukuran}`,
  );
  try {
    const kolom = stmt.getColumnNames();
    const baris: SqlValue[][] = [];
    while (stmt.step()) baris.push(stmt.get());
    return { kolom, baris };
  } finally {
    stmt.free();
  }
}

export type InfoHalaman = {
  /** Nomor baris pertama dan terakhir yang tampil (mulai dari 1; 0 bila tabel kosong). */
  mulai: number;
  akhir: number;
  jumlahHalaman: number;
  adaSebelumnya: boolean;
  adaBerikutnya: boolean;
};

/** Hitungan untuk tombol Sebelumnya/Berikutnya dan teks "Baris 21–24 dari 24". */
export function infoHalaman(
  total: number,
  halaman: number,
  ukuran = BARIS_PER_HALAMAN,
): InfoHalaman {
  const jumlahHalaman = Math.max(1, Math.ceil(total / ukuran));
  return {
    mulai: total === 0 ? 0 : halaman * ukuran + 1,
    akhir: Math.min(total, (halaman + 1) * ukuran),
    jumlahHalaman,
    adaSebelumnya: halaman > 0,
    adaBerikutnya: halaman < jumlahHalaman - 1,
  };
}

function identifier(nama: string): string {
  return `"${nama.replaceAll('"', '""')}"`;
}

function quote(teks: string): string {
  return `'${teks.replaceAll("'", "''")}'`;
}
