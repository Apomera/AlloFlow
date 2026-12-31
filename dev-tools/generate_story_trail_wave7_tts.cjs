#!/usr/bin/env node
/**
 * Generate Wave 7 static Gemini TTS (Aoede) audio clips for Story Trail:
 *   dev-tools/story_trail_wave7_cues_en.json (38 clips: 3 breath:* + 35 valley:* from LIVING_VALLEY_AUDIO_LINES)
 *
 * Uses Vertex AI Gemini TTS (`dev-tools/vertex_gemini_tts.cjs`, GCP credits via local SA key),
 * `gemini-3.8-flash-tts`, voice `Aoede`, `ffmpeg -ac 1 -ar 24000 -b:a 48k` -> `data:audio/mpeg;base64,...`,
 * cached in `~/.alloflow/tts-cache/story-trail-wave7/`, FERPA `containsStudentRecords: false`.
 * NEVER logs any API key, private key, or token.
 *
 * Usage:
 *   node dev-tools/generate_story_trail_wave7_tts.cjs
 *   node dev-tools/generate_story_trail_wave7_tts.cjs --dry-run
 *   node dev-tools/generate_story_trail_wave7_tts.cjs --limit 3
 */
'use strict';

const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..');
const ENGINE_FILE = path.join(ROOT, 'packets_story_trail.js');
const CACHE_DIR = path.join(os.homedir(), '.alloflow', 'tts-cache', 'story-trail-wave7');
const OUT_FILE = path.join(__dirname, 'story_trail_wave7_cues_en.json');

const MODEL = 'gemini-3.8-flash-tts';
const VOICE = 'Aoede';
const MP3_BITRATE = '48k';
const SAMPLE_RATE = 24000;

const VertexTts = require(path.join(__dirname, 'vertex_gemini_tts.cjs'));

const BREATH_CLIPS = [
  { id: 'breath:in', group: 'breath', text: 'Breathe in slowly.' },
  { id: 'breath:hold', group: 'breath', text: 'Hold gently.' },
  { id: 'breath:out', group: 'breath', text: 'Breathe out slowly.' },
];

function buildManifest() {
  const api = require(ENGINE_FILE);
  const valleyMap = api && api.LIVING_VALLEY_AUDIO_LINES;
  if (!valleyMap || typeof valleyMap !== 'object' || !Object.keys(valleyMap).length) {
    throw new Error('Could not load LIVING_VALLEY_AUDIO_LINES from packets_story_trail.js');
  }
  const items = [...BREATH_CLIPS];
  for (const key of Object.keys(valleyMap)) {
    const text = String(valleyMap[key] || '').trim();
    if (!text) throw new Error('Empty Living Valley text for key: ' + key);
    items.push({ id: 'valley:' + key, group: 'valley', text });
  }
  return items;
}

function clipCacheKey(text) {
  return crypto.createHash('sha256').update(`${MODEL}|${VOICE}|${MP3_BITRATE}|${text}`).digest('hex').slice(0, 24);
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

function wavBufferToMp3DataUri(wavBuf) {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'st-w7-tts-'));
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
    if (!durationMs) durationMs = parseWavDurationMs(wavBuf) || Math.round((mp3Buf.length / 6000) * 1000);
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

async function synthesizeOne(text) {
  fs.mkdirSync(CACHE_DIR, { recursive: true });
  const hash = clipCacheKey(text);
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
  if (!res || !res.bytes) {
    throw lastErr || new Error('Vertex Gemini TTS failed for text: ' + text.slice(0, 40));
  }
  const encoded = wavBufferToMp3DataUri(res.bytes);
  writeJsonAtomic(cachePath, {
    hash,
    model: MODEL,
    voice: VOICE,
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

  const manifest = buildManifest();
  const breathCount = manifest.filter((c) => c.group === 'breath').length;
  const valleyCount = manifest.filter((c) => c.group === 'valley').length;

  let hasVertex = false;
  try { hasVertex = Boolean(VertexTts.findServiceAccountPath()); } catch (_) {}

  console.log(`Story Trail Wave 7 Gemini TTS manifest: ${manifest.length} clips (${breathCount} breath, ${valleyCount} valley)`);
  console.log(`Provider: vertex=${hasVertex ? 'present' : 'missing'}, model=${MODEL}, voice=${VOICE}`);

  if (dryRun) {
    let cachedCount = 0;
    for (const item of manifest) {
      if (fs.existsSync(path.join(CACHE_DIR, clipCacheKey(item.text) + '.json'))) cachedCount++;
    }
    console.log(`Dry run complete: ${cachedCount}/${manifest.length} already cached.`);
    return;
  }

  if (!hasVertex) {
    throw new Error('Vertex GCP Service Account key not found.');
  }

  const out = { version: 1, model: MODEL, voice: VOICE, clips: {}, meta: {} };

  let done = 0;
  let fromCache = 0;
  let generated = 0;
  let totalMp3Bytes = 0;

  for (const item of manifest) {
    if (done >= limit) break;
    const result = await synthesizeOne(item.text);
    done += 1;
    if (result.cached) fromCache += 1;
    else generated += 1;
    totalMp3Bytes += result.mp3Bytes;

    out.clips[item.id] = result.uri;
    out.meta[item.id] = {
      group: item.group,
      text: item.text,
      bytes: result.mp3Bytes,
      ms: result.durationMs,
    };

    if (done % 10 === 0 || done === manifest.length) {
      console.log(`[${done}/${manifest.length}] cached=${fromCache} generated=${generated} mp3KB=${Math.round(totalMp3Bytes / 1024)} last=${item.id}`);
    }
  }

  if (done === manifest.length) {
    writeJsonAtomic(OUT_FILE, out);
    console.log('Wrote:', path.basename(OUT_FILE), `(${Object.keys(out.clips).length} clips, ${Math.round(totalMp3Bytes / 1024)} KB MP3)`);
  } else {
    console.log(`Stopped early at --limit ${limit} (JSON output not written until full run completes).`);
  }
}

if (require.main === module) {
  main().catch((err) => {
    console.error('generate_story_trail_wave7_tts failed:', err && err.message ? err.message : err);
    process.exit(1);
  });
}

module.exports = { BREATH_CLIPS, buildManifest, OUT_FILE };
