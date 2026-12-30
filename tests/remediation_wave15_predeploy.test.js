import { afterAll, describe, expect, it } from 'vitest';
import { createHash } from 'node:crypto';
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { createRequire } from 'node:module';
import zlib from 'node:zlib';
import { JSDOM } from 'jsdom';
import { presentCopies } from './helpers/build_mirrors.js';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const PDFLib = require(resolve(ROOT, 'desktop/mcp/vendor/pdf-lib.min.js'));
const Driver = require(resolve(ROOT, 'desktop/mcp/remediation_headless_driver.cjs'));
const Verification = require(resolve(ROOT, 'desktop/mcp/remediation_verification.cjs'));
const BuildMcpb = require(resolve(ROOT, 'desktop/mcp/build_mcpb.cjs'));
const PdfValidator = require(resolve(ROOT, 'view_pdf_validator_module.js'));

const scratch = mkdtempSync(join(tmpdir(), 'alloflow-wave15-'));
afterAll(() => {
  rmSync(scratch, { recursive: true, force: true });
});

function sha256File(p) {
  return createHash('sha256').update(readFileSync(p)).digest('hex');
}

function loadDocPipelineInstance() {
  const dom = new JSDOM('<!DOCTYPE html><html lang="en"><head><title>Wave 15</title></head><body></body></html>', {
    url: 'http://localhost/',
    runScripts: 'outside-only',
  });
  const win = dom.window;
  const vmCtx = dom.getInternalVMContext();
  win.PDFLib = PDFLib;
  win.TextEncoder = TextEncoder;
  win.TextDecoder = TextDecoder;
  win.Uint8Array = Uint8Array;
  win.ArrayBuffer = ArrayBuffer;
  win.AlloModules = {};
  const vm = require('node:vm');
  vm.runInContext(readFileSync(resolve(ROOT, 'runtime_assets/document/dompurify-3.4.17/purify.min.js'), 'utf8'), vmCtx);
  vm.runInContext(readFileSync(resolve(ROOT, 'verification_policy_module.js'), 'utf8'), vmCtx);
  vm.runInContext(readFileSync(resolve(ROOT, 'view_pdf_validator_module.js'), 'utf8'), vmCtx);
  vm.runInContext(readFileSync(resolve(ROOT, 'doc_pipeline_module.js'), 'utf8'), vmCtx);
  const pipeline = win.AlloModules.createDocPipeline({
    state: {},
    callGemini: null,
    callGeminiVision: null,
    callImagen: null,
    addToast() {},
    t: (k) => k,
    updateExportPreview() {},
    getDefaultTitle: () => 'Wave 15 Doc',
  });
  return { dom, win, pipeline };
}

