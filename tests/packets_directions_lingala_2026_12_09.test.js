// 2026-12-09: Lingala spoken directions for Word Sounds, AI-drafted, recorded the same day (48 of 48 in
// audio_bank_directions_ln.json), not yet reviewed by a speaker.
// dev-tools/ln_directions_canvas.jsx records the 48 lines in Lingala (INITIAL_LINES); the import tool takes them
// with --lang=ln. No other language's lines are recorded with this batch.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { indexOfOrThrow } from './helpers/anchored_slice.js';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const ingest = require('../dev-tools/ingest_gemini_audio_export.cjs');

const LN_APP = read('dev-tools/ln_directions_canvas.jsx');
const ES_APP = read('dev-tools/es_directions_canvas.jsx');
const arrayOf = (src, name) => {
  const m = src.match(new RegExp('\\nconst ' + name + ' = (\\[[\\s\\S]*?\\n\\]);'));
  expect([name, m !== null]).toEqual([name, true]);
  return vm.runInNewContext('(' + m[1] + ')', Object.create(null));
};
const LN = arrayOf(LN_APP, 'INITIAL_LINES');
const ES = arrayOf(ES_APP, 'INITIAL_LINES');

describe('the Lingala recording app (dev-tools/ln_directions_canvas.jsx)', () => {
  it('has the 48 lines of the Spanish app, in Lingala: same names, sections, English and joins', () => {
    expect(LN.length).toBe(48);
    expect(LN.map((row) => row.key)).toEqual(ES.map((row) => row.key.replace('_es:', '_ln:')));
    LN.forEach((row, i) => {
      const es = ES[i];
      expect([row.key, row.category, row.english, row.joins, row.group, row.activity])
        .toEqual([row.key, es.category.replace(/_es$/, '_ln'), es.english, es.joins, es.group, es.activity]);
    });
  });

  it('a line said before another clip ends open; the rest end a sentence; the text is Lingala in Latin letters', () => {
    LN.forEach((row) => {
      expect([row.key, /[.!?]$/.test(row.text)]).toEqual([row.key, !row.joins]);
      expect([row.key, /^[A-Za-záéíóúɛɔ' ,.!?]+$/.test(row.text)]).toEqual([row.key, true]);
      expect([row.key, /palabra|sonido|\bmot\b|\bson\b|kalmad|\bcod\b/i.test(row.text)]).toEqual([row.key, false]);
      expect([row.key, /^Lingala \(Kinshasa\)/.test(row.hint)]).toEqual([row.key, true]);
    });
    // The same words as the student file's Lingala pack, where both say the same thing.
    const SB = require('../packets_station_bilingual.js');
    const byName = Object.fromEntries(LN.map((row) => [row.key.slice(indexOfOrThrow(row.key, ':') + 1), row.text]));
    expect(byName.listen).toBe(SB.LANGUAGES.ln.strings.intro.slice(0, 4) + '.');
  });

  it('asks for Lingala; exports each clip with its mode; keeps its clips apart; records nothing for another language', () => {
    expect(LN_APP).toMatch(/AI-DRAFTED, AWAITING REVIEW/);
    expect(LN_APP).toContain('--mode=directions --lang=ln');
    expect(LN_APP).toContain('Speak in clear Lingala as spoken in Kinshasa');
    expect(LN_APP).toContain("mode: 'ln_directions',");
    expect(LN_APP).toContain("const [voice, setVoice] = useState('Aoede');");
    expect(LN_APP).toContain("const DB_NAME = 'alloflow_ln_tts_studio_v1';");
    expect(LN_APP).not.toMatch(/Spanish|_es:|es-419|REDO_LINES/);
    const sample = JSON.parse(LN_APP.match(/const SAMPLE_TEST_KEYS = (\[[\s\S]*?\]);/)[1].replace(/'/g, '"').replace(/,\s*\]/, ']'));
    expect(sample.length).toBe(5);
    const keys = LN.map((row) => row.key);
    sample.forEach((key) => expect(keys).toContain(key));
  });
});

describe('the import tool knows Lingala (dev-tools/ingest_gemini_audio_export.cjs)', () => {
  it('reads the 48 Lingala lines from the app, into a bank of its own', () => {
    const ln = ingest.directionLanguage('ln');
    expect([ln.bankFile, ln.language, ln.name]).toEqual(['audio_bank_directions_ln.json', 'ln', 'Lingala']);
    expect(ln.sections).toEqual({ instructions_ln: 'instructions', isolation_ln: 'isolation', teach_lines_ln: 'teach' });
    const preset = ln.loadPreset();
    expect(preset.map((row) => [row.key, row.text])).toEqual(LN.map((row) => [row.key, row.text]));
  });
});

describe('the Lingala draft for a reviewer (docs/packets-word-sounds-directions-ln-draft.md)', () => {
  it('says it is AI-drafted and unreviewed, and has every line the app records', () => {
    const doc = read('docs/packets-word-sounds-directions-ln-draft.md');
    expect(doc).toMatch(/AI-drafted/);
    expect(doc).toMatch(/Not yet reviewed by a Lingala speaker/);
    LN.forEach((row) => expect([row.key, doc.includes('| ' + row.text + ' |')]).toEqual([row.key, true]));
    expect(doc).toContain('--mode=directions --lang=ln --input=<export.json>');
  });
});
