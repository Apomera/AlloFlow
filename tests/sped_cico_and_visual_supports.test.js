// @vitest-environment jsdom
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { React, baseProps, setupSymbolStudio } from './helpers/symbol_studio_harness.js';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const { createRoot } = require(path.resolve(ROOT, 'desktop/web-app/node_modules/react-dom/client'));
const act = React.act;

const scope = require(path.join(ROOT, 'packets_sel_scope_sequence.js'));

describe('Tier 3 Daily CICO & Re-Entry Companion (Breathe / SpEd)', () => {
  it('computes 0/1/2 period ratings, daily % goal met, multi-day trend, and pure inline SVG sparkline', () => {
    const cico = scope.CICO;
    expect(cico).toBeTruthy();
    expect(cico.GOAL_PRESETS.length).toBeGreaterThanOrEqual(4);
    expect(cico.BREATHE_STRATEGIES.map((s) => s.id)).toEqual([
      'windowOfTolerance', 'tipp', 'somaticReset', 'safety'
    ]);
    expect(Object.keys(cico.FAMILY_NOTES)).toEqual([
      'en', 'es', 'fr', 'pt', 'ar', 'so', 'sw', 'ht', 'vi', 'zh', 'ln', 'rw',
      'fa', 'rn', 'ps', 'uk', 'ru', 'hi', 'bn', 'ur', 'ne', 'ko', 'tl',
    ]);
    expect(cico.PPRA_GUARDRAIL).toMatch(/never a clinical/i);

    const cfg = cico.normalizeConfig({
      studentCode: 'Maple-7',
      date: '2026-12-28',
      targetPct: 80,
      goals: ['safe-body', 'respectful-comm', 'on-task-start'],
      periods: ['Morning', 'ELA', 'Math', 'Afternoon'],
      ratings: [
        [2, 2, 2], // 6/6
        [2, 1, 2], // 5/6
        [2, 2, 1], // 5/6
        [2, 2, 2]  // 6/6
      ],
      history: [
        { date: '2026-12-24', label: '12-24', earned: 16, possible: 24, pct: 67 },
        { date: '2026-12-26', label: '12-26', earned: 20, possible: 24, pct: 83 }
      ],
      reEntryPlan: {
        strategies: ['windowOfTolerance', 'tipp', 'somaticReset', 'safety'],
        familyLang: 'ar'
      }
    });

    const stats = cico.computeDailyStats(cfg);
    expect(stats.earned).toBe(22);
    expect(stats.possible).toBe(24);
    expect(stats.pct).toBe(92);
    expect(stats.goalMet).toBe(true);
    expect(stats.perGoal).toHaveLength(3);
    expect(stats.perPeriod).toHaveLength(4);

    const trend = cico.computeTrend(cfg);
    expect(trend.totalDays).toBe(3);
    expect(trend.daysMet).toBe(2);
    expect(trend.direction).toBe('improving');

    const svg = cico.buildTrendSvg(trend.points, 80);
    expect(svg).toContain('<svg ');
    expect(svg).toContain('<polyline ');
    expect(svg).toContain('<rect ');
    expect(svg).toContain('<circle ');
    expect(svg).toContain('Goal 80%');
    expect(svg).not.toMatch(/<script\b|style\s*=/i);
  });

  it('exports zero-script printable CICO & Re-Entry HTML (with 12-language RTL support), Behavior Lens/PLAAFP baseline summary, and formula-guarded CSV', () => {
    const cico = scope.CICO;
    const hostile = {
      studentCode: '=CMD|calc <script>alert(1)</script>',
      date: '2026-12-28',
      targetPct: 80,
      goals: [
        { id: 'g1', label: '=SUM(A1:A5) Safe Body' },
        { id: 'g2', label: '+2+3 Respectful Comm' },
        { id: 'g3', label: '-1+1 On-Task Start' }
      ],
      periods: ['Period 1', 'Period 2', 'Period 3'],
      ratings: [
        [2, 1, 2],
        [2, 2, 1],
        [1, 2, 2]
      ],
      history: [
        { date: '2026-12-27', label: '@EVIL', earned: 14, possible: 18, pct: 78, goalBreakdown: '  =HYPERLINK("http://x")' }
      ],
      reEntryPlan: {
        earlyCues: 'Pacing near door <img src=x onerror=alert(1)>',
        strategies: ['windowOfTolerance', 'tipp', 'somaticReset', 'safety'],
        adultRole: 'Resource Teacher',
        breakSignal: 'Tap green desk card',
        safeSpot: 'Quiet Corner',
        resetMinutes: 5,
        reEntrySteps: ['Quiet greeting', 'Pick 1 starter step'],
        familyLang: 'ar'
      }
    };

    // 1. Zero-script printable HTML export
    const html = cico.buildPrintableHtml(hostile);
    expect(html).toContain("script-src 'none'");
    expect(html).toContain("connect-src 'none'");
    expect(html).not.toMatch(/<script\b/i);
    expect(html).not.toMatch(/<[a-z][^>]*\son[a-z]+\s*=/i);
    expect(html).toContain('dir="rtl"');
    expect(html).toContain('lang="ar"');
    expect(html).toContain('bilingual-grid');
    expect(html).toContain('Window of Tolerance');
    expect(html).toContain('TIPP');
    expect(html).toContain('Somatic Reset');
    expect(html).toContain('Safe Spot');
    expect(html).toContain('<svg ');
    expect(html).not.toContain('<img src=x onerror=alert(1)>');
    expect(html).toContain('&lt;img src=x onerror=alert(1)&gt;');

    // Verify all 12 languages generate valid zero-script HTML
    for (const lang of scope.listLanguages()) {
      const langHtml = cico.buildPrintableHtml({
        studentCode: 'Pine-3',
        reEntryPlan: { familyLang: lang.code }
      });
      expect(langHtml, `lang=${lang.code}`).toContain("script-src 'none'");
      expect(langHtml, `lang=${lang.code}`).not.toMatch(/<script\b/i);
      if (lang.code === 'ar') expect(langHtml).toContain('dir="rtl"');
    }

    // 2. Plain-language behavioral baseline summary (Behavior Lens / PLAAFP)
    const summary = cico.buildBaselineSummary(hostile);
    expect(summary).toContain('BEHAVIOR LENS / PLAAFP');
    expect(summary).toContain('Window of Tolerance');
    expect(summary).toContain('Safe Spot');
    expect(summary).toContain('Daily Goal Target: 80%');
    expect(summary).toMatch(/never a clinical/i);

    // 3. Formula-injection-guarded CSV export (normalizeCicoConfig trims leading spaces, then csvFormulaGuard protects)
    expect(cico.normalizeConfig(hostile).history[0].goalBreakdown).toBe('=HYPERLINK("http://x")');
    const csv = cico.buildTrendCsv(hostile);
    expect(csv).toContain('"StudentCode","DayLabel","Date","TargetPct","EarnedPoints","PossiblePoints","DailyPct","GoalMet","GoalBreakdown","BreatheStrategies"');
    expect(csv).toContain('"\'@EVIL"');
    expect(csv).toContain('"\'=HYPERLINK(""http://x"")"');
    expect(csv).not.toMatch(/(?:^|,)"\s*[=+\-@]/m);
    expect(cico.csvFormulaGuard('=1+1')).toBe('"\'=1+1"');
    expect(cico.csvFormulaGuard('+SUM(A1)')).toBe('"\'+SUM(A1)"');
    expect(cico.csvFormulaGuard('-2+3')).toBe('"\'-2+3"');
    expect(cico.csvFormulaGuard('@CMD')).toBe('"\'@CMD"');
    expect(cico.csvFormulaGuard(' \t=1+1')).toBe('"\' \t=1+1"');
  });

  it('mounts interactive CICO companion cleanly in packets-sel.html with strict CSP (zero inline style attributes) and preserves #file-count', () => {
    const html = fs.readFileSync(path.join(ROOT, 'packets-sel.html'), 'utf8');
    expect(html).toContain('id="sel-cico-fold"');
    expect(html).toContain('id="sel-cico-companion"');
    expect(html).toContain('<span id="file-count">eighteen</span>');
    expect(html).toContain("style-src 'self'");

    const host = document.createElement('div');
    document.body.appendChild(host);
    const inst = scope.mountCico(host);
    expect(host.querySelector('[data-cico-companion="true"]')).toBeTruthy();
    expect(host.querySelectorAll('[style]').length).toBe(0); // Strict style-src 'self' compliance!
    expect(host.querySelector('#cico-trend-svg svg')).toBeTruthy();

    // Update a period rating from 2 to 0 and verify live daily % recalculates
    const firstRate = host.querySelector('select[data-cico-rate-p="0"][data-cico-rate-g="0"]');
    expect(firstRate).toBeTruthy();
    firstRate.value = '0';
    firstRate.dispatchEvent(new Event('change', { bubbles: true }));
    expect(host.querySelector('#cico-daily-summary').textContent).toContain('46 / 48');

    // Log today's day into multi-day trend
    host.querySelector('#cico-log-day').click();
    expect(host.querySelector('#cico-status').textContent).toMatch(/Logged .* to multi-day CICO trend/i);

    inst.destroy();
    host.remove();
  });
});

describe('Autism / SpEd Classroom Visual Supports & Functional Task-Analysis Builder (Symbol Studio)', () => {
  let SymbolStudio;
  let vs;
  let host;
  let root;

  beforeAll(() => {
    SymbolStudio = setupSymbolStudio().SymbolStudio;
    vs = window.AlloModules.SymbolStudioVisualSupports;
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  });

  beforeEach(() => {
    localStorage.clear();
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
  });

  afterEach(async () => {
    if (root) {
      await act(async () => { root.unmount(); });
      root = null;
    }
    host?.remove();
    vi.restoreAllMocks();
  });

  it('exports crisp zero-script printable HTML for all 4 turnkey SpEd/Beach classroom visual supports', () => {
    expect(vs).toBeTruthy();
    expect(window.AlloModules.SymbolStudioInternals.VisualSupports).toBe(vs);
    expect(vs.LANGUAGES.map((l) => l.code)).toEqual(['en', 'es', 'fr', 'pt', 'ar', 'so']);
    expect(vs.PROMPT_LEVELS.map((p) => p.code)).toEqual(['I', 'V', 'G', 'M', 'PP', 'FP']);
    expect(vs.TASK_ANALYSIS_TEMPLATES.map((t) => t.id)).toEqual(
      expect.arrayContaining(['handwashing', 'cafeteria-tray', 'chromebook-login', 'morning-arrival', 'backpack-packing'])
    );

    // 1. First-Then Board (all 6 languages, RTL Arabic, inline SVG icons, XSS escaped)
    for (const lang of vs.LANGUAGES) {
      const ftHtml = vs.buildFirstThenHtml({
        studentCode: 'Oak-2',
        firstLabel: 'Math Worksheet <script>x</script>',
        thenLabel: 'Lego Time',
        language: lang.code
      });
      expect(ftHtml).toContain("script-src 'none'");
      expect(ftHtml).toContain("connect-src 'none'");
      expect(ftHtml).not.toMatch(/<script\b/i);
      expect(ftHtml).toContain('<svg ');
      expect(ftHtml).toContain('Math Worksheet &lt;script&gt;x&lt;/script&gt;');
      const expectedFirst = lang.first.replace(/'/g, '&#39;');
      expect(ftHtml).toContain(expectedFirst);
      if (lang.code === 'ar') expect(ftHtml).toContain('dir="rtl"');
    }

    // 2. Daily Visual Schedule (4-8 ordered steps + check-off boxes)
    const schedHtml = vs.buildScheduleHtml({
      studentCode: 'Oak-2',
      title: 'Room 104 Daily Schedule',
      steps: vs.SCHEDULE_PRESETS[0].steps
    });
    expect(schedHtml).toContain("script-src 'none'");
    expect(schedHtml).not.toMatch(/<script\b/i);
    expect(schedHtml).toContain('6 Steps');
    expect(schedHtml).toContain('class="box"');
    expect(schedHtml).toContain('<svg ');

    // 3. 5-Star & 10-Token Economy Board
    for (const count of [5, 10]) {
      const tokHtml = vs.buildTokenEconomyHtml({
        studentCode: 'Oak-2',
        tokenCount: count,
        earned: 3,
        rewardLabel: 'Sensory Swing',
        goalLabel: 'Calm transitions'
      });
      expect(tokHtml).toContain("script-src 'none'");
      expect(tokHtml).not.toMatch(/<script\b/i);
      expect(tokHtml).toContain(`${count}-Token Board`);
      expect(tokHtml).toContain('Sensory Swing');
      expect((tokHtml.match(/class="slot(?:\s|")/g) || []).length).toBe(count);
      expect((tokHtml.match(/class="tok"/g) || []).length).toBe(count);
    }

    // 4. Functional Life-Skills Task-Analysis Data Sheet (I / V / G / M / PP / FP + trial columns + % Independent)
    const tpl = vs.TASK_ANALYSIS_TEMPLATES.find((t) => t.id === 'handwashing');
    const taHtml = vs.buildTaskAnalysisHtml({
      studentCode: 'Oak-2',
      title: tpl.title,
      chaining: tpl.chaining,
      steps: tpl.steps,
      trialDates: ['Mon 12/28', 'Tue 12/29', 'Wed 12/30'],
      grid: [
        ['I', 'I', 'I'],
        ['V', 'I', 'I'],
        ['G', 'V', 'I'],
        ['M', 'G', 'I'],
        ['PP', 'I', 'I'],
        ['FP', 'I', 'I'],
        ['I', 'I', 'I'],
        ['I', 'I', 'I']
      ]
    });
    expect(taHtml).toContain("script-src 'none'");
    expect(taHtml).not.toMatch(/<script\b/i);
    expect(taHtml).toContain('Prompt-Level Key:');
    expect(taHtml).toContain('<strong>I</strong> = Independent');
    expect(taHtml).toContain('<strong>FP</strong> = Full Physical');
    expect(taHtml).toContain('Mon 12/28');
    expect(taHtml).toContain('3/8 (38%)');
    expect(taHtml).toContain('8/8 (100%)');
  });

  it('opens Visual Supports & Task Analysis interactively in SymbolStudio, switches all 4 tools, and updates Task-Analysis % Independent live', async () => {
    const draftStorage = {
      read: async () => null,
      write: async (_id, data) => ({ version: 1, updatedAt: Date.now(), payload: data }),
      remove: async () => true
    };
    const flush = async (fn) => act(async () => {
      if (fn) fn();
      for (let i = 0; i < 20; i++) await Promise.resolve();
    });

    await flush(() => {
      root.render(React.createElement(SymbolStudio, baseProps({ initialTab: 'quickboards', draftStorage })));
    });

    // Launch from Quick Boards banner (avoid `&` inside CSS attribute selector due to jsdom/nwsapi nesting parser bug)
    const openBtn = host.querySelector('[data-visual-supports-launcher="true"] button');
    expect(openBtn).toBeTruthy();
    expect(openBtn.getAttribute('aria-label')).toBe('Open Visual Supports & Task Analysis');
    await flush(() => { openBtn.click(); });

    expect(host.querySelector('[data-visual-supports-panel="true"]')).toBeTruthy();
    expect(host.querySelector('[data-vs-section="firstthen"]')).toBeTruthy();

    // Switch to Daily Visual Schedule
    await flush(() => { host.querySelector('button[data-vs-tool="schedule"]').click(); });
    expect(host.querySelector('[data-vs-section="schedule"]')).toBeTruthy();

    // Switch to 5/10-Token Economy Board & toggle to 10-Token Board
    await flush(() => { host.querySelector('button[data-vs-tool="token"]').click(); });
    expect(host.querySelector('[data-vs-section="token"]')).toBeTruthy();
    const tenBtn = Array.from(host.querySelectorAll('button')).find((b) => b.textContent === '10-Token Board');
    await flush(() => { tenBtn.click(); });
    expect(host.querySelectorAll('button[aria-label^="Visual token slot"]').length).toBe(10);

    // Switch to Functional Life-Skills Task-Analysis Data Sheet & pick Chromebook Login template
    await flush(() => { host.querySelector('button[data-vs-tool="taskanalysis"]').click(); });
    expect(host.querySelector('[data-vs-section="taskanalysis"]')).toBeTruthy();
    await flush(() => { host.querySelector('button[data-ta-template="chromebook-login"]').click(); });

    const step1Trial1 = host.querySelector('select[aria-label="Step 1 Trial 1 prompt level"]');
    expect(step1Trial1).toBeTruthy();
    await flush(() => {
      Object.getOwnPropertyDescriptor(Object.getPrototypeOf(step1Trial1), 'value').set.call(step1Trial1, 'I');
      step1Trial1.dispatchEvent(new Event('change', { bubbles: true }));
    });
    expect(host.querySelector('[data-ta-summary="true"]').textContent).toContain('Trial 1 14%');

    // Verify Visual Supports launcher also renders on the Sequences (schedule) tab
    await flush(() => { host.querySelector('#ss-tab-schedule').click(); });
    const schedOpenBtn = host.querySelector('[data-visual-supports-launcher="schedule"] button');
    expect(schedOpenBtn).toBeTruthy();
    expect(schedOpenBtn.getAttribute('aria-label')).toBe('Open Visual Supports & Task Analysis');
  }, 15000);

  it('keeps all 4 owned browser deliverables byte-synchronized across all desktop mirror targets', () => {
    const deliverables = [
      'packets_sel_scope_sequence.js',
      'packets-sel.html',
      'packets-sel.js',
      'symbol_studio_module.js'
    ];
    const mirrors = [
      'desktop/web-app/public',
      'desktop/web-app/build',
      'desktop/app-build'
    ].filter((dir) => fs.existsSync(path.join(ROOT, dir)));
    expect(mirrors.length).toBeGreaterThanOrEqual(2);
    for (const file of deliverables) {
      const src = fs.readFileSync(path.join(ROOT, file));
      for (const dir of mirrors) {
        const dest = path.join(ROOT, dir, file);
        expect(fs.existsSync(dest), `missing mirror ${dir}/${file}`).toBe(true);
        expect(fs.readFileSync(dest).equals(src), `drift in ${dir}/${file}`).toBe(true);
      }
    }
  });
});
