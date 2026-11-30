#!/usr/bin/env node
'use strict';
// Makes the recordings of the Branching Sound Skills Check (packet_sound_check_builder.js), 2026-11-30, and writes
// packets_sound_check_audio.js (window.AlloSoundCheckAudio). The check said its prompts with the device's own voice,
// which reads "/m/ - /a/ - /p/" as the letter names "m, a, p": not a sound-skills check. Now a prompt is played as a
// list of clips (the builder's promptParts and resolvePrompt):
//   say:<words>   the words of a prompt, in the machine voice the read-along maker uses (Kokoro-82M, voice af_heart),
//                 run in a real browser on packets-voice.html through packets_voice_engine.js;
//   sound:<s>     a speech sound: the RECORDED sound clip of audio_bank.json `phonemes` (the clips the Word Sounds
//                 take-home player plays), never a voice reading a letter;
//   word:<w>      an answer choice: first the Kokoro word banks the Word Sounds files use (word_audio_kokoro_bank.json,
//                 then word_audio_shards/, both af_heart, made with the carrier recipe), and only a word neither has is
//                 voiced here (Kokoro, the word alone). Numbers are their words ("2" is word:two).
// The words to record are not written here: they come from the builder's own items (audioKeys), so a recording always
// says what the check asks. Every clip goes through one recipe in the browser: decoded, one channel at 24 kHz, a gain
// so it is as loud as the bank's words (their median loudness over the voiced part; never above -1 dBFS peak), the
// silence at its start and end cut to TRIM (lead, tail: the player adds silence next to a sound up to SOUND_GAP_MS),
// and MP3 at 64 kbps (the same encoder as the read-along maker; MP3 plays on every browser, webm/opus not on all).
//
//   node dev-tools/build_packets_sound_check_audio.cjs           record what has no recording, then write the file
//   node dev-tools/build_packets_sound_check_audio.cjs --all     record every clip again
//   node dev-tools/build_packets_sound_check_audio.cjs --check   fail if a clip is missing, extra or a copy is stale
//   node dev-tools/build_packets_sound_check_audio.cjs --plan    print each clip and where it comes from (no browser)
//
// Recording runs one browser for a few minutes and, when a clip needs the voice, downloads it (about 88 MB) from
// Hugging Face: a heavy job. Clips that already have a recording are kept byte for byte. The file is written only when
// every clip is there. A machine voice does not say a line the same way twice, so --check compares words, never sound.
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const ROOT = path.resolve(__dirname, '..');
const NAME = 'packets_sound_check_audio.js';
const OUT = path.join(ROOT, NAME);
const MIRRORS = ['desktop/web-app/public', 'desktop/app-build', 'desktop/web-app/build'];
const VOICE = 'af_heart';
const RATE = 24000;
const KBPS = 64;
const PEAK_MAX = 0.891; // -1 dBFS
// The silence each clip keeps at its start and end, in ms (the player adds the rest of SOUND_GAP_MS next to a sound).
const TRIM = { lead: 40, tail: 60 };
const SC = require(path.join(ROOT, 'packet_sound_check_builder.js'));

function readJson(file) { return JSON.parse(fs.readFileSync(path.join(ROOT, file), 'utf8')); }
const isUri = (u) => typeof u === 'string' && /^data:audio\/[a-z0-9.+-]+(?:;[a-z0-9=;-]*)?;base64,[A-Za-z0-9+/]/.test(u);

