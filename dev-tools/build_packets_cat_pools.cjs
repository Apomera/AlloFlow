#!/usr/bin/env node
'use strict';

// Generates 10 disjoint mixed-tier CAT (Adaptive Word Reading Check) audio pools
// in packets_cat_pools/ from the full 32,204-word word_audio_shards/ bank.
//
// Each pool holds 96 recorded words (12 per tier x 8 decoding tiers) with 3
// same-tier orthographic/phonological neighbor distractors and embedded audio.
// A student session loads ONE static mixed-tier pool (~1 MB) BEFORE Start,
// then runs with zero network requests during the check (supporting FERPA
// privacy review with zero district IT setup).
//
// 2026-11-29: the recordings are stored in the pools as MP3 (one channel, 24 kHz, 48 kbps: the Word Sounds
// recipe), made from the bank's WebM/Opus clips with ffmpeg. WebM does not play on iPad or older Safari, and a
// check whose word does not play measures nothing. A build needs ffmpeg on the PATH (or FFMPEG=<path>).
// --check does NOT need ffmpeg: it takes the MP3 from the pool files already here and fails if a pool's
// audioSourceSha256 (the digest of the WebM clips it was made from) no longer matches the bank.
// A build reuses a pool's MP3 when that pool's audioSourceSha256 still matches the bank (same words, same
// clips), so changing difficulty or wrong answers does not re-encode anything; only a pool whose clips
// changed goes through ffmpeg. --reencode converts every clip again.
//
// Each word's b is a research-based starting value (see startingB), not a calibrated one.
//
// Usage:
//   node dev-tools/build_packets_cat_pools.cjs
//   node dev-tools/build_packets_cat_pools.cjs --reencode
//   node dev-tools/build_packets_cat_pools.cjs --check
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const childProcess = require('node:child_process');
const os = require('node:os');

const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'packets_cat_pools');
const SHARD_DIR = path.join(ROOT, 'word_audio_shards');
const NUM_POOLS = 10;
const WORDS_PER_TIER = 12;

const TIERS = [
  {
    tier: 1,
    id: 'cvc',
    name: 'Short vowel CVC words',
    shortName: 'Short CVC',
    b: -2.2,
    activities: ['blending', 'segmentation', 'mapping'],
    activityNames: ['Sound Blending', 'Sound Breaking', 'Word Mapping'],
    description: 'Three-sound short-vowel words with one letter per sound (for example: cat, sun, hop).',
  },
  {
    tier: 2,
    id: 'digraphs',
    name: 'Consonant digraphs and doubled endings',
    shortName: 'Digraphs',
    b: -1.5,
    activities: ['mapping', 'blending', 'isolation'],
    activityNames: ['Word Mapping', 'Sound Blending', 'First & Last Sounds'],
    description: 'Short-vowel words with consonant digraphs (sh, ch, th, wh, ck, ng) or doubled endings (ff, ll, ss).',
  },
  {
    tier: 3,
    id: 'blends',
    name: 'Consonant blends (short vowels)',
    shortName: 'Blends',
    b: -0.9,
    activities: ['blending', 'segmentation', 'mapping'],
    activityNames: ['Sound Blending', 'Sound Breaking', 'Word Mapping'],
    description: 'One-syllable short-vowel words with beginning or ending consonant blends (for example: frog, plant, lamp).',
  },
  {
    tier: 4,
    id: 'silent_e',
    name: 'Silent-e long vowels',
    shortName: 'Silent-e',
    b: -0.3,
    activities: ['mapping', 'orthography', 'substitution'],
    activityNames: ['Word Mapping', 'Sight & Spell', 'Sound Swap'],
    description: 'One-syllable words where a final silent e signals a long vowel sound (for example: make, home, kite).',
  },
  {
    tier: 5,
    id: 'vowel_teams_r',
    name: 'Vowel teams and r-controlled vowels',
    shortName: 'Vowel teams & r',
    b: 0.3,
    activities: ['mapping', 'orthography', 'blending'],
    activityNames: ['Word Mapping', 'Sight & Spell', 'Sound Blending'],
    description: 'One-syllable words with common vowel teams (ai, ay, ee, ea, oa, oo) or r-controlled vowels (ar, or, er, ir, ur).',
  },
  {
    tier: 6,
    id: 'complex_spellings',
    name: 'Diphthongs, soft c/g, and complex spellings',
    shortName: 'Complex patterns',
    b: 0.9,
    activities: ['orthography', 'mapping', 'substitution'],
    activityNames: ['Sight & Spell', 'Word Mapping', 'Sound Swap'],
    description: 'One-syllable words with diphthongs (ou, ow, oi, oy, aw, au), igh, -dge, -tch, silent letters (kn, wr), or soft c/g.',
  },
  {
    tier: 7,
    id: 'two_syllable',
    name: 'Two-syllable words and consonant-le',
    shortName: 'Two syllables',
    b: 1.5,
    activities: ['syllables', 'mapping', 'orthography'],
    activityNames: ['Syllable Split', 'Word Mapping', 'Sight & Spell'],
    description: 'Two-syllable words combining closed, open, vowel-team, or consonant-le syllables (for example: sunset, rabbit, candle).',
  },
  {
    tier: 8,
    id: 'multisyllable',
    name: 'Multisyllabic words and affixes',
    shortName: '3+ syllables',
    b: 2.2,
    activities: ['syllables', 'orthography', 'mapping'],
    activityNames: ['Syllable Split', 'Sight & Spell', 'Word Mapping'],
    description: 'Longer three- and four-syllable words with common prefixes and suffixes (for example: adventure, invention, important).',
  },
];

