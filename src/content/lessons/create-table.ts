import type { Lesson } from '../types';

export const createTable: Lesson = {
  id: 'create-table',
  level: 'lanjutan',
  title: 'CREATE TABLE',
  apaItu:
    '`CREATE TABLE` membuat tabel baru: Anda menentukan nama tabel, kolom-kolomnya beserta tipe datanya, dan aturan (constraint) yang menjaga isinya tetap rapi, seperti `PRIMARY KEY`, `NOT NULL`, `UNIQUE`, `DEFAULT`, dan `REFERENCES`.',
  kapanDipakai: [
    'Menyiapkan tabel baru untuk fitur baru toko, misalnya `kupon` untuk kode diskon atau `ulasan` untuk penilaian produk.',
    'Menghubungkan tabel baru ke tabel lama lewat foreign key, misalnya alamat milik seorang pelanggan.',
    'Memastikan data buruk ditolak sejak awal: kode kupon tidak boleh kembar, kolom wajib tidak boleh kosong.',
  ],
  contoh: [
    {
      judul: 'Tabel sederhana',
      penjelasan:
        'Setiap kolom ditulis `nama tipe`, dipisah koma. `INTEGER PRIMARY KEY` menjadikan `id` kunci utama yang terisi otomatis. Query kedua hanya untuk melihat bahwa tabelnya sudah ada (belum berisi baris).',
      sql: 'CREATE TABLE kupon (\n  id INTEGER PRIMARY KEY,\n  kode TEXT,\n  potongan INTEGER\n);\nSELECT * FROM kupon;',
    },
    {
      judul: 'NOT NULL, UNIQUE, dan DEFAULT',
      penjelasan:
        '`NOT NULL` melarang kolom kosong, `UNIQUE` melarang nilai kembar, dan `DEFAULT` memberi nilai bila kolom tidak diisi saat `INSERT`. Perhatikan `aktif` yang terisi 1 padahal tidak ditulis di `INSERT`.',
      sql: "CREATE TABLE kupon (\n  id INTEGER PRIMARY KEY,\n  kode TEXT NOT NULL UNIQUE,\n  potongan INTEGER NOT NULL,\n  aktif INTEGER NOT NULL DEFAULT 1\n);\nINSERT INTO kupon (kode, potongan) VALUES ('HEMAT10', 10000);\nSELECT * FROM kupon;",
    },
    {
      judul: 'REFERENCES (foreign key)',
      penjelasan:
        '`REFERENCES pelanggan(id)` menyatakan bahwa `pelanggan_id` harus berisi `id` yang ada di tabel `pelanggan`. Karena foreign key aktif, mengisi `pelanggan_id` 999 akan ditolak. Di sini dipakai pelanggan nomor 1 yang memang ada.',
      sql: "CREATE TABLE alamat (\n  id INTEGER PRIMARY KEY,\n  pelanggan_id INTEGER NOT NULL REFERENCES pelanggan(id),\n  jalan TEXT NOT NULL\n);\nINSERT INTO alamat (pelanggan_id, jalan) VALUES (1, 'Jl. Merdeka No. 10');\nSELECT * FROM alamat;",
    },
    {
      judul: 'Constraint tingkat tabel dan CHECK',
      penjelasan:
        'Constraint yang melibatkan beberapa kolom ditulis di bawah daftar kolom. `UNIQUE (produk_id, pelanggan_id)` berarti satu pelanggan hanya boleh mengulas satu produk satu kali. `CHECK` membatasi nilai: bintang harus 1 sampai 5.',
      sql: 'CREATE TABLE ulasan (\n  id INTEGER PRIMARY KEY,\n  produk_id INTEGER NOT NULL REFERENCES produk(id),\n  pelanggan_id INTEGER NOT NULL REFERENCES pelanggan(id),\n  bintang INTEGER NOT NULL CHECK (bintang BETWEEN 1 AND 5),\n  komentar TEXT,\n  UNIQUE (produk_id, pelanggan_id)\n);\nSELECT * FROM ulasan;',
    },
  ],
  jebakan: [
    "Menganggap tipe seperti di MySQL atau PostgreSQL. SQLite memakai afinitas tipe: `VARCHAR(100)` diperlakukan sebagai `TEXT` dan `INT` sebagai `INTEGER`, jadi panjang `(100)` tidak membatasi apa pun. Checker di sini juga menilai tipe menurut afinitas, jadi `VARCHAR(100)` diterima sebagai `TEXT`. SQLite tidak punya tipe BOOLEAN atau DATE sendiri (afinitasnya NUMERIC), jadi untuk penanda ya/tidak pakai `INTEGER` berisi 0/1 dan untuk tanggal pakai `TEXT` 'YYYY-MM-DD', seperti di database contoh.",
    'Lupa `NOT NULL`. `PRIMARY KEY` pada kolom `INTEGER` otomatis terisi dan tidak kosong, tetapi kolom lain (termasuk kunci utama bertipe `TEXT`) boleh NULL kecuali Anda menulis `NOT NULL`. Hanya `INTEGER PRIMARY KEY` (ditulis persis) yang terisi otomatis; `INT PRIMARY KEY` tidak.',
    'Membuat tabel yang namanya sudah ada, yang menghasilkan error "table ... already exists". Foreign key juga harus merujuk kolom yang kunci utama atau `UNIQUE` di tabel asalnya, seperti `pelanggan(id)`.',
  ],
  tips: [
    'Baca soal sambil mencentang daftar: nama tabel, nama dan tipe tiap kolom, lalu constraint tiap kolom (`PRIMARY KEY`, `NOT NULL`, `UNIQUE`, `DEFAULT`, `REFERENCES`).',
    'Urutan kolom dan penulisan `UNIQUE` (di kolom atau di tingkat tabel) tidak mempengaruhi penilaian. Yang dinilai: nama kolom, tipe, `NOT NULL`, `DEFAULT`, `PRIMARY KEY`, `UNIQUE`, dan foreign key.',
    '`CHECK` dan `AUTOINCREMENT` boleh ditulis kalau soal memintanya, tetapi tidak ikut dinilai. Tetap biasakan menulisnya demi data yang rapi.',
  ],
  latihan: [
    {
      id: 'create-table-1',
      jenis: 'buat',
      tabelTarget: 'kupon',
      soal: 'Buat tabel `kupon` dengan tiga kolom: `id` (INTEGER, kunci utama), `kode` (TEXT), dan `potongan` (INTEGER). Kolom `kode` dan `potongan` boleh kosong.',
      kunci:
        'CREATE TABLE kupon (\n  id INTEGER PRIMARY KEY,\n  kode TEXT,\n  potongan INTEGER\n);',
      petunjuk: [
        'Perintahnya `CREATE TABLE nama_tabel (...)`. Di dalam kurung, tulis kolom satu per satu, dipisah koma.',
        'Pola tiap kolom: `nama tipe`. Kolom kunci utama: `id INTEGER PRIMARY KEY`.',
      ],
    },
    {
      id: 'create-table-2',
      jenis: 'buat',
      tabelTarget: 'kupon',
      soal: 'Buat tabel `kupon` dengan kolom: `id` (INTEGER, kunci utama), `kode` (TEXT, wajib diisi dan tidak boleh kembar), `potongan` (INTEGER, wajib diisi), dan `aktif` (INTEGER, wajib diisi, nilai bawaan 1). Tipe ditulis menurut afinitas SQLite, jadi `VARCHAR(100)` untuk `kode` pun diterima.',
      kunci:
        'CREATE TABLE kupon (\n  id INTEGER PRIMARY KEY,\n  kode TEXT NOT NULL UNIQUE,\n  potongan INTEGER NOT NULL,\n  aktif INTEGER NOT NULL DEFAULT 1\n);',
      petunjuk: [
        'Constraint ditulis setelah tipe kolom, dipisah spasi: wajib diisi (`NOT NULL`), tidak boleh kembar (`UNIQUE`), nilai bawaan (`DEFAULT`).',
        'Pola: `kode TEXT NOT NULL UNIQUE` dan `aktif INTEGER NOT NULL DEFAULT 1`. Lengkapi `potongan`.',
      ],
    },
    {
      id: 'create-table-3',
      jenis: 'buat',
      tabelTarget: 'alamat',
      soal: 'Buat tabel `alamat` dengan kolom: `id` (INTEGER, kunci utama), `pelanggan_id` (INTEGER, wajib diisi, merujuk ke `pelanggan(id)`), `jalan` (TEXT, wajib diisi), `kota` (TEXT, wajib diisi), dan `utama` (INTEGER, wajib diisi, nilai bawaan 0).',
      kunci:
        'CREATE TABLE alamat (\n  id INTEGER PRIMARY KEY,\n  pelanggan_id INTEGER NOT NULL REFERENCES pelanggan(id),\n  jalan TEXT NOT NULL,\n  kota TEXT NOT NULL,\n  utama INTEGER NOT NULL DEFAULT 0\n);',
      petunjuk: [
        'Foreign key ditulis dengan `REFERENCES tabel(kolom)` setelah tipe kolomnya. Boleh juga ditulis di bawah daftar kolom sebagai `FOREIGN KEY (...) REFERENCES ...`.',
        'Pola: `pelanggan_id INTEGER NOT NULL REFERENCES pelanggan(id)`. Tiga kolom lainnya mengikuti pola `NOT NULL` dan `DEFAULT` seperti sebelumnya.',
      ],
    },
    {
      id: 'create-table-4',
      jenis: 'buat',
      tabelTarget: 'wishlist',
      soal: 'Buat tabel `wishlist` dengan kolom: `pelanggan_id` (INTEGER, wajib diisi, merujuk ke `pelanggan(id)`), `produk_id` (INTEGER, wajib diisi, merujuk ke `produk(id)`), dan `ditambahkan` (TEXT, wajib diisi). Kunci utamanya gabungan `pelanggan_id` dan `produk_id`, jadi seorang pelanggan tidak bisa menyimpan produk yang sama dua kali.',
      kunci:
        'CREATE TABLE wishlist (\n  pelanggan_id INTEGER NOT NULL REFERENCES pelanggan(id),\n  produk_id INTEGER NOT NULL REFERENCES produk(id),\n  ditambahkan TEXT NOT NULL,\n  PRIMARY KEY (pelanggan_id, produk_id)\n);',
      petunjuk: [
        'Kunci utama gabungan tidak bisa ditulis di satu kolom. Tulis di bawah daftar kolom: `PRIMARY KEY (kolom1, kolom2)`.',
        'Pola: setelah kolom terakhir (tanpa lupa koma sebelumnya), tambahkan `PRIMARY KEY (pelanggan_id, produk_id)`.',
      ],
    },
    {
      id: 'create-table-5',
      jenis: 'buat',
      tabelTarget: 'ulasan',
      soal: "Buat tabel `ulasan` dengan kolom: `id` (INTEGER, kunci utama), `produk_id` (INTEGER, wajib diisi, merujuk ke `produk(id)`), `pelanggan_id` (INTEGER, wajib diisi, merujuk ke `pelanggan(id)`), `bintang` (INTEGER, wajib diisi), `komentar` (TEXT, boleh kosong), dan `dibuat` (TEXT, wajib diisi, nilai bawaan '2024-01-01'). Pasangan `produk_id` dan `pelanggan_id` tidak boleh kembar (UNIQUE gabungan). Tambahkan juga CHECK agar `bintang` hanya 1 sampai 5; bagian CHECK ini tidak dinilai, tetapi biasakan menulisnya.",
      kunci:
        "CREATE TABLE ulasan (\n  id INTEGER PRIMARY KEY,\n  produk_id INTEGER NOT NULL REFERENCES produk(id),\n  pelanggan_id INTEGER NOT NULL REFERENCES pelanggan(id),\n  bintang INTEGER NOT NULL CHECK (bintang BETWEEN 1 AND 5),\n  komentar TEXT,\n  dibuat TEXT NOT NULL DEFAULT '2024-01-01',\n  UNIQUE (produk_id, pelanggan_id)\n);",
      petunjuk: [
        'Gabungkan semua yang sudah dipakai: dua foreign key, `NOT NULL`, `DEFAULT` teks (di kutip tunggal), `CHECK (...)` di kolom `bintang`, dan satu `UNIQUE` untuk dua kolom.',
        'Pola `UNIQUE` gabungan: di bawah daftar kolom tulis `UNIQUE (produk_id, pelanggan_id)`. Pola CHECK: `bintang INTEGER NOT NULL CHECK (bintang BETWEEN 1 AND 5)`.',
      ],
    },
  ],
};
