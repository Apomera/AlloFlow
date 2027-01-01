#!/usr/bin/env node
'use strict';
// Offline Grammar Worked Model audio shard generator & checker (Waves 17/18).
// Uses AlloFlow's existing Vertex AI Gemini 3.8 Flash TTS pipeline (public non-FERPA
// curriculum sentences only, shared atomic v5 cache C:\Users\cabba\.alloflow\tts-cache,
// concurrency capped 1..6 with transient retry backoff) and emits a compact UMD module
// (packets_gram_model_audio.js) mirrored to desktop/web-app/public/ so packets-grammar.html
// stays strictly connect-src 'none' while standalone Practice packets embed only the active
// unit's Before/After MP3 clips (~20 KB per packet).
//
// Usage:
//   node dev-tools/build_packets_gram_audio.cjs --plan [--unit=<id>]
//   node dev-tools/build_packets_gram_audio.cjs --check [--unit=<id>]
//   node dev-tools/build_packets_gram_audio.cjs --record-vertex [--unit=<id>] [--concurrency=3] [--voice=Kore] [--all]

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');
const { execFileSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..');
const OUT_REL = 'packets_gram_model_audio.js';
const FORMAT = 'alloflow-gram-model-audio/1';
const VERTEX_MODEL = 'gemini-3.8-flash-tts';
const VERTEX_VOICE = 'Kore';
const VERTEX_STYLE = 'Read in a calm, clear, natural middle and high school classroom teacher voice with crisp sentence phrasing and natural punctuation pauses.';
const DEFAULT_TTS_CACHE_DIR = path.join(os.homedir(), '.alloflow', 'tts-cache');
const RATE = 24000;
const KBPS = 32;

const AUDIO_URI_RE = /^data:audio\/(mpeg|mp3|ogg|wav|webm);base64,[A-Za-z0-9+/=]{60,}$/;

function isAudioUri(val) {
  return typeof val === 'string' && AUDIO_URI_RE.test(val);
}

function sha256Text(text) {
  return crypto.createHash('sha256').update(String(text || ''), 'utf8').digest('hex').slice(0, 16);
}

function cleanSpokenModel(raw, prefix) {
  let s = String(raw || '').trim();
  s = s.replace(/^(?:before|after|correct|combined|revised|draft)\s*:\s*/i, '');
  s = s.replace(/_{3,}/g, ', blank, ');
  s = s.replace(/^\.{2,}\s*/, '');
  s = s.replace(/\s*\.{2,}$/, '');
  s = s.replace(/\s*\.{2,}\s*/g, ', ');
  s = s.replace(/\(\s*OR\s*:\s*([^)]+)\)/gi, ' — or, $1');
  s = s.replace(/\s+/g, ' ').replace(/\s+([,.;:?!])/g, '$1').replace(/,\s*,+/g, ',').replace(/,\s*—/g, ' —').replace(/,\s*\./g, '.').trim();
  if (s && !/[.?!]$/.test(s)) s += '.';
  return prefix ? (prefix + ' ' + s) : s;
}

function loadGrammarModules() {
  const bank = require(path.join(ROOT, 'packets_grammar_bank.js'));
  const builder = require(path.join(ROOT, 'packet_grammar_builder.js'));
  return { bank, builder };
}

const ITEM_AUDIO_ACTIVITIES = ['gram_spot', 'gram_clause_build', 'gram_choice', 'gram_clause_tag'];

function normalizeSpoken(raw) {
  return String(raw || '')
    .replace(/_{3,}/g, ', blank, ')
    .replace(/\s+/g, ' ')
    .replace(/\s+([,.;:?!])/g, '$1')
    .replace(/,\s*,+/g, ',')
    .replace(/,\s*\./g, '.')
    .trim();
}

function extractItemSpokenText(activity, item) {
  if (!item || typeof item !== 'object') return '';
  if (activity === 'gram_spot') {
    const segs = Array.isArray(item.segments) ? item.segments : [];
    return normalizeSpoken(segs.join(' '));
  }
  if (activity === 'gram_clause_build') {
    const before = String(item.sentenceBefore || '');
    const after = String(item.sentenceAfter || '');
    return normalizeSpoken(before + ' blank ' + after);
  }
  if (activity === 'gram_choice') {
    return normalizeSpoken(item.original || '');
  }
  if (activity === 'gram_clause_tag') {
    const chunks = Array.isArray(item.chunks) ? item.chunks : [];
    return normalizeSpoken(chunks.map((c) => (c && c.text) || '').join(' '));
  }
  return '';
}

