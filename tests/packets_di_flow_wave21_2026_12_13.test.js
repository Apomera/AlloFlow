// Wave 21 Direct Instruction flow enhancements (2026-12-13):
// 1) Literacy "Teach & blend live" / "Word-Card DI drill" / "Quick Naming DI script" parity on
//    Practice Starter Packs in packets-packs.js (strictly excluded on Check packs).
// 2) Literacy live-teach action (#pl-teach-lit-live) and #script=1 / #check-mode hash handling
//    in packets-playlist.js (never shown on all-Check playlists).
// 3) Teacher-only Word-Card DI drill (#sc-word-cards) and Copy missed words (#sc-copy-missed)
//    in Sound Skills Check (packets-sound-check.js), hidden when hideTeacher is true or 0 misses.
import { describe, it, expect, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(import.meta.dirname, '..');
const read = (rel) => readFileSync(path.join(ROOT, rel), 'utf8');
const cards = require(path.join(ROOT, 'packets-print-cards.js'));

const opened = [];
afterEach(() => {
  while (opened.length) {
    try { opened.pop().close(); } catch (_) {}
  }
});

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitUntil(fn, timeout = 8000) {
  const end = Date.now() + timeout;
  while (Date.now() < end) {
    const v = fn();
    if (v) return v;
    await wait(25);
  }
  return fn();
}

describe('Wave 21 DI Flow Enhancements (2026-12-13)', () => {
  it('mounts Literacy live-teach links on Practice Starter Packs and omits them on Check packs', async () => {
    const dom = new JSDOM(read('packets-packs.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://packets.test/packets-packs.html',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    w.URL.createObjectURL = () => 'blob:pk-w21';
    w.URL.revokeObjectURL = () => {};
    for (const s of [...d.querySelectorAll('script[src]')]) {
      const src = s.getAttribute('src');
      if (src) w.eval(read(src));
    }
    await wait(50);

    const api = w.AlloPacketPacks;
    expect(api && typeof api.packLitTeachAction).toBe('function');

    // Unit checks across all literacy pack kinds + Check exclusion
    expect(api.packLitTeachAction({
      id: 'ws-1', buildKind: 'word_sounds', draft: { kind: 'word_sounds', words: ['ship', 'chat'] },
    })).toEqual({
      label: 'Teach & blend live',
      href: 'packets-make.html#rehearse=ship%2Cchat&teach=words',
    });

    expect(api.packLitTeachAction({
      id: 'voc-1', buildKind: 'vocab', draft: { kind: 'vocab', entries: [{ word: 'habitat' }, { word: 'canopy' }] },
    })).toEqual({
      label: 'Word-Card DI drill',
      href: 'packets-present-export.html#words=habitat%2Ccanopy&script=1',
    });

    expect(api.packLitTeachAction({
      id: 'sr-1', buildKind: 'symbol_runner', draft: { kind: 'symbol_runner', symbols: ['b', 'd', 'p'] },
    })).toEqual({
      label: 'Quick Naming DI script',
      href: 'packets-symbol-runner.html#symbols=b%2Cd%2Cp&script=1',
    });

    expect(api.packLitTeachAction({
      id: 'mz-1', buildKind: 'maze', buildConfig: { mode: 'practice' },
    })).toEqual({
      label: 'Maze DI script',
      href: 'packets-maze.html#practice-mode&script=1',
    });

    // Check pack must return null!
    expect(api.packLitTeachAction({
      id: 'chk-1', buildKind: 'maze', buildConfig: { mode: 'probe' },
    })).toBeNull();

    // Real rendered catalog cards have [data-pack-lit-teach-live] links on literacy Practice packs
    const litBtns = [...d.querySelectorAll('[data-pack-lit-teach-live]')];
    expect(litBtns.length).toBeGreaterThan(0);
    litBtns.forEach((btn) => {
      expect(btn.getAttribute('target')).toBe('_blank');
      expect(btn.getAttribute('rel')).toBe('noopener');
      expect(btn.getAttribute('href')).toMatch(/^packets-(make|present-export|symbol-runner|read-along|maze)\.html#/);
    });
  }, 30000);

  it('adds Literacy live-teach actions and #script=1 / #check-mode hash support to Playlists', async () => {
    const bootPlaylist = (hash, seedStages) => {
      const dom = new JSDOM(read('packets-playlist.html'), {
        runScripts: 'outside-only',
        pretendToBeVisual: true,
        url: 'https://packets.test/packets-playlist.html' + (hash || ''),
      });
      const w = dom.window, d = w.document;
      opened.push(w);
      w.TextEncoder = TextEncoder;
      w.TextDecoder = TextDecoder;
      w.URL.createObjectURL = () => 'blob:pl-w21';
      w.URL.revokeObjectURL = () => {};
      w.HTMLElement.prototype.scrollIntoView = function () {};
      if (seedStages) {
        w.localStorage.setItem('alloflow-packets-playlist/1', JSON.stringify({
          v: 1,
          title: 'Literacy Unit',
          stages: seedStages,
        }));
      }
      let openedPl = null;
      w.AlloPacketPrintCards = Object.assign({}, cards.create(d, w), {
        openPlaylistDiScript: (st) => { openedPl = st; },
      });
      for (const s of [...d.querySelectorAll('script[src]')]) {
        const src = s.getAttribute('src');
        if (src) w.eval(read(src));
      }
      return { w, d, getOpened: () => openedPl };
    };

    const p = bootPlaylist('');
    await wait(50);
    const plApi = p.w.AlloPlaylistPrint;
    expect(plApi && typeof plApi.playlistLitTeachAction).toBe('function');

    // Phonics practice stages -> Teach & blend words live
    expect(plApi.playlistLitTeachAction([
      { activity: 'decoding', mode: 'practice', words: ['ship', 'frog'] },
    ])).toEqual({
      label: 'Teach & blend words live',
      href: 'packets-make.html#rehearse=ship%2Cfrog&teach=words',
    });

    // Vocab practice stages -> Word-Card DI drill
    expect(plApi.playlistLitTeachAction([
      { activity: 'vocab_meaning', mode: 'practice', items: [{ word: 'habitat' }, { word: 'canopy' }] },
    ])).toEqual({
      label: 'Word-Card DI drill',
      href: 'packets-present-export.html#words=habitat%2Ccanopy&script=1',
    });

    // Check stages -> null (never leaks live-teach link)
    expect(plApi.playlistLitTeachAction([
      { activity: 'decoding', mode: 'probe', words: ['ship'] },
      { activity: 'vocab_meaning', mode: 'check', items: [{ word: 'habitat' }] },
    ])).toBeNull();

    // Hash check: #check-mode&script=1 never opens Playlist DI script
    const plSrc = read('packets-playlist.js');
    expect(plSrc).toContain("if (low === 'check-mode') plKind = 'check';");
    expect(plSrc).toContain("if (plScript && plKind !== 'check'");
    expect(plSrc).toContain("plLitLive.setAttribute('data-pl-teach-lit-live', '1')");
  }, 30000);

  it('wires teacher-only Word-Card DI drill and Copy missed words in Sound Skills Check with zero banned jargon', () => {
    const src = read('packets-sound-check.js');
    expect(src).toContain("'sc-word-cards', 'sc-copy-missed'");
    expect(src).toContain("scWordCards.setAttribute('data-sc-word-cards', '1')");
    expect(src).toContain("scCopyMissed.setAttribute('data-sc-copy-missed', '1')");
    expect(src).toContain("'packets-present-export.html#words=' + encodeURIComponent(scMissedWords.join(',')) + '&script=1'");
    expect(src).toContain('scWordCards.hidden = hideTeacher || !scMissedWords.length;');
    expect(src).toContain('scCopyMissed.hidden = hideTeacher || !scMissedWords.length;');

    const start = src.indexOf('2026-12-13 (Wave 21)');
    const end = src.indexOf('syncBiUi();', start);
    expect(start).toBeGreaterThan(-1);
    const snippet = src.slice(start, end);
    expect(snippet).not.toMatch(/\b(test|tests|testing|assessment|assessments|probe|probes|norms?|normed|benchmarks?|at grade level|percentile|diagnos\w*|learners?)\b/i);
  });

  it('maintains static hygiene (no regex lookbehind in Wave 21 additions)', () => {
    for (const f of ['packets-packs.js', 'packets-playlist.js', 'packets-sound-check.js']) {
      const src = read(f);
      const at = src.indexOf('2026-12-13 (Wave 21)');
      expect(at).toBeGreaterThan(-1);
      expect(src.slice(at, at + 3500)).not.toContain('(?<=');
    }
  });
});
