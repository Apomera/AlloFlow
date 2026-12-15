// @vitest-environment jsdom
// Wave 34 (2026-12-13):
// 1. Shared offline takeHomeReadAloud per-clip stall watchdog + pitch-preservation fallbacks + IME/repeat key guards (word_sounds_take_home_loader.js)
// 2. Offline Launcher Escape IME/repeat guard (packets-open.js) & Unit Playlists accent/harakat-folded stage search + IME/repeat/dialog guards (packets-playlist.js)
// 3. Offline SEL First-Then & Chunk-It Enter submission on optional minutes input + IME/repeat guards + unique custom step IDs after delete/re-add (packet_sel_builder.js)
// 4. 4-copy SHA-256 mirror parity across all Wave 34 deliverables
import { describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';
import { presentCopies } from './helpers/build_mirrors.js';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const read = (f) => readFileSync(path.join(ROOT, f), 'utf8');
const sha256 = (p) => crypto.createHash('sha256').update(readFileSync(p)).digest('hex');

require('../word_sounds_take_home_loader.js');
const TH = globalThis.AlloWordSoundsTakeHome;
const SEL = require('../packet_sel_builder.js');
const VERIFY = require('../packets_verify_core.js');

function bootPacket(html) {
  const dom = new JSDOM(html, {
    url: 'https://packets.test/offline-sel.html',
    runScripts: 'dangerously',
    pretendToBeVisual: true,
  });
  const w = dom.window;
  const d = w.document;
  return {
    dom, w, d,
    q: (s) => d.querySelector(s),
    qa: (s) => Array.from(d.querySelectorAll(s)),
    start(name = 'Avery') {
      const inp = d.getElementById('learner-name');
      if (inp) inp.value = name;
      const startBtn = Array.from(d.querySelectorAll('button')).find((b) => /start/i.test(b.textContent || ''));
      if (startBtn) startBtn.click();
    },
  };
}

function mountPage(htmlFile) {
  const html = read(htmlFile);
  const headScripts = [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/gi)].map((m) => m[1]);
  const dom = new JSDOM(html, {
    url: `https://packets.test/${htmlFile}`,
    runScripts: 'outside-only',
    pretendToBeVisual: true,
  });
  const w = dom.window;
  const d = w.document;
  w.URL.createObjectURL = () => 'blob:w34-preview';
  w.URL.revokeObjectURL = () => {};
  w.scrollTo = () => {};
  w.HTMLElement.prototype.scrollIntoView = () => {};
  w.fetch = () => Promise.resolve({ ok: false, status: 404, json: () => Promise.resolve({}) });
  for (const src of headScripts) {
    if (!src || /^https?:/.test(src)) continue;
    vm.runInContext(read(src), dom.getInternalVMContext(), { filename: src });
  }
  d.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
  return { dom, w, d };
}

