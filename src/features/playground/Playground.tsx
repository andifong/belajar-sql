import { useEffect, useRef, useState } from 'react';
import type { SqlJsStatic } from 'sql.js';
import { createDb, runQuery, type Database, type QueryResult } from '../../lib/db';
import { loadEngine as loadBrowserEngine } from '../../lib/db/engine';
import { bacaSkema, type Skema } from '../../lib/db/schema';
import { terapkanPerbaikan, type KonteksError, type Perbaikan } from '../../lib/errors';
import { SqlEditor, type SqlEditorHandle } from '../editor/SqlEditor';
import { ResultTable } from '../results/ResultTable';
import { Ikon } from '../../app/Ikon';
import { progres } from '../dashboard/progres';
import { Cheatsheet } from '../cheatsheet/CheatsheetPanel';
import './playground.css';

const QUERY_AWAL = 'SELECT * FROM produk;';

function konteksDariSkema(skema: Skema): KonteksError {
  return { tabel: Object.keys(skema), kolom: [...new Set(Object.values(skema).flat())] };
}

type Props = {
  /** Bisa diganti di tes supaya sql.js dimuat dengan cara Node. */
  loadEngine?: () => Promise<SqlJsStatic>;
};

export function Playground({ loadEngine = loadBrowserEngine }: Props) {
  const [engine, setEngine] = useState<SqlJsStatic | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [result, setResult] = useState<QueryResult | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [konteks, setKonteks] = useState<KonteksError | undefined>();
  const [skema, setSkema] = useState<Skema>({});
  const sqlRef = useRef(QUERY_AWAL);
  const dbRef = useRef<Database | null>(null);
  const editorRef = useRef<SqlEditorHandle>(null);

  /** Skema untuk autocomplete. Objeknya hanya berganti bila isinya berubah, supaya editor tidak dikonfigurasi ulang tiap query. */
  function perbaruiSkema(db: Database) {
    const baru = bacaSkema(db);
    setSkema((lama) => (JSON.stringify(lama) === JSON.stringify(baru) ? lama : baru));
  }

  useEffect(() => {
    let aktif = true;
    loadEngine()
      .then((SQL) => {
        if (!aktif) return;
        dbRef.current = createDb(SQL);
        perbaruiSkema(dbRef.current);
        setEngine(SQL);
      })
      .catch((e: unknown) => {
        if (aktif) setLoadError(e instanceof Error ? e.message : String(e));
      });
    return () => {
      aktif = false;
      dbRef.current?.close();
      dbRef.current = null;
    };
  }, [loadEngine]);

  function jalankan() {
    const db = dbRef.current;
    if (!db) return;
    progres.tandaiPlayground();
    setInfo(null);
    const hasil = runQuery(db, sqlRef.current);
    setResult(hasil);
    // Saat error, kumpulkan nama tabel/kolom yang ada supaya bisa menyarankan perbaikan salah ketik.
    setKonteks(hasil.ok ? undefined : { sql: sqlRef.current, ...konteksDariSkema(bacaSkema(db)) });
    // Query bisa membuat, mengubah, atau menghapus tabel.
    perbaruiSkema(db);
  }

  /** Menerapkan perbaikan salah ketik ke editor, lalu langsung menjalankan ulang query. */
  function perbaiki(perbaikan: Perbaikan) {
    sqlRef.current = terapkanPerbaikan(sqlRef.current, perbaikan);
    editorRef.current?.setValue(sqlRef.current);
    jalankan();
  }

  function reset() {
    if (!engine) return;
    dbRef.current?.close();
    dbRef.current = createDb(engine);
    perbaruiSkema(dbRef.current);
    setResult(null);
    setInfo('Database dikembalikan ke kondisi awal.');
  }

  return (
    <section className="playground">
      <header className="page-head">
        <h1>Playground</h1>
        <p className="page-lead">
          Tulis SQL apa saja. Datanya toko online contoh: <a href="#/tabel">lihat tabelnya</a>.
        </p>
      </header>

      <div className="panel">
        <SqlEditor
          ref={editorRef}
          initialValue={QUERY_AWAL}
          skema={skema}
          onChange={(v) => (sqlRef.current = v)}
          onRun={jalankan}
          label="Editor SQL playground"
        />
        <div className="playground-aksi">
          <button className="utama" onClick={jalankan} disabled={!engine}>
            <Ikon nama="play" />
            Jalankan
          </button>
          <button onClick={reset} disabled={!engine}>
            <Ikon nama="ulang" />
            Reset database
          </button>
          {!engine && !loadError && (
            <span className="playground-status" role="status">
              Memuat mesin SQL…
            </span>
          )}
          <span className="playground-pintasan">
            <kbd>Ctrl</kbd> + <kbd>Enter</kbd>
          </span>
        </div>
      </div>

      {loadError && (
        <div role="alert" className="hasil-error">
          <strong>Mesin SQL gagal dimuat.</strong> Coba muat ulang halaman.
          <pre>{loadError}</pre>
        </div>
      )}
      {info && (
        <p className="hasil-sukses" role="status">
          <Ikon nama="centang" />
          {info}
        </p>
      )}
      {result && <ResultTable result={result} konteks={konteks} onPerbaiki={perbaiki} />}

      <Cheatsheet />
    </section>
  );
}
