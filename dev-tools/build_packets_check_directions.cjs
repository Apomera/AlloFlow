#!/usr/bin/env node
'use strict';
// Records the directions of the two checks for the youngest students (Quantity Discrimination, Missing Number),
// 2026-11-17, and writes packets_check_directions.js: the words of a check's "Get ready" screen, each as one
// recording. A check made on packets-check.html carries the recordings of its own three lines, and its Get ready
// screen then has a "Hear the directions" button (packet_check_builder.js directionsFor).
//
// The words are not written here: they are read from the file's own labels (word_sounds_take_home_loader.js), so a
// recording always says what the screen says. The voice is the one the read-along maker uses (Kokoro-82M, a machine
// voice), run in a real browser on packets-voice.html through packets_voice_engine.js, and the recording is made
// smaller by the same encoder (MP3, one channel, 64 kbps).
//
// 2026-11-29: also Math Fluency (math_computation) and the Maze check (packet_maze_builder.js), whose lines are read
// from the same labels. Recording keeps the lines that already have a recording and records only the missing ones, so
// the earlier recordings stay byte for byte; --all records every line again.
// 2026-11-30: also the vocabulary check's directions (packet_vocab_builder.js) and the printed instruction lines of the
// Adaptive Word Reading Check (packet_cat_builder.js INSTRUCTION_LINES), read from those files.
//
//   node dev-tools/build_packets_check_directions.cjs                   record the lines with no recording and write the file
//   node dev-tools/build_packets_check_directions.cjs --all             record every line again
//   node dev-tools/build_packets_check_directions.cjs --check           fail if a line has no recording (records nothing)
//   node dev-tools/build_packets_check_directions.cjs --lines           print the required lines
//   node dev-tools/build_packets_check_directions.cjs --extended-lines  print required lines + optional 5-minute (300s) preset line
//   node dev-tools/build_packets_check_directions.cjs --include-5min    include the 5-minute (300s) preset line when recording
//
// Recording downloads the voice (about 88 MB) from Hugging Face and runs one browser for a few minutes: a heavy job.
// A machine voice does not say a line the same way twice, so --check compares the words only, never the sound.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const http = require('node:http');
const { execFileSync } = require('node:child_process');
const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'packets_check_directions.js');
const MIRRORS = ['desktop/web-app/public', 'desktop/app-build', 'desktop/web-app/build'];
const VOICE = 'af_heart';
const VERTEX_MODEL = 'gemini-3.8-flash-tts';
const VERTEX_VOICE = 'Kore';
const VERTEX_STYLE = 'Read in a warm, clear, calm K-12 classroom teacher voice with crisp pronunciation and gentle pacing for students.';
const DEFAULT_TTS_CACHE_DIR = path.join(os.homedir(), '.alloflow', 'tts-cache');
const ACTIVITIES = ['quantity_discrimination', 'missing_number', 'math_computation'];
// 2026-12-27 (Round 2): Waves 2-14 K-12 Literacy check adapters (the 4 vocab_* deep adapters are already picked up by /^vocab_/).
const LITERACY_WAVE_ACTIVITIES = ['heart_words', 'word_chain', 'sound_box_dictation', 'contrast_warmup', 'decodable_transfer', 'cognate_match'];
// 2026-12-25 (Wave 4): 5-minute (300s) custom preset duration offered in packets-check.js TIME_CHOICES.
// Generated dynamically from loader labels (never hardcoded) when --extended-lines or --include-5min is passed.
const OPTIONAL_TIME_LIMITS = [300];

