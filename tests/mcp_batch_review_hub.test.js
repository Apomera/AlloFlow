import { describe, it, expect, afterAll } from 'vitest';
import { spawn } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync, rmSync, symlinkSync, readdirSync, lstatSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { createRequire } from 'node:module';

const requireCjs = createRequire(import.meta.url);
const ROOT = process.cwd();
const SERVER = resolve(ROOT, 'desktop/mcp/alloflow-remediation-mcp-stdio.cjs');
const BatchIndex = requireCjs(resolve(ROOT, 'desktop/mcp/remediation_batch_index.cjs'));
const Builder = requireCjs(resolve(ROOT, 'desktop/mcp/build_mcpb.cjs'));

const tmpRoots = [];
function makeTmp(prefix) {
  const dir = mkdtempSync(join(tmpdir(), prefix));
  tmpRoots.push(dir);
  return dir;
}

afterAll(() => {
  for (const d of tmpRoots) {
    try { rmSync(d, { recursive: true, force: true }); } catch (_) {}
  }
});

function makeSyntheticPdf({ pages = 1, width = 612, height = 792, widgets = 0, tag = 'sample' } = {}) {
  const parts = ['%PDF-2.0\n'];
  for (let i = 1; i <= pages; i++) {
    parts.push(`${i} 0 obj\n<< /Type /Page /MediaBox [0 0 ${width} ${height}] >>\nendobj\n`);
  }
  for (let w = 1; w <= widgets; w++) {
    parts.push(`${pages + w} 0 obj\n<< /Type /Annot /Subtype /Widget /FT /Tx /T (field_${w}) >>\nendobj\n`);
  }
  parts.push(`% ${tag}\n%%EOF\n`);
  return Buffer.from(parts.join(''), 'latin1');
}

function makeReportHtml({ title, beforeFailed = 12, beforeRules = 3, afterFailed = 0, afterPassed = 1500, aiComplete = true, pendingAi = false, prematureStamp = false, profile = 'PDF/UA-2' } = {}) {
  const aiLine = aiComplete
    ? '<li>AI semantic review: complete</li>'
    : '<li>AI semantic review: unavailable</li>';
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>${title} Report</title></head><body>
    <h1>Accessibility Check Report</h1>
    <p>Original PDF had ${beforeFailed} failed checks (${beforeRules} rules).</p>
    <p>Remediated ${profile}: ${afterPassed} passed, ${afterFailed} failed.</p>
    <ul>${aiLine}<li>axe-core: 0 violations</li><li>Equal Access: 0 Failures</li></ul>
    ${pendingAi ? '<div>POST-REMEDIATION (PENDING FINAL AI)</div>' : '<div>96 POST-REMEDIATION</div>'}
    ${prematureStamp ? '<footer>Reviewed by a person (Auto) on Dec 14, 2026.</footer>' : ''}
  </body></html>`;
}

function makeWebHtml({ title, lang = 'en', dir = 'ltr', body = '<p>Accessible content.</p>' } = {}) {
  return `<!DOCTYPE html><html lang="${lang}" dir="${dir}"><head><meta charset="utf-8"><title>${title}</title></head><body><main><h1>${title}</h1>${body}</main></body></html>`;
}

function makeUnsignedReviewHtml(title) {
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Review Copy: ${title}</title></head><body><main><h1>${title}</h1><p>Pending human sign-off.</p></main><script>var tpl = "Reviewed by a person (" + name + ")";</script></body></html>`;
}

