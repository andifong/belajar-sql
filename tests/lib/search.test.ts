import { describe, expect, it } from 'vitest';
import { CHEATSHEET, dokumenTopik } from '../../src/content/cheatsheet';
import { cari, normalisasi, type Dokumen } from '../../src/lib/search';

type Item = { id: string } & Dokumen;

const DAFTAR: Item[] = [
  { id: 'select', judul: 'SELECT', kataKunci: ['kolom'], isi: ['SELECT nama FROM produk;'] },
  {
    id: 'group-by',
    judul: 'GROUP BY',
    kataKunci: ['kelompok'],
    isi: ['SELECT kota, COUNT(*) FROM pelanggan GROUP BY kota;'],
  },
  {
    id: 'having',
    judul: 'HAVING',
    kataKunci: ['saring kelompok'],
    isi: [
      'Menyaring hasil GROUP BY.',
      'SELECT kota FROM pelanggan GROUP BY kota HAVING COUNT(*) > 2;',
    ],
  },
  {
    id: 'left-join',
    judul: 'LEFT JOIN',
    kataKunci: ['gabung'],
    isi: ['Baris tanpa pasangan diisi NULL.', 'SELECT * FROM kategori_produk;'],
  },
];

const cariId = (query: string) => cari(DAFTAR, query, (d) => d).map((d) => d.id);

describe('normalisasi', () => {
  it('huruf kecil, tanpa spasi dan garis bawah', () => {
    expect(normalisasi('  GROUP  BY ')).toBe('groupby');
    expect(normalisasi('kategori_id')).toBe('kategoriid');
    expect(normalisasi('Left\tJoin\n')).toBe('leftjoin');
  });
});

describe('cari', () => {
  it('query kosong atau hanya spasi mengembalikan semua, urutan asli', () => {
    expect(cariId('')).toEqual(['select', 'group-by', 'having', 'left-join']);
    expect(cariId('   ')).toEqual(['select', 'group-by', 'having', 'left-join']);
  });

  it('tidak peka huruf besar-kecil', () => {
    expect(cariId('having')).toEqual(['having']);
    expect(cariId('HAVING')).toEqual(['having']);
    expect(cariId('HaViNg')).toEqual(['having']);
  });

  it('mencari di judul dan isi, judul yang cocok tampil lebih dulu', () => {
    // "group" ada di judul GROUP BY, dan di isi HAVING.
    expect(cariId('group')).toEqual(['group-by', 'having']);
    // "null" hanya ada di isi LEFT JOIN.
    expect(cariId('null')).toEqual(['left-join']);
  });

  it('mencari di kata kunci, dan kata kunci lebih penting daripada isi', () => {
    expect(cariId('gabung')).toEqual(['left-join']);
    // "kelompok" ada di kata kunci GROUP BY dan HAVING; tidak ada judul yang cocok.
    expect(cariId('kelompok')).toEqual(['group-by', 'having']);
  });

  it('mengabaikan spasi dan garis bawah', () => {
    expect(cariId('groupby')).toEqual(['group-by', 'having']);
    expect(cariId('group_by')).toEqual(['group-by', 'having']);
    expect(cariId('GROUP   BY')).toEqual(['group-by', 'having']);
    expect(cariId('leftjoin')).toEqual(['left-join']);
    // "kategori produk" cocok dengan "kategori_produk" di isi.
    expect(cariId('kategoriproduk')).toEqual(['left-join']);
  });

  it('beberapa kata: semua kata harus ada, urutan bebas', () => {
    expect(cariId('by group')).toEqual(['group-by', 'having']);
    expect(cariId('count kota')).toEqual(['group-by', 'having']);
    expect(cariId('left null')).toEqual(['left-join']);
    expect(cariId('left xyz')).toEqual([]);
  });

  it('judul yang cocok persis diutamakan daripada judul yang hanya memuat kata-katanya', () => {
    const daftar: Item[] = [
      { id: 'a', judul: 'JOIN kiri (LEFT)', isi: [] },
      { id: 'b', judul: 'LEFT JOIN', isi: [] },
    ];
    expect(cari(daftar, 'left join', (d) => d).map((d) => d.id)).toEqual(['b', 'a']);
  });

  it('tidak ada yang cocok menghasilkan daftar kosong', () => {
    expect(cariId('window function')).toEqual([]);
  });
});

describe('cari di cheatsheet', () => {
  const judulHasil = (query: string) => cari(CHEATSHEET, query, dokumenTopik).map((t) => t.judul);

  it('mencari "group" menampilkan GROUP BY dan HAVING, GROUP BY paling atas', () => {
    const hasil = judulHasil('group');
    expect(hasil[0]).toBe('GROUP BY');
    expect(hasil).toContain('HAVING');
  });

  it('setiap topik bisa ditemukan lewat judulnya, dan muncul paling atas', () => {
    for (const t of CHEATSHEET) {
      expect(judulHasil(t.judul)[0], t.judul).toBe(t.judul);
    }
  });

  it('kata Indonesia di kata kunci ikut dicari', () => {
    expect(judulHasil('urutkan')).toContain('ORDER BY');
    expect(judulHasil('gabung tabel')).toEqual(expect.arrayContaining(['INNER JOIN', 'LEFT JOIN']));
    expect(judulHasil('hapus')).toContain('UPDATE & DELETE');
  });
});
