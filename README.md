# Belajar SQL

Aplikasi web gratis berbahasa Indonesia untuk belajar dan menyegarkan SQL, dari `SELECT` sampai `CREATE TABLE`. Semua query dijalankan langsung di browser.

**Buka aplikasinya: https://andifong.github.io/belajar-sql/**

## Isinya

- **21 materi dan 104 latihan** dalam tiga level: Dasar, Menengah, dan Lanjutan. Setiap jawaban diperiksa dari hasil query-nya, bukan dari tulisannya.
- **Petunjuk bertahap** dan pesan error yang diterjemahkan ke Bahasa Indonesia.
- **Playground** untuk mencoba query apa saja pada data toko online contoh, dengan tombol untuk mengembalikan datanya.
- **Penjelajah tabel** dan **cheatsheet** yang bisa dicari.
- **Dashboard** dengan progres per level dan lencana.
- Bisa dipakai di laptop dan HP, dalam mode terang atau gelap.
- **Bisa dipasang seperti aplikasi** dan dipakai tanpa internet.

Progres disimpan di browser Anda dan tidak dikirim ke mana pun. Karena itu, progres di laptop dan HP terpisah, dan hilang bila data situs di browser dihapus. Untuk menyamakannya, buka **Dashboard → Pindahkan progres ke perangkat lain**, kirim tautannya ke perangkat lain, lalu buka di sana. Progres kedua perangkat digabung tanpa ada yang hilang.

## Memasang di HP

Buka https://andifong.github.io/belajar-sql/ di HP, lalu:

- **Android (Chrome):** menu ⋮ → **Tambahkan ke layar utama** → **Instal**.
- **iPhone (Safari):** tombol Bagikan → **Tambah ke Layar Utama**.

Setelah dibuka sekali saat ada internet, aplikasinya bisa dipakai offline. Versi baru terpasang sendiri saat dibuka dengan internet. Di iPhone, progres di aplikasi terpasang biasanya terpisah dari progres di Safari.

## Menjalankan di komputer sendiri

Butuh [Node.js](https://nodejs.org) versi 22.12 atau lebih baru.

```sh
npm ci
npm run dev
```

Lalu buka alamat yang muncul di terminal, biasanya `http://localhost:5173`.

| Perintah            | Kegunaan                                                       |
| ------------------- | -------------------------------------------------------------- |
| `npm run dev`       | Menjalankan aplikasi sambil mengubah kode                      |
| `npm test`          | Menjalankan semua tes, termasuk mengecek kunci jawaban latihan |
| `npm run lint`      | Memeriksa kualitas kode                                        |
| `npm run typecheck` | Memeriksa tipe TypeScript                                      |
| `npm run build`     | Membuat versi siap terbit di folder `dist/`                    |
| `npm run preview`   | Membuka hasil build secara lokal                               |

## Menerbitkan

Setiap push ke `main` menjalankan lint, tes, dan build lewat [GitHub Actions](.github/workflows/deploy.yml). Bila semuanya lulus, versi baru otomatis terbit ke GitHub Pages. Bila ada yang gagal, versi lama tetap tayang.

Untuk repositori salinan (fork), aktifkan dulu di **Settings → Pages → Source: GitHub Actions**.

Hosting lain juga bisa: jalankan `npm run build`, lalu unggah isi folder `dist/` ke hosting statis mana saja. Tidak perlu server atau database.

## Susunan kode

```
src/content/   materi, latihan, dan cheatsheet
src/lib/       logika murni: database, pemeriksa jawaban, pesan error, progres
src/features/  bagian tampilan: materi, playground, dashboard, dan lainnya
src/app/       kerangka halaman, navigasi, dan tema
pwa/           service worker untuk pemakaian offline
public/        ikon dan manifest aplikasi
tests/         tes otomatis
docs/          panduan uji manual
```

Keputusan produk ada di [SPEC.md](SPEC.md), dan daftar tugas di [tasks/todo.md](tasks/todo.md).
