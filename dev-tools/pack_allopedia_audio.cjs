#!/usr/bin/env node
'use strict';

/**
 * AlloFlow Packets — AlloPedia K–3 Binary Audio Packer & Verifier
 *
 * Packs all 6,282 individual studio MP3 files under `allopedia_audio/` into
 * 42 contiguous binary `.mp3pack` files (`allopedia_audio/packs/<lang>-<cat>.mp3pack`,
 * ~4.5–5.5 MiB each, well under Cloudflare Pages' 25 MiB per-file limit) plus
 * a compact byte-range index (`allopedia_audio/packs/index.json`).
 *
 * Benefits:
 * - Cuts AlloPedia's Cloudflare Pages file footprint by 6,239 files (6,282 -> 43 files)
 *   when building with `node dev-tools/build_packets_site.cjs --pack-allopedia-audio`.
 * - Speeds up opt-in offline caching in `allopedia-offline-sw.js` by ~150x
 *   (7 HTTP fetches per language instead of 1,047).
 * - Preserves bit-for-bit identical MP3 payloads (every clip slice SHA-256 verified).
 *
 * Usage:
 *   node dev-tools/pack_allopedia_audio.cjs --plan
 *   node dev-tools/pack_allopedia_audio.cjs --build
 *   node dev-tools/pack_allopedia_audio.cjs --check
 */

const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const AUDIO_DIR = path.join(ROOT, 'allopedia_audio');
const MANIFEST_PATH = path.join(AUDIO_DIR, 'manifest.json');
const PACKS_DIR = path.join(AUDIO_DIR, 'packs');
const INDEX_PATH = path.join(PACKS_DIR, 'index.json');
const MAX_PACK_BYTES = 24 * 1024 * 1024; // safely below Cloudflare Pages 25 MiB file limit

