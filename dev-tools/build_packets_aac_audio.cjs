#!/usr/bin/env node
'use strict';

/**
 * AlloFlow Packets — Multilingual AAC Studio Audio Bank Generator & Verifier
 *
 * Pre-generates crisp, warm, loudness-normalized mono MP3 voice clips for all
 * built-in AAC starter boards and quick boards across all 6 PPS languages
 * (en, es, fr, pt, ar, so — including multi-word English phrases and full
 * bilingual motor-plan core boards) using Vertex AI Gemini 3.8 Flash TTS
 * (`gemini-3.8-flash-tts`, voice `Kore`), and writes `packets_aac_audio_bank.js`
 * (same-origin strict-CSP UMD module exposing `window.AlloPacketAacAudioBank`).
 *
 * Security invariants:
 * - Reads GCP Service Account JSON strictly at runtime from
 *   `process.env.GOOGLE_APPLICATION_CREDENTIALS` or `~/.alloflow/vertex-sa.json`.
 * - Never logs, embeds, or persists private keys, JWTs, project IDs, or local paths.
 * - `--plan` and `--check` run 100% offline with zero network calls or credentials.
 *
 * Usage:
 *   node dev-tools/build_packets_aac_audio.cjs --plan
 *   node dev-tools/build_packets_aac_audio.cjs --check
 *   node dev-tools/build_packets_aac_audio.cjs --concurrency=3
 */

const crypto = require('node:crypto');
const dns = require('node:dns');
const fs = require('node:fs');
const net = require('node:net');
const os = require('node:os');
const path = require('node:path');
const { execFile } = require('node:child_process');
const { promisify } = require('node:util');
const execFileAsync = promisify(execFile);

try { dns.setDefaultResultOrder('ipv4first'); } catch (_) {}
try { if (typeof net.setDefaultAutoSelectFamily === 'function') net.setDefaultAutoSelectFamily(false); } catch (_) {}

const ROOT = path.resolve(__dirname, '..');
const OUT_FILE = 'packets_aac_audio_bank.js';
const OUT_PATH = path.join(ROOT, OUT_FILE);
const VERTEX_API_VERSION = 'v1beta1';
const VERTEX_LOCATION = 'global';
const VERTEX_MODEL = 'gemini-3.8-flash-tts';
const VERTEX_VOICE = 'Kore';
const BITRATE = '32k';
const SAMPLE_RATE = 24000;
const LOUDNORM_FILTER = 'loudnorm=I=-16:TP=-1.5:LRA=11';
const MIN_MP3_BYTES = 800;
const OAUTH_TOKEN_URL = 'https://oauth2.googleapis.com/token';
const ALLOWED_OAUTH_HOSTS = new Set(['oauth2.googleapis.com', 'www.googleapis.com']);
const CLOUD_SCOPE = 'https://www.googleapis.com/auth/cloud-platform';
const DEFAULT_SA_PATHS = [path.join(os.homedir(), '.alloflow', 'vertex-sa.json')];
const SHARED_PACE_DIR = path.join(os.tmpdir(), 'alloflow-vertex-tts-pace');
const SHARED_PACE_LOCK = path.join(SHARED_PACE_DIR, 'pace.lock');
const SHARED_PACE_STATE = path.join(SHARED_PACE_DIR, 'pace-state.json');

const aac = require(path.join(ROOT, 'packet_aac_builder.js'));