function loaderParts() {
  const g = { crypto: require('node:crypto').webcrypto };
  g.window = g;
  new Function('window', fs.readFileSync(path.join(ROOT, 'word_sounds_take_home_loader.js'), 'utf8')).call(g, g);
  return g.AlloWordSoundsTakeHome;
}
function probeBank() {
  const g = {};
  g.window = g;
  new Function('window', fs.readFileSync(path.join(ROOT, 'psychometric_math_probes.js'), 'utf8')).call(g, g);
  return g;
}
// Every line a Get ready screen of the checks can show: the same rule as readyScreen and timeWords in the loader.
// 2026-12-25 (Wave 4): includes the 5-minute (300s) preset time limit (OPTIONAL_TIME_LIMITS) by default now that it is recorded.
function lines(opts) {
  const includeOptional = !(opts && opts.includeOptional === false);
  const loader = loaderParts();
  const checks = require(path.join(ROOT, 'packet_check_builder.js'));
  const L = Object.assign({}, loader.CHECK_LABELS);
  ACTIVITIES.forEach((id) => Object.assign(L, loader.CHECK_ADAPTERS[id].labels));
  const bank = probeBank();
  const limits = new Set();
  ACTIVITIES.forEach((id) => {
    const m = checks.MEASURES[id];
    limits.add(m.timeLimitS);
    const sets = bank[m.bank] || {};
    Object.keys(sets).forEach((grade) => Object.keys(sets[grade] || {}).forEach((form) => { const t = Number(sets[grade][form] && sets[grade][form].timeLimit); if (t > 0) limits.add(t); }));
  });
  // The Maze check (packet_maze_builder.js): its own first line, and its time (3 minutes unless the teacher changes it).
  const maze = require(path.join(ROOT, 'packet_maze_builder.js'));
  limits.add(maze.DEFAULT_TIME_LIMIT_S);
  if (includeOptional) OPTIONAL_TIME_LIMITS.forEach((s) => limits.add(s));
  const out = [];
  ACTIVITIES.forEach((id) => out.push(L[id + '_directions']));
  out.push(maze.MAZE_LABELS.maze_reading_directions);
  [...limits].sort((a, b) => a - b).forEach((s) => out.push(checks.readyTimeLine(L, s)));
  out.push(L.check_ready_untimed, L.check_ready_one_try);
  // 2026-11-30: the vocabulary check (packet_vocab_builder.js vocabDirections): the directions line of each kind of
  // question (its other two lines, untimed and one try, are above), and the Adaptive Word Reading Check's printed
  // instruction lines (packet_cat_builder.js INSTRUCTION_LINES).
  Object.keys(loader.CHECK_ADAPTERS).filter((id) => /^vocab_/.test(id)).sort().forEach((id) => out.push(loader.CHECK_ADAPTERS[id].labels[id + '_directions']));
  LITERACY_WAVE_ACTIVITIES.forEach((id) => {
    const adapter = loader.CHECK_ADAPTERS[id];
    const lbl = adapter && adapter.labels ? (adapter.labels[id + '_directions'] || adapter.labels[id + '_intro']) : '';
    if (lbl) out.push(lbl);
  });
  const cat = require(path.join(ROOT, 'packet_cat_builder.js'));
  Object.keys(cat.INSTRUCTION_LINES).forEach((k) => out.push(cat.INSTRUCTION_LINES[k]));
  if (out.some((t) => typeof t !== 'string' || !t.trim())) throw new Error('A line of the Get ready screen is missing from the labels.');
  return [...new Set(out)];
}
function extendedLines() { return lines({ includeOptional: true }); }
function readClips() {
  if (!fs.existsSync(OUT)) return null;
  const g = {};
  new Function('window', 'module', fs.readFileSync(OUT, 'utf8')).call(g, g, undefined);
  return g.AlloPacketCheckDirections || null;
}

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.wasm': 'application/wasm' };
function serve() {
  const server = http.createServer((req, res) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); res.end(); return; }
    const file = path.resolve(ROOT, '.' + decodeURIComponent(String(req.url).split('?')[0].split('#')[0]));
    if (!file.startsWith(ROOT)) { res.writeHead(403); res.end(); return; }
    fs.stat(file, (err, st) => {
      if (err || !st.isFile()) { res.writeHead(404); res.end('not found'); return; }
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Content-Length': st.size, 'Cache-Control': 'no-store' });
      if (req.method === 'HEAD') { res.end(); return; }
      fs.createReadStream(file).pipe(res);
    });
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve({ server, base: 'http://127.0.0.1:' + server.address().port + '/' })));
}

