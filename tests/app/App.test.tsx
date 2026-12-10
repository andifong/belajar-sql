import { act, render, screen } from '@testing-library/react';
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
  it('menampilkan judul dan tiga menu navigasi', () => {
    window.location.hash = '';
    render(<App />);
    expect(screen.getByText('Belajar SQL')).toBeInTheDocument();
    const nav = screen.getByRole('navigation', { name: 'Navigasi utama' });
    expect(nav).toHaveTextContent('Dashboard');
    expect(nav).toHaveTextContent('Materi');
    expect(nav).toHaveTextContent('Playground');
  });

  it('berpindah halaman saat hash berubah', () => {
    window.location.hash = '';
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Dashboard' })).toBeInTheDocument();

    goTo('#/playground');
    expect(screen.getByRole('heading', { name: 'Playground' })).toBeInTheDocument();

    goTo('#/materi');
    expect(screen.getByRole('heading', { name: 'Materi' })).toBeInTheDocument();
  });
});
