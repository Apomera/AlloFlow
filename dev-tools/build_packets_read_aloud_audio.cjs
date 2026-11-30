#!/usr/bin/env node
'use strict';
// Records the fixed text that Read aloud says in the Life Skills, Manipulatives and STEM Lab files (their starter sets,
// in practice and in a check), 2026-11-30, and writes one file of recordings for each maker:
//   packets_read_aloud_life_skills.js, packets_read_aloud_manipulatives.js, packets_read_aloud_stem_lab.js
// (window.AlloPacketReadAloudClips.life_skills / .manipulatives / .stem_lab). A maker puts into a file only the
// recordings that file can say (the loader's pickReadAloudClips), and the file's Read aloud plays them when every piece
// of the screen has one (takeHomeReadAloud); otherwise the device voice reads that screen, as before.
//
// The words are not written here. Each starter file is built by its maker and run in jsdom, screen by screen, and the
// pieces Read aloud would say are taken from the file itself (the prompt, the parts of the directions, the choices and
// "Choice n of total"), so a recording always says what the screen says. A recording is keyed by those words
// (readAloudClipKey). A piece whose words change gets no recording until this is run again: --check then fails.
// Teacher-typed text has none and is read by the device voice.
//
// Prices, times and units are said the way a person says them (Aaron, 2026-11-30): "$2.75" is recorded as "two
// dollars and seventy-five cents", "3:15" as "three fifteen", "5 cm" as "five centimeters" (spokenFor); the key stays
// the text on screen. The voice is the one the read-along maker uses (Kokoro-82M, voice af_heart), run in a real
// browser on packets-voice.html through packets_voice_engine.js. Each clip is brought to the loudness of the Sound
// Skills Check recordings, its silence at each end cut to TRIM, and made an MP3 at KBPS (one channel, 24 kHz): the
// rate of the meaning recordings, as these are sentences too.
//
//   node dev-tools/build_packets_read_aloud_audio.cjs           record what has no recording, then write the files
//   node dev-tools/build_packets_read_aloud_audio.cjs --all     record every clip again
//   node dev-tools/build_packets_read_aloud_audio.cjs --check   fail if a clip is missing, extra, said differently, or a copy is stale
//   node dev-tools/build_packets_read_aloud_audio.cjs --plan    print each piece and the words recorded for it (no browser)
//
// Recording downloads the voice (about 88 MB) from Hugging Face and runs one browser for some minutes: a heavy job.
// Clips whose words are unchanged are kept byte for byte. A machine voice does not say a line the same way twice, so
// --check compares words, never sound.
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const ROOT = path.resolve(__dirname, '..');
const MIRRORS = ['desktop/web-app/public', 'desktop/app-build', 'desktop/web-app/build'];
const VOICE = 'af_heart';
const RATE = 24000;
const KBPS = 32;
const PEAK_MAX = 0.891; // -1 dBFS
const TRIM = { lead: 40, tail: 60 };
const GAP_NOTE = 'the player leaves 320 ms between pieces and 120 ms after "Choice n of total"';

const { JSDOM } = require(path.join(ROOT, 'node_modules/jsdom'));
require(path.join(ROOT, 'word_sounds_take_home_loader.js'));
const loader = globalThis.AlloWordSoundsTakeHome;
const clipKey = loader.readAloudClipKey;

