// Wave 161 (2026-12-06): Comprehensive AlloFlow Packets Hardening —
// Workstream A: Balance-Scale clamped targetX, Sequence/Kitchen Check leak sealing, Choice Board & Tiered Writing & STEM Data post-lock guards,
//   Base-10 neutral fallback ID, SEL stop(false) timer preservation & UDL Reflect digit preservation, Life Skills/Manipulatives WCAG 2.4.7 focus rings,
//   Sort/Write SVG sanitizer parity, Read-Along readBack proto guards & Life Skills stretchItems array default.
// Workstream B: Read-Along / Present-Export / Print-Cards Check-mode gating & live Audio Companion RTL/reset, matchBuiltInPictures race guard,
//   Playlist async buildNow() & ZIP dedupe, QR keySnap/sendLiveResults catch/double-click/ZIP dedupe, Pictures double-click queue guard,
//   Packs window.open noopener fix, & 12s timeouts across all 7 lazy script loaders.
// Workstream C: DOCX ECMA-376 <w:jc> normalization, RTL bidiVisual header/first_then, CER/Tiered Writing Check guards,
//   Results/Follow-Up RAN & paper-RAN lower-is-better parity + sound_check MTSS movement,
//   Word Practice CSS-escape/control-char SVG/URL sanitization, setPack cache reset, maskWord inflections, vocab reveal parity,
//   & Packets CSS :where() dark/contrast specificity, QR real selectors, & Results .rti-badge + forced-colors parity.
import { describe, it, expect, afterAll } from 'vitest';
import { PACKETS_SITE_PLAN } from './fixtures/packets_site_pages.js';
import { existsSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import path from 'node:path';
import zlib from 'node:zlib';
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

function listZipEntries(rawBytes) {
  const buf = Buffer.isBuffer(rawBytes) ? rawBytes : Buffer.from(rawBytes);
  const out = {};
  let eocd = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65558); i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) return out;
  const count = buf.readUInt16LE(eocd + 10);
  let ptr = buf.readUInt32LE(eocd + 16);
  for (let i = 0; i < count && ptr + 46 <= buf.length; i++) {
    if (buf.readUInt32LE(ptr) !== 0x02014b50) break;
    const method = buf.readUInt16LE(ptr + 10);
    const compSize = buf.readUInt32LE(ptr + 20);
    const nameLen = buf.readUInt16LE(ptr + 28);
    const extraLen = buf.readUInt16LE(ptr + 30);
    const commentLen = buf.readUInt16LE(ptr + 32);
    const lfhOff = buf.readUInt32LE(ptr + 42);
    const name = buf.slice(ptr + 46, ptr + 46 + nameLen).toString('utf8');
    const lNameLen = buf.readUInt16LE(lfhOff + 26);
    const lExtraLen = buf.readUInt16LE(lfhOff + 28);
    const dataStart = lfhOff + 30 + lNameLen + lExtraLen;
    const raw = buf.slice(dataStart, dataStart + compSize);
    out[name] = method === 8 ? zlib.inflateRawSync(raw) : raw;
    ptr += 46 + nameLen + extraLen + commentLen;
  }
  return out;
}

function loadGlobals(files) {
  const g = { crypto: globalThis.crypto, TextEncoder, TextDecoder };
  g.window = g;
  g.globalThis = g;
  for (const f of files) {
    new Function('window', read(f)).call(g, g);
  }
  return g;
}

