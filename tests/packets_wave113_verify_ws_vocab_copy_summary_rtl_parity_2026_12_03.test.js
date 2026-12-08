// @vitest-environment jsdom
// Wave 113 (2026-12-03):
// - Complete 100% maker worked-example & glossary-language & Check-mode integrity verification in packets_verify_core.js + packets-verify.js
// - 10-language study-tools & worked-example callout in plain-text Copy student summary (packets-results.js)
// - Final 3 unpinned Spanish-only Bilingual Family Kits upgraded in place to ES + AR RTL (64 packs, 50/64 Bilingual Family Kits, 43/50 with AR RTL)
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { webcrypto } from 'node:crypto';
import path from 'node:path';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const read = (f) => readFileSync(path.join(ROOT, f), 'utf8');

require('../word_sounds_take_home_loader.js');
const TH = globalThis.AlloWordSoundsTakeHome;
const SB = require('../packets_station_bilingual.js');
const VB = require('../packet_vocab_builder.js');
const AAC = require('../packet_aac_builder.js');
const HO = require('../packets_handoff.js');
const SP = require('../packets_starter_packs.js');
const VERIFY = require('../packets_verify_core.js');
const WS_TOOL = require('../dev-tools/make_word_sounds_packet.cjs');

async function until(fn, timeoutMs = 3000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const val = fn();
    if (val) return val;
    await new Promise((r) => setTimeout(r, 20));
  }
  return fn();
}

