import { fireEvent, render, screen, within } from '@testing-library/react';
import initSqlJs from 'sql.js';
import { describe, expect, it, vi } from 'vitest';
import { TableExplorer } from '../../src/features/explorer/TableExplorer';

// Dimuat sekali untuk semua tes, seperti di browser.
const engine = initSqlJs();
const loadEngine = () => engine;

async function renderSiap(props: { tabelAwal?: string; onPilih?: (nama: string) => void } = {}) {
  const hasil = render(<TableExplorer loadEngine={loadEngine} {...props} />);
  await screen.findByRole('navigation', { name: 'Daftar tabel' }, { timeout: 5000 });
  return hasil;
}

function tabelIsi() {
  return screen.getAllByRole('table')[1];
}

/** Nilai kolom pertama (id) di setiap baris isi tabel. */
function idTampil() {
  return within(tabelIsi())
    .getAllByRole('row')
    .slice(1)
    .map((tr) => tr.firstElementChild!.textContent);
}

describe('TableExplorer', () => {
  it('menampilkan kelima tabel beserta jumlah barisnya', async () => {
    await renderSiap();
    const daftar = screen.getByRole('navigation', { name: 'Daftar tabel' });
    const tombol = within(daftar).getAllByRole('button');
    expect(tombol.map((b) => b.textContent)).toEqual([
      expect.stringMatching(/^kategori 6 baris/),
      expect.stringMatching(/^produk 24 baris/),
      expect.stringMatching(/^pelanggan 20 baris/),
      expect.stringMatching(/^pesanan 30 baris/),
      expect.stringMatching(/^detail_pesanan 50 baris/),
    ]);
    // Tanpa tabelAwal, tabel pertama langsung terbuka.
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('kategori');
  });

  it('struktur menampilkan tipe, PK, FK dengan rujukannya, dan NOT NULL', async () => {
    await renderSiap({ tabelAwal: 'produk' });
    const struktur = within(screen.getByRole('region', { name: 'Struktur tabel' }));
    const baris = struktur
      .getAllByRole('row')
      .map((tr) => [...tr.children].map((td) => td.textContent));
    expect(baris).toEqual([
      ['Kolom', 'Tipe', 'Kunci', 'NOT NULL'],
      ['id', 'INTEGER', 'PK', '–'],
      ['nama', 'TEXT', '–', 'Ya'],
      ['kategori_id', 'INTEGER', 'FK→kategori.id', '–'],
      ['harga', 'INTEGER', '–', 'Ya'],
      ['stok', 'INTEGER', '–', '–'],
      ['ditambahkan', 'TEXT', '–', 'Ya'],
    ]);
  });

  it('paginasi 20 baris: Sebelumnya/Berikutnya dan nonaktif di ujung', async () => {
    await renderSiap({ tabelAwal: 'produk' });
    const sebelumnya = screen.getByRole('button', { name: 'Sebelumnya' });
    const berikutnya = screen.getByRole('button', { name: 'Berikutnya' });

    expect(screen.getByText('Baris 1–20 dari 24')).toBeInTheDocument();
    expect(idTampil()).toHaveLength(20);
    expect(sebelumnya).toBeDisabled();
    expect(berikutnya).toBeEnabled();

    fireEvent.click(berikutnya);
    expect(screen.getByText('Baris 21–24 dari 24')).toBeInTheDocument();
    expect(idTampil()).toEqual(['21', '22', '23', '24']);
    expect(berikutnya).toBeDisabled();
    expect(sebelumnya).toBeEnabled();

    fireEvent.click(sebelumnya);
    expect(screen.getByText('Baris 1–20 dari 24')).toBeInTheDocument();
    expect(idTampil()[0]).toBe('1');
  });

  it('fokus pindah ke tombol lawan saat tombol yang ditekan menjadi nonaktif', async () => {
    await renderSiap({ tabelAwal: 'produk' });
    const sebelumnya = screen.getByRole('button', { name: 'Sebelumnya' });
    const berikutnya = screen.getByRole('button', { name: 'Berikutnya' });

    berikutnya.focus();
    fireEvent.click(berikutnya);
    expect(berikutnya).toBeDisabled();
    expect(document.activeElement).toBe(sebelumnya);

    fireEvent.click(sebelumnya);
    expect(sebelumnya).toBeDisabled();
    expect(document.activeElement).toBe(berikutnya);
  });

  it('fokus tetap di tombol yang ditekan bila tombol itu masih aktif', async () => {
    await renderSiap({ tabelAwal: 'detail_pesanan' });
    const berikutnya = screen.getByRole('button', { name: 'Berikutnya' });
    berikutnya.focus();
    fireEvent.click(berikutnya);
    expect(screen.getByText('Baris 21–40 dari 50')).toBeInTheDocument();
    expect(document.activeElement).toBe(berikutnya);
  });

  it('50 baris: tiga halaman', async () => {
    await renderSiap({ tabelAwal: 'detail_pesanan' });
    const berikutnya = screen.getByRole('button', { name: 'Berikutnya' });
    fireEvent.click(berikutnya);
    expect(screen.getByText('Baris 21–40 dari 50')).toBeInTheDocument();
    fireEvent.click(berikutnya);
    expect(screen.getByText('Baris 41–50 dari 50')).toBeInTheDocument();
    expect(idTampil()).toHaveLength(10);
    expect(berikutnya).toBeDisabled();
  });

  it('tabel ≤ 20 baris tidak punya tombol paginasi', async () => {
    await renderSiap({ tabelAwal: 'pelanggan' });
    expect(screen.getByText('Baris 1–20 dari 20')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Berikutnya' })).not.toBeInTheDocument();
  });

  it('memilih tabel lain kembali ke halaman pertama dan memanggil onPilih', async () => {
    const onPilih = vi.fn();
    await renderSiap({ tabelAwal: 'produk', onPilih });
    fireEvent.click(screen.getByRole('button', { name: 'Berikutnya' }));

    const daftar = screen.getByRole('navigation', { name: 'Daftar tabel' });
    fireEvent.click(within(daftar).getByRole('button', { name: /^pesanan 30 baris/ }));
    expect(onPilih).toHaveBeenCalledWith('pesanan');
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('pesanan');
    expect(screen.getByText('Baris 1–20 dari 30')).toBeInTheDocument();
  });

  it('tautan FK membuka tabel yang dirujuk', async () => {
    await renderSiap({ tabelAwal: 'produk' });
    fireEvent.click(screen.getByRole('button', { name: /buka tabel kategori/ }));
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('kategori');
  });

  it('mengikuti perubahan tabelAwal dari rute', async () => {
    const { rerender } = await renderSiap({ tabelAwal: 'produk' });
    rerender(<TableExplorer loadEngine={loadEngine} tabelAwal="pelanggan" />);
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('pelanggan');
  });

  it('tabel tak dikenal menampilkan ajakan memilih dari daftar', async () => {
    await renderSiap({ tabelAwal: 'tidak_ada' });
    expect(screen.getByText(/tidak ada di data contoh/)).toBeInTheDocument();
  });
});