// ---------------------------------------------------------------------------------------------------------------
// The starter files of each maker. Each is built as the maker page builds it: the items go through the page's text
// box (formatItemsText, then parseItemsText), and a mixed Life Skills file takes the first item of each domain.
const life = require(path.join(ROOT, 'packet_life_skills_builder.js'));
const manip = require(path.join(ROOT, 'packet_manipulative_builder.js'));
const stem = require(path.join(ROOT, 'packet_stem_lab_builder.js'));
const viaText = (mod, activity, items) => {
  try { const back = mod.parseItemsText(activity, mod.formatItemsText(activity, items)); return Array.isArray(back) && back.length ? back : items; } catch (_) { return items; }
};
const MAKERS = {
  life_skills: {
    file: 'packets_read_aloud_life_skills.js',
    files() {
      const out = [];
      for (const mode of ['practice', 'probe']) {
        life.STARTER_SETS.forEach((s) => {
          if (s.activity === 'mixed') {
            const blocks = life.ACTIVITIES.map((a) => ({ activity: a, items: [life.defaultStarterFor(a).items[0]] }));
            out.push({ name: s.id + ' ' + mode, mode, build: (o) => life.buildLifeSkillsPacket(Object.assign({ loader, activity: 'mixed', blocks, mode, allowReadAloudInCheck: mode === 'probe' ? true : undefined }, o)) });
            return;
          }
          const variants = [{ tag: '', items: s.items }, { tag: ' (from the text box)', items: viaText(life, s.activity, s.items) }];
          if (mode === 'practice' && s.stretchItems && s.stretchItems.length) variants.push({ tag: ' (stretch)', items: s.stretchItems });
          variants.forEach((v) => {
            out.push({ name: s.id + v.tag + ' ' + mode, mode, build: (o) => life.buildLifeSkillsPacket(Object.assign({ loader, starterId: s.id, activity: s.activity, items: v.items, mode }, o)) });
            // A signs check reads aloud only with the accommodation on.
            if (mode === 'probe' && s.activity === 'life_signs') out.push({ name: s.id + v.tag + ' probe (read aloud on)', mode, build: (o) => life.buildLifeSkillsPacket(Object.assign({ loader, starterId: s.id, activity: s.activity, items: v.items, mode, allowReadAloudInCheck: true }, o)) });
          });
        });
      }
      return out;
    },
  },
  manipulatives: {
    file: 'packets_read_aloud_manipulatives.js',
    files() {
      const out = [];
      for (const mode of ['practice', 'probe']) {
        manip.STARTER_SETS.forEach((s) => {
          const variants = [{ tag: '', items: s.items }, { tag: ' (from the text box)', items: viaText(manip, s.activity, s.items) }];
          if (mode === 'practice' && s.stretchItems && s.stretchItems.length) variants.push({ tag: ' (stretch)', items: s.stretchItems });
          variants.forEach((v) => out.push({ name: s.id + v.tag + ' ' + mode, mode, build: (o) => manip.buildManipulativePacket(Object.assign({ loader, starterId: s.id, activity: s.activity, items: v.items, mode }, o)) }));
        });
      }
      return out;
    },
  },
  stem_lab: {
    file: 'packets_read_aloud_stem_lab.js',
    files() {
      const out = [];
      for (const mode of ['practice', 'probe']) {
        stem.starters().forEach((s) => {
          out.push({ name: s.id + ' ' + mode, mode, build: (o) => stem.buildStemLabPacket(Object.assign({ loader, activity: s.activity, title: s.title, items: s.items, datasetCsv: s.datasetCsv, unit: s.unit, mode }, o)) });
        });
      }
      return out;
    },
  },
};

