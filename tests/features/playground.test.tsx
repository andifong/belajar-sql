import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { EditorView } from '@codemirror/view';
import initSqlJs from 'sql.js';
import { describe, expect, it } from 'vitest';
import { Playground } from '../../src/features/playground/Playground';

// Dimuat sekali untuk semua tes, seperti di browser.
const engine = initSqlJs();
const loadEngine = () => engine;

/** Mengganti isi editor CodeMirror di halaman. */
function setEditorText(text: string) {
  const dom = document.querySelector('.cm-editor') as HTMLElement;
  const view = EditorView.findFromDOM(dom)!;
  view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: text } });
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
    expect(screen.getByText('24 baris')).toBeInTheDocument();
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

  it('Ctrl+Enter di editor menjalankan query', async () => {
    await renderReady();
    const content = document.querySelector('.cm-content') as HTMLElement;
    fireEvent.keyDown(content, { key: 'Enter', ctrlKey: true });
    expect(await screen.findByRole('table')).toBeInTheDocument();
  });
});
