-- Database contoh: Toko Online
-- Semua nama orang, email, dan data transaksi di sini fiktif.
-- Harga dalam rupiah (bilangan bulat). Tanggal dalam format TEKS 'YYYY-MM-DD' (gaya SQLite).
--
-- Data sengaja berisi beberapa "kasus khusus" untuk latihan:
--   * produk tanpa kategori (kategori_id NULL) dan produk dengan stok NULL
--   * pelanggan tanpa email (email NULL)
--   * kategori tanpa produk, pelanggan tanpa pesanan, produk yang belum pernah terjual

CREATE TABLE kategori (
  id   INTEGER PRIMARY KEY,
  nama TEXT NOT NULL UNIQUE
);

CREATE TABLE produk (
  id          INTEGER PRIMARY KEY,
  nama        TEXT NOT NULL,
  kategori_id INTEGER REFERENCES kategori(id),
  harga       INTEGER NOT NULL CHECK (harga > 0),
  stok        INTEGER,
  ditambahkan TEXT NOT NULL
);

CREATE TABLE pelanggan (
  id             INTEGER PRIMARY KEY,
  nama           TEXT NOT NULL,
  email          TEXT UNIQUE,
  kota           TEXT NOT NULL,
  tanggal_daftar TEXT NOT NULL
);

CREATE TABLE pesanan (
  id           INTEGER PRIMARY KEY,
  pelanggan_id INTEGER NOT NULL REFERENCES pelanggan(id),
  tanggal      TEXT NOT NULL,
  status       TEXT NOT NULL CHECK (status IN ('diproses', 'dikirim', 'selesai', 'dibatalkan'))
);

CREATE TABLE detail_pesanan (
  id           INTEGER PRIMARY KEY,
  pesanan_id   INTEGER NOT NULL REFERENCES pesanan(id),
  produk_id    INTEGER NOT NULL REFERENCES produk(id),
  jumlah       INTEGER NOT NULL CHECK (jumlah > 0),
  harga_satuan INTEGER NOT NULL
);

INSERT INTO kategori (id, nama) VALUES
  (1, 'Elektronik'),
  (2, 'Pakaian'),
  (3, 'Makanan & Minuman'),
  (4, 'Buku'),
  (5, 'Rumah Tangga'),
  (6, 'Olahraga');

INSERT INTO produk (id, nama, kategori_id, harga, stok, ditambahkan) VALUES
  (1,  'Headphone Bluetooth',  1,    350000, 25,   '2024-01-15'),
  (2,  'Power Bank 10000mAh',  1,    200000, 40,   '2024-02-03'),
  (3,  'Mouse Wireless',       1,    125000, 60,   '2024-02-20'),
  (4,  'Keyboard Mekanik',     1,    650000, 15,   '2024-03-11'),
  (5,  'Kabel USB-C',          1,     35000, 150,  '2024-01-05'),
  (6,  'Kaos Polos',           2,     75000, 100,  '2024-01-10'),
  (7,  'Kemeja Batik',         2,    250000, 30,   '2024-04-02'),
  (8,  'Celana Jeans',         2,    300000, 45,   '2024-03-18'),
  (9,  'Jaket Hoodie',         2,    275000, 0,    '2024-05-07'),
  (10, 'Kopi Arabika 250g',    3,     85000, 80,   '2024-01-22'),
  (11, 'Teh Melati',           3,     25000, 120,  '2024-02-14'),
  (12, 'Keripik Singkong',     3,     15000, 200,  '2024-03-01'),
  (13, 'Sambal Botol',         3,     30000, 90,   '2024-04-19'),
  (14, 'Madu Hutan 500ml',     3,    120000, NULL, '2024-06-01'),
  (15, 'Novel Petualangan',    4,     95000, 35,   '2024-02-08'),
  (16, 'Buku Belajar SQL',     4,    150000, 20,   '2024-05-15'),
  (17, 'Kamus Bahasa Inggris', 4,    110000, 25,   '2024-01-30'),
  (18, 'Komik Anak',           4,     45000, 50,   '2024-06-10'),
  (19, 'Panci Set',            5,    400000, 12,   '2024-03-25'),
  (20, 'Sapu Ijuk',            5,     40000, 70,   '2024-02-27'),
  (21, 'Rice Cooker',          5,    550000, 18,   '2024-04-30'),
  (22, 'Botol Minum',          5,     60000, 85,   '2024-05-20'),
  (23, 'Lampu LED 12W',        NULL,  45000, 65,   '2024-06-15'),
  (24, 'Payung Lipat',         NULL,  55000, 40,   '2024-06-20');

