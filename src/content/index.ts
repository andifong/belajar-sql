import { select } from './lessons/select';
import type { Lesson } from './types';

export type { Contoh, Latihan, LatihanPerubahan, LatihanSelect, Lesson, Level } from './types';

/** Semua materi, dalam urutan belajar yang disarankan. Materi baru: tambahkan di posisinya. */
export const MATERI: readonly Lesson[] = [select];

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
