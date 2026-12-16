/**
 * Penyimpanan progres belajar. Hanya data mentah yang disimpan; status materi, persentase, dan
 * lencana dihitung dari sini (lihat `derive.ts`), supaya aturannya bisa diubah tanpa merusak
 * progres lama.
 *
 * Mengubah bentuk `Progres` bisa menghapus progres pengguna: tanya dulu (SPEC, Boundaries).
 */

export const KUNCI_PROGRES = 'belajar-sql:v1';

/** 0 = belum ada, 1 dan 2 = petunjuk, 3 = jawaban. */
export type Tingkat = 0 | 1 | 2 | 3;

export type ProgresSoal = {
  /** Tingkat petunjuk tertinggi yang pernah dibuka. */
  petunjuk: Tingkat;
  /**
   * Diisi saat soal pertama kali dijawab benar, dengan petunjuk yang sudah dibuka saat itu, dan
   * tidak berubah lagi. Petunjuk 3 berarti "dibantu", 0 berarti tanpa petunjuk sama sekali.
   */
  benar?: { petunjuk: Tingkat };
};

export type Progres = {
  versi: 1;
  /** Id materi yang pernah dibuka; yang terakhir dibuka ada di ujung. */
  dibuka: readonly string[];
  /** Per id latihan. */
  soal: Readonly<Record<string, ProgresSoal>>;
  /** Pernah menjalankan query di playground. */
  playground: boolean;
};

export const PROGRES_KOSONG: Progres = { versi: 1, dibuka: [], soal: {}, playground: false };

/** Bagian dari `Storage` yang dipakai (mudah ditiru di tes). */
export type TempatSimpan = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

const objek = (x: unknown): x is Record<string, unknown> =>
  typeof x === 'object' && x !== null && !Array.isArray(x);

const tingkatSah = (x: unknown): x is Tingkat => x === 0 || x === 1 || x === 2 || x === 3;

/** Teks dari storage → progres. Data rusak atau versi lain → kosong; butir yang rusak dibuang. */
export function bacaData(mentah: string | null): Progres {
  let data: unknown;
  try {
    data = JSON.parse(mentah ?? '');
  } catch {
    return PROGRES_KOSONG;
  }
  if (!objek(data) || data.versi !== 1) return PROGRES_KOSONG;

  const dibuka = Array.isArray(data.dibuka)
    ? data.dibuka.filter((id): id is string => typeof id === 'string')
    : [];
  const soal = Object.entries(objek(data.soal) ? data.soal : {}).flatMap(
    ([id, s]): [string, ProgresSoal][] => {
      if (!objek(s) || !tingkatSah(s.petunjuk)) return [];
      const benar = objek(s.benar) && tingkatSah(s.benar.petunjuk) ? s.benar.petunjuk : null;
      return [
        [id, { petunjuk: s.petunjuk, ...(benar !== null && { benar: { petunjuk: benar } }) }],
      ];
    },
  );
  return {
    versi: 1,
    dibuka: [...new Set(dibuka)],
    soal: Object.fromEntries(soal),
    playground: data.playground === true,
  };
}

/** Progres satu soal, atau undefined bila belum disentuh. */
export function progresSoal(progres: Progres, id: string): ProgresSoal | undefined {
  return Object.hasOwn(progres.soal, id) ? progres.soal[id] : undefined;
}

export type Penyimpanan = ReturnType<typeof buatPenyimpanan>;

/** `tempat` null (atau yang menolak ditulisi) → progres hanya ada di memori. */
export function buatPenyimpanan(tempat: TempatSimpan | null) {
  const pendengar = new Set<() => void>();
  let tersimpan = false;
  let progres = PROGRES_KOSONG;

  try {
    if (tempat) {
      progres = bacaData(tempat.getItem(KUNCI_PROGRES));
      // Ada browser yang mengizinkan baca tetapi menolak tulis, jadi dicoba dulu.
      const uji = `${KUNCI_PROGRES}:uji`;
      tempat.setItem(uji, '1');
      tempat.removeItem(uji);
      tersimpan = true;
    }
  } catch {
    // Tetap di memori; pengguna diberi tahu lewat `tersimpan()`.
  }

  function umumkan() {
    for (const p of pendengar) p();
  }

  function ubah(baru: Progres) {
    progres = baru;
    try {
      tempat?.setItem(KUNCI_PROGRES, JSON.stringify(baru));
      tersimpan = tempat !== null;
    } catch {
      tersimpan = false;
    }
    umumkan();
  }

  function ubahSoal(id: string, perubahan: Partial<ProgresSoal>) {
    const lama = progresSoal(progres, id) ?? { petunjuk: 0 };
    ubah({ ...progres, soal: { ...progres.soal, [id]: { ...lama, ...perubahan } } });
  }

  return {
    /** Data saat ini. Objeknya hanya berganti bila isinya berubah. */
    baca: () => progres,
    /** False bila progres hanya ada di memori dan akan hilang saat halaman ditutup. */
    tersimpan: () => tersimpan,
    langganan(dengar: () => void) {
      pendengar.add(dengar);
      return () => void pendengar.delete(dengar);
    },
    tandaiDibuka(idMateri: string) {
      if (progres.dibuka.at(-1) === idMateri) return;
      ubah({ ...progres, dibuka: [...progres.dibuka.filter((id) => id !== idMateri), idMateri] });
    },
    tandaiPetunjuk(idSoal: string, tingkat: Tingkat) {
      if ((progresSoal(progres, idSoal)?.petunjuk ?? 0) >= tingkat) return;
      ubahSoal(idSoal, { petunjuk: tingkat });
    },
    tandaiBenar(idSoal: string) {
      const soal = progresSoal(progres, idSoal);
      if (soal?.benar) return;
      ubahSoal(idSoal, { benar: { petunjuk: soal?.petunjuk ?? 0 } });
    },
    tandaiPlayground() {
      if (!progres.playground) ubah({ ...progres, playground: true });
    },
    /** Mengganti progres dengan hasil gabungan dari perangkat lain (lihat `pindah.ts`). */
    ganti(baru: Progres) {
      if (JSON.stringify(baru) !== JSON.stringify(progres)) ubah(baru);
    },
    hapus() {
      progres = PROGRES_KOSONG;
      try {
        tempat?.removeItem(KUNCI_PROGRES);
      } catch {
        tersimpan = false;
      }
      umumkan();
    },
    /** Membaca ulang dari storage (dipanggil saat tab lain mengubahnya). */
    muatUlang() {
      if (!tempat || !tersimpan) return;
      try {
        progres = bacaData(tempat.getItem(KUNCI_PROGRES));
      } catch {
        return;
      }
      umumkan();
    },
  };
}
