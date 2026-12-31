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
const os = require('node:os');
const path = require('node:path');
const http = require('node:http');
const { execFile, execFileSync } = require('node:child_process');
const { promisify } = require('node:util');
const execFileAsync = promisify(execFile);
const ROOT = path.resolve(__dirname, '..');
const MIRRORS = ['desktop/web-app/public', 'desktop/app-build', 'desktop/web-app/build'];
const VOICE = 'af_heart';
const VERTEX_MODEL = 'gemini-3.8-flash-tts';
const VERTEX_VOICE = 'Kore';
const VERTEX_STYLE = 'Read in a warm, clear, natural K-12 classroom teacher voice with crisp pronunciation and calm pacing.';
const DEFAULT_TTS_CACHE_DIR = path.join(os.homedir(), '.alloflow', 'tts-cache');
const RATE = 24000;
const KBPS = 32;
const PEAK_MAX = 0.891; // -1 dBFS
const TRIM = { lead: 40, tail: 60 };
const GAP_NOTE = 'the player leaves 320 ms between pieces and 120 ms after "Choice n of total"';

const { JSDOM } = require('jsdom');
require(path.join(ROOT, 'word_sounds_take_home_loader.js'));
const loader = globalThis.AlloWordSoundsTakeHome;
const clipKey = loader.readAloudClipKey;

// ---------------------------------------------------------------------------------------------------------------
// The starter files of each maker. Each is built as the maker page builds it: the items go through the page's text
// box (formatItemsText, then parseItemsText), and a mixed Life Skills file takes the first item of each domain.
const life = require(path.join(ROOT, 'packet_life_skills_builder.js'));
const manip = require(path.join(ROOT, 'packet_manipulative_builder.js'));
const stem = require(path.join(ROOT, 'packet_stem_lab_builder.js'));
const sel = require(path.join(ROOT, 'packet_sel_builder.js'));
const sortWrite = require(path.join(ROOT, 'packet_sort_write_adapters.js'));
const choice = require(path.join(ROOT, 'packet_choice_builder.js'));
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
  sel: {
    file: 'packets_read_aloud_sel.js',
    files() {
      const out = [];
      (sel.STARTER_SETS || []).forEach((s) => {
        if (s.activity === 'mixed') {
          out.push({ name: s.id + ' practice', mode: 'practice', build: (o) => sel.buildSelPacket(Object.assign({ loader, starterId: s.id, activity: 'mixed', blocks: sel.mixedDefaultBlocks() }, o)) });
        } else {
          out.push({ name: s.id + ' practice', mode: 'practice', build: (o) => sel.buildSelPacket(Object.assign({ loader, starterId: s.id, activity: s.activity, items: s.items }, o)) });
        }
      });
      return out;
    },
  },
  choice: {
    file: 'packets_read_aloud_choice.js',
    files() {
      const out = [];
      (choice.templates() || []).forEach((t) => {
        const modes = t.activity === 'choice_board' ? ['practice'] : ['practice', 'probe'];
        modes.forEach((mode) => {
          out.push({
            name: t.id + ' ' + mode,
            mode,
            build: (o) => choice.buildChoicePacket(Object.assign({
              loader,
              adapters: sortWrite,
              lesson: choice.lessonFromChoice({
                loader,
                adapters: sortWrite,
                title: t.title,
                activity: t.activity,
                items: [t.item],
                mode,
                allowReadAloudInCheck: mode === 'probe' ? true : undefined,
              }),
              allowReadAloudInCheck: mode === 'probe' ? true : undefined,
            }, o)),
          });
        });
      });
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
  const { chromium } = require('playwright');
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
    const sr = wavBuf.readUInt32LE(24) || RATE;
    const ch = wavBuf.readUInt16LE(22) || 1;
    const bps = wavBuf.readUInt16LE(34) || 16;
    let off = 12;
    while (off + 8 <= wavBuf.length) {
      const id = wavBuf.toString('ascii', off, off + 4);
      const sz = wavBuf.readUInt32LE(off + 4);
      if (id === 'data') return Math.max(200, Math.round((sz / (sr * ch * (bps / 8))) * 1000));
      off += 8 + sz + (sz % 2);
    }
  }
  return 1200;
}

