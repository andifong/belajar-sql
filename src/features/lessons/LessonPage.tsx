import { useEffect, useRef, useState } from 'react';
import type { SqlJsStatic } from 'sql.js';
import { materiTetangga, nomorMateri, type Lesson } from '../../content';
import { createDb } from '../../lib/db';
import { loadEngine as loadBrowserEngine } from '../../lib/db/engine';
import { bacaSkema, type Skema } from '../../lib/db/schema';
import { soalDibantu, soalSelesai } from '../../lib/progress/derive';
import { progresSoal } from '../../lib/progress/store';
import { Ajakan, Ikon } from '../../app/Ikon';
import { BarBagian } from './BarBagian';
import { ContohQuery } from './ContohQuery';
import { Exercise } from './Exercise';
import { LABEL_LEVEL } from './LessonIndex';
import { TeksKode } from '../../app/TeksKode';
import { progres, useProgres } from '../dashboard/progres';
import { Cheatsheet } from '../cheatsheet/CheatsheetPanel';
import './lessons.css';

type Props = {
  materi: Lesson;
  /** Bisa diganti di tes supaya sql.js dimuat dengan cara Node. */
  loadEngine?: () => Promise<SqlJsStatic>;
};

/** Halaman satu materi ("#/materi/<id>"): penjelasan, contoh yang bisa dijalankan, dan latihan. */
export function LessonPage({ materi, loadEngine = loadBrowserEngine }: Props) {
  const [SQL, setSQL] = useState<SqlJsStatic | null>(null);
  const [skema, setSkema] = useState<Skema | undefined>();
  const [loadError, setLoadError] = useState<string | null>(null);
  /** Id latihan yang disarankan berikutnya (setelah sebuah latihan dijawab benar). */
  const [sorot, setSorot] = useState<string | null>(null);
  const data = useProgres();
  /** Id latihan di materi ini yang sudah pernah dijawab benar. */
  const selesai: ReadonlySet<string> = new Set(
    materi.latihan.map((l) => l.id).filter((id) => soalSelesai(data, id)),
  );
  const judulRef = useRef<HTMLHeadingElement>(null);
  const { sebelumnya, berikutnya } = materiTetangga(materi.id);
  const semuaSelesai = selesai.size === materi.latihan.length;

  /** Latihan ke-i benar: simpan, lalu sorot latihan berikutnya yang belum selesai. */
  function tandaiBenar(i: number) {
    const id = materi.latihan[i].id;
    progres.tandaiBenar(id);
    setSorot(latihanBerikutnya(materi, i, new Set(selesai).add(id)));
  }

  useEffect(() => progres.tandaiDibuka(materi.id), [materi.id]);

  useEffect(() => {
    let aktif = true;
    loadEngine()
      .then((mesin) => {
        if (!aktif) return;
        const db = createDb(mesin);
        setSkema(bacaSkema(db));
        db.close();
        setSQL(mesin);
      })
      .catch((e: unknown) => {
        if (aktif) setLoadError(e instanceof Error ? e.message : String(e));
      });
    return () => {
      aktif = false;
    };
  }, [loadEngine]);

  // Halaman materi baru: fokus (dan gulir) ke judulnya, supaya pindah materi terasa seperti pindah halaman.
  useEffect(() => {
    judulRef.current?.focus();
  }, []);

  return (
    <article className="materi">
      <a className="materi-kembali" href="#/materi">
        <span aria-hidden="true">←</span> Daftar materi
      </a>
      <header className="page-head">
        <p className="eyebrow">
          Materi {nomorMateri(materi.id)} · {LABEL_LEVEL[materi.level]}
        </p>
        <h1 ref={judulRef} tabIndex={-1}>
          {materi.title}
        </h1>
      </header>

      <BarBagian
        bagian={[
          { id: 'materi-apa-itu', label: 'Penjelasan' },
          { id: 'materi-contoh', label: 'Contoh' },
          { id: 'materi-jebakan', label: 'Jebakan & tips' },
          {
            id: 'materi-latihan',
            label: 'Latihan',
            info: `${selesai.size}/${materi.latihan.length}`,
          },
        ]}
      />

      {loadError && (
        <div role="alert" className="hasil-error">
          <strong>Mesin SQL gagal dimuat.</strong> Coba muat ulang halaman.
          <pre>{loadError}</pre>
        </div>
      )}

      <section className="materi-bagian" aria-labelledby="materi-apa-itu">
        <h2 id="materi-apa-itu">Apa itu?</h2>
        <p className="materi-apa-itu">
          <TeksKode teks={materi.apaItu} />
        </p>
      </section>

      <section className="materi-bagian" aria-labelledby="materi-kapan">
        <h2 id="materi-kapan">Kapan dipakai</h2>
        <Daftar butir={materi.kapanDipakai} />
      </section>

      <section className="materi-bagian" aria-labelledby="materi-contoh">
        <h2 id="materi-contoh">Contoh</h2>
        <Ajakan ikon="play">
          Tekan <strong>Jalankan</strong> untuk melihat hasilnya. Query boleh diubah dulu.
        </Ajakan>
        <div className="materi-contoh">
          {materi.contoh.map((c, i) => (
            <ContohQuery key={i} contoh={c} nomor={i + 1} SQL={SQL} skema={skema} />
          ))}
        </div>
      </section>

      <div className="materi-kotak-dua">
        <section className="materi-bagian materi-jebakan" aria-labelledby="materi-jebakan">
          <h2 id="materi-jebakan">Jebakan umum</h2>
          <Daftar butir={materi.jebakan} />
        </section>
        <section className="materi-bagian materi-tips" aria-labelledby="materi-tips">
          <h2 id="materi-tips">Tips menjawab soal</h2>
          <Daftar butir={materi.tips} />
        </section>
      </div>

      <section className="materi-bagian" aria-labelledby="materi-latihan">
        <h2 id="materi-latihan">Latihan</h2>
        <p className="materi-latihan-intro">
          Tulis query di editor, tekan <strong>Jalankan</strong> untuk mencoba, lalu{' '}
          <strong>Cek jawaban</strong>. Lupa nama kolom?{' '}
          <a href="#/tabel">
            <Ikon nama="tabel" /> Lihat struktur tabel
          </a>
        </p>
        <div className="materi-latihan">
          {materi.latihan.map((l, i) => (
            <Exercise
              key={l.id}
              latihan={l}
              nomor={i + 1}
              SQL={SQL}
              skema={skema}
              disorot={sorot === l.id}
              selesai={selesai.has(l.id)}
              semuaSelesai={semuaSelesai}
              petunjukAwal={progresSoal(data, l.id)?.petunjuk}
              dibantuAwal={soalDibantu(data, l.id)}
              onPetunjukDibuka={(tingkat) => progres.tandaiPetunjuk(l.id, tingkat)}
              onBenar={() => tandaiBenar(i)}
            />
          ))}
        </div>
        {semuaSelesai && (
          <p className="hasil-sukses materi-semua-selesai">
            <span className="latihan-benar-ikon" aria-hidden="true">
              ✅
            </span>
            <span>
              <strong>Semua latihan selesai.</strong>{' '}
              {berikutnya ? (
                <>
                  Lanjut ke materi berikutnya:{' '}
                  <a href={`#/materi/${berikutnya.id}`}>{berikutnya.title}</a>
                </>
              ) : (
                <>
                  Kembali ke <a href="#/materi">daftar materi</a>.
                </>
              )}
            </span>
          </p>
        )}
      </section>

      <nav className="materi-navigasi" aria-label="Materi sebelumnya dan berikutnya">
        {sebelumnya ? (
          <a className="materi-navigasi-tautan" href={`#/materi/${sebelumnya.id}`}>
            <span className="materi-navigasi-label">← Sebelumnya</span>
            {sebelumnya.title}
          </a>
        ) : (
          <span />
        )}
        {berikutnya ? (
          <a className="materi-navigasi-tautan berikutnya" href={`#/materi/${berikutnya.id}`}>
            <span className="materi-navigasi-label">Berikutnya →</span>
            {berikutnya.title}
          </a>
        ) : (
          <a className="materi-navigasi-tautan berikutnya" href="#/materi">
            <span className="materi-navigasi-label">Materi berikutnya belum tersedia</span>
            Daftar materi
          </a>
        )}
      </nav>

      <Cheatsheet />
    </article>
  );
}

