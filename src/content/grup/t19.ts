import { agregat } from '../lessons/agregat';
import { groupBy } from '../lessons/group-by';
import { having } from '../lessons/having';
import { innerJoin } from '../lessons/inner-join';
import type { Lesson } from '../types';

/**
 * Materi T19: Fungsi agregat, GROUP BY, HAVING, INNER JOIN.
 * Satu file per materi di `src/content/lessons/`, diimpor dan didaftarkan di sini sesuai urutan belajar.
 * File grup ini dipisah supaya penulis materi bisa bekerja bersamaan tanpa menyunting `index.ts`.
 */
export const materiT19: readonly Lesson[] = [agregat, groupBy, having, innerJoin];
