# Tugas: Belajar SQL Interaktif — V1

Sumber: `SPEC.md`, `tasks/plan.md`

Verifikasi standar untuk setiap tugas (selain yang disebut khusus): `npm test`, `npm run lint`, dan `npm run typecheck` lulus.

---

## Fase 1: Fondasi dan playground

### T1: Kerangka proyek ✅ (selesai 2026-12-10)
**Deskripsi:** Buat proyek Vite + React + TypeScript beserta Vitest, ESLint, dan Prettier. Halaman awal menampilkan judul "Belajar SQL" dan navigasi kosong (Dashboard, Materi, Playground) dengan routing hash.
**Kriteria:**
- [x] `npm run dev` membuka halaman berbahasa Indonesia, dan tiga menu navigasi berpindah halaman
- [x] Skrip `test`, `test:watch`, `lint`, `typecheck`, `build`, dan `preview` tersedia dan berjalan
- [x] Ada satu tes contoh yang lulus (5 tes: routing dan navigasi)
**Verifikasi:** standar + `npm run build` sukses + halaman dicek di browser
**Dependensi:** tidak ada
**File:** `package.json`, `vite.config.ts`, `tsconfig.json`, `src/main.tsx`, `src/app/App.tsx`
**Ukuran:** M

### T2: Database contoh dan mesin SQL ✅ (selesai 2026-12-10)
**Deskripsi:** Tulis `content/sample-db.sql` bertema toko online Indonesia: tabel `kategori`, `produk`, `pelanggan`, `pesanan`, dan `detail_pesanan`, dengan ±10–40 baris per tabel. Data sengaja diberi beberapa nilai NULL dan tanggal yang tersebar. Lalu buat `lib/db`, yang memuat sql.js, membuat database baru dari skrip, menjalankan query lalu mengembalikan `{kolom, baris}` atau error, dan menyediakan fungsi reset.
**Kriteria:**
- [x] `createDb()` menghasilkan database dengan 5 tabel dan jumlah baris yang sesuai (6/24/20/30/50)
- [x] `runQuery(db, sql)` mengembalikan kolom dan baris, atau objek error (tidak melempar exception)
- [x] Dua database yang dibuat saling terpisah (perubahan di satu tidak memengaruhi yang lain)
**Verifikasi:** standar (tes berjalan di Node dengan sql.js) + dicoba di browser lewat `loadEngine()`
**Dependensi:** T1
**File:** `src/content/sample-db.sql`, `src/lib/db/index.ts`, `src/lib/db/engine.ts`, `tests/lib/db.test.ts`
**Catatan:** file `.wasm` tidak disalin ke `public/`, tetapi diimpor dengan `?url` sehingga Vite yang menyertakannya ke hasil build. Hasil build-nya baru diuji di T3, karena di T3 mesin ini pertama kali dipakai oleh app.
**Ukuran:** M

### T3: Playground ✅ (selesai 2026-12-10)
**Deskripsi:** Halaman playground berisi editor CodeMirror 6 dengan highlight SQL, tombol Jalankan, pintasan Ctrl/Cmd+Enter, tabel hasil (jumlah baris dan penanda NULL), pesan error mentah, serta tombol Reset database.
**Kriteria:**
- [x] `SELECT * FROM produk;` menampilkan tabel hasil
- [x] `DROP TABLE detail_pesanan;` lalu Reset membuat tabel itu kembali ada. `DROP TABLE produk` ditolak oleh foreign key, dan itu perilaku yang benar.
- [x] Query dengan error menampilkan pesan error tanpa membuat app crash
**Catatan:**
- Diuji di `npm run preview` (hasil build): file `.wasm` termuat.
- Ditemukan dan diperbaiki: `runQuery` sempat menjalankan ulang perintah (DROP jadi error), dan jumlah "baris berubah" ikut terbawa dari perintah CREATE/DROP sebelumnya.
- Untuk T16: warna kata kunci SQL kurang kontras di mode gelap.
- Untuk T16/T23: bundle JS ±727 kB, perlu dipecah (lazy-load CodeMirror/sql.js).
**Verifikasi:** standar + `npm run build && npm run preview` lalu dicoba di browser (memastikan `.wasm` termuat setelah build)
**Dependensi:** T2
**File:** `src/features/playground/Playground.tsx`, `src/features/editor/SqlEditor.tsx`, `src/features/results/ResultTable.tsx`
**Ukuran:** M

### ✅ Checkpoint 1
- [ ] Semua tes lulus dan build bersih
- [ ] Playground berjalan di `dev` dan di `preview`
- [ ] Ditinjau bersama pengguna

---

## Fase 2: Umpan balik query

### T4: Penerjemah error ✅ (selesai 2026-12-10)
**Deskripsi:** Fungsi murni `terjemahkanError(pesanSqlite)` yang mengembalikan judul, penjelasan, dan saran perbaikan dalam Bahasa Indonesia. Minimal mencakup 12 pola:
- `no such table`
- `no such column`
- `syntax error near`
- `incomplete input`
- `ambiguous column name`
- `misuse of aggregate`
- `UNIQUE constraint failed`
- `NOT NULL constraint failed`
- `FOREIGN KEY constraint failed`
- `CHECK constraint failed`
- `table ... already exists`
- jumlah kolom pada `INSERT` atau `UNION` tidak cocok

