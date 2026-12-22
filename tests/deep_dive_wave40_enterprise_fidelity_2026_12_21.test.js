import { describe, it, expect } from 'vitest';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { spawn } from 'node:child_process';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(import.meta.dirname, '..');
const MCP_DIR = path.join(ROOT, 'desktop', 'mcp');

const Driver = require(path.join(MCP_DIR, 'remediation_headless_driver.cjs'));
const PdfCore = require(path.join(MCP_DIR, 'remediation_pdf_core.cjs'));
const AcroForm = require(path.join(MCP_DIR, 'remediation_acroform_overlay.cjs'));
const BuildMcpb = require(path.join(MCP_DIR, 'build_mcpb.cjs'));

// Tiny pure-Node CRC32 + ZIP builder (deflate) to create real OOXML .xlsx test archives
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return (c ^ 0xffffffff) >>> 0;
}

function buildZipBuffer(fileEntries) {
  const localParts = [];
  const centralParts = [];
  let offset = 0;
  for (const [name, content] of Object.entries(fileEntries)) {
    const nameBuf = Buffer.from(name, 'utf8');
    const raw = Buffer.isBuffer(content) ? content : Buffer.from(content, 'utf8');
    const comp = zlib.deflateRawSync(raw);
    const crc = crc32(raw);

    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0, 6);
    local.writeUInt16LE(8, 8);
    local.writeUInt16LE(0, 10);
    local.writeUInt16LE(0, 12);
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(comp.length, 18);
    local.writeUInt32LE(raw.length, 22);
    local.writeUInt16LE(nameBuf.length, 26);
    local.writeUInt16LE(0, 28);
    localParts.push(local, nameBuf, comp);

    const cd = Buffer.alloc(46);
    cd.writeUInt32LE(0x02014b50, 0);
    cd.writeUInt16LE(20, 4);
    cd.writeUInt16LE(20, 6);
    cd.writeUInt16LE(0, 8);
    cd.writeUInt16LE(8, 10);
    cd.writeUInt16LE(0, 12);
    cd.writeUInt16LE(0, 14);
    cd.writeUInt32LE(crc, 16);
    cd.writeUInt32LE(comp.length, 20);
    cd.writeUInt32LE(raw.length, 24);
    cd.writeUInt16LE(nameBuf.length, 28);
    cd.writeUInt16LE(0, 30);
    cd.writeUInt16LE(0, 32);
    cd.writeUInt16LE(0, 34);
    cd.writeUInt16LE(0, 36);
    cd.writeUInt32LE(0, 38);
    cd.writeUInt32LE(offset, 42);
    centralParts.push(cd, nameBuf);

    offset += local.length + nameBuf.length + comp.length;
  }
  const cdSize = centralParts.reduce((s, b) => s + b.length, 0);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  const count = Object.keys(fileEntries).length;
  eocd.writeUInt16LE(count, 8);
  eocd.writeUInt16LE(count, 10);
  eocd.writeUInt32LE(cdSize, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);
  return Buffer.concat([...localParts, ...centralParts, eocd]);
}