function startMcpServer(extraEnv = {}) {
  const stateDir = makeTmp('alloflow-batch-hub-state-');
  const env = { ...process.env, ALLOFLOW_MCP_STATE_DIR: stateDir, ALLOFLOW_MCP_NO_KEY_FILES: '1', ...extraEnv };
  delete env.GEMINI_API_KEY;
  const child = spawn(process.execPath, [SERVER], { cwd: ROOT, env, stdio: ['pipe', 'pipe', 'pipe'] });
  child.stdout.setEncoding('utf8');
  let buf = '';
  let nextId = 1;
  const pending = new Map();
  child.stdout.on('data', (chunk) => {
    buf += chunk;
    let nl;
    while ((nl = buf.indexOf('\n')) !== -1) {
      const line = buf.slice(0, nl).trim();
      buf = buf.slice(nl + 1);
      if (!line) continue;
      const msg = JSON.parse(line);
      if (msg.id !== undefined && pending.has(msg.id)) {
        const res = pending.get(msg.id);
        pending.delete(msg.id);
        res(msg);
      }
    }
  });
  const rpc = (method, params) => new Promise((res, rej) => {
    const id = nextId++;
    const timer = setTimeout(() => { pending.delete(id); rej(new Error(`Timeout on ${method}`)); }, 20000);
    pending.set(id, (msg) => { clearTimeout(timer); res(msg); });
    child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n');
  });
  return { rpc, kill: () => child.kill() };
}