// Runs one built file in jsdom and goes through its screens (Skip in a check, Next in practice). On each screen it
// presses Read aloud with a stand-in set of recordings that has every key, and notes the keys looked up, in order.
// lessonHook: (lesson) => lesson, run on the file's own lesson before the player starts.
async function screensOf(html, lessonHook) {
  const open = '\nvar lesson=', close = ';\nvar labels=';
  const a = html.indexOf(open), b = html.indexOf(close, a);
  if (a < 0 || b < 0) throw new Error('The file has no lesson where the player reads it.');
  html = html.slice(0, a) + open + 'window.__lessonHook(' + html.slice(a + open.length, b) + ')' + html.slice(b);
  const looked = [];
  const URI = 'data:audio/mpeg;base64,AAAA';
  const every = new Proxy({}, {
    getOwnPropertyDescriptor(t, k) { looked.push(String(k)); return { value: URI, writable: true, enumerable: true, configurable: true }; },
    get(t, k) { return typeof k === 'string' ? URI : undefined; },
  });
  const dom = new JSDOM(html, { url: 'https://packets.local/plan.html', runScripts: 'dangerously', pretendToBeVisual: true, beforeParse(win) {
    win.speechSynthesis = { speaking: false, pending: false, getVoices() { return [{ name: 'Local', lang: 'en-US', localService: true }]; }, speak() {}, cancel() {}, addEventListener() {}, removeEventListener() {} };
    win.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } };
    win.Audio = class { play() { return new Promise(() => {}); } pause() {} };
    win.URL.createObjectURL = () => 'blob:x'; win.URL.revokeObjectURL = () => {};
    win.__lessonHook = (lesson) => { const l = lessonHook ? lessonHook(lesson) : lesson; if (!lessonHook) l.readAloudClips = every; return l; };
  } });
  const doc = dom.window.document;
  const screens = [];
  try {
    const name = doc.getElementById('learner-name');
    if (name) name.value = 'Planner';
    const first = doc.querySelector('#app button.primary');
    if (first) first.click();
    for (let guard = 0; guard < 80; guard++) {
      const begin = doc.querySelector('[data-check-begin]');
      if (begin) { begin.click(); continue; }
      const btn = doc.querySelector('[data-read-aloud-btn]');
      if (btn) {
        looked.length = 0;
        btn.click();
        screens.push({ heading: ((doc.querySelector('#app h2') || {}).textContent || '').trim(), keys: looked.slice(), read: btn.getAttribute('aria-pressed') === 'true', doc });
        if (btn.getAttribute('aria-pressed') === 'true') btn.click();
      }
      const skip = doc.querySelector('[data-skip]');
      const next = doc.querySelector('[data-next]');
      // A tap within a quarter second of a new item is not counted as an answer.
      if (skip) { await new Promise((r) => setTimeout(r, 270)); skip.click(); }
      else if (next) { next.hidden = false; next.click(); }
      else break;
    }
  } finally {
    dom.window.close();
  }
  return screens.map((s) => ({ heading: s.heading, keys: s.keys, read: s.read }));
}

async function plan() {
  const out = {};
  for (const id of Object.keys(MAKERS)) {
    const keys = new Map();
    for (const f of MAKERS[id].files()) {
      const built = f.build({});
      if (!/kit\.readAloud=/.test(built.html)) continue;
      const screens = await screensOf(built.html, null);
      if (!screens.length) throw new Error(id + ' ' + f.name + ': no screen with Read aloud.');
      screens.forEach((s) => s.keys.forEach((k) => {
        if (clipKey(k) !== k) throw new Error('Not a key: ' + k);
        const e = keys.get(k) || { modes: new Set(), files: new Set() };
        e.modes.add(f.mode === 'probe' ? 'c' : 'p');
        e.files.add(f.name);
        keys.set(k, e);
      }));
    }
    out[id] = [...keys.keys()].sort().map((k) => ({ key: k, modes: [...keys.get(k).modes].sort().join('').replace('cp', 'pc'), spoken: spokenFor(k) }));
  }
  return out;
}

