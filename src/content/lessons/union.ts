import type { Lesson } from '../types';

export const union: Lesson = {
  id: 'union',
  level: 'lanjutan',
  title: 'UNION dan UNION ALL',
  apaItu:
    '`UNION` menumpuk hasil dua `SELECT` atau lebih menjadi satu daftar panjang (baris ditambah ke bawah, bukan kolom ke samping). `UNION` membuang baris kembar, sedangkan `UNION ALL` menyimpan semuanya.',
  kapanDipakai: [
    'Menggabung daftar dari beberapa tabel dengan bentuk yang mirip, misalnya semua nama produk dan nama kategori dalam satu kolom.',
    'Menggabung dua kelompok dengan syarat yang berbeda, misalnya produk yang murah dan produk yang stoknya banyak.',
    'Menambah baris ringkasan di bawah laporan, misalnya baris "total" di bawah jumlah per status.',
  ],
  contoh: [
    {
      judul: 'UNION membuang baris kembar',
      penjelasan:
        'Kabel USB-C, Teh Melati, dan Keripik Singkong memenuhi KEDUA syarat (murah dan stok di atas 100). Dengan `UNION`, masing-masing hanya muncul sekali.',
      sql: 'SELECT nama, harga FROM produk WHERE harga < 50000\nUNION\nSELECT nama, harga FROM produk WHERE stok > 100;',
    },
    {
      judul: 'UNION ALL menyimpan semua baris',
      penjelasan:
        'Query yang sama dengan `UNION ALL`: tiga produk tadi muncul dua kali karena memenuhi kedua `SELECT`. `UNION ALL` juga lebih cepat karena tidak perlu memeriksa duplikat.',
      sql: 'SELECT nama, harga FROM produk WHERE harga < 50000\nUNION ALL\nSELECT nama, harga FROM produk WHERE stok > 100;',
    },
    {
      judul: 'Nama kolom dari SELECT pertama, ORDER BY di akhir',
      penjelasan:
        'Kolom hasil bernama `judul` dan `jenis`, diambil dari `SELECT` pertama (nama kolom di `SELECT` kedua diabaikan). `ORDER BY` ditulis sekali di paling akhir dan berlaku untuk seluruh hasil gabungan.',
      sql: "SELECT nama AS judul, 'produk' AS jenis FROM produk\nUNION ALL\nSELECT nama, 'kategori' FROM kategori\nORDER BY judul;",
    },
    {
      judul: 'Baris total di bawah laporan',
      penjelasan:
        'Bagian atas menghitung pesanan per status, bagian bawah menambah satu baris berisi teks `total` dan jumlah seluruh pesanan.',
      sql: "SELECT status, COUNT(*) AS jumlah FROM pesanan GROUP BY status\nUNION ALL\nSELECT 'total', COUNT(*) FROM pesanan;",
    },
  ],
  jebakan: [
    'Jumlah kolom tidak sama. `SELECT nama, harga ... UNION SELECT nama ...` menghasilkan error karena `SELECT` pertama punya dua kolom dan yang kedua satu.',
    'Urutan kolom tertukar. SQL mencocokkan kolom menurut POSISI, bukan nama. `SELECT nama, harga ... UNION SELECT harga, nama ...` tidak error, tetapi hasilnya campur aduk (nama dan harga bercampur dalam satu kolom).',
    'Menulis `ORDER BY` di tiap `SELECT`. `ORDER BY` hanya boleh sekali, di paling akhir, dan sebaiknya memakai nama kolom dari `SELECT` pertama.',
  ],
  tips: [
    'Pakai `UNION ALL` bila Anda yakin tidak ada duplikat atau duplikat memang perlu dipertahankan; pakai `UNION` bila baris kembar harus dibuang.',
    "Untuk menandai asal baris, tambahkan kolom teks tetap di tiap `SELECT`, misalnya `'produk' AS jenis`.",
    'Cek kedua `SELECT` satu per satu lebih dulu: jumlah kolom sama, urutan sama, dan jenis isinya cocok (teks dengan teks, angka dengan angka).',
  ],
  latihan: [
    {
      id: 'union-1',
      jenis: 'select',
      soal: 'Tampilkan satu kolom `nama` berisi produk yang harganya lebih dari 300000 digabung dengan produk yang stoknya kurang dari 20 (stok NULL tidak dihitung). Produk yang memenuhi keduanya hanya boleh muncul sekali.',
      kunci:
        'SELECT nama FROM produk WHERE harga > 300000 UNION SELECT nama FROM produk WHERE stok < 20;',
      cekUrutan: false,
      petunjuk: [
        'Tulis dua `SELECT nama FROM produk` dengan syarat masing-masing, lalu sambungkan. Pilih `UNION` atau `UNION ALL` sesuai kebutuhan "hanya sekali".',
        '`SELECT nama FROM produk WHERE harga > 300000 UNION SELECT nama FROM produk WHERE ...;` Lengkapi syarat stoknya.',
      ],
    },
    {
      id: 'union-2',
      jenis: 'select',
      soal: "Tampilkan dua kolom: `nama` dan `jenis`. Isinya semua nama kategori dengan jenis berisi teks `kategori`, digabung dengan semua nama produk dengan jenis berisi teks `produk`.",
      kunci:
        "SELECT nama, 'kategori' AS jenis FROM kategori UNION ALL SELECT nama, 'produk' FROM produk;",
      cekUrutan: false,
      petunjuk: [
        "Kolom `jenis` bisa dibuat dari teks tetap di `SELECT`, misalnya `'kategori' AS jenis`. Kedua `SELECT` harus punya dua kolom dengan urutan sama.",
        "`SELECT nama, 'kategori' FROM kategori UNION ALL SELECT ...;` Bagian kedua mengikuti pola yang sama untuk tabel `produk`.",
      ],
    },
    {
      id: 'union-3',
      jenis: 'select',
      soal: "Tampilkan satu kolom `pelanggan_id` berisi pelanggan yang punya pesanan berstatus `dibatalkan` digabung dengan pelanggan yang punya pesanan berstatus `diproses`. Tiap pelanggan hanya muncul satu kali.",
      kunci:
        "SELECT pelanggan_id FROM pesanan WHERE status = 'dibatalkan' UNION SELECT pelanggan_id FROM pesanan WHERE status = 'diproses';",
      cekUrutan: false,
      petunjuk: [
        'Satu `SELECT` untuk tiap status, disambung dengan operator yang otomatis membuang duplikat.',
        "`SELECT pelanggan_id FROM pesanan WHERE status = 'dibatalkan' UNION SELECT ...` (isi bagian kedua untuk status `diproses`).",
      ],
    },
    {
      id: 'union-4',
      jenis: 'select',
      soal: "Tampilkan tiga kolom: `nama`, `harga`, dan `golongan`. Isinya produk berharga di bawah 30000 (golongan `murah`) digabung dengan produk berharga di atas 500000 (golongan `mahal`). Urutkan dari harga terendah.",
      kunci:
        "SELECT nama, harga, 'murah' AS golongan FROM produk WHERE harga < 30000 UNION ALL SELECT nama, harga, 'mahal' FROM produk WHERE harga > 500000 ORDER BY harga;",
      cekUrutan: true,
      petunjuk: [
        "Tiap `SELECT` menambahkan teks tetap (`'murah'` atau `'mahal'`) sebagai kolom ketiga. `ORDER BY` ditulis sekali, di paling akhir.",
        'Akhiri dengan `ORDER BY harga;` setelah `SELECT` terakhir, bukan di tengah.',
      ],
    },
    {
      id: 'union-5',
      jenis: 'select',
      soal: "Tampilkan jumlah pesanan per `status` (dua kolom: status dan jumlah), lalu satu baris tambahan di bawahnya dengan teks `total` pada kolom pertama dan jumlah seluruh pesanan pada kolom kedua.",
      kunci:
        "SELECT status, COUNT(*) AS jumlah FROM pesanan GROUP BY status UNION ALL SELECT 'total', COUNT(*) FROM pesanan;",
      cekUrutan: false,
      petunjuk: [
        'Bagian pertama memakai `GROUP BY status`. Bagian kedua hanya `COUNT(*)` tanpa `GROUP BY`, dengan teks `total` sebagai kolom pertama.',
        "`SELECT status, COUNT(*) FROM pesanan GROUP BY status UNION ALL SELECT ..., COUNT(*) FROM pesanan;` Isi titik-titik dengan teks tetap.",
      ],
    },
  ],
};
