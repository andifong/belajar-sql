import type { Lesson } from '../types';

export const innerJoin: Lesson = {
  id: 'inner-join',
  level: 'menengah',
  title: 'INNER JOIN',
  apaItu:
    '`INNER JOIN` menggabungkan baris dari dua tabel yang punya pasangan menurut syarat di `ON`, biasanya kolom kunci asing sama dengan kunci utama tabel lain. Baris yang tidak punya pasangan tidak ikut tampil.',
  kapanDipakai: [
    'Menampilkan nama pelanggan di samping setiap pesanan, padahal `pesanan` hanya menyimpan `pelanggan_id`.',
    'Menampilkan nama produk dan nama kategorinya dalam satu daftar.',
    'Menggabung tiga tabel atau lebih, misalnya rincian pesanan, produk, dan tanggal pesanan.',
  ],
  contoh: [
    {
      judul: 'Dua tabel: pesanan dan pelanggan',
      penjelasan:
        '`ON` menyebut kolom yang menghubungkan kedua tabel: `pesanan.pelanggan_id` sama dengan `pelanggan.id`. Setiap kolom ditulis dengan awalan nama tabel karena `id` ada di keduanya. `JOIN` saja sudah berarti `INNER JOIN`.',
      sql: 'SELECT pesanan.id, pelanggan.nama, pesanan.tanggal, pesanan.status\nFROM pesanan\nINNER JOIN pelanggan ON pesanan.pelanggan_id = pelanggan.id;',
    },
    {
      judul: 'Alias tabel',
      penjelasan:
        'Nama tabel panjang bisa diberi alias pendek (`produk p`, `kategori k`). Kolom `nama` ada di kedua tabel, jadi harus diberi awalan alias, dan hasilnya diberi alias kolom (`AS produk`, `AS kategori`) supaya tidak kembar.',
      sql: 'SELECT p.nama AS produk, k.nama AS kategori, p.harga\nFROM produk p\nJOIN kategori k ON p.kategori_id = k.id\nORDER BY p.harga DESC\nLIMIT 8;',
    },
    {
      judul: 'Tiga tabel sekaligus',
      penjelasan:
        'Tambahkan `JOIN` lagi untuk tabel ketiga. `detail_pesanan` dihubungkan ke `produk` (nama barang) dan ke `pesanan` (tanggal dan status). `ORDER BY` memakai nomor kolom karena beberapa kolom bernama sama.',
      sql: "SELECT ps.id AS pesanan, ps.tanggal, pr.nama AS produk, d.jumlah\nFROM detail_pesanan d\nJOIN produk pr ON d.produk_id = pr.id\nJOIN pesanan ps ON d.pesanan_id = ps.id\nWHERE ps.status = 'dikirim'\nORDER BY 1, 3;",
    },
    {
      judul: 'Baris tanpa pasangan hilang',
      penjelasan:
        'Kategori "Olahraga" tidak punya produk, sehingga tidak muncul sama sekali (hasilnya 5 dari 6 kategori). Dua produk tanpa kategori juga hilang dari join produk dan kategori.',
      sql: 'SELECT k.nama AS kategori, COUNT(*) AS jumlah_produk\nFROM kategori k\nJOIN produk p ON p.kategori_id = k.id\nGROUP BY k.id, k.nama\nORDER BY 2 DESC, 1;',
    },
  ],
  jebakan: [
    'Kolom ambigu. `SELECT nama FROM produk JOIN kategori ...` error "ambiguous column name" karena `nama` ada di dua tabel. Beri awalan tabel atau alias (`p.nama`), dan beri alias kolom (`AS kategori`) bila dua kolom hasil bernama sama.',
    'Lupa syarat `ON`, atau salah menghubungkan kolom. Tanpa pasangan yang benar, tiap baris berpasangan dengan semua baris tabel lain (hasil membengkak) atau baris yang tampil salah pasangan. Hubungkan kunci asing dengan kunci utamanya, misalnya `p.kategori_id = k.id`.',
    'Menyangka semua baris pasti muncul. `INNER JOIN` membuang baris yang tidak punya pasangan, sehingga produk tanpa kategori, kategori tanpa produk, dan pelanggan tanpa pesanan tidak tampil. Menampilkan mereka butuh `LEFT JOIN`.',
  ],
  tips: [
    'Mulai dari tabel yang paling utama di soal, lalu tambahkan satu `JOIN ... ON ...` setiap tabel baru. Cek tiap `ON` sebelum lanjut.',
    'Pakai alias pendek yang mudah diingat (`p` untuk produk, `k` untuk kategori) dan awali semua kolom dengan alias itu.',
    'Bila soal meminta urutan dan ada dua kolom bernama sama, urutkan dengan nomor kolom atau alias kolom, bukan `k.nama`.',
  ],
  latihan: [
    {
      id: 'inner-join-1',
      jenis: 'select',
      soal: 'Tampilkan `id` pesanan, nama pelanggan, dan `tanggal` untuk semua pesanan (gabungkan `pesanan` dan `pelanggan`). Tiga kolom dengan urutan itu.',
      kunci:
        'SELECT ps.id, pl.nama, ps.tanggal FROM pesanan ps JOIN pelanggan pl ON ps.pelanggan_id = pl.id;',
      cekUrutan: false,
      petunjuk: [
        'Hubungkan `pesanan.pelanggan_id` dengan `pelanggan.id`. Kolom `id` ada di kedua tabel, jadi beri awalan tabel.',
        'Pola: `FROM pesanan ps JOIN pelanggan pl ON ps.pelanggan_id = pl.id`, lalu pilih `ps.id`, `pl.nama`, `ps.tanggal`.',
      ],
    },
    {
      id: 'inner-join-2',
      jenis: 'select',
      soal: 'Tampilkan nama pelanggan, `id` pesanan, dan `status` pesanan untuk pelanggan yang tinggal di kota Jakarta. Tiga kolom dengan urutan itu.',
      kunci:
        "SELECT pl.nama, ps.id, ps.status FROM pesanan ps JOIN pelanggan pl ON ps.pelanggan_id = pl.id WHERE pl.kota = 'Jakarta';",
      cekUrutan: false,
      petunjuk: [
        'Gabungkan dulu `pesanan` dengan `pelanggan`, lalu saring dengan `WHERE` pada kolom `kota` milik pelanggan.',
        "Tambahkan `WHERE pl.kota = 'Jakarta'` setelah `JOIN ... ON ...`.",
      ],
    },
    {
      id: 'inner-join-3',
      jenis: 'select',
      soal: 'Tampilkan nama produk dan nama kategorinya untuk produk dengan `harga` minimal 100000 (produk tanpa kategori tidak perlu muncul). Dua kolom: nama produk, lalu nama kategori. Urutkan menurut nama produk dari A ke Z.',
      kunci:
        'SELECT p.nama AS produk, k.nama AS kategori FROM produk p JOIN kategori k ON p.kategori_id = k.id WHERE p.harga >= 100000 ORDER BY 1;',
      cekUrutan: true,
      petunjuk: [
        'Hubungkan `produk.kategori_id` dengan `kategori.id`. Kolom `nama` ada di dua tabel, jadi pakai `p.nama` dan `k.nama`.',
        'Urutkan dengan nomor kolom: `ORDER BY 1` berarti kolom pertama (nama produk). Awalan seperti `k.nama` kurang aman saat dua kolom hasil bernama sama.',
      ],
    },
    {
      id: 'inner-join-4',
      jenis: 'select',
      soal: 'Tampilkan setiap baris `detail_pesanan` dari pesanan berstatus \'dikirim\': `id` pesanan, `tanggal` pesanan, nama produk, dan `jumlah`. Empat kolom dengan urutan itu. Urutkan menurut `id` pesanan, lalu nama produk A ke Z.',
      kunci:
        "SELECT ps.id, ps.tanggal, pr.nama, d.jumlah FROM detail_pesanan d JOIN produk pr ON d.produk_id = pr.id JOIN pesanan ps ON d.pesanan_id = ps.id WHERE ps.status = 'dikirim' ORDER BY 1, 3;",
      cekUrutan: true,
      petunjuk: [
        'Tiga tabel: `detail_pesanan` dihubungkan ke `produk` lewat `produk_id` dan ke `pesanan` lewat `pesanan_id`. Satu `JOIN` per tabel tambahan.',
        "Mulai dari `FROM detail_pesanan d`, lalu dua `JOIN ... ON ...`. `ORDER BY 1, 3` memakai nomor kolom: urutkan menurut id pesanan, lalu nama produk.",
      ],
    },
    {
      id: 'inner-join-5',
      jenis: 'select',
      soal: "Hitung total belanja setiap pelanggan: jumlahkan jumlah dikali `harga_satuan` dari semua rincian pesanan mereka, kecuali pesanan berstatus 'dibatalkan'. Dua kolom: nama pelanggan, lalu total belanja. Pelanggan tanpa pesanan tidak perlu tampil. Urutkan dari total terbesar; bila sama, urutkan nama A ke Z.",
      kunci:
        "SELECT pl.nama, SUM(d.jumlah * d.harga_satuan) AS total_belanja FROM pelanggan pl JOIN pesanan ps ON ps.pelanggan_id = pl.id JOIN detail_pesanan d ON d.pesanan_id = ps.id WHERE ps.status <> 'dibatalkan' GROUP BY pl.id, pl.nama ORDER BY 2 DESC, 1;",
      cekUrutan: true,
      petunjuk: [
        'Gabungkan tiga tabel dari `pelanggan` ke `pesanan` ke `detail_pesanan`. Saring status dengan `WHERE`, lalu kelompokkan per pelanggan.',
        "Pola: `... WHERE ps.status <> 'dibatalkan' GROUP BY pl.id, pl.nama ORDER BY 2 DESC, 1`, dengan `SUM(d.jumlah * d.harga_satuan)` di `SELECT`.",
      ],
    },
  ],
};
