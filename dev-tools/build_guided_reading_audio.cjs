#!/usr/bin/env node
'use strict';

// Package already generated speech. This tool never reads credentials, calls a
// provider or uses learner work. Only the public curriculum determines the keys.
//   node dev-tools/build_guided_reading_audio.cjs --list pictures
//   node dev-tools/build_guided_reading_audio.cjs --build pictures --cache <dir>
// In <dir>/aoede, use the listed key plus .wav (24 kHz mono PCM) or .mp3
// (the same speech encoded at 48 kbps, 24 kHz mono). For local
// supplementary speech use kokoro/<key>.mp3 at 32 kbps. Encode both as
// 24 kHz mono CBR without tags or a Xing header. The sound/letter and word
// banks stay authoritative for separate sounds, letter names and known words.
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { execFileSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..');
const MODEL = 'gemini-3.8-flash-tts';
const VOICE = 'Aoede';
const FOLDER = 'packets_pathway_book_audio';
const HEADER = '// Generated locally by dev-tools/build_guided_reading_audio.cjs from Guided Reading curriculum audio.\n';
const shortHash = data => createHash('sha256').update(data).digest('hex').slice(0, 32);
const key = text => shortHash([MODEL, VOICE, text].join('\n'));
const read = file => fs.readFileSync(file, 'utf8');
const json = file => JSON.parse(read(file));
const own = (obj, name) => Object.prototype.hasOwnProperty.call(obj, name);
const pad = i => String(i).padStart(2, '0');

// The cache format has no tags or padding. Each mono, 24 kHz Layer III
// frame is 24 ms long. Reject truncated or mixed files at packaging time,
// including a short write that still has a valid first frame.
function checkMp3(bytes, source, name) {
  const local = source === 'Kokoro';
  const frame = local ? 96 : 144;
  let valid = bytes.length >= frame * 5 && bytes.length <= 1024 * 1024 && bytes.length % frame === 0;
  for (let at = 0; valid && at < bytes.length; at += frame) {
    valid = bytes[at] === 0xff && bytes[at + 1] === 0xf3 &&
      (bytes[at + 2] & 0xfe) === (local ? 0x44 : 0x64) && (bytes[at + 3] & 0xc0) === 0xc0;
  }
  if (!valid) throw Error('Invalid MP3 ' + name);
}

function createMedia(cache, root = ROOT) {
  const sounds = json(path.join(root, 'audio_bank/phonemes.json'));
  const letters = json(path.join(root, 'audio_bank/letters.json'));
  const words = path.join(root, 'word_audio_shards');
  const index = json(path.join(words, 'index.json')).words;
  const seen = new Map();
  let last = '', shard;
  const wanted = new Map();
  // Group reads by word file. Keep only the curriculum words rather than
  // reading the complete English bank again for every audio download.
  function prepareWords(groups) {
    const pending = new Map();
    for (const group of groups) {
      for (const [kind, text] of group.values()) {
        if (kind !== 'words' || !own(index, text)) continue;
        const file = index[text];
        if (!pending.has(file)) pending.set(file, new Set());
        pending.get(file).add(text);
      }
    }
    for (const entries of pending.values()) for (const text of entries) {
      const uri = word(text);
      if (!uri) throw Error('Indexed word recording is missing for ' + text);
      wanted.set(text, uri);
    }
  }
  function word(text) {
    if (wanted.has(text)) return wanted.get(text);
    if (!own(index, text) || !/^[a-z0-9_-]+$/i.test(index[text])) return '';
    if (last !== index[text]) {
      last = index[text];
      shard = json(path.join(words, last + '.json'));
    }
    return own(shard, text) ? shard[text] : '';
  }
  const dir = path.join(cache, 'converted');
  fs.mkdirSync(dir, { recursive: true });
  function convert(input) {
    const name = path.join(dir, shortHash(input) + '-48.mp3');
    if (fs.existsSync(name)) return fs.readFileSync(name);
    const mp3 = execFileSync('ffmpeg', ['-v', 'error', '-nostdin', '-threads', '1', '-i', 'pipe:0',
      '-map_metadata', '-1', '-ac', '1', '-ar', '24000', '-codec:a', 'libmp3lame',
      '-b:a', '48k', '-write_xing', '0', '-id3v2_version', '0', '-f', 'mp3', 'pipe:1'],
    { input, windowsHide: true, maxBuffer: 2 * 1024 * 1024 });
    fs.writeFileSync(name, mp3, { flag: 'wx' });
    return mp3;
  }
  function clip(group, text, geminiOnly) {
    const name = group + ':' + text;
    if (seen.has(name)) {
      const saved = seen.get(name);
      if (geminiOnly && saved.source !== 'Gemini') throw Error('Missing Gemini prompt ' + text);
      return saved;
    }
    let bytes, source;
    if (group !== 'lines') {
      const uri = group === 'words' ? word(text) : group === 'sounds' ? sounds[text] : group === 'letters' ? letters[text] : '';
      if (typeof uri === 'string' && /^data:audio\/[a-z0-9.+-]+;base64,/i.test(uri)) {
        bytes = convert(Buffer.from(uri.split(',')[1], 'base64'));
        source = group;
      }
      if (!bytes && group !== 'words') throw Error('Missing bank ' + name);
    }
    if (!bytes) {
      const id = key(text), wav = path.join(cache, 'aoede', id + '.wav');
      const ready = path.join(cache, 'aoede', id + '.mp3');
      const fast = path.join(cache, 'kokoro', id + '.mp3');
      if (fs.existsSync(wav)) {
        const raw = fs.readFileSync(wav);
        if (raw.length < 12000 || raw.toString('ascii', 0, 4) !== 'RIFF' ||
            raw.readUInt16LE(22) !== 1 || raw.readUInt32LE(24) !== 24000 || raw.readUInt16LE(34) !== 16) throw Error('Invalid WAV ' + id);
        bytes = convert(raw);
        source = 'Gemini';
      } else if (fs.existsSync(ready)) {
        bytes = fs.readFileSync(ready);
        source = 'Gemini';
      } else if (!geminiOnly && fs.existsSync(fast)) {
        bytes = fs.readFileSync(fast);
        source = 'Kokoro';
      } else throw Error('Missing ' + (geminiOnly ? 'Gemini ' : '') + id + ' for ' + name);
    }
    checkMp3(bytes, source, name);
    const result = { source, src: 'data:audio/mpeg;base64,' + bytes.toString('base64') };
    seen.set(name, result);
    return result;
  }
  return { clip, seen, prepareWords };
}

function picturePlan() {
  const rows = require('../packets_pathway_expanded_modes.js').PICTURE_SOUND_ITEMS;
  const parts = { lines: new Set(), words: new Set(), sounds: new Set() };
  // Sound boxes and pictures share the early reading recording bundle.
  for (const item of require('../packets_pathway_deep_banks.js').ELKONIN_SOUND_TAP_ITEMS) {
    parts.words.add(item.targetWord);
    for (const sound of item.modelSounds) parts.sounds.add(sound);
  }
  for (const item of rows) {
    const c = item.listening;
    for (const text of [item.prompt, item.guidedHint, item.microLesson.checkPrompt]) parts.lines.add(text);
    for (const word of [...item.choices, ...item.microLesson.checkChoices]) parts.words.add(word);
    for (const list of [c.model, c.example, c.check, c.transfer, ...Object.values(c.compare)]) {
      for (const [group, name] of list) parts[group].add(name);
    }
  }
  return parts;
}

function write(file, body, legacy, root = ROOT) {
  const target = path.join(root, file);
  const old = fs.existsSync(target) ? read(target) : '';
  if (old && !old.startsWith(HEADER) && !(legacy && old.startsWith(legacy))) throw Error('Unexpected existing file ' + file);
  if (Buffer.byteLength(body) > 25 * 1024 * 1024) throw Error('Site file limit exceeded by ' + file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  if (old !== body) fs.writeFileSync(target, body, { flag: old ? 'w' : 'wx' });
  return { file, bytes: Buffer.byteLength(body) };
}
function pictures(media, root) {
  const plan = picturePlan();
  const bank = { voice: MODEL, speaker: VOICE, lines: {}, words: {}, sounds: {} };
  for (const [group, names] of Object.entries(plan)) {
    for (const name of [...names].sort()) bank[group][name] = media.clip(group, name, group === 'lines').src;
  }
  return write('packets_pathway_picture_audio.js', HEADER + 'window.AlloPathwayPictureAudio = ' + JSON.stringify(bank) + ';\n',
    '// Generated from packets_pathway_expanded_modes.js by dev-tools/build_pathway_book_audio.py --pictures', root);
}

function checkPlan(step) {
  const { narration } = require('../packet_pathway_builder.js');
  const list = require('../packets_pathway_generators.js').getCapstonesForStep(step);
  const lines = new Map();
  for (const story of list) {
    for (const sentence of story.sentences) lines.set(sentence, { parts: [['lines', narration.line(sentence)]] });
    for (const q of story.questions) {
      lines.set(q.prompt, { parts: narration.question(q.prompt), required: true });
      for (const choice of q.choices || []) lines.set(choice, { parts: narration.label(choice) });
    }
  }
  return lines;
}
function checks(media, step, root) {
  const data = Object.create(null);
  for (const [line, description] of checkPlan(step)) {
    data[line] = description.parts.map(([group, text]) => media.clip(group, text, description.required && group === 'lines').src);
  }
  const body = HEADER + '(function (root) {\n  "use strict";\n  var bank = root.AlloPathwayCheckAudio || (root.AlloPathwayCheckAudio = {});\n  bank[' +
    step + '] = ' + JSON.stringify(data) + ';\n})(window);\n';
  return write(FOLDER + '/checks_' + pad(step) + '.js', body, '// Generated by dev-tools/build_pathway_book_audio.py --checks', root);
}

function catalog() {
  const builder = require('../packet_pathway_builder.js');
  const { narration: voice } = builder;
  const bank = require('../packets_pathway_bank.js');
  const deep = require('../packets_pathway_deep_banks.js');
  const engine = require('../packets_pathway_engine.js');
  const pu = require('../packets_pathway_powerup.js');
  const gen = require('../packets_pathway_generators.js');
  const expanded = require('../packets_pathway_expanded_modes.js');
  const grammar = require('../packets_grammar_bank.js');
  const comp = require('../packets_comp_passages.js');
  const morph = require('../packets_morphology_bank.js');
  const wordlist = require('../word_sounds_wordlist_en.js');
  const available = new Map(), prompts = new Set(), lesson = {}, extra = new Map();
  function record(dest, part, required) {
    const id = voice.id(part);
    if (!part[1]) throw Error('Empty reading part ' + id);
    if (part[0] === 'lines' && (required || /\?$/.test(part[1]))) prompts.add(id);
    dest.set(id, part);
    available.set(id, part);
  }
  function collect(target, item, choices = true) {
    if (!item || item.pictureChoices) return;
    // Playback always consults the matching lesson first. Keep a clip
    // in the support files only if at least one use needs it there.
    const dest = target === extra ? new Map() : target;
    const ml = item.microLesson;
    for (const raw of [item.prompt, ml && ml.checkPrompt]) {
      for (const part of voice.question(raw)) record(dest, part, true);
    }
    const example = voice.model(item);
    if (example) for (const part of voice.hearModel(example)) record(dest, part, true);
    for (const part of voice.clips(item, choices)) record(dest, part);
    for (const rung of item.chain || []) {
      const parts = voice.change(rung);
      if (!parts.length) throw Error('Word chain needs a spoken cue for ' + item.id);
      for (const part of parts) record(dest, part, true);
      for (const choice of rung.options) {
        for (const part of voice.correctChange(rung, choice)) record(dest, part, true);
      }
    }
    for (const card of item.sortCards || []) {
      for (const part of voice.label(card.word)) record(dest, part);
    }
    if (target === extra) {
      const base = lesson[item.step];
      for (const [id, part] of dest) if (!base || !base.has(id)) extra.set(id, part);
    }
  }
  // The base file for each step contains all of the speech for its offline
  // lesson, warm-up and starter. Practice variants use smaller on-demand files.
  for (let s = 1; s <= 16; ++s) {
    const dest = lesson[s] = new Map();
    if (s === 1) {
      const wall = require('../packets_pathway_soundwall.js');
      for (const c of wall.SOUND_CARDS) record(dest, ['sounds', c.phonemeKey]);
      const dictionary = require('../word_sounds_phonemes_en.js');
      for (const key of dictionary.labels) record(dest, ['sounds', key]);
      for (const letter of 'abcdefghijklmnopqrstuvwxyz') record(dest, ['letters', letter]);
    }
    if (s >= 11) {
      const tools = require('../packets_pathway_reading_tools.js');
      const tasks = [tools.writingTask(null, null, s), tools.writingTask(null, { step: s, form: 'A' }, s), { id: 'read_' }];
      for (const task of tasks) {
        for (const part of tools.writingCues(task, null, voice)) record(dest, part, true);
      }
    }
    const data = builder.buildPayload({ currentStep: s, radius: 0, schoolMode: true });
    for (const item of data.items.filter(it => it.step === s)) collect(dest, item);
    for (const item of data.warmUpCards[s]) collect(dest, item);
    const placement = s <= 10 ? bank.getPlacementItemsForStep(s) : pu.getPlacementItemsForStep(s);
    for (const item of placement) collect(dest, item);
    const evidence = engine.placementText({ startStep: 1, result: { recommendedStep: s } });
    if (evidence) for (const part of voice.evidence(evidence)) record(dest, part, true);
    const base = [...data.items, ...gen.getTactileItemsForStep(s), ...deep.getDeepItemsForStep(s, {})].filter(it => it.step === s);
    const pool = base.concat(bank.schoolAlternates(s, base));
    for (const item of pool) collect(extra, bank.preparePracticeItem(item));
    for (const skill of new Set(pool.map(it => it.skillCode))) {
      for (const item of bank.matchedReviews(s, skill, pool)) collect(extra, item);
    }
  }

  // Enumerate the original banks in small groups to avoid a random sample of
  // grammar or passage questions. Placement and student state are never used.
  for (let s = 7; s <= 10; ++s) {
    for (const unit of grammar.UNITS) {
      for (const it of deep.generateFromGrammarBank({ UNITS: [unit] }, s, { limit: 80 })) collect(extra, bank.preparePracticeItem(it));
    }
    for (const story of comp.PASSAGES) {
      const passages = Object.assign({}, comp, { PASSAGES: [story] });
      const target = story.zone === 'hilo' ? 8 : story.zone === 'ms' ? 9 : 10;
      if (target !== s) continue;
      for (const it of deep.generateFromCompBank(passages, s, { limit: 60 })) collect(extra, bank.preparePracticeItem(it));
    }
  }
  // Each morphology word may appear in either activity. Include both, with
  // the same partner used by the real generator on a different practice day.
  for (const [s, zone] of [[9, ''], [10, ''], [10, 'bridge'], [10, 'builder'], [10, 'advanced']]) {
    for (const item of gen.morphologyPracticeCatalog(morph, s, zone)) collect(extra, bank.preparePracticeItem(item));
  }
  // A hosted lesson can look up a word directly. A downloaded folder
  // cannot fetch its JSON index, so include every eligible word in the
  // on-demand speech files as well. The teacher's ZIP omits this pool.
  const buckets = expanded.classifyWordlistByStep(wordlist);
  for (let s = 3; s <= 8; s++) {
    for (const row of buckets[s]) {
      if (!lesson[s].has('words:' + row.word)) record(extra, ['words', row.word]);
    }
    const selected = expanded.generateFromWordlist(wordlist, s, { _cachedBuckets: buckets, seed: 'audio', limit: 1 });
    for (const item of selected) {
      // The same lesson has two paths. When the dictionary has multiple
      // readings the learner hears the whole word and the pattern cue.
      record(extra, ['lines', item.guidedHint], true);
      collect(extra, item, false);
      collect(extra, bank.preparePracticeItem(item), false);
    }
  }
  const pools = path.join(ROOT, 'packets_cat_pools');
  for (const name of fs.readdirSync(pools).filter(n => /^pool-\d+\.json$/.test(n))) {
    const pool = json(path.join(pools, name));
    for (let s = 3; s <= 10; ++s) {
      for (const item of gen.generateFromCatPool(pool, s, { seed: 'audio' })) collect(extra, bank.preparePracticeItem(item), false);
    }
  }
  return { lesson, extra, available, prompts };
}

function practiceFiles() {
  const plan = catalog();
  const { narration } = require('../packet_pathway_builder.js');
  const files = new Map();
  for (const [step, lines] of Object.entries(plan.lesson)) files.set('lesson_' + pad(step), lines);
  const support = new Map();
  for (const [id, part] of plan.extra) {
    const file = 'support_' + String(narration.bucket(id)).padStart(3, '0');
    if (!support.has(file)) support.set(file, new Map());
    support.get(file).set(id, part);
  }
  for (let n = 1; n <= 128; ++n) {
    const name = 'support_' + String(n).padStart(3, '0');
    files.set(name, support.get(name) || new Map());
  }
  return { files, prompts: plan.prompts };
}
function practice(media, name, plan, root) {
  const data = Object.create(null);
  const lines = plan.files.get(name);
  if (!lines) throw Error('Unknown lesson ' + name);
  const counts = {};
  for (const id of [...lines.keys()].sort()) {
    const [type, value] = lines.get(id);
    const clip = media.clip(type, value, plan.prompts.has(id));
    data[id] = clip.src;
    counts[clip.source] = (counts[clip.source] || 0) + 1;
  }
  const code = HEADER + '(function (root) {\n  "use strict";\n  var bank = root.AlloPathwayPracticeAudio || (root.AlloPathwayPracticeAudio = {});\n  bank.' +
    name + ' = ' + JSON.stringify(data) + ';\n})(window);\n';
  return { ...write(FOLDER + '/' + name + '.js', code, null, root), counts };
}
// Some districts distribute just a few of the recorded lessons. Declare the
// files that actually travel together. No folder scan or fetch on a student
// device, and no publication of unrelated cache files.
function recordingIndex(groups, root = ROOT) {
  const builder = require('../packet_pathway_builder.js');
  const files = new Set();
  for (const name of groups) {
    const match = /^(lesson_\d{2}|support_\d{3})$/.exec(name);
    if (!match) throw Error('Unexpected recording group ' + name);
    const n = Number(name.split('_')[1]);
    const lesson = name.startsWith('lesson_');
    if (n < 1 || n > (lesson ? 16 : 128)) throw Error('Recording outside curriculum ' + name);
    const file = FOLDER + '/' + name + '.js';
    files.add(file);
    if (lesson) {
      const m = builder.stepMedia(n);
      for (const extra of [m.checkFile, m.bookFile, m.pictureFile]) if (extra) files.add(extra);
    }
  }
  for (const file of files) {
    const target = path.join(root, file);
    if (!fs.existsSync(target) || !fs.statSync(target).size) throw Error('Missing recording ' + file);
  }
  const code = HEADER + '(function (root) {\n  "use strict";\n  var files = Object.freeze(' +
    JSON.stringify([...files].sort(), null, 2) + ');\n' +
    '  if (root) root.AlloPathwayRecordings = files;\n' +
    '  if (typeof module === "object" && module.exports) module.exports = files;\n' +
    '})(typeof window === "object" ? window : null);\n';
  return write('packets_pathway_recordings.js', code, null, root);
}

function listing(type) {
  const rows = new Map();
  const add = (part, primary) => {
    const [group, text] = part;
    if (!['words', 'lines'].includes(group)) return;
    const id = key(text);
    if (!rows.has(id) || primary) rows.set(id, { key: id, group, text, question: !!primary });
  };
  if (type === 'pictures') {
    for (const line of picturePlan().lines) add(['lines', line], true);
  } else if (type === 'checks') {
    for (let s = 1; s <= 16; ++s) for (const entry of checkPlan(s).values()) {
      for (const part of entry.parts) add(part, entry.required);
    }
  } else if (type === 'practice') {
    const plan = catalog();
    for (const [id, part] of plan.available) add(part, plan.prompts.has(id));
  } else throw Error('Expected pictures, checks or practice.');
  return [...rows.values()];
}
function main(args) {
  if (args[0] === '--list') {
    process.stdout.write(JSON.stringify(listing(args[1]), null, 2) + '\n');
    return;
  }
  if (args[0] !== '--build' || !['pictures', 'checks', 'practice'].includes(args[1]) || args[2] !== '--cache' || !args[3]) {
    throw Error('List with --list pictures|checks|practice or supply --build pictures|checks|practice --cache <directory>.');
  }
  const cache = path.resolve(args[3]);
  if (!fs.statSync(cache).isDirectory()) throw Error('Provide a directory of previously prepared audio.');
  const media = createMedia(cache);
  if (args[1] === 'pictures') console.log(pictures(media));
  if (args[1] === 'checks') {
    for (let step = 1; step <= 16; step++) console.log(checks(media, step));
  }
  if (args[1] === 'practice') {
    const plan = practiceFiles();
    media.prepareWords(plan.files.values());
    for (const name of plan.files.keys()) {
      console.log(practice(media, name, plan));
      media.seen.clear();
    }
    console.log(recordingIndex(plan.files.keys()));
  }
}

module.exports = { recordingIndex, checkMp3, createMedia, pictures, picturePlan, checkPlan, checks, catalog, key, practiceFiles, practice, listing };
if (require.main === module) main(process.argv.slice(2));
