import { describe, it, expect, afterEach } from 'vitest';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const require = createRequire(import.meta.url);
const Queue = require('../desktop/mcp/day2_intake_queue.cjs');
const { createReviewServer } = require('../dev-tools/day2_review_server.cjs');

const tempDirs = [];
const activeServers = [];

function makeTempDir() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-w55-e2e-'));
  tempDirs.push(dir);
  return dir;
}

function makeShowcaseFixture(rootDir) {
  const pkgDir = path.join(rootDir, 'showcase_pkg');
  fs.mkdirSync(pkgDir, { recursive: true });
  const html = [
    '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">',
    '<meta name="robots" content="noindex, nofollow">',
    '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\';">',
    '<title>E2E Showcase</title></head><body>',
    '<nav class="skip-nav" aria-label="Skip link"><a class="skip-link" href="#main-content">Skip to main</a></nav>',
    '<main id="main-content"><h1>E2E Showcase</h1><p>Advisory draft — not a compliance certification.</p></main>',
    '</body></html>',
  ].join('\n');
  fs.writeFileSync(path.join(pkgDir, 'index.html'), html, 'utf8');
  fs.writeFileSync(path.join(pkgDir, '00_START_HERE.html'), html, 'utf8');
  fs.writeFileSync(path.join(pkgDir, '404.html'), html, 'utf8');
  fs.writeFileSync(path.join(pkgDir, '_headers'), '/*\n  X-Robots-Tag: noindex, nofollow\n  X-Content-Type-Options: nosniff\n', 'utf8');
  fs.writeFileSync(path.join(pkgDir, 'robots.txt'), 'User-agent: *\nDisallow: /\n', 'utf8');
  return pkgDir;
}

afterEach(async () => {
  while (activeServers.length > 0) {
    try { await activeServers.pop().close(); } catch (_) {}
  }
  while (tempDirs.length > 0) {
    fs.rmSync(tempDirs.pop(), { recursive: true, force: true });
  }
});

