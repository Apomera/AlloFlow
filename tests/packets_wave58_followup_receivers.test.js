// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { webcrypto } from 'node:crypto';
import { TextDecoder, TextEncoder } from 'node:util';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const fileCache = new Map();
const read = (file) => {
  if (!fileCache.has(file)) fileCache.set(file, readFileSync(file, 'utf8'));
  return fileCache.get(file);
};
const reader = require('../packets_results_reader.js');
const followup = require('../packets_followup.js');
const handoff = require('../packets_handoff.js');
const checks = require('../packet_check_builder.js');

const bankBox = {};
bankBox.window = bankBox;
new Function('window', read('psychometric_literacy_probes.js') + '\n' + read('psychometric_probes.js')).call(bankBox, bankBox);
const makeCbm = (opts) => checks.buildLiteracyCbmResultJson({ ...opts, banks: bankBox }).result;

const doms = [];
function closeDom(dom) {
  if (!dom) return;
  const idx = doms.indexOf(dom);
  if (idx >= 0) doms.splice(idx, 1);
  try { dom.window.close(); } catch (_) {}
}
afterEach(() => {
  while (doms.length) {
    try { doms.pop().window.close(); } catch (_) {}
  }
});

async function flush(ticks = 6) {
  for (let i = 0; i < ticks; i++) {
    await new Promise((r) => setTimeout(r, 15));
  }
}

async function readSession(rawObj, name = 'session.json') {
  const parsed = await reader.read(JSON.stringify(rawObj), { name });
  expect(parsed.ok, name + ': ' + parsed.why).toBe(true);
  expect(parsed.sessions).toHaveLength(1);
  return parsed.sessions[0];
}

function makeMazeJson({
  sid = 'mz-1',
  learner = 'CedarJay4',
  date = '2026-11-10',
  form = 'A',
  title = 'CBM-Maze Reading',
  items = [
    { word: 'habitat', correct: true },
    { word: 'erosion', correct: false, response: 'erasure' },
    { word: 'canopy', correct: false, response: 'canary' },
    { word: 'glacier', correct: false, response: 'glaze' },
    { word: 'valley', correct: true },
  ],
}) {
  const correct = items.filter((it) => it.correct).length;
  return {
    kind: 'alloflow-take-home-result',
    schemaVersion: 3,
    sessionId: sid,
    packet: { id: 'maze-g3', version: 'r1', form, mode: 'probe' },
    lessonId: 'maze-g3',
    revision: 'r1',
    lessonTitle: title,
    activityTitles: { maze_reading: 'Maze Reading' },
    learner,
    learnerName: learner,
    startedLocal: `${date}T09:00:00-05:00`,
    finishedLocal: `${date}T09:03:00-05:00`,
    durationMs: 180000,
    score: {
      measure: 'maze_correct_3m',
      score: correct,
      scoreUnit: 'items_correct',
      itemsCorrect: correct,
      itemsAttempted: items.length,
      timeLimitS: 180,
      elapsedS: 180,
      hiddenS: 0,
      completion: 'time',
      prorated: false,
      scoringVersion: 1,
      formVersion: '1',
      attempt: 1,
      flags: [],
      tools: [],
    },
    items: items.map((it, idx) => ({
      n: idx + 1,
      itemId: 'maze-' + idx,
      activity: 'maze_reading',
      word: it.word,
      target: it.word,
      responses: [it.correct ? it.word : (it.response || 'wrong')],
      attempts: 1,
      firstTry: !!it.correct,
      correct: !!it.correct,
      done: true,
      ms: 4000,
      supports: {},
      practice: null,
      flag: '',
    })),
  };
}