describe('Wave 34: Take-Home Read-Aloud Watchdog, Launcher/Playlist Hardening & SEL Keyboard Ergonomics', () => {
  it('1. takeHomeReadAloud recovers via duration-calibrated clipTimer when clip 2 stalls, sets moz/webkit preservesPitch fallback, and guards Escape against IME/repeat', () => {
    vi.useFakeTimers();
    try {
      const dom = new JSDOM('<!doctype html><html lang="en"><body><div id="root"><p id="p1">First part.</p><p id="p2">Second part.</p></div></body></html>', {
        url: 'https://packets.test/ra.html',
      });
      const w = dom.window;
      const d = w.document;
      const root = d.getElementById('root');

      const createdAudios = [];
      w.Audio = function MockAudio() {
        const inst = {
          src: '',
          duration: 1.0,
          defaultPlaybackRate: 1,
          playbackRate: 1,
          webkitPreservesPitch: false,
          paused: false,
          onplaying: null,
          onended: null,
          onerror: null,
          onloadedmetadata: null,
          pause() { this.paused = true; },
          play() {
            const idx = createdAudios.indexOf(inst);
            if (idx === 0) {
              // Clip 1 plays and completes normally
              if (inst.onplaying) inst.onplaying();
              w.setTimeout(() => { if (inst.onended) inst.onended(); }, 100);
            } else {
              // Clip 2 fires loadedmetadata (duration 1s) and playing, then hangs forever (no onended/onerror)
              if (inst.onloadedmetadata) inst.onloadedmetadata();
              if (inst.onplaying) inst.onplaying();
            }
            return Promise.resolve();
          },
        };
        createdAudios.push(inst);
        return inst;
      };

      const announced = [];
      const ctx = {
        root,
        L: { read_aloud: 'Read aloud', stop_reading: 'Stop reading', sound_failed: 'Sound stalled.' },
        el(tag, attrs, children) {
          const n = d.createElement(tag);
          Object.keys(attrs || {}).forEach((k) => {
            if (k === 'text') n.textContent = attrs[k];
            else if (k === 'on') Object.keys(attrs.on).forEach((ev) => n.addEventListener(ev, attrs.on[ev]));
            else if (k === 'hidden') n.hidden = !!attrs[k];
            else n.setAttribute(k, attrs[k]);
          });
          (children || []).forEach((c) => n.appendChild(c));
          return n;
        },
        announce(msg) { announced.push(msg); },
        support() {},
      };

      const dummyWav = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAIlYAAESsAAACABAAZGF0YQAAAAA=';
      const handle = TH._readAloud(ctx, null, {
        getText: () => 'First part. Second part.',
        getParts: () => ['First part', 'Second part'],
      }, {
        'First part': dummyWav,
        'Second part': dummyWav,
      });

      const readBtn = root.querySelector('[data-read-aloud-btn]');
      const failNote = root.querySelector('[data-read-aloud-failed]');
      expect(readBtn).toBeTruthy();
      expect(readBtn.hidden).toBe(false);

      // Start clip sequence
      readBtn.click();
      expect(readBtn.getAttribute('aria-pressed')).toBe('true');
      expect(createdAudios.length).toBe(1);
      // Fallback pitch preservation set when preservesPitch is absent
      expect(createdAudios[0].webkitPreservesPitch).toBe(true);

      // IME Escape & held-repeat Escape must NOT stop active Read-Aloud
      d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', isComposing: true, bubbles: true }));
      d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', repeat: true, bubbles: true }));
      expect(readBtn.getAttribute('aria-pressed')).toBe('true');

      // Advance past clip 1 end (100ms) + gap (320ms) -> clip 2 starts and stalls
      vi.advanceTimersByTime(500);
      expect(createdAudios.length).toBe(2);
      expect(readBtn.getAttribute('aria-pressed')).toBe('true');
      expect(d.getElementById('p2').hasAttribute('data-read-aloud-now')).toBe(true);

      // Advance past duration-calibrated watchdog (max(8000, ceil(1000) + 5000) = 8000ms) -> recovers cleanly
      vi.advanceTimersByTime(8200);
      expect(readBtn.getAttribute('aria-pressed')).toBe('false');
      expect(failNote.hidden).toBe(false);
      expect(d.getElementById('p2').hasAttribute('data-read-aloud-now')).toBe(false);
      expect(announced.some((m) => /Sound stalled/.test(m))).toBe(true);

      // Re-start and confirm genuine Escape cancels immediately
      readBtn.click();
      expect(readBtn.getAttribute('aria-pressed')).toBe('true');
      d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      expect(readBtn.getAttribute('aria-pressed')).toBe('false');

      handle.stop(true);
    } finally {
      vi.useRealTimers();
    }
  });

  it('2. packets-open.js guards running-session Escape against repeat/IME/modifiers and packets-playlist.js folds accents & guards filter/shortcut keys', () => {
    // Source-level contract for packets-open.js running-session Escape guard
    const openSrc = read('packets-open.js');
    expect(openSrc).toMatch(/event\.key !== 'Escape' \|\| event\.repeat \|\| event\.isComposing \|\| event\.keyCode === 229/);
    expect(openSrc).toMatch(/event\.preventDefault\(\);\s*requestClose\(\)/);

    // Functional JSDOM check on packets-playlist.html
    const { w, d } = mountPage('packets-playlist.html');
    const next1Btn = d.getElementById('next-1');
    if (next1Btn) next1Btn.click();

    const filterInp = d.getElementById('pl-stage-filter');
    const stageSel = d.getElementById('f-add-stage');
    expect(filterInp).toBeTruthy();
    expect(stageSel).toBeTruthy();

    // Accent/diacritic folded query ('fráctiòn' -> matches Fraction stages)
    filterInp.value = 'fráctiòn';
    filterInp.dispatchEvent(new w.Event('input', { bubbles: true }));
    const opts = Array.from(stageSel.querySelectorAll('option'));
    expect(opts.length).toBeGreaterThan(0);
    expect(opts.some((o) => /fraction/i.test(o.textContent || ''))).toBe(true);

    // IME Escape & repeat Escape must NOT clear the filter
    filterInp.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', isComposing: true, bubbles: true }));
    expect(filterInp.value).toBe('fráctiòn');
    filterInp.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', repeat: true, bubbles: true }));
    expect(filterInp.value).toBe('fráctiòn');

    // Genuine Escape clears the filter
    filterInp.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(filterInp.value).toBe('');

    // '/' inside a [role="dialog"] must NOT steal focus to #pl-stage-filter
    const dlg = d.createElement('div');
    dlg.setAttribute('role', 'dialog');
    const dlgBtn = d.createElement('button');
    dlgBtn.type = 'button';
    dlg.appendChild(dlgBtn);
    d.body.appendChild(dlg);
    dlgBtn.focus();
    dlgBtn.dispatchEvent(new w.KeyboardEvent('keydown', { key: '/', bubbles: true }));
    expect(d.activeElement).not.toBe(filterInp);
    dlg.remove();

    // '/' outside dialog focuses #pl-stage-filter
    d.body.dispatchEvent(new w.KeyboardEvent('keydown', { key: '/', bubbles: true }));
    expect(d.activeElement).toBe(filterInp);

    // Stage reorder Alt+ArrowDown ignores repeat/IME
    const firstLi = d.querySelector('#stage-list li');
    expect(firstLi).toBeTruthy();
    const firstLabelBefore = firstLi.textContent;
    firstLi.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'ArrowDown', altKey: true, repeat: true, bubbles: true }));
    expect(d.querySelector('#stage-list li').textContent).toBe(firstLabelBefore);
  });

  it('3. Offline SEL First-Then & Chunk-It packets support Enter on optional minutes input, guard IME/repeat Enter, and preserve unique custom step IDs after delete/re-add', async () => {
    // A. Chunk-It (sel_task_chunks)
    const chunksBuilt = SEL.buildSelPacket({ loader: TH, starterId: 'sel_task_chunks_routine' });
    const chunksVerify = await VERIFY.verifyPacket(chunksBuilt.html);
    expect(chunksVerify.result).toBe('closed');

    const ck = bootPacket(chunksBuilt.html);
    ck.start('Avery');
    const ckText = ck.q('[data-ck-add-input]');
    const ckMin = ck.q('[data-ck-add-min]');
    expect(ck.qa('[data-ck-step]').length).toBe(5);

    // IME / repeat Enter on text or minutes input must NOT add a chunk
    ckText.value = 'Stretch break';
    ckMin.value = '3';
    ckText.dispatchEvent(new ck.w.KeyboardEvent('keydown', { key: 'Enter', isComposing: true, bubbles: true }));
    ckMin.dispatchEvent(new ck.w.KeyboardEvent('keydown', { key: 'Enter', repeat: true, bubbles: true }));
    expect(ck.qa('[data-ck-step]').length).toBe(5);

    // Genuine Enter directly in the optional minutes input adds kc6 (backward-compatible first ID)
    ckMin.dispatchEvent(new ck.w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(ck.qa('[data-ck-step]').length).toBe(6);
    expect(ck.q('[data-ck-step="kc6"]')).toBeTruthy();
    expect(ck.q('[data-ck-step="kc6"]').textContent).toContain('Stretch break');
    expect(ck.q('[data-ck-step="kc6"]').textContent).toContain('3 min');

    // Add a second custom chunk via Enter on text input -> kc7 (strictly monotonic unique IDs)
    ckText.value = 'Drink water';
    ckMin.value = '2';
    ckText.dispatchEvent(new ck.w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(ck.q('[data-ck-step="kc7"]')).toBeTruthy();
    expect(ck.q('[data-ck-step="kc7"]').textContent).toContain('2 min');
    const ids = ck.qa('[data-ck-step]').map((b) => b.getAttribute('data-ck-step'));
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toContain('kc6');
    expect(ids).toContain('kc7');

    // B. First-Then (sel_first_then)
    const ftBuilt = SEL.buildSelPacket({ loader: TH, starterId: 'sel_first_then_routine' });
    const ftVerify = await VERIFY.verifyPacket(ftBuilt.html);
    expect(ftVerify.result).toBe('closed');

    const ft = bootPacket(ftBuilt.html);
    ft.start('Maya');
    const ftInp = ft.q('[data-ft-add-input]');
    const initialFtCount = ft.qa('[data-ft-step]').length;
    ftInp.value = 'Check pencil';
    ftInp.dispatchEvent(new ft.w.KeyboardEvent('keydown', { key: 'Enter', repeat: true, bubbles: true }));
    expect(ft.qa('[data-ft-step]').length).toBe(initialFtCount);

    ftInp.dispatchEvent(new ft.w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(ft.qa('[data-ft-step]').length).toBe(initialFtCount + 1);
    const firstCustomId = ft.qa('[data-ft-step]').pop().getAttribute('data-ft-step');
    ftInp.value = 'Put name on page';
    ftInp.dispatchEvent(new ft.w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    ft.q(`[data-ft-del="${firstCustomId}"]`).click();
    ftInp.value = 'Raise hand';
    ftInp.dispatchEvent(new ft.w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    const ftIds = ft.qa('[data-ft-step]').map((b) => b.getAttribute('data-ft-step'));
    expect(new Set(ftIds).size).toBe(ftIds.length);
  });

  it('4. All 4 Wave 34 modified files maintain strict 4-copy SHA-256 mirror parity', () => {
    const files = [
      'word_sounds_take_home_loader.js',
      'packets-open.js',
      'packets-playlist.js',
      'packet_sel_builder.js',
    ];
    const dirs = presentCopies([
      '',
      path.join('desktop', 'web-app', 'public'),
      path.join('desktop', 'web-app', 'build'),
      path.join('desktop', 'app-build'),
    ]);
    for (const file of files) {
      const hashes = dirs.map((dir) => sha256(path.join(ROOT, dir, file)));
      expect(new Set(hashes).size, `Mirror hash mismatch for ${file}`).toBe(1);
    }
  });
});
