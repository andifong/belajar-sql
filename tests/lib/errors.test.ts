import { describe, expect, it } from 'vitest';
import { terapkanPerbaikan, terjemahkanError } from '../../src/lib/errors';

const TABEL = ['kategori', 'produk', 'pelanggan', 'pesanan', 'detail_pesanan'];
const KOLOM = ['id', 'nama', 'harga', 'stok', 'kota', 'email', 'tanggal', 'status'];

// Pesan-pesan di bawah adalah pesan asli sql.js untuk query yang sengaja salah.
describe('terjemahkanError: pola yang dikenali', () => {
  it.each([
    ['no such table: produkk', 'Tabel `produkk` tidak ada'],
    ['no such column: namaa', 'Kolom `namaa` tidak ada'],
    ['near "SELEC": syntax error', 'Salah ketik `SELEC`'],
    ['near "WHERE": syntax error', 'SQL salah di dekat `WHERE`'],
    ['incomplete input', 'Query belum selesai'],
    ['unrecognized token: "\'abc"', "Tanda kutip belum ditutup: `'abc`"],
    ['ambiguous column name: id', 'Kolom `id` ada di lebih dari satu tabel'],
    ['misuse of aggregate function AVG()', '`AVG()` tidak boleh di WHERE'],
    ['aggregate functions are not allowed in the GROUP BY clause', 'Fungsi agregat tidak boleh di GROUP BY'],
    ['UNIQUE constraint failed: pelanggan.email', 'Nilai `pelanggan.email` sudah dipakai'],
    ['NOT NULL constraint failed: pelanggan.nama', 'Kolom `pelanggan.nama` wajib diisi'],
    ['FOREIGN KEY constraint failed', 'Data rujukan tidak cocok'],
    ['CHECK constraint failed: harga > 0', 'Nilai melanggar aturan `harga > 0`'],
    ['table produk already exists', 'Tabel `produk` sudah ada'],
    ['table kategori has 2 columns but 1 values were supplied', 'Tabel `kategori` punya 2 kolom, tapi diberi 1 nilai'],
    ['1 values for 2 columns', 'Diberi 1 nilai untuk 2 kolom'],
    [
      'SELECTs to the left and right of UNION do not have the same number of result columns',
      'Jumlah kolom di kedua sisi UNION berbeda',
    ],
    ['no such function: NAMAFUNGSI', 'Fungsi `NAMAFUNGSI` tidak ada di SQLite'],
    ['wrong number of arguments to function SUBSTR()', 'Jumlah argumen `SUBSTR()` salah'],
    ['1st ORDER BY term out of range - should be between 1 and 1', 'Nomor kolom ORDER BY di luar batas'],
    ['datatype mismatch', 'Tipe data tidak cocok'],
    ['Query masih kosong.', 'Query masih kosong'],
  ])('%s', (asli, judul) => {
    const t = terjemahkanError(asli);
    expect(t.dikenali).toBe(true);
    expect(t.judul).toBe(judul);
    expect(t.saran.length).toBeGreaterThan(10);
    expect(t.asli).toBe(asli);
  });

  it('setiap pesan ringkas: judul dan saran masing-masing satu kalimat pendek', () => {
    const contoh = [
      'no such table: produkk',
      'no such column: x.id',
      'near "WHERE": syntax error',
      'incomplete input',
      'misuse of aggregate function AVG()',
      'FOREIGN KEY constraint failed',
      'table kategori has 2 columns but 1 values were supplied',
      'no such function: NAMAFUNGSI',
      'sesuatu yang aneh terjadi',
    ];
    for (const asli of contoh) {
      const t = terjemahkanError(asli, { tabel: TABEL, kolom: KOLOM });
      expect(t.judul.length, asli).toBeLessThanOrEqual(60);
      expect(t.saran.length, asli).toBeLessThanOrEqual(110);
    }
  });
});

