// 2026-12-12: End-to-end verification for the 4-phase next improvements plan:
// Phase 1: Sound Teaching Sequences v2 (whole-word blending/breaking, key-word pictures, Classroom Bundle ZIP, Teacher Script Teach buttons)
// Phase 2: Present Cards interactive tappable phoneme tiles & 'D' Read meaning aloud shortcut
// Phase 3: School Wi-Fi lazy-loading (Life Skills & Sound Check), opt-in packets-open-sw.js offline launcher, optional vault locks on Class & Results
// Phase 4: Class Mailbox variant media deduplication, Adventure Choice rationale Cite pills + Developing revision target, & 4-copy mirror parity
import { afterEach, describe, expect, it, vi } from 'vitest';
import { sliceBetween } from './helpers/anchored_slice.js';
import { createHash, webcrypto } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';
import { openMaker } from './helpers/packets_maker_page.js';
import { presentCopies } from './helpers/build_mirrors.js';

const require = createRequire(import.meta.url);
const studio = require('../packets_sound_teach_studio.js');
const cards = require('../packets-print-cards.js');
const qrCrypto = require('../packets_qr_crypto.js');
const rtiVault = require('../packets_rti_vault.js');
const classImport = require('../packets_class_import.js');
const classKit = require('../packets_class.js');

const read = (rel) => readFileSync(rel, 'utf8');
const sha256 = (rel) => createHash('sha256').update(readFileSync(rel)).digest('hex');

const opened = [];
afterEach(() => {
  while (opened.length) {
    try { opened.pop().close(); } catch (_) {}
  }
});

