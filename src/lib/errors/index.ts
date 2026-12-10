/**
 * Pesan error yang ringkas: `judul` menyebut apa yang salah, `saran` menyebut cara memperbaikinya.
 * Keduanya satu kalimat pendek; bagian `seperti ini` ditampilkan sebagai kode.
 */
export type ErrorTerjemahan = {
  judul: string;
  saran: string;
  /** Pesan asli dari SQLite, untuk ditampilkan apa adanya. */
  asli: string;
  /** false bila pesan belum punya terjemahan khusus. */
  dikenali: boolean;
  /** Perbaikan salah ketik yang bisa diterapkan otomatis ke query, bila ada tebakan yang meyakinkan. */
  perbaikan?: Perbaikan;
};

/** Ganti kata `dari` menjadi `ke` di query. */
export type Perbaikan = { dari: string; ke: string };

/** Query yang dijalankan serta nama tabel dan kolom yang ada, supaya saran bisa menebak salah ketik. */
export type KonteksError = { sql?: string; tabel?: string[]; kolom?: string[] };

type Isi = Pick<ErrorTerjemahan, 'judul' | 'saran' | 'perbaikan'>;
type Aturan = { pola: RegExp; buat: (m: RegExpMatchArray, k: KonteksError) => Isi };

const KATA_KUNCI = [
  'SELECT', 'FROM', 'WHERE', 'ORDER', 'GROUP', 'BY', 'HAVING', 'LIMIT', 'OFFSET', 'DISTINCT',
  'JOIN', 'LEFT', 'INNER', 'ON', 'AS', 'AND', 'OR', 'NOT', 'IN', 'BETWEEN', 'LIKE', 'IS', 'NULL',
  'CASE', 'WHEN', 'THEN', 'ELSE', 'END', 'UNION', 'ALL', 'WITH', 'INSERT', 'INTO', 'VALUES',
  'UPDATE', 'SET', 'DELETE', 'CREATE', 'TABLE', 'DROP', 'ASC', 'DESC',
];

