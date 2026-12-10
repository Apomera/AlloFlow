// @vitest-environment jsdom
// Wave 131 (2026-12-03):
// - Verify page "Copy this report" WYSIWYG parity with on-screen aboutItems() (home languages, glossary, worked examples, Check integrity)
// - Results "Copy class summary" filtered subgroup MTSS bands, focus skills, and accurate subgroup unscored count
// - Unit Playlist all-Check Passport intro, Word .docx adaptiveScaffold flag, and Copy unit outline accuracy + mirror coherence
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
  let copiedText = '';
  const downloads = [];
  if (seedStorage && typeof seedStorage === 'object') {
    for (const [k, v] of Object.entries(seedStorage)) {
      w.localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
    }
  }
  Object.defineProperty(w, 'crypto', { configurable: true, value: webcrypto });
  Object.defineProperty(w.navigator, 'clipboard', {
    configurable: true,
    value: { writeText: async (txt) => { copiedText = String(txt || ''); } },
  });
  w.TextEncoder = TextEncoder;
  w.TextDecoder = TextDecoder;
  w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
  w.scrollTo = () => {};
  w.HTMLElement.prototype.scrollIntoView = () => {};
  w.URL.createObjectURL = (blob) => {
    const id = `blob:w131-${downloads.length}`;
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
  return { w, d, downloads, getCopied: () => copiedText, resetCopied: () => { copiedText = ''; } };
}

