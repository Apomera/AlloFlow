// 2026-12-07 round 3: the first "make" in the Word Sounds maker. Recordings are made smaller (MP3) in up to three
// background workers, and up to three recordings are got ready at the same time. These tests hold the two promises
// that make that safe: the file is byte for byte the same, and anything that goes wrong with a worker falls back to
// the page's own thread without losing a recording.
import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(__dirname, '..');
const read = (name) => fs.readFileSync(path.join(ROOT, name), 'utf8');
const KIT = read('packets_audio_kit.js');
const LAME = read('lame.min.js');
const KIT_URL = 'https://packets.test/site/packets_audio_kit.js';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const sha = (s) => createHash('sha1').update(s).digest('hex');

const tone = (ms = 300, rate = 22050, pitch = 6) => {
  const n = Math.round(rate * ms / 1000), b = Buffer.alloc(44 + n * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVE', 8); b.write('fmt ', 12); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(rate, 24); b.writeUInt32LE(rate * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) b.writeInt16LE(Math.round(9000 * Math.sin(i / pitch)), 44 + i * 2);
  return 'data:audio/wav;base64,' + b.toString('base64');
};
const TONES = [tone(300, 22050, 6), tone(200, 22050, 9), tone(260, 24000, 4), tone(150, 22050, 12), tone(320, 22050, 5), tone(180, 24000, 7), tone(240, 22050, 8)];
const b64 = { btoa: (s) => Buffer.from(s, 'binary').toString('base64'), atob: (s) => Buffer.from(s, 'base64').toString('binary') };

// A page with the kit loaded from KIT_URL. world.Worker, when given, is what `new Worker(url)` makes.
function page(world) {
  const o = world || {};
  const timers = [];
  const w = Object.assign({
    // A script the page adds (the encoder, when it is not there yet) fails to load, as on a site without the file.
    document: { head: { appendChild(script) { setTimeout(() => { if (script && script.onerror) script.onerror(); }, 0); } }, createElement() { return {}; }, currentScript: o.noAddress ? null : { src: o.address || KIT_URL } },
    navigator: { hardwareConcurrency: o.cores == null ? 8 : o.cores },
    setTimeout: (fn, ms) => { timers.push({ fn, ms, on: true }); return timers.length; },
    clearTimeout: (id) => { if (timers[id - 1]) timers[id - 1].on = false; },
  }, b64);
  w.window = w;
  if (o.Worker) w.Worker = o.Worker;
  vm.createContext(w);
  if (o.encoder !== false) vm.runInContext(LAME, w);
  vm.runInContext(KIT, w);
  return { kit: w.AlloPacketAudioKit, timers, w };
}

// A stand-in for the browser's Worker: the kit's own source run again in a world with no document, as a real worker
// runs it. Messages cross on a later turn, as they do in a browser.
function workerWorld(opts) {
  const o = opts || {};
  const log = { made: [], live: 0, maxLive: 0, ended: 0, jobs: 0 };
  class FakeWorker {
    constructor(url) {
      if (o.cannotStart) throw new Error('SecurityError');
      log.made.push(String(url));
      this.ended = false;
      const self = this;
      const g = Object.assign({
        importScripts(name) { if (o.noEncoder) throw new Error('NetworkError'); if (name !== 'lame.min.js') throw new Error('unexpected ' + name); vm.runInContext(LAME, g); },
        postMessage(data) { setTimeout(() => { log.live--; if (!self.ended && !o.silent && self.onmessage) self.onmessage({ data }); }, 0); },
      }, b64);
      vm.createContext(g);
      vm.runInContext(KIT, g);
      this.g = g;
      expect(g.AlloPacketAudioKit).toBeTruthy();
    }
    postMessage(data) {
      log.jobs++; log.live++; log.maxLive = Math.max(log.maxLive, log.live);
      setTimeout(() => { if (!this.ended) this.g.onmessage({ data }); }, 0);
    }
    terminate() { this.ended = true; log.ended++; }
  }
  return { Worker: FakeWorker, log };
}

describe('MP3 in the background (packets_audio_kit.js)', () => {
  it('with no Worker, or on a page opened from a folder, it gives what the page thread gives', async () => {
    const plain = page();
    const want = TONES.map((u) => plain.kit.wavUriToMp3Uri(u, 48));
    expect(want.every((u) => /^data:audio\/mpeg;base64,/.test(u))).toBe(true);
    expect(await Promise.all(TONES.map((u) => plain.kit.wavUriToMp3UriAsync(u, 48)))).toEqual(want);
    const world = workerWorld();
    const folder = page({ Worker: world.Worker, address: 'file:///C:/site/packets_audio_kit.js' });
    expect(await Promise.all(TONES.map((u) => folder.kit.wavUriToMp3UriAsync(u, 48)))).toEqual(want);
    const noAddress = page({ Worker: world.Worker, noAddress: true });
    expect(await noAddress.kit.wavUriToMp3UriAsync(TONES[0], 48)).toBe(want[0]);
    expect(world.log.made).toEqual([]);
  });

  it('gives nothing (keep the WAV) for what is not a WAV, and without the encoder', async () => {
    const world = workerWorld();
    const withWorkers = page({ Worker: world.Worker });
    expect(await withWorkers.kit.wavUriToMp3UriAsync('data:audio/webm;base64,AAAA', 48)).toBeNull();
    expect(await withWorkers.kit.wavUriToMp3UriAsync(null, 48)).toBeNull();
    expect(world.log.made).toEqual([]);
    expect(await page({ encoder: false }).kit.wavUriToMp3UriAsync(TONES[0], 48)).toBeNull();
  });

  it('in workers: the same bytes, in the order asked for, from at most three workers made from the kit itself', async () => {
    const want = TONES.map((u) => page().kit.wavUriToMp3Uri(u, 48));
    const world = workerWorld();
    const p = page({ Worker: world.Worker });
    const got = await Promise.all(TONES.map((u) => p.kit.wavUriToMp3UriAsync(u, 48)));
    expect(got).toEqual(want);
    expect(world.log.made).toEqual([KIT_URL, KIT_URL, KIT_URL]);
    expect(world.log.jobs).toBe(TONES.length);
    expect(world.log.maxLive).toBe(3);
    expect(world.log.ended).toBe(0);
    // The same workers are used again for the next file.
    expect(await p.kit.wavUriToMp3UriAsync(TONES[1], 48)).toBe(want[1]);
    expect(world.log.made.length).toBe(3);
    // Every time limit that was set has been cleared.
    expect(p.timers.length).toBe(TONES.length + 1);
    expect(p.timers.every((t) => t.ms === 30000 && !t.on)).toBe(true);
  });

  it('uses one worker on a two-core device, and two on a three-core one', async () => {
    for (const [cores, workers] of [[2, 1], [3, 2], [0, 1], [16, 3]]) {
      const world = workerWorld();
      const p = page({ Worker: world.Worker, cores });
      const got = await Promise.all(TONES.slice(0, 5).map((u) => p.kit.wavUriToMp3UriAsync(u, 48)));
      expect(got.every((u) => /^data:audio\/mpeg;base64,/.test(u))).toBe(true);
      expect([cores, world.log.made.length]).toEqual([cores, workers]);
    }
  });

  it('a worker that cannot load the encoder: every recording is still made, on the page thread, and no worker is tried again', async () => {
    const want = TONES.map((u) => page().kit.wavUriToMp3Uri(u, 48));
    const world = workerWorld({ noEncoder: true });
    const p = page({ Worker: world.Worker });
    expect(await Promise.all(TONES.map((u) => p.kit.wavUriToMp3UriAsync(u, 48)))).toEqual(want);
    const made = world.log.made.length;
    expect(made).toBeGreaterThan(0);
    expect(world.log.ended).toBe(made);
    expect(await p.kit.wavUriToMp3UriAsync(TONES[2], 48)).toBe(want[2]);
    expect(world.log.made.length).toBe(made);
  });

  it('a Worker that cannot be started (a page rule, an old browser): the page thread does it', async () => {
    const want = TONES.map((u) => page().kit.wavUriToMp3Uri(u, 48));
    const world = workerWorld({ cannotStart: true });
    const p = page({ Worker: world.Worker });
    expect(await Promise.all(TONES.map((u) => p.kit.wavUriToMp3UriAsync(u, 48)))).toEqual(want);
    expect(world.log.made).toEqual([]);
  });

  it('a worker that never answers: at the time limit, every waiting recording is made on the page thread', async () => {
    const want = TONES.map((u) => page().kit.wavUriToMp3Uri(u, 48));
    const world = workerWorld({ silent: true });
    const p = page({ Worker: world.Worker });
    let done = 0;
    const all = Promise.all(TONES.map((u) => p.kit.wavUriToMp3UriAsync(u, 48).then((x) => { done++; return x; })));
    await sleep(30);
    expect(done).toBe(0);
    const limit = p.timers.find((t) => t.on);
    expect(limit.ms).toBe(30000);
    limit.fn();
    expect(await all).toEqual(want);
    expect(world.log.ended).toBe(3);
    expect(p.timers.every((t) => !t.on)).toBe(true);
  });

  it('a worker that reports an error: the same fallback', async () => {
    const want = TONES.map((u) => page().kit.wavUriToMp3Uri(u, 48));
    const world = workerWorld({ silent: true });
    let first = null;
    class Tracked extends world.Worker { constructor(url) { super(url); if (!first) first = this; } }
    const p = page({ Worker: Tracked });
    const all = Promise.all(TONES.map((u) => p.kit.wavUriToMp3UriAsync(u, 48)));
    await sleep(10);
    first.onerror({ preventDefault() {} });
    expect(await all).toEqual(want);
  });

  it('the kit names no file of its own, and the page loads the encoder the same way as before', () => {
    expect(KIT).toContain("var MP3_ENCODER = 'lame.min.js';");
    expect(KIT).toContain('new _win.Worker(SELF_URL)');
    expect(KIT.match(/lame\.min\.js/g).length).toBe(2); // the header comment and MP3_ENCODER
    expect(KIT).not.toMatch(/['"]packets_audio_kit\.js['"]/);
    const p = page();
    expect(Object.isFrozen(p.kit)).toBe(true);
    expect(Object.keys(p.kit)).toEqual(['wavInfo', 'wavMs', 'toDataUri', 'fromDataUri', 'getMp3', 'wavToMp3', 'wavUriToMp3Uri', 'wavUriToMp3UriAsync']);
  });
});

describe('recordings got ready several at a time (word_sounds_packet_builder.js)', () => {
  const tool = require('../dev-tools/make_word_sounds_packet.cjs');
  const { dictionary, core, loader, wordlist, builder } = tool.loadParts();
  const BANKS = tool.loadBanks({ shards: false });
  const WORDS = ['ship', 'shop', 'fish', 'chin', 'cat', 'map', 'sun', 'bed', 'quilt', 'zest', 'yam', 'jig'];
  const make = async (clipsAtOnce) => {
    const seen = { live: 0, max: 0, calls: 0, mp3Live: 0, mp3Max: 0, spoke: 0, speakLive: 0, speakMax: 0 };
    const toWav = async (uri) => { seen.live++; seen.max = Math.max(seen.max, seen.live); seen.calls++; await sleep(1); seen.live--; return 'data:audio/wav;base64,' + Buffer.concat([Buffer.from('RIFF0000WAVE'), Buffer.from(uri.slice(-48))]).toString('base64'); };
    const toMp3 = async (uri) => { seen.mp3Live++; seen.mp3Max = Math.max(seen.mp3Max, seen.mp3Live); await sleep(1); seen.mp3Live--; return 'data:audio/mpeg;base64,' + Buffer.from('mp3 of ' + sha(uri)).toString('base64'); };
    const speak = async (word) => { seen.speakLive++; seen.speakMax = Math.max(seen.speakMax, seen.speakLive); seen.spoke++; await sleep(2); seen.speakLive--; return 'data:audio/webm;base64,' + Buffer.from('spoken ' + word).toString('base64'); };
    const opts = { seed: 1, core, dictionary, banks: BANKS, loader, wordlist, toWav, toMp3, speak, showLetters: true, words: WORDS, activities: ['blending', 'segmentation'], helpPlan: { mode: 'dynamic', ladder: 'full' } };
    if (clipsAtOnce !== undefined) opts.clipsAtOnce = clipsAtOnce;
    const built = await builder.buildPacket(opts);
    return { html: built.html, seen };
  };

  it('three at a time gives the same file as one at a time; a word the device has to speak is still done alone', async () => {
    const one = await make(undefined);
    const three = await make(3);
    expect(one.seen.max).toBe(1);
    expect(one.seen.mp3Max).toBe(1);
    expect(three.seen.max).toBe(3);
    expect(three.seen.mp3Max).toBeGreaterThan(1);
    expect(three.seen.mp3Max).toBeLessThanOrEqual(3);
    expect(three.seen.calls).toBe(one.seen.calls);
    expect(one.seen.spoke).toBeGreaterThan(0);
    expect(three.seen.spoke).toBe(one.seen.spoke);
    expect(three.seen.speakMax).toBe(1);
    expect(three.html.length).toBe(one.html.length);
    expect(sha(three.html)).toBe(sha(one.html));
  }, 120000);

  it('a number that makes no sense is read as one at a time, and a large one as six', async () => {
    const base = await make(undefined);
    for (const [given, most] of [[0, 1], [-4, 1], ['many', 1], [2.9, 2], [50, 6]]) {
      const r = await make(given);
      expect([given, r.seen.max]).toEqual([given, most]);
      expect(sha(r.html)).toBe(sha(base.html));
    }
  }, 180000);

  it('the Word Sounds maker asks for three, and uses the background encoder when the kit has it', () => {
    const src = read('packets-make.js');
    expect(src).toContain('toWav: toWav, toMp3: toMp3, clipsAtOnce: 3,');
    expect(src).toContain("typeof mp3Kit.wavUriToMp3UriAsync === 'function' ? mp3Kit.wavUriToMp3UriAsync(uri, MP3_KBPS) : mp3Kit.wavUriToMp3Uri(uri, MP3_KBPS)");
    // Still never waits for the encoder to arrive.
    expect(src).toContain('if (!mp3Kit) { audioKit(); return Promise.resolve(null); }');
  });
});
