// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import { indexOfOrThrow } from './helpers/anchored_slice.js';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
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

function loadViewExporters() {
  const src = readRepo('view_pdf_audit_source.jsx');
  const structuredStart = src.indexOf('function _htmlToStructuredText(html, markdown) {');
  const docxStart = src.indexOf('function _htmlToDocxSpec(html) {');
  const brfEnd = src.indexOf('\n// _buildDocxBlobFromSpec:', docxStart);
  const speechStart = src.indexOf('const _ALLO_TEACHER_ONLY_SEL =');
  const speechEnd = src.indexOf('function _audioReadyText(', speechStart);
  if ([speechStart, speechEnd, structuredStart, docxStart, brfEnd].some((i) => i < 0)) {
    throw new Error('Could not locate exporter slices in view_pdf_audit_source.jsx');
  }
  // eslint-disable-next-line no-new-func
  return new Function(
    src.slice(speechStart, speechEnd) + '\n' +
    src.slice(structuredStart, brfEnd) +
    '\nreturn { _htmlToStructuredText, _htmlToDtbookXml, _collectMoSegments };'
  )();
}

describe('Export Parity Wave 29 (Phase 15) — DAISY DTBook Parity, CommonMark Code Fences, EPUB Summary MO, School Rewards Portal & CI Rule #7', () => {
  it('1. DAISY 3 DTBook preserves <pre> code blocks as <linegroup class="code-block">, <hr> thematic breaks, <mark>/<del> runs, and suppresses duplicate table caption paragraphs', () => {
    const { _htmlToDtbookXml } = loadViewExporters();
    const html = `
      <!doctype html><html lang="en"><body>
        <h1>Algorithms</h1>
        <p>Key <mark>highlighted</mark> and <del>deprecated</del> terms.</p>
        <pre><code>def fib(n):\n  return n</code></pre>
        <hr>
        <table>
          <caption>Table 2: Benchmark Timings</caption>
          <thead><tr><th scope="col">Input</th><th scope="col">Time</th></tr></thead>
          <tbody><tr><td>10</td><td>1ms</td></tr></tbody>
        </table>
      </body></html>
    `;
    const xml = _htmlToDtbookXml(html, 'en', 'urn:test:wave29', 'Oak Elementary');
    assertWellFormedXml(xml.replace(/<!DOCTYPE[^>]+>\n?/, ''), 'DAISY 3 DTBook Wave 29');

    expect(xml).toContain('<span class="highlight">highlighted</span>');
    expect(xml).toContain('<span class="strikethrough">deprecated</span>');
    expect(xml).toContain('<linegroup class="code-block"><line><code>def fib(n):</code></line><line><code>  return n</code></line></linegroup>');
    expect(xml).toContain('<p class="thematic-break">---</p>');
    expect(xml).toContain('<table><caption>Table 2: Benchmark Timings</caption>');
    // Table caption must appear ONCE (inside <caption>), not duplicated as a trailing <p>
    const captionMatches = xml.match(/Table 2: Benchmark Timings/g) || [];
    expect(captionMatches.length).toBe(1);
  });

  it('2. _htmlToStructuredText uses CommonMark dynamic backtick fences, preserves code language hints and line-1 indentation', () => {
    const { _htmlToStructuredText } = loadViewExporters();
    const html = `
      <!doctype html><html lang="en"><body>
        <h1>Markdown Guide</h1>
        <pre><code class="language-python">\n  def greet():\n    return "hi"\n</code></pre>
        <pre><code class="language-markdown">Use \`\`\`js\nconsole.log(1);\n\`\`\` in docs.</code></pre>
      </body></html>
    `;
    const md = _htmlToStructuredText(html, true);
    // Language hint + preserved line-1 indentation
    expect(md).toContain('```python\n  def greet():\n    return "hi"\n```');
    // Dynamic 4-backtick fence prevents breaking on embedded triple backticks
    expect(md).toContain('````markdown\nUse ```js\nconsole.log(1);\n``` in docs.\n````');

    const plain = _htmlToStructuredText(html, false);
    expect(plain).toContain('  def greet():\n    return "hi"');
    expect(plain).not.toContain('```python');
  });

  it('3. Read-Along EPUB 3 _collectMoSegments narrates and assigns stable IDs to <details><summary> disclosures', () => {
    const { _collectMoSegments } = loadViewExporters();
    const html = `
      <h1>Photosynthesis</h1>
      <details><summary>Key Vocabulary</summary><p>Chlorophyll absorbs light energy.</p></details>
      <details class="allo-math-source"><summary>Show math source</summary><pre>x^2</pre></details>
    `;
    const res = _collectMoSegments(html);
    const texts = res.segments.map((s) => s.text);
    expect(texts).toContain('Photosynthesis');
    expect(texts).toContain('Key Vocabulary');
    expect(texts).toContain('Chlorophyll absorbs light energy.');
    // Hidden math-source toggle stays excluded
    expect(texts).not.toContain('Show math source');
    expect(res.bodyHtml).toMatch(/<summary id="mo\d+">Key Vocabulary<\/summary>/);
  });

  it('4. Live School Rewards Apps Script Portal.html has 0 untyped <th> headers and stays in byte parity with school-rewards-practice.html', () => {
    const portal = readRepo('apps_script/school_rewards/Portal.html');
    const practice = readRepo('school-rewards-practice.html');
    const bareTh = portal.match(/<th\b(?![^>]*\bscope\s*=)[^>]*>/gi) || [];
    expect(bareTh).toEqual([]);

    const portalNorm = portal.replace(/\r\n/g, '\n');
    const portalMainStart = portalNorm.search(/<main\b[^>]*\bclass="shell"[^>]*>/);
    expect(portalMainStart).toBeGreaterThan(-1);
    expect(practice.replace(/\r\n/g, '\n')).toContain(portalNorm.slice(portalMainStart, indexOfOrThrow(portalNorm, '<script>')));
  });

  it('5. Hard CI Rule #7 (CSP_MISSING_OBJECT_NONE) passes across all 1,507 production files and mirrors match 4-way SHA-256', () => {
    const gateSrc = readRepo('dev-tools/check_export_hygiene.cjs');
    expect(gateSrc).toContain("rule: 'CSP_MISSING_OBJECT_NONE'");

    const report = JSON.parse(
      execFileSync(process.execPath, [path.resolve(ROOT, 'dev-tools/check_export_hygiene.cjs'), '--json'], { encoding: 'utf8' })
    );
    expect(report.scannedFiles).toBeGreaterThanOrEqual(1500);
    expect(report.findings).toEqual([]);

    for (const rel of ['view_pdf_audit_module.js', 'document_narration_text_module.js', 'apps_script/school_rewards/Portal.html']) {
      const rootHash = sha256(rel);
      for (const prefix of presentCopies(['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build'])) {
        expect(sha256(`${prefix}/${rel}`), `${prefix}/${rel} must match root SHA-256`).toBe(rootHash);
      }
    }
  }, 120_000); // 2026-12-15: runs check_export_hygiene.cjs over the whole tree: ~10 s idle, 35-66 s on a busy machine.
});
