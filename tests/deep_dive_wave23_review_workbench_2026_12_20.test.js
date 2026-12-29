import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const Workbench = require('../desktop/mcp/review_workbench_builder.cjs');

const SOURCE_PATH = path.resolve(__dirname, '../desktop/mcp/review_workbench_builder.cjs');
const EXPECTED_CSP = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; frame-src 'self'; base-uri 'none'; form-action 'none'";

function extractEmbeddedJson(html) {
  const m = html.match(/<script\s+id="workbench-data"\s+type="application\/json">([\s\S]*?)<\/script>/i);
  expect(m, 'missing embedded #workbench-data script block').toBeTruthy();
  return m[1];
}

function extractInlineAppScript(html) {
  const scripts = [...html.matchAll(/<script(?:\s+[^>]*)?>([\s\S]*?)<\/script>/gi)];
  const appScript = scripts.find((m) => !/type\s*=\s*["']application\/json["']/i.test(m[0]));
  expect(appScript, 'missing inline workbench app script').toBeTruthy();
  return appScript[1];
}

/**
 * Lightweight, JSDOM-free DOM harness sufficient to execute the actual generated
 * inline workbench <script> inside node:vm and exercise real UI state, guards,
 * tab filtering, URL sanitization, rubric persistence, file loading, and exports.
 */
function createMiniDom(html) {
  const byId = new Map();
  const bySelectorAll = new Map();
  const windowListeners = new Map();
  const downloads = [];

  class MiniElement {
    constructor(tagName, attrs = {}) {
      this.tagName = String(tagName || 'div').toUpperCase();
      this.attrs = new Map();
      this.listeners = new Map();
      this.children = [];
      this.parentNode = null;
      this.textContent = '';
      this.value = '';
      this.checked = false;
      this.disabled = false;
      this.hidden = false;
      this.className = '';
      this.files = [];
      this.focused = false;
      for (const [k, v] of Object.entries(attrs)) {
        this.setAttribute(k, v);
      }
    }
    get firstChild() {
      return this.children[0] || null;
    }
    appendChild(child) {
      if (child.parentNode) child.parentNode.removeChild(child);
      child.parentNode = this;
      this.children.push(child);
      return child;
    }
    removeChild(child) {
      const idx = this.children.indexOf(child);
      if (idx !== -1) {
        this.children.splice(idx, 1);
        child.parentNode = null;
      }
      return child;
    }
    setAttribute(name, val) {
      const k = String(name).toLowerCase();
      const s = String(val);
      this.attrs.set(k, s);
      if (k === 'id') byId.set(s, this);
      if (k === 'class') this.className = s;
      if (k === 'value') this.value = s;
      if (k === 'hidden') this.hidden = true;
      if (k === 'checked') this.checked = true;
      if (k === 'disabled') this.disabled = true;
    }
    getAttribute(name) {
      const k = String(name).toLowerCase();
      return this.attrs.has(k) ? this.attrs.get(k) : null;
    }
    removeAttribute(name) {
      const k = String(name).toLowerCase();
      this.attrs.delete(k);
      if (k === 'hidden') this.hidden = false;
      if (k === 'disabled') this.disabled = false;
    }
    addEventListener(type, fn) {
      if (!this.listeners.has(type)) this.listeners.set(type, []);
      this.listeners.get(type).push(fn);
    }
    dispatch(type, ev = {}) {
      const eventObj = {
        type,
        preventDefault() { this.defaultPrevented = true; },
        defaultPrevented: false,
        ...ev,
      };
      const list = this.listeners.get(type) || [];
      for (const fn of list) fn.call(this, eventObj);
      return eventObj;
    }
    click() {
      const dl = this.download || this.attrs.get('download');
      if (this.tagName === 'A' && dl) {
        downloads.push({
          filename: dl,
          href: this.href || this.attrs.get('href'),
        });
      }
      return this.dispatch('click');
    }
    focus() {
      this.focused = true;
    }
  }

  function parseAttrs(attrText) {
    const out = {};
    const re = /([a-zA-Z_:][\w:.-]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g;
    let m;
    while ((m = re.exec(attrText)) !== null) {
      out[m[1]] = m[2] ?? m[3] ?? m[4] ?? '';
    }
    return out;
  }

  // Register every element with an id/class/name/data-* we interact with
  const tagRe = /<(button|input|select|textarea|iframe|a|p|span|div|ul|h2|h3|strong|tbody|form)\b([^>]*)>/gi;
  const tabs = [];
  const paneBtns = [];
  const decisionRadios = [];
  let m;
  while ((m = tagRe.exec(html)) !== null) {
    const tag = m[1];
    const attrs = parseAttrs(m[2] || '');
    const el = new MiniElement(tag, attrs);
    if (el.getAttribute('data-tab') && /\btab-btn\b/.test(el.className)) tabs.push(el);
    if (el.getAttribute('data-pane') && /\bpane-btn\b/.test(el.className)) paneBtns.push(el);
    if (el.getAttribute('name') === 'decision' && el.getAttribute('type') === 'radio') decisionRadios.push(el);
  }

  const dataEl = new MiniElement('script', { id: 'workbench-data', type: 'application/json' });
  dataEl.textContent = extractEmbeddedJson(html);
  byId.set('workbench-data', dataEl);

  bySelectorAll.set('.tab-btn[data-tab]', tabs);
  bySelectorAll.set('.pane-btn[data-pane]', paneBtns);
  bySelectorAll.set('input[name="decision"]', decisionRadios);

  const body = new MiniElement('body');
  const createdBlobs = [];
  const mockDocument = {
    body,
    getElementById(id) { return byId.get(id) || null; },
    querySelectorAll(sel) { return bySelectorAll.get(sel) || []; },
    createElement(tag) { return new MiniElement(tag); },
  };

  class MockBlob {
    constructor(parts, opts) {
      this.textContent = parts.join('');
      this.type = opts && opts.type ? opts.type : '';
      createdBlobs.push(this);
    }
  }

  class MockFileReader {
    readAsText(file) {
      if (file._error) {
        if (typeof this.onerror === 'function') this.onerror(new Error('read failed'));
        return;
      }
      this.result = file.content;
      if (typeof this.onload === 'function') this.onload();
    }
  }

  const mockWindow = {
    document: mockDocument,
    addEventListener(type, fn) {
      if (!windowListeners.has(type)) windowListeners.set(type, []);
      windowListeners.get(type).push(fn);
    },
    print() { mockWindow._printed = true; },
    _printed: false,
  };

  const sandbox = {
    window: mockWindow,
    document: mockDocument,
    Blob: MockBlob,
    FileReader: MockFileReader,
    URL: {
      createObjectURL(blob) {
        return `blob:mock-${createdBlobs.indexOf(blob)}`;
      },
      revokeObjectURL() {},
    },
    setTimeout(fn) { return fn; },
    Date,
    Object,
    Array,
    String,
    Number,
    JSON,
    RegExp,
    Error,
    isFinite,
    decodeURIComponent,
  };

  const scriptText = extractInlineAppScript(html);
  vm.runInNewContext(scriptText, sandbox, { filename: 'WORKBENCH.inline.js' });

  return {
    window: mockWindow,
    document: mockDocument,
    api: mockWindow.__ALLOFLOW_WORKBENCH_API__,
    tabs,
    paneBtns,
    decisionRadios,
    downloads,
    createdBlobs,
    get(id) { return byId.get(id) || null; },
    beforeUnload(ev) {
      const e = { preventDefault() { this.defaultPrevented = true; }, defaultPrevented: false, returnValue: undefined, ...ev };
      for (const fn of (windowListeners.get('beforeunload') || [])) fn(e);
      return e;
    },
  };
}

function makeSampleState() {
  return {
    schema: 'alloflow.day2_intake_queue.v1',
    updatedAt: '2026-12-20T20:00:00.000Z',
    items: [
      {
        id: 'doc-clean',
        title: 'Clean Family Handbook 2026',
        sourceRelPath: 'docs/clean/original.pdf',
        remediatedUrl: 'docs/clean/remediated.html',
        reportUrl: 'docs/clean/a11y_report.html',
        fileType: 'pdf',
        sha256: 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
        bytes: 4096,
        triageTier: 'T1_ACTIVE_VITAL',
        qualityGate: 'NEEDS_HUMAN_QA',
        reasons: ['awaiting_human_at_and_accuracy_review'],
      },
      {
        id: 'doc-reextract',
        title: 'Kerning Broken Bell Schedule',
        sourceRelPath: 'docs/reextract/original.pdf',
        remediatedUrl: 'docs/reextract/remediated.html',
        fileType: 'pdf',
        sha256: 'bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb',
        bytes: 8192,
        triageTier: 'T1_ACTIVE_VITAL',
        qualityGate: 'REQUIRES_RE_EXTRACTION',
        reasons: ['broken_cmap_detected'],
      },
      {
        id: 'doc-ocr',
        title: 'Scanned Immunization Form',
        sourceRelPath: 'docs/ocr/scan.pdf',
        fileType: 'pdf',
        sha256: 'cccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc',
        bytes: 12000,
        triageTier: 'T1_ACTIVE_VITAL',
        qualityGate: 'OCR_PENDING',
        reasons: ['image_only_scan_detected'],
      },
      {
        id: 'doc-stale',
        title: 'Updated Policy Missing Rebuild',
        sourceRelPath: 'docs/stale/policy.pdf',
        remediatedUrl: 'docs/stale/policy.html',
        reportUrl: 'docs/stale/report.html',
        fileType: 'pdf',
        sha256: 'dddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd',
        derivedFromSha256: '0000000000000000000000000000000000000000000000000000000000000000',
        staleArtifacts: ['remediated.html', 'accessible_es.html'],
        bytes: 5555,
        triageTier: 'T2_ACTIVE_CORE',
        qualityGate: 'NEEDS_HUMAN_QA',
        reasons: ['awaiting_human_at_and_accuracy_review'],
      },
      {
        id: 'doc-approved',
        title: 'Previously Approved Memo',
        sourceRelPath: 'docs/approved/memo.html',
        remediatedUrl: 'docs/approved/memo.html',
        fileType: 'html',
        sha256: 'eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee',
        bytes: 2048,
        triageTier: 'T2_ACTIVE_CORE',
        qualityGate: 'APPROVED_FOR_PUBLISH',
        decision: 'approved',
        reviewer: 'Jordan Lee',
        role: 'legal_approver',
        reviewedAt: '2026-12-20T18:00:00.000Z',
        notes: 'Verified with NVDA and VoiceOver.',
        rubric: {
          readingOrder: true,
          tableHeaders: true,
          imageAlt: true,
          acroformKeyboard: true,
          numbersDatesUrls: true,
        },
        reasons: [],
      },
    ],
  };
}

describe('Wave 23 Bar 2 — Standalone Non-Technical Browser Review Workbench', () => {
  it('has zero external dependencies, zero innerHTML, zero inline handlers, and zero network URLs in output', () => {
    const src = fs.readFileSync(SOURCE_PATH, 'utf8');
    const codeOnly = src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
    expect(src).not.toMatch(/\binnerHTML\b|\bouterHTML\b|\bdocument\.write\b|\beval\s*\(|\bnew\s+Function\b/);
    expect(codeOnly).not.toMatch(/chromium|playwright|puppeteer/i);
    // Only optional local relative require allowed
    const requires = [...src.matchAll(/require\(\s*['"]([^'"]+)['"]\s*\)/g)].map((m) => m[1]);
    for (const r of requires) {
      expect(r.startsWith('./'), `unexpected non-local require: ${r}`).toBe(true);
    }

    const html = Workbench.buildReviewWorkbenchHtml(makeSampleState());
    expect(html).not.toMatch(/https?:\/\/[^\s"'<>]+/i);
    expect(html).not.toMatch(/\b(?:src|href|action|data)\s*=\s*["']https?:/i);
    expect(html).not.toMatch(/\son(?:click|change|input|submit|load|error)\s*=/i);
    expect(html).not.toMatch(/\binnerHTML\b|\beval\s*\(/i);
    // Inline script must parse cleanly
    expect(() => new vm.Script(extractInlineAppScript(html))).not.toThrow();
  });

  it('includes exact CSP, noindex/nofollow, no-referrer, honesty banner, and WCAG 2.2 AA polish', () => {
    const html = Workbench.buildReviewWorkbenchHtml(makeSampleState());
    expect(html).toContain(`<meta http-equiv="Content-Security-Policy" content="${EXPECTED_CSP}">`);
    expect(html).toContain('<meta name="robots" content="noindex, nofollow">');
    expect(html).toContain('<meta name="referrer" content="no-referrer">');
    expect(html).toContain('<nav class="skip-nav" aria-label="Skip link"><a class="skip-link" href="#main-content">Skip to review workbench</a></nav>');
    expect(html).toContain('class="table-wrap" data-scroll-label="Summary of queued documents and recorded decisions"');
    expect(html).not.toMatch(/<div[^>]*class="table-wrap"[^>]*tabindex="0"/i);
    expect(html).toContain('<script data-allo-scroll-tabindex="1">');
    const scrollScriptMatch = html.match(/<script data-allo-scroll-tabindex="1">([\s\S]*?)<\/script>/);
    expect(scrollScriptMatch).not.toBeNull();
    expect(() => new vm.Script(scrollScriptMatch[1])).not.toThrow();
    expect(html).toContain('<header>');
    expect(html).toContain('<nav aria-label="Role review queues">');
    expect(html).toContain('<main id="main-content">');
    expect(html).toContain('<footer>');
    expect(html).toContain('min-height: 36px');
    expect(html).toContain('#0b57d0');
    expect(html).toMatch(/outline:\s*3px\s+solid\s+var\(--focus\)/);
    expect(html).toContain('@media (prefers-reduced-motion: reduce)');
    expect(html).toContain('@media (forced-colors: active)');
    expect(html).toContain('@media print');
    expect(html).toContain('aria-live="polite"');
    expect(html).toContain('Automated checks never certify conformance');
    expect(html).not.toMatch(/\b(?:100%|fully|legally)\s+(?:WCAG|ADA|Section 508)\s+(?:compliant|certified)\b/i);

    // Role queue tabs use aria-pressed inside role="group" (never invalid role="tab" + aria-pressed)
    expect(html).not.toMatch(/role="tab"[^>]*aria-pressed/i);
    expect(html).toContain('All (5)');
    expect(html).toContain('Drafter Queue (3)');
    expect(html).toContain('Reviewer Queue (1)');
    expect(html).toContain('Legal Approver Queue (2)');
    expect(html).toContain('Stale (Needs Rebuild) (1)');
    expect(html).toContain('Blocked (2)');

    // File picker for non-CLI staff
    expect(html).toContain('Load queue_state.json');
    expect(html).toContain('id="queue-file-input"');
    expect(html).toContain('type="file"');
    expect(html).toContain('accept=".json,application/json"');

    // Rubric checkboxes present with accessible labels
    for (const r of Workbench.RUBRIC_ITEMS) {
      expect(html).toContain(`for="rubric-${r.id}"`);
      expect(html).toContain(`id="rubric-${r.id}"`);
    }
    expect(html).toContain('NVDA / JAWS / VoiceOver reading order');
    expect(html).toContain('Table headers &amp; scope');
    expect(html).toContain('Image alt accuracy');
    expect(html).toContain('AcroForm keyboard &amp; labels');
    expect(html).toContain('Numbers, dates &amp; URLs preserved');
  });

  it('produces byte-for-byte identical HTML for identical inputs (idempotent)', () => {
    const state = makeSampleState();
    const html1 = Workbench.buildReviewWorkbenchHtml(state);
    const html2 = Workbench.buildReviewWorkbenchHtml(state);
    expect(html1).toBe(html2);
  });

  it('escapes XSS / script-breakout payloads and blocks prototype pollution', () => {
    const xssPayload = '</script><script>alert("xss")</script><img src=x onerror=alert(1)>\u2028\u2029';
    const maliciousJson = JSON.stringify({
      schema: 'alloflow.day2_intake_queue.v1',
      updatedAt: '2026-12-20T00:00:00.000Z',
      disclaimer: `Advisory ${xssPayload}`,
      items: [
        {
          id: 'doc-xss',
          title: `Evil Title ${xssPayload}`,
          sourceRelPath: 'docs/safe.pdf',
          notes: `=HYPERLINK("http://evil") ${xssPayload}`,
          reasons: [`bad ${xssPayload}`],
          qualityGate: 'NEEDS_HUMAN_QA',
        },
      ],
    }).replace('"items":[', '"__proto__":{"polluted":true},"constructor":{"prototype":{"polluted":true}},"items":[');

    const html = Workbench.buildReviewWorkbenchHtml(maliciousJson, {
      title: `WB <script>evil()</script>`,
      subtitle: `<img src=x onerror=alert(2)>`,
    });

    const embeddedRaw = extractEmbeddedJson(html);
    expect(embeddedRaw.toLowerCase()).not.toContain('</script');
    expect(embeddedRaw).not.toContain('<');
    expect(embeddedRaw).not.toContain('>');
    expect(embeddedRaw).not.toContain('\u2028');
    expect(embeddedRaw).not.toContain('\u2029');
    expect(embeddedRaw).toContain('\\u003c/script\\u003e');

    expect(html).not.toContain('<script>alert("xss")</script>');
    expect(html).not.toContain('<script>evil()</script>');
    expect(html).not.toContain('<img src=x onerror=');
    expect(({}).polluted).toBeUndefined();

    const parsed = JSON.parse(embeddedRaw);
    expect(Object.prototype.hasOwnProperty.call(parsed, '__proto__')).toBe(false);
    expect(parsed.items[0].title).toContain('Evil Title');
  });

  it('validates relative URLs identically in Node and inline browser script, blocking all unsafe schemes and traversals', () => {
    const html = Workbench.buildReviewWorkbenchHtml(makeSampleState());
    const dom = createMiniDom(html);

    const blocked = [
      '',
      '   ',
      'javascript:alert(1)',
      'JAVASCRIPT:alert(1)',
      'java\tscript:alert(1)',
      'java script:alert(1)',
      'vbscript:msgbox(1)',
      'data:text/html,<script>alert(1)</script>',
      'file:///C:/Windows/win.ini',
      'file://localhost/etc/passwd',
      'http://example.com/doc.pdf',
      'https://example.com/doc.pdf',
      '//evil.example/doc.pdf',
      '/etc/passwd',
      'C:\\Windows\\win.ini',
      'C:/Windows/win.ini',
      '../secret.pdf',
      'docs/../../secret.pdf',
      'docs/%2e%2e/secret.pdf',
      'docs/%2E%2E/secret.pdf',
      'docs/%252e%252e/secret.pdf',
      'docs/foo%2f..%2fbar.pdf',
      'docs/a\\b.pdf',
      'docs/a\u0000b.pdf',
      'docs/foo%3abar.pdf',
      '%2f%2fevil.com/x.html',
      './',
      '.',
    ];
    for (const u of blocked) {
      expect(Workbench.sanitizeRelativeUrl(u), `Node should block: ${JSON.stringify(u)}`).toBe('');
      expect(dom.api.sanitizeRelativeUrl(u), `Browser should block: ${JSON.stringify(u)}`).toBe('');
    }

    const allowed = [
      ['docs/01/original.pdf', 'docs/01/original.pdf'],
      ['./docs/01/remediated.html', 'docs/01/remediated.html'],
      ['docs/01/report.html#summary', 'docs/01/report.html#summary'],
      ['inbox/Board Packet 2026.pdf', 'inbox/Board Packet 2026.pdf'],
      ['docs/01/original.pdf#page=2', 'docs/01/original.pdf#page=2'],
      ['docs/01/a%20b.html', 'docs/01/a%20b.html'],
    ];
    for (const [input, expected] of allowed) {
      expect(Workbench.sanitizeRelativeUrl(input), `Node should allow: ${input}`).toBe(expected);
      expect(dom.api.sanitizeRelativeUrl(input), `Browser should allow: ${input}`).toBe(expected);
    }
  });

  it('blocks unsafe preview URLs inside the Inspector and sandboxes HTML/report previews', () => {
    const state = {
      schema: 'alloflow.day2_intake_queue.v1',
      items: [
        {
          id: 'doc-unsafe-urls',
          title: 'Unsafe Links Test',
          sourceRelPath: 'file:///C:/secret.pdf',
          remediatedUrl: 'javascript:alert(1)',
          reportUrl: '../escape/report.html',
          qualityGate: 'NEEDS_HUMAN_QA',
        },
        {
          id: 'doc-safe-urls',
          title: 'Safe Links Test',
          sourceRelPath: 'docs/safe/orig.pdf',
          remediatedUrl: 'docs/safe/rem.html',
          reportUrl: 'docs/safe/report.html',
          qualityGate: 'NEEDS_HUMAN_QA',
        },
      ],
    };
    const dom = createMiniDom(Workbench.buildReviewWorkbenchHtml(state));

    // First doc has unsafe URLs: iframes hidden, no src, no href, blocked message shown
    expect(dom.get('orig-frame').hidden).toBe(true);
    expect(dom.get('orig-frame').getAttribute('src')).toBeNull();
    expect(dom.get('orig-open-link').getAttribute('href')).toBeNull();
    expect(dom.get('orig-pane-status').textContent).toContain('Blocked unsafe');
    expect(dom.get('right-frame').hidden).toBe(true);
    expect(dom.get('right-frame').getAttribute('src')).toBeNull();
    expect(dom.get('right-pane-status').textContent).toContain('Blocked unsafe');

    // Switch right pane to Accessibility Report (also unsafe ../)
    dom.paneBtns.find((b) => b.getAttribute('data-pane') === 'report').click();
    expect(dom.get('right-frame').getAttribute('src')).toBeNull();
    expect(dom.get('right-pane-status').textContent).toContain('Blocked unsafe');

    // Select safe doc
    const docBtns = dom.get('queue-list').children.map((li) => li.children[0]);
    docBtns[1].click();
    expect(dom.get('orig-frame').getAttribute('src')).toBe('docs/safe/orig.pdf');
    expect(dom.get('orig-frame').getAttribute('referrerpolicy')).toBe('no-referrer');
    // PDF original drops sandbox so Chromium PDF plugin can render, while HTML report keeps sandbox=""
    expect(dom.get('orig-frame').getAttribute('sandbox')).toBeNull();
    expect(dom.get('right-frame').getAttribute('src')).toBe('docs/safe/report.html');
    expect(dom.get('right-frame').getAttribute('sandbox')).toBe('');

    dom.paneBtns.find((b) => b.getAttribute('data-pane') === 'remediated').click();
    expect(dom.get('right-frame').getAttribute('src')).toBe('docs/safe/rem.html');
    expect(dom.get('right-frame').getAttribute('sandbox')).toBe('');
  });

  it('filters role queue tabs with aria-pressed and detects all stale-artifact variants', () => {
    expect(Workbench.isItemStale({ stale: true })).toBe(true);
    expect(Workbench.isItemStale({ isStale: true })).toBe(true);
    expect(Workbench.isItemStale({ derivedStale: true })).toBe(true);
    expect(Workbench.isItemStale({ needsRebuild: true })).toBe(true);
    expect(Workbench.isItemStale({ staleArtifacts: ['rem.html'] })).toBe(true);
    expect(Workbench.isItemStale({ artifactStatus: 'stale' })).toBe(true);
    expect(Workbench.isItemStale({ artifacts: { stale: true } })).toBe(true);
    expect(Workbench.isItemStale({ sha256: 'abc', derivedFromSha256: 'def' })).toBe(true);
    expect(Workbench.isItemStale({ sourceUpdatedAt: '2026-12-20T12:00:00Z', remediatedUpdatedAt: '2026-12-19T12:00:00Z' })).toBe(true);
    expect(Workbench.isItemStale({ reasons: ['derived_stale_after_re_extract'] })).toBe(true);
    expect(Workbench.isItemStale({ hasStaleArtifacts: true })).toBe(true);
    expect(Workbench.isItemStale({ qualityGate: 'NEEDS_RE_APPROVAL' })).toBe(true);
    expect(Workbench.isItemStale({ derivedArtifacts: { taggedPdf: { status: 'STALE_REGENERATION_REQUIRED' } } })).toBe(true);
    expect(Workbench.isItemStale({ qualityGate: 'NEEDS_HUMAN_QA', reasons: ['awaiting_human_at_and_accuracy_review'] })).toBe(false);
    expect(Workbench.matchesQueueTab({ qualityGate: 'NEEDS_LEGAL_APPROVAL' }, 'legal_approver')).toBe(true);
    expect(Workbench.matchesQueueTab({ qualityGate: 'NEEDS_LEGAL_APPROVAL' }, 'reviewer')).toBe(false);
    expect(Workbench.matchesQueueTab({ qualityGate: 'NEEDS_LEGAL_APPROVAL', hasStaleArtifacts: true }, 'legal_approver')).toBe(false);

    const dom = createMiniDom(Workbench.buildReviewWorkbenchHtml(makeSampleState()));
    expect(dom.api.matchesQueueTab({ id: 'x', qualityGate: 'NEEDS_LEGAL_APPROVAL' }, 'legal_approver')).toBe(true);
    expect(dom.api.matchesQueueTab({ id: 'x', qualityGate: 'NEEDS_LEGAL_APPROVAL' }, 'reviewer')).toBe(false);
    expect(dom.api.matchesQueueTab({ id: 'x', qualityGate: 'NEEDS_LEGAL_APPROVAL', hasStaleArtifacts: true }, 'legal_approver')).toBe(false);
    const tabBy = (id) => dom.tabs.find((b) => b.getAttribute('data-tab') === id);
    const listCount = () => dom.get('queue-list').children.length;

    expect(listCount()).toBe(5);
    tabBy('drafter').click();
    expect(tabBy('drafter').getAttribute('aria-pressed')).toBe('true');
    expect(tabBy('all').getAttribute('aria-pressed')).toBe('false');
    expect(listCount()).toBe(3);

    tabBy('reviewer').click();
    expect(listCount()).toBe(1);

    tabBy('legal_approver').click();
    expect(listCount()).toBe(2);

    tabBy('stale').click();
    expect(listCount()).toBe(1);

    tabBy('blocked').click();
    expect(listCount()).toBe(2);

    // Search filters within active tab and reset restores all
    dom.get('search-input' === '' ? 'queue-search' : 'queue-search').value = 'immunization';
    dom.get('queue-search').dispatch('input');
    expect(listCount()).toBe(1);
    dom.get('reset-filter-btn').click();
    expect(listCount()).toBe(5);
    expect(tabBy('all').getAttribute('aria-pressed')).toBe('true');
  });

  it('enforces fail-closed legal_approver Approve guard on REQUIRES_RE_EXTRACTION, OCR_PENDING, and stale docs', () => {
    const dom = createMiniDom(Workbench.buildReviewWorkbenchHtml(makeSampleState()));
    const selectDoc = (id) => {
      const btn = dom.get('queue-list').children.map((li) => li.children[0]).find((b) => b.getAttribute('data-id') === id);
      expect(btn, `missing doc button for ${id}`).toBeTruthy();
      btn.click();
    };
    const roleSelect = dom.get('reviewer-role');
    const approveRadio = dom.get('decision-approved');
    const reworkRadio = dom.get('decision-needs_rework');
    const guardBox = dom.get('approve-guard-reason');
    const form = dom.get('decision-form');

    for (const [blockedId, expectedFragment] of [
      ['doc-reextract', 'REQUIRES_RE_EXTRACTION'],
      ['doc-ocr', 'OCR_PENDING'],
      ['doc-stale', 'stale'],
    ]) {
      selectDoc(blockedId);
      roleSelect.value = 'legal_approver';
      roleSelect.dispatch('change');
      expect(approveRadio.disabled, `${blockedId} must disable legal_approver Approve`).toBe(true);
      expect(approveRadio.getAttribute('aria-disabled')).toBe('true');
      expect(guardBox.hidden).toBe(false);
      expect(guardBox.textContent.toLowerCase()).toContain(expectedFragment.toLowerCase());

      // Defense-in-depth: even if DOM is tampered to force approved + submit, handler refuses to save!
      dom.get('reviewer-name').value = 'Tamper Test';
      approveRadio.disabled = false;
      approveRadio.checked = true;
      reworkRadio.checked = false;
      form.dispatch('submit');
      expect(dom.api.buildExportBundle().decisions.find((d) => d.id === blockedId)).toBeUndefined();
      expect(dom.get('wb-status').textContent).toContain('Fail-closed block');
    }

    // Clean NEEDS_HUMAN_QA doc IS eligible for legal_approver Approve
    selectDoc('doc-clean');
    roleSelect.value = 'legal_approver';
    roleSelect.dispatch('change');
    expect(approveRadio.disabled).toBe(false);
    expect(guardBox.hidden).toBe(true);

    // Check all 5 rubric items and save decision
    for (const r of Workbench.RUBRIC_ITEMS) {
      const cb = dom.get(`rubric-${r.id}`);
      cb.checked = true;
      cb.dispatch('change');
    }
    expect(dom.get('rubric-count').textContent).toBe('5 of 5 checks completed');
    dom.get('reviewer-name').value = "A. O'Connor";
    dom.get('decision-notes').value = 'Tested NVDA + VoiceOver; numbers $(id) verified.';
    approveRadio.checked = true;
    reworkRadio.checked = false;
    form.dispatch('submit');

    const bundle = dom.api.buildExportBundle();
    expect(bundle.schema).toBe('alloflow.review_workbench.v1');
    expect(bundle.complianceClaim).toBe(false);
    expect(bundle.decisions).toHaveLength(1);
    const rec = bundle.decisions[0];
    expect(rec.id).toBe('doc-clean');
    expect(rec.role).toBe('legal_approver');
    expect(rec.decision).toBe('approved');
    expect(rec.rubricCompleted).toBe('5/5');
    expect(rec.complianceClaim).toBe(false);
    expect(rec.legalApproveBlocked).toBe(false);
    expect(rec.cliCommand).toContain("node dev-tools/day2_intake_cli.cjs 'decide'");
    expect(rec.cliCommand).toContain("'--stage' 'legal_approver'");
    expect(rec.cliCommand).toContain("'--role' 'legal_approver'");
    // Safe single-quote escaping preserves literal apostrophe and prevents $(id) execution
    expect(rec.cliCommand).toContain("'A. O'\\''Connor'");
    expect(rec.cliCommand).toContain("'Tested NVDA + VoiceOver; numbers $(id) verified.'");
    expect(rec.cliArgs).toContain('decide');
    expect(rec.cliArgs).toContain('--stage');
    expect(rec.cliArgs[rec.cliArgs.indexOf('--stage') + 1]).toBe('legal_approver');
    expect(rec.cliArgs).toContain('doc-clean');

    // beforeunload warns when unsaved draft exists
    const unloadEv = dom.beforeUnload();
    expect(unloadEv.defaultPrevented).toBe(true);

    // Export JSON triggers download
    dom.get('export-json-btn').click();
    expect(dom.downloads.some((d) => d.filename === 'alloflow-review-decisions.json')).toBe(true);
  });

  it('exports formula-safe RFC-4180 CSV identically in Node and browser', () => {
    const hostileItems = [
      {
        id: 'doc-csv',
        title: '=cmd|"/C calc"!A0',
        sourceRelPath: '+1+1',
        fileType: 'pdf',
        sha256: 'fff',
        triageTier: '-2+3',
        qualityGate: 'NEEDS_HUMAN_QA',
        notes: '   @SUM(A1:A2)\r\n"quoted"',
        rubric: { readingOrder: true, tableHeaders: false, imageAlt: true, acroformKeyboard: false, numbersDatesUrls: true },
      },
      {
        id: 'doc-csv-2',
        title: '\t=EVIL()',
        sourceRelPath: '\n=EVIL2()',
        fileType: 'html',
        sha256: '111',
        triageTier: 'T1_ACTIVE_VITAL',
        qualityGate: 'REQUIRES_RE_EXTRACTION',
        notes: '\r=EVIL3()',
      },
    ];
    const normalizedItems = Workbench.normalizeQueueState({ schema: 'alloflow.day2_intake_queue.v1', items: hostileItems }).items;
    const nodeCsv = Workbench.buildAuditCsv(normalizedItems);
    const dom = createMiniDom(Workbench.buildReviewWorkbenchHtml({ schema: 'alloflow.day2_intake_queue.v1', items: hostileItems }));
    const browserCsv = dom.api.buildAuditCsvString();
    expect(browserCsv).toBe(nodeCsv);
    expect(nodeCsv.endsWith('\r\n')).toBe(true);

    const lines = nodeCsv.trimEnd().split('\r\n');
    expect(lines[0]).toContain('"ComplianceClaim","AdvisoryOnly"');
    expect(nodeCsv).toContain('"\'=cmd|""/C calc""!A0"');
    expect(nodeCsv).toContain('"\'+1+1"');
    expect(nodeCsv).toContain('"\'-2+3"');
    expect(nodeCsv).toContain('"\'   @SUM(A1:A2)\n""quoted"""');
    expect(nodeCsv).toContain('"\'\t=EVIL()"');
    expect(nodeCsv).toContain('"\'=EVIL2()"');
    expect(nodeCsv).toContain('"\'\n=EVIL3()"');
    expect(nodeCsv).toContain('"3/5"');
    expect(nodeCsv).toContain('"NO","YES"');

    // Also test direct csvEscape edge cases (incl. leading newline / CR / tab)
    expect(Workbench.csvEscape('=1+1')).toBe('"\'=1+1"');
    expect(Workbench.csvEscape('+1')).toBe('"\'+1"');
    expect(Workbench.csvEscape('-1')).toBe('"\'-1"');
    expect(Workbench.csvEscape('@foo')).toBe('"\'@foo"');
    expect(Workbench.csvEscape('\n=EVIL2()')).toBe('"\'\n=EVIL2()"');
    expect(Workbench.csvEscape('\f=EVIL3()')).toBe('"\'\f=EVIL3()"');
    expect(Workbench.csvEscape('\v+EVIL4()')).toBe('"\'\v+EVIL4()"');
    expect(Workbench.csvEscape('plain text')).toBe('"plain text"');

    dom.get('export-csv-btn').click();
    expect(dom.downloads.some((d) => d.filename === 'alloflow-review-audit.csv')).toBe(true);
  });

  it('loads queue_state.json via local file picker, rejects invalid/oversized files safely, and strips __proto__', () => {
    const dom = createMiniDom(Workbench.buildReviewWorkbenchHtml(makeSampleState()));
    const fileInput = dom.get('queue-file-input');

    // Reject oversized file (>25 MiB) without replacing queue
    fileInput.files = [{ name: 'huge.json', size: 26 * 1024 * 1024, content: '{}' }];
    fileInput.dispatch('change');
    expect(dom.api.getState().items).toHaveLength(5);
    expect(dom.get('wb-status').textContent).toContain('25 MiB');

    // Reject malformed JSON without replacing queue
    fileInput.files = [{ name: 'broken.json', size: 20, content: '{not json' }];
    fileInput.dispatch('change');
    expect(dom.api.getState().items).toHaveLength(5);
    expect(dom.get('wb-status').textContent).toContain('Could not load queue_state.json');

    // Load valid JSON with __proto__ payload
    const validContent = '{"__proto__":{"badProp":1},"schema":"alloflow.day2_intake_queue.v1","updatedAt":"2026-12-21T00:00:00Z","items":[{"id":"new-1","title":"New Loaded Doc","sourceRelPath":"inbox/new.pdf","qualityGate":"NEEDS_HUMAN_QA"}]}';
    fileInput.files = [{ name: 'queue_state.json', size: validContent.length, content: validContent }];
    fileInput.dispatch('change');
    expect(dom.api.getState().items).toHaveLength(1);
    expect(dom.api.getState().items[0].id).toBe('new-1');
    expect(({}).badProp).toBeUndefined();
    expect(dom.get('wb-status').textContent).toContain('Loaded 1 document(s) from queue_state.json');

    // Print button triggers window.print()
    dom.get('print-summary-btn').click();
    expect(dom.window._printed).toBe(true);
  });
});
