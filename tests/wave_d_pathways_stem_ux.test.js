import { afterEach, describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { webcrypto } from 'node:crypto';
import { Blob } from 'node:buffer';
import { TextDecoder, TextEncoder } from 'node:util';
import { JSDOM } from 'jsdom';

const ROOT = path.resolve(__dirname, '..');
const read = (rel) => readFileSync(path.join(ROOT, rel), 'utf8');

const openWindows = [];
afterEach(() => {
  while (openWindows.length) {
    try { openWindows.pop().close(); } catch (_) {}
  }
});

const UNSAFE_SINK_RE = /\b(innerHTML|outerHTML|insertAdjacentHTML|document\.write|eval\s*\(|new\s+Function)/;

function checkStrictCspAndNoInline(html, expected) {
  const dom = new JSDOM(html);
  const doc = dom.window.document;
  try {
    expect(doc.querySelectorAll('script:not([src])')).toHaveLength(0);
    expect(doc.querySelectorAll('style')).toHaveLength(0);
    expect(doc.querySelectorAll('[style], [onclick], [onchange], [oninput]')).toHaveLength(0);
    const scripts = doc.querySelectorAll('script[src]');
    const styles = doc.querySelectorAll('link[rel="stylesheet"]');
    const icons = doc.querySelectorAll('link[rel="icon"]');
    expect(scripts).toHaveLength(expected.scripts);
    expect(styles).toHaveLength(expected.styles);
    expect(1 + icons.length + styles.length + scripts.length).toBe(expected.totalFiles);
    expect(doc.getElementById('file-count')?.textContent?.trim()).toBe(expected.fileCountWord);
  } finally {
    dom.window.close();
  }
}

describe('Wave D — Calm Student Practice View & Collapsible Teacher RTI Drawers', () => {
  it('packets-pathway: defaults to Student Practice mode, hides teacher-only controls via CSS-only class, and toggles Teacher RTI & Mini-Lessons cleanly', () => {
    const html = read('packets-pathway.html');
    const css = read('packets-pathway.css');
    const js = read('packets-pathway.js');

    checkStrictCspAndNoInline(html, { scripts: 28, styles: 3, totalFiles: 33, fileCountWord: 'thirty-three' });
    expect(js).not.toMatch(UNSAFE_SINK_RE);
    expect(css).toMatch(/#main\[data-pw-mode="student"\]\s+\.pw-teacher-only\s*\{\s*display:\s*none;/);

    const dom = new JSDOM(html, {
      url: 'https://packets.test/packets-pathway.html#step=14',
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      beforeParse(w) {
        w.HTMLElement.prototype.scrollIntoView = () => {};
      },
    });
    openWindows.push(dom.window);
    const w = dom.window;
    const doc = w.document;
    for (const sc of doc.querySelectorAll('script[src]')) {
      w.eval(read(sc.getAttribute('src')));
    }
    doc.dispatchEvent(new w.Event('DOMContentLoaded'));

    const main = doc.getElementById('main');
    const modeSwitch = doc.getElementById('pw-mode-switch');
    const stuBtn = doc.getElementById('pw-mode-student');
    const tchBtn = doc.getElementById('pw-mode-teacher');
    expect(modeSwitch).toBeTruthy();
    expect(main.getAttribute('data-pw-mode')).toBe('student');
    expect(stuBtn.getAttribute('aria-pressed')).toBe('true');
    expect(tchBtn.getAttribute('aria-pressed')).toBe('false');

    // Calm Student Practice stage remains visible (not teacher-only)
    expect(doc.getElementById('pw-stage-section').classList.contains('pw-teacher-only')).toBe(false);

    // Teacher-only sections stay intact in DOM but carry .pw-teacher-only
    for (const tid of [
      'pw-teacher-drawer-banner',
      'pw-start-section',
      'pw-hilo-drawer',
      'pw-minilessons-drawer',
      'pw-map-section',
      'pw-strands-section',
      'pw-teacher-tools',
    ]) {
      const node = doc.getElementById(tid);
      expect(node, `#${tid} exists`).toBeTruthy();
      expect(node.classList.contains('pw-teacher-only'), `#${tid} has .pw-teacher-only`).toBe(true);
    }

    // Key Teacher RTI controls remain intact in DOM for existing tests
    expect(doc.getElementById('pw-open-minilessons')).toBeTruthy();
    expect(doc.getElementById('pw-download-skill-packet')).toBeTruthy();
    expect(doc.getElementById('pw-export-csv')).toBeTruthy();
    expect(doc.getElementById('pw-jump-step')).toBeTruthy();

    // Switch to Teacher RTI & Mini-Lessons mode
    tchBtn.click();
    expect(main.getAttribute('data-pw-mode')).toBe('teacher');
    expect(stuBtn.getAttribute('aria-pressed')).toBe('false');
    expect(tchBtn.getAttribute('aria-pressed')).toBe('true');

    // Return to Student Practice via drawer banner button
    doc.getElementById('pw-return-student').click();
    expect(main.getAttribute('data-pw-mode')).toBe('student');
    expect(stuBtn.getAttribute('aria-pressed')).toBe('true');
    expect(tchBtn.getAttribute('aria-pressed')).toBe('false');
  });

  it('packets-math-pathway: defaults to Student Practice mode with SVG plotter & 3-stage hint drawer front-and-center while tucking Teacher RTI & Exports', async () => {
    const html = read('packets-math-pathway.html');
    const css = read('packets-math-pathway.css');
    const js = read('packets-math-pathway.js');

    checkStrictCspAndNoInline(html, { scripts: 13, styles: 4, totalFiles: 19, fileCountWord: 'nineteen' });
    expect(js.replace(/\/\/[^\n]*/g, '')).not.toMatch(UNSAFE_SINK_RE);
    expect(css).toMatch(/#main\[data-mpw-mode="student"\]\s+\.mpw-teacher-only\s*\{\s*display:\s*none;/);

    const dom = new JSDOM(html, {
      url: 'https://packets.test/packets-math-pathway.html#hs=1&domain=hs_slope_linear_graphing',
      runScripts: 'outside-only',
      pretendToBeVisual: true,
    });
    openWindows.push(dom.window);
    const w = dom.window;
    Object.assign(w, { Blob, TextDecoder, TextEncoder, scrollTo() {}, print() {} });
    Object.defineProperty(w, 'crypto', { value: webcrypto });
    w.matchMedia = () => ({ matches: false, addEventListener() {}, addListener() {} });
    w.fetch = async () => { throw new Error('Network disabled'); };
    const doc = w.document;
    for (const sc of doc.querySelectorAll('script[src]')) {
      w.eval(read(sc.getAttribute('src').split('?')[0]));
    }
    await new Promise((r) => setTimeout(r, 0));

    const main = doc.getElementById('main');
    const modeSwitch = doc.getElementById('mpw-mode-switch');
    const stuBtn = doc.getElementById('mpw-mode-student');
    const tchBtn = doc.getElementById('mpw-mode-teacher');
    expect(modeSwitch).toBeTruthy();
    expect(main.getAttribute('data-mpw-mode')).toBe('student');
    expect(stuBtn.getAttribute('aria-pressed')).toBe('true');
    expect(tchBtn.getAttribute('aria-pressed')).toBe('false');

    // Active problem, interactive SVG plotter, 3-stage progressive hint drawer, and Check control stay front-and-center
    const stage = doc.getElementById('mpw-stage-section');
    expect(stage.classList.contains('mpw-teacher-only')).toBe(false);
    expect(stage.querySelector('[data-mpw-plotter-svg="coordinate"]')).toBeTruthy();
    expect(stage.querySelector('#mpw-hs-hint-drawer')).toBeTruthy();
    expect(stage.querySelector('#mpw-hs-check-btn')).toBeTruthy();

    // Teacher placement, prerequisite DAG inspector, 24-col CSV exports, and printable sheets carry .mpw-teacher-only
    for (const tid of [
      'mpw-teacher-drawer-banner',
      'mpw-start-section',
      'mpw-hs-rti-panel',
      'mpw-map-section',
      'mpw-strands-section',
      'mpw-teacher-tools',
    ]) {
      const node = doc.getElementById(tid);
      expect(node, `#${tid} exists`).toBeTruthy();
      expect(node.classList.contains('mpw-teacher-only'), `#${tid} has .mpw-teacher-only`).toBe(true);
    }

    // Switch to Teacher RTI & Exports and back
    tchBtn.click();
    expect(main.getAttribute('data-mpw-mode')).toBe('teacher');
    expect(stuBtn.getAttribute('aria-pressed')).toBe('false');
    expect(tchBtn.getAttribute('aria-pressed')).toBe('true');

    doc.getElementById('mpw-return-student').click();
    expect(main.getAttribute('data-mpw-mode')).toBe('student');
    expect(stuBtn.getAttribute('aria-pressed')).toBe('true');
    expect(tchBtn.getAttribute('aria-pressed')).toBe('false');
  });

  it('packets-stem-lab: lands directly on Grade Band + Subject Filter Bar and 56 Exploration Sheets + 6 Maine Cases with collapsible Teacher Keys drawer', async () => {
    const html = read('packets-stem-lab.html');
    const js = read('packets-stem-lab.js');

    checkStrictCspAndNoInline(html, { scripts: 12, styles: 3, totalFiles: 17, fileCountWord: 'seventeen' });
    expect(js).not.toMatch(UNSAFE_SINK_RE);

    const dom = new JSDOM(html, {
      url: 'https://packets.test/packets-stem-lab.html',
      runScripts: 'outside-only',
    });
    openWindows.push(dom.window);
    const w = dom.window;
    const doc = w.document;
    for (const s of [
      'packets_studio_helpers.js',
      'packets_teacher_drafts.js',
      'word_sounds_take_home_loader.js',
      'packet_stem_lab_builder.js',
      'packets_stem_exploration_sheets.js',
      'packets_station_bilingual.js',
      'packets_verify_core.js',
      'packets-stem-lab.js',
    ]) {
      vm.runInContext(read(s), dom.getInternalVMContext(), { filename: s });
    }
    doc.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));

    // Library fold is open at the top of Step 1 with filter bar and cards immediately visible
    const libraryFold = doc.getElementById('ngss-exploration-fold');
    const teacherDrawer = doc.getElementById('stem-teacher-drawer');
    expect(libraryFold).toBeTruthy();
    expect(libraryFold.open).toBe(true);
    expect(doc.getElementById('stem-filter-bar')).toBeTruthy();
    // 2026-12-28 (Wave 25): 60 sheets (56 original + 4 flagship Main-STEAM-aligned NGSS/ISTE sheets).
    expect(doc.querySelectorAll('#ex-sheet-card-grid button[data-ex-sheet-id]')).toHaveLength(60);
    expect(doc.querySelectorAll('#case-card-grid button[data-case-id]')).toHaveLength(6);

    // Library appears BEFORE starter list and BEFORE Teacher Keys drawer
    const starterList = doc.getElementById('starter-list');
    expect(libraryFold.compareDocumentPosition(starterList) & w.Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(starterList.compareDocumentPosition(teacherDrawer) & w.Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();

    // Filtering by grade band & subject domain updates sheet cards and select in sync
    const gradeSel = doc.getElementById('ex-grade-filter');
    gradeSel.value = '6-8';
    gradeSel.dispatchEvent(new w.Event('change', { bubbles: true }));
    expect(doc.querySelectorAll('#ex-sheet-card-grid button[data-ex-sheet-id]')).toHaveLength(22);
    expect(doc.querySelectorAll('#ex-sheet-select option')).toHaveLength(22);

    // Clicking a sheet card updates selected value and aria-pressed
    const secondCard = doc.querySelectorAll('#ex-sheet-card-grid button[data-ex-sheet-id]')[1];
    secondCard.click();
    expect(doc.getElementById('ex-sheet-select').value).toBe(secondCard.getAttribute('data-ex-sheet-id'));
    expect(secondCard.getAttribute('aria-pressed')).toBe('true');

    // Teacher Keys & Batch Export Options live inside closed native <details id="stem-teacher-drawer">
    expect(teacherDrawer.tagName).toBe('DETAILS');
    expect(teacherDrawer.open).toBe(false);
    expect(teacherDrawer.querySelector('summary')?.textContent).toContain('Teacher Keys & Batch Export Options');
    expect(teacherDrawer.contains(doc.getElementById('ex-download-paper'))).toBe(true);
    expect(teacherDrawer.contains(doc.getElementById('case-download-paper'))).toBe(true);
    expect(teacherDrawer.contains(doc.getElementById('activity-radios'))).toBe(true);
    expect(teacherDrawer.contains(doc.getElementById('f-teacher-code'))).toBe(true);
    expect(teacherDrawer.contains(doc.getElementById('stem-open-batch-step'))).toBe(true);

    // Quick-access button opens Step 3 with batch & printable answer key folds expanded
    doc.getElementById('stem-open-batch-step').click();
    await new Promise((r) => setTimeout(r, 0));
    expect(doc.getElementById('step-3').hidden).toBe(false);
    expect(doc.getElementById('paper-stem-fold').open).toBe(true);
    expect(doc.getElementById('batch').open).toBe(true);
  });

  it('keeps all 9 modified Pathway, Math Pathway, and STEM Lab deliverables byte-identical with desktop/web-app/public mirrors', () => {
    const files = [
      'packets-pathway.html',
      'packets-pathway.js',
      'packets-pathway.css',
      'packets-math-pathway.html',
      'packets-math-pathway.js',
      'packets-math-pathway.css',
      'packets-stem-lab.html',
      'packets-stem-lab.js',
      'packets-stem-lab.css',
    ];
    for (const file of files) {
      const rootBuf = readFileSync(path.join(ROOT, file));
      const mirrorPath = path.join(ROOT, 'desktop', 'web-app', 'public', file);
      expect(existsSync(mirrorPath), `${mirrorPath} exists`).toBe(true);
      expect(readFileSync(mirrorPath).equals(rootBuf), `${file} matches public mirror`).toBe(true);
    }
  });
});
