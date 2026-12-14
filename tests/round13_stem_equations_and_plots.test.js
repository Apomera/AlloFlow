import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createRequire } from 'node:module';
import vm from 'node:vm';

const require = createRequire(import.meta.url);
const PdfCore = require('../desktop/mcp/remediation_pdf_core.cjs');
const Driver = require('../desktop/mcp/remediation_headless_driver.cjs');
const Mcpb = require('../desktop/mcp/build_mcpb.cjs');

const ROOT = process.cwd();
const BUILT_PIPELINE = readFileSync(resolve(ROOT, 'doc_pipeline_module.js'), 'utf8');
const DOC_BUILDER = readFileSync(resolve(ROOT, 'doc_builder_renderer_module.js'), 'utf8');
const TEMML_SRC = readFileSync(resolve(ROOT, 'runtime_assets/document/temml-0.10.34/temml.min.js'), 'utf8');
const REPORTS_SRC = readFileSync(resolve(ROOT, 'remediation_modules/pipeline/04_reports_and_inplace_tagging.js'), 'utf8');
const HELPERS_SRC = readFileSync(resolve(ROOT, 'remediation_modules/pipeline/01_pure_helpers_and_policies.js'), 'utf8');

function createSandboxPipeline({ withTemml = true, withMockSre = false } = {}) {
  const ctx = vm.createContext({
    window,
    document,
    DOMParser,
    XMLSerializer,
    Node,
    Element,
    HTMLElement,
    TextEncoder,
    TextDecoder,
    URL,
    console,
    setTimeout,
    clearTimeout,
    Promise,
    Map,
    Set,
    Uint8Array,
  });
  ctx.self = window;
  ctx.globalThis = window;
  if (withTemml) {
    vm.runInContext(TEMML_SRC, ctx);
    if (!window.temml && ctx.temml) window.temml = ctx.temml;
  } else {
    delete window.temml;
  }
  if (withMockSre) {
    window.AlloMathSpeech = {
      isReady: () => true,
      ensureLoaded: async () => true,
      toSpeech: async (tex) => {
        if (/mc\^2/.test(tex)) return 'E equals m c squared';
        if (/\\frac\{x\^2\}\{2\}/.test(tex)) return 'the fraction with numerator x squared and denominator 2';
        return 'spoken math expression';
      },
    };
  } else {
    delete window.AlloMathSpeech;
  }
  if (!window.AlloModules || !window.AlloModules.createDocPipeline) {
    vm.runInContext(BUILT_PIPELINE, ctx);
  }
  const pipe = window.AlloModules.createDocPipeline({
    callGemini: async () => 'OK',
    callImagen: async () => null,
    callGeminiVision: async () => '{}',
    addToast: () => {},
    t: (k) => k,
    isRtlLang: () => false,
    updateExportPreview: () => {},
    getDefaultTitle: () => 'STEM Test',
    stripHtml: (s) => String(s || '').replace(/<[^>]+>/g, ''),
  });
  return { pipe, ctx };
}

