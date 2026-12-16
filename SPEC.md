# Spec: Belajar SQL Interaktif — V1

Status: disetujui (2026-12-10). Pertanyaan terbuka 1, 2, dan 4 memakai pilihan default (React, toko online Indonesia, "Belajar SQL"). Pertanyaan 3 (hosting): **GitHub Pages** dari repositori publik `andifong/belajar-sql`.

## Asumsi (koreksi bila salah)

1. Web app statis (tanpa backend). Semua query dijalankan di browser memakai **sql.js** (SQLite versi WebAssembly).
2. Dibangun dengan **React + TypeScript + Vite**. Node.js v26 sudah terpasang di laptop.
3. Hosting gratis lewat **GitHub Pages** (repositori publik `andifong/belajar-sql`). Deploy otomatis dengan GitHub Actions setiap kali ada push ke `main`.
4. Data contoh bertema **toko online Indonesia**: pelanggan, produk, kategori, pesanan, detail pesanan.
5. Target browser: Chrome, Edge, dan Safari versi terbaru, baik di laptop maupun HP. Tidak mendukung browser lama.
6. Semua teks antarmuka dan materi berbahasa Indonesia. Kata kunci SQL tetap dalam bahasa Inggris.

## Objective

Web app gratis untuk menyegarkan dan belajar SQL dari level **Dasar** sampai **Lanjutan**. Belajarnya dengan langsung menulis dan menjalankan query, lalu dapat umpan balik seketika.

**Pengguna:** pemilik proyek. Pernah belajar SQL dan ingin menyegarkannya. Penjelasan tetap ramah untuk pemula.

**User stories**
- Sebagai pelajar, saya ingin membaca penjelasan singkat sebuah konsep (apa itu, kapan dipakai) lalu langsung mencobanya, supaya cepat paham.
- Sebagai pelajar, saya ingin jawaban saya dicek otomatis dan diberi tahu bedanya dengan jawaban benar, supaya tahu letak kesalahan saya.
- Sebagai pelajar, saya ingin petunjuk bertahap saat buntu, supaya tidak langsung melihat jawaban.
- Sebagai pelajar, saya ingin melihat progres di dashboard dan melanjutkan materi terakhir dengan satu klik.
- Sebagai pelajar, saya ingin bebas bereksperimen di playground tanpa takut merusak data.

## Fitur V1

### 1. Materi (21 materi)

| Level | Materi |
|---|---|
| Dasar (7) | SELECT · WHERE · Operator (perbandingan, AND/OR/NOT, IN, BETWEEN, LIKE) · ORDER BY · LIMIT/OFFSET · DISTINCT · NULL |
| Menengah (8) | Fungsi agregat · GROUP BY · HAVING · INNER JOIN · LEFT JOIN · CASE · Fungsi teks · Fungsi tanggal |
| Lanjutan (6) | Subquery · CTE (WITH) · UNION/UNION ALL · INSERT · UPDATE & DELETE · CREATE TABLE & constraint |

Setiap materi berisi:
- **Apa itu:** definisi 1–2 kalimat sederhana.
- **Kapan dipakai:** 1–3 situasi nyata.
- **Contoh query:** bisa dijalankan dan diubah langsung, beserta hasilnya.
- **Jebakan umum:** 1–3 kesalahan yang sering terjadi.
- **Tips menjawab soal:** 1–3 tips.
- **Latihan:** 3–5 soal. Tiap soal punya petunjuk 1, petunjuk 2, dan jawaban.

### 2. Editor SQL
- Syntax highlight dan autocomplete kata kunci, nama tabel, dan nama kolom (CodeMirror 6 + `@codemirror/lang-sql` dengan skema database contoh).
- Tombol **Jalankan** dan pintasan `Ctrl+Enter` (atau `Cmd+Enter`).
- Hasil query tampil sebagai tabel (bisa digulir). Ada info jumlah baris, dan `NULL` ditandai dengan jelas.
- Error diterjemahkan ke Bahasa Indonesia yang mudah dipahami, disertai pesan asli SQLite (bisa dilipat).
- Bila error disebabkan salah ketik nama tabel, kolom, atau kata kunci, muncul tombol **✓ Perbaiki** yang membetulkan kata itu di editor lalu langsung menjalankan ulang query. *(Ditambahkan atas permintaan pengguna, 2026-12-10.)*

