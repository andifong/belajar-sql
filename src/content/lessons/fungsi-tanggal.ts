import type { Lesson } from '../types';

export const fungsiTanggal: Lesson = {
  id: 'fungsi-tanggal',
  level: 'menengah',
  title: 'Fungsi tanggal',
  apaItu:
    'Fungsi tanggal mengambil bagian dari tanggal (tahun, bulan, hari), menggeser tanggal (tambah 7 hari), dan menghitung selisih dua tanggal. Di SQLite tanggal disimpan sebagai teks berformat ISO `YYYY-MM-DD`, misalnya `2024-03-15`.',
  kapanDipakai: [
    'Membuat laporan per bulan atau per tahun, misalnya jumlah pesanan setiap bulan.',
    'Menghitung perkiraan tanggal, misalnya estimasi barang tiba 5 hari setelah tanggal pesan.',
    'Menghitung selisih waktu, misalnya berapa hari setelah mendaftar seorang pelanggan memesan.',
  ],
  contoh: [
    {
      judul: 'strftime: mengambil bagian tanggal',
      penjelasan:
        "`strftime(format, tanggal)` mengambil bagian tanggal: `%Y` tahun, `%m` bulan (2 digit), `%d` hari (2 digit). Hasilnya teks, jadi bulan Maret tampil sebagai `'03'`, bukan angka 3.",
      sql: "SELECT id, tanggal,\n  strftime('%Y', tanggal) AS tahun,\n  strftime('%m', tanggal) AS bulan,\n  strftime('%d', tanggal) AS hari\nFROM pesanan;",
    },
    {
      judul: 'Laporan pesanan per bulan',
      penjelasan:
        'Format `%Y-%m` menghasilkan teks seperti `2024-03`. Dengan `GROUP BY` pada hasil itu, pesanan terkelompok per bulan.',
      sql: "SELECT strftime('%Y-%m', tanggal) AS bulan, COUNT(*) AS jumlah_pesanan\nFROM pesanan\nGROUP BY strftime('%Y-%m', tanggal)\nORDER BY bulan;",
    },
    {
      judul: 'Menggeser tanggal dengan date()',
      penjelasan:
        "`date(tanggal, '+7 days')` menambah 7 hari. Pergeseran lain: `'-1 month'`, `'+1 year'`, dan `'start of month'` (kembali ke tanggal 1 bulan itu).",
      sql: "SELECT id, tanggal,\n  date(tanggal, '+7 days') AS tujuh_hari_lagi,\n  date(tanggal, 'start of month') AS awal_bulan,\n  date(tanggal, '+1 month') AS sebulan_lagi\nFROM pesanan;",
    },
    {
      judul: 'Selisih hari dengan julianday()',
      penjelasan:
        '`julianday(tanggal)` mengubah tanggal menjadi bilangan hari, sehingga dua tanggal bisa dikurangkan langsung. Hasilnya bilangan hari (bisa berkoma); `CAST(... AS INTEGER)` membuang angka di belakang koma.',
      sql: 'SELECT ps.id, p.tanggal_daftar, ps.tanggal AS tanggal_pesan,\n  CAST(julianday(ps.tanggal) - julianday(p.tanggal_daftar) AS INTEGER) AS hari_sejak_daftar\nFROM pesanan ps\nJOIN pelanggan p ON p.id = ps.pelanggan_id;',
    },
    {
      judul: 'Menyaring rentang tanggal',
      penjelasan:
        'Karena formatnya `YYYY-MM-DD`, urutan teks sama dengan urutan waktu. Rentang bisa disaring langsung dengan `>=` dan `<`, tanpa fungsi. Query ini mengambil pesanan bulan April 2024.',
      sql: "SELECT id, tanggal, status\nFROM pesanan\nWHERE tanggal >= '2024-04-01' AND tanggal < '2024-05-01';",
    },
  ],
  jebakan: [
    'Format tanggal yang bukan ISO. Teks seperti `15/03/2024` tidak dikenali `date()` atau `julianday()` (hasilnya `NULL`) dan tidak bisa dibandingkan dengan benar. Selalu tulis `YYYY-MM-DD`.',
    "Menyangka `strftime('%m', ...)` menghasilkan angka. Hasilnya teks `'03'`, jadi bandingkan dengan `'03'`, bukan `3` (atau `CAST(... AS INTEGER)` dulu).",
    'Memakai tanggal "hari ini" (`\'now\'`) di latihan. Hasilnya berubah setiap hari, jadi jawaban yang benar hari ini bisa salah besok. Soal di sini memakai tanggal tetap dari tabel.',
  ],
  tips: [
    "Untuk rentang waktu, `tanggal >= '2024-04-01' AND tanggal < '2024-05-01'` lebih jelas dan lebih aman daripada membandingkan hasil `strftime`.",
    'Selisih dua tanggal = `julianday(akhir) - julianday(awal)`. Urutan pengurangan menentukan tanda hasilnya: tanggal yang lebih akhir harus di depan.',
    'Dialek: fungsi tanggal sangat berbeda di tiap database. MySQL: `YEAR(tanggal)`, `MONTH(tanggal)`, dan `DATEDIFF(akhir, awal)`. PostgreSQL: `EXTRACT(YEAR FROM tanggal)`, selisih dengan `akhir - awal` (hasil hari), dan `AGE(akhir, awal)`. SQL Server: `DATEDIFF(day, awal, akhir)`. Fungsi `strftime` dan `julianday` hanya ada di SQLite.',
  ],
  latihan: [
    {
      id: 'fungsi-tanggal-1',
      jenis: 'select',
      soal: 'Tampilkan id dan tanggal pesanan yang dibuat pada bulan Maret 2024 (dua kolom: `id`, lalu `tanggal`).',
      kunci: "SELECT id, tanggal FROM pesanan WHERE strftime('%Y-%m', tanggal) = '2024-03';",
      cekUrutan: false,
      petunjuk: [
        'Ambil tahun dan bulan dari `tanggal` dengan `strftime`, lalu bandingkan dengan teks `2024-03`. Rentang `>=` dan `<` juga boleh.',
        "`WHERE strftime('%Y-%m', tanggal) = '2024-03'`",
      ],
    },
    {
      id: 'fungsi-tanggal-2',
      jenis: 'select',
      soal: "Tampilkan id pesanan dan perkiraan tanggal tiba (5 hari setelah `tanggal`), hanya untuk pesanan berstatus 'dikirim' (dua kolom).",
      kunci:
        "SELECT id, date(tanggal, '+5 days') AS perkiraan_tiba FROM pesanan WHERE status = 'dikirim';",
      cekUrutan: false,
      petunjuk: [
        'Gunakan `date(tanggal, ...)` dengan pergeseran hari, dan saring status di `WHERE`.',
        "`date(tanggal, '+5 days')` dengan `WHERE status = 'dikirim'`.",
      ],
    },
    {
      id: 'fungsi-tanggal-3',
      jenis: 'select',
      soal: 'Tampilkan jumlah pesanan setiap bulan dalam dua kolom: bulan (format `2024-03`) dan jumlah pesanan. Urutkan dari bulan paling awal.',
      kunci:
        "SELECT strftime('%Y-%m', tanggal) AS bulan, COUNT(*) AS jumlah_pesanan FROM pesanan GROUP BY strftime('%Y-%m', tanggal) ORDER BY bulan;",
      cekUrutan: true,
      petunjuk: [
        'Kelompokkan pesanan menurut tahun-bulan yang diambil dengan `strftime`, lalu hitung tiap kelompok dengan `COUNT(*)`.',
        "`GROUP BY strftime('%Y-%m', tanggal)` lalu `ORDER BY bulan`, dengan `bulan` alias kolom pertama.",
      ],
    },
    {
      id: 'fungsi-tanggal-4',
      jenis: 'select',
      soal: 'Untuk setiap pesanan, tampilkan id pesanan dan berapa hari setelah tanggal daftar pelanggan pesanan itu dibuat (dua kolom).',
      kunci:
        'SELECT ps.id, CAST(julianday(ps.tanggal) - julianday(p.tanggal_daftar) AS INTEGER) AS hari_sejak_daftar FROM pesanan ps JOIN pelanggan p ON p.id = ps.pelanggan_id;',
      cekUrutan: false,
      petunjuk: [
        'Gabungkan `pesanan` dengan `pelanggan`, lalu kurangkan dua tanggal setelah diubah dengan `julianday`. Tanggal pesan ada di depan tanda kurang.',
        '`julianday(ps.tanggal) - julianday(p.tanggal_daftar)`',
      ],
    },
    {
      id: 'fungsi-tanggal-5',
      jenis: 'select',
      soal: 'Untuk pelanggan yang punya paling sedikit 2 pesanan, tampilkan nama dan selisih hari antara pesanan pertama dan pesanan terakhirnya (dua kolom; semua status dihitung).',
      kunci:
        'SELECT p.nama, CAST(julianday(MAX(ps.tanggal)) - julianday(MIN(ps.tanggal)) AS INTEGER) AS rentang_hari FROM pelanggan p JOIN pesanan ps ON ps.pelanggan_id = p.id GROUP BY p.id, p.nama HAVING COUNT(*) >= 2;',
      cekUrutan: false,
      petunjuk: [
        'Kelompokkan per pelanggan. Tanggal pertama adalah `MIN(tanggal)` dan terakhir `MAX(tanggal)`; syarat jumlah pesanan disaring dengan `HAVING`.',
        '`julianday(MAX(ps.tanggal)) - julianday(MIN(ps.tanggal))` dan `HAVING COUNT(*) >= 2`.',
      ],
    },
  ],
};
