import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { isiServiceWorker } from '../pwa/plugin';

const SCOPE = 'https://contoh.test/belajar-sql/';
const sumber = readFileSync('pwa/sw.js', 'utf8');
const berkas = (isi = 'a') =>
  new Map([
    ['index.html', isi],
    ['assets/app-1.js', 'b'],
  ]);

/** Menjalankan sw.js dengan caches dan fetch tiruan. Isi simpanan: alamat → teks. */
function jalankan(
  kode: string,
  fetchTiruan: (...argumen: unknown[]) => Promise<Response>,
  awal: string[] = [],
) {
  const semua = new Map<string, Map<string, string>>(awal.map((n) => [n, new Map()]));
  const caches = {
    open: async (nama: string) => {
      const s = semua.get(nama) ?? new Map<string, string>();
      semua.set(nama, s);
      return {
        addAll: async (daftar: Request[]) => {
          for (const r of daftar) s.set(r.url, `tersimpan ${r.url}`);
        },
      };
    },
    keys: async () => [...semua.keys()],
    delete: async (nama: string) => semua.delete(nama),
    match: async (r: Request | string, { cacheName }: { cacheName: string }) => {
      const isi = semua.get(cacheName)?.get(typeof r === 'string' ? r : r.url);
      return isi === undefined ? undefined : new Response(isi);
    },
  };
  const pendengar: Record<string, (e: unknown) => void> = {};
  const self = {
    registration: { scope: SCOPE },
    addEventListener: (jenis: string, p: (e: unknown) => void) => (pendengar[jenis] = p),
    skipWaiting: vi.fn(),
    clients: { claim: vi.fn() },
  };
  const fetch = vi.fn(fetchTiruan);
  new Function('self', 'caches', 'fetch', kode)(self, caches, fetch);
  return {
    semua,
    fetch,
    siklus: async (jenis: 'install' | 'activate') => {
      let tunggu: unknown;
      pendengar[jenis]({ waitUntil: (p: unknown) => (tunggu = p) });
      await tunggu;
    },
    /** Isi jawaban, atau null bila service worker tidak ikut campur. */
    minta: async (alamat: string, mode = 'cors', method = 'GET') => {
      let jawaban: Promise<Response> | null = null;
      pendengar.fetch({
        request: { url: new URL(alamat, SCOPE).href, mode, method },
        respondWith: (p: Promise<Response>) => (jawaban = p),
      });
      return jawaban && ((await jawaban) as Response).text();
    },
  };
}

const offline = () => Promise.reject(new Error('offline'));
const online = async () => new Response('dari jaringan');

describe('Service worker', () => {
  it('versi berganti bila isi berkas berubah, dan tetap bila sama', () => {
    expect(isiServiceWorker(sumber, berkas())).toBe(isiServiceWorker(sumber, berkas()));
    expect(isiServiceWorker(sumber, berkas())).not.toBe(isiServiceWorker(sumber, berkas('baru')));
    expect(isiServiceWorker(sumber, berkas())).not.toMatch(/'__(VERSI|BERKAS)__'/);
  });

  it('offline: halaman dan berkasnya tetap terbuka dari simpanan', async () => {
    const sw = jalankan(isiServiceWorker(sumber, berkas()), offline);
    await sw.siklus('install');
    expect(await sw.minta('./', 'navigate')).toBe(`tersimpan ${SCOPE}`);
    expect(await sw.minta('./?x=1', 'navigate')).toBe(`tersimpan ${SCOPE}`);
    expect(await sw.minta('assets/app-1.js')).toBe(`tersimpan ${SCOPE}assets/app-1.js`);
  });

  it('online: halaman diambil dari jaringan supaya versi baru langsung terlihat', async () => {
    const sw = jalankan(isiServiceWorker(sumber, berkas()), online);
    await sw.siklus('install');
    expect(await sw.minta('./', 'navigate')).toBe('dari jaringan');
    // Bukan halaman lama dari cache browser.
    expect(sw.fetch).toHaveBeenLastCalledWith(SCOPE, { cache: 'no-cache' });
    expect(await sw.minta('assets/app-1.js')).toContain('tersimpan');
    expect(await sw.minta('assets/app-2.js')).toBe('dari jaringan');
  });

  it('jaringan macet: halaman tersimpan tampil setelah 3 detik', async () => {
    vi.useFakeTimers();
    try {
      const sw = jalankan(isiServiceWorker(sumber, berkas()), () => new Promise(() => {}));
      await sw.siklus('install');
      const jawaban = sw.minta('./', 'navigate');
      await vi.advanceTimersByTimeAsync(3000);
      expect(await jawaban).toBe(`tersimpan ${SCOPE}`);
    } finally {
      vi.useRealTimers();
    }
  });

  it('versi baru menghapus simpanan lamanya sendiri, bukan milik aplikasi lain', async () => {
    const lama = `belajar-sql:${SCOPE}:lama`;
    const sw = jalankan(isiServiceWorker(sumber, berkas()), online, [lama, 'aplikasi-lain']);
    await sw.siklus('install');
    await sw.siklus('activate');
    expect([...sw.semua.keys()]).not.toContain(lama);
    expect([...sw.semua.keys()]).toContain('aplikasi-lain');
    expect(sw.semua.size).toBe(2);
  });

  it('tidak menyentuh alamat di luar aplikasi atau permintaan selain GET', async () => {
    const sw = jalankan(isiServiceWorker(sumber, berkas()), online);
    expect(await sw.minta('https://contoh.test/lain/')).toBeNull();
    expect(await sw.minta('./', 'cors', 'POST')).toBeNull();
  });
});

describe('Manifest', () => {
  const manifest = JSON.parse(readFileSync('public/manifest.webmanifest', 'utf8')) as {
    icons: { src: string; sizes: string; purpose?: string }[];
    [k: string]: unknown;
  };

  it('memenuhi syarat pemasangan, dengan alamat relatif', () => {
    expect(manifest).toMatchObject({ name: 'Belajar SQL', display: 'standalone', start_url: './' });
    expect(manifest.icons.map((i) => i.sizes)).toEqual(
      expect.arrayContaining(['192x192', '512x512']),
    );
    expect(manifest.icons.some((i) => i.purpose === 'maskable')).toBe(true);
  });

  it('semua ikon ada dan ukurannya sesuai', () => {
    for (const { src, sizes } of manifest.icons) {
      const png = readFileSync(`public/${src}`);
      expect(`${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`).toBe(sizes);
    }
    expect(existsSync('public/ikon/apple-180.png')).toBe(true);
  });
});
