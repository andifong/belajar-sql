# Uji Manual: Playground

Buka http://localhost:5173/#/playground (atau alamat Network-nya di HP). Salin setiap query ke editor, tekan **Jalankan** atau `Ctrl+Enter`, lalu bandingkan dengan hasil yang diharapkan.

> Semua hasil di bawah dihitung dari database contoh yang masih bersih. Perubahan data di playground tetap tersimpan sampai Anda menekan **Reset database**, jadi kerjakan bagian A dan B dulu, baru bagian C.

## A. Membaca data (SELECT)

| # | Query | Hasil yang diharapkan |
|---|---|---|
| A1 | `SELECT * FROM produk;` | **24 baris**, 6 kolom (id, nama, kategori_id, harga, stok, ditambahkan) |
| A2 | `SELECT nama, harga FROM produk WHERE harga > 300000 ORDER BY harga DESC;` | **4 baris**: Keyboard Mekanik 650000, Rice Cooker 550000, Panci Set 400000, Headphone Bluetooth 350000 |
| A3 | `SELECT nama, kota FROM pelanggan WHERE email IS NULL;` | **4 baris**: Agus Wijaya, Andi Pratama, Lina Marlina, Eko Prasetyo |
| A4 | `SELECT nama, stok FROM produk WHERE stok IS NULL OR stok = 0;` | **2 baris**: Jaket Hoodie `0`, Madu Hutan 500ml `NULL` (tampil miring, abu-abu) |
| A5 | `SELECT nama FROM produk WHERE nama LIKE '%buku%';` | **1 baris**: Buku Belajar SQL (LIKE di SQLite tidak membedakan huruf besar/kecil) |
| A6 | `SELECT nama FROM produk WHERE harga > 1000000;` | **"0 baris (tidak ada data yang cocok)"**, dan judul kolom `nama` tetap tampil |

## B. Agregat dan JOIN

| # | Query | Hasil yang diharapkan |
|---|---|---|
| B1 | `SELECT kota, COUNT(*) AS jumlah FROM pelanggan GROUP BY kota ORDER BY jumlah DESC, kota;` | **8 baris**. Teratas Jakarta 5, lalu Bandung 3, lalu enam kota lain masing-masing 2 |
| B2 | `SELECT status, COUNT(*) FROM pesanan GROUP BY status ORDER BY 2 DESC;` | **4 baris**: selesai 21, lalu diproses, dikirim, dan dibatalkan masing-masing 3 (urutan ketiganya bisa berbeda karena nilainya sama) |
| B3 | `SELECT k.nama AS kategori, COUNT(p.id) AS jumlah_produk FROM kategori k LEFT JOIN produk p ON p.kategori_id = k.id GROUP BY k.id ORDER BY k.id;` | **6 baris**. Baris terakhir: **Olahraga 0** (kategori tanpa produk) |
| B4 | `SELECT pl.nama, SUM(d.jumlah * d.harga_satuan) AS total_belanja FROM pelanggan pl JOIN pesanan ps ON ps.pelanggan_id = pl.id JOIN detail_pesanan d ON d.pesanan_id = ps.id WHERE ps.status = 'selesai' GROUP BY pl.id ORDER BY total_belanja DESC LIMIT 3;` | **3 baris**: Siti Rahayu 1085000, Bayu Saputra 755000, Joko Susilo 700000 |
| B5 | `SELECT nama FROM pelanggan WHERE id NOT IN (SELECT pelanggan_id FROM pesanan);` | **4 baris**: Eko Prasetyo, Wulan Sari, Taufik Rahman, Indah Permata (pelanggan yang belum pernah memesan) |

## C. Error dan perubahan data

Error tampil dalam Bahasa Indonesia, disertai saran 💡. Pesan asli SQLite bisa dibuka lewat "Pesan asli SQLite".