describe('Round 13 Track B1 — Deterministic LaTeX -> MathML, SRE triangulation & offline bundling', () => {
  it('enriches data-allo-latex spans/divs/imgs to sanitized MathML, stays idempotent, and fails closed on broken/hostile LaTeX', async () => {
    const { pipe } = createSandboxPipeline({ withTemml: true, withMockSre: true });
    const rawHtml = '<!doctype html><html lang="en"><body><main>'
      + '<h1>Physics Notes</h1>'
      + '<p>Mass-energy: <span data-allo-latex="E = mc^2">E equals m c squared</span>.</p>'
      + '<div data-allo-latex="\\frac{x^2}{2}" data-allo-display="block">x squared over 2</div>'
      + '<div data-allo-latex="\\frac{1">broken eq</div>'
      + '<span data-allo-latex="\\href{javascript:alert(1)}{x}">safe text</span>'
      + '<img src="data:image/png;base64,AA==" data-allo-kind="equation" data-allo-latex="E = mc^2" alt="Equation: E equals m c squared">'
      + '</main></body></html>';

    const first = await pipe.enrichLatexEquationsToMathMl(rawHtml);
    expect(first.enriched).toBeGreaterThanOrEqual(3);
    expect(first.fallbackCount).toBeGreaterThanOrEqual(1);
    const doc = new DOMParser().parseFromString(first.html, 'text/html');
    const maths = doc.querySelectorAll('math[xmlns="http://www.w3.org/1998/Math/MathML"]');
    expect(maths.length).toBeGreaterThanOrEqual(3);
    // Equation <img> gets companion details.allo-math-source with <math>
    const det = doc.querySelector('details.allo-math-source');
    expect(det).not.toBeNull();
    expect(det.querySelector('math')).not.toBeNull();
    // Hostile \href{javascript:...} fails closed (no <a> or javascript: href in any <math>)
    for (const m of Array.from(maths)) {
      expect(m.outerHTML.toLowerCase()).not.toContain('javascript:');
      expect(m.outerHTML.toLowerCase()).not.toContain('<script');
    }
    // Idempotency: second run enriches 0 additional elements
    const second = await pipe.enrichLatexEquationsToMathMl(first.html);
    expect(second.enriched).toBe(0);
  });

  it('fixes the latent [object Promise] /Formula /Alt bug and upgrades _alloLatexToSpeakable', () => {
    expect(REPORTS_SRC).not.toContain('String(window.AlloMathSpeech.toSpeech(');
    expect(REPORTS_SRC).toContain('details.allo-math-source');
    const fnStart = HELPERS_SRC.indexOf('var _alloLatexToSpeakable = function');
    expect(fnStart).toBeGreaterThan(-1);
    const fnEnd = HELPERS_SRC.indexOf('\n// ', fnStart + 100);
    const fnSrc = HELPERS_SRC.slice(fnStart, fnEnd > fnStart ? fnEnd : fnStart + 5000);
    const speak = new Function(fnSrc + '\nreturn _alloLatexToSpeakable;')();
    const spoken = speak('\\left( \\hat{H} \\psi \\right) = i \\hbar \\frac{\\partial \\psi}{\\partial t}');
    expect(spoken).not.toMatch(/\bleft\b|\bright\b/);
    expect(spoken).toContain('H hat');
    expect(spoken).toContain('h bar');
  });

  it('preloads offline loopback sre_loader.js + sre-assets without blocking _dpAiUsable via __alloOfflineOnly, and bundles all SRE assets into MCPB', () => {
    const rt = Driver.loadMathSpeechRuntime();
    expect(rt.ok).toBe(true);
    expect(rt.files).toBeInstanceOf(Map);
    expect(rt.files.size).toBeGreaterThanOrEqual(20);
    expect(rt.files.has('/app/sre_loader.js')).toBe(true);
    expect(rt.files.has('/app/sre-assets/sre.js')).toBe(true);
    expect(rt.files.has('/app/sre-assets/mathmaps/en.json')).toBe(true);

    // Regression guard: never assign window.__alloOfflineOnly = true on MCP driver pages (blocks keyless AI semantic review),
    // pre-seed SREfeature.json to loopback mathmaps (prevents SRE 4.1.4 auto-bootstrap CDN hang), and call AlloMathSpeech.configure().
    const driverSrc = readFileSync(resolve(ROOT, 'desktop/mcp/remediation_headless_driver.cjs'), 'utf8');
    expect(driverSrc).not.toMatch(/^\s*window\.__alloOfflineOnly\s*=\s*true/m);
    expect(driverSrc).toContain("json: 'http://127.0.0.1/app/sre-assets/mathmaps'");
    expect(driverSrc).toContain('AlloMathSpeech.configure({ allowRemoteFallback: false })');

    const bundleFiles = Mcpb.getBundleSourceFiles({ includeRuntime: false });
    expect(bundleFiles['assets/sre_loader.js']).toBeDefined();
    expect(bundleFiles['assets/sre-assets/sre.js']).toBeDefined();
    expect(bundleFiles['assets/sre-assets/mathmaps/en.json']).toBeDefined();
  });

  it('stamps data-allo-latex on doc_builder_renderer_module.js math blocks', () => {
    expect(DOC_BUILDER).toContain('data-allo-latex=');
    expect(DOC_BUILDER).toContain('data-allo-display=');
  });

  it('extracts and instruments MathML fragments cleanly for Chromium PDF/UA-2 /Formula /AF embedding', () => {
    const html = '<!doctype html><html lang="en"><head><title>Eq</title></head><body><main><h1>Eq</h1>'
      + '<math xmlns="http://www.w3.org/1998/Math/MathML" aria-label="E equals m c squared"><mrow><mi>E</mi><mo>=</mo><mi>m</mi><msup><mi>c</mi><mn>2</mn></msup></mrow></math>'
      + '</main></body></html>';
    const inst = PdfCore.instrumentMathMlForChromiumPdf(html);
    expect(inst.fragments.length).toBe(1);
    expect(String(inst.fragments[0])).toContain('http://www.w3.org/1998/Math/MathML');
  });
});

