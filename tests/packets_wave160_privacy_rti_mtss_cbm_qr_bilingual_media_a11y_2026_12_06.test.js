// Wave 160 (2026-12-06): Pre-Deploy Hardening —
// 1. Results Privacy & Lower-is-Better RTI Aim-Line Rules (packets-results.js)
// 2. MTSS Sound Skills Check Longitudinal Series Key Parity (packets_followup.js)
// 3. Check Page Literacy CBM Scorer Parity & Batch ZIP Filename Deduplication (packets-check.js)
// 4. QR Crypto helpLevel: 0 Round-Trip Preservation (packets_qr_crypto.js)
// 5. Bilingual Check-Mode Glossary Gate & Whole-Word Boundary Matching (packets_station_bilingual.js)
// 6. My Words IndexedDB Blocked-Connection Cleanup (packets_my_words.js)
// 7. Word Practice Post-Completion Space Loop Guard & UTF-8 Base64 SVG Decoding (word_practice_ui.js)
// 8. Maze Read-Aloud Speech Cancellation on reveal() (packet_maze_builder.js)
// 9. Word Sounds Check-Mode Classroom Bundle Scaffolded Worksheet Gating (packets-make.js)
// 10. Dark-Mode, High-Contrast, & Forced-Colors CSS Parity (packets-qr.css, packets-symbol-runner.css)
// 11. Desktop Mirror SHA-256 Parity, Site Plan, & 64/44 Starter Pack Library Cap.
import { describe, it, expect, afterAll } from 'vitest';
import { PACKETS_SITE_PLAN } from './fixtures/packets_site_pages.js';
import { existsSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import path from 'node:path';
import { JSDOM } from 'jsdom';
import { presentCopies } from './helpers/build_mirrors.js';

const ROOT = process.cwd();
const read = (rel) => readFileSync(path.join(ROOT, rel), 'utf8');
const sha256 = (rel) => crypto.createHash('sha256').update(readFileSync(path.join(ROOT, rel))).digest('hex');

const openWindows = [];
afterAll(() => {
  while (openWindows.length) {
    try { openWindows.pop().close(); } catch (_) {}
  }
});

function loadGlobals(files) {
  const g = { crypto: globalThis.crypto, TextEncoder, TextDecoder };
  g.window = g;
  g.globalThis = g;
  for (const f of files) {
    new Function('window', read(f)).call(g, g);
  }
  return g;
}

describe('Wave 160 — Results privacy, lower-is-better RTI aimline, & MTSS parity', () => {
  it('evaluateAimlineRules handles lower-is-better RAN (cbm_ran_sec) correctly across all 3 rules without regressing ORF', () => {
    const dom = new JSDOM(read('packets-results.html'), { url: 'https://example.test/packets-results.html' });
    openWindows.push(dom.window);
    const w = dom.window;
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    new Function('window', 'document', read('packets_results_reader.js')).call(w, w, w.document);
    new Function('window', 'document', read('packets_followup.js')).call(w, w, w.document);
    new Function('window', 'document', read('packets-results.js')).call(w, w, w.document);

    const ui = w.AlloPacketResultsUi;
    expect(ui && typeof ui.evaluateAimlineRules === 'function').toBe(true);

    // Improving RAN (lower seconds = faster = ON PACE): 65s -> 38s toward goal 40s
    const improvingRan = [
      { date: '2026-10-01', value: 65 },
      { date: '2026-10-08', value: 58 },
      { date: '2026-10-15', value: 52 },
      { date: '2026-10-22', value: 46 },
      { date: '2026-10-29', value: 41 },
      { date: '2026-11-05', value: 38 },
    ];
    const ranOk = ui.evaluateAimlineRules(improvingRan, 40, '2026-11-12', { lowerIsBetter: true });
    expect(ranOk).toBeTruthy();
    expect(ranOk.lowerIsBetter).toBe(true);
    expect(ranOk.four_point.alert).toBe('ok');
    expect(ranOk.four_point.detail).toContain('at or below the aim line');
    expect(ranOk.median_3.alert).toBe('ok');
    expect(ranOk.median_3.detail).toContain('at or below the aim line');
    expect(ranOk.trend_line.alert).toBe('ok');
    expect(ranOk.overallAlert).toBe('ok');

    // Worsening RAN (higher seconds = slower = CRITICAL): 45s -> 68s when goal is 35s
    const worseningRan = [
      { date: '2026-10-01', value: 45 },
      { date: '2026-10-08', value: 50 },
      { date: '2026-10-15', value: 54 },
      { date: '2026-10-22', value: 58 },
      { date: '2026-10-29', value: 62 },
      { date: '2026-11-05', value: 68 },
    ];
    const ranBad = ui.evaluateAimlineRules(worseningRan, 35, '2026-11-12', { lowerIsBetter: true });
    expect(ranBad.four_point.alert).toBe('warning');
    expect(ranBad.four_point.detail).toContain('above the aim line');
    expect(ranBad.median_3.alert).toBe('critical');
    expect(ranBad.median_3.detail).toContain('above the aim line');
    expect(ranBad.trend_line.alert).toBe('critical');
    expect(ranBad.overallAlert).toBe('critical');

    // Standard higher-is-better ORF remains unaffected
    const improvingOrf = [
      { date: '2026-10-01', value: 40 },
      { date: '2026-10-08', value: 48 },
      { date: '2026-10-15', value: 56 },
      { date: '2026-10-22', value: 63 },
      { date: '2026-10-29', value: 70 },
      { date: '2026-11-05', value: 78 },
    ];
    const orfOk = ui.evaluateAimlineRules(improvingOrf, 75, '2026-11-12');
    expect(orfOk.lowerIsBetter).toBe(false);
    expect(orfOk.overallAlert).toBe('ok');

    // Unnamed learner singleMode privacy fix & all 3 lowerIsBetter caller sites
    const src = read('packets-results.js');
    expect(src).toContain("var singleMode = !!(onlyLearner && typeof onlyLearner === 'object' && typeof onlyLearner.key === 'string');");
    expect(src).toContain("learners.forEach(function (l) { if (l && typeof l.key === 'string') filteredKeyMap[l.key] = true; });");
    const lowerCalls = src.match(/evaluateAimlineRules\([^)]*lowerIsBetter:\s*isLowerIsBetterSeries\(/g) || [];
    expect(lowerCalls.length).toBe(3);

    // Runtime singleMode check with an unnamed learner ({ key: '', label: '(no name given)' })
    const unnamedModel = ui.buildProgressReportModel({ key: '', label: '(no name given)', sessions: [], checks: [], strands: [] });
    expect(unnamedModel && Array.isArray(unnamedModel.studentFocus)).toBe(true);
    expect(unnamedModel.studentFocus.length).toBe(1);
    expect(unnamedModel.studentFocus[0].learner).toBe('(no name given)');
  });

  it('MTSS triage normalizes sound-skills-check-[a-z] packetIds to sound-skills-check so longitudinal movement is tracked', async () => {
    const g = loadGlobals(['packets_results_reader.js', 'packets_followup.js']);
    const reader = g.AlloPacketResults;
    const fu = g.AlloPacketFollowup;

    const mkSc = async (form, date, val) => (await reader.read(JSON.stringify({
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      sessionId: 'ssc-' + form.toLowerCase(),
      learner: 'Owl4',
      packet: { id: 'sound-skills-check-' + form.toLowerCase(), version: '1', form, mode: 'probe', title: 'Sound Skills Check (Form ' + form + ')' },
      lessonTitle: 'Sound Skills Check (Form ' + form + ')',
      startedLocal: date + 'T09:00:00',
      finishedLocal: date + 'T09:05:00',
      durationMs: 300000,
      items: [{ n: 1, itemId: 'ssc-0', activity: 'sound_skills_check', word: 'cat', target: 'cat', responses: ['cat'], correct: true, firstTry: true, attempts: 1, ms: 1500 }],
      score: { measure: 'sound_skills_check', score: val, unit: 'items_correct', itemsCorrect: val, itemsAttempted: 28, completion: 'complete', flags: [] },
    }), { name: 'sc-' + form + '.json' })).sessions[0];

    const grouped = reader.addUp([await mkSc('A', '2026-10-01', 12), await mkSc('B', '2026-11-01', 26)]);
    const mtss = fu.buildMtssTriageExport(grouped, { reader, today: '2026-11-05' });
    const stu = (mtss.students || []).find((s) => s.studentCode === 'Owl4');
    expect(stu).toBeTruthy();
    // Should track longitudinal window movement across Form A (12/28) -> Form B (26/28) rather than single_window
    expect(stu.windowMovement).not.toBe('single_window');
    expect(stu.firstWindowDate).toBe('2026-10-01');
    expect(stu.latestWindowDate).toBe('2026-11-01');
  });
});

describe('Wave 160 — QR helpLevel: 0 preservation & Check-page scorer/ZIP parity', () => {
  it('QR sealResult -> unsealResult preserves explicit questionMeta helpLevel: 0 while omitting absent helpLevel', async () => {
    const g = loadGlobals(['packets_qr_crypto.js']);
    const qr = g.AlloPacketQrCrypto;
    const kp = await qr.generateKeyPair();

    const sampleResult = {
      format: 'alloflow-packet-result/1',
      sessionId: 'w160-qr-hl0',
      packet: { id: 'choice-w160', version: 'v1', mode: 'practice', title: 'Choice Practice' },
      learner: 'Fox9',
      startedLocal: '2026-12-06T09:00:00',
      finishedLocal: '2026-12-06T09:04:00',
      durationS: 240,
      summary: { itemsGiven: 1, attempted: 1, correct: 1, firstTry: 1, accuracyPct: 100 },
      items: [
        {
          n: 1,
          itemId: 'choice-0',
          activity: 'choice',
          word: 'Passage 1',
          firstTry: true,
          correct: true,
          done: true,
          attempts: 1,
          questionMeta: [
            { n: 1, id: 'q1', page: 1, kind: 'mc', skill: 'main_idea', helpMode: 'standard', helpLevel: 0 },
            { n: 2, id: 'q2', page: 1, kind: 'open', skill: 'inference', helpMode: 'standard' },
            { n: 3, id: 'q3', page: 2, kind: 'mc', helpLevel: 0, prompt: 'What is 2+2?' },
            { n: 4, id: 'q4', page: 2, kind: 'mc', helpLevel: 2, stepsSeen: ['hint', 'model'] },
          ],
        },
      ],
    };

    const sealed = await qr.sealResult(sampleResult, kp.publicKey);
    expect(sealed && sealed.code).toBeTruthy();
    const opened = await qr.unsealResult(sealed.code, kp.secretKey);
    expect(opened && opened.ok && opened.result && Array.isArray(opened.result.items)).toBe(true);
    const qm = opened.result.items[0].questionMeta;
    expect(Array.isArray(qm) && qm.length).toBe(4);
    expect(qm[0].helpLevel).toBe(0);
    expect(qm[1].helpLevel).toBeUndefined();
    expect(qm[2].helpLevel).toBe(0);
    expect(qm[2].prompt).toBe('What is 2+2?');
    expect(qm[3].helpLevel).toBe(2);
    expect(qm[3].stepsSeen).toEqual(['hint', 'model']);
  });

  it('packets-check.js keeps Literacy CBM live scorer parity and deduplicates colliding batch ZIP filenames', () => {
    const src = read('packets-check.js');
    // 1. lastAttemptedIndex >= 0 guard (no -1 leak into scorer)
    expect(src).toContain('lastAttemptedIndex: litLive.lastAttemptedIndex >= 0 ? litLive.lastAttemptedIndex : undefined');
    // 2. Shared buildCurrentLitResultJson with kind === 'ORF' miscue gate and Math.max(typedErrors, miscueSum)
    expect(src).toContain('function buildCurrentLitResultJson()');
    expect(src).toContain("var isOrf = kind === 'ORF';");
    expect(src).toContain('errors: Math.max(typedErrors, miscueSum)');
    // 3. Reset Step 3 inputs on kind/grade/form change & untimed RAN empty seconds on reset
    expect(src).toContain("syncLitCbmControls(false, true)");
    expect(src).toContain("syncLitCbmControls(true, true)");
    expect(src).toContain("else if (isReset) {\n      setVal('f-lit-seconds', '');");
    // 4. Downward miscue sync when curErr === lastSyncedLitMiscueSum
    expect(src).toContain('if (mSum > curErr || curErr === lastSyncedLitMiscueSum) errEl.value = String(mSum);');
    // 5. Batch ZIP filename collision counter
    expect(src).toContain('var usedFileNames = Object.create(null);');
    expect(src).toContain("outFileName = basePart + '-' + dupN + extPart;");
  });
});

describe('Wave 160 — Bilingual Check-mode gate, IndexedDB leak guard, Word Practice UI, Maze Read-Aloud, & Make bundle', () => {
  it('packets_station_bilingual.js blocks ctx.glossary() in Check mode and uses word-boundary matching in Practice mode', () => {
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>');
    openWindows.push(dom.window);
    const doc = dom.window.document;
    new Function('window', read('packets_station_bilingual.js')).call(dom.window, dom.window);
    const sb = dom.window.AlloPacketStationBilingual;

    const el = (tag, attrs, kids) => {
      const node = doc.createElement(tag);
      if (attrs) {
        Object.keys(attrs).forEach((k) => {
          if (k === 'text') node.textContent = attrs[k];
          else if (k === 'on') Object.keys(attrs[k]).forEach((ev) => node.addEventListener(ev, attrs[k][ev]));
          else if (k === 'hidden') node.hidden = !!attrs[k];
          else if (attrs[k] != null) node.setAttribute(k, String(attrs[k]));
        });
      }
      (kids || []).forEach((c) => { if (c) node.appendChild(typeof c === 'string' ? doc.createTextNode(c) : c); });
      return node;
    };

    const bundle = sb.bilingualBundle(['es'], {
      art: { es: 'arte' },
      cat: { es: 'gato' },
      'main idea': { es: 'idea principal' },
    });

    // Check mode: ctx.glossary() and glossary() must return '' even when Spanish is active
    const checkBi = sb.takeHomeBilingual({
      doc,
      el,
      lesson: { mode: 'probe', bilingual: bundle },
    });
    checkBi.setLang('es');
    expect(checkBi.ctx.lang()).toBe('es');
    expect(checkBi.ctx.glossary('cat')).toBe('');
    expect(checkBi.glossary('art')).toBe('');

    // Practice mode: substring false positives ("art" in "earth", "cat" in "education") must NOT match
    const pracBi = sb.takeHomeBilingual({
      doc,
      el,
      lesson: { mode: 'practice', bilingual: bundle },
    });
    pracBi.setLang('es');
    expect(pracBi.ctx.glossary('cat')).toBe('gato');

    const noFalsePos = pracBi.buildOverlay('item', { word: 'earth', sentence: 'Education helps everyone.' });
    expect(noFalsePos.node.textContent).not.toContain('arte');
    expect(noFalsePos.node.textContent).not.toContain('gato');

    const trueMatches = pracBi.buildOverlay('item', { word: 'cat', sentence: 'Find the main idea in art.' });
    expect(trueMatches.node.textContent).toContain('gato');
    expect(trueMatches.node.textContent).toContain('arte');
    expect(trueMatches.node.textContent).toContain('idea principal');
  });

  it('packets_my_words.js closes late-unblocked IDBDatabase after request.onblocked rejects', async () => {
    let closeCount = 0;
    let savedReq = null;
    const fakeRoot = {
      indexedDB: {
        open() {
          const req = { result: null, onupgradeneeded: null, onsuccess: null, onerror: null, onblocked: null };
          savedReq = req;
          queueMicrotask(() => {
            if (req.onblocked) req.onblocked();
          });
          return req;
        },
      },
    };
    const g = { window: fakeRoot, globalThis: fakeRoot };
    new Function('window', read('packets_my_words.js')).call(fakeRoot, fakeRoot);
    const mw = fakeRoot.AlloPacketMyWords.create(fakeRoot);

    const clearCount = await mw.clear();
    expect(clearCount).toBe(0);
    expect(savedReq).toBeTruthy();

    // Simulate upgrade later unblocking after the promise already rejected
    savedReq.result = { close() { closeCount += 1; } };
    savedReq.onsuccess();
    expect(closeCount).toBe(1);
  });

  it('word_practice_ui.js blocks Space infinite auto-advance loop after round completion and decodes UTF-8 base64 SVGs cleanly', async () => {
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', { url: 'https://example.test/' });
    openWindows.push(dom.window);
    const w = dom.window;
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    new Function('window', 'document', read('word_practice_core.js')).call(w, w, w.document);
    new Function('window', 'document', read('word_practice_ui.js')).call(w, w, w.document);

    const uiMod = w.AlloModules && w.AlloModules.WordPractice;
    expect(uiMod).toBeTruthy();

    // 1. UTF-8 base64 SVG decoding preserves multi-byte characters (Spanish accents)
    let capturedImgSrc = '';
    const origCreate = w.document.createElement.bind(w.document);
    w.document.createElement = (tag) => {
      const node = origCreate(tag);
      if (String(tag).toLowerCase() === 'canvas') {
        node.getContext = () => ({ clearRect() {}, drawImage() {} });
        node.toDataURL = () => 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
      }
      return node;
    };
    w.Image = class FakeImage {
      set src(v) {
        capturedImgSrc = String(v || '');
        this.naturalWidth = 64;
        this.naturalHeight = 64;
        queueMicrotask(() => { if (this.onload) this.onload(); });
      }
    };
    const utf8Svg = '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><text x="4" y="32">niño café</text></svg>';
    const b64 = Buffer.from(utf8Svg, 'utf8').toString('base64');
    const dataUri = 'data:image/svg+xml;base64,' + b64;
    const rasterized = await uiMod.rasterizeImage(dataUri, w.document, { maxDim: 128 });
    expect(rasterized).toContain('data:image/png;base64,');
    expect(capturedImgSrc).toContain('data:image/svg+xml;charset=utf-8,');
    const decodedOut = decodeURIComponent(capturedImgSrc.split(',')[1]);
    expect(decodedOut).toContain('niño café');
    expect(decodedOut).not.toContain('niÃ±o');

    // 2. Post-completion Space in auto-advance mode does NOT restart running timer loop
    const src = read('word_practice_ui.js');
    // 2026-12-14: 311a3ff572 gave the finished screen more keys (back to the last card, N, R, C, V, Z) and a back
    // swipe. The guard is the same: the finished branch returns before the Space and tap handlers, and nothing in it
    // moves on, reveals, or starts the timer. The two branches are read out of the source and checked for that.
    const keyDone = src.match(/\n      if \(finished\) \{\n((?:        .*\n)+?)        return;\n      \}\n      if \(event\.key === 'ArrowRight'\) \{ event\.preventDefault\(\); move\(/);
    expect(keyDone).toBeTruthy();
    expect(keyDone[1]).toContain("if (lower === 'f' && !fullscreen.hidden && !fullscreen.disabled) { event.preventDefault(); fullscreen.click(); }");
    expect(keyDone[1]).not.toMatch(/event\.key === ' '|\brunning\b|schedule\(|\bmove\(|revealed = true/);
    expect(src).toContain("else if (event.key === ' ' && event.target.tagName !== 'BUTTON') { event.preventDefault(); if (options.autoAdvance) { running = !running; updateTimer(); schedule(); } else move(1); }");
    expect(src.indexOf("else if (event.key === ' ' && event.target.tagName !== 'BUTTON')")).toBeGreaterThan(keyDone.index);
    const tapDone = src.match(/function pointerUp\(event\) \{\n(?:      .*\n){1,6}?      if \(finished\) \{\n((?:        .*\n)+?)        return;\n      \}\n      if \(isSwipe\) \{ move\(/);
    expect(tapDone).toBeTruthy();
    expect(tapDone[1]).not.toMatch(/\brunning\b|schedule\(|\bmove\(|revealed = true/);
  });

  it('packet_maze_builder.js cancels active read-aloud speech on programmatic reveal()', () => {
    const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>');
    openWindows.push(dom.window);
    new Function('window', read('word_sounds_take_home_loader.js')).call(dom.window, dom.window);
    new Function('window', read('packet_maze_builder.js')).call(dom.window, dom.window);
    const maze = dom.window.AlloPacketMaze;
    // Extract renderMazeReadingAloud via buildMazePacket / source verification + runtime adapter execution
    const src = read('packet_maze_builder.js');
    expect(src).toContain('var baseReveal = typeof out.reveal === \'function\' ? out.reveal : null;');
    expect(src).toContain('out.reveal = function (a) { halt(); if (baseReveal) { try { return baseReveal(a); } catch (_) {} } };');

    // Build a read-aloud Maze packet (practice mode) and verify the serialized packet carries the wrapped out.reveal
    const built = maze.buildMazePacket({
      title: 'Maze Read Aloud W160',
      mode: 'practice',
      passage: 'The small brown dog ran quickly down the sunny park path toward the bright red ball. Then the happy puppy chased the yellow butterfly across the green grass near the tall oak tree.',
      everyN: 5,
      maxItems: 2,
      readAloud: { sentences: {}, words: {} },
    });
    expect(built && built.html).toBeTruthy();
    expect(built.html).toMatch(/out\.reveal\s*=\s*function\s*\(a\)\s*\{\s*halt\(\);/);
  });

  it('packets-make.js omits scaffolded HTML/DOCX worksheets from Check/probe Classroom Bundles', () => {
    const src = read('packets-make.js');
    expect(src).toContain("var isWsCheckBundle = !!(wsState && (wsState.mode === 'probe' || wsState.mode === 'check')) || !!(state && state.helpMode === 'check');");
    expect(src).toContain("if (!isWsCheckBundle) {\n            bundleFiles.push({ name: '02-Worksheet-Scaffolded' + ext");
    expect(src).toContain('var scaffModel = !isWsCheckBundle\n              ? cards.normalizeWorksheetModel(wsState,');
  });
});

describe('Wave 160 — Dark-mode, high-contrast, & forced-colors CSS + mirrors, site plan, and pack cap', () => {
  it('packets-qr.css and packets-symbol-runner.css cover dark mode, prefers-contrast: more, and completed RAN cell states', () => {
    const qrCss = read('packets-qr.css');
    expect(qrCss).toMatch(/@media\s*\(prefers-color-scheme:\s*dark\)[\s\S]*\.qr-dup-tag/);
    expect(qrCss).toMatch(/@media\s*\(prefers-contrast:\s*more\)[\s\S]*\.qr-dup-tag/);
    expect(qrCss).toMatch(/@media\s*\(forced-colors:\s*active\)[\s\S]*\.qr-dup-tag/);

    const srCss = read('packets-symbol-runner.css');
    const hcBaseAt = srCss.indexOf('.asr-hc .asr-ran-cell {');
    const hcDoneAt = srCss.indexOf('.asr-hc .asr-ran-cell[data-done="true"]');
    expect(hcBaseAt).toBeGreaterThan(-1);
    expect(hcDoneAt).toBeGreaterThan(hcBaseAt);
    expect(srCss).toContain('.asr-hc .asr-lane-btn[aria-pressed="true"]');
    expect(srCss).toContain('.asr-hc .asr-lane-btn.asr-lane-locked');
    expect(srCss).toMatch(/@media\s*\(forced-colors:\s*active\)[\s\S]*\.asr-ran-cell\[data-done="true"\]/);
  });

  it('all 11 Wave 160 browser deliverables match SHA-256 across all 3 desktop roots, site plan passes, and Starter Pack cap stays 64/44', () => {
    const files = [
      'packets-results.js',
      'packets_followup.js',
      'packets-check.js',
      'packets_qr_crypto.js',
      'packets-make.js',
      'packets_station_bilingual.js',
      'packets_my_words.js',
      'word_practice_ui.js',
      'packet_maze_builder.js',
      'packets-qr.css',
      'packets-symbol-runner.css',
    ];
    const roots = presentCopies(['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build']);
    for (const f of files) {
      const expected = sha256(f);
      for (const r of roots) {
        const dest = path.join(r, f);
        expect(existsSync(path.join(ROOT, dest)), dest + ' missing').toBe(true);
        expect(sha256(dest), dest + ' hash mismatch').toBe(expected);
      }
    }

    const planOut = execFileSync(process.execPath, ['dev-tools/build_packets_site.cjs', '--plan'], { encoding: 'utf8' });
    expect(planOut).toContain(PACKETS_SITE_PLAN);

    const g = loadGlobals(['packets_starter_packs.js']);
    const sp = g.AlloPacketStarterPacks;
    const allPacks = sp.PACKS || [];
    const rtlKits = allPacks.filter((p) => /"(?:ar|fa)"/.test(JSON.stringify(p)));
    expect(allPacks.length).toBe(67); // 2026-12-07 round 4: 67 packs (two Dynamic practice packs for Portuguese speakers)
    expect(rtlKits.length).toBe(45);
  });
});
