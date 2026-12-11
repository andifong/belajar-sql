import { useSyncExternalStore } from 'react';

/**
 * "Editor aktif": editor SQL yang terakhir difokus (latihan, contoh, atau playground).
 * Dipakai tombol "Salin ke editor" di cheatsheet. `SqlEditor` mendaftarkan dirinya saat difokus
 * dan melepaskan dirinya saat dibuang (mis. pindah halaman).
 */
export type EditorTerdaftar = {
  /** Label editor, mis. "Editor SQL latihan 2". */
  label: string;
  /** Mengganti seluruh isi editor lalu memfokuskannya (bisa dibatalkan dengan Ctrl+Z). */
  setValue: (value: string) => void;
};

let aktif: EditorTerdaftar | null = null;
const pendengar = new Set<() => void>();

function beriTahu() {
  for (const p of pendengar) p();
}

export function daftarkanEditorAktif(editor: EditorTerdaftar) {
  if (aktif === editor) return;
  aktif = editor;
  beriTahu();
}

/** Melepas editor bila ia yang sedang aktif. */
export function lepaskanEditorAktif(editor: EditorTerdaftar) {
  if (aktif !== editor) return;
  aktif = null;
  beriTahu();
}

export function editorAktif(): EditorTerdaftar | null {
  return aktif;
}

function langganan(p: () => void) {
  pendengar.add(p);
  return () => {
    pendengar.delete(p);
  };
}

/** Editor aktif sebagai state React (komponen ikut dirender ulang bila berganti). */
export function useEditorAktif(): EditorTerdaftar | null {
  return useSyncExternalStore(langganan, editorAktif, editorAktif);
}