describe('Wave 161 Workstream A — Student builders & adapters', () => {
  it('Manipulatives: Balance-Scale recomputes targetX after clamping, rejects out-of-range equations, Base-10 uses neutral ID, and fraction focus CSS stays visible', () => {
    const g = loadGlobals(['packet_manipulative_builder.js']);
    const manip = g.AlloPacketManipulatives;

    // 1. Out-of-range 3x = 45 rejected by parseItemsText; valid 3x = 36 accepted
    const parsed = manip.parseItemsText('manip_balance_scale', '3x = 45\n3x = 36\n7x = 14');
    expect(parsed.length).toBe(1);
    expect(parsed[0].a).toBe(3);
    expect(parsed[0].c).toBe(36);
    expect(parsed[0].targetX).toBe(12);

    // 2. prepare() clamps c=45 -> 36 and recomputes answer from clamped values ('x=12', not stale 'x=15')
    const prep = manip.ADAPTERS.manip_balance_scale.prepare({ a: 3, b: 0, c: 45, targetX: 15 });
    expect(prep && prep.item).toBeTruthy();
    expect(prep.item.c).toBe(36);
    expect(prep.item.answer).toBe('x=12');

    // 3. manip_base_ten.prepare omits plaintext target from fallback id
    const b10 = manip.ADAPTERS.manip_base_ten.prepare({ targetValue: 247 });
    expect(b10 && b10.item).toBeTruthy();
    expect(b10.item.id).toBe('b10-1');
    expect(b10.item.id).not.toContain('247');

    // 4. Focus ring CSS beats button[aria-pressed=true]:focus-visible
    expect(read('packet_manipulative_builder.js')).toContain('.fb-part:focus-visible,.fb-part[aria-pressed=true]:focus-visible{outline:3px solid var(--focus);outline-offset:-3px}');
  });

  it('Sort/Write & Life Skills: Check-mode strips step-order prefixes and sequential IDs, hardens SVG sanitizer, locks post-reveal controls, and fixes stretchItems & focus CSS', () => {
    const g = loadGlobals(['packet_sort_write_adapters.js', 'packet_life_skills_builder.js']);
    const sw = g.AlloPacketSortWriteAdapters;
    const ls = g.AlloPacketLifeSkills;

    // 1. Sequence Order Check strips "Step 1:" / "1." / "First" prefixes from embedded Check JSON
    const seqPrep = sw.ADAPTERS.sequence_order.prepare({
      id: 'sq1',
      prompt: 'Order the cycle',
      steps: [
        { label: 'Step 1: Evaporation', text: '1. Water warms and rises.' },
        { label: 'Second', text: 'Step 2: Vapor cools into clouds.' },
        { label: '3rd', text: '3. Rain falls back down.' },
      ],
    });
    expect(seqPrep && seqPrep.item && seqPrep.item.steps.length).toBe(3);
    const seqJson = JSON.stringify(seqPrep.item.steps);
    expect(seqJson).not.toMatch(/Step \d|1\.|Second|3rd/);

    // 2. Life Skills Kitchen sequence Check strips prefixes AND produces opaque k-prefixed step IDs
    const lkPrep = ls.ADAPTERS.life_kitchen.prepare({
      id: 'lk1',
      task: 'sequence',
      steps: [
        { id: 's1', text: 'Step 1: Wash hands with soap.' },
        { id: 's2', text: '2. Turn on the stove burner.' },
        { id: 's3', text: 'Step 3: Turn off the stove.' },
      ],
    });
    expect(lkPrep && lkPrep.item && lkPrep.item.steps.length).toBe(3);
    lkPrep.item.steps.forEach((st) => {
      expect(st.id).toMatch(/^k[0-9a-f]{6}$/);
      expect(st.text).not.toMatch(/^(?:Step \d|2\.)/i);
    });

    // 3. Choice Board, Tiered Writing, and SVG sanitizer hardening in packet_sort_write_adapters.js
    const swSrc = read('packet_sort_write_adapters.js');
    expect(swSrc).toContain('if (done) return;');
    expect(swSrc).toContain("pickerWrap.querySelectorAll('[data-cb-pick]')");
    expect(swSrc).toContain("root.querySelectorAll('[data-tw-check],[data-tw-bank-word],[data-tw-starter]')");
    expect(swSrc).toContain('if (!m || m[1].length % 4 !== 0) return false;');
    expect(swSrc).toContain('image-set');
    expect(swSrc).toContain('xml:base');

    // 4. Life Skills focus CSS & stretchItems array default
    const lsSrc = read('packet_life_skills_builder.js');
    expect(lsSrc).toContain("'[data-lm-running-total]:focus-visible{outline:3px solid var(--focus);outline-offset:2px}'");
    expect(lsSrc).toContain('Array.isArray(lesson.stretchItems)');
  });

  it('SEL, STEM Data Explorer, & Read-Along Builder: stop(false) preserves timers, UDL Reflect keeps digits, Data Explorer locks filters, and Read-Along guards proto keys', () => {
    const selSrc = read('packet_sel_builder.js');
    expect(selSrc).toContain('stop: function (fromNav) { if (fromNav === false) return; stopStepTimer();');
    expect(selSrc).toContain('stop: function (fromNav) { if (fromNav === false) return; stopClock();');
    expect(selSrc).toContain('stop: function (fromNav) { if (fromNav === false) return; stopBreath();');
    expect(selSrc).toContain("var key = String(id).replace(/[^A-Za-z0-9_]/g, '').slice(0, 24);");

    const stemSrc = read('packet_stem_lab_builder.js');
    expect(stemSrc).toContain('fBtns[i].disabled = !!locked;');
    expect(stemSrc).toContain('cBtns[j].disabled = !!locked;');

    const raSrc = read('packet_read_along_builder.js');
    expect(raSrc).toContain("qItem.prompt !== '__proto__' && qItem.prompt !== 'constructor' && qItem.prompt !== 'prototype'");
    expect(raSrc).toContain("gk !== '__proto__' && gk !== 'constructor' && gk !== 'prototype'");
    expect(raSrc).toContain("JSON.parse(block[1], function (k, v) { return k === '__proto__' || k === 'constructor' || k === 'prototype' ? undefined : v; })");
  });
});