const SHORT_VOWELS = new Set(['a', 'e', 'i', 'o', 'u']);
const LONG_VOWELS = new Set(['ay', 'ee', 'ie', 'oa', 'oo']);
const R_VOWELS = new Set(['ar', 'or', 'er', 'ir', 'ur', 'air', 'ear']);
const DIPHTHONG_VOWELS = new Set(['oy', 'ow', 'aw', 'oo_short']);
const ALL_VOWELS = new Set([...SHORT_VOWELS, ...LONG_VOWELS, ...R_VOWELS, ...DIPHTHONG_VOWELS, 'schwa']);

// Irregular sight words & abbreviations excluded from regular decoding tiers 1-6.
const EXCLUDE_WORDS = new Set([
  'con', 'com', 'non', 'per', 'pro', 'sub', 'pre', 'mid', 'min', 'max', 'sec', 'avg', 'est', 'etc', 'hong', 'ling',
  'one', 'two', 'was', 'what', 'from', 'want', 'wash', 'watch', 'word', 'work', 'world', 'worm', 'worth', 'worst',
  'friend', 'said', 'says', 'been', 'does', 'done', 'some', 'come', 'none', 'love', 'dove', 'give', 'live', 'have',
  'move', 'prove', 'lose', 'whose', 'who', 'whom', 'school', 'head', 'dead', 'bread', 'great', 'break', 'steak',
  'bear', 'wear', 'pear', 'heart', 'heard', 'earth', 'learn', 'early', 'earn', 'search', 'pearl', 'put', 'pull',
  'full', 'bull', 'push', 'bush', 'sure', 'sugar', 'busy', 'bury', 'many', 'any', 'very', 'only', 'both', 'most',
  'post', 'son', 'ton', 'won', 'front', 'month', 'glove', 'shove', 'blood', 'flood', 'door', 'floor', 'poor',
  'four', 'pour', 'your', 'hour', 'tour', 'soul', 'know', 'knew', 'own', 'they', 'their', 'there', 'where', 'were',
  'here', 'are', 'eye', 'buy', 'guy', 'brought', 'bought', 'thought', 'through', 'though', 'caught', 'taught',
  'laugh', 'cough', 'rough', 'tough', 'enough', 'calm', 'palm', 'half', 'calf', 'walk', 'talk', 'chalk',
]);

// Wrong answers set by hand. "just" (pool 1) was changed in the pool file on 2026-11-28 (a6b4332d64): its three
// rhymes (bust, dust, gust) became words that start the same way. Kept here so a rebuild does not undo it.
// (The 2026-11-29 cloud bundle carried the same fix as CHOICE_OVERRIDES; this one table now holds it.)
const DISTRACTOR_OVERRIDES = Object.freeze({ just: Object.freeze(['jug', 'jut', 'jump']) });

