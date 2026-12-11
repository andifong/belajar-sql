import type { StrukturTabel } from '../../lib/checker/schema-diff';

const daftar = (kolom: string[]) => kolom.join(', ');

/** Struktur tabel yang terbentuk oleh query pengguna (latihan CREATE TABLE): kolom, tipe, constraint. */
export function StrukturTerbentuk({ nama, struktur }: { nama: string; struktur: StrukturTabel }) {
  const pk = struktur.kolom.filter((k) => k.pk > 0).sort((a, b) => a.pk - b.pk);
  const pkGabungan = pk.length > 1;
  const uniqueTunggal = new Set(struktur.unique.filter((u) => u.length === 1).map((u) => u[0]));
  const uniqueGabungan = struktur.unique.filter((u) => u.length > 1);
  const fkTunggal = new Map(
    struktur.foreignKey
      .filter((fk) => fk.kolom.length === 1)
      .map((fk) => [fk.kolom[0], `${fk.tabelRujukan}(${daftar(fk.kolomRujukan)})`]),
  );
  const fkGabungan = struktur.foreignKey.filter((fk) => fk.kolom.length > 1);

  function constraint(k: StrukturTabel['kolom'][number]): string[] {
    const hasil: string[] = [];
    if (k.pk > 0 && !pkGabungan) hasil.push('PRIMARY KEY');
    if (k.notNull) hasil.push('NOT NULL');
    if (uniqueTunggal.has(k.nama.toLowerCase())) hasil.push('UNIQUE');
    if (k.default !== null) hasil.push(`DEFAULT ${k.default}`);
    const fk = fkTunggal.get(k.nama.toLowerCase());
    if (fk) hasil.push(`REFERENCES ${fk}`);
    return hasil;
  }

  const tambahan = [
    ...(pkGabungan ? [`PRIMARY KEY (${daftar(pk.map((k) => k.nama))})`] : []),
    ...uniqueGabungan.map((u) => `UNIQUE (${daftar(u)})`),
    ...fkGabungan.map(
      (fk) =>
        `FOREIGN KEY (${daftar(fk.kolom)}) REFERENCES ${fk.tabelRujukan}(${daftar(fk.kolomRujukan)})`,
    ),
  ];

  return (
    <section className="panel hasil" aria-label={`Struktur tabel ${nama}`}>
      <div className="panel-bar">
        <span className="panel-title">Struktur tabel {nama} sekarang</span>
        <span className="hasil-info">{struktur.kolom.length} kolom</span>
      </div>
      <div className="hasil-scroll">
        <table>
          <thead>
            <tr>
              <th>Kolom</th>
              <th>Tipe</th>
              <th>Constraint</th>
            </tr>
          </thead>
          <tbody>
            {struktur.kolom.map((k) => (
              <tr key={k.nama}>
                <td>{k.nama}</td>
                <td>{k.tipe || '(tanpa tipe)'}</td>
                <td>{constraint(k).join(', ') || '–'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {tambahan.length > 0 && (
        <ul className="struktur-tambahan">
          {tambahan.map((t) => (
            <li key={t}>
              <code>{t}</code>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
