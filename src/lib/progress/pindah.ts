/**
 * Memindahkan progres antarperangkat tanpa server: progres diringkas menjadi kode pendek yang
 * dibawa di tautan (setelah tanda #, jadi tidak ikut terkirim ke server), lalu digabung dengan
 * progres di perangkat tujuan. Bentuk `Progres` yang disimpan tidak berubah.
 */
import { bacaData, progresSoal, type Progres, type ProgresSoal, type Tingkat } from './store';

const AWALAN = 'p1.';
/** Bagian alamat untuk halaman pindah progres, mis. "#/pindah/p1.eyJ…". */
export const HASH_PINDAH = '#/pindah';

/**
 * Isi kode: `d` materi dibuka, `s` soal, `p` playground. Tiap soal satu angka: petunjuk + 4 ×
 * (petunjuk saat benar + 1), atau petunjuk saja bila belum benar. Jadi 0–3 belum benar, 4–19 benar.
 */
type Ringkas = { d: string[]; s: Record<string, number>; p?: 1 };

function keBase64Url(teks: string): string {
  const byte = new TextEncoder().encode(teks);
  let biner = '';
  for (const b of byte) biner += String.fromCharCode(b);
  return btoa(biner).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function dariBase64Url(teks: string): string {
  const biner = atob(teks.replace(/-/g, '+').replace(/_/g, '/'));
  return new TextDecoder('utf-8', { fatal: true }).decode(
    Uint8Array.from(biner, (c) => c.charCodeAt(0)),
  );
}

/** Progres → kode untuk tautan. */
export function buatKode(progres: Progres): string {
  const s: Record<string, number> = {};
  for (const [id, soal] of Object.entries(progres.soal)) {
    s[id] = soal.petunjuk + (soal.benar ? 4 * (soal.benar.petunjuk + 1) : 0);
  }
  const ringkas: Ringkas = { d: [...progres.dibuka], s, ...(progres.playground && { p: 1 }) };
  return AWALAN + keBase64Url(JSON.stringify(ringkas));
}

/** Kode → progres. Kode rusak, terpotong, atau dari versi lain → null. Butir yang rusak dibuang. */
export function bacaKode(kode: string): Progres | null {
  if (!kode.startsWith(AWALAN)) return null;
  let data: unknown;
  try {
    data = JSON.parse(dariBase64Url(kode.slice(AWALAN.length)));
  } catch {
    return null;
  }
  if (typeof data !== 'object' || data === null || Array.isArray(data)) return null;
  const { d, s, p } = data as Record<string, unknown>;
  if (!Array.isArray(d) || typeof s !== 'object' || s === null || Array.isArray(s)) return null;

  const soal: Record<string, ProgresSoal> = {};
  for (const [id, n] of Object.entries(s)) {
    if (!Number.isInteger(n) || (n as number) < 0 || (n as number) > 19) continue;
    const angka = n as number;
    const petunjuk = (angka % 4) as Tingkat;
    soal[id] =
      angka < 4
        ? { petunjuk }
        : { petunjuk, benar: { petunjuk: (Math.floor(angka / 4) - 1) as Tingkat } };
  }
  // Lewat pemeriksaan yang sama dengan data dari storage.
  return bacaData(JSON.stringify({ versi: 1, dibuka: d, soal, playground: p === 1 }));
}

/** Mengambil kode dari teks yang ditempel: tautan utuh, atau kodenya saja. */
export function ambilKode(teks: string): string | null {
  const cocok = /(p1\.[A-Za-z0-9_-]+)/.exec(teks.trim());
  return cocok ? cocok[1] : null;
}

const lebihBaik = (a: Tingkat, b: Tingkat): Tingkat => (a < b ? a : b);
const lebihJauh = (a: Tingkat, b: Tingkat): Tingkat => (a > b ? a : b);

/**
 * Menggabungkan progres perangkat ini (`sini`) dengan progres dari perangkat lain (`masuk`).
 * Tidak ada yang hilang: soal yang benar di salah satunya tetap benar, dengan catatan petunjuk
 * yang paling sedikit. Urutan materi terakhir di perangkat ini tidak berubah.
 */
export function gabungProgres(sini: Progres, masuk: Progres): Progres {
  const soal: Record<string, ProgresSoal> = { ...sini.soal };
  for (const [id, m] of Object.entries(masuk.soal)) {
    const s = progresSoal(sini, id);
    if (!s) {
      soal[id] = m;
      continue;
    }
    const benar =
      s.benar && m.benar
        ? { petunjuk: lebihBaik(s.benar.petunjuk, m.benar.petunjuk) }
        : (s.benar ?? m.benar);
    soal[id] = { petunjuk: lebihJauh(s.petunjuk, m.petunjuk), ...(benar && { benar }) };
  }
  return {
    versi: 1,
    dibuka: [...masuk.dibuka.filter((id) => !sini.dibuka.includes(id)), ...sini.dibuka],
    soal,
    playground: sini.playground || masuk.playground,
  };
}

/** Sama isinya? Urutan materi dibuka dan urutan soal tidak dihitung. */
export function samaIsi(a: Progres, b: Progres): boolean {
  const kunci = (p: Progres) =>
    JSON.stringify([
      [...p.dibuka].sort(),
      Object.entries(p.soal).sort(([x], [y]) => (x < y ? -1 : 1)),
      p.playground,
    ]);
  return kunci(a) === kunci(b);
}
