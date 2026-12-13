#!/usr/bin/env node
// SPDX-License-Identifier: LicenseRef-hourzmq-1.0
/**
 * skills/<ad>/ klasörlerini Claude'a yüklenebilir `.skill` (zip) paketlerine çevirir.
 *
 *   node scripts/pack-skills.mjs   → dist-skills/<ad>.skill
 *
 * Her paket tek bir üst klasör içerir: <ad>/SKILL.md, <ad>/LICENSE, <ad>/NOTICE.md …
 * Harici bağımlılık yoktur (Node'un zlib modülüyle zip yazılır). Paketlemeden önce doğrular:
 *  - SKILL.md ön bilgisinde `name` klasör adıyla aynı, küçük harf-rakam-tire, ≤ 64 karakter
 *  - `description` var, ≤ 1024 karakter, açılı ayraç (< >) içermiyor
 *  - LICENSE dosyası var
 *  - sembolik bağ, gizli dosya ve 5 MB üstü dosya yok
 */
import { deflateRawSync } from "node:zlib";
import { lstatSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(fileURLToPath(new URL("..", import.meta.url)));
const SKILLS = ROOT; // bu depoda skill klasörleri kökte
const OUT = join(ROOT, "dist-skills");
const MAX_FILE = 5 * 1024 * 1024;

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

/** @param {Buffer} buf */
function crc32(buf) {
  let c = 0xffffffff;
  for (const byte of buf) c = CRC_TABLE[(c ^ byte) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

/** @param {Date} date */
function dosTime(date) {
  const time = (date.getHours() << 11) | (date.getMinutes() << 5) | Math.floor(date.getSeconds() / 2);
  const day = ((date.getFullYear() - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate();
  return { time, day };
}

/** @param {{ name: string; data: Buffer }[]} files */
function zip(files) {
  const locals = [];
  const centrals = [];
  let offset = 0;
  const { time, day } = dosTime(new Date());
  for (const file of files) {
    const name = Buffer.from(file.name, "utf8");
    const compressed = deflateRawSync(file.data, { level: 9 });
    const crc = crc32(file.data);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0x0800, 6); // UTF-8 adlar
    local.writeUInt16LE(8, 8); // deflate
    local.writeUInt16LE(time, 10);
    local.writeUInt16LE(day, 12);
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(compressed.length, 18);
    local.writeUInt32LE(file.data.length, 22);
    local.writeUInt16LE(name.length, 26);
    local.writeUInt16LE(0, 28);
    locals.push(local, name, compressed);

    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(20, 4);
    central.writeUInt16LE(20, 6);
    central.writeUInt16LE(0x0800, 8);
    central.writeUInt16LE(8, 10);
    central.writeUInt16LE(time, 12);
    central.writeUInt16LE(day, 14);
    central.writeUInt32LE(crc, 16);
    central.writeUInt32LE(compressed.length, 20);
    central.writeUInt32LE(file.data.length, 24);
    central.writeUInt16LE(name.length, 28);
    central.writeUInt32LE(0, 38);
    central.writeUInt32LE(offset, 42);
    centrals.push(central, name);
    offset += local.length + name.length + compressed.length;
  }
  const centralSize = centrals.reduce((n, b) => n + b.length, 0);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(files.length, 8);
  end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(centralSize, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...locals, ...centrals, end]);
}

/** @param {string} text */
function frontmatter(text) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text);
  if (!match) return null;
  /** @type {Record<string, string>} */
  const out = {};
  for (const line of match[1].split(/\r?\n/)) {
    const kv = /^([a-z-]+):\s*(.*)$/.exec(line);
    if (kv) out[kv[1]] = kv[2].trim();
  }
  return out;
}

/** @param {string} dir */
function collect(dir) {
  /** @type {string[]} */
  const files = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.name.startsWith(".")) throw new Error(`Gizli dosya pakete giremez: ${relative(ROOT, full)}`);
    if (entry.isSymbolicLink()) throw new Error(`Sembolik bağ pakete giremez: ${relative(ROOT, full)}`);
    if (entry.isDirectory()) files.push(...collect(full));
    else if (entry.isFile()) {
      if (lstatSync(full).size > MAX_FILE) throw new Error(`5 MB üstü dosya: ${relative(ROOT, full)}`);
      files.push(full);
    }
  }
  return files;
}

mkdirSync(OUT, { recursive: true });
let count = 0;
for (const entry of readdirSync(SKILLS, { withFileTypes: true })) {
  if (!entry.isDirectory() || !entry.name.startsWith("hourzmq-")) continue;
  const name = entry.name;
  const dir = join(SKILLS, name);
  const skillMd = readFileSync(join(dir, "SKILL.md"), "utf8");
  const meta = frontmatter(skillMd);
  if (!meta) throw new Error(`${name}: SKILL.md ön bilgisi (---) yok`);
  if (meta.name !== name) throw new Error(`${name}: ön bilgideki name (${meta.name}) klasör adıyla aynı olmalı`);
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name) || name.length > 64) throw new Error(`${name}: geçersiz skill adı`);
  if (!meta.description || meta.description.length > 1024 || /[<>]/.test(meta.description)) {
    throw new Error(`${name}: description boş, 1024 karakterden uzun ya da < > içeriyor`);
  }
  const files = collect(dir);
  if (!files.some((f) => f.endsWith(`${sep}LICENSE`))) throw new Error(`${name}: LICENSE yok`);
  const entries = files
    .sort()
    .map((f) => ({ name: `${name}/${relative(dir, f).split(sep).join("/")}`, data: readFileSync(f) }));
  const target = join(OUT, `${name}.skill`);
  writeFileSync(target, zip(entries));
  console.log(`✔ ${relative(ROOT, target)} (${entries.length} dosya)`);
  count += 1;
}
console.log(`\n${count} skill paketlendi → ${relative(ROOT, OUT)}/`);
