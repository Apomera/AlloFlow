// Wave 42 — 2026-12-13:
// 1. All 6 Literacy Teaching Studios (vocab, spelling, sentence, chain, morphology, fluency):
//    preserve Unicode multilingual student code names (JoséFox, أحمد, 小明) across #learners= & parseLearnerCodes;
//    harden live teaching board keydown against repeat/IME/modifiers/contentEditable and stop Space/Enter from hijacking focused buttons/links.
// 2. RTI Progress Monitoring (packets-rti.js): preserve Unicode student code names in the Launch 15-min Lesson Block deep-link (#learners=).
// 3. 4-copy SHA-256 mirror parity for all 7 Wave 42 deliverables.
import { afterEach, describe, expect, it } from 'vitest';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import vm from 'node:vm';
import { JSDOM } from 'jsdom';
import { presentCopies } from './helpers/build_mirrors.js';

const ROOT = process.cwd();
const read = (rel) => readFileSync(resolve(ROOT, rel), 'utf8');
const sha256 = (rel) => createHash('sha256').update(readFileSync(resolve(ROOT, rel))).digest('hex');

const opened = [];
afterEach(() => {
  while (opened.length) {
    try { opened.pop().close(); } catch (_) {}
  }
});

const LITERACY_STUDIOS = [
  {
    name: 'Vocab',
    html: 'packets-vocab-teach.html',
    prefix: 'vt',
    learnerId: 'vt-learner',
    boardClass: 'vt-board-mode',
  },
  {
    name: 'Spelling',
    html: 'packets-spelling-teach.html',
    prefix: 'st',
    learnerId: 'st-learner',
    boardClass: 'st-board-mode',
  },
  {
    name: 'Sentence',
    html: 'packets-sentence-teach.html',
    prefix: 'se',
    learnerId: 'se-learner',
    boardClass: 'se-board-mode',
  },
  {
    name: 'Chain',
    html: 'packets-chain-teach.html',
    prefix: 'wc',
    learnerId: 'wc-learner',
    boardClass: 'wc-board-mode',
  },
  {
    name: 'Morphology',
    html: 'packets-morphology-teach.html',
    prefix: 'mt',
    learnerId: 'mt-learners',
    boardClass: 'mt-board-mode',
  },
  {
    name: 'Fluency',
    html: 'packets-fluency-teach.html',
    prefix: 'ft',
    learnerId: 'ft-learner',
    boardClass: 'ft-board-mode',
  },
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

describe('Wave 42 — Literacy Teaching Studios Unicode learners & board keyboard safety + RTI Unicode Lesson Block handoff', () => {
  it('1. all 6 Literacy Teaching Studios preserve Unicode code names (JoséFox, أحمد, 小明) from #learners= deep-links', () => {
    const hash = '#learners=' + encodeURIComponent('JoséFox,أحمد,小明');
    for (const spec of LITERACY_STUDIOS) {
      const { d } = bootStudio(spec, hash);
      expect(d.getElementById(spec.learnerId).value, spec.name).toBe('JoséFox, أحمد, 小明');
    }
  });

  it('2. all 6 Literacy Teaching Studios stop Space/Enter from hijacking focused buttons and guard B/Escape against Ctrl/repeat/IME', () => {
    for (const spec of LITERACY_STUDIOS) {
      const { w, d } = bootStudio(spec, '#learners=' + encodeURIComponent('JoséFox'));
      d.getElementById(spec.prefix + '-start').click();
      expect(d.getElementById(spec.prefix + '-live').hidden, `${spec.name} live`).toBe(false);

      // Focus Board toggle button: Space & Enter MUST NOT be prevented by the global advance listener
      const boardBtn = d.getElementById(spec.prefix + '-board-toggle');
      boardBtn.focus();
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
      expect(d.body.classList.contains(spec.boardClass), `${spec.name} blocked B`).toBe(false);

      // Genuine B enters board mode; repeat Escape stays in board mode; genuine Escape exits
      d.body.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'b', bubbles: true, cancelable: true }));
      expect(d.body.classList.contains(spec.boardClass), `${spec.name} real B`).toBe(true);

      d.body.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', repeat: true, bubbles: true, cancelable: true }));
      expect(d.body.classList.contains(spec.boardClass), `${spec.name} repeat Esc`).toBe(true);

      d.body.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
      expect(d.body.classList.contains(spec.boardClass), `${spec.name} real Esc`).toBe(false);
    }

    // Extra regression check for Word Chain: during Check phase, Space on #wc-not-yet is NOT stolen by #wc-got-it
    const { w, d } = bootStudio(LITERACY_STUDIOS[3], '#learners=' + encodeURIComponent('JoséFox'));
    d.getElementById('wc-start').click();
    d.getElementById('wc-reveal').click(); // build -> check
    const notYetBtn = d.getElementById('wc-not-yet');
    expect(notYetBtn).toBeTruthy();
    notYetBtn.focus();
    const evNotYet = new w.KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true });
    notYetBtn.dispatchEvent(evNotYet);
    expect(evNotYet.defaultPrevented).toBe(false);
  });

  it('3. RTI Progress Monitoring preserves Unicode student code names in Launch 15-min Lesson Block #learners= link', () => {
    const dom = new JSDOM(read('packets-rti.html'), {
      url: 'https://packets.test/packets-rti.html',
      runScripts: 'outside-only',
      pretendToBeVisual: true,
    });
    opened.push(dom.window);
    const w = dom.window, d = w.document;
    const ctx = dom.getInternalVMContext();
    const scripts = Array.from(d.querySelectorAll('script[src]')).map((s) => s.getAttribute('src'));
    for (const s of scripts) {
      vm.runInContext(read(s), ctx, { filename: s });
    }

    // Start a study so db.config.measure is active, then select Unicode student codes
    d.getElementById('study').value = 'READ27';
    d.getElementById('create').click();
    const sel = d.getElementById('student');
    expect(sel).toBeTruthy();
    for (const code of ['JoséFox', 'أحمد', '小明']) {
      const opt = d.createElement('option');
      opt.value = code;
      opt.textContent = code;
      sel.appendChild(opt);
      sel.value = code;
      sel.dispatchEvent(new w.Event('change', { bubbles: true }));
      const lbLink = d.getElementById('rti-lesson-block-link');
      expect(lbLink, code).toBeTruthy();
      expect(decodeURIComponent(lbLink.getAttribute('href') || ''), code).toContain('learners=' + code);
    }
  });

  it('4. maintains 4-copy SHA-256 mirror parity for all 7 Wave 42 deliverables', () => {
    const files = [
      'packets-rti.js',
      'packets_vocab_teach_studio.js',
      'packets_spelling_teach_studio.js',
      'packets_sentence_teach_studio.js',
      'packets_chain_teach_studio.js',
      'packets_morphology_teach_studio.js',
      'packets_fluency_teach_studio.js',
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
