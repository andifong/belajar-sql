import initSqlJs, { type SqlJsStatic } from 'sql.js';
import { beforeAll, describe, expect, it } from 'vitest';
import { cekHasil, type HasilTabel } from '../../src/lib/checker/select';
import { createDb, runQuery, type SqlValue } from '../../src/lib/db';

function hasil(baris: SqlValue[][], kolom = ['a', 'b']): HasilTabel {
  return { kolom, baris };
}

const tanpaUrutan = { cekUrutan: false };
const denganUrutan = { cekUrutan: true };

describe('cekHasil: urutan baris', () => {
  const kunci = hasil([[1, 'Andi'], [2, 'Budi'], [3, 'Citra']]);
  const diacak = hasil([[3, 'Citra'], [1, 'Andi'], [2, 'Budi']]);

  it('hasil identik dianggap benar', () => {
    const r = cekHasil(kunci, kunci, denganUrutan);
    expect(r.benar).toBe(true);
    expect(r.perbedaan).toEqual({ jumlahKolom: null, barisKurang: [], barisLebih: [], urutanSalah: false });
  });

  it('urutan berbeda tetap benar bila cekUrutan: false', () => {
    const r = cekHasil(diacak, kunci, tanpaUrutan);
    expect(r.benar).toBe(true);
    expect(r.perbedaan.urutanSalah).toBe(false);
  });

  it('urutan berbeda salah bila cekUrutan: true, dilaporkan sebagai urutanSalah', () => {
    const r = cekHasil(diacak, kunci, denganUrutan);
    expect(r.benar).toBe(false);
    expect(r.perbedaan).toEqual({ jumlahKolom: null, barisKurang: [], barisLebih: [], urutanSalah: true });
  });

  it('bila isi berbeda, urutanSalah tidak ikut dilaporkan', () => {
    const r = cekHasil(hasil([[2, 'Budi'], [1, 'Andi']]), kunci, denganUrutan);
    expect(r.benar).toBe(false);
    expect(r.perbedaan.urutanSalah).toBe(false);
    expect(r.perbedaan.barisKurang).toEqual([[3, 'Citra']]);
  });
});

describe('cekHasil: baris kurang dan berlebih', () => {
  it('melaporkan baris yang kurang dan yang berlebih beserta nilainya', () => {
    const kunci = hasil([[1, 'Andi'], [2, 'Budi'], [3, 'Citra']]);
    const pengguna = hasil([[1, 'Andi'], [4, 'Dewi'], [5, 'Eka']]);
    const r = cekHasil(pengguna, kunci, tanpaUrutan);
    expect(r.benar).toBe(false);
    expect(r.perbedaan.barisKurang).toEqual([[2, 'Budi'], [3, 'Citra']]);
    expect(r.perbedaan.barisLebih).toEqual([[4, 'Dewi'], [5, 'Eka']]);
  });

  it('baris duplikat dihitung: kunci punya A dua kali, pengguna sekali', () => {
    const kunci = hasil([[1, 'A'], [1, 'A'], [2, 'B']]);
    const pengguna = hasil([[1, 'A'], [2, 'B']]);
    const r = cekHasil(pengguna, kunci, tanpaUrutan);
    expect(r.benar).toBe(false);
    expect(r.perbedaan.barisKurang).toEqual([[1, 'A']]);
    expect(r.perbedaan.barisLebih).toEqual([]);
  });

  it('baris duplikat berlebih: pengguna punya A tiga kali, kunci sekali', () => {
    const r = cekHasil(hasil([[1, 'A'], [1, 'A'], [1, 'A']]), hasil([[1, 'A']]), tanpaUrutan);
    expect(r.perbedaan.barisKurang).toEqual([]);
    expect(r.perbedaan.barisLebih).toEqual([[1, 'A'], [1, 'A']]);
  });

  it('hasil kosong di kedua sisi dianggap benar', () => {
    expect(cekHasil(hasil([]), hasil([]), denganUrutan).benar).toBe(true);
  });

  it('pengguna kosong: semua baris kunci kurang', () => {
    const r = cekHasil(hasil([]), hasil([[1, 'A'], [2, 'B']]), tanpaUrutan);
    expect(r.perbedaan.barisKurang).toEqual([[1, 'A'], [2, 'B']]);
  });
});

describe('cekHasil: jumlah kolom', () => {
  it('melaporkan jumlah kolom berbeda tanpa membandingkan baris', () => {
    const kunci = hasil([[1, 'A']], ['id', 'nama']);
    const pengguna = hasil([[1, 'A', 9]], ['id', 'nama', 'harga']);
    const r = cekHasil(pengguna, kunci, denganUrutan);
    expect(r.benar).toBe(false);
    expect(r.perbedaan).toEqual({
      jumlahKolom: { diharapkan: 2, didapat: 3 },
      barisKurang: [],
      barisLebih: [],
      urutanSalah: false,
    });
  });

  it('nama kolom diabaikan, yang dibandingkan posisi kolom', () => {
    const r = cekHasil(hasil([[1, 'A']], ['x', 'y']), hasil([[1, 'A']], ['id', 'nama']), tanpaUrutan);
    expect(r.benar).toBe(true);
  });

  it('kolom tertukar posisinya dianggap beda', () => {
    const r = cekHasil(hasil([['A', 1]]), hasil([[1, 'A']]), tanpaUrutan);
    expect(r.benar).toBe(false);
  });
});