Error yang tidak dikenali tetap tampil dengan pesan aslinya. Tampilkan di playground dengan pesan asli yang bisa dilipat.
**Kriteria:**
- [x] 12 pola diuji satu per satu, dan nama tabel/kolom dari pesan asli ikut muncul di terjemahan (terpasang 21 pola, semuanya diuji dengan pesan asli sql.js)
- [x] Error yang tidak dikenal menghasilkan pesan umum plus pesan asli (bagian pesan asli langsung terbuka)
**Verifikasi:** standar + cek di playground
**Dependensi:** T3
**File:** `src/lib/errors/index.ts`, `tests/lib/errors.test.ts`, `src/features/results/ErrorView.tsx`, `src/lib/db/schema.ts`
**Catatan:** tambahan "Mungkin maksud Anda …?" untuk tabel, kolom, dan kata kunci yang salah ketik, termasuk salah ketik yang tidak ditunjuk langsung oleh SQLite (`SELECT x FORM y`). `lib/db/schema.ts` (`bacaSkema`) sudah dibuat di sini dan akan dipakai ulang di T5.
**Ukuran:** S

### T5: Autocomplete skema ✅
**Deskripsi:** Baca nama tabel dan kolom dari database (lewat `sqlite_master` dan `PRAGMA table_info`), lalu teruskan ke `@codemirror/lang-sql` sebagai skema autocomplete.
**Kriteria:**
- [x] Mengetik `SELECT * FROM pe` menyarankan `pelanggan` dan `pesanan`
- [x] Mengetik `pelanggan.` menyarankan kolom-kolom tabel pelanggan

**Catatan:** skema diganti lewat `Compartment` tanpa membuat ulang editor, jadi tabel yang di-DROP/CREATE ikut hilang/muncul di saran. Kotak saran memakai warna tema. Logika ada di `src/features/editor/sql-language.ts` (`bahasaSql`), diuji di `tests/features/autocomplete.test.ts`. `@codemirror/autocomplete` dicatat sebagai dependensi langsung (sudah terpasang lewat `codemirror`).
**Verifikasi:** standar + cek manual di browser
**Dependensi:** T3
**File:** `src/lib/db/schema.ts`, `tests/lib/schema.test.ts`, `src/features/editor/SqlEditor.tsx`
**Ukuran:** S

---

## Fase 3: Satu materi end-to-end

### T6: Checker SELECT ✅ (selesai 2026-12-11)
**Deskripsi:** Fungsi murni `cekHasil(hasilPengguna, hasilKunci, {cekUrutan})` yang mengembalikan `{benar, perbedaan}`. Jenis perbedaan: `jumlahKolom`, `barisKurang[]`, `barisLebih[]`, dan `urutanSalah`. Nama kolom diabaikan, dan angka dibandingkan dengan toleransi.
**Kriteria:**
- [x] Hasil identik dengan urutan baris berbeda dianggap benar bila `cekUrutan: false`, dan salah bila `true`
- [x] Baris yang kurang dan yang berlebih dilaporkan dengan tepat, termasuk baris duplikat
- [x] Jumlah kolom yang berbeda dilaporkan, dan nilai `1.0` sama dengan `1`
**Verifikasi:** standar
**Dependensi:** T2
**File:** `src/lib/checker/select.ts`, `tests/lib/checker-select.test.ts`
**Ukuran:** S
**Catatan:** angka pecahan dibandingkan dengan toleransi relatif 1e-9 (minimal absolut 1e-9); integer (termasuk 1.0) dan Infinity dibandingkan persis. `perbedaan` = `{ jumlahKolom: {diharapkan, didapat} | null, barisKurang, barisLebih, urutanSalah }`; baris kurang/lebih berisi nilai barisnya, siap untuk DiffView (T9). `urutanSalah` hanya diisi bila isi sudah sama. Pencocokan multiset memakai pencocokan bipartit maksimum (Kuhn), bukan hash atau serakah, karena toleransi tidak transitif; cukup cepat untuk data latihan yang kecil. Fungsi `nilaiSama` diekspor untuk dipakai ulang di T7.

