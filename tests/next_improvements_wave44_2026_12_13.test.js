import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { JSDOM } from 'jsdom';
import { presentCopies } from './helpers/build_mirrors.js';

const ROOT = path.resolve(__dirname, '..');

function sha256(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

describe('Wave 44: CSV formula-injection hardening, UTF-8 BOM multilingual export, and guarded Enter submit', () => {
  it('hardens packets_language_goals.js CSV export (BOM + leading-whitespace/pipe formula guard) and wires guarded Enter submit', () => {
    const LG = require(path.join(ROOT, 'packets_language_goals.js'));

    // Direct CSV export check: UTF-8 BOM, Unicode learner preservation, leading whitespace & pipe formula neutralization
    const csv = LG.buildLanguageGoalsCsv(
      [
        {
          id: 'lg-1',
          learner: 'JoséFox',
          learnerLabel: 'JoséFox',
          domain: 'Writing',
          keyUse: 'Explain',
          contentGoal: '|CMD("calc")',
          goal: 'Use causal connectors for أحمد & 小明'
        }
      ],
      [
        {
          id: 'lgc-1',
          goalId: 'lg-1',
          learner: 'JoséFox',
          date: '2026-12-13',
          level: 2,
          scaffold: ' =SUM(1,2)',
          note: '\tleading tab'
        }
      ]
    );
    expect(csv.startsWith('\ufeffstudent_code,')).toBe(true);
    expect(csv).toContain('JoséFox');
    expect(csv).toContain('أحمد & 小明');
    expect(csv).toContain("'|CMD(\"\"calc\"\")");
    // cleanText trims scaffold/note in summarizeLanguageGoals, so '=SUM(1,2)' is still neutralized:
    expect(csv).toContain("'=SUM(1,2)");

    // Verify source regex guards leading whitespace + pipe + OWASP tab/CR
    const lgSrc = fs.readFileSync(path.join(ROOT, 'packets_language_goals.js'), 'utf8');
    expect(lgSrc).toMatch(/\/\^\[ \\t\\r\\n\]\*\[=\+\\-@\|\]\|\^\[\\t\\r\]\/\.test\(s\)/);

    // Interactive renderPanel test in JSDOM: guarded Enter on goal/content and scaffold/note inputs
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>');
    const doc = dom.window.document;
    const host = doc.getElementById('host');
    const goals = [];
    const checks = [];
    let changeCount = 0;

    function rerender() {
      LG.renderPanel(host, {
        learners: [
          { key: 'JoséFox', label: 'JoséFox' },
          { key: 'أحمد', label: 'أحمد' }
        ],
        goals,
        checks,
        today: '2026-12-13',
        onChange: () => {
          changeCount += 1;
          rerender();
        }
      });
    }
    rerender();

    const goalInput = doc.getElementById('lg-goal-text');
    const contentInput = doc.getElementById('lg-content-goal');
    goalInput.value = 'Explain a clue with because';
    contentInput.value = 'Determine word meaning';

    // Guarded keys (Ctrl+Enter, Shift+Enter, repeat, IME composing) must NOT submit
    for (const init of [
      { key: 'Enter', ctrlKey: true, bubbles: true, cancelable: true },
      { key: 'Enter', shiftKey: true, bubbles: true, cancelable: true },
      { key: 'Enter', repeat: true, bubbles: true, cancelable: true },
      { key: 'Enter', isComposing: true, bubbles: true, cancelable: true }
    ]) {
      goalInput.dispatchEvent(new dom.window.KeyboardEvent('keydown', init));
    }
    expect(goals.length).toBe(0);

    // Plain Enter on #lg-content-goal submits the goal for the selected target (__ALL__ -> 2 learners)
    contentInput.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    expect(goals.length).toBe(2);
    expect(changeCount).toBe(1);

    // Check-in form now exists; verify guarded Enter on #lg-check-scaffold and #lg-check-note
    const scafInput = doc.getElementById('lg-check-scaffold');
    const noteInput = doc.getElementById('lg-check-note');
    expect(scafInput).not.toBeNull();
    expect(noteInput).not.toBeNull();
    scafInput.value = '|CMD() frame';
    noteInput.value = 'Used because accurately';

    noteInput.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'Enter', metaKey: true, bubbles: true, cancelable: true }));
    noteInput.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'Enter', isComposing: true, bubbles: true, cancelable: true }));
    expect(checks.length).toBe(0);

    noteInput.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    expect(checks.length).toBe(1);
    expect(checks[0].scaffold).toBe('|CMD() frame');
    expect(checks[0].note).toBe('Used because accurately');
  });

  it('hardens packets_week_planner.js CSV export (BOM + leading-whitespace/pipe formula guard) and wires Quick-Add Enter submit', () => {
    const WP = require(path.join(ROOT, 'packets_week_planner.js'));

    const csv = WP.buildWeeklyScheduleCsv({
      title: 'Multilingual Week',
      groups: [
        {
          label: ' =HYPERLINK("http://evil")',
          time: '|CALC()',
          learners: ['JoséFox', 'أحمد', '小明'],
          words: ['\tcmd', '+formula'],
          days: ['vocab', 'spelling', '-', 'fluency', 'chain']
        }
      ]
    });
    expect(csv.startsWith('\ufeffgroup,time,code_names,')).toBe(true);
    expect(csv).toContain('JoséFox; أحمد; 小明');
    expect(csv).toContain('"\' =HYPERLINK(""http://evil"")"');
    expect(csv).toContain("'|CALC()");
    expect(csv).toContain("'\tcmd; +formula");

    // Verify Quick-Add Enter wiring in JSDOM
    const html = fs.readFileSync(path.join(ROOT, 'packets-week-planner.html'), 'utf8');
    const dom = new JSDOM(html, { url: 'http://127.0.0.1/packets-week-planner.html' });
    WP.mount(dom.window.document, dom.window);

    const doc = dom.window.document;
    const rowsBox = doc.getElementById('wk-rows');
    rowsBox.value = '';
    doc.getElementById('wk-add-label').value = 'Group D · Bilingual';
    doc.getElementById('wk-add-time').value = '10:00';
    doc.getElementById('wk-add-codes').value = 'JoséFox, أحمد, 小明';

    // Ignored modified/IME Enter
    const codesInput = doc.getElementById('wk-add-codes');
    codesInput.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'Enter', ctrlKey: true, bubbles: true, cancelable: true }));
    codesInput.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'Enter', isComposing: true, bubbles: true, cancelable: true }));
    expect(rowsBox.value).toBe('');

    // Plain Enter adds the group
    codesInput.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    expect(rowsBox.value).toContain('Group D · Bilingual');
    expect(rowsBox.value).toContain('JoséFox, أحمد, 小明');
  });

  it('hardens packets_class.js safeCsvCell against leading-whitespace and pipe injection while keeping decisionRecordCsv header contract', () => {
    const PC = require(path.join(ROOT, 'packets_class.js'));
    const src = fs.readFileSync(path.join(ROOT, 'packets_class.js'), 'utf8');
    expect(src).toMatch(/\/\^\[ \\t\\r\\n\]\*\[=\+\\-@\|\]\|\^\[\\t\\r\]\/\.test\(s\)/);

    const group = {
      kind: PC.kind,
      version: 1,
      defaults: {},
      students: [{ code: '-Fox1' }, { code: 'JoséFox' }],
      decisions: [
        {
          at: 1765600000000,
          date: '2026-12-13',
          code: '-Fox1',
          action: 'keep',
          before: { focus: 'isolation', difficulty: 'medium' },
          after: { focus: 'isolation', difficulty: 'medium' },
          reason: Object.keys(PC.decisionReasons)[0]
        }
      ],
      outsideChecks: [
        {
          at: 1765600001000,
          date: '2026-12-13',
          code: 'JoséFox',
          measure: 'orf_wcpm',
          score: 88
        }
      ]
    };

    const csv = PC.decisionRecordCsv(group);
    // Preserve exact Sprint 2 contract: starts with disclaimer (no BOM)
    expect(csv.startsWith('Practice results and teacher decisions. Informal. Not a standardized test.')).toBe(true);
    expect(csv).toContain("'-Fox1");
    expect(csv).toContain('JoséFox');
  });

  it('maintains 4-copy SHA-256 mirror parity for all Wave 44 deliverables', () => {
    const files = [
      'packets_language_goals.js',
      'packets_week_planner.js',
      'packets_class.js'
    ];
    const dirs = presentCopies([
      ROOT,
      path.join(ROOT, 'desktop', 'web-app', 'public'),
      path.join(ROOT, 'desktop', 'web-app', 'build'),
      path.join(ROOT, 'desktop', 'app-build')
    ]);
    for (const f of files) {
      const expected = sha256(path.join(ROOT, f));
      for (const dir of dirs) {
        expect(sha256(path.join(dir, f))).toBe(expected);
      }
    }
  });
});
