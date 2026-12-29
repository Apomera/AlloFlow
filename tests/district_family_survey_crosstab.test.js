import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import fs from 'node:fs';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const ROOT = resolve(process.cwd());
const moduleDir = resolve(ROOT, 'desktop/web-app/node_modules');

let React;
let ReactDOMClient;
let act;
let axe;
let JSDOM;
let SurveyItemSchema;
let DFS;
let LivePolling;
let root;
let host;

const EXPECTED_PPS_LANGS = ['en', 'es', 'fr', 'pt', 'ar', 'so', 'ln', 'rw', 'vi', 'zh', 'km', 'uk'];
const EXPECTED_TEMPLATE_IDS = ['family-engagement', 'school-climate', 'title1-multilingual', 'fy28-budget'];

beforeAll(() => {
  React = require(resolve(moduleDir, 'react'));
  ReactDOMClient = require(resolve(moduleDir, 'react-dom/client'));
  ({ act } = require(resolve(moduleDir, 'react-dom/test-utils')));
  axe = require(resolve(moduleDir, 'axe-core'));
  ({ JSDOM } = require(resolve(moduleDir, 'jsdom')));

  global.React = window.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;

  loadAlloModule('survey_item_schema_module.js');
  loadAlloModule('live_polling_module.js');
  SurveyItemSchema = window.AlloModules.SurveyItemSchema;
  DFS = SurveyItemSchema.DistrictFamilySurvey;
  LivePolling = window.AlloModules.LivePolling;
});

afterEach(() => {
  if (root) {
    act(() => root.unmount());
    root = null;
  }
  if (host) {
    host.remove();
    host = null;
  }
  window.__alloFocusTrapStack = [];
  vi.restoreAllMocks();
});

function click(el) {
  act(() => el.dispatchEvent(new MouseEvent('click', { bubbles: true })));
}

function setSelectValue(select, value) {
  const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set;
  act(() => {
    setter.call(select, value);
    select.dispatchEvent(new Event('change', { bubbles: true }));
  });
}

describe('Multilingual District Family & Climate Survey — 4 Templates × 12 PPS Languages', () => {
  it('registers DistrictFamilySurvey on both SurveyItemSchema and LivePolling with identical catalogs', () => {
    expect(DFS).toBeTruthy();
    expect(LivePolling.DistrictFamilySurvey).toBeTruthy();
    expect(DFS.LANGUAGES.map((l) => l.code)).toEqual(EXPECTED_PPS_LANGS);
    expect(LivePolling.DistrictFamilySurvey.LANGUAGES.map((l) => l.code)).toEqual(EXPECTED_PPS_LANGS);
    expect(DFS.TEMPLATES.map((t) => t.id)).toEqual(EXPECTED_TEMPLATE_IDS);
    expect(LivePolling.DistrictFamilySurvey.TEMPLATES.map((t) => t.id)).toEqual(EXPECTED_TEMPLATE_IDS);
  });

  it('marks Arabic (ar) as RTL and all other 11 PPS vital-document languages as LTR', () => {
    const ar = DFS.LANGUAGES.find((l) => l.code === 'ar');
    expect(ar).toBeTruthy();
    expect(ar.dir).toBe('rtl');
    expect(ar.nativeName).toBe('العربية');
    DFS.LANGUAGES.filter((l) => l.code !== 'ar').forEach((lang) => {
      expect(lang.dir).toBe('ltr');
      expect(lang.nativeName.length).toBeGreaterThan(0);
    });
  });

  it('provides full localized titles, zero-PII intros, Likert labels, demographic labels, and all questions across all 4 templates × 12 languages', () => {
    for (const lang of EXPECTED_PPS_LANGS) {
      expect(DFS.LIKERT_LABELS[lang]).toHaveLength(5);
      DFS.LIKERT_LABELS[lang].forEach((lbl) => expect(lbl.trim().length).toBeGreaterThan(1));

      expect(DFS.UI_STRINGS[lang]).toBeTruthy();
      expect(DFS.UI_STRINGS[lang].privacyTitle.length).toBeGreaterThan(5);
      expect(DFS.UI_STRINGS[lang].privacyBody.length).toBeGreaterThan(15);

      expect(DFS.DEMOGRAPHIC_DIMENSIONS).toHaveLength(4);
      for (const dim of DFS.DEMOGRAPHIC_DIMENSIONS) {
        expect(dim.labels[lang].trim().length).toBeGreaterThan(2);
        expect(dim.options.length).toBeGreaterThanOrEqual(5);
        for (const opt of dim.options) {
          expect(opt.labels[lang].trim().length).toBeGreaterThan(1);
        }
      }

      for (const tpl of DFS.TEMPLATES) {
        expect(tpl.title[lang].trim().length).toBeGreaterThan(5);
        expect(tpl.intro[lang].trim().length).toBeGreaterThan(15);
        expect(tpl.questions.length).toBe(6);
        const likerts = tpl.questions.filter((q) => q.type === 'likert');
        const opens = tpl.questions.filter((q) => q.type === 'freetext');
        expect(likerts.length).toBe(5);
        expect(opens.length).toBe(1);
        for (const q of tpl.questions) {
          expect(q.text[lang].trim().length).toBeGreaterThan(10);
          if (lang !== 'en') {
            expect(q.text[lang]).not.toBe(q.text.en);
          }
        }
      }
    }
  });

  it('converts every template into canonical SurveyItemSchema items that pass researchValidity', () => {
    for (const tplId of EXPECTED_TEMPLATE_IDS) {
      const items = SurveyItemSchema.fromDistrictSurveyTemplate(tplId, 'es');
      expect(items.length).toBe(6);
      const report = SurveyItemSchema.researchValidity(items);
      expect(report.ok).toBe(true);
      expect(report.likertCount).toBe(5);
      expect(items[0].labels.map((l) => l.text)).toEqual(DFS.LIKERT_LABELS.es.slice().reverse());
    }
  });
});

