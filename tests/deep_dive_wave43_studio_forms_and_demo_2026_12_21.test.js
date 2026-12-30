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

const XlsxExt = require(path.join(MCP_DIR, 'xlsx_ooxml_extractor.cjs'));
const Driver = require(path.join(MCP_DIR, 'remediation_headless_driver.cjs'));
const BuildMcpb = require(path.join(MCP_DIR, 'build_mcpb.cjs'));
const AcroForm = require(path.join(MCP_DIR, 'remediation_acroform_overlay.cjs'));
const FormRebuilder = require(path.join(ROOT, 'dev-tools', 'rebuild_fillable_partner_pdf.cjs'));

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) {
    c ^= buf[i];
    for (let k = 0; k < 8; k += 1) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return (c ^ 0xffffffff) >>> 0;
}

function buildZip(entries) {
  const locals = [];
  const centrals = [];
  let offset = 0;
  for (const [name, content] of Object.entries(entries)) {
    const nameBuf = Buffer.from(name, 'utf8');
    const raw = Buffer.from(content, 'utf8');
    const comp = zlib.deflateRawSync(raw);
    const crc = crc32(raw);
    const lh = Buffer.alloc(30);
    lh.writeUInt32LE(0x04034b50, 0); lh.writeUInt16LE(20, 4); lh.writeUInt16LE(8, 8);
    lh.writeUInt32LE(crc, 14); lh.writeUInt32LE(comp.length, 18); lh.writeUInt32LE(raw.length, 22);
    lh.writeUInt16LE(nameBuf.length, 26);
    locals.push(lh, nameBuf, comp);
    const ch = Buffer.alloc(46);
    ch.writeUInt32LE(0x02014b50, 0); ch.writeUInt16LE(20, 4); ch.writeUInt16LE(20, 6);
    ch.writeUInt16LE(8, 10); ch.writeUInt32LE(crc, 16); ch.writeUInt32LE(comp.length, 20);
    ch.writeUInt32LE(raw.length, 24); ch.writeUInt16LE(nameBuf.length, 28); ch.writeUInt32LE(offset, 42);
    centrals.push(ch, nameBuf);
    offset += lh.length + nameBuf.length + comp.length;
  }
  const cdSize = centrals.reduce((s, b) => s + b.length, 0);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  const n = Object.keys(entries).length;
  eocd.writeUInt16LE(n, 8); eocd.writeUInt16LE(n, 10); eocd.writeUInt32LE(cdSize, 12); eocd.writeUInt32LE(offset, 16);
  return Buffer.concat([...locals, ...centrals, eocd]);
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
    const timer = setTimeout(() => { child.kill(); reject(new Error('MCP timeout: ' + stderr.slice(-400))); }, 20000);
    child.stdout.on('data', (chunk) => {
      stdout += chunk.toString('utf8');
      let nl;
      while ((nl = stdout.indexOf('\n')) >= 0) {
        const line = stdout.slice(0, nl).trim();
        stdout = stdout.slice(nl + 1);
        if (!line) continue;
        try {
          const parsed = JSON.parse(line);
          responses.push({ parsed, byteLength: Buffer.byteLength(line, 'utf8') });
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

describe('Wave 43: flat XLSX extraction, opt-in 65 MCP tools & live fillable partner PDF rebuilder', () => {
  it('extracts flat xlsx_ooxml_extractor.cjs cleanly with parity, DRIVER re-export, SERVER_FILES, and surrogate/XXE guards', () => {
    expect(BuildMcpb.SERVER_FILES).toContain('xlsx_ooxml_extractor.cjs');
    expect(Driver.extractXlsxWorkbookToSemanticHtml).toBe(XlsxExt.extractXlsxWorkbookToSemanticHtml);
    const xlsx = buildZip({
      'xl/workbook.xml': '<?xml version="1.0"?><workbook xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="S1" sheetId="1" r:id="rId1"/></sheets></workbook>',
      'xl/_rels/workbook.xml.rels': '<?xml version="1.0"?><Relationships><Relationship Id="rId1" Target="worksheets/sheet1.xml"/></Relationships>',
      'xl/sharedStrings.xml': '<?xml version="1.0"?><sst><si><t>Col</t></si><si><t>OK&#x110000;&#xD800;!</t></si></sst>',
      'xl/worksheets/sheet1.xml': '<?xml version="1.0"?><worksheet><sheetData><row r="1"><c r="A1" t="s"><v>0</v></c></row><row r="2"><c r="A2" t="s"><v>1</v></c></row></sheetData></worksheet>',
    });
    const out = XlsxExt.extractXlsxWorkbookToSemanticHtml(xlsx, { fileName: 'parity.xlsx' });
    expect(out.ok).toBe(true);
    expect(out.plainText).toContain('OK!');

    const xxe = buildZip({
      'xl/workbook.xml': '<!DOCTYPE x [<!ENTITY a "b">]><workbook/>',
    });
    expect(() => XlsxExt.extractXlsxWorkbookToSemanticHtml(xxe)).toThrow(/dtd_or_entity/i);
  });

  it('keeps default 50 MCP tools <= 65,000 B and exposes 65 opt-in tools including monitor & visual-fidelity', async () => {
    const defRun = await sendJsonRpc({ ALLOFLOW_MCP_TOOLSETS: '' }, [
      { jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'w43', version: '1.0' } } },
      { jsonrpc: '2.0', method: 'notifications/initialized' },
      { jsonrpc: '2.0', id: 2, method: 'tools/list', params: {} },
    ]);
    const defTools = defRun.responses.find((r) => r.parsed.id === 2);
    expect(defTools.parsed.result.tools.length).toBe(50);
    expect(defTools.byteLength).toBeLessThanOrEqual(65000);
    expect(defTools.parsed.result.tools.some((t) => t.name === 'day2_monitor_site_pdfs')).toBe(false);
    expect(defTools.parsed.result.tools.some((t) => t.name === 'day2_evaluate_visual_fidelity')).toBe(false);

    const optRun = await sendJsonRpc({ ALLOFLOW_MCP_TOOLSETS: 'all,day2' }, [
      { jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'w43', version: '1.0' } } },
      { jsonrpc: '2.0', method: 'notifications/initialized' },
      { jsonrpc: '2.0', id: 2, method: 'tools/list', params: {} },
      { jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'day2_evaluate_visual_fidelity', arguments: { mode: 'plan', min_ssim: 0.99 } } },
      { jsonrpc: '2.0', id: 4, method: 'tools/call', params: { name: 'day2_monitor_site_pdfs', arguments: { mode: 'discover', seed_url: 'http://127.0.0.1/secret' } } },
    ]);
    const optList = optRun.responses.find((r) => r.parsed.id === 2);
    expect(optList.parsed.result.tools.length).toBe(65);
    expect(optList.parsed.result.tools.some((t) => t.name === 'day2_monitor_site_pdfs')).toBe(true);
    expect(optList.parsed.result.tools.some((t) => t.name === 'day2_evaluate_visual_fidelity')).toBe(true);

    const vfCall = optRun.responses.find((r) => r.parsed.id === 3);
    expect(vfCall.parsed.result.isError).not.toBe(true);
    expect(vfCall.parsed.result.structuredContent.ok).toBe(true);
    expect(vfCall.parsed.result.structuredContent.advisoryOnly).toBe(true);
    expect(vfCall.parsed.result.structuredContent.complianceClaim).toBe(false);

    const ssrfCall = optRun.responses.find((r) => r.parsed.id === 4);
    expect(ssrfCall.parsed.error || ssrfCall.parsed.result?.isError).toBeTruthy();
  });

  it('extracts AcroForm schema and rebuilds live fillable PDF/UA-2 forms with > 0 AcroForm fields', async () => {
    const deps = AcroForm.resolveAcroFormDependencies();
    expect(deps).not.toBeNull();
    const { PDFLib } = deps;
    const { PDFDocument } = PDFLib;

    const srcDoc = await PDFDocument.create();
    const page = srcDoc.addPage([612, 792]);
    const form = srcDoc.getForm();
    const nameField = form.createTextField('applicant_name');
    nameField.addToPage(page, { x: 50, y: 700, width: 220, height: 22 });
    const consentBox = form.createCheckBox('consent_terms');
    consentBox.addToPage(page, { x: 50, y: 650, width: 16, height: 16 });
    const srcBytes = Buffer.from(await srcDoc.save({ useObjectStreams: false }));

    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'w43-form-'));
    try {
      const origPath = path.join(tmp, 'orig.pdf');
      const outHtml = path.join(tmp, 'fillable.html');
      const outPdf = path.join(tmp, 'fillable-ua2.pdf');
      fs.writeFileSync(origPath, srcBytes);

      const schema = FormRebuilder.extractPdfFormSchema(origPath);
      expect(schema.pageCount).toBe(1);
      expect(schema.fields.length).toBe(2);

      const rebuilt = await FormRebuilder.rebuildFillablePartnerPdf({
        originalPdfPath: origPath,
        outHtmlPath: outHtml,
        outPdfPath: outPdf,
        title: 'Sample Patron Application',
        lang: 'en',
        organization: 'Sample Library',
        verifyVerapdf: false,
      });
      expect(rebuilt.ok).toBe(true);
      expect(rebuilt.sourceFieldCount).toBe(2);
      expect(rebuilt.outputAcroForm.hasAcroForm).toBe(true);
      expect(rebuilt.outputAcroForm.fields).toBeGreaterThanOrEqual(2);
      expect(rebuilt.outputAcroForm.widgets).toBeGreaterThanOrEqual(2);
      expect(fs.existsSync(outHtml)).toBe(true);
      expect(fs.existsSync(outPdf)).toBe(true);
      const html = fs.readFileSync(outHtml, 'utf8');
      expect(html).toContain('<form');
      expect(html).toContain('<fieldset');
      expect(html).toContain('<label');
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  }, 30000);
});
