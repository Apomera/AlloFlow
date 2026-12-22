import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { indexOfOrThrow } from './helpers/anchored_slice.js';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { chromium } from 'playwright';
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

const richGlossary = (id = 'g1') => ({
  id,
  type: 'glossary',
  title: 'Plant Science Vocabulary',
  data: [
    {
      term: 'Photosynthesis',
      def: 'Process by which plants use sunlight to make food.',
      imageCredit: 'Photo by Studio',
      translations: {
        Spanish: 'Fotosíntesis: Proceso mediante el cual las plantas usan luz solar.',
        Japanese: '光合成：植物が日光を使って栄養を作る過程。',
        Arabic: 'التمثيل الضوئي: عملية تستخدم فيها النباتات ضوء الشمس.',
      },
    },
    {
      term: 'Chlorophyll',
      def: 'Green pigment in leaves that absorbs sunlight.',
      translations: {
        Spanish: 'Clorofila',
        Japanese: '葉緑素',
      },
    },
  ],
});

function pack(items, config = {}) {
  return pipeline.generateFullPackHTML(items, 'Wave 9 Pack', false, {}, {
    includeGlossary: true,
    includeTeacherKey: false,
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
  const scriptNodes = [...doc.querySelectorAll('script[data-test-runtime]')];
  win.matchMedia = () => ({ matches: false, addEventListener: () => {} });
  return {
    win,
    doc,
    scripts,
    scriptNodes,
    run: (text, currentScript = null) => {
      const prior = Object.getOwnPropertyDescriptor(doc, 'currentScript');
      Object.defineProperty(doc, 'currentScript', { configurable: true, value: currentScript });
      try {
        return new Function('window', 'document', 'Math', text)(win, doc, Math);
      } finally {
        if (prior) Object.defineProperty(doc, 'currentScript', prior);
        else delete doc.currentScript;
      }
    },
    printEvent: name => win.dispatchEvent(new win.Event(name)),
  };
}

function runCardRuntime(env) {
  const marker = '// ── Glossary flash-card interactions';
  const next = '// ── Concept-sort tap-to-place interaction';
  const runtime = env.scripts.find(s => s.includes(marker));
  const start = indexOfOrThrow(runtime, '(function()', { from: indexOfOrThrow(runtime, marker) });
  const end = indexOfOrThrow(runtime, next, { from: start });
  expect(end).toBeGreaterThan(start);
  env.run(runtime.slice(start, end));
}

function runSelfTestRuntime(env) {
  const scripts = env.scriptNodes.filter(s => s.textContent.includes('var printState = null;'));
  expect(scripts.length).toBeGreaterThan(0);
  scripts.forEach(s => env.run(s.textContent, s));
}

describe('Wave 9: Full-Pack Glossary bilingual headwords across modes', () => {
  it.each(['table', 'bilingual', 'flash-cards', 'language-cards'])(
    'bolds upright translated headwords in %s mode while preserving exact text and RTL',
    mode => {
      const html = pack([richGlossary()], { glossaryDisplayMode: mode });
      const doc = new DOMParser().parseFromString(html, 'text/html');
      const strongs = [...doc.querySelectorAll('.alloflow-gloss-trans-term')].map(el => ({
        text: el.textContent,
        fontStyle: el.style.fontStyle,
        fontWeight: el.style.fontWeight,
      }));
      expect(strongs.map(s => s.text)).toEqual(
        expect.arrayContaining(['Fotosíntesis', '光合成', 'التمثيل الضوئي'])
      );
      strongs.forEach(s => {
        expect(s.fontStyle).toBe('normal');
        expect(s.fontWeight).toBe('700');
      });

      const fullText = doc.body.textContent;
      expect(fullText).toContain('Fotosíntesis: Proceso mediante el cual las plantas usan luz solar.');
      expect(fullText).toContain('光合成：植物が日光を使って栄養を作る過程。');
      expect(fullText).toContain('Clorofila');
      expect(doc.querySelector('[lang="ar"][dir="rtl"]')).not.toBeNull();
    }
  );
});

describe('Wave 9: Full-Pack Flash Cards mastery bar, celebration, and empty-filter recovery', () => {
  it('updates mastery progressbar, shows 100% mastered banner, and recovers cleanly from empty learning filter', () => {
    const env = sandbox(pack([richGlossary('fc1')], { glossaryDisplayMode: 'flash-cards' }));
    runCardRuntime(env);

    const section = env.doc.querySelector('#fc1');
    const bar = section.querySelector('.alloflow-glossary-progress-bar');
    const fill = section.querySelector('.alloflow-glossary-progress-fill');
    const mastered = section.querySelector('.alloflow-glossary-mastered');
    const empty = section.querySelector('.alloflow-glossary-empty-filter');
    const emptyMsg = section.querySelector('.alloflow-glossary-empty-msg');
    const resetBtn = section.querySelector('.alloflow-glossary-reset-filter');
    const filterBtn = section.querySelector('.alloflow-glossary-filter-learning');
    const cards = [...section.querySelectorAll('.alloflow-glossary-card')];

    expect(bar.getAttribute('role')).toBe('progressbar');
    expect(bar.getAttribute('aria-valuenow')).toBe('0');
    expect(fill.style.width).toBe('0%');
    expect(mastered.hidden).toBe(true);
    expect(empty.hidden).toBe(true);

    // Activate Still learning filter when 0 cards are marked still learning
    filterBtn.click();
    expect(filterBtn.getAttribute('aria-pressed')).toBe('true');
    expect(cards.every(c => c.classList.contains('alloflow-fc-filtered-out'))).toBe(true);
    expect(empty.hidden).toBe(false);
    expect(emptyMsg.textContent).toMatch(/No cards are marked Still learning/i);

    // Click recovery button to reset filter
    resetBtn.click();
    expect(filterBtn.getAttribute('aria-pressed')).toBe('false');
    expect(empty.hidden).toBe(true);
    expect(cards.every(c => !c.classList.contains('alloflow-fc-filtered-out'))).toBe(true);

    // Mark 1 of 2 cards Got it -> 50%
    cards[0].querySelector('.flashcard-mark-btn[data-status="got-it"]').click();
    expect(bar.getAttribute('aria-valuenow')).toBe('50');
    expect(fill.style.width).toBe('50%');
    expect(mastered.hidden).toBe(true);

    // Mark 2 of 2 cards Got it -> 100% mastered banner
    cards[1].querySelector('.flashcard-mark-btn[data-status="got-it"]').click();
    expect(bar.getAttribute('aria-valuenow')).toBe('100');
    expect(fill.style.width).toBe('100%');
    expect(mastered.hidden).toBe(false);
    expect(mastered.textContent).toContain('2');

    // Empty filter when all cards are mastered shows the mastered message
    filterBtn.click();
    expect(empty.hidden).toBe(false);
    expect(emptyMsg.textContent).toMatch(/Every card is mastered/i);

    // Print CSS hides progress bar, mastered banner, and empty notice while restoring filtered cards
    const styles = [...env.doc.querySelectorAll('style')].map(s => s.textContent).join('\n');
    expect(styles).toContain('.alloflow-glossary-progress-bar');
    expect(styles).toContain('.alloflow-glossary-mastered');
    expect(styles).toContain('.alloflow-glossary-empty-filter');
  });
});

describe('Wave 9: Full-Pack Self-Test live reveal counter', () => {
  it('tracks individual toggles, Reveal all, Hide all, and print lifecycle without corrupting count', () => {
    const env = sandbox(pack([richGlossary('st1')], { glossaryDisplayMode: 'table', glossarySelfTest: true }));
    runSelfTestRuntime(env);

    const section = env.doc.querySelector('#st1');
    const counter = section.querySelector('.alloflow-glossary-selftest-progress');
    const details = [...section.querySelectorAll('details.alloflow-glossary-cell')];
    const total = details.length;
    expect(total).toBeGreaterThanOrEqual(4);
    expect(counter.textContent).toBe(`0 / ${total} revealed`);

    // Open one detail and fire toggle event
    details[0].open = true;
    details[0].dispatchEvent(new env.win.Event('toggle'));
    expect(counter.textContent).toBe(`1 / ${total} revealed`);

    // Print opens all, afterprint restores the 1 revealed choice and counter
    env.printEvent('beforeprint');
    expect(details.every(d => d.open)).toBe(true);
    env.printEvent('afterprint');
    expect(details.filter(d => d.open)).toHaveLength(1);
    expect(counter.textContent).toBe(`1 / ${total} revealed`);

    // Reveal all & Hide all
    section.querySelector('.alloflow-glossary-reveal-all').click();
    expect(counter.textContent).toBe(`${total} / ${total} revealed`);
    section.querySelector('.alloflow-glossary-hide-all-tbl').click();
    expect(counter.textContent).toBe(`0 / ${total} revealed`);
  });
});

describe('Wave 9: Full-Pack Glossary Chromium WCAG AA readability across themes', () => {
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
          text: el.textContent.trim().slice(0, 40),
          fg,
          bg,
          ratio: Number(((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)).toFixed(2)),
        };
      });
  });

  async function openPackPage(html) {
    browser ||= await chromium.launch({ headless: true });
    const page = await browser.newPage({ viewport: { width: 1024, height: 900 }, reducedMotion: 'reduce' });
    await page.route('**/*', route => route.abort());
    await page.setContent(html, { waitUntil: 'domcontentloaded' });
    const once = page.getByRole('button', { name: 'Use once without autosave' });
    if (await once.isVisible()) await once.click();
    return page;
  }

  async function switchTheme(page, theme) {
    await page.locator(`[data-rt-theme="${theme}"]`).evaluate(btn => btn.click());
    await page.mouse.move(0, 0);
    await page.waitForTimeout(250);
  }

  it('maintains >= 4.5:1 contrast across Light, Dark, Sepia, HC and print for Flash Cards, Self-Test, Bilingual, and Word Wall', async () => {
    const html = pack([
      richGlossary('fc-section'),
    ], { glossaryDisplayMode: 'flash-cards' });
    const page = await openPackPage(html);
    try {
      await page.locator('#fc-section .alloflow-glossary-show-all').click();
      await page.locator('#fc-section .alloflow-glossary-card').nth(0).locator('.flashcard-mark-btn[data-status="got-it"]').click();
      await page.locator('#fc-section .alloflow-glossary-card').nth(1).locator('.flashcard-mark-btn[data-status="learning"]').click();

      // Verify 44px minimum touch target height on card action buttons
      const minBtnHeight = await page.locator('#fc-section .alloflow-glossary-card-actions > button').evaluateAll(
        btns => Math.min(...btns.map(b => b.getBoundingClientRect().height))
      );
      expect(minBtnHeight).toBeGreaterThanOrEqual(44);

      for (const theme of ['light', 'dark', 'sepia', 'hc']) {
        await switchTheme(page, theme);
        const samples = await ratios(
          page,
          '#fc-section .alloflow-glossary-card-instructions, #fc-section .flashcard-flip-btn, #fc-section .flashcard-mark-btn, #fc-section .alloflow-glossary-filter-learning, #fc-section .alloflow-glossary-progress, #fc-section .alloflow-glossary-card-front strong, #fc-section .alloflow-glossary-card-back div, #fc-section .alloflow-gloss-trans-term'
        );
        expect(samples.length).toBeGreaterThan(0);
        expect(samples.filter(s => s.ratio < 4.5), `flash-cards ${theme}`).toEqual([]);
      }

      // Check mastered banner and empty filter banner readability in dark & hc
      await page.locator('#fc-section .alloflow-glossary-card').nth(1).locator('.flashcard-mark-btn[data-status="got-it"]').click();
      await page.locator('#fc-section .alloflow-glossary-filter-learning').click();
      for (const theme of ['dark', 'sepia', 'hc']) {
        await switchTheme(page, theme);
        const banners = await ratios(
          page,
          '#fc-section .alloflow-glossary-mastered, #fc-section .alloflow-glossary-empty-msg, #fc-section .alloflow-glossary-reset-filter'
        );
        expect(banners.length).toBe(3);
        expect(banners.filter(s => s.ratio < 4.5), `flash-cards banners ${theme}`).toEqual([]);
      }
    } finally {
      await page.close();
    }

    // Self-Test Table + Bilingual + Word Wall contrast verification
    const multiModes = [
      { mode: 'table', cfg: { glossarySelfTest: true }, sel: 'details.alloflow-glossary-cell > summary, .alloflow-glossary-selftest-progress, .alloflow-glossary-controls button' },
      { mode: 'bilingual', cfg: {}, sel: '.alloflow-glossary-bilingual thead th, .alloflow-glossary-bilingual tbody th, .alloflow-glossary-bilingual tbody td, .alloflow-gloss-trans-term' },
      { mode: 'word-wall', cfg: { glossaryWordWallDefinition: true }, sel: '.alloflow-word-wall-term, .alloflow-word-wall-def' },
    ];

    for (const entry of multiModes) {
      const modePage = await openPackPage(pack([richGlossary('m1')], { glossaryDisplayMode: entry.mode, ...entry.cfg }));
      try {
        for (const theme of ['light', 'dark', 'sepia', 'hc']) {
          await switchTheme(modePage, theme);
          const samples = await ratios(modePage, entry.sel);
          expect(samples.length, `${entry.mode} ${theme} elements`).toBeGreaterThan(0);
          expect(samples.filter(s => s.ratio < 4.5), `${entry.mode} ${theme}`).toEqual([]);
        }
        // Print from dark must restore readable print contrast
        await switchTheme(modePage, 'dark');
        await modePage.emulateMedia({ media: 'print' });
        const printSel = entry.mode === 'word-wall'
          ? '.alloflow-word-wall-term, .alloflow-word-wall-def'
          : entry.mode === 'bilingual'
            ? '.alloflow-glossary-bilingual tbody th, .alloflow-glossary-bilingual tbody td'
            : '.alloflow-glossary-section .gloss-term';
        const printSamples = await ratios(modePage, printSel);
        expect(printSamples.length).toBeGreaterThan(0);
        expect(printSamples.filter(s => s.ratio < 4.5), `${entry.mode} print from dark`).toEqual([]);
      } finally {
        await modePage.close();
      }
    }
  }, 120_000);
});