const ATURAN: Aturan[] = [
  {
    pola: /^Query masih kosong/,
    buat: () => ({
      judul: 'Query masih kosong',
      saran: 'Tulis query dulu, misalnya `SELECT * FROM produk;`',
    }),
  },
  {
    pola: /^no such table: (\S+)/,
    buat: ([, nama], k) => ({
      judul: `Tabel \`${nama}\` tidak ada`,
      ...saranNama(nama, k.tabel, (ada) => `Tabel yang ada: ${ada.join(', ')}.`, 'Cek ejaan nama tabel.'),
    }),
  },
  {
    pola: /^no such column: (\S+)/,
    buat: ([, nama], k) => {
      const titik = nama.indexOf('.');
      if (titik > 0) {
        const alias = nama.slice(0, titik);
        return {
          judul: `Alias \`${alias}\` tidak dikenal`,
          saran: `Buat dulu aliasnya di FROM/JOIN, misalnya \`FROM produk ${alias}\`.`,
        };
      }
      const umum = "Cek ejaan nama kolom. Kalau maksudnya teks, apit dengan kutip: `'teks'`.";
      return { judul: `Kolom \`${nama}\` tidak ada`, ...saranNama(nama, k.kolom, () => umum, umum) };
    },
  },
  {
    pola: /^near "(.+)": syntax error/,
    buat: ([, dekat], k) => {
      const tebakan = palingMirip(dekat.toUpperCase(), KATA_KUNCI);
      const salahKetik =
        tebakan && tebakan !== dekat.toUpperCase() ? { kata: dekat, benar: tebakan } : cariSalahKetik(k);
      if (!salahKetik) {
        return {
          judul: `SQL salah di dekat \`${dekat}\``,
          saran: 'Cek ejaan, koma, dan urutan: SELECT → FROM → WHERE → GROUP BY → ORDER BY.',
        };
      }
      const perbaikan = { dari: salahKetik.kata, ke: ikutiGayaHuruf(salahKetik.benar, salahKetik.kata) };
      return {
        judul: `Salah ketik \`${perbaikan.dari}\``,
        saran: `Maksudnya \`${perbaikan.ke}\`?`,
        perbaikan,
      };
    },
  },
  {
    pola: /^incomplete input/,
    buat: () => ({
      judul: 'Query belum selesai',
      saran: 'Cek kurung `(` yang belum ditutup, atau WHERE/AND yang belum diberi kondisi.',
    }),
  },
  {
    pola: /^unrecognized token: "(.+)"/,
    buat: ([, token]) =>
      /^['"]/.test(token)
        ? {
            judul: `Tanda kutip belum ditutup: \`${token}\``,
            saran: "Tutup dengan kutip tunggal, misalnya `'Jakarta'`.",
          }
        : {
            judul: `Karakter tidak dikenal: \`${token}\``,
            saran: "Hapus karakter itu. Teks harus diapit kutip tunggal `'...'`.",
          },
  },
  {
    pola: /^ambiguous column name: (\S+)/,
    buat: ([, nama]) => ({
      judul: `Kolom \`${nama}\` ada di lebih dari satu tabel`,
      saran: `Tulis tabelnya di depan, misalnya \`produk.${nama}\` atau \`p.${nama}\`.`,
    }),
  },
  {
    pola: /^misuse of aggregate function (\w+)\(\)/,
    buat: ([, fungsi]) => ({
      judul: `\`${fungsi}()\` tidak boleh di WHERE`,
      saran: `Pakai HAVING setelah GROUP BY, atau subquery \`(SELECT ${fungsi}(harga) FROM produk)\`.`,
    }),
  },
  {
    pola: /^aggregate functions are not allowed in the GROUP BY clause/,
    buat: () => ({
      judul: 'Fungsi agregat tidak boleh di GROUP BY',
      saran: 'Isi GROUP BY dengan kolom, misalnya `GROUP BY kota`.',
    }),
  },
  {
    pola: /^UNIQUE constraint failed: (\S+)/,
    buat: ([, kolom]) => ({
      judul: `Nilai \`${kolom}\` sudah dipakai`,
      saran: 'Kolom ini harus unik. Pakai nilai lain.',
    }),
  },
  {
    pola: /^NOT NULL constraint failed: (\S+)/,
    buat: ([, kolom]) => ({
      judul: `Kolom \`${kolom}\` wajib diisi`,
      saran: 'Sertakan nilainya di INSERT, atau jangan ubah menjadi NULL.',
    }),
  },
  {
    pola: /^FOREIGN KEY constraint failed/,
    buat: () => ({
      judul: 'Data rujukan tidak cocok',
      saran: 'Id yang dirujuk harus ada. Untuk menghapus, hapus dulu data yang merujuknya.',
    }),
  },
  {
    pola: /^CHECK constraint failed: (.+)/,
    buat: ([, aturan]) => ({
      judul: `Nilai melanggar aturan \`${aturan}\``,
      saran: 'Ubah nilainya supaya memenuhi aturan itu.',
    }),
  },
  {
    pola: /^table (\S+) already exists/,
    buat: ([, nama]) => ({
      judul: `Tabel \`${nama}\` sudah ada`,
      saran: `Pakai nama lain, atau \`CREATE TABLE IF NOT EXISTS ${nama} ...\`.`,
    }),
  },
  {
    pola: /^table (\S+) has (\d+) columns but (\d+) values were supplied/,
    buat: ([, nama, kolom, nilai]) => ({
      judul: `Tabel \`${nama}\` punya ${kolom} kolom, tapi diberi ${nilai} nilai`,
      saran: `Sebutkan kolomnya: \`INSERT INTO ${nama} (kolom1, kolom2) VALUES (...)\`.`,
    }),
  },
  {
    pola: /^(\d+) values for (\d+) columns/,
    buat: ([, nilai, kolom]) => ({
      judul: `Diberi ${nilai} nilai untuk ${kolom} kolom`,
      saran: 'Samakan jumlah nilai di VALUES dengan jumlah kolom di dalam kurung.',
    }),
  },
  {
    pola: /^SELECTs to the left and right of (.+?) do not have the same number of result columns/,
    buat: ([, op]) => ({
      judul: `Jumlah kolom di kedua sisi ${op} berbeda`,
      saran: 'Samakan jumlah dan urutan kolom di kedua SELECT.',
    }),
  },
  {
    pola: /^no such function: (\S+)/,
    buat: ([, nama]) => ({
      judul: `Fungsi \`${nama}\` tidak ada di SQLite`,
      saran: 'Cek ejaannya. Contoh fungsi SQLite: `substr`, `strftime`, `round`.',
    }),
  },
  {
    pola: /^wrong number of arguments to function (\w+)\(\)/,
    buat: ([, nama]) => ({
      judul: `Jumlah argumen \`${nama}()\` salah`,
      saran: 'Cek isi di dalam kurungnya, lihat contoh pemakaiannya di cheatsheet.',
    }),
  },
  {
    pola: /^\d+\w* ORDER BY term out of range - should be between 1 and (\d+)/,
    buat: ([, maks]) => ({
      judul: 'Nomor kolom ORDER BY di luar batas',
      saran: `Pakai nomor 1 sampai ${maks}, atau tulis nama kolomnya.`,
    }),
  },
  {
    pola: /^datatype mismatch/,
    buat: () => ({
      judul: 'Tipe data tidak cocok',
      saran: 'Isi kolom angka dengan angka tanpa tanda kutip.',
    }),
  },
];

export function terjemahkanError(asli: string, konteks: KonteksError = {}): ErrorTerjemahan {
  for (const { pola, buat } of ATURAN) {
    const m = asli.match(pola);
    if (m) return { ...buat(m, konteks), asli, dikenali: true };
  }
  return {
    judul: 'Query gagal dijalankan',
    saran: 'Cek ejaan, tanda kutip, dan koma. Detailnya ada di pesan asli SQLite.',
    asli,
    dikenali: false,
  };
}

/**
 * Mencari kata di query yang bukan kata kunci, tabel, atau kolom, tetapi mirip kata kunci
 * (misalnya FORM → FROM). Kata pendek (< 4 huruf) dan teks dalam tanda kutip dilewati.
 */
function cariSalahKetik(k: KonteksError): { kata: string; benar: string } | null {
  if (!k.sql) return null;
  const dikenal = new Set([...KATA_KUNCI, ...(k.tabel ?? []), ...(k.kolom ?? [])].map((s) => s.toUpperCase()));
  const tanpaTeks = k.sql.replace(/'[^']*'?/g, ' ');
  for (const kata of tanpaTeks.match(/[A-Za-z_]\w*/g) ?? []) {
    if (kata.length < 4 || dikenal.has(kata.toUpperCase())) continue;
    const benar = palingMirip(kata.toUpperCase(), KATA_KUNCI);
    if (benar) return { kata, benar };
  }
  return null;
}

/** "Maksudnya `x`?" bila ada nama yang mirip; selain itu `tanpaTebakan(daftar)` atau `umum`. */
function saranNama(
  nama: string,
  daftar: string[] | undefined,
  tanpaTebakan: (daftar: string[]) => string,
  umum: string,
): { saran: string; perbaikan?: Perbaikan } {
  if (!daftar || daftar.length === 0) return { saran: umum };
  const tebakan = palingMirip(nama.toLowerCase(), daftar);
  if (tebakan) return { saran: `Maksudnya \`${tebakan}\`?`, perbaikan: { dari: nama, ke: tebakan } };
  return { saran: tanpaTebakan(daftar) };
}

/** "from" bila pengguna menulis dengan huruf kecil ("form"), selain itu "FROM". */
function ikutiGayaHuruf(kataKunci: string, contoh: string): string {
  return contoh === contoh.toLowerCase() ? kataKunci.toLowerCase() : kataKunci.toUpperCase();
}

/**
 * Menerapkan perbaikan ke query: mengganti setiap kata utuh `dari` (huruf besar/kecil diabaikan)
 * menjadi `ke`, kecuali yang berada di dalam teks bertanda kutip tunggal.
 */
export function terapkanPerbaikan(sql: string, { dari, ke }: Perbaikan): string {
  const escaped = dari.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const kata = new RegExp(`(?<![\\w])${escaped}(?![\\w])`, 'gi');
  // Pisahkan teks bertanda kutip ('...') supaya isinya tidak ikut diganti.
  return sql
    .split(/('(?:[^']|'')*'?)/)
    .map((bagian) => (bagian.startsWith("'") ? bagian : bagian.replace(kata, ke)))
    .join('');
}

/** Kandidat dengan jarak edit terkecil, asal cukup dekat (maks. 1/3 panjang kata, minimal 1). */
function palingMirip(kata: string, kandidat: string[]): string | null {
  let terbaik: string | null = null;
  let jarakTerbaik = Infinity;
  for (const k of kandidat) {
    const j = jarakEdit(kata.toLowerCase(), k.toLowerCase());
    if (j < jarakTerbaik) {
      terbaik = k;
      jarakTerbaik = j;
    }
  }
  const batas = Math.max(1, Math.floor(kata.length / 3));
  return jarakTerbaik <= batas ? terbaik : null;
}

/**
 * Jarak edit: jumlah huruf yang perlu ditambah, dihapus, diganti, atau ditukar dengan tetangganya
 * (salah ketik "FORM" → "FROM" dihitung 1).
 */
function jarakEdit(a: string, b: string): number {
  let prev2: number[] = [];
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        cur[j] = Math.min(cur[j], prev2[j - 2] + 1);
      }
    }
    prev2 = prev;
    prev = cur;
  }
  return prev[b.length];
}
