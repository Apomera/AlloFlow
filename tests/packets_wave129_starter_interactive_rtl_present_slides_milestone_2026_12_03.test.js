// @vitest-environment jsdom
// Wave 129 (2026-12-03):
// - Starter Pack interactive .html RTL glossary parity (including math_practice & stem_lab) + Check-pack guard
// - Present & Export Practice Sorting Cards & collapsible Presentation Slide RTL glossary (strict Check omission)
// - Milestone coherence verification across Waves 123-129 deliverables & desktop mirrors
import { describe, expect, it, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { createHash, webcrypto } from 'node:crypto';
import path from 'node:path';
import { JSDOM } from 'jsdom';
import { presentCopies } from './helpers/build_mirrors.js';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const read = (f) => readFileSync(path.join(ROOT, f), 'utf8');
const sha256 = (absPath) => createHash('sha256').update(readFileSync(absPath)).digest('hex');

const openWindows = [];
afterEach(() => {
  while (openWindows.length) {
    try { openWindows.pop().close(); } catch (_) {}
  }
});

async function until(fn, timeoutMs = 4500) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const val = fn();
    if (val) return val;
    await new Promise((r) => setTimeout(r, 20));
  }
  return fn();
}

function mountPage(htmlFile, { preload = [] } = {}) {
  const html = read(htmlFile);
  const scripts = [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/gi)].map((m) => m[1]);
  const dom = new JSDOM(html, {
    url: `https://packets.test/${htmlFile}`,
    runScripts: 'outside-only',
    pretendToBeVisual: true,
  });
  const w = dom.window;
  const d = w.document;
  openWindows.push(w);
  Object.defineProperty(w, 'crypto', { configurable: true, value: webcrypto });
  w.TextEncoder = TextEncoder;
  w.TextDecoder = TextDecoder;
  w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
  w.scrollTo = () => {};
  w.HTMLElement.prototype.scrollIntoView = () => {};
  w.URL.createObjectURL = () => 'blob:mock';
  w.URL.revokeObjectURL = () => {};
  w.HTMLAnchorElement.prototype.click = function () {};
  w.fetch = async (url) => {
    const rel = String(url || '').replace(/^https?:\/\/[^/]+\//, '').replace(/^\.\//, '');
    const txt = read(rel);
    return { ok: true, status: 200, text: async () => txt, json: async () => JSON.parse(txt) };
  };
  for (const s of [...preload, ...scripts]) {
    if (/^https?:/i.test(s)) continue;
    w.eval(read(s));
  }
  d.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
  return { w, d };
}

