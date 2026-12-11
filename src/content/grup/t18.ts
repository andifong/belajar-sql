import { distinct } from '../lessons/distinct';
import { limitOffset } from '../lessons/limit-offset';
import { nullMateri } from '../lessons/null';
import type { Lesson } from '../types';

/**
 * Materi T18: LIMIT/OFFSET, DISTINCT, NULL.
 * Satu file per materi di `src/content/lessons/`, diimpor dan didaftarkan di sini sesuai urutan belajar.
 * File grup ini dipisah supaya penulis materi bisa bekerja bersamaan tanpa menyunting `index.ts`.
 */
export const materiT18: readonly Lesson[] = [limitOffset, distinct, nullMateri];
