// Wave 41 — 2026-12-13:
// 1. Small-Group Lesson Block Runner (packets_lesson_block.js): preserve Unicode student code names (JoséFox, أحمد, 小明)
//    across manual input & roster import, guard B/T/Escape against repeat/IME/modifiers, and stop Space/Enter from hijacking focused buttons/links.
// 2. Weekly Small-Group Rotation Planner (packets_week_planner.js): preserve Unicode student code names in parseWeekRows & extractCodeNamesFromRoster,
//    and guard Board Mode B/Escape shortcuts against repeat/IME/modifiers/contentEditable.
// 3. Class Returns & Personal Retry Lists (packets_class_returns_ui.js & packets_class_personal.js):
//    NFC-safe Latin accent & Arabic harakat/alef folding + IME/repeat-guarded Escape clear on #return-find and #personal-find.
// 4. 4-copy SHA-256 mirror parity for all 4 Wave 41 deliverables.
import { afterEach, describe, expect, it } from 'vitest';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { TextDecoder, TextEncoder } from 'node:util';
import vm from 'node:vm';
import { JSDOM } from 'jsdom';
import { presentCopies } from './helpers/build_mirrors.js';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const read = (rel) => readFileSync(resolve(ROOT, rel), 'utf8');
const sha256 = (rel) => createHash('sha256').update(readFileSync(resolve(ROOT, rel))).digest('hex');

const lessonBlock = require('../packets_lesson_block.js');
const weekPlanner = require('../packets_week_planner.js');

const opened = [];
afterEach(() => {
  while (opened.length) {
    try { opened.pop().close(); } catch (_) {}
  }
});

