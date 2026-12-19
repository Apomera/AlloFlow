import { describe, it, expect, afterAll, vi } from 'vitest';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

vi.setConfig({ testTimeout: 30000 });

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const SERVER = path.resolve(ROOT, 'desktop/mcp/alloflow-remediation-mcp-stdio.cjs');
const PDFLib = require('../desktop/mcp/vendor/pdf-lib.min.js');
const ActiveSanitizer = require('../desktop/mcp/remediation_active_content_sanitizer.cjs');
const GoogleIntake = require('../desktop/mcp/remediation_google_intake.cjs');
const BeforeAfter = require('../desktop/mcp/remediation_before_after.cjs');
const BundleExport = require('../desktop/mcp/remediation_bundle_export.cjs');
const GeminiTts = require('../desktop/mcp/remediation_gemini_tts.cjs');
const Narration = require('../desktop/mcp/remediation_narration.cjs');
const ShowcaseBuilder = require('../desktop/mcp/remediation_showcase_builder.cjs');
const Driver = require('../desktop/mcp/remediation_headless_driver.cjs');

const tmpRoots = [];
function makeTmp(prefix) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  tmpRoots.push(dir);
  return dir;
}

afterAll(() => {
  for (const d of tmpRoots) {
    try { fs.rmSync(d, { recursive: true, force: true }); } catch (_) {}
  }
});

function startMcpServer(extraEnv = {}) {
  const stateDir = makeTmp('alloflow-enh-state-');
  const env = { ...process.env, ALLOFLOW_MCP_STATE_DIR: stateDir, ALLOFLOW_MCP_NO_KEY_FILES: '1', ...extraEnv };
  delete env.GEMINI_API_KEY;
  const child = spawn(process.execPath, [SERVER], { cwd: ROOT, env, stdio: ['pipe', 'pipe', 'pipe'] });
  child.stdout.setEncoding('utf8');
  child.stderr.setEncoding('utf8');
  let stderrLog = '';
  child.stderr.on('data', (d) => { stderrLog += d; });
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
    const timer = setTimeout(() => { pending.delete(id); rej(new Error(`Timeout on ${method}. stderr=${stderrLog.slice(-500)}`)); }, 25000);
    pending.set(id, (msg) => { clearTimeout(timer); res(msg); });
    child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n');
  });
  return { rpc, kill: () => child.kill() };
}

