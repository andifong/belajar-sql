import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../../src/app/App';
import { select } from '../../src/content/lessons/select';
import { NotifikasiLencana } from '../../src/features/dashboard/NotifikasiLencana';
import { progres } from '../../src/features/dashboard/progres';

describe('Lencana di dashboard', () => {
  it('semua tampil: yang belum didapat menunjukkan syarat dan kemajuannya', () => {
    window.location.hash = '';
    select.latihan.slice(0, 3).forEach((l) => progres.tandaiBenar(l.id));
    progres.tandaiPlayground();
    render(<App />);
    const bagian = within(screen.getByRole('region', { name: 'Lencana' }));
    expect(bagian.getAllByRole('listitem')).toHaveLength(6);
    expect(bagian.getByText('1 dari 6 didapat')).toBeInTheDocument();
    const baris = (nama: string) => bagian.getByText(nama).closest('li');
    expect(baris('Penjelajah')).toHaveTextContent(/Didapat$/);
    expect(baris('Tanpa Petunjuk')).toHaveTextContent(/tanpa membuka petunjuk3 dari 5$/);
    expect(baris('Level Dasar')).toHaveTextContent(/0 dari 7$/);
    expect(baris('JOIN Pertama')).toHaveTextContent(/Belum didapat$/);
  });
});

describe('Pemberitahuan lencana', () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());
  const status = () => screen.getByRole('status');

  it('muncul satu kali per lencana, lalu hilang sendiri', () => {
    render(<NotifikasiLencana />);
    expect(status()).toBeEmptyDOMElement();
    act(() => progres.tandaiPlayground());
    expect(status()).toHaveTextContent('Lencana baru: Penjelajah');
    act(() => void vi.advanceTimersByTime(8000));
    expect(status()).toBeEmptyDOMElement();

    // Progres lain berubah, atau playground dipakai lagi: tidak diumumkan ulang.
    act(() => {
      progres.tandaiPlayground();
      progres.tandaiDibuka('select');
    });
    expect(status()).toBeEmptyDOMElement();
  });

  it('lencana lama tidak diumumkan lagi setelah halaman dimuat ulang', () => {
    progres.tandaiPlayground();
    render(<NotifikasiLencana />);
    act(() => progres.tandaiDibuka('select'));
    expect(status()).toBeEmptyDOMElement();
  });

  it('beberapa lencana yang datang berdekatan tampil bersama', () => {
    render(<NotifikasiLencana />);
    act(() => progres.tandaiPlayground());
    act(() => progres.tandaiBenar('inner-join-1'));
    expect(within(status()).getAllByRole('listitem')).toHaveLength(2);
  });

  it('tidak hilang selama disorot, dan Tutup mengembalikan fokus', () => {
    render(
      <>
        <button>Cek</button>
        <NotifikasiLencana />
      </>,
    );
    act(() => screen.getByRole('button', { name: 'Cek' }).focus());
    act(() => progres.tandaiPlayground());
    const tutup = screen.getByRole('button', { name: 'Tutup' });
    act(() => tutup.focus());
    act(() => void vi.advanceTimersByTime(60000));
    expect(status()).toHaveTextContent('Penjelajah');
    fireEvent.click(tutup);
    expect(status()).toBeEmptyDOMElement();
    expect(screen.getByRole('button', { name: 'Cek' })).toHaveFocus();
  });

  it('menghapus progres juga menutup pemberitahuannya', () => {
    render(<NotifikasiLencana />);
    act(() => progres.tandaiPlayground());
    act(() => progres.hapus());
    expect(status()).toBeEmptyDOMElement();
  });
});
