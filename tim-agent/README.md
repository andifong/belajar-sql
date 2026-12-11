# Tim agen AI untuk Belajar SQL

Empat agen Claude Code dengan peran berbeda, dipimpin oleh satu **koordinator** (sesi Claude Code utama yang Anda ajak bicara). Definisi tiap agen ada di [`agents/`](agents/).

| Agen | Peran | Mengerjakan | Model | Boleh mengubah file? |
|---|---|---|---|---|
| **Koordinator** (sesi utama) | Memilih tugas berikutnya, membagi kerja, menggabungkan hasil, meminta persetujuan Anda, commit & push | semua tugas | sesi Anda | ya (dokumen, commit) |
| [`pengembang`](agents/pengembang.md) | Menulis kode dengan tes lebih dulu | T6–T16, T23 | sama dengan sesi | ya (kode + tes) |
| [`penulis-materi`](agents/penulis-materi.md) | Menulis isi materi dan memverifikasi setiap query pada data contoh | T17–T22, isi cheatsheet T14 | Sonnet | ya (file materi saja) |
| [`penguji`](agents/penguji.md) | Membuktikan tugas selesai: tes, build, cek browser 360/1280px, terang/gelap | setiap tugas | Sonnet | hanya `docs/uji-manual-*.md` |
| [`peninjau`](agents/peninjau.md) | Meninjau perubahan sebelum commit | setiap tugas | sama dengan sesi | tidak (hanya membaca) |

## Alur satu tugas

```
Koordinator memilih tugas dari tasks/todo.md (semua dependensinya sudah ✅)
   │
   ├─► pengembang / penulis-materi  ── mengerjakan, tes lulus, centang kriteria
   │
   ├─► penguji   ── cek nyata di browser, tambah kasus uji manual
   ├─► peninjau  ── tinjau diff            (penguji dan peninjau berjalan bersamaan)
   │
   ├─► ada temuan penting? ── kembali ke pengembang/penulis dengan daftar temuan
   │
   └─► Koordinator melapor ke Anda ──► Anda setuju ──► commit & push
```

Aturan yang berlaku untuk seluruh tim:
- **Tidak ada yang commit atau push kecuali koordinator**, dan hanya setelah Anda setuju.
- Semua batasan di bagian **Boundaries** `SPEC.md` berlaku untuk setiap agen. Hal yang masuk "Tanya dulu" (dependency baru, ubah skema database contoh, ubah format progres, hosting) selalu dibawa ke Anda.
- Satu file hanya dikerjakan satu agen pada satu waktu.

## Urutan dan yang bisa berjalan bersamaan

| Gelombang | Tugas | Bisa paralel? |
|---|---|---|
| 1 | T6 Checker SELECT | — |
| 2 | T7 Checker DML/CREATE · T15 Penjelajah tabel | ya, file berbeda |
| 3 | T8 Model konten + materi SELECT | — (menentukan format semua materi) |
| 4 | T9 Halaman materi | — |
| 5 | T10 Petunjuk · T14 Cheatsheet · **T17–T22 konten** (6 penulis-materi) | ya, sampai 8 agen sekaligus |
| 6 | T11 Penyimpanan progres | — |
| 7 | T12 Dashboard | — |
| 8 | T13 Lencana · T16 Layout responsif | ya |
| 9 | T23 Uji akhir dan deploy | — |

Gelombang 5 adalah tempat tim paling menghemat waktu: enam materi bisa ditulis bersamaan karena masing-masing hanya menyentuh file materinya sendiri. Satu-satunya file bersama adalah `src/content/index.ts`; koordinator yang menggabungkan pendaftarannya di akhir.

## Cara memasang

Definisi agen disimpan di folder ini supaya ikut tersimpan di repo. Supaya Claude Code mengenalinya sebagai agen, salin ke `.claude/agents/` di folder proyek (jalankan dari folder proyek):

```powershell
New-Item -ItemType Directory -Force .claude\agents | Out-Null; Copy-Item tim-agent\agents\*.md .claude\agents\
```

Setelah itu, buka sesi Claude Code baru di folder proyek. Agen muncul di daftar agen dan bisa dipanggil dengan namanya.

Tanpa disalin pun tim tetap bisa jalan: koordinator membaca file di `tim-agent/agents/` dan memberikan isinya sebagai instruksi ke subagen umum.

## Cara memakai

Contoh perintah ke koordinator:

- "Jalankan tim untuk T6." Satu tugas penuh: kerjakan → uji → tinjau → lapor.
- "Jalankan gelombang 2." T7 dan T15 dikerjakan bersamaan.
- "Pakai penulis-materi untuk T17 dan T18 bersamaan."
- "Minta peninjau mengecek perubahan sekarang."

Koordinator melapor setelah tiap tugas atau gelombang dengan ringkasan: apa yang selesai, hasil tes, temuan penguji dan peninjau, lalu meminta persetujuan commit.

## Dashboard monitor

Untuk melihat daftar agen dan apa yang sedang dikerjakan masing-masing, jalankan dari folder proyek:

```powershell
node tim-agent/monitor/server.mjs
```

Lalu buka http://localhost:5180. Halaman diperbarui sendiri setiap 2 detik dan menampilkan:

- **Kartu tiap agen**: status (Bekerja, Menunggu, Selesai, Gagal, Siaga), tugas, langkah yang sedang dikerjakan, dan sudah berapa lama.
- **Aktivitas terbaru**: riwayat laporan semua agen.
- **Progres proyek**: jumlah tugas selesai dari `tasks/todo.md`, tugas yang sedang dikerjakan ditandai, dan commit terakhir.

Server hanya memakai modul bawaan Node (tanpa dependency) dan hanya bisa dibuka dari komputer ini. Hentikan dengan Ctrl+C.

Setiap agen, termasuk koordinator, melapor dengan `node tim-agent/lapor.mjs <agen> <status> "<tugas>" "<langkah>"`. Status disimpan per agen di `tim-agent/status/` (tidak masuk git), jadi agen yang bekerja bersamaan tidak saling menimpa.
