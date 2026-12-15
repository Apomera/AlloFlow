// @vitest-environment jsdom
// Wave 35 (2026-12-13):
// 1. Literacy CBM Examiner live scoring keyboard integrity (repeat, IME, dialog & ARIA role guards in packets-literacy-cbm.js)
// 2. Class Dashboard accent/Arabic harakat code-name search folding + Escape clear + Small-Group Teacher Script T pacing timer & repeat/IME guards (packets-class.js)
// 3. RTI/MTSS study lock & unlock passphrase modal IME/repeat/disabled Enter guards (packets-rti.js)
// 4. 4-copy SHA-256 mirror parity across all Wave 35 deliverables
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';
import vm from 'node:vm';
import { JSDOM } from 'jsdom';
import { presentCopies } from './helpers/build_mirrors.js';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const read = (f) => readFileSync(path.join(ROOT, f), 'utf8');
const sha256 = (p) => crypto.createHash('sha256').update(readFileSync(p)).digest('hex');

function mountPage(htmlFile) {
  const html = read(htmlFile);
  const headScripts = [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/gi)].map((m) => m[1]);
  const dom = new JSDOM(html, {
    url: `https://packets.test/${htmlFile}`,
    runScripts: 'outside-only',
    pretendToBeVisual: true,
  });
  const w = dom.window;
  const d = w.document;
  w.URL.createObjectURL = () => 'blob:w35-preview';
  w.URL.revokeObjectURL = () => {};
  w.scrollTo = () => {};
  w.HTMLElement.prototype.scrollIntoView = () => {};
  w.fetch = () => Promise.resolve({ ok: false, status: 404, json: () => Promise.resolve({}) });
  for (const src of headScripts) {
    if (!src || /^https?:/.test(src)) continue;
    vm.runInContext(read(src), dom.getInternalVMContext(), { filename: src });
  }
  d.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
  return { dom, w, d };
}

