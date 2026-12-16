import { useCallback, useEffect, useRef, useState } from 'react';
import { cariMateri } from '../content';
import { LABEL_LEVEL, LessonIndex } from '../features/lessons/LessonIndex';
import { LessonPage, MateriTidakDitemukan } from '../features/lessons/LessonPage';
import { TableExplorer } from '../features/explorer/TableExplorer';
import { Playground } from '../features/playground/Playground';
import { PindahProgres } from '../features/pindah/PindahProgres';
import { Dashboard } from '../features/dashboard/Dashboard';
import { NotifikasiLencana } from '../features/dashboard/NotifikasiLencana';
import { useTersimpan } from '../features/dashboard/progres';
import { Ikon } from './Ikon';
import { Sidebar } from './Sidebar';
import { TombolTema } from './TombolTema';
import { useLayarLaptop } from './useLayarLaptop';
import { useRoute, type Route } from './route';
import './kerangka.css';

/** Pilihan tampilan saja, terpisah dari data progres (`belajar-sql:v1`). */
const KUNCI_SIDEBAR = 'belajar-sql:sidebar';

function bacaRingkas(): boolean {
  try {
    return localStorage.getItem(KUNCI_SIDEBAR) === 'ringkas';
  } catch {
    return false;
  }
}

function simpanRingkas(ringkas: boolean) {
  try {
    localStorage.setItem(KUNCI_SIDEBAR, ringkas ? 'ringkas' : 'lebar');
  } catch {
    // Tanpa localStorage, pilihan ini hanya berlaku sampai halaman dimuat ulang.
  }
}

/** Membuka tabel lain di penjelajah juga mengubah alamat, supaya bisa dibagikan dan tombol Kembali berfungsi. */
function bukaTabel(nama: string) {
  window.location.hash = `#/tabel/${encodeURIComponent(nama)}`;
}

export function App() {
  const route = useRoute();
  const laptop = useLayarLaptop();
  const tersimpan = useTersimpan();
  const [ringkas, setRingkas] = useState(bacaRingkas);
  const [laciDiminta, setLaci] = useState(false);
  const laci = laciDiminta && !laptop;
  const tombolRef = useRef<HTMLButtonElement>(null);
  const mainRef = useRef<HTMLElement>(null);
  const laciRef = useRef<HTMLDivElement>(null);

  const alihkan = useCallback(() => {
    if (laptop) {
      setRingkas(!ringkas);
      simpanRingkas(!ringkas);
    } else {
      setLaci(!laci);
      // Laci baru saja ditutup: fokus kembali ke tombol pembukanya.
      if (laci) requestAnimationFrame(() => tombolRef.current?.focus());
    }
  }, [laptop, ringkas, laci]);

  // Pintasan Ctrl/Cmd+B, dan Escape untuk menutup laci di HP.
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.defaultPrevented) return;
      const pintasan =
        (e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'b';
      // Laci cheatsheet di HP bersifat modal: menu tidak boleh terbuka di belakangnya.
      const adaModal = document.querySelector('[aria-modal="true"]:not(.sidebar-laci)') !== null;
      if ((pintasan && !adaModal) || (laci && e.key === 'Escape')) {
        e.preventDefault();
        alihkan();
      }
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [alihkan, laci]);

  // Laci menutupi halaman: fokus masuk ke laci dan halaman di belakangnya tidak ikut tergulir.
  useEffect(() => {
    if (!laci) return;
    laciRef.current?.focus();
    const sebelumnya = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = sebelumnya;
    };
  }, [laci]);

  // Pindah layar ke ukuran laptop menutup laci, supaya tidak muncul lagi saat layar mengecil.
  useEffect(() => {
    if (laptop) setLaci(false);
  }, [laptop]);

  function setelahNavigasi() {
    if (!laci) return;
    setLaci(false);
    requestAnimationFrame(() => {
      // Halaman materi memfokuskan judulnya sendiri; jangan rebut fokusnya.
      if (document.activeElement === document.body) mainRef.current?.focus({ preventScroll: true });
    });
  }

  const terbuka = laptop ? !ringkas : laci;

  return (
    <div className={ringkas ? 'app sidebar-ringkas' : 'app'}>
      {laptop && (
        <Sidebar id="sidebar" route={route} ringkas={ringkas} onNavigasi={setelahNavigasi} />
      )}
      {laci && (
        <>
          <div className="sidebar-latar" aria-hidden="true" onClick={alihkan} />
          <div
            ref={laciRef}
            className="sidebar-laci"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            tabIndex={-1}
          >
            <Sidebar
              id="sidebar"
              route={route}
              ringkas={false}
              onNavigasi={setelahNavigasi}
              onTutup={alihkan}
            />
          </div>
        </>
      )}
      {/* inert: selama laci terbuka, isi halaman tidak bisa difokus atau diklik. */}
      <div className="app-isi" inert={laci}>
        <header className="topbar">
          <button
            ref={tombolRef}
            type="button"
            className="tombol-ikon"
            aria-label={laptop ? 'Sidebar' : 'Menu'}
            aria-expanded={terbuka}
            aria-controls={laptop || laci ? 'sidebar' : undefined}
            title={laptop ? `${ringkas ? 'Buka' : 'Kecilkan'} sidebar (Ctrl+B)` : undefined}
            onClick={alihkan}
          >
            <Ikon nama={laptop ? 'sidebar' : 'menu'} />
          </button>
          <JejakLokasi route={route} />
          <TombolTema />
        </header>
        <main className="app-main" ref={mainRef} tabIndex={-1}>
          {!tersimpan && (
            <p className="peringatan-simpan">
              Progres tidak bisa disimpan di browser ini, jadi akan hilang saat halaman ditutup.
              Biasanya karena mode penyamaran atau penyimpanan situs diblokir.
            </p>
          )}
          <Page route={route} />
        </main>
      </div>
      <NotifikasiLencana />
    </div>
  );
}

