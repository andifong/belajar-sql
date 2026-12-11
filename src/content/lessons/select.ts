import type { Lesson } from '../types';

export const select: Lesson = {
  id: 'select',
  level: 'dasar',
  title: 'SELECT',
  apaItu:
    '`SELECT` dipakai untuk mengambil (membaca) data dari tabel: setelah `SELECT` Anda sebut kolom apa saja yang ingin dilihat, dan setelah `FROM` Anda sebut tabel asalnya. `SELECT` hanya membaca, jadi isi tabel tidak berubah sedikit pun.',
  kapanDipakai: [
    'Melihat isi sebuah tabel, misalnya daftar semua kategori produk di toko.',
    'Mengambil kolom tertentu saja, misalnya nama dan email pelanggan untuk dikirimi promo.',
    'Menghitung nilai baru dari kolom yang ada, misalnya subtotal = jumlah × harga satuan di setiap pesanan.',
  ],
  contoh: [
    {
      judul: 'Semua kolom dengan *',
      penjelasan:
        'Tanda `*` berarti "semua kolom". Query ini menampilkan seluruh isi tabel `kategori`: 6 baris, masing-masing dengan kolom `id` dan `nama`.',
      sql: 'SELECT *\nFROM kategori;',
    },
    {
      judul: 'Kolom tertentu saja',
      penjelasan:
        'Tulis nama kolom yang diinginkan, dipisah koma. Kolom tampil sesuai urutan yang Anda tulis, bukan urutan di tabel.',
      sql: 'SELECT nama, kota\nFROM pelanggan;',
    },
    {
      judul: 'Hitungan dan nama kolom baru (AS)',
      penjelasan:
        'Kolom bisa dihitung langsung dengan `+ - * /`. `AS` memberi nama untuk kolom hasil hitungan itu. Di sini harga diskon 10% dihitung dari kolom `harga`.',
      sql: 'SELECT nama, harga, harga * 90 / 100 AS harga_diskon\nFROM produk;',
    },
    {
      judul: 'Menggabung teks dengan ||',
      penjelasan:
        "Operator `||` menyambung teks. Teks tetap ditulis di antara kutip tunggal, seperti `' dari '`.",
      sql: "SELECT nama || ' dari ' || kota AS keterangan\nFROM pelanggan;",
    },
  ],
  jebakan: [
    'Lupa koma di antara kolom. `SELECT nama kota FROM pelanggan` tidak error, tetapi SQL membaca `kota` sebagai nama baru untuk kolom `nama`, jadi hanya keluar satu kolom berjudul "kota" yang isinya nama pelanggan.',
    'Memakai kutip untuk nama kolom. `SELECT \'nama\' FROM produk` menampilkan teks "nama" di setiap baris, bukan isi kolomnya. Nama kolom ditulis tanpa kutip; kutip tunggal hanya untuk teks.',
    'Memakai `SELECT *` padahal soal meminta kolom tertentu. Hasilnya punya kolom berlebih, sehingga jawaban dianggap salah.',
  ],
  tips: [
    'Baca soal dan cari dua hal: dari tabel apa datanya (itu isi `FROM`) dan kolom apa yang diminta (itu isi `SELECT`).',
    'Tulis kolom sesuai urutan yang disebut soal. Nama kolom hasil (alias `AS`) tidak dinilai, yang dinilai jumlah kolom dan isinya.',
    'Lupa nama kolom? Jalankan dulu `SELECT * FROM nama_tabel;` atau buka penjelajah tabel untuk melihat strukturnya.',
  ],
  latihan: [
    {
      id: 'select-1',
      jenis: 'select',
      soal: 'Tampilkan semua kolom dari tabel `pesanan`.',
      kunci: 'SELECT * FROM pesanan;',
      cekUrutan: false,
      petunjuk: [
        'Ada satu simbol pendek yang berarti "semua kolom", jadi Anda tidak perlu menulis nama kolomnya satu per satu.',
        'Pola query-nya: `SELECT * FROM nama_tabel;` Ganti `nama_tabel` dengan `pesanan`.',
      ],
    },
    {
      id: 'select-2',
      jenis: 'select',
      soal: 'Tampilkan nama dan email setiap pelanggan (dua kolom: `nama`, lalu `email`).',
      kunci: 'SELECT nama, email FROM pelanggan;',
      cekUrutan: false,
      petunjuk: [
        'Datanya ada di tabel `pelanggan`. Sebutkan dua kolom yang diminta setelah `SELECT`.',
        'Pisahkan kedua kolom dengan koma: `SELECT nama, email FROM ...;`',
      ],
    },
    {
      id: 'select-3',
      jenis: 'select',
      soal: 'Tampilkan nama setiap produk dan harga bila dibeli 3 buah. Beri nama kolom kedua `harga_3_buah` (nama kolom boleh lain).',
      kunci: 'SELECT nama, harga * 3 AS harga_3_buah FROM produk;',
      cekUrutan: false,
      petunjuk: [
        'Harga 3 buah bisa dihitung langsung di `SELECT` dengan mengalikan kolom `harga`.',
        'Tulis `harga * 3` sebagai kolom kedua, lalu tambahkan `AS harga_3_buah` di belakangnya.',
      ],
    },
    {
      id: 'select-4',
      jenis: 'select',
      soal: 'Dari tabel `detail_pesanan`, tampilkan `pesanan_id`, `jumlah`, `harga_satuan`, dan subtotal (jumlah dikali harga satuan) untuk setiap baris.',
      kunci:
        'SELECT pesanan_id, jumlah, harga_satuan, jumlah * harga_satuan AS subtotal FROM detail_pesanan;',
      cekUrutan: false,
      petunjuk: [
        'Ada empat kolom hasil. Tiga yang pertama diambil apa adanya, yang keempat dihitung dari dua kolom.',
        'Kolom keempat: `jumlah * harga_satuan`. Boleh diberi nama, misalnya `AS subtotal`.',
      ],
    },
    {
      id: 'select-5',
      jenis: 'select',
      soal: 'Tampilkan satu kolom berisi nama pelanggan dan kotanya dengan format seperti `Budi Santoso - Jakarta`.',
      kunci: "SELECT nama || ' - ' || kota AS pelanggan_kota FROM pelanggan;",
      cekUrutan: false,
      petunjuk: [
        "Teks dari dua kolom bisa disambung dengan operator `||`. Jangan lupa pemisah `' - '` di tengahnya.",
        "Sambung tiga bagian: `nama || ' - ' || kota`. Pemisahnya teks, jadi ditulis di antara kutip tunggal.",
      ],
    },
  ],
};
