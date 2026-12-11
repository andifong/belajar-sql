import initSqlJs, { type SqlJsStatic } from 'sql.js';
import { beforeAll, describe, expect, it } from 'vitest';
import { createDb, runQuery } from '../../src/lib/db';
import sampleSql from '../../src/content/sample-db.sql?raw';
import {
  bacaIsi,
  bacaSkema,
  bacaStruktur,
  infoHalaman,
  ringkasTabel,
} from '../../src/lib/db/schema';

let SQL: SqlJsStatic;
beforeAll(async () => {
  SQL = await initSqlJs();
});

describe('bacaSkema', () => {
  it('mengembalikan setiap tabel beserta kolomnya, sesuai urutan pembuatan', () => {
    const skema = bacaSkema(createDb(SQL));
    expect(Object.keys(skema)).toEqual([
      'kategori',
      'produk',
      'pelanggan',
      'pesanan',
      'detail_pesanan',
    ]);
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
      {
        nama: 'pelanggan',
        kolom: ['id', 'nama', 'email', 'kota', 'tanggal_daftar'],
        jumlahBaris: 20,
      },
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

describe('bacaStruktur', () => {
  it('produk: tipe, PK, FK beserta rujukannya, dan NOT NULL', () => {
    expect(bacaStruktur(createDb(SQL), 'produk')).toEqual([
      { nama: 'id', tipe: 'INTEGER', pk: true, notNull: false, rujukan: null },
      { nama: 'nama', tipe: 'TEXT', pk: false, notNull: true, rujukan: null },
      {
        nama: 'kategori_id',
        tipe: 'INTEGER',
        pk: false,
        notNull: false,
        rujukan: { tabel: 'kategori', kolom: 'id' },
      },
      { nama: 'harga', tipe: 'INTEGER', pk: false, notNull: true, rujukan: null },
      { nama: 'stok', tipe: 'INTEGER', pk: false, notNull: false, rujukan: null },
      { nama: 'ditambahkan', tipe: 'TEXT', pk: false, notNull: true, rujukan: null },
    ]);
  });

  it('detail_pesanan: dua FK ke tabel yang berbeda', () => {
    const struktur = bacaStruktur(createDb(SQL), 'detail_pesanan');
    expect(struktur.filter((k) => k.rujukan)).toEqual([
      {
        nama: 'pesanan_id',
        tipe: 'INTEGER',
        pk: false,
        notNull: true,
        rujukan: { tabel: 'pesanan', kolom: 'id' },
      },
      {
        nama: 'produk_id',
        tipe: 'INTEGER',
        pk: false,
        notNull: true,
        rujukan: { tabel: 'produk', kolom: 'id' },
      },
    ]);
  });

  // Membaca ulang definisi CREATE TABLE dari file SQL-nya, supaya tes ikut gagal bila keduanya tidak cocok.
  it('kelima tabel cocok dengan CREATE TABLE di sample-db.sql', () => {
    const db = createDb(SQL);
    const definisi = [...sampleSql.matchAll(/CREATE TABLE (\w+) \(([\s\S]*?)\n\);/g)];
    expect(definisi.map((d) => d[1])).toEqual(Object.keys(bacaSkema(db)));
    expect(definisi).toHaveLength(5);

    for (const [, tabel, isi] of definisi) {
      const harapan = isi
        .split('\n')
        .map((baris) => baris.trim().replace(/,$/, ''))
        .filter(Boolean)
        .map((baris) => {
          const [nama, tipe] = baris.split(/\s+/);
          const fk = /REFERENCES (\w+)\((\w+)\)/.exec(baris);
          return {
            nama,
            tipe,
            pk: baris.includes('PRIMARY KEY'),
            notNull: baris.includes('NOT NULL'),
            rujukan: fk ? { tabel: fk[1], kolom: fk[2] } : null,
          };
        });
      expect(bacaStruktur(db, tabel), tabel).toEqual(harapan);
    }
  });

  it('tabel yang tidak ada → daftar kosong', () => {
    expect(bacaStruktur(createDb(SQL), 'tidak_ada')).toEqual([]);
  });
});

describe('bacaIsi', () => {
  it('mengambil 20 baris per halaman, urut sesuai id', () => {
    const db = createDb(SQL);
    const hal1 = bacaIsi(db, 'produk', 0);
    expect(hal1.kolom).toEqual(['id', 'nama', 'kategori_id', 'harga', 'stok', 'ditambahkan']);
    expect(hal1.baris).toHaveLength(20);
    expect(hal1.baris[0][0]).toBe(1);

    const hal2 = bacaIsi(db, 'produk', 1);
    expect(hal2.baris.map((b) => b[0])).toEqual([21, 22, 23, 24]);
  });

  it('nama kolom tetap ada walau halaman kosong', () => {
    const isi = bacaIsi(createDb(SQL), 'kategori', 5);
    expect(isi).toEqual({ kolom: ['id', 'nama'], baris: [] });
  });
});

describe('infoHalaman', () => {
  it('halaman pertama dari 24 baris', () => {
    expect(infoHalaman(24, 0)).toEqual({
      mulai: 1,
      akhir: 20,
      jumlahHalaman: 2,
      adaSebelumnya: false,
      adaBerikutnya: true,
    });
  });

  it('halaman terakhir dari 24 baris', () => {
    expect(infoHalaman(24, 1)).toEqual({
      mulai: 21,
      akhir: 24,
      jumlahHalaman: 2,
      adaSebelumnya: true,
      adaBerikutnya: false,
    });
  });

  it('tepat 20 baris: satu halaman', () => {
    expect(infoHalaman(20, 0)).toMatchObject({ akhir: 20, jumlahHalaman: 1, adaBerikutnya: false });
  });

  it('50 baris: halaman tengah punya dua arah', () => {
    expect(infoHalaman(50, 1)).toMatchObject({ mulai: 21, akhir: 40, jumlahHalaman: 3 });
    expect(infoHalaman(50, 1)).toMatchObject({ adaSebelumnya: true, adaBerikutnya: true });
  });

  it('tabel kosong', () => {
    expect(infoHalaman(0, 0)).toEqual({
      mulai: 0,
      akhir: 0,
      jumlahHalaman: 1,
      adaSebelumnya: false,
      adaBerikutnya: false,
    });
  });
});
