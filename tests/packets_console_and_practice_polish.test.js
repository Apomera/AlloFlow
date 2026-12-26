import { afterEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { TextDecoder, TextEncoder } from 'node:util';
import { webcrypto } from 'node:crypto';
import { JSDOM } from 'jsdom';

const read = (f) => readFileSync(f, 'utf8');
const opened = [];

afterEach(() => {
  while (opened.length) {
    try { opened.pop().close(); } catch (_) {}
  }
});

function bootPage(htmlFile, { scriptsOverride = null, url = null, beforeDomReady = null } = {}) {
  const html = read(htmlFile);
  const dom = new JSDOM(html, {
    url: url || ('https://packets.test/' + htmlFile),
    runScripts: 'outside-only',
    pretendToBeVisual: true,
  });
  const w = dom.window;
  const d = w.document;
  opened.push(w);
  if (!w.TextEncoder) w.TextEncoder = TextEncoder;
  if (!w.TextDecoder) w.TextDecoder = TextDecoder;
  if (!w.crypto || !w.crypto.subtle) Object.defineProperty(w, 'crypto', { value: webcrypto, configurable: true });
  w.scrollTo = () => {};
  w.HTMLElement.prototype.scrollIntoView = () => {};

  const downloads = [];
  const blobs = [];
  w.Blob = class MockBlob {
    constructor(parts, opts) {
      this.parts = parts;
      this.body = parts.map((p) => String(p)).join('');
      this.type = (opts && opts.type) || '';
      this.size = Buffer.byteLength(this.body, 'utf8');
    }
    async text() { return this.body; }
  };
  w.URL.createObjectURL = (blob) => {
    blobs.push(blob);
    return 'blob:https://packets.test/item-' + blobs.length;
  };
  w.URL.revokeObjectURL = () => {};
  w.HTMLAnchorElement.prototype.click = function () {
    if (this.download) {
      downloads.push({
        name: this.download,
        href: this.href,
        body: blobs.length ? blobs[blobs.length - 1].body : '',
      });
    }
  };

  const scriptList = scriptsOverride || [...d.querySelectorAll('script[src]')].map((s) => s.getAttribute('src')).filter(Boolean);
  for (let i = 0; i < scriptList.length; i += 1) {
    if (i === scriptList.length - 1 && typeof beforeDomReady === 'function') beforeDomReady(w, d);
    w.eval(read(scriptList[i]));
  }
  d.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
  return { w, d, dom, downloads, blobs, $: (id) => d.getElementById(id) };
}

async function until(pred, ms = 4000, label = 'condition') {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    if (pred()) return;
    await new Promise((r) => setTimeout(r, 15));
  }
  throw new Error('Timed out waiting for ' + label);
}

