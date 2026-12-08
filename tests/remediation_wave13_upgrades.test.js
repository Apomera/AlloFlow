import { describe, expect, it } from 'vitest';
import { spawn } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';
import JSZip from 'jszip';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();

function spawnJsonRpcServer(scriptPath, extraEnv = {}) {
  const child = spawn(process.execPath, [scriptPath], {
    cwd: ROOT,
    env: { ...process.env, ...extraEnv },
    stdio: ['pipe', 'pipe', 'pipe'],
  });
  let buf = '';
  const pending = new Map();
  const serverRequests = [];
  const serverHandlers = new Map();

  child.stdout.on('data', (chunk) => {
    buf += chunk.toString('utf8');
    let nl;
    while ((nl = buf.indexOf('\n')) >= 0) {
      const line = buf.slice(0, nl).trim();
      buf = buf.slice(nl + 1);
      if (!line) continue;
      let msg;
      try { msg = JSON.parse(line); } catch { continue; }
      if (msg.method && msg.id !== undefined) {
        serverRequests.push(msg);
        const handler = serverHandlers.get(msg.method);
        if (handler) {
          Promise.resolve(handler(msg.params, msg)).then((result) => {
            child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id: msg.id, result }) + '\n');
          }).catch((err) => {
            child.stdin.write(JSON.stringify({
              jsonrpc: '2.0',
              id: msg.id,
              error: { code: -32000, message: String(err && err.message || err) },
            }) + '\n');
          });
        }
        continue;
      }
      if (msg.id !== undefined && pending.has(msg.id)) {
        const { resolve } = pending.get(msg.id);
        pending.delete(msg.id);
        resolve(msg);
      }
    }
  });

  let nextId = 1;
  const call = (method, params) => new Promise((resolve, reject) => {
    const id = nextId++;
    const timer = setTimeout(() => {
      pending.delete(id);
      reject(new Error(`Timeout waiting for ${method}`));
    }, 15_000);
    pending.set(id, {
      resolve: (msg) => { clearTimeout(timer); resolve(msg); },
    });
    child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n');
  });
  const notify = (method, params) => {
    child.stdin.write(JSON.stringify({ jsonrpc: '2.0', method, params }) + '\n');
  };
  const close = () => new Promise((resolve) => {
    child.once('exit', () => resolve());
    try { child.stdin.end(); } catch {}
    setTimeout(() => { try { child.kill(); } catch {} resolve(); }, 3000);
  });

  return { child, call, notify, close, serverRequests, onServerRequest: (m, fn) => serverHandlers.set(m, fn) };
}

function createPipelineRuntime() {
  const dom = new JSDOM('<!DOCTYPE html><html lang="en"><head><title>Wave 13</title></head><body></body></html>', {
    url: 'http://localhost/',
    runScripts: 'outside-only',
  });
  const win = dom.window;
  const ctx = dom.getInternalVMContext();
  win.TextEncoder = TextEncoder;
  win.TextDecoder = TextDecoder;
  win.Uint8Array = Uint8Array;
  win.Buffer = Buffer;
  win.JSZip = JSZip;
  win.atob = (b64) => Buffer.from(String(b64), 'base64').toString('binary');
  win.btoa = (bin) => Buffer.from(String(bin), 'binary').toString('base64');
  win.warnLog = () => {};
  win.debugLog = () => {};
  win.console = { log: () => {}, info: () => {}, warn: () => {}, error: () => {}, debug: () => {} };
  win.React = {
    useState: (v) => [typeof v === 'function' ? v() : v, () => {}],
    useEffect: () => {},
    useRef: (v) => ({ current: v }),
    useMemo: (fn) => fn(),
    useCallback: (fn) => fn,
    useContext: () => null,
    Fragment: Symbol('Fragment'),
    createElement: () => null,
  };
  win.ReactDOM = {};

  const loadScript = (rel) => {
    const abs = path.join(ROOT, rel);
    vm.runInContext(fs.readFileSync(abs, 'utf8'), ctx, { filename: abs });
  };
  loadScript('runtime_assets/document/pako-2.1.0/pako.min.js');
  loadScript('runtime_assets/document/mammoth-1.6.0/mammoth.browser.min.js');
  loadScript('runtime_assets/document/dompurify-3.4.17/purify.min.js');
  loadScript('accessibility_evidence_module.js');
  loadScript('doc_pipeline_module.js');
  loadScript('view_pdf_audit_module.js');

  const pipeline = win.AlloModules.createDocPipeline({
    callGemini: async () => '{}',
    callGeminiVision: async () => '{}',
    callImagen: async () => null,
    addToast: () => {},
    t: (k) => k,
    isRtlLang: (lang) => /^(?:ar|he|fa|ur)/i.test(String(lang || '')),
    updateExportPreview: () => {},
    getDefaultTitle: () => 'Wave 13 Doc',
    state: {},
  });
  return { dom, win, pipeline, close: () => { try { dom.window.close(); } catch {} } };
}

