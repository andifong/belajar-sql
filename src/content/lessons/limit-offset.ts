import type { Lesson } from '../types';

export const limitOffset: Lesson = {
  id: 'limit-offset',
  level: 'dasar',
  title: 'LIMIT dan OFFSET',
  apaItu:
    '`LIMIT` membatasi berapa baris yang dikembalikan, dan `OFFSET` melewati sejumlah baris di awal hasil. Keduanya ditulis di bagian paling akhir query, dan hampir selalu dipasangkan dengan `ORDER BY` supaya "baris pertama" punya arti yang jelas.',
  kapanDipakai: [
    'Menampilkan "5 produk termahal" atau "3 pesanan terbaru" di dashboard toko.',
    'Membuat halaman bernomor (paginasi): 10 produk per halaman, halaman 2 dimulai dari baris ke-11.',
    'Mengintip isi tabel besar tanpa memuat semua barisnya.',
  ],
  contoh: [
    {
      judul: '5 produk termahal',
      penjelasan:
        'Urutkan dulu dari harga tertinggi (`DESC`), lalu `LIMIT 5` mengambil lima baris teratas. Nama produk ikut jadi pemecah seri bila ada harga yang sama.',
      sql: 'SELECT nama, harga\nFROM produk\nORDER BY harga DESC, nama\nLIMIT 5;',
    },
    {
      judul: 'Halaman 2 (5 produk per halaman)',
      penjelasan:
        '`OFFSET 5` melewati lima baris pertama (halaman 1), lalu `LIMIT 5` mengambil lima baris berikutnya. Rumusnya: `OFFSET = (nomor halaman - 1) * ukuran halaman`.',
      sql: 'SELECT id, nama\nFROM produk\nORDER BY nama\nLIMIT 5 OFFSET 5;',
    },
    {
      judul: 'Digabung dengan WHERE',
      penjelasan:
        'Urutan penulisan klausa tetap: `WHERE` dulu, lalu `ORDER BY`, terakhir `LIMIT`. Query ini mengambil tiga pelanggan Jakarta yang paling awal mendaftar.',
      sql: "SELECT nama, tanggal_daftar\nFROM pelanggan\nWHERE kota = 'Jakarta'\nORDER BY tanggal_daftar\nLIMIT 3;",
    },
    {
      judul: 'Satu baris saja: yang paling baru daftar',
      penjelasan:
        '`LIMIT 1` cocok untuk pertanyaan "siapa yang paling ...". Hasilnya satu baris, yaitu pelanggan dengan tanggal daftar terbaru.',
      sql: 'SELECT nama, tanggal_daftar\nFROM pelanggan\nORDER BY tanggal_daftar DESC\nLIMIT 1;',
    },
  ],
  jebakan: [
    '`LIMIT` tanpa `ORDER BY`. SQL tidak menjanjikan urutan baris, jadi `SELECT nama FROM produk LIMIT 5` boleh mengembalikan lima baris yang berbeda di lain waktu atau di database lain. Selalu urutkan dulu, dan tambahkan kolom pemecah seri (misalnya `id` atau `nama`) bila nilai urutnya bisa kembar.',
    'Salah menafsirkan `OFFSET`. `OFFSET 5` artinya "lewati 5 baris", jadi hasilnya mulai dari baris ke-6, bukan ke-5. Selain itu, `OFFSET` tanpa `LIMIT` tidak berlaku di SQLite: tulis `LIMIT` dulu, baru `OFFSET`.',
    'Menulis bentuk pendek `LIMIT 5, 10`. Di SQLite dan MySQL angka pertama adalah offset dan angka kedua jumlah baris (kebalikan dari urutan kata `LIMIT 10 OFFSET 5`), sehingga mudah tertukar. Pakai `LIMIT n OFFSET m` yang lebih jelas.',
  ],
  tips: [
    'Mulai dari `ORDER BY` dulu: tulis "urutkan berdasarkan apa", baru tambahkan `LIMIT`. Soal "termahal" berarti `DESC`, "termurah" berarti `ASC`.',
    'Soal "ke-3 sampai ke-5" berarti lewati 2 baris (`OFFSET 2`) dan ambil 3 baris (`LIMIT 3`).',
    'Catatan dialek: `LIMIT`/`OFFSET` dipakai SQLite, MySQL, dan PostgreSQL. SQL Server memakai `SELECT TOP 5 ...`, sedangkan standar SQL (Oracle, PostgreSQL) punya `FETCH FIRST 5 ROWS ONLY`. Keduanya tidak berjalan di SQLite yang dipakai di sini.',
  ],
  latihan: [
    {
      id: 'limit-offset-1',
      jenis: 'select',
      soal: 'Tampilkan nama dan harga dari 3 produk termurah, dari yang paling murah (dua kolom: `nama`, lalu `harga`). Bila ada harga yang sama, urutkan menurut `nama` A-Z.',
      kunci: 'SELECT nama, harga FROM produk ORDER BY harga, nama LIMIT 3;',
      cekUrutan: true,
      petunjuk: [
        'Urutkan produk dari harga terkecil (`ORDER BY harga`), lalu batasi hasilnya dengan `LIMIT`.',
        'Urutkan dengan `ORDER BY harga, nama` (naik adalah bawaan), lalu tambahkan `LIMIT` dengan jumlah baris yang diminta di akhir query.',
      ],
    },
    {
      id: 'limit-offset-2',
      jenis: 'select',
      soal: 'Tampilkan nama dan tanggal daftar dari 5 pelanggan yang paling baru mendaftar, mulai dari yang terbaru (dua kolom: `nama`, lalu `tanggal_daftar`).',
      kunci: 'SELECT nama, tanggal_daftar FROM pelanggan ORDER BY tanggal_daftar DESC LIMIT 5;',
      cekUrutan: true,
      petunjuk: [
        'Tanggal ditulis `YYYY-MM-DD`, jadi mengurutkannya sebagai teks sudah benar. Yang terbaru ada di ujung tanggal terbesar.',
        'Urutkan `tanggal_daftar` dari besar ke kecil dengan `DESC`, lalu tambahkan `LIMIT 5`.',
      ],
    },
    {
      id: 'limit-offset-3',
      jenis: 'select',
      soal: 'Tampilkan `id` dan `nama` produk untuk halaman ke-3 bila satu halaman berisi 4 produk dan produk diurutkan menurut `nama` A-Z (dua kolom: `id`, lalu `nama`).',
      kunci: 'SELECT id, nama FROM produk ORDER BY nama LIMIT 4 OFFSET 8;',
      cekUrutan: true,
      petunjuk: [
        'Halaman 1 dan 2 sudah memuat sejumlah baris. Untuk halaman 3, lewati baris-baris itu dengan `OFFSET`; rumusnya ada di contoh halaman 2.',
        'Urutkan dengan `ORDER BY nama`. `LIMIT` sama dengan ukuran halaman, dan `OFFSET` sama dengan (3 - 1) dikali ukuran halaman.',
      ],
    },
    {
      id: 'limit-offset-4',
      jenis: 'select',
      soal: 'Tampilkan nama dan harga produk dengan harga termahal ke-3, ke-4, dan ke-5 (tiga baris, dimulai dari yang ke-3 termahal). Urutkan dari harga tertinggi; bila harga sama, urutkan menurut `nama`.',
      kunci: 'SELECT nama, harga FROM produk ORDER BY harga DESC, nama LIMIT 3 OFFSET 2;',
      cekUrutan: true,
      petunjuk: [
        'Urutkan dari harga tertinggi. Dua produk termahal pertama tidak diminta, jadi harus dilewati.',
        'Lewati 2 baris dan ambil 3 baris: `LIMIT` diisi 3 dan `OFFSET` diisi 2, setelah `ORDER BY harga DESC, nama`.',
      ],
    },
    {
      id: 'limit-offset-5',
      jenis: 'select',
      soal: 'Dari pesanan yang berstatus `selesai`, tampilkan `id` dan `tanggal` dari 4 pesanan yang paling baru, mulai dari tanggal terbaru.',
      kunci:
        "SELECT id, tanggal FROM pesanan WHERE status = 'selesai' ORDER BY tanggal DESC LIMIT 4;",
      cekUrutan: true,
      petunjuk: [
        'Saring dulu dengan `WHERE` pada kolom `status`, baru urutkan dan batasi. Urutan klausa: `WHERE`, `ORDER BY`, `LIMIT`.',
        "Syaratnya `WHERE status = 'selesai'`, lalu `ORDER BY tanggal DESC` dan `LIMIT` dengan jumlah yang diminta.",
      ],
    },
  ],
};
