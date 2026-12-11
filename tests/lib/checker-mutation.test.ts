import initSqlJs, { type SqlJsStatic } from 'sql.js';
import { beforeAll, describe, expect, it } from 'vitest';
import { cekPerubahan, type HasilCekPerubahan } from '../../src/lib/checker/mutation';
import {
  bacaStruktur,
  bandingkanStruktur,
  jelaskanPerbedaanStruktur,
  type PerbedaanStruktur,
} from '../../src/lib/checker/schema-diff';
import { createDb, runQuery } from '../../src/lib/db';

let SQL: SqlJsStatic;

beforeAll(async () => {
  SQL = await initSqlJs();
});

function hitung(sql: string): number {
  const db = createDb(SQL);
  try {
    const r = runQuery(db, sql);
    if (!r.ok) throw new Error(r.error);
    return r.baris[0][0] as number;
  } finally {
    db.close();
  }
}

function sebagaiUbah(r: HasilCekPerubahan) {
  if (!r.ok || r.jenis !== 'ubah') throw new Error('diharapkan hasil cek jenis ubah: ' + JSON.stringify(r));
  return r;
}

function sebagaiBuat(r: HasilCekPerubahan) {
  if (!r.ok || r.jenis !== 'buat') throw new Error('diharapkan hasil cek jenis buat: ' + JSON.stringify(r));
  return r;
}

const ubahProduk = { jenis: 'ubah', tabelTarget: 'produk' } as const;
const KUNCI_UPDATE = 'UPDATE produk SET harga = harga + 1000 WHERE kategori_id = 1;';

describe('cekPerubahan: UPDATE', () => {
  it('jawaban yang sama dengan kunci dianggap benar', () => {
    const r = sebagaiUbah(cekPerubahan(SQL, KUNCI_UPDATE, KUNCI_UPDATE, ubahProduk));
    expect(r.benar).toBe(true);
    expect(r.perbedaan).toEqual({ jumlahKolom: null, barisKurang: [], barisLebih: [], urutanSalah: false });
    expect(r.tidakBerubah).toBe(false);
  });

  it('jawaban berbeda tulisan tetapi hasilnya sama dianggap benar', () => {
    const pengguna = 'update PRODUK set HARGA = 1000 + harga where kategori_id IN (1)';
    expect(sebagaiUbah(cekPerubahan(SQL, pengguna, KUNCI_UPDATE, ubahProduk)).benar).toBe(true);
  });

  it('UPDATE yang lupa WHERE terdeteksi salah, dengan perbedaan baris', () => {
    const lainnya = hitung('SELECT COUNT(*) FROM produk WHERE kategori_id IS NOT 1');
    expect(lainnya).toBeGreaterThan(0);

    const r = sebagaiUbah(cekPerubahan(SQL, 'UPDATE produk SET harga = harga + 1000;', KUNCI_UPDATE, ubahProduk));
    expect(r.benar).toBe(false);
    expect(r.perbedaan.jumlahKolom).toBeNull();
    // Setiap produk di luar kategori 1 ikut berubah: versi seharusnya kurang, versi pengguna berlebih.
    expect(r.perbedaan.barisKurang).toHaveLength(lainnya);
    expect(r.perbedaan.barisLebih).toHaveLength(lainnya);
    expect(r.kolom).toEqual(['id', 'nama', 'kategori_id', 'harga', 'stok', 'ditambahkan']);

    const kurang = r.perbedaan.barisKurang.find((b) => b[0] === 6);
    const lebih = r.perbedaan.barisLebih.find((b) => b[0] === 6);
    expect(kurang).toBeDefined();
    expect(lebih?.[3]).toBe((kurang?.[3] as number) + 1000);
  });

  it('query SELECT padahal soal meminta UPDATE: salah, dan ditandai tidakBerubah', () => {
    const r = sebagaiUbah(cekPerubahan(SQL, 'SELECT * FROM produk WHERE kategori_id = 1', KUNCI_UPDATE, ubahProduk));
    expect(r.benar).toBe(false);
    expect(r.tidakBerubah).toBe(true);
    expect(r.perbedaan.barisKurang.length).toBeGreaterThan(0);
  });

  it('beberapa pernyataan sekaligus dijalankan semuanya', () => {
    const pengguna =
      'UPDATE produk SET harga = harga + 500 WHERE kategori_id = 1;\nUPDATE produk SET harga = harga + 500 WHERE kategori_id = 1;';
    expect(sebagaiUbah(cekPerubahan(SQL, pengguna, KUNCI_UPDATE, ubahProduk)).benar).toBe(true);
  });

  it('nama tabel target beda huruf besar-kecil tetap ditemukan', () => {
    const r = cekPerubahan(SQL, KUNCI_UPDATE, KUNCI_UPDATE, { jenis: 'ubah', tabelTarget: 'Produk' });
    expect(sebagaiUbah(r).benar).toBe(true);
  });

  it('setiap pengecekan memakai database bersih (tidak menumpuk antar panggilan)', () => {
    cekPerubahan(SQL, 'DELETE FROM produk WHERE id = 24', KUNCI_UPDATE, ubahProduk);
    expect(sebagaiUbah(cekPerubahan(SQL, KUNCI_UPDATE, KUNCI_UPDATE, ubahProduk)).benar).toBe(true);
  });
});

