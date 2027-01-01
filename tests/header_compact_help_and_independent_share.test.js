// docs/product_review_2026-11-09.md: the Help "?" and its first-run tip existed only in the expanded header, and the tip
// fired behind the Launch Pad and then marked itself seen. Independent learners saw the class "Student QR" share section.
// HEADER_HELP_SRC / HEADER_HELP_ANTI point at other copies for the fail-first check.
import { describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { indexOfOrThrow, sliceBetween } from './helpers/anchored_slice.js';

const header = () => readFileSync(process.env.HEADER_HELP_SRC || 'view_header_source.jsx', 'utf8').replace(/\r\n/g, '\n');
const anti = () => readFileSync(process.env.HEADER_HELP_ANTI || 'AlloFlowANTI.txt', 'utf8').replace(/\r\n/g, '\n');

describe('Help in the compact header bar', () => {
  it('has a labelled help toggle, shown only while the header is compact, placed before "Settings & more"', () => {
    const src = header();
    // Match the control itself, not its responsive CSS selector above the JSX.
    const at = indexOfOrThrow(src, 'data-compact-help-toggle=""', { file: 'view_header_source.jsx', label: 'compact help toggle' });
    const blockStart = src.lastIndexOf('{headerCollapsed && (', at);
    expect(blockStart).toBeGreaterThanOrEqual(0);
    const block = src.slice(blockStart, indexOfOrThrow(src, "{t('header.more_settings') || 'Settings & more'}", { from: at, file: 'view_header_source.jsx', label: 'more_settings' }));
    expect(block).toContain('onClick={handleHelpButton} aria-pressed={(!helpMenuAvailable || isHelpMode) ? isHelpMode : undefined}');
    expect(block).toContain('aria-label={helpButtonLabel}');
    expect(block).toMatch(/<span className="allo-compact-help-label [^"]+">\{helpMenuTitle\}<\/span>/);
    expect(block).toContain('{helpMenu}');
    expect(block).toContain('data-compact-help-tip');
    // The tip also gets out of the way of an open menu or settings sheet.
    const tip = block.match(/\{(showHelpOnboarding [^\n]+) && \(\s*<button[^>]*data-compact-help-tip/);
    expect(tip?.[1].split(' && ')).toEqual([
      'showHelpOnboarding', '!isHelpMode', '!showHelpMenu', '!showExportMenu', '!showShareStudents',
      '!showTextSettings', '!showVoiceSettings', '!showSetupPathMenu', '!isLiveStatusOpen', '!isJoinPopoverOpen', '!lessonMapMode'
    ]);
    expect(block).toContain('onClick={dismissHelpOnboarding}');
    expect(block).toContain('{guidedResumeChip}');
  });

  // 2026-11-10: the tour icon and the tips lightbulb were unlabelled icons in the
  // expanded header only. They are rows in the teacher's "?" menu now.
  it('teachers get a short Help menu; one click still leaves Help Mode, and students keep the plain switch', () => {
    const src = header();
    expect(src).toContain('const helpMenuAvailable = !!isTeacherMode;');
    expect(src).toContain('if (isHelpMode || !helpMenuAvailable) { setShowHelpMenu(false); handleToggleIsHelpMode(); return; }');
    expect(src).toContain("isHelpMode ? t('help_mode.deactivate') : (helpMenuAvailable ? helpMenuTitle : t('help_mode.activate'))");
    for (const row of ['data-help-menu-explain=""', 'data-help-menu-tour=""', 'data-help-menu-tips=""']) expect(src).toContain(row);
    expect(count(src, '{helpMenu}'), 'compact and expanded headers both open it').toBe(2);
    expect(count(src, 'data-help-menu-toggle=""')).toBe(2);
  });

  it('the moved icons are gone from the expanded header, and the dot rides on "?"', () => {
    const src = header();
    expect(src).not.toContain('onClick={handleSetShowHintsModalToTrue}');
    expect(src).not.toContain("onClick={() => { setRunTour(true); setTourStep(0); setSpotlightMessage(''); }}");
    expect(count(src, 'data-help-key="hints_recall"')).toBe(1);
    expect(count(src, '{helpDot}')).toBe(2);
    expect(src).toContain("(hintHistory || []).length > 0 || (toastHistoryCount || 0) > 0");
  });

  // 2026-11-23: the tour (and Resume) was offered in both the Help menu and Start & setup.
  // It is offered once now, in the Help menu, which the compact and expanded headers both open.
  it('Start & setup stays in both headers; the tour is offered once, in the Help menu', () => {
    const src = header();
    expect(count(src, 'onClick={() => setShowSetupPathMenu(true)}')).toBe(2);
    expect(src).not.toContain('data-setup-tour-start');
    expect(src).not.toContain('data-setup-tour-resume');
    expect(count(src, 'startAppTour(0)'), 'one way to start the tour').toBe(1);
    expect(count(src, 'startAppTour(tourResumeStep)'), 'one way to resume it').toBe(1);
    expect(count(src, 'data-help-key="header_tour_start"')).toBe(1);
    const menu = sliceBetween(src, 'const helpMenu = (', '  ) : null;', { file: 'view_header_source.jsx', label: 'helpMenu' });
    expect(menu).toContain("data-help-key=\"header_tour_start\" data-help-menu-tour=\"\" onClick={() => { try { window.__alloLastTourOpener = Array.from(document.querySelectorAll('[data-help-menu-toggle]')).find((el) => el.getClientRects && el.getClientRects().length) || null; } catch (_) {} setShowHelpMenu(false); startAppTour(0); }}");
    expect(menu).toContain("data-help-menu-tour-resume=\"\" onClick={() => { try { window.__alloLastTourOpener = Array.from(document.querySelectorAll('[data-help-menu-toggle]')).find((el) => el.getClientRects && el.getClientRects().length) || null; } catch (_) {} setShowHelpMenu(false); startAppTour(tourResumeStep); }}");
    const setup = sliceBetween(src, 'id="header-setup-options-title"', null, { file: 'view_header_source.jsx', label: 'setup options' });
    for (const row of ['header_return_to_start', 'header_quickstart_setup', 'header_guided_mode_start']) expect(setup, row).toContain('data-help-key="' + row + '"');
    expect(setup).toContain('onClick={restartGuidedModeFromHeader}');
  });

  it('the menu closes on Escape and on a click outside it', () => {
    const src = header();
    expect(src).toMatch(/if \(event\.key !== 'Escape' \|\|[^\n]*event\.isComposing \|\|[^\n]*event\.keyCode === 229[^\n]*\) return;/);
    expect(src).toContain("document.addEventListener('mousedown', outside);");
  });

  it('the first-run tip waits for a role and is not spent behind the Launch Pad', () => {
    const src = anti();
    // 2026-11-17: the tip now waits for the one guide on screen (no role yet = the Launch Pad), not just the role.
    const a = indexOfOrThrow(src, '  // One guide at a time: the guide on screen now.', { file: 'AlloFlowANTI.txt', label: 'one guide comment' });
    expect(a).toBeGreaterThan(indexOfOrThrow(src, 'const [hasSelectedRole, setHasSelectedRole] = useState(false);', { file: 'AlloFlowANTI.txt', label: 'hasSelectedRole' }));
    expect(sliceBetween(src, '  // One guide at a time: the guide on screen now.', ';', { file: 'AlloFlowANTI.txt', label: '_alloGuideOnScreen' })).toContain("!hasSelectedRole ? 'launch-pad'");
    const afterGuide = sliceBetween(src, '  // One guide at a time: the guide on screen now.', null, { file: 'AlloFlowANTI.txt', label: 'after guide comment' });
    const body = sliceBetween(afterGuide, 'useEffect(() => {', '}, [_alloGuideOnScreen, guidedMode]);', { file: 'AlloFlowANTI.txt', label: 'help tip effect', includeEnd: true });
    vi.useFakeTimers();
    const store = {}; const shown = []; let current = false;
    const run = (hasSelectedRole) => { let cleanup; new Function('useEffect', '_alloGuideOnScreen', 'guidedMode', 'safeGetItem', 'safeSetItem', 'setShowHelpOnboarding', body)(
      (fn) => { cleanup = fn(); }, hasSelectedRole ? null : 'launch-pad', false, (k) => store[k], (k, v) => { store[k] = v; }, (v) => { if (v !== current) { current = v; shown.push(v); } }); return cleanup; };
    run(false); vi.advanceTimersByTime(30000);
    expect(shown, 'no role yet: nothing shown, nothing marked seen').toEqual([]); expect(store.allo_help_onboarded).toBeUndefined();
    run(true); vi.advanceTimersByTime(4000); expect(shown).toEqual([true]);
    vi.advanceTimersByTime(20000); expect(shown).toEqual([true, false]); expect(store.allo_help_onboarded).toBe('true');
    // Seen once shown: someone who leaves after 5 s does not get the bouncing tip on every visit.
    for (const k of Object.keys(store)) delete store[k]; shown.length = 0; current = false;
    const cleanup = run(true); vi.advanceTimersByTime(5000); cleanup();
    expect(shown).toEqual([true]); expect(store.allo_help_onboarded).toBe('true');
    shown.length = 0; run(true); vi.advanceTimersByTime(30000); expect(shown, 'next visit: no tip').toEqual([]);
    vi.useRealTimers();
    expect(count(src, "safeGetItem('allo_help_onboarded') !== 'true'")).toBe(1);
  });

  it('the tip bounces three times, then holds still; help mode is a steady yellow, not a pulse', () => {
    for (const f of ['view_header_source.jsx', 'view_header_module.js', 'desktop/web-app/public/view_header_module.js']) {
      const src = readFileSync(f, 'utf8');
      expect(count(src, 'animationIterationCount: 3'), f + ': both tip copies').toBe(2);
      expect(src, f).not.toContain("bg-yellow-400 text-slate-900 shadow-md animate-pulse");
    }
  });
});
const count = (s, a) => s.split(a).length - 1;

describe('Documents menu stays focused on document export (no class Student QR clutter)', () => {
  it('omits Student QR / Homework QR from the Documents popover for all roles', () => {
    const src = header();
    const docs = sliceBetween(src, 'aria-labelledby="header-documents-dialog-title"', '<div aria-hidden="true" className="fixed inset-0 z-[10000]" onClick={handleSetShowExportMenuToFalse}>', { file: 'view_header_source.jsx', label: 'documents popover' });
    expect(docs).not.toContain("export_menu.section_student_qr");
    expect(docs).not.toContain("export_menu.homework_qr");
    expect(docs).toContain("export_menu.document_builder");
    // 12-14: the per-format rows left the menu; Document Builder names the formats instead.
    expect(docs).toContain("export_menu.document_builder_formats");
    expect(docs).not.toContain("export_menu.section_print");
    expect(docs).not.toContain("export_menu.section_digital");
  });
});