describe('Wave 15 P0-1 & P0-2: Remote MCP canary schema parity and Stage 7 substitute fonts', () => {
  it('keeps pilot-release-canary.cjs EXPECTED.databaseSchema locked to PILOT_DATABASE_SCHEMA_VERSION', () => {
    const pilotEnv = readFileSync(resolve(ROOT, 'services/alloflow-remote-mcp/src/pilot-env.ts'), 'utf8');
    const schemaMatch = /PILOT_DATABASE_SCHEMA_VERSION\s*=\s*(\d+)/.exec(pilotEnv);
    expect(schemaMatch).not.toBeNull();
    const { EXPECTED } = require(resolve(ROOT, 'services/alloflow-remote-mcp/scripts/pilot-release-canary.cjs'));
    expect(EXPECTED.databaseSchema).toBe(Number(schemaMatch[1]));
    expect(EXPECTED.databaseSchema).toBe(8);
  });

  it('mirrors all 16 vendored Stage 7 substitute TTFs + notices across desktop bundles and resolves them locally first', () => {
    const srcDir = resolve(ROOT, 'vendor/fonts/substitutes');
    const files = readdirSync(srcDir).sort();
    expect(files.filter((f) => f.endsWith('.ttf'))).toHaveLength(16);
    expect(files).toContain('THIRD_PARTY_NOTICES.md');

    for (const mirrorBase of presentCopies(['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build'])) {
      const mirrorDir = resolve(ROOT, mirrorBase, 'vendor/fonts/substitutes');
      for (const f of files) {
        const mirrorPath = join(mirrorDir, f);
        expect(existsSync(mirrorPath), `missing mirror ${mirrorPath}`).toBe(true);
        expect(sha256File(mirrorPath)).toBe(sha256File(join(srcDir, f)));
      }
    }

    // Driver routes: keep external 36-route contract intact AND add 32 first-party routes.
    expect(Driver.SUBSTITUTE_FONT_ROUTES.size).toBe(36);
    expect(Driver.FIRST_PARTY_SUBSTITUTE_FONT_ROUTES.size).toBe(32);
    expect(Driver.FIRST_PARTY_SUBSTITUTE_FONT_ROUTES.has('http://127.0.0.1/app/vendor/fonts/substitutes/LiberationSans-Regular.ttf')).toBe(true);
    expect(Driver.FIRST_PARTY_SUBSTITUTE_FONT_ROUTES.has('https://alloflow-cdn.pages.dev/vendor/fonts/substitutes/Tinos_400Regular.ttf')).toBe(true);

    // Every family/style resolves from vendor/fonts/substitutes/ first.
    const expectedDirLower = srcDir.toLowerCase();
    for (const fam of ['sans', 'times', 'serif', 'mono']) {
      for (const style of ['reg', 'bold', 'italic', 'bolditalic']) {
        const res = Driver.resolveLocalSubstituteFont(fam, style);
        expect(res, `${fam}:${style}`).not.toBeNull();
        expect(res.filePath.toLowerCase().startsWith(expectedDirLower)).toBe(true);
        expect(Driver.validateTrueTypeFontBuffer(res.bytes)).toBe(true);
      }
    }

    // build_mcpb source map includes all 17 substitute font files under assets/vendor/fonts/substitutes/.
    const bundleFiles = BuildMcpb.getBundleSourceFiles({ includeRuntime: false });
    for (const f of files) {
      expect(bundleFiles['assets/vendor/fonts/substitutes/' + f]).toBe(join(srcDir, f));
    }
  });
});

