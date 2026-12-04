import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const REPO = process.cwd().replace(/\\/g, '/');
const { JSDOM } = createRequire(REPO + '/package.json')('jsdom');

const factories = {};
const cleanups = [];

beforeAll(() => {
  new Function(readFileSync(REPO + '/ui_font_library_module.js', 'utf8'))();
  for (const [lane, file] of [['source', 'export_source.jsx'], ['runtime', 'export_module.js']]) {
    delete window.AlloModules.Export;
    new Function(readFileSync(REPO + '/' + file, 'utf8'))();
    factories[lane] = window.AlloModules.createExport;
  }
});

afterEach(() => {
  cleanups.splice(0).reverse().forEach(fn => fn());
  document.documentElement.removeAttribute('lang');
  document.documentElement.removeAttribute('dir');
  delete window.__alloReadingSettings;
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const SAMPLE = {
  id: 'g-wave8',
  type: 'glossary',
  title: 'Plant Science',
  data: [
    { entryId: 'leaf', term: 'Leaf', def: 'A plant part that makes food.', translations: { Spanish: 'Hoja: Parte de la planta.' } },
    { entryId: 'root', term: 'Root', def: 'The part under the ground.', translations: { Spanish: 'Raíz: Parte bajo tierra.' } },
    { entryId: 'stem', term: 'Stem', def: 'Supports the plant and carries water.', translations: { Spanish: 'Tallo: Sostiene la planta.' } },
  ],
  karaokeAudio: {
    format: 'per-entry',
    version: 4,
    legacy: {},
    entries: {
      a: { identity: { identityVersion: 4, adapterId: 'alloflow.glossary.read-aloud', scopeId: 'main', segmentId: 'entry/leaf/term', spokenText: 'Leaf' }, audio: 'UklGRiQAAABXQVZF', mime: 'audio/wav' },
      b: { identity: { identityVersion: 4, adapterId: 'alloflow.glossary.read-aloud', scopeId: 'main', segmentId: 'entry/leaf/definition', spokenText: 'A plant part that makes food.' }, audio: 'UklGRiQAAABXQVZF', mime: 'audio/wav' },
    },
  },
};

function exportHtml(lane, { content = SAMPLE, locale = 'en', includeAudio = true } = {}) {
  document.documentElement.lang = locale;
  document.documentElement.dir = locale === 'ar' ? 'rtl' : 'ltr';
  let html = '';
  vi.stubGlobal('Blob', class { constructor(parts) { html = parts.join(''); } });
  vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:wave8');
  vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
  const api = factories[lane]({
    liveRef: { current: { generatedContent: content, t: k => k, addToast: () => {} } },
    escapeXml: s => String(s),
  });
  api.handleExportFlashcards('standard', { includeAudio, useReadingSettings: false });
  return html;
}

function openExportedDom(html) {
  const audioInstances = [];
  const dom = new JSDOM(html, {
    runScripts: 'dangerously',
    beforeParse(win) {
      win.Audio = class MockAudio {
        constructor(src) {
          this.src = src;
          this.paused = true;
          this.listeners = {};
          audioInstances.push(this);
        }
        addEventListener(ev, fn) { (this.listeners[ev] = this.listeners[ev] || []).push(fn); }
        play() { this.paused = false; return Promise.resolve(); }
        pause() { this.paused = true; }
      };
    },
  });
  cleanups.push(() => dom.window.close());
  return { win: dom.window, doc: dom.window.document, audioInstances };
}

describe.each(['source', 'runtime'])('Wave 8: Standalone Exported Flashcard HTML (%s)', (lane) => {
  it('preserves strict CSP, Print-first toolbar contract, and rem-only CSS font sizes', () => {
    const html = exportHtml(lane);
    expect(html).toContain("default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline';");
    expect(html).toContain('<meta name="referrer" content="no-referrer">');

    const { doc } = openExportedDom(html);
    expect(doc.querySelector('.no-print button').textContent).toBe('Print');
    const rules = [...doc.styleSheets].flatMap(sheet => [...sheet.cssRules]).filter(r => r.style);
    const badSizes = rules
      .filter(r => r.style.fontSize && r.selectorText !== 'html' && r.selectorText !== '.language-alias')
      .filter(r => !/rem$/.test(r.style.fontSize))
      .map(r => [r.selectorText, r.style.fontSize]);
    expect(badSizes).toEqual([]);
  });

  it('cycles Light -> Warm -> Dark -> Light themes and clears B&W when entering Warm or Dark', () => {
    const html = exportHtml(lane);
    const { doc } = openExportedDom(html);
    const themeBtn = doc.querySelector('[data-fc-action="cycle-theme"]');
    const bwBtn = doc.querySelector('[data-fc-action="toggle-bw"]');
    expect(themeBtn).toBeTruthy();

    bwBtn.click();
    expect(doc.body.classList.contains('fc-bw')).toBe(true);

    themeBtn.click();
    expect(doc.body.getAttribute('data-fc-theme')).toBe('warm');
    expect(doc.body.classList.contains('fc-bw')).toBe(false);
    expect(themeBtn.textContent).toContain('Warm');

    themeBtn.click();
    expect(doc.body.getAttribute('data-fc-theme')).toBe('dark');
    expect(themeBtn.textContent).toContain('Dark');

    themeBtn.click();
    expect(doc.body.getAttribute('data-fc-theme')).toBeNull();
    expect(themeBtn.textContent).toContain('Light');
  });

  it('supports single-card Focus Study Mode with Space flip, RTL-aware arrow nav, 1/2 rating, P audio, and Escape exit', () => {
    const html = exportHtml(lane, { locale: 'en', includeAudio: true });
    const { win, doc, audioInstances } = openExportedDom(html);
    const focusBtn = doc.querySelector('[data-fc-action="study-mode"]');
    const focusBar = doc.querySelector('[data-fc-focus-bar]');
    const counter = doc.querySelector('[data-fc-counter]');
    expect(focusBar.hidden).toBe(true);

    // Enter Focus Study Mode
    focusBtn.click();
    expect(doc.body.classList.contains('fc-focus-mode')).toBe(true);
    expect(focusBtn.getAttribute('aria-pressed')).toBe('true');
    expect(focusBar.hidden).toBe(false);
    expect(counter.textContent).toBe('Card 1 of 3');

    const active1 = doc.querySelector('.card-container.fc-active');
    expect(active1).toBeTruthy();
    expect(active1.classList.contains('fc-back-hidden')).toBe(true);
    expect(active1.classList.contains('fc-front-hidden')).toBe(false);

    // Space flips to back
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true }));
    expect(active1.classList.contains('fc-front-hidden')).toBe(true);
    expect(active1.classList.contains('fc-back-hidden')).toBe(false);

    // P plays visible back audio clip and marks playing state
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'p', bubbles: true, cancelable: true }));
    expect(audioInstances.length).toBe(1);
    const playingBtn = active1.querySelector('[data-card-audio][data-audio-playing="true"]');
    expect(playingBtn).toBeTruthy();
    expect(playingBtn.getAttribute('aria-pressed')).toBe('true');

    // Pressing 1 marks card Known and updates mastery progress
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: '1', bubbles: true, cancelable: true }));
    expect(active1.getAttribute('data-fc-status')).toBe('known');
    expect(doc.querySelector('[data-fc-progress]').getAttribute('aria-valuenow')).toBe('33');

    // ArrowRight moves to Card 2 of 3 (front-side up)
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
    expect(counter.textContent).toBe('Card 2 of 3');
    const active2 = doc.querySelector('.card-container.fc-active');
    expect(active2).not.toBe(active1);
    expect(active2.classList.contains('fc-back-hidden')).toBe(true);

    // Pressing 2 marks card Needs Practice
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: '2', bubbles: true, cancelable: true }));
    expect(active2.getAttribute('data-fc-status')).toBe('needs-practice');

    // Escape exits Focus Mode
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    expect(doc.body.classList.contains('fc-focus-mode')).toBe(false);
    expect(focusBar.hidden).toBe(true);
  });

  it('reverses ArrowLeft/ArrowRight navigation in RTL locales and shows smart empty-filter & 100% mastery banners', () => {
    const html = exportHtml(lane, { locale: 'ar', includeAudio: false });
    const { win, doc } = openExportedDom(html);
    expect(doc.documentElement.dir).toBe('rtl');

    // Filter to Known when 0 cards are known -> empty-filter banner with Show all cards
    doc.querySelector('[data-fc-filter="known"]').click();
    const emptyBox = doc.querySelector('[data-fc-empty]');
    expect(emptyBox.hidden).toBe(false);
    expect(doc.querySelector('[data-fc-empty-msg]').textContent).toContain('No cards marked Known yet');
    doc.querySelector('[data-fc-reset-filter="true"]').click();
    expect(emptyBox.hidden).toBe(true);

    // Enter Focus Study Mode: in RTL, ArrowLeft advances to Card 2
    doc.querySelector('[data-fc-action="study-mode"]').click();
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true, cancelable: true }));
    expect(doc.querySelector('[data-fc-counter]').textContent).toBe('Card 2 of 3');

    // Mark all 3 cards Known -> 100% progress & celebration banner
    doc.querySelectorAll('.card-container [data-card-study="known"]').forEach(btn => btn.click());
    expect(doc.querySelector('[data-fc-progress]').getAttribute('aria-valuenow')).toBe('100');
    const completeBanner = doc.querySelector('[data-fc-complete]');
    expect(completeBanner.hidden).toBe(false);
    expect(completeBanner.textContent).toContain('All 3 cards mastered!');

    // Filter to Needs Practice at 100% mastery -> celebratory empty message
    doc.querySelector('[data-fc-filter="needs-practice"]').click();
    expect(emptyBox.hidden).toBe(false);
    expect(doc.querySelector('[data-fc-empty-msg]').textContent).toContain('Every card is mastered');
  });
});
