#!/usr/bin/env node
'use strict';

/**
 * Reading Studio & ORF Fluency Model — Build-Time Studio Audio Generator & Verifier
 *
 * Generates 48 compact, loudness-normalized mono MP3 clips using Google Cloud TTS
 * Chirp3-HD voices (authenticated strictly at runtime via GOOGLE_APPLICATION_CREDENTIALS):
 *   1. 30 PHS PowerUp Hi-Lo Teen Passages -> `phs_hilo_audio/<id>.mp3` + `manifest.json`
 *   2. 18 Grades 1-6 Seasonal ORF Benchmark Passages -> `orf_model_audio/<id>.mp3` + `manifest.json`
 *
 * Security invariants:
 * - Reads GCP Service Account JSON strictly at runtime from
 *   `process.env.GOOGLE_APPLICATION_CREDENTIALS` or `~/.alloflow/vertex-sa.json`.
 * - Never logs, copies, embeds, or persists private keys, JWTs, project IDs,
 *   local paths, or service-account emails.
 * - `--check` runs 100% offline with zero credentials or network access.
 *
 * Usage:
 *   node dev-tools/build_reading_studio_audio.cjs            # synthesize missing/changed + 3-way mirror
 *   node dev-tools/build_reading_studio_audio.cjs --check    # offline verify 48 MP3s + manifests + 3-way mirrors
 *   node dev-tools/build_reading_studio_audio.cjs --force    # regenerate all 48 clips
 *   node dev-tools/build_reading_studio_audio.cjs --no-mirror
 */

const crypto = require('node:crypto');
const dns = require('node:dns');
const fs = require('node:fs');
const net = require('node:net');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');
const { execFile } = require('node:child_process');
const { promisify } = require('node:util');
const execFileAsync = promisify(execFile);

try { dns.setDefaultResultOrder('ipv4first'); } catch (_) {}
try { if (typeof net.setDefaultAutoSelectFamily === 'function') net.setDefaultAutoSelectFamily(false); } catch (_) {}

const ROOT = path.resolve(__dirname, '..');
const HILO_DIR = path.join(ROOT, 'phs_hilo_audio');
const ORF_DIR = path.join(ROOT, 'orf_model_audio');
const PUBLIC_ROOT = path.join(ROOT, 'desktop', 'web-app', 'public');
const BUILD_ROOT = path.join(ROOT, 'desktop', 'web-app', 'build');

const TTS_API_BASE = 'https://texttospeech.googleapis.com/v1';
const OAUTH_TOKEN_URL = 'https://oauth2.googleapis.com/token';
const ALLOWED_OAUTH_HOSTS = new Set(['oauth2.googleapis.com', 'www.googleapis.com']);
const CLOUD_TTS_SCOPE = 'https://www.googleapis.com/auth/cloud-platform';
const DEFAULT_SA_PATHS = [path.join(os.homedir(), '.alloflow', 'vertex-sa.json')];

const BITRATE = '32k';
const SAMPLE_RATE = 24000;
const LOUDNORM_FILTER = 'loudnorm=I=-16:TP=-1.5:LRA=11';
const MIN_MP3_BYTES = 2048;
const CONCURRENCY = 5;

const HILO_VOICES = Object.freeze([
  'en-US-Chirp3-HD-Charon',
  'en-US-Chirp3-HD-Kore',
  'en-US-Chirp3-HD-Zephyr',
  'en-US-Chirp3-HD-Puck',
  'en-US-Chirp3-HD-Fenrir',
  'en-US-Chirp3-HD-Leda',
]);

const ORF_VOICES_BY_GRADE = Object.freeze({
  '1': 'en-US-Chirp3-HD-Aoede',
  '2': 'en-US-Chirp3-HD-Leda',
  '3': 'en-US-Chirp3-HD-Kore',
  '4': 'en-US-Chirp3-HD-Orus',
  '5': 'en-US-Chirp3-HD-Zephyr',
  '6': 'en-US-Chirp3-HD-Charon',
});

const FALLBACK_VOICES = Object.freeze(['en-US-Neural2-F', 'en-US-Wavenet-F', 'en-US-Standard-F']);

function sha256Hex(data) {
  return crypto.createHash('sha256').update(data).digest('hex');
}

