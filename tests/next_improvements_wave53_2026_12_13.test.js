import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import crypto from 'node:crypto';
import { JSDOM } from 'jsdom';
import { presentCopies } from './helpers/build_mirrors.js';

const ROOT = process.cwd();
const MIRROR_DIRS = presentCopies([
  ROOT,
  path.join(ROOT, 'desktop', 'web-app', 'public'),
  path.join(ROOT, 'desktop', 'web-app', 'build'),
  path.join(ROOT, 'desktop', 'app-build'),
]);

const WAVE53_FILES = [
  'packets_lesson_block.js',
  'packets_week_planner.js',
  'packets_family_note.js',
  'packets_drive_deliver.js',
];

function sha256(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

function loadGlobal(file, globalName) {
  const ctx = {
    console,
    Date,
    Math,
    JSON,
    Array,
    Object,
    String,
    Number,
    Boolean,
    RegExp,
    Error,
    setTimeout,
    clearTimeout,
    URL,
    Blob,
    encodeURIComponent,
    decodeURIComponent,
  };
  ctx.window = ctx;
  ctx.self = ctx;
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, file), 'utf8'), ctx, { filename: file });
  return ctx[globalName];
}

function parseCsvRows(csv) {
  const clean = csv.charCodeAt(0) === 0xfeff ? csv.slice(1) : csv;
  const rows = [];
  let row = [];
  let cell = '';
  let inQuotes = false;
  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    if (inQuotes) {
      if (ch === '"' && clean[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\r' && clean[i + 1] === '\n') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
      i++;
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

describe('Wave 53: Lesson Block, Week Planner, Shared Family/Studio Copy & Drive Delivery offline clipboard + CSV BOM hardening', () => {
  it('Lesson Block CSV emits UTF-8 BOM, neutralizes whitespace/pipe/tab formulas, preserves Unicode learners, round-trips, and falls back to execCommand on file://', async () => {
    const lb = loadGlobal('packets_lesson_block.js', 'AlloPacketLessonBlock');
    const reader = loadGlobal('packets_results_reader.js', 'AlloPacketResults');
    const learners = ['JoséFox', 'أحمد', '小明', ' =SUM(1,2)', '|CMD()', '\t=HYPERLINK("x")'];
    const now = new Date('2026-12-13T16:00:00Z');
    const csv = lb.buildBlockLogCsv({
      learners,
      title: '15-min Tier 2 Block',
      startedAt: now.getTime() - 900000,
      finishedAt: now.getTime(),
      totalElapsedSec: 900,
      steps: [{ title: 'Warm-up Chain', minutes: 5, studio: 'chain', completed: true, elapsedSec: 300 }],
    }, { now });

    expect(csv.charCodeAt(0)).toBe(0xfeff);
    expect(csv).toContain('JoséFox');
    expect(csv).toContain('أحمد');
    expect(csv).toContain('小明');

    const rows = parseCsvRows(csv);
    const learnerIdx = rows[0].indexOf('learner');
    const learnerCells = rows.slice(1).map((r) => r[learnerIdx]);
    expect(learnerCells).toContain("' =SUM(1,2)");
    expect(learnerCells).toContain("'|CMD()");
    expect(learnerCells.some((c) => c.startsWith("'\t=HYPERLINK"))).toBe(true);
    for (let r = 1; r < rows.length; r++) {
      for (const val of rows[r]) {
        expect(/^[ \t\r\n]*[=+\-@|]|^[\t\r]/.test(val)).toBe(false);
      }
    }

    const parsed = await reader.read(csv, { name: 'lesson-block.csv' });
    expect(parsed.sessions.length).toBe(learners.length);
    expect(parsed.sessions.map((s) => s.learner)).toEqual(expect.arrayContaining(['JoséFox', 'أحمد', '小明']));

    // Live mounted #lb-copy-summary offline clipboard fallback
    const dom = new JSDOM(fs.readFileSync(path.join(ROOT, 'packets-lesson-block.html'), 'utf8'), {
      url: 'file:///C:/Packets/packets-lesson-block.html',
      runScripts: 'outside-only',
    });
    const w = dom.window;
    const d = w.document;
    let copied = '';
    Object.defineProperty(w.navigator, 'clipboard', {
      configurable: true,
      value: { writeText: () => Promise.reject(new Error('file:// blocked')) },
    });
    d.execCommand = (cmd) => {
      if (cmd !== 'copy') return false;
      copied = d.activeElement && d.activeElement.tagName === 'TEXTAREA' ? d.activeElement.value : '';
      return true;
    };
    w.eval(fs.readFileSync(path.join(ROOT, 'packets_lesson_block.js'), 'utf8'));
    d.getElementById('lb-learners').value = 'JoséFox, أحمد';
    d.getElementById('lb-start').click();
    d.getElementById('lb-finish-early').click();
    const copyBtn = d.getElementById('lb-copy-summary');
    copyBtn.focus();
    copyBtn.click();
    await new Promise((r) => setTimeout(r, 20));
    expect(copied).toContain('JoséFox');
    expect(copied).toContain('أحمد');
    expect(d.getElementById('lb-done-status').textContent).toContain('Copied lesson block summary');
    expect(d.querySelectorAll('textarea[readonly]').length).toBe(0);
    expect(d.activeElement).toBe(copyBtn);
  });

  it('Week Planner #wk-copy-text and Family Note shared Studio Copy Summary + Co-Teacher Link fall back to execCommand on file://', async () => {
    // 1. Week Planner #wk-copy-text
    const wkDom = new JSDOM(fs.readFileSync(path.join(ROOT, 'packets-week-planner.html'), 'utf8'), {
      url: 'file:///C:/Packets/packets-week-planner.html',
      runScripts: 'outside-only',
    });
    const wkWin = wkDom.window;
    const wkDoc = wkWin.document;
    let wkCopied = '';
    Object.defineProperty(wkWin.navigator, 'clipboard', {
      configurable: true,
      value: { writeText: () => Promise.reject(new Error('file:// blocked')) },
    });
    wkDoc.execCommand = (cmd) => {
      if (cmd !== 'copy') return false;
      wkCopied = wkDoc.activeElement && wkDoc.activeElement.tagName === 'TEXTAREA' ? wkDoc.activeElement.value : '';
      return true;
    };
    wkWin.eval(fs.readFileSync(path.join(ROOT, 'packets_week_planner.js'), 'utf8'));
    const wkBtn = wkDoc.getElementById('wk-copy-text');
    wkBtn.focus();
    wkBtn.click();
    await new Promise((r) => setTimeout(r, 20));
    expect(wkCopied.length).toBeGreaterThan(20);
    expect(wkDoc.getElementById('wk-status').textContent).toContain('Copied weekly rotation summary');
    expect(wkDoc.querySelectorAll('textarea[readonly]').length).toBe(0);
    expect(wkDoc.activeElement).toBe(wkBtn);

    // 2. packets_family_note.js mounted on Fraction Studio: both co-teacher link and session summary
    const frDom = new JSDOM(fs.readFileSync(path.join(ROOT, 'packets-fraction-teach.html'), 'utf8'), {
      url: 'file:///C:/Packets/packets-fraction-teach.html',
      runScripts: 'outside-only',
    });
    const frWin = frDom.window;
    const frDoc = frWin.document;
    let frCopied = '';
    Object.defineProperty(frWin.navigator, 'clipboard', { configurable: true, value: undefined });
    frDoc.execCommand = (cmd) => {
      if (cmd !== 'copy') return false;
      frCopied = frDoc.activeElement && frDoc.activeElement.tagName === 'TEXTAREA' ? frDoc.activeElement.value : '';
      return true;
    };
    frWin.eval(fs.readFileSync(path.join(ROOT, 'packets_teach_studio_core.js'), 'utf8'));
    frWin.eval(fs.readFileSync(path.join(ROOT, 'packets_fraction_teach_studio.js'), 'utf8'));
    frWin.eval(fs.readFileSync(path.join(ROOT, 'packets_family_note.js'), 'utf8'));
    frDoc.dispatchEvent(new frWin.Event('DOMContentLoaded'));

    const shareBtn = frDoc.querySelector('[data-copy-share-link="1"]');
    expect(shareBtn).toBeTruthy();
    shareBtn.focus();
    shareBtn.click();
    await new Promise((r) => setTimeout(r, 20));
    expect(frCopied).toContain('packets-fraction-teach.html');
    expect(frDoc.getElementById('fr-setup-status').textContent).toContain('Copied co-teacher lesson link');
    expect(frDoc.querySelectorAll('textarea[readonly]').length).toBe(0);
    expect(frDoc.activeElement).toBe(shareBtn);

    frCopied = '';
    const sumBtn = frDoc.getElementById('fr-copy-summary');
    sumBtn.focus();
    sumBtn.click();
    await new Promise((r) => setTimeout(r, 20));
    expect(frCopied.length).toBeGreaterThan(20);
    expect(frDoc.getElementById('fr-done-status').textContent).toContain('Copied session summary');
    expect(frDoc.querySelectorAll('textarea[readonly]').length).toBe(0);
    expect(frDoc.activeElement).toBe(sumBtn);
  });

  it('Drive Delivery IT Readiness, School Portal & Mailbox Lite copy buttons fall back to execCommand on file:// and all 4 modules route clipboard calls through copyTextOffline', async () => {
    const dom = new JSDOM(fs.readFileSync(path.join(ROOT, 'packets-drive.html'), 'utf8'), {
      url: 'file:///C:/Packets/packets-drive.html',
      runScripts: 'outside-only',
    });
    const w = dom.window;
    const d = w.document;
    let copied = '';
    Object.defineProperty(w.navigator, 'clipboard', {
      configurable: true,
      value: { writeText: () => Promise.reject(new Error('file:// blocked')) },
    });
    d.execCommand = (cmd) => {
      if (cmd !== 'copy') return false;
      copied = d.activeElement && d.activeElement.tagName === 'TEXTAREA' ? d.activeElement.value : '';
      return true;
    };
    w.AlloDomainPortalSource = { version: 6, codeGs: 'function doGet() { return "portal"; }' };
    w.AlloMailboxLiteSource = { version: 2, codeGs: 'function doPost() { return "lite"; }' };
    w.eval(fs.readFileSync(path.join(ROOT, 'packets_drive_deliver.js'), 'utf8'));

    const readyBtn = d.getElementById('readiness-copy');
    readyBtn.focus();
    readyBtn.click();
    await new Promise((r) => setTimeout(r, 40));
    expect(copied).toContain('AlloFlow Packets');
    expect(d.getElementById('readiness-status').textContent).toContain('Copied IT Readiness Report');
    expect(d.querySelectorAll('textarea[readonly]').length).toBe(0);
    expect(d.activeElement).toBe(readyBtn);

    copied = '';
    const dpBtn = d.getElementById('dp-copy-code');
    dpBtn.focus();
    dpBtn.click();
    await new Promise((r) => setTimeout(r, 40));
    expect(copied).toContain('function doGet()');
    expect(d.getElementById('dp-status').textContent).toContain('Copied Code.gs');

    copied = '';
    const mlBtn = d.getElementById('ml-copy-code');
    mlBtn.focus();
    mlBtn.click();
    await new Promise((r) => setTimeout(r, 40));
    expect(copied).toContain('function doPost()');
    expect(d.getElementById('ml-status').textContent).toContain('Copied Code.gs');

    for (const file of WAVE53_FILES) {
      const src = fs.readFileSync(path.join(ROOT, file), 'utf8');
      expect(src, `${file} defines copyTextViaTextarea`).toContain('function copyTextViaTextarea(doc, text)');
      expect(src, `${file} defines copyTextOffline`).toContain('function copyTextOffline(doc, win, text, onOk, onFail)');
      expect((src.match(/clipboard\.writeText\(/g) || []).length, `${file} routes all clipboard.writeText through copyTextOffline`).toBe(1);
    }
  });

  it('maintains 4-copy SHA-256 mirror parity across all 4 Wave 53 deliverables', () => {
    for (const file of WAVE53_FILES) {
      const rootHash = sha256(path.join(MIRROR_DIRS[0], file));
      for (let i = 1; i < MIRROR_DIRS.length; i++) {
        const destPath = path.join(MIRROR_DIRS[i], file);
        expect(fs.existsSync(destPath), `Missing mirror ${destPath}`).toBe(true);
        expect(sha256(destPath), `SHA-256 mismatch for ${file} in ${MIRROR_DIRS[i]}`).toBe(rootHash);
      }
    }
  });
});
