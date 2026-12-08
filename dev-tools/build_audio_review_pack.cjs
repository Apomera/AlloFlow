#!/usr/bin/env node
'use strict';
/**
 * Builds a single local JSON review pack containing all ~570 core non-word audio clips
 * (nonwords, syllables, phonemes, letters, isolation, instructions, teach) for fast
 * keyboard-driven ear-checking and selective Aoede re-recording in Gemini Canvas
 * (dev-tools/AlloFlowAudioReviewerApp.jsx).
 *
 * Output defaults to .tmp/alloflow_core_audio_review_pack.json (never published to Pages).
 *
 * Usage:
 *   node dev-tools/build_audio_review_pack.cjs
 *   node dev-tools/build_audio_review_pack.cjs --only=nonwords,syllables
 *   node dev-tools/build_audio_review_pack.cjs --out=.tmp/custom_review_pack.json
 */

const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const DEFAULT_OUT = path.join(ROOT, '.tmp', 'alloflow_core_audio_review_pack.json');

const NONWORD_HINTS = {
  a: { ipa: '/zæv/', hint: 'one syllable: z + short a as in cat + v; rhymes with have' },
  e: { ipa: '/mɛp/', hint: 'one syllable: m + short e as in bed + p; rhymes with step' },
  i: { ipa: '/mɪp/', hint: 'one syllable: m + short i as in sit + p; rhymes with sip' },
  o: { ipa: '/vɑb/', hint: 'one syllable: v + short o as in hot + b; rhymes with bob' },
  u: { ipa: '/mʌb/', hint: 'one syllable: m + short u as in cup + b; rhymes with cub' },
  ay: { ipa: '/zeɪp/', hint: 'one syllable: z + long a as in cake + p; rhymes with tape' },
  ee: { ipa: '/fiːp/', hint: 'one syllable: f + long e as in tree + p; rhymes with keep' },
  ie: { ipa: '/faɪm/', hint: 'one syllable: f + long i as in kite + m; rhymes with time' },
  oa: { ipa: '/voʊb/', hint: 'one syllable: v + long o as in boat + b; rhymes with robe' },
  oo: { ipa: '/zuːd/', hint: 'one syllable: z + long oo as in moon + d; rhymes with food' },
  oo_short: { ipa: '/vʊl/', hint: 'one syllable: v + short oo as in book and full + l; MUST rhyme with full and bull, NOT dull' },
  oy: { ipa: '/zɔɪb/', hint: 'one syllable: z + oy as in boy + b' },
  ow: { ipa: '/maʊp/', hint: 'one syllable: m + ow as in cow + p; vowel like out and mouth, NOT mope' },
  aw: { ipa: '/mɔːp/', hint: 'one syllable: m + aw as in saw + p; rhymes with yawp' },
  ar: { ipa: '/zɑːrb/', hint: 'one syllable: z + ar as in car + b; rhymes with barb' },
  or: { ipa: '/vɔːrp/', hint: 'one syllable: v + or as in corn + p; rhymes with warp' },
  er: { ipa: '/mɜːrb/', hint: 'one syllable: m + er as in her + b; rhymes with curb' },
  ir: { ipa: '/zɜːrb/', hint: 'one syllable: z + ir as in bird + b; rhymes with curb' },
  ur: { ipa: '/vɜːrp/', hint: 'one syllable: v + ur as in turn + p; rhymes with burp and slurp' },
  air: { ipa: '/mɛərb/', hint: 'one syllable: m + air as in chair + b; like mare with b at the end' },
  ear: { ipa: '/mɪərp/', hint: 'one syllable: m + ear as in hear + p; like mere with p at the end' },
  schwa: { ipa: '/ˈmɛbə/', hint: 'two syllables MEH-buh: stressed short e in MEH, unstressed schwa uh at the end like sofa' },
  b: { ipa: '/bɛp/', hint: 'one syllable: b as in ball + short e + p; rhymes with step' },
  ch: { ipa: '/tʃɪb/', hint: 'one syllable: ch as in chip + short i + b; rhymes with rib' },
  d: { ipa: '/dɛp/', hint: 'one syllable: d as in dog + short e + p; rhymes with step' },
  dh: { ipa: '/ðɛb/', hint: 'one syllable: VOICED buzzing th as in this and that + short e + b; like them ending in b' },
  f: { ipa: '/fɛp/', hint: 'one syllable: f as in fish + short e + p; rhymes with step' },
  g: { ipa: '/ɡɛp/', hint: 'one syllable: HARD g as in gum and go + short e + p; rhymes with step, NOT jep' },
  h: { ipa: '/hɪf/', hint: 'one syllable: h as in hat + short i + f; rhymes with whiff' },
  j: { ipa: '/dʒɛp/', hint: 'one syllable: j as in jam + short e + p; rhymes with step' },
  k: { ipa: '/kɪv/', hint: 'one syllable: k as in kite + short i + v; rhymes with give' },
  l: { ipa: '/lɛp/', hint: 'one syllable: l as in leg + short e + p; rhymes with step' },
  m: { ipa: '/mɛf/', hint: 'one syllable: m as in map + short e + f; rhymes with deaf' },
  n: { ipa: '/nɪv/', hint: 'one syllable: n as in net + short i + v; rhymes with give' },
  ng: { ipa: '/vʌŋ/', hint: 'one syllable: v + short u + ng as in ring; rhymes with sung and hung' },
  p: { ipa: '/pɪv/', hint: 'one syllable: p as in pig + short i + v; rhymes with give' },
  r: { ipa: '/rʌv/', hint: 'one syllable: r as in red + short u + v; rhymes with dove and love' },
  s: { ipa: '/sɛb/', hint: 'one syllable: s as in sun + short e + b; rhymes with web' },
  sh: { ipa: '/ʃɪb/', hint: 'one syllable: sh as in ship + short i + b; rhymes with rib' },
  t: { ipa: '/tɪv/', hint: 'one syllable: t as in top + short i + v; rhymes with give' },
  th: { ipa: '/θɪb/', hint: 'one syllable: VOICELESS quiet th as in thumb and thin + short i + b; rhymes with rib' },
  v: { ipa: '/vɛp/', hint: 'one syllable: v as in van + short e + p; rhymes with step' },
  w: { ipa: '/wɛp/', hint: 'one syllable: w as in web + short e + p; rhymes with step' },
  y: { ipa: '/jɪv/', hint: 'one syllable: y as in yes + short i + v; rhymes with give' },
  z: { ipa: '/zɪv/', hint: 'one syllable: z as in zoo + short i + v; rhymes with give' },
  zh: { ipa: '/ˈmɛʒə/', hint: 'two syllables MEH-zhuh with voiced zh as in measure and treasure; rhymes with measure' },
};