describe('Wave 15 P0-3: AcroForm extraction, FERPA redaction, dead guard fix, and /TU tooltips', () => {
  it('fixes the dead __alloSourceFormFields guard in 03b_core_fix_loop.js and doc_pipeline_module.js', () => {
    const fixLoop = readFileSync(resolve(ROOT, 'remediation_modules/pipeline/03b_core_fix_loop.js'), 'utf8');
    const bundle = readFileSync(resolve(ROOT, 'doc_pipeline_module.js'), 'utf8');
    for (const text of [fixLoop, bundle]) {
      expect(text).toContain('_srcForms.fields || _srcForms.widgets || _srcForms.count');
      expect(text).not.toContain('window.__alloSourceFormFields && window.__alloSourceFormFields.count > 0');
    }
  });

  it('extracts /TU labels, 1-based page numbers, and options while redacting PII values when consent: false', async () => {
    const { dom, pipeline } = loadDocPipelineInstance();
    try {
      const doc = await PDFLib.PDFDocument.create();
      const page1 = doc.addPage([612, 792]);
      const page2 = doc.addPage([612, 792]);
      const form = doc.getForm();

      const tf = form.createTextField('student.ssn');
      tf.setText('123-45-6789');
      tf.addToPage(page1, { x: 72, y: 700, width: 160, height: 20 });
      tf.acroField.dict.set(PDFLib.PDFName.of('TU'), PDFLib.PDFString.of('Student Identification Number'));

      const dd = form.createDropdown('grade.level');
      dd.addOptions(['Grade 9', 'Grade 10', 'Grade 11', 'Grade 12']);
      dd.select('Grade 11');
      dd.addToPage(page2, { x: 72, y: 650, width: 140, height: 20 });
      dd.acroField.dict.set(PDFLib.PDFName.of('TU'), PDFLib.PDFString.of('Current Grade Level'));

      const bytes = await doc.save();

      // consent: false -> structure/labels/pages/options present, ZERO student values leaked!
      const safeRes = await pipeline.extractPdfFormFieldsDeterministic(bytes, { consent: false });
      expect(safeRes.hadForm).toBe(true);
      expect(safeRes.suppressedForConsent).toBe(true);
      expect(safeRes.fieldText).toBe('');
      expect(safeRes.fields).toHaveLength(2);
      expect(safeRes.fields[0]).toMatchObject({
        name: 'student.ssn',
        type: 'Text',
        label: 'Student Identification Number',
        page: 1,
        value: null,
      });
      expect(safeRes.fields[1]).toMatchObject({
        name: 'grade.level',
        type: 'Dropdown',
        label: 'Current Grade Level',
        page: 2,
        value: null,
        options: ['Grade 9', 'Grade 10', 'Grade 11', 'Grade 12'],
      });
      expect(JSON.stringify(safeRes)).not.toContain('123-45-6789');

      // consent: true -> populated values + nonce-prefixed fieldText.
      const consentRes = await pipeline.extractPdfFormFieldsDeterministic(bytes, { consent: true });
      expect(consentRes.suppressedForConsent).toBe(false);
      expect(consentRes.fields[0].value).toBe('123-45-6789');
      expect(consentRes.fields[1].value).toEqual(['Grade 11']);
      expect(consentRes.fieldText).toContain('123-45-6789');
    } finally {
      dom.window.close();
    }
  });

  it('writes /TU tooltips onto AcroForm fields created by overlayPdfFormFields (ASCII and Unicode)', async () => {
    const { dom, pipeline } = loadDocPipelineInstance();
    try {
      const doc = await PDFLib.PDFDocument.create();
      doc.addPage([612, 792]);
      const baseBytes = await doc.save();

      const candidates = [
        { id: 'f1', page: 1, kind: 'text', x: 72, y: 700, w: 180, h: 18, label: 'Student Name' },
        { id: 'f2', page: 1, kind: 'checkbox', x: 72, y: 660, w: 16, h: 16, label: 'Confirmación de padre' },
      ];
      const accepted = { f1: { label: 'Student Name' }, f2: { label: 'Confirmación de padre' } };
      const out = await pipeline.overlayPdfFormFields(baseBytes, candidates, accepted);
      expect(out.created).toBe(2);

      const reloaded = await PDFLib.PDFDocument.load(out.bytes);
      const fields = reloaded.getForm().getFields();
      expect(fields).toHaveLength(2);
      const tus = fields.map((f) => {
        const raw = f.acroField.dict.get(PDFLib.PDFName.of('TU'));
        return raw && typeof raw.decodeText === 'function' ? raw.decodeText() : String(raw || '');
      });
      expect(tus).toContain('Student Name');
      expect(tus).toContain('Confirmación de padre');
    } finally {
      dom.window.close();
    }
  });
});