// Every clip the check needs, and where each comes from.
function plan() {
  const keys = SC.audioKeys();
  const all = [...new Set(keys.prompts.concat(keys.choices))];
  const phonemes = readJson('audio_bank.json').phonemes || {};
  const kokoroBank = (readJson('word_audio_kokoro_bank.json').words) || {};
  const shardIndex = readJson('word_audio_shards/index.json');
  const shardCache = {};
  const fromShard = (w) => {
    const id = shardIndex.words && shardIndex.words[w];
    const meta = id && shardIndex.shards && shardIndex.shards[id];
    if (!meta) return null;
    if (!shardCache[id]) shardCache[id] = readJson('word_audio_shards/' + meta.file);
    return isUri(shardCache[id][w]) ? shardCache[id][w] : null;
  };
  return all.map((key) => {
    const at = key.indexOf(':');
    const kind = key.slice(0, at), text = key.slice(at + 1);
    if (kind === 'say') {
      // A part the voice reads must be words: no sound mark, and no letter on its own (it would be said as its name).
      if (/[/]/.test(text) || /(^|\s)[b-hj-z](\s|[.,?!]|$)/i.test(text)) throw new Error('A part the voice would read has a letter or a sound in it: ' + text);
      return { key, kind, text, from: 'kokoro' };
    }
    if (kind === 'sound') {
      if (!isUri(phonemes[text])) throw new Error('audio_bank.json has no recorded clip of the sound /' + text + '/.');
      return { key, kind, text, from: 'audio_bank.json phonemes', uri: phonemes[text] };
    }
    if (kind === 'word') {
      if (isUri(kokoroBank[text])) return { key, kind, text, from: 'word_audio_kokoro_bank.json', uri: kokoroBank[text] };
      const shard = fromShard(text);
      if (shard) return { key, kind, text, from: 'word_audio_shards', uri: shard };
      return { key, kind, text, from: 'kokoro' };
    }
    throw new Error('Unknown clip: ' + key);
  });
}

function readClips() {
  if (!fs.existsSync(OUT)) return null;
  const g = {};
  new Function('window', 'module', fs.readFileSync(OUT, 'utf8')).call(g, g, undefined);
  return g.AlloSoundCheckAudio || null;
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

// In the page: decode a clip to one channel at RATE, and measure it; then (second step) gain, silence, MP3.
function pageHelpers() {
  const W = window;
  W.__sc = { pcm: {} };
  const toBytes = (b64) => { const bin = atob(b64); const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u; };
  const bytesToB64 = (u8) => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); };
  W.__sc.decode = async (key, bytes, rate) => {
    const ctx = new OfflineAudioContext(1, 1, rate);
    const buf = await ctx.decodeAudioData(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength));
    // Down to one channel (the bank's clips are one channel already; this keeps it so if one is not).
    const n = buf.length, out = new Float32Array(n);
    for (let c = 0; c < buf.numberOfChannels; c++) { const d = buf.getChannelData(c); for (let i = 0; i < n; i++) out[i] += d[i] / buf.numberOfChannels; }
    // For a rate other than RATE, render it again at RATE.
    let pcm = out;
    if (buf.sampleRate !== rate) {
      const off = new OfflineAudioContext(1, Math.ceil(n * rate / buf.sampleRate), rate);
      const src = off.createBufferSource(); const b2 = off.createBuffer(1, n, buf.sampleRate); b2.copyToChannel(out, 0); src.buffer = b2; src.connect(off.destination); src.start();
      pcm = (await off.startRendering()).getChannelData(0);
    }
    W.__sc.pcm[key] = pcm;
    let peak = 0; for (let i = 0; i < pcm.length; i++) { const a = Math.abs(pcm[i]); if (a > peak) peak = a; }
    // Loudness over the voiced part: 20 ms frames within 20 dB of the loudest frame.
    const F = Math.round(rate * 0.02), frames = [];
    for (let i = 0; i + F <= pcm.length; i += F) { let s = 0; for (let j = i; j < i + F; j++) s += pcm[j] * pcm[j]; frames.push(s / F); }
    const top = Math.max(0, ...frames), voiced = frames.filter((x) => x >= top * 0.01);
    const rms = voiced.length ? Math.sqrt(voiced.reduce((a, b) => a + b, 0) / voiced.length) : 0;
    return { ms: Math.round(pcm.length / rate * 1000), peak, rms };
  };
  W.__sc.decodeUri = (key, uri, rate) => W.__sc.decode(key, toBytes(uri.slice(uri.indexOf(',') + 1)), rate);
  W.__sc.encode = (key, gain, rate, kbps, trim) => {
    const src = W.__sc.pcm[key];
    let peak = 0;
    for (let i = 0; i < src.length; i++) { const x = Math.abs(src[i] * gain); if (x > peak) peak = x; }
    // The silence at each end (under 1% of the clip's peak), cut down to trim.lead / trim.tail ms with short fades, so
    // the silence between two clips is the player's (SOUND_GAP_MS), not whatever each recording happened to have.
    const thr = peak * 0.01;
    let a = 0; while (a < src.length && Math.abs(src[a] * gain) <= thr) a++;
    let b = src.length - 1; while (b > a && Math.abs(src[b] * gain) <= thr) b--;
    const from = Math.max(0, a - Math.round(trim.lead * rate / 1000)), to = Math.min(src.length, b + 1 + Math.round(trim.tail * rate / 1000));
    const n = to - from, fin = Math.round(0.008 * rate), fout = Math.round(0.025 * rate);
    const wav = new Uint8Array(44 + n * 2), v = new DataView(wav.buffer);
    const str = (at, s) => { for (let i = 0; i < s.length; i++) wav[at + i] = s.charCodeAt(i); };
    str(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); str(8, 'WAVE'); str(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); str(36, 'data'); v.setUint32(40, n * 2, true);
    for (let i = 0; i < n; i++) {
      const ramp = Math.min(1, (i + 1) / fin, (n - i) / fout);
      const x = Math.max(-1, Math.min(1, src[from + i] * gain * ramp));
      v.setInt16(44 + i * 2, Math.round(x * 32767), true);
    }
    const mp3 = W.AlloPacketVoiceEngine.wavToMp3(wav, kbps);
    if (!mp3) throw new Error('The MP3 encoder gave nothing for ' + key);
    return {
      uri: 'data:audio/mpeg;base64,' + bytesToB64(mp3), bytes: mp3.length, ms: Math.round(n / rate * 1000),
      lead: Math.round((a - from) / rate * 1000), tail: Math.round((to - 1 - b) / rate * 1000),
      before: { ms: Math.round(src.length / rate * 1000), lead: Math.round(a / rate * 1000), tail: Math.round((src.length - 1 - b) / rate * 1000) },
    };
  };
}

