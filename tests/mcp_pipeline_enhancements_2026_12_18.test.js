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

function startMcpServer(extraEnv = {}, requestTimeoutMs = 25000) {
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
    const timer = setTimeout(() => { pending.delete(id); rej(new Error(`Timeout on ${method}. stderr=${stderrLog.slice(-500)}`)); }, requestTimeoutMs);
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

  it.skipIf(!Driver.resolveChromium().installed)('retains original PDF evidence in standalone and bundled simulated reading previews', async () => {
    const tmp = makeTmp('allo-comparison-live-');
    const file_path = path.join(tmp, 'after.html');
    const original_path = path.join(tmp, 'original.pdf');
    const scan = path.join(tmp, 'scanned.pdf');
    fs.writeFileSync(file_path, '<!doctype html><html lang="en"><body><h1>After</h1><p>New reading</p></body></html>');
    const source = await PDFLib.PDFDocument.create();
    const page = source.addPage([612, 792]);
    page.drawText('Orchid marker 127 appears in this synthetic source document.', { x: 45, y: 670, size: 12 });
    page.drawText('Students take notes about the weather in the school garden.', { x: 45, y: 646, size: 12 });
    fs.writeFileSync(original_path, await source.save());
    const imageOnly = await PDFLib.PDFDocument.create();
    imageOnly.addPage([612, 792]).drawRectangle({ x: 0, y: 0, width: 612, height: 792, color: PDFLib.rgb(0.9, 0.9, 0.9) });
    fs.writeFileSync(scan, await imageOnly.save());
    const srv = startMcpServer({ ALLOFLOW_MCP_ALLOWED_ROOTS: tmp }, 120000);
    try {
      await srv.rpc('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'preview-test', version: '1' } });
      const preview = async (format, original) => {
        const reply = await srv.rpc('tools/call', {
          name: 'export_alt_format', arguments: { file_path, original_path: original, format, formats: ['before_after'] },
        });
        expect(reply.error).toBeUndefined();
        expect(reply.result.isError, JSON.stringify(reply.result.content?.[0]).slice(0, 250)).not.toBe(true);
        const result = reply.result.structuredContent;
        return format === 'bundle' ? result.artifacts.before_after : result;
      };
      for (const format of ['before_after', 'bundle']) {
        const report = await preview(format, original_path);
        expect(report).toMatchObject({ originalStatus: 'readable', simulated: true });
        const text = fs.readFileSync(report.path || report.output, 'utf8');
        expect(text).toContain('Orchid marker 127');
        expect(text).not.toMatch(/Blank \/ Image-Only|Untagged or flat/);
      }
      const direct = await srv.rpc('tools/call', { name: 'extract_document_text', arguments: { file_path: original_path } });
      expect(direct.result?.structuredContent?.text, JSON.stringify(direct).slice(0, 1000)).toContain('Orchid marker 127');
      const scanned = await preview('before_after', scan);
      expect(scanned).toMatchObject({ originalStatus: 'image-only', reviewRequired: true });
      expect(fs.readFileSync(scanned.output, 'utf8')).toContain('appears to be a scan');
    } finally {
      srv.kill();
    }
  }, 400000);

  it('keeps bundle previews side-effect free and agrees with the individual reading and Braille exports', async () => {
    const tmp = makeTmp('allo-bundle-live-');
    const file_path = path.join(tmp, 'notice.html');
    const html = '<!doctype html><html lang="es"><head><meta charset="utf-8"><title>School</title></head>' +
      '<body><main><h1>School</h1><p>El año escolar comienza el próximo sábado. El niño trajo una piña.</p></main></body></html>';
    fs.writeFileSync(file_path, html);
    const srv = startMcpServer({ ALLOFLOW_MCP_ALLOWED_ROOTS: tmp });
    try {
      await srv.rpc('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'bundle-test', version: '1' } });
      const call = async (format, args = {}) => {
        const reply = await srv.rpc('tools/call', { name: 'export_alt_format', arguments: { file_path, format, ...args } });
        expect(reply.error).toBeUndefined();
        expect(reply.result.isError, JSON.stringify(reply.result.content?.[0]).slice(0, 250)).not.toBe(true);
        return reply.result.structuredContent;
      };
      const output_dir = path.join(tmp, 'preview', 'nested');
      const prior = fs.readdirSync(tmp);
      const preview = await call('bundle', { dry_run: true, output_dir });
      expect(preview).toMatchObject({ dryRun: true, output: null, artifacts: {} });
      expect(fs.readdirSync(tmp)).toEqual(prior);
      const original_path = path.join(tmp, 'original.txt');
      fs.writeFileSync(original_path, 'Synthetic original notice');
      const brf = await call('brf');
      const before = await call('before_after', { original_path });
      const result = await call('bundle', { formats: ['html', 'before_after', 'brf'], original_path, low_vision_toolbar: true });
      expect(fs.readFileSync(file_path, 'utf8')).toBe(html);
      expect(result.artifacts.brf.path).not.toBe(brf.output);
      expect(result.artifacts.brf.diacriticsSimplified).toBe(5);
      expect(result.artifacts.brf.warnings).toEqual(brf.warnings);
      expect(result.artifacts.brf.deliveryStatus).toEqual(brf.deliveryStatus);
      expect(result.artifacts.before_after.originalStatus).toEqual(before.originalStatus);
      expect(before.originalStatus).toEqual('readable');
      expect(fs.readFileSync(result.artifacts.before_after.path, 'utf8')).toContain('Synthetic original notice');
      const manifest = JSON.parse(fs.readFileSync(result.manifestPath, 'utf8'));
      expect(manifest.warnings).toEqual(result.warnings);
      expect(manifest.reviewRequired).toBe(true);
      expect(manifest.deliveryStatus).toEqual('review-required');
      const absent = await call('before_after');
      expect(absent).toMatchObject({ originalStatus: 'not-provided', simulated: true, reviewRequired: true });
      expect(fs.readFileSync(absent.output, 'utf8')).not.toContain('Blank / Image-Only');
    } finally {
      srv.kill();
    }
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

      // 2. export_alt_format: multi-format bundle (html + large_print + low-vision toolbar + brf + before_after)
      const bundleDir = path.join(tmp, 'bundle_out');
      const bundleOut = (await srv.rpc('tools/call', {
        name: 'export_alt_format',
        arguments: {
          file_path: htmlPath,
          format: 'bundle',
          formats: ['html', 'large_print', 'brf', 'before_after'],
          low_vision_toolbar: true,
          original_path: origTxt,
          output_dir: bundleDir,
        },
      })).result.structuredContent;
      expect(bundleOut.format).toBe('bundle');
      expect(fs.existsSync(bundleOut.manifestPath)).toBe(true);
      expect(fs.existsSync(bundleOut.artifacts.html.path)).toBe(true);
      expect(fs.existsSync(bundleOut.artifacts.large_print.path)).toBe(true);
      expect(bundleOut.artifacts.large_print.standard).toBe('APH/ACB-Large-Print-18pt');
      expect(fs.existsSync(bundleOut.artifacts.brf.path)).toBe(true);
      expect(fs.existsSync(bundleOut.artifacts.before_after.path)).toBe(true);
      const htmlWithLv = fs.readFileSync(bundleOut.artifacts.html.path, 'utf8');
      expect(htmlWithLv).toContain('allo-lv-bar');
      expect(htmlWithLv).toContain('body.allo-theme-yob :is(main,');
      expect(fs.readFileSync(bundleOut.artifacts.large_print.path, 'utf8')).toContain('data-allo-large-print="1"');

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

  it('Braille text extraction preserves image alt/MathML, BeforeAfter announces inline media/links/figures/short labels, and polishAccessibleHtml fixes RTL, duplicate IDs, contacts, and heading skips', () => {
    const AccessibleHtmlEdit = require('../desktop/mcp/accessible_html_edit.cjs');

    // 1. Braille fallback text preserves image alt text, math alttext, and numeric entities
    const brfText = BundleExport.htmlToPlainTextForBraille(
      '<main><h1>Physics&#8212;Lab</h1><figure><img src="a.png" alt="Bar chart of velocity"><figcaption>Fig 1</figcaption></figure><p>Equation: <math alttext="F equals m times a"><mi>F</mi><mo>=</mo><mi>m</mi><mi>a</mi></math></p></main>'
    );
    expect(brfText).toContain('Physics—Lab');
    expect(brfText).toContain('[Image: Bar chart of velocity]');
    expect(brfText).toContain('[Math: F equals m times a]');

    // 2. Before/After screen-reader lines announce header, figure/figcaption, inline img/math/link inside <p>, and short totals
    const srHtml = '<header><h1>Budget</h1></header><main><figure><img src="x.png" alt="Enrollment curve"><figcaption>2020-2026 Trend</figcaption></figure><p>$42,500</p><p>Visit <a href="https://www.portlandschools.org">PPS Home</a> for <math alttext="x squared"><msup><mi>x</mi><mn>2</mn></msup></math>.</p></main>';
    const srLines = BeforeAfter.buildAfterScreenReaderLines(srHtml);
    expect(srLines.some((l) => l.includes('[Landmark: Banner]'))).toBe(true);
    expect(srLines.some((l) => l.includes('[Graphic] Enrollment curve'))).toBe(true);
    expect(srLines.some((l) => l.includes('[Figure Caption] 2020-2026 Trend'))).toBe(true);
    expect(srLines.some((l) => l.includes('[Paragraph] $42,500'))).toBe(true);
    expect(srLines.some((l) => l.includes('[Link] PPS Home'))).toBe(true);
    expect(srLines.some((l) => l.includes('[Math Formula /AF] x squared'))).toBe(true);
    const fullBa = BeforeAfter.generateBeforeAfterHtml({ title: 'Budget', remediatedHtml: srHtml });
    expect(fullBa).toContain('<meta name="robots" content="noindex, nofollow">');
    expect(fullBa).toContain('1 Link');

    // 3. polishAccessibleHtml deterministically repairs unmarked RTL, duplicate IDs, plain-text contacts, and heading skips
    const rawHtml = `<!DOCTYPE html><html lang="en"><head><title>Notice</title></head><body><main>
      <h1 id="sec">School Notice</h1>
      <h4 id="sec">Contact Information</h4>
      <p>Call (207) 874-8100 or email info@portlandschools.org for help.</p>
      <p>Code sample: <code>(207) 555-0199 test@example.com</code></p>
      <p>مرحبا بكم في مدارس بورتلاند العامة</p>
    </main></body></html>`;
    const polished = AccessibleHtmlEdit.polishAccessibleHtml(rawHtml, { normalizeHeadingSkips: true }, DOMParser);
    expect(polished.ok).toBe(true);
    expect(polished.stats).toMatchObject({
      rtlBlocksTagged: 1,
      duplicateIdsFixed: 1,
      phoneLinksAdded: 1,
      emailLinksAdded: 1,
      headingSkipsFixed: 1,
    });
    expect(polished.html).toContain('id="sec-2"');
    expect(polished.html).toContain('<h2 id="sec-2">Contact Information</h2>');
    expect(polished.html).toContain('href="tel:+12078748100"');
    expect(polished.html).toContain('href="mailto:info@portlandschools.org"');
    expect(polished.html).toContain('<code>(207) 555-0199 test@example.com</code>');
    expect(polished.html).toMatch(/<p[^>]*dir="rtl"[^>]*lang="ar"|<p[^>]*lang="ar"[^>]*dir="rtl"/);
  });

  it('AXTree dry-run catches empty links, unnamed buttons, missing main, and unlabeled duplicate nav landmarks; Batch Review Hub links Braille, Large Print, Screen-Reader Diff, and Markdown without double-counting', () => {
    const AxDryRun = require('../desktop/mcp/accessibility_tree_speech_dryrun.cjs');
    const BatchIndex = require('../desktop/mcp/remediation_batch_index.cjs');

    // 1. AXTree checks for empty links, unnamed buttons, missing <main>, and duplicate/unnamed <nav> landmarks
    const badAx = [
      { nodeId: '1', role: { value: 'RootWebArea' }, name: { value: 'Portal' }, childIds: ['2', '3', '4', '5', '6', '7', '8', '9', '10'] },
      { nodeId: '2', role: { value: 'heading' }, name: { value: 'District Portal' }, properties: [{ name: 'level', value: { value: 1 } }] },
      { nodeId: '3', role: { value: 'navigation' }, name: { value: '' } },
      { nodeId: '4', role: { value: 'navigation' }, name: { value: 'Menu' } },
      { nodeId: '5', role: { value: 'link' }, name: { value: '' } },
      { nodeId: '6', role: { value: 'button' }, name: { value: '' } },
      { nodeId: '7', role: { value: 'button' }, name: { value: 'Submit' } },
      { nodeId: '8', role: { value: 'paragraph' }, name: { value: 'Info' } },
      { nodeId: '9', role: { value: 'paragraph' }, name: { value: 'More' } },
      { nodeId: '10', role: { value: 'paragraph' }, name: { value: 'End' } },
    ];
    const axBadRep = AxDryRun.analyzeAccessibilityTree(badAx, {});
    expect(axBadRep.status).toBe('failed');
    const badCodes = axBadRep.findings.map((f) => f.code);
    expect(badCodes).toContain('empty-link-name');
    expect(badCodes).toContain('unlabeled-button');
    expect(badCodes).toContain('missing-main-landmark');
    expect(badCodes).toContain('unlabeled-multiple-nav-landmarks');
    expect(axBadRep.axSummary).toMatchObject({
      emptyLinkCount: 1,
      buttonCount: 2,
      unlabeledButtonCount: 1,
      navLandmarkCount: 2,
    });

    // Clean tree with distinct nav labels, main landmark, named links/buttons passes cleanly
    const goodAx = [
      { nodeId: '1', role: { value: 'RootWebArea' }, name: { value: 'Portal' }, childIds: ['2', '3', '4'] },
      { nodeId: '2', role: { value: 'navigation' }, name: { value: 'Primary navigation' } },
      { nodeId: '3', role: { value: 'navigation' }, name: { value: 'Footer navigation' } },
      { nodeId: '4', role: { value: 'main' }, name: { value: '' }, childIds: ['5', '6', '7'] },
      { nodeId: '5', role: { value: 'heading' }, name: { value: 'District Portal' }, properties: [{ name: 'level', value: { value: 1 } }] },
      { nodeId: '6', role: { value: 'link' }, name: { value: 'Read Board Policy' } },
      { nodeId: '7', role: { value: 'button' }, name: { value: 'Print Document' } },
    ];
    const axGoodRep = AxDryRun.analyzeAccessibilityTree(goodAx, {});
    expect(axGoodRep.status).toBe('passed');
    expect(axGoodRep.failCount).toBe(0);
    expect(axGoodRep.warnCount).toBe(0);

    // 2. Batch Review Hub discovers & links Braille (.brf), Large Print, Screen-Reader Diff, and Markdown cleanly in a flat folder
    const flatDir = makeTmp('allo-hub-alt-');
    const miniPdf = Buffer.from('%PDF-2.0\n1 0 obj<< /Type /Page /MediaBox [0 0 612 792] >>endobj\n%%EOF', 'latin1');
    fs.writeFileSync(path.join(flatDir, 'notice.pdf'), miniPdf);
    fs.writeFileSync(path.join(flatDir, 'notice-tagged.pdf'), miniPdf);
    fs.writeFileSync(path.join(flatDir, 'notice-accessible.html'), '<!DOCTYPE html><html lang="en"><head><title>Family Notice</title></head><body><main><h1>Family Notice</h1></main></body></html>', 'utf8');
    fs.writeFileSync(path.join(flatDir, 'notice-report.html'), '<!DOCTYPE html><html lang="en"><body><h1>Report</h1><p>Original PDF had 8 failed checks (2 rules).</p><p>Remediated PDF/UA-2: 1200 passed, 0 failed.</p><ul><li>AI semantic review: complete</li><li>axe-core: 0 violations</li><li>Equal Access: 0 Failures</li></ul><div>99 POST-REMEDIATION</div></body></html>', 'utf8');
    fs.writeFileSync(path.join(flatDir, 'notice.brf'), ',family ,notice\n', 'utf8');
    fs.writeFileSync(path.join(flatDir, 'notice_large_print.html'), '<!DOCTYPE html><html lang="en"><body data-allo-large-print="1"><h1>Family Notice</h1></body></html>', 'utf8');
    fs.writeFileSync(path.join(flatDir, 'notice_before_after.html'), '<!DOCTYPE html><html lang="en"><body><h1>Before & After</h1></body></html>', 'utf8');
    fs.writeFileSync(path.join(flatDir, 'notice.md'), '# Family Notice\n', 'utf8');

    const built = BatchIndex.buildBatchReviewIndex({ dirPath: flatDir, title: 'Alternate Formats Hub' });
    expect(built.ok).toBe(true);
    expect(built.brokenLinksCount).toBe(0);
    expect(built.summary.totalDocs).toBe(1); // zero duplicate rows from companion alt-format files
    const hubHtml = fs.readFileSync(built.startHerePath, 'utf8');
    expect(hubHtml).toContain('<meta name="referrer" content="no-referrer">');
    expect(hubHtml).toContain('id="reset-filters-btn"');
    expect(hubHtml).toContain('href="notice_large_print.html">Large Print<span class="sr-only"> — ');
    expect(hubHtml).toContain('href="notice.brf">Braille (.brf)<span class="sr-only"> — ');
    expect(hubHtml).toContain('href="notice_before_after.html">Screen-Reader Diff<span class="sr-only"> — ');
    expect(hubHtml).toContain('href="notice.md">Markdown<span class="sr-only"> — ');
  });

  it('FactReview handles colspan/rowspan budget tables, catches HTTP host mismatches, excludes injected chrome, and Playwright EPUB audit loads local sanitized CSS for contrast checking', async () => {
    const FactReview = require('../desktop/mcp/fact_review_core.cjs');
    const EpubValidation = require('../desktop/mcp/remediation_epub_validation.cjs');
    const ZipWriter = require('../desktop/mcp/zip_writer.cjs');

    // 1. FactReview 2D colspan/rowspan table arithmetic + HTTP visible URL mismatch + chrome exclusion
    const docHtml = `<!DOCTYPE html><html lang="en"><body>
      <div id="allo-lv-bar" data-allo-low-vision-bar="1">Low Vision Controls $9999</div>
      <nav data-allo-lang-switcher="1">Language Switcher</nav>
      <table>
        <thead><tr><th>Code</th><th>Department</th><th>Budget</th></tr></thead>
        <tbody>
          <tr><td rowspan="2">100</td><td>Elementary</td><td>$250</td></tr>
          <tr><td>Middle</td><td>$350</td></tr>
          <tr><th colspan="2">Total</th><td>$900</td></tr>
        </tbody>
      </table>
      <table>
        <thead><tr><th>Group</th><th>Item</th><th>Count</th></tr></thead>
        <tbody>
          <tr><td rowspan="2">STEM</td><td>Physics</td><td>12</td></tr>
          <tr><td>Chemistry</td><td>18</td></tr>
          <tr><th colspan="2">Total</th><td>30</td></tr>
        </tbody>
      </table>
      <p>Apply at <a href="https://wrong-district.example.org/apply">https://www.portlandschools.org/apply</a>.</p>
    </body></html>`;
    const parsed = new DOMParser().parseFromString(docHtml, 'text/html');
    const prose = FactReview.extractVisibleProse(parsed);
    expect(prose).not.toContain('Low Vision Controls');
    expect(prose).not.toContain('Language Switcher');

    const flags = FactReview.runDeterministicFactChecks(parsed);
    // Catches the wrong $900 colspan total (250 + 350 = 600), ignores the accurate 30 rowspan total, and catches the HTTP host mismatch
    expect(flags.some((f) => f.basis === 'arithmetic-check' && /600/.test(f.reason) && /900/.test(f.reason))).toBe(true);
    expect(flags.some((f) => /30/.test(f.reason) && /12/.test(f.reason))).toBe(false);
    expect(flags.some((f) => f.basis === 'arithmetic-check' && /portlandschools\.org/.test(f.reason) && /wrong-district\.example\.org/.test(f.reason))).toBe(true);

    // 2. Playwright axe EPUB fallback loads local sanitized EPUB CSS so color-contrast is checked on real chapter styles
    const chrome = Driver.resolveChromium();
    if (chrome && chrome.installed) {
      const tmp = makeTmp('allo-epub-css-');
      const epubPath = path.join(tmp, 'low_contrast.epub');
      const reportOut = path.join(tmp, 'report.json');
      const epubBytes = ZipWriter.makeZip([
        { name: 'mimetype', data: 'application/epub+zip', compress: false },
        { name: 'META-INF/container.xml', data: '<?xml version="1.0"?><container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles></container>' },
        { name: 'OEBPS/content.opf', data: '<?xml version="1.0"?><package xmlns="http://www.idpf.org/2007/opf" version="3.0"><manifest><item id="c1" href="text/ch1.xhtml" media-type="application/xhtml+xml"/><item id="s1" href="styles/theme.css" media-type="text/css"/></manifest><spine><itemref idref="c1"/></spine></package>' },
        { name: 'OEBPS/styles/theme.css', data: '@import url("https://evil.example/track.css"); body { background: #ffffff; color: #d8d8d8; }' },
        { name: 'OEBPS/text/ch1.xhtml', data: '<?xml version="1.0" encoding="utf-8"?><html xmlns="http://www.w3.org/1999/xhtml" lang="en"><head><title>Contrast Chapter</title><link rel="stylesheet" href="../styles/theme.css"/></head><body><main><h1>Low Contrast Heading</h1><p>This text is light gray on white via linked EPUB stylesheet.</p></main></body></html>' },
      ]);
      fs.writeFileSync(epubPath, epubBytes);
      const rep = await EpubValidation.runPlaywrightAxeEpubAudit({
        epubPath,
        resolveChromium: Driver.resolveChromium,
        outPath: reportOut,
      });
      expect(rep.status).toBe('failed');
      const savedRep = JSON.parse(fs.readFileSync(reportOut, 'utf8'));
      const vioIds = savedRep.documents.flatMap((d) => d.violations.map((v) => v.id));
      expect(vioIds).toContain('color-contrast');
    }
  }, 45000);

  it('PDF annotations preserve Khmer/Arabic/soft-hyphen words & isolate multi-column sticky notes; Khmer page numbers & UA-2 partial/colour cues behave accurately', () => {
    const PdfAnnots = require('../desktop/mcp/pdf_annotations.cjs');
    const NarPlan = require('../desktop/mcp/remediation_narration_plan.cjs');
    const Verification = require('../desktop/mcp/remediation_verification.cjs');

    // 1. keyWords & matchToOutline preserve Khmer combining marks, Arabic harakat, and soft-hyphenated words
    expect(PdfAnnots.keyWords('ខ្មែរ')).toEqual(['ខ្មែរ']);
    expect(PdfAnnots.keyWords('مَدَارِس')).toEqual(['مدارس']);
    expect(PdfAnnots.keyWords('ac\u00ADces\u00ADsi\u00ADble')).toEqual(['accessible']);
    const outline = [
      { id: 'p-km', kind: 'paragraph', text: 'ព័ត៌មានជាភាសា ខ្មែរ សម្រាប់គ្រួសារ' },
      { id: 'p-ar', kind: 'paragraph', text: 'إشعار مدارس بورتلاند العامة' },
      { id: 'p-en', kind: 'paragraph', text: 'District accessible document guide' },
    ];
    expect(PdfAnnots.matchToOutline('ភាសា ខ្មែរ', outline)?.id).toBe('p-km');
    expect(PdfAnnots.matchToOutline('مَدَارِس بورتلاند', outline)?.id).toBe('p-ar');
    expect(PdfAnnots.matchToOutline('ac\u00ADces\u00ADsi\u00ADble document', outline)?.id).toBe('p-en');

    // 2. Multi-column sticky note isolates right-column text without bleeding left column
    const annots = [{ page: 1, pageW: 612, pageH: 792, rect: [350, 680, 370, 700] }];
    const reading = {
      pages: [{
        pageNum: 1, pageW: 612, pageH: 792,
        words: [
          { t: 'Left', x0: 60, x1: 95, y0: 96, y1: 108 },
          { t: 'Column', x0: 100, x1: 150, y0: 96, y1: 108 },
          { t: 'Right', x0: 340, x1: 375, y0: 96, y1: 108 },
          { t: 'Column', x0: 380, x1: 430, y0: 96, y1: 108 },
        ],
      }],
    };
    expect(PdfAnnots.fillFromScanReading(annots, reading)).toBe(1);
    expect(annots[0].nearText).toBe('Right Column');

    // 3. Khmer printed page numbers (១, ២, ៣) are recognized as page furniture in assessSourceCoverage
    const kmPages = [
      { pageNum: 1, text: 'សាលារៀន ផតឡែន ព័ត៌មានគ្រួសារ ១' },
      { pageNum: 2, text: 'កាលវិភាគ ថ្នាក់រៀន ឆ្នាំសិក្សា ២' },
      { pageNum: 3, text: 'ការចុះឈ្មោះ សិស្សថ្មី ប្រចាំឆ្នាំ ៣' },
    ];
    const kmCov = NarPlan.assessSourceCoverage({
      sourceText: kmPages.map((p) => p.text).join('\n'),
      outputHtml: '<main><p>សាលារៀន ផតឡែន ព័ត៌មានគ្រួសារ កាលវិភាគ ថ្នាក់រៀន ឆ្នាំសិក្សា ការចុះឈ្មោះ សិស្សថ្មី ប្រចាំឆ្នាំ</p></main>',
      pages: kmPages,
      method: 'text-layer',
    });
    expect(kmCov.missingWords.map((w) => w.word)).not.toContain('១');
    expect(kmCov.missingWords.map((w) => w.word)).not.toContain('២');
    expect(kmCov.missingWords.map((w) => w.word)).not.toContain('៣');

    // 4. partialPdfEvidence reports PDF/UA-2 cleanly and colourMeaningCues ignores AlloFlow chrome
    expect(() => Verification.parsePdfUaCliReport({
      report: {
        jobs: [{
          validationResult: [{
            compliant: false,
            jobEndStatus: 'timeout',
            profileName: 'PDF/UA-2 + Tagged PDF validation profile',
            details: { passedChecks: 500, failedChecks: 0, passedRules: 50, failedRules: 0 },
          }],
        }],
      },
    }, 0, { profile: 'ua2' })).toThrow(/no PDF\/UA-2 result is given/i);

    const cues = Verification.colourMeaningCues(
      '<div data-allo-low-vision-bar="1">Highlighted in yellow theme</div><main><p>Regular district policy text.</p></main>'
    );
    expect(cues).toEqual([]);
  });

  it('Google Intake enforces pre-follow SSRF redirects, supports /a/<domain>/ Workspace URLs, and sniffs OOXML; Active-Content Sanitizer catches inline /OpenAction /Launch & cycles; zip_writer honors compress:false', async () => {
    const { PDFDocument, PDFName, PDFString } = PDFLib;
    const ZipWriter = require('../desktop/mcp/zip_writer.cjs');

    // 1. Google Workspace /a/<domain>/ URL support
    const wsDoc = GoogleIntake.parsePublicGoogleDocUrl('https://docs.google.com/a/portlandschools.org/document/d/1AbCdEfGhIjKlMnOpQrStUvWx/edit');
    expect(wsDoc).toMatchObject({ kind: 'document', ext: '.docx', docId: '1AbCdEfGhIjKlMnOpQrStUvWx' });
    const wsDrive = GoogleIntake.parsePublicGoogleDocUrl('https://drive.google.com/a/maine.edu/file/d/1ZyXwVuTsRqPoNmLkJiHgFeDc/view');
    expect(wsDrive).toMatchObject({ kind: 'drive_file', docId: '1ZyXwVuTsRqPoNmLkJiHgFeDc' });

    // 2. Manual 302 redirect to untrusted host is blocked BEFORE sending a second fetch
    const tmp = makeTmp('allo-r8-');
    let ssrfCalls = 0;
    await expect(
      GoogleIntake.fetchPublicGoogleDocToFile('https://drive.google.com/file/d/1ZyXwVuTsRqPoNmLkJiHgFeDc/view', tmp, {
        fetchImpl: async () => {
          ssrfCalls++;
          return { ok: false, status: 302, headers: new Headers({ location: 'https://127.0.0.1/internal' }) };
        },
      })
    ).rejects.toThrow(/unexpected redirect outside trusted Google/i);
    expect(ssrfCalls).toBe(1);

    // 3. Trusted 302 hop followed + ZIP sniffing detects .pptx without headers + avoids double .pptx.pptx extension
    const fakePptxZip = ZipWriter.makeZip([{ name: 'ppt/presentation.xml', data: '<p:presentation/>', store: true }]);
    let hopCalls = 0;
    const savedPptx = await GoogleIntake.fetchPublicGoogleDocToFile('https://drive.google.com/file/d/1ZyXwVuTsRqPoNmLkJiHgFeDc/view', tmp, {
      fileStem: 'board_deck.pptx',
      fetchImpl: async () => {
        hopCalls++;
        if (hopCalls === 1) {
          return { ok: false, status: 302, headers: new Headers({ location: 'https://drive.usercontent.google.com/download?id=1ZyXwVuTsRqPoNmLkJiHgFeDc' }) };
        }
        return { ok: true, status: 200, url: 'https://drive.usercontent.google.com/download?id=1ZyXwVuTsRqPoNmLkJiHgFeDc', arrayBuffer: async () => fakePptxZip };
      },
    });
    expect(hopCalls).toBe(2);
    expect(savedPptx.ext).toBe('.pptx');
    expect(path.basename(savedPptx.filePath)).toBe('board_deck.pptx');

    // 4. Inline (direct) /OpenAction << /S /Launch >> and /AA << /O << /S /Launch >> >> are caught as high_risk
    const inlineLaunchDoc = await PDFDocument.create();
    inlineLaunchDoc.addPage([612, 792]);
    const ictx = inlineLaunchDoc.context;
    inlineLaunchDoc.catalog.set(PDFName.of('OpenAction'), ictx.obj({ S: PDFName.of('Launch'), F: PDFString.of('cmd.exe') }));
    inlineLaunchDoc.catalog.set(PDFName.of('AA'), ictx.obj({ O: ictx.obj({ S: PDFName.of('Launch'), F: PDFString.of('calc.exe') }) }));
    const inlineBytes = Buffer.from(await inlineLaunchDoc.save({ useObjectStreams: false }));
    const inlineSan = await ActiveSanitizer.sanitizePdfActiveContent(inlineBytes);
    expect(inlineSan.ok).toBe(false);
    expect(inlineSan.blockedByHighRisk).toBe(true);
    expect(inlineSan.before.highRiskFindings.some((f) => f.type === 'Launch' && f.count >= 2)).toBe(true);

    // 5. zip_writer honors compress: false as STORED (method 0)
    const storedZip = ZipWriter.makeZip([{ name: 'mimetype', data: 'application/epub+zip', compress: false }]);
    expect(storedZip.readUInt16LE(8)).toBe(0);
  });

  it('Offline DOCX shim emits OMML xmlns:m, bare hex cell shading, graphicFrameLocks, and blocks javascript: rels; Showcase Portal shows honest fail pills, alt formats, and offline file:// fallback JSON', async () => {
    const NodeExporters = require('../desktop/mcp/remediation_node_exporters.cjs');
    const zlib = require('node:zlib');
    const tinyPng = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
    const docxHtml = `<!DOCTYPE html><html lang="en"><head><title>DOCX Audit</title></head><body><main>
      <h1>Budget &amp; Policy</h1>
      <p>Visit <a href="https://www.portlandschools.org/">PPS</a> or <a href="javascript:alert(1)">Bad Link</a>.</p>
      <figure><img src="${tinyPng}" alt="Tiny chart"><figcaption>Fig 1</figcaption></figure>
      <table><caption>Summary</caption><thead><tr><th>Item</th><th>Cost</th></tr></thead><tbody><tr><td>Books</td><td>$100</td></tr></tbody></table>
    </main></body></html>`;
    const exported = await NodeExporters.exportAccessibleOfficeNode({
      html: docxHtml,
      title: 'DOCX Audit',
      format: 'docx',
      assetsRoot: Driver.ASSETS_ROOT,
    });
    expect(exported.supported).toBe(true);
    const zipBuf = Buffer.from(exported.b64, 'base64');
    // Minimal local-header extractor for our deterministic zip_writer archive
    const entries = {};
    let off = 0;
    while (off + 30 <= zipBuf.length && zipBuf.readUInt32LE(off) === 0x04034b50) {
      const method = zipBuf.readUInt16LE(off + 8);
      const compLen = zipBuf.readUInt32LE(off + 18);
      const nameLen = zipBuf.readUInt16LE(off + 26);
      const extraLen = zipBuf.readUInt16LE(off + 28);
      const name = zipBuf.subarray(off + 30, off + 30 + nameLen).toString('utf8');
      const dataStart = off + 30 + nameLen + extraLen;
      const raw = zipBuf.subarray(dataStart, dataStart + compLen);
      entries[name] = (method === 0 ? raw : zlib.inflateRawSync(raw)).toString('utf8');
      off = dataStart + compLen;
    }
    expect(entries['word/document.xml']).toContain('xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math"');
    expect(entries['word/document.xml']).not.toMatch(/w:fill="#/);
    expect(entries['word/document.xml']).toContain('<wp:cNvGraphicFramePr>');
    expect(entries['word/_rels/document.xml.rels']).toContain('https://www.portlandschools.org/');
    expect(entries['word/_rels/document.xml.rels']).not.toContain('javascript:');

    // 2. Showcase Portal: honest fail pill when newFailedChecks > 0, Large Print / DOCX / Markdown links, and escaped offline JSON fallback
    const portalDir = makeTmp('allo-portal-r9-');
    const portal = ShowcaseBuilder.buildOrganizationShowcasePortal({
      outputDir: portalDir,
      orgName: 'Maine Test </script><script>x()</script>',
      results: [
        {
          id: 'doc1',
          title: 'Clean Handout',
          origFailedChecks: 10,
          newFailedChecks: 0,
          newPassedChecks: 1500,
          relHtml: 'doc1.html',
          relPdf: 'doc1.pdf',
          relLargePrint: 'doc1_large_print.html',
          relDocx: 'doc1.docx',
          relMarkdown: 'doc1.md',
        },
        {
          id: 'doc2',
          title: 'Flagged Draft',
          origFailedChecks: 20,
          newFailedChecks: 3,
          newPassedChecks: 800,
          relHtml: 'doc2.html',
        },
      ],
    });
    const idxHtml = fs.readFileSync(portal.indexPath, 'utf8');
    expect(idxHtml).toContain('Public documents audited (review flagged items)');
    expect(idxHtml).toContain('class="pill pass">0 failed / 1,500 passed');
    expect(idxHtml).toContain('class="pill fail">3 failed / 800 passed');
    expect(idxHtml).toContain('href="doc1_large_print.html">Large Print<span class="sr-only"> — Clean Handout</span></a>');
    expect(idxHtml).toContain('href="doc1.docx" download>Word (.docx)<span class="sr-only"> — Clean Handout</span></a>');
    expect(idxHtml).toContain('href="doc1.md" download>Markdown<span class="sr-only"> — Clean Handout</span></a>');

    const baDemo = fs.readFileSync(portal.comparePath, 'utf8');
    expect(baDemo).toContain('<script id="showcase-data" type="application/json">');
    expect(baDemo).toContain('loadShowcaseSummary()');
    expect(baDemo).not.toContain('<script>x()</script>');
  });

  it('PDF core handles tfoot/rowgroup complex tables, aria-labelledby links, <template> math exclusion, and protocol-relative stylesheets cleanly', () => {
    const PdfCore = require('../desktop/mcp/remediation_pdf_core.cjs');

    // 1. Complex table with multi-row thead + mid-body section divider + tfoot must NOT treat mid-body/tfoot <th> as global col headers
    const complexTable = `<table>
      <thead>
        <tr><th rowspan="2">School</th><th colspan="2">Enrollment</th></tr>
        <tr><th>2025</th><th>2026</th></tr>
      </thead>
      <tbody>
        <tr><th scope="row">Rowe</th><td>310</td><td>320</td></tr>
        <tr><th colspan="3" scope="rowgroup">Middle Schools</th></tr>
        <tr><th scope="row">King</th><td>500</td><td>515</td></tr>
      </tbody>
      <tfoot>
        <tr><th colspan="3">District Summary</th></tr>
      </tfoot>
    </table>`;
    const enriched = PdfCore.enrichComplexTableHeadersInHtml(complexTable);
    // Rowe (above "Middle Schools" panel banner) must NOT reference "Middle Schools";
    // King (inside "Middle Schools" panel) DOES reference its row-group banner;
    // District Summary in <tfoot> neither inherits "Middle Schools" nor leaks upward.
    const middleIdM = /<th\s+id="([^"]+)"[^>]*>Middle Schools<\/th>/.exec(enriched);
    const tfootIdM = /<th\s+id="([^"]+)"[^>]*>District Summary<\/th>/.exec(enriched);
    expect(middleIdM).toBeTruthy();
    expect(tfootIdM).toBeTruthy();
    const roweRowM = /<tr><th[^>]*>Rowe<\/th>([\s\S]*?)<\/tr>/.exec(enriched);
    const kingRowM = /<tr><th[^>]*>King<\/th>([\s\S]*?)<\/tr>/.exec(enriched);
    const tfootRowM = /<tfoot>[\s\S]*?(<tr>[\s\S]*?<\/tr>)[\s\S]*?<\/tfoot>/.exec(enriched);
    expect(roweRowM).toBeTruthy();
    expect(kingRowM).toBeTruthy();
    expect(tfootRowM).toBeTruthy();
    expect(roweRowM[1]).not.toContain(middleIdM[1]);
    expect(roweRowM[1]).not.toContain(tfootIdM[1]);
    expect(kingRowM[1]).toContain(middleIdM[1]);
    expect(kingRowM[1]).not.toContain(tfootIdM[1]);
    expect(tfootRowM[1]).not.toContain(middleIdM[1]);

    // 2. extractAnchorTexts resolves aria-labelledby links
    const anchors = PdfCore.extractAnchorTexts(
      '<span id="dl-lbl">Download FY27 Budget PDF</span><a href="https://www.portlandschools.org/fy27.pdf" aria-labelledby="dl-lbl"><svg></svg></a>'
    );
    expect(anchors.get('https://www.portlandschools.org/fy27.pdf')).toBe('Download FY27 Budget PDF');

    // 3. extractMathMlFragmentsFromHtml ignores <template><math>...</math></template>
    const frags = PdfCore.extractMathMlFragmentsFromHtml(
      '<template><math><mi>hidden</mi></math></template><p><math><mi>x</mi><mo>=</mo><mn>5</mn></math></p>'
    );
    expect(frags).toHaveLength(1);
    expect(frags[0]).toContain('<mi>x</mi>');

    // 4. prepareHtmlForChromiumPdf strips protocol-relative external stylesheets cleanly
    const prep = PdfCore.prepareHtmlForChromiumPdf(
      '<!DOCTYPE html><html lang="en"><head><title>Test</title><link rel="stylesheet" href="//fonts.googleapis.com/css?family=Inter"></head><body><main><h1>Hello</h1></main></body></html>'
    );
    expect(prep.html).not.toContain('fonts.googleapis.com');
  });

  it('Comprehensive QA catches empty links & redundant alt prefixes, ignores comments/templates, propagates live Stage 2 AXTree failures to overallStatus, and runs Stage 2 with JS disabled', async () => {
    const CompQa = require('../desktop/mcp/remediation_comprehensive_qa.cjs');

    // 1. Stage 1 checks: empty-link, redundant-alt-prefix, and inert comment/template scrubbing
    const s1Html = `<!DOCTYPE html><html lang="en"><head><title>QA</title></head><body><main>
      <!-- <h1>Commented heading</h1> -->
      <template><h1>Template heading</h1></template>
      <h1>District Notice</h1>
      <p>Read our <a href="https://www.portlandschools.org/info"></a> and <a href="https://www.portlandschools.org/logo"><img src="data:image/png;base64,AA==" alt="Photo of school building"></a>.</p>
    </main></body></html>`;
    const s1 = CompQa.runComprehensiveQaPass(s1Html);
    expect(s1.pillars.reading_order_and_flow.metrics.h1Count).toBe(1);
    const s1Codes = s1.findings.map((f) => f.code);
    expect(s1Codes).toContain('empty-link');
    expect(s1Codes).toContain('redundant-alt-prefix');

    // 2. Live Stage 2 AXTree failure propagation + JS-disabled sandbox check
    const chrome = Driver.resolveChromium();
    if (chrome && chrome.installed) {
      // Passes Stage 1 cleanly, but has an unnamed <button> (Stage 2 fail) + inline <script> that would inject an aria-label if JS ran!
      const s2Html = `<!DOCTYPE html><html lang="en"><head><title>Button Test</title></head><body><main>
        <h1>Action Notice</h1>
        <p>Use the button below to continue.</p>
        <button id="b1" type="button"></button>
        <script>document.getElementById('b1').setAttribute('aria-label', 'Spoofed by script');</script>
      </main></body></html>`;
      const fullQa = await CompQa.runFullThreeStageQa({ html: s2Html, skipVisionQa: true });
      expect(fullQa.stage1.failCount).toBe(0);
      expect(fullQa.stage2.ran).toBe(true);
      expect(fullQa.stage2.failCount).toBeGreaterThanOrEqual(1);
      expect(fullQa.stage2.issues.some((i) => i.code === 'unlabeled-button')).toBe(true);
      expect(fullQa.stage2.summary && fullQa.stage2.summary.axSummary).toBeTruthy();
      expect(fullQa.overallStatus).toBe('needs_fix');
    }
  }, 45000);

  it('PDF core hides web-only chrome in @media print, uses logical border-inline-start on 16:9 RTL slides, counts rowspan in wide-table detection, and keeps all 3 portable render_tagged_pdf.cjs mirrors byte-identical', () => {
    const PdfCore = require('../desktop/mcp/remediation_pdf_core.cjs');
    const crypto = require('node:crypto');

    // 1. Default print CSS hides Low-Vision toolbar, Language Switcher, and Bilingual Review chrome
    const withChrome = PdfCore.prepareHtmlForChromiumPdf(
      '<!DOCTYPE html><html lang="ar" dir="rtl"><head><title>Deck</title></head><body><div id="allo-lv-bar" data-allo-low-vision-bar="1">LV</div><section class="slide"><h2>Slide 1</h2></section><section class="slide"><h2>Slide 2</h2></section><section class="slide"><h2>Slide 3</h2></section></body></html>',
      { layoutPreset: 'slides_16x9' }
    );
    expect(withChrome.html).toContain('[data-allo-low-vision-bar]');
    expect(withChrome.html).toContain('[data-allo-lang-switcher]');
    expect(withChrome.html).toContain('border-inline-start:6pt solid #00618a!important');
    expect(withChrome.html).not.toMatch(/data-allo-slide-preset="16x9"[^>]*>[^<]*border-left:/);

    // 2. Wide-table detection tracks rowspan so an 8-column table with rowspan="2" on row 1 triggers @page wide
    const spannedWideHtml = `<!DOCTYPE html><html lang="en"><head><title>Budget</title></head><body><main>
      <h1>Budget</h1>
      <table><thead>
        <tr><th rowspan="2">Account</th><th colspan="7">Fiscal Years</th></tr>
        <tr><th>FY21</th><th>FY22</th><th>FY23</th><th>FY24</th><th>FY25</th><th>FY26</th><th>FY27</th></tr>
      </thead><tbody><tr><td>100</td><td>1</td><td>2</td><td>3</td><td>4</td><td>5</td><td>6</td><td>7</td></tr></tbody></table>
      <table><thead><tr><th>Note</th><th>Value</th></tr></thead><tbody><tr><td>Summary</td><td>OK</td></tr></tbody></table>
    </main></body></html>`;
    const prepWide = PdfCore.prepareHtmlForChromiumPdf(spannedWideHtml);
    expect(prepWide.html).toContain('allo-wide-table');
    expect(prepWide.html).toContain('@page wide{size:letter landscape');

    // 3. All 3 portable render_tagged_pdf.cjs mirrors are byte-identical and reject the old 8 MiB / raw prose bug
    const mirrors = [
      'agent_skills/alloflow-portable-remediation/scripts/render_tagged_pdf.cjs',
      'platform_packages/claude-alloflow/skills/alloflow-portable-remediation/scripts/render_tagged_pdf.cjs',
      'plugins/alloflow-pdf-remediation/skills/alloflow-portable-remediation/scripts/render_tagged_pdf.cjs',
    ];
    const hashes = mirrors.map((rel) => crypto.createHash('sha256').update(fs.readFileSync(path.resolve(ROOT, rel))).digest('hex'));
    expect(hashes[1]).toBe(hashes[0]);
    expect(hashes[2]).toBe(hashes[0]);
    const portableSrc = fs.readFileSync(path.resolve(ROOT, mirrors[0]), 'utf8');
    expect(portableSrc).toContain('24 MiB limit');
    expect(portableSrc).not.toContain('8 MiB limit');
  });

  it('Matterhorn catches empty /Figure /Alt and unmapped PDF 2.0 roles in UA-1; patchPdfMatterhornAttributes populates link /Contents & TFoot /Scope /Row; planLargeDocumentChunks respects 64-chunk ceiling', () => {
    const PdfCore = require('../desktop/mcp/remediation_pdf_core.cjs');

    // Build minimal classic-xref PDF 1.7 fixture with empty Figure /Alt (), unmapped /S /Em, TFoot /S /TH, and Link missing /Contents
    const objs = [
      '1 0 obj\n<</Type /Catalog /MarkInfo <</Marked true>> /StructTreeRoot 2 0 R /Pages 3 0 R>>\nendobj\n',
      '2 0 obj\n<</Type /StructTreeRoot /K [5 0 R 6 0 R 7 0 R]>>\nendobj\n',
      '3 0 obj\n<</Type /Pages /Kids [4 0 R] /Count 1>>\nendobj\n',
      '4 0 obj\n<</Type /Page /Parent 3 0 R /MediaBox [0 0 612 792] /Annots [10 0 R]>>\nendobj\n',
      '5 0 obj\n<</Type /StructElem /S /Figure /Alt () /P 2 0 R>>\nendobj\n',
      '6 0 obj\n<</Type /StructElem /S /Em /P 2 0 R>>\nendobj\n',
      '7 0 obj\n<</Type /StructElem /S /TFoot /K [8 0 R] /P 2 0 R>>\nendobj\n',
      '8 0 obj\n<</Type /StructElem /S /TR /K [9 0 R] /P 7 0 R>>\nendobj\n',
      '9 0 obj\n<</Type /StructElem /S /TH /P 8 0 R>>\nendobj\n',
      '10 0 obj\n<</Type /Annot /Subtype /Link /Rect [10 10 100 30] /A <</S /URI /URI (https://www.portlandschools.org/calendar)>>>>\nendobj\n',
    ];
    let pdfStr = '%PDF-1.7\n';
    const offsets = [0];
    for (const o of objs) {
      offsets.push(pdfStr.length);
      pdfStr += o;
    }
    const xrefPos = pdfStr.length;
    pdfStr += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`;
    for (let i = 1; i <= objs.length; i++) pdfStr += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
    pdfStr += `trailer\n<</Size ${objs.length + 1} /Root 1 0 R>>\nstartxref\n${xrefPos}\n%%EOF\n`;
    const rawBuf = Buffer.from(pdfStr, 'latin1');

    // 1. Matterhorn inspector catches empty /Alt () AND unmapped PDF 2.0 /Em in PDF 1.7
    const beforeAudit = PdfCore.inspectPdfTagTreeMatterhorn(rawBuf);
    const byId = Object.fromEntries(beforeAudit.checkpoints.map((c) => [c.id, c]));
    expect(byId['13-001'].pass).toBe(false);
    expect(byId['01-006'].pass).toBe(false);
    expect(byId['13-004'].pass).toBe(false);
    expect(byId['15-003'].pass).toBe(false);

    // 2. patchPdfMatterhornAttributes repairs /Tabs /S, /Lang, /DisplayDocTitle, Link /F 4 + /Contents, and TFoot /TH /Scope /Row
    const anchorTexts = new Map([['https://www.portlandschools.org/calendar', 'School Calendar']]);
    const patched = PdfCore.patchPdfMatterhornAttributes(rawBuf, { lang: 'en-US', anchorTexts });
    expect(patched.modified).toBe(true);
    expect(patched.summary.linkContentsAdded).toBe(1);
    expect(patched.summary.tableHeaderScopesAdded).toBe(1);
    const patchedText = patched.bytes.toString('latin1');
    expect(patchedText).toContain('/Scope /Row');
    expect(patchedText).not.toContain('/Scope /Column');
    const afterAudit = PdfCore.inspectPdfTagTreeMatterhorn(patched.bytes);
    const afterById = Object.fromEntries(afterAudit.checkpoints.map((c) => [c.id, c]));
    expect(afterById['13-004'].pass).toBe(true);
    expect(afterById['15-003'].pass).toBe(true);
    expect(afterById['09-004'].pass).toBe(true);
    expect(afterById['11-001'].pass).toBe(true);

    // 3. planLargeDocumentChunks never exceeds 64 chunks even with frequent breakBeforePages snaps
    const denseBreaks = Array.from({ length: 120 }, (_, i) => (i + 1) * 8);
    const plan = PdfCore.planLargeDocumentChunks(650, { breakBeforePages: denseBreaks });
    expect(plan.chunkCount).toBeLessThanOrEqual(64);
    expect(plan.chunks[0].startPage).toBe(1);
    expect(plan.chunks[plan.chunks.length - 1].endPage).toBe(650);
  });

  it('Round 14: fillable form sanitizes URLs/accent contrast/duplicate IDs/RTL; node exporters preserve LTR for inline RTL spans & strip comments; Gemini TTS scrubs keys & reads outputs[]; masthead preserves $ tokens', async () => {
    const fillableForm = require('../desktop/mcp/remediation_fillable_form.cjs');
    const nodeExporters = require('../desktop/mcp/remediation_node_exporters.cjs');
    const geminiTts = require('../desktop/mcp/remediation_gemini_tts.cjs');
    const masthead = require('../desktop/mcp/source_masthead_extractor.cjs');

    // 1. Fillable form hardening (XSS, contrast, duplicate/reserved IDs, RTL, checkbox, optional email/url validation)
    const formHtml = fillableForm.generateAccessibleFillableFormHtml({
      title: 'Arabic Intake Form',
      orgName: 'Portland Schools',
      lang: 'ar',
      accentColor: '#ffff00', // fails 4.5:1 vs #fff -> must fall back to #0f2942
      backHref: 'javascript:alert(1)',
      sourceUrl: 'javascript:alert(2)',
      sourceFindingNote: 'Flat PDF replaced by web form.',
      sections: [
        {
          id: 'errorSummary', // reserved DOM id -> must be deduplicated
          legend: 'Student',
          fields: [
            { id: 'date', name: 'date', label: 'Student Date', type: 'date', required: true },
            { id: 'consent', name: 'consent', label: 'I consent', type: 'checkbox', required: true },
          ],
        },
        {
          id: 'parent',
          legend: 'Parent',
          fields: [
            { id: 'date', name: 'date', label: 'Parent Date', type: 'date' },
            { id: 'website', name: 'website', label: 'Website', type: 'url' },
          ],
        },
      ],
    });
    expect(formHtml).toContain('<html lang="ar" dir="rtl">');
    expect(formHtml).toContain('--brand:#0f2942');
    expect(formHtml).not.toContain('javascript:alert');
    expect(formHtml).toContain('href="index.html"');
    expect(formHtml).toContain('id="errorSummary_2"');
    expect(formHtml).toContain('id="date"');
    expect(formHtml).toContain('id="date_2"');
    expect(formHtml).toContain('<label class="field-label" for="date_2">Parent Date</label>');
    expect(formHtml).toContain('type="checkbox" name="consent"');
    expect(formHtml).toContain("form.addEventListener('reset'");
    expect(formHtml).toContain("el.type === 'url'");

    // 2. Node exporters: Windows reserved filename guard + read-along HTML/EPUB security & bilingual RTL accuracy
    const brfRes = await nodeExporters.exportAltFormatNode({
      html: '<!doctype html><html lang="en"><body><h1>Notice</h1><p>Hello world.</p></body></html>',
      format: 'brf',
      title: 'CON',
    });
    expect(brfRes.supported).toBe(true);
    expect(brfRes.fileName).toBe('_CON.brf');

    expect(() => nodeExporters.assembleReadAlongHtmlNode({
      html: '<!doctype html><html lang="en"><head></head><body><p>Hi</p></body></html>',
      audio: 'javascript:alert(1)',
    })).toThrow(/Unsafe or external audio source/i);

    const raHtml = nodeExporters.assembleReadAlongHtmlNode({
      html: '<!doctype html><html lang="en"><head><link rel="stylesheet" href="https://evil.example/a.css"><meta http-equiv="Content-Security-Policy" content="default-src *"></head><body><a href="https://ok.example" ping="https://track.example">Link</a><p style="background:url(https://evil.example/x.png)">Text</p></body></html>',
      audio: 'doc-audio.mp3',
    });
    expect(raHtml.supported).toBe(true);
    expect(raHtml.html).not.toContain('evil.example');
    expect(raHtml.html).not.toContain('track.example');
    expect(raHtml.html).not.toContain('default-src *');

    const bilingualHtml = '<!doctype html><html lang="en"><head><title>Flyer</title></head><body><main><h1 id="h1">School Flyer</h1><!-- bad -- comment --><p id="seg-1">Welcome <span lang="ar" dir="rtl">مرحبا</span> families.</p></main></body></html>';
    const planRes = nodeExporters.planDocumentNode({ html: bilingualHtml, mode: 'accessible', language: 'en' });
    expect(planRes.supported).toBe(true);
    const epubFilesRes = nodeExporters.assembleReadAlongEpubFilesNode({
      plan: planRes.plan,
      durations: planRes.plan.segments.map(() => 2.5),
    });
    expect(epubFilesRes.supported).toBe(true);
    expect(epubFilesRes.files['OEBPS/content.xhtml']).not.toContain('bad -- comment');
    expect(epubFilesRes.files['OEBPS/content.opf']).not.toContain('page-progression-direction="rtl"');
    expect(epubFilesRes.files['OEBPS/nav.xhtml']).not.toMatch(/<html[^>]*\bdir="rtl"/i);

    // 3. Gemini TTS: odd PCM alignment, redirect:'error', outputs[] support, and API key scrubbing
    const oddWav = geminiTts.wrapPcm16MonoToWav(Buffer.from([1, 2, 3, 4, 5]), 24000);
    expect(oddWav.length).toBe(44 + 4);
    expect(oddWav.readUInt32LE(40)).toBe(4);

    let capturedInit = null;
    const outRes = await geminiTts.synthesizeGeminiTtsWav({
      text: 'Hello',
      apiKey: 'AIzaSyFakeSecretKey12345678901234',
      fetchImpl: async (_url, init) => {
        capturedInit = init;
        return {
          ok: true,
          status: 200,
          json: async () => ({
            outputs: [{ type: 'audio', data: Buffer.from([0, 0, 1, 0]).toString('base64'), mime_type: 'audio/pcm;rate=24000' }],
          }),
        };
      },
    });
    expect(capturedInit.redirect).toBe('error');
    expect(outRes.bytes.toString('ascii', 0, 4)).toBe('RIFF');

    await expect(geminiTts.synthesizeGeminiTtsWav({
      text: 'Hello',
      apiKey: 'AIzaSyFakeSecretKey12345678901234',
      fetchImpl: async () => ({
        ok: false,
        status: 403,
        text: async () => 'Rejected key AIzaSyFakeSecretKey12345678901234 for project',
      }),
    })).rejects.toThrow(/\[REDACTED_KEY\]/);

    // 4. Masthead injector: preserves $& / $1 / $' literally in altText without corrupting HTML
    const fakePng = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
    const mastOut = masthead.applySourceMastheadToHtml(
      '<!doctype html><html lang="en"><head></head><body><header><h1>FY27 Budget</h1></header></body></html>',
      { found: true, method: 'xobject', dataUrl: fakePng, width: 120, height: 40 },
      { altText: 'District $100M & $& Budget Seal' }
    );
    expect(mastOut.injected).toBe(true);
    expect(mastOut.html).toContain('alt="District $100M &amp; $&amp; Budget Seal"');
    expect(mastOut.html).not.toContain('alt="District <header>');
  });

  it('Round 15: build_mcpb enforces SERVER_FILES require closure; fetch_epubcheck blocks private/loopback hosts; verify_mcpb_artifact rejects Windows reserved & ADS ZIP entries; HTTP transport accepts case-insensitive Bearer', () => {
    const buildMcpb = require('../desktop/mcp/build_mcpb.cjs');
    const fetchEpub = require('../desktop/mcp/fetch_epubcheck.cjs');
    const verifyMcpb = require('../desktop/mcp/verify_mcpb_artifact.cjs');
    const { zipFileMap } = require('../desktop/mcp/zip_writer.cjs');

    // 1. build_mcpb SERVER_FILES transitive closure check
    expect(buildMcpb.assertServerFilesClosure().checked).toBe(buildMcpb.SERVER_FILES.length);
    const incomplete = buildMcpb.SERVER_FILES.filter((f) => f !== 'zip_writer.cjs');
    expect(() => buildMcpb.assertServerFilesClosure(incomplete)).toThrow(/zip_writer\.cjs/);
    const manifest = buildMcpb.buildManifest();
    const altTool = manifest.tools.find((t) => t.name === 'export_alt_format');
    expect(altTool.description).toContain('Large Print');

    // 2. fetch_epubcheck SSRF host guard
    for (const blocked of ['localhost', '127.0.0.1', '10.1.2.3', '172.16.0.1', '192.168.1.5', '169.254.169.254', '[::1]', 'svc.internal', 'printer.local']) {
      expect(fetchEpub.isPrivateOrLoopbackHost(blocked)).toBe(true);
    }
    for (const okHost of ['github.com', 'objects.githubusercontent.com', 'release-assets.githubusercontent.com']) {
      expect(fetchEpub.isPrivateOrLoopbackHost(okHost)).toBe(false);
    }

    // 3. verify_mcpb_artifact rejects Windows reserved device names & ADS paths before extraction
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-r15-'));
    try {
      const patchZipName = (buf, fromAscii, toAscii) => {
        const s = buf.toString('latin1').split(fromAscii).join(toAscii);
        return Buffer.from(s, 'latin1');
      };
      const badReservedZip = path.join(tmp, 'reserved.mcpb');
      fs.writeFileSync(badReservedZip, patchZipName(zipFileMap({ 'server/AAA.txt': 'nope' }), 'server/AAA.txt', 'server/CON.txt'));
      expect(() => verifyMcpb.extractArchive(badReservedZip, path.join(tmp, 'out1'))).toThrow(/unsafe entry path/i);

      const badAdsZip = path.join(tmp, 'ads.mcpb');
      fs.writeFileSync(badAdsZip, patchZipName(zipFileMap({ 'server/file.txt_stream': 'nope' }), 'server/file.txt_stream', 'server/file.txt:stream'));
      expect(() => verifyMcpb.extractArchive(badAdsZip, path.join(tmp, 'out2'))).toThrow(/unsafe entry path/i);
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }

    // 4. Streamable HTTP server source accepts RFC 7235 case-insensitive Bearer scheme and strict cancel ID match
    const stdioSrc = fs.readFileSync(path.join(ROOT, 'desktop/mcp/alloflow-remediation-mcp-stdio.cjs'), 'utf8');
    expect(stdioSrc).toContain('/^Bearer\\s+(.+)$/i.exec(auth)');
    expect(stdioSrc).toContain('waiter.origId === msg.params.requestId');
  });

  it('Round 16: buildGeminiGenerationConfig ignores null/empty/bool; geminiGenerate enforces redirect:error & redacts keys; Chromium PDF passes offline:true & swallows late abort rejections; veraPDF loopback server & alloflow-mcp-stdio hardened', async () => {
    const Driver = require('../desktop/mcp/remediation_headless_driver.cjs');
    const ChromiumPdf = require('../desktop/mcp/remediation_chromium_pdf.cjs');

    // 1. buildGeminiGenerationConfig rejects null / '' / boolean coercion to 0 while keeping real 0
    const prevSeed = process.env.ALLOFLOW_MCP_GEMINI_SEED;
    delete process.env.ALLOFLOW_MCP_GEMINI_SEED;
    try {
      expect(Driver.buildGeminiGenerationConfig({ temperature: null, seed: '', maxOutputTokens: false })).toBeNull();
      expect(Driver.buildGeminiGenerationConfig({ temperature: 0, seed: 42, maxOutputTokens: 1024, jsonMode: true })).toEqual({
        responseMimeType: 'application/json',
        temperature: 0,
        maxOutputTokens: 1024,
        seed: 42,
      });
    } finally {
      if (prevSeed === undefined) delete process.env.ALLOFLOW_MCP_GEMINI_SEED;
      else process.env.ALLOFLOW_MCP_GEMINI_SEED = prevSeed;
    }

    // 2. geminiGenerate sets redirect: 'error' and scrubs echoed API keys before classifyHttpFailure
    const origFetch = globalThis.fetch;
    const fakeKey = 'AIzaSyFakeSecretKey12345678901234';
    let capturedInit = null;
    globalThis.fetch = async (_url, init) => {
      capturedInit = init;
      return {
        ok: false,
        status: 403,
        headers: new Headers(),
        text: async () => `Permission denied for key ${fakeKey}`,
      };
    };
    try {
      const genRes = await Driver.geminiGenerate({
        apiKey: fakeKey,
        model: 'gemini-2.5-flash',
        parts: [{ text: 'hello' }],
      });
      expect(genRes.ok).toBe(false);
      expect(capturedInit.redirect).toBe('error');
      const errBlob = JSON.stringify(genRes.error);
      expect(errBlob).toContain('[REDACTED_KEY]');
      expect(errBlob).not.toContain(fakeKey);
    } finally {
      globalThis.fetch = origFetch;
    }

    // 3. renderHtmlToTaggedPdf passes offline: true and does not emit unhandledRejection on late newContext failure after abort
    const controller = new AbortController();
    let seenContextOpts = null;
    let rejectLateContext;
    const unhandled = [];
    const onUnhandled = (reason) => unhandled.push(reason);
    process.on('unhandledRejection', onUnhandled);
    try {
      const mockBrowser = {
        newContext: (ctxOpts) => {
          seenContextOpts = ctxOpts;
          return new Promise((_resolve, reject) => {
            rejectLateContext = reject;
            setTimeout(() => controller.abort(new Error('caller cancelled')), 10);
          });
        },
      };
      await expect(
        ChromiumPdf.renderHtmlToTaggedPdf(mockBrowser, '<!doctype html><html lang="en"><body><p>Hi</p></body></html>', {
          signal: controller.signal,
        }),
      ).rejects.toThrow(/caller cancelled/i);
      expect(seenContextOpts).toMatchObject({ javaScriptEnabled: false, offline: true, serviceWorkers: 'block' });
      rejectLateContext(new Error('late browser context failure'));
      await new Promise((r) => setTimeout(r, 25));
      expect(unhandled).toHaveLength(0);
    } finally {
      process.off('unhandledRejection', onUnhandled);
    }

    // 4. Loopback veraPDF server enforces Host header, GET/HEAD, and lstatSync containment; alloflow-mcp-stdio has zero bare JSON.parse calls
    const driverSrc = fs.readFileSync(path.join(ROOT, 'desktop/mcp/remediation_headless_driver.cjs'), 'utf8');
    expect(driverSrc).toContain('const realRootDir = fs.realpathSync(rootDir);');
    expect(driverSrc).toContain("res.end('forbidden host');");
    expect(driverSrc).toContain("if (req.method !== 'GET' && req.method !== 'HEAD')");
    expect(driverSrc).toContain('st = fs.lstatSync(f);');
    expect(driverSrc).toContain('isPathContainedInRoot(fs.realpathSync(f), realRootDir)');

    const coreStdioSrc = fs.readFileSync(path.join(ROOT, 'desktop/mcp/alloflow-mcp-stdio.cjs'), 'utf8');
    const parseLines = coreStdioSrc.split(/\r?\n/).filter((line) => line.includes('JSON.parse('));
    expect(parseLines.length).toBeGreaterThan(0);
    for (const line of parseLines) {
      expect(line).toContain("function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; }");
    }
  });

  it('Round 17: readKeyFromEnvFile rejects symlinks & oversized files and supports export prefix; createProviderTransport enforces HTTPS for remote hosts & scrubs keys; verifyGeminiApiKey handles transient 503 and scrubs errors', async () => {
    const Driver = require('../desktop/mcp/remediation_headless_driver.cjs');

    // 1. readKeyFromEnvFile hardening
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-r17-'));
    try {
      const envOk = path.join(tmp, 'ok.env');
      fs.writeFileSync(envOk, 'export GEMINI_API_KEY="AIzaTestKey1234567890123456"\n', 'utf8');
      expect(Driver.readKeyFromEnvFile(envOk)).toBe('AIzaTestKey1234567890123456');

      const envBig = path.join(tmp, 'big.env');
      fs.writeFileSync(envBig, 'GEMINI_API_KEY=AIzaTestKey1234567890123456\n' + '#'.repeat(260 * 1024), 'utf8');
      expect(Driver.readKeyFromEnvFile(envBig)).toBeNull();

      const envLink = path.join(tmp, 'link.env');
      let symlinkCreated = false;
      try {
        fs.symlinkSync(envOk, envLink);
        symlinkCreated = true;
      } catch (e) {
        if (!e || (e.code !== 'EPERM' && e.code !== 'EACCES')) throw e;
      }
      if (symlinkCreated) {
        expect(Driver.readKeyFromEnvFile(envLink)).toBeNull();
      }
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }

    // 2. createProviderTransport remote HTTP rejection, loopback/keyless-LAN allowance, and secret scrubbing
    const prevAllowInsecure = process.env.ALLOFLOW_MCP_ALLOW_INSECURE_HTTP;
    delete process.env.ALLOFLOW_MCP_ALLOW_INSECURE_HTTP;
    try {
      expect(() => Driver.createProviderTransport({
        backend: 'openai',
        key: 'sk-secret1234567890abcdef',
        model: 'gpt-model',
        baseUrl: 'http://api.openai.com/v1',
      }, { log: () => {} })).toThrow(/https:\/\//i);

      expect(() => Driver.createProviderTransport({
        backend: 'ollama',
        key: '',
        model: 'local-model',
        baseUrl: 'http://127.0.0.1:11434',
      }, { log: () => {} })).not.toThrow();

      expect(() => Driver.createProviderTransport({
        backend: 'ollama',
        key: '',
        model: 'local-model',
        baseUrl: 'http://10.0.0.5:11434',
      }, { log: () => {} })).not.toThrow();

      const fakeSk = 'sk-secret1234567890abcdef';
      const scrubbingTransport = Driver.createProviderTransport({
        backend: 'openai',
        key: fakeSk,
        model: 'gpt-model',
        baseUrl: 'https://api.openai.example/v1',
      }, {
        log: () => {},
        fetch: async () => ({
          ok: false,
          status: 401,
          headers: new Headers(),
          text: async () => `Invalid API key ${fakeSk} supplied`,
        }),
      });
      const authRes = await scrubbingTransport.call({
        kind: 'text',
        prompt: 'hello',
        parts: [{ text: 'hello' }],
        signal: null,
        transportState: { throttled: false, retryBudgetRemaining: 0, retryAfterMs: null, notBeforeAt: 0 },
      });
      expect(authRes.ok).toBe(false);
      const authBlob = JSON.stringify(authRes.error);
      expect(authBlob).not.toContain(fakeSk);
      expect(authBlob).toContain('[REDACTED_KEY]');
    } finally {
      if (prevAllowInsecure === undefined) delete process.env.ALLOFLOW_MCP_ALLOW_INSECURE_HTTP;
      else process.env.ALLOFLOW_MCP_ALLOW_INSECURE_HTTP = prevAllowInsecure;
    }

    // 3. verifyGeminiApiKey sends redirect:'error' + credentials:'omit', treats 503 as unreachable, and scrubs thrown errors
    const prevKey = process.env.GEMINI_API_KEY;
    const origFetch = globalThis.fetch;
    const fakeKey = 'AIzaSyFakeVerifyKey12345678901234';
    process.env.GEMINI_API_KEY = fakeKey;
    try {
      let seenInit = null;
      globalThis.fetch = async (_url, init) => {
        seenInit = init;
        return {
          ok: false,
          status: 503,
          text: async () => `Service Unavailable for ${fakeKey}`,
        };
      };
      const transientRes = await Driver.verifyGeminiApiKey({ timeoutMs: 5000 });
      expect(seenInit.redirect).toBe('error');
      expect(seenInit.credentials).toBe('omit');
      expect(transientRes).toMatchObject({ state: 'unreachable', checked: false });
      expect(transientRes.detail).not.toContain(fakeKey);

      globalThis.fetch = async () => {
        throw new Error(`Connection reset while sending ${fakeKey}`);
      };
      const errRes = await Driver.verifyGeminiApiKey({ timeoutMs: 5000 });
      expect(errRes).toMatchObject({ state: 'unreachable', checked: false });
      expect(errRes.detail).toContain('[REDACTED_KEY]');
      expect(errRes.detail).not.toContain(fakeKey);
    } finally {
      globalThis.fetch = origFetch;
      if (prevKey === undefined) delete process.env.GEMINI_API_KEY;
      else process.env.GEMINI_API_KEY = prevKey;
    }
  });

  it('Round 18: AcroForm overlay filters comments/templates/non-interactive inputs, validates SFNT fonts, skips fieldset-disabled controls, masks passwords, supports select multiple, and deduplicates radio on-state names', async () => {
    const AcroFormOverlay = require('../desktop/mcp/remediation_acroform_overlay.cjs');
    const ChromiumPdf = require('../desktop/mcp/remediation_chromium_pdf.cjs');
    const PDFLib = require('../desktop/mcp/vendor/pdf-lib.min.js');
    const playwright = require('playwright');

    // 1. hasInteractiveFormControls ignores comments, templates, hidden, and submit
    expect(AcroFormOverlay.hasInteractiveFormControls('<!-- <input type="text"> --><template><select></select></template><input type="hidden" name="x"><input type="submit" value="Go">')).toBe(false);
    expect(AcroFormOverlay.hasInteractiveFormControls('<form><input name="a"></form>')).toBe(true);
    expect(AcroFormOverlay.hasInteractiveFormControls('<textarea></textarea>')).toBe(true);
    expect(AcroFormOverlay.hasInteractiveFormControls('<select><option>A</option></select>')).toBe(true);

    // 2. resolveAcroFormDependencies rejects corrupt/non-SFNT fontBytes (never returns raw garbage buffer)
    const garbageFont = Buffer.alloc(2048, 0x41);
    const deps = AcroFormOverlay.resolveAcroFormDependencies({ fontBytes: garbageFont });
    if (deps) {
      expect(deps.fontBytes.equals(garbageFont)).toBe(false);
      const sfnt = deps.fontBytes.readUInt32BE(0);
      expect([0x00010000, 0x74727565, 0x4f54544f]).toContain(sfnt);
    }

    // 3. Live Chromium PDF render covering disabled fieldset, password, select multiple, and duplicate/Off read-only radio options
    const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Round 18 Form</title>
<style>body{font-family:Arial,sans-serif;font-size:11pt} input,select{border:1px solid #334155;padding:3px}</style>
</head><body><main><h1>Round 18 Controls</h1><form>
  <fieldset disabled><legend>Disabled Group</legend><input type="text" name="inside_disabled_fs" aria-label="Disabled"></fieldset>
  <div><label for="pin">PIN</label><input id="pin" name="pin" type="password" value="SuperSecret123"></div>
  <div><label for="langs">Languages</label><select id="langs" name="langs" multiple><option>English</option><option>Arabic</option></select></div>
  <fieldset><legend>Choice Group</legend>
    <label><input type="radio" name="dup_choice" value="Choice" readonly checked> One</label>
    <label><input type="radio" name="dup_choice" value="Choice" readonly> Two</label>
    <label><input type="radio" name="dup_choice" value="Off" readonly> Three</label>
  </fieldset>
</form></main></body></html>`;

    const browser = await playwright.chromium.launch({ headless: true });
    try {
      const res = await ChromiumPdf.renderHtmlToTaggedPdf(browser, html, {
        title: 'Round 18 Form',
        lang: 'en',
        pdfuaId: 2,
      });
      const rawLatin1 = res.bytes.toString('latin1');
      expect(rawLatin1).not.toContain('SuperSecret123');
      expect(res.acroFormOverlay.widgetCount).toBe(5); // pin + langs + 3 radios (disabled fieldset skipped)

      const doc = await PDFLib.PDFDocument.load(res.bytes.toString('base64'));
      const form = doc.getForm();
      expect(() => form.getField('inside_disabled_fs')).toThrow();

      const pinField = form.getField('pin');
      expect((pinField.acroField.getFlags() & (1 << 13)) !== 0).toBe(true); // Password bit
      expect(pinField.getText() || '').toBe('');

      const langsField = form.getField('langs');
      const langsFlags = langsField.acroField.getFlags();
      expect((langsFlags & (1 << 21)) !== 0).toBe(true); // MultiSelect bit
      expect((langsFlags & (1 << 17)) !== 0).toBe(false); // NOT Combo bit

      const radioField = form.getField('dup_choice');
      const radioFlags = radioField.acroField.getFlags();
      expect((radioFlags & (1 << 0)) !== 0).toBe(true); // ReadOnly bit propagated
      const kids = radioField.acroField.Kids();
      expect(kids.size()).toBe(3);
      const onNames = [];
      for (let i = 0; i < kids.size(); i += 1) {
        const kidDict = doc.context.lookup(kids.get(i));
        const apN = doc.context.lookup(doc.context.lookup(kidDict.get(PDFLib.PDFName.of('AP'))).get(PDFLib.PDFName.of('N')));
        const keys = apN.keys().map((k) => k.toString().replace(/^\//, ''));
        const onKeys = keys.filter((k) => k !== 'Off');
        expect(onKeys).toHaveLength(1);
        onNames.push(onKeys[0]);
      }
      expect(new Set(onNames).size).toBe(3);
    } finally {
      await browser.close();
    }
  }, 60_000);

  it('Round 19: stitcher merges 3-chunk multi-row-thead split tables preserving tfoot scope="row", counts rowspan in wide tables, and blocks meta refresh/srcdoc; polishAccessibleHtml skips interactive ancestors & Hebrew email hyphen; set_table_header emits colgroup/rowgroup', () => {
    const { JSDOM } = require('jsdom');
    const AccessibleHtmlEdit = require('../desktop/mcp/accessible_html_edit.cjs');
    const DOMParserCtor = new JSDOM('<!doctype html><html><body></body></html>').window.DOMParser;

    // 1. 3-chunk split table merge with 2-row <thead> and trailing <tfoot>
    const head2 = `<thead><tr><th rowspan="2">Account</th><th colspan="2">Budget</th></tr><tr><th>FY26</th><th>FY27</th></tr></thead>`;
    const p1 = `<!doctype html><html lang="en"><head><title>FY27 Book</title></head><body><main><h1>FY27 Book</h1><table>${head2}<tbody><tr><td>Row 1</td><td>100</td><td>110</td></tr></tbody></table></main></body></html>`;
    const p2 = `<!doctype html><html lang="en"><body><main><table>${head2}<tbody><tr><td>Row 2</td><td>150</td><td>160</td></tr></tbody></table></main></body></html>`;
    const p3 = `<!doctype html><html lang="en"><body><main><table>${head2}<tbody><tr><td>Row 3</td><td>200</td><td>230</td></tr></tbody><tfoot><tr><th>Total</th><th>$450</th><th>$500</th></tr></tfoot></table></main></body></html>`;

    const stitched = AccessibleHtmlEdit.stitchRemediatedHtmlSections([p1, p2, p3], { mergeSplitTables: true }, DOMParserCtor);
    expect(stitched.ok).toBe(true);
    expect(stitched.stats.splitTablesMerged).toBe(2);

    const sDoc = new JSDOM(stitched.html).window.document;
    const tables = sDoc.querySelectorAll('table');
    expect(tables).toHaveLength(1);
    const tbodyRows = Array.from(tables[0].querySelectorAll('tbody > tr'));
    expect(tbodyRows.map((r) => r.children[0].textContent.trim())).toEqual(['Row 1', 'Row 2', 'Row 3']);
    expect(tables[0].querySelectorAll('thead > tr')).toHaveLength(2);
    const tfootThs = Array.from(tables[0].querySelectorAll('tfoot th'));
    expect(tfootThs).toHaveLength(3);
    for (const th of tfootThs) expect(th.getAttribute('scope')).toBe('row');

    // 2. rowspan-aware wide-table detection (8 cols via rowspan=2 + colspan=7) + meta refresh/srcdoc rejection
    const wideP1 = `<!doctype html><html lang="en"><body><main><h1>Wide</h1><table><tr><th rowspan="2">Dept</th><th colspan="7">Metrics</th></tr><tr><td>1</td><td>2</td><td>3</td><td>4</td><td>5</td><td>6</td><td>7</td></tr></table></main></body></html>`;
    const wideP2 = `<!doctype html><html lang="en"><body><main><p>Notes.</p></main></body></html>`;
    const wideRes = AccessibleHtmlEdit.stitchRemediatedHtmlSections([wideP1, wideP2], {}, DOMParserCtor);
    expect(wideRes.stats.maxTableCols).toBe(8);
    expect(wideRes.stats.wideTablesTagged).toBe(1);

    expect(() => AccessibleHtmlEdit.stitchRemediatedHtmlSections([
      '<!doctype html><html lang="en"><head><meta http-equiv="refresh" content="0;url=https://evil.example"></head><body><p>A</p></body></html>',
      wideP2,
    ], {}, DOMParserCtor)).toThrow(/meta_refresh_blocked/i);
    expect(() => AccessibleHtmlEdit.stitchRemediatedHtmlSections([
      '<!doctype html><html lang="en"><body><div srcdoc="<p>bad</p>">A</div></body></html>',
      wideP2,
    ], {}, DOMParserCtor)).toThrow(/active_handler_blocked/i);

    // 3. polishAccessibleHtml skips interactive ancestors and strips leading Hebrew hyphen before email
    const polishRes = AccessibleHtmlEdit.polishAccessibleHtml(
      '<!doctype html><html lang="en"><body><button>Call 207-555-0100</button><summary>Email a@b.org</summary><label>Help desk@b.org</label><p>פנה ל-info@school.org או 207-555-0199</p></body></html>',
      {},
      DOMParserCtor,
    );
    expect(polishRes.stats.emailLinksAdded).toBe(1);
    expect(polishRes.stats.phoneLinksAdded).toBe(1);
    expect(polishRes.html).toContain('href="mailto:info@school.org"');
    expect(polishRes.html).not.toContain('mailto:-info@school.org');
    expect(polishRes.html).not.toMatch(/<button[^>]*>[^<]*<a\b/i);
    expect(polishRes.html).not.toMatch(/<summary[^>]*>[^<]*<a\b/i);
    expect(polishRes.html).not.toMatch(/<label[^>]*>[^<]*<a\b/i);

    // 4. set_table_header emits colgroup for colspan>1 and rowgroup for rowspan>1
    const tblHtml = '<!doctype html><html lang="en"><body><main><table><tr><td>Dept</td><td colspan="2">Totals</td></tr><tr><td rowspan="2">Math</td><td>1</td><td>2</td></tr><tr><td>3</td><td>4</td></tr></table></main></body></html>';
    const outline = AccessibleHtmlEdit.accessibleHtmlTool(tblHtml, 'outline', { kinds: ['table'] }, DOMParserCtor);
    const tblId = outline.items[0].id;
    const edited = AccessibleHtmlEdit.accessibleHtmlTool(tblHtml, 'edit', {
      operations: [{ op: 'set_table_header', id: tblId, first_row: true, first_column: true }],
    }, DOMParserCtor);
    expect(edited.ok).toBe(true);
    expect(edited.html).toContain('scope="colgroup"');
    expect(edited.html).toContain('scope="rowgroup"');
  });

  it('Round 20: batch index ignores SVG title hijacks, defends against /ObjStm zip-bombs & __proto__ JSON reports; entire desktop/mcp/*.cjs stack has zero unbounded inflateSync and zero bare JSON.parse', () => {
    const zlib = require('zlib');
    const BatchIndex = require('../desktop/mcp/remediation_batch_index.cjs');

    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-r20-'));
    try {
      // 1. parseWebHtmlMeta ignores inline <svg><title>Logo</title></svg> and uses real <head><title>
      const webFile = path.join(tmp, 'sample.html');
      fs.writeFileSync(
        webFile,
        '<!doctype html><html lang="prs" dir="rtl"><head><title>Real Budget Title</title></head><body><svg><title>Logo Icon</title></svg><h1>Heading Title</h1></body></html>',
        'utf8',
      );
      const webMeta = BatchIndex.parseWebHtmlMeta(webFile);
      expect(webMeta.title).toBe('Real Budget Title');
      expect(webMeta.lang).toBe('prs');
      expect(webMeta.hasRtl).toBe(true);

      // Even without <head>, SVG <title> must not hijack <h1>
      const bodyOnlyFile = path.join(tmp, 'body-only.html');
      fs.writeFileSync(bodyOnlyFile, '<body><svg><title>Decorative SVG</title></svg><h1>Actual H1</h1></body>', 'utf8');
      expect(BatchIndex.parseWebHtmlMeta(bodyOnlyFile).title).toBe('Actual H1');

      // 2. parseReportJson strips __proto__ while retaining valid fields
      const repFile = path.join(tmp, 'sample-remediation-report.json');
      fs.writeFileSync(
        repFile,
        '{"__proto__":{"polluted":true},"semanticAuditComplete":true,"aiVerificationIncomplete":false,"pdfUa":{"profile":"ua2","failedChecks":0,"passedChecks":123}}',
        'utf8',
      );
      const repParsed = BatchIndex.parseReportJson(repFile);
      expect(repParsed).toMatchObject({ aiComplete: true, profile: 'UA-2', afterFailed: 0, afterPassed: 123 });
      expect(({}).polluted).toBeUndefined();

      // 3. inspectPdfQuick safely skips a FlateDecode /ObjStm zip-bomb (>16 MiB inflated)
      const bombRaw = Buffer.alloc(18 * 1024 * 1024, 0x20); // compresses to ~18 KB
      const bombDeflated = zlib.deflateSync(bombRaw);
      const fakePdf = Buffer.concat([
        Buffer.from('%PDF-2.0\n1 0 obj\n<</Type /ObjStm /Length ' + bombDeflated.length + ' /Filter /FlateDecode>>\nstream\n', 'latin1'),
        bombDeflated,
        Buffer.from('\nendstream\nendobj\n2 0 obj\n<</Type /Page /MediaBox [0 0 612 792]>>\nendobj\n%%EOF\n', 'latin1'),
      ]);
      const bombPdf = path.join(tmp, 'bomb.pdf');
      fs.writeFileSync(bombPdf, fakePdf);
      const info = BatchIndex.inspectPdfQuick(bombPdf);
      expect(info.numPages).toBe(1);
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }

    // 4. Repo-wide static invariant across desktop/mcp/*.cjs
    const mcpDir = path.join(ROOT, 'desktop/mcp');
    const cjsFiles = fs.readdirSync(mcpDir).filter((f) => f.endsWith('.cjs')).sort();
    expect(cjsFiles.length).toBeGreaterThan(20);
    const unboundedInflates = [];
    const bareJsonParses = [];
    for (const name of cjsFiles) {
      const lines = fs.readFileSync(path.join(mcpDir, name), 'utf8').split(/\r?\n/);
      lines.forEach((line, idx) => {
        if (/(?:inflateSync|inflateRawSync)\(/.test(line) && !line.includes('maxOutputLength')) {
          unboundedInflates.push(`${name}:${idx + 1}`);
        }
        if (line.includes('JSON.parse(') && !line.includes('__proto__') && !line.includes('safeReviver') && !line.includes('safeJsonReviver')) {
          bareJsonParses.push(`${name}:${idx + 1}: ${line.trim()}`);
        }
      });
    }
    expect(unboundedInflates).toEqual([]);
    expect(bareJsonParses).toEqual([]);
  });

  it('Round 21: hardens active-content sanitizer, showcase builder, bundle/Braille exporter, Before/After, verification cues/Visual QA, and Google intake', async () => {
    const { PDFDocument, PDFName, PDFString } = PDFLib;
    const Verification = require('../desktop/mcp/remediation_verification.cjs');
    const tmp = makeTmp('allo-r21-');

    // 1. ActiveSanitizer: /Names -> /JavaScript with indirect /Kids and inline direct /S /JavaScript dict
    const nameTreeDoc = await PDFDocument.create();
    nameTreeDoc.addPage([612, 792]);
    const ntCtx = nameTreeDoc.context;
    const inlineJsDict = ntCtx.obj({ S: PDFName.of('JavaScript'), JS: PDFString.of('app.alert(1);') });
    const leafKid = ntCtx.register(ntCtx.obj({ Names: ntCtx.objArray ? undefined : [PDFString.of('fn'), inlineJsDict] }));
    const jsRoot = ntCtx.register(ntCtx.obj({ Kids: [leafKid] }));
    nameTreeDoc.catalog.set(PDFName.of('Names'), ntCtx.register(ntCtx.obj({ JavaScript: jsRoot })));
    // Chained /Next array with an allowed /GoTo action and a disallowed /JavaScript action
    const linkAnnot = ntCtx.register(ntCtx.obj({
      Type: PDFName.of('Annot'),
      Subtype: PDFName.of('Link'),
      Rect: [0, 0, 50, 50],
      A: ntCtx.obj({
        S: PDFName.of('URI'),
        URI: PDFString.of('https://www.portlandschools.org/'),
        Next: [
          ntCtx.obj({ S: PDFName.of('JavaScript'), JS: PDFString.of('app.alert(2);') }),
          ntCtx.obj({ S: PDFName.of('URI'), URI: PDFString.of('https://www.maine.gov/') }),
        ],
      }),
    }));
    nameTreeDoc.getPage(0).node.set(PDFName.of('Annots'), ntCtx.obj([linkAnnot]));
    const ntBytes = Buffer.from(await nameTreeDoc.save({ useObjectStreams: false }));
    const ntInspected = await ActiveSanitizer.inspectPdfActiveContent(ntBytes);
    expect(ntInspected.hasActiveContent).toBe(true);
    expect(ntInspected.canAutoSanitize).toBe(true);
    const ntSan = await ActiveSanitizer.sanitizePdfActiveContent(ntBytes);
    expect(ntSan.ok).toBe(true);
    expect(ntSan.after.totalFindings).toBe(0);
    expect(ntSan.bytes.toString('latin1')).toContain('https://www.portlandschools.org/');
    expect(ntSan.bytes.toString('latin1')).toContain('https://www.maine.gov/');

    // /XFA and javascript: /URI must be flagged as high_risk and blocked by default
    const xfaDoc = await PDFDocument.create();
    xfaDoc.addPage([612, 792]);
    const xCtx = xfaDoc.context;
    xfaDoc.catalog.set(PDFName.of('AcroForm'), xCtx.obj({ XFA: PDFString.of('<template/>') }));
    xfaDoc.getPage(0).node.set(PDFName.of('Annots'), xCtx.obj([
      xCtx.obj({ Type: PDFName.of('Annot'), Subtype: PDFName.of('Link'), Rect: [0, 0, 20, 20], A: xCtx.obj({ S: PDFName.of('URI'), URI: PDFString.of('java\tscript:alert(1)') }) }),
    ]));
    const xfaBytes = Buffer.from(await xfaDoc.save({ useObjectStreams: false }));
    const xfaSan = await ActiveSanitizer.sanitizePdfActiveContent(xfaBytes);
    expect(xfaSan.ok).toBe(false);
    expect(xfaSan.blockedByHighRisk).toBe(true);
    expect(xfaSan.before.highRiskFindings.map((f) => f.type).sort()).toEqual(['UnsafeURI', 'XFA']);

    // sanitizePdfFile refuses case-differing same-path overwrite on win32
    const origPdf = path.join(tmp, 'CaseTest.pdf');
    fs.writeFileSync(origPdf, ntBytes);
    if (process.platform === 'win32') {
      await expect(ActiveSanitizer.sanitizePdfFile(origPdf, path.join(tmp, 'casetest.pdf'))).rejects.toThrow(/refuses to overwrite/i);
    }

    // 2. ShowcaseBuilder
    expect(ShowcaseBuilder.sanitizePortalHref('java\tscript:alert(1)')).toBe('');
    expect(ShowcaseBuilder.sanitizePortalHref('java\nscript:alert(1)')).toBe('');
    const portalDir = path.join(tmp, 'portal-r21');
    const portal = ShowcaseBuilder.buildOrganizationShowcasePortal({
      outputDir: portalDir,
      orgName: 'Round 21 School',
      accentColor: '#fef08a',
      results: [{ id: 'd1', title: 'Bad Count', origFailedChecks: 'abc', newFailedChecks: 0, newPassedChecks: 100, relHtml: 'd1.html' }],
    });
    const idxHtml = fs.readFileSync(portal.indexPath, 'utf8');
    expect(idxHtml).toContain('--brand:#0f2942;');
    expect(idxHtml).not.toContain('NaN');
    expect(idxHtml).toContain('class="pill unverified">Baseline unavailable</span>');
    const portalAlphaDir = path.join(tmp, 'portal-r21-alpha');
    const portalAlpha = ShowcaseBuilder.buildOrganizationShowcasePortal({
      outputDir: portalAlphaDir,
      orgName: 'Alpha School',
      accentColor: '#0f294200',
      results: [],
    });
    expect(fs.readFileSync(portalAlpha.indexPath, 'utf8')).toContain('--brand:#0f2942;');
    const reqHtml = fs.readFileSync(portal.requestPath, 'utf8');
    expect(reqHtml).not.toMatch(/\bonsubmit=/i);
    expect(reqHtml).toContain('class="skip-link"');
    expect(reqHtml).toContain('id="main-content"');
    const baHtml = fs.readFileSync(portal.comparePath, 'utf8');
    expect(baHtml).toContain("btnHtml.setAttribute('aria-pressed', 'true')");
    expect(baHtml).toContain('[\\x00-\\x1f\\x7f]');

    // 3. BundleExport
    const longWord = 'a'.repeat(55);
    const wrapped = BundleExport.fallbackTextToBrf(longWord, 20);
    const wrappedLines = wrapped.trim().split(/\r?\n/);
    expect(wrappedLines.length).toBe(3);
    expect(wrappedLines.join('')).toBe(longWord);
    const lvDoc = BundleExport.injectLowVisionToolbar('<html><head></head><body><main><p>Body text &amp;lt;tag&amp;gt;.</p></main></body></html>');
    expect(lvDoc).toContain('data-allo-low-vision-bar="1"');
    const plainBrf = BundleExport.htmlToPlainTextForBraille(lvDoc);
    expect(plainBrf).not.toContain('Low-Vision Controls');
    expect(plainBrf).toContain('&lt;tag&gt;');
    const srcHtml = path.join(tmp, 'src.html');
    fs.writeFileSync(srcHtml, '<html lang="en"><body><h1>Title</h1><p>Hello</p></body></html>', 'utf8');
    const bundleRes = await BundleExport.exportAccessibleBundle({
      htmlPath: srcHtml,
      outputDir: path.join(tmp, 'bundle-out'),
      stem: 'CON',
      formats: ['html', 'brf'],
    });
    expect(path.basename(bundleRes.manifest.artifacts.html.path)).toBe('_CON.html');
    expect(path.basename(bundleRes.manifest.artifacts.brf.path)).toBe('_CON.brf');

    // 4. BeforeAfter
    const srLines = BeforeAfter.buildAfterScreenReaderLines('<p>Literal &amp;lt;script&amp;gt; tag</p>');
    expect(srLines[0]).toBe('[Paragraph] Literal &lt;script&gt; tag');
    const unverifiedBa = BeforeAfter.generateBeforeAfterHtml({ title: 'Draft', remediatedHtml: '<p>Hello</p>' });
    expect(unverifiedBa).not.toContain('PDF/UA-2 & WCAG 2.1 AA Verified');
    expect(unverifiedBa).toContain('Human Review Required');

    // 5. Verification
    const escalatedHigh = Verification.normalizeAiVisualQa({
      status: 'pass',
      pagesInspected: 10,
      totalPdfPages: 4,
      pageNumbersInspected: [1, 2, 3, 4],
      findings: [{ page: 2, area: 'table', severity: 'serious', finding: 'Table header clipped' }],
    });
    expect(escalatedHigh.status).toBe('issues-found');
    expect(escalatedHigh.pagesInspected).toBe(4);
    expect(escalatedHigh.totalPdfPages).toBe(4);
    const escalatedMod = Verification.normalizeAiVisualQa({
      status: 'pass',
      pagesInspected: 2,
      totalPdfPages: 5,
      findings: [{ page: 1, area: 'margins', severity: 'moderate', finding: 'Tight right margin' }],
    });
    expect(escalatedMod.status).toBe('pass-with-notes');
    const cuesHtml = '<body><div data-allo-review-chrome="1"><div class="inner"><p>Items in red inside chrome.</p></div><p>Also yellow box inside chrome.</p></div><p>Red&ndash;Early release</p></body>';
    const cues = Verification.colourMeaningCues(cuesHtml);
    expect(cues.length).toBe(1);
    expect(cues[0].quote).toContain('Red\u2013Early release');
    expect(cues[0].quote).not.toContain('inside chrome');

    // 6. GoogleIntake
    await expect(
      GoogleIntake.fetchPublicGoogleDocToFile('https://drive.google.com/file/d/1ZyXwVuTsRqPoNmLkJiHgFeDc/view', tmp, {
        fetchImpl: async () => ({ ok: false, status: 302, headers: new Headers({ location: 'https://drive.usercontent.google.com:8443/download?id=1' }) }),
      })
    ).rejects.toThrow(/unexpected redirect outside trusted Google/i);
    await expect(
      GoogleIntake.fetchPublicGoogleDocToFile('https://drive.google.com/file/d/1ZyXwVuTsRqPoNmLkJiHgFeDc/view', tmp, {
        fetchImpl: async () => ({ ok: false, status: 302, headers: new Headers({ location: 'https://user@drive.usercontent.google.com/download?id=1' }) }),
      })
    ).rejects.toThrow(/unexpected redirect outside trusted Google/i);
    const savedNul = await GoogleIntake.fetchPublicGoogleDocToFile('https://drive.google.com/file/d/1ZyXwVuTsRqPoNmLkJiHgFeDc/view', tmp, {
      fileStem: 'NUL',
      fetchImpl: async () => ({
        ok: true,
        status: 200,
        url: 'https://drive.usercontent.google.com/download?id=1ZyXwVuTsRqPoNmLkJiHgFeDc',
        arrayBuffer: async () => Buffer.from('%PDF-1.7\n%%EOF'),
      }),
    });
    expect(path.basename(savedNul.filePath)).toBe('_NUL.pdf');
  });
});
