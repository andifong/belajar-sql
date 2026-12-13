import { Ikon } from '../../app/Ikon';
import type { StatusMateri } from '../../lib/progress/derive';

const LABEL: Record<StatusMateri, string> = {
  belum: 'Belum mulai',
  sedang: 'Sedang dikerjakan',
  selesai: 'Selesai',
};

/** Tanda kecil status materi. "Belum mulai" tidak diberi tanda supaya daftar tetap tenang. */
export function TandaStatus({ status }: { status: StatusMateri }) {
  if (status === 'belum') return null;
  return (
    <span className={`tanda-status ${status}`} title={LABEL[status]}>
      {status === 'selesai' && <Ikon nama="centang" />}
      <span className="sr-only">{LABEL[status]}</span>
    </span>
  );
}
