// 2026-12-18: Visual row editors (Lesson Block & Week Planner), WCAG 2.1.4 single-key shortcut toggles,
// and "All tools" <details class="top-menu"> parity across all 17 teacher/DI pages.
import { afterEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { TextDecoder, TextEncoder } from 'node:util';
import vm from 'node:vm';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const LessonBlock = require('../packets_lesson_block.js');
const WeekPlanner = require('../packets_week_planner.js');
const read = (file) => readFileSync(file, 'utf8');
const opened = [];

afterEach(() => {
  while (opened.length) {
    try { opened.pop().close(); } catch (_) {}
  }
});

const CHROME_PAGES = [
  'packets-area-model-teach.html',
  'packets-balance-teach.html',
  'packets-chain-teach.html',
  'packets-fluency-teach.html',
  'packets-fraction-teach.html',
  'packets-math-teach.html',
  'packets-morphology-teach.html',
  'packets-number-line-teach.html',
  'packets-place-value-teach.html',
  'packets-sentence-teach.html',
  'packets-spelling-teach.html',
  'packets-time-teach.html',
  'packets-vocab-teach.html',
  'packets-word-problem-teach.html',
  'packets-lesson-block.html',
  'packets-week-planner.html',
  'packets-math-studio.html',
];

describe('Lesson Block visual step editor & WCAG 2.1.4 shortcut toggle', () => {
  it('syncs bidirectionally between #lb-steps-editor and #lb-steps, reorders, adds/removes (max 12), and accepts 60 min', () => {
    const html = read('packets-lesson-block.html');
    const dom = new JSDOM(html, { url: 'https://packets.test/packets-lesson-block.html', runScripts: 'outside-only' });
    const w = dom.window;
    const d = w.document;
    opened.push(w);
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    LessonBlock.mount(d, w);

    const pipeFold = d.getElementById('lb-steps-pipe-fold');
    expect(pipeFold).toBeTruthy();
    expect(pipeFold.open).toBe(false);
    expect(pipeFold.contains(d.getElementById('lb-steps'))).toBe(true);

    const initialCount = LessonBlock.parseStepLines(d.getElementById('lb-steps').value).length;
    expect(d.querySelectorAll('.lb-step-edit-row')).toHaveLength(initialCount);

    // Edit step 0 minutes, title, studio, note
    const min0 = d.querySelector('.lb-step-edit-row[data-lb-step-idx="0"] [data-lb-field="minutes"]');
    min0.value = '60';
    min0.dispatchEvent(new w.Event('input', { bubbles: true }));
    const title0 = d.querySelector('.lb-step-edit-row[data-lb-step-idx="0"] [data-lb-field="title"]');
    title0.value = 'Extended Warmup | Part A';
    title0.dispatchEvent(new w.Event('input', { bubbles: true }));
    const studio0 = d.querySelector('.lb-step-edit-row[data-lb-step-idx="0"] [data-lb-field="studio"]');
    studio0.value = 'chain';
    studio0.dispatchEvent(new w.Event('change', { bubbles: true }));
    const note0 = d.querySelector('.lb-step-edit-row[data-lb-step-idx="0"] [data-lb-field="note"]');
    note0.value = 'Focus on ch/sh';
    note0.dispatchEvent(new w.Event('input', { bubbles: true }));

    let steps = LessonBlock.parseStepLines(d.getElementById('lb-steps').value);
    expect(steps[0]).toMatchObject({ minutes: 60, title: 'Extended Warmup - Part A', studio: 'chain', note: 'Focus on ch/sh' });
    expect(d.getElementById('lb-preset').value).toBe('__custom__');

    // Reorder step 0 down
    d.querySelector('.lb-step-edit-row[data-lb-step-idx="0"] button[aria-label="Move step 1 down"]').click();
    steps = LessonBlock.parseStepLines(d.getElementById('lb-steps').value);
    expect(steps[1].title).toBe('Extended Warmup - Part A');

    // Add step & cap at 12
    for (let i = steps.length; i < 13; i++) d.getElementById('lb-add-step').click();
    expect(d.querySelectorAll('.lb-step-edit-row')).toHaveLength(12);
    expect(d.getElementById('lb-setup-status').textContent).toContain('up to 12 steps');

    // Remove step 12
    d.querySelector('.lb-step-edit-row[data-lb-step-idx="11"] button[aria-label="Remove step 12"]').click();
    expect(d.querySelectorAll('.lb-step-edit-row')).toHaveLength(11);

    // Direct pipe edit re-renders visual rows
    const ta = d.getElementById('lb-steps');
    ta.value = '4 | Quick Chain | chain | cat to hat\n6 | Math Check | math_check | facts';
    ta.dispatchEvent(new w.Event('input', { bubbles: true }));
    expect(d.querySelectorAll('.lb-step-edit-row')).toHaveLength(2);
    expect(d.querySelector('.lb-step-edit-row[data-lb-step-idx="1"] [data-lb-field="studio"]').value).toBe('math_check');
  });

  it('suppresses bare B, T, and Space shortcuts when #lb-disable-shortcuts is checked while keeping Escape active', () => {
    const html = read('packets-lesson-block.html');
    const dom = new JSDOM(html, { url: 'https://packets.test/packets-lesson-block.html', runScripts: 'outside-only' });
    const w = dom.window;
    const d = w.document;
    opened.push(w);
    LessonBlock.mount(d, w);

    d.getElementById('lb-start').click();
    const disable = d.getElementById('lb-disable-shortcuts');
    expect(disable.checked).toBe(false);

    // With toggle off, bare b toggles board mode
    d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'b', bubbles: true }));
    expect(d.body.classList.contains('lb-board-mode')).toBe(true);

    // With toggle on, Escape still exits board mode and returns focus
    disable.checked = true;
    d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(d.body.classList.contains('lb-board-mode')).toBe(false);
    expect(d.activeElement?.id).toBe('lb-board-toggle');

    // Bare b, t, Space do nothing when disabled
    const badgeBefore = d.getElementById('lb-progress-badge').textContent;
    const timerBefore = d.getElementById('lb-timer-toggle').textContent;
    d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'b', bubbles: true }));
    d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 't', bubbles: true }));
    d.dispatchEvent(new w.KeyboardEvent('keydown', { key: ' ', bubbles: true }));
    expect(d.body.classList.contains('lb-board-mode')).toBe(false);
    expect(d.getElementById('lb-timer-toggle').textContent).toBe(timerBefore);
    expect(d.getElementById('lb-progress-badge').textContent).toBe(badgeBefore);
  });
});

