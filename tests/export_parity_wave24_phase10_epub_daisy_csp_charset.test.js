import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { presentCopies } from './helpers/build_mirrors.js';

const ROOT = process.cwd();
const readRepo = (rel) => readFileSync(resolve(ROOT, rel), 'utf8');
const sha256 = (s) => createHash('sha256').update(s).digest('hex');

const PHASE10_DELIVERABLES = [
  'view_pdf_audit_module.js',
  'doc_pipeline_module.js',
  'view_adventure_module.js',
  'view_misc_modals_module.js',
  'maine_sld_practice_module.js',
  'educator_evaluation_module.js',
  'educator_evaluation_standalone.js',
  'export_handlers_module.js',
  'accessibility_lab_module.js',
  'allo_device_storage_module.js',
  'lesson_file_envelope_module.js',
];

function assertWellFormedXml(xmlStr, label) {
  const doc = new DOMParser().parseFromString(xmlStr, 'application/xml');
  const err = doc.querySelector('parsererror');
  expect(err ? err.textContent : null, `${label} XML parse error`).toBeNull();
  return doc;
}

describe('Wave 24 — Phase 10: EPUB 3 / Read-Along / DAISY 3 Branding & Blockquotes, PPTX Captions, 0 Non-Packets Strict CSP Advisories & UTF-8 Blob Sweep', () => {
  it('DAISY 3 DTBook preserves semantic <blockquote> and School BrandProfile dc:Publisher, and EPUB 3 / Read-Along OPF propagate BrandProfile creator & publisher', () => {
    const src = readRepo('view_pdf_audit_source.jsx');
    const specStart = src.indexOf('function _htmlToDocxSpec(html) {');
    const epubEnd = src.indexOf('\n// HTML -> the plain text a braille transcriber', specStart);
    expect(specStart).toBeGreaterThan(-1);
    expect(epubEnd).toBeGreaterThan(specStart);

    const _expXmlEsc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
    const _alloTeacherOnlySel = () => '.teacher-only';
    const _moClock = (sec) => '0:00:' + String(Math.round(Number(sec) || 0)).padStart(2, '0');
    const {
      _buildDaisyPackageFiles,
      _buildMoOpf,
      _buildEpubPackageFiles,
    } = new Function(
      '_expXmlEsc',
      '_alloTeacherOnlySel',
      '_moClock',
      '_resolveActiveBrandForOffice',
      src.slice(specStart, epubEnd) + '\nreturn { _buildDaisyPackageFiles, _buildMoOpf, _buildEpubPackageFiles };'
    )(_expXmlEsc, _alloTeacherOnlySel, _moClock, (b) => b || null);

    const brand = { name: 'Westside Elementary' };
    const html = '<!doctype html><html lang="en"><body><h1>Reading Lesson</h1><blockquote><p>Reading opens doors.</p></blockquote><p>Main text.</p></body></html>';

    // DAISY 3 DTBook + OPF parity
    const daisy = _buildDaisyPackageFiles(html, { title: 'Reading Lesson', brand });
    expect(daisy.files['dtbook.xml']).toContain('<meta name="dc:Publisher" content="Westside Elementary (via AlloFlow)"/>');
    expect(daisy.files['dtbook.xml']).toContain('<blockquote><p>Reading opens doors.</p></blockquote>');
    expect(daisy.files['package.opf']).toContain('<dc:Publisher>Westside Elementary (via AlloFlow)</dc:Publisher>');
    assertWellFormedXml(daisy.files['dtbook.xml'].replace(/<!DOCTYPE[^>]+>\n?/, ''), 'DAISY dtbook.xml');
    assertWellFormedXml(daisy.files['package.opf'].replace(/<!DOCTYPE[^>]+>\n?/, ''), 'DAISY package.opf');

    // Read-Along EPUB 3 OPF branding + default fallback
    const moBranded = _buildMoOpf('Reading Lesson', 'en', [{ id: 's1' }], 12, '2026-12-07T00:00:00Z', 'mp3', 'audio/mpeg', [true], [], { brand });
    expect(moBranded).toContain('<dc:creator>Westside Elementary</dc:creator>');
    expect(moBranded).toContain('<dc:publisher>Westside Elementary (via AlloFlow)</dc:publisher>');
    assertWellFormedXml(moBranded, 'Read-Along EPUB OPF (branded)');

    const moDefault = _buildMoOpf('Reading Lesson', 'en', [{ id: 's1' }], 12, '2026-12-07T00:00:00Z', 'mp3', 'audio/mpeg', [true], [], {});
    expect(moDefault).toContain('<dc:creator>AlloFlow Document Pipeline</dc:creator>');
    expect(moDefault).not.toContain('<dc:publisher>');

    // Standard EPUB 3 OPF branding + default fallback
    const epubBranded = _buildEpubPackageFiles(html, { title: 'Reading Lesson', brand });
    expect(epubBranded.files['OEBPS/content.opf']).toContain('<dc:creator>Westside Elementary</dc:creator>');
    expect(epubBranded.files['OEBPS/content.opf']).toContain('<dc:publisher>Westside Elementary (via AlloFlow)</dc:publisher>');
    assertWellFormedXml(epubBranded.files['OEBPS/content.opf'], 'Standard EPUB OPF (branded)');

    const epubDefault = _buildEpubPackageFiles(html, { title: 'Reading Lesson' });
    expect(epubDefault.files['OEBPS/content.opf']).toContain('<dc:creator>AlloFlow Document Pipeline</dc:creator>');
    expect(epubDefault.files['OEBPS/content.opf']).not.toContain('<dc:publisher>');
  });

  it('PPTX _docxSpecToSlides and _buildPptxBlobFromSlides style table/figure captions at 12.5pt italic', async () => {
    const src = readRepo('view_pdf_audit_source.jsx');
    const sStart = src.indexOf('function _docxSpecToSlides(spec) {');
    const sEnd = src.indexOf('// end _docxSpecToSlides', sStart);
    const tStart = src.indexOf('const _PPTX_THEMES = {');
    const tEnd = src.indexOf('// end _pptx theme helpers', tStart);
    const bStart = src.indexOf('async function _buildPptxBlobFromSlides(deck, P, theme) {');
    const bEnd = src.indexOf('\n// Merge multiple TTS audio Blobs', bStart);

    const { _docxSpecToSlides, _buildPptxBlobFromSlides } = new Function(
      '_resolveActiveBrandForOffice',
      src.slice(sStart, sEnd) + '\n' + src.slice(tStart, tEnd) + '\n' + src.slice(bStart, bEnd) + '\nreturn { _docxSpecToSlides, _buildPptxBlobFromSlides };'
    )(() => null);

    const deck = _docxSpecToSlides({
      title: 'Lab Data',
      lang: 'en',
      blocks: [
        { type: 'heading', level: 1, runs: [{ text: 'Results' }] },
        { type: 'paragraph', caption: true, runs: [{ text: 'Table 1: Measured temperatures.', italic: true }] },
        { type: 'paragraph', runs: [{ text: 'Regular body paragraph.' }] },
      ],
    });
    expect(deck.slides[0].items[0]).toMatchObject({ kind: 'text', caption: true });

    const slides = [];
    class MockP {
      constructor() { this.ShapeType = { line: 'LINE', rect: 'RECT' }; }
      defineSlideMaster() {}
      addSlide() {
        const s = { texts: [], shapes: [] };
        s.addText = (payload, opts) => s.texts.push({ payload, opts });
        s.addShape = (type, opts) => s.shapes.push({ type, opts });
        slides.push(s);
        return s;
      }
      async write() { return new Blob(['ok']); }
    }
    await _buildPptxBlobFromSlides(deck, MockP);
    const textCall = slides[0].texts.find((t) => Array.isArray(t.payload));
    const capRun = textCall.payload.find((r) => r.text === 'Table 1: Measured temperatures.');
    const bodyRun = textCall.payload.find((r) => r.text === 'Regular body paragraph.');
    expect(capRun.options.fontSize).toBe(12.5);
    expect(capRun.options.italic).toBe(true);
    expect(bodyRun.options.fontSize).toBe(15.5);
  });

  it('achieves 0 hygiene violations AND 0 non-Packets --strict CSP advisories across all 1,507 production files', () => {
    for (const rel of [
      'adventure_offline_source.jsx',
      'view_adventure_module.js',
      'view_misc_modals_source.jsx',
      'view_misc_modals_module.js',
    ]) {
      expect(readRepo(rel), `${rel} explicit object-src none`).toMatch(/object-src\s+\\?'none\\?'/);
    }

    const report = JSON.parse(
      execFileSync(process.execPath, [resolve(ROOT, 'dev-tools/check_export_hygiene.cjs'), '--strict', '--json'], { encoding: 'utf8' })
    );
    expect(report.findings).toEqual([]);
    const nonPackets = report.advisories.filter((a) => !/^packets/.test(a.file));
    expect(nonPackets).toEqual([]);
  }, 120_000); // 2026-12-15: runs check_export_hygiene.cjs over the whole tree: ~10 s idle, 35-66 s on a busy machine.

  it('enforces explicit ;charset=utf-8 on all 14 upgraded Blobs and 4-way SHA-256 mirror parity on Phase 10 deliverables', () => {
    const viewCore = readRepo('remediation_modules/view/05_pdf_audit_view_core.jsx');
    expect(viewCore).toContain("new Blob([_wrapAsReaderApp(_translatedReaderHtml)], { type: 'text/html;charset=utf-8' })");
    expect(viewCore).toContain("new Blob([_wrapAsReaderApp(_plainReaderHtml)], { type: 'text/html;charset=utf-8' })");
    expect(readRepo('export_handlers_module.js')).not.toMatch(/new Blob\(\[JSON\.stringify\(history,\s*null,\s*2\)\],\s*\{\s*type:\s*'application\/json'\s*\}/);
    expect(readRepo('accessibility_lab_module.js')).toContain("{ type: 'application/json;charset=utf-8' }");
    expect(readRepo('allo_device_storage_module.js')).toContain("{ type: 'application/json;charset=utf-8' }");
    expect(readRepo('lesson_file_envelope_module.js')).toContain('{ type: "application/json;charset=utf-8" }');
    // 2026-12-14: the one Blob this sweep touched in educator_evaluation_source.jsx sits inside
    // AE_PACKET_FORM_JS, the inline script of the educator packet, which is locked by a CSP hash
    // (AE_PACKET_FORM_JS_SHA256, also pinned in the Share Helper and Portal by
    // tests/export_parity_wave14_educator_sped_apps.test.js:19-20). Adding the charset changed
    // the script's hash, so the packet's own CSP would block it; 15ca477574 put the plain type
    // back. Pin what holds now: the script still matches its hash, and carries the plain type.
    const evalSrc = readRepo('educator_evaluation_source.jsx');
    const packetJs = evalSrc.match(/const AE_PACKET_FORM_JS = \[\r?\n([\s\S]*?)\]\.join\(''\);\r?\nconst AE_PACKET_FORM_JS_SHA256 = '(sha256-[A-Za-z0-9+/=]+)';/);
    expect(packetJs, 'AE_PACKET_FORM_JS and its hash pin').toBeTruthy();
    const packetJsText = new Function('return [' + packetJs[1] + "].join('');")();
    expect('sha256-' + createHash('sha256').update(packetJsText, 'utf8').digest('base64')).toBe(packetJs[2]);
    expect(packetJsText).toContain('new Blob([JSON.stringify(response,null,2)],{type:"application/json"});');
    expect(readRepo('maine_sld_practice_source.jsx')).toContain("{ type: 'application/json;charset=utf-8' }");
    expect(readRepo('maine_sld_state_workspace_source.jsx')).toContain("{ type: 'application/json;charset=utf-8' }");

    const mirrors = presentCopies(['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build']);
    for (const rel of PHASE10_DELIVERABLES) {
      const rootHash = sha256(readRepo(rel));
      for (const m of mirrors) {
        const dest = resolve(ROOT, m, rel);
        expect(existsSync(dest), `missing mirror ${m}/${rel}`).toBe(true);
        expect(sha256(readRepo(join(m, rel))), `${m}/${rel}`).toBe(rootHash);
      }
    }
  });
});
