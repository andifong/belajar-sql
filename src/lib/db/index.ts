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
  try {
    const results = db.exec(sql);
    const barisBerubah = db.getRowsModified();
    const last = results.at(-1);
    if (last) {
      return { ok: true, kolom: last.columns, baris: last.values, barisBerubah: 0 };
    }
    // db.exec() tidak mengembalikan apa pun untuk SELECT yang hasilnya kosong,
    // jadi nama kolom perintah terakhir dibaca ulang lewat prepared statement.
    const kolom = lastStatementColumns(db, sql);
    if (kolom.length > 0) return { ok: true, kolom, baris: [], barisBerubah: 0 };
    return { ok: true, kolom: [], baris: [], barisBerubah };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : String(e) };
  }
}

function lastStatementColumns(db: Database, sql: string): string[] {
  let kolom: string[] = [];
  for (const stmt of db.iterateStatements(sql)) {
    kolom = stmt.getColumnNames();
    stmt.free();
  }
  return kolom;
}
