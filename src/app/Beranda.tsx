import { MATERI } from '../content';
import { Ikon, type NamaIkon } from './Ikon';

const PINTASAN: { href: string; ikon: NamaIkon; judul: string; isi: string }[] = [
  {
    href: '#/materi',
    ikon: 'buku',
    judul: 'Semua materi',
    isi: 'Lihat daftar lengkap dan mulai dari topik mana saja.',
  },
  {
    href: '#/playground',
    ikon: 'kode',
    judul: 'Playground',
    isi: 'Tulis query bebas dengan data toko online contoh.',
  },
  {
    href: '#/tabel',
    ikon: 'tabel',
    judul: 'Tabel contoh',
    isi: 'Lihat struktur dan isi tabel yang dipakai di latihan.',
  },
];

/** Halaman awal sementara: ajakan mulai dan pintasan. Ringkasan progres menyusul di T12. */
export function Beranda() {
  const pertama = MATERI[0];
  const jumlahLatihan = MATERI.reduce((n, m) => n + m.latihan.length, 0);
  return (
    <div className="beranda">
      <header className="page-head">
        <h1>Dashboard</h1>
        <p className="page-lead">
          {MATERI.length} materi dan {jumlahLatihan} latihan SQL, dari dasar sampai lanjutan.
          Semuanya berjalan langsung di browser.
        </p>
      </header>
      <a className="beranda-mulai" href={`#/materi/${pertama.id}`}>
        <span>
          <span className="beranda-mulai-label">Mulai dari materi pertama</span>
          <span className="beranda-mulai-judul">{pertama.title}</span>
        </span>
        <span className="beranda-mulai-tombol">
          Mulai belajar
          <Ikon nama="panah" />
        </span>
      </a>
      <ul className="beranda-pintasan">
        {PINTASAN.map((p) => (
          <li key={p.href}>
            <a href={p.href}>
              <Ikon nama={p.ikon} />
              <span>
                <strong>{p.judul}</strong>
                {p.isi}
              </span>
            </a>
          </li>
        ))}
      </ul>
      <p className="beranda-catatan">Ringkasan progres dan lencana segera hadir di halaman ini.</p>
    </div>
  );
}