describe('cekPerubahan: INSERT dan DELETE', () => {
  const ubahKategori = { jenis: 'ubah', tabelTarget: 'kategori' } as const;

  it('INSERT dengan nilai berbeda: baris kurang dan berlebih dilaporkan', () => {
    const kunci = "INSERT INTO kategori (nama) VALUES ('Mainan');";
    const r = sebagaiUbah(cekPerubahan(SQL, "INSERT INTO kategori (nama) VALUES ('mainan');", kunci, ubahKategori));
    expect(r.benar).toBe(false);
    expect(r.perbedaan.barisKurang).toEqual([[7, 'Mainan']]);
    expect(r.perbedaan.barisLebih).toEqual([[7, 'mainan']]);
  });

  it('INSERT dengan urutan kolom berbeda tetap benar', () => {
    const kunci = "INSERT INTO kategori (id, nama) VALUES (7, 'Mainan');";
    const pengguna = "INSERT INTO kategori (nama, id) VALUES ('Mainan', 7);";
    expect(sebagaiUbah(cekPerubahan(SQL, pengguna, kunci, ubahKategori)).benar).toBe(true);
  });

  it('DELETE yang menghapus terlalu banyak: baris kurang dilaporkan', () => {
    const soal = { jenis: 'ubah', tabelTarget: 'detail_pesanan' } as const;
    const kunci = 'DELETE FROM detail_pesanan WHERE id = 50;';
    expect(sebagaiUbah(cekPerubahan(SQL, 'DELETE FROM detail_pesanan WHERE id > 49', kunci, soal)).benar).toBe(true);

    const r = sebagaiUbah(cekPerubahan(SQL, 'DELETE FROM detail_pesanan WHERE id >= 49', kunci, soal));
    expect(r.benar).toBe(false);
    expect(r.perbedaan.barisKurang).toHaveLength(1);
    expect(r.perbedaan.barisKurang[0][0]).toBe(49);
    expect(r.perbedaan.barisLebih).toEqual([]);
  });

  it('DELETE yang ditolak foreign key dikembalikan sebagai error', () => {
    const r = cekPerubahan(SQL, 'DELETE FROM kategori WHERE id = 1', 'DELETE FROM kategori WHERE id = 6', ubahKategori);
    expect(r).toEqual({ ok: false, error: expect.stringMatching(/FOREIGN KEY/i) });
  });
});

describe('cekPerubahan: query pengguna error', () => {
  it('error sintaks dikembalikan sebagai error, bukan "salah"', () => {
    const r = cekPerubahan(SQL, 'UPDATE produk SET harga = WHERE id = 1', KUNCI_UPDATE, ubahProduk);
    expect(r.ok).toBe(false);
    if (r.ok) return;
    expect(r.error).toMatch(/syntax error/i);
    expect(r).not.toHaveProperty('benar');
  });

  it('pelanggaran constraint dikembalikan sebagai error', () => {
    const r = cekPerubahan(SQL, 'UPDATE produk SET harga = 0 WHERE id = 1', KUNCI_UPDATE, ubahProduk);
    expect(r).toEqual({ ok: false, error: expect.stringMatching(/CHECK constraint failed/i) });
  });

  it('query kosong dikembalikan sebagai error', () => {
    expect(cekPerubahan(SQL, '   ', KUNCI_UPDATE, ubahProduk).ok).toBe(false);
  });

  it('error di pernyataan kedua tetap error', () => {
    const r = cekPerubahan(SQL, `${KUNCI_UPDATE}\nUPDATE tabel_tidak_ada SET a = 1;`, KUNCI_UPDATE, ubahProduk);
    expect(r).toEqual({ ok: false, error: expect.stringMatching(/no such table/i) });
  });

  it('tabel target dihapus pengguna: salah dengan tanda tabelHilang', () => {
    const r = sebagaiUbah(cekPerubahan(SQL, 'DROP TABLE detail_pesanan', 'DELETE FROM detail_pesanan', {
      jenis: 'ubah',
      tabelTarget: 'detail_pesanan',
    }));
    expect(r.benar).toBe(false);
    expect(r.tabelHilang).toBe(true);
  });

  it('query kunci yang error dilempar sebagai bug konten', () => {
    expect(() => cekPerubahan(SQL, KUNCI_UPDATE, 'UPDATE produk SET', ubahProduk)).toThrow(/kunci/i);
  });
});

