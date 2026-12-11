import type { Lesson } from '../types';

export const subquery: Lesson = {
  id: 'subquery',
  level: 'lanjutan',
  title: 'Subquery',
  apaItu:
    'Subquery adalah `SELECT` di dalam `SELECT` lain, ditulis di antara tanda kurung. Hasil subquery dipakai oleh query luar: sebagai satu nilai, sebagai daftar nilai, sebagai pengecek "ada atau tidak", atau sebagai tabel sementara.',
  kapanDipakai: [
    'Membandingkan dengan nilai hasil hitungan, misalnya mencari produk yang harganya di atas rata-rata semua produk.',
    'Mencari data yang ada atau tidak ada di tabel lain, misalnya pelanggan yang belum pernah memesan.',
    'Menghitung dalam dua tahap, misalnya total per pesanan dulu, baru dicari rata-ratanya.',
  ],
  contoh: [
    {
      judul: 'Subquery satu nilai di WHERE',
      penjelasan:
        'Subquery `(SELECT AVG(harga) FROM produk)` menghasilkan satu angka, lalu dipakai pembanding seperti angka biasa. Hasilnya produk-produk yang lebih mahal daripada rata-rata.',
      sql: 'SELECT nama, harga\nFROM produk\nWHERE harga > (SELECT AVG(harga) FROM produk);',
    },
    {
      judul: 'IN (SELECT ...)',
      penjelasan:
        '`IN` memeriksa apakah nilai ada di dalam daftar yang dihasilkan subquery. Di sini daftarnya adalah semua `produk_id` yang pernah masuk ke `detail_pesanan`, jadi hasilnya produk yang pernah terjual.',
      sql: 'SELECT nama\nFROM produk\nWHERE id IN (SELECT produk_id FROM detail_pesanan);',
    },
    {
      judul: 'NOT IN dan jebakan NULL',
      penjelasan:
        'Kita ingin kategori yang belum punya produk, tetapi hasilnya KOSONG. Penyebabnya: ada produk dengan `kategori_id` NULL, sehingga daftar subquery berisi NULL, dan `NOT IN` tidak pernah bernilai benar bila daftarnya mengandung NULL.',
      sql: 'SELECT nama\nFROM kategori\nWHERE id NOT IN (SELECT kategori_id FROM produk);',
    },
    {
      judul: 'NOT IN yang sudah diperbaiki',
      penjelasan:
        'Buang NULL dari daftar dengan `WHERE kategori_id IS NOT NULL` di dalam subquery. Sekarang kategori tanpa produk muncul.',
      sql: 'SELECT nama\nFROM kategori\nWHERE id NOT IN (\n  SELECT kategori_id FROM produk WHERE kategori_id IS NOT NULL\n);',
    },
    {
      judul: 'EXISTS dan NOT EXISTS',
      penjelasan:
        '`EXISTS` hanya bertanya "adakah minimal satu baris?". Subquery-nya menunjuk ke baris query luar (`p.id`), jadi dicek ulang untuk setiap pelanggan. Ganti dengan `NOT EXISTS` untuk pelanggan yang belum pernah memesan.',
      sql: 'SELECT p.nama\nFROM pelanggan AS p\nWHERE EXISTS (\n  SELECT 1 FROM pesanan AS o WHERE o.pelanggan_id = p.id\n);',
    },
    {
      judul: 'Subquery di FROM (tabel turunan)',
      penjelasan:
        'Subquery di `FROM` bertindak sebagai tabel sementara. Bagian dalam menghitung total tiap pesanan, bagian luar mencari rata-ratanya. Beri tabel turunan alias (di sini `t`). SQLite tidak mewajibkannya, tetapi MySQL menolak tanpa alias.',
      sql: 'SELECT AVG(total) AS rata_rata_pesanan\nFROM (\n  SELECT pesanan_id, SUM(jumlah * harga_satuan) AS total\n  FROM detail_pesanan\n  GROUP BY pesanan_id\n) AS t;',
    },
  ],
  jebakan: [
    '`NOT IN` dengan daftar yang mengandung NULL menghasilkan hasil kosong (lihat contoh ketiga). Tambahkan `WHERE kolom IS NOT NULL` di dalam subquery, atau pakai `NOT EXISTS`.',
    'Memakai subquery satu nilai yang ternyata menghasilkan banyak baris. Pembanding seperti `>` atau `=` mengharapkan satu nilai; kalau perlu daftar, pakai `IN`. Di SQLite tidak muncul error, tetapi hanya baris pertama yang dipakai, sehingga hasilnya diam-diam salah.',
    'Lupa alias pada subquery di `FROM`. Beberapa database (mis. MySQL) menolaknya dengan error; biasakan selalu menulis `AS nama_alias`.',
  ],
  tips: [
    'Tulis dan jalankan subquery-nya sendirian lebih dulu. Kalau hasilnya sudah benar, baru bungkus dengan query luar.',
    'Untuk "tidak punya / belum pernah", `NOT EXISTS` lebih aman daripada `NOT IN` karena tidak terganggu NULL.',
    'Untuk satu nilai hitungan seperti rata-rata, pakai subquery di `WHERE`; untuk hitungan bertahap (total dulu, baru rata-rata), pakai subquery di `FROM`.',
  ],
  latihan: [
    {
      id: 'subquery-1',
      jenis: 'select',
      soal: 'Tampilkan nama dan harga semua produk yang harganya di atas rata-rata harga seluruh produk (dua kolom: `nama`, lalu `harga`).',
      kunci: 'SELECT nama, harga FROM produk WHERE harga > (SELECT AVG(harga) FROM produk);',
      cekUrutan: false,
      petunjuk: [
        'Rata-rata harga bisa dihitung dengan `AVG(harga)`. Taruh perhitungan itu di dalam tanda kurung sebagai pembanding di `WHERE`.',
        'Pola: `SELECT nama, harga FROM produk WHERE harga > (SELECT ... FROM produk);`',
      ],
    },
    {
      id: 'subquery-2',
      jenis: 'select',
      soal: 'Tampilkan nama semua produk yang pernah dipesan, yaitu `id`-nya muncul sebagai `produk_id` di tabel `detail_pesanan`. Satu kolom: `nama`.',
      kunci: 'SELECT nama FROM produk WHERE id IN (SELECT produk_id FROM detail_pesanan);',
      cekUrutan: false,
      petunjuk: [
        'Buat dulu daftar `produk_id` dari `detail_pesanan`, lalu cek apakah `id` produk ada di daftar itu.',
        'Pola: `SELECT nama FROM produk WHERE id IN (SELECT ... FROM detail_pesanan);`',
      ],
    },
    {
      id: 'subquery-3',
      jenis: 'select',
      soal: 'Tampilkan nama pelanggan yang belum pernah membuat pesanan (tidak ada barisnya di tabel `pesanan`). Satu kolom: `nama`.',
      kunci:
        'SELECT nama FROM pelanggan AS p WHERE NOT EXISTS (SELECT 1 FROM pesanan AS o WHERE o.pelanggan_id = p.id);',
      cekUrutan: false,
      petunjuk: [
        'Gunakan `NOT EXISTS` (atau `NOT IN`). Subquery mencari pesanan milik pelanggan yang sedang diperiksa.',
        'Pola: `WHERE NOT EXISTS (SELECT 1 FROM pesanan AS o WHERE o.pelanggan_id = p.id)`, dengan tabel pelanggan diberi alias `p`.',
      ],
    },
    {
      id: 'subquery-4',
      jenis: 'select',
      soal: 'Tampilkan nama kategori yang belum punya satu pun produk (satu kolom: `nama`). Ingat, ada produk yang `kategori_id`-nya NULL.',
      kunci:
        'SELECT nama FROM kategori WHERE id NOT IN (SELECT kategori_id FROM produk WHERE kategori_id IS NOT NULL);',
      cekUrutan: false,
      petunjuk: [
        'Kalau memakai `NOT IN`, hati-hati dengan NULL di dalam daftar subquery. `NOT EXISTS` juga boleh dipakai.',
        'Dengan `NOT IN`, tambahkan `WHERE kategori_id IS NOT NULL` di dalam subquery.',
      ],
    },
    {
      id: 'subquery-5',
      jenis: 'select',
      soal: 'Hitung dulu total nilai tiap pesanan (jumlah × harga_satuan, dijumlahkan per `pesanan_id` di `detail_pesanan`). Lalu tampilkan satu baris berisi dua kolom: total pesanan terbesar, kemudian rata-rata total per pesanan.',
      kunci:
        'SELECT MAX(total) AS terbesar, AVG(total) AS rata_rata FROM (SELECT pesanan_id, SUM(jumlah * harga_satuan) AS total FROM detail_pesanan GROUP BY pesanan_id) AS t;',
      cekUrutan: false,
      petunjuk: [
        'Dua tahap: subquery di `FROM` menghitung total per pesanan, query luar mengambil `MAX` dan `AVG` dari total itu.',
        'Subquery: `SELECT pesanan_id, SUM(jumlah * harga_satuan) AS total FROM detail_pesanan GROUP BY pesanan_id`. Beri alias, lalu `SELECT MAX(total), AVG(total) FROM (...) AS t`.',
      ],
    },
  ],
};