describe('Wave 15B: Upgraded view_pdf_validator_module.js & in-place PDF/UA-2 MathML /AF', () => {
  it('inflates FlateDecode XMP, validates PDF/UA-2 + MathML /AF + /RoleMap + /Widget + /Suspects + heading skips', async () => {
    const { PDFDocument, PDFName, PDFArray, PDFDict, PDFRawStream, PDFString, PDFHexString, PDFNumber, PDFBool } = PDFLib;
    const doc = await PDFDocument.create();
    doc.setTitle('Wave 15 PDF/UA-2 Math Sample');
    const page = doc.addPage([612, 792]);
    const ctx = doc.context;

    // Add a properly labelled Widget with /TU and /StructParent, plus /Tabs /S
    const widgetRef = ctx.register(ctx.obj({
      Type: PDFName.of('Annot'),
      Subtype: PDFName.of('Widget'),
      FT: PDFName.of('Tx'),
      T: PDFString.of('answer'),
      TU: PDFString.of('Equation solution'),
      Contents: PDFString.of('Equation solution'),
      Rect: [72, 620, 220, 640],
      StructParent: PDFNumber.of(1),
    }));
    page.node.set(PDFName.of('Annots'), ctx.obj([widgetRef]));
    page.node.set(PDFName.of('Tabs'), PDFName.of('S'));

    // Custom role /CustomTitle mapped via /RoleMap -> /H1, plus H3 (triggers heading-skip note)
    const h1Ref = ctx.register(ctx.obj({
      Type: PDFName.of('StructElem'),
      S: PDFName.of('CustomTitle'),
      Pg: page.ref,
      K: ctx.obj({ Type: PDFName.of('MCR'), Pg: page.ref, MCID: PDFNumber.of(0) }),
      ActualText: PDFString.of('Quadratic Formula'),
    }));
    const h3Ref = ctx.register(ctx.obj({
      Type: PDFName.of('StructElem'),
      S: PDFName.of('H3'),
      Pg: page.ref,
      K: ctx.obj({ Type: PDFName.of('MCR'), Pg: page.ref, MCID: PDFNumber.of(1) }),
      ActualText: PDFString.of('Skipped Heading'),
    }));

    // Formula StructElem with MathML /AF
    const mathXml = '<?xml version="1.0" encoding="UTF-8"?><math xmlns="http://www.w3.org/1998/Math/MathML"><mi>x</mi><mo>=</mo><mn>2</mn></math>';
    const efDict = PDFDict.fromMapWithContext(new Map([
      [PDFName.of('Type'), PDFName.of('EmbeddedFile')],
      [PDFName.of('Subtype'), PDFName.of('application/mathml+xml')],
    ]), ctx);
    const efRef = ctx.register(PDFRawStream.of(efDict, new TextEncoder().encode(mathXml)));
    const fsRef = ctx.register(ctx.obj({
      Type: PDFName.of('Filespec'),
      F: PDFString.of('formula-1.mml'),
      UF: PDFHexString.fromText('formula-1.mml'),
      AFRelationship: PDFName.of('Supplement'),
      EF: ctx.obj({ F: efRef, UF: efRef }),
    }));
    const formulaRef = ctx.register(ctx.obj({
      Type: PDFName.of('StructElem'),
      S: PDFName.of('Formula'),
      Pg: page.ref,
      K: ctx.obj({ Type: PDFName.of('MCR'), Pg: page.ref, MCID: PDFNumber.of(2) }),
      Alt: PDFString.of('x equals 2'),
      AF: ctx.obj([fsRef]),
    }));

    const pdf2NsRef = ctx.register(ctx.obj({
      Type: PDFName.of('Namespace'),
      NS: PDFString.of('http://iso.org/pdf2/ssn'),
    }));
    const docElemRef = ctx.register(ctx.obj({
      Type: PDFName.of('StructElem'),
      S: PDFName.of('Document'),
      NS: pdf2NsRef,
      K: ctx.obj([h1Ref, h3Ref, formulaRef]),
    }));
    const stRootRef = ctx.register(ctx.obj({
      Type: PDFName.of('StructTreeRoot'),
      RoleMap: ctx.obj({ CustomTitle: PDFName.of('H1') }),
      Namespaces: ctx.obj([pdf2NsRef]),
      K: docElemRef,
      ParentTree: ctx.register(ctx.obj({ Nums: PDFArray.withContext(ctx) })),
    }));
    doc.catalog.set(PDFName.of('StructTreeRoot'), stRootRef);
    doc.catalog.set(PDFName.of('MarkInfo'), ctx.obj({ Marked: PDFBool.True }));
    doc.catalog.set(PDFName.of('Lang'), PDFString.of('en'));
    doc.catalog.set(PDFName.of('ViewerPreferences'), ctx.obj({ DisplayDocTitle: PDFBool.True }));
    doc.catalog.set(PDFName.of('Version'), PDFName.of('2.0'));
    const outlineItemRef = ctx.register(ctx.obj({ Title: PDFString.of('Quadratic Formula') }));
    doc.catalog.set(PDFName.of('Outlines'), ctx.register(ctx.obj({ Type: PDFName.of('Outlines'), First: outlineItemRef, Last: outlineItemRef, Count: PDFNumber.of(1) })));

    // FlateDecode-compressed PDF/UA-2 XMP packet!
    const xmp = [
      '<?xpacket begin="\uFEFF" id="W5M0MpCehiHzreSzNTczkc9d"?>',
      '<x:xmpmeta xmlns:x="adobe:ns:meta/">',
      '<rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">',
      '<rdf:Description xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:pdfuaid="http://www.aiim.org/pdfua/ns/id/">',
      '<dc:title><rdf:Alt><rdf:li xml:lang="x-default">Wave 15 PDF/UA-2 Math Sample</rdf:li></rdf:Alt></dc:title>',
      '<pdfuaid:part>2</pdfuaid:part><pdfuaid:rev>2024</pdfuaid:rev>',
      '</rdf:Description></rdf:RDF></x:xmpmeta><?xpacket end="w"?>',
    ].join('');
    const compressedXmp = new Uint8Array(zlib.deflateSync(Buffer.from(xmp, 'utf8')));
    const metaDict = PDFDict.fromMapWithContext(new Map([
      [PDFName.of('Type'), PDFName.of('Metadata')],
      [PDFName.of('Subtype'), PDFName.of('XML')],
      [PDFName.of('Filter'), PDFName.of('FlateDecode')],
    ]), ctx);
    doc.catalog.set(PDFName.of('Metadata'), ctx.register(PDFRawStream.of(metaDict, compressedXmp)));

    const report = await PdfValidator.validateExportedPdfBytes(await doc.save(), { pdfLib: PDFLib });
    expect(report.summary.overall).toBe('PASS');
    expect(report.uaClaim.declaredInXmp).toBe(true);
    expect(report.uaClaim.pdfuaPart).toBe(2);
    expect(report.uaClaim.pdfuaRev).toBe('2024');
    expect(report.uaClaim.pdfVersion).toBe('2.0');
    expect(report.uaClaim.xmpCompressed).toBe(true);
    expect(report.uaClaim.xmpUnreadable).toBe(false);
    expect(report.cellChecks.formulasWithMathMlAf).toBe(1);
    expect(report.structureTally.byRole.H1).toBe(1); // CustomTitle mapped via /RoleMap -> H1
    expect(report.widgetAnnots).toEqual({ total: 1, withTu: 1, withContents: 1, withStructParent: 1 });
    expect(report.readingNotes.some((n) => n.id === 'heading-skip')).toBe(true);

    // Now break /Version, /Suspects, and widget /TU -> all three checks must FAIL.
    doc.catalog.delete(PDFName.of('Version'));
    doc.catalog.set(PDFName.of('MarkInfo'), ctx.obj({ Marked: PDFBool.True, Suspects: PDFBool.True }));
    const brokenWidget = ctx.lookup(widgetRef);
    brokenWidget.delete(PDFName.of('TU'));
    brokenWidget.delete(PDFName.of('StructParent'));
    const failReport = await PdfValidator.validateExportedPdfBytes(await doc.save(), { pdfLib: PDFLib });
    const byRule = Object.fromEntries(failReport.checks.map((c) => [c.rule, c.status]));
    expect(byRule['PDF/UA-2 requires PDF 2.0 (/Version 2.0)']).toBe('fail');
    expect(byRule['MarkInfo /Suspects is not true']).toBe('fail');
    expect(byRule['Widget annotations have /TU tooltip (PDF/UA 7.18.1)']).toBe('fail');
    expect(byRule['Widget annotations reachable from the tag tree (/StructParent)']).toBe('fail');
  });

  it('embeds MathML /AF, Catalog /Names /EmbeddedFiles, and /Version /2.0 in browser createTaggedPdf when meta.pdfuaPart === 2', async () => {
    const { dom, pipeline } = loadDocPipelineInstance();
    try {
      const srcDoc = await PDFLib.PDFDocument.create();
      const page = srcDoc.addPage([612, 792]);
      const font = await srcDoc.embedFont(PDFLib.StandardFonts.Helvetica);
      page.drawText('Algebra Formula Sheet', { x: 72, y: 720, size: 18, font });
      page.drawText('x = 2', { x: 72, y: 680, size: 12, font });
      const srcBytes = await srcDoc.save();
      const srcB64 = Buffer.from(srcBytes).toString('base64');

      const html = `<!DOCTYPE html><html lang="en"><head><title>Algebra Formula Sheet</title></head><body><main>
        <h1>Algebra Formula Sheet</h1>
        <math xmlns="http://www.w3.org/1998/Math/MathML" aria-label="x equals 2"><mi>x</mi><mo>=</mo><mn>2</mn></math>
      </main></body></html>`;

      const res = await pipeline.createTaggedPdf(srcBytes, { accessibleHtml: html }, {
        title: 'Algebra Formula Sheet',
        lang: 'en',
        pdfuaPart: 2,
      });
      expect(res.bytes).toBeInstanceOf(Uint8Array);
      expect(res.summary.pdfuaPart).toBe(2);
      expect(res.summary.mathMlAfCount).toBe(1);

      const validated = await PdfValidator.validateExportedPdfBytes(res.bytes, { pdfLib: PDFLib });
      expect(validated.catalogChecks.pdfVersion).toBe('2.0');
      expect(validated.cellChecks.formulasWithMathMlAf).toBe(1);

      const loaded = await PDFLib.PDFDocument.load(res.bytes);
      const names = loaded.catalog.lookup(PDFLib.PDFName.of('Names'));
      expect(names && names.get(PDFLib.PDFName.of('EmbeddedFiles'))).toBeTruthy();
      expect(loaded.catalog.get(PDFLib.PDFName.of('AF'))).toBeTruthy();
    } finally {
      dom.window.close();
    }
  });
});

