/**
 * Export Parity Wave 21 — Phase 7 Regression Suite
 *
 * Covers:
 * - Hard CI gate SYNC_IMMEDIATE_REVOKE + unconditional UNSAFE_INLINE_PRINT_HANDLER scan
 * - Elimination of 35 synchronous URL.revokeObjectURL bugs across PDF Remediation & STEM Lab
 * - Strict CSP object-src 'none' across core exporters, UTF-8 charset on text/JSON/HTML/SVG/VTT Blobs,
 *   and final CSV UTF-8 BOM coverage (word_sounds_module, stem_tool_probability, stem_tool_solarsystem)
 * - DOCX & ODT <hr> thematic breaks and styled <blockquote> accent borders (LTR & RTL)
 * - DAISY 3 BrandProfile <dc:Publisher> propagation
 * - Document Builder EPUB 3 xml:lang, BrandProfile creator/publisher, localized nav.xhtml labels & QR status hints
 * - Freshness of 14 previously stale clean CDN ?v= pins + Phase 7 deliverables
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = process.cwd();
const read = (rel) => readFileSync(resolve(ROOT, rel), 'utf8');

describe('Wave 21 — Phase 7 (Async Blob Revokes, Strict CSP, DOCX/ODT Dividers & Quotes, DAISY/EPUB3 Branding & CDN Pins)', () => {
  let helpers;

  beforeAll(() => {
    const pdfAuditSrc = read('view_pdf_audit_source.jsx');
    const specStart = pdfAuditSrc.indexOf('function _htmlToDocxSpec(');
    const specEnd = pdfAuditSrc.indexOf('const _ODT_STYLES_XML =', specStart);
    const odtHelpers = new Function(
      pdfAuditSrc.slice(specStart, specEnd)
      + '\nreturn { _htmlToDocxSpec, _htmlToOdtContentXml, _expXmlEsc, _dataImageInfo, _imageDisplayPx };'
    )();

    const ommlStart = pdfAuditSrc.indexOf('function _ommlEsc(');
    const ommlEnd = pdfAuditSrc.indexOf('// Inline SVG -> 2x HiDPI PNG', ommlStart);
    const _mathmlToOmmlXml = new Function(pdfAuditSrc.slice(ommlStart, ommlEnd) + '\nreturn _mathmlToOmmlXml;')();

    const docxStart = pdfAuditSrc.indexOf('function _resolveActiveBrandForOffice(');
    const docxEnd = pdfAuditSrc.indexOf('async function _buildPptxBlobFromSlides(', docxStart);
    const docxExports = new Function(
      '_dataImageInfo', '_imageDisplayPx', '_mathmlToOmmlXml', '_docxTableWidths',
      pdfAuditSrc.slice(docxStart, docxEnd) + '\nreturn { _buildDocxBlobFromSpec, _resolveActiveBrandForOffice };'
    )(
      odtHelpers._dataImageInfo,
      odtHelpers._imageDisplayPx,
      _mathmlToOmmlXml,
      (rows, totalW) => {
        const cols = Math.max(1, ...(rows || []).map((r) => (r.cells || []).length));
        const w = Math.floor(totalW / cols);
        return { columns: Array(cols).fill(w), cellWidth: () => w };
      }
    );

    const daisyOpfStart = pdfAuditSrc.indexOf('const _DAISY_OPF_XML =');
    const daisyOpfEnd = pdfAuditSrc.indexOf('// ── EPUB3 Media Overlays', daisyOpfStart);
    const _DAISY_OPF_XML = new Function('_expXmlEsc', pdfAuditSrc.slice(daisyOpfStart, daisyOpfEnd) + '\nreturn _DAISY_OPF_XML;')(odtHelpers._expXmlEsc);

    helpers = {
      _htmlToDocxSpec: odtHelpers._htmlToDocxSpec,
      _htmlToOdtContentXml: odtHelpers._htmlToOdtContentXml,
      _buildDocxBlobFromSpec: docxExports._buildDocxBlobFromSpec,
      _DAISY_OPF_XML,
    };
  });

  it('enforces hard SYNC_IMMEDIATE_REVOKE and unconditional UNSAFE_INLINE_PRINT_HANDLER rules in check_export_hygiene.cjs with 0 violations', () => {
    const gate = read('dev-tools/check_export_hygiene.cjs');
    expect(gate).toContain("rule: 'SYNC_IMMEDIATE_REVOKE'");
    expect(gate).toContain("|| src.includes('onclick=\"window.print()\"')");
    const out = execFileSync(process.execPath, [resolve(ROOT, 'dev-tools/check_export_hygiene.cjs')], { encoding: 'utf8' });
    expect(out).toContain('0 hygiene violations');

    // Verify all 19 former sync revokes in 05_pdf_audit_view_core.jsx and 12 STEM tools are gone
    const core = read('remediation_modules/view/05_pdf_audit_view_core.jsx');
    expect(core).not.toMatch(/document\.body\.removeChild\([^)]+\);\s*URL\.revokeObjectURL\(/);
    for (const rel of [
      'stem_lab/stem_tool_a11yauditor.js',
      'stem_lab/stem_tool_behaviorlab.js',
      'stem_lab/stem_tool_coding.js',
      'stem_lab/stem_tool_dinolab.js',
      'stem_lab/stem_tool_eligibility.js',
      'stem_lab/stem_tool_geometryworld.js',
      'stem_lab/stem_tool_lawnavigator.js',
      'stem_lab/stem_tool_migration.js',
      'stem_lab/stem_tool_parentinglab.js',
      'stem_lab/stem_tool_solarsystem.js',
      'stem_lab/stem_tool_timeschedule.js',
      'stem_lab/stem_tool_wave.js',
    ]) {
      expect(read(rel), rel).not.toMatch(/document\.body\.removeChild\([^)]+\);\s*\r?\n\s*(?:if\s*\([^)]+\)\s*)?URL\.revokeObjectURL\(/);
    }
  }, 120_000); // 2026-12-15: runs check_export_hygiene.cjs over the whole tree: ~10 s idle, 35-66 s on a busy machine.

  it('hardens strict CSP object-src none, UTF-8 charset on Blobs, and final CSV UTF-8 BOMs', () => {
    const eh = read('export_handlers_module.js');
    expect(eh).toContain("img-src data: https:; object-src \\'none\\';");
    expect(eh).toContain("base-uri \\'none\\'; form-action \\'none\\'");
    // 2026-12-07: the source carries connect-src 'none' too, as its built module already did (wave 83 pins it there).
    expect(read('export_source.jsx')).toContain("media-src data: blob:; object-src 'none'; connect-src 'none'; base-uri 'none'; form-action 'none';");
    expect(read('remediation_modules/view/05_pdf_audit_view_core.jsx')).toContain("style-src 'unsafe-inline'; object-src 'none'; base-uri 'none'; form-action 'none';");
    expect(read('view_lesson_teaching_script_source.jsx')).toMatch(/object-src\s+\\?'none\\?'/);

    expect(read('word_sounds_module.js')).toContain('file.text.charCodeAt(0) === 0xfeff ? file.text : "\\ufeff"');
    expect(read('stem_lab/stem_tool_probability.js')).toContain("'\\uFEFFoutcome,count\\n'");
    expect(read('stem_lab/stem_tool_solarsystem.js')).toContain("new Blob(['\\uFEFF' + csv], { type: 'text/csv;charset=utf-8' })");
    expect(read('allopack-library.js')).toContain("new Blob([bytes], { type: 'application/json;charset=utf-8' })");
    expect(read('classroom_import_app.js')).toContain("new Blob([result.json], { type: 'application/json;charset=utf-8' })");
    expect(read('lesson_board_transfer.js')).toContain("new Blob([text], { type: 'application/json;charset=utf-8' })");
    expect(read('packets-literacy-cbm.js')).toContain("new Blob([styledHtml], { type: 'text/html;charset=utf-8' })");
    expect(read('view_video_ref_player_module.js')).toContain('text/vtt;charset=utf-8');
    expect(read('video_studio/video_studio.html')).toContain("type: 'text/vtt;charset=utf-8'");
  });

  it('preserves <hr> thematic dividers and styled <blockquote> accent borders in DOCX and ODT (LTR & RTL)', async () => {
    const html = '<html lang="en"><body><h1>Section 1</h1><blockquote>Key insight quote</blockquote><hr><p>After break</p></body></html>';
    const spec = helpers._htmlToDocxSpec(html);
    expect(spec.blocks.some((b) => b.type === 'hr')).toBe(true);
    expect(spec.blocks.some((b) => b.type === 'paragraph' && b.quote === true)).toBe(true);

    // DOCX builder emits bordered hr paragraph and left-bordered quote paragraph
    const paragraphs = [];
    class Paragraph { constructor(opts) { this.opts = opts; paragraphs.push(opts); } }
    class TextRun { constructor(opts) { this.opts = opts; } }
    class Document { constructor(opts) { this.opts = opts; } }
    const fakeDocx = {
      Paragraph, TextRun, Document,
      BorderStyle: { SINGLE: 'single' },
      HeadingLevel: { HEADING_1: 'H1', HEADING_2: 'H2', HEADING_3: 'H3', HEADING_4: 'H4', HEADING_5: 'H5', HEADING_6: 'H6' },
      LevelFormat: { DECIMAL: 'decimal' },
      AlignmentType: { START: 'start', CENTER: 'center' },
      Packer: { toBlob: async () => new Blob(['docx']) },
    };
    await helpers._buildDocxBlobFromSpec(spec, fakeDocx, { academic: false });
    expect(paragraphs.some((p) => p && p.border && p.border.bottom && p.border.bottom.color === 'CBD5E1')).toBe(true);
    expect(paragraphs.some((p) => p && p.border && p.border.left && p.indent && p.indent.left === 720)).toBe(true);

    // ODT emits P_Hr and P_Quote in LTR, and P_Quote_RTL in RTL
    const odtLtr = helpers._htmlToOdtContentXml(html, []);
    expect(odtLtr).toContain('style:name="P_Hr"');
    expect(odtLtr).toContain('<text:p text:style-name="P_Hr"/>');
    expect(odtLtr).toContain('style:name="P_Quote"');
    expect(odtLtr).toContain('text:style-name="P_Quote"');

    const odtRtl = helpers._htmlToOdtContentXml('<html lang="ar" dir="rtl"><body><blockquote>اقتباس مهم</blockquote><hr></body></html>', []);
    expect(odtRtl).toContain('style:name="P_Quote_RTL"');
    expect(odtRtl).toContain('text:style-name="P_Quote_RTL"');
    expect(odtRtl).toContain('<text:p text:style-name="P_Hr"/>');
  });

  it('propagates BrandProfile publisher into DAISY 3 OPF and upgrades Document Builder EPUB 3 metadata & localized nav', () => {
    const brandedOpf = helpers._DAISY_OPF_XML('Biology Ch 1', 'en', 'urn:uuid:123', 'Oakridge Academy (via AlloFlow)');
    expect(brandedOpf).toContain('<dc:Publisher>Oakridge Academy (via AlloFlow)</dc:Publisher>');
    const defaultOpf = helpers._DAISY_OPF_XML('Biology Ch 1', 'en', 'urn:uuid:123');
    expect(defaultOpf).toContain('<dc:Publisher>AlloFlow</dc:Publisher>');

    const viewSrc = read('view_export_preview_module.js');
    expect(viewSrc).toContain('xml:lang="');
    expect(viewSrc).toContain('<dc:creator>');
    expect(viewSrc).toContain('<dc:publisher>');
    expect(viewSrc).toContain('Tabla de contenido');
    expect(viewSrc).toContain('role="doc-toc"');
    // epubcheck accepts only navigation on the landmarks nav (as the pipeline's ePub).
    expect(viewSrc).toContain('<nav epub:type="landmarks" role="navigation"');
    expect(viewSrc).not.toContain('role="doc-landmarks"');
    expect(viewSrc).toContain('audio_qr_ready');
    expect(viewSrc).toContain('audio_qr_https_hint');
  });

  it('keeps refreshed clean CDN pins and Phase 7 deliverables fresh in AlloFlowANTI.txt', () => {
    const cleanRefreshed = [
      'mtss_triage_module.js',
      'student_interaction_module.js',
      'view_full_pack_run_module.js',
      'view_socratic_chat_module.js',
      'shared_activity_module.js',
      'standards_snapshots/ma-science-grade-5.js',
      'standards_snapshots/ccss-math.js',
      'standards_snapshots/ccss-ela.js',
      'word_timing_module.js',
      'view_image_module.js',
      'escape_room_module.js',
      'concept_quest_solo_module.js',
      'lesson_board_module.js',
      'export_module.js',
      'export_handlers_module.js',
      'view_pdf_audit_module.js',
      'view_export_preview_module.js',
      'view_lesson_teaching_script_module.js',
      'view_video_ref_player_module.js',
      'word_sounds_module.js',
    ].join(',');
    const out = execFileSync(
      process.execPath,
      [resolve(ROOT, 'dev-tools/check_cdn_pins.cjs'), `--files=${cleanRefreshed}`],
      { encoding: 'utf8' }
    );
    expect(out).toContain('PASS');
    expect(out).toContain('0 stale');
  });
});
