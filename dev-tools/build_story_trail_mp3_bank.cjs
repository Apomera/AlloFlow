#!/usr/bin/env node
/**
 * Build dev-tools/story_trail_base_mp3_en.json: deterministic 24 kHz mono
 * 48 kbps CBR MP3 transcodes for every WebM clip in the base Story Trail
 * voice bank (primary words, phonemes, letters, cues) and syllable pack,
 * keyed by the SHA-256 of the source WebM bytes so --check in
 * build_story_trail_kokoro_bank.cjs requires neither ffmpeg nor live encoding.
 *
 * Usage:
 *   node dev-tools/build_story_trail_mp3_bank.cjs
 */
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { execFile } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..');
const OUT_FILE = path.join(__dirname, 'story_trail_base_mp3_en.json');
const CONCURRENCY = 6;

const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
const sha256Hex = (buf) => crypto.createHash('sha256').update(buf).digest('hex');

function transcodeWebmToMp3(rawBuf) {
  return new Promise((resolve, reject) => {
    const child = execFile(
      'ffmpeg',
      ['-v', 'error', '-i', 'pipe:0', '-ar', '24000', '-ac', '1', '-b:a', '48k', '-write_xing', '0', '-id3v2_version', '0', '-bitexact', '-map_metadata', '-1', '-f', 'mp3', 'pipe:1'],
      { encoding: 'buffer', maxBuffer: 16 * 1024 * 1024 },
      (err, stdout, stderr) => {
        if (err) return reject(new Error('ffmpeg failed: ' + (stderr ? stderr.toString('utf8') : err.message)));
        if (!stdout || !stdout.length) return reject(new Error('ffmpeg returned empty MP3'));
        resolve('data:audio/mpeg;base64,' + stdout.toString('base64'));
      }
    );
    child.stdin.end(rawBuf);
  });
}

function collectBaseWebmUris() {
  // Collect directly from buildPayload() so re-running after MP3 conversion is idempotent.
  const { buildPayload } = require('./build_story_trail_kokoro_bank.cjs');
  const { payload, primary } = buildPayload();

  const byHash = new Map();
  const addUri = (uri) => {
    if (typeof uri !== 'string' || !/^data:audio\/webm(?:;[a-z0-9.=+-]+)?;base64,/i.test(uri)) return;
    const raw = Buffer.from(uri.slice(uri.indexOf(',') + 1), 'base64');
    const hash = sha256Hex(raw);
    if (!byHash.has(hash)) byHash.set(hash, raw);
  };
  for (const [word, uri] of Object.entries(payload.words || {})) {
    if (primary.has(word)) addUri(uri);
  }
  for (const section of [payload.phonemes, payload.letters, payload.cues, payload.syllables]) {
    for (const v of Object.values(section || {})) addUri(v);
  }
  return byHash;
}

async function main() {
  const existing = fs.existsSync(OUT_FILE) ? readJson(OUT_FILE) : { clips: {} };
  const prevClips = existing && existing.clips && typeof existing.clips === 'object' ? existing.clips : {};
  const needed = collectBaseWebmUris();
  const hashes = Array.from(needed.keys()).sort();
  const clips = {};
  const todo = [];
  for (const h of hashes) {
    if (typeof prevClips[h] === 'string' && prevClips[h].startsWith('data:audio/mpeg;base64,')) {
      clips[h] = prevClips[h];
    } else {
      todo.push(h);
    }
  }
  let idx = 0;
  async function worker() {
    while (idx < todo.length) {
      const h = todo[idx++];
      clips[h] = await transcodeWebmToMp3(needed.get(h));
    }
  }
  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));
  const sorted = {};
  for (const h of hashes) sorted[h] = clips[h];
  const payload = {
    format: 'alloflow-story-trail-mp3-cache/1',
    codec: 'mp3',
    sampleRate: 24000,
    channels: 1,
    bitrateKbps: 48,
    count: hashes.length,
    clips: sorted,
  };
  fs.writeFileSync(OUT_FILE, JSON.stringify(payload) + '\n', 'utf8');
  console.log(`Wrote ${path.basename(OUT_FILE)}: ${hashes.length} clips (${todo.length} newly encoded), ${fs.statSync(OUT_FILE).size} bytes`);
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
