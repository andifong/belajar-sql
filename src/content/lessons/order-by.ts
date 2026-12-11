import type { Lesson } from '../types';

export const orderBy: Lesson = {
  id: 'order-by',
  level: 'dasar',
  title: 'ORDER BY',
  apaItu:
    '`ORDER BY` mengurutkan baris hasil berdasarkan satu kolom atau lebih. Tanpa `ORDER BY`, urutan baris tidak dijamin, jadi hasil yang "kelihatannya urut" bisa berubah sewaktu-waktu.',
  kapanDipakai: [
    'Menampilkan produk dari yang termahal ke termurah di halaman katalog.',
    'Menampilkan pesanan terbaru lebih dulu di dashboard admin.',
    'Membuat daftar pelanggan yang rapi: urut kota, lalu urut nama di tiap kota.',
  ],
  contoh: [
    {
      judul: 'Urut naik (ASC)',
      penjelasan:
        '`ORDER BY` ditulis paling akhir, setelah `FROM` dan `WHERE`. Urutan bawaannya naik (`ASC`): angka dari kecil ke besar, teks dari A-Z. Query ini mengurutkan pelanggan menurut nama.',
      sql: 'SELECT nama, kota\nFROM pelanggan\nORDER BY nama;',
    },
    {
      judul: 'Urut turun (DESC)',
      penjelasan:
        'Tambahkan `DESC` untuk urutan terbalik: dari besar ke kecil, atau dari Z-A. Untuk tanggal teks `YYYY-MM-DD`, `DESC` berarti terbaru di atas.',
      sql: 'SELECT id, tanggal, status\nFROM pesanan\nORDER BY tanggal DESC;',
    },
    {
      judul: 'Beberapa kolom',
      penjelasan:
        'Pisahkan dengan koma. Baris diurutkan menurut kolom pertama; hanya bila nilainya sama, kolom kedua dipakai untuk menentukan urutannya. Setiap kolom boleh punya arah sendiri: di sini `kota` Z-A, lalu `nama` A-Z di dalam tiap kota.',
      sql: 'SELECT kota, nama\nFROM pelanggan\nORDER BY kota DESC, nama ASC;',
    },
    {
      judul: 'Urut berdasarkan alias dan hitungan',
      penjelasan:
        '`ORDER BY` boleh memakai alias dari `SELECT` atau langsung sebuah hitungan. Di sini baris `detail_pesanan` dengan subtotal lebih dari 300.000 (11 baris) diurutkan dari subtotal terbesar, dengan `WHERE` ditulis sebelum `ORDER BY`. Kolom `id` menjadi pemecah seri bila subtotal sama.',
      sql: 'SELECT id, jumlah * harga_satuan AS subtotal\nFROM detail_pesanan\nWHERE jumlah * harga_satuan > 300000\nORDER BY subtotal DESC, id;',
    },
  ],
  jebakan: [
    'Mengira hasil sudah urut tanpa `ORDER BY`. Data kadang tampak urut berdasarkan `id`, tetapi itu kebetulan, bukan jaminan. Kalau soal meminta urutan, selalu tulis `ORDER BY`.',
    'Lupa pemecah seri. Bila banyak baris bernilai sama di kolom urut (misalnya dua produk berharga 45.000), urutan di antara mereka tidak pasti. Tambahkan kolom kedua, misalnya `ORDER BY harga DESC, nama`.',
    '`DESC` hanya berlaku untuk kolom di depannya. `ORDER BY kota, tanggal_daftar DESC` mengurutkan `kota` naik dan `tanggal_daftar` turun. Untuk dua-duanya turun, tulis `DESC` dua kali.',
  ],
  tips: [
    'Kata "terbesar", "terbaru", "termahal" biasanya berarti `DESC`. Kata "terkecil", "terlama", "termurah", atau "A-Z" berarti `ASC`.',
    'Kalimat "urut A-Z lalu ..." dan "bila sama, urutkan ..." menunjukkan kolom urut kedua. Kolom urut bisa ditulis sebagai nama, alias, atau nomor posisi kolom di `SELECT` (`ORDER BY 2 DESC`).',
    'Tampilkan kolom yang dipakai untuk mengurutkan, supaya Anda bisa memeriksa urutannya dengan mata. Posisi nilai kosong (NULL) saat diurutkan dibahas di materi NULL.',
  ],
  latihan: [
    {
      id: 'order-by-1',
      jenis: 'select',
      soal: 'Tampilkan `nama` dan `kota` semua pelanggan, diurutkan menurut `nama` dari A-Z.',
      kunci: 'SELECT nama, kota FROM pelanggan ORDER BY nama;',
      cekUrutan: true,
      petunjuk: [
        '`ORDER BY` ditulis di bagian paling akhir query, diikuti nama kolom yang dijadikan dasar urutan.',
        'A-Z adalah urutan naik, yaitu bawaan `ORDER BY`: `ORDER BY nama`.',
      ],
    },
    {
      id: 'order-by-2',
      jenis: 'select',
      soal: 'Tampilkan `id`, `tanggal`, dan `status` semua pesanan, dengan pesanan terbaru (tanggal paling akhir) di baris pertama.',
      kunci: 'SELECT id, tanggal, status FROM pesanan ORDER BY tanggal DESC;',
      cekUrutan: true,
      petunjuk: [
        'Terbaru di atas berarti urutan dari besar ke kecil pada kolom `tanggal`.',
        'Tambahkan kata kunci urutan terbalik setelah nama kolom: `ORDER BY tanggal DESC`.',
      ],
    },
    {
      id: 'order-by-3',
      jenis: 'select',
      soal: 'Tampilkan `nama` dan `harga` semua produk, diurutkan dari harga termahal ke termurah. Bila ada harga yang sama, urutkan menurut `nama` dari A-Z.',
      kunci: 'SELECT nama, harga FROM produk ORDER BY harga DESC, nama;',
      cekUrutan: true,
      petunjuk: [
        'Ada dua kolom urut: `harga` dulu, lalu `nama` sebagai pemecah seri. Pisahkan keduanya dengan koma.',
        '`ORDER BY harga DESC, nama`. `DESC` hanya untuk `harga`; `nama` tetap naik (A-Z).',
      ],
    },
    {
      id: 'order-by-4',
      jenis: 'select',
      soal: 'Tampilkan `kota`, `nama`, dan `tanggal_daftar` semua pelanggan. Urutkan menurut `kota` dari A-Z, dan di dalam kota yang sama, pelanggan yang paling baru mendaftar ada di atas.',
      kunci:
        'SELECT kota, nama, tanggal_daftar FROM pelanggan ORDER BY kota ASC, tanggal_daftar DESC;',
      cekUrutan: true,
      petunjuk: [
        'Dua kolom urut dengan arah berbeda: `kota` naik, `tanggal_daftar` turun. Tiap kolom punya kata arahnya sendiri.',
        '`ORDER BY kota ASC, tanggal_daftar DESC` (`ASC` boleh dihilangkan).',
      ],
    },
    {
      id: 'order-by-5',
      jenis: 'select',
      soal: 'Dari `detail_pesanan`, tampilkan `id` dan subtotal (`jumlah` dikali `harga_satuan`) untuk baris yang subtotalnya lebih dari 200000. Urutkan dari subtotal terbesar; bila sama, urutkan menurut `id` dari kecil ke besar.',
      kunci:
        'SELECT id, jumlah * harga_satuan AS subtotal FROM detail_pesanan WHERE jumlah * harga_satuan > 200000 ORDER BY subtotal DESC, id;',
      cekUrutan: true,
      petunjuk: [
        'Gabungkan tiga hal: hitungan subtotal di `SELECT` (dengan alias), syarat di `WHERE`, dan urutan di `ORDER BY` yang ditulis paling akhir.',
        '`ORDER BY` boleh memakai alias: `ORDER BY subtotal DESC, id`.',
      ],
    },
  ],
};
