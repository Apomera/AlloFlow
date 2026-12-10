// 2026-12-09, three changes to the packet player (word_sounds_take_home_loader.js and its adapters):
// 1. A file that hides letters starts with "Read the choices" on, so Find Sounds (and Break it Down) play the sound
//    choices as soon as a question opens. A file that shows letters still starts with it off.
// 2. Slower voice: the player stretches a clip itself (slowSpeech) and keeps a stop's burst as recorded. The browser's
//    own pitch-kept stretch played the burst of /p/, /t/, /k/ twice, and the 12-07 workaround left short clips unslowed.
// 3. The drag tiles and boxes block the browser's right-click menu, which a long press or a right button opened mid-drag.
import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const tool = require('../dev-tools/make_word_sounds_packet.cjs');
const { dictionary, core, loader, wordlist, builder } = tool.loadParts();
const BANKS = tool.loadBanks({ shards: false });
const g = { crypto: require('node:crypto').webcrypto }; g.window = g;
new Function('window', readFileSync('word_sounds_take_home_loader.js', 'utf8')).call(g, g);
const TH = g.AlloWordSoundsTakeHome;

const fakeWav = async (uri) => 'data:audio/wav;base64,' + Buffer.concat([Buffer.from('RIFF0000WAVE'), Buffer.from(uri.slice(-48))]).toString('base64');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function build(showLetters, activities) {
  const built = await builder.buildPacket({ seed: 1, createdAt: '2026-12-09', core, dictionary, banks: BANKS, loader, wordlist, toWav: fakeWav,
    showLetters, words: ['cat', 'mop', 'bus'], activities });
  return built.html;
}

function open(html) {
  const dom = new JSDOM(html, { runScripts: 'dangerously', url: 'https://packets.test/file.html' });
  const w = dom.window, d = w.document, played = [];
  w.fetch = () => Promise.reject(new Error('offline'));
  w.Audio = class { constructor(src) { this.src = src || ''; this.paused = true; } play() { played.push(this.src); setTimeout(() => { if (this.onended) this.onended(); }, 0); return Promise.resolve(); } pause() {} };
  w.HTMLMediaElement.prototype.play = function () { played.push(this.src); setTimeout(() => this.dispatchEvent(new w.Event('ended')), 0); return Promise.resolve(); };
  w.HTMLMediaElement.prototype.pause = function () {};
  return { dom, w, d, played };
}

async function start(run) {
  const { d, w } = run;
  const name = d.getElementById('learner-name');
  if (name) name.value = 'Ana';
  const adj = d.getElementById('learner-adj'), ani = d.getElementById('learner-animal');
  if (adj && ani) { adj.value = adj.options[1].value; ani.value = ani.options[1].value; adj.dispatchEvent(new w.Event('change')); }
  d.querySelector('button.primary').click();
  await sleep(60);
}

const pressed = (d, id) => d.querySelector('[data-tool="' + id + '"]').getAttribute('aria-pressed');

describe('Read the choices starts on in a file that hides letters', () => {
  it('letters hidden: On; letters shown: Off', async () => {
    const hidden = open(await build(false, ['isolation']));
    const shown = open(await build(true, ['isolation']));
    expect([pressed(hidden.d, 'choices-0'), pressed(hidden.d, 'choices-1')]).toEqual(['false', 'true']);
    expect([pressed(shown.d, 'choices-0'), pressed(shown.d, 'choices-1')]).toEqual(['true', 'false']);
    hidden.dom.window.close(); shown.dom.window.close();
  });

  it('letters hidden but no Find Sounds or Break it Down (Sound to Letter only): Off, as before', async () => {
    const run = open(await build(false, ['mapping']));
    expect(run.d.querySelector('[data-tool="choices-0"]')).not.toBeNull();
    expect(pressed(run.d, 'choices-0')).toBe('true');
    run.dom.window.close();
  });

  it('a Find Sounds question plays its sound choices without a click, unless the student turns it off', async () => {
    const html = await build(false, ['isolation']);
    const on = open(html);
    await start(on);
    await sleep(400);
    const off = open(html);
    off.d.querySelector('[data-tool="choices-0"]').click();
    await start(off);
    await sleep(400);
    expect(on.played.length).toBeGreaterThan(off.played.length);
    on.dom.window.close(); off.dom.window.close();
  });
});

