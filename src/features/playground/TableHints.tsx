import { useState } from 'react';
import { KETERANGAN_TABEL } from '../../content/sample-db-info';
import type { RingkasanTabel } from '../../lib/db/schema';
import { Ajakan, Ikon } from '../../app/Ikon';

type Props = {
  tabel: RingkasanTabel[];
  /** Dipanggil saat nama tabel diklik. */
  onPilih: (nama: string) => void;
};

/** Petunjuk tabel yang tersedia: klik untuk melihat isinya, atau buka daftar kolomnya. */
export function TableHints({ tabel, onPilih }: Props) {
  const [tampilKolom, setTampilKolom] = useState(false);

  return (
    <section className="panel" aria-label="Tabel yang bisa dicoba">
      <div className="panel-bar">
        <span className="panel-title">Tabel yang bisa dicoba</span>
        {tabel.length > 0 && (
          <button
            className="tautan"
            aria-expanded={tampilKolom}
            onClick={() => setTampilKolom((v) => !v)}
          >
            {tampilKolom ? 'Sembunyikan kolom' : 'Tampilkan kolom'}
          </button>
        )}
      </div>

      {tabel.length === 0 ? (
        <div className="petunjuk-tabel-kosong">
          <Ajakan ikon="ulang">
            Tidak ada tabel. Tekan <strong>Reset database</strong> untuk mengembalikan data contoh.
          </Ajakan>
        </div>
      ) : (
        <>
          <div className="petunjuk-tabel-ajakan">
            <Ajakan ikon="klik">Klik tabel untuk melihat isinya.</Ajakan>
          </div>
          <ul className={tampilKolom ? 'petunjuk-tabel-daftar rinci' : 'petunjuk-tabel-daftar'}>
            {tabel.map((t) => (
              <li key={t.nama}>
                <button
                  className="tabel-item"
                  onClick={() => onPilih(t.nama)}
                  title={`Jalankan SELECT * FROM ${t.nama};`}
                >
                  <span className="tabel-item-nama">
                    <Ikon nama="tabel" className="tabel-item-ikon" />
                    {t.nama}
                  </span>{' '}
                  <span className="tabel-item-angka">{t.jumlahBaris} baris</span>
                </button>
                {tampilKolom && (
                  <div className="tabel-rinci">
                    {KETERANGAN_TABEL[t.nama] && <p>{KETERANGAN_TABEL[t.nama]}</p>}
                    <code>{t.kolom.join(', ')}</code>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
      <p className="petunjuk-tabel-kaki">
        <a href="#/tabel">Lihat struktur lengkap</a>
      </p>
    </section>
  );
}
