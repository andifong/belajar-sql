import { useRoute, type Route } from './route';

const NAV: { page: Route['page']; label: string; href: string }[] = [
  { page: 'dashboard', label: 'Dashboard', href: '#/' },
  { page: 'materi', label: 'Materi', href: '#/materi' },
  { page: 'playground', label: 'Playground', href: '#/playground' },
];

export function App() {
  const route = useRoute();

  return (
    <div className="app">
      <header className="app-header">
        <span className="app-title">Belajar SQL</span>
        <nav aria-label="Navigasi utama">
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
          <h1>Dashboard</h1>
          <p>Progres belajar akan tampil di sini.</p>
        </>
      );
    case 'materi':
      return (
        <>
          <h1>Materi</h1>
          <p>Daftar materi akan tampil di sini.</p>
        </>
      );
    case 'playground':
      return (
        <>
          <h1>Playground</h1>
          <p>Editor SQL bebas akan tampil di sini.</p>
        </>
      );
  }
}
