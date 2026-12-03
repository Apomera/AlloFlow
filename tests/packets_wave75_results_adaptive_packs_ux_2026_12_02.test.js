// @vitest-environment jsdom
// Wave 75 (2026-12-02):
// - Add up results live 10-language family summary preview (#report-lang-preview) + bilingual Copy student summary
// - Sound Skills Check & Word Reading CAT live setup bilingual directions preview (#sc-bi-preview, #cat-bi-preview)
// - Starter Pack Library 1-click teacher-goal quick-filter shortcuts (#quick-goals)
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const read = (f) => readFileSync(path.join(ROOT, f), 'utf8');

const PACKS_CAT = require('../packets_starter_packs.js');

async function until(fn, timeoutMs = 3000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const val = fn();
    if (val) return val;
    await new Promise((r) => setTimeout(r, 25));
  }
  return fn();
}

function mountPage(htmlFile, opts = {}) {
  const html = read(htmlFile);
  const headScripts = [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/gi)].map((m) => m[1]);
  const dom = new JSDOM(html, {
    url: `https://packets.test/${htmlFile}`,
    runScripts: 'outside-only',
    pretendToBeVisual: true,
  });
  const w = dom.window;
  const d = w.document;
  const copied = [];
  w.URL.createObjectURL = () => 'blob:w75-preview';
  w.URL.revokeObjectURL = () => {};
  w.scrollTo = () => {};
  w.HTMLElement.prototype.scrollIntoView = () => {};
  w.fetch = () => Promise.resolve({ ok: false, status: 404, json: () => Promise.resolve({}) });
  Object.defineProperty(w.navigator, 'clipboard', {
    configurable: true,
    value: {
      writeText: (txt) => {
        copied.push(String(txt));
        return Promise.resolve();
      },
    },
  });
  for (const src of headScripts) {
    if (!src || /^https?:/.test(src)) continue;
    vm.runInContext(read(src), dom.getInternalVMContext(), { filename: src });
  }
  d.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
  return { dom, w, d, copied };
}

describe('Wave 75 Task 1: Results Bilingual Family Preview & Copy Summary', () => {
  it('previews all 10 family summary languages with RTL badges and appends selected home-language note to Copy student summary', async () => {
    const { w, d, copied } = mountPage('packets-results.html');
    // Load built-in sample results
    d.getElementById('samples').click();
    await until(() => !d.getElementById('state-results').hidden);

    const langSel = d.getElementById('f-report-lang');
    const preview = d.getElementById('report-lang-preview');
    expect(preview).toBeTruthy();
    expect(preview.hidden).toBe(true);

    // Switch to One student view and copy English-only summary first
    const learnerRadio = d.querySelector('input[name="view"][value="learner"]');
    learnerRadio.checked = true;
    learnerRadio.dispatchEvent(new w.Event('change', { bubbles: true }));
    d.getElementById('copy-summary').click();
    await until(() => copied.length === 1);
    expect(copied[0]).not.toContain('Resumen para la familia');

    // Select Arabic (RTL) and verify live preview + RTL badge + copied summary includes Arabic note
    langSel.value = 'ar';
    langSel.dispatchEvent(new w.Event('change', { bubbles: true }));
    expect(preview.hidden).toBe(false);
    const arItem = preview.querySelector('[data-bi-preview-lang="ar"]');
    expect(arItem?.getAttribute('dir')).toBe('rtl');
    expect(arItem?.querySelector('.bi-preview-rtl')?.textContent).toBe('RTL');
    expect(arItem?.textContent).toContain('\u0645\u0644\u062e\u0635 \u0644\u0644\u0639\u0627\u0626\u0644\u0629');

    d.getElementById('copy-summary').click();
    await until(() => copied.length === 2);
    expect(copied[1]).toContain('\u0645\u0644\u062e\u0635 \u0644\u0644\u0639\u0627\u0626\u0644\u0629');

    // Select Farsi/Dari (RTL) and Somali (LTR), then reset to English only
    langSel.value = 'fa';
    langSel.dispatchEvent(new w.Event('change', { bubbles: true }));
    expect(preview.querySelector('[data-bi-preview-lang="fa"]')?.getAttribute('dir')).toBe('rtl');

    langSel.value = 'so';
    langSel.dispatchEvent(new w.Event('change', { bubbles: true }));
    expect(preview.querySelector('[data-bi-preview-lang="so"]')?.getAttribute('dir')).toBe('ltr');
    expect(preview.textContent).toContain('Koobidda qoyska');

    langSel.value = '';
    langSel.dispatchEvent(new w.Event('change', { bubbles: true }));
    expect(preview.hidden).toBe(true);
  });
});

