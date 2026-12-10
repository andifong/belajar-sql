import { Fragment } from 'react';
import { terjemahkanError, type KonteksError, type Perbaikan } from '../../lib/errors';
import './results.css';

type Props = {
  pesan: string;
  konteks?: KonteksError;
  /** Bila diisi dan ada tebakan perbaikan, muncul tombol untuk menerapkannya ke editor. */
  onPerbaiki?: (perbaikan: Perbaikan) => void;
};

export function ErrorView({ pesan, konteks, onPerbaiki }: Props) {
  const t = terjemahkanError(pesan, konteks);
  return (
    <div role="alert" className="hasil-error">
      <strong className="hasil-error-judul">❌ {t.judul}</strong>
      <p>
        <Kode teks={t.penjelasan} />
      </p>
      <p className="hasil-error-saran">
        💡 <Kode teks={t.saran} />
      </p>
      {t.perbaikan && onPerbaiki && (
        <button
          className="tombol-perbaiki"
          aria-label={`Perbaiki: ganti ${t.perbaikan.dari} menjadi ${t.perbaikan.ke}`}
          onClick={() => onPerbaiki(t.perbaikan!)}
        >
          ✓ Perbaiki: <code>{t.perbaikan.dari}</code> → <code>{t.perbaikan.ke}</code>
        </button>
      )}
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
