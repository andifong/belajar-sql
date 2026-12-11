import type { Lesson } from '../types';

export const fungsiTeks: Lesson = {
  id: 'fungsi-teks',
  level: 'menengah',
  title: 'Fungsi teks',
  apaItu:
    'Fungsi teks mengolah nilai teks di dalam query: mengubah huruf besar-kecil, menghitung panjang, memotong sebagian, membersihkan spasi, mengganti bagian teks, atau menyambung beberapa teks. Hasilnya nilai baru; data di tabel tidak berubah.',
  kapanDipakai: [
    'Menyeragamkan tampilan, misalnya nama kota selalu huruf kecil atau nama pelanggan huruf besar.',
    'Mengambil sebagian teks, misalnya nama depan pelanggan atau bagian sebelum `@` pada email.',
    'Membersihkan data berantakan, misalnya membuang spasi di awal dan akhir atau mengganti spasi dengan tanda hubung.',
  ],
  contoh: [
    {
      judul: 'UPPER, LOWER, dan LENGTH',
      penjelasan:
        '`UPPER` mengubah ke huruf besar, `LOWER` ke huruf kecil, dan `LENGTH` menghitung jumlah karakter (spasi ikut dihitung).',
      sql: 'SELECT nama, UPPER(nama) AS nama_besar, LOWER(kota) AS kota_kecil, LENGTH(nama) AS panjang\nFROM pelanggan;',
    },
    {
      judul: 'SUBSTR dan INSTR: memotong email',
      penjelasan:
        "`INSTR(email, '@')` mencari posisi `@` (dimulai dari 1). `SUBSTR(teks, mulai, panjang)` memotong teks; bila panjang tidak ditulis, diambil sampai akhir. Kita saring email yang `NULL` karena `INSTR` pada `NULL` menghasilkan `NULL`.",
      sql: "SELECT email,\n  SUBSTR(email, 1, INSTR(email, '@') - 1) AS username,\n  SUBSTR(email, INSTR(email, '@') + 1) AS domain\nFROM pelanggan\nWHERE email IS NOT NULL;",
    },
    {
      judul: 'TRIM: membuang spasi di tepi',
      penjelasan:
        '`TRIM` membuang spasi di awal dan akhir, bukan di tengah. Query ini tidak butuh tabel: teksnya ditulis langsung.',
      sql: "SELECT '   Budi   ' AS asli,\n  LENGTH('   Budi   ') AS panjang_asli,\n  LENGTH(TRIM('   Budi   ')) AS panjang_bersih;",
    },
    {
      judul: 'REPLACE untuk membuat "slug"',
      penjelasan:
        '`REPLACE(teks, lama, baru)` mengganti semua kemunculan `lama` dengan `baru`. Fungsi bisa ditumpuk: `REPLACE` mengganti spasi dengan tanda hubung, lalu `LOWER` menjadikannya huruf kecil. Bentuk seperti ini sering dipakai untuk alamat halaman produk.',
      sql: "SELECT nama, LOWER(REPLACE(nama, ' ', '-')) AS slug\nFROM produk;",
    },
    {
      judul: 'Menyambung teks dengan ||',
      penjelasan:
        'Operator `||` menyambung teks. Bila salah satu bagian `NULL`, seluruh hasilnya `NULL`, sehingga pelanggan tanpa email dibuang dengan `WHERE`.',
      sql: "SELECT nama || ' <' || email || '>' AS kontak\nFROM pelanggan\nWHERE email IS NOT NULL;",
    },
  ],
  jebakan: [
    "Menyambung dengan `NULL`. `nama || ' ' || email` menghasilkan `NULL` untuk pelanggan tanpa email. Saring dengan `IS NOT NULL` atau tangani dulu `NULL`-nya.",
    'Posisi teks dimulai dari 1, bukan 0. `SUBSTR(nama, 1, 3)` mengambil tiga huruf pertama; `SUBSTR(nama, 0, 3)` hanya mengambil dua huruf. `INSTR` yang tidak menemukan teks mengembalikan 0.',
    'Menyangka `TRIM` membuang spasi di tengah. `TRIM` hanya membersihkan awal dan akhir; untuk spasi di tengah pakai `REPLACE`.',
  ],
  tips: [
    "Mengambil kata pertama: `SUBSTR(teks, 1, INSTR(teks, ' ') - 1)`. Cari dulu posisi pemisahnya dengan `INSTR`, lalu potong sampai satu karakter sebelumnya.",
    'Dialek: di SQLite penyambung teks adalah `||` (di MySQL `||` berarti OR). `CONCAT(a, b)` ada di MySQL, PostgreSQL, SQL Server, dan SQLite 3.44 ke atas. Pemotong teks bernama `SUBSTR` atau `SUBSTRING` (SQLite menerima keduanya), dan SQL Server memakai `LEN` sebagai ganti `LENGTH`.',
  ],
  latihan: [
    {
      id: 'fungsi-teks-1',
      jenis: 'select',
      soal: 'Tampilkan nama pelanggan dalam huruf besar semua, dan panjang namanya dalam karakter (dua kolom).',
      kunci: 'SELECT UPPER(nama) AS nama_besar, LENGTH(nama) AS panjang FROM pelanggan;',
      cekUrutan: false,
      petunjuk: [
        'Ada dua fungsi yang dibutuhkan, masing-masing membungkus kolom `nama`: satu untuk huruf besar, satu untuk menghitung karakter.',
        '`UPPER(nama)` dan `LENGTH(nama)`, dipisah koma.',
      ],
    },
    {
      id: 'fungsi-teks-2',
      jenis: 'select',
      soal: 'Tampilkan nama setiap produk dalam huruf kecil, dengan semua spasi diganti tanda hubung (satu kolom), misalnya `kaos-polos`.',
      kunci: "SELECT LOWER(REPLACE(nama, ' ', '-')) AS slug FROM produk;",
      cekUrutan: false,
      petunjuk: [
        'Dua langkah: mengganti spasi dan mengubah ke huruf kecil. Fungsi yang satu boleh dibungkus di dalam fungsi yang lain.',
        "`LOWER(REPLACE(nama, ' ', '-'))`",
      ],
    },
    {
      id: 'fungsi-teks-3',
      jenis: 'select',
      soal: 'Tampilkan nama produk dan panjang namanya, hanya untuk produk yang namanya lebih dari 16 karakter (dua kolom).',
      kunci: 'SELECT nama, LENGTH(nama) AS panjang FROM produk WHERE LENGTH(nama) > 16;',
      cekUrutan: false,
      petunjuk: [
        'Fungsi teks boleh dipakai di `WHERE`, bukan hanya di `SELECT`.',
        '`WHERE LENGTH(nama) > 16`, dan tampilkan `nama` serta `LENGTH(nama)`.',
      ],
    },
    {
      id: 'fungsi-teks-4',
      jenis: 'select',
      soal: 'Tampilkan nama pelanggan dan bagian email sebelum tanda `@` (dua kolom), hanya untuk pelanggan yang punya email.',
      kunci:
        "SELECT nama, SUBSTR(email, 1, INSTR(email, '@') - 1) AS username FROM pelanggan WHERE email IS NOT NULL;",
      cekUrutan: false,
      petunjuk: [
        "Cari posisi `@` dengan `INSTR(email, '@')`, lalu potong dari awal sampai satu karakter sebelum posisi itu. Jangan lupa menyaring email yang `NULL`.",
        "`SUBSTR(email, 1, INSTR(email, '@') - 1)` dengan `WHERE email IS NOT NULL`.",
      ],
    },
    {
      id: 'fungsi-teks-5',
      jenis: 'select',
      soal: 'Tampilkan satu kolom berisi nama depan pelanggan (kata sebelum spasi pertama) diikuti kotanya dalam kurung, misalnya `Budi (Jakarta)`.',
      kunci:
        "SELECT SUBSTR(nama, 1, INSTR(nama, ' ') - 1) || ' (' || kota || ')' AS depan_kota FROM pelanggan;",
      cekUrutan: false,
      petunjuk: [
        "Nama depan didapat dengan memotong dari awal sampai satu karakter sebelum spasi pertama, yang posisinya dicari dengan `INSTR(nama, ' ')`. Lalu sambung dengan `||`.",
        "`SUBSTR(nama, 1, INSTR(nama, ' ') - 1) || ' (' || kota || ')'`",
      ],
    },
  ],
};
