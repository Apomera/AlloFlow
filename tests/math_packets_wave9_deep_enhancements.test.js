import { afterEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const read = (p) => readFileSync(p, 'utf8');
const verifyCore = require('../packets_verify_core.js');
const stationBilingual = require('../packets_station_bilingual.js');
const mathRender = require('../packets_math_render.js');
const sec = require('../packet_math_secondary_builder.js');
const takeHome = (() => {
  const w = {};
  new Function('window', read('word_sounds_take_home_loader.js'))(w);
  return w.AlloWordSoundsTakeHome;
})();

const openedDoms = [];
afterEach(async () => {
  await new Promise((r) => setTimeout(r, 0));
  while (openedDoms.length) {
    try { openedDoms.pop().close(); } catch (_) {}
  }
});

function expectVerifyClosed(html, fileName) {
  const verdict = verifyCore.verifyPacket(html, { fileName });
  expect(verdict.ok, fileName + ' ok').toBe(true);
  expect(verdict.result, fileName + ' result').toBe('closed');
  expect(verdict.counts.notExpected, fileName + ' notExpected').toBe(0);
  expect(verdict.counts.look, fileName + ' look').toBe(0);
  return verdict;
}

// Wave 9 Deep Enhancements regression test suite (2026-12-25):
//   Live Classroom Board / Projector Mode, IES Worked-Example Error Analysis ("Spot the Mistake"),
//   and Enhanced Teacher Answer Key (.ea-watch + .ab-ref) (@secondary-math).
describe('Wave 9. Secondary Math Live Classroom Board, IES Error Analysis & Enhanced Teacher Key (@secondary-math)', () => {
  const REQUIRED_8_DIAG = [
    'diag_order_ops_ltr',
    'diag_one_side_only',
    'diag_wrong_inverse',
    'diag_distribute_second_term',
    'diag_inequality_flip_sign',
    'diag_slope_inverted_run_rise',
    'diag_area_perimeter_swap',
    'diag_median_unsorted',
  ];

  it('exports all 8 ERROR_ANALYSIS_CASES, mounts Spot the Mistake in Practice mode (recording error_analysis_pass) & strictly strips it in Check mode (VerifyCore closed 0/0)', () => {
    expect(sec.ERROR_ANALYSIS_CASES).toBeTruthy();
    expect(typeof sec.errorAnalysisForUnit).toBe('function');

    for (const code of REQUIRED_8_DIAG) {
      const c = sec.ERROR_ANALYSIS_CASES[code];
      expect(c, code).toBeTruthy();
      expect(Array.isArray(c.choices) && c.choices.length === 3, code + ' 3 choices').toBe(true);
      expect(c.choices.filter((ch) => ch && ch.correct === true).length, code + ' 1 correct choice').toBe(1);
      expect(c.choices.every((ch) => typeof ch.label === 'string' && ch.label.length > 3 && typeof ch.feedback === 'string'), code + ' choice labels').toBe(true);
      expect(typeof c.correction === 'string' && c.correction.length > 10, code + ' correction').toBe(true);
      expect(JSON.stringify(c)).not.toContain('!');
      expect(JSON.stringify(c)).not.toMatch(/\blearner\b/i);
    }

    // Practice vs Check on ms_alg_u5 (Form A & Form B)
    for (const form of ['A', 'B']) {
      const prac = sec.buildHtml({ unitId: 'ms_alg_u5', form, mode: 'practice', loader: takeHome, mathRender, stationBilingual });
      expectVerifyClosed(prac.html, prac.filename);

      const chk = sec.buildHtml({ unitId: 'ms_alg_u5', form, mode: 'check', loader: takeHome, mathRender, stationBilingual });
      expectVerifyClosed(chk.html, chk.filename);
      const unitEaChk = sec.errorAnalysisForUnit('ms_alg_u5', 'algebra');
      expect(chk.html, 'Check strips error analysis sampleWork data').not.toContain(unitEaChk.sampleWork);
      expect(chk.html, 'Check strips error analysis correction data').not.toContain(unitEaChk.correction);
      const cDom = new JSDOM(chk.html, { runScripts: 'dangerously', url: 'https://local.test/sec-ea-chk.html' });
      openedDoms.push(cDom.window);
      const cd = cDom.window.document;
      const cn = cd.querySelector('#learner-name'); if (cn) cn.value = 'River7';
      const cadj = cd.querySelector('#learner-adj'), cani = cd.querySelector('#learner-animal');
      if (cadj && cani) { cadj.selectedIndex = 1; cani.selectedIndex = 1; }
      cd.querySelector('#app button.primary').click();
      const cb = cd.querySelector('[data-check-begin]'); if (cb) cb.click();
      expect(cd.querySelector('[data-ms-error-analysis="1"]'), 'Check DOM omits error analysis').toBeNull();

      if (form === 'A') {
        const dom = new JSDOM(prac.html, { runScripts: 'dangerously', url: 'https://local.test/sec-ea.html' });
        openedDoms.push(dom.window);
        const d = dom.window.document;
        const n = d.querySelector('#learner-name'); if (n) n.value = 'River7';
        const adj = d.querySelector('#learner-adj'), ani = d.querySelector('#learner-animal');
        if (adj && ani) { adj.selectedIndex = 1; ani.selectedIndex = 1; }
        d.querySelector('#app button.primary').click();

        const ea = d.querySelector('[data-ms-error-analysis="1"]');
        expect(ea).not.toBeNull();
        const unitEa = sec.errorAnalysisForUnit('ms_alg_u5', 'algebra');
        expect(unitEa).toBeTruthy();
        const rightChoice = unitEa.choices.find((ch) => ch.correct === true);
        expect(rightChoice).toBeTruthy();
        const choiceBtns = [...ea.querySelectorAll('button')];
        expect(choiceBtns.length).toBeGreaterThanOrEqual(3);
        const rightBtn = choiceBtns.find((b) => b.textContent.trim() === rightChoice.label.trim());
        expect(rightBtn).toBeTruthy();
        rightBtn.click();
        expect(rightBtn.classList.contains('is-right') || /spot|right|correct|good/i.test(ea.textContent)).toBe(true);
      }
    }
  });

  it('builds Enhanced Teacher Answer Key (.html) with strict CSP, Error Analysis Watch-For (.ea-watch) & Form A / Form B Quick-Reference (.ab-ref)', () => {
    expect(typeof sec.buildTeacherAnswerKeyHtml).toBe('function');
    const lesson = sec.buildLesson({ unitId: 'ms_alg_u5', form: 'A', mode: 'practice' });
    const keyHtml = sec.buildTeacherAnswerKeyHtml([lesson], 'Algebra Unit 5 Key');
    expect(keyHtml).toContain("script-src 'none'");
    expect(keyHtml).toContain("connect-src 'none'");
    expect(keyHtml.slice(keyHtml.indexOf('<body'))).not.toContain('!');
    expect(keyHtml).toContain('ea-watch');
    expect(keyHtml).toContain('ab-ref');
    expect(keyHtml).toMatch(/Form A/i);
    expect(keyHtml).toMatch(/Form B/i);
  });

  it('boots Live Classroom Board / Projector Mode on packets-math-secondary.html with Form A/B, progressive steps, hidden-by-default answer, keyboard shortcuts & zero inline styles', () => {
    const html = read('packets-math-secondary.html');
    const js = read('packets-math-secondary.js');
    const css = read('packets-math-secondary.css');

    expect(html).toMatch(/id="file-count"[^>]*>eighteen</);
    expect(html).toContain('id="ms-present-board"');
    expect(html).toContain('id="ms-board-panel"');
    expect(html).toContain('media-src data:');
    expect(html).not.toMatch(/<style\b/i);
    expect(js).not.toMatch(/\.innerHTML\s*=(?!=)|\.outerHTML\s*=(?!=)|\beval\s*\(/);
    expect((css.match(/\{/g) || []).length).toBe((css.match(/\}/g) || []).length);

    const dom = new JSDOM(html, { url: 'https://local.test/packets-math-secondary.html', runScripts: 'dangerously' });
    openedDoms.push(dom.window);
    dom.window.AlloPacketMathSecondary = sec;
    dom.window.AlloPacketMathRender = mathRender;
    dom.window.AlloPacketStationBilingual = stationBilingual;
    dom.window.AlloWordSoundsTakeHome = takeHome;
    dom.window.eval(js);
    dom.window.document.dispatchEvent(new dom.window.Event('DOMContentLoaded'));

    const d = dom.window.document;
    const panel = d.getElementById('ms-board-panel');
    expect(panel && panel.hidden).toBe(true);

    // Open classroom board
    d.getElementById('ms-present-board').click();
    expect(panel.hidden).toBe(false);
    expect(d.getElementById('ms-board-counter').textContent).toMatch(/1\s*(?:of|\/)\s*3/i);

    // Answer is hidden by default
    const ansToggle = d.getElementById('ms-board-answer-toggle');
    expect(ansToggle.getAttribute('aria-pressed')).toBe('false');

    // Progressive step reveal via Space key & answer reveal via R key
    d.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: ' ', bubbles: true }));
    expect(d.querySelectorAll('#ms-board-steps li').length).toBeGreaterThanOrEqual(1);
    d.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'r', bubbles: true }));
    expect(ansToggle.getAttribute('aria-pressed')).toBe('true');

    // ArrowRight advances to item 2 of 3 & resets answer hidden
    d.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(d.getElementById('ms-board-counter').textContent).toMatch(/2\s*(?:of|\/)\s*3/i);
    expect(ansToggle.getAttribute('aria-pressed')).toBe('false');

    // Escape exits classroom board cleanly
    d.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(panel.hidden).toBe(true);
  });
});
