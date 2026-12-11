import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { SqlJsStatic } from 'sql.js';
import { createDb, type Database } from '../../lib/db';
import { loadEngine as loadBrowserEngine } from '../../lib/db/engine';
import {
  bacaIsi,
  bacaStruktur,
  infoHalaman,
  ringkasTabel,
  type KolomStruktur,
  type RingkasanTabel,
} from '../../lib/db/schema';
import { KETERANGAN_TABEL } from '../../content/sample-db-info';
import { ResultTable } from '../results/ResultTable';
import { Ajakan, Ikon } from '../../app/Ikon';
import './explorer.css';

type Props = {
  /** Bisa diganti di tes supaya sql.js dimuat dengan cara Node. */
  loadEngine?: () => Promise<SqlJsStatic>;
  /** Tabel yang dibuka pertama kali (dari rute "#/tabel/<nama>"). Kosong → tabel pertama. */
  tabelAwal?: string;
  /** Dipanggil saat pengguna membuka tabel lain, mis. untuk memperbarui alamat halaman. */
  onPilih?: (nama: string) => void;
};

/**
 * Penjelajah tabel: struktur dan isi setiap tabel data contoh.
 * Memakai database contoh sendiri (selalu data asli), bukan database playground yang bisa diubah.
 */
export function TableExplorer({ loadEngine = loadBrowserEngine, tabelAwal, onPilih }: Props) {
  const [db, setDb] = useState<Database | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [daftar, setDaftar] = useState<RingkasanTabel[]>([]);
  const [dipilih, setDipilih] = useState(tabelAwal);
  const [halaman, setHalaman] = useState(0);
  const judulRef = useRef<HTMLHeadingElement>(null);
  const fokusKeJudul = useRef(false);

  // Rute berubah (mis. tautan "#/tabel/produk" atau menu "Tabel") → ikut membuka tabel itu.
  const [awalSebelumnya, setAwalSebelumnya] = useState(tabelAwal);
  if (tabelAwal !== awalSebelumnya) {
    setAwalSebelumnya(tabelAwal);
    if (tabelAwal !== dipilih) {
      setDipilih(tabelAwal);
      setHalaman(0);
    }
  }

  useEffect(() => {
    let aktif = true;
    let dbLokal: Database | null = null;
    loadEngine()
      .then((SQL) => {
        if (!aktif) return;
        dbLokal = createDb(SQL);
        setDaftar(ringkasTabel(dbLokal));
        setDb(dbLokal);
      })
      .catch((e: unknown) => {
        if (aktif) setLoadError(e instanceof Error ? e.message : String(e));
      });
    return () => {
      aktif = false;
      dbLokal?.close();
    };
  }, [loadEngine]);

  const nama = dipilih ?? daftar[0]?.nama;
  const ringkasan = daftar.find((t) => t.nama === nama);
  const struktur = useMemo(
    () => (db && ringkasan ? bacaStruktur(db, ringkasan.nama) : []),
    [db, ringkasan],
  );
  const isi = useMemo(
    () => (db && ringkasan ? bacaIsi(db, ringkasan.nama, halaman) : null),
    [db, ringkasan, halaman],
  );

  // Setelah pengguna memilih tabel, fokus pindah ke judulnya (di HP sekaligus menggulir ke sana).
  useEffect(() => {
    if (fokusKeJudul.current) {
      fokusKeJudul.current = false;
      judulRef.current?.focus();
    }
  }, [nama]);

  function pilih(tabel: string) {
    if (tabel !== nama) {
      fokusKeJudul.current = true;
      setDipilih(tabel);
      setHalaman(0);
    }
    onPilih?.(tabel);
  }

  return (
    <section className="penjelajah">
      <header className="page-head">
        <p className="eyebrow">Data contoh</p>
        <h1>Tabel</h1>
        <p className="page-lead">
          Struktur dan isi kelima tabel toko online yang dipakai di materi dan playground.
        </p>
      </header>

      {loadError && (
        <div role="alert" className="hasil-error">
          <strong>Mesin SQL gagal dimuat.</strong> Coba muat ulang halaman.
          <pre>{loadError}</pre>
        </div>
      )}
      {!db && !loadError && (
        <p className="penjelajah-status" role="status">
          Memuat data contoh…
        </p>
      )}

      {db && (
        <div className="penjelajah-grid">
          <nav className="panel penjelajah-daftar" aria-label="Daftar tabel">
            <div className="panel-bar">
              <span className="panel-title">Daftar tabel</span>
            </div>
            <ul>
              {daftar.map((t) => (
                <li key={t.nama}>
                  <button
                    className="penjelajah-item"
                    aria-current={t.nama === nama ? 'true' : undefined}
                    onClick={() => pilih(t.nama)}
                  >
                    <span className="penjelajah-item-nama">
                      <Ikon nama="tabel" className="penjelajah-item-ikon" />
                      {t.nama}
                    </span>{' '}
                    <span className="penjelajah-item-angka">{t.jumlahBaris} baris</span>
                    {KETERANGAN_TABEL[t.nama] && (
                      <span className="penjelajah-item-ket"> {KETERANGAN_TABEL[t.nama]}</span>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          <div className="penjelajah-utama">
            {ringkasan && isi ? (
              <>
                <header className="penjelajah-kepala">
                  <h2 ref={judulRef} tabIndex={-1}>
                    <Ikon nama="tabel" />
                    {ringkasan.nama}
                  </h2>
                  {KETERANGAN_TABEL[ringkasan.nama] && <p>{KETERANGAN_TABEL[ringkasan.nama]}</p>}
                </header>

                <Struktur struktur={struktur} onPilih={pilih} />

                <ResultTable
                  judul="Isi tabel"
                  info={`${ringkasan.jumlahBaris} baris`}
                  result={{ ok: true, kolom: isi.kolom, baris: isi.baris, barisBerubah: 0 }}
                  kaki={
                    <Paginasi
                      total={ringkasan.jumlahBaris}
                      halaman={halaman}
                      onPindah={setHalaman}
                    />
                  }
                />
              </>
            ) : (
              <div className="penjelajah-kosong">
                <Ajakan ikon="klik">
                  Tabel <code>{nama}</code> tidak ada di data contoh. Pilih tabel dari daftar.
                </Ajakan>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

function Struktur({
  struktur,
  onPilih,
}: {
  struktur: KolomStruktur[];
  onPilih: (tabel: string) => void;
}) {
  return (
    <section className="panel hasil" aria-label="Struktur tabel">
      <div className="panel-bar">
        <span className="panel-title">Struktur</span>
        <span className="hasil-info">{struktur.length} kolom</span>
      </div>
      <div className="hasil-scroll">
        <table>
          <thead>
            <tr>
              <th>Kolom</th>
              <th>Tipe</th>
              <th>Kunci</th>
              <th>NOT NULL</th>
            </tr>
          </thead>
          <tbody>
            {struktur.map((k) => (
              <tr key={k.nama}>
                <td className="struktur-kolom">{k.nama}</td>
                <td className="struktur-tipe">{k.tipe}</td>
                <td>
                  {k.pk && <span className="kunci kunci-pk">PK</span>}
                  {k.rujukan && (
                    <span className="kunci-fk-isi">
                      <span className="kunci kunci-fk">FK</span>
                      <span aria-hidden="true">→</span>
                      <button
                        className="tautan"
                        onClick={() => onPilih(k.rujukan!.tabel)}
                        aria-label={`Merujuk ${k.rujukan.tabel}.${k.rujukan.kolom}, buka tabel ${k.rujukan.tabel}`}
                      >
                        {k.rujukan.tabel}.{k.rujukan.kolom}
                      </button>
                    </span>
                  )}
                  {!k.pk && !k.rujukan && <span className="struktur-kosong">–</span>}
                </td>
                <td>{k.notNull ? 'Ya' : <span className="struktur-kosong">–</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="struktur-legenda">
        <strong>PK</strong> (PRIMARY KEY): penanda unik setiap baris. <strong>FK</strong> (FOREIGN
        KEY): merujuk ke kolom di tabel lain. <strong>NOT NULL</strong>: kolom wajib diisi.
      </p>
    </section>
  );
}

function Paginasi({
  total,
  halaman,
  onPindah,
}: {
  total: number;
  halaman: number;
  onPindah: (halaman: number) => void;
}) {
  const info = infoHalaman(total, halaman);
  const sebelumnyaRef = useRef<HTMLButtonElement>(null);
  const berikutnyaRef = useRef<HTMLButtonElement>(null);
  const fokusKe = useRef<'sebelumnya' | 'berikutnya' | null>(null);

  // Tombol yang baru ditekan bisa menjadi nonaktif (di ujung), sehingga fokus keyboard jatuh ke body.
  // Pindahkan fokus ke tombol lawan setelah halaman berganti.
  useLayoutEffect(() => {
    const tujuan = fokusKe.current;
    fokusKe.current = null;
    if (tujuan === 'sebelumnya') sebelumnyaRef.current?.focus();
    if (tujuan === 'berikutnya') berikutnyaRef.current?.focus();
  }, [halaman]);

  function pindah(ke: number) {
    const baru = infoHalaman(total, ke);
    if (ke < halaman && !baru.adaSebelumnya) fokusKe.current = 'berikutnya';
    if (ke > halaman && !baru.adaBerikutnya) fokusKe.current = 'sebelumnya';
    onPindah(ke);
  }

  return (
    <div className="paginasi">
      <span className="paginasi-info" aria-live="polite">
        {total === 0 ? 'Tabel kosong' : `Baris ${info.mulai}–${info.akhir} dari ${total}`}
      </span>
      {info.jumlahHalaman > 1 && (
        <span className="paginasi-tombol">
          <button
            ref={sebelumnyaRef}
            onClick={() => pindah(halaman - 1)}
            disabled={!info.adaSebelumnya}
          >
            Sebelumnya
          </button>
          <button
            ref={berikutnyaRef}
            onClick={() => pindah(halaman + 1)}
            disabled={!info.adaBerikutnya}
          >
            Berikutnya
          </button>
        </span>
      )}
    </div>
  );
}
