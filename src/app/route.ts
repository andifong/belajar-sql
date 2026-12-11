import { useEffect, useState } from 'react';

export type Route =
  | { page: 'dashboard' }
  | { page: 'materi' }
  | { page: 'playground' }
  /** Penjelajah tabel; `tabel` diisi bila hash menunjuk satu tabel (mis. "#/tabel/produk"). */
  | { page: 'tabel'; tabel?: string };

/** Mengubah hash URL (mis. "#/playground") menjadi rute. Hash tak dikenal → dashboard. */
export function parseHash(hash: string): Route {
  const [path, sub] = hash.replace(/^#\/?/, '').split('/');
  switch (path) {
    case 'materi':
      return { page: 'materi' };
    case 'playground':
      return { page: 'playground' };
    case 'tabel':
      return sub ? { page: 'tabel', tabel: bacaBagian(sub) } : { page: 'tabel' };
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
