import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Ikon } from '../../app/Ikon';
import { TeksKode } from '../../app/TeksKode';

/** 0 = belum ada yang dibuka, 1 = petunjuk 1, 2 = petunjuk 2, 3 = jawaban sudah dilihat. */
export type TingkatPetunjuk = 0 | 1 | 2 | 3;

type Props = {
  /** Awalan id unik per latihan (untuk aria-controls). */
  idDasar: string;
  petunjuk: readonly [string, string];
  kunci: string;
  /** Tingkat yang sudah dibuka. Disimpan pemanggil supaya bisa ikut disimpan sebagai progres. */
  dibuka: TingkatPetunjuk;
  /** Dipanggil saat tingkat berikutnya dibuka (1, 2, lalu 3 setelah konfirmasi). */
  onBuka: (tingkat: 1 | 2 | 3) => void;
  /** Tombol "Salin ke editor" di bawah jawaban. */
  onSalin: (sql: string) => void;
};

const LABEL = { 1: 'Petunjuk 1', 2: 'Petunjuk 2', 3: 'Lihat jawaban' } as const;
const TINGKAT = [1, 2, 3] as const;

/**
 * Petunjuk bertahap: Petunjuk 1 → Petunjuk 2 → Lihat jawaban (dengan konfirmasi).
 * Tombol berikutnya baru aktif setelah yang sebelumnya dibuka (sebelumnya `aria-disabled`). Yang sudah dibuka bisa
 * disembunyikan lagi tanpa mengurangi tingkatnya.
 */
export function Hints({ idDasar, petunjuk, kunci, dibuka, onBuka, onSalin }: Props) {
  /**
   * Tingkat yang sudah dibuka tapi sedang disembunyikan. Yang dibuka di kunjungan sebelumnya mulai
   * tersembunyi, supaya jawaban tidak langsung terlihat saat mengulang latihan.
   */
  const [tersembunyi, setTersembunyi] = useState<ReadonlySet<number>>(
    () => new Set(TINGKAT.filter((t) => t <= dibuka)),
  );
  const [konfirmasi, setKonfirmasi] = useState(false);
  /** Id elemen yang difokuskan setelah render berikutnya (isi yang baru terbuka, dsb.). */
  const fokusBerikutnya = useRef<string | null>(null);

  useEffect(() => {
    const id = fokusBerikutnya.current;
    if (!id) return;
    fokusBerikutnya.current = null;
    document.getElementById(id)?.focus();
  });

  const id = (t: 1 | 2 | 3) => (t === 3 ? `${idDasar}-jawaban` : `${idDasar}-petunjuk-${t}`);
  const idKonfirmasi = `${idDasar}-konfirmasi`;
  const tampil = (t: number) => t <= dibuka && !tersembunyi.has(t);

  function setTampil(t: number, ya: boolean) {
    setTersembunyi((lama) => {
      const baru = new Set(lama);
      if (ya) baru.delete(t);
      else baru.add(t);
      return baru;
    });
  }

  function klik(t: 1 | 2 | 3) {
    // Terkunci (aria-disabled, tetap bisa difokus supaya pembaca layar tahu tombolnya ada).
    if (t > dibuka + 1) return;
    if (t <= dibuka) {
      // Sudah pernah dibuka: tampilkan/sembunyikan.
      const akanTampil = !tampil(t);
      setTampil(t, akanTampil);
      if (akanTampil) fokusBerikutnya.current = id(t);
      return;
    }
    if (t === 3) {
      setKonfirmasi(true);
      fokusBerikutnya.current = `${idKonfirmasi}-teks`;
      return;
    }
    buka(t);
  }

  function buka(t: 1 | 2 | 3) {
    setTampil(t, true);
    onBuka(t);
    fokusBerikutnya.current = id(t);
  }

  function batal() {
    setKonfirmasi(false);
    fokusBerikutnya.current = `${idDasar}-tombol-3`;
  }

  function tombolKonfirmasi(e: KeyboardEvent) {
    if (e.key === 'Escape') {
      e.preventDefault();
      batal();
    }
  }

  return (
    <div className="petunjuk">
      <div className="petunjuk-tombol">
        {TINGKAT.map((t) => (
          <button
            key={t}
            id={`${idDasar}-tombol-${t}`}
            className="petunjuk-buka"
            aria-expanded={tampil(t)}
            aria-controls={id(t)}
            aria-disabled={t > dibuka + 1}
            onClick={() => klik(t)}
          >
            {t === 1 && <Ikon nama="lampu" />}
            {LABEL[t]}
          </button>
        ))}
      </div>

      {konfirmasi && (
        <div
          className="petunjuk-konfirmasi"
          id={idKonfirmasi}
          role="group"
          aria-labelledby={`${idKonfirmasi}-teks`}
          onKeyDown={tombolKonfirmasi}
        >
          <p id={`${idKonfirmasi}-teks`} tabIndex={-1}>
            Yakin? Coba sekali lagi dulu. Jawaban yang ditemukan sendiri lebih mudah diingat.
          </p>
          <div className="petunjuk-konfirmasi-aksi">
            <button
              className="utama"
              onClick={() => {
                setKonfirmasi(false);
                buka(3);
              }}
            >
              Ya, lihat jawaban
            </button>
            <button onClick={batal}>Batal</button>
          </div>
        </div>
      )}

      {([1, 2] as const).map((t) => (
        <div key={t} id={id(t)} className="petunjuk-isi" tabIndex={-1} hidden={!tampil(t)}>
          {t <= dibuka && (
            <>
              <strong>{LABEL[t]}:</strong> <TeksKode teks={petunjuk[t - 1]} />
            </>
          )}
        </div>
      ))}

      <div id={id(3)} className="petunjuk-isi petunjuk-jawaban" tabIndex={-1} hidden={!tampil(3)}>
        {dibuka >= 3 && (
          <>
            <strong>Jawaban:</strong>
            <pre>
              <code>{kunci}</code>
            </pre>
            <button onClick={() => onSalin(kunci)}>
              <Ikon nama="kode" />
              Salin ke editor
            </button>
          </>
        )}
      </div>
    </div>
  );
}