async function record(list) {
  const { chromium } = require(path.join(ROOT, 'node_modules/playwright'));
  const { server, base } = await serve();
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await (await browser.newContext()).newPage();
    page.on('pageerror', (e) => console.log('page error: ' + String(e && e.message || e).slice(0, 200)));
    await page.goto(base + 'packets-voice.html', { waitUntil: 'load' });
    console.log('Getting the voice (about 88 MB, from Hugging Face)...');
    // The download from Hugging Face stalls now and then; a second try has always gone through.
    let started = null;
    for (let attempt = 1; attempt <= 3; attempt++) {
      started = await page.evaluate(() => window.AlloPacketVoiceEngine.get().then(() => window.AlloPacketVoiceEngine.getMp3()).then((mp3) => ({ ok: true, mp3: !!mp3 }), (e) => ({ ok: false, why: String(e && e.message || e) })));
      if (started.ok) break;
      console.log('  try ' + attempt + ' of 3 did not start: ' + started.why);
    }
    if (!started.ok) throw new Error('The voice did not start: ' + started.why);
    if (!started.mp3) throw new Error('The MP3 encoder did not arrive.');
    const clips = {};
    for (const text of list) {
      const made = await page.evaluate(async ([say, voice]) => {
        const E = window.AlloPacketVoiceEngine;
        const wav = await E.speak(say, voice, {});
        const ms = E.wavMs(wav);
        const mp3 = await E.wavToMp3(wav, 64);
        return { ms, uri: E.toDataUri(mp3, 'audio/mpeg'), bytes: mp3.length };
      }, [text, VOICE]);
      // A recording far shorter than its words is a failed one (about 45 ms a character is fast speech).
      if (!/^data:audio\/mpeg;base64,/.test(made.uri) || made.ms < Math.max(600, text.length * 30)) throw new Error('The recording of "' + text + '" is too short (' + made.ms + ' ms).');
      clips[text] = { uri: made.uri, ms: Math.round(made.ms) };
      console.log('  ' + (made.ms / 1000).toFixed(1) + ' s, ' + Math.round(made.bytes / 1024) + ' KB: ' + text);
    }
    return clips;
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
  for (const c of candidates) if (fs.existsSync(c)) return c;
  throw new Error('Could not locate dev-tools/run_gemini_tts_pipeline.cjs.');
}

function measureWavMs(wavBuf) {
  if (wavBuf.length > 44 && wavBuf.toString('ascii', 0, 4) === 'RIFF') {
    const sr = wavBuf.readUInt32LE(24) || 24000;
    const ch = wavBuf.readUInt16LE(22) || 1;
    const bps = wavBuf.readUInt16LE(34) || 16;
    let off = 12;
    while (off + 8 <= wavBuf.length) {
      const id = wavBuf.toString('ascii', off, off + 4);
      const sz = wavBuf.readUInt32LE(off + 4);
      if (id === 'data') return Math.round((sz / (sr * ch * (bps / 8))) * 1000);
      off += 8 + sz + (sz % 2);
    }
  }
  return 0;
}

