#!/usr/bin/env node
'use strict';
// Offline Sentence-Synced Comprehension Read-Aloud Audio Shard Builder (modeled on build_packets_read_aloud_audio.cjs).
// Enumerates every paragraph and sentence across all 54 curated Guided Comprehension passages (packets_comp_passages.js
// + Maze-linked texts from packet_maze_builder.js) and assigns deterministic sentence clip keys `s_<p>_<s>`.
//
// Usage:
//   node dev-tools/build_packets_comp_audio.cjs --plan                 Print passage/sentence counts and clip keys s_<p>_<s> (zero network, no browser)
//   node dev-tools/build_packets_comp_audio.cjs --check                Verify any generated shards under packets_comp_audio_shards/
//   node dev-tools/build_packets_comp_audio.cjs --record [--passage=<id>] [--all]
//                                                                      Bake optional offline Kokoro-82M (af_heart, 24 kHz, 32 kbps MP3)
//                                                                      sentence shards into packets_comp_audio_shards/ using headless Chromium
//                                                                      on packets-voice.html + packets_voice_engine.js.
//
// When pre-recorded shards are not present on disk, packets-comprehension.html gracefully defaults to the built-in local
// browser device voice (speechSynthesis with localService === true) with identical sentence-by-sentence .is-speaking highlighting.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const http = require('node:http');
const crypto = require('node:crypto');
const { execFileSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..');
const SHARD_DIR = 'packets_comp_audio_shards';
const MIRRORS = ['desktop/web-app/public', 'desktop/app-build', 'desktop/web-app/build'];
const VOICE = 'af_heart';
const VERTEX_MODEL = 'gemini-3.8-flash-tts';
const VERTEX_VOICE = 'Kore';
const VERTEX_STYLE = 'warm, clear, and trustworthy public-information narration';
const DEFAULT_TTS_CACHE_DIR = path.join(os.homedir(), '.alloflow', 'tts-cache');
const RATE = 24000;
const KBPS = 32;
const PEAK_MAX = 0.891; // -1 dBFS
const TRIM = { lead: 40, tail: 60 };
const FORMAT = 'alloflow-comp-audio-shards/1';

const mazeBuilder = require(path.join(ROOT, 'packet_maze_builder.js'));
const compBank = require(path.join(ROOT, 'packets_comp_passages.js'));

const isAudioUri = (u) => typeof u === 'string' && /^data:audio\/mpeg;base64,[A-Za-z0-9+/=]+$/.test(u);

function planPassages(filterId, filterZone) {
  let list = compBank.PASSAGES;
  if (filterId) list = list.filter((p) => p.id === filterId);
  if (filterZone) list = list.filter((p) => String(p.zone || '').toLowerCase() === String(filterZone).toLowerCase());
  const passages = [];
  let totalParagraphs = 0;
  let totalSentences = 0;
  let totalChars = 0;

  for (const rec of list) {
    const resolved = compBank.resolvePassage(rec.id, { maze: mazeBuilder });
    if (!resolved || !Array.isArray(resolved.paragraphs) || !resolved.paragraphs.length) {
      throw new Error('Could not resolve paragraphs for passage: ' + rec.id);
    }
    const clips = [];
    resolved.paragraphs.forEach((sents, pIdx) => {
      (Array.isArray(sents) ? sents : [String(sents)]).forEach((sText, sIdx) => {
        const text = String(sText || '').replace(/\s+/g, ' ').trim();
        if (!text) return;
        const key = 's_' + pIdx + '_' + sIdx;
        clips.push({ key, paragraph: pIdx, sentence: sIdx, text });
        totalChars += text.length;
      });
    });
    totalParagraphs += resolved.paragraphs.length;
    totalSentences += clips.length;
    passages.push({
      id: resolved.id,
      title: resolved.title,
      zone: resolved.zone,
      genre: resolved.genre,
      paragraphs: resolved.paragraphs.length,
      sentences: clips.length,
      clips,
    });
  }

  return {
    format: FORMAT,
    voice: VOICE,
    rate: RATE,
    kbps: KBPS,
    shardDir: SHARD_DIR,
    passageCount: passages.length,
    totalParagraphs,
    totalSentences,
    totalChars,
    passages,
  };
}

function formatPlanReport(planned, opts) {
  const verbose = !!(opts && opts.verbose);
  const lines = [
    'AlloFlow Guided Comprehension Sentence Audio Plan (Zero Network)',
    'Passages: ' + planned.passageCount + ' | Paragraphs: ' + planned.totalParagraphs + ' | Sentences (clips): ' + planned.totalSentences + ' | Characters: ' + planned.totalChars,
    'Target voice: Kokoro-82M (' + planned.voice + ', ' + planned.rate + ' Hz mono, ' + planned.kbps + ' kbps MP3) -> ' + planned.shardDir + '/<passageId>.json',
  ];
  for (const p of planned.passages) {
    const firstKey = p.clips.length ? p.clips[0].key : 'none';
    const lastKey = p.clips.length ? p.clips[p.clips.length - 1].key : 'none';
    lines.push('  ' + p.id + ' [' + p.zone + '/' + p.genre + '] ' + p.paragraphs + ' paras, ' + p.sentences + ' sentences (' + firstKey + '..' + lastKey + ')');
    if (verbose) {
      for (const c of p.clips) {
        lines.push('    ' + c.key + ': ' + c.text);
      }
    }
  }
  return lines.join('\n');
}

function soundCheckLoudness() {
  try {
    const raw = fs.readFileSync(path.join(ROOT, 'packets_sound_check_audio.js'), 'utf8');
    const m = /"loudnessRms"\s*:\s*([0-9.]+)/.exec(raw);
    const v = m ? Number(m[1]) : 0;
    return v > 0 ? v : 0.1;
  } catch (_) {
    return 0.1;
  }
}

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.wasm': 'application/wasm',
};

