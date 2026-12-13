import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Plugin } from 'vite';

/** Mengisi daftar berkas dan versi ke dalam service worker. */
export function isiServiceWorker(sumber: string, berkas: ReadonlyMap<string, string | Uint8Array>) {
  const hash = createHash('sha256').update(sumber);
  const nama = [...berkas.keys()].sort();
  for (const n of nama) hash.update(n).update(berkas.get(n)!);
  // Halaman disimpan dengan alamat folder ('./'), sama seperti alamat yang dibuka pengguna.
  const daftar = nama.map((n) => (n === 'index.html' ? './' : n));
  return sumber
    .replace("'__VERSI__'", JSON.stringify(hash.digest('hex').slice(0, 12)))
    .replace("['__BERKAS__']", JSON.stringify(daftar));
}

/** Menulis `sw.js` ke hasil build, berisi semua berkas yang dibutuhkan untuk berjalan offline. */
export function pwa(): Plugin {
  let folderPublik = '';
  return {
    name: 'belajar-sql-pwa',
    apply: 'build',
    enforce: 'post',
    configResolved(config) {
      folderPublik = config.publicDir;
    },
    generateBundle: {
      // Setelah Vite menambahkan index.html ke hasil build.
      order: 'post',
      handler(_, bundle) {
        const berkas = new Map<string, string | Uint8Array>();
        for (const b of Object.values(bundle)) {
          berkas.set(b.fileName, b.type === 'chunk' ? b.code : b.source);
        }
        for (const e of readdirSync(folderPublik, { recursive: true, withFileTypes: true })) {
          if (!e.isFile()) continue;
          const jalur = join(e.parentPath, e.name);
          const nama = jalur.slice(folderPublik.length + 1).replaceAll('\\', '/');
          berkas.set(nama, readFileSync(jalur));
        }
        if (!berkas.has('index.html')) this.error('index.html tidak ada di hasil build');
        const sumber = readFileSync(new URL('./sw.js', import.meta.url), 'utf8');
        this.emitFile({
          type: 'asset',
          fileName: 'sw.js',
          source: isiServiceWorker(sumber, berkas),
        });
      },
    },
  };
}
