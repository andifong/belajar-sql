# Uji Manual: Cheatsheet

Cheatsheet dibuka dari tombol melayang **Cheatsheet** di pojok kanan bawah halaman materi (`#/materi/select`) dan playground (`#/playground`). Di laptop (lebar ≥ 960 px) cheatsheet tampil sebagai panel samping kanan; di HP sebagai laci dari bawah.

## A. Membuka dan menutup

| # | Langkah | Hasil yang diharapkan |
|---|---|---|
| A1 | Buka `#/playground` di laptop (1280 px) | Tombol **Cheatsheet** melayang di pojok kanan bawah dan tidak menutupi tombol Jalankan/Reset |
| A2 | Klik **Cheatsheet** | Panel "Cheatsheet SQL" muncul di kanan, di bawah header. Kursor langsung ada di kotak **Cari topik**. Isi halaman bergeser ke kiri (tidak tertutup panel); tombol Cheatsheet tersembunyi selama panel terbuka. 21 topik tampil, dimulai SELECT |
| A3 | Tekan **Esc** | Panel tertutup, fokus (garis fokus) kembali ke tombol **Cheatsheet** |
| A4 | Buka lagi, klik tombol **×** (Tutup cheatsheet) | Panel tertutup, fokus kembali ke tombol Cheatsheet |
| A5 | Buka panel, jalankan query yang hasilnya panjang (mis. `SELECT * FROM produk;`), gulir ke baris paling bawah tabel hasil | Tidak ada tombol melayang yang menutupi baris tabel |
| A6 | Buka `#/materi/select`, ulangi A2–A4 | Sama seperti di playground |
| A7 | Hanya dengan keyboard: Tab sampai tombol Cheatsheet, Enter, Tab beberapa kali | Fokus bergerak ke ×, kotak cari, lalu tombol-tombol salin; semuanya punya garis fokus yang terlihat |

## B. Pencarian

| # | Langkah | Hasil yang diharapkan |
|---|---|---|
| B1 | Ketik `group` | **GROUP BY** paling atas, **HAVING** ikut tampil. SELECT tidak tampil |
| B2 | Ketik `GROUP` lalu `GrOuP` | Hasil sama dengan B1 (tidak peka huruf besar-kecil) |
| B3 | Ketik `groupby`, lalu `group_by` | Hasil sama dengan B1 (spasi dan garis bawah diabaikan) |
| B4 | Ketik `gabung tabel` | INNER JOIN dan LEFT JOIN tampil (beberapa kata, urutan bebas) |
| B5 | Ketik `tanggal` | Fungsi tanggal paling atas |
| B6 | Ketik `hapus` | UPDATE & DELETE tampil |
| B7 | Ketik `zzz` | Pesan "Tidak ada topik untuk “zzz”. Coba kata lain, …" |
| B8 | Klik tanda × di kotak cari (atau hapus teksnya) | Semua 21 topik tampil lagi |

## C. Salin ke editor

| # | Langkah | Hasil yang diharapkan |
|---|---|---|
| C1 | Muat ulang `#/playground`, buka cheatsheet tanpa mengeklik editor | Teks "Belum ada editor dipilih. Klik sebuah editor dulu, atau salin ke clipboard." Tombol contoh bertuliskan **Salin teks** |
| C2 | Klik **Salin teks** di contoh "Semua kolom" (SELECT) | Pesan hijau "… disalin ke clipboard. Tempel di editor dengan Ctrl+V (Cmd+V di Mac)." Ctrl+V di editor menempelkan `SELECT * FROM kategori;`. Bila browser menolak akses clipboard: pesan **merah** dengan ikon silang "Gagal menyalin ke clipboard …" |
| C3 | Klik editor playground, lalu lihat panel (biarkan terbuka) | Teks berubah menjadi "Contoh disalin ke: **Editor SQL playground**"; tombol menjadi **Salin ke editor**; pesan dari C2 hilang |
| C4 | Cari `group`, klik **Salin ke editor** di "Jumlah pelanggan per kota" | Isi editor diganti dengan query itu, fokus pindah ke editor, panel tetap terbuka (laptop), pesan hijau "… disalin ke Editor SQL playground. Tekan Ctrl+Z …" |
| C5 | Tekan **Ctrl+Enter** | Query berjalan: 8 baris kota dan jumlah |
| C6 | Tekan **Ctrl+Z** di editor | Isi editor kembali ke query sebelumnya |
| C7 | Buka `#/materi/select`, klik editor **Latihan 2**, buka cheatsheet | "Contoh disalin ke: **Editor SQL latihan 2**". Salin contoh mana saja: masuk ke editor Latihan 2, bukan editor lain |
| C8 | Klik editor salah satu **Contoh** di materi, lalu salin dari cheatsheet | Masuk ke editor contoh itu ("Editor SQL contoh: …") |
| C9 | Dari materi, pindah ke materi lain lewat tombol Berikutnya, buka cheatsheet tanpa mengeklik editor | Kembali "Belum ada editor dipilih" (editor halaman lama tidak dipakai lagi) |

## D. HP (360 px) dan tampilan

Pakai DevTools mode perangkat 360 × 740 atau HP sungguhan.

| # | Langkah | Hasil yang diharapkan |
|---|---|---|
| D1 | Buka `#/materi/select`, klik editor Latihan 1, tekan **Cheatsheet** | Laci muncul dari bawah (tinggi maks. ±85% layar), latar belakang halaman menggelap, tombol Cheatsheet tersembunyi. Halaman di belakang tidak ikut tergulir saat menggulir isi laci |
| D2 | Gulir isi laci sampai bawah | Hanya isi laci yang tergulir; tidak ada scroll ke samping (blok kode turun baris) |
| D3 | Tekan Tab berulang kali (keyboard). Lalu ketuk teks biasa di laci (fokus jatuh ke halaman), tekan Tab, lalu Esc | Fokus berputar di dalam laci saja; setelah mengetuk teks, Tab membawa fokus kembali ke dalam laci, dan Esc tetap menutup laci |
| D4 | Klik **Salin ke editor** di contoh mana saja | Laci tertutup, editor Latihan 1 berisi query itu dan langsung terfokus |
| D5 | Buka laci lagi, ketuk area gelap di atasnya | Laci tertutup |
| D6 | Cek seluruh halaman dengan laci tertutup dan terbuka | Tidak ada scroll horizontal pada halaman |
| D7 | Ulangi A2, B1, dan D1 di mode gelap dan terang | Teks terbaca jelas; catatan kuning, blok sintaks bergaris putus-putus, dan pesan hijau kontras di kedua mode |
| D8 | Pengaturan "kurangi gerakan" (reduced motion) aktif | Panel/laci muncul tanpa animasi geser |
