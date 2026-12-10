import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { createHash } from 'node:crypto';
import { presentCopies } from './helpers/build_mirrors.js';

const ROOT = process.cwd();
const readRepo = (rel) => readFileSync(resolve(ROOT, rel), 'utf8');
const sha256 = (s) => createHash('sha256').update(s).digest('hex');

const PHASE11_BLOB_FILES = [
  'stem_lab/stem_tool_evolab.js',
  'symbol_studio_module.js',
  'stem_lab/stem_tool_geometryworld_builder.js',
  'stem_lab/stem_tool_circuit.js',
  'stem_lab/stem_tool_roadready.js',
  'studio_module.js',
  'stem_lab/stem_tool_printlab.js',
  'stem_lab/stem_tool_renewables.js',
  'stem_lab/stem_tool_birdlab.js',
  'stem_lab/stem_tool_flightsim.js',
  'stem_lab/stem_tool_geosandbox.js',
  'stem_lab/stem_tool_sourcebook.js',
  'student_analytics_module.js',
  'school-rewards-practice.html',
  'stem_lab/kitchen_studio/recipe_lab.js',
  'stem_lab/kitchen_studio/recipe_lab_compare_ui.js',
  'stem_lab/perception_gallery.js',
  'stem_lab/renewables_tycoon_view.js',
  'stem_lab/stem_tool_archstudio.js',
  'stem_lab/stem_tool_companionplanting.js',
  'stem_lab/stem_tool_cyberdefense.js',
  'stem_lab/stem_tool_datastudio.js',
  'stem_lab/stem_tool_fieldjourneys.js',
  'stem_lab/stem_tool_galaxy.js',
  'stem_lab/stem_tool_gamestudio.js',
  'stem_lab/stem_tool_optics.js',
  'studio_response_module.js',
  'video_studio/video_studio.html',
  'view_misc_modals_source.jsx',
  'school_rewards_source.jsx',
  'udl_walkthrough_source.jsx',
  'view_renderers_source.jsx',
  'view_submission_inbox_source.jsx',
];

const PHASE11_DELIVERABLES = [
  'view_pdf_audit_module.js',
  'view_misc_modals_module.js',
  'school_rewards_module.js',
  'udl_walkthrough_module.js',
  'view_renderers_module.js',
  'view_submission_inbox_module.js',
  'symbol_studio_module.js',
  'studio_module.js',
  'student_analytics_module.js',
  'studio_response_module.js',
  'school-rewards-practice.html',
  'video_studio/video_studio.html',
  'stem_lab/stem_tool_evolab.js',
  'stem_lab/stem_tool_moonmission.js',
  'stem_lab/stem_tool_geometryworld_builder.js',
  'stem_lab/stem_tool_circuit.js',
  'stem_lab/stem_tool_roadready.js',
  'stem_lab/stem_tool_printlab.js',
  'stem_lab/stem_tool_renewables.js',
  'stem_lab/stem_tool_birdlab.js',
  'stem_lab/stem_tool_flightsim.js',
  'stem_lab/stem_tool_geosandbox.js',
  'stem_lab/stem_tool_sourcebook.js',
  'stem_lab/kitchen_studio/recipe_lab.js',
  'stem_lab/kitchen_studio/recipe_lab_compare_ui.js',
  'stem_lab/perception_gallery.js',
  'stem_lab/renewables_tycoon_view.js',
  'stem_lab/stem_tool_archstudio.js',
  'stem_lab/stem_tool_companionplanting.js',
  'stem_lab/stem_tool_cyberdefense.js',
  'stem_lab/stem_tool_datastudio.js',
  'stem_lab/stem_tool_fieldjourneys.js',
  'stem_lab/stem_tool_galaxy.js',
  'stem_lab/stem_tool_gamestudio.js',
  'stem_lab/stem_tool_optics.js',
];

function assertWellFormedXml(xmlStr, label) {
  const doc = new DOMParser().parseFromString(xmlStr, 'application/xml');
  const err = doc.querySelector('parsererror');
  expect(err ? err.textContent : null, `${label} XML parse error`).toBeNull();
  return doc;
}