### T7: Checker DML dan CREATE TABLE ✅ (selesai 2026-12-11)
**Deskripsi:** `cekPerubahan`: jalankan query pengguna dan query kunci, masing-masing di database bersih yang terpisah. Untuk INSERT/UPDATE/DELETE, bandingkan isi tabel target memakai checker SELECT. Untuk CREATE TABLE, bandingkan struktur (nama kolom, tipe, NOT NULL, PK, UNIQUE, default) dan beri tahu bagian mana yang berbeda.
**Kriteria:**
- [x] UPDATE yang lupa `WHERE` terdeteksi salah, dengan perbedaan baris ditampilkan
- [x] CREATE TABLE yang tidak punya constraint NOT NULL dilaporkan sebagai perbedaan
- [x] Query pengguna yang error dikembalikan sebagai error, bukan sebagai "salah"
**Verifikasi:** standar
**Dependensi:** T6
**File:** `src/lib/checker/mutation.ts`, `src/lib/checker/schema-diff.ts`, `tests/lib/checker-mutation.test.ts`
**Ukuran:** M
**Catatan:** `cekPerubahan(SQL, sqlPengguna, sqlKunci, { jenis: 'ubah'|'buat', tabelTarget })`; tabel target diambil dari soal. Query pengguna dan kunci berjalan di dua DB bersih (semua pernyataan). Error pengguna → `{ ok: false, error }`; kunci error → dilempar (bug konten). `ubah`: isi `SELECT * FROM target` dibandingkan dengan `cekHasil` tanpa urutan, plus `kolom`, `tidakBerubah`, `tabelHilang`; perubahan pada tabel selain target tidak dinilai (sesuai SPEC). Untuk T9: periksa `tabelHilang` sebelum `perbedaan.jumlahKolom`, dan `benar` didahulukan atas `tidakBerubah`. `buat`: `perbedaanStruktur` (`tabelTidakAda` juga untuk VIEW/TEMP, `kolomKurang`/`kolomLebih`, `tipe`, `notNull`, `default`, `primaryKey`, `uniqueKurang`/`uniqueLebih`, `foreignKeyKurang`/`foreignKeyLebih`) dengan teks UI dari `jelaskanPerbedaanStruktur`. Nama tidak peka huruf besar-kecil; urutan kolom, PK, UNIQUE, dan FK diabaikan. Tipe dibandingkan menurut afinitas SQLite (`VARCHAR(50)` = `TEXT`). DEFAULT dibandingkan menurut nilainya (CURRENT_* menurut namanya). NOT NULL tidak dibandingkan pada alias rowid; UNIQUE yang sama dengan PK diabaikan. **Batasan untuk penulis T22:** CHECK, COLLATE, AUTOINCREMENT, dan kolom generated tidak dibandingkan; indeks UNIQUE parsial dihitung sebagai UNIQUE biasa; isi tabel di soal `buat` tidak dibandingkan — jangan buat soal yang jawabannya hanya bisa dibedakan lewat hal-hal itu. Sisa kecil (ditunda): bila tipe beda afinitas, DEFAULT yang sama bisa ikut dilaporkan beda; `REFERENCES x` tanpa kolom ke tabel yang tidak ada menghasilkan teks `x(?)`. Dikerjakan tim agen (gelombang 2).

### T8: Model konten dan materi "SELECT" ✅ (selesai 2026-12-11)
**Deskripsi:** Tipe `Lesson` dan `Latihan` (lihat contoh di SPEC.md, ditambah field `jenis: 'select' | 'ubah' | 'buat'` dan `tabelTarget`), registri materi, dan materi pertama "SELECT" yang lengkap. Tes validasi konten berjalan untuk semua materi di registri.
**Kriteria:**
- [x] Tes validasi memastikan setiap materi punya apa itu, kapan dipakai, contoh, jebakan, tips, 3–5 latihan, dan 2 petunjuk per latihan
- [x] Tes validasi menjalankan setiap `contoh` dan `kunci` tanpa error, dan `id` tidak ada yang ganda
- [x] Materi "SELECT" lulus validasi
**Verifikasi:** standar
**Dependensi:** T2, T7
**File:** `src/content/types.ts`, `src/content/index.ts`, `src/content/lessons/select.ts`, `tests/content.test.ts`
**Ukuran:** M
**Catatan:** Beda dari contoh di SPEC: `contoh` berupa daftar `{ judul, penjelasan, sql }` (bukan satu string) supaya tiap contoh punya penjelasan; field `order` dihapus karena urutan belajar = urutan di `MATERI` (`nomorMateri(id)`, mulai 1). `Latihan` = `LatihanSelect` (`jenis: 'select'`, `cekUrutan`) | `LatihanPerubahan` (`jenis: 'ubah'|'buat'`, `tabelTarget`); `petunjuk` bertipe tuple 2 elemen. Registri `src/content/index.ts`: `MATERI`, `cariMateri`, `nomorMateri`, `materiTetangga` (untuk tombol sebelumnya/berikutnya di T9). Teks materi memakai `backtick` untuk kode; T9 perlu merendernya sebagai `<code>`. **Aturan untuk penulis T17–T22 (dicek tes):** kunci `select` hanya boleh membaca (dijalankan dengan `PRAGMA query_only`), harus menghasilkan baris, dan hasilnya harus tetap sama dengan `PRAGMA reverse_unordered_selects` (urutan ikut dibandingkan bila `cekUrutan`). Bila `cekUrutan: true` **atau kunci memakai LIMIT**, kunci wajib punya ORDER BY terluar yang ekspresinya kolom hasil (nama/alias/nomor; nama yang cocok dengan lebih dari satu kolom hasil, mis. `k.nama` saat ada `p.nama` juga, ditolak sebagai ambigu: pakai alias atau nomor kolom), dan baris-baris yang seri pada kolom urut harus identik di seluruh hasil sebelum LIMIT (tambahkan kolom pemecah seri); kunci `ubah` harus mengubah tabel target (`cekPerubahan` kunci vs `SELECT 1` → salah, `tidakBerubah`); tabel target `buat` belum ada di DB contoh dan dibuat oleh kunci; `kapanDipakai`/`jebakan`/`tips` 1–3 butir. Materi SELECT: 4 contoh, 5 latihan, semuanya `cekUrutan: false` (ORDER BY baru diajarkan di materi ke-4). Konten belum diimpor app (menunggu T9).

