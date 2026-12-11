import type { Lesson } from '../types';

export const having: Lesson = {
  id: 'having',
  level: 'menengah',
  title: 'HAVING',
  apaItu:
    '`HAVING` menyaring kelompok hasil `GROUP BY` berdasarkan nilai agregatnya, misalnya hanya kelompok yang jumlahnya minimal 3. `WHERE` menyaring baris sebelum dikelompokkan, `HAVING` menyaring kelompok sesudah dihitung.',
  kapanDipakai: [
    'Mencari kota yang punya banyak pelanggan, misalnya minimal 3.',
    'Mencari pelanggan yang sering berbelanja, yaitu yang punya lebih dari 2 pesanan.',
    'Mencari produk atau pesanan yang totalnya melewati batas tertentu.',
  ],
  contoh: [
    {
      judul: 'HAVING dengan COUNT',
      penjelasan:
        'Semua pelanggan dikelompokkan per kota dan dihitung, lalu `HAVING` hanya mempertahankan kota yang punya minimal 3 pelanggan. Dari 8 kota tersisa 2.',
      sql: 'SELECT kota, COUNT(*) AS jumlah_pelanggan\nFROM pelanggan\nGROUP BY kota\nHAVING COUNT(*) >= 3;',
    },
    {
      judul: 'WHERE dan HAVING bersama',
      penjelasan:
        '`WHERE status = \'selesai\'` membuang pesanan yang belum selesai sebelum dikelompokkan. Setelah itu `HAVING` menyaring pelanggan yang punya minimal 2 pesanan selesai. Dua saringan ini bekerja di tahap yang berbeda.',
      sql: "SELECT pelanggan_id, COUNT(*) AS pesanan_selesai\nFROM pesanan\nWHERE status = 'selesai'\nGROUP BY pelanggan_id\nHAVING COUNT(*) >= 2;",
    },
    {
      judul: 'HAVING dengan AVG',
      penjelasan:
        '`HAVING` boleh memakai agregat apa saja. Di sini hanya kategori yang rata-rata harga produknya di atas 100.000 yang tampil, lalu diurutkan dengan `ORDER BY` yang selalu paling akhir.',
      sql: 'SELECT kategori_id, COUNT(*) AS jumlah_produk, AVG(harga) AS rata_rata_harga\nFROM produk\nGROUP BY kategori_id\nHAVING AVG(harga) > 100000\nORDER BY rata_rata_harga DESC;',
    },
  ],
  jebakan: [
    'Memakai agregat di `WHERE`, misalnya `WHERE COUNT(*) >= 3`. Ini error, karena saat `WHERE` bekerja belum ada kelompok yang dihitung. Saringan berdasarkan agregat harus di `HAVING`.',
    "Memakai `HAVING` untuk saringan kolom biasa, misalnya `GROUP BY kota HAVING kota = 'Jakarta'`. Hasilnya sama, tetapi semua baris dikelompokkan dulu baru dibuang. Taruh saringan atas kolom biasa di `WHERE`: lebih cepat dan lebih jelas maksudnya.",
    'Salah mengira urutan: `WHERE` mengubah angka agregatnya (hanya baris yang lolos ikut dihitung), sedangkan `HAVING` hanya menghapus kelompok yang sudah dihitung.',
  ],
  tips: [
    'Tanya diri sendiri: apakah syarat ini tentang satu baris (`WHERE`) atau tentang hasil hitungan sekelompok baris (`HAVING`)?',
    'Urutan klausa: `SELECT`, `FROM`, `WHERE`, `GROUP BY`, `HAVING`, `ORDER BY`.',
    'Ulangi ekspresi agregatnya di `HAVING`, misalnya `HAVING SUM(jumlah) >= 3`. Cara paling aman dan jalan di semua database.',
  ],
  latihan: [
    {
      id: 'having-1',
      jenis: 'select',
      soal: 'Dari tabel `pelanggan`, tampilkan kota yang punya minimal 3 pelanggan. Dua kolom: `kota`, lalu jumlah pelanggan.',
      kunci:
        'SELECT kota, COUNT(*) AS jumlah_pelanggan FROM pelanggan GROUP BY kota HAVING COUNT(*) >= 3;',
      cekUrutan: false,
      petunjuk: [
        'Kelompokkan per `kota` dulu. Syarat "minimal 3" berlaku pada hasil hitungan, jadi tempatnya bukan di `WHERE`.',
        'Pola: `GROUP BY kota HAVING COUNT(*) >= 3`.',
      ],
    },
    {
      id: 'having-2',
      jenis: 'select',
      soal: 'Dari tabel `pesanan`, tampilkan `pelanggan_id` yang punya lebih dari 2 pesanan (semua status dihitung). Dua kolom: `pelanggan_id`, lalu jumlah pesanan.',
      kunci:
        'SELECT pelanggan_id, COUNT(*) AS jumlah_pesanan FROM pesanan GROUP BY pelanggan_id HAVING COUNT(*) > 2;',
      cekUrutan: false,
      petunjuk: [
        'Kelompokkan per `pelanggan_id`. "Lebih dari 2" berarti harus benar-benar di atas 2.',
        'Perhatikan tanda: `HAVING COUNT(*) > 2`.',
      ],
    },
    {
      id: 'having-3',
      jenis: 'select',
      soal: 'Dari tabel `produk`, tampilkan `kategori_id` yang rata-rata `harga` produknya di atas 100000, beserta rata-rata harganya (tanpa dibulatkan). Dua kolom: `kategori_id`, lalu rata-rata harga.',
      kunci:
        'SELECT kategori_id, AVG(harga) AS rata_rata_harga FROM produk GROUP BY kategori_id HAVING AVG(harga) > 100000;',
      cekUrutan: false,
      petunjuk: [
        'Kelompokkan menurut `kategori_id`, hitung `AVG(harga)`, lalu saring kelompoknya.',
        'Syarat saringannya ikut memakai agregat: `HAVING AVG(harga) > 100000`.',
      ],
    },
    {
      id: 'having-4',
      jenis: 'select',
      soal: 'Dari tabel `detail_pesanan`, ambil hanya baris dengan `harga_satuan` minimal 50000. Hitung total `jumlah` untuk setiap `produk_id`, lalu tampilkan produk yang totalnya minimal 3. Dua kolom: `produk_id`, lalu total jumlah. Urutkan dari total terbesar; bila sama, urutkan `produk_id` dari kecil ke besar.',
      kunci:
        'SELECT produk_id, SUM(jumlah) AS total_jumlah FROM detail_pesanan WHERE harga_satuan >= 50000 GROUP BY produk_id HAVING SUM(jumlah) >= 3 ORDER BY 2 DESC, 1;',
      cekUrutan: true,
      petunjuk: [
        'Dua saringan di tahap berbeda: syarat `harga_satuan` untuk baris (`WHERE`), syarat total untuk kelompok (`HAVING`).',
        'Urutan: `WHERE harga_satuan >= 50000 GROUP BY produk_id HAVING SUM(jumlah) >= 3 ORDER BY 2 DESC, 1`.',
      ],
    },
    {
      id: 'having-5',
      jenis: 'select',
      soal: 'Dari tabel `detail_pesanan`, hitung nilai total setiap pesanan (jumlah dikali `harga_satuan`, dijumlahkan per `pesanan_id`). Tampilkan pesanan yang nilai totalnya di atas 500000. Dua kolom: `pesanan_id`, lalu nilai total. Urutkan dari nilai terbesar; bila sama, urutkan `pesanan_id` dari kecil ke besar.',
      kunci:
        'SELECT pesanan_id, SUM(jumlah * harga_satuan) AS nilai_total FROM detail_pesanan GROUP BY pesanan_id HAVING SUM(jumlah * harga_satuan) > 500000 ORDER BY 2 DESC, 1;',
      cekUrutan: true,
      petunjuk: [
        'Agregatnya membungkus perhitungan antar kolom: `SUM(jumlah * harga_satuan)`. Syarat yang sama dipakai lagi di `HAVING`.',
        'Pola: `GROUP BY pesanan_id HAVING SUM(jumlah * harga_satuan) > 500000 ORDER BY 2 DESC, 1`.',
      ],
    },
  ],
};
