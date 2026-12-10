import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { presentCopies } from './helpers/build_mirrors.js';

const ROOT = path.resolve(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const FULL_CSV_RE = '/^(?:[\\t\\r\\n\\v\\f\\u00A0\\uFEFF ]*[=+\\-@|]|[\\t\\r\\n])/';

describe('Wave 16 — Deferred Track 1 Files & Track 2 Companion Apps / Music Studio Export Parity', () => {
  it('hardens Coaster Lab CSV formula neutralization, UTF-8 BOM, attached downloads, and strict CSP teacher report', () => {
    const src = read('stem_lab/stem_tool_coasterlab.js');
    expect(src).toContain(FULL_CSV_RE);
    expect(src).toContain("new Blob(['\\uFEFF' + buildGuidedHistoryCsv()], { type: 'text/csv;charset=utf-8' })");
    expect(src).toContain("new Blob(['\\uFEFF' + buildCsv(tele)], { type: 'text/csv;charset=utf-8' })");
    expect(src).toContain("object-src \\'none\\';");
    expect(src).toContain('<meta name="referrer" content="no-referrer">');
    expect(src).toContain('color-scheme:light');
    expect(src).toContain('document.body.appendChild(link);');
    expect(src).not.toMatch(/setTimeout\(\(\)\s*=>\s*URL\.revokeObjectURL\(url\),\s*1000\)/);
  });

  it('hardens ThrowLab trading card & activity sheet prints with strict CSP, openSafePopup/download fallback, and full CSV guard', () => {
    const src = read('stem_lab/stem_tool_throwlab.js');
    expect(src).toContain(FULL_CSV_RE);
    expect(src).toContain("var csv = '\\uFEFF' + rows.map");
    expect(src).toContain("openSafePopup(cardHtml, 'throwlab-trading-card.html'");
    expect(src).toContain("openSafePopup(sheetHtml, 'throwlab-activity-sheet.html'");
    expect((src.match(/object-src \\'none\\';/g) || []).length).toBeGreaterThanOrEqual(2);
    expect((src.match(/<meta name="referrer" content="no-referrer">/g) || []).length).toBeGreaterThanOrEqual(2);
    expect(src).toContain('color-scheme:light');
    expect(src).toContain('window.URL.revokeObjectURL(objectUrl); } catch (e) {} }, 1500)');
  });

  it('hardens Weld Lab inspection print report with strict CSP, CSP-safe print handler, and Blob download fallback', () => {
    const src = read('stem_lab/stem_tool_weldlab.js');
    expect(src).not.toContain('onclick="window.print()"');
    expect(src).toContain('id="wl-print-now"');
    expect(src).toContain("object-src \\'none\\';");
    expect(src).toContain('<meta name="viewport" content="width=device-width,initial-scale=1">');
    expect(src).toContain('color-scheme:light');
    expect(src).toContain("dlLink.download = 'weldlab-inspection-report.html'");
  });

  it('hardens Plate Tectonics investigation report CSP, referrer, RTL support, and blocked-popup download fallback', () => {
    const src = read('stem_lab/stem_tool_platetectonics.js');
    expect(src).toContain("object-src \\'none\\';");
    expect(src).toContain('<meta name="referrer" content="no-referrer">');
    expect(src).toContain('dir="rtl"');
    expect(src).toContain("dlLink.download = 'plate-tectonics-investigation.html'");
    expect(src).toContain("typeof popup.document.open === 'function'");
  });

  it('hardens Rocks, SEL Decisions, SEL Social Lab, Test Prep Hub, and Sensitive Workspace downloads & clipboard fallbacks', () => {
    const rocks = read('stem_lab/stem_tool_rocks.js');
    expect(rocks).not.toMatch(/URL\.revokeObjectURL\(url\);\s*\},\s*1000\)/);
    expect((rocks.match(/URL\.revokeObjectURL\(url\);.*1500\)/g) || []).length).toBeGreaterThanOrEqual(5);

    const dec = read('sel_hub/sel_tool_decisions.js');
    expect(dec).toContain('URL.revokeObjectURL(url); } catch (_) {} }, 1500)');
    expect(dec).toContain('finally { if (link.parentNode) link.parentNode.removeChild(link); }');

    const sl = read('sel_hub/sel_tool_sociallab.js');
    expect((sl.match(/type:\s*'text\/plain;charset=utf-8'/g) || []).length).toBeGreaterThanOrEqual(2);
    expect((sl.match(/URL\.revokeObjectURL\(url\);.*1500\)/g) || []).length).toBeGreaterThanOrEqual(2);
    expect((sl.match(/safeScenId/g) || []).length).toBeGreaterThanOrEqual(4);

    for (const tpFile of ['test_prep_hub_source.jsx', 'test_prep_hub_module.js']) {
      const tp = read(tpFile);
      expect(tp).toContain('_testPrepExecCopyFallback');
      expect(tp).toContain('execCommand');
      expect(tp).toMatch(/application\/json;charset=utf-8/);
      expect(tp).not.toMatch(/URL\.revokeObjectURL\(url\);\s*\}\s*catch\s*\(_\)\s*\{\}\s*\},\s*1000\)/);
    }

    const sw = read('sensitive_workspace_module.js');
    expect(sw).toContain('application/json;charset=utf-8');
    expect(sw).toContain('CONFIDENTIAL-alloflow-protected-records-');
    expect(sw).toContain('root.document.body.appendChild(a)');
  });

  it('hardens Music Studio (Open Groove) downloads and adds CSP-safe printable sheet music HTML export', () => {
    const og = read('music_studio/open_groove_module.js');
    expect(og).not.toMatch(/revokeObjectURL\(url\);\s*\}\s*catch\s*\(_\)\s*\{\}\s*\},\s*500\)/);
    expect((og.match(/revokeObjectURL\(url\);.*1500\)/g) || []).length).toBeGreaterThanOrEqual(2);
    expect(og).toContain("mime += ';charset=utf-8'");
    expect(og).toContain('function buildPrintableSheetMusicHtml()');
    expect(og).toContain('function printSheetMusic()');
    expect(og).toContain("object-src \\'none\\';");
    expect(og).toContain('<meta name="referrer" content="no-referrer">');
    expect(og).toContain("safeProjectFilename('-sheet-music.html')");
    expect(og).toContain('Print Sheet Music');
  });

  it('hardens Data Lab CSV formula neutralization, execCommand clipboard fallback, and Immersive Geometry JSON download', () => {
    const dl = read('data_lab/data_lab.html');
    expect(dl).toContain(FULL_CSV_RE);
    expect(dl).toContain("document.execCommand('copy')");
    expect(dl).toContain('@media print');

    const ig = read('immersive_geometry/immersive_geometry.html');
    expect(ig).toContain('application/json;charset=utf-8');
    expect(ig).toContain('document.body.appendChild(a)');
    expect(ig).toContain('@media print');
  });

  it('ensures all 16 standalone companion HTML apps (and outing.css) ship light-mode @media print styles and 4-way mirror parity', () => {
    const deliverables = [
      'immersive_geometry/immersive_geometry.html',
      'data_lab/data_lab.html',
      'data_lab/tutor_plugin.html',
      'access_lens/access_lens.html',
      'circuit_shelf/circuit_shelf.html',
      'molecule_shelf/molecule_shelf.html',
      'sim_shelf/sim_shelf.html',
      'zoom_gallery/zoom_gallery.html',
      'verapdf/verapdf_validator.html',
      'life_skills_capstone/life_skills_capstone.html',
      'life_skills_kitchen/life_skills_kitchen.html',
      'life_skills_laundry/life_skills_laundry.html',
      'life_skills_outing/outing.css',
      'life_skills_repair/life_skills_repair.html',
      'life_skills_safety/life_skills_safety.html',
      'life_skills_transit/life_skills_transit.html',
      'music_studio/open_groove_module.js',
    ];
    for (const rel of deliverables) {
      const rootSrc = read(rel);
      if (rel.endsWith('.html') || rel.endsWith('.css')) {
        expect(rootSrc, `${rel} missing @media print`).toContain('@media print');
        expect(rootSrc, `${rel} missing color-scheme: light`).toContain('color-scheme: light');
      }
      for (const prefix of presentCopies(['desktop/web-app/public/', 'desktop/web-app/build/', 'desktop/app-build/'])) {
        const mirrorPath = path.join(ROOT, prefix + rel);
        expect(fs.existsSync(mirrorPath), `missing mirror ${prefix + rel}`).toBe(true);
        expect(fs.readFileSync(mirrorPath, 'utf8'), `mirror drift on ${prefix + rel}`).toBe(rootSrc);
      }
    }
  });
});