function bootMaker(htmlFile, { hash = '', draft = null, storage = {}, skipScripts = [] } = {}) {
  const dom = new JSDOM(read(htmlFile), {
    runScripts: 'outside-only',
    pretendToBeVisual: true,
    url: 'https://packets.test/' + htmlFile + hash,
  });
  doms.push(dom);
  const w = dom.window;
  const d = w.document;
  w.TextEncoder = TextEncoder;
  w.TextDecoder = TextDecoder;
  if (w.crypto) {
    Object.defineProperty(w.crypto, 'subtle', { configurable: true, value: webcrypto.subtle });
  }
  w.HTMLElement.prototype.scrollIntoView = function () {};
  w.URL.createObjectURL = () => 'blob:wave58-mock';
  w.URL.revokeObjectURL = () => {};

  for (const [k, v] of Object.entries(storage)) {
    w.localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
  }

  let draftConsumed = false;
  const controllerNames = new Set([
    'packets-make.js',
    'packets-symbol-runner.js',
    'packets-read-along.js',
    'packets-maze.js',
  ]);

  const scripts = [...d.querySelectorAll('script[src]')].map((s) => s.getAttribute('src'));
  for (const src of scripts) {
    if (skipScripts.includes(src)) continue;
    if (controllerNames.has(src)) {
      if (draft !== null && w.AlloPacketHandoff) {
        const sanitized = handoff.sanitizeDraft(draft);
        w.AlloPacketHandoff.takeDraft = () => {
          if (draftConsumed) return Promise.resolve(null);
          draftConsumed = true;
          return Promise.resolve(sanitized);
        };
      }
    }
    w.eval(read(src));
  }
  if (d.readyState === 'loading') {
    d.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
  }
  return { w, d, close: () => closeDom(dom), wasDraftConsumed: () => draftConsumed };
}

