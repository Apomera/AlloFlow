import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { webcrypto } from 'node:crypto';
import { JSDOM, VirtualConsole } from 'jsdom';

const require = createRequire(import.meta.url);
const kitBuilder = require('../dev-tools/build_packets_teaching_kit.cjs');
const kitStore = require('../teacher-kit/kit-store.js');
const handoff = require('../packets_handoff.js');

function memoryCaches() {
  const buckets = new Map();
  return {
    async open(name) {
      if (!buckets.has(name)) buckets.set(name, new Map());
      const map = buckets.get(name);
      return {
        async match(req) {
          const key = typeof req === 'string' ? req : req.url;
          const hit = map.get(key);
          return hit ? hit.clone() : undefined;
        },
        async put(req, res) {
          const key = typeof req === 'string' ? req : req.url;
          map.set(key, res.clone());
        },
        async keys() {
          return Array.from(map.keys(), url => ({ url }));
        },
      };
    },
    async delete(name) { return buckets.delete(name); },
  };
}

describe('Portable offline teaching kit', () => {
  it('plans full and compact kits with zero missing files and no student launcher worker overlap', () => {
    const full = kitBuilder.planKit({ site: true });
    const compact = kitBuilder.planKit({ site: true, compact: true });
    expect(full.missing).toEqual([]);
    expect(compact.missing).toEqual([]);
    expect(full.assets.some(a => a.path === 'kit.js')).toBe(true);
    expect(full.assets.some(a => a.path === 'program/packets_learning_review.js')).toBe(true);
    expect(full.assets.some(a => a.path.includes('packets-open-sw.js'))).toBe(false);
    expect(compact.assets.length).toBeLessThan(full.assets.length);
    expect(compact.sourceBytes).toBeLessThan(full.sourceBytes);
    expect(compact.assets.some(a => a.path.includes('packets_comp_audio_shards'))).toBe(false);
    expect(compact.assets.some(a => a.path === 'program/packets-comprehension.html')).toBe(true);
    expect(compact.assets.some(a => a.path === 'program/packets-math-practice.html')).toBe(true);
    expect(compact.assets.some(a => a.path === 'program/packets-results.html')).toBe(true);
  });

  it('enforces teacher-kit/ scope, atomic install, low-storage guard, offline verify, rollback, and cancel', async () => {
    expect(() => kitStore.createStore({ scope: 'https://school.test/', caches: memoryCaches(), crypto: webcrypto, fetch: async () => null })).toThrow(/teacher-kit/);

    const base = 'https://school.test/packets/teacher-kit/';
    const filesMap = new Map();
    async function addFile(rel, text) {
      const buf = Buffer.from(text, 'utf8');
      const digest = await webcrypto.subtle.digest('SHA-256', buf);
      const sha256 = Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('');
      filesMap.set(rel, { path: rel, bytes: buf.length, sha256, body: buf });
    }
    for (const rel of kitStore.SHELL.concat(['program/packets-comprehension.html', 'program/packets-math-practice.html', 'program/packets-results.html'])) {
      await addFile(rel, '/* ' + rel + ' v1 */');
    }
    function buildInventory(version) {
      const files = Array.from(filesMap.values()).map(({ path, bytes, sha256 }) => ({ path, bytes, sha256 }));
      return kitStore.encode({
        format: kitStore.FORMAT, version, audioMode: 'compact', files,
        bytes: files.reduce((n, f) => n + f.bytes, 0),
      });
    }
    let currentVersion = '1.0001';
    let failPath = '';
    const store = kitStore.createStore({
      scope: base,
      caches: memoryCaches(),
      crypto: webcrypto,
      fetch: async (url) => {
        const rel = url.slice(base.length);
        if (rel === kitStore.INVENTORY) return new Response(buildInventory(currentVersion), { headers: { 'Content-Type': 'text/javascript' } });
        if (failPath && rel === failPath) throw new Error('Network dropped');
        const hit = filesMap.get(rel);
        if (!hit) return new Response('Not found', { status: 404 });
        return new Response(hit.body, { headers: { 'Content-Type': 'text/plain' } });
      },
    });

    const avail = await store.run({ action: 'check-update' }, base + 'index.html');
    expect(avail.version).toBe('1.0001');

    // Rejects when storage is too low
    await expect(store.run({ action: 'install', version: '1.0001', available: 10, boot: 'boot-1' }, base + 'index.html')).rejects.toThrow(/Not enough room/);

    // Complete install v1
    const installed = await store.run({ action: 'install', version: '1.0001', available: 1000000, boot: 'boot-1' }, base + 'index.html');
    expect(installed.version).toBe('1.0001');
    expect(installed.ready).toBe(false);

    // Offline verify after restart (different boot) + 3 subject checks -> ready
    const verified = await store.run({ action: 'verify', offline: true, boot: 'boot-2' }, base + 'index.html');
    expect(verified.audit.ok).toBe(true);
    expect(verified.audited).toBe(true);
    for (const page of ['packets-comprehension.html', 'packets-math-practice.html', 'packets-results.html']) {
      await store.run({ action: 'opened', offline: true }, base + 'v/1.0001/program/' + page);
    }
    const readyState = await store.run({ action: 'status' }, base + 'index.html');
    expect(readyState.ready).toBe(true);

    // Interrupted v2 update keeps v1 working and allows cancel
    currentVersion = '1.0002';
    failPath = 'program/packets-results.html';
    await expect(store.run({ action: 'install', version: '1.0002', available: 1000000, boot: 'boot-2' }, base + 'index.html')).rejects.toThrow(/Missing kit file/);
    const afterInterrupt = await store.run({ action: 'status' }, base + 'index.html');
    expect(afterInterrupt.version).toBe('1.0001');
    expect(afterInterrupt.ready).toBe(true);
    expect(afterInterrupt.pending.version).toBe('1.0002');
    const afterCancel = await store.run({ action: 'cancel' }, base + 'index.html');
    expect(afterCancel.pending).toBeUndefined();
    expect(afterCancel.version).toBe('1.0001');

    // Complete v2 update, then rollback to v1
    failPath = '';
    const v2 = await store.run({ action: 'install', version: '1.0002', available: 1000000, boot: 'boot-2' }, base + 'index.html');
    expect(v2.version).toBe('1.0002');
    expect(v2.previous).toBe('1.0001');
    const rolled = await store.run({ action: 'rollback' }, base + 'index.html');
    expect(rolled.version).toBe('1.0001');
    expect(rolled.ready).toBe(true);

    // Never serves private class files outside the manifest (returns 503 no-store)
    const priv = await store.serve(new Request(base + 'program/Teacher-class-records.json'));
    expect(priv.status).toBe(503);
  });
});

