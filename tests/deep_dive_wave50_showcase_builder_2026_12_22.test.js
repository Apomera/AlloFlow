import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { describe, it, expect } from 'vitest';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ShowcaseBuilder = require('../desktop/mcp/remediation_showcase_builder.cjs');

function mkTmp() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-w50-showcase-'));
}

describe('Wave 50: remediation_showcase_builder landmarks, dynamic scroll regions, and impact/length sorting', () => {
  it('wraps skip-link in <nav class="skip-nav"> across all 3 pages and uses dynamic .table-wrap tabindex', () => {
    const dir = mkTmp();
    try {
      const built = ShowcaseBuilder.buildOrganizationShowcasePortal({
        outputDir: dir,
        orgName: 'Wave 50 Test Org',
        contactEmail: 'access@example.edu',
        results: [
          { id: 'doc1', title: 'Alpha Policy', category: 'Policy', pages: 4, origFailedChecks: 10, newFailedChecks: 0, newPassedChecks: 1200, relHtml: 'd1.html' },
        ],
      });
      for (const p of [built.indexPath, built.requestPath, built.comparePath]) {
        const html = fs.readFileSync(p, 'utf8');
        expect(html).toContain('<nav class="skip-nav" aria-label="Skip link"><a class="skip-link" href="#main-content">');
        expect(html).not.toMatch(/<body>\s*<a class="skip-link"/);
        expect(html).not.toMatch(/\.(?:innerHTML|outerHTML)\s*=|\binsertAdjacentHTML\s*\(|\bdocument\.write\s*\(/i);
      }

      const indexHtml = fs.readFileSync(built.indexPath, 'utf8');
      expect(indexHtml).not.toMatch(/class="table-wrap"[^>]*(?:role="region"|tabindex="0")/);
      expect(indexHtml).toContain('data-scroll-label="Pilot documents and accessible formats"');
      expect(indexHtml).toContain('data-allo-scroll-tabindex="1"');

      const dom = new JSDOM(indexHtml, { runScripts: 'dangerously', url: 'https://example.edu/showcase/index.html' });
      const wrap = dom.window.document.querySelector('.table-wrap');
      expect(wrap.getAttribute('tabindex')).toBeNull();
      expect(wrap.getAttribute('role')).toBeNull();

      Object.defineProperty(wrap, 'scrollWidth', { configurable: true, get: () => 820 });
      Object.defineProperty(wrap, 'clientWidth', { configurable: true, get: () => 333 });
      dom.window.__alloSyncScrollRegions();
      expect(wrap.getAttribute('tabindex')).toBe('0');
      expect(wrap.getAttribute('role')).toBe('group');
      expect(wrap.getAttribute('aria-label')).toBe('Pilot documents and accessible formats');

      Object.defineProperty(wrap, 'scrollWidth', { configurable: true, get: () => 333 });
      dom.window.__alloSyncScrollRegions();
      expect(wrap.getAttribute('tabindex')).toBeNull();
      expect(wrap.getAttribute('role')).toBeNull();
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it('pre-sorts initial DOM by impact, keeps penalized docs below ready flagships, and supports all Wave 49 sort modes + URL sync', () => {
    const dir = mkTmp();
    try {
      const inputResults = [
        { id: 'short_plain', title: 'Beta Short Memo', category: 'Memo', pages: 1, origFailedChecks: 5, newFailedChecks: 0, newPassedChecks: 300, relHtml: 's.html' },
        { id: 'broken_big', title: 'Archived Broken Form', category: 'Form', pages: 90, livePdfWidgets: 150, requiresReExtraction: true, newFailedChecks: 40, newPassedChecks: 100, relHtml: 'b.html' },
        { id: 'long_handbook', title: 'Zulu Handbook', category: 'Guide', pages: 180, tables: 12, origFailedChecks: 500, newFailedChecks: 0, newPassedChecks: 120000, relHtml: 'h.html' },
        { id: 'acro_flagship', title: 'Delta Fillable Form', category: 'Form', pages: 4, livePdfWidgets: 82, mathMlAfCount: 20, origFailedChecks: 200, newFailedChecks: 0, newPassedChecks: 16000, relHtml: 'f.html', relAudio: 'f.mp3' },
        { id: 'no_pages', title: 'Alpha Unpaged Note', category: 'Memo', newFailedChecks: 0, newPassedChecks: 50, relHtml: 'n.html' },
      ];
      const built = ShowcaseBuilder.buildOrganizationShowcasePortal({
        outputDir: dir,
        orgName: 'Wave 50 Sort Pilot',
        results: inputResults,
      });

      // Summary keeps caller order untouched while index.html DOM is pre-sorted by impact.
      const summary = JSON.parse(fs.readFileSync(built.summaryPath, 'utf8'));
      expect(summary.results.map((r) => r.id)).toEqual(inputResults.map((r) => r.id));

      expect(ShowcaseBuilder.computeImpactScore(inputResults[3])).toBeGreaterThan(ShowcaseBuilder.computeImpactScore(inputResults[0]));
      expect(ShowcaseBuilder.computeImpactScore(inputResults[0])).toBeGreaterThan(ShowcaseBuilder.computeImpactScore(inputResults[1]));
      expect(ShowcaseBuilder.computeFeatureScore(inputResults[3])).toBeGreaterThan(ShowcaseBuilder.computeFeatureScore(inputResults[2]));

      const indexHtml = fs.readFileSync(built.indexPath, 'utf8');
      const dom = new JSDOM(indexHtml, { runScripts: 'dangerously', url: 'https://example.edu/pilot/index.html?sort=pages_desc' });
      const doc = dom.window.document;
      const sel = doc.getElementById('sortFilter');
      const resetBtn = doc.getElementById('resetFilter');
      const order = () => Array.from(doc.querySelectorAll('#docRows tr[data-q]')).map((tr) => tr.getAttribute('data-title'));

      // Legacy ?sort=pages_desc mapped to pages-desc on load.
      expect(sel.value).toBe('pages-desc');
      expect(order()[0]).toBe('zulu handbook');
      expect(resetBtn.hidden).toBe(false);

      // pages-asc places 1-page doc first and missing-page doc last.
      sel.value = 'pages-asc';
      sel.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
      expect(order()[0]).toBe('beta short memo');
      expect(order()[order().length - 1]).toBe('alpha unpaged note');
      expect(dom.window.location.search).toContain('sort=pages-asc');

      // features-desc puts 82-widget audio form first.
      sel.value = 'features-desc';
      sel.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
      expect(order()[0]).toBe('delta fillable form');

      // title sorts alphabetically.
      sel.value = 'title';
      sel.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
      expect(order()[0]).toBe('alpha unpaged note');

      // Reset restores impact default and clears ?sort= URL param.
      resetBtn.click();
      expect(sel.value).toBe('impact');
      expect(resetBtn.hidden).toBe(true);
      expect(dom.window.location.search).toBe('');
      expect(order()[0]).toBe('delta fillable form');
      expect(order()[order().length - 1]).toBe('archived broken form');

      // Verify raw HTML pre-JS order also starts with impact flagship and ends with penalized doc.
      const rawTitles = Array.from(new JSDOM(indexHtml).window.document.querySelectorAll('#docRows tr[data-q]')).map((tr) => tr.getAttribute('data-title'));
      expect(rawTitles[0]).toBe('delta fillable form');
      expect(rawTitles[rawTitles.length - 1]).toBe('archived broken form');
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });
});