/** Jejak lokasi di bar atas, mis. "Materi › Menengah › HAVING". */
function JejakLokasi({ route }: { route: Route }) {
  let induk: { label: string; href?: string }[] = [];
  let sini: string;
  switch (route.page) {
    case 'dashboard':
      sini = 'Dashboard';
      break;
    case 'playground':
      sini = 'Playground';
      break;
    case 'materi': {
      const materi = route.id ? cariMateri(route.id) : undefined;
      if (route.id) induk = [{ label: 'Materi', href: '#/materi' }];
      if (materi) induk.push({ label: LABEL_LEVEL[materi.level] });
      sini = materi?.title ?? (route.id ? 'Tidak ditemukan' : 'Materi');
      break;
    }
    case 'pindah':
      induk = [{ label: 'Dashboard', href: '#/' }];
      sini = 'Pindahkan progres';
      break;
    case 'tabel':
      if (route.tabel) induk = [{ label: 'Tabel', href: '#/tabel' }];
      sini = route.tabel ?? 'Tabel';
      break;
  }
  return (
    <nav className="jejak" aria-label="Jejak lokasi">
      <ol>
        {induk.map((b) => (
          <li key={b.label} className="jejak-induk">
            {b.href ? <a href={b.href}>{b.label}</a> : b.label}
            <Ikon nama="panah" />
          </li>
        ))}
        <li aria-current="page">{sini}</li>
      </ol>
    </nav>
  );
}

function Page({ route }: { route: Route }) {
  switch (route.page) {
    case 'dashboard':
      return <Dashboard />;
    case 'materi': {
      if (!route.id) return <LessonIndex />;
      const materi = cariMateri(route.id);
      // key: pindah materi membuat halaman baru (editor, hasil, dan sorotan latihan mulai dari awal).
      return materi ? (
        <LessonPage key={materi.id} materi={materi} />
      ) : (
        <MateriTidakDitemukan id={route.id} />
      );
    }
    case 'playground':
      return <Playground />;
    case 'tabel':
      return <TableExplorer tabelAwal={route.tabel} onPilih={bukaTabel} />;
    case 'pindah':
      return <PindahProgres kode={route.kode} />;
  }
}