describe('Follow-up transfer isolation', () => {
  it('isolates existing Comprehension browser drafts and requires explicit unfamiliar passage confirmation', async () => {
    const errors = [];
    const virtualConsole = new VirtualConsole().on('jsdomError', e => {
      if (!/Not implemented: (?:HTMLCanvasElement|HTMLMediaElement|navigation)/i.test(e.message)) errors.push(e);
    });
    const dom = new JSDOM(readFileSync('packets-comprehension.html', 'utf8'), {
      runScripts: 'outside-only',
      url: 'https://offline.test/packets-comprehension.html#open-followup',
      virtualConsole,
    });
    const w = dom.window;
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    w.fetch = async () => { throw new Error('Offline'); };
    const sentinel = JSON.stringify({ sentinel: 'existing-teacher-draft' });
    w.localStorage.setItem('alloflow-packets-teacher-draft/1/comprehension', sentinel);
    w.localStorage.setItem('alloflow_packets_comp_v1', sentinel);

    for (const script of w.document.querySelectorAll('script[src]')) {
      const src = script.getAttribute('src').split('?')[0];
      w.eval(readFileSync(src, 'utf8') + '\n//# sourceURL=' + src);
    }
    await new Promise(r => w.setTimeout(r, 0));

    expect(errors).toEqual([]);
    // Existing browser drafts untouched
    expect(w.localStorage.getItem('alloflow-packets-teacher-draft/1/comprehension')).toBe(sentinel);
    expect(w.localStorage.getItem('alloflow_packets_comp_v1')).toBe(sentinel);
    // Main editor hidden until follow-up file is chosen and confirmed
    expect(w.document.getElementById('main').hidden).toBe(true);

    const encoded = handoff.followup.encode({ draft: { kind: 'comprehension', zone: 'ms', genre: 'informational', mode: 'practice' } });
    const picker = w.document.querySelector('[data-followup-file="comprehension"]');
    expect(picker).toBeTruthy();

    // Simulate choosing the saved follow-up draft file
    w.FileReader = class {
      readAsText() {
        this.result = encoded.body;
        if (this.onload) this.onload();
      }
    };
    Object.defineProperty(picker, 'files', { value: [{ name: encoded.name, size: encoded.body.length }] });
    picker.dispatchEvent(new w.Event('change'));
    await new Promise(r => w.setTimeout(r, 0));

    // Teacher must confirm an unfamiliar passage before the editor opens
    expect(w.document.getElementById('main').hidden).toBe(true);
    const select = w.document.querySelector('[data-followup-passage]');
    expect(select).toBeTruthy();
    expect(select.options.length).toBeGreaterThan(0);
    const confirmBtn = Array.from(w.document.querySelectorAll('button')).find(b => b.textContent === 'Confirm unfamiliar passage');
    expect(confirmBtn).toBeTruthy();
    confirmBtn.click();

    expect(w.document.getElementById('main').hidden).toBe(false);
    // Existing browser drafts STILL untouched after confirming
    expect(w.localStorage.getItem('alloflow-packets-teacher-draft/1/comprehension')).toBe(sentinel);
    expect(w.localStorage.getItem('alloflow_packets_comp_v1')).toBe(sentinel);
    w.close();
  });

  it('isolates existing Math Practice browser drafts on #open-followup and loads saved follow-up facts', async () => {
    const errors = [];
    const virtualConsole = new VirtualConsole().on('jsdomError', e => {
      if (!/Not implemented: (?:HTMLCanvasElement|HTMLMediaElement|navigation)/i.test(e.message)) errors.push(e);
    });
    const dom = new JSDOM(readFileSync('packets-math-practice.html', 'utf8'), {
      runScripts: 'outside-only',
      url: 'https://offline.test/packets-math-practice.html#open-followup',
      virtualConsole,
    });
    const w = dom.window;
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    w.fetch = async () => { throw new Error('Offline'); };
    const sentinel = JSON.stringify({ sentinel: 'existing-math-draft' });
    w.localStorage.setItem('alloflow-packets-teacher-draft/1/math-practice', sentinel);

    for (const script of w.document.querySelectorAll('script[src]')) {
      const src = script.getAttribute('src').split('?')[0];
      w.eval(readFileSync(src, 'utf8') + '\n//# sourceURL=' + src);
    }
    await new Promise(r => w.setTimeout(r, 0));

    expect(errors).toEqual([]);
    expect(w.document.getElementById('main').hidden).toBe(true);
    expect(w.localStorage.getItem('alloflow-packets-teacher-draft/1/math-practice')).toBe(sentinel);

    const encoded = handoff.followup.encode({ draft: { kind: 'math_practice', missedFacts: ['8 + 5', '8 + 4'], reviewFacts: ['5 + 5'] } });
    const picker = w.document.querySelector('[data-followup-file="math_practice"]');
    expect(picker).toBeTruthy();
    w.FileReader = class {
      readAsText() {
        this.result = encoded.body;
        if (this.onload) this.onload();
      }
    };
    Object.defineProperty(picker, 'files', { value: [{ name: encoded.name, size: encoded.body.length }] });
    picker.dispatchEvent(new w.Event('change'));
    await new Promise(r => w.setTimeout(r, 0));

    expect(w.document.getElementById('main').hidden).toBe(false);
    expect(w.localStorage.getItem('alloflow-packets-teacher-draft/1/math-practice')).toBe(sentinel);
    w.close();
  });

  it('boots teacher-kit/kit.js in compact file: mode and tablet https: mode with scoped SW registration', async () => {
    const html = readFileSync('teacher-kit/index.html', 'utf8');
    const kitJs = readFileSync('teacher-kit/kit.js', 'utf8');
    const sampleInv = {
      format: kitStore.FORMAT, version: '1.compacttest', audioMode: 'compact', bytes: 1024,
      files: [
        { path: 'index.html', bytes: 512, sha256: 'a'.repeat(64) },
        { path: 'program/packets-comprehension.html', bytes: 256, sha256: 'b'.repeat(64) },
        { path: 'program/packets-vocab.html', bytes: 256, sha256: 'c'.repeat(64) },
      ],
    };

    // 1. file: folder mode
    const fileDom = new JSDOM(html, { runScripts: 'outside-only', url: 'file:///C:/kit/Start%20here.html' });
    fileDom.window.AlloTeachingKitStore = kitStore;
    fileDom.window.AlloTeachingKitInventory = sampleInv;
    fileDom.window.eval(kitJs);
    await new Promise(r => fileDom.window.setTimeout(r, 0));
    expect(fileDom.window.document.getElementById('folder').hidden).toBe(false);
    expect(fileDom.window.document.getElementById('tablet').hidden).toBe(true);
    expect(fileDom.window.document.getElementById('size').textContent).toMatch(/Compact edition/);
    expect(fileDom.window.document.getElementById('sound').textContent).toMatch(/compact kit/i);
    expect(fileDom.window.document.getElementById('more').textContent).toMatch(/Vocab/i);
    fileDom.window.close();

    // 2. https: tablet mode
    const registered = [];
    const tabDom = new JSDOM(html, { runScripts: 'outside-only', url: 'https://school.test/packets/teacher-kit/index.html' });
    tabDom.window.AlloTeachingKitStore = kitStore;
    tabDom.window.AlloTeachingKitInventory = sampleInv;
    Object.defineProperty(tabDom.window.navigator, 'serviceWorker', {
      value: {
        register: async (script, opts) => { registered.push({ script, opts }); return { active: null }; },
        ready: new Promise(() => {}),
      },
    });
    tabDom.window.eval(kitJs);
    await new Promise(r => tabDom.window.setTimeout(r, 0));
    expect(tabDom.window.document.getElementById('tablet').hidden).toBe(false);
    expect(tabDom.window.document.getElementById('folder').hidden).toBe(true);
    expect(registered).toEqual([{ script: './teacher-kit-sw.js', opts: { scope: './' } }]);
    tabDom.window.close();
  });

  it('isolates existing Make and Vocabulary browser drafts on #open-followup and renders fallback links on Results follow-up cards', async () => {
    const followup = require('../packets_followup.js');

    // 1. Make (#open-followup)
    const makeDom = new JSDOM(readFileSync('packets-make.html', 'utf8'), {
      runScripts: 'outside-only', url: 'https://offline.test/packets-make.html#open-followup',
    });
    const mw = makeDom.window;
    mw.TextEncoder = TextEncoder; mw.TextDecoder = TextDecoder;
    mw.fetch = async () => { throw new Error('Offline'); };
    const makeSentinel = JSON.stringify({ sentinel: 'existing-make-draft' });
    mw.localStorage.setItem('alloflow-packets-teacher-draft/1/make', makeSentinel);
    for (const s of mw.document.querySelectorAll('script[src]')) {
      const src = s.getAttribute('src').split('?')[0];
      mw.eval(readFileSync(src, 'utf8') + '\n//# sourceURL=' + src);
    }
    await new Promise(r => mw.setTimeout(r, 0));
    expect(mw.document.getElementById('main').hidden).toBe(true);
    expect(mw.localStorage.getItem('alloflow-packets-teacher-draft/1/make')).toBe(makeSentinel);
    const makeEnc = handoff.followup.encode({ draft: { kind: 'word_sounds', lang: 'en', words: ['ship', 'chat', 'thin', 'shop'], activities: ['blending'] } });
    const makePicker = mw.document.querySelector('[data-followup-file="word_sounds"]');
    expect(makePicker).toBeTruthy();
    mw.FileReader = class { readAsText() { this.result = makeEnc.body; if (this.onload) this.onload(); } };
    Object.defineProperty(makePicker, 'files', { value: [{ name: makeEnc.name, size: makeEnc.body.length }] });
    makePicker.dispatchEvent(new mw.Event('change'));
    await new Promise(r => mw.setTimeout(r, 0));
    expect(mw.document.getElementById('main').hidden).toBe(false);
    expect(mw.localStorage.getItem('alloflow-packets-teacher-draft/1/make')).toBe(makeSentinel);
    mw.close();

    // 2. Vocabulary (#open-followup)
    const vocDom = new JSDOM(readFileSync('packets-vocab.html', 'utf8'), {
      runScripts: 'outside-only', url: 'https://offline.test/packets-vocab.html#open-followup',
    });
    const vw = vocDom.window;
    vw.TextEncoder = TextEncoder; vw.TextDecoder = TextDecoder;
    vw.fetch = async () => { throw new Error('Offline'); };
    const vocSentinel = JSON.stringify({ sentinel: 'existing-vocab-draft' });
    vw.localStorage.setItem('alloflow-packets-teacher-draft/1/vocab', vocSentinel);
    for (const s of vw.document.querySelectorAll('script[src]')) {
      const src = s.getAttribute('src').split('?')[0];
      vw.eval(readFileSync(src, 'utf8') + '\n//# sourceURL=' + src);
    }
    await new Promise(r => vw.setTimeout(r, 0));
    expect(vw.document.getElementById('main').hidden).toBe(true);
    expect(vw.localStorage.getItem('alloflow-packets-teacher-draft/1/vocab')).toBe(vocSentinel);
    const vocEnc = handoff.followup.encode({
      draft: {
        kind: 'vocab', lang: 'en',
        entries: [
          { word: 'tide', def: 'The rise and fall of the sea.' },
          { word: 'harbor', def: 'A sheltered area of water for boats.' },
          { word: 'current', def: 'A steady flow of water.' },
          { word: 'anchor', def: 'A heavy weight that holds a boat in place.' },
        ],
      },
    });
    const vocPicker = vw.document.querySelector('[data-followup-file="vocab"]');
    expect(vocPicker).toBeTruthy();
    vw.FileReader = class { readAsText() { this.result = vocEnc.body; if (this.onload) this.onload(); } };
    Object.defineProperty(vocPicker, 'files', { value: [{ name: vocEnc.name, size: vocEnc.body.length }] });
    vocPicker.dispatchEvent(new vw.Event('change'));
    await new Promise(r => vw.setTimeout(r, 0));
    expect(vw.document.getElementById('main').hidden).toBe(false);
    expect(vw.localStorage.getItem('alloflow-packets-teacher-draft/1/vocab')).toBe(vocSentinel);
    vw.close();

    // 3. Results follow-up card renders Save follow-up draft + Open draft fallback controls
    const cardDom = new JSDOM('<!doctype html><html><body></body></html>');
    globalThis.AlloPacketHandoff = handoff;
    try {
      const card = followup.renderFollowupCard(cardDom.window.document, {
        hasAny: true, scope: 'student', scopeLabel: 'Blue Heron 7',
        list: [{
          target: 'math_practice', name: 'Math Facts', href: 'packets-math-practice.html',
          buttonLabel: 'Open Math Facts follow-up', missedCount: 2, reviewCount: 1, items: ['8 + 5', '8 + 4'],
          draft: { kind: 'math_practice', missedFacts: ['8 + 5', '8 + 4'], reviewFacts: ['5 + 5'] },
        }],
      });
      expect(card.textContent).toContain('Save follow-up draft');
      const openLink = card.querySelector('a[href="packets-math-practice.html#open-followup"]');
      expect(openLink).toBeTruthy();
      expect(openLink.textContent).toBe('Open draft');
    } finally {
      delete globalThis.AlloPacketHandoff;
      cardDom.window.close();
    }
  });

  it('emits a valid offline computer ZIP in memory with Start here.html, verified CRC-32, and SHA-256 inventory', () => {
    const { inflateRawSync, crc32 } = require('node:zlib');
    const paths = kitStore.SHELL.concat([
      'program/packets-comprehension.html',
      'program/packets-math-practice.html',
      'program/packets-results.html',
    ]);
    const plan = {
      hosted: false,
      compact: true,
      missing: [],
      assets: paths.map(p => {
        const buf = Buffer.from('/* fixture ' + p + ' */', 'utf8');
        return { path: p, size: buf.length, read: () => buf };
      }),
    };
    const chunks = [];
    const built = kitBuilder.zip(plan, chunk => chunks.push(Buffer.from(chunk)));
    const buf = Buffer.concat(chunks);
    expect(buf.length).toBe(built.zipBytes);

    // Walk local file headers (0x04034b50) and verify DEFLATE + CRC-32 for every entry
    const byName = new Map();
    let pos = 0;
    while (pos + 30 <= buf.length && buf.readUInt32LE(pos) === 0x04034b50) {
      const method = buf.readUInt16LE(pos + 8);
      const expectedCrc = buf.readUInt32LE(pos + 14);
      const compLen = buf.readUInt32LE(pos + 18);
      const rawLen = buf.readUInt32LE(pos + 22);
      const nameLen = buf.readUInt16LE(pos + 26);
      const extraLen = buf.readUInt16LE(pos + 28);
      const name = buf.subarray(pos + 30, pos + 30 + nameLen).toString('utf8');
      const dataStart = pos + 30 + nameLen + extraLen;
      const comp = buf.subarray(dataStart, dataStart + compLen);
      const body = method === 8 ? inflateRawSync(comp) : comp;
      expect(body.length).toBe(rawLen);
      expect(crc32(body) >>> 0).toBe(expectedCrc);
      byName.set(name, body);
      pos = dataStart + compLen;
    }

    expect(byName.size).toBe(paths.length + 2); // + kit-inventory.js + Start here.html
    expect(byName.has('Start here.html')).toBe(true);
    expect(byName.get('Start here.html').equals(byName.get('index.html'))).toBe(true);

    const inv = kitStore.decode(byName.get('kit-inventory.js').toString('utf8'));
    expect(inv.version).toBe(built.version);
    expect(inv.audioMode).toBe('compact');
    expect(inv.files).toHaveLength(paths.length);
  });

  it('offers the offline Comprehension follow-up fallback inside Reading Plans Returns without student codes', async () => {
    const dom = new JSDOM(readFileSync('packets-reading-plan.html', 'utf8'), {
      runScripts: 'outside-only',
      url: 'https://offline.test/packets-reading-plan.html',
    });
    const w = dom.window;
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    w.confirm = () => true;
    w.scrollTo = w.HTMLElement.prototype.scrollIntoView = () => {};
    w.URL.createObjectURL = () => 'blob:rp';
    w.URL.revokeObjectURL = () => {};
    for (const s of w.document.querySelectorAll('script[src]')) {
      const src = s.getAttribute('src').split('?')[0];
      w.eval(readFileSync(src, 'utf8') + '\n//# sourceURL=' + src);
    }
    await new Promise(r => w.setTimeout(r, 0));

    // Create fictional demo group and switch to Returns
    w.document.getElementById('rp-demo').click();
    w.document.getElementById('rp-create').click();
    w.document.querySelector('[data-panel="returns"]').click();

    const returnsHost = w.document.getElementById('rp-returns');
    const offer = returnsHost.querySelector('[data-followup-files="comprehension"]');
    expect(offer).toBeTruthy();
    expect(offer.textContent).toContain('Save follow-up draft');
    const openLink = offer.querySelector('a[href="packets-comprehension.html#open-followup"]');
    expect(openLink).toBeTruthy();
    expect(offer.textContent).not.toMatch(/RIVER7|K2|K7|K9/);
    w.close();
  });

  it('verifies extracted computer folder files in teacher-kit/kit.js and flags missing or tampered files', async () => {
    const html = readFileSync('teacher-kit/index.html', 'utf8');
    const kitJs = readFileSync('teacher-kit/kit.js', 'utf8');
    const paths = kitStore.SHELL.concat([
      'program/packets-comprehension.html',
      'program/packets-math-practice.html',
      'program/packets-results.html',
    ]);
    const bodies = new Map();
    const entries = [];
    for (const p of paths) {
      const buf = Buffer.from('/* verified ' + p + ' */', 'utf8');
      const digest = await webcrypto.subtle.digest('SHA-256', buf);
      const sha256 = Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('');
      bodies.set(p, buf);
      entries.push({ path: p, bytes: buf.length, sha256 });
    }
    const inv = {
      format: kitStore.FORMAT, version: '1.foldertest', audioMode: 'compact',
      files: entries, bytes: entries.reduce((n, f) => n + f.bytes, 0),
    };

    const dom = new JSDOM(html, { runScripts: 'outside-only', url: 'file:///C:/kit/Start%20here.html' });
    const w = dom.window;
    Object.defineProperty(w, 'crypto', { value: webcrypto });
    w.AlloTeachingKitStore = kitStore;
    w.AlloTeachingKitInventory = inv;
    w.eval(kitJs);
    await new Promise(r => w.setTimeout(r, 0));

    const input = w.document.getElementById('folder-input');
    const makeFileList = list => list.map(([rel, buf]) => ({
      webkitRelativePath: 'AlloFlow-Kit/' + rel,
      name: rel.split('/').pop(),
      arrayBuffer: async () => buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength),
    }));

    // 1. All files match
    Object.defineProperty(input, 'files', { configurable: true, value: makeFileList(Array.from(bodies.entries())) });
    input.dispatchEvent(new w.Event('change'));
    await new Promise(r => setTimeout(r, 40));
    expect(w.document.getElementById('status').textContent).toContain('All ' + entries.length + ' kit files verified');
    expect(w.document.getElementById('details').hidden).toBe(true);

    // 2. One missing file + one tampered file
    const broken = Array.from(bodies.entries()).filter(([p]) => p !== 'program/packets-results.html');
    broken[0] = [broken[0][0], Buffer.from('/* tampered! */', 'utf8')];
    Object.defineProperty(input, 'files', { configurable: true, value: makeFileList(broken) });
    input.dispatchEvent(new w.Event('change'));
    await new Promise(r => setTimeout(r, 40));
    expect(w.document.getElementById('status').textContent).toContain('missing or changed');
    expect(w.document.getElementById('details').hidden).toBe(false);
    expect(w.document.getElementById('missing').textContent).toContain('Missing: program/packets-results.html');
    expect(w.document.getElementById('missing').textContent).toContain('Changed: ' + broken[0][0]);
    w.close();
  });

  it('surfaces tablet browser-eviction recovery guidance and per-subject readiness in teacher-kit/kit.js', async () => {
    const html = readFileSync('teacher-kit/index.html', 'utf8');
    const kitJs = readFileSync('teacher-kit/kit.js', 'utf8');
    let nextStatus = {
      version: '1.tablet1', bytes: 2048, ready: false, audited: true,
      checked: { reading: true }, missing: [],
    };
    const dom = new JSDOM(html, { runScripts: 'outside-only', url: 'https://school.test/packets/teacher-kit/index.html' });
    const w = dom.window;
    w.AlloTeachingKitStore = kitStore;
    w.AlloTeachingKitInventory = { format: kitStore.FORMAT, version: '1.tablet1', audioMode: 'compact', bytes: 2048, files: [] };
    w.MessageChannel = class {
      constructor() {
        const port1 = { onmessage: null, close() {} };
        const port2 = { postMessage: data => { if (port1.onmessage) port1.onmessage({ data }); } };
        this.port1 = port1;
        this.port2 = port2;
      }
    };
    const fakeWorker = {
      postMessage(msg, ports) {
        if (msg.action === 'status' || msg.action === 'verify') {
          ports[0].postMessage({ result: nextStatus });
        }
      },
    };
    Object.defineProperty(w.navigator, 'serviceWorker', {
      value: {
        controller: fakeWorker,
        register: async () => ({ active: fakeWorker }),
        ready: Promise.resolve({ active: fakeWorker }),
      },
    });
    w.eval(kitJs);
    await new Promise(r => setTimeout(r, 30));

    // Partial subject readiness clearly lists Done vs Still needed
    expect(w.document.getElementById('checked').textContent).toContain('Done: Reading (Comprehension)');
    expect(w.document.getElementById('checked').textContent).toContain('Still needed: Math (Math practice), Review (Add up results)');

    // Clicking Verify while still online (audit.ok true, audited false) explains disconnect + restart step
    nextStatus = {
      version: '1.tablet1', bytes: 2048, ready: false, audited: false,
      checked: {}, missing: [], audit: { ok: true, missing: [], changed: [] },
    };
    w.document.getElementById('verify').click();
    await new Promise(r => setTimeout(r, 30));
    expect(w.document.getElementById('status').textContent).toMatch(/disconnect from all networks/i);

    // Simulate browser storage eviction on verify
    nextStatus = {
      version: '1.tablet1', bytes: 2048, ready: false, audited: false,
      checked: {}, missing: ['program/packets-results.html'],
    };
    w.document.getElementById('verify').click();
    await new Promise(r => setTimeout(r, 30));
    expect(w.document.getElementById('problem').hidden).toBe(false);
    expect(w.document.getElementById('problem').textContent).toMatch(/removed some saved tools/i);
    expect(w.document.getElementById('missing').textContent).toContain('Missing: program/packets-results.html');
    w.close();
  });

  it('keeps packets-open-sw.js (student launcher) and teacher-kit-sw.js caches and fetch scopes strictly isolated in both install orders', async () => {
    const vm = require('node:vm');
    const openSwCode = readFileSync('packets-open-sw.js', 'utf8');
    const sharedBuckets = new Map();
    const sharedCaches = {
      async open(name) {
        if (!sharedBuckets.has(name)) sharedBuckets.set(name, new Map());
        const map = sharedBuckets.get(name);
        return {
          async addAll(urls) { urls.forEach(u => map.set(u, new Response('cached:' + u))); },
          async match(req) { const k = typeof req === 'string' ? req : req.url; const h = map.get(k); return h ? h.clone() : undefined; },
          async put(req, res) { const k = typeof req === 'string' ? req : req.url; map.set(k, res.clone()); },
          async keys() { return Array.from(map.keys(), url => ({ url })); },
        };
      },
      async keys() { return Array.from(sharedBuckets.keys()); },
      async match(req) {
        const k = typeof req === 'string' ? req : req.url;
        for (const map of sharedBuckets.values()) {
          if (map.has(k)) return map.get(k).clone();
        }
        return undefined;
      },
      async delete(name) { return sharedBuckets.delete(name); },
    };

    // Install teacher-kit store under /teacher-kit/
    const kitBase = 'https://school.test/teacher-kit/';
    const kitFiles = new Map();
    for (const rel of kitStore.SHELL.concat(['program/packets-comprehension.html', 'program/packets-math-practice.html', 'program/packets-results.html'])) {
      const buf = Buffer.from('/* kit ' + rel + ' */', 'utf8');
      const digest = await webcrypto.subtle.digest('SHA-256', buf);
      const sha256 = Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('');
      kitFiles.set(rel, { path: rel, bytes: buf.length, sha256, body: buf });
    }
    const invBody = kitStore.encode({
      format: kitStore.FORMAT, version: '1.dual1', audioMode: 'compact',
      files: Array.from(kitFiles.values()).map(({ path, bytes, sha256 }) => ({ path, bytes, sha256 })),
      bytes: Array.from(kitFiles.values()).reduce((n, f) => n + f.bytes, 0),
    });
    const tStore = kitStore.createStore({
      scope: kitBase, caches: sharedCaches, crypto: webcrypto,
      fetch: async url => {
        const rel = url.slice(kitBase.length);
        if (rel === kitStore.INVENTORY) return new Response(invBody, { headers: { 'Content-Type': 'text/javascript' } });
        const hit = kitFiles.get(rel);
        return hit ? new Response(hit.body) : new Response('Not found', { status: 404 });
      },
    });
    await tStore.run({ action: 'install', version: '1.dual1', available: 1e6, boot: 'b1' }, kitBase + 'index.html');

    // Now install & activate packets-open-sw.js at root '/' on the SAME origin and SAME caches
    const listeners = Object.create(null);
    const swCtx = {
      URL, Response, Promise,
      location: { href: 'https://school.test/packets-open-sw.js', origin: 'https://school.test' },
      caches: sharedCaches,
      clients: { async claim() {} },
      async skipWaiting() {},
      async fetch() { throw new Error('Offline'); },
      addEventListener(type, fn) { listeners[type] = fn; },
    };
    swCtx.self = swCtx;
    vm.runInNewContext(openSwCode, swCtx);
    const runEvent = async (type, extra = {}) => {
      const waits = [];
      let responded = null;
      if (listeners[type]) {
        listeners[type]({
          ...extra,
          waitUntil: p => waits.push(p),
          respondWith: p => { responded = p; },
        });
      }
      await Promise.all(waits);
      return responded ? await responded : null;
    };

    await runEvent('install');
    await runEvent('activate');

    // Both caches coexist intact (neither evicted the other!)
    const allCacheNames = Array.from(sharedBuckets.keys());
    expect(allCacheNames).toContain('alloflow-packets-open-shell-v7');
    expect(allCacheNames.some(k => k.startsWith('alloflow-teacher-kit:/teacher-kit/:'))).toBe(true);

    // Root student SW handles /packets-open.html, but NEVER intercepts /teacher-kit/program/packets-open.html
    const rootHit = await runEvent('fetch', { request: { method: 'GET', url: 'https://school.test/packets-open.html' } });
    expect(rootHit).toBeTruthy();
    const kitIgnored = await runEvent('fetch', { request: { method: 'GET', url: 'https://school.test/teacher-kit/program/packets-open.html' } });
    expect(kitIgnored).toBeNull();

    // Teacher kit store still serves its own index.html cleanly offline
    const kitHit = await tStore.serve(new Request(kitBase + 'index.html'));
    expect(kitHit && kitHit.ok).toBe(true);
  });

  it('loads a recorded reading sample in full kit mode and falls back cleanly on playback error or missing voice', async () => {
    const html = readFileSync('teacher-kit/index.html', 'utf8');
    const kitJs = readFileSync('teacher-kit/kit.js', 'utf8');
    const dom = new JSDOM(html, { runScripts: 'outside-only', url: 'file:///C:/kit/Start%20here.html' });
    const w = dom.window;
    const sampleWav = 'data:audio/wav;base64,UklGRjAwMDBXQVZFQUJDRA==';
    w.AlloTeachingKitStore = kitStore;
    w.AlloTeachingKitInventory = { format: kitStore.FORMAT, version: '1.full1', audioMode: 'full', bytes: 1024, files: [] };
    w.AlloTeachingKitData = {
      async read(name) {
        if (name.endsWith('index.json')) return JSON.stringify({ passages: { p1: { file: 'p1.json' } } });
        if (name.endsWith('p1.json')) return JSON.stringify({ clips: { s_0_0: sampleWav } });
        throw new Error('Not found');
      },
    };
    w.eval(kitJs);
    await new Promise(r => w.setTimeout(r, 0));

    w.document.getElementById('sample').click();
    await new Promise(r => setTimeout(r, 20));
    const clip = w.document.getElementById('clip');
    expect(clip.hidden).toBe(false);
    expect(clip.src).toBe(sampleWav);
    expect(w.document.getElementById('sound').textContent).toContain('Sample recording loaded');

    // Playback error surfaces accessible fallback guidance
    clip.onerror();
    expect(w.document.getElementById('sound').textContent).toMatch(/could not play/i);

    // Missing speechSynthesis surfaces fallback guidance
    w.document.getElementById('voice').click();
    expect(w.document.getElementById('sound').textContent).toMatch(/does not provide a built-in device voice/i);

    // Privacy-safe readiness report populates fallback textarea when clipboard is unavailable
    w.document.getElementById('copy-report').click();
    const fallback = w.document.getElementById('report-fallback');
    expect(fallback.hidden).toBe(false);
    expect(fallback.value).toContain('Kit version: 1.full1');
    expect(fallback.value).toContain('Audio mode: full');
    expect(fallback.value).toContain('No student, class, or private teacher data');
    w.close();
  });

  it('guides teachers who pick the inner program/ subfolder and handles Windows double-nested extracted folders', async () => {
    const html = readFileSync('teacher-kit/index.html', 'utf8');
    const kitJs = readFileSync('teacher-kit/kit.js', 'utf8');
    const sampleBuf = Buffer.from('<!doctype html><title>Results</title>', 'utf8');
    const digest = await webcrypto.subtle.digest('SHA-256', sampleBuf);
    const sha = Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('');
    const dom = new JSDOM(html, { runScripts: 'outside-only', url: 'file:///C:/kit/Start%20here.html' });
    const w = dom.window;
    Object.defineProperty(w, 'crypto', { value: webcrypto, configurable: true });
    w.AlloTeachingKitStore = kitStore;
    const reqPaths = kitStore.SHELL.concat(['program/packets-comprehension.html', 'program/packets-math-practice.html', 'program/packets-results.html']);
    w.AlloTeachingKitInventory = {
      format: kitStore.FORMAT, version: '1.nest1', audioMode: 'compact', bytes: sampleBuf.length * reqPaths.length,
      files: reqPaths.map(p => ({ path: p, bytes: sampleBuf.length, sha256: sha })),
    };
    w.eval(kitJs);
    await new Promise(r => w.setTimeout(r, 0));

    const input = w.document.getElementById('folder-input');
    const makeEntry = (rel) => ({
      name: rel.split('/').pop(),
      webkitRelativePath: rel,
      arrayBuffer: async () => sampleBuf.buffer.slice(sampleBuf.byteOffset, sampleBuf.byteOffset + sampleBuf.byteLength),
    });

    // 1. Accidentally picking inner program/ subfolder gives a clear message
    Object.defineProperty(input, 'files', { configurable: true, value: [makeEntry('program/packets-results.html')] });
    input.dispatchEvent(new w.Event('change'));
    await new Promise(r => setTimeout(r, 20));
    expect(w.document.getElementById('problem').hidden).toBe(false);
    expect(w.document.getElementById('problem').textContent).toMatch(/outer teaching kit folder/i);

    // 2. Windows double-nested extraction (Kit/Kit/...) verifies cleanly with data-ok="true"
    Object.defineProperty(input, 'files', { configurable: true, value: reqPaths.map(p => makeEntry('Kit/Kit/' + p)) });
    input.dispatchEvent(new w.Event('change'));
    await new Promise(r => setTimeout(r, 40));
    expect(w.document.getElementById('problem').hidden).toBe(true);
    expect(w.document.getElementById('status').getAttribute('data-ok')).toBe('true');
    expect(w.document.getElementById('status').textContent).toContain('All ' + reqPaths.length + ' kit files verified');
    w.close();
  });

  it('requests persistent storage on tablet install and sets data-ok="true" when ready', async () => {
    const html = readFileSync('teacher-kit/index.html', 'utf8');
    const kitJs = readFileSync('teacher-kit/kit.js', 'utf8');
    const dom = new JSDOM(html, { runScripts: 'outside-only', url: 'https://school.test/teacher-kit/index.html' });
    const w = dom.window;
    w.MessageChannel = MessageChannel;
    w.AlloTeachingKitStore = kitStore;
    w.AlloTeachingKitInventory = { format: kitStore.FORMAT, version: '1.pers1', audioMode: 'compact', bytes: 1024, files: [] };
    let persistCalls = 0;
    let persisted = false;
    Object.defineProperty(w.navigator, 'storage', {
      configurable: true,
      value: {
        estimate: async () => ({ quota: 500 * 1024 * 1024, usage: 10 * 1024 * 1024 }),
        persisted: async () => persisted,
        persist: async () => { persistCalls++; persisted = true; return true; },
      },
    });
    const fakeWorker = {
      postMessage(msg, ports) {
        if (msg.action === 'status') ports[0].postMessage({ result: { version: '', ready: false } });
        else if (msg.action === 'check-update') ports[0].postMessage({ result: { version: '1.pers1', count: 5, bytes: 1024 } });
        else if (msg.action === 'install') ports[0].postMessage({ result: { version: '1.pers1', bytes: 1024, ready: true, audited: true, checked: { reading: true, math: true, review: true }, missing: [] } });
      },
    };
    Object.defineProperty(w.navigator, 'serviceWorker', {
      value: {
        controller: fakeWorker,
        register: async () => ({ active: fakeWorker }),
        ready: Promise.resolve({ active: fakeWorker }),
      },
    });
    w.eval(kitJs);
    await new Promise(r => setTimeout(r, 30));
    expect(w.document.getElementById('capacity').textContent).toContain('best-effort storage');

    w.document.getElementById('check').click();
    await new Promise(r => setTimeout(r, 30));
    w.document.getElementById('install').click();
    await new Promise(r => setTimeout(r, 40));

    expect(persistCalls).toBe(1);
    expect(w.document.getElementById('capacity').textContent).toContain('persistent storage granted');
    expect(w.document.getElementById('status').getAttribute('data-ok')).toBe('true');
    w.close();
  });
});
