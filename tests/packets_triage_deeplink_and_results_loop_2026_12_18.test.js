import { afterEach, describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { webcrypto } from 'node:crypto';
import { TextDecoder, TextEncoder } from 'node:util';
import vm from 'node:vm';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const read = (rel) => readFileSync(rel, 'utf8');

const Triage = require('../packets_di_triage.js');
const Builder = require('../packets_di_example_builder.js');
const FluencyStudio = require('../packets_fluency_teach_studio.js');
const LessonBlock = require('../packets_lesson_block.js');

const opened = [];
afterEach(() => {
  while (opened.length) {
    try { opened.pop().close(); } catch (_) {}
  }
});

function loadPage(htmlFile, scripts, urlHash) {
  const html = read(htmlFile);
  const dom = new JSDOM(html, {
    url: `https://example.test/${htmlFile}${urlHash || ''}`,
    runScripts: 'outside-only',
    pretendToBeVisual: true,
    beforeParse(w) {
      w.TextEncoder = TextEncoder;
      w.TextDecoder = TextDecoder;
      if (!w.crypto || !w.crypto.subtle) {
        Object.defineProperty(w, 'crypto', { value: webcrypto, configurable: true });
      }
      w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
    }
  });
  opened.push(dom.window);
  const ctx = dom.getInternalVMContext();
  for (const sc of scripts) {
    vm.runInContext(read(sc), ctx, { filename: sc });
  }
  dom.window.document.dispatchEvent(new dom.window.Event('DOMContentLoaded'));
  return dom;
}

describe('Results -> Pathway Triage loop, deep-links, desk card & fluency rotation (2026-12-18)', () => {
  it('parses triage deep-links safely and ignores unknown or prototype-pollution keys', () => {
    expect(Triage.parseTriageHash('')).toBeNull();
    expect(Triage.parseTriageHash('#preset=math_schema_20')).toBeNull();

    const parsed = Triage.parseTriageHash('#triage&area=math&signal=fractions-compare&intensity=quick-10&learners=BlueFox,RedPanda&words=half,fourth');
    expect(parsed).toEqual({
      isTriage: true,
      areaId: 'math',
      signalId: 'fractions-compare',
      intensityId: 'quick-10',
      learners: ['BlueFox', 'RedPanda'],
      words: ['half', 'fourth']
    });

    const inferred = Triage.parseTriageHash('#triage&signal=big-words');
    expect(inferred.areaId).toBe('reading-phonics');
    expect(inferred.signalId).toBe('big-words');

    const bad = Triage.parseTriageHash('#triage&__proto__=x&constructor=y&area=nope&signal=fake&intensity=wild');
    expect(bad.isTriage).toBe(true);
    expect(bad.areaId).toBe('');
    expect(bad.signalId).toBe('');
    expect(bad.intensityId).toBe('');
    expect(({}).x).toBeUndefined();
  });

  it('maps all core Packets activity IDs to valid triage pathways and hrefs', () => {
    const activities = [
      'manipulation', 'blending', 'counting', 'isolation', 'segmentation',
      'spelling_bee', 'orthography', 'vocab_meaning', 'read_along', 'maze',
      'math_ccc', 'math_fluency', 'manip_base_ten', 'manip_fraction_bars',
      'manip_number_line', 'manip_area_model', 'manip_balance', 'manip_clock',
      'word_problem', 'orf', 'nwf'
    ];
    for (const act of activities) {
      const m = Triage.recommendFromActivity(act, { learners: ['BlueFox'] });
      expect(m, act).toBeTruthy();
      expect(m.href).toContain('packets-lesson-block.html#triage&area=');
      expect(m.href).toContain('&signal=' + m.signalId);
      expect(m.href).toContain('&learners=BlueFox');
      const rec = Triage.recommendPathway(m.areaId, m.signalId, m.intensityId);
      expect(rec.signalId).toBe(m.signalId);
      expect(LessonBlock.findUnknownStudioKeys(rec.steps), act).toEqual([]);
      expect(existsSync(m.href.split('#')[0])).toBe(true);
    }
    expect(Triage.recommendFromActivity('nonexistent_activity')).toBeNull();
  });

  it('builds a zero-script, strict-CSP 1-page printable Decision-Tree Desk Card covering all 4 areas and 16 signals', () => {
    const html = Triage.buildTriageReferenceCardHtml();
    expect(html).toContain("default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; connect-src 'none'; form-action 'none'; base-uri 'none'");
    expect(html).not.toMatch(/<script\b/i);
    expect(html).toContain(Triage.SCOPE_NOTE);
    for (const area of Triage.AREAS) {
      expect(html, area.label).toContain(area.label.replace(/&/g, '&amp;'));
    }
    expect(Triage.SIGNALS.length).toBeGreaterThanOrEqual(18);
    for (const sig of Triage.SIGNALS) {
      expect(html, sig.shortName).toContain(sig.shortName.replace(/&/g, '&amp;'));
    }
  });

  it('auto-opens triage, pre-selects pathway, pre-fills learners, and scrubs hash in Lesson Block & Week Planner', () => {
    const lbDom = loadPage(
      'packets-lesson-block.html',
      ['packets_station_bilingual.js', 'packets_teach_studio_core.js', 'packets_di_triage.js', 'packets_lesson_block.js'],
      '#triage&area=math&signal=fractions-compare&learners=BlueFox'
    );
    const lbDoc = lbDom.window.document;
    expect(lbDoc.getElementById('lb-triage-fold').open).toBe(true);
    expect(lbDoc.getElementById('lb-learners').value).toBe('BlueFox');
    expect(lbDoc.querySelector('[data-tr-result="fractions-compare"]')).toBeTruthy();
    expect(lbDoc.querySelector('[data-tr-action="download-card"]')).toBeTruthy();
    expect(lbDom.window.location.hash).not.toContain('learners=');

    lbDoc.querySelector('[data-tr-nav="back"]').click();
    expect(lbDoc.querySelector('[data-tr-intensity="block-20"]')).toBeTruthy();
    lbDoc.querySelector('[data-tr-nav="reset"]').click();
    expect(lbDoc.querySelector('[data-tr-area="math"]')).toBeTruthy();

    const wkDom = loadPage(
      'packets-week-planner.html',
      ['packets_station_bilingual.js', 'packets_teach_studio_core.js', 'packets_di_triage.js', 'packets_week_planner.js'],
      '#triage&area=reading-phonics&signal=big-words&learners=RedPanda'
    );
    const wkDoc = wkDom.window.document;
    expect(wkDoc.getElementById('wk-triage-fold').open).toBe(true);
    expect(wkDoc.getElementById('wk-add-codes').value).toBe('RedPanda');
    expect(wkDoc.querySelector('[data-tr-result="big-words"]')).toBeTruthy();
    expect(wkDom.window.location.hash).not.toContain('learners=');
  });

  it('guarantees >= 2 distinct rotating passages on consecutive seeds for all 9 fluency (band, focus) slots', () => {
    const bands = ['g12', 'g34', 'g56'];
    const focuses = ['dialogue-phrasing', 'informational-smooth', 'punctuation-contrast'];
    for (const band of bands) {
      for (const focus of focuses) {
        const a = Builder.buildFluencyPassage({ band, focus, seed: 20261218 });
        const b = Builder.buildFluencyPassage({ band, focus, seed: 20261219 });
        const aRepeat = Builder.buildFluencyPassage({ band, focus, seed: 20261218 });
        expect(a).toEqual(aRepeat);
        expect(b.title, `${band}/${focus} must rotate on seed+1`).not.toBe(a.title);
        for (const r of [a, b]) {
          const split = FluencyStudio.splitPassage(r.passage);
          expect(r.wordCount).toBe(split.wordCount);
          expect(r.wordCount, r.title).toBeGreaterThanOrEqual(55);
          expect(r.wordCount, r.title).toBeLessThanOrEqual(145);
          expect(FluencyStudio.parsePreviewWords(r.previewLines).length, r.title).toBeGreaterThanOrEqual(3);
        }
      }
    }
  });

  it('surfaces a valid pre-selected 3-step Pathway Triage link inside Results group follow-up actions', async () => {
    const makeResult = (sid, learner) => JSON.stringify({
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      player: 'alloflow-word-sounds-take-home/2',
      sessionId: sid,
      packet: { id: 'math-g3', version: 'r1', engine: 'alloflow-packet/1', form: 'A', mode: 'practice' },
      lessonId: 'math-g3',
      revision: 'r1',
      lessonTitle: 'Math Facts Practice',
      learner,
      learnerName: learner,
      startedAt: '2026-12-18T14:00:00Z',
      finishedAt: '2026-12-18T14:04:00Z',
      durationMs: 240000,
      items: [
        { n: 1, itemId: 'm1', activity: 'math_ccc', word: '6 x 7', target: '42', responses: ['36'], attempts: 1, firstTry: false, correct: false, done: true, ms: 4000 },
        { n: 2, itemId: 'm2', activity: 'math_ccc', word: '8 x 7', target: '56', responses: ['54'], attempts: 1, firstTry: false, correct: false, done: true, ms: 4000 }
      ]
    });

    const dom = loadPage(
      'packets-results.html',
      ['packets_handoff.js', 'packets_station_bilingual.js', 'packets_results_reader.js', 'packets_followup.js', 'packets-results.js']
    );
    const w = dom.window;
    const files = [
      new w.File([makeResult('d1111111-1111-4111-8111-111111111111', 'BlueFox')], 'BlueFox__math-g3.json', { type: 'application/json', lastModified: Date.parse('2026-12-18T14:04:00Z') }),
      new w.File([makeResult('d2222222-2222-4222-8222-222222222222', 'RedPanda')], 'RedPanda__math-g3.json', { type: 'application/json', lastModified: Date.parse('2026-12-18T14:05:00Z') })
    ];
    const ev = new w.Event('drop', { bubbles: true, cancelable: true });
    ev.dataTransfer = { types: ['Files'], files };
    w.document.getElementById('main').dispatchEvent(ev);
    for (let i = 0; i < 150; i++) {
      if (/\bread[,.]/.test(w.document.getElementById('said').textContent)) break;
      await new Promise((r) => setTimeout(r, 15));
    }
    expect(w.document.getElementById('said').textContent).toMatch(/\bread[,.]/);

    const triageLink = w.document.querySelector('[data-group-pathway-triage="1"]');
    expect(triageLink).toBeTruthy();
    const href = triageLink.getAttribute('href') || '';
    expect(href).toContain('packets-lesson-block.html#triage&area=');
    expect(href).toContain('&signal=');
    const parsed = Triage.parseTriageHash('#' + href.split('#')[1]);
    expect(parsed.isTriage).toBe(true);
    expect(parsed.areaId).toBe('math');
    expect(parsed.signalId).toBe('math-facts-slow');
  });
});
