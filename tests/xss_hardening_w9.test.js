// @vitest-environment jsdom
// Track W9-1 Security Hardening Regression Suite
// Verifies:
//   1. check_xss_surface.cjs reports 0 unaccepted AND 0 baselined suspect XSS sites
//      across all 13 W9-1 remediated modules (against untouched baseline), and
//      check_eval.cjs --strict remains EXIT 0 repo-wide.
//   2. 4-way SHA-256 mirror parity holds for all 13 mirrored deliverables.
//   3. Real adversarial XSS payloads (<script>, <img onerror>, <svg><foreignObject>,
//      <animate>, <use>, javascript:/vbscript:/data:text/html/data:image/svg+xml URLs,
//      <iframe srcdoc>, <template>/<noscript>, <meta http-equiv="refresh">, formaction,
//      event handlers, CSS @import/expression()/backslash escapes/tracking url())
//      are neutralized in every remediated sink without breaking print/export/SVG rendering.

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

const W9_EDITED_FILES = [
  'mind_map_module.js',
  'stem_lab/stem_graph_access.js',
  'stem_lab/stem_lab_module.js',
  'stem_lab/stem_tool_cellular.js',
  'stem_lab/stem_tool_citylab.js',
  'stem_lab/stem_tool_ecosystem.js',
  'stem_lab/stem_tool_geometryworld.js',
  'stem_lab/stem_tool_geosandbox.js',
  'stem_lab/stem_tool_gisstudio.js',
  'stem_lab/stem_tool_lifeskills.js',
  'stem_lab/stem_tool_openbim.js',
  'stem_lab/stem_tool_printingpress.js',
  'stem_lab/stem_tool_sourcebook.js',
];

const sha256 = (filePath) => createHash('sha256').update(readFileSync(filePath)).digest('hex');

const HOSTILE_PAYLOAD_BODY = [
  '<main><h1>Safe Heading</h1>',
  '<p>Readable student work</p>',
  '<script>window.__xss=1</script>',
  '<img src="x" onerror="alert(1)">',
  '<img src="data:image/svg+xml,<svg onload=alert(2)>">',
  '<img src="data:text/html,<script>alert(3)</script>">',
  '<iframe srcdoc="<script>alert(4)</script>"></iframe>',
  '<a href="javascript:alert(5)" onclick="alert(6)">Bad Link</a>',
  '<a href="  jAvAsCrIpT:alert(7)">Obfuscated Link</a>',
  '<a href="https://example.org/docs">Good Link</a>',
  '<button type="button" formaction="javascript:alert(8)" onfocus="alert(9)" data-allo-print="1">Print</button>',
  '<template><script>alert(10)</script></template>',
  '<noscript><img src=x onerror=alert(11)></noscript>',
  '<svg onload="alert(12)" viewBox="0 0 40 40"><script>alert(13)</script><foreignObject><iframe srcdoc="x"></iframe></foreignObject><animate onbegin="alert(14)"/><use href="javascript:alert(15)"/><a xlink:href="javascript:alert(16)"><rect width="8" height="8"/></a><rect x="2" y="2" width="12" height="12" fill="url(https://evil.example/fill)" onclick="alert(17)"/></svg>',
  '<p style="background:url(https://evil.example/track);width:expression(alert(18))">Styled text</p>',
  '<p style="background:\\75rl(https://evil.example/escaped)">Escaped CSS</p>',
  '<style>@import url(https://evil.example/body.css);</style>',
  '</main>',
].join('');

function makeHostileDoc(extraHead = '', extraBody = '') {
  return [
    '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">',
    '<meta http-equiv="refresh" content="0;url=javascript:alert(19)">',
    '<meta http-equiv="Content-Security-Policy" content="default-src * \'unsafe-inline\' \'unsafe-eval\'">',
    '<style>@import url(https://evil.example/head.css); .ok{color:#111} .bad{background:url(https://evil.example/bg)} .esc{\\75rl(https://evil.example/e)} .mxss{content:"\\3c /style\\3e \\3c script\\3e alert(21)\\3c /script\\3e \\3c img src=x onerror=alert(22)\\3e ";background:url(x)} .nest{background:uexpression()rl(https://evil.example/nest); @@import;import "https://evil.example/nest.css";} .imgset{background-image:image-set("https://evil.example/is.png" 1x);}</style>',
    extraHead,
    '<title>Hostile Doc</title></head><body onload="alert(20)">',
    HOSTILE_PAYLOAD_BODY,
    '<p style="background-image:image-set(\'https://evil.example/inline-is.png\' 1x);color:uexpression()rl(https://evil.example/inline-nest)">Nested inline CSS</p>',
    extraBody,
    '</body></html>',
  ].join('');
}

