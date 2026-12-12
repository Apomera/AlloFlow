#!/usr/bin/env node
'use strict';
/**
 * Repeatable End-to-End Remediation Pipeline Telemetry Benchmark.
 *
 * Measures real shipped module performance and hygiene metrics (zero mocks,
 * zero network calls, zero AI keys):
 *   1. Cold-start VM parse/init latency & byte footprint:
 *        - document_exporters_module.js (React-free) vs view_pdf_audit_module.js (full React UI)
 *        - doc_pipeline_module.js
 *   2. Gate & salvage DOMParser reuse count + latency (`acceptFixedHtmlDetailed` + `_alloSalvageFixCandidate`)
 *   3. Node fast-path deterministic exports (DOCX, ODT, EPUB3, DAISY 3, Braille BRF)
 *   4. Heap/RSS memory delta & non-fatal diagnostic counter state
 *
 * Usage:
 *   node dev-tools/benchmark_remediation_telemetry.cjs [--json <outPath>]
 */
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { performance } = require('node:perf_hooks');
const { JSDOM } = require('jsdom');

const ROOT = path.resolve(__dirname, '..');
const { OFFLINE_REACT_STUB } = require(path.join(ROOT, 'desktop/mcp/offline_export_shims.cjs'));
const NodeExporters = require(path.join(ROOT, 'desktop/mcp/remediation_node_exporters.cjs'));

function measureVmLoad(filePath, withReactStub) {
  const code = fs.readFileSync(filePath, 'utf8');
  const win = { AlloModules: {}, console: { log() {}, warn() {}, error() {} } };
  const ctx = vm.createContext({ window: win, self: win, console: win.console });
  const t0 = performance.now();
  if (withReactStub) vm.runInContext(OFFLINE_REACT_STUB, ctx, { filename: 'react-stub.js' });
  vm.runInContext(code, ctx, { filename: path.basename(filePath) });
  const loadMs = +(performance.now() - t0).toFixed(2);
  return { bytes: Buffer.byteLength(code, 'utf8'), loadMs };
}

