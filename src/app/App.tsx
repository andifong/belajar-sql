import { cariMateri } from '../content';
import { LessonIndex } from '../features/lessons/LessonIndex';
import { LessonPage, MateriTidakDitemukan } from '../features/lessons/LessonPage';
import { TableExplorer } from '../features/explorer/TableExplorer';
import { Playground } from '../features/playground/Playground';
import { useRoute, type Route } from './route';

const NAV: { page: Route['page']; label: string; href: string }[] = [
  { page: 'dashboard', label: 'Dashboard', href: '#/' },
  { page: 'materi', label: 'Materi', href: '#/materi' },
  { page: 'playground', label: 'Playground', href: '#/playground' },
  { page: 'tabel', label: 'Tabel', href: '#/tabel' },
];

/** Membuka tabel lain di penjelajah juga mengubah alamat, supaya bisa dibagikan dan tombol Kembali berfungsi. */
function bukaTabel(nama: string) {
  window.location.hash = `#/tabel/${encodeURIComponent(nama)}`;
}

export function App() {
  const route = useRoute();

  return (
    <div className="app">
      <header className="app-header">
        <div className="app-header-inner">
          <a href="#/" className="brand">
            <span className="brand-mark" aria-hidden="true">
              SQL
            </span>
            <span className="brand-name">Belajar SQL</span>
          </a>
          <nav className="app-nav" aria-label="Navigasi utama">
            {NAV.map((item) => (
              <a
                key={item.page}
                href={item.href}
                aria-current={route.page === item.page ? 'page' : undefined}
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>
      </header>
      <main className="app-main">
        <Page route={route} />
      </main>
    </div>
  );
}

function Page({ route }: { route: Route }) {
  switch (route.page) {
    case 'dashboard':
      return (
        <>
          <header className="page-head">
            <p className="eyebrow">Progres belajar</p>
            <h1>Dashboard</h1>
            <p className="page-lead">
              Ringkasan progres, materi yang sedang dikerjakan, dan lencana.
            </p>
          </header>
          <div className="panel segera">
            <strong>Segera hadir</strong>
            Dashboard dibuat setelah materi dan latihan siap. Sementara itu, coba{' '}
            <a href="#/playground">Playground</a>.
          </div>
        </>
      );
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
  }
}