describe('1. District / RTI Console polish: search, quick status filters, MTSS brief copy, and formula-safe filtered CSV', () => {
  it('preserves CSP, <noscript>, proof fold (nine files), and zero inline styles/handlers in packets-district-console.html', () => {
    const html = read('packets-district-console.html');
    const doc = new JSDOM(html).window.document;
    const csp = doc.querySelector('meta[http-equiv="Content-Security-Policy"]')?.getAttribute('content') || '';
    expect(csp).toContain("default-src 'none'");
    expect(csp).toContain("script-src 'self'");
    expect(csp).toContain("style-src 'self'");
    expect(doc.querySelector('noscript')).toBeTruthy();
    expect(doc.getElementById('file-count')?.textContent.trim()).toBe('eleven');
    for (const node of doc.querySelectorAll('*')) {
      for (const attr of node.attributes) {
        expect(/^on|^style$/i.test(attr.name), `${node.tagName} ${attr.name}`).toBe(false);
      }
    }
  });

  it('filters roster by student codename with Clear & Escape-to-clear, and syncs all/di/plateau/ontrack status filters', () => {
    const page = bootPage('packets-district-console.html');
    const { w, d, $ } = page;
    $('dc-load-demo').click();

    const search = $('dc-student-search');
    const clearBtn = $('dc-student-search-clear');
    const filterSel = $('dc-roster-filter');
    expect(search && search.getAttribute('data-dc-student-search')).toBe('true');
    expect(clearBtn && clearBtn.hidden).toBe(true);
    expect(d.querySelectorAll('#dc-student-tbody tr')).toHaveLength(5);

    // Search by partial codename (case-insensitive)
    search.value = 'fox';
    search.dispatchEvent(new w.Event('input', { bubbles: true }));
    expect(clearBtn.hidden).toBe(false);
    expect([...d.querySelectorAll('#dc-student-tbody tr')].map((r) => r.getAttribute('data-student-row'))).toEqual(['RiverFox4']);
    expect($('dc-roster-count').textContent).toContain('Showing 1 of 5');

    // Escape clears search and restores all 5 students
    search.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    expect(search.value).toBe('');
    expect(clearBtn.hidden).toBe(true);
    expect(d.querySelectorAll('#dc-student-tbody tr')).toHaveLength(5);

    // Clear button clears search too
    search.value = 'birch';
    search.dispatchEvent(new w.Event('input', { bubbles: true }));
    expect(d.querySelectorAll('#dc-student-tbody tr')).toHaveLength(1);
    clearBtn.click();
    expect(search.value).toBe('');
    expect(clearBtn.hidden).toBe(true);
    expect(d.querySelectorAll('#dc-student-tbody tr')).toHaveLength(5);

    // Status filter pills: di -> plateau -> ontrack -> all (synced with #dc-roster-filter)
    const pill = (v) => d.querySelector(`[data-dc-status-pill="${v}"]`);
    pill('di').click();
    expect(filterSel.value).toBe('di');
    expect(pill('di').getAttribute('aria-pressed')).toBe('true');
    expect([...d.querySelectorAll('#dc-student-tbody tr')].map((r) => r.getAttribute('data-student-row')).sort()).toEqual(['CedarOwl2', 'RiverFox4']);

    pill('plateau').click();
    expect(filterSel.value).toBe('plateau');
    expect(pill('plateau').getAttribute('aria-pressed')).toBe('true');
    expect(pill('di').getAttribute('aria-pressed')).toBe('false');
    const plateauCodes = [...d.querySelectorAll('#dc-student-tbody tr')].map((r) => r.getAttribute('data-student-row'));
    expect(plateauCodes).toContain('BirchJay7');

    pill('ontrack').click();
    expect(filterSel.value).toBe('ontrack');
    expect([...d.querySelectorAll('#dc-student-tbody tr')].map((r) => r.getAttribute('data-student-row')).sort()).toEqual(['LoonSong2', 'MapleFinch3']);

    // Changing the <select> directly syncs pills back to 'all'
    filterSel.value = 'all';
    filterSel.dispatchEvent(new w.Event('change', { bubbles: true }));
    expect(pill('all').getAttribute('aria-pressed')).toBe('true');
    expect(d.querySelectorAll('#dc-student-tbody tr')).toHaveLength(5);
  });

  it('copies a privacy-safe MTSS Data-Team Brief via clipboard and readonly textarea fallback without raw student names', async () => {
    const page = bootPage('packets-district-console.html');
    const { w, d, $ } = page;
    $('dc-load-demo').click();
    $('dc-pace-weeks').value = '4';
    $('dc-pace-weeks').dispatchEvent(new w.Event('change', { bubbles: true }));
    $('dc-tab-growth').click();
    $('dc-print-mtss').click();
    await until(() => !!$('dc-copy-mtss-brief'), 2000, 'MTSS copy button');

    const copyBtn = $('dc-copy-mtss-brief');
    expect(copyBtn.getAttribute('data-dc-copy-brief')).toBe('true');

    // 1. Primary path: navigator.clipboard.writeText
    let copied = '';
    Object.defineProperty(w.navigator, 'clipboard', {
      value: { writeText: async (txt) => { copied = txt; } },
      configurable: true,
    });
    copyBtn.click();
    await until(() => copied.length > 0, 2000, 'MTSS clipboard copy');

    expect(copied).toContain('Building Scope: Eastside Elementary (Demo)');
    expect(copied).toContain('1 step every 4 weeks');
    expect(copied).toContain('Support Grouping:');
    expect(copied).toContain('RiverFox4');
    expect(copied).toContain('CedarOwl2');
    expect(copied).toContain('Multilingual Equity Check (L1):');
    expect(copied).toContain('Criterion-referenced MTSS data-team brief');
    expect(copied).toContain('Pseudonymous learner codes only');
    expect($('dc-copy-mtss-status').textContent).toContain('Copied MTSS Data-Team Brief');

    // Privacy check: buildMtssBriefText uses strictly st.code and never raw name fields
    const syntheticBrief = w.AlloDistrictConsole.buildMtssBriefText(
      {
        schoolName: 'Oak School',
        studentCount: 1,
        coreCount: 1,
        powerUpCount: 0,
        usageMetPct: 100,
        supportCounts: { on_pace: 0, boost_minutes: 0, targeted_5min_di: 1, specialist_checkin: 0 },
        crossClassDiGroups: [{
          step: 4,
          skillName: 'sh vs ch',
          studentCount: 1,
          students: [{ code: 'MapleOwl9', displayAlias: 'Sofia Alvarez', firstName: 'Sofia', lastName: 'Alvarez' }],
        }],
        oralFluencySummary: { loggedCount: 0, avgWcpm: null },
        l1EquityNote: 'Check Spanish transfer note.',
        disclaimer: 'Criterion-referenced only.',
      },
      3,
      '2026-12-25',
      [{ code: 'MapleOwl9', displayAlias: 'Sofia Alvarez', needsTeacherAlerts: [{ id: 'a1' }] }]
    );
    expect(syntheticBrief).toContain('MapleOwl9');
    expect(syntheticBrief).not.toContain('Sofia');
    expect(syntheticBrief).not.toContain('Alvarez');

    // 2. Fallback path: clipboard rejects -> readonly <textarea> + document.execCommand('copy')
    Object.defineProperty(w.navigator, 'clipboard', {
      value: { writeText: async () => { throw new Error('blocked'); } },
      configurable: true,
    });
    let fallbackText = '';
    let hadReadOnly = false;
    d.execCommand = (cmd) => {
      if (cmd !== 'copy') return false;
      const ta = d.querySelector('textarea');
      if (!ta) return false;
      fallbackText = ta.value;
      hadReadOnly = ta.readOnly && ta.hasAttribute('readonly');
      return true;
    };
    copyBtn.click();
    await until(() => fallbackText.length > 0, 2000, 'MTSS fallback copy');
    expect(hadReadOnly).toBe(true);
    expect(fallbackText).toContain('MTSS Literacy Data-Team Brief');
    expect(d.querySelector('textarea')).toBeNull();
  });

  it('exports visible filtered roster CSV via #dc-export-csv with strict formula-injection neutralization', async () => {
    const page = bootPage('packets-district-console.html');
    const { w, d, $, downloads } = page;
    const exportBtn = $('dc-export-csv');
    expect(exportBtn && exportBtn.getAttribute('data-dc-export-csv')).toBe('true');

    // Direct cell sanitizer tests for all 6 leading formula triggers (=, +, -, @, \t, \r)
    const csvCell = w.AlloDistrictConsole.csvCell;
    expect(csvCell('=CMD("calc")')).toBe('"\'=CMD(""calc"")"');
    expect(csvCell('+SUM(A1:A2)')).toBe("'+SUM(A1:A2)");
    expect(csvCell('-2+3')).toBe("'-2+3");
    expect(csvCell('-10')).toBe("'-10");
    expect(csvCell('@HYPERLINK("http://x")')).toBe('"\'@HYPERLINK(""http://x"")"');
    expect(csvCell('\t=1+1')).toBe("'\t=1+1");
    expect(csvCell('\r=1+1')).toBe('"\'\r=1+1"');
    expect(csvCell('RiverFox4')).toBe('RiverFox4');

    // Drop local JSON sessions containing hostile formula-prefixed learner codenames
    const hostileSessions = [
      { code: '=CMD("calc")', step: 'Step 4' },
      { code: '+2+3', step: 'Step 4' },
      { code: '-10', step: 'Step 3' },
      { code: '@SUM(A1)', step: 'Step 5' },
      { code: 'SafeOwl2', step: 'Step 6' },
    ].map((entry, idx) => ({
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      sessionId: 'hostile-' + idx,
      learner: entry.code,
      lessonTitle: entry.step,
      activeMs: 45 * 60000,
      items: [{ itemId: 'step_4_sh', activity: 'pathway_step', word: 'ship', scored: true, correct: true, firstTry: true, attempts: 1, tries: 1 }],
    }));

    const files = hostileSessions.map((sess, i) => ({
      name: `sess-${i}.json`,
      text: async () => JSON.stringify(sess),
    }));
    const dropInput = $('dc-drop-files');
    Object.defineProperty(dropInput, 'files', { value: files, configurable: true });
    dropInput.dispatchEvent(new w.Event('change', { bubbles: true }));
    await until(() => d.querySelectorAll('#dc-student-tbody tr').length === 5, 3000, 'hostile local sessions loaded');

    // Export all 5 visible rows via #dc-export-csv
    exportBtn.click();
    expect(downloads.length).toBe(1);
    const fullCsv = downloads[0].body;
    expect(fullCsv).toContain('learner_code,domain,current_step,weekly_minutes');
    expect(fullCsv).toContain('"\'=CMD(""calc"")"');
    expect(fullCsv).toContain("'+2+3,");
    expect(fullCsv).toContain("'-10,");
    expect(fullCsv).toContain("'@SUM(A1),");
    expect(fullCsv).not.toMatch(/^=CMD|^\+2\+3|^-10|^@SUM/m);

    // Filter search to just 'SafeOwl2' and export again -> ONLY 1 data row exported
    const search = $('dc-student-search');
    search.value = 'SafeOwl2';
    search.dispatchEvent(new w.Event('input', { bubbles: true }));
    expect(d.querySelectorAll('#dc-student-tbody tr')).toHaveLength(1);
    exportBtn.click();
    expect(downloads.length).toBe(2);
    const filteredLines = downloads[1].body.trim().split('\n');
    expect(filteredLines).toHaveLength(2);
    expect(filteredLines[1]).toContain('SafeOwl2');
    expect(downloads[1].body).not.toContain('CMD');
  });

  it('never emits displayAlias in filtered CSV or rendered MTSS packet even when st.code is absent', async () => {
    const liveStudents = [
      {
        code: 'MapleOwl9',
        displayAlias: 'Sofia Alvarez',
        classId: 'cls_live',
        currentStep: 4,
        weeklyMinutes: 46,
        weeklyGoalMin: 45,
        usageStatus: 'met',
        firstTryPct: 78,
        latestWcpm: 72,
        needsTeacherAlerts: [{ id: 'a1', step: 4, skillName: 'sh vs ch' }],
      },
      {
        code: '',
        displayAlias: 'Jordan Rivera',
        classId: 'cls_live',
        currentStep: 5,
        weeklyMinutes: 30,
        weeklyGoalMin: 45,
        usageStatus: 'on_track',
        firstTryPct: 84,
        latestWcpm: 88,
        needsTeacherAlerts: [{ id: 'a2', step: 4, skillName: 'sh vs ch' }],
      },
    ];
    const page = bootPage('packets-district-console.html', {
      beforeDomReady: (w) => {
        w.AlloDistrictSync = {
          createSyncClient: () => ({
            configure: () => ({ ok: true }),
            isConfigured: () => true,
            getHealth: async () => ({ districtName: 'Oak District' }),
            listClasses: async () => ({ classes: [{ id: 'cls_live', school_id: 'sch_oak', name: 'Room 101', gradeBand: 'G3' }] }),
            getClassDashboard: async () => ({
              dashboard: {
                classId: 'cls_live',
                name: 'Room 101',
                studentCount: 2,
                usageMetPct: 50,
                students: liveStudents,
                smallGroups: [{ step: 4, skillName: 'sh vs ch', studentCount: 2, students: [{ code: 'MapleOwl9', displayAlias: 'Sofia Alvarez' }, { code: '', displayAlias: 'Jordan Rivera' }] }],
                stepDistribution: { 4: 1, 5: 1 },
              },
            }),
            getSchoolDashboard: async () => ({
              dashboard: {
                schoolId: 'sch_oak',
                schoolName: 'Oak Elementary',
                studentCount: 2,
                usageMetPct: 50,
                topSkillGroups: [{ step: 4, skillName: 'sh vs ch', studentCount: 2, students: [{ code: 'MapleOwl9', displayAlias: 'Sofia Alvarez' }, { code: '', displayAlias: 'Jordan Rivera' }] }],
                classes: [{ id: 'cls_live', name: 'Room 101', gradeBand: 'G3', studentCount: 2, usageMetPct: 50, activeAlerts: 2 }],
              },
            }),
            getDistrictDashboard: async () => ({
              dashboard: {
                scope: 'district',
                schoolCount: 1,
                studentCount: 2,
                usageMetPct: 50,
                activeAlerts: 2,
                schools: [{ id: 'sch_oak', name: 'Oak Elementary', classCount: 1, studentCount: 2, usageMetPct: 50, activeAlerts: 2 }],
              },
            }),
          }),
        };
      },
    });
    const { w, d, $, downloads } = page;
    $('dc-connect-btn').click();
    await until(() => d.querySelectorAll('#dc-student-tbody tr').length === 2, 3000, 'live hub roster rendered');

    // Filtered CSV must emit strictly st.code (and '' when code is absent) — NEVER displayAlias
    $('dc-export-csv').click();
    expect(downloads.length).toBe(1);
    const csv = downloads[0].body;
    expect(csv).toContain('MapleOwl9,reading,4,46,45,met,78,72');
    expect(csv).toContain('\n,reading,5,30,45,on_track,84,88,');
    expect(csv).not.toContain('Sofia');
    expect(csv).not.toContain('Alvarez');
    expect(csv).not.toContain('Jordan');
    expect(csv).not.toContain('Rivera');

    // Rendered MTSS packet must also emit strictly x.code — NEVER displayAlias
    $('dc-tab-growth').click();
    $('dc-print-mtss').click();
    await until(() => !!$('dc-copy-mtss-brief'), 2000, 'live MTSS packet rendered');
    const mtssHost = d.querySelector('[data-mtss-packet="1"]');
    expect(mtssHost).toBeTruthy();
    const mtssText = mtssHost.textContent;
    expect(mtssText).toContain('MapleOwl9');
    expect(mtssText).not.toContain('Sofia');
    expect(mtssText).not.toContain('Alvarez');
    expect(mtssText).not.toContain('Jordan');
    expect(mtssText).not.toContain('Rivera');
  });
});