const KUNCI_CREATE = `CREATE TABLE siswa (
  id      INTEGER PRIMARY KEY,
  nama    TEXT NOT NULL,
  email   TEXT UNIQUE,
  kelas   TEXT NOT NULL DEFAULT 'X',
  nilai   REAL
);`;
const buatSiswa = { jenis: 'buat', tabelTarget: 'siswa' } as const;

describe('cekPerubahan: CREATE TABLE', () => {
  it('struktur yang sama dianggap benar, walau penulisan berbeda', () => {
    const pengguna = `create table SISWA (ID integer primary key, Nama text not null, email text, kelas text default 'X' not null, nilai real, unique (email))`;
    const r = sebagaiBuat(cekPerubahan(SQL, pengguna, KUNCI_CREATE, buatSiswa));
    expect(r.perbedaanStruktur).toEqual([]);
    expect(r.benar).toBe(true);
  });

  it('kolom tanpa NOT NULL dilaporkan sebagai perbedaan', () => {
    const pengguna = KUNCI_CREATE.replace('nama    TEXT NOT NULL', 'nama    TEXT');
    const r = sebagaiBuat(cekPerubahan(SQL, pengguna, KUNCI_CREATE, buatSiswa));
    expect(r.benar).toBe(false);
    expect(r.perbedaanStruktur).toEqual([{ jenis: 'notNull', kolom: 'nama', diharapkan: true, didapat: false }]);
  });

  it('tabel target tidak dibuat dilaporkan sebagai tabelTidakAda', () => {
    const r = sebagaiBuat(cekPerubahan(SQL, KUNCI_CREATE.replace('siswa', 'murid'), KUNCI_CREATE, buatSiswa));
    expect(r.benar).toBe(false);
    expect(r.perbedaanStruktur).toEqual([{ jenis: 'tabelTidakAda', tabel: 'siswa' }]);
  });

  it('CREATE TABLE yang error dikembalikan sebagai error', () => {
    const r = cekPerubahan(SQL, 'CREATE TABLE siswa (id INTEGER PRIMARY KEY,)', KUNCI_CREATE, buatSiswa);
    expect(r.ok).toBe(false);
  });
});