function sha256Hex(data) {
  return crypto.createHash('sha256').update(data).digest('hex');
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

function buildCatalog() {
  const boards = [...aac.starters(), ...aac.quickBoards()];
  const seen = new Map();
  for (const b of boards) {
    const bLang = String(b.lang || 'en').trim().toLowerCase().split(/[-_]/)[0] || 'en';
    for (const f of (b.folders || [])) {
      const fLang = String(f.lang || bLang).trim().toLowerCase().split(/[-_]/)[0] || 'en';
      for (const t of (f.tiles || [])) {
        const tLang = String(t.lang || fLang).trim().toLowerCase().split(/[-_]/)[0] || 'en';
        const speakText = String(t.speak || t.label || '').replace(/\s+/g, ' ').trim();
        if (!speakText) continue;
        const key = aac.normalizeAudioPhraseKey(speakText, tLang);
        if (key && !seen.has(key)) {
          seen.set(key, { key, lang: tLang, text: speakText });
        }
      }
    }
  }
  return [...seen.values()].sort((a, b) => a.key.localeCompare(b.key));
}

function loadServiceAccount() {
  const candidates = [process.env.GOOGLE_APPLICATION_CREDENTIALS || '', ...DEFAULT_SA_PATHS].filter(Boolean);
  for (const filePath of candidates) {
    if (!fs.existsSync(filePath)) continue;
    const ls = fs.lstatSync(filePath);
    if (ls.isSymbolicLink() || !ls.isFile() || ls.size < 200 || ls.size > 32768) continue;
    const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    if (parsed && parsed.type === 'service_account' && parsed.project_id && parsed.client_email && parsed.private_key) {
      return {
        projectId: parsed.project_id,
        clientEmail: parsed.client_email,
        privateKey: parsed.private_key,
        tokenUri: parsed.token_uri || OAUTH_TOKEN_URL,
      };
    }
  }
  throw new Error('Authorized GCP service account JSON not found. Set GOOGLE_APPLICATION_CREDENTIALS or place key at ~/.alloflow/vertex-sa.json.');
}

let cachedOAuth = { token: '', expiresAtMs: 0, inflight: null };
async function getAccessToken(sa) {
  if (cachedOAuth.token && Date.now() < cachedOAuth.expiresAtMs - 120000) return cachedOAuth.token;
  if (cachedOAuth.inflight) return cachedOAuth.inflight;
  cachedOAuth.inflight = (async () => {
    const parsed = new URL(String(sa.tokenUri || OAUTH_TOKEN_URL).trim());
    if (parsed.protocol !== 'https:' || !ALLOWED_OAUTH_HOSTS.has(parsed.hostname.toLowerCase())) {
      throw new Error('Untrusted OAuth2 token_uri.');
    }
    const iat = Math.floor(Date.now() / 1000);
    const header = base64Url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
    const claim = base64Url(JSON.stringify({ iss: sa.clientEmail, scope: CLOUD_SCOPE, aud: parsed.toString(), iat, exp: iat + 3600 }));
    const signingInput = `${header}.${claim}`;
    const signer = crypto.createSign('RSA-SHA256');
    signer.update(signingInput);
    signer.end();
    const assertion = `${signingInput}.${base64Url(signer.sign(sa.privateKey))}`;
    const res = await fetch(parsed.toString(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: `grant_type=${encodeURIComponent('urn:ietf:params:oauth:grant-type:jwt-bearer')}&assertion=${encodeURIComponent(assertion)}`,
      redirect: 'error',
      credentials: 'omit',
    });
    const data = await res.json();
    if (!res.ok || !data.access_token) throw new Error(`OAuth2 token exchange failed (HTTP ${res.status}).`);
    cachedOAuth.token = data.access_token;
    cachedOAuth.expiresAtMs = Date.now() + (Number(data.expires_in) || 3600) * 1000;
    return cachedOAuth.token;
  })().finally(() => { cachedOAuth.inflight = null; });
  return cachedOAuth.inflight;
}

// Shared cross-process Vertex TTS pacer
let localNextMs = 0;
let paceChain = Promise.resolve();
let paceIntervalMs = Math.max(900, Number(process.env.ALLOFLOW_VERTEX_TTS_MIN_INTERVAL_MS) || 1200);

function isPidAlive(pid) {
  const n = Number(pid);
  if (!Number.isSafeInteger(n) || n <= 0) return false;
  try { process.kill(n, 0); return true; }
  catch (err) { return Boolean(err && err.code === 'EPERM'); }
}

function readSharedNextAllowed() {
  try {
    const parsed = JSON.parse(fs.readFileSync(SHARED_PACE_STATE, 'utf8'));
    return Number.isFinite(Number(parsed && parsed.nextAllowedAtMs)) ? Number(parsed.nextAllowedAtMs) : 0;
  } catch (_) { return 0; }
}

function writeSharedNextAllowed(ts) {
  try {
    fs.mkdirSync(SHARED_PACE_DIR, { recursive: true });
    writeAtomic(SHARED_PACE_STATE, JSON.stringify({ nextAllowedAtMs: ts, updatedAt: new Date().toISOString(), pid: process.pid }));
  } catch (_) {}
}

async function acquireSharedLock() {
  fs.mkdirSync(SHARED_PACE_DIR, { recursive: true });
  const deadline = Date.now() + 90000;
  while (true) {
    try {
      const fd = fs.openSync(SHARED_PACE_LOCK, fs.constants.O_CREAT | fs.constants.O_EXCL | fs.constants.O_WRONLY, 0o600);
      fs.writeSync(fd, JSON.stringify({ pid: process.pid, acquiredAt: Date.now() }));
      fs.closeSync(fd);
      return;
    } catch (err) {
      if (!err || err.code !== 'EEXIST') return;
      try {
        const st = fs.lstatSync(SHARED_PACE_LOCK);
        let holderPid = null;
        try { holderPid = JSON.parse(fs.readFileSync(SHARED_PACE_LOCK, 'utf8')).pid; } catch (_) {}
        if ((Date.now() - st.mtimeMs) > 90000 || (holderPid && !isPidAlive(holderPid))) {
          try { fs.unlinkSync(SHARED_PACE_LOCK); } catch (_) {}
          continue;
        }
      } catch (e2) { if (e2 && e2.code === 'ENOENT') continue; }
      if (Date.now() >= deadline) return;
      await sleep(70 + Math.floor(Math.random() * 60));
    }
  }
}

function acquirePaceSlot() {
  const prev = paceChain;
  let release;
  paceChain = new Promise((r) => { release = r; });
  return prev.then(async () => {
    try {
      await acquireSharedLock();
      try {
        const target = Math.max(localNextMs, readSharedNextAllowed());
        const wait = target - Date.now();
        if (wait > 0) await sleep(wait);
        const nextTs = Math.max(target, Date.now()) + paceIntervalMs;
        localNextMs = nextTs;
        writeSharedNextAllowed(nextTs);
      } finally {
        try { fs.unlinkSync(SHARED_PACE_LOCK); } catch (_) {}
      }
    } finally {
      release();
    }
  });
}

function recordCooldown(ms) {
  paceIntervalMs = Math.min(4000, Math.round(paceIntervalMs * 1.2));
  const until = Date.now() + Math.max(3000, Math.min(60000, Number(ms) || 12000));
  if (until > localNextMs) localNextMs = until;
  if (until > readSharedNextAllowed()) writeSharedNextAllowed(until);
}

async function synthesizeVertexWav(sa, item) {
  const url = `https://aiplatform.googleapis.com/${encodeURIComponent(VERTEX_API_VERSION)}/projects/${encodeURIComponent(sa.projectId)}/locations/${encodeURIComponent(VERTEX_LOCATION)}/publishers/google/models/${encodeURIComponent(VERTEX_MODEL)}:generateContent`;

  async function once(promptText) {
    await acquirePaceSlot();
    const token = await getAccessToken(sa);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(new Error('Vertex Gemini TTS request timed out')), 90000);
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: promptText }] }],
          generationConfig: {
            responseModalities: ['AUDIO'],
            speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: VERTEX_VOICE } } },
          },
        }),
        redirect: 'error',
        credentials: 'omit',
        signal: controller.signal,
      });
      const raw = await res.text();
      let data = null;
      try { data = raw ? JSON.parse(raw) : null; } catch (_) {}
      if (!res.ok) {
        const msg = (data && data.error && data.error.message) || raw.slice(0, 260) || `HTTP ${res.status}`;
        const err = new Error(`Vertex Gemini TTS failed (HTTP ${res.status}): ${msg}`);
        err.status = res.status;
        throw err;
      }
      const parts = (data && data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts) || [];
      const audioPart = parts.find((p) => p && p.inlineData && typeof p.inlineData.data === 'string' && p.inlineData.data);
      if (!audioPart) {
        const fin = (data && data.candidates && data.candidates[0] && data.candidates[0].finishReason) || 'unknown';
        const err = new Error(`Vertex Gemini TTS returned no audio (finishReason=${fin})`);
        err.code = 'NO_AUDIO';
        throw err;
      }
      let bytes = Buffer.from(audioPart.inlineData.data, 'base64');
      const mime = String(audioPart.inlineData.mimeType || 'audio/L16;rate=24000');
      if (bytes.length >= 4 && bytes.toString('ascii', 0, 4) !== 'RIFF') {
        const rm = /rate=(\d{4,6})/i.exec(mime);
        bytes = wrapPcm16MonoToWav(bytes, rm ? Number(rm[1]) : SAMPLE_RATE);
      }
      return bytes;
    } finally {
      clearTimeout(timer);
    }
  }

  const baseText = item.text;
  let lastErr = null;
  for (let attempt = 1; attempt <= 10; attempt += 1) {
    let promptText = baseText;
    if (attempt === 2 && lastErr && lastErr.code === 'NO_AUDIO') promptText = baseText[0].toUpperCase() + baseText.slice(1) + '.';
    else if (attempt >= 3 && lastErr && lastErr.code === 'NO_AUDIO') promptText = `Say this communication word clearly: ${baseText}.`;
    try {
      return await once(promptText);
    } catch (err) {
      lastErr = err;
      const status = err && err.status;
      const msg = String((err && err.message) || err);
      const retryable = status === 429 || status >= 500 || (err && err.code === 'NO_AUDIO') || (err && err.name === 'AbortError') || /timeout|timed out|aborted|ECONNRESET|ETIMEDOUT|fetch failed|terminated/i.test(msg);
      if (!retryable || attempt >= 10) throw err;
      const waitMs = status === 429 ? Math.min(45000, 5000 * Math.pow(1.4, attempt - 1)) : Math.min(20000, 1500 * Math.pow(1.6, attempt - 1));
      if (status === 429 || status === 503) recordCooldown(waitMs);
      await sleep(waitMs + Math.floor(Math.random() * 600));
    }
  }
  throw lastErr;
}

