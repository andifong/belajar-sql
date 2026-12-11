import type { Dokumen } from '../lib/search';

/**
 * Isi cheatsheet: satu topik per materi di SPEC.md, dalam urutan belajar.
 *
 * - Teks Bahasa Indonesia; kata kunci SQL ditulis KAPITAL. `backtick` menandai kode.
 * - `sintaks` adalah pola umum (boleh memakai nama samaran seperti `tabel`, `kolom`), tidak dijalankan.
 * - Setiap `contoh[].sql` harus berjalan tanpa error di database contoh bersih
 *   (diuji di `tests/cheatsheet.test.ts`). Contoh yang mengubah data diakhiri SELECT supaya
 *   hasilnya langsung terlihat.
 */
export interface TopikCheatsheet {
  /** Unik, huruf kecil dengan tanda hubung. */
  id: string;
  /** Judul pendek, sama dengan judul materinya. */
  judul: string;
  /** Kata lain untuk pencarian (Bahasa Indonesia dan istilah terkait). Tidak ditampilkan. */
  kataKunci: string[];
  /** Satu kalimat: untuk apa perintah ini. */
  ringkas: string;
  /** Pola penulisan singkat. */
  sintaks: string;
  /** 1–2 contoh pada database contoh. */
  contoh: { judul: string; sql: string }[];
  /** Catatan khusus SQLite (dialek yang dipakai app ini), bila perlu. */
  catatan?: string;
}