describe('Round 13 Track B2 — Vector/font-rendered math & pure vector-figure detection', () => {
  it('flags math-dense pages & vector plots while avoiding Symbol-bullet false positives', () => {
    const { pipe } = createSandboxPipeline({ withTemml: false });
    const result = pipe.detectMathDensePages([
      { pageNum: 1, text: 'Ordinary school memo with bullets • item 1 • item 2', fonts: ['ABCDEF+Calibri', 'GHIJKL+Symbol'], pathOps: 12, imgOps: 1 },
      { pageNum: 2, text: 'Hamiltonian H(t) = ω₀ − αε²/(2ħ) (1) with ∫∑∂∇', fonts: ['ABCDEF+CMMI10', 'GHIJKL+CMSY10', 'MNOPQR+CMEX10'], pathOps: 40, imgOps: 0 },
      { pageNum: 3, text: 'Figure 1 cross section curve', fonts: ['ABCDEF+CMR10'], pathOps: 1777, imgOps: 0 },
    ]);
    expect(result.hasVectorMath).toBe(true);
    expect(result.mathDensePages).toEqual([2]);
    expect(result.mathFonts).toEqual(expect.arrayContaining(['CMMI10', 'CMSY10', 'CMEX10']));
    expect(result.vectorFigurePages).toEqual([3]);
  });

  it('detects TeX math fonts directly in raw PDF bytes via PdfCore.detectMathFontsInPdfBytes', () => {
    const fakePdf = Buffer.from('%PDF-1.7\n1 0 obj<< /BaseFont /ABCDEF+CMMI10 >>endobj\n2 0 obj<< /BaseFont /GHIJKL+STIXTwoMath-Regular >>endobj\n%%EOF\n', 'latin1');
    const res = PdfCore.detectMathFontsInPdfBytes(fakePdf);
    expect(res.hasDedicatedMathFonts).toBe(true);
    expect(res.dedicatedMathFonts).toEqual(expect.arrayContaining(['CMMI10', 'STIXTwoMath-Regular']));

    const bulletOnly = Buffer.from('%PDF-1.7\n1 0 obj<< /BaseFont /ABCDEF+Arial >>endobj\n2 0 obj<< /BaseFont /GHIJKL+Symbol >>endobj\n%%EOF\n', 'latin1');
    const res2 = PdfCore.detectMathFontsInPdfBytes(bulletOnly);
    expect(res2.hasDedicatedMathFonts).toBe(false);
    expect(res2.symbolFonts).toContain('Symbol');
  });

  it('detects real TeX math fonts on downloaded arXiv physics fixtures when present', () => {
    const fixtures = [
      'C:/Users/cabba/.gemini/antigravity/brain/1e666433-6128-4724-9ae4-3e3835b1cef4/scratch/pps-comms-pilot-round12/round13-stress-sources/arxiv-2504.09531-rydberg-interferometry.pdf',
      'C:/Users/cabba/.gemini/antigravity/brain/1e666433-6128-4724-9ae4-3e3835b1cef4/scratch/pps-comms-pilot-round12/round13-stress-sources/arxiv-2601.16587-babar-cross-section.pdf',
    ];
    for (const f of fixtures) {
      if (!existsSync(f)) continue;
      const bytes = readFileSync(f);
      const res = PdfCore.detectMathFontsInPdfBytes(bytes);
      expect(res.hasDedicatedMathFonts).toBe(true);
      expect(res.dedicatedMathFonts.length).toBeGreaterThanOrEqual(2);
    }
  });
});