function sha256(str) {
  return crypto.createHash('sha256').update(str, 'utf8').digest('hex');
}

const MP3_ARGS = ['-vn', '-ac', '1', '-ar', '24000', '-c:a', 'libmp3lame', '-b:a', '48k', '-map_metadata', '-1',
  '-write_xing', '0', '-id3v2_version', '0', '-fflags', '+bitexact', '-flags:a', '+bitexact', '-f', 'mp3'];

// One WebM/Opus data: address as an MP3 data: address, through ffmpeg (a build only).
function webmUriToMp3Uri(uri, word, workDir) {
  const m = /^data:audio\/[a-z0-9.+-]+(?:;[^,]*)?;base64,(.*)$/i.exec(uri);
  if (!m) throw new Error('Not a base64 audio address: ' + word);
  const inFile = path.join(workDir, 'in.webm');
  const outFile = path.join(workDir, 'out.mp3');
  fs.writeFileSync(inFile, Buffer.from(m[1], 'base64'));
  const bin = process.env.FFMPEG || 'ffmpeg';
  const run = childProcess.spawnSync(bin, ['-y', '-loglevel', 'error', '-i', inFile].concat(MP3_ARGS, [outFile]), { encoding: 'utf8' });
  if (run.error) throw new Error('ffmpeg is needed to build the pools (set FFMPEG=<path> if it is not on the PATH): ' + run.error.message);
  if (run.status !== 0) throw new Error('ffmpeg could not convert "' + word + '": ' + String(run.stderr || '').trim());
  const out = fs.readFileSync(outFile);
  if (out.length < 400) throw new Error('ffmpeg made an empty recording for "' + word + '"');
  return 'data:audio/mpeg;base64,' + out.toString('base64');
}

// The MP3 already in the pool files, by word, with each pool's recorded source digest (for --check).
function existingPoolAudio() {
  const byWord = Object.create(null), sourceOf = Object.create(null);
  for (let p = 1; p <= NUM_POOLS; p++) {
    const id = 'pool-' + String(p).padStart(2, '0');
    const full = path.join(OUT_DIR, id + '.json');
    if (!fs.existsSync(full)) continue;
    const pool = JSON.parse(fs.readFileSync(full, 'utf8'));
    sourceOf[id] = pool.audioSourceSha256 || '';
    for (const it of pool.items || []) if (it && it.word && it.audio) byWord[it.word] = it.audio;
  }
  return { byWord, sourceOf };
}

function loadCoreAndWordlist() {
  const dictionary = require(path.join(ROOT, 'word_sounds_phonemes_en.js'));
  const wordlist = require(path.join(ROOT, 'word_sounds_wordlist_en.js'));
  return { dictionary, wordlist };
}

function soundKeyOf(tokens) {
  if (!Array.isArray(tokens) || !tokens.length) return '';
  return tokens.join('-');
}

function singleVowelMatchesShort(word, vowelTok) {
  const letters = word.match(/[aeiou]/g) || [];
  return letters.length === 1 && letters[0] === vowelTok;
}

