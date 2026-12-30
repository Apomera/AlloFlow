// Round 24 regression & accessibility verification tests:
// 1. Floating workspace overlay print hygiene across Socratic Chat, UDL Guide Button,
//    Guided Mode Banner (+ micro-font floor), Launch Pad, Misc Panels / TourOverlay, and History Panel.
// 2. Logical RTL border-inline-start stripes in History Panel & logical classes in Sidebar Tabs,
//    Student Save/Adventure, and Renderers (Cause/Effect, Memory Palace, Visual Organizer).
// 3. Public CSS rem-scaling, logical RTL, and printable slide stack in allopack-library.css & tour.css.
// 4. Restored hover contrast & 44px focus-visible remove targets in Quiz, Lesson Plan, Story Forge,
//    and Report Writer.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const readRoot = (rel) => fs.readFileSync(path.resolve(ROOT, rel), 'utf8');

describe('Round 24: Floating workspace overlays & Tour print hygiene', () => {
  it('hides Socratic Chat, UDL Guide Button, Launch Pad, and History Panel under @media print', () => {
    const socratic = readRoot('view_socratic_chat_source.jsx');
    const socraticMod = readRoot('view_socratic_chat_module.js');
    expect(socratic).toContain('@media print { [data-socratic-chat="true"] { display: none !important; } }');
    expect(socraticMod).toContain('@media print');

    const udlBtn = readRoot('view_udl_guide_button_source.jsx');
    const udlBtnMod = readRoot('view_udl_guide_button_module.js');
    expect(udlBtn).toMatch(/@media print\s*\{\s*\[data-udl-guide-button="true"\]\s*\{\s*display:\s*none\s*!important;/);
    expect(udlBtnMod).toContain('@media print');

    const launchPad = readRoot('view_launch_pad_source.jsx');
    const launchPadMod = readRoot('view_launch_pad_module.js');
    expect(launchPad).toContain('[data-alloflow-launch-pad="true"], [data-launch-pad-companion] { display: none !important; }');
    expect(launchPadMod).toContain('[data-alloflow-launch-pad="true"]');

    const history = readRoot('view_history_panel_source.jsx');
    const historyMod = readRoot('view_history_panel_module.js');
    expect(history).toMatch(/@media print\s*\{\s*#tour-history-panel\s*\{\s*display:\s*none\s*!important;/);
    expect(historyMod).toContain('#tour-history-panel');
  });

  it('hides Guided Mode Banner overlays + target outline on print and upgrades micro-fonts to >= 0.75rem', () => {
    const guided = readRoot('view_guided_mode_banner_source.jsx');
    const guidedMod = readRoot('view_guided_mode_banner_module.js');
    expect(guided).toContain('@media print{.allo-guided-banner,.allo-guided-planning-backdrop,.allo-guided-dialog,.allo-guided-confirm-layer{display:none!important}');
    expect(guided).toContain(':where(.allo-guided-target,[data-allo-guided-target="true"]){outline:none!important;box-shadow:none!important;animation:none!important}');
    expect(guided).not.toContain('font-size:10px');
    expect(guided).not.toContain('font-size:11px');
    expect(guidedMod).toContain('@media print');
  });

  it('hides Misc Panels & TourOverlay spotlight backdrops on print', () => {
    const misc = readRoot('view_misc_panels_source.jsx');
    const miscMod = readRoot('view_misc_panels_module.js');
    expect(misc).toContain('@media print{\' + R + \',[data-tour-layout],[data-tour-backdrop="true"]{display:none!important}}');
    expect(misc).toContain('data-tour-backdrop="true" style={{ zIndex: 11050 }} className="no-print print:hidden');
    expect(misc).toContain('data-tour-backdrop="true" className="no-print print:hidden fixed inset-0');
    expect(miscMod).toContain('data-tour-backdrop');
  });
});

describe('Round 24: Logical RTL stripes & directional classes', () => {
  it('uses border-inline-start for all History Panel active and lesson-phase stripes', () => {
    const history = readRoot('view_history_panel_source.jsx');
    expect(history).toContain('#tour-history-panel .border-l-indigo-600 { border-inline-start-color: var(--rp-accent) !important; }');
    expect(history).toContain('#tour-history-panel [aria-current="page"] { border-inline-start: 4px solid Highlight !important; }');
    expect(history).toContain('#tour-history-panel .rp-phase-row[data-lesson-phase]:hover { border-inline-start-color: var(--rp-phase) !important; }');
    expect(history).toContain('#tour-history-panel .rp-phase-row { border-inline-start-color: CanvasText !important; }');
    expect(history).not.toMatch(/border-left(?:-color)?\s*:/);
  });

  it('uses logical directional classes in Sidebar Tabs, Student Save/Adventure, and Renderers', () => {
    const sidebarTabs = readRoot('view_sidebar_tabs_nav_source.jsx');
    expect(sidebarTabs).not.toContain('text-left');
    expect(sidebarTabs).toContain('min-h-11 w-full mb-4 rounded-2xl border border-slate-300 bg-white text-slate-900 p-3 text-start');

    const studentSave = readRoot('view_student_save_adventure_source.jsx');
    expect(studentSave).not.toContain('inline mr-1');
    expect(studentSave).toContain('inline me-1 animate-pulse motion-reduce:animate-none');

    const renderers = readRoot('view_renderers_source.jsx');
    expect(renderers).toContain('relative ps-4 md:ps-0 group');
    expect(renderers).toContain('rounded-ee-lg');
    expect(renderers).toContain('pe-10 text-sm font-extrabold text-slate-900 sm:pe-0');
    expect(renderers).toContain('border-s-8 border-s-indigo-600 border-y border-e');
    expect(renderers).toContain('border-s-[6px] border-s-orange-400 border-y border-e');
    expect(renderers).toContain('border-e-[6px] border-e-teal-400 border-y border-s');
  });
});

describe('Round 24: Public CSS rem-scaling, RTL & printable Interactive Tour', () => {
  it('eliminates all px font-sizes and physical left margins/borders in allopack-library.css', () => {
    const css = readRoot('allopack-library.css');
    expect(css.match(/font-size\s*:\s*\d+(?:\.\d+)?px\b/gi) || []).toEqual([]);
    expect(css).toContain('padding-inline-start:1.125rem');
    expect(css).toContain('border-inline-start:3px solid #a5b4fc');
    expect(css).toContain('border-start-end-radius:8px; border-end-end-radius:8px');
  });

  it('eliminates px font-sizes and adds complete stacked @media print handout rules in tour.css', () => {
    const css = readRoot('tour.css');
    expect(css.match(/font-size\s*:\s*\d+(?:\.\d+)?px\b/gi) || []).toEqual([]);
    expect(css).toContain('@media print');
    expect(css).toContain('#slider-container .slide {');
    expect(css).toContain('display: flex !important;');
    expect(css).toContain('break-inside: avoid !important;');
  });
});

describe('Round 24: Broken no-op hover restoration & 44px Report Writer remove targets', () => {
  it('eliminates no-op hovers across Quiz, Lesson Plan, Story Forge, and Report Writer', () => {
    const quiz = readRoot('view_quiz_source.jsx');
    expect(quiz).not.toContain('text-yellow-800 hover:text-yellow-800');
    expect(quiz).toContain('text-yellow-800 hover:text-yellow-950');

    const lp = readRoot('view_lesson_plan_source.jsx');
    expect(lp).not.toContain('text-indigo-600 hover:text-indigo-600');
    expect(lp).toContain('text-indigo-700 hover:text-indigo-900');

    const sf = readRoot('story_forge_source.jsx');
    expect(sf).not.toContain('text-rose-700 hover:text-rose-700');
    expect(sf).not.toContain('text-amber-700 hover:text-amber-700');
    expect(sf).toContain('text-rose-700 hover:text-rose-900');
    expect(sf).toContain('text-amber-800 hover:text-amber-950');

    const rw = readRoot('report_writer_module.js');
    expect(rw).not.toContain('text-red-600 hover:text-red-600');
    expect(rw).not.toContain('hover:from-violet-700 hover:to-indigo-700');
    expect(rw).toContain('hover:from-violet-800 hover:to-indigo-800');
    const upgradedRemoveButtons = rw.match(/min-h-11 min-w-11 inline-flex items-center justify-center rounded-lg text-red-700 hover:text-red-900 hover:bg-red-50/g) || [];
    expect(upgradedRemoveButtons.length).toBeGreaterThanOrEqual(4);
  });
});