describe('Phase 1 — Sound Teaching Sequences v2, Pictures, Bundle & Script Cross-Link', () => {
  it('builds whole-word Blending & Breaking models, supports SVG pictures, and exports strict-CSP offline HTML with both modes', async () => {
    const wm = studio.buildWordBeatModel('ship', ['sh', 'i', 'p']);
    expect(wm.kind).toBe('word');
    expect(wm.soundCount).toBe(3);
    expect(wm.phonemes.map((p) => p.sound)).toEqual(['sh', 'i', 'p']);
    expect(wm.beats.watch.steps.some((s) => s.kind === 'word' && s.word === 'ship')).toBe(true);

    const svgUri = studio.svgToDataUri('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script><circle onclick="x()" r="5"/></svg>');
    expect(svgUri.startsWith('data:image/svg+xml;charset=utf-8,')).toBe(true);
    expect(decodeURIComponent(svgUri)).not.toContain('<script');
    expect(decodeURIComponent(svgUri)).not.toContain('onclick');

    const fakeAudio = 'data:audio/mpeg;base64,SUQzBAAAAAA=';
    const html = studio.buildOfflineTeachHtml(
      [studio.buildBeatModel('sh')],
      {
        teach: { 'Listen.': fakeAudio, 'Say it with me.': fakeAudio, 'Your turn.': fakeAudio },
        phonemes: { sh: fakeAudio, i: fakeAudio, p: fakeAudio, ch: fakeAudio },
        words: { ship: fakeAudio },
        pictures: { ship: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><rect width="10" height="10"/></svg>' },
      },
      { title: 'Ship Lesson', wordModels: [wm] }
    );
    expect(html).toContain("connect-src 'none'");
    expect(html).toContain('img-src data:;');

    const dom = new JSDOM(html, {
      runScripts: 'dangerously',
      pretendToBeVisual: true,
      url: 'https://packets.test/teach-bundle.html',
      beforeParse(w) {
        w.Audio = class { play() { setTimeout(() => this.onended && this.onended(), 0); return Promise.resolve(); } pause() {} };
      },
    });
    opened.push(dom.window);
    const d = dom.window.document;
    // Key-word picture rendered in Single sounds hero
    expect(d.querySelector('.hero-pic').getAttribute('src')).toContain('data:image/svg+xml');
    // Switch to Lesson words tab
    const tabs = [...d.querySelectorAll('.mode-tabs [role="tab"]')];
    expect(tabs).toHaveLength(2);
    tabs[1].click();
    expect(d.querySelector('.tile').textContent).toBe('ship');
    expect(d.querySelectorAll('.phoneme-tile')).toHaveLength(3);
  });

  it('auto-opens in Lesson words mode on #teach=words and wires Teacher Script sound Teach buttons', async () => {
    const page = await openMaker({ hash: '#sound=sh&teach=words' });
    const { w, d } = page;
    opened.push(w);
    const view = d.getElementById('sound-teach-studio-view');
    expect(view && !view.hidden).toBe(true);
    expect(d.getElementById('sts-mode-words').getAttribute('aria-selected')).toBe('true');
    expect(d.querySelectorAll('.sts-phoneme-tile').length).toBeGreaterThanOrEqual(2);

    // Hide word (Blend mode) toggles the big word tile to "?"
    d.getElementById('sts-toggle-word').click();
    expect(d.querySelector('[data-sts-word-tile]').textContent).toBe('?');

    // Classroom bundle handler includes 10-Sound-Teaching-Sequences.html
    expect(read('packets-make.js')).toContain("'10-Sound-Teaching-Sequences'");

    // Teacher Script renders Teach button beside sound rows
    d.getElementById('sts-close').click();
    d.getElementById('print-di-script').click();
    const teachBtns = [...d.querySelectorAll('[data-di-teach-sound]')];
    expect(teachBtns.length).toBeGreaterThan(0);
    teachBtns[0].click();
    expect(d.getElementById('sound-teach-studio-view').hidden).toBe(false);
  });
});

describe('Phase 2 — Present Cards Tappable Phoneme Tiles & D Keyboard Shortcut', () => {
  it('renders tappable phoneme buttons that isolate a single sound on click and wires D for Read meaning aloud', async () => {
    const modSrc = read('word_practice_module.js');
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'https://packets.test/present.html',
      runScripts: 'outside-only',
      pretendToBeVisual: true,
    });
    const w = dom.window, d = w.document;
    opened.push(w);

    const played = [];
    w.Audio = class FakeAudio {
      constructor(src) { this.src = src || ''; }
      load() {}
      pause() {}
      removeAttribute() {}
      play() {
        played.push(this.src);
        setTimeout(() => { if (this.onended) this.onended(); }, 15);
        return Promise.resolve();
      }
    };
    w.eval(read('word_practice_core.js'));
    w.eval(read('word_practice_ui.js'));
    const wp = w.AlloModules.WordPractice;
    const clip = (tag) => 'data:audio/wav;base64,' + Buffer.from('RIFF\0\0\0\0WAVE' + tag).toString('base64');
    wp.open({
      words: [{
        word: 'bus', definition: 'a large vehicle', wordAudio: clip('bus'),
        phonemes: [
          { label: '/b/', audio: clip('b') },
          { label: '/u/', audio: clip('u') },
          { label: '/s/', audio: clip('s') },
        ],
      }],
      options: { mode: 'blend', repetitions: 1, shuffle: false, includeAudio: true },
    });
    const presentBtn = [...d.querySelectorAll('button')].find((b) => b.textContent === 'Present' && !b.parentElement.closest('[hidden]'));
    presentBtn.click();
    await new Promise((r) => setTimeout(r, 20));

    const tileBtns = [...d.querySelectorAll('button.awp-phoneme-btn')];
    expect(tileBtns).toHaveLength(3);
    expect(tileBtns[1].getAttribute('aria-label')).toContain('/u/');

    tileBtns[1].click();
    await new Promise((r) => setTimeout(r, 35));
    expect(played).toEqual([clip('u')]);

    // Present export runtime binds 'D' for Read meaning aloud
    const peSrc = read('packets-present-export.js');
    expect(peSrc).toContain('k==="d"||k==="D"');
    expect(peSrc).toContain('D: read aloud');
  });
});

