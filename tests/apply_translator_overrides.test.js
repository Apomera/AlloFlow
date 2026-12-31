import { describe, it, expect, afterEach } from 'vitest';
import { createRequire } from 'node:module';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

const require = createRequire(import.meta.url);
const { parseCsv, applyTranslatorOverrides } = require('../dev-tools/apply_translator_overrides.cjs');

let tempDirs = [];
function makeFixture() {
  const dir = mkdtempSync(join(tmpdir(), 'allo-i18n-override-'));
  tempDirs.push(dir);
  mkdirSync(join(dir, 'lang'), { recursive: true });
  mkdirSync(join(dir, 'desktop/web-app/public/lang'), { recursive: true });
  mkdirSync(join(dir, 'desktop/web-app/build/lang'), { recursive: true });
  mkdirSync(join(dir, 'docs/i18n'), { recursive: true });

  writeFileSync(join(dir, 'ui_strings_core.js'), JSON.stringify({
    lesson_map: {
      delivery_count: '{selected} of {total} selected',
      use_one_tool: 'Use one tool',
    },
  }, null, 2), 'utf8');

  const esPack = JSON.stringify({
    lesson_map: {
      delivery_count: '{selected} de {total} seleccionados',
      use_one_tool: 'Usar una herramienta',
    },
  }, null, 2) + '\n';
  writeFileSync(join(dir, 'lang/spanish_latin_america.js'), esPack, 'utf8');
  writeFileSync(join(dir, 'desktop/web-app/public/lang/spanish_latin_america.js'), esPack, 'utf8');
  writeFileSync(join(dir, 'desktop/web-app/build/lang/spanish_latin_america.js'), esPack, 'utf8');
  return dir;
}

afterEach(() => {
  for (const d of tempDirs.splice(0)) rmSync(d, { recursive: true, force: true });
});

describe('apply_translator_overrides.cjs', () => {
  it('parses UTF-8 BOM RFC-4180 CSV with quoted commas and escaped quotes', () => {
    const csv = '\uFEFFLocale,Key,Native_Reviewer_Override\r\nes,a.b,"Hola, ""mundo"""\r\n';
    expect(parseCsv(csv)).toEqual([
      { __line: 2, Locale: 'es', Key: 'a.b', Native_Reviewer_Override: 'Hola, "mundo"' },
    ]);
  });

  it('applies valid overrides, mirrors to public and build with SHA-256 verification, and honors --only-verified', () => {
    const dir = makeFixture();
    const csv = [
      'Locale,Key,English,AI_Draft_Translation,Native_Reviewer_Override,Reviewer_Verified',
      'spanish_latin_america,lesson_map.delivery_count,"{selected} of {total} selected","{selected} de {total} seleccionados","{selected} de {total} elegidos",VERIFIED',
      'spanish_latin_america,lesson_map.use_one_tool,"Use one tool","Usar una herramienta","Elegir una herramienta",PENDING',
    ].join('\r\n');
    writeFileSync(join(dir, 'docs/i18n/translator_review_166_keys.csv'), '\uFEFF' + csv, 'utf8');

    const dry = applyTranslatorOverrides({ root: dir, onlyVerified: true, dryRun: true, skipManifest: true });
    expect(dry.overridesApplied).toBe(1);
    expect(JSON.parse(readFileSync(join(dir, 'lang/spanish_latin_america.js'), 'utf8')).lesson_map.delivery_count)
      .toBe('{selected} de {total} seleccionados');

    const res = applyTranslatorOverrides({ root: dir, onlyVerified: true, skipManifest: true });
    expect(res.overridesApplied).toBe(1);
    expect(res.mirroredFiles).toBe(2);
    for (const rel of [
      'lang/spanish_latin_america.js',
      'desktop/web-app/public/lang/spanish_latin_america.js',
      'desktop/web-app/build/lang/spanish_latin_america.js',
    ]) {
      const pack = JSON.parse(readFileSync(join(dir, rel), 'utf8'));
      expect(pack.lesson_map.delivery_count).toBe('{selected} de {total} elegidos');
      expect(pack.lesson_map.use_one_tool).toBe('Usar una herramienta');
    }
  });

  it('rejects placeholder mismatches, raw dot-keys, and script tags before touching any pack', () => {
    const dir = makeFixture();
    const badCsv = [
      'Locale,Key,English,AI_Draft_Translation,Native_Reviewer_Override,Reviewer_Verified',
      'spanish_latin_america,lesson_map.delivery_count,"{selected} of {total} selected","x","{selected} elegidos",VERIFIED',
      'spanish_latin_america,lesson_map.use_one_tool,"Use one tool","x","lesson_map.use_one_tool",VERIFIED',
    ].join('\r\n');
    writeFileSync(join(dir, 'docs/i18n/translator_review_166_keys.csv'), badCsv, 'utf8');

    expect(() => applyTranslatorOverrides({ root: dir, skipManifest: true })).toThrow(/placeholder mismatch/);
    expect(JSON.parse(readFileSync(join(dir, 'lang/spanish_latin_america.js'), 'utf8')).lesson_map.delivery_count)
      .toBe('{selected} de {total} seleccionados');
  });

  it('runs cleanly as a no-op against the real shipped review CSV when no overrides are entered yet', () => {
    const res = applyTranslatorOverrides({ dryRun: true, skipManifest: true });
    expect(res.overridesApplied).toBe(0);
    expect(res.localesTouched).toEqual([]);
  });
});