function makeSampleXlsx({ includeXxe = false } = {}) {
  const sharedStrings = [
    'Department',
    'FY26 Budget',
    'Revenue',
    'Share',
    'Math Dept',
    'Science Dept',
    'Note',
    'Approved by Board',
  ];
  const ssXml = (includeXxe ? '<!DOCTYPE sst [<!ENTITY xxe "boom">]>' : '')
    + '<?xml version="1.0" encoding="UTF-8"?>'
    + `<sst xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" count="${sharedStrings.length}" uniqueCount="${sharedStrings.length}">`
    + sharedStrings.map((s) => `<si><t>${s}</t></si>`).join('')
    + '</sst>';
  const stylesXml = '<?xml version="1.0" encoding="UTF-8"?>'
    + '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
    + '<numFmts count="1"><numFmt numFmtId="164" formatCode="&quot;$&quot;#,##0.00"/></numFmts>'
    + '<cellXfs count="3">'
    + '<xf numFmtId="0"/>'
    + '<xf numFmtId="164"/>'
    + '<xf numFmtId="10"/>'
    + '</cellXfs>'
    + '</styleSheet>';
  const workbookXml = '<?xml version="1.0" encoding="UTF-8"?>'
    + '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'
    + '<sheets>'
    + '<sheet name="Budget Summary" sheetId="1" r:id="rId1"/>'
    + '<sheet name="Notes" sheetId="2" r:id="rId2"/>'
    + '</sheets></workbook>';
  const relsXml = '<?xml version="1.0" encoding="UTF-8"?>'
    + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
    + '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>'
    + '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet2.xml"/>'
    + '</Relationships>';
  const sheet1Xml = '<?xml version="1.0" encoding="UTF-8"?>'
    + '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
    + '<sheetData>'
    + '<row r="1"><c r="A1" t="s"><v>0</v></c><c r="B1" t="s"><v>1</v></c></row>'
    + '<row r="2"><c r="A2" t="s"><v>0</v></c><c r="B2" t="s"><v>2</v></c><c r="C2" t="s"><v>3</v></c></row>'
    + '<row r="3"><c r="A3" t="s"><v>4</v></c><c r="B3" s="1"><v>12345.5</v></c><c r="C3" s="2"><v>0.425</v></c></row>'
    + '<row r="4"><c r="A4" t="s"><v>5</v></c><c r="B4" s="1"><v>25000</v></c><c r="C4" s="2"><v>0.575</v></c></row>'
    + '</sheetData>'
    + '<mergeCells count="2">'
    + '<mergeCell ref="A1:A2"/>'
    + '<mergeCell ref="B1:C1"/>'
    + '</mergeCells>'
    + '</worksheet>';
  const sheet2Xml = '<?xml version="1.0" encoding="UTF-8"?>'
    + '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
    + '<sheetData>'
    + '<row r="1"><c r="A1" t="s"><v>6</v></c></row>'
    + '<row r="2"><c r="A2" t="s"><v>7</v></c></row>'
    + '</sheetData>'
    + '</worksheet>';
  return buildZipBuffer({
    'xl/workbook.xml': workbookXml,
    'xl/_rels/workbook.xml.rels': relsXml,
    'xl/sharedStrings.xml': ssXml,
    'xl/styles.xml': stylesXml,
    'xl/worksheets/sheet1.xml': sheet1Xml,
    'xl/worksheets/sheet2.xml': sheet2Xml,
  });
}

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
    const timer = setTimeout(() => {
      child.kill();
      reject(new Error('MCP stdio timeout. stderr=' + stderr.slice(-500)));
    }, 20000);
    child.stdout.on('data', (chunk) => {
      stdout += chunk.toString('utf8');
      let nl;
      while ((nl = stdout.indexOf('\n')) >= 0) {
        const line = stdout.slice(0, nl).trim();
        stdout = stdout.slice(nl + 1);
        if (!line) continue;
        try {
          responses.push(JSON.parse(line));
          if (responses.length >= expected) {
            clearTimeout(timer);
            child.stdin.end();
          }
        } catch (_) {}
      }
    });
    child.stderr.on('data', (chunk) => { stderr += chunk.toString('utf8'); });
    child.on('error', (err) => { clearTimeout(timer); reject(err); });
    child.on('close', () => {
      clearTimeout(timer);
      resolve({ responses, stderr });
    });
    for (const msg of messages) {
      child.stdin.write(JSON.stringify(msg) + '\n');
    }
  });
}