async function encodeMp3(wavBuf, tmpDir, tag) {
  fs.mkdirSync(tmpDir, { recursive: true });
  const inWav = path.join(tmpDir, `${tag}.wav`);
  const outMp3 = path.join(tmpDir, `${tag}.mp3`);
  try {
    fs.writeFileSync(inWav, wavBuf);
    await execFileAsync('ffmpeg', [
      '-y', '-loglevel', 'error', '-nostdin',
      '-i', inWav,
      '-af', `${LOUDNORM_FILTER},silenceremove=start_periods=1:start_silence=0.03:start_threshold=-45dB`,
      '-map_metadata', '-1', '-id3v2_version', '0',
      '-ac', '1', '-ar', String(SAMPLE_RATE), '-codec:a', 'libmp3lame', '-b:a', BITRATE,
      outMp3,
    ], { windowsHide: true, maxBuffer: 4 * 1024 * 1024 });
    const mp3 = fs.readFileSync(outMp3);
    if (!isValidMp3Buffer(mp3)) throw new Error(`Invalid MP3 for ${tag} (${mp3.length} bytes)`);
    return mp3;
  } finally {
    try { fs.unlinkSync(inWav); } catch (_) {}
    try { fs.unlinkSync(outMp3); } catch (_) {}
  }
}