function classifyTier(row, tokens) {
  const w = row.word;
  if (!/^[a-z]{3,13}$/.test(w)) return 0;
  if (EXCLUDE_WORDS.has(w)) return 0;
  if (!Array.isArray(tokens) || tokens.length < 3) return 0;

  // Tier 8: 3+ syllables (7..13 letters, base/root forms without simple -s plural)
  if (row.syllables >= 3) {
    if (w.length >= 7 && w.length <= 13 && !/[^s]s$/.test(w)) return 8;
    return 0;
  }

  // Tier 7: 2 syllables (5..9 letters, base/root forms)
  if (row.syllables === 2) {
    if (w.length >= 5 && w.length <= 9 && !/(?:ed|ing|es|s)$/.test(w)) return 7;
    return 0;
  }

  // Single-syllable words (Tiers 1..6)
  if (row.syllables !== 1) return 0;
  const vowels = tokens.filter((p) => ALL_VOWELS.has(p));
  if (vowels.length !== 1) return 0;
  const v = vowels[0];
  const shortOnly = SHORT_VOWELS.has(v);

  // Tier 6: Complex spellings (diphthongs, igh, dge, tch, kn, wr, soft c/g, au/aw, oi/oy, ou/ow)
  if (
    !/(?:ould|ed)$/.test(w)
    && !/[^s]s$/.test(w)
    && (
      /(?:igh|dge|tch|ph|mb$|^kn|^wr|^gn|oi|oy|aw|au|ou|ce$|ge$)/.test(w)
      || DIPHTHONG_VOWELS.has(v)
      || (/[cg][eiy]/.test(w) && (tokens.includes('s') || tokens.includes('j')))
    )
  ) {
    if (w.length >= 4 && w.length <= 7) return 6;
    return 0;
  }

  // Tier 5: Regular vowel teams (long vowel sound) & r-controlled vowels (no plurals or Greek ch->k)
  const hasRControlled = R_VOWELS.has(v);
  const hasVowelTeam = LONG_VOWELS.has(v) && (/(?:ai|ay|ee|ea|oa|oo|ie|ue|ui)/.test(w) || (v === 'oa' && /ow$/.test(w)));
  if ((hasRControlled || hasVowelTeam) && !/(?:ed|[^s]s)$/.test(w) && !(w.includes('ch') && tokens.includes('k'))) {
    if (w.length >= 3 && w.length <= 6 && !/e$/.test(w)) return 5;
    return 0;
  }

  // Tier 4: Silent-e long vowels (CVCe / CCVCe)
  if (/[aeiou][bcdfghjklmnpqrstvwxz]e$/.test(w) && LONG_VOWELS.has(v) && !/(?:ce|ge|se|ve)$/.test(w)) {
    if (w.length >= 4 && w.length <= 6) return 4;
    return 0;
  }

  if (!shortOnly || !singleVowelMatchesShort(w, v)) return 0;

  // Tier 1: Pure 3-letter, 3-sound regular short-vowel CVC (high familiarity, no s->/z/, no x/q/w/y)
  if (w.length === 3 && row.sounds === 3 && row.shape === 'CVC' && row.books >= 20 && row.zipf >= 3.5 && !/[xqwy]/.test(w) && !(w.endsWith('s') && tokens[tokens.length - 1] === 'z')) {
    return 1;
  }

  // Tier 2: Consonant digraphs (sh, ch, th, wh, ck, ng) or doubled endings (ff, ll, ss, zz) with regular short vowel
  const hasDigraphOrDouble = /(?:sh|ch|th|wh|ck|ng|ff$|ll$|ss$|zz$)/.test(w);
  if (hasDigraphOrDouble && row.sounds <= 4 && w.length >= 4 && w.length <= 5 && row.shape === 'CVC') {
    return 2;
  }

  // Tier 3: Consonant blends (CCVC, CVCC, CCVCC) with regular short vowel
  if (/^(?:CCVC|CVCC|CCVCC)$/.test(row.shape) && row.sounds >= 4 && row.sounds <= 5 && w.length >= 4 && w.length <= 6 && !/(?:ed|s)$/.test(w)) {
    return 3;
  }

  return 0;
}

function isMorphologicalVariant(a, b) {
  if (a === b) return true;
  const shortW = a.length <= b.length ? a : b;
  const longW = a.length <= b.length ? b : a;
  if (longW.startsWith(shortW) && longW.length - shortW.length <= 3) {
    const tail = longW.slice(shortW.length);
    if (/^(?:s|es|ed|d|ing|er|ers|ly|y|al)$/.test(tail)) return true;
  }
  return false;
}

