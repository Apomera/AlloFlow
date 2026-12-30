#!/usr/bin/env node
/**
 * Builds packets_story_trail_comp_reads.js.
 *
 * Five Story Trail reading passages use sentences from the Packets
 * comprehension passages, which already have recordings. This copies only those
 * sentences out of packets_comp_audio_shards/, so a student page does not
 * download whole shards (about 1.3 MB each).
 *
 * Each clip loses its ID3 tag and its MP3 "Info" frame. What is left is plain
 * MP3 frames, so Story Trail can join the sentences into one recording.
 *
 *   node dev-tools/build_story_trail_comp_reads.cjs          write the file
 *   node dev-tools/build_story_trail_comp_reads.cjs --check  fail if it is out of date
 *
 * The word times in packets_story_trail.js were measured from these trimmed
 * clips. If a sentence is recorded again, measure them again.
 */
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const OUT = 'packets_story_trail_comp_reads.js';
const PICKS = {
  comp_hilo_skate_park: ['s_0_0', 's_3_1', 's_6_0', 's_6_1', 's_9_0', 's_10_0'],
  comp_hilo_food_truck: ['s_1_0', 's_1_1', 's_5_2', 's_9_0', 's_9_1', 's_13_1'],
  comp_hilo_goalkeeper: ['s_3_0', 's_3_1', 's_8_2', 's_8_4', 's_10_1', 's_15_2'],
  comp_hilo_game_testing: ['s_1_0', 's_2_2', 's_3_0', 's_9_1', 's_9_2', 's_14_1'],
  comp_hilo_first_race: ['s_2_1', 's_4_0', 's_11_0', 's_14_0', 's_15_2', 's_15_3'],
};
const PREFIX = 'data:audio/mpeg;base64,';
const FRAME_BYTES = 96; // MPEG-2 Layer III, 32 kbit/s, 24 kHz, mono

function trimClip(uri, name) {
  if (!uri || !uri.startsWith(PREFIX)) throw new Error(`${name}: no MP3 recording`);
  const bytes = Buffer.from(uri.slice(PREFIX.length), 'base64');
  let at = 0;
  if (bytes.toString('latin1', 0, 3) === 'ID3') at = 10 + ((bytes[6] << 21) | (bytes[7] << 14) | (bytes[8] << 7) | bytes[9]);
  if (bytes[at] === 0xff && bytes[at + 1] === 0xf3 && bytes[at + 2] === 0x84) {
    if (!/Info|Xing/.test(bytes.toString('latin1', at, at + 192))) throw new Error(`${name}: unexpected first frame`);
    at += 192;
  }
  const audio = bytes.subarray(at);
  if (!audio.length || audio.length % FRAME_BYTES) throw new Error(`${name}: not whole frames`);
  for (let i = 0; i < audio.length; i += FRAME_BYTES) {
    if (audio.readUInt32BE(i) !== 0xfff344c4) throw new Error(`${name}: unexpected frame at ${i}`);
  }
  return PREFIX + audio.toString('base64');
}

function build() {
  const reads = {};
  for (const [id, keys] of Object.entries(PICKS)) {
    const shard = JSON.parse(fs.readFileSync(path.join(ROOT, 'packets_comp_audio_shards', `${id}.json`), 'utf8'));
    if (shard.passageId !== id) throw new Error(`${id}: wrong shard`);
    reads[id] = keys.map((key) => {
      const text = shard.texts[key];
      if (!text) throw new Error(`${id} ${key}: no text`);
      return { text, src: trimClip(shard.clips[key], `${id} ${key}`) };
    });
  }
  const rows = Object.entries(reads).map(([id, list]) => `  ${JSON.stringify(id)}: [\n${list.map((page) => `    ${JSON.stringify(page)}`).join(',\n')}\n  ]`);
  return `// Made by dev-tools/build_story_trail_comp_reads.cjs from packets_comp_audio_shards/. Do not edit.\n(function (root) {\n  root.AlloStoryTrailCompReads = { format: 1, reads: {\n${rows.join(',\n')}\n  } };\n})(typeof window !== 'undefined' ? window : globalThis);\n`;
}

const made = build();
const file = path.join(ROOT, OUT);
if (process.argv.includes('--check')) {
  const same = fs.existsSync(file) && fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n') === made;
  console.log(same ? `${OUT} is up to date.` : `${OUT} is out of date. Run node dev-tools/build_story_trail_comp_reads.cjs`);
  process.exit(same ? 0 : 1);
}
fs.writeFileSync(file, made);
console.log(`${OUT}: ${Object.keys(PICKS).length} passages, ${Object.values(PICKS).flat().length} sentences, ${made.length} characters`);
