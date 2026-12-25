import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');

describe('Round 12: Rem-scaled micro-typography, interactive touch/focus polish & reduced-motion scrolls', () => {
  it('replaces inline 0.5rem-0.68rem and pixel-locked 9-11px HTML micro-fonts with rem-scaled 0.75rem across 10 core modules', () => {
    const zeroMicroRemFiles = [
      'view_live_lesson_run_source.jsx',
      'view_live_session_dock_source.jsx',
      'view_submission_inbox_source.jsx',
    ];
    for (const rel of zeroMicroRemFiles) {
      const txt = read(rel);
      expect(txt.match(/fontSize:\s*['"]0\.[56]\d*rem['"]/g) || [], `${rel} should have no <0.7rem inline fontSize`).toHaveLength(0);
    }

    const zeroMicroPxFiles = [
      'view_guided_mode_banner_source.jsx',
      'visual_panel_source.jsx',
      'research_lane_humanities_source.jsx',
      'research_lane_engineering_source.jsx',
      'research_lane_scientific_source.jsx',
    ];
    for (const rel of zeroMicroPxFiles) {
      const txt = read(rel);
      expect(txt.match(/fontSize:\s*['"](?:9|10|11)px['"]/g) || [], `${rel} should have no 9/10/11px inline fontSize`).toHaveLength(0);
    }

    // visual_panel_source.jsx should have no numeric 9/10/11 inline HTML fontSize
    expect(read('visual_panel_source.jsx').match(/fontSize:\s*(?:9|10|11)\b/g) || []).toHaveLength(0);

    // student_analytics_module.js HTML UI section (lines >= 9900) should have no 9/10/11px fontSize (SVG chart ticks before L9900 stay untouched)
    const saHtmlLines = read('student_analytics_module.js').split(/\r?\n/).slice(9899).join('\n');
    expect(saHtmlLines.match(/fontSize:\s*['"](?:9|10|11)px['"]/g) || []).toHaveLength(0);

    // view_gemini_bridge_source.jsx preserves only the 1 contract line asserted by gemini_bridge_theme_contrast_a11y.test.js
    const bridgeMicro = read('view_gemini_bridge_source.jsx').match(/fontSize:\s*['"](?:9|10|11)px['"]/g) || [];
    expect(bridgeMicro).toHaveLength(1);
  });

  it('upgrades Immersive Reader scrubber hit target and aria-keyshortcuts while keeping role="progressbar"', () => {
    const src = read('immersive_reader_source.jsx');
    expect(src).toContain('className="shrink-0 min-h-11 w-full flex items-center cursor-pointer');
    expect(src).toContain('role="progressbar" aria-keyshortcuts="ArrowLeft ArrowRight ArrowUp ArrowDown PageUp PageDown Home End"');
  });

  it('upgrades Quiz live gradebook CSV, expand toggle, teacher override, and undo controls to 44px touch targets with focus-visible rings', () => {
    const src = read('view_quiz_source.jsx');
    expect(src).toContain('className="min-h-11 inline-flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded border border-slate-300 text-slate-700 bg-white hover:bg-slate-100 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"');
    expect(src).toContain('className="min-w-11 min-h-11 inline-flex items-center justify-center rounded text-slate-600 hover:text-indigo-700 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 text-xs font-mono"');
    expect(src).toContain("className={'text-xs font-bold min-w-11 min-h-11 inline-flex items-center justify-center rounded transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 '");
    expect(src).toContain('className="text-xs font-bold px-3 min-h-11 inline-flex items-center justify-center rounded bg-white text-slate-700 border border-slate-300 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"');
  });

  it('adds visible focus ring on Header Start & Setup sheet and upgrades Concept Space 3D / Memory Palace dark-surface contrast & touch targets', () => {
    const hdr = read('view_header_source.jsx');
    expect(hdr).toContain('allo-header-sheet w-full max-w-sm rounded-2xl border border-white/15 bg-slate-950 text-white shadow-2xl outline-none focus-visible:ring-2 focus-visible:ring-indigo-400');

    const ren = read('view_renderers_source.jsx');
    expect(ren).toContain("className={`min-h-11 px-3 py-1 rounded-full text-xs font-bold transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${constelMode === m ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:bg-slate-700'}`}");
    expect(ren).toContain('<p className="text-xs leading-relaxed text-slate-300">{t(\'memory_palace.tour_pause_help\')');
    expect(ren).toContain('<p className="text-xs text-slate-300 max-w-sm">{t(\'memory_palace.empty_body\')');
  });

  it('eliminates unguarded behavior: "smooth" scrolls across Adventure, Connected Escape Room, Music Synth, and Raptor Hunt', () => {
    for (const rel of [
      'view_adventure_source.jsx',
      'connected_escape_room_source.jsx',
      'stem_lab/stem_tool_music.js',
      'stem_lab/stem_tool_raptorhunt.js',
    ]) {
      const txt = read(rel);
      expect(txt, `${rel} should guard smooth scroll with __alloScrollBehavior / prefers-reduced-motion`).not.toMatch(/behavior:\s*['"]smooth['"]/);
      expect(txt).toContain('__alloScrollBehavior');
    }
  });
});

describe('Round 13: Studio micro-fonts, Quiz & Document Builder touch targets, Lesson Map Esc-to-clear & sticky print hygiene', () => {
  it('upgrades pixel-locked HTML micro-fonts to rem-scaled 0.75rem across PoetTree, AlloHaven, Behavior Lens HTML pills, Word Sounds, Concept Pictionary & Visual Supports', () => {
    const pt = read('poet_tree_module.js');
    expect(pt.match(/fontSize\s*:\s*['"](?:8|9|10|11)px['"]/g) || []).toHaveLength(0);

    const ah = read('allohaven_module.js');
    const ahMicro = ah.match(/fontSize\s*:\s*['"](?:8|9|10|11)px['"]/g) || [];
    // At most 1 guarded SVG/chart line; zero HTML micro-fonts remaining
    expect(ahMicro.length).toBeLessThanOrEqual(1);

    const blSrc = read('behavior_lens_module.js');
    expect(blSrc).toContain("fontSize: '0.75rem', padding: '2px 6px'");
    expect(blSrc).toContain("fontSize: '0.75rem', padding: '3px 10px'");
    expect(blSrc).toContain("fontSize: '0.75rem', padding: '2px 10px'");

    expect(read('word_sounds_module.js')).not.toContain('fontSize: "0.625rem"');
    expect(read('concept_pictionary_source.jsx')).toContain("fontSize: '0.75rem', color: '#334155'");
    expect(read('view_visual_supports_modal_source.jsx')).toContain("fontSize: '0.75rem', lineHeight: 1");
  });

  it('upgrades Quiz authoring, image overlay, and presentation slide-dot touch targets and print hygiene', () => {
    const quiz = read('view_quiz_source.jsx');
    expect(quiz).toContain('className="sticky bottom-0 mt-5 flex items-center justify-end gap-2 flex-wrap border-t border-slate-200 bg-white pt-3 no-print print:hidden"');
    expect(quiz).toContain('className="min-w-11 min-h-11 inline-flex items-center justify-center rounded border border-rose-200 text-rose-700 bg-white disabled:opacity-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"');
    expect(quiz).toContain("var btnSize = isCompact ? 'min-h-10 min-w-10 text-xs' : 'min-h-11 min-w-11 text-xs';");
    expect(quiz).toContain('className="absolute top-1 end-1 flex items-center gap-1 no-print print:hidden"');
    expect(quiz).toContain("className={'min-w-11 min-h-11 px-2 rounded text-xs font-bold transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-300 '");
  });

  it('adds Document Builder Tool Finder Clear button and upgrades h-6/h-7 ribbon and bibliography buttons to min-h-9 with focus-visible rings', () => {
    const ep = read('view_export_preview_source.jsx');
    expect(ep).toContain('data-builder-tool-query-clear="true"');
    expect(ep).toContain('onClick={insertOrRefreshTableOfContents} className="min-h-9 rounded bg-indigo-700');
    expect(ep).toContain('onClick={() => setInteractivePreviewMode(false)} aria-pressed={!interactivePreviewMode} className={`min-h-9');
    expect(ep).toContain('onClick={() => setBuilderViewFilter(filterVal)} aria-pressed={builderViewFilter === filterVal} className={`min-h-9');
    expect(ep).toContain('onClick={insertOrRefreshDocumentBibliography} disabled={!documentReferences.sources?.length} className="mt-2 min-h-9');
  });

  it('adds Escape-to-clear on Lesson Map history search and no-print print:hidden on remaining sticky interactive bars', () => {
    const lm = read('view_lesson_map_source.jsx');
    expect(lm).toContain("if (e.key === 'Escape' && query) {");
    expect(lm).toContain('clearSearch();');

    expect(read('view_glossary_source.jsx')).toContain('data-flashcard-action-bar="true" className="sm:sticky bottom-0 z-40 mt-4 rounded-2xl border border-white/15 bg-slate-950/90 backdrop-blur-xl px-3 py-2.5 shadow-2xl pb-[calc(env(safe-area-inset-bottom)+0.625rem)] no-print print:hidden"');
    expect(read('immersive_reader_source.jsx')).toContain('data-immersive-toolbar data-toolbar-theme={toolbarTone} className={`sticky top-0 z-[220] px-3 py-2 shadow-sm shrink-0 transition-colors motion-reduce:transition-none no-print print:hidden ${barSurfaceClass}`}');
    expect(read('view_simplified_source.jsx')).toContain('data-cloze-word-cards className="sticky bottom-3 z-10 mt-4 text-base font-normal no-print print:hidden"');
  });
});
