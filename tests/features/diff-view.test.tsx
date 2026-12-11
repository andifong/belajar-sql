import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { DiffView, type DataDiff } from '../../src/features/results/DiffView';
import type { Perbedaan } from '../../src/lib/checker/select';

const tanpaBeda: Perbedaan = {
  jumlahKolom: null,
  barisKurang: [],
  barisLebih: [],
  urutanSalah: false,
};

function selectDiff(perbedaan: Partial<Perbedaan>): DataDiff {
  return {
    jenis: 'select',
    kolomKunci: ['id', 'nama'],
    kolomPengguna: ['id', 'nama'],
    perbedaan: { ...tanpaBeda, ...perbedaan },
  };
}

describe('DiffView', () => {
  it('jumlah kolom berbeda', () => {
    render(<DiffView data={selectDiff({ jumlahKolom: { diharapkan: 2, didapat: 3 } })} />);
    expect(screen.getByText('Kolom: 3, seharusnya 2')).toBeInTheDocument();
  });

  it('kolom kurang: petunjuk koma yang terlewat; kolom lebih: tanpa petunjuk itu', () => {
    const { unmount } = render(
      <DiffView data={selectDiff({ jumlahKolom: { diharapkan: 2, didapat: 1 } })} />,
    );
    expect(screen.getByText(/Ada koma yang terlewat di antara nama kolom/)).toBeInTheDocument();
    unmount();
    render(<DiffView data={selectDiff({ jumlahKolom: { diharapkan: 2, didapat: 3 } })} />);
    expect(screen.queryByText(/Ada koma yang terlewat/)).toBeNull();
  });

  it('query yang tidak menghasilkan tabel diberi penjelasan khusus', () => {
    render(<DiffView data={selectDiff({ jumlahKolom: { diharapkan: 2, didapat: 0 } })} />);
    expect(screen.getByText(/tidak menghasilkan tabel/)).toBeInTheDocument();
  });

  it('membatasi baris yang ditampilkan menjadi 10, plus "dan N baris lainnya"', () => {
    const baris = Array.from({ length: 12 }, (_, i) => [i + 1, `Nama ${i + 1}`]);
    render(<DiffView data={selectDiff({ barisKurang: baris })} />);
    expect(screen.getByText('Kurang 12 baris')).toBeInTheDocument();
    const tabel = screen.getByRole('table');
    expect(within(tabel).getAllByRole('row')).toHaveLength(11);
    expect(tabel).toHaveTextContent('Nama 10');
    expect(tabel).not.toHaveTextContent('Nama 11');
    expect(screen.getByText('dan 2 baris lainnya')).toBeInTheDocument();
  });

  it('baris kurang dan lebih tampil bersama, NULL ditandai', () => {
    render(<DiffView data={selectDiff({ barisKurang: [[1, 'A']], barisLebih: [[1, null]] })} />);
    expect(screen.getByText('Kurang 1 baris')).toBeInTheDocument();
    expect(screen.getByText('Kelebihan 1 baris')).toBeInTheDocument();
    expect(screen.getByText('NULL')).toBeInTheDocument();
  });

  it('urutan salah', () => {
    render(<DiffView data={selectDiff({ urutanSalah: true })} />);
    expect(screen.getByText(/Isi sudah benar, tapi urutannya belum/)).toBeInTheDocument();
  });

  it('ubah: tabel hilang didahulukan atas jumlah kolom', () => {
    render(
      <DiffView
        data={{
          jenis: 'ubah',
          tabel: 'kategori',
          kolom: ['id', 'nama'],
          perbedaan: { ...tanpaBeda, jumlahKolom: { diharapkan: 2, didapat: 0 } },
          tidakBerubah: false,
          tabelHilang: true,
        }}
      />,
    );
    expect(screen.getByText(/Tabel kategori hilang/)).toBeInTheDocument();
    expect(screen.queryByText(/Kolom:/)).toBeNull();
  });

  it('buat: daftar perbedaan struktur', () => {
    render(
      <DiffView
        data={{
          jenis: 'buat',
          tabel: 'ulasan',
          perbedaanStruktur: [
            { jenis: 'kolomKurang', kolom: 'isi' },
            { jenis: 'notNull', kolom: 'id', diharapkan: true, didapat: false },
          ],
        }}
      />,
    );
    const daftar = screen.getByRole('list');
    expect(within(daftar).getAllByRole('listitem')).toHaveLength(2);
    expect(daftar).toHaveTextContent('Kolom isi belum ada.');
  });
});
