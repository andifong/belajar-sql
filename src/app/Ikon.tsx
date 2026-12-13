import type { ReactNode } from 'react';

/** Ikon garis sederhana (24×24, mengikuti warna teks). Selalu dekoratif: teks di sebelahnya yang memberi arti. */
const BENTUK = {
  // Lingkaran dengan tanda silang: error.
  silang: (
    <>
      <circle cx="12" cy="12" r="10" />
      <path d="M15 9l-6 6M9 9l6 6" />
    </>
  ),
  // Tanda X besar, untuk ditaruh di lencana berwarna.
  x: <path d="M6 6l12 12M18 6L6 18" />,
  // Lingkaran dengan tanda centang: berhasil.
  centang: (
    <>
      <circle cx="12" cy="12" r="10" />
      <path d="M8 12.5l2.5 2.5L16 9.5" />
    </>
  ),
  // Lampu dengan sinar: saran.
  lampu: (
    <>
      <path d="M9 18h6M10 21h4" />
      <path d="M12 6a5 5 0 0 0-3 9c.6.5 1 1.2 1 2h4c0-.8.4-1.5 1-2a5 5 0 0 0-3-9z" />
      <path
        className="ikon-sinar"
        d="M12 1.5v1.5M4.2 4.7l1.1 1.1M19.8 4.7l-1.1 1.1M1.5 11H3M21 11h1.5"
      />
    </>
  ),
  // Kursor yang mengeklik: ajakan klik.
  klik: (
    <>
      <path d="M9 9l5 12 1.8-5.2L21 14z" />
      <path d="M7.2 2.2L8 5.1M5.1 8l-2.9-.8M14 4.1L12 6M6 12l-1.9 2" />
    </>
  ),
  // Tanda kode </>: tulis query.
  kode: <path d="M16 18l6-6-6-6M8 6l-6 6 6 6" />,
  // Segitiga play: jalankan.
  play: <path d="M7 4l13 8-13 8z" />,
  // Papan ketik: pintasan.
  keyboard: (
    <>
      <rect x="2" y="5" width="20" height="14" rx="2" />
      <path d="M6 9h.01M10 9h.01M14 9h.01M18 9h.01M7 15h10" />
    </>
  ),
  // Tabel.
  tabel: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <path d="M3 9h18M3 15h18M9 9v12" />
    </>
  ),
  // Panah melingkar: reset.
  ulang: (
    <>
      <path d="M3 12a9 9 0 1 0 2.6-6.4L3 8" />
      <path d="M3 3v5h5" />
    </>
  ),
  // Perisai: aman dicoba.
  aman: (
    <>
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <path d="M9 12l2 2 4-4" />
    </>
  ),
  // Rumah: dashboard.
  rumah: <path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z" />,
  // Buku terbuka: materi.
  buku: (
    <>
      <path d="M12 6.5C10 5 7 4.5 2.5 4.5v14c4.5 0 7.5.5 9.5 2 2-1.5 5-2 9.5-2v-14c-4.5 0-7.5.5-9.5 2z" />
      <path d="M12 6.5v14" />
    </>
  ),
  // Jendela dengan kolom kiri: buka/kecilkan sidebar.
  sidebar: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M9 4v16" />
    </>
  ),
  // Tiga garis: buka menu di HP.
  menu: <path d="M4 6h16M4 12h16M4 18h16" />,
  // Panah kecil ke kanan (diputar ke bawah saat bagiannya terbuka).
  panah: <path d="M9 6l6 6-6 6" />,
  // Kaca pembesar.
  cari: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-4-4" />
    </>
  ),
  // Medali dengan pita: lencana.
  medali: (
    <>
      <circle cx="12" cy="9" r="6" />
      <path d="M8.5 14L7 22l5-3 5 3-1.5-8" />
    </>
  ),
  // Dua lingkaran beririsan: JOIN.
  gabung: (
    <>
      <circle cx="9" cy="12" r="6.5" />
      <circle cx="15" cy="12" r="6.5" />
    </>
  ),
  // Bulan sabit: mode gelap.
  bulan: <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z" />,
  // Matahari: mode terang.
  matahari: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </>
  ),
} satisfies Record<string, ReactNode>;

export type NamaIkon = keyof typeof BENTUK;

export function Ikon({ nama, className }: { nama: NamaIkon; className?: string }) {
  return (
    <svg
      className={className ? `ikon-svg ${className}` : 'ikon-svg'}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {BENTUK[nama]}
    </svg>
  );
}

/** Kotak ajakan: kalimat perintah untuk pengguna, dengan ikon di kiri supaya langsung terlihat. */
export function Ajakan({ ikon, children }: { ikon: NamaIkon; children: ReactNode }) {
  return (
    <p className="ajakan">
      <span className="ajakan-ikon">
        <Ikon nama={ikon} />
      </span>
      <span>{children}</span>
    </p>
  );
}
