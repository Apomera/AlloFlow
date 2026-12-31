// Verification suite for:
// 1. All 18 live DI teaching studios wired into Lesson Block Runner, Weekly Rotation Planner, and Research page.
// 2. Compact .sec-ribbon quick-nav bars across all 12 live Math studios + STEM Suite + 4 Math Labs (zero added assets).
// 3. Case-insensitive/alias #subject=math, #subject=reading, #subject=literacy deep-linking in packets-packs.js.
// 4. <noscript> hygiene on packets-desk-cards.html (and packets-stem-suite.html).
import { afterEach, describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import vm from 'node:vm';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const read = (file) => readFileSync(path.join(ROOT, file), 'utf8');

const LessonBlock = require('../packets_lesson_block.js');
const WeekPlanner = require('../packets_week_planner.js');
const StarterPacks = require('../packets_starter_packs.js');

const opened = [];
afterEach(() => {
  while (opened.length) {
    try { opened.pop().close(); } catch (_) {}
  }
});

function makeMemStorage(entries = []) {
  const map = new Map(entries);
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => { map.set(k, String(v)); },
    removeItem: (k) => { map.delete(k); },
    _map: map,
  };
}

const ALL_18_STUDIOS = [
  ['chain', 'packets-chain-teach.html', 'alloflow-chain-teach-firmup/1'],
  ['spelling', 'packets-spelling-teach.html', 'alloflow-spelling-teach-firmup/1'],
  ['morphology', 'packets-morphology-teach.html', 'alloflow-morph-teach-firmup/1'],
  ['vocab', 'packets-vocab-teach.html', 'alloflow-vocab-teach-firmup/1'],
  ['fluency', 'packets-fluency-teach.html', 'alloflow-fluency-teach-firmup/1'],
  ['sentence', 'packets-sentence-teach.html', 'alloflow-sentence-teach-firmup/1'],
  ['math', 'packets-math-teach.html', 'alloflow-math-teach-firmup/1'],
  ['place_value', 'packets-place-value-teach.html', 'alloflow-placeval-teach-firmup/1'],
  ['number_line', 'packets-number-line-teach.html', 'alloflow-numline-teach-firmup/1'],
  ['area_model', 'packets-area-model-teach.html', 'alloflow-areamodel-teach-firmup/1'],
  ['time', 'packets-time-teach.html', 'alloflow-time-teach-firmup/1'],
  ['word_problem', 'packets-word-problem-teach.html', 'alloflow-wordprob-teach-firmup/1'],
  ['fractions', 'packets-fraction-teach.html', 'alloflow-fraction-teach-firmup/1'],
  ['balance', 'packets-balance-teach.html', 'alloflow-balance-teach-firmup/1'],
  ['ratio', 'packets-ratio-teach.html', 'alloflow-ratio-teach-firmup/1'],
  ['coord', 'packets-coord-teach.html', 'alloflow-coord-teach-firmup/1'],
  ['geom', 'packets-geom-teach.html', 'alloflow-geom-teach-firmup/1'],
  ['data', 'packets-data-teach.html', 'alloflow-data-teach-firmup/1'],
];

const NEW_4_STUDIO_JS = [
  ['ratio', 'packets_ratio_teach_studio.js', 'alloflow-ratio-teach-firmup/1', '3 cups : 2 batches -> 6 batches'],
  ['coord', 'packets_coord_teach_studio.js', 'alloflow-coord-teach-firmup/1', 'y = 2x - 1'],
  ['geom', 'packets_geom_teach_studio.js', 'alloflow-geom-teach-firmup/1', 'pyth a=6 b=8'],
  ['data', 'packets_data_teach_studio.js', 'alloflow-data-teach-firmup/1', 'data: 9, 4, 14, 6, 7'],
];