describe('Wave 40 enterprise fidelity upgrades', () => {
  it('extracts multi-sheet merged-cell .xlsx with currency/% formatting into semantic HTML and blocks XXE', () => {
    const buf = makeSampleXlsx();
    const res = Driver.extractXlsxWorkbookToSemanticHtml(buf, { fileName: 'FY26_District.xlsx' });
    expect(res.ok).toBe(true);
    expect(res.hasData).toBe(true);
    expect(res.method).toBe('ooxml-semantic-html');
    expect(res.sheetCount).toBe(2);
    expect(res.tableCount).toBe(2);
    expect(res.mergedCellCount).toBe(2);

    // Multi-sheet headings + captions + semantic regions
    expect(res.html).toContain('<section class="xlsx-sheet" aria-labelledby="xlsx-sheet-1-heading">');
    expect(res.html).toContain('<h2 id="xlsx-sheet-1-heading">Budget Summary</h2>');
    expect(res.html).toContain('<section class="xlsx-sheet" aria-labelledby="xlsx-sheet-2-heading">');
    expect(res.html).toContain('<h2 id="xlsx-sheet-2-heading">Notes</h2>');
    expect(res.html).toContain('<caption>Budget Summary (4 rows &times; 3 columns, 2 merged regions)</caption>');

    // Merged cell spans & formatted currency/percentages
    expect(res.html).toContain('rowspan="2"');
    expect(res.html).toContain('colspan="2"');
    expect(res.html).toContain('$12,345.50');
    expect(res.html).toContain('$25,000.00');
    expect(res.html).toContain('42.50%');
    expect(res.html).toContain('57.50%');

    // Complex merged tables receive id+headers without conflicting scope
    expect(res.html).toMatch(/headers="/);
    expect(res.plainText).toContain('$12,345.50');
    expect(res.plainText).toContain('42.50%');

    // Rejects malformed ZIP and XXE/DOCTYPE payloads
    expect(() => Driver.extractXlsxWorkbookToSemanticHtml(Buffer.from('not-a-zip'))).toThrow();
    expect(() => Driver.extractXlsxWorkbookToSemanticHtml(makeSampleXlsx({ includeXxe: true }))).toThrow(/dtd_or_entity/i);
  });

  it('enriches PDF/UA-2 footnotes and endnotes idempotently and wires into prepareHtmlForChromiumPdf', () => {
    const raw = '<html lang="en"><body>'
      + '<p>See guidance<sup><a id="ref1" href="#fn1">1</a></sup> and appendix<sup><a href="#en1">i</a></sup>.</p>'
      + '<section><ol>'
      + '<li id="fn1">Primary footnote text. <a href="#ref1">Back</a></li>'
      + '<li id="en1" role="doc-endnote">Endnote text.</li>'
      + '</ol></section></body></html>';
    const once = PdfCore.enrichFootnotesAndEndnotesInHtml(raw);
    const twice = PdfCore.enrichFootnotesAndEndnotesInHtml(once);
    expect(once).toContain('role="doc-noteref"');
    expect(once).toContain('role="doc-footnote"');
    expect(once).toContain('role="doc-endnote"');
    expect(once).toContain('aria-label="Back to reference');
    expect(twice).toBe(once);

    const prepared = PdfCore.prepareHtmlForChromiumPdf(raw);
    expect(prepared.html).toContain('role="doc-noteref"');
    expect(prepared.html).toContain('role="doc-footnote"');
  });

  it('overlays AcroForm signature placeholders, format hints, multi-page radio tab order, and /Tabs /S', async () => {
    const deps = AcroForm.resolveAcroFormDependencies();
    expect(deps).not.toBeNull();
    const { PDFLib } = deps;
    const { PDFDocument, PDFName, PDFString } = PDFLib;

    const doc = await PDFDocument.create();
    const p1 = doc.addPage([612, 792]);
    const p2 = doc.addPage([612, 792]);

    const addSentinel = (page, rect, idx) => {
      const linkDict = doc.context.obj({
        Type: PDFName.of('Annot'),
        Subtype: PDFName.of('Link'),
        Rect: rect,
        Border: [0, 0, 0],
        A: doc.context.obj({
          S: PDFName.of('URI'),
          URI: PDFString.of(`${AcroForm.SENTINEL_HOST}/f/t/${idx}`),
        }),
      });
      const ref = doc.context.register(linkDict);
      let annots = page.node.lookup(PDFName.of('Annots'));
      if (!annots) {
        annots = doc.context.obj([]);
        page.node.set(PDFName.of('Annots'), annots);
      }
      annots.push(ref);
      return ref;
    };

    // Intentionally put radio option 2 on page 2 BEFORE option 1 on page 1 in the input list
    addSentinel(p2, [50, 700, 68, 718], 0);
    addSentinel(p1, [50, 700, 68, 718], 1);
    addSentinel(p1, [50, 600, 260, 624], 2);
    addSentinel(p1, [50, 540, 260, 564], 3);
    addSentinel(p1, [50, 480, 260, 504], 4);

    const pdfBytes = Buffer.from(await doc.save({ useObjectStreams: false }));
    const overlayRes = await AcroForm.overlayAcroFormWidgets(
      pdfBytes,
      [
        {
          index: 0,
          tag: 'input',
          type: 'radio',
          name: 'eligibility',
          optValue: 'PageTwoOpt',
          label: 'Option on Page 2',
          tooltip: 'Eligibility: Option on Page 2',
          checked: false,
        },
        {
          index: 1,
          tag: 'input',
          type: 'radio',
          name: 'eligibility',
          optValue: 'PageOneOpt',
          label: 'Option on Page 1',
          tooltip: 'Eligibility: Option on Page 1',
          checked: true,
        },
        {
          index: 2,
          tag: 'input',
          type: 'text',
          name: 'applicant_sig',
          label: 'Applicant Signature',
          tooltip: 'Applicant Signature (Signature placeholder — unsigned draft)',
          signaturePlaceholder: true,
          formatHint: 'Signature placeholder — unsigned draft',
        },
        {
          index: 3,
          tag: 'input',
          type: 'date',
          name: 'dob',
          label: 'Date of Birth',
          tooltip: 'Date of Birth (format: YYYY-MM-DD)',
          formatHint: 'format: YYYY-MM-DD',
        },
        {
          index: 4,
          tag: 'input',
          type: 'text',
          name: 'amount',
          label: 'Amount',
          tooltip: 'Amount (format: currency USD)',
          formatHint: 'format: currency USD',
        },
      ],
      't',
      deps,
    );

    expect(overlayRes.widgetCount).toBe(5);
    expect(overlayRes.radioGroupCount).toBe(1);
    expect(overlayRes.radioGroupsOrderedAcrossPages).toBe(1);
    expect(overlayRes.signaturePlaceholderCount).toBe(1);
    expect(overlayRes.formatHintCount).toBe(3);
    expect(overlayRes.tabsSVerified).toBe(true);

    // Reload and verify /Tabs /S on both pages and radio /Kids order (page 1 before page 2)
    const reloaded = await PDFDocument.load(Buffer.from(overlayRes.bytes).toString('base64'));
    const rp = reloaded.getPages();
    expect(rp[0].node.get(PDFName.of('Tabs')).toString()).toBe('/S');
    expect(rp[1].node.get(PDFName.of('Tabs')).toString()).toBe('/S');
    const acro = reloaded.catalog.lookup(PDFName.of('AcroForm'));
    const fields = acro.lookup(PDFName.of('Fields'));
    let radioParent = null;
    for (let i = 0; i < fields.size(); i++) {
      const f = fields.lookup(i);
      if (f.get(PDFName.of('Kids'))) radioParent = f;
    }
    expect(radioParent).not.toBeNull();
    const kids = radioParent.lookup(PDFName.of('Kids'));
    const firstKid = reloaded.context.lookup(kids.get(0));
    const secondKid = reloaded.context.lookup(kids.get(1));
    expect(firstKid.get(PDFName.of('P')).toString()).toBe(rp[0].ref.toString());
    expect(secondKid.get(PDFName.of('P')).toString()).toBe(rp[1].ref.toString());
  });

  it('keeps default MCP tools at 50 and exposes create_accessible_form under ALLOFLOW_MCP_TOOLSETS=all,day2', async () => {
    const defaultRun = await sendJsonRpc({ ALLOFLOW_MCP_TOOLSETS: '' }, [
      { jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'w40-test', version: '1.0' } } },
      { jsonrpc: '2.0', method: 'notifications/initialized' },
      { jsonrpc: '2.0', id: 2, method: 'tools/list', params: {} },
    ]);
    const defList = defaultRun.responses.find((r) => r.id === 2);
    expect(defList.result.tools.length).toBe(50);
    expect(defList.result.tools.some((t) => t.name === 'create_accessible_form')).toBe(false);

    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-w40-form-'));
    try {
      const outHtml = path.join(tmpDir, 'intake.html');
      const outsideHtml = path.join(os.tmpdir(), 'outside-w40-forbidden.html');
      const optInRun = await sendJsonRpc(
        { ALLOFLOW_MCP_TOOLSETS: 'all,day2', ALLOFLOW_MCP_ALLOWED_ROOTS: tmpDir },
        [
          { jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'w40-test', version: '1.0' } } },
          { jsonrpc: '2.0', method: 'notifications/initialized' },
          { jsonrpc: '2.0', id: 2, method: 'tools/list', params: {} },
          {
            jsonrpc: '2.0',
            id: 3,
            method: 'tools/call',
            params: {
              name: 'create_accessible_form',
              arguments: {
                title: 'Student Intake Referral',
                org_name: 'Sample District',
                output_html_path: outHtml,
                sections: [
                  {
                    legend: 'Contact Details',
                    fields: [
                      { name: 'full_name', label: 'Full Name', type: 'text', required: true, hint: 'Enter legal or preferred name' },
                      { name: 'contact_pref', label: 'Contact Preference', type: 'radio-group', options: ['Email', 'Phone'] },
                    ],
                  },
                ],
              },
            },
          },
          {
            jsonrpc: '2.0',
            id: 4,
            method: 'tools/call',
            params: {
              name: 'create_accessible_form',
              arguments: {
                output_html_path: outsideHtml,
                sections: [{ legend: 'Blocked', fields: [{ name: 'x', label: 'X', type: 'text' }] }],
              },
            },
          },
        ],
      );
      const optList = optInRun.responses.find((r) => r.id === 2);
      expect(optList.result.tools.some((t) => t.name === 'create_accessible_form')).toBe(true);
      expect(optList.result.tools.length).toBe(65);

      const okCall = optInRun.responses.find((r) => r.id === 3);
      expect(okCall.result.isError).not.toBe(true);
      const structured = okCall.result.structuredContent;
      expect(structured.ok).toBe(true);
      expect(structured.written).toBe(true);
      expect(structured.sectionCount).toBe(1);
      expect(structured.fieldCount).toBe(2);
      expect(structured.advisoryOnly).toBe(true);
      expect(structured.complianceClaim).toBe(false);
      expect(fs.existsSync(outHtml)).toBe(true);
      const writtenHtml = fs.readFileSync(outHtml, 'utf8');
      expect(writtenHtml).toContain('<fieldset');
      expect(writtenHtml).toContain('<legend>Contact Details</legend>');
      expect(writtenHtml).toContain('aria-describedby=');
      expect(writtenHtml).toContain('role="alert"');

      const blockedCall = optInRun.responses.find((r) => r.id === 4);
      expect(blockedCall.error || blockedCall.result?.isError).toBeTruthy();
      expect(fs.existsSync(outsideHtml)).toBe(false);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('wires remote-MCP SSE events, zero-retention purge, and exact JobRow ownership/R2 keys', () => {
    const pilotIndex = fs.readFileSync(path.join(ROOT, 'services', 'alloflow-remote-mcp', 'src', 'pilot-index.ts'), 'utf8');
    const pilotServer = fs.readFileSync(path.join(ROOT, 'services', 'alloflow-remote-mcp', 'src', 'pilot-server.ts'), 'utf8');
    expect(pilotIndex).toContain('const url = new URL(request.url);');
    expect(pilotIndex).toContain('requireTransferPrincipal(request, env)');
    expect(pilotIndex).toContain('row.institution_id !== principal.institutionId || row.owner_id !== principal.ownerId');
    expect(pilotIndex).toContain('row.input_key');
    expect(pilotIndex).toContain('row.result_key');
    expect(pilotIndex).toContain('row.html_key');
    expect(pilotIndex).toContain('row.report_key');
    expect(pilotIndex).toContain('row.checkpoint_key');
    expect(pilotIndex).toContain('row.run_stage');
    expect(pilotServer).toContain('zeroRetention: z.boolean().optional()');
    expect(pilotServer).toContain('zeroRetentionPolicy');
  });

  it('generates CycloneDX 1.5 SBOM with full-offline vs core-pdf profiles and packs remediation_fillable_form.cjs', () => {
    expect(BuildMcpb.SERVER_FILES).toContain('remediation_fillable_form.cjs');
    const full = BuildMcpb.generateCycloneDxSbom({ profile: 'full-offline', timestamp: '2026-12-21T23:00:00.000Z' });
    const core = BuildMcpb.generateCycloneDxSbom({ profile: 'core-pdf', timestamp: '2026-12-21T23:00:00.000Z' });
    expect(full.bomFormat).toBe('CycloneDX');
    expect(full.specVersion).toBe('1.5');
    expect(full.metadata.properties).toEqual([{ name: 'alloflow:bundleProfile', value: 'full-offline' }]);
    expect(core.metadata.properties).toEqual([{ name: 'alloflow:bundleProfile', value: 'core-pdf' }]);
    expect(full.components.length).toBeGreaterThan(0);
    expect(core.components.some((c) => /epubcheck/i.test(c.name))).toBe(false);
    expect(core.components.length).toBeLessThanOrEqual(full.components.length);

    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-w40-sbom-'));
    try {
      const sbomFile = path.join(tmpDir, 'SBOM.cdx.json');
      const written = BuildMcpb.writeCycloneDxSbom(sbomFile, { profile: 'core-pdf' });
      expect(written.components).toBe(core.components.length);
      const parsed = JSON.parse(fs.readFileSync(sbomFile, 'utf8'));
      expect(parsed.bomFormat).toBe('CycloneDX');
      expect(parsed.specVersion).toBe('1.5');
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
