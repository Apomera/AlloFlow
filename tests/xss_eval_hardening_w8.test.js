// @vitest-environment jsdom
// Track W8-2 Security Hardening Regression Suite
// Verifies:
//   1. check_eval.cjs --strict exits 0 repo-wide (0 unaccepted eval/Function sites),
//      and document_exporters_module.js loads React-free with native dynamic import().
//   2. check_xss_surface.cjs reports 0 unaccepted suspect sites across all 21 W8-2
//      remediated source & compiled modules (against untouched baseline).
//   3. Real XSS payloads (<script>, onerror/onload, <svg><foreignObject>, <animate>,
//      javascript: URLs, <iframe srcdoc>, CSS @import/url()) are neutralized across
//      applied_challenge, behavior_lens, host_handlers, view_export_preview,
//      view_session_modal, word_sounds, memory_aid, report_writer,
//      view_alignment_report, view_lesson_teaching_script, and view_renderers.
//   4. 4-way SHA-256 mirror parity holds for all 14 mirrored deliverables.

import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import vm from 'node:vm';
import { loadAlloModule } from './setup.js';
import { sliceBetween } from './helpers/anchored_slice.js';
import { presentCopies } from './helpers/build_mirrors.js';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const React = require(resolve(ROOT, 'desktop/web-app/node_modules/react'));
const { createRoot } = require(resolve(ROOT, 'desktop/web-app/node_modules/react-dom/client'));

const evalScanner = require(resolve(ROOT, 'dev-tools/check_eval.cjs'));
const xssScanner = require(resolve(ROOT, 'dev-tools/check_xss_surface.cjs'));

const EDITED_SCAN_FILES = [
  'document_exporters_module.js',
  'applied_challenge_source.jsx',
  'applied_challenge_module.js',
  'behavior_lens_module.js',
  'host_handlers_source.jsx',
  'host_handlers_module.js',
  'memory_aid_source.jsx',
  'memory_aid_module.js',
  'report_writer_module.js',
  'view_alignment_report_source.jsx',
  'view_alignment_report_module.js',
  'view_export_preview_source.jsx',
  'view_export_preview_module.js',
  'view_lesson_teaching_script_source.jsx',
  'view_lesson_teaching_script_module.js',
  'view_renderers_source.jsx',
  'view_renderers_module.js',
  'view_session_modal_source.jsx',
  'view_session_modal_module.js',
  'word_sounds_module.js',
  'word_sounds_shared_module.js',
];

const MIRRORED_DELIVERABLES = [
  'document_exporters_module.js',
  'view_pdf_audit_module.js',
  'applied_challenge_module.js',
  'behavior_lens_module.js',
  'host_handlers_module.js',
  'memory_aid_module.js',
  'report_writer_module.js',
  'view_alignment_report_module.js',
  'view_export_preview_module.js',
  'view_lesson_teaching_script_module.js',
  'view_renderers_module.js',
  'view_session_modal_module.js',
  'word_sounds_module.js',
  'word_sounds_shared_module.js',
];

const sha256 = (filePath) => createHash('sha256').update(readFileSync(filePath)).digest('hex');

