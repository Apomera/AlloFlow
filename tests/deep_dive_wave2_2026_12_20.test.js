import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(process.cwd());
const MCP_DIR = path.join(ROOT, 'desktop', 'mcp');

const BuildMcpb = require(path.join(MCP_DIR, 'build_mcpb.cjs'));
const PdfCore = require(path.join(MCP_DIR, 'remediation_pdf_core.cjs'));
const FillableForm = require(path.join(MCP_DIR, 'remediation_fillable_form.cjs'));
const BundleMgr = require(path.join(MCP_DIR, 'launcher', 'lib', 'bundle_manager.cjs'));

function buildPdfWithObjStm(compressedObjs, extraClassicObjs = []) {
  // Build /ObjStm header: "<num> <offset> ..."
  const bodyParts = [];
  const headerTokens = [];
  let rel = 0;
  for (const [num, content] of compressedObjs) {
    headerTokens.push(`${num} ${rel}`);
    const chunk = content + '\n';
    bodyParts.push(chunk);
    rel += Buffer.byteLength(chunk, 'latin1');
  }
  const headerStr = headerTokens.join(' ') + ' ';
  const firstOffset = Buffer.byteLength(headerStr, 'latin1');
  const rawStm = Buffer.from(headerStr + bodyParts.join(''), 'latin1');
  const compStm = zlib.deflateSync(rawStm);
  const objStmBuf = Buffer.concat([
    Buffer.from(`90 0 obj\n<< /Type /ObjStm /N ${compressedObjs.length} /First ${firstOffset} /Filter /FlateDecode /Length ${compStm.length} >>\nstream\n`, 'latin1'),
    compStm,
    Buffer.from('\nendstream\nendobj\n', 'latin1'),
  ]);
  const classic = extraClassicObjs.map(([n, c]) => `${n} 0 obj\n${c}\nendobj\n`).join('');
  return Buffer.concat([
    Buffer.from('%PDF-1.7\n', 'latin1'),
    Buffer.from(classic, 'latin1'),
    objStmBuf,
    Buffer.from('%%EOF\n', 'latin1'),
  ]);
}