function loadExistingBank() {
  if (!fs.existsSync(OUT_PATH)) return null;
  try {
    delete require.cache[require.resolve(OUT_PATH)];
    return require(OUT_PATH);
  } catch (_) {
    return null;
  }
}

function writeBank(clipsObj, catalog) {
  const langs = [...new Set(catalog.map((c) => c.lang))].sort();
  const payload = {
    format: 'alloflow-aac-studio-audio/1',
    provider: 'vertex-gemini',
    model: VERTEX_MODEL,
    voice: VERTEX_VOICE,
    bitrate: BITRATE,
    sampleRateHz: SAMPLE_RATE,
    langs,
    clipCount: Object.keys(clipsObj).length,
    generatedAt: new Date().toISOString(),
    clips: clipsObj,
  };
  const body = '// Generated by dev-tools/build_packets_aac_audio.cjs (Vertex AI Gemini 3.8 Flash TTS, voice Kore). Do not edit.\n'
    + '// Pre-recorded offline AAC communication clips across all 6 PPS languages (en, es, fr, pt, ar, so).\n'
    + '// Loaded as a same-origin static script under strict CSP (connect-src none / self).\n'
    + '(function (root) {\n'
    + '  \'use strict\';\n'
    + '  var bank = ' + JSON.stringify(payload) + ';\n'
    + '  if (root) root.AlloPacketAacAudioBank = bank;\n'
    + '  if (typeof module !== \'undefined\' && module && module.exports) module.exports = bank;\n'
    + '})(typeof window !== \'undefined\' ? window : globalThis);\n';
  writeAtomic(OUT_PATH, body);
  return Buffer.byteLength(body, 'utf8');
}