describe('18 live DI studios wired into Lesson Block Runner, Week Planner, and Research', () => {
  it('wires all 18 studios into Lesson Block STUDIO_CATALOG, Firm-Up Radar, Directory, and 6-12 preset', () => {
    for (const [key, href] of ALL_18_STUDIOS) {
      const entry = LessonBlock.STUDIO_CATALOG[key];
      expect(entry, `STUDIO_CATALOG.${key}`).toBeTruthy();
      expect(entry.href, `STUDIO_CATALOG.${key}.href`).toBe(href);
      expect(entry.supportsLearners, `STUDIO_CATALOG.${key}.supportsLearners`).toBe(true);
      expect(existsSync(path.join(ROOT, href)), `target exists ${href}`).toBe(true);

      const resolved = LessonBlock.resolveStudioHref(key, ['BlueFox', 'RedPanda'], []);
      expect(resolved.href).toBe(`${href}#learners=BlueFox%2CRedPanda`);
    }

    // Verify exact STORE_KEY parity against the 4 Grades 6-12 studio JS sources + Radar scan/export/import
    const mem = makeMemStorage();
    for (const [key, jsFile, storeKey, sampleExpr] of NEW_4_STUDIO_JS) {
      const src = read(jsFile);
      expect(src, `${jsFile} STORE_KEY`).toContain(`var STORE_KEY = '${storeKey}';`);
      mem.setItem(storeKey, JSON.stringify({
        items: {
          item1: { raw: sampleExpr, expr: sampleExpr, word: sampleExpr, active: true },
        },
      }));
    }

    const radar = LessonBlock.scanLocalFirmUpQueues(mem);
    expect(radar.map((r) => r.studio)).toEqual(['ratio', 'coord', 'geom', 'data']);
    for (const item of radar) {
      expect(item.count).toBe(1);
      expect(item.preview.length).toBe(1);
    }

    const bundle = LessonBlock.exportAllFirmUpQueues(mem);
    expect(bundle.studioCount).toBe(4);
    const mem2 = makeMemStorage();
    const restored = LessonBlock.importAllFirmUpQueues(JSON.stringify(bundle), mem2);
    expect(restored.ok).toBe(true);
    expect(restored.restoredCount).toBe(4);
    expect(LessonBlock.scanLocalFirmUpQueues(mem2).map((r) => r.studio)).toEqual(['ratio', 'coord', 'geom', 'data']);

    // Grades 6-12 preset + unknown-key check + RTI & Family Note math detection
    const secPreset = LessonBlock.PRESETS.find((p) => p.id === 'secondary_math_20');
    expect(secPreset).toBeTruthy();
    expect(secPreset.steps.map((s) => s.studio)).toEqual(['ratio', 'coord', 'geom', 'data']);
    expect(LessonBlock.findUnknownStudioKeys(secPreset.steps)).toEqual([]);

    const rti = LessonBlock.buildRtiHandoffPayload({
      title: secPreset.title,
      learners: ['BlueFox'],
      steps: secPreset.steps.map((s) => ({ ...s, completed: true, elapsedSec: 300 })),
    });
    expect(rti.triage.students[0].measure).toBe('math_facts');

    const dirHtml = LessonBlock.buildStudioDirectoryHtml({ now: new Date('2026-12-30T12:00:00Z') });
    expect(dirHtml).toContain('18-studio Firm-Up Radar');
    expect(dirHtml).toContain('All 18 studios connect');
    expect(dirHtml).not.toContain('<script');
    for (const [, href] of ALL_18_STUDIOS) {
      expect(dirHtml, `directory includes ${href}`).toContain(href);
    }

    // Mount packets-lesson-block.html in JSDOM
    const lbHtml = read('packets-lesson-block.html');
    expect(lbHtml).toContain('all 18 Literacy and Visual Math teaching studios');
    const dom = new JSDOM(lbHtml, { url: 'https://packets.test/packets-lesson-block.html' });
    opened.push(dom.window);
    LessonBlock.mount(dom.window.document, dom.window);
    const d = dom.window.document;

    const hubLinks = [...d.querySelectorAll('#lb-studio-hub a[data-lb-studio]')];
    expect(hubLinks).toHaveLength(18);
    expect(d.querySelector('button[data-lb-band="all"]')?.textContent).toBe('All K–12 (18)');

    const learnersInput = d.getElementById('lb-learners');
    learnersInput.value = 'SilverHawk, TealWolf';
    learnersInput.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
    for (const key of ['ratio', 'coord', 'geom', 'data']) {
      const a = d.querySelector(`#lb-studio-hub a[data-lb-studio="${key}"]`);
      expect(a).toBeTruthy();
      expect(a.getAttribute('href')).toBe(`${LessonBlock.STUDIO_CATALOG[key].href}#learners=SilverHawk%2CTealWolf`);
    }

    // Band filter: Grades 9-12 keeps secondary studios active and dims K-2 studios
    d.querySelector('button[data-lb-band="g912"]').click();
    expect(d.querySelector('a[data-lb-studio="ratio"]').classList.contains('lb-hub-dim')).toBe(false);
    expect(d.querySelector('a[data-lb-studio="coord"]').classList.contains('lb-hub-dim')).toBe(false);
    expect(d.querySelector('a[data-lb-studio="geom"]').classList.contains('lb-hub-dim')).toBe(false);
    expect(d.querySelector('a[data-lb-studio="data"]').classList.contains('lb-hub-dim')).toBe(false);
    expect(d.querySelector('a[data-lb-studio="chain"]').classList.contains('lb-hub-dim')).toBe(true);

    // Zero broken local links in main
    for (const a of d.querySelectorAll('main a[href]')) {
      const raw = a.getAttribute('href') || '';
      if (!raw || raw.startsWith('#') || raw === './') continue;
      const target = raw.split('#')[0].split('?')[0];
      expect(existsSync(path.join(ROOT, target)), `packets-lesson-block.html link ${raw}`).toBe(true);
    }
  });

  it('wires all 18 studios into Week Planner STUDIO_MAP, firmKey counting, math cues, and 6-12 rotation preset', () => {
    const firmKeys = Object.keys(WeekPlanner.STUDIO_MAP).filter((k) => !!WeekPlanner.STUDIO_MAP[k].firmKey);
    expect(firmKeys).toHaveLength(18);

    for (const [key, href, firmKey] of ALL_18_STUDIOS) {
      const entry = WeekPlanner.STUDIO_MAP[key];
      expect(entry, `STUDIO_MAP.${key}`).toBeTruthy();
      expect(entry.href, `STUDIO_MAP.${key}.href`).toBe(href);
      expect(entry.firmKey, `STUDIO_MAP.${key}.firmKey`).toBe(firmKey);
      expect(entry.learners, `STUDIO_MAP.${key}.learners`).toBe(true);
      const act = WeekPlanner.resolveCellAction(key, ['BlueFox'], []);
      expect(act.href).toBe(`${href}#learners=BlueFox`);
      expect(act.firmKey).toBe(firmKey);
    }

    for (const key of ['ratio', 'coord', 'geom', 'data']) {
      expect(WeekPlanner.slotCueForToken(key)).toEqual({ cue: 'math', badge: 'MATH' });
    }

    const mem = makeMemStorage();
    for (const [, , storeKey, sampleExpr] of NEW_4_STUDIO_JS) {
      mem.setItem(storeKey, JSON.stringify({ items: { k1: { raw: sampleExpr, active: true } } }));
    }
    const counts = WeekPlanner.countWaitingFirmUps(mem);
    for (const [, , storeKey] of NEW_4_STUDIO_JS) {
      expect(counts[storeKey], storeKey).toBe(1);
    }

    const secWeek = WeekPlanner.PRESETS.find((p) => p.id === 'g612_secondary_math_week');
    expect(secWeek).toBeTruthy();
    const groups = WeekPlanner.parseWeekRows(secWeek.rows.join('\n'));
    expect(groups.length).toBe(3);
    for (const g of groups) {
      for (const tok of g.days) {
        expect(WeekPlanner.resolveCellAction(tok, g.learners, g.words), `${g.label} -> ${tok}`).toBeTruthy();
      }
    }
    const plan = WeekPlanner.buildWeekPlanObject(secWeek.title, groups);
    const friBlock = WeekPlanner.buildDayBlockHref(plan, 4);
    expect(friBlock.stepCount).toBe(3);
    expect(friBlock.href).toContain('packets-lesson-block.html#title=');

    // Mount packets-week-planner.html in JSDOM and switch to 6-12 preset
    const wkHtml = read('packets-week-planner.html');
    expect(wkHtml).toContain('all 18 Literacy and Visual Math studios');
    const dom = new JSDOM(wkHtml, { url: 'https://packets.test/packets-week-planner.html' });
    opened.push(dom.window);
    for (const [, , storeKey, sampleExpr] of NEW_4_STUDIO_JS) {
      dom.window.localStorage.setItem(storeKey, JSON.stringify({ items: { k1: { raw: sampleExpr, active: true } } }));
    }
    WeekPlanner.mount(dom.window.document, dom.window);
    const d = dom.window.document;
    const presetSel = d.getElementById('wk-preset');
    presetSel.value = 'g612_secondary_math_week';
    presetSel.dispatchEvent(new dom.window.Event('change', { bubbles: true }));

    const links = [...d.querySelectorAll('#wk-grid-wrap a.wk-cell-link')].map((a) => a.getAttribute('href'));
    expect(links.some((h) => h.startsWith('packets-ratio-teach.html#learners='))).toBe(true);
    expect(links.some((h) => h.startsWith('packets-coord-teach.html#learners='))).toBe(true);
    expect(links.some((h) => h.startsWith('packets-geom-teach.html#learners='))).toBe(true);
    expect(links.some((h) => h.startsWith('packets-data-teach.html#learners='))).toBe(true);
    expect(d.querySelectorAll('#wk-grid-wrap .wk-firmup-pill').length).toBeGreaterThanOrEqual(4);
  });

  it('updates packets-research.html to 18 studios while keeping 14 full maker audio bundles intact', () => {
    const html = read('packets-research.html');
    expect(html).toContain('18 on-screen Direct Instruction teaching studios');
    expect(html).toContain('12 live visual math teaching studios');
    expect(html).toContain('14 full maker audio and bilingual bundles');
  });
});

