import { useSyncExternalStore } from 'react';
import { buatPenyimpanan, KUNCI_PROGRES, type Progres } from '../../lib/progress/store';

function tempatBrowser(): Storage | null {
  try {
    return window.localStorage ?? null;
  } catch {
    // Beberapa browser melempar error saat localStorage diblokir.
    return null;
  }
}

/** Progres belajar di browser ini. Satu untuk seluruh aplikasi. */
export const progres = buatPenyimpanan(tempatBrowser());

// Tab lain mengubah (atau menghapus) progres: ikuti, supaya kedua tab tidak saling menimpa.
window.addEventListener('storage', (e) => {
  if (e.key === KUNCI_PROGRES || e.key === null) progres.muatUlang();
});

export function useProgres(): Progres {
  return useSyncExternalStore(progres.langganan, progres.baca);
}

/** False bila progres akan hilang saat halaman ditutup. */
export function useTersimpan(): boolean {
  return useSyncExternalStore(progres.langganan, progres.tersimpan);
}
