import { fireEvent, render, screen, within } from '@testing-library/react';
import { EditorView } from '@codemirror/view';
import { useState } from 'react';
import initSqlJs, { type SqlJsStatic } from 'sql.js';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import type { Latihan } from '../../src/content';
import { Exercise } from '../../src/features/lessons/Exercise';
import { Hints, type TingkatPetunjuk } from '../../src/features/lessons/Hints';

let SQL: SqlJsStatic;

beforeAll(async () => {
  SQL = await initSqlJs();
});

const latihan: Latihan = {
  id: 'uji-petunjuk',
  jenis: 'select',
  soal: 'Tampilkan semua kolom dari tabel `kategori`.',
  kunci: 'SELECT * FROM kategori;',
  cekUrutan: false,
  petunjuk: ['Ambil dari tabel `kategori`.', 'Pakai `SELECT *` lalu `FROM`.'],
};

const tombol = (nama: string) => screen.getByRole('button', { name: nama });

/** Hints terkontrol dengan state sendiri, seperti cara Exercise memakainya. */
function HintsUji({ onSalin = () => {} }: { onSalin?: (sql: string) => void }) {
  const [dibuka, setDibuka] = useState<TingkatPetunjuk>(0);
  return (
    <Hints
      idDasar="uji"
      petunjuk={latihan.petunjuk}
      kunci={latihan.kunci}
      dibuka={dibuka}
      onBuka={setDibuka}
      onSalin={onSalin}
    />
  );
}

describe('Hints', () => {
  it('terbuka berurutan: Petunjuk 1 → Petunjuk 2 → Lihat jawaban', () => {
    render(<HintsUji />);
    expect(tombol('Petunjuk 1')).toHaveAttribute('aria-disabled', 'false');
    expect(tombol('Petunjuk 2')).toHaveAttribute('aria-disabled', 'true');
    expect(tombol('Lihat jawaban')).toHaveAttribute('aria-disabled', 'true');
    expect(screen.queryByText(/Ambil dari tabel/)).toBeNull();

    fireEvent.click(tombol('Petunjuk 1'));
    expect(screen.getByText(/Ambil dari tabel/)).toBeVisible();
    expect(tombol('Petunjuk 2')).toHaveAttribute('aria-disabled', 'false');
    expect(tombol('Lihat jawaban')).toHaveAttribute('aria-disabled', 'true');

    fireEvent.click(tombol('Petunjuk 2'));
    expect(screen.getByText(/lalu/)).toBeVisible();
    expect(tombol('Lihat jawaban')).toHaveAttribute('aria-disabled', 'false');
  });

  it('tombol yang terkunci tetap bisa difokus, tapi diklik tidak membuka apa-apa', () => {
    render(<HintsUji />);
    const t2 = tombol('Petunjuk 2');
    expect(t2).toBeEnabled();
    t2.focus();
    expect(t2).toHaveFocus();
    fireEvent.click(t2);
    fireEvent.click(tombol('Lihat jawaban'));
    expect(screen.queryByText(/lalu/)).toBeNull();
    expect(screen.queryByText(/Yakin\?/)).toBeNull();
    expect(t2).toHaveAttribute('aria-expanded', 'false');
  });

  it('aria-expanded dan aria-controls, fokus pindah ke isi yang baru terbuka', () => {
    render(<HintsUji />);
    const t1 = tombol('Petunjuk 1');
    expect(t1).toHaveAttribute('aria-expanded', 'false');
    const isi = document.getElementById(t1.getAttribute('aria-controls')!);
    expect(isi).not.toBeNull();

    fireEvent.click(t1);
    expect(t1).toHaveAttribute('aria-expanded', 'true');
    expect(isi).toHaveFocus();
    expect(isi).toHaveTextContent('Ambil dari tabel kategori.');
    expect(within(isi!).getByText('kategori', { selector: 'code' })).toBeInTheDocument();
  });

  it('petunjuk yang sudah dibuka bisa disembunyikan dan dibuka lagi tanpa mengunci yang berikutnya', () => {
    render(<HintsUji />);
    fireEvent.click(tombol('Petunjuk 1'));
    fireEvent.click(tombol('Petunjuk 1'));
    expect(tombol('Petunjuk 1')).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByText(/Ambil dari tabel/)).not.toBeVisible();
    expect(tombol('Petunjuk 2')).toHaveAttribute('aria-disabled', 'false');
    fireEvent.click(tombol('Petunjuk 1'));
    expect(screen.getByText(/Ambil dari tabel/)).toBeVisible();
  });

  it('Lihat jawaban meminta konfirmasi; Batal tidak membuka jawaban', () => {
    render(<HintsUji />);
    fireEvent.click(tombol('Petunjuk 1'));
    fireEvent.click(tombol('Petunjuk 2'));
    fireEvent.click(tombol('Lihat jawaban'));

    expect(screen.getByText(/Yakin\? Coba sekali lagi dulu/)).toHaveFocus();
    expect(screen.queryByText('SELECT * FROM kategori;')).toBeNull();

    fireEvent.click(tombol('Batal'));
    expect(screen.queryByText(/Yakin\?/)).toBeNull();
    expect(screen.queryByText('SELECT * FROM kategori;')).toBeNull();
    expect(tombol('Lihat jawaban')).toHaveFocus();
    expect(tombol('Lihat jawaban')).toHaveAttribute('aria-expanded', 'false');
  });

  it('Escape di konfirmasi sama dengan Batal', () => {
    render(<HintsUji />);
    fireEvent.click(tombol('Petunjuk 1'));
    fireEvent.click(tombol('Petunjuk 2'));
    fireEvent.click(tombol('Lihat jawaban'));
    fireEvent.keyDown(screen.getByText(/Yakin\?/), { key: 'Escape' });
    expect(screen.queryByText(/Yakin\?/)).toBeNull();
    expect(tombol('Lihat jawaban')).toHaveFocus();
  });

  it('Ya menampilkan jawaban sebagai kode, dan Salin ke editor mengirim kunci', () => {
    const onSalin = vi.fn();
    render(<HintsUji onSalin={onSalin} />);
    fireEvent.click(tombol('Petunjuk 1'));
    fireEvent.click(tombol('Petunjuk 2'));
    fireEvent.click(tombol('Lihat jawaban'));
    fireEvent.click(tombol('Ya, lihat jawaban'));

    const kode = screen.getByText('SELECT * FROM kategori;');
    expect(kode.tagName).toBe('CODE');
    expect(kode.closest('[tabindex="-1"]')).toHaveFocus();
    expect(tombol('Lihat jawaban')).toHaveAttribute('aria-expanded', 'true');

    fireEvent.click(tombol('Salin ke editor'));
    expect(onSalin).toHaveBeenCalledWith('SELECT * FROM kategori;');
  });

  it('petunjuk dari kunjungan sebelumnya tersembunyi dulu, tetapi tidak terkunci', () => {
    render(
      <Hints
        idDasar="uji"
        petunjuk={latihan.petunjuk}
        kunci={latihan.kunci}
        dibuka={3}
        onBuka={() => {}}
        onSalin={() => {}}
      />,
    );
    expect(screen.getByText(/Ambil dari tabel/)).not.toBeVisible();
    expect(screen.getByText('SELECT * FROM kategori;')).not.toBeVisible();
    // Tidak mencuri fokus saat pertama tampil.
    expect(document.body).toHaveFocus();
    // Dibuka lagi langsung tampil, tanpa konfirmasi.
    fireEvent.click(screen.getByRole('button', { name: 'Lihat jawaban' }));
    expect(screen.getByText('SELECT * FROM kategori;')).toBeVisible();
  });
});

