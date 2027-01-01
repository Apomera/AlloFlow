'use strict';

import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(__dirname, '..');
const WeekPlanner = require(path.join(ROOT, 'packets_week_planner.js'));
const LessonBlock = require(path.join(ROOT, 'packets_lesson_block.js'));

function read(rel) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8');
}

describe('Sprint 29: Weekly Small-Group Rotation Planner, Lesson Block #preset= Handoff & BYO Playbook', () => {
  it('parses Mon-Fri group rows, resolves all 13 studios and block:<presetId> handoffs, and counts firm-ups', () => {
    const rows = WeekPlanner.parseWeekRows([
      'Group A | 9:00-9:20 | BlueFox, RedPanda | marsh, ripple | spelling | fractions | math | block:fractions_mastery_20 | -',
      'Group B | 9:25-9:45 | GoldBear |  | balance | number_line | area_model | time | word_problem'
    ].join('\n'));
    expect(rows.length).toBe(2);
    expect(rows[0].learners).toEqual(['BlueFox', 'RedPanda']);
    expect(rows[0].words).toEqual(['marsh', 'ripple']);

    const sp = WeekPlanner.resolveCellAction('spelling', rows[0].learners, rows[0].words);
    expect(sp.href).toBe('packets-spelling-teach.html#learners=BlueFox%2CRedPanda&words=marsh%2Cripple');
    expect(sp.firmKey).toBe('alloflow-spelling-teach-firmup/1');

    const fr = WeekPlanner.resolveCellAction('fractions', rows[0].learners, rows[0].words);
    expect(fr.href).toBe('packets-fraction-teach.html#learners=BlueFox%2CRedPanda');

    const mf = WeekPlanner.resolveCellAction('math', rows[0].learners, rows[0].words);
    expect(mf.href).toBe('packets-math-teach.html#learners=BlueFox%2CRedPanda');

    const blk = WeekPlanner.resolveCellAction('block:fractions_mastery_20', rows[0].learners, rows[0].words);
    expect(blk.href).toBe('packets-lesson-block.html#preset=fractions_mastery_20&learners=BlueFox%2CRedPanda&words=marsh%2Cripple');

    expect(WeekPlanner.resolveCellAction('-', rows[0].learners, rows[0].words)).toBeNull();
    expect(WeekPlanner.resolveCellAction('unknown_studio', rows[0].learners, rows[0].words)).toBeNull();

    const store = new Map([
      ['alloflow-spelling-teach-firmup/1', JSON.stringify({ items: { a: { active: true }, b: { active: false }, c: { active: true } } })],
      ['alloflow-vocab-teach-firmup/1', JSON.stringify({ words: { w1: { status: 'firm_up' }, w2: { status: 'graduated' } } })],
      ['alloflow-math-teach-firmup/1', JSON.stringify({ facts: { f1: { status: 'firm_up' } } })]
    ]);
    const counts = WeekPlanner.countWaitingFirmUps({ getItem: (k) => store.get(k) || null });
    expect(counts['alloflow-spelling-teach-firmup/1']).toBe(2);
    expect(counts['alloflow-vocab-teach-firmup/1']).toBe(1);
    expect(counts['alloflow-math-teach-firmup/1']).toBe(1);
  });

  it('validates portable JSON plans, defends CSV formula injection, and builds zero-script landscape HTML', () => {
    const plan = WeekPlanner.buildWeekPlanObject('=CMD() <script>alert(1)</script>', [
      {
        label: '+BadGroup',
        time: '@9:00',
        learners: ['BlueFox'],
        words: ['marsh'],
        days: ['spelling', 'chain', 'vocab', 'fluency', 'block:rapid_firmup_10']
      }
    ]);
    const roundTrip = WeekPlanner.parseWeekPlanFile(JSON.stringify(plan));
    expect(roundTrip.ok).toBe(true);
    expect(roundTrip.plan.kind).toBe('alloflow-week-plan/1');
    expect(roundTrip.plan.groups[0].label).toBe('+BadGroup');

    expect(WeekPlanner.parseWeekPlanFile('{"kind":"wrong"}').ok).toBe(false);
    expect(WeekPlanner.parseWeekPlanFile('not-json').ok).toBe(false);

    const csv = WeekPlanner.buildWeeklyScheduleCsv(plan);
    expect(csv).toContain("'+BadGroup");
    expect(csv).toContain("'@9:00");
    expect(csv).toContain('Spelling & Dictation');

    const html = WeekPlanner.buildWeeklyScheduleHtml(plan, { now: new Date(2026, 11, 14) });
    expect(html).toContain("script-src 'none'");
    expect(html).toContain('name="referrer" content="no-referrer"');
    expect(html).toContain('@page{size:landscape');
    expect(html).not.toContain('<script>alert(1)</script>');
    expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
  });

  it('mounts packets-week-planner.html with firm-up badges, day filter, Larger text (A+), Board mode, and strict CSP', () => {
    const html = read('packets-week-planner.html');
    const css = read('packets-week-planner.css');
    expect(html).toContain("default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'none'; form-action 'none'; base-uri 'none'");
    expect(html).toContain('<meta name="referrer" content="no-referrer">');
    expect(html).toContain('<span id="product-name">AlloFlow Packets</span>');
    expect(html).toContain('<script src="packets-page.js" defer></script>');
    expect(html).not.toMatch(/\sstyle="/i);
    expect(css).toContain('forced-colors: active');
    expect(css).toContain(':focus-visible');
    expect(css).toContain('.wk-text-lg');

    const dom = new JSDOM(html, { url: 'https://packets.example.test/packets-week-planner.html' });
    dom.window.localStorage.setItem(
      'alloflow-spelling-teach-firmup/1',
      JSON.stringify({ items: { x: { active: true }, y: { active: true } } })
    );
    WeekPlanner.mount(dom.window.document, dom.window);

    const doc = dom.window.document;
    expect(doc.querySelectorAll('.wk-table thead th').length).toBe(6);
    expect(doc.querySelectorAll('.wk-firmup-pill').length).toBeGreaterThan(0);
    expect(doc.querySelector('.wk-firmup-pill').textContent).toContain('2 firm-up waiting');

    const filter = doc.getElementById('wk-day-filter');
    filter.value = '2';
    filter.dispatchEvent(new dom.window.Event('change'));
    expect(doc.querySelectorAll('.wk-table thead th').length).toBe(2);
    expect(doc.querySelectorAll('.wk-table thead th')[1].textContent).toContain('Wed');

    const textBtn = doc.getElementById('wk-text-size');
    textBtn.click();
    expect(doc.body.classList.contains('wk-text-lg')).toBe(true);
    expect(textBtn.getAttribute('aria-pressed')).toBe('true');
    expect(textBtn.textContent).toBe('Normal text (A)');

    const boardBtn = doc.getElementById('wk-board-toggle');
    boardBtn.click();
    expect(doc.body.classList.contains('wk-board-mode')).toBe(true);
    doc.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(doc.body.classList.contains('wk-board-mode')).toBe(false);
  });

  it('consumes #preset=&learners=&words= in Lesson Block Runner, scrubs URL hash, syncs hub, and toggles Larger text (A+)', () => {
    const parsed = LessonBlock.parseIncomingBlockHash('#preset=fractions_mastery_20&learners=BlueFox%2CRedPanda&words=half%2Cwhole');
    expect(parsed).toEqual({
      preset: 'fractions_mastery_20',
      learners: 'BlueFox, RedPanda',
      words: 'half, whole'
    });
    expect(LessonBlock.parseIncomingBlockHash('')).toBeNull();
    expect(LessonBlock.parseIncomingBlockHash('#unrelated=1')).toBeNull();

    const lbHtml = read('packets-lesson-block.html');
    const dom = new JSDOM(lbHtml, {
      url: 'https://packets.example.test/packets-lesson-block.html#preset=fractions_mastery_20&learners=BlueFox%2CRedPanda&words=half%2Cwhole'
    });
    LessonBlock.mount(dom.window.document, dom.window);

    const doc = dom.window.document;
    expect(doc.getElementById('lb-preset').value).toBe('fractions_mastery_20');
    expect(doc.getElementById('lb-title').value).toBe('20-Min Fractions Mastery Block');
    expect(doc.getElementById('lb-learners').value).toBe('BlueFox, RedPanda');
    expect(doc.getElementById('lb-words').value).toBe('half, whole');
    expect(dom.window.location.hash).toBe('');
    expect(doc.getElementById('lb-setup-status').textContent).toContain('Loaded from Weekly Rotation');

    const fracLink = doc.querySelector('a[data-lb-studio="fractions"]');
    expect(fracLink.getAttribute('href')).toBe('packets-fraction-teach.html#learners=BlueFox%2CRedPanda');
    const spellLink = doc.querySelector('a[data-lb-studio="spelling"]');
    expect(spellLink.getAttribute('href')).toBe('packets-spelling-teach.html#learners=BlueFox%2CRedPanda&words=half%2Cwhole');

    const textBtn = doc.getElementById('lb-text-size');
    expect(textBtn).toBeTruthy();
    textBtn.click();
    expect(doc.body.classList.contains('lb-text-lg')).toBe(true);
    expect(textBtn.getAttribute('aria-pressed')).toBe('true');
    expect(textBtn.textContent).toBe('Normal text (A)');
    textBtn.click();
    expect(doc.body.classList.contains('lb-text-lg')).toBe(false);
    expect(textBtn.textContent).toBe('Larger text (A+)');
  });

  it('wires navigation in packets-page.js and documents the IT browser wizard and batch packager in the BYO Playbook', () => {
    const pageJs = read('packets-page.js');
    expect(pageJs.match(/packets-week-planner\.html/g)?.length).toBeGreaterThanOrEqual(3);

    const lbHtml = read('packets-lesson-block.html');
    expect(lbHtml).toContain('href="packets-week-planner.html"');

    const playbook = read('docs/google_byo_district_playbook.md');
    expect(playbook).toContain('packets-district-setup.html');
    expect(playbook).toContain('IT-Go-Live-Runbook.html');
    expect(playbook).toContain('packets-site-manifest.json');
    expect(playbook).toContain('build_multi_school_release.cjs');
    expect(playbook).toContain('alloflow-multi-school-roster/1');
  });
});

describe('Pathway steps in small-group plans', () => {
  const triage = require('../packets_di_triage.js');
  const bank = require('../packets_math_pathway_bank.js');
  const progress = require('../packets-my-progress.js');
  const group = (step, codes) => WeekPlanner.parseIncomingWeekHash('#domain=math&step=' + step + '&learners=' + codes).groups[0];

  it('keeps the specific model, learner station and parallel check aligned with the math bank', () => {
    for (const m of bank.MILESTONES) {
      expect(progress.MATH_STEP_META[m.step].studioHref).toBe(m.studioHref);
      if (m.step < 14) continue;
      const g = group(m.step, 'Lynx,Fern');
      const actions = g.days.map(token => WeekPlanner.resolveCellAction(token, g.learners));
      expect(actions[0].href).toBe(m.studioHref + '&learners=Lynx%2CFern');
      expect(actions[1].href).toContain('step=' + m.step + '&zen=1&kiosk=Lynx:' + m.step + ',Fern:' + m.step);
      expect(actions[3]).toEqual(actions[1]);
      expect(actions[2].href).toContain('&mode=practice&form=A');
      expect(actions[4].href).toBe(actions[2].href.replace('mode=practice&form=A', 'mode=check&form=B'));
      expect(g.days.map(token => WeekPlanner.slotCueForToken(token).cue)).toEqual(Array(5).fill('math'));
      g.days.forEach((token, i) => expect(LessonBlock.resolveStudioHref(token, g.learners).href).toBe(actions[i].href));
      const link = triage.recommendFromActivity('hs_rti_problem', { step: m.step, learners: g.learners });
      const init = triage.parseTriageHash(link.href.split('#')[1]);
      const rec = triage.recommendPathway(init.areaId, init.signalId, 'week-5day', init);
      expect(rec.weekDays).toEqual(g.days);
      expect(rec.firstStudio.href).toBe(actions[0].href);
    }
  });

  it('keeps two groups separate when launching a timed block and omits literacy or rest days from math prompts', () => {
    const groups = [group(20, 'Oak,Reed'), group(19, 'Ash')];
    const block = WeekPlanner.buildDayBlockHref({ groups }, 0);
    const incoming = LessonBlock.parseIncomingBlockHash(block.href.split('#')[1]);
    expect(LessonBlock.findUnknownStudioKeys(incoming.steps)).toEqual([]);
    const dom = new JSDOM(read('packets-lesson-block.html'), { url: 'https://example.test/' + block.href });
    const doc = dom.window.document;
    try {
      LessonBlock.mount(doc, dom.window);
      doc.getElementById('lb-start').click();
      const active = doc.getElementById('lb-open-studio');
      expect(active.getAttribute('href')).toBe(bank.getMilestone(20).studioHref + '&learners=Oak%2CReed');
      doc.getElementById('lb-complete-step').click();
      expect(active.getAttribute('href')).toBe(bank.getMilestone(19).studioHref + '&learners=Ash');
    } finally { dom.window.close(); }
    const mixed = { label: '<Oak>', days: ['grammar', '-', 'data', 'reading_pathway:15', 'off'] };
    const rotation = WeekPlanner.buildFiveDayMathRotation([mixed, { days: ['grammar'] }]);
    expect(rotation.groups).toHaveLength(1);
    expect(rotation.groups[0].days.filter(day => day.href).map(day => day.day)).toEqual(['Wed']);
    expect(rotation.html).toContain('&lt;Oak&gt;');
    expect(rotation.html).not.toContain('<Oak>');
    expect(WeekPlanner.resolveCellAction('reading_pathway:15', ['Oak']).href).toContain('packets-pathway.html#step=15');
    for (const token of ['math_pathway:21', 'reading_pathway:17', 'math_model:10', 'math_check:20&step=1', 'math_practice:bad']) {
      expect(WeekPlanner.resolveCellAction(token, [])).toBeNull();
    }
  });

  it('counts scored attempts, supports and read-aloud consistently through Step 20', () => {
    const attemptHistory = [
      { step: 18, itemId: 'a', correct: true, supports: ['hint_1'] },
      { step: 19, itemId: 'b', correct: true, supports: ['listen_requested'] },
      { step: 20, itemId: 'c', correct: true, firstTry: true, supports: ['plot_target'] },
      { step: 20, itemId: 'skip', attempted: false, correct: false },
      { step: 20, itemId: 'practice', scored: false, correct: true }
    ].map(item => ({ ...item, activity: 'hs_rti_problem' }));
    const session = progress.parseMathPathwayFile(JSON.stringify({
      kind: 'alloflow-math-pathway-backpack', currentStep: 20, learnerCode: 'Cedar15', attemptHistory
    }), 'math-backpack.json');
    expect(progress.summarizeSessions([session]).guidedMathPathway).toMatchObject({
      items: 3, firstTry: 1, correct: 3, firstTryPct: 33, highestStep: 20, latestStep: 20, totalSteps: 20
    });
  });
});