async function main() {
  const catalog = buildCatalog();
  if (process.argv.includes('--plan')) {
    const byLang = {};
    for (const c of catalog) byLang[c.lang] = (byLang[c.lang] || 0) + 1;
    console.log(`AAC Studio Audio Plan: ${catalog.length} unique clips across ${Object.keys(byLang).length} languages:`, byLang);
    return;
  }
  if (process.argv.includes('--check')) {
    const bank = loadExistingBank();
    if (!bank || !bank.clips) { console.error(`Missing ${OUT_FILE}`); process.exit(1); }
    const missing = catalog.filter((c) => !(typeof bank.clips[c.key] === 'string' && bank.clips[c.key].startsWith('data:audio/mpeg;base64,')));
    if (missing.length) {
      console.error(`[FAIL] ${OUT_FILE} missing ${missing.length} clips:`, missing.slice(0, 10).map((m) => m.key));
      process.exit(1);
    }
    const pubPath = path.join(ROOT, 'desktop', 'web-app', 'public', OUT_FILE);
    if (!fs.existsSync(pubPath) || !fs.readFileSync(OUT_PATH).equals(fs.readFileSync(pubPath))) {
      console.error(`[FAIL] Mirror drift on desktop/web-app/public/${OUT_FILE}`);
      process.exit(1);
    }
    console.log(`[PASS] AAC studio audio check OK: ${catalog.length}/${catalog.length} clips verified & mirrored (${(fs.statSync(OUT_PATH).size / 1024).toFixed(1)} KB).`);
    return;
  }

  const force = process.argv.includes('--force');
  const concArg = process.argv.find((a) => a.startsWith('--concurrency='));
  const concurrency = Math.max(1, Math.min(6, Number(concArg ? concArg.slice('--concurrency='.length) : 3) || 3));
  const existing = force ? null : loadExistingBank();
  const clips = {};
  const todo = [];
  for (const item of catalog) {
    const prev = existing && existing.clips && existing.clips[item.key];
    if (typeof prev === 'string' && prev.startsWith('data:audio/mpeg;base64,')) {
      clips[item.key] = prev;
    } else {
      todo.push(item);
    }
  }
  console.log(`AAC Studio Audio Build: ${catalog.length} total | ${Object.keys(clips).length} cached | ${todo.length} to synthesize (model=${VERTEX_MODEL}, voice=${VERTEX_VOICE}, concurrency=${concurrency})`);

  if (todo.length > 0) {
    const sa = loadServiceAccount();
    await getAccessToken(sa);
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'aac-tts-'));
    let cursor = 0;
    let done = 0;
    const t0 = Date.now();
    try {
      async function worker() {
        while (cursor < todo.length) {
          const idx = cursor++;
          const item = todo[idx];
          const wav = await synthesizeVertexWav(sa, item);
          const tag = sha256Hex(item.key).slice(0, 12);
          const mp3 = await encodeMp3(wav, tmpDir, tag);
          clips[item.key] = 'data:audio/mpeg;base64,' + mp3.toString('base64');
          done++;
          if (done % 20 === 0 || done === todo.length) writeBank(clips, catalog);
          if (done === 1 || done % 20 === 0 || done === todo.length) {
            console.log(`  [${done}/${todo.length}] ${item.key} (${(mp3.length / 1024).toFixed(1)} KB, ${((Date.now() - t0) / 1000).toFixed(1)}s)`);
          }
        }
      }
      await Promise.all(Array.from({ length: Math.min(concurrency, todo.length) }, () => worker()));
    } finally {
      try { writeBank(clips, catalog); } catch (_) {}
      try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch (_) {}
    }
  }

  const bytes = writeBank(clips, catalog);
  if (!process.argv.includes('--no-mirror')) {
    const { mirrorDeliverables } = require(path.join(ROOT, 'dev-tools', 'mirror_deliverables.cjs'));
    mirrorDeliverables([OUT_FILE], { rootDir: ROOT });
  }
  console.log(`Done: ${OUT_FILE} (${(bytes / 1024).toFixed(1)} KB, ${Object.keys(clips).length} clips)`);
}

if (require.main === module) {
  main().catch((err) => { console.error(`[ERROR] ${err && err.message ? err.message : err}`); process.exitCode = 1; });
}

module.exports = { buildCatalog };