function sha256File(filePath) {
  return sha256Hex(fs.readFileSync(filePath));
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, Math.max(0, ms)));
}

function base64Url(input) {
  const buf = Buffer.isBuffer(input) ? input : Buffer.from(String(input), 'utf8');
  return buf.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function writeAtomic(targetPath, data) {
  fs.mkdirSync(path.dirname(targetPath), { recursive: true });
  const tmp = `${targetPath}.${process.pid}.${crypto.randomBytes(4).toString('hex')}.tmp`;
  try {
    fs.writeFileSync(tmp, data);
    fs.renameSync(tmp, targetPath);
  } catch (err) {
    try { fs.unlinkSync(tmp); } catch (_) {}
    throw err;
  }
}

function isValidMp3Buffer(buf) {
  if (!Buffer.isBuffer(buf) || buf.length < MIN_MP3_BYTES) return false;
  if (buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0) return true;
  if (buf.length > 10 && buf.toString('ascii', 0, 3) === 'ID3') return true;
  return false;
}

function wrapPcm16MonoToWav(pcmBytes, sampleRate = 24000) {
  let pcm = Buffer.isBuffer(pcmBytes) ? pcmBytes : Buffer.from(pcmBytes || []);
  if (pcm.length % 2 === 1) pcm = pcm.subarray(0, pcm.length - 1);
  const rate = Number.isFinite(sampleRate) && sampleRate > 0 ? Math.round(sampleRate) : 24000;
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(pcm.length + 36, 4);
  header.write('WAVEfmt ', 8);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22);
  header.writeUInt32LE(rate, 24);
  header.writeUInt32LE(rate * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write('data', 36);
  header.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([header, pcm]);
}

function loadHiLoPassages() {
  const pu = require(path.join(ROOT, 'packets_pathway_powerup.js'));
  if (!pu || !Array.isArray(pu.HILO_PASSAGES) || pu.HILO_PASSAGES.length !== 30) {
    throw new Error(`Expected 30 HILO_PASSAGES in packets_pathway_powerup.js, got ${pu && pu.HILO_PASSAGES ? pu.HILO_PASSAGES.length : 0}.`);
  }
  return pu.HILO_PASSAGES.map((p, idx) => {
    const cleanSentences = (p.sentences || []).map((s) => String(s || '').trim()).filter(Boolean);
    const text = `${String(p.title || '').trim()}. ${cleanSentences.join(' ')}`.replace(/\s+/g, ' ').trim();
    const voice = HILO_VOICES[idx % HILO_VOICES.length];
    return {
      bank: 'phs_hilo_audio',
      dir: HILO_DIR,
      id: p.id,
      file: `${p.id}.mp3`,
      title: p.title,
      step: p.step,
      track: p.track,
      wordCount: p.wordCount,
      languageCode: 'en-US',
      voice,
      text,
      textSha256: sha256Hex(text),
      sourceHash: sha256Hex(JSON.stringify({ id: p.id, voice, text, bitrate: BITRATE, sampleRate: SAMPLE_RATE })),
    };
  });
}

function loadBenchmarkOrfPassages() {
  const code = fs.readFileSync(path.join(ROOT, 'packets-literacy-cbm.js'), 'utf8');
  const startIdx = code.indexOf('var HASBROUCK_TINDAL_50TH =');
  const endIdx = code.indexOf('function findBenchmarkPassage(', startIdx);
  if (startIdx < 0 || endIdx <= startIdx) {
    throw new Error('Could not locate BENCHMARK_ORF_PASSAGES block in packets-literacy-cbm.js.');
  }
  const snippet = `${code.slice(startIdx, endIdx)}\nmodule.exports = BENCHMARK_ORF_PASSAGES;`;
  const sandbox = { module: { exports: [] }, Object, String, Array };
  vm.runInNewContext(snippet, sandbox, { filename: 'packets-literacy-cbm.passages.js' });
  const passages = sandbox.module.exports;
  if (!Array.isArray(passages) || passages.length !== 18) {
    throw new Error(`Expected 18 BENCHMARK_ORF_PASSAGES in packets-literacy-cbm.js, got ${Array.isArray(passages) ? passages.length : 0}.`);
  }
  return passages.map((p) => {
    const text = `${String(p.title || '').trim()}. ${String(p.text || '').trim()}`.replace(/\s+/g, ' ').trim();
    const voice = ORF_VOICES_BY_GRADE[String(p.grade)] || 'en-US-Chirp3-HD-Aoede';
    return {
      bank: 'orf_model_audio',
      dir: ORF_DIR,
      id: p.id,
      file: `${p.id}.mp3`,
      title: p.title,
      grade: p.grade,
      form: p.form,
      season: p.season,
      wordCount: p.wordCount,
      hasbrouckTindal50th: p.hasbrouckTindal50th,
      languageCode: 'en-US',
      voice,
      text,
      textSha256: sha256Hex(text),
      sourceHash: sha256Hex(JSON.stringify({ id: p.id, voice, text, bitrate: BITRATE, sampleRate: SAMPLE_RATE })),
    };
  });
}

function loadServiceAccount() {
  const candidates = [process.env.GOOGLE_APPLICATION_CREDENTIALS || '', ...DEFAULT_SA_PATHS].filter(Boolean);
  for (const filePath of candidates) {
    if (!fs.existsSync(filePath)) continue;
    const ls = fs.lstatSync(filePath);
    if (ls.isSymbolicLink() || !ls.isFile() || ls.size < 200 || ls.size > 32768) continue;
    const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    if (parsed && parsed.type === 'service_account' && parsed.client_email && parsed.private_key) {
      return {
        clientEmail: parsed.client_email,
        privateKey: parsed.private_key,
        tokenUri: parsed.token_uri || OAUTH_TOKEN_URL,
      };
    }
  }
  throw new Error('Authorized GCP service account JSON not found. Set GOOGLE_APPLICATION_CREDENTIALS or place key at ~/.alloflow/vertex-sa.json.');
}

function assertAllowedTokenUri(rawUri) {
  const parsed = new URL(String(rawUri || OAUTH_TOKEN_URL).trim());
  if (parsed.protocol !== 'https:' || (parsed.port && parsed.port !== '443')) {
    throw new Error('OAuth2 token_uri must use HTTPS port 443.');
  }
  const host = parsed.hostname.toLowerCase().replace(/\.+$/, '');
  if (!ALLOWED_OAUTH_HOSTS.has(host)) throw new Error(`Untrusted OAuth2 token_uri host: ${host}`);
  return parsed.toString();
}

let cachedOAuth = { token: '', expiresAtMs: 0, inflight: null };
async function getAccessToken(sa) {
  const now = Date.now();
  if (cachedOAuth.token && now < cachedOAuth.expiresAtMs - 120000) return cachedOAuth.token;
  if (cachedOAuth.inflight) return cachedOAuth.inflight;
  cachedOAuth.inflight = (async () => {
    const iat = Math.floor(Date.now() / 1000);
    const exp = iat + 3600;
    const tokenUri = assertAllowedTokenUri(sa.tokenUri);
    const header = base64Url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
    const claim = base64Url(JSON.stringify({ iss: sa.clientEmail, scope: CLOUD_TTS_SCOPE, aud: tokenUri, iat, exp }));
    const signingInput = `${header}.${claim}`;
    const signer = crypto.createSign('RSA-SHA256');
    signer.update(signingInput);
    signer.end();
    const assertion = `${signingInput}.${base64Url(signer.sign(sa.privateKey))}`;

    let lastErr = null;
    try {
      for (let attempt = 1; attempt <= 4; attempt += 1) {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(new Error('OAuth2 timed out')), 20000);
        try {
          const res = await fetch(tokenUri, {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: `grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=${encodeURIComponent(assertion)}`,
            redirect: 'error',
            credentials: 'omit',
            signal: controller.signal,
          });
          const data = await res.json();
          if (!res.ok || !data || !data.access_token) throw new Error(`OAuth2 token exchange failed (HTTP ${res.status})`);
          cachedOAuth.token = data.access_token;
          cachedOAuth.expiresAtMs = Date.now() + Math.max(300, Number(data.expires_in) || 3600) * 1000;
          return cachedOAuth.token;
        } catch (err) {
          lastErr = err;
          if (attempt < 4) await sleep(600 * attempt);
        } finally {
          clearTimeout(timer);
        }
      }
      throw lastErr;
    } finally {
      cachedOAuth.inflight = null;
    }
  })();
  return cachedOAuth.inflight;
}

