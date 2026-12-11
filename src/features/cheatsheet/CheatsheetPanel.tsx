import {
  useDeferredValue,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
} from 'react';
import { CHEATSHEET, dokumenTopik, type TopikCheatsheet } from '../../content/cheatsheet';
import { cari } from '../../lib/search';
import { Ikon } from '../../app/Ikon';
import { TeksKode } from '../../app/TeksKode';
import { useEditorAktif, type EditorTerdaftar } from '../editor/editorAktif';
import './cheatsheet.css';

/** Lebar layar mulai dari mana cheatsheet tampil sebagai panel samping (bukan laci bawah). */
const MEDIA_LAPTOP = '(min-width: 960px)';

function langgananMedia(p: () => void) {
  const mq = window.matchMedia?.(MEDIA_LAPTOP);
  mq?.addEventListener('change', p);
  return () => mq?.removeEventListener('change', p);
}

/** True di laptop (panel samping), false di HP (laci bawah). Tanpa matchMedia dianggap laptop. */
function useLayarLaptop(): boolean {
  return useSyncExternalStore(
    langgananMedia,
    () => window.matchMedia?.(MEDIA_LAPTOP).matches ?? true,
    () => true,
  );
}

const SELEKTOR_FOKUS =
  'a[href], button:not([disabled]), input:not([disabled]), textarea, select, [tabindex]:not([tabindex="-1"])';

/**
 * Tombol pembuka cheatsheet beserta panelnya. Taruh satu di halaman yang punya editor SQL
 * (halaman materi dan playground). Tombolnya melayang di pojok kanan bawah supaya selalu terjangkau.
 */
export function Cheatsheet() {
  const [terbuka, setTerbuka] = useState(false);
  const tombolRef = useRef<HTMLButtonElement>(null);
  const idPanel = useId();
  const fokusKeTombol = useRef(false);

  /** Menutup panel. `kembalikanFokus: false` dipakai bila fokus sudah dipindah ke editor. */
  function tutup(kembalikanFokus = true) {
    fokusKeTombol.current = kembalikanFokus;
    setTerbuka(false);
  }

  // Fokus dikembalikan setelah render, karena di HP tombolnya baru terlihat lagi setelah panel tertutup.
  useEffect(() => {
    if (!terbuka && fokusKeTombol.current) {
      fokusKeTombol.current = false;
      tombolRef.current?.focus();
    }
  }, [terbuka]);

  return (
    <>
      <button
        ref={tombolRef}
        type="button"
        className="cheatsheet-buka"
        aria-expanded={terbuka}
        aria-controls={terbuka ? idPanel : undefined}
        onClick={() => (terbuka ? tutup() : setTerbuka(true))}
      >
        <Ikon nama="kode" />
        Cheatsheet
      </button>
      {terbuka && <CheatsheetPanel id={idPanel} onTutup={tutup} />}
    </>
  );
}

/** Pesan hasil menyalin, beserta tujuan salin saat pesan dibuat. */
type Pesan = { teks: string; gagal: boolean; editor: EditorTerdaftar | null };

type PropsPanel = {
  id?: string;
  /** Dipanggil saat panel minta ditutup (tombol tutup, Escape, klik latar, atau setelah menyalin di HP). */
  onTutup: (kembalikanFokus?: boolean) => void;
};

/**
 * Panel cheatsheet: panel samping di laptop (tidak menghalangi halaman) dan laci bawah di HP
 * (modal: latar digelapkan, fokus tertahan di dalam laci).
 */