function planUnits(filterUnitId) {
  const { bank, builder } = loadGrammarModules();
  const units = [];
  const paragraphs = [];
  const items = [];
  let totalClips = 0;
  let totalChars = 0;
  let totalParaClips = 0;
  let totalParaChars = 0;
  let totalItemClips = 0;
  let totalItemChars = 0;
  for (const u of bank.UNITS) {
    if (filterUnitId && u.id !== filterUnitId) continue;
    const lesson = builder.buildLesson({ bank, unitId: u.id, mode: 'practice', modelAudio: null });
    const modelBlock = lesson.blocks.find((b) => b && b.activity === 'gram_model');
    const item = modelBlock && modelBlock.items && modelBlock.items[0];
    if (!item) throw new Error('Missing gram_model block for unit ' + u.id);
    const beforeSpoken = cleanSpokenModel(item.beforeText, 'Draft:');
    const afterSpoken = cleanSpokenModel(item.afterExcerpt || item.afterText, 'Revised:');
    const clips = [
      { key: 'before', text: beforeSpoken, hash: sha256Text(beforeSpoken) },
      { key: 'after', text: afterSpoken, hash: sha256Text(afterSpoken) },
    ];
    totalClips += clips.length;
    totalChars += beforeSpoken.length + afterSpoken.length;
    units.push({
      id: u.id,
      zone: u.zone,
      semester: u.semester || 1,
      title: u.title,
      clips,
    });

    const peLesson = u.items.some(it => it.type === 'gram_paragraph_edit')
      ? builder.buildLesson({ bank, unitId: u.id, mode: 'practice', formats: ['gram_paragraph_edit'], includeModel: false, modelAudio: null })
      : null;
    const peBlk = peLesson && peLesson.blocks.find((b) => b && b.activity === 'gram_paragraph_edit');
    if (peBlk && Array.isArray(peBlk.items)) {
      for (const pe of peBlk.items) {
        const segs = Array.isArray(pe.segments) ? pe.segments : [];
        const draftSpoken = (Array.isArray(pe.sentences) && pe.sentences.length ? pe.sentences.join(' ') : segs.join(' ')).replace(/\s+/g, ' ').replace(/\s+([,.;:?!])/g, '$1').trim();
        const repSegs = segs.slice();
        for (const er of (pe.errors || [])) {
          if (er && Number.isInteger(er.index) && er.index >= 0 && er.index < repSegs.length && typeof er.targetFix === 'string') {
            repSegs[er.index] = er.targetFix;
          }
        }
        const repairedSpoken = repSegs.join(' ').replace(/\s+/g, ' ').replace(/\s+([,.;:?!])/g, '$1').trim();
        if (!draftSpoken || !repairedSpoken) continue;
        const pClips = [
          { key: 'draft', text: draftSpoken, hash: sha256Text(draftSpoken) },
          { key: 'repaired', text: repairedSpoken, hash: sha256Text(repairedSpoken) },
        ];
        totalParaClips += pClips.length;
        totalParaChars += draftSpoken.length + repairedSpoken.length;
        paragraphs.push({ id: pe.id, unitId: u.id, clips: pClips });
      }
    }

    const itLesson = builder.buildLesson({ bank, unitId: u.id, mode: 'practice', formats: ITEM_AUDIO_ACTIVITIES, includeModel: false, modelAudio: null, paraAudio: null, itemAudio: null });
    for (const blk of (itLesson.blocks || [])) {
      if (!blk || !ITEM_AUDIO_ACTIVITIES.includes(blk.activity) || !Array.isArray(blk.items)) continue;
      for (const it of blk.items) {
        if (!it || !it.id) continue;
        const spoken = extractItemSpokenText(blk.activity, it);
        if (!spoken) continue;
        totalItemClips += 1;
        totalItemChars += spoken.length;
        items.push({
          id: it.id,
          unitId: u.id,
          activity: blk.activity,
          text: spoken,
          hash: sha256Text(spoken),
        });
      }
    }
  }
  return {
    unitCount: units.length,
    totalClips,
    totalChars,
    units,
    paragraphCount: paragraphs.length,
    totalParaClips,
    totalParaChars,
    paragraphs,
    itemCount: items.length,
    totalItemClips,
    totalItemChars,
    items,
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
  const wavPath = path.join(tmpDir, tag + '.wav');
  const mp3Path = path.join(tmpDir, tag + '.mp3');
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

function formatModuleSource(payloadObj) {
  return [
    '// Generated by dev-tools/build_packets_gram_audio.cjs (Vertex AI Gemini 3.8 Flash TTS, public non-FERPA Grammar Worked Models).',
    '// Loaded as a same-origin static script so packets-grammar.html stays strictly connect-src none.',
    '(function (root) {',
    "  'use strict';",
    '  var DATA = ' + JSON.stringify(payloadObj) + ';',
    "  if (typeof module === 'object' && module && module.exports) module.exports = DATA;",
    '  if (root) root.AlloGramModelAudio = DATA;',
    "})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));",
    '',
  ].join('\n');
}

function loadExistingModule() {
  const abs = path.join(ROOT, OUT_REL);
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
  const concurrency = Math.max(1, Math.min(6, Math.floor(Number(o.concurrency) || 3)));
  const stateDir = String(o.cacheDir || DEFAULT_TTS_CACHE_DIR);
  const pipeline = require(resolveVertexPipelinePath());
  if (!pipeline || typeof pipeline.ensureSentenceClip !== 'function') {
    throw new Error('run_gemini_tts_pipeline.cjs did not export ensureSentenceClip.');
  }

  const prev = !forceAll ? loadExistingModule() : null;
  const unitsOut = (prev && prev.units && typeof prev.units === 'object') ? Object.assign({}, prev.units) : {};
  const parasOut = (prev && prev.paragraphs && typeof prev.paragraphs === 'object') ? Object.assign({}, prev.paragraphs) : {};
  const itemsOut = (prev && prev.items && typeof prev.items === 'object') ? Object.assign({}, prev.items) : {};
  const queue = [];

  for (const u of planned.units) {
    const existing = (!forceAll && prev && prev.provider === 'vertex-gemini' && prev.voice === voice && unitsOut[u.id]) ? unitsOut[u.id] : null;
    const entry = Object.assign({}, existing || {});
    for (const c of u.clips) {
      const hashKey = c.key + 'Hash';
      const textKey = c.key + 'Text';
      if (existing && isAudioUri(existing[c.key]) && existing[hashKey] === c.hash && existing[textKey] === c.text) {
        continue;
      }
      queue.push({ unitId: u.id, clip: c, entry });
    }
    unitsOut[u.id] = entry;
  }

  for (const p of (planned.paragraphs || [])) {
    const existing = (!forceAll && prev && prev.provider === 'vertex-gemini' && prev.voice === voice && parasOut[p.id]) ? parasOut[p.id] : null;
    const entry = Object.assign({}, existing || {});
    for (const c of p.clips) {
      const hashKey = c.key + 'Hash';
      const textKey = c.key + 'Text';
      if (existing && isAudioUri(existing[c.key]) && existing[hashKey] === c.hash && existing[textKey] === c.text) {
        continue;
      }
      queue.push({ unitId: 'pe_' + p.id, clip: c, entry });
    }
    parasOut[p.id] = entry;
  }

  for (const it of (planned.items || [])) {
    const existing = (!forceAll && prev && prev.provider === 'vertex-gemini' && prev.voice === voice && itemsOut[it.id]) ? itemsOut[it.id] : null;
    const entry = Object.assign({}, existing || {}, { unitId: it.unitId, activity: it.activity });
    if (!(existing && isAudioUri(existing.audio) && existing.hash === it.hash && existing.text === it.text)) {
      queue.push({ unitId: 'it_' + it.id, clip: { key: 'audio', text: it.text, hash: it.hash }, entry, isItem: true });
    }
    itemsOut[it.id] = entry;
  }

  const grandTotal = planned.totalClips + (planned.totalParaClips || 0) + (planned.totalItemClips || 0);
  console.log('Vertex AI Gemini TTS Grammar Model, Paragraph & Item Recording (Public non-FERPA sentences only)');
  console.log('Model: ' + model + ' | Voice: ' + voice + ' | Concurrency: ' + concurrency + ' | Tasks: ' + queue.length + '/' + grandTotal);

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-gram-vtts-'));
  let done = 0;
  let cacheHits = 0;
  let cursor = 0;

  async function synthRetry(text, tag) {
    let lastErr = null;
    for (let attempt = 1; attempt <= 5; attempt++) {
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
          tmpDir,
        });
      } catch (err) {
        lastErr = err;
        const msg = String((err && err.message) || err || '');
        const retryable = /terminated|ECONNRESET|ETIMEDOUT|EAI_AGAIN|socket|fetch failed|429|500|502|503|504|aborted/i.test(msg);
        if (!retryable || attempt >= 5) throw err;
        const waitMs = Math.min(30000, Math.round(1500 * Math.pow(2, attempt - 1) + Math.random() * 800));
        console.warn('  [' + tag + '] transient error (attempt ' + attempt + '/5): ' + msg + ' — retrying in ' + waitMs + 'ms');
        await new Promise((r) => setTimeout(r, waitMs));
      }
    }
    throw lastErr;
  }

  try {
    async function worker() {
      while (cursor < queue.length) {
        const job = queue[cursor++];
        const tag = job.unitId + '_' + job.clip.key;
        const res = await synthRetry(job.clip.text, tag);
        if (res.cached) cacheHits++;
        const mp3Buf = encodeWavToCompactMp3(res.buf, tmpDir, tag + '_' + Date.now());
        const uri = 'data:audio/mpeg;base64,' + mp3Buf.toString('base64');
        if (!isAudioUri(uri)) throw new Error('Invalid MP3 URI for ' + tag);
        if (job.isItem) {
          job.entry.audio = uri;
          job.entry.text = job.clip.text;
          job.entry.hash = job.clip.hash;
        } else {
          job.entry[job.clip.key] = uri;
          job.entry[job.clip.key + 'Text'] = job.clip.text;
          job.entry[job.clip.key + 'Hash'] = job.clip.hash;
        }
        done++;
        if (done === 1 || done % 8 === 0 || done === queue.length) {
          console.log('  [' + done + '/' + queue.length + '] ' + tag + ' (cache hits: ' + cacheHits + ')');
        }
      }
    }
    const workers = [];
    for (let w = 0; w < Math.min(concurrency, Math.max(1, queue.length)); w++) workers.push(worker());
    await Promise.all(workers);

    const orderedUnits = {};
    for (const u of planned.units) {
      const e = unitsOut[u.id];
      orderedUnits[u.id] = {
        before: e.before,
        after: e.after,
        beforeText: e.beforeText,
        afterText: e.afterText,
        beforeHash: e.beforeHash,
        afterHash: e.afterHash,
      };
    }
    // Preserve other units if filtered single-unit run
    for (const k of Object.keys(unitsOut)) {
      if (!orderedUnits[k]) orderedUnits[k] = unitsOut[k];
    }
    const orderedParas = {};
    for (const p of (planned.paragraphs || [])) {
      const e = parasOut[p.id];
      orderedParas[p.id] = {
        unitId: p.unitId,
        draft: e.draft,
        repaired: e.repaired,
        draftText: e.draftText,
        repairedText: e.repairedText,
        draftHash: e.draftHash,
        repairedHash: e.repairedHash,
      };
    }
    for (const k of Object.keys(parasOut)) {
      if (!orderedParas[k]) orderedParas[k] = parasOut[k];
    }
    const orderedItems = {};
    for (const it of (planned.items || [])) {
      const e = itemsOut[it.id];
      orderedItems[it.id] = {
        unitId: it.unitId,
        activity: it.activity,
        audio: e.audio,
        text: e.text,
        hash: e.hash,
      };
    }
    for (const k of Object.keys(itemsOut)) {
      if (!orderedItems[k]) orderedItems[k] = itemsOut[k];
    }

    const payload = {
      format: FORMAT,
      provider: 'vertex-gemini',
      model,
      voice,
      rate: RATE,
      kbps: KBPS,
      unitCount: Object.keys(orderedUnits).length,
      paragraphCount: Object.keys(orderedParas).length,
      itemCount: Object.keys(orderedItems).length,
      clipCount: (Object.keys(orderedUnits).length + Object.keys(orderedParas).length) * 2 + Object.keys(orderedItems).length,
      units: orderedUnits,
      paragraphs: orderedParas,
      items: orderedItems,
    };
    const src = formatModuleSource(payload);
    fs.writeFileSync(path.join(ROOT, OUT_REL), src, 'utf8');
    execFileSync(process.execPath, [path.join(ROOT, 'dev-tools', 'mirror_deliverables.cjs'), OUT_REL], { cwd: ROOT, stdio: 'inherit' });
    console.log('Wrote ' + OUT_REL + ' (' + payload.unitCount + ' units, ' + payload.paragraphCount + ' paragraphs, ' + payload.itemCount + ' items, ' + payload.clipCount + ' clips, ' + Math.round(Buffer.byteLength(src) / 1024) + ' KB)');
  } finally {
    try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch (_) {}
  }
}

