import initSqlJs, { type SqlJsStatic } from 'sql.js';
import { beforeAll, describe, expect, it } from 'vitest';
import { createDb, runQuery } from '../../src/lib/db';
import { bacaSkema } from '../../src/lib/db/schema';

let SQL: SqlJsStatic;
beforeAll(async () => {
  SQL = await initSqlJs();
});

describe('bacaSkema', () => {
  it('mengembalikan setiap tabel beserta kolomnya, sesuai urutan pembuatan', () => {
    const skema = bacaSkema(createDb(SQL));
    expect(Object.keys(skema)).toEqual(['kategori', 'produk', 'pelanggan', 'pesanan', 'detail_pesanan']);
    expect(skema.kategori).toEqual(['id', 'nama']);
    expect(skema.produk).toEqual(['id', 'nama', 'kategori_id', 'harga', 'stok', 'ditambahkan']);
  });

  it('ikut berubah setelah tabel dibuat atau dihapus', () => {
    const db = createDb(SQL);
    runQuery(db, 'CREATE TABLE catatan (isi TEXT); DROP TABLE detail_pesanan;');
    const skema = bacaSkema(db);
    expect(skema.catatan).toEqual(['isi']);
    expect(skema.detail_pesanan).toBeUndefined();
  });
});