describe('bandingkanStruktur', () => {
  function beda(pengguna: string, kunci = KUNCI_CREATE, tabel = 'siswa'): PerbedaanStruktur[] {
    const dbP = new SQL.Database();
    const dbK = new SQL.Database();
    try {
      dbP.run(pengguna);
      dbK.run(kunci);
      return bandingkanStruktur(bacaStruktur(dbP, tabel), bacaStruktur(dbK, tabel), tabel);
    } finally {
      dbP.close();
      dbK.close();
    }
  }

  it.each([
    ['huruf kecil current_timestamp', 'TEXT DEFAULT current_timestamp', 'TEXT DEFAULT CURRENT_TIMESTAMP'],
    ["teks '0' di kolom INTEGER", "INTEGER DEFAULT '0'", 'INTEGER DEFAULT 0'],
    ['(0) dalam kurung', 'INTEGER DEFAULT (0)', 'INTEGER DEFAULT 0'],
    ['0.0 di kolom REAL', 'REAL DEFAULT 0.0', 'REAL DEFAULT 0'],
    ['TRUE dan 1', 'INTEGER DEFAULT TRUE', 'INTEGER DEFAULT 1'],
    ['"X" dan \'X\'', 'TEXT DEFAULT "X"', "TEXT DEFAULT 'X'"],
  ])('DEFAULT setara tidak dilaporkan: %s', (_, pengguna, kunci) => {
    expect(beda(`CREATE TABLE t (a ${pengguna})`, `CREATE TABLE t (a ${kunci})`, 't')).toEqual([]);
  });

  it.each([
    ['CURRENT_DATE dan CURRENT_TIMESTAMP', 'TEXT DEFAULT CURRENT_DATE', 'TEXT DEFAULT CURRENT_TIMESTAMP'],
    ["teks '0' di kolom TEXT dan 0 di INTEGER", "TEXT DEFAULT '0'", 'INTEGER DEFAULT 0'],
    ['1 dan 2', 'INTEGER DEFAULT 1', 'INTEGER DEFAULT 2'],
  ])('DEFAULT yang memang berbeda tetap dilaporkan: %s', (_, pengguna, kunci) => {
    const r = beda(`CREATE TABLE t (a ${pengguna})`, `CREATE TABLE t (a ${kunci})`, 't');
    expect(r.some((p) => p.jenis === 'default')).toBe(true);
  });

  it('PRIMARY KEY komposit tidak peka urutan dan huruf besar-kecil', () => {
    expect(beda('CREATE TABLE t (a INT, b INT, PRIMARY KEY (B, A))', 'CREATE TABLE t (a INT, b INT, PRIMARY KEY (a, b))', 't')).toEqual([]);
  });

  it('INTEGER PRIMARY KEY NOT NULL sama dengan INTEGER PRIMARY KEY', () => {
    expect(beda('CREATE TABLE t (id INTEGER PRIMARY KEY NOT NULL)', 'CREATE TABLE t (id INTEGER PRIMARY KEY)', 't')).toEqual([]);
  });

  it('UNIQUE pada kolom yang sudah PRIMARY KEY tidak dilaporkan', () => {
    expect(beda('CREATE TABLE t (k TEXT PRIMARY KEY UNIQUE)', 'CREATE TABLE t (k TEXT PRIMARY KEY)', 't')).toEqual([]);
    expect(beda('CREATE TABLE t (a INT, b INT, PRIMARY KEY (a, b), UNIQUE (b, a))', 'CREATE TABLE t (a INT, b INT, PRIMARY KEY (a, b))', 't')).toEqual([]);
  });

  it('VIEW tidak dianggap tabel', () => {
    expect(beda('CREATE VIEW t AS SELECT CAST(1 AS INTEGER) AS a', 'CREATE TABLE t (a INTEGER)', 't')).toEqual([
      { jenis: 'tabelTidakAda', tabel: 't' },
    ]);
  });

  describe('FOREIGN KEY', () => {
    const INDUK = 'CREATE TABLE kelas (id INTEGER PRIMARY KEY, kode TEXT UNIQUE);\n';
    const fk = (kolom: string) => INDUK + `CREATE TABLE t (id INTEGER PRIMARY KEY, kelas_id INTEGER ${kolom});`;

    it('REFERENCES yang hilang dilaporkan foreignKeyKurang', () => {
      expect(beda(fk(''), fk('REFERENCES kelas(id)'), 't')).toEqual([
        { jenis: 'foreignKeyKurang', kolom: ['kelas_id'], tabelRujukan: 'kelas', kolomRujukan: ['id'] },
      ]);
    });

    it('REFERENCES yang tidak diminta dilaporkan foreignKeyLebih', () => {
      expect(beda(fk('REFERENCES kelas(kode)'), fk(''), 't')).toEqual([
        { jenis: 'foreignKeyLebih', kolom: ['kelas_id'], tabelRujukan: 'kelas', kolomRujukan: ['kode'] },
      ]);
    });

    it('rujukan beda huruf, bentuk tabel-level, atau tanpa kolom (ke PRIMARY KEY) dianggap sama', () => {
      const kunci = fk('REFERENCES kelas(id)');
      expect(beda(fk('REFERENCES KELAS(ID)'), kunci, 't')).toEqual([]);
      expect(beda(fk('REFERENCES kelas'), kunci, 't')).toEqual([]);
      expect(
        beda(INDUK + 'CREATE TABLE t (id INTEGER PRIMARY KEY, kelas_id INTEGER, FOREIGN KEY (kelas_id) REFERENCES kelas (id));', kunci, 't'),
      ).toEqual([]);
    });

    it('rujukan ke kolom lain dilaporkan kurang dan lebih', () => {
      expect(beda(fk('REFERENCES kelas(kode)'), fk('REFERENCES kelas(id)'), 't')).toEqual([
        { jenis: 'foreignKeyKurang', kolom: ['kelas_id'], tabelRujukan: 'kelas', kolomRujukan: ['id'] },
        { jenis: 'foreignKeyLebih', kolom: ['kelas_id'], tabelRujukan: 'kelas', kolomRujukan: ['kode'] },
      ]);
    });
  });

  it('kolom kurang dan kolom berlebih', () => {
    const r = beda(KUNCI_CREATE.replace('nilai   REAL', 'skor REAL'));
    expect(r).toEqual([
      { jenis: 'kolomKurang', kolom: 'nilai' },
      { jenis: 'kolomLebih', kolom: 'skor' },
    ]);
  });

  it('tipe dibandingkan menurut afinitas SQLite: VARCHAR(50) setara TEXT, INT setara INTEGER', () => {
    expect(beda(KUNCI_CREATE.replace("kelas   TEXT", "kelas VARCHAR(50)"))).toEqual([]);
    expect(beda(KUNCI_CREATE.replace('nilai   REAL', 'nilai INTEGER'))).toEqual([
      { jenis: 'tipe', kolom: 'nilai', diharapkan: 'REAL', didapat: 'INTEGER' },
    ]);
  });

  it('PRIMARY KEY berbeda', () => {
    const r = beda(KUNCI_CREATE.replace('id      INTEGER PRIMARY KEY', 'id INTEGER'));
    expect(r).toEqual([{ jenis: 'primaryKey', diharapkan: ['id'], didapat: [] }]);
  });

  it('UNIQUE yang hilang dan yang berlebih', () => {
    const r = beda(KUNCI_CREATE.replace('email   TEXT UNIQUE', 'email TEXT').replace('nama    TEXT NOT NULL', 'nama TEXT NOT NULL UNIQUE'));
    expect(r).toEqual([
      { jenis: 'uniqueKurang', kolom: ['email'] },
      { jenis: 'uniqueLebih', kolom: ['nama'] },
    ]);
  });

  it('CREATE UNIQUE INDEX dihitung sebagai UNIQUE', () => {
    const pengguna = KUNCI_CREATE.replace('email   TEXT UNIQUE', 'email TEXT') + '\nCREATE UNIQUE INDEX ix_email ON siswa (email);';
    expect(beda(pengguna)).toEqual([]);
  });

  it('DEFAULT berbeda atau tidak ada', () => {
    expect(beda(KUNCI_CREATE.replace("DEFAULT 'X'", "DEFAULT 'XI'"))).toEqual([
      { jenis: 'default', kolom: 'kelas', diharapkan: "'X'", didapat: "'XI'" },
    ]);
    expect(beda(KUNCI_CREATE.replace(" DEFAULT 'X'", ''))).toEqual([
      { jenis: 'default', kolom: 'kelas', diharapkan: "'X'", didapat: null },
    ]);
  });

  it('DEFAULT NULL sama dengan tanpa DEFAULT', () => {
    expect(beda(KUNCI_CREATE.replace('nilai   REAL', 'nilai REAL DEFAULT NULL'))).toEqual([]);
  });

  it('beberapa perbedaan sekaligus, diurutkan per kolom sesuai kunci', () => {
    const pengguna = 'CREATE TABLE siswa (id INTEGER PRIMARY KEY, nama TEXT, email TEXT UNIQUE, kelas INTEGER NOT NULL, nilai REAL)';
    expect(beda(pengguna)).toEqual([
      { jenis: 'notNull', kolom: 'nama', diharapkan: true, didapat: false },
      { jenis: 'tipe', kolom: 'kelas', diharapkan: 'TEXT', didapat: 'INTEGER' },
      { jenis: 'default', kolom: 'kelas', diharapkan: "'X'", didapat: null },
    ]);
  });
});

