import { useRef, useState } from 'react';
import type { SqlJsStatic } from 'sql.js';
import type { Contoh } from '../../content';
import type { Skema } from '../../lib/db/schema';
import { terapkanPerbaikan, type Perbaikan } from '../../lib/errors';
import { Ikon } from '../../app/Ikon';
import { SqlEditor, type SqlEditorHandle } from '../editor/SqlEditor';
import { ResultTable } from '../results/ResultTable';
import { jalankanBersih, type HasilJalan } from './jalankan';
import { TeksKode } from '../../app/TeksKode';

type Props = {
  contoh: Contoh;
  /** Untuk id judul yang unik di halaman. */
  nomor: number;
  SQL: SqlJsStatic | null;
  skema?: Skema;
};

/** Satu contoh query di halaman materi: bisa diubah, lalu dijalankan di data contoh yang bersih. */
export function ContohQuery({ contoh, nomor, SQL, skema }: Props) {
  const [hasil, setHasil] = useState<HasilJalan | null>(null);
  const sqlRef = useRef(contoh.sql);
  const editorRef = useRef<SqlEditorHandle>(null);
  const idJudul = `contoh-${nomor}`;

  function jalankan() {
    if (SQL) setHasil(jalankanBersih(SQL, sqlRef.current));
  }

  function perbaiki(perbaikan: Perbaikan) {
    sqlRef.current = terapkanPerbaikan(sqlRef.current, perbaikan);
    editorRef.current?.setValue(sqlRef.current);
    jalankan();
  }

  return (
    <section className="contoh" aria-labelledby={idJudul}>
      <h3 id={idJudul}>{contoh.judul}</h3>
      <p>
        <TeksKode teks={contoh.penjelasan} />
      </p>
      <div className="panel">
        <SqlEditor
          ref={editorRef}
          initialValue={contoh.sql}
          skema={skema}
          onChange={(v) => (sqlRef.current = v)}
          onRun={jalankan}
          label={`Editor SQL contoh: ${contoh.judul}`}
        />
        <div className="materi-aksi">
          <button className="utama" onClick={jalankan} disabled={!SQL}>
            <Ikon nama="play" />
            Jalankan
          </button>
          <span className="materi-aksi-catatan">Boleh diubah dulu sebelum dijalankan.</span>
        </div>
      </div>
      {hasil && <ResultTable result={hasil.result} konteks={hasil.konteks} onPerbaiki={perbaiki} />}
    </section>
  );
}
