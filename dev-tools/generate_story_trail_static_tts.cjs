#!/usr/bin/env node
/**
 * Generate the 139 static Gemini TTS (Aoede) audio clips for Story Trail:
 *   1. dev-tools/story_trail_static_cues_en.json   (17 clips: 7 swap/silent-e bridges + 10 stop directions)
 *   2. dev-tools/story_trail_companion_en.json     (74 clips: 32 companion quips + 24 weather quips + 18 visitor tips)
 *   3. dev-tools/story_trail_vocab_extra_en.json   (48 clips: 24 starter vocab definitions + examples)
 *
 * Uses Vertex AI Gemini TTS (`dev-tools/vertex_gemini_tts.cjs`, GCP credits via local SA key)
 * with fallback to AI Studio Gemini TTS (`desktop/mcp/remediation_gemini_tts.cjs` + GEMINI_API_KEY).
 * Caches every individual clip in ~/.alloflow/tts-cache/story-trail-static/ and encodes to
 * 48kbps mono 24kHz MP3 (`data:audio/mpeg;base64,...`) via ffmpeg.
 *
 * Security invariants:
 *   - NEVER prints API keys, private keys, or bearer tokens.
 *   - Hard-blocks student records (`containsStudentRecords: false`).
 *
 * Usage:
 *   node dev-tools/generate_story_trail_static_tts.cjs
 *   node dev-tools/generate_story_trail_static_tts.cjs --dry-run
 *   node dev-tools/generate_story_trail_static_tts.cjs --limit 5
 */
'use strict';

const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..');
const ENGINE_FILE = path.join(ROOT, 'packets_story_trail.js');
const CACHE_DIR = path.join(os.homedir(), '.alloflow', 'tts-cache', 'story-trail-static');
const DESKTOP_DEFAULT = path.join(os.homedir(), 'OneDrive', 'Desktop');

const OUT_STATIC_CUES = path.join(__dirname, 'story_trail_static_cues_en.json');
const OUT_COMPANION = path.join(__dirname, 'story_trail_companion_en.json');
const OUT_VOCAB_EXTRA = path.join(__dirname, 'story_trail_vocab_extra_en.json');

const MODEL = 'gemini-3.8-flash-tts';
const VOICE = 'Aoede';
const MP3_BITRATE = '48k';
const SAMPLE_RATE = 24000;

const VertexTts = require(path.join(__dirname, 'vertex_gemini_tts.cjs'));
const GeminiTts = require(path.join(ROOT, 'desktop', 'mcp', 'remediation_gemini_tts.cjs'));

const STATIC_CUES = {
  // 7 sound-swap & silent-e bridge clips stitched dynamically with Kokoro word shards + phoneme bank
  st_bridge_listen: 'Listen to the word.',
  st_bridge_change: 'Change',
  st_bridge_change_first: 'Change the first',
  st_bridge_change_last: 'Change the last',
  st_bridge_to: 'to',
  st_bridge_add_silent_e: 'Add a silent e.',
  st_bridge_remove_silent_e: 'Take off the silent e.',
  // 10 accurate Story Trail Stop directions
  st_dir_missing_letter: 'Listen to the word. Pick the missing letters.',
  st_dir_star_spell: 'Listen to the word. Choose the true spelling.',
  st_dir_orthography: 'Listen to the word and its base. Choose the spelling with the right ending.',
  st_dir_math_rehearsal: 'Read the math fact. Choose the number that makes it true.',
  st_dir_math_missing: 'Find the missing number that makes both sides equal.',
  st_dir_vocab_word: 'Read or listen to the meaning. Choose the matching word.',
  st_dir_vocab_blank: 'Read the sentence. Choose the word that fits the blank.',
  st_dir_vocab_apply: 'Choose the sentence where the word makes sense.',
  st_dir_vocab_build: 'Put the word parts in order to build the word that matches the meaning.',
  st_dir_vocab_context: 'Use the sentence clue to choose the matching word.',
};

