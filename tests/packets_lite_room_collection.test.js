import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { webcrypto } from 'node:crypto';
import { Blob } from 'node:buffer';
import { TextDecoder, TextEncoder } from 'node:util';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const read = file => readFileSync(file, 'utf8');
const room = require('../packets_mailbox_lite_turnin.js');
const reader = require('../packets_results_reader.js');
const origin = 'https://packets.example.test/';
const endpoint = 'https://script.google.com/macros/s/LocalSyntheticRoom/exec';
const windows = [];
const tick = () => new Promise(resolve => setTimeout(resolve, 0));
const until = fn => vi.waitFor(fn, { timeout: 4000, interval: 10 });
const response = obj => ({ ok: true, status: 200, text: async () => JSON.stringify(obj), json: async () => obj });

afterEach(() => { windows.splice(0).forEach(w => w.close()); });

async function page(file, hash, configure, scripts) {
  const { window: w } = new JSDOM(read(file), {
    url: origin + file + hash, pretendToBeVisual: true, runScripts: 'outside-only'
  });
  windows.push(w);
  Object.assign(w, { Blob, TextDecoder, TextEncoder, scrollTo() {}, print() {} });
  Object.defineProperty(w, 'crypto', { value: webcrypto });
  w.matchMedia = () => ({ matches: false, addEventListener() {}, addListener() {} });
  w.fetch = async () => { throw new Error('Network disabled'); };
  const d = w.document;
  const files = [];
  const blobs = new Map();
  w.URL.createObjectURL = blob => {
    const url = 'blob:test-' + blobs.size;
    blobs.set(url, blob);
    return url;
  };
  w.URL.revokeObjectURL = () => {};
  w.HTMLAnchorElement.prototype.click = function () { files.push({ name: this.download, blob: blobs.get(this.href) }); };
  if (configure) configure(w);
  for (const script of scripts || Array.from(d.querySelectorAll('script[src]'), s => s.getAttribute('src').split('?')[0])) {
    w.eval(read(script));
  }
  await tick();
  return { w, d, files, id: name => d.getElementById(name) };
}

