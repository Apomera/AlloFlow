import { describe, it, expect } from 'vitest';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, execFileSync } from 'node:child_process';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(import.meta.dirname, '..');
const MCP_DIR = path.join(ROOT, 'desktop', 'mcp');

const Catalog = require(path.join(MCP_DIR, 'mcp_tool_catalog.cjs'));
const Adapters = require(path.join(MCP_DIR, 'cms_adapters.cjs'));
const Scanners = require(path.join(MCP_DIR, 'cms_discovery_scanners.cjs'));
const BuildMcpb = require(path.join(MCP_DIR, 'build_mcpb.cjs'));
const AcroForm = require(path.join(MCP_DIR, 'remediation_acroform_overlay.cjs'));
const VisualDiffQa = require(path.join(ROOT, 'dev-tools', 'visual_page_diff_qa.cjs'));

function sendJsonRpc(env, messages) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [path.join(MCP_DIR, 'alloflow-remediation-mcp-stdio.cjs')], {
      env: { ...process.env, ...env },
      stdio: ['pipe', 'pipe', 'pipe'],
    });
    let stdout = '';
    let stderr = '';
    const responses = [];
    const expected = messages.filter((m) => m.id !== undefined).length;
    const timer = setTimeout(() => { child.kill(); reject(new Error('MCP timeout: ' + stderr.slice(-400))); }, 20000);
    child.stdout.on('data', (chunk) => {
      stdout += chunk.toString('utf8');
      let nl;
      while ((nl = stdout.indexOf('\n')) >= 0) {
        const line = stdout.slice(0, nl).trim();
        stdout = stdout.slice(nl + 1);
        if (!line) continue;
        try {
          responses.push({ parsed: JSON.parse(line), bytes: Buffer.byteLength(line, 'utf8') });
          if (responses.length >= expected) { clearTimeout(timer); child.stdin.end(); }
        } catch {}
      }
    });
    child.stderr.on('data', (chunk) => { stderr += chunk.toString('utf8'); });
    child.on('error', (err) => { clearTimeout(timer); reject(err); });
    child.on('close', () => { clearTimeout(timer); resolve({ responses, stderr }); });
    for (const msg of messages) child.stdin.write(JSON.stringify(msg) + '\n');
  });
}

