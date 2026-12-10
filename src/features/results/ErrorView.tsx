import { Fragment } from 'react';
import { Ikon } from '../../app/Ikon';
import { terjemahkanError, type KonteksError, type Perbaikan } from '../../lib/errors';
import './results.css';

type Props = {
  pesan: string;
  konteks?: KonteksError;
  /** Bila diisi dan ada tebakan perbaikan, muncul tombol untuk menerapkannya ke editor. */
  onPerbaiki?: (perbaikan: Perbaikan) => void;
};

/** Error dalam dua bagian: apa yang salah, lalu kotak saran (dengan tombol bila bisa diperbaiki otomatis). */
export function ErrorView({ pesan, konteks, onPerbaiki }: Props) {
  const t = terjemahkanError(pesan, konteks);
  const perbaikan = onPerbaiki ? t.perbaikan : undefined;

  return (
    <div role="alert" className="hasil-error">
      <div className="hasil-error-kepala">
        <span className="hasil-error-ikon">
          <Ikon nama="x" />
        </span>
        <div>
          <span className="hasil-error-label">Ada yang salah</span>
          <p className="hasil-error-judul">
            <Kode teks={t.judul} />
          </p>
        </div>
      </div>

      <div className="hasil-error-saran">
        <span className="lampu">
          <Ikon nama="lampu" />
        </span>
        <span className="hasil-error-saran-teks">
          <span className="hasil-error-label saran">Saran</span>
          <Kode teks={t.saran} />
        </span>
        {perbaikan && (
          <button
            className="tombol-perbaiki"
            aria-label={`Perbaiki: ganti ${perbaikan.dari} menjadi ${perbaikan.ke}`}
            onClick={() => onPerbaiki!(perbaikan)}
          >
            <Ikon nama="centang" />
            Perbaiki
          </button>
        )}
      </div>

      <details open={!t.dikenali}>
        <summary>Pesan asli SQLite</summary>
        <pre>{t.asli}</pre>
      </details>
    </div>
  );
}

/** Menampilkan bagian `seperti ini` sebagai kode. */
function Kode({ teks }: { teks: string }) {
  return (
    <>
      {teks.split('`').map((bagian, i) => (
        <Fragment key={i}>{i % 2 === 1 ? <code>{bagian}</code> : bagian}</Fragment>
      ))}
    </>
  );
}
