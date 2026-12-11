import type { Lesson } from '../types';

export const groupBy: Lesson = {
  id: 'group-by',
  level: 'menengah',
  title: 'GROUP BY',
  apaItu:
    '`GROUP BY` mengelompokkan baris yang punya nilai sama pada kolom tertentu, lalu fungsi agregat dihitung untuk tiap kelompok. Hasilnya satu baris per kelompok, bukan satu baris untuk seluruh tabel.',
  kapanDipakai: [
    'Menghitung jumlah pelanggan di setiap kota.',
    'Menghitung jumlah pesanan untuk setiap status, atau total penjualan untuk setiap produk.',
    'Membuat ringkasan dua tingkat, misalnya jumlah pesanan per pelanggan dan per status.',
  ],
  contoh: [
    {
      judul: 'Satu kolom pengelompok',
      penjelasan:
        'Baris `pelanggan` dikelompokkan menurut `kota`, lalu `COUNT(*)` menghitung anggota tiap kelompok. Ada 8 kota, jadi hasilnya 8 baris.',
      sql: 'SELECT kota, COUNT(*) AS jumlah_pelanggan\nFROM pelanggan\nGROUP BY kota;',
    },
    {
      judul: 'WHERE dulu, baru GROUP BY',
      penjelasan:
        '`WHERE` menyaring baris lebih dulu (hanya produk berharga minimal 50.000), baru sisanya dikelompokkan. Produk tanpa kategori (`kategori_id` NULL) menjadi satu kelompok sendiri. Klausa harus ditulis berurutan: `WHERE`, lalu `GROUP BY`.',
      sql: 'SELECT kategori_id, COUNT(*) AS jumlah_produk, ROUND(AVG(harga)) AS rata_rata_harga\nFROM produk\nWHERE harga >= 50000\nGROUP BY kategori_id;',
    },
    {
      judul: 'Beberapa kolom pengelompok',
      penjelasan:
        'Kelompok dibentuk dari kombinasi nilai kedua kolom. Pelanggan 1 punya dua kelompok: pesanan `selesai` dan pesanan `dikirim`.',
      sql: 'SELECT pelanggan_id, status, COUNT(*) AS jumlah_pesanan\nFROM pesanan\nWHERE pelanggan_id IN (1, 2, 13)\nGROUP BY pelanggan_id, status\nORDER BY pelanggan_id, status;',
    },
    {
      judul: 'Jebakan dialek: kolom "bebas" di SQLite',
      penjelasan:
        '`nama` tidak ada di `GROUP BY` dan tidak dibungkus agregat. SQLite tetap menjalankannya dan memunculkan `nama` dari satu baris sembarang di tiap kelompok, padahal tiap kategori punya banyak produk. MySQL (mode ketat) dan PostgreSQL menolak query seperti ini.',
      sql: 'SELECT kategori_id, nama, COUNT(*) AS jumlah_produk\nFROM produk\nGROUP BY kategori_id;',
    },
  ],
  jebakan: [
    'Menaruh kolom di `SELECT` yang tidak ada di `GROUP BY` dan bukan agregat. Di SQLite hasilnya tampak normal tetapi nilainya diambil dari baris sembarang, jadi menyesatkan. Di MySQL (mode ketat) dan PostgreSQL ini error. Biasakan: setiap kolom di `SELECT` harus ada di `GROUP BY` atau berada di dalam fungsi agregat.',
    'Menulis klausa dengan urutan yang salah. Urutan yang benar: `SELECT`, `FROM`, `WHERE`, `GROUP BY`, `ORDER BY`. `WHERE` selalu sebelum `GROUP BY`, karena baris disaring dulu baru dikelompokkan.',
    'Lupa bahwa NULL membentuk kelompoknya sendiri. Produk tanpa kategori muncul sebagai satu baris dengan `kategori_id` kosong.',
  ],
  tips: [
    'Tanyakan "per apa?". Kalimat seperti "jumlah pelanggan per kota" berarti `GROUP BY kota`, dan kolom itu juga ditampilkan di `SELECT`.',
    'Kolom di `GROUP BY` biasanya ikut ditampilkan di `SELECT`, supaya angka hasilnya jelas milik kelompok yang mana.',
    'Bila soal meminta urutan, taruh `ORDER BY` paling akhir. Kolom agregat boleh diurutkan lewat nomor kolom, misalnya `ORDER BY 2 DESC`.',
  ],
  latihan: [
    {
      id: 'group-by-1',
      jenis: 'select',
      soal: 'Hitung jumlah produk untuk setiap `kategori_id` di tabel `produk`. Dua kolom: `kategori_id`, lalu jumlah produk. Produk tanpa kategori ikut tampil sebagai satu baris.',
      kunci: 'SELECT kategori_id, COUNT(*) AS jumlah_produk FROM produk GROUP BY kategori_id;',
      cekUrutan: false,
      petunjuk: [
        'Kelompokkan baris menurut `kategori_id`, lalu hitung anggota tiap kelompok.',
        'Pola: `SELECT kategori_id, COUNT(*) FROM ... GROUP BY ...;`',
      ],
    },
    {
      id: 'group-by-2',
      jenis: 'select',
      soal: 'Hitung jumlah pesanan untuk setiap `status` di tabel `pesanan`. Dua kolom: `status`, lalu jumlah pesanan. Urutkan dari jumlah terbanyak; bila jumlahnya sama, urutkan `status` dari A ke Z.',
      kunci:
        'SELECT status, COUNT(*) AS jumlah_pesanan FROM pesanan GROUP BY status ORDER BY 2 DESC, 1;',
      cekUrutan: true,
      petunjuk: [
        'Kelompokkan menurut `status`. `ORDER BY` ditulis paling akhir, dengan dua pengurut: jumlah (menurun) dan `status`.',
        'Pakai nomor kolom: `ORDER BY 2 DESC, 1` (kolom ke-2 menurun, lalu kolom ke-1).',
      ],
    },
    {
      id: 'group-by-3',
      jenis: 'select',
      soal: 'Dari tabel `detail_pesanan`, hanya untuk baris dengan `harga_satuan` minimal 100000, hitung total `jumlah` yang terjual untuk setiap `produk_id`. Dua kolom: `produk_id`, lalu total jumlah.',
      kunci:
        'SELECT produk_id, SUM(jumlah) AS total_jumlah FROM detail_pesanan WHERE harga_satuan >= 100000 GROUP BY produk_id;',
      cekUrutan: false,
      petunjuk: [
        'Saring baris dengan `WHERE` lebih dulu, baru kelompokkan dengan `GROUP BY produk_id`.',
        'Urutan klausa: `FROM detail_pesanan WHERE harga_satuan >= 100000 GROUP BY produk_id`, dengan `SUM(jumlah)` di `SELECT`.',
      ],
    },
    {
      id: 'group-by-4',
      jenis: 'select',
      soal: 'Dari tabel `pesanan`, ambil pesanan dengan `tanggal` mulai 2024-05-01 (termasuk). Hitung jumlah pesanan untuk setiap kombinasi `pelanggan_id` dan `status`. Tiga kolom: `pelanggan_id`, `status`, jumlah pesanan.',
      kunci:
        "SELECT pelanggan_id, status, COUNT(*) AS jumlah_pesanan FROM pesanan WHERE tanggal >= '2024-05-01' GROUP BY pelanggan_id, status;",
      cekUrutan: false,
      petunjuk: [
        'Tanggal disimpan sebagai teks berformat `YYYY-MM-DD`, jadi bisa dibandingkan dengan `>=`. `GROUP BY` boleh memuat dua kolom.',
        "Pola: `WHERE tanggal >= '2024-05-01' GROUP BY pelanggan_id, status`.",
      ],
    },
    {
      id: 'group-by-5',
      jenis: 'select',
      soal: 'Untuk setiap `kategori_id` di tabel `produk` (abaikan produk tanpa kategori), tampilkan `kategori_id`, harga termurah, harga termahal, dan jumlah produk. Urutkan dari `kategori_id` terkecil.',
      kunci:
        'SELECT kategori_id, MIN(harga) AS termurah, MAX(harga) AS termahal, COUNT(*) AS jumlah_produk FROM produk WHERE kategori_id IS NOT NULL GROUP BY kategori_id ORDER BY kategori_id;',
      cekUrutan: true,
      petunjuk: [
        'Produk tanpa kategori punya `kategori_id` NULL, jadi buang dengan `WHERE kategori_id IS NOT NULL` sebelum `GROUP BY`. Tiga agregat berbeda boleh dipakai bersamaan.',
        'Tiga agregat: `MIN(harga)`, `MAX(harga)`, `COUNT(*)`. Akhiri dengan `ORDER BY kategori_id`.',
      ],
    },
  ],
};
