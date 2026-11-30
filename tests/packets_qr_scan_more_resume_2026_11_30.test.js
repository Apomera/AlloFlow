// 2026-11-30: Seamless "go back / scan more QR codes" flow between Collect by sealed QR and Add up results.
// 1. Tab-lifetime sessionStorage restores scanned students on packets-qr.html if the teacher presses Back,
//    never stores the QR password or private key, and clears when "Clear list" is pressed.
// 2. "Scan more QR codes" on packets-results.html opens packets-qr.html#scan-more in a new tab, and
//    BroadcastChannel('alloflow-packets-results-live') appends newly scanned students directly into the
//    already-open Add up results tab without losing loaded students.
import { afterEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { JSDOM, VirtualConsole } from 'jsdom';

const require = createRequire(import.meta.url);
const Q = require('../packets_qr_crypto.js');
const ZIP = require('../packets_zip.js');
require('../word_sounds_take_home_loader.js');
const TH = globalThis.AlloWordSoundsTakeHome;
const read = (f) => readFileSync(f, 'utf8');
const flush = async (n = 8) => { for (let i = 0; i < n; i++) await new Promise((r) => setTimeout(r, 0)); };
const waitFor = async (fn, ms = 6000) => {
  const end = Date.now() + ms;
  while (Date.now() < end) { if (fn()) return true; await new Promise((r) => setTimeout(r, 20)); }
  return false;
};

const open = [];
afterEach(() => { while (open.length) { try { open.pop().window.close(); } catch (_) {} } });
const quietConsole = () => { const vc = new VirtualConsole(); vc.on('jsdomError', () => {}); return vc; };

const PASSWORD = 'Purple Tiger reads maps';
const sampleResult = (name, sid) => ({
  kind: 'alloflow-take-home-result', schemaVersion: 3, sessionId: sid,
  packet: { id: 'p1', version: '2026-11-30', mode: 'practice' },
  lessonId: 'p1', revision: '2026-11-30', lessonTitle: 'Plus 2 Practice',
  learner: name, activeMs: 28000,
  summary: { items: 1, done: 1, firstTry: 1, afterRetry: 0, missed: 0, practised: 0 },
  items: [{ n: 1, activity: 'math_rehearsal', word: '4 + 2', target: '6', responses: ['6'], attempts: 1, firstTry: true, correct: true, done: true, ms: 4000 }],
});

function makeBus() {
  const peers = new Set();
  return class FakeBroadcastChannel {
    constructor(name) {
      this.name = name;
      this.onmessage = null;
      this._closed = false;
      peers.add(this);
    }
    postMessage(data) {
      if (this._closed) return;
      for (const peer of peers) {
        if (peer !== this && !peer._closed && peer.name === this.name && typeof peer.onmessage === 'function') {
          setTimeout(() => { if (!peer._closed && typeof peer.onmessage === 'function') peer.onmessage({ data }); }, 0);
        }
      }
    }
    close() { this._closed = true; peers.delete(this); }
  };
}

async function openQrPage({ url = 'https://alloflow.local/packets-qr.html#scan', sessionStore = null, BroadcastChannel = null } = {}) {
  const dom = new JSDOM(read('packets-qr.html'), {
    runScripts: 'outside-only', pretendToBeVisual: true, url, virtualConsole: quietConsole(),
  });
  open.push(dom);
  const w = dom.window;
  Object.defineProperty(w, 'crypto', { value: globalThis.crypto, configurable: true });
  if (BroadcastChannel) w.BroadcastChannel = BroadcastChannel;
  if (sessionStore) Object.defineProperty(w, 'sessionStorage', { value: sessionStore, configurable: true });
  w.AlloPacketQrCrypto = Q;
  w.AlloWordSoundsTakeHome = TH;
  w.AlloPacketZip = ZIP;
  w.URL.createObjectURL = () => 'blob:x';
  w.URL.revokeObjectURL = () => {};
  for (const script of ['packets_handoff.js', 'packets-qr.js']) {
    w.eval(read(script));
  }
  await flush(2);
  return dom;
}

async function openResultsPage({ BroadcastChannel = null } = {}) {
  const dom = new JSDOM(read('packets-results.html'), {
    runScripts: 'outside-only', pretendToBeVisual: true, url: 'https://alloflow.local/packets-results.html', virtualConsole: quietConsole(),
  });
  open.push(dom);
  const w = dom.window;
  if (BroadcastChannel) w.BroadcastChannel = BroadcastChannel;
  for (const script of ['packets_handoff.js', 'packets_results_reader.js', 'packets_followup.js', 'packets-results.js']) {
    w.eval(read(script));
  }
  await flush(2);
  return dom;
}

describe('Collect by sealed QR: tab-lifetime resume and live Scan more QR codes bridge', () => {
  it('restores scanned students from sessionStorage on Back navigation, never stores the password, and clears on Clear list', async () => {
    const bag = new Map();
    const sharedSession = {
      getItem: (k) => (bag.has(k) ? bag.get(k) : null),
      setItem: (k, v) => { bag.set(k, String(v)); },
      removeItem: (k) => { bag.delete(k); },
    };
    const kp = await Q.keyFromPassword(PASSWORD);
    const code1 = Q.sealResult(sampleResult('Maya Patel', 'sid-maya'), kp.publicKey).code;

    const first = await openQrPage({ sessionStore: sharedSession });
    const d1 = first.window.document;
    d1.getElementById('unlock-password').value = PASSWORD;
    d1.getElementById('code-input').value = code1;
    d1.getElementById('code-add').click();
    expect(await waitFor(() => d1.querySelectorAll('#collected-body tr').length === 1)).toBe(true);

    // Password is never written to sessionStorage.
    const serialized = [...bag.values()].join('\n').toLowerCase();
    expect(serialized).toContain('maya patel');
    expect(serialized).not.toContain('purple tiger');

    // Simulate navigating back to packets-qr.html#scan in the same tab.
    const back = await openQrPage({ sessionStore: sharedSession });
    const d2 = back.window.document;
    expect(d2.querySelectorAll('#collected-body tr').length).toBe(1);
    expect(d2.getElementById('collected-body').textContent).toContain('Maya Patel');
    expect(d2.getElementById('collect-status').textContent).toMatch(/Restored 1 scanned student result/);

    // Clear list also clears sessionStorage.
    d2.getElementById('clear-collected').click();
    expect(bag.has('alloflow-packets-qr-collected/1')).toBe(false);
  }, 30000);

  it('Scan more QR codes on Add up results sends missed students live into the open Add up results tab', async () => {
    const FakeBC = makeBus();
    const kp = await Q.keyFromPassword(PASSWORD);
    const code1 = Q.sealResult(sampleResult('Maya Patel', 'sid-1'), kp.publicKey).code;
    const code2 = Q.sealResult(sampleResult('Leo Chen', 'sid-2'), kp.publicKey).code;

    const resultsDom = await openResultsPage({ BroadcastChannel: FakeBC });
    const rd = resultsDom.window.document;

    // Send first student over the live bridge to establish an open class view.
    const qr1 = await openQrPage({ url: 'https://alloflow.local/packets-qr.html#scan-more', BroadcastChannel: FakeBC });
    const qd1 = qr1.window.document;
    qd1.getElementById('unlock-password').value = PASSWORD;
    qd1.getElementById('code-input').value = code1;
    qd1.getElementById('code-add').click();
    expect(await waitFor(() => qd1.querySelectorAll('#collected-body tr').length === 1)).toBe(true);
    qd1.getElementById('open-results').click();
    expect(await waitFor(() => rd.getElementById('group-table').textContent.includes('Maya Patel'))).toBe(true);

    // "Scan more QR codes" link on Add up results opens #scan-more in a new tab.
    const scanMoreLink = rd.getElementById('scan-more-qr');
    expect(scanMoreLink).not.toBeNull();
    expect(scanMoreLink.tagName).toBe('A');
    expect(scanMoreLink.getAttribute('href')).toBe('packets-qr.html#scan-more');
    expect(scanMoreLink.getAttribute('target')).toBe('_blank');

    // Scan missed student in the new scanner tab and send straight to open Add up results tab.
    const qr2 = await openQrPage({ url: 'https://alloflow.local/packets-qr.html#scan-more', BroadcastChannel: FakeBC });
    const qd2 = qr2.window.document;
    qd2.getElementById('unlock-password').value = PASSWORD;
    qd2.getElementById('code-input').value = code2;
    qd2.getElementById('code-add').click();
    expect(await waitFor(() => qd2.querySelectorAll('#collected-body tr').length === 1)).toBe(true);
    qd2.getElementById('open-results').click();
    expect(await waitFor(() => rd.getElementById('group-table').textContent.includes('Leo Chen'))).toBe(true);
    expect(rd.getElementById('group-table').textContent).toContain('Maya Patel');
    expect(await waitFor(() => /Sent 1 student result straight to your open Add up results tab/.test(qd2.getElementById('collect-status').textContent))).toBe(true);
    await flush();
  }, 30000);

  it('student QR caption clearly instructs scanning inside AlloFlow, not with a phone Camera app', () => {
    const src = read('word_sounds_take_home_loader.js');
    expect(src).toMatch(/qr_note:.*Collect by sealed QR.*not with a phone\\?'s Camera app/);
    expect(src).toMatch(/qr_note_key:.*Collect by sealed QR.*not with a phone\\?'s Camera app/);
  });
});
