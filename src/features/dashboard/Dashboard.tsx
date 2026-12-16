import { Ikon } from '../../app/Ikon';
import { MATERI, nomorMateri, type Level } from '../../content';
import { hitungProgres, materiLanjutan } from '../../lib/progress/derive';
import { LABEL_LEVEL } from '../lessons/LessonIndex';
import { Badges } from './Badges';
import { BilahProgres } from './BilahProgres';
import { HapusProgres } from './HapusProgres';
import { LessonList } from './LessonList';
import { useProgres } from './progres';
import './dashboard.css';

/** Halaman utama ("#/"): lanjutkan belajar, progres total, dan status setiap materi per level. */
export function Dashboard() {
  const data = useProgres();
  const total = hitungProgres(MATERI, data);
  const lanjutan = materiLanjutan(MATERI, data);
  const baru = total.benar === 0 && data.dibuka.length === 0;

  return (
    <div className="dashboard">
      <header className="page-head">
        <h1>Dashboard</h1>
      </header>

      <section className="dashboard-utama" aria-label="Progres belajar">
        <div className="dashboard-lanjut">
          <div>
            <p className="dashboard-lanjut-label">
              {lanjutan
                ? `${baru ? 'Mulai dari' : 'Lanjutkan'} materi ${nomorMateri(lanjutan.id)} · ${LABEL_LEVEL[lanjutan.level]}`
                : 'Selamat!'}
            </p>
            <p className="dashboard-lanjut-judul">{lanjutan?.title ?? 'Semua materi selesai'}</p>
          </div>
          <a
            className="dashboard-lanjut-tombol"
            href={lanjutan ? `#/materi/${lanjutan.id}` : '#/materi'}
          >
            {baru ? 'Mulai belajar' : lanjutan ? 'Lanjutkan belajar' : 'Ulangi materi'}
            <Ikon nama="panah" />
          </a>
        </div>
        <BilahProgres label="Progres total" persen={total.persen} />
        <p className="dashboard-angka">
          <strong>{total.persen}%</strong>
          <span>
            {total.materiSelesai} dari {MATERI.length} materi selesai
          </span>
          <span>
            {total.benar} dari {total.total} latihan benar
          </span>
        </p>
      </section>

      <div className="dashboard-level">
        {(Object.keys(LABEL_LEVEL) as Level[]).map((level) => (
          <LessonList key={level} level={level} data={data} />
        ))}
      </div>

      <Badges data={data} />
      <div className="dashboard-kaki">
        <a className="dashboard-pindah" href="#/pindah">
          Pindahkan progres ke perangkat lain
        </a>
        <HapusProgres />
      </div>
    </div>
  );
}
