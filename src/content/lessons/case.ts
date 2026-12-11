import type { Lesson } from '../types';

export const caseWhen: Lesson = {
  id: 'case',
  level: 'menengah',
  title: 'CASE',
  apaItu:
    '`CASE WHEN ... THEN ... ELSE ... END` adalah "jika-maka" di dalam SQL: untuk setiap baris, SQL memeriksa syarat satu per satu dan mengambil hasil dari syarat pertama yang terpenuhi.',
  kapanDipakai: [
    'Mengelompokkan nilai menjadi kategori, misalnya harga produk menjadi "murah", "sedang", dan "mahal".',
    'Memberi label yang mudah dibaca pada angka atau kode, misalnya status stok "habis" atau "menipis".',
    'Menghitung beberapa kelompok sekaligus dalam satu baris, misalnya jumlah pesanan selesai dan dibatalkan memakai `SUM(CASE ...)`.',
  ],
  contoh: [
    {
      judul: 'Kategori harga',
      penjelasan:
        'Syarat diperiksa dari atas ke bawah dan berhenti di syarat pertama yang benar. Karena itu syarat yang lebih ketat (`>= 300000`) ditulis lebih dulu. `ELSE` menampung semua sisanya.',
      sql: "SELECT nama, harga,\n  CASE\n    WHEN harga >= 300000 THEN 'mahal'\n    WHEN harga >= 100000 THEN 'sedang'\n    ELSE 'murah'\n  END AS kelas_harga\nFROM produk;",
    },
    {
      judul: 'ELSE yang terlupa menghasilkan NULL',
      penjelasan:
        'Tanpa `ELSE`, baris yang tidak memenuhi syarat apa pun mendapat `NULL`. Di sini hanya produk dengan stok 0 atau di bawah 30 yang punya label; sisanya kosong. Produk dengan stok `NULL` juga kosong.',
      sql: "SELECT nama, stok,\n  CASE\n    WHEN stok = 0 THEN 'habis'\n    WHEN stok < 30 THEN 'menipis'\n  END AS status_stok\nFROM produk;",
    },
    {
      judul: 'Menangani NULL dengan IS NULL',
      penjelasan:
        'Perbandingan seperti `stok = 0` tidak pernah benar untuk `NULL`, jadi produk `Madu Hutan` jatuh ke `ELSE` dan salah dilabeli "aman". Tangani `NULL` lebih dulu dengan `IS NULL`.',
      sql: "SELECT nama, stok,\n  CASE\n    WHEN stok IS NULL THEN 'belum didata'\n    WHEN stok = 0 THEN 'habis'\n    WHEN stok < 30 THEN 'menipis'\n    ELSE 'aman'\n  END AS status_stok\nFROM produk;",
    },
    {
      judul: 'CASE di dalam agregat: SUM(CASE ...)',
      penjelasan:
        'Setiap pesanan menyumbang 1 bila statusnya cocok, selain itu 0. `SUM` menjumlahkannya, jadi satu query menghitung beberapa kelompok sekaligus dalam satu baris.',
      sql: "SELECT COUNT(*) AS total,\n  SUM(CASE WHEN status = 'selesai' THEN 1 ELSE 0 END) AS selesai,\n  SUM(CASE WHEN status = 'dibatalkan' THEN 1 ELSE 0 END) AS dibatalkan\nFROM pesanan;",
    },
  ],
  jebakan: [
    'Lupa `ELSE`. Baris yang tidak cocok dengan `WHEN` mana pun diam-diam menjadi `NULL`, bukan error. Tulis `ELSE` bila ingin semua baris punya nilai.',
    'Urutan `WHEN` yang salah. Hanya syarat pertama yang benar yang dipakai, jadi `WHEN harga >= 100000` yang ditulis sebelum `WHEN harga >= 300000` membuat cabang kedua tidak pernah tercapai.',
    'Lupa `NULL`. `stok = 0` dan `stok < 30` sama-sama tidak benar untuk `NULL`, jadi barisnya jatuh ke `ELSE`. Periksa `IS NULL` di `WHEN` pertama.',
  ],
  tips: [
    'Tulis `END` di akhir dan beri alias dengan `AS` di belakangnya. Setiap `WHEN` harus punya `THEN`.',
    '`SUM(CASE WHEN syarat THEN 1 ELSE 0 END)` menghitung jumlah baris yang memenuhi syarat. `COUNT(CASE WHEN syarat THEN 1 END)` juga bisa karena `COUNT` melewati `NULL`.',
    'Teks hasil `CASE` dibandingkan apa adanya, jadi tulis label persis seperti di soal, termasuk huruf besar-kecil.',
  ],
  latihan: [
    {
      id: 'case-1',
      jenis: 'select',
      soal: "Tampilkan nama dan harga produk beserta kelasnya: 'murah' bila harga di bawah 50000, 'sedang' bila 50000 sampai di bawah 200000, dan 'mahal' bila 200000 ke atas (tiga kolom: `nama`, `harga`, kelas).",
      kunci:
        "SELECT nama, harga, CASE WHEN harga < 50000 THEN 'murah' WHEN harga < 200000 THEN 'sedang' ELSE 'mahal' END AS kelas FROM produk;",
      cekUrutan: false,
      petunjuk: [
        'Gunakan `CASE` dengan dua `WHEN` dan satu `ELSE`. Periksa batas terendah lebih dulu, karena syarat dicek dari atas ke bawah.',
        "`CASE WHEN harga < 50000 THEN 'murah' WHEN harga < 200000 THEN 'sedang' ELSE 'mahal' END`",
      ],
    },
    {
      id: 'case-2',
      jenis: 'select',
      soal: "Tampilkan nama produk dan status stoknya: 'belum didata' bila stok kosong (NULL), 'habis' bila stok 0, 'menipis' bila stok kurang dari 30, selain itu 'aman' (dua kolom).",
      kunci:
        "SELECT nama, CASE WHEN stok IS NULL THEN 'belum didata' WHEN stok = 0 THEN 'habis' WHEN stok < 30 THEN 'menipis' ELSE 'aman' END AS status_stok FROM produk;",
      cekUrutan: false,
      petunjuk: [
        'Ada empat hasil, jadi tiga `WHEN` dan satu `ELSE`. Cabang untuk `NULL` harus diperiksa lebih dulu daripada `stok < 30`.',
        "Urutan `WHEN`: `stok IS NULL`, lalu `stok = 0`, lalu `stok < 30`; `ELSE 'aman'`.",
      ],
    },
    {
      id: 'case-3',
      jenis: 'select',
      soal: "Tampilkan nama dan kota pelanggan beserta wilayahnya: 'Jawa' bila kotanya Jakarta, Bandung, Yogyakarta, Surabaya, atau Semarang, selain itu 'Luar Jawa' (tiga kolom).",
      kunci:
        "SELECT nama, kota, CASE WHEN kota IN ('Jakarta', 'Bandung', 'Yogyakarta', 'Surabaya', 'Semarang') THEN 'Jawa' ELSE 'Luar Jawa' END AS wilayah FROM pelanggan;",
      cekUrutan: false,
      petunjuk: [
        'Satu `WHEN` dengan daftar kota sudah cukup, dan `ELSE` untuk sisanya. Daftar kota bisa ditulis dengan `IN (...)`.',
        "`CASE WHEN kota IN ('Jakarta', 'Bandung', ...) THEN 'Jawa' ELSE 'Luar Jawa' END`",
      ],
    },
    {
      id: 'case-4',
      jenis: 'select',
      soal: "Dengan satu query yang menghasilkan satu baris, tampilkan tiga kolom dari tabel `pesanan`: jumlah seluruh pesanan, jumlah pesanan berstatus 'selesai', dan jumlah pesanan berstatus 'dibatalkan' (urutan kolom seperti itu).",
      kunci:
        "SELECT COUNT(*) AS total, SUM(CASE WHEN status = 'selesai' THEN 1 ELSE 0 END) AS selesai, SUM(CASE WHEN status = 'dibatalkan' THEN 1 ELSE 0 END) AS dibatalkan FROM pesanan;",
      cekUrutan: false,
      petunjuk: [
        'Kolom pertama cukup `COUNT(*)`. Untuk dua kolom lainnya, taruh `CASE` di dalam fungsi agregat agar hanya baris yang cocok yang dihitung.',
        "`SUM(CASE WHEN status = 'selesai' THEN 1 ELSE 0 END)`, lalu ulangi untuk 'dibatalkan'.",
      ],
    },
    {
      id: 'case-5',
      jenis: 'select',
      soal: 'Untuk setiap kategori, tampilkan nama kategori, jumlah produk, dan jumlah produk yang stoknya kurang dari 30 (tiga kolom). Kategori yang belum punya produk tidak perlu tampil, dan produk yang stoknya NULL tidak dihitung sebagai stok kurang dari 30.',
      kunci:
        'SELECT k.nama AS kategori, COUNT(*) AS jumlah_produk, SUM(CASE WHEN p.stok < 30 THEN 1 ELSE 0 END) AS stok_menipis FROM kategori k JOIN produk p ON p.kategori_id = k.id GROUP BY k.id, k.nama;',
      cekUrutan: false,
      petunjuk: [
        'Gabungkan `kategori` dan `produk`, kelompokkan per kategori. Kolom ketiga memakai `SUM` dengan `CASE` di dalamnya.',
        '`SUM(CASE WHEN p.stok < 30 THEN 1 ELSE 0 END)` dan `GROUP BY k.id, k.nama`. Stok `NULL` otomatis jatuh ke `ELSE 0`.',
      ],
    },
  ],
};
