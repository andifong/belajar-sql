import { useEffect, useRef, useState } from 'react';
import { adaProgres } from '../../lib/progress/derive';
import { progres, useProgres } from './progres';

/** Tombol Hapus progres dengan konfirmasi di halaman. Tidak tampil bila belum ada progres. */
export function HapusProgres() {
  const data = useProgres();
  const [langkah, setLangkah] = useState<'awal' | 'yakin' | 'terhapus'>('awal');
  const tombolRef = useRef<HTMLButtonElement>(null);
  const teksRef = useRef<HTMLParagraphElement>(null);
  const pernahBuka = useRef(false);

  // Fokus mengikuti langkahnya: ke pertanyaan atau pesan, lalu kembali ke tombol bila batal.
  useEffect(() => {
    if (langkah !== 'awal') {
      pernahBuka.current = true;
      teksRef.current?.focus();
    } else if (pernahBuka.current) {
      tombolRef.current?.focus();
    }
  }, [langkah]);

  if (langkah === 'terhapus' && !adaProgres(data)) {
    return (
      <p className="hapus-progres-teks" ref={teksRef} tabIndex={-1}>
        Progres sudah dihapus.
      </p>
    );
  }
  if (!adaProgres(data)) return null;
  if (langkah !== 'yakin') {
    return (
      <button
        ref={tombolRef}
        type="button"
        className="hapus-progres-buka"
        onClick={() => setLangkah('yakin')}
      >
        Hapus progres
      </button>
    );
  }
  return (
    <div
      className="hapus-progres"
      role="group"
      aria-labelledby="hapus-progres-teks"
      onKeyDown={(e) => {
        if (e.key === 'Escape') setLangkah('awal');
      }}
    >
      <p id="hapus-progres-teks" className="hapus-progres-teks" ref={teksRef} tabIndex={-1}>
        Hapus semua progres? Latihan yang sudah selesai dan petunjuk yang dibuka akan hilang dan
        tidak bisa dikembalikan.
      </p>
      <div className="hapus-progres-aksi">
        <button
          type="button"
          className="bahaya"
          onClick={() => {
            progres.hapus();
            setLangkah('terhapus');
          }}
        >
          Ya, hapus progres
        </button>
        <button type="button" onClick={() => setLangkah('awal')}>
          Batal
        </button>
      </div>
    </div>
  );
}
