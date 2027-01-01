#!/usr/bin/env node
'use strict';

/**
 * AlloFlow Packets — Word Audio Bank & Shards iPad/iOS Safari MP3 Transcoder
 *
 * Converts legacy 64 kbps `data:audio/webm` word clips in:
 *   1. `word_audio_kokoro_bank.json` (1,072 core phonics assessment words)
 *   2. `word_audio_shards/*.json` (823 shards / 32,207 words, resumable per-shard)
 * into universal 24 kHz mono 32 kbps `data:audio/mpeg` MP3s using local `ffmpeg` ($0).
 *
 * Cuts payload ~50% while fixing silent WebM failures on iPad/iOS Safari.
 * Fully resumable & idempotent: skips any clip already encoded as `data:audio/mpeg`.
 *
 * Usage:
 *   node dev-tools/transcode_word_shards_mp3.cjs --plan
 *   node dev-tools/transcode_word_shards_mp3.cjs --bank-only --concurrency=6
 *   node dev-tools/transcode_word_shards_mp3.cjs --shards --concurrency=6 [--limit=20]
 *   node dev-tools/transcode_word_shards_mp3.cjs --check [--bank-only]
 */

const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFile } = require('node:child_process');
const { promisify } = require('node:util');
const execFileAsync = promisify(execFile);

const ROOT = path.resolve(__dirname, '..');
const BANK_REL = 'word_audio_kokoro_bank.json';
const BANK_PATH = path.join(ROOT, BANK_REL);
const SHARDS_DIR = path.join(ROOT, 'word_audio_shards');
const INDEX_REL = 'word_audio_shards/index.json';
const INDEX_PATH = path.join(ROOT, INDEX_REL);
const BITRATE = '32k';
const SAMPLE_RATE = 24000;
const MIN_MP3_BYTES = 250;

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

function parseDataUri(uri) {
  if (typeof uri !== 'string') return null;
  const m = /^data:([^;]+);base64,([A-Za-z0-9+/=\s]+)$/i.exec(uri);
  if (!m) return null;
  return { mime: m[1].toLowerCase(), b64: m[2].replace(/\s+/g, '') };
}

function isValidMp3Buffer(buf) {
  if (!Buffer.isBuffer(buf) || buf.length < MIN_MP3_BYTES) return false;
  if (buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0 && (buf[1] & 0x06) !== 0) return true;
  if (buf.length > 10 && buf.toString('ascii', 0, 3) === 'ID3' && buf[3] >= 2 && buf[3] <= 4) return true;
  return false;
}

async function transcodeWebmToMp3(buf, tmpDir, tag) {
  const inFile = path.join(tmpDir, `${tag}.webm`);
  const outFile = path.join(tmpDir, `${tag}.mp3`);
  try {
    fs.writeFileSync(inFile, buf);
    await execFileAsync('ffmpeg', [
      '-y', '-loglevel', 'error', '-nostdin',
      '-i', inFile,
      '-vn',
      '-map_metadata', '-1', '-id3v2_version', '0',
      '-ac', '1', '-ar', String(SAMPLE_RATE),
      '-codec:a', 'libmp3lame', '-b:a', BITRATE,
      outFile,
    ], { windowsHide: true, maxBuffer: 4 * 1024 * 1024 });
    const mp3 = fs.readFileSync(outFile);
    if (!isValidMp3Buffer(mp3)) throw new Error(`Invalid MP3 output for ${tag}`);
    return mp3;
  } finally {
    try { fs.unlinkSync(inFile); } catch (_) {}
    try { fs.unlinkSync(outFile); } catch (_) {}
  }
}