function buildSyntheticMultiPageHtml() {
  const sections = [];
  for (let i = 1; i <= 12; i++) {
    sections.push(
      `<section><h2>Section ${i}: Watershed Metrics</h2>` +
      `<p>Observation ${i} recorded 128.${i} mg/L dissolved oxygen across 4 stations along the Penobscot River basin.</p>` +
      `<table><caption>Station Table ${i}</caption><thead><tr><th scope="col">Station</th><th scope="col">Value</th></tr></thead>` +
      `<tbody><tr><th scope="row">Site ${i}A</th><td>${80 + i}</td></tr><tr><th scope="row">Site ${i}B</th><td>${70 + i}</td></tr></tbody></table>` +
      `<p>Refer to <a href="https://example.org/station/${i}">Station ${i} field protocol</a> for sampling calibration notes.</p></section>`
    );
  }
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Watershed Telemetry Corpus</title></head><body><main><h1>Watershed Telemetry Corpus</h1>${sections.join('')}</main></body></html>`;
}

async function main() {
  const heapStartMb = +(process.memoryUsage().heapUsed / (1024 * 1024)).toFixed(2);
  const expStats = measureVmLoad(path.join(ROOT, 'document_exporters_module.js'), false);
  const viewStats = measureVmLoad(path.join(ROOT, 'view_pdf_audit_module.js'), true);

  // Measure doc_pipeline_module.js initialization + DOMParser reuse inside acceptFixedHtmlDetailed
  const dom = new JSDOM('<!doctype html><html><head></head><body></body></html>', { url: 'http://127.0.0.1/' });
  let domParseCalls = 0;
  const OrigDOMParser = dom.window.DOMParser;
  class CountingDOMParser extends OrigDOMParser {
    parseFromString(str, type) {
      domParseCalls++;
      return super.parseFromString(str, type);
    }
  }
  const win = dom.window;
  win.DOMParser = CountingDOMParser;
  win.AlloModules = {};
  win.console = { log() {}, warn() {}, error() {} };
  const pipeSrc = fs.readFileSync(path.join(ROOT, 'doc_pipeline_module.js'), 'utf8');
  const pipeCtx = vm.createContext({
    window: win,
    self: win,
    document: win.document,
    DOMParser: CountingDOMParser,
    XMLSerializer: win.XMLSerializer,
    Node: win.Node,
    NodeFilter: win.NodeFilter,
    Document: win.Document,
    HTMLFormElement: win.HTMLFormElement,
    HTMLElement: win.HTMLElement,
    Element: win.Element,
    console: win.console,
    setTimeout, clearTimeout, URL, URLSearchParams, TextEncoder, TextDecoder,
  });
  const tPipe0 = performance.now();
  vm.runInContext(pipeSrc, pipeCtx, { filename: 'doc_pipeline_module.js' });
  const factory = win.AlloModules.createDocPipeline;
  const pipelineInit = factory({});
  const pipeLoadMs = +(performance.now() - tPipe0).toFixed(2);

  const sampleHtml = buildSyntheticMultiPageHtml();
  // One safe title repair and one real transposition. Both station values
  // still occur, so a presence-only comparison would miss the change.
  const safeHtml = sampleHtml.replace('<title>Watershed Telemetry Corpus</title>', '<title>Watershed measurements by station</title>');
  const modifiedHtml = safeHtml
    .replace('<td>81</td>', '<td>71</td>')
    .replace('Site 1B</th><td>71</td>', 'Site 1B</th><td>81</td>');
  domParseCalls = 0;
  const tGate0 = performance.now();
  const originalCache = {};
  let gateCalls = 0;
  const accept = trial => {
    gateCalls++;
    return pipelineInit.acceptFixedHtmlDetailed(trial, sampleHtml, {
      mode: 'faithful', strictContent: true, _origCache: originalCache,
    });
  };
  const rejected = accept(modifiedHtml);
  const salvageResult = factory.salvageFixCandidate(modifiedHtml, sampleHtml, accept);
  const driftResult = factory.tableCellDrift(sampleHtml, modifiedHtml);
  if (rejected.accepted || !salvageResult || salvageResult.html !== safeHtml || !accept(salvageResult.html).accepted
      || driftResult?.moved?.length !== 2) {
    throw new Error('Expected two moved station values and only the safe title repair to survive (' +
      JSON.stringify({ reason: rejected.reason, kept: salvageResult?.kept, moved: driftResult?.moved?.length }) + ').');
  }
  const foundationsResult = typeof factory.fixStructuralFoundations === 'function'
    ? factory.fixStructuralFoundations(sampleHtml, { docTitle: 'Watershed Telemetry Corpus' })
    : null;
  const gateMs = +(performance.now() - tGate0).toFixed(2);
  const gateDomParses = domParseCalls;

  // Measure deterministic DOM fixers short-circuit DOMParser count & latency on a clean 12-section doc
  const pipeSource = fs.readFileSync(path.join(ROOT, 'doc_pipeline_source.jsx'), 'utf8').replace(/\r\n/g, '\n');
  const sliceFixer = (name) => {
    const start = pipeSource.indexOf('  const ' + name + ' = ');
    const end = pipeSource.indexOf('\n  };', start);
    return (start >= 0 && end > start) ? pipeSource.slice(start, end + '\n  };'.length) : '';
  };
  const domFixers = new Function('DOMParser', '_serializeDomEdit', 'warnLog', `
    ${sliceFixer('fixListViolations')}
    ${sliceFixer('fixFormLabels')}
    ${sliceFixer('fixComplexTables')}
    ${sliceFixer('fixDuplicateIds')}
    return { fixListViolations, fixFormLabels, fixComplexTables, fixDuplicateIds };
  `)(CountingDOMParser, (_orig, d) => '<!doctype html>' + d.documentElement.outerHTML, () => {});
  domParseCalls = 0;
  const tDet0 = performance.now();
  let detFixedHtml = sampleHtml;
  detFixedHtml = domFixers.fixListViolations(detFixedHtml).html;
  detFixedHtml = domFixers.fixFormLabels(detFixedHtml).html;
  detFixedHtml = domFixers.fixComplexTables(detFixedHtml).html;
  detFixedHtml = domFixers.fixDuplicateIds(detFixedHtml).html;
  const detMs = +(performance.now() - tDet0).toFixed(2);
  const detDomParses = domParseCalls;

  // Measure zero-Chromium narration preflight planning latency
  const tPlan0 = performance.now();
  const planRes = typeof NodeExporters.planDocumentNode === 'function'
    ? NodeExporters.planDocumentNode({ html: sampleHtml, mode: 'accessible', language: 'auto' })
    : { supported: false };
  const planMs = +(performance.now() - tPlan0).toFixed(2);

  const diagSnapshot = typeof pipelineInit.getDiagnosticSnapshot === 'function'
    ? pipelineInit.getDiagnosticSnapshot()
    : null;

  // Measure Node fast-path deterministic exporters using the React-free bundle
  NodeExporters.resetNodeExporterCache();
  const exportsMetrics = {};
  for (const [kind, fn] of [
    ['epub', () => NodeExporters.exportAltFormatNode({ html: sampleHtml, title: 'Watershed Telemetry', format: 'epub' })],
    ['daisy', () => NodeExporters.exportAltFormatNode({ html: sampleHtml, title: 'Watershed Telemetry', format: 'daisy' })],
    ['brf', () => NodeExporters.exportAltFormatNode({ html: sampleHtml, title: 'Watershed Telemetry', format: 'brf' })],
    ['docx', () => NodeExporters.exportAccessibleOfficeNode({ html: sampleHtml, title: 'Watershed Telemetry', format: 'docx' })],
    ['odt', () => NodeExporters.exportAccessibleOfficeNode({ html: sampleHtml, title: 'Watershed Telemetry', format: 'odt' })],
  ]) {
    const t0 = performance.now();
    const res = await fn();
    const ms = +(performance.now() - t0).toFixed(2);
    exportsMetrics[kind] = {
      supported: !!(res && res.supported),
      engine: res && res.executionEngine || null,
      bytes: res && (res.bytes || (res.b64 ? Math.round(res.b64.length * 0.75) : 0)) || 0,
      ms,
    };
  }
  NodeExporters.resetNodeExporterCache();
  try { win.close(); } catch (_) {}

  const heapEndMb = +(process.memoryUsage().heapUsed / (1024 * 1024)).toFixed(2);
  const report = {
    schemaVersion: 1,
    timestamp: new Date().toISOString(),
    node: process.version,
    modules: {
      document_exporters_module: expStats,
      view_pdf_audit_module: viewStats,
      exporterSizeReductionRatio: +(viewStats.bytes / expStats.bytes).toFixed(2),
      exporterLoadSpeedupRatio: +(viewStats.loadMs / Math.max(0.01, expStats.loadMs)).toFixed(2),
      doc_pipeline_module: { bytes: Buffer.byteLength(pipeSrc, 'utf8'), loadMs: pipeLoadMs },
    },
    pipelineChecks: {
      salvageRan: true,
      rejectionReason: rejected.reason,
      gateCalls,
      acceptedEdits: salvageResult.kept,
      attemptedEdits: salvageResult.total,
      tableDriftMoved: driftResult && Array.isArray(driftResult.moved) ? driftResult.moved.length : null,
      foundationsChanged: !!(foundationsResult && foundationsResult.changed),
      ms: gateMs,
      domParseCalls: gateDomParses,
    },
    deterministicFixes: {
      ms: detMs,
      domParseCalls: detDomParses,
      outputBytes: Buffer.byteLength(String(detFixedHtml || ''), 'utf8'),
    },
    narrationPreflightNode: {
      supported: !!(planRes && planRes.supported),
      engine: planRes && planRes.executionEngine || null,
      segments: planRes && planRes.plan && Array.isArray(planRes.plan.segments) ? planRes.plan.segments.length : null,
      ms: planMs,
    },
    nodeExports: exportsMetrics,
    diagnostics: {
      nonFatalCount: diagSnapshot && diagSnapshot.run ? diagSnapshot.run.nonFatalCount : null,
      exportCount: Object.keys(pipelineInit || {}).length,
    },
    memoryMb: {
      heapStart: heapStartMb,
      heapEnd: heapEndMb,
      heapDelta: +(heapEndMb - heapStartMb).toFixed(2),
    },
  };

  const jsonIdx = process.argv.indexOf('--json');
  if (jsonIdx >= 0 && process.argv[jsonIdx + 1]) {
    const outPath = path.resolve(ROOT, process.argv[jsonIdx + 1]);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, JSON.stringify(report, null, 2) + '\n', 'utf8');
  }
  console.log(JSON.stringify(report, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