describe('Quick-nav .sec-ribbon across all 12 Math Studios + STEM Suite + 4 Math Labs', () => {
  const K5_STUDIOS = [
    ['packets-math-teach.html', 'mt-hide-board', 17],
    ['packets-place-value-teach.html', 'pv-hide-board', 16],
    ['packets-area-model-teach.html', 'am-hide-board', 16],
    ['packets-word-problem-teach.html', 'wp-hide-board', 16],
    ['packets-fraction-teach.html', 'fr-hide-board', 16],
    ['packets-time-teach.html', 'tm-hide-board', 16],
    ['packets-number-line-teach.html', 'nl-hide-board', 16],
  ];

  const SEC_STUDIOS = [
    ['packets-balance-teach.html', 'bs-hide-board', 16],
    ['packets-ratio-teach.html', 'rt-hide-board', 20],
    ['packets-coord-teach.html', 'cp-hide-board', 20],
    ['packets-geom-teach.html', 'gm-hide-board', 20],
    ['packets-data-teach.html', 'dt-hide-board', 20],
  ];

  const MATH_LAB_PAGES = [
    ['packets-stem-suite.html', 7],
    ['packets-graphcalc.html', 13],
    ['packets-algebra.html', 13],
    ['packets-stats.html', 13],
    ['packets-calculus.html', 13],
  ];

  it('renders K-5 and 6-12 studio ribbons inside <main> on all 12 live math studios with valid aria-current and unchanged file counts', () => {
    const checkStudioBand = (bandPages, expectedSiblings, crossLinkText) => {
      for (const [file, boardHideCls, expectedTotalAssets] of bandPages) {
        const html = read(file);
        const doc = new JSDOM(html).window.document;
        const ribbon = doc.querySelector('main nav.sec-ribbon.no-print[aria-label="Math teaching studios"]');
        expect(ribbon, `${file} missing studio ribbon`).toBeTruthy();
        expect(ribbon.classList.contains(boardHideCls), `${file} ribbon hides in board mode`).toBe(true);

        const links = [...ribbon.querySelectorAll('a[href]')];
        const hrefs = links.map((a) => a.getAttribute('href'));
        expect(hrefs).toContain('packets-math.html');
        expect(hrefs).toContain('packets-math-routines.html');
        expect(hrefs).toContain('packets-math.html#sec-studios');
        expect(links.some((a) => a.getAttribute('href') === 'packets-math.html#sec-studios' && a.textContent.trim() === crossLinkText)).toBe(true);

        for (const [sibFile] of expectedSiblings) {
          expect(hrefs, `${file} links sibling ${sibFile}`).toContain(sibFile);
        }

        const current = links.filter((a) => a.getAttribute('aria-current') === 'page');
        expect(current, `${file} exactly one aria-current`).toHaveLength(1);
        expect(current[0].getAttribute('href'), `${file} aria-current href`).toBe(file);

        for (const href of hrefs) {
          const clean = href.split('#')[0].split('?')[0];
          expect(existsSync(path.join(ROOT, clean)), `${file} broken link ${href}`).toBe(true);
        }

        // Zero added stylesheets/scripts (proof file counts intact) & zero inline styles/handlers
        const totalAssets = 1
          + doc.querySelectorAll('script[src]').length
          + doc.querySelectorAll('link[rel="stylesheet"]').length
          + doc.querySelectorAll('link[rel="icon"]').length;
        expect(totalAssets, `${file} asset count unchanged`).toBe(expectedTotalAssets);
        expect(html, `${file} no inline style`).not.toMatch(/\sstyle=/i);
        expect(html, `${file} no inline handler`).not.toMatch(/\son[a-z]+=/i);
      }
    };

    checkStudioBand(K5_STUDIOS, K5_STUDIOS, '6–12 Studios');
    checkStudioBand(SEC_STUDIOS, SEC_STUDIOS, 'K–5 Studios');
  });

  it('renders Math labs workspace ribbon on packets-stem-suite.html and the 4 Math Labs with valid aria-current and unchanged file counts', () => {
    const expectedHrefs = [
      'packets-math.html',
      'packets-stem-suite.html',
      'packets-graphcalc.html',
      'packets-algebra.html',
      'packets-stats.html',
      'packets-calculus.html',
      'packets-math-secondary.html',
    ];

    for (const [file, expectedTotalAssets] of MATH_LAB_PAGES) {
      const html = read(file);
      const doc = new JSDOM(html).window.document;
      const ribbon = doc.querySelector('main nav.sec-ribbon.no-print[aria-label="Math labs workspace"]');
      expect(ribbon, `${file} missing Math labs ribbon`).toBeTruthy();

      const links = [...ribbon.querySelectorAll('a[href]')];
      expect(links.map((a) => a.getAttribute('href'))).toEqual(expectedHrefs);

      const current = links.filter((a) => a.getAttribute('aria-current') === 'page');
      expect(current, `${file} exactly one aria-current`).toHaveLength(1);
      expect(current[0].getAttribute('href')).toBe(file);

      for (const href of expectedHrefs) {
        expect(existsSync(path.join(ROOT, href)), `${file} target ${href}`).toBe(true);
      }

      const totalAssets = 1
        + doc.querySelectorAll('script[src]').length
        + doc.querySelectorAll('link[rel="stylesheet"]').length
        + doc.querySelectorAll('link[rel="icon"]').length;
      expect(totalAssets, `${file} asset count unchanged`).toBe(expectedTotalAssets);
      expect(html, `${file} has noscript`).toContain('<noscript>');
      expect(html, `${file} no inline style`).not.toMatch(/\sstyle=/i);
      expect(html, `${file} no inline handler`).not.toMatch(/\son[a-z]+=/i);
    }
  });
});

