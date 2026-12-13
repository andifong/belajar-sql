import { readFileSync } from 'node:fs';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

let simpanan: Map<string, string>;
let sistemGelap: boolean;
let sistemBerubah: () => void;

beforeEach(() => {
  simpanan = new Map();
  sistemGelap = false;
  vi.resetModules();
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => simpanan.get(k) ?? null,
    setItem: (k: string, v: string) => void simpanan.set(k, v),
  });
  vi.stubGlobal('matchMedia', () => ({
    get matches() {
      return sistemGelap;
    },
    addEventListener: (_: string, p: () => void) => (sistemBerubah = p),
    removeEventListener: () => {},
  }));
  delete document.documentElement.dataset.tema;
});
afterEach(() => vi.unstubAllGlobals());

const terpasang = () => document.documentElement.dataset.tema;

/** Modul dimuat baru di setiap tes, seperti halaman yang baru dibuka. */
async function buka() {
  const { TombolTema } = await import('../../src/app/TombolTema');
  return render(<TombolTema />);
}

describe('Pilihan mode terang/gelap', () => {
  it('awalnya mengikuti perangkat, termasuk saat pengaturannya berubah', async () => {
    sistemGelap = true;
    await buka();
    expect(terpasang()).toBe('gelap');
    expect(screen.getByRole('button', { name: 'Ganti ke mode terang' })).toBeInTheDocument();
    sistemGelap = false;
    act(() => sistemBerubah());
    expect(terpasang()).toBe('terang');
    expect(simpanan.size).toBe(0);
  });

  it('pilihan pengguna disimpan dan menang atas pengaturan perangkat', async () => {
    await buka();
    fireEvent.click(screen.getByRole('button', { name: 'Ganti ke mode gelap' }));
    expect(terpasang()).toBe('gelap');
    expect(simpanan.get('belajar-sql:tema')).toBe('gelap');
    act(() => sistemBerubah());
    expect(terpasang()).toBe('gelap');
    fireEvent.click(screen.getByRole('button', { name: 'Ganti ke mode terang' }));
    expect(terpasang()).toBe('terang');
  });

  it('pilihan dari tab lain diikuti', async () => {
    await buka();
    simpanan.set('belajar-sql:tema', 'gelap');
    act(() => void window.dispatchEvent(new StorageEvent('storage', { key: 'belajar-sql:tema' })));
    expect(terpasang()).toBe('gelap');
  });

  it('tanpa localStorage tombolnya tetap berfungsi', async () => {
    const tolak = () => {
      throw new Error('diblokir');
    };
    vi.stubGlobal('localStorage', { getItem: tolak, setItem: tolak });
    await buka();
    fireEvent.click(screen.getByRole('button', { name: 'Ganti ke mode gelap' }));
    expect(terpasang()).toBe('gelap');
  });

  it.each([
    [null, false, 'terang'],
    [null, true, 'gelap'],
    ['terang', true, 'terang'],
    ['gelap', false, 'gelap'],
    ['rusak', true, 'gelap'],
  ])(
    'skrip index.html dan tema.ts sepakat: tersimpan %s, perangkat gelap %s → %s',
    async (tersimpan, gelap, hasil) => {
      if (tersimpan) simpanan.set('belajar-sql:tema', tersimpan);
      sistemGelap = gelap;
      const skrip = /<script>([\s\S]*?)<\/script>/.exec(readFileSync('index.html', 'utf8'))![1];
      new Function(skrip)();
      expect(terpasang()).toBe(hasil);
      delete document.documentElement.dataset.tema;
      await buka();
      expect(terpasang()).toBe(hasil);
    },
  );
});
