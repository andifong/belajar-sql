import type { QueryResult, SqlValue } from '../../lib/db';
import type { KonteksError, Perbaikan } from '../../lib/errors';
import { ErrorView } from './ErrorView';
import './results.css';

type Props = {
  result: QueryResult;
  /** Query dan nama tabel/kolom yang ada, untuk saran perbaikan saat error. */
  konteks?: KonteksError;
  onPerbaiki?: (perbaikan: Perbaikan) => void;
};

export function ResultTable({ result, konteks, onPerbaiki }: Props) {
  if (!result.ok) {
    return <ErrorView pesan={result.error} konteks={konteks} onPerbaiki={onPerbaiki} />;
  }

  if (result.kolom.length === 0) {
    return (
      <p className="hasil-info">
        ✓ Perintah berhasil dijalankan. {result.barisBerubah} baris berubah.
      </p>
    );
  }

  return (
    <div className="hasil">
      <p className="hasil-info">
        {result.baris.length} baris
        {result.baris.length === 0 && ' (tidak ada data yang cocok)'}
      </p>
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
    </div>
  );
}

function Value({ value }: { value: SqlValue }) {
  if (value === null) return <span className="nilai-null">NULL</span>;
  if (value instanceof Uint8Array) return <span className="nilai-null">[data biner]</span>;
  return <>{String(value)}</>;
}
