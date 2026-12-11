/**
 * Format data materi. Satu file per materi di `src/content/lessons/`, lalu daftarkan di
 * `src/content/index.ts`. Semua isi divalidasi otomatis oleh `tests/content.test.ts`.
 *
 * Panduan singkat untuk penulis materi:
 * - Teks dalam Bahasa Indonesia yang ramah pemula; kata kunci SQL tetap Inggris dan ditulis KAPITAL.
 * - Teks boleh memakai `backtick` untuk menandai kode (nama tabel, kolom, kata kunci).
 * - Semua query (`contoh[].sql` dan `kunci`) harus berjalan di database contoh bersih
 *   (`src/content/sample-db.sql`).
 */

export type Level = 'dasar' | 'menengah' | 'lanjutan';

/** Contoh query yang bisa dijalankan dan diubah langsung di halaman materi. */
export interface Contoh {
  /** Judul pendek, mis. "Semua kolom". */
  judul: string;
  /** 1–2 kalimat: apa yang dilakukan query ini dan apa yang perlu diperhatikan dari hasilnya. */
  penjelasan: string;
  sql: string;
}

interface LatihanDasar {
  /** Unik di seluruh materi. Konvensi: `<id-materi>-<nomor>`, mis. `select-1`. */
  id: string;
  /** Perintah soal, cukup jelas untuk dikerjakan tanpa melihat kunci (sebut tabel dan kolomnya). */
  soal: string;
  /** Query jawaban. Dipakai checker dan ditampilkan di "Lihat jawaban". */
  kunci: string;
  /** Tepat dua petunjuk, dari yang samar (arah) ke yang lebih jelas (hampir jawaban). */
  petunjuk: [string, string];
}

/** Soal SELECT: hasil query pengguna dibandingkan dengan hasil kunci. */
export interface LatihanSelect extends LatihanDasar {
  jenis: 'select';
  /**
   * `true` bila soal mewajibkan urutan tertentu. Kunci wajib punya ORDER BY yang menghasilkan
   * urutan unik: kolom-kolom ORDER BY harus ikut ditampilkan di hasil dan kombinasi nilainya
   * tidak boleh kembar (tambahkan kolom pemecah seri, mis. `id`, bila perlu).
   */
  cekUrutan: boolean;
}

/**
 * Soal yang mengubah database. `ubah` = INSERT/UPDATE/DELETE (isi `tabelTarget` dibandingkan),
 * `buat` = CREATE TABLE (struktur `tabelTarget` dibandingkan). Lihat catatan T7 di
 * `tasks/todo.md` untuk hal yang tidak dibandingkan checker (CHECK, COLLATE, dll.).
 */
export interface LatihanPerubahan extends LatihanDasar {
  jenis: 'ubah' | 'buat';
  /** Nama tabel yang dinilai. */
  tabelTarget: string;
}

export type Latihan = LatihanSelect | LatihanPerubahan;

export interface Lesson {
  /** Unik, huruf kecil dengan tanda hubung; dipakai di URL `#/materi/<id>`. */
  id: string;
  level: Level;
  /** Judul pendek seperti di daftar materi, mis. "SELECT" atau "GROUP BY". */
  title: string;
  /** Definisi 1–2 kalimat sederhana. */
  apaItu: string;
  /** 1–3 situasi nyata. */
  kapanDipakai: string[];
  /** Minimal satu contoh, diurutkan dari yang paling sederhana. */
  contoh: Contoh[];
  /** 1–3 kesalahan yang sering terjadi. */
  jebakan: string[];
  /** 1–3 tips menjawab soal. */
  tips: string[];
  /** 3–5 latihan. */
  latihan: Latihan[];
}
