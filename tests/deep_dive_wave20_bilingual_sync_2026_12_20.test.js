/**
 * Wave 20: Bilingual side-by-side English reference pane cleanup,
 * section-aligned scroll sync, Sync toggle, and axe-core WCAG check.
 */
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const REPO_ROOT = path.resolve(__dirname, '..');
const { injectLanguageSwitcherBar, injectBilingualReviewEditor } = require(
  '../desktop/mcp/multilingual_translation_kit.cjs'
);

function buildMockDeckHtml({ lang, title, prefix, extraFiller = false, includeReaderChrome = false }) {
  const sections = [];
  for (let i = 1; i <= 12; i++) {
    const filler = extraFiller
      ? `<p>Extra wrapped translated detail line A for card ${i}.</p><p>Extra wrapped translated detail line B for card ${i}.</p><p>Extra wrapped translated detail line C for card ${i}.</p>`
      : `<p>Concise source text for card ${i}.</p>`;
    sections.push(
      `<section class="slide" style="border:1px solid #cbd5e1;border-radius:8px;padding:18px;margin:0 0 18px;background:#fff;">` +
        `<p style="margin:0 0 4px;font-size:12px;font-weight:700;">${prefix} ${i}</p>` +
        `<h2 style="margin:0 0 8px;">Heading ${i}</h2>${filler}</section>`
    );
  }
  const readerBar = includeReaderChrome
    ? `<div id="allo-reader-bar"><button type="button">Listen to This Document</button><a href="doc.mp3">Download MP3</a><a href="doc.brf">Download Braille</a><a href="doc.epub">Download EPUB 3</a><audio controls src="doc.mp3"></audio></div>` +
      `<nav class="allo-lv-bar" data-allo-low-vision-bar="1"><button type="button">150%</button></nav>`
    : '';
  return [
    `<!DOCTYPE html><html lang="${lang}"><head><meta charset="utf-8"><title>${title}</title></head>`,
    `<body style="margin:0;font-family:system-ui,sans-serif;background:#f1f5f9;color:#0f172a;">`,
    `<main id="main">${readerBar}\n${sections.join('\n')}</main>`,
    `</body></html>`,
  ].join('\n');
}

