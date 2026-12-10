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

function loadViewHelpers() {
  const src = readRepo('view_pdf_audit_source.jsx');
  const structuredStart = src.indexOf('function _htmlToStructuredText(html, markdown) {');
  const docxStart = src.indexOf('function _htmlToDocxSpec(html) {');
  const brfEnd = src.indexOf('\n// _buildDocxBlobFromSpec:', docxStart);
  const speechStart = src.indexOf('const _ALLO_TEACHER_ONLY_SEL =');
  const speechEnd = src.indexOf('function _audioReadyText(', speechStart);
  if ([speechStart, speechEnd, structuredStart, docxStart, brfEnd].some((i) => i < 0)) {
    throw new Error('Could not locate helper slices in view_pdf_audit_source.jsx');
  }
  // eslint-disable-next-line no-new-func
  return new Function(
    src.slice(speechStart, speechEnd) + '\n' +
    src.slice(structuredStart, brfEnd) +
    '\nreturn { _htmlToOdtContentXml, _collectMoSegments, _buildMoNavXhtml, _buildMoOpf, _buildMoSmil, validateEpubStructure };'
  )();
}

function loadBuilderMarkdown() {
  const src = readRepo('view_export_preview_source.jsx');
  const start = src.indexOf('function _builderMarkdownFromRoot(root, options = {}) {');
  const end = src.indexOf('\nfunction _handleBuilderToolbarKeyDown(', start);
  if (start < 0 || end < 0) throw new Error('Could not locate _builderMarkdownFromRoot');
  // eslint-disable-next-line no-new-func
  return new Function(src.slice(start, end) + '\nreturn _builderMarkdownFromRoot;')();
}

