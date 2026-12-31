import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { JSDOM } from 'jsdom';

const ROOT = process.cwd();
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');

function mountTeacherPage() {
  const dom = new JSDOM(read('packets-story-trail.html'), {
    url: 'http://127.0.0.1/packets-story-trail.html',
    runScripts: 'outside-only',
  });
  const { window } = dom;
  const downloads = [];
  window.URL.createObjectURL = (blob) => {
    downloads._lastBlob = blob;
    return 'blob:mock-' + downloads.length;
  };
  window.URL.revokeObjectURL = () => {};
  window.HTMLAnchorElement.prototype.click = function () {
    downloads.push({ filename: this.download, href: this.href, blob: downloads._lastBlob });
  };
  window.eval(read('packets_mailbox_lite_turnin.js'));
  window.eval(read('packets_di_example_builder.js'));
  window.eval(read('packets_story_trail.js'));
  window.eval(read('qrcode.js'));
  window.eval(read('packets-story-trail.js'));
  window.document.dispatchEvent(new window.Event('DOMContentLoaded'));
  return { dom, window, doc: window.document, downloads };
}

describe('Story Trail Wave 30 — Teacher Setup Cozy Garden Toggle & ST1: Share Code Carryover', () => {
  it('mounts Include Cozy Garden & Notice Board checkbox checked by default and propagates hideCozyGarden', () => {
    const { doc, window } = mountTeacherPage();
    const toggle = doc.querySelector('[data-st-toggle-cozy-garden="1"]');
    expect(toggle).not.toBeNull();
    expect(toggle.checked).toBe(true);

    // Default code omits hcg so ST1: stays backward-compatible
    const defaultCode = window.__stEncodeSetupCode({
      subject: 'phonics',
      title: 'Digraphs',
      words: 'ship, chip, chin, shop',
      seed: 'st-w30-1',
    });
    expect(defaultCode.startsWith('ST1:')).toBe(true);
    const decodedDefault = window.__stDecodeSetupCode(defaultCode);
    expect(decodedDefault.hideCozyGarden).toBe(false);

    // Unchecking toggle sets hideCozyGarden=true in ST1: code and status confirms distraction-free mode
    toggle.checked = false;
    toggle.dispatchEvent(new window.Event('change'));
    const statusEl = doc.getElementById('st-teacher-status');
    expect(statusEl.textContent).toContain('Distraction-free mode');

    // Click Copy Setup Code -> encodes hideCozyGarden: true
    doc.querySelector('[data-st-copy-setup-code="1"]').click();
    const codeInput = doc.querySelector('[data-st-setup-code-input="1"]');
    const encodedHidden = codeInput.value;
    expect(encodedHidden.startsWith('ST1:')).toBe(true);
    const decodedHidden = window.__stDecodeSetupCode(encodedHidden);
    expect(decodedHidden).not.toBeNull();
    expect(decodedHidden.hideCozyGarden).toBe(true);

    // Re-check toggle, then import the hidden ST1: code -> unchecks toggle back cleanly
    toggle.checked = true;
    toggle.dispatchEvent(new window.Event('change'));
    expect(toggle.checked).toBe(true);

    codeInput.value = encodedHidden;
    doc.querySelector('[data-st-import-setup-code="1"]').click();
    expect(toggle.checked).toBe(false);
  });

  it('preserves hideCozyGarden flag cleanly through encodeStoryTrailSetupCode / decodeStoryTrailSetupCode roundtrip', () => {
    const { window } = mountTeacherPage();
    const codeTrue = window.__stEncodeSetupCode({
      subject: 'math',
      title: 'Focus Math',
      words: '6 + 4, 7 + 3, 8 + 2, 9 + 1',
      seed: 'focus-math-30',
      hideCozyGarden: true,
    });
    const decoded = window.__stDecodeSetupCode(codeTrue);
    expect(decoded).not.toBeNull();
    expect(decoded.subject).toBe('math');
    expect(decoded.title).toBe('Focus Math');
    expect(decoded.hideCozyGarden).toBe(true);

    // Verify raw JSON payload omits hcg when false
    const codeFalse = window.__stEncodeSetupCode({
      subject: 'math',
      title: 'Focus Math',
      words: '6 + 4, 7 + 3, 8 + 2, 9 + 1',
      seed: 'focus-math-30',
      hideCozyGarden: false,
    });
    const rawB64 = codeFalse.slice(4).replace(/-/g, '+').replace(/_/g, '/');
    const jsonFalse = Buffer.from(rawB64, 'base64').toString('utf8');
    expect(jsonFalse).not.toContain('"hcg"');
  });
});