let pacerNextAllowedMs = 0;
let pacerChain = Promise.resolve();
function acquirePaceSlot() {
  const prev = pacerChain;
  let release;
  pacerChain = new Promise((r) => { release = r; });
  return prev.then(async () => {
    try {
      const wait = pacerNextAllowedMs - Date.now();
      if (wait > 0) await sleep(wait);
      pacerNextAllowedMs = Math.max(pacerNextAllowedMs, Date.now()) + 320;
    } finally {
      release();
    }
  });
}

async function fetchAvailableVoices(sa) {
  const token = await getAccessToken(sa);
  const res = await fetch(`${TTS_API_BASE}/voices?languageCode=en-US`, {
    headers: { Authorization: `Bearer ${token}` },
    redirect: 'error',
    credentials: 'omit',
  });
  const data = await res.json();
  if (!res.ok || !Array.isArray(data.voices)) throw new Error(`Cloud TTS /v1/voices failed (HTTP ${res.status})`);
  return new Set(data.voices.map((v) => v && v.name).filter(Boolean));
}

async function synthesizeWav(sa, clip, voiceName) {
  let lastErr = null;
  for (let attempt = 1; attempt <= 6; attempt += 1) {
    await acquirePaceSlot();
    const token = await getAccessToken(sa);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(new Error('Cloud TTS request timed out')), 45000);
    try {
      const res = await fetch(`${TTS_API_BASE}/text:synthesize`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          input: { text: clip.text },
          voice: { languageCode: clip.languageCode, name: voiceName },
          audioConfig: { audioEncoding: 'LINEAR16', sampleRateHertz: SAMPLE_RATE },
        }),
        redirect: 'error',
        credentials: 'omit',
        signal: controller.signal,
      });
      const raw = await res.text();
      let data = null;
      try { data = raw ? JSON.parse(raw) : null; } catch (_) {}
      if (!res.ok) {
        const err = new Error(`Cloud TTS HTTP ${res.status}: ${(data && data.error && data.error.message) || raw.slice(0, 200)}`);
        err.status = res.status;
        throw err;
      }
      if (!data || !data.audioContent) throw new Error('Empty audioContent');
      let bytes = Buffer.from(data.audioContent, 'base64');
      if (bytes.length >= 4 && bytes.toString('ascii', 0, 4) !== 'RIFF') bytes = wrapPcm16MonoToWav(bytes, SAMPLE_RATE);
      return bytes;
    } catch (err) {
      lastErr = err;
      const waitMs = (err && err.status === 429) ? (4000 * attempt) : (900 * attempt);
      if (attempt < 6) await sleep(waitMs);
    } finally {
      clearTimeout(timer);
    }
  }
  throw lastErr;
}