/**
 * Latihan berikutnya yang belum selesai setelah latihan ke-i: cari ke depan dulu, lalu dari awal.
 * Null bila semuanya sudah selesai.
 */
function latihanBerikutnya(materi: Lesson, i: number, selesai: ReadonlySet<string>): string | null {
  const n = materi.latihan.length;
  for (let langkah = 1; langkah < n; langkah++) {
    const l = materi.latihan[(i + langkah) % n];
    if (!selesai.has(l.id)) return l.id;
  }
  return null;
}

function Daftar({ butir }: { butir: string[] }) {
  return (
    <ul className="materi-daftar">
      {butir.map((b, i) => (
        <li key={i}>
          <TeksKode teks={b} />
        </li>
      ))}
    </ul>
  );
}

/** Pesan untuk alamat "#/materi/<id>" yang id-nya tidak dikenal. */
export function MateriTidakDitemukan({ id }: { id: string }) {
  return (
    <>
      <header className="page-head">
        <p className="eyebrow">Materi</p>
        <h1>Materi tidak ditemukan</h1>
      </header>
      <div className="panel materi-tidak-ada">
        <p>
          Tidak ada materi dengan alamat <code>{id}</code>. Mungkin alamatnya salah ketik, atau
          materinya belum tersedia.
        </p>
        <a href="#/materi">Buka daftar materi</a>
      </div>
    </>
  );
}
