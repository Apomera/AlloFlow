// @vitest-environment jsdom
// Wave 128 (2026-12-03):
// - Present & Export Check-mode integrity across Vocabulary & Word Sounds saved drafts and direct sheets
// - Present & Export Practice multilingual RTL glossaries on Flashcards & Word Wall Cards
// - Starter Pack Library Quick-Print HTML multi-language RTL order parity with Word .docx
import { describe, expect, it, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { webcrypto } from 'node:crypto';
import path from 'node:path';
import { JSDOM } from 'jsdom';
import { indexOfOrThrow } from './helpers/anchored_slice.js';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const read = (f) => readFileSync(path.join(ROOT, f), 'utf8');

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

function mountPage(htmlFile, { preload = [], seedStorage = null } = {}) {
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
  if (seedStorage && typeof seedStorage === 'object') {
    for (const [k, v] of Object.entries(seedStorage)) {
      w.localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
    }
  }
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

describe('Wave 128: Present & Export Check Integrity, Multilingual Study Cards, & Starter Pack HTML RTL Parity', () => {
  it('exports the selected word parts, all cards beyond twelve and blank prompts for a check', async () => {
    const { w, d } = mountPage('packets-present-export.html', {
      preload: ['packets_literacy_desk_cards.js'],
      seedStorage: { 'alloflow-packets-vocab/1': { title: 'Check', mode: 'check', words: 'habitat, erosion' } },
    });
    const pe = w.AlloPacketsPresentExport;
    const type = d.getElementById('pe-sheet-type');
    let last;
    w.Blob = class { constructor(pieces) { this.text = pieces.join(''); } };
    w.URL.createObjectURL = (blob) => { last = blob.text; return 'blob:cards'; };
    const download = async () => {
      last = '';
      type.value = 'frayer-cards';
      type.dispatchEvent(new w.Event('change'));
      d.getElementById('pe-sheet-download').click();
      await new Promise((resolve) => setTimeout(resolve, 10));
      expect(last).toContain("script-src 'none'");
      return new w.DOMParser().parseFromString(last, 'text/html');
    };
    pe.applyStarter('multisyllabic-roots');
    const roots = await download();
    expect(roots.querySelectorAll('.fr-card')).toHaveLength(12);
    expect(roots.body.textContent).toContain('aqua · aquarium');
    expect(roots.body.textContent).toContain('Living or growing in water.');
    const word = pe.buildSheetDocxSpec('frayer-cards');
    expect(word.filename).toMatch(/-frayer-cards\.docx$/);
    expect(word.model.sections).toHaveLength(12);
    expect(word.model.sections[0].items[1].detail).toBe('aqua · aquarium');
    const words = Array.from({ length: 16 }, (_, i) => ({ word: 'term' + (i + 1), definition: 'meaning' + i }));
    pe.getController().setPack({ title: 'Long list', words, options: { mode: 'vocabulary' } });
    const list = await download();
    expect(list.querySelectorAll('.fr-card')).toHaveLength(16);
    expect(list.body.textContent).toContain('term16');
    await pe.loadVocabMakerWords({ quiet: true });
    const check = await download();
    expect(check.querySelectorAll('.fr-card')).toHaveLength(2);
    expect(check.querySelectorAll('.fr-quad:first-child p')).toHaveLength(0);
    const blank = pe.buildSheetDocxSpec('frayer-cards', { mode: 'check', words });
    expect(blank.model.sections).toHaveLength(16);
    expect(blank.model.sections[15].items[0].detail).toBe('');
  });

  it('omits glossaries and worked examples in Present & Export when printing Check drafts and adds Practice RTL glossaries to Flashcards and Word Wall cards', async () => {
    const gloss = {
      habitat: { es: 'h\u00e1bitat', ar: '\u0645\u0648\u0637\u0646' },
      erosion: { es: 'erosi\u00f3n', ar: '\u062a\u0639\u0631\u064a\u0629' },
    };

    // 1. Practice pack: Flashcards & Word Wall Cards get RTL bilingual glossary; English-only pack stays clean
    const { w } = mountPage('packets-present-export.html');
    const PE = w.AlloPacketsPresentExport;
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

    for (const fn of ['buildFlashcardsHtml', 'buildWordWallHtml', 'buildFrayerHtml', 'buildWorksheetHtml']) {
      const html = PE[fn](pracPack);
      expect(html, `${fn} practice glossary`).toContain('data-paper-glossary="1"');
      expect(html, `${fn} practice ES`).toContain('h\u00e1bitat');
      expect(html, `${fn} practice RTL`).toContain('dir="rtl"');
      expect(html, `${fn} practice AR`).toContain('\u0645\u0648\u0637\u0646');
    }

    const enOnlyPack = {
      title: 'English Only Words',
      language: 'en',
      words: [{ word: 'habitat', definition: 'natural home' }],
    };
    expect(PE.buildFlashcardsHtml(enOnlyPack)).not.toContain('data-paper-glossary="1"');
    expect(PE.buildWordWallHtml(enOnlyPack)).not.toContain('data-paper-glossary="1"');

    // 2. Direct Check pack: ALL Present & Export sheets omit glossary AND worked examples
    const chkPack = Object.assign({}, pracPack, { packetMode: 'check' });
    for (const fn of ['buildFlashcardsHtml', 'buildWordWallHtml', 'buildFrayerHtml', 'buildWorksheetHtml', 'buildWordSoundsWorksheetHtml']) {
      const html = PE[fn](chkPack);
      expect(html, `${fn} check omits glossary`).not.toContain('data-paper-glossary="1"');
      expect(html, `${fn} check omits examples`).not.toContain('data-paper-examples="1"');
      expect(html, `${fn} check no AR term`).not.toContain('\u0645\u0648\u0637\u0646');
    }

    // 3. Saved Vocabulary Check draft & Word Sounds Check draft in localStorage propagate Check mode cleanly
    const chkVocabMount = mountPage('packets-present-export.html', {
      seedStorage: {
        'alloflow-packets-vocab/1': {
          title: 'Vocab Check Draft',
          mode: 'check',
          words: 'habitat, erosion',
          homeLanguages: ['es', 'ar'],
          bilingualGlossary: gloss,
        },
        'alloflow-packets-maker/1': {
          title: 'Word Sounds Check Draft',
          helpMode: 'check',
          words: ['ship', 'map'],
          homeLanguages: ['es', 'ar'],
          bilingualGlossary: { ship: { es: 'barco', ar: '\u0633\u0641\u064a\u0646\u0629' } },
        },
      },
    });
    const PE2 = chkVocabMount.w.AlloPacketsPresentExport;
    await PE2.loadVocabMakerWords({ quiet: true });
    const savedVocWs = PE2.buildWorksheetHtml();
    expect(savedVocWs).not.toContain('data-paper-glossary="1"');
    expect(savedVocWs).not.toContain('data-paper-examples="1"');
    expect(savedVocWs).not.toContain('\u0645\u0648\u0637\u0646');

    await PE2.loadWordSoundsMakerWords({ quiet: true });
    const savedWsHtml = PE2.buildWordSoundsWorksheetHtml();
    expect(savedWsHtml).not.toContain('data-paper-glossary="1"');
    expect(savedWsHtml).not.toContain('data-paper-examples="1"');
    expect(savedWsHtml).not.toContain('\u0633\u0641\u064a\u0646\u0629');
  });

  it('orders Starter Pack HTML worksheet glossaries by pack homeLanguages with RTL parity and omits scaffolds on Check packs', async () => {
    const { w, d } = mountPage('packets-packs.html');
    expect(await until(() => !d.getElementById('library').hidden && !!w.AlloPacketPacks)).toBe(true);
    const P = w.AlloPacketPacks;

    // 1. oer_civics_branches_g68 (ES + VI + AR) renders all 3 languages in exact pack order with RTL Arabic
    const civHtml = P.buildPackWorksheetHtml('oer_civics_branches_g68');
    expect(civHtml).toContain('data-bilingual-glossary="1"');
    const glossSlice = civHtml.slice(indexOfOrThrow(civHtml, 'data-bilingual-glossary="1"'));
    expect(glossSlice).toContain('Legislativo');
    expect(glossSlice).toContain('L\u1eadp ph\u00e1p');
    expect(glossSlice).toContain('dir="rtl"');
    expect(glossSlice.indexOf('Legislativo')).toBeLessThan(glossSlice.indexOf('L\u1eadp ph\u00e1p'));
    expect(glossSlice.indexOf('L\u1eadp ph\u00e1p')).toBeLessThan(glossSlice.indexOf('dir="rtl"'));

    // 2. oer_aac_core_16 (ES + AR) renders both ES and RTL AR
    const aacHtml = P.buildPackWorksheetHtml('oer_aac_core_16');
    expect(aacHtml).toContain('data-bilingual-glossary="1"');
    expect(aacHtml).toContain('dir="rtl"');

    // 3. Check-only starter packs omit glossary and worked examples even when Arabic UDL default is selected, keeping opt-in directions
    for (const checkId of ['oer_math_check_g2_a', 'oer_maze_bench_g45_a']) {
      const chkHtml = P.buildPackWorksheetHtml(checkId, { bilingualLang: 'ar' });
      expect(chkHtml, checkId).not.toContain('data-bilingual-glossary="1"');
      expect(chkHtml, checkId).not.toContain('data-paper-examples="1"');
      expect(chkHtml, checkId).toContain('data-bilingual-lang="ar"');
    }
  });
});
