import { operator } from '../lessons/operator';
import { orderBy } from '../lessons/order-by';
import { where } from '../lessons/where';
import type { Lesson } from '../types';

/**
 * Materi T17: WHERE, Operator, ORDER BY.
 * Satu file per materi di `src/content/lessons/`, diimpor dan didaftarkan di sini sesuai urutan belajar.
 * File grup ini dipisah supaya penulis materi bisa bekerja bersamaan tanpa menyunting `index.ts`.
 */
export const materiT17: readonly Lesson[] = [where, operator, orderBy];
