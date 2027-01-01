// Wave 159 (2026-12-06): Compiler Check Hygiene & Edge Cases, RAN Trend Direction & Maze Practice Harvesting,
// Division-by-Zero Guard, Literacy CBM Reset/Miscue Sync, Handoff Deadlock & Multi-Tab ZIP Guard,
// Open Check-Integrity Scan, Mixed Math Check Reopen, Standalone Site _redirects,
// AAC SVG XSS Hardening & Two-Switch Row Escape, Choice/Vocab Check Read-Aloud & Audio Suppression,
// Post-Trim Glossary Prototype-Pollution Guards, SEL Quick Board Reopen, Mixed Playlist Check Guards,
// Maker .catch()/Blob Cleanup, DOCX ECMA-376 bidiVisual & Check Hygiene, Present Curtain Reveal Sync,
// Print Cards 8s ensureDocx & Syllable Check Guard, Results Tab/Filter/MTSS, Sound Check/CAT Timing & Reset,
// Voice Error Recovery, Starter Packs Check/pagehide, & Disabled Primary Button Contrast.
import { describe, it, expect, afterAll } from 'vitest';
import { PACKETS_SITE_PLAN } from './fixtures/packets_site_pages.js';
import { existsSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import path from 'node:path';
import zlib from 'node:zlib';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';
import { presentCopies } from './helpers/build_mirrors.js';
import { indexOfOrThrow } from './helpers/anchored_slice.js';

const require = createRequire(import.meta.url);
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

describe('Wave 159 — Workstream A: Compiler, Scoring, Follow-Up, Handoff, Open, Reopen & Site _redirects', () => {
  it('A1: Compiler strips timeline dates & concept_sort descriptions in Check mode, handles MC || answers, deduplicates quiz IDs, guards blank timeline years, and preserves Cloze Check prompt/wordBank on reopen', () => {
    const g = loadGlobals([
      'word_sounds_take_home_loader.js', 'packets_verify_core.js',
      'packet_sort_write_adapters.js', 'packet_choice_builder.js',
      'packets_main_app_compiler.js',
    ]);
    const comp = g.AlloPacketCompiler;

    // 1. Timeline Check mode strips chronological date prefixes & handles blank year without coercing to 0
    const tlArtifact = {
      kind: 'timeline',
      title: 'US Founding Events',
      events: [
        { start_date: { year: 1776 }, text: { headline: 'Declaration', text: 'Colonies declare independence.' } },
        { start_date: { year: 1787 }, text: { headline: 'Constitution', text: 'Delegates draft the Constitution.' } },
        { start_date: { year: '' }, date: '1791', text: { headline: 'Bill of Rights', text: 'First ten amendments ratified.' } },
      ],
    };
    const tlCheck = comp.compileActivityPacket({ artifact: tlArtifact, mode: 'check', loader: g.AlloWordSoundsTakeHome });
    const tlSteps = tlCheck.lesson.blocks[0].items[0].steps;
    expect(tlSteps.some((s) => /1776|1787|1791/.test(s.text))).toBe(false);
    expect(tlSteps.some((s) => /^0\b/.test(s.text))).toBe(false);
    const tlPrac = comp.compileActivityPacket({ artifact: tlArtifact, mode: 'practice', loader: g.AlloWordSoundsTakeHome });
    expect(tlPrac.lesson.blocks[0].items[0].steps.some((s) => s.text.includes('1791:'))).toBe(true);
    expect(tlPrac.lesson.blocks[0].items[0].steps.some((s) => /^0\b/.test(s.text))).toBe(false);

    // 2. Concept Sort Check mode clears categories[].description and cards[].detail
    const csCheck = comp.compileActivityPacket({
      artifact: {
        kind: 'concept_sort',
        title: 'States of Matter',
        categories: [
          { id: 's', label: 'Solid', hint: 'Holds its own shape' },
          { id: 'l', label: 'Liquid', description: 'Flows to fit container' },
        ],
        cards: [
          { text: 'Ice cube', category: 's', detail: 'Frozen water' },
          { text: 'Juice', category: 'l', detail: 'Pours from a pitcher' },
        ],
      },
      mode: 'check',
      loader: g.AlloWordSoundsTakeHome,
    });
    expect(csCheck.lesson.blocks[0].items[0].categories.every((c) => c.description === '')).toBe(true);
    expect(csCheck.lesson.blocks[0].items[0].cards.every((c) => !c.detail)).toBe(true);

    // 3. Quiz duplicate IDs deduplicate cleanly in Check mode & MC option containing '||' scores exact match
    const qzCheck = comp.compileActivityPacket({
      artifact: {
        kind: 'quiz',
        title: 'Logic Operators',
        questions: [
          { id: 'q1', question: 'Which operator means OR in JS?', options: ['&&', '||', '=='], answer: '||' },
          { id: 'q1', question: 'Which expression uses logical OR?', options: ['a || b', 'a && b'], answer: 'a || b' },
        ],
      },
      mode: 'check',
      loader: g.AlloWordSoundsTakeHome,
    });
    expect(qzCheck.lesson.blocks[0].items.map((it) => it.id)).toEqual(['q1', 'q1-2']);
    expect(comp.ADAPTERS.compiled_quiz.score({ questionKind: 'mc' }, '||', '||').correct).toBe(true);
    expect(comp.ADAPTERS.compiled_quiz.score({ questionKind: 'mc' }, 'a || b', 'a || b').correct).toBe(true);
    expect(comp.ADAPTERS.compiled_quiz.score({ questionKind: 'mc' }, 'a || b', 'a').correct).toBe(false);

    // 4. Cloze Check reopen preserves prompt and wordBank
    const clCheck = comp.compileActivityPacket({
      artifact: {
        kind: 'cloze',
        title: 'Water Cycle Cloze',
        prompt: 'Choose the best science term for each blank.',
        passage: 'Warm water [[evaporates]] and later [[condenses]] into clouds.',
        wordBank: ['evaporates', 'condenses', 'freezes'],
      },
      mode: 'check',
      loader: g.AlloWordSoundsTakeHome,
    });
    const clReopen = comp.readCompiledPacket(clCheck.html, g.AlloPacketVerify);
    expect(clReopen.ok).toBe(true);
    expect(clReopen.artifact.prompt).toBe('Choose the best science term for each blank.');
    expect(clReopen.artifact.wordBank).toEqual(['condenses', 'evaporates', 'freezes']);
  });

  it('A2: Follow-up inverts RAN trendDirection (lower is better), harvests missed Maze Practice words, and labels CBM-Maze Check accurately', () => {
    const g = loadGlobals(['packets_results_reader.js', 'packets_followup.js']);
    const fu = g.AlloPacketFollowup;

    // 1. Faster RAN (65s -> 38s) is 'improving'; slower RAN (38s -> 65s) is 'declining'
    const mkRanModel = (label, v1, v2) => {
      const s1 = { sessionId: label + '-1', learner: label, mode: 'probe', measure: 'cbm_ran_sec', measureName: 'RAN (seconds)', unit: 'seconds', unitName: 'seconds', form: 'A', date: '2026-09-10', value: v1, items: [], summary: { given: 50, attempted: 50, done: 50, correct: 48, firstTry: 48, accuracyPct: 96, firstTryPct: 96 }, flags: [] };
      const s2 = { sessionId: label + '-2', learner: label, mode: 'probe', measure: 'cbm_ran_sec', measureName: 'RAN (seconds)', unit: 'seconds', unitName: 'seconds', form: 'A', date: '2026-11-10', value: v2, items: [], summary: { given: 50, attempted: 50, done: 50, correct: 49, firstTry: 49, accuracyPct: 98, firstTryPct: 98 }, flags: [] };
      const model = g.AlloPacketResults.addUp([s1, s2]);
      return { learner: model.learners[0], model };
    };
    const fastData = mkRanModel('BlueFox', 65, 38);
    const faster = fu.buildStudentProgressSummary(fastData.learner, fastData.model, { reader: g.AlloPacketResults });
    expect(faster.trends[0].direction).toBe('improving');
    expect(faster.trends[0].delta).toBe(-27);

    const slowData = mkRanModel('RedOwl', 38, 65);
    const slower = fu.buildStudentProgressSummary(slowData.learner, slowData.model, { reader: g.AlloPacketResults });
    expect(slower.trends[0].direction).toBe('declining');

    // 2. Maze Practice session still harvests missed maze_reading / decoding words without advancing Check form
    const analyzed = fu.analyzeFollowup({
      scope: 'learner',
      learner: {
        label: 'MintJay',
        sessions: [{
          mode: 'practice',
          measure: 'cbm_maze',
          form: 'A',
          date: '2026-11-12',
          items: [
            { activity: 'maze_reading', word: 'evaporate', target: 'evaporate', attempted: true, correct: false, firstTry: false },
            { activity: 'decoding', word: 'ship', target: 'ship', attempted: true, correct: false, firstTry: false },
          ],
        }],
      },
    });
    expect(analyzed.list.length).toBeGreaterThan(0);
    expect(read('packets_followup.js')).toContain("('Make CBM-Maze ' + (draftCopy.mode === 'probe' ? 'Check' : 'Practice') + ' (Form '");
  });

  it('A3: packet_check_builder rejects 0 / __ = N division-by-zero; Literacy CBM resets inputs on change & syncs downward miscues; Handoff slices views & prevents double-send; Open scans Check payloads; Reopen restores mixed Math missing-number; Site build emits _redirects', () => {
    const g = loadGlobals(['word_sounds_take_home_loader.js', 'packets_verify_core.js', 'packet_check_builder.js', 'packets_reopen.js', 'packets_handoff.js']);

    // 1. 0 / __ = 5 must be rejected (division by zero)
    expect(() => g.AlloPacketChecks.lessonFromMathProblems({
      problems: [{ display: '0 / __ = 5' }],
      title: 'Bad Div',
    })).toThrow(/cannot be solved|blank/i);
    expect(() => g.AlloPacketChecks.lessonFromMathProblems({
      problems: g.AlloPacketChecks.parseProblems('0 / __ = 5'),
      title: 'Bad Div 2',
    })).toThrow(/cannot be solved|blank/i);
    const goodDiv = g.AlloPacketChecks.parseProblems('15 / __ = 5');
    expect(goodDiv[0].answer).toBe(3);

    // 2. Mixed custom Math Check (4 + 5 and 4 + __ = 10) reopens both lines without dropping missing-number equation
    const mixedLesson = g.AlloPacketChecks.lessonFromMathProblems({
      title: 'Mixed Custom Check',
      problems: g.AlloPacketChecks.parseProblems('4 + 5\n4 + __ = 10'),
      timeLimitS: 120,
    });
    const mixedBuilt = g.AlloPacketChecks.buildCheckPacket({
      loader: g.AlloWordSoundsTakeHome,
      lesson: mixedLesson,
    });
    const reopened = g.AlloPacketReopen.readCheck(mixedBuilt.html, {
      verify: g.AlloPacketVerify,
      measures: g.AlloPacketChecks.MEASURES,
    });
    expect(reopened.ok).toBe(true);
    expect(reopened.check.problems).toContain('4 + 5');
    expect(reopened.check.problems).toContain('4 + __ = 10');

    // 3. packets_handoff.js slices TypedArray subarrays accurately and guards multi-tab pong double-send + script reload
    const handoffSrc = read('packets_handoff.js');
    expect(handoffSrc).toContain("s.setAttribute('data-qr-crypto-dynamic', '1')");
    expect(handoffSrc).toContain('if (sent) return;\n          sent = true;');
    expect(handoffSrc).toContain('v.buffer.slice(off, off + len)');

    // 4. packets-open.js inspects Check blocks for leaked hints/workedExamples rather than skipping with if (!check)
    const openSrc = read('packets-open.js');
    expect(openSrc).toContain('var showInteg = !!(about.check && !about.workedExampleCount && !about.hintCount);');
    expect(openSrc).toContain('var checkIntegrityClean = Boolean(check && !workedExampleCount && !hintCount && !bilingualGlossaryCount);');

    // 5. Literacy CBM resets inputs on selector changes and tracks lastSyncedMiscueSum
    const litSrc = read('packets-literacy-cbm.js');
    expect(litSrc).toContain('if (mSum > curErr || curErr === lastSyncedMiscueSum) errEl.value = String(mSum);');
    expect(litSrc).toContain("addEventListener('change', function () { syncLitCbmControls(false, true); })");

    // 6. Standalone site builder emits _redirects with all 4 Packets vanity routes
    const site = require('../dev-tools/build_packets_site.cjs');
    const redir = site.redirectsText(['packets-sound-check.html', 'packets-cat.html', 'packets-sound-skills-guide.html', 'packets-literacy-cbm.html']);
    expect(redir).toContain('/sound-check /packets-sound-check.html 302');
    expect(redir).toContain('/word-reading-cat /packets-cat.html 302');
    expect(redir).toContain('/sound-skills-guide /packets-sound-skills-guide.html 302');
    expect(redir).toContain('/literacy-cbm /packets-literacy-cbm.html 302');
  });
});

describe('Wave 159 — Workstream B: Builders Security, Check Read-Aloud, AAC Switch Scan, SEL Reopen & Maker Promises', () => {
  it('B1: AAC validateMediaDataUri rejects namespace scripts, quote-adjacent handlers, DOCTYPE/PIs; withManifest blocks __proto__; two-switch exits cell scan cleanly', () => {
    const g = loadGlobals(['word_sounds_take_home_loader.js', 'packet_aac_builder.js']);
    const aac = g.AlloPacketAac;

    const svgUri = (xml) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml);
    expect(aac.validateMediaDataUri(svgUri('<svg xmlns="http://www.w3.org/2000/svg"><circle cx="10" cy="10" r="8"/></svg>'), 'image')).toBeTruthy();
    expect(aac.validateMediaDataUri(svgUri('<svg xmlns:h="http://www.w3.org/1999/xhtml"><h:script>alert(1)</h:script></svg>'), 'image')).toBe('');
    expect(aac.validateMediaDataUri(svgUri('<svg id="a"onload="alert(1)"></svg>'), 'image')).toBe('');
    expect(aac.validateMediaDataUri(svgUri('<!DOCTYPE svg><svg></svg>'), 'image')).toBe('');
    expect(aac.validateMediaDataUri(svgUri('<?xml-stylesheet type="text/xsl" href="x.xsl"?><svg></svg>'), 'image')).toBe('');

    const aacSrc = read('packet_aac_builder.js');
    expect(aacSrc).toContain("if (k === '__proto__' || k === 'constructor' || k === 'prototype') return;");
    expect(aacSrc).toContain('if (scan.colPasses >= 2) {');
    expect(aacSrc).not.toContain("if (scan.mode === 'auto' && scan.colPasses >= 2)");
    // Scan-control check split so Next advances in two-switch mode (fec534c0da).
    expect(aacSrc).toContain("var isScanNext = !!(tgt && (tgt === scanNextBtn || (tgt.closest && tgt.closest('[data-aac-scan-next]'))));");
    expect(aacSrc).toContain("var isScanCtrl = !!(isScanNext || (tgt && (tgt === scanSelectBtn || (tgt.closest && tgt.closest('[data-aac-scan-select]')))));");

    const aacMakerSrc = read('packets-aac.js');
    expect(aacMakerSrc).toContain('var targetTile = currentTile();');
    expect(aacMakerSrc).toContain('reader.onerror = reader.onabort = function ()');
  });

  it('B2: Choice & Vocab Check mode require explicit allowReadAloudInCheck opt-in, Vocab strips audio/metadata when disabled, and glossary readers block whitespace-padded __proto__', () => {
    const g = loadGlobals([
      'word_sounds_take_home_loader.js', 'packets_verify_core.js',
      'packet_sort_write_adapters.js', 'packet_choice_builder.js',
      'packet_vocab_builder.js', 'packet_read_along_builder.js', 'packet_sel_builder.js',
    ]);

    // 1. Choice Check mode defaults readAloud OFF unless explicitly opted in
    const tpl = g.AlloPacketChoice.templateById('sci_states_matter_sort');
    const cDef = g.AlloPacketChoice.buildChoicePacket({
      loader: g.AlloWordSoundsTakeHome, adapters: g.AlloPacketSortWriteAdapters,
      activity: 'concept_sort', title: tpl.title, item: tpl.item, mode: 'probe',
    });
    expect(cDef.html).not.toMatch(/\bspeechSynthesis\b/);
    expect(cDef.lesson.check && cDef.lesson.check.readAloudAccommodation).toBeFalsy();

    // 2. Vocab Check mode defaults read OFF and strips audio/metadata when allowReadAloudInCheck: false
    const rows = [
      { key: 'orbit', word: 'orbit', senseId: 's1', def: 'The curved path around a star or planet', wrong: [{ word: 'crater', def: 'A bowl-shaped hole' }, { word: 'comet', def: 'An icy body in space' }, { word: 'eclipse', def: 'One body blocking another' }] },
      { key: 'crater', word: 'crater', senseId: 's2', def: 'A bowl-shaped hole', wrong: [{ word: 'orbit', def: 'The curved path around a star or planet' }, { word: 'comet', def: 'An icy body in space' }, { word: 'eclipse', def: 'One body blocking another' }] },
      { key: 'comet', word: 'comet', senseId: 's3', def: 'An icy body in space', wrong: [{ word: 'orbit', def: 'The curved path around a star or planet' }, { word: 'crater', def: 'A bowl-shaped hole' }, { word: 'eclipse', def: 'One body blocking another' }] },
      { key: 'eclipse', word: 'eclipse', senseId: 's4', def: 'One body blocking another', wrong: [{ word: 'orbit', def: 'The curved path around a star or planet' }, { word: 'crater', def: 'A bowl-shaped hole' }, { word: 'comet', def: 'An icy body in space' }] },
    ];
    const tinyWav = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=';
    const vDef = g.AlloPacketVocab.lessonFromVocab({ loader: g.AlloWordSoundsTakeHome, rows, types: ['meaning'], mode: 'check' });
    expect(vDef.blocks[0].items.every((it) => it.read === false)).toBe(true);

    const vOnLesson = g.AlloPacketVocab.lessonFromVocab({
      loader: g.AlloWordSoundsTakeHome, rows, types: ['meaning'], mode: 'check',
      allowReadAloudInCheck: true, clips: { orbit: tinyWav },
    });
    const vForcedOff = g.AlloPacketVocab.buildVocabPacket({
      loader: g.AlloWordSoundsTakeHome, lesson: vOnLesson, rows, allowReadAloudInCheck: false,
    });
    expect(vForcedOff.manifest.vocab.readAloud).toBe(false);
    expect(vForcedOff.manifest.vocab.recordings).toBeUndefined();
    const partsOff = g.AlloPacketVerify.readParts(vForcedOff.html);
    expect(Object.keys(partsOff.lesson.audio || {}).length).toBe(0);

    // 3. Post-trim __proto__ glossary keys cannot pollute output object in Vocab, Read-Along, or SEL
    const poisonedVocab = g.AlloPacketVocab.readBack({
      manifest: { title: 'Test', vocab: { mode: 'practice', types: ['meaning'] } },
      lesson: { bilingualGlossary: { ' __proto__ ': { es: 'polluted' }, orbit: { es: 'órbita' } } },
    });
    expect(poisonedVocab.bilingualGlossary.es).toBeUndefined();
    expect(poisonedVocab.bilingualGlossary.orbit).toEqual({ es: 'órbita' });

    const selLesson = g.AlloPacketSel.lessonFromSel({
      starterId: 'sel_qb_body_check',
      bilingualGlossary: { ' __proto__ ': { es: 'polluted' }, calm: { es: 'calma' } },
    });
    expect(selLesson.bilingualGlossary.es).toBeUndefined();
    expect(selLesson.bilingualGlossary.calm).toEqual({ es: 'calma' });
    expect(selLesson.quickBoardId).toBe('sel_qb_body_check');

    // 4. SEL Quick Board persists quickBoardId through buildSelPacket -> readSelPacket
    const selBuilt = g.AlloPacketSel.buildSelPacket({ starterId: 'sel_qb_body_check', loader: g.AlloWordSoundsTakeHome });
    const selBack = g.AlloPacketSel.readSelPacket(selBuilt.html, g.AlloPacketVerify);
    expect(selBack.ok).toBe(true);
    expect(selBack.quickBoardId).toBe('sel_qb_body_check');
  });

  it('B3: Mixed Practice+Check playlists suppress global glossary/workedExamples; makers use .catch(), pagehide preview cleanup, and SVG-safe worksheet images', () => {
    const plSrc = read('packets-playlist.js');
    expect(plSrc).toContain('var anyCheck = stages.some(');
    expect(plSrc).toContain('var plGlossObj = anyCheck ? {} : parseGlossaryText(state && state.glossaryText);');
    expect(plSrc).toContain('bilingualGlossary: anyCheckBuild ? undefined : parseGlossaryText(state.glossaryText)');

    for (const f of ['packets-sel.js', 'packets-playlist.js', 'packets-choice.js', 'packets-stem-lab.js', 'packets-manipulatives.js', 'packets-life-skills.js', 'packets-maze.js']) {
      expect(read(f), f).toContain("window.addEventListener('pagehide', resetPreview);");
    }
    expect(read('packets-choice.js')).toMatch(/function downloadChoiceDocx[\s\S]{0,1800}\.catch\(function/);
    // 2026-12-14: three bundle functions outgrew the 3,600-character window when the teacher script joined the
    // Practice bundle (fa4ff5a8f9: the chain's catch moved from about 3,600 to 4,932 / 4,209 / 4,239 characters in).
    // For those three the chain's own catch is now looked for inside the function itself, up to the next one.
    const ownBundleFn = (file, name) => {
      const src = read(file);
      const at = src.indexOf('function ' + name + '(');
      expect(at, name).toBeGreaterThan(-1);
      const fn = src.slice(at, indexOfOrThrow(src, '\n  function ', { from: at + 1 }));
      expect(fn.length, name).toBeLessThan(8000);
      return fn;
    };
    expect(ownBundleFn('packets-choice.js', 'downloadChoiceClassroomBundle')).toMatch(/\}\)\.catch\(function \(\) \{\s*return finishBundle\(null, ''\);\s*\}\)/);
    expect(read('packets-stem-lab.js')).toMatch(/function downloadStemDocx[\s\S]{0,1800}\.catch\(function/);
    expect(read('packets-stem-lab.js')).toMatch(/function downloadStemClassroomBundle[\s\S]{0,6000}\.catch\(function/);
    expect(read('packets-stem-lab.js')).toMatch(/function downloadStemCerDocx[\s\S]{0,2200}\.catch\(function/);
    expect(read('packets-manipulatives.js')).toMatch(/function downloadManipDocx[\s\S]{0,1800}\.catch\(function/);
    expect(ownBundleFn('packets-manipulatives.js', 'downloadManipClassroomBundle')).toMatch(/\}\)\.catch\(function \(\) \{\s*return finishBundle\(null\);\s*\}\)/);
    expect(read('packets-life-skills.js')).toMatch(/function downloadLifeSkillsDocx[\s\S]{0,1800}\.catch\(function/);
    expect(ownBundleFn('packets-life-skills.js', 'downloadLifeSkillsClassroomBundle')).toMatch(/\}\)\.catch\(function \(\) \{\s*return finishBundle\(null\);\s*\}\)/);
    expect(read('packets-vocab.js')).toContain('if (tempUrl) window.setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 60000);');
    expect(read('packets-read-along.js')).toContain("if (/^data:image\\/svg\\+xml/i.test(s)) return normalizeDraftImageUri(s);");
    expect((read('packets-read-along.js').match(/function isReadAlongCheckMode\(/g) || []).length).toBe(1);
  });
});

describe('Wave 159 — Workstream C: DOCX OOXML & Check Hygiene, Curtain, Print Cards, Results, Sound Check/CAT, Voice, Packs & CSS', () => {
  it('C1: DOCX places <w:bidiVisual/> before <w:tblW>, prevents empty CER rows, enforces Check mode across Choice/SR/Frayer/AAC/Cornell, and emits RTL table/card bidiVisual in General Handout', () => {
    const g = loadGlobals(['packets_zip.js', 'packets_docx.js']);
    const docx = g.AlloPacketDocx;
    const zip = g.AlloPacketZip;

    // 1. ECMA-376 <w:bidiVisual/> precedes <w:tblW> + General Handout RTL table/cards
    const rtlHandout = docx.buildGeneralHandoutDocx({
      title: 'Arabic Handout',
      sections: [
        { heading: 'جدول', type: 'table', rtl: true, columns: ['الكلمة', 'المعنى'], rows: [['ماء', 'سائل']] },
        { heading: 'بطاقات', type: 'cards', rtl: true, items: [{ title: 'شمس', text: 'نجم' }] },
      ],
    }, { zip });
    const rtlXml = listZipEntries(rtlHandout.bytes)['word/document.xml'].toString('utf8');
    expect(rtlXml).toContain('<w:tblPr><w:bidiVisual/><w:tblW');
    expect(rtlXml).not.toMatch(/<w:tblW[^>]*\/>[^<]*<w:bidiVisual\/>/);

    // 2. CER Lab Report falls back cleanly when dataColumns contains only whitespace
    const cerRes = docx.buildCerLabReportDocx({
      title: 'Circuit CER',
      activity: 'stem_circuit',
      dataColumns: ['   ', ''],
    }, { zip });
    const cerXml = listZipEntries(cerRes.bytes)['word/document.xml'].toString('utf8');
    expect(cerXml).toContain('Switches Closed');
    expect(cerXml).not.toMatch(/<w:tr><w:trPr>[^]*?<\/w:trPr><\/w:tr>/);

    // 3. Choice Check DOCX strips Cloze word bank & Tiered Writing frames/wordBank/rubric
    const chCheck = docx.buildChoiceWorksheetDocx({
      title: 'Choice Check',
      activity: 'choice_board',
      mode: 'probe',
      pathways: [
        { title: 'Cloze Path', kind: 'cloze_short', data: { wordBank: ['secretBank'], questions: [{ text: 'Water ___ fast.', answer: 'evaporates' }] } },
        { title: 'Write Path', kind: 'tiered_writing', data: { prompt: 'Explain the cycle.', frames: ['First, ___ happens.'], wordBank: ['cycleWord'], rubric: ['Check punctuation'] } },
      ],
    }, { zip, mode: 'probe', answerKeyOn: false });
    const chXml = listZipEntries(chCheck.bytes)['word/document.xml'].toString('utf8');
    expect(chXml).not.toContain('secretBank');
    expect(chXml).not.toContain('First, ___ happens.');
    expect(chXml).not.toContain('cycleWord');
    expect(chXml).not.toContain('Self-Check Rubric');

    // 4. Symbol Runner Check DOCX suppresses answer-bearing Flashcards & CCC
    const srCheck = docx.buildSymbolRunnerDocx({
      title: 'Math Facts Check',
      mode: 'probe',
      variant: 'all',
      items: [{ display: '6 + 4', answer: '10', promptRule: 'Add to ten' }],
    }, { zip, mode: 'probe', answerKeyOn: false });
    const srXml = listZipEntries(srCheck.bytes)['word/document.xml'].toString('utf8');
    expect(srXml).not.toContain('Cut-and-Fold Flashcards');
    expect(srXml).not.toContain('Cover, Copy, Compare');
    expect(srXml).not.toContain('Add to ten');

    // 5. Frayer, AAC, and Cornell Check DOCX suppress prefilled definitions/examples/translations/frames
    const frCheck = docx.buildVocabFrayerDocx({
      title: 'Frayer Check',
      mode: 'probe',
      words: [{ word: 'orbit', definition: 'Curved path', characteristics: 'Circular', example: 'Earth around Sun', nonExamples: 'Straight line' }],
    }, { zip, mode: 'probe' });
    const frXml = listZipEntries(frCheck.bytes)['word/document.xml'].toString('utf8');
    expect(frXml).toContain('orbit');
    expect(frXml).not.toContain('Curved path');
    expect(frXml).not.toContain('Earth around Sun');

    const aacCheck = docx.buildAacBoardDocx({
      title: 'AAC Check',
      mode: 'probe',
      cells: [{ label: 'more', translation: 'más' }],
      modelExamples: [{ label: 'Tip', text: 'Point to more.' }],
    }, { zip, mode: 'probe' });
    const aacXml = listZipEntries(aacCheck.bytes)['word/document.xml'].toString('utf8');
    expect(aacXml).not.toContain('más');
    expect(aacXml).not.toContain('Point to more.');

    const cnCheck = docx.buildCornellNotesDocx({
      title: 'Cornell Check',
      mode: 'probe',
      vocabWords: [{ word: 'habitat', meaning: 'Natural home of a species' }],
      prompts: ['The main idea is...'],
    }, { zip, mode: 'probe' });
    const cnXml = listZipEntries(cnCheck.bytes)['word/document.xml'].toString('utf8');
    expect(cnXml).toContain('habitat');
    expect(cnXml).not.toContain('Natural home of a species');
    expect(cnXml).not.toContain('Academic Sentence Frames');
  });

  it('C2: Present Export curtain lifts on native Reveal / R / MC choice; Print Cards uses 8s ensureDocx & gates Check syllables; Results/Sound Check/CAT/Voice/Packs/CSS fixes verified', () => {
    const peSrc = read('packets-present-export.js');
    expect(peSrc).toContain('if(b===fR()||(b.closest&&b.closest(".awp-choices"))){hd=false;ap();}');
    expect(peSrc).toContain('if((k==="r"||k==="R")&&hd){hd=false;ap();return;}');
    expect(peSrc).toContain("definition: isCheck ? '' : String(it.definition || it.meaning || '').trim()");

    const pcSrc = read('packets-print-cards.js');
    expect(pcSrc).toContain("var timeoutMs = (opts && typeof opts.timeoutMs === 'number' && opts.timeoutMs > 0) ? opts.timeoutMs : 8000;");
    expect(pcSrc).toContain('if (wcIsCheck || !options.syllables) return word;');

    const resSrc = read('packets-results.js');
    expect(resSrc).toContain('function syncGroupTab(tabId)');
    expect(resSrc).toContain("if ($('code-name-dup-note')) $('code-name-dup-note').remove();");
    expect(resSrc).not.toContain('if (!filtStudents.length) return { payload: basePayload, isFilteredGroup: false };');

    const scSrc = read('packets-sound-check.js');
    expect(scSrc).toContain('function recordedAdultMs()');
    expect(scSrc).toContain('ms: recordedAdultMs()');
    expect(read('packets-cat.js')).toContain("if ($('cat-done-said')) $('cat-done-said').textContent = '';");

    // The queued call must use the current word and the same cancellation signal.
    expect(read('packets-voice.js')).toMatch(/var (\w+) = list\[idx\];[\s\S]{0,240}?return Promise\.resolve\(\)\.then\(function \(\) \{ return makeOne\(\1, stop\.signal\); \}\)/);
    expect(read('packets_voice_meanings.js')).toContain("doc.dispatchEvent(new (win.Event || Event)('alloflow-meanings-state'))");

    const packsSrc = read('packets-packs.js');
    expect(packsSrc).toContain("window.addEventListener('pagehide', clearPreview);");
    expect(packsSrc).toContain('if (!isCheckPack && Array.isArray(item.wordBank) && item.wordBank.length)');

    const css = read('packets.css');
    expect(css).toContain('.btn:where(:not(:disabled)):hover { border-color: var(--ink); color: var(--ink); }');
    expect(css).not.toContain('.btn:not(:disabled):hover { border-color: var(--ink); color: var(--ink); }');
    expect(css).toContain('.btn-primary:not(:disabled):hover { background: var(--accent-dark); border-color: var(--accent-dark); color: var(--on-accent); }');
    expect(css).toContain('.btn-primary:disabled:hover { background: var(--accent); border-color: var(--accent); color: var(--on-accent); }');
  });

  it('C3: verifies 34 Wave 159 deliverables across all desktop copies, the site plan and 67 starter packs including 45 Arabic or Persian packs', () => {
    const deliverables = [
      'packets_main_app_compiler.js', 'packets_followup.js', 'packet_check_builder.js',
      'packets-literacy-cbm.js', 'packets_handoff.js', 'packets-open.js', 'packets_reopen.js',
      'packet_aac_builder.js', 'packets-aac.js', 'packet_choice_builder.js', 'packet_vocab_builder.js',
      'packet_read_along_builder.js', 'packet_sel_builder.js', 'packets-sel.js', 'packets-playlist.js',
      'packets-choice.js', 'packets-stem-lab.js', 'packets-manipulatives.js', 'packets-life-skills.js',
      'packets-maze.js', 'packets-vocab.js', 'packets-read-along.js', 'packets-math-practice.js',
      'packets-symbol-runner.js',
      'packets_docx.js', 'packets-present-export.js', 'packets-print-cards.js', 'packets-results.js',
      'packets-sound-check.js', 'packets-cat.js', 'packets-voice.js', 'packets_voice_meanings.js',
      'packets-packs.js', 'packets.css',
    ];
    const roots = presentCopies(['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build']);
    expect(deliverables.length).toBe(34);
    for (const file of deliverables) {
      const h = sha256(file);
      for (const r of roots) {
        const dest = path.join(r, file);
        expect(existsSync(path.join(ROOT, dest)), dest).toBe(true);
        expect(sha256(dest), dest).toBe(h);
      }
    }
    const planOut = execFileSync(process.execPath, ['dev-tools/build_packets_site.cjs', '--plan'], { encoding: 'utf8' });
    expect(planOut).toContain(PACKETS_SITE_PLAN);

    const spG = loadGlobals(['packets_starter_packs.js']);
    const packs = spG.AlloPacketStarterPacks.PACKS;
    expect(packs.length).toBe(67); // 2026-12-07 round 4: 67 packs (two Dynamic practice packs for Portuguese speakers)
    expect(packs.filter((p) => /"(?:ar|fa)"/.test(JSON.stringify(p))).length).toBe(45);
  });
});
