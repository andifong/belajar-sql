import { describe, expect, it } from 'vitest';
import { MATERI } from '../../src/content';
import { idDidapat, LENCANA, type MateriLencana } from '../../src/lib/progress/badges';
import {
  buatPenyimpanan,
  PROGRES_KOSONG,
  type Penyimpanan,
  type Tingkat,
} from '../../src/lib/progress/store';

function materi(id: string, level: MateriLencana['level'], jumlah: number): MateriLencana {
  return {
    id,
    level,
    latihan: Array.from({ length: jumlah }, (_, i) => ({ id: `${id}-${i + 1}` })),
  };
}
const DAFTAR = [
  materi('select', 'dasar', 3),
  materi('where', 'dasar', 3),
  materi('inner-join', 'menengah', 2),
  materi('left-join', 'menengah', 2),
  materi('cte', 'lanjutan', 1),
];

function benar(p: Penyimpanan, id: string, petunjuk: Tingkat = 0) {
  p.tandaiPetunjuk(id, petunjuk);
  p.tandaiBenar(id);
}
function didapat(aksi: (p: Penyimpanan) => void) {
  const p = buatPenyimpanan(null);
  aksi(p);
  return idDidapat(DAFTAR, p.baca());
}
const semua = (id: string, petunjuk?: Tingkat) => (p: Penyimpanan) =>
  DAFTAR.find((m) => m.id === id)!.latihan.forEach((l) => benar(p, l.id, petunjuk));

describe('Lencana', () => {
  it('progres kosong: tidak ada lencana', () => {
    expect(idDidapat(DAFTAR, PROGRES_KOSONG)).toEqual([]);
  });

  it('level: baru didapat setelah semua materi di level itu selesai, dibantu pun dihitung', () => {
    expect(didapat(semua('select', 3))).toEqual([]);
    expect(
      didapat((p) => {
        semua('select', 3)(p);
        semua('where', 3)(p);
      }),
    ).toEqual(['level-dasar']);
    expect(didapat(semua('cte', 1))).toEqual(['level-lanjutan']);
    expect(
      didapat((p) => {
        semua('inner-join', 1)(p);
        semua('left-join', 1)(p);
      }),
    ).toEqual(['level-menengah', 'join-pertama']);
  });

  it('level tanpa materi tidak dianggap selesai', () => {
    expect(idDidapat([], PROGRES_KOSONG)).toEqual([]);
  });

  it('JOIN Pertama: satu soal benar di INNER JOIN atau LEFT JOIN; membuka materi saja tidak cukup', () => {
    expect(didapat((p) => p.tandaiDibuka('inner-join'))).toEqual([]);
    expect(didapat((p) => benar(p, 'inner-join-2', 1))).toEqual(['join-pertama']);
    expect(didapat((p) => benar(p, 'left-join-1', 3))).toEqual(['join-pertama']);
  });

  it('Tanpa Petunjuk: tepat pada soal kelima yang benar tanpa membuka petunjuk', () => {
    const lima = ['select-1', 'select-2', 'select-3', 'where-1', 'where-2'];
    expect(didapat((p) => lima.slice(1).forEach((id) => benar(p, id)))).toEqual([]);
    expect(didapat((p) => lima.forEach((id) => benar(p, id)))).toEqual(['tanpa-petunjuk']);
    // Satu petunjuk saja sudah membuat soal itu tidak dihitung.
    expect(didapat((p) => lima.forEach((id, i) => benar(p, id, i === 0 ? 1 : 0)))).toEqual([]);
  });

  it('Tanpa Petunjuk tidak hilang bila petunjuk dibuka setelah soalnya benar', () => {
    expect(
      didapat((p) => {
        const lima = ['select-1', 'select-2', 'select-3', 'where-1', 'where-2'];
        lima.forEach((id) => benar(p, id));
        lima.forEach((id) => p.tandaiPetunjuk(id, 3));
      }),
    ).toEqual(['tanpa-petunjuk']);
  });

  it('Penjelajah: playground pernah dipakai', () => {
    expect(didapat((p) => p.tandaiPlayground())).toEqual(['penjelajah']);
  });

  it('kemajuan lencana tidak melewati targetnya', () => {
    const p = buatPenyimpanan(null);
    DAFTAR.forEach((m) => semua(m.id)(p));
    for (const l of LENCANA) {
      const { kini, target } = l.kemajuan(DAFTAR, p.baca());
      expect(kini).toBeLessThanOrEqual(target);
    }
  });

  it('semua lencana bisa didapat dari materi yang sebenarnya', () => {
    const p = buatPenyimpanan(null);
    MATERI.forEach((m) => m.latihan.forEach((l) => p.tandaiBenar(l.id)));
    p.tandaiPlayground();
    expect(idDidapat(MATERI, p.baca())).toEqual(LENCANA.map((l) => l.id));
  });
});
