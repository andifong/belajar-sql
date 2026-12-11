import type { Lesson } from '../types';
import { createTable } from '../lessons/create-table';
import { insert } from '../lessons/insert';
import { updateDelete } from '../lessons/update-delete';

/**
 * Materi T22: INSERT, UPDATE & DELETE, CREATE TABLE & constraint.
 * Satu file per materi di `src/content/lessons/`, diimpor dan didaftarkan di sini sesuai urutan belajar.
 * File grup ini dipisah supaya penulis materi bisa bekerja bersamaan tanpa menyunting `index.ts`.
 */
export const materiT22: readonly Lesson[] = [insert, updateDelete, createTable];
