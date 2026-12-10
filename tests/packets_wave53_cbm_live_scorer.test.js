import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');

const PC = require(path.join(ROOT, 'packet_check_builder.js'));
const RR = require(path.join(ROOT, 'packets_results_reader.js'));

function loadLiteracyBanks() {
  const ctx = { window: {} };
  vm.runInNewContext(read('psychometric_literacy_probes.js'), ctx, { filename: 'psychometric_literacy_probes.js' });
  const probesMod = require(path.join(ROOT, 'psychometric_probes.js'));
  return {
    NWF_PROBE_BANKS: ctx.window.NWF_PROBE_BANKS,
    LNF_PROBE_BANKS: ctx.window.LNF_PROBE_BANKS,
    RAN_PROBE_BANKS: ctx.window.RAN_PROBE_BANKS,
    ORF_SCREENING_PASSAGES: probesMod.ORF_SCREENING_PASSAGES,
  };
}

describe('Wave 53 — Literacy CBM Structured Form Data & Live Tap-to-Score Engine', () => {
  const banks = loadLiteracyBanks();

  it('exposes structured stimulus items via getLiteracyCbmFormData across NWF, LNF, RAN, and ORF', () => {
    const nwfK = PC.getLiteracyCbmFormData({ kind: 'NWF', grade: 'K', form: 'A', banks });
    expect(nwfK.kind).toBe('NWF');
    expect(nwfK.grade).toBe('K');
    expect(nwfK.form).toBe('A');
    expect(nwfK.timeLimitS).toBe(60);
    expect(nwfK.items).toHaveLength(50);
    expect(nwfK.items[0]).toMatchObject({ index: 0, word: 'sig', cls: 3, lineNum: 1, cumulativeCls: 3 });
    expect(nwfK.totalCount).toBe(150);
    expect(nwfK.instructionalReference).toBeNull();

    const nwf1 = PC.getLiteracyCbmFormData({ kind: 'NWF', grade: '1', form: 'B', banks });
    expect(nwf1.items).toHaveLength(50);
    expect(nwf1.items[0].cls).toBe(4);
    expect(nwf1.totalCount).toBe(200);

    const lnf = PC.getLiteracyCbmFormData({ kind: 'LNF', grade: 'K', form: 'C', banks });
    expect(lnf.timeLimitS).toBe(60);
    expect(lnf.items).toHaveLength(100);
    expect(lnf.items[0]).toMatchObject({ index: 0, letter: 'T', lineNum: 1, cumulative: 1 });
    expect(lnf.totalCount).toBe(100);

    const ran = PC.getLiteracyCbmFormData({ kind: 'RAN', grade: 'K', form: 'A', banks });
    expect(ran.timeLimitS).toBeNull();
    expect(ran.ranType).toBe('pictures');
    expect(ran.items).toHaveLength(50);
    expect(ran.items[0]).toMatchObject({ index: 0, label: 'fish', category: 'pictures' });
    expect(ran.practiceItems).toHaveLength(5);

    const orfK = PC.getLiteracyCbmFormData({ kind: 'ORF', grade: 'K', form: 'A', banks });
    expect(orfK.timeLimitS).toBe(60);
    expect(orfK.title).toBe('My Pet Dog');
    expect(orfK.items).toHaveLength(17);
    expect(orfK.instructionalReference).toBeNull();

    const orf2 = PC.getLiteracyCbmFormData({ kind: 'ORF', grade: '2', form: 'A', banks });
    expect(orf2.title).toBe('The Lost Kitten');
    expect(orf2.timeLimitS).toBe(60);
    expect(orf2.items).toHaveLength(103);
    expect(orf2.items[0]).toMatchObject({ index: 0, word: 'Maya', lineNum: 1, cumulativeWords: 1 });
    expect(orf2.items[10].lineBreakAfter).toBe(true);
    expect(orf2.items[11].lineNum).toBe(2);
    expect(orf2.instructionalReference).toBeTruthy();
    expect(orf2.instructionalReference.wcpm).toBe(50);
    expect(orf2.instructionalReference.label).toBe('Instructional reference — not a screening cutoff');

    // ORF 3-5 forms carry passage grades 3, 4, and 5 instructional references
    const orf3 = PC.getLiteracyCbmFormData({ kind: 'ORF', grade: '3-5', form: 'A', banks });
    const orf4 = PC.getLiteracyCbmFormData({ kind: 'ORF', grade: '3-5', form: 'B', banks });
    const orf5 = PC.getLiteracyCbmFormData({ kind: 'ORF', grade: '3-5', form: 'C', banks });
    expect(orf3.instructionalReference.grade).toBe('3');
    expect(orf4.instructionalReference.grade).toBe('4');
    expect(orf5.instructionalReference.grade).toBe('5');
    expect(orf5.instructionalReference.wcpm).toBe(146);
  });

  it('scores ORF miscues accurately with Self-Corrections (SC) excluded from error totals', () => {
    const orf = PC.getLiteracyCbmFormData({ kind: 'ORF', grade: '2', form: 'A', banks });
    const scored = PC.scoreLiteracyCbmTapState({
      kind: 'ORF',
      items: orf.items,
      missedMap: {
        2: 'sub',
        5: 'om',
        9: 'ins',
        14: 'told',
        18: 'sc',
        21: 'sc',
        85: 'sub', // past lastAttemptedIndex -> ignored
      },
      lastAttemptedIndex: 49, // 50 words reached
      elapsedSec: 60,
    });
    expect(scored.attempted).toBe(50);
    expect(scored.errors).toBe(4);
    expect(scored.correct).toBe(46);
    expect(scored.rate).toBe(46);
    expect(scored.unit).toBe('wcpm');
    expect(scored.accuracyPct).toBe(92);
    expect(scored.miscues).toEqual({ sub: 1, om: 1, ins: 1, sc: 2, told: 1 });
  });

  it('scores NWF exact CLS when cls metadata is present and falls back cleanly without cls', () => {
    const nwf = PC.getLiteracyCbmFormData({ kind: 'NWF', grade: 'K', form: 'A', banks });
    // 10 words reached (each 3 CLS = 30 CLS), 2 whole words missed (6 CLS) -> 24 CLS
    const clsScored = PC.scoreLiteracyCbmTapState({
      kind: 'NWF',
      items: nwf.items,
      missedMap: { 1: true, 4: true },
      lastAttemptedIndex: 9,
      elapsedSec: 60,
    });
    expect(clsScored.attempted).toBe(30);
    expect(clsScored.errors).toBe(6);
    expect(clsScored.correct).toBe(24);
    expect(clsScored.rate).toBe(24);
    expect(clsScored.unit).toBe('cls_per_min');
    expect(clsScored.accuracyPct).toBe(80);

    // Fallback when items have no cls property
    const fallbackScored = PC.scoreLiteracyCbmTapState({
      kind: 'NWF',
      items: ['sig', 'rav', 'bim', 'tob', 'lup'],
      missedMap: { 2: true },
      lastAttemptedIndex: 4,
      elapsedSec: 60,
    });
    expect(fallbackScored.attempted).toBe(5);
    expect(fallbackScored.errors).toBe(1);
    expect(fallbackScored.correct).toBe(4);
    expect(fallbackScored.accuracyPct).toBe(80);
  });

  it('scores RAN stopwatch seconds and LNF early-finish proration accurately', () => {
    const ran = PC.getLiteracyCbmFormData({ kind: 'RAN', grade: '1', form: 'A', banks });
    const ranScored = PC.scoreLiteracyCbmTapState({
      kind: 'RAN',
      items: ran.items,
      missedMap: { 3: true, 12: true },
      lastAttemptedIndex: 49,
      elapsedSec: 42,
    });
    expect(ranScored.attempted).toBe(50);
    expect(ranScored.errors).toBe(2);
    expect(ranScored.correct).toBe(48);
    expect(ranScored.rate).toBe(42);
    expect(ranScored.unit).toBe('seconds');
    expect(ranScored.accuracyPct).toBe(96);

    const lnf = PC.getLiteracyCbmFormData({ kind: 'LNF', grade: 'K', form: 'A', banks });
    const lnfEarly = PC.scoreLiteracyCbmTapState({
      kind: 'LNF',
      items: lnf.items,
      missedMap: { 0: true, 10: true },
      lastAttemptedIndex: 99,
      elapsedSec: 40,
    });
    expect(lnfEarly.attempted).toBe(100);
    expect(lnfEarly.errors).toBe(2);
    expect(lnfEarly.correct).toBe(98);
    expect(lnfEarly.prorated).toBe(true);
    expect(lnfEarly.rate).toBe(147); // round(98 * 60 / 40)
  });

  it('syncs live DOM tap-to-score interactions into inputs and exports an FNV-1a signed JSON verified by packets_results_reader.js', async () => {
    const dom = new JSDOM(read('packets-check.html'), {
      url: 'https://packets.test/packets-check.html',
      runScripts: 'outside-only',
      pretendToBeVisual: true,
    });
    const w = dom.window;
    const d = w.document;
    const blobs = [];
    const downloads = [];
    const docxCalls = [];

    w.Blob = class { constructor(parts, opts) { this.body = parts.join(''); this.type = opts && opts.type; this.size = Buffer.byteLength(this.body); } };
    w.URL.createObjectURL = (b) => { blobs.push(b); return 'blob:wave53-' + blobs.length; };
    w.URL.revokeObjectURL = () => {};
    w.HTMLAnchorElement.prototype.click = function () { downloads.push({ name: this.getAttribute('download'), body: blobs[blobs.length - 1].body }); };

    for (const s of d.querySelectorAll('script[src]')) {
      w.eval(read(s.getAttribute('src')));
    }

    // Exported on both AlloPacketChecks and AlloPacketCheckBuilder
    expect(typeof w.AlloPacketCheckBuilder.getLiteracyCbmFormData).toBe('function');
    expect(typeof w.AlloPacketCheckBuilder.scoreLiteracyCbmTapState).toBe('function');

    // Live panel starts closed and strictly inside #literacy-cbm-sheets
    const sheetFold = d.getElementById('literacy-cbm-sheets');
    const livePanel = d.getElementById('lit-cbm-live-panel');
    expect(livePanel).toBeTruthy();
    expect(livePanel.open).toBe(false);
    expect(sheetFold.contains(livePanel)).toBe(true);

    // Switch to ORF Grade 2 Form A
    const kindSel = d.getElementById('f-lit-kind');
    kindSel.value = 'ORF';
    kindSel.dispatchEvent(new w.Event('change', { bubbles: true }));
    const gradeSel = d.getElementById('f-lit-grade');
    gradeSel.value = '2';
    gradeSel.dispatchEvent(new w.Event('change', { bubbles: true }));

    expect(d.getElementById('lit-cbm-timer-display').textContent).toBe('01:00');
    const gridBtns = d.querySelectorAll('#lit-cbm-live-grid button[data-lit-idx]');
    expect(gridBtns).toHaveLength(103);

    // Tag word 2 as Sub, switch to Told for word 5, switch to SC for word 8 (non-error!), then Set Last Word at index 29 (30 words)
    gridBtns[2].click();
    expect(gridBtns[2].classList.contains('is-missed')).toBe(true);
    expect(gridBtns[2].getAttribute('aria-pressed')).toBe('true');

    d.querySelector('#lit-cbm-mode-bar button[data-lit-mode="told"]').click();
    gridBtns[5].click();
    expect(gridBtns[5].getAttribute('data-miscue')).toBe('told');

    d.querySelector('#lit-cbm-mode-bar button[data-lit-mode="sc"]').click();
    gridBtns[8].click();
    expect(gridBtns[8].classList.contains('is-sc')).toBe(true);
    expect(gridBtns[8].classList.contains('is-missed')).toBe(false);

    d.getElementById('lit-cbm-timer-stop-mark').click();
    gridBtns[29].click();
    expect(gridBtns[29].classList.contains('is-last')).toBe(true);

    // Verify inputs auto-synced cleanly
    expect(d.getElementById('f-lit-attempted').value).toBe('30');
    expect(d.getElementById('f-lit-errors').value).toBe('2');
    expect(d.getElementById('f-lit-sub').value).toBe('1');
    expect(d.getElementById('f-lit-told').value).toBe('1');
    expect(d.getElementById('f-lit-sc').value).toBe('1');
    expect(d.getElementById('lit-cbm-live-summary').textContent).toContain('28 WCPM');
    expect(d.getElementById('lit-cbm-live-summary').textContent).toContain('Hasbrouck & Tindal 50th pct');
    expect(d.getElementById('lit-cbm-live-summary').textContent).toContain('not a screening cutoff');

    // Export scored JSON and verify FNV-1a integrity via packets_results_reader.js
    d.getElementById('f-lit-learner').value = 'MapleFox3';
    d.getElementById('lit-cbm-export-json').click();
    const exported = downloads.at(-1);
    expect(exported.name).toBe('cbm-orf-g2-A__maplefox3.json');
    const parsedExport = JSON.parse(exported.body);
    expect(parsedExport.score.itemsAttempted).toBe(30);
    expect(parsedExport.score.itemsCorrect).toBe(28);
    expect(parsedExport.items[0].supports).toMatchObject({
      attempted: 30,
      errors: 2,
      substitutions: 1,
      told_3s: 1,
      self_corrections: 1,
    });
    const readBack = await RR.read(exported.body, { name: exported.name });
    expect(readBack.ok).toBe(true);
    expect(readBack.sessions).toHaveLength(1);
    expect(readBack.sessions[0].integrity).toBe('ok');
    expect(readBack.sessions[0].score.measure).toBe('cbm_orf_wcpm');
    expect(readBack.sessions[0].score.score).toBe(28);
    expect(readBack.sessions[0].score.unit).toBe('wcpm');

    // Verify RAN switches timer display to 00:00 stopwatch
    kindSel.value = 'RAN';
    kindSel.dispatchEvent(new w.Event('change', { bubbles: true }));
    expect(d.getElementById('lit-cbm-timer-display').textContent).toBe('00:00');
    const ranBtns = d.querySelectorAll('#lit-cbm-live-grid button[data-lit-idx]');
    expect(ranBtns).toHaveLength(50);
    ranBtns[4].click();
    expect(ranBtns[4].classList.contains('is-missed')).toBe(true);
    ranBtns[49].dispatchEvent(new w.MouseEvent('contextmenu', { bubbles: true, cancelable: true }));
    expect(ranBtns[49].classList.contains('is-last')).toBe(true);
    expect(d.getElementById('f-lit-attempted').value).toBe('50');
    expect(d.getElementById('f-lit-errors').value).toBe('1');

    // Verify optional DOCX examiner sheet button wires to AlloPacketDocx.buildLiteracyCbmDocx when present
    w.AlloPacketDocx.buildLiteracyCbmDocx = (opts) => {
      docxCalls.push(opts);
      return { filename: 'cbm-ran-gk-A.docx', parts: [new Uint8Array([80, 75, 3, 4])] };
    };
    w.AlloPacketDocx.downloadDocx = () => true;
    kindSel.dispatchEvent(new w.Event('change', { bubbles: true }));
    const docxBtn = d.getElementById('lit-cbm-download-docx');
    expect(docxBtn.hidden).toBe(false);
    docxBtn.click();
    expect(docxCalls).toHaveLength(1);
    expect(docxCalls[0]).toMatchObject({ kind: 'RAN', grade: 'K', form: 'A', pageSize: 'letter' });
    expect(docxCalls[0].formData.items).toHaveLength(50);

    w.close();
  });

  it('supports Literacy CBM Restart timer (preserving taps), T keyboard shortcut, and data-timer-state visual transitions', () => {
    const dom = new JSDOM(read('packets-literacy-cbm.html'), {
      url: 'https://packets.test/packets-literacy-cbm.html',
      runScripts: 'outside-only',
      pretendToBeVisual: true,
    });
    const w = dom.window;
    const d = w.document;

    let nextIntervalId = 1;
    const activeIntervals = new Map();
    w.setInterval = (fn) => {
      const id = nextIntervalId++;
      activeIntervals.set(id, fn);
      return id;
    };
    w.clearInterval = (id) => {
      activeIntervals.delete(id);
    };
    const tickSec = (n = 1) => {
      for (let i = 0; i < n; i++) {
        for (const fn of Array.from(activeIntervals.values())) fn();
      }
    };

    for (const s of d.querySelectorAll('script[src]')) {
      w.eval(read(s.getAttribute('src')));
    }

    const disp = d.getElementById('lit-cbm-timer-display');
    expect(disp.textContent).toBe('01:00');
    expect(disp.getAttribute('data-timer-state')).toBe('ready');

    // T shortcut starts timer
    d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 't', bubbles: true }));
    expect(disp.getAttribute('data-timer-state')).toBe('running');

    // Record miscue tap + last item, then advance 52s -> 00:08 remaining triggers warning state
    const gridBtns = d.querySelectorAll('#lit-cbm-live-grid button[data-lit-idx]');
    gridBtns[1].click();
    gridBtns[10].dispatchEvent(new w.MouseEvent('contextmenu', { bubbles: true, cancelable: true }));
    expect(gridBtns[1].classList.contains('is-missed')).toBe(true);
    expect(gridBtns[10].classList.contains('is-last')).toBe(true);

    tickSec(52);
    expect(disp.textContent).toBe('00:08');
    expect(disp.getAttribute('data-timer-state')).toBe('warning');

    // T shortcut pauses timer cleanly
    d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'T', bubbles: true }));
    expect(disp.getAttribute('data-timer-state')).toBe('paused');

    // Restart timer resets clock to 01:00 running WITHOUT clearing miscues or last item
    d.getElementById('lit-cbm-timer-restart').click();
    expect(disp.textContent).toBe('01:00');
    expect(disp.getAttribute('data-timer-state')).toBe('running');
    expect(gridBtns[1].classList.contains('is-missed')).toBe(true);
    expect(gridBtns[10].classList.contains('is-last')).toBe(true);
    expect(d.getElementById('lit-cbm-timer-status').textContent).toContain('Timer restarted at 01:00');

    // Running to 60s enters done state
    tickSec(60);
    expect(disp.textContent).toBe('00:00');
    expect(disp.getAttribute('data-timer-state')).toBe('done');

    // Shift+R restarts timer from 01:00 while keeping recorded miscues and last item
    d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'R', shiftKey: true, bubbles: true }));
    expect(disp.textContent).toBe('01:00');
    expect(disp.getAttribute('data-timer-state')).toBe('running');
    expect(gridBtns[1].classList.contains('is-missed')).toBe(true);
    expect(gridBtns[10].classList.contains('is-last')).toBe(true);

    // Mute timer chime preference persists across reload
    const muteBox = d.getElementById('f-lit-mute');
    muteBox.checked = true;
    muteBox.dispatchEvent(new w.Event('change', { bubbles: true }));
    const savedMute = w.localStorage.getItem('alloflow_lit_cbm_prefs_v1');
    expect(JSON.parse(savedMute)).toEqual({ muteChime: true });
    w.close();

    const dom2 = new JSDOM(read('packets-literacy-cbm.html'), {
      url: 'https://packets.test/packets-literacy-cbm.html',
      runScripts: 'outside-only',
      pretendToBeVisual: true,
    });
    const w2 = dom2.window;
    w2.localStorage.setItem('alloflow_lit_cbm_prefs_v1', savedMute);
    for (const s of w2.document.querySelectorAll('script[src]')) {
      w2.eval(read(s.getAttribute('src')));
    }
    expect(w2.document.getElementById('f-lit-mute').checked).toBe(true);
    w2.close();
  });

  it('adds zero raw http(s):// or //domain.tld URLs to owned source files', () => {
    const rawUrlRe = /(?:https?:)?\/\/[a-z0-9.-]+\.[a-z]{2,}[^\s"'<>)]*/gi;
    for (const file of ['packet_check_builder.js', 'packets-check.html', 'packets-check.js']) {
      expect(read(file).match(rawUrlRe) || [], file).toEqual([]);
    }
  });
});