describe('Week Planner visual group editor & WCAG 2.1.4 shortcut toggle', () => {
  it('syncs bidirectionally between #wk-rows-editor and #wk-rows, reorders, adds/removes (max 6), and respects #wk-disable-shortcuts', () => {
    const html = read('packets-week-planner.html');
    const dom = new JSDOM(html, { url: 'https://packets.test/packets-week-planner.html', runScripts: 'outside-only' });
    const w = dom.window;
    const d = w.document;
    opened.push(w);
    WeekPlanner.mount(d, w);

    const pipeFold = d.getElementById('wk-rows-pipe-fold');
    expect(pipeFold).toBeTruthy();
    expect(pipeFold.open).toBe(false);
    expect(pipeFold.contains(d.getElementById('wk-rows'))).toBe(true);
    expect(d.getElementById('wk-add-fold')).toBeTruthy();

    const startCount = WeekPlanner.parseWeekRows(d.getElementById('wk-rows').value).length;
    expect(d.querySelectorAll('.wk-group-edit-card')).toHaveLength(startCount);

    // Edit group 0 label, codes, words, and Mon dropdown
    const lbl0 = d.querySelector('.wk-group-edit-card[data-wk-group-idx="0"] [data-wk-field="label"]');
    lbl0.value = 'Group Z · Decoding';
    lbl0.dispatchEvent(new w.Event('input', { bubbles: true }));
    const codes0 = d.querySelector('.wk-group-edit-card[data-wk-group-idx="0"] [data-wk-field="codes"]');
    codes0.value = 'Fox1, Owl2';
    codes0.dispatchEvent(new w.Event('input', { bubbles: true }));
    const mon0 = d.querySelector('.wk-group-edit-card[data-wk-group-idx="0"] [data-wk-field="d0"]');
    mon0.value = 'morphology';
    mon0.dispatchEvent(new w.Event('change', { bubbles: true }));

    let groups = WeekPlanner.parseWeekRows(d.getElementById('wk-rows').value);
    expect(groups[0].label).toBe('Group Z · Decoding');
    expect(groups[0].learners).toEqual(['Fox1', 'Owl2']);
    expect(groups[0].days[0]).toBe('morphology');
    expect(d.querySelector('.wk-table tbody tr td strong').textContent).toBe('Group Z · Decoding');

    // Reorder group 0 down
    d.querySelector('.wk-group-edit-card[data-wk-group-idx="0"] button[aria-label="Move group 1 down"]').click();
    groups = WeekPlanner.parseWeekRows(d.getElementById('wk-rows').value);
    expect(groups[1].label).toBe('Group Z · Decoding');

    // Cap at 6 groups
    for (let i = groups.length; i < 7; i++) d.getElementById('wk-add-empty-group').click();
    expect(d.querySelectorAll('.wk-group-edit-card')).toHaveLength(6);
    expect(d.getElementById('wk-status').textContent).toContain('maximum 6 small groups');

    // Remove group 6
    d.querySelector('.wk-group-edit-card[data-wk-group-idx="5"] button[aria-label="Remove group 6"]').click();
    expect(d.querySelectorAll('.wk-group-edit-card')).toHaveLength(5);

    // Direct pipe edit re-renders visual cards
    const ta = d.getElementById('wk-rows');
    ta.value = 'Team A | 9:00 | Jay1 | ship | chain | spelling | fluency | - | orf';
    ta.dispatchEvent(new w.Event('input', { bubbles: true }));
    expect(d.querySelectorAll('.wk-group-edit-card')).toHaveLength(1);
    expect(d.querySelector('.wk-group-edit-card[data-wk-group-idx="0"] [data-wk-field="d4"]').value).toBe('orf');

    // WCAG 2.1.4 toggle for bare B key
    const disable = d.getElementById('wk-disable-shortcuts');
    d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'b', bubbles: true }));
    expect(d.body.classList.contains('wk-board-mode')).toBe(true);
    disable.checked = true;
    d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(d.body.classList.contains('wk-board-mode')).toBe(false);
    expect(d.activeElement?.id).toBe('wk-board-toggle');
    d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'b', bubbles: true }));
    expect(d.body.classList.contains('wk-board-mode')).toBe(false);
  });
});

