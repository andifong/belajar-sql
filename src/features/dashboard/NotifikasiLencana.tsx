import { useEffect, useRef, useState } from 'react';
import { Ikon } from '../../app/Ikon';
import { MATERI } from '../../content';
import { idDidapat, LENCANA } from '../../lib/progress/badges';
import { ikonLencana } from './Badges';
import { progres } from './progres';

const LAMA_TAMPIL = 8000;

/**
 * Pemberitahuan kecil saat lencana baru didapat. Yang dibandingkan adalah lencana sebelum dan
 * sesudah progres berubah, jadi lencana lama tidak diumumkan lagi saat halaman dimuat ulang.
 */
export function NotifikasiLencana() {
  const [tampil, setTampil] = useState<readonly string[]>([]);
  /** Kursor atau fokus sedang di pemberitahuan: jangan menghilang saat dibaca. */
  const [ditahan, setDitahan] = useState(false);
  const asalFokus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    let lama = idDidapat(MATERI, progres.baca());
    return progres.langganan(() => {
      const kini = idDidapat(MATERI, progres.baca());
      const baru = kini.filter((id) => !lama.includes(id));
      lama = kini;
      // Tab di belakang hanya mencatat; pemberitahuannya sudah muncul di tab yang dipakai.
      const umumkan = document.visibilityState === 'hidden' ? [] : baru;
      setTampil((t) => {
        const sisa = t.filter((id) => kini.includes(id));
        return umumkan.length === 0 && sisa.length === t.length ? t : [...sisa, ...umumkan];
      });
    });
  }, []);

  useEffect(() => {
    if (tampil.length === 0 || ditahan) return;
    const jeda = setTimeout(() => setTampil([]), LAMA_TAMPIL);
    return () => clearTimeout(jeda);
  }, [tampil, ditahan]);

  function tutup() {
    setTampil([]);
    setDitahan(false);
    // Fokus kembali ke tempat sebelumnya (mis. tombol Cek jawaban), bukan hilang ke awal halaman.
    asalFokus.current?.focus({ preventScroll: true });
    asalFokus.current = null;
  }

  return (
    // Selalu ada di halaman supaya pembaca layar mengumumkan isi yang baru masuk.
    <div className="notifikasi-lencana" role="status">
      {tampil.length > 0 && (
        <div
          className="notifikasi-lencana-isi"
          onMouseEnter={() => setDitahan(true)}
          onMouseLeave={() => setDitahan(false)}
          onFocus={(e) => {
            if (e.relatedTarget instanceof HTMLElement) asalFokus.current = e.relatedTarget;
            setDitahan(true);
          }}
          onBlur={() => setDitahan(false)}
        >
          <ul>
            {LENCANA.filter((l) => tampil.includes(l.id)).map((l) => (
              <li key={l.id}>
                <span className="lencana-ikon">
                  <Ikon nama={ikonLencana(l.id)} />
                </span>
                <span>
                  Lencana baru: <strong>{l.nama}</strong>
                </span>
              </li>
            ))}
          </ul>
          <button type="button" className="tombol-ikon" aria-label="Tutup" onClick={tutup}>
            <Ikon nama="x" />
          </button>
        </div>
      )}
    </div>
  );
}
