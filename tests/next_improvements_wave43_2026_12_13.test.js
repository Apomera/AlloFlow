// Wave 43 — 2026-12-13:
// 1. All 8 Math Teaching Studios (area_model, balance, fraction, number_line, place_value, time, word_problem, math):
//    preserve Unicode multilingual student code names (JoséFox, أحمد, 小明) across #learners=, parseLearnerCodes, roster import & home strategy card;
//    harden live teaching board keydown against repeat/IME/modifiers/contentEditable (stopping Ctrl+A/Ctrl+S/Ctrl+B/Ctrl+T browser hijacks)
//    and stop Space/Enter from hijacking focused buttons/links.
// 2. Shared Roster Chip Picker (packets_family_note.js): preserve Unicode student code names when importing class JSON rosters and toggling roster chips.
// 3. 4-copy SHA-256 mirror parity for all 9 Wave 43 deliverables.
import { afterEach, describe, expect, it } from 'vitest';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import vm from 'node:vm';
import { JSDOM } from 'jsdom';
import { presentCopies } from './helpers/build_mirrors.js';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const read = (rel) => readFileSync(resolve(ROOT, rel), 'utf8');
const sha256 = (rel) => createHash('sha256').update(readFileSync(resolve(ROOT, rel))).digest('hex');

const mathStudio = require('../packets_math_teach_studio.js');
const familyNote = require('../packets_family_note.js');

const opened = [];
afterEach(() => {
  while (opened.length) {
    try { opened.pop().close(); } catch (_) {}
  }
});

const VISUAL_MATH_STUDIOS = [
  { name: 'AreaModel', html: 'packets-area-model-teach.html', prefix: 'am' },
  { name: 'Balance', html: 'packets-balance-teach.html', prefix: 'bs' },
  { name: 'Fraction', html: 'packets-fraction-teach.html', prefix: 'fr' },
  { name: 'NumberLine', html: 'packets-number-line-teach.html', prefix: 'nl' },
  { name: 'PlaceValue', html: 'packets-place-value-teach.html', prefix: 'pv' },
  { name: 'Time', html: 'packets-time-teach.html', prefix: 'tm' },
  { name: 'WordProblem', html: 'packets-word-problem-teach.html', prefix: 'wp' },
];

const ALL_MATH_STUDIOS = [
  ...VISUAL_MATH_STUDIOS,
  { name: 'MathFacts', html: 'packets-math-teach.html', prefix: 'mt' },
];

function bootStudio(spec, hash = '') {
  const html = read(spec.html);
  const dom = new JSDOM(html, {
    url: 'https://packets.test/' + spec.html + hash,
    runScripts: 'outside-only',
    pretendToBeVisual: true,
  });
  opened.push(dom.window);
  const ctx = dom.getInternalVMContext();
  const scripts = Array.from(dom.window.document.querySelectorAll('script[src]')).map((s) => s.getAttribute('src'));
  for (const s of scripts) {
    vm.runInContext(read(s), ctx, { filename: s });
  }
  return { w: dom.window, d: dom.window.document };
}

