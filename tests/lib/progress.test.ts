import { describe, expect, it, vi } from 'vitest';
import {
  adaProgres,
  hitungProgres,
  materiLanjutan,
  soalDibantu,
  soalSelesai,
  statusMateri,
  type MateriProgres,
} from '../../src/lib/progress/derive';
import {
  bacaData,
  buatPenyimpanan,
  KUNCI_PROGRES,
  PROGRES_KOSONG,
  type TempatSimpan,
} from '../../src/lib/progress/store';

function tempatTiruan(awal?: string) {
  const isi = new Map<string, string>(awal === undefined ? [] : [[KUNCI_PROGRES, awal]]);
  return {
    isi,
    getItem: (k: string) => isi.get(k) ?? null,
    setItem: (k: string, v: string) => void isi.set(k, v),
    removeItem: (k: string) => void isi.delete(k),
  };
}

const materi = (id: string, jumlah: number): MateriProgres => ({
  id,
  latihan: Array.from({ length: jumlah }, (_, i) => ({ id: `${id}-${i + 1}` })),
});
const A = materi('a', 2);
const B = materi('b', 3);
const C = materi('c', 1);
const SEMUA = [A, B, C];

describe('penyimpanan progres', () => {
  it('menyimpan ke storage dan terbaca lagi oleh penyimpanan baru (seperti refresh)', () => {
    const tempat = tempatTiruan();
    const p = buatPenyimpanan(tempat);
    p.tandaiDibuka('a');
    p.tandaiPetunjuk('a-1', 2);
    p.tandaiBenar('a-1');
    p.tandaiPlayground();

    const baru = buatPenyimpanan(tempat);
    expect(baru.baca()).toEqual({
      versi: 1,
      dibuka: ['a'],
      soal: { 'a-1': { petunjuk: 2, benar: { petunjuk: 2 } } },
      playground: true,
    });
    expect(baru.tersimpan()).toBe(true);
  });

  it('materi yang dibuka lagi pindah ke urutan terakhir, tanpa kembar', () => {
    const p = buatPenyimpanan(tempatTiruan());
    for (const id of ['a', 'b', 'a']) p.tandaiDibuka(id);
    expect(p.baca().dibuka).toEqual(['b', 'a']);
  });

  it('tingkat petunjuk tidak pernah turun', () => {
    const p = buatPenyimpanan(tempatTiruan());
    p.tandaiPetunjuk('a-1', 3);
    p.tandaiPetunjuk('a-1', 1);
    expect(p.baca().soal['a-1'].petunjuk).toBe(3);
  });

  it('dibantu ditentukan saat pertama kali benar, dan tidak berubah sesudahnya', () => {
    const p = buatPenyimpanan(tempatTiruan());
    p.tandaiBenar('a-1');
    p.tandaiPetunjuk('a-1', 3);
    p.tandaiBenar('a-1');
    expect(soalDibantu(p.baca(), 'a-1')).toBe(false);

    p.tandaiPetunjuk('a-2', 3);
    expect(soalSelesai(p.baca(), 'a-2')).toBe(false);
    p.tandaiBenar('a-2');
    expect(soalDibantu(p.baca(), 'a-2')).toBe(true);
  });

  it('memberi tahu pelanggan hanya bila datanya berubah', () => {
    const p = buatPenyimpanan(tempatTiruan());
    const dengar = vi.fn();
    const berhenti = p.langganan(dengar);
    p.tandaiDibuka('a');
    const sebelum = p.baca();
    p.tandaiDibuka('a');
    expect(p.baca()).toBe(sebelum);
    expect(dengar).toHaveBeenCalledTimes(1);
    berhenti();
    p.tandaiDibuka('b');
    expect(dengar).toHaveBeenCalledTimes(1);
  });

  it('hapus mengosongkan progres dan storage', () => {
    const tempat = tempatTiruan();
    const p = buatPenyimpanan(tempat);
    p.tandaiBenar('a-1');
    p.hapus();
    expect(p.baca()).toEqual(PROGRES_KOSONG);
    expect(tempat.isi.size).toBe(0);
  });

  it('muatUlang mengambil perubahan dari tab lain', () => {
    const tempat = tempatTiruan();
    const tab1 = buatPenyimpanan(tempat);
    const tab2 = buatPenyimpanan(tempat);
    tab2.tandaiBenar('b-1');
    tab1.muatUlang();
    tab1.tandaiBenar('a-1');
    expect(Object.keys(buatPenyimpanan(tempat).baca().soal).sort()).toEqual(['a-1', 'b-1']);
  });

  it('tanpa storage: tetap berjalan di memori dan melaporkan tidak tersimpan', () => {
    const p = buatPenyimpanan(null);
    p.tandaiBenar('a-1');
    expect(soalSelesai(p.baca(), 'a-1')).toBe(true);
    expect(p.tersimpan()).toBe(false);
  });

  it('storage yang menolak (diblokir atau penuh) tidak membuat crash', () => {
    const tolak = () => {
      throw new Error('ditolak');
    };
    const diblokir: TempatSimpan = { getItem: tolak, setItem: tolak, removeItem: tolak };
    const p = buatPenyimpanan(diblokir);
    expect(p.tersimpan()).toBe(false);
    p.tandaiBenar('a-1');
    p.hapus();
    expect(p.baca()).toEqual(PROGRES_KOSONG);

    const penuh = tempatTiruan();
    const q = buatPenyimpanan(penuh);
    expect(q.tersimpan()).toBe(true);
    penuh.setItem = tolak;
    q.tandaiBenar('a-1');
    expect(soalSelesai(q.baca(), 'a-1')).toBe(true);
    expect(q.tersimpan()).toBe(false);
  });
});

