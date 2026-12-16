import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { Ikon } from '../../app/Ikon';
import { MATERI } from '../../content';
import { adaProgres, hitungProgres } from '../../lib/progress/derive';
import {
  ambilKode,
  bacaKode,
  buatKode,
  gabungProgres,
  HASH_PINDAH,
  samaIsi,
} from '../../lib/progress/pindah';
import type { Progres } from '../../lib/progress/store';
import { progres, useProgres } from '../dashboard/progres';
import './pindah.css';

const ringkasan = (p: Progres) => {
  const { benar, total } = hitungProgres(MATERI, p);
  return `${benar} dari ${total} latihan benar, ${p.dibuka.length} materi dibuka`;
};

/** Alamat aplikasi ini tanpa hash, ditambah kode progres. */
const tautanUntuk = (kode: string) =>
  `${window.location.origin}${window.location.pathname}${HASH_PINDAH}/${kode}`;

/** Membuang kode dari alamat (tanpa entri riwayat baru), supaya tidak tertinggal di riwayat. */
function bersihkanAlamat() {
  history.replaceState(history.state, '', HASH_PINDAH);
}

type Props = { /** Kode dari tautan yang dibuka, bila ada. */ kode?: string };

/** "#/pindah": menyamakan progres antarperangkat lewat tautan, tanpa server. */
export function PindahProgres({ kode }: Props) {
  const data = useProgres();
  const [masuk, setMasuk] = useState(kode);
  const [hasil, setHasil] = useState<string | null>(null);
  useEffect(() => {
    setMasuk(kode);
    setHasil(null);
  }, [kode]);

  return (
    <div className="pindah">
      <header className="page-head">
        <h1>Pindahkan progres</h1>
        <p className="page-lead">
          Progres tersimpan terpisah di setiap browser. Kirim tautan dari satu perangkat, lalu buka
          di perangkat lain. Progresnya digabung, jadi tidak ada yang hilang.
        </p>
      </header>

      {hasil && (
        <div className="hasil-sukses" role="status">
          <Ikon nama="centang" />
          <span>
            {hasil} <a href="#/">Ke Dashboard</a>
          </span>
        </div>
      )}
      {masuk && !hasil && (
        <Terima
          key={masuk}
          kode={masuk}
          sini={data}
          onSelesai={(pesan) => {
            bersihkanAlamat();
            setMasuk(undefined);
            setHasil(pesan);
          }}
          onBatal={() => {
            bersihkanAlamat();
            setMasuk(undefined);
          }}
        />
      )}

      <Kirim data={data} />
      <Tempel
        onKode={(k) => {
          setHasil(null);
          setMasuk(k);
        }}
      />
    </div>
  );
}

/** Kartu konfirmasi untuk progres dari perangkat lain. */
function Terima({
  kode,
  sini,
  onSelesai,
  onBatal,
}: {
  kode: string;
  sini: Progres;
  onSelesai: (pesan: string) => void;
  onBatal: () => void;
}) {
  const judulRef = useRef<HTMLHeadingElement>(null);
  const idJudul = useId();
  const dari = bacaKode(kode);
  useEffect(() => judulRef.current?.focus(), []);

  if (!dari) {
    return (
      <div className="hasil-error" role="alert">
        <strong>Tautan progres ini rusak atau terpotong.</strong> Salin ulang tautannya dari
        perangkat asal, lalu coba lagi.
        <div className="pindah-aksi">
          <button type="button" onClick={onBatal}>
            Tutup
          </button>
        </div>
      </div>
    );
  }

  const gabungan = gabungProgres(sini, dari);
  const tambah = hitungProgres(MATERI, gabungan).benar - hitungProgres(MATERI, sini).benar;
  const sudahSama = samaIsi(gabungan, sini);

  return (
    <section className="panel pindah-kartu pindah-terima" aria-labelledby={idJudul}>
      <h2 id={idJudul} ref={judulRef} tabIndex={-1}>
        Progres dari perangkat lain
      </h2>
      <p>{ringkasan(dari)}.</p>
      <p className="pindah-catatan">
        {sudahSama
          ? 'Semuanya sudah ada di perangkat ini.'
          : tambah > 0
            ? `Akan menambah ${tambah} latihan benar ke perangkat ini.`
            : 'Tidak ada latihan benar yang baru, tetapi materi atau petunjuk yang dibuka ikut digabung.'}
      </p>
      <div className="pindah-aksi">
        {sudahSama ? (
          <button type="button" onClick={onBatal}>
            Tutup
          </button>
        ) : (
          <>
            <button
              type="button"
              className="utama"
              onClick={() => {
                progres.ganti(gabungan);
                onSelesai(`Progres digabung. Sekarang ${ringkasan(gabungan)}.`);
              }}
            >
              Gabungkan ke perangkat ini
            </button>
            <button type="button" onClick={onBatal}>
              Batal
            </button>
          </>
        )}
      </div>
    </section>
  );
}

