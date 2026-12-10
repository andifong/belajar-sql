# Implementation Plan: Belajar SQL Interaktif — V1

Source spec: SPEC.md

Status: draf, menunggu persetujuan

## Overview

Web app statis (React + TypeScript + Vite) yang menjalankan SQLite di browser lewat sql.js. Pembangunannya dibagi menjadi irisan vertikal: setiap fase menghasilkan sesuatu yang sudah bisa dibuka dan dicoba. Urutannya:

1. playground yang bisa menjalankan query,
2. satu materi lengkap dengan cek jawaban,
3. progres dan dashboard,
4. alat bantu (cheatsheet, penjelajah tabel, tampilan HP),
5. 21 materi lengkap,
6. rilis ke hosting gratis.

Daftar tugas rinci ada di `tasks/todo.md`.

## Architecture Decisions

- **Satu "mesin SQL" di `lib/db`.** Mesin ini memuat sql.js satu kali, menyimpan database contoh sebagai skrip SQL, dan bisa membuat salinan bersih kapan saja. Playground dan pengecekan jawaban memakai salinan yang terpisah, jadi eksperimen di playground tidak memengaruhi hasil pengecekan.
- **Checker berupa fungsi murni.** Input-nya hasil query pengguna dan hasil query kunci, output-nya `{benar, perbedaan[]}`. Karena tidak bergantung pada React, checker mudah diuji di Node.
- **Perbandingan baris sebagai multiset.** Tanpa `ORDER BY`, SQLite tidak menjamin urutan baris. Jadi baris dibandingkan sebagai multiset, kecuali soal bertanda `cekUrutan: true`. Angka desimal dibandingkan dengan toleransi 1e-9.
- **Materi sebagai data bertipe** (`content/lessons/*.ts`). Tes validasi konten menjalankan semua `contoh` dan `kunci` di database contoh, sehingga materi yang rusak langsung ketahuan saat tes.
- **Progres dalam satu objek di `localStorage`** (`belajar-sql:v1`). Status materi dan lencana tidak disimpan, tetapi dihitung dari data mentah (soal yang benar, petunjuk yang dibuka, materi yang dibuka). Dengan begitu, aturan lencana bisa diubah tanpa merusak progres lama.
- **Dialek SQLite.** Fungsi tanggal dan teks diajarkan dengan versi SQLite (`strftime`, `||`, `substr`). Di materi ada catatan singkat bila sintaksnya berbeda di MySQL/PostgreSQL.
- **Routing berbasis hash** (`#/materi/group-by`). Cara ini aman di hosting statis karena tidak butuh pengaturan redirect di server.

## Task List

### Fase 1: Fondasi dan playground
- [x] T1: Kerangka proyek (Vite + React + TS, skrip test/lint/typecheck)
- [x] T2: Database contoh dan mesin SQL (`lib/db`)
- [x] T3: Playground: editor, tombol Jalankan, tabel hasil, Reset

### Checkpoint 1
- [ ] Tes lulus, build bersih, dan playground bisa menjalankan query di browser

### Fase 2: Umpan balik query
- [x] T4: Penerjemah error ke Bahasa Indonesia
- [ ] T5: Autocomplete nama tabel/kolom

### Fase 3: Satu materi end-to-end
- [ ] T6: Checker untuk soal SELECT
- [ ] T7: Checker untuk soal DML dan CREATE TABLE
- [ ] T8: Model konten, tes validasi, dan materi "SELECT"
- [ ] T9: Halaman materi dan latihan dengan cek jawaban dan tampilan perbedaan
- [ ] T10: Petunjuk bertahap

### Checkpoint 2
- [ ] Materi "SELECT" bisa dikerjakan dari awal sampai benar di browser

### Fase 4: Progres
- [ ] T11: Penyimpanan progres
- [ ] T12: Dashboard (%, status, Lanjutkan belajar)
- [ ] T13: Lencana

### Checkpoint 3
- [ ] Progres tetap ada setelah refresh, dan dashboard akurat

### Fase 5: Alat bantu dan tampilan
- [ ] T14: Cheatsheet dengan pencarian
- [ ] T15: Penjelajah tabel
- [ ] T16: Layout responsif (HP/laptop) dan mode gelap

### Checkpoint 4
- [ ] Semua fitur bisa dipakai di lebar 360px dan 1280px

### Fase 6: Konten lengkap
- [ ] T17: Materi Dasar bagian 1 (WHERE, Operator, ORDER BY)
- [ ] T18: Materi Dasar bagian 2 (LIMIT/OFFSET, DISTINCT, NULL)
- [ ] T19: Materi Menengah bagian 1 (Agregat, GROUP BY, HAVING, INNER JOIN)
- [ ] T20: Materi Menengah bagian 2 (LEFT JOIN, CASE, Fungsi teks, Fungsi tanggal)
- [ ] T21: Materi Lanjutan bagian 1 (Subquery, CTE, UNION)
- [ ] T22: Materi Lanjutan bagian 2 (INSERT, UPDATE & DELETE, CREATE TABLE)

### Checkpoint 5
- [ ] 21 materi lengkap, dan tes validasi konten lulus

### Fase 7: Rilis
- [ ] T23: Uji akhir, build produksi, dan panduan deploy

### Checkpoint akhir
- [ ] Semua Success Criteria di SPEC.md terpenuhi

## Paralelisasi

- Setelah T8 selesai, T17–T22 (konten) bisa dikerjakan paralel karena masing-masing hanya menyentuh file materinya sendiri.
- T14 dan T15 saling bebas.
- T1–T3 harus berurutan.

## Risks and Mitigations

| Risiko | Dampak | Mitigasi |
|---|---|---|
| File `.wasm` sql.js gagal dimuat setelah build atau di hosting | Tinggi | Dikerjakan paling awal (T2–T3), dan T23 menguji hasil `npm run build` lewat `npm run preview` |
| Safari menghapus `localStorage` situs yang tidak dikunjungi selama 7 hari | Sedang | Diberitahukan di halaman pengaturan. Ekspor/impor progres sudah ada di daftar V2 dan bisa dinaikkan prioritasnya bila ternyata mengganggu |
| Kunci jawaban salah atau tidak cocok dengan data contoh | Sedang | Tes validasi konten menjalankan semua kunci. Tiap soal juga dicoba manual sekali |
| Jawaban benar ditolak (perbedaan urutan, angka desimal, nama kolom) | Sedang | Perbandingan multiset, toleransi angka, nama kolom diabaikan, dan unit test khusus untuk kasus-kasus ini |
| Mengetik di editor terasa sulit di HP | Sedang | Dicek di T16. Sediakan tombol cepat (Jalankan, kata kunci umum) di atas keyboard |
| Ukuran awal app besar (sql.js ±1 MB) | Rendah | Mesin SQL dimuat secara lazy, dan dashboard tetap tampil lebih dulu |

## Open Questions

- Tidak ada. Hosting sudah diputuskan: GitHub Pages lewat GitHub Actions (dikerjakan di T23).

## Repositori

- https://github.com/andifong/belajar-sql (publik). Satu commit per tugas, lalu push ke `main`.