/** Exercise di dalam pembungkus yang menyimpan status selesai, seperti LessonPage. */
function LatihanUji({
  onBenar,
  onPetunjukDibuka,
}: {
  onBenar?: (info: { dibantu: boolean }) => void;
  onPetunjukDibuka?: (tingkat: number) => void;
}) {
  const [selesai, setSelesai] = useState(false);
  return (
    <Exercise
      latihan={latihan}
      nomor={1}
      SQL={SQL}
      selesai={selesai}
      onPetunjukDibuka={onPetunjukDibuka}
      onBenar={(info) => {
        setSelesai(true);
        onBenar?.(info);
      }}
    />
  );
}

function editorDi(kotak: HTMLElement) {
  return EditorView.findFromDOM(kotak.querySelector('.cm-editor') as HTMLElement)!;
}

function isiEditor(kotak: HTMLElement, teks: string) {
  const view = editorDi(kotak);
  view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: teks } });
}

function bukaJawaban(kotak: HTMLElement) {
  const t = (nama: string) => within(kotak).getByRole('button', { name: nama });
  fireEvent.click(t('Petunjuk 1'));
  fireEvent.click(t('Petunjuk 2'));
  fireEvent.click(t('Lihat jawaban'));
  fireEvent.click(t('Ya, lihat jawaban'));
}