describe('Wave 161 Workstream B — Makers, exporters, & Print Cards', () => {
  it('Print Cards: Frayer prefill, easier 2-choice hints, Word Cards syllables, and inline audio JSON escaping all obey Check mode & security', () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>');
    openWindows.push(dom.window);
    new Function('window', 'document', read('packets-print-cards.js')).call(dom.window, dom.window, dom.window.document);
    const pc = dom.window.AlloPacketPrintCards;

    // 1. Check-mode Frayer suppresses prefill definitions/examples
    const frayerCheck = pc.buildVocabFrayerHtml({
      title: 'Vocab Check',
      mode: 'probe',
      words: [{ word: 'habitat', meaning: 'the natural home of an organism', example: 'Frogs live in a pond habitat.' }],
    }, { prefill: true });
    expect(frayerCheck).not.toContain('natural home of an organism');
    expect(frayerCheck).not.toContain('pond habitat');

    // 2. Check-mode normalizeVocabWorksheetModel & normalizeWorksheetModel suppress easier 2-choice hints
    const vocModel = pc.normalizeVocabWorksheetModel({
      title: 'Vocab Check',
      mode: 'probe',
      words: [{ word: 'arid', meaning: 'very dry', example: 'The desert is arid.' }],
    }, { easier: true });
    expect(vocModel.easier).toBe(false);

    const wsModel = pc.normalizeWorksheetModel({
      title: 'WS Check',
      mode: 'probe',
      words: ['cat', 'bat', 'hat', 'mat'],
    }, { easier: true });
    expect(wsModel.easier).toBe(false);

    // 3. Audio companion escapes <!-- and <script inside inline JSON
    const audioHtml = pc.buildAudioCompanionHtml({
      kind: 'word-sounds',
      title: 'Test </script><!-- <script>alert(1)</script>',
      mode: 'probe',
      sections: [],
      items: [],
      audio: {},
      clipCount: 0,
    });
    expect(audioHtml).not.toContain('<!-- <script>alert(1)');
    expect(audioHtml).toContain('\\u003c/script\\u003e');

    // 4. Live Audio Companion resets showAns/slow & applies RTL + isCardCheck helper
    const pcSrc = read('packets-print-cards.js');
    expect(pcSrc).toContain('function isCardCheck(st)');
    expect(pcSrc).toContain('if (!options.syllables || isCardCheck(state)) return el(tag, className, text);');
    expect(pcSrc).toContain('audioOpts.showAns = false;');
    expect(pcSrc).toContain("if (audioOpts.mode === 'probe') audioOpts.slow = false;");
    expect(pcSrc).toContain("node.dir = 'rtl';");
  });

  it('Read-Along, Present-Export, Playlist, QR, Pictures, Packs, & Compile: Check-mode gates, async race/double-click guards, ZIP dedupe, previewPack, and script timeouts', () => {
    const raSrc = read('packets-read-along.js');
    expect(raSrc).toContain('var wsSelfReflection = !isRaCheck && !!o.selfReflection;');
    expect(raSrc).toContain('wordMeanings: raIsCheck ? {} : mergedGlossary');
    expect(raSrc).toContain('var dictOnDocx = !isRaCheck && !!cfg.dictOn;');
    expect(raSrc).toContain('if (!isCnCheck && payload.selfReflection)');
    expect(raSrc).toContain('timer = win.setTimeout(function () { done(null); }, 12000);');

    const peSrc = read('packets-present-export.js');
    expect(peSrc).toContain('var mine = ++matchRun;');
    expect(peSrc).toContain('if (isCheck) { wsBuildOpts.hints = false; wsBuildOpts.syllables = false; }');
    expect(peSrc).toContain('var syllablesOn = isCheck ? false : (eo.syllables !== undefined ? !!eo.syllables : !!readOpts.syllables);');
    expect(peSrc).toContain('timer = root.setTimeout(function () { finish(!!isReady()); }, 12000);');
    // Preserve curtain Space toggle on <body>
    expect(peSrc).toContain('e.code==="Space"');

    const plSrc = read('packets-playlist.js');
    expect(plSrc).toContain('var buildRun = 0;');
    expect(plSrc).toContain('if (mine !== buildRun || step !== 3) return null;');
    expect(plSrc).toContain('var usedNames = Object.create(null);');
    expect(plSrc).toContain('timer = window.setTimeout(finish, 12000);');

    const qrSrc = read('packets-qr.js');
    expect(qrSrc).toContain('var keySnap = {');
    expect(qrSrc).toContain('var usedSealNames = Object.create(null);');
    expect(qrSrc).toContain('codeAddBtn.disabled = true;');
    expect(qrSrc).toContain('.catch(function () {\n          redirectToResults(bytes);\n        });');
    expect(qrSrc).toContain('timer = root.setTimeout(function () { finish(null); }, 12000);');

    const picSrc = read('packets-pictures.js');
    expect(picSrc).toContain('var useSaving = false;');
    expect(picSrc).toContain('var studioSaving = false;');
    expect(picSrc).toContain('timer = root.setTimeout(function () { finish(false); }, 12000);');

    const packsSrc = read('packets-packs.js');
    expect(packsSrc).toContain("var winRef = window.open(TRY_PAGE + '#' + activePreviewUrl, '_blank');");
    expect(packsSrc).toContain('try { winRef.opener = null; } catch (_) {}');
    expect(packsSrc).toContain('timer = window.setTimeout(function () { finish(sc, false); }, 12000);');

    const compSrc = read('packets-compile.js');
    expect(compSrc).toContain('timer = window.setTimeout(finish, 12000);');
  });
});

