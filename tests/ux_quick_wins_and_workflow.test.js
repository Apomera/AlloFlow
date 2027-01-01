import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { sliceBetween } from './helpers/anchored_slice.js';

const ANTI = readFileSync('AlloFlowANTI.txt', 'utf8');
const SIDEBAR = readFileSync('view_sidebar_panels_source.jsx', 'utf8');
const HEADER = readFileSync('view_header_source.jsx', 'utf8');
const FAB = readFileSync('view_fab_stack_source.jsx', 'utf8');

describe('Phase 1: loading cancel, flex hint, error recovery, and try-example', () => {
  it('supports Cancel in GenerationProgressView and keeps helpfulHint in flex flow', () => {
    const fn = sliceBetween(SIDEBAR, 'function GenerationProgressView({', 'function EmptyWorkspaceView({', {
      file: 'view_sidebar_panels_source.jsx',
    });
    expect(fn).toContain('onCancelGeneration');
    expect(fn).toContain('data-gen-cancel="true"');
    expect(fn).not.toContain('absolute bottom-10');
    expect(ANTI).toContain('onCancelGeneration: handleCancelGeneration');
  });

  it('provides Retry and AI setup recovery actions on the workspace error panel', () => {
    const errPanel = sliceBetween(ANTI, 'data-workspace-error-panel="true"', 'sourceCheckText', {
      file: 'AlloFlowANTI.txt',
    });
    expect(errPanel).toContain('data-workspace-error-retry="true"');
    expect(errPanel).toContain('data-workspace-error-ai-setup="true"');
    expect(errPanel).toContain('handleSetErrorToNull');
  });

  it('adds a 1-click Try this example action inside the wide EmptyWorkspaceView sample card', () => {
    const sample = sliceBetween(SIDEBAR, 'data-empty-lesson-sample', '</section>', {
      file: 'view_sidebar_panels_source.jsx',
    });
    expect(sample).toContain('data-empty-try-example="true"');
    expect(sample).toContain('onLoadExample');
    expect(ANTI).toContain('onLoadExample: handleLoadEmptyExample');
  });
});

describe('Phase 2: Full Workspace recent resources and teacher search', () => {
  it('renders a Recent Resource Strip in Full Workspace for teachers with history', () => {
    expect(ANTI).toContain('data-workspace-resource-strip="true"');
    expect(ANTI).toContain('handleRestoreView(item)');
  });

  it('keeps the keyboard command palette and removes the duplicate teacher shortcut', () => {
    expect(HEADER).not.toContain('data-help-key="header_quick_jump"');
    expect(HEADER).toContain('data-help-key="header_command_palette"');
    expect(HEADER).toContain('aria-keyshortcuts="Control+K Meta+K"');
    expect(HEADER).toContain("alloflow:open-command-palette");
  });
});

describe('Phase 3: 1-click reading presets and floating overlay coordination', () => {
  it('provides coordinated reading presets inside the Student Tools panel', () => {
    expect(FAB).toContain('data-reading-presets="true"');
    for (const id of ['default', 'dyslexia', 'low-vision', 'focus']) {
      expect(FAB).toContain(`id: '${id}'`);
    }
    expect(FAB).toContain('applyReadingPreset');
  });

  it('clears the bottom save chip with the floating audio playback pill on narrow viewports', () => {
    expect(ANTI).toContain('absolute bottom-16 sm:bottom-8 z-[220]');
  });
});

describe('Immersive Reader skip link and Adapted Text Edit Audio UX', () => {
  it('centers the focused Skip to reading link so it never blocks the top-left Back arrow', () => {
    const IMM = readFileSync('immersive_reader_source.jsx', 'utf8');
    expect(IMM).not.toContain('focus:top-2 focus:left-2');
    expect(IMM.match(/focus:top-2 focus:left-1\/2 focus:-translate-x-1\/2/g)).toHaveLength(3);
  });

  it('surfaces a direct Edit audio button and an all-audio-saved quick guide in Adapted Text', () => {
    const SIMP = readFileSync('view_simplified_source.jsx', 'utf8');
    expect(SIMP).toContain('data-toolbar-edit-audio="true"');
    expect(SIMP).toContain('data-audio-saved-guide="true"');
    expect(SIMP).toContain('data-audio-saved-open-edit="true"');
    expect(SIMP).toContain('data-audio-saved-dismiss="true"');
  });

  it('upgrades the floating read-aloud player with sentence stepping, progress, and Escape Zen exit', () => {
    expect(ANTI).toContain('data-floating-audio-player="true"');
    expect(ANTI).toContain('data-audio-prev-sentence="true"');
    expect(ANTI).toContain('data-audio-next-sentence="true"');
    expect(ANTI).toContain('data-audio-sentence-progress="true"');
    expect(ANTI).toContain('onZenEscape');
  });

  it('resets resource scroll on view switch and offers Back to top and reading stats', () => {
    expect(ANTI).toContain('data-resource-scroll-top="true"');
    expect(ANTI).toContain('data-resource-reading-stats="true"');
    expect(ANTI).toContain('el.scrollTop = 0');
  });
});

