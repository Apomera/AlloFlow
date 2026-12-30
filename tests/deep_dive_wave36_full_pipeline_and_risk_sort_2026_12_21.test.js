import { describe, it, expect, afterEach } from 'vitest';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';

const require = createRequire(import.meta.url);
const REPO_ROOT = path.resolve(__dirname, '..');
const DROP_RUN_PATH = path.join(REPO_ROOT, 'dev-tools/day2_drop_run.cjs');
const Queue = require('../desktop/mcp/day2_intake_queue.cjs');
const { createReviewServer } = require('../dev-tools/day2_review_server.cjs');

const tempDirs = [];
const activeServers = [];

function makeTempDir() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-w36-'));
  tempDirs.push(dir);
  return dir;
}

function sha256(text) {
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex');
}

function rawHttpRequest({ url, method = 'GET', headers = {}, body = null }) {
  return new Promise((resolve, reject) => {
    const parsed = new URL(url);
    const req = http.request({
      hostname: parsed.hostname,
      port: parsed.port,
      path: `${parsed.pathname}${parsed.search}`,
      method,
      headers,
    }, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => {
        const text = Buffer.concat(chunks).toString('utf8');
        let json = null;
        try {
          json = JSON.parse(text);
        } catch (_) {}
        resolve({ status: res.statusCode, headers: res.headers, text, json });
      });
    });
    req.on('error', reject);
    if (body != null) req.write(body);
    req.end();
  });
}

afterEach(async () => {
  while (activeServers.length > 0) {
    await activeServers.pop().close();
  }
  while (tempDirs.length > 0) {
    fs.rmSync(tempDirs.pop(), { recursive: true, force: true });
  }
});

