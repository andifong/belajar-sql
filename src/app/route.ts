import { useEffect, useState } from 'react';

export type Route =
  | { page: 'dashboard' }
  | { page: 'materi' }
  | { page: 'playground' };

/** Mengubah hash URL (mis. "#/playground") menjadi rute. Hash tak dikenal → dashboard. */
export function parseHash(hash: string): Route {
  const path = hash.replace(/^#\/?/, '').split('/')[0];
  switch (path) {
    case 'materi':
      return { page: 'materi' };
    case 'playground':
      return { page: 'playground' };
    default:
      return { page: 'dashboard' };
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