### T9: Halaman materi dan latihan ✅ (selesai 2026-12-11)
**Deskripsi:** Halaman `#/materi/:id` berisi bagian Apa itu, Kapan dipakai, contoh yang bisa dijalankan, Jebakan, dan Tips. Di bawahnya ada daftar latihan dengan editor masing-masing, tombol Jalankan dan Cek jawaban, serta tampilan perbedaan yang mudah dibaca. Ada juga tombol materi sebelumnya/berikutnya.
**Kriteria:**
- [x] Jawaban benar memunculkan tanda ✅, dan latihan berikutnya disorot
- [x] Jawaban salah menampilkan perbedaan, misalnya "Kurang 2 baris" beserta barisnya, atau "Kolom: 3, seharusnya 2"
- [x] Query yang error menampilkan error terjemahan dari T4
**Verifikasi:** standar + tes komponen alur benar/salah + cek manual di browser
**Dependensi:** T4, T8
**File:** `src/features/lessons/LessonPage.tsx`, `src/features/lessons/Exercise.tsx`, `src/features/results/DiffView.tsx`, `tests/features/exercise.test.tsx`
**Ukuran:** M
**Catatan:** Rute `#/materi` (`LessonIndex`: kartu bernomor + level, menggantikan "Segera hadir") dan `#/materi/<id>` (`LessonPage`; id tak dikenal → `MateriTidakDitemukan`). `Route` materi kini `{ page: 'materi'; id? }`; App memberi `key={materi.id}` supaya pindah materi mulai bersih, dan judul h1 difokuskan saat halaman dibuka. Contoh (`ContohQuery`) bisa diubah dan dijalankan (tanpa tombol "Coba di playground"). **Setiap Jalankan dan Cek memakai database contoh baru** (`jalankanBersih`/`cekJawaban` di `src/features/lessons/jalankan.ts`), jadi tidak perlu tombol reset; Jalankan juga menampilkan tabel target sesudah perintah: isinya (`ubah`), strukturnya dengan constraint singkat (`buat`, `StrukturTerbentuk`), atau catatan biasa bila tabelnya terhapus/belum dibuat. Status selesai disimpan di `LessonPage` (`selesai: Set<id>`); benar → ✅ + lencana "Selesai", lalu latihan berikutnya yang **belum selesai** (cari ke depan, lalu dari awal) diberi kelas `latihan-disorot`, lencana "Coba ini berikutnya", fokus ke judulnya dan digulir ke tengah (smooth, kecuali reduced motion); bila semua selesai tidak ada sorotan dan muncul "Semua latihan selesai" + tautan materi berikutnya. Hasil cek diumumkan pembaca layar lewat satu live region `.sr-only` per latihan. DiffView mengikuti catatan T7 (tabel hilang → jumlah kolom → tidak berubah → baris), maksimal 10 baris per daftar + "dan N baris lainnya"; query non-SELECT di soal select diberi pesan "tidak menghasilkan tabel"; kolom kurang diberi petunjuk koma yang terlewat (`SELECT nama email`). Teks berbacktick dirender lewat `src/app/TeksKode.tsx` (dipakai juga oleh ErrorView dan DiffView). `Value` di `ResultTable` diekspor untuk DiffView. **Untuk T10:** tempat tombol petunjuk ditandai komentar di `Exercise.tsx` (antara panel editor dan keluaran); `onBenar` dipanggil setiap kali benar. **Untuk T11:** status `selesai` di `LessonPage` belum tersimpan; sambungkan di sana. **Untuk T16:** Ctrl+Enter tidak jalan di emulasi 360 px DevTools (UA Android); cek di perangkat nyata. **Untuk T14:** panel cheatsheet belum ada di halaman materi. Uji manual di `docs/uji-manual-materi.md`.

### T10: Petunjuk bertahap ✅ (selesai 2026-12-11)
**Deskripsi:** Tombol yang terbuka berurutan: Petunjuk 1 → Petunjuk 2 → Lihat jawaban (dengan konfirmasi kecil). Tombol "Salin ke editor" untuk jawaban. Soal yang diselesaikan setelah melihat jawaban ditandai "dibantu".
**Kriteria:**
- [x] Petunjuk 2 baru bisa dibuka setelah petunjuk 1, dan jawaban baru setelah petunjuk 2
- [x] Status "dibantu" muncul bila soal dijawab benar setelah melihat jawaban
**Verifikasi:** standar + tes komponen
**Dependensi:** T9
**File:** `src/features/lessons/Hints.tsx`, `src/features/lessons/Exercise.tsx`, `tests/features/hints.test.tsx`
**Ukuran:** S
**Catatan:** `Hints.tsx` adalah komponen terkontrol (`dibuka` 0–3, `onBuka`, `onSalin`). Tombol berikutnya terkunci sampai tingkat sebelumnya dibuka; terkunci memakai `aria-disabled` (tetap bisa difokus), bukan `disabled`. Yang sudah dibuka bisa disembunyikan/ditampilkan lagi. Konfirmasi jawaban di dalam halaman (Ya/Batal, Esc = Batal); "Salin ke editor" mengisi editor latihan itu. "Dibantu" = benar setelah tingkat 3 dibuka, kecuali soal sudah pernah benar tanpa bantuan (tidak diturunkan); lencana "Selesai (dibantu)" biru dengan ikon lampu. Kotak petunjuk memakai `[hidden]` dengan aturan `.petunjuk-isi[hidden] { display: none }` (tes jsdom tidak memuat CSS, jadi ini dicek manual). **Untuk T11:** `Exercise` menerima `petunjukAwal`, `dibantuAwal`, `onPetunjukDibuka(tingkat)`, `onBenar({ dibantu })` (kontraknya dikunci tes); sambungkan di `LessonPage`. Uji manual bagian E di `docs/uji-manual-materi.md`. Dikerjakan tim agen (gelombang 5).

