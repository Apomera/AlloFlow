// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

const ROOT = process.cwd();
const read = (rel) => readFileSync(resolve(ROOT, rel), 'utf8');

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Export Parity Wave 15 — Popups, Model UN Privacy, Companion Apps, Studios & View Exporters', () => {
  it('Wave 15A: fixes noopener popups, Canvas confirm deadlock, QR SVG XSS, and sync revokes', () => {
    const miscSrc = read('view_misc_modals_module.js');
    expect(miscSrc).toContain('window.open("", "_blank", "width=80,height=60")');
    expect(miscSrc).not.toContain('noopener,noreferrer,width=80,height=60');
    expect(miscSrc).toContain('setCopyStatus(');

    const hhSrc = read('host_handlers_module.js');
    expect(hhSrc).toMatch(/window\.open\(parsedUrl\.toString\(\),\s*['"]_blank['"]\)/);
    expect(hhSrc).not.toMatch(/window\.open\(parsedUrl\.toString\(\),\s*['"]_blank['"],\s*['"]noopener,noreferrer['"]\)/);
    expect(hhSrc).toContain('__d.setConfirmDialog({');
    expect(hhSrc).toContain('CONFIDENTIAL-AlloFlow-Recovery-Key.txt');
    expect(hhSrc).toContain('alloflow-qr-sheet.html');
    expect(hhSrc).toContain('word-search-puzzle.html');

    // Runtime check: printQrSheet strips <script>, <foreignObject>, inline event handlers, and falls back to HTML download on blocked popup
    window.React = window.React || { createElement: () => null };
    loadAlloModule('host_handlers_module.js');
    let written = '';
    vi.spyOn(window, 'open').mockReturnValue({
      document: { open: vi.fn(), write: (s) => { written += s; }, close: vi.fn() },
      focus: vi.fn(),
      print: vi.fn(),
    });
    const toasts = [];
    const handlers = window.AlloModules.createHostHandlers({
      addToast: (msg, tone) => toasts.push({ msg, tone }),
      t: (k) => k,
      gameData: { grid: [['A', 'B'], ['C', 'D']], words: ['AB'], solutions: ['0-0'] },
    });
    handlers.printQrSheet(
      '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script><foreignObject>bad</foreignObject><rect width="10" height="10" onload="alert(2)"/></svg>',
      'Class QR',
      'Unit 1',
      'Homework',
      'ABC-123'
    );
    expect(written).not.toContain('<script');
    expect(written).not.toContain('<foreignObject');
    expect(written).not.toContain('onload=');
    expect(written).toContain("object-src 'none'");
    expect(written).toContain('<main>');
    expect(written).toContain(':root{color-scheme:light');

    // Blocked popup fallback downloads printable HTML for both printQrSheet and handlePrintGame
    vi.spyOn(window, 'open').mockReturnValue(null);
    const downloads = [];
    const origCreateUrl = URL.createObjectURL;
    const origRevokeUrl = URL.revokeObjectURL;
    URL.createObjectURL = vi.fn((blob) => { downloads.push(blob); return 'blob:w15-test'; });
    URL.revokeObjectURL = vi.fn();
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    try {
      handlers.printQrSheet('<svg><rect width="10" height="10"/></svg>', 'Class QR', 'Unit 1', 'Homework');
      handlers.handlePrintGame(false);
      expect(downloads.length).toBe(2);
      expect(clickSpy).toHaveBeenCalledTimes(2);
    } finally {
      URL.createObjectURL = origCreateUrl;
      URL.revokeObjectURL = origRevokeUrl;
    }
  });

  it('Wave 15B: fixes Model UN personal transcript FERPA leak, BOM/CRLF CSV, and game debrief exports', () => {
    const munSrc = read('arcade_mode_modelun.js');
    expect(munSrc).toContain("isPersonal && uid !== myUid\n              ? 'Classmate delegate'");
    expect(munSrc).toContain('<thead><tr><th scope="col">Country</th>');
    expect(munSrc).toContain('</tbody></table>');
    expect(munSrc).toContain("object-src \\'none\\'");
    expect(munSrc).toContain("var csv = '\\uFEFF' + lines.join('\\r\\n');");
    expect(munSrc).toContain("CONFIDENTIAL-model-un-grades-");
    expect(munSrc).toContain('model-un-position-paper-');
    expect(munSrc).toContain('CONFIDENTIAL-model-un-class-transcript-');

    const apicSrc = read('arcade_mode_concept_pictionary.js');
    expect(apicSrc).toContain('object-src &#39;none&#39;');
    expect(apicSrc).toContain('},1500)');

    const picSrc = read('concept_pictionary_module.js');
    expect(picSrc).toContain('<th scope="col">Participant</th>');
    expect(picSrc).toContain('text-align:start');
    expect(picSrc).toContain('CONFIDENTIAL-');

    const cqSrc = read('concept_quest_teacher_module.js');
    expect(cqSrc).toContain('<th scope="col">Concept</th>');
    expect(cqSrc).toContain('<th scope="col">Learner</th>');
    expect(cqSrc).toContain('CONFIDENTIAL-concept-quest-debrief.html');
    expect(cqSrc).toContain('CONFIDENTIAL-concept-quest-evidence.csv');

    const cerSrc = read('connected_escape_room_module.js');
    expect(cerSrc).toContain('border-inline-start:4px solid #14b8a6');
    expect(cerSrc).not.toContain(', 60000)');
  });

  it('Wave 15C: hardens all 5 companion HTML mini-apps and 3 studios', () => {
    const itCoach = read('it_coach/it_coach.html');
    expect(itCoach).toContain('function isSafeSnapshotDataUrl(');
    expect(itCoach).toContain('function dataUrlToBlob(');
    expect(itCoach).toContain("img-src data: blob:; base-uri \\'none\\'; form-action \\'none\\'; object-src \\'none\\';");
    expect(itCoach).toContain('<meta name="referrer" content="no-referrer">');
    expect(itCoach).toContain("document.execCommand('copy')");
    expect(itCoach).toContain('@media print');

    const wb = read('whiteboard/whiteboard.html');
    const vttMatch = wb.match(/function vttTime\(s\)\s*\{[\s\S]*?\n  \}/);
    expect(vttMatch).toBeTruthy();
    const vttTime = new Function(vttMatch[0] + '\nreturn vttTime;')();
    expect(vttTime(0)).toBe('00:00:00.000');
    expect(vttTime(59.9999)).toBe('00:01:00.000');
    expect(vttTime(3599.9996)).toBe('01:00:00.000');
    expect(vttTime(61.5)).toBe('00:01:01.500');
    expect(wb).toContain('text/vtt;charset=utf-8');
    expect(wb).toContain("getElementById('nameInput')");
    expect(wb).toContain('@media print');

    const tl = read('timeline_studio/timeline_studio.html');
    expect(tl).toContain('id="exportHtmlBtn"');
    expect(tl).toContain('id="exportJsonBtn"');
    expect(tl).toContain("object-src \\'none\\'");
    expect(tl).toContain('@media print');

    const af = read('alphafold_explorer/alphafold_explorer.html');
    expect(af).toContain('id="downloadAnnotationSvgBtn"');
    expect(af).toContain('function downloadAnnotationSvg()');
    expect(af).toContain('function copyTextWithFallback(');
    expect(af).not.toContain('URL.revokeObjectURL(url); a.remove(); }, 0)');
    expect(af).toContain('@media print');

    const ti = read('text_inquiry/text_inquiry.html');
    expect(ti).toContain('application/json;charset=utf-8');
    expect(ti).toContain('application/vnd.citationstyles.csl+json;charset=utf-8');
    expect(ti).toContain("document.execCommand('copy')");
    expect(ti).toContain('@media print');

    const ac = read('anchor_charts_module.js');
    expect(ac).toContain('canvas.toBlob');
    expect(ac).toContain('data-reading-theme');

    const an = read('annotation_suite_module.js');
    expect(an).toContain('application/json;charset=utf-8');
    expect(an).toContain('-annotations.json');
    expect(an).toContain('aria-hidden');

    const cs = read('cinematic_studio_module.js');
    expect(cs).toContain('return true;');
    expect(cs).toContain('return false;');
    expect(cs).toContain('application/json;charset=utf-8');
  });

  it('Wave 15D: enforces viewport, object-src none, BCP-47 lang/dir, clipboard chains, and 1500ms revokes across all 14 views', () => {
    const ep = read('view_export_preview_module.js');
    expect(ep).toContain('text/plain;charset=utf-8');
    expect(ep).toContain('text/markdown;charset=utf-8');
    expect(ep).toContain('runBuilderPreflight("txt", false)');
    expect(ep).toContain('beginAlternativeExport("txt")');

    const hp = read('view_history_panel_module.js');
    expect(hp).toContain('aria-hidden');
    expect(hp).toContain('1500');

    for (const mod of [
      'view_persona_chat_module.js',
      'view_sentence_frames_module.js',
      'view_faq_module.js',
    ]) {
      const src = read(mod);
      expect(src, `${mod} missing execCommand fallback`).toContain('execCommand');
      expect(src, `${mod} missing object-src none`).toMatch(/object-src \\?'none\\?'/);
      expect(src, `${mod} missing viewport meta`).toContain('name="viewport"');
    }

    for (const mod of [
      'view_dbq_module.js',
      'view_analysis_module.js',
      'view_brainstorm_module.js',
      'view_concept_sort_module.js',
      'view_math_module.js',
      'view_outline_module.js',
      'view_sentence_frames_module.js',
      'view_timeline_module.js',
      'view_directions_result_module.js',
      'view_faq_module.js',
      'view_simplified_module.js',
    ]) {
      const src = read(mod);
      expect(src, `${mod} missing viewport meta`).toContain('name="viewport"');
      expect(src, `${mod} missing object-src none`).toMatch(/object-src \\?'none\\?'/);
      expect(src, `${mod} still has hardcoded lang="en" without dir`).not.toContain('<!DOCTYPE html><html lang="en">');
      expect(src, `${mod} missing 1500ms revoke`).toContain('1500');
    }

    const dbq = read('view_dbq_module.js');
    expect(dbq).toContain('downloadDbqPacketFallback');
    expect(dbq).toContain('w.document.open');
    expect(dbq).not.toContain('banner.remove(); w.print()');
  });
});
