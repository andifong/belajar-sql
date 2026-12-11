import type { ReactNode } from 'react';
import type { QueryResult, SqlValue } from '../../lib/db';
import type { KonteksError, Perbaikan } from '../../lib/errors';
import { Ikon } from '../../app/Ikon';
import { ErrorView } from './ErrorView';
import './results.css';

type Props = {
  result: QueryResult;
  /** Query dan nama tabel/kolom yang ada, untuk saran perbaikan saat error. */
  konteks?: KonteksError;
  onPerbaiki?: (perbaikan: Perbaikan) => void;
  /** Judul panel (bawaan "Hasil"). */
  judul?: string;
  /** Pengganti teks jumlah baris di kanan judul. */
  info?: ReactNode;
  /** Isi tambahan di bawah tabel, mis. tombol paginasi. */
  kaki?: ReactNode;
};

export function ResultTable({ result, konteks, onPerbaiki, judul = 'Hasil', info, kaki }: Props) {
  if (!result.ok) {
    return <ErrorView pesan={result.error} konteks={konteks} onPerbaiki={onPerbaiki} />;
  }

  if (result.kolom.length === 0) {
    return (
      <p className="hasil-sukses" role="status">
        <Ikon nama="centang" />
        <span>
          <strong>Perintah berhasil dijalankan.</strong> {result.barisBerubah} baris berubah.
        </span>
      </p>
    );
  }

  return (
    <div className="panel hasil">
      <div className="panel-bar">
        <span className="panel-title">{judul}</span>
        <span className="hasil-info">
          {info ?? (
            <>
              {result.baris.length} baris
              {result.baris.length === 0 && ' (tidak ada data yang cocok)'}
            </>
          )}
        </span>
      </div>
      <div className="hasil-scroll">
        <table>
          <thead>
            <tr>
              {result.kolom.map((k, i) => (
                <th key={i}>{k}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {result.baris.map((row, r) => (
              <tr key={r}>
                {row.map((v, c) => (
                  <td key={c}>
                    <Value value={v} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {kaki}
    </div>
  );
}

/** Satu nilai sel; NULL dan data biner ditandai. Dipakai juga oleh DiffView. */
export function Value({ value }: { value: SqlValue }) {
  if (value === null) return <span className="nilai-null">NULL</span>;
  if (value instanceof Uint8Array) return <span className="nilai-null">[data biner]</span>;
  return <>{String(value)}</>;
}
