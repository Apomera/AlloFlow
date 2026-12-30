/**
 * Export Parity Wave 19 — Phase 6 Tracks A, B & C Regression Suite
 *
 * Covers:
 * - Track A: CSP-safe opener-bound print controls (zero inline onclick/unsafe-inline
 *   on popup-opened STEM worksheets) + promoted hard CI gate in check_export_hygiene.cjs
 * - Track B: Document Builder UI wiring for Track 4 (BrandProfile Office forwarding,
 *   1-page Lesson Map cover checkbox, Read-Aloud QR bridge URL input + offline QR SVG)
 * - Track C: Batch Dashboard popup-blocked HTML download fallback, clipboard execCommand
 *   fallbacks, Behavior Lens async Blob revokes, UTF-8 BOM + charset on CSV/JSON exports,
 *   and dynamic lang/dir propagation across Catalog, Communications Studio, and STEM tools.
 */
import { describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = process.cwd();
const read = (rel) => readFileSync(resolve(ROOT, rel), 'utf8');

describe('Wave 19 — Phase 6 Tracks A, B & C (CSP Print Controls, Builder UI Wiring & Export Reliability)', () => {
  it('Track A: StemLab.bindSafePrintControls binds print, close, and print-without-key controls safely', () => {
    const stemSrc = read('stem_lab/stem_lab_module.js');
    expect(stemSrc).toContain('bindSafePrintControls: function (w)');
    expect(stemSrc).toContain('[data-allo-print="1"]');
    expect(stemSrc).toContain('[data-allo-close="1"]');
    expect(stemSrc).toContain('[data-allo-print-no-key="1"]');
    expect(stemSrc).toContain("w.document.body.classList.add('hide-key')");
    expect(stemSrc).toContain("w.document.body.classList.remove('hide-key')");

    // Execute bindSafePrintControls against a fake popup window in jsdom
    const fnStart = stemSrc.indexOf('bindSafePrintControls: function (w)');
    const fnEnd = stemSrc.indexOf('openSafePopup:', fnStart);
    expect(fnStart).toBeGreaterThan(-1);
    expect(fnEnd).toBeGreaterThan(fnStart);
    const bodySnippet = stemSrc.slice(fnStart + 'bindSafePrintControls: '.length, fnEnd).trim().replace(/,\s*$/, '');
    const bindSafePrintControls = new Function('return (' + bodySnippet + ');')();

    const doc = document.implementation.createHTMLDocument('Worksheet');
    doc.body.innerHTML =
      '<button type="button" data-allo-print="1">Print</button>'
      + '<button type="button" data-allo-print-no-key="1">Print Student</button>'
      + '<button type="button" data-allo-close="1">Close</button>';
    const printCalls = [];
    const fakeWin = {
      document: doc,
      focus: vi.fn(),
      print: vi.fn(() => { printCalls.push(doc.body.classList.contains('hide-key')); }),
      close: vi.fn(),
    };
    bindSafePrintControls(fakeWin);

    doc.querySelector('[data-allo-print="1"]').click();
    expect(fakeWin.print).toHaveBeenCalledTimes(1);
    expect(printCalls[0]).toBe(false);

    doc.querySelector('[data-allo-print-no-key="1"]').click();
    expect(fakeWin.print).toHaveBeenCalledTimes(2);
    expect(printCalls[1]).toBe(true);
    expect(doc.body.classList.contains('hide-key')).toBe(false);

    doc.querySelector('[data-allo-close="1"]').click();
    expect(fakeWin.close).toHaveBeenCalledTimes(1);
  });

  it('Track A: all 9 popup-opened STEM print tools eliminate inline onclick print handlers and pass the hard hygiene gate', () => {
    const popupTools = [
      'stem_lab/stem_tool_birdlab.js',
      'stem_lab/stem_tool_companionplanting.js',
      'stem_lab/stem_tool_dinolab.js',
      'stem_lab/stem_tool_geometryworld.js',
      'stem_lab/stem_tool_geosandbox.js',
      'stem_lab/stem_tool_gisstudio.js',
      'stem_lab/stem_tool_heatlab.js',
      'stem_lab/stem_tool_openbim.js',
      'stem_lab/stem_tool_skatelab.js',
    ];
    for (const rel of popupTools) {
      const src = read(rel);
      expect(src, rel + ' should not use inline onclick="window.print()"').not.toMatch(/onclick\s*=\s*["'][^"']*window\.print\s*\(/i);
      expect(src, rel + ' should bind opener-controlled print button').toContain('data-allo-print="1"');
    }

    const hygieneGate = read('dev-tools/check_export_hygiene.cjs');
    expect(hygieneGate).toContain("rule: 'UNSAFE_INLINE_PRINT_HANDLER'");
    const out = execFileSync(process.execPath, [resolve(ROOT, 'dev-tools/check_export_hygiene.cjs')], { encoding: 'utf8' });
    expect(out).toContain('0 hygiene violations');
  }, 120_000); // 2026-12-15: runs check_export_hygiene.cjs over the whole tree: ~10 s idle, 35-66 s on a busy machine.

  it('Track B: Document Builder forwards BrandProfile into Office exports and exposes Lesson Map Cover + Audio QR Bridge controls', () => {
    for (const rel of ['view_export_preview_source.jsx', 'view_export_preview_module.js']) {
      const src = read(rel);
      expect(src, rel).toContain('selectedOfficeBrand');
      expect(src, rel).toContain('brand: selectedOfficeBrand');
      expect(src, rel).toContain('includeLessonMapCover');
      expect(src, rel).toContain('alloflow-export-audio-bridge-url');
      expect(src, rel).toContain('audioBridgeQrSvg');
    }
  });

  it('Track C: Batch Dashboard downloads HTML when popups are blocked, and clipboard/CSV/JSON/lang reliability upgrades hold', () => {
    const auditCore = read('remediation_modules/view/05_pdf_audit_view_core.jsx');
    expect(auditCore).toContain('batch-remediation-dashboard.html');
    expect(auditCore).toContain('[data-pdf-audit-print-btn]{display:none !important}');
    // Ensure _dashHtml is built BEFORE window.open('', '_blank')
    const htmlPos = auditCore.indexOf('const _dashHtml = `<!DOCTYPE html>');
    const openPos = auditCore.indexOf("win = window.open('', '_blank')", htmlPos);
    expect(htmlPos).toBeGreaterThan(-1);
    expect(openPos).toBeGreaterThan(htmlPos);

    // Clipboard execCommand('copy') fallbacks
    expect(read('allopack-library.js')).toContain("document.execCommand('copy')");
    expect(read('lms_bookmarklet.js')).toContain("document.execCommand('copy')");

    // Behavior Lens async Blob revokes + charset on snapshot/consent JSON exports
    const bl = read('behavior_lens_module.js');
    expect(bl).not.toMatch(/if \(a\.click\(\) === false\) return;\s*URL\.revokeObjectURL\(url\);/);
    expect(bl).toContain("alloflow_consent_template_${dateSuffix}.json");

    // UTF-8 BOM + charset on AlloSheet, School Rewards, and STEM CSV exporters
    const alloSheet = read('allo_sheet/allo_sheet.js');
    expect(alloSheet).toMatch(/\\uFEFF/);
    expect(alloSheet).toContain("type: 'text/csv;charset=utf-8'");
    expect(read('school-rewards-practice.html')).toContain("var content='\\uFEFF'+rows.map");
    expect(read('school-rewards-practice.html')).toContain("var csv='\\uFEFFfirstName,lastInitial");
    expect(read('apps_script/school_rewards/Portal.html')).toContain("var csv='\\uFEFFfirstName,lastInitial");
    for (const stemCsv of [
      'stem_lab/stem_tool_aquarium.js',
      'stem_lab/stem_tool_archstudio.js',
      'stem_lab/stem_tool_birdlab.js',
      'stem_lab/stem_tool_circuit.js',
      'stem_lab/stem_tool_coralreef.js',
      'stem_lab/stem_tool_cyberdefense.js',
      'stem_lab/stem_tool_datastudio.js',
      'stem_lab/stem_tool_ecosystem.js',
      'stem_lab/stem_tool_galaxy.js',
      'stem_lab/stem_tool_geometryworld.js',
      'stem_lab/stem_tool_microbiology.js',
      'stem_lab/stem_tool_optics.js',
      'stem_lab/stem_tool_physics.js',
      'stem_lab/stem_tool_renewables.js',
      'stem_lab/stem_tool_typingpractice.js',
      'stem_lab/stem_tool_wave.js',
    ]) {
      expect(read(stemCsv), stemCsv).toMatch(/\\uFEFF/);
    }

    // Dynamic lang + dir support on formerly hardcoded HTML shells
    expect(read('catalog_module.js')).toContain('function _pdDocLangAttrs()');
    expect(read('communications_studio_module.js')).toContain('safeLang');
    expect(read('stem_lab/stem_tool_applab.js')).toContain('_alRtl');
    expect(read('stem_lab/stem_tool_geometryworld_builder.js')).toContain('function _gwDocLangAttrs()');
    expect(read('stem_lab/stem_tool_lumen.js')).toContain('_lRtl');
    expect(read('stem_lab/stem_tool_sourcebook.js')).toContain('_sbRtl');
  });
});
