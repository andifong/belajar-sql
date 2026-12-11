import { describe, expect, it } from 'vitest';
import { EditorState } from '@codemirror/state';
import initSqlJs from 'sql.js';
import { createDb } from '../../src/lib/db';
import { bacaSkema, type Skema } from '../../src/lib/db/schema';
import { bahasaSql } from '../../src/features/editor/sql-language';
import { saranDi } from '../helpers/autocomplete';

const SQL = await initSqlJs();
const db = createDb(SQL);
const SKEMA = bacaSkema(db);
db.close();

/** Saran autocomplete di akhir teks, seolah pengguna baru saja mengetik `teks`. */
function saranUntuk(teks: string, skema: Skema = SKEMA) {
  return saranDi(EditorState.create({ doc: teks, extensions: [bahasaSql(skema)] }));
}

describe('autocomplete skema', () => {
  it('mengetik "SELECT * FROM pe" menyarankan pelanggan dan pesanan', async () => {
    const saran = await saranUntuk('SELECT * FROM pe');
    expect(saran).toEqual(expect.arrayContaining(['pelanggan', 'pesanan']));
    expect(saran).not.toContain('produk');
  });

  it('mengetik "pelanggan." menyarankan kolom-kolom tabel pelanggan', async () => {
    const saran = await saranUntuk('SELECT pelanggan.');
    expect(saran).toEqual(
      expect.arrayContaining(['id', 'nama', 'email', 'kota', 'tanggal_daftar']),
    );
    expect(saran).not.toContain('harga');
  });

  it('kata kunci tetap disarankan dalam huruf besar', async () => {
    expect(await saranUntuk('SELECT * FR')).toContain('FROM');
  });

  it('bahasaSql hanya menyarankan tabel yang ada di skema yang diberikan', async () => {
    const tanpaDetail = Object.fromEntries(
      Object.entries(SKEMA).filter(([nama]) => nama !== 'detail_pesanan'),
    );
    expect(await saranUntuk('SELECT * FROM det', tanpaDetail)).not.toContain('detail_pesanan');
  });
});
