# Uji Manual: Penyimpanan Progres

Progres disimpan di browser (`localStorage`, kunci `belajar-sql:v1`). Pakai jendela browser biasa, bukan mode penyamaran, kecuali di P7.

| #   | Langkah                                                                         | Hasil yang diharapkan                                                                                              |
| --- | ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| P1  | Buka materi **WHERE**, lalu lihat sidebar                                       | WHERE bertitik kuning (Sedang dikerjakan)                                                                          |
| P2  | Jawab satu latihan dengan benar, lalu refresh                                   | Lencana **Selesai** tetap ada; tab **Latihan** menunjukkan 1/5                                                     |
| P3  | Lihat jawaban sebuah soal, cek sampai benar, lalu refresh                       | Lencana **Selesai (dibantu)** tetap ada. Jawabannya tersembunyi, dan **Lihat jawaban** membukanya tanpa konfirmasi |
| P4  | Selesaikan semua latihan satu materi                                            | Centang hijau di sidebar dan daftar materi; hitungan levelnya bertambah                                            |
| P5  | Buka Dashboard                                                                  | Tombol **Lanjutkan belajar** menuju materi terakhir yang belum selesai                                             |
| P6  | Klik **Hapus progres** → **Batal**, lalu ulangi dan pilih **Ya, hapus progres** | Batal: tidak ada yang berubah. Ya: semua tanda hilang dan muncul "Progres sudah dihapus."                          |
| P7  | Blokir penyimpanan situs di pengaturan browser, lalu muat ulang                 | Aplikasi tetap bisa dipakai; muncul peringatan bahwa progres tidak bisa disimpan                                   |
| P8  | Buka aplikasi di dua tab, jawab soal di salah satunya                           | Sidebar di tab lain ikut berubah                                                                                   |
| P9  | Tutup browser, lalu buka lagi                                                   | Progres masih ada                                                                                                  |
| P10 | Jawab beberapa latihan, lalu buka Dashboard                                     | Persentase total, persentase per level, jumlah materi selesai, dan hitungan tiap materi ikut naik                  |
| P11 | Buka Dashboard di HP                                                            | Kartu level tersusun satu kolom, tanpa geser ke samping                                                            |
| P12 | Jalankan satu query di playground untuk pertama kali                            | Muncul "Lencana baru: Penjelajah" di kanan bawah, hilang sendiri setelah sekitar 8 detik                           |
| P13 | Refresh, lalu jalankan query lagi                                               | Pemberitahuan tidak muncul lagi; di Dashboard lencananya berwarna dan bertuliskan Didapat                          |
| P14 | Jawab 5 latihan tanpa membuka petunjuk                                          | Muncul "Lencana baru: Tanpa Petunjuk" pada jawaban benar kelima                                                    |