describe('Wave 58: Follow-Up Draft Receivers (cbm_nwf, cbm_lnf_ran, cbm_orf, cbm_maze) & First-Open Classroom UDL Defaults Sync', () => {
  it('Word Sounds receiver (packets-make.js) handles real cbm_nwf draft: selects blending + mapping, seeds starter CVC words, applies title & calm banner', async () => {
    const nwfRaw = makeCbm({
      kind: 'NWF',
      grade: '1',
      form: 'A',
      learner: 'PineWren2',
      examiner: 'Ms. Rivera',
      date: '2026-11-12',
      attempted: 34,
      errors: 8,
      elapsedS: 60,
    });
    const session = await readSession(nwfRaw, 'nwf-g1-a.json');
    const model = reader.addUp([session], {});
    const analysis = followup.analyzeFollowup({ scope: 'student', learner: model.learners[0] }, { reader });
    const draft = analysis.targets.cbm_nwf.draft;
    expect(draft.kind).toBe('cbm_nwf');

    const { d, wasDraftConsumed } = bootMaker('packets-make.html', {
      hash: handoff.DRAFT_HASH,
      draft,
      skipScripts: ['packets_audio_kit.js'],
    });
    await flush(10);

    expect(wasDraftConsumed()).toBe(true);

    // Pre-selects CVC Blending & Sound Mapping activities cleanly
    const blendingCb = d.querySelector('#strands input[type="checkbox"][value="blending"]');
    const mappingCb = d.querySelector('#strands input[type="checkbox"][value="mapping"]');
    expect(blendingCb && blendingCb.checked).toBe(true);
    expect(mappingCb && mappingCb.checked).toBe(true);

    // Seeds starter CVC decoding words because draft.words is empty
    const ownModeRadio = d.querySelector('input[name="mode"][value="own"]');
    expect(ownModeRadio && ownModeRadio.checked).toBe(true);
    const seededWords = d.getElementById('f-own').value.trim().split(/\s+/).filter(Boolean);
    expect(seededWords.length).toBeGreaterThanOrEqual(8);
    expect(seededWords).toContain('cat');
    expect(seededWords).toContain('sun');

    // Applies draft.title
    expect(d.getElementById('f-title').value).toBe(draft.title);

    // Displays calm accessible handoff banner noting NWF follow-up + student code + focus summary
    const note = d.getElementById('reopen-note');
    expect(note.hidden).toBe(false);
    expect(d.getElementById('reopen-line').textContent).toContain('NWF follow-up');
    expect(d.getElementById('reopen-status').getAttribute('role')).toBe('status');
    const noteText = note.textContent;
    expect(noteText).toContain('PineWren2');
    expect(noteText).toContain('26 CLS/min');
    expect(noteText).toContain('76% accuracy');
  }, 20000);

  it('Symbol Runner receiver (packets-symbol-runner.js) handles real cbm_lnf_ran drafts: Practice mode, matching LNF/RAN preset, title & calm banner', async () => {
    const lnfSession = await readSession(makeCbm({
      kind: 'LNF',
      grade: 'K',
      form: 'A',
      learner: 'BirchOwl1',
      date: '2026-11-12',
      attempted: 36,
      errors: 4,
      elapsedS: 60,
    }), 'lnf.json');
    const ranSession = await readSession(makeCbm({
      kind: 'RAN',
      grade: '1',
      form: 'A',
      learner: 'RiverFox2',
      date: '2026-11-12',
      attempted: 50,
      errors: 2,
      elapsedS: 58,
    }), 'ran.json');

    // Case 1: LNF-only draft -> Practice mode + lowercase letters preset
    const lnfAnalysis = followup.analyzeFollowup({ scope: 'student', learner: reader.addUp([lnfSession], {}).learners[0] }, { reader });
    const lnfDraft = lnfAnalysis.targets.cbm_lnf_ran.draft;
    expect(lnfDraft.kind).toBe('cbm_lnf_ran');
    expect(lnfDraft.measures).toEqual(['lnf']);

    const lnfBoot = bootMaker('packets-symbol-runner.html', {
      hash: handoff.DRAFT_HASH,
      draft: lnfDraft,
      storage: {
        'alloflow-packets-symbol-runner-v1': { packetMode: 'check', mode: 'digits_single' },
      },
      skipScripts: ['vendor/pptxgenjs-3.12.0.bundle.js', 'packets_audio_kit.js'],
    });
    await flush(6);
    expect(lnfBoot.wasDraftConsumed()).toBe(true);
    expect(lnfBoot.d.querySelector('input[name="sr-packet-mode"][value="practice"]').checked).toBe(true);
    expect(lnfBoot.d.getElementById('sr-mode').value).toBe('letters_lower');
    expect(lnfBoot.d.getElementById('sr-title').value).toBe(lnfDraft.title);
    const lnfBanner = lnfBoot.d.getElementById('reopen-note');
    expect(lnfBanner.hidden).toBe(false);
    const lnfStatus = lnfBoot.d.getElementById('sr-reopen-status');
    expect(lnfStatus.getAttribute('role')).toBe('status');
    expect(lnfStatus.textContent).toContain('LNF fluency follow-up');
    expect(lnfStatus.textContent).toContain('BirchOwl1');
    expect(lnfStatus.textContent).toContain('32 LPM');
    lnfBoot.close();

    // Case 2: RAN-only draft -> Practice mode + rapid naming (ras_switch) preset
    const ranAnalysis = followup.analyzeFollowup({ scope: 'student', learner: reader.addUp([ranSession], {}).learners[0] }, { reader });
    const ranDraft = ranAnalysis.targets.cbm_lnf_ran.draft;
    expect(ranDraft.measures).toEqual(['ran']);

    const ranBoot = bootMaker('packets-symbol-runner.html', {
      hash: handoff.DRAFT_HASH,
      draft: ranDraft,
      storage: {
        'alloflow-packets-symbol-runner-v1': { packetMode: 'check', mode: 'letters_upper' },
      },
      skipScripts: ['vendor/pptxgenjs-3.12.0.bundle.js', 'packets_audio_kit.js'],
    });
    await flush(6);
    expect(ranBoot.wasDraftConsumed()).toBe(true);
    expect(ranBoot.d.querySelector('input[name="sr-packet-mode"][value="practice"]').checked).toBe(true);
    expect(ranBoot.d.getElementById('sr-mode').value).toBe('ras_switch');
    expect(ranBoot.d.getElementById('sr-title').value).toBe(ranDraft.title);
    const ranStatus = ranBoot.d.getElementById('sr-reopen-status');
    expect(ranBoot.d.getElementById('reopen-note').hidden).toBe(false);
    expect(ranStatus.textContent).toContain('RAN fluency follow-up');
    expect(ranStatus.textContent).toContain('RiverFox2');
    expect(ranStatus.textContent).toContain('58 s');
    ranBoot.close();
  }, 20000);

  it('Read-Along receiver (packets-read-along.js) handles real cbm_orf draft: Repeated Reading mode, title & calm banner with WCPM + top miscue', async () => {
    const orfSession = await readSession(makeCbm({
      kind: 'ORF',
      grade: '3-5',
      form: 'A',
      learner: 'GoldFinch5',
      examiner: 'Ms. Rivera',
      date: '2026-11-15',
      attempted: 78,
      substitutions: 5,
      omissions: 2,
      insertions: 1,
      selfCorrections: 2,
      told: 1,
      elapsedS: 60,
    }), 'orf-g3-a.json');
    const analysis = followup.analyzeFollowup({ scope: 'student', learner: reader.addUp([orfSession], {}).learners[0] }, { reader });
    const draft = analysis.targets.cbm_orf.draft;
    expect(draft.kind).toBe('cbm_orf');

    const { w, d, wasDraftConsumed, close } = bootMaker('packets-read-along.html', {
      hash: handoff.DRAFT_HASH,
      draft,
    });
    await flush(6);

    expect(wasDraftConsumed()).toBe(true);
    expect(w.AlloPacketReadAlongPage.state.mode).toBe('practice');
    expect(w.AlloPacketReadAlongPage.state.followupMode).toBe('repeated_reading');
    expect(d.getElementById('f-student-mic').checked).toBe(true);
    expect(d.getElementById('f-title').value).toBe(draft.title);

    const note = d.getElementById('reopen-note');
    expect(note.hidden).toBe(false);
    const line = d.getElementById('reopen-line');
    expect(line.getAttribute('role')).toBe('status');
    expect(line.textContent).toContain('ORF repeated-reading follow-up');
    expect(line.textContent).toContain('GoldFinch5');
    expect(line.textContent).toContain('69 WCPM');
    expect(line.textContent).toContain('88% accuracy');
    expect(line.textContent).toContain('Substitutions (5)');
    close();
  }, 20000);

  it('Maze receiver (packets-maze.js) handles real cbm_maze drafts: Practice mode, next parallel Form A-D across passage + #f-paper-form, title & calm banner', async () => {
    const mazeA = await readSession(makeMazeJson({ sid: 'mz-a', learner: 'CedarJay4', date: '2026-11-05', form: 'A' }), 'maze-a.json');
    const anaA = followup.analyzeFollowup({ scope: 'student', learner: reader.addUp([mazeA], {}).learners[0] }, { reader });
    const draftB = anaA.targets.cbm_maze.draft;
    expect(draftB.kind).toBe('cbm_maze');
    expect(draftB.recommendedForm).toBe('B');

    const bootB = bootMaker('packets-maze.html', {
      hash: handoff.DRAFT_HASH,
      draft: draftB,
    });
    await flush(6);
    expect(bootB.wasDraftConsumed()).toBe(true);
    expect(bootB.d.querySelector('input[name="mode"][value="practice"]').checked).toBe(true);
    expect(bootB.w.AlloMazePrint.getState().mode).toBe('practice');
    expect(bootB.d.getElementById('f-form').value).toBe('Form B');
    expect(bootB.d.getElementById('f-paper-form').value).toBe('Form B');
    const activeCardB = bootB.d.querySelector('#passage-list .template-card[aria-pressed="true"]');
    expect(activeCardB).not.toBeNull();
    expect(activeCardB.textContent).toContain('Form B');
    expect(bootB.d.getElementById('f-title').value).toBe(draftB.title);
    const noteB = bootB.d.getElementById('reopen-note');
    expect(noteB.hidden).toBe(false);
    expect(bootB.d.getElementById('reopen-line').getAttribute('role')).toBe('status');
    expect(bootB.d.getElementById('reopen-line').textContent).toContain('Maze Practice on parallel Form B');
    expect(noteB.textContent).toContain('CedarJay4');
    bootB.close();

    // Form D -> rotates to Form E across all 30 forms, and Form DD wraps cleanly back to Form A (preserving hilo-6-12 band)
    const mazeD = await readSession(makeMazeJson({ sid: 'mz-d', learner: 'CedarJay4', date: '2026-11-18', form: 'D' }), 'maze-d.json');
    const anaD = followup.analyzeFollowup({ scope: 'student', learner: reader.addUp([mazeA, mazeD], {}).learners[0] }, { reader });
    const draftE = anaD.targets.cbm_maze.draft;
    expect(draftE.recommendedForm).toBe('E');

    const bootE = bootMaker('packets-maze.html', {
      hash: handoff.DRAFT_HASH,
      draft: draftE,
    });
    await flush(6);
    expect(bootE.d.querySelector('input[name="mode"][value="practice"]').checked).toBe(true);
    expect(bootE.d.getElementById('f-paper-form').value).toBe('Form E');
    const activeCardE = bootE.d.querySelector('#passage-list .template-card[aria-pressed="true"]');
    expect(activeCardE && activeCardE.textContent).toContain('Form E');
    expect(bootE.d.getElementById('reopen-line').textContent).toContain('Maze Practice on parallel Form E');
    bootE.close();

    // Form DD on hilo-6-12 -> wraps to Form A on hilo-6-12
    const mazeDD = await readSession(makeMazeJson({ sid: 'mz-dd', learner: 'CedarJay4', date: '2026-11-25', form: 'DD' }), 'maze-dd.json');
    mazeDD.packetId = 'maze-hilo-6-12';
    const anaDD = followup.analyzeFollowup({ scope: 'student', learner: reader.addUp([mazeDD], {}).learners[0] }, { reader });
    const draftA = anaDD.targets.cbm_maze.draft;
    expect(draftA.recommendedForm).toBe('A');
    expect(draftA.bandKey).toBe('hilo-6-12');

    const bootA = bootMaker('packets-maze.html', {
      hash: handoff.DRAFT_HASH,
      draft: draftA,
    });
    await flush(6);
    expect(bootA.d.querySelector('input[name="mode"][value="practice"]').checked).toBe(true);
    expect(bootA.d.getElementById('f-paper-form').value).toBe('Form A');
    const activeCardA = bootA.d.querySelector('#passage-list .template-card[aria-pressed="true"]');
    expect(activeCardA && activeCardA.textContent).toContain('Form A');
    expect(activeCardA && activeCardA.textContent).toContain('Grades 6-12, easier reading');
    expect(bootA.d.getElementById('reopen-line').textContent).toContain('Maze Practice on parallel Form A');
    bootA.close();
  }, 20000);

  it('syncs first-open Classroom UDL defaults (alloflow-packets-packs-udl/1) on all 4 makers when no per-maker state exists, and changes nothing on empty/invalid JSON', async () => {
    const sharedUdl = { fontFamily: 'lexend', pageSize: 'a4', form: 'C', bilingualLang: 'es' };

    // 1. Maze: #f-paper-font, #f-paper-page-size, #f-paper-form, #bilingual-langs
    const mzUdl = bootMaker('packets-maze.html', { storage: { 'alloflow-packets-packs-udl/1': sharedUdl } });
    expect(mzUdl.d.getElementById('f-paper-font').value).toBe('lexend');
    expect(mzUdl.d.getElementById('f-paper-page-size').value).toBe('a4');
    expect(mzUdl.d.getElementById('f-paper-form').value).toBe('Form C');
    expect(mzUdl.d.querySelector('#bilingual-langs input[value="es"]').checked).toBe(true);
    mzUdl.close();

    // 2. Symbol Runner: #f-ws-font, #f-ws-page-size, #bilingual-langs
    const srUdl = bootMaker('packets-symbol-runner.html', {
      storage: { 'alloflow-packets-packs-udl/1': sharedUdl },
      skipScripts: ['vendor/pptxgenjs-3.12.0.bundle.js', 'packets_audio_kit.js'],
    });
    expect(srUdl.d.getElementById('f-ws-font').value).toBe('lexend');
    expect(srUdl.d.getElementById('f-ws-page-size').value).toBe('a4');
    expect(srUdl.d.querySelector('#bilingual-langs input[value="es"]').checked).toBe(true);
    srUdl.close();

    // 3. Word Sounds: #bilingual-langs
    const wsUdl = bootMaker('packets-make.html', {
      storage: { 'alloflow-packets-packs-udl/1': sharedUdl },
      skipScripts: ['packets_audio_kit.js'],
    });
    await flush(8);
    expect(wsUdl.d.querySelector('#bilingual-langs input[value="es"]').checked).toBe(true);
    wsUdl.close();

    // 4. Read-Along: #bilingual-langs
    const raUdl = bootMaker('packets-read-along.html', {
      storage: { 'alloflow-packets-packs-udl/1': sharedUdl },
    });
    expect(raUdl.d.querySelector('#bilingual-langs input[value="es"]').checked).toBe(true);
    raUdl.close();

    // 5. Empty or malformed JSON leaves all defaults 100% unchanged
    for (const badStorage of [{}, { 'alloflow-packets-packs-udl/1': '{not-valid-json' }]) {
      const mzBad = bootMaker('packets-maze.html', { storage: badStorage });
      expect(mzBad.d.getElementById('f-paper-font').value).toBe('arial');
      expect(mzBad.d.getElementById('f-paper-page-size').value).toBe('letter');
      expect(mzBad.d.getElementById('f-paper-form').value).toBe('Form A');
      expect(mzBad.d.querySelectorAll('#bilingual-langs input:checked')).toHaveLength(0);
      mzBad.close();

      const srBad = bootMaker('packets-symbol-runner.html', {
        storage: badStorage,
        skipScripts: ['vendor/pptxgenjs-3.12.0.bundle.js', 'packets_audio_kit.js'],
      });
      expect(srBad.d.getElementById('f-ws-font').value).toBe('arial');
      expect(srBad.d.getElementById('f-ws-page-size').value).toBe('letter');
      expect(srBad.d.querySelectorAll('#bilingual-langs input:checked')).toHaveLength(0);
      srBad.close();

      const raBad = bootMaker('packets-read-along.html', { storage: badStorage });
      expect(raBad.d.querySelectorAll('#bilingual-langs input:checked')).toHaveLength(0);
      raBad.close();
    }
  }, 30000);

  it('ensures per-maker saved localStorage state wins over shared alloflow-packets-packs-udl/1 defaults', async () => {
    const sharedUdl = { fontFamily: 'lexend', pageSize: 'a4', form: 'C', bilingualLang: 'es' };

    // Maze saved state wins
    const mzSaved = bootMaker('packets-maze.html', {
      storage: {
        'alloflow-packets-packs-udl/1': sharedUdl,
        'alloflow-packets-maze/1': {
          paperFont: 'opendyslexic',
          paperPageSize: 'letter',
          form: 'Form D',
          homeLanguages: ['ar'],
        },
      },
    });
    expect(mzSaved.d.getElementById('f-paper-font').value).toBe('opendyslexic');
    expect(mzSaved.d.getElementById('f-paper-page-size').value).toBe('letter');
    expect(mzSaved.d.getElementById('f-paper-form').value).toBe('Form D');
    expect(mzSaved.d.querySelector('#bilingual-langs input[value="ar"]').checked).toBe(true);
    expect(mzSaved.d.querySelector('#bilingual-langs input[value="es"]').checked).toBe(false);
    mzSaved.close();

    // Symbol Runner saved state wins
    const srSaved = bootMaker('packets-symbol-runner.html', {
      storage: {
        'alloflow-packets-packs-udl/1': sharedUdl,
        'alloflow-packets-symbol-runner-v1': {
          wsFont: 'andika',
          wsPageSize: 'letter',
          homeLanguages: ['fr'],
        },
      },
      skipScripts: ['vendor/pptxgenjs-3.12.0.bundle.js', 'packets_audio_kit.js'],
    });
    expect(srSaved.d.getElementById('f-ws-font').value).toBe('andika');
    expect(srSaved.d.getElementById('f-ws-page-size').value).toBe('letter');
    expect(srSaved.d.querySelector('#bilingual-langs input[value="fr"]').checked).toBe(true);
    expect(srSaved.d.querySelector('#bilingual-langs input[value="es"]').checked).toBe(false);
    srSaved.close();

    // Word Sounds saved state wins (even when homeLanguages is empty)
    const wsSaved = bootMaker('packets-make.html', {
      storage: {
        'alloflow-packets-packs-udl/1': sharedUdl,
        'alloflow-packets-maker/1': { v: 1, activities: ['blending'], homeLanguages: [] },
      },
      skipScripts: ['packets_audio_kit.js'],
    });
    await flush(8);
    expect(wsSaved.d.querySelector('#bilingual-langs input[value="es"]').checked).toBe(false);
    wsSaved.close();

    // Maze ignores non-A-D shared form ('mix') while keeping font/pageSize/bilingualLang
    const mzMix = bootMaker('packets-maze.html', {
      storage: {
        'alloflow-packets-packs-udl/1': { fontFamily: 'atkinson', pageSize: 'a4', form: 'mix', bilingualLang: 'vi' },
      },
    });
    expect(mzMix.d.getElementById('f-paper-font').value).toBe('atkinson');
    expect(mzMix.d.getElementById('f-paper-page-size').value).toBe('a4');
    expect(mzMix.d.getElementById('f-paper-form').value).toBe('Form A');
    expect(mzMix.d.querySelector('#bilingual-langs input[value="vi"]').checked).toBe(true);
    mzMix.close();
  }, 30000);

  it('keeps all 4 owned maker scripts free of raw http(s):// or //domain.tld URLs in source strings', () => {
    const rawDomainRe = /(?:https?:\/\/|(?:^|[^\\/:])\/\/[a-z0-9-]+\.[a-z]{2,})/i;
    const files = [
      'packets-make.js',
      'packets-symbol-runner.js',
      'packets-read-along.js',
      'packets-maze.js',
    ];
    for (const file of files) {
      const lines = read(file).split(/\r?\n/);
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        if (/^\s*\/\//.test(line)) continue;
        const scrubbed = line.replace(/\/[^/\n]+\\\/[^/\n]*\/[gimsuy]*/g, '');
        expect(rawDomainRe.test(scrubbed), `${file}:${i + 1} has raw URL: ${line.trim()}`).toBe(false);
      }
    }
  });
});
