/** Posisi kursor awal: akhir query, sebelum titik koma penutup, supaya bisa langsung disambung. */
export function akhirQuery(sql: string): number {
  return sql.replace(/\s*;?\s*$/, '').length;
}

/**
 * Teks yang disisipkan toolbar di antara `sebelum` dan `sesudah` kursor. Kata kunci diberi spasi
 * seperlunya supaya tidak menempel dengan teks di sekitarnya; simbol disisipkan apa adanya.
 */
export function teksSisipan(teks: string, sebelum: string, sesudah: string): string {
  if (!/^\w/.test(teks)) return teks;
  const awal = sebelum === '' || /[\s(]$/.test(sebelum) ? '' : ' ';
  const akhir = /^[\s;)]/.test(sesudah) ? '' : ' ';
  return awal + teks + akhir;
}
