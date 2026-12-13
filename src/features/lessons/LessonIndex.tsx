import { Ikon } from '../../app/Ikon';
import { MATERI, nomorMateri, type Level } from '../../content';
import { jumlahBenar, statusMateri } from '../../lib/progress/derive';
import { useProgres } from '../dashboard/progres';
import { TandaStatus } from '../dashboard/TandaStatus';
import './lessons.css';

export const LABEL_LEVEL: Record<Level, string> = {
  dasar: 'Dasar',
  menengah: 'Menengah',
  lanjutan: 'Lanjutan',
};

/** Jumlah materi yang direncanakan di SPEC (V1). */
const RENCANA_MATERI = 21;

/** Daftar materi dalam urutan belajar yang disarankan (halaman "#/materi"). */
export function LessonIndex() {
  const data = useProgres();
  return (
    <>
      <header className="page-head">
        <p className="eyebrow">Dasar · Menengah · Lanjutan</p>
        <h1>Materi</h1>
        <p className="page-lead">
          Setiap materi berisi penjelasan singkat, contoh yang bisa dijalankan, dan latihan. Ikuti
          nomor urutnya, atau buka materi mana saja.
        </p>
      </header>
      {(Object.keys(LABEL_LEVEL) as Level[]).map((level) => {
        const daftar = MATERI.filter((m) => m.level === level);
        if (daftar.length === 0) return null;
        return (
          <section key={level} className="kelompok-materi" aria-labelledby={`kelompok-${level}`}>
            <div className="kelompok-materi-kepala">
              <h2 id={`kelompok-${level}`}>{LABEL_LEVEL[level]}</h2>
              <span>{daftar.length} materi</span>
            </div>
            <ol className="daftar-materi" start={nomorMateri(daftar[0].id)}>
              {daftar.map((m) => (
                <li key={m.id}>
                  <a className="kartu-materi" href={`#/materi/${m.id}`}>
                    <span className={`kartu-materi-nomor level-${level}`}>{nomorMateri(m.id)}</span>
                    <span className="kartu-materi-isi">
                      <span className="kartu-materi-judul">{m.title}</span>
                      <span className="kartu-materi-meta">
                        <span className="sr-only">{LABEL_LEVEL[level]}</span>
                        {statusMateri(m, data) === 'belum'
                          ? `${m.latihan.length} latihan`
                          : `${jumlahBenar(m, data)} dari ${m.latihan.length} latihan selesai`}
                        <TandaStatus status={statusMateri(m, data)} />
                      </span>
                    </span>
                    <Ikon nama="panah" className="kartu-materi-panah" />
                  </a>
                </li>
              ))}
            </ol>
          </section>
        );
      })}
      {MATERI.length < RENCANA_MATERI && (
        <p className="daftar-materi-catatan">
          {MATERI.length} dari {RENCANA_MATERI} materi sudah tersedia. Materi lainnya sedang
          disiapkan.
        </p>
      )}
    </>
  );
}