describe('Wave 15C: veraPDF ua2 profile support and MCP Resource Templates', () => {
  it('supports profile "ua2" in remediation_verification.cjs while still rejecting mismatched ua2 under default ua1', () => {
    const ua2Report = {
      report: {
        jobs: [{
          validationResult: [{
            compliant: true,
            profileName: 'PDF/UA-2 + Tagged PDF validation profile',
            details: { failedRules: 0, failedChecks: 0, passedRules: 42, passedChecks: 180 },
          }],
        }],
      },
    };
    // Default (ua1) MUST reject a PDF/UA-2 report.
    expect(() => Verification.parsePdfUaCliReport(ua2Report, 0)).toThrow(/PDF\/UA-1/);
    // Explicit ua2 MUST accept it and return profile: 'ua2'.
    const parsed = Verification.parsePdfUaCliReport(ua2Report, 0, { profile: 'ua2' });
    expect(parsed.profile).toBe('ua2');
    expect(parsed.counts.passedChecks).toBe(180);

    const artifact = { sha256: 'a'.repeat(64), size: 1024 };
    const ua2Val = {
      status: 'compliant',
      validator: 'veraPDF',
      profile: 'ua2',
      validatorVersion: '1.30.2',
      failedRules: 0,
      failedChecks: 0,
      passedRules: 42,
      passedChecks: 180,
      inputSha256: artifact.sha256,
      inputBytes: artifact.size,
      validatedAt: '2026-12-06T00:00:00.000Z',
      validationDurationMs: 120,
    };
    expect(() => Verification.normalizePdfUaValidation(ua2Val, artifact)).toThrow();
    expect(Verification.normalizePdfUaValidation(ua2Val, artifact, { profile: 'ua2' }).profile).toBe('ua2');

    const evUa2 = Verification.pdfUaEvidence({
      validator: 'veraPDF CLI',
      profile: 'ua2',
      compliant: true,
      failedChecks: 0,
      failedRuleCount: 0,
      failedRules: [],
      passedChecks: 180,
      inputSha256: artifact.sha256,
      inputBytes: artifact.size,
      validatedAt: '2026-12-06T00:00:00.000Z',
      validationDurationMs: 120,
    }, { hasPdf: true, requested: true, sha256: artifact.sha256, bytes: artifact.size, profile: 'ua2' });
    expect(evUa2.status).toBe('passed');
    expect(evUa2.profile).toBe('ua2');
    expect(evUa2.standard).toBe('PDF/UA-2 (ISO 14289-2)');
  });

  it('serves resources/templates/list, handles job resource URIs, and exposes profile ua1|ua2 on pdf_validate_ua', async () => {
    const serverPath = resolve(ROOT, 'desktop/mcp/alloflow-remediation-mcp-stdio.cjs');
    const proc = spawn(process.execPath, [serverPath], {
      cwd: ROOT,
      env: { ...process.env, ALLOFLOW_MCP_ALLOWED_ROOTS: scratch, ALLOFLOW_MCP_NO_KEY_FILES: '1' },
      stdio: ['pipe', 'pipe', 'pipe'],
      windowsHide: true,
    });
    let buf = '';
    const pending = new Map();
    proc.stdout.on('data', (chunk) => {
      buf += chunk.toString('utf8');
      let nl;
      while ((nl = buf.indexOf('\n')) !== -1) {
        const line = buf.slice(0, nl).trim();
        buf = buf.slice(nl + 1);
        if (!line) continue;
        const msg = JSON.parse(line);
        if (msg.id !== undefined && pending.has(msg.id)) {
          pending.get(msg.id)(msg);
          pending.delete(msg.id);
        }
      }
    });
    let nextId = 1;
    const rpc = (method, params) => new Promise((res, rej) => {
      const id = nextId++;
      const t = setTimeout(() => rej(new Error('RPC timeout: ' + method)), 15000);
      pending.set(id, (msg) => { clearTimeout(t); res(msg); });
      proc.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n');
    });

    try {
      const init = await rpc('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'wave15-test', version: '1' } });
      expect(init.result.serverInfo.name).toBe('alloflow-remediation');

      const templates = await rpc('resources/templates/list', {});
      const uris = templates.result.resourceTemplates.map((t) => t.uriTemplate);
      expect(uris).toEqual(['alloflow://jobs/{job_id}/status', 'alloflow://jobs/{job_id}/events', 'alloflow://jobs/{job_id}/result']);
      expect((await rpc('resources/templates/list', { cursor: 'end' })).result.resourceTemplates).toEqual([]);

      // Unknown job id returns -32002 (resource/job not found); traversal URI returns -32602 (invalid URI).
      const missingJob = await rpc('resources/read', { uri: 'alloflow://jobs/nonexistent-job-123/status' });
      expect(missingJob.error.code).toBe(-32002);
      const traversalUri = await rpc('resources/read', { uri: 'alloflow://jobs/../../etc/passwd/status' });
      expect(traversalUri.error.code).toBe(-32602);

      // pdf_validate_ua advertises VERAPDF_VALIDATION_FLAVOURS ['ua1', 'ua2', 'wt1a', 'wt1r'] and rejects invalid profiles.
      const listed = await rpc('tools/list', {});
      const validateTool = listed.result.tools.find((t) => t.name === 'pdf_validate_ua');
      expect(validateTool.inputSchema.properties.profile.enum).toEqual(['ua1', 'ua2', 'wt1a', 'wt1r']);
      const badProfile = await rpc('tools/call', { name: 'pdf_validate_ua', arguments: { file_path: join(scratch, 'a.pdf'), profile: 'pdfa1b' } });
      expect(badProfile.error.code).toBe(-32602);

      // Wave 16: job result resource URI returns -32002 for missing job, and remediation_capabilities
      // surfaces pdfUaProfiles, vendored substituteFonts count, and resourceTemplates.
      const missingResult = await rpc('resources/read', { uri: 'alloflow://jobs/nonexistent-job-123/result' });
      expect(missingResult.error.code).toBe(-32002);
      const caps = await rpc('tools/call', { name: 'remediation_capabilities', arguments: {} });
      const capObj = caps.result.structuredContent;
      expect(capObj.pdfUaProfiles).toEqual(['ua1', 'ua2']);
      expect(capObj.substituteFonts).toEqual({ vendoredDirPresent: true, vendoredCount: 16 });
      expect(capObj.resourceTemplates).toEqual([
        'alloflow://jobs/{job_id}/status',
        'alloflow://jobs/{job_id}/events',
        'alloflow://jobs/{job_id}/result',
      ]);
    } finally {
      proc.kill();
    }
  });
});

describe('Wave 16: Zero-loss dense OCR block layout & zero-failure veraPDF PDF/UA-2 export', () => {
  it('packs dense 400-line OCR pages proportionally without truncating bottom lines while keeping sane layout bounds', () => {
    const { dom, win } = loadDocPipelineInstance();
    try {
      const fn = win.AlloModules.createDocPipeline.ocrBlockLayout;
      expect(typeof fn).toBe('function');
      const text = Array.from({ length: 400 }, (_, i) => 'line ' + i).join('\n');
      const layout = fn(text, 792);
      expect(layout.lineHeight).toBeGreaterThanOrEqual(6);
      expect(layout.lineHeight).toBeLessThanOrEqual(16);
      expect(layout.size).toBeLessThanOrEqual(12);
      expect(layout.lines.length).toBeGreaterThan(100);
      for (let i = 0; i < layout.lines.length; i++) {
        expect(layout.lines[i].y).toBeGreaterThanOrEqual(24);
        if (i > 0) expect(layout.lines[i].y).toBeLessThan(layout.lines[i - 1].y);
      }
      const joined = layout.lines.map((l) => l.text).join(' ');
      expect(joined).toContain('line 0');
      expect(joined).toContain('line 200');
      expect(joined).toContain('line 399');
    } finally {
      dom.window.close();
    }
  });

  it('produces zero-failure veraPDF PDF/UA-2 (ISO 14289-2:2024) output with MathML /AF, PDF 2.0 namespace, and /SD destinations', async () => {
    const chrome = Driver.resolveChromium();
    if (!chrome.installed) return;
    const { writeFileSync } = require('node:fs');
    const drv = Driver.createDriver({ log: () => {} });
    try {
      const stemHtml = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Wave 16 PDF/UA-2 STEM</title></head><body><main>
        <h1 id="top">Wave 16 PDF/UA-2 STEM</h1>
        <p>See the coefficient table below (<a href="#terms">jump to coefficients</a>).</p>
        <math display="block" alttext="E equals m c squared" xmlns="http://www.w3.org/1998/Math/MathML">
          <mi>E</mi><mo>=</mo><mi>m</mi><msup><mi>c</mi><mn>2</mn></msup>
        </math>
        <h2 id="terms">Coefficients</h2>
        <table><caption>Variables</caption><thead><tr><th scope="col">Symbol</th><th scope="col">Quantity</th></tr></thead><tbody><tr><th scope="row">E</th><td>Energy</td></tr></tbody></table>
      </main></body></html>`;
      const rendered = await drv.renderTypesetTaggedPdf({
        html: stemHtml,
        title: 'Wave 16 PDF/UA-2 STEM',
        lang: 'en',
        pdfuaPart: 2,
      });
      expect(rendered.engine).toBe('chromium-tagged-pdf');
      expect(rendered.delivery).toEqual({ ok: true, code: 'verified', reason: '' });
      expect(rendered.postExportValidator.summary.overall).toBe('PASS');
      expect(rendered.postExportValidator.uaClaim.pdfuaPart).toBe(2);
      expect(rendered.postExportValidator.uaClaim.pdfVersion).toBe('2.0');
      expect(rendered.postExportValidator.cellChecks.formulasWithMathMlAf).toBe(1);

      const outPath = join(scratch, 'wave16-ua2-stem.pdf');
      writeFileSync(outPath, rendered.bytes);
      const vera2 = await drv.validatePdfUaCli({ filePath: outPath, profile: 'ua2' });
      expect(vera2.status).toBe('compliant');
      expect(vera2.profile).toBe('ua2');
      expect(vera2.failedRules).toBe(0);
      expect(vera2.failedChecks).toBe(0);
      expect(vera2.passedRules).toBeGreaterThan(1000);
    } finally {
      await drv.close();
    }
  }, 60_000);
});