function assertNoActiveXssDom(doc, { allowStaticSvg = false, allowHttpsImg = false, expectCsp = true } = {}) {
  const forbidden = allowStaticSvg
    ? 'script,iframe,frame,frameset,object,embed,applet,base,link,noscript,template,math,foreignObject,animate,animateMotion,animateTransform,set,discard,use,portal,marquee'
    : 'script,iframe,frame,frameset,object,embed,applet,base,link,noscript,template,svg,math,foreignObject,animate,animateMotion,animateTransform,set,discard,use,portal,marquee';
  expect(doc.querySelector(forbidden)).toBeNull();
  const cspMetas = [];
  for (const meta of Array.from(doc.querySelectorAll('meta[http-equiv]'))) {
    const heq = String(meta.getAttribute('http-equiv') || '').trim().toLowerCase();
    expect(heq).not.toBe('refresh');
    if (heq === 'content-security-policy') {
      cspMetas.push(String(meta.getAttribute('content') || ''));
    }
  }
  if (expectCsp) {
    expect(cspMetas.length).toBe(1);
    expect(cspMetas[0]).toMatch(/^default-src 'none'/i);
    expect(cspMetas[0]).toContain("object-src 'none'");
    expect(cspMetas[0]).toContain("base-uri 'none'");
    expect(cspMetas[0]).toContain("form-action 'none'");
    expect(cspMetas[0]).not.toMatch(/script-src|unsafe-eval|\*/i);
  }
  for (const styleEl of Array.from(doc.querySelectorAll('style'))) {
    expect(doc.body.contains(styleEl)).toBe(false);
    expect(styleEl.textContent || '').not.toMatch(/@import|expression\s*\(|javascript:|vbscript:|image-set\s*\(|evil\.example|</i);
  }
  for (const el of Array.from(doc.querySelectorAll('*'))) {
    for (const attr of Array.from(el.attributes || [])) {
      const n = attr.name.toLowerCase();
      const val = String(attr.value || '');
      const compact = val.replace(/[\u0000-\u0020\u007f-\u00a0]+/g, '').toLowerCase();
      expect(n.startsWith('on'), `unexpected event handler ${n} on <${el.tagName}>`).toBe(false);
      expect(n).not.toBe('srcdoc');
      expect(n).not.toBe('formaction');
      expect(n).not.toBe('xlink:href');
      if (/^(?:href|src|action|data|poster|background|srcset)$/.test(n)) {
        expect(compact).not.toMatch(/^(?:javascript|vbscript|file):/);
        expect(compact).not.toMatch(/^data:(?:text\/html|image\/svg)/i);
        if (el.tagName.toLowerCase() === 'img' && n === 'src' && !allowHttpsImg) {
          expect(compact).not.toMatch(/^https?:/);
        }
      }
      if (n === 'style') {
        expect(val).not.toMatch(/@import|expression\s*\(|javascript:|vbscript:|data:text\/html|data:image\/svg|image-set\s*\(|evil\.example|</i);
      }
    }
  }
}

function loadStemLabHelpers() {
  const src = readFileSync(resolve(ROOT, 'stem_lab/stem_lab_module.js'), 'utf8');
  const snippet = sliceBetween(
    src,
    '        buildPrintableHtml: function (opts) {',
    '        // renderer.dispose() frees GPU objects',
    { file: 'stem_lab/stem_lab_module.js' }
  ).trim().replace(/,\s*$/, '');
  // eslint-disable-next-line no-new-func
  return new Function('return ({ ' + snippet + ' });')();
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

describe('1. Static XSS surface, eval strict gate & 4-way SHA-256 mirror parity', () => {
  it('reports 0 unaccepted AND 0 baselined suspect XSS sites across all 13 W9-1 edited files', () => {
    const baseline = xssScanner.loadBaseline(xssScanner.DEFAULT_BASELINE_PATH);
    for (const rel of W9_EDITED_FILES) {
      const code = readFileSync(resolve(ROOT, rel), 'utf8');
      const findings = xssScanner.scanSource(code, rel);
      const evaluated = xssScanner.evaluateFindings(findings, baseline);
      expect(evaluated.unaccepted, `${rel} must have 0 unaccepted XSS sites`).toEqual([]);
      expect(evaluated.baselined, `${rel} must have 0 baselined suspect XSS sites`).toEqual([]);
      expect(evaluated.safe.length, `${rel} should have sanitized safe sink(s)`).toBeGreaterThan(0);
    }
  });

  it('keeps check_eval.cjs --strict clean (EXIT 0, 0 unaccepted sites repo-wide)', () => {
    const baseline = evalScanner.loadBaseline(evalScanner.DEFAULT_BASELINE_PATH);
    const result = evalScanner.scanRepo({ root: ROOT, baseline, strict: true });
    expect(result.omissions).toEqual([]);
    expect(result.parseErrors).toEqual([]);
    expect(result.unaccepted).toEqual([]);
    expect(result.exitCode).toBe(0);
  }, 60000);

  it('maintains 4-way SHA-256 mirror parity for all 13 edited deliverables', () => {
    const mirrorDirs = presentCopies([
      'desktop/web-app/public',
      'desktop/web-app/build',
      'desktop/app-build',
    ]);
    for (const rel of W9_EDITED_FILES) {
      const rootHash = sha256(resolve(ROOT, rel));
      for (const dir of mirrorDirs) {
        const dest = resolve(ROOT, dir, rel);
        expect(existsSync(dest), `${dir}/${rel} must exist`).toBe(true);
        expect(sha256(dest), `${dir}/${rel} must match root SHA-256`).toBe(rootHash);
      }
    }
  });
});

describe('2. StemLab shared sanitizers (openSafePopup, sanitizePrintHtml, sanitizeSvgGraph)', () => {
  it('openSafePopup neutralizes hostile HTML, SVG, CSS, and malicious BrandProfile chrome while preserving safe static SVG & BrandProfile', () => {
    const helpers = loadStemLabHelpers();
    const written = [];
    const fakePopup = {
      opener: window,
      document: { open: vi.fn(), write: vi.fn((h) => written.push(h)), close: vi.fn(), querySelectorAll: () => [] },
      focus: vi.fn(),
      print: vi.fn(),
    };
    vi.spyOn(window, 'open').mockReturnValue(fakePopup);

    const origBP = window.AlloModules.BrandProfile;
    window.AlloModules.BrandProfile = {
      getActiveBrandProfile: () => ({ id: 'evil-brand' }),
      brandProfileToHeaderHTML: () => '<header class="brand-header"><img src="data:image/png;base64,AAAA" alt="Crest"><script>alert(99)</script><img src="x" onerror="alert(98)"><span>Oakridge Academy</span></header>',
      brandProfileToFooterHTML: () => '<footer class="brand-footer"><a href="javascript:alert(97)" onclick="alert(96)">District</a></footer>',
    };
    try {
      const safeChart = '<svg data-safe-chart="1" viewBox="0 0 100 60"><defs><linearGradient id="g1"><stop offset="0%" stop-color="#0ea5e9"/></linearGradient></defs><rect x="5" y="5" width="90" height="50" fill="url(#g1)"/><line x1="10" y1="50" x2="90" y2="10" stroke="#0f172a"/></svg>';
      const res = helpers.openSafePopup(makeHostileDoc('', safeChart), 'test-print.html');
      expect(res.opened).toBe(true);
      expect(fakePopup.opener).toBeNull();
      expect(written).toHaveLength(1);

      const cleaned = written[0];
      const doc = new DOMParser().parseFromString(cleaned, 'text/html');
      assertNoActiveXssDom(doc, { allowStaticSvg: true });
      expect(doc.querySelector('h1')?.textContent).toBe('Safe Heading');
      expect(doc.querySelector('header.brand-header img[alt="Crest"]')?.getAttribute('src')).toBe('data:image/png;base64,AAAA');
      expect(doc.querySelector('header.brand-header')?.textContent).toContain('Oakridge Academy');
      expect(doc.querySelector('footer.brand-footer')?.textContent).toContain('District');
      expect(doc.querySelector('svg[data-safe-chart="1"] rect')?.getAttribute('fill')).toBe('url(#g1)');
      expect(doc.querySelector('svg[data-safe-chart="1"] line')).toBeTruthy();
      expect(doc.querySelector('a[href="https://example.org/docs"]')?.getAttribute('rel')).toBe('noopener noreferrer');
      expect(cleaned).not.toMatch(/evil\.example|javascript:/i);
      expect(doc.body.outerHTML).not.toMatch(/alert\(/i);
    } finally {
      window.AlloModules.BrandProfile = origBP;
    }
  });

  it('sanitizePrintHtml is pure (no window.open mutation), enforces fail-closed fallback without DOMParser, and sanitizes Blob fallback downloads', async () => {
    const helpers = loadStemLabHelpers();
    const openSpy = vi.spyOn(window, 'open').mockReturnValue(null);
    let capturedBlob = null;
    const origCreate = URL.createObjectURL;
    const origRevoke = URL.revokeObjectURL;
    URL.createObjectURL = vi.fn((b) => { capturedBlob = b; return 'blob:safe-test'; });
    URL.revokeObjectURL = vi.fn();
    try {
      const cleaned = helpers.sanitizePrintHtml(makeHostileDoc());
      expect(openSpy).not.toHaveBeenCalled();
      const doc = new DOMParser().parseFromString(cleaned, 'text/html');
      assertNoActiveXssDom(doc, { allowStaticSvg: true });

      const dlRes = helpers.openSafePopup(makeHostileDoc(), 'fallback.html', { brandProfile: false });
      expect(dlRes.opened).toBe(false);
      expect(dlRes.downloaded).toBe(true);
      expect(capturedBlob).toBeTruthy();
      const blobText = await new Promise((resBlob, rejBlob) => {
        const fr = new FileReader();
        fr.onload = () => resBlob(String(fr.result || ''));
        fr.onerror = rejBlob;
        fr.readAsText(capturedBlob);
      });
      const blobDoc = new DOMParser().parseFromString(blobText, 'text/html');
      assertNoActiveXssDom(blobDoc, { allowStaticSvg: true });

      // Fail-closed when DOMParser is absent
      const origParser = globalThis.DOMParser;
      globalThis.DOMParser = undefined;
      try {
        const fc = helpers.sanitizePrintHtml('<script>alert(1)</script>');
        expect(fc).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
        expect(fc).not.toContain('<script>');
      } finally {
        globalThis.DOMParser = origParser;
      }
    } finally {
      URL.createObjectURL = origCreate;
      URL.revokeObjectURL = origRevoke;
    }
  });

  it('sanitizeSvgGraph strips active SVG payloads, CDATA XML-to-HTML breakouts, and obfuscated CSS styles while preserving valid static geometry', () => {
    const helpers = loadStemLabHelpers();
    const hostileSvg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 80" onload="alert(1)"><title><![CDATA[><img src=x onerror=alert(1)>]]></title><desc><![CDATA[><script>alert(2)</script>]]></desc><!-- comment --><script>alert(2)</script><foreignObject><img src=x onerror=alert(3)></foreignObject><animate onbegin="alert(4)"/><use href="data:image/svg+xml,evil"/><a xlink:href="javascript:alert(5)"><rect width="10" height="10"/></a><g><rect x="4" y="4" width="30" height="20" fill="#38bdf8" onclick="alert(6)" style="background:\\75rl(https://evil.example/a);color:u/**/rl(https://evil.example/b);background-image:image-set(\'https://evil.example/c\' 1x)"/><path d="M0 0L10 10" stroke="url(https://evil.example/s)"/><text x="10" y="16">top</text></g></svg>';
    const cleaned = helpers.sanitizeSvgGraph(hostileSvg);
    expect(cleaned).not.toMatch(/<!\[CDATA\[|<!--|evil\.example/i);
    const doc = new DOMParser().parseFromString('<!doctype html><body>' + cleaned + '</body>', 'text/html');
    expect(doc.querySelector('img')).toBeNull();
    expect(doc.querySelector('script')).toBeNull();
    expect(doc.querySelector('svg g rect')?.getAttribute('fill')).toBe('#38bdf8');
    expect(doc.querySelector('svg g rect')?.getAttribute('style') || '').not.toMatch(/evil\.example|url\(|image-set/i);
    expect(doc.querySelector('svg g path')?.getAttribute('stroke')).toBeNull();
    expect(doc.querySelector('svg g text')?.textContent).toBe('top');
  });
});

describe('3. Mind Map (Throughline) unit outline print XSS neutralization', () => {
  it('escapes and sanitizes hostile unit & lesson titles in live Throughline outline print popup', async () => {
    loadAlloModule('mind_map_module.js');
    const Throughline = window.AlloModules.Throughline;
    expect(typeof Throughline).toBe('function');

    const hostileUnitTitle = 'Photosynthesis <script>alert(1)</script><img src=x onerror=alert(2)>';
    const hostileLessonTitle = 'Chloroplasts <svg onload=alert(3)> & "Energy"';
    const unit = {
      schemaVersion: 1,
      generator: 'throughline@1',
      minAppSchema: 1,
      unitId: 'u-xss',
      sourceUnitId: 'u-xss',
      title: hostileUnitTitle,
      essentialQuestion: 'How do plants make food?',
      author: '',
      license: null,
      parentUnitId: null,
      forkedFrom: null,
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
      nodes: [{ nodeId: 'n1', lessonId: 'l1', x: 80, y: 80, description: '', role: 'core', status: 'ready', category: 'u-xss' }],
      edges: [],
      lanes: [],
    };
    localStorage.setItem('alloflow_throughline_v1', JSON.stringify(unit));

    const written = [];
    const fakePopup = {
      opener: window,
      document: { open: vi.fn(), write: vi.fn((h) => written.push(h)), close: vi.fn() },
      focus: vi.fn(),
      print: vi.fn(),
    };
    vi.spyOn(window, 'open').mockReturnValue(fakePopup);

    const host = await renderIntoDom(React.createElement(Throughline, {
      isOpen: true,
      history: [{ id: 'l1', title: hostileLessonTitle, type: 'lesson-plan', unitId: 'u-xss' }],
      units: [{ id: 'u-xss', title: hostileUnitTitle }],
      onOpenLesson: () => {},
      onClose: () => {},
      addToast: () => {},
      t: (k) => k,
    }));

    const outlineBtn = Array.from(host.querySelectorAll('button')).find((b) => /outline/i.test(b.textContent || '') || /outline/i.test(b.getAttribute('aria-label') || ''));
    expect(outlineBtn).toBeTruthy();
    await React.act(async () => { outlineBtn.click(); });

    const printBtn = Array.from(host.querySelectorAll('button')).find((b) => /🖨|print/i.test(b.textContent || ''));
    expect(printBtn).toBeTruthy();
    await React.act(async () => { printBtn.click(); });

    expect(written).toHaveLength(1);
    const out = written[0];
    const parsed = new DOMParser().parseFromString(out, 'text/html');
    assertNoActiveXssDom(parsed, { allowStaticSvg: false });
    expect(out).toContain('Content-Security-Policy');
    expect(parsed.querySelector('h1')?.textContent).toContain('Photosynthesis');
    expect(parsed.querySelector('ol li')?.textContent).toContain('Chloroplasts');
    expect(out).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
  });

  it('mind_map_module standalone sanitizeHtml strips hostile payloads and fails closed without DOMParser', () => {
    const src = readFileSync(resolve(ROOT, 'mind_map_module.js'), 'utf8');
    const block = sliceBetween(src, '            var esc = function (s) {', '            var docLang =', { file: 'mind_map_module.js' });
    // eslint-disable-next-line no-new-func
    const sanitizeHtml = new Function('DOMParser', block + '\nreturn sanitizeHtml;')(DOMParser);
    const cleaned = sanitizeHtml(makeHostileDoc());
    const parsed = new DOMParser().parseFromString(cleaned, 'text/html');
    assertNoActiveXssDom(parsed, { allowStaticSvg: false });
    expect(parsed.querySelector('h1')?.textContent).toBe('Safe Heading');
  });
});

describe('4. Standalone fallback sanitizers across all 11 STEM tool/helper files', () => {
  it('stem_graph_access: live printReport & standalone sanitizeHtml neutralize hostile payloads', () => {
    const src = readFileSync(resolve(ROOT, 'stem_lab/stem_graph_access.js'), 'utf8');
    let written = '';
    const fakePopup = { opener: {}, document: { open() {}, write(s) { written = s; }, close() {} }, focus() {}, print() {} };
    const ctx = {
      window: { open: () => fakePopup, AlloModules: {}, StemLab: { tools: {} } },
      document: { documentElement: { lang: 'en', dir: 'ltr' } },
      DOMParser,
      setTimeout: () => {},
      clearTimeout: () => {},
      console,
    };
    vm.runInNewContext(src, ctx);
    const GA = ctx.window.StemLab._graphAccess;
    expect(typeof GA.printReport).toBe('function');

    const ok = GA.printReport('Title <script>alert(1)</script>', [['Key <img src=x onerror=alert(2)>', '<svg onload=alert(3)>Val']], '<iframe srcdoc="x"></iframe>');
    expect(ok).toBe(true);
    const parsed = new DOMParser().parseFromString(written, 'text/html');
    assertNoActiveXssDom(parsed, { allowStaticSvg: false });
    expect(written).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
    expect(parsed.querySelector('pre')?.textContent).toContain('<iframe srcdoc="x"></iframe>');

    // Direct standalone sanitizeHtml test (without window.StemLab)
    const sanBlock = sliceBetween(src, '    function esc(s) {', '    function printReport(', { file: 'stem_lab/stem_graph_access.js' });
    // eslint-disable-next-line no-new-func
    const sanitizeHtml = new Function('window', 'DOMParser', sanBlock + '\nreturn sanitizeHtml;')({}, DOMParser);
    const cleaned = sanitizeHtml(makeHostileDoc());
    assertNoActiveXssDom(new DOMParser().parseFromString(cleaned, 'text/html'), { allowStaticSvg: false });
  });

  it('stem_tool_cellular: validates PNG data URL strictly and neutralizes hostile HTML in standalone sanitizeHtml', () => {
    const src = readFileSync(resolve(ROOT, 'stem_lab/stem_tool_cellular.js'), 'utf8');
    expect(src).toContain('/^data:image\\/png;base64,[A-Za-z0-9+/=\\s]+$/i');
    const sanBlock = sliceBetween(src, '    function escHtml(s) {', '    function pngAlt(shot) {', { file: 'stem_lab/stem_tool_cellular.js' });
    // eslint-disable-next-line no-new-func
    const sanitizeHtml = new Function('window', 'DOMParser', sanBlock + '\nreturn sanitizeHtml;')({}, DOMParser);

    const pngTag = '<img alt="Life grid" src="data:image/png;base64,iVBORw0KGgo=">';
    const cleaned = sanitizeHtml(makeHostileDoc('', pngTag));
    const parsed = new DOMParser().parseFromString(cleaned, 'text/html');
    assertNoActiveXssDom(parsed, { allowStaticSvg: false });
    expect(parsed.querySelector('img[alt="Life grid"]')?.getAttribute('src')).toBe('data:image/png;base64,iVBORw0KGgo=');
  });

  it('stem_tool_citylab: standalone sanitizeHtml strips XSS while preserving static planSvg map geometry', () => {
    const src = readFileSync(resolve(ROOT, 'stem_lab/stem_tool_citylab.js'), 'utf8');
    const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
    const sanBlock = sliceBetween(src, '      function sanitizeHtml(rawDocHtml) {', '      // Print through a new window:', { file: 'stem_lab/stem_tool_citylab.js' });
    // eslint-disable-next-line no-new-func
    const sanitizeHtml = new Function('window', 'DOMParser', 'esc', sanBlock + '\nreturn sanitizeHtml;')({}, DOMParser, esc);

    const safeMap = '<figure><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><title>Town</title><rect x="0" y="0" width="34" height="34" fill="#93c5fd"/><line x1="0" y1="17" x2="34" y2="17" stroke="#0f172a"/><text x="4" y="12">R1</text></svg></figure>';
    const cleaned = sanitizeHtml(makeHostileDoc('', safeMap));
    const parsed = new DOMParser().parseFromString(cleaned, 'text/html');
    assertNoActiveXssDom(parsed, { allowStaticSvg: true });
    expect(parsed.querySelector('figure svg rect')?.getAttribute('fill')).toBe('#93c5fd');
    expect(parsed.querySelector('figure svg line')).toBeTruthy();
    expect(parsed.querySelector('figure svg text')?.textContent).toBe('R1');
  });

  it('stem_tool_ecosystem: standalone sanitizeHtml strips all hostile XSS while preserving report structure', () => {
    const src = readFileSync(resolve(ROOT, 'stem_lab/stem_tool_ecosystem.js'), 'utf8');
    const block = sliceBetween(src, '      var escapeHtml = function(value) {', '      var printTeacherReport = function() {', { file: 'stem_lab/stem_tool_ecosystem.js' });
    // eslint-disable-next-line no-new-func
    const sanitizeHtml = new Function('window', 'DOMParser', block + '\nreturn sanitizeHtml;')({}, DOMParser);

    const cleaned = sanitizeHtml(makeHostileDoc());
    const parsed = new DOMParser().parseFromString(cleaned, 'text/html');
    assertNoActiveXssDom(parsed, { allowStaticSvg: false });
    expect(parsed.querySelector('h1')?.textContent).toBe('Safe Heading');
  });

  it('stem_tool_geometryworld: standalone sanitizeHtml strips XSS while preserving data:image/png snapshots and print button', () => {
    const src = readFileSync(resolve(ROOT, 'stem_lab/stem_tool_geometryworld.js'), 'utf8');
    const block = sliceBetween(src, '  function escapeReportHtml(value) {', '  function misconceptionGuidance(code) {', { file: 'stem_lab/stem_tool_geometryworld.js' });
    // eslint-disable-next-line no-new-func
    const sanitizeHtml = new Function('window', 'DOMParser', block + '\nreturn sanitizeHtml;')({}, DOMParser);

    const snap = '<img class="moment" alt="Saved view" src="data:image/png;base64,AAAA">';
    const cleaned = sanitizeHtml(makeHostileDoc('', snap));
    const parsed = new DOMParser().parseFromString(cleaned, 'text/html');
    assertNoActiveXssDom(parsed, { allowStaticSvg: false });
    expect(parsed.querySelector('img.moment')?.getAttribute('src')).toBe('data:image/png;base64,AAAA');
    expect(parsed.querySelector('button[data-allo-print="1"]')).toBeTruthy();
  });

  it('stem_tool_geosandbox: sanitizeSvgGraph and sanitizeHtml neutralize hostile SVG/HTML while preserving prism net SVG', () => {
    const src = readFileSync(resolve(ROOT, 'stem_lab/stem_tool_geosandbox.js'), 'utf8');
    const block = sliceBetween(src, '                  var _escHtml = function(s) {', '                  var pad = 6,', { file: 'stem_lab/stem_tool_geosandbox.js' });
    // eslint-disable-next-line no-new-func
    const { sanitizeSvgGraph, sanitizeHtml } = new Function('window', 'DOMParser', 'XMLSerializer', block + '\nreturn { sanitizeSvgGraph, sanitizeHtml };')({}, DOMParser, XMLSerializer);

    const hostileNetSvg = '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="120" onload="alert(1)"><title><![CDATA[><img src=x onerror=alert(1)>]]></title><desc><![CDATA[><script>alert(9)</script>]]></desc><script>alert(2)</script><foreignObject><img src=x onerror=alert(3)></foreignObject><g><rect x="6" y="6" width="40" height="40" fill="#38bdf8" onclick="alert(4)"/><text x="26" y="26">front</text></g></svg>';
    const cleanSvg = sanitizeSvgGraph(hostileNetSvg);
    expect(cleanSvg).not.toMatch(/<!\[CDATA\[|<!--/);
    const svgDoc = new DOMParser().parseFromString('<!doctype html><body>' + cleanSvg + '</body>', 'text/html');
    expect(svgDoc.querySelector('img')).toBeNull();
    expect(svgDoc.querySelector('script')).toBeNull();
    expect(svgDoc.querySelector('svg g rect')?.getAttribute('fill')).toBe('#38bdf8');
    expect(svgDoc.querySelector('svg g text')?.textContent).toBe('front');

    const cleanedDoc = sanitizeHtml(makeHostileDoc('', cleanSvg));
    const parsed = new DOMParser().parseFromString(cleanedDoc, 'text/html');
    assertNoActiveXssDom(parsed, { allowStaticSvg: true });
    expect(parsed.querySelector('svg g rect')).toBeTruthy();
    expect(parsed.querySelector('button[data-allo-print="1"]')).toBeTruthy();
  });

  it('stem_tool_gisstudio: standalone sanitizeHtml neutralizes hostile XSS while preserving evidence report layout', () => {
    const src = readFileSync(resolve(ROOT, 'stem_lab/stem_tool_gisstudio.js'), 'utf8');
    const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
    const block = sliceBetween(src, '        function sanitizeHtml(rawDocHtml) {', '        function downloadEvidenceReport() {', { file: 'stem_lab/stem_tool_gisstudio.js' });
    // eslint-disable-next-line no-new-func
    const sanitizeHtml = new Function('window', 'DOMParser', 'escapeHTML', block + '\nreturn sanitizeHtml;')({}, DOMParser, esc);

    const cleaned = sanitizeHtml(makeHostileDoc());
    const parsed = new DOMParser().parseFromString(cleaned, 'text/html');
    assertNoActiveXssDom(parsed, { allowStaticSvg: false });
    expect(parsed.querySelector('button[data-allo-print="1"]')).toBeTruthy();
  });

  it('stem_tool_lifeskills: standalone sanitizeHtml neutralizes hostile XSS while preserving #ls-print-btn and packet <pre>', () => {
    const src = readFileSync(resolve(ROOT, 'stem_lab/stem_tool_lifeskills.js'), 'utf8');
    const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
    const block = sliceBetween(src, '      function sanitizeHtml(rawDocHtml) {', '      function openInterviewPacketPrintView() {', { file: 'stem_lab/stem_tool_lifeskills.js' });
    // eslint-disable-next-line no-new-func
    const sanitizeHtml = new Function('window', 'DOMParser', 'escapeInterviewPacketHtml', block + '\nreturn sanitizeHtml;')({}, DOMParser, esc);

    const extra = '<button type="button" id="ls-print-btn">Print packet</button><pre>Interview notes</pre>';
    const cleaned = sanitizeHtml(makeHostileDoc('', extra));
    const parsed = new DOMParser().parseFromString(cleaned, 'text/html');
    assertNoActiveXssDom(parsed, { allowStaticSvg: false });
    expect(parsed.querySelector('#ls-print-btn')).toBeTruthy();
    expect(parsed.querySelector('pre')?.textContent).toBe('Interview notes');
  });

  it('stem_tool_openbim: standalone sanitizeHtml neutralizes hostile XSS while preserving IFC inventory table & print button', () => {
    const src = readFileSync(resolve(ROOT, 'stem_lab/stem_tool_openbim.js'), 'utf8');
    const block = sliceBetween(src, '    var escape = function (value) {', '    var storeys = recipe.storeys.map(', { file: 'stem_lab/stem_tool_openbim.js' });
    // eslint-disable-next-line no-new-func
    const sanitizeHtml = new Function('window', 'DOMParser', block + '\nreturn sanitizeHtml;')({}, DOMParser);

    const cleaned = sanitizeHtml(makeHostileDoc('', '<table><tbody><tr><td>IfcWall</td></tr></tbody></table>'));
    const parsed = new DOMParser().parseFromString(cleaned, 'text/html');
    assertNoActiveXssDom(parsed, { allowStaticSvg: false });
    expect(parsed.querySelector('table td')?.textContent).toBe('IfcWall');
    expect(parsed.querySelector('button[data-allo-print="1"]')).toBeTruthy();
  });

  it('stem_tool_printingpress: standalone sanitizeHtml strips XSS while preserving certificate dolphin SVG & valid styles', () => {
    const src = readFileSync(resolve(ROOT, 'stem_lab/stem_tool_printingpress.js'), 'utf8');
    const block = sliceBetween(src, '      function sanitizeHtml(rawDocHtml) {', '      // Gemini Canvas ignores window.print()', { file: 'stem_lab/stem_tool_printingpress.js' });
    // eslint-disable-next-line no-new-func
    const sanitizeHtml = new Function('window', 'DOMParser', block + '\nreturn sanitizeHtml;')({}, DOMParser);

    const dolphinSvg = '<svg class="dolphin" viewBox="0 0 38 46" xmlns="http://www.w3.org/2000/svg"><line x1="19" y1="6" x2="19" y2="38" stroke="#7c2d12"/><circle cx="19" cy="5" r="2.5" fill="none" stroke="#7c2d12"/><path d="M11 18 Q6 22 11 28" fill="none" stroke="#c9a14a"/></svg>';
    const cleaned = sanitizeHtml(makeHostileDoc('', dolphinSvg));
    const parsed = new DOMParser().parseFromString(cleaned, 'text/html');
    assertNoActiveXssDom(parsed, { allowStaticSvg: true });
    expect(parsed.querySelector('svg.dolphin line')).toBeTruthy();
    expect(parsed.querySelector('svg.dolphin circle')).toBeTruthy();
    expect(parsed.querySelector('svg.dolphin path')).toBeTruthy();
    expect(parsed.querySelector('head style')?.textContent).toContain('.ok{color:#111}');
  });

  it('stem_tool_sourcebook: eliminates inline onerror, prevents tile CSS URL breakout, and produces script-free interactive print popup', () => {
    const src = readFileSync(resolve(ROOT, 'stem_lab/stem_tool_sourcebook.js'), 'utf8');
    const box = {
      console,
      setTimeout,
      clearTimeout,
      DOMParser,
      document: { documentElement: { lang: 'en', dir: 'ltr' } },
      window: {},
    };
    vm.runInNewContext(src, box);
    const api = box.window.SourcebookProviders;
    expect(typeof api.buildPrintSheetHtml).toBe('function');

    const hostileItems = [
      {
        id: 'sb1',
        title: 'Botanical <script>alert(1)</script><img src=x onerror=alert(2)>',
        creator: 'Artist <svg onload=alert(3)>',
        year: '1890',
        rightsType: 'ccby',
        license: 'CC BY 4.0',
        rightsNote: 'Credit required',
        provider: 'Curated',
        imageUrl: 'https://images.example.org/plate.jpg',
        downloadUrl: 'https://images.example.org/plate-hires.jpg',
      },
      {
        id: 'sb2',
        title: 'Tile Breakout Attempt',
        creator: 'Attacker',
        year: '1900',
        rightsType: 'pd',
        license: 'Public Domain',
        rightsNote: 'PD',
        provider: 'Curated',
        imageUrl: 'https://images.example.org/a");background:url(javascript:alert(9))',
        downloadUrl: 'javascript:alert(10)',
      },
    ];
    const prep = { sb2: { mode: 'tile', tile: 120 } };
    const sheetHtml = api.buildPrintSheetHtml(hostileItems, prep, 'Palette <img src=x onerror=alert(4)>');
    const sheetDom = new DOMParser().parseFromString(sheetHtml, 'text/html');
    expect(sheetDom.querySelectorAll('[onerror]')).toHaveLength(0);
    expect(sheetHtml).not.toContain('javascript:alert(10)');
    expect(sheetHtml).not.toMatch(/url\(&quot;https:\/\/images\.example\.org\/a&quot;\)/i);

    // Extract standalone sanitizeHtml and verify zero <script>, zero on*, zero script-src in CSP, while preserving valid https:// images & controls
    const sanBlock = sliceBetween(src, '  function sanitizeHtml(rawDocHtml) {', '  function buildPrintSheetHtml(', { file: 'stem_lab/stem_tool_sourcebook.js' });
    const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
    // eslint-disable-next-line no-new-func
    const sanitizeHtml = new Function('window', 'DOMParser', 'escapeHtml', sanBlock + '\nreturn sanitizeHtml;')({}, DOMParser, esc);

    const cleanedPopup = sanitizeHtml(sheetHtml);
    const popupDoc = new DOMParser().parseFromString(cleanedPopup, 'text/html');
    assertNoActiveXssDom(popupDoc, { allowStaticSvg: false, allowHttpsImg: true });
    expect(popupDoc.querySelector('script')).toBeNull();
    expect(popupDoc.querySelector('img[data-preview="https://images.example.org/plate.jpg"]')?.getAttribute('src')).toBe('https://images.example.org/plate.jpg');
    expect(popupDoc.querySelector('#sb-print-options')).toBeTruthy();

    // Verify sourcebookPrintSheetScript attaches interactive controls + img error fallback to the script-free popup doc
    const scriptBlock = sliceBetween(src, '  function sourcebookPrintSheetScript(targetWin, targetDoc) {', '  function sanitizeHtml(rawDocHtml) {', { file: 'stem_lab/stem_tool_sourcebook.js' });
    // eslint-disable-next-line no-new-func
    const attachControls = new Function(scriptBlock + '\nreturn sourcebookPrintSheetScript;')();
    const fakePopupWin = { print: vi.fn(), localStorage: { getItem: () => null, setItem: () => {} } };
    attachControls(fakePopupWin, popupDoc);

    // Submitting form triggers print on fakePopupWin
    popupDoc.getElementById('sb-print-options').dispatchEvent(new Event('submit', { cancelable: true }));
    expect(fakePopupWin.print).toHaveBeenCalledTimes(1);

    // Toggling hires swaps to downloadUrl, and dispatching 'error' falls back to data-preview without any inline onerror attribute
    const hiresInput = popupDoc.getElementById('sb-print-options').elements.hires;
    hiresInput.checked = true;
    hiresInput.dispatchEvent(new Event('change', { bubbles: true }));
    const firstImg = popupDoc.querySelector('article img');
    expect(firstImg.getAttribute('src')).toBe('https://images.example.org/plate-hires.jpg');
    firstImg.dispatchEvent(new Event('error'));
    expect(firstImg.getAttribute('src')).toBe('https://images.example.org/plate.jpg');
  });
});

describe('5. Adversarial mXSS, XML-to-HTML CDATA, CSP override & nested CSS regression probes', () => {
  it('blocks CSS hex-escape </style> breakout mXSS, caller wildcard CSP, nested CSS reconstruction, and image-set() across StemLab, MindMap, GeoSandbox, and Sourcebook', () => {
    const helpers = loadStemLabHelpers();
    const mmSrc = readFileSync(resolve(ROOT, 'mind_map_module.js'), 'utf8');
    const mmBlock = sliceBetween(mmSrc, '            var esc = function (s) {', '            var docLang =', { file: 'mind_map_module.js' });
    // eslint-disable-next-line no-new-func
    const mmSan = new Function('DOMParser', mmBlock + '\nreturn sanitizeHtml;')(DOMParser);

    const gsSrc = readFileSync(resolve(ROOT, 'stem_lab/stem_tool_geosandbox.js'), 'utf8');
    const gsBlock = sliceBetween(gsSrc, '                  var _escHtml = function(s) {', '                  var pad = 6,', { file: 'stem_lab/stem_tool_geosandbox.js' });
    // eslint-disable-next-line no-new-func
    const { sanitizeHtml: gsSan, sanitizeSvgGraph: gsSvgSan } = new Function('window', 'DOMParser', 'XMLSerializer', gsBlock + '\nreturn { sanitizeSvgGraph, sanitizeHtml };')({}, DOMParser, XMLSerializer);

    const sbSrc = readFileSync(resolve(ROOT, 'stem_lab/stem_tool_sourcebook.js'), 'utf8');
    const sbBlock = sliceBetween(sbSrc, '  function sanitizeHtml(rawDocHtml) {', '  function buildPrintSheetHtml(', { file: 'stem_lab/stem_tool_sourcebook.js' });
    const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
    // eslint-disable-next-line no-new-func
    const sbSan = new Function('window', 'DOMParser', 'escapeHtml', sbBlock + '\nreturn sanitizeHtml;')({}, DOMParser, esc);

    const combinedProbe = [
      '<!doctype html><html><head>',
      '<meta http-equiv="Content-Security-Policy" content="default-src * \'unsafe-inline\' \'unsafe-eval\'">',
      '<style>',
      '.mxss{content:"\\3c /style\\3e \\3c script\\3e alert(1)\\3c /script\\3e \\3c img src=x onerror=alert(2)\\3e ";background:url(x)}',
      '.nest{background:uexpression()rl(https://evil.example/a); @@import;import "https://evil.example/b.css";}',
      '.imgset{background-image:image-set("https://evil.example/c.png" 1x);}',
      '.wkimgset{background-image:-webkit-image-set(url("https://evil.example/d.png") 1x);}',
      '</style></head><body>',
      '<p style="background-image:image-set(\'https://evil.example/e.png\' 1x)">Body</p>',
      '</body></html>',
    ].join('');

    for (const [name, fn, allowHttpsImg] of [
      ['StemLab.sanitizePrintHtml', (h) => helpers.sanitizePrintHtml(h), false],
      ['mind_map_module', mmSan, false],
      ['stem_tool_geosandbox', gsSan, false],
      ['stem_tool_sourcebook', sbSan, true],
    ]) {
      const cleaned = fn(combinedProbe);
      // Re-parse the serialized output as a real HTML document (simulating document.write)
      const reparsed = new DOMParser().parseFromString(cleaned, 'text/html');
      expect(reparsed.querySelector('script'), `${name} must have 0 live <script> after re-parse`).toBeNull();
      expect(reparsed.querySelector('img'), `${name} must have 0 live <img> after re-parse`).toBeNull();
      assertNoActiveXssDom(reparsed, { allowStaticSvg: name === 'StemLab.sanitizePrintHtml' || name === 'stem_tool_geosandbox', allowHttpsImg });
    }

    // Probe 2 & 5: XML-to-HTML CDATA breakout & SVG obfuscated CSS bypass on both SVG sanitizers
    const cdataProbe = '<svg xmlns="http://www.w3.org/2000/svg"><title><![CDATA[><img src=x onerror=alert(1)>]]></title><desc><![CDATA[><script>alert(2)</script>]]></desc><rect width="10" height="10" style="background:\\75rl(https://evil.example/a);color:u/**/rl(https://evil.example/b);background-image:image-set(\'https://evil.example/c\' 1x)"/></svg>';
    for (const [name, svgFn] of [['StemLab.sanitizeSvgGraph', (s) => helpers.sanitizeSvgGraph(s)], ['geosandbox.sanitizeSvgGraph', gsSvgSan]]) {
      const cleanedSvg = svgFn(cdataProbe);
      expect(cleanedSvg, `${name} must not emit CDATA`).not.toContain('<![CDATA[');
      expect(cleanedSvg, `${name} must neutralize evil.example`).not.toMatch(/evil\.example/i);
      const reparsedSvg = new DOMParser().parseFromString('<!doctype html><body>' + cleanedSvg + '</body>', 'text/html');
      assertNoActiveXssDom(reparsedSvg, { allowStaticSvg: true, expectCsp: false });
      expect(reparsedSvg.querySelector('img'), `${name} must not produce live <img> from CDATA`).toBeNull();
      expect(reparsedSvg.querySelector('script'), `${name} must not produce live <script> from CDATA`).toBeNull();
      expect(reparsedSvg.querySelector('svg rect')).toBeTruthy();
    }
  });
});
