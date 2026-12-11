import { Fragment } from 'react';

/** Teks materi: bagian yang diapit `backtick` ditampilkan sebagai kode. */
export function TeksKode({ teks }: { teks: string }) {
  return (
    <>
      {teks.split('`').map((bagian, i) => (
        <Fragment key={i}>{i % 2 === 1 ? <code>{bagian}</code> : bagian}</Fragment>
      ))}
    </>
  );
}