describe('Wave 44: modular tool catalog, cloud/LMS discovery scanners & visual page-diff QA', () => {
  it('extracts flat mcp_tool_catalog.cjs preserving 50 default tools (<= 65,000 B) and 65 opt-in tools', async () => {
    expect(BuildMcpb.SERVER_FILES).toContain('mcp_tool_catalog.cjs');
    expect(BuildMcpb.SERVER_FILES).toContain('cms_discovery_scanners.cjs');
    expect(Catalog.TOOLS).toHaveLength(50);
    expect(Catalog.OPT_IN_DAY2_TOOLS).toHaveLength(15);
    expect(Catalog.PRIVACY_CLASSIFIED_TOOL_NAMES.size).toBe(50);

    const defRun = await sendJsonRpc({ ALLOFLOW_MCP_TOOLSETS: '' }, [
      { jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'w44', version: '1.0' } } },
      { jsonrpc: '2.0', method: 'notifications/initialized' },
      { jsonrpc: '2.0', id: 2, method: 'tools/list', params: {} },
    ]);
    const defList = defRun.responses.find((r) => r.parsed.id === 2);
    expect(defList.parsed.result.tools).toHaveLength(50);
    expect(defList.bytes).toBeLessThanOrEqual(65000);

    const optRun = await sendJsonRpc({ ALLOFLOW_MCP_TOOLSETS: 'all,day2' }, [
      { jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'w44', version: '1.0' } } },
      { jsonrpc: '2.0', method: 'notifications/initialized' },
      { jsonrpc: '2.0', id: 2, method: 'tools/list', params: {} },
    ]);
    const optList = optRun.responses.find((r) => r.parsed.id === 2);
    expect(optList.parsed.result.tools).toHaveLength(65);
  });

  it('discovers SharePoint, Google Drive, and Canvas/Blackboard docs with pagination, SSRF guards, secret redaction & Day-2 normalization', async () => {
    expect(Adapters.discoverSharePointDocuments).toBe(Scanners.discoverSharePointDocuments);
    expect(Adapters.discoverGoogleDriveDocuments).toBe(Scanners.discoverGoogleDriveDocuments);
    expect(Adapters.discoverLmsCourseDocuments).toBe(Scanners.discoverLmsCourseDocuments);

    const secretTok = 'SUPER_SECRET_OAUTH_TOKEN_987654';

    // SharePoint pagination + extension filter + SSRF block
    const spCalls = [];
    const spFetch = async (url, init) => {
      spCalls.push({ url, auth: init.headers.Authorization });
      if (!url.includes('skip=1')) {
        return {
          ok: true, status: 200, headers: { get: () => null },
          text: async () => JSON.stringify({
            value: [
              { id: '1', name: 'budget.pdf', size: 12000, file: { mimeType: 'application/pdf' }, webUrl: `https://tenant.sharepoint.com/budget.pdf?access_token=${secretTok}` },
              { id: '2', name: 'Subfolder', folder: {} },
              { id: '3', name: 'logo.png', size: 500, file: { mimeType: 'image/png' } },
            ],
            '@odata.nextLink': 'https://graph.microsoft.com/v1.0/drives/drv_1/root/children?skip=1',
          }),
        };
      }
      return {
        ok: true, status: 200, headers: { get: () => null },
        text: async () => JSON.stringify({
          value: [{ id: '4', name: 'handbook.docx', size: 44000, file: { mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' } }],
        }),
      };
    };
    const spRes = await Adapters.discoverSharePointDocuments({ driveId: 'drv_1', folderPath: 'Public/2026', accessToken: secretTok, fetchImpl: spFetch, maxPages: 5 });
    expect(spRes.pagesFetched).toBe(2);
    expect(spRes.documentCount).toBe(2);
    expect(JSON.stringify(spRes)).not.toContain(secretTok);
    expect(spRes.documents[0].webUrl).toContain('[REDACTED]');
    expect(spRes.advisoryOnly).toBe(true);
    expect(spRes.complianceClaim).toBe(false);

    // SSRF rejection on SharePoint disallowed host & Canvas private IP
    await expect(Adapters.discoverSharePointDocuments({ driveId: 'drv_1', baseUrl: 'https://169.254.169.254', fetchImpl: spFetch })).rejects.toThrow(/Blocked unsafe URL/i);
    await expect(Adapters.discoverLmsCourseDocuments({ platform: 'canvas', baseUrl: 'https://127.0.0.1', courseId: '101', fetchImpl: spFetch })).rejects.toThrow(/Blocked unsafe URL/i);

    // Google Drive v3 pagination + normalization
    const gdFetch = async (url) => ({
      ok: true, status: 200, headers: { get: () => null },
      text: async () => JSON.stringify(url.includes('pageToken=tok2')
        ? { files: [{ id: 'g2', name: 'slides.pptx', mimeType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation', size: '9999' }] }
        : { nextPageToken: 'tok2', files: [{ id: 'g1', name: 'report.xlsx', mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', size: '5555' }] }),
    });
    const gdRes = await Adapters.discoverGoogleDriveDocuments({ folderId: 'folder_abc_123', accessToken: secretTok, fetchImpl: gdFetch, maxPages: 5 });
    expect(gdRes.pagesFetched).toBe(2);
    expect(gdRes.documentCount).toBe(2);
    const day2 = Adapters.normalizeDiscoveredDocsForDay2(gdRes, 'district-drive');
    expect(day2.schema).toBe('alloflow.day2_cloud_discovery_intake.v1');
    expect(day2.totalItems).toBe(2);
    expect(day2.complianceClaim).toBe(false);

    // Canvas Link rel="next" pagination + secret redaction on HTTP error
    const cvFetch = async (url) => {
      if (url.includes('page=2')) {
        return { ok: true, status: 200, headers: { get: () => null }, text: async () => JSON.stringify([{ id: 22, display_name: 'syllabus.pdf', 'content-type': 'application/pdf', size: 2048 }]) };
      }
      return {
        ok: true, status: 200,
        headers: { get: (k) => (k.toLowerCase() === 'link' ? '<https://canvas.example.edu/api/v1/courses/42/files?page=2>; rel="next"' : null) },
        text: async () => JSON.stringify([{ id: 11, display_name: 'reading.pdf', 'content-type': 'application/pdf', size: 1024 }]),
      };
    };
    const cvRes = await Adapters.discoverLmsCourseDocuments({ platform: 'canvas', baseUrl: 'https://canvas.example.edu', courseId: '42', accessToken: secretTok, fetchImpl: cvFetch, maxPages: 5 });
    expect(cvRes.pagesFetched).toBe(2);
    expect(cvRes.documentCount).toBe(2);

    const errFetch = async () => ({ ok: false, status: 401, headers: { get: () => null }, text: async () => 'unauth' });
    await expect(Adapters.discoverGoogleDriveDocuments({ folderId: 'folder_abc', accessToken: secretTok, fetchImpl: errFetch })).rejects.toThrow(/HTTP 401/);

    // CLI fail-closed check on disallowed target
    let cliFailed = false;
    try {
      execFileSync(process.execPath, [path.join(ROOT, 'dev-tools', 'cms_sync_cli.cjs'), 'discover-remote', '--platform', 'canvas', '--base-url', 'http://127.0.0.1', '--course-id', '1', '--json'], { encoding: 'utf8', shell: false });
    } catch {
      cliFailed = true;
    }
    expect(cliFailed).toBe(true);
  });

  it('compares real PDFs via visual_page_diff_qa.cjs producing JSON + WCAG 2.2 AA HTML report (zero innerHTML)', async () => {
    const deps = AcroForm.resolveAcroFormDependencies();
    expect(deps).not.toBeNull();
    const { PDFDocument, rgb } = deps.PDFLib;

    const makePdf = async (drawBar) => {
      const doc = await PDFDocument.create();
      const page = doc.addPage([200, 200]);
      page.drawRectangle({ x: 30, y: 120, width: 100, height: 30, color: rgb(0.05, 0.15, 0.35) });
      if (drawBar) {
        // Draw dark bar along right edge simulating wide-table clipping
        page.drawRectangle({ x: 196, y: 0, width: 4, height: 200, color: rgb(0, 0, 0) });
      }
      return Buffer.from(await doc.save({ useObjectStreams: false }));
    };

    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'w44-vdiff-'));
    try {
      const origPdf = path.join(tmp, 'orig.pdf');
      const samePdf = path.join(tmp, 'same.pdf');
      const clippedPdf = path.join(tmp, 'clipped.pdf');
      const outJson = path.join(tmp, 'diff.json');
      const outHtml = path.join(tmp, 'diff.html');

      const bOrig = await makePdf(false);
      fs.writeFileSync(origPdf, bOrig);
      fs.writeFileSync(samePdf, bOrig);
      fs.writeFileSync(clippedPdf, await makePdf(true));

      const okRes = VisualDiffQa.comparePdfVisualFidelity({ originalPdfPath: origPdf, remediatedPdfPath: samePdf, dpi: 72, outJsonPath: outJson, outHtmlPath: outHtml });
      expect(okRes.ok).toBe(true);
      expect(okRes.meanSsim).toBe(1);
      expect(okRes.clippedPages).toHaveLength(0);
      expect(okRes.advisoryOnly).toBe(true);
      expect(okRes.complianceClaim).toBe(false);
      expect(fs.existsSync(outJson)).toBe(true);
      const html = fs.readFileSync(outHtml, 'utf8');
      expect(html).toContain('Visual Page-Diff');
      expect(html).toContain('<th scope="col">');
      expect(html).not.toContain('innerHTML');

      const badRes = VisualDiffQa.comparePdfVisualFidelity({ originalPdfPath: origPdf, remediatedPdfPath: clippedPdf, dpi: 72 });
      expect(badRes.ok).toBe(false);
      expect(badRes.clippedPages.length).toBe(1);
      expect(badRes.clippedPages[0].sides).toContain('right');
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  }, 30000);
});