describe('"All tools" menu parity across all 17 teacher/DI pages', () => {
  it('renders static <details class="top-menu"> and hydrates all canonical links with aria-current="page"', () => {
    const pageJs = read('packets-page.js');
    for (const file of CHROME_PAGES) {
      const html = read(file);
      expect(html, file + ' no inline style').not.toMatch(/\sstyle=/i);
      expect(html, file + ' no inline handler').not.toMatch(/\son[a-z]+=/i);

      const dom = new JSDOM(html, { url: 'https://packets.test/' + file, runScripts: 'outside-only' });
      const w = dom.window;
      const d = w.document;
      opened.push(w);
      expect(d.querySelector('header.top .top-row details.top-menu > summary')?.textContent, file).toBe('All tools');
      expect(d.querySelectorAll('details.top-menu nav a').length, file + ' fallback links').toBeGreaterThanOrEqual(15);

      vm.runInContext(pageJs, dom.getInternalVMContext(), { filename: 'packets-page.js' });
      const hydrated = d.querySelectorAll('details.top-menu nav a');
      expect(hydrated, file + ' hydrated tools').toHaveLength(50);
      expect(new Set([...hydrated].map(a => a.getAttribute('href'))).size, file + ' distinct tools').toBe(50);
      const current = d.querySelector('details.top-menu nav a[aria-current="page"]');
      expect(current?.getAttribute('href'), file + ' aria-current').toBe(file);
    }

    // Verify packets-math-studio.html asset count claim remains exact
    const msDoc = new JSDOM(read('packets-math-studio.html')).window.document;
    const total = 1 + msDoc.querySelectorAll('script[src]').length + msDoc.querySelectorAll('link[rel="stylesheet"]').length + msDoc.querySelectorAll('link[rel="icon"]').length;
    expect(total).toBe(5);
  });
});
