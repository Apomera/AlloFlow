import { afterAll, describe, expect, it } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const shims = require(path.join(ROOT, 'desktop/mcp/offline_export_shims.cjs'));
const NodeExporters = require(path.join(ROOT, 'desktop/mcp/remediation_node_exporters.cjs'));
const appReadiness = require(path.join(ROOT, 'dev-tools/app_readiness_validation.cjs'));
const remediationVal = require(path.join(ROOT, 'dev-tools/remediation_validation.cjs'));

const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-postdeploy-arch-'));
afterAll(() => {
  NodeExporters.resetNodeExporterCache();
  fs.rmSync(scratch, { recursive: true, force: true });
});

describe('Post-deploy remediation architecture upgrades', () => {
  it('builds a React-free document_exporters_module.js (<400 KB) mirrored across root and public', () => {
    const rootMod = path.join(ROOT, 'document_exporters_module.js');
    const pubMod = path.join(ROOT, 'desktop/web-app/public/document_exporters_module.js');
    const viewMod = path.join(ROOT, 'view_pdf_audit_module.js');

    expect(fs.existsSync(rootMod)).toBe(true);
    expect(fs.existsSync(pubMod)).toBe(true);
    const code = fs.readFileSync(rootMod, 'utf8');
    expect(fs.readFileSync(pubMod, 'utf8')).toBe(code);

    const viewBytes = fs.statSync(viewMod).size;
    expect(code.length).toBeLessThan(400 * 1024);
    expect(viewBytes / code.length).toBeGreaterThan(5);

    // Executes cleanly with ZERO window.React / window.ReactDOM present.
    const win = { AlloModules: {}, console: { log() {}, warn() {}, error() {} } };
    const ctx = vm.createContext({ window: win, self: win, console: win.console });
    vm.runInContext(code, ctx, { filename: 'document_exporters_module.js' });

    expect(win.React).toBeUndefined();
    expect(win.AlloModules.DocumentExportersModule).toBe(true);
    expect(typeof win.AlloModules.AccessibleOfficeExport.build).toBe('function');
    expect(typeof win.AlloModules.AltFormatExports.epub).toBe('function');
    expect(typeof win.AlloModules.AltFormatExports.daisy).toBe('function');
    expect(typeof win.AlloModules.AltFormatExports.braille).toBe('function');
    expect(typeof win.AlloModules.DocumentNarrationExports.naturalText).toBe('function');
    expect(typeof win.AlloModules.DocumentNarrationExports.nav).toBe('function');
  });

  it('resolveExportModule prefers React-free document_exporters_module.js and falls back cleanly to view_pdf_audit_module.js', () => {
    const preferred = shims.resolveExportModule(ROOT);
    expect(preferred.fileName).toBe('document_exporters_module.js');
    expect(preferred.needsReactStub).toBe(false);

    const legacyDir = path.join(scratch, 'legacy-assets');
    fs.mkdirSync(legacyDir, { recursive: true });
    fs.writeFileSync(path.join(legacyDir, 'view_pdf_audit_module.js'), '// stub');
    const fallback = shims.resolveExportModule(legacyDir);
    expect(fallback.fileName).toBe('view_pdf_audit_module.js');
    expect(fallback.needsReactStub).toBe(true);

    const emptyDir = path.join(scratch, 'empty-assets');
    fs.mkdirSync(emptyDir, { recursive: true });
    const missing = shims.resolveExportModule(emptyDir);
    expect(missing.missing).toBe(true);
  });

  it('runs Node fast-path EPUB and DOCX exports through the React-free exporter bundle', async () => {
    const html = '<!doctype html><html lang="en"><head><title>Sample</title></head><body><main><h1>Sample</h1><p>Accessible text.</p></main></body></html>';
    const epub = await NodeExporters.exportAltFormatNode({ html, title: 'Sample', format: 'epub', freshContext: true });
    expect(epub.supported).toBe(true);
    expect(epub.executionEngine).toBe('node-fast');
    expect(epub.bytes).toBeGreaterThan(200);

    const docx = await NodeExporters.exportAccessibleOfficeNode({ html, title: 'Sample', format: 'docx' });
    expect(docx.supported).toBe(true);
    expect(docx.executionEngine).toBe('node-fast');
    expect(docx.b64.length).toBeGreaterThan(200);

    const nar = NodeExporters.buildNarrationTextNode({ html, mode: 'accessible' });
    expect(nar.supported).toBe(true);
    expect(nar.executionEngine).toBe('node-fast');
    expect(nar.exportModule).toBe('document_exporters_module.js');
    expect(nar.reactFree).toBe(true);
    expect(nar.text).toContain('Accessible text.');
  });

  it('separates app-readiness suites from remediation_validation.json while keeping both blocking in CI', () => {
    expect(() => remediationVal.validateManifest()).not.toThrow();
    const appUnits = appReadiness.validateAppReadinessManifest();
    const remUnits = remediationVal.manifest.unit;

    expect(appUnits.length).toBe(15);
    const overlap = appUnits.filter(u => remUnits.includes(u));
    expect(overlap).toEqual([]);

    const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
    expect(pkg.scripts['verify:app-readiness']).toBe('node dev-tools/app_readiness_validation.cjs');

    const workflow = fs.readFileSync(path.join(ROOT, '.github/workflows/verify.yml'), 'utf8');
    const job = workflow.match(/^  remediation-preservation:\r?\n([\s\S]*?)(?=^  [a-z][\w-]*:|$(?![\s\S]))/m)?.[1];
    expect(job).toBeTruthy();
    expect(job).toContain('run: npm run verify:remediation');
    expect(job).toContain('run: npm run verify:app-readiness');
    expect(job).not.toMatch(/continue-on-error:\s*true/);
  });

  it('wires structured _recordPipelineNonFatal telemetry across createTaggedPdf structural catches', () => {
    const src = fs.readFileSync(path.join(ROOT, 'remediation_modules/pipeline/04_reports_and_inplace_tagging.js'), 'utf8');
    for (const tag of [
      'stage2_mcid_wrap',
      'stage2_page_struct_elem',
      'stage4b_per_leaf_unify',
      'stage3_fields_in_cells',
      'stage3_acroform_tagging',
      'stage3b_link_tagging',
      'stage7_font_repair',
      'document_wrapper',
      'stage5b_idtree',
    ]) {
      expect(src).toContain(`_recordPipelineNonFatal('createTaggedPdf', '${tag}')`);
    }

    const extSrc = fs.readFileSync(path.join(ROOT, 'remediation_modules/pipeline/02_office_and_pdf_extractors.js'), 'utf8');
    for (const [scope, tag] of [
      ['extractPdfTextDeterministic', 'page_text_extract'],
      ['extractPdfStructTree', 'struct_tree_extract'],
      ['extractPdfTextDeterministic', 'stage4_release_prose'],
      ['ocrExtract', 'ocr_lang_detect'],
      ['ocrExtract', 'mixed_page_ocr_page'],
      ['ocrExtract', 'mixed_page_ocr_setup'],
      ['extractDocxTextDeterministic', 'docx_mammoth_html_fallback'],
      ['extractDocxTextDeterministic', 'docx_mammoth_fallback'],
    ]) {
      expect(extSrc).toContain(`_recordPipelineNonFatal('${scope}', '${tag}')`);
    }
  });

  it('uses _withSharedAuditFrame across baseline, pre-loop, deterministic pass, review triage, final audit, recovery, and Workbench', () => {
    const auditSrc = fs.readFileSync(path.join(ROOT, 'remediation_modules/pipeline/02b_core_audit_and_batch.js'), 'utf8');
    const fixSrc = fs.readFileSync(path.join(ROOT, 'remediation_modules/pipeline/03b_core_fix_loop.js'), 'utf8');
    const wbSrc = fs.readFileSync(path.join(ROOT, 'remediation_modules/pipeline/04_reports_and_inplace_tagging.js'), 'utf8');

    expect(auditSrc).toContain('await _withSharedAuditFrame(minimalHtml,');
    expect((fixSrc.match(/await _withSharedAuditFrame\(/g) || []).length).toBeGreaterThanOrEqual(5);
    expect(wbSrc).toContain('await _withSharedAuditFrame(html,');

    const benchSrc = fs.readFileSync(path.join(ROOT, 'dev-tools/remediation_golden_benchmark.cjs'), 'utf8');
    expect(benchSrc).toContain('document_exporters_module.js');
    expect(benchSrc).not.toContain('win.React =');
  });

  it('runs MCP narration preflight in pure Node without launching Chromium', async () => {
    const Narration = require(path.join(ROOT, 'desktop/mcp/remediation_narration.cjs'));
    const htmlFile = path.join(scratch, 'narration-fast.html');
    fs.writeFileSync(htmlFile, '<!doctype html><html lang="en"><head><title>Fast</title></head><body><main><h1>Hello</h1><section lang="es"><p>Hola mundo.</p></section></main></body></html>');
    let chromiumResolved = 0;
    const result = await Narration.preflight({
      filePaths: [htmlFile],
      assetsRoot: ROOT,
      resolveChromium: () => { chromiumResolved++; throw new Error('Should not launch Chromium on Node fast path'); },
      mode: 'accessible',
    });
    expect(chromiumResolved).toBe(0);
    expect(result.executionEngine).toBe('node-fast');
    expect(result.ready).toBe(1);
    expect(result.blocked).toBe(0);
    expect(result.files[0].languages).toEqual(['en', 'es']);
    expect(result.files[0].sections).toBe(2);
  });

  it('short-circuits DOMParser in fixListViolations, fixFormLabels, fixComplexTables, and fixDuplicateIds when nothing matches, while repairing real defects', () => {
    const src = fs.readFileSync(path.join(ROOT, 'doc_pipeline_source.jsx'), 'utf8').replace(/\r\n/g, '\n');
    const sliceFn = (name) => {
      const start = src.indexOf('  const ' + name + ' = ');
      const end = src.indexOf('\n  };', start);
      if (start < 0 || end < 0) throw new Error('Missing fixer: ' + name);
      return src.slice(start, end + '\n  };'.length);
    };
    let parses = 0;
    const OrigDOMParser = DOMParser;
    class CountingDOMParser extends OrigDOMParser {
      parseFromString(str, type) {
        parses++;
        return super.parseFromString(str, type);
      }
    }
    const _serializeDomEdit = (_orig, doc) => '<!doctype html>' + doc.documentElement.outerHTML;
    const fixers = new Function('DOMParser', '_serializeDomEdit', 'warnLog', `
      ${sliceFn('fixListViolations')}
      ${sliceFn('fixFormLabels')}
      ${sliceFn('fixComplexTables')}
      ${sliceFn('fixDuplicateIds')}
      return { fixListViolations, fixFormLabels, fixComplexTables, fixDuplicateIds };
    `)(CountingDOMParser, _serializeDomEdit, () => {});

    const cleanHtml = '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Clean</title></head><body><main id="main-content"><h1 id="sec-1">Title</h1><p id="sec-2">Simple prose paragraph.</p><table><caption>Simple</caption><thead><tr><th scope="col">A</th></tr></thead><tbody><tr><td>1</td></tr></tbody></table></main></body></html>';
    parses = 0;
    expect(fixers.fixListViolations(cleanHtml).fixCount).toBe(0);
    expect(fixers.fixFormLabels(cleanHtml).fixCount).toBe(0);
    expect(fixers.fixComplexTables(cleanHtml).fixCount).toBe(0);
    expect(fixers.fixDuplicateIds(cleanHtml).fixCount).toBe(0);
    expect(parses).toBe(0);

    // Real defects still invoke DOMParser and get repaired deterministically.
    parses = 0;
    const dupOut = fixers.fixDuplicateIds('<html><body><p id="a">1</p><p id="a">2</p></body></html>');
    expect(dupOut.fixCount).toBe(1);
    expect(dupOut.html).toContain('id="a-2"');
    const formOut = fixers.fixFormLabels('<html><body><input type="text" name="student_name"></body></html>');
    expect(formOut.fixCount).toBe(1);
    expect(formOut.html).toContain('<label for="docpipe-field-1"');
    const tblOut = fixers.fixComplexTables('<html><body><table><tr><th colspan="2">Span</th></tr><tr><td>A</td><td>B</td></tr></table></body></html>');
    expect(tblOut.fixCount).toBeGreaterThan(0);
    expect(parses).toBe(3);
  });

  it('fixContrastViolations treats translucent rgba() tints as non-opaque, handles 4-digit opaque #rgba, and skips DOMParser when no inline color: exists', () => {
    const src = fs.readFileSync(path.join(ROOT, 'doc_pipeline_source.jsx'), 'utf8').replace(/\r\n/g, '\n');
    const start = src.indexOf('  const fixContrastViolations = (htmlContent) => {');
    const end = src.indexOf('\n  };\n\n  // ── WCAG Style Sanitizer', start);
    expect(start).toBeGreaterThan(0);
    expect(end).toBeGreaterThan(start);
    let parses = 0;
    const OrigDOMParser = DOMParser;
    class CountingDOMParser extends OrigDOMParser {
      parseFromString(str, type) {
        parses++;
        return super.parseFromString(str, type);
      }
    }
    const fixContrast = new Function('DOMParser', 'warnLog', src.slice(start, end + '\n  };'.length) + '\nreturn fixContrastViolations;')(CountingDOMParser, () => {});

    // No inline color: → 0 DOMParser calls.
    parses = 0;
    fixContrast('<!doctype html><html><body><h1>Plain heading</h1><p>No inline color styles.</p></body></html>');
    expect(parses).toBe(0);

    // Translucent 8% red callout tint: dark red text (#991b1b) must NOT be turned near-white!
    const tintHtml = '<!doctype html><html><body><div style="background-color: rgba(220, 38, 38, 0.08); color: #991b1b;">Important note</div></body></html>';
    const tintRes = fixContrast(tintHtml);
    expect(tintRes.html).toContain('#991b1b');
    expect(tintRes.html).not.toMatch(/color:\s*#(?:f[0-9a-f]{5}|e[0-9a-f]{5}|fff)/i);

    // 4-digit opaque #rgba (#f00f) parses cleanly without NaN.
    const hex4Html = '<!doctype html><html><body><span style="color: #999f; background: #ffff;">Text</span></body></html>';
    const hex4Res = fixContrast(hex4Html);
    expect(hex4Res.html).not.toContain('NaN');
  });

  it('assembles cached read-along HTML + EPUB3 in pure Node without launching Chromium', async () => {
    const Narration = require(path.join(ROOT, 'desktop/mcp/remediation_narration.cjs'));
    const html = '<!doctype html><html lang="en"><head><title>Cached Book</title></head><body><main><h1 id="top">Chapter 1</h1><p id="p1">Short accessible paragraph.</p></main></body></html>';
    const planned = NodeExporters.planDocumentNode({ html, mode: 'accessible', language: 'en', assetsRoot: ROOT });
    expect(planned.supported).toBe(true);
    const readAlong = NodeExporters.assembleReadAlongHtmlNode({
      html: planned.plan.html,
      audio: 'book-accessible-audio.mp3',
      mode: 'accessible',
      assetsRoot: ROOT,
    });
    expect(readAlong.supported).toBe(true);
    expect(readAlong.html).toContain('Content-Security-Policy');
    expect(readAlong.html).toContain('<audio');

    const epubFiles = NodeExporters.assembleReadAlongEpubFilesNode({
      plan: planned.plan,
      durations: planned.plan.segments.map(() => 1.25),
      assetsRoot: ROOT,
    });
    expect(epubFiles.supported).toBe(true);
    expect(epubFiles.files['OEBPS/content.smil']).toContain('seg1.mp3');
    expect(epubFiles.files['OEBPS/content.opf']).toContain('media:duration');
    expect(epubFiles.files['OEBPS/nav.xhtml']).toContain('Chapter 1');

    // End-to-end cache-hit narrate() with epub:false skips Chromium completely.
    const stateDir = path.join(scratch, 'nar-cache-state');
    const outDir = path.join(scratch, 'nar-cache-out');
    fs.mkdirSync(stateDir, { recursive: true });
    fs.mkdirSync(outDir, { recursive: true });
    const srcFile = path.join(scratch, 'cached-book.html');
    fs.writeFileSync(srcFile, html);

    // Pre-populate verified clip cache for every planned segment.
    const runtimeHash = Narration.narrationRuntimeHash(ROOT);
    const Planner = require(path.join(ROOT, 'desktop/mcp/remediation_narration_plan.cjs'));
    const catalog = Planner.voiceCatalog(ROOT);
    const voices = Planner.kokoroVoiceIds(ROOT);
    const routing = Planner.routePlan(planned.plan, { mode: 'accessible' }, catalog, voices);
    // Build a valid 24kHz mono 16-bit PCM WAV (0.1s) + dummy MP3 (>32 bytes)
    const samples = 2400;
    const wavBuf = Buffer.alloc(44 + samples * 2);
    wavBuf.write('RIFF', 0); wavBuf.writeUInt32LE(36 + samples * 2, 4); wavBuf.write('WAVEfmt ', 8);
    wavBuf.writeUInt32LE(16, 16); wavBuf.writeUInt16LE(1, 20); wavBuf.writeUInt16LE(1, 22);
    wavBuf.writeUInt32LE(24000, 24); wavBuf.writeUInt32LE(48000, 28); wavBuf.writeUInt16LE(2, 32);
    wavBuf.writeUInt16LE(16, 34); wavBuf.write('data', 36); wavBuf.writeUInt32LE(samples * 2, 40);
    // Valid 1-frame MPEG-1 Layer III 128kbps 44.1kHz MP3 (417 bytes) so readClipCache frame validation accepts it.
    const mp3Buf = Buffer.alloc(417, 0);
    mp3Buf[0] = 0xff; mp3Buf[1] = 0xfb; mp3Buf[2] = 0x90; mp3Buf[3] = 0x00;
    const sha = b => require('node:crypto').createHash('sha256').update(b).digest('hex');
    for (let i = 0; i < planned.plan.segments.length; i++) {
      const stem = Narration.clipCachePath(stateDir, runtimeHash, 'accessible', planned.plan.segments[i], routing.routes[i]);
      fs.mkdirSync(path.dirname(stem), { recursive: true });
      fs.writeFileSync(stem + '.wav', wavBuf);
      fs.writeFileSync(stem + '.mp3', mp3Buf);
      fs.writeFileSync(stem + '.json', JSON.stringify({ wav: sha(wavBuf), mp3: sha(mp3Buf) }));
    }

    let chromiumCalled = 0;
    const res = await Narration.narrate({
      filePath: srcFile,
      assetsRoot: ROOT,
      stateDir,
      outputDir: outDir,
      mode: 'accessible',
      epub: false,
      claimPath: (name) => path.join(outDir, name),
      resolveChromium: () => { chromiumCalled++; throw new Error('Should not launch Chromium when all clips hit cache'); },
    });
    expect(chromiumCalled).toBe(0);
    expect(res.executionEngine).toBe('node-fast');
    expect(res.status).toBe('completed');
    expect(res.reusedSections).toBe(planned.plan.segments.length);
    expect(res.generatedSections).toBe(0);
    expect(fs.existsSync(res.files.audioWav)).toBe(true);
    expect(fs.existsSync(res.files.audioMp3)).toBe(true);
    expect(fs.existsSync(res.files.narratedHtml)).toBe(true);
  });

  it('fixDecorativeImages preserves accessibly-labeled SVGs/IMGs while hiding decorative icons', () => {
    const src = fs.readFileSync(path.join(ROOT, 'doc_pipeline_source.jsx'), 'utf8');
    const s = src.indexOf('const fixDecorativeImages = (htmlContent) => {');
    const e = src.indexOf('const fixTableCaptionsFromHeadings =', s);
    expect(s).toBeGreaterThan(-1);
    expect(e).toBeGreaterThan(s);
    const fixDecorativeImages = new Function('warnLog', src.slice(s, e) + '\nreturn fixDecorativeImages;')(() => {});

    const labeledSvgRole = '<svg width="20" height="20" class="icon" role="img" aria-label="Warning: Allergen"><path d="M0 0h20v20"/></svg>';
    expect(fixDecorativeImages(labeledSvgRole).fixCount).toBe(0);
    expect(fixDecorativeImages(labeledSvgRole).html).toContain('role="img"');

    const labeledSvgTitle = '<svg width="16" height="16"><title>Completed</title><circle cx="8" cy="8" r="6"/></svg>';
    expect(fixDecorativeImages(labeledSvgTitle).fixCount).toBe(0);
    expect(fixDecorativeImages(labeledSvgTitle).html).not.toContain('aria-hidden="true"');

    const labeledImgAria = '<img src="dot.png" width="12" height="12" aria-label="Required field">';
    expect(fixDecorativeImages(labeledImgAria).fixCount).toBe(0);

    const unlabeledDecorSvg = '<svg width="16" height="16" class="chevron"><path d="M2 2l6 6"/></svg>';
    const r = fixDecorativeImages(unlabeledDecorSvg);
    expect(r.fixCount).toBe(1);
    expect(r.html).toContain('role="presentation" aria-hidden="true"');
  });

  it('fixLangSpans ignores rawtext ancestors with nested tags and fast-paths pure Latin HTML', () => {
    const src = fs.readFileSync(path.join(ROOT, 'doc_pipeline_source.jsx'), 'utf8');
    const hStart = src.indexOf('const _alloScriptsForLang =');
    const hEnd = src.indexOf('// --- END SCRIPT/LANG HELPERS ---', hStart);
    const s = src.indexOf('const fixLangSpans = (htmlContent) => {');
    const e = src.indexOf('const fixAxeContrastViolationsTargeted =', s);
    expect(s).toBeGreaterThan(-1);
    expect(e).toBeGreaterThan(s);
    const helpers = hStart > -1 && hEnd > hStart ? src.slice(hStart, hEnd) : '';
    const fixLangSpans = new Function('warnLog', '_alloScriptsForLang', '_alloLangForScriptRun', src.slice(s, e) + '\nreturn fixLangSpans;')(
      () => {},
      (l) => (/^en/i.test(String(l || '')) ? ['Latn'] : []),
      (sc, run) => ({ Cyrl: 'ru', Arab: 'ar' }[sc] || 'ar')
    );

    const latin = '<html lang="en"><body><h1>Syllabus — Fall 2026</h1><p>Plain “English” text with em-dash.</p></body></html>';
    expect(fixLangSpans(latin)).toEqual({ html: latin, fixCount: 0 });

    const nestedRaw = '<html lang="en"><head><style>/* <b> */ .x::before { content: "مرحبا بالعالم"; }</style><script>const t = "<b>مرحبا بالعالم</b>";</script></head><body><textarea><i>مرحبا بالعالم</i></textarea><p>Welcome مرحبا بالعالم</p></body></html>';
    const r = fixLangSpans(nestedRaw);
    expect(r.fixCount).toBe(1);
    expect(r.html).toContain('.x::before { content: "مرحبا بالعالم"; }');
    expect(r.html).toContain('<textarea><i>مرحبا بالعالم</i></textarea>');
    expect(r.html).toContain('<p>Welcome <span lang="ar" dir="rtl">مرحبا بالعالم</span></p>');
  });

  it('fixButtonLinkLabels salvages aria-hidden SVG titles, fixFigureSemantics preserves media captions, and fixHeadingHierarchy skips inert blocks', () => {
    const src = fs.readFileSync(path.join(ROOT, 'doc_pipeline_source.jsx'), 'utf8');
    const sBtn = src.indexOf('const fixButtonLinkLabels = (htmlContent) => {');
    const sFig = src.indexOf('const fixFigureSemantics = (htmlContent) => {', sBtn);
    const sHead = src.indexOf('const fixHeadingHierarchy = (htmlContent) => {', sFig);
    const sDup = src.indexOf('const fixDuplicateIds = (htmlContent', sHead);
    const fixButtonLinkLabels = new Function('warnLog', src.slice(sBtn, sFig) + '\nreturn fixButtonLinkLabels;')(() => {});
    const fixFigureSemantics = new Function('warnLog', src.slice(sFig, sHead) + '\nreturn fixFigureSemantics;')(() => {});
    const fixHeadingHierarchy = new Function('warnLog', src.slice(sHead, sDup) + '\nreturn fixHeadingHierarchy;')(() => {});

    // aria-hidden SVG inside button is invisible to SR -> promote its <title> to button aria-label
    const hiddenSvgBtn = '<button><svg aria-hidden="true" width="16" height="16"><title>Close dialog</title><path d="M0 0L10 10"/></svg></button>';
    const rBtn = fixButtonLinkLabels(hiddenSvgBtn);
    expect(rBtn.fixCount).toBe(1);
    expect(rBtn.html).toContain('<button aria-label="Close dialog">');

    // Exposed SVG with title already labels the button
    const exposedSvgBtn = '<button><svg role="img" width="16" height="16"><title>Save file</title><path d="M0 0"/></svg></button>';
    expect(fixButtonLinkLabels(exposedSvgBtn).fixCount).toBe(0);

    // Media / MathML figcaption must NOT be deleted as "empty"
    const mediaCaption = '<figure><img src="c.png" alt="Chart"><figcaption><img src="key.png" alt="Legend: Red = Pass"></figcaption></figure>';
    expect(fixFigureSemantics(mediaCaption).fixCount).toBe(0);
    const mathCaption = '<figure><img src="g.png" alt="Curve"><figcaption><math><mi>y</mi><mo>=</mo><msup><mi>x</mi><mn>2</mn></msup></math></figcaption></figure>';
    expect(fixFigureSemantics(mathCaption).fixCount).toBe(0);

    // Headings inside comments, <script>, <style>, <template> must be ignored
    const inertHeadings = '<h1>Doc</h1><!-- <h5>Draft</h5> --><script>const x = "<h6>dbg</h6>";</script><template><h5>Card</h5></template><h2>Section</h2>';
    const rHead = fixHeadingHierarchy(inertHeadings);
    expect(rHead.fixCount).toBe(0);
    expect(rHead.html).toBe(inertHeadings);
  });

  it('prevents inline SVG <title> from hijacking PDF/DOCX/meta titles and preserves accessible link names in PDF core', () => {
    const pdfCore = require(path.join(ROOT, 'desktop/mcp/remediation_pdf_core.cjs'));
    const svgFirstHtml = '<!doctype html><html><head><title>   </title></head><body><svg width="20" height="20"><title>Warning icon</title></svg><h1>Real Annual Report</h1></body></html>';
    // extractHtmlTitle ignores whitespace-only <head><title> and never falls back to <svg><title>
    expect(pdfCore.extractHtmlTitle(svgFirstHtml)).toBe('');
    expect(pdfCore.extractHtmlTitle('<!-- <title>Old</title> --><html><head><title>Actual Title</title></head><body><svg><title>Icon</title></svg></body></html>')).toBe('Actual Title');

    // _htmlToDocxSpec and _deriveDocMeta must resolve H1 instead of <svg><title>
    const expSrc = fs.readFileSync(path.join(ROOT, 'document_exporters_module.js'), 'utf8');
    const host = { AlloModules: {} };
    new Function('window', expSrc)(host);
    expect(host.AlloModules.AccessibleOfficeExport.htmlToDocxSpec(svgFirstHtml).title).toBe('Real Annual Report');
    const viewSrc = fs.readFileSync(path.join(ROOT, 'view_pdf_audit_source.jsx'), 'utf8');
    expect(viewSrc).toContain("querySelector('head > title')");

    // extractAnchorTexts captures aria-label, child <img alt>, and <svg aria-label>/<title> for icon links
    const linksHtml = [
      '<a href="https://example.edu/syllabus.pdf" aria-label="Download Fall Syllabus"><svg><path d="M0 0"/></svg></a>',
      '<a href="https://example.edu/cal"><img src="c.png" alt="Academic Calendar"></a>',
      '<a href="https://example.edu/help"><svg><title>Help Center</title></svg></a>',
      '<a href="https://example.edu/plain"><style>.x{color:red}</style>Plain Link</a>',
    ].join('');
    const map = pdfCore.extractAnchorTexts(linksHtml);
    expect(map.get('https://example.edu/syllabus.pdf')).toBe('Download Fall Syllabus');
    expect(map.get('https://example.edu/cal')).toBe('Academic Calendar');
    expect(map.get('https://example.edu/help')).toBe('Help Center');
    expect(map.get('https://example.edu/plain')).toBe('Plain Link');
  });

  it('fixListViolations stays silent on clean lists, fixFormLabels avoids DOMParser on labeled/excluded forms & nested labels in regex fallback, and fixComplexTables avoids ID collisions', () => {
    const src = fs.readFileSync(path.join(ROOT, 'doc_pipeline_source.jsx'), 'utf8');
    const sList = src.indexOf('const fixListViolations = (htmlContent) => {');
    const sForm = src.indexOf('const fixFormLabels = (htmlContent) => {', sList);
    const sDecor = src.indexOf('const fixDecorativeImages = (htmlContent) => {', sForm);
    const sTbl = src.indexOf('const fixComplexTables = (htmlContent) => {', sDecor);
    const tableEnd = src.indexOf('\n  };', sTbl);
    expect(sTbl).toBeGreaterThan(0);
    expect(tableEnd).toBeGreaterThan(sTbl);

    const listLogs = [];
    const fixListViolations = new Function('warnLog', '_serializeDomEdit', src.slice(sList, sForm) + '\nreturn fixListViolations;')(
      (m) => listLogs.push(m),
      (_orig, doc) => doc.documentElement.outerHTML
    );
    const cleanList = '<ul><li>One</li><li>Two</li></ul>';
    expect(fixListViolations(cleanList).fixCount).toBe(0);
    expect(listLogs.length).toBe(0);

    // fixFormLabels: 0 DOMParser calls when every control is hidden/submit or aria-labeled
    let parseCalls = 0;
    const CountingParser = class { parseFromString() { parseCalls++; throw new Error('should not parse'); } };
    const fixFormLabelsDom = new Function('warnLog', 'DOMParser', '_serializeDomEdit', src.slice(sForm, sDecor) + '\nreturn fixFormLabels;')(
      () => {},
      CountingParser,
      (_orig, doc) => doc.documentElement.outerHTML
    );
    const alreadyLabeled = '<form><input type="hidden" name="csrf" value="1"><input type="text" aria-label="Student name"><input type="submit" value="Go"></form>';
    expect(fixFormLabelsDom(alreadyLabeled)).toEqual({ html: alreadyLabeled, fixCount: 0 });
    expect(parseCalls).toBe(0);

    // fixFormLabels regex fallback: must not nest <label> inside an existing enclosing <label>
    const fixFormLabelsRegex = new Function('warnLog', 'DOMParser', src.slice(sForm, sDecor) + '\nreturn fixFormLabels;')(
      () => {},
      undefined
    );
    const wrapped = '<form><label>Full name <input type="text" name="fullname"></label><input type="email" name="email"></form>';
    const rForm = fixFormLabelsRegex(wrapped);
    expect(rForm.fixCount).toBe(1);
    expect(rForm.html).toContain('<label>Full name <input type="text" name="fullname"></label>');
    expect(rForm.html).toContain('<label for="docpipe-field-1" class="sr-only">Email</label>');

    // fixComplexTables: must avoid colliding with an existing id="docpipe-th-1-1"
    const fixComplexTables = new Function('warnLog', 'DOMParser', '_serializeDomEdit', '_stampThScopeGeometryAware', src.slice(sTbl, tableEnd + '\n  };'.length) + '\nreturn fixComplexTables;')(
      () => {},
      DOMParser,
      (_orig, doc) => doc.body.innerHTML,
      () => {}
    );
    const collidingTbl = '<div id="docpipe-th-1-1">Existing anchor</div><table><caption>Scores</caption><thead><tr><th colspan="2">Totals</th></tr><tr><th>Q1</th><th>Q2</th></tr></thead><tbody><tr><td>10</td><td>20</td></tr></tbody></table>';
    const rTbl = fixComplexTables(collidingTbl);
    const matches = rTbl.html.match(/id="docpipe-th-1-1"/g) || [];
    expect(matches.length).toBe(1);
    expect(rTbl.html).toContain('id="docpipe-th-1-2"');
  });
});