describe('Phase 3 — Lazy-Loading, Opt-In Offline Launcher SW & Optional Passphrase Vault', () => {
  it('removes eager 3.12 MB / 2.40 MB audio bundles from Life Skills and Sound Check HTML while keeping RUNTIME entries', () => {
    const lsHtml = read('packets-life-skills.html');
    const scHtml = read('packets-sound-check.html');
    expect(lsHtml).not.toContain('<script src="packets_read_aloud_life_skills.js"');
    expect(lsHtml).toContain('about 2.8 MB');
    expect(scHtml).not.toContain('<script src="packets_sound_check_audio.js"');

    const buildSite = read('dev-tools/build_packets_site.cjs');
    expect(buildSite).toContain("'packets_read_aloud_life_skills.js'");
    expect(buildSite).toContain("'packets_sound_check_audio.js'");
    expect(buildSite).toContain("'packets-open-sw.js'");
    expect(buildSite).toContain("'packets_rti_vault.js'");
  });

  it('scopes packets-open-sw.js to launcher files and exposes an explicit opt-in button on packets-open.html', async () => {
    const swSrc = read('packets-open-sw.js');
    const version = swSrc.match(/var CACHE_NAME = '(alloflow-packets-open-shell-v\d+)'/);
    expect(version).toBeTruthy();
    expect(read('packets-open.js')).toContain("var shellCache = '" + version[1] + "'");
    expect(swSrc).toContain('if (u.search) return \'\'');
    expect(swSrc).toContain('CLEAR_OPEN_CACHE');

    const openHtml = read('packets-open.html');
    expect(openHtml).toContain('id="offline-launcher-btn"');
    expect(openHtml).toContain('Save this launcher for offline use');
    // Still does NOT register SW automatically on page load without a click
    const dom = new JSDOM(openHtml, { url: 'https://packets.test/packets-open.html', runScripts: 'outside-only' });
    const w = dom.window, d = w.document;
    opened.push(w);
    let registered = [];
    Object.defineProperty(w.navigator, 'serviceWorker', {
      configurable: true,
      value: {
        getRegistration: () => Promise.resolve(null),
        register: (url, opts) => { registered.push({ url, opts }); return Promise.resolve({ active: { scriptURL: 'https://packets.test/packets-open-sw.js' } }); },
      },
    });
    for (const s of d.querySelectorAll('script[src]')) w.eval(read(s.getAttribute('src')));
    expect(registered).toEqual([]);
    const btn = d.getElementById('offline-launcher-btn');
    expect(d.getElementById('offline-launcher-row').hidden).toBe(false);
    await vi.waitFor(() => expect(btn.disabled).toBe(false));
    expect(registered).toEqual([]);
    btn.click();
    await vi.waitFor(() => expect(registered).toEqual([{ url: 'packets-open-sw.js', opts: { scope: './' } }]));
  });

  it('locks and unlocks a Class settings file via packets_rti_vault.js and packets_class_import.js', async () => {
    globalThis.AlloPacketQrCrypto = qrCrypto;
    const plain = classKit.teacherFile(classKit.roster({
      kind: classKit.kind, version: 1,
      students: [{ code: 'BlueFox', profile: { focus: 'blending' } }],
    }), false);
    const created = await rtiVault.create('purple giraffe mountain 42');
    const locked = rtiVault.lock(plain, created.session);
    expect(rtiVault.isLocked(locked)).toBe(true);
    expect(JSON.stringify(locked)).not.toContain('BlueFox');

    const rawStr = JSON.stringify(locked);
    const fakeFile = { name: 'Packets-class-settings.locked.json', size: Buffer.byteLength(rawStr), text: async () => rawStr };
    const openedRes = await classImport.openSelection([fakeFile], classKit, null, {
      unlockVault: async (v) => (await rtiVault.unlock(v, created.recoveryCode)).file,
    });
    expect(openedRes.group.students.map((s) => s.code)).toEqual(['BlueFox']);
  });
});

