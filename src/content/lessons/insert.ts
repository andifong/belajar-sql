import type { Lesson } from '../types';

export const insert: Lesson = {
  id: 'insert',
  level: 'lanjutan',
  title: 'INSERT',
  apaItu:
    '`INSERT INTO` dipakai untuk menambah baris baru ke sebuah tabel. Anda menyebut tabel dan kolom yang diisi, lalu nilainya di `VALUES`. Berbeda dari `SELECT`, perintah ini mengubah isi tabel.',
  kapanDipakai: [
    'Mendaftarkan pelanggan baru atau menambah produk baru ke toko.',
    'Memasukkan beberapa baris sekaligus, misalnya tiga kategori baru dalam satu perintah.',
    'Menyalin data dari tabel lain, misalnya membuat produk baru dari produk yang sudah ada.',
  ],
  contoh: [
    {
      judul: 'Satu baris, dengan daftar kolom',
      penjelasan:
        'Nama kolom ditulis di dalam kurung setelah nama tabel, nilainya di `VALUES` dengan urutan yang sama. Kolom `id` tidak ditulis, jadi SQLite mengisinya otomatis (nomor berikutnya). Query kedua menampilkan hasilnya: baris baru muncul dengan `id` 7.',
      sql: "INSERT INTO kategori (nama) VALUES ('Mainan');\nSELECT * FROM kategori;",
    },
    {
      judul: 'Beberapa baris sekaligus',
      penjelasan:
        'Tulis beberapa kurung nilai di `VALUES`, dipisah koma. Satu perintah menambah dua baris, dan `id` otomatis diberikan berurutan.',
      sql: "INSERT INTO kategori (nama) VALUES\n  ('Otomotif'),\n  ('Taman');\nSELECT * FROM kategori;",
    },
    {
      judul: 'Kolom yang dikosongkan jadi NULL',
      penjelasan:
        'Kolom yang tidak disebut diisi `NULL` (kecuali ada nilai bawaan). Di sini `email` tidak ditulis, jadi pelanggan baru tidak punya email. Kolom `NOT NULL` seperti `kota` wajib diisi.',
      sql: "INSERT INTO pelanggan (nama, kota, tanggal_daftar)\nVALUES ('Citra Lestari', 'Malang', '2024-08-10');\nSELECT * FROM pelanggan WHERE nama = 'Citra Lestari';",
    },
    {
      judul: 'INSERT ... SELECT',
      penjelasan:
        'Nilai tidak harus diketik: hasil sebuah `SELECT` bisa langsung dimasukkan. Di sini setiap kategori dengan `id` 1 sampai 2 disalin dengan nama berawalan "Arsip ". Jumlah dan urutan kolom `SELECT` harus cocok dengan daftar kolom di `INSERT`.',
      sql: "INSERT INTO kategori (nama)\nSELECT 'Arsip ' || nama FROM kategori WHERE id <= 2;\nSELECT * FROM kategori;",
    },
  ],
  jebakan: [
    'Menulis `INSERT INTO tabel VALUES (...)` tanpa daftar kolom. Nilai harus pas dengan urutan SEMUA kolom tabel; kalau suatu hari kolom ditambah atau urutannya berubah, perintah lama bisa error atau mengisi kolom yang salah. Biasakan selalu menulis daftar kolom.',
    'Jumlah nilai tidak sama dengan jumlah kolom, atau kolom `NOT NULL` terlewat. SQLite menolak dengan pesan seperti "NOT NULL constraint failed: pelanggan.kota". Foreign key juga dijaga: memasukkan produk dengan `kategori_id` yang tidak ada di tabel `kategori` ditolak.',
    "Teks tanpa kutip tunggal, atau nama yang mengandung kutip. Teks ditulis seperti `'Mainan'`; jika teksnya sendiri berisi kutip tunggal, gandakan menjadi `''`.",
  ],
  tips: [
    'Biarkan kolom `id` otomatis (`INTEGER PRIMARY KEY`) kecuali soal menyuruh mengisinya: lebih aman daripada menebak nomor yang masih kosong.',
    'Setelah `INSERT`, cek dengan `SELECT` pada tabel yang sama. Tabel target ditampilkan juga di bawah hasil Jalankan.',
    'Soal ditulis dengan nilai persis (teks, angka, tanggal). Salin nilainya apa adanya, karena yang dinilai adalah isi tabel sesudah perintah dijalankan.',
  ],
  latihan: [
    {
      id: 'insert-1',
      jenis: 'ubah',
      tabelTarget: 'kategori',
      soal: "Tambahkan satu kategori baru ke tabel `kategori` dengan `nama` 'Mainan'. Biarkan `id` diisi otomatis.",
      kunci: "INSERT INTO kategori (nama) VALUES ('Mainan');",
      petunjuk: [
        'Perintahnya `INSERT INTO`. Hanya kolom `nama` yang perlu Anda isi, karena `id` dibuat otomatis.',
        "Pola: `INSERT INTO kategori (nama) VALUES ('...');` Isi dengan teks yang diminta soal.",
      ],
    },
    {
      id: 'insert-2',
      jenis: 'ubah',
      tabelTarget: 'kategori',
      soal: "Tambahkan dua kategori baru ke tabel `kategori` dalam urutan ini: 'Otomotif' lalu 'Taman'. Biarkan `id` diisi otomatis.",
      kunci: "INSERT INTO kategori (nama) VALUES ('Otomotif'), ('Taman');",
      petunjuk: [
        'Satu `INSERT` boleh membawa beberapa baris: setelah `VALUES`, tulis beberapa kurung nilai dipisah koma.',
        "Pola: `INSERT INTO kategori (nama) VALUES ('A'), ('B');` dengan nama sesuai soal dan urutan yang sama.",
      ],
    },
    {
      id: 'insert-3',
      jenis: 'ubah',
      tabelTarget: 'pelanggan',
      soal: "Tambahkan pelanggan baru ke tabel `pelanggan`: `nama` 'Citra Lestari', `kota` 'Malang', `tanggal_daftar` '2024-08-10'. Biarkan `id` otomatis dan `email` kosong (NULL).",
      kunci:
        "INSERT INTO pelanggan (nama, kota, tanggal_daftar)\nVALUES ('Citra Lestari', 'Malang', '2024-08-10');",
      petunjuk: [
        'Hanya tiga kolom yang diisi. Kolom `id` dan `email` cukup tidak disebut, maka `id` otomatis dan `email` menjadi NULL.',
        'Pola: `INSERT INTO pelanggan (nama, kota, tanggal_daftar) VALUES (..., ..., ...);` Nilai ditulis sesuai urutan kolom di kurung pertama.',
      ],
    },
    {
      id: 'insert-4',
      jenis: 'ubah',
      tabelTarget: 'produk',
      soal: "Tambahkan produk baru ke tabel `produk`: `nama` 'Gantungan Kunci', `kategori_id` 5, `harga` 12000, `ditambahkan` '2024-08-12'. Biarkan `id` otomatis dan `stok` kosong (NULL).",
      kunci:
        "INSERT INTO produk (nama, kategori_id, harga, ditambahkan)\nVALUES ('Gantungan Kunci', 5, 12000, '2024-08-12');",
      petunjuk: [
        'Angka ditulis tanpa kutip, teks dan tanggal dengan kutip tunggal. `id` dan `stok` tidak perlu disebut.',
        "Pola: `INSERT INTO produk (nama, kategori_id, harga, ditambahkan) VALUES ('...', 5, 12000, '...');`",
      ],
    },
    {
      id: 'insert-5',
      jenis: 'ubah',
      tabelTarget: 'produk',
      soal: "Tambahkan satu produk baru ke tabel `produk` dengan menyalin produk ber-`id` 11 memakai `INSERT ... SELECT`: `nama` = nama lama diikuti ' Premium' (nama lama, spasi, Premium), `kategori_id` dan `stok` sama dengan produk lama, `harga` dua kali harga lama, dan `ditambahkan` '2024-08-15'. Biarkan `id` otomatis.",
      kunci:
        "INSERT INTO produk (nama, kategori_id, harga, stok, ditambahkan)\nSELECT nama || ' Premium', kategori_id, harga * 2, stok, '2024-08-15'\nFROM produk\nWHERE id = 11;",
      petunjuk: [
        'Ganti `VALUES (...)` dengan sebuah `SELECT` yang mengambil produk ber-`id` 11. Nilai baru (nama, harga, tanggal) dihitung atau ditulis langsung di daftar kolom `SELECT`.',
        "Pola: `INSERT INTO produk (nama, kategori_id, harga, stok, ditambahkan) SELECT nama || ' Premium', ..., '2024-08-15' FROM produk WHERE id = 11;` Lengkapi bagian titik-titiknya.",
      ],
    },
  ],
};
