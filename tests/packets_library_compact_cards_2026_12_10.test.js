// 2026-12-10: the starter library opens as short cards.
// Sixty-seven full cards ran to about 58 phone screens and 400 controls. Now a pack shows what it is, its main button
// and "More options"; the features, the note and the other buttons wait behind More options. Every pack and every
// button is still in the page. The buttons that act on the whole filtered list wait in one fold.
import { describe, it, expect, afterEach } from 'vitest';
import { JSDOM } from 'jsdom';
import { webcrypto } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(process.cwd());
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const SP = require('../packets_starter_packs.js');
const openWindows = [];

function mountLibrary(hash = '') {
  const html = read('packets-packs.html');
  const scripts = [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/gi)].map((m) => m[1]);
  const dom = new JSDOM(html, {
    url: `https://alloflow.example/packets-packs.html${hash}`,
    runScripts: 'outside-only',
    pretendToBeVisual: true,
  });
  const w = dom.window;
  openWindows.push(w);
  w.URL.createObjectURL = () => 'blob:library-preview';
  w.URL.revokeObjectURL = () => {};
  w.scrollTo = () => {};
  w.HTMLElement.prototype.scrollIntoView = () => {};
  w.fetch = () => Promise.resolve({ ok: false, status: 404, json: () => Promise.resolve({}) });
  if (!w.TextEncoder) w.TextEncoder = TextEncoder;
  if (!w.TextDecoder) w.TextDecoder = TextDecoder;
  Object.defineProperty(w, 'crypto', { value: webcrypto, configurable: true });
  Object.defineProperty(w.navigator, 'clipboard', { configurable: true, value: { writeText: () => Promise.resolve() } });
  for (const s of scripts) {
    if (!s || /^https?:/.test(s)) continue;
    vm.runInContext(read(s), dom.getInternalVMContext(), { filename: s });
  }
  w.document.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
  return { w, d: w.document };
}

const cardOf = (d, id) => d.querySelector(`.pack-card[data-pack-id="${id}"]`);
const direct = SP.PACKS.filter((p) => p.directDownload);
const handoff = SP.PACKS.filter((p) => !p.directDownload);

afterEach(() => {
  while (openWindows.length) {
    try { openWindows.pop().close(); } catch (_) {}
  }
});