describe('2. Math Practice Builder polish: 1-click Copy problem set (no answer key leak + textarea fallback)', () => {
  it('copies numbered problem prompts cleanly without leaking answers, with clipboard and readonly textarea fallback', async () => {
    const page = bootPage('packets-math-practice.html');
    const { w, d, $ } = page;

    // Pick My own facts with distinct answers so we can verify zero answer-key leaks
    const ownRadio = d.querySelector('input[name="kind"][value="own"]');
    ownRadio.checked = true;
    ownRadio.dispatchEvent(new w.Event('change', { bubbles: true }));
    const box = $('f-facts');
    box.value = '7 x 8\n9 + 6\n14 - 5\n56 / 8';
    box.dispatchEvent(new w.Event('input', { bubbles: true }));
    await until(() => $('own-list').children.length === 4, 2000, 'own facts parsed');

    $('next-1').click();
    const cccRadio = d.querySelector('input[name="method"][value="ccc"]');
    cccRadio.checked = true;
    cccRadio.dispatchEvent(new w.Event('change', { bubbles: true }));
    $('next-2').click();
    await until(() => !$('summary').hidden, 3000, 'step 3 summary ready');

    const copyBtn = d.querySelector('[data-math-practice-copy="true"]');
    expect(copyBtn).toBeTruthy();
    expect(copyBtn.closest('[hidden]')).toBeNull();

    // 1. Primary clipboard path
    let copied = '';
    Object.defineProperty(w.navigator, 'clipboard', {
      value: { writeText: async (txt) => { copied = txt; } },
      configurable: true,
    });
    copyBtn.click();
    await until(() => copied.length > 0, 2000, 'math problem set copied');

    expect(copied).toContain('1. 7 \u00D7 8 = ____');
    expect(copied).toContain('2. 9 + 6 = ____');
    expect(copied).toContain('3. 14 \u2212 5 = ____');
    expect(copied).toContain('4. 56 \u00F7 8 = ____');
    // Must NOT leak answers (56 for 7x8, 15 for 9+6, 9 for 14-5, 7 for 56/8) after '='
    expect(copied).not.toMatch(/=\s*\d/);
    expect(copied).not.toMatch(/Answer key/i);
    expect($('mp-copy-problems-status').textContent).toContain('Copied 4 practice problems');

    // 2. Readonly textarea fallback path when clipboard is unavailable
    Object.defineProperty(w.navigator, 'clipboard', { value: undefined, configurable: true });
    let fallbackVal = '';
    let readonlyOk = false;
    d.execCommand = (cmd) => {
      if (cmd !== 'copy') return false;
      const ta = d.querySelector('body > textarea');
      if (!ta) return false;
      fallbackVal = ta.value;
      readonlyOk = ta.hasAttribute('readonly');
      return true;
    };
    copyBtn.click();
    await until(() => fallbackVal.length > 0, 2000, 'math fallback copy');
    expect(readonlyOk).toBe(true);
    expect(fallbackVal).toContain('1. 7 \u00D7 8 = ____');
    expect(fallbackVal).not.toMatch(/=\s*\d/);
    expect(d.querySelector('body > textarea')).toBeNull();

    // Navigating back to step 2 clears built state and hides the copy row
    $('back-3').click();
    expect($('mp-copy-problems-row').hidden).toBe(true);
  });

  it('guards extended equations containing "=" so Copy problem set never appends duplicate "= ____" or leaks answers', async () => {
    const page = bootPage('packets-math-practice.html');
    const { w, d, $ } = page;

    const ownRadio = d.querySelector('input[name="kind"][value="own"]');
    ownRadio.checked = true;
    ownRadio.dispatchEvent(new w.Event('change', { bubbles: true }));
    const extToggle = $('f-allow-extended');
    extToggle.checked = true;
    extToggle.dispatchEvent(new w.Event('change', { bubbles: true }));

    const box = $('f-facts');
    box.value = '3x = 24\n6 x __ = 42\n1/2 + 1/4\n7 x 8';
    box.dispatchEvent(new w.Event('input', { bubbles: true }));
    await until(() => $('own-list').children.length === 4, 2000, 'extended facts parsed');

    $('next-1').click();
    const cccRadio = d.querySelector('input[name="method"][value="ccc"]');
    cccRadio.checked = true;
    cccRadio.dispatchEvent(new w.Event('change', { bubbles: true }));
    $('next-2').click();
    await until(() => !$('summary').hidden, 3000, 'step 3 summary ready for extended equations');

    let copied = '';
    Object.defineProperty(w.navigator, 'clipboard', {
      value: { writeText: async (txt) => { copied = txt; } },
      configurable: true,
    });
    d.querySelector('[data-math-practice-copy="true"]').click();
    await until(() => copied.length > 0, 2000, 'extended problem set copied');

    expect(copied).toContain('1. 3x = 24\n');
    expect(copied).toContain('2. 6 \u00D7 __ = 42\n');
    expect(copied).toContain('3. 1/2 + 1/4 = ____\n');
    expect(copied).toContain('4. 7 \u00D7 8 = ____');
    // Confirm no double "=" on any problem line and zero answer-key leaks (8, 7, 3/4, 56)
    const problemLines = copied.split('\n').filter((l) => /^\d+\.\s/.test(l));
    expect(problemLines).toHaveLength(4);
    for (const line of problemLines) {
      expect((line.match(/=/g) || []).length).toBe(1);
    }
    expect(copied).not.toContain('3/4');
    expect(copied).not.toContain('56');
    expect(copied).not.toMatch(/Answer key/i);
  });
});

