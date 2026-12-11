import { useEffect, useRef, useState } from 'react';
import type { SqlJsStatic } from 'sql.js';
import type { Latihan } from '../../content';
import type { Skema } from '../../lib/db/schema';
import { terapkanPerbaikan, type Perbaikan } from '../../lib/errors';
import { Ikon } from '../../app/Ikon';
import { SqlEditor, type SqlEditorHandle } from '../editor/SqlEditor';
import { DiffView } from '../results/DiffView';
import { ErrorView } from '../results/ErrorView';
import { ResultTable } from '../results/ResultTable';
import {
  cekJawaban,
  jalankanBersih,
  type HasilCekJawaban,
  type HasilJalan,
  type TabelSesudah,
} from './jalankan';
import { StrukturTerbentuk } from './StrukturTerbentuk';
import { TeksKode } from '../../app/TeksKode';

type Props = {
  latihan: Latihan;
  /** Nomor latihan di materi ini (mulai 1). */
  nomor: number;
  /** Mesin SQL; null selama masih dimuat (tombol nonaktif). */
  SQL: SqlJsStatic | null;
  /** Tabel dan kolom untuk autocomplete. */
  skema?: Skema;
  /** Latihan ini yang disarankan dikerjakan berikutnya: diberi gaya khusus dan difokuskan. */
  disorot?: boolean;
  /** Sudah pernah dijawab benar (status disimpan di halaman materi). */
  selesai?: boolean;
  /** Semua latihan di materi ini sudah selesai (mengubah pesan saat benar). */
  semuaSelesai?: boolean;
  onBenar?: () => void;
};

type Keluaran = ({ aksi: 'jalan' } & HasilJalan) | { aksi: 'cek'; hasil: HasilCekJawaban };

/** Satu soal latihan: editor sendiri, Jalankan untuk mencoba, Cek jawaban untuk menilai. */
export function Exercise({
  latihan,
  nomor,
  SQL,
  skema,
  disorot,
  selesai,
  semuaSelesai,
  onBenar,
}: Props) {
  const [keluaran, setKeluaran] = useState<Keluaran | null>(null);
  /** Kalimat pendek untuk pembaca layar; `ke` dinaikkan supaya teks yang sama tetap diumumkan ulang. */
  const [pengumuman, setPengumuman] = useState({ teks: '', ke: 0 });
  const sqlRef = useRef('');
  const editorRef = useRef<SqlEditorHandle>(null);
  const judulRef = useRef<HTMLHeadingElement>(null);
  const idJudul = `latihan-${latihan.id}`;

  // Saat menjadi latihan yang disarankan berikutnya: fokus ke judulnya dan gulir ke sana.
  useEffect(() => {
    const judul = judulRef.current;
    if (!disorot || !judul) return;
    judul.focus({ preventScroll: true });
    const kurangiGerak = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    judul.scrollIntoView?.({ behavior: kurangiGerak ? 'auto' : 'smooth', block: 'center' });
  }, [disorot]);

  function jalankan() {
    if (!SQL) return;
    const lihat =
      latihan.jenis === 'select' ? undefined : { jenis: latihan.jenis, tabel: latihan.tabelTarget };
    setKeluaran({ aksi: 'jalan', ...jalankanBersih(SQL, sqlRef.current, lihat) });
  }

  function cek() {
    if (!SQL) return;
    const hasil = cekJawaban(SQL, latihan, sqlRef.current);
    setKeluaran({ aksi: 'cek', hasil });
    // Error sudah diumumkan oleh ErrorView (role="alert").
    const teks =
      hasil.status === 'benar'
        ? `Latihan ${nomor} benar.`
        : hasil.status === 'salah'
          ? `Latihan ${nomor} belum tepat. Perbedaannya ditampilkan di bawah editor.`
          : '';
    setPengumuman((p) => ({ teks, ke: p.ke + 1 }));
    if (hasil.status === 'benar') onBenar?.();
  }

  /** Tombol Perbaiki: betulkan salah ketik di editor, lalu ulangi aksi terakhir (jalankan atau cek). */
  function perbaiki(perbaikan: Perbaikan) {
    const baru = terapkanPerbaikan(sqlRef.current, perbaikan);
    sqlRef.current = baru;
    editorRef.current?.setValue(baru);
    if (keluaran?.aksi === 'cek') cek();
    else jalankan();
  }

  const kelas = ['latihan', disorot && 'latihan-disorot', selesai && 'latihan-selesai']
    .filter(Boolean)
    .join(' ');

  return (
    <section className={kelas} aria-labelledby={idJudul}>
      <header className="latihan-kepala">
        <h3 id={idJudul} ref={judulRef} tabIndex={-1}>
          Latihan {nomor}
        </h3>
        {selesai && (
          <span className="latihan-lencana">
            <span aria-hidden="true">✅</span> Selesai
          </span>
        )}
        {disorot && !selesai && (
          <span className="latihan-lencana berikutnya">Coba ini berikutnya</span>
        )}
      </header>

      <p className="latihan-soal">
        <TeksKode teks={latihan.soal} />
      </p>
      {latihan.jenis !== 'select' && (
        <p className="latihan-dinilai">
          <TeksKode
            teks={
              latihan.jenis === 'ubah'
                ? `Yang dinilai: isi tabel \`${latihan.tabelTarget}\` sesudah query Anda dijalankan.`
                : `Yang dinilai: struktur tabel \`${latihan.tabelTarget}\` (kolom, tipe, dan constraint).`
            }
          />
        </p>
      )}

      <div className="panel">
        <SqlEditor
          ref={editorRef}
          initialValue=""
          skema={skema}
          onChange={(v) => (sqlRef.current = v)}
          onRun={jalankan}
          label={`Editor SQL latihan ${nomor}`}
        />
        <div className="materi-aksi">
          <button onClick={jalankan} disabled={!SQL}>
            <Ikon nama="play" />
            Jalankan
          </button>
          <button className="utama" onClick={cek} disabled={!SQL}>
            <Ikon nama="centang" />
            Cek jawaban
          </button>
          <span className="materi-aksi-catatan">Data selalu mulai dari kondisi asli.</span>
        </div>
      </div>

      {/* T10: tombol petunjuk bertahap (Petunjuk 1 → Petunjuk 2 → Lihat jawaban) masuk di sini. */}

      <p className="sr-only" aria-live="polite">
        {pengumuman.teks && <span key={pengumuman.ke}>{pengumuman.teks}</span>}
      </p>
      {keluaran && (
        <div className="latihan-keluaran">
          {keluaran.aksi === 'jalan' ? (
            <KeluaranJalan hasil={keluaran} onPerbaiki={perbaiki} />
          ) : (
            <KeluaranCek hasil={keluaran.hasil} semuaSelesai={semuaSelesai} onPerbaiki={perbaiki} />
          )}
        </div>
      )}
    </section>
  );
}

