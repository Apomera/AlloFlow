import { describe, it, expect, afterEach } from 'vitest';
import { PACKETS_SITE_PLAN } from './fixtures/packets_site_pages.js';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { JSDOM } from 'jsdom';
import { presentCopies } from './helpers/build_mirrors.js';
import { indexOfOrThrow } from './helpers/anchored_slice.js';

const ROOT = process.cwd();
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const sha256File = (abs) => crypto.createHash('sha256').update(fs.readFileSync(abs)).digest('hex');

const openedDoms = [];
afterEach(() => {
  while (openedDoms.length) {
    try { openedDoms.pop().window.close(); } catch (_) {}
  }
});

function loadCjs(rel) {
  const code = read(rel);
  const mod = { exports: {} };
  const abs = path.join(ROOT, rel);
  new Function('require', 'module', 'exports', '__filename', '__dirname', code)(createRequire(abs), mod, mod.exports, abs, path.dirname(abs));
  return mod.exports;
}

describe('Wave 167 — Workstream A: Direct Instruction Script, Print CSS, Maker & Reopen', () => {
  it('P0-1 / P0-2 / P0-4 / P1-2 / P1-5: hides diView across sibling openers, warns in Check mode, guards prototype words, and upgrades DI pedagogy', () => {
    const prevTeachLines = globalThis.AlloSoundTeachLines;
    globalThis.AlloSoundTeachLines = loadCjs('packets_sound_teach_lines_en.js');
    try {
    const cards = loadCjs('packets-print-cards.js');
    const dom = new JSDOM(
      '<!doctype html><html><body><main>'
      + '<button type="button" id="print-cards">Print word cards</button>'
      + '<button type="button" id="print-worksheet">Print activity worksheet</button>'
      + '<button type="button" id="print-di-script">Direct Instruction script</button>'
      + '</main></body></html>',
      { pretendToBeVisual: true }
    );
    openedDoms.push(dom);
    dom.window.scrollTo = () => {};
    const api = cards.create(dom.window.document, dom.window);

    const stateArg = () => ({
      words: ['ship', 'shop', 'fish', 'shell', 'chin', 'constructor', 'toString'],
      title: 'Digraph /sh/ Lesson',
      sound: 'sh',
      helpMode: 'dynamic',
      dynamicFormat: 'sandwich',
      activities: ['isolation', 'blending', 'letter_tracing', 'sentence_match'],
      own: (w) => (w === 'shib' ? { phonemes: ['sh', 'i', 'b'] } : null),
      lesson: {
        blocks: [
          {
            activity: 'isolation',
            items: [
              { word: 'ship', target: 'sh', position: 'first', phonemes: ['sh', 'i', 'p'] },
              { word: 'fish', target: 'sh', position: 'last', phonemes: ['f', 'i', 'sh'] },
            ],
          },
          {
            activity: 'blending',
            items: [
              { word: 'shop', phonemes: ['sh', 'o', 'p'] },
              { word: 'shell', phonemes: ['sh', 'e', 'l'] },
            ],
          },
          {
            activity: 'sentence_match',
            items: [{ word: 'ship', sentence: 'The red ship can go fast.' }],
          },
        ],
      },
    });

    // P0-1: Open DI view, then switch to Cards and Worksheet — DI view MUST hide every time (zero double-view bleed)
    api.wireDirectInstructionScript(dom.window.document.getElementById('print-di-script'), stateArg);
    api.wire(dom.window.document.getElementById('print-cards'), stateArg);
    api.wireWorksheet(dom.window.document.getElementById('print-worksheet'), stateArg);

    dom.window.document.getElementById('print-di-script').click();
    const diView = dom.window.document.getElementById('print-di-script-view');
    expect(diView).toBeTruthy();
    expect(diView.hidden).toBe(false);
    // P1-2: uses <h1> and .pc-bar/.pc-said (consistent with sibling views)
    expect(diView.querySelector('h1')).toBeTruthy();
    expect(diView.querySelector('.pc-bar')).toBeTruthy();
    expect(diView.querySelector('.pc-said')).toBeTruthy();

    dom.window.document.getElementById('print-cards').click();
    expect(diView.hidden).toBe(true);

    dom.window.document.getElementById('print-di-script').click();
    expect(diView.hidden).toBe(false);

    dom.window.document.getElementById('print-worksheet').click();
    expect(diView.hidden).toBe(true);

    // P0-4 + P1-5 + DI upgrades: prototype words safe, target sound priority, contrast pair, activity-specific lines, tally & tags
    const model = cards.buildDirectInstructionScriptModel(stateArg());
    // 2026-12-07 (Packets DI flow): each activity carries its own My turn / Together / Your turn lines, so the two
    // list-wide 'model' and 'lead' sections are gone.
    expect(model.sections.map((s) => s.id)).toEqual([
      'warmup', 'test_isolation', 'test_blending', 'test_letter_tracing', 'test_sentence_match', 'correction', 'close',
    ]);
    expect(model.isCheckMode).toBe(false);
    // 2026-12-07: the "3 in a row" goal is gone (the file does not measure it); the objective says what the file counts.
    expect(model.mastery).toBeUndefined();
    expect(model.objective).not.toMatch(/in a row/);
    expect(model.objective).toContain('right on the first try');
    // Warm-up prioritizes explicit target sound /sh/ and includes contrast pair /ch/
    const warmup = model.sections[0];
    expect(warmup.items[0].primary).toBe('/sh/');
    expect(warmup.items[0].secondary).toContain('contrast with /ch/');
    // The activity's rows carry My turn / Together tags (2026-12-07: named after the headings) and the clipboard tally
    const isoSec = model.sections.find((s) => s.id === 'test_isolation');
    expect(isoSec.showTally).toBe(true);
    expect(isoSec.items.some((it) => /\[(My turn|Together)\]/.test(it.secondary))).toBe(true);
    // Section 5 Sandwich bridge copy matches Sandwich mode accurately
    const corrSec = model.sections.find((s) => s.id === 'correction');
    expect(corrSec.notes.join(' ')).toMatch(/Try, teach, try again/i);

    const html = cards.buildDirectInstructionScriptHtml(model);
    expect(html).not.toMatch(/1\.\s*1\./); // P1-2: no duplicate step numbering
    expect(html).toContain('[&nbsp;+&nbsp;] [&nbsp;&minus;&nbsp;]'); // clipboard tally present
    expect(html).not.toContain('[B2]'); // 2026-12-07: the unexplained third box is gone; a one-line key explains the two
    expect(html).toContain('Mark one box for each word');
    expect(html).not.toContain('[object Object]');

    // P0-2: Check mode produces explicit warning in DI model and hides #print-di-script in packets-make.js
    const checkModel = cards.buildDirectInstructionScriptModel({
      words: ['ship', 'shop'],
      title: 'Check Packet',
      mode: 'probe',
      helpMode: 'check',
    });
    expect(checkModel.isCheckMode).toBe(true);
    expect(checkModel.caveats.join(' ')).toMatch(/Check mode/i);
    expect(cards.buildDirectInstructionScriptHtml(checkModel)).toMatch(/Check mode/i);

    // P1-5: empty-word guard renders graceful notice rather than blank sheet
    const emptyHtml = cards.buildDirectInstructionScriptHtml(cards.buildDirectInstructionScriptModel({ words: [], title: 'Empty' }));
    expect(emptyHtml).toMatch(/Add at least one word|No words/i);

    // P1-1: print CSS resets .pc-sheet.pc-ws-sheet.pc-di-sheet, avoids giant break-inside on .pc-di-sec, keeps forced-colors
    const css = read('packets-print-cards.css');
    const printBlock = css.slice(indexOfOrThrow(css, '@media print'));
    expect(printBlock).toContain('.pc-di-sheet');
    expect(css).toContain('@media (forced-colors: active)');
    expect(css).not.toMatch(/\.pc-di-sec\s*\{[^}]*break-inside:\s*avoid/);
    } finally {
      globalThis.AlloSoundTeachLines = prevTeachLines;
    }
  });

  it('P0-3 / P1-3 / P1-4 / P1-13: preserves Sandwich format and l1Bridge.lang on reopen, and wires #sound & #help hash in packets-make.js', () => {
    const reopen = loadCjs('packets_reopen.js');
    const makeEnv = (lessonObj) => ({
      verify: {
        readParts: () => ({
          ok: true,
          manifest: { packet: { id: 'ws-sandwich-1', version: 'A', mode: 'practice' }, title: 'Sandwich Test' },
          lesson: lessonObj,
        }),
      },
      wordSounds: ['isolation'],
      activities: ['isolation'],
    });

    // Sandwich format preserved when mode === 'dynamic' && format === 'sandwich', plus l1Bridge.lang!
    const sandwichRes = reopen.read('<html></html>', makeEnv({
      version: 'A',
      helpPlan: { mode: 'dynamic', format: 'sandwich', before: false, afterMiss: true, afterItem: true, ladder: 'full' },
      teach: { l1Bridge: { lang: 'es', sounds: { sh: { note: 'Shared' } } } },
      blocks: [{ activity: 'isolation', items: [{ word: 'ship', target: 'sh', phonemes: ['sh', 'i', 'p'] }] }],
    }));
    expect(sandwichRes.ok).toBe(true);
    expect(sandwichRes.helpPlan.format).toBe('sandwich');
    expect(sandwichRes.l1Bridge).toEqual({ lang: 'es' });

    // Graduated dynamic omits format key so existing exact toEqual expectations remain untouched!
    const gradRes = reopen.read('<html></html>', makeEnv({
      version: 'A',
      helpPlan: { mode: 'dynamic', before: false, afterMiss: true, afterItem: true, ladder: 'short' },
      blocks: [{ activity: 'isolation', items: [{ word: 'ship', target: 'sh', phonemes: ['sh', 'i', 'p'] }] }],
    }));
    expect(gradRes.ok).toBe(true);
    expect(gradRes.helpPlan).toEqual({ mode: 'dynamic', before: false, afterMiss: true, afterItem: true, ladder: 'short' });
    expect('format' in gradRes.helpPlan).toBe(false);

    // P1-4 / P1-3 / P1-13 / #sound&help hash wiring in packets-make.js & packets-make.html
    const makeJs = read('packets-make.js');
    const makePage = read('packets-make.html');
    expect(makePage).not.toContain('only shown when a home language is selected below');
    expect(makeJs).toContain('function hasTeachableActivity()');
    expect(makeJs).toContain('function applySoundHelpHash(');
    expect(makeJs).toContain("if ($('print-di-script')) $('print-di-script').hidden = mode === 'check';");
    expect(makeJs).toContain("if (state.dynamicFormat === 'sandwich') payload.dynamicFormat = 'sandwich';");
    expect(makeJs).toContain('teachSounds = null; teachSoundsLoading = null;');
    expect(makeJs).toContain('nonwordSounds = null; nonwordSoundsLoading = null;');
  });
});

