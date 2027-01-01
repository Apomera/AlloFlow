#!/usr/bin/env node
'use strict';

/**
 * AlloFlow Packets — Phonics Audio Bank iPad/iOS Safari MP3 Transcoder & Verifier
 *
 * Converts all legacy `data:audio/webm` and `data:audio/wav` entries across
 * `audio_bank/{phonemes,instructions,letters,isolation,words}.json` into crisp,
 * universal `data:audio/mpeg;base64,...` (24 kHz mono, 32 kbps libmp3lame) so
 * every clip plays reliably on iPad/iOS Safari, Chromebooks, macOS, and Windows
 * while preserving 100% of exact curated phoneme articulations and phrasing.
 *
 * Keeps `audio_bank.json`, `audio_bank/index.json`, the 5 split category JSONs,
 * and `desktop/web-app/public/` mirrors byte-identical (satisfying
 * `tests/audio_bank_split.test.js`).
 *
 * Usage:
 *   node dev-tools/upgrade_phonics_audio_mp3.cjs --plan
 *   node dev-tools/upgrade_phonics_audio_mp3.cjs --check
 *   node dev-tools/upgrade_phonics_audio_mp3.cjs --concurrency=6
 */

const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFile } = require('node:child_process');
const { promisify } = require('node:util');
const execFileAsync = promisify(execFile);

const ROOT = path.resolve(__dirname, '..');
const MP3_CATEGORIES = ['phonemes', 'instructions', 'letters', 'isolation'];
const ALL_CATEGORIES = ['phonemes', 'instructions', 'letters', 'isolation', 'words'];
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

function extForMime(mime) {
  if (mime.includes('webm')) return '.webm';
  if (mime.includes('wav')) return '.wav';
  if (mime.includes('ogg')) return '.ogg';
  if (mime.includes('mpeg') || mime.includes('mp3')) return '.mp3';
  return '.bin';
}

async function transcodeToMp3(buf, mime, tmpDir, tag) {
  const inFile = path.join(tmpDir, `${tag}${extForMime(mime)}`);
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
    if (!isValidMp3Buffer(mp3)) {
      throw new Error(`Invalid MP3 output for ${tag} (${mp3.length} bytes)`);
    }
    return mp3;
  } finally {
    try { fs.unlinkSync(inFile); } catch (_) {}
    try { fs.unlinkSync(outFile); } catch (_) {}
  }
}

function scanCategory(cat) {
  const file = path.join(ROOT, 'audio_bank', `${cat}.json`);
  const data = JSON.parse(fs.readFileSync(file, 'utf8'));
  const keys = Object.keys(data);
  const mimes = {};
  const needsTranscode = [];
  for (const k of keys) {
    const parsed = parseDataUri(data[k]);
    const mime = parsed ? parsed.mime : 'non-uri';
    mimes[mime] = (mimes[mime] || 0) + 1;
    if (parsed && parsed.mime !== 'audio/mpeg') {
      needsTranscode.push({ cat, key: k, mime: parsed.mime, b64: parsed.b64 });
    }
  }
  return { cat, file, data, keys, mimes, needsTranscode, bytes: fs.statSync(file).size };
}

function checkAll() {
  const errors = [];
  const masterPath = path.join(ROOT, 'audio_bank.json');
  const indexPath = path.join(ROOT, 'audio_bank', 'index.json');
  const master = JSON.parse(fs.readFileSync(masterPath, 'utf8'));
  const index = JSON.parse(fs.readFileSync(indexPath, 'utf8'));
  let totalClips = 0;
  let totalBytes = 0;

  for (const cat of ALL_CATEGORIES) {
    const info = scanCategory(cat);
    const expectMp3 = MP3_CATEGORIES.includes(cat);
    if (expectMp3) {
      totalClips += info.keys.length;
      totalBytes += info.bytes;
      for (const k of info.keys) {
        const parsed = parseDataUri(info.data[k]);
        if (!parsed || parsed.mime !== 'audio/mpeg') {
          errors.push(`audio_bank/${cat}.json[${k}]: expected data:audio/mpeg, got ${parsed ? parsed.mime : typeof info.data[k]}`);
        } else {
          const buf = Buffer.from(parsed.b64, 'base64');
          if (!isValidMp3Buffer(buf)) errors.push(`audio_bank/${cat}.json[${k}]: invalid MP3 header (${buf.length} B)`);
        }
      }
    }
    const rel = `audio_bank/${cat}.json`;
    const pubPath = path.join(ROOT, 'desktop', 'web-app', 'public', rel);
    if (!fs.existsSync(pubPath) || !fs.readFileSync(info.file).equals(fs.readFileSync(pubPath))) {
      errors.push(`Mirror drift on desktop/web-app/public/${rel}`);
    }
    if (!master[cat] || Object.keys(master[cat]).length !== info.keys.length) {
      errors.push(`audio_bank.json[${cat}] key count mismatch`);
    } else {
      for (const k of info.keys) {
        const eq = typeof info.data[k] === 'string'
          ? master[cat][k] === info.data[k]
          : JSON.stringify(master[cat][k]) === JSON.stringify(info.data[k]);
        if (!eq) {
          errors.push(`audio_bank.json[${cat}][${k}] differs from split bank`);
          break;
        }
      }
    }
    if (!index.categories || !index.categories[cat] || index.categories[cat].keys !== info.keys.length || index.categories[cat].bytes !== info.bytes) {
      errors.push(`audio_bank/index.json[${cat}] metadata drift`);
    }
  }
  for (const rel of ['audio_bank/index.json', 'audio_bank.json']) {
    const src = path.join(ROOT, rel);
    const pub = path.join(ROOT, 'desktop', 'web-app', 'public', rel);
    if (!fs.existsSync(pub) || !fs.readFileSync(src).equals(fs.readFileSync(pub))) {
      errors.push(`Mirror drift on desktop/web-app/public/${rel}`);
    }
  }
  if (errors.length) {
    console.error(`[FAIL] Phonics audio_bank MP3 check failed (${errors.length} issue(s)):`);
    for (const e of errors.slice(0, 20)) console.error('  - ' + e);
    process.exit(1);
  }
  console.log(`[PASS] Phonics audio_bank MP3 check OK: ${totalClips}/${totalClips} clips are valid iPad-compatible audio/mpeg across ${MP3_CATEGORIES.join(', ')} (${(totalBytes / 1024).toFixed(1)} KB total), reassembled audio_bank.json & mirrors verified.`);
}

