import type { Lesson } from '../types';
import { cte } from '../lessons/cte';
import { subquery } from '../lessons/subquery';
import { union } from '../lessons/union';

/**
 * Materi T21: Subquery, CTE, UNION/UNION ALL.
 * Satu file per materi di `src/content/lessons/`, diimpor dan didaftarkan di sini sesuai urutan belajar.
 * File grup ini dipisah supaya penulis materi bisa bekerja bersamaan tanpa menyunting `index.ts`.
 */
export const materiT21: readonly Lesson[] = [subquery, cte, union];
