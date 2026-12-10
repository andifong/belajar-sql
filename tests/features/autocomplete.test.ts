import { describe, expect, it } from 'vitest';
import { CompletionContext, type CompletionResult } from '@codemirror/autocomplete';
import { EditorState } from '@codemirror/state';
import initSqlJs from 'sql.js';
import { createDb } from '../../src/lib/db';
import { bacaSkema } from '../../src/lib/db/schema';
import { bahasaSql } from '../../src/features/editor/sql-language';

const SQL = await initSqlJs();
const SKEMA = bacaSkema(createDb(SQL));

/** Saran autocomplete di akhir teks, seolah pengguna baru saja mengetik `teks`. */
async function saranUntuk(teks: string, skema = SKEMA): Promise<string[]> {
  const state = EditorState.create({ doc: teks, extensions: [bahasaSql(skema)] });
  const context = new CompletionContext(state, teks.length, true);
  const labels: string[] = [];
  for (const sumber of state.languageDataAt<(c: CompletionContext) => unknown>('autocomplete', teks.length)) {
    const hasil = (await sumber(context)) as CompletionResult | null;
    if (!hasil) continue;
    const ketikan = teks.slice(hasil.from);
    for (const o of hasil.options) {
      if (o.label.toLowerCase().startsWith(ketikan.toLowerCase())) labels.push(o.label);
    }
  }
  return labels;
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

  it('tabel yang sudah dihapus tidak lagi disarankan', async () => {
    const tanpaDetail = Object.fromEntries(
      Object.entries(SKEMA).filter(([nama]) => nama !== 'detail_pesanan'),
    );
    expect(await saranUntuk('SELECT * FROM det', tanpaDetail)).not.toContain('detail_pesanan');
  });
});