function readJson(rel) {
  const full = path.join(ROOT, rel);
  if (!fs.existsSync(full)) return null;
  let txt = fs.readFileSync(full, 'utf8');
  if (txt.charCodeAt(0) === 0xFEFF) txt = txt.slice(1);
  return JSON.parse(txt);
}

function loadSyllableHints() {
  const map = Object.create(null);
  const p = path.join(ROOT, 'Phoneme app.txt');
  if (!fs.existsSync(p)) return map;
  const src = fs.readFileSync(p, 'utf8');
  const m = src.match(/const ALLOFLOW_SYLLABLE_CLIPS_PRESET = \[[\s\S]*?\];/);
  if (!m) return map;
  try {
    const arr = JSON.parse(m[0].replace(/^const ALLOFLOW_SYLLABLE_CLIPS_PRESET = /, '').replace(/;$/, ''));
    for (const row of arr) {
      const k = String(row.key || '').replace(/^syl:/, '');
      if (!k) continue;
      map[k] = {
        say: row.say || k,
        hint: [row.example ? `as heard in "${row.example}" (${row.part || 'syllable'})` : '', row.hint || ''].filter(Boolean).join('; '),
      };
    }
  } catch (_) {}
  return map;
}

function parseArgs(argv) {
  const opts = { only: null, out: DEFAULT_OUT };
  for (const arg of argv) {
    if (arg.startsWith('--only=')) {
      opts.only = new Set(arg.slice(7).split(',').map((s) => s.trim().toLowerCase()).filter(Boolean));
    } else if (arg.startsWith('--out=')) {
      opts.out = path.resolve(ROOT, arg.slice(6));
    }
  }
  return opts;
}

