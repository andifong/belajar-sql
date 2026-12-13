import { MATERI, nomorMateri, type Level } from '../../content';
import { hitungProgres, jumlahBenar, statusMateri } from '../../lib/progress/derive';
import type { Progres } from '../../lib/progress/store';
import { LABEL_LEVEL } from '../lessons/LessonIndex';
import { BilahProgres } from './BilahProgres';
import { TandaStatus } from './TandaStatus';

/** Progres satu level, dengan daftar materinya dalam urutan yang disarankan. */
export function LessonList({ level, data }: { level: Level; data: Progres }) {
  const daftar = MATERI.filter((m) => m.level === level);
  if (daftar.length === 0) return null;
  const { persen, materiSelesai } = hitungProgres(daftar, data);
  const idJudul = `dashboard-${level}`;
  return (
    <section className="panel level-progres" aria-labelledby={idJudul}>
      <header className="level-progres-kepala">
        <h2 id={idJudul}>{LABEL_LEVEL[level]}</h2>
        <span className="level-progres-persen">{persen}%</span>
        <BilahProgres label={`Progres level ${LABEL_LEVEL[level]}`} persen={persen} />
        <p>
          {materiSelesai} dari {daftar.length} materi selesai
        </p>
      </header>
      <ol start={nomorMateri(daftar[0].id)}>
        {daftar.map((m) => (
          <li key={m.id}>
            <a href={`#/materi/${m.id}`}>
              <TandaStatus status={statusMateri(m, data)} tampilkanBelum />
              <span className="level-progres-nomor">{nomorMateri(m.id)}</span>
              <span className="level-progres-judul">{m.title}</span>
              <span className="level-progres-jumlah">
                {jumlahBenar(m, data)}/{m.latihan.length}
                <span className="sr-only"> latihan benar</span>
              </span>
            </a>
          </li>
        ))}
      </ol>
    </section>
  );
}