describe('Wave 55 — Studio S-Tier Preflight Drawer & Full E2E Lifecycle', () => {
  it('runs upload -> state -> html-ops -> preflight-doc -> validate-package -> 3-stage approve -> receipt -> backup-bundle', async () => {
    const rootDir = makeTempDir();
    Queue.initWorkspace(rootDir);
    makeShowcaseFixture(rootDir);

    const srv = createReviewServer({ rootDir, port: 0, host: '127.0.0.1' });
    activeServers.push(srv);
    const info = await srv.start();
    const csrf = srv.csrfToken;
    const baseUrl = info.url;

    // 1. Studio HTML exposes accessible 1-Click S-Tier Preflight button & drawer with zero DOM sinks
    const homeRes = await fetch(`${baseUrl}/`);
    expect(homeRes.status).toBe(200);
    const homeHtml = await homeRes.text();
    expect(homeHtml).toContain('id="btn-preflight-doc"');
    expect(homeHtml).toContain('Run S-Tier Preflight');
    expect(homeHtml).toContain('id="preflight-panel"');
    expect(homeHtml).toContain('aria-live="polite"');
    expect(homeHtml).toContain("addBtn('Preflight'");
    expect(homeHtml).not.toMatch(/\.innerHTML\s*=|\.outerHTML\s*=|insertAdjacentHTML\s*\(|document\.write\s*\(/);

    // 2. Upload clean accessible HTML + defective HTML
    const cleanDocHtml = [
      '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">',
      '<meta name="robots" content="noindex, nofollow">',
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\';">',
      '<title>Family Calendar</title></head><body>',
      '<nav class="skip-nav" aria-label="Skip link"><a class="skip-link" href="#main-content">Skip to main</a></nav>',
      '<main id="main-content">',
      '<h1>Family Calendar 2026-27</h1>',
      '<h2>Important Dates</h2>',
      '<p id="intro">Welcome to the district calendar.</p>',
      '<img id="hero-img" src="banner.png" alt="School entrance walkway in morning sunlight">',
      '<div class="table-wrap" data-scroll-label="Key dates"><table><caption>Dates</caption><thead><tr><th scope="col">Date</th><th scope="col">Event</th></tr></thead><tbody><tr><td>Sep 1</td><td>First Day</td></tr></tbody></table></div>',
      '</main></body></html>',
    ].join('\n');

    const flawedDocHtml = [
      '<!DOCTYPE html><html><head><meta charset="utf-8"><title>Flawed Notice</title></head><body>',
      '<a class="skip-link" href="#main">Skip</a>',
      '<main id="main"><h1>Notice</h1><h3>Skipped Heading</h3>',
      '<p onclick="alert(1)">Click here</p>',
      '<img src="photo.png">',
      '<div class="table-wrap" role="region" tabindex="0"><table><tr><td>No headers</td></tr></table></div>',
      '<script>var el=document.body; el.innerHTML="x";</script>',
      '</main></body></html>',
    ].join('\n');

    const upClean = await fetch(`${baseUrl}/api/upload`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-AlloFlow-CSRF': csrf },
      body: JSON.stringify({ filename: 'family_calendar.html', contentBase64: Buffer.from(cleanDocHtml, 'utf8').toString('base64') }),
    });
    expect(upClean.status).toBe(200);
    const upCleanData = await upClean.json();
    const cleanId = upCleanData.ingestResult.ingested[0].id;
    expect(cleanId).toBeTruthy();

    const upFlawed = await fetch(`${baseUrl}/api/upload`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-AlloFlow-CSRF': csrf },
      body: JSON.stringify({ filename: 'flawed_notice.html', contentBase64: Buffer.from(flawedDocHtml, 'utf8').toString('base64') }),
    });
    expect(upFlawed.status).toBe(200);
    const flawedId = (await upFlawed.json()).ingestResult.ingested[0].id;

    // 3. Queue listing
    const stateRes = await fetch(`${baseUrl}/api/state`);
    expect(stateRes.status).toBe(200);
    const stateData = await stateRes.json();
    expect(stateData.state.items.map((x) => x.id)).toEqual(expect.arrayContaining([cleanId, flawedId]));

    // 4. HTML structure op via POST /api/html-ops (inspect outline first, then set_alt)
    const outlineRes = await fetch(`${baseUrl}/api/doc-outline?id=${encodeURIComponent(cleanId)}`);
    expect(outlineRes.status).toBe(200);
    const outlineData = await outlineRes.json();
    expect(outlineData.ok).toBe(true);
    const imgItem = (outlineData.outline.items || []).find((x) => x.kind === 'img' || x.tag === 'img');
    const opsPayload = imgItem
      ? [{ op: 'set_alt_text', id: imgItem.id, alt: 'Updated school entrance walkway with accessible ramp' }]
      : [{ op: 'set_title', text: 'Family Calendar 2026-27' }];
    const opsRes = await fetch(`${baseUrl}/api/html-ops`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-AlloFlow-CSRF': csrf },
      body: JSON.stringify({
        id: cleanId,
        actor: 'Studio Drafter',
        role: 'drafter',
        operations: opsPayload,
      }),
    });
    expect(opsRes.status).toBe(200);

    // 5. Preflight security + clean PASS + flawed FAIL
    const noCsrf = await fetch(`${baseUrl}/api/preflight-doc`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: cleanId }),
    });
    expect(noCsrf.status).toBe(403);

    const travRes = await fetch(`${baseUrl}/api/preflight-doc`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-AlloFlow-CSRF': csrf },
      body: JSON.stringify({ id: cleanId, packageDir: '../../Windows' }),
    });
    expect(travRes.status).toBe(400);

    const missingRes = await fetch(`${baseUrl}/api/preflight-doc`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-AlloFlow-CSRF': csrf },
      body: JSON.stringify({ id: 'does-not-exist' }),
    });
    expect(missingRes.status).toBe(404);

    const pfCleanRes = await fetch(`${baseUrl}/api/preflight-doc`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-AlloFlow-CSRF': csrf },
      body: JSON.stringify({ id: cleanId, packageDir: 'showcase_pkg' }),
    });
    expect(pfCleanRes.status).toBe(200);
    const pfClean = await pfCleanRes.json();
    expect(pfClean.ok).toBe(true);
    expect(pfClean.score).toEqual({ passed: 8, total: 8 });
    expect(pfClean.packageValidation.ok).toBe(true);
    expect(pfClean.packageValidation.blockerCount).toBe(0);
    expect(pfClean.packageValidation.warningCount).toBe(0);
    expect(pfClean.complianceClaim).toBe(false);

    const pfFlawedRes = await fetch(`${baseUrl}/api/preflight-doc`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-AlloFlow-CSRF': csrf },
      body: JSON.stringify({ id: flawedId }),
    });
    expect(pfFlawedRes.status).toBe(200);
    const pfFlawed = await pfFlawedRes.json();
    expect(pfFlawed.ok).toBe(false);
    expect(pfFlawed.checks.lang.pass).toBe(false);
    expect(pfFlawed.checks.skipNav.pass).toBe(false);
    expect(pfFlawed.checks.noindex.pass).toBe(false);
    expect(pfFlawed.checks.zeroInnerHtml.pass).toBe(false);
    expect(pfFlawed.checks.zeroInlineHandlers.pass).toBe(false);
    expect(pfFlawed.checks.headings.pass).toBe(false);
    expect(pfFlawed.checks.images.pass).toBe(false);
    expect(pfFlawed.checks.tables.pass).toBe(false);

    // 6. Validate package endpoint
    const valRes = await fetch(`${baseUrl}/api/validate-package`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-AlloFlow-CSRF': csrf },
      body: JSON.stringify({ packageDir: 'showcase_pkg' }),
    });
    expect(valRes.status).toBe(200);
    const valData = await valRes.json();
    expect(valData.ok).toBe(true);

    // 7. Full 3-stage sign-off with complete 5-item rubric -> APPROVED_FOR_PUBLISH
    const fullRubric = {
      readingOrder: true,
      tableHeaders: true,
      imageAlt: true,
      acroformKeyboard: true,
      numbersDatesUrls: true,
    };
    for (const [stage, reviewer, reviewerRole] of [
      ['drafter', 'Dana Drafter', 'drafter'],
      ['reviewer', 'Riley Reviewer', 'at_specialist'],
      ['legal_approver', 'Lee Legal', 'legal_approver'],
    ]) {
      const decRes = await fetch(`${baseUrl}/api/decision`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-AlloFlow-CSRF': csrf },
        body: JSON.stringify({ id: cleanId, stage, decision: 'approved', reviewer, reviewerRole, rubric: fullRubric, notes: `Approved ${stage} in E2E.` }),
      });
      expect(decRes.status).toBe(200);
    }

    // 8. Tamper-evident receipt verification
    const recRes = await fetch(`${baseUrl}/api/receipt/${encodeURIComponent(cleanId)}?format=json`);
    expect(recRes.status).toBe(200);
    const recData = await recRes.json();
    expect(recData.ok).toBe(true);
    expect(recData.receipt.qualityGate).toBe('APPROVED_FOR_PUBLISH');
    expect(recData.receipt.rubricCompleted).toBe('5/5');
    expect(recData.receipt.auditChainProof.chainValid).toBe(true);
    expect(recData.receipt.auditChainProof.entrySha256).toMatch(/^[0-9a-f]{64}$/);
    expect(recData.receipt.complianceClaim).toBe(false);

    // 9. Backup bundle download
    const bakRes = await fetch(`${baseUrl}/api/backup-bundle`);
    expect(bakRes.status).toBe(200);
    const bakText = await bakRes.text();
    expect(bakText.length).toBeGreaterThan(200);
    const bakJson = JSON.parse(bakText);
    expect(bakJson).toBeTruthy();
    expect(bakText).toContain(cleanId);
    expect(bakText).toContain(recData.receipt.auditChainProof.entrySha256);
  });

  it('rejects viewer role mutations on POST /api/preflight-doc when proxyAuth is enabled', async () => {
    const rootDir = makeTempDir();
    Queue.initWorkspace(rootDir);
    const secret = 'w55-proxy-secret';
    const srv = createReviewServer({ rootDir, port: 0, host: '127.0.0.1', trustProxyAuth: true, proxyAuthSecret: secret });
    activeServers.push(srv);
    const info = await srv.start();

    const viewerRes = await fetch(`${info.url}/api/preflight-doc`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-AlloFlow-CSRF': srv.csrfToken,
        Origin: info.url,
        'X-AlloFlow-Proxy-Secret': secret,
        'X-Auth-User': 'readonly-viewer',
        'X-Auth-Role': 'viewer',
      },
      body: JSON.stringify({ id: 'any-doc' }),
    });
    expect(viewerRes.status).toBe(403);
  });
});