async function record(todo, keptTarget) {
  const { chromium } = require(path.join(ROOT, 'node_modules/playwright'));
  const { server, base } = await serve();
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await (await browser.newContext()).newPage();
    page.on('pageerror', (e) => console.log('page error: ' + String(e && e.message || e).slice(0, 200)));
    await page.goto(base + 'packets-voice.html', { waitUntil: 'load' });
    await page.evaluate(pageHelpers);
    const needVoice = todo.some((t) => t.from === 'kokoro');
    if (needVoice) {
      console.log('Getting the voice (about 88 MB, from Hugging Face)...');
      let started = null;
      for (let attempt = 1; attempt <= 3; attempt++) {
        started = await page.evaluate(() => window.AlloPacketVoiceEngine.get().then(() => ({ ok: true }), (e) => ({ ok: false, why: String(e && e.message || e) })));
        if (started.ok) break;
        console.log('  try ' + attempt + ' of 3 did not start: ' + started.why);
      }
      if (!started.ok) throw new Error('The voice did not start: ' + started.why);
    }
    const mp3 = await page.evaluate(() => window.AlloPacketVoiceEngine.getMp3());
    if (!mp3) throw new Error('The MP3 encoder did not arrive.');
    // Step 1: every clip decoded and measured.
    const facts = {};
    for (const t of todo) {
      if (t.from === 'kokoro') {
        facts[t.key] = await page.evaluate(async ([key, say, voice, rate]) => {
          const wav = await window.AlloPacketVoiceEngine.speak(say, voice, {});
          return window.__sc.decode(key, wav, rate);
        }, [t.key, t.text, VOICE, RATE]);
        // A recording far shorter than its words is a failed one; one far longer ran on.
        const least = Math.max(t.kind === 'word' ? 250 : 400, t.text.length * 30), most = 2500 + t.text.length * 220;
        if (facts[t.key].ms < least || facts[t.key].ms > most) throw new Error('The recording of "' + t.text + '" is ' + facts[t.key].ms + ' ms long, outside ' + least + '-' + most + ' ms.');
      } else {
        facts[t.key] = await page.evaluate(([key, uri, rate]) => window.__sc.decodeUri(key, uri, rate), [t.key, t.uri, RATE]);
      }
      if (!(facts[t.key].rms > 0)) throw new Error('The clip ' + t.key + ' is silent.');
      console.log('  ' + String(facts[t.key].ms).padStart(5) + ' ms  ' + t.key + '  (' + t.from + ')');
    }
    // The loudness every clip is brought to: kept from the file when it has one, so a top-up matches the clips kept.
    const bankRms = todo.filter((t) => t.kind === 'word' && t.from !== 'kokoro').map((t) => facts[t.key].rms).sort((a, b) => a - b);
    const target = keptTarget || (bankRms.length ? bankRms[Math.floor(bankRms.length / 2)] : 0.1);
    // Step 2: gain, silence, MP3.
    const clips = {};
    for (const t of todo) {
      const f = facts[t.key];
      const gain = Math.min(target / f.rms, PEAK_MAX / Math.max(1e-6, f.peak));
      const made = await page.evaluate(([key, g, rate, kbps, trim]) => window.__sc.encode(key, g, rate, kbps, trim), [t.key, gain, RATE, KBPS, TRIM]);
      if (!isUri(made.uri)) throw new Error('No MP3 for ' + t.key);
      clips[t.key] = { uri: made.uri, ms: made.ms, lead: made.lead, tail: made.tail, gainDb: Math.round(200 * Math.log10(gain)) / 10, from: t.from };
      console.log('  ' + t.key + ': ' + made.before.ms + ' ms (silence ' + made.before.lead + ' + ' + made.before.tail + ') -> ' + made.ms + ' ms (' + made.lead + ' + ' + made.tail + '), gain ' + clips[t.key].gainDb + ' dB, ' + Math.round(made.bytes / 1024) + ' KB');
    }
    return { clips, target };
  } finally {
    await browser.close();
    server.close();
  }
}