describe('cekHasil: perbandingan nilai', () => {
  const sama = (a: SqlValue, b: SqlValue) => cekHasil(hasil([[a]], ['x']), hasil([[b]], ['x']), tanpaUrutan).benar;

  it('1.0 sama dengan 1', () => {
    expect(sama(1.0, 1)).toBe(true);
  });

  it('angka yang beda di digit ke-10 dianggap sama (hasil pembagian/AVG)', () => {
    expect(sama(2 / 3, 0.6666666667)).toBe(true);
    expect(sama(123456.78901234, 123456.78901235)).toBe(true);
    expect(sama(0.1 + 0.2, 0.3)).toBe(true);
  });

  it('angka yang memang beda tetap dianggap beda', () => {
    expect(sama(1, 2)).toBe(false);
    expect(sama(0.5, 0.51)).toBe(false);
    expect(sama(1000000, 1000001)).toBe(false);
  });

  it('NULL hanya sama dengan NULL', () => {
    expect(sama(null, null)).toBe(true);
    expect(sama(null, 0)).toBe(false);
    expect(sama(null, '')).toBe(false);
    expect(sama('NULL', null)).toBe(false);
  });

  it("teks '1' berbeda dengan angka 1", () => {
    expect(sama('1', 1)).toBe(false);
    expect(sama(1, '1')).toBe(false);
  });

  it('teks dibandingkan persis (peka huruf besar/kecil)', () => {
    expect(sama('Andi', 'Andi')).toBe(true);
    expect(sama('andi', 'Andi')).toBe(false);
  });

  it('blob dibandingkan isinya', () => {
    expect(sama(new Uint8Array([1, 2, 3]), new Uint8Array([1, 2, 3]))).toBe(true);
    expect(sama(new Uint8Array([1, 2, 3]), new Uint8Array([1, 2, 4]))).toBe(false);
    expect(sama(new Uint8Array([1, 2]), new Uint8Array([1, 2, 3]))).toBe(false);
    expect(sama(new Uint8Array([49]), '1')).toBe(false);
  });

  it('Infinity hanya sama dengan Infinity bertanda sama', () => {
    expect(sama(Infinity, Infinity)).toBe(true);
    expect(sama(-Infinity, -Infinity)).toBe(true);
    expect(sama(Infinity, 5)).toBe(false);
    expect(sama(5, Infinity)).toBe(false);
    expect(sama(Infinity, -Infinity)).toBe(false);
    expect(sama(Number.MAX_VALUE, Infinity)).toBe(false);
  });

  it('integer besar dibandingkan persis, tanpa toleransi', () => {
    expect(sama(1500000000, 1500000001)).toBe(false);
    expect(sama(1500000000, 1500000000)).toBe(true);
    expect(sama(1500000000.0, 1500000000)).toBe(true);
  });

  it('pencocokan tidak serakah: tetap menemukan pemasangan sempurna walau toleransi tidak transitif', () => {
    const kunci = hasil([[1], [1 - 1.4e-9]], ['x']);
    const pengguna = hasil([[1 - 0.5e-9], [1 + 0.8e-9]], ['x']);
    const r = cekHasil(pengguna, kunci, tanpaUrutan);
    expect(r.benar).toBe(true);
    expect(r.perbedaan.barisKurang).toEqual([]);
    expect(r.perbedaan.barisLebih).toEqual([]);
  });

  it('toleransi angka juga berlaku dalam pencocokan multiset', () => {
    const r = cekHasil(hasil([[1.0, 'A'], [2.0000000000001, 'B']]), hasil([[2, 'B'], [1, 'A']]), tanpaUrutan);
    expect(r.benar).toBe(true);
  });
});

describe('cekHasil: integrasi dengan database contoh', () => {
  let SQL: SqlJsStatic;

  beforeAll(async () => {
    SQL = await initSqlJs();
  });

  function jalankan(sql: string): HasilTabel {
    const r = runQuery(createDb(SQL), sql);
    if (!r.ok) throw new Error(r.error);
    return r;
  }

  it('query yang sengaja kurang satu baris terdeteksi, beserta baris yang kurang', () => {
    const kunci = jalankan('SELECT nama FROM produk WHERE harga > 500000');
    const semuaNama = jalankan('SELECT nama FROM produk WHERE harga > 500000 ORDER BY harga DESC');
    const termahal = semuaNama.baris[0];
    const pengguna = jalankan(
      'SELECT nama FROM produk WHERE harga > 500000 AND harga < (SELECT MAX(harga) FROM produk)',
    );
    expect(kunci.baris.length).toBeGreaterThan(1);

    const r = cekHasil(pengguna, kunci, tanpaUrutan);
    expect(r.benar).toBe(false);
    expect(r.perbedaan.barisKurang).toEqual([termahal]);
    expect(r.perbedaan.barisLebih).toEqual([]);
  });

  it('query berbeda dengan hasil sama dianggap benar, nama kolom boleh beda', () => {
    const kunci = jalankan('SELECT nama, harga FROM produk WHERE harga > 500000');
    const pengguna = jalankan(
      'SELECT nama AS n, harga * 1.0 AS h FROM produk WHERE NOT harga <= 500000 ORDER BY nama',
    );
    expect(cekHasil(pengguna, kunci, tanpaUrutan).benar).toBe(true);
  });

  it('AVG yang dihitung dengan cara berbeda dianggap sama', () => {
    const kunci = jalankan('SELECT AVG(harga) FROM produk');
    const pengguna = jalankan('SELECT SUM(harga) * 1.0 / COUNT(*) FROM produk');
    expect(cekHasil(pengguna, kunci, denganUrutan).benar).toBe(true);
  });
});
