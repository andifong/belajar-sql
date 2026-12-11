/**
 * Pencarian teks sederhana (dipakai cheatsheet).
 *
 * Aturannya:
 * - Tidak peka huruf besar-kecil, dan spasi serta garis bawah diabaikan, jadi "groupby",
 *   "group_by", dan "GROUP  BY" sama-sama menemukan GROUP BY.
 * - Query dipecah per kata; setiap kata harus ada di judul, kata kunci, atau isi (urutan bebas).
 * - Hasil diurutkan menurut tempat cocoknya: judul persis > semua kata di judul > kata kunci > isi.
 *   Yang nilainya sama tetap dalam urutan asli.
 */

/** Teks yang bisa dicari dari satu butir. */
export type Dokumen = {
  judul: string;
  kataKunci?: readonly string[];
  isi: readonly string[];
};

/** Huruf kecil, tanpa spasi dan garis bawah. */
export function normalisasi(teks: string): string {
  return teks.toLowerCase().replace(/[\s_]+/g, '');
}

/** Kata-kata query yang sudah dinormalisasi (kosong bila query hanya spasi). */
function pecahKata(query: string): string[] {
  return query
    .split(/\s+/)
    .map(normalisasi)
    .filter((k) => k !== '');
}

const semuaAda = (kata: string[], teks: string) => kata.every((k) => teks.includes(k));

/** Nilai kecocokan satu dokumen: 0 = tidak cocok, makin besar makin relevan. */
function nilai(dok: Dokumen, query: string, kata: string[]): number {
  const judul = normalisasi(dok.judul);
  const kunci = normalisasi((dok.kataKunci ?? []).join(' '));
  const isi = normalisasi(dok.isi.join(' '));
  if (!semuaAda(kata, `${judul} ${kunci} ${isi}`)) return 0;
  if (judul === normalisasi(query)) return 5;
  if (judul.includes(normalisasi(query))) return 4;
  if (semuaAda(kata, judul)) return 3;
  if (semuaAda(kata, `${judul} ${kunci}`)) return 2;
  return 1;
}

/** Butir-butir yang cocok dengan query, yang paling relevan lebih dulu. Query kosong: semua butir. */
export function cari<T>(daftar: readonly T[], query: string, dokumen: (t: T) => Dokumen): T[] {
  const kata = pecahKata(query);
  if (kata.length === 0) return [...daftar];
  return daftar
    .map((t, i) => ({ t, i, n: nilai(dokumen(t), query, kata) }))
    .filter((h) => h.n > 0)
    .sort((a, b) => b.n - a.n || a.i - b.i)
    .map((h) => h.t);
}
