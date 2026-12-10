import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { createHash } from 'node:crypto';
import { presentCopies } from './helpers/build_mirrors.js';

const ROOT = process.cwd();
const readRepo = (rel) => readFileSync(resolve(ROOT, rel), 'utf8');
const sha256 = (s) => createHash('sha256').update(s).digest('hex');

const PHASE12_DELIVERABLES = [
  'view_pdf_audit_module.js',
  'school-rewards-practice.html',
  'video_studio/video_studio.html',
];

function assertWellFormedXml(xmlStr, label) {
  const doc = new DOMParser().parseFromString(xmlStr, 'application/xml');
  const err = doc.querySelector('parsererror');
  expect(err ? err.textContent : null, `${label} XML parse error`).toBeNull();
  return doc;
}

describe('Wave 26 — Phase 12: Markdown/Text MathML Linearization & Blockquotes, Expanded OMML Math, DAISY DTBook Captions & WCAG Table Scopes', () => {
  it('_htmlToStructuredText linearizes MathML without digit-smashing, preserves <mark> highlights, and separates multi-paragraph <blockquote> lines', () => {
    const src = readRepo('view_pdf_audit_source.jsx');
    const start = src.indexOf('function _htmlToStructuredText(html, markdown) {');
    const end = src.indexOf('\nfunction _htmlToDocxSpec(html) {', start);
    expect(start).toBeGreaterThan(-1);
    expect(end).toBeGreaterThan(start);

    const _viewSafeHttpUrl = (u) => (/^https?:\/\//i.test(String(u || '')) ? u : '');
    const { _htmlToMarkdownExport, _htmlToPlainTextExport } = new Function(
      '_viewSafeHttpUrl',
      src.slice(start, end) + '\nreturn { _htmlToMarkdownExport, _htmlToPlainTextExport };'
    )(_viewSafeHttpUrl);

    const html = '<!doctype html><html lang="en"><body>'
      + '<h1>Algebra Check</h1>'
      + '<p>Solve <math><munderover><mo>∑</mo><mrow><mi>i</mi><mo>=</mo><mn>1</mn></mrow><mi>n</mi></munderover><mi>i</mi></math> and matrix <math><mtable><mtr><mtd><mn>1</mn></mtd><mtd><mn>2</mn></mtd></mtr><mtr><mtd><mn>3</mn></mtd><mtd><mn>4</mn></mtd></mtr></mtable></math> with <mark>key steps</mark>.</p>'
      + '<blockquote><p>First quoted sentence.</p><p>Second quoted sentence.</p></blockquote>'
      + '</body></html>';

    const md = _htmlToMarkdownExport(html);
    expect(md).toContain('∑_(i=1)^(n)i');
    expect(md).toContain('[1, 2; 3, 4]');
    expect(md).toContain('==key steps==');
    expect(md).toContain('> First quoted sentence.\n> Second quoted sentence.');

    const plain = _htmlToPlainTextExport(html);
    expect(plain).toContain('[1, 2; 3, 4]');
    expect(plain).toContain('First quoted sentence.\nSecond quoted sentence.');
  });

  it('_mathmlToOmmlXml emits well-formed Word OMML for <menclose> (box, strike, radical), <mmultiscripts> isotopes, and <mphantom>', () => {
    const src = readRepo('view_pdf_audit_source.jsx');
    const start = src.indexOf('function _ommlEsc(s) {');
    const end = src.indexOf('\n// Inline SVG -> 2x HiDPI PNG', start);
    expect(start).toBeGreaterThan(-1);
    expect(end).toBeGreaterThan(start);

    const { _mathmlToOmmlXml } = new Function(src.slice(start, end) + '\nreturn { _mathmlToOmmlXml };')();

    const boxXml = _mathmlToOmmlXml('<math><menclose notation="box"><mi>x</mi><mo>+</mo><mn>1</mn></menclose></math>');
    expect(boxXml).toContain('<m:borderBox>');
    assertWellFormedXml(boxXml, 'OMML menclose box');

    const strikeXml = _mathmlToOmmlXml('<math><menclose notation="updiagonalstrike"><mn>5</mn></menclose></math>');
    expect(strikeXml).toContain('<m:strikeBLTR m:val="1"/>');
    assertWellFormedXml(strikeXml, 'OMML menclose updiagonalstrike');

    const radXml = _mathmlToOmmlXml('<math><menclose notation="radical"><mi>y</mi></menclose></math>');
    expect(radXml).toContain('<m:rad><m:radPr><m:degHide m:val="1"/></m:radPr>');
    assertWellFormedXml(radXml, 'OMML menclose radical');

    const isoXml = _mathmlToOmmlXml('<math><mmultiscripts><mi>C</mi><none/><none/><mprescripts/><mn>6</mn><mn>14</mn></mmultiscripts></math>');
    expect(isoXml).toContain('<m:sPre><m:sub>');
    expect(isoXml).toContain('>6<');
    expect(isoXml).toContain('>14<');
    assertWellFormedXml(isoXml, 'OMML mmultiscripts isotope');

    const phantXml = _mathmlToOmmlXml('<math><mphantom><mn>0</mn></mphantom></math>');
    expect(phantXml).toContain('<m:phant><m:phantPr><m:show m:val="0"/></m:phantPr>');
    assertWellFormedXml(phantXml, 'OMML mphantom');
  });

  it('DAISY 3 DTBook emits native <table><caption> inside well-formed dtbook.xml', () => {
    const src = readRepo('view_pdf_audit_source.jsx');
    const specStart = src.indexOf('function _htmlToDocxSpec(html) {');
    const epubEnd = src.indexOf('\n// HTML -> the plain text a braille transcriber', specStart);
    const _expXmlEsc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
    const { _buildDaisyPackageFiles } = new Function(
      '_expXmlEsc',
      '_alloTeacherOnlySel',
      '_moClock',
      '_resolveActiveBrandForOffice',
      src.slice(specStart, epubEnd) + '\nreturn { _buildDaisyPackageFiles };'
    )(_expXmlEsc, () => '.teacher-only', () => '0:00:00', () => null);

    const html = '<!doctype html><html lang="en"><body><h1>Lab</h1><table><caption>Table 1: Trial Results</caption><tr><th scope="col">Trial</th><th scope="col">Temp</th></tr><tr><td>1</td><td>22C</td></tr></table></body></html>';
    const daisy = _buildDaisyPackageFiles(html, { title: 'Lab' });
    expect(daisy.files['dtbook.xml']).toContain('<table><caption>Table 1: Trial Results</caption>');
    assertWellFormedXml(daisy.files['dtbook.xml'].replace(/<!DOCTYPE[^>]+>\n?/, ''), 'DAISY dtbook with table caption');
  });

  it('adds WCAG scope="col" headers to School Rewards & Video Studio tables, UTF-8 VTT charset in spike, and keeps 4-way mirror parity', () => {
    const sr = readRepo('school-rewards-practice.html');
    expect(sr.match(/<th(?:\s[^>]*)?>/gi).every((tag) => /scope="col"/i.test(tag))).toBe(true);

    const vs = readRepo('video_studio/video_studio.html');
    expect(vs).toContain('<thead><tr><th scope="col">Start (s)</th><th scope="col">End (s)</th><th scope="col">Text</th><th scope="col">Actions</th></tr></thead>');

    expect(readRepo('video_studio/spike/index.html')).toContain("type: 'text/vtt;charset=utf-8'");

    const mirrors = presentCopies(['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build']);
    for (const rel of PHASE12_DELIVERABLES) {
      const rootHash = sha256(readRepo(rel));
      for (const m of mirrors) {
        const dest = resolve(ROOT, m, rel);
        expect(existsSync(dest), `missing mirror ${m}/${rel}`).toBe(true);
        expect(sha256(readRepo(join(m, rel))), `${m}/${rel}`).toBe(rootHash);
      }
    }
  });
});
