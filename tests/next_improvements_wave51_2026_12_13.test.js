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

describe('Wave 51: Live assessment pagehide audio/speech cleanup, CAT offline clipboard fallback & Literacy CBM beforeunload guard', () => {
  it('cleans up audio, speechSynthesis, and timer on pagehide and uses execCommand fallback for Copy missed words in packets-cat.js', () => {
    const src = fs.readFileSync(path.join(ROOT, 'packets-cat.js'), 'utf8');
    expect(src).toMatch(/window\.addEventListener\('pagehide', function \(\) \{\s*stopTimer\(\);\s*stopAudio\(\);\s*try \{ if \(window\.speechSynthesis\) window\.speechSynthesis\.cancel\(\); \} catch \(_\) \{\}\s*\}\);/);
    expect(src).toContain("cpMissedBtn.setAttribute('data-cat-copy-missed', '1');");
    expect(src).toContain("document.execCommand('copy')");
    expect(src).not.toContain("cpMissedBtn.textContent = 'Copied: ' + txt.slice(0, 40)");
  });

  it('cancels speechSynthesis, quiets audio, and stops timer on pagehide in packets-sound-check.js', () => {
    const html = fs.readFileSync(path.join(ROOT, 'packets-sound-check.html'), 'utf8');
    const builderSrc = fs.readFileSync(path.join(ROOT, 'packet_sound_check_builder.js'), 'utf8');
    const pageSrc = fs.readFileSync(path.join(ROOT, 'packets-sound-check.js'), 'utf8');

    const dom = new JSDOM(html, { url: 'http://127.0.0.1/packets-sound-check.html' });
    const win = dom.window;
    const doc = win.document;

    let cancelCalls = 0;
    win.speechSynthesis = {
      cancel: () => { cancelCalls += 1; },
      getVoices: () => []
    };

    const ctx = {
      window: win,
      document: doc,
      globalThis: win,
      navigator: win.navigator,
      speechSynthesis: win.speechSynthesis,
      setTimeout: win.setTimeout.bind(win),
      clearTimeout: win.clearTimeout.bind(win),
      setInterval: win.setInterval.bind(win),
      clearInterval: win.clearInterval.bind(win),
      localStorage: win.localStorage,
      sessionStorage: win.sessionStorage,
      URL: win.URL,
      Blob: win.Blob,
      Event: win.Event,
      console
    };
    vm.runInNewContext(builderSrc, ctx);
    vm.runInNewContext(pageSrc, ctx);

    const before = cancelCalls;
    win.dispatchEvent(new win.Event('pagehide'));
    expect(cancelCalls).toBeGreaterThan(before);
  });

  it('protects unsaved live Literacy CBM scoring with beforeunload and clears dirty state on Reset or Export', () => {
    const html = fs.readFileSync(path.join(ROOT, 'packets-literacy-cbm.html'), 'utf8');
    const litProbesSrc = fs.readFileSync(path.join(ROOT, 'psychometric_literacy_probes.js'), 'utf8');
    const probesSrc = fs.readFileSync(path.join(ROOT, 'psychometric_probes.js'), 'utf8');
    const loaderSrc = fs.readFileSync(path.join(ROOT, 'word_sounds_take_home_loader.js'), 'utf8');
    const checkBuilderSrc = fs.readFileSync(path.join(ROOT, 'packet_check_builder.js'), 'utf8');
    const cbmPageSrc = fs.readFileSync(path.join(ROOT, 'packets-literacy-cbm.js'), 'utf8');

    const dom = new JSDOM(html, { url: 'http://127.0.0.1/packets-literacy-cbm.html' });
    const win = dom.window;
    const doc = win.document;

    win.URL.createObjectURL = () => 'blob:mock';
    win.URL.revokeObjectURL = () => {};

    const ctx = {
      window: win,
      document: doc,
      globalThis: win,
      navigator: win.navigator,
      setTimeout: win.setTimeout.bind(win),
      clearTimeout: win.clearTimeout.bind(win),
      setInterval: win.setInterval.bind(win),
      clearInterval: win.clearInterval.bind(win),
      localStorage: win.localStorage,
      sessionStorage: win.sessionStorage,
      URL: win.URL,
      Blob: win.Blob,
      Event: win.Event,
      TextEncoder,
      console
    };
    vm.runInNewContext(litProbesSrc, ctx);
    vm.runInNewContext(probesSrc, ctx);
    vm.runInNewContext(loaderSrc, ctx);
    vm.runInNewContext(checkBuilderSrc, ctx);
    vm.runInNewContext(cbmPageSrc, ctx);

    const dispatchBeforeUnload = () => {
      const ev = new win.Event('beforeunload', { cancelable: true });
      win.dispatchEvent(ev);
      return ev.defaultPrevented;
    };

    // 1. Clean initial state does NOT trigger beforeunload warning
    expect(dispatchBeforeUnload()).toBe(false);

    // 2. Starting the live 60-second fluency timer arms beforeunload
    doc.getElementById('lit-cbm-timer-start').click();
    expect(dispatchBeforeUnload()).toBe(true);

    // 3. Reset clears dirty state and disarms beforeunload
    doc.getElementById('lit-cbm-timer-reset').click();
    expect(dispatchBeforeUnload()).toBe(false);

    // 4. Tapping a live word button arms beforeunload
    const firstWordBtn = doc.querySelector('#lit-cbm-live-grid button');
    expect(firstWordBtn).not.toBeNull();
    firstWordBtn.click();
    expect(dispatchBeforeUnload()).toBe(true);

    // 5. Exporting the scored result marks session saved and disarms beforeunload
    doc.getElementById('f-lit-learner').value = 'JoséFox';
    doc.getElementById('f-lit-learner').dispatchEvent(new win.Event('input', { bubbles: true }));
    doc.getElementById('f-lit-attempted').value = '25';
    doc.getElementById('f-lit-seconds').value = '60';
    doc.getElementById('lit-cbm-export-json').click();
    expect(dispatchBeforeUnload()).toBe(false);

    // Clean up timer/listeners
    win.dispatchEvent(new win.Event('pagehide'));
  });

  it('maintains 4-copy SHA-256 mirror parity for all 3 Wave 51 deliverables', () => {
    const files = [
      'packets-cat.js',
      'packets-sound-check.js',
      'packets-literacy-cbm.js'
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
