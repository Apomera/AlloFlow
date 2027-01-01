import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';

const require = createRequire(import.meta.url);
const { JSDOM } = require('jsdom');

const TOTALS_PATH = resolve(import.meta.dirname, '../docs/pae-waitlist-bridge-totals.html');
const openWindows = [];

afterEach(() => {
  for (const w of openWindows.splice(0)) w.close();
});

function canonicalJson(value) {
  if (value === null || typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) return '[' + value.map(canonicalJson).join(',') + ']';
  const keys = Object.keys(value).sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  return '{' + keys.map(k => JSON.stringify(k) + ':' + canonicalJson(value[k])).join(',') + '}';
}

function signSlip(body) {
  const clean = { ...body };
  delete clean.verificationCode;
  const hex = createHash('sha256').update('pae-slip-v1|' + canonicalJson(clean), 'utf8').digest('hex');
  return { ...clean, verificationCode: 'PAE-' + hex.slice(0, 4).toUpperCase() + '-' + hex.slice(4, 8).toUpperCase() };
}

function toCompactQr(slip) {
  return 'PAE1|' + JSON.stringify({
    d: slip.date,
    m: [slip.activeMinutes, slip.loggedMinutes, slip.totalMinutes, slip.sessions],
    a: ['hiset', 'casas', 'uscis', 'esol', 'diglit', 'career', 'hours'].map(k => slip.activeMinutesByTrack[k] || 0),
    t: ['hiset', 'casas', 'uscis', 'cna', 'cdl', 'acc'].map(k => {
      const r = slip.tracks[k];
      return [r.tried, r.correct, r.mastered, r.due];
    }),
    l: slip.lessonsCompleted,
    e: [
      slip.esolDrills.lessons || 0,
      slip.esolDrills.minimalPairs || 0,
      slip.esolDrills.sentenceBuilder || 0,
      slip.esolDrills.grammarCloze || 0,
      slip.esolDrills.lesllaNumeracy || 0,
      slip.esolDrills.readAlongStories || 0
    ],
    g: slip.diglitCompleted,
    x: [slip.diagnostic.formA, slip.diagnostic.formB],
    ...(slip.visit ? { r: [slip.visit, slip.timerMinutes, slip.diagnostic.outOf] } : {}),
    c: slip.verificationCode
  });
}

function parseRfc4180Csv(text) {
  const rows = [];
  let row = [];
  let cell = '';
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          cell += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\r' && text[i + 1] === '\n') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
      i += 1;
    } else if (ch === '\n') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }
  if (cell.length || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
}

function makeSlip(overrides = {}) {
  return signSlip({
    type: 'pae-waitlist-summary-slip-v1',
    date: '2026-12-30',
    activeMinutes: 90,
    loggedMinutes: 0,
    totalMinutes: 90,
    sessions: 3,
    activeMinutesByTrack: { hiset: 20, casas: 20, uscis: 10, esol: 30, diglit: 10, career: 0, hours: 0 },
    tracks: {
      hiset: { tried: 10, correct: 8, mastered: 6, due: 2 },
      casas: { tried: 10, correct: 7, mastered: 5, due: 1 },
      uscis: { tried: 5, correct: 4, mastered: 3, due: 1 },
      cna: { tried: 0, correct: 0, mastered: 0, due: 0 },
      cdl: { tried: 0, correct: 0, mastered: 0, due: 0 },
      acc: { tried: 0, correct: 0, mastered: 0, due: 0 }
    },
    lessonsCompleted: 3,
    esolDrills: { lessons: 2, minimalPairs: 2, sentenceBuilder: 1, grammarCloze: 1, lesllaNumeracy: 2, readAlongStories: 1 },
    diglitCompleted: 1,
    diagnostic: { formA: 55, formB: 75 },
    ...overrides
  });
}

function bootTotals() {
  const html = readFileSync(TOTALS_PATH, 'utf8').replace(/\r\n/g, '\n');
  const blobs = [];
  const downloads = [];
  const revoke = vi.fn();
  const print = vi.fn();
  const { window } = new JSDOM(html, {
    url: 'https://staff.example.org/staff/pae-waitlist-bridge-totals.html',
    runScripts: 'dangerously',
    beforeParse(w) {
      w.Blob = Blob;
      w.print = print;
      w.URL.createObjectURL = file => {
        blobs.push(file);
        return 'blob:https://staff.example.org/export-' + blobs.length;
      };
      w.URL.revokeObjectURL = revoke;
      w.HTMLAnchorElement.prototype.click = function () {
        downloads.push({ download: this.download, href: this.href });
      };
    }
  });
  openWindows.push(window);
  return { html, window, doc: window.document, blobs, downloads, print };
}

