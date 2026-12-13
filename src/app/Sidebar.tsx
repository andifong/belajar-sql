import { useEffect, useId, useRef, useState } from 'react';
import { MATERI, nomorMateri, type Lesson, type Level } from '../content';
import { cari } from '../lib/search';
import { hitungProgres, statusMateri } from '../lib/progress/derive';
import { useProgres } from '../features/dashboard/progres';
import { TandaStatus } from '../features/dashboard/TandaStatus';
import { LABEL_LEVEL } from '../features/lessons/LessonIndex';
import { Ikon, type NamaIkon } from './Ikon';
import type { Route } from './route';

const NAV: { page: Route['page']; label: string; href: string; ikon: NamaIkon }[] = [
  { page: 'dashboard', label: 'Dashboard', href: '#/', ikon: 'rumah' },
  { page: 'materi', label: 'Materi', href: '#/materi', ikon: 'buku' },
  { page: 'playground', label: 'Playground', href: '#/playground', ikon: 'kode' },
  { page: 'tabel', label: 'Tabel', href: '#/tabel', ikon: 'tabel' },
];

const LEVEL: Level[] = ['dasar', 'menengah', 'lanjutan'];

type Props = {
  id: string;
  route: Route;
  /** Hanya ikon (laptop, sidebar dikecilkan). */
  ringkas: boolean;
  /** Dipanggil saat sebuah tautan diklik (di HP: menutup laci). */
  onNavigasi: () => void;
  /** Diisi di HP: menampilkan tombol tutup di dalam laci. */
  onTutup?: () => void;
};

/** Sidebar aplikasi: menu utama, lalu daftar materi per level yang bisa dilipat dan dicari. */
export function Sidebar({ id, route, ringkas, onNavigasi, onTutup }: Props) {
  return (
    <aside id={id} className={ringkas ? 'sidebar ringkas' : 'sidebar'}>
      <div className="sidebar-kepala">
        <a href="#/" className="brand" aria-label="Belajar SQL, ke Dashboard" onClick={onNavigasi}>
          <span className="brand-mark" aria-hidden="true">
            SQL
          </span>
          {!ringkas && <span className="brand-name">Belajar SQL</span>}
        </a>
        {onTutup && (
          <button type="button" className="tombol-ikon" aria-label="Tutup menu" onClick={onTutup}>
            <Ikon nama="x" />
          </button>
        )}
      </div>
      <nav className="sidebar-nav" aria-label="Navigasi utama">
        {NAV.map((item) => (
          <a
            key={item.page}
            href={item.href}
            className="sidebar-tautan"
            aria-current={route.page === item.page ? 'page' : undefined}
            title={ringkas ? item.label : undefined}
            onClick={onNavigasi}
          >
            <Ikon nama={item.ikon} />
            <span className={ringkas ? 'sr-only' : undefined}>{item.label}</span>
          </a>
        ))}
      </nav>
      {!ringkas && (
        <DaftarMateri
          idAktif={route.page === 'materi' ? route.id : undefined}
          onNavigasi={onNavigasi}
        />
      )}
    </aside>
  );
}

function DaftarMateri({ idAktif, onNavigasi }: { idAktif?: string; onNavigasi: () => void }) {
  const data = useProgres();
  const levelAktif = MATERI.find((m) => m.id === idAktif)?.level;
  const [terbuka, setTerbuka] = useState<ReadonlySet<Level>>(
    () => new Set([levelAktif ?? 'dasar']),
  );
  const [query, setQuery] = useState('');
  const idDasar = useId();
  const isiRef = useRef<HTMLDivElement>(null);

  // Pindah ke materi di level lain (mis. lewat tombol Berikutnya): levelnya ikut terbuka.
  useEffect(() => {
    if (levelAktif) setTerbuka((lama) => new Set(lama).add(levelAktif));
  }, [levelAktif]);

  // Materi yang sedang dibuka selalu terlihat. Hanya daftar ini yang digulir, bukan halaman.
  useEffect(() => {
    const isi = isiRef.current;
    const aktif = isi?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!isi || !aktif) return;
    const jarak = aktif.getBoundingClientRect().top - isi.getBoundingClientRect().top;
    if (jarak < 0 || jarak > isi.clientHeight - aktif.offsetHeight) {
      isi.scrollTop += jarak - isi.clientHeight / 2;
    }
  }, [idAktif, terbuka]);

  function lipat(level: Level) {
    const baru = new Set(terbuka);
    if (!baru.delete(level)) baru.add(level);
    setTerbuka(baru);
  }

  const mencari = query.trim() !== '';
  const hasil = mencari
    ? cari(MATERI, query, (m) => ({ judul: m.title, kataKunci: [m.id], isi: [m.apaItu] }))
    : [];

  const butir = (m: Lesson) => (
    <li key={m.id}>
      <a
        href={`#/materi/${m.id}`}
        className="sidebar-materi"
        aria-current={m.id === idAktif ? 'page' : undefined}
        onClick={onNavigasi}
      >
        <span className="sidebar-materi-nomor">{nomorMateri(m.id)}</span>
        <span>{m.title}</span>
        <TandaStatus status={statusMateri(m, data)} />
      </a>
    </li>
  );

  return (
    <nav className="sidebar-belajar" aria-label="Pilih materi">
      <div className="sidebar-cari">
        <Ikon nama="cari" />
        <input
          type="search"
          aria-label="Cari materi"
          placeholder="Cari materi"
          autoComplete="off"
          spellCheck={false}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>
      <p className="sr-only" role="status">
        {mencari ? `${hasil.length} materi ditemukan.` : ''}
      </p>
      <div className="sidebar-belajar-isi" ref={isiRef}>
        {mencari ? (
          hasil.length > 0 ? (
            <ul className="sidebar-daftar">{hasil.map(butir)}</ul>
          ) : (
            <p className="sidebar-kosong">Tidak ada materi untuk “{query.trim()}”.</p>
          )
        ) : (
          LEVEL.map((level) => {
            const daftar = MATERI.filter((m) => m.level === level);
            const buka = terbuka.has(level);
            const idDaftar = `${idDasar}-${level}`;
            return (
              <div key={level}>
                <button
                  type="button"
                  className="sidebar-level"
                  aria-expanded={buka}
                  aria-controls={idDaftar}
                  onClick={() => lipat(level)}
                >
                  <Ikon nama="panah" />
                  <span>{LABEL_LEVEL[level]}</span>
                  <span className="sidebar-level-jumlah">
                    {hitungProgres(daftar, data).materiSelesai}/{daftar.length}
                    <span className="sr-only"> materi selesai</span>
                  </span>
                </button>
                <ul id={idDaftar} className="sidebar-daftar" hidden={!buka}>
                  {daftar.map(butir)}
                </ul>
              </div>
            );
          })
        )}
      </div>
    </nav>
  );
}
