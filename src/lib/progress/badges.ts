import type { Level } from '../../content/types';
import { hitungProgres, jumlahBenar, type MateriProgres } from './derive';
import type { Progres } from './store';

export type MateriLencana = MateriProgres & { level: Level };

/** Sejauh mana syarat lencana terpenuhi. Didapat saat `kini` mencapai `target`. */
export type Kemajuan = { kini: number; target: number };

export type Lencana = {
  id: string;
  nama: string;
  /** Cara mendapatkannya, sebagai kalimat perintah. */
  syarat: string;
  kemajuan: (daftar: readonly MateriLencana[], progres: Progres) => Kemajuan;
};

const TARGET_TANPA_PETUNJUK = 5;
const MATERI_JOIN = ['inner-join', 'left-join'];

function lencanaLevel(level: Level, nama: string): Lencana {
  return {
    id: `level-${level}`,
    nama: `Level ${nama}`,
    syarat: `Selesaikan semua materi level ${nama}`,
    kemajuan: (daftar, progres) => {
      const materi = daftar.filter((m) => m.level === level);
      return { kini: hitungProgres(materi, progres).materiSelesai, target: materi.length };
    },
  };
}

/**
 * Aturan lencana. Semuanya dihitung dari progres mentah dan tidak disimpan, jadi aturan bisa
 * ditambah atau diubah tanpa menyentuh data pengguna.
 */
export const LENCANA: readonly Lencana[] = [
  lencanaLevel('dasar', 'Dasar'),
  lencanaLevel('menengah', 'Menengah'),
  lencanaLevel('lanjutan', 'Lanjutan'),
  {
    id: 'join-pertama',
    nama: 'JOIN Pertama',
    syarat: 'Jawab benar satu latihan di materi INNER JOIN atau LEFT JOIN',
    kemajuan: (daftar, progres) => ({
      kini: daftar.some((m) => MATERI_JOIN.includes(m.id) && jumlahBenar(m, progres) > 0) ? 1 : 0,
      target: 1,
    }),
  },
  {
    id: 'tanpa-petunjuk',
    nama: 'Tanpa Petunjuk',
    syarat: `Jawab benar ${TARGET_TANPA_PETUNJUK} latihan tanpa membuka petunjuk`,
    kemajuan: (_, progres) => ({
      kini: Math.min(
        TARGET_TANPA_PETUNJUK,
        Object.values(progres.soal).filter((s) => s.benar?.petunjuk === 0).length,
      ),
      target: TARGET_TANPA_PETUNJUK,
    }),
  },
  {
    id: 'penjelajah',
    nama: 'Penjelajah',
    syarat: 'Jalankan satu query di playground',
    kemajuan: (_, progres) => ({ kini: progres.playground ? 1 : 0, target: 1 }),
  },
];

export function sudahDidapat({ kini, target }: Kemajuan): boolean {
  return target > 0 && kini >= target;
}

/** Id semua lencana yang sudah didapat, dalam urutan `LENCANA`. */
export function idDidapat(daftar: readonly MateriLencana[], progres: Progres): string[] {
  return LENCANA.filter((l) => sudahDidapat(l.kemajuan(daftar, progres))).map((l) => l.id);
}
