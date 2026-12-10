import initSqlJs, { type SqlJsStatic } from 'sql.js';
import { beforeAll, describe, expect, it } from 'vitest';
import { createDb, runQuery } from '../../src/lib/db';

let SQL: SqlJsStatic;

beforeAll(async () => {
  // Di Node, sql.js menemukan file .wasm-nya sendiri di node_modules.
  SQL = await initSqlJs();
});

function rows(sql: string, db = createDb(SQL)) {
  const result = runQuery(db, sql);
  if (!result.ok) throw new Error(result.error);
  return result.baris;
}

describe('createDb: database contoh toko online', () => {
  it('berisi 5 tabel', () => {
    expect(rows("SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name")).toEqual([
      ['detail_pesanan'],
      ['kategori'],
      ['pelanggan'],
      ['pesanan'],
      ['produk'],
    ]);
  });

  it.each([
    ['kategori', 6],
    ['produk', 24],
    ['pelanggan', 20],
    ['pesanan', 30],
    ['detail_pesanan', 50],
  ])('tabel %s berisi %i baris', (tabel, jumlah) => {
    expect(rows(`SELECT COUNT(*) FROM ${tabel}`)).toEqual([[jumlah]]);
  });

  it('semua foreign key valid', () => {
    expect(rows('PRAGMA foreign_key_check')).toEqual([]);
  });

  it('punya data khusus untuk materi NULL dan LEFT JOIN', () => {
    const db = createDb(SQL);
    // Produk tanpa kategori, pelanggan tanpa email, stok tidak diketahui.
    expect(rows('SELECT COUNT(*) FROM produk WHERE kategori_id IS NULL', db)[0][0]).toBeGreaterThan(0);
    expect(rows('SELECT COUNT(*) FROM pelanggan WHERE email IS NULL', db)[0][0]).toBeGreaterThan(0);
    expect(rows('SELECT COUNT(*) FROM produk WHERE stok IS NULL', db)[0][0]).toBeGreaterThan(0);
    // Kategori tanpa produk, pelanggan tanpa pesanan, produk yang belum pernah terjual.
    expect(
      rows('SELECT COUNT(*) FROM kategori k LEFT JOIN produk p ON p.kategori_id = k.id WHERE p.id IS NULL', db)[0][0],
    ).toBeGreaterThan(0);
    expect(
      rows('SELECT COUNT(*) FROM pelanggan WHERE id NOT IN (SELECT pelanggan_id FROM pesanan)', db)[0][0],
    ).toBeGreaterThan(0);
    expect(
      rows('SELECT COUNT(*) FROM produk WHERE id NOT IN (SELECT produk_id FROM detail_pesanan)', db)[0][0],
    ).toBeGreaterThan(0);
  });

  it('foreign key aktif: pesanan untuk pelanggan yang tidak ada ditolak', () => {
    const result = runQuery(
      createDb(SQL),
      "INSERT INTO pesanan (pelanggan_id, tanggal, status) VALUES (999, '2024-09-01', 'diproses')",
    );
    expect(result.ok).toBe(false);
  });

  it('setiap database terpisah: perubahan di satu tidak memengaruhi yang lain', () => {
    const db1 = createDb(SQL);
    const db2 = createDb(SQL);
    runQuery(db1, 'DELETE FROM detail_pesanan');
    expect(rows('SELECT COUNT(*) FROM detail_pesanan', db1)).toEqual([[0]]);
    expect(rows('SELECT COUNT(*) FROM detail_pesanan', db2)).toEqual([[50]]);
  });
});

describe('runQuery', () => {
  it('SELECT mengembalikan nama kolom dan baris', () => {
    const result = runQuery(createDb(SQL), 'SELECT id, nama FROM kategori ORDER BY id LIMIT 2');
    expect(result).toEqual({
      ok: true,
      kolom: ['id', 'nama'],
      baris: [
        [1, 'Elektronik'],
        [2, 'Pakaian'],
      ],
      barisBerubah: 0,
    });
  });

  it('SELECT tanpa hasil tetap mengembalikan nama kolom', () => {
    const result = runQuery(createDb(SQL), 'SELECT id, nama FROM kategori WHERE id = -1');
    expect(result).toEqual({ ok: true, kolom: ['id', 'nama'], baris: [], barisBerubah: 0 });
  });

  it('query error dikembalikan sebagai objek, tidak melempar exception', () => {
    const result = runQuery(createDb(SQL), 'SELECT * FROM tabel_tidak_ada');
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain('no such table');
  });

  it('INSERT/UPDATE/DELETE melaporkan jumlah baris yang berubah', () => {
    const result = runQuery(createDb(SQL), "UPDATE produk SET stok = 0 WHERE kategori_id = 1");
    expect(result).toEqual({ ok: true, kolom: [], baris: [], barisBerubah: 5 });
  });

  it('beberapa perintah sekaligus: hasil SELECT terakhir yang ditampilkan', () => {
    const result = runQuery(
      createDb(SQL),
      "INSERT INTO kategori (nama) VALUES ('Mainan'); SELECT COUNT(*) AS jumlah FROM kategori;",
    );
    expect(result).toMatchObject({ ok: true, kolom: ['jumlah'], baris: [[7]] });
  });

  it('DROP TABLE berhasil dan tabelnya benar-benar hilang', () => {
    const db = createDb(SQL);
    expect(runQuery(db, 'DROP TABLE detail_pesanan;')).toEqual({
      ok: true,
      kolom: [],
      baris: [],
      barisBerubah: 0,
    });
    expect(runQuery(db, 'SELECT * FROM detail_pesanan').ok).toBe(false);
  });

  it('CREATE TABLE lalu INSERT ke tabel baru dalam satu kali jalan', () => {
    const result = runQuery(
      createDb(SQL),
      "CREATE TABLE catatan (isi TEXT); INSERT INTO catatan VALUES ('a'), ('b');",
    );
    expect(result).toEqual({ ok: true, kolom: [], baris: [], barisBerubah: 2 });
  });

  it('query kosong dianggap error yang jelas', () => {
    const result = runQuery(createDb(SQL), '   ');
    expect(result.ok).toBe(false);
  });
});