describe('Starter Pack Library #subject= pre-filtering in packets-packs.js (JSDOM)', () => {
  function bootPacks(hash = '') {
    const dom = new JSDOM(read('packets-packs.html'), {
      url: `https://packets.test/packets-packs.html${hash}`,
      runScripts: 'outside-only',
      pretendToBeVisual: true,
    });
    opened.push(dom.window);
    const ctx = dom.getInternalVMContext();
    for (const s of [
      'packets_studio_helpers.js',
      'packets_station_bilingual.js',
      'packets_handoff.js',
      'packets_zip.js',
      'packets_starter_packs.js',
      'packets-packs.js',
    ]) {
      vm.runInContext(read(s), ctx, { filename: s });
    }
    const d = dom.window.document;
    if (d.readyState === 'loading') d.dispatchEvent(new dom.window.Event('DOMContentLoaded'));
    return dom;
  }

  it('pre-filters to Math on #subject=math and Literacy on #subject=reading / #subject=literacy', () => {
    const mathCount = StarterPacks.filterPacks({ subject: 'Math', gradeBand: 'All', features: [], query: '' }).length;
    const litCount = StarterPacks.filterPacks({ subject: 'Literacy', gradeBand: 'All', features: [], query: '' }).length;
    expect(mathCount).toBeGreaterThan(0);
    expect(litCount).toBeGreaterThan(0);

    const domMath = bootPacks('#subject=math');
    const dMath = domMath.window.document;
    expect(dMath.getElementById('f-subject').value).toBe('Math');
    const mathCards = [...dMath.querySelectorAll('#packs-grid .pack-card')];
    expect(mathCards).toHaveLength(mathCount);
    expect(mathCards.every((c) => c.querySelector('.pack-tag')?.textContent === 'Math')).toBe(true);

    const domRead = bootPacks('#subject=reading');
    const dRead = domRead.window.document;
    expect(dRead.getElementById('f-subject').value).toBe('Literacy');
    const litCards = [...dRead.querySelectorAll('#packs-grid .pack-card')];
    expect(litCards).toHaveLength(litCount);
    expect(litCards.every((c) => c.querySelector('.pack-tag')?.textContent === 'Literacy')).toBe(true);

    const domLit = bootPacks('#subject=literacy');
    expect(domLit.window.document.getElementById('f-subject').value).toBe('Literacy');
    expect(domLit.window.document.querySelectorAll('#packs-grid .pack-card')).toHaveLength(litCount);
  });

  it('updates subject filter on hashchange without breaking #pack= or #path= hashes', () => {
    const dom = bootPacks('#subject=math');
    const w = dom.window;
    const d = w.document;
    expect(d.getElementById('f-subject').value).toBe('Math');

    // Switch via hashchange to #subject=reading
    w.location.hash = '#subject=reading';
    w.dispatchEvent(new w.HashChangeEvent('hashchange'));
    expect(d.getElementById('f-subject').value).toBe('Literacy');
    expect([...d.querySelectorAll('#packs-grid .pack-card')].every((c) => c.querySelector('.pack-tag')?.textContent === 'Literacy')).toBe(true);

    // Switch to #pack= direct link -> clears subject filter to All and highlights pack
    w.location.hash = '#pack=oer_civics_branches_g68';
    w.dispatchEvent(new w.HashChangeEvent('hashchange'));
    expect(d.getElementById('f-subject').value).toBe('All');
    expect(d.querySelector('.pack-card[data-pack-id="oer_civics_branches_g68"]')).toBeTruthy();

    // Switch to #path= reading pathway -> opens scope-pathways fold
    w.location.hash = '#path=path_912_reading';
    w.dispatchEvent(new w.HashChangeEvent('hashchange'));
    expect(d.getElementById('scope-pathways').open).toBe(true);
  });
});