### ✅ Checkpoint 2
- [ ] Materi "SELECT" bisa dikerjakan dari awal sampai semua latihan benar
- [ ] Ditinjau bersama pengguna (apakah gaya penjelasan dan umpan baliknya sudah pas?)

---

## Fase 4: Progres

### T11: Penyimpanan progres ✅ (selesai 2026-12-13)
**Deskripsi:** `lib/progress` menyimpan data mentah ke `localStorage['belajar-sql:v1']`: materi yang dibuka, soal yang benar, petunjuk yang dibuka per soal, materi terakhir, dan apakah playground pernah dipakai. Ada fungsi turunan `statusMateri()`, `persen()`, dan `materiLanjutan()`. Bila storage tidak tersedia, data disimpan di memori dan ditampilkan peringatan. Sediakan juga fungsi hapus progres.
**Kriteria:**
- [x] Status Belum mulai, Sedang dikerjakan, dan Selesai dihitung dengan benar dari data mentah
- [x] Data rusak atau versi asing tidak membuat app crash (kembali ke progres kosong)
- [x] Progres tetap ada setelah refresh (cek manual)
**Verifikasi:** standar
**Dependensi:** T10
**File:** `src/lib/progress/store.ts`, `src/lib/progress/derive.ts`, `tests/lib/progress.test.ts`, `src/features/lessons/Exercise.tsx`
**Ukuran:** M
**Catatan:** Format `Progres` di `store.ts`: `{ versi: 1, dibuka: string[], soal: { [id]: { petunjuk: 0–3, benar?: { petunjuk: 0–3 } } }, playground }`. `dibuka` urut dari yang paling lama (ujungnya = materi terakhir, jadi tidak ada field terpisah). `benar.petunjuk` dicatat saat soal **pertama kali** benar dan tidak berubah: 3 = dibantu, 0 = tanpa petunjuk (**untuk T13:** lencana "Tanpa Petunjuk"). Data rusak dibersihkan per butir; versi lain → kosong. Turunan di `derive.ts`: `statusMateri`, `hitungProgres` (persen dibulatkan ke bawah; terima semua materi atau satu level), `materiLanjutan`, `soalDibantu`, `adaProgres`. Aplikasi memakai satu penyimpanan `progres` + `useProgres()` di `src/features/dashboard/progres.ts`; perubahan dari tab lain diikuti lewat event `storage`; tes mengosongkannya di `tests/setup.ts`. Tanpa `localStorage` muncul peringatan di atas halaman. Playground dicatat saat query dijalankan. Petunjuk dari kunjungan sebelumnya **tersembunyi dulu** (mengubah perilaku T10 yang langsung membentangkannya, supaya jawaban tidak bocor saat mengulang). **Untuk T12:** `HapusProgres.tsx`, `TandaStatus.tsx`, dan tombol Lanjutkan belajar sudah dipakai di `Beranda.tsx`; tinggal dipindah ke Dashboard dan ditambah persentase per level. Uji manual di `docs/uji-manual-progres.md`.

### T12: Dashboard ✅ (selesai 2026-12-13)
**Deskripsi:** Halaman utama berisi:
- % total dan % per level (bilah progres)
- "X dari 21 materi selesai" (dihitung dari jumlah materi yang ada di registri)
- daftar materi per level dengan nomor urutan yang disarankan dan ikon status
- tombol "Lanjutkan belajar"
- tombol Hapus progres (dengan konfirmasi)
**Kriteria:**
- [x] Angka dan status cocok dengan progres yang disimpan (tes komponen dengan data palsu)
- [x] "Lanjutkan belajar" membuka materi terakhir yang sedang dikerjakan, atau materi pertama yang belum selesai
**Verifikasi:** standar + cek manual
**Dependensi:** T11
**File:** `src/features/dashboard/Dashboard.tsx`, `src/features/dashboard/LessonList.tsx`, `tests/features/dashboard.test.tsx`
**Ukuran:** M
**Catatan:** `Dashboard.tsx` menggantikan `Beranda.tsx` (dihapus). Satu kartu per level (`LessonList.tsx`) dengan `BilahProgres` dan daftar materinya. `hitungProgres` kini minimal 1% begitu ada satu soal benar, dan 100% hanya bila semuanya benar. `TandaStatus` punya `tampilkanBelum` (lingkaran kosong) yang hanya dipakai di dashboard. **Untuk T13:** lencana bisa ditaruh di antara kartu level dan `HapusProgres`.

### T13: Lencana ✅ (selesai 2026-12-13)
**Deskripsi:** Aturan lencana sebagai data:
- satu lencana per level selesai
- JOIN Pertama
- Tanpa Petunjuk (5 soal benar tanpa membuka petunjuk)
- Penjelajah (pernah memakai playground)

Lencana ditampilkan di dashboard (yang terkunci tampil abu-abu), dan muncul notifikasi kecil saat lencana baru didapat.
**Kriteria:**
- [x] Setiap aturan diuji dengan data progres palsu
- [x] Notifikasi muncul satu kali per lencana
**Verifikasi:** standar
**Dependensi:** T12
**File:** `src/lib/progress/badges.ts`, `tests/lib/badges.test.ts`, `src/features/dashboard/Badges.tsx`
**Ukuran:** S
**Catatan:** Enam lencana di `LENCANA` (`badges.ts`); tiap aturan mengembalikan `{ kini, target }`. Lencana tidak disimpan. JOIN Pertama = satu soal benar di INNER JOIN atau LEFT JOIN. Tanpa Petunjuk dihitung dari petunjuk yang dibuka **sebelum** soal pertama kali benar. Pemberitahuan (`NotifikasiLencana.tsx`, dipasang di `App.tsx`) membandingkan lencana sebelum dan sesudah progres berubah, jadi tidak muncul lagi setelah refresh; setelah Hapus progres, lencana yang didapat lagi akan diumumkan lagi.

