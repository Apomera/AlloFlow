// 2026-12-08: French spoken directions for Word Sounds, AI-drafted and not yet recorded.
// dev-tools/fr_directions_canvas.jsx records the 48 French lines (INITIAL_LINES) and, in the same export, the two
// Spanish lines left out of audio_bank_directions_es.json on 2026-12-08 (REDO_LINES): "de" and the teaching "como en".
// The import tool takes the French lines with --lang=fr and the Spanish ones with --lang=es, from the same file.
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

const FR_APP = read('dev-tools/fr_directions_canvas.jsx');
const ES_APP = read('dev-tools/es_directions_canvas.jsx');
const arrayOf = (src, name) => {
  const m = src.match(new RegExp('\\nconst ' + name + ' = (\\[[\\s\\S]*?\\n\\]);'));
  expect([name, m !== null]).toEqual([name, true]);
  return vm.runInNewContext('(' + m[1] + ')', Object.create(null));
};
const FR = arrayOf(FR_APP, 'INITIAL_LINES');
const REDO = arrayOf(FR_APP, 'REDO_LINES');
const ES = arrayOf(ES_APP, 'INITIAL_LINES');
const nameOf = (key) => key.slice(indexOfOrThrow(key, ':') + 1);

describe('the French recording app (dev-tools/fr_directions_canvas.jsx)', () => {
  it('has the 48 lines of the Spanish app, in French: same names, sections, English and joins', () => {
    expect(FR.length).toBe(48);
    expect(FR.map((row) => row.key)).toEqual(ES.map((row) => row.key.replace('_es:', '_fr:')));
    FR.forEach((row, i) => {
      const es = ES[i];
      expect([row.key, row.category, row.english, row.joins, row.group, row.activity])
        .toEqual([row.key, es.category.replace(/_es$/, '_fr'), es.english, es.joins, es.group, es.activity]);
    });
  });

  it('a line said before another clip ends open; the rest end a sentence; the text is French, not left-over Spanish', () => {
    FR.forEach((row) => {
      expect([row.key, /[.!?]$/.test(row.text)]).toEqual([row.key, !row.joins]);
      expect([row.key, /[ñ¿¡ãõ]|palabra|sonido|você|\bpalavra\b/i.test(row.text)]).toEqual([row.key, false]);
      expect([row.key, /^Standard French/.test(row.hint)]).toEqual([row.key, true]);
    });
    expect(new Set(FR.map((row) => row.text)).size).toBe(47); // "comme dans" serves "as in" and the teaching "like"
  });

  it('records the two Spanish lines again, with the Spanish app\'s own key, category and text, so --lang=es takes them', () => {
    expect(REDO.map((row) => row.key)).toEqual(['instructions_es:for', 'teach_es:like']);
    REDO.forEach((row) => {
      const es = ES.find((r) => r.key === row.key);
      expect([row.key, row.category, row.text, row.english, row.joins]).toEqual([es.key, es.category, es.text, es.english, es.joins]);
      expect(row.group).toBe('redo_es');
      expect(row.hint).toMatch(/^Latin American Spanish\. Say only/);
    });
    expect(FR_APP).toContain('const ALL_LINES = INITIAL_LINES.concat(REDO_LINES);');
    expect(FR_APP).toContain('const [lines, setLines] = useState(ALL_LINES);');
    expect(FR_APP).toContain("{ id: 'redo_es', label: '6. Spanish, record again (2)' }");
  });

  it('asks for French, or Spanish for a Spanish line; exports each clip with its mode; keeps its clips apart', () => {
    expect(FR_APP).toMatch(/AI-DRAFTED, AWAITING REVIEW/);
    expect(FR_APP).toContain('--mode=directions --lang=fr');
    expect(FR_APP).toContain('--mode=directions --lang=es');
    expect(FR_APP).toContain("if (/_es:/.test(item.key)) return [");
    expect(FR_APP).toContain('Speak in clear, standard French');
    expect(FR_APP).toContain("mode: /_es:/.test(item.key) ? 'es_directions' : 'fr_directions',");
    expect(FR_APP).toContain("const [voice, setVoice] = useState('Aoede');");
    expect(FR_APP).toContain("const DB_NAME = 'alloflow_fr_tts_studio_v1';");
    expect(ES_APP).toContain("const DB_NAME = 'alloflow_es_tts_studio_v1';");
    const sample = JSON.parse(FR_APP.match(/const SAMPLE_TEST_KEYS = (\[[\s\S]*?\]);/)[1].replace(/'/g, '"').replace(/,\s*\]/, ']'));
    expect(sample.length).toBe(5);
    const keys = FR.concat(REDO).map((row) => row.key);
    sample.forEach((key) => expect(keys).toContain(key));
  });
});

describe('the import tool knows French (dev-tools/ingest_gemini_audio_export.cjs)', () => {
  it('reads the 48 French lines from the app, into a bank of its own', () => {
    const fr = ingest.directionLanguage('fr');
    expect([fr.bankFile, fr.language, fr.name, fr.sourcePreset]).toEqual(['audio_bank_directions_fr.json', 'fr-FR', 'French', 'dev-tools/fr_directions_canvas.jsx INITIAL_LINES']);
    expect(fr.sections).toEqual({ instructions_fr: 'instructions', isolation_fr: 'isolation', teach_lines_fr: 'teach' });
    const preset = fr.loadPreset();
    expect(preset.map((row) => [row.key, row.text])).toEqual(FR.map((row) => [row.key, row.text]));
    // The Spanish lines recorded again are not French lines, and are Spanish ones.
    expect(preset.some((row) => /_es:/.test(row.key))).toBe(false);
    const es = ingest.directionLanguage('es').loadPreset();
    REDO.forEach((row) => expect(es.find((r) => r.key === row.key).text).toBe(row.text));
  });
});

describe('the French draft for a reviewer (docs/packets-word-sounds-directions-fr-draft.md)', () => {
  it('says it is AI-drafted and unreviewed, has every line the app records, and both imports', () => {
    const doc = read('docs/packets-word-sounds-directions-fr-draft.md');
    expect(doc).toMatch(/AI-drafted/);
    expect(doc).toMatch(/Not yet reviewed by a French speaker/);
    FR.forEach((row) => expect([row.key, doc.includes('| ' + row.text + ' |')]).toEqual([row.key, true]));
    REDO.forEach((row) => expect(doc).toContain('| ' + row.key + ' | ' + row.text + ' |'));
    expect(doc).toContain('--mode=directions --lang=fr --input=<export.json>');
    expect(doc).toContain('--mode=directions --lang=es --input=<export.json>');
  });
});