function assertNoActiveXssDom(doc, { allowStaticSvg = false } = {}) {
  const forbidden = allowStaticSvg
    ? 'script,iframe,frame,frameset,object,embed,foreignObject,animate,animateMotion,animateTransform,set,discard,use'
    : 'script,iframe,frame,frameset,object,embed,svg,foreignObject,animate,animateMotion,animateTransform,set,discard,use';
  expect(doc.querySelector(forbidden)).toBeNull();
  for (const el of Array.from(doc.querySelectorAll('*'))) {
    for (const attr of Array.from(el.attributes || [])) {
      const n = attr.name.toLowerCase();
      const compact = String(attr.value || '').replace(/[\u0000-\u0020\u007f-\u00a0]+/g, '').toLowerCase();
      expect(n.startsWith('on'), `unexpected event handler ${n} on <${el.tagName}>`).toBe(false);
      expect(n).not.toBe('srcdoc');
      if (/^(?:href|xlink:href|src|action|formaction|data|poster|background)$/.test(n)) {
        expect(compact).not.toMatch(/^(?:javascript|vbscript):/);
        expect(compact).not.toMatch(/^data:text\/html/i);
      }
      if (n === 'style') {
        expect(String(attr.value || '')).not.toMatch(/@import|expression\s*\(|javascript:|vbscript:|url\s*\(\s*['"]?\s*https?:/i);
      }
    }
  }
}

const mounted = [];
async function renderIntoDom(element) {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const root = createRoot(host);
  await React.act(async () => { root.render(element); });
  mounted.push({ root, host });
  return host;
}

beforeAll(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  window.React = React;
  window.AlloModules = window.AlloModules || {};
});

afterEach(async () => {
  vi.restoreAllMocks();
  while (mounted.length) {
    const { root, host } = mounted.pop();
    await React.act(async () => { root.unmount(); });
    host.remove();
  }
});

describe('1. Eval hardening — check_eval --strict clean & React-free document_exporters_module', () => {
  it('removes new Function from _latexToOmml and passes check_eval on document_exporters_module.js', () => {
    const src = readFileSync(resolve(ROOT, 'remediation_modules/view/01_security_and_verification_helpers.jsx'), 'utf8');
    const exp = readFileSync(resolve(ROOT, 'document_exporters_module.js'), 'utf8');

    expect(src).toContain('await import(/* webpackIgnore: true */ _ommlUrl)');
    expect(src).not.toContain("new Function('u', 'return import(u)')");
    expect(exp).not.toMatch(/new Function\s*\(/);

    const expFindings = evalScanner.scanSource(exp, 'document_exporters_module.js');
    expect(expFindings).toEqual([]);

    // Confirm React-free VM load still registers all exporter APIs cleanly
    const win = { AlloModules: {}, DOMParser, XMLSerializer, console: { log() {}, warn() {}, error() {} } };
    const ctx = vm.createContext({ window: win, self: win, DOMParser, XMLSerializer, console: win.console });
    vm.runInContext(exp, ctx, { filename: 'document_exporters_module.js' });
    expect(win.AlloModules.DocumentExportersModule).toBe(true);
    expect(typeof win.AlloModules.AccessibleOfficeExport.build).toBe('function');
    expect(typeof win.AlloModules.AltFormatExports.epub).toBe('function');
    expect(typeof win.AlloModules.DocumentNarrationExports.naturalText).toBe('function');
  });

  it('passes check_eval.cjs --strict across all 968+ repo files with 0 unaccepted findings', () => {
    const baseline = evalScanner.loadBaseline(evalScanner.DEFAULT_BASELINE_PATH);
    const result = evalScanner.scanRepo({ root: ROOT, baseline, strict: true });
    expect(result.omissions).toEqual([]);
    expect(result.parseErrors).toEqual([]);
    expect(result.unaccepted).toEqual([]);
    expect(result.exitCode).toBe(0);
  }, 60000);
});

describe('2. XSS surface static verification & 4-way SHA-256 mirror parity', () => {
  it('reports 0 unaccepted XSS sites across all 21 W8-2 edited source and built files', () => {
    const baseline = xssScanner.loadBaseline(xssScanner.DEFAULT_BASELINE_PATH);
    for (const rel of EDITED_SCAN_FILES) {
      const code = readFileSync(resolve(ROOT, rel), 'utf8');
      const findings = xssScanner.scanSource(code, rel);
      const evaluated = xssScanner.evaluateFindings(findings, baseline);
      expect(evaluated.unaccepted, `${rel} should have 0 unaccepted XSS sites`).toEqual([]);
    }
  });

  it('maintains 4-way SHA-256 mirror parity across root, public, web-app/build, and app-build', () => {
    const mirrorDirs = presentCopies([
      'desktop/web-app/public',
      'desktop/web-app/build',
      'desktop/app-build',
    ]);
    for (const rel of MIRRORED_DELIVERABLES) {
      const rootHash = sha256(resolve(ROOT, rel));
      for (const dir of mirrorDirs) {
        const dest = resolve(ROOT, dir, rel);
        expect(existsSync(dest), `${dir}/${rel} must exist`).toBe(true);
        expect(sha256(dest), `${dir}/${rel} must match root SHA-256`).toBe(rootHash);
      }
    }
  });
});

describe('3. Behavioral XSS neutralization in Applied Challenge print/export paths', () => {
  it('strips active XSS payloads in AppliedChallengeView.helpers.sanitizePrintHtml while preserving safe markup', () => {
    loadAlloModule('applied_challenge_module.js');
    const sanitize = window.AlloModules.AppliedChallengeView.helpers.sanitizePrintHtml;
    expect(typeof sanitize).toBe('function');

    const hostile = [
      '<section class="aps-preset">',
      '<h1>Safe Title</h1>',
      '<script>window.__xss=1</script>',
      '<style>@import url(https://evil.example/x.css);</style>',
      '<img src="x" onerror="alert(1)">',
      '<img src="data:image/png;base64,AAAA" alt="ok">',
      '<img src="data:text/html,<script>alert(1)</script>">',
      '<a href="javascript:alert(1)" onclick="alert(2)">Bad Link</a>',
      '<a href="https://example.org/work" rel="noopener noreferrer">Good Link</a>',
      '<iframe srcdoc="<script>alert(1)</script>"></iframe>',
      '<svg onload="alert(1)"><foreignObject><script>alert(1)</script></foreignObject></svg>',
      '<p style="background:url(https://evil.example/track)">Body text</p>',
      '</section>',
    ].join('');

    const cleaned = sanitize(hostile);
    const doc = new DOMParser().parseFromString('<!doctype html><body>' + cleaned + '</body>', 'text/html');
    expect(doc.querySelector('script,style,iframe,svg,foreignObject')).toBeNull();
    expect(cleaned).not.toMatch(/onerror|onload|onclick|javascript:|data:text\/html|evil\.example/i);
    expect(doc.querySelector('h1')?.textContent).toBe('Safe Title');
    expect(doc.querySelector('img[alt="ok"]')?.getAttribute('src')).toBe('data:image/png;base64,AAAA');
    expect(doc.querySelector('a[href="https://example.org/work"]')?.textContent).toBe('Good Link');
    expect(doc.body.textContent).toContain('Body text');
  });

  it('neutralizes XSS payloads in AppliedChallengeView popup printPreset output', async () => {
    loadAlloModule('applied_challenge_module.js');
    const AC = window.AlloModules.AppliedChallenge;
    const View = window.AlloModules.AppliedChallengeView;

    const payloadTitle = 'Soil Test <script>alert(1)</script><img src=x onerror=alert(2)>';
    const payloadResp = 'My answer <svg onload=alert(3)> & "quotes"';
    const data = AC.normalize({
      title: payloadTitle,
      brief: { context: 'Garden test <iframe srcdoc="x"></iframe>', drivingQuestion: 'Which works?', lockedLessonFacts: ['Fact 1'], criteria: ['Criterion 1'], deliverable: 'Proposal', factVerified: true },
      workspace: { workingQuestion: 'How?', response: payloadResp, artifactUrl: 'javascript:alert(9)' },
    });

    const written = [];
    const fakePopup = {
      document: { open: vi.fn(), write: vi.fn((h) => written.push(h)), close: vi.fn() },
      focus: vi.fn(),
      print: vi.fn(),
    };
    vi.spyOn(window, 'open').mockReturnValue(fakePopup);

    const host = await renderIntoDom(React.createElement(View, {
      generatedContent: { id: 'ac-xss', type: 'applied-challenge', title: payloadTitle, data },
      onPrint: () => false,
      addToast: () => {},
      t: (k) => k,
    }));

    const printBtn = Array.from(host.querySelectorAll('button')).find((b) => /print/i.test(b.textContent || ''));
    expect(printBtn).toBeTruthy();
    await React.act(async () => { printBtn.click(); });

    expect(written.length).toBe(1);
    const out = written[0];
    const parsed = new DOMParser().parseFromString(out, 'text/html');
    assertNoActiveXssDom(parsed);
    expect(parsed.querySelector('img')).toBeNull();
    expect(out).toContain('Content-Security-Policy');
    expect(out).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
    expect(out).not.toMatch(/javascript:alert/i);
    expect(parsed.body.textContent).toContain('My answer');
    expect(parsed.body.textContent).toContain('Soil Test');
  });
});

describe('4. Behavioral XSS neutralization in BehaviorLens review & ABA graph print paths', () => {
  it('strips active HTML/SVG payloads in BehaviorLens sanitizeHtml and sanitizeSvgGraph while preserving legitimate graph SVG', () => {
    const src = readFileSync(resolve(ROOT, 'behavior_lens_module.js'), 'utf8');
    const helperBlock = sliceBetween(src, '    const esc = (s) => {', '    const fmtTime = (iso) => {', { file: 'behavior_lens_module.js' });
    // eslint-disable-next-line no-new-func
    const { sanitizeHtml, sanitizeSvgGraph } = new Function('DOMParser', helperBlock + '\nreturn { sanitizeHtml, sanitizeSvgGraph };')(DOMParser);

    const safeGraph = '<svg data-bl-shared-graph="true" viewBox="0 0 680 340" role="img" aria-label="Trend"><g><line x1="70" y1="275" x2="640" y2="275" stroke="#111"></line><circle data-bl-data-point="p1" cx="120" cy="140" r="5" fill="#1d4ed8"></circle></g></svg>';
    const hostileReview = safeGraph + '<script>alert(1)</script><img src=x onerror=alert(2)><a href="javascript:alert(3)" onclick="alert(4)">Click</a><p style="background:url(https://evil.example/p)">Clinical note</p><svg onload="alert(5)"><foreignObject><iframe srcdoc="<script>1</script>"></iframe></foreignObject><animate onbegin="alert(6)"/><use href="data:image/svg+xml,1"/><circle cx="5" cy="5" r="2"/></svg>';

    const cleanedReview = sanitizeHtml(hostileReview);
    const reviewDoc = new DOMParser().parseFromString('<!doctype html><body>' + cleanedReview + '</body>', 'text/html');
    expect(reviewDoc.querySelector('script,iframe,foreignObject,animate,use')).toBeNull();
    expect(cleanedReview).not.toMatch(/onerror|onload|onclick|onbegin|javascript:|evil\.example/i);
    expect(reviewDoc.querySelector('svg[data-bl-shared-graph="true"] circle[data-bl-data-point="p1"]')).toBeTruthy();
    expect(reviewDoc.body.textContent).toContain('Clinical note');

    const hostileSvg = '<svg id="aba-graph-svg" viewBox="0 0 700 320" onload="alert(1)"><script>alert(2)</script><foreignObject><img src=x onerror=alert(3)></foreignObject><a xlink:href="javascript:alert(4)"><text>bad</text></a><line x1="10" y1="10" x2="90" y2="90" stroke="#000" onclick="alert(5)"/><circle cx="50" cy="50" r="4" fill="#2563eb"/></svg>';
    const cleanedSvg = sanitizeSvgGraph(hostileSvg);
    const svgDoc = new DOMParser().parseFromString('<!doctype html><body>' + cleanedSvg + '</body>', 'text/html');
    expect(svgDoc.querySelector('script,foreignObject,a,img')).toBeNull();
    expect(cleanedSvg).not.toMatch(/onload|onerror|onclick|javascript:/i);
    expect(svgDoc.querySelector('svg#aba-graph-svg line')).toBeTruthy();
    expect(svgDoc.querySelector('svg#aba-graph-svg circle')).toBeTruthy();
  });
});

describe('5. Behavioral XSS neutralization in HostHandlers (QR print & printResourceSheet)', () => {
  it('sanitizes malicious QR SVG & escapes metadata in printQrSheet, and strips scripts/handlers in handlePrintResourceSheet', () => {
    loadAlloModule('host_handlers_module.js');
    const written = [];
    const fakeWin = {
      document: { open: vi.fn(), write: vi.fn((h) => written.push(h)), close: vi.fn() },
      focus: vi.fn(),
      print: vi.fn(),
      close: vi.fn(),
    };
    vi.spyOn(window, 'open').mockReturnValue(fakeWin);

    const maliciousPackHtml = [
      '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Worksheet</title>',
      '<style>@import url(https://evil.example/bad.css); body{color:#111}</style>',
      '<script>window.__pwn=1</script></head><body>',
      '<main><h1>Safe Fraction Sheet</h1><img src="x" onerror="alert(1)">',
      '<a href="javascript:alert(2)" onmouseover="alert(3)">Link</a>',
      '<iframe srcdoc="<script>alert(4)</script>"></iframe></main>',
      '<script>alert(5)</script></body></html>',
    ].join('');

    const handlers = window.AlloModules.createHostHandlers({
      addToast: () => {},
      t: (k) => k,
      warnLog: () => {},
      sourceTopic: 'Fractions',
      exportConfig: {},
      generatedContent: { id: 'r1', type: 'worksheet', title: 'Fractions' },
      generateFullPackHTML: () => maliciousPackHtml,
    });

    // 5a. printQrSheet
    const hostileQrSvg = '<svg viewBox="0 0 100 100" onload="alert(1)"><script>alert(2)</script><foreignObject><div>evil</div></foreignObject><animate onbegin="alert(3)"/><use href="javascript:alert(4)"/><rect x="10" y="10" width="20" height="20" onclick="alert(5)"/></svg>';
    handlers.printQrSheet(hostileQrSvg, '<script>alert(6)</script>Join Class', '<img src=x onerror=alert(7)>', '<b>Live</b>', 'AB-12<script>');
    expect(written.length).toBe(1);
    const qrHtml = written[0];
    const qrDoc = new DOMParser().parseFromString(qrHtml, 'text/html');
    assertNoActiveXssDom(qrDoc, { allowStaticSvg: true });
    expect(qrDoc.querySelector('img')).toBeNull();
    expect(qrHtml).toContain('&lt;script&gt;alert(6)&lt;/script&gt;Join Class');
    expect(qrDoc.querySelector('.qr svg rect')).toBeTruthy();
    expect(qrDoc.querySelector('h1')?.textContent).toContain('Join Class');

    // 5b. handlePrintResourceSheet
    const ok = handlers.handlePrintResourceSheet(null, { worksheet: true });
    expect(ok).toBe(true);
    expect(written.length).toBe(2);
    const sheetHtml = written[1];
    const sheetDoc = new DOMParser().parseFromString(sheetHtml, 'text/html');
    assertNoActiveXssDom(sheetDoc, { allowStaticSvg: true });
    expect(sheetHtml).not.toMatch(/@import|evil\.example/i);
    expect(sheetDoc.querySelector('h1')?.textContent).toBe('Safe Fraction Sheet');
    expect(sheetDoc.querySelector('style')?.textContent).toContain('body{color:#111}');
  });
});

describe('6. Behavioral XSS neutralization in Export Preview, Session Modal, and Word Sounds', () => {
  it('_builderReplaceSuggestionHtml strips XSS and replaces target via DOMParser + importNode', () => {
    const src = readFileSync(resolve(ROOT, 'view_export_preview_source.jsx'), 'utf8');
    const findBlock = sliceBetween(src, 'function _builderFindUniqueSuggestionTarget(', 'function _builderDispatchSuggestionInput(', { file: 'view_export_preview_source.jsx' });
    const sanBlock = sliceBetween(src, 'function _builderSanitizeTemplateHtml(', 'function _builderApplyDocumentTemplate(', { file: 'view_export_preview_source.jsx' });
    // eslint-disable-next-line no-new-func
    const replaceFn = new Function('DOMParser', sanBlock + '\n' + findBlock + '\nreturn _builderReplaceSuggestionHtml;')(DOMParser);

    const doc = document.implementation.createHTMLDocument('builder');
    doc.body.innerHTML = '<p id="target">Original paragraph</p>';
    const original = doc.getElementById('target').outerHTML;
    const hostile = '<p id="target" onclick="alert(1)">Updated <script>alert(2)</script><img src=x onerror=alert(3)><a href="javascript:alert(4)">safe text</a></p>';

    const res = replaceFn(doc, original, hostile);
    expect(res.ok).toBe(true);
    expect(doc.querySelector('script')).toBeNull();
    expect(doc.body.innerHTML).not.toMatch(/onclick|onerror|javascript:/i);
    expect(doc.getElementById('target')?.textContent).toContain('Updated');
    expect(doc.getElementById('target')?.textContent).toContain('safe text');
  });

  it('_smSanitizeQrSvg DOMParser fallback strips malicious SVG elements/attributes when window.sanitizeSvgGraph is absent', () => {
    const src = readFileSync(resolve(ROOT, 'view_session_modal_source.jsx'), 'utf8');
    const block = sliceBetween(src, 'const _smSanitizeQrSvg = (raw) => {', 'const _smManagedAiBlocked = () => {', { file: 'view_session_modal_source.jsx' });
    // eslint-disable-next-line no-new-func
    const sanitizeQr = new Function('window', 'DOMParser', block + '\nreturn _smSanitizeQrSvg;')({}, DOMParser);

    const hostile = '<svg version="1.1" viewBox="0 0 64 64" onload="alert(1)"><script>alert(2)</script><animate onbegin="alert(3)"/><use href="data:image/svg+xml,evil"/><a xlink:href="javascript:alert(4)"><rect width="8" height="8"/></a><path d="M0 0h8v8H0z" onclick="alert(5)"/></svg>';
    const cleaned = sanitizeQr(hostile);
    const parsed = new DOMParser().parseFromString('<!doctype html><body>' + cleaned + '</body>', 'text/html');
    expect(parsed.querySelector('script,animate,use,a')).toBeNull();
    expect(cleaned).not.toMatch(/onload|onbegin|onclick|javascript:|data:image\/svg/i);
    expect(parsed.querySelector('svg path')).toBeTruthy();
  });

  it('Word Sounds print sanitizeHtml strips attacker scripts/XSS (even inside templates) while preserving exact first-party WS_PRINT_EDIT_SCRIPT', () => {
    const src = readFileSync(resolve(ROOT, 'word_sounds_module.js'), 'utf8');
    const editConst = sliceBetween(src, '    const WS_PRINT_EDIT_SCRIPT = ', '    const wsPrintCards = ', { file: 'word_sounds_module.js' });
    const sanBlock = sliceBetween(src, '    const sanitizeHtml = (rawHtml) => {', '    const wsPrintOpen = (html, fonts) => {', { file: 'word_sounds_module.js' });
    const wsPrintEsc = (v) => String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    // eslint-disable-next-line no-new-func
    const { sanitizeHtml, WS_PRINT_EDIT_SCRIPT } = new Function('DOMParser', 'wsPrintEsc', editConst + '\n' + sanBlock + '\nreturn { sanitizeHtml, WS_PRINT_EDIT_SCRIPT };')(DOMParser, wsPrintEsc);

    const hostileDoc = [
      '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Cards</title>',
      '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter">',
      '<link rel="import" href="javascript:alert(0)">',
      '<style>@import url(https://evil.example/x.css); body{color:#111}</style></head><body>',
      '<main><p onclick="alert(1)">cat</p><script>alert(2)</script><img src=x onerror=alert(3)></main>',
      '<template id="ws-key-doc"><p>Key</p><script>alert(4)</script><img src=x onerror=alert(5)></template>',
      '<template id="evil-tpl"><script>alert(6)</script></template>',
      WS_PRINT_EDIT_SCRIPT,
      '</body></html>',
    ].join('');

    const cleaned = sanitizeHtml(hostileDoc);
    expect(cleaned).toContain(WS_PRINT_EDIT_SCRIPT);
    const withoutOwnScript = cleaned.split(WS_PRINT_EDIT_SCRIPT).join('');
    expect(withoutOwnScript).not.toMatch(/<script|onerror|onclick|javascript:|@import|evil\.example|evil-tpl/i);
    const parsed = new DOMParser().parseFromString(withoutOwnScript, 'text/html');
    expect(parsed.querySelector('script')).toBeNull();
    expect(parsed.querySelector('#evil-tpl')).toBeNull();
    expect(parsed.querySelector('#ws-key-doc')).toBeTruthy();
    expect(parsed.querySelector('#ws-key-doc').content.querySelector('script')).toBeNull();
    expect(parsed.querySelector('#ws-key-doc').content.querySelector('img')?.getAttribute('onerror')).toBeNull();
    expect(parsed.querySelector('link[href^="https://fonts.googleapis.com"]')).toBeTruthy();
    expect(parsed.body.textContent).toContain('cat');
  });

  it('Teaching Script print path strips malicious BrandProfile header/footer payloads', () => {
    const src = readFileSync(resolve(ROOT, 'view_lesson_teaching_script_source.jsx'), 'utf8');
    const block = sliceBetween(src, '        const escapeHtml = value =>', '        const safePrintTitle =', { file: 'view_lesson_teaching_script_source.jsx' });
    // eslint-disable-next-line no-new-func
    const sanitizeHtml = new Function('window', 'DOMParser', block + '\nreturn sanitizeHtml;')({}, DOMParser);

    const hostileBrand = '<header><img src="data:image/png;base64,AAAA" alt="Logo"><script>alert(1)</script><img src="x" onerror="alert(2)"><a href="javascript:alert(3)">District</a></header>';
    const cleaned = sanitizeHtml(hostileBrand);
    const parsed = new DOMParser().parseFromString('<!doctype html><body>' + cleaned + '</body>', 'text/html');
    assertNoActiveXssDom(parsed);
    expect(parsed.querySelector('img[alt="Logo"]')?.getAttribute('src')).toBe('data:image/png;base64,AAAA');
    expect(parsed.body.textContent).toContain('District');
  });

  it('Memory Aid, Report Writer, Alignment Report, and Memory Palace sanitizers neutralize hostile payloads while preserving valid print content', () => {
    // Memory Aid sanitizer
    const maSrc = readFileSync(resolve(ROOT, 'memory_aid_source.jsx'), 'utf8');
    const maBlock = sliceBetween(maSrc, '    const escapeHtml = (v) =>', '    const rawLang =', { file: 'memory_aid_source.jsx' });
    // eslint-disable-next-line no-new-func
    const maSan = new Function('window', 'DOMParser', maBlock + '\nreturn sanitizeHtml;')({}, DOMParser);
    const maDoc = new DOMParser().parseFromString('<!doctype html><body>' + maSan('<section><h1>Cue</h1><script>alert(1)</script><img src=x onerror=alert(2)></section>') + '</body>', 'text/html');
    assertNoActiveXssDom(maDoc);
    expect(maDoc.querySelector('h1')?.textContent).toBe('Cue');

    // Report Writer full-doc sanitizer (preserves static trend SVG + strips XSS)
    const rwSrc = readFileSync(resolve(ROOT, 'report_writer_module.js'), 'utf8');
    const rwBlock = sliceBetween(rwSrc, '        const sanitizeHtml = (rawDocHtml) => {', '        const printReport = async () => {', { file: 'report_writer_module.js' });
    const esc = (v) => String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    // eslint-disable-next-line no-new-func
    const rwSan = new Function('DOMParser', 'escapeHtml', rwBlock + '\nreturn sanitizeHtml;')(DOMParser, esc);
    const rwOut = rwSan('<!doctype html><html lang="en"><head><title>Eval</title><style>@import url(https://evil.example/x); body{color:#222}</style></head><body><main><h1>Report</h1><svg viewBox="0 0 100 50" onload="alert(1)"><script>alert(2)</script><line x1="0" y1="0" x2="10" y2="10"/></svg><img src=x onerror=alert(3)></main></body></html>');
    const rwDoc = new DOMParser().parseFromString(rwOut, 'text/html');
    assertNoActiveXssDom(rwDoc, { allowStaticSvg: true });
    expect(rwDoc.querySelector('svg line')).toBeTruthy();
    expect(rwDoc.querySelector('style')?.textContent).toContain('body{color:#222}');
    expect(rwOut).not.toMatch(/@import|evil\.example/i);

    // Alignment Report sanitizer
    const arSrc = readFileSync(resolve(ROOT, 'view_alignment_report_source.jsx'), 'utf8');
    const arBlock = sliceBetween(arSrc, '      var esc = function (v) {', '      var reportLang =', { file: 'view_alignment_report_source.jsx' });
    // eslint-disable-next-line no-new-func
    const arSan = new Function('window', 'DOMParser', arBlock + '\nreturn sanitizeHtml;')({}, DOMParser);
    const arDoc = new DOMParser().parseFromString('<!doctype html><body>' + arSan('<p>Summary</p><script>alert(1)</script><a href="javascript:alert(2)">x</a>') + '</body>', 'text/html');
    assertNoActiveXssDom(arDoc);
    expect(arDoc.body.textContent).toContain('Summary');

    // View Renderers (Memory Palace study sheet) sanitizer
    const vrSrc = readFileSync(resolve(ROOT, 'view_renderers_source.jsx'), 'utf8');
    const vrBlock = sliceBetween(vrSrc, '        const sanitizeHtml = (rawHtml) => {', '        const rawSheetTitle =', { file: 'view_renderers_source.jsx' });
    // eslint-disable-next-line no-new-func
    const vrSan = new Function('window', 'DOMParser', 'escapeHtml', vrBlock + '\nreturn sanitizeHtml;')({}, DOMParser, esc);
    const vrDoc = new DOMParser().parseFromString('<!doctype html><body>' + vrSan('<section class="room"><h2>Hall</h2><script>alert(1)</script><iframe srcdoc="x"></iframe></section>') + '</body>', 'text/html');
    assertNoActiveXssDom(vrDoc);
    expect(vrDoc.querySelector('h2')?.textContent).toBe('Hall');
  });
});