describe('Wave 41 — Lesson Block & Week Planner Unicode code names & board keys + Class Returns/Personal multilingual search', () => {
  it('1. Lesson Block Runner preserves Unicode code names and prevents Space/Enter from hijacking focused buttons or repeat/Ctrl shortcuts', () => {
    const plan = lessonBlock.buildPlanObject({
      title: 'Bilingual Group',
      learners: 'JoséFox, أحمد, 小明',
      words: 'marsh, glide',
      steps: lessonBlock.PRESETS[0].steps,
    });
    expect(plan.learners).toEqual(['JoséFox', 'أحمد', '小明']);

    const imported = lessonBlock.extractCodeNamesFromRoster(JSON.stringify({
      students: [{ code: 'JoséFox' }, { code: 'أحمد' }, { code: '小明' }],
    }));
    expect(imported.ok).toBe(true);
    expect(imported.codes).toEqual(['JoséFox', 'أحمد', '小明']);

    const dom = new JSDOM(read('packets-lesson-block.html'), {
      url: 'https://packets.test/packets-lesson-block.html',
      runScripts: 'outside-only',
      pretendToBeVisual: true,
    });
    opened.push(dom.window);
    const w = dom.window, d = w.document;
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    const ctx = dom.getInternalVMContext();
    for (const s of ['packets-page.js', 'packets_handoff.js', 'packets_lesson_block.js']) {
      vm.runInContext(read(s), ctx, { filename: s });
    }

    d.getElementById('lb-learners').value = 'JoséFox, أحمد, 小明';
    d.getElementById('lb-start').click();
    expect(d.getElementById('lb-live').hidden).toBe(false);
    expect(d.getElementById('lb-progress-badge').textContent).toBe('Step 1 of 4');

    // Space & Enter while focus is on #lb-board-toggle must NOT be prevented or advance Step 1!
    const boardBtn = d.getElementById('lb-board-toggle');
    boardBtn.focus();
    const spOnBoard = new w.KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true });
    boardBtn.dispatchEvent(spOnBoard);
    expect(spOnBoard.defaultPrevented).toBe(false);
    expect(d.getElementById('lb-progress-badge').textContent).toBe('Step 1 of 4');

    const entOnBoard = new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
    boardBtn.dispatchEvent(entOnBoard);
    expect(entOnBoard.defaultPrevented).toBe(false);
    expect(d.getElementById('lb-progress-badge').textContent).toBe('Step 1 of 4');

    // Ctrl+B and repeat B must NOT toggle board mode; genuine B toggles on and genuine Escape exits
    d.body.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'b', ctrlKey: true, bubbles: true, cancelable: true }));
    d.body.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'b', repeat: true, bubbles: true, cancelable: true }));
    expect(d.body.classList.contains('lb-board-mode')).toBe(false);

    d.body.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'b', bubbles: true, cancelable: true }));
    expect(d.body.classList.contains('lb-board-mode')).toBe(true);

    d.body.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', repeat: true, bubbles: true, cancelable: true }));
    expect(d.body.classList.contains('lb-board-mode')).toBe(true);

    d.body.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    expect(d.body.classList.contains('lb-board-mode')).toBe(false);

    // Space on body (or #lb-complete-step) advances Step 1 -> Step 2, carrying Unicode learners in #learners=
    d.body.dispatchEvent(new w.KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true }));
    expect(d.getElementById('lb-progress-badge').textContent).toBe('Step 2 of 4');
    expect(decodeURIComponent(d.getElementById('lb-open-studio').getAttribute('href'))).toContain('learners=JoséFox,أحمد,小明');
  });

  it('2. Weekly Rotation Planner preserves Unicode code names and guards Board Mode shortcuts against Ctrl/repeat/IME', () => {
    const groups = weekPlanner.parseWeekRows('Group A | 9:00–9:20 | JoséFox, أحمد, 小明 | marsh, glide | spelling | fluency | vocab | sentence | orf');
    expect(groups).toHaveLength(1);
    expect(groups[0].learners).toEqual(['JoséFox', 'أحمد', '小明']);

    const extracted = weekPlanner.extractCodeNamesFromRoster(JSON.stringify({
      students: [{ code: 'JoséFox' }, { code: 'أحمد' }, { code: '小明' }],
    }));
    expect(extracted.ok).toBe(true);
    expect(extracted.codes).toEqual(['JoséFox', 'أحمد', '小明']);

    const action = weekPlanner.resolveCellAction('spelling', groups[0].learners, groups[0].words);
    expect(decodeURIComponent(action.href)).toContain('learners=JoséFox,أحمد,小明');

    const dom = new JSDOM(read('packets-week-planner.html'), {
      url: 'https://packets.test/packets-week-planner.html',
      runScripts: 'outside-only',
      pretendToBeVisual: true,
    });
    opened.push(dom.window);
    const w = dom.window, d = w.document;
    const ctx = dom.getInternalVMContext();
    for (const s of ['packets-page.js', 'packets_week_planner.js']) {
      vm.runInContext(read(s), ctx, { filename: s });
    }

    d.body.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'b', ctrlKey: true, bubbles: true, cancelable: true }));
    d.body.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'b', repeat: true, bubbles: true, cancelable: true }));
    d.body.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'b', isComposing: true, bubbles: true, cancelable: true }));
    expect(d.body.classList.contains('wk-board-mode')).toBe(false);

    d.body.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'b', bubbles: true, cancelable: true }));
    expect(d.body.classList.contains('wk-board-mode')).toBe(true);

    d.body.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', repeat: true, bubbles: true, cancelable: true }));
    expect(d.body.classList.contains('wk-board-mode')).toBe(true);

    d.body.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    expect(d.body.classList.contains('wk-board-mode')).toBe(false);
  });

  it('3. Class Returns (#return-find) and Personal Retry Lists (#personal-find) fold Latin accents & Arabic harakat/alef and clear on genuine Escape', () => {
    const dom = new JSDOM(read('packets-class.html'), {
      url: 'https://packets.test/packets-class.html',
      runScripts: 'outside-only',
      pretendToBeVisual: true,
    });
    opened.push(dom.window);
    const w = dom.window, d = w.document;

    for (const rel of [
      'packets_class.js',
      'packets_class_levels.js',
      'packets_class_returns.js',
      'packets_class_scan.js',
      'packets_class_returns_ui.js',
      'packets_class_build.js',
      'packets_class_personal.js',
    ]) {
      w.eval(read(rel));
    }

    const $ = (id) => d.getElementById(id);
    const add = (p, tag, text = '', clsName = '') => {
      const n = d.createElement(tag);
      if (text) n.textContent = text;
      if (clsName) n.className = clsName;
      p.appendChild(n);
      return n;
    };
    const button = (p, text, fn) => { const b = add(p, 'button', text); b.type = 'button'; b.onclick = fn; return b; };
    const detail = (p, title) => { const det = add(p, 'details'); add(det, 'summary', title); return det; };
    const many = (n, one, pl = one + 's') => n + ' ' + (n === 1 ? one : pl);
    const show = (id, on) => { const el = $(id); if (el) el.hidden = !on; };
    const say = (id, text) => { const el = $(id); if (el) el.textContent = text; };

    // 3a. Class Returns UI (#return-find)
    const retUi = w.AlloPacketClassReturnsUI.mount({
      $, add, button, detail, many, show, say,
      followup: () => {}, closeLink: () => {},
    });
    const codes = ['JoséFox', 'أَحْمَد', 'BlueOwl', 'RedPanda', 'GoldFinch', 'GreenFrog', 'MintBear', 'SunHawk', 'SkyJay'];
    const rows = codes.map((code, i) => ({ id: 'r' + i, assignment: 'a1', code, focus: 'blending', difficulty: 'medium', total: 4 }));
    retUi.update({ rows, received: new Map(), links: new Map(), closed: new Set(), combined: false, assignments: 1, offline: true, live: false });

    const rFind = $('return-find');
    rFind.value = 'jose';
    rFind.oninput();
    const visibleReturns = () => Array.from($('returns').children).filter((el) => !el.hidden).map((el) => el.textContent);
    expect(visibleReturns()).toHaveLength(1);
    expect(visibleReturns()[0]).toContain('JoséFox');

    rFind.value = 'احمد';
    rFind.oninput();
    expect(visibleReturns()).toHaveLength(1);
    expect(visibleReturns()[0]).toContain('أَحْمَد');

    // Repeat & IME Escape preserve #return-find; genuine Escape clears it
    rFind.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', repeat: true, bubbles: true, cancelable: true }));
    rFind.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', isComposing: true, bubbles: true, cancelable: true }));
    expect(rFind.value).toBe('احمد');

    const rEsc = new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    rFind.dispatchEvent(rEsc);
    expect(rEsc.defaultPrevented).toBe(true);
    expect(rFind.value).toBe('');
    expect(visibleReturns().length).toBeGreaterThan(1);

    // 3b. Personal Retry Lists (#personal-find)
    const personal = w.AlloPacketClassPersonal.create({ $, add, button, many, say, show, changed: () => {} });
    const cls = w.AlloPacketClass.roster({
      kind: w.AlloPacketClass.kind,
      version: 1,
      defaults: { focus: 'blending', difficulty: 'medium', count: 8 },
      students: codes.map((code) => ({ code })),
    });
    personal.start(
      codes.map((code) => ({ code, focus: 'blending', items: ['cat', 'dog', 'sun', 'map'], choices: [] })),
      { mixed: false }
    );
    personal.refresh(codes.map((code) => ({ code, included: true, profile: { focus: 'blending', difficulty: 'medium', count: 8 } })));
    const pFind = $('personal-find');
    const visiblePersonal = () => Array.from($('personal-rows').children).filter((el) => !el.hidden).map((el) => el.textContent);

    pFind.value = 'jose';
    pFind.oninput();
    expect(visiblePersonal()).toHaveLength(1);
    expect(visiblePersonal()[0]).toContain('JoséFox');

    pFind.value = 'احمد';
    pFind.oninput();
    expect(visiblePersonal()).toHaveLength(1);
    expect(visiblePersonal()[0]).toContain('أَحْمَد');

    pFind.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', repeat: true, bubbles: true, cancelable: true }));
    pFind.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', isComposing: true, bubbles: true, cancelable: true }));
    expect(pFind.value).toBe('احمد');

    const pEsc = new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    pFind.dispatchEvent(pEsc);
    expect(pEsc.defaultPrevented).toBe(true);
    expect(pFind.value).toBe('');
    expect(visiblePersonal().length).toBeGreaterThan(1);
  });

  it('4. maintains 4-copy SHA-256 mirror parity for all Wave 41 deliverables', () => {
    const files = [
      'packets_lesson_block.js',
      'packets_week_planner.js',
      'packets_class_returns_ui.js',
      'packets_class_personal.js',
    ];
    const mirrors = presentCopies(['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build']);
    for (const rel of files) {
      const rootHash = sha256(rel);
      for (const dir of mirrors) {
        const dest = `${dir}/${rel}`;
        expect(existsSync(resolve(ROOT, dest)), `missing ${dest}`).toBe(true);
        expect(sha256(dest), `mismatch ${dest}`).toBe(rootHash);
      }
    }
  });
});
