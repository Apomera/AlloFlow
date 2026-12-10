// 2026-12-09: Arabic spoken directions for Word Sounds, AI-drafted and not yet recorded.
// dev-tools/ar_directions_canvas.jsx records the 48 lines in Modern Standard Arabic, worded so no line has a form
// that differs for a boy and a girl; the import tool takes them with --lang=ar into audio_bank_directions_ar.json.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const ingest = require('../dev-tools/ingest_gemini_audio_export.cjs');

const AR_APP = read('dev-tools/ar_directions_canvas.jsx');
const ES_APP = read('dev-tools/es_directions_canvas.jsx');
const linesOf = (src) => vm.runInNewContext('(' + src.match(/\nconst INITIAL_LINES = (\[[\s\S]*?\n\]);/)[1] + ')', Object.create(null));
const AR = linesOf(AR_APP);
const ES = linesOf(ES_APP);

describe('the Arabic recording app (dev-tools/ar_directions_canvas.jsx)', () => {
  it('has the 48 lines of the Spanish app, in Arabic: same names, sections, English and joins', () => {
    expect(AR.length).toBe(48);
    expect(AR.map((row) => row.key)).toEqual(ES.map((row) => row.key.replace('_es:', '_ar:')));
    AR.forEach((row, i) => {
      const es = ES[i];
      expect([row.key, row.category, row.english, row.joins, row.group, row.activity])
        .toEqual([row.key, es.category.replace(/_es$/, '_ar'), es.english, es.joins, es.group, es.activity]);
    });
  });

  it('a line said before another clip ends open; the rest end a sentence; every line is Arabic script', () => {
    AR.forEach((row) => {
      expect([row.key, /[.!?؟]$/.test(row.text)]).toEqual([row.key, !row.joins]);
      expect([row.key, /^[؀-ۿ\s.,،!؟]+$/.test(row.text)]).toEqual([row.key, true]);
      expect([row.key, /^Modern Standard Arabic/.test(row.hint)]).toEqual([row.key, true]);
    });
  });

  it('no line speaks to the child as "you" (forms that differ for a boy and a girl)', () => {
    // Second-person forms the draft avoids: picked, well done, your turn, you hear, listen, read, say.
    // Whole words only (\b does not work on Arabic letters): "قل" (say) is also inside "بالقلم" (with the pen).
    const gendered = /اخترت|أحسنت|دورك|(^|\s)(تسمع|استمع|اقرأ|قل|أنت|انت)(?=\s|[.!؟،]|$)/;
    AR.forEach((row) => expect([row.key, gendered.test(row.text)]).toEqual([row.key, false]));
  });

  it('asks for Modern Standard Arabic, keeps Aoede, and keeps its clips apart', () => {
    expect(AR_APP).toMatch(/AI-DRAFTED, AWAITING REVIEW/);
    expect(AR_APP).toContain('--mode=directions --lang=ar');
    expect(AR_APP).toContain('Speak in clear Modern Standard Arabic (fusha)');
    expect(AR_APP).toContain("mode: 'ar_directions',");
    expect(AR_APP).toContain("const [voice, setVoice] = useState('Aoede');");
    expect(AR_APP).toContain("const DB_NAME = 'alloflow_ar_tts_studio_v1';");
    expect(AR_APP).not.toMatch(/Spanish|_es:|es-419/);
    const sample = JSON.parse(AR_APP.match(/const SAMPLE_TEST_KEYS = (\[[\s\S]*?\]);/)[1].replace(/'/g, '"').replace(/,\s*\]/, ']'));
    expect(sample.length).toBe(5);
    sample.forEach((key) => expect(AR.map((row) => row.key)).toContain(key));
  });
});

describe('the import tool knows Arabic (dev-tools/ingest_gemini_audio_export.cjs)', () => {
  it('reads the 48 Arabic lines from the app, into a bank of its own', () => {
    const ar = ingest.directionLanguage('ar');
    expect([ar.bankFile, ar.language, ar.name]).toEqual(['audio_bank_directions_ar.json', 'ar', 'Arabic']);
    expect(ar.sections).toEqual({ instructions_ar: 'instructions', isolation_ar: 'isolation', teach_lines_ar: 'teach' });
    expect(ar.loadPreset().map((row) => [row.key, row.text])).toEqual(AR.map((row) => [row.key, row.text]));
  });
});

describe('the Arabic draft for a reviewer (docs/packets-word-sounds-directions-ar-draft.md)', () => {
  it('says it is AI-drafted and unreviewed, explains the boy/girl choice, and has every line the app records', () => {
    const doc = read('docs/packets-word-sounds-directions-ar-draft.md');
    expect(doc).toMatch(/AI-drafted/);
    expect(doc).toMatch(/Not yet reviewed by an Arabic speaker/);
    expect(doc).toMatch(/one form for a boy and another for a girl/);
    AR.forEach((row) => expect([row.key, doc.includes('| ' + row.text + ' |')]).toEqual([row.key, true]));
    expect(doc).toContain('--mode=directions --lang=ar --input=<export.json>');
  });
});
