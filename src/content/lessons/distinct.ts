import type { Lesson } from '../types';

export const distinct: Lesson = {
  id: 'distinct',
  level: 'dasar',
  title: 'DISTINCT',
  apaItu:
    '`DISTINCT` membuang baris hasil yang kembar, sehingga setiap nilai (atau kombinasi nilai) hanya muncul satu kali. Ditulis tepat setelah `SELECT`.',
  kapanDipakai: [
    'Mengetahui kota mana saja tempat pelanggan tinggal, tanpa mengulang "Jakarta" untuk setiap pelanggan.',
    'Melihat nilai apa saja yang dipakai di sebuah kolom, misalnya daftar status pesanan yang ada.',
    'Mencari produk yang pernah terjual, padahal satu produk bisa muncul di banyak baris `detail_pesanan`.',
  ],
  contoh: [
    {
      judul: 'Satu kolom: kota pelanggan',
      penjelasan:
        'Tabel `pelanggan` punya 20 baris, tetapi hanya ada 8 kota berbeda. `DISTINCT` menyisakan satu baris untuk setiap kota.',
      sql: 'SELECT DISTINCT kota\nFROM pelanggan\nORDER BY kota;',
    },
    {
      judul: 'Tanpa DISTINCT, bandingkan',
      penjelasan:
        'Query yang sama tanpa `DISTINCT` mengembalikan 20 baris, jadi kota yang sama muncul berulang kali. Jalankan keduanya dan bandingkan jumlah barisnya.',
      sql: 'SELECT kota\nFROM pelanggan\nORDER BY kota;',
    },
    {
      judul: 'Beberapa kolom: kombinasi unik',
      penjelasan:
        'Dengan dua kolom, yang dibuang hanya baris yang kedua nilainya sama persis. Pelanggan yang memesan dengan status yang sama dua kali hanya muncul sekali untuk status itu.',
      sql: 'SELECT DISTINCT pelanggan_id, status\nFROM pesanan\nORDER BY pelanggan_id, status;',
    },
    {
      judul: 'DISTINCT dengan WHERE dan LIMIT',
      penjelasan:
        'Urutan penulisannya: `SELECT DISTINCT`, `FROM`, `WHERE`, `ORDER BY`, lalu `LIMIT`. Query ini mencari 3 kota pertama (A-Z) dari pelanggan yang mendaftar sejak 2024.',
      sql: "SELECT DISTINCT kota\nFROM pelanggan\nWHERE tanggal_daftar >= '2024-01-01'\nORDER BY kota\nLIMIT 3;",
    },
  ],
  jebakan: [
    '`DISTINCT` berlaku untuk seluruh baris hasil, bukan untuk kolom pertama saja. `SELECT DISTINCT kota, nama FROM pelanggan` tetap mengembalikan 20 baris karena kombinasi kota dan nama tidak ada yang kembar. Jangan menulis `DISTINCT(kota), nama` dan berharap hanya `kota` yang dibuat unik.',
    'Memakai `DISTINCT` untuk "menutupi" hasil yang berlipat ganda tanpa tahu sebabnya. Bila baris kembar muncul tak terduga, periksa dulu query-nya; `DISTINCT` hanya menyembunyikan masalah, dan menghapus baris yang sebenarnya perlu.',
    'Mengira `DISTINCT` menghapus data. `DISTINCT` hanya memengaruhi hasil yang ditampilkan; isi tabel tidak berubah. Perhatikan juga bahwa `NULL` dianggap satu nilai: beberapa `NULL` di kolom yang sama hanya tampil sekali (lihat materi NULL).',
  ],
  tips: [
    'Soal berbunyi "daftar ... apa saja", "... yang berbeda", atau "tanpa duplikat"? Itu tanda `DISTINCT`.',
    'Tambahkan `ORDER BY` agar daftar unik mudah dibaca dan urutannya pasti.',
    'Menghitung jumlah nilai berbeda (misalnya `COUNT(DISTINCT kota)`) butuh fungsi agregat. Itu dibahas di materi Agregat.',
  ],
  latihan: [
    {
      id: 'distinct-1',
      jenis: 'select',
      soal: 'Tampilkan daftar kota tempat pelanggan tinggal, masing-masing satu kali, diurutkan Z-A (satu kolom: `kota`).',
      kunci: 'SELECT DISTINCT kota FROM pelanggan ORDER BY kota DESC;',
      cekUrutan: true,
      petunjuk: [
        'Tabel `pelanggan` punya banyak baris dengan kota yang sama. Satu kata kunci setelah `SELECT` membuang duplikatnya.',
        'Tulis `DISTINCT` tepat setelah `SELECT`, lalu tambahkan `ORDER BY kota` dengan arah Z-A (`DESC`) di akhir.',
      ],
    },
    {
      id: 'distinct-2',
      jenis: 'select',
      soal: 'Tampilkan status pesanan yang pernah dipakai di tabel `pesanan`, masing-masing satu kali (satu kolom: `status`).',
      kunci: 'SELECT DISTINCT status FROM pesanan;',
      cekUrutan: false,
      petunjuk: [
        'Kolom `status` berisi nilai yang sama berulang kali. Kita hanya ingin tahu nilai apa saja yang ada.',
        'Tulis `DISTINCT` tepat setelah `SELECT`, lalu sebut kolom `status`.',
      ],
    },
    {
      id: 'distinct-3',
      jenis: 'select',
      soal: 'Tampilkan `produk_id` dari produk yang pernah terjual (muncul di tabel `detail_pesanan`), masing-masing satu kali, diurutkan dari kecil ke besar.',
      kunci: 'SELECT DISTINCT produk_id FROM detail_pesanan ORDER BY produk_id;',
      cekUrutan: true,
      petunjuk: [
        'Satu produk bisa muncul di banyak baris `detail_pesanan`. Ambil kolom `produk_id` dan buang duplikatnya.',
        'Tambahkan `ORDER BY produk_id` di akhir, setelah `FROM detail_pesanan`.',
      ],
    },
    {
      id: 'distinct-4',
      jenis: 'select',
      soal: 'Tampilkan kombinasi unik `produk_id` dan `jumlah` dari tabel `detail_pesanan`, diurutkan menurut `produk_id` lalu `jumlah` (dua kolom).',
      kunci: 'SELECT DISTINCT produk_id, jumlah FROM detail_pesanan ORDER BY produk_id, jumlah;',
      cekUrutan: true,
      petunjuk: [
        '`DISTINCT` ditulis sekali setelah `SELECT` dan berlaku untuk kedua kolom sekaligus.',
        'Cukup satu `DISTINCT`: `SELECT DISTINCT produk_id, ...`, lalu `ORDER BY` dengan dua kolom yang dipisah koma.',
      ],
    },
    {
      id: 'distinct-5',
      jenis: 'select',
      soal: 'Tampilkan kota-kota (masing-masing satu kali, satu kolom `kota`) dari pelanggan yang mendaftar pada 1 Maret 2024 atau sesudahnya (tanggal 1 Maret ikut), diurutkan Z-A.',
      kunci:
        "SELECT DISTINCT kota FROM pelanggan WHERE tanggal_daftar >= '2024-03-01' ORDER BY kota DESC;",
      cekUrutan: true,
      petunjuk: [
        'Kombinasikan tiga hal: `DISTINCT` setelah `SELECT`, `WHERE` untuk menyaring tanggal daftar, dan `ORDER BY ... DESC` untuk urutan Z-A.',
        "Syaratnya `WHERE tanggal_daftar >= '2024-03-01'`. Z-A berarti `ORDER BY kota DESC`. Jangan lupa `DISTINCT` setelah `SELECT`.",
      ],
    },
  ],
};
