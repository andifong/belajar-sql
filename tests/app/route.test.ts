import { describe, expect, it } from 'vitest';
import { parseHash } from '../../src/app/route';

describe('parseHash', () => {
  it('hash kosong atau "#/" → dashboard', () => {
    expect(parseHash('')).toEqual({ page: 'dashboard' });
    expect(parseHash('#/')).toEqual({ page: 'dashboard' });
  });

  it('mengenali halaman materi dan playground', () => {
    expect(parseHash('#/materi')).toEqual({ page: 'materi' });
    expect(parseHash('#/playground')).toEqual({ page: 'playground' });
  });

  it('mengenali halaman satu materi', () => {
    expect(parseHash('#/materi/select')).toEqual({ page: 'materi', id: 'select' });
    expect(parseHash('#/materi/')).toEqual({ page: 'materi' });
  });

  it('mengenali penjelajah tabel, dengan atau tanpa nama tabel', () => {
    expect(parseHash('#/tabel')).toEqual({ page: 'tabel' });
    expect(parseHash('#/tabel/produk')).toEqual({ page: 'tabel', tabel: 'produk' });
    expect(parseHash('#/tabel/detail_pesanan')).toEqual({ page: 'tabel', tabel: 'detail_pesanan' });
  });

  it('mengenali halaman pindah progres, dengan atau tanpa kode', () => {
    expect(parseHash('#/pindah')).toEqual({ page: 'pindah' });
    expect(parseHash('#/pindah/p1.abc_-')).toEqual({ page: 'pindah', kode: 'p1.abc_-' });
  });

  it('hash tak dikenal → dashboard', () => {
    expect(parseHash('#/tidak-ada')).toEqual({ page: 'dashboard' });
  });
});