function write(clips, target, order) {
  const day = new Date();
  const made = day.getFullYear() + '-' + String(day.getMonth() + 1).padStart(2, '0') + '-' + String(day.getDate()).padStart(2, '0');
  const data = {
    voice: 'Kokoro-82M text-to-speech (voice ' + VOICE + '), a machine voice, for the words',
    sounds: 'the recorded speech-sound clips of audio_bank.json (phonemes), for the sounds',
    made: made, humanReviewed: false, gapMs: SC.SOUND_GAP_MS, loudnessRms: Math.round(target * 1e5) / 1e5,
    from: {}, gainDb: {}, ms: {}, lead: {}, tail: {}, clips: {},
  };
  order.forEach((key) => {
    const c = clips[key];
    data.from[key] = c.from; data.gainDb[key] = c.gainDb; data.ms[key] = c.ms; data.lead[key] = c.lead; data.tail[key] = c.tail; data.clips[key] = c.uri;
  });
  const body = '// Generated by dev-tools/build_packets_sound_check_audio.cjs. Do not edit.\n'
    + '// The recordings of the Branching Sound Skills Check (packet_sound_check_builder.js): the words of each prompt in a\n'
    + '// machine voice (Kokoro-82M), the speech sounds as the recorded sound clips of audio_bank.json, and each answer\n'
    + '// choice. Made ahead of time; no person has listened to each one. A check plays them on this device, and a file it\n'
    + '// saves carries the clips of its own form; nothing is recorded or downloaded when a check is made or opened.\n'
    + '(function (root) {\n  var data = ' + JSON.stringify(data, null, 1).replace(/\n/g, '\n  ') + ';\n'
    + '  root.AlloSoundCheckAudio = data;\n  if (typeof module !== \'undefined\' && module && module.exports) module.exports = data;\n'
    + '})(typeof window !== \'undefined\' ? window : globalThis);\n';
  fs.writeFileSync(OUT, body);
  const written = [NAME];
  for (const m of MIRRORS) {
    const dir = path.join(ROOT, m);
    if (!fs.existsSync(dir)) continue;
    fs.writeFileSync(path.join(dir, NAME), body);
    written.push(m + '/' + NAME);
  }
  return { written, kb: Math.round(Buffer.byteLength(body) / 1024) };
}