async function encodeLoudnormMp3(wavBuf, outPath) {
  const tmpWav = `${outPath}.${process.pid}.${crypto.randomBytes(4).toString('hex')}.wav`;
  const tmpMp3 = `${outPath}.${process.pid}.${crypto.randomBytes(4).toString('hex')}.mp3`;
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  try {
    fs.writeFileSync(tmpWav, wavBuf);
    await execFileAsync('ffmpeg', [
      '-y', '-v', 'error', '-nostdin', '-i', tmpWav,
      '-af', LOUDNORM_FILTER, '-ac', '1', '-ar', String(SAMPLE_RATE),
      '-codec:a', 'libmp3lame', '-b:a', BITRATE, '-map_metadata', '-1',
      tmpMp3,
    ], { windowsHide: true, maxBuffer: 4 * 1024 * 1024 });
    const mp3Buf = fs.readFileSync(tmpMp3);
    if (!isValidMp3Buffer(mp3Buf)) throw new Error(`Encoded MP3 invalid for ${path.basename(outPath)}`);
    writeAtomic(outPath, mp3Buf);
    return mp3Buf;
  } finally {
    try { fs.unlinkSync(tmpWav); } catch (_) {}
    try { fs.unlinkSync(tmpMp3); } catch (_) {}
  }
}

function readManifest(dir) {
  const mp = path.join(dir, 'manifest.json');
  if (!fs.existsSync(mp)) return null;
  try { return JSON.parse(fs.readFileSync(mp, 'utf8')); } catch (_) { return null; }
}