describe('Wave 131: Verify Copy Report Parity, Filtered Class Summary MTSS, & All-Check Playlist Accuracy', () => {
  it('copies enriched on-screen About details (RTL glossary, worked examples, and Check integrity) in packets-verify.html', async () => {
    // Build a Practice RTL STEM packet and an all-Check Unit Playlist packet
    const plPage = mountPage('packets-playlist.html');
    const PL = plPage.w.AlloPacketPlaylist;
    const pracBuilt = PL.buildPlaylistPacket({
      title: 'Practice Ecosystems Unit',
      stages: [
        { stageId: 'st_maze_tides_g68', mode: 'practice', label: 'Maze Practice' },
        { stageId: 'st_stem_geom_area', mode: 'practice', label: 'Area Practice' },
      ],
      homeLanguages: ['es', 'ar'],
      bilingualGlossary: { Area: { es: '\u00c1rea', ar: '\u0627\u0644\u0645\u0633\u0627\u062d\u0629' } },
    });
    const chkBuilt = PL.buildPlaylistPacket({
      title: 'Check Ecosystems Unit',
      stages: [
        { stageId: 'st_maze_tides_g68', mode: 'probe', label: 'Maze Check' },
        { stageId: 'st_stem_geom_area', mode: 'probe', label: 'Area Check' },
      ],
      homeLanguages: ['es', 'ar'],
      bilingualGlossary: { Area: { es: '\u00c1rea', ar: '\u0627\u0644\u0645\u0633\u0627\u062d\u0629' } },
    });

    const vPage = mountPage('packets-verify.html');
    const fIn = vPage.d.getElementById('files');
    Object.defineProperty(fIn, 'files', {
      configurable: true,
      value: [
        new vPage.w.File([pracBuilt.html], 'practice-unit.html', { type: 'text/html' }),
        new vPage.w.File([chkBuilt.html], 'check-unit.html', { type: 'text/html' }),
      ],
    });
    fIn.dispatchEvent(new vPage.w.Event('change', { bubbles: true }));
    expect(await until(() => vPage.d.querySelectorAll('#report-list article.report').length === 2)).toBe(true);

    const cards = [...vPage.d.querySelectorAll('#report-list article.report')];
    const pracCard = cards.find((c) => c.textContent.includes('practice-unit.html'));
    const chkCard = cards.find((c) => c.textContent.includes('check-unit.html'));
    expect(pracCard && chkCard).toBeTruthy();

    // 1. Copy Practice report -> matches enriched on-screen About items
    vPage.resetCopied();
    pracCard.querySelector('[data-copy]').click();
    expect(await until(() => vPage.getCopied().length > 0)).toBe(true);
    const pracText = vPage.getCopied();
    expect(pracText).toContain('Offline home-language directions: Spanish, Arabic');
    expect(pracText).toContain('Offline bilingual glossary: 1 term embedded inside the file. Languages: Spanish, Arabic.');
    expect(pracText).toContain('Practice worked examples:');

    // 2. Copy all-Check Playlist report -> includes Check integrity lines
    vPage.resetCopied();
    chkCard.querySelector('[data-copy]').click();
    expect(await until(() => vPage.getCopied().length > 0)).toBe(true);
    const chkText = vPage.getCopied();
    expect(chkText).toContain('Check integrity: hints and worked examples omitted in Check mode.');
    expect(chkText).toContain('Practice-only bilingual glossary: omitted in Check mode.');
  });

  it('scopes Results Copy class summary MTSS bands, focus skills, and MTSS JSON unscored count to the active filtered subgroup', async () => {
    const ctx = mountPage('packets-results.html', { preload: ['packets_zip.js', 'packets_docx.js'] });
    const { w, d, downloads } = ctx;

    const makeFile = (name, idx, mode, scorePct, activity, title) => {
      const nItems = 10;
      const nRight = Math.round((scorePct / 100) * nItems);
      const items = [];
      for (let i = 0; i < nItems; i++) {
        const ok = i < nRight;
        items.push({
          n: i + 1,
          itemId: `it-${i + 1}`,
          activity,
          word: `Item ${i + 1}`,
          target: 'ans',
          responses: [ok ? 'ans' : 'wrong'],
          attempts: ok ? 1 : 2,
          correct: ok,
          firstTry: ok,
          done: true,
          ms: 3000,
        });
      }
      return new w.File([JSON.stringify({
        kind: 'alloflow-take-home-result',
        schemaVersion: 3,
        lessonId: `w131-${mode}-${activity}`,
        revision: '1',
        lessonTitle: title,
        learnerName: name,
        sessionId: `w131-s-${idx}`,
        packet: { mode },
        activityTitles: { [activity]: title },
        startedLocal: '2026-12-03T09:00:00-05:00',
        finishedLocal: '2026-12-03T09:04:00-05:00',
        durationMs: 240000,
        summary: {
          items: nItems,
          done: nItems,
          firstTry: nRight,
          afterRetry: 0,
          missed: nItems - nRight,
          practised: 0,
        },
        items,
      })], `${name.toLowerCase()}.json`, { type: 'application/json' });
    };

    // 6 Check students (2 Amber, 4 Cedar) + 2 unscored SEL practice-only students (both Cedar) = 8 students
    const files = [
      makeFile('AmberFox1', 1, 'probe', 90, 'manip_fractions', 'Fractions Check'),
      makeFile('AmberOwl2', 2, 'probe', 50, 'manip_fractions', 'Fractions Check'),
      makeFile('CedarElk3', 3, 'probe', 80, 'manip_fractions', 'Fractions Check'),
      makeFile('CedarJay4', 4, 'probe', 30, 'manip_fractions', 'Fractions Check'),
      makeFile('CedarDog5', 5, 'probe', 70, 'manip_fractions', 'Fractions Check'),
      makeFile('CedarAnt6', 6, 'probe', 60, 'manip_fractions', 'Fractions Check'),
      makeFile('CedarCat7', 7, 'practice', 80, 'sel_calm_card', 'Calm Toolkit'),
      makeFile('CedarBat8', 8, 'practice', 70, 'sel_calm_card', 'Calm Toolkit'),
    ];
    const fIn = d.getElementById('files');
    Object.defineProperty(fIn, 'files', { configurable: true, value: files });
    fIn.dispatchEvent(new w.Event('change', { bubbles: true }));
    expect(await until(() => !!d.getElementById('copy-class-summary') && !!d.getElementById('group-search'))).toBe(true);

    // 1. Whole-class Copy class summary includes all 8 students
    ctx.resetCopied();
    d.getElementById('copy-class-summary').click();
    expect(await until(() => ctx.getCopied().length > 0)).toBe(true);
    const fullText = ctx.getCopied();
    expect(fullText).toContain('Class progress summary \u2014 8 students');

    // 2. Filter to Amber (2 of 8 students — 0 unscored practice-only students)
    const searchEl = d.getElementById('group-search');
    searchEl.value = 'Amber';
    searchEl.dispatchEvent(new w.Event('input', { bubbles: true }));
    expect(await until(() => (d.getElementById('group-filter-count')?.textContent || '').includes('Showing 2 of 8 students.'))).toBe(true);

    ctx.resetCopied();
    d.getElementById('copy-class-summary').click();
    expect(await until(() => ctx.getCopied().length > 0)).toBe(true);
    const filtText = ctx.getCopied();
    expect(filtText).toContain('Class progress summary \u2014 2 students');
    expect(filtText).toContain('[filtered view]');
    // Sum of Tier 1/2/3/Unscored counts in Suggested MTSS bands must equal 2 (never 8!)
    const bandLine = filtText.split('\n').find((ln) => ln.startsWith('Suggested MTSS bands:')) || '';
    expect(bandLine).toBeTruthy();
    const bandNums = [...bandLine.matchAll(/:\s*(\d+)/g)].map((m) => Number(m[1]));
    expect(bandNums.reduce((a, b) => a + b, 0)).toBe(2);

    // 3. Export MTSS JSON for Amber subgroup -> summary.totalStudents === 2 and summary.unscored === 0
    const beforeDl = downloads.length;
    d.getElementById('export-mtss').click();
    expect(await until(() => downloads.length > beforeDl)).toBe(true);
    const mtssJson = JSON.parse(await downloads[downloads.length - 1].blob.text());
    expect(mtssJson.filteredSubgroup).toEqual({ included: 2, totalClass: 8 });
    expect(mtssJson.summary.totalStudents).toBe(2);
    expect(mtssJson.summary.tier1 + mtssJson.summary.tier2 + mtssJson.summary.tier3 + mtssJson.summary.unscored).toBe(2);
  });

  it('reports accurate all-Check Unit Playlist scaffolding across Passport preview, HTML, .docx payload, and Copy outline plus SHA-256 mirrors', async () => {
    const chkStages = [
      { id: 'st_maze_monarch_g45', source: 'maze', activity: 'maze_reading', domain: 'Reading', label: 'Maze Reading Check', mode: 'probe', starterId: 'g4_5_monarch_journey' },
      { id: 'st_stem_circuit_series', source: 'stemLab', activity: 'stem_circuit', domain: 'STEM', label: 'Circuits Quick Check', mode: 'probe', starterId: 'circuit_series_basics' },
    ];
    const ctx = mountPage('packets-playlist.html', {
      preload: ['packets_zip.js', 'packets_docx.js'],
      seedStorage: {
        'alloflow-packets-playlist/1': {
          title: 'All-Check Unit Benchmark',
          arcId: '',
          stages: chkStages,
          adaptiveScaffold: true,
          homeLanguages: ['es', 'ar'],
          glossaryText: 'Circuit | es:Circuito | ar:\u062f\u0627\u0626\u0631\u0629',
        },
      },
    });
    const { w, d } = ctx;
    expect(await until(() => !!d.getElementById('next-1') && !!w.AlloPlaylistPrint)).toBe(true);
    d.getElementById('next-1').click();
    d.getElementById('next-2').click();
    expect(await until(() => !!d.getElementById('pl-copy-outline'))).toBe(true);

    // 1. Live paper preview & printable HTML passport accurately describe Check mode (no false adaptive-hints claim)
    const sheetIntro = d.getElementById('paper-pl-sheet').querySelector('.paper-pl-intro')?.textContent || '';
    expect(sheetIntro).toContain('Check mode: hints, worked examples, and bilingual glossary are omitted.');
    expect(sheetIntro).not.toContain('Step-by-step hints and stretch challenges are turned on.');

    const passportHtml = w.AlloPlaylistPrint.buildPrintablePassportHtml();
    expect(passportHtml).toContain('Check mode: hints, worked examples, and bilingual glossary are omitted.');
    expect(passportHtml).not.toContain('Step-by-step hints and stretch challenges are turned on.');

    // 2. Word .docx payload sets mode: 'probe' and adaptiveScaffold: false
    const docxPayload = w.AlloPlaylistPrint.buildDocxPayload();
    expect(docxPayload.mode).toBe('probe');
    expect(docxPayload.adaptiveScaffold).toBe(false);
    expect(docxPayload.bilingualGlossary).toBeUndefined();
    expect(docxPayload.workedExamples).toBeUndefined();

    // 3. Copy unit outline accurately says Mastery branching: Off (Check mode) and omits Practice scaffolds line
    ctx.resetCopied();
    d.getElementById('pl-copy-outline').click();
    expect(await until(() => ctx.getCopied().length > 0)).toBe(true);
    const outline = ctx.getCopied();
    expect(outline).toContain('Mastery branching: Off (Check mode)');
    expect(outline).toContain('Check integrity: hints, worked examples, and bilingual glossary omitted in scored Check stages.');
    expect(outline).not.toContain('Scaffolds: Practice worked examples');

    // 4. Verify SHA-256 mirror coherence across all 3 desktop targets for Wave 131 deliverables
    const targets = presentCopies(['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build']);
    ['packets-verify.js', 'packets-results.js', 'packets-playlist.js'].forEach((f) => {
      const rootHash = sha256(path.join(ROOT, f));
      targets.forEach((dir) => {
        expect(sha256(path.join(ROOT, dir, f))).toBe(rootHash);
      });
    });
  });
});