describe('Wave 36 Track 2 — Risk-Priority Sorting & Full-Pipeline Day-2 Runner', () => {
  it('scores risk-priority offline, forces FERPA offline even with API key + opt-in, exposes CSV/HTML sorting', async () => {
    const rootDir = makeTempDir();
    Queue.initWorkspace(rootDir);

    const cleanHtml = '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Alpha Clean</title></head><body><main><h1>Alpha Clean Notice</h1><p>Simple accessible notice with no issues.</p></main></body></html>';
    const highRiskHtml = [
      '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Zeta Complex</title></head><body><main>',
      '<h1>P R O C L A M A T I O N</h1>',
      '<img src="chart.png" alt="Draft extracted visual 1">',
      '<table data-allo-rescued="1"><caption>Recovered Data Table 1</caption><tr><th colspan="2">Totals</th></tr><tr><td>A</td><td>1</td></tr></table>',
      '<input type="radio" name="opt" value="1"><input type="checkbox" name="agree">',
      '<p>Pending [TODO] translation draft.</p>',
      '</main></body></html>',
    ].join('\n');
    const ferpaHtml = '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Student IEP Draft</title></head><body><main><h1>IEP Plan Meeting</h1><p>Student ID 99999 confidential FERPA record.</p></main></body></html>';

    fs.writeFileSync(path.join(rootDir, 'inbox', 'alpha_clean_2026.html'), cleanHtml, 'utf8');
    fs.writeFileSync(path.join(rootDir, 'inbox', 'zeta_complex_2026.html'), highRiskHtml, 'utf8');
    fs.writeFileSync(path.join(rootDir, 'inbox', 'student_iep_2026.html'), ferpaHtml, 'utf8');

    const fetchCalls = [];
    const fetchImpl = async (url) => {
      fetchCalls.push(url);
      return {
        ok: true,
        status: 200,
        text: async () => JSON.stringify({
          candidates: [{
            content: {
              parts: [{
                text: JSON.stringify({
                  probabilities: {
                    readingOrderRisk: 0.2,
                    tableHeaderRisk: 0.2,
                    altTextCompletenessRisk: 0.2,
                    formLabelingRisk: 0.2,
                    translationFidelityRisk: 0.2,
                  },
                }),
              }],
            },
          }],
        }),
      };
    };

    const res = await Queue.scanAndIngest(rootDir, {
      enableDecisionModel: true,
      decisionProvider: 'gemini',
      geminiApiKey: 'mock-non-real-key',
      fetchImpl,
      nowIso: '2026-12-21T17:00:00Z',
    });
    expect(res.ingested).toHaveLength(3);

    const byFile = Object.fromEntries(res.ingested.map((it) => [it.sourceRelPath, it]));
    const clean = byFile['alpha_clean_2026.html'];
    const complex = byFile['zeta_complex_2026.html'];
    const ferpa = byFile['student_iep_2026.html'];

    // Risk score ordering & bounds [0.00, 4.00]
    expect(complex.riskScore).toBeGreaterThan(clean.riskScore);
    expect(complex.riskScore).toBeGreaterThanOrEqual(2.5);
    expect(complex.riskScore).toBeLessThanOrEqual(4.0);
    expect(clean.riskScore).toBeGreaterThanOrEqual(0.0);
    expect(complex.reviewTier).toBe('full_at_15m');
    expect(complex.hotspotCount).toBeGreaterThan(0);

    // FERPA doc ALWAYS forced offline even with explicit opt-in + API key!
    expect(ferpa.decisionProvider).toBe('offline_heuristic');
    expect(ferpa.riskMeta.ferpaForcedOffline).toBe(true);
    expect(ferpa.riskMeta.routingReason).toBe('FERPA_STUDENT_RECORDS_HARD_BLOCK');
    expect(ferpa.riskMeta.externalEgressAttempted).toBe(false);
    // Only non-FERPA docs may have hit fetchImpl (2 docs, never the IEP/FERPA doc)
    expect(fetchCalls.length).toBe(2);

    // CSV exposes RiskScore & ReviewTier columns safely
    const csv = fs.readFileSync(path.join(rootDir, 'CMS_PUBLISH_MANIFEST.csv'), 'utf8');
    const lines = csv.trim().split(/\r?\n/);
    expect(lines[0]).toContain('"RiskScore","ReviewTier"');
    expect(lines.some((l) => l.includes(`"${complex.riskScore.toFixed(2)}","full_at_15m"`))).toBe(true);

    // REVIEW_QUEUE.html sorts Highest Risk First and provides sort selector
    const queueHtml = fs.readFileSync(path.join(rootDir, 'REVIEW_QUEUE.html'), 'utf8');
    expect(queueHtml).toContain('id="queue-sort"');
    expect(queueHtml).toContain('Highest Risk First');
    const idxComplex = queueHtml.indexOf('zeta complex 2026');
    const idxClean = queueHtml.indexOf('alpha clean 2026');
    expect(idxComplex).toBeGreaterThan(-1);
    expect(idxClean).toBeGreaterThan(-1);
    expect(idxComplex).toBeLessThan(idxClean);

    expect(Queue.verifyAuditLogChain(rootDir).valid).toBe(true);
  });

  it('chains createFullPipelineRunner: auto-rescue -> speech walkthrough -> PDF/UA-2 -> veraPDF -> a11y audit (and fails closed on violations)', async () => {
    const rootDir = makeTempDir();
    Queue.initWorkspace(rootDir);

    const messyHtml = '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>City Proclamation</title></head><body><main><h1>P R O C L A M A T I O N</h1><p>Public hearing notice.</p></main></body></html>';
    fs.writeFileSync(path.join(rootDir, 'inbox', 'proclamation_2026.html'), messyHtml, 'utf8');
    const ing = await Queue.scanAndIngest(rootDir, { nowIso: '2026-12-21T17:05:00Z' });
    const docId = ing.ingested[0].id;

    let pdfCalled = 0;
    let verapdfCalled = 0;
    let auditCalled = 0;

    const passRes = await Queue.remediateQueuedItems(rootDir, {
      ids: [docId],
      fullPipeline: true,
      renderPdfFn: async ({ pdfuaPart }) => {
        pdfCalled++;
        expect(pdfuaPart).toBe(2);
        return Buffer.from('%PDF-1.7\n%PDF-UA-2 mock\n%%EOF\n', 'utf8');
      },
      verapdfFn: async ({ pdfPath }) => {
        verapdfCalled++;
        expect(fs.existsSync(pdfPath)).toBe(true);
        return { ok: true, passed: 42, failed: 0, violations: 0 };
      },
      a11yAuditFn: async ({ html }) => {
        auditCalled++;
        expect(html).toContain('PROCLAMATION');
        return { ok: true, violations: 0 };
      },
      nowIso: '2026-12-21T17:06:00Z',
    });

    expect(pdfCalled).toBe(1);
    expect(verapdfCalled).toBe(1);
    expect(auditCalled).toBe(1);
    expect(passRes.processed).toHaveLength(1);
    expect(passRes.processed[0].nextGate).toBe('READY_FOR_HUMAN_QA'); // never auto-approved!
    expect(passRes.processed[0].regeneratedArtifacts).toEqual(['html', 'walkthrough', 'taggedPdf']);

    const item = Queue.loadState(rootDir).items[0];
    expect(item.complianceClaim).toBe(false);
    expect(item.derivedArtifacts.html.status).toBe('CURRENT');
    expect(item.derivedArtifacts.walkthrough.status).toBe('CURRENT');
    expect(item.derivedArtifacts.taggedPdf.status).toBe('CURRENT');
    expect(fs.existsSync(path.join(rootDir, item.derivedArtifacts.walkthrough.path))).toBe(true);
    expect(fs.existsSync(path.join(rootDir, item.derivedArtifacts.taggedPdf.path))).toBe(true);
    expect(Queue.verifyAuditLogChain(rootDir).valid).toBe(true);

    // Fail-closed test: veraPDF violations force REQUIRES_RE_EXTRACTION
    const failRoot = makeTempDir();
    Queue.initWorkspace(failRoot);
    fs.writeFileSync(path.join(failRoot, 'inbox', 'bad_pdf_check.html'), messyHtml, 'utf8');
    const ing2 = await Queue.scanAndIngest(failRoot);
    const failId = ing2.ingested[0].id;
    const failRes = await Queue.remediateQueuedItems(failRoot, {
      ids: [failId],
      fullPipeline: true,
      renderPdfFn: async () => Buffer.from('%PDF-1.7 invalid', 'utf8'),
      verapdfFn: async () => ({ ok: false, passed: 5, failed: 2, violations: 2 }),
      a11yAuditFn: async () => ({ ok: true, violations: 0 }),
    });
    expect(failRes.processed[0].nextGate).toBe('REQUIRES_RE_EXTRACTION');

    // CLI smoke: day2_drop_run.cjs --full-pipeline --json
    const cliRoot = makeTempDir();
    fs.mkdirSync(path.join(cliRoot, 'inbox'), { recursive: true });
    fs.writeFileSync(path.join(cliRoot, 'inbox', 'memo_2026.html'), messyHtml, 'utf8');
    const stdout = execFileSync(process.execPath, [DROP_RUN_PATH, '--root', cliRoot, '--full-pipeline', '--json'], {
      encoding: 'utf8',
    });
    const parsed = JSON.parse(stdout);
    expect(parsed.ok).toBe(true);
    expect(parsed.fullPipeline).toBe(true);
    expect(parsed.remediatedCount).toBe(1);
    expect(parsed.riskSummary.scoredCount).toBe(1);
    expect(parsed.auditLogValid).toBe(true);
    expect(Queue.loadState(cliRoot).items[0].derivedArtifacts.walkthrough.status).toBe('CURRENT');
  });

  it('runs live 127.0.0.1 review server lifecycle: risk sort -> inline edit-alt -> POST /api/remediate { fullPipeline: true }', async () => {
    const rootDir = makeTempDir();
    Queue.initWorkspace(rootDir);

    const lowHtml = '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Low Risk Memo</title></head><body><main><h1>Low Risk Memo</h1><p>Clean body.</p></main></body></html>';
    const docHtml = '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>High Risk Chart</title></head><body><main><h1>High Risk Chart</h1><img data-index="0" src="chart.png" alt="Draft extracted visual 1"><table data-allo-rescued="1"><tr><th colspan="2">H</th></tr><tr><td>1</td><td>2</td></tr></table></main></body></html>';
    fs.writeFileSync(path.join(rootDir, 'inbox', 'low_memo_2026.html'), lowHtml, 'utf8');
    fs.writeFileSync(path.join(rootDir, 'inbox', 'high_chart_2026.html'), docHtml, 'utf8');

    const ing = await Queue.scanAndIngest(rootDir, { nowIso: '2026-12-21T17:10:00Z' });
    const highItem = ing.ingested.find((it) => it.sourceRelPath === 'high_chart_2026.html');
    const highId = highItem.id;

    // Seed initial full-pipeline derived artifacts
    await Queue.remediateQueuedItems(rootDir, {
      ids: [highId],
      fullPipeline: true,
      renderPdfFn: async () => Buffer.from('%PDF-1.7 initial', 'utf8'),
      verapdfFn: async () => ({ ok: true, passed: 10, failed: 0 }),
      a11yAuditFn: async () => ({ ok: true, violations: 0 }),
    });

    let rebuildPdfSawUpdatedAlt = false;
    const app = createReviewServer({
      rootDir,
      port: 0,
      host: '127.0.0.1',
      renderPdfFn: async ({ html }) => {
        rebuildPdfSawUpdatedAlt = html.includes('Quarterly enrollment bar chart showing 2026 totals');
        return Buffer.from(`%PDF-1.7 rebuilt sha=${sha256(html).slice(0, 8)}`, 'utf8');
      },
      verapdfFn: async () => ({ ok: true, passed: 12, failed: 0 }),
      a11yAuditFn: async () => ({ ok: true, violations: 0 }),
    });
    activeServers.push(app);
    const info = await app.start();
    const csrfHeaders = {
      'Content-Type': 'application/json',
      'X-AlloFlow-CSRF': info.csrfToken,
      Origin: info.url,
    };

    // GET / exposes sort selector and full-pipeline toggle
    const home = await rawHttpRequest({ url: `${info.url}/` });
    expect(home.status).toBe(200);
    expect(home.text).toContain('id="sort-select"');
    expect(home.text).toContain('Highest Risk First');
    expect(home.text).toContain('id="full-pipeline-toggle"');

    // GET /api/state?sort=risk places High Risk Chart first
    const stateRisk = await rawHttpRequest({ url: `${info.url}/api/state?sort=risk` });
    expect(stateRisk.status).toBe(200);
    expect(stateRisk.json.sortBy).toBe('risk');
    expect(stateRisk.json.state.items[0].id).toBe(highId);
    expect(stateRisk.json.riskSummary.scoredCount).toBe(2);

    // Inline alt-text edit invalidates walkthrough & taggedPdf while leaving inbox untouched
    const editRes = await rawHttpRequest({
      url: `${info.url}/api/edit-alt`,
      method: 'POST',
      headers: csrfHeaders,
      body: JSON.stringify({
        id: highId,
        imageIndex: 0,
        newAlt: 'Quarterly enrollment bar chart showing 2026 totals',
        actor: 'Jordan',
        role: 'reviewer',
      }),
    });
    expect(editRes.status).toBe(200);
    expect(editRes.json.hotspotsById[highId].staleArtifacts.sort()).toEqual(['taggedPdf', 'walkthrough']);
    expect(fs.readFileSync(path.join(rootDir, 'inbox', 'high_chart_2026.html'), 'utf8')).toBe(docHtml);

    // Trigger fullPipeline rebuild via POST /api/remediate
    const remRes = await rawHttpRequest({
      url: `${info.url}/api/remediate`,
      method: 'POST',
      headers: csrfHeaders,
      body: JSON.stringify({ ids: [highId], rebuildStale: true, fullPipeline: true }),
    });
    expect(remRes.status).toBe(200);
    expect(rebuildPdfSawUpdatedAlt).toBe(true);
    expect(remRes.json.hotspotsById[highId].staleCount).toBe(0);
    expect(remRes.json.remediation.processed[0].regeneratedArtifacts).toEqual(['html', 'walkthrough', 'taggedPdf']);

    // Verify speech walkthrough HTML reflects the edited alt text!
    const wtRel = remRes.json.state.items.find((it) => it.id === highId).derivedArtifacts.walkthrough.path;
    const wtHtml = fs.readFileSync(path.join(rootDir, wtRel), 'utf8');
    expect(wtHtml).toContain('Quarterly enrollment bar chart showing 2026 totals');

    // Audit chain remains valid end-to-end
    expect(Queue.verifyAuditLogChain(rootDir).valid).toBe(true);
  });
});