describe('terjemahkanError: saran yang lebih pintar', () => {
  it('menyarankan nama tabel yang mirip', () => {
    expect(terjemahkanError('no such table: produkk', { tabel: TABEL }).saran).toBe(
      'Maksudnya `produk`?',
    );
  });

  it('menyebutkan daftar tabel bila tidak ada yang mirip', () => {
    const t = terjemahkanError('no such table: barang', { tabel: TABEL });
    expect(t.saran).not.toContain('Maksudnya');
    expect(t.saran).toContain('kategori, produk, pelanggan, pesanan, detail_pesanan');
  });

  it('menyarankan nama kolom yang mirip', () => {
    expect(terjemahkanError('no such column: hargaa', { kolom: KOLOM }).saran).toBe(
      'Maksudnya `harga`?',
    );
  });

  it('kolom berawalan alias yang tidak dikenal dijelaskan sebagai masalah alias', () => {
    const t = terjemahkanError('no such column: x.id', { kolom: KOLOM });
    expect(t.judul).toBe('Alias `x` tidak dikenal');
    expect(t.saran).toMatch(/alias/i);
  });

  it('salah ketik kata kunci disarankan perbaikannya', () => {
    expect(terjemahkanError('near "SELEC": syntax error').saran).toBe('Maksudnya `SELECT`?');
    expect(terjemahkanError('near "FORM": syntax error').saran).toBe('Maksudnya `FROM`?');
  });

  it('salah ketik kata kunci di bagian lain query tetap ditemukan', () => {
    // SQLite membaca "namaa FORM" sebagai alias, sehingga error-nya menunjuk ke "produkk".
    const t = terjemahkanError('near "produkk": syntax error', {
      sql: 'SELECT namaa FORM produkk',
      tabel: ['produk'],
      kolom: ['nama'],
    });
    expect(t.judul).toBe('Salah ketik `FORM`');
    expect(t.saran).toBe('Maksudnya `FROM`?');
  });

  it('nama tabel/kolom yang benar tidak dianggap salah ketik kata kunci', () => {
    // "kota" mirip "NOT"/"AS"? Tidak boleh disarankan karena "kota" adalah kolom yang ada.
    const t = terjemahkanError('near "WHERE": syntax error', {
      sql: 'SELECT kota, FROM pelanggan WHERE',
      tabel: ['pelanggan'],
      kolom: ['kota'],
    });
    expect(t.saran).not.toContain('Maksudnya');
  });
});

describe('terjemahkanError: perbaikan otomatis', () => {
  it('salah ketik tabel → perbaikan ke nama tabel yang mirip', () => {
    const t = terjemahkanError('no such table: produkk', { tabel: TABEL });
    expect(t.perbaikan).toEqual({ dari: 'produkk', ke: 'produk' });
  });

  it('salah ketik kolom → perbaikan ke nama kolom yang mirip', () => {
    const t = terjemahkanError('no such column: hargaa', { kolom: KOLOM });
    expect(t.perbaikan).toEqual({ dari: 'hargaa', ke: 'harga' });
  });

  it('salah ketik kata kunci → perbaikan dengan gaya huruf yang sama', () => {
    expect(terjemahkanError('near "SELEC": syntax error').perbaikan).toEqual({
      dari: 'SELEC',
      ke: 'SELECT',
    });
    expect(
      terjemahkanError('near "produk": syntax error', { sql: 'select nama form produk' }).perbaikan,
    ).toEqual({ dari: 'form', ke: 'from' });
  });

  it('tidak ada perbaikan bila tidak ada tebakan yang meyakinkan', () => {
    expect(terjemahkanError('no such table: barang', { tabel: TABEL }).perbaikan).toBeUndefined();
    expect(terjemahkanError('no such column: x.id', { kolom: KOLOM }).perbaikan).toBeUndefined();
    expect(terjemahkanError('FOREIGN KEY constraint failed').perbaikan).toBeUndefined();
  });
});

describe('terapkanPerbaikan', () => {
  it('mengganti kata utuh di semua tempat', () => {
    expect(
      terapkanPerbaikan('SELECT * FROM produkk JOIN x ON x.id = produkk.id', {
        dari: 'produkk',
        ke: 'produk',
      }),
    ).toBe('SELECT * FROM produk JOIN x ON x.id = produk.id');
  });

  it('tidak mengganti potongan kata lain', () => {
    expect(terapkanPerbaikan('SELECT form_id, form FROM t', { dari: 'form', ke: 'from' })).toBe(
      'SELECT form_id, from FROM t',
    );
  });

  it('tidak mengubah teks di dalam tanda kutip', () => {
    expect(
      terapkanPerbaikan("SELECT nama FORM produk WHERE nama = 'FORM'", { dari: 'FORM', ke: 'FROM' }),
    ).toBe("SELECT nama FROM produk WHERE nama = 'FORM'");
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
