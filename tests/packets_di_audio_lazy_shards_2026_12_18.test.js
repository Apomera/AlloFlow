import { describe, it, expect, vi } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

const site = require('../dev-tools/build_packets_site.cjs');
const fullBank = require('../packets_di_audio_bank.js');
const shardIndex = require('../packets_di_audio_shards/index.js');

const MAX_SHARD_BYTES = Math.floor(1.6 * 1024 * 1024);

function createMockAudioEnv(win) {
  const played = [];
  win.Audio = class MockAudio {
    constructor(src) {
      this.src = src;
      this.playbackRate = 1;
      this._listeners = {};
      played.push(this);
    }
    addEventListener(type, fn) {
      if (!this._listeners[type]) this._listeners[type] = [];
      this._listeners[type].push(fn);
    }
    pause() { this.paused = true; }
    play() { return Promise.resolve(); }
    finish() {
      (this._listeners.ended || []).slice().forEach((fn) => fn());
    }
  };
  return played;
}

describe('Lazy per-studio DI audio shards (2026-12-18)', () => {
  it('maintains 100% key and value parity across words, directions, and textIndex with zero loss', () => {
    const mergedWords = {};
    const mergedDirections = {};
    const mergedTextIndex = {};

    expect(Array.isArray(shardIndex.shards)).toBe(true);
    expect(shardIndex.shards.length).toBeGreaterThanOrEqual(8);

    const shardIds = new Set();
    for (const meta of shardIndex.shards) {
      expect(meta.id).toMatch(/^[a-z0-9_-]+$/);
      expect(meta.url).toBe(`packets_di_audio_shards/${meta.id}.js`);
      expect(shardIds.has(meta.id)).toBe(false);
      shardIds.add(meta.id);

      const fullPath = path.join(ROOT, meta.url);
      expect(fs.existsSync(fullPath)).toBe(true);
      const bytes = fs.statSync(fullPath).size;
      expect(bytes).toBe(meta.bytes);
      expect(bytes).toBeLessThan(MAX_SHARD_BYTES);

      const src = read(meta.url);
      expect(src).not.toMatch(/\bfetch\s*\(/);
      expect(src).not.toMatch(/\beval\s*\(/);
      expect(src).not.toMatch(/\bnew\s+Function\b/);
      expect(src).not.toMatch(/\bXMLHttpRequest\b/);
      expect(src).not.toMatch(/\.innerHTML\s*=/);

      const ctx = { window: {} };
      vm.runInNewContext(src, ctx, { filename: meta.url });
      expect(ctx.window.AlloPacketDiAudioBank).toBeTruthy();

      const shardMod = require(fullPath);
      Object.assign(mergedWords, shardMod.words);
      Object.assign(mergedDirections, shardMod.directions);
      Object.assign(mergedTextIndex, shardMod.textIndex);
    }

    expect(Object.keys(mergedWords).sort()).toEqual(Object.keys(fullBank.words).sort());
    expect(Object.keys(mergedDirections).sort()).toEqual(Object.keys(fullBank.directions).sort());
    expect(Object.keys(mergedTextIndex).sort()).toEqual(Object.keys(fullBank.textIndex).sort());

    for (const [k, v] of Object.entries(fullBank.words)) {
      expect(mergedWords[k]).toBe(v);
      expect(shardIds.has(shardIndex.wordToShard[k])).toBe(true);
    }
    for (const [k, v] of Object.entries(fullBank.directions)) {
      expect(mergedDirections[k]).toBe(v);
      expect(shardIds.has(shardIndex.directionToShard[k])).toBe(true);
    }
    for (const [k, ref] of Object.entries(fullBank.textIndex)) {
      expect(mergedTextIndex[k]).toBe(ref);
      expect(shardIndex.textIndex[k]).toBeTruthy();
      expect(shardIndex.textIndex[k].ref).toBe(ref);
      expect(shardIds.has(shardIndex.textIndex[k].shard)).toBe(true);
    }

    // Refresher stays strictly connect-src 'none' and never pulls the monolith filename into site builds
    const refresherSrc = read('packets_di_audio_refresher.js');
    expect(refresherSrc).not.toMatch(/\bfetch\s*\(/);
    expect(refresherSrc).not.toContain('packets_di_audio_bank.js');
  });

  it('lazy-loads only the matching shard on click via dynamic <script>, plays clip, and updates aria-pressed', async () => {
    const spellingEntry = Object.entries(shardIndex.textIndex).find(([, v]) => v.shard === 'spelling');
    expect(spellingEntry).toBeTruthy();
    const [normSpellingText] = spellingEntry;

    const dom = new JSDOM(
      `<!doctype html><html><head></head><body>
        <p id="prompt-text">${normSpellingText}</p>
        <button id="speak-btn" type="button" data-speak-prompt="1" data-speak-targets="prompt-text" aria-pressed="false">Listen</button>
      </body></html>`,
      { url: 'https://packets.example.test/packets-spelling-teach.html', runScripts: 'outside-only' },
    );
    const w = dom.window;
    const played = createMockAudioEnv(w);
    const loadedSrcs = [];

    // Intercept dynamic <script> loads and execute the real local file in jsdom
    const origAppend = w.HTMLHeadElement.prototype.appendChild;
    w.HTMLHeadElement.prototype.appendChild = function (node) {
      if (node && node.tagName === 'SCRIPT' && node.src) {
        const rel = String(node.getAttribute('src') || '');
        loadedSrcs.push(rel);
        const full = path.join(ROOT, rel);
        if (fs.existsSync(full)) {
          setTimeout(() => {
            w.eval(fs.readFileSync(full, 'utf8'));
            if (typeof node.onload === 'function') node.onload();
          }, 0);
        } else {
          setTimeout(() => { if (typeof node.onerror === 'function') node.onerror(); }, 0);
        }
        return node;
      }
      return origAppend.call(this, node);
    };

    w.eval(read('packets_di_audio_refresher.js'));
    const btn = w.document.getElementById('speak-btn');

    // Reject unvalidated shard IDs cleanly without even loading the shard index
    await w.AlloPacketDiAudioRefresher.ensureShard('../evil');
    await w.AlloPacketDiAudioRefresher.ensureShard('__proto__');
    expect(loadedSrcs).toEqual([]);

    w.document.dispatchEvent(new w.Event('DOMContentLoaded'));
    btn.click();
    await new Promise((r) => setTimeout(r, 40));

    expect(loadedSrcs).toEqual([
      'packets_di_audio_shards/index.js',
      'packets_di_audio_shards/spelling.js',
    ]);
    expect(played.length).toBe(1);
    expect(played[0].src.startsWith('data:audio/')).toBe(true);
    expect(btn.getAttribute('aria-pressed')).toBe('true');

    played[0].finish();
    expect(btn.getAttribute('aria-pressed')).toBe('false');
    dom.window.close();
  });

  it('falls back cleanly to local speech when no clip matches or when shard loading fails', async () => {
    const dom = new JSDOM(
      `<!doctype html><html><head></head><body>
        <p id="unmatched-text">zzzzqqqq unmatched prompt text 9999</p>
        <button id="unmatched-btn" type="button" data-speak-prompt="1" data-speak-targets="unmatched-text" aria-pressed="false">Listen</button>
      </body></html>`,
      { url: 'https://packets.example.test/packets-math-teach.html', runScripts: 'outside-only' },
    );
    const w = dom.window;
    const spoken = [];
    w.SpeechSynthesisUtterance = class MockUtt { constructor(t) { this.text = t; } };
    w.speechSynthesis = {
      getVoices: () => [{ localService: true, lang: 'en-US' }],
      cancel: vi.fn(),
      speak: (u) => { spoken.push(u.text); if (u.onend) u.onend(); },
    };

    const origAppend = w.HTMLHeadElement.prototype.appendChild;
    w.HTMLHeadElement.prototype.appendChild = function (node) {
      if (node && node.tagName === 'SCRIPT' && node.src) {
        setTimeout(() => { if (typeof node.onerror === 'function') node.onerror(); }, 0);
        return node;
      }
      return origAppend.call(this, node);
    };

    w.eval(read('packets_di_audio_refresher.js'));
    w.document.dispatchEvent(new w.Event('DOMContentLoaded'));
    const btn = w.document.getElementById('unmatched-btn');
    btn.click();
    await new Promise((r) => setTimeout(r, 30));

    expect(spoken).toEqual(['zzzzqqqq unmatched prompt text 9999']);
    expect(btn.getAttribute('aria-pressed')).toBe('false');
    dom.window.close();
  });

  it('lazy-loads chain shard on click and embeds recorded clips in Student Refresher export', async () => {
    const sampleWord = Object.keys(fullBank.words)[0];
    expect(sampleWord).toBeTruthy();

    const dom = new JSDOM(
      `<!doctype html><html><head></head><body>
        <div id="wc-audio-controls">
          <button id="wc-audio-directions" type="button">Dir</button>
          <button id="wc-audio-word" type="button">Word</button>
        </div>
        <div id="wc-prompt">Swap the first sound.</div>
        <div id="wc-diff-banner" hidden></div>
        <div id="wc-tiles"><span>${sampleWord}</span></div>
        <textarea id="wc-words">${sampleWord}\ncat</textarea>
        <select id="wc-preset"><option selected>Demo Chain</option></select>
        <select id="wc-home-lang"><option value="" selected>English</option></select>
        <button id="wc-export-student-refresher" type="button">Export</button>
        <p id="wc-setup-status"></p>
      </body></html>`,
      { url: 'https://packets.example.test/packets-chain-teach.html', runScripts: 'outside-only' },
    );
    const w = dom.window;
    const played = createMockAudioEnv(w);
    const loadedSrcs = [];
    const blobs = [];
    w.URL.createObjectURL = (b) => { blobs.push(b); return 'blob:test-refresher'; };
    w.URL.revokeObjectURL = () => {};
    w.HTMLAnchorElement.prototype.click = function () {};

    const origAppend = w.HTMLHeadElement.prototype.appendChild;
    w.HTMLHeadElement.prototype.appendChild = function (node) {
      if (node && node.tagName === 'SCRIPT' && node.src) {
        const rel = String(node.getAttribute('src') || '');
        loadedSrcs.push(rel);
        const full = path.join(ROOT, rel);
        setTimeout(() => {
          w.eval(fs.readFileSync(full, 'utf8'));
          if (typeof node.onload === 'function') node.onload();
        }, 0);
        return node;
      }
      return origAppend.call(this, node);
    };

    w.eval(read('packets_di_audio_refresher.js'));
    w.document.dispatchEvent(new w.Event('DOMContentLoaded'));
    w.document.getElementById('wc-audio-word').click();
    await new Promise((r) => setTimeout(r, 40));

    expect(loadedSrcs).toEqual([
      'packets_di_audio_shards/index.js',
      'packets_di_audio_shards/chain.js',
    ]);
    expect(played.length).toBe(1);
    expect(played[0].src).toBe(fullBank.words[sampleWord]);

    w.document.getElementById('wc-export-student-refresher').click();
    await new Promise((r) => setTimeout(r, 20));
    expect(blobs.length).toBe(1);
    const exportedHtml = await blobs[0].text();
    expect(exportedHtml).toContain('di_model_intro');
    expect(exportedHtml).toContain(fullBank.words[sampleWord].slice(0, 64));

    // Pre-loaded synchronous back-compat: zero extra script appends
    const countBefore = loadedSrcs.length;
    w.document.getElementById('wc-audio-directions').click();
    await new Promise((r) => setTimeout(r, 10));
    expect(loadedSrcs.length).toBe(countBefore);
    expect(played.length).toBe(2);
    expect(played[1].src).toBe(fullBank.directions.di_chain_swap);

    dom.window.close();
  });

  it('registers packets_di_audio_shards/index.js and every shard in build_packets_site.cjs plan()', () => {
    // The full site plan reads the dependency graph for every page.
    const plan = site.plan({});
    expect(plan.files.has('packets_di_audio_shards/index.js')).toBe(true);
    for (const meta of shardIndex.shards) {
      expect(plan.files.has(meta.url), meta.url).toBe(true);
    }
  }, 90000);
});
