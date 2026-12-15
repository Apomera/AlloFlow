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

describe('Wave 47: Shared Pipe-Row & Class-List WCAG keyboard focus, offline CAT/SoundCheck dialog guards & Verify offline clipboard fallback', () => {
  it('restores focus on Up/Down/Remove in mountPipeRowEditor and wires guarded Escape close + focus return in mountClassList', () => {
    const handoffSrc = fs.readFileSync(path.join(ROOT, 'packets_handoff.js'), 'utf8');
    const dom = new JSDOM(`<!doctype html><html><body>
      <textarea id="pipe-ta">Alpha | 1\nBeta | 2\nGamma | 3</textarea>
      <details id="batch-fold" open>
        <summary>Class list</summary>
        <div class="field">
          <textarea id="batch-ta">JoséFox\nأحمد\n小明</textarea>
          <div id="batch-tools"><input type="file"><button type="button" data-batch-load>Load</button></div>
        </div>
      </details>
    </body></html>`, { url: 'http://127.0.0.1/packets-make.html' });

    const win = dom.window;
    const doc = win.document;
    vm.runInNewContext(handoffSrc, {
      window: win,
      document: doc,
      globalThis: win,
      navigator: win.navigator,
      Event: win.Event,
      setTimeout: win.setTimeout.bind(win),
      clearTimeout: win.clearTimeout.bind(win),
      console
    });
    const H = win.AlloPacketHandoff;

    // 1. mountPipeRowEditor focus preservation on Down, Up, Remove
    H.mountPipeRowEditor(doc.getElementById('pipe-ta'), {
      itemLabel: 'Prompt',
      minRows: 0,
      maxRows: 6,
      columns: [{ label: 'Word' }, { label: 'Value' }]
    });

    const listEl = doc.querySelector('.pipe-editor-list');
    // Click Down on Row 0 -> moves to index 1, focus stays on Row 1's Down button
    listEl.querySelector('[data-pipe-row="0"] .pipe-card-actions button:nth-child(2)').click();
    expect(doc.activeElement).toBe(listEl.querySelector('[data-pipe-row="1"] .pipe-card-actions button:nth-child(2)'));

    // Click Up on Row 1 -> moves back to index 0; since Up is disabled at index 0, focus falls back to Row 0's Down button
    listEl.querySelector('[data-pipe-row="1"] .pipe-card-actions button:nth-child(1)').click();
    expect(doc.activeElement).toBe(listEl.querySelector('[data-pipe-row="0"] .pipe-card-actions button:nth-child(2)'));

    // Click Remove on Row 1 -> focus moves to remaining Row 1's Remove button
    listEl.querySelector('[data-pipe-row="1"] .pipe-card-actions button:nth-child(3)').click();
    expect(doc.activeElement).toBe(listEl.querySelector('[data-pipe-row="1"] .pipe-card-actions button:nth-child(3)'));

    // Remove remaining 2 rows -> focus lands cleanly on + Add button
    listEl.querySelector('[data-pipe-row="1"] .pipe-card-actions button:nth-child(3)').click();
    listEl.querySelector('[data-pipe-row="0"] .pipe-card-actions button:nth-child(3)').click();
    expect(doc.activeElement).toBe(doc.querySelector('[data-pipe-add="pipe-ta"]'));

    // 2. mountClassList guarded Escape closes picker and returns focus to Choose students
    H.mountClassList(doc.getElementById('batch-ta'), doc.getElementById('batch-tools'));
    const pickBtn = Array.from(doc.querySelectorAll('#batch-tools button')).find((b) => b.textContent === 'Choose students');
    expect(pickBtn).toBeTruthy();
    pickBtn.click();

    const picker = doc.querySelector('.class-list-picker');
    expect(picker.hidden).toBe(false);
    expect(pickBtn.getAttribute('aria-expanded')).toBe('true');

    // Guarded Escape (repeat / IME / Ctrl+Escape) must NOT close picker
    for (const init of [
      { key: 'Escape', repeat: true, bubbles: true, cancelable: true },
      { key: 'Escape', isComposing: true, bubbles: true, cancelable: true },
      { key: 'Escape', ctrlKey: true, bubbles: true, cancelable: true }
    ]) {
      picker.dispatchEvent(new win.KeyboardEvent('keydown', init));
    }
    expect(picker.hidden).toBe(false);

    // Real Escape closes picker and restores focus to pickBtn
    const esc = new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    picker.dispatchEvent(esc);
    expect(esc.defaultPrevented).toBe(true);
    expect(picker.hidden).toBe(true);
    expect(pickBtn.getAttribute('aria-expanded')).toBe('false');
    expect(doc.activeElement).toBe(pickBtn);
  });

  it('guards [role="dialog"] and isContentEditable in exported offline CAT and Sound Skills Check files with valid closed SHA-256 CSP', async () => {
    const VerifyCore = require(path.join(ROOT, 'packets_verify_core.js'));
    const CatBuilder = require(path.join(ROOT, 'packet_cat_builder.js'));
    const ScBuilder = require(path.join(ROOT, 'packet_sound_check_builder.js'));

    const pool = JSON.parse(fs.readFileSync(path.join(ROOT, 'packets_cat_pools', 'pool-02.json'), 'utf8'));
    const catOut = CatBuilder.buildOfflineHtml({ pool, startTier: 3, mode: 'adult', studentCode: 'Calm Otter' });
    const scOut = ScBuilder.buildOfflineHtml({ form: 'A', startLevel: 3, mode: 'adult', studentCode: 'Calm Otter' });

    for (const [name, out] of [['CAT', catOut], ['SoundCheck', scOut]]) {
      expect(out.html, name).toContain('ev.target.closest("#lt-panel,[role=\\"dialog\\"]")');
      expect(out.html, name).toContain('ev.target.isContentEditable');
      const report = await VerifyCore.verifyPacket(out.html);
      expect(report.headline, name).toBe(VerifyCore.HEADLINE.closed);
      expect(report.counts.notExpected, name).toBe(0);
    }
  });

  it('adds execCommand offline clipboard fallback and guarded Escape dismissal to Verify page batch CSV summary', async () => {
    const verifyHtml = fs.readFileSync(path.join(ROOT, 'packets-verify.html'), 'utf8');
    const verifyCoreSrc = fs.readFileSync(path.join(ROOT, 'packets_verify_core.js'), 'utf8');
    const verifyPageSrc = fs.readFileSync(path.join(ROOT, 'packets-verify.js'), 'utf8');

    const dom = new JSDOM(verifyHtml, { url: 'http://127.0.0.1/packets-verify.html' });
    const win = dom.window;
    const doc = win.document;

    let execShouldSucceed = true;
    let execCalls = 0;
    doc.execCommand = (cmd) => {
      if (cmd === 'copy') {
        execCalls += 1;
        return execShouldSucceed;
      }
      return false;
    };
    Object.defineProperty(win.navigator, 'clipboard', {
      configurable: true,
      value: { writeText: () => Promise.reject(new Error('blocked on file://')) }
    });

    // Inject verify core + sample payload + page script
    const ctx = {
      window: win,
      document: doc,
      globalThis: win,
      navigator: win.navigator,
      crypto: crypto.webcrypto,
      TextEncoder,
      TextDecoder,
      Uint8Array,
      Promise,
      setTimeout: win.setTimeout.bind(win),
      clearTimeout: win.clearTimeout.bind(win),
      console
    };
    vm.runInNewContext(verifyCoreSrc, ctx);
    win.AlloPacketSamples = {
      practice: { name: 'sample.html', text: '<!doctype html><html><head><meta http-equiv="Content-Security-Policy" content="default-src \'none\'"></head><body>ok</body></html>' }
    };
    vm.runInNewContext(verifyPageSrc, ctx);

    // Click first sample button to populate checked reports
    const sampleBtn = doc.querySelector('[data-sample="practice"]');
    expect(sampleBtn).not.toBeNull();
    sampleBtn.click();
    await new Promise((r) => setTimeout(r, 40));

    const copyBatchBtn = doc.getElementById('copy-batch-csv');
    expect(copyBatchBtn).not.toBeNull();
    expect(copyBatchBtn.hidden).toBe(false);

    // 1. Offline execCommand fallback succeeds when navigator.clipboard rejects
    copyBatchBtn.click();
    await new Promise((r) => setTimeout(r, 20));
    expect(execCalls).toBe(1);
    expect(doc.getElementById('said').textContent).toContain('Copied batch CSV summary');
    expect(doc.getElementById('batch-copy-box').hidden).toBe(true);

    // 2. When execCommand also fails, manual textarea opens & guarded Escape dismisses + focuses button
    execShouldSucceed = false;
    copyBatchBtn.click();
    await new Promise((r) => setTimeout(r, 20));
    const box = doc.getElementById('batch-copy-box');
    const area = box.querySelector('textarea.copy-text');
    expect(box.hidden).toBe(false);
    expect(area).not.toBeNull();

    area.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', repeat: true, bubbles: true, cancelable: true }));
    area.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', isComposing: true, bubbles: true, cancelable: true }));
    expect(box.hidden).toBe(false);

    area.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    expect(box.hidden).toBe(true);
    expect(doc.activeElement).toBe(copyBatchBtn);
  });

  it('maintains 4-copy SHA-256 mirror parity for all 4 Wave 47 deliverables', () => {
    const files = [
      'packets_handoff.js',
      'packet_cat_builder.js',
      'packet_sound_check_builder.js',
      'packets-verify.js'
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