describe('Round 13 Track B3 — Multi-series scientific plots, error-bar guard & CSV/TSV sidecars', () => {
  it('parses RFC-4180 CSV/TSV and builds grouped multi-series HTML tables with valid id/headers and author-csv badge', () => {
    const { pipe } = createSandboxPipeline({ withTemml: false });
    const csv = 'Energy (GeV),BABAR Value (nb),BABAR ± Error (nb),Ratio,Ratio ± Error\n0.775,1250,15,1.00,0.01\n0.780,"1,180",14,0.99,0.01\n';
    const built = pipe.buildSourceDataChartTable(csv, {
      caption: 'Cross section vs energy',
      columnGroups: [
        { label: 'Energy', span: 1, axis: 'x' },
        { label: 'BABAR 2026', span: 2, axis: 'y1' },
        { label: 'Data / MC Ratio', span: 2, axis: 'y2' },
      ],
      xAxis: { label: 'Energy', unit: 'GeV', scale: 'linear' },
      yAxis: { label: 'Cross section', unit: 'nb', scale: 'log10' },
      y2Axis: { label: 'Data / MC Ratio', unit: 'unitless', scale: 'linear' },
      hasErrorBars: true,
      errorBarMeaning: 'statistical + systematic uncertainty',
    });
    expect(built.ok).toBe(true);
    expect(built.rows).toBe(2);
    expect(built.columns).toBe(5);
    expect(built.html).toContain('data-allo-provenance="author-csv"');
    expect(built.html).toContain('Source-data table');
    expect(built.html).toContain('<colgroup');
    expect(built.html).toContain('log10');

    const doc = new DOMParser().parseFromString('<!doctype html><html><body>' + built.html + '</body></html>', 'text/html');
    const tds = Array.from(doc.querySelectorAll('td[headers]'));
    expect(tds.length).toBeGreaterThan(0);
    for (const td of tds) {
      for (const ref of td.getAttribute('headers').trim().split(/\s+/)) {
        expect(doc.getElementById(ref)).not.toBeNull();
      }
    }
  });

  it('replaces AI-estimated chart tables via enrichChartCsvSidecars and removes raw CSV attribute', () => {
    const { pipe } = createSandboxPipeline({ withTemml: false });
    const html = '<!doctype html><html lang="en"><body><main>'
      + '<figure data-allo-chart-csv="X,Y1,Y2&#10;1,10,20&#10;2,15,25">'
      + '<img src="data:image/png;base64,AA==" alt="Dual-series kinetic curve">'
      + '<details data-allo-provenance="ai-estimated"><summary>Chart description (AI-generated)</summary><p>Old estimate</p></details>'
      + '</figure></main></body></html>';
    const out = pipe.enrichChartCsvSidecars(html);
    expect(out.converted).toBe(1);
    expect(out.html).toContain('data-allo-provenance="author-csv"');
    expect(out.html).not.toContain('data-allo-chart-csv=');
    // Idempotent on second call
    const out2 = pipe.enrichChartCsvSidecars(out.html);
    expect(out2.converted).toBe(0);
  });

  it('escapes hostile HTML payloads inside CSV cells safely', () => {
    const { pipe } = createSandboxPipeline({ withTemml: false });
    const built = pipe.buildSourceDataChartTable('Name,Val\n"<script>alert(1)</script>",42\n');
    expect(built.ok).toBe(true);
    expect(built.html).not.toContain('<script>');
    expect(built.html).toContain('&lt;script&gt;');
  });

  it('blocks _alloChartValuesPrinted downgrade when hasErrorBars is true in pipeline source', () => {
    expect(BUILT_PIPELINE).toContain('const _hasPixelErrorBars = !!(parsed.chartMeta && parsed.chartMeta.hasErrorBars === true);');
    expect(BUILT_PIPELINE).toContain('const _printedVals = !_hasPixelErrorBars');
  });
});