// ---------------------------------------------------------------------------------------------------------------
// The words recorded for a piece: prices, times, dates, fractions, units and signs as a person says them.
const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
function words(n) {
  n = Math.round(Number(n));
  if (n < 0) return 'negative ' + words(-n);
  if (n < 20) return ONES[n];
  if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? '-' + ONES[n % 10] : '');
  if (n < 1000) return ONES[Math.floor(n / 100)] + ' hundred' + (n % 100 ? ' ' + words(n % 100) : '');
  if (n < 1000000) return words(Math.floor(n / 1000)) + ' thousand' + (n % 1000 ? ' ' + words(n % 1000) : '');
  return String(n);
}
const ORD = { one: 'first', two: 'second', three: 'third', five: 'fifth', eight: 'eighth', nine: 'ninth', twelve: 'twelfth' };
function ordinal(n) {
  const w = words(n);
  const m = /(.*?)([a-z]+)$/.exec(w);
  const last = m[2];
  const o = ORD[last] || (last.endsWith('y') ? last.slice(0, -1) + 'ieth' : last + 'th');
  return m[1] + o;
}
const DENOM = { 2: ['half', 'halves'], 3: ['third', 'thirds'], 4: ['fourth', 'fourths'], 5: ['fifth', 'fifths'], 6: ['sixth', 'sixths'], 8: ['eighth', 'eighths'], 10: ['tenth', 'tenths'], 12: ['twelfth', 'twelfths'] };
const MONTHS = { Jan: 'January', Feb: 'February', Mar: 'March', Apr: 'April', Jun: 'June', Jul: 'July', Aug: 'August', Sep: 'September', Sept: 'September', Oct: 'October', Nov: 'November', Dec: 'December' };
const FULL_MONTHS = 'January|February|March|April|May|June|July|August|September|October|November|December';
const TIMES = String.fromCharCode(215), DOT = String.fromCharCode(183), ARROW = String.fromCharCode(8594), DEG = String.fromCharCode(176);
function money(d, c) {
  const dollars = Number(d), cents = Number(c || 0);
  const parts = [];
  if (dollars) parts.push(words(dollars) + (dollars === 1 ? ' dollar' : ' dollars'));
  if (cents) parts.push(words(cents) + (cents === 1 ? ' cent' : ' cents'));
  return parts.length ? parts.join(' and ') : 'zero dollars';
}
function clock(h, m, half) {
  const hh = words(Number(h)), mm = Number(m);
  const ap = half ? (half.toUpperCase() === 'AM' ? ' a.m.' : ' p.m.') : '';
  if (mm === 0) return hh + (ap || " o'clock");
  return hh + ' ' + (mm < 10 ? 'oh ' + words(mm) : words(mm)) + ap;
}
function fraction(a, b) {
  const n = Number(a), d = DENOM[Number(b)];
  if (!d) return words(n) + ' over ' + words(Number(b));
  return words(n) + ' ' + (n === 1 ? d[0] : d[1]);
}
function spokenFor(key) {
  let s = ' ' + key + ' ';
  s = s.split(ARROW).join(' ').split(DOT).join(',').replace(/\s+,/g, ',');
  s = s.replace(/&/g, ' and ');
  // Prices; a whole-dollar price before a noun is one word ("a twenty-dollar bill").
  s = s.replace(/\$(\d+)\.00 (bill|grocery budget|budget)\b/g, (_, d, w) => words(d) + '-dollar ' + w);
  s = s.replace(/\$(\d+)(?:\.(\d{2}))?/g, (_, d, c) => money(d, c));
  // Times, and a span of two times.
  s = s.replace(/\b(\d{1,2}):(\d{2})\s*(AM|PM)?\s+-\s+(\d{1,2}):(\d{2})\s*(AM|PM)?/g, (_, h1, m1, a1, h2, m2, a2) => clock(h1, m1, a1) + ' to ' + clock(h2, m2, a2));
  s = s.replace(/\b(\d{1,2}):(\d{2})(?:\s*(AM|PM)\b)?/g, (_, h, m, a) => clock(h, m, a));
  // Dates: "Oct 12" and "November 10" as "October twelfth" and "November tenth".
  s = s.replace(new RegExp('\\b(' + Object.keys(MONTHS).join('|') + ')\\.? (\\d{1,2})\\b', 'g'), (_, mo, d) => MONTHS[mo] + ' ' + ordinal(d));
  s = s.replace(new RegExp('\\b(' + FULL_MONTHS + ') (\\d{1,2})\\b', 'g'), (_, mo, d) => mo + ' ' + ordinal(d));
  // A hop: "hop -5" is a hop back of five, "hop +7" a hop forward of seven.
  s = s.replace(/\bhop -(\d+)/g, (_, n) => 'hop minus ' + words(n));
  s = s.replace(/\bhop \+(\d+)/g, 'hop plus $1');
  // Mixed numbers and fractions.
  s = s.replace(/(^|[^\w/])(\d+) and (\d+)\/(\d+)\b/g, (_, pre, w, a, b) => pre + words(w) + ' and ' + fraction(a, b));
  s = s.replace(/(^|[^\w/])(\d+)\/(\d+)(?![\w/])/g, (_, pre, a, b) => pre + fraction(a, b));
  // Comparison signs, a ratio written with "/", the multiplication sign and the letter x used for "times".
  s = s.replace(/<,\s*=,\s*or\s*>/g, 'less than, equal to, or greater than');
  s = s.replace(/\b(length) \/ (height)\b/g, '$1 divided by $2');
  s = s.replace(/\bDot ?\/ ?Range\b/g, 'Dot Range');
  s = s.replace(/\bIMA\b/g, 'I.M.A.');
  s = s.replace(/\bforce x distance\b/g, 'force times distance');
  s = s.replace(new RegExp('(\\d+) ' + TIMES + ' (\\d+) (rectangular|array)', 'g'), (_, a, b, w) => words(a) + ' by ' + words(b) + ' ' + w);
  s = s.replace(new RegExp('\\s*' + TIMES + '\\s*', 'g'), ' times ');
  // Signed numbers: "(-5)" and "-4" are negative numbers.
  s = s.replace(/(^|[\s(])-(\d+)\b/g, (_, pre, n) => pre + 'negative ' + words(n));
  s = s.replace(/(\S) \+ /g, '$1 plus ').replace(/(\d|x|\)) - (\d|\()/g, '$1 minus $2').replace(/ = /g, ' equals ');
  s = s.replace(/\((negative [a-z-]+)\)/g, '$1');
  s = s.replace(/\b(\d+)x\b/g, (_, n) => words(n) + ' x');
  // Ranges of numbers: "3-4 days".
  s = s.replace(/\b(\d+)-(\d+) (days|hours|minutes|weeks)\b/g, (_, a, b, u) => words(a) + ' to ' + words(b) + ' ' + u);
  // Units.
  s = s.replace(/\(in cm\/s\)/g, '(in centimeters per second)').replace(/\bcm\/s\b/g, 'centimeters per second');
  s = s.replace(/\(in cm\)/g, '(in centimeters)').replace(/(\d) ?cm\b/g, '$1 centimeters').replace(/\bin cm\b/g, 'in centimeters');
  s = s.replace(/\(in N\)/g, '(in newtons)').replace(/\b(\d+) N\b/g, (_, n) => words(n) + (n === '1' ? ' newton' : ' newtons')).replace(/ newtons (box|crate|load)\b/g, ' newton $1');
  s = s.replace(/\b(\d+) m\b/g, (_, n) => words(n) + (n === '1' ? ' meter' : ' meters'));
  s = s.replace(/\b(\d+)V\b/g, (_, n) => words(n) + '-volt');
  s = s.replace(/\b(\d+) deg\b/g, (_, n) => words(n) + ' degrees');
  s = s.replace(new RegExp('(\\d+)' + DEG, 'g'), (_, n) => words(n) + ' degrees');
  // Emergency number, then words in capitals (a sign's words) said as words, not letters.
  s = s.replace(/\b911\b/g, 'nine one one');
  s = s.replace(/\b[A-Z]{2,}\b/g, (w) => (/^(I\.M\.A|AM|PM)$/.test(w) ? w : w.toLowerCase()));
  s = s.replace(/\.\./g, '.').replace(/\s+/g, ' ').replace(/\s+([,.?!:;)])/g, '$1').replace(/\(\s+/g, '(').trim();
  return s;
}

// ---------------------------------------------------------------------------------------------------------------
function dataFile(id) { return path.join(ROOT, MAKERS[id].file); }
function readStore(id) {
  const file = dataFile(id);
  if (!fs.existsSync(file)) return null;
  const g = {};
  new Function('window', 'module', fs.readFileSync(file, 'utf8')).call(g, g, undefined);
  return g.AlloPacketReadAloudClips && g.AlloPacketReadAloudClips[id] || null;
}
const isUri = (u) => typeof u === 'string' && /^data:audio\/mpeg;base64,[A-Za-z0-9+/]/.test(u);
function soundCheckLoudness() {
  try {
    const g = {};
    new Function('window', 'module', fs.readFileSync(path.join(ROOT, 'packets_sound_check_audio.js'), 'utf8')).call(g, g, undefined);
    const v = Number(g.AlloSoundCheckAudio && g.AlloSoundCheckAudio.loudnessRms);
    return v > 0 ? v : 0.1;
  } catch (_) { return 0.1; }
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

// In the page: speak, decode to one channel at RATE and measure; then gain, silence cut and MP3.
function pageHelpers() {
  const W = window;
  W.__ra = { pcm: {} };
  const bytesToB64 = (u8) => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); };
  W.__ra.say = async (key, text, voice, rate) => {
    const wav = await W.AlloPacketVoiceEngine.speak(text, voice, {});
    const ctx = new OfflineAudioContext(1, 1, rate);
    const buf = await ctx.decodeAudioData(wav.buffer.slice(wav.byteOffset, wav.byteOffset + wav.byteLength));
    const n = buf.length, out = new Float32Array(n);
    for (let c = 0; c < buf.numberOfChannels; c++) { const d = buf.getChannelData(c); for (let i = 0; i < n; i++) out[i] += d[i] / buf.numberOfChannels; }
    let pcm = out;
    if (buf.sampleRate !== rate) {
      const off = new OfflineAudioContext(1, Math.ceil(n * rate / buf.sampleRate), rate);
      const src = off.createBufferSource(); const b2 = off.createBuffer(1, n, buf.sampleRate); b2.copyToChannel(out, 0); src.buffer = b2; src.connect(off.destination); src.start();
      pcm = (await off.startRendering()).getChannelData(0);
    }
    W.__ra.pcm[key] = pcm;
    let peak = 0; for (let i = 0; i < pcm.length; i++) { const a = Math.abs(pcm[i]); if (a > peak) peak = a; }
    const F = Math.round(rate * 0.02), frames = [];
    for (let i = 0; i + F <= pcm.length; i += F) { let s = 0; for (let j = i; j < i + F; j++) s += pcm[j] * pcm[j]; frames.push(s / F); }
    const top = Math.max(0, ...frames), voiced = frames.filter((x) => x >= top * 0.01);
    const rms = voiced.length ? Math.sqrt(voiced.reduce((a, b) => a + b, 0) / voiced.length) : 0;
    return { ms: Math.round(pcm.length / rate * 1000), peak, rms };
  };
  W.__ra.encode = (key, gain, rate, kbps, trim) => {
    const src = W.__ra.pcm[key];
    delete W.__ra.pcm[key];
    let peak = 0;
    for (let i = 0; i < src.length; i++) { const x = Math.abs(src[i] * gain); if (x > peak) peak = x; }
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
    return { uri: 'data:audio/mpeg;base64,' + bytesToB64(mp3), bytes: mp3.length, ms: Math.round(n / rate * 1000) };
  };
}

