import { Ikon, type NamaIkon } from '../../app/Ikon';
import { MATERI } from '../../content';
import { LENCANA, sudahDidapat } from '../../lib/progress/badges';
import type { Progres } from '../../lib/progress/store';

const IKON: Record<string, NamaIkon> = {
  'join-pertama': 'gabung',
  'tanpa-petunjuk': 'lampu',
  penjelajah: 'kode',
};

export function ikonLencana(id: string): NamaIkon {
  return IKON[id] ?? 'medali';
}

/** Semua lencana: yang sudah didapat berwarna, yang belum abu-abu dengan cara mendapatkannya. */
export function Badges({ data }: { data: Progres }) {
  const daftar = LENCANA.map((l) => {
    const kemajuan = l.kemajuan(MATERI, data);
    return { ...l, ...kemajuan, didapat: sudahDidapat(kemajuan) };
  });
  return (
    <section className="panel lencana" aria-labelledby="dashboard-lencana">
      <header className="lencana-kepala">
        <h2 id="dashboard-lencana">Lencana</h2>
        <span>
          {daftar.filter((l) => l.didapat).length} dari {daftar.length} didapat
        </span>
      </header>
      <ul>
        {daftar.map((l) => (
          <li key={l.id} className={l.didapat ? 'didapat' : undefined}>
            <span className="lencana-ikon">
              <Ikon nama={ikonLencana(l.id)} />
            </span>
            <span>
              <span className="lencana-nama">{l.nama}</span>
              <span className="lencana-syarat">{l.syarat}</span>
              <span className="lencana-status">
                {l.didapat
                  ? 'Didapat'
                  : l.target > 1
                    ? `${l.kini} dari ${l.target}`
                    : 'Belum didapat'}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
