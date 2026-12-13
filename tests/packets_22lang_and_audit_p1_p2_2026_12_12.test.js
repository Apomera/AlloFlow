// 2026-12-12: Track 4 (packets-i18n) targeted verification:
// - packets_voice_engine.js stays under 10,000 bytes
// - 22-language parity (14 universal + uk, ru, hi, bn, ur, ne, ko, tl) with accurate RTL for ur alongside ar/fa/ps
// - Priority #1 dynamic student hints, error recovery, adult confirmations, and results companion notes
// - Priority #2 CSS Level 3 empty alt-text screen-reader semantics, ARIA 1.2 group descriptions, and protection of English decoding targets & font names
import { describe, it, expect } from 'vitest';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { JSDOM } from 'jsdom';
import JSZip from 'jszip';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(process.cwd());
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

const SB = require(path.join(ROOT, 'packets_station_bilingual.js'));
const HANDOFF = require(path.join(ROOT, 'packets_handoff.js'));
const DOCX = require(path.join(ROOT, 'packets_docx.js'));
const ZIP = require(path.join(ROOT, 'packets_zip.js'));
const CLASS_MOD = require(path.join(ROOT, 'packets_class.js'));
const STARTER = require(path.join(ROOT, 'packets_starter_packs.js'));
const INGEST = require(path.join(ROOT, 'dev-tools/ingest_gemini_audio_export.cjs'));
const MATH = require(path.join(ROOT, 'packet_math_practice_builder.js'));
const CHOICE = require(path.join(ROOT, 'packet_choice_builder.js'));
const SW = require(path.join(ROOT, 'packet_sort_write_adapters.js'));
const V = require(path.join(ROOT, 'packets_verify_core.js'));
require(path.join(ROOT, 'word_sounds_take_home_loader.js'));
const TH = globalThis.AlloWordSoundsTakeHome;

const NEW8 = ['uk', 'ru', 'hi', 'bn', 'ur', 'ne', 'ko', 'tl'];
const ALL22 = ['es', 'pt', 'fr', 'ar', 'vi', 'zh', 'so', 'ht', 'sw', 'fa', 'ln', 'rw', 'rn', 'ps', ...NEW8];
const RTL4 = ['ar', 'fa', 'ps', 'ur'];

const wav = (tag) => {
  const b = Buffer.alloc(64);
  b.write('RIFF');
  b.write('WAVE', 8);
  b.write(String(tag).slice(0, 8), 44);
  return b.toString('base64');
};
const uri = (tag) => 'data:audio/wav;base64,' + wav(tag);

function bootPacket(html, extraBeforeParse) {
  let clock = 1000;
  const dom = new JSDOM(html, {
    url: 'https://packets.test/audit-p1-p2.html',
    runScripts: 'dangerously',
    pretendToBeVisual: true,
    beforeParse(w) {
      Object.defineProperty(w, 'crypto', { value: globalThis.crypto, configurable: true });
      Object.defineProperty(w, 'performance', { configurable: true, value: { now: () => clock } });
      w.Audio = class {
        constructor() { this.src = ''; }
        play() { return Promise.resolve(); }
        pause() {}
      };
      w.HTMLMediaElement.prototype.play = function () { return Promise.resolve(); };
      w.HTMLMediaElement.prototype.pause = function () {};
      w.HTMLElement.prototype.scrollIntoView = () => {};
      if (typeof extraBeforeParse === 'function') extraBeforeParse(w);
    },
  });
  return {
    dom,
    w: dom.window,
    d: dom.window.document,
    tick: (ms) => { clock += ms; },
  };
}