describe('Wave 43 — All 8 Math Teaching Studios & Shared Roster Picker Unicode learners and board keyboard safety', () => {
  it('1. all 7 Visual Math Studios preserve Unicode #learners=, and Math Facts Studio preserves Unicode across parse/roster/home-card', () => {
    const hash = '#learners=' + encodeURIComponent('JoséFox,أحمد,小明');
    for (const spec of VISUAL_MATH_STUDIOS) {
      const { d } = bootStudio(spec, hash);
      expect(d.getElementById(spec.prefix + '-learner').value, spec.name).toBe('JoséFox, أحمد, 小明');
    }

    // Math Facts Studio: parseLearnerCodes + extractCodeNamesFromRosterText + buildHomePracticeCardHtml
    expect(mathStudio.parseLearnerCodes('JoséFox, أحمد, 小明')).toEqual(['JoséFox', 'أحمد', '小明']);
    const rosterRes = mathStudio.extractCodeNamesFromRosterText(JSON.stringify({
      students: [{ code: 'JoséFox' }, { code: 'أحمد' }, { code: '小明' }],
    }));
    expect(rosterRes.ok).toBe(true);
    expect(rosterRes.codes).toEqual(['JoséFox', 'أحمد', '小明']);
    const cardHtml = mathStudio.buildFamilyTakeHomeHtml([{ a: 6, b: 7, op: 'mul' }], {
      title: 'Multiplication Card',
      learner: 'JoséFox, أحمد, 小明',
    });
    expect(cardHtml).toContain('JoséFox, أحمد, 小明');
  });

  it('2. all 8 Math Teaching Studios stop Space/Enter from hijacking focused buttons and guard shortcuts against Ctrl/repeat/IME', () => {
    for (const spec of ALL_MATH_STUDIOS) {
      const { w, d } = bootStudio(spec, '#learners=' + encodeURIComponent('JoséFox'));
      d.getElementById(spec.prefix + '-learner').value = 'JoséFox';
      d.getElementById(spec.prefix + '-start').click();
      expect(d.getElementById(spec.prefix + '-live').hidden, `${spec.name} live`).toBe(false);

      const boardBtn = d.getElementById(spec.prefix + '-board-toggle');
      const boardClass = spec.prefix + '-board-mode';
      boardBtn.focus();

      // Space & Enter on focused Board button must NOT be stolen by global phase advance
      const evSp = new w.KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true });
      boardBtn.dispatchEvent(evSp);
      expect(evSp.defaultPrevented, `${spec.name} Space on boardBtn`).toBe(false);

      const evEnt = new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
      boardBtn.dispatchEvent(evEnt);
      expect(evEnt.defaultPrevented, `${spec.name} Enter on boardBtn`).toBe(false);

      // Ctrl+B, repeat B, and IME B must NOT toggle board mode
      d.body.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'b', ctrlKey: true, bubbles: true, cancelable: true }));
      d.body.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'b', repeat: true, bubbles: true, cancelable: true }));
      d.body.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'b', isComposing: true, bubbles: true, cancelable: true }));
      expect(d.body.classList.contains(boardClass), `${spec.name} blocked B`).toBe(false);

      // In Math Facts Studio, Ctrl+A (Select All) must NOT toggle Larger text (A+)
      if (spec.prefix === 'mt') {
        const ctrlA = new w.KeyboardEvent('keydown', { key: 'a', ctrlKey: true, bubbles: true, cancelable: true });
        d.body.dispatchEvent(ctrlA);
        expect(ctrlA.defaultPrevented).toBe(false);
        expect(d.body.classList.contains('mt-text-lg')).toBe(false);
      }

      // Genuine B enters board mode; repeat Escape stays in board mode; genuine Escape exits
      d.body.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'b', bubbles: true, cancelable: true }));
      expect(d.body.classList.contains(boardClass), `${spec.name} real B`).toBe(true);

      d.body.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', repeat: true, bubbles: true, cancelable: true }));
      expect(d.body.classList.contains(boardClass), `${spec.name} repeat Esc`).toBe(true);

      d.body.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
      expect(d.body.classList.contains(boardClass), `${spec.name} real Esc`).toBe(false);
    }
  });

  it('3. Shared Roster Chip Picker (packets_family_note.js) preserves Unicode student code names on import and chip toggle', async () => {
    const jsonText = JSON.stringify({ students: [{ code: 'JoséFox' }, { code: 'أحمد' }, { code: '小明' }] });
    const res = familyNote.extractCodeNamesFromRosterText(jsonText);
    expect(res.ok).toBe(true);
    expect(res.codes).toEqual(['JoséFox', 'أحمد', '小明']);

    const dom = new JSDOM(
      '<!doctype html><html><body><input id="in" type="text" value="JoséFox">' +
      '<div data-roster-picker="1" data-roster-target="in" data-roster-status="status">' +
      '<button type="button" data-roster-load="1">Pick</button>' +
      '<input type="file" data-roster-file="1">' +
      '<div data-roster-chips="1" hidden></div>' +
      '</div><p id="status"></p></body></html>',
      { pretendToBeVisual: true }
    );
    opened.push(dom.window);
    const w = dom.window, d = w.document;
    w.FileReader = class FakeReader {
      readAsText(file) {
        this.result = file._text;
        if (typeof this.onload === 'function') this.onload();
      }
    };
    expect(familyNote.mountRosterPickers(d)).toBe(1);

    const fileEl = d.querySelector('[data-roster-file]');
    Object.defineProperty(fileEl, 'files', { configurable: true, value: [{ _text: jsonText }] });
    fileEl.dispatchEvent(new w.Event('change', { bubbles: true }));

    const chips = Array.from(d.querySelectorAll('[data-roster-chip]'));
    expect(chips.map((c) => c.getAttribute('data-roster-chip'))).toEqual(['JoséFox', 'أحمد', '小明']);
    expect(chips[0].getAttribute('aria-pressed')).toBe('true');

    // Toggle أحمد and 小明 chips on -> input carries all 3 Unicode code names intact!
    chips[1].click();
    chips[2].click();
    expect(d.getElementById('in').value).toBe('JoséFox, أحمد, 小明');
  });

  it('4. maintains 4-copy SHA-256 mirror parity for all 9 Wave 43 deliverables', () => {
    const files = [
      'packets_area_model_teach_studio.js',
      'packets_balance_teach_studio.js',
      'packets_fraction_teach_studio.js',
      'packets_number_line_teach_studio.js',
      'packets_place_value_teach_studio.js',
      'packets_time_teach_studio.js',
      'packets_word_problem_teach_studio.js',
      'packets_math_teach_studio.js',
      'packets_family_note.js',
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