describe('Wave 167 — Workstream B: Dynamic Runtime, Sealed QR, Results Reader, UI & Analytics', () => {
  it('P0-5: compacts and seals a full 16-item Dynamic session with teaching + transfers without too_long, preserving words/supports/helpMode/phase', () => {
    const qr = loadCjs('packets_qr_crypto.js');
    const kp = qr.generateKeyPair();

    const items = [];
    for (let i = 1; i <= 16; i++) {
      const isTeach = i === 3 || i === 9;
      const isTransfer = i === 4 || i === 5 || i === 6 || i === 10 || i === 11;
      items.push({
        n: i,
        itemId: 'isolation-' + i,
        activity: 'isolation',
        word: isTransfer ? ['shop', 'fish', 'shib', 'chin', 'chib'][i % 5] : 'word' + i,
        target: i <= 8 ? 'sh' : 'ch',
        responses: [i <= 8 ? 'sh' : 'ch'],
        correct: !isTeach,
        firstTry: !isTeach && i % 2 === 0,
        attempts: isTeach ? 1 : (i % 2 === 0 ? 1 : 2),
        done: true,
        practice: isTeach,
        timeMs: 3200,
        helpMode: 'dynamic',
        helpLevel: isTeach ? 4 : (i % 2 === 0 ? 0 : 1),
        stepsSeen: isTeach ? ['again', 'slower', 'cue', 'model'] : (i % 2 === 0 ? [] : ['again']),
        phase: 'intervention',
        part: isTeach ? 'teaching' : (isTransfer ? 'transfer' : 'pretest'),
        taughtSound: (isTeach || isTransfer) ? (i <= 8 ? 'sh' : 'ch') : '',
        pickedSound: isTeach ? 'ch' : '',
        supportsUsed: isTeach ? ['contrast_pair', 'mouth_tip', 'key_word', 'say_with_me', 'your_turn'] : [],
        transferType: isTransfer ? (i === 6 || i === 11 ? 'made-up' : 'near') : '',
        itemsAfterTeaching: isTransfer ? (i <= 6 ? i - 3 : i - 9) : null,
      });
    }
    const payload = {
      sessionId: 'dyn-qr-16-item',
      packet: { id: 'ws-sh-ch-dyn', version: 'A', mode: 'practice', helpMode: 'dynamic', phase: 'intervention' },
      lessonTitle: 'Digraph Dynamic Check',
      learner: 'Calm Owl',
      startedLocal: '2026-12-07T09:00:00-05:00',
      finishedLocal: '2026-12-07T09:06:00-05:00',
      durationMs: 360000,
      items,
      summary: { items: 16, done: 14, firstTry: 8, afterRetry: 6, missed: 0, practised: 2 },
    };

    const sealed = qr.sealResult(payload, kp.publicKey);
    expect(sealed.code.startsWith(qr.QR_PREFIX)).toBe(true);

    const opened = qr.unsealResult(sealed.code, kp.secretKey);
    expect(opened.ok).toBe(true);
    const outItems = opened.result.items;
    expect(outItems).toHaveLength(16);
    // Transfer words survive compaction even at higher levels
    const transfers = outItems.filter((it) => it.part === 'transfer');
    expect(transfers.length).toBe(5);
    expect(transfers.every((it) => typeof it.word === 'string' && it.word.length > 0)).toBe(true);
    // helpMode & phase re-hydrated from base onto items
    expect(outItems[0].helpMode).toBe('dynamic');
    expect(outItems[0].phase).toBe('intervention');
    // Short 2-char support codes and 1-char step codes expand cleanly back to full names
    const teachRow = outItems.find((it) => it.part === 'teaching');
    expect(teachRow.supportsUsed).toEqual(['contrast_pair', 'mouth_tip', 'key_word', 'say_with_me', 'your_turn']);
    expect(teachRow.stepsSeen).toEqual(['again', 'slower', 'cue', 'model']);
  });

  it('P0-6 / P0-7 / P1-8..12: splits lax short vowels onto short_vowel cue, sets allBoxes for segmentation, expands CONFUSIONS, and updates loader', () => {
    const hl = loadCjs('word_sounds_take_home/help_ladder.js');
    const lines = loadCjs('packets_sound_teach_lines_en.js');

    // P1-9: lax short vowel 'a' gets short_vowel cue (NOT contradictory stretch_sound), while long 'ee' keeps stretch_sound
    const shortVowelSup = hl.errorMatchedSupport('isolation', { word: 'cat', phonemes: ['c', 'a', 't'], position: 1, positionName: 'middle' }, 'a', '');
    expect(shortVowelSup.ids).toContain('short_vowel');
    expect(shortVowelSup.ids).not.toContain('stretch_sound');
    const longVowelSup = hl.errorMatchedSupport('isolation', { word: 'sheep', phonemes: ['sh', 'ee', 'p'], position: 1, positionName: 'middle' }, 'ee', '');
    expect(longVowelSup.ids).toContain('stretch_sound');

    // P1-9: segmentation sets allBoxes: true so every sound spot renders
    const segSup = hl.errorMatchedSupport('segmentation', { word: 'ship', phonemes: ['sh', 'i', 'p'] }, 'sh', '');
    expect(segSup.allBoxes).toBe(true);
    expect(segSup.boxCount).toBe(3);

    // P0-7: topMissedSounds preserves full item metadata for Sandwich teaching round
    const missed = hl.topMissedSounds([
      { correct: false, activity: 'isolation', itemId: 'iso-1', word: 'ship', missedTarget: { sound: 'sh', picked: 'ch', phonemes: ['sh', 'i', 'p'], positionName: 'first', itemId: 'iso-1' } },
      { correct: false, activity: 'isolation', itemId: 'iso-2', word: 'fish', missedTarget: { sound: 'sh', picked: 'ch', phonemes: ['f', 'i', 'sh'], positionName: 'last', itemId: 'iso-2' } },
    ], 2);
    expect(missed[0]).toMatchObject({
      sound: 'sh', picked: 'ch', word: 'ship', phonemes: ['sh', 'i', 'p'], positionName: 'first', itemId: 'iso-1', itemIndex: 0, activity: 'isolation',
    });

    // P1-10: CONFUSIONS includes oy/ow, h/f, y/w
    const hasPair = (a, b) => (Array.isArray(lines.CONFUSIONS[a]) && lines.CONFUSIONS[a].includes(b))
      || (Array.isArray(lines.CONFUSIONS[b]) && lines.CONFUSIONS[b].includes(a));
    expect(hasPair('oy', 'ow')).toBe(true);
    expect(hasPair('h', 'f')).toBe(true);
    expect(hasPair('y', 'w')).toBe(true);

    // P1-8 / P1-11 / P1-12 / deskside conferCard dynamic summary in compiled loader
    const loaderSrc = read('word_sounds_take_home_loader.js');
    expect(loaderSrc).toContain('/^(check|guided|practice|dynamic|custom)$/');
    expect(loaderSrc).toContain("'data-confer-dynamic': '1'");
    expect(loaderSrc).toContain('if (state.index >= items.length && repeatMissed && !isSandwichMode && !state.again)');
  });

  it('P0-8 / P0-9 / P1-7 / P1-15: isolates cross-session teaching, excludes teaching from tally done, counts unassisted Sandwich as 0 helps, and verifies Dynamic JSON integrity in student_analytics_module.js', async () => {
    const reader = loadCjs('packets_results_reader.js');

    // P0-8: Session 1 teaches /sh/; Session 2 has NO teaching. Session 2 items MUST NOT leak into afterTeachingTotal!
    // Also an unrelated untaught pretest item (/s/ in Session 1) MUST NOT inflate afterTeachingTotal!
    const rep = reader.dynamicResponsivenessReport([
      {
        sessionId: 's1', learner: 'Owl', date: '2026-12-06',
        items: [
          { activity: 'isolation', word: 'ship', target: 'sh', helpMode: 'dynamic', helpLevel: 4, stepsSeen: ['again', 'slower', 'cue', 'model'], correct: true, part: 'pretest', teach: { sound: 'sh', picked: 'ch', supports: ['contrast_pair'] } },
          { activity: 'isolation', word: 'ship', target: 'sh', helpMode: 'dynamic', practice: true, part: 'teaching', taughtSound: 'sh', pickedSound: 'ch', supportsUsed: ['contrast_pair'] },
          { activity: 'isolation', word: 'shop', target: 'sh', helpMode: 'dynamic', helpLevel: 0, stepsSeen: [], correct: true, firstTry: true, part: 'transfer', taughtSound: 'sh', transferType: 'near', itemsAfterTeaching: 1 },
          { activity: 'isolation', word: 'sun', target: 's', helpMode: 'dynamic', helpLevel: 0, stepsSeen: [], correct: true, firstTry: true, part: 'pretest' },
        ],
      },
      {
        sessionId: 's2', learner: 'Owl', date: '2026-12-07',
        items: [
          { activity: 'isolation', word: 'cat', target: 'c', helpMode: 'dynamic', helpLevel: 0, stepsSeen: [], correct: true, firstTry: true, part: 'pretest' },
          { activity: 'isolation', word: 'dog', target: 'd', helpMode: 'dynamic', helpLevel: 0, stepsSeen: [], correct: true, firstTry: true, part: 'pretest' },
        ],
      },
    ]);
    expect(rep.afterTeachingTotal).toBe(1);
    expect(rep.afterTeachingRightAlone).toBe(1);

    // P1-15: Unassisted Sandwich pretest miss (helpLevel: 5, stepsSeen: []) counts 0 helps & is skipped in helpNeededReport
    const swSession = {
      sessionId: 'sw-1', learner: 'Owl', date: '2026-12-07',
      items: [
        { activity: 'isolation', word: 'ship', target: 'sh', helpMode: 'dynamic', helpLevel: 5, stepsSeen: [], correct: false, firstTry: false, tries: 1, attempted: true, part: 'pretest' },
        { activity: 'isolation', word: 'ship', target: 'sh', helpMode: 'dynamic', practice: true, part: 'teaching', taughtSound: 'sh', supportsUsed: ['mouth_tip'] },
        { activity: 'isolation', word: 'shop', target: 'sh', helpMode: 'dynamic', helpLevel: 0, stepsSeen: [], correct: true, firstTry: true, tries: 1, attempted: true, part: 'posttest', taughtSound: 'sh' },
      ],
    };
    const swRep = reader.dynamicResponsivenessReport([swSession]);
    expect(swRep.firstThirdHelps).toBe(0);
    const helpRep = reader.helpNeededReport([swSession]);
    expect(helpRep.rows.map((r) => r.word)).toEqual(['shop']);
    expect(helpRep.skills[0].avgHelpLevel).toBe(0);

    // P1-7 & P0-9: Build a Dynamic JSON result with integrity hash and verify BOTH packets_results_reader.js AND student_analytics_module.js report integrity === 'ok' and exclude part:'teaching' from done!
    const dynamicItems = [
      { n: 1, itemId: 'iso-1', activity: 'isolation', activityTitle: 'Find the Sound', word: 'ship', target: 'sh', responses: ['ch', 'sh'], correct: true, firstTry: false, tries: 2, attempted: true, practice: false, timeMs: 4100, helpMode: 'dynamic', helpLevel: 4, stepsSeen: ['again', 'slower', 'cue', 'model'], modeledFirst: false, soundSource: 'bank', phase: 'intervention', part: 'pretest' },
      { n: 2, itemId: 'iso-1-teach', activity: 'isolation', activityTitle: 'Find the Sound', word: 'ship', target: 'sh', responses: [], correct: true, firstTry: false, tries: 1, attempted: true, practice: true, timeMs: 1200, helpMode: 'dynamic', helpLevel: 4, stepsSeen: [], modeledFirst: false, soundSource: 'bank', phase: 'intervention', part: 'teaching', taughtSound: 'sh', pickedSound: 'ch', supportsUsed: ['contrast_pair', 'mouth_tip'] },
      { n: 3, itemId: 'iso-2', activity: 'isolation', activityTitle: 'Find the Sound', word: 'shop', target: 'sh', responses: ['sh'], correct: true, firstTry: true, tries: 1, attempted: true, practice: false, timeMs: 2200, helpMode: 'dynamic', helpLevel: 0, stepsSeen: [], modeledFirst: false, soundSource: 'bank', phase: 'intervention', part: 'transfer', taughtSound: 'sh', transferType: 'near', itemsAfterTeaching: 1 },
    ];
    // Compute exact writerLines canonical SHA-256 hash matching take-home loader & packets_results_reader.js!
    const csvCell = (v) => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
    const baseCols = ['alloflow-packet-result/1', 'dyn-hash-1', 'ws-sh', 'A', '', 'practice', 'Owl', '2026-12-07T09:00:00-05:00', '2026-12-07T09:03:00-05:00', 180];
    const bodyLines = dynamicItems.map((it) => baseCols.concat([
      it.n, it.itemId, it.activity, it.activityTitle, it.practice ? 0 : 1, it.word, it.target,
      it.responses.join(' | '), it.correct ? 1 : 0, it.firstTry ? 1 : 0, it.tries, it.timeMs, '', '',
      it.helpMode, it.helpLevel, it.stepsSeen.join('>'), it.modeledFirst ? 1 : 0, it.soundSource, it.phase,
      it.part, it.taughtSound || '', it.pickedSound || '', (it.supportsUsed || []).join('>'), it.transferType || '',
      it.itemsAfterTeaching != null ? it.itemsAfterTeaching : '',
    ]).map(csvCell).join(','));
    const hashPrefix = ['ws-sh', 'A', '', 'dyn-hash-1'].join('|');
    const hashHex = crypto.createHash('sha256').update(hashPrefix + '\n' + bodyLines.join('\n'), 'utf8').digest('hex');

    const jsonDoc = {
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      sessionId: 'dyn-hash-1',
      packet: { id: 'ws-sh', version: 'A', mode: 'practice' },
      lessonTitle: 'Digraph /sh/',
      learner: 'Owl',
      startedLocal: '2026-12-07T09:00:00-05:00',
      finishedLocal: '2026-12-07T09:03:00-05:00',
      durationMs: 180000,
      activityTitles: { isolation: 'Find the Sound' },
      items: dynamicItems.map((it) => ({
        n: it.n, itemId: it.itemId, activity: it.activity, word: it.word, target: it.target,
        responses: it.responses, correct: it.correct, firstTry: it.firstTry, attempts: it.tries,
        done: it.attempted, practice: it.practice ? 'teaching' : null, ms: it.timeMs,
        helpMode: it.helpMode, helpLevel: it.helpLevel, stepsSeen: it.stepsSeen,
        modeledFirst: it.modeledFirst, soundSource: it.soundSource, phase: it.phase,
        part: it.part, taughtSound: it.taughtSound, pickedSound: it.pickedSound,
        supportsUsed: it.supportsUsed, transferType: it.transferType,
        itemsAfterTeaching: it.itemsAfterTeaching,
      })),
      integrity: { method: 'sha256', value: hashHex },
    };

    const readJson = await reader.read(JSON.stringify(jsonDoc), { name: 'dyn.json' });
    expect(readJson.ok).toBe(true);
    expect(readJson.sessions[0].integrity).toBe('ok');
    // P1-7: part === 'teaching' excluded from summary.done. 2026-12-07 (results session, asked by the coordinator): the
    // score counts the packet's own questions, as the student's finish screen does, so the follow-up item added after
    // teaching (part 'transfer') is counted apart in summary.followUp: 1 own question done, not 2 or 3.
    expect(readJson.sessions[0].summary.done).toBe(1);
    expect(readJson.sessions[0].summary.followUp).toEqual({ items: 1, attempted: 1, correct: 1, firstTry: 1 });

    // P0-9: student_analytics_module.js verifies the exact same Dynamic JSON hash and flags part:'teaching' as practice
    const saSrc = read('student_analytics_module.js');
    expect(saSrc).toContain("String(raw.part || '').toLowerCase() === 'teaching'");
    expect(saSrc).toContain('var hasDynamicParts = rawItems.some(');
    expect(saSrc).toContain('wholeCount(it.itemsAfterTeaching)');

    // P1-6 & P1-14: packets-results.js skips made-up nonwords in missed words, wires aria-labelledby, cleans snapshots, and links Practice /sound/ (Dynamic)
    const resJs = read('packets-results.js');
    expect(resJs).toContain("if (it.transferType === 'made-up') return;");
    expect(resJs).toContain("dynSec.setAttribute('aria-labelledby', 'dynamic-summary-title')");
    expect(resJs).toContain("packets-make.html#sound=");
    expect(resJs).toContain("modFoldOpenKey = ''");
    expect(resJs).toContain("clone.querySelectorAll('[hidden], .no-print, .modifiability-fold, button')");
  });
});

