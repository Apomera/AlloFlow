#!/usr/bin/env node
/**
 * Generate Wave 10 static Gemini TTS (Aoede) audio clips for Story Trail:
 *   dev-tools/story_trail_glossary_en.json (all 195 STORY_GLOSSARY entries: gl:<word> -> "<word>. <def>")
 *
 * Uses Vertex AI Gemini TTS (`dev-tools/vertex_gemini_tts.cjs`, GCP credits via local SA key),
 * `gemini-3.8-flash-tts`, voice `Aoede`, `ffmpeg -ac 1 -ar 24000 -b:a 32k` -> `data:audio/mpeg;base64,...`,
 * cached in `~/.alloflow/tts-cache/story-trail-wave10/`, FERPA `containsStudentRecords: false`.
 * NEVER logs any API key, private key, or token.
 *
 * Usage:
 *   node dev-tools/generate_story_trail_wave10_tts.cjs
 *   node dev-tools/generate_story_trail_wave10_tts.cjs --dry-run
 *   node dev-tools/generate_story_trail_wave10_tts.cjs --limit 5
 */
'use strict';

const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..');
const ENGINE_FILE = path.join(ROOT, 'packets_story_trail.js');
const CACHE_DIR = path.join(os.homedir(), '.alloflow', 'tts-cache', 'story-trail-wave10');
const OUT_FILE = path.join(__dirname, 'story_trail_glossary_en.json');

const MODEL = 'gemini-3.8-flash-tts';
const VOICE = 'Aoede';
// 32k mono 24kHz MP3 keeps all 195 glossary clips around ~4.0-4.8 MiB (well under the 8 MiB pack cap).
const DEFAULT_BITRATE = '32k';
const SAMPLE_RATE = 24000;

const VertexTts = require(path.join(__dirname, 'vertex_gemini_tts.cjs'));

function buildManifest() {
  const api = require(ENGINE_FILE);
  if (api && api.STORY_GLOSSARY_AUDIO_LINES && Object.keys(api.STORY_GLOSSARY_AUDIO_LINES).length) {
    return Object.keys(api.STORY_GLOSSARY_AUDIO_LINES).map((key) => ({
      id: key,
      word: key.replace(/^gl:/, ''),
      text: String(api.STORY_GLOSSARY_AUDIO_LINES[key] || '').trim(),
    }));
  }
  const src = fs.readFileSync(ENGINE_FILE, 'utf8');
  const m = src.match(/var STORY_GLOSSARY = (\{[\s\S]*?\n  \});/);
  if (!m) throw new Error('Could not locate STORY_GLOSSARY in packets_story_trail.js');
  const glossary = Function('return ' + m[1])();
  const items = [];
  for (const word of Object.keys(glossary)) {
    const cleanWord = String(word).trim().toLowerCase();
    const entry = glossary[word];
    const rawDef = String(typeof entry === 'string' ? entry : (entry && entry.def) || '').trim();
    if (!cleanWord || !rawDef) continue;
    const defWithPunct = /[.!?]$/.test(rawDef) ? rawDef : (rawDef + '.');
    items.push({ id: 'gl:' + cleanWord, word: cleanWord, text: cleanWord + '. ' + defWithPunct });
  }
  return items;
}

function clipCacheKey(text, bitrate) {
  return crypto.createHash('sha256').update(`${MODEL}|${VOICE}|${bitrate}|${text}`).digest('hex').slice(0, 24);
}

function parseWavDurationMs(wavBuf) {
  if (!wavBuf || wavBuf.length < 44) return 0;
  try {
    const sampleRate = wavBuf.readUInt32LE(24) || SAMPLE_RATE;
    const byteRate = wavBuf.readUInt32LE(28) || (sampleRate * 2);
    let offset = 12;
    while (offset + 8 <= wavBuf.length) {
      const id = wavBuf.toString('ascii', offset, offset + 4);
      const size = wavBuf.readUInt32LE(offset + 4);
      if (id === 'data') {
        return Math.max(250, Math.round((size / byteRate) * 1000));
      }
      offset += 8 + size + (size % 2);
    }
  } catch (_) {}
  return 0;
}

