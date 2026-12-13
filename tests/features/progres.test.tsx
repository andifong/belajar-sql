import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import initSqlJs from 'sql.js';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from '../../src/app/App';
import { MATERI } from '../../src/content';
import { select } from '../../src/content/lessons/select';
import { progres } from '../../src/features/dashboard/progres';
import { LessonPage } from '../../src/features/lessons/LessonPage';
import { Playground } from '../../src/features/playground/Playground';

const engine = initSqlJs();
const loadEngine = () => engine;
vi.mock('../../src/lib/db/engine', () => ({ loadEngine: () => initSqlJs() }));

afterEach(() => vi.restoreAllMocks());

const latihan = (n: number) => screen.getByRole('region', { name: `Latihan ${n}` });

describe('Halaman materi menyimpan progres', () => {
  it('membuka materi, petunjuk, dan jawaban benar tersimpan, dan tampil lagi saat dibuka ulang', async () => {
    const { unmount } = render(<LessonPage materi={select} loadEngine={loadEngine} />);
    expect(progres.baca().dibuka).toEqual(['select']);

    const klik = (nama: string) =>
      fireEvent.click(within(latihan(1)).getByRole('button', { name: nama }));
    await waitFor(
      () => expect(within(latihan(1)).getByRole('button', { name: 'Cek jawaban' })).toBeEnabled(),
      { timeout: 5000 },
    );
    for (const nama of [
      'Petunjuk 1',
      'Petunjuk 2',
      'Lihat jawaban',
      'Ya, lihat jawaban',
      'Salin ke editor',
      'Cek jawaban',
    ]) {
      klik(nama);
    }
    const id = select.latihan[0].id;
    expect(progres.baca().soal[id]).toEqual({ petunjuk: 3, benar: { petunjuk: 3 } });

    unmount();
    render(<LessonPage materi={select} loadEngine={loadEngine} />);
    expect(latihan(1)).toHaveTextContent('Selesai (dibantu)');
    expect(latihan(2)).not.toHaveTextContent('Selesai');
    const bar = screen.getByRole('navigation', { name: 'Bagian di halaman ini' });
    expect(bar).toHaveTextContent('1/5');
  });

  it('semua latihan sudah selesai sebelumnya → pesan selesai tampil', () => {
    select.latihan.forEach((l) => progres.tandaiBenar(l.id));
    render(<LessonPage materi={select} loadEngine={loadEngine} />);
    expect(screen.getByText('Semua latihan selesai.')).toBeInTheDocument();
  });
});

it('playground dicatat setelah query dijalankan, bukan saat dibuka', async () => {
  render(<Playground loadEngine={loadEngine} />);
  const tombol = screen.getByRole('button', { name: 'Jalankan' });
  await waitFor(() => expect(tombol).toBeEnabled(), { timeout: 5000 });
  expect(progres.baca().playground).toBe(false);
  fireEvent.click(tombol);
  expect(progres.baca().playground).toBe(true);
});

describe('Dashboard dan sidebar mengikuti progres', () => {
  it('menawarkan materi lanjutan, dan sidebar menandai status', () => {
    window.location.hash = '';
    act(() => {
      select.latihan.forEach((l) => progres.tandaiBenar(l.id));
      progres.tandaiDibuka('operator');
    });
    render(<App />);
    expect(screen.getByRole('link', { name: /Lanjutkan belajar/ })).toHaveAttribute(
      'href',
      '#/materi/operator',
    );
    const nav = screen.getByRole('navigation', { name: 'Pilih materi' });
    expect(within(nav).getByRole('link', { name: /SELECT/ })).toHaveTextContent('Selesai');
    expect(within(nav).getByRole('link', { name: /Operator/ })).toHaveTextContent(
      'Sedang dikerjakan',
    );
    expect(within(nav).getByRole('button', { name: /Dasar/ })).toHaveTextContent('1/7');
  });

  it('Hapus progres meminta konfirmasi; Batal tidak menghapus apa pun', () => {
    window.location.hash = '';
    render(<App />);
    expect(screen.queryByRole('button', { name: 'Hapus progres' })).toBeNull();
    act(() => progres.tandaiBenar(MATERI[0].latihan[0].id));

    fireEvent.click(screen.getByRole('button', { name: 'Hapus progres' }));
    fireEvent.click(screen.getByRole('button', { name: 'Batal' }));
    expect(Object.keys(progres.baca().soal)).toHaveLength(1);
    expect(screen.getByRole('button', { name: 'Hapus progres' })).toHaveFocus();

    fireEvent.click(screen.getByRole('button', { name: 'Hapus progres' }));
    fireEvent.click(screen.getByRole('button', { name: 'Ya, hapus progres' }));
    expect(progres.baca().soal).toEqual({});
    expect(screen.getByText('Progres sudah dihapus.')).toHaveFocus();
    expect(screen.getByText('Mulai belajar')).toBeInTheDocument();
  });

  it('memberi tahu bila progres tidak bisa disimpan', () => {
    window.location.hash = '';
    // Ada tidaknya localStorage di tes tergantung versi Node, jadi penolakannya dibuat sendiri.
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('penuh');
    });
    progres.tandaiDibuka('select');
    render(<App />);
    expect(progres.tersimpan()).toBe(false);
    expect(screen.getByText(/Progres tidak bisa disimpan di browser ini/)).toBeInTheDocument();
  });
});