// Compute orthographic + phonological neighbor closeness for picking plausible same-tier distractors.
function neighborScore(a, b) {
  if (a.word === b.word || a.soundKey === b.soundKey || isMorphologicalVariant(a.word, b.word)) return -999;
  let score = 0;
  const lenDiff = Math.abs(a.word.length - b.word.length);
  score -= lenDiff * 3;
  if (a.word[0] === b.word[0]) score += 4;
  if (a.word.slice(-1) === b.word.slice(-1)) score += 3;
  if (a.word.slice(-2) === b.word.slice(-2)) score += 4;
  if (a.word.slice(0, 2) === b.word.slice(0, 2)) score += 4;
  let samePos = 0;
  const minLen = Math.min(a.word.length, b.word.length);
  for (let i = 0; i < minLen; i++) {
    if (a.word[i] === b.word[i]) samePos++;
  }
  score += samePos * 2;
  if (a.word.startsWith(b.word) || b.word.startsWith(a.word)) score -= 12;
  return score;
}

function pickDistractors(item, tierCandidates) {
  const scored = tierCandidates
    .filter((c) => c.word !== item.word && c.soundKey !== item.soundKey && !isMorphologicalVariant(item.word, c.word))
    .map((c) => ({ c, s: neighborScore(item, c) }))
    .filter((x) => x.s > -500)
    .sort((x, y) => (y.s - x.s) || (x.c.word < y.c.word ? -1 : 1));

  const picked = [];
  const usedSounds = new Set([item.soundKey]);
  for (const row of scored) {
    if (picked.length >= 3) break;
    if (usedSounds.has(row.c.soundKey)) continue;
    usedSounds.add(row.c.soundKey);
    picked.push(row.c.word);
  }
  return picked;
}

// Starting item difficulty (b, in logits) from research, to be replaced by calibrated values once real
// responses exist. b = tier value + a frequency step + a pattern step, centered so each tier's average stays
// at its tier value (so the estimated tier and the suggested next step are not moved by the spread).
// - Frequency: -0.3 logits per SD of CYP-LEX (ages 7-9) Zipf above the tier's own mean, capped at +/-0.3.
//   Item-level studies of children's word reading report about 0.6 logits per SD (Kellenberger et al., 2024,
//   JECP 246); half that is used because those were older readers on their own scales. A cap of 0.4 or 0.5
//   let a weak reader drift to tier 4 words in simulation, so 0.3 is used.
// - Pattern steps inside a tier, where research gives the direction:
//   tier 3: +0.2 for a final nasal blend (-mp, -nd, -nt, -nk) or blends at both ends
//           (Werfel & Schuele, 2012, LSHSS 43; Vloedgraven & Verhoeven, 2007, Annals of Dyslexia 57);
//   tier 5: +0.2 for a vowel team that spells more than one sound (ea, oo, ow)
//           (Gilbert, Compton & Kearns, 2011, J. Educ. Psych. 103);
//   tiers 7-8: +0.15 for each prefix or suffix found on a common stem, at most 2
//           (Kellenberger et al., 2024; Kearns, polysyllabic word reading).
const FREQ_LOGITS_PER_SD = 0.3;
const FREQ_CAP = 0.3;
const PREFIXES = ['un', 'dis', 'mis', 'pre', 'non', 'over', 'under', 'out'];
const SUFFIXES = ['ness', 'ment', 'less', 'ful', 'able', 'ible', 'tion', 'sion', 'ous', 'ive', 'ly', 'ing', 'ed'];

function stemCandidates(stem) {
  // Undo the usual spelling changes before a suffix: doubled final consonant, dropped e, y to i.
  const out = [stem, stem + 'e'];
  if (/([b-df-hj-np-tv-z])\1$/.test(stem)) out.push(stem.slice(0, -1));
  if (/i$/.test(stem)) out.push(stem.slice(0, -1) + 'y');
  return out;
}

// A stem counts only if it is a word children meet often in books (CYP-LEX Zipf 3 or more), so chance letter
// strings (poss-ible, un-til) are not read as affixes. known maps word -> Zipf.
const STEM_MIN_ZIPF = 3;
function isCommonStem(stem, known) {
  return (known.get(stem) || 0) >= STEM_MIN_ZIPF;
}

