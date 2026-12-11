import initSqlJs, { type SqlJsStatic } from 'sql.js';
import { beforeAll, describe, expect, it } from 'vitest';
import { CHEATSHEET } from '../src/content/cheatsheet';
import { createDb, runQuery } from '../src/lib/db';

let SQL: SqlJsStatic;

beforeAll(async () => {
  SQL = await initSqlJs();
});

/** Semua materi di SPEC.md (bagian Materi), dalam urutan belajar. */
const JUDUL_SPEK = [
  'SELECT',
  'WHERE',
  'Operator',
  'ORDER BY',
  'LIMIT / OFFSET',
  'DISTINCT',
  'NULL',
  'Fungsi agregat',
  'GROUP BY',
  'HAVING',
  'INNER JOIN',
  'LEFT JOIN',
  'CASE',
  'Fungsi teks',
  'Fungsi tanggal',
  'Subquery',
  'CTE (WITH)',
  'UNION / UNION ALL',
  'INSERT',
  'UPDATE & DELETE',
  'CREATE TABLE & constraint',
];

describe('isi cheatsheet', () => {
  it('memuat ke-21 topik di spek, dalam urutan belajar', () => {
    expect(CHEATSHEET.map((t) => t.judul)).toEqual(JUDUL_SPEK);
  });

  it('id unik dan berformat huruf kecil-tanda hubung', () => {
    const ids = CHEATSHEET.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it.each(CHEATSHEET.map((t) => [t.judul, t]))('"%s" lengkap', (_judul, t) => {
    expect(t.ringkas.trim()).not.toBe('');
    expect(t.sintaks.trim()).not.toBe('');
    expect(t.kataKunci.length).toBeGreaterThan(0);
    expect(t.contoh.length).toBeGreaterThanOrEqual(1);
    expect(t.contoh.length).toBeLessThanOrEqual(2);
    for (const c of t.contoh) {
      expect(c.judul.trim()).not.toBe('');
      expect(c.sql.trim()).not.toBe('');
    }
  });

  it('HAVING menyebut GROUP BY (supaya ikut muncul saat mencari "group")', () => {
    const having = CHEATSHEET.find((t) => t.judul === 'HAVING')!;
    expect(having.ringkas).toContain('GROUP BY');
  });

  const semuaContoh = CHEATSHEET.flatMap((t) =>
    t.contoh.map((c) => [`${t.judul}: ${c.judul}`, c.sql] as const),
  );

  it.each(semuaContoh)(
    'contoh "%s" berjalan di database contoh dan menghasilkan baris',
    (_n, sql) => {
      const db = createDb(SQL);
      try {
        const r = runQuery(db, sql);
        if (!r.ok) throw new Error(`Query error: ${r.error}\n${sql}`);
        // Setiap contoh (juga yang mengubah data) diakhiri SELECT yang menampilkan hasilnya.
        expect(r.baris.length).toBeGreaterThan(0);
      } finally {
        db.close();
      }
    },
  );
});