### 3. Cek jawaban otomatis
- Query pengguna dan query kunci sama-sama dijalankan di salinan database yang masih bersih.
- **Soal SELECT:** yang dibandingkan adalah jumlah kolom dan isi baris. Urutan baris hanya diperiksa bila soal mewajibkan `ORDER BY`. Nama kolom tidak harus sama.
- **Soal INSERT/UPDATE/DELETE:** yang dibandingkan adalah isi tabel target setelah query dijalankan.
- **Soal CREATE TABLE:** yang dibandingkan adalah struktur tabel (kolom, tipe, constraint) lewat `PRAGMA table_info` dan sejenisnya.
- Bila salah, ditampilkan perbedaannya: jumlah kolom tidak cocok, baris yang kurang, baris yang berlebih, dan urutan yang salah.

### 4. Petunjuk bertahap
Tombol yang terbuka berurutan: **Petunjuk 1 → Petunjuk 2 → Lihat jawaban**. Soal yang diselesaikan setelah membuka jawaban ditandai "dibantu" (tetap dihitung selesai).

### 5. Dashboard progres
- Persentase progres total dan per level. Progres = soal yang dijawab benar ÷ total soal.
- Jumlah materi yang sudah selesai dari total, misalnya "8 dari 21 materi selesai".
- Status tiap materi: ⚪ Belum mulai · 🟡 Sedang dikerjakan (sudah dibuka atau ada soal yang dijawab) · ✅ Selesai (semua soal benar).
- Tombol **Lanjutkan belajar** untuk membuka materi terakhir yang sedang dikerjakan. Bila belum ada, tombol ini membuka materi berikutnya sesuai urutan yang disarankan.
- **Pola C:** semua materi bisa dibuka kapan saja. Urutan yang disarankan ditandai dengan nomor.
- **Lencana**, contohnya:
  - satu lencana per level yang selesai,
  - "JOIN Pertama",
  - "Tanpa Petunjuk" (5 soal benar tanpa membuka petunjuk),
  - "Penjelajah" (mencoba playground).

### 6. Cheatsheet
Panel samping (di HP berupa laci dari bawah) dengan kotak pencarian. Isinya sintaks singkat dan contoh per topik. Contoh bisa disalin ke editor dengan satu klik.

### 7. Penjelajah tabel
Daftar tabel data contoh. Untuk setiap tabel ditampilkan struktur (kolom, tipe, kunci) dan isinya (dengan paginasi).

### 8. Playground
Editor bebas untuk menjalankan query apa saja. Tombol **Reset database** mengembalikan data contoh ke kondisi awal.

Halamannya sengaja sederhana: editor, tombol Jalankan dan Reset database, lalu hasilnya. Daftar tabel ada di halaman Tabel, yang ditautkan dari sini. *(Kartu petunjuk dan panel "Tabel yang bisa dicoba" dihapus atas permintaan pengguna, 2026-12-13.)*

### 9. Penyimpanan progres
Progres disimpan di `localStorage` dengan kunci berversi (`belajar-sql:v1`). Tidak ada login. Ada tombol **Hapus progres** (dengan konfirmasi). Bila `localStorage` tidak tersedia, app tetap berjalan tanpa menyimpan progres, dan ini diberitahukan ke pengguna.

### 10. Dipasang di HP dan dipakai offline (PWA)
Aplikasi bisa dipasang ke layar utama HP dari browser, dengan ikon dan nama sendiri, dan terbuka tanpa bar alamat. Setelah dibuka sekali saat online, semua halaman dan mesin SQL tetap berjalan tanpa internet. Saat online, halaman selalu diambil dari server, jadi versi baru langsung terpakai. Progres tidak terpengaruh oleh pembaruan. Service worker ditulis sendiri di `pwa/`, tanpa dependency tambahan, dan hanya aktif di hasil build. *(Ditambahkan atas permintaan pengguna, 2026-12-13.)*