const EXISTING_VOCAB_AUDIO_WORDS = new Set([
  'habitat', 'adapt', 'shelter', 'observe', 'survive', 'predict', 'compare', 'evidence',
  'cautious', 'resolve', 'analyze', 'summarize', 'justify', 'contrast', 'evaluate',
]);

function extractEngineObject(src, varName) {
  const re = new RegExp('var\\s+' + varName + '\\s*=\\s*(\\{[\\s\\S]*?\\n  \\});');
  const m = re.exec(src);
  if (!m) throw new Error('Could not extract ' + varName + ' from packets_story_trail.js');
  return Function('return ' + m[1])();
}

function loadApiKeySafely() {
  if (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim()) {
    return process.env.GEMINI_API_KEY.trim();
  }
  const candidates = [
    path.join(os.homedir(), '.env'),
    path.join(DESKTOP_DEFAULT, 'GEMINI_API_KEY.txt'),
    path.join(DESKTOP_DEFAULT, '.env'),
  ];
  for (const f of candidates) {
    if (!fs.existsSync(f)) continue;
    const rawBuf = fs.readFileSync(f);
    let txt;
    if (rawBuf[0] === 0xff && rawBuf[1] === 0xfe) txt = rawBuf.subarray(2).toString('utf16le');
    else if (rawBuf[0] === 0xfe && rawBuf[1] === 0xff) txt = rawBuf.subarray(2).swap16().toString('utf16le');
    else txt = rawBuf.toString('utf8').replace(/^\uFEFF/, '');
    const m = txt.match(/GEMINI_API_KEY\s*=\s*([^\r\n]+)/i);
    const key = (m ? m[1] : txt).trim().replace(/^['"]|['"]$/g, '');
    if (key && key.length >= 20) return key;
  }
  return '';
}

function clipCacheKey(text) {
  return crypto.createHash('sha256').update(`${MODEL}|${VOICE}|${MP3_BITRATE}|${text}`).digest('hex').slice(0, 24);
}

function wavBufferToMp3DataUri(wavBuf) {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'st-tts-'));
  const inWav = path.join(tmpDir, 'in.wav');
  const outMp3 = path.join(tmpDir, 'out.mp3');
  try {
    fs.writeFileSync(inWav, wavBuf);
    execFileSync('ffmpeg', [
      '-y', '-loglevel', 'error',
      '-i', inWav,
      '-ac', '1',
      '-ar', String(SAMPLE_RATE),
      '-b:a', MP3_BITRATE,
      outMp3,
    ], { stdio: 'pipe' });
    const mp3Buf = fs.readFileSync(outMp3);
    if (!mp3Buf || mp3Buf.length < 300) {
      throw new Error('Encoded MP3 unexpectedly small (' + (mp3Buf ? mp3Buf.length : 0) + ' bytes)');
    }
    return {
      uri: 'data:audio/mpeg;base64,' + mp3Buf.toString('base64'),
      mp3Bytes: mp3Buf.length,
    };
  } finally {
    try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch (_) {}
  }
}

function writeJsonAtomic(filePath, obj) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const tmp = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(obj, null, 2) + '\n', 'utf8');
  fs.renameSync(tmp, filePath);
}