describe('Wave 25 — Phase 11: Read-Along EPUB 3 Localized Nav & Landmarks, Braille <hr> Dividers, Final 71 UTF-8 Blobs & Final STEM CSV BOMs', () => {
  it('Read-Along EPUB 3 _buildMoNavXhtml emits well-formed 14-language localized TOC and doc-landmarks (LTR & RTL) and is wired in PDF Audit', () => {
    const src = readRepo('view_pdf_audit_source.jsx');
    const start = src.indexOf('const _EPUB_NAV_LABELS_MAP = {');
    const end = src.indexOf('\n// OPF for the media-overlay ePub:', start);
    expect(start).toBeGreaterThan(-1);
    expect(end).toBeGreaterThan(start);

    const _expXmlEsc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
    const { _buildMoNavXhtml } = new Function(
      '_expXmlEsc',
      src.slice(start, end) + '\nreturn { _buildMoNavXhtml };'
    )(_expXmlEsc);

    const esNav = _buildMoNavXhtml('Capítulo 1', 'es-MX', false);
    expect(esNav).toContain('lang="es-MX" xml:lang="es-MX"');
    expect(esNav).toContain('role="doc-toc"');
    expect(esNav).toContain('epub:type="landmarks"');
    expect(esNav).toContain('role="navigation"');
    expect(esNav).toContain('>Índice<');
    expect(esNav).toContain('>Puntos de referencia<');
    expect(esNav).toContain('>Inicio del contenido<');
    assertWellFormedXml(esNav, 'Read-Along Spanish nav.xhtml');

    const arNav = _buildMoNavXhtml('الدرس الأول', 'ar', true);
    expect(arNav).toContain('dir="rtl"');
    expect(arNav).toContain('>جدول المحتويات<');
    expect(arNav).toContain('>معالم المستند<');
    assertWellFormedXml(arNav, 'Read-Along Arabic RTL nav.xhtml');

    expect(readRepo('remediation_modules/view/05_pdf_audit_view_core.jsx')).toMatch(/_buildMoNavXhtml\(title, epubLang, rtl(?:, headings)?\)/);
    expect(readRepo('view_pdf_audit_module.js')).toContain('_buildMoNavXhtml');
  });

  it('Braille BRF _altFmtHtmlToPlainText and _buildBrailleBrf preserve <hr> thematic breaks cleanly', () => {
    const src = readRepo('view_pdf_audit_source.jsx');
    const start = src.indexOf('function _alloPrepAltFmtPlainDom(d, opts) {');
    const end = src.indexOf('\n// _buildDocxBlobFromSpec:', start);
    expect(start).toBeGreaterThan(-1);
    expect(end).toBeGreaterThan(start);

    const { _altFmtHtmlToPlainText, _buildBrailleBrf } = new Function(
      '_ALLO_INTERACTIVE_CHROME_SEL',
      '_alloTeacherOnlySel',
      '_alloSpeechMathSvg',
      '_alloDedupeVennActivityDom',
      '_alloReplaceFormControlsForText',
      src.slice(start, end) + '\nreturn { _altFmtHtmlToPlainText, _buildBrailleBrf };'
    )('.no-such', () => '.teacher-only', () => {}, () => {}, () => {});

    const html = '<h1>Part One</h1><p>First section.</p><hr><p>Second section.</p>';
    const plain = _altFmtHtmlToPlainText(html);
    expect(plain).toContain('First section.');
    expect(plain).toContain('---');
    expect(plain).toContain('Second section.');

    const res = _buildBrailleBrf(html);
    expect(res.dropped).toBe(0);
    expect(res.brf).toContain('---');
  });

  it('eliminates all 71 bare UTF-8 Blobs across all 33 Phase 11 files and guards CSV UTF-8 BOM on EvoLab and MoonMission', () => {
    const bareRe = /new\s+Blob\s*\([^\n;]{0,200}?\{\s*type\s*:\s*['"](?:text\/(?:plain|html|csv|markdown|vtt|xml|tab-separated-values)|application\/json)['"]/;
    for (const rel of PHASE11_BLOB_FILES) {
      const lines = readRepo(rel).split('\n');
      const offenders = [];
      lines.forEach((l, i) => {
        if (bareRe.test(l) && !/ClipboardItem/.test(lines.slice(Math.max(0, i - 2), i + 2).join(' '))) {
          offenders.push(`${rel}:${i + 1}`);
        }
      });
      expect(offenders, `${rel} bare UTF-8 Blobs`).toEqual([]);
    }

    expect(readRepo('stem_lab/stem_tool_evolab.js')).toContain("0xFEFF ? _evoCsv : '\\uFEFF' + _evoCsv");
    expect(readRepo('stem_lab/stem_tool_moonmission.js')).toContain("0xFEFF ? _mmCsv : '\\uFEFF' + _mmCsv");
  });

  it('maintains 4-way SHA-256 mirror parity across all 35 Phase 11 browser deliverables', () => {
    const mirrors = presentCopies(['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build']);
    for (const rel of PHASE11_DELIVERABLES) {
      const rootHash = sha256(readRepo(rel));
      for (const m of mirrors) {
        const dest = resolve(ROOT, m, rel);
        expect(existsSync(dest), `missing mirror ${m}/${rel}`).toBe(true);
        expect(sha256(readRepo(join(m, rel))), `${m}/${rel}`).toBe(rootHash);
      }
    }
  });
});
