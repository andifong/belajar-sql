import type { Lesson } from '../types';

export const leftJoin: Lesson = {
  id: 'left-join',
  level: 'menengah',
  title: 'LEFT JOIN',
  apaItu:
    '`LEFT JOIN` menggabungkan dua tabel seperti `INNER JOIN`, tetapi semua baris tabel di sebelah kiri tetap tampil. Bila baris kiri tidak punya pasangan di tabel kanan, kolom-kolom milik tabel kanan diisi `NULL`.',
  kapanDipakai: [
    'Menampilkan semua pelanggan beserta pesanannya, termasuk pelanggan yang belum pernah memesan.',
    'Mencari data yang "tidak punya pasangan", misalnya kategori tanpa produk atau produk yang belum pernah terjual.',
    'Menghitung jumlah per kelompok dan tetap memunculkan kelompok yang jumlahnya 0, misalnya jumlah pesanan setiap pelanggan.',
  ],
  contoh: [
    {
      judul: 'Baris tanpa pasangan muncul dengan NULL',
      penjelasan:
        'Setiap kategori tampil, juga kategori yang belum punya produk. Cari baris `Olahraga`: kolom `produk` berisi `NULL` karena tidak ada produk yang cocok. Dengan `INNER JOIN`, baris itu hilang.',
      sql: 'SELECT k.nama AS kategori, p.nama AS produk\nFROM kategori k\nLEFT JOIN produk p ON p.kategori_id = k.id;',
    },
    {
      judul: 'Mencari yang tidak punya pasangan',
      penjelasan:
        'Setelah `LEFT JOIN`, baris tanpa pasangan punya `NULL` di kolom tabel kanan. Saring dengan `IS NULL` pada kolom yang pasti terisi bila ada pasangan (biasanya `id`). Hasilnya 4 pelanggan yang belum pernah memesan.',
      sql: 'SELECT p.nama, p.kota\nFROM pelanggan p\nLEFT JOIN pesanan ps ON ps.pelanggan_id = p.id\nWHERE ps.id IS NULL;',
    },
    {
      judul: 'Syarat tambahan di ON: semua pelanggan tetap tampil',
      penjelasan:
        "Syarat `ps.status = 'dibatalkan'` ditaruh di `ON`, jadi hanya menentukan pesanan mana yang dianggap cocok. Ke-20 pelanggan tetap tampil; hanya 3 yang punya pesanan batal, sisanya `NULL`.",
      sql: "SELECT p.nama, ps.id AS pesanan_batal\nFROM pelanggan p\nLEFT JOIN pesanan ps ON ps.pelanggan_id = p.id AND ps.status = 'dibatalkan';",
    },
    {
      judul: 'Syarat yang sama di WHERE: LEFT JOIN "rusak"',
      penjelasan:
        'Syarat dipindah ke `WHERE`. Baris tanpa pasangan punya `ps.status` `NULL`, sehingga ditolak oleh `WHERE`. Hasilnya tinggal 3 baris, persis seperti `INNER JOIN`.',
      sql: "SELECT p.nama, ps.id AS pesanan_batal\nFROM pelanggan p\nLEFT JOIN pesanan ps ON ps.pelanggan_id = p.id\nWHERE ps.status = 'dibatalkan';",
    },
    {
      judul: 'Menghitung dengan COUNT(kolom kanan)',
      penjelasan:
        '`COUNT(ps.id)` hanya menghitung nilai yang tidak `NULL`, jadi pelanggan tanpa pesanan mendapat 0. `COUNT(*)` akan menghitung baris `NULL` itu dan memberi 1.',
      sql: 'SELECT p.nama, COUNT(ps.id) AS jumlah_pesanan\nFROM pelanggan p\nLEFT JOIN pesanan ps ON ps.pelanggan_id = p.id\nGROUP BY p.id, p.nama;',
    },
  ],
  jebakan: [
    "Menaruh syarat tabel kanan di `WHERE`. Baris tanpa pasangan berisi `NULL`, jadi syarat seperti `ps.status = 'dibatalkan'` membuangnya dan `LEFT JOIN` berubah jadi `INNER JOIN`. Taruh syarat itu di `ON`, kecuali Anda memang mencari `IS NULL`.",
    'Memakai `COUNT(*)` setelah `LEFT JOIN`. Baris tanpa pasangan tetap satu baris, jadi hasilnya 1, bukan 0. Pakai `COUNT(kolom_kanan)`, misalnya `COUNT(ps.id)`.',
    'Tertukar kiri dan kanan. Tabel yang semua barisnya ingin dipertahankan harus ada di `FROM` (kiri). `pesanan LEFT JOIN pelanggan` tidak akan memunculkan pelanggan tanpa pesanan.',
  ],
  tips: [
    'Pola "cari yang tidak punya pasangan": `LEFT JOIN ... WHERE kanan.id IS NULL`. Periksa kolom `id` (kunci utama) tabel kanan, karena kolom itu tidak mungkin `NULL` pada baris yang punya pasangan.',
    'Dialek: `RIGHT JOIN` dan `FULL JOIN` baru didukung SQLite 3.39 ke atas (aplikasi ini sudah mendukung). `RIGHT JOIN` sama dengan `LEFT JOIN` yang tabelnya ditukar, sedangkan `FULL JOIN` mempertahankan baris tanpa pasangan dari kedua tabel. Biasakan memakai `LEFT JOIN` dulu.',
  ],
  latihan: [
    {
      id: 'left-join-1',
      jenis: 'select',
      soal: 'Tampilkan nama kategori dan nama produknya (dua kolom: `nama` kategori, lalu `nama` produk). Semua kategori harus tampil, termasuk yang belum punya produk.',
      kunci:
        'SELECT k.nama AS kategori, p.nama AS produk FROM kategori k LEFT JOIN produk p ON p.kategori_id = k.id;',
      cekUrutan: false,
      petunjuk: [
        'Kategori yang semua barisnya harus tampil adalah tabel di sebelah kiri `LEFT JOIN`. Hubungkan dengan `produk.kategori_id = kategori.id`.',
        'Pola: `FROM kategori k LEFT JOIN produk p ON p.kategori_id = k.id`, lalu pilih `k.nama` dan `p.nama`.',
      ],
    },
    {
      id: 'left-join-2',
      jenis: 'select',
      soal: 'Tampilkan nama produk yang belum pernah terjual (tidak ada di tabel `detail_pesanan`).',
      kunci:
        'SELECT p.nama FROM produk p LEFT JOIN detail_pesanan d ON d.produk_id = p.id WHERE d.id IS NULL;',
      cekUrutan: false,
      petunjuk: [
        'Gabungkan `produk` dengan `detail_pesanan` memakai `LEFT JOIN`. Produk yang belum terjual tidak punya pasangan, jadi kolom `detail_pesanan`-nya `NULL`.',
        'Tambahkan `WHERE d.id IS NULL`, dengan `d` alias `detail_pesanan`, lalu pilih `p.nama`.',
      ],
    },
    {
      id: 'left-join-3',
      jenis: 'select',
      soal: 'Tampilkan nama dan kota pelanggan yang belum pernah membuat pesanan.',
      kunci:
        'SELECT p.nama, p.kota FROM pelanggan p LEFT JOIN pesanan ps ON ps.pelanggan_id = p.id WHERE ps.id IS NULL;',
      cekUrutan: false,
      petunjuk: [
        'Mulai dari `pelanggan` di sisi kiri, `LEFT JOIN` ke `pesanan`. Pelanggan yang belum memesan punya kolom `pesanan` bernilai `NULL`.',
        'Saring dengan `WHERE ps.id IS NULL`. Kolom yang ditampilkan cukup `nama` dan `kota` dari pelanggan.',
      ],
    },
    {
      id: 'left-join-4',
      jenis: 'select',
      soal: "Tampilkan nama setiap pelanggan dan id pesanannya yang berstatus 'dibatalkan' (dua kolom). Semua pelanggan harus tetap tampil; yang tidak punya pesanan batal diisi NULL.",
      kunci:
        "SELECT p.nama, ps.id AS pesanan_batal FROM pelanggan p LEFT JOIN pesanan ps ON ps.pelanggan_id = p.id AND ps.status = 'dibatalkan';",
      cekUrutan: false,
      petunjuk: [
        'Kalau syarat status ditaruh di `WHERE`, pelanggan tanpa pesanan batal ikut terbuang. Cari tempat lain untuk syarat itu.',
        "Syarat status digabung ke `ON` dengan `AND`: `ON ps.pelanggan_id = p.id AND ps.status = 'dibatalkan'`.",
      ],
    },
    {
      id: 'left-join-5',
      jenis: 'select',
      soal: 'Tampilkan nama setiap pelanggan dan jumlah pesanannya (dua kolom). Pelanggan yang belum pernah memesan harus tampil dengan jumlah 0.',
      kunci:
        'SELECT p.nama, COUNT(ps.id) AS jumlah_pesanan FROM pelanggan p LEFT JOIN pesanan ps ON ps.pelanggan_id = p.id GROUP BY p.id, p.nama;',
      cekUrutan: false,
      petunjuk: [
        'Perlu `LEFT JOIN` supaya semua pelanggan tampil, lalu `GROUP BY` pelanggan dan fungsi hitung. Hati-hati memilih apa yang dihitung agar yang tanpa pesanan menghasilkan 0.',
        '`COUNT(*)` menghitung baris `NULL` sebagai 1. Pakai `COUNT(ps.id)` dan `GROUP BY p.id, p.nama`.',
      ],
    },
  ],
};
