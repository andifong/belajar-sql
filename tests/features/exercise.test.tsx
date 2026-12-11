import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { EditorView } from '@codemirror/view';
import initSqlJs, { type SqlJsStatic } from 'sql.js';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { select } from '../../src/content/lessons/select';
import type { Latihan } from '../../src/content';
import { Exercise } from '../../src/features/lessons/Exercise';
import { LessonPage } from '../../src/features/lessons/LessonPage';

let SQL: SqlJsStatic;
const engine = initSqlJs();
const loadEngine = () => engine;

beforeAll(async () => {
  SQL = await engine;
});

function editorDi(wadah: HTMLElement) {
  return EditorView.findFromDOM(wadah.querySelector('.cm-editor') as HTMLElement)!;
}

function isiEditor(wadah: HTMLElement, teks: string) {
  const view = editorDi(wadah);
  view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: teks } });
}

function renderLatihan(latihan: Latihan, onBenar = () => {}) {
  render(<Exercise latihan={latihan} nomor={1} SQL={SQL} onBenar={onBenar} />);
  return screen.getByRole('region', { name: /Latihan 1/ });
}

function cek(kotak: HTMLElement, sql: string) {
  isiEditor(kotak, sql);
  fireEvent.click(within(kotak).getByRole('button', { name: 'Cek jawaban' }));
}

function jalankan(kotak: HTMLElement, sql: string) {
  isiEditor(kotak, sql);
  fireEvent.click(within(kotak).getByRole('button', { name: 'Jalankan' }));
}

const [select1, select2] = select.latihan;

const latihanUrutan: Latihan = {
  id: 'uji-urutan',
  jenis: 'select',
  soal: 'Tampilkan id dan nama kategori, urut dari id terkecil.',
  kunci: 'SELECT id, nama FROM kategori ORDER BY id;',
  cekUrutan: true,
  petunjuk: ['a', 'b'],
};

const latihanUbah: Latihan = {
  id: 'uji-ubah',
  jenis: 'ubah',
  tabelTarget: 'kategori',
  soal: 'Ganti nama kategori dengan id 6 menjadi `Serba Ada`.',
  kunci: "UPDATE kategori SET nama = 'Serba Ada' WHERE id = 6;",
  petunjuk: ['a', 'b'],
};

const latihanBuat: Latihan = {
  id: 'uji-buat',
  jenis: 'buat',
  tabelTarget: 'ulasan',
  soal: 'Buat tabel `ulasan`.',
  kunci: 'CREATE TABLE ulasan (id INTEGER PRIMARY KEY, isi TEXT NOT NULL);',
  petunjuk: ['a', 'b'],
};