describe('bacaData: data rusak', () => {
  it.each([
    null,
    '',
    '{rusak',
    'null',
    '[]',
    '42',
    '{}',
    '{"versi":2,"dibuka":["a"],"soal":{},"playground":true}',
    '{"versi":"1","dibuka":["a"]}',
  ])('%s → progres kosong', (mentah) => {
    expect(bacaData(mentah)).toEqual(PROGRES_KOSONG);
  });

  it('bagian yang rusak dibuang, bagian yang baik tetap dipakai', () => {
    const data = bacaData(
      JSON.stringify({
        versi: 1,
        dibuka: ['a', 5, null, 'a', 'b'],
        soal: {
          'a-1': { petunjuk: 1, benar: { petunjuk: 1 } },
          'a-2': 'rusak',
          'b-1': { petunjuk: 9, benar: true },
          'b-2': { petunjuk: 2 },
          'b-3': null,
        },
        playground: 'ya',
      }),
    );
    expect(data).toEqual({
      versi: 1,
      dibuka: ['a', 'b'],
      soal: { 'a-1': { petunjuk: 1, benar: { petunjuk: 1 } }, 'b-2': { petunjuk: 2 } },
      playground: false,
    });
  });

  it('id soal yang aneh tidak mengganggu prototipe objek', () => {
    const data = bacaData('{"versi":1,"dibuka":[],"soal":{"__proto__":{"petunjuk":3}}}');
    expect(soalSelesai(data, 'toString')).toBe(false);
    expect(soalSelesai(data, 'constructor')).toBe(false);
  });
});

describe('turunan', () => {
  function isi(aksi: (p: ReturnType<typeof buatPenyimpanan>) => void) {
    const p = buatPenyimpanan(null);
    aksi(p);
    return p.baca();
  }

  it('statusMateri: belum → sedang (dibuka atau ada yang benar) → selesai', () => {
    expect(statusMateri(A, PROGRES_KOSONG)).toBe('belum');
    expect(
      statusMateri(
        A,
        isi((p) => p.tandaiDibuka('a')),
      ),
    ).toBe('sedang');
    expect(
      statusMateri(
        A,
        isi((p) => p.tandaiBenar('a-2')),
      ),
    ).toBe('sedang');
    const dibantu = isi((p) => {
      p.tandaiBenar('a-1');
      p.tandaiPetunjuk('a-2', 3);
      p.tandaiBenar('a-2');
    });
    // Soal yang dibantu tetap dihitung selesai (SPEC bagian 4).
    expect(statusMateri(A, dibantu)).toBe('selesai');
    expect(statusMateri(B, dibantu)).toBe('belum');
  });

  it('hitungProgres: soal benar ÷ total soal; id yang tidak dikenal diabaikan', () => {
    const data = isi((p) => ['a-1', 'a-2', 'b-1', 'lama-9'].forEach((id) => p.tandaiBenar(id)));
    expect(hitungProgres(SEMUA, data)).toEqual({
      benar: 3,
      total: 6,
      persen: 50,
      materiSelesai: 1,
    });
    expect(hitungProgres([], data)).toEqual({ benar: 0, total: 0, persen: 0, materiSelesai: 0 });
  });

  it('persen baru 100 bila semuanya benar (dibulatkan ke bawah)', () => {
    const banyak = materi('z', 300);
    const data = isi((p) => banyak.latihan.slice(1).forEach((l) => p.tandaiBenar(l.id)));
    expect(hitungProgres([banyak], data).persen).toBe(99);
    // Satu soal dari 300 sudah terlihat sebagai kemajuan, bukan 0%.
    const satu = isi((p) => p.tandaiBenar('z-1'));
    expect(hitungProgres([banyak], satu).persen).toBe(1);
  });

  it('materiLanjutan: yang terakhir dibuka dan belum selesai, lalu yang pertama belum selesai', () => {
    expect(materiLanjutan(SEMUA, PROGRES_KOSONG)).toBe(A);
    const data = isi((p) => ['a', 'b', 'c', 'hilang'].forEach((id) => p.tandaiDibuka(id)));
    expect(materiLanjutan(SEMUA, data)).toBe(C);
    // C selesai: kembali ke materi yang dibuka sebelumnya.
    expect(
      materiLanjutan(
        SEMUA,
        isi((p) => {
          ['a', 'b', 'c'].forEach((id) => p.tandaiDibuka(id));
          p.tandaiBenar('c-1');
        }),
      ),
    ).toBe(B);
    expect(
      materiLanjutan(
        SEMUA,
        isi((p) => [A, B, C].forEach((m) => m.latihan.forEach((l) => p.tandaiBenar(l.id)))),
      ),
    ).toBeNull();
  });

  it('adaProgres', () => {
    expect(adaProgres(PROGRES_KOSONG)).toBe(false);
    expect(adaProgres(isi((p) => p.tandaiPlayground()))).toBe(true);
    expect(adaProgres(isi((p) => p.tandaiDibuka('a')))).toBe(true);
  });
});