function serveRoot() {
  const server = http.createServer((req, res) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); res.end(); return; }
    const file = path.resolve(ROOT, '.' + decodeURIComponent(String(req.url).split('?')[0].split('#')[0]));
    if (!file.startsWith(ROOT)) { res.writeHead(403); res.end(); return; }
    fs.stat(file, (err, st) => {
      if (err || !st.isFile()) { res.writeHead(404); res.end('not found'); return; }
      res.writeHead(200, {
        'Content-Type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream',
        'Content-Length': st.size,
        'Cache-Control': 'no-store',
      });
      if (req.method === 'HEAD') { res.end(); return; }
      fs.createReadStream(file).pipe(res);
    });
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => {
    resolve({ server, base: 'http://127.0.0.1:' + server.address().port + '/' });
  }));
}

function pageRecorderHelpers() {
  const W = window;
  W.__compRa = { pcm: {} };
  const bytesToB64 = (u8) => {
    let s = '';
    for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
    return btoa(s);
  };
  W.__compRa.say = async (key, text, voice, rate) => {
    const wav = await W.AlloPacketVoiceEngine.speak(text, voice, {});
    const ctx = new OfflineAudioContext(1, 1, rate);
    const buf = await ctx.decodeAudioData(wav.buffer.slice(wav.byteOffset, wav.byteOffset + wav.byteLength));
    const n = buf.length;
    const out = new Float32Array(n);
    for (let c = 0; c < buf.numberOfChannels; c++) {
      const d = buf.getChannelData(c);
      for (let i = 0; i < n; i++) out[i] += d[i] / buf.numberOfChannels;
    }
    let pcm = out;
    if (buf.sampleRate !== rate) {
      const off = new OfflineAudioContext(1, Math.ceil(n * rate / buf.sampleRate), rate);
      const src = off.createBufferSource();
      const b2 = off.createBuffer(1, n, buf.sampleRate);
      b2.copyToChannel(out, 0);
      src.buffer = b2;
      src.connect(off.destination);
      src.start();
      pcm = (await off.startRendering()).getChannelData(0);
    }
    W.__compRa.pcm[key] = pcm;
    let peak = 0;
    for (let i = 0; i < pcm.length; i++) { const a = Math.abs(pcm[i]); if (a > peak) peak = a; }
    const F = Math.round(rate * 0.02);
    const frames = [];
    for (let i = 0; i + F <= pcm.length; i += F) {
      let sum = 0;
      for (let j = i; j < i + F; j++) sum += pcm[j] * pcm[j];
      frames.push(sum / F);
    }
    const top = Math.max(0, ...frames);
    const voiced = frames.filter((x) => x >= top * 0.01);
    const rms = voiced.length ? Math.sqrt(voiced.reduce((a, b) => a + b, 0) / voiced.length) : 0;
    return { ms: Math.round(pcm.length / rate * 1000), peak, rms };
  };
  W.__compRa.encode = (key, gain, rate, kbps, trim) => {
    const src = W.__compRa.pcm[key];
    delete W.__compRa.pcm[key];
    let peak = 0;
    for (let i = 0; i < src.length; i++) { const x = Math.abs(src[i] * gain); if (x > peak) peak = x; }
    const thr = peak * 0.01;
    let a = 0; while (a < src.length && Math.abs(src[a] * gain) <= thr) a++;
    let b = src.length - 1; while (b > a && Math.abs(src[b] * gain) <= thr) b--;
    const from = Math.max(0, a - Math.round(trim.lead * rate / 1000));
    const to = Math.min(src.length, b + 1 + Math.round(trim.tail * rate / 1000));
    const n = to - from;
    const fin = Math.round(0.008 * rate);
    const fout = Math.round(0.025 * rate);
    const wav = new Uint8Array(44 + n * 2);
    const v = new DataView(wav.buffer);
    const put = (at, s) => { for (let i = 0; i < s.length; i++) wav[at + i] = s.charCodeAt(i); };
    put(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); put(8, 'WAVE'); put(12, 'fmt ');
    v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true);
    v.setUint16(32, 2, true); v.setUint16(34, 16, true);
    put(36, 'data'); v.setUint32(40, n * 2, true);
    for (let i = 0; i < n; i++) {
      const ramp = Math.min(1, (i + 1) / fin, (n - i) / fout);
      const x = Math.max(-1, Math.min(1, src[from + i] * gain * ramp));
      v.setInt16(44 + i * 2, Math.round(x * 32767), true);
    }
    const mp3 = W.AlloPacketVoiceEngine.wavToMp3(wav, kbps);
    if (!mp3) throw new Error('MP3 encoder produced no output for ' + key);
    return { uri: 'data:audio/mpeg;base64,' + bytesToB64(mp3), bytes: mp3.length, ms: Math.round(n / rate * 1000) };
  };
}

