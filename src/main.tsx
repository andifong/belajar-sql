import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './app/App';
import './app/theme.css';

// Supaya bisa dipasang dan dibuka tanpa internet. Hanya di hasil build: saat pengembangan,
// simpanan offline malah menyembunyikan perubahan kode.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(() => {
    // Diblokir browser (mis. mode penyamaran): aplikasi tetap berjalan seperti biasa.
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
