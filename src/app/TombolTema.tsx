import { Ikon } from './Ikon';
import { pilihTema, useTema } from './tema';

/** Tombol ganti mode terang/gelap. Ikonnya menunjukkan mode yang akan dipakai. */
export function TombolTema() {
  const lawan = useTema() === 'gelap' ? 'terang' : 'gelap';
  const label = `Ganti ke mode ${lawan}`;
  return (
    <button
      type="button"
      className="tombol-ikon tombol-tema"
      aria-label={label}
      title={label}
      onClick={() => pilihTema(lawan)}
    >
      <Ikon nama={lawan === 'gelap' ? 'bulan' : 'matahari'} />
    </button>
  );
}
