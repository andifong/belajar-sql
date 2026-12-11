import { materiT17 } from './grup/t17';
import { materiT18 } from './grup/t18';
import { materiT19 } from './grup/t19';
import { materiT20 } from './grup/t20';
import { materiT21 } from './grup/t21';
import { materiT22 } from './grup/t22';
import { select } from './lessons/select';
import type { Lesson } from './types';

export type { Contoh, Latihan, LatihanPerubahan, LatihanSelect, Lesson, Level } from './types';

/**
 * Semua materi, dalam urutan belajar yang disarankan (SPEC.md, bagian Materi).
 * Materi baru didaftarkan di file grupnya (`./grup/t17.ts` … `./grup/t22.ts`), bukan di sini.
 */
export const MATERI: readonly Lesson[] = [
  select,
  ...materiT17,
  ...materiT18,
  ...materiT19,
  ...materiT20,
  ...materiT21,
  ...materiT22,
];

export function cariMateri(id: string): Lesson | undefined {
  return MATERI.find((m) => m.id === id);
}

/** Nomor urutan yang disarankan (mulai 1), atau 0 bila id tidak dikenal. */
export function nomorMateri(id: string): number {
  return MATERI.findIndex((m) => m.id === id) + 1;
}

/** Materi sebelum dan sesudah materi ini dalam urutan belajar (untuk tombol navigasi). */
export function materiTetangga(id: string): {
  sebelumnya: Lesson | null;
  berikutnya: Lesson | null;
} {
  const i = MATERI.findIndex((m) => m.id === id);
  if (i === -1) return { sebelumnya: null, berikutnya: null };
  return { sebelumnya: MATERI[i - 1] ?? null, berikutnya: MATERI[i + 1] ?? null };
}
