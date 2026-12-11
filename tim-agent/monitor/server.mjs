#!/usr/bin/env node
// Server kecil untuk dashboard monitor tim agen. Tanpa dependency, hanya modul bawaan Node.
//
// Jalankan dari folder proyek:  node tim-agent/monitor/server.mjs
// Lalu buka:                    http://localhost:5180
//
// Hanya mendengarkan di 127.0.0.1, jadi tidak bisa dibuka dari perangkat lain.

import { execFile } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const PORT = Number(process.env.PORT_MONITOR ?? 5180);
const folderMonitor = dirname(fileURLToPath(import.meta.url));
const folderTim = dirname(folderMonitor);
const folderProyek = dirname(folderTim);
const folderStatus = join(folderTim, 'status');

/** Agen dari frontmatter tim-agent/agents/*.md, ditambah koordinator (sesi utama). */
function bacaDefinisiAgen() {
  const daftar = [
    {
      nama: 'koordinator',
      peran: 'Memilih tugas, membagi kerja, meminta persetujuan Anda, lalu commit dan push.',
      model: 'sesi utama',
    },
  ];
  const folderAgen = join(folderTim, 'agents');
  for (const file of readdirSync(folderAgen).filter((f) => f.endsWith('.md')).sort()) {
    const isi = readFileSync(join(folderAgen, file), 'utf8');
    const depan = isi.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '';
    const ambil = (kunci) => depan.match(new RegExp(`^${kunci}:\\s*(.*)$`, 'm'))?.[1]?.trim() ?? '';
    daftar.push({ nama: ambil('name') || file.replace(/\.md$/, ''), peran: ambil('description'), model: ambil('model') || 'inherit' });
  }
  return daftar;
}

function bacaJson(file) {
  try {
    return JSON.parse(readFileSync(file, 'utf8'));
  } catch {
    return null;
  }
}

function bacaRiwayat(batas = 60) {
  const file = join(folderStatus, 'riwayat.jsonl');
  if (!existsSync(file)) return [];
  return readFileSync(file, 'utf8')
    .split('\n')
    .filter(Boolean)
    .slice(-batas)
    .map((baris) => {
      try {
        return JSON.parse(baris);
      } catch {
        return null;
      }
    })
    .filter(Boolean)
    .reverse();
}

/** Progres T1–T23 dari tasks/todo.md: judul "### Tn: ... ✅" atau checklist "- [x] **Tn:". */
function bacaProgres() {
  const file = join(folderProyek, 'tasks', 'todo.md');
  if (!existsSync(file)) return { selesai: 0, total: 0, tugas: [] };
  const tugas = new Map();
  for (const baris of readFileSync(file, 'utf8').split(/\r?\n/)) {
    let m = baris.match(/^### (T\d+): (.+?)\s*(✅.*)?$/);
    if (m) {
      tugas.set(m[1], { id: m[1], judul: m[2].trim(), selesai: Boolean(m[3]) });
      continue;
    }
    m = baris.match(/^- \[( |x)\] \*\*(T\d+): (.+?):?\*\*/);
    if (m) tugas.set(m[2], { id: m[2], judul: m[3].trim(), selesai: m[1] === 'x' });
  }
  const daftar = [...tugas.values()].sort((a, b) => Number(a.id.slice(1)) - Number(b.id.slice(1)));
  return { selesai: daftar.filter((t) => t.selesai).length, total: daftar.length, tugas: daftar };
}

function bacaCommit() {
  return new Promise((resolve) => {
    execFile(
      'git',
      ['log', '-8', '--pretty=format:%h%x1f%s%x1f%cI'],
      { cwd: folderProyek, windowsHide: true },
      (err, stdout) => {
        if (err) return resolve([]);
        resolve(
          stdout
            .split('\n')
            .filter(Boolean)
            .map((b) => {
              const [hash, pesan, waktu] = b.split('\x1f');
              return { hash, pesan, waktu };
            }),
        );
      },
    );
  });
}

async function keadaan() {
  const definisi = bacaDefinisiAgen();
  const agen = definisi.map((a) => ({
    ...a,
    ...(bacaJson(join(folderStatus, `${a.nama}.json`)) ?? { status: 'siaga', tugas: '', langkah: '' }),
  }));
  // Agen yang berjalan bersamaan melapor dengan nama turunan, mis. "pengembang-T7".
  // Kartunya ditaruh tepat setelah agen dasarnya dan memakai peran/model yang sama.
  const fileStatus = existsSync(folderStatus) ? readdirSync(folderStatus).filter((f) => f.endsWith('.json')) : [];
  for (const file of fileStatus.sort()) {
    const nama = file.replace(/\.json$/, '');
    if (definisi.some((d) => d.nama === nama)) continue;
    const dasar = definisi.find((d) => nama.startsWith(`${d.nama}-`));
    const data = bacaJson(join(folderStatus, file));
    if (!data) continue;
    const kartu = { ...(dasar ?? { peran: '', model: '' }), ...data, nama };
    const posisi = dasar ? agen.findLastIndex((a) => a.nama === dasar.nama || a.nama.startsWith(`${dasar.nama}-`)) + 1 : agen.length;
    agen.splice(posisi, 0, kartu);
  }
  return { agen, riwayat: bacaRiwayat(), progres: bacaProgres(), commit: await bacaCommit(), waktuServer: new Date().toISOString() };
}

createServer(async (req, res) => {
  const url = new URL(req.url ?? '/', 'http://localhost');
  try {
    if (url.pathname === '/api/keadaan') {
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
      res.end(JSON.stringify(await keadaan()));
    } else if (url.pathname === '/') {
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' });
      res.end(readFileSync(join(folderMonitor, 'dashboard.html')));
    } else {
      res.writeHead(404).end('Tidak ditemukan');
    }
  } catch (e) {
    res.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' }).end(String(e));
  }
}).listen(PORT, '127.0.0.1', () => {
  console.log(`Monitor tim agen: http://localhost:${PORT}`);
});
