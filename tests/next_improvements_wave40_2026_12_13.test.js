// Wave 40 — 2026-12-13:
// 1. Offline Student Quick-Check Quizzes (packets_quiz_export.js & packets_drive_deliver.js):
//    preserve Unicode multilingual learner code names (JoséFox, أحمد, 小明), add UTF-8 BOM to CSV exports,
//    harden leading-whitespace formula neutralization, and add WCAG aria-labels to radiogroups and text inputs.
// 2. Class Progress Review Search (packets_class_review_ui.js): NFC-safe accent & Arabic harakat/alef folding + IME/repeat-guarded Escape clear.
// 3. Offline Read-Along Progress Bar & Phonics onDocKey (word_sounds_take_home_loader.js): IME/modifier guards on progBar keydown and all 7 phonics onDocKey Escape handlers.
// 4. 4-copy SHA-256 mirror parity for all 4 Wave 40 deliverables.
import { afterEach, describe, expect, it } from 'vitest';
import { createHash, webcrypto } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { JSDOM } from 'jsdom';
import { presentCopies } from './helpers/build_mirrors.js';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const read = (rel) => readFileSync(resolve(ROOT, rel), 'utf8');
const sha256 = (rel) => createHash('sha256').update(readFileSync(resolve(ROOT, rel))).digest('hex');

const QuizExport = require('../packets_quiz_export.js');
const DriveDeliver = require('../packets_drive_deliver.js');
const VerifyCore = require('../packets_verify_core.js');
const ResultsReader = require('../packets_results_reader.js');
const RA = require('../packet_read_along_builder.js');

const opened = [];
afterEach(() => {
  while (opened.length) {
    try { opened.pop().close(); } catch (_) {}
  }
});

function loadPacketsLoader() {
  const g = { crypto: webcrypto };
  g.window = g;
  new Function('window', read('word_sounds_take_home_loader.js')).call(g, g);
  return g.AlloWordSoundsTakeHome;
}

const wait = (ms = 15) => new Promise((r) => setTimeout(r, ms));
async function waitUntil(fn, ms = 2500) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    if (fn()) return true;
    await wait(15);
  }
  return !!fn();
}

