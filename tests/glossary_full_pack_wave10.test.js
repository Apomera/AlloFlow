import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { indexOfOrThrow } from './helpers/anchored_slice.js';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { chromium } from 'playwright';
import axe from 'axe-core';
import { loadAlloModule } from './setup.js';

let pipeline;
let browser;
const frames = [];

beforeAll(() => {
  window.React ||= createRequire(import.meta.url)(resolve('desktop/web-app/node_modules/react'));
  loadAlloModule('doc_pipeline_module.js');
  pipeline = window.AlloModules.createDocPipeline({
    callGemini: async () => '{}',
    callGeminiVision: async () => '{}',
    callImagen: async () => null,
    addToast: () => {},
    t: key => key,
    isRtlLang: lang => lang === 'Arabic',
    updateExportPreview: () => {},
    getDefaultTitle: () => 'Vocabulary',
    state: {},
  });
});

afterEach(() => frames.splice(0).forEach(frame => frame.remove()));
afterAll(async () => { await browser?.close(); }, 60_000);

const wsGlossary = ({ isRtl = false } = {}) => ({
  id: 'g-ws',
  type: 'glossary',
  title: 'Plant Science Vocabulary',
  data: [
    {
      term: 'Photosynthesis',
      def: 'Plants use sunlight to make food.',
      translations: {
        Spanish: 'Fotosíntesis: Las plantas usan luz solar.',
        Japanese: '光合成：植物が日光を使って栄養を作る過程。',
        Arabic: 'التمثيل الضوئي: عملية تستخدم فيها النباتات ضوء الشمس.',
      },
    },
    {
      term: 'Chlorophyll',
      def: 'Green pigment in leaves that absorbs sunlight.',
      translations: {
        Spanish: 'Clorofila: Pigmento verde.',
        Japanese: '葉緑素：葉に含まれる色素。',
        Arabic: 'الكلوروفيل: صبغة خضراء في أوراق النباتات.',
      },
    },
    {
      term: 'Stomata',
      def: 'Tiny pores on leaves for gas exchange.',
      translations: {
        Spanish: 'Estomas: Poros diminutos.',
        Japanese: '気孔：ガス交換の小さな穴。',
      },
    },
  ],
  gameData: {
    isRtl,
    words: ['LEAF', 'ROOT'],
    grid: [
      ['L', 'E', 'A', 'F'],
      ['R', 'O', 'O', 'T'],
      ['S', 'T', 'E', 'M'],
    ],
    solutions: ['0-0', '0-1', '0-2', '0-3', '1-0', '1-1', '1-2', '1-3'],
  },
});

function pack(items, config = {}, isTeacher = false) {
  return pipeline.generateFullPackHTML(items, 'Wave 10 Pack', isTeacher, {}, {
    includeGlossary: true,
    includeTeacherKey: isTeacher,
    annotations: [],
    ...config,
  });
}

function sandbox(html) {
  const parsed = new DOMParser().parseFromString(html, 'text/html');
  const scripts = [...parsed.querySelectorAll('script')].map(s => s.textContent);
  parsed.querySelectorAll('script').forEach((s, index) => {
    s.type = 'application/x-alloflow-test';
    s.setAttribute('data-test-runtime', String(index));
  });
  const frame = document.createElement('iframe');
  document.body.append(frame);
  frames.push(frame);
  const win = frame.contentWindow;
  const doc = frame.contentDocument;
  doc.open();
  doc.write(parsed.documentElement.outerHTML);
  doc.close();
  win.matchMedia = () => ({ matches: false, addEventListener: () => {} });
  return {
    win,
    doc,
    scripts,
    run: text => new Function('window', 'document', text)(win, doc),
  };
}

function runCardAndWordSearchRuntime(env) {
  const marker = '// ── Glossary flash-card interactions';
  const next = '// ── Concept-sort tap-to-place interaction';
  const runtime = env.scripts.find(s => s.includes(marker));
  const start = indexOfOrThrow(runtime, '(function()', { from: indexOfOrThrow(runtime, marker) });
  const end = indexOfOrThrow(runtime, next, { from: start });
  expect(end).toBeGreaterThan(start);
  env.run(runtime.slice(start, end));
}

