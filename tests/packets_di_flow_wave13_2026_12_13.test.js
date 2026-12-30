// Wave 13 Direct Instruction flow enhancements (2026-12-13):
// 1. Offline standalone Sound & Word Teaching Deck (buildOfflineTeachHtml in packets_sound_teach_studio.js):
//    Ask again (M), jump-back pills, Copy missed, UTF-8 BOM CSV export (formula-hardened), and printable paper session log
// 2. 4-Day Vocabulary Week Teacher Launch Guide (packets-vocab.js): inline tally boxes, 4-step Fix-a-Miss box, and printable paper session log
// 3. Spreadsheet formula-injection hardening across all live DI tally CSV exports
//    (packets-print-cards.js, packets-read-along.js, packets-class.js, packets_sound_teach_studio.js, packets-present-export.js)
// 4. Wave 13 static hygiene checks

import { afterEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { TextDecoder, TextEncoder } from 'node:util';
import { JSDOM } from 'jsdom';
import { indexOfOrThrow } from './helpers/anchored_slice.js';

const read = (rel) => readFileSync(resolve(process.cwd(), rel), 'utf8');
const wait = (ms = 25) => new Promise((r) => setTimeout(r, ms));

const opened = [];
afterEach(() => {
  while (opened.length) {
    try { opened.pop().close(); } catch (_) {}
  }
});

describe('1. Offline Sound & Word Teaching Deck DI parity (buildOfflineTeachHtml)', () => {
  it('supports M key & Ask-Again button, jump-back pills, Copy missed, formula-safe CSV export, and printable paper log', async () => {
    const hostDom = new JSDOM('<!doctype html><html><head></head><body></body></html>', {
      runScripts: 'outside-only',
      url: 'https://site.test/packets-make.html',
    });
    opened.push(hostDom.window);
    const hw = hostDom.window;
    hw.eval(read('word_sounds_core.js'));
    hw.eval(read('word_sounds_phonemes_en.js'));
    hw.eval(read('packets_sound_teach_lines_en.js'));
    hw.eval(read('packets_sound_teach_studio.js'));

    const sts = hw.AlloSoundTeachStudio;
    const models = [sts.buildBeatModel('sh'), sts.buildBeatModel('ch')];
    const wordModels = [
      sts.buildWordBeatModel('ship', ['sh', 'i', 'p']),
      sts.buildWordBeatModel('chat', ['ch', 'a', 't']),
    ];
    const offHtml = sts.buildOfflineTeachHtml(models, {}, {
      title: 'Digraph Teaching Deck',
      wordModels,
      initialMode: 'words',
    });

    expect(offHtml).toContain("connect-src 'none'");
    expect(offHtml).toContain('data-di-paper-log="1"');
    expect(offHtml).toContain('Quick session log');

    const offDom = new JSDOM(offHtml, {
      runScripts: 'dangerously',
      pretendToBeVisual: true,
      url: 'https://site.test/10-Sound-Teaching-Sequences.html',
    });
    opened.push(offDom.window);
    const ow = offDom.window, od = ow.document;
    let copied = '';
    Object.defineProperty(ow.navigator, 'clipboard', {
      configurable: true,
      value: { writeText: (t) => { copied = t; return Promise.resolve(); } },
    });
    const blobs = [];
    ow.URL.createObjectURL = (b) => { blobs.push(b); return 'blob:off-sts-' + blobs.length; };
    ow.URL.revokeObjectURL = () => {};
    const downloads = [];
    const origClick = ow.HTMLAnchorElement.prototype.click;
    ow.HTMLAnchorElement.prototype.click = function () {
      if (this.download) downloads.push(this.download);
      return origClick ? origClick.call(this) : undefined;
    };
    await wait(20);

    // Initially no missed bar
    expect(od.querySelector('[data-off-missed-bar="1"]')).toBeNull();
    const flagBtn = od.getElementById('off-flag-missed');
    expect(flagBtn).toBeTruthy();
    expect(flagBtn.getAttribute('aria-pressed')).toBe('false');

    // Press M to flag "ship"
    od.dispatchEvent(new ow.KeyboardEvent('keydown', { key: 'm', bubbles: true, cancelable: true }));
    await wait(15);
    expect(od.getElementById('off-flag-missed').getAttribute('aria-pressed')).toBe('true');
    expect(od.querySelector('[data-off-word="ship"]').getAttribute('data-off-missed')).toBe('true');

    // Switch to "chat" and click Ask again button
    od.querySelector('[data-off-word="chat"]').click();
    await wait(15);
    od.getElementById('off-flag-missed').click();
    await wait(15);

    const bar = od.querySelector('[data-off-missed-bar="1"]');
    expect(bar).toBeTruthy();
    expect(bar.textContent).toContain('Ask again before closing (2):');

    // Jump back to "ship" from missed bar
    bar.querySelector('[data-off-jump-word="ship"]').click();
    await wait(15);
    expect(od.querySelector('[data-off-word="ship"]').getAttribute('aria-pressed')).toBe('true');

    // Copy missed
    od.querySelector('[data-off-copy-missed="1"]').click();
    await wait(15);
    expect(copied).toContain('ship, chat');

    // Download tally CSV (UTF-8 BOM)
    od.querySelector('[data-off-csv-missed="1"]').click();
    await wait(15);
    expect(blobs.length).toBeGreaterThanOrEqual(1);
    const csvBlob = blobs[blobs.length - 1];
    const bom = Array.from(new Uint8Array(await csvBlob.arrayBuffer()).slice(0, 3));
    expect(bom).toEqual([0xef, 0xbb, 0xbf]);
    const csvText = await csvBlob.text();
    expect(csvText).toContain('"date","studio_mode","item","status"');
    expect(csvText).toContain('"words","ship","Ask again"');
    expect(csvText).toContain('"words","chat","Ask again"');
    expect(downloads.some((n) => /^sound-teach-tally-\d{4}-\d{2}-\d{2}\.csv$/.test(n))).toBe(true);

    // Switch to single sounds mode, flag /sh/, verify sound jump button, then clear
    od.getElementById('off-mode-sounds').click();
    await wait(15);
    od.dispatchEvent(new ow.KeyboardEvent('keydown', { key: 'm', bubbles: true, cancelable: true }));
    await wait(15);
    expect(od.querySelector('[data-off-jump-sound="sh"]')).toBeTruthy();

    od.querySelector('[data-off-clear-missed="1"]').click();
    await wait(15);
    expect(od.querySelector('[data-off-missed-bar="1"]')).toBeNull();
  });
});

describe('2. 4-Day Vocabulary Week Teacher Launch Guide DI upgrade (packets-vocab.js)', () => {
  it('includes inline tally boxes, 4-step Fix-a-Miss box, and printable paper session log in buildTeacherWeekGuideHtml', () => {
    const src = read('packets-vocab.js');
    const start = indexOfOrThrow(src, 'var buildTeacherWeekGuideHtml = function');
    const end = indexOfOrThrow(src, 'var buildDay3HalfPageHtml = function', { from: start });
    expect(start).toBeGreaterThan(0);
    expect(end).toBeGreaterThan(start);
    const fnSrc = src.slice(start, end);
    expect(fnSrc).toContain('class="tally"');
    expect(fnSrc).toContain('[ + ] [ &minus; ]');
    expect(fnSrc).toContain('data-week-di-fix="1"');
    expect(fnSrc).toContain('Fix a miss right away (4 steps):');
    expect(fnSrc).toContain('data-di-paper-log="1"');
    expect(fnSrc).toContain('Quick session log');
    expect(fnSrc).toContain("script-src \\x27none\\x27");
  });
});

describe('3. Spreadsheet formula-injection hardening across all live DI tally CSV exports', () => {
  it('neutralizes leading =, +, -, @, | in packets-print-cards.js and packets-present-export.js CSV downloads', async () => {
    // A) packets-print-cards.js live tally CSV export
    const pcDom = new JSDOM('<!doctype html><html><head></head><body><main id="m"></main></body></html>', {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://site.test/packets-symbol-runner.html',
    });
    opened.push(pcDom.window);
    const pw = pcDom.window, pd = pw.document;
    pw.scrollTo = () => {};
    const pcBlobs = [];
    pw.URL.createObjectURL = (b) => { pcBlobs.push(b); return 'blob:pc-sec-' + pcBlobs.length; };
    pw.URL.revokeObjectURL = () => {};
    pw.HTMLAnchorElement.prototype.click = function () {};
    pw.eval(read('packets-print-cards.js'));

    pw.AlloPacketPrintCards.openCustomDiScript({
      kind: 'custom_di_script',
      packetTitle: '=EVIL()',
      items: [
        { primary: '+5', secondary: 'plus five' },
        { primary: '-3', secondary: 'minus three' },
        { primary: '@cmd', secondary: 'at sign' },
      ],
    });
    await wait(20);
    const okBtns = [...pd.querySelectorAll('.pc-di-sheet [data-di-mark="ok"]')];
    const missBtns = [...pd.querySelectorAll('.pc-di-sheet [data-di-mark="miss"]')];
    okBtns[0].click();
    missBtns[1].click();
    missBtns[2].click();
    await wait(15);
    pd.querySelector('[data-di-download-tally-csv="1"]').click();
    await wait(15);

    const pcCsv = await pcBlobs[pcBlobs.length - 1].text();
    expect(pcCsv).toContain('"\'=EVIL()"');
    expect(pcCsv).toContain('"\'+5","Got it"');
    expect(pcCsv).toContain('"\'-3","Ask again"');
    expect(pcCsv).toContain('"\'@cmd","Ask again"');

    // B) packets-present-export.js projector CSV export
    const makerDom = new JSDOM(read('packets-present-export.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://site.test/packets-present-export.html',
    });
    opened.push(makerDom.window);
    const mw = makerDom.window, md = mw.document;
    mw.TextEncoder = TextEncoder;
    mw.TextDecoder = TextDecoder;
    mw.fetch = () => Promise.resolve({ ok: false, status: 404, json: () => Promise.resolve({}) });
    mw.URL.createObjectURL = () => 'blob:pe-w13';
    mw.URL.revokeObjectURL = () => {};
    for (const s of [...md.querySelectorAll('script[src]')]) {
      const src = s.getAttribute('src');
      if (!src) continue;
      if (src === 'packets_vocab_bank_en.js') mw.eval(read('tests/fixtures/packets_vocab_bank_fixture.js'));
      else mw.eval(read(src));
    }
    await wait(20);

    const rawSlideHtml = [
      '<!doctype html><html lang="en"><head><meta charset="utf-8">',
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'">',
      '<title>+Title</title><style>body{margin:0}</style></head><body>',
      '<main id="practice" class="awp-player">',
      '<div class="awp-stage"><div class="awp-card"><div class="awp-word">=SUM(A1:A2)</div></div></div>',
      '</main></body></html>',
    ].join('');

    const enhanced = mw.AlloPacketsPresentExport.enhancePresentationHtml(rawSlideHtml, { fontId: 'arial' });
    const projDom = new JSDOM(enhanced, {
      runScripts: 'dangerously',
      pretendToBeVisual: true,
      url: 'https://site.test/cards.html',
    });
    opened.push(projDom.window);
    const prw = projDom.window, prd = prw.document;
    const prBlobs = [];
    prw.URL.createObjectURL = (b) => { prBlobs.push(b); return 'blob:pr-sec-' + prBlobs.length; };
    prw.URL.revokeObjectURL = () => {};
    prw.HTMLAnchorElement.prototype.click = function () {};
    await wait(20);

    prd.getElementById('pe-flag-missed').click();
    prd.getElementById('pe-csv-missed').click();
    await wait(15);

    const prCsv = await prBlobs[prBlobs.length - 1].text();
    expect(prCsv).toContain('"\'+Title","\'=SUM(A1:A2)","Ask again"');

    // C) Verify formula-injection guard present in Read-Along, Class, and Sound Teach Studio CSV exports too
    for (const rel of ['packets-read-along.js', 'packets-class.js', 'packets_sound_teach_studio.js']) {
      expect(read(rel), rel).toContain('[=+\\-@|]');
    }
  });
});

describe('4. Wave 13 static hygiene', () => {
  it('keeps all 6 Wave 13 files free of unintended //domain patterns', () => {
    const files = [
      'packets_sound_teach_studio.js',
      'packets-vocab.js',
      'packets-print-cards.js',
      'packets-read-along.js',
      'packets-class.js',
      'packets-present-export.js',
    ];
    for (const rel of files) {
      expect(read(rel), rel).not.toMatch(/[^\\:]\/\/[a-z]+\.[a-z]+/i);
    }
  });
});
