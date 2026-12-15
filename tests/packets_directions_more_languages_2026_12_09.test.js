// 2026-12-09: spoken Word Sounds directions in 16 languages, AI-drafted and awaiting speaker review. One Gemini Canvas
// app (dev-tools/more_languages_directions_canvas.jsx) records all of them with a language picker and exports one
// file per language; the import tool takes each with --lang=<code>, reading only that language's rows.
import { describe, it, expect } from 'vitest';
import { JSDOM } from 'jsdom';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const ingest = require('../dev-tools/ingest_gemini_audio_export.cjs');
const SB = require('../packets_station_bilingual.js');

const APP = read('dev-tools/more_languages_directions_canvas.jsx');
const arrayOf = (src, name) => vm.runInNewContext('(' + src.match(new RegExp('\\nconst ' + name + ' = (\\[[\\s\\S]*?\\n\\]);'))[1] + ')', Object.create(null));
const ALL = arrayOf(APP, 'INITIAL_LINES');
const LANGS = arrayOf(APP, 'LANGS');
const ES = arrayOf(read('dev-tools/es_directions_canvas.jsx'), 'INITIAL_LINES');
const ORIGINAL = ['ht', 'sw', 'rw', 'fa', 'ps', 'rn', 'vi', 'zh'];
const CODES = [...ORIGINAL, 'uk', 'ru', 'hi', 'bn', 'ur', 'ne', 'ko', 'tl'];
const BANK_LANGUAGE = { uk: 'uk-UA', ru: 'ru-RU', hi: 'hi-IN', bn: 'bn-BD', ur: 'ur-PK', ne: 'ne-NP', ko: 'ko-KR', tl: 'tl-PH', ht: 'ht', sw: 'sw', rw: 'rw', fa: 'fa-AF', ps: 'ps', rn: 'rn', vi: 'vi', zh: 'zh-CN' };

describe('the more-languages recording app (dev-tools/more_languages_directions_canvas.jsx)', () => {
  it('preserves the original eight and adds eight recording scripts', () => {
    expect(LANGS.map((l) => l.code)).toEqual(CODES);
    ORIGINAL.forEach((code) => expect([code, !!SB.LANGUAGES[code]]).toEqual([code, true]));
    const recorded = ['pt', 'es', 'fr', 'ar', 'so', 'ln'];
    expect(SB.SUPPORTED_LANGUAGES.filter(c => !recorded.includes(c)).sort()).toEqual(ORIGINAL.slice().sort());
    expect(LANGS.filter((l) => l.dir === 'rtl').map((l) => l.code)).toEqual(['fa', 'ps', 'ur']);
  });

  it('offers the eight additional recorded languages only in the Word Sounds picker', () => {
    const dom = new JSDOM();
    try {
      const doc = dom.window.document;
      const picker = SB.createBilingualPickerControl(doc, { wordSounds:true, selected:['ur'] });
      expect(picker.getSelected()).toEqual(['ur']);
      expect(picker.node.querySelectorAll('input[type=checkbox]')).toHaveLength(22);
      expect(picker.node.textContent).not.toContain('Written directions only');
      expect(SB.listWordSoundsLanguages().map(pack=>pack.code).sort()).toEqual([...SB.SUPPORTED_LANGUAGES, ...CODES.slice(8)].sort());
      expect(picker.node.querySelector('[dir=rtl]')).toBeTruthy();
      expect(SB.createBilingualPickerControl(doc, {selected:['ur']}).getSelected()).toEqual([]);
    } finally { dom.window.close(); }
  });

  it.each(CODES.slice(8))('%s written directions match the recorder scripts', code => {
    const tasks = 'blending counting decoding letter_tracing mapping missing_letter spelling_bee orthography read_passage read_sentence segmentation sentence_match syllable_blending syllable_counting word_scramble'.split(' ');
    const pack = SB.bilingualBundle([code], null, tasks).packs[code];
    const script = Object.fromEntries(ALL.filter(r => r.lang === code).map(r => [r.key.split(':')[1], r.text]));
    for (const task of tasks) {
      const key = task === 'orthography' ? 'spelling_bee' : task;
      expect(pack.directions[task]).toBeTruthy();
      expect(pack.directions[task]).toBe(script['inst_'+key] || script[key]);
    }
    // 2026-12-13 (311a3ff572): class math practice now carries these languages' written words too, as
    // tests/packets_class_levels.test.js ("Class directions") expects. An activity the list does not name, such
    // as a math check, still gets none.
    expect(Object.keys(SB.bilingualBundle([code], null, ['math_ccc']).packs)).toEqual([code]);
    expect(SB.bilingualBundle([code], null, ['math_computation'])).toBeNull();
  });

  it.each(CODES)('%s: the 48 lines of the Spanish app, same names, sections, English and joins; joins end open', (code) => {
    const rows = ALL.filter((row) => row.lang === code);
    expect(rows.length).toBe(48);
    expect(rows.map((row) => row.key)).toEqual(ES.map((row) => row.key.replace('_es:', '_' + code + ':')));
    rows.forEach((row, i) => {
      const es = ES[i];
      expect([row.key, row.category, row.english, row.joins, row.group, row.activity])
        .toEqual([row.key, es.category.replace(/_es$/, '_' + code), es.english, es.joins, es.group, es.activity]);
      expect([row.key, /[.!?。！？؟۔।]$/.test(row.text)]).toEqual([row.key, !row.joins]);
      expect([row.key, /palabra|sonido|[A-Za-z]{2,}/.test(row.text) && !/^(ht|sw|rw|rn|vi|tl)$/.test(code)]).toEqual([row.key, false]);
    });
    expect(new Set(rows.map((row) => row.text)).size).toBeGreaterThan(40);
  });

  it('works on one language at a time: samples, counts and the export; clips stored per language', () => {
    expect(APP).toMatch(/AI-DRAFTED, AWAITING REVIEW/);
    expect(APP).toContain("const DB_NAME = 'alloflow_more_langs_tts_studio_v1';");
    expect(APP).toContain('const langLines = useMemo(() => lines.filter(item => item.lang === activeLang), [lines, activeLang]);');
    expect(APP).toContain('mode: `${item.lang}_directions`,');
    expect(APP).toContain('a.download = `alloflow_${activeLang}_directions_${');
    expect(APP).toContain("idbSet('results_' + l.code, part);");
    expect(APP).toContain('Speak in ${lang} as a warm, clear elementary reading teacher');
    expect(APP).toContain("const [voice, setVoice] = useState('Aoede');");
    expect(APP).not.toMatch(/Spanish|_es:|es-419|SAMPLE_TEST_KEYS/);
    const keys = new Set(ALL.map((row) => row.key));
    CODES.forEach((code) => ['instructions_' + code + ':inst_blending', 'instructions_' + code + ':inst_rhyming', 'isolation_' + code + ':1st',
      'instructions_' + code + ':fb_nice', 'teach_' + code + ':say_with_me'].forEach((k) => expect(keys.has(k)).toBe(true)));
  });
});

