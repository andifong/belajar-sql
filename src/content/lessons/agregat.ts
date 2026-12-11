import type { Lesson } from '../types';

export const agregat: Lesson = {
  id: 'agregat',
  level: 'menengah',
  title: 'Fungsi agregat',
  apaItu:
    'Fungsi agregat meringkas banyak baris menjadi satu nilai: `COUNT` menghitung baris, `SUM` menjumlahkan, `AVG` merata-ratakan, `MIN` dan `MAX` mencari nilai terkecil dan terbesar. Tanpa `GROUP BY`, hasilnya selalu satu baris.',
  kapanDipakai: [
    'Menghitung berapa banyak pesanan yang masuk atau berapa pelanggan yang terdaftar.',
    'Menghitung total dan rata-rata, misalnya total omzet atau rata-rata harga produk.',
    'Mencari yang termurah dan termahal, atau tanggal paling awal dan paling akhir.',
  ],
  contoh: [
    {
      judul: 'Menghitung baris dengan COUNT(*)',
      penjelasan:
        '`COUNT(*)` menghitung semua baris, apa pun isinya. Hasilnya satu baris satu kolom: jumlah pesanan di tabel `pesanan`.',
      sql: 'SELECT COUNT(*) AS jumlah_pesanan\nFROM pesanan;',
    },
    {
      judul: 'COUNT(*) vs COUNT(kolom) saat ada NULL',
      penjelasan:
        '`COUNT(*)` menghitung semua baris, sedangkan `COUNT(email)` hanya menghitung baris yang `email`-nya tidak NULL. Ada pelanggan tanpa email, jadi angkanya berbeda (20 lawan 16).',
      sql: 'SELECT COUNT(*) AS semua_pelanggan,\n       COUNT(email) AS punya_email\nFROM pelanggan;',
    },
    {
      judul: 'Menghitung nilai unik dengan COUNT(DISTINCT)',
      penjelasan:
        '`COUNT(kota)` menghitung 20 baris, sedangkan `COUNT(DISTINCT kota)` hanya menghitung nama kota yang berbeda (8 kota).',
      sql: 'SELECT COUNT(kota) AS baris_kota,\n       COUNT(DISTINCT kota) AS kota_berbeda\nFROM pelanggan;',
    },
    {
      judul: 'SUM, MIN, dan MAX',
      penjelasan:
        'Beberapa fungsi agregat boleh dipakai bersama dalam satu `SELECT`. Hasilnya tetap satu baris. Produk yang stoknya NULL tidak ikut dijumlahkan.',
      sql: 'SELECT SUM(stok) AS total_stok,\n       MIN(harga) AS termurah,\n       MAX(harga) AS termahal\nFROM produk;',
    },
    {
      judul: 'AVG dan ROUND',
      penjelasan:
        '`AVG` sering menghasilkan angka pecahan panjang. `ROUND(nilai, 2)` membulatkannya ke 2 angka di belakang koma supaya mudah dibaca.',
      sql: 'SELECT AVG(harga) AS rata_rata,\n       ROUND(AVG(harga), 2) AS rata_rata_bulat\nFROM produk;',
    },
  ],
  jebakan: [
    'Mengira `COUNT(kolom)` sama dengan `COUNT(*)`. `COUNT(kolom)` melewatkan baris yang kolomnya NULL, begitu juga `SUM`, `AVG`, `MIN`, dan `MAX`. Rata-rata stok dihitung hanya dari produk yang stoknya terisi, bukan dari semua produk.',
    'Memakai fungsi agregat di `WHERE`, misalnya `WHERE harga > AVG(harga)`. Ini error, karena `WHERE` bekerja baris demi baris sebelum ada yang dihitung. Menyaring hasil agregat dipelajari di materi `HAVING`.',
    'Mencampur kolom biasa dengan agregat tanpa `GROUP BY`, misalnya `SELECT nama, MAX(harga) FROM produk`. SQLite tidak error, tetapi database lain menolaknya, dan pada kasus lain `nama` yang muncul bisa sembarang baris. Tulis agregat sendirian dulu.',
  ],
  tips: [
    'Soal yang meminta "berapa banyak" biasanya `COUNT`, "total" biasanya `SUM`, dan "rata-rata" `AVG`.',
    'Bila soal menyebut pembulatan, bungkus agregatnya dengan `ROUND(..., jumlah_desimal)`. Angka pecahan dinilai dengan toleransi sangat kecil, jadi angka yang tidak dibulatkan tidak akan cocok dengan yang dibulatkan.',
    'Beri nama kolom hasil dengan `AS` agar mudah dibaca. Nama kolom tidak dinilai, yang dinilai jumlah kolom dan isinya.',
  ],
  latihan: [
    {
      id: 'agregat-1',
      jenis: 'select',
      soal: 'Hitung berapa banyak produk di tabel `produk`. Hasilnya satu baris satu kolom.',
      kunci: 'SELECT COUNT(*) AS jumlah_produk FROM produk;',
      cekUrutan: false,
      petunjuk: [
        'Anda ingin menghitung baris tabel. Fungsi agregat yang menghitung banyaknya baris adalah `COUNT`.',
        'Pola: `SELECT COUNT(*) FROM ...;` Isi nama tabelnya.',
      ],
    },
    {
      id: 'agregat-2',
      jenis: 'select',
      soal: 'Hitung berapa produk yang stoknya sudah tercatat (kolom `stok` tidak NULL). Hasilnya satu baris satu kolom.',
      kunci: 'SELECT COUNT(stok) AS stok_tercatat FROM produk;',
      cekUrutan: false,
      petunjuk: [
        'Ingat: `COUNT(kolom)` hanya menghitung baris yang kolomnya tidak NULL, jadi tidak perlu `WHERE` tambahan.',
        'Tulis nama kolom di dalam `COUNT(...)`, bukan `*`.',
      ],
    },
    {
      id: 'agregat-3',
      jenis: 'select',
      soal: 'Dari tabel `detail_pesanan`, hitung total barang yang terjual (jumlahkan kolom `jumlah`) dan berapa produk berbeda yang pernah terjual (nilai unik `produk_id`). Dua kolom: total barang, lalu jumlah produk berbeda.',
      kunci:
        'SELECT SUM(jumlah) AS total_barang, COUNT(DISTINCT produk_id) AS produk_berbeda FROM detail_pesanan;',
      cekUrutan: false,
      petunjuk: [
        'Dua fungsi agregat dipisah koma dalam satu `SELECT`. Satu menjumlahkan `jumlah`, satu lagi menghitung nilai `produk_id` yang berbeda.',
        'Gunakan `SUM(jumlah)` dan `COUNT(DISTINCT produk_id)`.',
      ],
    },
    {
      id: 'agregat-4',
      jenis: 'select',
      soal: 'Hitung rata-rata `harga` semua produk, dibulatkan ke 2 angka di belakang koma (pakai `ROUND`). Hasilnya satu baris satu kolom.',
      kunci: 'SELECT ROUND(AVG(harga), 2) AS rata_rata_harga FROM produk;',
      cekUrutan: false,
      petunjuk: [
        '`AVG(harga)` menghasilkan rata-rata, tetapi angkanya belum dibulatkan. Bungkus dengan fungsi pembulat.',
        'Pola: `ROUND(AVG(harga), 2)`. Angka `2` adalah jumlah desimal.',
      ],
    },
    {
      id: 'agregat-5',
      jenis: 'select',
      soal: 'Pada tabel `detail_pesanan`, ambil hanya baris dengan `pesanan_id` 1 sampai 10 (10 termasuk). Dari baris-baris itu hitung total nilai (jumlah dikali `harga_satuan`, lalu dijumlahkan) dan subtotal terbesar dari satu baris. Dua kolom: total nilai, lalu subtotal terbesar.',
      kunci:
        'SELECT SUM(jumlah * harga_satuan) AS total_nilai, MAX(jumlah * harga_satuan) AS subtotal_terbesar FROM detail_pesanan WHERE pesanan_id <= 10;',
      cekUrutan: false,
      petunjuk: [
        'Saring dulu dengan `WHERE pesanan_id <= 10`. Fungsi agregat boleh membungkus perhitungan, seperti `SUM(jumlah * harga_satuan)`.',
        'Pakai dua agregat atas ekspresi yang sama: `SUM(jumlah * harga_satuan)` dan `MAX(jumlah * harga_satuan)`.',
      ],
    },
  ],
};