### ✅ Checkpoint 3
- [x] Mengerjakan materi "SELECT" memperbarui dashboard, dan tetap tersimpan setelah refresh
- [ ] Ditinjau bersama pengguna

---

## Fase 5: Alat bantu dan tampilan

### T14: Cheatsheet ✅ (selesai 2026-12-11)
**Deskripsi:** Konten cheatsheet per topik (sintaks dan contoh singkat untuk semua topik di spek), panel samping di laptop dan laci bawah di HP, kotak pencarian (tidak peka huruf besar/kecil, mencari di judul dan isi), serta tombol salin ke editor yang sedang aktif.
**Kriteria:**
- [x] Mencari "group" menampilkan GROUP BY dan HAVING
- [x] Panel bisa dibuka dari halaman materi dan playground
**Verifikasi:** standar + tes pencarian
**Dependensi:** T9
**File:** `src/content/cheatsheet.ts`, `src/features/cheatsheet/CheatsheetPanel.tsx`, `src/lib/search.ts`, `tests/lib/search.test.ts`
**Ukuran:** M
**Catatan:** Konten di `src/content/cheatsheet.ts` (21 topik sesuai SPEC; setiap contoh dijalankan di `tests/cheatsheet.test.ts`). Pencarian `cari()` di `src/lib/search.ts` umum: tidak peka huruf besar-kecil, mengabaikan spasi/garis bawah, beberapa kata = DAN, urutan judul persis > judul > kata kunci > isi. "Editor aktif" di `src/features/editor/editorAktif.ts`: `SqlEditor` mendaftar saat difokus dan lepas saat dibuang; tanpa editor aktif tombol menjadi "Salin teks" (clipboard). Salin = mengganti seluruh isi editor (Ctrl/Cmd+Z membatalkan). `<Cheatsheet />` (tombol melayang + panel) dipasang di LessonPage dan Playground; tombol disembunyikan selama panel terbuka. ≥960 px: panel samping non-modal; HP: laci modal (Tab/Esc didengarkan di `document` selama terbuka, scroll halaman dikunci dan dipulihkan). Uji manual di `docs/uji-manual-cheatsheet.md`. **Ditunda:** ikon khusus buku/salin (perlu mengubah `Ikon.tsx`), tautan topik cheatsheet ke materinya. **Untuk T16:** cek perangkap fokus laci (ketuk teks lalu Tab/Esc) dan clipboard di HP sungguhan. Dikerjakan tim agen (gelombang 5).

### T15: Penjelajah tabel ✅ (selesai 2026-12-11)
**Deskripsi:** Daftar tabel data contoh. Setiap tabel bisa dibuka untuk melihat struktur (kolom, tipe, PK/FK) dan isinya dengan paginasi 20 baris. Bisa diakses dari materi dan playground.
**Kriteria:**
- [x] Semua 5 tabel tampil dengan struktur yang benar
- [x] Tabel dengan lebih dari 20 baris punya paginasi yang berfungsi
**Verifikasi:** standar + cek manual
**Dependensi:** T5
**File:** `src/features/explorer/TableExplorer.tsx`, `src/lib/db/schema.ts`
**Ukuran:** S
**Catatan:** Rute `#/tabel` dan `#/tabel/<nama>`, menu "Tabel", dan tautan "Lihat struktur lengkap" di panel tabel playground. Akses dari materi menyusul di T9. Penjelajah memakai database contoh sendiri (data asli, tidak terpengaruh playground). Logika di `schema.ts`: `bacaStruktur` (PRAGMA table_info + foreign_key_list), `bacaIsi` (20 baris, ORDER BY rowid), `infoHalaman`. Tes struktur dicocokkan langsung dengan CREATE TABLE di `sample-db.sql`. Tombol paginasi hanya muncul bila lebih dari 20 baris; di ujung paginasi fokus keyboard pindah ke tombol lawan. `ResultTable` dapat prop opsional `judul`/`info`/`kaki`. Gaya `button.tautan` sekarang di `theme.css`. Uji manual di `docs/uji-manual-penjelajah.md`. Dikerjakan tim agen (gelombang 2).