describe('Wave 13 Track A — Local MCP token diet, toolset filtering, and protocol primitives', () => {
  it('reduces default remediation tools/list schema payload below 65 KB while preserving all 47 tools and advertising tools.listChanged', async () => {
    const srv = spawnJsonRpcServer(path.join(ROOT, 'desktop', 'mcp', 'alloflow-remediation-mcp-stdio.cjs'));
    try {
      const init = await srv.call('initialize', {
        protocolVersion: '2025-06-18',
        capabilities: { roots: { listChanged: true }, sampling: {}, elicitation: {} },
        clientInfo: { name: 'wave13-test', version: '1.0' },
      });
      expect(init.result.capabilities.tools.listChanged).toBe(true);

      const list = await srv.call('tools/list', {});
      const tools = list.result.tools;
      expect(tools).toHaveLength(47);
      const serializedBytes = Buffer.byteLength(JSON.stringify(tools), 'utf8');
      expect(serializedBytes).toBeLessThan(65_000);
    } finally {
      await srv.close();
    }
  });

  it('filters advertised tools cleanly when ALLOFLOW_MCP_TOOLSETS=audit is set', async () => {
    const srv = spawnJsonRpcServer(path.join(ROOT, 'desktop', 'mcp', 'alloflow-remediation-mcp-stdio.cjs'), {
      ALLOFLOW_MCP_TOOLSETS: 'audit',
    });
    try {
      await srv.call('initialize', {
        protocolVersion: '2025-06-18',
        capabilities: {},
        clientInfo: { name: 'wave13-toolset-test', version: '1.0' },
      });
      const list = await srv.call('tools/list', {});
      const names = list.result.tools.map((t) => t.name);
      expect(names.length).toBeGreaterThan(0);
      expect(names.length).toBeLessThan(20);
      expect(names).toContain('remediation_capabilities');
      expect(names).toContain('pdf_audit');
      expect(names).not.toContain('pdf_narrate');
    } finally {
      await srv.close();
    }
  });

  it('requests client roots/list after notifications/initialized and exposes activeToolsets + roots confinement in remediation_capabilities', async () => {
    const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-w13-roots-'));
    const rootUri = 'file:///' + tmpRoot.replace(/\\/g, '/').replace(/^\/+/, '');
    const srv = spawnJsonRpcServer(path.join(ROOT, 'desktop', 'mcp', 'alloflow-remediation-mcp-stdio.cjs'));
    srv.onServerRequest('roots/list', () => ({
      roots: [{ uri: rootUri, name: 'Test Workspace' }],
    }));
    try {
      await srv.call('initialize', {
        protocolVersion: '2025-06-18',
        capabilities: { roots: { listChanged: true } },
        clientInfo: { name: 'wave13-roots-test', version: '1.0' },
      });
      srv.notify('notifications/initialized', {});
      // Wait briefly for bidirectional roots/list exchange
      await new Promise((r) => setTimeout(r, 150));
      expect(srv.serverRequests.some((r) => r.method === 'roots/list')).toBe(true);

      const capsResp = await srv.call('tools/call', { name: 'remediation_capabilities', arguments: {} });
      const caps = capsResp.result.structuredContent;
      expect(caps.allowedRootsSource).toBe('mcp-roots');
      expect(Array.isArray(caps.availableToolsets)).toBe(true);
      expect(caps.clientCapabilities.roots).toBe(true);
    } finally {
      await srv.close();
      fs.rmSync(tmpRoot, { recursive: true, force: true });
    }
  });

  it('provides outputSchema on all 16 tools in alloflow-mcp-stdio.cjs', async () => {
    const srv = spawnJsonRpcServer(path.join(ROOT, 'desktop', 'mcp', 'alloflow-mcp-stdio.cjs'));
    try {
      await srv.call('initialize', {
        protocolVersion: '2025-06-18',
        capabilities: {},
        clientInfo: { name: 'wave13-app-mcp', version: '1.0' },
      });
      const list = await srv.call('tools/list', {});
      expect(list.result.tools).toHaveLength(16);
      for (const tool of list.result.tools) {
        expect(tool.outputSchema, `${tool.name} must define outputSchema`).toBeTruthy();
        expect(tool.outputSchema.type).toBe('object');
      }
    } finally {
      await srv.close();
    }
  });
});

