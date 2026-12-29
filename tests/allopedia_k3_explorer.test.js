// @vitest-environment jsdom
import { describe, it, expect, beforeAll, afterEach } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(__dirname, '..');
const MODULES_DIR = path.resolve(ROOT, 'desktop/web-app/node_modules');
const allopedia = require(path.join(ROOT, 'allopedia_k3_articles.js'));
const axe = require('axe-core');

let React, ReactDOMClient, act, ReadingLibrary;

beforeAll(() => {
  React = require(path.resolve(MODULES_DIR, 'react'));
  ReactDOMClient = require(path.resolve(MODULES_DIR, 'react-dom/client'));
  ({ act } = require(path.resolve(MODULES_DIR, 'react-dom/test-utils')));
  global.IS_REACT_ACT_ENVIRONMENT = true;
  global.React = window.React = React;
  window.AlloPediaK3 = allopedia;
  if (!global.requestAnimationFrame) global.requestAnimationFrame = () => 0;
  if (!global.cancelAnimationFrame) global.cancelAnimationFrame = () => {};
  window.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ books: [] }) });
  loadAlloModule('reading_library_module.js');
  ReadingLibrary = window.AlloModules.ReadingLibrary;
});

let root, host;
afterEach(async () => {
  if (root) {
    await act(async () => { root.unmount(); });
    root = null;
  }
  if (host) { host.remove(); host = null; }
  delete window.AlloSpeechPlayer;
});