describe('jelaskanPerbedaanStruktur', () => {
  it('menghasilkan kalimat Bahasa Indonesia', () => {
    expect(jelaskanPerbedaanStruktur({ jenis: 'notNull', kolom: 'nama', diharapkan: true, didapat: false })).toBe(
      'Kolom nama seharusnya NOT NULL.',
    );
    expect(jelaskanPerbedaanStruktur({ jenis: 'tabelTidakAda', tabel: 'siswa' })).toBe('Tabel siswa belum dibuat.');
    expect(jelaskanPerbedaanStruktur({ jenis: 'tipe', kolom: 'nilai', diharapkan: 'REAL', didapat: 'INTEGER' })).toBe(
      'Tipe kolom nilai seharusnya REAL, bukan INTEGER.',
    );
    expect(
      jelaskanPerbedaanStruktur({ jenis: 'foreignKeyKurang', kolom: ['kelas_id'], tabelRujukan: 'kelas', kolomRujukan: ['id'] }),
    ).toBe('Kolom kelas_id seharusnya REFERENCES kelas(id).');
    expect(
      jelaskanPerbedaanStruktur({ jenis: 'foreignKeyLebih', kolom: ['a', 'b'], tabelRujukan: 'x', kolomRujukan: ['c', 'd'] }),
    ).toBe('Gabungan kolom (a, b) tidak perlu REFERENCES x(c, d).');
  });
});