describe('Track 4 — Voice Engine 10 KB Budget & 22-Language Packets Parity', () => {
  it('keeps packets_voice_engine.js cleanly under 10,000 bytes with all 22 ingest direction banks registered', () => {
    const bytes = fs.statSync(path.join(ROOT, 'packets_voice_engine.js')).size;
    expect(bytes).toBeLessThan(10000);

    const bankKeys = Object.keys(INGEST.DIRECTION_LANGUAGES);
    expect(bankKeys.length).toBe(22);
    for (const code of NEW8) {
      const cfg = INGEST.directionLanguage(code);
      expect(cfg.bankFile).toBe(`audio_bank_directions_${code}.json`);
      expect(cfg.loadPreset().length).toBe(48);
    }
  });

  it('provides full key parity across all 22 languages in packets_station_bilingual.js with RTL for ur', () => {
    expect(SB.SUPPORTED_LANGUAGES.length).toBe(14);
    expect(SB.ALL_LANGUAGES).toEqual(ALL22);
    expect(SB.listAllLanguages().map((p) => p.code)).toEqual(ALL22);

    const esKeys = Object.keys(SB.LANGUAGES.es.strings).sort();
    expect(esKeys.length).toBeGreaterThanOrEqual(120);

    for (const code of ALL22) {
      const pack = SB.getLanguagePack(code);
      expect(pack, `pack ${code}`).toBeTruthy();
      expect(pack.dir, `${code} dir`).toBe(RTL4.includes(code) ? 'rtl' : 'ltr');
      expect(Object.keys(pack.strings).sort(), `${code} keys`).toEqual(esKeys);
      expect(SB.CHECK_INTROS[code], `${code} CHECK_INTROS`).toBeTruthy();
      expect(pack.strings.intro_check).toBe(SB.CHECK_INTROS[code]);
      expect(pack.strings.family_note).toContain(pack.strings.save_work);
    }

    // Extended picker / preview support all 22 when allLanguages:true, while preserving default 14 behavior
    const dom = new JSDOM();
    try {
      const d = dom.window.document;
      const pAll = SB.createBilingualPickerControl(d, { allLanguages: true, selected: ['ur', 'uk'] });
      expect(pAll.node.querySelectorAll('input[type=checkbox]').length).toBe(22);
      expect(pAll.getSelected()).toEqual(['uk', 'ur']);
      expect(pAll.node.querySelector('[data-bi-preview-lang="ur"]')?.getAttribute('dir')).toBe('rtl');
      expect(SB.createBilingualPickerControl(d, { selected: ['ur'] }).getSelected()).toEqual([]);
    } finally {
      dom.window.close();
    }
  });

  it('extends all 8 new languages + Urdu RTL across handoff print boxes, DOCX handouts, class roster, starter packs, and all 15 scripts', async () => {
    // 1. packets_class.js accepts all 22 home languages
    for (const code of NEW8) {
      const p = CLASS_MOD.profile({ focus: 'isolation', difficulty: 'medium', count: 5, language: code });
      expect(p.language).toBe(code);
    }

    // 2. packets_handoff.js print boxes + family summary + glossary RTL for ur
    const printKinds = Object.keys(HANDOFF.BILINGUAL_PRINT_DIRECTIONS);
    expect(printKinds.length).toBe(8);
    for (const code of NEW8) {
      const wantDir = code === 'ur' ? 'rtl' : 'ltr';
      expect(HANDOFF.FAMILY_SUMMARY_COPY[code].dir).toBe(wantDir);
      for (const kind of printKinds) {
        const html = HANDOFF.renderBilingualDirectionsHtml([code], kind);
        const box = JSDOM.fragment(html).querySelector('.ws-bilingual-box');
        expect(box, `${kind} ${code}`).toBeTruthy();
        expect(box.getAttribute('lang')).toBe(code);
        expect(box.getAttribute('dir')).toBe(wantDir);
      }
    }
    const urGlossHtml = HANDOFF.renderPaperGlossaryHtml({ Solid: { ur: 'ٹھوس' } }, { homeLanguages: ['ur'] });
    expect(urGlossHtml).toContain('lang="ur" dir="rtl"');

    // 3. packets_docx.js generates valid RTL OOXML for Urdu and valid directions for all 8 new languages
    for (const code of NEW8) {
      const built = DOCX.buildGeneralHandoutDocx({
        title: 'Audit 22',
        homeLanguages: [code],
        directions: 'Read carefully.',
        sections: [{ type: 'checklist', heading: 'Steps', items: ['Step 1'] }],
      }, { zip: ZIP });
      const xml = await (await JSZip.loadAsync(built.bytes)).file('word/document.xml').async('string');
      expect(xml).toContain(HANDOFF.BILINGUAL_PRINT_DIRECTIONS.general[code].text);
      if (code === 'ur') {
        expect(xml).toContain('<w:rtl/>');
        expect(xml).toContain('<w:bidi/>');
      }
    }

    // 4. packets_starter_packs.js multilingual kit covers all 22 languages + Urdu RTL search + math glossaries
    const kitPack = STARTER.packById('oer_multilingual_family_kit');
    expect(kitPack.buildConfig.homeLanguages).toEqual(ALL22);
    expect(STARTER.filterPacks({ query: 'urdu' }).map((p) => p.id)).toContain('oer_multilingual_family_kit');
    const kitBuilt = STARTER.buildPackFile('oer_multilingual_family_kit', { loader: TH, stationBilingual: SB, choice: CHOICE, sortWrite: SW });
    expect(V.verifyPacket(kitBuilt.html).result).toBe('closed');
    expect(V.readParts(kitBuilt.html).lesson.bilingual.codes).toEqual(ALL22);

    // 5. All 15 upgraded Packets JS scripts include the 8 new codes and check ur wherever ar/fa/ps RTL is checked
    const scripts15 = [
      'packets-maze.js', 'packets-read-along.js', 'packets-results.js', 'packets_class.js',
      'packets_docx.js', 'packets_starter_packs.js', 'packets-choice.js', 'packets-compile.js',
      'packets-life-skills.js', 'packets-manipulatives.js', 'packets-packs.js',
      'packets-present-export.js', 'packets-sel.js', 'packets-stem-lab.js', 'packets_handoff.js',
    ];
    for (const file of scripts15) {
      const src = read(file);
      for (const code of NEW8) {
        expect(src, `${file} includes ${code}`).toContain(code);
      }
      for (const line of src.split(/\r?\n/)) {
        if (/=== ?'fa'/.test(line) && /=== ?'ar'/.test(line) && /rtl/i.test(line)) {
          expect(line, `${file} RTL line includes ur`).toMatch(/=== ?'ur'/);
        }
      }
    }
  });
});

