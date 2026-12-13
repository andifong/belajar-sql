import { act, render, screen, within } from '@testing-library/react';
import initSqlJs from 'sql.js';
import { describe, expect, it, vi } from 'vitest';
import { App } from '../../src/app/App';

// Di Node, muat sql.js dengan cara Node (bukan lewat URL .wasm untuk browser).
vi.mock('../../src/lib/db/engine', () => ({ loadEngine: () => initSqlJs() }));

function goTo(hash: string) {
  act(() => {
    window.location.hash = hash;
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  });
}

describe('App', () => {
  it('menampilkan judul dan empat menu navigasi', () => {
    window.location.hash = '';
    render(<App />);
    expect(screen.getByText('Belajar SQL')).toBeInTheDocument();
    const nav = screen.getByRole('navigation', { name: 'Navigasi utama' });
    expect(nav).toHaveTextContent('Dashboard');
    expect(nav).toHaveTextContent('Materi');
    expect(nav).toHaveTextContent('Playground');
    expect(nav).toHaveTextContent('Tabel');
  });

  it('berpindah halaman saat hash berubah', () => {
    window.location.hash = '';
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Dashboard' })).toBeInTheDocument();

    goTo('#/playground');
    expect(screen.getByRole('heading', { name: 'Playground' })).toBeInTheDocument();

    goTo('#/materi');
    expect(screen.getByRole('heading', { name: 'Materi' })).toBeInTheDocument();

    goTo('#/tabel');
    expect(screen.getByRole('heading', { name: 'Tabel', level: 1 })).toBeInTheDocument();
  });

  it('#/tabel/<nama> membuka tabel itu, dan memilih tabel lain mengubah hash', async () => {
    window.location.hash = '#/tabel/pesanan';
    render(<App />);
    expect(await screen.findByRole('heading', { level: 2 }, { timeout: 5000 })).toHaveTextContent(
      'pesanan',
    );
    const daftar = screen.getByRole('navigation', { name: 'Daftar tabel' });
    act(() => {
      within(daftar)
        .getByRole('button', { name: /^produk 24 baris/ })
        .click();
    });
    expect(window.location.hash).toBe('#/tabel/produk');
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('produk');
  });

  it('#/materi menampilkan daftar materi, #/materi/<id> membuka materinya', () => {
    window.location.hash = '#/materi';
    render(<App />);
    expect(screen.queryByText('Segera hadir')).toBeNull();
    // Sidebar juga punya tautan ke setiap materi; yang dicek di sini kartu di isi halaman.
    const tautan = within(screen.getByRole('main')).getByRole('link', { name: /SELECT/ });
    expect(tautan).toHaveAttribute('href', '#/materi/select');

    goTo('#/materi/select');
    expect(screen.getByRole('heading', { level: 1, name: 'SELECT' })).toBeInTheDocument();
    const nav = screen.getByRole('navigation', { name: 'Navigasi utama' });
    expect(within(nav).getByRole('link', { name: 'Materi' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });

  it('id materi yang tidak dikenal menampilkan pesan ramah dan tautan ke daftar', () => {
    window.location.hash = '#/materi/tidak-ada';
    render(<App />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Materi tidak ditemukan');
    expect(screen.getByText('tidak-ada', { selector: 'code' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /daftar materi/i })).toHaveAttribute(
      'href',
      '#/materi',
    );
  });
});