describe('starter library: short cards', () => {
  it('keeps every pack in the page, each one closed with More options', () => {
    const { d } = mountLibrary();
    const cards = [...d.querySelectorAll('#packs-grid .pack-card')];
    expect(cards).toHaveLength(SP.PACKS.length);
    for (const card of cards) {
      const id = card.getAttribute('data-pack-id');
      expect(card.getAttribute('data-pack-open'), id).toBe('false');
      const more = card.querySelector('.pack-more-body');
      const toggle = card.querySelector('[data-pack-toggle]');
      expect(more, id).toBeTruthy();
      expect(more.hidden, id).toBe(true);
      expect(toggle.tagName, id).toBe('BUTTON');
      expect(toggle.textContent, id).toBe('More options');
      expect(toggle.getAttribute('aria-expanded'), id).toBe('false');
      expect(toggle.getAttribute('aria-controls'), id).toBe(more.id);
      expect(d.getElementById(more.id), id).toBe(more);
      expect(toggle.getAttribute('aria-label'), id).toBe('More options for ' + card.querySelector('.pack-title').textContent);
      // the toggle is on show, beside the main button, not inside the part it opens
      expect(more.contains(toggle), id).toBe(false);
    }
  });

  it('shows one main button on a closed card: Download for a ready pack, Customize for a pack its maker finishes', () => {
    const { d } = mountLibrary();
    expect(direct.length).toBeGreaterThan(0);
    expect(handoff.length).toBeGreaterThan(0);
    for (const pack of SP.PACKS) {
      const card = cardOf(d, pack.id);
      const more = card.querySelector('.pack-more-body');
      const shown = [...card.querySelectorAll('button, a')].filter((b) => !more.contains(b));
      const primary = shown.filter((b) => b.classList.contains('btn-primary'));
      expect(primary, pack.id).toHaveLength(1);
      expect(card.querySelectorAll('.btn-primary'), pack.id).toHaveLength(1);
      if (pack.directDownload) {
        expect(primary[0].getAttribute('data-pack-download'), pack.id).toBe(pack.id);
        expect(shown.map((b) => b.textContent), pack.id).toEqual(['Download Student File (.html)', 'Try it', 'More options']);
      } else {
        expect(primary[0].getAttribute('data-pack-customize'), pack.id).toBe(pack.id);
        expect(shown.map((b) => b.textContent), pack.id).toEqual(['Customize in ' + pack.makerName, 'More options']);
      }
    }
  });

  it('gives nothing up: the features, the note and every other button are behind More options', () => {
    const { d } = mountLibrary();
    for (const pack of SP.PACKS) {
      const card = cardOf(d, pack.id);
      const more = card.querySelector('.pack-more-body');
      expect(more.querySelectorAll('.pack-features li').length, pack.id).toBeGreaterThanOrEqual(pack.features.length);
      for (const attr of ['data-pack-worksheet', 'data-pack-docx', 'data-pack-copy-link']) {
        expect(more.querySelector(`[${attr}="${pack.id}"]`), `${pack.id} ${attr}`).toBeTruthy();
      }
      expect(card.querySelectorAll(`[data-pack-customize="${pack.id}"]`), pack.id).toHaveLength(1);
      if (pack.directDownload) {
        expect(more.querySelector(`[data-pack-customize="${pack.id}"]`), pack.id).toBeTruthy();
      } else if (pack.handoffReason) {
        expect(more.querySelector('.pack-note').textContent, pack.id).toBe(pack.handoffReason);
      }
    }
  });

  it('More options opens one pack, says so, and stays open when the list is filtered', () => {
    const { w, d } = mountLibrary();
    const pack = direct[0];
    let card = cardOf(d, pack.id);
    card.querySelector('[data-pack-toggle]').click();
    expect(card.getAttribute('data-pack-open')).toBe('true');
    expect(card.querySelector('.pack-more-body').hidden).toBe(false);
    const toggle = card.querySelector('[data-pack-toggle]');
    expect(toggle.textContent).toBe('Fewer options');
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(toggle.getAttribute('aria-label')).toBe('Fewer options for ' + pack.title);
    expect(d.querySelectorAll('.pack-card[data-pack-open="true"]')).toHaveLength(1);

    // the list is drawn again by a filter; the pack the teacher opened is still open
    const subject = d.getElementById('f-subject');
    subject.value = pack.subject;
    subject.dispatchEvent(new w.Event('change', { bubbles: true }));
    card = cardOf(d, pack.id);
    expect(card).toBeTruthy();
    expect(card.getAttribute('data-pack-open')).toBe('true');
    expect(card.querySelector('[data-pack-toggle]').getAttribute('aria-expanded')).toBe('true');

    card.querySelector('[data-pack-toggle]').click();
    expect(card.getAttribute('data-pack-open')).toBe('false');
    expect(card.querySelector('.pack-more-body').hidden).toBe(true);
    expect(card.querySelector('[data-pack-toggle]').textContent).toBe('More options');
  });

  it('Show all details opens every pack, and the same button closes them', () => {
    const { d } = mountLibrary();
    const btn = d.getElementById('btn-toggle-details');
    expect(btn.tagName).toBe('BUTTON');
    expect(btn.getAttribute('aria-pressed')).toBe('false');
    expect(btn.textContent).toBe('Show all details');
    btn.click();
    expect(d.querySelectorAll('.pack-card[data-pack-open="true"]')).toHaveLength(SP.PACKS.length);
    expect(d.querySelectorAll('.pack-more-body[hidden]')).toHaveLength(0);
    expect(btn.getAttribute('aria-pressed')).toBe('true');
    expect(btn.textContent).toBe('Hide all details');
    btn.click();
    expect(d.querySelectorAll('.pack-card[data-pack-open="true"]')).toHaveLength(0);
    expect(btn.getAttribute('aria-pressed')).toBe('false');
    expect(btn.textContent).toBe('Show all details');

    // opening the last closed pack by hand also turns the button over
    const cards = [...d.querySelectorAll('.pack-card')];
    cards.forEach((card) => card.querySelector('[data-pack-toggle]').click());
    expect(btn.getAttribute('aria-pressed')).toBe('true');
  });

  it('a direct link to one pack shows that pack open', () => {
    const pack = direct[1];
    const { d } = mountLibrary('#pack=' + encodeURIComponent(pack.id));
    const card = cardOf(d, pack.id);
    expect(card.getAttribute('data-pack-open')).toBe('true');
    expect(card.querySelector('.pack-more-body').hidden).toBe(false);
    expect(d.querySelectorAll('.pack-card[data-pack-open="true"]')).toHaveLength(1);
  });
});