function mirrorShardFile(relPath, content) {
  const abs = path.join(ROOT, relPath);
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  fs.writeFileSync(abs, content);
  for (const m of MIRRORS) {
    const mRoot = path.join(ROOT, m);
    if (!fs.existsSync(mRoot)) continue;
    const dst = path.join(mRoot, relPath);
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.writeFileSync(dst, content);
  }
}

async function recordShards(planned, opts) {
  const { chromium } = require(path.join(ROOT, 'node_modules/playwright'));
  const targetRms = soundCheckLoudness();
  const forceAll = !!(opts && opts.all);
  const { server, base } = await serveRoot();
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await (await browser.newContext()).newPage();
    page.on('pageerror', (e) => console.log('page error: ' + String(e && e.message || e).slice(0, 200)));
    await page.goto(base + 'packets-voice.html', { waitUntil: 'load' });
    await page.evaluate(pageRecorderHelpers);
    console.log('Loading Kokoro-82M voice runtime (about 88 MB from Hugging Face on first run)...');
    let started = null;
    for (let attempt = 1; attempt <= 3; attempt++) {
      started = await page.evaluate(() => window.AlloPacketVoiceEngine.get()
        .then(() => window.AlloPacketVoiceEngine.getMp3())
        .then((mp3) => ({ ok: true, mp3: !!mp3 }), (e) => ({ ok: false, why: String(e && e.message || e) })));
      if (started.ok && started.mp3) break;
      console.log('  startup try ' + attempt + '/3 failed: ' + (started.why || 'missing mp3'));
    }
    if (!started || !started.ok || !started.mp3) throw new Error('Kokoro voice runtime or MP3 encoder unavailable: ' + ((started && started.why) || 'missing mp3'));

    const indexPath = path.join(ROOT, SHARD_DIR, 'index.json');
    let indexObj = { format: FORMAT, voice: VOICE, rate: RATE, kbps: KBPS, passages: {} };
    if (!forceAll && fs.existsSync(indexPath)) {
      try { indexObj = Object.assign(indexObj, JSON.parse(fs.readFileSync(indexPath, 'utf8'))); } catch (_) {}
    }

    let pIdx = 0;
    for (const p of planned.passages) {
      pIdx++;
      const shardRel = path.posix.join(SHARD_DIR, p.id + '.json');
      const shardAbs = path.join(ROOT, shardRel);
      let existing = null;
      if (!forceAll && fs.existsSync(shardAbs)) {
        try { existing = JSON.parse(fs.readFileSync(shardAbs, 'utf8')); } catch (_) {}
      }
      const clips = {};
      const texts = {};
      let cIdx = 0;
      for (const c of p.clips) {
        cIdx++;
        if (existing && existing.clips && isAudioUri(existing.clips[c.key]) && existing.texts && existing.texts[c.key] === c.text) {
          clips[c.key] = existing.clips[c.key];
          texts[c.key] = c.text;
          continue;
        }
        const f = await page.evaluate(([k, txt, voice, rate]) => window.__compRa.say(k, txt, voice, rate), [c.key, c.text, VOICE, RATE]);
        if (!(f.rms > 0)) throw new Error('Silent recording for ' + p.id + '/' + c.key);
        const gain = Math.min(targetRms / f.rms, PEAK_MAX / Math.max(1e-6, f.peak));
        const made = await page.evaluate(([k, g, rate, kbps, trim]) => window.__compRa.encode(k, g, rate, kbps, trim), [c.key, gain, RATE, KBPS, TRIM]);
        if (!isAudioUri(made.uri)) throw new Error('Invalid MP3 URI for ' + p.id + '/' + c.key);
        clips[c.key] = made.uri;
        texts[c.key] = c.text;
        if (cIdx === 1 || cIdx % 5 === 0 || cIdx === p.clips.length) {
          console.log('  [' + pIdx + '/' + planned.passages.length + ' ' + p.id + '] clip ' + cIdx + '/' + p.clips.length + ' (' + Math.round(made.bytes / 1024) + ' KB)');
        }
      }
      const payload = JSON.stringify({
        format: FORMAT,
        passageId: p.id,
        title: p.title,
        voice: VOICE,
        rate: RATE,
        kbps: KBPS,
        texts,
        clips,
      }, null, 2);
      mirrorShardFile(shardRel, payload);
      indexObj.passages[p.id] = {
        file: p.id + '.json',
        sentences: p.clips.length,
        bytes: Buffer.byteLength(payload),
      };
      // Checkpoint index.json after each passage so long batch runs are cleanly resumable.
      mirrorShardFile(path.posix.join(SHARD_DIR, 'index.json'), JSON.stringify(indexObj, null, 2));
      console.log('Wrote ' + shardRel + ' (' + p.clips.length + ' clips, ' + Math.round(Buffer.byteLength(payload) / 1024) + ' KB)');
    }
    console.log('Updated ' + SHARD_DIR + '/index.json (' + Object.keys(indexObj.passages).length + ' passages).');
  } finally {
    await browser.close();
    server.close();
  }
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
  throw new Error('Could not locate dev-tools/run_gemini_tts_pipeline.cjs. Set ALLOFLOW_VERTEX_TTS_ROOT to the repo root containing vertex_gemini_tts.cjs.');
}

