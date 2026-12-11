import type { SqlValue } from '../db';

/** Hasil query yang dibandingkan. `QueryResult` versi `ok` bisa langsung diteruskan. */
export interface HasilTabel {
  kolom: string[];
  baris: SqlValue[][];
}

export interface Perbedaan {
  /** Diisi bila jumlah kolom berbeda; baris tidak dibandingkan dalam kasus itu. */
  jumlahKolom: { diharapkan: number; didapat: number } | null;
  /** Baris di kunci yang tidak ada di hasil pengguna (duplikat dihitung). */
  barisKurang: SqlValue[][];
  /** Baris di hasil pengguna yang tidak ada di kunci (duplikat dihitung). */
  barisLebih: SqlValue[][];
  /** Isi sudah sama, tetapi urutan baris berbeda (hanya bila `cekUrutan`). */
  urutanSalah: boolean;
}

export interface HasilCek {
  benar: boolean;
  perbedaan: Perbedaan;
}

/** Toleransi relatif untuk angka, supaya hasil pembagian/AVG yang beda di digit ke-10 dianggap sama. */
const TOLERANSI = 1e-9;

/** Membandingkan dua nilai sel. NULL hanya sama dengan NULL; teks '1' tidak sama dengan angka 1. */
export function nilaiSama(a: SqlValue, b: SqlValue): boolean {
  if (a === null || b === null) return a === b;
  if (typeof a === 'number' && typeof b === 'number') {
    if (a === b) return true;
    // Infinity hanya sama dengan dirinya sendiri; integer (termasuk 1.0) dibandingkan persis.
    if (!Number.isFinite(a) || !Number.isFinite(b)) return false;
    if (Number.isInteger(a) && Number.isInteger(b)) return false;
    return Math.abs(a - b) <= TOLERANSI * Math.max(1, Math.abs(a), Math.abs(b));
  }
  if (a instanceof Uint8Array && b instanceof Uint8Array) {
    return a.length === b.length && a.every((byte, i) => byte === b[i]);
  }
  return typeof a === typeof b && a === b;
}

function barisSama(a: SqlValue[], b: SqlValue[]): boolean {
  return a.length === b.length && a.every((nilai, i) => nilaiSama(nilai, b[i]));
}

/**
 * Pencocokan multiset baris kunci dengan baris pengguna: setiap baris dipakai paling banyak sekali.
 * Memakai pencocokan bipartit maksimum (algoritma Kuhn), bukan hash atau cara serakah, karena
 * toleransi angka tidak transitif. Data latihan kecil, jadi biayanya cukup.
 * Hasil: indeks pasangan tiap baris, atau -1 bila tidak terpasangkan.
 */
function pasangkanBaris(kunci: SqlValue[][], pengguna: SqlValue[][]) {
  const cocok = kunci.map((k) => pengguna.map((p) => barisSama(k, p)));
  const kunciKe = new Array<number>(kunci.length).fill(-1);
  const penggunaKe = new Array<number>(pengguna.length).fill(-1);

  // Cari jalur augmentasi dari baris kunci k; baris pengguna yang sudah terpasang boleh dipindah.
  function cariJalur(k: number, dikunjungi: boolean[]): boolean {
    for (let p = 0; p < pengguna.length; p++) {
      if (!cocok[k][p] || dikunjungi[p]) continue;
      dikunjungi[p] = true;
      if (penggunaKe[p] === -1 || cariJalur(penggunaKe[p], dikunjungi)) {
        penggunaKe[p] = k;
        kunciKe[k] = p;
        return true;
      }
    }
    return false;
  }

  for (let k = 0; k < kunci.length; k++) {
    cariJalur(k, new Array<boolean>(pengguna.length).fill(false));
  }
  return { kunciKe, penggunaKe };
}

/**
 * Membandingkan hasil query pengguna dengan hasil query kunci.
 * Nama kolom diabaikan (yang dibandingkan posisinya). Baris dibandingkan sebagai multiset,
 * dan urutannya hanya diperiksa bila `cekUrutan` bernilai true.
 */
export function cekHasil(
  pengguna: HasilTabel,
  kunci: HasilTabel,
  { cekUrutan }: { cekUrutan: boolean },
): HasilCek {
  const perbedaan: Perbedaan = { jumlahKolom: null, barisKurang: [], barisLebih: [], urutanSalah: false };

  if (pengguna.kolom.length !== kunci.kolom.length) {
    perbedaan.jumlahKolom = { diharapkan: kunci.kolom.length, didapat: pengguna.kolom.length };
    return { benar: false, perbedaan };
  }

  const pasangan = pasangkanBaris(kunci.baris, pengguna.baris);
  perbedaan.barisKurang = kunci.baris.filter((_, k) => pasangan.kunciKe[k] === -1);
  perbedaan.barisLebih = pengguna.baris.filter((_, p) => pasangan.penggunaKe[p] === -1);

  const isiSama = perbedaan.barisKurang.length === 0 && perbedaan.barisLebih.length === 0;
  if (isiSama && cekUrutan) {
    perbedaan.urutanSalah = !kunci.baris.every((b, i) => barisSama(b, pengguna.baris[i]));
  }

  return { benar: isiSama && !perbedaan.urutanSalah, perbedaan };
}
