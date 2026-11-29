// Regression test for the 2026-11-29 v1.20 Canvas error report:
// ui_font_library_module.js previously called window.__alloEnsureLazyModule('SyllableTableEn')
// with only 1 argument (missing loaderName and readyKey) for an unregistered module name,
// causing a synchronous 1ms `module-wait/failed` error ("Lazy loader undefined is unavailable.")
// and an unresolved ErrorReporter badge whenever Syllable Breaks loaded the English table.
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const MODULE_PATH = path.join(ROOT, 'ui_font_library_module.js');

function loadFontLibrary() {
  const code = fs.readFileSync(MODULE_PATH, 'utf8');
  window.eval(code);
}

describe('UIFontLibrary English syllable table loader', () => {
  const savedGlobals = {};
  const globalKeys = [
    'AlloModules',
    '__alloLoadPlugin',
    '__alloEnsureLazyModule',
    '__alloIsSyllablesOn',
    '__alloSetSyllables',
    '__alloEnsureSyllableTable',
    '__alloSplitSyllables',
  ];

  beforeEach(() => {
    for (const k of globalKeys) savedGlobals[k] = window[k];
    window.AlloModules = {};
    try { localStorage.removeItem('allo_syllable_breaks'); } catch (_) {}
  });

  afterEach(() => {
    for (const k of globalKeys) {
      if (savedGlobals[k] === undefined) delete window[k];
      else window[k] = savedGlobals[k];
    }
    try { localStorage.removeItem('allo_syllable_breaks'); } catch (_) {}
    document.documentElement.removeAttribute('data-allo-syllables');
    vi.restoreAllMocks();
  });

  it('loads syllable_table_en.js via window.__alloLoadPlugin instead of 1-arg __alloEnsureLazyModule', async () => {
    const ensureLazy = vi.fn(() => Promise.reject(new Error('Lazy loader undefined is unavailable.')));
    const loadPlugin = vi.fn(async (file) => {
      expect(file).toBe('syllable_table_en.js');
      window.AlloModules.SyllableTableEn = {
        lookup: (w) => (w === 'butterfly' ? { parts: ['but', 'ter', 'fly'], check: false } : null),
      };
      return true;
    });
    window.__alloEnsureLazyModule = ensureLazy;
    window.__alloLoadPlugin = loadPlugin;

    const events = [];
    const onChanged = (ev) => events.push(ev.detail);
    window.addEventListener('alloflow:syllables-changed', onChanged);
    try {
      loadFontLibrary();
      window.__alloSetSyllables(true);
      await new Promise((r) => setTimeout(r, 0));

      expect(ensureLazy).not.toHaveBeenCalled();
      expect(loadPlugin).toHaveBeenCalledTimes(1);
      expect(loadPlugin).toHaveBeenCalledWith('syllable_table_en.js');
      // 1 notification from setSyllablesOn(true) + 1 notification after table finishes loading
      expect(events.length).toBeGreaterThanOrEqual(2);
      expect(window.__alloSplitSyllables('butterfly')).toEqual(['but', 'ter', 'fly']);
    } finally {
      window.removeEventListener('alloflow:syllables-changed', onChanged);
    }
  });

  it('allows retry cleanly when __alloLoadPlugin fails or resolves false', async () => {
    const loadPlugin = vi.fn()
      .mockResolvedValueOnce(false)
      .mockImplementationOnce(async () => {
        window.AlloModules.SyllableTableEn = {
          lookup: (w) => (w === 'volcano' ? { parts: ['vol', 'ca', 'no'], check: false } : null),
        };
        return true;
      });
    window.__alloLoadPlugin = loadPlugin;

    loadFontLibrary();
    window.__alloEnsureSyllableTable();
    await new Promise((r) => setTimeout(r, 0));
    expect(loadPlugin).toHaveBeenCalledTimes(1);
    expect(window.AlloModules.SyllableTableEn).toBeUndefined();

    // Second call retries because _syllableTableLoading was cleared on failure
    window.__alloEnsureSyllableTable();
    await new Promise((r) => setTimeout(r, 0));
    expect(loadPlugin).toHaveBeenCalledTimes(2);
    expect(window.__alloSplitSyllables('volcano')).toEqual(['vol', 'ca', 'no']);
  });

  it('keeps ui_font_library_module.js mirrored cleanly and free of 1-arg __alloEnsureLazyModule(SyllableTableEn)', () => {
    const rootBytes = fs.readFileSync(MODULE_PATH);
    const source = rootBytes.toString('utf8');
    expect(source).not.toMatch(/__alloEnsureLazyModule\(\s*['"]SyllableTableEn['"]\s*\)/);
    expect(source).toContain("__alloLoadPlugin('syllable_table_en.js')");

    for (const dir of ['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build']) {
      const mirrorPath = path.join(ROOT, dir, 'ui_font_library_module.js');
      if (fs.existsSync(mirrorPath)) {
        expect(fs.readFileSync(mirrorPath).equals(rootBytes), dir + '/ui_font_library_module.js').toBe(true);
      }
    }
  });
});