describe('Wave 10: Embedded Word Search interactive controls, ARIA, and RTL arrow navigation', () => {
  it('tracks words found, resets cells and words cleanly, and passes axe ARIA rules', async () => {
    const env = sandbox(pack([wsGlossary()], { glossaryDisplayMode: 'flash-cards' }));
    runCardAndWordSearchRuntime(env);

    const ws = env.doc.querySelector('.alloflow-word-search');
    expect(ws).not.toBeNull();
    expect(ws.querySelector('.alloflow-ws-grid').getAttribute('role')).toBe('group');

    env.win.eval(axe.source);
    const axeRes = await env.win.axe.run(ws, {
      runOnly: { type: 'rule', values: ['aria-required-children', 'aria-required-parent', 'button-name'] },
    });
    expect(axeRes.violations).toEqual([]);

    const prog = ws.querySelector('.alloflow-ws-progress');
    const resetBtn = ws.querySelector('.alloflow-ws-reset');
    const cells = [...ws.querySelectorAll('.alloflow-ws-cell')];
    const words = [...ws.querySelectorAll('.alloflow-ws-word')];
    expect(prog.textContent).toBe('0 / 2 words found');

    cells[0].click();
    expect(cells[0].getAttribute('aria-pressed')).toBe('true');

    words[0].click();
    expect(words[0].getAttribute('aria-pressed')).toBe('true');
    expect(prog.textContent).toBe('1 / 2 words found');

    words[1].click();
    expect(prog.textContent).toBe('All 2 words found!');

    resetBtn.click();
    expect(cells.every(c => c.getAttribute('aria-pressed') === 'false')).toBe(true);
    expect(words.every(w => w.getAttribute('aria-pressed') === 'false')).toBe(true);
    expect(prog.textContent).toBe('0 / 2 words found');
  });

  it('supports Arrow-key grid navigation in both LTR and RTL word searches', () => {
    // LTR
    const ltrEnv = sandbox(pack([wsGlossary({ isRtl: false })], { glossaryDisplayMode: 'flash-cards' }));
    runCardAndWordSearchRuntime(ltrEnv);
    const c00 = ltrEnv.doc.querySelector('.alloflow-ws-cell[data-r="0"][data-c="0"]');
    const c01 = ltrEnv.doc.querySelector('.alloflow-ws-cell[data-r="0"][data-c="1"]');
    const c11 = ltrEnv.doc.querySelector('.alloflow-ws-cell[data-r="1"][data-c="1"]');
    c00.focus();
    c00.dispatchEvent(new ltrEnv.win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
    expect(ltrEnv.doc.activeElement).toBe(c01);
    c01.dispatchEvent(new ltrEnv.win.KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true }));
    expect(ltrEnv.doc.activeElement).toBe(c11);

    // RTL (ArrowLeft steps forward to higher column index)
    const rtlEnv = sandbox(pack([wsGlossary({ isRtl: true })], { glossaryDisplayMode: 'flash-cards' }));
    runCardAndWordSearchRuntime(rtlEnv);
    const r00 = rtlEnv.doc.querySelector('.alloflow-ws-cell[data-r="0"][data-c="0"]');
    const r01 = rtlEnv.doc.querySelector('.alloflow-ws-cell[data-r="0"][data-c="1"]');
    r00.focus();
    r00.dispatchEvent(new rtlEnv.win.KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true, cancelable: true }));
    expect(rtlEnv.doc.activeElement).toBe(r01);
    r01.dispatchEvent(new rtlEnv.win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
    expect(rtlEnv.doc.activeElement).toBe(r00);
  });
});