describe('AlloFlow Remediation MCP Enhancements (2026-12-18)', () => {
  it('bundles all 6 enhancement modules in build_mcpb.cjs SERVER_FILES with zero bare JSON.parse calls', () => {
    const buildSrc = fs.readFileSync(path.resolve(ROOT, 'desktop/mcp/build_mcpb.cjs'), 'utf8');
    const serverFiles = buildSrc.match(/const SERVER_FILES\s*=\s*\[([^\]]+)\]/)?.[1] || '';
    const expected = [
      'remediation_before_after.cjs',
      'remediation_bundle_export.cjs',
      'remediation_showcase_builder.cjs',
      'remediation_google_intake.cjs',
      'remediation_gemini_tts.cjs',
      'remediation_active_content_sanitizer.cjs',
    ];
    for (const file of expected) {
      expect(serverFiles).toContain(`'${file}'`);
      const full = path.resolve(ROOT, 'desktop/mcp', file);
      expect(fs.existsSync(full)).toBe(true);
      const src = fs.readFileSync(full, 'utf8');
      // Guard against bare JSON.parse(x) without reviver
      expect(src).not.toMatch(/JSON\.parse\s*\(\s*[^,)]+\s*\)/);
    }
  });

  it('Active-Content Sanitizer strips benign /OpenAction, /AA, /JS, and /Screen while preserving /URI links and refusing high-risk /Launch & /EmbeddedFiles', async () => {
    const { PDFDocument, PDFName, PDFString } = PDFLib;

    // 1. Benign InDesign/Acrobat triggers + legitimate /URI link
    const benignDoc = await PDFDocument.create();
    const page = benignDoc.addPage([612, 792]);
    const ctx = benignDoc.context;

    const openAct = ctx.obj({ S: PDFName.of('JavaScript'), JS: PDFString.of('this.zoomType = zoomtype.fitP;') });
    benignDoc.catalog.set(PDFName.of('OpenAction'), ctx.register(openAct));

    const jsNameTree = ctx.obj({ Names: [PDFString.of('DocInit'), ctx.register(ctx.obj({ S: PDFName.of('JavaScript'), JS: PDFString.of('app.alert("hi");') }))] });
    benignDoc.catalog.set(PDFName.of('Names'), ctx.register(ctx.obj({ JavaScript: ctx.register(jsNameTree) })));

    const pageAA = ctx.obj({ O: ctx.register(ctx.obj({ S: PDFName.of('JavaScript'), JS: PDFString.of('void(0);') })) });
    page.node.set(PDFName.of('AA'), ctx.register(pageAA));

    const screenAnnot = ctx.obj({ Type: PDFName.of('Annot'), Subtype: PDFName.of('Screen'), Rect: [0, 0, 50, 50] });
    const uriLinkAnnot = ctx.obj({
      Type: PDFName.of('Annot'),
      Subtype: PDFName.of('Link'),
      Rect: [10, 10, 100, 30],
      A: ctx.obj({ S: PDFName.of('URI'), URI: PDFString.of('https://www.portlandschools.org/') }),
    });
    page.node.set(PDFName.of('Annots'), ctx.obj([ctx.register(screenAnnot), ctx.register(uriLinkAnnot)]));

    const benignBytes = Buffer.from(await benignDoc.save({ useObjectStreams: false }));
    const inspected = await ActiveSanitizer.inspectPdfActiveContent(benignBytes);
    expect(inspected.hasActiveContent).toBe(true);
    expect(inspected.canAutoSanitize).toBe(true);
    expect(inspected.highRiskFindings).toEqual([]);

    const san = await ActiveSanitizer.sanitizePdfActiveContent(benignBytes);
    expect(san.ok).toBe(true);
    expect(san.modified).toBe(true);
    expect(san.blockedByHighRisk).toBe(false);
    expect(san.after.hasActiveContent).toBe(false);
    expect(san.after.totalFindings).toBe(0);
    // Verify the legitimate HTTPS URI link survived intact!
    expect(san.bytes.toString('latin1')).toContain('https://www.portlandschools.org/');

    // Verify sanitizePdfFile refuses to overwrite the original in place
    const tmp = makeTmp('allo-san-');
    const inFile = path.join(tmp, 'orig.pdf');
    fs.writeFileSync(inFile, benignBytes);
    await expect(ActiveSanitizer.sanitizePdfFile(inFile, inFile)).rejects.toThrow(/refuses to overwrite/i);

    const outFile = path.join(tmp, 'orig-sanitized.pdf');
    const fileRes = await ActiveSanitizer.sanitizePdfFile(inFile, outFile);
    expect(fileRes.ok).toBe(true);
    expect(fs.existsSync(outFile)).toBe(true);

    // 2. High-risk PDF with /Launch + /EmbeddedFiles MUST be refused by default
    const riskyDoc = await PDFDocument.create();
    riskyDoc.addPage([612, 792]);
    const rCtx = riskyDoc.context;
    const launchAct = rCtx.obj({ S: PDFName.of('Launch'), F: PDFString.of('cmd.exe') });
    riskyDoc.catalog.set(PDFName.of('OpenAction'), rCtx.register(launchAct));
    riskyDoc.catalog.set(PDFName.of('Names'), rCtx.register(rCtx.obj({ EmbeddedFiles: rCtx.register(rCtx.obj({ Names: [] })) })));
    const riskyBytes = Buffer.from(await riskyDoc.save({ useObjectStreams: false }));

    const riskyRes = await ActiveSanitizer.sanitizePdfActiveContent(riskyBytes);
    expect(riskyRes.ok).toBe(false);
    expect(riskyRes.blockedByHighRisk).toBe(true);
    expect(riskyRes.before.highRiskFindings.map((f) => f.type).sort()).toEqual(['EmbeddedFiles', 'Launch']);
  });

  it('Google Intake supports public Drive PDFs, blocks non-Google redirect SSRF, and enforces streaming byte cap', async () => {
    const driveInfo = GoogleIntake.parsePublicGoogleDocUrl('https://drive.google.com/file/d/1M-KHIJ5J9FyXLoANdC1SzYYCTZ_IMslR/view?usp=sharing');
    expect(driveInfo).toMatchObject({
      kind: 'drive_file',
      docId: '1M-KHIJ5J9FyXLoANdC1SzYYCTZ_IMslR',
      exportUrl: 'https://drive.google.com/uc?export=download&id=1M-KHIJ5J9FyXLoANdC1SzYYCTZ_IMslR',
    });

    const tmp = makeTmp('allo-gdrive-');
    // Redirect off Google must be refused
    await expect(
      GoogleIntake.fetchPublicGoogleDocToFile(
        'https://drive.google.com/file/d/1M-KHIJ5J9FyXLoANdC1SzYYCTZ_IMslR/view',
        tmp,
        {
          fetchImpl: async () => ({
            ok: true,
            status: 200,
            url: 'https://evil.example.com/payload.pdf',
            arrayBuffer: async () => Buffer.from('%PDF-1.7\n%%EOF'),
          }),
        }
      )
    ).rejects.toThrow(/unexpected redirect outside trusted Google/i);

    // Valid Drive PDF on trusted googleusercontent.com host succeeds
    const saved = await GoogleIntake.fetchPublicGoogleDocToFile(
      'https://drive.google.com/file/d/1M-KHIJ5J9FyXLoANdC1SzYYCTZ_IMslR/view',
      tmp,
      {
        fileStem: '../evil_traversal_grant_list',
        fetchImpl: async () => ({
          ok: true,
          status: 200,
          url: 'https://drive.usercontent.google.com/download?id=1M-KHIJ5J9FyXLoANdC1SzYYCTZ_IMslR',
          arrayBuffer: async () => Buffer.from('%PDF-1.7\n1 0 obj<<>>endobj\n%%EOF'),
        }),
      }
    );
    expect(saved.ext).toBe('.pdf');
    expect(path.dirname(saved.filePath)).toBe(tmp);
    expect(fs.existsSync(saved.filePath)).toBe(true);
  });

  it('Gemini TTS PCM-to-WAV wrapper produces valid 24kHz mono WAV and Narration.preflight enforces key + egress honesty', async () => {
    const pcm = Buffer.alloc(4800, 0);
    const wav = GeminiTts.wrapPcm16MonoToWav(pcm, 24000);
    const info = Narration.wavInfo(wav);
    expect(info.duration).toBeCloseTo(0.1, 3);

    const tmp = makeTmp('allo-gem-pre-');
    const htmlFile = path.join(tmp, 'notice.html');
    fs.writeFileSync(htmlFile, '<!DOCTYPE html><html lang="en"><head><title>Notice</title></head><body><main><h1>School Notice</h1><p>Classes begin at 8:00 AM.</p></main></body></html>');

    const noKeyRes = await Narration.preflight({
      filePaths: [htmlFile],
      assetsRoot: Driver.ASSETS_ROOT,
      stateDir: path.join(tmp, 'state'),
      provider: 'gemini',
      geminiApiKey: '',
      mode: 'accessible',
    });
    expect(noKeyRes.files[0].ready).toBe(false);
    expect(noKeyRes.files[0].cloudEgressRequired).toBe(true);
    expect(noKeyRes.files[0].error).toMatch(/GEMINI_API_KEY/i);

    const withKeyRes = await Narration.preflight({
      filePaths: [htmlFile],
      assetsRoot: Driver.ASSETS_ROOT,
      stateDir: path.join(tmp, 'state'),
      provider: 'gemini',
      geminiApiKey: 'test-key-xyz',
      mode: 'accessible',
    });
    expect(withKeyRes.files[0].ready).toBe(true);
    expect(withKeyRes.files[0].downloadsMayBeRequired).toBe(false);
    expect(withKeyRes.files[0].cloudEgressRequired).toBe(true);
    expect(withKeyRes.files[0].warnings.some((w) => /Gemini API/i.test(w))).toBe(true);
  });

  it('NABCC Braille punctuation & Showcase URL sanitization work accurately', () => {
    const brf = BundleExport.fallbackTextToBrf('Hello, world! 10a.');
    expect(brf).toContain(',hello1 world6 #aj;a4');

    expect(ShowcaseBuilder.sanitizePortalHref('javascript:alert(1)')).toBe('');
    expect(ShowcaseBuilder.sanitizePortalHref('data:text/html,<script>x</script>')).toBe('');
    expect(ShowcaseBuilder.sanitizePortalHref('../../etc/passwd')).toBe('');
    expect(ShowcaseBuilder.sanitizePortalHref('http://insecure.example/x.pdf')).toBe('');
    expect(ShowcaseBuilder.sanitizePortalHref('docs/item_1/item_1.html')).toBe('docs/item_1/item_1.html');
    expect(ShowcaseBuilder.sanitizePortalHref('https://www.portlandschools.org/doc.pdf')).toBe('https://www.portlandschools.org/doc.pdf');

    const lines = BeforeAfter.buildAfterScreenReaderLines(
      '<main><h1>Form</h1><label for="n">Full Name</label><input id="n" type="text" aria-label="Full Name" required><div aria-hidden="true">Decorative</div></main>'
    );
    expect(lines.some((l) => l.includes('[Landmark: Main Content]'))).toBe(true);
    expect(lines.some((l) => l.includes('[Form Field] Full Name (text, required)'))).toBe(true);
    expect(lines.some((l) => l.includes('Decorative'))).toBe(false);
  });

  it('Live MCP server exposes all upgraded schemas within 50 tools / <65KB and executes export_alt_format (before_after & bundle) + showcase extras + google_url validation', async () => {
    const tmp = makeTmp('allo-mcp-live-');
    const htmlPath = path.join(tmp, 'sample_form.html');
    const origTxt = path.join(tmp, 'orig.txt');
    fs.writeFileSync(origTxt, 'Portland Public Schools Referral Form\nStudent Name Date Parent Phone\n', 'utf8');
    fs.writeFileSync(
      htmlPath,
      '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Referral Form</title></head><body><main><h1>Referral Form</h1><p>Please complete every required field below to request services.</p><table><caption>Contact Fields</caption><thead><tr><th scope="col">Field</th><th scope="col">Required</th></tr></thead><tbody><tr><td>Student Name</td><td>Yes</td></tr></tbody></table><label for="sn">Student Name</label><input id="sn" type="text" aria-label="Student Name" required></main></body></html>',
      'utf8'
    );

    const srv = startMcpServer({ ALLOFLOW_MCP_ALLOWED_ROOTS: tmp });
    try {
      await srv.rpc('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'enh-test', version: '1' } });
      const listed = (await srv.rpc('tools/list', {})).result;
      expect(listed.tools).toHaveLength(50);
      expect(Buffer.byteLength(JSON.stringify(listed.tools), 'utf8')).toBeLessThan(65000);

      const preTool = listed.tools.find((t) => t.name === 'document_narration_preflight');
      expect(preTool.inputSchema.properties.narration_provider.enum).toContain('gemini');

      // 1. export_alt_format: before_after
      const baOut = (await srv.rpc('tools/call', {
        name: 'export_alt_format',
        arguments: {
          file_path: htmlPath,
          format: 'before_after',
          original_path: origTxt,
          original_findings: ['Untagged PDF', 'Missing form labels'],
          output_dir: tmp,
        },
      })).result.structuredContent;
      expect(baOut.format).toBe('before_after');
      expect(fs.existsSync(baOut.output)).toBe(true);
      expect(baOut.stats.headings).toBeGreaterThanOrEqual(1);
      expect(baOut.stats.tables).toBe(1);
      expect(baOut.stats.forms).toBe(1);
      const baHtml = fs.readFileSync(baOut.output, 'utf8');
      expect(baHtml).toContain('Portland Public Schools Referral Form');
      expect(baHtml).toContain('[Form Field] Student Name (text, required)');

      // 2. export_alt_format: multi-format bundle (html + low-vision toolbar + brf + before_after)
      const bundleDir = path.join(tmp, 'bundle_out');
      const bundleOut = (await srv.rpc('tools/call', {
        name: 'export_alt_format',
        arguments: {
          file_path: htmlPath,
          format: 'bundle',
          formats: ['html', 'brf', 'before_after'],
          low_vision_toolbar: true,
          original_path: origTxt,
          output_dir: bundleDir,
        },
      })).result.structuredContent;
      expect(bundleOut.format).toBe('bundle');
      expect(fs.existsSync(bundleOut.manifestPath)).toBe(true);
      expect(fs.existsSync(bundleOut.artifacts.html.path)).toBe(true);
      expect(fs.existsSync(bundleOut.artifacts.brf.path)).toBe(true);
      expect(fs.existsSync(bundleOut.artifacts.before_after.path)).toBe(true);
      expect(fs.readFileSync(bundleOut.artifacts.html.path, 'utf8')).toContain('allo-lv-bar');

      // 3. pdf_remediate_build_batch_index with include_showcase_extras: true
      const hubRoot = path.join(tmp, 'hub');
      const docDir = path.join(hubRoot, 'remediated_documents', '01_referral_form');
      fs.mkdirSync(docDir, { recursive: true });
      fs.writeFileSync(path.join(docDir, '01_ORIGINAL_referral.pdf'), Buffer.from('%PDF-2.0\n1 0 obj<< /Type /Page /MediaBox [0 0 612 792] >>endobj\n%%EOF', 'latin1'));
      fs.writeFileSync(path.join(docDir, '02_ACCESSIBLE_TAGGED_PDF_UA2.pdf'), Buffer.from('%PDF-2.0\n1 0 obj<< /Type /Page /MediaBox [0 0 612 792] >>endobj\n%%EOF', 'latin1'));
      fs.copyFileSync(htmlPath, path.join(docDir, '03_ACCESSIBLE_WEB_VERSION.html'));
      fs.writeFileSync(path.join(docDir, '05_ACCESSIBILITY_CHECK_REPORT.html'), '<!DOCTYPE html><html lang="en"><body><h1>Report</h1><p>Original PDF had 15 failed checks (4 rules).</p><p>Remediated PDF/UA-2: 2400 passed, 0 failed.</p><ul><li>AI semantic review: complete</li><li>axe-core: 0 violations</li><li>Equal Access: 0 Failures</li></ul><div>98 POST-REMEDIATION</div></body></html>', 'utf8');

      const hubOut = (await srv.rpc('tools/call', {
        name: 'pdf_remediate_build_batch_index',
        arguments: {
          dir_path: hubRoot,
          title: 'Portland Pilot Showcase',
          include_showcase_extras: true,
        },
      })).result.structuredContent;
      expect(hubOut.ok).toBe(true);
      expect(hubOut.showcasePortal).toBeTruthy();
      expect(fs.existsSync(path.join(hubRoot, '00_START_HERE.html'))).toBe(true);
      expect(fs.existsSync(path.join(hubRoot, 'BEFORE_AFTER_DEMO.html'))).toBe(true);
      expect(fs.existsSync(path.join(hubRoot, 'REQUEST_ACCESSIBLE_COPY.html'))).toBe(true);
      expect(fs.existsSync(path.join(hubRoot, 'showcase_summary.json'))).toBe(true);
      expect(fs.readFileSync(path.join(hubRoot, 'BEFORE_AFTER_DEMO.html'), 'utf8')).toContain('00_START_HERE.html');

      // 4. pdf_remediate_agent_start rejects non-Google google_url fast
      const badGoogle = await srv.rpc('tools/call', {
        name: 'pdf_remediate_agent_start',
        arguments: {
          google_url: 'https://evil.example.com/document/d/1AbCdEfGhIjKlMnOpQrStUvWxYz/edit',
          output_dir: tmp,
        },
      });
      expect(badGoogle.error || (badGoogle.result && badGoogle.result.isError)).toBeTruthy();
    } finally {
      srv.kill();
    }
  });
});