describe('Deep-dive Wave 2 improvements (2026-12-20)', () => {
  it('verifies veraPDF CLI JAR SHA-256 and covers root policy files + SKILL.md in getBundleSourceFiles', () => {
    const ver = BuildMcpb.assertVerapdfCliIntegrity(ROOT);
    expect(ver.bytes).toBe(BuildMcpb.VERAPDF_CLI_BYTES);
    expect(ver.sha256).toBe(BuildMcpb.VERAPDF_CLI_SHA256);

    const sources = BuildMcpb.getBundleSourceFiles({ includeRuntime: false });
    expect(sources['PRIVACY.md']).toBe(path.join(MCP_DIR, 'PRIVACY.md'));
    expect(sources['LICENSE']).toBe(path.join(ROOT, 'LICENSE'));
    expect(sources['THIRD_PARTY_NOTICES.md']).toBe(path.join(MCP_DIR, 'THIRD_PARTY_NOTICES_BUNDLE.md'));
    expect(sources['skills/alloflow-pdf-remediation/SKILL.md']).toBe(path.join(ROOT, 'agent_skills', 'alloflow-pdf-remediation', 'SKILL.md'));
    expect(sources['assets/verapdf/verapdf-cli.jar']).toBe(path.join(ROOT, 'verapdf', 'verapdf-cli.jar'));

    const buildSrc = fs.readFileSync(path.join(MCP_DIR, 'build_mcpb.cjs'), 'utf8');
    expect(buildSrc).toContain('--require-optional-assets');
    expect(buildSrc).toContain('assertVerapdfCliIntegrity');

    const ci = fs.readFileSync(path.join(ROOT, '.github', 'workflows', 'mcpb-release.yml'), 'utf8');
    expect(ci).toContain('build_mcpb.cjs --require-optional-assets');
    expect(ci).toContain('verify-cross-platform:');
    expect(ci).toContain('ubuntu-latest');
    expect(ci).toContain('macos-latest');
  });

  it('Matterhorn tag-tree auditor decodes PDF 1.5+/2.0 /ObjStm streams, flags /RoleMap cycles, and counts missing figure /BBox', () => {
    const pdfBuf = buildPdfWithObjStm([
      [1, '<< /Type /Catalog /MarkInfo << /Marked true >> /Lang (en) /ViewerPreferences << /DisplayDocTitle true >> /StructTreeRoot 2 0 R /Metadata 3 0 R >>'],
      [2, '<< /Type /StructTreeRoot /K [4 0 R 5 0 R 6 0 R] /RoleMap << /CustomA /CustomB /CustomB /CustomA >> >>'],
      [4, '<< /Type /StructElem /S /H1 /P 2 0 R >>'],
      [5, '<< /Type /StructElem /S /H3 /P 2 0 R >>'],
      [6, '<< /Type /StructElem /S /Figure /Alt (Chart) /P 2 0 R >>'],
    ], [
      [3, '<< /Type /Metadata /Subtype /XML >>\nstream\n<dc:title>Test</dc:title>\nendstream'],
    ]);

    const res = PdfCore.inspectPdfTagTreeMatterhorn(pdfBuf);
    expect(res.compressedObjectsSupported).toBe(true);
    expect(res.objStmDecoded).toBe(1);
    expect(res.summaryCounts.objStmDecoded).toBe(1);
    expect(res.summaryCounts.headings).toBe(2);
    expect(res.summaryCounts.figures).toBe(1);
    expect(res.summaryCounts.figuresMissingBBox).toBe(1);
    expect(res.roleMapCycles).toEqual(expect.arrayContaining([expect.stringContaining('CustomA')]));
    expect(res.ok).toBe(false);
    const cp14 = res.checkpoints.find((c) => c.id === '14-001');
    expect(cp14.pass).toBe(false);
    expect(cp14.detail).toContain('H1->H3');
    const cp01 = res.checkpoints.find((c) => c.id === '01-006');
    expect(cp01.pass).toBe(false);
    expect(cp01.detail).toContain('RoleMap cycle');
  });

  it('remediation_headless_driver passes existing browser to runFullThreeStageQa and comprehensive_qa forwards it', () => {
    const driverSrc = fs.readFileSync(path.join(MCP_DIR, 'remediation_headless_driver.cjs'), 'utf8');
    const matches = driverSrc.match(/browser:\s*\(browser &&/g) || [];
    expect(matches.length).toBeGreaterThanOrEqual(2);
    const qaSrc = fs.readFileSync(path.join(MCP_DIR, 'remediation_comprehensive_qa.cjs'), 'utf8');
    expect(qaSrc).toContain('browser: o.browser || null');
  });

  it('remediation_batch_index uses chunked streaming SHA-256 hashing', () => {
    const src = fs.readFileSync(path.join(MCP_DIR, 'remediation_batch_index.cjs'), 'utf8');
    expect(src).toContain('Buffer.allocUnsafe(65536)');
    expect(src).toContain('fs.readSync(fd, chunk');
  });

  it('remediation_fillable_form uses WCAG 2.2 AA focus contrast, reduced-motion, and forced-colors', () => {
    const html = FillableForm.generateAccessibleFillableFormHtml({
      title: 'Intake Form',
      orgName: 'Demo Town',
      sections: [{ title: 'Contact', fields: [{ id: 'email', type: 'email', label: 'Email', required: true }] }],
    });
    expect(html).toContain('outline:3px solid #0b57d0');
    expect(html).toContain('outline:3px solid #ffd166');
    expect(html).toContain('prefers-reduced-motion');
    expect(html).toContain('forced-colors:active');
    expect(html).toContain('color:#ffffff');
  });

  it('launcher verifies vendor manifest hashes in cached bundles and prunes stale cache versions safely', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-launcher-w2-'));
    try {
      const makeBundle = (ver, mtimeOffsetMs, tamper = false) => {
        const dir = path.join(tmp, 'v' + ver);
        fs.mkdirSync(path.join(dir, 'server', 'vendor'), { recursive: true });
        fs.mkdirSync(path.join(dir, 'assets'), { recursive: true });
        fs.mkdirSync(path.join(dir, 'skills', BundleMgr.SKILL_NAME), { recursive: true });
        fs.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify({ name: 'alloflow-remediation', version: ver }), 'utf8');
        fs.writeFileSync(path.join(dir, 'server', 'alloflow-remediation-mcp-stdio.cjs'), '// stub', 'utf8');
        fs.writeFileSync(path.join(dir, 'skills', BundleMgr.SKILL_NAME, 'SKILL.md'), '# Skill', 'utf8');
        const assetBytes = Buffer.from('verified-bytes-' + ver, 'utf8');
        const sha = crypto.createHash('sha256').update(assetBytes).digest('hex');
        fs.writeFileSync(path.join(dir, 'server', 'vendor', 'sample.js'), tamper ? Buffer.from('TAMPERED', 'utf8') : assetBytes);
        fs.writeFileSync(path.join(dir, 'server', 'vendor', 'manifest.json'), JSON.stringify({
          schema: 1,
          files: [{ path: 'sample.js', bytes: assetBytes.length, sha256: sha }],
        }), 'utf8');
        const t = new Date(Date.now() + mtimeOffsetMs);
        fs.utimesSync(dir, t, t);
        return dir;
      };

      const vOld1 = makeBundle('0.11.0', -30000);
      const vOld2 = makeBundle('0.12.0', -20000);
      const vCurr = makeBundle('0.13.8', -10000);
      const vBad = makeBundle('0.13.7', -5000, true);

      expect(() => BundleMgr.validateExtractedBundle(vCurr, '0.13.8')).not.toThrow();
      expect(() => BundleMgr.validateExtractedBundle(vBad, '0.13.7')).toThrow(/mismatch/i);

      const dry = BundleMgr.pruneCache(tmp, { keepVersions: 1, activeVersion: '0.13.8', dryRun: true });
      expect(dry.kept).toContain('v0.13.8');
      expect(dry.removed.length).toBeGreaterThanOrEqual(2);
      expect(fs.existsSync(vOld1)).toBe(true);

      const real = BundleMgr.pruneCache(tmp, { keepVersions: 1, activeVersion: '0.13.8', dryRun: false });
      expect(real.kept).toEqual(['v0.13.8']);
      expect(fs.existsSync(vCurr)).toBe(true);
      expect(fs.existsSync(vOld1)).toBe(false);
      expect(fs.existsSync(vOld2)).toBe(false);
      expect(fs.existsSync(vBad)).toBe(false);
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });
});
