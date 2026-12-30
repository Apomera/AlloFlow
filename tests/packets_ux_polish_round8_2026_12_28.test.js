import { describe, it, expect, afterEach } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

const openWindows = [];
afterEach(() => {
  while (openWindows.length) {
    try { openWindows.pop().close(); } catch (_) {}
  }
});

describe('Round 8 UX & Print/Keyboard Polish across Present Mode, Results, Pathway, Class, CAT, and CBM', () => {
  it('packets-try.js: Escape closes open DI drawer and Think timer before exiting Present Mode, and Copy tally falls back on clipboard rejection', async () => {
    const sampleHtml = [
      '<!doctype html><html><head></head><body>',
      '<script type="application/json" id="packet-manifest">{"kind":"alloflow-packet-manifest","packet":{"mode":"practice"}}</script>',
      '<script type="application/json" id="packet-data">{"title":"Short Vowel Drill","mode":"practice","blocks":[{"activity":"decoding","items":[{"word":"ship"},{"word":"chat"}]}]}</script>',
      '</body></html>'
    ].join('');
    const blobAddr = 'blob:https://packets.example.test/sample-try-round8';
    const dom = new JSDOM(read('packets-try.html'), {
      url: 'https://packets.example.test/packets-try.html#' + blobAddr,
      runScripts: 'outside-only'
    });
    openWindows.push(dom.window);
    const w = dom.window;
    const doc = w.document;
    w.URL.createObjectURL = () => 'blob:https://packets.example.test/frame-round8';
    w.URL.revokeObjectURL = () => {};
    w.fetch = async () => ({ ok: true, headers: { get: () => null }, text: async () => sampleHtml });
    let execCopyCalled = 0;
    doc.execCommand = (cmd) => {
      if (cmd === 'copy') { execCopyCalled += 1; return true; }
      return false;
    };
    Object.defineProperty(w.navigator, 'clipboard', {
      configurable: true,
      value: { writeText: () => Promise.reject(new Error('NotAllowedError')) }
    });

    vm.runInContext(read('packets-try.js'), dom.getInternalVMContext(), { filename: 'packets-try.js' });
    await new Promise((r) => setTimeout(r, 25));

    // Open DI drawer, mark item 1, and test Copy tally fallback on rejected clipboard promise
    const diToggle = doc.getElementById('try-di-toggle');
    const diDrawer = doc.getElementById('try-di-drawer');
    expect(diToggle.hidden).toBe(false);
    diToggle.click();
    expect(diDrawer.hidden).toBe(false);
    diDrawer.querySelector('[data-try-di-mark="ok"]').click();
    const copyBtn = diDrawer.querySelector('[data-try-di-copy-tally="1"]');
    copyBtn.click();
    await new Promise((r) => setTimeout(r, 10));
    expect(execCopyCalled).toBe(1);
    expect(copyBtn.textContent).toBe('Copied tally');
    expect(diDrawer.querySelector('[data-try-di-tally-status="1"]').textContent).toContain('Copied live tally');

    // Enter Present Mode with DI drawer open -> first Escape closes DI drawer, keeps Present Mode active!
    const presentBtn = doc.getElementById('try-present');
    presentBtn.click();
    expect(doc.body.classList.contains('try-present')).toBe(true);
    expect(diDrawer.hidden).toBe(false);

    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(diDrawer.hidden).toBe(true);
    expect(doc.body.classList.contains('try-present')).toBe(true);

    // Open Think timer via 'w' -> Escape closes Think timer without exiting Present Mode!
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'w', bubbles: true }));
    const thinkBtn = doc.querySelector('[data-try-think-btn="1"]') || Array.from(doc.querySelectorAll('button')).find((b) => /Think timer: On/.test(b.textContent || ''));
    expect(thinkBtn).toBeTruthy();
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(doc.body.classList.contains('try-present')).toBe(true);
    expect(thinkBtn.getAttribute('aria-pressed')).toBe('false');

    // Final Escape with no overlays open exits Present Mode cleanly
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(doc.body.classList.contains('try-present')).toBe(false);

    // Verify fail() stops all timers and CSV tally uses local date + 15s revoke
    const src = read('packets-try.js');
    expect(src).toContain("if (typeof stopTryTimer === 'function') stopTryTimer();");
    expect(src).toContain("if (typeof stopTryClock === 'function') stopTryClock();");
    expect(src).toContain("if (typeof stopTrySignal === 'function') stopTrySignal();");
    expect(src).not.toContain('var day = new Date().toISOString().slice(0, 10);');
  });

  it('packets-results.js: hardens all 4 standalone printable HTML exports, raises snapshot revoke to 15s, and collapses private exit-ticket review on Escape', async () => {
    const src = read('packets-results.js');
    // All 4 standalone HTML exports have no-referrer, hardened CSP, light color-scheme, forced-colors, and print rules
    expect((src.match(/<meta name="referrer" content="no-referrer">/g) || []).length).toBeGreaterThanOrEqual(4);
    expect((src.match(/form-action \\'none\\'; base-uri \\'none\\'; object-src \\'none\\'/g) || []).length).toBeGreaterThanOrEqual(4);
    expect((src.match(/:root\{color-scheme:light\}/g) || []).length).toBeGreaterThanOrEqual(4);
    expect((src.match(/@media \(forced-colors:active\)/g) || []).length).toBeGreaterThanOrEqual(4);
    expect(src).toContain('revokeMs: 15000');

    // Live JSDOM test: Escape collapses private exit-ticket review disclosure and clears answers
    const reader = require(path.join(ROOT, 'packets_results_reader.js'));
    const csvRow = reader.COLUMNS.map((c) => ({
      format: reader.FORMAT,
      session_id: 'quiz-escape-test-1',
      packet_id: 'quiz-water',
      packet_version: '1',
      form: 'offline-quiz',
      mode: 'check',
      learner: 'BlueFox',
      started_local: '2026-12-28T10:00:00',
      finished_local: '2026-12-28T10:02:00',
      duration_s: '120',
      item_n: '1',
      item_id: 'exit_ticket-01',
      activity: 'exit_ticket',
      activity_title: 'Quick Check',
      scored: '1',
      word: 'What boils at 100 C?',
      target: 'Water',
      responses: 'Water',
      correct: '1',
      first_try: '1',
      tries: '1',
      time_ms: '2500',
      supports: 'offline_quiz'
    }[c] || '')).join(',');
    const csv = reader.COLUMNS.join(',') + '\r\n' + csvRow + '\r\n';

    const dom = new JSDOM(read('packets-results.html'), {
      url: 'https://packets.example.test/packets-results.html',
      runScripts: 'outside-only'
    });
    openWindows.push(dom.window);
    const w = dom.window;
    const doc = w.document;
    const ctx = dom.getInternalVMContext();
    vm.runInContext(read('packets_results_reader.js'), ctx, { filename: 'packets_results_reader.js' });
    vm.runInContext(read('packets_followup.js'), ctx, { filename: 'packets_followup.js' });
    vm.runInContext(read('packets-results.js'), ctx, { filename: 'packets-results.js' });

    const fileInput = doc.getElementById('files');
    const csvFile = new w.File([csv], 'ticket.csv', { type: 'text/csv' });
    csvFile.arrayBuffer = async () => Buffer.from(csv, 'utf8');
    csvFile.text = async () => csv;
    Object.defineProperty(fileInput, 'files', {
      configurable: true,
      value: [csvFile]
    });
    fileInput.dispatchEvent(new w.Event('change'));
    await new Promise((r) => setTimeout(r, 80));
    const showBtn = doc.getElementById('show-results');
    if (showBtn && !doc.getElementById('state-check').hidden) showBtn.click();
    const groupBtn = doc.getElementById('tab-group') || doc.querySelector('[data-view="group"]');
    if (groupBtn) groupBtn.click();
    await new Promise((r) => setTimeout(r, 20));

    const fold = doc.querySelector('details.ticket-review');
    expect(fold).toBeTruthy();
    fold.open = true;
    fold.dispatchEvent(new w.Event('toggle'));
    const panel = fold.querySelector('.ticket-review-panel');
    expect(panel.textContent).toContain('What boils at 100 C?');

    fold.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(fold.open).toBe(false);
    expect(panel.textContent).toBe('');
    expect(doc.activeElement).toBe(fold.querySelector('summary'));
  });

  it('packets-pathway.js: marks Arabic/Persian family notes RTL, handles Escape for print preview & narration stop, and revokes blobs at 15s', () => {
    const dom = new JSDOM(read('packets-pathway.html'), {
      url: 'https://packets.example.test/packets-pathway.html#step=3&teacher=1',
      runScripts: 'outside-only'
    });
    const w = dom.window;
    openWindows.push(w);
    const doc = w.document;
    w.matchMedia = () => ({ matches: false, addEventListener() {}, addListener() {} });
    for (const script of doc.querySelectorAll('script[src]')) {
      w.eval(read(script.getAttribute('src').split('?')[0]));
    }
    doc.dispatchEvent(new w.Event('DOMContentLoaded'));
    const select = doc.getElementById('pw-home-lang');
    const sheet = doc.getElementById('pw-builder-sheet');
    for (const lang of ['ar', 'fa', 'ps', 'ur', 'en']) {
      select.value = lang;
      select.dispatchEvent(new w.Event('change', { bubbles: true }));
      doc.getElementById('pw-print-family').click();
      const note = sheet.querySelector('[data-print-kind="family_note"]');
      expect(sheet.hidden).toBe(false);
      expect(note.lang).toBe(lang);
      expect(note.dir || 'ltr').toBe(lang === 'en' ? 'ltr' : 'rtl');
      doc.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      expect(sheet.hidden).toBe(true);
    }
    const src = read('packets-pathway.js');
    expect(src).toContain('stopNarration();');
    expect(src).toContain('}, 15000);');
    expect(src).not.toContain('}, 2500);');
  });

  it('packets-class.js, packets-cat.js, and packets-literacy-cbm.js: restores native dialog focus, uses 15s blob revoke, and exits CBM Set Last Item on Escape', () => {
    const classSrc = read('packets-class.js');
    expect(classSrc).toContain('const restoreTriggerFocus = () => {');
    expect(classSrc).toMatch(/dialog\.onclose\s*=\s*\(\)\s*=>\s*\{[\s\S]*?restoreTriggerFocus\(\)/);

    const catSrc = read('packets-cat.js');
    expect(catSrc).toContain('revokeMs: 15000');
    expect(catSrc).not.toContain('revokeMs: 5000');

    const cbmSrc = read('packets-literacy-cbm.js');
    expect(cbmSrc).toContain("if (key === 'Escape' && litLive.mode === 'last')");
    expect(cbmSrc).not.toContain('}, 10000);');
    expect(cbmSrc).toContain('}, 15000);');
  });

  it('Round 9: packets-math-pathway.js mathTextToSpeech fixes negative-number regex without mangling hyphenated words, adds Escape print/speech cleanup, and sets family note lang', () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'https://packets.example.test/packets-math-pathway.html',
      runScripts: 'outside-only'
    });
    openWindows.push(dom.window);
    vm.runInContext(read('packets-math-pathway.js'), dom.getInternalVMContext(), { filename: 'packets-math-pathway.js' });
    const tts = dom.window.AlloMathPathwayMailbox.mathTextToSpeech;

    // Hyphenated labels MUST NOT be mangled into "partnegative 1" / "stepnegative 2" / "itemnegative 5"
    expect(tts('Review part-1, form-4, item-5, and step-2')).toBe('Review part-1, form-4, item-5, and step-2');
    // True signed negative numbers MUST still be spoken naturally
    expect(tts('-4 + 7 = 3')).toBe('negative 4 plus 7 equals 3');
    expect(tts('Start at -4 and move to -1')).toBe('Start at negative 4 and move to negative 1');
    expect(tts('Jump from −7 to (−3)')).toBe('Jump from negative 7 to (negative 3)');
    expect(tts('Compare 2/3 and 1/2')).toBe('Compare 2 thirds and 1 half');

    const src = read('packets-math-pathway.js');
    expect(src).toContain("box.setAttribute('lang', activeLang);");
    expect(src).toContain("var printSheet = $('mpw-builder-sheet');");
    expect(src).toContain('stopSpeech();');
    expect(src).toContain('e.target.isContentEditable');
    expect(src).toContain('}, 15000);');
    expect(src).not.toContain('}, 2500);');
  });

  it('Round 9: packets-story-trail.js, packets_sound_teach_studio.js, and packets_math_teach_studio.js use local dates, 15s blob revoke, and full print/referrer parity', () => {
    const stSrc = read('packets-story-trail.js');
    expect(stSrc).not.toContain('return new Date().toISOString().slice(0, 10);');
    expect(stSrc).toContain('}, 15000);');
    expect(stSrc).not.toContain('}, 1200);');
    expect(stSrc).toContain('<style>:root{color-scheme:light;}@page{size:letter;margin:0.45in;}');

    const sndSrc = read('packets_sound_teach_studio.js');
    expect(sndSrc).not.toContain('var day = new Date().toISOString().slice(0, 10)');
    expect(sndSrc).not.toContain('revokeObjectURL(u); } catch (_) {} }, 5000)');
    expect(sndSrc).toContain('revokeObjectURL(u); } catch (_) {} }, 15000)');

    const mtMod = require(path.join(ROOT, 'packets_math_teach_studio.js'));
    const triHtml = mtMod.buildFactTriangleCardsHtml([{ a: 6, b: 7, op: 'mul' }]);
    expect(triHtml).toContain('<meta name="referrer" content="no-referrer">');
    expect(triHtml).toContain(':root{color-scheme:light}');
    expect(triHtml).toContain('@media (forced-colors:active)');
    expect(triHtml).toContain('@media print{body{padding:0;color:#000;background:#fff}');
  });

  it('Round 10: packets-read-along.js releases mic on pagehide, packets-vocab.js guards 12MB crop images and resets input, packets-symbol-runner.js rejects image-decode failures, and packets-print-cards.js uses local tally date + 15s revoke', () => {
    const raSrc = read('packets-read-along.js');
    expect(raSrc).toContain("win.addEventListener('pagehide', function () { cancelMic(); stopPreview(); });");
    expect(raSrc).not.toContain('var day = new Date().toISOString().slice(0, 10);');
    expect(raSrc).toContain('URL.revokeObjectURL(u); } catch (_) {} }, 15000);');

    const vocSrc = read('packets-vocab.js');
    expect(vocSrc).toContain('file.size > 12 * 1024 * 1024');
    expect(vocSrc).toContain('That image file is over 12 MB. Choose a smaller photo.');

    const srSrc = read('packets-symbol-runner.js');
    expect(srSrc).toContain("reject(err instanceof Error ? err : new Error('Could not process that image.'));");

    const pcSrc = read('packets-print-cards.js');
    expect(pcSrc).not.toContain('var day = new Date().toISOString().slice(0, 10);');
    expect(pcSrc).not.toContain('UrlApi.revokeObjectURL(u); } catch (_) {} }, 5000);');
    expect(pcSrc).toContain('UrlApi.revokeObjectURL(u); } catch (_) {} }, 15000);');
  });

  it('Round 11: pictures cropper 12MB guard, sound-check local date + 15s revoke, present-export local CSV date + Escape speech stop, and 15/15 Live Teach Studio print/forced-colors parity', () => {
    const picSrc = read('packets-pictures.js');
    expect(picSrc).toContain('cropFileInput.value = \'\';');
    expect(picSrc).toContain('file.size > 12 * 1024 * 1024');

    const scSrc = read('packets-sound-check.js');
    expect(scSrc).not.toContain('revokeMs: 5000');
    expect(scSrc).toContain('revokeMs: 15000');
    expect(scSrc).not.toContain('var todayIso = new Date().toISOString().slice(0, 10);');

    const peSrc = read('packets-present-export.js');
    expect(peSrc).not.toContain('var day=new Date().toISOString().slice(0,10)');
    expect(peSrc).toContain('if(k==="Escape"&&sp){e.preventDefault();stS();return;}');
    expect(peSrc).toContain('revokeObjectURL(u);}catch(_){}},15000)');

    const allSiblingStudios = [
      'packets_area_model_teach_studio.js',
      'packets_balance_teach_studio.js',
      'packets_chain_teach_studio.js',
      'packets_fluency_teach_studio.js',
      'packets_fraction_teach_studio.js',
      'packets_math_teach_studio.js',
      'packets_morphology_teach_studio.js',
      'packets_number_line_teach_studio.js',
      'packets_place_value_teach_studio.js',
      'packets_sentence_teach_studio.js',
      'packets_spelling_teach_studio.js',
      'packets_time_teach_studio.js',
      'packets_vocab_teach_studio.js',
      'packets_word_problem_teach_studio.js'
    ];
    for (const file of allSiblingStudios) {
      const s = read(file);
      expect(s, file + ' color-scheme').toContain(':root{color-scheme:light}');
      expect(s, file + ' forced-colors').toContain('@media (forced-colors:active)');
      expect(s, file + ' print color').toContain('color:#000;background:#fff');
    }
  });

  it('Round 12: hardens JSON parsing in packets_verify_core.js and packets_results_reader.js, upgrades all 9 results-reader HTML reports, uses local date in Mailbox Lite ZIP, and adds scope="col" on CBM Examiner Sheet', () => {
    const vcSrc = read('packets_verify_core.js');
    expect(vcSrc).toContain('function parseJsonSafe(raw)');
    expect(vcSrc).not.toContain('var row = JSON.parse(text);');
    expect(vcSrc).not.toContain('var header = JSON.parse(match[1]);');

    const rrSrc = read('packets_results_reader.js');
    expect(rrSrc).not.toContain('try { stepRows = JSON.parse(encoded); }');
    expect((rrSrc.match(/<meta name="referrer" content="no-referrer">/g) || []).length).toBeGreaterThanOrEqual(9);
    expect((rrSrc.match(/:root\{color-scheme:light\}/g) || []).length).toBeGreaterThanOrEqual(9);
    expect((rrSrc.match(/@media \(forced-colors:active\)/g) || []).length).toBeGreaterThanOrEqual(9);

    const mlSrc = read('packets_mailbox_lite_turnin.js');
    expect(mlSrc).not.toContain("a.download = 'packets-lite-returns-' + new Date().toISOString().slice(0, 10) + '.zip';");
    expect(mlSrc).toContain("a.download = 'packets-lite-returns-' + localDay + '.zip';");

    const cbSrc = read('packet_check_builder.js');
    expect(cbSrc).toContain('<thead><tr><th scope="col">Line</th><th scope="col">');
  });

  it('Round 13: hardens packets_language_goals.js, packets_class_build.js (3 printable exports), packets_learning_review_ui.js (15s revoke), and build_district_release.cjs manifest parse', () => {
    const lgMod = require(path.join(ROOT, 'packets_language_goals.js'));
    const lgHtml = lgMod.buildLanguageGoalsHtml([
      { id: 'g1', learner: 'BlueFox', learnerLabel: 'BlueFox', domain: 'Speaking', keyUse: 'Explain', goal: 'Use sequence words' }
    ], [], { date: '2026-12-28' });
    expect(lgHtml).toContain("object-src 'none'");
    expect(lgHtml).toContain(':root{color-scheme:light}');
    expect(lgHtml).toContain('@media (forced-colors:active)');
    expect(lgHtml).toContain('<th scope="col">Student code</th>');
    expect(read('packets_language_goals.js')).not.toContain('new Date().toISOString().slice(0, 10)');

    const cbSrc = read('packets_class_build.js');
    expect((cbSrc.match(/:root\{color-scheme:light\}/g) || []).length).toBeGreaterThanOrEqual(3);
    expect((cbSrc.match(/@media \(forced-colors:active\)/g) || []).length).toBeGreaterThanOrEqual(3);
    expect((cbSrc.match(/object-src 'none'/g) || []).length).toBeGreaterThanOrEqual(3);
    expect(cbSrc).toContain('<th scope="col">Group</th><th scope="col">Focus &amp; level</th>');

    const lrUiSrc = read('packets_learning_review_ui.js');
    expect(lrUiSrc).not.toContain('revokeObjectURL(url); } catch (_) {} }, 1000);');
    expect(lrUiSrc).toContain('revokeObjectURL(url); } catch (_) {} }, 15000);');

    const bdrSrc = read('dev-tools/build_district_release.cjs');
    expect(bdrSrc).toContain("(k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v");

    const packsSrc = read('packets-packs.js');
    expect(packsSrc).toContain("'<meta name=\"referrer\" content=\"no-referrer\">'");
    expect(packsSrc).toContain("':root { color-scheme: light; }'");
    expect(packsSrc).toContain('@media (forced-colors: active)');

    const makeSrc = read('packets-make.js');
    expect(makeSrc).not.toContain("'my-words__' + new Date().toISOString().slice(0, 10) + '.json'");
    expect(makeSrc).toContain("'my-words__' + localDay + '.json'");
  });

  it('Round 14: Domain Portal fixes >4KB JSON codeName truncation, envelope integrity, case-insensitive counts, ZIP cap notice, CSV submitted_iso, and portal UX/a11y/print parity', async () => {
    const codeGs = read('apps_script/packets_domain_portal/Code.gs');
    const indexHtml = read('apps_script/packets_domain_portal/Index.html');
    const portalSource = require(path.join(ROOT, 'packets_domain_portal_source.js'));

    // Generated source module stays in exact sync
    expect(portalSource.codeGs).toBe(codeGs);
    expect(portalSource.indexHtml).toBe(indexHtml);

    // 1. Server-side Code.gs execution in mock Apps Script VM
    const packId = 'PK-11111111-2222-4333-8444-555555555555';
    const packIdUpper = 'PK-11111111-2222-4333-8444-555555555555'.toUpperCase();
    const bigPad = 'x'.repeat(6000);
    const createdFiles = [];
    const files = [
      {
        name: 'pack-' + packId + '.json',
        content: JSON.stringify({
          packId,
          title: 'Week 6 Science',
          k: 'secretPortalKey1234567890',
          createdAt: '2026-12-28T10:00:00.000Z',
          expiresAt: '2099-01-01T00:00:00.000Z',
          revoked: false
        })
      },
      {
        // Mixed-case pack ID + >6KB JSON submission where studentName appears AFTER 4096 bytes
        name: 'submission-' + packIdUpper + '-bigjson1.json',
        content: JSON.stringify({
          kind: 'alloflow-take-home-submission',
          padding: bigPad,
          studentName: 'SilverOwl',
          takeHomeResult: { learner: 'SilverOwl' }
        }),
        createdAt: '2026-12-28T14:30:00.000Z'
      },
      {
        // Oversized (>2MB) submission to verify ZIP skippedCount/truncated reporting
        name: 'submission-' + packId + '-hugefile2.json',
        content: '{"kind":"alloflow-take-home-submission","studentName":"GiantBear"}',
        sizeOverride: 3 * 1024 * 1024,
        createdAt: '2026-12-28T14:35:00.000Z'
      }
    ];

    let activeEmail = 'teacher@oakridge.edu';
    let uuidSeq = 1;
    const makeIter = (arr) => {
      let i = 0;
      return { hasNext: () => i < arr.length, next: () => arr[i++] };
    };
    const wrapFile = (f) => ({
      getName: () => f.name,
      getBlob: () => ({
        getDataAsString: () => f.content,
        setName: (n) => ({ name: n, text: f.content })
      }),
      getSize: () => (typeof f.sizeOverride === 'number' ? f.sizeOverride : Buffer.byteLength(f.content, 'utf8')),
      getDateCreated: () => new Date(f.createdAt || '2026-12-28T14:00:00.000Z')
    });
    const cacheStore = Object.create(null);
    const fakeFolder = {
      getFiles: () => makeIter(files.map(wrapFile)),
      getFilesByName: (n) => makeIter(files.filter((f) => f.name === n).map(wrapFile)),
      createFile: (name, content) => {
        const rec = { name, content, createdAt: '2026-12-28T15:00:00.000Z' };
        createdFiles.push(rec);
        files.push(rec);
        return { setSharing: () => {} };
      }
    };
    const sandbox = {
      MimeType: { PLAIN_TEXT: 'text/plain' },
      PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => (k === 'ALLOWED_DOMAIN' ? 'oakridge.edu' : '') }) },
      CacheService: {
        getScriptCache: () => ({
          get: (k) => cacheStore[k] || null,
          put: (k, v) => { cacheStore[k] = String(v); }
        })
      },
      Session: {
        getActiveUser: () => ({ getEmail: () => activeEmail }),
        getEffectiveUser: () => ({ getEmail: () => 'teacher@oakridge.edu' })
      },
      ScriptApp: {
        getService: () => ({ getUrl: () => 'https://script.google.com/a/macros/oakridge.edu/s/PORTAL/exec' })
      },
      DriveApp: {
        Access: { PRIVATE: 'PRIVATE' },
        Permission: { NONE: 'NONE' },
        getFoldersByName: () => makeIter([fakeFolder])
      },
      Utilities: {
        getUuid: () => 'aaaaaaaa-bbbb-4ccc-8ddd-00000000000' + (uuidSeq++),
        zip: (blobs, name) => ({ getBytes: () => Buffer.from(JSON.stringify({ name, count: blobs.length }), 'utf8') }),
        base64Encode: (bytes) => Buffer.from(bytes).toString('base64')
      }
    };
    vm.createContext(sandbox);
    vm.runInContext(codeGs, sandbox);

    // Bug 1: >6KB JSON submission extracts codeName ('SilverOwl') instead of truncating at 4096 bytes
    const subs = sandbox.listPortalSubmissions(packId);
    expect(subs.ok).toBe(true);
    const bigSub = subs.submissions.find((s) => s.fileName.includes('bigjson1'));
    expect(bigSub).toBeTruthy();
    expect(bigSub.codeName).toBe('SilverOwl');
    expect(bigSub.createdAt).toBe('2026-12-28T14:30:00.000Z');

    // Bug 3b: Case-insensitive submission count in listPortalPacks
    const packsRes = sandbox.listPortalPacks();
    expect(packsRes.ok).toBe(true);
    expect(packsRes.packs[0].submissions).toBe(2);

    // Bug 3a: putPortalSubmission clamps spoofed assignmentId and sanitizes studentName on envelopes
    activeEmail = 'student@oakridge.edu';
    const putRes = sandbox.putPortalSubmission(packId, 'secretPortalKey1234567890', JSON.stringify({
      kind: 'alloflow-take-home-submission',
      assignmentId: 'PK-SPOOFED-9999',
      studentName: '  Fox\r\n\t' + 'Z'.repeat(60),
      takeHomeResult: { learner: 'Fox' }
    }), { format: 'json' });
    expect(putRes.ok).toBe(true);
    const savedEnv = JSON.parse(createdFiles[0].content);
    expect(savedEnv.assignmentId).toBe(packId);
    expect(savedEnv.studentName).not.toMatch(/[\r\n\t]/);
    expect(savedEnv.studentName.length).toBeLessThanOrEqual(40);

    // Bug 3c: downloadPortalReturnsZip reports skippedCount and truncated: true when files exceed limits
    activeEmail = 'teacher@oakridge.edu';
    const zipRes = sandbox.downloadPortalReturnsZip(packId);
    expect(zipRes.ok).toBe(true);
    expect(zipRes.count).toBe(2);
    expect(zipRes.skippedCount).toBe(1);
    expect(zipRes.truncated).toBe(true);

    // 2. Client-side Index.html JSDOM verification (Bugs 2, 3c, 4, 5)
    expect(indexHtml).toContain('button.small { min-height: 44px;');
    expect(indexHtml).toContain('.receipt-bar button { min-height: 44px;');
    expect(indexHtml).toContain('<a class="skip-link" href="#main">Skip to main content</a>');
    expect(indexHtml).toContain(':root{color-scheme:light}');
    expect(indexHtml).toContain('@media (forced-colors:active){body,.card{background:Canvas;color:CanvasText;border-color:CanvasText}.note,.url{color:CanvasText}}');
    expect(indexHtml).toContain('@media print{body{margin:8px;color:#000;background:#fff}.note,.url{color:#000}.card{border-color:#000}}');

    const rendered = indexHtml
      .replace(/<\?=\s*schoolDomain\s*\?>/g, 'oakridge.edu')
      .replace(/<\?=\s*initialPackId\s*\?>/g, '')
      .replace(/<\?=\s*initialSecret\s*\?>/g, '');
    const dom = new JSDOM(rendered, { url: 'https://script.google.com/a/macros/oakridge.edu/s/PORTAL/exec', runScripts: 'outside-only' });
    openWindows.push(dom.window);
    const savedBlobs = [];
    dom.window.URL.createObjectURL = (blob) => { savedBlobs.push(blob); return 'blob:p14-' + savedBlobs.length; };
    dom.window.URL.revokeObjectURL = () => {};

    const samplePacks = [
      { packId, title: 'Week 6 Science', closed: false, submissions: 1, studentUrl: 'https://script.google.com/a/macros/oakridge.edu/s/PORTAL/exec?id=' + packId + '&k=sec' }
    ];
    const sampleSubs = [
      { fileName: 'submission-' + packId + '-bigjson1.json', ext: 'json', codeName: 'SilverOwl', createdAt: '2026-12-28T14:30:00.000Z' }
    ];
    let publishedCalls = 0;
    function makeRunner() {
      let okCb = null;
      const api = {
        withSuccessHandler(fn) { okCb = fn; return api; },
        withFailureHandler() { return api; },
        getTeacherPortalStatus() { if (okCb) okCb({ ok: true, isOwner: true, domain: 'oakridge.edu' }); },
        listPortalPacks() { if (okCb) okCb({ ok: true, packs: samplePacks }); },
        listPortalSubmissions() { if (okCb) okCb({ ok: true, submissions: sampleSubs }); },
        downloadPortalReturnsZip() {
          if (okCb) okCb({ ok: true, fileName: 'Packets-returns.zip', count: 2, skippedCount: 1, truncated: true, dataB64: Buffer.from('PK').toString('base64') });
        },
        publishPortalHtmlPack() { publishedCalls++; if (okCb) okCb({ ok: true, packId, secret: 'sec123456789012345', title: 'Ok', studentUrl: '?id=1&k=2', expiresAt: '' }); }
      };
      return api;
    }
    dom.window.google = { script: { get run() { return makeRunner(); } } };
    const scriptMatch = /<script>([\s\S]*?)<\/script>/.exec(rendered);
    vm.runInContext(scriptMatch[1], dom.getInternalVMContext(), { filename: 'Index.html' });

    const doc = dom.window.document;
    // Escape clears search filter
    const searchIn = doc.getElementById('t-search');
    searchIn.value = 'nonexistent';
    searchIn.dispatchEvent(new dom.window.Event('input'));
    expect(doc.querySelectorAll('#t-packs > li.pack-item').length).toBe(0);
    searchIn.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(searchIn.value).toBe('');
    expect(doc.querySelectorAll('#t-packs > li.pack-item').length).toBe(1);

    // aria-expanded toggles on "Who turned in?" and Turn-in checklist CSV populates submitted_iso from createdAt!
    const whoBtn = Array.from(doc.querySelectorAll('#t-packs button')).find((b) => b.textContent === 'Who turned in?');
    expect(whoBtn.getAttribute('aria-expanded')).toBe('false');
    whoBtn.click();
    expect(whoBtn.getAttribute('aria-expanded')).toBe('true');

    doc.querySelector('#t-packs .turnin-csv-btn').click();
    const csvText = await savedBlobs[0].text();
    expect(csvText).toContain('"2026-12-28T14:30:00.000Z"');

    whoBtn.click();
    expect(whoBtn.getAttribute('aria-expanded')).toBe('false');

    // Truncated ZIP surfaces warning in teacher status
    const zipBtn = Array.from(doc.querySelectorAll('#t-packs button')).find((b) => /Download returns ZIP/.test(b.textContent || ''));
    zipBtn.click();
    expect(doc.getElementById('t-status').textContent).toContain('1 additional file(s) skipped due to ZIP size/count limits');

    // Oversized (>8MB) upload file is rejected client-side before calling f.text() or publishPortalHtmlPack()
    const fileIn = doc.getElementById('t-file');
    let textCalled = false;
    Object.defineProperty(fileIn, 'files', {
      configurable: true,
      value: [{ name: 'giant.html', size: 9 * 1024 * 1024, text: async () => { textCalled = true; return ''; } }]
    });
    doc.getElementById('t-publish').click();
    expect(textCalled).toBe(false);
    expect(publishedCalls).toBe(0);
    expect(doc.getElementById('t-status').textContent).toContain('exceeded the 8 MB limit');
  });

  it('Round 15: hardens Mailbox Lite watchCollection, Offline Opener ZIP CRC/UX, Sealed QR Undo-Clear/photo caps, Drive Hub PBKDF2/script-retry guards, and IEP Family Handout CSP/referrer', async () => {
    // 1. packets_class_mailbox.js: watchCollection guards per-message liteUnseal & transient recv failures
    const mbSrc = read('packets_class_mailbox.js');
    expect(mbSrc).toContain('if (!pair || !pair[1] || typeof pair[1].v !== \'string\') continue;');
    expect(mbSrc).toContain('/* skip unrelated or malformed down-channel frames */');
    expect(mbSrc).toContain('if (Number.isSafeInteger(down.n) && down.n > cursor) cursor = down.n;');

    // 2. packets-open.js: CRC-32 + localFlags encryption check on STORE ZIP, local dates, Escape + focus return, keep-on-device guard
    const openSrc = read('packets-open.js');
    expect(openSrc).toContain('var localFlags = view.getUint16(localOff + 6, true);');
    expect(openSrc).toContain('if (localFlags & 1) continue;');
    expect(openSrc).toContain('if (zipCrc32(entryBytes) !== expectedCrc) continue;');
    expect(openSrc).not.toContain('exportedDate: new Date().toISOString().slice(0, 10)');
    expect(openSrc).not.toContain('date: sum.date || new Date().toISOString().slice(0, 10)');
    expect(openSrc).toContain("if (!current || current.about.readingPage || !current.fingerprint || keepBtn.disabled) return;");

    // Live JSDOM test for packets-open.js rejecting corrupted CRC-32 ZIP entry
    const ZipLib = require(path.join(ROOT, 'packets_zip.js'));
    const VerifyCore = require(path.join(ROOT, 'packets_verify_core.js'));
    const QuizExport = require(path.join(ROOT, 'packets_quiz_export.js'));
    const validQuizHtml = QuizExport.buildOfflineStudentQuizHtml('CRC Test Quiz', '2 + 2? | 3 | *4 | 5', { verifyCore: VerifyCore });
    const z = ZipLib.create();
    z.add('quiz-ok.html', validQuizHtml);
    const zipBytes = Buffer.concat(z.finish().map((p) => Buffer.from(p)));
    // Flip a byte inside the payload without updating the ZIP CRC-32
    const corruptBytes = Buffer.from(zipBytes);
    const payloadPos = corruptBytes.indexOf('CRC Test Quiz');
    expect(payloadPos).toBeGreaterThan(0);
    corruptBytes[payloadPos] = 'X'.charCodeAt(0);

    const openDom = new JSDOM(read('packets-open.html'), {
      url: 'https://packets.example.test/packets-open.html',
      runScripts: 'outside-only'
    });
    openWindows.push(openDom.window);
    const openCtx = openDom.getInternalVMContext();
    vm.runInContext(read('packets_verify_core.js'), openCtx, { filename: 'packets_verify_core.js' });
    vm.runInContext(read('packets_zip.js'), openCtx, { filename: 'packets_zip.js' });
    vm.runInContext(read('packets-open.js'), openCtx, { filename: 'packets-open.js' });

    // Dropping the corrupted ZIP must NOT show the ZIP picker (CRC-32 mismatch rejects the corrupted entry)
    const fileInput = openDom.window.document.getElementById('file');
    Object.defineProperty(fileInput, 'files', {
      configurable: true,
      value: [{
        name: 'corrupt-pack.zip',
        size: corruptBytes.length,
        arrayBuffer: async () => corruptBytes.buffer.slice(corruptBytes.byteOffset, corruptBytes.byteOffset + corruptBytes.byteLength)
      }]
    });
    fileInput.dispatchEvent(new openDom.window.Event('change'));
    await new Promise((r) => setTimeout(r, 35));
    expect(openDom.window.document.getElementById('zip-picker')).toBeNull();
    expect(openDom.window.document.getElementById('problem').hidden).toBe(false);

    // 3. packets-qr.js: local dates, 60MB seal guard, sequential 20MB/40-photo scan, and Undo clear
    const qrSrc = read('packets-qr.js');
    expect(qrSrc).not.toContain('new Date().toISOString().slice(0, 10)');
    expect(qrSrc).toContain('var MAX_SEAL_FILE_BYTES = 60 * 1024 * 1024;');
    expect(qrSrc).toContain('var MAX_QR_PHOTO_BYTES = 20 * 1024 * 1024;');
    expect(qrSrc).toContain('var MAX_QR_PHOTOS = 40;');
    expect(qrSrc).toContain("id: 'undo-clear-collected'");

    // Live JSDOM test for packets-qr.js Undo clear (1-click clears sessionStorage immediately, Undo restores!)
    const Q = require(path.join(ROOT, 'packets_qr_crypto.js'));
    const kp = Q.generateKeyPair('Undo Test');
    const sampleRes = {
      kind: 'alloflow-take-home-result', schemaVersion: 3, player: 'alloflow-word-sounds-take-home/2',
      sessionId: 'sid-undo-1', lessonId: 'l1', revision: '2026-12-28', lessonTitle: 'Undo Quiz',
      packet: { id: 'l1', version: '2026-12-28', engine: 'alloflow-packet/1', form: '', mode: 'practice' },
      learner: 'BlueJay9', learnerName: 'BlueJay9',
      startedAt: '2026-12-28T10:00:00Z', finishedAt: '2026-12-28T10:01:00Z',
      summary: { items: 1, done: 1, firstTry: 1, afterRetry: 0, missed: 0, practised: 0 },
      items: [{ n: 1, itemId: 'i1', activity: 'math_ccc', word: '2 + 2', target: '4', responses: ['4'], attempts: 1, firstTry: true, correct: true, done: true, ms: 2000, supports: {} }]
    };
    const sealed = Q.sealResult(sampleRes, kp.publicKey).code;
    const bag = new Map();
    const qrDom = new JSDOM(read('packets-qr.html'), {
      url: 'https://packets.example.test/packets-qr.html',
      runScripts: 'outside-only'
    });
    openWindows.push(qrDom.window);
    Object.defineProperty(qrDom.window, 'crypto', { value: globalThis.crypto, configurable: true });
    Object.defineProperty(qrDom.window, 'sessionStorage', {
      configurable: true,
      value: {
        getItem: (k) => (bag.has(k) ? bag.get(k) : null),
        setItem: (k, v) => { bag.set(k, String(v)); },
        removeItem: (k) => { bag.delete(k); }
      }
    });
    const thMod = require(path.join(ROOT, 'word_sounds_take_home_loader.js'));
    qrDom.window.AlloPacketZip = ZipLib;
    qrDom.window.AlloPacketQrCrypto = Q;
    qrDom.window.AlloWordSoundsTakeHome = (thMod && typeof thMod.resultsCsv === 'function') ? thMod : globalThis.AlloWordSoundsTakeHome;
    qrDom.window.eval(read('packets-qr.js'));
    await new Promise((r) => setTimeout(r, 20));

    const qd = qrDom.window.document;
    // Load private key file
    const keyFileIn = qd.getElementById('load-key-file');
    Object.defineProperty(keyFileIn, 'files', {
      configurable: true,
      value: [{ name: 'key.json', size: 300, text: async () => JSON.stringify(kp) }]
    });
    keyFileIn.dispatchEvent(new qrDom.window.Event('change'));
    await new Promise((r) => setTimeout(r, 25));
    expect(qd.getElementById('key-status').textContent).toContain('Loaded teacher key');

    // Add sealed code
    qd.getElementById('code-input').value = sealed;
    qd.getElementById('code-add').click();
    expect(qd.getElementById('collect-status').textContent).toContain('Added');
    expect(qd.querySelectorAll('#collected-body tr').length).toBe(1);
    expect(bag.has('alloflow-packets-qr-collected/1')).toBe(true);

    // Clear list clears sessionStorage immediately AND reveals Undo clear (1)
    qd.getElementById('clear-collected').click();
    expect(qd.querySelectorAll('#collected-body tr').length).toBe(0);
    expect(bag.has('alloflow-packets-qr-collected/1')).toBe(false);
    const undoBtn = qd.getElementById('undo-clear-collected');
    expect(undoBtn).toBeTruthy();
    expect(undoBtn.hidden).toBe(false);
    expect(undoBtn.textContent).toBe('Undo clear (1)');

    // Clicking Undo clear restores the student row and hides the button
    undoBtn.click();
    expect(qd.querySelectorAll('#collected-body tr').length).toBe(1);
    expect(qd.getElementById('collected-body').textContent).toContain('BlueJay9');
    expect(undoBtn.hidden).toBe(true);

    // 4. packets_drive_deliver.js: PBKDF2 double-click guard + 12s timeout & cleanup on lazy script loaders
    const ddSrc = read('packets_drive_deliver.js');
    expect(ddSrc).toContain('if (derivingQr) return;');
    expect(ddSrc).toContain('if (triggerBtn) triggerBtn.disabled = true;');
    expect((ddSrc.match(/sc\.parentNode\.removeChild\(sc\)/g) || []).length).toBeGreaterThanOrEqual(2);
    expect((ddSrc.match(/setTimeout\(function \(\) \{ finish\(null\); \}, 12000\)/g) || []).length).toBeGreaterThanOrEqual(2);

    // 5. packets_iep_family.js & packets_plaafp.js: object-src 'none' + no-referrer + safe revoke
    const iepFam = require(path.join(ROOT, 'packets_iep_family.js'));
    const iepHtml = iepFam.build({ practice: { right: 3, total: 4 } }, 'es');
    expect(iepHtml).toContain("object-src 'none'");
    expect(iepHtml).toContain('<meta name="referrer" content="no-referrer">');
    expect(read('packets_plaafp.js')).not.toContain('win.setTimeout(function () { win.URL.revokeObjectURL(url); }, 20000);');
  });

  it('Round 16: fixes Compile FileReader error/reset, Voice download/sample races, Voice Meanings sync/focus, Word Panel Escape layering, and 12/12 maker WS_CSP + no-referrer + forced-colors parity', async () => {
    // 1. packets-compile.js: FileReader error handlers + file input value resets
    const compSrc = read('packets-compile.js');
    expect((compSrc.match(/reader\.onerror\s*=\s*function/g) || []).length).toBeGreaterThanOrEqual(2);
    expect(compSrc).toContain("$('json-file').value = '';");
    expect(compSrc).toContain("$('reopen-file').value = '';");

    // 2. packets-voice.js: voice-switch race during getVoice(), sample playback cleanup, removeClip double-click guard
    const voiceSrc = read('packets-voice.js');
    expect(voiceSrc).toContain('var curKey = vKey();');
    expect(voiceSrc).toContain('state.ready = (curKey === key) || !!(engine && typeof engine.isReady === \'function\' && engine.isReady(curKey));');
    expect(voiceSrc).toContain('if (!myWords || state.removing[word]) return;');
    expect(voiceSrc).toContain('audio.onended = audio.onerror = rel;');

    // Live JSDOM test: switching #f-voice mid-download in packets-voice.js does NOT mark the un-downloaded voice ready
    let resolveDownload = null;
    const readyKeys = new Set();
    const vDom = new JSDOM(read('packets-voice.html'), {
      url: 'https://packets.example.test/packets-voice.html',
      runScripts: 'outside-only'
    });
    openWindows.push(vDom.window);
    vDom.window.AlloPacketVoiceEngine = {
      get: (_cb, k) => new Promise((res) => { resolveDownload = () => { readyKeys.add(k); res(); }; }),
      isReady: (k) => readyKeys.has(k),
      speak: async () => new Uint8Array(44),
      toDataUri: () => 'data:audio/wav;base64,AA==',
      wavMs: () => 500
    };
    vDom.window.AlloPacketMyWords = {
      available: async () => true,
      getMany: async () => ({}),
      put: async () => ({})
    };
    vDom.window.eval(read('packets-voice.js'));
    await new Promise((r) => setTimeout(r, 20));
    const vd = vDom.window.document;
    const fVoice = vd.getElementById('f-voice');
    const getBtn = vd.getElementById('get-voice');
    expect(fVoice && getBtn).toBeTruthy();
    fVoice.value = 'af_heart_fast';
    getBtn.click();
    // Switch to another un-downloaded voice while download is in flight
    const otherOpt = Array.from(fVoice.options).find((o) => o.value && o.value !== 'af_heart_fast');
    expect(otherOpt).toBeTruthy();
    fVoice.value = otherOpt.value;
    fVoice.dispatchEvent(new vDom.window.Event('change'));
    resolveDownload();
    await new Promise((r) => setTimeout(r, 20));
    expect(vd.getElementById('voice-said').textContent).toContain('switched to another voice');
    expect(getBtn.disabled).toBe(false);

    // 3. packets_voice_meanings.js: voice-change listener + Remove focus restoration
    const vmSrc = read('packets_voice_meanings.js');
    expect(vmSrc).toContain("if ($('f-voice')) $('f-voice').addEventListener('change'");
    expect(vmSrc).toContain('if (!myWords || !state.storage || (rmBtn && rmBtn.disabled)) return;');

    // 4. packets-words.js: layered Escape cancels sound sub-editor first without closing outer Word Panel, then closes panel
    const wordsDom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'https://packets.example.test/packets-make.html',
      runScripts: 'outside-only'
    });
    openWindows.push(wordsDom.window);
    wordsDom.window.eval(read('packets-words.js'));
    let closedCount = 0;
    const panelApi = wordsDom.window.AlloPacketWordPanel.create({
      store: { available: async () => true, put: async (_w, p) => p, LIMITS: { sounds: 24, clipBytes: 409600 } },
      core: {
        dictionarySounds: () => ({ sounds: ['k', 'a', 't'] }),
        alignGraphemes: () => [{ text: 'c', start: 0, size: 1, at: 0 }, { text: 'a', start: 1, size: 1, at: 1 }, { text: 't', start: 2, size: 1, at: 2 }]
      },
      soundGroups: [['Consonants', [['k', 'cat'], ['t', 'top']]], ['Vowels', [['a', 'apple']]]]
    }).open(wordsDom.window.document.getElementById('host'), 'cat', { onClose: () => { closedCount += 1; } });
    await new Promise((r) => setTimeout(r, 15));
    panelApi.openSoundsEditor();
    const formEl = panelApi.root.querySelector('.wp-editor');
    expect(formEl).toBeTruthy();
    // First Escape cancels sounds sub-editor ONLY (does not close outer panel)
    formEl.dispatchEvent(new wordsDom.window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(closedCount).toBe(0);
    expect(panelApi.root.querySelector('.wp-editor')).toBeNull();
    // Second Escape closes the outer Word Panel
    panelApi.root.dispatchEvent(new wordsDom.window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(closedCount).toBe(1);
    panelApi.destroy();

    // 5. Fleet-wide 12/12 worksheet makers have object-src 'none', no-referrer, and forced-colors: active
    const allWorksheetMakers = [
      'packets-aac.js',
      'packets-choice.js',
      'packets-compile.js',
      'packets-life-skills.js',
      'packets-manipulatives.js',
      'packets-maze.js',
      'packets-packs.js',
      'packets-playlist.js',
      'packets-print-cards.js',
      'packets-read-along.js',
      'packets-sel.js',
      'packets-stem-lab.js'
    ];
    for (const file of allWorksheetMakers) {
      const s = read(file);
      expect(s, file + ' WS_CSP object-src').toMatch(/var WS_CSP = "[^"]*object-src 'none'[^"]*";/);
      expect(s, file + ' no-referrer').toContain('no-referrer');
      expect(s, file + ' forced-colors').toMatch(/@media \(forced-colors:\s*active\)/);
    }
  });
});
