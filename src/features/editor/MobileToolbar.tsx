import { Ikon } from '../../app/Ikon';

const SISIPAN = ['SELECT', 'FROM', 'WHERE', '*', ';'] as const;

const NAMA_SIMBOL: Record<string, string> = { '*': 'bintang', ';': 'titik koma' };

type Props = {
  onSisip: (teks: string) => void;
  onJalankan: () => void;
};

/** Toolbar cepat di atas editor (khusus HP): kata dan simbol yang repot diketik di keyboard HP. */
export function MobileToolbar({ onSisip, onJalankan }: Props) {
  return (
    <div
      className="editor-toolbar"
      role="group"
      aria-label="Toolbar editor"
      // Fokus tetap di editor, supaya keyboard HP tidak menutup setiap kali tombol ditekan.
      onMouseDown={(e) => e.preventDefault()}
    >
      <button type="button" className="utama" aria-label="Jalankan query" onClick={onJalankan}>
        <Ikon nama="play" />
      </button>
      {SISIPAN.map((teks) => (
        <button
          key={teks}
          type="button"
          aria-label={`Sisipkan ${NAMA_SIMBOL[teks] ?? teks}`}
          onClick={() => onSisip(teks)}
        >
          {teks}
        </button>
      ))}
    </div>
  );
}
