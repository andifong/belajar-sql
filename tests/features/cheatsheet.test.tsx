import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { EditorView } from '@codemirror/view';
import initSqlJs from 'sql.js';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { select } from '../../src/content/lessons/select';
import { CheatsheetPanel } from '../../src/features/cheatsheet/CheatsheetPanel';
import { LessonPage } from '../../src/features/lessons/LessonPage';
import { Playground } from '../../src/features/playground/Playground';

const engine = initSqlJs();
const loadEngine = () => engine;

function editorView(el: Element) {
  return EditorView.findFromDOM(el.closest('.cm-editor') as HTMLElement)!;
}

function bukaCheatsheet() {
  fireEvent.click(screen.getByRole('button', { name: 'Cheatsheet' }));
  return screen.getByRole('dialog', { name: 'Cheatsheet SQL' });
}

const judulTopik = (panel: HTMLElement) =>
  within(panel)
    .getAllByRole('heading', { level: 3 })
    .map((h) => h.textContent);

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('Cheatsheet', () => {
  it('bisa dibuka dari playground; Escape menutup dan fokus kembali ke tombol', () => {
    render(<Playground loadEngine={loadEngine} />);
    const tombol = screen.getByRole('button', { name: 'Cheatsheet' });
    expect(tombol).toHaveAttribute('aria-expanded', 'false');

    const panel = bukaCheatsheet();
    expect(tombol).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('searchbox', { name: 'Cari topik' })).toHaveFocus();
    expect(judulTopik(panel)).toHaveLength(21);

    fireEvent.keyDown(screen.getByRole('searchbox'), { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(tombol).toHaveFocus();
  });

  it('bisa dibuka dari halaman materi dan ditutup dengan tombol tutup', () => {
    render(<LessonPage materi={select} loadEngine={loadEngine} />);
    bukaCheatsheet();
    fireEvent.click(screen.getByRole('button', { name: 'Tutup cheatsheet' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Cheatsheet' })).toHaveFocus();
  });

  it('mencari "group" menampilkan GROUP BY dan HAVING, tidak peka huruf besar-kecil', async () => {
    render(<CheatsheetPanel onTutup={() => {}} />);
    const panel = screen.getByRole('dialog');
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'GROUP' } });
    await waitFor(() => expect(judulTopik(panel)[0]).toBe('GROUP BY'));
    expect(judulTopik(panel)).toContain('HAVING');
    expect(judulTopik(panel)).not.toContain('SELECT');

    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'tidakadaapa2' } });
    expect(await within(panel).findByText(/Tidak ada topik/)).toBeInTheDocument();
  });

  it('"Salin ke editor" mengisi editor yang terakhir difokus', async () => {
    render(<Playground loadEngine={loadEngine} />);
    const konten = screen.getByRole('textbox', { name: 'Editor SQL playground' });
    fireEvent.focus(konten);

    const panel = bukaCheatsheet();
    expect(within(panel).getByText('Editor SQL playground')).toBeInTheDocument();
    fireEvent.click(within(panel).getByRole('button', { name: 'Salin ke editor: Semua kolom' }));

    expect(editorView(konten).state.doc.toString()).toBe('SELECT * FROM kategori;');
    expect(within(panel).getByText(/disalin ke Editor SQL playground/)).toBeInTheDocument();

    // Isi yang disalin ikut dijalankan oleh tombol Jalankan (onChange playground terpanggil).
    const jalankan = screen.getByRole('button', { name: 'Jalankan' });
    await waitFor(() => expect(jalankan).toBeEnabled(), { timeout: 5000 });
    fireEvent.click(jalankan);
    expect(await screen.findByText('6 baris', { selector: '.hasil-info' })).toBeInTheDocument();
  });

  it('tanpa editor aktif, tombol menyalin ke clipboard', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText } });
    render(<CheatsheetPanel onTutup={() => {}} />);

    expect(screen.getByText(/Belum ada editor dipilih/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Salin teks: Semua kolom' }));
    expect(writeText).toHaveBeenCalledWith('SELECT * FROM kategori;');
    expect(await screen.findByText(/disalin ke clipboard/)).toBeInTheDocument();
  });

  it('pesan gagal menyalin tampil sebagai error, dan wadah status selalu ada', async () => {
    const writeText = vi.fn().mockRejectedValue(new Error('ditolak'));
    vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText } });
    render(<CheatsheetPanel onTutup={() => {}} />);
    const status = document.querySelector('.cheatsheet-pesan')!;
    expect(status).toHaveAttribute('role', 'status');
    expect(status).toBeEmptyDOMElement();

    fireEvent.click(screen.getByRole('button', { name: 'Salin teks: Semua kolom' }));
    expect(await screen.findByText(/Gagal menyalin/)).toBe(status);
    expect(status).toHaveClass('gagal');
  });

  it('pesan lama hilang saat tujuan salin berganti', () => {
    render(<LessonPage materi={select} loadEngine={loadEngine} />);
    fireEvent.focus(screen.getByRole('textbox', { name: 'Editor SQL latihan 1' }));
    const panel = bukaCheatsheet();
    fireEvent.click(within(panel).getByRole('button', { name: 'Salin ke editor: Semua kolom' }));
    expect(within(panel).getByText(/disalin ke Editor SQL latihan 1/)).toBeInTheDocument();

    fireEvent.focus(screen.getByRole('textbox', { name: 'Editor SQL latihan 2' }));
    expect(within(panel).getByText('Editor SQL latihan 2')).toBeInTheDocument();
    expect(panel.querySelector('.cheatsheet-pesan')).toBeEmptyDOMElement();
  });

  it('editor yang sudah dibuang tidak lagi jadi tujuan salin', () => {
    const { unmount } = render(<Playground loadEngine={loadEngine} />);
    fireEvent.focus(screen.getByRole('textbox', { name: 'Editor SQL playground' }));
    unmount();
    render(<CheatsheetPanel onTutup={() => {}} />);
    expect(screen.getByText(/Belum ada editor dipilih/)).toBeInTheDocument();
  });
});