describe('Waves A, B, C: AlloBot modal stacking, Concept Sort focus, Keyboard Shortcuts, Lesson Map quick deliver', () => {
  it('keeps AlloBot below z-[200]+ modal dialogs at rest while preserving STEM Lab and Tour lifts', () => {
    const BOT = readFileSync('allobot_source.jsx', 'utf8');
    expect(BOT).toContain('fixed z-[190] no-print print:hidden group');
    expect(BOT).not.toContain('fixed z-[10000] group');
    expect(BOT).toContain('lowerBehindModal ? 140');
    expect(BOT).toContain('showStemLab ? 10500');
    expect(ANTI).toContain('lowerBehindModal={showLiveDock || isReadingLibraryOpen || showLearningHub || showEducatorHub || isTestPrepHubOpen || showKeyboardShortcuts || showClassAnalytics || showCinematicStudio || showPoetTree || showStoryForge}');
  });

  it('restores focus to the moved item category selector in Concept Sort review (F21)', () => {
    const CS = readFileSync('view_concept_sort_source.jsx', 'utf8');
    expect(CS).toContain('moveSelects = React.useRef(new Map())');
    expect(CS).toContain('returnMoveFocus(item.id)');
    expect(CS).toContain('data-concept-sort-move={item.id}');
  });

  it('exposes a unified KeyboardShortcutsModal via Ctrl/Cmd+/ and Command Palette', () => {
    const MODALS = readFileSync('view_misc_modals_source.jsx', 'utf8');
    const CMDS = readFileSync('allo_commands_source.jsx', 'utf8');
    expect(MODALS).toContain('function KeyboardShortcutsModal(');
    expect(MODALS).toContain('data-keyboard-shortcuts-modal="true"');
    expect(CMDS).toContain("id: 'open_keyboard_shortcuts'");
    expect(CMDS).toContain('alloflow:open-keyboard-shortcuts');
    expect(ANTI).toContain('React.createElement(window.AlloModules.AlloCommands.AlloCommandPalette,');
    expect(CMDS).toContain('window.AlloModules.KeyboardShortcutsModal');
    expect(CMDS).toContain("window.addEventListener('alloflow:open-keyboard-shortcuts', requestShortcuts)");
    expect(CMDS).toContain("(e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && k === '/'");
  });

  it('promotes a direct 44px Print / Share quick button on the Lesson Map viewer rail', () => {
    const LM = readFileSync('view_lesson_map_source.jsx', 'utf8');
    expect(LM).toContain('data-lesson-map-rail-deliver-quick="true"');
    expect(LM).toContain('hidden sm:inline-flex min-h-11');
  });
});

describe('Next Batch Waves 1-3: Adapted Text F22 skip, Palette shortcuts footer, Quiz Aa 2.5.3', () => {
  it('resolves comparison-mode passage directly in Adapted Text skip-to-reading control (F22)', () => {
    const SIMP = readFileSync('view_simplified_source.jsx', 'utf8');
    expect(SIMP).toContain("querySelector('[data-reading-comparison] [data-reading-passage]')");
    expect(SIMP).toContain('target.scrollIntoView');
  });

  it('adds a 1-click Shortcuts button to the Command Palette footer', () => {
    const CMDS = readFileSync('allo_commands_source.jsx', 'utf8');
    expect(CMDS).toContain('data-palette-open-shortcuts="true"');
    expect(CMDS).toContain("alloflow:open-keyboard-shortcuts");
  });

  it('hides decorative Aa text with aria-hidden on Quiz Reading Settings button (WCAG 2.5.3)', () => {
    const QUIZ = readFileSync('view_quiz_source.jsx', 'utf8');
    expect(QUIZ).toContain('data-quiz-reading-settings="true"');
    expect(QUIZ).toContain('<span aria-hidden="true">Aa</span></button>');
  });
});

describe('Deep Refinements (5 Pillars): Export Themes, Studio A11y/Reflow, Read-Aloud, Builder & Readiness', () => {
  it('provides Dark, Sepia, and High-Contrast fluency legend + DBQ + anchor caption contrast rules in HTML exports', () => {
    const PIPE = readFileSync('doc_pipeline_source.jsx', 'utf8');
    expect(PIPE).toContain('alloflow-fluency-legend-sub');
    expect(PIPE).toContain('alloflow-fluency-legend-sc');
    expect(PIPE).toContain('html[data-alloflow-theme="hc"] .alloflow-fluency-section .alloflow-fluency-legend span');
    expect(PIPE).toContain('color:#713f12;font-style:italic;margin-bottom:10px');
  });

  it('clips decorative ambient blobs to prevent 320px overflow and fixes Video Studio, PoetTree, and global contrast slate ink', () => {
    const STYLES = readFileSync('app_styles_source.jsx', 'utf8');
    const VS = readFileSync('video_studio_module.js', 'utf8');
    const PT = readFileSync('poet_tree_module.js', 'utf8');
    expect(ANTI).toContain('fixed inset-0 z-0 pointer-events-none overflow-hidden');
    expect(STYLES).toContain('.theme-contrast :where([role="dialog"], [role="region"])');
    expect(VS).toContain('allo-docsuite bg-white rounded-2xl');
    expect(PT).toContain("'data-pt-header': 'true'");
    expect(PT).toContain('.theme-dark .pt-tool [data-pt-header="true"]');
  });

  it('adds Prev/Next clip stepping and an all-saved status badge to shared ResourceReadAloud controls', () => {
    const RRA = readFileSync('resource_read_aloud_module.js', 'utf8');
    expect(RRA).toContain("'data-rra-prev': 'true'");
    expect(RRA).toContain("'data-rra-next': 'true'");
    expect(RRA).toContain("'data-rra-all-saved':");
  });

  it('ensures 44px Document Builder header targets and renders the Student Readiness pre-flight card', () => {
    const EP = readFileSync('view_export_preview_source.jsx', 'utf8');
    expect(EP).toContain('data-builder-readiness-card="true"');
    expect(EP).toContain('data-builder-readiness-student-only="true"');
    expect(EP).toContain('data-builder-preview-hint="true"');
    expect(EP).toContain('className="min-h-11 min-w-11 shrink-0 inline-flex items-center justify-center rounded-full hover:bg-indigo-50 text-slate-600 transition-colors text-sm"');
  });
});