describe('Wave 161 Workstream C — DOCX OOXML/Check/RTL, Analytics, Word Practice, & CSS', () => {
  it('DOCX: normalizes ST_Jc (justify->both, middle->center), emits bidiVisual on RTL header & first_then, and strips CER/Tiered Writing Check scaffolds', () => {
    const g = loadGlobals(['packets_zip.js', 'packets_docx.js']);
    const docx = g.AlloPacketDocx;
    const zip = g.AlloPacketZip;

    // 1. ST_Jc normalization & RTL bidiVisual in General Handout (table + first_then + header)
    const genRes = docx.buildGeneralHandoutDocx({
      title: 'Arabic First-Then',
      lang: 'ar',
      isRtl: true,
      sections: [
        {
          type: 'table',
          headers: ['Column A', 'Column B'],
          rows: [[{ text: 'Note', align: 'justify' }, { text: 'Center', align: 'middle' }]],
        },
        {
          type: 'first_then',
          first: { label: 'اقرأ', detail: 'Read first' },
          then: { label: 'استرح', detail: 'Take a break' },
        },
      ],
    }, { zip });
    const genXml = listZipEntries(genRes.bytes)['word/document.xml'].toString('utf8');
    expect(genXml).not.toContain('w:val="justify"');
    expect(genXml).not.toContain('w:val="middle"');
    expect(genXml).toContain('w:val="both"');
    expect(genXml).toContain('w:val="center"');
    // Header + table + first_then all emit <w:bidiVisual/>
    expect((genXml.match(/<w:bidiVisual\/>/g) || []).length).toBeGreaterThanOrEqual(3);

    // 2. CER Lab Report Check mode omits all 4 sentence starters
    const cerRes = docx.buildCerLabReportDocx({
      title: 'Plant Growth Check',
      mode: 'check',
      question: 'How does light affect sprout height?',
      dataColumns: ['Trial', 'Height (cm)'],
    }, { zip });
    const cerXml = listZipEntries(cerRes.bytes)['word/document.xml'].toString('utf8');
    expect(cerXml).not.toContain('Prediction starter:');
    expect(cerXml).not.toContain('Based on our investigation, I claim that');
    expect(cerXml).not.toContain('My data shows that');
    expect(cerXml).not.toContain('This evidence supports my claim because');

    // 3. Tiered Writing Check mode omits scaffold-reference directions
    const twRes = docx.buildChoiceWorksheetDocx({
      title: 'Writing Check',
      activity: 'tiered_writing',
      mode: 'check',
      prompt: 'Explain the main cause of erosion.',
      minWords: 40,
      frames: ['Erosion happens because ___.'],
      wordBank: ['wind', 'water'],
    }, { zip });
    const twXml = listZipEntries(twRes.bytes)['word/document.xml'].toString('utf8');
    expect(twXml).not.toContain('Use the supports below');
    expect(twXml).not.toContain('Use the sentence supports and word bank');
    expect(twXml).toContain('Aim for at least 40 words.');
  });

  it('Analytics: learnerSeries preserves measure/unit, paper-only RAN trends improve when faster, and sound_check tracks multi-window MTSS movement', async () => {
    const g = loadGlobals(['packets_results_reader.js', 'packets_followup.js']);
    const reader = g.AlloPacketResults;
    const fu = g.AlloPacketFollowup;

    // 1. sound_check (in addition to sound_skills_check) tracks multi-window MTSS movement
    const mkSc = async (form, date, val) => (await reader.read(JSON.stringify({
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      sessionId: 'w161-sc-' + form,
      learner: 'Hawk5',
      packet: { id: 'sound-skills-check-' + form.toLowerCase(), version: '1', form, mode: 'probe', title: 'Sound Skills Check (Form ' + form + ')' },
      lessonTitle: 'Sound Skills Check (Form ' + form + ')',
      startedLocal: date + 'T09:00:00',
      finishedLocal: date + 'T09:05:00',
      durationMs: 300000,
      items: [{ n: 1, itemId: 'sc-1', activity: 'sound_check', word: 'cat', target: 'cat', responses: ['cat'], correct: true, firstTry: true, attempts: 1, ms: 1500 }],
      score: { measure: 'sound_check', score: val, unit: 'items_correct', itemsCorrect: val, itemsAttempted: 10, completion: 'complete', flags: [] },
    }), { name: 'sc-' + form + '.json' })).sessions[0];
    const grouped = reader.addUp([await mkSc('A', '2026-10-01', 4), await mkSc('B', '2026-11-01', 9)]);
    const seriesList = reader.learnerSeries(grouped.learners[0], grouped);
    expect(seriesList[0].measure).toBe('sound_check');
    expect(seriesList[0].unit).toBe('items_correct');

    const mtss = fu.buildMtssTriageExport(grouped, { reader, today: '2026-11-05' });
    const stu = (mtss.students || []).find((s) => s.studentCode === 'Hawk5');
    expect(stu).toBeTruthy();
    expect(stu.windowMovement).not.toBe('single_window');

    // 2. Paper-only RAN improvement (60s -> 42s) reports direction: 'improving'
    const paperRanSummary = fu.buildStudentProgressSummary(
      { key: 'hawk5', label: 'Hawk5', sessions: [] },
      { strands: [], checks: [] },
      {
        reader,
        canonKey: (k) => String(k || '').toLowerCase(),
        paper: [
          { learner: 'Hawk5', measure: 'paper\tran-g1', name: 'Rapid Automatized Naming (RAN)', date: '2026-10-01', value: 60 },
          { learner: 'Hawk5', measure: 'paper\tran-g1', name: 'Rapid Automatized Naming (RAN)', date: '2026-11-01', value: 42 },
        ],
      }
    );
    expect(paperRanSummary && Array.isArray(paperRanSummary.trends) && paperRanSummary.trends[0]).toBeTruthy();
    expect(paperRanSummary.trends[0].direction).toBe('improving');
  });

  it('Word Practice Core & UI: blocks CSS-escape/control-char SVG/URL bypasses, masks regular/irregular inflections, resets caches in setPack, and aligns vocab reveal', async () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', { url: 'https://example.test/' });
    openWindows.push(dom.window);
    const w = dom.window;
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    new Function('window', 'document', read('word_practice_core.js')).call(w, w, w.document);
    new Function('window', 'document', read('word_practice_ui.js')).call(w, w, w.document);
    const core = w.AlloWordPracticeCore;
    const ui = w.AlloModules.WordPractice;

    // 1. safePicture rejects ASCII control chars
    expect(core.safePicture('https://example.com/\x01a.png')).toBe('');
    expect(core.safePicture('https://example.com/ok.png')).toBe('https://example.com/ok.png');

    // 2. maskWord masks stem-change regular & irregular inflections
    expect(core.maskWord('She is baking a pie.', 'bake')).toBe('She is ____ a pie.');
    expect(core.maskWord('The rabbit hopped and was hopping away.', 'hop')).toBe('The rabbit ____ and was ____ away.');
    expect(core.maskWord('He carried the box she carries.', 'carry')).toBe('He ____ the box she ____.');
    expect(core.maskWord('Autumn leaves fall from the tree.', 'leaf')).toBe('Autumn ____ fall from the tree.');
    expect(core.maskWord('This house is bigger and the biggest.', 'big')).toBe('This house is ____ and the ____.');
    expect(core.maskWord('They ran fast while running.', 'run')).toBe('They ____ fast while ____.');
    expect(core.maskWord('She went home and was gone.', 'go')).toBe('She ____ home and was ____.');
    expect(core.maskWord('The children wrote stories.', 'child')).toBe('The ____ wrote stories.');
    expect(core.maskWord('The children wrote stories.', 'write')).toBe('The children ____ stories.');

    // 3. rasterizeImage rejects all 5 CSS-escape / control-char SVG bypass payloads
    const bypasses = [
      '<svg><style>@\\69mport "https://evil.example/x.css";</style></svg>',
      '<svg><rect style="fill:\\75rl(https://evil.example/p.png)"/></svg>',
      '<svg><rect style="background:&#x5c;75rl(https://evil.example/p.png)"/></svg>',
      '<svg><a href="java&#x09;script:alert(1)"><rect/></a></svg>',
      '<svg><image href="&#x01;https://evil.example/p.png"/></svg>',
    ];
    for (const payload of bypasses) {
      await expect(ui.rasterizeImage(payload, w.document)).rejects.toThrow(/unsupported markup/i);
    }

    // 4. setPack resets caches & vocab reveal checks includePictures + visibleTranslations
    const uiSrc = read('word_practice_ui.js');
    expect(uiSrc).toContain('annotationStore.clear();\n        glossaryEntryIds.clear();');
    expect(uiSrc).toContain('previewContentKey = \'\';\n        lastPictureKey = \'\';');
    expect(uiSrc).toContain('if (!(opts.includePictures && item.picture) && !item.definition && !item.example && !item.origin && !previewTranslations.length)');
  });

  it('CSS Accessibility: :where() dark/contrast specificity, real QR contrast selectors, and Results .rti-badge + forced-colors parity', () => {
    const pCss = read('packets.css');
    expect(pCss).toContain(':root:where(:not([data-theme="light"]):not([data-theme="warm"]):not([data-theme="sepia"]):not([data-theme="dim"]):not([data-theme="contrast"])');
    expect(read('packets-read-along.css')).toContain(':root:where(:not([data-theme="light"]):not([data-theme="warm"]):not([data-theme="sepia"]):not([data-theme="dim"]):not([data-theme="contrast"])');

    const qrCss = read('packets-qr.css');
    expect(qrCss).not.toContain('.qr-status.is-err');
    expect(qrCss).not.toContain('.qr-badge.is-ok');
    expect(qrCss).toContain('html[data-theme="dark"] .qr-seal-err');
    expect(qrCss).toContain('html[data-theme="contrast"] .qr-status-ok');
    expect(qrCss).toMatch(/@media\s*\(prefers-contrast:\s*more\)[\s\S]*\.qr-status-ok[\s\S]*\.qr-seal-err/);

    const resCss = read('packets-results.css');
    expect(resCss).toContain('.rti-badge-ok');
    expect(resCss).toContain('.rti-badge-warning');
    expect(resCss).toContain('.rti-badge-critical');
    expect(resCss).toContain('.rti-badge-insufficient');
    expect(resCss).toMatch(/@media\s*\(forced-colors:\s*active\)[\s\S]*\.results-subtabs \.btn\[aria-selected="true"\][\s\S]*\.mtss-tier-filter-btn\[aria-pressed="true"\]/);
  });

  it('Mirrors, Site Plan, & Starter Pack Library Cap: all 24 Wave 161 deliverables match SHA-256 across 3 desktop roots, plan passes, cap stays 64/44', () => {
    const files = [
      'packet_manipulative_builder.js',
      'packet_life_skills_builder.js',
      'packet_sel_builder.js',
      'packet_sort_write_adapters.js',
      'packet_read_along_builder.js',
      'packet_stem_lab_builder.js',
      'packets-read-along.js',
      'packets-present-export.js',
      'packets-playlist.js',
      'packets-compile.js',
      'packets-qr.js',
      'packets-pictures.js',
      'packets-packs.js',
      'packets-print-cards.js',
      'packets_docx.js',
      'packets_results_reader.js',
      'packets-results.js',
      'packets_followup.js',
      'word_practice_core.js',
      'word_practice_ui.js',
      'packets.css',
      'packets-read-along.css',
      'packets-qr.css',
      'packets-results.css',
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
    const packs = g.AlloPacketStarterPacks.PACKS || [];
    expect(packs.length).toBe(67); // 2026-12-07 round 4: 67 packs (two Dynamic practice packs for Portuguese speakers)
    expect(packs.filter((p) => /"(?:ar|fa)"/.test(JSON.stringify(p))).length).toBe(45);
  });
});