describe('Wave 167 — Workstream C: CAT, Sound Check, AAC, Vocab & Pictures', () => {
  it('P0-10 / P0-11 / P0-12 / P0-13 / P1-21 / P1-23 / P1-24: CAT and Sound Check pass verifyPacket with closed/look=0 and harden audio, keys, BCP-47, and studentCode', async () => {
    const cat = loadCjs('packet_cat_builder.js');
    const sc = loadCjs('packet_sound_check_builder.js');
    const verify = loadCjs('packets_verify_core.js');

    // P1-21: BCP-47 normalization in bilingualPack
    expect(cat.bilingualPack('es-MX')).toBeTruthy();
    expect(cat.bilingualPack('es-MX').code).toBe('es');
    expect(sc.bilingualPack('es_419')).toBeTruthy();
    expect(sc.bilingualPack('es_419').code).toBe('es');

    // P0-10 + P1-23: Real CAT HTML packet passes verifyPacket cleanly with 0 unexpected/look issues!
    const catPool = JSON.parse(read('packets_cat_pools/pool-01.json'));
    const catBuilt = cat.buildOfflineHtml({
      pool: catPool,
      startTier: 3,
      mode: 'student',
      studentCode: 'Maya\x00<script>alert(1)</script> 7',
      homeLang: 'es-MX',
    });
    const catHtml = typeof catBuilt === 'string' ? catBuilt : catBuilt.html;
    expect(catHtml).not.toContain('<script>alert(1)');
    const catCheck = verify.verifyPacket(catHtml);
    expect(catCheck.result).toBe('closed');
    expect(catCheck.counts.notExpected).toBe(0);
    expect(catCheck.look).toEqual([]);
    // P0-11 / P0-13: audio generation guard + pagehide + keydown IME/repeat/#lt-panel guards
    expect(catHtml).toContain('playGen++');
    expect(catHtml).toContain('addEventListener("pagehide"');
    expect(catHtml).toContain('ev.repeat||ev.isComposing');

    // P0-10 + P0-12 + P1-23: Real Sound Check HTML packet passes verifyPacket cleanly!
    const scBuilt = sc.buildOfflineHtml({
      form: 'A',
      title: 'Sound Check Wave 167',
      studentCode: 'Leo\u0007<b>3</b>',
      homeLang: 'es-US',
    });
    const scHtml = typeof scBuilt === 'string' ? scBuilt : scBuilt.html;
    expect(scHtml).not.toContain('<b>3</b>');
    const scCheck = verify.verifyPacket(scHtml);
    expect(scCheck.result).toBe('closed');
    expect(scCheck.counts.notExpected).toBe(0);
    expect(scCheck.look).toEqual([]);
    // P0-12 / P0-13: render stops prior audio + pagehide + keydown guards
    expect(scHtml).toContain('addEventListener("pagehide"');
    expect(scHtml).toContain('ev.repeat||ev.isComposing');
  });

  it('P1-18 / P1-19 / P1-20 / P1-22 / P1-23 / P1-24: fixes Pictures -s singularization, AAC scan/RTL/MIME/code, and Vocab BCP-47/bare/proto hygiene', () => {
    // P1-18: packets-pictures.js uses independent `if` for -s stripping so houses/horses/shoes/gloves/cookies singularize
    const picSrc = read('packets-pictures.js');
    expect(picSrc).not.toContain("else if (w.length >= 4 && /s$/.test(w) && !/ss$/.test(w))");
    expect(picSrc).toContain("if (w.length >= 4 && /s$/.test(w) && !/ss$/.test(w)) expand(w.slice(0, -1));");

    // P1-19 / P1-20 / P1-22 / P1-23: AAC builder validations
    const aac = loadCjs('packet_aac_builder.js');
    expect(aac.validateMediaDataUri('data:image/png;base64,AAAA', 'image')).toBe('data:image/png;base64,AAAA');
    expect(aac.validateMediaDataUri('data:image/png;foo="bad;quote";base64,AAAA', 'image')).toBe('');
    expect(aac.withCodeName('<!doctype html><script type="application/json" id="packet-manifest">{}</script>', 'Ángel\x00\n 4')).not.toContain('\x00');
    expect(aac.codeName(aac.withCodeName('<!doctype html><script type="application/json" id="packet-manifest">{}</script>', 'Ángel\x00\n 4'))).toBe('Ángel 4');
    const aacSrc = read('packet_aac_builder.js');
    expect(aacSrc).toContain("scanNextBtn || (tgt.closest && tgt.closest('[data-aac-scan-next]'))");
    expect(aacSrc).toContain('isComposing || ev.keyCode === 229) return;');
    expect(aacSrc).toContain('ckb|dv|ug|ku)(?:[-_]|$)/i.test(boardLang)');

    // P1-21 / P1-24: Vocab builder hygiene
    const vocabSrc = read('packet_vocab_builder.js');
    expect(vocabSrc).toContain('bare(found[0].net.source)');
    expect(vocabSrc).toContain("k === '__proto__' || k === 'constructor' || k === 'prototype'");
    expect(vocabSrc).toContain("c.trim().toLowerCase().replace(/_/g, '-').split('-')[0]");
  });
});