describe('Deep Refinements Round 2 (Waves 1-4): Gate focus/themes, Live Copy, Studio & SEL 44px targets', () => {
  it('moves initial focus into Protected-Records gate and injects Dark/Contrast CSS parity', () => {
    const SW = readFileSync('sensitive_workspace_module.js', 'utf8');
    expect(SW).toContain('allo-sensitive-workspace-a11y-css');
    expect(SW).toContain("ref: gateRef, tabIndex: -1, 'data-sensitive-workspace': 'true'");
  });

  it('adds a 1-click Copy Join Code button right on the Live Session Dock header', () => {
    const DOCK = readFileSync('view_live_session_dock_source.jsx', 'utf8');
    expect(DOCK).toContain('data-live-dock-copy-code="true"');
    expect(DOCK).toContain('handleCopyJoinCode');
  });

  it('hardens STEAM Lab mobile targets, AlloHaven token contrast, Accessibility Lab targets, and SEL Hub 44px header controls', () => {
    const STEM = readFileSync('stem_lab/stem_lab_module.js', 'utf8');
    const HAVEN = readFileSync('allohaven_module.js', 'utf8');
    const ALAB = readFileSync('accessibility_lab_module.js', 'utf8');
    const SEL = readFileSync('sel_hub/sel_hub_module.js', 'utf8');
    expect(STEM).toContain('flex: 0 0 44px !important; width: 44px; min-width: 44px; max-width: 44px; height: 44px; min-height: 44px;');
    expect(HAVEN).toContain("palette.accent === '#60a5fa' ? '#93c5fd'");
    expect(ALAB).toContain("min-w-11 min-h-11 shrink-0 inline-flex items-center justify-center rounded-lg p-2 text-slate-600");
    expect(SEL).not.toContain('minHeight: isCompact ? 36 : 36');
  });

  it('fixes Community Catalog 320px header wrap/theme/layer, Research Hub Aa 2.5.3, and Flashcards shortcut contrast/parity', () => {
    const CAT = readFileSync('catalog_module.js', 'utf8');
    const RH = readFileSync('research_hub_source.jsx', 'utf8');
    const GL = readFileSync('view_glossary_source.jsx', 'utf8');
    const MM = readFileSync('view_misc_modals_source.jsx', 'utf8');
    expect(CAT).toContain("var modalClass = 'fixed inset-0 z-[260]");
    expect(CAT).toContain("allo-docsuite bg-white rounded-2xl");
    expect(CAT).toContain("flex flex-wrap items-center justify-between gap-2");
    expect(RH).toContain("<span aria-hidden=\"true\">{'Aa'}</span></button>");
    expect(GL).toContain('data-flashcard-kbd-hint="true" className="hidden sm:block text-center text-xs text-slate-200"');
    expect(MM).toContain("keys: 'A / P'");
    expect(MM).toContain("keys: 'G / 1 · R / 2'");
  });

  it('keeps overlay modals stacked above AlloBot (z-[260]+) with 44px close targets and responsive layout', () => {
    const SA = readFileSync('student_analytics_module.js', 'utf8');
    const CS = readFileSync('cinematic_studio_module.js', 'utf8');
    const PDF = readFileSync('view_pdf_audit_source.jsx', 'utf8');
    const QUIZ = readFileSync('view_quiz_source.jsx', 'utf8');
    const FIX = readFileSync('fix_it_desk_source.jsx', 'utf8');
    const PC = readFileSync('view_persona_chat_source.jsx', 'utf8');
    const AC = readFileSync('anchor_charts_source.jsx', 'utf8');
    const ADV = readFileSync('adventure_source.jsx', 'utf8');
    const WSS = readFileSync('word_sounds_setup_source.jsx', 'utf8');
    const GAMES = readFileSync('games_source.jsx', 'utf8');

    expect(SA).toContain('fixed inset-0 bg-black/50 z-[260]');
    expect(SA).toContain('role: "tablist"');
    expect(SA).toContain('min-w-11 min-h-11 inline-flex items-center justify-center p-2 hover:bg-slate-200');
    expect(CS).toContain('cs-root fixed inset-0 z-[260]');
    expect(PDF).toContain('allo-docsuite fixed inset-0 z-[260]');
    expect(PDF).toContain('flex flex-col md:flex-row flex-1');
    expect(QUIZ).toContain('fixed inset-0 z-[260] flex items-center justify-center p-4 bg-slate-950/60');
    expect(QUIZ).toContain('fixed inset-0 z-[270] grid place-items-center bg-slate-950/75');
    expect(QUIZ).toContain('explainerDialogRef} tabIndex={-1} className="fixed inset-0 z-[260]');
    expect(FIX).toContain('data-fix-it-screen role="region" aria-labelledby="fix-it-desk-title" className="fixed inset-0 z-[260]');
    expect(PC).not.toContain('fixed inset-0 z-[80]');
    expect(AC).toContain('fixed inset-0 z-[260] flex items-center justify-center bg-black/40 p-4');
    expect(ADV).toContain('fixed inset-0 z-[260] bg-black/80');
    expect(WSS).toContain('fixed inset-0 z-[260] flex items-center justify-center bg-slate-900/50');
    expect(WSS).toContain("fixed inset-0 z-[270] flex items-center justify-center bg-black/50");
    expect(GAMES).not.toContain('role="presentation" className="fixed inset-0 z-50');
    expect(ANTI).toContain('showClassAnalytics || showCinematicStudio || showPoetTree || showStoryForge');
  });

  it('guards every Reading Settings Aa button across sources with aria-hidden (WCAG 2.5.3) and keeps packets.html help links consistent', () => {
    const bare = [];
    const srcs = readdirSync('.').filter((f) => f.endsWith('_source.jsx'));
    for (const f of srcs) {
      const txt = readFileSync(f, 'utf8');
      const re = /<button\b(?:(?!<\/button>)[\s\S])*?(?:reading[-_]settings|OpenReadingSettings|open[A-Za-z]*ReadingSettings)(?:(?!<\/button>)[\s\S])*?>(\s*(?:Aa|\{[^}]*['"]Aa['"][^}]*\})\s*)<\/button>/g;
      let m;
      while ((m = re.exec(txt)) !== null) {
        if (!m[0].includes('aria-hidden')) bare.push(f);
      }
    }
    expect(bare).toEqual([]);
    expect(readFileSync('word_sounds_module.js', 'utf8')).toContain('React.createElement("span", { "aria-hidden": "true" }, "Aa")');
    const PACKETS = readFileSync('packets.html', 'utf8');
    expect(PACKETS).toContain('<a href="manuals.html">Manuals</a>');
    expect(PACKETS).toContain('<a href="about.html">About AlloFlow</a>');
  });

  it('provides 1-click Next Unanswered / Next Step jump buttons in Quiz and DBQ plus Offline Audio Cache status in Voice Settings', () => {
    const QUIZ = readFileSync('view_quiz_source.jsx', 'utf8');
    const DBQ = readFileSync('view_dbq_source.jsx', 'utf8');
    expect(QUIZ).toContain('data-assessment-unanswered-jump="true"');
    expect(QUIZ).toContain('jumpToNextUnanswered');
    expect(DBQ).toContain('data-dbq-next-step="true"');
    expect(DBQ).toContain('jumpToNextDbqStep');
    expect(HEADER).toContain('data-audio-cache-panel="true"');
    expect(HEADER).toContain('data-audio-cache-clear="true"');
    expect(HEADER).toContain('kokoroFastReady:');
  });

  it('hardens Behavior Lens contrast/44px/rem scaling, Phonics z-layer, Sound-it-out 44px, and Math/Sentence Frames next-item jumps', () => {
    const BL = readFileSync('behavior_lens_module.js', 'utf8');
    const GL = readFileSync('view_glossary_source.jsx', 'utf8');
    const SIMP = readFileSync('view_simplified_source.jsx', 'utf8');
    const SF = readFileSync('story_forge_source.jsx', 'utf8');
    const MATH = readFileSync('view_math_source.jsx', 'utf8');
    const FRAMES = readFileSync('view_sentence_frames_source.jsx', 'utf8');

    expect(BL).not.toMatch(/text-\[(?:9|10|11)px\]/);
    expect(BL).not.toContain('text-white/40');
    expect(BL).not.toContain('text-white/50');
    expect(BL).not.toContain('from-amber-500 to-orange-500');
    expect(BL).toContain('from-amber-700 to-orange-700');
    expect(BL).toContain("className: 'hidden sm:block text-center text-xs text-slate-200', 'data-bl-obs-shortcuts'");
    expect(BL).toContain("className: 'min-h-11 order-2 sm:order-none px-3 py-1.5 bg-white/10 text-white rounded-lg text-xs font-bold hover:bg-white/20'");
    expect(GL).toContain('className="fixed inset-0 z-[250]" onClick={closePhonics}');
    expect(GL).toContain('className="fixed z-[260] bg-white allo-popover-solid');
    expect(SIMP).not.toContain('text-[11px]');
    expect(SIMP).toContain('min-h-11 min-w-11 px-2.5 py-1 rounded border text-sm font-bold');
    expect(SF).not.toContain('text-[10px]');
    expect(MATH).toContain('data-math-next-unsolved="true"');
    expect(MATH).toContain('jumpToNextUnsolved');
    expect(FRAMES).toContain('data-scaffold-next-blank="true"');
    expect(FRAMES).toContain('jumpToNextScaffoldBlank');
    expect(FRAMES).toContain('data-scaffold-response-key={String(responseKey)}');
  });

  it('darkens white-on-500 CTA gradients and removes pixel-locked tiny text across core views and studios', () => {
    const gradRe = /(?:from|bg)-(?:amber|yellow|orange|lime|emerald|teal|cyan)-(?:400|500)\b[^"'\n]*text-white\b|text-white\b[^"'\n]*(?:from|bg)-(?:amber|yellow|orange|lime|emerald|teal|cyan)-(?:400|500)\b/;
    for (const file of ['behavior_lens_module.js', 'behavior_lens_learning_module.js', 'view_renderers_source.jsx']) {
      expect(readFileSync(file, 'utf8'), file).not.toMatch(gradRe);
    }
    const BLL = readFileSync('behavior_lens_learning_module.js', 'utf8');
    expect(BLL).not.toMatch(/text-white\/(?:40|50|60)\b/);

    for (const file of [
      'resource_clarity_footer_source.jsx',
      'view_info_modal_source.jsx',
      'view_quiz_source.jsx',
      'view_misc_modals_source.jsx',
      'view_header_source.jsx',
      'reading_library_module.js',
      'escape_room_module.js',
      'view_full_pack_run_source.jsx',
      'adventure_source.jsx',
      'view_adventure_source.jsx',
    ]) {
      expect(readFileSync(file, 'utf8'), file).not.toMatch(/text-\[(?:8|9|10|11)px\]/);
    }
    const EXP = readFileSync('view_export_preview_source.jsx', 'utf8');
    expect(EXP).not.toMatch(/text-\[(?:9|10|11)px\]/);
    expect(EXP).toContain('min-h-11 rounded-lg border border-amber-400 bg-white px-2.5 py-1 text-xs font-bold text-amber-950');
    const RCF = readFileSync('resource_clarity_footer_source.jsx', 'utf8');
    expect(RCF).not.toContain('text-slate-400');
    const NT = readFileSync('note_taking_templates_source.jsx', 'utf8');
    expect(NT).toContain('mt-1 min-h-11 inline-flex items-center text-xs font-semibold text-indigo-700');
  });

  it('fixes Word Sounds z-stacking/rem scaling, 5 STEM Lab dark-mode contrast tools, Socratic copy, and Inbox next-ungraded jump', () => {
    const WS = readFileSync('word_sounds_module.js', 'utf8');
    const WSS = readFileSync('word_sounds_setup_source.jsx', 'utf8');
    const SOC = readFileSync('view_socratic_chat_source.jsx', 'utf8');
    const INBOX = readFileSync('view_submission_inbox_source.jsx', 'utf8');

    expect(WS).toContain('ws-di-dialog fixed inset-0 z-[260]');
    expect(WS).toContain('word-sounds-root fixed inset-0 z-[270]');
    expect(WS).not.toContain('word-sounds-root fixed inset-0 z-50');
    expect(WS).not.toMatch(/text-\[(?:8|9|10|11)px\]/);
    expect(WSS).not.toMatch(/text-\[(?:8|9|10|11)px\]/);

    for (const tool of [
      'stem_lab/stem_tool_companionplanting.js',
      'stem_lab/stem_tool_coding.js',
      'stem_lab/stem_tool_aquarium.js',
      'stem_lab/stem_tool_solarsystem.js',
      'stem_lab/stem_tool_music.js',
    ]) {
      expect(readFileSync(tool, 'utf8'), tool).not.toMatch(/\btext-white\/(?:40|50|60)\b/);
    }

    expect(SOC).toContain('fixed z-[210]');
    expect(SOC).toContain('data-socratic-copy="true"');
    expect(SOC).toContain('tabIndex={0}');
    expect(INBOX).toContain("'data-inbox-next-ungraded': 'true'");
    expect(INBOX).toContain('jumpToNextUngraded');
  });

  it('raises 8 STEM Lab sub-dialogs to z-[260], adds consistent help links on role pages, and adds History card Audio badge + Export action', () => {
    for (const tool of [
      'stem_lab/stem_tool_birdlab.js',
      'stem_lab/stem_tool_cell.js',
      'stem_lab/stem_tool_coding.js',
      'stem_lab/stem_tool_ecosystem.js',
      'stem_lab/stem_tool_molecule.js',
      'stem_lab/stem_tool_solarsystem.js',
      'stem_lab/stem_tool_sourcebook.js',
      'stem_lab/stem_tool_universe.js',
    ]) {
      expect(readFileSync(tool, 'utf8'), tool).not.toMatch(/fixed inset-0[^"'\n]*z-\[?(?:40|50|60|70|80|90|100|120|150)\]?/);
    }
    for (const page of ['classrooms.html', 'families.html', 'school-leaders.html', 'without-ai.html', 'try.html']) {
      const html = readFileSync(page, 'utf8');
      expect(html, page).toContain('href="manuals.html"');
      expect(html, page).toContain('href="about.html"');
    }
    const HP = readFileSync('view_history_panel_source.jsx', 'utf8');
    const STN = readFileSync('view_sidebar_tabs_nav_source.jsx', 'utf8');
    expect(HP).toContain('data-history-item-has-audio="true"');
    expect(HP).toContain('data-history-item-export="true"');
    expect(HP).toContain("openExportPreview('print', [itemPublicId])");
    expect(STN).toContain('openExportPreview={openExportPreview}');
    expect(ANTI).toContain('openThroughlineForUnit, openExportPreview,');
    const PROMO = readFileSync('promo-discover.css', 'utf8');
    expect(PROMO).toContain('.frame { display:grid; place-items:center; min-width:0; max-width:100%; overflow:hidden;');
  });

  it('expands Fast Kokoro K-12 speech normalizer for times, temperatures, math operators, fractions, formulas, and Markdown with zero dropped digits', async () => {
    const kokoroSrc = readFileSync('kokoro_fast_tts_loader.js', 'utf8');
    const normMatch = kokoroSrc.match(/function normalizeK12SpeechText[\s\S]*?\n    \}/);
    const plxMatch = kokoroSrc.match(/\/\/ ── Pure-JS PLX2 lexicon[\s\S]*?return \{ parsePlx2 \};\n        \}\)\(\);/);
    const misakiMatch = kokoroSrc.match(/\/\/ ── Pure-JS misaki-lite[\s\S]*?return \{ useFullLexicon, g2p \};\n        \}\)\(\);/);
    const tokMatch = kokoroSrc.match(/\/\/ ── Phoneme tokenizer[\s\S]*?return \{ loadTokenizer, tokenize \};\n        \}\)\(\);/);
    expect(normMatch && plxMatch && misakiMatch && tokMatch).toBeTruthy();

    const unescapeTpl = (s) => s.replace(/\\\\/g, '\\').replace(/\\`/g, '`').replace(/\\\$/g, '$');
    const tts = new Function(
      `${normMatch[0]}\n${unescapeTpl(plxMatch[0])}\n${unescapeTpl(misakiMatch[0])}\n${unescapeTpl(tokMatch[0])}\nreturn { normalizeK12SpeechText, parsePlx2, useFullLexicon, g2p, loadTokenizer, tokenize };`
    )();
    const lexBuf = readFileSync('runtime_assets/tts/us.plx2');
    const tokJson = JSON.parse(readFileSync('runtime_assets/tts/tokenizer.json', 'utf8'));
    await tts.loadTokenizer(tokJson);
    const lex = tts.parsePlx2(new Uint8Array(lexBuf), { wasmBytes: null });
    tts.useFullLexicon(lex, { get: () => undefined, has: () => false, raw: () => undefined });

    const cases = [
      ['Class starts at 8:30 a.m. and ends at 2:15 p.m.', /8 30 a\.m\..*2 15 p\.m\./],
      ['Meet at 8:00 or 8:05.', /8 o'clock.*8 oh 5/],
      ['Water boils at 100°C or 212°F, and a right angle is 90°.', /100 degrees Celsius.*212 degrees Fahrenheit.*90 degrees/],
      ['Is 5 < 8 true, or is 8 > 5?', /Is 5 less than 8 true, or is 8 greater than 5\?/],
      ['Solve 10 - 4 = 6 and 10 − 4 = 6.', /10 minus 4 equals 6 and 10 minus 4 equals 6/],
      ['Mix 2 1/2 cups, 3/7 cup, and 5/4 cups.', /2 and one half.*three sevenths.*five fourths/],
      ['Area is π × r² and x ≈ 3.14, or ±5.', /pi times r squared.*is approximately 3\.14.*plus or minus 5/],
      ['Plants absorb CO2 and H₂O.', /C O 2 and H 2 O/],
      ['Use **bold** and *italic* text.', /Use bold and italic text\./],
      ['The class discusses scissors, assessments, and moss.', /class discusses scissors, assessments, and moss/],
      ['The sun - our nearest star - shines.', /The sun - our nearest star - shines\./],
    ];
    for (const [input, expectedNorm] of cases) {
      const norm = tts.normalizeK12SpeechText(input);
      expect(norm, input).toMatch(expectedNorm);
      const ps = await tts.g2p(norm);
      expect(ps, input).not.toMatch(/[0-9<>−°π≈±*]/);
      const ids = tts.tokenize(ps);
      expect(ids.length, input).toBeGreaterThan(2);
    }
  });

  it('themes Submission Inbox for Dark/High-Contrast/Reading themes with 44px grading pills and enforces Ctrl+P print hygiene', () => {
    const INBOX = readFileSync('view_submission_inbox_source.jsx', 'utf8');
    expect(INBOX).toContain("'data-si-allosheet-dialog': 'true'");
    expect(INBOX).toContain(':is(.theme-dark,html.dark,[data-reading-theme="dark"]) :is([data-si-dialog],[data-si-allosheet-dialog])');
    expect(INBOX).toContain(':is(.theme-contrast,[data-reading-theme="highContrast"]) :is([data-si-dialog],[data-si-allosheet-dialog])');
    expect(INBOX).toContain("className: 'no-print'");
    expect(INBOX).not.toContain("padding: '3px 9px'");

    const STYLES = readFileSync('app_styles_source.jsx', 'utf8');
    expect(STYLES).toContain('[data-audio-saved-guide]');
    expect(STYLES).toContain('[data-math-progress-nav]');
    expect(STYLES).toContain('[data-student-join-panel]');
    expect(STYLES).toContain('[data-live-session-dock]');
    expect(STYLES).toContain('[data-si-dialog]');

    expect(readFileSync('allobot_source.jsx', 'utf8')).toContain('fixed z-[190] no-print print:hidden');
    expect(readFileSync('view_live_session_dock_source.jsx', 'utf8')).toContain('data-live-session-dock="true"');
    expect(readFileSync('view_live_session_dock_source.jsx', 'utf8')).toContain('className="no-print print:hidden"');
    expect(readFileSync('view_math_source.jsx', 'utf8')).toContain('data-math-progress-nav="true" data-math-progress-bar="true" className="no-print print:hidden');
    expect(readFileSync('view_dbq_source.jsx', 'utf8')).toContain('data-dbq-next-step="true" onClick={jumpToNextDbqStep} className="no-print print:hidden');
    expect(readFileSync('view_quiz_source.jsx', 'utf8')).toContain('className="no-print print:hidden sticky top-2 z-20');
    expect(readFileSync('view_sentence_frames_source.jsx', 'utf8')).toContain('data-frames-progress="true" role="status" aria-live="polite" aria-atomic="true" className="no-print print:hidden');
    expect(readFileSync('view_simplified_source.jsx', 'utf8')).toContain('data-audio-saved-guide="true"\n                className="no-print print:hidden');
  });

  it('respects prefers-reduced-motion scrolling, installs global modal Tab containment, and upgrades Student Join paste, offline clarity, RTL, cues, and targets', () => {
    const CMD = readFileSync('allo_command_context_source.js', 'utf8');
    expect(CMD).not.toMatch(/behavior:\s*['"]smooth['"]/);
    expect(CMD).toContain('behavior: _alloScrollBehavior()');

    expect(ANTI).toContain('window.__alloModalTabNetInstalled');
    expect(ANTI).toContain('window.__alloScrollBehavior');
    expect(ANTI).not.toMatch(/behavior:\s*['"]smooth['"]/);
    expect(ANTI).not.toMatch(/\belse\s+alert\(/);
    expect(ANTI).toContain('min-h-11 inline-flex items-center gap-1.5 bg-rose-700 hover:bg-rose-800');

    const SA = readFileSync('student_analytics_module.js', 'utf8');
    expect(SA).toContain('window.__alloHooks.useFocusTrap(sheetRef, true)');
    expect(SA).toContain("'data-reading-theme': readingTheme");

    const AC = readFileSync('anchor_charts_source.jsx', 'utf8');
    expect(AC).toContain('@media (prefers-reduced-motion:reduce)');

    // Student Join smart URL/text paste + offline notice + RTL
    const SJP = readFileSync('view_student_join_panel_source.jsx', 'utf8');
    const normFnMatch = SJP.match(/const normalizeJoinCode = [\s\S]*?\n\};/);
    expect(normFnMatch).toBeTruthy();
    const normalizeJoinCode = new Function(`${normFnMatch[0]}; return normalizeJoinCode;`)();
    expect(normalizeJoinCode('https://alloflow.dev/app/?join=K7M2P')).toBe('K7M2P');
    expect(normalizeJoinCode('https://alloflow.dev/app/#join=ab12c')).toBe('AB12C');
    expect(normalizeJoinCode('Class code: K7M2P')).toBe('K7M2P');
    expect(normalizeJoinCode('Class code: APPLE')).toBe('APPLE');
    expect(normalizeJoinCode('k7-m2p')).toBe('K7M2P');
    expect(SJP).toContain('data-student-join-offline="true"');
    expect(SJP).toContain('no-print print:hidden');
    expect(SJP).not.toContain('text-left');
    expect(SJP).not.toContain('right-1.5');

    // Final RTL stragglers cleaned
    expect(readFileSync('note_taking_templates_source.jsx', 'utf8')).not.toContain('pr-9');
    expect(readFileSync('note_taking_templates_source.jsx', 'utf8')).not.toContain('-mr-1');
    expect(readFileSync('view_simplified_source.jsx', 'utf8')).not.toContain('ml-auto');

    // First-run help-tip contrast + cue deferral
    const HDR = readFileSync('view_header_source.jsx', 'utf8');
    expect(HDR).toContain('!lessonMapMode');
    expect(HDR).toContain('bg-indigo-900');

    // Canvas-safe dialog guards & public HTML target sizing
    expect(readFileSync('adventure_offline_source.jsx', 'utf8')).toContain('!(window.__isCanvasEnv || window._isCanvasEnv)');
    expect(readFileSync('view_export_preview_source.jsx', 'utf8')).toContain('!(typeof window !== \'undefined\' && (window.__isCanvasEnv || window._isCanvasEnv))');
    expect(readFileSync('promo-guides.css', 'utf8')).toContain('min-width:24px; min-height:24px');
    expect(readFileSync('manuals.css', 'utf8')).toContain('min-height: 44px;');
    expect(readFileSync('promo-home.css', 'utf8')).toContain('.hero-proof a');
  });

  it('unifies K-12 English speech normalization across Full Kokoro/Piper, adds roving arrow keys to final 3 tablists, upgrades standalone HTML exports, and adds context shortcuts + quota guardrails', () => {
    // 1. tts_source.jsx K-12 English normalizer preserves non-English while handling English math/times/temps
    const TTS = readFileSync('tts_source.jsx', 'utf8');
    const cleanMatch = TTS.match(/const cleanTextForLocalTTS = \(raw, lang\) => \{[\s\S]*?\n    \};/);
    expect(cleanMatch).toBeTruthy();
    const cleanTextForLocalTTS = new Function(`${cleanMatch[0]}; return cleanTextForLocalTTS;`)();
    expect(cleanTextForLocalTTS('Class starts at 8:30 a.m. and boils at 100°C.', 'en')).toBe('Class starts at 8 30 a.m. and boils at 100 degrees Celsius.');
    expect(cleanTextForLocalTTS('Is 5 < 8 true? Solve 10 − 4 = 6 and mix 2 1/2 cups of CO2.', 'en')).toContain('Is 5 less than 8 true?');
    expect(cleanTextForLocalTTS('Is 5 < 8 true? Solve 10 − 4 = 6 and mix 2 1/2 cups of CO2.', 'en')).toContain('10 minus 4 equals 6');
    expect(cleanTextForLocalTTS('Is 5 < 8 true? Solve 10 − 4 = 6 and mix 2 1/2 cups of CO2.', 'en')).toContain('2 and one half cups of C O 2');
    expect(cleanTextForLocalTTS('Use **bold** and *italic* text.', 'es')).toBe('Use bold and italic text.');
    expect(cleanTextForLocalTTS('El agua hierve a 100°C y 5 < 8.', 'es')).not.toContain('degrees Celsius');
    expect(cleanTextForLocalTTS('El agua hierve a 100°C y 5 < 8.', 'es')).not.toContain('less than');

    // 2. Final 3 tablists support ArrowLeft/ArrowRight/Home/End roving focus
    for (const f of ['student_analytics_module.js', 'error_reporter_module.js', 'view_gemini_bridge_source.jsx']) {
      const txt = readFileSync(f, 'utf8');
      expect(txt, f).toContain('ArrowRight');
      expect(txt, f).toContain('ArrowLeft');
      expect(txt, f).toContain("'Home'");
      expect(txt, f).toContain("'End'");
    }

    // 3. Standalone student HTML exports include skip link, <main>, and AA headings
    const EXP = readFileSync('export_source.jsx', 'utf8');
    expect(EXP).toContain('<a href="#main-content" class="skip-link">Skip to reading</a>');
    expect(EXP).toContain('<main id="main-content" tabindex="-1">');
    expect(EXP).toContain('<h2 class="log-heading">');
    expect(EXP).toContain('.log-heading { text-align: center; text-transform: uppercase; letter-spacing: 2px; color: #334155;');
    expect(EXP).not.toContain('color: #7f8c8d');

    // 4. Context-aware KeyboardShortcutsModal + quota-aware storage helper
    const MM = readFileSync('view_misc_modals_source.jsx', 'utf8');
    expect(MM).toContain('function KeyboardShortcutsModal({ isOpen, onClose, theme = \'light\', activeView = \'\', t })');
    expect(MM).toContain('data-shortcuts-context-group={contextGroup.id}');
    expect(ANTI).toContain('activeView,\n        t,\n      })}');
    expect(ANTI).toContain('window.__alloSafeSetItem = safeSetItem;');
    expect(ANTI).toContain("e.name === 'QuotaExceededError'");
    for (const f of [
      'live_share_source.jsx',
      'view_history_panel_source.jsx',
      'admin_hub_source.jsx',
      'school_rewards_source.jsx',
      'reading_library_module.js',
      'teacher_source.jsx',
      'view_glossary_source.jsx',
      'view_lesson_plan_source.jsx',
      'view_lesson_map_source.jsx',
      'view_educator_hub_modal_source.jsx',
      'view_export_preview_source.jsx',
    ]) {
      expect(readFileSync(f, 'utf8'), f).toContain('__alloSafeSetItem');
    }
  });

  it('normalizes English browser speechSynthesis utterances inside alloGatedSpeak and clears final px-text, RTL, and header CTA stragglers', () => {
    const normMatch = ANTI.match(/const _alloNormalizeEnglishSpeechText = \(rawText\) => \{[\s\S]*?\n\};/);
    expect(normMatch).toBeTruthy();
    const norm = new Function(`${normMatch[0]}; return _alloNormalizeEnglishSpeechText;`)();
    expect(norm('Class starts at 8:30 a.m. and boils at 100°C.')).toBe('Class starts at 8 30 a.m. and boils at 100 degrees Celsius.');
    expect(norm('Is 5 < 8 true? Solve 10 − 4 = 6 and mix 2 1/2 cups of CO2.')).toContain('Is 5 less than 8 true?');
    expect(norm('Is 5 < 8 true? Solve 10 − 4 = 6 and mix 2 1/2 cups of CO2.')).toContain('10 minus 4 equals 6');
    expect(norm('Is 5 < 8 true? Solve 10 − 4 = 6 and mix 2 1/2 cups of CO2.')).toContain('2 and one half cups of C O 2');
    expect(norm('The class discusses scissors, assessments, and moss.')).toBe('The class discusses scissors, assessments, and moss.');
    expect(ANTI).toContain('window.__alloNormalizeEnglishSpeechText = _alloNormalizeEnglishSpeechText;');
    expect(ANTI).toContain('utterance.__alloSpeechNormalized = true;');
    expect(ANTI).not.toMatch(/text-\[(?:8|9|10|11)px\]/);
    expect(ANTI).toContain('no-print print:hidden fixed bottom-4 start-4 z-[1000]');
    expect(readFileSync('remediation_modules/view/05_pdf_audit_view_core.jsx', 'utf8')).not.toMatch(/text-\[(?:8|9|10|11)px\]/);
    expect(readFileSync('view_header_source.jsx', 'utf8')).toContain('bg-emerald-700/85 px-3 text-xs font-black text-white hover:bg-emerald-700');
    expect(readFileSync('view_lesson_map_source.jsx', 'utf8')).toContain('overflow-y-auto pe-0.5');
    expect(readFileSync('view_lesson_map_source.jsx', 'utf8')).not.toContain('overflow-y-auto pr-0.5');
  });
});
