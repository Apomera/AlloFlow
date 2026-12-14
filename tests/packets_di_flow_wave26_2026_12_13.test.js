// Wave 26 Direct Instruction flow enhancements & legacy staging fixes (2026-12-13):
// 1) Literacy CBM (packets-literacy-cbm.js) embeds kind-specific 3-beat Direct Instruction
//    (I do, we do, you do) routines for ORF, NWF, LNF, and RAN inside both copied score summaries
//    and downloaded Word conference handouts (.docx).
// 2) Custom Word Editor (packets-words.js) renders a live oral-blending Direct Instruction model
//    cue ([data-wp-di-cue="1"]) and a 1-click "Teach & blend this word" link ([data-wp-teach-word="1"])
//    whenever a word has known/custom sounds.
// 3) Fixes 3 pre-existing legacy staging failures: packets-cat.js Math.min(2000 substring collision,
//    packets-rti.html shared Switch-maker .top-menu parity, and packets_di_flow_reach_2026_12_07
//    alignment with Wave 8 packets-about.html updates.
import { describe, it, expect, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { webcrypto } from 'node:crypto';
import path from 'node:path';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(import.meta.dirname, '..');
const read = (rel) => readFileSync(path.join(ROOT, rel), 'utf8');
const ZIP = require(path.join(ROOT, 'packets_zip.js'));

const opened = [];
afterEach(() => {
  while (opened.length) {
    try { opened.pop().close(); } catch (_) {}
  }
});

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitUntil(fn, timeout = 8000) {
  const end = Date.now() + timeout;
  while (Date.now() < end) {
    const v = fn();
    if (v) return v;
    await wait(25);
  }
  return fn();
}

describe('Wave 26 DI Flow Enhancements & Legacy Fixes (2026-12-13)', () => {
  it('embeds kind-specific 3-beat DI routines in Literacy CBM Copy score summary and Word conference .docx', async () => {
    const dom = new JSDOM(read('packets-literacy-cbm.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://packets.test/packets-literacy-cbm.html',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    Object.defineProperty(w.crypto, 'subtle', { configurable: true, value: webcrypto.subtle });
    w.HTMLElement.prototype.scrollIntoView = function () {};

    const copiedTexts = [];
    Object.defineProperty(w.navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: (txt) => {
          copiedTexts.push(String(txt));
          return Promise.resolve();
        },
      },
    });
    const downloadedBlobs = [];
    w.URL.createObjectURL = (blob) => {
      downloadedBlobs.push(blob);
      return 'blob:litcbm-w26-' + downloadedBlobs.length;
    };
    w.URL.revokeObjectURL = () => {};
    w.HTMLAnchorElement.prototype.click = function () {};

    for (const s of [...d.querySelectorAll('script[src]')]) {
      const src = s.getAttribute('src');
      if (src) w.eval(read(src));
    }

    const kindSel = d.getElementById('f-lit-kind');
    const learnerIn = d.getElementById('f-lit-learner');
    const attemptedIn = d.getElementById('f-lit-attempted');
    const errorsIn = d.getElementById('f-lit-errors');
    if (learnerIn) learnerIn.value = 'BlueFox';

    const cases = [
      { kind: 'ORF', expectSnippet: 'Echo-read and choral-read the passage together' },
      { kind: 'NWF', expectSnippet: 'Sound and blend CVC words together' },
      { kind: 'LNF', expectSnippet: 'Incremental Rehearsal' },
    ];

    for (const c of cases) {
      kindSel.value = c.kind;
      kindSel.dispatchEvent(new w.Event('change', { bubbles: true }));
      await wait(30);
      if (attemptedIn) {
        attemptedIn.value = '40';
        attemptedIn.dispatchEvent(new w.Event('input', { bubbles: true }));
      }
      if (errorsIn) {
        errorsIn.value = '3';
        errorsIn.dispatchEvent(new w.Event('input', { bubbles: true }));
      }

      const prevCopy = copiedTexts.length;
      d.getElementById('lit-cbm-copy-score').click();
      await waitUntil(() => copiedTexts.length > prevCopy);
      const copied = copiedTexts[copiedTexts.length - 1];
      expect(copied).toContain('Direct Instruction (I do, we do, you do):');
      expect(copied).toContain(c.expectSnippet);

      const prevDl = downloadedBlobs.length;
      d.getElementById('lit-cbm-conference-docx').click();
      await waitUntil(() => downloadedBlobs.length > prevDl);
      const blob = downloadedBlobs[downloadedBlobs.length - 1];
      const entries = ZIP.readZip(new Uint8Array(await blob.arrayBuffer()));
      const docEntry = entries.find((e) => e.name === 'word/document.xml');
      expect(docEntry).toBeTruthy();
      const xml = new TextDecoder('utf-8').decode(docEntry.bytes);
      expect(xml).toContain('Direct Instruction (I do, we do, you do):');
      expect(xml).toContain(c.expectSnippet);
    }
  });

  it('renders a live oral-blending DI model cue and Teach & blend link in Word Editor (packets-words.js)', () => {
    const dom = new JSDOM('<!doctype html><html><body><div id="host1"></div><div id="host2"></div></body></html>', {
      runScripts: 'outside-only',
      url: 'https://packets.test/packets-make.html',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.eval(read('packets-words.js'));

    const env = {
      store: {
        limits: { sounds: 24 },
        available: () => Promise.resolve(true),
        get: () => Promise.resolve(null),
        put: () => Promise.resolve({ ok: true }),
      },
      core: {
        dictionarySounds: (word) => (word === 'ship' ? { sounds: ['sh', 'i', 'p'] } : null),
      },
      soundGroups: [],
      soundName: (s) => '/' + s + '/',
      bankClip: () => Promise.resolve(null),
      bankNote: () => '',
    };
    const panelApi = w.AlloPacketWordPanel.create(env);

    const h1 = d.getElementById('host1');
    panelApi.open(h1, 'ship', {});
    const cue = h1.querySelector('[data-wp-di-cue="1"]');
    expect(cue).not.toBeNull();
    expect(cue.textContent).toContain('I do: say /sh/ \u00b7 /i/ \u00b7 /p/ smoothly, then blend "ship"');
    expect(cue.textContent).toContain('We do: blend together.');
    expect(cue.textContent).toContain('You do: student reads "ship" solo.');

    const teachLink = h1.querySelector('[data-wp-teach-word="1"]');
    expect(teachLink).not.toBeNull();
    expect(teachLink.getAttribute('href')).toBe('packets-make.html#rehearse=ship&teach=words');
    expect(teachLink.getAttribute('target')).toBe('_blank');

    // Word without sounds omits both cue and teach link cleanly
    const h2 = d.getElementById('host2');
    panelApi.open(h2, 'blorf', {});
    expect(h2.querySelector('[data-wp-di-cue="1"]')).toBeNull();
    expect(h2.querySelector('[data-wp-teach-word="1"]')).toBeNull();
  });

  it('preserves Wave 26 static safety and legacy regression guardrails', () => {
    for (const rel of ['packets-literacy-cbm.js', 'packets-words.js', 'packets-cat.js']) {
      expect(read(rel)).not.toMatch(/\(\?<=/);
    }
    expect(read('packets-cat.js')).not.toContain('Math.min(2000');
    const rtiMenu = read('packets-rti.html').match(/<details class="top-menu">[\s\S]*?<\/details>/);
    expect(rtiMenu).toBeTruthy();
    expect(rtiMenu[0]).toContain('packets-sound-check.html');
    expect(rtiMenu[0]).toContain('packets-cat.html');
    expect(rtiMenu[0]).toContain('>Maze Reading</a>');
    expect(rtiMenu[0]).toMatch(/>STEM [Qq]uick [Cc]hecks<\/a>/);
  });
});
