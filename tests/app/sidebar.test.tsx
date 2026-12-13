import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import initSqlJs from 'sql.js';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../../src/app/App';
import { MATERI } from '../../src/content';

vi.mock('../../src/lib/db/engine', () => ({ loadEngine: () => initSqlJs() }));

function goTo(hash: string) {
  act(() => {
    window.location.hash = hash;
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  });
}

// Lingkungan tes tidak selalu punya localStorage, jadi dipakai penyimpanan tiruan di memori.
beforeEach(() => {
  const isi = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => isi.get(k) ?? null,
    setItem: (k: string, v: string) => void isi.set(k, v),
  });
  window.location.hash = '';
});
afterEach(() => vi.unstubAllGlobals());

describe('Sidebar di laptop', () => {
  const tombol = () => screen.getByRole('button', { name: 'Sidebar' });

  it('bisa dikecilkan menjadi ikon, dan pilihannya diingat', () => {
    const { unmount } = render(<App />);
    expect(tombol()).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('navigation', { name: 'Pilih materi' })).toBeInTheDocument();

    fireEvent.click(tombol());
    expect(tombol()).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('navigation', { name: 'Pilih materi' })).toBeNull();
    // Nama menu tetap ada untuk pembaca layar walau hanya ikonnya yang terlihat.
    const nav = screen.getByRole('navigation', { name: 'Navigasi utama' });
    expect(within(nav).getByRole('link', { name: 'Playground' })).toBeInTheDocument();

    unmount();
    render(<App />);
    expect(tombol()).toHaveAttribute('aria-expanded', 'false');
  });

  it('Ctrl+B membuka dan mengecilkan sidebar', () => {
    render(<App />);
    fireEvent.keyDown(document.body, { key: 'b', ctrlKey: true });
    expect(tombol()).toHaveAttribute('aria-expanded', 'false');
    fireEvent.keyDown(document.body, { key: 'b', ctrlKey: true });
    expect(tombol()).toHaveAttribute('aria-expanded', 'true');
  });

  it('tetap berjalan bila localStorage tidak tersedia', () => {
    const diblokir = () => {
      throw new Error('diblokir');
    };
    vi.stubGlobal('localStorage', { getItem: diblokir, setItem: diblokir });
    render(<App />);
    fireEvent.click(tombol());
    expect(tombol()).toHaveAttribute('aria-expanded', 'false');
  });

  it('level materi bisa dilipat, dan level materi yang dibuka terbuka otomatis', () => {
    render(<App />);
    const nav = screen.getByRole('navigation', { name: 'Pilih materi' });
    const dasar = within(nav).getByRole('button', { name: /Dasar/ });
    const menengah = within(nav).getByRole('button', { name: /Menengah/ });
    expect(dasar).toHaveAttribute('aria-expanded', 'true');
    expect(menengah).toHaveAttribute('aria-expanded', 'false');

    fireEvent.click(dasar);
    expect(within(nav).queryByRole('link', { name: /SELECT/ })).toBeNull();

    goTo('#/materi/having');
    expect(menengah).toHaveAttribute('aria-expanded', 'true');
    expect(within(nav).getByRole('link', { name: /HAVING/ })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });

  it('pencarian menyaring materi dari semua level', () => {
    render(<App />);
    const nav = screen.getByRole('navigation', { name: 'Pilih materi' });
    const kotak = within(nav).getByRole('searchbox', { name: 'Cari materi' });
    fireEvent.change(kotak, { target: { value: 'left join' } });
    expect(within(nav).getAllByRole('link')[0]).toHaveAttribute('href', '#/materi/left-join');
    expect(within(nav).queryByRole('button', { name: /Dasar/ })).toBeNull();

    fireEvent.change(kotak, { target: { value: 'zzz' } });
    expect(within(nav).getByText(/Tidak ada materi untuk/)).toBeInTheDocument();

    fireEvent.change(kotak, { target: { value: '' } });
    for (const b of within(nav).getAllByRole('button', { expanded: false })) fireEvent.click(b);
    expect(within(nav).getAllByRole('link')).toHaveLength(MATERI.length);
  });

  it('jejak lokasi menunjukkan level dan judul materi', () => {
    window.location.hash = '#/materi/having';
    render(<App />);
    const jejak = screen.getByRole('navigation', { name: 'Jejak lokasi' });
    expect(within(jejak).getByRole('link', { name: 'Materi' })).toHaveAttribute('href', '#/materi');
    expect(jejak).toHaveTextContent('Menengah');
    expect(within(jejak).getByText('HAVING')).toHaveAttribute('aria-current', 'page');
  });
});

describe('Sidebar di HP', () => {
  beforeEach(() => {
    vi.stubGlobal('matchMedia', () => ({
      matches: false,
      addEventListener: () => {},
      removeEventListener: () => {},
    }));
  });

  const tombol = () => screen.getByRole('button', { name: 'Menu', hidden: true });
  const laci = () => screen.queryByRole('dialog', { name: 'Menu' });

  it('menjadi laci: membuka, menahan halaman di belakangnya, dan Escape menutupnya', async () => {
    render(<App />);
    expect(laci()).toBeNull();
    fireEvent.click(tombol());
    expect(laci()).toHaveFocus();
    expect(screen.getByRole('main', { hidden: true }).closest('[inert]')).not.toBeNull();
    expect(document.body.style.overflow).toBe('hidden');

    fireEvent.keyDown(document.body, { key: 'Escape' });
    expect(laci()).toBeNull();
    expect(screen.getByRole('main').closest('[inert]')).toBeNull();
    expect(document.body.style.overflow).toBe('');
    await waitFor(() => expect(tombol()).toHaveFocus());
  });

  it('tertutup oleh tombol tutup, klik latar, dan setelah memilih menu', () => {
    const { container } = render(<App />);
    fireEvent.click(tombol());
    fireEvent.click(screen.getByRole('button', { name: 'Tutup menu' }));
    expect(laci()).toBeNull();

    fireEvent.click(tombol());
    fireEvent.click(container.querySelector('.sidebar-latar')!);
    expect(laci()).toBeNull();

    fireEvent.click(tombol());
    fireEvent.click(within(laci()!).getByRole('link', { name: 'Playground' }));
    expect(laci()).toBeNull();
  });
});

describe('Bar bagian di halaman materi', () => {
  it('melompat ke bagian, dan menampilkan jumlah latihan selesai', () => {
    window.location.hash = '#/materi/select';
    render(<App />);
    const bar = screen.getByRole('navigation', { name: 'Bagian di halaman ini' });
    expect(within(bar).getByRole('button', { name: /Latihan/ })).toHaveTextContent('0/5');
    fireEvent.click(within(bar).getByRole('button', { name: 'Contoh' }));
    expect(screen.getByRole('heading', { level: 2, name: 'Contoh' })).toHaveFocus();
  });
});