| # | Query / langkah | Hasil yang diharapkan |
|---|---|---|
| C1 | `SELECT * FROM produkk;` | ✕ **Tabel `produkk` tidak ada** · Maksudnya `produk`? **✓ Perbaiki** |
| C2 | `SELECT nama FROM produk WHERE;` | ✕ **SQL salah di dekat `;`** · cek ejaan, koma, dan urutan klausa |
| C3 | *(editor dikosongkan)*, lalu Jalankan | ❌ **Query masih kosong** |
| C4 | `DROP TABLE produk;` | ❌ **Data rujukan tidak cocok** (produk masih dirujuk oleh detail_pesanan) |
| C5 | `INSERT INTO pelanggan (nama, email, kota, tanggal_daftar) VALUES ('Tes', 'budi@contoh.test', 'Bogor', '2024-09-01');` | ❌ **Nilai sudah ada: pelanggan.email** (email sudah dipakai Budi) |
| C5b | `SELECT namaa FORM produk;` | ✕ **Salah ketik `FORM`** · Maksudnya `FROM`? **✓ Perbaiki** |
| C5c | `SELECT hargaa FROM produk;` | ✕ **Kolom `hargaa` tidak ada** · Maksudnya `harga`? **✓ Perbaiki** |
| C5d | `SELECT id FROM produk JOIN kategori ON produk.kategori_id = kategori.id;` | ❌ **Nama kolom ambigu: id** · 💡 tulis `produk.id` atau `p.id` |
| C5e | `SELECT nama FROM produk WHERE harga > AVG(harga);` | ❌ **Fungsi agregat di tempat yang salah: AVG()** · 💡 pakai HAVING atau subquery |
| C5f | `SELECT nama FROM produk WHERE nama = 'abc;` | ❌ **Tanda kutip belum ditutup** |
| C5g | `select nama, hargaa form produkk`, lalu klik tombol **✓ Perbaiki** sampai tidak ada error | Tiga kali klik: `form → from`, `produkk → produk`, `hargaa → harga`. Editor menjadi `select nama, harga from produk` (huruf kecil tetap), dan tabel 24 baris tampil |
| C6 | `UPDATE produk SET stok = stok + 10 WHERE kategori_id = 4;` | "✓ Perintah berhasil dijalankan. **4 baris berubah.**" |
| C7 | `INSERT INTO pelanggan (nama, kota, tanggal_daftar) VALUES ('Tes', 'Bogor', '2024-09-01'); SELECT COUNT(*) FROM pelanggan;` | Dua perintah sekaligus, dan yang tampil hasil SELECT terakhir: **21** |
| C8 | `DROP TABLE detail_pesanan;` | "✓ Perintah berhasil dijalankan. 0 baris berubah." |
| C9 | `SELECT COUNT(*) FROM detail_pesanan;` | ✕ **Tabel `detail_pesanan` tidak ada** |
| C10 | Klik **Reset database**, lalu jalankan ulang C9 | Muncul "✓ Database dikembalikan ke kondisi awal.", lalu hasil C9 menjadi **50** |
| C11 | Setelah Reset, jalankan `SELECT COUNT(*) FROM pelanggan;` | **20** (baris 'Tes' dari C7 sudah hilang) |

## D. Editor dan tampilan

| # | Langkah | Hasil yang diharapkan |
|---|---|---|
| D1 | Ketik `select * from produk` dengan huruf kecil | Kata kunci tetap diberi warna (highlight) |
| D2 | Tekan `Ctrl+Enter` saat kursor ada di editor | Query berjalan, sama seperti klik Jalankan |
| D3 | Jalankan A1 di HP atau di jendela sempit | Tabel bisa digeser ke samping di dalam kotaknya, dan halaman tidak ikut melebar |
| D4 | Jalankan A1, lalu gulir tabel ke bawah | Baris judul kolom tetap terlihat di atas (sticky) |
| D5 | Ketik `(`, lalu `'` | Tanda tutup `)` dan `'` muncul otomatis |
| D6 | Lihat panel "📋 Tabel yang bisa dicoba" di atas editor | 5 tabel: kategori 6, produk 24, pelanggan 20, pesanan 30, detail_pesanan 50 baris |
| D7 | Klik `pelanggan` di panel itu | Editor berisi `SELECT * FROM pelanggan;`, dan tabel 20 baris langsung tampil |
| D8 | Klik **Tampilkan kolom** | Setiap tabel menampilkan keterangan singkat dan daftar kolomnya |
| D9 | Jalankan `DROP TABLE detail_pesanan;` | `detail_pesanan` hilang dari panel, lalu muncul lagi setelah **Reset database** |
| D11 | Ketik `SELECT * FROM pe` | Kotak saran muncul berisi `pelanggan` dan `pesanan`. Tekan Enter untuk memilih |
| D12 | Ketik `SELECT pelanggan.` | Kotak saran berisi kolom `email`, `id`, `kota`, `nama`, `tanggal_daftar` |
| D13 | Jalankan `DROP TABLE detail_pesanan;`, lalu ketik `FROM det` | `detail_pesanan` tidak lagi disarankan. Setelah **Reset database**, muncul lagi |
| D10 | Jalankan `DELETE FROM kategori WHERE nama = 'Olahraga';` | "1 baris berubah", dan angka di panel ikut berubah (kategori 6 → 5) |

Belum termasuk di sini: autocomplete nama tabel/kolom (T5).