### 11. Pindahkan progres antarperangkat
Halaman **Pindahkan progres** (`#/pindah`, ditautkan dari Dashboard) membuat tautan berisi progres perangkat ini. Membuka tautan itu di perangkat lain, atau menempelnya di halaman yang sama, menampilkan ringkasannya lalu menggabungkannya setelah pengguna setuju. Penggabungan tidak menghapus apa pun: latihan yang benar di salah satu perangkat tetap benar. Progres ada di bagian tautan setelah tanda `#`, jadi tidak terkirim ke server mana pun, dan bentuk data progres yang disimpan tidak berubah. Sinkron otomatis dengan login tetap di luar cakupan. *(Ditambahkan atas permintaan pengguna, 2026-12-16.)*

## Tech Stack

- React 19 + TypeScript 5 + Vite 7
- sql.js (SQLite WASM). File `.wasm` disajikan dari folder `public/`, bukan CDN.
- CodeMirror 6 + `@codemirror/lang-sql`
- Vitest + Testing Library untuk tes
- ESLint + Prettier
- Styling memakai CSS biasa (CSS modules) dan variabel warna untuk mode terang/gelap, tanpa framework UI. Mode awal mengikuti pengaturan perangkat; pengguna bisa memilih sendiri lewat tombol di bar atas, dan pilihannya diingat di browser. *(Tombol ditambahkan atas permintaan pengguna, 2026-12-13.)*

## Commands

```
Install:    npm install
Dev:        npm run dev
Test:       npm test
Test watch: npm run test:watch
Lint:       npm run lint
Typecheck:  npm run typecheck
Build:      npm run build        (hasil di dist/)
Preview:    npm run preview
```

## Project Structure

```
src/
  app/            → routing, layout, shell responsif
  features/
    lessons/      → halaman materi, latihan, petunjuk
    dashboard/    → progres, status materi, lencana
    editor/       → komponen editor CodeMirror
    results/      → tabel hasil, tampilan error, tampilan diff
    cheatsheet/   → panel cheatsheet + pencarian
    explorer/     → penjelajah tabel
    playground/   → editor bebas + reset
  lib/
    db/           → inisialisasi sql.js, buat/reset database contoh
    checker/      → logika cek jawaban dan diff (fungsi murni)
    errors/       → penerjemah pesan error SQLite → Indonesia
    progress/     → simpan/baca progres, hitung status dan lencana
  content/
    lessons/      → satu file per materi (data, bukan kode UI)
    cheatsheet.ts
    sample-db.sql → skema + data contoh
tests/            → tes unit/integrasi (cermin struktur src/lib)
public/           → sql-wasm.wasm, ikon
```

## Code Style

Materi ditulis sebagai data bertipe supaya bisa divalidasi otomatis:

```ts
// src/content/lessons/group-by.ts
import type { Lesson } from '../types';

export const groupBy: Lesson = {
  id: 'group-by',
  level: 'menengah',
  order: 9,
  title: 'GROUP BY',
  apaItu: 'GROUP BY mengelompokkan baris yang nilainya sama, supaya bisa dihitung per kelompok.',
  kapanDipakai: ['Total penjualan per kota', 'Jumlah pelanggan per bulan'],
  contoh: 'SELECT kota, COUNT(*) AS jumlah\nFROM pelanggan\nGROUP BY kota;',
  jebakan: ['Kolom di SELECT yang bukan fungsi agregat wajib ada di GROUP BY.'],
  tips: ['Tentukan dulu "per apa" yang diminta soal: itulah kolom GROUP BY.'],
  latihan: [
    {
      id: 'group-by-1',
      soal: 'Tampilkan setiap kota dan jumlah pelanggannya.',
      kunci: 'SELECT kota, COUNT(*) FROM pelanggan GROUP BY kota;',
      cekUrutan: false,
      petunjuk: ['Kelompokkan berdasarkan kolom kota.', 'Pakai COUNT(*) untuk menghitung.'],
    },
  ],
};
```

Konvensi:
- Komponen memakai `PascalCase`, fungsi dan variabel memakai `camelCase`, file memakai `kebab-case`.
- Istilah domain dalam Bahasa Indonesia (`latihan`, `petunjuk`, `kunci`). Istilah teknis umum dalam bahasa Inggris (`props`, `state`, `row`).
- Logika (checker, penerjemah error, progres) ditulis sebagai fungsi murni di `lib/`, terpisah dari komponen React.
- Tidak ada `any` tanpa komentar alasan.

