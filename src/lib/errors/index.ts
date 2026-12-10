export type ErrorTerjemahan = {
  judul: string;
  penjelasan: string;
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

type Isi = Pick<ErrorTerjemahan, 'judul' | 'penjelasan' | 'saran' | 'perbaikan'>;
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
      penjelasan: 'Editor belum berisi perintah SQL apa pun.',
      saran: 'Tulis query dulu, misalnya `SELECT * FROM produk;`, lalu tekan Jalankan.',
    }),
  },
  {
    pola: /^no such table: (\S+)/,
    buat: ([, nama], k) => ({
      judul: `Tabel tidak ditemukan: ${nama}`,
      penjelasan: `Tidak ada tabel bernama \`${nama}\` di database.`,
      ...saranNama(nama, k.tabel, 'tabel', 'Periksa ejaan nama tabel.'),
    }),
  },
  {
    pola: /^no such column: (\S+)/,
    buat: ([, nama], k) => {
      const titik = nama.indexOf('.');
      if (titik > 0) {
        const alias = nama.slice(0, titik);
        return {
          judul: `Kolom tidak ditemukan: ${nama}`,
          penjelasan: `Tabel atau alias \`${alias}\` tidak dikenal, atau tidak punya kolom \`${nama.slice(titik + 1)}\`.`,
          saran: `Pastikan \`${alias}\` adalah nama tabel di FROM/JOIN atau alias yang sudah dibuat (misalnya \`FROM produk p\` membuat alias \`p\`).`,
        };
      }
      const { saran, perbaikan } = saranNama(
        nama,
        k.kolom,
        'kolom',
        'Periksa ejaan nama kolom, atau lihat struktur tabel di penjelajah tabel.',
      );
      return {
        judul: `Kolom tidak ditemukan: ${nama}`,
        penjelasan: `Tidak ada kolom bernama \`${nama}\` di tabel yang dipakai query ini.`,
        saran: saran + ' Kalau maksudnya teks biasa, apit dengan tanda kutip tunggal: `\'teks\'`.',
        perbaikan,
      };
    },
  },
  {
    pola: /^near "(.+)": syntax error/,
    buat: ([, dekat], k) => {
      const tebakan = palingMirip(dekat.toUpperCase(), KATA_KUNCI);
      const salahKetik = tebakan && tebakan !== dekat.toUpperCase() ? { kata: dekat, benar: tebakan } : cariSalahKetik(k);
      const perbaikan = salahKetik
        ? { dari: salahKetik.kata, ke: ikutiGayaHuruf(salahKetik.benar, salahKetik.kata) }
        : undefined;
      return {
        judul: 'Penulisan SQL salah',
        penjelasan: `SQLite bingung membaca query di dekat \`${dekat}\`.`,
        saran: perbaikan
          ? `Ada \`${perbaikan.dari}\` di query. Mungkin maksud Anda \`${perbaikan.ke}\`?`
          : 'Periksa ejaan kata kunci, koma di antara kolom, dan urutan klausa (SELECT → FROM → WHERE → GROUP BY → HAVING → ORDER BY → LIMIT).',
        perbaikan,
      };
    },
  },
  {
    pola: /^incomplete input/,
    buat: () => ({
      judul: 'Query belum selesai',
      penjelasan: 'Query berhenti di tengah jalan, sehingga SQLite menunggu lanjutannya.',
      saran: 'Periksa apakah ada kurung `(` yang belum ditutup, atau kata kunci di akhir (misalnya WHERE atau AND) yang belum diikuti kondisi.',
    }),
  },
  {
    pola: /^unrecognized token: "(.+)"/,
    buat: ([, token]) =>
      /^['"]/.test(token)
        ? {
            judul: 'Tanda kutip belum ditutup',
            penjelasan: `Teks \`${token}\` dibuka dengan tanda kutip tetapi tidak ditutup.`,
            saran: "Tambahkan tanda kutip penutup, misalnya `'Jakarta'`. Di SQL, teks memakai kutip tunggal `'`.",
          }
        : {
            judul: 'Ada karakter yang tidak dikenal',
            penjelasan: `SQLite tidak mengenali \`${token}\`.`,
            saran: 'Hapus atau perbaiki karakter tersebut. Teks harus diapit kutip tunggal `\'...\'`.',
          },
  },
  {
    pola: /^ambiguous column name: (\S+)/,
    buat: ([, nama]) => ({
      judul: `Nama kolom ambigu: ${nama}`,
      penjelasan: `Kolom \`${nama}\` ada di lebih dari satu tabel dalam JOIN, jadi SQLite tidak tahu yang mana yang dimaksud.`,
      saran: `Tulis nama tabel atau aliasnya di depan, misalnya \`produk.${nama}\` atau \`p.${nama}\`.`,
    }),
  },
  {
    pola: /^misuse of aggregate function (\w+)\(\)/,
    buat: ([, fungsi]) => ({
      judul: `Fungsi agregat di tempat yang salah: ${fungsi}()`,
      penjelasan: `Fungsi agregat seperti ${fungsi}() menghitung banyak baris sekaligus, jadi tidak bisa dipakai di WHERE (yang memeriksa baris satu per satu).`,
      saran: `Untuk menyaring hasil agregat, pakai HAVING setelah GROUP BY. Untuk membandingkan dengan nilai ${fungsi}() seluruh tabel, pakai subquery: \`WHERE harga > (SELECT ${fungsi}(harga) FROM produk)\`.`,
    }),
  },
  {
    pola: /^aggregate functions are not allowed in the GROUP BY clause/,
    buat: () => ({
      judul: 'Fungsi agregat di GROUP BY',
      penjelasan: 'GROUP BY harus berisi kolom untuk mengelompokkan, bukan hasil hitungan seperti COUNT() atau SUM().',
      saran: 'Pindahkan fungsi agregat ke SELECT (atau HAVING), dan isi GROUP BY dengan kolom pengelompok, misalnya `GROUP BY kota`.',
    }),
  },
  {
    pola: /^UNIQUE constraint failed: (\S+)/,
    buat: ([, kolom]) => ({
      judul: `Nilai sudah ada: ${kolom}`,
      penjelasan: `Kolom \`${kolom}\` harus unik, dan nilai yang Anda masukkan sudah dipakai baris lain.`,
      saran: 'Gunakan nilai lain, atau periksa dulu datanya dengan SELECT.',
    }),
  },
  {
    pola: /^NOT NULL constraint failed: (\S+)/,
    buat: ([, kolom]) => ({
      judul: `Kolom wajib diisi: ${kolom}`,
      penjelasan: `Kolom \`${kolom}\` tidak boleh kosong (NULL).`,
      saran: 'Sertakan kolom itu beserta nilainya di INSERT, atau jangan mengubahnya menjadi NULL di UPDATE.',
    }),
  },
  {
    pola: /^FOREIGN KEY constraint failed/,
    buat: () => ({
      judul: 'Data rujukan tidak cocok',
      penjelasan:
        'Perintah ini melanggar hubungan antartabel (foreign key): bisa karena merujuk ke data yang tidak ada, atau menghapus data yang masih dirujuk tabel lain.',
      saran: 'Pastikan id yang dirujuk memang ada (misalnya pelanggan_id ada di tabel pelanggan). Untuk menghapus, hapus dulu data yang merujuknya.',
    }),
  },
  {
    pola: /^CHECK constraint failed: (.+)/,
    buat: ([, aturan]) => ({
      judul: 'Nilai melanggar aturan tabel',
      penjelasan: `Tabel punya aturan \`${aturan}\`, dan nilai yang dimasukkan tidak memenuhinya.`,
      saran: 'Ubah nilainya supaya sesuai aturan tersebut.',
    }),
  },
  {
    pola: /^table (\S+) already exists/,
    buat: ([, nama]) => ({
      judul: `Tabel sudah ada: ${nama}`,
      penjelasan: `Sudah ada tabel bernama \`${nama}\`, jadi tidak bisa dibuat lagi.`,
      saran: `Pakai nama lain, atau tulis \`CREATE TABLE IF NOT EXISTS ${nama} ...\`.`,
    }),
  },
  {
    pola: /^table (\S+) has (\d+) columns but (\d+) values were supplied/,
    buat: ([, nama, kolom, nilai]) => ({
      judul: 'Jumlah nilai tidak cocok',
      penjelasan: `Tabel \`${nama}\` punya ${kolom} kolom, tetapi Anda memberi ${nilai} nilai.`,
      saran: `Sebutkan kolom yang diisi, misalnya \`INSERT INTO ${nama} (kolom1, kolom2) VALUES (...)\`, atau berikan nilai untuk semua ${kolom} kolom.`,
    }),
  },
  {
    pola: /^(\d+) values for (\d+) columns/,
    buat: ([, nilai, kolom]) => ({
      judul: 'Jumlah nilai tidak cocok',
      penjelasan: `Anda menyebut ${kolom} kolom, tetapi memberi ${nilai} nilai.`,
      saran: 'Jumlah nilai di VALUES harus sama dengan jumlah kolom di dalam kurung.',
    }),
  },
  {
    pola: /^SELECTs to the left and right of (.+?) do not have the same number of result columns/,
    buat: ([, op]) => ({
      judul: `Jumlah kolom ${op} tidak sama`,
      penjelasan: `Kedua SELECT yang digabung dengan ${op} harus menghasilkan jumlah kolom yang sama.`,
      saran: 'Samakan jumlah (dan urutan) kolom di kedua SELECT.',
    }),
  },
  {
    pola: /^no such function: (\S+)/,
    buat: ([, nama]) => ({
      judul: `Fungsi tidak dikenal: ${nama}`,
      penjelasan: `SQLite tidak punya fungsi bernama \`${nama}\`.`,
      saran: 'Periksa ejaannya. Ingat, setiap database punya fungsi yang sedikit berbeda (misalnya di SQLite memakai `substr`, `strftime`, dan `||` untuk menyambung teks).',
    }),
  },
  {
    pola: /^wrong number of arguments to function (\w+)\(\)/,
    buat: ([, nama]) => ({
      judul: `Jumlah argumen fungsi salah: ${nama}()`,
      penjelasan: `Fungsi ${nama}() dipanggil dengan jumlah isi (argumen) yang tidak sesuai.`,
      saran: 'Lihat contoh pemakaian fungsi itu di cheatsheet, lalu sesuaikan isi di dalam kurungnya.',
    }),
  },
  {
    pola: /^\d+\w* ORDER BY term out of range - should be between 1 and (\d+)/,
    buat: ([, maks]) => ({
      judul: 'Nomor kolom ORDER BY di luar batas',
      penjelasan: `ORDER BY dengan angka berarti "urutkan berdasarkan kolom ke-sekian", dan query ini hanya punya ${maks} kolom.`,
      saran: 'Pakai nomor antara 1 dan jumlah kolom di SELECT, atau tulis nama kolomnya langsung.',
    }),
  },
  {
    pola: /^datatype mismatch/,
    buat: () => ({
      judul: 'Tipe data tidak cocok',
      penjelasan: 'Nilai yang dimasukkan tidak sesuai tipe kolomnya, misalnya teks dimasukkan ke kolom id (INTEGER PRIMARY KEY).',
      saran: 'Periksa tipe kolom di penjelajah tabel, lalu masukkan nilai yang sesuai (angka tanpa tanda kutip).',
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
    penjelasan: 'SQLite melaporkan error yang belum punya penjelasan dalam Bahasa Indonesia.',
    saran: 'Baca pesan asli di bawah. Periksa juga ejaan, tanda kutip, dan koma di query Anda.',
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

function saranNama(
  nama: string,
  daftar: string[] | undefined,
  jenis: string,
  umum: string,
): { saran: string; perbaikan?: Perbaikan } {
  if (!daftar || daftar.length === 0) return { saran: umum };
  const tebakan = palingMirip(nama.toLowerCase(), daftar);
  if (tebakan) return { saran: `Mungkin maksud Anda \`${tebakan}\`?`, perbaikan: { dari: nama, ke: tebakan } };
  return { saran: `${umum} ${jenis[0].toUpperCase() + jenis.slice(1)} yang tersedia: ${daftar.join(', ')}.` };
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