describe('AlloFlow MCP Batch Review Hub (pdf_remediate_build_batch_index)', () => {
  it('bundles remediation_batch_index.cjs in MCPB SERVER_FILES and advertises the tool + instructions + bundled skill', async () => {
    const buildSrc = readFileSync(resolve(ROOT, 'desktop/mcp/build_mcpb.cjs'), 'utf8');
    const serverFiles = buildSrc.match(/const SERVER_FILES\s*=\s*\[([^\]]+)\]/)?.[1] || '';
    expect(serverFiles).toContain("'remediation_batch_index.cjs'");
    expect(Builder.buildManifest().tools.some((t) => t.name === 'pdf_remediate_build_batch_index')).toBe(true);

    const srv = startMcpServer();
    try {
      const init = (await srv.rpc('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'batch-hub-test', version: '1' } })).result;
      expect(init.instructions).toContain('pdf_remediate_build_batch_index');
      expect(init.instructions).toContain('00_START_HERE.html');

      const skill = (await srv.rpc('resources/read', { uri: 'skill://alloflow-remediation/alloflow-pdf-remediation/SKILL.md' })).result;
      expect(skill.contents[0].text).toContain('## Batch Review Hub (2+ Documents)');
      expect(skill.contents[0].text).toContain('pdf_remediate_build_batch_index');

      const listed = (await srv.rpc('tools/list', {})).result;
      expect(listed.tools).toHaveLength(50);
      expect(Buffer.byteLength(JSON.stringify(listed.tools), 'utf8')).toBeLessThan(65000);
      const hubTool = listed.tools.find((t) => t.name === 'pdf_remediate_build_batch_index');
      expect(hubTool).toBeTruthy();
      expect(hubTool.annotations.openWorldHint).toBe(false);
      expect(hubTool.annotations.idempotentHint).toBe(true);
      expect(hubTool.annotations.destructiveHint).toBe(false);

      const caps = (await srv.rpc('tools/call', { name: 'remediation_capabilities', arguments: {} })).result.structuredContent;
      expect(caps.keylessToolNames).toContain('pdf_remediate_build_batch_index');
      expect(caps.dataHandling.offlineToolNames).toContain('pdf_remediate_build_batch_index');
      expect(caps.dataHandling.geminiDocumentEgressToolNames).not.toContain('pdf_remediate_build_batch_index');
    } finally {
      srv.kill();
    }
  });

  it('builds a WCAG 2.2 AA review hub over MCP for subfolder batch layouts with forms, 16:9 slides, Arabic RTL, and honest review warnings', async () => {
    const rootDir = makeTmp('alloflow-batch-hub-sub-');
    const remDir = join(rootDir, 'remediated_documents');

    // Doc 1: Fillable AcroForm (14 clickable widgets)
    const d1 = join(remDir, '01_work_permit_application');
    mkdirSync(d1, { recursive: true });
    writeFileSync(join(d1, '01_ORIGINAL_work_permit.pdf'), makeSyntheticPdf({ pages: 2, tag: 'd1-orig' }));
    writeFileSync(join(d1, '02_ACCESSIBLE_TAGGED_PDF_UA2.pdf'), makeSyntheticPdf({ pages: 2, widgets: 14, tag: 'd1-rem' }));
    writeFileSync(join(d1, '03_ACCESSIBLE_WEB_VERSION.html'), makeWebHtml({ title: 'Work Permit Application Form' }));
    writeFileSync(join(d1, '04_HUMAN_REVIEW_COPY_UNSIGNED.html'), makeUnsignedReviewHtml('Work Permit Application Form'));
    writeFileSync(join(d1, '05_ACCESSIBILITY_CHECK_REPORT.html'), makeReportHtml({ title: 'Work Permit', beforeFailed: 450, beforeRules: 8, afterFailed: 0, afterPassed: 27070 }));

    // Doc 2: 16:9 Widescreen Slide Deck (10 slides, 960x540 pts)
    const d2 = join(remDir, '02_budget_presentation_deck');
    mkdirSync(d2, { recursive: true });
    writeFileSync(join(d2, '01_ORIGINAL_budget_slides.pdf'), makeSyntheticPdf({ pages: 10, width: 960, height: 540, tag: 'd2-orig' }));
    writeFileSync(join(d2, '02_ACCESSIBLE_TAGGED_PDF_UA2.pdf'), makeSyntheticPdf({ pages: 10, width: 960, height: 540, tag: 'd2-rem' }));
    writeFileSync(join(d2, '03_ACCESSIBLE_WEB_VERSION.html'), makeWebHtml({ title: 'FY2026 Budget Board Presentation' }));
    writeFileSync(join(d2, '04_HUMAN_REVIEW_COPY_UNSIGNED.html'), makeUnsignedReviewHtml('FY2026 Budget Board Presentation'));
    writeFileSync(join(d2, '05_ACCESSIBILITY_CHECK_REPORT.html'), makeReportHtml({ title: 'FY2026 Budget', beforeFailed: 684, beforeRules: 9, afterFailed: 0, afterPassed: 55326 }));

    // Doc 3: Arabic RTL Family Notice
    const d3 = join(remDir, '03_family_notice_arabic');
    mkdirSync(d3, { recursive: true });
    writeFileSync(join(d3, '01_ORIGINAL_arabic_notice.pdf'), makeSyntheticPdf({ pages: 1, tag: 'd3-orig' }));
    writeFileSync(join(d3, '02_ACCESSIBLE_TAGGED_PDF_UA2.pdf'), makeSyntheticPdf({ pages: 1, tag: 'd3-rem' }));
    writeFileSync(join(d3, '03_ACCESSIBLE_WEB_VERSION.html'), makeWebHtml({ title: 'Family Registration Notice (Arabic)', lang: 'ar', dir: 'rtl', body: '<p>إشعار العائلة</p>' }));
    writeFileSync(join(d3, '04_HUMAN_REVIEW_COPY_UNSIGNED.html'), makeUnsignedReviewHtml('Family Registration Notice (Arabic)'));
    writeFileSync(join(d3, '05_ACCESSIBILITY_CHECK_REPORT.html'), makeReportHtml({ title: 'Arabic Notice', beforeFailed: 80, beforeRules: 4, afterFailed: 0, afterPassed: 4200 }));

    // Doc 4: Incomplete AI audit + leftover JSON clutter (must be surfaced honestly!)
    const d4 = join(remDir, '04_pending_draft');
    mkdirSync(d4, { recursive: true });
    writeFileSync(join(d4, '01_ORIGINAL_draft.pdf'), makeSyntheticPdf({ pages: 3, tag: 'd4-orig' }));
    writeFileSync(join(d4, '02_ACCESSIBLE_TAGGED_PDF_UA2.pdf'), makeSyntheticPdf({ pages: 3, tag: 'd4-rem' }));
    writeFileSync(join(d4, '03_ACCESSIBLE_WEB_VERSION.html'), makeWebHtml({ title: 'Draft Policy Memo' }));
    writeFileSync(join(d4, '04_HUMAN_REVIEW_COPY_UNSIGNED.html'), makeUnsignedReviewHtml('Draft Policy Memo'));
    writeFileSync(join(d4, '05_ACCESSIBILITY_CHECK_REPORT.html'), makeReportHtml({ title: 'Draft Policy', beforeFailed: 20, beforeRules: 2, afterFailed: 0, afterPassed: 3100, aiComplete: false, pendingAi: true }));
    writeFileSync(join(d4, 'internal-debug.json'), '{"debug":true}');

    const srv = startMcpServer({ ALLOFLOW_MCP_ALLOWED_ROOTS: rootDir });
    try {
      await srv.rpc('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'batch-hub-e2e', version: '1' } });

      // Enforce allowed-root boundary first
      const outside = await srv.rpc('tools/call', { name: 'pdf_remediate_build_batch_index', arguments: { dir_path: tmpdir() } });
      expect(outside.error?.code === -32602 || outside.result?.isError).toBeTruthy();

      const res = (await srv.rpc('tools/call', {
        name: 'pdf_remediate_build_batch_index',
        arguments: { dir_path: rootDir, title: 'District Pilot Batch Hub' },
      })).result;
      expect(res.isError).toBe(false);
      const out = res.structuredContent;
      expect(out.ok).toBe(true);
      expect(out.brokenLinksCount).toBe(0);
      expect(out.linksChecked).toBe(20); // 4 docs * 5 links each
      expect(out.noindex).toBe(true);
      expect(out.jsonFilesFound).toBe(1);
      expect(out.summary).toMatchObject({
        totalDocs: 4,
        uniqueOriginalShaCount: 4,
        duplicateOriginalCount: 0,
        totalBeforeFailed: 1234,
        totalAfterFailed: 0,
        totalAfterPassed: 89696,
        totalSourcePages: 16,
        acroFormCount: 1,
        totalWidgets: 14,
        slides16x9: 1,
        aiCompleteCount: 3,
        unsignedReviewCount: 4,
        prematureSignoffCount: 0,
        needsReviewCount: 1,
      });

      const startHtml = readFileSync(out.startHerePath, 'utf8');
      const indexHtml = readFileSync(out.indexPath, 'utf8');
      expect(startHtml).toBe(indexHtml);
      expect(startHtml).toContain('<meta name="robots" content="noindex, nofollow">');
      expect(startHtml).toContain('Skip to document table');
      expect(startHtml).toContain('District Pilot Batch Hub');
      expect(startHtml).toContain('data-filter="needs_review"');
      expect(startHtml).toContain('data-filter="forms"');
      expect(startHtml).toContain('data-filter="slides"');
      expect(startHtml).toContain('data-filter="multilingual"');
      expect(startHtml).toContain('Pending final AI semantic audit');
      expect(startHtml).toContain('Staff review details');
      expect(startHtml).toContain('Keep 1 internal data file private');
      expect(startHtml).not.toContain('internal-debug.json');
      expect(existsSync(out.readmePath)).toBe(true);
      // Confirm tool itself wrote ZERO .json files into rootDir
      expect(existsSync(join(rootDir, 'index.json'))).toBe(false);
    } finally {
      srv.kill();
    }
  });

  it('supports flat batch output directories (<stem>-accessible.html, <stem>-tagged.pdf, <stem>-report.html)', () => {
    const flatDir = makeTmp('alloflow-batch-hub-flat-');
    writeFileSync(join(flatDir, 'syllabus.pdf'), makeSyntheticPdf({ pages: 2, tag: 'flat1' }));
    writeFileSync(join(flatDir, 'syllabus-tagged.pdf'), makeSyntheticPdf({ pages: 2, tag: 'flat1-rem' }));
    writeFileSync(join(flatDir, 'syllabus-accessible.html'), makeWebHtml({ title: 'Biology 101 Syllabus' }));
    writeFileSync(join(flatDir, 'syllabus-report.html'), makeReportHtml({ title: 'Biology 101 Syllabus', beforeFailed: 15, afterFailed: 0, afterPassed: 4000 }));

    writeFileSync(join(flatDir, 'field-trip.pdf'), makeSyntheticPdf({ pages: 1, tag: 'flat2' }));
    writeFileSync(join(flatDir, 'field-trip-tagged.pdf'), makeSyntheticPdf({ pages: 1, widgets: 5, tag: 'flat2-rem' }));
    writeFileSync(join(flatDir, 'field-trip-accessible.html'), makeWebHtml({ title: 'Field Trip Permission Form' }));
    writeFileSync(join(flatDir, 'field-trip-report.html'), makeReportHtml({ title: 'Field Trip Permission Form', beforeFailed: 9, afterFailed: 0, afterPassed: 2200 }));

    const built = BatchIndex.buildBatchReviewIndex({ dirPath: flatDir });
    expect(built.ok).toBe(true);
    expect(built.brokenLinksCount).toBe(0);
    expect(built.summary.totalDocs).toBe(2);
    expect(built.summary.acroFormCount).toBe(1);
    expect(built.summary.totalWidgets).toBe(5);
    expect(built.summary.totalBeforeFailed).toBe(24);
    expect(built.summary.totalAfterFailed).toBe(0);
    expect(built.summary.totalAfterPassed).toBe(6200);
    expect(built.summary.aiCompleteCount).toBe(2);
    expect(built.summary.needsReviewCount).toBe(0);
  });

  // The names below are the ones the connector itself writes (alloflow-remediation-mcp-stdio.cjs:
  // stem + '-accessible.html', '-tagged.pdf', '-tagged-held-for-review.pdf',
  // '-tagged-review-required.pdf', '-remediation-report.json'; finalize adds a '-reviewed' stem).
  it('reads the connector\'s own output names and JSON report, and never hides a held tagged PDF', async () => {
    const dir = makeTmp('alloflow-batch-hub-native-');
    const report = (over = {}) => JSON.stringify({
      pdfUa: { profile: 'ua2', status: 'passed', passedChecks: 5000, failedChecks: 0 },
      verdict: { level: 'ready' },
      verification: { axe: { totalViolations: 0 }, equalAccess: { failViolations: 0 } },
      semanticAuditComplete: true,
      aiVerificationIncomplete: false,
      ...over,
    });

    // Doc A: clean first pass.
    writeFileSync(join(dir, 'handbook.pdf'), makeSyntheticPdf({ pages: 3, tag: 'a' }));
    writeFileSync(join(dir, 'handbook-accessible.html'), makeWebHtml({ title: 'Family Handbook' }));
    writeFileSync(join(dir, 'handbook-tagged.pdf'), makeSyntheticPdf({ pages: 3, tag: 'a-rem' }));
    writeFileSync(join(dir, 'handbook-remediation-report.json'), report());

    // Doc B: person-edited rebuild whose tagged PDF the connector held for review.
    writeFileSync(join(dir, 'policy.pdf'), makeSyntheticPdf({ pages: 1, tag: 'b' }));
    writeFileSync(join(dir, 'policy-reviewed-accessible.html'), makeWebHtml({ title: 'Policy BCC' }));
    writeFileSync(join(dir, 'policy-reviewed-tagged-held-for-review.pdf'), makeSyntheticPdf({ pages: 1, tag: 'b-held' }));
    writeFileSync(join(dir, 'policy-REVIEW-COPY.html'), makeUnsignedReviewHtml('Policy BCC'));
    writeFileSync(join(dir, 'policy-reviewed-remediation-report.json'), report({
      pdfUa: { profile: 'ua2', status: 'not-applicable', reason: 'No tagged PDF was produced.' },
      verdict: { level: 'review' },
      verdictReasons: { review: ['Source content coverage requires review'] },
      taggedPdfError: 'content_coverage_requires_review',
    }));

    // Doc C: tagged PDF failed the independent check; AI review did not finish.
    writeFileSync(join(dir, 'flyer.pdf'), makeSyntheticPdf({ pages: 1, tag: 'c' }));
    writeFileSync(join(dir, 'flyer-accessible.html'), makeWebHtml({ title: 'Event Flyer' }));
    writeFileSync(join(dir, 'flyer-tagged-review-required.pdf'), makeSyntheticPdf({ pages: 1, tag: 'c-rem' }));
    writeFileSync(join(dir, 'flyer-remediation-report.json'), report({
      pdfUa: { profile: 'ua1', status: 'failed', passedChecks: 900, failedChecks: 4 },
      semanticAuditComplete: false,
    }));

    const built = BatchIndex.buildBatchReviewIndex({ dirPath: dir });
    expect(built.documents.map((d) => d.id)).toEqual(['flyer', 'handbook', 'policy']); // one row per document
    const byId = Object.fromEntries(built.documents.map((d) => [d.id, d]));
    expect(byId.handbook.needsReview).toBe(false);
    expect(byId.handbook.afterPassed).toBe(5000);
    expect(byId.policy.reviewReasons).toEqual([
      'Tagged PDF withheld: content coverage requires review',
      'PDF/UA check not-applicable',
      'Source content coverage requires review',
    ]);
    expect(byId.flyer.reviewReasons).toEqual([
      'AI semantic review incomplete/unavailable',
      '4 failed UA-1 check(s)',
      'Tagged PDF held for review',
    ]);
    expect(built.summary).toMatchObject({ totalDocs: 3, needsReviewCount: 2, aiCompleteCount: 2, compliantCount: 1, totalAfterFailed: 4, unsignedReviewCount: 1 });

    const html = readFileSync(built.startHerePath, 'utf8');
    expect(html).toContain('policy-reviewed-tagged-held-for-review.pdf">Held PDF');
    expect(html).toContain('flyer-tagged-review-required.pdf">Held PDF');
    expect(html).toContain('policy-REVIEW-COPY.html">Unsigned Review Copy');
    expect(html).toContain('policy-reviewed-accessible.html">Accessible HTML');
    expect(html).not.toContain('.json"'); // the JSON report is read, never linked
    expect(html).not.toContain('Pre-screen summary'); // no all-clear banner while documents are flagged

    // Over MCP the per-document list is trimmed to what needs follow-up.
    const srv = startMcpServer({ ALLOFLOW_MCP_ALLOWED_ROOTS: dir });
    try {
      await srv.rpc('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'batch-hub-native', version: '1' } });
      const out = (await srv.rpc('tools/call', { name: 'pdf_remediate_build_batch_index', arguments: { dir_path: dir } })).result.structuredContent;
      expect(out.documents).toBeUndefined();
      expect(out.needsReviewDocuments.map((d) => d.id)).toEqual(['flyer', 'policy']);
      expect(out.needsReviewDocumentsOmitted).toBe(0);
      expect(out.note).toContain('2 document(s) flagged Needs Review');
    } finally {
      srv.kill();
    }
  });

  it('flags a document whose report carries no validator result instead of counting it as verified', () => {
    const dir = makeTmp('alloflow-batch-hub-noresult-');
    writeFileSync(join(dir, 'memo.pdf'), makeSyntheticPdf({ tag: 'm' }));
    writeFileSync(join(dir, 'memo-accessible.html'), makeWebHtml({ title: 'Memo' }));
    writeFileSync(join(dir, 'memo-tagged.pdf'), makeSyntheticPdf({ tag: 'm-rem' }));
    writeFileSync(join(dir, 'memo-report.html'), '<html><body><h1>Report</h1><ul><li>AI semantic review: complete</li></ul></body></html>');
    writeFileSync(join(dir, 'notes-accessible.html'), makeWebHtml({ title: 'Notes' }));
    writeFileSync(join(dir, 'notes-report.html'), makeReportHtml({ title: 'Notes' }));

    const built = BatchIndex.buildBatchReviewIndex({ dirPath: dir });
    const byId = Object.fromEntries(built.documents.map((d) => [d.id, d]));
    expect(byId.memo.reviewReasons).toEqual(['PDF/UA validator result not found in report']);
    expect(byId.notes.reviewReasons).toEqual(['No tagged PDF in this folder']);
    expect(readFileSync(built.startHerePath, 'utf8')).not.toContain('Pre-screen summary');
  });

  it('leaves a folder\'s own index.html and README.txt alone, and replaces only its own earlier output', () => {
    const dir = makeTmp('alloflow-batch-hub-keep-');
    writeFileSync(join(dir, 'memo.pdf'), makeSyntheticPdf({ tag: 'k' }));
    writeFileSync(join(dir, 'memo-accessible.html'), makeWebHtml({ title: 'Memo' }));
    writeFileSync(join(dir, 'memo-tagged.pdf'), makeSyntheticPdf({ tag: 'k-rem' }));
    writeFileSync(join(dir, 'memo-report.html'), makeReportHtml({ title: 'Memo' }));
    writeFileSync(join(dir, 'index.html'), '<html><body>District home page</body></html>');
    writeFileSync(join(dir, 'README.txt'), 'Notes from the communications office.');

    const first = BatchIndex.buildBatchReviewIndex({ dirPath: dir });
    expect(first.skippedExisting).toEqual(['index.html', 'README.txt']);
    expect(first.indexPath).toBeNull();
    expect(first.readmePath).toBeNull();
    expect(readFileSync(join(dir, 'index.html'), 'utf8')).toContain('District home page');
    expect(readFileSync(join(dir, 'README.txt'), 'utf8')).toBe('Notes from the communications office.');

    // Its own 00_START_HERE.html is rebuilt on a second run.
    const second = BatchIndex.buildBatchReviewIndex({ dirPath: dir, title: 'Second Run' });
    expect(readFileSync(second.startHerePath, 'utf8')).toContain('Second Run');

    // A 00_START_HERE.html it did not write is never overwritten.
    writeFileSync(join(dir, '00_START_HERE.html'), '<html><body>Hand-written cover page</body></html>');
    expect(() => BatchIndex.buildBatchReviewIndex({ dirPath: dir })).toThrow(/was not written by this tool/);
    expect(readFileSync(join(dir, '00_START_HERE.html'), 'utf8')).toContain('Hand-written cover page');

    // Without the foreign files, all three are written.
    const clean = makeTmp('alloflow-batch-hub-clean-');
    for (const f of ['memo.pdf', 'memo-accessible.html', 'memo-tagged.pdf', 'memo-report.html']) {
      writeFileSync(join(clean, f), readFileSync(join(dir, f)));
    }
    const third = BatchIndex.buildBatchReviewIndex({ dirPath: clean });
    expect(third.skippedExisting).toEqual([]);
    expect(existsSync(third.indexPath)).toBe(true);
    expect(existsSync(third.readmePath)).toBe(true);
    expect(third.summary.needsReviewCount).toBe(0);
    const cleanHub = readFileSync(third.startHerePath, 'utf8');
    expect(third.summary.unsignedReviewCount).toBe(0);
    expect(cleanHub).toContain('1/1 AI Reviewed');
    expect(cleanHub).toContain('No separate unsigned review copy');
    expect(cleanHub).toContain('Confirm the files with a person before publication.');
    expect(cleanHub).not.toContain('1/1 verified');
    expect(cleanHub).not.toContain('internal data file');
  });
  it('never writes the hub through a link that points outside the folder', () => {
    const dir = makeTmp('alloflow-batch-hub-link-');
    const outside = makeTmp('alloflow-batch-hub-outside-');
    writeFileSync(join(dir, 'memo-accessible.html'), '<!doctype html><html lang="en"><head><title>Memo</title></head><body><h1>Memo</h1></body></html>');
    try { symlinkSync(join(outside, 'index.html'), join(dir, 'index.html')); symlinkSync(join(outside, 'README.txt'), join(dir, 'README.txt')); }
    catch (_) { return; } // links unavailable on this platform
    const built = BatchIndex.buildBatchReviewIndex({ dirPath: dir });
    expect(built.skippedExisting).toEqual(['index.html', 'README.txt']);
    expect(readdirSync(outside)).toEqual([]);
    expect(lstatSync(join(dir, 'index.html')).isSymbolicLink()).toBe(true);
    rmSync(join(dir, '00_START_HERE.html'));
    symlinkSync(join(outside, 'start.html'), join(dir, '00_START_HERE.html'));
    expect(() => BatchIndex.buildBatchReviewIndex({ dirPath: dir })).toThrow(/was not written by this tool/);
    expect(readdirSync(outside)).toEqual([]);
  });
});