describe('slowSpeech: slower, one burst, same pitch', () => {
  const sr = 24000;
  // A made-up stop (a 12 ms burst) and then a vowel at 180 Hz.
  function stopVowel() {
    const x = new Float32Array(Math.round(sr * 0.45));
    let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 * 2 - 1; };
    const b0 = Math.round(sr * 0.08);
    for (let i = 0; i < sr * 0.012; i++) x[b0 + i] = rnd() * 0.8 * Math.exp(-i / (sr * 0.004));
    const v0 = b0 + Math.round(sr * 0.05);
    for (let i = 0; v0 + i < x.length - sr * 0.05; i++) {
      const t = i / sr, env = Math.min(1, i / (sr * 0.02)) * Math.min(1, (x.length - sr * 0.05 - v0 - i) / (sr * 0.03));
      x[v0 + i] = env * 0.4 * (Math.sin(2 * Math.PI * 180 * t) + 0.5 * Math.sin(2 * Math.PI * 360 * t) + 0.3 * Math.sin(2 * Math.PI * 540 * t));
    }
    return x;
  }
  // Sharp onsets: a 2 ms frame above 30% of the peak after at least 6 ms below 5%.
  function bursts(s) {
    const f = Math.round(sr * 0.002), e = [];
    for (let i = 0; i + f <= s.length; i += f) { let a = 0; for (let j = i; j < i + f; j++) a += s[j] * s[j]; e.push(Math.sqrt(a / f)); }
    const peak = Math.max(...e);
    let n = 0, quiet = 99;
    e.forEach((v) => { if (v > peak * 0.3) { if (quiet >= 3) n++; quiet = 0; } else if (v < peak * 0.05) quiet++; else quiet = 0; });
    return n;
  }
  function pitch(s) {
    const a = Math.round(0.5 * s.length), b = Math.round(0.8 * s.length);
    let best = 0, bl = 0;
    for (let lag = Math.round(sr / 400); lag <= Math.round(sr / 80); lag++) { let c = 0; for (let i = a; i + lag < b; i++) c += s[i] * s[i + lag]; if (c > best) { best = c; bl = lag; } }
    return sr / bl;
  }
  // The burst is the only high-frequency part, so a second difference keeps it.
  function hiEnergy(s) { let e = 0; for (let i = 2; i < s.length; i++) { const dd = s[i] - 2 * s[i - 1] + s[i - 2]; e += dd * dd; } return e; }

  it('is in the file and exported', () => {
    expect(typeof TH.slowSpeech).toBe('function');
  });

  it.each([0.75, 0.65, 0.5])('at %s: about N / rate long, one burst with its energy kept, pitch kept', (rate) => {
    const x = stopVowel();
    const y = TH.slowSpeech(x, sr, rate);
    expect(Math.abs(y.length - x.length / rate) / (x.length / rate)).toBeLessThan(0.03);
    expect(bursts(x)).toBe(1);
    expect(bursts(y)).toBe(1);
    expect(hiEnergy(y) / hiEnergy(x)).toBeLessThan(1.15);
    expect(Math.abs(pitch(y) - pitch(x))).toBeLessThan(6);
  });

  it('without the burst protection the same stretch doubles the burst energy (what the test can tell apart)', () => {
    const plain = new Function('return ' + TH.slowSpeech.toString().replace('if (en[f] > peak * 0.02 && en[f] > before * 4)', 'if (false)'))();
    const x = stopVowel();
    expect(hiEnergy(plain(x, sr, 0.5)) / hiEnergy(x)).toBeGreaterThan(1.3);
  });

  it('returns the input itself at normal speed or faster, or for a clip too short to stretch', () => {
    const x = stopVowel();
    expect(TH.slowSpeech(x, sr, 1)).toBe(x);
    expect(TH.slowSpeech(x, sr, 1.25)).toBe(x);
    const tiny = new Float32Array(100);
    expect(TH.slowSpeech(tiny, sr, 0.5)).toBe(tiny);
  });

  it('is carried in the file and handed to the player', async () => {
    const html = await build(false, ['isolation']);
    expect(html).toContain('\nslowSpeech:function slowSpeech(');
    expect(html).toMatch(/media-src data: blob:/);
  });

  it('is left out of a math check, which has no sound clips to stretch (it keeps its size)', () => {
    delete window.AlloPacketChecks;
    new Function(readFileSync('packet_check_builder.js', 'utf8'))();
    const PC = window.AlloPacketChecks;
    const lesson = PC.lessonFromMathProblems({ title: 'Facts to 20', problems: PC.parseProblems('7+8,12-5'), timeLimitS: 90 });
    const html = PC.buildCheckPacket({ lesson, loader: TH }).html;
    expect(html).toContain('\nslowSpeech:null,');
    expect(html).not.toContain('function slowSpeech(');
  });
});

describe('Break it Down: no right-click menu on the tiles and boxes', () => {
  it('a right-click (or long press) on a tile or a box is blocked', async () => {
    const run = open(await build(false, ['segmentation']));
    await start(run);
    const tiles = [...run.d.querySelectorAll('[data-seg-tile]')], boxes = [...run.d.querySelectorAll('[data-seg-box]')];
    expect(tiles.length).toBeGreaterThan(0);
    expect(boxes.length).toBeGreaterThan(0);
    [tiles[0], boxes[0]].forEach((node) => {
      const ev = new run.w.MouseEvent('contextmenu', { bubbles: true, cancelable: true, button: 2 });
      node.dispatchEvent(ev);
      expect(ev.defaultPrevented).toBe(true);
    });
    run.dom.window.close();
  });
});