describe('Wave 113: Verify All-Maker Parity, Copy Student Summary 10-Language Supports, and Final ES+AR RTL Kits', () => {
  it('detects Word Sounds & Vocabulary worked examples, glossary languages, and Check-mode omission in packets_verify_core.js and packets-verify.html', async () => {
    // 1. Word Sounds Practice packet -> workedExampleCount > 0; helpPlan check -> omitted
    const { core, loader: wsLoader } = WS_TOOL.loadParts();
    const banks = WS_TOOL.loadBanks({ shards: false });
    const wavBytes = Buffer.alloc(44 + 80);
    wavBytes.write('RIFF', 0);
    wavBytes.writeUInt32LE(36 + 80, 4);
    wavBytes.write('WAVEfmt ', 8);
    wavBytes.writeUInt32LE(16, 16);
    wavBytes.writeUInt16LE(1, 20);
    wavBytes.writeUInt16LE(1, 22);
    wavBytes.writeUInt32LE(8000, 24);
    wavBytes.writeUInt32LE(16000, 28);
    wavBytes.writeUInt16LE(2, 32);
    wavBytes.writeUInt16LE(16, 34);
    wavBytes.write('data', 36);
    wavBytes.writeUInt32LE(80, 40);
    const tinyWav = 'data:audio/wav;base64,' + wavBytes.toString('base64');
    const wsRows = [
      { word: 'cat', targetWord: 'cat', _ttsAssets: { cat: tinyWav }, activityItems: { spelling_bee: {} } },
      { word: 'dog', targetWord: 'dog', _ttsAssets: { dog: tinyWav }, activityItems: { spelling_bee: {} } },
    ];
    const wsMade = wsLoader.lessonFromPack(wsRows, {
      core,
      banks,
      activities: ['spelling_bee'],
      title: 'Short Vowels Practice',
      lessonId: 'w113-ws-p1',
    });
    const wsHtml = wsLoader.buildHtml(wsMade.lesson, { core });
    const wsRep = VERIFY.verifyPacket(wsHtml);
    expect(wsRep.result).toBe('closed');
    expect(wsRep.counts.notExpected).toBe(0);
    expect(wsRep.counts.look).toBe(0);
    expect(wsRep.about.workedExampleCount).toBeGreaterThanOrEqual(2);
    expect(wsRep.plain.about.some((l) => /^Practice worked examples: \d+ items? with an optional worked example toggle\.$/.test(l))).toBe(true);

    const wsCheckLesson = Object.assign({}, wsMade.lesson, { helpPlan: { mode: 'check' } });
    const wsCheckRep = VERIFY.verifyPacket(wsLoader.buildHtml(wsCheckLesson, { core }));
    expect(wsCheckRep.about.workedExampleCount).toBeUndefined();

    // 2. Vocabulary Practice (with ES+AR glossary) vs Vocabulary Check (mode: 'check' -> probe)
    const bank = require('./fixtures/packets_vocab_bank_fixture.js');
    await bank.load();
    const rows = VB.draftRows({ words: VB.parseWords('habitat, predator, prey, cell, adapt, ancient').words, bank });
    const vocabGloss = {
      habitat: { es: 'h\u00e1bitat', ar: '\u0645\u0648\u0637\u0646' },
      predator: { es: 'depredador', ar: '\u0645\u0641\u062a\u0631\u0633' },
    };
    const vocPracticeLesson = VB.lessonFromVocab({
      loader: TH,
      rows,
      types: ['meaning', 'word'],
      mode: 'practice',
      title: 'Academic Words Practice',
    });
    const vocPractice = VB.buildVocabPacket({
      loader: TH,
      lesson: vocPracticeLesson,
      rows,
      bank,
      homeLanguages: ['es', 'ar'],
      bilingualGlossary: vocabGloss,
      stationBilingual: SB,
    });
    const vpRep = VERIFY.verifyPacket(vocPractice.html);
    expect(vpRep.result).toBe('closed');
    expect(vpRep.counts.notExpected).toBe(0);
    expect(vpRep.counts.look).toBe(0);
    expect(vpRep.about.workedExampleCount).toBeGreaterThanOrEqual(4);
    expect(vpRep.about.bilingualGlossaryCount).toBe(2);
    expect(vpRep.about.bilingualGlossaryLanguages).toEqual(['es', 'ar']);
    expect(vpRep.plain.about).toContain('Offline bilingual glossary: 2 terms embedded inside the file. Languages: Spanish, Arabic.');
    expect(vpRep.plain.about.some((l) => /^Practice worked examples: \d+ items? with an optional worked example toggle\.$/.test(l))).toBe(true);

    const vocCheckLesson = VB.lessonFromVocab({
      loader: TH,
      rows,
      types: ['meaning'],
      mode: 'check',
      title: 'Academic Words Check',
    });
    const vocCheck = VB.buildVocabPacket({
      loader: TH,
      lesson: vocCheckLesson,
      rows,
      bank,
      homeLanguages: ['es', 'ar'],
      bilingualGlossary: vocabGloss,
      stationBilingual: SB,
    });
    const vcRep = VERIFY.verifyPacket(vocCheck.html);
    expect(vcRep.result).toBe('closed');
    expect(vcRep.about.workedExampleCount).toBeUndefined();
    expect(vcRep.about.bilingualGlossaryCount).toBeUndefined();
    expect(vcRep.about.checkIntegrityClean).toBe(true);
    expect(vcRep.plain.about).toContain('Check integrity: hints and worked examples omitted in Check mode.');
    expect(vcRep.plain.about).toContain('Practice-only bilingual glossary: omitted in Check mode.');

    // 3. Live packets-verify.html renders the glossary languages & worked examples cleanly
    const vHtml = read('packets-verify.html');
    const vScripts = [...vHtml.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/gi)].map((m) => m[1]);
    const dom = new JSDOM(vHtml, {
      url: 'https://packets.test/packets-verify.html',
      runScripts: 'outside-only',
      pretendToBeVisual: true,
    });
    const w = dom.window;
    const d = w.document;
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    w.HTMLElement.prototype.scrollIntoView = () => {};
    for (const s of vScripts) w.eval(read(s));
    if (d.readyState === 'loading') d.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));

    const fileInput = d.getElementById('files');
    Object.defineProperty(fileInput, 'files', {
      configurable: true,
      value: [new w.File([vocPractice.html], 'academic-vocab.html', { type: 'text/html' })],
    });
    fileInput.dispatchEvent(new w.Event('change', { bubbles: true }));
    expect(await until(() => d.querySelectorAll('.report').length === 1)).toBe(true);
    const bodyText = d.getElementById('report-list').textContent || '';
    expect(bodyText).toContain('Offline bilingual glossary: 2 terms embedded inside the file. Languages: Spanish, Arabic.');
    expect(bodyText).toContain('Practice worked examples:');
    w.close();
  });

  it('appends localized 10-language study-tools and worked-example callout to Copy student summary in packets-results.html', async () => {
    const html = read('packets-results.html');
    const scripts = [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/gi)].map((m) => m[1]);
    const dom = new JSDOM(html, {
      url: 'https://packets.test/packets-results.html',
      runScripts: 'outside-only',
      pretendToBeVisual: true,
    });
    const w = dom.window;
    const d = w.document;
    const copied = [];
    Object.defineProperty(w, 'crypto', { configurable: true, value: webcrypto });
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
    w.scrollTo = () => {};
    w.URL.createObjectURL = () => 'blob:w113-results';
    w.URL.revokeObjectURL = () => {};
    w.HTMLElement.prototype.scrollIntoView = () => {};
    Object.defineProperty(w.navigator, 'clipboard', {
      configurable: true,
      value: { writeText: (txt) => { copied.push(String(txt)); return Promise.resolve(); } },
    });
    for (const src of scripts) {
      if (!src || /^https?:/.test(src)) continue;
      w.eval(read(src));
    }
    if (d.readyState === 'loading') d.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));

    const payload = JSON.stringify({
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      lessonId: 'vocab-w113',
      revision: '1',
      lessonTitle: 'Tier 2 Vocabulary Practice',
      learnerName: 'PineFox6',
      sessionId: 'w113-sess-1',
      activityTitles: { vocab_meaning: 'Match Meanings' },
      startedLocal: '2026-12-03T11:00:00-05:00',
      finishedLocal: '2026-12-03T11:03:00-05:00',
      durationMs: 180000,
      activeMs: 165000,
      summary: { items: 2, done: 2, firstTry: 2, afterRetry: 0, missed: 0, practised: 0 },
      items: [
        { n: 1, itemId: 'vm-0', activity: 'vocab_meaning', word: 'analyze', target: 'analyze', responses: ['analyze'], attempts: 1, correct: true, firstTry: true, done: true, ms: 6000, supports: { workedExample: 2, hints: 1 }, flag: '' },
        { n: 2, itemId: 'vm-1', activity: 'vocab_meaning', word: 'compare', target: 'compare', responses: ['compare'], attempts: 1, correct: true, firstTry: true, done: true, ms: 5000, supports: {}, flag: '' },
      ],
    });
    const fileInput = d.getElementById('files');
    Object.defineProperty(fileInput, 'files', {
      configurable: true,
      value: [new w.File([payload], 'Tier2__PineFox6__2026-12-03.json', { type: 'application/json' })],
    });
    fileInput.dispatchEvent(new w.Event('change', { bubbles: true }));
    expect(await until(() => !d.getElementById('state-results').hidden)).toBe(true);

    // Switch to One student view
    const learnerRadio = d.querySelector('input[name="view"][value="learner"]');
    learnerRadio.checked = true;
    learnerRadio.dispatchEvent(new w.Event('change', { bubbles: true }));

    // 1. English-only copy omits localized family callout
    const langSel = d.getElementById('f-report-lang');
    langSel.value = '';
    langSel.dispatchEvent(new w.Event('change', { bubbles: true }));
    d.getElementById('copy-summary').click();
    await until(() => copied.length === 1);
    expect(copied[0]).toContain('Student: PineFox6');
    expect(copied[0]).toContain('Worked example');
    expect(copied[0]).not.toContain('Resumen para la familia');

    // 2. Spanish copy includes Spanish Family Summary + localized study-tools & worked-example line
    langSel.value = 'es';
    langSel.dispatchEvent(new w.Event('change', { bubbles: true }));
    d.getElementById('copy-summary').click();
    await until(() => copied.length === 2);
    expect(copied[1]).toContain('Family Summary / Resumen para la familia');
    expect(copied[1]).toContain('Apoyos de estudio que ayudaron en la pr\u00e1ctica:');
    expect(copied[1]).toContain('ejemplos resueltos paso a paso');
    expect(copied[1]).toContain('Worked example (2)');

    // 3. Arabic copy includes Arabic Family Summary + localized RTL study-tools & worked-example line
    langSel.value = 'ar';
    langSel.dispatchEvent(new w.Event('change', { bubbles: true }));
    d.getElementById('copy-summary').click();
    await until(() => copied.length === 3);
    expect(copied[2]).toContain('\u0645\u0644\u062e\u0635 \u0644\u0644\u0639\u0627\u0626\u0644\u0629');
    expect(copied[2]).toContain('\u0623\u062f\u0648\u0627\u062a \u0627\u0644\u062f\u0639\u0645 \u0627\u0644\u0645\u0633\u062a\u062e\u062f\u0645\u0629 \u0641\u064a \u0627\u0644\u062a\u062f\u0631\u064a\u0628:');
    expect(copied[2]).toContain('Worked example (2)');
    w.close();
  });

  it('completes ES + AR RTL parity across all unpinned Bilingual Family Kits while keeping 64 packs and pinned ES-only kits intact', () => {
    expect(SP.PACKS).toHaveLength(67); // 2026-12-07 round 4: 67 packs (two Dynamic practice packs for Portuguese speakers)
    const biKits = SP.PACKS.filter((p) => Array.isArray(p.features) && p.features.includes('Bilingual Family Kit'));
    expect(biKits).toHaveLength(53);

    const langsOf = (p) => (p.buildConfig && p.buildConfig.homeLanguages) || (p.draft && p.draft.homeLanguages) || [];
    const arKits = biKits.filter((p) => langsOf(p).includes('ar'));
    expect(arKits.length).toBeGreaterThanOrEqual(43);

    // Only the 6 explicitly test-pinned Spanish-only kits remain ['es']
    const pinnedEsOnly = [
      'oer_manip_fractions_g45',
      'oer_vocab_el_school_g612',
      'oer_vocab_el_life_work_g912',
      'oer_read_along_seasons_g23',
      'oer_stem_plant_growth_g35',
      'oer_sel_calm_reset',
    ];
    const remainingEsOnly = biKits
      .filter((p) => { const l = langsOf(p); return l.length === 1 && l[0] === 'es'; })
      .map((p) => p.id)
      .sort();
    expect(remainingEsOnly).toEqual(pinnedEsOnly.slice().sort());

    // Direct-download upgraded AAC kits build closed and report 6-term ES+AR glossaries
    for (const id of ['oer_aac_feelings_sensory', 'oer_aac_home_daily']) {
      const pack = SP.packById(id);
      expect(pack.buildConfig.homeLanguages).toEqual(['es', 'ar']);
      const entries = Object.entries(pack.buildConfig.bilingualGlossary || {});
      expect(entries).toHaveLength(6);
      for (const [term, tr] of entries) {
        expect(tr.es, `${id} ${term} es`).toBeTruthy();
        expect(tr.ar, `${id} ${term} ar`).toMatch(/[\u0600-\u06FF]/);
      }
      const built = SP.buildPackFile(pack, { loader: TH, stationBilingual: SB, aac: AAC });
      const rep = VERIFY.verifyPacket(built.html);
      expect(rep.result, `${id} verifyPacket`).toBe('closed');
      expect(rep.counts.notExpected, `${id} notExpected`).toBe(0);
      expect(rep.counts.look, `${id} look`).toBe(0);
      expect(rep.about.bilingualGlossaryCount).toBe(6);
      expect(rep.about.bilingualGlossaryLanguages).toEqual(['es', 'ar']);
    }

    // Upgraded Tier 2 Vocab draft carries ES + AR glossary and survives handoff sanitization
    const tier2 = SP.packById('oer_vocab_tier2_g35');
    expect(tier2.draft.homeLanguages).toEqual(['es', 'ar']);
    expect(Object.keys(tier2.draft.bilingualGlossary)).toHaveLength(6);
    for (const [term, tr] of Object.entries(tier2.draft.bilingualGlossary)) {
      expect(tr.es, `tier2 ${term} es`).toBeTruthy();
      expect(tr.ar, `tier2 ${term} ar`).toMatch(/[\u0600-\u06FF]/);
    }
    const cleanDraft = HO.sanitizeDraft(tier2.draft);
    expect(cleanDraft.homeLanguages).toEqual(['es', 'ar']);
    expect(Object.keys(cleanDraft.bilingualGlossary)).toHaveLength(6);
  });
});
