import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import vm from 'node:vm';
import { JSDOM } from 'jsdom';
import { presentCopies } from './helpers/build_mirrors.js';

const ROOT = path.resolve(__dirname, '..');

function sha256(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

describe('Wave 48: 57-Page Site-Wide WCAG HTML Audit Lock & Offline Present Cards Clipboard/Focus Hardening', () => {
  it('enforces zero duplicate IDs, broken labels, bare buttons, unsafe target=_blank, missing alt, or unlabelled form controls across all Packets HTML pages', () => {
    const htmlFiles = fs.readdirSync(ROOT).filter((x) => /^packets.*\.html$/.test(x));
    expect(htmlFiles.length).toBeGreaterThanOrEqual(50);

    const violations = [];
    for (const f of htmlFiles) {
      const s = fs.readFileSync(path.join(ROOT, f), 'utf8');
      const seen = new Set();
      const dups = [];
      const brokenFor = [];
      for (const m of s.matchAll(/\bid="([^"]+)"/g)) {
        if (seen.has(m[1])) dups.push(m[1]);
        seen.add(m[1]);
      }
      for (const m of s.matchAll(/<label\b[^>]*\bfor="([^"]+)"/g)) {
        if (!seen.has(m[1])) brokenFor.push(m[1]);
      }
      const bareBtns = (s.match(/<button(?![^>]*\btype=)/g) || []).length;
      const unsafeBlank = (s.match(/<a\b[^>]*target="_blank"(?![^>]*rel="[^"]*noopener)/g) || []).length;
      const missingAlt = (s.match(/<img(?![^>]*\balt=)/g) || []).length;
      const unlabelled = [];
      for (const m of s.matchAll(/<(input|select|textarea)\b([^>]*)>/g)) {
        const tag = m[1].toLowerCase();
        const a = m[2];
        if (tag === 'input' && /type="(?:hidden|submit|button|reset)"/i.test(a)) continue;
        if (/aria-label|aria-labelledby|title=/i.test(a)) continue;
        const idm = /\bid="([^"]+)"/.exec(a);
        if (idm && new RegExp('<label\\b[^>]*\\bfor="' + idm[1].replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '"').test(s)) continue;
        const before = s.slice(Math.max(0, m.index - 220), m.index);
        if (/<label\b[^>]*>(?:(?!<\/label>).)*$/s.test(before)) continue;
        unlabelled.push(m[0]);
      }
      if (dups.length || brokenFor.length || bareBtns || unsafeBlank || missingAlt || unlabelled.length) {
        violations.push({ file: f, dups, brokenFor, bareBtns, unsafeBlank, missingAlt, unlabelled });
      }
    }
    expect(violations).toEqual([]);

    // Confirm all 8 newly labelled file inputs & #again button explicitly
    const catHtml = fs.readFileSync(path.join(ROOT, 'packets-cat.html'), 'utf8');
    expect(catHtml).toContain('id="cat-open-file"');
    expect(catHtml).toMatch(/id="cat-open-file"[^>]*aria-label=/);
    expect(catHtml).toMatch(/id="cat-local-pool-file"[^>]*aria-label=/);

    const scHtml = fs.readFileSync(path.join(ROOT, 'packets-sound-check.html'), 'utf8');
    expect(scHtml).toMatch(/id="sc-open-file"[^>]*aria-label=/);

    const clsHtml = fs.readFileSync(path.join(ROOT, 'packets-class.html'), 'utf8');
    for (const id of ['source', 'progress-files', 'progress-class', 'return-files', 'tracking-file']) {
      expect(clsHtml, id).toMatch(new RegExp(`id="${id}"[^>]*aria-label=`));
    }
    const lessonHtml = fs.readFileSync(path.join(ROOT, 'packets-lesson.html'), 'utf8');
    expect(lessonHtml).toContain('<button type="button" class="btn btn-primary" id="again" hidden>');
  });

  it('adds offline execCommand clipboard fallback, tab/CR formula guard, and Clear focus return in packets-present-export.js', async () => {
    const src = fs.readFileSync(path.join(ROOT, 'packets-present-export.js'), 'utf8');
    const dom = new JSDOM('<!doctype html><html><body></body></html>', { url: 'http://127.0.0.1/packets-present-export.html' });
    const win = dom.window;
    vm.runInNewContext(src, {
      window: win,
      document: win.document,
      globalThis: win,
      navigator: win.navigator,
      setTimeout: win.setTimeout.bind(win),
      clearTimeout: win.clearTimeout.bind(win),
      console
    });
    const api = win.AlloPacketsPresentExport;
    expect(typeof api.enhancePresentationHtml).toBe('function');

    const rawDeck = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Word Cards</title></head><body>
      <main class="awp-main">
        <div class="awp-stage"><div class="awp-card"><h2 class="awp-word">|CMD()</h2><div class="awp-definition">Test meaning</div></div></div>
        <div class="awp-controls"><button type="button" class="awp-reveal">Show meaning</button></div>
      </main>
    </body></html>`;
    const enhanced = api.enhancePresentationHtml(rawDeck);
    expect(enhanced).toContain('if(/^[ \\t\\r\\n]*[=+\\-@|]|^[\\t\\r]/.test(s))');

    // Run enhanced offline presentation deck inside a real JSDOM page
    const deckDom = new JSDOM(enhanced, {
      url: 'http://127.0.0.1/present-deck.html',
      runScripts: 'dangerously'
    });
    const dw = deckDom.window;
    const dd = dw.document;

    let execShouldCopy = true;
    let execCalls = 0;
    dd.execCommand = (cmd) => {
      if (cmd === 'copy') {
        execCalls += 1;
        return execShouldCopy;
      }
      return false;
    };
    Object.defineProperty(dw.navigator, 'clipboard', {
      configurable: true,
      value: { writeText: () => Promise.reject(new Error('blocked on file://')) }
    });

    // Flag word as Ask again
    const flagBtn = dd.getElementById('pe-flag-missed');
    const copyBtn = dd.getElementById('pe-copy-missed');
    const clearBtn = dd.getElementById('pe-clear-missed');
    const noteEl = dd.getElementById('pe-speech-note');
    expect(flagBtn).not.toBeNull();
    flagBtn.click();
    expect(dd.getElementById('pe-missed-pill').hidden).toBe(false);

    // 1. Copy missed falls back to execCommand when clipboard.writeText rejects
    copyBtn.click();
    await new Promise((r) => setTimeout(r, 15));
    expect(execCalls).toBe(1);
    expect(noteEl.textContent).toBe('Copied missed words: |CMD()');

    // 2. When execCommand also returns false, falls back cleanly to displaying the missed list
    execShouldCopy = false;
    copyBtn.click();
    await new Promise((r) => setTimeout(r, 15));
    expect(noteEl.textContent).toBe('Missed words: |CMD()');

    // 3. Clear missed hides pill and returns focus cleanly to #pe-flag-missed
    clearBtn.focus();
    clearBtn.click();
    expect(dd.getElementById('pe-missed-pill').hidden).toBe(true);
    expect(dd.activeElement).toBe(flagBtn);
  });

  it('maintains 4-copy SHA-256 mirror parity for all 5 Wave 48 deliverables', () => {
    const files = [
      'packets-cat.html',
      'packets-sound-check.html',
      'packets-class.html',
      'packets-lesson.html',
      'packets-present-export.js'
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