(async () => {
  const list = plan();
  if (process.argv.includes('--plan')) {
    const by = {};
    list.forEach((t) => { by[t.from] = (by[t.from] || 0) + 1; console.log(t.from.padEnd(28) + t.key); });
    console.log(list.length + ' clips: ' + Object.keys(by).map((k) => by[k] + ' from ' + k).join(', '));
    return;
  }
  const keys = list.map((t) => t.key);
  if (process.argv.includes('--check')) {
    const have = readClips();
    const missing = keys.filter((k) => !have || !have.clips || !isUri(have.clips[k]) || !(have.ms && have.ms[k] > 0));
    const extra = have && have.clips ? Object.keys(have.clips).filter((k) => !keys.includes(k)) : [];
    const stale = MIRRORS.filter((m) => fs.existsSync(path.join(ROOT, m, NAME)) && fs.existsSync(OUT) && fs.readFileSync(path.join(ROOT, m, NAME), 'utf8') !== fs.readFileSync(OUT, 'utf8'));
    if (!have || missing.length || extra.length || stale.length) {
      if (!have) console.error('No ' + NAME + ' yet.');
      missing.forEach((k) => console.error('No recording of: ' + k));
      extra.forEach((k) => console.error('A recording no prompt or choice uses: ' + k));
      stale.forEach((m) => console.error('Stale copy: ' + m + '/' + NAME));
      process.exitCode = 1;
      return;
    }
    console.log('sound check recordings are current (' + keys.length + ' clips)');
    return;
  }
  const have = process.argv.includes('--all') ? null : readClips();
  const kept = {};
  if (have && have.clips) {
    list.forEach((t) => {
      const k = t.key;
      if (isUri(have.clips[k]) && have.ms && have.ms[k] > 0) kept[k] = { uri: have.clips[k], ms: have.ms[k], lead: have.lead[k] || 0, tail: have.tail[k] || 0, gainDb: have.gainDb[k] || 0, from: (have.from && have.from[k]) || t.from };
    });
  }
  const todo = list.filter((t) => !kept[t.key]);
  if (!todo.length) { console.log('Every clip already has a recording (' + keys.length + '). Nothing to record; --all records them again.'); return; }
  console.log('Recording ' + todo.length + ' clip(s) (' + todo.filter((t) => t.from === 'kokoro').length + ' with the voice); keeping ' + Object.keys(kept).length + '.');
  const out = await record(todo, have && have.loudnessRms > 0 && Object.keys(kept).length ? have.loudnessRms : 0);
  const clips = {};
  keys.forEach((k) => { clips[k] = kept[k] || out.clips[k]; });
  const missing = keys.filter((k) => !clips[k] || !isUri(clips[k].uri));
  if (missing.length) throw new Error('Not written: no clip for ' + missing.join(', '));
  const res = write(clips, out.target, keys);
  console.log('Wrote ' + res.written.join(', ') + ' (' + res.kb + ' KB, ' + keys.length + ' clips).');
})().catch((e) => { console.error(String(e && e.message || e)); process.exitCode = 1; });