async function record(todo, target) {
  const { chromium } = require(path.join(ROOT, 'node_modules/playwright'));
  const { server, base } = await serve();
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await (await browser.newContext()).newPage();
    page.on('pageerror', (e) => console.log('page error: ' + String(e && e.message || e).slice(0, 200)));
    await page.goto(base + 'packets-voice.html', { waitUntil: 'load' });
    await page.evaluate(pageHelpers);
    console.log('Getting the voice (about 88 MB, from Hugging Face)...');
    let started = null;
    for (let attempt = 1; attempt <= 3; attempt++) {
      started = await page.evaluate(() => window.AlloPacketVoiceEngine.get().then(() => window.AlloPacketVoiceEngine.getMp3()).then((mp3) => ({ ok: true, mp3: !!mp3 }), (e) => ({ ok: false, why: String(e && e.message || e) })));
      if (started.ok) break;
      console.log('  try ' + attempt + ' of 3 did not start: ' + started.why);
    }
    if (!started.ok) throw new Error('The voice did not start: ' + started.why);
    if (!started.mp3) throw new Error('The MP3 encoder did not arrive.');
    const clips = {};
    let i = 0;
    for (const t of todo) {
      i++;
      const f = await page.evaluate(([key, say, voice, rate]) => window.__ra.say(key, say, voice, rate), [t.key, t.spoken, VOICE, RATE]);
      // A recording far shorter than its words failed; one far longer ran on.
      const least = Math.max(300, t.spoken.length * 30), most = 2500 + t.spoken.length * 160;
      if (f.ms < least || f.ms > most) throw new Error('The recording of "' + t.spoken + '" is ' + f.ms + ' ms long, outside ' + least + '-' + most + ' ms.');
      if (!(f.rms > 0)) throw new Error('The recording of "' + t.spoken + '" is silent.');
      const gain = Math.min(target / f.rms, PEAK_MAX / Math.max(1e-6, f.peak));
      const made = await page.evaluate(([key, g, rate, kbps, trim]) => window.__ra.encode(key, g, rate, kbps, trim), [t.key, gain, RATE, KBPS, TRIM]);
      if (!isUri(made.uri)) throw new Error('No MP3 for ' + t.key);
      clips[t.maker + '|' + t.key] = { uri: made.uri, ms: made.ms };
      console.log('  ' + i + '/' + todo.length + ' ' + (made.ms / 1000).toFixed(1) + ' s, ' + Math.round(made.bytes / 1024) + ' KB: ' + t.spoken);
    }
    return clips;
  } finally {
    await browser.close();
    server.close();
  }
}

