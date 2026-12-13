import { progresSoal, type Progres } from './store';

/** Bagian dari materi yang dibutuhkan untuk menghitung progres. */
export type MateriProgres = { id: string; latihan: readonly { id: string }[] };

export type StatusMateri = 'belum' | 'sedang' | 'selesai';

export function soalSelesai(progres: Progres, idSoal: string): boolean {
  return progresSoal(progres, idSoal)?.benar !== undefined;
}

/** Soal diselesaikan setelah melihat jawabannya. */
export function soalDibantu(progres: Progres, idSoal: string): boolean {
  return progresSoal(progres, idSoal)?.benar?.petunjuk === 3;
}

export function jumlahBenar(materi: MateriProgres, progres: Progres): number {
  return materi.latihan.filter((l) => soalSelesai(progres, l.id)).length;
}

/** Selesai: semua soal benar. Sedang: sudah dibuka atau ada soal yang benar (SPEC bagian 5). */
export function statusMateri(materi: MateriProgres, progres: Progres): StatusMateri {
  const benar = jumlahBenar(materi, progres);
  if (benar === materi.latihan.length) return 'selesai';
  return benar > 0 || progres.dibuka.includes(materi.id) ? 'sedang' : 'belum';
}

/** Progres sekumpulan materi (semua, atau satu level). Persen dibulatkan ke bawah, tetapi minimal 1 begitu ada yang benar. */
export function hitungProgres(daftar: readonly MateriProgres[], progres: Progres) {
  const benar = daftar.reduce((n, m) => n + jumlahBenar(m, progres), 0);
  const total = daftar.reduce((n, m) => n + m.latihan.length, 0);
  return {
    benar,
    total,
    persen: benar === 0 ? 0 : Math.max(1, Math.floor((benar * 100) / total)),
    materiSelesai: daftar.filter((m) => statusMateri(m, progres) === 'selesai').length,
  };
}

/**
 * Tujuan "Lanjutkan belajar": materi belum selesai yang terakhir dibuka; bila tidak ada, materi
 * pertama yang belum selesai. Null bila semuanya selesai.
 */
export function materiLanjutan<M extends MateriProgres>(
  daftar: readonly M[],
  progres: Progres,
): M | null {
  const belumSelesai = daftar.filter((m) => statusMateri(m, progres) !== 'selesai');
  for (const id of [...progres.dibuka].reverse()) {
    const materi = belumSelesai.find((m) => m.id === id);
    if (materi) return materi;
  }
  return belumSelesai[0] ?? null;
}

/** Ada yang bisa dihapus. */
export function adaProgres(progres: Progres): boolean {
  return progres.dibuka.length > 0 || Object.keys(progres.soal).length > 0 || progres.playground;
}