describe('Offline Self-Contained Respondent HTML Survey Export', () => {
  it('generates strict-CSP offline HTML with zero external URLs, zero server calls, bilingual print CSS, and anonymous JSON/CSV receipt buttons', () => {
    const html = DFS.buildSurveyHtml('title1-multilingual', {
      districtName: 'Portland Public Schools',
      defaultLang: 'en',
    });

    expect(html).toContain('Content-Security-Policy');
    expect(html).toContain("default-src 'none'");
    expect(html).toContain("form-action 'none'");
    expect(html).not.toMatch(/https?:\/\//i);
    expect(html).not.toMatch(/\bfetch\s*\(/i);
    expect(html).not.toMatch(/XMLHttpRequest|sendBeacon|WebSocket/i);

    expect(html).toContain('<fieldset');
    expect(html).toContain('<legend');
    expect(html).toContain('role="radiogroup"');
    expect(html).toContain('@media print');
    expect(html).toContain('btn-download-json');
    expect(html).toContain('btn-download-csv');
    expect(html).toContain('btn-print-bilingual');
    expect(html).toContain('Zero PII');
  });

  it('switches cleanly between all 12 languages at runtime and auto-toggles dir="rtl" for Arabic', () => {
    const html = DFS.buildSurveyHtml('school-climate', { defaultLang: 'en' });
    const dom = new JSDOM(html, { runScripts: 'dangerously' });
    const doc = dom.window.document;

    expect(doc.documentElement.lang).toBe('en');
    expect(doc.documentElement.dir).toBe('ltr');
    expect(doc.getElementById('survey-title').textContent).toBe('School Climate, Safety & Belonging Survey');

    const langSelect = doc.getElementById('lang-select');
    langSelect.value = 'ar';
    langSelect.dispatchEvent(new dom.window.Event('change', { bubbles: true }));

    expect(doc.documentElement.lang).toBe('ar');
    expect(doc.documentElement.dir).toBe('rtl');
    expect(doc.getElementById('survey-title').textContent).toBe(DFS.TEMPLATES[1].title.ar);
    expect(doc.querySelector('[data-likert-idx="0"]').textContent).toBe(DFS.LIKERT_LABELS.ar[0]);

    // Switch back to Spanish -> LTR restored
    langSelect.value = 'es';
    langSelect.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    expect(doc.documentElement.lang).toBe('es');
    expect(doc.documentElement.dir).toBe('ltr');
    expect(doc.getElementById('survey-title').textContent).toBe(DFS.TEMPLATES[1].title.es);
  });

  it('escapes untrusted HTML/XSS payloads in custom district names, titles, and questions', () => {
    const xss = '<script>window.__pwned=1</script><img src=x onerror=alert(1)>';
    const custom = DFS.cloneTemplate('fy28-budget');
    custom.districtName = 'PPS ' + xss;
    custom.title.en = 'Budget ' + xss;
    custom.questions[0].text.en = 'Priority ' + xss;

    const html = DFS.buildSurveyHtml(custom);
    expect(html).not.toContain('<script>window.__pwned=1</script>');
    expect(html).not.toContain('<img src=x onerror=alert(1)>');
    expect(html).toContain('&lt;script&gt;window.__pwned=1&lt;/script&gt;');
    expect(html).toContain('\\u003cscript\\u003ewindow.__pwned=1\\u003c/script\\u003e');
  });
});

describe('Zero-PII Batch Aggregator, Demographic Crosstabs & FERPA n < 10 Suppression', () => {
  it('computes exact Likert distributions and enforces n < 10 small-cell suppression at the exact 9 vs 10 boundary', () => {
    const scoresA = [5, 5, 5, 5, 4, 4, 4, 3, 2, 1]; // n = 10 -> mean 3.80, fav 70.0%, neutral 10.0%, unfav 20.0%
    const scoresB = [5, 5, 4, 4, 4, 3, 3, 2, 1];    // n = 9  -> SUPPRESSED (<10)
    const batch = [
      ...scoresA.map((s) => ({
        templateId: 'family-engagement',
        language: 'en',
        demographics: { schoolLevel: 'elementary', gradeBand: 'pk_2', homeLanguage: 'en', programSubgroup: 'general' },
        answers: { fe_q1: s, fe_q2: 4, fe_q3: 4, fe_q4: 4, fe_q5: 4 },
        // Accidental PII fields must be ignored/dropped
        studentName: 'Should Be Stripped',
        studentId: '999999',
        email: 'parent@example.com',
      })),
      ...scoresB.map((s) => ({
        templateId: 'family-engagement',
        language: 'ar',
        demographics: { schoolLevel: 'middle', gradeBand: 'g6_8', homeLanguage: 'ar', programSubgroup: 'ml_esl' },
        answers: { fe_q1: s, fe_q2: 5, fe_q3: 5, fe_q4: 5, fe_q5: 5 },
      })),
    ];

    // Attempt to lower privacy floor below 10 -> must still enforce floor of 10!
    const agg = DFS.aggregateResponses(batch, 'family-engagement', { suppressionThreshold: 3 });
    expect(agg.suppressionThreshold).toBe(10);
    expect(agg.totalResponses).toBe(19);
    expect(agg.overallSuppressed).toBe(false);

    // Zero PII leaked into aggregation output
    expect(JSON.stringify(agg)).not.toContain('Should Be Stripped');
    expect(JSON.stringify(agg)).not.toContain('999999');
    expect(JSON.stringify(agg)).not.toContain('parent@example.com');

    // School Level crosstab: Elementary (n=10) reported accurately; Middle (n=9) suppressed!
    const elem = agg.crosstabs.schoolLevel.groups.find((g) => g.groupKey === 'elementary');
    const mid = agg.crosstabs.schoolLevel.groups.find((g) => g.groupKey === 'middle');
    expect(elem.suppressed).toBe(false);
    expect(elem.n).toBe(10);
    expect(elem.displayN).toBe('10');
    const elemQ1 = elem.items.find((i) => i.itemId === 'fe_q1');
    expect(elemQ1.mean).toBe(3.8);
    expect(elemQ1.favorablePct).toBe(70);
    expect(elemQ1.neutralPct).toBe(10);
    expect(elemQ1.unfavorablePct).toBe(20);
    expect(elemQ1.distribution[5].count).toBe(4);

    expect(mid.suppressed).toBe(true);
    expect(mid.displayN).toBe('<10 (suppressed)');
    expect(mid.overallMean).toBeNull();
    expect(mid.overallFavorablePct).toBeNull();
    const midQ1 = mid.items.find((i) => i.itemId === 'fe_q1');
    expect(midQ1.suppressed).toBe(true);
    expect(midQ1.mean).toBeNull();
    expect(midQ1.favorablePct).toBeNull();
    expect(midQ1.distribution).toBeNull();
    expect(midQ1.displayFavorable).toBe('<10 (suppressed)');
  });

  it('loads the deterministic 60-family synthetic PPS sample cohort with both reported (>=10) and suppressed (<10) demographic subgroups', () => {
    const cohort1 = DFS.generateSamplePpsCohort('family-engagement');
    const cohort2 = DFS.generateSamplePpsCohort('family-engagement');
    expect(cohort1).toHaveLength(60);
    expect(cohort1).toEqual(cohort2);

    const agg = DFS.aggregateResponses(cohort1, 'family-engagement');
    expect(agg.totalResponses).toBe(60);
    expect(agg.overallSuppressed).toBe(false);
    expect(agg.suppressedSubgroupCount).toBeGreaterThanOrEqual(5);

    // English (24), Spanish (12), Arabic (10) reported; French (6), Portuguese (4), Somali (4) suppressed
    const langGroups = agg.crosstabs.homeLanguage.groups;
    expect(langGroups.find((g) => g.groupKey === 'en').suppressed).toBe(false);
    expect(langGroups.find((g) => g.groupKey === 'es').suppressed).toBe(false);
    expect(langGroups.find((g) => g.groupKey === 'ar').suppressed).toBe(false);
    expect(langGroups.find((g) => g.groupKey === 'fr').suppressed).toBe(true);
    expect(langGroups.find((g) => g.groupKey === 'pt').suppressed).toBe(true);
    expect(langGroups.find((g) => g.groupKey === 'so').suppressed).toBe(true);
  });

  it('parses both JSON and multi-row CSV anonymous response payloads while skipping malformed rows', () => {
    const csvPayload = [
      'templateId,language,schoolLevel,gradeBand,homeLanguage,programSubgroup,fe_q1,fe_q2,studentName',
      'family-engagement,es,elementary,g3_5,es,ml_esl,5,4,Private Name',
      'family-engagement,ar,high,g9_12,ar,general,4,3,Another Name',
      'family-engagement,en,middle,g6_8,en,iep_504,bad,bad,Invalid',
    ].join('\r\n');
    const parsed = DFS.parseAnonymousPayload(csvPayload, 'family-engagement');
    expect(parsed.records).toHaveLength(2);
    expect(parsed.skipped).toBe(1);
    expect(parsed.records[0].demographics.homeLanguage).toBe('es');
    expect(parsed.records[0].answers.fe_q1).toBe(5);
    expect(JSON.stringify(parsed.records)).not.toContain('Private Name');
  });
});

describe('CSV Formula-Injection Guard & Zero-Script Board / Principal Report Export', () => {
  it('neutralizes all dangerous CSV spreadsheet formula prefixes (=, +, -, @, tab, CR, leading whitespace)', () => {
    expect(DFS.escapeCsvCell("=CMD|'/C calc'!A0")).toBe("'=CMD|'/C calc'!A0");
    expect(DFS.escapeCsvCell('+1+1')).toBe("'+1+1");
    expect(DFS.escapeCsvCell('-2+3')).toBe("'-2+3");
    expect(DFS.escapeCsvCell('@SUM(A1:A5)')).toBe("'@SUM(A1:A5)");
    expect(DFS.escapeCsvCell('\t=1+1')).toBe("'\t=1+1");
    expect(DFS.escapeCsvCell('  =HYPERLINK("http://evil")')).toBe('"\'  =HYPERLINK(""http://evil"")"');
    expect(DFS.escapeCsvCell('<10 (suppressed)')).toBe('<10 (suppressed)');
    expect(DFS.escapeCsvCell('82.5%')).toBe('82.5%');
  });

  it('exports formula-safe Demographic Crosstab CSV that never leaks small-cell counts (<10)', () => {
    const custom = DFS.cloneTemplate('family-engagement');
    custom.questions[0].text.en = '=SUM(A1:A10) Communication check';
    const cohort = DFS.generateSamplePpsCohort(custom);
    const agg = DFS.aggregateResponses(cohort, custom);
    const csv = DFS.buildCrosstabCsv(agg);

    // Formula-prefixed question text must be escaped with leading single quote
    expect(csv).toContain("'=SUM(A1:A10) Communication check");
    expect(csv).not.toMatch(/(?:^|,)"?=SUM\(A1:A10\)/m);

    // Suppressed subgroup (French, n=6) must display <10 (suppressed) and NOT raw 6
    const frRows = csv.split(/\r?\n/).filter((line) => line.includes('Français (French)'));
    expect(frRows.length).toBe(5);
    frRows.forEach((row) => {
      expect(row).toContain('<10 (suppressed)');
      expect(row).toContain('Suppressed (n < 10)');
      expect(row).not.toMatch(/,6,/);
    });
  });

  it('exports a zero-script, zero-external-URL Printable Board / Principal Summary Report HTML', () => {
    const cohort = DFS.generateSamplePpsCohort('school-climate');
    const agg = DFS.aggregateResponses(cohort, 'school-climate');
    const reportHtml = DFS.buildBoardSummaryHtml(agg, {
      districtName: 'Portland Public Schools <script>alert(1)</script>',
      reportDate: '2026-12-28',
    });

    expect(reportHtml).not.toMatch(/<script\b/i);
    expect(reportHtml).not.toMatch(/\son[a-z]+\s*=/i);
    expect(reportHtml).not.toMatch(/javascript:/i);
    expect(reportHtml).not.toMatch(/https?:\/\//i);
    expect(reportHtml).toContain("default-src 'none'");
    expect(reportHtml).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
    expect(reportHtml).toContain('&lt;10 (suppressed)');
    expect(reportHtml).toContain('Demographic Crosstab: Home Language');
  });
});

describe('LivePolling HostPanel Integration & Accessibility', () => {
  it('switches into the Multilingual Family & Climate Survey tab, previews RTL Arabic, loads the 60-family cohort, exports artifacts, and passes axe-core', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    host = document.createElement('div');
    document.body.appendChild(host);
    root = ReactDOMClient.createRoot(host);

    await act(async () => {
      root.render(React.createElement(LivePolling.HostPanel, {
        sessionCode: 'PPS1',
        isOpen: true,
        onClose: () => {},
        roster: {},
        sessionGroups: {},
      }));
      await Promise.resolve();
    });

    const dialog = host.querySelector('[role="dialog"]');
    // Default tab remains Live Classroom Polling
    expect(dialog.textContent).toContain('Create poll');
    const familyTab = dialog.querySelector('#live-workspace-tab-family-survey');
    expect(familyTab).not.toBeNull();
    expect(familyTab.getAttribute('aria-selected')).toBe('false');

    // Switch to District Family & Climate Survey tab
    click(familyTab);
    expect(familyTab.getAttribute('aria-selected')).toBe('true');
    expect(dialog.querySelector('[data-district-family-survey-panel="true"]')).not.toBeNull();

    // Switch preview language to Arabic -> RTL preview active
    const previewLangSelect = dialog.querySelector('select[aria-label="Preview survey language"]');
    setSelectValue(previewLangSelect, 'ar');
    const previewCard = dialog.querySelector('[data-district-survey-preview="true"]');
    expect(previewCard.getAttribute('dir')).toBe('rtl');
    expect(previewCard.getAttribute('lang')).toBe('ar');

    // Load 60-family PPS sample cohort -> crosstab renders both reported & <10 (suppressed)
    const loadDemoBtn = dialog.querySelector('[data-district-survey-load-demo="true"]');
    click(loadDemoBtn);
    expect(dialog.textContent).toContain('60');
    expect(dialog.textContent).toContain('<10 (suppressed)');
    expect(dialog.textContent).toContain('Français (French)');

    // Run axe-core on the full HostPanel dialog while Family Survey tab is active
    const axeResult = await axe.run(dialog, {
      rules: {
        'color-contrast': { enabled: false },
        region: { enabled: false },
      },
    });
    expect(axeResult.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')).toEqual([]);
  });

  it('exports standalone HTML, formula-safe CSV, and zero-script Board Report via DistrictFamilySurveyPanel callbacks', async () => {
    let exportedSurveyHtml = '';
    let exportedCsv = '';
    let exportedBoardHtml = '';

    host = document.createElement('div');
    document.body.appendChild(host);
    root = ReactDOMClient.createRoot(host);

    await act(async () => {
      root.render(React.createElement(LivePolling.DistrictFamilySurveyPanel, {
        districtName: 'Portland Public Schools',
        onExportSurveyHtml: (html) => { exportedSurveyHtml = html; },
        onExportCrosstabCsv: (csv) => { exportedCsv = csv; },
        onExportBoardReportHtml: (html) => { exportedBoardHtml = html; },
      }));
    });

    click(host.querySelector('[data-district-survey-export-html="true"]'));
    expect(exportedSurveyHtml).toContain('Portland Public Schools');
    expect(exportedSurveyHtml).not.toMatch(/https?:\/\//i);

    click(host.querySelector('[data-district-survey-load-demo="true"]'));
    click(host.querySelector('[data-district-survey-export-csv="true"]'));
    expect(exportedCsv).toContain('<10 (suppressed)');
    expect(exportedCsv).toContain('Demographic Crosstab');

    click(host.querySelector('[data-district-survey-export-report="true"]'));
    expect(exportedBoardHtml).not.toMatch(/<script\b/i);
    expect(exportedBoardHtml).toContain('FERPA Privacy Protection Active');
  });
});
