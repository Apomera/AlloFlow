// 2026-12-09: Lingala, Kinyarwanda, Kirundi and Pashto were first in the student's file only (packets_station_bilingual.js).
// Their directions are now in every per-language table the printed sheets, Word copies, family notes and student
// screens read, in the language lists that accept a code, and in the pickers. The "file only" note is gone.
import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync, readdirSync } from 'node:fs';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const SB = require('../packets_station_bilingual.js');
const NEW = ['ln', 'rw', 'rn', 'ps'];
const BS = String.fromCharCode(92);

function tableText(src, name) {
  const m = new RegExp('(?:var|const|let)\\s+' + name + '\\s*=\\s*\\{').exec(src);
  if (!m) return null;
  let i = m.index + m[0].length - 1, depth = 0, q = null;
  for (; i < src.length; i++) {
    const c = src[i];
    if (q) { if (c === BS) { i++; continue; } if (c === q) q = null; continue; }
    if (c === "'" || c === '"' || c === '`') { q = c; continue; }
    if (c === '{') depth++;
    else if (c === '}') { depth--; if (depth === 0) break; }
  }
  return src.slice(m.index, i + 1);
}
const count = (text, code) => (text.match(new RegExp('\\n\\s+' + code + ': ', 'g')) || []).length;

const TABLES = [
  ['packets_docx.js', 'BILINGUAL_DIRECTIONS_COPY'],
  ['packets_docx.js', 'FAMILY_SUMMARY_COPY'],
  ['packets_handoff.js', 'FAMILY_SUMMARY_COPY'],
  ['packets_handoff.js', 'BILINGUAL_PRINT_DIRECTIONS'],
  ['packets-print-cards.js', 'WS_BILINGUAL_FALLBACK'],
  ['packets-present-export.js', 'PRESENT_BI_DIRS'],
  ['packets-results.js', 'REPORT_FAMILY_PREVIEW'],
  ['packets-choice.js', 'WS_BILINGUAL_FALLBACK'],
  ['packets-compile.js', 'WS_BILINGUAL_FALLBACK'],
  ['packets-life-skills.js', 'WS_BILINGUAL_FALLBACK'],
  ['packets-manipulatives.js', 'WS_BILINGUAL_FALLBACK'],
  ['packets-maze.js', 'WS_BILINGUAL_FALLBACK'],
  ['packets-stem-lab.js', 'WS_BILINGUAL_FALLBACK'],
  ['packets-packs.js', 'BILINGUAL_FALLBACK'],
  ['packets-sel.js', 'SEL_BILINGUAL_FALLBACK'],
  ['packets-symbol-runner.js', 'SR_BILINGUAL_FALLBACK'],
  ['packets-read-along.js', 'RA_CORNELL_BILINGUAL'],
  ['packet_cat_builder.js', 'CAT_BI_PACKS'],
  ['packet_sound_check_builder.js', 'SC_BI_PACKS'],
  ['packets-open.js', 'HOME_LANG_NAMES'],
  ['packets-verify.js', 'HOME_LANG_NAMES'],
  ['packets_verify_core.js', 'HOME_LANG_NAMES'],
  ['packets_starter_packs.js', 'PACK_LANG_SEARCH_TERMS'],
];