function affixCount(word, known) {
  let w = word;
  let n = 0;
  for (let guard = 0; guard < 3 && n < 2; guard++) {
    let peeled = false;
    for (const suf of SUFFIXES) {
      if (w.length - suf.length < 3 || !w.endsWith(suf)) continue;
      const stem = stemCandidates(w.slice(0, -suf.length)).find((x) => x.length >= 3 && isCommonStem(x, known));
      if (stem) { w = stem; n++; peeled = true; break; }
    }
    if (!peeled) {
      for (const pre of PREFIXES) {
        if (w.length - pre.length < 3 || !w.startsWith(pre)) continue;
        const stem = w.slice(pre.length);
        if (stem.length >= 4 && isCommonStem(stem, known)) { w = stem; n++; peeled = true; break; }
      }
    }
    if (!peeled) break;
  }
  return n;
}

function patternStep(cand, tier, known) {
  const w = cand.word;
  if (tier === 3) return (/(?:mp|nd|nt|nk)$/.test(w) || cand.shape === 'CCVCC') ? 0.2 : 0;
  if (tier === 5) return /(?:ea|oo|ow)/.test(w) ? 0.2 : 0;
  if (tier === 7 || tier === 8) return 0.15 * affixCount(w, known);
  return 0;
}

function zipfStats(list) {
  const z = list.map((c) => c.zipf);
  const mean = z.reduce((a, b) => a + b, 0) / (z.length || 1);
  const sd = Math.sqrt(z.reduce((a, b) => a + (b - mean) * (b - mean), 0) / (z.length || 1)) || 1;
  return { mean, sd };
}

function withinTierStep(cand, tier, stats, known) {
  const zScore = (cand.zipf - stats.mean) / stats.sd;
  const freq = Math.max(-FREQ_CAP, Math.min(FREQ_CAP, -FREQ_LOGITS_PER_SD * zScore));
  return freq + patternStep(cand, tier, known);
}

// stats = zipfStats(the tier's words) plus stepMean, the mean withinTierStep over the same words.
function startingB(cand, t, stats, known) {
  return Number((t.b + withinTierStep(cand, t.tier, stats, known) - stats.stepMean).toFixed(2));
}

