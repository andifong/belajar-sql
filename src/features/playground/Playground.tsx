import { useEffect, useRef, useState } from 'react';
import type { SqlJsStatic } from 'sql.js';
import { createDb, runQuery, type Database, type QueryResult } from '../../lib/db';
import { loadEngine as loadBrowserEngine } from '../../lib/db/engine';
import { bacaSkema, ringkasTabel, type RingkasanTabel, type Skema } from '../../lib/db/schema';
import { terapkanPerbaikan, type KonteksError, type Perbaikan } from '../../lib/errors';
import { SqlEditor, type SqlEditorHandle } from '../editor/SqlEditor';
import { ResultTable } from '../results/ResultTable';
import { TableHints } from './TableHints';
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
  const [tabel, setTabel] = useState<RingkasanTabel[]>([]);
  const sqlRef = useRef(QUERY_AWAL);
  const dbRef = useRef<Database | null>(null);
  const editorRef = useRef<SqlEditorHandle>(null);

  useEffect(() => {
    let aktif = true;
    loadEngine()
      .then((SQL) => {
        if (!aktif) return;
        dbRef.current = createDb(SQL);
        setTabel(ringkasTabel(dbRef.current));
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
    setInfo(null);
    const hasil = runQuery(db, sqlRef.current);
    setResult(hasil);
    // Saat error, kumpulkan nama tabel/kolom yang ada supaya bisa menyarankan perbaikan salah ketik.
    setKonteks(hasil.ok ? undefined : { sql: sqlRef.current, ...konteksDariSkema(bacaSkema(db)) });
    // Query bisa membuat, menghapus, atau mengubah isi tabel, jadi petunjuk tabel ikut diperbarui.
    setTabel(ringkasTabel(db));
  }

  /** Mengganti isi editor lalu langsung menjalankannya. */
  function isiDanJalankan(sql: string) {
    sqlRef.current = sql;
    editorRef.current?.setValue(sql);
    jalankan();
  }

  /** Menerapkan perbaikan salah ketik ke editor, lalu langsung menjalankan ulang query. */
  function perbaiki(perbaikan: Perbaikan) {
    isiDanJalankan(terapkanPerbaikan(sqlRef.current, perbaikan));
  }

  function reset() {
    if (!engine) return;
    dbRef.current?.close();
    dbRef.current = createDb(engine);
    setTabel(ringkasTabel(dbRef.current));
    setResult(null);
    setInfo('Database dikembalikan ke kondisi awal.');
  }

  return (
    <section className="playground">
      <h1>Playground</h1>
      <p className="playground-intro">
        Tulis query SQL apa saja lalu tekan <strong>Jalankan</strong> (atau <kbd>Ctrl</kbd>+
        <kbd>Enter</kbd>). Jangan takut merusak data, karena <strong>Reset database</strong> akan
        mengembalikan semuanya.
      </p>

      {engine && (
        <TableHints tabel={tabel} onPilih={(nama) => isiDanJalankan(`SELECT * FROM ${nama};`)} />
      )}

      <SqlEditor
        ref={editorRef}
        initialValue={QUERY_AWAL}
        onChange={(v) => (sqlRef.current = v)}
        onRun={jalankan}
        label="Editor SQL playground"
      />

      <div className="playground-aksi">
        <button className="utama" onClick={jalankan} disabled={!engine}>
          Jalankan
        </button>
        <button onClick={reset} disabled={!engine}>
          Reset database
        </button>
        {!engine && !loadError && <span className="playground-status">Memuat mesin SQL…</span>}
      </div>

      {loadError && (
        <div role="alert" className="hasil-error">
          <strong>Mesin SQL gagal dimuat.</strong> Coba muat ulang halaman.
          <pre>{loadError}</pre>
        </div>
      )}
      {info && <p className="hasil-info">✓ {info}</p>}
      {result && <ResultTable result={result} konteks={konteks} onPerbaiki={perbaiki} />}
    </section>
  );
}