describe('Lingala, Kinyarwanda, Kirundi and Pashto in the paper copies too', () => {
  it('every per-language table has them wherever it has Farsi', () => {
    for (const [file, name] of TABLES) {
      const text = tableText(readFileSync(file, 'utf8'), name);
      expect(text, file + ' ' + name).toBeTruthy();
      const fa = count(text, 'fa');
      expect(fa, file + ' ' + name).toBeGreaterThan(0);
      for (const code of NEW) expect(count(text, code), file + ' ' + name + ' ' + code).toBe(fa);
    }
  });

  it('the language lists accept them and the pickers offer them', () => {
    const lists = [
      ['packets-choice.js', 'WS_BILINGUAL_CODES'], ['packets-compile.js', 'WS_BILINGUAL_CODES'],
      ['packets-life-skills.js', 'WS_BILINGUAL_CODES'], ['packets-manipulatives.js', 'WS_BILINGUAL_CODES'],
      ['packets-maze.js', 'WS_BILINGUAL_CODES'], ['packets-print-cards.js', 'WS_BILINGUAL_CODES'],
      ['packets-stem-lab.js', 'WS_BILINGUAL_CODES'], ['packets-make.js', 'SHARED_BI_LANGS'],
      ['packets-read-along.js', 'SHARED_BI_LANGS'], ['packets-packs.js', 'BILINGUAL_CODES'],
      ['packets-symbol-runner.js', 'SUPPORTED_HOME_LANGS'],
    ];
    for (const [file, name] of lists) {
      const line = new RegExp('var ' + name + ' = \\[([^\\]]*)\\]').exec(readFileSync(file, 'utf8'));
      expect(line, file).toBeTruthy();
      for (const code of NEW) expect(line[1], file + ' ' + code).toContain("'" + code + "'");
    }
    const selects = [
      ['packets-cat.html', 'cat-lang'], ['packets-sound-check.html', 'sc-lang'], ['packets-check.html', 'f-ps-lang'],
      ['packets-packs.html', 'f-packs-lang'], ['packets-results.html', 'f-report-lang'],
    ];
    for (const [file, id] of selects) {
      const d = new JSDOM(readFileSync(file, 'utf8')).window.document;
      const values = Array.from(d.querySelectorAll('#' + id + ' option')).map((o) => o.value);
      for (const code of NEW) expect(values, file + ' ' + code).toContain(code);
    }
  });

  it('the CAT and Sound Check student screens quote their own slower-button label', () => {
    const cat = tableText(readFileSync('packet_cat_builder.js', 'utf8'), 'CAT_BI_PACKS');
    const packs = new Function('return ' + cat.replace(/^[^=]*=\s*/, ''))();
    for (const code of NEW) {
      expect(packs[code].code).toBe(code);
      expect(packs[code].runNote, code).toContain(packs[code].slower);
    }
    expect(packs.ps.dir).toBe('rtl');
  });

  it('no Packets file still lets through only the first ten codes, or decides right-to-left without Pashto', () => {
    const files = readdirSync('.').filter((f) => /^packets?[-_].*\.js$/.test(f) && f !== 'packets_l1_phonology.js' && f !== 'packets_followup.js');
    expect(files.length).toBeGreaterThan(40);
    for (const f of files) {
      const src = readFileSync(f, 'utf8');
      expect(src, f).not.toMatch(/\((?:es\|pt\|fr\|ar\|vi\|zh|es\|fr\|zh\|ar\|vi\|pt)\|so\|ht\|sw\|fa\)/);
      for (const line of src.split('\n')) {
        if (/=== ?'fa'/.test(line) && /=== ?'ar'/.test(line) && /rtl/i.test(line)) expect(line, f).toMatch(/=== ?'ps'/);
      }
    }
  });

  it('the printed directions box keeps all four, and Pashto reads right to left', () => {
    const H = require('../packets_handoff.js');
    const d = new JSDOM('<div id="h"></div>').window.document;
    d.getElementById('h').innerHTML = H.renderBilingualDirectionsHtml(['es', 'ln', 'rw', 'rn', 'ps'], 'general');
    const boxes = Array.from(d.querySelectorAll('.ws-bilingual-box'));
    expect(boxes.map((b) => b.getAttribute('lang'))).toEqual(['es', 'ln', 'rw', 'rn', 'ps']);
    expect(boxes.map((b) => b.getAttribute('dir'))).toEqual(['ltr', 'ltr', 'ltr', 'ltr', 'rtl']);
    expect(boxes[4].textContent).toContain(H.BILINGUAL_PRINT_DIRECTIONS.general.ps.heading);
  });

  it('the preview no longer says printed sheets leave them out', () => {
    expect(SB.STUDENT_FILE_ONLY_LANGUAGES).toBeUndefined();
    expect(SB.studentFileOnlyNote).toBeUndefined();
    const d = new JSDOM('<div id="host"></div>').window.document;
    const host = d.getElementById('host');
    SB.renderBilingualPreview(d, host, ['es', 'ps', 'ln']);
    expect(host.querySelector('[data-bi-file-only]')).toBeNull();
    expect(host.textContent).not.toMatch(/English only/);
  });
});