describe('PebbleGo Parity — AlloPedia K–3 Visual Nonfiction Explorer', () => {
  it('ships 40 original K–2 nonfiction articles across 5 categories (8 each) with 5 tabs, 3 glossary words, citations, and zero-script printable Mini Fact Sheets', () => {
    const cats = allopedia.listCategories();
    expect(cats).toHaveLength(5);
    expect(cats.map((c) => c.id)).toEqual(['animals', 'maine', 'science', 'biographies', 'communities']);

    const all = allopedia.listArticles();
    expect(all).toHaveLength(40);
    const ids = new Set();
    for (const c of cats) {
      const subset = allopedia.listArticles(c.id);
      expect(subset, `category ${c.id}`).toHaveLength(8);
    }
    for (const a of all) {
      expect(ids.has(a.id), `duplicate id ${a.id}`).toBe(false);
      ids.add(a.id);
      expect(a.tabs).toHaveLength(5);
      for (const t of a.tabs) {
        expect(t.label.length).toBeGreaterThan(2);
        expect(t.text.length).toBeGreaterThan(30);
      }
      expect(a.glossary).toHaveLength(3);
      for (const g of a.glossary) {
        expect(g.word.length).toBeGreaterThan(1);
        expect(g.definition.length).toBeGreaterThan(10);
      }
      expect(a.handsOnActivity.length).toBeGreaterThan(15);
      expect(allopedia.formatCitation(a, 2026)).toContain(`"${a.title}." AlloPedia K-3 Explorer`);
    }

    const factHtml = allopedia.buildMiniFactSheetHtml('american-lobster', { year: 2026 });
    expect(factHtml).toContain("script-src 'none'");
    expect(factHtml).toContain("connect-src 'none'");
    expect(factHtml).not.toMatch(/<script\b/i);
    expect(factHtml).toContain('American Lobster');
    expect(factHtml).toContain('Words to Know');
    expect(factHtml).toContain('Accessed 2026.');
  });

  it('supports zero-typing picture navigation, 5-tab keyboard switching, on-device local speech, glossary popovers, citation copy, and passes axe-core WCAG checks', async () => {
    const spoken = [];
    window.AlloSpeechPlayer = {
      speak: (text, opts) => spoken.push({ text, opts }),
      stop: () => {},
    };
    const saved = [];
    const origCreateObj = window.URL.createObjectURL;
    const origRevoke = window.URL.revokeObjectURL;
    const blobs = new Map();
    window.URL.createObjectURL = (blob) => { const u = 'blob:ap-' + blobs.size; blobs.set(u, blob); return u; };
    window.URL.revokeObjectURL = () => {};
    const origAnchorClick = window.HTMLAnchorElement.prototype.click;
    window.HTMLAnchorElement.prototype.click = function () {
      if (this.download && blobs.has(this.href)) saved.push({ name: this.download, blob: blobs.get(this.href) });
    };

    try {
      host = document.createElement('div');
      document.body.appendChild(host);
      root = ReactDOMClient.createRoot(host);
      await act(async () => {
        root.render(React.createElement(ReadingLibrary, {
          isOpen: true,
          onClose: () => {},
          addToast: () => {},
          isTeacherMode: false,
        }));
      });

      // Open K-3 AlloPedia via zero-typing header button
      const openBtn = host.querySelector('[data-testid="allopedia-k3-btn"]');
      expect(openBtn).toBeTruthy();
      await act(async () => { openBtn.click(); });

      // 5 visual category tiles rendered
      const catTiles = host.querySelectorAll('[data-allopedia-category]');
      expect(catTiles).toHaveLength(5);

      // Click Maine & Local Places
      await act(async () => {
        host.querySelector('[data-allopedia-category="maine"]').click();
      });
      const maineCards = host.querySelectorAll('[data-allopedia-article]');
      expect(maineCards).toHaveLength(8);

      // Click American Lobster
      await act(async () => {
        host.querySelector('[data-allopedia-article="american-lobster"]').click();
      });
      const tabs = host.querySelectorAll('[role="tab"]');
      expect(tabs).toHaveLength(5);
      expect(tabs[0].getAttribute('aria-selected')).toBe('true');

      // Keyboard ArrowRight switches tab 0 -> tab 1 (Habitat)
      await act(async () => {
        tabs[0].dispatchEvent(new window.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
      });
      expect(host.querySelectorAll('[role="tab"]')[1].getAttribute('aria-selected')).toBe('true');
      expect(host.querySelector('#allopedia-tabpanel').textContent).toContain('Casco Bay');

      // Read Tab Aloud triggers localOnly on-device speech
      await act(async () => {
        host.querySelector('[data-testid="allopedia-read-aloud"]').click();
      });
      expect(spoken.length).toBe(1);
      expect(spoken[0].opts).toMatchObject({ language: 'English', localOnly: true });
      expect(spoken[0].text).toContain('American Lobster');

      // Tap a glossary word pill to reveal definition
      const wordBtn = [...host.querySelectorAll('section[aria-label="Words to know"] button')].find((b) => b.textContent === 'exoskeleton');
      expect(wordBtn).toBeTruthy();
      await act(async () => { wordBtn.click(); });
      expect(host.querySelector('[data-testid="allopedia-glossary-card"]').textContent).toContain('hard shell');

      // Copy Citation & Download Mini Fact Sheet
      await act(async () => { host.querySelector('[data-testid="allopedia-copy-citation"]').click(); });
      expect(host.querySelector('[data-testid="allopedia-citation-text"]').textContent).toContain('American Lobster');
      await act(async () => { host.querySelector('[data-testid="allopedia-download-sheet"]').click(); });
      expect(saved.some((s) => s.name === 'allopedia-american-lobster-fact-sheet.html')).toBe(true);

      // axe-core WCAG 2.1/2.2 AA accessibility check on the mounted article view
      const axeRes = await axe.run(host, { rules: { 'color-contrast': { enabled: false }, region: { enabled: false } } });
      expect(axeRes.violations).toEqual([]);
    } finally {
      window.URL.createObjectURL = origCreateObj;
      window.URL.revokeObjectURL = origRevoke;
      window.HTMLAnchorElement.prototype.click = origAnchorClick;
    }
  });

  it('keeps root and desktop/web-app/public mirrors synchronized for AlloPedia & Reading Library', () => {
    for (const file of ['allopedia_k3_articles.js', 'reading_library_module.js']) {
      const a = fs.readFileSync(path.join(ROOT, file), 'utf8');
      const b = fs.readFileSync(path.join(ROOT, 'desktop/web-app/public', file), 'utf8');
      expect(b, file).toBe(a);
    }
  });
});
