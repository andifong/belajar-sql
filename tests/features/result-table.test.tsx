import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ResultTable } from '../../src/features/results/ResultTable';

describe('ResultTable', () => {
  it('menampilkan kolom, baris, jumlah baris, dan menandai NULL', () => {
    render(
      <ResultTable
        result={{
          ok: true,
          kolom: ['nama', 'email'],
          baris: [
            ['Budi', 'budi@contoh.test'],
            ['Agus', null],
          ],
          barisBerubah: 0,
        }}
      />,
    );
    const table = screen.getByRole('table');
    expect(within(table).getAllByRole('columnheader').map((th) => th.textContent)).toEqual([
      'nama',
      'email',
    ]);
    expect(within(table).getAllByRole('row')).toHaveLength(3); // 1 header + 2 baris
    expect(within(table).getByText('NULL')).toHaveClass('nilai-null');
    expect(screen.getByText('2 baris')).toBeInTheDocument();
  });

  it('SELECT tanpa hasil menampilkan pesan "0 baris"', () => {
    render(<ResultTable result={{ ok: true, kolom: ['id'], baris: [], barisBerubah: 0 }} />);
    expect(screen.getByText(/0 baris/)).toBeInTheDocument();
  });

  it('perintah tanpa tabel hasil menampilkan jumlah baris yang berubah', () => {
    render(<ResultTable result={{ ok: true, kolom: [], baris: [], barisBerubah: 3 }} />);
    expect(screen.getByText(/berhasil dijalankan.*3 baris berubah/i)).toBeInTheDocument();
  });

  it('menampilkan error dalam Bahasa Indonesia, saran, dan pesan asli', () => {
    render(
      <ResultTable
        result={{ ok: false, error: 'no such table: produkk' }}
        konteks={{ tabel: ['kategori', 'produk'] }}
      />,
    );
    const alert = screen.getByRole('alert');
    expect(alert).toHaveTextContent('Tabel tidak ditemukan: produkk');
    expect(alert).toHaveTextContent('Mungkin maksud Anda produk?');
    expect(within(alert).getByText('produk', { selector: 'code' })).toBeInTheDocument();
    expect(within(alert).getByText('Pesan asli SQLite')).toBeInTheDocument();
    expect(alert).toHaveTextContent('no such table: produkk');
  });

  it('pesan asli langsung terbuka bila error belum punya terjemahan', () => {
    render(<ResultTable result={{ ok: false, error: 'sesuatu yang aneh' }} />);
    expect(screen.getByRole('alert').querySelector('details')).toHaveAttribute('open');
  });
});