async function encodeVertexWavToMp3(wavBuf, tmpDir, tag, opts) {
  const wavPath = path.join(tmpDir, tag + '.wav');
  const mp3Path = path.join(tmpDir, tag + '.mp3');
  const trimSilence = !!(opts && opts.trimSilence);
  const kbps = Number(opts && opts.kbps) || KBPS;
  const runEncode = async (af) => {
    await execFileAsync('ffmpeg', [
      '-y', '-loglevel', 'error',
      '-i', wavPath,
      '-af', af,
      '-ar', String(RATE),
      '-ac', '1',
      '-c:a', 'libmp3lame',
      '-b:a', String(kbps) + 'k',
      mp3Path,
    ]);
    return fs.readFileSync(mp3Path);
  };
  fs.writeFileSync(wavPath, wavBuf);
  try {
    const trimAf = 'silenceremove=start_periods=1:start_silence=0.04:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_silence=0.06:start_threshold=-45dB,areverse,apad=pad_dur=0.04,loudnorm=I=-16:TP=-1.5:LRA=11';
    let mp3 = await runEncode(trimSilence ? trimAf : 'loudnorm=I=-16:TP=-1.5:LRA=11');
    let usedTrim = trimSilence;
    if (trimSilence && mp3.length < 600) {
      mp3 = await runEncode('loudnorm=I=-16:TP=-1.5:LRA=11');
      usedTrim = false;
    }
    const ms = usedTrim
      ? Math.max(200, Math.round((mp3.length * 8) / kbps))
      : measureWavMs(wavBuf);
    return { mp3, ms };
  } finally {
    try { fs.unlinkSync(wavPath); } catch (_) {}
    try { fs.unlinkSync(mp3Path); } catch (_) {}
  }
}

async function recordVertex(todo, opts) {
  const o = opts && typeof opts === 'object' ? opts : {};
  const model = String(o.model || VERTEX_MODEL).trim();
  const voice = String(o.voice || VERTEX_VOICE).trim();
  const concurrency = Math.max(1, Math.min(6, Math.floor(Number(o.concurrency) || 3)));
  const stateDir = String(o.cacheDir || DEFAULT_TTS_CACHE_DIR);
  const trimSilence = !!o.trimSilence;
  const kbps = Number(o.kbps) || KBPS;
  const pipeline = require(resolveVertexPipelinePath());
  if (!pipeline || typeof pipeline.ensureSentenceClip !== 'function') {
    throw new Error('run_gemini_tts_pipeline.cjs did not export ensureSentenceClip.');
  }
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-ra-vtts-'));
  const clips = {};
  // Deduplicate synthesis & MP3 encoding by normalized spoken text so identical spoken strings share bytes.
  const bySpoken = new Map();
  const uniqueTodo = [];
  todo.forEach((t) => {
    const sp = String(t.spoken || t.key || '').trim();
    if (!bySpoken.has(sp)) {
      bySpoken.set(sp, [t]);
      uniqueTodo.push({ spoken: sp, maker: t.maker, key: t.key });
    } else {
      bySpoken.get(sp).push(t);
    }
  });
  let cursor = 0;
  let done = 0;
  let cacheHits = 0;

  async function synthRetry(text, tag) {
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
          stateDir,
          provider: 'vertex',
          tmpDir,
        });
      } catch (err) {
        lastErr = err;
        const msg = String((err && err.message) || err || '');
        const retryable = /terminated|ECONNRESET|ETIMEDOUT|EAI_AGAIN|timed\s*out|timeout|RESOURCE_EXHAUSTED|socket|fetch failed|429|500|502|503|504|aborted/i.test(msg);
        if (!retryable || attempt >= 5) throw err;
        const waitMs = Math.min(30000, Math.round(1500 * Math.pow(2, attempt - 1) + Math.random() * 800));
        console.warn('  [' + tag + '] transient error (attempt ' + attempt + '/5): ' + msg + ' — retrying in ' + waitMs + 'ms');
        await new Promise((r) => setTimeout(r, waitMs));
      }
    }
    throw lastErr;
  }

  const keepAlive = setInterval(() => {}, 15000);
  try {
    console.log('Vertex AI Gemini TTS Read-Aloud Recording (Public non-FERPA curriculum prompts only)');
    console.log('Model: ' + model + ' | Voice: ' + voice + ' | Concurrency: ' + concurrency + ' | Pieces: ' + todo.length + ' (unique spoken: ' + uniqueTodo.length + ')');
    async function worker(wId) {
      while (cursor < uniqueTodo.length) {
        const idx = cursor++;
        const u = uniqueTodo[idx];
        const tag = u.maker + '_' + idx;
        try {
          const res = await synthRetry(u.spoken, tag);
          if (res.cached) cacheHits++;
          const enc = await encodeVertexWavToMp3(res.buf, tmpDir, tag + '_' + Date.now(), { trimSilence, kbps });
          const uri = 'data:audio/mpeg;base64,' + enc.mp3.toString('base64');
          if (!isUri(uri)) throw new Error('No MP3 for ' + u.key);
          const rec = { uri, ms: enc.ms };
          bySpoken.get(u.spoken).forEach((t) => { clips[t.maker + '|' + t.key] = rec; });
          done++;
          if (done === 1 || done % 20 === 0 || done === uniqueTodo.length) {
            console.log('  [' + done + '/' + uniqueTodo.length + '] ' + u.maker + ' (' + Math.round(enc.mp3.length / 1024) + ' KB, ' + (enc.ms / 1000).toFixed(2) + 's, cache hits: ' + cacheHits + ')');
          }
        } catch (err) {
          console.error('  [worker ' + wId + ' failed on #' + idx + ' "' + u.key.slice(0, 60) + '"]: ' + String(err && err.stack || err));
          throw err;
        }
      }
    }
    const workers = [];
    for (let w = 0; w < Math.min(concurrency, Math.max(1, uniqueTodo.length)); w++) workers.push(worker(w + 1));
    await Promise.all(workers);
    return clips;
  } finally {
    clearInterval(keepAlive);
    try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch (_) {}
  }
}

