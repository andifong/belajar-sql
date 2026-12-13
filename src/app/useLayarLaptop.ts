import { useSyncExternalStore } from 'react';

/** Lebar layar mulai dari mana sidebar dan cheatsheet tampil di samping (bukan sebagai laci). */
const MEDIA_LAPTOP = '(min-width: 960px)';

function langgananMedia(p: () => void) {
  const mq = window.matchMedia?.(MEDIA_LAPTOP);
  mq?.addEventListener('change', p);
  return () => mq?.removeEventListener('change', p);
}

/** True di laptop, false di HP. Tanpa matchMedia (tes) dianggap laptop. */
export function useLayarLaptop(): boolean {
  return useSyncExternalStore(
    langgananMedia,
    () => window.matchMedia?.(MEDIA_LAPTOP).matches ?? true,
    () => true,
  );
}