describe('Hygiene fix on packets-desk-cards.html', () => {
  it('includes a clean <noscript> inside <main> while preserving CSP, heading hierarchy, and zero inline code', () => {
    const html = read('packets-desk-cards.html');
    const doc = new JSDOM(html).window.document;

    const noscript = doc.querySelector('main noscript');
    expect(noscript).toBeTruthy();
    expect(noscript.textContent).toContain('JavaScript');
    expect(noscript.textContent).toContain('QR desk cards');

    const csp = doc.querySelector('meta[http-equiv="Content-Security-Policy"]')?.getAttribute('content');
    expect(csp).toBe("default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self' data:; connect-src 'none'; form-action 'none'; base-uri 'none'");
    expect(doc.querySelectorAll('h1')).toHaveLength(1);
    const headings = [...doc.querySelectorAll('h1,h2,h3,h4,h5,h6')].map((h) => Number(h.tagName[1]));
    for (let i = 1; i < headings.length; i++) {
      expect(headings[i], `heading jump at ${i}`).toBeLessThanOrEqual(headings[i - 1] + 1);
    }
    expect(doc.querySelectorAll('script:not([src])')).toHaveLength(0);
    expect(doc.querySelectorAll('style')).toHaveLength(0);
    expect(html).not.toMatch(/\sstyle=/i);
    expect(html).not.toMatch(/\son[a-z]+=/i);
  });
});
