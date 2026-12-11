import type { Lesson } from '../types';

export const nullMateri: Lesson = {
  id: 'null',
  level: 'dasar',
  title: 'NULL',
  apaItu:
    '`NULL` berarti nilai "tidak ada" atau "belum diketahui". `NULL` bukan angka 0 dan bukan teks kosong: pelanggan tanpa email, kolom `email`-nya bernilai `NULL`, artinya emailnya tidak tercatat.',
  kapanDipakai: [
    'Mencari data yang belum lengkap, misalnya pelanggan yang emailnya belum diisi.',
    'Menampilkan nilai pengganti yang ramah di laporan, misalnya "tidak ada" atau 0, untuk kolom yang kosong.',
    'Menghindari hasil yang salah: baris dengan `NULL` bisa "hilang" diam-diam dari perbandingan biasa.',
  ],
  contoh: [
    {
      judul: 'Mencari NULL dengan IS NULL',
      penjelasan:
        'Pakai `IS NULL` untuk menemukan baris yang kolomnya kosong. Query ini menampilkan 4 pelanggan yang belum punya email.',
      sql: 'SELECT nama, email\nFROM pelanggan\nWHERE email IS NULL;',
    },
    {
      judul: 'Kebalikannya: IS NOT NULL',
      penjelasan:
        '`IS NOT NULL` menyisakan baris yang kolomnya terisi. Di sini produk yang punya kategori; dua produk tanpa kategori tidak ikut.',
      sql: 'SELECT nama, kategori_id\nFROM produk\nWHERE kategori_id IS NOT NULL;',
    },
    {
      judul: 'Kenapa = NULL tidak bekerja',
      penjelasan:
        'Membandingkan apa pun dengan `NULL` memakai `=` hasilnya bukan benar dan bukan salah, melainkan "tidak diketahui", dan `WHERE` hanya meloloskan baris yang benar. Hasilnya kosong, padahal ada pelanggan tanpa email. Itu sebabnya harus `IS NULL`.',
      sql: 'SELECT nama, email\nFROM pelanggan\nWHERE email = NULL;',
    },
    {
      judul: 'NULL ikut hilang dari perbandingan',
      penjelasan:
        'Produk "Madu Hutan" punya stok `NULL`. Karena `NULL` tidak dapat dibandingkan, ia tidak muncul di `stok < 30` maupun di `stok >= 30`. Tambahkan `OR stok IS NULL` bila ingin ikut.',
      sql: 'SELECT nama, stok\nFROM produk\nWHERE stok < 30 OR stok IS NULL\nORDER BY stok, nama;',
    },
    {
      judul: 'Nilai pengganti dengan COALESCE',
      penjelasan:
        '`COALESCE(a, b)` mengembalikan nilai pertama yang bukan `NULL`. Di sini email yang kosong diganti teks "(belum ada)". SQLite juga punya `IFNULL(a, b)` untuk dua nilai; hasilnya sama.',
      sql: "SELECT nama, COALESCE(email, '(belum ada)') AS email_tampil\nFROM pelanggan;",
    },
    {
      judul: 'Posisi NULL saat ORDER BY',
      penjelasan:
        'Di SQLite, `NULL` dianggap lebih kecil dari semua nilai, jadi muncul paling atas pada urutan naik dan paling bawah pada urutan turun. Database lain tidak selalu begitu (lihat Tips).',
      sql: 'SELECT nama, stok\nFROM produk\nORDER BY stok\nLIMIT 3;',
    },
  ],
  jebakan: [
    'Menulis `WHERE email = NULL` atau `email <> NULL`. Keduanya tidak pernah menghasilkan baris. Gunakan `IS NULL` dan `IS NOT NULL`.',
    'Lupa bahwa baris ber-`NULL` ikut menghilang dari perbandingan. `WHERE stok <> 0` tidak menampilkan produk dengan stok `NULL`, dan `WHERE NOT (stok > 10)` juga tidak. Di `AND`/`OR`, `NULL` berarti "tidak diketahui": `NULL OR benar` hasilnya benar, tetapi `NULL OR salah` dan `NULL AND benar` tetap tidak diketahui, sehingga barisnya tidak lolos.',
    'Menyamakan `NULL` dengan 0 atau teks kosong. Stok 0 artinya habis (diketahui), stok `NULL` artinya tidak tercatat. Keduanya berbeda, dan `COALESCE(stok, 0)` hanya dipakai bila Anda memang ingin menganggap keduanya sama.',
  ],
  tips: [
    'Soal berbunyi "belum diisi", "tidak punya", atau "kosong"? Biasanya jawabannya `IS NULL`. "Yang sudah punya ..." berarti `IS NOT NULL`.',
    '`COALESCE(kolom, pengganti)` juga bisa dipakai di dalam `WHERE` dan `ORDER BY`. Nilai pengganti sebaiknya bertipe sama dengan kolomnya (teks untuk teks, angka untuk angka).',
    'Catatan dialek: SQLite menaruh `NULL` paling atas pada `ORDER BY ... ASC`, sama seperti MySQL. PostgreSQL dan Oracle menaruhnya paling bawah. SQLite (sejak 3.30), PostgreSQL, dan Oracle mendukung `NULLS FIRST`/`NULLS LAST` untuk mengatur posisinya; MySQL tidak. `COALESCE` tersedia di semua database; `IFNULL` ada di SQLite dan MySQL, sedangkan SQL Server memakai `ISNULL`.',
  ],
  latihan: [
    {
      id: 'null-1',
      jenis: 'select',
      soal: 'Tampilkan `id` dan `nama` produk yang stoknya belum tercatat (`stok` berisi `NULL`).',
      kunci: 'SELECT id, nama FROM produk WHERE stok IS NULL;',
      cekUrutan: false,
      petunjuk: [
        'Membandingkan dengan `=` tidak akan berhasil untuk `NULL`. Ada bentuk khusus untuk menguji kosong.',
        'Ganti `=` dengan `IS`: syaratnya `WHERE stok IS NULL`.',
      ],
    },
    {
      id: 'null-2',
      jenis: 'select',
      soal: 'Tampilkan nama dan email semua pelanggan yang sudah punya email (dua kolom: `nama`, lalu `email`).',
      kunci: 'SELECT nama, email FROM pelanggan WHERE email IS NOT NULL;',
      cekUrutan: false,
      petunjuk: [
        'Kebalikan dari "kosong" adalah "terisi". Ada pasangan `IS NULL` untuk kondisi ini.',
        'Syaratnya `WHERE email IS NOT NULL`.',
      ],
    },
    {
      id: 'null-3',
      jenis: 'select',
      soal: 'Tampilkan nama dan harga produk yang tidak punya kategori (`kategori_id` berisi `NULL`), diurutkan dari harga terendah (dua kolom: `nama`, lalu `harga`).',
      kunci: 'SELECT nama, harga FROM produk WHERE kategori_id IS NULL ORDER BY harga, nama;',
      cekUrutan: true,
      petunjuk: [
        'Yang dicek kosong atau tidaknya adalah kolom `kategori_id`, bukan `kategori`. Tambahkan `ORDER BY` untuk urutan harga.',
        'Syaratnya `WHERE kategori_id IS NULL`, lalu `ORDER BY harga, nama` di akhir.',
      ],
    },
    {
      id: 'null-4',
      jenis: 'select',
      soal: "Tampilkan nama setiap pelanggan dan emailnya. Bila pelanggan tidak punya email, tampilkan teks 'tidak ada' sebagai gantinya (dua kolom: `nama`, lalu email). Nama kolom kedua bebas.",
      kunci: "SELECT nama, COALESCE(email, 'tidak ada') AS email_tampil FROM pelanggan;",
      cekUrutan: false,
      petunjuk: [
        'Ada fungsi yang memilih nilai pertama yang bukan `NULL` dari daftar yang Anda berikan.',
        '`COALESCE` menerima dua nilai: kolom yang mungkin kosong, lalu teks penggantinya. Taruh sebagai kolom kedua; `IFNULL` juga boleh.',
      ],
    },
    {
      id: 'null-5',
      jenis: 'select',
      soal: 'Toko ingin mengecek stok. Tampilkan nama dan stok produk yang stoknya kurang dari 20 atau belum tercatat (dua kolom: `nama`, lalu `stok`). Produk dengan stok 0 ikut ditampilkan.',
      kunci: 'SELECT nama, stok FROM produk WHERE stok < 20 OR stok IS NULL;',
      cekUrutan: false,
      petunjuk: [
        '`stok < 20` saja akan melewatkan produk yang stoknya `NULL`. Kondisi kedua harus ditambahkan secara terpisah.',
        'Sambung dua kondisi dengan `OR`: yang pertama membandingkan `stok` dengan 20, yang kedua menguji `NULL`.',
      ],
    },
  ],
};
