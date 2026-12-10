// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { presentCopies } from './helpers/build_mirrors.js';

const ROOT = path.resolve(__dirname, '..');

function readRepo(rel) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8');
}
function sha256(rel) {
  return crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, rel))).digest('hex');
}
function assertWellFormedXml(xml, label) {
  const doc = new DOMParser().parseFromString(xml, 'application/xml');
  const err = doc.querySelector('parsererror');
  expect(err, `${label} XML must be well-formed: ${err ? err.textContent : ''}`).toBeNull();
  return doc;
}

function loadBuilderPolishPlainText() {
  const src = readRepo('view_export_preview_source.jsx');
  const start = src.indexOf('function _builderPolishPlainTextClone(root, doc) {');
  const end = src.indexOf('\n// The IMS export', start);
  if (start < 0 || end < 0) throw new Error('Could not locate _builderPolishPlainTextClone');
  // eslint-disable-next-line no-new-func
  return new Function(src.slice(start, end) + '\nreturn _builderPolishPlainTextClone;')();
}

function loadMoNavHelpers() {
  const src = readRepo('view_pdf_audit_source.jsx');
  const structuredStart = src.indexOf('function _htmlToStructuredText(html, markdown) {');
  const docxStart = src.indexOf('function _htmlToDocxSpec(html) {');
  const brfEnd = src.indexOf('\n// _buildDocxBlobFromSpec:', docxStart);
  const speechStart = src.indexOf('const _ALLO_TEACHER_ONLY_SEL =');
  const speechEnd = src.indexOf('function _audioReadyText(', speechStart);
  if ([speechStart, speechEnd, structuredStart, docxStart, brfEnd].some((i) => i < 0)) {
    throw new Error('Could not locate MO helpers in view_pdf_audit_source.jsx');
  }
  // eslint-disable-next-line no-new-func
  return new Function(
    src.slice(speechStart, speechEnd) + '\n' +
    src.slice(structuredStart, brfEnd) +
    '\nreturn { _collectMoSegments, _buildMoNavXhtml, _buildMoOpf, _buildMoSmil, validateEpubStructure };'
  )();
}

