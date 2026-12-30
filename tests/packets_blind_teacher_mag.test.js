import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';

function bootPage(htmlFile) {
  const html = readFileSync(htmlFile, 'utf8');
  const dom = new JSDOM(html, {
    url: 'https://school.test/' + htmlFile,
    runScripts: 'outside-only'
  });
  const w = dom.window;
  const doc = w.document;
  // Provide minimal Blob/URL stubs so download/export actions run cleanly in JSDOM
  if (!w.URL.createObjectURL) w.URL.createObjectURL = () => 'blob:mock-url';
  if (!w.URL.revokeObjectURL) w.URL.revokeObjectURL = () => {};
  w.HTMLElement.prototype.scrollIntoView = () => {};
  for (const tag of doc.querySelectorAll('script[src]')) {
    const src = tag.getAttribute('src');
    if (src) w.eval(readFileSync(src, 'utf8'));
  }
  doc.dispatchEvent(new w.Event('DOMContentLoaded'));
  return { dom, w, doc };
}

describe('300-500% Magnification & Blind-Teacher Parity', () => {
  it('packets-results: elevates file import, provides inline adjacent statuses, semantic tables, scroll regions, and accessible SVGs', async () => {
    const { w, doc } = bootPage('packets-results.html');
    try {
      // File import elevated to primary button alongside QR scanning
      const addMore = doc.getElementById('add-more');
      expect(addMore).not.toBeNull();
      expect(addMore.classList.contains('btn-primary')).toBe(true);
      expect(doc.getElementById('scan-more-qr')).not.toBeNull();

      // Load built-in sample results to populate all tables, charts, and controls
      const samplesBtn = doc.getElementById('samples');
      expect(samplesBtn).not.toBeNull();
      samplesBtn.click();
      for (let i = 0; i < 40 && doc.getElementById('state-results').hidden; i++) {
        await new Promise((r) => setTimeout(r, 15));
      }
      expect(doc.getElementById('state-results').hidden).toBe(false);

      // Adjacent inline status updates right next to Samples button
      const sampleStatus = doc.querySelector('[data-inline-status-for="samples"]');
      expect(sampleStatus).not.toBeNull();
      expect(sampleStatus.getAttribute('role')).toBe('status');
      expect(sampleStatus.getAttribute('aria-live')).toBe('polite');
      expect(sampleStatus.textContent.trim().length).toBeGreaterThan(0);

      // Save CSV updates inline status adjacent to #save-csv
      doc.getElementById('save-csv').click();
      const csvStatus = doc.querySelector('[data-inline-status-for="save-csv"]');
      expect(csvStatus).not.toBeNull();
      expect(csvStatus.textContent.trim().length).toBeGreaterThan(0);

      // Every rendered table has <caption>, <th scope="col">, and is inside a keyboard-focusable scroll region or accessible wrapper
      const tables = [...doc.querySelectorAll('table')];
      expect(tables.length).toBeGreaterThan(0);
      for (const tbl of tables) {
        const cap = tbl.querySelector('caption');
        expect(cap && cap.textContent.trim().length > 0, 'missing caption on table').toBe(true);
        const colThs = [...tbl.querySelectorAll('thead th')];
        if (colThs.length) {
          for (const th of colThs) expect(th.getAttribute('scope')).toBe('col');
        }
        const scrollParent = tbl.closest('.table-scroll');
        if (scrollParent) {
          expect(scrollParent.getAttribute('tabindex')).toBe('0');
          expect(scrollParent.getAttribute('role')).toBe('region');
        }
      }

      // Every SVG in the page is either decorative (aria-hidden="true") or has role="img" + aria-label + <title>
      const svgs = [...doc.querySelectorAll('svg')];
      expect(svgs.length).toBeGreaterThan(0);
      for (const svg of svgs) {
        const isHidden = svg.getAttribute('aria-hidden') === 'true';
        if (!isHidden) {
          expect(svg.getAttribute('role')).toBe('img');
          expect((svg.getAttribute('aria-label') || '').trim().length).toBeGreaterThan(0);
          expect(svg.querySelector('title')).not.toBeNull();
        }
      }

      // CSS includes scroll-margin-top and .inline-action-status styling
      const css = readFileSync('packets-results.css', 'utf8');
      expect(css).toContain('.inline-action-status');
      expect(css).toContain('scroll-margin-top');
    } finally {
      w.close();
    }
  });

  it('packets-district-console: provides primary keyboard file import, adjacent inline statuses, table captions/scopes/regions, and accessible SVG charts', () => {
    const { w, doc } = bootPage('packets-district-console.html');
    try {
      // Equal primary keyboard-accessible file import button
      const importBtn = doc.getElementById('dc-import-files-btn');
      expect(importBtn).not.toBeNull();
      expect(importBtn.tagName).toBe('BUTTON');
      expect(importBtn.classList.contains('dc-btn-primary')).toBe(true);

      // Load sample demo data
      const loadDemoBtn = doc.getElementById('dc-load-demo');
      expect(loadDemoBtn).not.toBeNull();
      loadDemoBtn.click();

      const demoStatus = doc.querySelector('[data-inline-status-for="dc-load-demo"]');
      expect(demoStatus).not.toBeNull();
      expect(demoStatus.getAttribute('role')).toBe('status');
      expect(demoStatus.getAttribute('aria-live')).toBe('polite');
      expect(demoStatus.textContent).toContain('12');

      // Export consolidated CSV updates adjacent inline status
      doc.getElementById('dc-export-csv').click();
      const exportStatus = doc.querySelector('[data-inline-status-for="dc-export-csv"]');
      expect(exportStatus).not.toBeNull();
      expect(exportStatus.textContent).toContain('CSV');

      // Filtering updates inline status adjacent to #dc-roster-filter
      const filterSel = doc.getElementById('dc-roster-filter');
      if (filterSel && filterSel.options.length > 1) {
        filterSel.selectedIndex = 1;
        filterSel.dispatchEvent(new w.Event('change', { bubbles: true }));
        const filterStatus = doc.querySelector('[data-inline-status-for="dc-roster-filter"]');
        expect(filterStatus).not.toBeNull();
        expect(filterStatus.textContent.trim().length).toBeGreaterThan(0);
      }

      // All core tables have <caption>, <th scope="col">, <th scope="row">, and tabindex="0" role="region" scroll containers
      const studentTable = doc.getElementById('dc-student-table');
      expect(studentTable).not.toBeNull();
      expect(studentTable.querySelector('caption').textContent.trim().length).toBeGreaterThan(0);
      expect(studentTable.querySelectorAll('tbody th[scope="row"]').length).toBeGreaterThan(0);
      const wrap = studentTable.closest('.dc-table-wrap');
      expect(wrap.getAttribute('tabindex')).toBe('0');
      expect(wrap.getAttribute('role')).toBe('region');

      for (const tbl of doc.querySelectorAll('table')) {
        const cap = tbl.querySelector('caption');
        expect(cap && cap.textContent.trim().length > 0).toBe(true);
      }

      // Every SVG has either aria-hidden="true" or role="img" + aria-label + <title>
      for (const svg of doc.querySelectorAll('svg')) {
        if (svg.getAttribute('aria-hidden') !== 'true') {
          expect(svg.getAttribute('role')).toBe('img');
          expect((svg.getAttribute('aria-label') || '').trim().length).toBeGreaterThan(0);
          expect(svg.querySelector('title')).not.toBeNull();
        }
      }

      const css = readFileSync('packets-district-console.css', 'utf8');
      expect(css).toContain('.inline-action-status');
      expect(css).toContain('scroll-margin-top');
    } finally {
      w.close();
    }
  });

  it('packets-qr: elevates non-camera guidance and keyboard file import alongside QR scanning, with accessible table and inline status', async () => {
    const { w, doc } = bootPage('packets-qr.html');
    try {
      // Non-camera guidance banner & direct link to Add up results
      const guidanceTitle = doc.getElementById('qr-non-camera-title');
      const guidanceLink = doc.getElementById('qr-non-camera-link');
      expect(guidanceTitle).not.toBeNull();
      expect(guidanceLink).not.toBeNull();
      expect(guidanceLink.getAttribute('href')).toContain('packets-results.html');

      // Keyboard-accessible primary file import button + file input
      const importBtn = doc.getElementById('qr-file-import-btn');
      const importInput = doc.getElementById('qr-file-import');
      expect(importBtn).not.toBeNull();
      expect(importBtn.tagName).toBe('BUTTON');
      expect(importInput).not.toBeNull();
      expect(importInput.type).toBe('file');

      // Selecting a file without AFQR1 codes gives immediate adjacent inline status feedback
      const mockFile = { name: 'sample.txt', text: async () => 'hello world' };
      Object.defineProperty(importInput, 'files', { value: [mockFile], configurable: true });
      importInput.dispatchEvent(new w.Event('change', { bubbles: true }));
      for (let i = 0; i < 20 && !doc.querySelector('[data-inline-status-for="qr-file-import-btn"]')?.textContent; i++) {
        await new Promise((r) => setTimeout(r, 10));
      }
      const importStatus = doc.querySelector('[data-inline-status-for="qr-file-import-btn"]');
      expect(importStatus).not.toBeNull();
      expect(importStatus.getAttribute('role')).toBe('status');
      expect(importStatus.getAttribute('aria-live')).toBe('polite');
      expect(importStatus.textContent).toContain('sample.txt');

      // Clear button updates inline status
      const clearBtn = doc.getElementById('clear-collected');
      clearBtn.click();
      const clearStatus = doc.querySelector('[data-inline-status-for="clear-collected"]');
      expect(clearStatus).not.toBeNull();
      expect(clearStatus.textContent).toContain('Cleared');

      // Collected table accessibility: caption, scope="col", keyboard-focusable scroll container
      const table = doc.querySelector('.qr-table');
      expect(table).not.toBeNull();
      expect(table.querySelector('caption').textContent.trim().length).toBeGreaterThan(0);
      for (const th of table.querySelectorAll('thead th')) {
        expect(th.getAttribute('scope')).toBe('col');
      }
      const scroll = doc.querySelector('.qr-table-scroll');
      expect(scroll.getAttribute('tabindex')).toBe('0');
      expect(scroll.getAttribute('role')).toBe('region');

      // All SVGs tagged
      for (const svg of doc.querySelectorAll('svg')) {
        expect(svg.getAttribute('aria-hidden') === 'true' || svg.getAttribute('role') === 'img').toBe(true);
      }
    } finally {
      w.close();
    }
  });

  it('packets-open.js: transfers deterministic heading focus (tabindex="-1" + .focus()) with scroll-margin-top CSS and zero inline style=', async () => {
    const src = readFileSync('packets-open.js', 'utf8');
    expect(src).toContain('focusStepHeading');
    expect(src).toContain('scroll-margin-top');
    expect(src).not.toMatch(/\.innerHTML\s*=/);
    expect(src).not.toMatch(/setAttribute\(\s*['"]style['"]/);

    const { w, doc } = bootPage('packets-open.html');
    try {
      // Trigger a problem transition by feeding a corrupt file into #file
      const fileInput = doc.getElementById('file');
      expect(fileInput).not.toBeNull();
      const badFile = {
        name: 'not-a-packet.txt',
        size: 12,
        text: async () => 'plain text',
        arrayBuffer: async () => new TextEncoder().encode('plain text').buffer
      };
      Object.defineProperty(fileInput, 'files', { value: [badFile], configurable: true });
      fileInput.dispatchEvent(new w.Event('change', { bubbles: true }));

      await new Promise((resolve) => setTimeout(resolve, 40));
      const prob = doc.getElementById('problem');
      expect(prob.hidden).toBe(false);
      expect(prob.getAttribute('tabindex')).toBe('-1');
      expect(doc.activeElement).toBe(prob);
      const focusStyle = doc.getElementById('packets-open-step-focus-style');
      expect(focusStyle).not.toBeNull();
      expect(focusStyle.textContent).toContain('scroll-margin-top');
      expect(doc.querySelectorAll('[style]')).toHaveLength(0);
    } finally {
      w.close();
    }
  });

  it('enforces strict CSP compliance across all owned magnification and bilingual files (zero live .innerHTML or inline style=)', () => {
    const files = [
      'packets-results.html',
      'packets-results.js',
      'packets-district-console.html',
      'packets-district-console.js',
      'packets-qr.html',
      'packets-qr.js',
      'packets-open.js',
      'packets_station_bilingual.js',
      'packets_plaafp.js'
    ];
    for (const f of files) {
      const text = readFileSync(f, 'utf8');
      if (f.endsWith('.js')) {
        expect(text, f).not.toMatch(/\.innerHTML\s*=/);
        expect(text, f).not.toMatch(/\.outerHTML\s*=/);
        expect(text, f).not.toMatch(/insertAdjacentHTML\s*\(/);
      }
      if (f.endsWith('.html')) {
        expect(text, f).not.toMatch(/\sstyle\s*=/i);
      }
    }
  });
});
