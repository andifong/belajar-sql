import '@testing-library/jest-dom/vitest';
import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';
import { progres } from '../src/features/dashboard/progres';

afterEach(() => {
  cleanup();
  // Progres dipakai bersama seluruh aplikasi; jangan sampai terbawa ke tes berikutnya.
  progres.hapus();
});

// jsdom tidak mengukur tata letak; CodeMirror butuh fungsi-fungsi ini saat mengukur teks.
const emptyRect = { x: 0, y: 0, top: 0, left: 0, right: 0, bottom: 0, width: 0, height: 0 };
Range.prototype.getBoundingClientRect = () =>
  ({ ...emptyRect, toJSON: () => emptyRect }) as DOMRect;
Range.prototype.getClientRects = () =>
  ({
    length: 0,
    item: () => null,
    [Symbol.iterator]: [][Symbol.iterator],
  }) as unknown as DOMRectList;