function buildPack(opts = {}) {
  const allow = opts.only || null;
  const want = (bank) => !allow || allow.has(bank);
  const ladder = require(path.join(ROOT, 'word_sounds_take_home/help_ladder.js'));
  const items = [];

  // 1. Transfer Nonwords (missing/excluded first so they show at the very top!)
  if (want('nonwords')) {
    const nwBank = readJson('audio_bank_nonwords.json') || { clips: {}, _meta: {} };
    const nwClips = nwBank.clips || {};
    const rows = Object.entries(ladder.TRANSFER_NONWORDS || {});
    const missingFirst = rows.slice().sort((a, b) => {
      const am = nwClips[a[1].word] ? 1 : 0;
      const bm = nwClips[b[1].word] ? 1 : 0;
      return am - bm || a[0].localeCompare(b[0]);
    });
    for (const [sound, row] of missingFirst) {
      const word = row.word;
      const uri = nwClips[word] || '';
      const h = NONWORD_HINTS[sound] || { ipa: '', hint: `made-up word with /${sound}/` };
      items.push({
        id: `nonwords:${word}`,
        bank: 'nonwords',
        key: word,
        sound,
        label: `/${sound}/ — ${word}`,
        text: word,
        ipa: h.ipa,
        hint: h.hint,
        promptKind: 'nonword',
        needsRedo: !uri,
        audioUri: uri,
      });
    }
  }

  // 2. Syllables (256 clips)
  if (want('syllables')) {
    const sylBank = readJson('audio_bank_syllables.json') || { clips: {} };
    const sylHints = loadSyllableHints();
    for (const key of Object.keys(sylBank.clips || {}).sort()) {
      const sh = sylHints[key] || { say: key, hint: 'single spoken syllable; do not spell letters' };
      items.push({
        id: `syllables:${key}`,
        bank: 'syllables',
        key,
        label: key,
        text: sh.say || key,
        ipa: '',
        hint: sh.hint || 'single spoken syllable',
        promptKind: 'syllable',
        needsRedo: false,
        audioUri: sylBank.clips[key] || '',
      });
    }
  }

  // 3. Phonemes (52 clips)
  if (want('phonemes')) {
    const phBank = readJson('audio_bank/phonemes.json') || {};
    for (const key of Object.keys(phBank).sort()) {
      if (key.startsWith('_') || typeof phBank[key] !== 'string') continue;
      items.push({
        id: `phonemes:${key}`,
        bank: 'phonemes',
        key,
        label: `/${key}/`,
        text: key,
        ipa: '',
        hint: `isolated pure English phoneme /${key}/ without adding an extra "uh" vowel`,
        promptKind: 'phoneme',
        needsRedo: false,
        audioUri: phBank[key],
      });
    }
  }

  // 4. Letters (26 clips)
  if (want('letters')) {
    const ltBank = readJson('audio_bank/letters.json') || {};
    for (const key of Object.keys(ltBank).sort()) {
      if (key.startsWith('_') || typeof ltBank[key] !== 'string') continue;
      items.push({
        id: `letters:${key}`,
        bank: 'letters',
        key,
        label: `Letter ${key.toUpperCase()}`,
        text: key.toUpperCase(),
        ipa: '',
        hint: `spoken English letter name "${key.toUpperCase()}" clearly once`,
        promptKind: 'phrase',
        needsRedo: false,
        audioUri: ltBank[key],
      });
    }
  }

  // 5. Isolation prompts (14 clips)
  if (want('isolation')) {
    const isoBank = readJson('audio_bank/isolation.json') || {};
    for (const key of Object.keys(isoBank).sort()) {
      if (key.startsWith('_') || typeof isoBank[key] !== 'string') continue;
      items.push({
        id: `isolation:${key}`,
        bank: 'isolation',
        key,
        label: `isolation:${key}`,
        text: `What is the ${key} sound in the word?`,
        ipa: '',
        hint: 'clear elementary teacher question prompt',
        promptKind: 'phrase',
        needsRedo: false,
        audioUri: isoBank[key],
      });
    }
  }

  // 6. Instructions (80 clips)
  if (want('instructions')) {
    const instBank = readJson('audio_bank/instructions.json') || {};
    for (const key of Object.keys(instBank).sort()) {
      if (key.startsWith('_') || typeof instBank[key] !== 'string') continue;
      items.push({
        id: `instructions:${key}`,
        bank: 'instructions',
        key,
        label: key,
        text: key.replace(/^inst_/, '').replace(/_/g, ' '),
        ipa: '',
        hint: 'edit spoken text if needed before re-recording; warm elementary teacher voice',
        promptKind: 'phrase',
        needsRedo: false,
        audioUri: instBank[key],
      });
    }
  }

  // 7. Teach lines (96 clips)
  if (want('teach')) {
    const teachBank = readJson('audio_bank_teach.json') || { clips: {} };
    for (const key of Object.keys(teachBank.clips || {})) {
      items.push({
        id: `teach:${key}`,
        bank: 'teach',
        key,
        label: key,
        text: key,
        ipa: '',
        hint: 'warm, clear elementary reading teacher voice',
        promptKind: 'phrase',
        needsRedo: false,
        audioUri: teachBank.clips[key],
      });
    }
  }

  const counts = {};
  for (const it of items) counts[it.bank] = (counts[it.bank] || 0) + 1;
  return {
    kind: 'alloflow-audio-review-pack',
    version: 1,
    voice: 'Aoede',
    generatedAt: new Date().toISOString(),
    totalClips: items.length,
    counts,
    items,
  };
}

if (require.main === module) {
  const opts = parseArgs(process.argv.slice(2));
  const pack = buildPack(opts);
  fs.mkdirSync(path.dirname(opts.out), { recursive: true });
  fs.writeFileSync(opts.out, JSON.stringify(pack));
  const mb = (fs.statSync(opts.out).size / (1024 * 1024)).toFixed(2);
  console.log(`[review-pack] Wrote ${opts.out} (${pack.totalClips} clips, ${mb} MB)`);
  console.log('[review-pack] Counts:', JSON.stringify(pack.counts));
}

module.exports = { buildPack };