describe('Wave 40 — Offline quiz Unicode CSV & WCAG labels, Class Review multilingual search, and Read-Along/Phonics key guards', () => {
  it('1. Offline Student Quizzes (QuizExport & DriveDeliver) preserve Unicode code names, UTF-8 BOM, formula safety, WCAG aria-labels, and strict SHA-256 CSP', async () => {
    const sample = [
      'What is 3/4 equivalent to? | 1/2 | *6/8 | 2/3',
      'Explain your thinking.'
    ].join('\n');

    for (const [label, builder] of [['QuizExport', QuizExport], ['DriveDeliver', DriveDeliver]]) {
      const html = builder.buildOfflineStudentQuizHtml('Fractions Check', sample, { verifyCore: VerifyCore });
      const report = VerifyCore.verifyPacket(html, 'fractions-check.html');
      expect(report.headline, label).toBe(VerifyCore.HEADLINE.closed);
      expect(report.script.verdict, label).toBe('agree');
      expect((report.findings || []).filter((f) => f.cls !== 'expected in this kind of file'), label).toEqual([]);

      for (const codeName of ['JoséFox', 'أحمد', '小明']) {
        let capturedCsv = '';
        let capturedDownload = '';
        const dom = new JSDOM(html, {
          url: 'https://packets.example.test/fractions-check.html',
          runScripts: 'dangerously',
          beforeParse(win) {
            win.Blob = class FakeBlob {
              constructor(parts) { this._text = parts.join(''); }
            };
            win.URL.createObjectURL = (blob) => {
              capturedCsv = blob && blob._text ? blob._text : '';
              return 'blob:wave40-csv';
            };
            win.URL.revokeObjectURL = () => {};
            win.HTMLAnchorElement.prototype.click = function () {
              capturedDownload = this.download || '';
            };
          }
        });
        opened.push(dom.window);
        const doc = dom.window.document;

        const grp = doc.querySelector('[role="radiogroup"]');
        const shortInput = doc.querySelector('.q-text');
        expect(grp.getAttribute('aria-label')).toContain('Question 1:');
        expect(shortInput.getAttribute('aria-label')).toContain('Question 2:');

        doc.getElementById('q-learner').value = codeName;
        doc.querySelectorAll('input[name="q_0"]')[1].checked = true;
        shortInput.value = '|CMD(1,2)';
        doc.getElementById('q-check').click();
        doc.getElementById('q-save').click();

        // UTF-8 BOM + exact Unicode code name + formula neutralization (including pipe |) + ASCII-safe download name
        expect(capturedCsv.startsWith('\ufeff'), `${label}:${codeName} BOM`).toBe(true);
        expect(capturedCsv, `${label}:${codeName} code`).toContain(codeName);
        expect(capturedCsv, `${label}:${codeName} formula`).toContain(`"'|CMD(1,2)"`);
        expect(capturedDownload).toMatch(/^Packets-quiz-[A-Za-z0-9._-]+-\d{4}-\d{2}-\d{2}\.csv$/);

        // Must parse cleanly back into ResultsReader with the intact Unicode learner code name!
        const parsed = await ResultsReader.read(capturedCsv, { name: capturedDownload });
        expect(parsed.ok, `${label}:${codeName} ResultsReader`).toBe(true);
        expect(parsed.sessions).toHaveLength(1);
        expect(parsed.sessions[0].learner).toBe(codeName);
      }
    }
  });

  it('2. Class Progress Review search (packets_class_review_ui.js) folds Latin accents & Arabic harakat/alef and clears on genuine Escape', () => {
    const dom = new JSDOM('<!doctype html><html><body><section id="progress"><h2 id="progress-title" tabindex="-1"></h2><div id="progress-content"></div><input id="progress-files" type="file"></section></body></html>', {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://packets.test/packets-class.html',
    });
    opened.push(dom.window);
    const w = dom.window, d = w.document;

    for (const rel of [
      'word_sounds_take_home_loader.js',
      'packets_class.js',
      'packets_class_levels.js',
      'packets_class_review.js',
      'packets_class_planning.js',
      'packets_class_review_ui.js',
    ]) {
      w.eval(read(rel));
    }

    const kit = w.AlloPacketClass;
    const students = ['JoséFox', 'أَحْمَد', 'BlueOwl', 'RedPanda', 'GoldFinch', 'GreenFrog', 'MintBear', 'SunHawk'].map((code) => ({ code }));
    let cls = kit.roster({ kind: kit.kind, version: 1, defaults: { focus: 'blending', difficulty: 'medium', count: 8 }, students });
    const $ = (id) => d.getElementById(id);
    const add = (p, tag, text = '', clsName = '') => {
      const n = d.createElement(tag);
      if (text) n.textContent = text;
      if (clsName) n.className = clsName;
      p.appendChild(n);
      return n;
    };
    const button = (p, text, fn) => {
      const b = add(p, 'button', text);
      b.type = 'button';
      b.onclick = fn;
      return b;
    };
    const many = (n, one, pl = one + 's') => n + ' ' + (n === 1 ? one : pl);
    const ui = w.AlloPacketClassReviewUI.mount({
      $, add, button, many,
      focuses: () => {}, levelOptions: () => {}, task: (fn) => fn(), save: () => {}, go: () => {},
      openFile: () => {}, renderClass: (next) => { cls = next; }, getClass: () => cls,
      saveClass: () => {}, followup: () => {}, nextLesson: () => {}, preparePersonal: () => {},
      onReturns: () => {}, differentList: () => {},
    });

    const now = Date.now();
    const session = {
      learner: 'JoséFox', sessionId: 's1', mode: 'practice', integrity: 'ok',
      packetVersion: 'v1', start: now - 86400000, finishedLocal: new Date(now - 86400000).toISOString(),
      items: [{ word: 'cat', activity: 'blending', correct: true, attempted: true, firstTry: true }],
    };
    ui.open('class', [session], false);

    const search = d.querySelector('#progress-content input[type="search"]');
    expect(search).toBeTruthy();

    const visibleCodes = () => Array.from(d.querySelectorAll('#progress-content .progress-card'))
      .filter((el) => !el.hidden)
      .map((el) => el.dataset.code);

    // Accent-folded Latin search
    search.value = 'jose';
    search.oninput();
    expect(visibleCodes()).toEqual(['JoséFox']);

    // Arabic harakat + alef folded search
    search.value = 'احمد';
    search.oninput();
    expect(visibleCodes()).toEqual(['أَحْمَد']);

    // Repeat and IME Escape do NOT clear search
    search.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', repeat: true, bubbles: true, cancelable: true }));
    search.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', isComposing: true, bubbles: true, cancelable: true }));
    expect(search.value).toBe('احمد');

    // Genuine Escape clears search and restores all 8 student cards
    const escEv = new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    search.dispatchEvent(escEv);
    expect(escEv.defaultPrevented).toBe(true);
    expect(search.value).toBe('');
    expect(visibleCodes()).toHaveLength(8);
  });

  it('3. Read-Along progress bar ignores Alt/Ctrl/IME arrows and all 7 phonics onDocKey handlers guard repeat/IME/modifiers', async () => {
    const loader = loadPacketsLoader();
    const sentences = RA.splitPassage('First sentence here. Second sentence follows. Third sentence ends.');
    const made = RA.lessonFromReadAlong({ loader, title: 'Walk', sentences, clips: {} });
    const built = RA.buildReadAlongPacket({ made, loader });

    const dom = new JSDOM(built.html, {
      runScripts: 'dangerously',
      pretendToBeVisual: true,
      url: 'https://packet.test/read-along.html',
    });
    opened.push(dom.window);
    const w = dom.window, d = w.document;

    d.getElementById('learner-name').value = 'Sam';
    d.querySelector('#app button.primary').click();
    expect(await waitUntil(() => d.querySelector('[data-read-along-progress]'))).toBe(true);

    const prog = d.querySelector('[data-read-along-progress]');
    const beforeNow = prog.getAttribute('aria-valuenow');
    prog.focus();

    // Alt+ArrowRight (browser nav) and Ctrl+ArrowRight and IME ArrowRight must NOT be intercepted
    for (const init of [{ key: 'ArrowRight', altKey: true }, { key: 'ArrowRight', ctrlKey: true }, { key: 'ArrowRight', isComposing: true }]) {
      const ev = new w.KeyboardEvent('keydown', { ...init, bubbles: true, cancelable: true });
      prog.dispatchEvent(ev);
      expect(ev.defaultPrevented).toBe(false);
    }
    expect(prog.getAttribute('aria-valuenow')).toBe(beforeNow);

    // Plain ArrowRight advances sentence cleanly
    const plainEv = new w.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true });
    prog.dispatchEvent(plainEv);
    expect(plainEv.defaultPrevented).toBe(true);
    expect(Number(prog.getAttribute('aria-valuenow'))).toBeGreaterThan(Number(beforeNow));

    // All 7 phonics onDocKey handlers guard repeat, IME, and modifiers
    const src = read('word_sounds_take_home_loader.js');
    const guardedMatches = src.match(/var onDocKey = function \(e\) \{\s*if \(!ctx\.root\.isConnected\) \{ halt\(\); return; \}\s*if \(!e \|\| e\.repeat \|\| e\.isComposing \|\| e\.keyCode === 229 \|\| e\.ctrlKey \|\| e\.metaKey \|\| e\.altKey\) return;/g) || [];
    expect(guardedMatches).toHaveLength(7);
  });

  it('4. maintains 4-copy SHA-256 mirror parity for all Wave 40 deliverables', () => {
    const files = [
      'packets_quiz_export.js',
      'packets_drive_deliver.js',
      'packets_class_review_ui.js',
      'word_sounds_take_home_loader.js',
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
