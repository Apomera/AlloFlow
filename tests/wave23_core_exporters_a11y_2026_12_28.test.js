// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const PUBLIC_ROOT = path.join(ROOT, 'desktop', 'web-app', 'public');
const BUILD_ROOT = path.join(ROOT, 'desktop', 'web-app', 'build');
const MODULES_DIR = ['desktop/web-app/node_modules', 'node_modules']
  .map((p) => path.resolve(ROOT, p))
  .find((p) => fs.existsSync(path.resolve(p, 'react')));
if (!MODULES_DIR) throw new Error('wave23_core_exporters_a11y: no vendored React found');

const React = require(path.resolve(MODULES_DIR, 'react'));
const ReactDOM = require(path.resolve(MODULES_DIR, 'react-dom'));
const { createRoot } = require(path.resolve(MODULES_DIR, 'react-dom/client'));
const testUtils = require(path.resolve(MODULES_DIR, 'react-dom/test-utils'));
const act = typeof React.act === 'function' ? React.act : testUtils.act;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const WAVE23_MODULES = [
  'allo_mascots_module.js',
  'allo_provenance_module.js',
  'ui_font_library_module.js',
  'document_exporters_module.js',
  'phase_n_misc_helpers_module.js',
  'text_utility_helpers_module.js',
  'host_handlers_module.js',
];

if (!window.matchMedia) {
  window.matchMedia = () => ({
    matches: false,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
  });
}

function mountNode(element) {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  act(() => { root.render(element); });
  return {
    container,
    rerender(nextEl) { act(() => { root.render(nextEl); }); },
    unmount() {
      act(() => { root.unmount(); });
      container.remove();
    },
  };
}

function runScript(relPath) {
  const src = fs.readFileSync(path.join(ROOT, relPath), 'utf8');
  // eslint-disable-next-line no-new-func
  new Function(src)();
  return src;
}

function assertWcagStyle(styleId) {
  const st = document.getElementById(styleId);
  expect(st, `Expected style element #${styleId}`).toBeTruthy();
  expect(st.textContent).toContain('@media (prefers-reduced-motion: reduce)');
  expect(st.textContent).toContain('@media (forced-colors: active)');
  expect(st.textContent).toContain(':focus-visible');
  expect(st.textContent).toContain('Highlight');
  return st;
}

function assertPoliteLiveRegion(el, expectedTextFragment) {
  expect(el).toBeTruthy();
  expect(el.getAttribute('role')).toBe('status');
  expect(el.getAttribute('aria-live')).toBe('polite');
  expect(el.getAttribute('aria-atomic')).toBe('true');
  if (expectedTextFragment) {
    expect(el.textContent).toContain(expectedTextFragment);
  }
}

