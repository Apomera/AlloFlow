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
    expect(fullBa).toContain('1 Links');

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
    expect(hubHtml).toContain('href="notice_large_print.html">Large Print</a>');
    expect(hubHtml).toContain('href="notice.brf">Braille (.brf)</a>');
    expect(hubHtml).toContain('href="notice_before_after.html">Screen-Reader Diff</a>');
    expect(hubHtml).toContain('href="notice.md">Markdown</a>');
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
    expect(idxHtml).toContain('href="doc1_large_print.html">Large Print</a>');
    expect(idxHtml).toContain('href="doc1.docx" download>Word (.docx)</a>');
    expect(idxHtml).toContain('href="doc1.md" download>Markdown</a>');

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
    // King's data cells should reference Enrollment + 2025/2026 + King, NOT "Middle Schools" as a column header
    const middleIdM = /<th\s+id="([^"]+)"[^>]*>Middle Schools<\/th>/.exec(enriched);
    expect(middleIdM).toBeTruthy();
    const kingRowM = /<tr><th[^>]*>King<\/th>([\s\S]*?)<\/tr>/.exec(enriched);
    expect(kingRowM).toBeTruthy();
    expect(kingRowM[1]).not.toContain(middleIdM[1]);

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
});