function checkModule(planned) {
  const mod = loadExistingModule();
  if (!mod || mod.format !== FORMAT || !mod.units || typeof mod.units !== 'object') {
    console.error('Missing or invalid ' + OUT_REL);
    return { ok: false, bad: 1 };
  }
  let bad = 0;
  for (const u of planned.units) {
    const entry = mod.units[u.id];
    if (!entry) {
      console.error('Missing unit in ' + OUT_REL + ': ' + u.id);
      bad++;
      continue;
    }
    for (const c of u.clips) {
      if (!isAudioUri(entry[c.key])) {
        console.error(u.id + ': invalid audio URI for ' + c.key);
        bad++;
      } else if (entry[c.key + 'Hash'] !== c.hash || entry[c.key + 'Text'] !== c.text) {
        console.error(u.id + ': stale model text for ' + c.key);
        bad++;
      }
    }
  }
  for (const p of (planned.paragraphs || [])) {
    const entry = mod.paragraphs && mod.paragraphs[p.id];
    if (!entry) {
      console.error('Missing paragraph in ' + OUT_REL + ': ' + p.id);
      bad++;
      continue;
    }
    for (const c of p.clips) {
      if (!isAudioUri(entry[c.key])) {
        console.error('paragraph ' + p.id + ': invalid audio URI for ' + c.key);
        bad++;
      } else if (entry[c.key + 'Hash'] !== c.hash || entry[c.key + 'Text'] !== c.text) {
        console.error('paragraph ' + p.id + ': stale paragraph text for ' + c.key);
        bad++;
      }
    }
  }
  for (const it of (planned.items || [])) {
    const entry = mod.items && mod.items[it.id];
    if (!entry) {
      console.error('Missing item in ' + OUT_REL + ': ' + it.id);
      bad++;
      continue;
    }
    if (!isAudioUri(entry.audio)) {
      console.error('item ' + it.id + ': invalid audio URI');
      bad++;
    } else if (entry.hash !== it.hash || entry.text !== it.text) {
      console.error('item ' + it.id + ': stale item text');
      bad++;
    }
  }
  const rootBuf = fs.readFileSync(path.join(ROOT, OUT_REL));
  const pubPath = path.join(ROOT, 'desktop', 'web-app', 'public', OUT_REL);
  if (!fs.existsSync(pubPath) || !fs.readFileSync(pubPath).equals(rootBuf)) {
    console.error('Mirror mismatch for ' + pubPath);
    bad++;
  }
  return { ok: bad === 0, bad };
}