/** Tautan berisi progres perangkat ini. */
function Kirim({ data }: { data: Progres }) {
  const idJudul = useId();
  const [tersalin, setTersalin] = useState(false);
  const isianRef = useRef<HTMLInputElement>(null);
  const tautan = tautanUntuk(buatKode(data));
  useEffect(() => setTersalin(false), [tautan]);

  async function salin() {
    try {
      await navigator.clipboard.writeText(tautan);
      setTersalin(true);
    } catch {
      // Clipboard ditolak browser: pilih teksnya supaya bisa disalin sendiri.
      isianRef.current?.select();
    }
  }

  return (
    <section className="panel pindah-kartu" aria-labelledby={idJudul}>
      <h2 id={idJudul}>Kirim dari perangkat ini</h2>
      {!adaProgres(data) ? (
        <p className="pindah-catatan">Belum ada progres di perangkat ini.</p>
      ) : (
        <>
          <p>{ringkasan(data)}.</p>
          <input
            ref={isianRef}
            className="pindah-tautan"
            readOnly
            value={tautan}
            aria-label="Tautan progres"
            onFocus={(e) => e.currentTarget.select()}
          />
          <div className="pindah-aksi">
            <button type="button" className="utama" onClick={salin}>
              <Ikon nama={tersalin ? 'centang' : 'kode'} />
              {tersalin ? 'Tersalin' : 'Salin tautan'}
            </button>
            {typeof navigator.share === 'function' && (
              <button
                type="button"
                onClick={() =>
                  navigator.share({ title: 'Progres Belajar SQL', url: tautan }).catch(() => {})
                }
              >
                Bagikan
              </button>
            )}
          </div>
          <p className="pindah-catatan">
            Kirim tautan ini ke diri sendiri, mis. lewat WhatsApp atau email, lalu buka di perangkat
            lain. Tautan berisi progres saat ini; setelah belajar lagi, buat tautan baru.
          </p>
        </>
      )}
    </section>
  );
}

/** Untuk aplikasi yang terpasang (terutama di iPhone), yang tidak bisa dibuka dari tautan. */
function Tempel({ onKode }: { onKode: (kode: string) => void }) {
  const idJudul = useId();
  const idIsian = useId();
  const [teks, setTeks] = useState('');
  const [salah, setSalah] = useState(false);

  function kirim(e: FormEvent) {
    e.preventDefault();
    const kode = ambilKode(teks);
    setSalah(!kode);
    if (kode) {
      setTeks('');
      onKode(kode);
    }
  }

  return (
    <section className="panel pindah-kartu" aria-labelledby={idJudul}>
      <h2 id={idJudul}>Terima di perangkat ini</h2>
      <p className="pindah-catatan">
        Buka tautan dari perangkat lain, atau tempel tautannya di sini. Cara tempel ini dibutuhkan
        bila aplikasi dipasang di layar utama iPhone.
      </p>
      <form className="pindah-tempel" onSubmit={kirim}>
        <label htmlFor={idIsian}>Tautan atau kode progres</label>
        <div className="pindah-aksi">
          <input
            id={idIsian}
            value={teks}
            onChange={(e) => {
              setTeks(e.target.value);
              setSalah(false);
            }}
            aria-invalid={salah}
            aria-describedby={salah ? `${idIsian}-salah` : undefined}
            autoComplete="off"
            spellCheck={false}
          />
          <button type="submit">Baca</button>
        </div>
        {salah && (
          <p id={`${idIsian}-salah`} className="pindah-salah">
            Tidak ada kode progres di teks itu. Salin tautan utuhnya dari perangkat asal.
          </p>
        )}
      </form>
    </section>
  );
}
