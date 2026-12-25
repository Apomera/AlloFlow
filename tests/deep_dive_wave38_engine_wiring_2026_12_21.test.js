import { describe, it, expect } from 'vitest';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const require = createRequire(import.meta.url);
const REPO_ROOT = path.resolve(__dirname, '..');

const PdfCore = require('../desktop/mcp/remediation_pdf_core.cjs');
const Narration = require('../desktop/mcp/remediation_narration.cjs');
const NarrationPlan = require('../desktop/mcp/remediation_narration_plan.cjs');
const Queue = require('../desktop/mcp/day2_intake_queue.cjs');

describe('Wave 38 Track 38A — Engine Wiring, Remote-MCP Tesseract Unlock, Table Fix & Hygiene', () => {
  it('emits pure id+headers and strips conflicting scope on complex merged-cell tables (IBM table_headers_related)', () => {
    const complexHtml = [
      '<table>',
      '<caption>Boundary Comparison</caption>',
      '<thead>',
      '<tr>',
      '<th scope="col" rowspan="2">Name</th>',
      '<th scope="col" rowspan="2">Capacity</th>',
      '<th scope="colgroup" colspan="2">Current</th>',
      '<th scope="colgroup" colspan="2">Proposed</th>',
      '</tr>',
      '<tr>',
      '<th scope="col">Students</th><th scope="col">Util</th>',
      '<th scope="col">Students</th><th scope="col">Util</th>',
      '</tr>',
      '</thead>',
      '<tbody>',
      '<tr><th scope="row">East End ES</th><td>528</td><td>377</td><td>71.4%</td><td>377</td><td>71.4%</td></tr>',
      '<tr><th scope="row" colspan="2">Total</th><td colspan="2">377</td><td colspan="2">377</td></tr>',
      '</tbody>',
      '</table>',
    ].join('');

    const out = PdfCore.enrichComplexTableHeadersInHtml(complexHtml);
    // No conflicting scope attributes left on complex merged-cell table
    expect(out).not.toMatch(/\bscope\s*=/i);
    // Every <th> has an explicit id
    const thTags = out.match(/<th\b[^>]*>/gi) || [];
    expect(thTags.length).toBe(10);
    for (const tag of thTags) {
      expect(tag).toMatch(/\bid="[^"]+"/i);
    }
    // Every <td> has explicit headers referencing valid th ids
    const tdTags = out.match(/<td\b[^>]*>/gi) || [];
    expect(tdTags.length).toBe(7);
    const idSet = new Set([...out.matchAll(/\bid="([^"]+)"/gi)].map((m) => m[1]));
    for (const tag of tdTags) {
      const hm = /\bheaders="([^"]+)"/i.exec(tag);
      expect(hm).toBeTruthy();
      const refs = hm[1].split(/\s+/);
      expect(refs.length).toBeGreaterThanOrEqual(2);
      for (const r of refs) expect(idSet.has(r)).toBe(true);
    }
    // Total row <th> also links upward to Name + Capacity headers
    expect(out).toMatch(/<th[^>]*headers="allo-th-t1-r0-c0 allo-th-t1-r0-c1"[^>]*>Total<\/th>/);
  });

  it('wires Maine/K-12/ADA pronunciation lexicon and SSML cleanly into remediation_narration.cjs (incl. non-en safety)', () => {
    const lex = NarrationPlan.getDefaultAcronymAndPlaceLexicon('en');
    for (const term of ['WCAG', 'PDF/UA', 'FERPA', 'IEP', 'PPS', 'USM', 'SMCC', 'MECDHH', 'GBSD', 'FPAE', 'FPPS', 'Deering', 'Casco', 'Kennebec', 'Presumpscot', 'Peaks Island', 'Lyseth', 'Reiche']) {
      expect(lex[term]).toBeTruthy();
    }
    expect(NarrationPlan.getDefaultAcronymAndPlaceLexicon('es')).toEqual({});

    const res = Narration.prepareSegmentSpeechText(
      'PPS and USM published the WCAG PDF/UA guide for Deering, Casco, Presumpscot, Lyseth, and Reiche.',
      { language: 'en' }
    );
    expect(res.replacements).toBeGreaterThanOrEqual(8);
    expect(res.text).toContain('P P S');
    expect(res.text).toContain('U S M');
    expect(res.text).toContain('W C A G');
    expect(res.text).toContain('P D F U A');
    expect(res.text).toContain('DEER-ing');
    expect(res.text).toContain('pri-SUMP-skut');

    const ssml = Narration.buildNarrationSsml([{ text: 'FERPA & IEP notice for SMCC in Kennebec.' }], { lang: 'en-US' });
    expect(ssml).toContain('<sub alias="FER-puh">FERPA</sub>');
    expect(ssml).toContain('<sub alias="I E P">IEP</sub>');
    expect(ssml).toContain('&amp;');

    // Non-en and malformed lang tags must never crash
    const esText = Narration.prepareSegmentSpeechText('Aviso de PPS en español.', { language: 'es' });
    expect(esText.text).toBe('Aviso de PPS en español.');
    expect(esText.replacements).toBe(0);
    const badLangSsml = Narration.buildNarrationSsml([{ text: 'Hola', language: 'not a valid locale!!!' }], { lang: 'es-MX' });
    expect(badLangSsml).toContain('xml:lang="es-MX"');
    expect(badLangSsml).toContain('<s>Hola</s>');
  });

  it('supports createFullPipelineRunner honest skipped degradation and opt-in companion exports without breaking defaults', async () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-w38-pipe-'));
    try {
      Queue.initWorkspace(tmp);
      const html = '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Civic Notice</title></head><body><main><h1>Civic Notice</h1><p>Public meeting on Tuesday.</p></main></body></html>';
      fs.writeFileSync(path.join(tmp, 'inbox', 'civic.html'), html, 'utf8');
      const ing = await Queue.scanAndIngest(tmp, { nowIso: '2026-12-21T18:20:00Z' });
      const docId = ing.ingested[0].id;

      // Without liveChecks/renderPdfFn: never fabricates a pass — records honest 'skipped'
      const res = await Queue.remediateQueuedItems(tmp, {
        ids: [docId],
        fullPipeline: true,
        exportCompanions: true,
        nowIso: '2026-12-21T18:21:00Z',
      });
      expect(res.processed).toHaveLength(1);
      expect(res.processed[0].nextGate).toBe('READY_FOR_HUMAN_QA');
      expect(res.processed[0].regeneratedArtifacts).toContain('html');
      expect(res.processed[0].regeneratedArtifacts).toContain('walkthrough');
      const runner = Queue.createFullPipelineRunner({ exportCompanions: true });
      const direct = await runner(ing.ingested[0], {
        absRoot: tmp,
        sourceAbsPath: path.join(tmp, 'inbox', 'civic.html'),
        isStaleRebuild: false,
      });
      expect(direct.meta.pipeline.verapdf.status).toBe('skipped');
      expect(direct.meta.pipeline.a11yAudit.status).toBe('skipped');
      expect(direct.meta.pipeline.companions).toBeDefined();
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });

  it('unlocks all 10 installed Tesseract packs on remote-MCP pilot-capabilities.ts matching Dockerfile', () => {
    const capsSrc = fs.readFileSync(path.join(REPO_ROOT, 'services', 'alloflow-remote-mcp', 'src', 'pilot-capabilities.ts'), 'utf8');
    const dfSrc = fs.readFileSync(path.join(REPO_ROOT, 'services', 'alloflow-remote-mcp', 'runner', 'Dockerfile'), 'utf8');
    for (const pack of ['eng', 'spa', 'ara', 'heb', 'fas', 'urd', 'fra', 'por', 'khm', 'vie']) {
      expect(dfSrc).toContain(`tesseract-ocr-${pack}`);
      expect(capsSrc).toContain(`"${pack}"`);
    }
  });

  it('wires autoMessyPdfAudit into remediation_headless_driver.cjs finalize(), python3 fallback, and updated PILOT_GUIDE', () => {
    const drvSrc = fs.readFileSync(path.join(REPO_ROOT, 'desktop', 'mcp', 'remediation_headless_driver.cjs'), 'utf8');
    expect(drvSrc).toContain('autoMessyPdfAudit');
    expect(drvSrc).toContain('ReviewHotspotAnalyzer.analyzeReviewHotspots');
    expect(drvSrc).toContain('OcrRoutingPolicy.planOcrEscalation');

    const vmrSrc = fs.readFileSync(path.join(REPO_ROOT, 'dev-tools', 'verify_mcpb_release.cjs'), 'utf8');
    // Wave B upgraded verify_mcpb_release.cjs from Python subprocess ZIP inspection to zero-Python pure-Node zlib.
    expect(vmrSrc).toContain('zlib.inflateRawSync');
    expect(vmrSrc).toContain('function verifyMcpbZipContents');

    const connectorVer = /['"](\d+\.\d+\.\d+)['"]/.exec(
      fs.readFileSync(path.join(REPO_ROOT, 'desktop', 'mcp', 'connector_version.cjs'), 'utf8'),
    );
    expect(connectorVer).not.toBeNull();
    const guide = fs.readFileSync(path.join(REPO_ROOT, 'desktop', 'mcp', 'PILOT_GUIDE.md'), 'utf8');
    expect(guide).toMatch(/updated 2026-12-\d{2}/);
    expect(guide).toContain(`v${connectorVer[1]}`);
    expect(guide).toContain('alloflow_doctor.cjs');
    expect(guide).toContain('day2_review_server.cjs');
    expect(guide).toContain('ALLOFLOW_MCP_TOOLSETS=all,day2');
  });
});