function KeluaranJalan({
  hasil,
  onPerbaiki,
}: {
  hasil: HasilJalan;
  onPerbaiki: (p: Perbaikan) => void;
}) {
  return (
    <>
      <ResultTable result={hasil.result} konteks={hasil.konteks} onPerbaiki={onPerbaiki} />
      {hasil.tabelSesudah && <TabelSesudahView tabel={hasil.tabelSesudah} />}
    </>
  );
}

function KeluaranCek({
  hasil,
  semuaSelesai,
  onPerbaiki,
}: {
  hasil: HasilCekJawaban;
  semuaSelesai?: boolean;
  onPerbaiki: (p: Perbaikan) => void;
}) {
  switch (hasil.status) {
    case 'error':
      return <ErrorView pesan={hasil.error} konteks={hasil.konteks} onPerbaiki={onPerbaiki} />;
    case 'salah':
      return <DiffView data={hasil.diff} />;
    case 'benar':
      return (
        <p className="hasil-sukses latihan-benar">
          <span className="latihan-benar-ikon" aria-hidden="true">
            ✅
          </span>
          <span>
            <strong>Benar!</strong>{' '}
            {semuaSelesai
              ? 'Semua latihan di materi ini sudah selesai.'
              : 'Lanjutkan ke latihan yang disorot.'}
          </span>
        </p>
      );
  }
}

/** Keadaan tabel target sesudah Jalankan: isinya, strukturnya, atau catatan bila tabelnya tidak ada. */
function TabelSesudahView({ tabel }: { tabel: TabelSesudah }) {
  switch (tabel.jenis) {
    case 'isi':
      return <ResultTable judul={`Isi tabel ${tabel.nama} sekarang`} result={tabel.result} />;
    case 'struktur':
      return <StrukturTerbentuk nama={tabel.nama} struktur={tabel.struktur} />;
    case 'tidakAda':
      return (
        <p className="latihan-catatan">
          <TeksKode
            teks={
              tabel.terhapus
                ? `Tabel \`${tabel.nama}\` sudah tidak ada (terhapus oleh query Anda).`
                : `Tabel \`${tabel.nama}\` belum ada. Buat dengan \`CREATE TABLE\`.`
            }
          />
        </p>
      );
  }
}