### T16: Layout responsif dan mode gelap ✅ (selesai 2026-12-13; HP sungguhan dicek setelah rilis, T23)
**Deskripsi:** Navigasi bawah di HP dan sidebar di laptop. Tabel hasil bisa digulir di dalam kotaknya sendiri. Toolbar cepat di atas editor (Jalankan, `SELECT`, `FROM`, `WHERE`, `*`, `;`) khusus di HP. Variabel warna untuk mode terang dan gelap mengikuti pengaturan sistem.
**Kriteria:**
- [x] Di lebar 360px tidak ada scroll horizontal pada halaman, di semua halaman
- [x] Teks dan kontras tetap terbaca di kedua mode (warna sintaks SQL dan token terang/gelap sudah dikerjakan saat perombakan tampilan, commit 24a58dc)
**Verifikasi:** standar + cek di browser pada 360px dan 1280px, terang dan gelap
**Dependensi:** T12, T14, T15
**File:** `src/app/Layout.tsx`, `src/app/theme.css`, `src/features/editor/MobileToolbar.tsx`
**Catatan (dikerjakan lebih dulu, 2026-12-13, atas permintaan pengguna):** kerangka baru di `App.tsx`, `Sidebar.tsx`, dan `kerangka.css`. Laptop: sidebar bisa dikecilkan (Ctrl+B, pilihan disimpan di `belajar-sql:sidebar`, terpisah dari data progres) dengan daftar materi per level dan pencarian. **HP: laci dari kiri, menggantikan rencana navigasi bawah.** Halaman materi punya `BarBagian` (lompat bagian + jumlah latihan selesai). `Beranda.tsx` adalah halaman awal sementara sampai T12. Uji manual di `docs/uji-manual-navigasi.md`.
**Catatan (toolbar dan audit, 2026-12-13):** `MobileToolbar.tsx` dipasang di dalam `SqlEditor`, jadi muncul di semua editor pada layar < 960px. Aturan spasi dan posisi kursor awal (sebelum titik koma penutup) ada di `editor/sisip.ts`. Huruf editor 16px di HP supaya Safari iPhone tidak memperbesar halaman. Audit dengan skrip di 31 halaman (semua materi dengan hasil query tampil, semua tabel, playground, dashboard) pada 360px dan 1280px, terang dan gelap: tidak ada scroll horizontal; semua teks ≥ 4,5:1 (3:1 untuk teks besar) kecuali tombol nonaktif, setelah `--hl-string` mode terang digelapkan dari 4,36. Warna komentar SQL (`--hl-comment`) tidak terukur audit karena tidak ada contohnya; dihitung terpisah dan dinaikkan di kedua mode. **Untuk T23:** cek di HP sungguhan (keyboard tetap terbuka saat toolbar ditekan, laci menu dan cheatsheet, salin ke clipboard).
**Catatan (pilihan mode, 2026-12-13, atas permintaan pengguna):** tombol di bar atas (`TombolTema.tsx`). Awalnya mengikuti perangkat; sesudah dipilih, disimpan di `belajar-sql:tema` (terpisah dari progres). Tema dipasang sebagai `data-tema` di `<html>` oleh skrip kecil di `index.html` (supaya tidak berkedip) dan `src/app/tema.ts`; aturan keduanya dijaga sama oleh `tests/app/tema.test.tsx`. Warna mode gelap ada di `:root[data-tema='gelap']`, bukan lagi `@media (prefers-color-scheme)`.
**Ukuran:** M

### ✅ Checkpoint 4
- [ ] Semua fitur bisa dipakai di HP dan laptop
- [ ] Ditinjau bersama pengguna

---

## Fase 6: Konten lengkap

Setiap tugas konten: tulis file materi lengkap sesuai format T8 (apa itu, kapan dipakai, contoh, jebakan, tips, 3–5 latihan dengan 2 petunjuk), daftarkan di `src/content/index.ts`, lalu pastikan tes validasi konten lulus dan setiap soal dicoba sekali di browser. Tugas-tugas ini bisa dikerjakan paralel.

- [x] **T17: Dasar bagian 1:** WHERE, Operator, ORDER BY (ukuran M; dependensi T8)
- [x] **T18: Dasar bagian 2:** LIMIT/OFFSET, DISTINCT, NULL (ukuran M; dependensi T8)
- [x] **T19: Menengah bagian 1:** Agregat, GROUP BY, HAVING, INNER JOIN (ukuran M; dependensi T8)
- [x] **T20: Menengah bagian 2:** LEFT JOIN, CASE, Fungsi teks, Fungsi tanggal (dengan catatan beda dialek) (ukuran M; dependensi T8)
- [x] **T21: Lanjutan bagian 1:** Subquery, CTE, UNION/UNION ALL (ukuran M; dependensi T8)
- [x] **T22: Lanjutan bagian 2:** INSERT, UPDATE & DELETE, CREATE TABLE & constraint (jenis `ubah`/`buat`) (ukuran M; dependensi T7, T8)

**Catatan T17–T22:** 20 materi baru di `src/content/lessons/`, satu file per materi, didaftarkan lewat `src/content/grup/t17.ts`…`t22.ts` (supaya penulis paralel tidak berebut `index.ts`); urutan `MATERI` = urutan belajar 1–21. Total 104 latihan. T17 `where`/`operator`/`order-by` (15 latihan; semua `order-by` `cekUrutan: true` dengan pemecah seri). T18 `limit-offset`/`distinct`/`null` (15; contoh `= NULL` sengaja 0 baris). T19 `agregat`/`group-by`/`having`/`inner-join` (20; jebakan dialek kolom "bebas" GROUP BY). T20 `left-join`/`case`/`fungsi-teks`/`fungsi-tanggal` (20; tanpa `'now'`/CURRENT_DATE di kunci). T21 `subquery`/`cte`/`union` (14; contoh NOT IN + NULL sengaja 0 baris; CTE rekursif hanya di tips karena butuh UNION ALL). T22 `insert`/`update-delete`/`create-table` (15 `ubah`/`buat`; tipe dinilai menurut afinitas, BOOLEAN/DATE dijelaskan di jebakan; CHECK disebut tidak dinilai). SQLite di sql.js 3.54.1 (RIGHT/FULL JOIN, CONCAT, NULLS FIRST/LAST tersedia). Diperiksa: setiap kunci/contoh dijalankan, ±200 jawaban alternatif diuji lewat `cekHasil`/`cekPerubahan` oleh penulis dan 3 peninjau; temuan (petunjuk 2 yang berisi kunci utuh, latihan sama dengan contoh, klaim FULL JOIN dan urutan CTE yang keliru, soal ambigu) sudah diperbaiki. Belum: tidak setiap soal dicoba lewat UI browser (diuji lewat checker yang sama; di browser dicoba select, having, insert). Sisa kecil: beberapa jawaban salah lolos kebetulan karena data (mis. `ORDER BY id` setara urut tanggal). Dikerjakan tim agen (gelombang 5).

