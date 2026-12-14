import { describe, it, expect, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(import.meta.dirname, '..');
const read = (rel) => readFileSync(path.join(ROOT, rel), 'utf8');

const lg = require(path.join(ROOT, 'packets_language_goals.js'));
const reader = require(path.join(ROOT, 'packets_results_reader.js'));

const openWindows = [];
afterEach(() => {
  while (openWindows.length) {
    try { openWindows.pop().close(); } catch (_) {}
  }
});

describe('Co-taught Language Goals tracker (2026-12-13)', () => {
  it('stays zero-network and pure-DOM with no innerHTML or eval', () => {
    const src = read('packets_language_goals.js');
    expect(src).not.toMatch(/innerHTML|outerHTML|insertAdjacentHTML|document\.write|\bfetch\b|XMLHttpRequest|WebSocket|sendBeacon|\beval\s*\(|new Function/);
  });

  it('sanitizes goals/check-ins, summarizes progression, and guards CSV against formula injection', () => {
    const goals = lg.cleanLanguageGoals([
      { id: 'lg-1', learner: 'blueheron7', learnerLabel: 'BlueHeron7', domain: 'Writing', keyUse: 'Explain', goal: 'Use causal connectors in 2 sentences.', targetDate: '2027-06-01' },
      { id: 'lg-2', learner: 'redfox2', learnerLabel: 'RedFox2', domain: 'Speaking', keyUse: 'Argue', goal: '=CMD|calc', targetDate: 'invalid-date' },
      { id: 'lg-bad', learner: '', goal: 'Missing learner' }
    ]);
    expect(goals).toHaveLength(2);
    expect(goals[1].targetDate).toBeUndefined();

    const checks = lg.cleanLanguageChecks([
      { id: 'c1', goalId: 'lg-1', learner: 'blueheron7', date: '2027-02-10', level: 1, scaffold: 'Bilingual + frame', note: 'Used frame accurately.' },
      { id: 'c2', goalId: 'lg-1', learner: 'blueheron7', date: '2027-02-24', level: 3, scaffold: 'None', note: 'Independent explanation.' },
      { id: 'c-bad', goalId: 'lg-1', learner: 'blueheron7', date: '2027-02-25', level: 9 }
    ]);
    expect(checks).toHaveLength(2);

    const summary = lg.summarizeLanguageGoals(goals, checks);
    expect(summary.totalGoals).toBe(2);
    expect(summary.totalChecks).toBe(2);
    expect(summary.rows[0].firstLevel).toBe(1);
    expect(summary.rows[0].latestLevel).toBe(3);
    expect(summary.rows[0].delta).toBe(2);
    expect(summary.rows[0].reachedIndependent).toBe(true);
    expect(summary.byDomain.Writing).toEqual({ goals: 1, checks: 2, independent: 1 });

    const csv = lg.buildLanguageGoalsCsv(goals, checks);
    expect(csv).toContain('student_code,domain,key_use,content_objective,language_goal');
    expect(csv).toContain('BlueHeron7,Writing,Explain');
    expect(csv).toContain("'=CMD|calc");
  });

  it('round-trips languageGoals and languageChecks in packets_results_reader bundles', () => {
    const bundle = reader.makeBundle({
      sessions: [],
      savedLocal: '2026-12-13T13:45:00-05:00',
      languageGoals: [
        { id: 'lg-1', learner: 'BlueHeron7', learnerLabel: 'BlueHeron7', domain: 'Writing', keyUse: 'Explain', goal: 'Use causal connectors.', targetDate: '2027-06-01' }
      ],
      languageChecks: [
        { id: 'lgc-1', goalId: 'lg-1', learner: 'BlueHeron7', date: '2027-02-10', level: 2, scaffold: 'Sentence starter', note: 'Solid progress' }
      ]
    });
    expect(bundle.languageGoals).toHaveLength(1);
    expect(bundle.languageChecks).toHaveLength(1);

    const parsed = reader.readBundle(bundle);
    expect(parsed.ok).toBe(true);
    expect(parsed.languageGoals).toHaveLength(1);
    expect(parsed.languageGoals[0].learner).toBe('blueheron7');
    expect(parsed.languageChecks).toHaveLength(1);
    expect(parsed.languageChecks[0].level).toBe(2);

    // Backward-compatible: older bundle without languageGoals reads cleanly
    const legacy = reader.makeBundle({ sessions: [], savedLocal: '2026-12-13T13:45:00-05:00' });
    expect(legacy.languageGoals).toBeUndefined();
    const parsedLegacy = reader.readBundle(legacy);
    expect(parsedLegacy.ok).toBe(true);
    expect(parsedLegacy.languageGoals).toEqual([]);
    expect(parsedLegacy.languageChecks).toEqual([]);
  });

  it('renders the interactive Language Goals panel and exports CSV in JSDOM', () => {
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>');
    openWindows.push(dom.window);
    const host = dom.window.document.getElementById('host');
    const goals = [];
    const checks = [];
    let exportedCsv = '';
    let exportedHtml = '';

    const rerender = () => lg.renderPanel(host, {
      learners: [{ key: 'blueheron7', label: 'BlueHeron7' }, { key: 'redfox2', label: 'RedFox2' }],
      activeLearner: 'blueheron7',
      goals,
      checks,
      today: '2026-12-13',
      onChange: rerender,
      onExportCsv: (csv) => { exportedCsv = csv; },
      onExportHtml: (html) => { exportedHtml = html; }
    });
    rerender();

    // Pick starter template 0 and add goal for BlueHeron7
    const tpl = host.querySelector('#lg-template');
    tpl.value = '0';
    tpl.dispatchEvent(new dom.window.Event('change'));
    expect(host.querySelector('#lg-student').value).toBe('blueheron7');
    host.querySelector('#lg-add-btn').click();

    expect(goals).toHaveLength(1);
    expect(goals[0].domain).toBe('Writing');
    expect(goals[0].keyUse).toBe('Explain');
    expect(goals[0].contentGoal).toContain('context clues');

    // Log a level-2 check-in
    host.querySelector('#lg-check-level').value = '2';
    host.querySelector('#lg-check-scaffold').value = 'Sentence starter';
    host.querySelector('#lg-log-btn').click();

    expect(checks).toHaveLength(1);
    expect(checks[0].level).toBe(2);
    expect(host.textContent).toContain('2 - Light scaffold');
    expect(host.querySelector('#lg-domain-summary').textContent).toContain('Writing: 1 goal (1 check-in)');
    expect(host.querySelector('#lg-filter-domain')).toBeTruthy();
    expect(host.querySelector('#lg-filter-student').value).toBe('blueheron7');
    expect(host.querySelector('.lg-history')).toBeTruthy();

    // Export CSV & zero-script printable HTML
    host.querySelector('#lg-export-csv').click();
    expect(exportedCsv).toContain('BlueHeron7,Writing,Explain');
    expect(exportedCsv).toContain('Sentence starter');

    host.querySelector('#lg-export-html').click();
    expect(exportedHtml).toContain("default-src 'none'; script-src 'none'");
    expect(exportedHtml).not.toContain('<script');
    expect(exportedHtml).toContain('BlueHeron7');
    expect(exportedHtml).toContain('Content:');
    expect(exportedHtml).toContain('Not a standardized ELP or WIDA score');

    // Delete individual check-in from history without deleting the goal
    host.querySelector('.lg-history button').click();
    expect(checks).toHaveLength(0);
    expect(goals).toHaveLength(1);
  });
});
