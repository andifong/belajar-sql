#!/usr/bin/env node
// Melaporkan status sebuah agen ke dashboard monitor.
//
// Pemakaian (dari folder proyek):
//   node tim-agent/lapor.mjs <agen> <status> "<tugas>" ["<langkah sekarang>"]
//
// status: bekerja | menunggu | selesai | gagal | siaga
// Contoh:
//   node tim-agent/lapor.mjs pengembang bekerja "T7 Checker DML" "Menulis tes cekPerubahan"
//
// Setiap agen menulis file statusnya sendiri (tim-agent/status/<agen>.json), jadi agen yang
// bekerja bersamaan tidak saling menimpa. Setiap laporan juga dicatat di riwayat.jsonl.

import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const STATUS_VALID = ['bekerja', 'menunggu', 'selesai', 'gagal', 'siaga'];
const folderStatus = join(dirname(fileURLToPath(import.meta.url)), 'status');

const [namaAgen = '', status, tugas = '', langkah = ''] = process.argv.slice(2);
// Nama disimpan dalam huruf kecil, jadi "pengembang-T7" dan "pengembang-t7" adalah agen yang sama.
const agen = namaAgen.toLowerCase();
if (!agen || !/^[a-z0-9-]+$/.test(agen) || !STATUS_VALID.includes(status)) {
  console.error('Pemakaian: node tim-agent/lapor.mjs <agen> <' + STATUS_VALID.join('|') + '> "<tugas>" ["<langkah>"]');
  process.exit(1);
}

mkdirSync(folderStatus, { recursive: true });
const file = join(folderStatus, `${agen}.json`);
const sebelumnya = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : null;
const sekarang = new Date().toISOString();

// Waktu mulai dipertahankan selama agen masih mengerjakan tugas yang sama.
const tugasSama = sebelumnya && sebelumnya.tugas === tugas && sebelumnya.status !== 'siaga';
const data = {
  agen,
  status,
  tugas,
  langkah,
  mulai: tugasSama ? sebelumnya.mulai : sekarang,
  diperbarui: sekarang,
};

writeFileSync(file, JSON.stringify(data, null, 2));
appendFileSync(join(folderStatus, 'riwayat.jsonl'), JSON.stringify({ waktu: sekarang, agen, status, tugas, langkah }) + '\n');
console.log(`Status ${agen}: ${status}${tugas ? ` (${tugas})` : ''}`);
