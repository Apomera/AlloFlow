import { describe, it, expect, afterEach } from 'vitest';
import { createRequire } from 'node:module';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const require = createRequire(import.meta.url);
const Queue = require('../desktop/mcp/day2_intake_queue.cjs');
const Binder = require('../desktop/mcp/compliance_evidence_binder.cjs');
const { createReviewServer } = require('../dev-tools/day2_review_server.cjs');

const tempDirs = [];
const activeServers = [];

function makeTempDir() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-w56-binder-'));
  tempDirs.push(dir);
  return dir;
}

function sha256(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function makeShowcasePkg(parentDir) {
  const pkgDir = path.join(parentDir, 'pps_fixture');
  fs.mkdirSync(pkgDir, { recursive: true });
  const html = [
    '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">',
    '<meta name="robots" content="noindex, nofollow">',
    '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\';">',
    '<title>Fixture Showcase</title></head><body>',
    '<nav class="skip-nav" aria-label="Skip link"><a class="skip-link" href="#main">Skip</a></nav>',
    '<main id="main"><h1>Fixture Showcase</h1><p>Not a compliance certification.</p></main>',
    '</body></html>',
  ].join('\n');
  fs.writeFileSync(path.join(pkgDir, 'index.html'), html, 'utf8');
  fs.writeFileSync(path.join(pkgDir, '00_START_HERE.html'), html, 'utf8');
  fs.writeFileSync(path.join(pkgDir, '404.html'), html, 'utf8');
  fs.writeFileSync(path.join(pkgDir, '_headers'), '/*\n  X-Robots-Tag: noindex, nofollow\n  X-Content-Type-Options: nosniff\n', 'utf8');
  fs.writeFileSync(path.join(pkgDir, 'robots.txt'), 'User-agent: *\nDisallow: /\n', 'utf8');
  const mf = {
    orgName: 'Fixture Public Schools',
    qualityGates: { READY_FOR_HUMAN_QA: 1, OCR_DRAFT_NEEDS_PROOFREAD: 1, REQUIRES_RE_EXTRACTION: 0 },
    totals: { totalDocs: 2, afterPassed: 12345, afterFailed: 0, activeEpubBrfCount: 2, nativeHtmlDropInCount: 1 },
    docs: [
      { id: 'doc_1', title: '2026 Calendar', triageTier: 'T1_ACTIVE_VITAL', qualityGate: 'READY_FOR_HUMAN_QA', afterPassed: 10000, afterFailed: 0 },
      { id: 'doc_2', title: 'Scanned Memo', triageTier: 'T2_ACTIVE_CORE', qualityGate: 'OCR_DRAFT_NEEDS_PROOFREAD', gateReasons: ['OCR draft awaiting proofread'], afterPassed: 2345, afterFailed: 0 },
    ],
  };
  fs.writeFileSync(path.join(pkgDir, 'showcase_manifest.json'), JSON.stringify(mf, null, 2), 'utf8');
  const sumsLines = ['index.html', '00_START_HERE.html', '404.html', '_headers', 'robots.txt', 'showcase_manifest.json']
    .map((f) => `${sha256(fs.readFileSync(path.join(pkgDir, f)))}  ${f}`);
  const sumsContent = sumsLines.join('\n') + '\n';
  fs.writeFileSync(path.join(pkgDir, 'SHA256SUMS.txt'), sumsContent, 'utf8');
  return { pkgDir, sumsDigest: sha256(Buffer.from(sumsContent, 'utf8')) };
}

afterEach(async () => {
  while (activeServers.length > 0) {
    try { await activeServers.pop().close(); } catch (_) {}
  }
  while (tempDirs.length > 0) {
    fs.rmSync(tempDirs.pop(), { recursive: true, force: true });
  }
});

describe('Wave 56 — 1-Click DOJ Title II Good-Faith Evidence Binder & Studio Route', () => {
  it('generates printable zero-JS WCAG 2.2 AA binder with regulatory citations, SHA256SUMS digest, validator verdict, and human audit chain', async () => {
    const rootDir = makeTempDir();
    Queue.initWorkspace(rootDir);
    const { pkgDir, sumsDigest } = makeShowcasePkg(rootDir);

    const htmlDoc = '<!doctype html><html lang="en"><body><h1>Vital Notice</h1><p>Content</p></body></html>';
    fs.writeFileSync(path.join(rootDir, 'inbox', 'vital_notice.html'), htmlDoc, 'utf8');
    const ing = await Queue.scanAndIngest(rootDir, { enableDecisionModel: false });
    const docId = ing.ingested[0].id;
    Queue.recordReviewDecision(rootDir, { id: docId, stage: 'drafter', decision: 'approved', reviewer: 'Dana' });
    Queue.recordReviewDecision(rootDir, { id: docId, stage: 'reviewer', decision: 'approved', reviewer: 'Riley' });
    Queue.recordReviewDecision(rootDir, { id: docId, stage: 'legal_approver', decision: 'approved', reviewer: 'Lee' });

    const outPath = path.join(rootDir, 'TITLE_II_EVIDENCE_BINDER.html');
    const res = Binder.generateTitleIIEvidenceBinder({
      packageDir: pkgDir,
      queueDir: rootDir,
      orgName: 'Fixture Public Schools',
      contactEmail: 'ada@example.edu',
      outputPath: outPath,
      nowIso: '2026-12-22T12:00:00.000Z',
    });

    expect(res.ok).toBe(true);
    expect(fs.existsSync(res.htmlPath)).toBe(true);
    expect(fs.existsSync(res.manifestPath)).toBe(true);

    // Regulatory framing + honesty
    expect(res.manifest.complianceClaim).toBe(false);
    expect(res.manifest.regulatoryFraming.complianceDeadline).toBe('2027-04-26');
    expect(res.html).toContain('89 FR 31320');
    expect(res.html).toContain('91 FR 20902');
    expect(res.html).toContain('April 26, 2027');
    expect(res.html).toContain('35.201');
    expect(res.html).toContain('complianceClaim: false');

    // Integrity + live validator + inventory + human receipts
    expect(res.manifest.package.sha256Sums.entryCount).toBe(6);
    expect(res.manifest.package.sha256Sums.fileDigestSha256).toBe(sumsDigest);
    expect(res.manifest.package.validation.ok).toBe(true);
    expect(res.manifest.package.validation.summary.blockerCount).toBe(0);
    expect(res.manifest.package.validation.summary.warningCount).toBe(0);
    expect(res.manifest.package.inventory.heldCountTotal).toBe(1);
    expect(res.manifest.humanReview.auditChain.valid).toBe(true);
    expect(res.manifest.humanReview.approvedItems[0].qualityGate).toBe('APPROVED_FOR_PUBLISH');
    expect(res.html).toContain(sumsDigest);
    expect(res.html).toContain('Scanned Memo');
    expect(res.html).toContain('mailto:ada@example.edu');

    // Accessibility & zero-JS security
    expect(res.html).toContain('name="robots" content="noindex, nofollow"');
    expect(res.html).toContain("default-src 'none'; style-src 'unsafe-inline'");
    expect(res.html).toContain('<nav class="skip-nav" aria-label="Skip link"><a class="skip-link" href="#main-content">');
    expect(res.html).not.toMatch(/<script\b/i);
    expect(res.html).not.toMatch(/\binnerHTML\b/i);
    expect(res.html).not.toMatch(/\son[a-z]{3,20}\s*=/i);
  });

  it('handles queue-only mode without fabricating package metrics', () => {
    const rootDir = makeTempDir();
    Queue.initWorkspace(rootDir);
    const res = Binder.generateTitleIIEvidenceBinder({ queueDir: rootDir, orgName: 'Solo District' });
    expect(res.ok).toBe(true);
    expect(res.manifest.package).toBeNull();
    expect(res.manifest.humanReview.totalItems).toBe(0);
    expect(res.manifest.complianceClaim).toBe(false);
    expect(res.htmlPath).toBeNull();
  });

  it('exposes POST /api/evidence-binder with CSRF, RBAC, traversal guards, and Studio button (0 innerHTML)', async () => {
    const rootDir = makeTempDir();
    Queue.initWorkspace(rootDir);
    makeShowcasePkg(rootDir);

    const secret = 'w56-binder-secret';
    const srv = createReviewServer({ rootDir, port: 0, host: '127.0.0.1', trustProxyAuth: true, proxyAuthSecret: secret });
    activeServers.push(srv);
    const info = await srv.start();
    const mkHdr = (role) => ({
      'Content-Type': 'application/json',
      'X-AlloFlow-CSRF': srv.csrfToken,
      Origin: info.url,
      'X-AlloFlow-Proxy-Secret': secret,
      'X-Auth-User': 'Ada Coord',
      'X-Auth-Role': role,
    });

    const home = await (await fetch(`${info.url}/`, { headers: mkHdr('viewer') })).text();
    expect(home).toContain('id="btn-export-binder"');
    expect(home).toContain('Export Title II Binder');
    expect(home).not.toMatch(/\.innerHTML\s*=|\.outerHTML\s*=|insertAdjacentHTML\s*\(|document\.write\s*\(/);

    // Missing proxy secret -> 401
    expect((await fetch(`${info.url}/api/evidence-binder`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' })).status).toBe(401);
    // Missing CSRF with valid proxy identity -> 403
    const noCsrfHdr = mkHdr('approver');
    delete noCsrfHdr['X-AlloFlow-CSRF'];
    expect((await fetch(`${info.url}/api/evidence-binder`, { method: 'POST', headers: noCsrfHdr, body: '{}' })).status).toBe(403);
    // Viewer role -> 403
    expect((await fetch(`${info.url}/api/evidence-binder`, { method: 'POST', headers: mkHdr('viewer'), body: '{}' })).status).toBe(403);
    // Path traversal -> 400
    expect((await fetch(`${info.url}/api/evidence-binder`, { method: 'POST', headers: mkHdr('approver'), body: JSON.stringify({ packageDir: '../../Windows' }) })).status).toBe(400);

    // Valid export -> 200 & files persisted inside exports/
    const okRes = await fetch(`${info.url}/api/evidence-binder`, {
      method: 'POST',
      headers: mkHdr('approver'),
      body: JSON.stringify({ packageDir: 'pps_fixture', orgName: 'Fixture Public Schools' }),
    });
    expect(okRes.status).toBe(200);
    const data = await okRes.json();
    expect(data.ok).toBe(true);
    expect(data.complianceClaim).toBe(false);
    expect(data.savedHtmlRelPath).toBe('exports/TITLE_II_EVIDENCE_BINDER.html');
    expect(data.manifest.package.validation.ok).toBe(true);
    expect(fs.existsSync(path.join(rootDir, 'exports', 'TITLE_II_EVIDENCE_BINDER.html'))).toBe(true);
    expect(fs.existsSync(path.join(rootDir, 'exports', 'TITLE_II_EVIDENCE_BINDER.manifest.json'))).toBe(true);
  });
});