function write(id, entries, target) {
  const day = new Date();
  const made = day.getFullYear() + '-' + String(day.getMonth() + 1).padStart(2, '0') + '-' + String(day.getDate()).padStart(2, '0');
  const data = {
    voice: 'Kokoro-82M text-to-speech (voice ' + VOICE + '), a machine voice', made: made, humanReviewed: false,
    kbps: KBPS, loudnessRms: Math.round(target * 1e5) / 1e5, gaps: GAP_NOTE,
    // Words the reader adds to the file's own words ("Sign: ...", "Location: ...", "(needed)"): see pickReadAloudClips.
    glue: ['Sign', 'Location', 'needed'],
    modes: {}, spoken: {}, ms: {}, clips: {},
  };
  entries.forEach((e) => {
    data.modes[e.key] = e.modes;
    if (e.spoken !== e.key) data.spoken[e.key] = e.spoken;
    data.ms[e.key] = e.ms;
    data.clips[e.key] = e.uri;
  });
  const name = MAKERS[id].file;
  const body = '// Generated by dev-tools/build_packets_read_aloud_audio.cjs. Do not edit.\n'
    + '// Recordings of the fixed text Read aloud says in the ' + id.replace(/_/g, ' ') + ' starter files: a machine voice\n'
    + '// (Kokoro-82M), made ahead of time, keyed by the words on screen. No person has listened to each one. A file made\n'
    + '// on the maker page carries the recordings of its own words (pickReadAloudClips in the loader); nothing is recorded\n'
    + '// or downloaded when a file is made or opened.\n'
    + '(function (root) {\n  var data = ' + JSON.stringify(data, null, 1).replace(/\n/g, '\n  ') + ';\n'
    + '  root.AlloPacketReadAloudClips = root.AlloPacketReadAloudClips || {};\n  root.AlloPacketReadAloudClips.' + id + ' = data;\n'
    + '  if (typeof module !== \'undefined\' && module && module.exports) module.exports = data;\n'
    + '})(typeof window !== \'undefined\' ? window : globalThis);\n';
  fs.writeFileSync(path.join(ROOT, name), body);
  const written = [name];
  for (const m of MIRRORS) {
    const dir = path.join(ROOT, m);
    if (!fs.existsSync(dir)) continue;
    fs.writeFileSync(path.join(dir, name), body);
    written.push(m + '/' + name);
  }
  return { written, kb: Math.round(Buffer.byteLength(body) / 1024) };
}

