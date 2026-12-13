import { useSyncExternalStore } from 'react';

export type Tema = 'terang' | 'gelap';

/**
 * Pilihan tampilan saja, terpisah dari data progres. Kunci dan aturannya sama dengan skrip kecil di
 * `index.html`, yang memasang tema sebelum halaman pertama kali digambar (supaya tidak berkedip).
 */
export const KUNCI_TEMA = 'belajar-sql:tema';
/** Warna bar status HP, sama dengan --bg di theme.css. */
const WARNA_BAR: Record<Tema, string> = { terang: '#f3f5f7', gelap: '#0d1117' };
const MEDIA_GELAP = '(prefers-color-scheme: dark)';

const pendengar = new Set<() => void>();
/** Pilihan pengguna, atau null selama masih mengikuti pengaturan perangkat. */
let pilihan = bacaPilihan();

function bacaPilihan(): Tema | null {
  try {
    const nilai = localStorage.getItem(KUNCI_TEMA);
    return nilai === 'terang' || nilai === 'gelap' ? nilai : null;
  } catch {
    return null;
  }
}

export function temaAktif(): Tema {
  return pilihan ?? (window.matchMedia?.(MEDIA_GELAP).matches ? 'gelap' : 'terang');
}

function terapkan() {
  const tema = temaAktif();
  document.documentElement.dataset.tema = tema;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', WARNA_BAR[tema]);
  for (const p of pendengar) p();
}

export function pilihTema(tema: Tema) {
  pilihan = tema;
  try {
    localStorage.setItem(KUNCI_TEMA, tema);
  } catch {
    // Tanpa localStorage, pilihan hanya berlaku sampai halaman dimuat ulang.
  }
  terapkan();
}

terapkan();
// Pengaturan perangkat berubah (mis. otomatis gelap di malam hari) atau tab lain mengganti tema.
window.matchMedia?.(MEDIA_GELAP).addEventListener('change', terapkan);
window.addEventListener('storage', (e) => {
  if (e.key !== KUNCI_TEMA && e.key !== null) return;
  pilihan = bacaPilihan();
  terapkan();
});

function langganan(p: () => void) {
  pendengar.add(p);
  return () => void pendengar.delete(p);
}

export function useTema(): Tema {
  return useSyncExternalStore(langganan, temaAktif);
}
