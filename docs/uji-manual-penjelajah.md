# Uji Manual: Penjelajah Tabel

Buka http://localhost:5173/#/tabel (atau alamat Network-nya di HP). Penjelajah selalu memakai data contoh asli, jadi perubahan di playground (mis. `DROP TABLE`) tidak terlihat di sini.

## A. Daftar dan struktur

| # | Langkah | Hasil yang diharapkan |
|---|---|---|
| A1 | Buka `#/tabel` | Menu **Tabel** di navigasi aktif. Daftar berisi 5 tabel: kategori 6, produk 24, pelanggan 20, pesanan 30, detail_pesanan 50 baris. Tabel **kategori** langsung terbuka |
| A2 | Klik **produk** | Judul `produk` + "Barang yang dijual: harga, stok, kategori". Alamat menjadi `#/tabel/produk`. Struktur 6 kolom: `id` INTEGER **PK**; `nama` TEXT NOT NULL Ya; `kategori_id` INTEGER **FK → kategori.id**; `harga` INTEGER Ya; `stok` INTEGER –; `ditambahkan` TEXT Ya |
| A3 | Di struktur produk, klik tombol `kategori.id` (tampil seperti tautan, di kolom Kunci; bisa juga Tab lalu Enter) | Tabel **kategori** terbuka (2 kolom: `id` PK, `nama` TEXT NOT NULL Ya) |
| A4 | Buka **detail_pesanan** | Dua FK: `pesanan_id` → `pesanan.id` dan `produk_id` → `produk.id`, keduanya NOT NULL Ya |
| A5 | Buka **pesanan** dan **pelanggan** | pesanan: `pelanggan_id` FK → `pelanggan.id`. pelanggan: tidak ada FK, `email` tidak NOT NULL |
| A6 | Buka langsung `#/tabel/pesanan` di tab baru | Tabel **pesanan** yang terbuka |
| A7 | Buka `#/tabel/tidak_ada` | Pesan "Tabel `tidak_ada` tidak ada di data contoh. Pilih tabel dari daftar." dan daftar tetap bisa diklik |

## B. Isi dan paginasi

| # | Langkah | Hasil yang diharapkan |
|---|---|---|
| B1 | Buka **produk** | Isi tabel 20 baris (id 1–20), teks **"Baris 1–20 dari 24"**. Tombol **Sebelumnya** nonaktif, **Berikutnya** aktif |
| B2 | Klik **Berikutnya** | 4 baris (id 21–24), teks **"Baris 21–24 dari 24"**. **Berikutnya** nonaktif, **Sebelumnya** aktif |
| B3 | Klik **Sebelumnya** | Kembali ke "Baris 1–20 dari 24" |
| B4 | Buka **detail_pesanan**, klik **Berikutnya** dua kali | "Baris 21–40 dari 50", lalu "Baris 41–50 dari 50" (10 baris) |
| B5 | Saat di halaman 2 produk, klik tabel **pesanan** | Kembali ke halaman pertama: "Baris 1–20 dari 30" |
| B6 | Buka **kategori** dan **pelanggan** | "Baris 1–6 dari 6" dan "Baris 1–20 dari 20", tanpa tombol paginasi |
| B7 | Lihat `stok` produk id 14 (Madu Hutan 500ml) di halaman 1 | Tampil sebagai `NULL` (kotak garis putus-putus) |

## C. Akses dan tampilan

| # | Langkah | Hasil yang diharapkan |
|---|---|---|
| C1 | Di `#/playground`, klik **Lihat struktur lengkap** di bawah panel "Tabel yang bisa dicoba" | Pindah ke `#/tabel` |
| C2 | Di playground jalankan `DROP TABLE detail_pesanan;`, lalu buka menu **Tabel** | detail_pesanan tetap ada dengan 50 baris |
| C3 | Lebar 360 px (DevTools atau HP) | Tidak ada scroll samping pada halaman. Daftar tabel tampil sebagai chip. Tabel struktur dan isi yang lebar bisa digeser di dalam panelnya sendiri |
| C4 | Lebar 1280 px | Daftar tabel di kolom kiri (dengan keterangan singkat), struktur dan isi di kanan |
| C5 | Mode gelap (pengaturan sistem) | Teks, lencana PK (kuning) dan FK (biru), serta tombol paginasi tetap terbaca |
| C6 | Hanya keyboard: Tab ke daftar tabel, Enter pada sebuah tabel, lalu Tab ke tombol paginasi | Fokus terlihat; setelah memilih tabel fokus pindah ke judul tabelnya; Enter pada Berikutnya/Sebelumnya berfungsi |
| C7 | Hanya keyboard di **produk**: fokus di **Berikutnya**, tekan Enter (sampai halaman terakhir), lalu Enter lagi | Berikutnya menjadi nonaktif dan fokus pindah ke **Sebelumnya** (tidak hilang ke halaman). Enter kedua kembali ke halaman 1 dan fokus pindah ke **Berikutnya**. Di **detail_pesanan**, Enter pada Berikutnya di halaman 1 membuat fokus tetap di Berikutnya |
