import { useState } from 'react';
import { KETERANGAN_TABEL } from '../../content/sample-db-info';
import type { RingkasanTabel } from '../../lib/db/schema';

type Props = {
  tabel: RingkasanTabel[];
  /** Dipanggil saat nama tabel diklik. */
  onPilih: (nama: string) => void;
};

/** Petunjuk tabel yang tersedia: klik untuk melihat isinya, atau buka daftar kolomnya. */
export function TableHints({ tabel, onPilih }: Props) {
  const [tampilKolom, setTampilKolom] = useState(false);

  return (
    <section className="petunjuk-tabel" aria-label="Tabel yang bisa dicoba">
      <div className="petunjuk-tabel-kepala">
        <span>📋 Tabel yang bisa dicoba (klik untuk melihat isinya):</span>
        <button
          className="tautan"
          aria-expanded={tampilKolom}
          onClick={() => setTampilKolom((v) => !v)}
        >
          {tampilKolom ? 'Sembunyikan kolom' : 'Tampilkan kolom'}
        </button>
      </div>

      {tabel.length === 0 ? (
        <p className="petunjuk-tabel-kosong">
          Tidak ada tabel. Tekan <strong>Reset database</strong> untuk mengembalikan data contoh.
        </p>
      ) : tampilKolom ? (
        <ul className="petunjuk-tabel-rinci">
          {tabel.map((t) => (
            <li key={t.nama}>
              <button className="chip" onClick={() => onPilih(t.nama)} title={KETERANGAN_TABEL[t.nama]}>
                {t.nama} <span className="chip-angka">{t.jumlahBaris} baris</span>
              </button>
              {KETERANGAN_TABEL[t.nama] && <span className="petunjuk-ket">{KETERANGAN_TABEL[t.nama]}</span>}
              <code className="petunjuk-kolom">{t.kolom.join(', ')}</code>
            </li>
          ))}
        </ul>
      ) : (
        <div className="petunjuk-tabel-chip">
          {tabel.map((t) => (
            <button key={t.nama} className="chip" onClick={() => onPilih(t.nama)} title={KETERANGAN_TABEL[t.nama]}>
              {t.nama} <span className="chip-angka">{t.jumlahBaris} baris</span>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
