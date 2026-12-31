#!/usr/bin/env node
/**
 * Generate Wave 6 static Gemini TTS (Aoede) audio clips for Story Trail:
 *   dev-tools/story_trail_wave6_cues_en.json (24 clips: 4 retell:* + 20 mouth:*)
 *
 * Uses Vertex AI Gemini TTS (`dev-tools/vertex_gemini_tts.cjs`, GCP credits via local SA key),
 * `gemini-3.8-flash-tts`, voice `Aoede`, `ffmpeg -ac 1 -ar 24000 -b:a 48k` -> `data:audio/mpeg;base64,...`,
 * cached in `~/.alloflow/tts-cache/story-trail-wave6/`, FERPA `containsStudentRecords: false`.
 * NEVER logs any API key, private key, or token.
 *
 * Usage:
 *   node dev-tools/generate_story_trail_wave6_tts.cjs
 *   node dev-tools/generate_story_trail_wave6_tts.cjs --dry-run
 *   node dev-tools/generate_story_trail_wave6_tts.cjs --limit 3
 */
'use strict';

const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const CACHE_DIR = path.join(os.homedir(), '.alloflow', 'tts-cache', 'story-trail-wave6');
const OUT_FILE = path.join(__dirname, 'story_trail_wave6_cues_en.json');

const MODEL = 'gemini-3.8-flash-tts';
const VOICE = 'Aoede';
const MP3_BITRATE = '48k';
const SAMPLE_RATE = 24000;

const VertexTts = require(path.join(__dirname, 'vertex_gemini_tts.cjs'));

const WAVE6_CLIPS = [
  // 4 Core-Word Retell starter frames
  { id: 'retell:first', group: 'retell', text: 'First, tell who was there and how the story started.' },
  { id: 'retell:changed', group: 'retell', text: 'Next, tell what changed or what problem happened.' },
  { id: 'retell:because', group: 'retell', text: 'Because — tell why that happened in the story.' },
  { id: 'retell:helped', group: 'retell', text: 'Finally, tell who helped and how the story ended.' },

  // 20 Phonics Articulatory Mouth & Airflow Cues (canonical keys)
  { id: 'mouth:sh', group: 'mouth', text: 'Round your lips slightly and blow a soft, quiet stream of air — shhh, with your voice turned off.' },
  { id: 'mouth:ch', group: 'mouth', text: 'Touch the tip of your tongue behind your top teeth, then push a quick burst of air — ch, with your voice off.' },
  { id: 'mouth:th', group: 'mouth', text: 'Place the very tip of your tongue gently between your front teeth and blow air softly over it.' },
  { id: 'mouth:wh', group: 'mouth', text: 'Round your lips into a tiny circle, then glide them open as you blow a smooth puff of air.' },
  { id: 'mouth:ng', group: 'mouth', text: 'Lift the back of your tongue to the soft roof of your mouth and let your voice hum gently through your nose.' },
  { id: 'mouth:ck', group: 'mouth', text: 'Raise the back of your tongue to tap the roof of your mouth and release one crisp, unvoiced pop of air.' },
  { id: 'mouth:ai', group: 'mouth', text: 'Start with your mouth relaxed and open, then glide your lips slightly wider to say the long A name.' },
  { id: 'mouth:ee', group: 'mouth', text: 'Pull your lips back into a gentle smile with your tongue high in front to hold the long E sound.' },
  { id: 'mouth:oa', group: 'mouth', text: 'Open your mouth and round your lips into a smooth circle to say the long O name.' },
  { id: 'mouth:oo', group: 'mouth', text: 'Push your lips forward into a small, tight circle and let your voice glide smoothly through the middle.' },
  { id: 'mouth:ar', group: 'mouth', text: 'Open your jaw wide like a yawn, then curl the tip of your tongue slightly back for the R glide.' },
  { id: 'mouth:er', group: 'mouth', text: 'Keep your mouth relaxed and pull the middle of your tongue gently back and up for the smooth R sound.' },
  { id: 'mouth:ir', group: 'mouth', text: 'Relax your lips and lift the middle of your tongue gently back, just like E-R, for a steady R sound.' },
  { id: 'mouth:or', group: 'mouth', text: 'Round your lips gently forward, then pull your tongue slightly back to blend smoothly into the R sound.' },
  { id: 'mouth:ur', group: 'mouth', text: 'Keep your mouth soft and pull the middle of your tongue gently up and back for a smooth R sound.' },
  { id: 'mouth:oi', group: 'mouth', text: 'Start with rounded lips like O, then quickly glide your lips into a gentle smile like E.' },
  { id: 'mouth:ou', group: 'mouth', text: 'Open your mouth wide like ah, then smoothly round your lips forward into a small circle.' },
  { id: 'mouth:ow', group: 'mouth', text: 'Glide smoothly between an open ah and a rounded circle, or hold a clean round long O depending on the word.' },
  { id: 'mouth:vce', group: 'mouth', text: 'Notice the silent E at the end — it stays quiet and helps the earlier vowel say its own long letter name.' },
  { id: 'mouth:blend', group: 'mouth', text: 'Say each consonant sound smoothly right next to the other without adding an extra uh sound in between.' },
];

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
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'st-w6-tts-'));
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

  const retellCount = WAVE6_CLIPS.filter((c) => c.group === 'retell').length;
  const mouthCount = WAVE6_CLIPS.filter((c) => c.group === 'mouth').length;

  let hasVertex = false;
  try { hasVertex = Boolean(VertexTts.findServiceAccountPath()); } catch (_) {}

  console.log(`Story Trail Wave 6 Gemini TTS manifest: ${WAVE6_CLIPS.length} clips (${retellCount} retell, ${mouthCount} mouth)`);
  console.log(`Provider: vertex=${hasVertex ? 'present' : 'missing'}, model=${MODEL}, voice=${VOICE}`);

  if (dryRun) {
    let cachedCount = 0;
    for (const item of WAVE6_CLIPS) {
      if (fs.existsSync(path.join(CACHE_DIR, clipCacheKey(item.text) + '.json'))) cachedCount++;
    }
    console.log(`Dry run complete: ${cachedCount}/${WAVE6_CLIPS.length} already cached.`);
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

  for (const item of WAVE6_CLIPS) {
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

    if (done % 6 === 0 || done === WAVE6_CLIPS.length) {
      console.log(`[${done}/${WAVE6_CLIPS.length}] cached=${fromCache} generated=${generated} mp3KB=${Math.round(totalMp3Bytes / 1024)} last=${item.id}`);
    }
  }

  if (done === WAVE6_CLIPS.length) {
    writeJsonAtomic(OUT_FILE, out);
    console.log('Wrote:', path.basename(OUT_FILE), `(${Object.keys(out.clips).length} clips, ${Math.round(totalMp3Bytes / 1024)} KB MP3)`);
  } else {
    console.log(`Stopped early at --limit ${limit} (JSON output not written until full run completes).`);
  }
}

if (require.main === module) {
  main().catch((err) => {
    console.error('generate_story_trail_wave6_tts failed:', err && err.message ? err.message : err);
    process.exit(1);
  });
}

module.exports = { WAVE6_CLIPS, OUT_FILE };
