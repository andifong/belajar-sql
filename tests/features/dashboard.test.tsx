import { act, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MATERI } from '../../src/content';
import { Dashboard } from '../../src/features/dashboard/Dashboard';
import { progres } from '../../src/features/dashboard/progres';

const totalLatihan = MATERI.reduce((n, m) => n + m.latihan.length, 0);
const bilah = (nama: string) => screen.getByRole('progressbar', { name: nama });
const level = (nama: string) => screen.getByRole('region', { name: nama });
const selesaikan = (id: string, jumlah?: number) =>
  MATERI.find((m) => m.id === id)!
    .latihan.slice(0, jumlah)
    .forEach((l) => progres.tandaiBenar(l.id));

describe('Dashboard', () => {
  it('progres kosong: 0 dari 21 materi, dan mengajak mulai dari materi pertama', () => {
    render(<Dashboard />);
    expect(screen.getByText('0 dari 21 materi selesai')).toBeInTheDocument();
    expect(screen.getByText(`0 dari ${totalLatihan} latihan benar`)).toBeInTheDocument();
    expect(bilah('Progres total')).toHaveAttribute('aria-valuenow', '0');
    expect(screen.getByRole('link', { name: 'Mulai belajar' })).toHaveAttribute(
      'href',
      '#/materi/select',
    );
    expect(screen.queryByRole('button', { name: 'Hapus progres' })).toBeNull();
  });

  it('setiap materi tampil sekali, di levelnya, dengan nomor dan tautan', () => {
    render(<Dashboard />);
    const jumlah = { Dasar: 7, Menengah: 8, Lanjutan: 6 };
    for (const [nama, n] of Object.entries(jumlah)) {
      expect(within(level(nama)).getAllByRole('listitem')).toHaveLength(n);
    }
    const having = within(level('Menengah')).getByRole('link', { name: /HAVING/ });
    expect(having).toHaveAttribute('href', '#/materi/having');
    expect(having).toHaveTextContent(/Belum mulai.*10.*HAVING.*0\/5/);
  });

  it('angka dan status cocok dengan progres tersimpan', () => {
    selesaikan('select');
    selesaikan('where', 2);
    progres.tandaiDibuka('operator');
    render(<Dashboard />);

    expect(screen.getByText('1 dari 21 materi selesai')).toBeInTheDocument();
    expect(screen.getByText(`7 dari ${totalLatihan} latihan benar`)).toBeInTheDocument();
    expect(bilah('Progres total')).toHaveAttribute(
      'aria-valuenow',
      String(Math.floor(700 / totalLatihan)),
    );
    const dasar = within(level('Dasar'));
    expect(dasar.getByText('1 dari 7 materi selesai')).toBeInTheDocument();
    // 7 dari 35 latihan level Dasar.
    expect(bilah('Progres level Dasar')).toHaveAttribute('aria-valuenow', '20');
    expect(bilah('Progres level Menengah')).toHaveAttribute('aria-valuenow', '0');
    expect(dasar.getByRole('link', { name: /SELECT/ })).toHaveTextContent(/Selesai.*5\/5/);
    expect(dasar.getByRole('link', { name: /WHERE/ })).toHaveTextContent(/Sedang.*2\/5/);
    expect(dasar.getByRole('link', { name: /Operator/ })).toHaveTextContent(/Sedang.*0\/5/);
  });

  it('Lanjutkan belajar: materi terakhir yang dikerjakan, lalu yang pertama belum selesai', () => {
    progres.tandaiDibuka('having');
    render(<Dashboard />);
    const tombol = () => screen.getByRole('link', { name: 'Lanjutkan belajar' });
    expect(tombol()).toHaveAttribute('href', '#/materi/having');
    act(() => selesaikan('having'));
    expect(tombol()).toHaveAttribute('href', '#/materi/select');
  });

  it('semua selesai: 100% dan tidak ada ajakan melanjutkan', () => {
    MATERI.forEach((m) => selesaikan(m.id));
    render(<Dashboard />);
    expect(bilah('Progres total')).toHaveAttribute('aria-valuenow', '100');
    expect(screen.getByText('21 dari 21 materi selesai')).toBeInTheDocument();
    expect(screen.getByText('Semua materi selesai')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Lanjutkan belajar' })).toBeNull();
    expect(screen.getByRole('link', { name: 'Ulangi materi' })).toHaveAttribute('href', '#/materi');
  });
});