describe('Voluntary practice summaries in pae-waitlist-bridge-totals.html', () => {
  it('enforces exact inline SHA-256 CSP hashes and zero network, storage, eval, or unsafe innerHTML sinks', () => {
    const html = readFileSync(TOTALS_PATH, 'utf8').replace(/\r\n/g, '\n');
    expect(html).toContain("default-src 'none'");
    expect(html).toContain("connect-src 'none'");
    expect(html).toContain("form-action 'none'");
    expect(html).toContain("base-uri 'none'");
    expect(/\bfetch\(|XMLHttpRequest|sendBeacon|localStorage|sessionStorage|indexedDB|\beval\(|new Function|innerHTML/i.test(html)).toBe(false);

    const styleBody = html.match(/<style>([\s\S]*?)<\/style>/)[1];
    const scriptBody = html.match(/<script>([\s\S]*?)<\/script>/)[1];
    const expectedStyleHash = createHash('sha256').update(styleBody).digest('base64');
    const expectedScriptHash = createHash('sha256').update(scriptBody).digest('base64');
    expect(html).toContain("style-src 'sha256-" + expectedStyleHash + "'");
    expect(html).toContain("script-src 'sha256-" + expectedScriptHash + "'");
    expect(html).toContain('.slip-qr-camera[hidden]{display:none}');
    expect(html).toContain('@media print');
    expect(html).toContain('body.print-cohort-only');
  });

  it('renders three accessible SVG charts with practice time and paired comparisons from QR and JSON', async () => {
    const { window, doc, print } = bootTotals();
    const byId = id => doc.getElementById(id);

    const importJsonSlips = async entries => {
      const input = byId('slip-files');
      Object.defineProperty(input, 'files', {
        value: entries.map(([name, obj]) => {
          const raw = JSON.stringify(obj);
          return { name, size: Buffer.byteLength(raw), text: async () => raw };
        }),
        configurable: true
      });
      input.dispatchEvent(new window.Event('change'));
      await new Promise(r => setImmediate(r));
      await new Promise(r => setImmediate(r));
    };

    // Four submissions spanning all four time ranges.
    const slipUnder2 = makeSlip({
      date: '2026-12-27',
      activeMinutes: 90,
      totalMinutes: 90,
      activeMinutesByTrack: { hiset: 0, casas: 30, uscis: 0, esol: 60, diglit: 0, career: 0, hours: 0 },
      diagnostic: {
        outOf: 100,
        formA: 50,
        formB: 70,
        strands: { esolReading: [40, 67], grammar: [50, 75], abeMath: [60, 68] }
      }
    });
    const slip2to5 = makeSlip({
      date: '2026-12-28',
      activeMinutes: 180,
      totalMinutes: 180,
      activeMinutesByTrack: { hiset: 90, casas: 30, uscis: 0, esol: 0, diglit: 60, career: 0, hours: 0 },
      diagnostic: {
        outOf: 100,
        formA: 60,
        formB: 84,
        strands: { esolReading: [60, 80], grammar: [60, 85], abeMath: [60, 88] }
      }
    });
    const slip5to10 = makeSlip({
      date: '2026-12-29',
      activeMinutes: 420,
      totalMinutes: 420,
      activeMinutesByTrack: { hiset: 120, casas: 60, uscis: 120, esol: 60, diglit: 0, career: 60, hours: 0 },
      tracks: {
        hiset: { tried: 20, correct: 16, mastered: 12, due: 3 },
        casas: { tried: 10, correct: 8, mastered: 6, due: 1 },
        uscis: { tried: 15, correct: 14, mastered: 12, due: 1 },
        cna: { tried: 10, correct: 9, mastered: 8, due: 0 },
        cdl: { tried: 0, correct: 0, mastered: 0, due: 0 },
        acc: { tried: 0, correct: 0, mastered: 0, due: 0 }
      },
      diagnostic: { outOf: 100, formA: 66, formB: null }
    });
    // QR with a session timer and an explicit scale.
    const slip10PlusQr = makeSlip({
      date: '2026-12-31',
      activeMinutes: 600,
      visit: 'aa11bb22cc33dd44',
      timerMinutes: 20,
      loggedMinutes: 60,
      totalMinutes: 660,
      sessions: 14,
      activeMinutesByTrack: { hiset: 180, casas: 60, uscis: 120, esol: 120, diglit: 60, career: 120, hours: 0 },
      diagnostic: { outOf: 100, formA: 58, formB: 82 }
    });

    await importJsonSlips([
      ['s1.json', slipUnder2],
      ['s2.json', slip2to5],
      ['s3.json', slip5to10]
    ]);
    byId('slip-qr-input').value = toCompactQr(slip10PlusQr);
    byId('import-slip-qr').click();

    expect(byId('slip-output').hidden).toBe(false);
    expect(byId('slip-list').querySelectorAll('li')).toHaveLength(4);

    expect(byId('slip-tvm-summary').textContent).toContain('1 of 4 slips (25%) report 10+ hours');
    expect(byId('slip-tvm-summary').textContent).toContain('20 timer min · 40 self-reported min');
    expect(byId('slip-kpis').textContent).toContain('4 reached ≥1 hr');
    expect(byId('slip-output').textContent).not.toMatch(/TVM|WIOA|LACES|MSG|readiness|unique learners/i);

    // Verify all 3 SVG charts exist with accessible role="img", viewBox, <title>, and aria-label
    const trackSvg = byId('slip-chart-tracks').querySelector('svg');
    const diagSvg = byId('slip-chart-diagnostic').querySelector('svg');
    const tvmSvg = byId('slip-chart-tvm').querySelector('svg');
    for (const svg of [trackSvg, diagSvg, tvmSvg]) {
      expect(svg).toBeTruthy();
      expect(svg.getAttribute('role')).toBe('img');
      expect(svg.getAttribute('viewBox')).toMatch(/^0 0 \d+ \d+$/);
      expect(svg.getAttribute('aria-label')).toBeTruthy();
      expect(svg.querySelector('title')?.textContent).toBeTruthy();
    }

    // Track Engagement SVG covers all 6 tracks with exact minutes & learner counts
    const trackText = trackSvg.textContent;
    expect(trackText).toContain('ESOL & LESLLA');
    expect(trackText).toContain('240m (4.0h)');
    expect(trackText).toContain('HiSET');
    expect(trackText).toContain('390m (6.5h)');
    expect(trackText).toContain('CASAS');
    expect(trackText).toContain('180m (3.0h)');
    expect(trackText).toContain('USCIS');
    expect(trackText).toContain('Digital Skills');
    expect(trackText).toContain('Career');

    // Only paired checks appear as changes, in percentage points.
    const diagText = diagSvg.textContent;
    expect(diagText).toContain('Paired (n=3)');
    expect(diagText).toContain('ESOL Reading');
    expect(diagText).toContain('Grammar');
    expect(diagText).toContain('ABE Math');
    expect(diagText).toContain('56% → 79%');
    expect(diagText).toContain('+23 pts');
    expect(byId('slip-msg-badges').textContent).toContain('Paired (n=3) · +23 percentage points');
    expect(byId('slip-msg-badges').textContent).toContain('3/3 paired slips scored higher on B');

    // Practice hours SVG displays all four ranges with one submission each.
    const tvmText = tvmSvg.textContent;
    expect(tvmText).toContain('< 2h');
    expect(tvmText).toContain('2–5h');
    expect(tvmText).toContain('5–10h');
    expect(tvmText).toContain('10h+');
    expect(tvmText).toContain('1 (25%)');

    // Both print paths hide the private list, including individual dates and codes.
    expect(byId('slip-review').contains(byId('slip-list'))).toBe(true);
    expect(byId('slip-review').contains(byId('slip-analytics'))).toBe(false);
    expect(doc.querySelector('style').textContent.split('@media print')[1]).toContain('#slip-review{display:none}');
    expect(byId('print-cohort-summary').textContent).toBe('Print practice summary');
    byId('print-cohort-summary').click();
    expect(print).toHaveBeenCalledOnce();
    expect(doc.body.classList.contains('print-cohort-only')).toBe(true);
    window.dispatchEvent(new window.Event('afterprint'));
    expect(doc.body.classList.contains('print-cohort-only')).toBe(false);

    // Reject PII inside optional diagnostic.strands without altering loaded cohort
    const badStrandPii = signSlip({
      ...slipUnder2,
      date: '2026-12-26',
      diagnostic: { formA: 50, formB: 60, strands: { esolReading: [50, 60], studentName: [1, 2] } }
    });
    await importJsonSlips([['pii-strand.json', badStrandPii]]);
    expect(byId('slip-list').querySelectorAll('li')).toHaveLength(4);
    expect(byId('slip-privacy').textContent).toContain('Privacy block');

    // Clearing imported slips clears all 3 SVG containers and keeps zero storage
    byId('clear-slips').click();
    expect(byId('slip-output').hidden).toBe(true);
    expect(byId('slip-chart-tracks').children).toHaveLength(0);
    expect(byId('slip-chart-diagnostic').children).toHaveLength(0);
    expect(byId('slip-chart-tvm').children).toHaveLength(0);
    expect(window.localStorage.length + window.sessionStorage.length).toBe(0);
  });

  it('stops delayed permission and QR detection before either can repopulate a cleared worksheet', async () => {
    const { doc, window } = bootTotals();
    const $ = id => doc.getElementById(id);
    const open = () => $('scan-slip-qr').click();
    const settle = () => new Promise(r => setImmediate(r));
    let grant, frame, finishScan;
    window.BarcodeDetector = class {
      detect() { return new Promise(resolve => { finishScan = resolve; }); }
    };
    Object.defineProperty(window.navigator, 'mediaDevices', {
      value: { getUserMedia: () => new Promise(resolve => { grant = resolve; }) }
    });
    const video = $('slip-qr-video');
    Object.defineProperty(video, 'readyState', { value: 2 });
    video.play = vi.fn().mockResolvedValue(undefined);
    window.requestAnimationFrame = cb => { frame = cb; return 42; };
    window.cancelAnimationFrame = vi.fn();

    open();
    expect($('slip-qr-camera').hidden).toBe(false);
    window.dispatchEvent(new window.Event('pagehide'));
    const oldStop = vi.fn();
    grant({ getTracks: () => [{ stop: oldStop }] });
    await settle();
    expect(oldStop).toHaveBeenCalledOnce();
    expect(video.play).not.toHaveBeenCalled();
    expect($('slip-qr-camera').hidden).toBe(true);

    open();
    const stop = vi.fn();
    grant({ getTracks: () => [{ stop }] });
    await settle();
    expect(video.play).toHaveBeenCalledOnce();
    const reading = frame(300);
    $('clear-slips').click();
    finishScan([{ rawValue: toCompactQr(makeSlip()) }]);
    await reading;
    expect(stop).toHaveBeenCalledOnce();
    expect(video.srcObject).toBeNull();
    expect($('slip-output').hidden).toBe(true);
    expect($('slip-list').children).toHaveLength(0);
    expect($('slip-notice').textContent).toContain('Cleared');
  });

  it('discards late file reads on clear and omits file names and invalid JSON contents from errors', async () => {
    const { doc, window } = bootTotals();
    const $ = id => doc.getElementById(id);
    const upload = text => {
      Object.defineProperty($('slip-files'), 'files', { configurable: true,
        value: [{ name: 'private-label.json', text, size: 1024 }] });
      $('slip-files').dispatchEvent(new window.Event('change'));
    };
    const settle = () => new Promise(r => setImmediate(r));
    let finish;
    upload(() => new Promise(resolve => { finish = resolve; }));
    $('slip-qr-input').value = 'old scan';
    expect($('clear-slips').hidden).toBe(false);
    $('clear-slips').click();
    finish(JSON.stringify(makeSlip()));
    await settle();
    expect($('slip-notice').textContent).toContain('Cleared');
    expect($('slip-list').children).toHaveLength(0);
    expect($('slip-qr-input').value).toBe('');
    upload(async () => 'private-note');
    await settle();
    expect($('slip-notice').textContent).toContain('File 1: invalid JSON');
    expect($('slip-notice').textContent).not.toContain('private-');
  });

  it('keeps older unsplit logs out of totals, time bands and the source breakdown', async () => {
    const { doc, blobs } = bootTotals();
    const $ = id => doc.getElementById(id);
    const old = makeSlip({ activeMinutes: 35, loggedMinutes: 580, totalMinutes: 615, sessions: 1,
      activeMinutesByTrack: { hiset: 35, casas: 0, uscis: 0, esol: 0, diglit: 0, career: 0, hours: 0 } });
    $('slip-qr-input').value = toCompactQr(old);
    $('import-slip-qr').click();
    expect($('slip-kpis').textContent).toContain('35 total min');
    expect($('slip-kpis').textContent).toContain('0 reached ≥1 hr');
    expect($('slip-list').textContent).toContain('580 older logged min excluded');
    expect($('slip-tvm-summary').textContent).toContain('0 of 1 slips (0%) report 10+ hours');
    $('export-slips-csv').click();
    const csv = await blobs[0].text();
    expect(csv).toContain('Submitted practice slips,1,100,35,0.58');
    expect(csv).toContain('excluded,Older logged minutes excluded for possible overlap,1,,580,9.67');
  });

  it('compares visit revisions before replacing, preserves the original on decline, and never exports a visit reference', async () => {
    const { doc, blobs, window } = bootTotals();
    const $ = id => doc.getElementById(id);
    const visit = '5a9b7381af804c29';
    const log = minutes => makeSlip({ visit, activeMinutes: 0, loggedMinutes: minutes,
      activeMinutesByTrack: { hiset: 0, casas: 0, uscis: 0, esol: 0, diglit: 0, career: 0, hours: 0 },
      timerMinutes: 1, totalMinutes: minutes, diagnostic: { formA: 12, formB: null, outOf: 15 } });
    const load = slip => {
      $('slip-qr-input').value = toCompactQr(slip);
      $('import-slip-qr').click();
    };
    load(log(31));
    load(log(31));
    expect($('slip-notice').textContent).toContain('duplicate');
    load(log(61));
    expect($('slip-list').children).toHaveLength(1);
    expect($('slip-updates').hidden).toBe(false);
    $('slip-updates').querySelector('button').click();
    expect($('slip-kpis').textContent).toContain('31 total min');
    const second = JSON.stringify(log(61));
    Object.defineProperty($('slip-files'), 'files', { configurable: true, value: [{ name: 'update.json', size: second.length, text: async () => second }] });
    $('slip-files').dispatchEvent(new window.Event('change'));
    await new Promise(r => setImmediate(r));
    expect($('slip-kpis').textContent).toContain('31 total min');
    $('slip-updates').querySelectorAll('button')[1].click();
    expect($('slip-kpis').textContent).toContain('61 total min');
    expect($('slip-tvm-summary').textContent).toContain('1 timer min · 60 self-reported min');
    expect($('slip-list').children).toHaveLength(1);
    $('export-slips-csv').click();
    const csv = await blobs[0].text();
    expect(csv).not.toContain(visit);
    expect(csv).toContain('Self-reported other practice,,,60');
    load(log(31));
    $('clear-slips').click();
    expect($('slip-updates').hidden).toBe(true);
    expect($('slip-updates').textContent).toBe('');
    load(log(61));
    expect($('slip-list').children).toHaveLength(1);
  });

  it('keeps score denominators separate and suppresses unpaired changes and missing units', async () => {
    const { doc, blobs } = bootTotals();
    const $ = id => doc.getElementById(id);
    const load = (visit, diagnostic) => {
      const slip = makeSlip(visit ? { visit, timerMinutes: 0, diagnostic } : { diagnostic });
      $('slip-qr-input').value = toCompactQr(slip);
      $('import-slip-qr').click();
    };
    const rows = async () => {
      $('export-slips-csv').click();
      return parseRfc4180Csv(await blobs.at(-1).text()).filter(row => row[0] === 'practice_check');
    };
    load('1111222233334444', { outOf: 15, formA: 12, formB: null });
    expect((await rows())[0][6]).toBe('80');
    load('ccccaaaabbbb5555', { outOf: 100, formA: null, formB: 75 });
    load(null, { formA: 5, formB: 14 });
    const mixed = await rows();
    expect(mixed[0][6]).toBe('80');
    expect(mixed[1][7]).toBe('75');
    expect(mixed[2][2]).toBe('1');
    expect(mixed[3][2]).toBe('0');
    expect(mixed[3][8]).toBe('');
    expect($('slip-msg-badges').textContent).toBe('');
    expect($('slip-chart-diagnostic').textContent).toContain('80% / 75%');
    expect($('slip-chart-diagnostic').textContent).not.toContain('→');
    load('1234aaaabbcc5678', { outOf: 15, formA: 16, formB: 0 });
    expect($('slip-notice').textContent).toContain('Invalid diagnostic score');
    load('3333444455556666', { outOf: 100, formA: 0, formB: 12 });
    expect((await rows())[3].slice(6, 9)).toEqual(['0', '12', '12']);
    expect($('slip-list').children).toHaveLength(4);
  });

  it('exports practice-only RFC-4180 CSV with spreadsheet formula-injection protection', async () => {
    const { window, doc, blobs, downloads } = bootTotals();
    const byId = id => doc.getElementById(id);

    // Clicking export with 0 slips shows warning and creates no download
    byId('export-slips-csv').click();
    expect(blobs).toHaveLength(0);
    expect(byId('slip-notice').classList.contains('warning')).toBe(true);

    // Load 2 slips including one with a negative Pre->Post delta (-10) to verify formula-safe escaping on leading '-'
    const slipGain = makeSlip({
      date: '2026-12-30',
      activeMinutes: 660,
      totalMinutes: 660,
      activeMinutesByTrack: { hiset: 300, casas: 120, uscis: 120, esol: 60, diglit: 60, career: 0, hours: 0 },
      diagnostic: {
        outOf: 100,
        formA: 80,
        formB: 70,
        strands: { esolReading: [80, 70], abeMath: [60, 85] }
      }
    });
    const slipSmall = makeSlip({
      date: '2026-12-31',
      activeMinutes: 45,
      totalMinutes: 45,
      activeMinutesByTrack: { hiset: 0, casas: 0, uscis: 0, esol: 45, diglit: 0, career: 0, hours: 0 },
      diagnostic: { outOf: 100, formA: 70, formB: 60 }
    });

    const input = byId('slip-files');
    Object.defineProperty(input, 'files', {
      value: [slipGain, slipSmall].map((s, idx) => {
        const raw = JSON.stringify(s);
        return { name: `s${idx}.json`, size: Buffer.byteLength(raw), text: async () => raw };
      }),
      configurable: true
    });
    input.dispatchEvent(new window.Event('change'));
    await new Promise(r => setImmediate(r));
    await new Promise(r => setImmediate(r));

    byId('export-slips-csv').click();
    expect(blobs).toHaveLength(1);
    expect(downloads).toHaveLength(1);
    expect(downloads[0].download).toBe('PAE-pilot-practice-summary.csv');
    expect(doc.querySelector('a')).toBeNull();
    expect(byId('slip-notice').classList.contains('warning')).toBe(false);

    const csvText = await blobs[0].text();
    expect(csvText).toContain('\r\n');

    const rows = parseRfc4180Csv(csvText);
    expect(rows[0]).toEqual([
      'section', 'metric', 'count', 'percent', 'minutes', 'hours',
      'form_a_pct', 'form_b_pct', 'change_points', 'tried', 'correct', 'accuracy_pct', 'mastered', 'due'
    ]);
    // Every data row has the exact 14-column RFC-4180 width
    for (const row of rows.slice(1)) {
      if (row.length === 1 && row[0] === '') continue;
      expect(row).toHaveLength(14);
      // Spreadsheet formula injection defense: NO cell starts unescaped with =, +, -, @, \t, or \r
      for (const cell of row) {
        expect(/^[\s\u0000-\u001f]*[=+\-@\t\r]/.test(cell), `Unsafe CSV cell: ${cell}`).toBe(false);
      }
    }

    // Verify expected cohort, TVM bucket, track, and strand gain rows (negative gain '-10' safely neutralized with leading ')
    const findRow = (sec, metricSub) => rows.find(r => r[0] === sec && r[1].includes(metricSub));
    expect(findRow('cohort_summary', 'Submitted practice slips')?.[2]).toBe('2');
    expect(findRow('cohort_summary', 'Slips reporting 10+ hours')?.slice(2, 4)).toEqual(['1', '50']);
    expect(findRow('practice_hours', 'Under 2h')?.slice(2, 4)).toEqual(['1', '50']);
    expect(findRow('practice_hours', '10h+')?.slice(2, 4)).toEqual(['1', '50']);
    expect(findRow('track_engagement', 'HiSET')?.slice(2, 6)).toEqual(['2', '100', '300', '5.00']);
    expect(findRow('practice_check', 'Paired slips')?.slice(6, 9)).toEqual(['75', '65', "'-10"]);
    expect(findRow('diagnostic_strand', 'ABE Math')?.slice(6, 9)).toEqual(['60', '85', '25']);
    expect(findRow('scope', 'voluntary practice only')).toBeTruthy();
    expect(csvText).not.toMatch(/TVM|WIOA|LACES|MSG|readiness/i);

    // Confirm zero individual slip codes, emails, or student identifier columns leak into aggregate CSV
    expect(csvText).not.toContain(slipGain.verificationCode);
    expect(csvText).not.toContain(slipSmall.verificationCode);
    expect(csvText).not.toMatch(/studentId|learnerName|firstName|lastName|@|ssn/i);
    expect(window.localStorage.length + window.sessionStorage.length).toBe(0);
  });
});