function mirrorBank(bankName, files) {
  const rels = files.map((f) => `${bankName}/${f}`);
  return execFileAsync(process.execPath, [path.join(ROOT, 'dev-tools', 'mirror_deliverables.cjs'), ...rels], {
    cwd: ROOT,
    windowsHide: true,
    maxBuffer: 8 * 1024 * 1024,
  });
}

function verifyBank(bankName, dir, clips) {
  const errors = [];
  const manifestPath = path.join(dir, 'manifest.json');
  if (!fs.existsSync(manifestPath)) {
    return { ok: false, errors: [`Missing ${bankName}/manifest.json`], totalBytes: 0 };
  }
  const manifest = readManifest(dir);
  if (!manifest || !manifest.clips || typeof manifest.clips !== 'object') {
    return { ok: false, errors: [`Invalid ${bankName}/manifest.json`], totalBytes: 0 };
  }
  const expectedFiles = new Set(['manifest.json']);
  let totalBytes = 0;

  for (const clip of clips) {
    expectedFiles.add(clip.file);
    const mp3Path = path.join(dir, clip.file);
    if (!fs.existsSync(mp3Path)) {
      errors.push(`Missing ${bankName}/${clip.file}`);
      continue;
    }
    const buf = fs.readFileSync(mp3Path);
    if (!isValidMp3Buffer(buf)) errors.push(`Invalid MP3 ${bankName}/${clip.file}`);
    totalBytes += buf.length;
    const sha = sha256Hex(buf);
    const entry = manifest.clips[clip.id];
    if (!entry || entry.sha256 !== sha || entry.file !== clip.file) {
      errors.push(`Manifest mismatch for ${bankName}/${clip.id}`);
    }
    for (const mirrorRoot of [PUBLIC_ROOT, BUILD_ROOT]) {
      const mirrorPath = path.join(mirrorRoot, bankName, clip.file);
      if (!fs.existsSync(mirrorPath) || sha256File(mirrorPath) !== sha) {
        errors.push(`Mirror drift for ${path.relative(ROOT, mirrorPath)}`);
      }
    }
  }

  const manifestSha = sha256File(manifestPath);
  for (const mirrorRoot of [PUBLIC_ROOT, BUILD_ROOT]) {
    const mirrorManifest = path.join(mirrorRoot, bankName, 'manifest.json');
    if (!fs.existsSync(mirrorManifest) || sha256File(mirrorManifest) !== manifestSha) {
      errors.push(`Mirror drift for ${path.relative(ROOT, mirrorManifest)}`);
    }
  }

  const diskFiles = fs.readdirSync(dir).filter((f) => !f.endsWith('.tmp'));
  for (const f of diskFiles) {
    if (!expectedFiles.has(f)) errors.push(`Unexpected extra file ${bankName}/${f}`);
  }

  return { ok: errors.length === 0, errors, totalBytes, count: clips.length };
}

async function runPool(items, limit, worker) {
  let cursor = 0;
  const runners = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (cursor < items.length) {
      const idx = cursor++;
      await worker(items[idx], idx);
    }
  });
  await Promise.all(runners);
}

