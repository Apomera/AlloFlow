// 2026-11-29 review of the password-QR merge: a Save pressed while a just-typed password's key is still being made
// is held (it would hand out a file with no QR code), and a cut-short password code is reported as damaged, not as
// "made by a newer version".
import { afterEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const Q = require('../packets_qr_crypto.js');
const H = require('../packets_handoff.js');
const waitFor = async (fn, ms = 15000) => {
  const end = Date.now() + ms;
  while (Date.now() < end) { if (fn()) return true; await new Promise((r) => setTimeout(r, 20)); }
  return false;
};
const open = [];
afterEach(() => { while (open.length) { try { open.pop().window.close(); } catch (_) { /* closed */ } } });

describe('Save waits for the QR lock', () => {
  it('holds a Save click while the key is being made, then lets it through', async () => {
    const dom = new JSDOM('<!doctype html><body><span id="anchor"></span><button type="button" id="save">Save</button><button type="button" id="batch-make">Save .zip</button><button type="button" id="other">Other</button></body>', { pretendToBeVisual: true, url: 'https://packets.test/x.html' });
    open.push(dom);
    const w = dom.window;
    Object.defineProperty(w, 'crypto', { value: globalThis.crypto, configurable: true });
    w.AlloPacketQrCrypto = Q;
    globalThis.AlloPacketQrCrypto = Q;
    const saves = { save: 0, zip: 0, other: 0 };
    w.document.getElementById('save').addEventListener('click', () => { saves.save++; });
    w.document.getElementById('batch-make').addEventListener('click', () => { saves.zip++; });
    w.document.getElementById('other').addEventListener('click', () => { saves.other++; });
    const ctrl = H.mountStep3AutoQrToggle(w.document.getElementById('anchor'), { qrCrypto: Q });
    w.document.querySelector('[data-auto-qr-toggle]').click();
    const pw = w.document.querySelector('[data-qr-password]');
    expect(pw.getAttribute('autocomplete')).toBe('off');
    pw.value = 'purple tiger reads maps';
    pw.dispatchEvent(new w.Event('input'));
    w.document.getElementById('save').click();
    w.document.getElementById('batch-make').click();
    w.document.getElementById('other').click();
    expect(saves).toEqual({ save: 0, zip: 0, other: 1 });
    expect(w.document.querySelector('[data-qr-password-meter]').textContent).toMatch(/still being set up/);
    expect(await waitFor(() => ctrl.isOn())).toBe(true);
    w.document.getElementById('save').click();
    expect(saves.save).toBe(1);
  });

  it('does not hold Save when the switch is off', () => {
    const dom = new JSDOM('<!doctype html><body><span id="anchor"></span><button type="button" id="save">Save</button></body>', { url: 'https://packets.test/y.html' });
    open.push(dom);
    const w = dom.window;
    let n = 0;
    w.document.getElementById('save').addEventListener('click', () => { n++; });
    H.mountStep3AutoQrToggle(w.document.getElementById('anchor'), { qrCrypto: Q });
    w.document.getElementById('save').click();
    expect(n).toBe(1);
  });
});

describe('Collect page reasons', () => {
  it('a cut-short password code is damaged, not a newer version', async () => {
    const kp = await Q.keyFromPassword('purple tiger reads maps');
    const sealed = Q.sealResult({ kind: 'alloflow-take-home-result', schemaVersion: 3, sessionId: 's1', studentCode: 'Calm Fox', items: [] }, kp.publicKey);
    expect(Q.peekSealed(sealed.code)).toMatchObject({ ok: true, version: 2, password: true });
    const cut = sealed.code.slice(0, 'AFQR1:'.length + 100);
    expect(Q.peekSealed(cut)).toEqual({ ok: false, reason: 'damaged' });
  });

  it('the page has words for damaged codes, and the salt claim matches the code', () => {
    const js = readFileSync('packets-qr.js', 'utf8');
    const html = readFileSync('packets-qr.html', 'utf8');
    expect(js).toContain("unlocked.reason === 'damaged'");
    expect(js).toContain('lastCamAt = now; continue;');
    expect(html).not.toContain('salt for each file');
  });
});

describe('Offline check files when the QR cannot be drawn', () => {
  for (const f of ['packet_cat_builder.js', 'packet_sound_check_builder.js']) {
    it(f + ': the student line drops "show the QR code", and the note names how the teacher opens it', () => {
      const src = readFileSync(f, 'utf8');
      expect(src).toContain('function noQrMsg(){var m=$("d-student-msg");if(m)m.textContent="Great work! Press Save my results.";}');
      expect(src).toContain('qrWrap.hidden=false;noQrMsg();}}');
      expect(src).toContain('if(!qrLib||!lastFiles||');
      expect(src).toContain('indexOf("AFPK2.")===0?"Your teacher opens it with their QR password.":"Your teacher opens it with their teacher key."');
    });
  }
});
