import { MATERI, type Level } from '../../content';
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
      <ol className="daftar-materi">
        {MATERI.map((m, i) => (
          <li key={m.id}>
            <a className="kartu-materi" href={`#/materi/${m.id}`}>
              <span className="kartu-materi-nomor">{i + 1}</span>
              <span className="kartu-materi-isi">
                <span className="kartu-materi-judul">{m.title}</span>
                <span className="kartu-materi-meta">
                  <span className={`level level-${m.level}`}>{LABEL_LEVEL[m.level]}</span>
                  {m.latihan.length} latihan
                </span>
              </span>
            </a>
          </li>
        ))}
      </ol>
      {MATERI.length < RENCANA_MATERI && (
        <p className="daftar-materi-catatan">
          {MATERI.length} dari {RENCANA_MATERI} materi sudah tersedia. Materi lainnya sedang
          disiapkan.
        </p>
      )}
    </>
  );
}
