// 2026-12-13: Sprint 1 verification — Workspace /a/macros/<domain>/s/.../exec URL parity,
// 22-language UI parity, visible "Teach first" card, "What Packets is based on" research page,
// and Math Intervention Studio upgrades + math-work/1 results ingestion.
import { afterEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const resultsReader = require('../packets_results_reader.js');
const mathEvidence = require('../dev-tools/math-di-studio/evidence.js');
const mathLessons = require('../dev-tools/math-di-studio/lessons.cjs');
const mathProbes = require('../dev-tools/math-di-studio/probes.cjs');

const read = (p) => readFileSync(p, 'utf8');
const opened = [];
afterEach(() => { while (opened.length) { try { opened.pop().close(); } catch (_) {} } });

describe('Sprint 1a: Workspace Apps Script URL parity and 22-language UI drift fixes', () => {
  const WORKSPACE_URL = 'https://script.google.com/a/macros/school.edu/s/AKfycb1234567890_abc-DEF/exec';
  const STANDARD_URL = 'https://script.google.com/macros/s/AKfycb1234567890_abc-DEF/exec';
  const BAD_URL = 'https://script.google.com/a/macros/school.edu/evil/exec';

  it('accepts Workspace /a/macros/<domain>/s/.../exec across AlloFlow sources and compiled modules', () => {
    const files = [
      'AlloFlowANTI.txt',
      'desktop/web-app/src/App.jsx',
      'view_project_settings_source.jsx',
      'view_project_settings_module.js',
      'school_rewards_source.jsx',
      'school_rewards_module.js',
      'admin_hub_source.jsx',
      'admin_hub_module.js',
    ];
    for (const file of files) {
      const src = read(file);
      expect(src, file).toContain('a\\/macros\\/[A-Za-z0-9.-]+\\/');
    }
    const re = /^\/(?:a\/macros\/[A-Za-z0-9.-]+\/|macros\/)s\/[A-Za-z0-9_-]+\/exec$/;
    expect(re.test(new URL(WORKSPACE_URL).pathname)).toBe(true);
    expect(re.test(new URL(STANDARD_URL).pathname)).toBe(true);
    expect(re.test(new URL(BAD_URL).pathname)).toBe(false);
    expect(re.test('/a/macros/school.edu/s/abc/dev')).toBe(false);
  });

  it('exposes all 22 languages in packets-results.html, packets-playlist.js, and packets-read-along.html', () => {
    const added8 = ['uk', 'ru', 'hi', 'bn', 'ur', 'ne', 'ko', 'tl'];
    const nonEn22 = ['es', 'pt', 'fr', 'ar', 'so', 'ln', 'rw', 'zh', 'vi', 'ps', 'fa', 'ht', 'sw', 'rn', ...added8];

    const resDoc = new JSDOM(read('packets-results.html')).window.document;
    const resVals = [...resDoc.querySelectorAll('#f-report-lang option')].map((o) => o.value);
    expect(resVals).toContain('');
    for (const code of nonEn22) expect(resVals, 'packets-results.html ' + code).toContain(code);

    const raDoc = new JSDOM(read('packets-read-along.html')).window.document;
    const raVals = [...raDoc.querySelectorAll('#f-lang option')].map((o) => o.value);
    for (const code of added8) expect(raVals, 'packets-read-along.html ' + code).toContain(code);

    const plSrc = read('packets-playlist.js');
    for (const code of added8) expect(plSrc, 'packets-playlist.js ' + code).toContain(code);
  });
});

describe('Sprint 1b: Visible "Teach first" card (Spec 1)', () => {
  it.each([
    ['packets-make.html', 'print-di-script', 'Teacher script'],
    ['packets-vocab.html', 'print-vocab-di-script', 'Teacher script'],
    ['packets-maze.html', 'print-maze-di-script', 'Teacher script'],
    ['packets-math-practice.html', 'view-di-script', 'Teacher script'],
    ['packets-manipulatives.html', 'view-di-script', 'Teacher script'],
  ])('renders #teach-first-bar above .output-picker in %s, clicks through, and hides in Check mode', async (file, srcId, label) => {
    const dom = new JSDOM(read(file), { url: 'https://packets.test/' + file, runScripts: 'outside-only' });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.eval(read('packets-page.js'));
    const bar = d.getElementById('teach-first-bar');
    const picker = d.querySelector('.output-picker');
    const save = d.getElementById('save');
    const src = d.getElementById(srcId);
    expect(bar).toBeTruthy();
    expect(picker).toBeTruthy();
    expect(src).toBeTruthy();
    // Inserted directly above .output-picker
    expect(bar.nextElementSibling).toBe(picker);
    const btn = d.getElementById('teach-first-script');
    expect(btn.textContent).toBe(label);

    // Hidden while save or source is hidden; visible when both unhide
    save.hidden = false;
    src.hidden = false;
    await Promise.resolve();
    expect(bar.hidden).toBe(false);
    expect(btn.hidden).toBe(false);
    let clicks = 0;
    src.addEventListener('click', () => { clicks++; });
    btn.click();
    expect(clicks).toBe(1);

    // Hides automatically when source button hides (e.g. Check mode)
    src.hidden = true;
    await Promise.resolve();
    expect(bar.hidden).toBe(true);
  });
});

describe('Sprint 1b: "What Packets is based on" research page (Spec 10)', () => {
  it('enforces strict CSP, honest framing, verified WWC EL ratings, and zero forbidden or British words', () => {
    const html = read('packets-research.html');
    const doc = new JSDOM(html).window.document;
    const csp = doc.querySelector('meta[http-equiv="Content-Security-Policy"]').getAttribute('content');
    expect(csp).toContain("default-src 'none'");
    expect(csp).toContain("connect-src 'none'");
    expect(doc.querySelectorAll('style')).toHaveLength(0);
    expect([...doc.querySelectorAll('script')].every((s) => s.getAttribute('src') === 'packets-page.js' && !s.textContent.trim())).toBe(true);
    expect(html.split('AlloFlow Packets').length - 1).toBe(1);
    expect(doc.getElementById('product-name').textContent).toBe('AlloFlow Packets');
    expect(html).toContain('Packets itself has not been studied.');
    expect(html).toContain('Designed for use with teacher instruction.');
    expect(html).toContain('Informal check. Not a standardized test.');
    expect(html).not.toMatch(/evidence-based|research-proven|WWC approved/i);
    expect(html).not.toMatch(/practis|standardis|licence|colour|\bmarking\b|\bmarked\b|\btick(?:ed|s)?\b|USB stick|\bwhilst\b|\bmaths\b|favour|behaviour|\bcentre\b/i);
    // Verified WWC 2014 English Learners practice guide evidence tiers
    expect(html).toContain('Rec 3 Structured written language opportunities (Minimal)');
    expect(html).toContain('Rec 4 Small-group literacy &amp; ELD intervention (Moderate)');
    // Honest gap disclosure
    expect(html).toContain('Comprehension strategy instruction');
    expect(html).toContain('Multisyllabic / long-word decoding');
    // Headings never skip levels
    const levels = [...doc.querySelectorAll('h1,h2,h3,h4,h5,h6')].map((n) => Number(n.tagName[1]));
    expect(levels[0]).toBe(1);
    expect(levels.filter((l) => l === 1)).toEqual([1]);
    levels.forEach((l, i) => { if (i) expect(l - levels[i - 1]).toBeLessThanOrEqual(1); });
  });
});

describe('Sprint 1b: Math Intervention Studio upgrades & math-work/1 reader (Spec 8)', () => {
  it('supports editable readyTarget (3..5, default 4) in MathEvidence plan and serialize/restore', () => {
    const lessons = mathLessons.map((l) => ({ ...l, ...mathProbes(l.id), key: l.id + '-k' }));
    const l = lessons[0];
    const p = mathEvidence.fresh(l);
    p.probes.fill(1);
    p.demo = 'alone';
    const vals3of5 = l.items.slice(0, 5).map((x, i) => x.n + (i < 2 ? 1 : 0));
    mathEvidence.add(p, mathEvidence.decodeAttempt(l, ['check', 'paper', '2026-12-10', '', vals3of5, 0]));
    // Default target (4): 3 of 5 asks to reteach
    expect(mathEvidence.plan(l, p, lessons, '2026-12-12').kind).toBe('support');
    // Teacher sets readyTarget = 3: 3 of 5 advances to delayed review
    expect(mathEvidence.plan(l, p, lessons, '2026-12-12', { readyTarget: 3 }).kind).toBe('review');
    // Round-trip serialization preserves readyTarget and rejects out-of-range targets
    const all = lessons.map((x, idx) => (idx === 0 ? p : mathEvidence.fresh(x)));
    const profile = { series: 'a'.repeat(32), match: '', readyTarget: 5 };
    const saved = mathEvidence.serialize(lessons, all, profile, 0);
    expect(saved.readyTarget).toBe(5);
    const restored = mathEvidence.restore(lessons, saved);
    expect(restored.profile.readyTarget).toBe(5);
    expect(() => mathEvidence.restore(lessons, { ...saved, readyTarget: 2 })).toThrow();
    // Older records without readyTarget restore cleanly
    const legacyRecord = { ...saved };
    delete legacyRecord.readyTarget;
    expect(mathEvidence.restore(lessons, legacyRecord).profile.readyTarget).toBeUndefined();
  });

  it('defaults the lesson planner teach preset to include 1 cumulative review item and removes Pilot rule wording', () => {
    expect(read('dev-tools/math-di-studio/lesson_planner.js')).toContain('const patterns={teach:[2,2,1,1]');
    const teacherJs = read('dev-tools/math-di-studio/teacher.js');
    expect(teacherJs).not.toContain('Pilot rule');
    expect(teacherJs).toContain('id="ready-target"');
  });

  it('ingests math-work/1 JSON and saved HTML snapshots in packets_results_reader.js as observational practice', async () => {
    const sample = {
      format: 'math-work/1',
      code: 'bridge-a',
      version: 1,
      support: 'guided',
      name: 'BlueJay',
      date: '2026-12-12',
      example: [],
      rows: [
        { answer: '13', steps: '8 + 2 = 10, 10 + 3 = 13', help: false, tools: ['mat'], parts: [], mat: [] },
        { answer: '14', steps: '', help: true, tools: ['prompts'], parts: [], mat: [] },
        { answer: '', steps: '', help: false, tools: [], parts: [], mat: [] },
      ],
    };
    const rJson = await resultsReader.read(JSON.stringify(sample), { name: 'bridge-work.json', lastModified: Date.now() });
    expect(rJson.ok).toBe(true);
    expect(rJson.sessions).toHaveLength(1);
    const s = rJson.sessions[0];
    expect(s.learner).toBe('BlueJay');
    expect(s.mode).toBe('practice');
    expect(s.summary.done).toBe(2);
    expect(s.summary.attempted).toBe(0); // observational: never fabricates graded right/wrong accuracy
    expect(s.byActivity[0]).toMatchObject({ activity: 'math_studio_worksheet', strand: 'visual_math', items: 2 });

    const htmlSnapshot = '<!doctype html><html><body><template id="math-work">' + JSON.stringify(sample) + '</template></body></html>';
    const rHtml = await resultsReader.read(htmlSnapshot, { name: 'My-math.html', lastModified: Date.now() });
    expect(rHtml.ok).toBe(true);
    expect(rHtml.sessions[0].learner).toBe('BlueJay');
    expect(rHtml.sessions[0].summary.done).toBe(2);
  });
});
