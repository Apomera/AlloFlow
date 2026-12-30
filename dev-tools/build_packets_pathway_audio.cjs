#!/usr/bin/env node
'use strict';
// Offline Guided Reading Pathway Vertex AI Kore Audio Shard Builder & Checker.
// Uses AlloFlow's existing Vertex AI Gemini 3.8 Flash TTS pipeline (public non-FERPA
// curriculum text ONLY, shared atomic v5 cache C:\Users\cabba\.alloflow\tts-cache,
// concurrency capped 1..6 with transient retry backoff, ffmpeg loudnorm 24 kHz mono
// 32 kbps MP3) and emits 4 lazy same-origin UMD shards under packets_pathway_audio_shards/
// mirrored to desktop/web-app/public/packets_pathway_audio_shards/:
//   1. core_rules.js          (100 Core Steps 1-10 microLesson.ruleBody clips)
//   2. powerup_rules.js       (132 PowerUp Steps 11-16 microLesson.ruleBody clips)
//   3. minibooks.js           (64 Decodable Mini-Book page texts)
//   4. dictation_soundwall.js (68 Dictation filled sentences + 34 Sound Wall mouth cues = 102 clips)
//
// Security:
// - NEVER reads, prints, or logs vertex-sa.json private key contents.
// - Hard-enforces containsStudentRecords: false via run_gemini_tts_pipeline.cjs (public curriculum only).
//
// Usage:
//   node dev-tools/build_packets_pathway_audio.cjs --plan [--shard=<name>]
//   node dev-tools/build_packets_pathway_audio.cjs --check [--shard=<name>]
//   node dev-tools/build_packets_pathway_audio.cjs --record-vertex [--concurrency=4] [--shard=<name>] [--voice=Kore] [--all]

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');
const { execFileSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..');
const SHARD_DIR_REL = 'packets_pathway_audio_shards';
const SHARD_NAMES = ['core_rules', 'powerup_rules', 'minibooks', 'dictation_soundwall'];
const FORMAT = 'alloflow-pathway-audio-shard/1';
const VERTEX_MODEL = 'gemini-3.8-flash-tts';
const VERTEX_VOICE = 'Kore';
const VERTEX_STYLE = 'Read in a calm, warm, crystal-clear K-12 classroom reading teacher voice with steady phrasing and natural punctuation pauses.';
const DEFAULT_TTS_CACHE_DIR = path.join(os.homedir(), '.alloflow', 'tts-cache');
const RATE = 24000;
const KBPS = 32;

const AUDIO_URI_RE = /^data:audio\/mpeg;base64,[A-Za-z0-9+/=]{60,}$/;

function isAudioUri(val) {
  return typeof val === 'string' && AUDIO_URI_RE.test(val);
}

function sha256Text(text) {
  return crypto.createHash('sha256').update(String(text || ''), 'utf8').digest('hex').slice(0, 16);
}

function cleanSpokenText(raw) {
  let s = String(raw || '').trim();
  // Convert phonetic diacritic vowel marks into crisp spoken labels so TTS never stumbles
  s = s
    .replace(/\/ă\//g, 'short a')
    .replace(/\/ĕ\//g, 'short e')
    .replace(/\/ĭ\//g, 'short i')
    .replace(/\/ŏ\//g, 'short o')
    .replace(/\/ŭ\//g, 'short u')
    .replace(/\/ā\//g, 'long a')
    .replace(/\/ē\//g, 'long e')
    .replace(/\/ī\//g, 'long i')
    .replace(/\/ō\//g, 'long o')
    .replace(/\/ū\//g, 'long u');
  // Humanize visual arrows and syllable split bars cleanly
  s = s
    .replace(/\s*<->\s*/g, ' versus ')
    .replace(/\s*->\s*/g, ' becomes ')
    .replace(/([A-Za-z])\s*\|\s*([A-Za-z])/g, '$1-$2')
    .replace(/\[([^\]]+)\]/g, '$1')
    .replace(/_{3,}/g, 'blank')
    .replace(/\s+/g, ' ')
    .replace(/\s+([,.;:?!])/g, '$1')
    .trim();
  if (s && !/[.?!"]$/.test(s)) s += '.';
  return s;
}

function loadPathwayModules() {
  const bankPath = path.join(ROOT, 'packets_pathway_bank.js');
  const puPath = path.join(ROOT, 'packets_pathway_powerup.js');
  const mbPath = path.join(ROOT, 'packets_pathway_minibooks.js');
  const swPath = path.join(ROOT, 'packets_pathway_soundwall.js');
  for (const p of [bankPath, puPath, mbPath, swPath]) {
    try { delete require.cache[require.resolve(p)]; } catch (_) {}
  }
  return {
    bank: require(bankPath),
    powerUp: require(puPath),
    miniBooks: require(mbPath),
    soundWall: require(swPath),
  };
}

function planShards(filterShard) {
  if (filterShard && !SHARD_NAMES.includes(filterShard)) {
    throw new Error('Unknown shard "' + filterShard + '". Expected one of: ' + SHARD_NAMES.join(', '));
  }
  const { bank, powerUp, miniBooks, soundWall } = loadPathwayModules();

  const shards = {
    core_rules: [],
    powerup_rules: [],
    minibooks: [],
    dictation_soundwall: [],
  };

  for (const it of (bank.ITEMS || [])) {
    const raw = it && it.microLesson && it.microLesson.ruleBody ? it.microLesson.ruleBody : '';
    const spoken = cleanSpokenText(raw);
    if (!it || !it.id || !spoken) throw new Error('Missing core microLesson.ruleBody for ' + (it && it.id));
    shards.core_rules.push({
      key: 'rule:' + it.id,
      step: it.step,
      kind: 'core_rule',
      text: spoken,
      hash: sha256Text(spoken),
    });
  }

  for (const it of (powerUp.POWERUP_ITEMS || [])) {
    const raw = it && it.microLesson && it.microLesson.ruleBody ? it.microLesson.ruleBody : '';
    const spoken = cleanSpokenText(raw);
    if (!it || !it.id || !spoken) throw new Error('Missing powerup microLesson.ruleBody for ' + (it && it.id));
    shards.powerup_rules.push({
      key: 'rule:' + it.id,
      step: it.step,
      kind: 'powerup_rule',
      text: spoken,
      hash: sha256Text(spoken),
    });
  }

  const bookSteps = Object.keys(miniBooks.MINI_BOOKS || {}).map(Number).sort((a, b) => a - b);
  for (const s of bookSteps) {
    const bk = miniBooks.MINI_BOOKS[s];
    const pages = Array.isArray(bk && bk.pages) ? bk.pages : [];
    pages.forEach((pg, idx) => {
      const spoken = cleanSpokenText(pg && pg.text);
      if (!spoken) throw new Error('Missing minibook text for step ' + s + ' page ' + idx);
      shards.minibooks.push({
        key: 'mb:' + s + ':' + idx,
        step: s,
        kind: 'minibook_page',
        text: spoken,
        hash: sha256Text(spoken),
      });
    });
  }

  for (const d of (miniBooks.DICTATION_ITEMS || [])) {
    const filled = String((d && d.stimulus) || '').replace(/_{2,}/g, String((d && d.targetWord) || ''));
    const spoken = cleanSpokenText(filled);
    if (!d || !d.id || !spoken) throw new Error('Missing dictation sentence for ' + (d && d.id));
    shards.dictation_soundwall.push({
      key: 'dict:' + d.id,
      step: d.step,
      kind: 'dictation',
      text: spoken,
      hash: sha256Text(spoken),
    });
  }

  for (const card of (soundWall.SOUND_CARDS || [])) {
    const spoken = cleanSpokenText(card && card.mouthCue);
    if (!card || !card.id || !spoken) throw new Error('Missing soundwall mouthCue for ' + (card && card.id));
    shards.dictation_soundwall.push({
      key: 'sw:' + card.id,
      step: 0,
      kind: 'soundwall',
      text: spoken,
      hash: sha256Text(spoken),
    });
  }

  const activeNames = filterShard ? [filterShard] : SHARD_NAMES.slice();
  const outShards = {};
  let totalClips = 0;
  let totalChars = 0;
  for (const name of activeNames) {
    const list = shards[name];
    outShards[name] = list;
    totalClips += list.length;
    totalChars += list.reduce((sum, c) => sum + c.text.length, 0);
  }
  return {
    shardNames: activeNames,
    shards: outShards,
    totalClips,
    totalChars,
  };
}

function resolveVertexPipelinePath() {
  const candidates = [
    process.env.ALLOFLOW_VERTEX_TTS_ROOT ? path.join(process.env.ALLOFLOW_VERTEX_TTS_ROOT, 'dev-tools', 'run_gemini_tts_pipeline.cjs') : '',
    path.join(ROOT, 'dev-tools', 'run_gemini_tts_pipeline.cjs'),
    path.join(os.homedir(), 'OneDrive', 'Desktop', 'UDL-Tool-Updated', 'dev-tools', 'run_gemini_tts_pipeline.cjs'),
    path.join(os.homedir(), 'Desktop', 'UDL-Tool-Updated', 'dev-tools', 'run_gemini_tts_pipeline.cjs'),
  ].filter(Boolean);
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  throw new Error('Could not locate dev-tools/run_gemini_tts_pipeline.cjs.');
}

function encodeWavToCompactMp3(wavBuf, tmpDir, tag) {
  const safeTag = String(tag || 'clip').replace(/[^a-zA-Z0-9_-]+/g, '_');
  const wavPath = path.join(tmpDir, safeTag + '.wav');
  const mp3Path = path.join(tmpDir, safeTag + '.mp3');
  fs.writeFileSync(wavPath, wavBuf);
  try {
    execFileSync('ffmpeg', [
      '-y', '-loglevel', 'error',
      '-i', wavPath,
      '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11',
      '-ar', String(RATE),
      '-ac', '1',
      '-c:a', 'libmp3lame',
      '-b:a', String(KBPS) + 'k',
      mp3Path,
    ], { stdio: 'pipe' });
    return fs.readFileSync(mp3Path);
  } finally {
    try { fs.unlinkSync(wavPath); } catch (_) {}
    try { fs.unlinkSync(mp3Path); } catch (_) {}
  }
}

function shardRelPath(shardName) {
  return SHARD_DIR_REL + '/' + shardName + '.js';
}

function formatShardSource(shardObj) {
  return [
    '// Generated by dev-tools/build_packets_pathway_audio.cjs (Vertex AI gemini-3.8-flash-tts, voice ' + shardObj.voice + ', public non-FERPA curriculum text).',
    '// Shard: ' + shardObj.shard + '. Same-origin lazy audio shard for packets-pathway.html.',
    '(function (root) {',
    "  'use strict';",
    '  var SHARD = ' + JSON.stringify(shardObj) + ';',
    '  if (root) {',
    '    var cur = root.AlloPathwayAudio || {',
    '      format: SHARD.format,',
    '      provider: SHARD.provider,',
    '      model: SHARD.model,',
    '      voice: SHARD.voice,',
    '      rate: SHARD.rate,',
    '      kbps: SHARD.kbps,',
    '      clips: {},',
    '      byHash: {},',
    '      loadedShards: {},',
    '    };',
    '    cur.clips = cur.clips || {};',
    '    cur.byHash = cur.byHash || {};',
    '    cur.loadedShards = cur.loadedShards || {};',
    '    var k;',
    '    for (k in SHARD.clips) {',
    '      if (Object.prototype.hasOwnProperty.call(SHARD.clips, k)) {',
    '        var entry = SHARD.clips[k];',
    '        cur.clips[k] = entry;',
    '        if (entry && entry.hash && entry.audio) cur.byHash[entry.hash] = entry.audio;',
    '      }',
    '    }',
    '    cur.loadedShards[SHARD.shard] = true;',
    '    root.AlloPathwayAudio = cur;',
    '  }',
    "  if (typeof module === 'object' && module && module.exports) module.exports = SHARD;",
    "})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));",
    '',
  ].join('\n');
}

function loadExistingShard(shardName) {
  const abs = path.join(ROOT, shardRelPath(shardName));
  if (!fs.existsSync(abs)) return null;
  try {
    delete require.cache[require.resolve(abs)];
    return require(abs);
  } catch (_) {
    return null;
  }
}

async function recordVertex(planned, opts) {
  const o = opts && typeof opts === 'object' ? opts : {};
  const forceAll = !!o.all;
  const model = String(o.model || VERTEX_MODEL).trim();
  const voice = String(o.voice || VERTEX_VOICE).trim();
  const concurrency = Math.max(1, Math.min(6, Math.floor(Number(o.concurrency) || 4)));
  const stateDir = String(o.cacheDir || DEFAULT_TTS_CACHE_DIR);
  const pipeline = require(resolveVertexPipelinePath());
  if (!pipeline || typeof pipeline.ensureSentenceClip !== 'function') {
    throw new Error('run_gemini_tts_pipeline.cjs did not export ensureSentenceClip.');
  }

  const shardState = {};
  const queue = [];

  for (const name of planned.shardNames) {
    const prev = !forceAll ? loadExistingShard(name) : null;
    const prevClips = (prev && prev.provider === 'vertex-gemini' && prev.voice === voice && prev.clips && typeof prev.clips === 'object')
      ? prev.clips
      : {};
    const outClips = {};
    for (const c of planned.shards[name]) {
      const ex = prevClips[c.key];
      if (!forceAll && ex && isAudioUri(ex.audio) && ex.hash === c.hash && ex.text === c.text) {
        outClips[c.key] = { audio: ex.audio, text: ex.text, hash: ex.hash };
      } else {
        outClips[c.key] = { audio: '', text: c.text, hash: c.hash };
        queue.push({ shardName: name, clip: c, entry: outClips[c.key] });
      }
    }
    shardState[name] = outClips;
  }

  console.log('Vertex AI Gemini TTS Pathway Shard Recording (Public non-FERPA curriculum text only)');
  console.log('Model: ' + model + ' | Voice: ' + voice + ' | Concurrency: ' + concurrency + ' | Shards: ' + planned.shardNames.join(', ') + ' | Tasks: ' + queue.length + '/' + planned.totalClips);

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-pathway-vtts-'));
  let done = 0;
  let cacheHits = 0;
  let cursor = 0;

  async function synthRetry(text, tag) {
    let lastErr = null;
    for (let attempt = 1; attempt <= 6; attempt += 1) {
      try {
        return await pipeline.ensureSentenceClip({
          text,
          language: 'en',
          structural: false,
          model,
          voice,
          style: VERTEX_STYLE,
          stateDir,
          provider: 'vertex',
          useCarrierForSingleWords: false,
          tmpDir,
        });
      } catch (err) {
        lastErr = err;
        const msg = String((err && err.message) || err || '');
        const retryable = /terminated|ECONNRESET|ETIMEDOUT|EAI_AGAIN|socket|fetch failed|429|500|502|503|504|aborted|RESOURCE_EXHAUSTED|NO_AUDIO/i.test(msg);
        if (!retryable || attempt >= 6) throw err;
        const waitMs = Math.min(30000, Math.round(1500 * Math.pow(2, attempt - 1) + Math.random() * 750));
        console.warn('  [' + tag + '] transient error (attempt ' + attempt + '/6): ' + msg + ' — retrying in ' + waitMs + 'ms');
        await new Promise((r) => setTimeout(r, waitMs));
      }
    }
    throw lastErr;
  }

  try {
    async function worker() {
      while (cursor < queue.length) {
        const job = queue[cursor++];
        const tag = job.shardName + '_' + job.clip.key;
        const res = await synthRetry(job.clip.text, tag);
        if (res.cached) cacheHits += 1;
        const mp3Buf = encodeWavToCompactMp3(res.buf, tmpDir, tag + '_' + Date.now() + '_' + cursor);
        const uri = 'data:audio/mpeg;base64,' + mp3Buf.toString('base64');
        if (!isAudioUri(uri)) throw new Error('Invalid MP3 URI generated for ' + tag);
        job.entry.audio = uri;
        done += 1;
        if (done === 1 || done % 20 === 0 || done === queue.length) {
          console.log('  [' + done + '/' + queue.length + '] ' + tag + ' (cache hits: ' + cacheHits + ')');
        }
      }
    }

    const workers = [];
    for (let w = 0; w < Math.min(concurrency, Math.max(1, queue.length)); w += 1) {
      workers.push(worker());
    }
    await Promise.all(workers);

    fs.mkdirSync(path.join(ROOT, SHARD_DIR_REL), { recursive: true });
    const writtenRels = [];
    for (const name of planned.shardNames) {
      const orderedClips = {};
      for (const c of planned.shards[name]) {
        const e = shardState[name][c.key];
        if (!e || !isAudioUri(e.audio)) {
          throw new Error('Missing synthesized audio URI for ' + name + '/' + c.key);
        }
        orderedClips[c.key] = { audio: e.audio, text: e.text, hash: e.hash };
      }
      const shardObj = {
        format: FORMAT,
        provider: 'vertex-gemini',
        model,
        voice,
        rate: RATE,
        kbps: KBPS,
        shard: name,
        clipCount: Object.keys(orderedClips).length,
        clips: orderedClips,
      };
      const rel = shardRelPath(name);
      const src = formatShardSource(shardObj);
      const abs = path.join(ROOT, rel);
      const tmpOut = abs + '.tmp-' + process.pid + '-' + Date.now();
      fs.writeFileSync(tmpOut, src, 'utf8');
      fs.renameSync(tmpOut, abs);
      writtenRels.push(rel);
      console.log('Wrote ' + rel + ' (' + shardObj.clipCount + ' clips, ' + Math.round(Buffer.byteLength(src) / 1024) + ' KB)');
    }

    if (writtenRels.length) {
      execFileSync(process.execPath, [path.join(ROOT, 'dev-tools', 'mirror_deliverables.cjs')].concat(writtenRels), {
        cwd: ROOT,
        stdio: 'inherit',
      });
    }
  } finally {
    try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch (_) {}
  }
}

function checkShards(planned) {
  let bad = 0;
  let checkedClips = 0;
  for (const name of planned.shardNames) {
    const rel = shardRelPath(name);
    const abs = path.join(ROOT, rel);
    const mod = loadExistingShard(name);
    if (!mod || mod.format !== FORMAT || mod.shard !== name || !mod.clips || typeof mod.clips !== 'object') {
      console.error('Missing or invalid shard: ' + rel);
      bad += 1;
      continue;
    }
    const list = planned.shards[name];
    if (mod.clipCount !== list.length || Object.keys(mod.clips).length !== list.length) {
      console.error('Clip count mismatch in ' + rel + ': expected ' + list.length + ', found ' + Object.keys(mod.clips).length);
      bad += 1;
    }
    for (const c of list) {
      const entry = mod.clips[c.key];
      if (!entry) {
        console.error(rel + ': missing clip ' + c.key);
        bad += 1;
        continue;
      }
      if (!isAudioUri(entry.audio)) {
        console.error(rel + ': invalid MP3 audio URI for ' + c.key);
        bad += 1;
      } else if (entry.hash !== c.hash || entry.text !== c.text) {
        console.error(rel + ': stale text/hash for ' + c.key);
        bad += 1;
      } else {
        checkedClips += 1;
      }
    }
    const rootBuf = fs.readFileSync(abs);
    const pubPath = path.join(ROOT, 'desktop', 'web-app', 'public', rel);
    if (!fs.existsSync(pubPath) || !fs.readFileSync(pubPath).equals(rootBuf)) {
      console.error('Mirror mismatch for ' + pubPath);
      bad += 1;
    }
  }
  return { ok: bad === 0, bad, checkedClips };
}

if (require.main === module) {
  (async () => {
    const args = process.argv.slice(2);
    const shardArg = args.find((a) => a.startsWith('--shard='));
    const concArg = args.find((a) => a.startsWith('--concurrency='));
    const voiceArg = args.find((a) => a.startsWith('--voice='));
    const filterShard = shardArg ? shardArg.slice('--shard='.length).trim() : '';
    const planned = planShards(filterShard);

    if (args.includes('--plan')) {
      const summary = planned.shardNames.map((n) => n + '=' + planned.shards[n].length).join(', ');
      console.log('Pathway Audio Plan: ' + planned.totalClips + ' clips (' + planned.totalChars + ' chars) across ' + planned.shardNames.length + ' shard(s): ' + summary);
      return;
    }
    if (args.includes('--check')) {
      const res = checkShards(planned);
      if (!res.ok) { process.exitCode = 1; return; }
      console.log('All Pathway audio shards verified (' + planned.shardNames.length + ' shard(s), ' + res.checkedClips + '/' + planned.totalClips + ' clips, SHA-256 mirrors intact).');
      return;
    }
    if (args.includes('--record-vertex')) {
      await recordVertex(planned, {
        all: args.includes('--all'),
        concurrency: concArg ? Number(concArg.slice('--concurrency='.length)) : 4,
        voice: voiceArg ? voiceArg.slice('--voice='.length).trim() : VERTEX_VOICE,
      });
      return;
    }
    console.log('Usage: node dev-tools/build_packets_pathway_audio.cjs --plan | --check | --record-vertex [--concurrency=4] [--shard=<name>] [--voice=Kore] [--all]');
  })().catch((err) => {
    console.error(String((err && err.stack) || err));
    process.exitCode = 1;
  });
}

module.exports = {
  SHARD_NAMES,
  SHARD_DIR_REL,
  FORMAT,
  VERTEX_MODEL,
  VERTEX_VOICE,
  cleanSpokenText,
  sha256Text,
  isAudioUri,
  shardRelPath,
  planShards,
  checkShards,
  recordVertex,
};