export const CHEATSHEET: readonly TopikCheatsheet[] = [
  // ----- Dasar -----
  {
    id: 'select',
    judul: 'SELECT',
    kataKunci: ['ambil', 'tampilkan', 'kolom', 'alias', 'AS', 'FROM', 'bintang'],
    ringkas: 'Mengambil kolom tertentu (atau semua kolom dengan `*`) dari sebuah tabel.',
    sintaks: 'SELECT kolom1, kolom2 AS alias\nFROM tabel;',
    contoh: [
      { judul: 'Semua kolom', sql: 'SELECT * FROM kategori;' },
      { judul: 'Kolom tertentu dan alias', sql: 'SELECT nama AS produk, harga\nFROM produk;' },
    ],
  },
  {
    id: 'where',
    judul: 'WHERE',
    kataKunci: ['saring', 'filter', 'syarat', 'kondisi'],
    ringkas: 'Menyaring baris: hanya baris yang memenuhi syarat yang ditampilkan.',
    sintaks: 'SELECT kolom\nFROM tabel\nWHERE syarat;',
    contoh: [
      {
        judul: 'Teks harus sama persis',
        sql: "SELECT nama, kota\nFROM pelanggan\nWHERE kota = 'Bandung';",
      },
      { judul: 'Angka', sql: 'SELECT nama, stok\nFROM produk\nWHERE stok < 20;' },
    ],
    catatan:
      "Teks ditulis dengan kutip tunggal (`'Bandung'`). Kutip ganda dipakai untuk nama kolom/tabel.",
  },
  {
    id: 'operator',
    judul: 'Operator',
    kataKunci: [
      'perbandingan',
      'AND',
      'OR',
      'NOT',
      'IN',
      'BETWEEN',
      'LIKE',
      'pola',
      'wildcard',
      'persen',
      'rentang',
      'dan atau',
    ],
    ringkas: 'Menggabungkan dan membandingkan syarat di WHERE.',
    sintaks:
      "=  <>  <  <=  >  >=\nsyarat1 AND syarat2\nsyarat1 OR syarat2\nNOT syarat\nkolom IN (nilai1, nilai2)\nkolom BETWEEN awal AND akhir\nkolom LIKE 'Ka%'   -- % = teks apa saja, _ = satu huruf",
    contoh: [
      {
        judul: 'AND, OR, dan kurung',
        sql: "SELECT nama, kota, tanggal_daftar\nFROM pelanggan\nWHERE (kota = 'Jakarta' OR kota = 'Bandung')\n  AND tanggal_daftar >= '2024-01-01';",
      },
      {
        judul: 'IN, BETWEEN, LIKE',
        sql: "SELECT nama, harga\nFROM produk\nWHERE kategori_id IN (1, 2)\n  AND harga BETWEEN 100000 AND 300000\n  AND nama LIKE '%a%';",
      },
    ],
    catatan:
      'Di SQLite, LIKE tidak peka huruf besar-kecil untuk huruf A–Z. BETWEEN ikut menyertakan kedua batasnya.',
  },
  {
    id: 'order-by',
    judul: 'ORDER BY',
    kataKunci: ['urutkan', 'urutan', 'sortir', 'ASC', 'DESC', 'naik', 'turun'],
    ringkas: 'Mengurutkan hasil, naik (`ASC`, bawaan) atau turun (`DESC`).',
    sintaks: 'SELECT kolom\nFROM tabel\nORDER BY kolom1 DESC, kolom2 ASC;',
    contoh: [
      {
        judul: 'Termahal dulu',
        sql: 'SELECT nama, harga\nFROM produk\nORDER BY harga DESC;',
      },
      {
        judul: 'Dua kolom urut',
        sql: 'SELECT kota, nama\nFROM pelanggan\nORDER BY kota, nama;',
      },
    ],
    catatan:
      'Di SQLite, NULL dianggap paling kecil: tampil paling atas saat ASC. Tambahkan `NULLS LAST` bila ingin di bawah.',
  },
  {
    id: 'limit-offset',
    judul: 'LIMIT / OFFSET',
    kataKunci: ['batas', 'teratas', 'top', 'halaman', 'paginasi', 'lewati'],
    ringkas: 'Membatasi jumlah baris hasil, dan melewati sejumlah baris di awal.',
    sintaks: 'SELECT kolom\nFROM tabel\nORDER BY kolom\nLIMIT jumlah OFFSET lewati;',
    contoh: [
      {
        judul: '5 produk termahal',
        sql: 'SELECT nama, harga\nFROM produk\nORDER BY harga DESC\nLIMIT 5;',
      },
      {
        judul: 'Halaman kedua (baris 6–10)',
        sql: 'SELECT nama, harga\nFROM produk\nORDER BY harga DESC, id\nLIMIT 5 OFFSET 5;',
      },
    ],
    catatan:
      'Selalu pakai ORDER BY bersama LIMIT; tanpa urutan, baris yang terambil tidak pasti. SQLite tidak mengenal `TOP`.',
  },
  {
    id: 'distinct',
    judul: 'DISTINCT',
    kataKunci: ['unik', 'tanpa duplikat', 'berbeda', 'hapus kembar'],
    ringkas: 'Menghapus baris kembar dari hasil, sehingga tiap nilai muncul sekali.',
    sintaks: 'SELECT DISTINCT kolom1, kolom2\nFROM tabel;',
    contoh: [
      {
        judul: 'Daftar kota pelanggan',
        sql: 'SELECT DISTINCT kota\nFROM pelanggan\nORDER BY kota;',
      },
      {
        judul: 'Menghitung nilai unik',
        sql: 'SELECT COUNT(DISTINCT kota) AS jumlah_kota\nFROM pelanggan;',
      },
    ],
  },
  {
    id: 'null',
    judul: 'NULL',
    kataKunci: [
      'kosong',
      'tidak ada nilai',
      'IS NULL',
      'IS NOT NULL',
      'COALESCE',
      'IFNULL',
      'nilai pengganti',
    ],
    ringkas: 'NULL berarti "tidak ada nilai". Diperiksa dengan `IS NULL`, bukan `= NULL`.',
    sintaks: 'WHERE kolom IS NULL\nWHERE kolom IS NOT NULL\nCOALESCE(kolom, pengganti)',
    contoh: [
      {
        judul: 'Pelanggan tanpa email',
        sql: 'SELECT nama, email\nFROM pelanggan\nWHERE email IS NULL;',
      },
      {
        judul: 'Ganti NULL dengan nilai lain',
        sql: 'SELECT nama, COALESCE(stok, 0) AS stok\nFROM produk\nWHERE kategori_id IS NULL OR stok IS NULL;',
      },
    ],
    catatan: '`kolom = NULL` tidak pernah benar. SQLite juga punya `IFNULL(kolom, pengganti)`.',
  },

  // ----- Menengah -----
  {
    id: 'agregat',
    judul: 'Fungsi agregat',
    kataKunci: [
      'COUNT',
      'SUM',
      'AVG',
      'MIN',
      'MAX',
      'hitung',
      'jumlah',
      'total',
      'rata-rata',
      'terbesar',
      'terkecil',
    ],
    ringkas:
      'Meringkas banyak baris menjadi satu nilai: jumlah, total, rata-rata, terkecil, terbesar.',
    sintaks: 'SELECT COUNT(*), SUM(kolom), AVG(kolom),\n       MIN(kolom), MAX(kolom)\nFROM tabel;',
    contoh: [
      {
        judul: 'Ringkasan harga produk',
        sql: 'SELECT COUNT(*) AS jumlah, MIN(harga) AS termurah,\n       MAX(harga) AS termahal, AVG(harga) AS rata_rata\nFROM produk;',
      },
      {
        judul: 'COUNT(*) dan COUNT(kolom)',
        sql: 'SELECT COUNT(*) AS semua, COUNT(email) AS punya_email\nFROM pelanggan;',
      },
    ],
    catatan:
      '`COUNT(kolom)` tidak menghitung NULL, `COUNT(*)` menghitung semua baris. Untuk hitungan per kelompok, pakai GROUP BY.',
  },
  {
    id: 'group-by',
    judul: 'GROUP BY',
    kataKunci: ['kelompok', 'kelompokkan', 'per', 'grup'],
    ringkas: 'Mengelompokkan baris yang nilainya sama supaya fungsi agregat dihitung per kelompok.',
    sintaks: 'SELECT kolom, COUNT(*)\nFROM tabel\nGROUP BY kolom;',
    contoh: [
      {
        judul: 'Jumlah pelanggan per kota',
        sql: 'SELECT kota, COUNT(*) AS jumlah\nFROM pelanggan\nGROUP BY kota\nORDER BY jumlah DESC, kota;',
      },
      {
        judul: 'Rata-rata harga per kategori',
        sql: 'SELECT kategori_id, AVG(harga) AS rata_rata\nFROM produk\nGROUP BY kategori_id;',
      },
    ],
    catatan:
      'Kolom di SELECT yang bukan agregat sebaiknya ada di GROUP BY. SQLite tidak menolaknya, tetapi nilainya diambil dari baris sembarang.',
  },
  {
    id: 'having',
    judul: 'HAVING',
    kataKunci: ['GROUP BY', 'saring kelompok', 'filter agregat', 'syarat kelompok'],
    ringkas:
      'Menyaring kelompok hasil GROUP BY berdasarkan nilai agregat (WHERE menyaring baris sebelum dikelompokkan).',
    sintaks: 'SELECT kolom, COUNT(*)\nFROM tabel\nGROUP BY kolom\nHAVING COUNT(*) > 1;',
    contoh: [
      {
        judul: 'Kota dengan lebih dari 2 pelanggan',
        sql: 'SELECT kota, COUNT(*) AS jumlah\nFROM pelanggan\nGROUP BY kota\nHAVING COUNT(*) > 2;',
      },
      {
        judul: 'WHERE dan HAVING sekaligus',
        sql: "SELECT pelanggan_id, COUNT(*) AS jumlah_pesanan\nFROM pesanan\nWHERE status = 'selesai'\nGROUP BY pelanggan_id\nHAVING COUNT(*) >= 2;",
      },
    ],
  },
  {
    id: 'inner-join',
    judul: 'INNER JOIN',
    kataKunci: ['JOIN', 'gabung', 'gabung tabel', 'relasi', 'ON', 'pasangan'],
    ringkas: 'Menggabungkan dua tabel; hanya baris yang punya pasangan di kedua tabel yang tampil.',
    sintaks: 'SELECT a.kolom, b.kolom\nFROM tabel_a a\nINNER JOIN tabel_b b ON b.id = a.b_id;',
    contoh: [
      {
        judul: 'Produk beserta nama kategorinya',
        sql: 'SELECT p.nama, k.nama AS kategori\nFROM produk p\nINNER JOIN kategori k ON k.id = p.kategori_id;',
      },
      {
        judul: 'Pesanan beserta nama pelanggan',
        sql: 'SELECT ps.id, ps.tanggal, pl.nama\nFROM pesanan ps\nJOIN pelanggan pl ON pl.id = ps.pelanggan_id;',
      },
    ],
    catatan: '`JOIN` saja sama dengan `INNER JOIN`. Produk tanpa kategori tidak ikut tampil.',
  },
  {
    id: 'left-join',
    judul: 'LEFT JOIN',
    kataKunci: ['JOIN', 'gabung', 'gabung tabel', 'tanpa pasangan', 'LEFT OUTER JOIN', 'relasi'],
    ringkas:
      'Seperti INNER JOIN, tetapi semua baris tabel kiri tetap tampil; kolom tabel kanan berisi NULL bila tidak ada pasangan.',
    sintaks: 'SELECT a.kolom, b.kolom\nFROM tabel_a a\nLEFT JOIN tabel_b b ON b.a_id = a.id;',
    contoh: [
      {
        judul: 'Semua kategori dan jumlah produknya',
        sql: 'SELECT k.nama, COUNT(p.id) AS jumlah_produk\nFROM kategori k\nLEFT JOIN produk p ON p.kategori_id = k.id\nGROUP BY k.id, k.nama;',
      },
      {
        judul: 'Pelanggan yang belum pernah memesan',
        sql: 'SELECT pl.nama\nFROM pelanggan pl\nLEFT JOIN pesanan ps ON ps.pelanggan_id = pl.id\nWHERE ps.id IS NULL;',
      },
    ],
    catatan:
      'Syarat untuk tabel kanan sebaiknya ditaruh di ON, bukan WHERE; di WHERE, baris tanpa pasangan ikut terbuang, kecuali `IS NULL` untuk mencari baris tanpa pasangan.',
  },
  {
    id: 'case',
    judul: 'CASE',
    kataKunci: ['jika', 'kalau', 'if', 'kondisi', 'WHEN', 'THEN', 'ELSE', 'END', 'kategori nilai'],
    ringkas: 'Memberi nilai berbeda sesuai syarat, seperti "jika … maka …" di dalam query.',
    sintaks: 'CASE\n  WHEN syarat1 THEN hasil1\n  WHEN syarat2 THEN hasil2\n  ELSE hasil_lain\nEND',
    contoh: [
      {
        judul: 'Kelas harga',
        sql: "SELECT nama, harga,\n  CASE\n    WHEN harga >= 300000 THEN 'mahal'\n    WHEN harga >= 100000 THEN 'sedang'\n    ELSE 'murah'\n  END AS kelas_harga\nFROM produk;",
      },
      {
        judul: 'Menghitung dengan syarat',
        sql: "SELECT COUNT(*) AS semua,\n  SUM(CASE WHEN status = 'dibatalkan' THEN 1 ELSE 0 END) AS batal\nFROM pesanan;",
      },
    ],
    catatan: 'Syarat dicek dari atas; yang pertama benar yang dipakai. Tanpa ELSE, hasilnya NULL.',
  },
  {
    id: 'fungsi-teks',
    judul: 'Fungsi teks',
    kataKunci: [
      'string',
      'UPPER',
      'LOWER',
      'LENGTH',
      'SUBSTR',
      'TRIM',
      'REPLACE',
      'INSTR',
      'gabung teks',
      'huruf besar',
      'huruf kecil',
      'panjang',
      'potong',
      'concat',
    ],
    ringkas: 'Mengolah teks: ubah huruf, potong, ganti, hitung panjang, dan gabungkan.',
    sintaks:
      "UPPER(teks)  LOWER(teks)  LENGTH(teks)\nSUBSTR(teks, mulai, panjang)\nTRIM(teks)  REPLACE(teks, 'lama', 'baru')\nteks1 || ' ' || teks2",
    contoh: [
      {
        judul: 'Ubah dan potong',
        sql: 'SELECT nama, UPPER(nama) AS besar, LENGTH(nama) AS panjang,\n       SUBSTR(nama, 1, 4) AS awal\nFROM pelanggan;',
      },
      {
        judul: 'Gabungkan teks',
        sql: "SELECT nama || ' (' || kota || ')' AS pelanggan\nFROM pelanggan;",
      },
    ],
    catatan: 'SQLite memakai `||` untuk menggabung teks. `SUBSTR` mulai dari posisi 1, bukan 0.',
  },
  {
    id: 'fungsi-tanggal',
    judul: 'Fungsi tanggal',
    kataKunci: [
      'date',
      'waktu',
      'bulan',
      'tahun',
      'hari',
      'strftime',
      'julianday',
      'selisih hari',
      'now',
      'sekarang',
    ],
    ringkas:
      'Mengambil bagian tanggal (tahun, bulan), menggeser tanggal, dan menghitung selisih hari.',
    sintaks:
      "strftime('%Y', tanggal)      -- tahun\nstrftime('%m', tanggal)      -- bulan (01–12)\nDATE(tanggal, '+7 days')\nJULIANDAY(akhir) - JULIANDAY(awal)\nDATE('now')",
    contoh: [
      {
        judul: 'Jumlah pesanan per bulan',
        sql: "SELECT strftime('%Y-%m', tanggal) AS bulan, COUNT(*) AS jumlah\nFROM pesanan\nGROUP BY bulan\nORDER BY bulan;",
      },
      {
        judul: 'Geser tanggal dan hitung selisih',
        sql: "SELECT id, tanggal,\n  DATE(tanggal, '+7 days') AS batas_kirim,\n  JULIANDAY('2024-12-31') - JULIANDAY(tanggal) AS hari_ke_akhir_tahun\nFROM pesanan;",
      },
    ],
    catatan:
      "SQLite tidak punya tipe DATE: tanggal disimpan sebagai teks 'YYYY-MM-DD'. Tidak ada YEAR()/MONTH(); pakai strftime. Hasil strftime berupa teks ('03', bukan 3).",
  },

  // ----- Lanjutan -----
  {
    id: 'subquery',
    judul: 'Subquery',
    kataKunci: ['query di dalam query', 'sub query', 'bersarang', 'IN', 'EXISTS', 'kurung'],
    ringkas: 'Query di dalam query lain, ditulis dalam tanda kurung.',
    sintaks:
      'SELECT kolom FROM tabel\nWHERE kolom > (SELECT AVG(kolom) FROM tabel);\n\nWHERE kolom IN (SELECT kolom FROM tabel_lain)',
    contoh: [
      {
        judul: 'Lebih mahal dari rata-rata',
        sql: 'SELECT nama, harga\nFROM produk\nWHERE harga > (SELECT AVG(harga) FROM produk);',
      },
      {
        judul: 'Pelanggan yang pernah membatalkan pesanan',
        sql: "SELECT nama\nFROM pelanggan\nWHERE id IN (\n  SELECT pelanggan_id FROM pesanan WHERE status = 'dibatalkan'\n);",
      },
    ],
    catatan: 'Subquery yang dibandingkan dengan `=` atau `>` harus menghasilkan satu nilai saja.',
  },
  {
    id: 'cte',
    judul: 'CTE (WITH)',
    kataKunci: [
      'WITH',
      'common table expression',
      'tabel sementara',
      'langkah',
      'subquery bernama',
    ],
    ringkas: 'Memberi nama pada sebuah subquery di awal, supaya query panjang lebih mudah dibaca.',
    sintaks: 'WITH nama_cte AS (\n  SELECT …\n)\nSELECT kolom\nFROM nama_cte;',
    contoh: [
      {
        judul: 'Total per pesanan',
        sql: 'WITH total_pesanan AS (\n  SELECT pesanan_id, SUM(jumlah * harga_satuan) AS total\n  FROM detail_pesanan\n  GROUP BY pesanan_id\n)\nSELECT pesanan_id, total\nFROM total_pesanan\nWHERE total > 500000\nORDER BY total DESC;',
      },
    ],
    catatan: 'Beberapa CTE dipisah koma: `WITH a AS (…), b AS (…) SELECT …`.',
  },
  {
    id: 'union',
    judul: 'UNION / UNION ALL',
    kataKunci: ['gabung hasil', 'tumpuk', 'satukan', 'baris dari dua query', 'UNION ALL'],
    ringkas:
      'Menumpuk hasil dua query menjadi satu. `UNION` membuang baris kembar, `UNION ALL` tidak.',
    sintaks: 'SELECT kolom1, kolom2 FROM tabel_a\nUNION\nSELECT kolom1, kolom2 FROM tabel_b;',
    contoh: [
      {
        judul: 'Daftar nama dari dua tabel',
        sql: "SELECT nama, 'pelanggan' AS jenis FROM pelanggan WHERE kota = 'Medan'\nUNION ALL\nSELECT nama, 'produk' FROM produk WHERE harga > 500000;",
      },
      {
        judul: 'UNION membuang yang kembar',
        sql: "SELECT kota FROM pelanggan WHERE kota LIKE 'B%'\nUNION\nSELECT kota FROM pelanggan WHERE kota LIKE '%a';",
      },
    ],
    catatan: 'Jumlah kolom kedua query harus sama. ORDER BY hanya boleh sekali, di paling akhir.',
  },
  {
    id: 'insert',
    judul: 'INSERT',
    kataKunci: ['tambah', 'tambah data', 'baris baru', 'masukkan', 'INTO', 'VALUES'],
    ringkas: 'Menambah baris baru ke tabel.',
    sintaks: 'INSERT INTO tabel (kolom1, kolom2)\nVALUES (nilai1, nilai2);',
    contoh: [
      {
        judul: 'Satu baris',
        sql: "INSERT INTO kategori (nama)\nVALUES ('Mainan');\n\nSELECT * FROM kategori;",
      },
      {
        judul: 'Beberapa baris sekaligus',
        sql: "INSERT INTO pelanggan (nama, email, kota, tanggal_daftar)\nVALUES ('Sari Dewi', 'sari@contoh.test', 'Bogor', '2024-08-01'),\n       ('Tono Wibowo', NULL, 'Malang', '2024-08-03');\n\nSELECT * FROM pelanggan WHERE id > 20;",
      },
    ],
    catatan:
      'Kolom `id INTEGER PRIMARY KEY` boleh dilewati: SQLite mengisinya otomatis dengan nomor berikutnya.',
  },
  {
    id: 'update-delete',
    judul: 'UPDATE & DELETE',
    kataKunci: ['ubah', 'ubah data', 'perbarui', 'hapus', 'hapus data', 'SET', 'edit'],
    ringkas:
      'UPDATE mengubah isi baris, DELETE menghapus baris. Keduanya hampir selalu butuh WHERE.',
    sintaks:
      'UPDATE tabel\nSET kolom1 = nilai1, kolom2 = nilai2\nWHERE syarat;\n\nDELETE FROM tabel\nWHERE syarat;',
    contoh: [
      {
        judul: 'Tambah stok',
        sql: 'UPDATE produk\nSET stok = stok + 10\nWHERE id = 9;\n\nSELECT nama, stok FROM produk WHERE id = 9;',
      },
      {
        judul: 'Hapus kategori tanpa produk',
        sql: "DELETE FROM kategori\nWHERE nama = 'Olahraga';\n\nSELECT * FROM kategori;",
      },
    ],
    catatan:
      'Tanpa WHERE, SEMUA baris ikut berubah atau terhapus. Cek dulu dengan SELECT memakai WHERE yang sama.',
  },
  {
    id: 'create-table',
    judul: 'CREATE TABLE & constraint',
    kataKunci: [
      'buat tabel',
      'tabel baru',
      'PRIMARY KEY',
      'FOREIGN KEY',
      'REFERENCES',
      'NOT NULL',
      'UNIQUE',
      'CHECK',
      'DEFAULT',
      'tipe data',
      'kunci',
    ],
    ringkas: 'Membuat tabel baru beserta kolom, tipe, dan aturan (constraint) isinya.',
    sintaks:
      'CREATE TABLE nama_tabel (\n  id    INTEGER PRIMARY KEY,\n  kolom TEXT NOT NULL UNIQUE,\n  angka INTEGER CHECK (angka > 0) DEFAULT 1,\n  ref_id INTEGER REFERENCES tabel_lain(id)\n);',
    contoh: [
      {
        judul: 'Tabel ulasan produk',
        sql: 'CREATE TABLE ulasan (\n  id        INTEGER PRIMARY KEY,\n  produk_id INTEGER NOT NULL REFERENCES produk(id),\n  nilai     INTEGER NOT NULL CHECK (nilai BETWEEN 1 AND 5),\n  komentar  TEXT,\n  dibuat    TEXT DEFAULT CURRENT_DATE\n);\n\nPRAGMA table_info(ulasan);',
      },
    ],
    catatan:
      'Tipe yang umum di SQLite: INTEGER, REAL, TEXT, BLOB. Lihat struktur tabel dengan `PRAGMA table_info(nama_tabel);`.',
  },
];

/** Teks yang dicari untuk satu topik (dipakai `cari` di `src/lib/search.ts`). */
export function dokumenTopik(t: TopikCheatsheet): Dokumen {
  return {
    judul: t.judul,
    kataKunci: t.kataKunci,
    isi: [t.ringkas, t.sintaks, ...t.contoh.flatMap((c) => [c.judul, c.sql]), t.catatan ?? ''],
  };
}