function sha256Text(text) {
  return crypto.createHash('sha256').update(String(text || ''), 'utf8').digest('hex').slice(0, 16);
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

async function recordShardsVertex(planned, opts) {
  const o = opts && typeof opts === 'object' ? opts : {};
  const forceAll = !!o.all;
  const model = String(o.model || VERTEX_MODEL).trim();
  const voice = String(o.voice || VERTEX_VOICE).trim();
  const concurrency = Math.max(1, Math.min(6, Math.floor(Number(o.concurrency) || 3)));
  const stateDir = String(o.cacheDir || DEFAULT_TTS_CACHE_DIR);
  const pipelinePath = resolveVertexPipelinePath();
  const pipeline = require(pipelinePath);
  if (!pipeline || typeof pipeline.ensureSentenceClip !== 'function') {
    throw new Error('run_gemini_tts_pipeline.cjs did not export ensureSentenceClip.');
  }

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-comp-vtts-'));
  try {
    const indexPath = path.join(ROOT, SHARD_DIR, 'index.json');
    let indexObj = { format: FORMAT, provider: 'vertex-gemini', model, voice, rate: RATE, kbps: KBPS, passages: {} };
    if (fs.existsSync(indexPath)) {
      try {
        const prevIdx = JSON.parse(fs.readFileSync(indexPath, 'utf8'));
        if (prevIdx && prevIdx.passages) indexObj.passages = Object.assign({}, prevIdx.passages);
      } catch (_) {}
    }

    console.log('Vertex AI Gemini TTS Comprehension Shard Recording (Public non-FERPA passages only)');
    console.log('Model: ' + model + ' | Voice: ' + voice + ' | Concurrency: ' + concurrency + ' | Shared v5 cache: ' + stateDir);

    let pIdx = 0;
    for (const p of planned.passages) {
      pIdx++;
      const shardRel = path.posix.join(SHARD_DIR, p.id + '.json');
      const shardAbs = path.join(ROOT, shardRel);
      let existing = null;
      if (!forceAll && fs.existsSync(shardAbs)) {
        try { existing = JSON.parse(fs.readFileSync(shardAbs, 'utf8')); } catch (_) {}
      }
      const clips = {};
      const texts = {};
      const textHashes = {};
      const toWork = [];
      for (const c of p.clips) {
        const h = sha256Text(c.text);
        if (existing && existing.provider === 'vertex-gemini' && existing.voice === voice
          && existing.clips && isAudioUri(existing.clips[c.key])
          && existing.texts && existing.texts[c.key] === c.text) {
          clips[c.key] = existing.clips[c.key];
          texts[c.key] = c.text;
          textHashes[c.key] = h;
        } else {
          toWork.push(c);
        }
      }

      let doneCount = p.clips.length - toWork.length;
      if (toWork.length === 0 && existing && indexObj.passages[p.id]) {
        console.log('  [' + pIdx + '/' + planned.passages.length + ' ' + p.id + '] up-to-date (' + p.clips.length + ' clips, skipped)');
        continue;
      }
      let cacheHits = 0;
      let cursor = 0;
      async function synthesizeWithRetry(c) {
        let lastErr = null;
        for (let attempt = 1; attempt <= 5; attempt++) {
          try {
            return await pipeline.ensureSentenceClip({
              text: c.text,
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
            console.warn('  [' + p.id + ' ' + c.key + '] transient error (attempt ' + attempt + '/5): ' + msg + ' — retrying in ' + waitMs + 'ms');
            await new Promise((r) => setTimeout(r, waitMs));
          }
        }
        throw lastErr;
      }
      async function worker() {
        while (cursor < toWork.length) {
          const c = toWork[cursor++];
          const res = await synthesizeWithRetry(c);
          if (res.cached) cacheHits++;
          const mp3Buf = encodeWavToCompactMp3(res.buf, tmpDir, p.id + '_' + c.key + '_' + Date.now());
          const uri = 'data:audio/mpeg;base64,' + mp3Buf.toString('base64');
          if (!isAudioUri(uri)) throw new Error('Invalid MP3 URI for ' + p.id + '/' + c.key);
          clips[c.key] = uri;
          texts[c.key] = c.text;
          textHashes[c.key] = sha256Text(c.text);
          doneCount++;
          if (doneCount === 1 || doneCount % 8 === 0 || doneCount === p.clips.length) {
            console.log('  [' + pIdx + '/' + planned.passages.length + ' ' + p.id + '] ' + doneCount + '/' + p.clips.length + ' clips (cache hits: ' + cacheHits + ')');
          }
        }
      }

      const workers = [];
      for (let w = 0; w < Math.min(concurrency, Math.max(1, toWork.length)); w++) workers.push(worker());
      await Promise.all(workers);

      const orderedClips = {};
      const orderedTexts = {};
      const orderedHashes = {};
      for (const c of p.clips) {
        orderedClips[c.key] = clips[c.key];
        orderedTexts[c.key] = texts[c.key];
        orderedHashes[c.key] = textHashes[c.key];
      }

      const payload = JSON.stringify({
        format: FORMAT,
        provider: 'vertex-gemini',
        model,
        passageId: p.id,
        title: p.title,
        voice,
        rate: RATE,
        kbps: KBPS,
        generatedAt: new Date().toISOString(),
        textHashes: orderedHashes,
        texts: orderedTexts,
        clips: orderedClips,
      }, null, 2);
      mirrorShardFile(shardRel, payload);
      indexObj.passages[p.id] = {
        file: p.id + '.json',
        provider: 'vertex-gemini',
        model,
        voice,
        sentences: p.clips.length,
        bytes: Buffer.byteLength(payload),
      };
      mirrorShardFile(path.posix.join(SHARD_DIR, 'index.json'), JSON.stringify(indexObj, null, 2));
      console.log('Wrote ' + shardRel + ' (' + p.clips.length + ' clips, ' + Math.round(Buffer.byteLength(payload) / 1024) + ' KB, cache hits: ' + cacheHits + ')');
    }
    console.log('Updated ' + SHARD_DIR + '/index.json (' + Object.keys(indexObj.passages).length + ' passages).');
  } finally {
    try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch (_) {}
  }
}

function checkShards(planned) {
  const indexPath = path.join(ROOT, SHARD_DIR, 'index.json');
  if (!fs.existsSync(indexPath)) {
    console.log('No ' + SHARD_DIR + '/index.json generated yet (optional offline shards). Run --record to generate.');
    return { ok: true, generated: false, missing: planned.totalSentences };
  }
  const idx = JSON.parse(fs.readFileSync(indexPath, 'utf8'));
  let bad = 0;
  for (const p of planned.passages) {
    const entry = idx.passages && idx.passages[p.id];
    if (!entry) { console.error('Missing index entry for ' + p.id); bad++; continue; }
    const shardPath = path.join(ROOT, SHARD_DIR, entry.file);
    if (!fs.existsSync(shardPath)) { console.error('Missing shard file ' + entry.file); bad++; continue; }
    const shard = JSON.parse(fs.readFileSync(shardPath, 'utf8'));
    for (const c of p.clips) {
      if (!shard.clips || !isAudioUri(shard.clips[c.key])) {
        console.error(p.id + ': missing audio clip ' + c.key);
        bad++;
      } else if (shard.texts && shard.texts[c.key] !== c.text) {
        console.error(p.id + ': stale sentence text for ' + c.key);
        bad++;
      }
    }
  }
  return { ok: bad === 0, generated: true, bad };
}

if (require.main === module) {
  (async () => {
    const args = process.argv.slice(2);
    const passageArg = args.find((a) => a.startsWith('--passage='));
    const zoneArg = args.find((a) => a.startsWith('--zone='));
    const concArg = args.find((a) => a.startsWith('--concurrency='));
    const voiceArg = args.find((a) => a.startsWith('--voice='));
    const filterId = passageArg ? passageArg.slice('--passage='.length).trim() : '';
    const filterZone = zoneArg ? zoneArg.slice('--zone='.length).trim() : '';
    const planned = planPassages(filterId, filterZone);

    if (args.includes('--plan')) {
      console.log(formatPlanReport(planned, { verbose: args.includes('--verbose') }));
      return;
    }
    if (args.includes('--check')) {
      const res = checkShards(planned);
      if (!res.ok) { process.exitCode = 1; return; }
      if (res.generated) console.log('All comprehension audio shards verified (' + planned.passageCount + ' passages, ' + planned.totalSentences + ' clips).');
      return;
    }
    if (args.includes('--record-vertex')) {
      await recordShardsVertex(planned, {
        all: args.includes('--all'),
        concurrency: concArg ? Number(concArg.slice('--concurrency='.length)) : 3,
        voice: voiceArg ? voiceArg.slice('--voice='.length).trim() : VERTEX_VOICE,
      });
      return;
    }
    if (args.includes('--record')) {
      await recordShards(planned, { all: args.includes('--all') });
      return;
    }
    console.log([
      'Usage:',
      '  node dev-tools/build_packets_comp_audio.cjs --plan [--verbose] [--passage=<id>] [--zone=hilo|ms|hs]',
      '  node dev-tools/build_packets_comp_audio.cjs --check [--passage=<id>] [--zone=hilo|ms|hs]',
      '  node dev-tools/build_packets_comp_audio.cjs --record-vertex [--passage=<id>] [--zone=hilo|ms|hs] [--concurrency=3] [--voice=Kore] [--all]',
      '  node dev-tools/build_packets_comp_audio.cjs --record [--passage=<id>] [--all]',
    ].join('\n'));
  })().catch((err) => {
    console.error(String((err && err.stack) || err));
    process.exitCode = 1;
  });
}

module.exports = { planPassages, formatPlanReport, checkShards, recordShardsVertex, sha256Text, SHARD_DIR, VOICE, VERTEX_MODEL, VERTEX_VOICE, RATE, KBPS, FORMAT };