describe('the import tool knows the 16 languages (dev-tools/ingest_gemini_audio_export.cjs)', () => {
  it.each(CODES)('%s reads only its own 48 lines from the shared app, into a bank of its own', (code) => {
    const cfg = ingest.directionLanguage(code);
    expect([cfg.bankFile, cfg.language]).toEqual(['audio_bank_directions_' + code + '.json', BANK_LANGUAGE[code]]);
    expect(cfg.language.startsWith(code)).toBe(true);
    expect(cfg.sections).toEqual({ ['instructions_' + code]: 'instructions', ['isolation_' + code]: 'isolation', ['teach_lines_' + code]: 'teach' });
    const preset = cfg.loadPreset();
    expect(preset.map((row) => [row.key, row.text])).toEqual(ALL.filter((row) => row.lang === code).map((row) => [row.key, row.text]));
  });

  it('an app with one language still loads all its lines (no filter)', () => {
    expect(ingest.directionLanguage('so').loadPreset().length).toBe(48);
    expect(ingest.directionLanguage('ln').loadPreset().length).toBe(48);
  });
});

describe('the draft for reviewers (docs/packets-word-sounds-directions-more-languages-draft.md)', () => {
  it('says it is AI-drafted and unreviewed, and has every line the app records', () => {
    const doc = read('docs/packets-word-sounds-directions-more-languages-draft.md');
    expect(doc).toMatch(/AI-drafted/);
    expect(doc).toMatch(/Not yet reviewed by speakers/);
    ALL.forEach((row) => expect([row.key, doc.includes('| ' + row.text.replace(/\|/g, '\\|') + ' |')]).toEqual([row.key, true]));
    expect(doc).toContain('--mode=directions --lang=<ht|sw|rw|fa|ps|rn|vi|zh|uk|ru|hi|bn|ur|ne|ko|tl> --input=<export.json>');
  });
});
