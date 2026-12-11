import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import initSqlJs from 'sql.js';
import { describe, expect, it } from 'vitest';
import { select } from '../../src/content/lessons/select';
import { LessonIndex } from '../../src/features/lessons/LessonIndex';
import { LessonPage } from '../../src/features/lessons/LessonPage';

const engine = initSqlJs();
const loadEngine = () => engine;

describe('LessonPage', () => {
  it('menampilkan semua bagian materi, kode sebagai <code>', () => {
    render(<LessonPage materi={select} loadEngine={loadEngine} />);
    expect(screen.getByRole('heading', { level: 1, name: 'SELECT' })).toBeInTheDocument();
    for (const judul of [
      'Apa itu?',
      'Kapan dipakai',
      'Contoh',
      'Jebakan umum',
      'Tips menjawab soal',
      'Latihan',
    ]) {
      expect(screen.getByRole('heading', { level: 2, name: judul })).toBeInTheDocument();
    }
    expect(screen.getByText(/Materi 1 · Dasar/)).toBeInTheDocument();
    // `SELECT` di teks "Apa itu" dirender sebagai kode, tanpa backtick.
    expect(screen.getAllByText('SELECT', { selector: 'code' }).length).toBeGreaterThan(0);
    expect(document.body.textContent).not.toContain('`');
    expect(screen.getAllByRole('region', { name: /^Latihan \d/ })).toHaveLength(5);
  });

  it('tautan ke penjelajah tabel dan daftar materi', () => {
    render(<LessonPage materi={select} loadEngine={loadEngine} />);
    expect(screen.getByRole('link', { name: /Lihat struktur tabel/ })).toHaveAttribute(
      'href',
      '#/tabel',
    );
    expect(screen.getAllByRole('link', { name: /Daftar materi/ })[0]).toHaveAttribute(
      'href',
      '#/materi',
    );
  });

  it('contoh bisa dijalankan dan menampilkan hasilnya', async () => {
    render(<LessonPage materi={select} loadEngine={loadEngine} />);
    const contoh = screen.getByRole('region', { name: 'Semua kolom dengan *' });
    const tombol = within(contoh).getByRole('button', { name: 'Jalankan' });
    await waitFor(() => expect(tombol).toBeEnabled(), { timeout: 5000 });
    fireEvent.click(tombol);
    expect(await within(contoh).findByRole('table')).toBeInTheDocument();
    expect(within(contoh).getByText('6 baris')).toBeInTheDocument();
  });
});

describe('LessonIndex', () => {
  it('menampilkan daftar materi bernomor dengan level dan tautan', () => {
    render(<LessonIndex />);
    const tautan = screen.getByRole('link', { name: /SELECT/ });
    expect(tautan).toHaveAttribute('href', '#/materi/select');
    expect(tautan).toHaveTextContent('1');
    expect(tautan).toHaveTextContent('Dasar');
  });
});
