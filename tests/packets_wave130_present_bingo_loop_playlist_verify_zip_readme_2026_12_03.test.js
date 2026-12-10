// @vitest-environment jsdom
// Wave 130 (2026-12-03):
// - Present & Export 100% (8/8) printable & live-preview RTL glossary parity (Bingo, Loop Cards, wp.buildHtml) + Check omission
// - All-Check Unit Playlist integrity enforcement (stage workedExample/hint stripping) & recognition in Verify + Open
// - Batch Starter Pack ZIP README-starter-packs.txt mode & RTL home-language cues + SHA-256 mirror coherence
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
  const downloads = [];
  w.URL.createObjectURL = (blob) => {
    const id = `blob:w130-${downloads.length}`;
    downloads.push({ id, blob, name: '' });
    return id;
  };
  w.URL.revokeObjectURL = () => {};
  w.HTMLAnchorElement.prototype.click = function () {
    const rec = downloads.find((x) => x.id === this.href);
    if (rec) rec.name = this.download || '';
  };
  w.fetch = async (url) => {
    const rel = String(url || '').replace(/^https?:\/\/[^/]+\//, '').replace(/^\.\//, '');
    const txt = read(rel);
    return { ok: true, status: 200, text: async () => txt, json: async () => JSON.parse(txt) };
  };
  for (const s of [...preload, ...scripts]) {
    if (!s || /^https?:/i.test(s) || /^vendor\//i.test(s)) continue;
    w.eval(read(s));
  }
  d.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
  return { w, d, downloads };
}

describe('Wave 130: Present 8/8 Parity, All-Check Playlist Integrity in Verify & Open, & Starter Pack ZIP README', () => {
  it('adds Practice-only RTL glossaries to Present & Export Bingo, Loop Cards, and live wp.buildHtml preview while omitting in Check mode', () => {
    const { w } = mountPage('packets-present-export.html');
    const PE = w.AlloPacketsPresentExport;
    const WP = w.AlloModules.WordPractice;
    const gloss = {
      ecosystem: { es: 'ecosistema', ar: '\u0646\u0638\u0627\u0645 \u0628\u064a\u0626\u064a' },
      energy: { es: 'energ\u00eda', ar: '\u0637\u0627\u0642\u0629' },
      producer: { es: 'productor', ar: '\u0645\u0646\u062a\u062c' },
    };
    const pracPack = {
      title: 'Food Webs Study Deck',
      language: 'en',
      packetMode: 'practice',
      words: [
        { word: 'ecosystem', definition: 'living and nonliving things working together' },
        { word: 'energy', definition: 'ability to cause change or motion' },
        { word: 'producer', definition: 'organism that makes its own food using sunlight' },
      ],
      homeLanguages: ['es', 'ar'],
      bilingualGlossary: gloss,
    };
    const chkPack = Object.assign({}, pracPack, { packetMode: 'check' });

    // 1. Practice Bingo & Loop Cards carry ES + AR RTL glossary
    const bingoPrac = PE.buildBingoHtml(pracPack);
    expect(bingoPrac).toContain('data-paper-glossary="1"');
    expect(bingoPrac).toContain('ecosistema');
    expect(bingoPrac).toContain('dir="rtl"');
    expect(bingoPrac).toContain('\u0646\u0638\u0627\u0645 \u0628\u064a\u0626\u064a');

    const loopPrac = PE.buildLoopGameHtml(pracPack);
    expect(loopPrac).toContain('data-paper-glossary="1"');
    expect(loopPrac).toContain('energ\u00eda');
    expect(loopPrac).toContain('dir="rtl"');
    expect(loopPrac).toContain('\u0637\u0627\u0642\u0629');

    // 2. Check Bingo & Loop Cards strictly omit glossary
    expect(PE.buildBingoHtml(chkPack)).not.toContain('data-paper-glossary="1"');
    expect(PE.buildBingoHtml(chkPack)).not.toContain('\u0646\u0638\u0627\u0645 \u0628\u064a\u0626\u064a');
    expect(PE.buildLoopGameHtml(chkPack)).not.toContain('data-paper-glossary="1"');
    expect(PE.buildLoopGameHtml(chkPack)).not.toContain('\u0637\u0627\u0642\u0629');

    // 3. Wrapped live preview WP.buildHtml mirrors Practice collapsible RTL glossary & omits in Check
    const livePracHtml = WP.buildHtml(pracPack, pracPack.options || {});
    expect(livePracHtml).toContain('pe-slide-glossary');
    expect(livePracHtml).toContain('data-paper-glossary="1"');
    expect(livePracHtml).toContain('dir="rtl"');
    expect(livePracHtml).toContain('\u0646\u0638\u0627\u0645 \u0628\u064a\u0626\u064a');

    const liveChkHtml = WP.buildHtml(chkPack, chkPack.options || {});
    expect(liveChkHtml).not.toContain('data-paper-glossary="1"');
    expect(liveChkHtml).not.toContain('\u0646\u0638\u0627\u0645 \u0628\u064a\u0626\u064a');
  });

  it('strips stage workedExamples/hints on Check playlist stages and recognizes all-Check Unit Playlists in Verify and Open', async () => {
    const plPage = mountPage('packets-playlist.html');
    const PL = plPage.w.AlloPacketPlaylist;
    const V = plPage.w.AlloPacketVerify;
    const gloss = {
      Passage: { es: 'pasaje', ar: '\u0646\u0635' },
      Area: { es: '\u00c1rea', ar: '\u0627\u0644\u0645\u0633\u0627\u062d\u0629' },
    };

    const allCheckBuilt = PL.buildPlaylistPacket({
      title: 'Unit 4 Mastery Check Playlist',
      stages: [
        { stageId: 'st_maze_tides_g68', mode: 'probe', label: 'Maze Check' },
        { stageId: 'st_stem_geom_area', mode: 'probe', label: 'Geometry Area Check' },
      ],
      adaptiveScaffold: true,
      homeLanguages: ['es', 'ar'],
      bilingualGlossary: gloss,
    });

    // Builder guarantees zero scaffolds, hints, workedExamples, or glossary in Check stages
    expect(allCheckBuilt.lesson.adaptiveScaffold).toBeUndefined();
    expect(allCheckBuilt.lesson.bilingualGlossary).toBeUndefined();
    const stemBlock = allCheckBuilt.lesson.blocks.find((b) => /^stem_/.test(b.activity));
    expect(stemBlock && stemBlock.items.length).toBeGreaterThan(0);
    stemBlock.items.forEach((it) => {
      expect(it.workedExample).toBeUndefined();
      expect(it.hint).toBeUndefined();
    });

    // Verify core detects checkIntegrityClean for all-Check Unit Playlists
    const repCheck = V.verifyPacket(allCheckBuilt.html);
    expect(repCheck.ok).toBe(true);
    expect(repCheck.about.checkIntegrityClean).toBe(true);
    expect(repCheck.about.workedExampleCount).toBeUndefined();
    expect(repCheck.about.bilingualGlossaryCount).toBeUndefined();

    // Practice playlist still reports glossary & worked examples (not checkIntegrityClean)
    const pracBuilt = PL.buildPlaylistPacket({
      title: 'Unit 4 Practice Playlist',
      stages: [
        { stageId: 'st_maze_tides_g68', mode: 'practice', label: 'Maze Practice' },
        { stageId: 'st_stem_geom_area', mode: 'practice', label: 'Geometry Area Practice' },
      ],
      homeLanguages: ['es', 'ar'],
      bilingualGlossary: gloss,
    });
    const repPrac = V.verifyPacket(pracBuilt.html);
    expect(repPrac.ok).toBe(true);
    expect(repPrac.about.checkIntegrityClean).toBeUndefined();
    expect(repPrac.about.bilingualGlossaryCount).toBeGreaterThan(0);

    // Open a file (packets-open.html) labels all-Check Unit Playlist and displays Check integrity line
    const openPage = mountPage('packets-open.html');
    const fileInput = openPage.d.getElementById('file');
    Object.defineProperty(fileInput, 'files', {
      configurable: true,
      value: [new openPage.w.File([allCheckBuilt.html], 'unit-4-check-playlist.html', { type: 'text/html' })],
    });
    fileInput.dispatchEvent(new openPage.w.Event('change', { bubbles: true }));
    expect(await until(() => !openPage.d.getElementById('found').hidden)).toBe(true);
    expect(openPage.d.getElementById('found-kind').textContent).toBe('Unit playlist (Check)');
    const integEl = openPage.d.getElementById('found-integrity');
    expect(integEl && !integEl.hidden).toBe(true);
    expect(integEl.textContent).toContain('Check integrity: hints and worked examples omitted in Check mode. Practice-only bilingual glossary omitted.');
  });

  it('documents per-pack Mode and Home Language/RTL cues in batch Starter Pack ZIP README and verifies SHA-256 mirror coherence', async () => {
    const { w, d, downloads } = mountPage('packets-packs.html');
    expect(await until(() => !d.getElementById('library').hidden && !!w.AlloPacketPacks)).toBe(true);

    // Set Arabic classroom default and filter to Literacy Grades 3-5 (includes Practice, Check, and draft packs)
    const langSel = d.getElementById('f-packs-lang');
    langSel.value = 'ar';
    langSel.dispatchEvent(new w.Event('change', { bubbles: true }));
    const subjSel = d.getElementById('f-subject');
    subjSel.value = 'Literacy';
    subjSel.dispatchEvent(new w.Event('change', { bubbles: true }));
    const gradeSel = d.getElementById('f-grade');
    gradeSel.value = '3-5';
    gradeSel.dispatchEvent(new w.Event('change', { bubbles: true }));

    d.getElementById('btn-download-zip').click();
    expect(await until(() => downloads.some((x) => x.name.endsWith('.zip')))).toBe(true);

    const zipRec = downloads.find((x) => x.name.endsWith('.zip'));
    const entries = w.AlloPacketZip.readZip(new Uint8Array(await zipRec.blob.arrayBuffer()));
    const readmeEntry = entries.find((e) => e.name === 'README-starter-packs.txt');
    expect(readmeEntry).toBeTruthy();
    const readme = new TextDecoder('utf-8').decode(readmeEntry.bytes);

    expect(readme).not.toContain('!');
    expect(readme).toContain('Mode: Practice (scaffolds enabled) | Home languages:');
    expect(readme).toContain('(RTL)');
    expect(readme).toContain('Mode: Check (zero hints, worked examples, or glossaries) | Home languages: AR (RTL) (directions only; glossary omitted in Check mode)');
    expect(readme).toMatch(/Matched maker-only starter drafts[\s\S]*\[AR \+ ES \(RTL\)\]/);

    // Verify 100% SHA-256 mirror coherence across all 3 desktop targets for Wave 130 deliverables
    const targets = presentCopies(['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build']);
    const deliverables = [
      'packets-present-export.js',
      'packet_playlist_builder.js',
      'packets_verify_core.js',
      'packets-open.js',
      'packets-packs.js',
    ];
    deliverables.forEach((f) => {
      const rootHash = sha256(path.join(ROOT, f));
      targets.forEach((dir) => {
        expect(sha256(path.join(ROOT, dir, f))).toBe(rootHash);
      });
    });
  });
});
