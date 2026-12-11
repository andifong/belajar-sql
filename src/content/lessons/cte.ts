import type { Lesson } from '../types';

export const cte: Lesson = {
  id: 'cte',
  level: 'lanjutan',
  title: 'CTE (WITH)',
  apaItu:
    'CTE (Common Table Expression) adalah tabel sementara yang diberi nama dengan `WITH nama AS (SELECT ...)`, lalu dipakai di query utama di bawahnya seperti tabel biasa. Isinya hanya ada selama query itu berjalan.',
  kapanDipakai: [
    'Memecah query panjang menjadi langkah-langkah bernama, misalnya "total per pesanan" dulu, baru dianalisis.',
    'Memakai hasil hitungan yang sama lebih dari sekali dalam satu query, tanpa menulis ulang subquery-nya.',
    'Menggantikan subquery bertingkat yang sulit dibaca karena berlapis-lapis kurung.',
  ],
  contoh: [
    {
      judul: 'CTE paling sederhana',
      penjelasan:
        '`WITH produk_mahal AS (...)` membuat tabel sementara bernama `produk_mahal`. Query utama di bawahnya membacanya seperti tabel biasa.',
      sql: 'WITH produk_mahal AS (\n  SELECT nama, harga\n  FROM produk\n  WHERE harga >= 300000\n)\nSELECT nama, harga\nFROM produk_mahal\nORDER BY harga DESC;',
    },
    {
      judul: 'CTE dipakai dua kali',
      penjelasan:
        'CTE `total_pesanan` menghitung total tiap pesanan. Ia dipakai di `FROM` sekaligus di subquery rata-rata, tanpa perlu menulis hitungan totalnya dua kali. Hasilnya pesanan di atas rata-rata.',
      sql: 'WITH total_pesanan AS (\n  SELECT pesanan_id, SUM(jumlah * harga_satuan) AS total\n  FROM detail_pesanan\n  GROUP BY pesanan_id\n)\nSELECT pesanan_id, total\nFROM total_pesanan\nWHERE total > (SELECT AVG(total) FROM total_pesanan)\nORDER BY total DESC;',
    },
    {
      judul: 'Beberapa CTE berantai',
      penjelasan:
        'Pisahkan dengan koma, tanpa mengulang kata `WITH`. CTE yang di bawah boleh memakai CTE yang di atasnya: `total_pelanggan` memakai `total_pesanan`. Hasilnya total belanja tiap pelanggan.',
      sql: 'WITH total_pesanan AS (\n  SELECT pesanan_id, SUM(jumlah * harga_satuan) AS total\n  FROM detail_pesanan\n  GROUP BY pesanan_id\n),\ntotal_pelanggan AS (\n  SELECT o.pelanggan_id, SUM(t.total) AS belanja\n  FROM pesanan AS o\n  INNER JOIN total_pesanan AS t ON t.pesanan_id = o.id\n  GROUP BY o.pelanggan_id\n)\nSELECT pl.nama, tp.belanja\nFROM total_pelanggan AS tp\nINNER JOIN pelanggan AS pl ON pl.id = tp.pelanggan_id\nORDER BY tp.belanja DESC;',
    },
    {
      judul: 'Versi subquery bertingkat (pembanding)',
      penjelasan:
        'Hasilnya sama dengan contoh kedua, tetapi hitungan totalnya ditulis dua kali dan dibaca dari dalam ke luar. Bandingkan mana yang lebih mudah dipahami.',
      sql: 'SELECT pesanan_id, total\nFROM (\n  SELECT pesanan_id, SUM(jumlah * harga_satuan) AS total\n  FROM detail_pesanan\n  GROUP BY pesanan_id\n) AS t\nWHERE total > (\n  SELECT AVG(total)\n  FROM (\n    SELECT SUM(jumlah * harga_satuan) AS total\n    FROM detail_pesanan\n    GROUP BY pesanan_id\n  ) AS t2\n)\nORDER BY total DESC;',
    },
  ],
  jebakan: [
    'Menulis `WITH` lagi untuk CTE kedua. Cukup satu `WITH`, lalu CTE-CTE dipisah koma. Tidak boleh ada koma setelah CTE terakhir sebelum `SELECT` utama.',
    'Mengira CTE tersimpan di database. CTE hanya hidup selama satu query; query berikutnya tidak bisa memakainya. Untuk menyimpan, pakai tabel atau view.',
    'Memakai CTE sebelum didefinisikan. Di PostgreSQL dan MySQL, CTE hanya bisa memakai CTE yang ditulis di atasnya. SQLite lebih longgar, tetapi biasakan menulis CTE berurutan dari langkah pertama supaya query tetap terbaca dan bisa dipindah ke database lain.',
  ],
  tips: [
    'Beri nama CTE sesuai isinya (`total_pesanan`, bukan `a` atau `tmp`) supaya query terbaca seperti cerita.',
    'Ubah subquery bertingkat menjadi CTE: tiap lapisan dalam menjadi satu CTE, mulai dari yang paling dalam.',
    'Ada juga CTE rekursif (`WITH RECURSIVE`) untuk membuat deret angka atau menelusuri data bertingkat seperti struktur organisasi. Ini topik lanjutan dan tidak dibutuhkan di latihan ini.',
  ],
  latihan: [
    {
      id: 'cte-1',
      jenis: 'select',
      soal: 'Dengan CTE bernama `produk_mahal` (produk berharga 300000 ke atas), tampilkan `nama` dan `harga` dari CTE itu. Urutkan dari harga tertinggi; bila harga sama, urutkan menurut nama A–Z.',
      kunci:
        'WITH produk_mahal AS (SELECT nama, harga FROM produk WHERE harga >= 300000) SELECT nama, harga FROM produk_mahal ORDER BY harga DESC, nama;',
      cekUrutan: true,
      petunjuk: [
        'Tulis `WITH produk_mahal AS ( ... )` berisi `SELECT` dengan `WHERE harga >= 300000`, lalu `SELECT` dari `produk_mahal` di bawahnya.',
        'Akhiri query utama dengan `ORDER BY harga DESC, nama`.',
      ],
    },
    {
      id: 'cte-2',
      jenis: 'select',
      soal: 'Buat CTE yang menghitung total nilai tiap pesanan (jumlah × harga_satuan, dijumlahkan per `pesanan_id` dari `detail_pesanan`). Tampilkan `pesanan_id` dan total untuk pesanan yang totalnya lebih dari 500000.',
      kunci:
        'WITH total_pesanan AS (SELECT pesanan_id, SUM(jumlah * harga_satuan) AS total FROM detail_pesanan GROUP BY pesanan_id) SELECT pesanan_id, total FROM total_pesanan WHERE total > 500000;',
      cekUrutan: false,
      petunjuk: [
        'Isi CTE: `SUM(...)` dari jumlah × harga_satuan, per `pesanan_id` dengan `GROUP BY`.',
        'Query utama: `SELECT pesanan_id, total FROM total_pesanan WHERE total > 500000`. Karena `total` sudah jadi kolom CTE, tidak perlu `HAVING`.',
      ],
    },
    {
      id: 'cte-3',
      jenis: 'select',
      soal: 'Dengan CTE total nilai per pesanan (seperti latihan sebelumnya), tampilkan `pesanan_id` dan total untuk pesanan yang totalnya di atas rata-rata total semua pesanan.',
      kunci:
        'WITH total_pesanan AS (SELECT pesanan_id, SUM(jumlah * harga_satuan) AS total FROM detail_pesanan GROUP BY pesanan_id) SELECT pesanan_id, total FROM total_pesanan WHERE total > (SELECT AVG(total) FROM total_pesanan);',
      cekUrutan: false,
      petunjuk: [
        'CTE boleh dipakai dua kali: sekali di `FROM`, sekali di subquery untuk menghitung rata-rata.',
        'Pola: `WHERE total > (SELECT AVG(total) FROM total_pesanan)`.',
      ],
    },
    {
      id: 'cte-4',
      jenis: 'select',
      soal: 'Tampilkan tiga pelanggan dengan total belanja terbesar: kolom `nama` dan total belanja, urut dari belanja terbesar. Total belanja = jumlah × harga_satuan seluruh barang di pesanan mereka, tidak termasuk pesanan berstatus `dibatalkan`.',
      kunci:
        "WITH total_pesanan AS (SELECT pesanan_id, SUM(jumlah * harga_satuan) AS total FROM detail_pesanan GROUP BY pesanan_id), belanja AS (SELECT o.pelanggan_id, SUM(t.total) AS belanja FROM pesanan AS o INNER JOIN total_pesanan AS t ON t.pesanan_id = o.id WHERE o.status <> 'dibatalkan' GROUP BY o.pelanggan_id) SELECT pl.nama, b.belanja FROM belanja AS b INNER JOIN pelanggan AS pl ON pl.id = b.pelanggan_id ORDER BY b.belanja DESC LIMIT 3;",
      cekUrutan: true,
      petunjuk: [
        'Dua CTE berantai: pertama total per pesanan, kedua total per pelanggan (gabungkan `pesanan` dengan CTE pertama, saring status, `GROUP BY pelanggan_id`).',
        "Query utama menggabungkan CTE kedua dengan `pelanggan`, lalu `ORDER BY` belanja `DESC` dan `LIMIT 3`. Penyaring status: `WHERE o.status <> 'dibatalkan'`.",
      ],
    },
  ],
};