describe('Exercise', () => {
  it('menampilkan soal dengan kode, editor, Jalankan, dan Cek jawaban', () => {
    const kotak = renderLatihan(select1);
    expect(within(kotak).getByText('pesanan', { selector: 'code' })).toBeInTheDocument();
    expect(kotak.querySelector('.cm-editor')).not.toBeNull();
    expect(within(kotak).getByRole('button', { name: 'Jalankan' })).toBeEnabled();
    // Petunjuk bertahap (T10): hanya Petunjuk 1 yang bisa dibuka di awal.
    expect(within(kotak).getByRole('button', { name: 'Petunjuk 1' })).toHaveAttribute(
      'aria-disabled',
      'false',
    );
    expect(within(kotak).getByRole('button', { name: 'Lihat jawaban' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
  });

  it('jawaban benar memunculkan ✅ dan memanggil onBenar', async () => {
    const onBenar = vi.fn();
    const kotak = renderLatihan(select2, onBenar);
    cek(kotak, 'SELECT nama, email FROM pelanggan;');
    expect(await within(kotak).findByText(/Benar!/)).toBeInTheDocument();
    expect(kotak).toHaveTextContent('✅');
    expect(onBenar).toHaveBeenCalledTimes(1);
  });

  it('kurang baris: "Kurang 2 baris" beserta barisnya', async () => {
    const kotak = renderLatihan(select1);
    cek(kotak, 'SELECT * FROM pesanan WHERE id > 2;');
    const diff = await within(kotak).findByRole('region', { name: 'Perbedaan jawaban' });
    expect(within(diff).getByText('Kurang 2 baris')).toBeInTheDocument();
    const tabel = within(diff).getByRole('table');
    // Dua baris data (id 1 dan 2) + baris judul.
    expect(within(tabel).getAllByRole('row')).toHaveLength(3);
    expect(kotak).not.toHaveTextContent('✅');
  });

  it('kelebihan baris: "Kelebihan 1 baris"', async () => {
    const kotak = renderLatihan(select1);
    cek(kotak, 'SELECT * FROM pesanan UNION ALL SELECT * FROM pesanan WHERE id = 1;');
    const diff = await within(kotak).findByRole('region', { name: 'Perbedaan jawaban' });
    expect(within(diff).getByText('Kelebihan 1 baris')).toBeInTheDocument();
  });

  it('jumlah kolom salah: "Kolom: 3, seharusnya 2"', async () => {
    const kotak = renderLatihan(select2);
    cek(kotak, 'SELECT nama, email, kota FROM pelanggan;');
    expect(await within(kotak).findByText('Kolom: 3, seharusnya 2')).toBeInTheDocument();
  });

  it('urutan salah: "Isi sudah benar, tapi urutannya belum"', async () => {
    const kotak = renderLatihan(latihanUrutan);
    cek(kotak, 'SELECT id, nama FROM kategori ORDER BY id DESC;');
    expect(
      await within(kotak).findByText(/Isi sudah benar, tapi urutannya belum/),
    ).toBeInTheDocument();
  });

  it('query error menampilkan error terjemahan, dan Perbaiki lalu cek ulang', async () => {
    const kotak = renderLatihan(select2);
    cek(kotak, 'SELECT nama, email FROM pelangan;');
    const alert = await within(kotak).findByRole('alert');
    expect(alert).toHaveTextContent('Tabel pelangan tidak ada');
    fireEvent.click(
      within(alert).getByRole('button', { name: 'Perbaiki: ganti pelangan menjadi pelanggan' }),
    );
    expect(editorDi(kotak).state.doc.toString()).toBe('SELECT nama, email FROM pelanggan;');
    expect(await within(kotak).findByText(/Benar!/)).toBeInTheDocument();
  });

  it('Jalankan menampilkan hasil, dan Ctrl+Enter juga menjalankan', async () => {
    const kotak = renderLatihan(select1);
    jalankan(kotak, 'SELECT * FROM kategori;');
    expect(await within(kotak).findByText('6 baris')).toBeInTheDocument();

    isiEditor(kotak, 'SELECT * FROM pelanggan;');
    fireEvent.keyDown(editorDi(kotak).contentDOM, { key: 'Enter', ctrlKey: true });
    expect(await within(kotak).findByText('20 baris')).toBeInTheDocument();
  });

  it('pemeriksaan selalu memakai database bersih', async () => {
    const kotak = renderLatihan(select1);
    jalankan(kotak, 'DELETE FROM detail_pesanan; DELETE FROM pesanan;');
    expect(await within(kotak).findByText(/berhasil dijalankan/)).toBeInTheDocument();
    jalankan(kotak, 'SELECT * FROM pesanan;');
    expect(await within(kotak).findByText('30 baris')).toBeInTheDocument();
    cek(kotak, 'SELECT * FROM pesanan;');
    expect(await within(kotak).findByText(/Benar!/)).toBeInTheDocument();
  });

  it('latihan ubah yang salah menampilkan baris yang berbeda', async () => {
    const kotak = renderLatihan(latihanUbah);
    // Baris yang salah diubah: id 5 diganti, padahal seharusnya id 6.
    cek(kotak, "UPDATE kategori SET nama = 'Serba Ada' WHERE id = 5;");
    const diff = await within(kotak).findByRole('region', { name: 'Perbedaan jawaban' });
    expect(within(diff).getByText('Kurang 2 baris')).toBeInTheDocument();
    expect(within(diff).getByText('Kelebihan 2 baris')).toBeInTheDocument();
    expect(within(diff).getAllByRole('table')[0]).toHaveTextContent('Serba Ada');
  });

  it('latihan ubah yang tidak mengubah tabel diberi tahu', async () => {
    const kotak = renderLatihan(latihanUbah);
    cek(kotak, 'SELECT * FROM kategori;');
    expect(await within(kotak).findByText(/belum mengubah isi tabel/)).toBeInTheDocument();
  });

  it('latihan ubah yang benar', async () => {
    const kotak = renderLatihan(latihanUbah);
    cek(kotak, "UPDATE kategori SET nama = 'Serba Ada' WHERE id = 6;");
    expect(await within(kotak).findByText(/Benar!/)).toBeInTheDocument();
  });

  it('Jalankan di latihan ubah menampilkan isi tabel target sesudah perubahan', async () => {
    const kotak = renderLatihan(latihanUbah);
    jalankan(kotak, "UPDATE kategori SET nama = 'Serba Ada' WHERE id = 6;");
    expect(await within(kotak).findByText(/1 baris berubah/)).toBeInTheDocument();
    expect(within(kotak).getByRole('table')).toHaveTextContent('Serba Ada');
  });

  it('latihan buat yang salah menampilkan perbedaan struktur', async () => {
    const kotak = renderLatihan(latihanBuat);
    cek(kotak, 'CREATE TABLE ulasan (id INTEGER PRIMARY KEY, isi TEXT);');
    expect(await within(kotak).findByText('Kolom isi seharusnya NOT NULL.')).toBeInTheDocument();
  });

  it('kolom kurang memberi petunjuk koma yang terlewat', async () => {
    const kotak = renderLatihan(select2);
    cek(kotak, 'SELECT nama email FROM pelanggan;');
    expect(await within(kotak).findByText('Kolom: 1, seharusnya 2')).toBeInTheDocument();
    expect(within(kotak).getByText(/Ada koma yang terlewat/)).toBeInTheDocument();
  });

  it('Jalankan DROP TABLE di latihan ubah memberi catatan biasa, bukan error', async () => {
    const kotak = renderLatihan({ ...latihanUbah, tabelTarget: 'detail_pesanan' });
    jalankan(kotak, 'DROP TABLE detail_pesanan;');
    expect(await within(kotak).findByText(/berhasil dijalankan/)).toBeInTheDocument();
    expect(kotak).toHaveTextContent(
      'Tabel detail_pesanan sudah tidak ada (terhapus oleh query Anda).',
    );
    expect(within(kotak).queryByRole('alert')).toBeNull();
  });

  it('Jalankan di latihan buat menampilkan struktur tabel yang terbentuk', async () => {
    const kotak = renderLatihan(latihanBuat);
    jalankan(
      kotak,
      'CREATE TABLE ulasan (id INTEGER PRIMARY KEY, isi TEXT NOT NULL, nilai INTEGER DEFAULT 5, produk_id INTEGER REFERENCES produk(id), UNIQUE (isi, nilai));',
    );
    const struktur = await within(kotak).findByRole('region', { name: 'Struktur tabel ulasan' });
    const baris = within(struktur).getAllByRole('row');
    expect(baris).toHaveLength(5);
    expect(baris[1]).toHaveTextContent(/id.*INTEGER.*PRIMARY KEY/);
    expect(baris[2]).toHaveTextContent(/isi.*TEXT.*NOT NULL/);
    expect(baris[3]).toHaveTextContent('DEFAULT 5');
    expect(baris[4]).toHaveTextContent('REFERENCES produk(id)');
    expect(struktur).toHaveTextContent('UNIQUE (isi, nilai)');
  });

  it('Jalankan di latihan buat tanpa CREATE TABLE menyebut tabelnya belum ada', async () => {
    const kotak = renderLatihan(latihanBuat);
    jalankan(kotak, 'DELETE FROM detail_pesanan;');
    expect(await within(kotak).findByText(/berhasil dijalankan/)).toBeInTheDocument();
    expect(kotak).toHaveTextContent('Tabel ulasan belum ada.');
  });
});

describe('LessonPage: sorot latihan berikutnya', () => {
  it('jawaban benar menyorot dan memfokuskan latihan berikutnya', async () => {
    render(<LessonPage materi={select} loadEngine={loadEngine} />);
    const latihan1 = screen.getByRole('region', { name: /Latihan 1/ });
    const tombol = within(latihan1).getByRole('button', { name: 'Cek jawaban' });
    await waitFor(() => expect(tombol).toBeEnabled(), { timeout: 5000 });

    cek(latihan1, 'SELECT * FROM pesanan;');
    expect(await within(latihan1).findByText(/Benar!/)).toBeInTheDocument();

    const latihan2 = screen.getByRole('region', { name: /Latihan 2/ });
    expect(latihan2).toHaveClass('latihan-disorot');
    expect(latihan1).not.toHaveClass('latihan-disorot');
    await waitFor(() =>
      expect(within(latihan2).getByRole('heading', { name: /Latihan 2/ })).toHaveFocus(),
    );
  });

  async function siapkan() {
    render(<LessonPage materi={select} loadEngine={loadEngine} />);
    const latihan = [1, 2, 3, 4, 5].map((n) =>
      screen.getByRole('region', { name: new RegExp(`Latihan ${n}`) }),
    );
    const tombol = within(latihan[0]).getByRole('button', { name: 'Cek jawaban' });
    await waitFor(() => expect(tombol).toBeEnabled(), { timeout: 5000 });
    return latihan;
  }

  async function jawabBenar(kotak: HTMLElement, i: number) {
    cek(kotak, select.latihan[i].kunci);
    expect(await within(kotak).findByText(/Benar!/)).toBeInTheDocument();
  }

  it('latihan yang sudah selesai dilewati: urutan 2 lalu 1 menyorot latihan 3', async () => {
    const latihan = await siapkan();
    await jawabBenar(latihan[1], 1);
    expect(latihan[2]).toHaveClass('latihan-disorot');
    await jawabBenar(latihan[0], 0);
    expect(latihan[2]).toHaveClass('latihan-disorot');
    expect(latihan[1]).not.toHaveClass('latihan-disorot');
    expect(latihan[1]).toHaveTextContent('Selesai');
  });

  it('latihan terakhir benar → kembali menyorot latihan pertama yang belum selesai', async () => {
    const latihan = await siapkan();
    await jawabBenar(latihan[4], 4);
    expect(latihan[0]).toHaveClass('latihan-disorot');
  });

  it('semua latihan selesai → tidak ada sorotan dan muncul pesan selesai', async () => {
    const latihan = await siapkan();
    for (const i of [0, 1, 2, 3, 4]) await jawabBenar(latihan[i], i);
    for (const kotak of latihan) expect(kotak).not.toHaveClass('latihan-disorot');
    expect(screen.getByText('Semua latihan selesai.')).toBeInTheDocument();
    expect(latihan[4]).toHaveTextContent('Semua latihan di materi ini sudah selesai.');
  });
});
