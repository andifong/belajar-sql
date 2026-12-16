import { useEffect, useState } from 'react';

export type Route =
  | { page: 'dashboard' }
  /** Daftar materi, atau satu materi bila `id` diisi (mis. "#/materi/select"). */
  | { page: 'materi'; id?: string }
  | { page: 'playground' }
  /** Penjelajah tabel; `tabel` diisi bila hash menunjuk satu tabel (mis. "#/tabel/produk"). */
  | { page: 'tabel'; tabel?: string }
  /** Pindah progres antarperangkat; `kode` diisi bila dibuka dari tautan progres. */
  | { page: 'pindah'; kode?: string };

/** Mengubah hash URL (mis. "#/playground") menjadi rute. Hash tak dikenal → dashboard. */
export function parseHash(hash: string): Route {
  const [path, sub] = hash.replace(/^#\/?/, '').split('/');
  switch (path) {
    case 'materi':
      return sub ? { page: 'materi', id: bacaBagian(sub) } : { page: 'materi' };
    case 'playground':
      return { page: 'playground' };
    case 'tabel':
      return sub ? { page: 'tabel', tabel: bacaBagian(sub) } : { page: 'tabel' };
    case 'pindah':
      return sub ? { page: 'pindah', kode: sub } : { page: 'pindah' };
    default:
      return { page: 'dashboard' };
  }
}

function bacaBagian(teks: string): string {
  try {
    return decodeURIComponent(teks);
  } catch {
    return teks;
  }
}

export function useRoute(): Route {
  const [route, setRoute] = useState(() => parseHash(window.location.hash));
  useEffect(() => {
    const onChange = () => setRoute(parseHash(window.location.hash));
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return route;
}
