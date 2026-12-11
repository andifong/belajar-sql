import type { Lesson } from '../types';

export const operator: Lesson = {
  id: 'operator',
  level: 'dasar',
  title: 'Operator (AND, OR, NOT, IN, BETWEEN, LIKE)',
  apaItu:
    'Operator memungkinkan `WHERE` memakai lebih dari satu syarat atau syarat yang lebih canggih: `AND`, `OR`, dan `NOT` menggabungkan syarat, `IN` mencocokkan salah satu dari daftar nilai, `BETWEEN` mencocokkan rentang, dan `LIKE` mencocokkan pola teks.',
  kapanDipakai: [
    'Mencari produk elektronik yang murah: kategori tertentu `AND` harga di bawah batas.',
    'Melihat pelanggan dari beberapa kota sekaligus, misalnya kota-kota yang masuk program promo.',
    'Mencari produk atau pelanggan dari sepotong nama, misalnya semua produk yang namanya berawalan "K".',
  ],
  contoh: [
    {
      judul: 'AND: semua syarat harus terpenuhi',
      penjelasan:
        'Baris hanya muncul bila kedua syarat benar. Hasilnya produk Elektronik (`kategori_id = 1`) yang harganya paling tinggi 200.000: 3 baris.',
      sql: 'SELECT nama, harga\nFROM produk\nWHERE kategori_id = 1 AND harga <= 200000;',
    },
    {
      judul: 'OR: salah satu syarat cukup',
      penjelasan:
        'Baris muncul bila setidaknya satu syarat benar. Hasilnya pelanggan dari Bandung atau Medan: 5 baris. Setiap syarat harus lengkap, yaitu `kota = ... OR kota = ...`.',
      sql: "SELECT nama, kota\nFROM pelanggan\nWHERE kota = 'Bandung' OR kota = 'Medan';",
    },
    {
      judul: 'Kurung untuk mengatur prioritas',
      penjelasan:
        "`AND` dihitung lebih dulu daripada `OR`, seperti perkalian sebelum penjumlahan. Tanpa kurung, query ini akan membaca `kota = 'Bandung' AND ...` dulu. Dengan kurung, kota Jakarta atau Bandung dicek dulu, baru dipotong dengan tanggal daftar: 5 baris.",
      sql: "SELECT nama, kota, tanggal_daftar\nFROM pelanggan\nWHERE (kota = 'Jakarta' OR kota = 'Bandung')\n  AND tanggal_daftar >= '2024-01-01';",
    },
    {
      judul: 'NOT: membalik syarat',
      penjelasan:
        '`NOT` mengubah syarat menjadi kebalikannya. Di sini pesanan yang statusnya bukan `selesai` dan bukan `dibatalkan`, yaitu yang masih berjalan: 6 baris. Kurung dipakai supaya `NOT` berlaku untuk kedua syarat.',
      sql: "SELECT id, tanggal, status\nFROM pesanan\nWHERE NOT (status = 'selesai' OR status = 'dibatalkan');",
    },
    {
      judul: 'IN: cocok dengan salah satu nilai dalam daftar',
      penjelasan:
        '`IN` adalah cara singkat menulis banyak `OR` pada kolom yang sama. Daftar nilai ditulis di dalam kurung, dipisah koma. Hasilnya produk kategori 1 (Elektronik) atau 4 (Buku): 9 baris.',
      sql: 'SELECT nama, kategori_id\nFROM produk\nWHERE kategori_id IN (1, 4);',
    },
    {
      judul: 'BETWEEN: rentang yang menyertakan kedua ujung',
      penjelasan:
        '`BETWEEN a AND b` sama dengan `>= a AND <= b`. Kedua ujung ikut, jadi Celana Jeans yang harganya tepat 300.000 tetap muncul. Hasilnya 8 baris.',
      sql: 'SELECT nama, harga\nFROM produk\nWHERE harga BETWEEN 100000 AND 300000;',
    },
    {
      judul: 'LIKE dengan %: cocok dengan teks apa pun',
      penjelasan:
        "Tanda `%` mewakili nol karakter atau lebih. `'K%'` berarti diawali K, `'%Set'` berarti diakhiri Set, `'%LED%'` berarti mengandung LED. Query ini menampilkan produk berawalan K: 8 baris. Di SQLite `LIKE` tidak peka huruf besar-kecil untuk huruf biasa (A-Z), jadi `'k%'` memberi hasil yang sama. Di PostgreSQL `LIKE` peka huruf besar-kecil (di sana dipakai `ILIKE`).",
      sql: "SELECT nama\nFROM produk\nWHERE nama LIKE 'K%';",
    },
    {
      judul: 'LIKE dengan _: tepat satu karakter',
      penjelasan:
        "Tanda `_` mewakili tepat satu karakter. `'_ina%'` berarti satu karakter apa pun, lalu `ina`, lalu sisanya bebas. Cocok dengan Rina Kusuma dan Lina Marlina: 2 baris.",
      sql: "SELECT nama, kota\nFROM pelanggan\nWHERE nama LIKE '_ina%';",
    },
  ],
  jebakan: [
    "Lupa kurung pada campuran `AND` dan `OR`. `WHERE kota = 'Jakarta' OR kota = 'Bandung' AND tanggal_daftar >= '2024-01-01'` dibaca sebagai Jakarta (semua tanggal) ATAU Bandung yang daftar sejak 2024. Hasilnya 7 baris, bukan 5. Kalau ragu, pakai kurung.",
    "Menulis `kota = 'Jakarta' OR 'Bandung'`. Ini tidak error, tetapi `'Bandung'` berdiri sendiri bukan perbandingan, jadi hasilnya hanya pelanggan Jakarta. Tulis `kota = 'Jakarta' OR kota = 'Bandung'`, atau lebih singkat `kota IN ('Jakarta', 'Bandung')`.",
    'Membalik urutan `BETWEEN`. Nilai kecil harus di depan: `BETWEEN 300000 AND 100000` tidak menemukan baris sama sekali. Ingat juga kedua ujungnya ikut, jadi tidak perlu `+1` atau `-1`.',
  ],
  tips: [
    'Tiga `OR` atau lebih pada kolom yang sama? Ganti dengan `IN (...)`. Lebih pendek dan lebih mudah dibaca. Kebalikannya `NOT IN (...)`.',
    'Untuk `LIKE`, tanyakan diri sendiri: teksnya diawali, diakhiri, atau mengandung sesuatu? Itu menentukan letak `%`. Catatan dialek: `LIKE` di SQLite tidak membedakan huruf besar-kecil untuk A-Z, sedangkan di PostgreSQL membedakan.',
    'Soal dengan kata "dan" biasanya `AND`, kata "atau" biasanya `OR`. Soal "antara 50 dan 100" bukan `AND`, tetapi `BETWEEN 50 AND 100`.',
  ],
  latihan: [
    {
      id: 'operator-1',
      jenis: 'select',
      soal: 'Tampilkan `nama` dan `harga` produk yang harganya antara 45000 dan 85000, kedua ujung ikut.',
      kunci: 'SELECT nama, harga FROM produk WHERE harga BETWEEN 45000 AND 85000;',
      cekUrutan: false,
      petunjuk: [
        'Ada operator khusus untuk rentang nilai. Ingat bahwa kedua ujung rentang ikut.',
        'Pola: `WHERE harga BETWEEN nilai_kecil AND nilai_besar`.',
      ],
    },
    {
      id: 'operator-2',
      jenis: 'select',
      soal: 'Tampilkan `nama` dan `stok` produk Elektronik (`kategori_id` = 1) yang stoknya kurang dari 50.',
      kunci: 'SELECT nama, stok FROM produk WHERE kategori_id = 1 AND stok < 50;',
      cekUrutan: false,
      petunjuk: [
        'Ada dua syarat yang harus terpenuhi bersamaan, jadi gabungkan dengan operator yang tepat.',
        '`WHERE kategori_id = 1 AND stok < 50`.',
      ],
    },
    {
      id: 'operator-3',
      jenis: 'select',
      soal: 'Tampilkan `nama` dan `kota` pelanggan yang namanya berakhiran `Sari` (misalnya Maya Sari).',
      kunci: "SELECT nama, kota FROM pelanggan WHERE nama LIKE '%Sari';",
      cekUrutan: false,
      petunjuk: [
        'Gunakan `LIKE` dengan pola. Karena yang pasti adalah bagian belakangnya, bagian depan boleh apa saja.',
        "Tanda `%` mewakili sembarang awalan: `LIKE '%Sari'`.",
      ],
    },
    {
      id: 'operator-4',
      jenis: 'select',
      soal: 'Tampilkan `id`, `pelanggan_id`, `tanggal`, dan `status` pesanan yang statusnya `dikirim` atau `diproses`, dan tanggalnya 15 Juli 2024 atau sesudahnya (15 Juli ikut).',
      kunci:
        "SELECT id, pelanggan_id, tanggal, status FROM pesanan WHERE (status = 'dikirim' OR status = 'diproses') AND tanggal >= '2024-07-15';",
      cekUrutan: false,
      petunjuk: [
        'Ada dua kelompok syarat: status (salah satu dari dua) dan tanggal (harus terpenuhi). Syarat status perlu dikelompokkan supaya `AND` tidak dihitung lebih dulu.',
        "Kelompokkan dengan kurung: `WHERE (status = ... OR status = ...) AND tanggal >= '2024-07-15'`. Boleh juga `status IN (...)`.",
      ],
    },
    {
      id: 'operator-5',
      jenis: 'select',
      soal: 'Tampilkan `nama`, `kota`, dan `tanggal_daftar` pelanggan yang kotanya bukan Jakarta, Bandung, atau Surabaya, dan yang mendaftar pada 1 Maret 2024 atau sesudahnya (1 Maret ikut).',
      kunci:
        "SELECT nama, kota, tanggal_daftar FROM pelanggan WHERE kota NOT IN ('Jakarta', 'Bandung', 'Surabaya') AND tanggal_daftar >= '2024-03-01';",
      cekUrutan: false,
      petunjuk: [
        'Untuk "bukan salah satu dari beberapa kota", gabungkan `NOT` dengan `IN`. Lalu tambahkan syarat tanggal dengan `AND`.',
        "`WHERE kota NOT IN ('Jakarta', 'Bandung', 'Surabaya') AND tanggal_daftar >= '2024-03-01'`.",
      ],
    },
  ],
};