### ✅ Checkpoint 5
- [x] 21 materi terdaftar, dan tes validasi konten lulus
- [ ] Dashboard menampilkan "0 dari 21 materi selesai" untuk progres kosong

---

## Fase 7: Rilis

### T23: Uji akhir dan deploy ✅ (terbit 2026-12-13; tinggal dicoba di HP sungguhan)
**Deskripsi:** Periksa semua Success Criteria di SPEC.md satu per satu, jalankan `npm run build && npm run preview` lalu uji di 360px dan 1280px. Tulis README berisi cara menjalankan dan cara deploy. Tambahkan workflow GitHub Actions (`.github/workflows/deploy.yml`) yang menjalankan tes, build, lalu deploy ke GitHub Pages, dan aktifkan Pages di repositori.
**Kriteria:**
- [x] Sembilan Success Criteria di SPEC.md tercentang, masing-masing dengan bukti (hasil tes atau pengecekan manual)
- [ ] App berjalan dari `https://andifong.github.io/belajar-sql/` di laptop (✅ 2026-12-13) dan HP (simulasi 360px ✅; HP sungguhan belum, lihat `docs/uji-manual-hp.md`)
**Verifikasi:** standar + workflow Actions hijau + uji di URL tersebut
**Dependensi:** semua tugas
**File:** `README.md`, `.github/workflows/deploy.yml`
**Ukuran:** S
**Bukti Success Criteria (versi produksi, 2026-12-13):**
1. 21 materi, masing-masing punya Apa itu, Kapan dipakai, Contoh, Jebakan, Tips, dan 4–5 latihan; `content.test.ts` lulus. Ke-104 latihan juga dikerjakan lewat tampilan aplikasi dengan kuncinya: semuanya dinyatakan benar.
2. Di browser: `SELECT * FROM produk` 8 ms; JOIN + GROUP BY 15 ms.
3. 22 jenis pesan error diuji di `errors.test.ts`; pesan tak dikenal tetap menampilkan aslinya.
4. `checker-select.test.ts` dan `checker-mutation.test.ts` lulus (cocok, kolom beda, baris kurang/lebih, urutan, DML, CREATE TABLE).
5. `dashboard.test.tsx` dan `badges.test.*` lulus; di browser setelah semua latihan: 100%, 21 dari 21.
6. Progres tetap ada setelah halaman dimuat ulang. Tutup-buka browser belum dicoba langsung (P9 di `docs/uji-manual-progres.md`).
7. `DROP TABLE detail_pesanan` menghilangkan tabelnya; Reset database mengembalikannya dengan 50 baris.
8. Audit 31 halaman di 360px: tidak ada scroll horizontal (lihat T16).
9. Hasil build berjalan di GitHub Pages, tanpa permintaan ke host lain.

**Catatan:** workflow memakai Node 22, komputer pengembangan memakai Node 26. Di Node 26 `localStorage` tidak tersedia di tes, di Node 22 tersedia; untuk meniru CI secara lokal: `NODE_OPTIONS=--no-experimental-webstorage npm test`.

### T24: Bisa dipasang di HP dan offline (PWA) ✅ (2026-12-13; tinggal dicoba di HP sungguhan)
**Deskripsi:** Manifest, ikon, dan service worker buatan sendiri (tanpa dependency baru), atas permintaan pengguna.
**Bukti:** `tests/pwa.test.ts`. Hasil build juga diuji di Edge: tidak ada masalah pada syarat pemasangan; dengan server dimatikan, playground dan materi tetap terbuka dan query berjalan; setelah versi baru terbit, versi itu terpakai pada pembukaan pertama, simpanan lama terhapus, dan progres tetap ada.
**Belum dicoba:** pemasangan di HP sungguhan (H10–H13 di `docs/uji-manual-hp.md`).

### T25: Pindahkan progres antarperangkat ✅ (2026-12-16; tinggal dicoba antara laptop dan HP sungguhan)
**Deskripsi:** Atas permintaan pengguna (cara A, tanpa server): tautan berisi progres, lalu digabung di perangkat tujuan setelah dikonfirmasi.
**Bukti:** `tests/lib/pindah.test.ts` (kode bolak-balik, kode rusak, penggabungan tanpa kehilangan data) dan `tests/features/pindah.test.tsx`. Di browser: tautan dari "laptop" dibuka di "HP" (360px, mode gelap) dengan progres berbeda; hasil gabungannya benar, kodenya hilang dari alamat, tidak ada scroll horizontal.
**Belum dicoba:** H14–H18 di `docs/uji-manual-hp.md`.

### ✅ Checkpoint akhir
- [ ] Semua Success Criteria terpenuhi, dan ditinjau bersama pengguna