if (require.main === module) (async () => {
  const planned = await plan();
  if (process.argv.includes('--plan')) {
    Object.keys(planned).forEach((id) => {
      console.log('== ' + id + ': ' + planned[id].length + ' pieces, ' + planned[id].reduce((a, e) => a + e.spoken.length, 0) + ' characters to say');
      planned[id].forEach((e) => console.log('  [' + e.modes + '] ' + e.key + (e.spoken !== e.key ? '\n        -> ' + e.spoken : '')));
    });
    return;
  }
  if (process.argv.includes('--check')) {
    let bad = 0;
    Object.keys(planned).forEach((id) => {
      const have = readStore(id);
      const want = planned[id];
      if (!have) { console.error('No ' + MAKERS[id].file + ' yet.'); bad++; return; }
      want.forEach((e) => {
        if (!isUri(have.clips[e.key])) { console.error(id + ': no recording of: ' + e.key); bad++; }
        else if ((have.spoken[e.key] || e.key) !== e.spoken) { console.error(id + ': recorded as "' + (have.spoken[e.key] || e.key) + '", now said "' + e.spoken + '"'); bad++; }
        else if (have.modes[e.key] !== e.modes) { console.error(id + ': said in ' + e.modes + ', the file says ' + have.modes[e.key] + ': ' + e.key); bad++; }
      });
      Object.keys(have.clips).filter((k) => !want.some((e) => e.key === k)).forEach((k) => { console.error(id + ': a recording no screen says: ' + k); bad++; });
      const root = fs.readFileSync(dataFile(id), 'utf8');
      MIRRORS.forEach((m) => { const p = path.join(ROOT, m, MAKERS[id].file); if (fs.existsSync(path.join(ROOT, m)) && (!fs.existsSync(p) || fs.readFileSync(p, 'utf8') !== root)) { console.error('Stale copy: ' + m + '/' + MAKERS[id].file); bad++; } });
    });
    if (bad) { process.exitCode = 1; return; }
    console.log('read-aloud recordings are current (' + Object.keys(planned).map((id) => planned[id].length + ' ' + id.replace(/_/g, ' ')).join(', ') + ')');
    return;
  }
  const all = process.argv.includes('--all');
  const stores = {}, kept = {}, todo = [];
  let target = 0;
  Object.keys(planned).forEach((id) => {
    stores[id] = all ? null : readStore(id);
    if (stores[id] && stores[id].loudnessRms > 0) target = stores[id].loudnessRms;
    planned[id].forEach((e) => {
      const h = stores[id];
      if (h && isUri(h.clips[e.key]) && (h.spoken[e.key] || e.key) === e.spoken && h.ms[e.key] > 0) kept[id + '|' + e.key] = { uri: h.clips[e.key], ms: h.ms[e.key] };
      else todo.push({ maker: id, key: e.key, spoken: e.spoken });
    });
  });
  if (!target) target = soundCheckLoudness();
  if (!todo.length) { console.log('Every piece already has a recording. Nothing to record; --all records them again.'); return; }
  console.log('Recording ' + todo.length + ' piece(s); keeping ' + Object.keys(kept).length + '. Loudness ' + target + ' RMS, ' + KBPS + ' kbps.');
  const made = await record(todo, target);
  Object.keys(planned).forEach((id) => {
    const entries = planned[id].map((e) => Object.assign({}, e, kept[id + '|' + e.key] || made[id + '|' + e.key]));
    const missing = entries.filter((e) => !isUri(e.uri));
    if (missing.length) throw new Error('Not written: no clip for ' + missing.map((e) => e.key).join(', '));
    const res = write(id, entries, target);
    console.log('Wrote ' + res.written.join(', ') + ' (' + res.kb + ' KB, ' + entries.length + ' pieces).');
  });
})().catch((e) => { console.error(String(e && e.stack || e)); process.exitCode = 1; });

module.exports = { spokenFor, plan, screensOf, MAKERS };