describe('Export Parity Wave 31 (Phase 17) — Builder 6-Way MathML & <hr>, Nested Read-Along EPUB TOC, 22 Zero-ms Revoke Fixes & Persona Charsets', () => {
  it('1. _builderPolishPlainTextClone linearizes <mmultiscripts>, <menclose>, <mfenced>, <munder>/<mover>/<munderover>, <mtable>, omits <mphantom>, and preserves <hr>', () => {
    const _builderPolishPlainTextClone = loadBuilderPolishPlainText();
    const doc = document.implementation.createHTMLDocument('BuilderPlain');
    doc.body.innerHTML = `
      <p>Isotope: <math><mmultiscripts><mi>C</mi><mprescripts/><mn>6</mn><mn>14</mn></mmultiscripts></math></p>
      <p>Radical: <math><menclose notation="radical"><mi>x</mi><mo>+</mo><mn>1</mn></menclose></math></p>
      <p>Phantom: <math><mi>a</mi><mphantom><mn>999</mn></mphantom><mo>+</mo><mi>b</mi></math></p>
      <p>Fenced: <math><mfenced open="[" close="]" separators=","><mi>x</mi><mi>y</mi></mfenced></math></p>
      <p>Sum: <math><munderover><mo>∑</mo><mrow><mi>i</mi><mo>=</mo><mn>1</mn></mrow><mi>n</mi></munderover><msub><mi>x</mi><mi>i</mi></msub></math></p>
      <p>Matrix: <math><mtable><mtr><mtd><mn>1</mn></mtd><mtd><mn>2</mn></mtd></mtr><mtr><mtd><mn>3</mn></mtd><mtd><mn>4</mn></mtd></mtr></mtable></math></p>
      <hr>
      <p>End.</p>
    `;
    _builderPolishPlainTextClone(doc.body, doc);
    const out = doc.body.textContent || '';
    expect(out).toContain('_6^14C');
    expect(out).toContain('sqrt(x+1)');
    expect(out).not.toContain('999');
    expect(out).toContain('[x, y]');
    expect(out).toContain('∑_(i=1)^n');
    expect(out).toContain('[1, 2; 3, 4]');
    expect(out).toContain('\n---\n');
  });

  it('2. Read-Along EPUB 3 _buildMoNavXhtml emits true nested <ol> hierarchy by heading level and passes validateEpubStructure', () => {
    const { _collectMoSegments, _buildMoNavXhtml, _buildMoOpf, _buildMoSmil, validateEpubStructure } = loadMoNavHelpers();
    const html = `
      <html lang="en"><body>
        <h1>Unit 1: Motion</h1>
        <p>Overview.</p>
        <h2>Velocity</h2>
        <p>Speed with direction.</p>
        <h3>Average Velocity</h3>
        <p>Displacement over time.</p>
        <h2>Acceleration</h2>
        <p>Rate of change.</p>
      </body></html>
    `;
    const mo = _collectMoSegments(html);
    expect(mo.headings.map((h) => h.level)).toEqual([1, 2, 3, 2]);

    const navXhtml = _buildMoNavXhtml('Unit 1: Motion', 'en', false, mo.headings);
    assertWellFormedXml(navXhtml, 'Nested Read-Along EPUB nav.xhtml');
    const [h1, h2a, h3, h2b] = mo.headings;
    expect(navXhtml).toContain(
      `<ol><li><a href="content.xhtml#${h1.id}">Unit 1: Motion</a>` +
      `<ol><li><a href="content.xhtml#${h2a.id}">Velocity</a>` +
      `<ol><li><a href="content.xhtml#${h3.id}">Average Velocity</a></li></ol></li>` +
      `<li><a href="content.xhtml#${h2b.id}">Acceleration</a></li></ol></li></ol>`
    );

    const xhtml = '<?xml version="1.0" encoding="utf-8"?>\n<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" lang="en" xml:lang="en"><head><meta charset="utf-8"/><title>Unit 1: Motion</title></head><body>' + mo.bodyHtml + '</body></html>';
    const durations = mo.segments.map(() => 1.0);
    const hasAudio = mo.segments.map(() => true);
    const files = {
      mimetype: 'application/epub+zip',
      'META-INF/container.xml': '<?xml version="1.0"?><container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles></container>',
      'OEBPS/content.opf': _buildMoOpf('Unit 1: Motion', 'en', mo.segments, 8, '2026-12-07T00:00:00Z', 'mp3', 'audio/mpeg', hasAudio),
      'OEBPS/content.xhtml': xhtml,
      'OEBPS/content.smil': _buildMoSmil(mo.segments, durations, 'mp3', hasAudio),
      'OEBPS/nav.xhtml': navXhtml,
    };
    mo.segments.forEach((_, idx) => { files[`OEBPS/audio/seg${idx + 1}.mp3`] = true; });
    const vr = validateEpubStructure(files);
    expect(vr.valid, JSON.stringify(vr.issues)).toBe(true);
  });

  it('3. Eliminates all 22 0ms setTimeout revokeObjectURL race conditions across PDF Audit and 13 STEM Lab tools', () => {
    const ZERO_MS_RE = /setTimeout\s*\([^;\n]*revokeObjectURL[^;\n]*,\s*0\s*\)/;
    const upgraded = [
      'remediation_modules/view/04_doc_modes_and_diagnostics.jsx',
      'view_pdf_audit_source.jsx',
      'view_pdf_audit_module.js',
      'stem_lab/stem_tool_aquaculture.js',
      'stem_lab/stem_tool_aquarium.js',
      'stem_lab/stem_tool_artstudio.js',
      'stem_lab/stem_tool_autorepair.js',
      'stem_lab/stem_tool_dna.js',
      'stem_lab/stem_tool_ecosystem.js',
      'stem_lab/stem_tool_evolab.js',
      'stem_lab/stem_tool_fisherlab.js',
      'stem_lab/stem_tool_geologyexplorer.js',
      'stem_lab/stem_tool_learning_lab.js',
      'stem_lab/stem_tool_magnetism.js',
      'stem_lab/stem_tool_optics.js',
      'stem_lab/stem_tool_weathersystems.js',
    ];
    for (const rel of upgraded) {
      expect(readRepo(rel), `${rel} must have 0 zero-ms revokeObjectURL timers`).not.toMatch(ZERO_MS_RE);
    }
  });

  it('4. Magnetism Lab and Persona Session Artifact Blobs declare explicit UTF-8 charset (and Magnetism CSV ships UTF-8 BOM + attached DOM downloads)', () => {
    const mag = readRepo('stem_lab/stem_tool_magnetism.js');
    expect(mag).toContain("{ type: 'application/json;charset=utf-8' }");
    expect(mag).toContain("new BlobCtor(['\\uFEFF' + csv], { type: 'text/csv;charset=utf-8' })");

    for (const rel of ['persona_session_artifact_source.jsx', 'persona_session_artifact_module.js']) {
      const src = readRepo(rel);
      expect(src).toMatch(/application\/json;charset=utf-8/);
      expect(src).toMatch(/text\/html;charset=utf-8/);
    }
  });

  it('5. All 17 Phase 17 browser deliverables have 4-way SHA-256 mirror parity', () => {
    const deliverables = [
      'view_pdf_audit_module.js',
      'document_narration_text_module.js',
      'view_export_preview_module.js',
      'persona_session_artifact_module.js',
      'stem_lab/stem_tool_aquaculture.js',
      'stem_lab/stem_tool_aquarium.js',
      'stem_lab/stem_tool_artstudio.js',
      'stem_lab/stem_tool_autorepair.js',
      'stem_lab/stem_tool_dna.js',
      'stem_lab/stem_tool_ecosystem.js',
      'stem_lab/stem_tool_evolab.js',
      'stem_lab/stem_tool_fisherlab.js',
      'stem_lab/stem_tool_geologyexplorer.js',
      'stem_lab/stem_tool_learning_lab.js',
      'stem_lab/stem_tool_magnetism.js',
      'stem_lab/stem_tool_optics.js',
      'stem_lab/stem_tool_weathersystems.js',
    ];
    for (const rel of deliverables) {
      const rootHash = sha256(rel);
      for (const prefix of presentCopies(['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build'])) {
        expect(sha256(`${prefix}/${rel}`), `${prefix}/${rel} must match root SHA-256`).toBe(rootHash);
      }
    }
  });
});