describe('Wave 13 Track B — Unified PDF core, shims, Chromium hygiene, and EPUB fallback', () => {
  it('exports CHROMIUM_PRIVACY_ARGS and PDF/UA-2 XMP markers from canonical remediation_pdf_core.cjs', () => {
    const pdfCore = require(path.join(ROOT, 'desktop', 'mcp', 'remediation_pdf_core.cjs'));
    expect(pdfCore.CHROMIUM_PRIVACY_ARGS).toContain('--disable-sync');
    expect(pdfCore.CHROMIUM_PRIVACY_ARGS).toContain('--disable-component-update');
    expect(pdfCore.CHROMIUM_PRIVACY_ARGS).toContain('--webrtc-ip-handling-policy=disable_non_proxied_udp');

    const ua2Xmp = pdfCore.buildXmpPacket('Calculus Notes', 2).toString('utf8');
    expect(ua2Xmp).toContain('<pdfuaid:part>2</pdfuaid:part>');
    expect(ua2Xmp).toContain('<pdfuaid:rev>2024</pdfuaid:rev>');

    const ua1Xmp = pdfCore.buildXmpPacket('Calculus Notes', 1).toString('utf8');
    expect(ua1Xmp).toContain('<pdfuaid:part>1</pdfuaid:part>');
    expect(ua1Xmp).not.toContain('<pdfuaid:rev>2024</pdfuaid:rev>');
  });

  it('keeps all 3 portable render_tagged_pdf.cjs skill mirrors byte-identical and strict-scanner hardened', () => {
    const copies = [
      path.join(ROOT, 'agent_skills', 'alloflow-portable-remediation', 'scripts', 'render_tagged_pdf.cjs'),
      path.join(ROOT, 'platform_packages', 'claude-alloflow', 'skills', 'alloflow-portable-remediation', 'scripts', 'render_tagged_pdf.cjs'),
      path.join(ROOT, 'plugins', 'alloflow-pdf-remediation', 'skills', 'alloflow-portable-remediation', 'scripts', 'render_tagged_pdf.cjs'),
    ];
    const hashes = copies.map((p) => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex'));
    expect(hashes[0]).toBe(hashes[1]);
    expect(hashes[0]).toBe(hashes[2]);
    const src = fs.readFileSync(copies[0], 'utf8');
    expect(src).toContain('remediation_pdf_core.cjs');
    expect(src).toContain('pdfua-id');
    expect(src).toContain('xlink:href');
  });

  it('wires offline_export_shims.cjs into both headless driver and node exporters with valid OOXML core-properties URI and no unpkg CDN in narration', () => {
    const shims = require(path.join(ROOT, 'desktop', 'mcp', 'offline_export_shims.cjs'));
    expect(shims.OFFLINE_DOCX_SHIM).toContain('http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties');
    expect(shims.OFFLINE_DOCX_SHIM).toContain('<w:tblCaption');
    expect(shims.OFFLINE_DOCX_SHIM).toContain('<w:tblLook');

    const driverSrc = fs.readFileSync(path.join(ROOT, 'desktop', 'mcp', 'remediation_headless_driver.cjs'), 'utf8');
    const exporterSrc = fs.readFileSync(path.join(ROOT, 'desktop', 'mcp', 'remediation_node_exporters.cjs'), 'utf8');
    const narrationSrc = fs.readFileSync(path.join(ROOT, 'desktop', 'mcp', 'remediation_narration.cjs'), 'utf8');
    const epubValSrc = fs.readFileSync(path.join(ROOT, 'desktop', 'mcp', 'remediation_epub_validation.cjs'), 'utf8');

    expect(driverSrc).toContain("require('./offline_export_shims.cjs')");
    expect(driverSrc).toContain('CHROMIUM_PRIVACY_ARGS');
    expect(driverSrc).toContain('ALLOFLOW_MCP_BROWSER_IDLE_MS');
    expect(driverSrc).toContain('responseMimeType');
    expect(driverSrc).toContain('modelVersion');
    expect(exporterSrc).toContain("require('./offline_export_shims.cjs')");
    expect(narrationSrc).not.toContain('unpkg.com/react');
    expect(narrationSrc).toContain('OFFLINE_REACT_STUB');
    expect(epubValSrc).toContain('runPlaywrightAxeEpubAudit');
    expect(epubValSrc).toContain('ALLOFLOW_MCP_EPUB_AUDIT_ENGINE');
  });
});

describe('Wave 13 Track C — Pipeline extraction, verification, Stage 7 fonts, and exports', () => {
  it('vendors all 16 Stage 7 open-licensed substitute TTF fonts with valid TrueType headers and THIRD_PARTY_NOTICES.md', () => {
    const fontDir = path.join(ROOT, 'vendor', 'fonts', 'substitutes');
    expect(fs.existsSync(path.join(fontDir, 'THIRD_PARTY_NOTICES.md'))).toBe(true);
    const expectedFonts = [
      'LiberationSans-Regular.ttf',
      'LiberationSans-Bold.ttf',
      'LiberationSans-Italic.ttf',
      'LiberationSans-BoldItalic.ttf',
      'Tinos_400Regular.ttf',
      'Tinos_700Bold.ttf',
      'Tinos_400Regular_Italic.ttf',
      'Tinos_700Bold_Italic.ttf',
      'DejaVuSerif.ttf',
      'DejaVuSerif-Bold.ttf',
      'DejaVuSerif-Italic.ttf',
      'DejaVuSerif-BoldItalic.ttf',
      'DejaVuSansMono.ttf',
      'DejaVuSansMono-Bold.ttf',
      'DejaVuSansMono-Oblique.ttf',
      'DejaVuSansMono-BoldOblique.ttf',
    ];
    for (const file of expectedFonts) {
      const full = path.join(fontDir, file);
      expect(fs.existsSync(full), `Missing substitute font ${file}`).toBe(true);
      const buf = fs.readFileSync(full);
      expect(buf.length).toBeGreaterThan(20_000);
      // TrueType sfnt magic: 00 01 00 00
      expect(buf.readUInt32BE(0)).toBe(0x00010000);
    }
  });

  it('extracts PPTX tables, slide hyperlinks, and chart values deterministically', async () => {
    const rt = createPipelineRuntime();
    try {
      const zip = new JSZip();
      zip.file('ppt/slides/slide1.xml', `<?xml version="1.0" encoding="UTF-8"?>
<p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
  <p:cSld><p:spTree>
    <p:sp><p:txBody>
      <a:p><a:r><a:t>Physics Lab Results</a:t></a:r></a:p>
      <a:p><a:r><a:rPr><a:hlinkClick r:id="rId2"/></a:rPr><a:t>Lab Handbook</a:t></a:r></a:p>
    </p:txBody></p:sp>
    <p:graphicFrame><a:graphic><a:graphicData>
      <a:tbl>
        <a:tr><a:tc><a:txBody><a:p><a:r><a:t>Trial</a:t></a:r></a:p></a:txBody></a:tc><a:tc><a:txBody><a:p><a:r><a:t>Velocity</a:t></a:r></a:p></a:txBody></a:tc></a:tr>
        <a:tr><a:tc><a:txBody><a:p><a:r><a:t>1</a:t></a:r></a:p></a:txBody></a:tc><a:tc><a:txBody><a:p><a:r><a:t>9.8 m/s</a:t></a:r></a:p></a:txBody></a:tc></a:tr>
      </a:tbl>
    </a:graphicData></a:graphic></p:graphicFrame>
  </p:spTree></p:cSld>
</p:sld>`);
      zip.file('ppt/slides/_rels/slide1.xml.rels', `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink" Target="https://example.edu/handbook" TargetMode="External"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/chart" Target="../charts/chart1.xml"/>
</Relationships>`);
      zip.file('ppt/charts/chart1.xml', `<?xml version="1.0" encoding="UTF-8"?>
<c:chartSpace xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart">
  <c:chart><c:plotArea><c:barChart><c:ser>
    <c:cat><c:strRef><c:strCache><c:pt idx="0"><c:v>Fall</c:v></c:pt><c:pt idx="1"><c:v>Spring</c:v></c:pt></c:strCache></c:strRef></c:cat>
    <c:val><c:numRef><c:numCache><c:pt idx="0"><c:v>84</c:v></c:pt><c:pt idx="1"><c:v>92</c:v></c:pt></c:numCache></c:numRef></c:val>
  </c:ser></c:barChart></c:plotArea></c:chart>
</c:chartSpace>`);

      const b64 = await zip.generateAsync({ type: 'base64' });
      const res = await rt.pipeline.extractPptxTextDeterministic(b64);
      expect(res.fullText).toContain('Physics Lab Results');
      expect(res.fullText).toContain('[Lab Handbook](https://example.edu/handbook)');
      expect(res.fullText).toContain('| Trial | Velocity |');
      expect(res.fullText).toContain('| 1 | 9.8 m/s |');
      expect(res.fullText).toContain('Fall');
      expect(res.fullText).toContain('92');
    } finally {
      rt.close();
    }
  });

  it('recovers extended DOCX OMML structures (matrix, function, lower limit) deterministically', async () => {
    const rt = createPipelineRuntime();
    try {
      const zip = new JSZip();
      zip.file('word/document.xml', `<?xml version="1.0" encoding="UTF-8"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math">
  <w:body>
    <w:p><w:r><w:t>Linear Algebra Notes</w:t></w:r></w:p>
    <w:p>
      <m:oMath>
        <m:limLow><m:e><m:r><m:t>lim</m:t></m:r></m:e><m:lim><m:r><m:t>x->0</m:t></m:r></m:lim></m:limLow>
        <m:func><m:fName><m:r><m:t>sin</m:t></m:r></m:fName><m:e><m:r><m:t>x</m:t></m:r></m:e></m:func>
        <m:r><m:t>=</m:t></m:r>
        <m:m>
          <m:mr><m:e><m:r><m:t>1</m:t></m:r></m:e><m:e><m:r><m:t>0</m:t></m:r></m:e></m:mr>
          <m:mr><m:e><m:r><m:t>0</m:t></m:r></m:e><m:e><m:r><m:t>1</m:t></m:r></m:e></m:mr>
        </m:m>
      </m:oMath>
    </w:p>
  </w:body>
</w:document>`);
      const b64 = await zip.generateAsync({ type: 'base64' });
      const res = await rt.pipeline.extractDocxTextDeterministic(b64);
      expect(res.fullText).toContain('lim_(x->0)');
      expect(res.fullText).toContain('sin(x)');
      expect(res.fullText).toContain('[1, 0; 0, 1]');
    } finally {
      rt.close();
    }
  });

  it('projects wcag22Layout failures into deriveDocumentVerificationState and evidenceManifest', () => {
    const rt = createPipelineRuntime();
    try {
      const ev = rt.win.AlloModules.AccessibilityEvidence;
      const failedState = ev.deriveVerificationState({
        ai: { executed: true, score: 100, issueCount: 0, reviewFindingCount: 0 },
        axe: {
          executed: true,
          score: 100,
          violationCount: 0,
          incompleteCount: 0,
          wcag22LayoutChecks: {
            skipped: false,
            reflow320: { passed: false, overflowPx: 95 },
            textSpacing: { passed: true, clippedCount: 0 },
            targetSize: { passed: true, undersizedCount: 0 },
          },
        },
        equalAccess: { executed: true, score: 100, failViolations: 0, potentialViolations: 0, manualViolations: 0 },
      });
      expect(failedState.wcag22Layout).toMatchObject({
        reflow320Passed: false,
        textSpacingPassed: true,
        targetSizePassed: true,
        failureCount: 1,
      });
      expect(failedState.reasons).toContain('wcag22-reflow-320px-overflow');
      expect(failedState.evidenceManifest.verification.wcag22Layout).toMatchObject({
        reflow320Passed: false,
        failureCount: 1,
      });
    } finally {
      rt.close();
    }
  });

  it('emits localized EPUB3 nav.xhtml with doc-landmarks and supports opt-in splitChapters', () => {
    const rt = createPipelineRuntime();
    try {
      const alt = rt.win.AlloModules.AltFormatExports;
      const html = '<!doctype html><html lang="es"><head><title>Curso de Biologia</title></head><body><main><section role="doc-chapter"><h1>Capitulo 1</h1><p>Introduccion celular.</p></section><section role="doc-chapter"><h1>Capitulo 2</h1><p>Mitosis y meiosis.</p></section></main></body></html>';
      const pkg = alt.epub(html, { title: 'Curso de Biologia', splitChapters: true });
      const nav = String(pkg.files['OEBPS/nav.xhtml'] || '');
      expect(nav).toContain('Índice');
      expect(nav).toContain('Puntos de referencia');
      expect(nav).toContain('epub:type="landmarks"');
      expect(nav).toContain('role="navigation"');
      expect(nav).not.toContain('role="doc-landmarks"');
      expect(pkg.files['OEBPS/chapter-1.xhtml']).toBeTruthy();
      expect(pkg.files['OEBPS/chapter-2.xhtml']).toBeTruthy();
      const opf = String(pkg.files['OEBPS/content.opf'] || '');
      expect(opf).toContain('chapter-1.xhtml');
      expect(opf).toContain('chapter-2.xhtml');
      expect(pkg.validation && pkg.validation.valid).toBe(true);
    } finally {
      rt.close();
    }
  });
});