function buildManifest() {
  const src = fs.readFileSync(ENGINE_FILE, 'utf8');
  const api = require(ENGINE_FILE);

  const staticCueItems = Object.entries(STATIC_CUES).map(([id, text]) => ({
    bucket: 'cues',
    id,
    text,
  }));

  const quips = extractEngineObject(src, 'COMPANION_QUIPS');
  const weatherQuips = extractEngineObject(src, 'COMPANION_WEATHER_QUIPS');
  const visitorTips = extractEngineObject(src, 'VISITOR_TIPS');

  const companionItems = [];
  for (const [comp, lines] of Object.entries(quips)) {
    lines.forEach((text, i) => {
      companionItems.push({ bucket: 'companion', id: `quip:${comp}:${i}`, text });
    });
  }
  for (const [comp, moods] of Object.entries(weatherQuips)) {
    for (const [mood, text] of Object.entries(moods)) {
      companionItems.push({ bucket: 'companion', id: `weather:${comp}:${mood}`, text });
    }
  }
  for (const [visitor, subjects] of Object.entries(visitorTips)) {
    for (const [subj, text] of Object.entries(subjects)) {
      companionItems.push({ bucket: 'companion', id: `tip:${visitor}:${subj}`, text });
    }
  }

  const vocabItems = [];
  const allEntries = []
    .concat(api.DEFAULT_VOCAB_ENTRIES || [])
    .concat(api.MORPH_VOCAB_ENTRIES || [])
    .concat(api.ROOT_VOCAB_ENTRIES || []);
  const seenVocab = new Set();
  for (const entry of allEntries) {
    const word = String(entry && entry.word || '').trim().toLowerCase();
    if (!word || EXISTING_VOCAB_AUDIO_WORDS.has(word) || seenVocab.has(word)) continue;
    seenVocab.add(word);
    const defText = String(entry.def || '').trim();
    const exText = String(entry.blank || '').replace(/___+/g, entry.word).trim();
    if (!defText || !exText) throw new Error('Incomplete vocab entry for ' + word);
    vocabItems.push({ bucket: 'vocabDef', id: word, text: defText });
    vocabItems.push({ bucket: 'vocabEx', id: word, text: exText });
  }

  return { staticCueItems, companionItems, vocabItems };
}

async function synthesizeOne(text, providers) {
  fs.mkdirSync(CACHE_DIR, { recursive: true });
  const hash = clipCacheKey(text);
  const cachePath = path.join(CACHE_DIR, hash + '.json');
  if (fs.existsSync(cachePath)) {
    try {
      const cached = JSON.parse(fs.readFileSync(cachePath, 'utf8'));
      if (cached && typeof cached.uri === 'string' && cached.uri.startsWith('data:audio/mpeg;base64,')) {
        return { uri: cached.uri, mp3Bytes: cached.mp3Bytes || 0, provider: cached.provider || 'cache', cached: true };
      }
    } catch (_) {}
  }

  let res = null;
  let lastErr = null;
  if (providers.hasVertex) {
    for (let vTry = 0; vTry < 3 && !res; vTry++) {
      try {
        res = await VertexTts.synthesizeVertexGeminiTtsWav({
          text,
          model: MODEL,
          voice: VOICE,
          languageHint: 'en',
          containsStudentRecords: false,
          maxRetries: 6,
          baseRetryMs: 2500,
          minIntervalMs: 1200,
        });
      } catch (err) {
        lastErr = err;
        const msg = err && err.message ? err.message : String(err);
        if (vTry < 2) {
          console.warn(`  [vertex retry ${vTry + 1}/2] ${msg.slice(0, 140)}`);
          await new Promise((r) => setTimeout(r, 4000 * (vTry + 1)));
        }
      }
    }
  }
  if (!res && providers.allowAiStudio && providers.apiKey) {
    res = await GeminiTts.synthesizeGeminiTtsWav({
      text,
      apiKey: providers.apiKey,
      model: MODEL,
      voice: VOICE,
      languageHint: 'en',
      containsStudentRecords: false,
      timeoutMs: 60000,
    });
  }
  if (!res || !res.bytes) {
    throw lastErr || new Error('No Gemini TTS provider succeeded for text: ' + text.slice(0, 40));
  }
  const encoded = wavBufferToMp3DataUri(res.bytes);
  writeJsonAtomic(cachePath, {
    hash,
    model: MODEL,
    voice: VOICE,
    text,
    provider: res.provider || 'gemini',
    mp3Bytes: encoded.mp3Bytes,
    uri: encoded.uri,
  });
  return { uri: encoded.uri, mp3Bytes: encoded.mp3Bytes, provider: res.provider || 'gemini', cached: false };
}