describe('Cheatsheet di HP (laci bawah, modal)', () => {
  beforeEach(() => {
    // Lebar layar di bawah 960 px.
    vi.stubGlobal(
      'matchMedia',
      (query: string) =>
        ({
          matches: false,
          media: query,
          addEventListener: () => {},
          removeEventListener: () => {},
        }) as unknown as MediaQueryList,
    );
  });

  it('laci bersifat modal dan mengunci gulir halaman; gulir pulih saat ditutup', () => {
    document.body.style.overflow = 'auto';
    render(<Playground loadEngine={loadEngine} />);
    const panel = bukaCheatsheet();
    expect(panel).toHaveAttribute('aria-modal', 'true');
    expect(document.body.style.overflow).toBe('hidden');

    fireEvent.click(document.querySelector('.cheatsheet-latar')!);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(document.body.style.overflow).toBe('auto');
    expect(screen.getByRole('button', { name: 'Cheatsheet' })).toHaveFocus();
  });

  it('gulir halaman pulih saat laci dibuang bersama halamannya', () => {
    document.body.style.overflow = '';
    const { unmount } = render(<Playground loadEngine={loadEngine} />);
    bukaCheatsheet();
    expect(document.body.style.overflow).toBe('hidden');
    unmount();
    expect(document.body.style.overflow).toBe('');
  });

  it('Tab berputar di dalam laci, juga bila fokus jatuh ke body', () => {
    render(<Playground loadEngine={loadEngine} />);
    const panel = bukaCheatsheet();
    const tombol = within(panel).getAllByRole('button');
    const pertama = within(panel).getByRole('button', { name: 'Tutup cheatsheet' });
    const terakhir = tombol[tombol.length - 1];

    terakhir.focus();
    fireEvent.keyDown(terakhir, { key: 'Tab' });
    expect(pertama).toHaveFocus();

    fireEvent.keyDown(pertama, { key: 'Tab', shiftKey: true });
    expect(terakhir).toHaveFocus();

    // Fokus jatuh ke body (mis. setelah mengetuk teks di laci).
    (document.activeElement as HTMLElement).blur();
    expect(document.body).toHaveFocus();
    fireEvent.keyDown(document.body, { key: 'Tab' });
    expect(pertama).toHaveFocus();
  });

  it('Escape menutup laci walau fokus ada di body', () => {
    render(<Playground loadEngine={loadEngine} />);
    bukaCheatsheet();
    (document.activeElement as HTMLElement).blur();
    fireEvent.keyDown(document.body, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Cheatsheet' })).toHaveFocus();
  });

  it('laci tertutup setelah menyalin ke editor, dan fokus pindah ke editor', () => {
    render(<Playground loadEngine={loadEngine} />);
    const konten = screen.getByRole('textbox', { name: 'Editor SQL playground' });
    fireEvent.focus(konten);
    const panel = bukaCheatsheet();
    fireEvent.click(within(panel).getByRole('button', { name: 'Salin ke editor: Semua kolom' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(editorView(konten).state.doc.toString()).toBe('SELECT * FROM kategori;');
    expect(screen.getByRole('button', { name: 'Cheatsheet' })).not.toHaveFocus();
  });
});
