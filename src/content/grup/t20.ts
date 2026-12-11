import type { Lesson } from '../types';
import { caseWhen } from '../lessons/case';
import { fungsiTanggal } from '../lessons/fungsi-tanggal';
import { fungsiTeks } from '../lessons/fungsi-teks';
import { leftJoin } from '../lessons/left-join';

/**
 * Materi T20: LEFT JOIN, CASE, Fungsi teks, Fungsi tanggal.
 * Satu file per materi di `src/content/lessons/`, diimpor dan didaftarkan di sini sesuai urutan belajar.
 * File grup ini dipisah supaya penulis materi bisa bekerja bersamaan tanpa menyunting `index.ts`.
 */
export const materiT20: readonly Lesson[] = [leftJoin, caseWhen, fungsiTeks, fungsiTanggal];