function write(id, entries, target, voiceLabel) {
  const day = new Date();
  const made = day.getFullYear() + '-' + String(day.getMonth() + 1).padStart(2, '0') + '-' + String(day.getDate()).padStart(2, '0');
  const vDesc = voiceLabel || ('Kokoro-82M text-to-speech (voice ' + VOICE + '), a machine voice');
  const data = {
    voice: vDesc, made: made, humanReviewed: false,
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
  const headerVoice = voiceLabel ? voiceLabel.replace(/,\s*a machine voice$/i, '') : 'Kokoro-82M';
  const body = '// Generated by dev-tools/build_packets_read_aloud_audio.cjs. Do not edit.\n'
    + '// Recordings of the fixed text Read aloud says in the ' + id.replace(/_/g, ' ') + ' starter files: a machine voice\n'
    + '// (' + headerVoice + '), made ahead of time, keyed by the words on screen. No person has listened to each one. A file made\n'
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

// 2026-12-25 (Wave 4): Offline spoken-math clip manifests for Visual Math Lessons (packets_read_aloud_math_routines.js)
// and Secondary Math / Math Placement (packets_read_aloud_math_secondary.js), using AlloPacketMathRender.toSpokenMath().
// Zero external/paid TTS network calls: ships exact schema parity with packets_read_aloud_manipulatives.js so
// pickReadAloudClips + localService===true Web Speech fallback work cleanly now and drop-in MP3 clips can be added later.
const MATH_MANIFEST_FILES = {
  math_routines: 'packets_read_aloud_math_routines.js',
  math_secondary: 'packets_read_aloud_math_secondary.js',
};
function loadMathRender() {
  const p = path.join(ROOT, 'packets_math_render.js');
  if (!fs.existsSync(p)) return null;
  try { return require(p); } catch (_) { return null; }
}
function mathSpokenFor(key, mathRender) {
  const pre = String(key == null ? '' : key).replace(/\s+\u00B7\s+/g, ', ');
  if (mathRender && typeof mathRender.toSpokenMath === 'function') {
    return mathRender.toSpokenMath(pre, 'en');
  }
  return spokenFor(pre);
}
function planMathManifests() {
  const mathRender = loadMathRender();
  const out = {};

  // 1. Visual Math Lessons (20 routines in packets_math_routines.js)
  const routinesPath = path.join(ROOT, 'packets_math_routines.js');
  if (fs.existsSync(routinesPath)) {
    const mr = require(routinesPath);
    const map = new Map();
    const add = (raw, mode) => {
      if (typeof raw !== 'string') return;
      const k = clipKey(raw);
      if (!k) return;
      const prev = map.get(k);
      if (!prev) map.set(k, mode || 'pc');
      else if (prev !== mode && prev !== 'pc') map.set(k, 'pc');
    };
    const walkItem = (it, mode) => {
      if (!it || typeof it !== 'object') return;
      add(it.prompt, mode);
      add(it.finish, mode);
      add(it.hint, 'p');
      add(it.question, mode);
      if (Array.isArray(it.work)) it.work.forEach((w) => { if (w && typeof w === 'object') add(w.question, 'p'); });
      if (it.step && typeof it.step === 'object') add(it.step.question, 'p');
    };
    (mr.routines || []).forEach((r) => {
      if (!r || typeof r !== 'object') return;
      add(r.title, 'pc');
      add(r.goal, 'p');
      if (r.explain && typeof r.explain === 'object') add(r.explain.question, 'p');
      if (r.warmup && typeof r.warmup === 'object') add(r.warmup.prompt, 'p');
      if (r.completion && typeof r.completion === 'object') {
        add(r.completion.prompt, 'p');
        add(r.completion.blankPrompt, 'p');
        add(r.completion.hint, 'p');
      }
      if (r.practice && typeof r.practice === 'object') {
        add(r.practice.ask, 'p');
        (r.practice.items || []).forEach((it) => walkItem(it, 'p'));
      }
      if (r.compare && typeof r.compare === 'object') {
        add(r.compare.ask, 'p');
        (r.compare.items || []).forEach((it) => walkItem(it, 'p'));
      }
      if (r.reason && typeof r.reason === 'object') {
        add(r.reason.ask, 'p');
        walkItem(r.reason.item, 'p');
      }
      (r.rounds || []).forEach((it) => walkItem(it, 'p'));
      (r.items || []).forEach((it) => walkItem(it, 'pc'));
      (r.review || []).forEach((it) => walkItem(it, 'pc'));
      (r.extra || []).forEach((it) => walkItem(it, 'p'));
    });
    out.math_routines = [...map.keys()].sort().map((k) => ({ key: k, modes: map.get(k), spoken: mathSpokenFor(k, mathRender) }));
  }

  // 2. Grades 6-12 Secondary Math + 3-Strand Math Placement
  const mapSec = new Map();
  const addSec = (raw, mode) => {
    if (typeof raw !== 'string') return;
    const k = clipKey(raw);
    if (!k) return;
    const prev = mapSec.get(k);
    if (!prev) mapSec.set(k, mode || 'pc');
    else if (prev !== mode && prev !== 'pc') mapSec.set(k, 'pc');
  };
  const secPath = path.join(ROOT, 'packet_math_secondary_builder.js');
  if (fs.existsSync(secPath)) {
    const sec = require(secPath);
    if (typeof sec.allBuiltInPrompts === 'function') {
      sec.allBuiltInPrompts().forEach((p) => addSec(p, 'pc'));
    }
    (sec.UNITS || []).forEach((u) => {
      if (!u || typeof u !== 'object') return;
      addSec(u.title, 'pc');
      addSec(u.focus, 'p');
      if (u.workedModel && typeof u.workedModel === 'object') {
        addSec(u.workedModel.heading, 'p');
        addSec(u.workedModel.problem, 'p');
        addSec(u.workedModel.tip, 'p');
      }
      if (u.microCheck && u.microCheck.prompt) addSec(u.microCheck.prompt, 'p');
      (u.items || []).forEach((it) => {
        if (!it || typeof it !== 'object') return;
        addSec(it.prompt, 'pc');
        addSec(it.hint, 'p');
        if (Array.isArray(it.steps)) it.steps.forEach((st) => { if (st && st.prompt) addSec(st.prompt, 'p'); });
      });
    });
  }
  const plcPath = path.join(ROOT, 'packet_math_placement_builder.js');
  if (fs.existsSync(plcPath)) {
    const plc = require(plcPath);
    (plc.PLACEMENT_ITEMS || []).forEach((it) => { if (it && it.prompt) addSec(it.prompt, 'c'); });
    const practiceMods = Array.isArray(plc.PRACTICE_MODULES)
      ? plc.PRACTICE_MODULES
      : (plc.PRACTICE_MODULES && typeof plc.PRACTICE_MODULES === 'object' ? Object.values(plc.PRACTICE_MODULES) : []);
    practiceMods.forEach((mod) => {
      if (!mod || typeof mod !== 'object') return;
      addSec(mod.title, 'p');
      addSec(mod.subtitle || mod.focus, 'p');
      (mod.items || []).forEach((it) => {
        if (!it || typeof it !== 'object') return;
        addSec(it.prompt, 'p');
        addSec(it.hint, 'p');
      });
    });
  }
  if (mapSec.size) {
    out.math_secondary = [...mapSec.keys()].sort().map((k) => ({ key: k, modes: mapSec.get(k), spoken: mathSpokenFor(k, mathRender) }));
  }
  return out;
}
function readMathManifest(id) {
  const file = path.join(ROOT, MATH_MANIFEST_FILES[id]);
  if (!fs.existsSync(file)) return null;
  const g = {};
  new Function('window', 'module', fs.readFileSync(file, 'utf8')).call(g, g, undefined);
  return (g.AlloPacketReadAloudClips && g.AlloPacketReadAloudClips[id]) || null;
}
function writeMathManifest(id, entries, target, opts) {
  const o = opts && typeof opts === 'object' ? opts : {};
  const existing = o.replaceAll ? null : readMathManifest(id);
  const extraClips = o.clips && typeof o.clips === 'object' ? o.clips : null;
  const day = new Date();
  const made = day.getFullYear() + '-' + String(day.getMonth() + 1).padStart(2, '0') + '-' + String(day.getDate()).padStart(2, '0');
  const data = {
    voice: '',
    made: made,
    humanReviewed: false,
    kbps: Number(o.kbps) || KBPS,
    loudnessRms: Math.round((target || soundCheckLoudness()) * 1e5) / 1e5,
    gaps: GAP_NOTE,
    glue: ['Choice', 'of', 'Step', 'Solve', 'Check'],
    modes: {},
    spoken: {},
    ms: {},
    clips: {},
  };
  entries.forEach((e) => {
    data.modes[e.key] = e.modes;
    if (e.spoken !== e.key) data.spoken[e.key] = e.spoken;
    const supplied = extraClips && extraClips[e.key];
    if (supplied && isUri(supplied.uri) && supplied.ms > 0) {
      data.ms[e.key] = Math.round(supplied.ms);
      data.clips[e.key] = supplied.uri;
    } else if (existing && existing.clips && isUri(existing.clips[e.key]) && existing.ms && existing.ms[e.key] > 0 && (existing.spoken[e.key] || e.key) === e.spoken) {
      data.ms[e.key] = existing.ms[e.key];
      data.clips[e.key] = existing.clips[e.key];
    }
  });
  const clipCount = Object.keys(data.clips).length;
  const vDesc = o.voiceLabel && clipCount > 0
    ? o.voiceLabel
    : (clipCount > 0 && existing && existing.voice
      ? existing.voice
      : 'On-device local voice fallback (localService === true); pre-recorded MP3 clips pending authorized build-time recording');
  data.voice = vDesc;
  const name = MATH_MANIFEST_FILES[id];
  const body = '// Generated by dev-tools/build_packets_read_aloud_audio.cjs (--write-math-manifests). Do not edit.\n'
    + '// Offline spoken-math Read Aloud ' + (clipCount > 0 ? 'recordings' : 'manifest') + ' for ' + id.replace(/_/g, ' ') + ', keyed by exact on-screen prompts\n'
    + '// (readAloudClipKey) with semantic transcripts normalized by AlloPacketMathRender.toSpokenMath().\n'
    + '// Voice: ' + vDesc + '. No person has listened to each one.\n'
    + '// Zero network or runtime AI calls: plays embedded MP3 clips when recorded, or falls back cleanly to\n'
    + '// on-device localService === true Web Speech.\n'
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
  return { file: name, written, kb: Math.round(Buffer.byteLength(body) / 1024), count: entries.length, spokenCount: Object.keys(data.spoken).length, clipCount };
}

if (require.main === module) (async () => {
  if (process.argv.includes('--write-math-manifests')) {
    const manifests = planMathManifests();
    const onlyArg = process.argv.find((a) => a.startsWith('--only='));
    const onlyIds = onlyArg ? onlyArg.slice('--only='.length).split(',').map((s) => s.trim()).filter(Boolean) : null;
    const targetIds = Object.keys(manifests).filter((id) => !onlyIds || onlyIds.includes(id));
    if (!targetIds.length) throw new Error('No matching math manifest ids for --only=' + (onlyArg || ''));
    const manipStore = readStore('manipulatives');
    const target = (manipStore && manipStore.loudnessRms > 0) ? manipStore.loudnessRms : soundCheckLoudness();
    const useVertex = process.argv.includes('--record-vertex');
    const all = process.argv.includes('--all');
    const concArg = process.argv.find((a) => a.startsWith('--concurrency='));
    const voiceArg = process.argv.find((a) => a.startsWith('--voice='));
    const kbpsArg = process.argv.find((a) => a.startsWith('--kbps='));
    const vVoice = voiceArg ? voiceArg.slice('--voice='.length).trim() : VERTEX_VOICE;
    const reqKbps = kbpsArg ? Math.max(16, Math.min(64, Math.floor(Number(kbpsArg.slice('--kbps='.length)) || KBPS))) : KBPS;
    const voiceLabel = useVertex ? ('Vertex AI ' + VERTEX_MODEL + ' (voice ' + vVoice + '), a machine voice') : undefined;

    for (const id of targetIds) {
      const entries = manifests[id];
      const existing = all ? null : readMathManifest(id);
      const isAlreadyVertex = !!(existing && typeof existing.voice === 'string' && existing.voice.includes(VERTEX_MODEL) && existing.voice.includes(vVoice) && Number(existing.kbps) === reqKbps);
      const kept = {};
      const todo = [];
      if (useVertex) {
        entries.forEach((e) => {
          const canKeep = existing && existing.clips && isUri(existing.clips[e.key])
            && existing.ms && existing.ms[e.key] > 0
            && (existing.spoken[e.key] || e.key) === e.spoken
            && isAlreadyVertex;
          if (canKeep) kept[e.key] = { uri: existing.clips[e.key], ms: existing.ms[e.key] };
          else todo.push({ maker: id, key: e.key, spoken: e.spoken });
        });
        console.log('[' + id + '] Recording ' + todo.length + ' piece(s); keeping ' + Object.keys(kept).length + '. Loudness ' + target + ' RMS, ' + reqKbps + ' kbps.');
        const made = todo.length
          ? await recordVertex(todo, { concurrency: concArg ? Number(concArg.slice('--concurrency='.length)) : 3, voice: vVoice, trimSilence: true, kbps: reqKbps })
          : {};
        const merged = {};
        entries.forEach((e) => {
          const rec = kept[e.key] || made[id + '|' + e.key];
          if (!rec || !isUri(rec.uri)) throw new Error(id + ': missing recorded clip for "' + e.key + '"');
          merged[e.key] = rec;
        });
        const res = writeMathManifest(id, entries, target, { clips: merged, voiceLabel, replaceAll: all, kbps: reqKbps });
        console.log('Wrote ' + res.written.join(', ') + ' (' + res.kb + ' KB / ' + (res.kb / 1024).toFixed(2) + ' MB, ' + res.count + ' prompts, ' + res.spokenCount + ' normalized spoken transcripts, ' + res.clipCount + '/' + res.count + ' recorded clips).');
      } else {
        const res = writeMathManifest(id, entries, target);
        console.log('Wrote ' + res.written.join(', ') + ' (' + res.kb + ' KB, ' + res.count + ' prompts, ' + res.spokenCount + ' normalized spoken transcripts, ' + res.clipCount + ' recorded clips).');
      }
    }
    return;
  }
  if (process.argv.includes('--check-math-manifests')) {
    const manifests = planMathManifests();
    const requireClips = process.argv.includes('--require-clips');
    let bad = 0;
    const summary = [];
    Object.keys(manifests).forEach((id) => {
      const have = readMathManifest(id);
      const want = manifests[id];
      if (!have) { console.error('No ' + MATH_MANIFEST_FILES[id] + ' yet.'); bad++; return; }
      const clipKeys = Object.keys(have.clips || {});
      const expectClips = requireClips || clipKeys.length > 0;
      want.forEach((e) => {
        if (have.modes[e.key] !== e.modes) { console.error(id + ': mode mismatch for "' + e.key + '"'); bad++; }
        if ((have.spoken[e.key] || e.key) !== e.spoken) { console.error(id + ': spoken mismatch for "' + e.key + '"'); bad++; }
        if (expectClips && (!isUri(have.clips[e.key]) || !(have.ms && have.ms[e.key] > 0))) {
          console.error(id + ': missing or invalid clip for "' + e.key + '"'); bad++;
        }
      });
      Object.keys(have.modes || {}).filter((k) => !want.some((e) => e.key === k)).forEach((k) => { console.error(id + ': extra key "' + k + '"'); bad++; });
      clipKeys.filter((k) => !want.some((e) => e.key === k)).forEach((k) => { console.error(id + ': extra clip "' + k + '"'); bad++; });
      const rootTxt = fs.readFileSync(path.join(ROOT, MATH_MANIFEST_FILES[id]), 'utf8');
      MIRRORS.forEach((m) => {
        const p = path.join(ROOT, m, MATH_MANIFEST_FILES[id]);
        if (fs.existsSync(path.join(ROOT, m)) && (!fs.existsSync(p) || fs.readFileSync(p, 'utf8') !== rootTxt)) {
          console.error('Stale copy: ' + m + '/' + MATH_MANIFEST_FILES[id]);
          bad++;
        }
      });
      summary.push(want.length + ' ' + id.replace(/_/g, ' ') + ' (' + clipKeys.length + '/' + want.length + ' clips)');
    });
    if (bad) { process.exitCode = 1; return; }
    console.log('math read-aloud manifests are current (' + summary.join(', ') + ')');
    return;
  }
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
  const useVertex = process.argv.includes('--record-vertex');
  const concArg = process.argv.find((a) => a.startsWith('--concurrency='));
  const voiceArg = process.argv.find((a) => a.startsWith('--voice='));
  const vVoice = voiceArg ? voiceArg.slice('--voice='.length).trim() : VERTEX_VOICE;
  const stores = {}, kept = {}, todo = [];
  let target = 0;
  Object.keys(planned).forEach((id) => {
    stores[id] = all ? null : readStore(id);
    if (stores[id] && stores[id].loudnessRms > 0) target = stores[id].loudnessRms;
    const isAlreadyVertex = !!(stores[id] && typeof stores[id].voice === 'string' && stores[id].voice.includes(VERTEX_MODEL) && stores[id].voice.includes(vVoice));
    planned[id].forEach((e) => {
      const h = stores[id];
      const canKeep = h && isUri(h.clips[e.key]) && (h.spoken[e.key] || e.key) === e.spoken && h.ms[e.key] > 0 && (!useVertex || isAlreadyVertex);
      if (canKeep) kept[id + '|' + e.key] = { uri: h.clips[e.key], ms: h.ms[e.key] };
      else todo.push({ maker: id, key: e.key, spoken: e.spoken });
    });
  });
  if (!target) target = soundCheckLoudness();
  if (!todo.length) { console.log('Every piece already has a recording. Nothing to record; --all records them again.'); return; }
  console.log('Recording ' + todo.length + ' piece(s); keeping ' + Object.keys(kept).length + '. Loudness ' + target + ' RMS, ' + KBPS + ' kbps.');
  const made = useVertex
    ? await recordVertex(todo, { concurrency: concArg ? Number(concArg.slice('--concurrency='.length)) : 3, voice: vVoice })
    : await record(todo, target);
  const voiceLabel = useVertex ? ('Vertex AI ' + VERTEX_MODEL + ' (voice ' + vVoice + '), a machine voice') : undefined;
  Object.keys(planned).forEach((id) => {
    const entries = planned[id].map((e) => Object.assign({}, e, kept[id + '|' + e.key] || made[id + '|' + e.key]));
    const missing = entries.filter((e) => !isUri(e.uri));
    if (missing.length) throw new Error('Not written: no clip for ' + missing.map((e) => e.key).join(', '));
    const res = write(id, entries, target, voiceLabel);
    console.log('Wrote ' + res.written.join(', ') + ' (' + res.kb + ' KB, ' + entries.length + ' pieces).');
  });
})().catch((e) => { console.error(String(e && e.stack || e)); process.exitCode = 1; });

module.exports = { spokenFor, plan, screensOf, MAKERS, MATH_MANIFEST_FILES, planMathManifests, writeMathManifest };