describe('Wave 75 Task 2: Sound Check & Word Reading CAT Live Bilingual Directions Preview', () => {
  it('renders live setup directions preview with RTL badges on both adaptive screeners', () => {
    const sc = mountPage('packets-sound-check.html');
    const scPreview = sc.d.getElementById('sc-bi-preview');
    expect(scPreview).toBeTruthy();
    expect(scPreview.hidden).toBe(true);

    const scLang = sc.d.getElementById('sc-lang');
    scLang.value = 'ar';
    scLang.dispatchEvent(new sc.w.Event('change', { bubbles: true }));
    expect(scPreview.hidden).toBe(false);
    expect(scPreview.querySelector('[data-bi-preview-lang="ar"]')?.getAttribute('dir')).toBe('rtl');
    expect(scPreview.querySelector('.bi-preview-rtl')?.textContent).toBe('RTL');

    scLang.value = 'ht';
    scLang.dispatchEvent(new sc.w.Event('change', { bubbles: true }));
    expect(scPreview.querySelector('[data-bi-preview-lang="ht"]')?.getAttribute('dir')).toBe('ltr');

    scLang.value = '';
    scLang.dispatchEvent(new sc.w.Event('change', { bubbles: true }));
    expect(scPreview.hidden).toBe(true);

    const cat = mountPage('packets-cat.html');
    const catPreview = cat.d.getElementById('cat-bi-preview');
    expect(catPreview).toBeTruthy();
    expect(catPreview.hidden).toBe(true);

    const catLang = cat.d.getElementById('cat-lang');
    catLang.value = 'fa';
    catLang.dispatchEvent(new cat.w.Event('change', { bubbles: true }));
    expect(catPreview.hidden).toBe(false);
    expect(catPreview.querySelector('[data-bi-preview-lang="fa"]')?.getAttribute('dir')).toBe('rtl');
    expect(catPreview.querySelector('.bi-preview-rtl')?.textContent).toBe('RTL');

    catLang.value = '';
    catLang.dispatchEvent(new cat.w.Event('change', { bubbles: true }));
    expect(catPreview.hidden).toBe(true);
  });
});

describe('Wave 75 Task 3: Starter Pack Library Quick-Goal Filter Shortcuts', () => {
  it('renders quick-goal pills, filters packs accurately on click, and toggles back to all packs on second click', () => {
    const { d } = mountPage('packets-packs.html');
    const pills = [...d.querySelectorAll('#quick-goals [data-quick-goal]')];
    expect(pills.map((p) => p.getAttribute('data-quick-goal'))).toEqual([
      'early_literacy',
      'math_visuals',
      'stem_labs',
      'udl_choice',
      'switch_access',
      'bilingual_kits',
      'unit_playlists',
    ]);
    expect(d.querySelectorAll('.pack-card').length).toBe(PACKS_CAT.PACKS.length);

    // Click Early Literacy (K-2)
    const litPill = d.querySelector('[data-quick-goal="early_literacy"]');
    litPill.click();
    expect(litPill.getAttribute('aria-pressed')).toBe('true');
    expect(d.getElementById('f-subject').value).toBe('Literacy');
    expect(d.getElementById('f-grade').value).toBe('K-2');
    const expectedLit = PACKS_CAT.filterPacks({ subject: 'Literacy', gradeBand: 'K-2', features: [], query: '' }).length;
    expect(d.querySelectorAll('.pack-card').length).toBe(expectedLit);

    // Clicking again toggles off and restores all 40 packs
    litPill.click();
    expect(litPill.getAttribute('aria-pressed')).toBe('false');
    expect(d.getElementById('f-subject').value).toBe('All');
    expect(d.getElementById('f-grade').value).toBe('All');
    expect(d.querySelectorAll('.pack-card').length).toBe(PACKS_CAT.PACKS.length);

    // Click Bilingual Family Kits
    const biPill = d.querySelector('[data-quick-goal="bilingual_kits"]');
    biPill.click();
    expect(biPill.getAttribute('aria-pressed')).toBe('true');
    const expectedBi = PACKS_CAT.filterPacks({ subject: 'All', gradeBand: 'All', features: ['Bilingual Family Kit'], query: '' }).length;
    expect(d.querySelectorAll('.pack-card').length).toBe(expectedBi);
  });
});
