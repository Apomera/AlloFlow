// @vitest-environment jsdom
// Wave 114 (2026-12-03):
// - Universal Check-mode bilingual glossary defense-in-depth across word_sounds_take_home_loader.js and all Check-capable builders
// - Glossary languages + Check-mode glossary omission displayed in Open a practice file or check (packets-open.js)
// - 10-language RTL-aware Family Summary + study-tools callout on the One-Page Printed Student Progress Sheet (packets_followup.js + packets-results.js)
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
const SW = require('../packet_sort_write_adapters.js');
const CH = require('../packet_choice_builder.js');
const LS = require('../packet_life_skills_builder.js');
const MN = require('../packet_manipulative_builder.js');
const ST = require('../packet_stem_lab_builder.js');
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

describe('Wave 114: Universal Check Glossary Stripping, Open Preview Parity, and 10-Language Progress Sheet', () => {
  it('omits Practice-only bilingualGlossary in Check mode across Choice, Life Skills, Manipulatives, STEM Labs, and shared loader while keeping home-language directions', () => {
    const sampleGloss = {
      fraction: { es: 'fracci\u00f3n', ar: '\u0643\u0633\u0631' },
      total: { es: 'total', ar: '\u0627\u0644\u0645\u062c\u0645\u0648\u0639' },
    };

    const chTpl = CH.templateById('sci_states_matter_sort');
    const stStarter = ST.starters()[0];
    const cases = [
      {
        name: 'Choice',
        practice: () => CH.buildChoicePacket({ loader: TH, adapters: SW, activity: chTpl.activity, title: chTpl.title, items: [chTpl.item], mode: 'practice', homeLanguages: ['es', 'ar'], bilingualGlossary: sampleGloss, stationBilingual: SB }),
        check: () => CH.buildChoicePacket({ loader: TH, adapters: SW, activity: chTpl.activity, title: chTpl.title, items: [chTpl.item], mode: 'probe', homeLanguages: ['es', 'ar'], bilingualGlossary: sampleGloss, stationBilingual: SB }),
      },
      {
        name: 'Life Skills',
        practice: () => LS.buildLifeSkillsPacket({ loader: TH, starterId: 'ls_money_change', mode: 'practice', homeLanguages: ['es', 'ar'], bilingualGlossary: sampleGloss, stationBilingual: SB }),
        check: () => LS.buildLifeSkillsPacket({ loader: TH, starterId: 'ls_money_change', mode: 'probe', homeLanguages: ['es', 'ar'], bilingualGlossary: sampleGloss, stationBilingual: SB }),
      },
      {
        name: 'Manipulatives',
        practice: () => MN.buildManipulativePacket({ loader: TH, starterId: 'b10_place_value_g2', mode: 'practice', homeLanguages: ['es', 'ar'], bilingualGlossary: sampleGloss, stationBilingual: SB }),
        check: () => MN.buildManipulativePacket({ loader: TH, starterId: 'b10_place_value_g2', mode: 'probe', homeLanguages: ['es', 'ar'], bilingualGlossary: sampleGloss, stationBilingual: SB }),
      },
      {
        name: 'STEM Labs',
        practice: () => ST.buildStemLabPacket({ loader: TH, activity: stStarter.activity, title: stStarter.title, items: stStarter.items, datasetCsv: stStarter.datasetCsv, datasetTitle: stStarter.datasetTitle, unit: stStarter.unit, mode: 'practice', homeLanguages: ['es', 'ar'], bilingualGlossary: sampleGloss, stationBilingual: SB }),
        check: () => ST.buildStemLabPacket({ loader: TH, activity: stStarter.activity, title: stStarter.title, items: stStarter.items, datasetCsv: stStarter.datasetCsv, datasetTitle: stStarter.datasetTitle, unit: stStarter.unit, mode: 'probe', homeLanguages: ['es', 'ar'], bilingualGlossary: sampleGloss, stationBilingual: SB }),
      },
    ];

    for (const c of cases) {
      const pBuilt = c.practice();
      const pRep = VERIFY.verifyPacket(pBuilt.html);
      expect(pRep.result, `${c.name} practice closed`).toBe('closed');
      expect(pRep.counts, `${c.name} practice clean`).toMatchObject({ notExpected: 0, look: 0 });
      expect(pRep.about.bilingualGlossaryCount, `${c.name} practice glossary`).toBe(2);
      expect(pRep.about.bilingualGlossaryLanguages, `${c.name} practice glossary langs`).toEqual(['es', 'ar']);

      const cBuilt = c.check();
      const cRep = VERIFY.verifyPacket(cBuilt.html);
      expect(cRep.result, `${c.name} check closed`).toBe('closed');
      expect(cRep.counts, `${c.name} check clean`).toMatchObject({ notExpected: 0, look: 0 });
      expect(cRep.about.bilingualGlossaryCount, `${c.name} check glossary stripped`).toBeUndefined();
      expect(cRep.about.workedExampleCount, `${c.name} check examples stripped`).toBeUndefined();
      expect(cRep.about.checkIntegrityClean, `${c.name} check integrity`).toBe(true);
      expect(cRep.about.homeLanguages, `${c.name} check keeps directions`).toEqual(['es', 'ar']);
    }

    // Direct loader defense-in-depth with helpPlan.mode === 'check'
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
    const wsMade = wsLoader.lessonFromPack(
      [{ word: 'cat', targetWord: 'cat', _ttsAssets: { cat: tinyWav }, activityItems: { spelling_bee: {} } }],
      { core, banks, activities: ['spelling_bee'], title: 'Help Ladder Check', lessonId: 'w114-hl' }
    );
    const hlCheckLesson = Object.assign({}, wsMade.lesson, {
      helpPlan: { mode: 'check' },
      homeLanguages: ['es', 'ar'],
      bilingualGlossary: sampleGloss,
    });
    const hlHtml = wsLoader.buildHtml(hlCheckLesson, { core, stationBilingual: SB });
    const hlRep = VERIFY.verifyPacket(hlHtml);
    expect(hlRep.result).toBe('closed');
    expect(hlRep.about.bilingualGlossaryCount).toBeUndefined();
    expect(hlRep.about.workedExampleCount).toBeUndefined();
    expect(hlRep.about.homeLanguages).toEqual(['es', 'ar']);
  });

  it('displays glossary languages on Practice files and Check-mode glossary omission on Check files in packets-open.html', async () => {
    const html = read('packets-open.html');
    const scripts = [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/gi)].map((m) => m[1]);
    const dom = new JSDOM(html, {
      url: 'https://packets.test/packets-open.html',
      runScripts: 'outside-only',
      pretendToBeVisual: true,
    });
    const w = dom.window;
    const d = w.document;
    Object.defineProperty(w, 'crypto', { configurable: true, value: webcrypto });
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    w.HTMLElement.prototype.scrollIntoView = () => {};
    for (const s of scripts) w.eval(read(s));
    if (d.readyState === 'loading') d.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));

    const sampleGloss = {
      Tens: { es: 'Decenas', ar: '\u0639\u0634\u0631\u0627\u062a' },
      Ones: { es: 'Unidades', ar: '\u0622\u062d\u0627\u062f' },
    };
    const pracBuilt = MN.buildManipulativePacket({
      loader: TH,
      starterId: 'b10_place_value_g2',
      mode: 'practice',
      homeLanguages: ['es', 'ar'],
      bilingualGlossary: sampleGloss,
      stationBilingual: SB,
    });
    const fileInput = d.getElementById('file-input') || d.querySelector('input[type="file"]');
    Object.defineProperty(fileInput, 'files', {
      configurable: true,
      value: [new w.File([pracBuilt.html], 'base-ten-practice.html', { type: 'text/html' })],
    });
    fileInput.dispatchEvent(new w.Event('change', { bubbles: true }));
    expect(await until(() => !d.getElementById('found').hidden)).toBe(true);
    const pracLine = d.getElementById('found-line').textContent || '';
    expect(pracLine).toContain('Offline bilingual glossary: 2 terms.');
    expect(pracLine).toContain('Glossary languages: Spanish, Arabic.');
    expect(d.getElementById('found-integrity').hidden).toBe(true);

    // Load a Check file -> Check integrity banner confirms worked examples & glossary omitted
    const chkBuilt = MN.buildManipulativePacket({
      loader: TH,
      starterId: 'b10_place_value_g2',
      mode: 'probe',
      homeLanguages: ['es', 'ar'],
      bilingualGlossary: sampleGloss,
      stationBilingual: SB,
    });
    Object.defineProperty(fileInput, 'files', {
      configurable: true,
      value: [new w.File([chkBuilt.html], 'base-ten-check.html', { type: 'text/html' })],
    });
    fileInput.dispatchEvent(new w.Event('change', { bubbles: true }));
    expect(await until(() => (d.getElementById('found-integrity').textContent || '').includes('Practice-only bilingual glossary omitted.'))).toBe(true);
    expect(d.getElementById('found-integrity').hidden).toBe(false);
    expect(d.getElementById('found-integrity').textContent).toContain('Check integrity: hints and worked examples omitted in Check mode.');
    w.close();
  });

  it('renders and live-updates the 10-language RTL-aware Family Summary + study-tools callout inside the One-Page Student Progress Sheet', async () => {
    const html = read('packets-results.html');
    const scripts = [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/gi)].map((m) => m[1]);
    const dom = new JSDOM(html, {
      url: 'https://packets.test/packets-results.html',
      runScripts: 'outside-only',
      pretendToBeVisual: true,
    });
    const w = dom.window;
    const d = w.document;
    Object.defineProperty(w, 'crypto', { configurable: true, value: webcrypto });
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
    w.scrollTo = () => {};
    w.URL.createObjectURL = () => 'blob:w114-results';
    w.URL.revokeObjectURL = () => {};
    w.HTMLElement.prototype.scrollIntoView = () => {};
    for (const s of scripts) {
      if (!s || /^https?:/.test(s)) continue;
      w.eval(read(s));
    }
    if (d.readyState === 'loading') d.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));

    const payload = JSON.stringify({
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      lessonId: 'manip-w114',
      revision: '1',
      lessonTitle: 'Base-Ten Place Value Practice',
      learnerName: 'SilverFinch8',
      sessionId: 'w114-sess-1',
      activityTitles: { manip_base_ten: 'Base-Ten Blocks' },
      startedLocal: '2026-12-03T12:00:00-05:00',
      finishedLocal: '2026-12-03T12:04:00-05:00',
      durationMs: 240000,
      activeMs: 210000,
      summary: { items: 2, done: 2, firstTry: 2, afterRetry: 0, missed: 0, practised: 0 },
      items: [
        { n: 1, itemId: 'b10-0', activity: 'manip_base_ten', word: '34', target: '34', responses: ['34'], attempts: 1, correct: true, firstTry: true, done: true, ms: 7000, supports: { workedExample: 2, hints: 1 }, flag: '' },
        { n: 2, itemId: 'b10-1', activity: 'manip_base_ten', word: '58', target: '58', responses: ['58'], attempts: 1, correct: true, firstTry: true, done: true, ms: 6000, supports: {}, flag: '' },
      ],
    });
    const fileInput = d.getElementById('files');
    Object.defineProperty(fileInput, 'files', {
      configurable: true,
      value: [new w.File([payload], 'BaseTen__SilverFinch8__2026-12-03.json', { type: 'application/json' })],
    });
    fileInput.dispatchEvent(new w.Event('change', { bubbles: true }));
    expect(await until(() => !d.getElementById('state-results').hidden)).toBe(true);

    // Switch to One student view
    const learnerRadio = d.querySelector('input[name="view"][value="learner"]');
    learnerRadio.checked = true;
    learnerRadio.dispatchEvent(new w.Event('change', { bubbles: true }));
    expect(d.getElementById('student-progress-summary')).not.toBeNull();

    // 1. Default English-only: no bilingual family block in One-Page Progress Sheet
    const langSel = d.getElementById('f-report-lang');
    langSel.value = '';
    langSel.dispatchEvent(new w.Event('change', { bubbles: true }));
    expect(d.querySelector('#student-progress-summary [data-progress-family-note="1"]')).toBeNull();

    // 2. Select Spanish -> renders LTR family block with study-tools & worked-example callout
    langSel.value = 'es';
    langSel.dispatchEvent(new w.Event('change', { bubbles: true }));
    const esNote = d.querySelector('#student-progress-summary [data-progress-family-note="1"]');
    expect(esNote).not.toBeNull();
    expect(esNote.getAttribute('lang')).toBe('es');
    expect(esNote.getAttribute('dir')).toBe('ltr');
    expect(esNote.textContent).toContain('Family Summary / Resumen para la familia');
    const esSup = esNote.querySelector('[data-progress-family-supports="1"]');
    expect(esSup).not.toBeNull();
    expect(esSup.textContent).toContain('Apoyos de estudio que ayudaron en la pr\u00e1ctica:');
    expect(esSup.textContent).toContain('ejemplos resueltos paso a paso');
    expect(esSup.textContent).toContain('Worked example (2)');

    // 3. Select Arabic (RTL) -> renders RTL block with nested LTR span for English tool tags
    langSel.value = 'ar';
    langSel.dispatchEvent(new w.Event('change', { bubbles: true }));
    const arNote = d.querySelector('#student-progress-summary [data-progress-family-note="1"]');
    expect(arNote).not.toBeNull();
    expect(arNote.getAttribute('lang')).toBe('ar');
    expect(arNote.getAttribute('dir')).toBe('rtl');
    expect(arNote.textContent).toContain('\u0645\u0644\u062e\u0635 \u0644\u0644\u0639\u0627\u0626\u0644\u0629');
    expect(arNote.querySelector('[data-progress-family-supports="1"] span[dir="ltr"]').textContent).toContain('Worked example (2)');

    // 4. Select Farsi (RTL) -> renders RTL block cleanly
    langSel.value = 'fa';
    langSel.dispatchEvent(new w.Event('change', { bubbles: true }));
    const faNote = d.querySelector('#student-progress-summary [data-progress-family-note="1"]');
    expect(faNote).not.toBeNull();
    expect(faNote.getAttribute('dir')).toBe('rtl');
    expect(faNote.textContent).toContain('\u062e\u0644\u0627\u0635\u0647 \u0628\u0631\u0627\u06cc \u062e\u0627\u0646\u0648\u0627\u062f\u0647');

    // 5. Reset to English-only -> block cleanly removed
    langSel.value = '';
    langSel.dispatchEvent(new w.Event('change', { bubbles: true }));
    expect(d.querySelector('#student-progress-summary [data-progress-family-note="1"]')).toBeNull();
    w.close();
  });
});
