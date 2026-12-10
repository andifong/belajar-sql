import initSqlJs, { type SqlJsStatic } from 'sql.js';
// Vite menyalin file .wasm ke hasil build dan memberi URL-nya, jadi tidak perlu CDN.
import wasmUrl from 'sql.js/dist/sql-wasm.wasm?url';

let engine: Promise<SqlJsStatic> | null = null;

/** Memuat mesin SQLite (WASM) satu kali saja untuk browser. */
export function loadEngine(): Promise<SqlJsStatic> {
  engine ??= initSqlJs({ locateFile: () => wasmUrl });
  return engine;
}