describe('Wave 20: Bilingual English Reference Alignment & Scroll Sync', () => {
  it('injects sticky header, Sync scroll toggle, non-content chrome stripping, and preserves print CSS', () => {
    const raw = buildMockDeckHtml({ lang: 'ach', title: 'Pre-K (Acholi)', prefix: 'POT CAL' });
    const withNav = injectLanguageSwitcherBar(raw, {
      currentLang: 'ach',
      availableLangs: [
        { code: 'en', href: 'accessible_en.html' },
        { code: 'ach', href: 'accessible_ach.html' },
      ],
    });
    const out = injectBilingualReviewEditor(withNav, {
      currentLang: 'ach',
      sourceEnglishHref: 'accessible_en.html',
      docSlug: '03_prek_parent_u_2',
    });

    expect(out).toContain('id="allo-bi-sync-btn"');
    expect(out).toContain('aria-pressed="true"');
    expect(out).toContain('id="allo-bi-sync-note"');
    expect(out).toContain('#allo-reader-bar');
    expect(out).toContain('[data-allo-low-vision-bar]');
    expect(out).toContain('max-height:calc(100vh - 1.5rem)');
    expect(out).toContain('min-width:0;');
    expect(out).toContain('@media print{[data-allo-bilingual-review],[data-allo-bi-en-pane]{display:none!important;}}');
    // Idempotency
    expect(
      injectBilingualReviewEditor(out, {
        currentLang: 'ach',
        sourceEnglishHref: 'accessible_en.html',
        docSlug: '03_prek_parent_u_2',
      })
    ).toBe(out);
  });

  it('strips English reader/audio chrome and aligns SLIDE 5 with POT CAL 5 in real Chromium with 0 axe violations', async () => {
    let chromium;
    const mcpPwPath = path.join(REPO_ROOT, 'desktop/mcp/runtime/node_modules/playwright');
    if (fs.existsSync(mcpPwPath)) {
      ({ chromium } = require(mcpPwPath));
    } else {
      ({ chromium } = require('playwright'));
    }
    const axeSource = fs.readFileSync(path.join(REPO_ROOT, 'desktop/mcp/vendor/axe.min.js'), 'utf8');

    const enHtml = buildMockDeckHtml({
      lang: 'en',
      title: 'Pre-K (English)',
      prefix: 'SLIDE',
      extraFiller: false,
      includeReaderChrome: true,
    });
    const achBase = buildMockDeckHtml({
      lang: 'ach',
      title: 'Pre-K (Acholi)',
      prefix: 'POT CAL',
      extraFiller: true,
    });
    const achWithNav = injectLanguageSwitcherBar(achBase, {
      currentLang: 'ach',
      availableLangs: [
        { code: 'en', href: 'accessible_en.html' },
        { code: 'ach', href: 'accessible_ach.html' },
      ],
    });
    const achHtml = injectBilingualReviewEditor(achWithNav, {
      currentLang: 'ach',
      sourceEnglishHref: 'accessible_en.html',
      docSlug: '03_prek_parent_u_2',
    });

    const server = http.createServer((req, res) => {
      if (req.url === '/accessible_en.html') {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(enHtml);
        return;
      }
      if (req.url === '/accessible_ach.html') {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(achHtml);
        return;
      }
      res.writeHead(404);
      res.end('Not found');
    });

    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const port = server.address().port;
    let browser;
    try {
      browser = await chromium.launch({
        headless: true,
        args: ['--no-sandbox', '--disable-dev-shm-usage'],
      });
      const context = await browser.newContext({ viewport: { width: 1440, height: 820 } });
      const page = await context.newPage();
      await page.route('**/*', (route) => {
        const u = route.request().url();
        if (u.startsWith(`http://127.0.0.1:${port}/`)) return route.continue();
        return route.abort();
      });

      await page.goto(`http://127.0.0.1:${port}/accessible_ach.html`, { waitUntil: 'domcontentloaded' });
      await page.click('#allo-bi-en-btn');
      await page.waitForFunction(() => {
        const b = document.getElementById('allo-bi-en-body');
        return b && b.querySelectorAll('section.slide').length === 12;
      });

      // Verify non-content audio/download/low-vision bars were stripped from cloned English pane
      const strippedCheck = await page.evaluate(() => {
        const b = document.getElementById('allo-bi-en-body');
        return {
          hasReaderBar: !!b.querySelector('#allo-reader-bar'),
          hasLvBar: !!b.querySelector('[data-allo-low-vision-bar]'),
          hasAudio: !!b.querySelector('audio'),
          slideCount: b.querySelectorAll('section.slide').length,
        };
      });
      expect(strippedCheck).toEqual({
        hasReaderBar: false,
        hasLvBar: false,
        hasAudio: false,
        slideCount: 12,
      });

      // Scroll translated right pane so POT CAL 5 sits right below the sticky English header
      const alignment = await page.evaluate(async () => {
        const pane = document.getElementById('allo-bi-en-pane');
        const head = pane.querySelector('.allo-bi-en-pane-head');
        const rightSlides = document.querySelectorAll('main > section.slide');
        const leftSlides = document.querySelectorAll('#allo-bi-en-body section.slide');
        const headH = head.getBoundingClientRect().height;
        const stickyTop = parseFloat(getComputedStyle(pane).top) || 12;

        // Test card 5 (index 4)
        const targetTop5 = rightSlides[4].getBoundingClientRect().top + window.scrollY;
        window.scrollTo(0, targetTop5 - stickyTop - headH - 8);
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        await new Promise((r) => setTimeout(r, 80));
        const res5 = {
          leftTop: Math.round(leftSlides[4].getBoundingClientRect().top),
          rightTop: Math.round(rightSlides[4].getBoundingClientRect().top),
          delta: Math.round(Math.abs(leftSlides[4].getBoundingClientRect().top - rightSlides[4].getBoundingClientRect().top)),
          paneTop: Math.round(pane.getBoundingClientRect().top),
          note: document.getElementById('allo-bi-sync-note').textContent,
          scrollTop: pane.scrollTop,
        };

        // Test card 8 (index 7) to confirm deep-scroll alignment stays exact even when right cards wrap taller
        const targetTop8 = rightSlides[7].getBoundingClientRect().top + window.scrollY;
        window.scrollTo(0, targetTop8 - stickyTop - headH - 8);
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        await new Promise((r) => setTimeout(r, 80));
        const res8 = {
          leftTop: Math.round(leftSlides[7].getBoundingClientRect().top),
          rightTop: Math.round(rightSlides[7].getBoundingClientRect().top),
          delta: Math.round(Math.abs(leftSlides[7].getBoundingClientRect().top - rightSlides[7].getBoundingClientRect().top)),
          scrollTop: pane.scrollTop,
        };

        return { res5, res8 };
      });
      expect(alignment.res5.scrollTop).toBeGreaterThan(0);
      expect(alignment.res5.note).toBe('Synced by section (12 pairs)');
      expect(alignment.res5.delta, JSON.stringify(alignment)).toBeLessThanOrEqual(4);
      expect(alignment.res8.delta, JSON.stringify(alignment)).toBeLessThanOrEqual(4);

      // Toggle Sync scroll OFF and verify manual pane scrolling stays put
      await page.click('#allo-bi-sync-btn');
      const freeScrollState = await page.evaluate(async () => {
        const btn = document.getElementById('allo-bi-sync-btn');
        const pane = document.getElementById('allo-bi-en-pane');
        pane.scrollTop = 0;
        window.scrollTo(0, 600);
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        await new Promise((r) => setTimeout(r, 80));
        return {
          pressed: btn.getAttribute('aria-pressed'),
          scrollTop: pane.scrollTop,
          note: document.getElementById('allo-bi-sync-note').textContent,
        };
      });
      expect(freeScrollState).toEqual({
        pressed: 'false',
        scrollTop: 0,
        note: 'Free scroll (sync off)',
      });

      // Run axe-core WCAG 2.2 AA check on open split view
      await page.addScriptTag({ content: axeSource });
      const axeViolations = await page.evaluate(async () => {
        const res = await window.axe.run(document, {
          runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
        });
        return res.violations.map((v) => ({ id: v.id, impact: v.impact, count: v.nodes.length }));
      });
      expect(axeViolations).toEqual([]);
    } finally {
      if (browser) await browser.close();
      await new Promise((resolve) => server.close(resolve));
    }
  }, 60000);
});