describe('Wave 129: Starter Pack Interactive RTL Parity, Present Sorting/Slides Parity, & Milestone Coherence', () => {
  it('embeds offline RTL glossaries in Math Fact Practice and STEM Starter Pack interactive HTML packets while blocking glossary leaks on Check packs', async () => {
    const { w, d } = mountPage('packets-packs.html', { preload: ['packets_verify_core.js'] });
    expect(await until(() => !d.getElementById('library').hidden && !!w.AlloPacketPacks)).toBe(true);
    const P = w.AlloPacketPacks;
    const V = w.AlloPacketVerify;
    expect(V && typeof V.verifyPacket === 'function').toBe(true);

    // 1. Math Fact Practice starter pack with Arabic UDL override now embeds Arabic RTL glossary
    const mpBuilt = P.buildPackPacket('oer_math_facts_make10_k2', { bilingualLang: 'ar' });
    const mpRep = V.verifyPacket(mpBuilt.html);
    expect(mpRep.ok).toBe(true);
    expect(mpRep.about.bilingualGlossaryCount).toBeGreaterThan(0);

    // 2. STEM Practice starter pack with Arabic UDL override embeds Arabic RTL glossary
    const stBuilt = P.buildPackPacket('oer_stem_circuits_g46', { bilingualLang: 'ar' });
    const stRep = V.verifyPacket(stBuilt.html);
    expect(stRep.ok).toBe(true);
    expect(stRep.about.bilingualGlossaryCount).toBeGreaterThan(0);

    // 3. Direct-download Check pack strictly omits glossary even when Arabic UDL default is selected
    const chkBuilt = P.buildPackPacket('oer_maze_bench_g45_a', { bilingualLang: 'ar' });
    const chkRep = V.verifyPacket(chkBuilt.html);
    expect(chkRep.ok).toBe(true);
    expect(chkRep.about.bilingualGlossaryCount || 0).toBe(0);
  });

  it('adds Practice-only RTL glossaries to Present & Export Sorting Cards and collapsible Presentation slides while omitting in Check mode', () => {
    const { w } = mountPage('packets-present-export.html');
    const PE = w.AlloPacketsPresentExport;
    const gloss = {
      habitat: { es: 'h\u00e1bitat', ar: '\u0645\u0648\u0637\u0646' },
      erosion: { es: 'erosi\u00f3n', ar: '\u062a\u0639\u0631\u064a\u0629' },
    };
    const pracPack = {
      title: 'Ecology Vocabulary',
      language: 'en',
      packetMode: 'practice',
      words: [
        { word: 'habitat', definition: 'natural home of an organism' },
        { word: 'erosion', definition: 'wearing away of rock and soil' },
      ],
      homeLanguages: ['es', 'ar'],
      bilingualGlossary: gloss,
    };

    // 1. Practice Sorting Cards & Presentation Slides include ES + AR RTL glossary
    const sortHtml = PE.buildSortingCardsHtml(pracPack);
    expect(sortHtml).toContain('data-paper-glossary="1"');
    expect(sortHtml).toContain('h\u00e1bitat');
    expect(sortHtml).toContain('dir="rtl"');
    expect(sortHtml).toContain('\u0645\u0648\u0637\u0646');

    const slideHtml = PE.buildPresentationHtml(pracPack);
    expect(slideHtml).toContain('pe-slide-glossary');
    expect(slideHtml).toContain('data-paper-glossary="1"');
    expect(slideHtml).toContain('<details');
    expect(slideHtml).toContain('h\u00e1bitat');
    expect(slideHtml).toContain('dir="rtl"');
    expect(slideHtml).toContain('\u0645\u0648\u0637\u0646');

    // 2. Check mode strictly omits glossary on both Sorting Cards & Presentation Slides
    const chkPack = Object.assign({}, pracPack, { packetMode: 'check' });
    expect(PE.buildSortingCardsHtml(chkPack)).not.toContain('data-paper-glossary="1"');
    expect(PE.buildSortingCardsHtml(chkPack)).not.toContain('\u0645\u0648\u0637\u0646');
    expect(PE.buildPresentationHtml(chkPack)).not.toContain('data-paper-glossary="1"');
    expect(PE.buildPresentationHtml(chkPack)).not.toContain('\u0645\u0648\u0637\u0646');

    // 3. English-only Practice pack without glossary stays clean
    const enPack = { title: 'Plain Words', language: 'en', words: [{ word: 'habitat', definition: 'home' }] };
    expect(PE.buildSortingCardsHtml(enPack)).not.toContain('data-paper-glossary="1"');
    expect(PE.buildPresentationHtml(enPack)).not.toContain('data-paper-glossary="1"');
  });

  it('verifies SHA-256 mirror coherence across all 3 desktop targets for every Wave 123-129 deliverable', () => {
    const deliverables = [
      'packets-results.js',
      'packets-stem-lab.js',
      'packets-packs.js',
      'packets-choice.js',
      'packets-life-skills.js',
      'packets-manipulatives.js',
      'packets-maze.js',
      'packets-make.js',
      'packets-vocab.js',
      'packets-playlist.js',
      'packet_playlist_builder.js',
      'packets-aac.js',
      'packets-sel.js',
      'packets-symbol-runner.js',
      'packets-present-export.js',
      'packets_starter_packs.js',
      'packets-aac.html',
      'packets-choice.html',
      'packets-math-practice.html',
      'packets-maze.html',
      'packets-packs.html',
      'packets-playlist.html',
    ];
    const mirrors = presentCopies([
      'desktop/web-app/public',
      'desktop/web-app/build',
      'desktop/app-build',
    ]);
    for (const f of deliverables) {
      const rootHash = sha256(path.join(ROOT, f));
      for (const m of mirrors) {
        const mirrorHash = sha256(path.join(ROOT, m, f));
        expect(mirrorHash, `${m}/${f} matches root`).toBe(rootHash);
      }
    }
  });
});