async function recordVertex(list, opts) {
  const pipeline = require(resolveVertexPipelinePath());
  const model = (opts && opts.model) || VERTEX_MODEL;
  const voice = (opts && opts.voice) || VERTEX_VOICE;
  const concurrency = Math.max(1, Math.min(6, Number(opts && opts.concurrency) || 3));
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'check-dir-vertex-'));
  const clips = {};
  let cursor = 0;

  async function synthRetry(text) {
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
          stateDir: DEFAULT_TTS_CACHE_DIR,
          provider: 'vertex',
          tmpDir,
        });
      } catch (err) {
        lastErr = err;
        const msg = String((err && err.message) || err || '');
        if (!/terminated|ECONNRESET|ETIMEDOUT|EAI_AGAIN|socket|fetch failed|429|500|502|503|504|aborted/i.test(msg) || attempt >= 5) throw err;
        const waitMs = Math.min(30000, Math.round(1500 * Math.pow(2, attempt - 1) + Math.random() * 800));
        await new Promise((r) => setTimeout(r, waitMs));
      }
    }
    throw lastErr;
  }

  try {
    console.log('Vertex AI Gemini TTS Check Directions Recording (' + list.length + ' lines, voice ' + voice + ', concurrency ' + concurrency + ')');
    async function worker() {
      while (cursor < list.length) {
        const idx = cursor++;
        const text = list[idx];
        const res = await synthRetry(text);
        const inWav = path.join(tmpDir, 'd_' + idx + '.wav');
        const trimWav = path.join(tmpDir, 'd_' + idx + '_trim.wav');
        const outMp3 = path.join(tmpDir, 'd_' + idx + '.mp3');
        fs.writeFileSync(inWav, res.buf);
        // Trim excess silence cleanly while keeping crisp natural speech onset/tail and encode at 64 kbps mono 24 kHz MP3.
        execFileSync('ffmpeg', [
          '-y', '-loglevel', 'error', '-i', inWav,
          '-af', 'silenceremove=start_periods=1:start_silence=0.05:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_silence=0.08:start_threshold=-45dB,areverse,apad=pad_dur=0.05',
          '-ac', '1', '-ar', '24000', trimWav,
        ]);
        let ms = measureWavMs(fs.readFileSync(trimWav));
        // Ensure ultra-short lines still meet >= 1050 ms clarity padding.
        if (ms < 1050) {
          const padS = ((1080 - ms) / 1000).toFixed(3);
          const padWav = path.join(tmpDir, 'd_' + idx + '_pad.wav');
          execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', trimWav, '-af', 'apad=pad_dur=' + padS, '-ac', '1', '-ar', '24000', padWav]);
          ms = measureWavMs(fs.readFileSync(padWav));
          execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', padWav, '-ac', '1', '-ar', '24000', '-b:a', '64k', outMp3]);
        } else {
          execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', trimWav, '-ac', '1', '-ar', '24000', '-b:a', '64k', outMp3]);
        }
        const mp3 = fs.readFileSync(outMp3);
        const uri = 'data:audio/mpeg;base64,' + mp3.toString('base64');
        clips[text] = { uri, ms: Math.round(ms) };
        console.log('  [' + (idx + 1) + '/' + list.length + '] ' + (ms / 1000).toFixed(2) + ' s, ' + Math.round(mp3.length / 1024) + ' KB: ' + text);
      }
    }
    const workers = [];
    for (let w = 0; w < Math.min(concurrency, list.length); w++) workers.push(worker());
    await Promise.all(workers);
    return clips;
  } finally {
    try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch (_) {}
  }
}

