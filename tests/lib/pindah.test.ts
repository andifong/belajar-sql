import { describe, expect, it } from 'vitest';
import { MATERI } from '../../src/content';
import {
  ambilKode,
  bacaKode,
  buatKode,
  gabungProgres,
  samaIsi,
} from '../../src/lib/progress/pindah';
import {
  buatPenyimpanan,
  KUNCI_PROGRES,
  PROGRES_KOSONG,
  type Progres,
} from '../../src/lib/progress/store';

const contoh: Progres = {
  versi: 1,
  dibuka: ['select', 'where'],
  soal: {
    'select-1': { petunjuk: 0, benar: { petunjuk: 0 } },
    'select-2': { petunjuk: 3, benar: { petunjuk: 2 } },
    'where-1': { petunjuk: 1 },
  },
  playground: true,
};

/** Semua materi dibuka dan semua latihan benar dengan petunjuk penuh: progres terbesar. */
const penuh: Progres = {
  versi: 1,
  dibuka: MATERI.map((m) => m.id),
  soal: Object.fromEntries(
    MATERI.flatMap((m) => m.latihan).map((l) => [l.id, { petunjuk: 3, benar: { petunjuk: 3 } }]),
  ),
  playground: true,
};

describe('kode pindah progres', () => {
  it('progres → kode → progres yang sama persis', () => {
    expect(bacaKode(buatKode(contoh))).toEqual(contoh);
    expect(bacaKode(buatKode(PROGRES_KOSONG))).toEqual(PROGRES_KOSONG);
    expect(bacaKode(buatKode(penuh))).toEqual(penuh);
  });

  it('kodenya aman ditaruh di tautan dan tetap pendek untuk progres penuh', () => {
    const kode = buatKode(penuh);
    expect(kode).toMatch(/^p1\.[A-Za-z0-9_-]+$/);
    expect(kode.length).toBeLessThan(3000);
  });

  it('kode rusak, terpotong, atau versi lain → null', () => {
    const kode = buatKode(contoh);
    for (const salah of [
      '',
      'halo',
      'p1.',
      'p1.!!!',
      kode.slice(0, -10),
      kode.replace('p1.', 'p2.'),
      'p1.' + btoa('[1,2]'),
      'p1.' + btoa('{"d":"x","s":{}}'),
    ]) {
      expect(bacaKode(salah), salah).toBeNull();
    }
  });

  it('butir yang tidak sah dibuang, sisanya tetap terbaca', () => {
    const json = JSON.stringify({
      d: ['select', 5],
      s: { a: 4, b: 20, c: -1, d: 1.5, e: 'x', f: 7 },
    });
    const kode = 'p1.' + btoa(json).replace(/=+$/, '');
    expect(bacaKode(kode)).toEqual({
      versi: 1,
      dibuka: ['select'],
      soal: {
        a: { petunjuk: 0, benar: { petunjuk: 0 } },
        f: { petunjuk: 3, benar: { petunjuk: 0 } },
      },
      playground: false,
    });
  });

  it('mengambil kode dari tautan utuh atau dari kodenya saja', () => {
    const kode = buatKode(contoh);
    expect(ambilKode(`https://contoh.test/belajar-sql/#/pindah/${kode}`)).toBe(kode);
    expect(ambilKode(`  ${kode}\n`)).toBe(kode);
    expect(ambilKode('Ini progres saya: ' + kode + ' ya')).toBe(kode);
    expect(ambilKode('https://contoh.test/belajar-sql/')).toBeNull();
  });
});

describe('menggabungkan progres', () => {
  const laptop: Progres = {
    versi: 1,
    dibuka: ['select', 'where'],
    soal: {
      'select-1': { petunjuk: 0, benar: { petunjuk: 0 } },
      'select-2': { petunjuk: 2 },
      'where-1': { petunjuk: 3, benar: { petunjuk: 3 } },
    },
    playground: false,
  };
  const hp: Progres = {
    versi: 1,
    dibuka: ['join', 'select'],
    soal: {
      'select-2': { petunjuk: 1, benar: { petunjuk: 1 } },
      'where-1': { petunjuk: 1, benar: { petunjuk: 1 } },
      'join-1': { petunjuk: 0, benar: { petunjuk: 0 } },
    },
    playground: true,
  };

  it('tidak ada yang hilang: semua yang benar di salah satu perangkat tetap benar', () => {
    expect(gabungProgres(laptop, hp)).toEqual({
      versi: 1,
      // Materi terakhir di perangkat ini tetap di ujung (tombol "Lanjutkan" tidak berpindah).
      dibuka: ['join', 'select', 'where'],
      soal: {
        'select-1': { petunjuk: 0, benar: { petunjuk: 0 } },
        // Petunjuk yang pernah dibuka: yang paling jauh. Catatan saat benar: yang paling sedikit.
        'select-2': { petunjuk: 2, benar: { petunjuk: 1 } },
        'where-1': { petunjuk: 3, benar: { petunjuk: 1 } },
        'join-1': { petunjuk: 0, benar: { petunjuk: 0 } },
      },
      playground: true,
    });
  });

  it('isinya sama dari arah mana pun, dan menggabung dua kali tidak mengubah apa-apa', () => {
    expect(samaIsi(gabungProgres(laptop, hp), gabungProgres(hp, laptop))).toBe(true);
    const sekali = gabungProgres(laptop, hp);
    expect(gabungProgres(sekali, hp)).toEqual(sekali);
    expect(gabungProgres(laptop, PROGRES_KOSONG)).toEqual(laptop);
    expect(gabungProgres(PROGRES_KOSONG, laptop)).toEqual(laptop);
  });

  it('samaIsi mengabaikan urutan materi dibuka', () => {
    expect(samaIsi(laptop, { ...laptop, dibuka: ['where', 'select'] })).toBe(true);
    expect(samaIsi(laptop, hp)).toBe(false);
  });

  it('penyimpanan: ganti() menyimpan dan mengumumkan, kecuali isinya sama', () => {
    const isi = new Map<string, string>();
    const tempat = {
      getItem: (k: string) => isi.get(k) ?? null,
      setItem: (k: string, v: string) => void isi.set(k, v),
      removeItem: (k: string) => void isi.delete(k),
    };
    const simpan = buatPenyimpanan(tempat);
    let umum = 0;
    simpan.langganan(() => umum++);
    simpan.ganti(gabungProgres(simpan.baca(), hp));
    expect(JSON.parse(isi.get(KUNCI_PROGRES)!)).toEqual(hp);
    simpan.ganti(gabungProgres(simpan.baca(), hp));
    expect(umum).toBe(1);
  });
});