describe('Wave 35: Literacy CBM Live Scoring Safety, Class Dashboard Search/Script Parity & RTI Passphrase Guards', () => {
  it('1. packets-literacy-cbm.js guards live scoring keys against repeat, IME, [role="dialog"], and Space on ARIA buttons/tabs', () => {
    const { w, d } = mountPage('packets-literacy-cbm.html');
    const startBtn = d.getElementById('lit-cbm-timer-start');
    const pauseBtn = d.getElementById('lit-cbm-timer-pause');
    expect(startBtn && pauseBtn).toBeTruthy();
    expect(pauseBtn.disabled).toBe(true);

    // Repeat 't' and IME 't' must NOT start the live fluency timer
    d.body.dispatchEvent(new w.KeyboardEvent('keydown', { key: 't', repeat: true, bubbles: true }));
    expect(pauseBtn.disabled).toBe(true);
    d.body.dispatchEvent(new w.KeyboardEvent('keydown', { key: 't', isComposing: true, bubbles: true }));
    expect(pauseBtn.disabled).toBe(true);

    // Genuine 't' starts timer cleanly
    d.body.dispatchEvent(new w.KeyboardEvent('keydown', { key: 't', bubbles: true }));
    expect(pauseBtn.disabled).toBe(false);

    // Held repeat 't' must NOT immediately pause the running timer
    d.body.dispatchEvent(new w.KeyboardEvent('keydown', { key: 't', repeat: true, bubbles: true }));
    expect(pauseBtn.disabled).toBe(false);

    // Space while focused on an ARIA role="tab" must NOT pause timer
    const tab = d.createElement('span');
    tab.setAttribute('role', 'tab');
    tab.tabIndex = 0;
    d.body.appendChild(tab);
    tab.dispatchEvent(new w.KeyboardEvent('keydown', { key: ' ', bubbles: true }));
    expect(pauseBtn.disabled).toBe(false);
    tab.remove();

    // 'p' inside a [role="dialog"] must NOT pause timer
    const dlg = d.createElement('div');
    dlg.setAttribute('role', 'dialog');
    const dlgSpan = d.createElement('span');
    dlg.appendChild(dlgSpan);
    d.body.appendChild(dlg);
    dlgSpan.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'p', bubbles: true }));
    expect(pauseBtn.disabled).toBe(false);
    dlg.remove();

    // Genuine 'p' pauses cleanly
    d.body.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'p', bubbles: true }));
    expect(pauseBtn.disabled).toBe(true);

    // Mode toggle 'l': repeat ignored, genuine toggles active mode
    const lastBtnBefore = d.querySelector('#lit-cbm-mode-bar button[data-lit-mode="last"]');
    expect(lastBtnBefore).toBeTruthy();
    const pressedBefore = lastBtnBefore.getAttribute('aria-pressed');
    d.body.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'l', repeat: true, bubbles: true }));
    expect(d.querySelector('#lit-cbm-mode-bar button[data-lit-mode="last"]').getAttribute('aria-pressed')).toBe(pressedBefore);
    d.body.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'l', bubbles: true }));
    expect(d.querySelector('#lit-cbm-mode-bar button[data-lit-mode="last"]').getAttribute('aria-pressed')).not.toBe(pressedBefore);
  });

  it('2. packets-class.js folds accented Latin and Arabic harakat student code names, supports Escape clear, and wires T timer + repeat/IME guards in Class Script', () => {
    const { w, d } = mountPage('packets-class.html');
    const codes = d.getElementById('codes');
    const useBtn = d.getElementById('use');
    expect(codes && useBtn).toBeTruthy();

    codes.value = ['JoséFox', 'أَحْمَد', 'BlueBear', 'RedHawk', 'GreenOwl', 'GoldElk', 'SilverJay', 'PineWolf'].join('\n');
    useBtn.click();

    const findInp = d.getElementById('find');
    expect(findInp).toBeTruthy();
    expect(d.getElementById('find-box').hidden).toBe(false);

    // Unaccented Latin query matches accented 'JoséFox'
    findInp.value = 'jose';
    findInp.dispatchEvent(new w.Event('input', { bubbles: true }));
    const visibleLatin = Array.from(d.querySelectorAll('#individuals details')).filter((el) => !el.hidden);
    expect(visibleLatin.length).toBe(1);
    expect(visibleLatin[0].textContent).toContain('JoséFox');

    // Unvowelled Arabic query without hamza ('احمد') matches vowelled 'أَحْمَد'
    findInp.value = 'احمد';
    findInp.dispatchEvent(new w.Event('input', { bubbles: true }));
    const visibleAr = Array.from(d.querySelectorAll('#individuals details')).filter((el) => !el.hidden);
    expect(visibleAr.length).toBe(1);
    expect(visibleAr[0].textContent).toContain('أَحْمَد');

    // IME Escape & repeat Escape must NOT clear #find
    findInp.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', isComposing: true, bubbles: true }));
    expect(findInp.value).toBe('احمد');
    findInp.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', repeat: true, bubbles: true }));
    expect(findInp.value).toBe('احمد');

    // Genuine Escape clears #find and restores all 8 students
    findInp.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(findInp.value).toBe('');
    const restored = Array.from(d.querySelectorAll('#individuals details')).filter((el) => !el.hidden);
    expect(restored.length).toBe(8);

    // Source contract for Class Script T timer shortcut, initial aria-pressed, repeat/IME guards on tally + backup dialog Escape
    const classSrc = read('packets-class.js');
    expect(classSrc).toMatch(/toggleBtn\.setAttribute\('aria-pressed', 'false'\)/);
    expect(classSrc).toMatch(/if \(k === 't' \|\| k === 'T'\)[\s\S]*?\[data-di-timer-toggle="1"\]/);
    expect(classSrc).toMatch(/const onClassKey = ev => \{\s*if \(!ev \|\| ev\.repeat \|\| ev\.isComposing \|\| ev\.keyCode === 229/);
    expect(classSrc).toMatch(/dialog\.onkeydown = event => \{\s*if \(!event \|\| event\.repeat \|\| event\.isComposing \|\| event\.keyCode === 229/);
  });

  it('3. packets-rti.js guards all 3 study lock/unlock passphrase Enter handlers against repeat, IME, modifiers, and disabled submit', () => {
    const rtiSrc = read('packets-rti.js');
    expect(rtiSrc).toMatch(/input\.addEventListener\('keydown', e => \{ if \(e\.key === 'Enter' && !e\.repeat && !e\.isComposing && e\.keyCode !== 229 && !e\.ctrlKey && !e\.metaKey && !e\.altKey && !go\.disabled\)/);
    expect(rtiSrc).toMatch(/first\.addEventListener\('keydown', e => \{ if \(e\.key === 'Enter' && !e\.repeat && !e\.isComposing && e\.keyCode !== 229 && !e\.ctrlKey && !e\.metaKey && !e\.altKey\)/);
    expect(rtiSrc).toMatch(/second\.addEventListener\('keydown', e => \{ if \(e\.key === 'Enter' && !e\.repeat && !e\.isComposing && e\.keyCode !== 229 && !e\.ctrlKey && !e\.metaKey && !e\.altKey && !go\.disabled\)/);
  });

  it('4. All 3 Wave 35 modified files maintain strict 4-copy SHA-256 mirror parity', () => {
    const files = [
      'packets-literacy-cbm.js',
      'packets-class.js',
      'packets-rti.js',
    ];
    const dirs = presentCopies([
      '',
      path.join('desktop', 'web-app', 'public'),
      path.join('desktop', 'web-app', 'build'),
      path.join('desktop', 'app-build'),
    ]);
    for (const file of files) {
      const hashes = dirs.map((dir) => sha256(path.join(ROOT, dir, file)));
      expect(new Set(hashes).size, `Mirror hash mismatch for ${file}`).toBe(1);
    }
  });
});