describe('Track 4 — Audit Priority #1 (Dynamic Hints, Confirmations, Error Recovery, Results) & Priority #2 (Screen-Reader Semantics)', () => {
  it('uses CSS Level 3 empty alt-text for ::after subtitles and protects font names and English decoding choices', async () => {
    expect(SB.CONTROL_CSS).toContain('content:attr(data-bi-label);content:attr(data-bi-label)/""');
    expect(read('word_sounds_take_home_loader.js')).toContain('content:" / " attr(data-bi-label);content:" / " attr(data-bi-label)/""');

    // Synthetic decoding-style choices whose English target words overlap chromeMap keys ("dark", "soft", "start")
    const core = new Function(read('word_sounds_core.js') + ';return createWordSoundsCore();')();
    const banks = { instructions: { inst_missing_letter: uri('ml'), fb_great_job: uri('gj'), fb_try_again_listen: uri('ta') } };
    const lesson = TH.lessonFromPack([
      {
        word: 'cap', targetWord: 'cap', term: 'cap',
        _ttsAssets: { cap: { mime: 'audio/wav', base64: wav('cap') } },
        activityItems: { missing_letter: { hiddenIndex: 1, correctLetter: 'a', options: ['a', 'e', 'i'] } },
      },
    ], { core, banks, activities: ['missing_letter'], title: 'P2 Screen Reader & Protection', lessonId: 'p2-sr-test' }).lesson;
    lesson.homeLanguages = ['es', 'ur'];
    const html = TH.buildHtml(lesson, { core, stationBilingual: SB });
    expect(V.verifyPacket(html).result).toBe('closed');

    const t = bootPacket(html);
    try {
      t.d.querySelector('[data-tools-open]').click();
      t.d.querySelector('[data-bilingual-lang="ur"]').click();

      // Priority #2: ARIA 1.2 owning group carries aria-description (not generic .lt-l span / .lt-h p)
      const ltSize = t.d.getElementById('lt-size');
      const ltSizeGroup = t.d.querySelector('[role="group"][aria-labelledby="lt-size"]');
      const ltTitle = t.d.getElementById('lt-title');
      const ltPanel = t.d.getElementById('lt-panel');
      expect(ltSize.getAttribute('data-bi-label')).toBe(SB.getLanguagePack('ur').strings.tools_size);
      expect(ltSize.getAttribute('data-bi-dir')).toBe('rtl');
      expect(ltSize.hasAttribute('aria-description')).toBe(false);
      expect(ltSizeGroup.getAttribute('aria-description')).toBe(SB.getLanguagePack('ur').strings.tools_size);
      expect(ltTitle.hasAttribute('aria-description')).toBe(false);
      expect(ltPanel.getAttribute('aria-description')).toBe(SB.getLanguagePack('ur').strings.reading_tools);

      // Priority #2: Font family names stay untranslated
      const lexendBtn = t.d.querySelector('[data-tool="font-1"]');
      expect(lexendBtn).toBeTruthy();
      expect(lexendBtn.hasAttribute('data-bi-label')).toBe(false);

      // Priority #2: English decoding choices matching chromeMap words ("dark", "soft", "start") stay untouched
      const fakeChoices = t.d.createElement('ul');
      fakeChoices.className = 'choices';
      for (const word of ['dark', 'soft', 'start']) {
        const b = t.d.createElement('button');
        b.type = 'button';
        b.textContent = word;
        fakeChoices.appendChild(b);
      }
      t.d.getElementById('app').appendChild(fakeChoices);
      await new Promise((r) => setTimeout(r, 20));
      for (const b of fakeChoices.querySelectorAll('button')) {
        expect(b.hasAttribute('data-bi-label'), `choice "${b.textContent}" must not be translated`).toBe(false);
      }
    } finally {
      t.dom.window.close();
    }
  });

  it('localizes dynamic Word Sounds hints, adult confirmations, error recovery, and results screens, and cleans up on English toggle', async () => {
    const core = new Function(read('word_sounds_core.js') + ';return createWordSoundsCore();')();
    const banks = {
      instructions: {
        inst_missing_letter: uri('ml'),
        inst_spelling_bee: uri('sb'),
        fb_great_job: uri('gj'),
        fb_try_again_listen: uri('ta'),
      },
    };
    const words = [
      {
        word: 'cap', targetWord: 'cap', term: 'cap',
        _ttsAssets: { cap: { mime: 'audio/wav', base64: wav('cap') } },
        activityItems: {
          missing_letter: { hiddenIndex: 1, correctLetter: 'a', options: ['a', 'e', 'i'] },
        },
      },
      {
        word: 'map', targetWord: 'map', term: 'map',
        _ttsAssets: { map: { mime: 'audio/wav', base64: wav('map') } },
        activityItems: {
          spelling_bee: { answer: 'map' },
        },
      },
    ];
    const lesson = TH.lessonFromPack(words, {
      core, banks, activities: ['missing_letter', 'spelling_bee'], title: 'Hints & Confirmations', lessonId: 'p1-p2-test',
    }).lesson;
    // Keep 1 item per block (cap in missing_letter, map in spelling_bee) so clicking Next after map lands on Results
    lesson.blocks[1].items = lesson.blocks[1].items.filter((it) => it.word === 'map');
    lesson.homeLanguages = ['es'];
    const html = TH.buildHtml(lesson, { core, stationBilingual: SB });
    expect(V.verifyPacket(html).result).toBe('closed');

    const t = bootPacket(html);
    try {
      // Single-language file opens in Spanish
      const es = SB.LANGUAGES.es.strings;

      // 1. Name prompt confirmation (Priority #1)
      const startBtn = [...t.d.querySelectorAll('#app button')].find((b) => b.textContent.trim() === 'Start');
      startBtn.click();
      await new Promise((r) => setTimeout(r, 25));
      const namePromptNote = t.d.querySelector('[data-bi-companion="1"][data-bi-msg-key="confirm_no_name"]');
      expect(namePromptNote?.textContent).toBe(es.confirm_no_name);
      expect(t.d.querySelector('[data-name-prompt-add]')?.getAttribute('data-bi-label')).toBe(es.add_name);
      expect(t.d.querySelector('[data-name-prompt-skip]')?.getAttribute('data-bi-label')).toBe(es.start_without_name);

      // Continue without name into Missing Letter item
      t.d.querySelector('[data-name-prompt-skip]').click();
      t.tick(600);
      await new Promise((r) => setTimeout(r, 25));

      // Miss once to unlock dynamic [data-ws-hint] ("Show word") and trigger try-again feedback companion note
      const wrongBtn = [...t.d.querySelectorAll('#app button')].find((b) => b.textContent.trim() === 'e');
      wrongBtn.click();
      const checkBtn = [...t.d.querySelectorAll('#app button')].find((b) => b.textContent.trim() === 'Check answer');
      checkBtn.click();
      await new Promise((r) => setTimeout(r, 25));

      const showWordBtn = t.d.querySelector('[data-ws-hint="true"]');
      expect(showWordBtn.hidden).toBe(false);
      expect(showWordBtn.getAttribute('data-bi-label')).toBe(es.show_word);
      expect(t.d.querySelector('[data-bi-companion="1"][data-bi-msg-key="try_again"]')?.textContent).toBe(es.try_again);

      // Clicking "Show word" flips button dynamically to "Hide word" -> subtitle updates dynamically
      showWordBtn.click();
      await new Promise((r) => setTimeout(r, 25));
      expect(showWordBtn.getAttribute('data-bi-label')).toBe(es.hide_word);

      // Miss second time -> reveals answer -> finish item -> move to Spelling Bee
      const wrongBtn2 = [...t.d.querySelectorAll('#app button')].find((b) => b.textContent.trim() === 'i');
      wrongBtn2.click();
      checkBtn.click();
      await new Promise((r) => setTimeout(r, 25));
      expect(t.d.querySelector('[data-bi-companion="1"][data-bi-msg-key="missed"]')?.textContent).toBe(es.missed);

      t.d.querySelector('[data-next]').click();
      t.tick(600);
      await new Promise((r) => setTimeout(r, 25));

      // Spelling Bee: slow button + miss once -> dynamic First letter hint & Show vowels buttons
      const slowBtn = [...t.d.querySelectorAll('#app button')].find((b) => b.textContent.trim() === 'Hear it slowly');
      expect(slowBtn?.getAttribute('data-bi-label')).toBe(es.tools_slower);

      const beeInput = t.d.querySelector('#app input[type="text"]');
      beeInput.value = 'mop';
      beeInput.dispatchEvent(new t.w.Event('input', { bubbles: true }));
      const beeCheck = [...t.d.querySelectorAll('#app button')].find((b) => b.textContent.trim() === 'Check spelling');
      beeCheck.click();
      await new Promise((r) => setTimeout(r, 25));
      const hints = [...t.d.querySelectorAll('[data-ws-hint="true"]')];
      expect(hints.length).toBe(2);
      expect(hints[0].getAttribute('data-bi-label')).toBe(es.first_letter_hint);
      expect(hints[1].getAttribute('data-bi-label')).toBe(es.show_vowels);

      // Answer Spelling Bee right and go to Results screen
      beeInput.value = 'map';
      beeInput.dispatchEvent(new t.w.Event('input', { bubbles: true }));
      beeCheck.click();
      await new Promise((r) => setTimeout(r, 25));
      t.d.querySelector('[data-next]').click();
      await new Promise((r) => setTimeout(r, 25));

      // Results screen: dynamic "Practice the 1 you missed" button + Practice again confirmation + Stop audio + Error recovery
      const retryMissed = t.d.querySelector('[data-retry-missed]');
      expect(retryMissed).toBeTruthy();
      expect(retryMissed.getAttribute('data-bi-label')).toBe(es.practice_missed);

      const stopAudio = t.d.querySelector('[data-player-stop-audio]');
      expect(stopAudio?.getAttribute('data-bi-label')).toBe(es.stop_audio);

      t.d.querySelector('[data-practice-again]').click();
      await new Promise((r) => setTimeout(r, 25));
      expect(t.d.querySelector('[data-bi-companion="1"][data-bi-msg-key="confirm_practice_again"]')?.textContent).toBe(es.confirm_practice_again);
      expect(t.d.querySelector('[data-practice-keep]')?.getAttribute('data-bi-label')).toBe(es.keep_results);

      // Toggle off back to English -> every subtitle & companion note is cleanly removed
      t.d.querySelector('.bi-btn').click();
      await new Promise((r) => setTimeout(r, 25));
      expect(t.d.querySelectorAll('[data-bi-label]').length).toBe(0);
      expect(t.d.querySelectorAll('[data-bi-companion="1"]').length).toBe(0);
    } finally {
      t.dom.window.close();
    }
  });
});
