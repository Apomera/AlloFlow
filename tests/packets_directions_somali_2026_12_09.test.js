// 2026-12-09: Somali spoken directions for Word Sounds, AI-drafted and not yet recorded.
// dev-tools/so_directions_canvas.jsx records the 48 lines in Standard Somali (INITIAL_LINES) and, in the same export,
// the Arabic "tenth sound" line left out of audio_bank_directions_ar.json (REDO_LINES). The import tool takes the
// Somali lines with --lang=so and the Arabic one with --lang=ar, from the same file.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const ingest = require('../dev-tools/ingest_gemini_audio_export.cjs');

const SO_APP = read('dev-tools/so_directions_canvas.jsx');
const ES_APP = read('dev-tools/es_directions_canvas.jsx');
const AR_APP = read('dev-tools/ar_directions_canvas.jsx');
const arrayOf = (src, name) => {
  const m = src.match(new RegExp('\\nconst ' + name + ' = (\\[[\\s\\S]*?\\n\\]);'));
  expect([name, m !== null]).toEqual([name, true]);
  return vm.runInNewContext('(' + m[1] + ')', Object.create(null));
};
const SO = arrayOf(SO_APP, 'INITIAL_LINES');
const REDO = arrayOf(SO_APP, 'REDO_LINES');
const ES = arrayOf(ES_APP, 'INITIAL_LINES');
const AR = arrayOf(AR_APP, 'INITIAL_LINES');

describe('the Somali recording app (dev-tools/so_directions_canvas.jsx)', () => {
  it('has the 48 lines of the Spanish app, in Somali: same names, sections, English and joins', () => {
    expect(SO.length).toBe(48);
    expect(SO.map((row) => row.key)).toEqual(ES.map((row) => row.key.replace('_es:', '_so:')));
    SO.forEach((row, i) => {
      const es = ES[i];
      expect([row.key, row.category, row.english, row.joins, row.group, row.activity])
        .toEqual([row.key, es.category.replace(/_es$/, '_so'), es.english, es.joins, es.group, es.activity]);
    });
  });

  it('a line said before another clip ends open; the rest end a sentence; the text is Somali in Latin letters', () => {
    SO.forEach((row) => {
      expect([row.key, /[.!?]$/.test(row.text)]).toEqual([row.key, !row.joins]);
      expect([row.key, /^[A-Za-z' ,.!?]+$/.test(row.text)]).toEqual([row.key, true]);
      expect([row.key, /palabra|sonido|mot\b|\bson\b|você/i.test(row.text)]).toEqual([row.key, false]);
      expect([row.key, /^Standard Somali/.test(row.hint)]).toEqual([row.key, true]);
    });
  });

  it('records the Arabic "tenth sound" line again, with the Arabic app\'s own key, category and text, so --lang=ar takes it', () => {
    expect(REDO.map((row) => row.key)).toEqual(['isolation_ar:10th']);
    const ar = AR.find((r) => r.key === 'isolation_ar:10th');
    expect([REDO[0].category, REDO[0].text, REDO[0].english, REDO[0].joins]).toEqual([ar.category, ar.text, ar.english, ar.joins]);
    expect(REDO[0].group).toBe('redo_ar');
    expect(REDO[0].hint).toMatch(/^Modern Standard Arabic\. Say only these exact five words, once/);
    expect(SO_APP).toContain('const ALL_LINES = INITIAL_LINES.concat(REDO_LINES);');
    expect(SO_APP).toContain('const [lines, setLines] = useState(ALL_LINES);');
    expect(SO_APP).toContain("{ id: 'redo_ar', label: '6. Arabic, record again (1)' }");
  });

  it('asks for Somali, or Arabic for the Arabic line; exports each clip with its mode; keeps its clips apart', () => {
    expect(SO_APP).toMatch(/AI-DRAFTED, AWAITING REVIEW/);
    expect(SO_APP).toContain('--mode=directions --lang=so');
    expect(SO_APP).toContain('--mode=directions --lang=ar');
    expect(SO_APP).toContain('if (/_ar:/.test(item.key)) return [');
    expect(SO_APP).toContain('Speak in clear Modern Standard Arabic (fusha)');
    expect(SO_APP).toContain('Speak in clear Standard Somali');
    expect(SO_APP).toContain("mode: /_ar:/.test(item.key) ? 'ar_directions' : 'so_directions',");
    expect(SO_APP).toContain("const [voice, setVoice] = useState('Aoede');");
    expect(SO_APP).toContain("const DB_NAME = 'alloflow_so_tts_studio_v1';");
    expect(SO_APP).not.toMatch(/Spanish|_es:|es-419/);
    const sample = JSON.parse(SO_APP.match(/const SAMPLE_TEST_KEYS = (\[[\s\S]*?\]);/)[1].replace(/'/g, '"').replace(/,\s*\]/, ']'));
    expect(sample.length).toBe(5);
    const keys = SO.concat(REDO).map((row) => row.key);
    sample.forEach((key) => expect(keys).toContain(key));
  });
});

describe('the import tool knows Somali (dev-tools/ingest_gemini_audio_export.cjs)', () => {
  it('reads the 48 Somali lines from the app, into a bank of its own; the Arabic line is an Arabic one', () => {
    const so = ingest.directionLanguage('so');
    expect([so.bankFile, so.language, so.name]).toEqual(['audio_bank_directions_so.json', 'so', 'Somali']);
    expect(so.sections).toEqual({ instructions_so: 'instructions', isolation_so: 'isolation', teach_lines_so: 'teach' });
    const preset = so.loadPreset();
    expect(preset.map((row) => [row.key, row.text])).toEqual(SO.map((row) => [row.key, row.text]));
    expect(preset.some((row) => /_ar:/.test(row.key))).toBe(false);
    expect(ingest.directionLanguage('ar').loadPreset().find((r) => r.key === 'isolation_ar:10th').text).toBe(REDO[0].text);
  });
});

describe('the Somali draft for a reviewer (docs/packets-word-sounds-directions-so-draft.md)', () => {
  it('says it is AI-drafted and unreviewed, names the Maay Maay limit, and has every line the app records', () => {
    const doc = read('docs/packets-word-sounds-directions-so-draft.md');
    expect(doc).toMatch(/AI-drafted/);
    expect(doc).toMatch(/Not yet reviewed by a Somali speaker/);
    expect(doc).toMatch(/Maay Maay/);
    SO.forEach((row) => expect([row.key, doc.includes('| ' + row.text + ' |')]).toEqual([row.key, true]));
    expect(doc).toContain('| isolation_ar:10th | ' + REDO[0].text + ' |');
    expect(doc).toContain('--mode=directions --lang=so --input=<export.json>');
    expect(doc).toContain('--mode=directions --lang=ar --input=<export.json>');
  });
});
