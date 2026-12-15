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

describe('Wave 49: Offline file:// execCommand clipboard fallbacks & CSV tab/CR formula guards', () => {
  it('copies DI Teacher Script text and live tally via execCommand fallback in packets-print-cards.js', async () => {
    const src = fs.readFileSync(path.join(ROOT, 'packets-print-cards.js'), 'utf8');
    expect(src).toContain("if (/^[ \\t\\r\\n]*[=+\\-@|]|^[\\t\\r]/.test(s)) s = \"'\" + s;");

    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'http://127.0.0.1/packets-make.html'
    });
    const win = dom.window;
    const doc = win.document;

    let copyCalls = 0;
    doc.execCommand = (cmd) => {
      if (cmd === 'copy') { copyCalls += 1; return true; }
      return false;
    };
    Object.defineProperty(win.navigator, 'clipboard', {
      configurable: true,
      value: { writeText: () => Promise.reject(new Error('blocked on file://')) }
    });

    vm.runInNewContext(src, {
      window: win,
      document: doc,
      globalThis: win,
      navigator: win.navigator,
      setTimeout: win.setTimeout.bind(win),
      clearTimeout: win.clearTimeout.bind(win),
      setInterval: win.setInterval.bind(win),
      clearInterval: win.clearInterval.bind(win),
      console
    });
    const kit = win.AlloPacketPrintCards.create(doc, win);
    kit.openDirectInstructionScript({ title: 'Short a', words: ['cat', 'hat'], focus: 'blending' });

    const copyScriptBtn = Array.from(doc.querySelectorAll('button')).find((b) => b.textContent === 'Copy plain text');
    expect(copyScriptBtn).toBeTruthy();
    copyScriptBtn.click();
    await new Promise((r) => setTimeout(r, 15));
    expect(copyCalls).toBe(1);
    expect(doc.querySelector('.pc-said').textContent).toBe('Copied the Teacher script.');

    // Flag one word missed so Copy tally appears
    const missBtn = doc.querySelector('button[data-di-mark="miss"]');
    expect(missBtn).not.toBeNull();
    missBtn.click();
    const copyTallyBtn = doc.querySelector('[data-di-copy-tally="1"]');
    expect(copyTallyBtn).not.toBeNull();
    copyTallyBtn.click();
    await new Promise((r) => setTimeout(r, 15));
    expect(copyCalls).toBe(2);
    expect(doc.querySelector('.pc-said').textContent).toBe('Copied live tally summary.');
  });

  it('copies missed sounds/words offline via execCommand fallback in exported Sound Teaching Sequences decks and live studio', async () => {
    const studioSrc = fs.readFileSync(path.join(ROOT, 'packets_sound_teach_studio.js'), 'utf8');
    expect(studioSrc).toContain("if (/^[ \\t\\r\\n]*[=+\\-@|]|^[\\t\\r]/.test(s)) s = \"'\" + s;");

    const studio = require(path.join(ROOT, 'packets_sound_teach_studio.js'));
    const teachLines = require(path.join(ROOT, 'packets_sound_teach_lines_en.js'));
    const fakeClip = 'data:audio/mpeg;base64,SUQzBAAAAAA=';
    const fakePhoneme = 'data:audio/wav;base64,UklGRg==';
    const mSh = studio.buildBeatModel('sh', { confused: 'ch' });
    const teachClips = {};
    for (const k of teachLines.audioTexts()) teachClips[k] = fakeClip;
    const html = studio.buildOfflineTeachHtml([mSh], {
      teach: teachClips,
      phonemes: { sh: fakePhoneme, ch: fakePhoneme }
    }, { title: 'Offline Clipboard Check' });

    const dom = new JSDOM(html, {
      runScripts: 'dangerously',
      url: 'http://127.0.0.1/teach-sounds.html'
    });
    const w = dom.window;
    const d = w.document;
    let copyCalls = 0;
    d.execCommand = (cmd) => {
      if (cmd === 'copy') { copyCalls += 1; return true; }
      return false;
    };
    Object.defineProperty(w.navigator, 'clipboard', {
      configurable: true,
      value: { writeText: () => Promise.reject(new Error('blocked on file://')) }
    });

    const flagBtn = d.querySelector('[data-off-flag-missed="1"]');
    expect(flagBtn).not.toBeNull();
    flagBtn.click();
    const copyMissedBtn = d.querySelector('[data-off-copy-missed="1"]');
    expect(copyMissedBtn).not.toBeNull();
    copyMissedBtn.click();
    await new Promise((r) => setTimeout(r, 15));
    expect(copyCalls).toBe(1);
    expect(d.getElementById('sts-status').textContent).toBe('Copied ask-again list.');
  });

  it('adds execCommand clipboard fallback in Read-Along Teacher Script, Vocab Lookup DI copy, and RTI Vault recovery code', () => {
    const raSrc = fs.readFileSync(path.join(ROOT, 'packets-read-along.js'), 'utf8');
    expect(raSrc).toContain("var copyTextRa = function (txt, onOk, onFail)");
    expect(raSrc).toContain("if (/^[ \\t\\r\\n]*[=+\\-@|]|^[\\t\\r]/.test(s)) s = \"'\" + s;");
    expect((raSrc.match(/doc\.execCommand\('copy'\)/g) || []).length).toBeGreaterThanOrEqual(2);

    const vlSrc = fs.readFileSync(path.join(ROOT, 'packets-vocab-lookup.js'), 'utf8');
    expect(vlSrc).toContain("doc.execCommand('copy')");

    const rtiSrc = fs.readFileSync(path.join(ROOT, 'packets-rti.js'), 'utf8');
    expect(rtiSrc).toContain("document.execCommand('copy')");
    expect(rtiSrc).toContain("getSelection().selectAllChildren(code)");
  });

  it('maintains 4-copy SHA-256 mirror parity for all 5 Wave 49 deliverables', () => {
    const files = [
      'packets-print-cards.js',
      'packets-read-along.js',
      'packets_sound_teach_studio.js',
      'packets-vocab-lookup.js',
      'packets-rti.js'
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
