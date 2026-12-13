/*
 * Service worker: membuat aplikasi tetap terbuka tanpa internet.
 * VERSI dan BERKAS diisi saat build oleh pwa/plugin.ts. Setiap penerbitan punya versi baru, jadi
 * simpanan lama diganti seluruhnya.
 */
const VERSI = '__VERSI__';
const BERKAS = ['__BERKAS__'];

// Alamat github.io dipakai bersama proyek lain: awalan dan scope menjaga simpanannya tidak tercampur.
const AWALAN = `belajar-sql:${self.registration.scope}:`;
const SIMPANAN = AWALAN + VERSI;
const HALAMAN = new URL('./', self.registration.scope).href;
/** Jaringan lambat: setelah ini, halaman tersimpan yang ditampilkan. */
const BATAS_TUNGGU = 3000;

self.addEventListener('install', (e) => {
  e.waitUntil(
    (async () => {
      const simpanan = await caches.open(SIMPANAN);
      // 'reload': ambil dari server, bukan dari cache browser yang mungkin masih versi lama.
      await simpanan.addAll(
        BERKAS.map((b) => new Request(new URL(b, HALAMAN).href, { cache: 'reload' })),
      );
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    (async () => {
      for (const nama of await caches.keys()) {
        if (nama.startsWith(AWALAN) && nama !== SIMPANAN) await caches.delete(nama);
      }
      await self.clients.claim();
    })(),
  );
});

self.addEventListener('fetch', (e) => {
  const { request } = e;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  e.respondWith(request.mode === 'navigate' ? halaman(request) : berkas(request));
});

/** Halaman: versi terbaru dari jaringan; bila offline atau terlalu lama, versi yang tersimpan. */
async function halaman(request) {
  const tersimpan = await caches.match(HALAMAN, { cacheName: SIMPANAN });
  if (!tersimpan) return fetch(request);
  // 'no-cache': selalu tanya server. Halaman lama dari cache browser bisa menunjuk berkas versi
  // sebelumnya yang simpanannya sudah dihapus, sehingga aplikasi tampil kosong.
  const terbaru = fetch(request.url, { cache: 'no-cache' });
  let jeda;
  const batas = new Promise((_, tolak) => {
    jeda = setTimeout(() => tolak(new Error('lambat')), BATAS_TUNGGU);
  });
  try {
    const jawaban = await Promise.race([terbaru, batas]);
    return jawaban.ok ? jawaban : tersimpan;
  } catch {
    return tersimpan;
  } finally {
    clearTimeout(jeda);
  }
}

/** Berkas lain: nama berkas build berubah bila isinya berubah, jadi simpanan selalu aman dipakai. */
async function berkas(request) {
  return (await caches.match(request, { cacheName: SIMPANAN })) ?? fetch(request);
}