function sha256Hex(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function writeAtomic(targetPath, data) {
  fs.mkdirSync(path.dirname(targetPath), { recursive: true });
  const tmp = `${targetPath}.${process.pid}.${crypto.randomBytes(4).toString('hex')}.tmp`;
  try {
    fs.writeFileSync(tmp, data);
    fs.renameSync(tmp, targetPath);
  } catch (err) {
    try { fs.unlinkSync(tmp); } catch (_) {}
    throw err;
  }
}

function loadManifestAndArticleCats() {
  if (!fs.existsSync(MANIFEST_PATH)) {
    throw new Error('Missing allopedia_audio/manifest.json');
  }
  const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
  const api = require(path.join(ROOT, 'allopedia_k3_articles.js'));
  const artCat = Object.create(null);
  for (const id of (manifest.articleIds || [])) {
    const art = api.getArticleById(id, 'en');
    if (art && art.category) artCat[id] = art.category;
  }
  return { manifest, artCat };
}

function groupClips() {
  const { manifest, artCat } = loadManifestAndArticleCats();
  const groups = new Map();
  const entries = Object.entries(manifest.clips || {}).sort((a, b) => a[0].localeCompare(b[0]));
  for (const [clipKey, meta] of entries) {
    if (!meta || typeof meta.file !== 'string' || typeof meta.lang !== 'string') continue;
    const category = meta.category || (meta.articleId && artCat[meta.articleId]) || '';
    if (!category) throw new Error(`Cannot determine category for clip ${clipKey} (${meta.file})`);
    const packId = `${meta.lang}-${category}`;
    if (!groups.has(packId)) groups.set(packId, { packId, lang: meta.lang, category, clips: [] });
    groups.get(packId).clips.push({ clipKey, file: meta.file, lang: meta.lang, category, expectedSha256: meta.sha256 || '' });
  }
  return { manifest, groups: [...groups.values()].sort((a, b) => a.packId.localeCompare(b.packId)) };
}

function buildPacks(opts = {}) {
  const { groups } = groupClips();
  fs.mkdirSync(PACKS_DIR, { recursive: true });

  const packsMeta = {};
  const clipsIndex = {};
  const writtenRelPaths = [];
  let totalBytes = 0;
  let totalClips = 0;

  for (const g of groups) {
    const chunks = [];
    let offset = 0;
    for (const c of g.clips) {
      const mp3Path = path.join(AUDIO_DIR, c.file);
      if (!fs.existsSync(mp3Path)) throw new Error(`Missing source MP3: allopedia_audio/${c.file}`);
      const buf = fs.readFileSync(mp3Path);
      if (c.expectedSha256 && sha256Hex(buf) !== c.expectedSha256) {
        throw new Error(`SHA-256 mismatch on source MP3 allopedia_audio/${c.file}`);
      }
      chunks.push(buf);
      clipsIndex[c.file] = [g.packId, offset, buf.length];
      offset += buf.length;
      totalClips++;
    }
    const packBuf = Buffer.concat(chunks);
    if (packBuf.length > MAX_PACK_BYTES) {
      throw new Error(`Pack ${g.packId}.mp3pack is ${packBuf.length} bytes (> 24 MiB limit).`);
    }
    const packFile = `${g.packId}.mp3pack`;
    const packAbs = path.join(PACKS_DIR, packFile);
    writeAtomic(packAbs, packBuf);
    packsMeta[g.packId] = {
      file: packFile,
      lang: g.lang,
      category: g.category,
      bytes: packBuf.length,
      clips: g.clips.length,
      sha256: sha256Hex(packBuf),
    };
    totalBytes += packBuf.length;
    writtenRelPaths.push(`allopedia_audio/packs/${packFile}`);
  }

  const indexPayload = {
    schemaVersion: 1,
    format: 'alloflow-allopedia-mp3pack/1',
    generatedAt: new Date().toISOString(),
    packCount: groups.length,
    clipCount: totalClips,
    totalBytes,
    packs: packsMeta,
    clips: clipsIndex,
  };
  writeAtomic(INDEX_PATH, JSON.stringify(indexPayload));
  writtenRelPaths.push('allopedia_audio/packs/index.json');

  if (!opts.noMirror) {
    const { mirrorDeliverables } = require(path.join(ROOT, 'dev-tools', 'mirror_deliverables.cjs'));
    mirrorDeliverables(writtenRelPaths, { rootDir: ROOT });
  }
  return { packCount: groups.length, clipCount: totalClips, totalBytes, writtenRelPaths };
}

function checkPacks() {
  const errors = [];
  if (!fs.existsSync(INDEX_PATH)) {
    console.error('[FAIL] Missing allopedia_audio/packs/index.json. Run: node dev-tools/pack_allopedia_audio.cjs --build');
    process.exit(1);
  }
  const idx = JSON.parse(fs.readFileSync(INDEX_PATH, 'utf8'));
  const { manifest, groups } = groupClips();
  const expectedClips = Object.keys(manifest.clips || {}).length;
  if (idx.format !== 'alloflow-allopedia-mp3pack/1') errors.push('Unexpected packs index format: ' + idx.format);
  if (idx.clipCount !== expectedClips) errors.push(`Clip count mismatch: index=${idx.clipCount}, manifest=${expectedClips}`);
  if (idx.packCount !== groups.length) errors.push(`Pack count mismatch: index=${idx.packCount}, expected=${groups.length}`);

  const packBuffers = new Map();
  for (const g of groups) {
    const pm = idx.packs && idx.packs[g.packId];
    if (!pm) { errors.push(`Missing pack metadata for ${g.packId}`); continue; }
    const rel = `allopedia_audio/packs/${pm.file}`;
    const abs = path.join(ROOT, rel);
    if (!fs.existsSync(abs)) { errors.push(`Missing pack file ${rel}`); continue; }
    const buf = fs.readFileSync(abs);
    if (buf.length !== pm.bytes) errors.push(`Size mismatch on ${rel}: disk=${buf.length}, index=${pm.bytes}`);
    if (sha256Hex(buf) !== pm.sha256) errors.push(`SHA-256 mismatch on ${rel}`);
    if (buf.length > MAX_PACK_BYTES) errors.push(`${rel} exceeds 24 MiB cap`);
    const pub = path.join(ROOT, 'desktop', 'web-app', 'public', rel);
    if (!fs.existsSync(pub) || !buf.equals(fs.readFileSync(pub))) {
      errors.push(`Mirror drift on desktop/web-app/public/${rel}`);
    }
    packBuffers.set(g.packId, buf);
  }

  const pubIdx = path.join(ROOT, 'desktop', 'web-app', 'public', 'allopedia_audio', 'packs', 'index.json');
  if (!fs.existsSync(pubIdx) || !fs.readFileSync(INDEX_PATH).equals(fs.readFileSync(pubIdx))) {
    errors.push('Mirror drift on desktop/web-app/public/allopedia_audio/packs/index.json');
  }

  let verifiedClips = 0;
  for (const meta of Object.values(manifest.clips || {})) {
    const entry = idx.clips && idx.clips[meta.file];
    if (!Array.isArray(entry) || entry.length !== 3) {
      errors.push(`Missing clip range in packs index for ${meta.file}`);
      continue;
    }
    const [packId, off, len] = entry;
    const pbuf = packBuffers.get(packId);
    if (!pbuf) continue;
    const slice = pbuf.subarray(off, off + len);
    if (slice.length !== len || (meta.sha256 && sha256Hex(slice) !== meta.sha256)) {
      errors.push(`Clip slice SHA-256 mismatch for ${meta.file} in ${packId}`);
      continue;
    }
    verifiedClips++;
  }

  if (errors.length) {
    console.error(`[FAIL] AlloPedia binary audio pack check failed (${errors.length} issue(s)):`);
    for (const e of errors.slice(0, 20)) console.error('  - ' + e);
    process.exit(1);
  }
  console.log(`[PASS] AlloPedia binary audio packs OK: ${verifiedClips}/${expectedClips} clips byte-verified across ${groups.length} .mp3pack files (${(idx.totalBytes / 1048576).toFixed(1)} MiB, -${expectedClips - (groups.length + 1)} files vs loose MP3s) & mirrored.`);
}

function main() {
  if (process.argv.includes('--plan')) {
    const { groups } = groupClips();
    const totalClips = groups.reduce((s, g) => s + g.clips.length, 0);
    console.log(`AlloPedia Binary Pack Plan: ${totalClips} loose MP3s -> ${groups.length} .mp3pack files + index.json (-${totalClips - (groups.length + 1)} files off Cloudflare Pages 20k limit).`);
    return;
  }
  if (process.argv.includes('--check')) {
    checkPacks();
    return;
  }
  const res = buildPacks({ noMirror: process.argv.includes('--no-mirror') });
  console.log(`Built ${res.packCount} AlloPedia .mp3pack files (${res.clipCount} clips, ${(res.totalBytes / 1048576).toFixed(1)} MiB, index ${(fs.statSync(INDEX_PATH).size / 1024).toFixed(1)} KB).`);
}

if (require.main === module) {
  try { main(); } catch (err) { console.error(`[ERROR] ${err && err.message ? err.message : err}`); process.exitCode = 1; }
}

module.exports = { buildPacks, groupClips, MAX_PACK_BYTES };
