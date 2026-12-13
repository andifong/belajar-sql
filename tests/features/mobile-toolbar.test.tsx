import { EditorView } from '@codemirror/view';
import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SqlEditor } from '../../src/features/editor/SqlEditor';
import { teksSisipan } from '../../src/features/editor/sisip';

function layar(laptop: boolean) {
  vi.stubGlobal('matchMedia', () => ({
    matches: laptop,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
}
afterEach(() => vi.unstubAllGlobals());

function pasang(awal = '') {
  const onChange = vi.fn();
  const onRun = vi.fn();
  render(<SqlEditor initialValue={awal} onChange={onChange} onRun={onRun} />);
  const kotak = screen.getByRole('textbox', { name: 'Editor SQL' });
  const view = EditorView.findFromDOM(kotak)!;
  const ketuk = (nama: string) => fireEvent.click(screen.getByRole('button', { name: nama }));
  return { onChange, onRun, kotak, view, ketuk, isi: () => view.state.doc.toString() };
}

describe('teksSisipan', () => {
  it.each([
    ['SELECT', '', '', 'SELECT '],
    ['FROM', '*', '', ' FROM '],
    ['FROM', ' ', '', 'FROM '],
    ['WHERE', '\n', ' ', 'WHERE'],
    ['SELECT', '(', ')', 'SELECT'],
    ['WHERE', 'k', ';', ' WHERE'],
    ['*', 'a', 'b', '*'],
    [';', 'k', '', ';'],
  ])('%s di antara "%s" dan "%s" → "%s"', (teks, sebelum, sesudah, hasil) => {
    expect(teksSisipan(teks, sebelum, sesudah)).toBe(hasil);
  });
});

describe('Toolbar editor di HP', () => {
  it('tidak ada di laptop', () => {
    layar(true);
    pasang();
    expect(screen.queryByRole('group', { name: 'Toolbar editor' })).toBeNull();
  });

  it('menyusun query dengan spasi yang benar, dan editor tetap difokus', () => {
    layar(false);
    const { ketuk, isi, onChange, kotak } = pasang();
    ketuk('Sisipkan SELECT');
    ketuk('Sisipkan bintang');
    ketuk('Sisipkan FROM');
    expect(isi()).toBe('SELECT * FROM ');
    expect(onChange).toHaveBeenLastCalledWith('SELECT * FROM ');
    expect(kotak).toHaveFocus();
  });

  it('menyisipkan di posisi kursor, dan mengganti teks yang diblok', () => {
    layar(false);
    const { ketuk, isi, view } = pasang('SELECT nama FROM produk');
    view.dispatch({ selection: { anchor: 7, head: 11 } });
    ketuk('Sisipkan bintang');
    expect(isi()).toBe('SELECT * FROM produk');
    expect(view.state.selection.main.head).toBe(8);
  });

  it('editor yang belum disentuh: sisipan masuk di akhir query, sebelum titik koma', () => {
    layar(false);
    const { ketuk, isi } = pasang('SELECT * FROM produk;');
    ketuk('Sisipkan WHERE');
    expect(isi()).toBe('SELECT * FROM produk WHERE;');
  });

  it('menekan tombol tidak memindahkan fokus; Jalankan menutup keyboard lalu menjalankan', () => {
    layar(false);
    const { ketuk, onRun, view, kotak } = pasang('SELECT 1');
    view.focus();
    // fireEvent mengembalikan false bila event dibatalkan (preventDefault).
    expect(fireEvent.mouseDown(screen.getByRole('button', { name: 'Sisipkan FROM' }))).toBe(false);
    ketuk('Jalankan query');
    expect(onRun).toHaveBeenCalledTimes(1);
    expect(kotak).not.toHaveFocus();
  });
});