describe('3. Read-Along Packet Builder polish: live word-count/time badge and 1-click Copy passage & words', () => {
  it('updates live word-count & read-aloud time badge immediately on input/load and copies passage + vocabulary with fallback', async () => {
    const page = bootPage('packets-read-along.html');
    const { w, d, $ } = page;

    const stats = d.querySelector('[data-read-along-stats="true"]');
    const copyBtn = d.querySelector('[data-read-along-copy="true"]');
    expect(stats).toBeTruthy();
    expect(stats.hidden).toBe(true);
    expect(copyBtn).toBeTruthy();
    expect(copyBtn.disabled).toBe(true);

    // Type a 142-word passage -> badge updates immediately on input without waiting for 250ms debounce
    const words142 = Array.from({ length: 142 }, (_, i) => (i % 10 === 9 ? 'garden.' : 'bright')).join(' ');
    $('f-title').value = 'Morning in the Garden';
    $('f-text').value = words142;
    $('f-text').dispatchEvent(new w.Event('input', { bubbles: true }));

    expect(stats.hidden).toBe(false);
    expect(stats.textContent).toContain('142 words');
    expect(stats.textContent).toContain('~1 min read-aloud');
    expect(copyBtn.disabled).toBe(false);

    // Add optional preview words and bilingual glossary terms
    $('f-preview-words').value = 'habitat | the natural home of a plant or animal\nmigrate | to travel with the seasons';
    $('f-preview-words').dispatchEvent(new w.Event('input', { bubbles: true }));
    $('f-glossary').value = 'garden | es:jardin';
    $('f-glossary').dispatchEvent(new w.Event('input', { bubbles: true }));

    // 1. Primary clipboard path
    let copied = '';
    Object.defineProperty(w.navigator, 'clipboard', {
      value: { writeText: async (txt) => { copied = txt; } },
      configurable: true,
    });
    copyBtn.click();
    await until(() => copied.length > 0, 2000, 'read-along clipboard copy');

    expect(copied).toContain('Morning in the Garden');
    expect(copied).toContain('142 words · ~1 min read-aloud');
    expect(copied).toContain('bright bright');
    expect(copied).toContain('Vocabulary words:');
    expect(copied).toContain('- habitat: the natural home of a plant or animal');
    expect(copied).toContain('- migrate: to travel with the seasons');
    expect(copied).toContain('- garden: es: jardin');
    expect($('ra-copy-passage-status').textContent).toContain('Copied passage and 3 vocabulary words');

    // 2. Fallback path: clipboard rejects -> readonly <textarea> + execCommand('copy')
    Object.defineProperty(w.navigator, 'clipboard', {
      value: { writeText: async () => { throw new Error('denied'); } },
      configurable: true,
    });
    let fallbackCopied = '';
    let isReadonly = false;
    d.execCommand = (cmd) => {
      if (cmd !== 'copy') return false;
      const ta = d.querySelector('body > textarea');
      if (!ta) return false;
      fallbackCopied = ta.value;
      isReadonly = ta.hasAttribute('readonly');
      return true;
    };
    copyBtn.click();
    await until(() => fallbackCopied.length > 0, 2000, 'read-along fallback copy');
    expect(isReadonly).toBe(true);
    expect(fallbackCopied).toContain('Morning in the Garden');
    expect(fallbackCopied).toContain('Vocabulary words:');
    expect(d.querySelector('body > textarea')).toBeNull();

    // Loading a starter passage updates word-count & time badge cleanly
    const sel = $('f-starter-passage');
    sel.value = 'ra_g68_ocean_vents';
    sel.dispatchEvent(new w.Event('change', { bubbles: true }));
    expect(stats.hidden).toBe(false);
    expect(stats.textContent).toMatch(/\d+ words · ~\d+ min read-aloud/);

    // Clearing passage hides badge and disables copy button
    $('f-text').value = '';
    $('f-text').dispatchEvent(new w.Event('input', { bubbles: true }));
    expect(stats.hidden).toBe(true);
    expect(copyBtn.disabled).toBe(true);
  });
});