function wavBufferToMp3DataUri(wavBuf, bitrate) {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'st-w10-tts-'));
  const inWav = path.join(tmpDir, 'in.wav');
  const outMp3 = path.join(tmpDir, 'out.mp3');
  try {
    fs.writeFileSync(inWav, wavBuf);
    execFileSync('ffmpeg', [
      '-y', '-loglevel', 'error',
      '-i', inWav,
      '-ac', '1',
      '-ar', String(SAMPLE_RATE),
      '-b:a', bitrate,
      outMp3,
    ], { stdio: 'pipe' });
    const mp3Buf = fs.readFileSync(outMp3);
    if (!mp3Buf || mp3Buf.length < 300) {
      throw new Error('Encoded MP3 unexpectedly small (' + (mp3Buf ? mp3Buf.length : 0) + ' bytes)');
    }
    let durationMs = 0;
    try {
      const probe = execFileSync('ffprobe', [
        '-v', 'error',
        '-show_entries', 'format=duration',
        '-of', 'default=nw=1:nk=1',
        outMp3,
      ], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
      const sec = Number(probe);
      if (Number.isFinite(sec) && sec > 0) durationMs = Math.round(sec * 1000);
    } catch (_) {}
    if (!durationMs) durationMs = parseWavDurationMs(wavBuf) || Math.round((mp3Buf.length / 4000) * 1000);
    return {
      uri: 'data:audio/mpeg;base64,' + mp3Buf.toString('base64'),
      mp3Bytes: mp3Buf.length,
      durationMs,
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

async function synthesizeOne(text, bitrate) {
  fs.mkdirSync(CACHE_DIR, { recursive: true });
  const hash = clipCacheKey(text, bitrate);
  const cachePath = path.join(CACHE_DIR, hash + '.json');
  if (fs.existsSync(cachePath)) {
    try {
      const cached = JSON.parse(fs.readFileSync(cachePath, 'utf8'));
      if (cached && typeof cached.uri === 'string' && cached.uri.startsWith('data:audio/mpeg;base64,') && cached.durationMs > 0) {
        return {
          uri: cached.uri,
          mp3Bytes: cached.mp3Bytes || 0,
          durationMs: cached.durationMs,
          cached: true,
        };
      }
    } catch (_) {}
  }

  let res = null;
  let lastErr = null;
  for (let vTry = 0; vTry < 4 && !res; vTry++) {
    try {
      res = await VertexTts.synthesizeVertexGeminiTtsWav({
        text,
        model: MODEL,
        voice: VOICE,
        languageHint: 'en',
        containsStudentRecords: false,
        maxRetries: 6,
        baseRetryMs: 2500,
        minIntervalMs: 1800,
      });
    } catch (err) {
      lastErr = err;
      const msg = err && err.message ? err.message : String(err);
      if (vTry < 3) {
        console.warn(`  [vertex retry ${vTry + 1}/3] ${msg.slice(0, 140)}`);
        await new Promise((r) => setTimeout(r, 4000 * (vTry + 1)));
      }
    }
  }
  if (!res || !res.bytes) {
    throw lastErr || new Error('Vertex Gemini TTS failed for text: ' + text.slice(0, 40));
  }
  const encoded = wavBufferToMp3DataUri(res.bytes, bitrate);
  writeJsonAtomic(cachePath, {
    hash,
    model: MODEL,
    voice: VOICE,
    bitrate,
    text,
    provider: res.provider || 'vertex-gemini',
    mp3Bytes: encoded.mp3Bytes,
    durationMs: encoded.durationMs,
    uri: encoded.uri,
  });
  return {
    uri: encoded.uri,
    mp3Bytes: encoded.mp3Bytes,
    durationMs: encoded.durationMs,
    cached: false,
  };
}

async function main() {
  const dryRun = process.argv.includes('--dry-run');
  const limitArgIdx = process.argv.indexOf('--limit');
  const limit = limitArgIdx >= 0 ? Number(process.argv[limitArgIdx + 1]) : Infinity;
  const brIdx = process.argv.indexOf('--bitrate');
  const bitrate = brIdx >= 0 && process.argv[brIdx + 1] ? String(process.argv[brIdx + 1]) : DEFAULT_BITRATE;

  const manifest = buildManifest();

  let hasVertex = false;
  try { hasVertex = Boolean(VertexTts.findServiceAccountPath()); } catch (_) {}

  console.log(`Story Trail Wave 10 Gemini TTS manifest: ${manifest.length} STORY_GLOSSARY clips`);
  console.log(`Provider: vertex=${hasVertex ? 'present' : 'missing'}, model=${MODEL}, voice=${VOICE}, bitrate=${bitrate}`);

  if (dryRun) {
    let cachedCount = 0;
    for (const item of manifest) {
      if (fs.existsSync(path.join(CACHE_DIR, clipCacheKey(item.text, bitrate) + '.json'))) cachedCount++;
    }
    console.log(`Dry run complete: ${cachedCount}/${manifest.length} already cached.`);
    return;
  }

  if (!hasVertex) {
    throw new Error('Vertex GCP Service Account key not found.');
  }

  const targetList = manifest.slice(0, Number.isFinite(limit) ? limit : manifest.length);
  const results = new Array(targetList.length);
  let cursor = 0;
  let done = 0;
  let fromCache = 0;
  let generated = 0;
  let totalMp3Bytes = 0;

  async function worker() {
    while (true) {
      const idx = cursor++;
      if (idx >= targetList.length) break;
      const item = targetList[idx];
      const res = await synthesizeOne(item.text, bitrate);
      results[idx] = { item, res };
      done += 1;
      if (res.cached) fromCache += 1;
      else generated += 1;
      totalMp3Bytes += res.mp3Bytes;
      if (done % 15 === 0 || done === targetList.length) {
        const avgB = totalMp3Bytes / done;
        const projMB = ((avgB * manifest.length * 1.34) / (1024 * 1024)).toFixed(2);
        console.log(`[${done}/${targetList.length}] cached=${fromCache} generated=${generated} mp3KB=${Math.round(totalMp3Bytes / 1024)} projPackMB=${projMB} last=${item.id}`);
      }
    }
  }

  await Promise.all([worker(), worker()]);

  if (targetList.length === manifest.length) {
    const out = { version: 1, model: MODEL, voice: VOICE, bitrate, clips: {}, meta: {} };
    for (const { item, res } of results) {
      out.clips[item.id] = res.uri;
      out.meta[item.id] = {
        word: item.word,
        text: item.text,
        bytes: res.mp3Bytes,
        ms: res.durationMs,
      };
    }
    writeJsonAtomic(OUT_FILE, out);
    console.log('Wrote:', path.basename(OUT_FILE), `(${Object.keys(out.clips).length} clips, ${Math.round(totalMp3Bytes / 1024)} KB MP3)`);
  } else {
    console.log(`Stopped early at --limit ${limit} (JSON output not written until full run completes).`);
  }
}

if (require.main === module) {
  main().catch((err) => {
    console.error('generate_story_trail_wave10_tts failed:', err && err.message ? err.message : err);
    process.exit(1);
  });
}

module.exports = { buildManifest, OUT_FILE };
