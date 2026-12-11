import { Ikon } from '../../app/Ikon';
import { jelaskanPerbedaanStruktur, type PerbedaanStruktur } from '../../lib/checker/schema-diff';
import type { Perbedaan } from '../../lib/checker/select';
import type { SqlValue } from '../../lib/db';
import { TeksKode } from '../../app/TeksKode';
import { Value } from './ResultTable';
import './results.css';

/** Data perbedaan jawaban salah, sesuai jenis latihan. */
export type DataDiff =
  | {
      jenis: 'select';
      /** Nama kolom hasil kunci (judul tabel baris yang kurang). */
      kolomKunci: string[];
      /** Nama kolom hasil pengguna (judul tabel baris yang berlebih). */
      kolomPengguna: string[];
      perbedaan: Perbedaan;
    }
  | {
      jenis: 'ubah';
      tabel: string;
      kolom: string[];
      perbedaan: Perbedaan;
      tidakBerubah: boolean;
      tabelHilang: boolean;
    }
  | { jenis: 'buat'; tabel: string; perbedaanStruktur: PerbedaanStruktur[] };

/** Baris yang ditampilkan per daftar; sisanya cukup disebut jumlahnya. */
const BATAS_BARIS = 10;

/** Penjelasan jawaban salah yang mudah dibaca: apa yang berbeda dari jawaban yang diharapkan. */
export function DiffView({ data }: { data: DataDiff }) {
  return (
    <section className="diff" aria-label="Perbedaan jawaban">
      <div className="diff-kepala">
        <span className="diff-ikon">
          <Ikon nama="x" />
        </span>
        <div>
          <span className="diff-label">Belum tepat</span>
          <p className="diff-judul">Jawaban Anda belum sesuai. Ini bedanya:</p>
        </div>
      </div>
      <div className="diff-isi">
        {data.jenis === 'select' && <IsiSelect data={data} />}
        {data.jenis === 'ubah' && <IsiUbah data={data} />}
        {data.jenis === 'buat' && <IsiBuat data={data} />}
      </div>
    </section>
  );
}

function IsiSelect({ data }: { data: Extract<DataDiff, { jenis: 'select' }> }) {
  const { jumlahKolom, barisKurang, barisLebih, urutanSalah } = data.perbedaan;
  if (jumlahKolom) {
    if (jumlahKolom.didapat === 0) {
      return (
        <Poin judul="Query Anda tidak menghasilkan tabel.">
          Soal ini meminta data ditampilkan dengan `SELECT`.
        </Poin>
      );
    }
    return (
      <>
        <Poin judul={`Kolom: ${jumlahKolom.didapat}, seharusnya ${jumlahKolom.diharapkan}`}>
          Periksa daftar kolom setelah `SELECT`: jumlahnya harus sesuai permintaan soal.
        </Poin>
        {jumlahKolom.didapat < jumlahKolom.diharapkan && (
          <p className="diff-catatan">
            Ada koma yang terlewat di antara nama kolom? Tanpa koma, kata kedua dianggap nama kolom
            baru.
          </p>
        )}
      </>
    );
  }
  if (urutanSalah) {
    return (
      <Poin judul="Isi sudah benar, tapi urutannya belum.">
        Periksa `ORDER BY`: kolom yang dipakai untuk mengurutkan dan arahnya (`ASC` atau `DESC`).
      </Poin>
    );
  }
  return (
    <>
      {barisKurang.length > 0 && (
        <DaftarBaris
          judul={`Kurang ${barisKurang.length} baris`}
          keterangan="Baris ini seharusnya ada di hasil, tetapi tidak muncul."
          kolom={data.kolomKunci}
          baris={barisKurang}
        />
      )}
      {barisLebih.length > 0 && (
        <DaftarBaris
          judul={`Kelebihan ${barisLebih.length} baris`}
          keterangan="Baris ini muncul di hasil Anda, tetapi seharusnya tidak ada."
          kolom={data.kolomPengguna}
          baris={barisLebih}
        />
      )}
      {barisKurang.length > 0 && barisLebih.length > 0 && (
        <p className="diff-catatan">
          Baris yang hanya beda satu nilai muncul di kedua daftar. Bandingkan nilainya, atau periksa
          lagi kolom dan syaratnya.
        </p>
      )}
    </>
  );
}