async function main() {
  const args = new Set(process.argv.slice(2));
  const checkOnly = args.has('--check');
  const force = args.has('--force');
  const noMirror = args.has('--no-mirror');

  const hiLoClips = loadHiLoPassages();
  const orfClips = loadBenchmarkOrfPassages();

  if (checkOnly) {
    const r1 = verifyBank('phs_hilo_audio', HILO_DIR, hiLoClips);
    const r2 = verifyBank('orf_model_audio', ORF_DIR, orfClips);
    console.log(`phs_hilo_audio: ${r1.count} clips, ${(r1.totalBytes / 1048576).toFixed(2)} MB — ${r1.ok ? 'OK' : 'FAIL'}`);
    console.log(`orf_model_audio: ${r2.count} clips, ${(r2.totalBytes / 1048576).toFixed(2)} MB — ${r2.ok ? 'OK' : 'FAIL'}`);
    const allErrors = [...r1.errors, ...r2.errors];
    if (allErrors.length) {
      for (const e of allErrors.slice(0, 30)) console.error('ERROR:', e);
      process.exit(1);
    }
    return;
  }

  const sa = loadServiceAccount();
  const availableVoices = await fetchAvailableVoices(sa);

  const banks = [
    { name: 'phs_hilo_audio', dir: HILO_DIR, clips: hiLoClips },
    { name: 'orf_model_audio', dir: ORF_DIR, clips: orfClips },
  ];

  for (const bank of banks) {
    fs.mkdirSync(bank.dir, { recursive: true });
    const existingManifest = readManifest(bank.dir);
    const existingClips = (existingManifest && existingManifest.clips) || {};
    const nextManifestClips = {};
    const toGenerate = [];

    for (const clip of bank.clips) {
      const outPath = path.join(bank.dir, clip.file);
      const prev = existingClips[clip.id];
      if (!force && prev && prev.sourceHash === clip.sourceHash && fs.existsSync(outPath)) {
        const buf = fs.readFileSync(outPath);
        if (isValidMp3Buffer(buf)) {
          nextManifestClips[clip.id] = Object.assign({}, prev, { bytes: buf.length, sha256: sha256Hex(buf) });
          continue;
        }
      }
      toGenerate.push(clip);
    }

    console.log(`[${bank.name}] ${bank.clips.length} total, ${toGenerate.length} to synthesize...`);
    let done = 0;
    await runPool(toGenerate, CONCURRENCY, async (clip) => {
      const chosenVoice = availableVoices.has(clip.voice)
        ? clip.voice
        : (FALLBACK_VOICES.find((v) => availableVoices.has(v)) || clip.voice);
      const wav = await synthesizeWav(sa, clip, chosenVoice);
      const mp3Buf = await encodeLoudnormMp3(wav, path.join(bank.dir, clip.file));
      nextManifestClips[clip.id] = {
        id: clip.id,
        file: clip.file,
        title: clip.title,
        voice: chosenVoice,
        languageCode: clip.languageCode,
        wordCount: clip.wordCount,
        bytes: mp3Buf.length,
        sha256: sha256Hex(mp3Buf),
        textSha256: clip.textSha256,
        sourceHash: clip.sourceHash,
      };
      done += 1;
      if (done % 5 === 0 || done === toGenerate.length) {
        console.log(`[${bank.name}] synthesized ${done}/${toGenerate.length}`);
      }
    });

    const ordered = {};
    let totalBytes = 0;
    for (const clip of bank.clips) {
      ordered[clip.id] = nextManifestClips[clip.id];
      totalBytes += nextManifestClips[clip.id].bytes;
    }

    const manifestObj = {
      schema: 'alloflow-reading-studio-audio/1',
      bank: bank.name,
      count: bank.clips.length,
      bitrate: BITRATE,
      sampleRate: SAMPLE_RATE,
      totalBytes,
      clips: ordered,
    };
    writeAtomic(path.join(bank.dir, 'manifest.json'), `${JSON.stringify(manifestObj, null, 2)}\n`);
    console.log(`[${bank.name}] manifest written (${bank.clips.length} clips, ${(totalBytes / 1048576).toFixed(2)} MB)`);

    if (!noMirror) {
      const files = ['manifest.json', ...bank.clips.map((c) => c.file)];
      await mirrorBank(bank.name, files);
      console.log(`[${bank.name}] 3-way mirrored (${files.length} files).`);
    }
  }

  const r1 = verifyBank('phs_hilo_audio', HILO_DIR, hiLoClips);
  const r2 = verifyBank('orf_model_audio', ORF_DIR, orfClips);
  if (!r1.ok || !r2.ok) {
    console.error('Verification failed:', [...r1.errors, ...r2.errors]);
    process.exit(1);
  }
  console.log(`ALL VERIFIED: phs_hilo_audio (${r1.count} MP3s, ${(r1.totalBytes / 1048576).toFixed(2)} MB) + orf_model_audio (${r2.count} MP3s, ${(r2.totalBytes / 1048576).toFixed(2)} MB)`);
}

if (require.main === module) {
  main().catch((err) => {
    console.error('build_reading_studio_audio failed:', err && err.message ? err.message : err);
    process.exit(1);
  });
}

module.exports = { loadHiLoPassages, loadBenchmarkOrfPassages, verifyBank };
