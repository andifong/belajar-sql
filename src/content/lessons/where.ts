import type { Lesson } from '../types';

export const where: Lesson = {
  id: 'where',
  level: 'dasar',
  title: 'WHERE',
  apaItu:
    "`WHERE` menyaring baris: hanya baris yang memenuhi syarat Anda yang dimunculkan, baris lainnya dibuang dari hasil. Syaratnya biasanya berupa perbandingan, misalnya `harga > 100000` atau `kota = 'Bandung'`.",
  kapanDipakai: [
    'Mencari produk yang harganya di atas atau di bawah batas tertentu, misalnya untuk daftar barang premium.',
    'Melihat pelanggan dari satu kota saja, misalnya untuk promo khusus kota itu.',
    'Mengecek pesanan yang belum selesai (status bukan `selesai`) supaya bisa ditindaklanjuti.',
  ],
  contoh: [
    {
      judul: 'Membandingkan teks dengan =',
      penjelasan:
        'Teks ditulis di antara kutip tunggal. Query ini hanya menampilkan pelanggan yang `kota`-nya persis `Bandung`: 3 baris. `WHERE` ditulis setelah `FROM`.',
      sql: "SELECT nama, kota\nFROM pelanggan\nWHERE kota = 'Bandung';",
    },
    {
      judul: 'Lebih kecil dari: <',
      penjelasan:
        'Angka ditulis tanpa kutip dan tanpa titik pemisah ribuan. Hasilnya produk yang harganya di bawah 50.000, tidak termasuk yang tepat 50.000.',
      sql: 'SELECT nama, harga\nFROM produk\nWHERE harga < 50000;',
    },
    {
      judul: 'Lebih besar atau sama dengan: >=',
      penjelasan:
        'Tanda `>=` ikut menyertakan nilai batasnya. Celana Jeans yang harganya tepat 300.000 ikut muncul, begitu juga produk yang lebih mahal: 5 baris.',
      sql: 'SELECT nama, harga\nFROM produk\nWHERE harga >= 300000;',
    },
    {
      judul: 'Tidak sama dengan: <>',
      penjelasan:
        'Tanda `<>` berarti "tidak sama dengan" (`!=` juga bisa di SQLite). Query ini menampilkan pesanan yang statusnya bukan `selesai`.',
      sql: "SELECT id, tanggal, status\nFROM pesanan\nWHERE status <> 'selesai';",
    },
    {
      judul: 'Membandingkan tanggal',
      penjelasan:
        'Di database ini tanggal disimpan sebagai teks `YYYY-MM-DD`, jadi bisa dibandingkan seperti teks biasa: tanggal yang lebih awal dianggap lebih kecil. Ini menampilkan pelanggan yang mendaftar sejak 1 Juni 2024.',
      sql: "SELECT nama, tanggal_daftar\nFROM pelanggan\nWHERE tanggal_daftar >= '2024-06-01';",
    },
  ],
  jebakan: [
    'Lupa kutip pada teks. `WHERE kota = Jakarta` membuat SQL mencari kolom bernama `Jakarta`, lalu error "no such column". Teks harus ditulis `\'Jakarta\'`.',
    "Salah huruf besar-kecil pada teks. Perbandingan `=` pada teks bersifat peka huruf besar-kecil, jadi `kota = 'jakarta'` tidak menemukan apa-apa karena datanya `Jakarta`.",
    'Salah memilih `>` atau `>=`. Power Bank harganya tepat 200.000: `harga > 200000` tidak menyertakannya, `harga >= 200000` menyertakannya. Baca soal dengan teliti: "lebih dari" berbeda dengan "paling sedikit".',
  ],
  tips: [
    'Kolom yang dipakai di `WHERE` tidak harus ikut ditampilkan di `SELECT`. Tampilkan apa yang diminta soal saja.',
    'Ubah kalimat soal menjadi perbandingan: "harganya lebih dari 200.000" menjadi `harga > 200000`, "kotanya Jakarta" menjadi `kota = \'Jakarta\'`.',
    'Ragu dengan batas nilai? Jalankan dulu tanpa `WHERE`, lalu periksa apakah baris yang tepat di batas ikut atau tidak.',
  ],
  latihan: [
    {
      id: 'where-1',
      jenis: 'select',
      soal: 'Tampilkan `nama` dan `harga` produk yang harganya lebih dari 200000 (tepat 200000 tidak ikut).',
      kunci: 'SELECT nama, harga FROM produk WHERE harga > 200000;',
      cekUrutan: false,
      petunjuk: [
        'Filter baris dengan `WHERE` setelah `FROM produk`. Syaratnya perbandingan pada kolom `harga`.',
        '"Lebih dari" memakai `>`, bukan `>=`. Tulis `WHERE harga > 200000`.',
      ],
    },
    {
      id: 'where-2',
      jenis: 'select',
      soal: 'Tampilkan `nama` dan `email` pelanggan yang tinggal di kota Jakarta.',
      kunci: "SELECT nama, email FROM pelanggan WHERE kota = 'Jakarta';",
      cekUrutan: false,
      petunjuk: [
        'Syaratnya membandingkan kolom `kota` dengan sebuah teks. Ingat aturan penulisan teks di SQL.',
        "Teks ditulis di antara kutip tunggal: `WHERE kota = 'Jakarta'`. Huruf besar-kecilnya harus sama dengan data.",
      ],
    },
    {
      id: 'where-3',
      jenis: 'select',
      soal: 'Tampilkan semua kolom dari pesanan yang statusnya bukan `selesai`.',
      kunci: "SELECT * FROM pesanan WHERE status <> 'selesai';",
      cekUrutan: false,
      petunjuk: [
        'Cari operator untuk "tidak sama dengan". Statusnya teks, jadi nilainya perlu kutip.',
        "Gunakan `<>` (atau `!=`): `WHERE status <> 'selesai'`.",
      ],
    },
    {
      id: 'where-4',
      jenis: 'select',
      soal: 'Tampilkan `nama` dan `ditambahkan` untuk produk yang ditambahkan pada tanggal 1 Mei 2024 atau sesudahnya (tanggal 1 Mei 2024 ikut).',
      kunci: "SELECT nama, ditambahkan FROM produk WHERE ditambahkan >= '2024-05-01';",
      cekUrutan: false,
      petunjuk: [
        'Tanggal di database berupa teks berformat `YYYY-MM-DD`, jadi nilainya ditulis dengan kutip tunggal.',
        '"Atau sesudahnya" berarti batasnya ikut: `WHERE ditambahkan >= \'2024-05-01\'`.',
      ],
    },
    {
      id: 'where-5',
      jenis: 'select',
      soal: 'Dari `detail_pesanan`, tampilkan `id` dan subtotal (`jumlah` dikali `harga_satuan`) untuk baris yang subtotalnya lebih dari 500000 (tepat 500000 tidak ikut).',
      kunci:
        'SELECT id, jumlah * harga_satuan AS subtotal FROM detail_pesanan WHERE jumlah * harga_satuan > 500000;',
      cekUrutan: false,
      petunjuk: [
        'Hitungan seperti `jumlah * harga_satuan` boleh dipakai langsung di `WHERE`, tidak harus ada kolomnya di tabel.',
        'Tulis hitungannya dua kali: di `SELECT` (dengan `AS subtotal`) dan di `WHERE` (`... > 500000`).',
      ],
    },
  ],
};