describe('starter library: the whole-list buttons wait in one fold', () => {
  it('folds zip, seal, copy link and copy list; Clear filters and Show all details stay on show', () => {
    const { d } = mountLibrary();
    const fold = d.getElementById('packs-bulk-fold');
    expect(fold.tagName).toBe('DETAILS');
    expect(fold.open).toBe(false);
    expect(fold.querySelector('summary').textContent).toMatch(/^The whole list/);
    for (const id of ['btn-download-zip', 'btn-seal-zip', 'btn-copy-filter-link', 'btn-copy-filter-list']) {
      expect(fold.querySelector('#' + id), id).toBeTruthy();
      expect(d.querySelectorAll('#' + id), id).toHaveLength(1);
    }
    for (const id of ['btn-clear-filters', 'btn-toggle-details']) {
      expect(d.getElementById(id), id).toBeTruthy();
      expect(fold.contains(d.getElementById(id)), id).toBe(false);
    }
    // one pack's own button is the main one, not the whole list's
    expect(d.getElementById('btn-download-zip').classList.contains('btn-primary')).toBe(false);
    expect(d.getElementById('packs-bulk-now').textContent).toBe(
      'Download ' + direct.length + ' packs as one .zip, seal with QR, copy a link or the list'
    );
  });

  it('keeps the bulk actions in the HTML and the return button hidden until a pathway opens', () => {
    const doc = new JSDOM(read('packets-packs.html')).window.document;
    const fold = doc.getElementById('packs-bulk-fold');
    expect(fold.hasAttribute('open')).toBe(false);
    expect([...fold.querySelectorAll('button')].map((b) => b.id)).toEqual(['btn-download-zip', 'btn-seal-zip', 'btn-copy-filter-link']);
    const actions = [...doc.querySelectorAll('.filter-meta > .filter-meta-actions button')];
    expect(actions.map(b => b.id)).toEqual(['btn-back-pathways', 'btn-toggle-details', 'btn-clear-filters']);
    expect(actions.filter(b => !b.hidden).map(b => b.id)).toEqual(['btn-toggle-details', 'btn-clear-filters']);
    expect(actions[0].getAttribute('aria-controls')).toBe('scope-pathways');
    expect(doc.getElementById('scope-pathways').tagName).toBe('DETAILS');
  });
});

describe('starter library: styles and copies', () => {
  it('a closed card keeps two lines of its summary; the folded part is taken out of the page', () => {
    const css = read('packets-packs.css');
    expect(css).toMatch(/\.pack-card\[data-pack-open="false"\] \.pack-summary \{[^}]*-webkit-line-clamp: 2;[^}]*overflow: hidden;/);
    expect(css).toMatch(/\.pack-more-body\[hidden\] \{ display: none; \}/);
    // the buttons keep their 44px height
    expect(css).toContain('.pack-actions .btn { min-height: 44px; }');
  });

  it('the app copy matches', () => {
    for (const f of ['packets-packs.js', 'packets-packs.html', 'packets-packs.css']) {
      const mirror = path.join(ROOT, 'desktop/web-app/public', f);
      expect(fs.existsSync(mirror), f).toBe(true);
      expect(fs.readFileSync(mirror, 'utf8'), f).toBe(read(f));
    }
  });
});