## Testing Strategy

- **Unit (Vitest):** checker (cocok, kolom beda, baris kurang/lebih, urutan, DML, CREATE TABLE), penerjemah error, perhitungan progres/status/lencana, dan pencarian cheatsheet.
- **Validasi konten (Vitest + sql.js di Node):** setiap `contoh` dan `kunci` di semua materi dijalankan pada database contoh tanpa error. Tiap materi wajib punya 3–5 latihan, masing-masing dengan 2 petunjuk.
- **Komponen (Testing Library):** alur latihan (jalankan → salah → petunjuk → benar) dan dashboard menampilkan status yang benar.
- **Manual di browser:** cek tampilan di lebar 360px (HP) dan 1280px (laptop) sebelum tiap bagian dianggap selesai.
- Target: semua tes di `lib/` lulus, dan coverage `lib/` minimal 80%.

## Boundaries

- **Selalu:** jalankan `npm test`, `npm run lint`, dan `npm run typecheck` sebelum menyatakan sebuah tugas selesai. Tulis tes dulu untuk logika di `lib/`. Jaga teks antarmuka tetap berbahasa Indonesia.
- **Tanya dulu:** menambah dependency baru, mengubah skema database contoh setelah materi ditulis, mengubah format data progres (bisa menghapus progres lama), dan memilih/mengatur hosting.
- **Jangan pernah:** memakai server atau layanan berbayar, mengirim data pengguna ke luar browser, menghapus atau mematikan tes yang gagal tanpa persetujuan, dan menambahkan fitur dari daftar "Di luar cakupan".

## Success Criteria

1. Ke-21 materi tampil lengkap (apa itu, kapan dipakai, contoh, jebakan, tips, 3–5 latihan), dan tes validasi konten lulus.
2. Query yang valid menampilkan hasil dalam bentuk tabel dalam < 500 ms untuk data contoh di laptop.
3. Minimal 12 jenis error SQLite yang umum punya terjemahan Bahasa Indonesia. Error lain tetap tampil dengan pesan aslinya.
4. Checker lulus semua kasus uji: cocok, kolom beda, baris kurang, baris lebih, urutan salah, DML, dan CREATE TABLE.
5. Dashboard menampilkan % total, % per level, jumlah materi selesai, status tiap materi, lencana, dan tombol "Lanjutkan belajar" yang membuka materi yang benar.
6. Progres tetap ada setelah halaman di-refresh atau browser ditutup lalu dibuka lagi.
7. Playground bisa menjalankan `DROP TABLE`, lalu **Reset database** mengembalikan semua tabel.
8. Di lebar 360px tidak ada scroll horizontal pada halaman. Tabel hasil boleh digulir di dalam kotaknya sendiri. Editor, cheatsheet, dan petunjuk tetap bisa dipakai.
9. `npm run build` menghasilkan folder `dist/` yang berjalan saat diunggah ke hosting statis gratis.

## Out of Scope (Deferred)

- Materi Mahir (window function, index/EXPLAIN, transaksi): di luar batas level yang dipilih.
- Aplikasi native Android/iOS: mulai dari web dulu, dan jenis HP belum diketahui.
- Login dan sinkronisasi progres antarperangkat: butuh server.
- Fitur kelas atau untuk orang lain: saat ini hanya untuk diri sendiri.
- Publikasi ke Play Store/App Store.
- Asisten AI di dalam aplikasi: butuh API berbayar.

## Open Questions

1. **Framework:** saya memilih React karena paling banyak bahan belajarnya. Setuju, atau lebih suka yang lain (misalnya tanpa framework)?
2. **Tema data contoh:** apakah toko online Indonesia sudah cocok? Alternatifnya sekolah/nilai siswa, perpustakaan, atau karyawan/kantor.
3. ~~**Hosting**~~ Terjawab: GitHub Pages.
4. **Nama aplikasi:** sementara saya pakai "Belajar SQL". Ada nama lain yang Anda mau?