export function CheatsheetPanel({ id, onTutup }: PropsPanel) {
  const [query, setQuery] = useState('');
  const queryTertunda = useDeferredValue(query);
  const [pesan, setPesan] = useState<Pesan | null>(null);
  const editor = useEditorAktif();
  // Pesan hanya berlaku untuk tujuan salin saat pesan itu dibuat; bila editor berganti, pesan hilang.
  const pesanTampil = pesan && pesan.editor === editor ? pesan : null;
  const laptop = useLayarLaptop();
  const panelRef = useRef<HTMLDivElement>(null);
  const cariRef = useRef<HTMLInputElement>(null);
  const idJudul = useId();
  const idCari = useId();

  const hasil = cari(CHEATSHEET, queryTertunda, dokumenTopik);

  // Saat dibuka, fokus langsung ke kotak pencarian.
  useEffect(() => {
    cariRef.current?.focus();
  }, []);

  // Laci di HP menutupi halaman: halaman di belakangnya tidak ikut tergulir.
  useEffect(() => {
    if (laptop) return;
    const sebelumnya = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = sebelumnya;
    };
  }, [laptop]);

  const tutupRef = useRef(onTutup);
  tutupRef.current = onTutup;

  // Di HP laci bersifat modal. Tombol didengarkan di document (bukan hanya di panel), supaya Escape
  // dan Tab tetap tertangani walau fokus jatuh ke body (mis. setelah mengetuk teks di laci).
  useEffect(() => {
    if (laptop) return;
    function onKeyDownDokumen(e: globalThis.KeyboardEvent) {
      const panel = panelRef.current;
      if (!panel) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        tutupRef.current();
        return;
      }
      if (e.key !== 'Tab') return;
      const bisaFokus = [...panel.querySelectorAll<HTMLElement>(SELEKTOR_FOKUS)];
      const pertama = bisaFokus[0];
      const terakhir = bisaFokus[bisaFokus.length - 1];
      const aktif = document.activeElement;
      if (!aktif || !panel.contains(aktif)) {
        // Fokus di luar laci: bawa kembali ke dalam.
        e.preventDefault();
        (e.shiftKey ? terakhir : pertama)?.focus();
      } else if (e.shiftKey && aktif === pertama) {
        e.preventDefault();
        terakhir?.focus();
      } else if (!e.shiftKey && aktif === terakhir) {
        e.preventDefault();
        pertama?.focus();
      }
    }
    document.addEventListener('keydown', onKeyDownDokumen);
    return () => document.removeEventListener('keydown', onKeyDownDokumen);
  }, [laptop]);

  /** Laptop (panel non-modal): Escape hanya menutup bila fokus ada di dalam panel. */
  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (laptop && e.key === 'Escape') {
      e.stopPropagation();
      onTutup();
    }
  }

  async function salin(sql: string, judulContoh: string) {
    if (editor) {
      editor.setValue(sql);
      setPesan({
        teks: `"${judulContoh}" disalin ke ${editor.label}. Tekan Ctrl+Z (Cmd+Z di Mac) di editor untuk membatalkan.`,
        gagal: false,
        editor,
      });
      // Di HP laci menutupi editor, jadi ditutup; fokus sudah pindah ke editor.
      if (!laptop) onTutup(false);
      return;
    }
    try {
      await navigator.clipboard.writeText(sql);
      setPesan({
        teks: `"${judulContoh}" disalin ke clipboard. Tempel di editor dengan Ctrl+V (Cmd+V di Mac).`,
        gagal: false,
        editor: null,
      });
    } catch {
      setPesan({
        teks: 'Gagal menyalin ke clipboard. Pilih teks contohnya lalu salin secara manual.',
        gagal: true,
        editor: null,
      });
    }
  }

  return (
    <>
      {!laptop && <div className="cheatsheet-latar" onClick={() => onTutup()} aria-hidden="true" />}
      <div
        ref={panelRef}
        id={id}
        className="cheatsheet"
        role="dialog"
        aria-modal={laptop ? undefined : true}
        aria-labelledby={idJudul}
        onKeyDown={onKeyDown}
      >
        <div className="cheatsheet-kepala">
          <h2 id={idJudul}>Cheatsheet SQL</h2>
          <button
            type="button"
            className="cheatsheet-tutup"
            aria-label="Tutup cheatsheet"
            title="Tutup (Esc)"
            onClick={() => onTutup()}
          >
            <Ikon nama="x" />
          </button>
        </div>

        <div className="cheatsheet-alat">
          <label className="cheatsheet-label" htmlFor={idCari}>
            Cari topik
          </label>
          <input
            ref={cariRef}
            id={idCari}
            className="cheatsheet-cari"
            type="search"
            placeholder="mis. group, join, tanggal"
            autoComplete="off"
            spellCheck={false}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <p className="cheatsheet-tujuan">
            {editor ? (
              <>
                Contoh disalin ke: <strong>{editor.label}</strong>
              </>
            ) : (
              <>Belum ada editor dipilih. Klik sebuah editor dulu, atau salin ke clipboard.</>
            )}
          </p>
          <p className="sr-only" role="status">
            {query.trim() ? `${hasil.length} topik ditemukan.` : ''}
          </p>
          {/* Selalu ada (kosong bila tidak ada pesan) supaya pesan pertama pun dibacakan. */}
          <p
            className={pesanTampil?.gagal ? 'cheatsheet-pesan gagal' : 'cheatsheet-pesan'}
            role="status"
          >
            {pesanTampil && (
              <>
                <Ikon nama={pesanTampil.gagal ? 'silang' : 'centang'} />
                {pesanTampil.teks}
              </>
            )}
          </p>
        </div>

        <div className="cheatsheet-isi">
          {hasil.length === 0 ? (
            <p className="cheatsheet-kosong">
              Tidak ada topik untuk “{queryTertunda.trim()}”. Coba kata lain, mis. <code>join</code>{' '}
              atau <code>hitung</code>.
            </p>
          ) : (
            hasil.map((t) => (
              <Topik key={t.id} topik={t} adaEditor={editor !== null} onSalin={salin} />
            ))
          )}
        </div>
      </div>
    </>
  );
}

function Topik({
  topik,
  adaEditor,
  onSalin,
}: {
  topik: TopikCheatsheet;
  adaEditor: boolean;
  onSalin: (sql: string, judul: string) => void;
}) {
  const idJudul = useId();
  return (
    <section className="cheatsheet-topik" aria-labelledby={idJudul}>
      <h3 id={idJudul}>{topik.judul}</h3>
      <p className="cheatsheet-ringkas">
        <TeksKode teks={topik.ringkas} />
      </p>
      <pre className="cheatsheet-sintaks">
        <code>{topik.sintaks}</code>
      </pre>
      {topik.contoh.map((c) => (
        <div key={c.judul} className="cheatsheet-contoh">
          <div className="cheatsheet-contoh-bar">
            <span className="cheatsheet-contoh-judul">{c.judul}</span>
            <button
              type="button"
              className="cheatsheet-salin"
              aria-label={`${adaEditor ? 'Salin ke editor' : 'Salin teks'}: ${c.judul}`}
              onClick={() => onSalin(c.sql, c.judul)}
            >
              <Ikon nama="kode" />
              {adaEditor ? 'Salin ke editor' : 'Salin teks'}
            </button>
          </div>
          <pre>
            <code>{c.sql}</code>
          </pre>
        </div>
      ))}
      {topik.catatan && (
        <p className="cheatsheet-catatan">
          <strong>Catatan:</strong> <TeksKode teks={topik.catatan} />
        </p>
      )}
    </section>
  );
}