describe('live classroom collection', () => {
  it('drains multiple pages, deduplicates retries and collects a late return before a confirmed close', async () => {
    const inbox = [];
    const reads = [];
    let busy = false;
    const closeRequests = [];
    let closed = 0;
    const { w, d, id, files } = await page('packets-class.html', '', w => {
      w.AlloPacketClassActiveCodes = () => ['Otter1', 'Otter2'];
      w.setInterval = () => 1;
      w.fetch = async (url, opts) => {
        if (url === 'packets-story-trail.html') return { ok: true, text: async () => '<script src="packets_mailbox_lite_turnin.js"></script>' };
        expect(url).toBe(endpoint);
        const q = JSON.parse(opts.body);
        if (q.a === 'hello') return response({ ok: true, v: 36, lite: true, liteCrypto: 1, closeCursor: 1, packetWindow: 1 });
        if (q.a === 'auth') return response({ ok: true, admin: true });
        if (q.a === 'open') {
          expect(q.packetSeconds).toBe(21600);
          expect(q.k).toMatch(/^lh1_/);
          return response({ ok: true });
        }
        if (q.a === 'end') {
          closed++;
          closeRequests.push(q);
          if (closed === 1) throw Error('Offline');
          if (closed === 2) {
            await addReturn(54);
            return response({ ok: false, e: 'pending-returns' });
          }
          return response({ ok: q.receivedThrough === inbox.length });
        }
        if (q.a !== 'recv') throw Error('unexpected request');
        reads.push(Number(q.since));
        if (busy) return response({ ok: false, e: 'busy' });
        const start = Number(q.since);
        const m = inbox.slice(start, start + 50);
        return response({ ok: true, b: { up: { m, n: start + m.length, latest: inbox.length } } });
      };
    }, ['packets_zip.js', 'packets_mailbox_lite_turnin.js']);
    id('lite-endpoint').value = endpoint;
    id('lite-owner').value = 'lite1_testOnlyOwnerForLocalRoom';
    id('lite-target-page').value = 'packets-pathway.html';
    id('lite-start').click();
    await until(() => expect(id('lite-active-box').hidden).toBe(false));
    expect(id('lite-copy-kiosk-link').hidden).toBe(false);
    expect(id('lite-story-target').disabled).toBe(false);
    const link = new URL(id('lite-student-link').value, origin);
    expect(link.href).not.toContain('testOnlyOwner');
    const { roomKey } = room.parseStudentTurnInHash(link.hash);
    const addReturn = async n => {
      const text = JSON.stringify({
        kind: 'alloflow-take-home-result', schemaVersion: 3, sessionId: 'session-' + n, learner: 'Otter' + n,
        packet: { id: 'guided-reading-pathway', mode: 'practice' },
        items: [{ itemId: 'q', activity: 'pathway_step', word: 'hop', target: 'step_3:cvc', correct: true, firstTry: true, done: true, attempts: 1 }]
      });
      const v = await room.encryptBox(roomKey, { kind: 'packets-lite-return/1', id: 'sub-' + n.toString(16).padStart(16, '0'),
        sentAt: Date.now(), name: 'work.json', text });
      inbox.push([inbox.length + 1, { v }]);
    };
    for (let n = 1; n <= 52; n++) await addReturn(n);
    await addReturn(2);
    id('lite-check-now').click();
    id('lite-check-now').click();
    await until(() => expect(id('lite-received-count').textContent).toContain('52 received'));
    expect(reads).toEqual([0, 50]);
    expect(id('lite-received-list').children).toHaveLength(52);
    busy = true;
    id('lite-stop').click();
    await until(() => expect(id('lite-status').textContent).toContain('Final collection'));
    expect(closed).toBe(0);
    busy = false;
    await addReturn(53);
    id('lite-stop').click();
    await until(() => expect(id('lite-status').textContent).toContain('did not confirm closing'));
    expect(id('lite-active-box').hidden).toBe(false);
    expect(id('lite-received-count').textContent).toContain('53 received');
    id('lite-stop').click();
    await until(() => expect(id('lite-status').textContent).toContain('New work arrived'));
    expect(id('lite-active-box').hidden).toBe(false);
    expect(id('lite-received-count').textContent).toContain('54 received');
    id('lite-stop').click();
    await until(() => expect(id('lite-active-box').hidden).toBe(true));
    expect(closeRequests.map(q => q.receivedThrough)).toEqual([54, 54, 55]);
    expect(closeRequests.every(q => q.k.startsWith('lh1_'))).toBe(true);
    expect(id('lite-received-box').hidden).toBe(false);
    expect(id('lite-received-count').textContent).toContain('54 in this tab only');
    let forwarded;
    let target;
    w.AlloPacketHandoff = { put: async file => { forwarded = file; } };
    w.open = () => ({ location: { replace(url) { target = url; } } });
    id('lite-open-received').click();
    await until(() => expect(target).toBe(origin + 'packets-results.html#import-results'));
    const zip = require('../packets_zip.js');
    const unpacked = zip.readZip(new Uint8Array(forwarded.bytes));
    expect(unpacked).toHaveLength(54);
    expect(unpacked.every(r => r.crcOk)).toBe(true);
    expect(new Set(unpacked.map(r => r.name)).size).toBe(54);
    expect((await reader.read(new TextDecoder().decode(unpacked[53].bytes))).sessions[0].learner).toBe('Otter54');
    inbox.length = 0;
    id('lite-start').click();
    await until(() => expect(d.querySelector('#lite-previous-rooms button')).toBeTruthy());
    d.querySelector('#lite-previous-rooms button').click();
    expect(zip.readZip(new Uint8Array(await files.at(-1).blob.arrayBuffer()))).toHaveLength(54);
  });
});
