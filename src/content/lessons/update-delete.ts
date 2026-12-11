import type { Lesson } from '../types';

export const updateDelete: Lesson = {
  id: 'update-delete',
  level: 'lanjutan',
  title: 'UPDATE & DELETE',
  apaItu:
    '`UPDATE` mengubah nilai kolom pada baris yang sudah ada, dan `DELETE` menghapus baris. Keduanya memakai `WHERE` untuk memilih baris mana yang terkena.',
  kapanDipakai: [
    'Memperbarui data yang berubah, misalnya stok produk setelah barang datang atau kota pelanggan yang pindah.',
    'Mengubah banyak baris berdasarkan nilai lamanya, misalnya memberi diskon 10% untuk semua produk satu kategori.',
    'Membersihkan data yang tidak diperlukan, misalnya menghapus kategori kosong atau pelanggan yang belum pernah memesan.',
  ],
  contoh: [
    {
      judul: 'UPDATE satu baris',
      penjelasan:
        '`SET` berisi kolom yang diubah, `WHERE` memilih barisnya. Stok "Jaket Hoodie" yang tadinya 0 menjadi 50, baris lain tidak tersentuh.',
      sql: "UPDATE produk\nSET stok = 50\nWHERE nama = 'Jaket Hoodie';\nSELECT id, nama, stok FROM produk WHERE nama = 'Jaket Hoodie';",
    },
    {
      judul: 'Mengubah beberapa kolom',
      penjelasan:
        'Pisahkan pasangan `kolom = nilai` dengan koma. Dua kolom pelanggan nomor 3 berubah dalam satu perintah.',
      sql: "UPDATE pelanggan\nSET email = 'agus@contoh.test', kota = 'Malang'\nWHERE id = 3;\nSELECT * FROM pelanggan WHERE id = 3;",
    },
    {
      judul: 'UPDATE berdasarkan nilai lama',
      penjelasan:
        'Sisi kanan `=` boleh memakai kolom itu sendiri: `harga * 90 / 100` berarti 90% dari harga lama (diskon 10%). Perhitungan memakai bilangan bulat supaya harga tetap bulat. Semua produk elektronik (`kategori_id` 1) ikut berubah.',
      sql: 'UPDATE produk\nSET harga = harga * 90 / 100\nWHERE kategori_id = 1;\nSELECT id, nama, harga FROM produk WHERE kategori_id = 1;',
    },
    {
      judul: 'DELETE dengan WHERE',
      penjelasan:
        'Kategori "Olahraga" tidak punya produk, jadi aman dihapus. Hasilnya, tabel `kategori` tinggal 5 baris.',
      sql: "DELETE FROM kategori\nWHERE nama = 'Olahraga';\nSELECT * FROM kategori;",
    },
  ],
  jebakan: [
    'Lupa `WHERE`. `UPDATE produk SET stok = 0;` mengubah SEMUA produk, dan `DELETE FROM pelanggan;` mengosongkan seluruh tabel. Tidak ada tanda tanya "yakin?" dan tidak ada tombol batal, jadi tulis `WHERE` sebelum menekan Jalankan.',
    '`DELETE` yang melanggar foreign key. Menghapus pesanan yang masih punya baris di `detail_pesanan`, atau kategori yang masih dipakai produk, ditolak dengan pesan "FOREIGN KEY constraint failed". Hapus (atau pindahkan) baris yang bergantung lebih dulu.',
    'Menulis `WHERE` yang meleset: `WHERE kota = \'jakarta\'` tidak menemukan apa-apa bila datanya "Jakarta". Perintah tetap sukses dengan 0 baris berubah, jadi periksa hasilnya.',
  ],
  tips: [
    'Jalankan dulu `SELECT` dengan `WHERE` yang sama. Kalau baris yang muncul sudah persis yang Anda maksud, ganti `SELECT ...` menjadi `UPDATE ... SET ...` atau `DELETE`, dengan `WHERE` yang tidak diubah.',
    'Untuk `UPDATE`, ketik bagian `WHERE` lebih dulu (di baris bawah), baru lengkapi `SET`. Kebiasaan ini mencegah lupa `WHERE`.',
    'Untuk mengubah angka berdasarkan nilai lamanya, pakai kolom itu di sisi kanan, mis. `stok = stok + 10`. Soal yang menyebut "diskon" atau "naik" biasanya begini.',
  ],
  latihan: [
    {
      id: 'update-delete-1',
      jenis: 'ubah',
      tabelTarget: 'produk',
      soal: "Ubah `stok` produk bernama 'Jaket Hoodie' menjadi 50. Produk lain tidak boleh berubah.",
      kunci: "UPDATE produk SET stok = 50 WHERE nama = 'Jaket Hoodie';",
      petunjuk: [
        'Perintahnya `UPDATE`. Ada kolom yang diubah (`SET`) dan baris yang dipilih (`WHERE`).',
        "Pola: `UPDATE produk SET stok = ... WHERE nama = '...';`",
      ],
    },
    {
      id: 'update-delete-2',
      jenis: 'ubah',
      tabelTarget: 'pelanggan',
      soal: "Untuk pelanggan ber-`id` 3, ubah `email` menjadi 'agus@contoh.test' dan `kota` menjadi 'Malang' dalam satu perintah.",
      kunci: "UPDATE pelanggan SET email = 'agus@contoh.test', kota = 'Malang' WHERE id = 3;",
      petunjuk: [
        'Dua kolom diubah sekaligus: tulis dua pasangan `kolom = nilai` di `SET`, dipisah koma.',
        "Pola: `UPDATE pelanggan SET email = '...', kota = '...' WHERE id = 3;`",
      ],
    },
    {
      id: 'update-delete-3',
      jenis: 'ubah',
      tabelTarget: 'produk',
      soal: 'Beri diskon 10% untuk semua produk kategori Elektronik (`kategori_id` 1): `harga` baru adalah 90% dari harga lama. Semua harga elektronik kelipatan 5000, jadi hasilnya tetap bilangan bulat.',
      kunci: 'UPDATE produk SET harga = harga * 90 / 100 WHERE kategori_id = 1;',
      petunjuk: [
        'Nilai baru dihitung dari nilai lama, jadi kolom `harga` muncul juga di sisi kanan tanda `=`. Batasi dengan `WHERE` ke kategori Elektronik.',
        'Pola: `UPDATE produk SET harga = harga * ... / 100 WHERE kategori_id = 1;` Diskon 10% berarti membayar 90%.',
      ],
    },
    {
      id: 'update-delete-4',
      jenis: 'ubah',
      tabelTarget: 'kategori',
      soal: "Hapus kategori bernama 'Olahraga' dari tabel `kategori` (kategori ini tidak dipakai produk mana pun).",
      kunci: "DELETE FROM kategori WHERE nama = 'Olahraga';",
      petunjuk: [
        'Perintahnya `DELETE FROM`, diikuti nama tabel dan `WHERE` untuk memilih baris yang dihapus. Tanpa `WHERE`, semua kategori ikut terhapus.',
        "Pola: `DELETE FROM kategori WHERE nama = '...';`",
      ],
    },
    {
      id: 'update-delete-5',
      jenis: 'ubah',
      tabelTarget: 'pelanggan',
      soal: 'Hapus semua pelanggan yang belum pernah membuat pesanan (id-nya tidak muncul di kolom `pelanggan_id` tabel `pesanan`).',
      kunci: 'DELETE FROM pelanggan\nWHERE id NOT IN (SELECT pelanggan_id FROM pesanan);',
      petunjuk: [
        'Syarat `WHERE` bisa memakai subquery: daftar `pelanggan_id` dari tabel `pesanan`. Pelanggan yang id-nya tidak ada di daftar itulah yang dihapus.',
        'Pola: `DELETE FROM pelanggan WHERE id NOT IN (SELECT ... FROM pesanan);` Tip: uji dulu dengan `SELECT * FROM pelanggan WHERE id NOT IN (...)`.',
      ],
    },
  ],
};