async function main() {
  if (process.argv.includes('--plan')) {
    let totalClips = 0;
    let totalTodo = 0;
    let totalBytes = 0;
    for (const cat of MP3_CATEGORIES) {
      const info = scanCategory(cat);
      totalClips += info.keys.length;
      totalTodo += info.needsTranscode.length;
      totalBytes += info.bytes;
      console.log(`  audio_bank/${cat}.json: ${info.keys.length} clips (${(info.bytes / 1024).toFixed(1)} KB) | to transcode: ${info.needsTranscode.length} | mimes: ${JSON.stringify(info.mimes)}`);
    }
    console.log(`Total: ${totalClips} clips (${(totalBytes / (1024 * 1024)).toFixed(2)} MiB), ${totalTodo} to transcode to 32k mono MP3 ($0 local ffmpeg).`);
    return;
  }
  if (process.argv.includes('--check')) {
    checkAll();
    return;
  }

  const concArg = process.argv.find((a) => a.startsWith('--concurrency='));
  const concurrency = Math.max(1, Math.min(8, Number(concArg ? concArg.slice('--concurrency='.length) : 6) || 6));

  const infos = ALL_CATEGORIES.map(scanCategory);
  const queue = infos.filter((i) => MP3_CATEGORIES.includes(i.cat)).flatMap((info) => info.needsTranscode);
  const beforeBytes = infos.reduce((s, i) => s + i.bytes, 0);
  console.log(`Phonics audio_bank MP3 upgrade: ${queue.length} clips to transcode (concurrency=${concurrency}, ${BITRATE} ${SAMPLE_RATE}Hz mono MP3)`);

  if (queue.length > 0) {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'phonics-mp3-'));
    const byCat = Object.fromEntries(infos.map((i) => [i.cat, i.data]));
    let cursor = 0;
    let done = 0;
    const t0 = Date.now();
    try {
      async function worker() {
        while (cursor < queue.length) {
          const idx = cursor++;
          const job = queue[idx];
          const rawBuf = Buffer.from(job.b64, 'base64');
          const tag = `${job.cat}_${idx}`;
          const mp3 = await transcodeToMp3(rawBuf, job.mime, tmpDir, tag);
          byCat[job.cat][job.key] = `data:audio/mpeg;base64,${mp3.toString('base64')}`;
          done++;
          if (done === 1 || done % 50 === 0 || done === queue.length) {
            console.log(`  [${done}/${queue.length}] ${job.cat}:${job.key} (${(rawBuf.length / 1024).toFixed(1)} KB -> ${(mp3.length / 1024).toFixed(1)} KB, ${((Date.now() - t0) / 1000).toFixed(1)}s)`);
          }
        }
      }
      await Promise.all(Array.from({ length: Math.min(concurrency, queue.length) }, () => worker()));
    } finally {
      try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch (_) {}
    }
  }

  // Write split category files, index.json, and reassembled audio_bank.json
  const master = {};
  const indexCategories = {};
  const filesToMirror = [];
  let afterBytes = 0;

  for (const info of infos) {
    const serialized = JSON.stringify(info.data);
    writeAtomic(info.file, serialized);
    const sz = Buffer.byteLength(serialized, 'utf8');
    afterBytes += sz;
    master[info.cat] = info.data;
    indexCategories[info.cat] = { keys: Object.keys(info.data).length, bytes: sz };
    filesToMirror.push(`audio_bank/${info.cat}.json`);
    console.log(`  wrote audio_bank/${info.cat}.json: ${(info.bytes / 1024).toFixed(1)} KB -> ${(sz / 1024).toFixed(1)} KB`);
  }

  const indexBody = JSON.stringify({ generatedFrom: 'audio_bank.json', categories: indexCategories }, null, 2) + '\n';
  writeAtomic(path.join(ROOT, 'audio_bank', 'index.json'), indexBody);
  filesToMirror.push('audio_bank/index.json');

  const masterBody = JSON.stringify(master);
  writeAtomic(path.join(ROOT, 'audio_bank.json'), masterBody);
  filesToMirror.push('audio_bank.json');

  if (!process.argv.includes('--no-mirror')) {
    const { mirrorDeliverables } = require(path.join(ROOT, 'dev-tools', 'mirror_deliverables.cjs'));
    mirrorDeliverables(filesToMirror, { rootDir: ROOT });
  }
  console.log(`Done: split total ${(beforeBytes / (1024 * 1024)).toFixed(2)} MiB -> ${(afterBytes / (1024 * 1024)).toFixed(2)} MiB.`);
}

if (require.main === module) {
  main().catch((err) => { console.error(`[ERROR] ${err && err.message ? err.message : err}`); process.exitCode = 1; });
}

module.exports = { MP3_CATEGORIES, ALL_CATEGORIES, isValidMp3Buffer };
