import { MATERI } from '../content';
import { HapusProgres } from '../features/dashboard/HapusProgres';
import { useProgres } from '../features/dashboard/progres';
import { hitungProgres, materiLanjutan } from '../lib/progress/derive';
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
  const data = useProgres();
  const { benar, total } = hitungProgres(MATERI, data);
  const lanjutan = materiLanjutan(MATERI, data);
  const baru = benar === 0 && data.dibuka.length === 0;
  return (
    <div className="beranda">
      <header className="page-head">
        <h1>Dashboard</h1>
        <p className="page-lead">
          {MATERI.length} materi dan {total} latihan SQL, dari dasar sampai lanjutan. Semuanya
          berjalan langsung di browser.
        </p>
      </header>
      <a className="beranda-mulai" href={lanjutan ? `#/materi/${lanjutan.id}` : '#/materi'}>
        <span>
          <span className="beranda-mulai-label">
            {baru ? 'Mulai dari materi pertama' : `${benar} dari ${total} latihan selesai`}
          </span>
          <span className="beranda-mulai-judul">{lanjutan?.title ?? 'Semua materi selesai'}</span>
        </span>
        <span className="beranda-mulai-tombol">
          {baru ? 'Mulai belajar' : lanjutan ? 'Lanjutkan belajar' : 'Ulangi materi'}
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
      <p className="beranda-catatan">
        Ringkasan per level dan lencana segera hadir di halaman ini.
      </p>
      <HapusProgres />
    </div>
  );
}
