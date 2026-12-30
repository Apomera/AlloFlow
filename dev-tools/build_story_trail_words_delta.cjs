#!/usr/bin/env node
/**
 * Generate packets_story_trail_words_delta.js containing ONLY clips from
 * packets_story_trail_words_1..10.js that differ from or are missing in
 * word_audio_shards/.
 *
 * Usage:
 *   node dev-tools/build_story_trail_words_delta.cjs
 *   node dev-tools/build_story_trail_words_delta.cjs --check
 */
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const ROOT = path.resolve(__dirname, '..');
const OUT_FILE = path.join(ROOT, 'packets_story_trail_words_delta.js');
const SHARD_DIR = path.join(ROOT, 'word_audio_shards');
const SHARD_INDEX = path.join(SHARD_DIR, 'index.json');
const BANK_FILE = path.join(ROOT, 'packets_story_trail_kokoro_bank.js');
const MAX_DELTA_BYTES = 1024 * 1024;
const AUDIO_URI_RE = /^data:audio\/(?:webm|ogg|mpeg|mp3|wav);base64,[A-Za-z0-9+/]+={0,2}$/;

function safeParseJson(raw) {
  return JSON.parse(raw, (k, v) => (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v);
}

function buildDelta() {
  const index = safeParseJson(fs.readFileSync(SHARD_INDEX, 'utf8'));
  const shardCache = new Map();
  const getShardClip = (word) => {
    const shardId = index.words && Object.prototype.hasOwnProperty.call(index.words, word) ? index.words[word] : null;
    if (!shardId || !index.shards || !Object.prototype.hasOwnProperty.call(index.shards, shardId)) return undefined;
    const file = index.shards[shardId].file;
    if (typeof file !== 'string' || !/^[a-z0-9][a-z0-9._-]*\.json$/i.test(file)) return undefined;
    if (!shardCache.has(file)) {
      const parsed = safeParseJson(fs.readFileSync(path.join(SHARD_DIR, file), 'utf8'));
      shardCache.set(file, parsed && parsed.words ? parsed.words : parsed);
    }
    const map = shardCache.get(file);
    return map && Object.prototype.hasOwnProperty.call(map, word) ? map[word] : undefined;
  };

  const bankSrc = fs.readFileSync(BANK_FILE, 'utf8');
  const bankRevMatch = bankSrc.match(/"packRevision":"([^"]+)"/);
  if (!bankRevMatch) throw new Error('Could not read packRevision from packets_story_trail_kokoro_bank.js');
  const packRev = bankRevMatch[1];

  const entries = [];
  let total = 0;
  let identical = 0;
  let missing = 0;
  let differ = 0;
  for (let i = 1; i <= 10; i++) {
    const shardPath = path.join(ROOT, `packets_story_trail_words_${i}.js`);
    const shardSrc = fs.readFileSync(shardPath, 'utf8');
    const revMatch = shardSrc.match(/packRevision === '([^']+)'/);
    if (!revMatch || revMatch[1] !== packRev) {
      throw new Error(`packets_story_trail_words_${i}.js packRevision (${revMatch ? revMatch[1] : 'missing'}) does not match bank (${packRev})`);
    }
    delete require.cache[shardPath];
    const clips = require(shardPath);
    for (const word of Object.keys(clips)) {
      total++;
      const expected = clips[word];
      if (!AUDIO_URI_RE.test(expected)) {
        throw new Error(`Invalid audio URI in packets_story_trail_words_${i}.js for word "${word}"`);
      }
      const shardClip = getShardClip(word);
      if (shardClip === expected) {
        identical++;
      } else {
        if (shardClip === undefined) missing++; else differ++;
        entries.push([word, expected]);
      }
    }
  }
  entries.sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
  const deltaObj = {};
  for (const [k, v] of entries) deltaObj[k] = v;

  const content = [
    '// Generated delta overlay for Story Trail Kokoro word audio (do not edit by hand).',
    '// Contains ONLY clips from packets_story_trail_words_1..10.js that differ from or are missing in word_audio_shards/.',
    '(function (root) {',
    "  'use strict';",
    `  var clips = ${JSON.stringify(deltaObj)};`,
    '  var bank = root && root.AlloPacketStoryTrailVoices;',
    `  if (bank && bank.packRevision === '${packRev}') Object.assign(bank.words, clips);`,
    "  if (typeof module === 'object' && module.exports) module.exports = clips;",
    "})(typeof window !== 'undefined' ? window : null);",
    '',
  ].join('\n');

  const bytes = Buffer.byteLength(content, 'utf8');
  if (bytes >= MAX_DELTA_BYTES) {
    throw new Error(`Generated delta (${bytes} B) exceeds 1 MiB limit (${MAX_DELTA_BYTES} B)`);
  }
  return { content, bytes, packRev, total, identical, missing, differ, deltaCount: entries.length };
}

function main() {
  const checkOnly = process.argv.includes('--check');
  const result = buildDelta();
  const exists = fs.existsSync(OUT_FILE);
  const current = exists ? fs.readFileSync(OUT_FILE, 'utf8') : '';
  if (checkOnly) {
    if (!exists || current !== result.content) {
      console.error(`packets_story_trail_words_delta.js is out of date (packRevision=${result.packRev}, deltaCount=${result.deltaCount}, bytes=${result.bytes}). Run node dev-tools/build_story_trail_words_delta.cjs`);
      process.exitCode = 1;
      return;
    }
    console.log(JSON.stringify({ ok: true, packRev: result.packRev, total: result.total, identical: result.identical, deltaCount: result.deltaCount, bytes: result.bytes }));
    return;
  }

  const tmp = `${OUT_FILE}.${process.pid}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  try {
    fs.writeFileSync(tmp, result.content, { encoding: 'utf8', flag: 'wx' });
    fs.renameSync(tmp, OUT_FILE);
  } finally {
    if (fs.existsSync(tmp)) fs.unlinkSync(tmp);
  }
  console.log(JSON.stringify({ wrote: path.basename(OUT_FILE), packRev: result.packRev, total: result.total, identical: result.identical, missing: result.missing, differ: result.differ, deltaCount: result.deltaCount, bytes: result.bytes }));
}

main();