INSERT INTO pelanggan (id, nama, email, kota, tanggal_daftar) VALUES
  (1,  'Budi Santoso',    'budi@contoh.test',   'Jakarta',    '2023-11-02'),
  (2,  'Siti Rahayu',     'siti@contoh.test',   'Bandung',    '2023-11-15'),
  (3,  'Agus Wijaya',     NULL,                 'Surabaya',   '2023-12-01'),
  (4,  'Dewi Anggraini',  'dewi@contoh.test',   'Jakarta',    '2023-12-10'),
  (5,  'Rudi Hermawan',   'rudi@contoh.test',   'Medan',      '2024-01-05'),
  (6,  'Rina Kusuma',     'rina@contoh.test',   'Yogyakarta', '2024-01-18'),
  (7,  'Andi Pratama',    NULL,                 'Jakarta',    '2024-01-25'),
  (8,  'Maya Sari',       'maya@contoh.test',   'Bandung',    '2024-02-02'),
  (9,  'Joko Susilo',     'joko@contoh.test',   'Semarang',   '2024-02-14'),
  (10, 'Fitri Handayani', 'fitri@contoh.test',  'Makassar',   '2024-02-28'),
  (11, 'Hendra Gunawan',  'hendra@contoh.test', 'Surabaya',   '2024-03-09'),
  (12, 'Lina Marlina',    NULL,                 'Denpasar',   '2024-03-21'),
  (13, 'Bayu Saputra',    'bayu@contoh.test',   'Jakarta',    '2024-04-03'),
  (14, 'Putri Ayu',       'putri@contoh.test',  'Yogyakarta', '2024-04-17'),
  (15, 'Dimas Nugroho',   'dimas@contoh.test',  'Semarang',   '2024-05-01'),
  (16, 'Nur Aini',        'nur@contoh.test',    'Medan',      '2024-05-12'),
  (17, 'Eko Prasetyo',    NULL,                 'Bandung',    '2024-05-30'),
  (18, 'Wulan Sari',      'wulan@contoh.test',  'Denpasar',   '2024-06-08'),
  (19, 'Taufik Rahman',   'taufik@contoh.test', 'Makassar',   '2024-06-20'),
  (20, 'Indah Permata',   'indah@contoh.test',  'Jakarta',    '2024-07-01');

INSERT INTO pesanan (id, pelanggan_id, tanggal, status) VALUES
  (1,  1,  '2024-01-10', 'selesai'),
  (2,  2,  '2024-01-14', 'selesai'),
  (3,  1,  '2024-01-28', 'selesai'),
  (4,  3,  '2024-02-05', 'selesai'),
  (5,  4,  '2024-02-11', 'dibatalkan'),
  (6,  5,  '2024-02-19', 'selesai'),
  (7,  2,  '2024-02-25', 'selesai'),
  (8,  6,  '2024-03-03', 'selesai'),
  (9,  7,  '2024-03-09', 'selesai'),
  (10, 8,  '2024-03-15', 'dibatalkan'),
  (11, 1,  '2024-03-22', 'selesai'),
  (12, 9,  '2024-03-30', 'selesai'),
  (13, 10, '2024-04-04', 'selesai'),
  (14, 11, '2024-04-12', 'selesai'),
  (15, 3,  '2024-04-18', 'selesai'),
  (16, 12, '2024-04-25', 'selesai'),
  (17, 13, '2024-05-02', 'selesai'),
  (18, 4,  '2024-05-09', 'selesai'),
  (19, 14, '2024-05-16', 'dibatalkan'),
  (20, 6,  '2024-05-23', 'selesai'),
  (21, 15, '2024-06-01', 'selesai'),
  (22, 2,  '2024-06-08', 'selesai'),
  (23, 16, '2024-06-15', 'selesai'),
  (24, 8,  '2024-06-22', 'selesai'),
  (25, 1,  '2024-07-01', 'dikirim'),
  (26, 9,  '2024-07-08', 'dikirim'),
  (27, 11, '2024-07-15', 'dikirim'),
  (28, 13, '2024-07-22', 'diproses'),
  (29, 5,  '2024-08-01', 'diproses'),
  (30, 14, '2024-08-05', 'diproses');

INSERT INTO detail_pesanan (id, pesanan_id, produk_id, jumlah, harga_satuan) VALUES
  (1,  1,  1,  1,  350000),
  (2,  1,  5,  2,  35000),
  (3,  2,  6,  3,  75000),
  (4,  2,  11, 2,  25000),
  (5,  3,  10, 1,  85000),
  (6,  4,  3,  1,  125000),
  (7,  4,  12, 5,  15000),
  (8,  5,  4,  1,  650000),
  (9,  6,  7,  2,  250000),
  (10, 7,  16, 1,  150000),
  (11, 7,  17, 1,  110000),
  (12, 8,  8,  1,  300000),
  (13, 8,  6,  2,  75000),
  (14, 9,  2,  1,  200000),
  (15, 10, 21, 1,  550000),
  (16, 11, 13, 3,  30000),
  (17, 11, 12, 4,  15000),
  (18, 12, 19, 1,  400000),
  (19, 13, 10, 2,  85000),
  (20, 13, 11, 3,  25000),
  (21, 14, 1,  1,  350000),
  (22, 14, 3,  1,  125000),
  (23, 15, 15, 2,  95000),
  (24, 16, 22, 2,  60000),
  (25, 17, 4,  1,  650000),
  (26, 17, 5,  3,  35000),
  (27, 18, 9,  1,  275000),
  (28, 19, 18, 4,  45000),
  (29, 20, 16, 1,  150000),
  (30, 21, 21, 1,  550000),
  (31, 21, 22, 1,  60000),
  (32, 22, 7,  1,  250000),
  (33, 22, 8,  1,  300000),
  (34, 23, 10, 3,  85000),
  (35, 23, 13, 2,  30000),
  (36, 24, 2,  2,  200000),
  (37, 25, 23, 2,  45000),
  (38, 25, 6,  1,  75000),
  (39, 26, 15, 1,  95000),
  (40, 26, 17, 1,  110000),
  (41, 27, 19, 1,  400000),
  (42, 27, 11, 5,  25000),
  (43, 28, 3,  2,  125000),
  (44, 28, 5,  2,  35000),
  (45, 29, 12, 10, 15000),
  (46, 29, 13, 2,  30000),
  (47, 30, 1,  1,  350000),
  (48, 30, 22, 1,  60000),
  (49, 12, 8,  1,  300000),
  (50, 24, 9,  1,  275000);