function write(clips, voiceLabel) {
  const day = new Date();
  const made = day.getFullYear() + '-' + String(day.getMonth() + 1).padStart(2, '0') + '-' + String(day.getDate()).padStart(2, '0');
  const vDesc = voiceLabel || ('Kokoro-82M text-to-speech (voice ' + VOICE + '), a machine voice');
  const data = { voice: vDesc, made: made, humanReviewed: false, clips: {}, ms: {} };
  Object.keys(clips).forEach((text) => { data.clips[text] = clips[text].uri; data.ms[text] = clips[text].ms; });
  const body = '// Generated by dev-tools/build_packets_check_directions.cjs. Do not edit.\n'
    + '// The directions of the checks (Quantity Discrimination, Missing Number, Math Fluency, Maze, Vocabulary), each line\n'
    + '// of the "Get ready" screen as one recording, and the instruction lines of the Adaptive Word Reading Check: a machine\n'
    + '// voice (' + vDesc.replace(/, a machine voice$/, '') + '), made ahead of time. No person has listened to each one. A check made on packets-check.html,\n'
    + '// packets-maze.html, packets-vocab.html or packets-cat.html carries the recordings of its own lines;\n'
    + '// nothing is recorded or downloaded when a check is made or opened.\n'
    + '(function (root) {\n  var data = ' + JSON.stringify(data, null, 1).replace(/\n/g, '\n  ') + ';\n'
    + '  root.AlloPacketCheckDirections = data;\n  if (typeof module !== \'undefined\' && module && module.exports) module.exports = data;\n'
    + '})(typeof window !== \'undefined\' ? window : globalThis);\n';
  fs.writeFileSync(OUT, body);
  const written = ['packets_check_directions.js'];
  for (const m of MIRRORS) {
    const dir = path.join(ROOT, m);
    if (!fs.existsSync(dir)) continue;
    fs.writeFileSync(path.join(dir, 'packets_check_directions.js'), body);
    written.push(m + '/packets_check_directions.js');
  }
  return { written, kb: Math.round(Buffer.byteLength(body) / 1024) };
}

(async () => {
  const list = lines();
  if (process.argv.includes('--lines') || process.argv.includes('--extended-lines')) { list.forEach((t) => console.log(t)); return; }
  if (process.argv.includes('--check')) {
    const have = readClips();
    const allowed = new Set(list);
    const missing = list.filter((t) => !have || !have.clips || !/^data:audio\/mpeg;base64,/.test(String(have.clips[t] || '')));
    const extra = have && have.clips ? Object.keys(have.clips).filter((t) => !allowed.has(t)) : [];
    const stale = MIRRORS.filter((m) => fs.existsSync(path.join(ROOT, m, 'packets_check_directions.js')) && fs.readFileSync(path.join(ROOT, m, 'packets_check_directions.js'), 'utf8') !== fs.readFileSync(OUT, 'utf8'));
    if (missing.length || extra.length || stale.length) {
      missing.forEach((t) => console.error('No recording of: ' + t));
      extra.forEach((t) => console.error('A recording of words no screen shows: ' + t));
      stale.forEach((m) => console.error('Stale copy: ' + m + '/packets_check_directions.js'));
      process.exitCode = 1;
      return;
    }
    console.log('check directions are current (' + Object.keys(have.clips).length + ' lines recorded)');
    return;
  }
  const useVertex = process.argv.includes('--record-vertex');
  const have = process.argv.includes('--all') ? null : readClips();
  const kept = {};
  if (have && have.clips) list.forEach((t) => { if (/^data:audio\/mpeg;base64,/.test(String(have.clips[t] || '')) && have.ms && have.ms[t] > 0) kept[t] = { uri: have.clips[t], ms: have.ms[t] }; });
  const todo = list.filter((t) => !kept[t]);
  if (!todo.length) { console.log('Every line already has a recording (' + list.length + ' lines). Nothing to record; --all records them again.'); return; }
  console.log('Recording ' + todo.length + ' line(s); keeping ' + Object.keys(kept).length + '.');
  const made = useVertex ? await recordVertex(todo, { concurrency: 2 }) : await record(todo);
  const voiceLabel = useVertex ? ('Vertex AI ' + VERTEX_MODEL + ' (voice ' + VERTEX_VOICE + '), a machine voice') : undefined;
  const clips = {};
  list.forEach((t) => { clips[t] = kept[t] || made[t]; });
  const out = write(clips, voiceLabel);
  console.log('Wrote ' + out.written.join(', ') + ' (' + out.kb + ' KB, ' + list.length + ' lines).');
})().catch((e) => { console.error(String(e && e.message || e)); process.exitCode = 1; });
