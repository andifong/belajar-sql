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

  it('hash tak dikenal → dashboard', () => {
    expect(parseHash('#/tidak-ada')).toEqual({ page: 'dashboard' });
  });
});
