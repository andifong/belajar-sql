import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { EditorView } from '@codemirror/view';
import initSqlJs from 'sql.js';
import { describe, expect, it } from 'vitest';
import { Playground } from '../../src/features/playground/Playground';
import { saranDi } from '../helpers/autocomplete';

// Dimuat sekali untuk semua tes, seperti di browser.
const engine = initSqlJs();
const loadEngine = () => engine;

function editorView() {
  return EditorView.findFromDOM(document.querySelector('.cm-editor') as HTMLElement)!;
}

/** Mengganti isi editor CodeMirror di halaman. */
function setEditorText(text: string) {
  const view = editorView();
  view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: text } });
}

function getEditorText() {
  return editorView().state.doc.toString();
}

async function renderReady() {
  render(<Playground loadEngine={loadEngine} />);
  const jalankan = screen.getByRole('button', { name: 'Jalankan' });
  // Tombol nonaktif sampai mesin SQL selesai dimuat.
  await waitFor(() => expect(jalankan).toBeEnabled(), { timeout: 5000 });
  return jalankan;
}

describe('Playground', () => {
  it('menjalankan query bawaan dan menampilkan tabel hasil', async () => {
    const jalankan = await renderReady();
    fireEvent.click(jalankan);
    expect(await screen.findByRole('table')).toBeInTheDocument();
    expect(screen.getByText('24 baris', { selector: '.hasil-info' })).toBeInTheDocument();
  });

  it('query error menampilkan pesan error tanpa crash', async () => {
    const jalankan = await renderReady();
    setEditorText('SELECT * FROM produkk;');
    fireEvent.click(jalankan);
    expect(await screen.findByRole('alert')).toHaveTextContent('no such table');
  });

  it('DROP TABLE lalu Reset database mengembalikan tabel', async () => {
    const jalankan = await renderReady();
    setEditorText('DROP TABLE detail_pesanan;');
    fireEvent.click(jalankan);
    expect(await screen.findByText(/berhasil dijalankan/i)).toBeInTheDocument();

    setEditorText('SELECT COUNT(*) FROM detail_pesanan;');
    fireEvent.click(jalankan);
    expect(await screen.findByRole('alert')).toHaveTextContent('no such table');

    fireEvent.click(screen.getByRole('button', { name: 'Reset database' }));
    expect(await screen.findByText(/dikembalikan ke kondisi awal/i)).toBeInTheDocument();

    fireEvent.click(jalankan);
    expect(await screen.findByRole('table')).toHaveTextContent('50');
  });

  it('tombol Perbaiki membetulkan salah ketik di editor lalu menjalankan ulang', async () => {
    const jalankan = await renderReady();
    setEditorText('SELECT nama FORM produkk;');
    fireEvent.click(jalankan);

    // Langkah 1: FORM → FROM
    fireEvent.click(await screen.findByRole('button', { name: 'Perbaiki: ganti FORM menjadi FROM' }));
    expect(getEditorText()).toBe('SELECT nama FROM produkk;');

    // Langkah 2: produkk → produk, lalu query berhasil
    fireEvent.click(
      await screen.findByRole('button', { name: 'Perbaiki: ganti produkk menjadi produk' }),
    );
    expect(getEditorText()).toBe('SELECT nama FROM produk;');
    expect(await screen.findByRole('table')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('menampilkan daftar tabel yang bisa dicoba, dan klik tabel langsung menampilkan isinya', async () => {
    await renderReady();
    const daftar = screen.getByRole('region', { name: 'Tabel yang bisa dicoba' });
    for (const nama of ['kategori', 'produk', 'pelanggan', 'pesanan', 'detail_pesanan']) {
      expect(within(daftar).getByRole('button', { name: new RegExp(`^${nama} `) })).toBeInTheDocument();
    }

    fireEvent.click(within(daftar).getByRole('button', { name: /^pelanggan / }));
    expect(getEditorText()).toBe('SELECT * FROM pelanggan;');
    expect(await screen.findByText('20 baris', { selector: '.hasil-info' })).toBeInTheDocument();
  });

  it('panel tabel punya tautan ke penjelajah tabel', async () => {
    await renderReady();
    const daftar = screen.getByRole('region', { name: 'Tabel yang bisa dicoba' });
    expect(within(daftar).getByRole('link', { name: 'Lihat struktur lengkap' })).toHaveAttribute(
      'href',
      '#/tabel',
    );
  });

  it('daftar tabel ikut berubah setelah DROP TABLE dan kembali setelah Reset', async () => {
    const jalankan = await renderReady();
    const daftar = screen.getByRole('region', { name: 'Tabel yang bisa dicoba' });
    setEditorText('DROP TABLE detail_pesanan;');
    fireEvent.click(jalankan);
    await waitFor(() =>
      expect(within(daftar).queryByRole('button', { name: /^detail_pesanan / })).not.toBeInTheDocument(),
    );

    fireEvent.click(screen.getByRole('button', { name: 'Reset database' }));
    expect(await within(daftar).findByRole('button', { name: /^detail_pesanan / })).toBeInTheDocument();
  });

  it('autocomplete di editor ikut berubah setelah DROP TABLE dan Reset', async () => {
    const jalankan = await renderReady();
    // Skema editor diperbarui lewat useEffect setelah render, jadi saran ditunggu sampai berubah.
    const saranTabel = async () => {
      setEditorText('SELECT * FROM det');
      return saranDi(editorView().state);
    };
    await waitFor(async () => expect(await saranTabel()).toContain('detail_pesanan'));

    setEditorText('DROP TABLE detail_pesanan;');
    fireEvent.click(jalankan);
    await screen.findByText(/berhasil dijalankan/i);
    await waitFor(async () => expect(await saranTabel()).not.toContain('detail_pesanan'));

    fireEvent.click(screen.getByRole('button', { name: 'Reset database' }));
    await screen.findByText(/dikembalikan ke kondisi awal/i);
    await waitFor(async () => expect(await saranTabel()).toContain('detail_pesanan'));
  });

  it('Ctrl+Enter di editor menjalankan query', async () => {
    await renderReady();
    const content = document.querySelector('.cm-content') as HTMLElement;
    fireEvent.keyDown(content, { key: 'Enter', ctrlKey: true });
    expect(await screen.findByRole('table')).toBeInTheDocument();
  });
});