async function main() {
  const dryRun = process.argv.includes('--dry-run');
  const allowAiStudio = process.argv.includes('--allow-aistudio');
  const limitArgIdx = process.argv.indexOf('--limit');
  const limit = limitArgIdx >= 0 ? Number(process.argv[limitArgIdx + 1]) : Infinity;

  const { staticCueItems, companionItems, vocabItems } = buildManifest();
  const all = [...staticCueItems, ...companionItems, ...vocabItems];

  let hasVertex = false;
  try { hasVertex = Boolean(VertexTts.findServiceAccountPath()); } catch (_) {}
  const apiKey = loadApiKeySafely();

  console.log(`Story Trail static Gemini TTS manifest: ${all.length} clips (${staticCueItems.length} cues, ${companionItems.length} companion/tips, ${vocabItems.length} vocab)`);
  console.log(`Providers: vertex=${hasVertex ? 'present' : 'missing'}, apiKey=${apiKey ? 'present' : 'missing'}, model=${MODEL}, voice=${VOICE}`);

  if (dryRun) {
    let cachedCount = 0;
    for (const item of all) {
      if (fs.existsSync(path.join(CACHE_DIR, clipCacheKey(item.text) + '.json'))) cachedCount++;
    }
    console.log(`Dry run complete: ${cachedCount}/${all.length} already cached.`);
    return;
  }

  if (!hasVertex && !apiKey) {
    throw new Error('Neither Vertex GCP SA key nor GEMINI_API_KEY is available.');
  }

  const staticOut = { version: 1, model: MODEL, voice: VOICE, clips: {}, meta: {} };
  const companionOut = { version: 1, model: MODEL, voice: VOICE, clips: {}, meta: {} };
  const vocabOut = { version: 1, model: MODEL, voice: VOICE, vocabDefs: {}, vocabExamples: {}, meta: {} };

  let done = 0;
  let fromCache = 0;
  let generated = 0;
  let totalMp3Bytes = 0;

  for (const item of all) {
    if (done >= limit) break;
    const result = await synthesizeOne(item.text, { hasVertex, apiKey, allowAiStudio });
    done += 1;
    if (result.cached) fromCache += 1;
    else generated += 1;
    totalMp3Bytes += result.mp3Bytes;

    if (item.bucket === 'cues') {
      staticOut.clips[item.id] = result.uri;
      staticOut.meta[item.id] = { text: item.text, bytes: result.mp3Bytes };
    } else if (item.bucket === 'companion') {
      companionOut.clips[item.id] = result.uri;
      companionOut.meta[item.id] = { text: item.text, bytes: result.mp3Bytes };
    } else if (item.bucket === 'vocabDef') {
      vocabOut.vocabDefs[item.id] = result.uri;
      vocabOut.meta[item.id + ':def'] = { text: item.text, bytes: result.mp3Bytes };
    } else if (item.bucket === 'vocabEx') {
      vocabOut.vocabExamples[item.id] = result.uri;
      vocabOut.meta[item.id + ':ex'] = { text: item.text, bytes: result.mp3Bytes };
    }

    if (done % 10 === 0 || done === all.length) {
      console.log(`[${done}/${all.length}] cached=${fromCache} generated=${generated} mp3KB=${Math.round(totalMp3Bytes / 1024)} last=${item.bucket}:${item.id}`);
    }
  }

  if (done === all.length) {
    writeJsonAtomic(OUT_STATIC_CUES, staticOut);
    writeJsonAtomic(OUT_COMPANION, companionOut);
    writeJsonAtomic(OUT_VOCAB_EXTRA, vocabOut);
    console.log('Wrote:',
      path.basename(OUT_STATIC_CUES), `(${Object.keys(staticOut.clips).length} clips)`,
      path.basename(OUT_COMPANION), `(${Object.keys(companionOut.clips).length} clips)`,
      path.basename(OUT_VOCAB_EXTRA), `(${Object.keys(vocabOut.vocabDefs).length} defs + ${Object.keys(vocabOut.vocabExamples).length} exs)`
    );
  } else {
    console.log(`Stopped early at --limit ${limit} (JSON outputs not written until full run completes).`);
  }
}

main().catch((err) => {
  console.error('generate_story_trail_static_tts failed:', err && err.message ? err.message : err);
  process.exit(1);
});