async function transcodeMapInPlace(wordMap, concurrency, label) {
  const keys = Object.keys(wordMap).filter((k) => k !== '_meta');
  const todo = [];
  for (const k of keys) {
    const parsed = parseDataUri(wordMap[k]);
    if (parsed && parsed.mime !== 'audio/mpeg') todo.push({ key: k, b64: parsed.b64 });
  }
  if (!todo.length) return { total: keys.length, converted: 0 };

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'word-mp3-'));
  let cursor = 0;
  let done = 0;
  const t0 = Date.now();
  try {
    async function worker() {
      while (cursor < todo.length) {
        const idx = cursor++;
        const item = todo[idx];
        const raw = Buffer.from(item.b64, 'base64');
        const mp3 = await transcodeWebmToMp3(raw, tmpDir, `w_${idx}`);
        wordMap[item.key] = `data:audio/mpeg;base64,${mp3.toString('base64')}`;
        done++;
        if (label && (done === 1 || done % 200 === 0 || done === todo.length)) {
          console.log(`  [${label}] ${done}/${todo.length} (${((Date.now() - t0) / 1000).toFixed(1)}s)`);
        }
      }
    }
    await Promise.all(Array.from({ length: Math.min(concurrency, todo.length) }, () => worker()));
  } finally {
    try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch (_) {}
  }
  return { total: keys.length, converted: done };
}

function inspectBank() {
  const obj = JSON.parse(fs.readFileSync(BANK_PATH, 'utf8'));
  const words = obj.words || {};
  let webm = 0, mp3 = 0, other = 0;
  for (const v of Object.values(words)) {
    const p = parseDataUri(v);
    if (!p) other++;
    else if (p.mime === 'audio/mpeg') mp3++;
    else if (p.mime === 'audio/webm') webm++;
    else other++;
  }
  return { obj, words, count: Object.keys(words).length, webm, mp3, other, bytes: fs.statSync(BANK_PATH).size };
}

function inspectShards() {
  const idx = JSON.parse(fs.readFileSync(INDEX_PATH, 'utf8'));
  const entries = Object.entries(idx.shards || {});
  let totalBytes = 0, totalWords = 0, mp3Shards = 0, webmShards = 0;
  for (const [, meta] of entries) {
    const p = path.join(SHARDS_DIR, meta.file);
    totalBytes += fs.statSync(p).size;
    totalWords += meta.words || 0;
    const head = fs.readFileSync(p, 'utf8').slice(0, 2000);
    if (head.includes('data:audio/webm;base64,')) webmShards++;
    else if (head.includes('data:audio/mpeg;base64,')) mp3Shards++;
  }
  return { idx, shardCount: entries.length, totalWords, totalBytes, mp3Shards, webmShards };
}

