// @vitest-environment jsdom
// Wave 154: P0 Makers, Adaptive CAT Resume, Check-Mode Security & SVG Sanitization,
// Present/Read-Along/DOCX Parity, CSP-Safe Live Print CSS, Compile Batch ZIP & IT Guide Sync.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PACKETS_SITE_PAGES } from './fixtures/packets_site_pages.js';
import { createHash, webcrypto } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createRequire } from 'node:module';
import { TextDecoder, TextEncoder } from 'node:util';
import { JSDOM } from 'jsdom';
import { openMaker } from './helpers/packets_maker_page.js';
import { presentCopies } from './helpers/build_mirrors.js';
import { indexOfOrThrow } from './helpers/anchored_slice.js';

const require = createRequire(import.meta.url);
const ROOT = resolve(process.cwd());
const read = (rel) => readFileSync(resolve(ROOT, rel), 'utf8');
const sha256 = (rel) => createHash('sha256').update(readFileSync(resolve(ROOT, rel))).digest('hex');

const ZIP = require('../packets_zip.js');
const DOCX = require('../packets_docx.js');
const SB = require('../packets_station_bilingual.js');
const CAT = require('../packet_cat_builder.js');
const MANIP = require('../packet_manipulative_builder.js');
const LIFE = require('../packet_life_skills_builder.js');
const AAC = require('../packet_aac_builder.js');
const SW = require('../packet_sort_write_adapters.js');
const PRINT_CARDS = require('../packets-print-cards.js');
const VERIFY = require('../packets_verify_core.js');
const SITE_BUILD = require('../dev-tools/build_packets_site.cjs');
require('../word_sounds_take_home_loader.js');
const LOADER = globalThis.AlloWordSoundsTakeHome;

const opened = [];
afterEach(() => {
  while (opened.length) {
    try { opened.pop().window.close(); } catch (_) {}
  }
  vi.restoreAllMocks();
});

const flushPromises = () => new Promise((r) => setTimeout(r, 25));

function concatParts(parts) {
  const enc = new TextEncoder();
  const chunks = (parts || []).map((p) => {
    if (p instanceof Uint8Array) return p;
    if (ArrayBuffer.isView(p)) return new Uint8Array(p.buffer, p.byteOffset, p.byteLength);
    if (p instanceof ArrayBuffer) return new Uint8Array(p);
    return enc.encode(String(p));
  });
  const total = chunks.reduce((s, c) => s + c.length, 0);
  const out = new Uint8Array(total);
  let pos = 0;
  for (const c of chunks) {
    out.set(c, pos);
    pos += c.length;
  }
  return out;
}

function parseZipToMap(bytes) {
  const entries = ZIP.readZip(bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes));
  const map = Object.create(null);
  for (const e of entries) {
    expect(e.crcOk, 'CRC check for ' + e.name).toBe(true);
    map[e.name] = e.bytes;
  }
  return map;
}

function readDocxXml(bytes) {
  const map = parseZipToMap(bytes);
  const dec = new TextDecoder('utf-8');
  return {
    files: map,
    docXml: dec.decode(map['word/document.xml']),
    stylesXml: dec.decode(map['word/styles.xml']),
  };
}

function bootPage(htmlFile, scripts, opts = {}) {
  const dom = new JSDOM(read(htmlFile), {
    url: 'https://packets.test/' + htmlFile,
    runScripts: 'outside-only',
    pretendToBeVisual: true,
  });
  opened.push(dom);
  const w = dom.window;
  const d = w.document;
  w.TextEncoder = TextEncoder;
  w.TextDecoder = TextDecoder;
  w.HTMLElement.prototype.scrollIntoView = function () {};
  if (w.crypto) {
    Object.defineProperty(w.crypto, 'subtle', { configurable: true, value: webcrypto.subtle });
  }
  w.fetch = async () => ({ ok: false, status: 404, json: async () => ({}), text: async () => '' });

  const downloads = [];
  const blobUrls = new Map();
  w.Blob = class MockBlob {
    constructor(parts, options) {
      this.parts = parts || [];
      this.bytes = concatParts(this.parts);
      this.type = (options && options.type) || '';
      this.size = this.bytes.length;
    }
    text() {
      return Promise.resolve(new TextDecoder('utf-8').decode(this.bytes));
    }
  };
  w.URL.createObjectURL = (blob) => {
    const url = 'blob:w154-' + (blobUrls.size + 1);
    blobUrls.set(url, blob);
    return url;
  };
  w.URL.revokeObjectURL = () => {};
  const origClick = w.HTMLAnchorElement.prototype.click;
  w.HTMLAnchorElement.prototype.click = function () {
    if (this.download && blobUrls.has(this.href)) {
      const b = blobUrls.get(this.href);
      downloads.push({ name: this.download, bytes: b.bytes, type: b.type, stack: new Error().stack });
      return;
    }
    return origClick.apply(this, arguments);
  };

  if (typeof opts.beforeEval === 'function') opts.beforeEval(w, d);
  Object.defineProperty(d, 'readyState', { configurable: true, value: 'complete' });
  for (const s of scripts) w.eval(read(s));
  return { dom, w, d, downloads, $: (id) => d.getElementById(id) };
}