describe('Exercise dengan petunjuk', () => {
  it('Salin ke editor mengisi editor latihan dengan jawaban', () => {
    render(<LatihanUji />);
    const kotak = screen.getByRole('region', { name: /Latihan 1/ });
    bukaJawaban(kotak);
    fireEvent.click(within(kotak).getByRole('button', { name: 'Salin ke editor' }));
    expect(editorDi(kotak).state.doc.toString()).toBe('SELECT * FROM kategori;');
  });

  it('benar setelah melihat jawaban → lencana "dibantu", bukan "Selesai" biasa', async () => {
    const onBenar = vi.fn();
    const onPetunjukDibuka = vi.fn();
    render(<LatihanUji onBenar={onBenar} onPetunjukDibuka={onPetunjukDibuka} />);
    const kotak = screen.getByRole('region', { name: /Latihan 1/ });
    bukaJawaban(kotak);
    expect(onPetunjukDibuka.mock.calls.map((c) => c[0])).toEqual([1, 2, 3]);

    fireEvent.click(within(kotak).getByRole('button', { name: 'Salin ke editor' }));
    fireEvent.click(within(kotak).getByRole('button', { name: 'Cek jawaban' }));
    expect(await within(kotak).findByText(/Benar!/)).toBeInTheDocument();
    expect(onBenar).toHaveBeenCalledWith({ dibantu: true });
    const kepala = within(kotak).getByRole('heading', { name: /Latihan 1/ }).parentElement!;
    expect(kepala).toHaveTextContent('Selesai (dibantu)');
  });

  it('benar setelah petunjuk 1 dan 2 saja tetap "Selesai" biasa', async () => {
    const onBenar = vi.fn();
    render(<LatihanUji onBenar={onBenar} />);
    const kotak = screen.getByRole('region', { name: /Latihan 1/ });
    fireEvent.click(within(kotak).getByRole('button', { name: 'Petunjuk 1' }));
    fireEvent.click(within(kotak).getByRole('button', { name: 'Petunjuk 2' }));
    isiEditor(kotak, 'SELECT * FROM kategori;');
    fireEvent.click(within(kotak).getByRole('button', { name: 'Cek jawaban' }));
    expect(await within(kotak).findByText(/Benar!/)).toBeInTheDocument();
    expect(onBenar).toHaveBeenCalledWith({ dibantu: false });
    expect(kotak).toHaveTextContent('Selesai');
    expect(kotak).not.toHaveTextContent('dibantu');
  });

  it('sudah benar sendiri lalu melihat jawaban → tidak berubah menjadi dibantu', async () => {
    const onBenar = vi.fn();
    render(<LatihanUji onBenar={onBenar} />);
    const kotak = screen.getByRole('region', { name: /Latihan 1/ });
    isiEditor(kotak, 'SELECT * FROM kategori;');
    fireEvent.click(within(kotak).getByRole('button', { name: 'Cek jawaban' }));
    expect(await within(kotak).findByText(/Benar!/)).toBeInTheDocument();

    bukaJawaban(kotak);
    fireEvent.click(within(kotak).getByRole('button', { name: 'Cek jawaban' }));
    expect(onBenar).toHaveBeenLastCalledWith({ dibantu: false });
    expect(kotak).not.toHaveTextContent('dibantu');
  });

  it('kontrak T11: petunjukAwal={3} lalu benar → dibantu', async () => {
    const onBenar = vi.fn();
    render(<Exercise latihan={latihan} nomor={1} SQL={SQL} petunjukAwal={3} onBenar={onBenar} />);
    const kotak = screen.getByRole('region', { name: /Latihan 1/ });
    // Jawaban dari kunjungan sebelumnya tersembunyi dulu, dan bisa dibuka lagi tanpa konfirmasi.
    expect(within(kotak).getByText('SELECT * FROM kategori;')).not.toBeVisible();
    fireEvent.click(within(kotak).getByRole('button', { name: 'Lihat jawaban' }));
    expect(within(kotak).getByText('SELECT * FROM kategori;')).toBeVisible();
    isiEditor(kotak, 'SELECT * FROM kategori;');
    fireEvent.click(within(kotak).getByRole('button', { name: 'Cek jawaban' }));
    expect(await within(kotak).findByText(/Benar!/)).toBeInTheDocument();
    expect(onBenar).toHaveBeenCalledWith({ dibantu: true });
  });

  it('kontrak T11: dibantuAwal + selesai menampilkan "Selesai (dibantu)"', () => {
    render(<Exercise latihan={latihan} nomor={1} SQL={SQL} selesai dibantuAwal />);
    const kotak = screen.getByRole('region', { name: /Latihan 1/ });
    expect(kotak).toHaveTextContent('Selesai (dibantu)');
  });

  it('kontrak T11: petunjukAwal={3} + selesai (tanpa dibantu) lalu benar → tidak dibantu', async () => {
    const onBenar = vi.fn();
    render(
      <Exercise latihan={latihan} nomor={1} SQL={SQL} selesai petunjukAwal={3} onBenar={onBenar} />,
    );
    const kotak = screen.getByRole('region', { name: /Latihan 1/ });
    isiEditor(kotak, 'SELECT * FROM kategori;');
    fireEvent.click(within(kotak).getByRole('button', { name: 'Cek jawaban' }));
    expect(await within(kotak).findByText(/Benar!/)).toBeInTheDocument();
    expect(onBenar).toHaveBeenCalledWith({ dibantu: false });
    expect(kotak).not.toHaveTextContent('dibantu');
  });
});
