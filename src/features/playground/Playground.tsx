import { useEffect, useMemo, useRef, useState } from 'react';
import type { SqlJsStatic } from 'sql.js';
import { createDb, runQuery, type Database, type QueryResult } from '../../lib/db';
import { loadEngine as loadBrowserEngine } from '../../lib/db/engine';
import { bacaSkema, ringkasTabel, type RingkasanTabel, type Skema } from '../../lib/db/schema';
import { terapkanPerbaikan, type KonteksError, type Perbaikan } from '../../lib/errors';
import { SqlEditor, type SqlEditorHandle } from '../editor/SqlEditor';
import { ResultTable } from '../results/ResultTable';
import { TableHints } from './TableHints';
import { Ajakan, Ikon } from '../../app/Ikon';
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
  const [tabel, setTabel] = useState<RingkasanTabel[]>([]);
  const sqlRef = useRef(QUERY_AWAL);
  const dbRef = useRef<Database | null>(null);
  const editorRef = useRef<SqlEditorHandle>(null);

  // Skema untuk autocomplete. Hanya berubah bila nama tabel/kolom berubah (bukan jumlah barisnya),
  // supaya editor tidak dikonfigurasi ulang setiap kali query dijalankan.
  const kunciSkema = JSON.stringify(tabel.map((t) => [t.nama, t.kolom]));
  const skema = useMemo<Skema>(
    () => Object.fromEntries(JSON.parse(kunciSkema) as [string, string[]][]),
    [kunciSkema],
  );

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
    progres.tandaiPlayground();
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
      <header className="page-head">
        <p className="eyebrow">Mode bebas</p>
        <h1>Playground</h1>
        <p className="page-lead">Tempat bebas mencoba SQL dengan data toko online contoh.</p>
      </header>

      <ol className="langkah" aria-label="Cara memakai playground">
        <li className="langkah-item langkah-1">
          <span className="langkah-ikon">
            <Ikon nama="tabel" />
          </span>
          <span>
            <strong>Pilih tabel</strong>
            Klik nama tabel untuk melihat isinya.
          </span>
        </li>
        <li className="langkah-item langkah-2">
          <span className="langkah-ikon">
            <Ikon nama="kode" />
          </span>
          <span>
            <strong>Tulis query</strong>
            Ketik perintah SQL apa saja di editor.
          </span>
        </li>
        <li className="langkah-item langkah-3">
          <span className="langkah-ikon">
            <Ikon nama="play" />
          </span>
          <span>
            <strong>Jalankan</strong>
            Tekan tombol Jalankan
            <span className="khusus-laptop">
              {' '}
              atau <kbd>Ctrl</kbd>+<kbd>Enter</kbd>
            </span>
            .
          </span>
        </li>
        <li className="langkah-item langkah-4">
          <span className="langkah-ikon">
            <Ikon nama="aman" />
          </span>
          <span>
            <strong>Aman dicoba</strong>
            Data rusak? Tekan Reset database.
          </span>
        </li>
      </ol>

      <div className="playground-grid">
        <aside className="playground-samping">
          {engine ? (
            <TableHints
              tabel={tabel}
              onPilih={(nama) => isiDanJalankan(`SELECT * FROM ${nama};`)}
            />
          ) : (
            <div className="panel petunjuk-tabel-muat" aria-hidden="true" />
          )}
        </aside>

        <div className="playground-utama">
          <div className="panel">
            <div className="panel-bar">
              <span className="panel-title">
                <span className="titik-status" aria-hidden="true" />
                query.sql
              </span>
              <span className="panel-petunjuk">
                <Ikon nama="keyboard" />
                <kbd>Ctrl</kbd> + <kbd>Enter</kbd> untuk menjalankan
              </span>
            </div>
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
          {result ? (
            <ResultTable result={result} konteks={konteks} onPerbaiki={perbaiki} />
          ) : (
            !info &&
            engine && (
              <div className="hasil-kosong">
                <Ajakan ikon="play">
                  Tekan <strong>Jalankan</strong> untuk melihat hasil query di sini.
                </Ajakan>
              </div>
            )
          )}
        </div>
      </div>

      <Cheatsheet />
    </section>
  );
}
