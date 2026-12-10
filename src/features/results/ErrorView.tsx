import { Fragment } from 'react';
import { terjemahkanError, type KonteksError } from '../../lib/errors';
import './results.css';

export function ErrorView({ pesan, konteks }: { pesan: string; konteks?: KonteksError }) {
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
