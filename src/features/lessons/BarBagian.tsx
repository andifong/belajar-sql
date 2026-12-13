import { useEffect, useState } from 'react';

export type Bagian = { id: string; label: string; info?: string };

/** Bagian dianggap sedang dibaca bila judulnya sudah melewati garis ini (tepat di bawah bar). */
const GARIS_BACA = 160;

/** Bar yang menempel di atas halaman materi: lompat ke bagian, dan menandai bagian yang dibaca. */
export function BarBagian({ bagian }: { bagian: Bagian[] }) {
  const [aktif, setAktif] = useState(bagian[0].id);
  const idBagian = bagian.map((b) => b.id).join(' ');

  useEffect(() => {
    const ids = idBagian.split(' ');
    let bingkai = 0;
    function ukur() {
      bingkai = 0;
      const diBawah =
        window.scrollY > 0 &&
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      const lewat = ids.filter(
        (id) =>
          (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) <= GARIS_BACA,
      );
      setAktif(diBawah ? ids[ids.length - 1] : (lewat[lewat.length - 1] ?? ids[0]));
    }
    function onScroll() {
      if (!bingkai) bingkai = requestAnimationFrame(ukur);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(bingkai);
    };
  }, [idBagian]);

  // Tombol, bukan tautan "#id": hash alamat sudah dipakai untuk rute halaman.
  function lompat(id: string) {
    const judul = document.getElementById(id);
    if (!judul) return;
    const kurangiGerak = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    judul.tabIndex = -1;
    judul.focus({ preventScroll: true });
    judul.scrollIntoView?.({ behavior: kurangiGerak ? 'auto' : 'smooth', block: 'start' });
  }

  return (
    <nav className="bar-bagian" aria-label="Bagian di halaman ini">
      {bagian.map((b) => (
        <button
          key={b.id}
          type="button"
          aria-current={b.id === aktif ? 'true' : undefined}
          onClick={() => lompat(b.id)}
        >
          {b.label}
          {b.info && <span className="bar-bagian-info">{b.info}</span>}
        </button>
      ))}
    </nav>
  );
}