async function main() {
  const bankOnly = process.argv.includes('--bank-only');
  const doShards = process.argv.includes('--shards');
  const noMirror = process.argv.includes('--no-mirror');
  const concArg = process.argv.find((a) => a.startsWith('--concurrency='));
  const concurrency = Math.max(1, Math.min(8, Number(concArg ? concArg.slice('--concurrency='.length) : 6) || 6));
  const limitArg = process.argv.find((a) => a.startsWith('--limit='));
  const shardLimit = limitArg ? Math.max(1, Number(limitArg.slice('--limit='.length)) || 0) : 0;

  if (process.argv.includes('--plan')) {
    const b = inspectBank();
    const s = inspectShards();
    console.log(`word_audio_kokoro_bank.json: ${b.count} words (${(b.bytes / 1048576).toFixed(2)} MiB) | mp3=${b.mp3}, webm=${b.webm}`);
    console.log(`word_audio_shards/: ${s.shardCount} shards, ${s.totalWords} words (${(s.totalBytes / 1048576).toFixed(2)} MiB) | mp3Shards=${s.mp3Shards}, webmShards=${s.webmShards}`);
    return;
  }

  if (process.argv.includes('--check')) {
    const b = inspectBank();
    const errors = [];
    if (b.webm > 0 || b.other > 0) errors.push(`word_audio_kokoro_bank.json still has webm=${b.webm}, other=${b.other}`);
    const pubBank = path.join(ROOT, 'desktop', 'web-app', 'public', BANK_REL);
    if (!fs.existsSync(pubBank) || !fs.readFileSync(BANK_PATH).equals(fs.readFileSync(pubBank))) {
      errors.push(`Mirror drift on desktop/web-app/public/${BANK_REL}`);
    }
    if (!bankOnly) {
      const s = inspectShards();
      if (s.webmShards > 0) errors.push(`word_audio_shards/ still has ${s.webmShards} webm shards`);
    }
    if (errors.length) {
      console.error('[FAIL] Word audio MP3 check failed:\n  - ' + errors.join('\n  - '));
      process.exit(1);
    }
    console.log(`[PASS] Word audio MP3 check OK: word_audio_kokoro_bank.json ${b.mp3}/${b.count} MP3 (${(b.bytes / 1048576).toFixed(2)} MiB) & mirrored.`);
    return;
  }

  const mirrorList = [];
  if (bankOnly || !doShards) {
    const b = inspectBank();
    console.log(`Transcoding ${BANK_REL} (${b.webm} webm -> 32k mono MP3, concurrency=${concurrency})...`);
    const res = await transcodeMapInPlace(b.words, concurrency, 'kokoro-bank');
    if (res.converted > 0) {
      b.obj._meta = b.obj._meta || {};
      b.obj._meta.codec = 'mp3_32k_24khz_mono';
      b.obj._meta.ipadMp3UpgradedAt = new Date().toISOString();
      const serialized = JSON.stringify(b.obj);
      writeAtomic(BANK_PATH, serialized);
      console.log(`  wrote ${BANK_REL}: ${(b.bytes / 1048576).toFixed(2)} MiB -> ${(Buffer.byteLength(serialized) / 1048576).toFixed(2)} MiB (${res.converted} converted)`);
    }
    mirrorList.push(BANK_REL);
  }

  if (doShards) {
    const idx = JSON.parse(fs.readFileSync(INDEX_PATH, 'utf8'));
    const shardIds = Object.keys(idx.shards || {}).sort();
    let processedShards = 0;
    let totalConverted = 0;
    for (const sid of shardIds) {
      if (shardLimit && processedShards >= shardLimit) break;
      const meta = idx.shards[sid];
      const rel = `word_audio_shards/${meta.file}`;
      const abs = path.join(ROOT, rel);
      const rawText = fs.readFileSync(abs, 'utf8');
      if (!rawText.includes('data:audio/webm;base64,')) continue;
      const shard = JSON.parse(rawText);
      const res = await transcodeMapInPlace(shard, concurrency, sid);
      if (res.converted > 0) {
        shard._meta = shard._meta || {};
        shard._meta.codec = 'mp3_32k_24khz_mono';
        shard._meta.ipadMp3UpgradedAt = new Date().toISOString();
        const out = JSON.stringify(shard);
        writeAtomic(abs, out);
        meta.bytes = Buffer.byteLength(out, 'utf8');
        mirrorList.push(rel);
        totalConverted += res.converted;
        processedShards++;
        if (processedShards % 25 === 0) {
          writeAtomic(INDEX_PATH, JSON.stringify(idx));
          console.log(`  [shards checkpoint] ${processedShards} shards updated (${totalConverted} words converted)`);
        }
      }
    }
    if (processedShards > 0) {
      writeAtomic(INDEX_PATH, JSON.stringify(idx));
      mirrorList.push(INDEX_REL);
      console.log(`  Updated ${processedShards} word shards (${totalConverted} words converted).`);
    }
  }

  if (!noMirror && mirrorList.length) {
    const { mirrorDeliverables } = require(path.join(ROOT, 'dev-tools', 'mirror_deliverables.cjs'));
    mirrorDeliverables(mirrorList, { rootDir: ROOT });
  }
}

if (require.main === module) {
  main().catch((err) => { console.error(`[ERROR] ${err && err.message ? err.message : err}`); process.exitCode = 1; });
}

module.exports = { isValidMp3Buffer };