function buildPools(options) {
  const checkOnly = !!(options && options.checkOnly);
  const reencode = !checkOnly && !!(options && options.reencode);
  const { dictionary, wordlist } = loadCoreAndWordlist();
  const shardIdx = JSON.parse(fs.readFileSync(path.join(SHARD_DIR, 'index.json'), 'utf8').replace(/^\uFEFF/, ''));
  const shardWords = shardIdx.words || {};
  const shardMeta = shardIdx.shards || {};

  const rows = wordlist.rows();
  const buckets = new Map();
  for (const t of TIERS) buckets.set(t.tier, []);

  // Deterministic familiarity-sorted candidates per tier, deduplicated by soundKey
  const usedGlobalSounds = new Set();
  const eligible = rows
    .filter((r) => (
      r && r.word && r.shards && shardWords[r.word]
      && !r.blocked && !r.nearBlocked && !r.dropBlocked && !r.british && !r.soft
      && r.zipf >= 3.2 && r.books >= 12
    ))
    .sort((a, b) => (b.zipf - a.zipf) || (b.books - a.books) || (a.word < b.word ? -1 : 1));

  for (const r of eligible) {
    const looked = dictionary.lookup(r.word);
    const tokens = Array.isArray(looked) && Array.isArray(looked[0]) ? looked[0] : null;
    if (!tokens) continue;
    const tier = classifyTier(r, tokens);
    if (!tier) continue;
    const sk = soundKeyOf(tokens);
    if (!sk || usedGlobalSounds.has(sk)) continue;
    usedGlobalSounds.add(sk);
    buckets.get(tier).push({
      word: r.word,
      tier,
      shape: r.shape,
      sounds: r.sounds,
      syllables: r.syllables,
      zipf: r.zipf,
      books: r.books,
      soundKey: sk,
    });
  }

  const neededPerTier = NUM_POOLS * WORDS_PER_TIER;
  for (const t of TIERS) {
    const list = buckets.get(t.tier);
    if (list.length < neededPerTier) {
      throw new Error(`Tier ${t.tier} (${t.id}) only has ${list.length} candidates; need ${neededPerTier}`);
    }
  }

  // Deal round-robin across pools so every pool has balanced familiarity!
  const poolItems = Array.from({ length: NUM_POOLS }, () => []);
  const neededWords = new Set();
  const known = new Map(rows.filter((r) => r && r.word && !r.blocked).map((r) => [r.word, r.zipf || 0]));
  for (const t of TIERS) {
    const poolSlice = buckets.get(t.tier).slice(0, neededPerTier);
    const stats = zipfStats(poolSlice);
    stats.stepMean = poolSlice.reduce((a, c) => a + withinTierStep(c, t.tier, stats, known), 0) / poolSlice.length;
    const distractorUniverse = buckets.get(t.tier).slice(0, Math.min(buckets.get(t.tier).length, 400));
    for (let i = 0; i < poolSlice.length; i++) {
      const pIdx = i % NUM_POOLS;
      const rankInTier = Math.floor(i / NUM_POOLS);
      const cand = poolSlice[i];
      // Research-based starting difficulty (see startingB above), not a calibrated value.
      const bVal = startingB(cand, t, stats, known);
      const distractors = DISTRACTOR_OVERRIDES[cand.word] ? DISTRACTOR_OVERRIDES[cand.word].slice() : pickDistractors(cand, distractorUniverse);
      if (distractors.length < 3) {
        throw new Error(`Could not find 3 distractors for ${cand.word} in tier ${t.tier}`);
      }
      neededWords.add(cand.word);
      poolItems[pIdx].push({
        id: `P${String(pIdx + 1).padStart(2, '0')}-T${t.tier}-${String(rankInTier + 1).padStart(2, '0')}`,
        word: cand.word,
        tier: t.tier,
        b: bVal,
        choices: [cand.word, ...distractors],
      });
    }
  }

  // Load only the shards containing our 960 selected words
  const shardCache = new Map();
  const audioByWord = Object.create(null);
  for (const w of neededWords) {
    const shardId = shardWords[w];
    const info = shardMeta[shardId];
    if (!info || !info.file) throw new Error(`Missing shard metadata for ${w} (${shardId})`);
    if (!shardCache.has(info.file)) {
      const raw = JSON.parse(fs.readFileSync(path.join(SHARD_DIR, info.file), 'utf8').replace(/^\uFEFF/, ''));
      shardCache.set(info.file, raw);
    }
    const map = shardCache.get(info.file);
    const entry = map[w];
    const uri = typeof entry === 'string' ? entry : (entry && (entry.dataUri || entry.audio || entry.uri || entry.src));
    if (!uri || !/^data:audio\//i.test(uri)) {
      throw new Error(`Missing audio data URI for ${w} in ${info.file}`);
    }
    audioByWord[w] = uri;
  }

  // The bank's clips (WebM/Opus) as MP3. --check takes the MP3 in the pool files. A build reuses a pool's MP3
  // when its source digest still matches (same words, same clips) and converts the rest; --reencode converts all.
  const isMp3 = (uri) => typeof uri === 'string' && /^data:audio\/mpeg;base64,/.test(uri);
  const have = existingPoolAudio();
  const sourceDigest = poolItems.map((list) => sha256(list.map((it) => audioByWord[it.word]).join('\n')));
  const mp3ByWord = Object.create(null);
  const problems = [];
  const toConvert = [];
  const audioStats = { reused: 0, converted: 0 };
  for (let p = 0; p < NUM_POOLS; p++) {
    const poolId = `pool-${String(p + 1).padStart(2, '0')}`;
    const fresh = have.sourceOf[poolId] === sourceDigest[p];
    if (checkOnly && !fresh) problems.push(poolId + ': the recordings in the bank changed since the pool MP3 was made (rebuild without --check)');
    for (const it of poolItems[p]) {
      const got = have.byWord[it.word];
      if (checkOnly) {
        if (isMp3(got)) mp3ByWord[it.word] = got;
        else { problems.push('no MP3 recording for "' + it.word + '" in the pool files'); mp3ByWord[it.word] = ''; }
      } else if (!reencode && fresh && isMp3(got)) {
        mp3ByWord[it.word] = got;
        audioStats.reused++;
      } else {
        toConvert.push(it.word);
      }
    }
  }
  let workDir = null;
  try {
    if (toConvert.length) workDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cat-pool-mp3-'));
    for (const w of toConvert) {
      mp3ByWord[w] = webmUriToMp3Uri(audioByWord[w], w, workDir);
      audioStats.converted++;
    }
  } finally {
    if (workDir) { try { fs.rmSync(workDir, { recursive: true, force: true }); } catch (_) {} }
  }

  const outputs = new Map();
  const poolIndexEntries = [];
  for (let p = 0; p < NUM_POOLS; p++) {
    const poolId = `pool-${String(p + 1).padStart(2, '0')}`;
    const file = `${poolId}.json`;
    const items = poolItems[p].map((it) => ({
      id: it.id,
      word: it.word,
      tier: it.tier,
      b: it.b,
      choices: it.choices,
      audio: mp3ByWord[it.word],
    }));
    // What the MP3 was made from: if the bank's clip for any of these words changes, --check says so.
    const audioSourceSha256 = sourceDigest[p];
    const payload = {
      format: 'alloflow-cat-pool/1',
      poolId,
      label: `Pool ${p + 1}`,
      wordCount: items.length,
      audioFormat: 'audio/mpeg',
      audioSourceSha256,
      tiers: TIERS,
      items,
    };
    const text = JSON.stringify(payload);
    const digest = sha256(text);
    outputs.set(file, text);
    poolIndexEntries.push({
      id: poolId,
      label: `Pool ${p + 1}`,
      file,
      words: items.length,
      bytes: Buffer.byteLength(text, 'utf8'),
      sha256: digest,
    });
  }

  const indexObj = {
    format: 'alloflow-cat-pool-index/1',
    version: 1,
    totalPools: NUM_POOLS,
    wordsPerPool: TIERS.length * WORDS_PER_TIER,
    totalDistinctWords: neededWords.size,
    tiers: TIERS,
    pools: poolIndexEntries,
  };
  outputs.set('index.json', JSON.stringify(indexObj, null, 2) + '\n');
  return { outputs, indexObj, buckets, problems, audioStats };
}