function IsiUbah({ data }: { data: Extract<DataDiff, { jenis: 'ubah' }> }) {
  const { jumlahKolom, barisKurang, barisLebih } = data.perbedaan;
  // Urutan pemeriksaan sesuai catatan T7: tabel hilang dulu, baru jumlah kolom.
  if (data.tabelHilang) {
    return (
      <Poin judul={`Tabel ${data.tabel} hilang setelah query Anda dijalankan.`}>
        Soal ini meminta isi tabel diubah, bukan tabelnya dihapus.
      </Poin>
    );
  }
  if (jumlahKolom) {
    return (
      <Poin
        judul={`Kolom tabel ${data.tabel}: ${jumlahKolom.didapat}, seharusnya ${jumlahKolom.diharapkan}`}
      >
        Soal ini tidak meminta struktur tabel diubah.
      </Poin>
    );
  }
  if (data.tidakBerubah) {
    return (
      <Poin judul={`Query Anda belum mengubah isi tabel ${data.tabel}.`}>
        Pakai `INSERT`, `UPDATE`, atau `DELETE` sesuai permintaan soal.
      </Poin>
    );
  }
  return (
    <>
      {barisKurang.length > 0 && (
        <DaftarBaris
          judul={`Kurang ${barisKurang.length} baris`}
          keterangan={`Baris ini seharusnya ada di tabel \`${data.tabel}\` sesudah perubahan, tetapi tidak ada.`}
          kolom={data.kolom}
          baris={barisKurang}
        />
      )}
      {barisLebih.length > 0 && (
        <DaftarBaris
          judul={`Kelebihan ${barisLebih.length} baris`}
          keterangan={`Baris ini ada di tabel \`${data.tabel}\` sesudah query Anda, tetapi seharusnya tidak ada.`}
          kolom={data.kolom}
          baris={barisLebih}
        />
      )}
      {barisKurang.length > 0 && barisLebih.length > 0 && (
        <p className="diff-catatan">
          Baris yang isinya berubah muncul di kedua daftar: isi yang seharusnya di daftar pertama,
          isi dari query Anda di daftar kedua. Periksa `WHERE` dan nilai di `SET`.
        </p>
      )}
    </>
  );
}

function IsiBuat({ data }: { data: Extract<DataDiff, { jenis: 'buat' }> }) {
  return (
    <div className="diff-poin">
      <p className="diff-poin-judul">Struktur tabel {data.tabel} belum sesuai:</p>
      <ul className="diff-struktur">
        {data.perbedaanStruktur.map((p, i) => (
          <li key={i}>{jelaskanPerbedaanStruktur(p)}</li>
        ))}
      </ul>
    </div>
  );
}

/** Satu poin perbedaan: judul tebal plus penjelasan singkat (boleh memakai `kode`). */
function Poin({ judul, children }: { judul: string; children: string }) {
  return (
    <div className="diff-poin">
      <p className="diff-poin-judul">{judul}</p>
      <p className="diff-poin-teks">
        <TeksKode teks={children} />
      </p>
    </div>
  );
}

function DaftarBaris({
  judul,
  keterangan,
  kolom,
  baris,
}: {
  judul: string;
  keterangan: string;
  kolom: string[];
  baris: SqlValue[][];
}) {
  const tampil = baris.slice(0, BATAS_BARIS);
  const sisa = baris.length - tampil.length;
  return (
    <div className="diff-poin">
      <p className="diff-poin-judul">{judul}</p>
      <p className="diff-poin-teks">
        <TeksKode teks={keterangan} />
      </p>
      <div className="panel hasil diff-tabel">
        <div className="hasil-scroll">
          <table>
            <thead>
              <tr>
                {kolom.map((k, i) => (
                  <th key={i}>{k}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tampil.map((row, r) => (
                <tr key={r}>
                  {row.map((v, c) => (
                    <td key={c}>
                      <Value value={v} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {sisa > 0 && <p className="diff-sisa">dan {sisa} baris lainnya</p>}
    </div>
  );
}