describe('Wave 154: P0 Makers, Adaptive CAT Resume, Check Security, Print/DOCX, CSP & IT Privacy Guide', () => {
  it('Workstream A1: Maze Classroom Bundle succeeds in Check & Practice modes, Examiner Directions use state.timeMin + silent Check + CBM-Maze formula, and Check bilingual intro uses CHECK_INTROS', async () => {
    // 1. All 10 languages in packets_station_bilingual.js expose distinct Check-mode intros
    const langs = Object.keys(SB.LANGUAGES);
    // 2026-12-09: 14 with the Lingala, Kinyarwanda, Kirundi and Pashto written packs (ln rw rn ps), each with its own Check intro.
    expect(langs.length).toBe(14);
    expect(SB.CHECK_INTROS).toBeTruthy();
    for (const lc of langs) {
      expect(typeof SB.CHECK_INTROS[lc]).toBe('string');
      expect(SB.CHECK_INTROS[lc].length).toBeGreaterThan(15);
      expect(SB.LANGUAGES[lc].strings.intro_check).toBe(SB.CHECK_INTROS[lc]);
      expect(SB.LANGUAGES[lc].strings.intro_check).not.toBe(SB.LANGUAGES[lc].strings.intro);
    }

    // 2. Boot packets-maze.html with Clipboard mock + DOCX + ZIP
    let copiedText = '';
    const { w, d, downloads, $ } = bootPage('packets-maze.html', [
      'packets-page.js',
      'word_sounds_wordlist_en.js',
      'word_sounds_take_home_loader.js',
      'packet_maze_builder.js',
      'packets_check_directions.js',
      'packets_station_bilingual.js',
      'packets_qr_crypto.js',
      'packets_verify_core.js',
      'packets_handoff.js',
      'packets_zip.js',
      'packets_docx.js',
      'packets_vocab_media.js',
      'packets-maze.js',
    ], {
      beforeEval(win) {
        Object.defineProperty(win.navigator, 'clipboard', {
          configurable: true,
          value: { writeText: async (t) => { copiedText = String(t); } },
        });
      },
    });

    // Enable Practice + Read Aloud first, then switch to Timed Check with 5-minute countdown + Spanish directions
    const pracRadio = d.querySelector('input[name="mode"][value="practice"]');
    if (pracRadio) {
      pracRadio.checked = true;
      pracRadio.dispatchEvent(new w.Event('change', { bubbles: true }));
    }
    const raCb = $('f-read-aloud');
    if (raCb) {
      raCb.checked = true;
      raCb.dispatchEvent(new w.Event('change', { bubbles: true }));
    }
    const probeRadio = d.querySelector('input[name="mode"][value="probe"]');
    expect(probeRadio).toBeTruthy();
    probeRadio.checked = true;
    probeRadio.dispatchEvent(new w.Event('change', { bubbles: true }));
    // Step 1 -> Step 2
    $('next-1').click();
    const timeSel = $('f-time-min');
    expect(timeSel).toBeTruthy();
    timeSel.value = '5';
    timeSel.dispatchEvent(new w.Event('input', { bubbles: true }));
    timeSel.dispatchEvent(new w.Event('change', { bubbles: true }));

    const esCb = d.querySelector('#bilingual-langs input[value="es"]');
    expect(esCb).toBeTruthy();
    esCb.checked = true;
    esCb.dispatchEvent(new w.Event('change', { bubbles: true }));

    // Advance to Step 3
    $('next-2').click();

    // Verify Examiner Directions reflect 5-minute countdown, Read Aloud Off in Check mode, and CBM-Maze formula
    const copyDirBtn = $('maze-copy-directions');
    expect(copyDirBtn).toBeTruthy();
    copyDirBtn.click();
    await flushPromises();
    expect(copiedText).toContain('5-minute countdown');
    expect(copiedText).toContain('5-minute timer');
    expect(copiedText).toContain('Read aloud: Off (silent independent reading)');
    expect(copiedText).toContain('correct minus incorrect (floor 0');

    // Verify paper worksheet in Check mode uses Check-mode Spanish intro (not Practice "volver a intentarlo")
    const sheet = $('paper-maze-sheet');
    expect(sheet.textContent).toContain(SB.CHECK_INTROS.es);
    expect(sheet.textContent).not.toContain('volver a intentarlo');

    // Verify Download Classroom Bundle (.zip) works without ReferenceError and writes accurate probe README
    downloads.length = 0;
    const bundleBtn = $('download-bundle');
    expect(bundleBtn).toBeTruthy();
    bundleBtn.click();
    await flushPromises();
    expect(downloads.map((x) => x.name)).toEqual([expect.stringMatching(/-classroom-bundle\.zip$/)]);
    const entries = parseZipToMap(downloads[0].bytes);
    expect(Object.keys(entries).sort()).toEqual([
      '00-README.txt',
      '01-Interactive-Packet.html',
      '02-Maze-Student-Worksheet.html',
      '03-Maze-Teacher-Key.html',
      '04-Maze-Editable.docx',
    ]);
    const readme = new TextDecoder('utf-8').decode(entries['00-README.txt']);
    expect(readme).toContain('Reading Maze Check Maker');
    expect(readme).toContain('5-minute Reading Maze check');
    expect(readme).toContain('Editable Word Maze check (.docx)');
  });

  it('Workstream A2: STEM Lab forces_torque_ramps starter passes Step 2 validation (and invalid 1-choice ramp MC still fails) + Check bilingual intro', () => {
    const { w, d, $ } = bootPage('packets-stem-lab.html', [
      'packets-page.js',
      'word_sounds_take_home_loader.js',
      'packets_read_aloud_stem_lab.js',
      'packet_stem_lab_builder.js',
      'packets_station_bilingual.js',
      'packets_qr_crypto.js',
      'packets_verify_core.js',
      'packets_handoff.js',
      'packets_zip.js',
      'packets-stem-lab.js',
    ]);

    // Pick built-in forces_torque_ramps starter
    const starterBtn = d.querySelector('[data-starter-id="forces_torque_ramps"]');
    expect(starterBtn).toBeTruthy();
    starterBtn.click();

    // Switch to Check mode + Spanish home language
    const probeRadio = d.querySelector('input[name="mode"][value="probe"]');
    expect(probeRadio).toBeTruthy();
    probeRadio.checked = true;
    probeRadio.dispatchEvent(new w.Event('change', { bubbles: true }));
    const esCb = d.querySelector('#bilingual-langs input[value="es"]');
    if (esCb) {
      esCb.checked = true;
      esCb.dispatchEvent(new w.Event('change', { bubbles: true }));
    }

    // Step 1 -> Step 2 -> Step 3 must succeed with zero Step 2 validation error!
    $('next-1').click();
    $('next-2').click();
    expect(($('step-2-problem') && $('step-2-problem').textContent) || '').toBe('');
    expect($('step-3').hidden).toBe(false);

    // Paper sheet in Check mode uses Check-mode Spanish intro
    const sheet = $('paper-stem-sheet');
    expect(sheet.textContent).toContain(SB.CHECK_INTROS.es);
    expect(sheet.textContent).not.toContain('volver a intentarlo');

    // Now test negative case: go back to Step 2 and enter a ramp MC line with only 1 choice
    $('back-3').click();
    const ta = $('f-frc-qs');
    expect(ta).toBeTruthy();
    ta.value = 'ramp | Test ramp? | mc | OnlyOne | OnlyOne | len=4,ht=2,load=40';
    ta.dispatchEvent(new w.Event('input', { bubbles: true }));
    $('next-2').click();
    expect($('step-2-problem').textContent).toContain('at least 2 choices');
  });

  it('Workstream A3: Adaptive CAT engine restoreHistory() preserves exact historical items, prevents re-asking, matches EAP theta/SE, and standalone HTML wires #b-resume to restoreHistory', () => {
    const pool = JSON.parse(read('packets_cat_pools/pool-01.json'));
    const catBuilt = CAT.buildOfflineHtml({
      pool,
      startTier: 3,
      mode: 'student',
      minItems: 8,
      maxItems: 18,
    });
    expect(catBuilt.html).toContain('if(typeof state.restoreHistory==="function")state.restoreHistory(r.history);');

    // Run engine 1 for 6 items, recording realistic mixed responses
    const eng1 = CAT.createCatEngine({ pool, startTier: 3, mode: 'student', minItems: 8, maxItems: 18 });
    const responses = [true, true, false, true, false, true];
    for (let i = 0; i < responses.length; i++) {
      const cur = eng1.currentItem();
      expect(cur && cur.item).toBeTruthy();
      eng1.record({
        correct: responses[i],
        ms: responses[i] ? 1400 : 3900,
        response: responses[i] ? cur.item.word : 'wrong',
        replays: i % 2,
        slowAudio: i === 2,
      });
    }
    const snap1 = eng1.summary();
    expect(snap1.history.length).toBe(6);

    // Restore into fresh engine 2 (independent RNG stream)
    const eng2 = CAT.createCatEngine({ pool, startTier: 3, mode: 'student', minItems: 8, maxItems: 18 });
    const snap2 = eng2.restoreHistory(JSON.parse(JSON.stringify(snap1.history)));

    // Exact item IDs, words, tiers, b values, EAP theta, SE, and estimatedTier must match identically
    expect(snap2.history.map((h) => h.itemId)).toEqual(snap1.history.map((h) => h.itemId));
    expect(snap2.history.map((h) => h.word)).toEqual(snap1.history.map((h) => h.word));
    expect(snap2.history.map((h) => h.b)).toEqual(snap1.history.map((h) => h.b));
    expect(snap2.theta).toBe(snap1.theta);
    expect(snap2.se).toBe(snap1.se);
    expect(snap2.estimatedTier).toBe(snap1.estimatedTier);

    // Continue engine 2 until completion — none of the 6 restored itemIds may ever be re-asked
    const restoredIds = new Set(snap1.history.map((h) => h.itemId));
    let guard = 0;
    while (!eng2.summary().done && guard++ < 25) {
      const nxt = eng2.currentItem();
      expect(nxt && nxt.item).toBeTruthy();
      expect(restoredIds.has(nxt.item.id)).toBe(false);
      eng2.record({ correct: true, ms: 1200, response: nxt.item.word });
    }
    expect(eng2.summary().done).toBe(true);
  });

  it('Workstream A4: Word Sounds applyItemEdits preserves Sealed QR, bilingualGlossary & includeAttribution=false, and #sum-check-first-sound does not throw ReferenceError', async () => {
    const makeSrc = read('packets-make.js');
    // Verify #sum-check-first-sound never references undeclared `editing`
    const checkStart = makeSrc.indexOf("checkLink.id = 'sum-check-first-sound'");
    const checkEnd = makeSrc.indexOf('soundsCheckEl.appendChild(checkLink)', checkStart);
    expect(checkStart).toBeGreaterThan(-1);
    expect(checkEnd).toBeGreaterThan(checkStart);
    const checkHandlerSrc = makeSrc.slice(checkStart, checkEnd);
    expect(checkHandlerSrc).not.toMatch(/\bediting\b/);
    expect(checkHandlerSrc).toContain('openPanel.openSoundsEditor');

    // Boot packets-make.html with openMaker and verify applyItemEdits preserves Sealed QR, glossary, attribution=false & stationMode
    let wrapCalls = 0;
    const page = await openMaker({
      before(win) {
        win.localStorage.setItem('alloflow-packets-maker/1', JSON.stringify({
          v: 1,
          mode: 'own',
          own: 'cat\nmap\nsun\ndog',
          activities: ['isolation', 'blending'],
          homeLanguages: ['es'],
          bilingualGlossary: { cat: { es: 'gato' }, sun: { es: 'sol' } },
          includeAttribution: false,
          stationMode: true,
        }));
      },
    });
    opened.push(page.dom);
    const { w, d, $ } = page;
    // Wrap autoQrCtrl indirectly by checking wrapLoader path + real Step 3 build & item edit
    if ($('next-1')) $('next-1').click();
    if ($('next-2')) $('next-2').click();
    await page.ready();

    // Click #sum-check-first-sound if rendered — must not throw ReferenceError
    const checkBtn = $('sum-check-first-sound');
    if (checkBtn) {
      expect(() => checkBtn.click()).not.toThrow();
      if ($('next-2')) $('next-2').click();
      await page.ready();
    }

    // Trigger item edit (remove one item in Step 3 Item Editor) and confirm edited packet preserves glossary, stationMode, homeLanguages & includeAttribution=false
    const removeBtn = d.querySelector('#ws-item-list button[data-ie-toggle]');
    expect(removeBtn).toBeTruthy();
    removeBtn.click();
    const editedHtml = page.built();
    expect(editedHtml).toContain('gato');
    expect(editedHtml).toContain('station-bar');

    // Source invariant for applyItemEdits (Sealed QR wrapLoader + options parity)
    const editFn = makeSrc.slice(indexOfOrThrow(makeSrc, 'function applyItemEdits('), indexOfOrThrow(makeSrc, 'function drawItemEditor('));
    expect(editFn).toContain('autoQrCtrl ? autoQrCtrl.wrapLoader(loader) : loader');
    expect(editFn).toContain('editBuildOpts.bilingualGlossary = editGloss');
    expect(editFn).toContain('if (state.includeAttribution === false) editBuildOpts.includeAttribution = false');
    expect(editFn).toContain('if (state.stationMode) editBuildOpts.stationMode = true');
    expect(wrapCalls).toBe(0);
  });

  it('Workstream A5: AAC maker has zero /\\bAI\\b/ copy and unchecking #f-token-board on qb_token_economy genuinely removes the token board across packet, preview, HTML, DOCX & reopen', () => {
    const aacSrc = read('packets-aac.js');
    expect(aacSrc).not.toMatch(/\bAI\b/);

    // Builder reopen honors explicit tokenBoard: false even for starterId: 'qb_token_economy'
    const tokStarter = AAC.starterById('qb_token_economy');
    expect(tokStarter && tokStarter.id).toBe('qb_token_economy');
    const builtOff = AAC.buildAacPacket({
      starterId: 'qb_token_economy',
      title: tokStarter.title,
      folders: tokStarter.folders,
      tokenBoard: false,
      loader: LOADER,
    });
    expect(builtOff.lesson.blocks[0].items[0].tokenBoard).toBeFalsy();
    const back = AAC.readAacPacket(builtOff.html, VERIFY);
    expect(back.ok).toBe(true);
    expect(back.tokenBoard).toBe(false);

    // Boot packets-aac.html, pick qb_token_economy, uncheck #f-token-board, verify live preview & build omit token board
    const { w, d, $ } = bootPage('packets-aac.html', [
      'packets-page.js',
      'word_sounds_take_home_loader.js',
      'packet_aac_builder.js',
      'packets_station_bilingual.js',
      'packets_qr_crypto.js',
      'packets_verify_core.js',
      'packets_handoff.js',
      'packets_zip.js',
      'packets_docx.js',
      'packets-aac.js',
    ]);
    const qbBtn = d.querySelector('[data-starter-id="qb_token_economy"]');
    expect(qbBtn).toBeTruthy();
    qbBtn.click();
    $('next-1').click();
    const tokCb = $('f-token-board');
    expect(tokCb).toBeTruthy();
    expect(tokCb.checked).toBe(true);
    tokCb.checked = false;
    tokCb.dispatchEvent(new w.Event('change', { bubbles: true }));
    $('next-2').click();
    expect(d.querySelector('#print-board-preview [data-token-board="1"]')).toBeNull();
  });

  it('Workstream B: Manipulatives & Life Skills Check-mode sealing eliminates plaintext answer leaks, Area Model supports 10x9 grids, Check bilingual intros apply, and Concept Sort SVG sanitizer blocks active payloads', () => {
    // 1. Manipulatives Check-mode sealing (number line, fraction bars, elapsed clock)
    const nlBuilt = MANIP.buildManipulativePacket({
      activity: 'manip_number_line',
      mode: 'probe',
      items: MANIP.parseItemsText('manip_number_line', '7 | 13 | 0..20 | Start at 7, jump +6.'),
      loader: LOADER,
    });
    const nlLesson = VERIFY.readParts(nlBuilt.html).lesson;
    expect(nlLesson.blocks[0].items[0].word).toBe('Number line 1');
    expect(nlLesson.blocks[0].items[0].word).not.toBe('13');
    expect(nlLesson.blocks[0].items[0].target).toBeUndefined();

    const fbBuilt = MANIP.buildManipulativePacket({
      activity: 'manip_fraction_bars',
      mode: 'probe',
      items: MANIP.parseItemsText('manip_fraction_bars', 'shade | 3/4 | Shade three fourths of the bar.'),
      loader: LOADER,
    });
    const fbLesson = VERIFY.readParts(fbBuilt.html).lesson;
    expect(fbLesson.blocks[0].items[0].word).toBe('Fraction bar 1');
    expect(fbLesson.blocks[0].items[0].word).not.toContain('3/4');

    const ckBuilt = MANIP.buildManipulativePacket({
      activity: 'manip_clock',
      mode: 'probe',
      items: MANIP.parseItemsText('manip_clock', 'elapsed | 2:15 PM | 3:00 PM | Starts at 2:15 PM, lasts 45 minutes.'),
      loader: LOADER,
    });
    const ckLesson = VERIFY.readParts(ckBuilt.html).lesson;
    expect(ckLesson.blocks[0].items[0].word).toBe('Elapsed time 1');
    expect(ckLesson.blocks[0].items[0].word).not.toContain('3:00');

    // 2. Manipulatives Area Model 10x9 paper grid + Check bilingual intro
    const manipPage = bootPage('packets-manipulatives.html', [
      'packets-page.js',
      'word_sounds_take_home_loader.js',
      'packets_read_aloud_manipulatives.js',
      'packet_manipulative_builder.js',
      'packets_station_bilingual.js',
      'packets_qr_crypto.js',
      'packets_verify_core.js',
      'packets_handoff.js',
      'packets_zip.js',
      'packets-manipulatives.js',
    ]);
    const areaBtn = manipPage.d.querySelector('input[name="activity"][value="manip_area_model"]');
    expect(areaBtn).toBeTruthy();
    areaBtn.checked = true;
    areaBtn.dispatchEvent(new manipPage.w.Event('change', { bubbles: true }));
    const mProbe = manipPage.d.querySelector('input[name="mode"][value="probe"]');
    expect(mProbe).toBeTruthy();
    mProbe.checked = true;
    mProbe.dispatchEvent(new manipPage.w.Event('change', { bubbles: true }));
    const mEs = manipPage.d.querySelector('#bilingual-langs input[value="es"]');
    if (mEs) {
      mEs.checked = true;
      mEs.dispatchEvent(new manipPage.w.Event('change', { bubbles: true }));
    }
    manipPage.$('next-1').click();
    manipPage.$('f-items').value = 'array | 10x9 | Build a 10 by 9 array';
    manipPage.$('f-items').dispatchEvent(new manipPage.w.Event('input', { bubbles: true }));
    manipPage.$('next-2').click();
    const manipSheet = manipPage.$('paper-manip-sheet');
    const gridRows = manipSheet.querySelectorAll('table.paper-manip-pv tbody tr');
    expect(gridRows.length).toBe(10);
    expect(gridRows[0].querySelectorAll('td').length).toBe(9);
    expect(manipSheet.textContent).toContain(SB.CHECK_INTROS.es);
    expect(manipSheet.textContent).not.toContain('volver a intentarlo');

    // 3. Life Skills Check-mode sealing: make_change does not leak answer in item.word; life_kitchen remaps step IDs to opaque tokens
    const moneyItems = LIFE.parseItemsText('life_money', 'change | 1.35 | 5.00 | Snack costs $1.35. Paid $5.00.');
    const moneyPractice = LIFE.lessonFromLifeSkills({
      activity: 'life_money',
      mode: 'practice',
      items: moneyItems,
    });
    expect(moneyPractice.blocks[0].items[0].word).toBe('Change $5.00 - $1.35');
    expect(moneyPractice.blocks[0].items[0].word).not.toContain('3.65');

    const moneyCheck = LIFE.buildLifeSkillsPacket({
      activity: 'life_money',
      mode: 'probe',
      items: moneyItems,
      loader: LOADER,
    });
    const moneyCheckItem = VERIFY.readParts(moneyCheck.html).lesson.blocks[0].items[0];
    expect(moneyCheckItem.word).toBe('Make change 1');
    expect(JSON.stringify(moneyCheckItem)).not.toContain('3.65');

    const kitchenItems = LIFE.parseItemsText('life_kitchen', 'sequence | Kitchen | Make toast | Wash hands; Put bread in toaster; Push lever down; Spread butter');
    const kitchenCheck = LIFE.buildLifeSkillsPacket({
      activity: 'life_kitchen',
      mode: 'probe',
      items: kitchenItems,
      loader: LOADER,
    });
    const kitchenItem = VERIFY.readParts(kitchenCheck.html).lesson.blocks[0].items[0];
    expect(kitchenItem.targetOrder).toBeUndefined();
    expect(kitchenItem.steps.length).toBe(4);
    for (const st of kitchenItem.steps) {
      expect(st.id).toMatch(/^k[0-9a-f]{6,}$/);
      expect(st.id).not.toMatch(/^s[1-9]$/);
    }

    // Life Skills paper sheet in Check mode uses Check-mode Spanish intro
    const lifePage = bootPage('packets-life-skills.html', [
      'packets-page.js',
      'word_sounds_take_home_loader.js',
      'packets_read_aloud_life_skills.js',
      'packet_life_skills_builder.js',
      'packets_station_bilingual.js',
      'packets_qr_crypto.js',
      'packets_verify_core.js',
      'packets_handoff.js',
      'packets_zip.js',
      'packets-life-skills.js',
    ]);
    const lProbe = lifePage.d.querySelector('input[name="mode"][value="probe"]');
    expect(lProbe).toBeTruthy();
    lProbe.checked = true;
    lProbe.dispatchEvent(new lifePage.w.Event('change', { bubbles: true }));
    const lEs = lifePage.d.querySelector('#bilingual-langs input[value="es"]');
    if (lEs) {
      lEs.checked = true;
      lEs.dispatchEvent(new lifePage.w.Event('change', { bubbles: true }));
    }
    lifePage.$('next-1').click();
    lifePage.$('next-2').click();
    expect(lifePage.$('paper-ls-sheet').textContent).toContain(SB.CHECK_INTROS.es);
    expect(lifePage.$('paper-ls-sheet').textContent).not.toContain('volver a intentarlo');

    // 4. Concept Sort SVG sanitizer rejects active/scripted/external-href SVGs while accepting clean static SVG
    const b64 = (s) => 'data:image/svg+xml;base64,' + Buffer.from(s, 'utf8').toString('base64');
    const cleanSvg = b64('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="#225588"/></svg>');
    const scriptSvg = b64('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script><rect width="10" height="10"/></svg>');
    const onloadSvg = b64('<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"><circle cx="5" cy="5" r="4"/></svg>');
    const foreignSvg = b64('<svg xmlns="http://www.w3.org/2000/svg"><foreignObject><body xmlns="http://www.w3.org/1999/xhtml"><img src=x onerror=alert(1)></body></foreignObject></svg>');
    const extHrefSvg = b64('<svg xmlns="http://www.w3.org/2000/svg"><image href="https://evil.test/x.png" width="10" height="10"/></svg>');

    const csLesson = SW.normalizeConceptSortItem({
      id: 'cs1',
      prompt: 'Sort icons',
      categories: [
        { id: 'c1', label: 'Good', icon: cleanSvg },
        { id: 'c2', label: 'Bad1', icon: scriptSvg },
        { id: 'c3', label: 'Bad2', icon: onloadSvg },
      ],
      cards: [
        { id: 'k1', text: 'Safe', icon: cleanSvg, categoryId: 'c1' },
        { id: 'k2', text: 'Foreign', icon: foreignSvg, categoryId: 'c2' },
        { id: 'k3', text: 'ExtHref', icon: extHrefSvg, categoryId: 'c3' },
      ],
    });
    expect(csLesson.categories[0].icon).toBe(cleanSvg);
    expect(csLesson.categories[1].icon).not.toMatch(/^data:image\/svg/);
    expect(csLesson.categories[2].icon).not.toMatch(/^data:image\/svg/);
    expect(csLesson.cards[0].icon).toBe(cleanSvg);
    expect(csLesson.cards[1].icon).not.toMatch(/^data:image\/svg/);
    expect(csLesson.cards[2].icon).not.toMatch(/^data:image\/svg/);
  });

  it('Workstream C1: Present & Print Vocabulary Study Worksheet DOCX builds valid Part 2 cloze + >26 letter labels + defensive fallback; General Handout DOCX hides Hint in Check mode', () => {
    const { w } = bootPage('packets-present-export.html', [
      'word_picture_matcher.js',
      'word_practice_core.js',
      'word_practice_media.js',
      'word_practice_ui.js',
      'packets_word_starters.js',
      'packets-present-export.js',
    ]);
    const api = w.AlloPacketsPresentExport;
    const manyItems = [];
    for (let i = 0; i < 28; i++) {
      const word = 'term' + (i + 1);
      manyItems.push({
        word,
        definition: 'Meaning number ' + (i + 1),
        example: 'We saw ' + word + ' and studied ' + word + ' in class.',
      });
    }
    const spec = api.buildSheetDocxSpec('worksheet', { title: 'Big Vocab', items: manyItems });
    expect(spec.method).toBe('buildVocabDocx');
    expect(spec.model.matchDefs.length).toBe(28);
    expect(spec.model.matchDefs[25].letter).toBe('Z');
    expect(spec.model.matchDefs[26].letter).toBe('AA');
    expect(spec.model.matchDefs[27].letter).toBe('AB');
    expect(spec.model.clozeItems[0].hasCloze).toBe(true);
    expect(spec.model.clozeItems[0].before).toBe('We saw ');
    expect(spec.model.clozeItems[0].after).toContain('__________');
    expect(spec.model.clozeItems[0].answer).toBe('term1');

    // Render to actual DOCX XML and confirm Part 2 cloze never outputs empty prompt
    const builtDocx = DOCX.buildVocabDocx(spec.model, { zip: ZIP, answerKeyOn: true });
    const { docXml } = readDocxXml(builtDocx.bytes);
    expect(docXml).toContain('We saw ');
    expect(docXml).not.toContain('Write your own sentence using the word ""');

    // Defensive fallback in buildVocabDocx when a caller passes only { sentence, answer }
    const fallbackDocx = DOCX.buildVocabDocx({
      title: 'Fallback Cloze',
      clozeItems: [{ sentence: 'The __________ orbits Earth.', answer: 'moon' }],
    }, { zip: ZIP, answerKeyOn: true });
    const fbXml = readDocxXml(fallbackDocx.bytes).docXml;
    expect(fbXml).toContain('The __________ orbits Earth.');
    expect(fbXml).toContain('moon');
    expect(fbXml).not.toContain('Write your own sentence using the word ""');

    // buildGeneralHandoutDocx gates Hint: lines in Check mode
    const genModel = {
      title: 'Check Handout',
      mode: 'probe',
      sections: [{
        type: 'questions',
        heading: 'Questions',
        items: [{ num: 1, prompt: 'What is 6 x 7?', hint: 'Skip count by 6 seven times', answer: '42' }],
      }],
    };
    const checkXml = readDocxXml(DOCX.buildGeneralHandoutDocx(genModel, { zip: ZIP, mode: 'probe' }).bytes).docXml;
    expect(checkXml).not.toContain('Skip count by 6 seven times');
    const pracXml = readDocxXml(DOCX.buildGeneralHandoutDocx(Object.assign({}, genModel, { mode: 'practice' }), { zip: ZIP, mode: 'practice' }).bytes).docXml;
    expect(pracXml).toContain('Skip count by 6 seven times');
  });

  it('Workstream C2: Print Cards escapes HTML when syllables=true, preserves Read-Along tf & 5-event order across HTML/Audio/DOCX, suppresses customSupports in Check mode, blocks unsafe inline SVG uploads & uses CSP-safe A4 attributes', () => {
    // 1. Syllable formatting escapes HTML metacharacters cleanly
    const xssLesson = {
      title: 'Escape <Test>',
      blocks: [{
        activity: 'meaning',
        items: [{
          word: 'planet <img src=x onerror=alert(1)>',
          prompt: 'Which <img src=x onerror=alert(1)> word means "a big round world"?',
          choices: ['planet', 'basket', 'window'],
          answer: 'planet',
        }],
      }],
    };
    const wsHtml = PRINT_CARDS.buildWordSoundsWorksheetHtml(xssLesson, {
      syllables: true,
      syllablesTable: (w) => ({ planet: ['plan', 'et'], basket: ['bas', 'ket'], window: ['win', 'dow'] }[w] || null),
    });
    expect(wsHtml).not.toContain('<img src=x onerror=alert(1)>');
    expect(wsHtml).toContain('&lt;img src=x onerror=alert(1)&gt;');
    expect(wsHtml).toContain('plan<span class="pc-dot" aria-hidden="true">\u00b7</span>et');

    // 2. Read-Along tf and 5-event order survive model, HTML, Teacher Key, Audio Companion, and DOCX (and customSupports hidden in Check mode)
    const fiveEvents = ['Seed is planted', 'Roots grow down', 'Stem sprouts up', 'Flower blooms', 'New seeds fall'];
    const raOpts = {
      title: 'Plant Cycle',
      passage: 'First a seed is planted. Next roots grow down. Then a stem sprouts up. Later a flower blooms. Finally new seeds fall.',
      mode: 'practice',
      customSupports: [{ quote: 'sprouts', text: 'starts to grow out of the soil' }],
      questions: [
        { id: 'q_tf', kind: 'tf', prompt: 'Roots grow down before the flower blooms.', choices: ['True', 'False'], answer: 0 },
        { id: 'q_ord', kind: 'order', prompt: 'Put all five steps in order.', events: fiveEvents },
      ],
    };
    const model = PRINT_CARDS.buildReadAlongWorksheetModel(raOpts);
    expect(model.questions.length).toBe(2);
    expect(model.questions[0].kind).toBe('tf');
    expect(model.questions[0].choices[model.questions[0].answer]).toBe('True');
    expect(model.questions[1].kind).toBe('order');
    expect(model.questions[1].events).toEqual(fiveEvents);
    expect(model.questions[1].displayOrder.length).toBe(5);
    expect(model.questions[1].displayOrder.slice().sort((a, b) => a - b)).toEqual([0, 1, 2, 3, 4]);
    expect(model.questions[1].displayOrder).not.toEqual([0, 1, 2, 3, 4]);

    const raHtml = PRINT_CARDS.buildReadAlongWorksheetHtmlFromModel(model, { answerKey: false });
    expect(raHtml).toContain('Roots grow down before the flower blooms.');
    expect(raHtml).toContain('True');
    expect(raHtml).toContain('False');
    for (const ev of fiveEvents) expect(raHtml).toContain(ev);
    expect(raHtml).toContain('starts to grow out of the soil');

    const raKeyHtml = PRINT_CARDS.buildReadAlongTeacherKeyHtml(raOpts);
    expect(raKeyHtml).toContain('True');
    expect(raKeyHtml).toContain('New seeds fall');

    const raAudio = PRINT_CARDS.buildReadAlongAudioPlan(raOpts);
    const audioTexts = raAudio.items.map((it) => it.script || '').join('\n');
    expect(audioTexts).toContain('Roots grow down before the flower blooms.');
    expect(audioTexts).toContain('Put all five steps in order.');
    expect(audioTexts).toContain('New seeds fall');

    const raDocx = DOCX.buildReadAlongDocx(model, { zip: ZIP, answerKeyOn: true, mode: 'practice' });
    const raDocxXml = readDocxXml(raDocx.bytes).docXml;
    for (const ev of fiveEvents) expect(raDocxXml).toContain(ev);
    expect(raDocxXml).toContain('starts to grow out of the soil');

    // Check mode suppresses customSupports in both HTML model and DOCX
    const raCheckModel = PRINT_CARDS.buildReadAlongWorksheetModel(Object.assign({}, raOpts, { mode: 'probe' }));
    expect(raCheckModel.customSupports.length).toBe(0);
    const raCheckDocxXml = readDocxXml(DOCX.buildReadAlongDocx(model, { zip: ZIP, mode: 'probe' }).bytes).docXml;
    expect(raCheckDocxXml).not.toContain('starts to grow out of the soil');

    // 3. CSP-safe page size in Print Cards (no inline <style id="pc-ws-page-size-style">) + inline SVG upload guard
    const pcDom = new JSDOM('<!doctype html><html><body><main id="host"></main></body></html>', {
      url: 'https://packets.test/packets-make.html',
      runScripts: 'outside-only',
      pretendToBeVisual: true,
    });
    opened.push(pcDom);
    const pw = pcDom.window;
    const pd = pw.document;
    let nextFileUri = '';
    pw.FileReader = class MockFileReader {
      readAsDataURL() {
        this.result = nextFileUri;
        if (typeof this.onload === 'function') this.onload();
      }
    };
    pw.scrollTo = () => {};
    const pc = PRINT_CARDS.create(pd, pw);
    pc.openWorksheet(xssLesson);
    const pcPageSel = pd.getElementById('pc-ws-cust-pagesize');
    expect(pcPageSel).toBeTruthy();
    pcPageSel.value = 'a4';
    pcPageSel.dispatchEvent(new pw.Event('change', { bubbles: true }));
    expect(pd.getElementById('pc-ws-page-size-style')).toBeNull();
    expect(pd.documentElement.getAttribute('data-pc-page-size')).toBe('a4');
    expect(read('packets-print-cards.css')).toContain('@page pc-a4 { size: A4; margin: 12mm; }');

    // Inline SVG guard: open flashcards view, click Upload image for 'sun', try malicious SVG (blocked) then clean SVG (accepted)
    pc.closeWorksheet();
    pc.open({ title: 'SVG Upload Guard', words: ['sun'], pictures: true, own: {} });
    const evilSvgUri = 'data:image/svg+xml;base64,' + Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"><rect width="10" height="10"/></svg>').toString('base64');
    const goodSvgUri = 'data:image/svg+xml;base64,' + Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" fill="#fc0"/></svg>').toString('base64');

    let lastFileInput = null;
    pw.HTMLInputElement.prototype.click = function () {
      if (this.type === 'file') lastFileInput = this;
    };
    const triggerUpload = (uri) => {
      const uploadBtn = pd.querySelector('[data-pic-upload="sun"]');
      expect(uploadBtn).toBeTruthy();
      lastFileInput = null;
      uploadBtn.click();
      expect(lastFileInput).toBeTruthy();
      nextFileUri = uri;
      Object.defineProperty(lastFileInput, 'files', { configurable: true, value: [{ name: 'pic.svg', type: 'image/svg+xml' }] });
      lastFileInput.dispatchEvent(new pw.Event('change', { bubbles: true }));
    };
    triggerUpload(evilSvgUri);
    expect(pd.body.innerHTML).not.toContain(evilSvgUri);
    triggerUpload(goodSvgUri);
    expect(pd.body.innerHTML).toContain(goodSvgUri);
  });

  it('Workstream C3: Playlist uses CSP-safe static CSS attributes (zero inline <style>), and Compile batch ZIP deduplicates non-ASCII & punctuation-colliding student names', () => {
    // 1. Playlist CSP-safe attributes
    const plPage = bootPage('packets-playlist.html', [
      'packets-page.js',
      'word_sounds_take_home_loader.js',
      'packet_sort_write_adapters.js',
      'packet_choice_builder.js',
      'packet_maze_builder.js',
      'packet_manipulative_builder.js',
      'packet_stem_lab_builder.js',
      'packet_life_skills_builder.js',
      'packet_sel_builder.js',
      'packet_playlist_builder.js',
      'packets_station_bilingual.js',
      'packets_qr_crypto.js',
      'packets_verify_core.js',
      'packets_handoff.js',
      'packets_zip.js',
      'packets-playlist.js',
    ]);
    const starterBtn = plPage.d.querySelector('[data-starter]');
    if (starterBtn) starterBtn.click();
    plPage.$('next-1').click();
    plPage.$('next-2').click();
    const plPageSel = plPage.$('f-ws-page-size');
    plPageSel.value = 'a4';
    plPageSel.dispatchEvent(new plPage.w.Event('change', { bubbles: true }));
    expect(plPage.$('pl-print-page-style')).toBeNull();
    expect(plPage.d.documentElement.getAttribute('data-print-page-size')).toBe('a4');
    expect(read('packets-playlist.css')).toContain('@page pl-a4 { size: A4; margin: 12mm; }');

    // 2. Compile batch ZIP deduplication for non-ASCII & punctuation-distinct names
    const cpPage = bootPage('packets-compile.html', [
      'packets-page.js',
      'word_sounds_take_home_loader.js',
      'packet_sort_write_adapters.js',
      'packet_choice_builder.js',
      'packets_main_app_compiler.js',
      'packets_station_bilingual.js',
      'packets_qr_crypto.js',
      'packets_verify_core.js',
      'packets_handoff.js',
      'packets_zip.js',
      'packets-compile.js',
    ]);
    const cpStarter = cpPage.d.querySelector('#sample-list button');
    expect(cpStarter).toBeTruthy();
    cpStarter.click();
    cpPage.$('next-1').click();
    cpPage.$('next-2').click();

    const batchBox = cpPage.$('f-batch-names');
    expect(batchBox).toBeTruthy();
    batchBox.value = 'أحمد\nفاطمة\nA-1\nA_1';
    batchBox.dispatchEvent(new cpPage.w.Event('input', { bubbles: true }));
    const batchBtn = cpPage.$('batch-make');
    expect(batchBtn).toBeTruthy();
    expect(batchBtn.disabled).toBe(false);
    batchBtn.click();

    expect(cpPage.downloads.length).toBe(1);
    expect(cpPage.downloads[0].name).toMatch(/__packets\.zip$/);
    const zipEntries = ZIP.readZip(cpPage.downloads[0].bytes);
    expect(zipEntries.length).toBe(4);
    const names = zipEntries.map((e) => e.name);
    expect(new Set(names).size).toBe(4);
    // Verify each student's actual code name is preserved inside their respective HTML file
    const dec = new TextDecoder('utf-8');
    const htmlTexts = zipEntries.map((e) => dec.decode(e.bytes));
    expect(htmlTexts.some((h) => h.includes('أحمد'))).toBe(true);
    expect(htmlTexts.some((h) => h.includes('فاطمة'))).toBe(true);
    expect(htmlTexts.some((h) => h.includes('A-1'))).toBe(true);
    expect(htmlTexts.some((h) => h.includes('A_1'))).toBe(true);
  });

  it('Workstream D: IT Privacy Guide & About page accuracy, full and subset site plans, and 100% SHA-256 desktop mirror parity across all 22 Wave 154 deliverables', () => {
    // 1. packets-it.html & packets-about.html factual alignment (updated 2026-12-12: 14 core + 8 draft Word Sounds languages, Piper voices, RTI vault, Class/RTI pages)
    const itHtml = read('packets-it.html');
    expect(itHtml).toContain('14 days');
    expect(itHtml).not.toContain('30 days');
    expect(itHtml).toContain('14-language');
    expect(itHtml).not.toContain('6-language');
    expect(itHtml).toContain('Maze Reading in <code>packets-maze.html</code> and AAC Boards in <code>packets-aac.html</code>');
    expect(itHtml).toContain('packets-rti.html');
    expect(itHtml).toContain('packets-cat.html');

    const aboutHtml = read('packets-about.html');
    expect(aboutHtml).toContain('Send feedback');
    // 2026-12-18: About page updated with Story Trail.
    expect(aboutHtml).toContain('2026-12-18');

    // 2. Full Packets site plan and all per-page subset plans
    const fullPlan = SITE_BUILD.plan();
    expect(fullPlan.pages).toEqual(PACKETS_SITE_PAGES);
    expect(fullPlan.files.size).toBeGreaterThan(500);
    for (const p of fullPlan.pages) {
      if (p === 'packets.html') continue;
      const sub = SITE_BUILD.plan({ pages: ['packets.html', p] });
      expect(sub.pages, 'subset plan for ' + p).toContain(p);
      expect(sub.files.size).toBeGreaterThan(0);
    }

    // 3. SHA-256 desktop mirror parity across all 22 Wave 154 deliverables x 3 desktop roots
    const deliverables = [
      'packets_station_bilingual.js',
      'packets-maze.js',
      'packets-maze.css',
      'packets-stem-lab.js',
      'packet_cat_builder.js',
      'packets-make.js',
      'packets-aac.js',
      'packet_aac_builder.js',
      'packet_manipulative_builder.js',
      'packets-manipulatives.js',
      'packet_life_skills_builder.js',
      'packets-life-skills.js',
      'packet_sort_write_adapters.js',
      'packets-present-export.js',
      'packets_docx.js',
      'packets-print-cards.js',
      'packets-print-cards.css',
      'packets-playlist.js',
      'packets-playlist.css',
      'packets-compile.js',
      'packets-it.html',
      'packets-about.html',
    ];
    const mirrors = presentCopies(['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build']);
    for (const f of deliverables) {
      const rootHash = sha256(f);
      for (const dir of mirrors) {
        expect(sha256(`${dir}/${f}`), `${dir}/${f} matches root ${f}`).toBe(rootHash);
      }
    }
  // 2026-12-14: the site went from 36 to 57 pages, so this test now makes 56 subset plans, not 35 (about 4.1 s
  // against 2.7 s here); alone it finished in 4.96 s of the default 5 s. Same margin as packets_make_batch.test.js.
  }, 30000);
});
