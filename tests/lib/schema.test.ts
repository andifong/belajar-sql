import initSqlJs, { type SqlJsStatic } from 'sql.js';
import { beforeAll, describe, expect, it } from 'vitest';
import { createDb, runQuery } from '../../src/lib/db';
import { bacaSkema, ringkasTabel } from '../../src/lib/db/schema';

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

  it('ringkasTabel: nama, kolom, dan jumlah baris tiap tabel', () => {
    expect(ringkasTabel(createDb(SQL))).toEqual([
      { nama: 'kategori', kolom: ['id', 'nama'], jumlahBaris: 6 },
      {
        nama: 'produk',
        kolom: ['id', 'nama', 'kategori_id', 'harga', 'stok', 'ditambahkan'],
        jumlahBaris: 24,
      },
      { nama: 'pelanggan', kolom: ['id', 'nama', 'email', 'kota', 'tanggal_daftar'], jumlahBaris: 20 },
      { nama: 'pesanan', kolom: ['id', 'pelanggan_id', 'tanggal', 'status'], jumlahBaris: 30 },
      {
        nama: 'detail_pesanan',
        kolom: ['id', 'pesanan_id', 'produk_id', 'jumlah', 'harga_satuan'],
        jumlahBaris: 50,
      },
    ]);
  });

  it('ikut berubah setelah tabel dibuat atau dihapus', () => {
    const db = createDb(SQL);
    runQuery(db, 'CREATE TABLE catatan (isi TEXT); DROP TABLE detail_pesanan;');
    const skema = bacaSkema(db);
    expect(skema.catatan).toEqual(['isi']);
    expect(skema.detail_pesanan).toBeUndefined();
  });
});