describe('Wave 23: Final 7 Core UI & Exporter Modules WCAG 2.2 AA & Polite ARIA Live Parity', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    document.head.innerHTML = '';
    window.React = React;
    globalThis.React = React;
    window.ReactDOM = ReactDOM;
    globalThis.ReactDOM = ReactDOM;
    window.AlloModules = {};
    delete window.AlloMascots;
    delete window.announceToSR;
    delete window.__alloReadingSettings;
    delete window.__alloAnnounceHostStatus;
    try { localStorage.clear(); } catch (_) {}
  });

  afterEach(() => {
    vi.restoreAllMocks();
    delete window.announceToSR;
    delete window.__alloReadingSettings;
    delete window.__alloAnnounceHostStatus;
  });

  it.each(WAVE23_MODULES)('P1. %s parses cleanly, byte-matches mirrors, and declares all 4 WCAG/ARIA pillars', (relPath) => {
    const rootBuf = fs.readFileSync(path.join(ROOT, relPath));
    const pubBuf = fs.readFileSync(path.join(PUBLIC_ROOT, relPath));
    expect(Buffer.compare(rootBuf, pubBuf), `Public mirror drift on ${relPath}`).toBe(0);
    const buildPath = path.join(BUILD_ROOT, relPath);
    if (fs.existsSync(buildPath)) {
      const buildBuf = fs.readFileSync(buildPath);
      expect(Buffer.compare(rootBuf, buildBuf), `Build mirror drift on ${relPath}`).toBe(0);
    }
    const src = rootBuf.toString('utf8');
    expect(() => new vm.Script(src, { filename: relPath })).not.toThrow();
    expect(src).toContain('prefers-reduced-motion');
    expect(src).toMatch(/forced-colors\s*:\s*active/);
    expect(src).toContain(':focus-visible');
    expect(src).toContain('aria-live');
    expect(src).toContain('polite');
  });

  it('P2. All 3 JSX-paired modules stay 100% build-coherent with their *_source.jsx files (0 drift)', () => {
    const out = execFileSync(process.execPath, ['-e', `
      const fs = require('fs');
      const esbuild = require('esbuild');
      const fw = require('./_build_first_wave_view_modules.js');
      const checks = {};
      const pnCompiled = esbuild.transformSync('\\n/* global React */\\n' + fs.readFileSync('phase_n_misc_helpers_source.jsx', 'utf8') + '\\n', {
        loader: 'jsx', format: 'esm', jsxFactory: 'React.createElement', jsxFragment: 'React.Fragment', target: 'es2020'
      }).code.replace(/\\/\\*.*global.*\\*\\/\\n/g, '').trim();
      checks.phase_n_misc_helpers = fs.readFileSync('phase_n_misc_helpers_module.js', 'utf8').includes(pnCompiled);

      const tuCompiled = esbuild.transformSync('\\n/* global React */\\n' + fs.readFileSync('text_utility_helpers_source.jsx', 'utf8') + '\\n', {
        loader: 'jsx', format: 'esm', jsxFactory: 'React.createElement', jsxFragment: 'React.Fragment', target: 'es2020'
      }).code.replace(/\\/\\*.*global.*\\*\\/\\n/g, '').trim();
      checks.text_utility_helpers = fs.readFileSync('text_utility_helpers_module.js', 'utf8').includes(tuCompiled);

      const hhBuilt = fw.buildFirstWaveModule('HostHandlers', fs.readFileSync('host_handlers_source.jsx', 'utf8'));
      checks.host_handlers = hhBuilt === fs.readFileSync('host_handlers_module.js', 'utf8');
      process.stdout.write(JSON.stringify(checks));
    `], { cwd: ROOT, encoding: 'utf8' });
    expect(JSON.parse(out)).toEqual({
      phase_n_misc_helpers: true,
      text_utility_helpers: true,
      host_handlers: true,
    });
  });

  it('M1. allo_mascots_module.js injects WCAG CSS and provides polite aria-live announcements for mascot interactions', () => {
    const srSpy = vi.fn();
    window.announceToSR = srSpy;
    runScript('allo_mascots_module.js');
    assertWcagStyle('allo-mascot-styles');

    const mascots = window.AlloModules.AlloMascotsModule;
    expect(typeof mascots.announceStatus).toBe('function');
    const el = mascots.render('pip', { state: 'win', announcement: 'Pip celebrates your streak!' });
    expect(el).toBeTruthy();
    assertPoliteLiveRegion(document.getElementById('allo-mascot-status'), 'Pip celebrates your streak!');
    expect(srSpy).toHaveBeenCalledWith('Pip celebrates your streak!');

    mascots.announceStatus('Inko switched to calm mode.');
    assertPoliteLiveRegion(document.getElementById('allo-mascot-status'), 'Inko switched to calm mode.');
  });

  it('M2. allo_provenance_module.js injects WCAG CSS and announces provenance Work Story, Process audit, and Checkpoint actions politely', () => {
    const srSpy = vi.fn();
    window.announceToSR = srSpy;
    runScript('allo_provenance_module.js');
    assertWcagStyle('allo-provenance-a11y-css');

    const Prov = window.AlloModules.Provenance;
    expect(typeof Prov.announceStatus).toBe('function');

    // SupportFadePanel polite live status on empty/unavailable model
    const sfMount = mountNode(React.createElement(Prov.SupportFadePanel, {
      model: { ok: false, reason: 'wrong-lens' },
    }));
    try {
      const statusEl = sfMount.container.querySelector('[role="status"][aria-live="polite"]');
      assertPoliteLiveRegion(statusEl, 'submission copy');
    } finally {
      sfMount.unmount();
    }

    // WorkStoryPanel toggle announces politely
    const wsModel = Prov.buildWorkStoryModel({ events: [{ t: 0, type: 'session', action: 'start' }] });
    const wsMount = mountNode(React.createElement(Prov.WorkStoryPanel, { model: wsModel }));
    try {
      const btn = wsMount.container.querySelector('button');
      act(() => { btn.click(); });
      assertPoliteLiveRegion(document.getElementById('allo-provenance-status'), 'Work Story details shown.');
      expect(srSpy).toHaveBeenCalledWith('Work Story details shown.');
    } finally {
      wsMount.unmount();
    }

    // ProcessPanel audit details toggle announces politely
    const ppMount = mountNode(React.createElement(Prov.ProcessPanel, {
      model: {
        present: true,
        summaryLine: '1 session · 5 min · no AlloFlow helpers',
        process: { sessions: 1, activeMinutes: 5, editBuckets: 2, pasteEvents: [] },
        integrity: { verified: true, line: 'Chain verified (2 events).', disclaimer: 'Tamper-evident.' },
      },
    }));
    try {
      const btn = ppMount.container.querySelector('button');
      act(() => { btn.click(); });
      assertPoliteLiveRegion(document.getElementById('allo-provenance-status'), 'Process audit details expanded.');
    } finally {
      ppMount.unmount();
    }
  });

  it('M3. ui_font_library_module.js injects WCAG CSS and announces dyslexia/accessibility font and typography changes politely', () => {
    const srSpy = vi.fn();
    window.announceToSR = srSpy;
    runScript('ui_font_library_module.js');

    const fontStyle = document.getElementById('alloflow-ui-font-library-css');
    expect(fontStyle).toBeTruthy();
    expect(fontStyle.textContent).toContain('@media (prefers-reduced-motion: reduce)');
    expect(fontStyle.textContent).toContain(':focus-visible');

    let state = {
      fontId: 'default',
      baseFontSize: 16,
      lineHeight: 1.6,
      letterSpacing: 0,
      readingTheme: 'default',
      readingThemes: ['default', 'dark', 'highContrast', 'dyslexia'],
      colorOverlay: 'none',
      bionic: false,
      readingRuler: false,
      rulerLines: 3,
      fonts: window.FONT_OPTIONS,
    };
    window.__alloReadingSettings = {
      get: () => state,
      set: (patch) => { state = Object.assign({}, state, patch); },
      subscribe: () => () => {},
    };

    const handle = window.AlloModules.UIFontLibrary.openReadingSettings({});
    expect(handle).toBeTruthy();
    try {
      const rsStyle = document.getElementById('allo-reading-settings-css');
      expect(rsStyle).toBeTruthy();
      expect(rsStyle.textContent).toContain('@media (forced-colors:active)');
      expect(rsStyle.textContent).toContain('@media (prefers-reduced-motion:reduce)');
      expect(rsStyle.textContent).toContain(':focus-visible');

      const fontSel = handle.element.querySelector('select');
      fontSel.value = 'opendyslexic';
      fontSel.dispatchEvent(new Event('change', { bubbles: true }));
      assertPoliteLiveRegion(document.getElementById('allo-ui-font-status'), 'OpenDyslexic');
      assertPoliteLiveRegion(handle.element.querySelector('[data-rs-status="true"]'), 'OpenDyslexic');
      expect(srSpy).toHaveBeenCalledWith(expect.stringContaining('OpenDyslexic'));

      const largerBtn = handle.element.querySelector('button[aria-label="Larger text"]');
      largerBtn.click();
      assertPoliteLiveRegion(document.getElementById('allo-ui-font-status'), 'Text size increased to 17 px.');

      const resetBtn = Array.from(handle.element.querySelectorAll('button')).find((b) => /Reset size/i.test(b.textContent || ''));
      resetBtn.click();
      assertPoliteLiveRegion(document.getElementById('allo-ui-font-status'), 'reset to defaults');
    } finally {
      handle.close(false);
    }
  });

  it('M4. document_exporters_module.js embeds WCAG 2.2 AA & forced-colors CSS into exported HTML/EPUB documents and announces export status politely', () => {
    const srSpy = vi.fn();
    window.announceToSR = srSpy;
    runScript('document_exporters_module.js');

    const Alt = window.AlloModules.AltFormatExports;
    const Nar = window.AlloModules.DocumentNarrationExports;
    expect(typeof Alt.ensureAccessibleHtml).toBe('function');
    expect(typeof Alt.announceStatus).toBe('function');

    // 1. Standalone exported HTML lesson upgrade (idempotent & preserves escaping)
    const sampleLesson = '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Cells &amp; Energy</title></head><body><main><h1>Cells &amp; Energy</h1><p>2 &lt; 3 &amp; 5 &gt; 4</p><a href="#sec-1">Jump</a></main></body></html>';
    const upgraded = Alt.ensureAccessibleHtml(sampleLesson);
    expect(upgraded).toContain('@media (prefers-reduced-motion: reduce)');
    expect(upgraded).toContain('@media (forced-colors: active)');
    expect(upgraded).toContain(':focus-visible');
    expect(upgraded).toContain('Cells &amp; Energy');
    expect(upgraded).toContain('2 &lt; 3 &amp; 5 &gt; 4');
    // Idempotent on second pass
    expect(Alt.ensureAccessibleHtml(upgraded)).toBe(upgraded);

    // 2. EPUB export content.xhtml and nav.xhtml include all 3 WCAG CSS rules and remain valid EPUB XML
    const epub = Alt.epub(sampleLesson, { title: 'Cells & Energy', lang: 'en' });
    expect(epub.validation.valid).toBe(true);
    const contentXhtml = epub.files['OEBPS/content.xhtml'];
    const navXhtml = epub.files['OEBPS/nav.xhtml'];
    for (const xhtml of [contentXhtml, navXhtml]) {
      expect(xhtml).toContain('@media (prefers-reduced-motion: reduce)');
      expect(xhtml).toContain('@media (forced-colors: active)');
      expect(xhtml).toContain(':focus-visible');
      const parsed = new DOMParser().parseFromString(xhtml, 'application/xml');
      expect(parsed.getElementsByTagName('parsererror').length).toBe(0);
    }
    assertPoliteLiveRegion(document.getElementById('allo-document-export-status'), 'EPUB export ready for Cells & Energy.');
    expect(srSpy).toHaveBeenCalledWith('EPUB export ready for Cells & Energy.');

    // 3. Media Overlays nav.xhtml also embeds WCAG CSS and parses as valid XML
    const moNav = Nar.nav('Cells & Energy', 'en', false, [{ id: 'sec-1', level: 1, text: 'Overview' }]);
    expect(moNav).toContain('@media (prefers-reduced-motion: reduce)');
    expect(moNav).toContain('@media (forced-colors: active)');
    expect(moNav).toContain(':focus-visible');
    expect(new DOMParser().parseFromString(moNav, 'application/xml').getElementsByTagName('parsererror').length).toBe(0);

    // 4. Braille BRF export warns politely on omitted characters
    const brf = Alt.braille('<html lang="en"><body><p>Card &hearts;</p></body></html>');
    expect(brf.dropped).toBeGreaterThanOrEqual(1);
    const statusEl = document.getElementById('allo-document-export-status');
    assertPoliteLiveRegion(statusEl, 'omitted character');
    expect(statusEl.getAttribute('data-allo-export-level')).toBe('warning');
  });

  it('M5. phase_n_misc_helpers_module.js injects WCAG CSS and announces status politely', () => {
    const srSpy = vi.fn();
    window.announceToSR = srSpy;
    runScript('phase_n_misc_helpers_module.js');
    assertWcagStyle('allo-phase-n-a11y-css');

    const PhaseN = window.AlloModules.PhaseNHelpers;
    expect(typeof PhaseN.announceStatus).toBe('function');
    PhaseN.announceStatus('Reading level analysis complete.');
    assertPoliteLiveRegion(document.getElementById('allo-phase-n-status'), 'Reading level analysis complete.');
    expect(srSpy).toHaveBeenCalledWith('Reading level analysis complete.');
  });

  it('M6. text_utility_helpers_module.js injects WCAG CSS and announces glossary/word-search actions politely', () => {
    const srSpy = vi.fn();
    window.announceToSR = srSpy;
    runScript('text_utility_helpers_module.js');
    assertWcagStyle('allo-text-utility-a11y-css');

    const TU = window.AlloModules.TextUtilityHelpers;
    expect(typeof TU.announceStatus).toBe('function');

    // generateWordSearch announces politely when generating
    const setGameData = vi.fn();
    TU.generateWordSearch('English', {
      generatedContent: {
        id: 'g1',
        type: 'glossary',
        data: [
          { term: 'Photosynthesis', def: 'Process plants use to make food from light.' },
          { term: 'Chloroplast', def: 'Cell structure where photosynthesis happens.' },
        ],
      },
      setGameData,
      setGameMode: vi.fn(),
      setSelectedLetters: vi.fn(),
      setFoundWords: vi.fn(),
      setShowWordSearchAnswers: vi.fn(),
      setGeneratedContent: vi.fn(),
      setHistory: vi.fn(),
      addToast: vi.fn(),
      t: (k) => k,
    });
    expect(setGameData).toHaveBeenCalled();
    assertPoliteLiveRegion(document.getElementById('allo-text-utility-status'), 'Word search generated');
    expect(srSpy).toHaveBeenCalledWith(expect.stringContaining('Word search generated'));

    // GlossaryTermSpan announces term definition on click
    const m = mountNode(React.createElement(TU.GlossaryTermSpan, {
      item: { term: 'Mitosis', def: 'Cell division into two identical cells.' },
      leveledTextLanguage: 'English',
    }, 'Mitosis'));
    try {
      const span = m.container.querySelector('.allo-glossary-term');
      expect(span).toBeTruthy();
      act(() => { span.click(); });
      assertPoliteLiveRegion(document.getElementById('allo-text-utility-status'), 'Mitosis: Cell division');
    } finally {
      m.unmount();
    }
  });

  it('M7. host_handlers_module.js injects WCAG CSS, embeds WCAG rules in printable HTML, and announces actions politely', () => {
    const srSpy = vi.fn();
    window.announceToSR = srSpy;
    runScript('host_handlers_module.js');
    assertWcagStyle('allo-host-handlers-a11y-css');

    expect(typeof window.__alloAnnounceHostStatus).toBe('function');
    let writtenHtml = '';
    const openSpy = vi.spyOn(window, 'open').mockImplementation(() => ({
      document: {
        open() {},
        write(s) { writtenHtml += s; },
        close() {},
      },
      focus() {},
      print() {},
      close() {},
    }));

    const handlers = window.AlloModules.HostHandlers({
      t: (k) => k,
      addToast: vi.fn(),
      gameData: {
        grid: [['C', 'A', 'T'], ['D', 'O', 'G']],
        words: ['CAT', 'DOG'],
        solutions: ['0-0', '0-1', '0-2'],
        isRtl: false,
      },
    });
    handlers.handlePrintGame(false);
    expect(openSpy).toHaveBeenCalled();
    expect(writtenHtml).toContain('@media (prefers-reduced-motion: reduce)');
    expect(writtenHtml).toContain('@media (forced-colors: active)');
    expect(writtenHtml).toContain(':focus-visible');
    assertPoliteLiveRegion(document.getElementById('allo-host-handlers-status'), 'Prepared printable word search.');
    expect(srSpy).toHaveBeenCalledWith('Prepared printable word search.');
  });

  it('G1. Global check: 0 remaining manifest-tracked non-STEM UI modules (20+ UI element markers) missing rm/fc/fv/aria-live', () => {
    const anti = fs.readFileSync(path.join(ROOT, 'AlloFlowANTI.txt'), 'utf8');
    const anchor = anti.indexOf('const _alloBrowserDeliveryManifest =');
    expect(anchor).toBeGreaterThan(0);
    const open = anti.indexOf('{', anti.indexOf('const manifest =', anchor));
    let depth = 0;
    let end = -1;
    for (let i = open; i < anti.length; i++) {
      if (anti[i] === '{') depth++;
      else if (anti[i] === '}') {
        depth--;
        if (depth === 0) { end = i + 1; break; }
      }
    }
    const manifest = JSON.parse(anti.slice(open, end));
    const reUiElem = /React\.createElement|document\.createElement|createElement\s*\(/g;
    const excluded = new Set([
      'test_prep_hub_module.js',
      'allopedia_k3_articles.js',
      'packets_results_reader.js',
      'packets_sel_scope_sequence.js',
      'word_sounds_take_home_loader.js',
    ]);
    const missing = [];
    for (const rel of Object.keys(manifest.assets || {})) {
      if (rel.startsWith('stem_lab/') || rel.includes('/') || !rel.endsWith('.js') || excluded.has(rel)) continue;
      const abs = path.join(ROOT, rel);
      if (!fs.existsSync(abs)) continue;
      const src = fs.readFileSync(abs, 'utf8');
      const hits = (src.match(reUiElem) || []).length;
      if (hits < 20) continue;
      const rm = src.includes('prefers-reduced-motion');
      const fc = /forced-colors\s*:\s*active/.test(src);
      const fv = src.includes(':focus-visible');
      const al = /aria-live/.test(src);
      if (!rm || !fc || !fv || !al) {
        missing.push({ rel, hits, rm, fc, fv, al });
      }
    }
    expect(missing).toEqual([]);
  });
});
