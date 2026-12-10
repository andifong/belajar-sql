import { describe, expect, it } from 'vitest';
import { terjemahkanError } from '../../src/lib/errors';

const TABEL = ['kategori', 'produk', 'pelanggan', 'pesanan', 'detail_pesanan'];
const KOLOM = ['id', 'nama', 'harga', 'stok', 'kota', 'email', 'tanggal', 'status'];

// Pesan-pesan di bawah adalah pesan asli sql.js untuk query yang sengaja salah.
describe('terjemahkanError: pola yang dikenali', () => {
  it.each([
    ['no such table: produkk', 'Tabel tidak ditemukan', 'produkk'],
    ['no such column: namaa', 'Kolom tidak ditemukan', 'namaa'],
    ['near "SELEC": syntax error', 'Penulisan SQL salah', 'SELEC'],
    ['incomplete input', 'Query belum selesai', ''],
    ['unrecognized token: "\'abc"', 'Tanda kutip belum ditutup', "'abc"],
    ['ambiguous column name: id', 'Nama kolom ambigu', 'id'],
    ['misuse of aggregate function AVG()', 'Fungsi agregat di tempat yang salah', 'AVG'],
    ['aggregate functions are not allowed in the GROUP BY clause', 'Fungsi agregat di GROUP BY', ''],
    ['UNIQUE constraint failed: pelanggan.email', 'Nilai sudah ada', 'pelanggan.email'],
    ['NOT NULL constraint failed: pelanggan.nama', 'Kolom wajib diisi', 'pelanggan.nama'],
    ['FOREIGN KEY constraint failed', 'Data rujukan tidak cocok', ''],
    ['CHECK constraint failed: harga > 0', 'Nilai melanggar aturan tabel', 'harga > 0'],
    ['table produk already exists', 'Tabel sudah ada', 'produk'],
    ['table kategori has 2 columns but 1 values were supplied', 'Jumlah nilai tidak cocok', '2'],
    ['1 values for 2 columns', 'Jumlah nilai tidak cocok', '2'],
    [
      'SELECTs to the left and right of UNION do not have the same number of result columns',
      'Jumlah kolom UNION tidak sama',
      'UNION',
    ],
    ['no such function: NAMAFUNGSI', 'Fungsi tidak dikenal', 'NAMAFUNGSI'],
    ['wrong number of arguments to function SUBSTR()', 'Jumlah argumen fungsi salah', 'SUBSTR'],
    ['1st ORDER BY term out of range - should be between 1 and 1', 'Nomor kolom ORDER BY di luar batas', '1'],
    ['datatype mismatch', 'Tipe data tidak cocok', ''],
    ['Query masih kosong.', 'Query masih kosong', ''],
  ])('%s', (asli, judul, potongan) => {
    const t = terjemahkanError(asli);
    expect(t.dikenali).toBe(true);
    expect(t.judul).toContain(judul);
    expect(t.penjelasan.length).toBeGreaterThan(10);
    expect(t.saran.length).toBeGreaterThan(10);
    expect(`${t.judul} ${t.penjelasan} ${t.saran}`).toContain(potongan);
    expect(t.asli).toBe(asli);
  });
});

describe('terjemahkanError: saran yang lebih pintar', () => {
  it('menyarankan nama tabel yang mirip', () => {
    expect(terjemahkanError('no such table: produkk', { tabel: TABEL }).saran).toContain(
      'Mungkin maksud Anda `produk`?',
    );
  });

  it('menyebutkan daftar tabel bila tidak ada yang mirip', () => {
    const t = terjemahkanError('no such table: barang', { tabel: TABEL });
    expect(t.saran).not.toContain('Mungkin maksud Anda');
    expect(t.saran).toContain('kategori, produk, pelanggan, pesanan, detail_pesanan');
  });

  it('menyarankan nama kolom yang mirip', () => {
    expect(terjemahkanError('no such column: hargaa', { kolom: KOLOM }).saran).toContain(
      'Mungkin maksud Anda `harga`?',
    );
  });

  it('kolom berawalan alias yang tidak dikenal dijelaskan sebagai masalah alias', () => {
    const t = terjemahkanError('no such column: x.id', { kolom: KOLOM });
    expect(t.penjelasan).toContain('`x`');
    expect(t.saran).toMatch(/alias/i);
  });

  it('salah ketik kata kunci disarankan perbaikannya', () => {
    expect(terjemahkanError('near "SELEC": syntax error').saran).toContain('`SELECT`');
    expect(terjemahkanError('near "FORM": syntax error').saran).toContain('`FROM`');
  });

  it('salah ketik kata kunci di bagian lain query tetap ditemukan', () => {
    // SQLite membaca "namaa FORM" sebagai alias, sehingga error-nya menunjuk ke "produkk".
    const t = terjemahkanError('near "produkk": syntax error', {
      sql: 'SELECT namaa FORM produkk',
      tabel: ['produk'],
      kolom: ['nama'],
    });
    expect(t.saran).toContain('`FORM`');
    expect(t.saran).toContain('`FROM`');
  });

  it('nama tabel/kolom yang benar tidak dianggap salah ketik kata kunci', () => {
    // "kota" mirip "NOT"/"AS"? Tidak boleh disarankan karena "kota" adalah kolom yang ada.
    const t = terjemahkanError('near "WHERE": syntax error', {
      sql: 'SELECT kota, FROM pelanggan WHERE',
      tabel: ['pelanggan'],
      kolom: ['kota'],
    });
    expect(t.saran).not.toContain('Mungkin maksud Anda');
  });

  it('jumlah nilai INSERT menyebutkan angka keduanya', () => {
    const t = terjemahkanError('table kategori has 2 columns but 1 values were supplied');
    expect(t.penjelasan).toContain('2 kolom');
    expect(t.penjelasan).toContain('1 nilai');
  });
});

describe('terjemahkanError: pesan yang tidak dikenal', () => {
  it('tetap memberi judul umum dan menyimpan pesan asli', () => {
    const t = terjemahkanError('sesuatu yang aneh terjadi');
    expect(t.dikenali).toBe(false);
    expect(t.judul).toBe('Query gagal dijalankan');
    expect(t.asli).toBe('sesuatu yang aneh terjadi');
    expect(t.saran.length).toBeGreaterThan(10);
  });
});
