import { act, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from '../../src/app/App';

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
