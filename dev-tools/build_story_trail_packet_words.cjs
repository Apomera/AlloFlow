#!/usr/bin/env node
/**
 * Reuse the exact Story Trail or shared word recording for each printed button.
 * Ordinary builds need the checked-in MP3 cache only. Run this file directly
 * with ffmpeg available after adding a new word or changing its recording.
 */
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { execFileSync } = require('node:child_process');
const cachePath = path.join(__dirname, 'story_trail_packet_words_mp3_en.json');
const shards = path.resolve(__dirname, '../word_audio_shards');
const json = file => JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));

function encode(input) {
  const bytes = execFileSync('ffmpeg', [
    '-loglevel', 'error', '-threads', '1', '-i', 'pipe:0', '-ar', '24000', '-ac', '1', '-b:a', '32k',
    '-write_xing', '0', '-id3v2_version', '0', '-bitexact', '-map_metadata', '-1', '-f', 'mp3', 'pipe:1'
  ], { input, windowsHide: true });
  if (bytes.length < 480 || bytes.length % 96) throw new Error('Invalid 24 kHz packet word recording');
  return 'data:audio/mpeg;base64,' + bytes.toString('base64');
}

function buildPacketAudio(trail, words, primary, refresh = false) {
  const packs = {};
  for (const band of ['early', 'growing', 'fluent']) {
    const file = path.join(__dirname, 'story_trail_packet_' + band + '_en.json');
    packs['packet_' + band] = json(file).clips;
    const plain = path.join(__dirname, 'story_trail_plain_' + band + '_en.json');
    const lines = packs['plain_' + band] = {};
    // Keep words and meanings available when practicing just one term.
    // Load whole sentences for the alternate reading and packet feedback together.
    for (const [key, uri] of Object.entries(json(plain).clips)) {
      const owner = key.startsWith('line:') ? lines : packs['packet_' + band];
      if (owner[key] && owner[key] !== uri) throw new Error('Conflicting packet audio for ' + key);
      owner[key] = uri;
    }
  }
  packs.packet_shared = {};
  const index = json(path.join(shards, 'index.json'));
  const wanted = new Map();
  for (const id of trail.listeningIds('read-all')) {
    const band = trail.READ_PASSAGE_META[id].band;
    const pack = 'packet_' + band, plain = packs['plain_' + band];
    const task = trail.listeningTask(id);
    const original = trail.passageSentencesOf(task);
    const shorter = trail.SIMPLE_READ_SENTENCES[id];
    if (!shorter || shorter.length !== original.length || shorter.some(line => !plain['line:' + line])) {
      throw new Error('Check shorter text and recordings for ' + id);
    }
    for (const line of trail.packetResponseLines(task.data)) {
      if (!plain['line:' + line]) throw new Error('Missing packet feedback recording for ' + id + ' · ' + line);
    }
    const text = original.concat(shorter).join(' ');
    // The same page of word help should play the same examples on a fresh
    // download as it does after another assignment has loaded more recordings.
    const printed = new Set(trail.packetPrintedWords(text));
    const examples = new Set();
    for (const word of printed) {
      const family = trail.getWordFamilyFriends(word, 4);
      const members = family && trail.WORD_FAMILY_BANKS[family.rime.slice(1)];
      // Like packetWordSupport, limit rhymes to explicit family members.
      if (members && members.includes(word)) {
        for (const friend of family.friends) examples.add(friend);
      }
      const web = trail.getVocabWordWeb(word);
      if (web) {
        for (const example of [...web.synonyms, ...web.antonyms, ...web.related]) examples.add(example);
      }
    }
    const needed = new Set([...printed, ...examples]);
    for (const word of needed) {
      if (word === 'a' || word === 'i' || (primary.has(word) && words[word])) continue;
      if (packs[pack]['word:' + word]) continue;
      // Special names without a shard are supplied alongside their mini-book.
      if (!index.words[word] && !words[word]) {
        if (examples.has(word)) throw new Error('Missing word-help example recording for ' + id + ' · ' + word);
        continue;
      }
      if (!wanted.has(word)) wanted.set(word, new Set());
      wanted.get(word).add(pack);
    }
  }
  const cached = fs.existsSync(cachePath) ? json(cachePath).clips : {};
  const used = {}, pending = new Map();
  function add(word, uri) {
    if (!uri || !uri.startsWith('data:audio/')) throw new Error('Missing source for packet word ' + word);
    const input = Buffer.from(uri.slice(uri.indexOf(',') + 1), 'base64');
    const hash = crypto.createHash('sha256').update(input).digest('hex');
    const mp3 = cached[hash] || used[hash] || (refresh && encode(input));
    if (!mp3) throw new Error('Refresh ' + word + ' with node dev-tools/build_story_trail_packet_words.cjs');
    used[hash] = mp3;
    const bands = wanted.get(word);
    const pack = bands.size === 1 ? bands.values().next().value : 'packet_shared';
    packs[pack]['word:' + word] = mp3;
  }
  // Prefer reviewed Story Trail audio, then read each remaining shard once.
  for (const word of Array.from(wanted.keys()).sort()) {
    if (words[word]) add(word, words[word]);
    else {
      const file = index.shards[index.words[word]].file;
      if (!pending.has(file)) pending.set(file, []);
      pending.get(file).push(word);
    }
  }
  for (const [file, keys] of pending) {
    const raw = json(path.join(shards, file));
    const clips = raw.words && typeof raw.words === 'object' ? raw.words : raw;
    for (const word of keys) add(word, clips[word]);
  }
  if (refresh) {
    const clips = Object.fromEntries(Object.keys(used).sort().map(hash => [hash, used[hash]]));
    const data = JSON.stringify({ source: 'Story Trail and shared English words, SHA-256 of original audio, mono MP3 24 kHz 32 kbps', clips }, null, 2) + '\n';
    if (!fs.existsSync(cachePath) || fs.readFileSync(cachePath, 'utf8') !== data) fs.writeFileSync(cachePath, data);
  }
  return packs;
}

module.exports = { buildPacketAudio };
if (require.main === module) {
  const { payload, primary } = require('./build_story_trail_kokoro_bank.cjs').buildPayload();
  const packs = buildPacketAudio(require('../packets_story_trail.js'), payload.words, primary, !process.argv.includes('--check'));
  for (const [name, entries] of Object.entries(packs)) console.log(name, Object.keys(entries).length, 'clips');
}