if (require.main === module) {
  (async () => {
    const args = process.argv.slice(2);
    const unitArg = args.find((a) => a.startsWith('--unit='));
    const concArg = args.find((a) => a.startsWith('--concurrency='));
    const voiceArg = args.find((a) => a.startsWith('--voice='));
    const filterUnit = unitArg ? unitArg.slice('--unit='.length).trim() : '';
    const planned = planUnits(filterUnit);

    if (args.includes('--plan')) {
      console.log('Grammar Audio Plan: ' + planned.unitCount + ' units (' + planned.totalClips + ' model clips, ' + planned.totalChars + ' chars) + ' + planned.paragraphCount + ' paragraphs (' + planned.totalParaClips + ' clips, ' + planned.totalParaChars + ' chars) + ' + planned.itemCount + ' items (' + planned.totalItemClips + ' clips, ' + planned.totalItemChars + ' chars)');
      return;
    }
    if (args.includes('--check')) {
      const res = checkModule(planned);
      if (!res.ok) { process.exitCode = 1; return; }
      console.log('All Grammar audio clips verified (' + planned.unitCount + ' units, ' + planned.paragraphCount + ' paragraphs, ' + planned.itemCount + ' items, ' + (planned.totalClips + planned.totalParaClips + planned.totalItemClips) + ' clips).');
      return;
    }
    if (args.includes('--record-vertex')) {
      await recordVertex(planned, {
        all: args.includes('--all'),
        concurrency: concArg ? Number(concArg.slice('--concurrency='.length)) : 3,
        voice: voiceArg ? voiceArg.slice('--voice='.length).trim() : VERTEX_VOICE,
      });
      return;
    }
    console.log('Usage: node dev-tools/build_packets_gram_audio.cjs --plan | --check | --record-vertex [--unit=<id>] [--concurrency=3] [--voice=Kore] [--all]');
  })().catch((err) => {
    console.error(String((err && err.stack) || err));
    process.exitCode = 1;
  });
}

module.exports = { planUnits, cleanSpokenModel, extractItemSpokenText, checkModule, recordVertex, OUT_REL, FORMAT, VERTEX_MODEL, VERTEX_VOICE, ITEM_AUDIO_ACTIVITIES };