describe('Export Parity Wave 30 (Phase 16) — ODF 1.2 Code Whitespace, Read-Along EPUB Heading TOC + Nav Validator & Builder Markdown Parity', () => {
  it('1. ODT _htmlToOdtContentXml preserves leading spaces, consecutive internal spaces, and tabs in <pre> code blocks via ODF 1.2 <text:s> and <text:tab/>', () => {
    const { _htmlToOdtContentXml } = loadViewHelpers();
    const html = `
      <!doctype html><html lang="en"><body>
        <h1>Loops</h1>
        <pre><code>def fib(n):\n    if n &lt;= 1:   # base\n\treturn n</code></pre>
        <p>Inline <code>x = 1</code> stays clean.</p>
      </body></html>
    `;
    const odtXml = _htmlToOdtContentXml(html);
    assertWellFormedXml(odtXml, 'ODT content.xml with indented code');

    expect(odtXml).toContain('<text:p text:style-name="P_Code">');
    expect(odtXml).toContain('<text:s text:c="4"/>if n &lt;= 1: <text:s text:c="2"/># base');
    expect(odtXml).toContain('<text:tab/>return n');
    // Ordinary single-spaced inline code needs no <text:s/> clutter
    expect(odtXml).toContain('<text:span text:style-name="T_Code">x = 1</text:span>');
  });

  it('2. Read-Along EPUB 3 _collectMoSegments extracts headings and _buildMoNavXhtml emits a multi-section navigable TOC passing validateEpubStructure', () => {
    const { _collectMoSegments, _buildMoNavXhtml, _buildMoOpf, _buildMoSmil, validateEpubStructure } = loadViewHelpers();
    const html = `
      <html lang="es"><body>
        <h1>Fotosintesis</h1>
        <p>Las plantas usan la luz solar.</p>
        <h2>Clorofila</h2>
        <p>Absorbe energia luminosa.</p>
      </body></html>
    `;
    const mo = _collectMoSegments(html);
    expect(mo.headings).toHaveLength(2);
    expect(mo.headings[0]).toMatchObject({ level: 1, text: 'Fotosintesis' });
    expect(mo.headings[1]).toMatchObject({ level: 2, text: 'Clorofila' });

    const navXhtml = _buildMoNavXhtml('Fotosintesis', 'es', false, mo.headings);
    assertWellFormedXml(navXhtml, 'Read-Along EPUB nav.xhtml');
    expect(navXhtml).toContain(`href="content.xhtml#${mo.headings[0].id}"`);
    expect(navXhtml).toContain(`href="content.xhtml#${mo.headings[1].id}"`);
    expect(navXhtml).toContain('Índice');

    // Backward-compatible fallback when headings omitted
    const fallbackNav = _buildMoNavXhtml('Solo Doc', 'en', false);
    expect(fallbackNav).toContain('<li><a href="content.xhtml">Solo Doc</a></li>');

    // Full EPUB package self-check with heading TOC passes with 0 errors
    const xhtml = '<?xml version="1.0" encoding="utf-8"?>\n<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" lang="es" xml:lang="es"><head><meta charset="utf-8"/><title>Fotosintesis</title></head><body>' + mo.bodyHtml + '</body></html>';
    const durations = mo.segments.map(() => 1.5);
    const hasAudio = mo.segments.map(() => true);
    const smil = _buildMoSmil(mo.segments, durations, 'mp3', hasAudio);
    const opf = _buildMoOpf('Fotosintesis', 'es', mo.segments, 6, '2026-12-07T00:00:00Z', 'mp3', 'audio/mpeg', hasAudio);
    const files = {
      mimetype: 'application/epub+zip',
      'META-INF/container.xml': '<?xml version="1.0"?><container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles></container>',
      'OEBPS/content.opf': opf,
      'OEBPS/content.xhtml': xhtml,
      'OEBPS/content.smil': smil,
      'OEBPS/nav.xhtml': navXhtml,
    };
    mo.segments.forEach((_, idx) => { files[`OEBPS/audio/seg${idx + 1}.mp3`] = true; });

    const vr = validateEpubStructure(files);
    expect(vr.valid, JSON.stringify(vr.issues)).toBe(true);
    expect(vr.issues.filter((i) => i.severity === 'error')).toEqual([]);
  });

  it('3. validateEpubStructure detects dangling nav.xhtml fragment IDs and missing nav target files', () => {
    const { validateEpubStructure } = loadViewHelpers();
    const baseFiles = {
      mimetype: 'application/epub+zip',
      'META-INF/container.xml': '<?xml version="1.0"?><container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles></container>',
      'OEBPS/content.opf': '<?xml version="1.0" encoding="utf-8"?><package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="uid"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:identifier id="uid">u1</dc:identifier><dc:title>T</dc:title><dc:language>en</dc:language></metadata><manifest><item id="content" href="content.xhtml" media-type="application/xhtml+xml"/><item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/></manifest><spine><itemref idref="content"/></spine></package>',
      'OEBPS/content.xhtml': '<?xml version="1.0" encoding="utf-8"?><html xmlns="http://www.w3.org/1999/xhtml" lang="en"><head><title>T</title></head><body><h1 id="sec-1">Intro</h1></body></html>',
      'OEBPS/nav.xhtml': '<?xml version="1.0" encoding="utf-8"?><html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" lang="en"><head><title>Nav</title></head><body><nav epub:type="toc"><ol><li><a href="content.xhtml#does-not-exist">Broken</a></li><li><a href="missing.xhtml">Gone</a></li></ol></nav></body></html>',
    };
    const vr = validateEpubStructure(baseFiles);
    expect(vr.valid).toBe(false);
    expect(vr.issues.some((i) => i.code === 'nav-id-missing')).toBe(true);
    expect(vr.issues.some((i) => i.code === 'nav-target-missing')).toBe(true);
  });

  it('4. Document Builder _builderMarkdownFromRoot preserves <pre> language hints, trims table captions, and collapses multi-paragraph blockquote gaps', () => {
    const _builderMarkdownFromRoot = loadBuilderMarkdown();
    const host = document.createElement('div');
    host.innerHTML = `
      <pre><code class="language-python">for i in range(3):\n  print(i)</code></pre>
      <pre><code>plain block</code></pre>
      <table><caption>  Table 1: Energy  </caption><thead><tr><th>Step</th></tr></thead><tbody><tr><td>1</td></tr></tbody></table>
      <blockquote><p>First insight.</p><p>Second insight.</p></blockquote>
    `;
    const { markdown } = _builderMarkdownFromRoot(host);
    expect(markdown).toContain('```python\nfor i in range(3):\n  print(i)\n```');
    expect(markdown).toContain('```\nplain block\n```');
    expect(markdown).toContain('Table 1: Energy\n\n| Step |');
    expect(markdown).toContain('> First insight.\n> \n> Second insight.');
    expect(markdown).not.toContain('> \n> \n> ');
  });

  it('5. All 3 Phase 16 deliverables have 4-way SHA-256 mirror parity and wire MO headings in PDF Audit', () => {
    expect(readRepo('remediation_modules/view/05_pdf_audit_view_core.jsx')).toContain('_buildMoNavXhtml(title, epubLang, rtl, headings)');
    for (const rel of ['view_pdf_audit_module.js', 'document_narration_text_module.js', 'view_export_preview_module.js']) {
      const rootHash = sha256(rel);
      for (const prefix of presentCopies(['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build'])) {
        expect(sha256(`${prefix}/${rel}`), `${prefix}/${rel} must match root SHA-256`).toBe(rootHash);
      }
    }
  });
});
