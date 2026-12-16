import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../../src/app/App';
import { progres } from '../../src/features/dashboard/progres';
import { PindahProgres } from '../../src/features/pindah/PindahProgres';
import { buatKode } from '../../src/lib/progress/pindah';
import { PROGRES_KOSONG, type Progres } from '../../src/lib/progress/store';

const dariHp: Progres = {
  versi: 1,
  dibuka: ['select', 'where'],
  soal: {
    'select-1': { petunjuk: 0, benar: { petunjuk: 0 } },
    'select-2': { petunjuk: 1, benar: { petunjuk: 1 } },
    'where-1': { petunjuk: 2 },
  },
  playground: false,
};

beforeEach(() => {
  progres.hapus();
  window.history.replaceState(null, '', '/');
});
afterEach(() => vi.restoreAllMocks());

describe('Pindahkan progres', () => {
  it('membuka tautan progres: tampil ringkasan, lalu Gabungkan menyimpan progresnya', () => {
    progres.tandaiBenar('select-1');
    window.history.replaceState(null, '', `/#/pindah/${buatKode(dariHp)}`);
    render(<PindahProgres kode={buatKode(dariHp)} />);

    const kartu = screen.getByRole('region', { name: 'Progres dari perangkat lain' });
    expect(kartu).toHaveTextContent('2 dari 104 latihan benar, 2 materi dibuka');
    expect(kartu).toHaveTextContent('Akan menambah 1 latihan benar');
    expect(screen.getByRole('heading', { name: 'Progres dari perangkat lain' })).toHaveFocus();

    fireEvent.click(within(kartu).getByRole('button', { name: 'Gabungkan ke perangkat ini' }));
    expect(screen.getByRole('status')).toHaveTextContent(
      'Progres digabung. Sekarang 2 dari 104 latihan benar',
    );
    expect(progres.baca().soal['select-2']).toEqual({ petunjuk: 1, benar: { petunjuk: 1 } });
    expect(progres.baca().soal['where-1']).toEqual({ petunjuk: 2 });
    // Kode tidak tertinggal di alamat, jadi muat ulang tidak menawarkan penggabungan lagi.
    expect(window.location.hash).toBe('#/pindah');
    expect(screen.queryByRole('region', { name: 'Progres dari perangkat lain' })).toBeNull();
  });

  it('Batal tidak mengubah progres', () => {
    render(<PindahProgres kode={buatKode(dariHp)} />);
    fireEvent.click(screen.getByRole('button', { name: 'Batal' }));
    expect(progres.baca()).toEqual(PROGRES_KOSONG);
    expect(screen.queryByRole('region', { name: 'Progres dari perangkat lain' })).toBeNull();
  });

  it('progres yang sudah sama tidak ditawarkan untuk digabung', () => {
    progres.ganti(dariHp);
    render(<PindahProgres kode={buatKode(dariHp)} />);
    expect(screen.getByText('Semuanya sudah ada di perangkat ini.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Gabungkan ke perangkat ini' })).toBeNull();
  });

  it('tautan rusak memberi pesan yang jelas', () => {
    render(<PindahProgres kode={buatKode(dariHp).slice(0, 20)} />);
    expect(screen.getByRole('alert')).toHaveTextContent('rusak atau terpotong');
  });

  it('tautan berisi progres perangkat ini, dan bisa disalin', async () => {
    const tulis = vi.fn(async () => {});
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: tulis },
      configurable: true,
    });
    progres.ganti(dariHp);
    render(<PindahProgres />);

    const tautan = screen.getByRole('textbox', { name: 'Tautan progres' }) as HTMLInputElement;
    expect(tautan.value).toBe(`${window.location.origin}/#/pindah/${buatKode(dariHp)}`);
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Salin tautan' })));
    expect(tulis).toHaveBeenCalledWith(tautan.value);
    expect(screen.getByRole('button', { name: 'Tersalin' })).toBeInTheDocument();
  });

  it('tanpa progres, tidak ada tautan untuk dikirim', () => {
    render(<PindahProgres />);
    expect(screen.getByText('Belum ada progres di perangkat ini.')).toBeInTheDocument();
    expect(screen.queryByRole('textbox', { name: 'Tautan progres' })).toBeNull();
  });

  it('menempel tautan (untuk aplikasi terpasang di iPhone) membuka kartu penggabungan', () => {
    render(<PindahProgres />);
    const isian = screen.getByRole('textbox', { name: 'Tautan atau kode progres' });

    fireEvent.change(isian, { target: { value: 'halo' } });
    fireEvent.click(screen.getByRole('button', { name: 'Baca' }));
    expect(isian).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByText(/Tidak ada kode progres/)).toBeInTheDocument();

    fireEvent.change(isian, {
      target: { value: `https://contoh.test/belajar-sql/#/pindah/${buatKode(dariHp)}` },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Baca' }));
    expect(screen.getByRole('region', { name: 'Progres dari perangkat lain' })).toBeInTheDocument();
  });

  it('dashboard punya tautan ke halaman ini, dan jejak lokasinya benar', () => {
    window.history.replaceState(null, '', '/#/');
    render(<App />);
    const tautan = screen.getByRole('link', { name: 'Pindahkan progres ke perangkat lain' });
    expect(tautan).toHaveAttribute('href', '#/pindah');
    act(() => {
      window.location.hash = '#/pindah';
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    expect(
      screen.getByRole('heading', { level: 1, name: 'Pindahkan progres' }),
    ).toBeInTheDocument();
    const jejak = screen.getByRole('navigation', { name: 'Jejak lokasi' });
    expect(within(jejak).getByRole('link', { name: 'Dashboard' })).toHaveAttribute('href', '#/');
  });
});