function main() {
  const checkOnly = process.argv.includes('--check');
  const reencode = process.argv.includes('--reencode');
  const { outputs, indexObj, buckets, problems, audioStats } = buildPools({ checkOnly, reencode });

  if (checkOnly) {
    let drift = 0;
    for (const line of problems) { console.error('DRIFT: ' + line); drift++; }
    for (const [file, expected] of outputs.entries()) {
      const full = path.join(OUT_DIR, file);
      if (!fs.existsSync(full) || fs.readFileSync(full, 'utf8') !== expected) {
        console.error(`DRIFT: packets_cat_pools/${file}`);
        drift++;
      }
    }
    if (drift) process.exit(1);
    console.log(`CAT pools check OK (${indexObj.totalPools} pools, ${indexObj.totalDistinctWords} distinct words).`);
    return;
  }

  fs.mkdirSync(OUT_DIR, { recursive: true });
  for (const [file, content] of outputs.entries()) {
    fs.writeFileSync(path.join(OUT_DIR, file), content, 'utf8');
  }
  console.log(`Built ${indexObj.totalPools} CAT pools (${indexObj.totalDistinctWords} distinct recorded words; MP3 reused ${audioStats.reused}, converted with ffmpeg ${audioStats.converted}):`);
  for (const t of TIERS) {
    const sample = buckets.get(t.tier).slice(0, 6).map((x) => x.word).join(', ');
    console.log(`  Tier ${t.tier} (${t.id.padEnd(17)}): ${buckets.get(t.tier).length} eligible | sample: ${sample}`);
  }
  for (const p of indexObj.pools) {
    console.log(`  ${p.file}: ${p.words} words, ${(p.bytes / 1024).toFixed(0)} KB`);
  }
}

if (require.main === module) main();
module.exports = { TIERS, buildPools, startingB, affixCount, patternStep, DISTRACTOR_OVERRIDES };
