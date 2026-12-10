import type { Database, SqlJsStatic, SqlValue } from 'sql.js';
import sampleSql from '../../content/sample-db.sql?raw';

export type { Database, SqlValue };

export type QueryResult =
  | { ok: true; kolom: string[]; baris: SqlValue[][]; barisBerubah: number }
  | { ok: false; error: string };

/** Membuat database contoh baru yang bersih. Setiap panggilan menghasilkan database terpisah. */
export function createDb(SQL: SqlJsStatic): Database {
  const db = new SQL.Database();
  db.run('PRAGMA foreign_keys = ON;');
  db.run(sampleSql);
  return db;
}

/**
 * Menjalankan satu atau beberapa perintah SQL. Bila ada beberapa perintah,
 * hasil SELECT terakhir yang dikembalikan. Error dikembalikan sebagai objek, tidak dilempar.
 */
export function runQuery(db: Database, sql: string): QueryResult {
  if (sql.trim() === '') {
    return { ok: false, error: 'Query masih kosong.' };
  }
  // Setiap perintah dijalankan tepat satu kali. Nama kolom dibaca dari statement-nya langsung,
  // jadi SELECT yang hasilnya kosong tetap punya nama kolom (db.exec() tidak memberikannya).
  let hasil: { kolom: string[]; baris: SqlValue[][] } | null = null;
  const sebelum = totalChanges(db);
  try {
    for (const stmt of db.iterateStatements(sql)) {
      try {
        const kolom = stmt.getColumnNames();
        const baris: SqlValue[][] = [];
        while (stmt.step()) baris.push(stmt.get());
        if (kolom.length > 0) hasil = { kolom, baris };
      } finally {
        stmt.free();
      }
    }
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : String(e) };
  }
  if (hasil) return { ok: true, ...hasil, barisBerubah: 0 };
  return { ok: true, kolom: [], baris: [], barisBerubah: totalChanges(db) - sebelum };
}

/** Jumlah baris yang diubah INSERT/UPDATE/DELETE sejak database dibuka (tidak terpengaruh CREATE/DROP). */
function totalChanges(db: Database): number {
  return db.exec('SELECT total_changes()')[0].values[0][0] as number;
}