describe('Wave 167 — Mirror Parity, Starter Cap & Build Checks', () => {
  const WAVE167_DELIVERABLES = [
    'packet_cat_builder.js',
    'packet_sound_check_builder.js',
    'packet_aac_builder.js',
    'packet_vocab_builder.js',
    'packets-pictures.js',
    'packets-print-cards.js',
    'packets-print-cards.css',
    'packets_reopen.js',
    'packets-make.html',
    'packets-make.js',
    'packets-maze.html',
    'packets_sound_teach_lines_en.js',
    'word_sounds_take_home_loader.js',
    'packets_qr_crypto.js',
    'packets_results_reader.js',
    'packets-results.js',
    'packets-results.css',
    'student_analytics_module.js',
  ];
  const MIRRORS = presentCopies(['desktop/web-app/public', 'desktop/app-build', 'desktop/web-app/build']);

  it('keeps all 18 Wave 167 deliverables 100% SHA-256 synchronized across all 3 desktop mirrors (54/54)', () => {
    let checked = 0;
    for (const rel of WAVE167_DELIVERABLES) {
      const rootHash = sha256File(path.join(ROOT, rel));
      for (const mirror of MIRRORS) {
        const dst = path.join(ROOT, mirror, rel);
        expect(fs.existsSync(dst), `missing mirror ${dst}`).toBe(true);
        expect(sha256File(dst), `drift in ${dst}`).toBe(rootHash);
        checked++;
      }
    }
    expect(checked).toBe(18 * MIRRORS.length);
  });

  it('preserves Starter Pack Library cap (64 packs / 44 RTL kits), take-home loader freshness, and site plan', () => {
    const packsMod = loadCjs('packets_starter_packs.js');
    expect(packsMod.PACKS).toHaveLength(67); // 2026-12-07 round 4: 67 packs (two Dynamic practice packs for Portuguese speakers)
    const rtlCount = packsMod.PACKS.filter((p) => /"(?:ar|fa)"|RTL/.test(JSON.stringify(p))).length;
    expect(rtlCount).toBe(45);

    const loaderOut = execFileSync(process.execPath, ['dev-tools/build_word_sounds_take_home.cjs', '--check'], { cwd: ROOT, encoding: 'utf8' });
    expect(loaderOut).toContain('take-home loader is current');

    const planOut = execFileSync(process.execPath, ['dev-tools/build_packets_site.cjs', '--plan'], { cwd: ROOT, encoding: 'utf8' });
    expect(planOut).toContain(PACKETS_SITE_PLAN);
  });
});