describe('Wave 10: Chromium WCAG AA contrast, touch targets, keyboard flow, and Bilingual term wrapping', () => {
  const ratios = async (page, selector) => page.locator(selector).evaluateAll(elements => {
    const rgb = s => s.match(/[\d.]+/g).slice(0, 3).map(Number);
    const lum = c => c.map(v => v / 255).map(v => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
    return elements
      .filter(el => el.getBoundingClientRect().width > 0 && el.getBoundingClientRect().height > 0 && getComputedStyle(el).visibility !== 'hidden')
      .map(el => {
        let node = el;
        let bg = 'rgb(255,255,255)';
        while (node) {
          const c = getComputedStyle(node).backgroundColor;
          if (c !== 'transparent' && c !== 'rgba(0, 0, 0, 0)') { bg = c; break; }
          node = node.parentElement;
        }
        const fg = getComputedStyle(el).color;
        const a = lum(rgb(fg));
        const b = lum(rgb(bg));
        return {
          cls: el.className || el.tagName,
          text: (el.value || el.textContent || '').trim().slice(0, 40),
          fg,
          bg,
          ratio: Number(((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)).toFixed(2)),
        };
      });
  });

  async function openPackPage(html) {
    browser ||= await chromium.launch({ headless: true });
    const page = await browser.newPage({ viewport: { width: 1080, height: 900 }, reducedMotion: 'reduce' });
    await page.route('**/*', route => route.abort());
    await page.setContent(html, { waitUntil: 'domcontentloaded' });
    const once = page.getByRole('button', { name: 'Use once without autosave' });
    if (await once.isVisible()) await once.click();
    return page;
  }

  async function switchTheme(page, theme) {
    const btn = page.locator(`[data-rt-theme="${theme}"]`);
    if (await btn.count()) {
      await btn.first().evaluate(el => el.click());
    } else {
      await page.evaluate(t => {
        if (t === 'light') document.documentElement.removeAttribute('data-alloflow-theme');
        else document.documentElement.setAttribute('data-alloflow-theme', t);
      }, theme);
    }
    await page.mouse.move(0, 0);
    await page.waitForTimeout(250);
  }

  it('keeps Bilingual Table terms unbroken on desktop while scrolling horizontally when needed', async () => {
    const page = await openPackPage(pack([wsGlossary()], { glossaryDisplayMode: 'bilingual' }));
    try {
      const termLines = await page.locator('.alloflow-glossary-bilingual tbody th [data-glossary-term]').evaluateAll(nodes =>
        nodes.map(el => {
          const range = document.createRange();
          range.selectNodeContents(el);
          return { text: el.textContent.trim(), rects: range.getClientRects().length };
        })
      );
      expect(termLines.length).toBe(3);
      expect(termLines.every(t => t.rects === 1), JSON.stringify(termLines)).toBe(true);
    } finally {
      await page.close();
    }
  }, 60_000);

  it('maintains >= 4.5:1 contrast across Light, Dark, Sepia, HC and print-from-dark for Word Search and Matching Worksheet', async () => {
    // 1. Embedded Interactive Word Search
    const wsPage = await openPackPage(pack([wsGlossary()], { glossaryDisplayMode: 'flash-cards' }));
    try {
      await wsPage.locator('.alloflow-ws-cell').first().click();
      await wsPage.locator('.alloflow-ws-word').first().click();

      const resetHeight = await wsPage.locator('.alloflow-ws-reset').evaluate(b => b.getBoundingClientRect().height);
      expect(resetHeight).toBeGreaterThanOrEqual(44);

      for (const theme of ['light', 'dark', 'sepia', 'hc']) {
        await switchTheme(wsPage, theme);
        const samples = await ratios(wsPage, '.alloflow-ws-cell, .alloflow-ws-word, .alloflow-ws-reset, .alloflow-ws-progress');
        expect(samples.length).toBeGreaterThan(0);
        expect(samples.filter(s => s.ratio < 4.5), `word-search ${theme}`).toEqual([]);
      }

      await switchTheme(wsPage, 'dark');
      await wsPage.emulateMedia({ media: 'print' });
      const wsPrint = await ratios(wsPage, '.alloflow-ws-cell, .alloflow-ws-word');
      expect(wsPrint.length).toBeGreaterThan(0);
      expect(wsPrint.filter(s => s.ratio < 4.5), 'word-search print from dark').toEqual([]);
    } finally {
      await wsPage.close();
    }

    // 2. Interactive Matching Worksheet + Enter advance + duplicate/correct/wrong states + print
    const gmPage = await openPackPage(pack([wsGlossary()], { glossaryDisplayMode: 'worksheet', glossaryWorksheetVariant: 'matching' }));
    try {
      const btnHeights = await gmPage.locator('.alloflow-gm-controls button').evaluateAll(btns => btns.map(b => b.getBoundingClientRect().height));
      expect(Math.min(...btnHeights)).toBeGreaterThanOrEqual(44);

      // Enter key moves focus to next matching input
      const inputs = gmPage.locator('input[data-allo-response-type="match"]');
      await inputs.nth(0).focus();
      await gmPage.keyboard.press('Enter');
      const focusedId = await gmPage.evaluate(() => document.activeElement?.id);
      const secondId = await inputs.nth(1).getAttribute('id');
      expect(focusedId).toBe(secondId);

      // Set up 1 correct, 1 wrong, and check matches
      const exp0 = await inputs.nth(0).getAttribute('data-expected-letter');
      const wrongLetter = exp0 === 'A' ? 'B' : 'A';
      await inputs.nth(0).fill(exp0);
      await inputs.nth(1).fill(wrongLetter);
      await inputs.nth(2).fill(wrongLetter); // also triggers duplicate styling before check
      await gmPage.locator('.alloflow-gm-check-btn').click();

      for (const theme of ['light', 'dark', 'sepia', 'hc']) {
        await switchTheme(gmPage, theme);
        const samples = await ratios(
          gmPage,
          '.alloflow-gm-check-btn, .alloflow-gm-reset-btn, .alloflow-gm-status, .alloflow-glossary-worksheet .interactive-blank, .alloflow-glossary-worksheet strong'
        );
        expect(samples.length).toBeGreaterThan(0);
        expect(samples.filter(s => s.ratio < 4.5), `worksheet matching ${theme}`).toEqual([]);
      }

      await switchTheme(gmPage, 'dark');
      await gmPage.emulateMedia({ media: 'print' });
      const gmPrint = await ratios(gmPage, '.alloflow-glossary-worksheet strong, .alloflow-glossary-worksheet [data-glossary-worksheet-definitions] li');
      expect(gmPrint.length).toBeGreaterThan(0);
      expect(gmPrint.filter(s => s.ratio < 4.5), 'worksheet matching print from dark').toEqual([]);
    } finally {
      await gmPage.close();
    }

    // 3. Teacher Worksheet Key + Word Search Solution Key print-from-dark
    const keyPage = await openPackPage(pack([wsGlossary()], { glossaryDisplayMode: 'worksheet', glossaryWorksheetVariant: 'matching' }, true));
    try {
      for (const theme of ['light', 'dark', 'sepia', 'hc']) {
        await switchTheme(keyPage, theme);
        const samples = await ratios(keyPage, '.alloflow-ws-static-cell, .alloflow-glossary-worksheet-key li strong');
        expect(samples.length).toBeGreaterThan(0);
        expect(samples.filter(s => s.ratio < 4.5), `teacher key ${theme}`).toEqual([]);
      }

      await switchTheme(keyPage, 'dark');
      await keyPage.emulateMedia({ media: 'print' });
      const keyPrint = await ratios(keyPage, '.alloflow-ws-static-cell, .alloflow-glossary-worksheet-key li strong');
      expect(keyPrint.length).toBeGreaterThan(0);
      expect(keyPrint.filter(s => s.ratio < 4.5), 'teacher key print from dark').toEqual([]);
    } finally {
      await keyPage.close();
    }
  }, 120_000);
});
