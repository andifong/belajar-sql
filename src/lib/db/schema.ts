import type { Database } from 'sql.js';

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
    jumlahBaris: Number(db.exec(`SELECT COUNT(*) FROM "${nama.replaceAll('"', '""')}"`)[0].values[0][0]),
  }));
}

function quote(teks: string): string {
  return `'${teks.replaceAll("'", "''")}'`;
}