describe('Phase 4 — Class Mailbox Media Deduplication, Adventure Citations & Mirror Parity', () => {
  it('deduplicates large shared audio once across 3 students with SHA-256 verification and keeps exports unchanged', async () => {
    expect(Object.keys(require('../packets_class_mailbox.js'))).toEqual(['connect', 'open']);
    const gs = read('apps_script/session_mailbox/Code.gs');
    const fixture = read('tests/class_mailbox_submission_pickup.test.js');
    const makeSandbox = new Function('gsSource', 'expect', sliceBetween(fixture, 'function makeSandbox(', 'const PACK = ') + '; return makeSandbox;')(gs, expect);
    const box = makeSandbox();
    const url = 'https://script.google.com/a/macros/example.test/s/synthetic-id_22/exec';
    const calls = [];
    const win = {
      crypto: webcrypto,
      async fetch(target, init) {
        const payload = JSON.parse(init.body);
        calls.push(payload);
        return { ok: true, json: async () => box.call(payload) };
      },
    };
    new Function('window', 'module', read('packets_class_mailbox.js'))(win, undefined);
    const api = win.AlloPacketClassMailbox;
    const client = await api.connect(url, box.admin);
    const when = new Date(Date.now() + 86400000).toISOString();

    const sharedAudio = { fish: 'a'.repeat(300000) };
    const asset = await client.publishSharedAsset({ audio: sharedAudio }, when);
    const baseLesson = {
      schema: 'alloflow-take-home-lesson/v2', lessonId: 'orig', mode: 'practice',
      blocks: [{ activity: 'isolation', items: [{ word: 'fish' }] }],
      audio: sharedAudio,
    };

    const s1 = await client.publish({ ...baseLesson, classCode: 'BlueFox' }, when, { sharedAsset: asset });
    const s2 = await client.publish({ ...baseLesson, classCode: 'RedPanda' }, when, { sharedAsset: asset });
    const s3 = await client.publish({ ...baseLesson, classCode: 'GreenOwl' }, when, { sharedAsset: asset });

    // Shared audio uploaded once (4 chunks), each student envelope is just 1 tiny putpack!
    const assetPuts = calls.filter((c) => c.a === 'putpack' && c.id === asset.id);
    const studentPuts = calls.filter((c) => c.a === 'putpack' && [s1.packId, s2.packId, s3.packId].includes(c.id));
    expect(assetPuts.length).toBeGreaterThanOrEqual(4);
    expect(studentPuts).toHaveLength(3);

    // Opening any student link rehydrates the full verified audio seamlessly
    const opened2 = await api.open(s2.fragment);
    expect(opened2.lesson.classCode).toBe('RedPanda');
    expect(opened2.lesson.audio).toEqual(sharedAudio);
    expect(opened2.lesson.lessonId).toBe(s2.packId);
  });

  it('adds Choice-rationale Cite buttons and Developing revision target cues to Adventure Mode', () => {
    const src = read('view_adventure_source.jsx');
    const built = read('view_adventure_module.js');
    expect(src).toContain('data-adventure-choice-cite');
    expect(src).toContain('data-adventure-revision-target');
    expect(src).toContain('Biggest lift to Proficient:');
    expect(built).toContain('data-adventure-choice-cite');
    expect(built).toContain('data-adventure-revision-target');
  });

  const deliverables = [
    'packets_sound_teach_studio.js',
    'packets-print-cards.css',
    'packets-print-cards.js',
    'packets-make.js',
    'word_practice_ui.js',
    'word_practice_module.js',
    'packets-present-export.js',
    'packets-life-skills.html',
    'packets-life-skills.js',
    'packets-sound-check.html',
    'packets-sound-check.js',
    'packets-open-sw.js',
    'packets-open.html',
    'packets-open.js',
    'packets-class.html',
    'packets-class.js',
    'packets_class_import.js',
    'packets-results.html',
    'packets-results.js',
    'packets-it.html',
    'packets_class_mailbox.js',
    'view_adventure_module.js',
  ];
  const mirrors = presentCopies(['desktop/web-app/public', 'desktop/app-build', 'desktop/web-app/build']);

  it.each(deliverables)('maintains 4-copy SHA-256 mirror parity for %s', (file) => {
    const rootHash = sha256(file);
    for (const dir of mirrors) {
      expect(sha256(dir + '/' + file), dir + '/' + file).toBe(rootHash);
    }
  });
});
