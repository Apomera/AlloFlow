// Canonical application style component extracted from AlloFlowANTI.txt.
// Runtime typography values remain props; the large CSS payload is CDN-cacheable.
// Opacity variants (bg-indigo-50/60, bg-purple-100/95) are their own classes, so the
// exact-name reading-theme list below never cleared them: Cornell/notes cards, teacher
// comments and concept-sort rows stayed light while dark themes forced light text.
// Word-start matches only, so a hover:-only variant cannot clear a solid chip at rest.
const READING_THEME_TINT_VARIANTS = ['slate', 'gray', 'stone', 'zinc', 'neutral', 'red', 'orange', 'amber', 'yellow', 'lime', 'green', 'emerald', 'teal', 'cyan', 'sky', 'blue', 'indigo', 'violet', 'purple', 'fuchsia', 'pink', 'rose']
  .flatMap(family => ['50', '100'].flatMap(shade => ['[class^="bg-', '[class*=" bg-'].map(start =>
    '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) ' + start + family + '-' + shade + '/"]')))
  .join(',\n        ');
// Several screens repaint every coloured card slate in dark mode, so one long list of cards lost all
// its colour. Inside those screens a card keeps the hue its class names, as a deep tint. No tint is
// lighter than that slate (#1e293b), so light text reads at least as well as it did there.
// The unused id in each selector outranks those screens' long :not() chains.
const DARK_TINTS = {
  red: ['#450a0a', '#dc2626', '#fca5a5'], orange: ['#3b1a0b', '#c2560c', '#fdba74'], amber: ['#451a03', '#b45309', '#fcd34d'],
  yellow: ['#422006', '#a16207', '#fde047'], lime: ['#1a2e05', '#4d7c0f', '#bef264'], green: ['#052e16', '#15803d', '#86efac'],
  emerald: ['#022c22', '#059669', '#6ee7b7'], teal: ['#042c2b', '#0d9488', '#5eead4'], cyan: ['#072c3b', '#0891b2', '#67e8f9'],
  sky: ['#082943', '#0284c7', '#7dd3fc'], blue: ['#172554', '#3b82f6', '#93c5fd'], indigo: ['#1e1b4b', '#6366f1', '#a5b4fc'],
  violet: ['#2e1065', '#8b5cf6', '#c4b5fd'], purple: ['#3b0764', '#a855f7', '#d8b4fe'], fuchsia: ['#4a044e', '#c026d3', '#f0abfc'],
  pink: ['#500724', '#db2777', '#f9a8d4'], rose: ['#400a1f', '#e8557a', '#fda4af'],
};
const DARK_TINT_SCOPES = ['admin-hub', 'classroom-image-picker', 'alt-text-field', 'behavior-lens-learning', 'image-asset-editor', 'image-asset-picker',
  'onboarding-coach', 'persona-ui', 'quickstart-wizard', 'analysis-view', 'assignment-center', 'canvas-recovery-dialog', 'cold-path-surface', 'dbq-view',
  'directions-composer', 'directions-result', 'educator-hub-modal', 'end-session-preview', 'faq-view', 'full-pack-run', 'hints-modal', 'image-view',
  'learning-hub-modal', 'lesson-plan', 'teaching-script-plan', 'spoken-directions', 'live-session-dock', 'math-view', 'outline-view', 'persona-chat-dialog',
  'persona-role-swap', 'persona-workspace', 'project-settings', 'session-modal', 'socratic-chat', 'study-timer-modal', 'timeline-view', 'video-library',
  'video-ref-player', 'visual-supports-modal'].map(name => '[data-' + name + ']')
  .concat('[data-sentence-frames-view]', '[data-help-key="concept_sort_panel"]', '[data-help-key="brainstorm_panel"]', '.curriculum-audit-report', '#ui-roster-strip', '[data-note-taking-dialog="true"],[data-help-key="cornell_notes_panel"],[data-help-key="lab_report_panel"],[data-help-key="reading_response_panel"],[data-help-key="double_entry_panel"],[data-help-key="guided_notes_panel"],[data-help-key="qanda_panel"]').join(',');
const DARK_TINT_CLASSES = hue => ['50', '100', '200'].flatMap(shade => ['bg', 'from'].flatMap(kind => {
  const name = kind + '-' + hue + '-' + shade;
  return ['[class~="' + name + '"]', '[class^="' + name + '/"]', '[class*=" ' + name + '/"]'];
})).join(',');
const DARK_TINT_TEXT = hue => ['600', '700', '800', '900', '950'].map(shade => '[class~="text-' + hue + '-' + shade + '"]').join(',');
// Dots, bars and connecting lines: no text inside, so they can keep a bright colour.
const DARK_TINT_MARKS = hue => ['300', '400', '500', '600', '700'].map(shade => '[class~="bg-' + hue + '-' + shade + '"]').join(',');
const DARK_TINT_HUES = Object.keys(DARK_TINTS);
const DARK_TINT_CSS = '@media screen {\n' + DARK_TINT_HUES.map(hue =>
  ':where(' + DARK_TINT_CLASSES(hue) + ',' + DARK_TINT_MARKS(hue) + '){--allo-dark-tint:' + DARK_TINTS[hue][0] + ';--allo-dark-edge:' + DARK_TINTS[hue][1] + ';}\n' +
  ':where(h1,h2,h3,h4,h5,h6):where(' + DARK_TINT_TEXT(hue) + '){--allo-dark-ink:' + DARK_TINTS[hue][2] + ';}\n').join('') +
  // Dark app theme or dark reading theme, but not inside a light reading theme or high contrast.
  [[DARK_TINT_HUES.map(DARK_TINT_CLASSES).join(','), ':not(:where(button:not([data-hub-launch]),:disabled,input,select,textarea,a,[role="button"],[aria-disabled="true"]))', 'background-color:var(--allo-dark-tint) !important;background-image:none !important;border-color:var(--allo-dark-edge) !important;'],
    [DARK_TINT_HUES.map(DARK_TINT_MARKS).join(','), ':empty:where(div,span)', 'background-color:var(--allo-dark-edge) !important;'],
    [DARK_TINT_HUES.map(DARK_TINT_TEXT).join(','), ':is(h1,h2,h3,h4,h5,h6)', 'color:var(--allo-dark-ink) !important;']].map(([match, only, body]) =>
    ':is(.theme-dark,[data-reading-theme="dark"],#allo-dark-tint) :is(' + DARK_TINT_SCOPES + ') :is(' + match + ')' + only +
    ':not(:where(.theme-contrast *,.allo-rt-light *,[data-reading-theme]:not([data-reading-theme=""],[data-reading-theme="default"],[data-reading-theme="dark"]) *))' +
    '{' + body + '}').join('\n') + '\n}';
// Static application styles are hoisted into a zero-prop memoized component so
// changing typography sliders (baseFontSize, lineHeight, letterSpacing) or
// disableAnimations never re-allocates or re-parses the ~320 KB static sheets.
const AppStylesStatic = React.memo(() => (
  <>
      {/* WCAG 2.3.1: Respect OS-level reduced motion preference as CSS safety net */}
      <style>{`
        @media (prefers-reduced-motion: reduce) {
          .animate-pulse, .animate-bounce, .animate-spin, .animate-ping {
            animation: none !important;
          }
          * {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>
      <style>{`
        @media screen { .theme-contrast .bg-yellow-200,
        .theme-contrast .bg-yellow-300,
        .theme-contrast .bg-yellow-400 {
            background-color: #FFFF00 !important;
            color: #000000 !important;
            border: 2px solid #FFFFFF !important;
        } }
      `}</style>
      {/* Layout fix — right-edge blank band / "header reaches further right
          than the workspace". The app header (view_header_module) carries
          Tailwind's `min-w-max`, which floors its width at its full, NON-wrapping
          content width (the whole toolbar). In a narrow Canvas iframe that is
          wider than the frame, so the header forces the DOCUMENT wider than the
          viewport while <main> stays at w-full (= viewport) — the header ends up
          further right than the panel and a blank strip opens on the right (plus
          a horizontal scrollbar). The header's inner controls already use
          flex-wrap, so dropping the min-width floor lets it wrap to the frame
          instead of forcing overflow; header and workspace then share the same
          right edge. Scoped to `header.min-w-max` so nothing else is touched. */}
      <style>{`
        header.min-w-max { min-width: 0 !important; }
        .prose.max-w-none { max-width: none !important; width: 100%; }
      `}</style>
      <style data-docsuite-theme="v1">{`
/* ── Scoped theme remaps (GENERATED — do not hand-edit) ──
 * Source of truth: dev-tools/gen_docsuite_theme.cjs (re-apply via
 * dev-tools/_apply_docsuite_theme.cjs when any scanned file gains new
 * color utilities). Contrast matrix + drift enforced by
 * tests/docsuite_theme_contrast.test.js.
 * Scope class .allo-docsuite covers: docsuite (PDF remediation + Document Hub modals); selsuite (4 Tailwind SEL tools); appsuite (main-content artifact views + sidebar); opt-in (tools that put the scope class on their own root);
 * plus the main-content JSX region of ANTI. Union 1399 tokens,
 * plus 715 state-variant tokens (hover/focus/active/
 * group-hover/...) which the base selectors cannot reach.
 * NOT remapped (20): responsive and pseudo-element
 * variants — list them with: node dev-tools/gen_docsuite_theme.cjs --unsupported
 * (No backticks in this header: the whole block is pasted INTO a JSX template
 * literal, so one would end the literal and break the AppStyles module.) */
@media screen {
.theme-dark .allo-docsuite { color-scheme: dark; }
.theme-dark .allo-docsuite input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),
.theme-dark .allo-docsuite textarea,
.theme-dark .allo-docsuite select {
  background-color:#1e293b;
  color:#e2e8f0;
  border-color:#334155;
}
.theme-contrast .allo-docsuite { color-scheme: dark; }
.theme-contrast .allo-docsuite input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),
.theme-contrast .allo-docsuite textarea,
.theme-contrast .allo-docsuite select {
  background-color:#000000 !important;
  color:#ffff00 !important;
  border-color:#ffff00 !important;
}
.theme-contrast .allo-docsuite button {
  color:#00ff00 !important;
  border-color:#00ff00 !important;
}
.theme-contrast .allo-docsuite [class*="bg-gradient"] {
  background-image:none !important;
  background-color:#000000 !important;
}
.theme-dark .allo-docsuite .ring-sky-300, .theme-dark .allo-docsuite .ring-sky-400, .theme-dark .allo-docsuite .ring-sky-500, .theme-dark .allo-docsuite [class~="ring-sky-500/20"], .theme-dark .allo-docsuite .ring-sky-600, .theme-dark .allo-docsuite [class~="ring-sky-600/30"] { --tw-ring-color:#0369a1 !important; }
.theme-dark .allo-docsuite .ring-emerald-200, .theme-dark .allo-docsuite .ring-emerald-300, .theme-dark .allo-docsuite .ring-emerald-400, .theme-dark .allo-docsuite .ring-emerald-500, .theme-dark .allo-docsuite [class~="ring-emerald-500/20"], .theme-dark .allo-docsuite .ring-emerald-600 { --tw-ring-color:#047857 !important; }
.theme-dark .allo-docsuite .ring-cyan-200, .theme-dark .allo-docsuite .ring-cyan-300, .theme-dark .allo-docsuite .ring-cyan-400, .theme-dark .allo-docsuite [class~="ring-cyan-400/50"], .theme-dark .allo-docsuite .ring-cyan-500, .theme-dark .allo-docsuite [class~="ring-cyan-500/20"], .theme-dark .allo-docsuite .ring-cyan-600 { --tw-ring-color:#0e7490 !important; }
.theme-dark .allo-docsuite .ring-teal-100, .theme-dark .allo-docsuite .ring-teal-200, .theme-dark .allo-docsuite .ring-teal-300, .theme-dark .allo-docsuite .ring-teal-400, .theme-dark .allo-docsuite .ring-teal-500, .theme-dark .allo-docsuite [class~="ring-teal-500/20"], .theme-dark .allo-docsuite [class~="ring-teal-500/30"], .theme-dark .allo-docsuite .ring-teal-600 { --tw-ring-color:#0f766e !important; }
.theme-dark .allo-docsuite .ring-green-200, .theme-dark .allo-docsuite .ring-green-300, .theme-dark .allo-docsuite .ring-green-400, .theme-dark .allo-docsuite .ring-green-500, .theme-dark .allo-docsuite .ring-green-600 { --tw-ring-color:#15803d !important; }
.theme-dark .allo-docsuite .ring-blue-200, .theme-dark .allo-docsuite .ring-blue-300, .theme-dark .allo-docsuite .ring-blue-400, .theme-dark .allo-docsuite .ring-blue-500, .theme-dark .allo-docsuite [class~="ring-blue-500/20"], .theme-dark .allo-docsuite [class~="ring-blue-500/30"], .theme-dark .allo-docsuite .ring-blue-600 { --tw-ring-color:#1d4ed8 !important; }
.theme-dark .allo-docsuite .ring-indigo-100, .theme-dark .allo-docsuite .ring-indigo-200, .theme-dark .allo-docsuite [class~="ring-indigo-200/60"], .theme-dark .allo-docsuite .ring-indigo-300, .theme-dark .allo-docsuite [class~="ring-indigo-300/80"], .theme-dark .allo-docsuite .ring-indigo-400, .theme-dark .allo-docsuite [class~="ring-indigo-400/50"], .theme-dark .allo-docsuite [class~="ring-indigo-400/70"], .theme-dark .allo-docsuite .ring-indigo-50, .theme-dark .allo-docsuite .ring-indigo-500, .theme-dark .allo-docsuite [class~="ring-indigo-500/20"], .theme-dark .allo-docsuite [class~="ring-indigo-500/25"], .theme-dark .allo-docsuite [class~="ring-indigo-500/30"], .theme-dark .allo-docsuite [class~="ring-indigo-500/40"], .theme-dark .allo-docsuite .ring-indigo-600, .theme-dark .allo-docsuite [class~="ring-indigo-600/20"], .theme-dark .allo-docsuite [class~="ring-indigo-600/40"] { --tw-ring-color:#4338ca !important; }
.theme-dark .allo-docsuite .ring-slate-200, .theme-dark .allo-docsuite .ring-slate-300, .theme-dark .allo-docsuite .ring-slate-400, .theme-dark .allo-docsuite .ring-slate-500, .theme-dark .allo-docsuite .ring-slate-600, .theme-dark .allo-docsuite .ring-slate-700 { --tw-ring-color:#475569 !important; }
.theme-dark .allo-docsuite .ring-violet-200, .theme-dark .allo-docsuite .ring-violet-300, .theme-dark .allo-docsuite .ring-violet-400, .theme-dark .allo-docsuite [class~="ring-violet-400/40"], .theme-dark .allo-docsuite .ring-violet-500, .theme-dark .allo-docsuite [class~="ring-violet-500/20"], .theme-dark .allo-docsuite .ring-violet-600 { --tw-ring-color:#6d28d9 !important; }
.theme-dark .allo-docsuite .ring-purple-100, .theme-dark .allo-docsuite .ring-purple-200, .theme-dark .allo-docsuite .ring-purple-300, .theme-dark .allo-docsuite .ring-purple-400, .theme-dark .allo-docsuite .ring-purple-500, .theme-dark .allo-docsuite [class~="ring-purple-500/30"], .theme-dark .allo-docsuite .ring-purple-600 { --tw-ring-color:#7e22ce !important; }
.theme-dark .allo-docsuite .ring-yellow-100, .theme-dark .allo-docsuite .ring-yellow-200, .theme-dark .allo-docsuite .ring-yellow-300, .theme-dark .allo-docsuite .ring-yellow-400, .theme-dark .allo-docsuite [class~="ring-yellow-400/40"], .theme-dark .allo-docsuite [class~="ring-yellow-400/50"], .theme-dark .allo-docsuite .ring-yellow-500, .theme-dark .allo-docsuite .ring-yellow-600 { --tw-ring-color:#a16207 !important; }
.theme-dark .allo-docsuite .ring-fuchsia-200, .theme-dark .allo-docsuite .ring-fuchsia-300, .theme-dark .allo-docsuite .ring-fuchsia-400, .theme-dark .allo-docsuite .ring-fuchsia-500, .theme-dark .allo-docsuite .ring-fuchsia-600 { --tw-ring-color:#a21caf !important; }
.theme-dark .allo-docsuite .ring-amber-100, .theme-dark .allo-docsuite .ring-amber-200, .theme-dark .allo-docsuite .ring-amber-300, .theme-dark .allo-docsuite [class~="ring-amber-300/30"], .theme-dark .allo-docsuite .ring-amber-400, .theme-dark .allo-docsuite .ring-amber-500, .theme-dark .allo-docsuite [class~="ring-amber-500/20"], .theme-dark .allo-docsuite .ring-amber-600 { --tw-ring-color:#b45309 !important; }
.theme-dark .allo-docsuite .ring-red-200, .theme-dark .allo-docsuite .ring-red-300, .theme-dark .allo-docsuite [class~="ring-red-300/30"], .theme-dark .allo-docsuite .ring-red-400, .theme-dark .allo-docsuite .ring-red-500, .theme-dark .allo-docsuite .ring-red-600 { --tw-ring-color:#b91c1c !important; }
.theme-dark .allo-docsuite .ring-rose-200, .theme-dark .allo-docsuite .ring-rose-300, .theme-dark .allo-docsuite .ring-rose-400, .theme-dark .allo-docsuite .ring-rose-500, .theme-dark .allo-docsuite [class~="ring-rose-500/20"], .theme-dark .allo-docsuite .ring-rose-600 { --tw-ring-color:#be123c !important; }
.theme-dark .allo-docsuite .ring-pink-300, .theme-dark .allo-docsuite .ring-pink-400, .theme-dark .allo-docsuite .ring-pink-600 { --tw-ring-color:#be185d !important; }
.theme-dark .allo-docsuite .ring-orange-300, .theme-dark .allo-docsuite .ring-orange-400, .theme-dark .allo-docsuite .ring-orange-500, .theme-dark .allo-docsuite [class~="ring-orange-500/20"], .theme-dark .allo-docsuite .ring-orange-600 { --tw-ring-color:#c2410c !important; }
.theme-dark .allo-docsuite .bg-emerald-100, .theme-dark .allo-docsuite [class~="bg-emerald-100/60"], .theme-dark .allo-docsuite [class~="bg-emerald-100/70"], .theme-dark .allo-docsuite .bg-emerald-200, .theme-dark .allo-docsuite [class~="bg-emerald-200/80"], .theme-dark .allo-docsuite .bg-emerald-300, .theme-dark .allo-docsuite .bg-emerald-50, .theme-dark .allo-docsuite [class~="bg-emerald-50/30"], .theme-dark .allo-docsuite [class~="bg-emerald-50/40"], .theme-dark .allo-docsuite [class~="bg-emerald-50/50"], .theme-dark .allo-docsuite [class~="bg-emerald-50/60"], .theme-dark .allo-docsuite [class~="bg-emerald-50/70"], .theme-dark .allo-docsuite [class~="bg-emerald-50/80"], .theme-dark .allo-docsuite [class~="bg-emerald-50/90"], .theme-dark .allo-docsuite [class~="bg-emerald-50/95"] { background-color:#022c22 !important; }
.theme-dark .allo-docsuite .bg-teal-100, .theme-dark .allo-docsuite [class~="bg-teal-100/70"], .theme-dark .allo-docsuite .bg-teal-200, .theme-dark .allo-docsuite [class~="bg-teal-200/60"], .theme-dark .allo-docsuite [class~="bg-teal-200/80"], .theme-dark .allo-docsuite .bg-teal-300, .theme-dark .allo-docsuite .bg-teal-50, .theme-dark .allo-docsuite [class~="bg-teal-50/30"], .theme-dark .allo-docsuite [class~="bg-teal-50/40"], .theme-dark .allo-docsuite [class~="bg-teal-50/50"], .theme-dark .allo-docsuite [class~="bg-teal-50/60"], .theme-dark .allo-docsuite [class~="bg-teal-50/70"], .theme-dark .allo-docsuite [class~="bg-teal-50/80"], .theme-dark .allo-docsuite [class~="bg-teal-50/90"] { background-color:#042f2e !important; }
.theme-dark .allo-docsuite .bg-green-100, .theme-dark .allo-docsuite .bg-green-200, .theme-dark .allo-docsuite .bg-green-300, .theme-dark .allo-docsuite .bg-green-50, .theme-dark .allo-docsuite [class~="bg-green-50/30"], .theme-dark .allo-docsuite [class~="bg-green-50/50"], .theme-dark .allo-docsuite [class~="bg-green-50/70"] { background-color:#052e16 !important; }
.theme-dark .allo-docsuite .bg-sky-100, .theme-dark .allo-docsuite [class~="bg-sky-100/70"], .theme-dark .allo-docsuite [class~="bg-sky-100/80"], .theme-dark .allo-docsuite .bg-sky-200, .theme-dark .allo-docsuite .bg-sky-50, .theme-dark .allo-docsuite [class~="bg-sky-50/40"], .theme-dark .allo-docsuite [class~="bg-sky-50/50"], .theme-dark .allo-docsuite [class~="bg-sky-50/60"], .theme-dark .allo-docsuite [class~="bg-sky-50/70"], .theme-dark .allo-docsuite [class~="bg-sky-50/90"] { background-color:#082f49 !important; }
.theme-dark .allo-docsuite .bg-cyan-100, .theme-dark .allo-docsuite [class~="bg-cyan-100/80"], .theme-dark .allo-docsuite .bg-cyan-200, .theme-dark .allo-docsuite [class~="bg-cyan-200/60"], .theme-dark .allo-docsuite [class~="bg-cyan-200/80"], .theme-dark .allo-docsuite .bg-cyan-50, .theme-dark .allo-docsuite [class~="bg-cyan-50/60"], .theme-dark .allo-docsuite [class~="bg-cyan-50/70"], .theme-dark .allo-docsuite [class~="bg-cyan-50/80"] { background-color:#083344 !important; }
.theme-dark .allo-docsuite .bg-slate, .theme-dark .allo-docsuite .bg-slate-50, .theme-dark .allo-docsuite [class~="bg-slate-50/30"], .theme-dark .allo-docsuite [class~="bg-slate-50/50"], .theme-dark .allo-docsuite [class~="bg-slate-50/60"], .theme-dark .allo-docsuite [class~="bg-slate-50/70"], .theme-dark .allo-docsuite [class~="bg-slate-50/80"], .theme-dark .allo-docsuite [class~="bg-slate-50/90"], .theme-dark .allo-docsuite .bg-stone-50 { background-color:#0f172a !important; }
.theme-dark .allo-docsuite .bg-blue-100, .theme-dark .allo-docsuite [class~="bg-blue-100/50"], .theme-dark .allo-docsuite [class~="bg-blue-100/95"], .theme-dark .allo-docsuite .bg-blue-200, .theme-dark .allo-docsuite [class~="bg-blue-200/30"], .theme-dark .allo-docsuite [class~="bg-blue-200/60"], .theme-dark .allo-docsuite [class~="bg-blue-200/80"], .theme-dark .allo-docsuite .bg-blue-300, .theme-dark .allo-docsuite .bg-blue-50, .theme-dark .allo-docsuite [class~="bg-blue-50/40"], .theme-dark .allo-docsuite [class~="bg-blue-50/50"], .theme-dark .allo-docsuite [class~="bg-blue-50/60"], .theme-dark .allo-docsuite [class~="bg-blue-50/95"] { background-color:#172554 !important; }
.theme-dark .allo-docsuite .bg-lime-50 { background-color:#1a2e05 !important; }
.theme-dark .allo-docsuite .bg-indigo-100, .theme-dark .allo-docsuite [class~="bg-indigo-100/30"], .theme-dark .allo-docsuite [class~="bg-indigo-100/60"], .theme-dark .allo-docsuite [class~="bg-indigo-100/70"], .theme-dark .allo-docsuite [class~="bg-indigo-100/80"], .theme-dark .allo-docsuite .bg-indigo-200, .theme-dark .allo-docsuite [class~="bg-indigo-200/20"], .theme-dark .allo-docsuite [class~="bg-indigo-200/50"], .theme-dark .allo-docsuite [class~="bg-indigo-200/60"], .theme-dark .allo-docsuite [class~="bg-indigo-200/70"], .theme-dark .allo-docsuite [class~="bg-indigo-200/80"], .theme-dark .allo-docsuite .bg-indigo-300, .theme-dark .allo-docsuite .bg-indigo-50, .theme-dark .allo-docsuite [class~="bg-indigo-50/20"], .theme-dark .allo-docsuite [class~="bg-indigo-50/30"], .theme-dark .allo-docsuite [class~="bg-indigo-50/40"], .theme-dark .allo-docsuite [class~="bg-indigo-50/50"], .theme-dark .allo-docsuite [class~="bg-indigo-50/60"], .theme-dark .allo-docsuite [class~="bg-indigo-50/70"], .theme-dark .allo-docsuite [class~="bg-indigo-50/80"], .theme-dark .allo-docsuite [class~="bg-indigo-50/90"], .theme-dark .allo-docsuite [class~="bg-indigo-50/95"] { background-color:#1e1b4b !important; }
.theme-dark .allo-docsuite .bg-slate-100, .theme-dark .allo-docsuite [class~="bg-slate-100/90"], .theme-dark .allo-docsuite [class~="bg-slate-100/95"], .theme-dark .allo-docsuite .bg-white { background-color:#1e293b !important; }
.theme-dark .allo-docsuite .bg-slate-200, .theme-dark .allo-docsuite [class~="bg-slate-200/50"], .theme-dark .allo-docsuite [class~="bg-slate-200/80"] { background-color:#26334a !important; }
.theme-dark .allo-docsuite .bg-violet-100, .theme-dark .allo-docsuite .bg-violet-200, .theme-dark .allo-docsuite [class~="bg-violet-200/20"], .theme-dark .allo-docsuite [class~="bg-violet-200/50"], .theme-dark .allo-docsuite .bg-violet-50, .theme-dark .allo-docsuite [class~="bg-violet-50/40"], .theme-dark .allo-docsuite [class~="bg-violet-50/50"], .theme-dark .allo-docsuite [class~="bg-violet-50/60"], .theme-dark .allo-docsuite [class~="bg-violet-50/70"] { background-color:#2e1065 !important; }
.theme-dark .allo-docsuite .bg-slate-300 { background-color:#334155 !important; }
.theme-dark .allo-docsuite .bg-purple-100, .theme-dark .allo-docsuite [class~="bg-purple-100/20"], .theme-dark .allo-docsuite [class~="bg-purple-100/50"], .theme-dark .allo-docsuite [class~="bg-purple-100/70"], .theme-dark .allo-docsuite .bg-purple-200, .theme-dark .allo-docsuite [class~="bg-purple-200/15"], .theme-dark .allo-docsuite [class~="bg-purple-200/40"], .theme-dark .allo-docsuite [class~="bg-purple-200/80"], .theme-dark .allo-docsuite .bg-purple-300, .theme-dark .allo-docsuite .bg-purple-50, .theme-dark .allo-docsuite [class~="bg-purple-50/30"], .theme-dark .allo-docsuite [class~="bg-purple-50/40"], .theme-dark .allo-docsuite [class~="bg-purple-50/50"], .theme-dark .allo-docsuite [class~="bg-purple-50/60"], .theme-dark .allo-docsuite [class~="bg-purple-50/70"] { background-color:#3b0764 !important; }
.theme-dark .allo-docsuite .bg-yellow-100, .theme-dark .allo-docsuite [class~="bg-yellow-100/5"], .theme-dark .allo-docsuite .bg-yellow-200, .theme-dark .allo-docsuite [class~="bg-yellow-200/30"], .theme-dark .allo-docsuite .bg-yellow-300, .theme-dark .allo-docsuite .bg-yellow-50, .theme-dark .allo-docsuite [class~="bg-yellow-50/60"], .theme-dark .allo-docsuite [class~="bg-yellow-50/70"] { background-color:#422006 !important; }
.theme-dark .allo-docsuite .bg-orange-100, .theme-dark .allo-docsuite [class~="bg-orange-100/50"], .theme-dark .allo-docsuite .bg-orange-200, .theme-dark .allo-docsuite [class~="bg-orange-200/30"], .theme-dark .allo-docsuite [class~="bg-orange-200/60"], .theme-dark .allo-docsuite [class~="bg-orange-200/80"], .theme-dark .allo-docsuite .bg-orange-300, .theme-dark .allo-docsuite .bg-orange-50, .theme-dark .allo-docsuite [class~="bg-orange-50/40"], .theme-dark .allo-docsuite [class~="bg-orange-50/50"], .theme-dark .allo-docsuite [class~="bg-orange-50/60"], .theme-dark .allo-docsuite [class~="bg-orange-50/70"] { background-color:#431407 !important; }
.theme-dark .allo-docsuite .bg-red-100, .theme-dark .allo-docsuite .bg-red-200, .theme-dark .allo-docsuite .bg-red-300, .theme-dark .allo-docsuite .bg-red-50, .theme-dark .allo-docsuite [class~="bg-red-50/50"], .theme-dark .allo-docsuite [class~="bg-red-50/70"] { background-color:#450a0a !important; }
.theme-dark .allo-docsuite .bg-amber-100, .theme-dark .allo-docsuite [class~="bg-amber-100/50"], .theme-dark .allo-docsuite [class~="bg-amber-100/60"], .theme-dark .allo-docsuite [class~="bg-amber-100/70"], .theme-dark .allo-docsuite [class~="bg-amber-100/80"], .theme-dark .allo-docsuite [class~="bg-amber-100/90"], .theme-dark .allo-docsuite .bg-amber-200, .theme-dark .allo-docsuite [class~="bg-amber-200/50"], .theme-dark .allo-docsuite [class~="bg-amber-200/60"], .theme-dark .allo-docsuite [class~="bg-amber-200/80"], .theme-dark .allo-docsuite [class~="bg-amber-200/90"], .theme-dark .allo-docsuite .bg-amber-300, .theme-dark .allo-docsuite [class~="bg-amber-300/15"], .theme-dark .allo-docsuite [class~="bg-amber-300/50"], .theme-dark .allo-docsuite .bg-amber-50, .theme-dark .allo-docsuite [class~="bg-amber-50/40"], .theme-dark .allo-docsuite [class~="bg-amber-50/50"], .theme-dark .allo-docsuite [class~="bg-amber-50/60"], .theme-dark .allo-docsuite [class~="bg-amber-50/70"], .theme-dark .allo-docsuite [class~="bg-amber-50/80"], .theme-dark .allo-docsuite [class~="bg-amber-50/90"] { background-color:#451a03 !important; }
.theme-dark .allo-docsuite .bg-fuchsia-100, .theme-dark .allo-docsuite [class~="bg-fuchsia-100/70"], .theme-dark .allo-docsuite .bg-fuchsia-200, .theme-dark .allo-docsuite .bg-fuchsia-50, .theme-dark .allo-docsuite [class~="bg-fuchsia-50/40"], .theme-dark .allo-docsuite [class~="bg-fuchsia-50/50"], .theme-dark .allo-docsuite [class~="bg-fuchsia-50/60"] { background-color:#4a044e !important; }
.theme-dark .allo-docsuite .bg-rose-100, .theme-dark .allo-docsuite [class~="bg-rose-100/60"], .theme-dark .allo-docsuite [class~="bg-rose-100/95"], .theme-dark .allo-docsuite .bg-rose-200, .theme-dark .allo-docsuite [class~="bg-rose-200/60"], .theme-dark .allo-docsuite [class~="bg-rose-200/70"], .theme-dark .allo-docsuite [class~="bg-rose-200/80"], .theme-dark .allo-docsuite .bg-rose-300, .theme-dark .allo-docsuite .bg-rose-50, .theme-dark .allo-docsuite [class~="bg-rose-50/30"], .theme-dark .allo-docsuite [class~="bg-rose-50/40"], .theme-dark .allo-docsuite [class~="bg-rose-50/50"], .theme-dark .allo-docsuite [class~="bg-rose-50/60"], .theme-dark .allo-docsuite [class~="bg-rose-50/70"], .theme-dark .allo-docsuite [class~="bg-rose-50/80"] { background-color:#4c0519 !important; }
.theme-dark .allo-docsuite .bg-pink-100, .theme-dark .allo-docsuite .bg-pink-200, .theme-dark .allo-docsuite .bg-pink-50, .theme-dark .allo-docsuite [class~="bg-pink-50/50"], .theme-dark .allo-docsuite [class~="bg-pink-50/60"] { background-color:#500724 !important; }
.theme-dark .allo-docsuite [class~="bg-white/10"], .theme-dark .allo-docsuite [class~="bg-white/15"], .theme-dark .allo-docsuite [class~="bg-white/20"], .theme-dark .allo-docsuite [class~="bg-white/25"], .theme-dark .allo-docsuite [class~="bg-white/30"], .theme-dark .allo-docsuite [class~="bg-white/35"], .theme-dark .allo-docsuite [class~="bg-white/5"], .theme-dark .allo-docsuite [class~="bg-white/50"], .theme-dark .allo-docsuite [class~="bg-white/60"], .theme-dark .allo-docsuite [class~="bg-white/70"], .theme-dark .allo-docsuite [class~="bg-white/80"], .theme-dark .allo-docsuite [class~="bg-white/85"] { background-color:rgba(30,41,59,0.85) !important; }
.theme-dark .allo-docsuite [class~="bg-white/90"] { background-color:rgba(30,41,59,0.9) !important; }
.theme-dark .allo-docsuite [class~="bg-white/95"] { background-color:rgba(30,41,59,0.95) !important; }
.theme-dark .allo-docsuite .from-emerald-50, .theme-dark .allo-docsuite .to-emerald-50 { background-image:none !important;background-color:#022c22 !important; }
.theme-dark .allo-docsuite .from-teal-50, .theme-dark .allo-docsuite [class~="from-teal-50/80"], .theme-dark .allo-docsuite [class~="to-teal-100/40"], .theme-dark .allo-docsuite .to-teal-50, .theme-dark .allo-docsuite .via-teal-50 { background-image:none !important;background-color:#042f2e !important; }
.theme-dark .allo-docsuite .from-green-50, .theme-dark .allo-docsuite [class~="via-green-50/30"] { background-image:none !important;background-color:#052e16 !important; }
.theme-dark .allo-docsuite .from-sky-50, .theme-dark .allo-docsuite [class~="from-sky-50/80"], .theme-dark .allo-docsuite .to-sky-50, .theme-dark .allo-docsuite .via-sky-50 { background-image:none !important;background-color:#082f49 !important; }
.theme-dark .allo-docsuite .from-cyan-50, .theme-dark .allo-docsuite [class~="from-cyan-50/60"], .theme-dark .allo-docsuite [class~="from-cyan-50/80"], .theme-dark .allo-docsuite [class~="to-cyan-100/40"], .theme-dark .allo-docsuite .to-cyan-50 { background-image:none !important;background-color:#083344 !important; }
.theme-dark .allo-docsuite .from-slate, .theme-dark .allo-docsuite .from-slate-50, .theme-dark .allo-docsuite .to-slate-50 { background-image:none !important;background-color:#0f172a !important; }
.theme-dark .allo-docsuite .from-blue-100, .theme-dark .allo-docsuite [class~="from-blue-100/50"], .theme-dark .allo-docsuite .from-blue-50, .theme-dark .allo-docsuite [class~="from-blue-50/60"], .theme-dark .allo-docsuite [class~="to-blue-200/30"], .theme-dark .allo-docsuite .to-blue-50, .theme-dark .allo-docsuite [class~="via-blue-50/40"] { background-image:none !important;background-color:#172554 !important; }
.theme-dark .allo-docsuite .to-lime-50 { background-image:none !important;background-color:#1a2e05 !important; }
.theme-dark .allo-docsuite .from-indigo-100, .theme-dark .allo-docsuite .from-indigo-200, .theme-dark .allo-docsuite .from-indigo-50, .theme-dark .allo-docsuite [class~="from-indigo-50/60"], .theme-dark .allo-docsuite [class~="from-indigo-50/70"], .theme-dark .allo-docsuite [class~="from-indigo-50/80"], .theme-dark .allo-docsuite [class~="from-indigo-50/95"], .theme-dark .allo-docsuite .to-indigo-100, .theme-dark .allo-docsuite [class~="to-indigo-100/40"], .theme-dark .allo-docsuite .to-indigo-200, .theme-dark .allo-docsuite .to-indigo-300, .theme-dark .allo-docsuite .to-indigo-50, .theme-dark .allo-docsuite [class~="to-indigo-50/30"], .theme-dark .allo-docsuite [class~="to-indigo-50/40"], .theme-dark .allo-docsuite [class~="to-indigo-50/50"], .theme-dark .allo-docsuite .via-indigo-100, .theme-dark .allo-docsuite [class~="via-indigo-50/40"], .theme-dark .allo-docsuite [class~="via-indigo-50/50"] { background-image:none !important;background-color:#1e1b4b !important; }
.theme-dark .allo-docsuite .from-white, .theme-dark .allo-docsuite .to-white, .theme-dark .allo-docsuite .via-white { background-image:none !important;background-color:#1e293b !important; }
.theme-dark .allo-docsuite .from-violet-100, .theme-dark .allo-docsuite .from-violet-50, .theme-dark .allo-docsuite .to-violet-100, .theme-dark .allo-docsuite .to-violet-50, .theme-dark .allo-docsuite [class~="to-violet-50/30"], .theme-dark .allo-docsuite [class~="to-violet-50/40"], .theme-dark .allo-docsuite .via-violet-50 { background-image:none !important;background-color:#2e1065 !important; }
.theme-dark .allo-docsuite .from-purple-50, .theme-dark .allo-docsuite .to-purple-100, .theme-dark .allo-docsuite .to-purple-50, .theme-dark .allo-docsuite [class~="to-purple-50/80"], .theme-dark .allo-docsuite [class~="to-purple-50/95"], .theme-dark .allo-docsuite .via-purple-50 { background-image:none !important;background-color:#3b0764 !important; }
.theme-dark .allo-docsuite .from-yellow-300, .theme-dark .allo-docsuite .from-yellow-50, .theme-dark .allo-docsuite .to-yellow-300, .theme-dark .allo-docsuite .to-yellow-50 { background-image:none !important;background-color:#422006 !important; }
.theme-dark .allo-docsuite .from-orange-50, .theme-dark .allo-docsuite [class~="from-orange-50/80"], .theme-dark .allo-docsuite .to-orange-100, .theme-dark .allo-docsuite [class~="to-orange-100/40"], .theme-dark .allo-docsuite .to-orange-50, .theme-dark .allo-docsuite .via-orange-300, .theme-dark .allo-docsuite .via-orange-50, .theme-dark .allo-docsuite [class~="via-orange-50/40"] { background-image:none !important;background-color:#431407 !important; }
.theme-dark .allo-docsuite [class~="from-red-50/70"], .theme-dark .allo-docsuite .to-red-50 { background-image:none !important;background-color:#450a0a !important; }
.theme-dark .allo-docsuite .from-amber-100, .theme-dark .allo-docsuite [class~="from-amber-100/50"], .theme-dark .allo-docsuite .from-amber-300, .theme-dark .allo-docsuite .from-amber-50, .theme-dark .allo-docsuite [class~="from-amber-50/80"], .theme-dark .allo-docsuite .to-amber-50, .theme-dark .allo-docsuite [class~="to-amber-50/40"] { background-image:none !important;background-color:#451a03 !important; }
.theme-dark .allo-docsuite .from-fuchsia-50, .theme-dark .allo-docsuite .to-fuchsia-100, .theme-dark .allo-docsuite .to-fuchsia-50 { background-image:none !important;background-color:#4a044e !important; }
.theme-dark .allo-docsuite [class~="from-rose-100/50"], .theme-dark .allo-docsuite .from-rose-50, .theme-dark .allo-docsuite [class~="to-rose-100/50"], .theme-dark .allo-docsuite [class~="to-rose-200/30"], .theme-dark .allo-docsuite .to-rose-50, .theme-dark .allo-docsuite [class~="to-rose-50/30"] { background-image:none !important;background-color:#4c0519 !important; }
.theme-dark .allo-docsuite .from-pink-100, .theme-dark .allo-docsuite .to-pink-50 { background-image:none !important;background-color:#500724 !important; }
.theme-dark .allo-docsuite .border-sky-400, .theme-dark .allo-docsuite .border-sky-500, .theme-dark .allo-docsuite [class~="border-sky-500/30"], .theme-dark .allo-docsuite [class~="border-sky-500/40"], .theme-dark .allo-docsuite .border-sky-600 { border-color:#0369a1 !important; }
.theme-dark .allo-docsuite .border-emerald-400, .theme-dark .allo-docsuite [class~="border-emerald-400/40"], .theme-dark .allo-docsuite [class~="border-emerald-400/50"], .theme-dark .allo-docsuite [class~="border-emerald-400/60"], .theme-dark .allo-docsuite [class~="border-emerald-400/80"], .theme-dark .allo-docsuite .border-emerald-500, .theme-dark .allo-docsuite [class~="border-emerald-500/30"], .theme-dark .allo-docsuite [class~="border-emerald-500/40"], .theme-dark .allo-docsuite [class~="border-emerald-500/50"], .theme-dark .allo-docsuite [class~="border-emerald-500/60"], .theme-dark .allo-docsuite .border-emerald-600 { border-color:#047857 !important; }
.theme-dark .allo-docsuite .border-emerald-100, .theme-dark .allo-docsuite [class~="border-emerald-100/50"], .theme-dark .allo-docsuite .border-emerald-200, .theme-dark .allo-docsuite [class~="border-emerald-200/60"], .theme-dark .allo-docsuite .border-emerald-300, .theme-dark .allo-docsuite [class~="border-emerald-300/30"], .theme-dark .allo-docsuite [class~="border-emerald-300/40"], .theme-dark .allo-docsuite [class~="border-emerald-300/50"], .theme-dark .allo-docsuite [class~="border-emerald-300/60"], .theme-dark .allo-docsuite [class~="border-emerald-300/80"], .theme-dark .allo-docsuite [class~="border-emerald-300/90"] { border-color:#065f46 !important; }
.theme-dark .allo-docsuite .border-sky-100, .theme-dark .allo-docsuite .border-sky-200, .theme-dark .allo-docsuite [class~="border-sky-200/60"], .theme-dark .allo-docsuite .border-sky-300, .theme-dark .allo-docsuite [class~="border-sky-300/30"], .theme-dark .allo-docsuite [class~="border-sky-300/60"] { border-color:#075985 !important; }
.theme-dark .allo-docsuite .border-cyan-400, .theme-dark .allo-docsuite [class~="border-cyan-400/40"], .theme-dark .allo-docsuite .border-cyan-500, .theme-dark .allo-docsuite [class~="border-cyan-500/30"], .theme-dark .allo-docsuite .border-cyan-600 { border-color:#0e7490 !important; }
.theme-dark .allo-docsuite .border-teal-400, .theme-dark .allo-docsuite [class~="border-teal-400/40"], .theme-dark .allo-docsuite [class~="border-teal-400/50"], .theme-dark .allo-docsuite [class~="border-teal-400/60"], .theme-dark .allo-docsuite .border-teal-500, .theme-dark .allo-docsuite [class~="border-teal-500/30"], .theme-dark .allo-docsuite [class~="border-teal-500/40"], .theme-dark .allo-docsuite .border-teal-600 { border-color:#0f766e !important; }
.theme-dark .allo-docsuite .border-teal-100, .theme-dark .allo-docsuite [class~="border-teal-100/50"], .theme-dark .allo-docsuite .border-teal-200, .theme-dark .allo-docsuite [class~="border-teal-200/80"], .theme-dark .allo-docsuite .border-teal-300, .theme-dark .allo-docsuite [class~="border-teal-300/40"] { border-color:#115e59 !important; }
.theme-dark .allo-docsuite .border-cyan-100, .theme-dark .allo-docsuite .border-cyan-200, .theme-dark .allo-docsuite .border-cyan-300, .theme-dark .allo-docsuite [class~="border-cyan-300/25"], .theme-dark .allo-docsuite [class~="border-cyan-300/80"] { border-color:#155e75 !important; }
.theme-dark .allo-docsuite .border-green-400, .theme-dark .allo-docsuite .border-green-500, .theme-dark .allo-docsuite [class~="border-green-500/50"], .theme-dark .allo-docsuite .border-green-600 { border-color:#15803d !important; }
.theme-dark .allo-docsuite .border-green-100, .theme-dark .allo-docsuite .border-green-200, .theme-dark .allo-docsuite [class~="border-green-200/50"], .theme-dark .allo-docsuite .border-green-300 { border-color:#166534 !important; }
.theme-dark .allo-docsuite .border-blue-400, .theme-dark .allo-docsuite [class~="border-blue-400/50"], .theme-dark .allo-docsuite .border-blue-500, .theme-dark .allo-docsuite [class~="border-blue-500/30"], .theme-dark .allo-docsuite [class~="border-blue-500/40"], .theme-dark .allo-docsuite .border-blue-600 { border-color:#1d4ed8 !important; }
.theme-dark .allo-docsuite .border-blue-100, .theme-dark .allo-docsuite .border-blue-200, .theme-dark .allo-docsuite [class~="border-blue-200/50"], .theme-dark .allo-docsuite [class~="border-blue-200/70"], .theme-dark .allo-docsuite .border-blue-300, .theme-dark .allo-docsuite [class~="border-blue-300/30"], .theme-dark .allo-docsuite [class~="border-blue-300/40"] { border-color:#1e40af !important; }
.theme-dark .allo-docsuite .border-slate-100, .theme-dark .allo-docsuite .border-slate-200, .theme-dark .allo-docsuite [class~="border-slate-200/50"], .theme-dark .allo-docsuite [class~="border-slate-200/70"], .theme-dark .allo-docsuite [class~="border-slate-200/80"], .theme-dark .allo-docsuite [class~="border-slate-200/90"], .theme-dark .allo-docsuite .border-slate-50, .theme-dark .allo-docsuite .border-white, .theme-dark .allo-docsuite [class~="border-white/10"], .theme-dark .allo-docsuite [class~="border-white/15"], .theme-dark .allo-docsuite [class~="border-white/20"], .theme-dark .allo-docsuite [class~="border-white/25"], .theme-dark .allo-docsuite [class~="border-white/30"], .theme-dark .allo-docsuite [class~="border-white/35"], .theme-dark .allo-docsuite [class~="border-white/40"], .theme-dark .allo-docsuite [class~="border-white/50"], .theme-dark .allo-docsuite [class~="border-white/60"], .theme-dark .allo-docsuite [class~="border-white/80"], .theme-dark .allo-docsuite [class~="border-white/90"], .theme-dark .allo-docsuite .divide-slate-100 > * + *, .theme-dark .allo-docsuite .divide-slate-200 > * + *, .theme-dark .allo-docsuite .divide-slate-700 > * + * { border-color:#334155 !important; }
.theme-dark .allo-docsuite .border-indigo-100, .theme-dark .allo-docsuite [class~="border-indigo-100/50"], .theme-dark .allo-docsuite .border-indigo-200, .theme-dark .allo-docsuite [class~="border-indigo-200/50"], .theme-dark .allo-docsuite [class~="border-indigo-200/60"], .theme-dark .allo-docsuite [class~="border-indigo-200/70"], .theme-dark .allo-docsuite [class~="border-indigo-200/80"], .theme-dark .allo-docsuite .border-indigo-300, .theme-dark .allo-docsuite [class~="border-indigo-300/30"], .theme-dark .allo-docsuite [class~="border-indigo-300/60"], .theme-dark .allo-docsuite [class~="border-indigo-300/70"], .theme-dark .allo-docsuite .border-indigo-50 { border-color:#3730a3 !important; }
.theme-dark .allo-docsuite .border-lime-200, .theme-dark .allo-docsuite .border-lime-300 { border-color:#3f6212 !important; }
.theme-dark .allo-docsuite .border-indigo-400, .theme-dark .allo-docsuite [class~="border-indigo-400/30"], .theme-dark .allo-docsuite [class~="border-indigo-400/40"], .theme-dark .allo-docsuite [class~="border-indigo-400/50"], .theme-dark .allo-docsuite [class~="border-indigo-400/60"], .theme-dark .allo-docsuite [class~="border-indigo-400/70"], .theme-dark .allo-docsuite .border-indigo-500, .theme-dark .allo-docsuite [class~="border-indigo-500/20"], .theme-dark .allo-docsuite [class~="border-indigo-500/30"], .theme-dark .allo-docsuite [class~="border-indigo-500/40"], .theme-dark .allo-docsuite [class~="border-indigo-500/50"], .theme-dark .allo-docsuite [class~="border-indigo-500/60"], .theme-dark .allo-docsuite .border-indigo-600, .theme-dark .allo-docsuite [class~="border-indigo-600/60"] { border-color:#4338ca !important; }
.theme-dark .allo-docsuite .border-gray-300, .theme-dark .allo-docsuite .border-slate-300, .theme-dark .allo-docsuite .border-slate-400, .theme-dark .allo-docsuite .border-stone-300 { border-color:#475569 !important; }
.theme-dark .allo-docsuite [class~="border-lime-500/30"] { border-color:#4d7c0f !important; }
.theme-dark .allo-docsuite .border-violet-100, .theme-dark .allo-docsuite .border-violet-200, .theme-dark .allo-docsuite [class~="border-violet-200/60"], .theme-dark .allo-docsuite .border-violet-300, .theme-dark .allo-docsuite [class~="border-violet-300/60"], .theme-dark .allo-docsuite .border-violet-50, .theme-dark .allo-docsuite .divide-violet-100 > * + * { border-color:#5b21b6 !important; }
.theme-dark .allo-docsuite .border-purple-100, .theme-dark .allo-docsuite .border-purple-200, .theme-dark .allo-docsuite [class~="border-purple-200/70"], .theme-dark .allo-docsuite .border-purple-300 { border-color:#6b21a8 !important; }
.theme-dark .allo-docsuite .border-violet-400, .theme-dark .allo-docsuite [class~="border-violet-400/60"], .theme-dark .allo-docsuite .border-violet-500, .theme-dark .allo-docsuite [class~="border-violet-500/30"], .theme-dark .allo-docsuite .border-violet-600 { border-color:#6d28d9 !important; }
.theme-dark .allo-docsuite .border-purple-400, .theme-dark .allo-docsuite .border-purple-500, .theme-dark .allo-docsuite [class~="border-purple-500/30"], .theme-dark .allo-docsuite [class~="border-purple-500/40"], .theme-dark .allo-docsuite .border-purple-600 { border-color:#7e22ce !important; }
.theme-dark .allo-docsuite .border-yellow-100, .theme-dark .allo-docsuite .border-yellow-200, .theme-dark .allo-docsuite .border-yellow-300, .theme-dark .allo-docsuite [class~="border-yellow-300/60"], .theme-dark .allo-docsuite [class~="border-yellow-300/70"] { border-color:#854d0e !important; }
.theme-dark .allo-docsuite .border-fuchsia-100, .theme-dark .allo-docsuite .border-fuchsia-200, .theme-dark .allo-docsuite [class~="border-fuchsia-200/80"], .theme-dark .allo-docsuite .border-fuchsia-300 { border-color:#86198f !important; }
.theme-dark .allo-docsuite .border-amber-100, .theme-dark .allo-docsuite [class~="border-amber-100/50"], .theme-dark .allo-docsuite .border-amber-200, .theme-dark .allo-docsuite [class~="border-amber-200/30"], .theme-dark .allo-docsuite [class~="border-amber-200/50"], .theme-dark .allo-docsuite [class~="border-amber-200/60"], .theme-dark .allo-docsuite [class~="border-amber-200/80"], .theme-dark .allo-docsuite .border-amber-300, .theme-dark .allo-docsuite [class~="border-amber-300/30"], .theme-dark .allo-docsuite [class~="border-amber-300/40"], .theme-dark .allo-docsuite [class~="border-amber-300/60"], .theme-dark .allo-docsuite [class~="border-amber-300/90"] { border-color:#92400e !important; }
.theme-dark .allo-docsuite .border-red-100, .theme-dark .allo-docsuite .border-red-200, .theme-dark .allo-docsuite [class~="border-red-200/60"], .theme-dark .allo-docsuite .border-red-300 { border-color:#991b1b !important; }
.theme-dark .allo-docsuite .border-orange-100, .theme-dark .allo-docsuite .border-orange-200, .theme-dark .allo-docsuite .border-orange-300 { border-color:#9a3412 !important; }
.theme-dark .allo-docsuite .border-pink-100, .theme-dark .allo-docsuite .border-pink-200, .theme-dark .allo-docsuite .border-pink-300 { border-color:#9d174d !important; }
.theme-dark .allo-docsuite .border-rose-100, .theme-dark .allo-docsuite .border-rose-200, .theme-dark .allo-docsuite .border-rose-300, .theme-dark .allo-docsuite [class~="border-rose-300/40"], .theme-dark .allo-docsuite [class~="border-rose-300/50"], .theme-dark .allo-docsuite [class~="border-rose-300/60"] { border-color:#9f1239 !important; }
.theme-dark .allo-docsuite .border-yellow-400, .theme-dark .allo-docsuite [class~="border-yellow-400/30"], .theme-dark .allo-docsuite [class~="border-yellow-400/40"], .theme-dark .allo-docsuite [class~="border-yellow-400/60"], .theme-dark .allo-docsuite [class~="border-yellow-400/70"], .theme-dark .allo-docsuite .border-yellow-500, .theme-dark .allo-docsuite [class~="border-yellow-500/40"], .theme-dark .allo-docsuite [class~="border-yellow-500/60"], .theme-dark .allo-docsuite .border-yellow-600 { border-color:#a16207 !important; }
.theme-dark .allo-docsuite .border-fuchsia-400, .theme-dark .allo-docsuite [class~="border-fuchsia-400/40"], .theme-dark .allo-docsuite .border-fuchsia-500, .theme-dark .allo-docsuite [class~="border-fuchsia-500/20"], .theme-dark .allo-docsuite [class~="border-fuchsia-500/30"], .theme-dark .allo-docsuite [class~="border-fuchsia-500/40"], .theme-dark .allo-docsuite [class~="border-fuchsia-500/50"], .theme-dark .allo-docsuite .border-fuchsia-600 { border-color:#a21caf !important; }
.theme-dark .allo-docsuite .border-amber-400, .theme-dark .allo-docsuite [class~="border-amber-400/40"], .theme-dark .allo-docsuite [class~="border-amber-400/50"], .theme-dark .allo-docsuite [class~="border-amber-400/60"], .theme-dark .allo-docsuite [class~="border-amber-400/70"], .theme-dark .allo-docsuite .border-amber-500, .theme-dark .allo-docsuite [class~="border-amber-500/30"], .theme-dark .allo-docsuite [class~="border-amber-500/40"], .theme-dark .allo-docsuite [class~="border-amber-500/50"], .theme-dark .allo-docsuite .border-amber-600, .theme-dark .allo-docsuite [class~="border-amber-600/30"] { border-color:#b45309 !important; }
.theme-dark .allo-docsuite .border-red-400, .theme-dark .allo-docsuite [class~="border-red-400/50"], .theme-dark .allo-docsuite .border-red-500, .theme-dark .allo-docsuite .border-red-600 { border-color:#b91c1c !important; }
.theme-dark .allo-docsuite .border-rose-400, .theme-dark .allo-docsuite [class~="border-rose-400/40"], .theme-dark .allo-docsuite [class~="border-rose-400/70"], .theme-dark .allo-docsuite .border-rose-500, .theme-dark .allo-docsuite [class~="border-rose-500/30"], .theme-dark .allo-docsuite [class~="border-rose-500/40"], .theme-dark .allo-docsuite [class~="border-rose-500/50"], .theme-dark .allo-docsuite .border-rose-600 { border-color:#be123c !important; }
.theme-dark .allo-docsuite .border-pink-400, .theme-dark .allo-docsuite .border-pink-500, .theme-dark .allo-docsuite [class~="border-pink-500/30"], .theme-dark .allo-docsuite .border-pink-600 { border-color:#be185d !important; }
.theme-dark .allo-docsuite .border-orange-400, .theme-dark .allo-docsuite .border-orange-500, .theme-dark .allo-docsuite .border-orange-600 { border-color:#c2410c !important; }
.theme-dark .allo-docsuite .text-teal-400, .theme-dark .allo-docsuite .text-teal-500, .theme-dark .allo-docsuite .text-teal-600, .theme-dark .allo-docsuite .text-teal-700, .theme-dark .allo-docsuite .text-teal-800, .theme-dark .allo-docsuite .text-teal-900, .theme-dark .allo-docsuite .text-teal-950 { color:#5eead4 !important; }
.theme-dark .allo-docsuite .text-cyan-400, .theme-dark .allo-docsuite .text-cyan-500, .theme-dark .allo-docsuite .text-cyan-600, .theme-dark .allo-docsuite .text-cyan-700, .theme-dark .allo-docsuite .text-cyan-800, .theme-dark .allo-docsuite .text-cyan-900, .theme-dark .allo-docsuite [class~="text-cyan-900/80"], .theme-dark .allo-docsuite .text-cyan-950 { color:#67e8f9 !important; }
.theme-dark .allo-docsuite .text-emerald-400, .theme-dark .allo-docsuite .text-emerald-500, .theme-dark .allo-docsuite .text-emerald-600, .theme-dark .allo-docsuite .text-emerald-700, .theme-dark .allo-docsuite .text-emerald-800, .theme-dark .allo-docsuite .text-emerald-900, .theme-dark .allo-docsuite .text-emerald-950 { color:#6ee7b7 !important; }
.theme-dark .allo-docsuite .text-sky-400, .theme-dark .allo-docsuite .text-sky-500, .theme-dark .allo-docsuite .text-sky-600, .theme-dark .allo-docsuite .text-sky-700, .theme-dark .allo-docsuite .text-sky-800, .theme-dark .allo-docsuite .text-sky-900, .theme-dark .allo-docsuite .text-sky-950 { color:#7dd3fc !important; }
.theme-dark .allo-docsuite .text-green-400, .theme-dark .allo-docsuite .text-green-500, .theme-dark .allo-docsuite .text-green-600, .theme-dark .allo-docsuite .text-green-700, .theme-dark .allo-docsuite [class~="text-green-700/60"], .theme-dark .allo-docsuite .text-green-800, .theme-dark .allo-docsuite .text-green-900, .theme-dark .allo-docsuite .text-green-950 { color:#86efac !important; }
.theme-dark .allo-docsuite .text-blue-400, .theme-dark .allo-docsuite .text-blue-500, .theme-dark .allo-docsuite .text-blue-600, .theme-dark .allo-docsuite .text-blue-700, .theme-dark .allo-docsuite .text-blue-800, .theme-dark .allo-docsuite [class~="text-blue-800/80"], .theme-dark .allo-docsuite .text-blue-900, .theme-dark .allo-docsuite .text-blue-950 { color:#93c5fd !important; }
.theme-dark .allo-docsuite .text-gray-400, .theme-dark .allo-docsuite .text-slate-400 { color:#a3b1c2 !important; }
.theme-dark .allo-docsuite .text-indigo-400, .theme-dark .allo-docsuite .text-indigo-500, .theme-dark .allo-docsuite .text-indigo-600, .theme-dark .allo-docsuite .text-indigo-700, .theme-dark .allo-docsuite [class~="text-indigo-700/80"], .theme-dark .allo-docsuite .text-indigo-800, .theme-dark .allo-docsuite .text-indigo-900, .theme-dark .allo-docsuite [class~="text-indigo-900/75"], .theme-dark .allo-docsuite [class~="text-indigo-900/80"], .theme-dark .allo-docsuite .text-indigo-950, .theme-dark .allo-docsuite [class~="text-indigo-950/75"] { color:#a5b4fc !important; }
.theme-dark .allo-docsuite .text-slate-500 { color:#a9b7c8 !important; }
.theme-dark .allo-docsuite .text-lime-800, .theme-dark .allo-docsuite .text-lime-900 { color:#bef264 !important; }
.theme-dark .allo-docsuite .text-violet-400, .theme-dark .allo-docsuite .text-violet-500, .theme-dark .allo-docsuite .text-violet-600, .theme-dark .allo-docsuite .text-violet-700, .theme-dark .allo-docsuite .text-violet-800, .theme-dark .allo-docsuite .text-violet-900, .theme-dark .allo-docsuite .text-violet-950 { color:#c4b5fd !important; }
.theme-dark .allo-docsuite .text-gray-600, .theme-dark .allo-docsuite .text-slate-600, .theme-dark .allo-docsuite [class~="text-slate-600/50"] { color:#cbd5e1 !important; }
.theme-dark .allo-docsuite .text-purple-400, .theme-dark .allo-docsuite .text-purple-500, .theme-dark .allo-docsuite .text-purple-600, .theme-dark .allo-docsuite .text-purple-700, .theme-dark .allo-docsuite .text-purple-800, .theme-dark .allo-docsuite .text-purple-900, .theme-dark .allo-docsuite .text-purple-950 { color:#d8b4fe !important; }
.theme-dark .allo-docsuite .text-slate-700, .theme-dark .allo-docsuite .text-stone-700 { color:#e2e8f0 !important; }
.theme-dark .allo-docsuite .text-fuchsia-400, .theme-dark .allo-docsuite .text-fuchsia-500, .theme-dark .allo-docsuite .text-fuchsia-600, .theme-dark .allo-docsuite .text-fuchsia-700, .theme-dark .allo-docsuite .text-fuchsia-800, .theme-dark .allo-docsuite .text-fuchsia-900, .theme-dark .allo-docsuite [class~="text-fuchsia-900/90"], .theme-dark .allo-docsuite .text-fuchsia-950 { color:#f0abfc !important; }
.theme-dark .allo-docsuite .text-black, .theme-dark .allo-docsuite [class~="text-black/90"], .theme-dark .allo-docsuite .text-slate-800 { color:#f1f5f9 !important; }
.theme-dark .allo-docsuite .text-slate-900 { color:#f8fafc !important; }
.theme-dark .allo-docsuite .text-pink-500, .theme-dark .allo-docsuite .text-pink-600, .theme-dark .allo-docsuite .text-pink-700, .theme-dark .allo-docsuite .text-pink-800, .theme-dark .allo-docsuite .text-pink-900, .theme-dark .allo-docsuite .text-pink-950 { color:#f9a8d4 !important; }
.theme-dark .allo-docsuite .text-red-400, .theme-dark .allo-docsuite .text-red-500, .theme-dark .allo-docsuite .text-red-600, .theme-dark .allo-docsuite .text-red-700, .theme-dark .allo-docsuite .text-red-800, .theme-dark .allo-docsuite .text-red-900, .theme-dark .allo-docsuite .text-red-950 { color:#fca5a5 !important; }
.theme-dark .allo-docsuite .text-amber-400, .theme-dark .allo-docsuite .text-amber-500, .theme-dark .allo-docsuite .text-amber-600, .theme-dark .allo-docsuite .text-amber-700, .theme-dark .allo-docsuite .text-amber-800, .theme-dark .allo-docsuite .text-amber-900, .theme-dark .allo-docsuite .text-amber-950 { color:#fcd34d !important; }
.theme-dark .allo-docsuite .text-rose-400, .theme-dark .allo-docsuite .text-rose-500, .theme-dark .allo-docsuite .text-rose-600, .theme-dark .allo-docsuite .text-rose-700, .theme-dark .allo-docsuite .text-rose-800, .theme-dark .allo-docsuite .text-rose-900, .theme-dark .allo-docsuite .text-rose-950 { color:#fda4af !important; }
.theme-dark .allo-docsuite .text-orange-400, .theme-dark .allo-docsuite .text-orange-500, .theme-dark .allo-docsuite .text-orange-600, .theme-dark .allo-docsuite .text-orange-700, .theme-dark .allo-docsuite .text-orange-800, .theme-dark .allo-docsuite .text-orange-900, .theme-dark .allo-docsuite .text-orange-950 { color:#fdba74 !important; }
.theme-dark .allo-docsuite .text-yellow-400, .theme-dark .allo-docsuite .text-yellow-500, .theme-dark .allo-docsuite .text-yellow-600, .theme-dark .allo-docsuite .text-yellow-700, .theme-dark .allo-docsuite .text-yellow-800, .theme-dark .allo-docsuite .text-yellow-900, .theme-dark .allo-docsuite .text-yellow-950 { color:#fde047 !important; }
.theme-contrast .allo-docsuite .ring-amber-100, .theme-contrast .allo-docsuite .ring-amber-200, .theme-contrast .allo-docsuite .ring-amber-300, .theme-contrast .allo-docsuite [class~="ring-amber-300/30"], .theme-contrast .allo-docsuite .ring-amber-400, .theme-contrast .allo-docsuite .ring-amber-500, .theme-contrast .allo-docsuite [class~="ring-amber-500/20"], .theme-contrast .allo-docsuite .ring-amber-600, .theme-contrast .allo-docsuite .ring-amber-700, .theme-contrast .allo-docsuite .ring-amber-800, .theme-contrast .allo-docsuite .ring-blue-200, .theme-contrast .allo-docsuite .ring-blue-300, .theme-contrast .allo-docsuite .ring-blue-400, .theme-contrast .allo-docsuite .ring-blue-500, .theme-contrast .allo-docsuite [class~="ring-blue-500/20"], .theme-contrast .allo-docsuite [class~="ring-blue-500/30"], .theme-contrast .allo-docsuite .ring-blue-600, .theme-contrast .allo-docsuite .ring-blue-700, .theme-contrast .allo-docsuite .ring-cyan-200, .theme-contrast .allo-docsuite .ring-cyan-300, .theme-contrast .allo-docsuite .ring-cyan-400, .theme-contrast .allo-docsuite [class~="ring-cyan-400/50"], .theme-contrast .allo-docsuite .ring-cyan-500, .theme-contrast .allo-docsuite [class~="ring-cyan-500/20"], .theme-contrast .allo-docsuite .ring-cyan-600, .theme-contrast .allo-docsuite .ring-cyan-700, .theme-contrast .allo-docsuite .ring-emerald-200, .theme-contrast .allo-docsuite .ring-emerald-300, .theme-contrast .allo-docsuite .ring-emerald-400, .theme-contrast .allo-docsuite .ring-emerald-500, .theme-contrast .allo-docsuite [class~="ring-emerald-500/20"], .theme-contrast .allo-docsuite .ring-emerald-600, .theme-contrast .allo-docsuite .ring-emerald-700, .theme-contrast .allo-docsuite .ring-emerald-800, .theme-contrast .allo-docsuite .ring-fuchsia-200, .theme-contrast .allo-docsuite .ring-fuchsia-300, .theme-contrast .allo-docsuite .ring-fuchsia-400, .theme-contrast .allo-docsuite .ring-fuchsia-500, .theme-contrast .allo-docsuite .ring-fuchsia-600, .theme-contrast .allo-docsuite .ring-green-200, .theme-contrast .allo-docsuite .ring-green-300, .theme-contrast .allo-docsuite .ring-green-400, .theme-contrast .allo-docsuite .ring-green-500, .theme-contrast .allo-docsuite .ring-green-600, .theme-contrast .allo-docsuite .ring-green-700, .theme-contrast .allo-docsuite .ring-green-800, .theme-contrast .allo-docsuite .ring-indigo-100, .theme-contrast .allo-docsuite .ring-indigo-200, .theme-contrast .allo-docsuite [class~="ring-indigo-200/60"], .theme-contrast .allo-docsuite .ring-indigo-300, .theme-contrast .allo-docsuite [class~="ring-indigo-300/80"], .theme-contrast .allo-docsuite .ring-indigo-400, .theme-contrast .allo-docsuite [class~="ring-indigo-400/50"], .theme-contrast .allo-docsuite [class~="ring-indigo-400/70"], .theme-contrast .allo-docsuite .ring-indigo-50, .theme-contrast .allo-docsuite .ring-indigo-500, .theme-contrast .allo-docsuite [class~="ring-indigo-500/20"], .theme-contrast .allo-docsuite [class~="ring-indigo-500/25"], .theme-contrast .allo-docsuite [class~="ring-indigo-500/30"], .theme-contrast .allo-docsuite [class~="ring-indigo-500/40"], .theme-contrast .allo-docsuite .ring-indigo-600, .theme-contrast .allo-docsuite [class~="ring-indigo-600/20"], .theme-contrast .allo-docsuite [class~="ring-indigo-600/40"], .theme-contrast .allo-docsuite .ring-indigo-700, .theme-contrast .allo-docsuite .ring-orange-300, .theme-contrast .allo-docsuite .ring-orange-400, .theme-contrast .allo-docsuite .ring-orange-500, .theme-contrast .allo-docsuite [class~="ring-orange-500/20"], .theme-contrast .allo-docsuite .ring-orange-600, .theme-contrast .allo-docsuite .ring-orange-700, .theme-contrast .allo-docsuite .ring-pink-300, .theme-contrast .allo-docsuite .ring-pink-400, .theme-contrast .allo-docsuite .ring-pink-600, .theme-contrast .allo-docsuite .ring-pink-700, .theme-contrast .allo-docsuite .ring-purple-100, .theme-contrast .allo-docsuite .ring-purple-200, .theme-contrast .allo-docsuite .ring-purple-300, .theme-contrast .allo-docsuite .ring-purple-400, .theme-contrast .allo-docsuite .ring-purple-500, .theme-contrast .allo-docsuite [class~="ring-purple-500/30"], .theme-contrast .allo-docsuite .ring-purple-600, .theme-contrast .allo-docsuite .ring-purple-700, .theme-contrast .allo-docsuite .ring-red-200, .theme-contrast .allo-docsuite .ring-red-300, .theme-contrast .allo-docsuite [class~="ring-red-300/30"], .theme-contrast .allo-docsuite .ring-red-400, .theme-contrast .allo-docsuite .ring-red-500, .theme-contrast .allo-docsuite .ring-red-600, .theme-contrast .allo-docsuite .ring-red-700, .theme-contrast .allo-docsuite .ring-rose-200, .theme-contrast .allo-docsuite .ring-rose-300, .theme-contrast .allo-docsuite .ring-rose-400, .theme-contrast .allo-docsuite .ring-rose-500, .theme-contrast .allo-docsuite [class~="ring-rose-500/20"], .theme-contrast .allo-docsuite .ring-rose-600, .theme-contrast .allo-docsuite .ring-rose-700, .theme-contrast .allo-docsuite .ring-sky-300, .theme-contrast .allo-docsuite .ring-sky-400, .theme-contrast .allo-docsuite .ring-sky-500, .theme-contrast .allo-docsuite [class~="ring-sky-500/20"], .theme-contrast .allo-docsuite .ring-sky-600, .theme-contrast .allo-docsuite [class~="ring-sky-600/30"], .theme-contrast .allo-docsuite .ring-sky-700, .theme-contrast .allo-docsuite .ring-sky-800, .theme-contrast .allo-docsuite .ring-slate-200, .theme-contrast .allo-docsuite .ring-slate-300, .theme-contrast .allo-docsuite .ring-slate-400, .theme-contrast .allo-docsuite .ring-slate-500, .theme-contrast .allo-docsuite .ring-slate-600, .theme-contrast .allo-docsuite .ring-slate-700, .theme-contrast .allo-docsuite .ring-teal-100, .theme-contrast .allo-docsuite .ring-teal-200, .theme-contrast .allo-docsuite .ring-teal-300, .theme-contrast .allo-docsuite .ring-teal-400, .theme-contrast .allo-docsuite .ring-teal-500, .theme-contrast .allo-docsuite [class~="ring-teal-500/20"], .theme-contrast .allo-docsuite [class~="ring-teal-500/30"], .theme-contrast .allo-docsuite .ring-teal-600, .theme-contrast .allo-docsuite .ring-teal-700, .theme-contrast .allo-docsuite .ring-violet-200, .theme-contrast .allo-docsuite .ring-violet-300, .theme-contrast .allo-docsuite .ring-violet-400, .theme-contrast .allo-docsuite [class~="ring-violet-400/40"], .theme-contrast .allo-docsuite .ring-violet-500, .theme-contrast .allo-docsuite [class~="ring-violet-500/20"], .theme-contrast .allo-docsuite .ring-violet-600, .theme-contrast .allo-docsuite .ring-violet-700, .theme-contrast .allo-docsuite .ring-white, .theme-contrast .allo-docsuite [class~="ring-white/10"], .theme-contrast .allo-docsuite [class~="ring-white/20"], .theme-contrast .allo-docsuite [class~="ring-white/50"], .theme-contrast .allo-docsuite [class~="ring-white/80"], .theme-contrast .allo-docsuite [class~="ring-white/90"], .theme-contrast .allo-docsuite .ring-yellow-100, .theme-contrast .allo-docsuite .ring-yellow-200, .theme-contrast .allo-docsuite .ring-yellow-300, .theme-contrast .allo-docsuite .ring-yellow-400, .theme-contrast .allo-docsuite [class~="ring-yellow-400/40"], .theme-contrast .allo-docsuite [class~="ring-yellow-400/50"], .theme-contrast .allo-docsuite .ring-yellow-500, .theme-contrast .allo-docsuite .ring-yellow-600 { --tw-ring-color:#ffff00 !important; }
.theme-contrast .allo-docsuite .bg-amber, .theme-contrast .allo-docsuite .bg-amber-100, .theme-contrast .allo-docsuite [class~="bg-amber-100/50"], .theme-contrast .allo-docsuite [class~="bg-amber-100/60"], .theme-contrast .allo-docsuite [class~="bg-amber-100/70"], .theme-contrast .allo-docsuite [class~="bg-amber-100/80"], .theme-contrast .allo-docsuite [class~="bg-amber-100/90"], .theme-contrast .allo-docsuite .bg-amber-200, .theme-contrast .allo-docsuite [class~="bg-amber-200/50"], .theme-contrast .allo-docsuite [class~="bg-amber-200/60"], .theme-contrast .allo-docsuite [class~="bg-amber-200/80"], .theme-contrast .allo-docsuite [class~="bg-amber-200/90"], .theme-contrast .allo-docsuite .bg-amber-300, .theme-contrast .allo-docsuite [class~="bg-amber-300/15"], .theme-contrast .allo-docsuite [class~="bg-amber-300/50"], .theme-contrast .allo-docsuite .bg-amber-400, .theme-contrast .allo-docsuite [class~="bg-amber-400/10"], .theme-contrast .allo-docsuite [class~="bg-amber-400/20"], .theme-contrast .allo-docsuite [class~="bg-amber-400/25"], .theme-contrast .allo-docsuite [class~="bg-amber-400/30"], .theme-contrast .allo-docsuite .bg-amber-50, .theme-contrast .allo-docsuite [class~="bg-amber-50/40"], .theme-contrast .allo-docsuite [class~="bg-amber-50/50"], .theme-contrast .allo-docsuite [class~="bg-amber-50/60"], .theme-contrast .allo-docsuite [class~="bg-amber-50/70"], .theme-contrast .allo-docsuite [class~="bg-amber-50/80"], .theme-contrast .allo-docsuite [class~="bg-amber-50/90"], .theme-contrast .allo-docsuite .bg-amber-500, .theme-contrast .allo-docsuite [class~="bg-amber-500/15"], .theme-contrast .allo-docsuite [class~="bg-amber-500/20"], .theme-contrast .allo-docsuite .bg-amber-600, .theme-contrast .allo-docsuite .bg-amber-700, .theme-contrast .allo-docsuite .bg-amber-800, .theme-contrast .allo-docsuite .bg-amber-900, .theme-contrast .allo-docsuite [class~="bg-amber-900/20"], .theme-contrast .allo-docsuite [class~="bg-amber-900/30"], .theme-contrast .allo-docsuite [class~="bg-amber-900/40"], .theme-contrast .allo-docsuite [class~="bg-amber-900/60"], .theme-contrast .allo-docsuite [class~="bg-amber-900/70"], .theme-contrast .allo-docsuite [class~="bg-amber-900/80"], .theme-contrast .allo-docsuite .bg-amber-950, .theme-contrast .allo-docsuite [class~="bg-amber-950/30"], .theme-contrast .allo-docsuite [class~="bg-amber-950/50"], .theme-contrast .allo-docsuite [class~="bg-amber-950/60"], .theme-contrast .allo-docsuite [class~="bg-amber-950/70"], .theme-contrast .allo-docsuite [class~="bg-amber-950/90"], .theme-contrast .allo-docsuite .bg-blue, .theme-contrast .allo-docsuite .bg-blue-100, .theme-contrast .allo-docsuite [class~="bg-blue-100/50"], .theme-contrast .allo-docsuite [class~="bg-blue-100/95"], .theme-contrast .allo-docsuite .bg-blue-200, .theme-contrast .allo-docsuite [class~="bg-blue-200/30"], .theme-contrast .allo-docsuite [class~="bg-blue-200/60"], .theme-contrast .allo-docsuite [class~="bg-blue-200/80"], .theme-contrast .allo-docsuite .bg-blue-300, .theme-contrast .allo-docsuite .bg-blue-50, .theme-contrast .allo-docsuite [class~="bg-blue-50/40"], .theme-contrast .allo-docsuite [class~="bg-blue-50/50"], .theme-contrast .allo-docsuite [class~="bg-blue-50/60"], .theme-contrast .allo-docsuite [class~="bg-blue-50/95"], .theme-contrast .allo-docsuite .bg-blue-500, .theme-contrast .allo-docsuite .bg-blue-600, .theme-contrast .allo-docsuite .bg-blue-700, .theme-contrast .allo-docsuite .bg-blue-800, .theme-contrast .allo-docsuite [class~="bg-blue-800/80"], .theme-contrast .allo-docsuite .bg-blue-900, .theme-contrast .allo-docsuite .bg-blue-950, .theme-contrast .allo-docsuite [class~="bg-blue-950/70"], .theme-contrast .allo-docsuite .bg-cyan, .theme-contrast .allo-docsuite .bg-cyan-100, .theme-contrast .allo-docsuite [class~="bg-cyan-100/80"], .theme-contrast .allo-docsuite .bg-cyan-200, .theme-contrast .allo-docsuite [class~="bg-cyan-200/60"], .theme-contrast .allo-docsuite [class~="bg-cyan-200/80"], .theme-contrast .allo-docsuite .bg-cyan-400, .theme-contrast .allo-docsuite [class~="bg-cyan-400/20"], .theme-contrast .allo-docsuite .bg-cyan-50, .theme-contrast .allo-docsuite [class~="bg-cyan-50/60"], .theme-contrast .allo-docsuite [class~="bg-cyan-50/70"], .theme-contrast .allo-docsuite [class~="bg-cyan-50/80"], .theme-contrast .allo-docsuite .bg-cyan-500, .theme-contrast .allo-docsuite .bg-cyan-600, .theme-contrast .allo-docsuite .bg-cyan-700, .theme-contrast .allo-docsuite .bg-cyan-800, .theme-contrast .allo-docsuite .bg-cyan-900, .theme-contrast .allo-docsuite [class~="bg-cyan-900/30"], .theme-contrast .allo-docsuite [class~="bg-cyan-950/60"], .theme-contrast .allo-docsuite .bg-emerald, .theme-contrast .allo-docsuite .bg-emerald-100, .theme-contrast .allo-docsuite [class~="bg-emerald-100/60"], .theme-contrast .allo-docsuite [class~="bg-emerald-100/70"], .theme-contrast .allo-docsuite .bg-emerald-200, .theme-contrast .allo-docsuite [class~="bg-emerald-200/80"], .theme-contrast .allo-docsuite .bg-emerald-300, .theme-contrast .allo-docsuite .bg-emerald-400, .theme-contrast .allo-docsuite [class~="bg-emerald-400/20"], .theme-contrast .allo-docsuite .bg-emerald-50, .theme-contrast .allo-docsuite [class~="bg-emerald-50/30"], .theme-contrast .allo-docsuite [class~="bg-emerald-50/40"], .theme-contrast .allo-docsuite [class~="bg-emerald-50/50"], .theme-contrast .allo-docsuite [class~="bg-emerald-50/60"], .theme-contrast .allo-docsuite [class~="bg-emerald-50/70"], .theme-contrast .allo-docsuite [class~="bg-emerald-50/80"], .theme-contrast .allo-docsuite [class~="bg-emerald-50/90"], .theme-contrast .allo-docsuite [class~="bg-emerald-50/95"], .theme-contrast .allo-docsuite .bg-emerald-500, .theme-contrast .allo-docsuite [class~="bg-emerald-500/15"], .theme-contrast .allo-docsuite [class~="bg-emerald-500/20"], .theme-contrast .allo-docsuite [class~="bg-emerald-500/25"], .theme-contrast .allo-docsuite .bg-emerald-600, .theme-contrast .allo-docsuite .bg-emerald-700, .theme-contrast .allo-docsuite [class~="bg-emerald-700/85"], .theme-contrast .allo-docsuite .bg-emerald-800, .theme-contrast .allo-docsuite .bg-emerald-900, .theme-contrast .allo-docsuite [class~="bg-emerald-900/20"], .theme-contrast .allo-docsuite [class~="bg-emerald-900/30"], .theme-contrast .allo-docsuite [class~="bg-emerald-900/70"], .theme-contrast .allo-docsuite [class~="bg-emerald-900/80"], .theme-contrast .allo-docsuite .bg-emerald-950, .theme-contrast .allo-docsuite [class~="bg-emerald-950/70"], .theme-contrast .allo-docsuite [class~="bg-emerald-950/90"], .theme-contrast .allo-docsuite .bg-fuchsia, .theme-contrast .allo-docsuite .bg-fuchsia-100, .theme-contrast .allo-docsuite [class~="bg-fuchsia-100/70"], .theme-contrast .allo-docsuite .bg-fuchsia-200, .theme-contrast .allo-docsuite .bg-fuchsia-50, .theme-contrast .allo-docsuite [class~="bg-fuchsia-50/40"], .theme-contrast .allo-docsuite [class~="bg-fuchsia-50/50"], .theme-contrast .allo-docsuite [class~="bg-fuchsia-50/60"], .theme-contrast .allo-docsuite .bg-fuchsia-500, .theme-contrast .allo-docsuite .bg-fuchsia-600, .theme-contrast .allo-docsuite [class~="bg-fuchsia-600/60"], .theme-contrast .allo-docsuite .bg-fuchsia-700, .theme-contrast .allo-docsuite [class~="bg-fuchsia-700/50"], .theme-contrast .allo-docsuite [class~="bg-fuchsia-700/80"], .theme-contrast .allo-docsuite .bg-fuchsia-800, .theme-contrast .allo-docsuite [class~="bg-fuchsia-900/40"], .theme-contrast .allo-docsuite .bg-green, .theme-contrast .allo-docsuite .bg-green-100, .theme-contrast .allo-docsuite .bg-green-200, .theme-contrast .allo-docsuite .bg-green-300, .theme-contrast .allo-docsuite .bg-green-400, .theme-contrast .allo-docsuite .bg-green-50, .theme-contrast .allo-docsuite [class~="bg-green-50/30"], .theme-contrast .allo-docsuite [class~="bg-green-50/50"], .theme-contrast .allo-docsuite [class~="bg-green-50/70"], .theme-contrast .allo-docsuite .bg-green-500, .theme-contrast .allo-docsuite .bg-green-600, .theme-contrast .allo-docsuite .bg-green-700, .theme-contrast .allo-docsuite .bg-green-800, .theme-contrast .allo-docsuite [class~="bg-green-900/50"], .theme-contrast .allo-docsuite .bg-indigo, .theme-contrast .allo-docsuite .bg-indigo-100, .theme-contrast .allo-docsuite [class~="bg-indigo-100/30"], .theme-contrast .allo-docsuite [class~="bg-indigo-100/60"], .theme-contrast .allo-docsuite [class~="bg-indigo-100/70"], .theme-contrast .allo-docsuite [class~="bg-indigo-100/80"], .theme-contrast .allo-docsuite .bg-indigo-200, .theme-contrast .allo-docsuite [class~="bg-indigo-200/20"], .theme-contrast .allo-docsuite [class~="bg-indigo-200/50"], .theme-contrast .allo-docsuite [class~="bg-indigo-200/60"], .theme-contrast .allo-docsuite [class~="bg-indigo-200/70"], .theme-contrast .allo-docsuite [class~="bg-indigo-200/80"], .theme-contrast .allo-docsuite .bg-indigo-300, .theme-contrast .allo-docsuite .bg-indigo-400, .theme-contrast .allo-docsuite .bg-indigo-50, .theme-contrast .allo-docsuite [class~="bg-indigo-50/20"], .theme-contrast .allo-docsuite [class~="bg-indigo-50/30"], .theme-contrast .allo-docsuite [class~="bg-indigo-50/40"], .theme-contrast .allo-docsuite [class~="bg-indigo-50/50"], .theme-contrast .allo-docsuite [class~="bg-indigo-50/60"], .theme-contrast .allo-docsuite [class~="bg-indigo-50/70"], .theme-contrast .allo-docsuite [class~="bg-indigo-50/80"], .theme-contrast .allo-docsuite [class~="bg-indigo-50/90"], .theme-contrast .allo-docsuite [class~="bg-indigo-50/95"], .theme-contrast .allo-docsuite .bg-indigo-500, .theme-contrast .allo-docsuite [class~="bg-indigo-500/10"], .theme-contrast .allo-docsuite [class~="bg-indigo-500/15"], .theme-contrast .allo-docsuite [class~="bg-indigo-500/20"], .theme-contrast .allo-docsuite [class~="bg-indigo-500/25"], .theme-contrast .allo-docsuite [class~="bg-indigo-500/30"], .theme-contrast .allo-docsuite .bg-indigo-600, .theme-contrast .allo-docsuite [class~="bg-indigo-600/30"], .theme-contrast .allo-docsuite [class~="bg-indigo-600/5"], .theme-contrast .allo-docsuite .bg-indigo-700, .theme-contrast .allo-docsuite .bg-indigo-800, .theme-contrast .allo-docsuite [class~="bg-indigo-800/50"], .theme-contrast .allo-docsuite [class~="bg-indigo-800/70"], .theme-contrast .allo-docsuite [class~="bg-indigo-800/90"], .theme-contrast .allo-docsuite .bg-indigo-900, .theme-contrast .allo-docsuite [class~="bg-indigo-900/20"], .theme-contrast .allo-docsuite [class~="bg-indigo-900/30"], .theme-contrast .allo-docsuite [class~="bg-indigo-900/40"], .theme-contrast .allo-docsuite [class~="bg-indigo-900/50"], .theme-contrast .allo-docsuite [class~="bg-indigo-900/70"], .theme-contrast .allo-docsuite [class~="bg-indigo-900/80"], .theme-contrast .allo-docsuite [class~="bg-indigo-900/90"], .theme-contrast .allo-docsuite .bg-indigo-950, .theme-contrast .allo-docsuite [class~="bg-indigo-950/40"], .theme-contrast .allo-docsuite [class~="bg-indigo-950/60"], .theme-contrast .allo-docsuite [class~="bg-indigo-950/70"], .theme-contrast .allo-docsuite [class~="bg-indigo-950/80"], .theme-contrast .allo-docsuite [class~="bg-indigo-950/90"], .theme-contrast .allo-docsuite [class~="bg-indigo-950/95"], .theme-contrast .allo-docsuite .bg-lime-50, .theme-contrast .allo-docsuite .bg-lime-700, .theme-contrast .allo-docsuite .bg-orange-100, .theme-contrast .allo-docsuite [class~="bg-orange-100/50"], .theme-contrast .allo-docsuite .bg-orange-200, .theme-contrast .allo-docsuite [class~="bg-orange-200/30"], .theme-contrast .allo-docsuite [class~="bg-orange-200/60"], .theme-contrast .allo-docsuite [class~="bg-orange-200/80"], .theme-contrast .allo-docsuite .bg-orange-300, .theme-contrast .allo-docsuite .bg-orange-400, .theme-contrast .allo-docsuite .bg-orange-50, .theme-contrast .allo-docsuite [class~="bg-orange-50/40"], .theme-contrast .allo-docsuite [class~="bg-orange-50/50"], .theme-contrast .allo-docsuite [class~="bg-orange-50/60"], .theme-contrast .allo-docsuite [class~="bg-orange-50/70"], .theme-contrast .allo-docsuite .bg-orange-500, .theme-contrast .allo-docsuite [class~="bg-orange-500/20"], .theme-contrast .allo-docsuite .bg-orange-600, .theme-contrast .allo-docsuite .bg-orange-700, .theme-contrast .allo-docsuite .bg-orange-800, .theme-contrast .allo-docsuite .bg-pink-100, .theme-contrast .allo-docsuite .bg-pink-200, .theme-contrast .allo-docsuite .bg-pink-50, .theme-contrast .allo-docsuite [class~="bg-pink-50/50"], .theme-contrast .allo-docsuite [class~="bg-pink-50/60"], .theme-contrast .allo-docsuite .bg-pink-500, .theme-contrast .allo-docsuite .bg-pink-600, .theme-contrast .allo-docsuite .bg-pink-700, .theme-contrast .allo-docsuite .bg-pink-800, .theme-contrast .allo-docsuite .bg-purple, .theme-contrast .allo-docsuite .bg-purple-100, .theme-contrast .allo-docsuite [class~="bg-purple-100/20"], .theme-contrast .allo-docsuite [class~="bg-purple-100/50"], .theme-contrast .allo-docsuite [class~="bg-purple-100/70"], .theme-contrast .allo-docsuite .bg-purple-200, .theme-contrast .allo-docsuite [class~="bg-purple-200/15"], .theme-contrast .allo-docsuite [class~="bg-purple-200/40"], .theme-contrast .allo-docsuite [class~="bg-purple-200/80"], .theme-contrast .allo-docsuite .bg-purple-300, .theme-contrast .allo-docsuite .bg-purple-400, .theme-contrast .allo-docsuite .bg-purple-50, .theme-contrast .allo-docsuite [class~="bg-purple-50/30"], .theme-contrast .allo-docsuite [class~="bg-purple-50/40"], .theme-contrast .allo-docsuite [class~="bg-purple-50/50"], .theme-contrast .allo-docsuite [class~="bg-purple-50/60"], .theme-contrast .allo-docsuite [class~="bg-purple-50/70"], .theme-contrast .allo-docsuite .bg-purple-500, .theme-contrast .allo-docsuite .bg-purple-600, .theme-contrast .allo-docsuite [class~="bg-purple-600/5"], .theme-contrast .allo-docsuite .bg-purple-700, .theme-contrast .allo-docsuite .bg-purple-800, .theme-contrast .allo-docsuite .bg-purple-950, .theme-contrast .allo-docsuite .bg-red, .theme-contrast .allo-docsuite .bg-red-100, .theme-contrast .allo-docsuite .bg-red-200, .theme-contrast .allo-docsuite .bg-red-300, .theme-contrast .allo-docsuite .bg-red-400, .theme-contrast .allo-docsuite .bg-red-50, .theme-contrast .allo-docsuite [class~="bg-red-50/50"], .theme-contrast .allo-docsuite [class~="bg-red-50/70"], .theme-contrast .allo-docsuite .bg-red-500, .theme-contrast .allo-docsuite [class~="bg-red-500/30"], .theme-contrast .allo-docsuite .bg-red-600, .theme-contrast .allo-docsuite .bg-red-700, .theme-contrast .allo-docsuite .bg-red-800, .theme-contrast .allo-docsuite .bg-red-950, .theme-contrast .allo-docsuite [class~="bg-red-950/40"], .theme-contrast .allo-docsuite [class~="bg-red-950/55"], .theme-contrast .allo-docsuite .bg-rose, .theme-contrast .allo-docsuite .bg-rose-100, .theme-contrast .allo-docsuite [class~="bg-rose-100/60"], .theme-contrast .allo-docsuite [class~="bg-rose-100/95"], .theme-contrast .allo-docsuite .bg-rose-200, .theme-contrast .allo-docsuite [class~="bg-rose-200/60"], .theme-contrast .allo-docsuite [class~="bg-rose-200/70"], .theme-contrast .allo-docsuite [class~="bg-rose-200/80"], .theme-contrast .allo-docsuite .bg-rose-300, .theme-contrast .allo-docsuite .bg-rose-400, .theme-contrast .allo-docsuite [class~="bg-rose-400/20"], .theme-contrast .allo-docsuite [class~="bg-rose-400/25"], .theme-contrast .allo-docsuite .bg-rose-50, .theme-contrast .allo-docsuite [class~="bg-rose-50/30"], .theme-contrast .allo-docsuite [class~="bg-rose-50/40"], .theme-contrast .allo-docsuite [class~="bg-rose-50/50"], .theme-contrast .allo-docsuite [class~="bg-rose-50/60"], .theme-contrast .allo-docsuite [class~="bg-rose-50/70"], .theme-contrast .allo-docsuite [class~="bg-rose-50/80"], .theme-contrast .allo-docsuite .bg-rose-500, .theme-contrast .allo-docsuite .bg-rose-600, .theme-contrast .allo-docsuite .bg-rose-700, .theme-contrast .allo-docsuite .bg-rose-800, .theme-contrast .allo-docsuite [class~="bg-rose-800/90"], .theme-contrast .allo-docsuite .bg-rose-900, .theme-contrast .allo-docsuite [class~="bg-rose-900/20"], .theme-contrast .allo-docsuite [class~="bg-rose-900/30"], .theme-contrast .allo-docsuite [class~="bg-rose-900/40"], .theme-contrast .allo-docsuite [class~="bg-rose-900/60"], .theme-contrast .allo-docsuite [class~="bg-rose-900/80"], .theme-contrast .allo-docsuite .bg-rose-950, .theme-contrast .allo-docsuite [class~="bg-rose-950/40"], .theme-contrast .allo-docsuite .bg-sky, .theme-contrast .allo-docsuite .bg-sky-100, .theme-contrast .allo-docsuite [class~="bg-sky-100/70"], .theme-contrast .allo-docsuite [class~="bg-sky-100/80"], .theme-contrast .allo-docsuite .bg-sky-200, .theme-contrast .allo-docsuite .bg-sky-50, .theme-contrast .allo-docsuite [class~="bg-sky-50/40"], .theme-contrast .allo-docsuite [class~="bg-sky-50/50"], .theme-contrast .allo-docsuite [class~="bg-sky-50/60"], .theme-contrast .allo-docsuite [class~="bg-sky-50/70"], .theme-contrast .allo-docsuite [class~="bg-sky-50/90"], .theme-contrast .allo-docsuite .bg-sky-500, .theme-contrast .allo-docsuite [class~="bg-sky-500/15"], .theme-contrast .allo-docsuite [class~="bg-sky-500/20"], .theme-contrast .allo-docsuite [class~="bg-sky-500/25"], .theme-contrast .allo-docsuite .bg-sky-600, .theme-contrast .allo-docsuite .bg-sky-700, .theme-contrast .allo-docsuite .bg-sky-800, .theme-contrast .allo-docsuite .bg-sky-900, .theme-contrast .allo-docsuite [class~="bg-sky-950/50"], .theme-contrast .allo-docsuite .bg-slate, .theme-contrast .allo-docsuite .bg-slate-100, .theme-contrast .allo-docsuite [class~="bg-slate-100/90"], .theme-contrast .allo-docsuite [class~="bg-slate-100/95"], .theme-contrast .allo-docsuite .bg-slate-200, .theme-contrast .allo-docsuite [class~="bg-slate-200/50"], .theme-contrast .allo-docsuite [class~="bg-slate-200/80"], .theme-contrast .allo-docsuite .bg-slate-300, .theme-contrast .allo-docsuite .bg-slate-400, .theme-contrast .allo-docsuite .bg-slate-50, .theme-contrast .allo-docsuite [class~="bg-slate-50/30"], .theme-contrast .allo-docsuite [class~="bg-slate-50/50"], .theme-contrast .allo-docsuite [class~="bg-slate-50/60"], .theme-contrast .allo-docsuite [class~="bg-slate-50/70"], .theme-contrast .allo-docsuite [class~="bg-slate-50/80"], .theme-contrast .allo-docsuite [class~="bg-slate-50/90"], .theme-contrast .allo-docsuite .bg-slate-500, .theme-contrast .allo-docsuite [class~="bg-slate-500/20"], .theme-contrast .allo-docsuite .bg-slate-600, .theme-contrast .allo-docsuite .bg-slate-700, .theme-contrast .allo-docsuite [class~="bg-slate-700/50"], .theme-contrast .allo-docsuite [class~="bg-slate-700/70"], .theme-contrast .allo-docsuite [class~="bg-slate-700/80"], .theme-contrast .allo-docsuite [class~="bg-slate-700/90"], .theme-contrast .allo-docsuite .bg-slate-800, .theme-contrast .allo-docsuite [class~="bg-slate-800/40"], .theme-contrast .allo-docsuite [class~="bg-slate-800/50"], .theme-contrast .allo-docsuite [class~="bg-slate-800/60"], .theme-contrast .allo-docsuite [class~="bg-slate-800/70"], .theme-contrast .allo-docsuite [class~="bg-slate-800/80"], .theme-contrast .allo-docsuite [class~="bg-slate-800/90"], .theme-contrast .allo-docsuite [class~="bg-slate-800/95"], .theme-contrast .allo-docsuite .bg-slate-900, .theme-contrast .allo-docsuite [class~="bg-slate-900/40"], .theme-contrast .allo-docsuite [class~="bg-slate-900/50"], .theme-contrast .allo-docsuite [class~="bg-slate-900/60"], .theme-contrast .allo-docsuite [class~="bg-slate-900/70"], .theme-contrast .allo-docsuite [class~="bg-slate-900/75"], .theme-contrast .allo-docsuite [class~="bg-slate-900/80"], .theme-contrast .allo-docsuite [class~="bg-slate-900/85"], .theme-contrast .allo-docsuite [class~="bg-slate-900/90"], .theme-contrast .allo-docsuite [class~="bg-slate-900/95"], .theme-contrast .allo-docsuite .bg-slate-950, .theme-contrast .allo-docsuite [class~="bg-slate-950/20"], .theme-contrast .allo-docsuite [class~="bg-slate-950/25"], .theme-contrast .allo-docsuite [class~="bg-slate-950/30"], .theme-contrast .allo-docsuite [class~="bg-slate-950/35"], .theme-contrast .allo-docsuite [class~="bg-slate-950/40"], .theme-contrast .allo-docsuite [class~="bg-slate-950/45"], .theme-contrast .allo-docsuite [class~="bg-slate-950/55"], .theme-contrast .allo-docsuite [class~="bg-slate-950/60"], .theme-contrast .allo-docsuite [class~="bg-slate-950/70"], .theme-contrast .allo-docsuite [class~="bg-slate-950/75"], .theme-contrast .allo-docsuite [class~="bg-slate-950/80"], .theme-contrast .allo-docsuite [class~="bg-slate-950/85"], .theme-contrast .allo-docsuite [class~="bg-slate-950/90"], .theme-contrast .allo-docsuite [class~="bg-slate-950/95"], .theme-contrast .allo-docsuite .bg-stone-50, .theme-contrast .allo-docsuite .bg-stone-700, .theme-contrast .allo-docsuite .bg-teal, .theme-contrast .allo-docsuite .bg-teal-100, .theme-contrast .allo-docsuite [class~="bg-teal-100/70"], .theme-contrast .allo-docsuite .bg-teal-200, .theme-contrast .allo-docsuite [class~="bg-teal-200/60"], .theme-contrast .allo-docsuite [class~="bg-teal-200/80"], .theme-contrast .allo-docsuite .bg-teal-300, .theme-contrast .allo-docsuite .bg-teal-400, .theme-contrast .allo-docsuite .bg-teal-50, .theme-contrast .allo-docsuite [class~="bg-teal-50/30"], .theme-contrast .allo-docsuite [class~="bg-teal-50/40"], .theme-contrast .allo-docsuite [class~="bg-teal-50/50"], .theme-contrast .allo-docsuite [class~="bg-teal-50/60"], .theme-contrast .allo-docsuite [class~="bg-teal-50/70"], .theme-contrast .allo-docsuite [class~="bg-teal-50/80"], .theme-contrast .allo-docsuite [class~="bg-teal-50/90"], .theme-contrast .allo-docsuite .bg-teal-500, .theme-contrast .allo-docsuite [class~="bg-teal-500/15"], .theme-contrast .allo-docsuite .bg-teal-600, .theme-contrast .allo-docsuite .bg-teal-700, .theme-contrast .allo-docsuite .bg-teal-800, .theme-contrast .allo-docsuite .bg-teal-900, .theme-contrast .allo-docsuite .bg-teal-950, .theme-contrast .allo-docsuite [class~="bg-teal-950/50"], .theme-contrast .allo-docsuite .bg-violet, .theme-contrast .allo-docsuite .bg-violet-100, .theme-contrast .allo-docsuite .bg-violet-200, .theme-contrast .allo-docsuite [class~="bg-violet-200/20"], .theme-contrast .allo-docsuite [class~="bg-violet-200/50"], .theme-contrast .allo-docsuite .bg-violet-400, .theme-contrast .allo-docsuite .bg-violet-50, .theme-contrast .allo-docsuite [class~="bg-violet-50/40"], .theme-contrast .allo-docsuite [class~="bg-violet-50/50"], .theme-contrast .allo-docsuite [class~="bg-violet-50/60"], .theme-contrast .allo-docsuite [class~="bg-violet-50/70"], .theme-contrast .allo-docsuite .bg-violet-500, .theme-contrast .allo-docsuite .bg-violet-600, .theme-contrast .allo-docsuite [class~="bg-violet-600/30"], .theme-contrast .allo-docsuite [class~="bg-violet-600/70"], .theme-contrast .allo-docsuite .bg-violet-700, .theme-contrast .allo-docsuite [class~="bg-violet-700/25"], .theme-contrast .allo-docsuite .bg-violet-800, .theme-contrast .allo-docsuite .bg-violet-900, .theme-contrast .allo-docsuite [class~="bg-violet-900/40"], .theme-contrast .allo-docsuite .bg-white, .theme-contrast .allo-docsuite [class~="bg-white/10"], .theme-contrast .allo-docsuite [class~="bg-white/15"], .theme-contrast .allo-docsuite [class~="bg-white/20"], .theme-contrast .allo-docsuite [class~="bg-white/25"], .theme-contrast .allo-docsuite [class~="bg-white/30"], .theme-contrast .allo-docsuite [class~="bg-white/35"], .theme-contrast .allo-docsuite [class~="bg-white/5"], .theme-contrast .allo-docsuite [class~="bg-white/50"], .theme-contrast .allo-docsuite [class~="bg-white/60"], .theme-contrast .allo-docsuite [class~="bg-white/70"], .theme-contrast .allo-docsuite [class~="bg-white/80"], .theme-contrast .allo-docsuite [class~="bg-white/85"], .theme-contrast .allo-docsuite [class~="bg-white/90"], .theme-contrast .allo-docsuite [class~="bg-white/95"], .theme-contrast .allo-docsuite .bg-yellow-100, .theme-contrast .allo-docsuite [class~="bg-yellow-100/5"], .theme-contrast .allo-docsuite .bg-yellow-200, .theme-contrast .allo-docsuite [class~="bg-yellow-200/30"], .theme-contrast .allo-docsuite .bg-yellow-300, .theme-contrast .allo-docsuite .bg-yellow-400, .theme-contrast .allo-docsuite [class~="bg-yellow-400/15"], .theme-contrast .allo-docsuite [class~="bg-yellow-400/20"], .theme-contrast .allo-docsuite [class~="bg-yellow-400/30"], .theme-contrast .allo-docsuite .bg-yellow-50, .theme-contrast .allo-docsuite [class~="bg-yellow-50/60"], .theme-contrast .allo-docsuite [class~="bg-yellow-50/70"], .theme-contrast .allo-docsuite .bg-yellow-500, .theme-contrast .allo-docsuite [class~="bg-yellow-500/20"], .theme-contrast .allo-docsuite .bg-yellow-700, .theme-contrast .allo-docsuite .bg-yellow-800, .theme-contrast .allo-docsuite .bg-yellow-900, .theme-contrast .allo-docsuite .bg-yellow-950, .theme-contrast .allo-docsuite .bg-zinc-500, .theme-contrast .allo-docsuite .bg-zinc-600 { background-color:#000000 !important; }
.theme-contrast .allo-docsuite .from-amber-100, .theme-contrast .allo-docsuite [class~="from-amber-100/50"], .theme-contrast .allo-docsuite .from-amber-300, .theme-contrast .allo-docsuite .from-amber-400, .theme-contrast .allo-docsuite [class~="from-amber-400/20"], .theme-contrast .allo-docsuite .from-amber-50, .theme-contrast .allo-docsuite [class~="from-amber-50/80"], .theme-contrast .allo-docsuite [class~="from-amber-600/80"], .theme-contrast .allo-docsuite .from-amber-700, .theme-contrast .allo-docsuite .from-amber-800, .theme-contrast .allo-docsuite .from-amber-900, .theme-contrast .allo-docsuite [class~="from-amber-900/40"], .theme-contrast .allo-docsuite .from-black, .theme-contrast .allo-docsuite .from-blue-100, .theme-contrast .allo-docsuite [class~="from-blue-100/50"], .theme-contrast .allo-docsuite .from-blue-400, .theme-contrast .allo-docsuite .from-blue-50, .theme-contrast .allo-docsuite [class~="from-blue-50/60"], .theme-contrast .allo-docsuite .from-blue-500, .theme-contrast .allo-docsuite .from-blue-700, .theme-contrast .allo-docsuite .from-blue-800, .theme-contrast .allo-docsuite [class~="from-blue-900/40"], .theme-contrast .allo-docsuite .from-cyan-400, .theme-contrast .allo-docsuite .from-cyan-50, .theme-contrast .allo-docsuite [class~="from-cyan-50/60"], .theme-contrast .allo-docsuite [class~="from-cyan-50/80"], .theme-contrast .allo-docsuite .from-cyan-600, .theme-contrast .allo-docsuite .from-cyan-700, .theme-contrast .allo-docsuite .from-cyan-800, .theme-contrast .allo-docsuite [class~="from-cyan-900/40"], .theme-contrast .allo-docsuite .from-emerald, .theme-contrast .allo-docsuite .from-emerald-400, .theme-contrast .allo-docsuite [class~="from-emerald-400/20"], .theme-contrast .allo-docsuite .from-emerald-50, .theme-contrast .allo-docsuite .from-emerald-700, .theme-contrast .allo-docsuite .from-emerald-800, .theme-contrast .allo-docsuite [class~="from-emerald-900/40"], .theme-contrast .allo-docsuite .from-fuchsia-50, .theme-contrast .allo-docsuite .from-fuchsia-700, .theme-contrast .allo-docsuite .from-green-400, .theme-contrast .allo-docsuite .from-green-50, .theme-contrast .allo-docsuite .from-green-500, .theme-contrast .allo-docsuite .from-green-600, .theme-contrast .allo-docsuite .from-green-700, .theme-contrast .allo-docsuite .from-green-800, .theme-contrast .allo-docsuite .from-green-900, .theme-contrast .allo-docsuite .from-indigo, .theme-contrast .allo-docsuite .from-indigo-100, .theme-contrast .allo-docsuite .from-indigo-200, .theme-contrast .allo-docsuite .from-indigo-400, .theme-contrast .allo-docsuite .from-indigo-50, .theme-contrast .allo-docsuite [class~="from-indigo-50/60"], .theme-contrast .allo-docsuite [class~="from-indigo-50/70"], .theme-contrast .allo-docsuite [class~="from-indigo-50/80"], .theme-contrast .allo-docsuite [class~="from-indigo-50/95"], .theme-contrast .allo-docsuite .from-indigo-500, .theme-contrast .allo-docsuite [class~="from-indigo-500/5"], .theme-contrast .allo-docsuite .from-indigo-600, .theme-contrast .allo-docsuite .from-indigo-700, .theme-contrast .allo-docsuite .from-indigo-800, .theme-contrast .allo-docsuite [class~="from-indigo-900/40"], .theme-contrast .allo-docsuite [class~="from-indigo-900/50"], .theme-contrast .allo-docsuite .from-indigo-950, .theme-contrast .allo-docsuite .from-lime-700, .theme-contrast .allo-docsuite .from-orange-50, .theme-contrast .allo-docsuite [class~="from-orange-50/80"], .theme-contrast .allo-docsuite .from-orange-600, .theme-contrast .allo-docsuite .from-orange-700, .theme-contrast .allo-docsuite .from-orange-800, .theme-contrast .allo-docsuite .from-pink-100, .theme-contrast .allo-docsuite .from-pink-700, .theme-contrast .allo-docsuite [class~="from-pink-900/40"], .theme-contrast .allo-docsuite .from-purple, .theme-contrast .allo-docsuite .from-purple-50, .theme-contrast .allo-docsuite .from-purple-500, .theme-contrast .allo-docsuite .from-purple-700, .theme-contrast .allo-docsuite .from-purple-800, .theme-contrast .allo-docsuite .from-purple-900, .theme-contrast .allo-docsuite [class~="from-purple-900/40"], .theme-contrast .allo-docsuite [class~="from-red-50/70"], .theme-contrast .allo-docsuite .from-red-600, .theme-contrast .allo-docsuite .from-red-700, .theme-contrast .allo-docsuite .from-red-800, .theme-contrast .allo-docsuite .from-red-900, .theme-contrast .allo-docsuite [class~="from-rose-100/50"], .theme-contrast .allo-docsuite .from-rose-50, .theme-contrast .allo-docsuite .from-rose-500, .theme-contrast .allo-docsuite .from-rose-600, .theme-contrast .allo-docsuite .from-rose-700, .theme-contrast .allo-docsuite [class~="from-rose-900/40"], .theme-contrast .allo-docsuite .from-sky-50, .theme-contrast .allo-docsuite [class~="from-sky-50/80"], .theme-contrast .allo-docsuite .from-sky-500, .theme-contrast .allo-docsuite .from-sky-700, .theme-contrast .allo-docsuite [class~="from-sky-900/40"], .theme-contrast .allo-docsuite .from-slate, .theme-contrast .allo-docsuite .from-slate-50, .theme-contrast .allo-docsuite .from-slate-600, .theme-contrast .allo-docsuite .from-slate-700, .theme-contrast .allo-docsuite .from-slate-800, .theme-contrast .allo-docsuite .from-slate-900, .theme-contrast .allo-docsuite .from-slate-950, .theme-contrast .allo-docsuite .from-stone-700, .theme-contrast .allo-docsuite .from-teal-50, .theme-contrast .allo-docsuite [class~="from-teal-50/80"], .theme-contrast .allo-docsuite .from-teal-500, .theme-contrast .allo-docsuite .from-teal-600, .theme-contrast .allo-docsuite .from-teal-700, .theme-contrast .allo-docsuite .from-violet, .theme-contrast .allo-docsuite .from-violet-100, .theme-contrast .allo-docsuite .from-violet-50, .theme-contrast .allo-docsuite .from-violet-500, .theme-contrast .allo-docsuite .from-violet-600, .theme-contrast .allo-docsuite .from-violet-700, .theme-contrast .allo-docsuite .from-violet-800, .theme-contrast .allo-docsuite [class~="from-violet-900/40"], .theme-contrast .allo-docsuite [class~="from-violet-950/95"], .theme-contrast .allo-docsuite .from-white, .theme-contrast .allo-docsuite .from-yellow-300, .theme-contrast .allo-docsuite .from-yellow-400, .theme-contrast .allo-docsuite .from-yellow-50, .theme-contrast .allo-docsuite .from-yellow-700, .theme-contrast .allo-docsuite .from-zinc-700, .theme-contrast .allo-docsuite .to-amber-50, .theme-contrast .allo-docsuite [class~="to-amber-50/40"], .theme-contrast .allo-docsuite .to-amber-500, .theme-contrast .allo-docsuite .to-amber-600, .theme-contrast .allo-docsuite .to-amber-700, .theme-contrast .allo-docsuite .to-amber-800, .theme-contrast .allo-docsuite [class~="to-amber-800/20"], .theme-contrast .allo-docsuite [class~="to-amber-800/80"], .theme-contrast .allo-docsuite [class~="to-blue-200/30"], .theme-contrast .allo-docsuite .to-blue-50, .theme-contrast .allo-docsuite .to-blue-500, .theme-contrast .allo-docsuite .to-blue-600, .theme-contrast .allo-docsuite .to-blue-700, .theme-contrast .allo-docsuite .to-blue-800, .theme-contrast .allo-docsuite [class~="to-blue-900/40"], .theme-contrast .allo-docsuite [class~="to-cyan-100/40"], .theme-contrast .allo-docsuite .to-cyan-400, .theme-contrast .allo-docsuite [class~="to-cyan-400/10"], .theme-contrast .allo-docsuite .to-cyan-50, .theme-contrast .allo-docsuite .to-cyan-500, .theme-contrast .allo-docsuite .to-cyan-700, .theme-contrast .allo-docsuite .to-emerald-400, .theme-contrast .allo-docsuite .to-emerald-50, .theme-contrast .allo-docsuite .to-emerald-500, .theme-contrast .allo-docsuite .to-emerald-600, .theme-contrast .allo-docsuite .to-emerald-700, .theme-contrast .allo-docsuite .to-emerald-800, .theme-contrast .allo-docsuite .to-emerald-900, .theme-contrast .allo-docsuite .to-fuchsia-100, .theme-contrast .allo-docsuite .to-fuchsia-50, .theme-contrast .allo-docsuite .to-fuchsia-500, .theme-contrast .allo-docsuite .to-fuchsia-700, .theme-contrast .allo-docsuite [class~="to-fuchsia-900/40"], .theme-contrast .allo-docsuite .to-gray-800, .theme-contrast .allo-docsuite .to-gray-900, .theme-contrast .allo-docsuite .to-green-800, .theme-contrast .allo-docsuite .to-indigo-100, .theme-contrast .allo-docsuite [class~="to-indigo-100/40"], .theme-contrast .allo-docsuite .to-indigo-200, .theme-contrast .allo-docsuite .to-indigo-300, .theme-contrast .allo-docsuite .to-indigo-50, .theme-contrast .allo-docsuite [class~="to-indigo-50/30"], .theme-contrast .allo-docsuite [class~="to-indigo-50/40"], .theme-contrast .allo-docsuite [class~="to-indigo-50/50"], .theme-contrast .allo-docsuite .to-indigo-500, .theme-contrast .allo-docsuite .to-indigo-600, .theme-contrast .allo-docsuite .to-indigo-700, .theme-contrast .allo-docsuite .to-indigo-800, .theme-contrast .allo-docsuite .to-indigo-900, .theme-contrast .allo-docsuite [class~="to-indigo-900/40"], .theme-contrast .allo-docsuite [class~="to-indigo-950/95"], .theme-contrast .allo-docsuite .to-lime-50, .theme-contrast .allo-docsuite .to-orange-100, .theme-contrast .allo-docsuite [class~="to-orange-100/40"], .theme-contrast .allo-docsuite .to-orange-400, .theme-contrast .allo-docsuite .to-orange-50, .theme-contrast .allo-docsuite .to-orange-500, .theme-contrast .allo-docsuite [class~="to-orange-500/20"], .theme-contrast .allo-docsuite .to-orange-700, .theme-contrast .allo-docsuite .to-orange-800, .theme-contrast .allo-docsuite .to-orange-900, .theme-contrast .allo-docsuite [class~="to-orange-900/40"], .theme-contrast .allo-docsuite .to-pink-50, .theme-contrast .allo-docsuite .to-pink-500, .theme-contrast .allo-docsuite .to-pink-700, .theme-contrast .allo-docsuite [class~="to-pink-900/40"], .theme-contrast .allo-docsuite .to-purple-100, .theme-contrast .allo-docsuite .to-purple-50, .theme-contrast .allo-docsuite [class~="to-purple-50/80"], .theme-contrast .allo-docsuite [class~="to-purple-50/95"], .theme-contrast .allo-docsuite .to-purple-500, .theme-contrast .allo-docsuite .to-purple-600, .theme-contrast .allo-docsuite .to-purple-700, .theme-contrast .allo-docsuite .to-purple-800, .theme-contrast .allo-docsuite [class~="to-purple-900/40"], .theme-contrast .allo-docsuite .to-purple-950, .theme-contrast .allo-docsuite .to-red-50, .theme-contrast .allo-docsuite .to-red-500, .theme-contrast .allo-docsuite .to-red-700, .theme-contrast .allo-docsuite [class~="to-rose-100/50"], .theme-contrast .allo-docsuite [class~="to-rose-200/30"], .theme-contrast .allo-docsuite .to-rose-50, .theme-contrast .allo-docsuite [class~="to-rose-50/30"], .theme-contrast .allo-docsuite .to-rose-700, .theme-contrast .allo-docsuite .to-rose-800, .theme-contrast .allo-docsuite .to-rose-900, .theme-contrast .allo-docsuite [class~="to-rose-900/40"], .theme-contrast .allo-docsuite .to-sky-50, .theme-contrast .allo-docsuite .to-sky-500, .theme-contrast .allo-docsuite .to-sky-700, .theme-contrast .allo-docsuite .to-sky-800, .theme-contrast .allo-docsuite [class~="to-sky-900/40"], .theme-contrast .allo-docsuite .to-slate-50, .theme-contrast .allo-docsuite .to-slate-700, .theme-contrast .allo-docsuite .to-slate-800, .theme-contrast .allo-docsuite .to-slate-900, .theme-contrast .allo-docsuite .to-stone-700, .theme-contrast .allo-docsuite .to-stone-800, .theme-contrast .allo-docsuite [class~="to-teal-100/40"], .theme-contrast .allo-docsuite .to-teal-400, .theme-contrast .allo-docsuite .to-teal-50, .theme-contrast .allo-docsuite .to-teal-700, .theme-contrast .allo-docsuite .to-teal-800, .theme-contrast .allo-docsuite .to-teal-900, .theme-contrast .allo-docsuite .to-violet-100, .theme-contrast .allo-docsuite .to-violet-50, .theme-contrast .allo-docsuite [class~="to-violet-50/30"], .theme-contrast .allo-docsuite [class~="to-violet-50/40"], .theme-contrast .allo-docsuite .to-violet-500, .theme-contrast .allo-docsuite .to-violet-600, .theme-contrast .allo-docsuite .to-violet-700, .theme-contrast .allo-docsuite .to-violet-800, .theme-contrast .allo-docsuite .to-violet-900, .theme-contrast .allo-docsuite [class~="to-violet-900/50"], .theme-contrast .allo-docsuite .to-white, .theme-contrast .allo-docsuite .to-yellow-300, .theme-contrast .allo-docsuite .to-yellow-50, .theme-contrast .allo-docsuite .to-yellow-500, .theme-contrast .allo-docsuite .to-yellow-700, .theme-contrast .allo-docsuite .to-zinc-800, .theme-contrast .allo-docsuite .via-amber-400, .theme-contrast .allo-docsuite [class~="via-black/40"], .theme-contrast .allo-docsuite [class~="via-blue-50/40"], .theme-contrast .allo-docsuite .via-emerald-900, .theme-contrast .allo-docsuite [class~="via-green-50/30"], .theme-contrast .allo-docsuite .via-indigo-100, .theme-contrast .allo-docsuite [class~="via-indigo-50/40"], .theme-contrast .allo-docsuite [class~="via-indigo-50/50"], .theme-contrast .allo-docsuite .via-indigo-500, .theme-contrast .allo-docsuite .via-indigo-900, .theme-contrast .allo-docsuite .via-indigo-950, .theme-contrast .allo-docsuite .via-orange-300, .theme-contrast .allo-docsuite .via-orange-50, .theme-contrast .allo-docsuite [class~="via-orange-50/40"], .theme-contrast .allo-docsuite .via-purple-50, .theme-contrast .allo-docsuite .via-purple-500, .theme-contrast .allo-docsuite .via-purple-700, .theme-contrast .allo-docsuite .via-purple-900, .theme-contrast .allo-docsuite .via-sky-50, .theme-contrast .allo-docsuite .via-slate-900, .theme-contrast .allo-docsuite .via-teal-50, .theme-contrast .allo-docsuite .via-violet-50, .theme-contrast .allo-docsuite .via-white, .theme-contrast .allo-docsuite [class~="via-white/20"], .theme-contrast .allo-docsuite [class~="via-white/30"] { background-image:none !important;background-color:#000000 !important; }
.theme-contrast .allo-docsuite .border-amber-100, .theme-contrast .allo-docsuite [class~="border-amber-100/50"], .theme-contrast .allo-docsuite .border-amber-200, .theme-contrast .allo-docsuite [class~="border-amber-200/30"], .theme-contrast .allo-docsuite [class~="border-amber-200/50"], .theme-contrast .allo-docsuite [class~="border-amber-200/60"], .theme-contrast .allo-docsuite [class~="border-amber-200/80"], .theme-contrast .allo-docsuite .border-amber-300, .theme-contrast .allo-docsuite [class~="border-amber-300/30"], .theme-contrast .allo-docsuite [class~="border-amber-300/40"], .theme-contrast .allo-docsuite [class~="border-amber-300/60"], .theme-contrast .allo-docsuite [class~="border-amber-300/90"], .theme-contrast .allo-docsuite .border-amber-400, .theme-contrast .allo-docsuite [class~="border-amber-400/40"], .theme-contrast .allo-docsuite [class~="border-amber-400/50"], .theme-contrast .allo-docsuite [class~="border-amber-400/60"], .theme-contrast .allo-docsuite [class~="border-amber-400/70"], .theme-contrast .allo-docsuite .border-amber-500, .theme-contrast .allo-docsuite [class~="border-amber-500/30"], .theme-contrast .allo-docsuite [class~="border-amber-500/40"], .theme-contrast .allo-docsuite [class~="border-amber-500/50"], .theme-contrast .allo-docsuite .border-amber-600, .theme-contrast .allo-docsuite [class~="border-amber-600/30"], .theme-contrast .allo-docsuite .border-amber-700, .theme-contrast .allo-docsuite [class~="border-amber-700/50"], .theme-contrast .allo-docsuite .border-amber-800, .theme-contrast .allo-docsuite .border-black, .theme-contrast .allo-docsuite [class~="border-black/15"], .theme-contrast .allo-docsuite [class~="border-black/20"], .theme-contrast .allo-docsuite [class~="border-black/5"], .theme-contrast .allo-docsuite .border-blue-100, .theme-contrast .allo-docsuite .border-blue-200, .theme-contrast .allo-docsuite [class~="border-blue-200/50"], .theme-contrast .allo-docsuite [class~="border-blue-200/70"], .theme-contrast .allo-docsuite .border-blue-300, .theme-contrast .allo-docsuite [class~="border-blue-300/30"], .theme-contrast .allo-docsuite [class~="border-blue-300/40"], .theme-contrast .allo-docsuite .border-blue-400, .theme-contrast .allo-docsuite [class~="border-blue-400/50"], .theme-contrast .allo-docsuite .border-blue-500, .theme-contrast .allo-docsuite [class~="border-blue-500/30"], .theme-contrast .allo-docsuite [class~="border-blue-500/40"], .theme-contrast .allo-docsuite .border-blue-600, .theme-contrast .allo-docsuite .border-blue-700, .theme-contrast .allo-docsuite .border-blue-800, .theme-contrast .allo-docsuite .border-cyan-100, .theme-contrast .allo-docsuite .border-cyan-200, .theme-contrast .allo-docsuite .border-cyan-300, .theme-contrast .allo-docsuite [class~="border-cyan-300/25"], .theme-contrast .allo-docsuite [class~="border-cyan-300/80"], .theme-contrast .allo-docsuite .border-cyan-400, .theme-contrast .allo-docsuite [class~="border-cyan-400/40"], .theme-contrast .allo-docsuite .border-cyan-500, .theme-contrast .allo-docsuite [class~="border-cyan-500/30"], .theme-contrast .allo-docsuite .border-cyan-600, .theme-contrast .allo-docsuite .border-cyan-700, .theme-contrast .allo-docsuite .border-cyan-800, .theme-contrast .allo-docsuite [class~="border-cyan-800/50"], .theme-contrast .allo-docsuite .border-emerald-100, .theme-contrast .allo-docsuite [class~="border-emerald-100/50"], .theme-contrast .allo-docsuite .border-emerald-200, .theme-contrast .allo-docsuite [class~="border-emerald-200/60"], .theme-contrast .allo-docsuite .border-emerald-300, .theme-contrast .allo-docsuite [class~="border-emerald-300/30"], .theme-contrast .allo-docsuite [class~="border-emerald-300/40"], .theme-contrast .allo-docsuite [class~="border-emerald-300/50"], .theme-contrast .allo-docsuite [class~="border-emerald-300/60"], .theme-contrast .allo-docsuite [class~="border-emerald-300/80"], .theme-contrast .allo-docsuite [class~="border-emerald-300/90"], .theme-contrast .allo-docsuite .border-emerald-400, .theme-contrast .allo-docsuite [class~="border-emerald-400/40"], .theme-contrast .allo-docsuite [class~="border-emerald-400/50"], .theme-contrast .allo-docsuite [class~="border-emerald-400/60"], .theme-contrast .allo-docsuite [class~="border-emerald-400/80"], .theme-contrast .allo-docsuite .border-emerald-500, .theme-contrast .allo-docsuite [class~="border-emerald-500/30"], .theme-contrast .allo-docsuite [class~="border-emerald-500/40"], .theme-contrast .allo-docsuite [class~="border-emerald-500/50"], .theme-contrast .allo-docsuite [class~="border-emerald-500/60"], .theme-contrast .allo-docsuite .border-emerald-600, .theme-contrast .allo-docsuite .border-emerald-700, .theme-contrast .allo-docsuite .border-emerald-800, .theme-contrast .allo-docsuite .border-fuchsia-100, .theme-contrast .allo-docsuite .border-fuchsia-200, .theme-contrast .allo-docsuite [class~="border-fuchsia-200/80"], .theme-contrast .allo-docsuite .border-fuchsia-300, .theme-contrast .allo-docsuite .border-fuchsia-400, .theme-contrast .allo-docsuite [class~="border-fuchsia-400/40"], .theme-contrast .allo-docsuite .border-fuchsia-500, .theme-contrast .allo-docsuite [class~="border-fuchsia-500/20"], .theme-contrast .allo-docsuite [class~="border-fuchsia-500/30"], .theme-contrast .allo-docsuite [class~="border-fuchsia-500/40"], .theme-contrast .allo-docsuite [class~="border-fuchsia-500/50"], .theme-contrast .allo-docsuite .border-fuchsia-600, .theme-contrast .allo-docsuite .border-fuchsia-700, .theme-contrast .allo-docsuite .border-gray-300, .theme-contrast .allo-docsuite .border-green-100, .theme-contrast .allo-docsuite .border-green-200, .theme-contrast .allo-docsuite [class~="border-green-200/50"], .theme-contrast .allo-docsuite .border-green-300, .theme-contrast .allo-docsuite .border-green-400, .theme-contrast .allo-docsuite .border-green-500, .theme-contrast .allo-docsuite [class~="border-green-500/50"], .theme-contrast .allo-docsuite .border-green-600, .theme-contrast .allo-docsuite .border-green-700, .theme-contrast .allo-docsuite .border-indigo-100, .theme-contrast .allo-docsuite [class~="border-indigo-100/50"], .theme-contrast .allo-docsuite .border-indigo-200, .theme-contrast .allo-docsuite [class~="border-indigo-200/50"], .theme-contrast .allo-docsuite [class~="border-indigo-200/60"], .theme-contrast .allo-docsuite [class~="border-indigo-200/70"], .theme-contrast .allo-docsuite [class~="border-indigo-200/80"], .theme-contrast .allo-docsuite .border-indigo-300, .theme-contrast .allo-docsuite [class~="border-indigo-300/30"], .theme-contrast .allo-docsuite [class~="border-indigo-300/60"], .theme-contrast .allo-docsuite [class~="border-indigo-300/70"], .theme-contrast .allo-docsuite .border-indigo-400, .theme-contrast .allo-docsuite [class~="border-indigo-400/30"], .theme-contrast .allo-docsuite [class~="border-indigo-400/40"], .theme-contrast .allo-docsuite [class~="border-indigo-400/50"], .theme-contrast .allo-docsuite [class~="border-indigo-400/60"], .theme-contrast .allo-docsuite [class~="border-indigo-400/70"], .theme-contrast .allo-docsuite .border-indigo-50, .theme-contrast .allo-docsuite .border-indigo-500, .theme-contrast .allo-docsuite [class~="border-indigo-500/20"], .theme-contrast .allo-docsuite [class~="border-indigo-500/30"], .theme-contrast .allo-docsuite [class~="border-indigo-500/40"], .theme-contrast .allo-docsuite [class~="border-indigo-500/50"], .theme-contrast .allo-docsuite [class~="border-indigo-500/60"], .theme-contrast .allo-docsuite .border-indigo-600, .theme-contrast .allo-docsuite [class~="border-indigo-600/60"], .theme-contrast .allo-docsuite .border-indigo-700, .theme-contrast .allo-docsuite [class~="border-indigo-700/70"], .theme-contrast .allo-docsuite .border-indigo-800, .theme-contrast .allo-docsuite .border-indigo-900, .theme-contrast .allo-docsuite .border-lime-200, .theme-contrast .allo-docsuite .border-lime-300, .theme-contrast .allo-docsuite [class~="border-lime-500/30"], .theme-contrast .allo-docsuite .border-orange-100, .theme-contrast .allo-docsuite .border-orange-200, .theme-contrast .allo-docsuite .border-orange-300, .theme-contrast .allo-docsuite .border-orange-400, .theme-contrast .allo-docsuite .border-orange-500, .theme-contrast .allo-docsuite .border-orange-600, .theme-contrast .allo-docsuite .border-pink-100, .theme-contrast .allo-docsuite .border-pink-200, .theme-contrast .allo-docsuite .border-pink-300, .theme-contrast .allo-docsuite .border-pink-400, .theme-contrast .allo-docsuite .border-pink-500, .theme-contrast .allo-docsuite [class~="border-pink-500/30"], .theme-contrast .allo-docsuite .border-pink-600, .theme-contrast .allo-docsuite .border-purple-100, .theme-contrast .allo-docsuite .border-purple-200, .theme-contrast .allo-docsuite [class~="border-purple-200/70"], .theme-contrast .allo-docsuite .border-purple-300, .theme-contrast .allo-docsuite .border-purple-400, .theme-contrast .allo-docsuite .border-purple-500, .theme-contrast .allo-docsuite [class~="border-purple-500/30"], .theme-contrast .allo-docsuite [class~="border-purple-500/40"], .theme-contrast .allo-docsuite .border-purple-600, .theme-contrast .allo-docsuite .border-purple-700, .theme-contrast .allo-docsuite [class~="border-purple-700/50"], .theme-contrast .allo-docsuite .border-red-100, .theme-contrast .allo-docsuite .border-red-200, .theme-contrast .allo-docsuite [class~="border-red-200/60"], .theme-contrast .allo-docsuite .border-red-300, .theme-contrast .allo-docsuite .border-red-400, .theme-contrast .allo-docsuite [class~="border-red-400/50"], .theme-contrast .allo-docsuite .border-red-500, .theme-contrast .allo-docsuite .border-red-600, .theme-contrast .allo-docsuite .border-red-700, .theme-contrast .allo-docsuite [class~="border-red-700/60"], .theme-contrast .allo-docsuite .border-rose-100, .theme-contrast .allo-docsuite .border-rose-200, .theme-contrast .allo-docsuite .border-rose-300, .theme-contrast .allo-docsuite [class~="border-rose-300/40"], .theme-contrast .allo-docsuite [class~="border-rose-300/50"], .theme-contrast .allo-docsuite [class~="border-rose-300/60"], .theme-contrast .allo-docsuite .border-rose-400, .theme-contrast .allo-docsuite [class~="border-rose-400/40"], .theme-contrast .allo-docsuite [class~="border-rose-400/70"], .theme-contrast .allo-docsuite .border-rose-500, .theme-contrast .allo-docsuite [class~="border-rose-500/30"], .theme-contrast .allo-docsuite [class~="border-rose-500/40"], .theme-contrast .allo-docsuite [class~="border-rose-500/50"], .theme-contrast .allo-docsuite .border-rose-600, .theme-contrast .allo-docsuite .border-rose-700, .theme-contrast .allo-docsuite .border-rose-800, .theme-contrast .allo-docsuite [class~="border-rose-900/60"], .theme-contrast .allo-docsuite .border-sky-100, .theme-contrast .allo-docsuite .border-sky-200, .theme-contrast .allo-docsuite [class~="border-sky-200/60"], .theme-contrast .allo-docsuite .border-sky-300, .theme-contrast .allo-docsuite [class~="border-sky-300/30"], .theme-contrast .allo-docsuite [class~="border-sky-300/60"], .theme-contrast .allo-docsuite .border-sky-400, .theme-contrast .allo-docsuite .border-sky-500, .theme-contrast .allo-docsuite [class~="border-sky-500/30"], .theme-contrast .allo-docsuite [class~="border-sky-500/40"], .theme-contrast .allo-docsuite .border-sky-600, .theme-contrast .allo-docsuite .border-sky-700, .theme-contrast .allo-docsuite .border-sky-800, .theme-contrast .allo-docsuite .border-slate-100, .theme-contrast .allo-docsuite .border-slate-200, .theme-contrast .allo-docsuite [class~="border-slate-200/50"], .theme-contrast .allo-docsuite [class~="border-slate-200/70"], .theme-contrast .allo-docsuite [class~="border-slate-200/80"], .theme-contrast .allo-docsuite [class~="border-slate-200/90"], .theme-contrast .allo-docsuite .border-slate-300, .theme-contrast .allo-docsuite .border-slate-400, .theme-contrast .allo-docsuite .border-slate-50, .theme-contrast .allo-docsuite .border-slate-500, .theme-contrast .allo-docsuite [class~="border-slate-500/30"], .theme-contrast .allo-docsuite [class~="border-slate-500/40"], .theme-contrast .allo-docsuite .border-slate-600, .theme-contrast .allo-docsuite .border-slate-700, .theme-contrast .allo-docsuite [class~="border-slate-700/50"], .theme-contrast .allo-docsuite [class~="border-slate-700/80"], .theme-contrast .allo-docsuite .border-slate-800, .theme-contrast .allo-docsuite .border-slate-900, .theme-contrast .allo-docsuite .border-stone-300, .theme-contrast .allo-docsuite .border-stone-500, .theme-contrast .allo-docsuite [class~="border-stone-500/20"], .theme-contrast .allo-docsuite [class~="border-stone-500/30"], .theme-contrast .allo-docsuite [class~="border-stone-500/40"], .theme-contrast .allo-docsuite .border-stone-700, .theme-contrast .allo-docsuite .border-teal-100, .theme-contrast .allo-docsuite [class~="border-teal-100/50"], .theme-contrast .allo-docsuite .border-teal-200, .theme-contrast .allo-docsuite [class~="border-teal-200/80"], .theme-contrast .allo-docsuite .border-teal-300, .theme-contrast .allo-docsuite [class~="border-teal-300/40"], .theme-contrast .allo-docsuite .border-teal-400, .theme-contrast .allo-docsuite [class~="border-teal-400/40"], .theme-contrast .allo-docsuite [class~="border-teal-400/50"], .theme-contrast .allo-docsuite [class~="border-teal-400/60"], .theme-contrast .allo-docsuite .border-teal-500, .theme-contrast .allo-docsuite [class~="border-teal-500/30"], .theme-contrast .allo-docsuite [class~="border-teal-500/40"], .theme-contrast .allo-docsuite .border-teal-600, .theme-contrast .allo-docsuite .border-teal-700, .theme-contrast .allo-docsuite .border-teal-800, .theme-contrast .allo-docsuite .border-teal-900, .theme-contrast .allo-docsuite .border-violet-100, .theme-contrast .allo-docsuite .border-violet-200, .theme-contrast .allo-docsuite [class~="border-violet-200/60"], .theme-contrast .allo-docsuite .border-violet-300, .theme-contrast .allo-docsuite [class~="border-violet-300/60"], .theme-contrast .allo-docsuite .border-violet-400, .theme-contrast .allo-docsuite [class~="border-violet-400/60"], .theme-contrast .allo-docsuite .border-violet-50, .theme-contrast .allo-docsuite .border-violet-500, .theme-contrast .allo-docsuite [class~="border-violet-500/30"], .theme-contrast .allo-docsuite .border-violet-600, .theme-contrast .allo-docsuite .border-violet-700, .theme-contrast .allo-docsuite .border-violet-800, .theme-contrast .allo-docsuite .border-white, .theme-contrast .allo-docsuite [class~="border-white/10"], .theme-contrast .allo-docsuite [class~="border-white/15"], .theme-contrast .allo-docsuite [class~="border-white/20"], .theme-contrast .allo-docsuite [class~="border-white/25"], .theme-contrast .allo-docsuite [class~="border-white/30"], .theme-contrast .allo-docsuite [class~="border-white/35"], .theme-contrast .allo-docsuite [class~="border-white/40"], .theme-contrast .allo-docsuite [class~="border-white/50"], .theme-contrast .allo-docsuite [class~="border-white/60"], .theme-contrast .allo-docsuite [class~="border-white/80"], .theme-contrast .allo-docsuite [class~="border-white/90"], .theme-contrast .allo-docsuite .border-yellow-100, .theme-contrast .allo-docsuite .border-yellow-200, .theme-contrast .allo-docsuite .border-yellow-300, .theme-contrast .allo-docsuite [class~="border-yellow-300/60"], .theme-contrast .allo-docsuite [class~="border-yellow-300/70"], .theme-contrast .allo-docsuite .border-yellow-400, .theme-contrast .allo-docsuite [class~="border-yellow-400/30"], .theme-contrast .allo-docsuite [class~="border-yellow-400/40"], .theme-contrast .allo-docsuite [class~="border-yellow-400/60"], .theme-contrast .allo-docsuite [class~="border-yellow-400/70"], .theme-contrast .allo-docsuite .border-yellow-500, .theme-contrast .allo-docsuite [class~="border-yellow-500/40"], .theme-contrast .allo-docsuite [class~="border-yellow-500/60"], .theme-contrast .allo-docsuite .border-yellow-600, .theme-contrast .allo-docsuite .border-yellow-800, .theme-contrast .allo-docsuite [class~="border-zinc-500/30"], .theme-contrast .allo-docsuite .divide-slate-100 > * + *, .theme-contrast .allo-docsuite .divide-slate-200 > * + *, .theme-contrast .allo-docsuite .divide-slate-700 > * + *, .theme-contrast .allo-docsuite .divide-violet-100 > * + *, .theme-contrast .allo-docsuite .divide-white > * + * { border-color:#ffff00 !important; }
.theme-contrast .allo-docsuite .text-amber, .theme-contrast .allo-docsuite .text-amber-100, .theme-contrast .allo-docsuite .text-amber-200, .theme-contrast .allo-docsuite .text-amber-300, .theme-contrast .allo-docsuite .text-amber-400, .theme-contrast .allo-docsuite .text-amber-50, .theme-contrast .allo-docsuite .text-amber-500, .theme-contrast .allo-docsuite .text-amber-600, .theme-contrast .allo-docsuite .text-amber-700, .theme-contrast .allo-docsuite .text-amber-800, .theme-contrast .allo-docsuite .text-amber-900, .theme-contrast .allo-docsuite .text-amber-950, .theme-contrast .allo-docsuite .text-black, .theme-contrast .allo-docsuite [class~="text-black/90"], .theme-contrast .allo-docsuite .text-blue, .theme-contrast .allo-docsuite .text-blue-100, .theme-contrast .allo-docsuite .text-blue-200, .theme-contrast .allo-docsuite .text-blue-300, .theme-contrast .allo-docsuite .text-blue-400, .theme-contrast .allo-docsuite .text-blue-50, .theme-contrast .allo-docsuite .text-blue-500, .theme-contrast .allo-docsuite .text-blue-600, .theme-contrast .allo-docsuite .text-blue-700, .theme-contrast .allo-docsuite .text-blue-800, .theme-contrast .allo-docsuite [class~="text-blue-800/80"], .theme-contrast .allo-docsuite .text-blue-900, .theme-contrast .allo-docsuite .text-blue-950, .theme-contrast .allo-docsuite .text-cyan, .theme-contrast .allo-docsuite .text-cyan-100, .theme-contrast .allo-docsuite .text-cyan-200, .theme-contrast .allo-docsuite .text-cyan-300, .theme-contrast .allo-docsuite .text-cyan-400, .theme-contrast .allo-docsuite .text-cyan-500, .theme-contrast .allo-docsuite .text-cyan-600, .theme-contrast .allo-docsuite .text-cyan-700, .theme-contrast .allo-docsuite .text-cyan-800, .theme-contrast .allo-docsuite .text-cyan-900, .theme-contrast .allo-docsuite [class~="text-cyan-900/80"], .theme-contrast .allo-docsuite .text-cyan-950, .theme-contrast .allo-docsuite .text-emerald, .theme-contrast .allo-docsuite .text-emerald-100, .theme-contrast .allo-docsuite .text-emerald-200, .theme-contrast .allo-docsuite .text-emerald-300, .theme-contrast .allo-docsuite .text-emerald-400, .theme-contrast .allo-docsuite .text-emerald-50, .theme-contrast .allo-docsuite .text-emerald-500, .theme-contrast .allo-docsuite .text-emerald-600, .theme-contrast .allo-docsuite .text-emerald-700, .theme-contrast .allo-docsuite .text-emerald-800, .theme-contrast .allo-docsuite .text-emerald-900, .theme-contrast .allo-docsuite .text-emerald-950, .theme-contrast .allo-docsuite .text-fuchsia, .theme-contrast .allo-docsuite .text-fuchsia-100, .theme-contrast .allo-docsuite .text-fuchsia-200, .theme-contrast .allo-docsuite .text-fuchsia-300, .theme-contrast .allo-docsuite [class~="text-fuchsia-300/70"], .theme-contrast .allo-docsuite .text-fuchsia-400, .theme-contrast .allo-docsuite .text-fuchsia-500, .theme-contrast .allo-docsuite .text-fuchsia-600, .theme-contrast .allo-docsuite .text-fuchsia-700, .theme-contrast .allo-docsuite .text-fuchsia-800, .theme-contrast .allo-docsuite .text-fuchsia-900, .theme-contrast .allo-docsuite [class~="text-fuchsia-900/90"], .theme-contrast .allo-docsuite .text-fuchsia-950, .theme-contrast .allo-docsuite .text-gray, .theme-contrast .allo-docsuite .text-gray-400, .theme-contrast .allo-docsuite .text-gray-600, .theme-contrast .allo-docsuite .text-green, .theme-contrast .allo-docsuite .text-green-200, .theme-contrast .allo-docsuite .text-green-300, .theme-contrast .allo-docsuite .text-green-400, .theme-contrast .allo-docsuite .text-green-500, .theme-contrast .allo-docsuite .text-green-600, .theme-contrast .allo-docsuite .text-green-700, .theme-contrast .allo-docsuite [class~="text-green-700/60"], .theme-contrast .allo-docsuite .text-green-800, .theme-contrast .allo-docsuite .text-green-900, .theme-contrast .allo-docsuite .text-green-950, .theme-contrast .allo-docsuite .text-indigo, .theme-contrast .allo-docsuite .text-indigo-100, .theme-contrast .allo-docsuite .text-indigo-200, .theme-contrast .allo-docsuite .text-indigo-300, .theme-contrast .allo-docsuite .text-indigo-400, .theme-contrast .allo-docsuite .text-indigo-50, .theme-contrast .allo-docsuite .text-indigo-500, .theme-contrast .allo-docsuite .text-indigo-600, .theme-contrast .allo-docsuite .text-indigo-700, .theme-contrast .allo-docsuite [class~="text-indigo-700/80"], .theme-contrast .allo-docsuite .text-indigo-800, .theme-contrast .allo-docsuite .text-indigo-900, .theme-contrast .allo-docsuite [class~="text-indigo-900/75"], .theme-contrast .allo-docsuite [class~="text-indigo-900/80"], .theme-contrast .allo-docsuite .text-indigo-950, .theme-contrast .allo-docsuite [class~="text-indigo-950/75"], .theme-contrast .allo-docsuite .text-lime-300, .theme-contrast .allo-docsuite .text-lime-800, .theme-contrast .allo-docsuite .text-lime-900, .theme-contrast .allo-docsuite .text-orange, .theme-contrast .allo-docsuite .text-orange-100, .theme-contrast .allo-docsuite .text-orange-300, .theme-contrast .allo-docsuite .text-orange-400, .theme-contrast .allo-docsuite .text-orange-500, .theme-contrast .allo-docsuite .text-orange-600, .theme-contrast .allo-docsuite .text-orange-700, .theme-contrast .allo-docsuite .text-orange-800, .theme-contrast .allo-docsuite .text-orange-900, .theme-contrast .allo-docsuite .text-orange-950, .theme-contrast .allo-docsuite .text-pink-200, .theme-contrast .allo-docsuite .text-pink-300, .theme-contrast .allo-docsuite .text-pink-500, .theme-contrast .allo-docsuite .text-pink-600, .theme-contrast .allo-docsuite .text-pink-700, .theme-contrast .allo-docsuite .text-pink-800, .theme-contrast .allo-docsuite .text-pink-900, .theme-contrast .allo-docsuite .text-pink-950, .theme-contrast .allo-docsuite .text-purple, .theme-contrast .allo-docsuite .text-purple-100, .theme-contrast .allo-docsuite .text-purple-200, .theme-contrast .allo-docsuite .text-purple-300, .theme-contrast .allo-docsuite .text-purple-400, .theme-contrast .allo-docsuite .text-purple-500, .theme-contrast .allo-docsuite .text-purple-600, .theme-contrast .allo-docsuite .text-purple-700, .theme-contrast .allo-docsuite .text-purple-800, .theme-contrast .allo-docsuite .text-purple-900, .theme-contrast .allo-docsuite .text-purple-950, .theme-contrast .allo-docsuite .text-red, .theme-contrast .allo-docsuite .text-red-100, .theme-contrast .allo-docsuite .text-red-200, .theme-contrast .allo-docsuite .text-red-300, .theme-contrast .allo-docsuite .text-red-400, .theme-contrast .allo-docsuite .text-red-500, .theme-contrast .allo-docsuite .text-red-600, .theme-contrast .allo-docsuite .text-red-700, .theme-contrast .allo-docsuite .text-red-800, .theme-contrast .allo-docsuite .text-red-900, .theme-contrast .allo-docsuite .text-red-950, .theme-contrast .allo-docsuite .text-rose, .theme-contrast .allo-docsuite .text-rose-100, .theme-contrast .allo-docsuite .text-rose-200, .theme-contrast .allo-docsuite .text-rose-300, .theme-contrast .allo-docsuite .text-rose-400, .theme-contrast .allo-docsuite .text-rose-500, .theme-contrast .allo-docsuite .text-rose-600, .theme-contrast .allo-docsuite .text-rose-700, .theme-contrast .allo-docsuite .text-rose-800, .theme-contrast .allo-docsuite .text-rose-900, .theme-contrast .allo-docsuite .text-rose-950, .theme-contrast .allo-docsuite .text-sky, .theme-contrast .allo-docsuite .text-sky-100, .theme-contrast .allo-docsuite .text-sky-200, .theme-contrast .allo-docsuite .text-sky-300, .theme-contrast .allo-docsuite .text-sky-400, .theme-contrast .allo-docsuite .text-sky-500, .theme-contrast .allo-docsuite .text-sky-600, .theme-contrast .allo-docsuite .text-sky-700, .theme-contrast .allo-docsuite .text-sky-800, .theme-contrast .allo-docsuite .text-sky-900, .theme-contrast .allo-docsuite .text-sky-950, .theme-contrast .allo-docsuite .text-slate, .theme-contrast .allo-docsuite .text-slate-100, .theme-contrast .allo-docsuite .text-slate-200, .theme-contrast .allo-docsuite .text-slate-300, .theme-contrast .allo-docsuite .text-slate-400, .theme-contrast .allo-docsuite .text-slate-50, .theme-contrast .allo-docsuite .text-slate-500, .theme-contrast .allo-docsuite .text-slate-600, .theme-contrast .allo-docsuite [class~="text-slate-600/50"], .theme-contrast .allo-docsuite .text-slate-700, .theme-contrast .allo-docsuite .text-slate-800, .theme-contrast .allo-docsuite .text-slate-900, .theme-contrast .allo-docsuite .text-slate-950, .theme-contrast .allo-docsuite .text-stone-100, .theme-contrast .allo-docsuite .text-stone-300, .theme-contrast .allo-docsuite .text-stone-700, .theme-contrast .allo-docsuite .text-teal, .theme-contrast .allo-docsuite .text-teal-100, .theme-contrast .allo-docsuite .text-teal-200, .theme-contrast .allo-docsuite .text-teal-300, .theme-contrast .allo-docsuite .text-teal-400, .theme-contrast .allo-docsuite .text-teal-50, .theme-contrast .allo-docsuite .text-teal-500, .theme-contrast .allo-docsuite .text-teal-600, .theme-contrast .allo-docsuite .text-teal-700, .theme-contrast .allo-docsuite .text-teal-800, .theme-contrast .allo-docsuite .text-teal-900, .theme-contrast .allo-docsuite .text-teal-950, .theme-contrast .allo-docsuite .text-violet, .theme-contrast .allo-docsuite .text-violet-100, .theme-contrast .allo-docsuite .text-violet-200, .theme-contrast .allo-docsuite .text-violet-300, .theme-contrast .allo-docsuite .text-violet-400, .theme-contrast .allo-docsuite .text-violet-500, .theme-contrast .allo-docsuite .text-violet-600, .theme-contrast .allo-docsuite .text-violet-700, .theme-contrast .allo-docsuite .text-violet-800, .theme-contrast .allo-docsuite .text-violet-900, .theme-contrast .allo-docsuite .text-violet-950, .theme-contrast .allo-docsuite .text-white, .theme-contrast .allo-docsuite [class~="text-white/20"], .theme-contrast .allo-docsuite [class~="text-white/60"], .theme-contrast .allo-docsuite [class~="text-white/70"], .theme-contrast .allo-docsuite [class~="text-white/80"], .theme-contrast .allo-docsuite [class~="text-white/85"], .theme-contrast .allo-docsuite [class~="text-white/90"], .theme-contrast .allo-docsuite [class~="text-white/95"], .theme-contrast .allo-docsuite .text-yellow-100, .theme-contrast .allo-docsuite .text-yellow-200, .theme-contrast .allo-docsuite [class~="text-yellow-200/85"], .theme-contrast .allo-docsuite .text-yellow-300, .theme-contrast .allo-docsuite [class~="text-yellow-300/50"], .theme-contrast .allo-docsuite [class~="text-yellow-300/60"], .theme-contrast .allo-docsuite [class~="text-yellow-300/80"], .theme-contrast .allo-docsuite .text-yellow-400, .theme-contrast .allo-docsuite .text-yellow-500, .theme-contrast .allo-docsuite .text-yellow-600, .theme-contrast .allo-docsuite .text-yellow-700, .theme-contrast .allo-docsuite .text-yellow-800, .theme-contrast .allo-docsuite .text-yellow-900, .theme-contrast .allo-docsuite .text-yellow-950, .theme-contrast .allo-docsuite .text-zinc, .theme-contrast .allo-docsuite .text-zinc-200, .theme-contrast .allo-docsuite .text-zinc-300 { color:#ffff00 !important; }
/* ── state variants (v3) ── */
.theme-dark .allo-docsuite [class~="focus-visible:ring-sky-300"]:focus-visible, .theme-dark .allo-docsuite [class~="focus-visible:ring-sky-500"]:focus-visible, .theme-dark .allo-docsuite [class~="focus-visible:ring-sky-500/20"]:focus-visible, .theme-dark .allo-docsuite [class~="focus-visible:ring-sky-600"]:focus-visible, .theme-dark .allo-docsuite [class~="focus:ring-sky-300"]:focus, .theme-dark .allo-docsuite [class~="focus:ring-sky-400"]:focus, .theme-dark .allo-docsuite [class~="focus:ring-sky-500"]:focus, .theme-dark .allo-docsuite [class~="focus:ring-sky-500/20"]:focus, .theme-dark .allo-docsuite [class~="focus:ring-sky-600"]:focus, .theme-dark .allo-docsuite [class~="focus:ring-sky-600/30"]:focus { --tw-ring-color:#0369a1 !important; }
.theme-dark .allo-docsuite [class~="focus-visible:ring-emerald-200"]:focus-visible, .theme-dark .allo-docsuite [class~="focus-visible:ring-emerald-600"]:focus-visible, .theme-dark .allo-docsuite [class~="focus-within:ring-emerald-600"]:focus-within, .theme-dark .allo-docsuite [class~="focus:ring-emerald-300"]:focus, .theme-dark .allo-docsuite [class~="focus:ring-emerald-400"]:focus, .theme-dark .allo-docsuite [class~="focus:ring-emerald-500"]:focus, .theme-dark .allo-docsuite [class~="focus:ring-emerald-500/20"]:focus, .theme-dark .allo-docsuite [class~="focus:ring-emerald-600"]:focus, .theme-dark .allo-docsuite [class~="hover:ring-emerald-400"]:hover { --tw-ring-color:#047857 !important; }
.theme-dark .allo-docsuite [class~="focus-visible:ring-cyan-500/20"]:focus-visible, .theme-dark .allo-docsuite [class~="focus-visible:ring-cyan-600"]:focus-visible, .theme-dark .allo-docsuite [class~="focus:ring-cyan-200"]:focus, .theme-dark .allo-docsuite [class~="focus:ring-cyan-300"]:focus, .theme-dark .allo-docsuite [class~="focus:ring-cyan-400"]:focus, .theme-dark .allo-docsuite [class~="focus:ring-cyan-500"]:focus, .theme-dark .allo-docsuite [class~="focus:ring-cyan-600"]:focus { --tw-ring-color:#0e7490 !important; }
.theme-dark .allo-docsuite [class~="focus-visible:ring-teal-300"]:focus-visible, .theme-dark .allo-docsuite [class~="focus-visible:ring-teal-400"]:focus-visible, .theme-dark .allo-docsuite [class~="focus-visible:ring-teal-500"]:focus-visible, .theme-dark .allo-docsuite [class~="focus-visible:ring-teal-500/20"]:focus-visible, .theme-dark .allo-docsuite [class~="focus-visible:ring-teal-600"]:focus-visible, .theme-dark .allo-docsuite [class~="focus:ring-teal-200"]:focus, .theme-dark .allo-docsuite [class~="focus:ring-teal-300"]:focus, .theme-dark .allo-docsuite [class~="focus:ring-teal-400"]:focus, .theme-dark .allo-docsuite [class~="focus:ring-teal-500"]:focus, .theme-dark .allo-docsuite [class~="focus:ring-teal-500/30"]:focus, .theme-dark .allo-docsuite [class~="focus:ring-teal-600"]:focus { --tw-ring-color:#0f766e !important; }
.theme-dark .allo-docsuite [class~="focus-visible:ring-green-400"]:focus-visible, .theme-dark .allo-docsuite [class~="focus-visible:ring-green-600"]:focus-visible, .theme-dark .allo-docsuite [class~="focus:ring-green-300"]:focus, .theme-dark .allo-docsuite [class~="focus:ring-green-400"]:focus, .theme-dark .allo-docsuite [class~="focus:ring-green-500"]:focus { --tw-ring-color:#15803d !important; }
.theme-dark .allo-docsuite [class~="focus-visible:ring-blue-500"]:focus-visible, .theme-dark .allo-docsuite [class~="focus-visible:ring-blue-500/20"]:focus-visible, .theme-dark .allo-docsuite [class~="focus-visible:ring-blue-600"]:focus-visible, .theme-dark .allo-docsuite [class~="focus:ring-blue-200"]:focus, .theme-dark .allo-docsuite [class~="focus:ring-blue-400"]:focus, .theme-dark .allo-docsuite [class~="focus:ring-blue-500"]:focus, .theme-dark .allo-docsuite [class~="focus:ring-blue-500/20"]:focus, .theme-dark .allo-docsuite [class~="focus:ring-blue-500/30"]:focus { --tw-ring-color:#1d4ed8 !important; }
.theme-dark .allo-docsuite [class~="focus-visible:ring-indigo-300"]:focus-visible, .theme-dark .allo-docsuite [class~="focus-visible:ring-indigo-400"]:focus-visible, .theme-dark .allo-docsuite [class~="focus-visible:ring-indigo-500"]:focus-visible, .theme-dark .allo-docsuite [class~="focus-visible:ring-indigo-500/20"]:focus-visible, .theme-dark .allo-docsuite [class~="focus-visible:ring-indigo-500/25"]:focus-visible, .theme-dark .allo-docsuite [class~="focus-visible:ring-indigo-600"]:focus-visible, .theme-dark .allo-docsuite [class~="focus-visible:ring-indigo-600/20"]:focus-visible, .theme-dark .allo-docsuite [class~="focus-within:ring-indigo-500/20"]:focus-within, .theme-dark .allo-docsuite [class~="focus-within:ring-indigo-600"]:focus-within, .theme-dark .allo-docsuite [class~="focus:ring-indigo-100"]:focus, .theme-dark .allo-docsuite [class~="focus:ring-indigo-200"]:focus, .theme-dark .allo-docsuite [class~="focus:ring-indigo-300"]:focus, .theme-dark .allo-docsuite [class~="focus:ring-indigo-400"]:focus, .theme-dark .allo-docsuite [class~="focus:ring-indigo-500"]:focus, .theme-dark .allo-docsuite [class~="focus:ring-indigo-500/20"]:focus, .theme-dark .allo-docsuite [class~="focus:ring-indigo-500/30"]:focus, .theme-dark .allo-docsuite [class~="focus:ring-indigo-500/40"]:focus, .theme-dark .allo-docsuite [class~="focus:ring-indigo-600"]:focus { --tw-ring-color:#4338ca !important; }
.theme-dark .allo-docsuite [class~="focus-visible:ring-slate-300"]:focus-visible, .theme-dark .allo-docsuite [class~="focus-visible:ring-slate-400"]:focus-visible, .theme-dark .allo-docsuite [class~="focus-visible:ring-slate-500"]:focus-visible, .theme-dark .allo-docsuite [class~="focus-visible:ring-slate-600"]:focus-visible, .theme-dark .allo-docsuite [class~="focus-visible:ring-slate-700"]:focus-visible, .theme-dark .allo-docsuite [class~="focus:ring-slate-200"]:focus, .theme-dark .allo-docsuite [class~="focus:ring-slate-400"]:focus, .theme-dark .allo-docsuite [class~="focus:ring-slate-500"]:focus, .theme-dark .allo-docsuite [class~="focus:ring-slate-600"]:focus, .theme-dark .allo-docsuite [class~="focus:ring-slate-700"]:focus { --tw-ring-color:#475569 !important; }
.theme-dark .allo-docsuite [class~="focus-visible:ring-violet-300"]:focus-visible, .theme-dark .allo-docsuite [class~="focus-visible:ring-violet-500/20"]:focus-visible, .theme-dark .allo-docsuite [class~="focus-visible:ring-violet-600"]:focus-visible, .theme-dark .allo-docsuite [class~="focus-within:ring-violet-600"]:focus-within, .theme-dark .allo-docsuite [class~="focus:ring-violet-200"]:focus, .theme-dark .allo-docsuite [class~="focus:ring-violet-300"]:focus, .theme-dark .allo-docsuite [class~="focus:ring-violet-400"]:focus, .theme-dark .allo-docsuite [class~="focus:ring-violet-500"]:focus, .theme-dark .allo-docsuite [class~="focus:ring-violet-500/20"]:focus, .theme-dark .allo-docsuite [class~="focus:ring-violet-600"]:focus { --tw-ring-color:#6d28d9 !important; }
.theme-dark .allo-docsuite [class~="focus-visible:ring-purple-300"]:focus-visible, .theme-dark .allo-docsuite [class~="focus-visible:ring-purple-400"]:focus-visible, .theme-dark .allo-docsuite [class~="focus-visible:ring-purple-600"]:focus-visible, .theme-dark .allo-docsuite [class~="focus-within:ring-purple-500"]:focus-within, .theme-dark .allo-docsuite [class~="focus:ring-purple-300"]:focus, .theme-dark .allo-docsuite [class~="focus:ring-purple-400"]:focus, .theme-dark .allo-docsuite [class~="focus:ring-purple-500"]:focus, .theme-dark .allo-docsuite [class~="focus:ring-purple-500/30"]:focus, .theme-dark .allo-docsuite [class~="focus:ring-purple-600"]:focus { --tw-ring-color:#7e22ce !important; }
.theme-dark .allo-docsuite [class~="focus-visible:ring-yellow-300"]:focus-visible, .theme-dark .allo-docsuite [class~="focus-visible:ring-yellow-400"]:focus-visible, .theme-dark .allo-docsuite [class~="focus-visible:ring-yellow-600"]:focus-visible, .theme-dark .allo-docsuite [class~="focus:ring-yellow-400"]:focus, .theme-dark .allo-docsuite [class~="focus:ring-yellow-500"]:focus { --tw-ring-color:#a16207 !important; }
.theme-dark .allo-docsuite [class~="focus-visible:ring-fuchsia-500"]:focus-visible, .theme-dark .allo-docsuite [class~="focus-visible:ring-fuchsia-600"]:focus-visible, .theme-dark .allo-docsuite [class~="focus:ring-fuchsia-400"]:focus, .theme-dark .allo-docsuite [class~="focus:ring-fuchsia-600"]:focus { --tw-ring-color:#a21caf !important; }
.theme-dark .allo-docsuite [class~="focus-visible:ring-amber-400"]:focus-visible, .theme-dark .allo-docsuite [class~="focus-visible:ring-amber-500"]:focus-visible, .theme-dark .allo-docsuite [class~="focus-visible:ring-amber-500/20"]:focus-visible, .theme-dark .allo-docsuite [class~="focus-visible:ring-amber-600"]:focus-visible, .theme-dark .allo-docsuite [class~="focus-within:ring-amber-600"]:focus-within, .theme-dark .allo-docsuite [class~="focus:ring-amber-200"]:focus, .theme-dark .allo-docsuite [class~="focus:ring-amber-300"]:focus, .theme-dark .allo-docsuite [class~="focus:ring-amber-400"]:focus, .theme-dark .allo-docsuite [class~="focus:ring-amber-500"]:focus, .theme-dark .allo-docsuite [class~="focus:ring-amber-500/20"]:focus, .theme-dark .allo-docsuite [class~="focus:ring-amber-600"]:focus, .theme-dark .allo-docsuite [class~="hover:ring-amber-400"]:hover, .theme-dark .allo-docsuite [class~="hover:ring-amber-500"]:hover { --tw-ring-color:#b45309 !important; }
.theme-dark .allo-docsuite [class~="focus-visible:ring-red-300"]:focus-visible, .theme-dark .allo-docsuite [class~="focus-visible:ring-red-600"]:focus-visible, .theme-dark .allo-docsuite [class~="focus:ring-red-400"]:focus, .theme-dark .allo-docsuite [class~="focus:ring-red-500"]:focus { --tw-ring-color:#b91c1c !important; }
.theme-dark .allo-docsuite [class~="focus-visible:ring-rose-500"]:focus-visible, .theme-dark .allo-docsuite [class~="focus-visible:ring-rose-500/20"]:focus-visible, .theme-dark .allo-docsuite [class~="focus-visible:ring-rose-600"]:focus-visible, .theme-dark .allo-docsuite [class~="focus:ring-rose-200"]:focus, .theme-dark .allo-docsuite [class~="focus:ring-rose-300"]:focus, .theme-dark .allo-docsuite [class~="focus:ring-rose-400"]:focus, .theme-dark .allo-docsuite [class~="focus:ring-rose-500"]:focus, .theme-dark .allo-docsuite [class~="focus:ring-rose-500/20"]:focus, .theme-dark .allo-docsuite [class~="focus:ring-rose-600"]:focus, .theme-dark .allo-docsuite [class~="hover:ring-rose-400"]:hover, .theme-dark .allo-docsuite [class~="hover:ring-rose-500"]:hover { --tw-ring-color:#be123c !important; }
.theme-dark .allo-docsuite [class~="focus-visible:ring-pink-600"]:focus-visible, .theme-dark .allo-docsuite [class~="focus:ring-pink-400"]:focus, .theme-dark .allo-docsuite [class~="focus:ring-pink-600"]:focus { --tw-ring-color:#be185d !important; }
.theme-dark .allo-docsuite [class~="focus-visible:ring-orange-500"]:focus-visible, .theme-dark .allo-docsuite [class~="focus-visible:ring-orange-500/20"]:focus-visible, .theme-dark .allo-docsuite [class~="focus-visible:ring-orange-600"]:focus-visible, .theme-dark .allo-docsuite [class~="focus:ring-orange-300"]:focus, .theme-dark .allo-docsuite [class~="focus:ring-orange-400"]:focus, .theme-dark .allo-docsuite [class~="focus:ring-orange-500"]:focus { --tw-ring-color:#c2410c !important; }
.theme-dark .allo-docsuite .group:hover [class~="group-hover:bg-emerald-100"], .theme-dark .allo-docsuite .group:hover [class~="group-hover:bg-emerald-50"], .theme-dark .allo-docsuite [class~="hover:bg-emerald-100"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-emerald-100/70"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-emerald-200"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-emerald-300"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-emerald-50"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-emerald-50/60"]:hover { background-color:#022c22 !important; }
.theme-dark .allo-docsuite [class~="hover:bg-teal-100"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-teal-100/70"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-teal-200"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-teal-300"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-teal-50"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-teal-50/50"]:hover { background-color:#042f2e !important; }
.theme-dark .allo-docsuite .group:hover [class~="group-hover:bg-green-300"], .theme-dark .allo-docsuite [class~="hover:bg-green-100"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-green-200"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-green-300"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-green-50"]:hover { background-color:#052e16 !important; }
.theme-dark .allo-docsuite [class~="hover:bg-sky-100"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-sky-200"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-sky-50"]:hover { background-color:#082f49 !important; }
.theme-dark .allo-docsuite [class~="hover:bg-cyan-100"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-cyan-200"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-cyan-50"]:hover { background-color:#083344 !important; }
.theme-dark .allo-docsuite [class~="disabled:bg-slate-50"]:disabled, .theme-dark .allo-docsuite [class~="focus-visible:bg-slate-50"]:focus-visible, .theme-dark .allo-docsuite [class~="focus-within:bg-slate-50"]:focus-within, .theme-dark .allo-docsuite [class~="focus:bg-slate-50"]:focus, .theme-dark .allo-docsuite [class~="hover:bg-slate-50"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-slate-50/70"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-stone-50"]:hover { background-color:#0f172a !important; }
.theme-dark .allo-docsuite .group:hover [class~="group-hover:bg-blue-300"], .theme-dark .allo-docsuite [class~="hover:bg-blue-100"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-blue-200"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-blue-300"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-blue-50"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-blue-50/50"]:hover { background-color:#172554 !important; }
.theme-dark .allo-docsuite [class~="active:bg-indigo-100"]:active, .theme-dark .allo-docsuite [class~="enabled:hover:bg-indigo-100"]:enabled:hover, .theme-dark .allo-docsuite [class~="enabled:hover:bg-indigo-50"]:enabled:hover, .theme-dark .allo-docsuite [class~="focus-visible:bg-indigo-50/60"]:focus-visible, .theme-dark .allo-docsuite [class~="focus:bg-indigo-100"]:focus, .theme-dark .allo-docsuite [class~="focus:bg-indigo-300"]:focus, .theme-dark .allo-docsuite [class~="focus:bg-indigo-50"]:focus, .theme-dark .allo-docsuite .group:hover [class~="group-hover:bg-indigo-100"], .theme-dark .allo-docsuite [class~="hover:bg-indigo-100"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-indigo-100/30"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-indigo-100/60"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-indigo-100/70"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-indigo-200"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-indigo-200/70"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-indigo-200/80"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-indigo-300"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-indigo-50"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-indigo-50/30"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-indigo-50/40"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-indigo-50/50"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-indigo-50/60"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-indigo-50/70"]:hover { background-color:#1e1b4b !important; }
.theme-dark .allo-docsuite [class~="disabled:bg-slate-100"]:disabled, .theme-dark .allo-docsuite [class~="disabled:bg-white"]:disabled, .theme-dark .allo-docsuite [class~="disabled:hover:bg-white"]:disabled:hover, .theme-dark .allo-docsuite [class~="focus:bg-slate-100"]:focus, .theme-dark .allo-docsuite [class~="focus:bg-white"]:focus, .theme-dark .allo-docsuite .group:hover [class~="group-hover:bg-white"], .theme-dark .allo-docsuite [class~="hover:bg-slate-100"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-white"]:hover { background-color:#1e293b !important; }
.theme-dark .allo-docsuite [class~="disabled:bg-slate-200"]:disabled, .theme-dark .allo-docsuite [class~="hover:bg-slate-200"]:hover { background-color:#26334a !important; }
.theme-dark .allo-docsuite [class~="hover:bg-violet-100"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-violet-200"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-violet-50"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-violet-50/40"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-violet-50/50"]:hover { background-color:#2e1065 !important; }
.theme-dark .allo-docsuite [class~="disabled:bg-slate-300"]:disabled, .theme-dark .allo-docsuite [class~="hover:bg-slate-300"]:hover { background-color:#334155 !important; }
.theme-dark .allo-docsuite [class~="disabled:bg-purple-100"]:disabled, .theme-dark .allo-docsuite [class~="hover:bg-purple-100"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-purple-100/20"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-purple-100/70"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-purple-200"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-purple-300"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-purple-50"]:hover { background-color:#3b0764 !important; }
.theme-dark .allo-docsuite [class~="focus:bg-yellow-200"]:focus, .theme-dark .allo-docsuite [class~="hover:bg-yellow-100"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-yellow-200"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-yellow-300"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-yellow-50"]:hover { background-color:#422006 !important; }
.theme-dark .allo-docsuite [class~="hover:bg-orange-100"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-orange-200"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-orange-50"]:hover { background-color:#431407 !important; }
.theme-dark .allo-docsuite [class~="hover:bg-red-100"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-red-200"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-red-300"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-red-50"]:hover { background-color:#450a0a !important; }
.theme-dark .allo-docsuite [class~="focus:bg-amber-100/50"]:focus, .theme-dark .allo-docsuite [class~="hover:bg-amber-100"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-amber-100/50"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-amber-100/70"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-amber-100/90"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-amber-200"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-amber-200/50"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-amber-200/80"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-amber-300"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-amber-300/50"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-amber-50"]:hover { background-color:#451a03 !important; }
.theme-dark .allo-docsuite [class~="file:bg-fuchsia-100"]::file-selector-button, .theme-dark .allo-docsuite [class~="hover:bg-fuchsia-100"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-fuchsia-100/70"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-fuchsia-200"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-fuchsia-50"]:hover { background-color:#4a044e !important; }
.theme-dark .allo-docsuite [class~="focus:bg-rose-50/30"]:focus, .theme-dark .allo-docsuite [class~="hover:bg-rose-100"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-rose-100/60"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-rose-200"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-rose-200/70"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-rose-300"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-rose-50"]:hover { background-color:#4c0519 !important; }
.theme-dark .allo-docsuite [class~="hover:bg-pink-100"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-pink-200"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-pink-50"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-pink-50/60"]:hover { background-color:#500724 !important; }
.theme-dark .allo-docsuite [class~="hover:bg-white/10"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-white/15"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-white/20"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-white/25"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-white/30"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-white/5"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-white/50"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-white/60"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-white/70"]:hover, .theme-dark .allo-docsuite [class~="hover:bg-white/80"]:hover { background-color:rgba(30,41,59,0.85) !important; }
.theme-dark .allo-docsuite [class~="hover:from-blue-100"]:hover { background-image:none !important;background-color:#172554 !important; }
.theme-dark .allo-docsuite .group:hover [class~="group-hover:from-indigo-200"], .theme-dark .allo-docsuite .group:hover [class~="group-hover:to-indigo-300"], .theme-dark .allo-docsuite [class~="hover:to-indigo-100"]:hover, .theme-dark .allo-docsuite [class~="hover:to-indigo-50"]:hover { background-image:none !important;background-color:#1e1b4b !important; }
.theme-dark .allo-docsuite [class~="hover:from-violet-50"]:hover { background-image:none !important;background-color:#2e1065 !important; }
.theme-dark .allo-docsuite [class~="hover:to-orange-100"]:hover { background-image:none !important;background-color:#431407 !important; }
.theme-dark .allo-docsuite [class~="hover:from-amber-100"]:hover { background-image:none !important;background-color:#451a03 !important; }
.theme-dark .allo-docsuite [class~="focus-visible:border-sky-500"]:focus-visible, .theme-dark .allo-docsuite [class~="focus:border-sky-500"]:focus, .theme-dark .allo-docsuite [class~="focus:border-sky-600"]:focus, .theme-dark .allo-docsuite [class~="hover:border-sky-400"]:hover, .theme-dark .allo-docsuite [class~="hover:border-sky-500"]:hover { border-color:#0369a1 !important; }
.theme-dark .allo-docsuite [class~="focus-visible:border-emerald-600"]:focus-visible, .theme-dark .allo-docsuite [class~="focus:border-emerald-400"]:focus, .theme-dark .allo-docsuite [class~="focus:border-emerald-500"]:focus, .theme-dark .allo-docsuite [class~="focus:border-emerald-600"]:focus, .theme-dark .allo-docsuite [class~="hover:border-emerald-400"]:hover, .theme-dark .allo-docsuite [class~="hover:border-emerald-500"]:hover, .theme-dark .allo-docsuite [class~="hover:border-emerald-600"]:hover { border-color:#047857 !important; }
.theme-dark .allo-docsuite [class~="hover:border-emerald-200"]:hover, .theme-dark .allo-docsuite [class~="hover:border-emerald-300"]:hover { border-color:#065f46 !important; }
.theme-dark .allo-docsuite [class~="hover:border-sky-200"]:hover, .theme-dark .allo-docsuite [class~="hover:border-sky-300"]:hover { border-color:#075985 !important; }
.theme-dark .allo-docsuite [class~="focus-visible:border-cyan-500"]:focus-visible, .theme-dark .allo-docsuite [class~="focus:border-cyan-400"]:focus, .theme-dark .allo-docsuite [class~="focus:border-cyan-500"]:focus, .theme-dark .allo-docsuite [class~="focus:border-cyan-600"]:focus, .theme-dark .allo-docsuite [class~="hover:border-cyan-400"]:hover, .theme-dark .allo-docsuite [class~="hover:border-cyan-500"]:hover, .theme-dark .allo-docsuite [class~="hover:border-cyan-600"]:hover { border-color:#0e7490 !important; }
.theme-dark .allo-docsuite [class~="focus-visible:border-teal-500"]:focus-visible, .theme-dark .allo-docsuite [class~="focus:border-teal-400"]:focus, .theme-dark .allo-docsuite [class~="focus:border-teal-500"]:focus, .theme-dark .allo-docsuite [class~="hover:border-teal-400"]:hover, .theme-dark .allo-docsuite [class~="hover:border-teal-500"]:hover, .theme-dark .allo-docsuite [class~="hover:border-teal-600"]:hover { border-color:#0f766e !important; }
.theme-dark .allo-docsuite [class~="hover:border-teal-200"]:hover, .theme-dark .allo-docsuite [class~="hover:border-teal-300"]:hover { border-color:#115e59 !important; }
.theme-dark .allo-docsuite [class~="hover:border-cyan-200"]:hover, .theme-dark .allo-docsuite [class~="hover:border-cyan-300"]:hover { border-color:#155e75 !important; }
.theme-dark .allo-docsuite [class~="focus:border-green-500"]:focus { border-color:#15803d !important; }
.theme-dark .allo-docsuite [class~="hover:border-green-300"]:hover { border-color:#166534 !important; }
.theme-dark .allo-docsuite [class~="focus-visible:border-blue-500"]:focus-visible, .theme-dark .allo-docsuite [class~="focus:border-blue-400"]:focus, .theme-dark .allo-docsuite [class~="focus:border-blue-500"]:focus, .theme-dark .allo-docsuite [class~="hover:border-blue-400"]:hover, .theme-dark .allo-docsuite [class~="hover:border-blue-600"]:hover { border-color:#1d4ed8 !important; }
.theme-dark .allo-docsuite [class~="hover:border-blue-200"]:hover, .theme-dark .allo-docsuite [class~="hover:border-blue-300"]:hover { border-color:#1e40af !important; }
.theme-dark .allo-docsuite [class~="disabled:border-slate-200"]:disabled, .theme-dark .allo-docsuite [class~="hover:border-slate-200"]:hover, .theme-dark .allo-docsuite [class~="hover:border-white/30"]:hover { border-color:#334155 !important; }
.theme-dark .allo-docsuite [class~="enabled:hover:border-indigo-300"]:enabled:hover, .theme-dark .allo-docsuite [class~="focus:border-indigo-200"]:focus, .theme-dark .allo-docsuite [class~="focus:border-indigo-300"]:focus, .theme-dark .allo-docsuite [class~="hover:border-indigo-100"]:hover, .theme-dark .allo-docsuite [class~="hover:border-indigo-200"]:hover, .theme-dark .allo-docsuite [class~="hover:border-indigo-300"]:hover { border-color:#3730a3 !important; }
.theme-dark .allo-docsuite [class~="hover:border-lime-300"]:hover { border-color:#3f6212 !important; }
.theme-dark .allo-docsuite [class~="enabled:hover:border-indigo-400"]:enabled:hover, .theme-dark .allo-docsuite [class~="enabled:hover:border-indigo-600"]:enabled:hover, .theme-dark .allo-docsuite [class~="focus-visible:border-indigo-400"]:focus-visible, .theme-dark .allo-docsuite [class~="focus-visible:border-indigo-500"]:focus-visible, .theme-dark .allo-docsuite [class~="focus-visible:border-indigo-600"]:focus-visible, .theme-dark .allo-docsuite [class~="focus:border-indigo-400"]:focus, .theme-dark .allo-docsuite [class~="focus:border-indigo-500"]:focus, .theme-dark .allo-docsuite [class~="focus:border-indigo-600"]:focus, .theme-dark .allo-docsuite .group:hover [class~="group-hover:border-indigo-400"], .theme-dark .allo-docsuite [class~="hover:border-indigo-400"]:hover, .theme-dark .allo-docsuite [class~="hover:border-indigo-500"]:hover, .theme-dark .allo-docsuite [class~="hover:border-indigo-600"]:hover { border-color:#4338ca !important; }
.theme-dark .allo-docsuite [class~="disabled:border-slate-300"]:disabled, .theme-dark .allo-docsuite [class~="focus:border-slate-400"]:focus, .theme-dark .allo-docsuite [class~="hover:border-slate-300"]:hover, .theme-dark .allo-docsuite [class~="hover:border-slate-400"]:hover { border-color:#475569 !important; }
.theme-dark .allo-docsuite [class~="focus:border-violet-300"]:focus, .theme-dark .allo-docsuite [class~="hover:border-violet-200"]:hover, .theme-dark .allo-docsuite [class~="hover:border-violet-300"]:hover { border-color:#5b21b6 !important; }
.theme-dark .allo-docsuite [class~="hover:border-purple-200"]:hover, .theme-dark .allo-docsuite [class~="hover:border-purple-300"]:hover { border-color:#6b21a8 !important; }
.theme-dark .allo-docsuite [class~="focus-visible:border-violet-500"]:focus-visible, .theme-dark .allo-docsuite [class~="focus:border-violet-400"]:focus, .theme-dark .allo-docsuite [class~="focus:border-violet-500"]:focus, .theme-dark .allo-docsuite [class~="hover:border-violet-400"]:hover, .theme-dark .allo-docsuite [class~="hover:border-violet-500"]:hover, .theme-dark .allo-docsuite [class~="hover:border-violet-600"]:hover { border-color:#6d28d9 !important; }
.theme-dark .allo-docsuite [class~="focus:border-purple-400"]:focus, .theme-dark .allo-docsuite [class~="focus:border-purple-500"]:focus, .theme-dark .allo-docsuite [class~="hover:border-purple-400"]:hover, .theme-dark .allo-docsuite [class~="hover:border-purple-500"]:hover, .theme-dark .allo-docsuite [class~="hover:border-purple-600"]:hover { border-color:#7e22ce !important; }
.theme-dark .allo-docsuite [class~="hover:border-yellow-200"]:hover, .theme-dark .allo-docsuite [class~="hover:border-yellow-300"]:hover, .theme-dark .allo-docsuite [class~="hover:border-yellow-300/70"]:hover { border-color:#854d0e !important; }
.theme-dark .allo-docsuite [class~="disabled:hover:border-fuchsia-100"]:disabled:hover, .theme-dark .allo-docsuite [class~="hover:border-fuchsia-300"]:hover { border-color:#86198f !important; }
.theme-dark .allo-docsuite [class~="hover:border-amber-200"]:hover, .theme-dark .allo-docsuite [class~="hover:border-amber-300"]:hover { border-color:#92400e !important; }
.theme-dark .allo-docsuite [class~="hover:border-red-100"]:hover, .theme-dark .allo-docsuite [class~="hover:border-red-200"]:hover, .theme-dark .allo-docsuite [class~="hover:border-red-300"]:hover { border-color:#991b1b !important; }
.theme-dark .allo-docsuite [class~="hover:border-orange-200"]:hover, .theme-dark .allo-docsuite [class~="hover:border-orange-300"]:hover { border-color:#9a3412 !important; }
.theme-dark .allo-docsuite [class~="hover:border-pink-200"]:hover, .theme-dark .allo-docsuite [class~="hover:border-pink-300"]:hover { border-color:#9d174d !important; }
.theme-dark .allo-docsuite [class~="focus:border-rose-300"]:focus, .theme-dark .allo-docsuite [class~="hover:border-rose-200"]:hover, .theme-dark .allo-docsuite [class~="hover:border-rose-300"]:hover { border-color:#9f1239 !important; }
.theme-dark .allo-docsuite [class~="focus-visible:border-yellow-400"]:focus-visible, .theme-dark .allo-docsuite [class~="hover:border-yellow-400"]:hover { border-color:#a16207 !important; }
.theme-dark .allo-docsuite [class~="focus:border-fuchsia-400"]:focus, .theme-dark .allo-docsuite [class~="focus:border-fuchsia-500"]:focus, .theme-dark .allo-docsuite [class~="hover:border-fuchsia-400"]:hover, .theme-dark .allo-docsuite [class~="hover:border-fuchsia-500/50"]:hover { border-color:#a21caf !important; }
.theme-dark .allo-docsuite [class~="focus-visible:border-amber-500"]:focus-visible, .theme-dark .allo-docsuite [class~="focus:border-amber-400"]:focus, .theme-dark .allo-docsuite [class~="focus:border-amber-500"]:focus, .theme-dark .allo-docsuite [class~="focus:border-amber-600"]:focus, .theme-dark .allo-docsuite [class~="hover:border-amber-400"]:hover, .theme-dark .allo-docsuite [class~="hover:border-amber-400/50"]:hover, .theme-dark .allo-docsuite [class~="hover:border-amber-500"]:hover, .theme-dark .allo-docsuite [class~="hover:border-amber-500/50"]:hover { border-color:#b45309 !important; }
.theme-dark .allo-docsuite [class~="focus:border-red-400"]:focus, .theme-dark .allo-docsuite [class~="hover:border-red-400"]:hover, .theme-dark .allo-docsuite [class~="hover:border-red-500"]:hover { border-color:#b91c1c !important; }
.theme-dark .allo-docsuite [class~="focus-visible:border-rose-500"]:focus-visible, .theme-dark .allo-docsuite [class~="focus:border-rose-500"]:focus, .theme-dark .allo-docsuite [class~="focus:border-rose-600"]:focus, .theme-dark .allo-docsuite [class~="hover:border-rose-400"]:hover, .theme-dark .allo-docsuite [class~="hover:border-rose-500"]:hover, .theme-dark .allo-docsuite [class~="hover:border-rose-500/40"]:hover, .theme-dark .allo-docsuite [class~="hover:border-rose-500/50"]:hover, .theme-dark .allo-docsuite [class~="hover:border-rose-600"]:hover { border-color:#be123c !important; }
.theme-dark .allo-docsuite [class~="hover:border-pink-400"]:hover { border-color:#be185d !important; }
.theme-dark .allo-docsuite [class~="focus-visible:border-orange-500"]:focus-visible, .theme-dark .allo-docsuite [class~="focus:border-orange-400"]:focus, .theme-dark .allo-docsuite [class~="hover:border-orange-400"]:hover { border-color:#c2410c !important; }
.theme-dark .allo-docsuite .group:hover [class~="group-hover:text-teal-600"], .theme-dark .allo-docsuite .group:hover [class~="group-hover:text-teal-700"], .theme-dark .allo-docsuite .group:hover [class~="group-hover:text-teal-800"], .theme-dark .allo-docsuite [class~="hover:text-teal-600"]:hover, .theme-dark .allo-docsuite [class~="hover:text-teal-700"]:hover, .theme-dark .allo-docsuite [class~="hover:text-teal-800"]:hover, .theme-dark .allo-docsuite [class~="hover:text-teal-950"]:hover { color:#5eead4 !important; }
.theme-dark .allo-docsuite .group:hover [class~="group-hover:text-cyan-600"], .theme-dark .allo-docsuite .group:hover [class~="group-hover:text-cyan-700"], .theme-dark .allo-docsuite [class~="hover:text-cyan-700"]:hover, .theme-dark .allo-docsuite [class~="hover:text-cyan-900"]:hover { color:#67e8f9 !important; }
.theme-dark .allo-docsuite .group:hover [class~="group-hover:text-emerald-800"], .theme-dark .allo-docsuite .group:hover [class~="group-hover:text-emerald-900"], .theme-dark .allo-docsuite [class~="hover:text-emerald-600"]:hover, .theme-dark .allo-docsuite [class~="hover:text-emerald-700"]:hover, .theme-dark .allo-docsuite [class~="hover:text-emerald-800"]:hover, .theme-dark .allo-docsuite [class~="hover:text-emerald-900"]:hover, .theme-dark .allo-docsuite [class~="hover:text-emerald-950"]:hover { color:#6ee7b7 !important; }
.theme-dark .allo-docsuite .group:hover [class~="group-hover:text-sky-700"], .theme-dark .allo-docsuite .group:hover [class~="group-hover:text-sky-800"], .theme-dark .allo-docsuite [class~="hover:text-sky-800"]:hover, .theme-dark .allo-docsuite [class~="hover:text-sky-900"]:hover, .theme-dark .allo-docsuite [class~="hover:text-sky-950"]:hover { color:#7dd3fc !important; }
.theme-dark .allo-docsuite [class~="hover:text-green-700"]:hover, .theme-dark .allo-docsuite [class~="hover:text-green-800"]:hover, .theme-dark .allo-docsuite [class~="hover:text-green-900"]:hover, .theme-dark .allo-docsuite [class~="hover:text-green-950"]:hover { color:#86efac !important; }
.theme-dark .allo-docsuite [class~="hover:text-blue-500"]:hover, .theme-dark .allo-docsuite [class~="hover:text-blue-600"]:hover, .theme-dark .allo-docsuite [class~="hover:text-blue-700"]:hover, .theme-dark .allo-docsuite [class~="hover:text-blue-800"]:hover, .theme-dark .allo-docsuite [class~="hover:text-blue-900"]:hover, .theme-dark .allo-docsuite [class~="hover:text-blue-950"]:hover { color:#93c5fd !important; }
.theme-dark .allo-docsuite [class~="disabled:text-slate-400"]:disabled { color:#a3b1c2 !important; }
.theme-dark .allo-docsuite [class~="enabled:hover:text-indigo-900"]:enabled:hover, .theme-dark .allo-docsuite .group:hover [class~="group-hover:text-indigo-600"], .theme-dark .allo-docsuite .group:hover [class~="group-hover:text-indigo-700"], .theme-dark .allo-docsuite .group:hover [class~="group-hover:text-indigo-800"], .theme-dark .allo-docsuite .group:hover [class~="group-hover:text-indigo-900"], .theme-dark .allo-docsuite [class~="hover:text-indigo-500"]:hover, .theme-dark .allo-docsuite [class~="hover:text-indigo-600"]:hover, .theme-dark .allo-docsuite [class~="hover:text-indigo-700"]:hover, .theme-dark .allo-docsuite [class~="hover:text-indigo-800"]:hover, .theme-dark .allo-docsuite [class~="hover:text-indigo-900"]:hover, .theme-dark .allo-docsuite [class~="hover:text-indigo-950"]:hover { color:#a5b4fc !important; }
.theme-dark .allo-docsuite [class~="disabled:text-slate-500"]:disabled { color:#a9b7c8 !important; }
.theme-dark .allo-docsuite .group:hover [class~="group-hover:text-violet-600"], .theme-dark .allo-docsuite .group:hover [class~="group-hover:text-violet-700"], .theme-dark .allo-docsuite [class~="hover:text-violet-500"]:hover, .theme-dark .allo-docsuite [class~="hover:text-violet-600"]:hover, .theme-dark .allo-docsuite [class~="hover:text-violet-700"]:hover, .theme-dark .allo-docsuite [class~="hover:text-violet-800"]:hover, .theme-dark .allo-docsuite [class~="hover:text-violet-900"]:hover, .theme-dark .allo-docsuite [class~="hover:text-violet-950"]:hover { color:#c4b5fd !important; }
.theme-dark .allo-docsuite [class~="disabled:hover:text-slate-600"]:disabled:hover, .theme-dark .allo-docsuite [class~="disabled:text-slate-600"]:disabled, .theme-dark .allo-docsuite [class~="hover:text-slate-600"]:hover { color:#cbd5e1 !important; }
.theme-dark .allo-docsuite [class~="disabled:text-purple-900"]:disabled, .theme-dark .allo-docsuite .group:hover [class~="group-hover:text-purple-600"], .theme-dark .allo-docsuite .group:hover [class~="group-hover:text-purple-700"], .theme-dark .allo-docsuite [class~="hover:text-purple-500"]:hover, .theme-dark .allo-docsuite [class~="hover:text-purple-700"]:hover, .theme-dark .allo-docsuite [class~="hover:text-purple-800"]:hover, .theme-dark .allo-docsuite [class~="hover:text-purple-950"]:hover { color:#d8b4fe !important; }
.theme-dark .allo-docsuite .group:hover [class~="group-hover:text-slate-700"], .theme-dark .allo-docsuite [class~="hover:text-slate-700"]:hover { color:#e2e8f0 !important; }
.theme-dark .allo-docsuite [class~="file:text-fuchsia-900"]::file-selector-button, .theme-dark .allo-docsuite [class~="hover:text-fuchsia-900"]:hover { color:#f0abfc !important; }
.theme-dark .allo-docsuite [class~="hover:text-black"]:hover, .theme-dark .allo-docsuite [class~="hover:text-slate-800"]:hover { color:#f1f5f9 !important; }
.theme-dark .allo-docsuite [class~="disabled:text-slate-900"]:disabled, .theme-dark .allo-docsuite [class~="hover:text-slate-900"]:hover { color:#f8fafc !important; }
.theme-dark .allo-docsuite [class~="hover:text-pink-800"]:hover, .theme-dark .allo-docsuite [class~="hover:text-pink-900"]:hover { color:#f9a8d4 !important; }
.theme-dark .allo-docsuite [class~="focus:text-red-700"]:focus, .theme-dark .allo-docsuite [class~="hover:text-red-400"]:hover, .theme-dark .allo-docsuite [class~="hover:text-red-500"]:hover, .theme-dark .allo-docsuite [class~="hover:text-red-600"]:hover, .theme-dark .allo-docsuite [class~="hover:text-red-700"]:hover, .theme-dark .allo-docsuite [class~="hover:text-red-800"]:hover, .theme-dark .allo-docsuite [class~="hover:text-red-900"]:hover { color:#fca5a5 !important; }
.theme-dark .allo-docsuite [class~="disabled:text-amber-700"]:disabled, .theme-dark .allo-docsuite .group:hover [class~="group-hover:text-amber-600"], .theme-dark .allo-docsuite .group:hover [class~="group-hover:text-amber-700"], .theme-dark .allo-docsuite [class~="hover:text-amber-600"]:hover, .theme-dark .allo-docsuite [class~="hover:text-amber-700"]:hover, .theme-dark .allo-docsuite [class~="hover:text-amber-800"]:hover, .theme-dark .allo-docsuite [class~="hover:text-amber-900"]:hover, .theme-dark .allo-docsuite [class~="hover:text-amber-950"]:hover { color:#fcd34d !important; }
.theme-dark .allo-docsuite .group:hover [class~="group-hover:text-rose-600"], .theme-dark .allo-docsuite .group:hover [class~="group-hover:text-rose-700"], .theme-dark .allo-docsuite [class~="hover:text-rose-500"]:hover, .theme-dark .allo-docsuite [class~="hover:text-rose-600"]:hover, .theme-dark .allo-docsuite [class~="hover:text-rose-700"]:hover, .theme-dark .allo-docsuite [class~="hover:text-rose-800"]:hover, .theme-dark .allo-docsuite [class~="hover:text-rose-900"]:hover { color:#fda4af !important; }
.theme-dark .allo-docsuite [class~="hover:text-orange-600"]:hover, .theme-dark .allo-docsuite [class~="hover:text-orange-800"]:hover, .theme-dark .allo-docsuite [class~="hover:text-orange-900"]:hover { color:#fdba74 !important; }
.theme-dark .allo-docsuite [class~="hover:text-yellow-800"]:hover { color:#fde047 !important; }
.theme-contrast .allo-docsuite [class~="focus-visible:ring-amber-400"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:ring-amber-500"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:ring-amber-500/20"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:ring-amber-600"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:ring-amber-700"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:ring-amber-800"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:ring-blue-500"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:ring-blue-500/20"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:ring-blue-600"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:ring-blue-700"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:ring-cyan-500/20"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:ring-cyan-600"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:ring-cyan-700"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:ring-emerald-200"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:ring-emerald-600"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:ring-emerald-700"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:ring-emerald-800"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:ring-fuchsia-500"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:ring-fuchsia-600"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:ring-green-400"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:ring-green-600"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:ring-green-700"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:ring-green-800"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:ring-indigo-300"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:ring-indigo-400"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:ring-indigo-500"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:ring-indigo-500/20"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:ring-indigo-500/25"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:ring-indigo-600"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:ring-indigo-600/20"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:ring-indigo-700"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:ring-orange-500"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:ring-orange-500/20"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:ring-orange-600"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:ring-orange-700"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:ring-pink-600"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:ring-pink-700"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:ring-purple-300"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:ring-purple-400"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:ring-purple-600"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:ring-purple-700"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:ring-red-300"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:ring-red-600"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:ring-red-700"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:ring-rose-500"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:ring-rose-500/20"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:ring-rose-600"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:ring-rose-700"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:ring-sky-300"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:ring-sky-500"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:ring-sky-500/20"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:ring-sky-600"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:ring-sky-700"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:ring-sky-800"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:ring-slate-300"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:ring-slate-400"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:ring-slate-500"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:ring-slate-600"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:ring-slate-700"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:ring-teal-300"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:ring-teal-400"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:ring-teal-500"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:ring-teal-500/20"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:ring-teal-600"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:ring-teal-700"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:ring-violet-300"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:ring-violet-500/20"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:ring-violet-600"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:ring-violet-700"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:ring-white"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:ring-white/80"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:ring-white/90"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:ring-yellow-300"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:ring-yellow-400"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:ring-yellow-600"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-within:ring-amber-600"]:focus-within, .theme-contrast .allo-docsuite [class~="focus-within:ring-emerald-600"]:focus-within, .theme-contrast .allo-docsuite [class~="focus-within:ring-indigo-500/20"]:focus-within, .theme-contrast .allo-docsuite [class~="focus-within:ring-indigo-600"]:focus-within, .theme-contrast .allo-docsuite [class~="focus-within:ring-purple-500"]:focus-within, .theme-contrast .allo-docsuite [class~="focus-within:ring-violet-600"]:focus-within, .theme-contrast .allo-docsuite [class~="focus:ring-amber-200"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-amber-300"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-amber-400"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-amber-500"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-amber-500/20"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-amber-600"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-amber-700"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-amber-800"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-blue-200"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-blue-400"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-blue-500"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-blue-500/20"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-blue-500/30"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-cyan-200"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-cyan-300"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-cyan-400"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-cyan-500"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-cyan-600"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-cyan-700"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-emerald-300"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-emerald-400"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-emerald-500"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-emerald-500/20"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-emerald-600"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-emerald-700"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-fuchsia-400"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-fuchsia-600"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-green-300"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-green-400"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-green-500"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-indigo-100"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-indigo-200"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-indigo-300"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-indigo-400"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-indigo-500"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-indigo-500/20"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-indigo-500/30"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-indigo-500/40"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-indigo-600"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-indigo-700"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-orange-300"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-orange-400"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-orange-500"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-pink-400"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-pink-600"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-purple-300"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-purple-400"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-purple-500"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-purple-500/30"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-purple-600"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-red-400"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-red-500"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-rose-200"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-rose-300"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-rose-400"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-rose-500"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-rose-500/20"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-rose-600"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-rose-700"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-sky-300"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-sky-400"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-sky-500"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-sky-500/20"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-sky-600"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-sky-600/30"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-sky-700"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-slate-200"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-slate-400"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-slate-500"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-slate-600"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-slate-700"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-teal-200"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-teal-300"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-teal-400"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-teal-500"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-teal-500/30"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-teal-600"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-teal-700"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-violet-200"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-violet-300"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-violet-400"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-violet-500"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-violet-500/20"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-violet-600"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-violet-700"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-white"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-white/50"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-yellow-400"]:focus, .theme-contrast .allo-docsuite [class~="focus:ring-yellow-500"]:focus, .theme-contrast .allo-docsuite [class~="hover:ring-amber-400"]:hover, .theme-contrast .allo-docsuite [class~="hover:ring-amber-500"]:hover, .theme-contrast .allo-docsuite [class~="hover:ring-emerald-400"]:hover, .theme-contrast .allo-docsuite [class~="hover:ring-rose-400"]:hover, .theme-contrast .allo-docsuite [class~="hover:ring-rose-500"]:hover, .theme-contrast .allo-docsuite [class~="hover:ring-rose-700"]:hover { --tw-ring-color:#ffff00 !important; }
.theme-contrast .allo-docsuite [class~="active:bg-indigo-100"]:active, .theme-contrast .allo-docsuite [class~="checked:bg-yellow-400"]:checked, .theme-contrast .allo-docsuite [class~="disabled:bg-purple-100"]:disabled, .theme-contrast .allo-docsuite [class~="disabled:bg-slate-100"]:disabled, .theme-contrast .allo-docsuite [class~="disabled:bg-slate-200"]:disabled, .theme-contrast .allo-docsuite [class~="disabled:bg-slate-300"]:disabled, .theme-contrast .allo-docsuite [class~="disabled:bg-slate-400"]:disabled, .theme-contrast .allo-docsuite [class~="disabled:bg-slate-50"]:disabled, .theme-contrast .allo-docsuite [class~="disabled:bg-slate-500"]:disabled, .theme-contrast .allo-docsuite [class~="disabled:bg-white"]:disabled, .theme-contrast .allo-docsuite [class~="disabled:hover:bg-white"]:disabled:hover, .theme-contrast .allo-docsuite [class~="enabled:hover:bg-indigo-100"]:enabled:hover, .theme-contrast .allo-docsuite [class~="enabled:hover:bg-indigo-50"]:enabled:hover, .theme-contrast .allo-docsuite [class~="file:bg-fuchsia-100"]::file-selector-button, .theme-contrast .allo-docsuite [class~="focus-visible:bg-indigo-50/60"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:bg-slate-50"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-within:bg-slate-50"]:focus-within, .theme-contrast .allo-docsuite [class~="focus:bg-amber-100/50"]:focus, .theme-contrast .allo-docsuite [class~="focus:bg-indigo-100"]:focus, .theme-contrast .allo-docsuite [class~="focus:bg-indigo-300"]:focus, .theme-contrast .allo-docsuite [class~="focus:bg-indigo-50"]:focus, .theme-contrast .allo-docsuite [class~="focus:bg-indigo-600"]:focus, .theme-contrast .allo-docsuite [class~="focus:bg-indigo-700"]:focus, .theme-contrast .allo-docsuite [class~="focus:bg-rose-50/30"]:focus, .theme-contrast .allo-docsuite [class~="focus:bg-slate-100"]:focus, .theme-contrast .allo-docsuite [class~="focus:bg-slate-50"]:focus, .theme-contrast .allo-docsuite [class~="focus:bg-slate-700"]:focus, .theme-contrast .allo-docsuite [class~="focus:bg-white"]:focus, .theme-contrast .allo-docsuite [class~="focus:bg-yellow-200"]:focus, .theme-contrast .allo-docsuite .group:hover [class~="group-hover:bg-amber-500"], .theme-contrast .allo-docsuite .group:hover [class~="group-hover:bg-blue-300"], .theme-contrast .allo-docsuite .group:hover [class~="group-hover:bg-emerald-100"], .theme-contrast .allo-docsuite .group:hover [class~="group-hover:bg-emerald-50"], .theme-contrast .allo-docsuite .group:hover [class~="group-hover:bg-green-300"], .theme-contrast .allo-docsuite .group:hover [class~="group-hover:bg-indigo-100"], .theme-contrast .allo-docsuite .group:hover [class~="group-hover:bg-indigo-400"], .theme-contrast .allo-docsuite .group:hover [class~="group-hover:bg-indigo-500"], .theme-contrast .allo-docsuite .group:hover [class~="group-hover:bg-white"], .theme-contrast .allo-docsuite [class~="hover:bg-amber-100"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-amber-100/50"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-amber-100/70"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-amber-100/90"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-amber-200"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-amber-200/50"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-amber-200/80"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-amber-300"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-amber-300/50"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-amber-400"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-amber-400/10"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-amber-400/30"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-amber-50"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-amber-500/20"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-amber-600"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-amber-700"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-amber-800"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-amber-900"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-amber-900/60"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-blue-100"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-blue-200"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-blue-300"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-blue-50"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-blue-50/50"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-blue-600"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-blue-700"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-blue-800"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-cyan-100"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-cyan-200"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-cyan-400"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-cyan-50"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-cyan-700"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-cyan-800"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-cyan-900"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-cyan-900/30"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-emerald-100"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-emerald-100/70"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-emerald-200"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-emerald-300"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-emerald-50"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-emerald-50/60"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-emerald-500/20"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-emerald-500/25"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-emerald-600"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-emerald-700"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-emerald-800"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-emerald-900"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-fuchsia-100"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-fuchsia-100/70"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-fuchsia-200"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-fuchsia-50"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-fuchsia-600"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-fuchsia-600/60"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-fuchsia-700"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-fuchsia-800"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-green-100"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-green-200"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-green-300"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-green-50"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-green-700"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-green-800"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-indigo-100"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-indigo-100/30"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-indigo-100/60"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-indigo-100/70"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-indigo-200"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-indigo-200/70"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-indigo-200/80"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-indigo-300"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-indigo-50"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-indigo-50/30"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-indigo-50/40"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-indigo-50/50"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-indigo-50/60"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-indigo-50/70"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-indigo-500"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-indigo-500/25"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-indigo-600"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-indigo-700"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-indigo-800"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-indigo-900"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-indigo-900/40"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-indigo-900/50"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-indigo-950"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-lime-700"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-orange-100"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-orange-200"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-orange-50"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-orange-700"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-orange-800"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-pink-100"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-pink-200"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-pink-50"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-pink-50/60"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-pink-700"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-pink-800"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-purple-100"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-purple-100/20"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-purple-100/70"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-purple-200"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-purple-300"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-purple-50"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-purple-600"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-purple-700"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-purple-800"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-red-100"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-red-200"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-red-300"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-red-50"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-red-600"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-red-700"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-red-800"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-red-950/55"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-rose-100"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-rose-100/60"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-rose-200"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-rose-200/70"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-rose-300"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-rose-50"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-rose-600"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-rose-700"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-rose-800"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-rose-900"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-sky-100"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-sky-200"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-sky-50"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-sky-500/25"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-sky-700"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-sky-800"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-sky-900"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-slate-100"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-slate-200"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-slate-300"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-slate-50"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-slate-50/70"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-slate-500"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-slate-500/20"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-slate-600"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-slate-700"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-slate-700/70"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-slate-700/80"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-slate-800"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-slate-800/50"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-slate-800/60"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-slate-800/70"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-slate-900"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-slate-950/45"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-stone-50"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-teal-100"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-teal-100/70"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-teal-200"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-teal-300"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-teal-50"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-teal-50/50"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-teal-700"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-teal-800"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-teal-900"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-violet-100"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-violet-200"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-violet-50"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-violet-50/40"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-violet-50/50"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-violet-600"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-violet-700"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-violet-800"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-violet-900"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-violet-900/40"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-white"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-white/10"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-white/15"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-white/20"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-white/25"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-white/30"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-white/5"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-white/50"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-white/60"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-white/70"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-white/80"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-yellow-100"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-yellow-200"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-yellow-300"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-yellow-400"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-yellow-400/15"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-yellow-400/20"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-yellow-400/30"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-yellow-50"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-yellow-500"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-yellow-800"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-yellow-900"]:hover, .theme-contrast .allo-docsuite [class~="hover:bg-zinc-500"]:hover { background-color:#000000 !important; }
.theme-contrast .allo-docsuite .group:hover [class~="group-hover:from-indigo-200"], .theme-contrast .allo-docsuite .group:hover [class~="group-hover:from-indigo-600"], .theme-contrast .allo-docsuite .group:hover [class~="group-hover:from-teal-600"], .theme-contrast .allo-docsuite .group:hover [class~="group-hover:to-emerald-600"], .theme-contrast .allo-docsuite .group:hover [class~="group-hover:to-indigo-300"], .theme-contrast .allo-docsuite .group:hover [class~="group-hover:to-purple-600"], .theme-contrast .allo-docsuite [class~="hover:from-amber-100"]:hover, .theme-contrast .allo-docsuite [class~="hover:from-amber-700"]:hover, .theme-contrast .allo-docsuite [class~="hover:from-amber-800"]:hover, .theme-contrast .allo-docsuite [class~="hover:from-amber-900"]:hover, .theme-contrast .allo-docsuite [class~="hover:from-blue-100"]:hover, .theme-contrast .allo-docsuite [class~="hover:from-blue-400"]:hover, .theme-contrast .allo-docsuite [class~="hover:from-blue-700"]:hover, .theme-contrast .allo-docsuite [class~="hover:from-cyan-800"]:hover, .theme-contrast .allo-docsuite [class~="hover:from-emerald-700"]:hover, .theme-contrast .allo-docsuite [class~="hover:from-emerald-800"]:hover, .theme-contrast .allo-docsuite [class~="hover:from-green-800"]:hover, .theme-contrast .allo-docsuite [class~="hover:from-indigo-700"]:hover, .theme-contrast .allo-docsuite [class~="hover:from-indigo-800"]:hover, .theme-contrast .allo-docsuite [class~="hover:from-orange-800"]:hover, .theme-contrast .allo-docsuite [class~="hover:from-purple-800"]:hover, .theme-contrast .allo-docsuite [class~="hover:from-red-800"]:hover, .theme-contrast .allo-docsuite [class~="hover:from-rose-700"]:hover, .theme-contrast .allo-docsuite [class~="hover:from-slate-700"]:hover, .theme-contrast .allo-docsuite [class~="hover:from-teal-700"]:hover, .theme-contrast .allo-docsuite [class~="hover:from-violet-50"]:hover, .theme-contrast .allo-docsuite [class~="hover:from-violet-700"]:hover, .theme-contrast .allo-docsuite [class~="hover:from-violet-800"]:hover, .theme-contrast .allo-docsuite [class~="hover:to-amber-800"]:hover, .theme-contrast .allo-docsuite [class~="hover:to-blue-500"]:hover, .theme-contrast .allo-docsuite [class~="hover:to-blue-800"]:hover, .theme-contrast .allo-docsuite [class~="hover:to-cyan-700"]:hover, .theme-contrast .allo-docsuite [class~="hover:to-emerald-800"]:hover, .theme-contrast .allo-docsuite [class~="hover:to-emerald-900"]:hover, .theme-contrast .allo-docsuite [class~="hover:to-indigo-100"]:hover, .theme-contrast .allo-docsuite [class~="hover:to-indigo-50"]:hover, .theme-contrast .allo-docsuite [class~="hover:to-indigo-700"]:hover, .theme-contrast .allo-docsuite [class~="hover:to-indigo-800"]:hover, .theme-contrast .allo-docsuite [class~="hover:to-orange-100"]:hover, .theme-contrast .allo-docsuite [class~="hover:to-orange-700"]:hover, .theme-contrast .allo-docsuite [class~="hover:to-orange-800"]:hover, .theme-contrast .allo-docsuite [class~="hover:to-orange-900"]:hover, .theme-contrast .allo-docsuite [class~="hover:to-pink-700"]:hover, .theme-contrast .allo-docsuite [class~="hover:to-purple-700"]:hover, .theme-contrast .allo-docsuite [class~="hover:to-purple-800"]:hover, .theme-contrast .allo-docsuite [class~="hover:to-rose-800"]:hover, .theme-contrast .allo-docsuite [class~="hover:to-rose-900"]:hover, .theme-contrast .allo-docsuite [class~="hover:to-sky-800"]:hover, .theme-contrast .allo-docsuite [class~="hover:to-slate-800"]:hover, .theme-contrast .allo-docsuite [class~="hover:to-teal-700"]:hover, .theme-contrast .allo-docsuite [class~="hover:to-teal-800"]:hover, .theme-contrast .allo-docsuite [class~="hover:to-violet-700"]:hover, .theme-contrast .allo-docsuite [class~="hover:to-violet-800"]:hover { background-image:none !important;background-color:#000000 !important; }
.theme-contrast .allo-docsuite [class~="disabled:border-slate-200"]:disabled, .theme-contrast .allo-docsuite [class~="disabled:border-slate-300"]:disabled, .theme-contrast .allo-docsuite [class~="disabled:hover:border-fuchsia-100"]:disabled:hover, .theme-contrast .allo-docsuite [class~="enabled:hover:border-indigo-300"]:enabled:hover, .theme-contrast .allo-docsuite [class~="enabled:hover:border-indigo-400"]:enabled:hover, .theme-contrast .allo-docsuite [class~="enabled:hover:border-indigo-600"]:enabled:hover, .theme-contrast .allo-docsuite [class~="focus-visible:border-amber-500"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:border-blue-500"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:border-cyan-500"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:border-emerald-600"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:border-indigo-400"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:border-indigo-500"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:border-indigo-600"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:border-orange-500"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:border-rose-500"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:border-sky-500"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:border-teal-500"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:border-violet-500"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus-visible:border-yellow-400"]:focus-visible, .theme-contrast .allo-docsuite [class~="focus:border-amber-400"]:focus, .theme-contrast .allo-docsuite [class~="focus:border-amber-500"]:focus, .theme-contrast .allo-docsuite [class~="focus:border-amber-600"]:focus, .theme-contrast .allo-docsuite [class~="focus:border-blue-400"]:focus, .theme-contrast .allo-docsuite [class~="focus:border-blue-500"]:focus, .theme-contrast .allo-docsuite [class~="focus:border-cyan-400"]:focus, .theme-contrast .allo-docsuite [class~="focus:border-cyan-500"]:focus, .theme-contrast .allo-docsuite [class~="focus:border-cyan-600"]:focus, .theme-contrast .allo-docsuite [class~="focus:border-emerald-400"]:focus, .theme-contrast .allo-docsuite [class~="focus:border-emerald-500"]:focus, .theme-contrast .allo-docsuite [class~="focus:border-emerald-600"]:focus, .theme-contrast .allo-docsuite [class~="focus:border-fuchsia-400"]:focus, .theme-contrast .allo-docsuite [class~="focus:border-fuchsia-500"]:focus, .theme-contrast .allo-docsuite [class~="focus:border-green-500"]:focus, .theme-contrast .allo-docsuite [class~="focus:border-indigo-200"]:focus, .theme-contrast .allo-docsuite [class~="focus:border-indigo-300"]:focus, .theme-contrast .allo-docsuite [class~="focus:border-indigo-400"]:focus, .theme-contrast .allo-docsuite [class~="focus:border-indigo-500"]:focus, .theme-contrast .allo-docsuite [class~="focus:border-indigo-600"]:focus, .theme-contrast .allo-docsuite [class~="focus:border-orange-400"]:focus, .theme-contrast .allo-docsuite [class~="focus:border-purple-400"]:focus, .theme-contrast .allo-docsuite [class~="focus:border-purple-500"]:focus, .theme-contrast .allo-docsuite [class~="focus:border-red-400"]:focus, .theme-contrast .allo-docsuite [class~="focus:border-rose-300"]:focus, .theme-contrast .allo-docsuite [class~="focus:border-rose-500"]:focus, .theme-contrast .allo-docsuite [class~="focus:border-rose-600"]:focus, .theme-contrast .allo-docsuite [class~="focus:border-sky-500"]:focus, .theme-contrast .allo-docsuite [class~="focus:border-sky-600"]:focus, .theme-contrast .allo-docsuite [class~="focus:border-slate-400"]:focus, .theme-contrast .allo-docsuite [class~="focus:border-slate-500"]:focus, .theme-contrast .allo-docsuite [class~="focus:border-slate-600"]:focus, .theme-contrast .allo-docsuite [class~="focus:border-teal-400"]:focus, .theme-contrast .allo-docsuite [class~="focus:border-teal-500"]:focus, .theme-contrast .allo-docsuite [class~="focus:border-violet-300"]:focus, .theme-contrast .allo-docsuite [class~="focus:border-violet-400"]:focus, .theme-contrast .allo-docsuite [class~="focus:border-violet-500"]:focus, .theme-contrast .allo-docsuite .group:hover [class~="group-hover:border-indigo-400"], .theme-contrast .allo-docsuite [class~="hover:border-amber-200"]:hover, .theme-contrast .allo-docsuite [class~="hover:border-amber-300"]:hover, .theme-contrast .allo-docsuite [class~="hover:border-amber-400"]:hover, .theme-contrast .allo-docsuite [class~="hover:border-amber-400/50"]:hover, .theme-contrast .allo-docsuite [class~="hover:border-amber-500"]:hover, .theme-contrast .allo-docsuite [class~="hover:border-amber-500/50"]:hover, .theme-contrast .allo-docsuite [class~="hover:border-blue-200"]:hover, .theme-contrast .allo-docsuite [class~="hover:border-blue-300"]:hover, .theme-contrast .allo-docsuite [class~="hover:border-blue-400"]:hover, .theme-contrast .allo-docsuite [class~="hover:border-blue-600"]:hover, .theme-contrast .allo-docsuite [class~="hover:border-cyan-200"]:hover, .theme-contrast .allo-docsuite [class~="hover:border-cyan-300"]:hover, .theme-contrast .allo-docsuite [class~="hover:border-cyan-400"]:hover, .theme-contrast .allo-docsuite [class~="hover:border-cyan-500"]:hover, .theme-contrast .allo-docsuite [class~="hover:border-cyan-600"]:hover, .theme-contrast .allo-docsuite [class~="hover:border-emerald-200"]:hover, .theme-contrast .allo-docsuite [class~="hover:border-emerald-300"]:hover, .theme-contrast .allo-docsuite [class~="hover:border-emerald-400"]:hover, .theme-contrast .allo-docsuite [class~="hover:border-emerald-500"]:hover, .theme-contrast .allo-docsuite [class~="hover:border-emerald-600"]:hover, .theme-contrast .allo-docsuite [class~="hover:border-fuchsia-300"]:hover, .theme-contrast .allo-docsuite [class~="hover:border-fuchsia-400"]:hover, .theme-contrast .allo-docsuite [class~="hover:border-fuchsia-500/50"]:hover, .theme-contrast .allo-docsuite [class~="hover:border-green-300"]:hover, .theme-contrast .allo-docsuite [class~="hover:border-indigo-100"]:hover, .theme-contrast .allo-docsuite [class~="hover:border-indigo-200"]:hover, .theme-contrast .allo-docsuite [class~="hover:border-indigo-300"]:hover, .theme-contrast .allo-docsuite [class~="hover:border-indigo-400"]:hover, .theme-contrast .allo-docsuite [class~="hover:border-indigo-500"]:hover, .theme-contrast .allo-docsuite [class~="hover:border-indigo-600"]:hover, .theme-contrast .allo-docsuite [class~="hover:border-indigo-700"]:hover, .theme-contrast .allo-docsuite [class~="hover:border-lime-300"]:hover, .theme-contrast .allo-docsuite [class~="hover:border-orange-200"]:hover, .theme-contrast .allo-docsuite [class~="hover:border-orange-300"]:hover, .theme-contrast .allo-docsuite [class~="hover:border-orange-400"]:hover, .theme-contrast .allo-docsuite [class~="hover:border-pink-200"]:hover, .theme-contrast .allo-docsuite [class~="hover:border-pink-300"]:hover, .theme-contrast .allo-docsuite [class~="hover:border-pink-400"]:hover, .theme-contrast .allo-docsuite [class~="hover:border-purple-200"]:hover, .theme-contrast .allo-docsuite [class~="hover:border-purple-300"]:hover, .theme-contrast .allo-docsuite [class~="hover:border-purple-400"]:hover, .theme-contrast .allo-docsuite [class~="hover:border-purple-500"]:hover, .theme-contrast .allo-docsuite [class~="hover:border-purple-600"]:hover, .theme-contrast .allo-docsuite [class~="hover:border-red-100"]:hover, .theme-contrast .allo-docsuite [class~="hover:border-red-200"]:hover, .theme-contrast .allo-docsuite [class~="hover:border-red-300"]:hover, .theme-contrast .allo-docsuite [class~="hover:border-red-400"]:hover, .theme-contrast .allo-docsuite [class~="hover:border-red-500"]:hover, .theme-contrast .allo-docsuite [class~="hover:border-rose-200"]:hover, .theme-contrast .allo-docsuite [class~="hover:border-rose-300"]:hover, .theme-contrast .allo-docsuite [class~="hover:border-rose-400"]:hover, .theme-contrast .allo-docsuite [class~="hover:border-rose-500"]:hover, .theme-contrast .allo-docsuite [class~="hover:border-rose-500/40"]:hover, .theme-contrast .allo-docsuite [class~="hover:border-rose-500/50"]:hover, .theme-contrast .allo-docsuite [class~="hover:border-rose-600"]:hover, .theme-contrast .allo-docsuite [class~="hover:border-sky-200"]:hover, .theme-contrast .allo-docsuite [class~="hover:border-sky-300"]:hover, .theme-contrast .allo-docsuite [class~="hover:border-sky-400"]:hover, .theme-contrast .allo-docsuite [class~="hover:border-sky-500"]:hover, .theme-contrast .allo-docsuite [class~="hover:border-slate-200"]:hover, .theme-contrast .allo-docsuite [class~="hover:border-slate-300"]:hover, .theme-contrast .allo-docsuite [class~="hover:border-slate-400"]:hover, .theme-contrast .allo-docsuite [class~="hover:border-slate-500"]:hover, .theme-contrast .allo-docsuite [class~="hover:border-slate-600"]:hover, .theme-contrast .allo-docsuite [class~="hover:border-teal-200"]:hover, .theme-contrast .allo-docsuite [class~="hover:border-teal-300"]:hover, .theme-contrast .allo-docsuite [class~="hover:border-teal-400"]:hover, .theme-contrast .allo-docsuite [class~="hover:border-teal-500"]:hover, .theme-contrast .allo-docsuite [class~="hover:border-teal-600"]:hover, .theme-contrast .allo-docsuite [class~="hover:border-violet-200"]:hover, .theme-contrast .allo-docsuite [class~="hover:border-violet-300"]:hover, .theme-contrast .allo-docsuite [class~="hover:border-violet-400"]:hover, .theme-contrast .allo-docsuite [class~="hover:border-violet-500"]:hover, .theme-contrast .allo-docsuite [class~="hover:border-violet-600"]:hover, .theme-contrast .allo-docsuite [class~="hover:border-violet-700"]:hover, .theme-contrast .allo-docsuite [class~="hover:border-white/30"]:hover, .theme-contrast .allo-docsuite [class~="hover:border-yellow-200"]:hover, .theme-contrast .allo-docsuite [class~="hover:border-yellow-300"]:hover, .theme-contrast .allo-docsuite [class~="hover:border-yellow-300/70"]:hover, .theme-contrast .allo-docsuite [class~="hover:border-yellow-400"]:hover { border-color:#ffff00 !important; }
.theme-contrast .allo-docsuite [class~="disabled:hover:text-slate-600"]:disabled:hover, .theme-contrast .allo-docsuite [class~="disabled:text-amber-700"]:disabled, .theme-contrast .allo-docsuite [class~="disabled:text-purple-900"]:disabled, .theme-contrast .allo-docsuite [class~="disabled:text-slate-400"]:disabled, .theme-contrast .allo-docsuite [class~="disabled:text-slate-500"]:disabled, .theme-contrast .allo-docsuite [class~="disabled:text-slate-600"]:disabled, .theme-contrast .allo-docsuite [class~="disabled:text-slate-900"]:disabled, .theme-contrast .allo-docsuite [class~="enabled:hover:text-indigo-900"]:enabled:hover, .theme-contrast .allo-docsuite [class~="file:text-fuchsia-900"]::file-selector-button, .theme-contrast .allo-docsuite [class~="focus:text-red-700"]:focus, .theme-contrast .allo-docsuite [class~="focus:text-white"]:focus, .theme-contrast .allo-docsuite .group:hover [class~="group-hover:text-amber-600"], .theme-contrast .allo-docsuite .group:hover [class~="group-hover:text-amber-700"], .theme-contrast .allo-docsuite .group:hover [class~="group-hover:text-cyan-600"], .theme-contrast .allo-docsuite .group:hover [class~="group-hover:text-cyan-700"], .theme-contrast .allo-docsuite .group:hover [class~="group-hover:text-emerald-800"], .theme-contrast .allo-docsuite .group:hover [class~="group-hover:text-emerald-900"], .theme-contrast .allo-docsuite .group:hover [class~="group-hover:text-indigo-300"], .theme-contrast .allo-docsuite .group:hover [class~="group-hover:text-indigo-600"], .theme-contrast .allo-docsuite .group:hover [class~="group-hover:text-indigo-700"], .theme-contrast .allo-docsuite .group:hover [class~="group-hover:text-indigo-800"], .theme-contrast .allo-docsuite .group:hover [class~="group-hover:text-indigo-900"], .theme-contrast .allo-docsuite .group:hover [class~="group-hover:text-purple-600"], .theme-contrast .allo-docsuite .group:hover [class~="group-hover:text-purple-700"], .theme-contrast .allo-docsuite .group:hover [class~="group-hover:text-rose-600"], .theme-contrast .allo-docsuite .group:hover [class~="group-hover:text-rose-700"], .theme-contrast .allo-docsuite .group:hover [class~="group-hover:text-sky-700"], .theme-contrast .allo-docsuite .group:hover [class~="group-hover:text-sky-800"], .theme-contrast .allo-docsuite .group:hover [class~="group-hover:text-slate-700"], .theme-contrast .allo-docsuite .group:hover [class~="group-hover:text-teal-600"], .theme-contrast .allo-docsuite .group:hover [class~="group-hover:text-teal-700"], .theme-contrast .allo-docsuite .group:hover [class~="group-hover:text-teal-800"], .theme-contrast .allo-docsuite .group:hover [class~="group-hover:text-violet-600"], .theme-contrast .allo-docsuite .group:hover [class~="group-hover:text-violet-700"], .theme-contrast .allo-docsuite [class~="hover:text-amber-200"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-amber-600"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-amber-700"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-amber-800"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-amber-900"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-amber-950"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-black"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-blue-50"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-blue-500"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-blue-600"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-blue-700"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-blue-800"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-blue-900"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-blue-950"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-cyan-100"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-cyan-200"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-cyan-300"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-cyan-700"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-cyan-900"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-emerald-600"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-emerald-700"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-emerald-800"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-emerald-900"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-emerald-950"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-fuchsia-300"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-fuchsia-900"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-green-700"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-green-800"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-green-900"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-green-950"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-indigo-200"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-indigo-500"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-indigo-600"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-indigo-700"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-indigo-800"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-indigo-900"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-indigo-950"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-orange-600"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-orange-800"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-orange-900"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-pink-800"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-pink-900"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-purple-100"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-purple-200"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-purple-500"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-purple-700"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-purple-800"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-purple-950"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-red-300"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-red-400"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-red-500"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-red-600"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-red-700"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-red-800"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-red-900"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-rose-300"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-rose-500"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-rose-600"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-rose-700"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-rose-800"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-rose-900"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-sky-200"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-sky-800"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-sky-900"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-sky-950"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-slate-200"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-slate-600"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-slate-700"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-slate-800"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-slate-900"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-slate-950"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-teal-600"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-teal-700"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-teal-800"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-teal-950"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-violet-500"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-violet-600"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-violet-700"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-violet-800"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-violet-900"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-violet-950"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-white"]:hover, .theme-contrast .allo-docsuite [class~="hover:text-yellow-800"]:hover { color:#ffff00 !important; }
}
      `}</style>
      <style>{`
        /* ── Polish pass May 2026: global a11y baselines ── */
        /* Respect prefers-reduced-motion across all CDN tools that animate. */
        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after {
            animation-duration: 0.001ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.001ms !important;
            scroll-behavior: auto !important;
          }
        }
        /* Stronger keyboard focus ring for sighted keyboard users.
           Mouse clicks still get the default; only :focus-visible (kbd focus) gets the high-vis ring. */
        button:focus-visible,
        a:focus-visible,
        [role="button"]:focus-visible,
        [role="tab"]:focus-visible,
        [role="link"]:focus-visible,
        [role="menuitem"]:focus-visible,
        [role="option"]:focus-visible,
        [tabindex]:focus-visible:not([tabindex="-1"]),
        input:focus-visible,
        select:focus-visible,
        textarea:focus-visible,
        summary:focus-visible {
          outline: 3px solid #6366f1 !important;
          outline-offset: 2px !important;
          /* White halo outside the indigo ring so the indicator stays >=3:1 on ANY
             background — the bare #6366f1 ring measured ~2.4:1 on the header's
             purple-900 gradient and ~1.4:1 on indigo-600 panels (WCAG 1.4.11). */
          box-shadow: 0 0 0 5px rgba(255,255,255,0.85) !important;
          border-radius: 6px;
        }
        /* ── WCAG 1.4.10 Reflow — let multi-panel STEM tools reflow at 320px / 400% zoom ── */
        /* Any wide horizontal panel layout opts in to vertical-stacking via .allo-reflow.
           At ≤640px (Tailwind sm breakpoint) panels stack and inner overflow becomes scrollable
           instead of forcing a horizontal page scroll. */
        @media (max-width: 640px) {
          .allo-reflow,
          .allo-reflow > * {
            flex-direction: column !important;
            grid-template-columns: 1fr !important;
            min-width: 0 !important;
          }
          .allo-reflow [class*="grid-cols-2"],
          .allo-reflow [class*="grid-cols-3"],
          .allo-reflow [class*="grid-cols-4"],
          .allo-reflow [class*="grid-cols-5"],
          .allo-reflow [class*="grid-cols-6"] {
            grid-template-columns: 1fr !important;
          }
          /* Wide pre/code/table elements inside reflow containers scroll internally */
          .allo-reflow pre, .allo-reflow table, .allo-reflow code {
            max-width: 100%;
            overflow-x: auto;
          }
        }
        /* WCAG 1.4.12 Text Spacing — let user-overridden line/letter/word/paragraph
           spacing render without being clipped by fixed-height containers. The codebase
           already uses Tailwind leading- and tracking- classes (rem units) which scale
           naturally; this rule just ensures no inline height traps text overflow. */
        .allo-textbox, .allo-textbox * {
          line-height: inherit;
        }
        /* App-level skeleton shimmer for loading states */
        @keyframes alloflow-skeleton-shimmer {
          0%   { background-position: -400px 0; }
          100% { background-position: 400px 0; }
        }
        .alloflow-skeleton {
          background: linear-gradient(90deg, #e2e8f0 0%, #f1f5f9 50%, #e2e8f0 100%);
          background-size: 800px 100%;
          animation: alloflow-skeleton-shimmer 1.4s infinite linear;
          border-radius: 6px;
        }
        @media (prefers-reduced-motion: reduce) {
          .alloflow-skeleton { animation: none; }
        }
        /* ── UI polish primitives (2026-06-10) — reusable juice classes for
         *    quiz feedback, reader transitions, empty states. All gated by
         *    prefers-reduced-motion so they degrade to instant changes for
         *    users who've requested calmer motion (vestibular-disorder safe).
         *    Subtle by design — pedagogy first, polish second. */
        @keyframes allo-correct-pulse {
          0%   { transform: scale(1);   box-shadow: 0 0 0 0 rgba(34,197,94,0.5); }
          40%  { transform: scale(1.04); box-shadow: 0 0 0 6px rgba(34,197,94,0); }
          100% { transform: scale(1);   box-shadow: 0 0 0 0 rgba(34,197,94,0); }
        }
        .allo-correct-pulse { animation: allo-correct-pulse 480ms ease-out 1; }
        @keyframes allo-wrong-nudge {
          0%, 100% { transform: translateX(0); }
          25%      { transform: translateX(-3px); }
          50%      { transform: translateX(3px); }
          75%      { transform: translateX(-2px); }
        }
        .allo-wrong-nudge { animation: allo-wrong-nudge 360ms ease-in-out 1; }
        @keyframes allo-section-enter {
          0%   { opacity: 0; transform: translateY(6px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        .allo-section-enter { animation: allo-section-enter 220ms ease-out 1; }
        @keyframes allo-empty-float {
          0%, 100% { transform: translateY(0); }
          50%      { transform: translateY(-4px); }
        }
        .allo-empty-float { animation: allo-empty-float 3200ms ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) {
          .allo-correct-pulse,
          .allo-wrong-nudge,
          .allo-section-enter,
          .allo-empty-float { animation: none; }
        }
        @media print {
          .no-print,
          [data-audio-saved-guide],
          [data-reader-skip],
          [data-math-progress-nav],
          [data-dbq-next-step],
          [data-assessment-unanswered-jump],
          [data-assessment-flagged-jump],
          [data-scaffold-next-blank],
          [data-student-join-panel],
          [data-live-session-dock],
          [data-compact-help-tip],
          [data-expanded-help-tip],
          [data-allo-module-loading-pill],
          [data-si-dialog],
          [data-si-allosheet-dialog] { display: none !important; }
          .print\\:hidden { display: none !important; }
          .print-only { display: block !important; }
          body { background: white; font-size: 12pt; }
          .print-container { padding: 0; max-width: 100%; margin: 0; }
          .print-section { margin-bottom: 2rem; page-break-inside: avoid; border-bottom: 1px solid #eee; padding-bottom: 1rem; }
          h1, h2, h3 { color: #333 !important; }
        }
        @keyframes indeterminate-slide {
            0% { left: -40%; }
            100% { left: 100%; }
        }
        .animate-indeterminate-slide {
            animation: indeterminate-slide 1.5s infinite linear;
            background: linear-gradient(90deg, transparent, #4f46e5, transparent);
        }
        /* ── STEAM Lab theme variables ──
         * Inline React styles in STEM tools can't be overridden by
         * the .theme-dark .bg-X CSS rules (those only touch Tailwind
         * utility classes). These custom properties give inline styles
         * a theme-responsive backing: tools use var(--allo-stem-X) and
         * the variable resolves per-theme.
         *
         * The dark palette below is preserved from the original
         * hardcoded values in stem_lab_module.js + many tool files —
         * those become the dark-theme variant. Light + contrast themes
         * get corresponding palettes.
         */
        :root, .theme-default {
            --allo-stem-canvas:       #ffffff;
            --allo-stem-panel:        #f8fafc;
            --allo-stem-deeper:       #e2e8f0;
            --allo-stem-text:         #0f172a;
            --allo-stem-text-soft:    #475569;
            --allo-stem-border:       #cbd5e1;
            --allo-stem-button-bg:    #f1f5f9;
            --allo-stem-button-text:  #0f172a;
            --allo-stem-button-border:#cbd5e1;
        }
        @media screen { .theme-dark {
            --allo-stem-canvas:       #0f172a;
            --allo-stem-panel:        #1e293b;
            --allo-stem-deeper:       #020617;
            --allo-stem-text:         #e2e8f0;
            --allo-stem-text-soft:    #94a3b8;
            --allo-stem-border:       #334155;
            --allo-stem-button-bg:    #1e293b;
            --allo-stem-button-text:  #e2e8f0;
            --allo-stem-button-border:#334155;

            background-color: #0B1120; /* Deepest Slate */
            background-image: radial-gradient(circle at 50% 0%, #1e1b4b 0%, #0B1120 60%); /* Subtle top spotlight */
            color: #f1f5f9;
        } }
        /* High-contrast palette aligned to existing .theme-contrast rules:
         * black canvas + yellow text/borders + green-on-black for buttons.
         * Pure binary — no soft variants. Matches main-app pattern used at
         * AlloFlowANTI.txt:21957-21966 ( bg:#000, color:#ffff00, button:#00ff00 ). */
        @media screen { .theme-contrast {
            --allo-stem-canvas:       #000000;
            --allo-stem-panel:        #000000;
            --allo-stem-deeper:       #000000;
            --allo-stem-text:         #ffff00;
            --allo-stem-text-soft:    #ffff00;
            --allo-stem-border:       #ffff00;
            --allo-stem-button-bg:    #000000;
            --allo-stem-button-text:  #00ff00;
            --allo-stem-button-border:#00ff00;
        } }
        /* ──────────────────────────────────────────────────────────────
         * High-contrast override for STEAM Lab tools (Piece B).
         *
         * STEM tools were authored with inline styles using hardcoded
         * dark hex/rgba values (~180 hex + ~1300 rgba instances across
         * 101 tools). The CSS variables above only help tools that
         * opted in to var(--allo-stem-*). For everything else, these
         * attribute-selector rules catch the dominant inline patterns
         * when high-contrast theme is active.
         *
         * Scoped under .theme-contrast (already applied to main).
         * Property-name-aware: matches inline style strings, so
         * "background:" rules don't touch "color:" and vice versa.
         * Covers spacing variants ("background: #X" vs "background:#X").
         * SVG fill/stroke attributes deliberately untouched — those
         * encode information in visualizations, not chrome theming.
         * ──────────────────────────────────────────────────────────────
         */
        /* Dark canvas backgrounds → pure black */
        @media screen { .theme-contrast [style*="background: #0f172a"],
        .theme-contrast [style*="background:#0f172a"],
        .theme-contrast [style*="background: #1e293b"],
        .theme-contrast [style*="background:#1e293b"],
        .theme-contrast [style*="background: #020617"],
        .theme-contrast [style*="background: #0a0e1a"],
        .theme-contrast [style*="background: #0a0a18"],
        .theme-contrast [style*="background: #0b1220"],
        .theme-contrast [style*="background: #162032"],
        .theme-contrast [style*="backgroundColor: #0f172a"],
        .theme-contrast [style*="backgroundColor: #1e293b"] {
            background: #000 !important;
            background-color: #000 !important;
        } }
        /* Semi-transparent dark canvas (rgba slate-900 / slate-950 / slate-800) — all opacities */
        @media screen { .theme-contrast [style*="background: rgba(15,23,42"],
        .theme-contrast [style*="background:rgba(15,23,42"],
        .theme-contrast [style*="background: rgba(2,6,23"],
        .theme-contrast [style*="background:rgba(2,6,23"],
        .theme-contrast [style*="background: rgba(30,41,59"],
        .theme-contrast [style*="background:rgba(30,41,59"],
        .theme-contrast [style*="background: rgba(8,18,32"],
        .theme-contrast [style*="background: rgba(9,17,28"],
        .theme-contrast [style*="background: rgba(11,17,32"],
        .theme-contrast [style*="backgroundColor: rgba(15,23,42"],
        .theme-contrast [style*="backgroundColor: rgba(30,41,59"] {
            background: #000 !important;
            background-color: #000 !important;
        } }
        /* Inline light/pastel support tiles and panels -> pure black so forced yellow text remains readable. */
        @media screen { .theme-contrast [style*="background: white"],
        .theme-contrast [style*="background:#fff"],
        .theme-contrast [style*="background: #fff"],
        .theme-contrast [style*="background:#ffffff"],
        .theme-contrast [style*="background: #ffffff"],
        .theme-contrast [style*="background: rgb(255, 255, 255"],
        .theme-contrast [style*="background: #fef9c3"],
        .theme-contrast [style*="background: rgb(254, 249, 195"],
        .theme-contrast [style*="background: #dcfce7"],
        .theme-contrast [style*="background: rgb(220, 252, 231"],
        .theme-contrast [style*="background: #dbeafe"],
        .theme-contrast [style*="background: rgb(219, 234, 254"],
        .theme-contrast [style*="background: #f3f4f6"],
        .theme-contrast [style*="background: rgb(243, 244, 246"],
        .theme-contrast [style*="background: #fafafa"],
        .theme-contrast [style*="background: rgb(250, 250, 250"],
        .theme-contrast [style*="background: #f8fafc"],
        .theme-contrast [style*="background: rgb(248, 250, 252"],
        .theme-contrast [style*="background: #fffbeb"],
        .theme-contrast [style*="background: rgb(255, 251, 235"],
        .theme-contrast [style*="background: #eff6ff"],
        .theme-contrast [style*="background: rgb(239, 246, 255"],
        .theme-contrast [style*="background: #f0fdf4"],
        .theme-contrast [style*="background: rgb(240, 253, 244"],
        .theme-contrast [style*="background: #eef2ff"],
        .theme-contrast [style*="background: rgb(238, 242, 255"],
        .theme-contrast [style*="background: #e0e7ff"],
        .theme-contrast [style*="background: rgb(224, 231, 255"] {
            background: #000 !important;
            background-color: #000 !important;
        } }
        /* Light text on dark → high-contrast yellow */
        @media screen { .theme-contrast [style*="color: #cbd5e1"],
        .theme-contrast [style*="color:#cbd5e1"],
        .theme-contrast [style*="color: #e2e8f0"],
        .theme-contrast [style*="color: #f1f5f9"],
        .theme-contrast [style*="color: #f8fafc"],
        .theme-contrast [style*="color: #94a3b8"],
        .theme-contrast [style*="color: #a1a1aa"],
        .theme-contrast [style*="color: #a3a3a3"],
        .theme-contrast [style*="color: #9ca3af"],
        .theme-contrast [style*="color: #d1d5db"] {
            color: #ffff00 !important;
        } }
        /* Dark borders → high-contrast yellow */
        @media screen { .theme-contrast [style*="border: 1px solid #334155"],
        .theme-contrast [style*="border:1px solid #334155"],
        .theme-contrast [style*="borderColor: #334155"],
        .theme-contrast [style*="borderColor:#334155"],
        .theme-contrast [style*="border-color: #334155"],
        .theme-contrast [style*="border: 1px solid #475569"],
        .theme-contrast [style*="borderColor: #475569"] {
            border-color: #ffff00 !important;
        } }
        /* Reduce-motion respect: high-contrast users with the system
         * reduce-motion preference get no animation regardless of what
         * STEM tools attempt — already covered by the global
         * prefers-reduced-motion block above; noted for completeness. */

        /* ──────────────────────────────────────────────────────────────
         * Light-theme override for STEAM Lab dark-designed tools (Piece C).
         *
         * Of 104 stem tools (audit 2026-05-27, see project memory
         * stem-contrast-audit), 29 use pastels (#fbbf24, #86efac, #5eead4,
         * etc.) on translucent dark cards, designed for dark backgrounds.
         * In light theme the modal interior is white, so these pastels
         * fail WCAG AA contrast (ratios 1.2–2.5).
         *
         * This block does TWO things, both scoped to the modal in light
         * theme so the main app and Groups 1/3/4 tools aren't affected:
         *   1. Remap pastel 'color:' values to family-700 darker variants
         *      (passes AA on white bg).
         *   2. Remap translucent 'rgba(15,23,42,X)' and 'rgba(30,41,59,X)'
         *      card backgrounds to light slate-100 with same opacity,
         *      so the pastel-now-dark text reads on a light card instead
         *      of an invisible dark-on-dark card.
         *
         * Each pastel has two spacing variants '#X' / # X for selector
         * tolerance, same pattern as the .theme-contrast block above.
         *
         * NOT remapped (deliberately, to limit risk):
         *   - Solid dark hex bg ('#0f172a', '#0c1929', etc.) — some tools
         *     use these for intentional dramatic dark panels (e.g., kitchen
         *     theme #1c1410). Per-tool review needed for these.
         *   - Border colors — too easy to accidentally restyle a chart.
         *
         * To revert: delete this entire block.
         * ──────────────────────────────────────────────────────────────
         */
        /* amber 100..500 → amber-700 (#b45309 on white = 4.79:1) */
        .stem-lab-modal.theme-light [style*="color: #fef3c7"],
        .stem-lab-modal.theme-light [style*="color:#fef3c7"],
        .stem-lab-modal.theme-light [style*="color: #fde68a"],
        .stem-lab-modal.theme-light [style*="color:#fde68a"],
        .stem-lab-modal.theme-light [style*="color: #fcd34d"],
        .stem-lab-modal.theme-light [style*="color:#fcd34d"],
        .stem-lab-modal.theme-light [style*="color: #fbbf24"],
        .stem-lab-modal.theme-light [style*="color:#fbbf24"],
        .stem-lab-modal.theme-light [style*="color: #f59e0b"],
        .stem-lab-modal.theme-light [style*="color:#f59e0b"] {
            color: #b45309 !important;
        }
        /* emerald 200..500 → emerald-700 (#047857 on white = 5.13:1) */
        .stem-lab-modal.theme-light [style*="color: #a7f3d0"],
        .stem-lab-modal.theme-light [style*="color:#a7f3d0"],
        .stem-lab-modal.theme-light [style*="color: #6ee7b7"],
        .stem-lab-modal.theme-light [style*="color:#6ee7b7"],
        .stem-lab-modal.theme-light [style*="color: #34d399"],
        .stem-lab-modal.theme-light [style*="color:#34d399"],
        .stem-lab-modal.theme-light [style*="color: #10b981"],
        .stem-lab-modal.theme-light [style*="color:#10b981"] {
            color: #047857 !important;
        }
        /* green 100..500 → green-700 (#15803d on white = 5.36:1) */
        .stem-lab-modal.theme-light [style*="color: #dcfce7"],
        .stem-lab-modal.theme-light [style*="color:#dcfce7"],
        .stem-lab-modal.theme-light [style*="color: #bbf7d0"],
        .stem-lab-modal.theme-light [style*="color:#bbf7d0"],
        .stem-lab-modal.theme-light [style*="color: #86efac"],
        .stem-lab-modal.theme-light [style*="color:#86efac"],
        .stem-lab-modal.theme-light [style*="color: #4ade80"],
        .stem-lab-modal.theme-light [style*="color:#4ade80"],
        .stem-lab-modal.theme-light [style*="color: #22c55e"],
        .stem-lab-modal.theme-light [style*="color:#22c55e"] {
            color: #15803d !important;
        }
        /* teal 200..500 → teal-700 (#0f766e on white = 5.42:1) */
        .stem-lab-modal.theme-light [style*="color: #99f6e4"],
        .stem-lab-modal.theme-light [style*="color:#99f6e4"],
        .stem-lab-modal.theme-light [style*="color: #5eead4"],
        .stem-lab-modal.theme-light [style*="color:#5eead4"],
        .stem-lab-modal.theme-light [style*="color: #2dd4bf"],
        .stem-lab-modal.theme-light [style*="color:#2dd4bf"],
        .stem-lab-modal.theme-light [style*="color: #14b8a6"],
        .stem-lab-modal.theme-light [style*="color:#14b8a6"] {
            color: #0f766e !important;
        }
        /* sky 200..500 → sky-700 (#0369a1 on white = 6.39:1) */
        .stem-lab-modal.theme-light [style*="color: #bae6fd"],
        .stem-lab-modal.theme-light [style*="color:#bae6fd"],
        .stem-lab-modal.theme-light [style*="color: #7dd3fc"],
        .stem-lab-modal.theme-light [style*="color:#7dd3fc"],
        .stem-lab-modal.theme-light [style*="color: #38bdf8"],
        .stem-lab-modal.theme-light [style*="color:#38bdf8"],
        .stem-lab-modal.theme-light [style*="color: #0ea5e9"],
        .stem-lab-modal.theme-light [style*="color:#0ea5e9"] {
            color: #0369a1 !important;
        }
        /* cyan 300..500 → cyan-700 (#0e7490 on white = 5.40:1) */
        .stem-lab-modal.theme-light [style*="color: #67e8f9"],
        .stem-lab-modal.theme-light [style*="color:#67e8f9"],
        .stem-lab-modal.theme-light [style*="color: #22d3ee"],
        .stem-lab-modal.theme-light [style*="color:#22d3ee"],
        .stem-lab-modal.theme-light [style*="color: #06b6d4"],
        .stem-lab-modal.theme-light [style*="color:#06b6d4"] {
            color: #0e7490 !important;
        }
        /* blue 300..500 → blue-700 (#1d4ed8 on white = 7.85:1) */
        .stem-lab-modal.theme-light [style*="color: #93c5fd"],
        .stem-lab-modal.theme-light [style*="color:#93c5fd"],
        .stem-lab-modal.theme-light [style*="color: #60a5fa"],
        .stem-lab-modal.theme-light [style*="color:#60a5fa"],
        .stem-lab-modal.theme-light [style*="color: #3b82f6"],
        .stem-lab-modal.theme-light [style*="color:#3b82f6"] {
            color: #1d4ed8 !important;
        }
        /* indigo 200..400 → indigo-700 (#4338ca on white = 7.02:1) */
        .stem-lab-modal.theme-light [style*="color: #c7d2fe"],
        .stem-lab-modal.theme-light [style*="color:#c7d2fe"],
        .stem-lab-modal.theme-light [style*="color: #a5b4fc"],
        .stem-lab-modal.theme-light [style*="color:#a5b4fc"],
        .stem-lab-modal.theme-light [style*="color: #818cf8"],
        .stem-lab-modal.theme-light [style*="color:#818cf8"] {
            color: #4338ca !important;
        }
        /* violet 200..500 → violet-700 (#6d28d9 on white = 6.84:1) */
        .stem-lab-modal.theme-light [style*="color: #ddd6fe"],
        .stem-lab-modal.theme-light [style*="color:#ddd6fe"],
        .stem-lab-modal.theme-light [style*="color: #c4b5fd"],
        .stem-lab-modal.theme-light [style*="color:#c4b5fd"],
        .stem-lab-modal.theme-light [style*="color: #a78bfa"],
        .stem-lab-modal.theme-light [style*="color:#a78bfa"],
        .stem-lab-modal.theme-light [style*="color: #8b5cf6"],
        .stem-lab-modal.theme-light [style*="color:#8b5cf6"] {
            color: #6d28d9 !important;
        }
        /* purple 200..500 → purple-700 (#7e22ce on white = 6.27:1) */
        .stem-lab-modal.theme-light [style*="color: #e9d5ff"],
        .stem-lab-modal.theme-light [style*="color:#e9d5ff"],
        .stem-lab-modal.theme-light [style*="color: #d8b4fe"],
        .stem-lab-modal.theme-light [style*="color:#d8b4fe"],
        .stem-lab-modal.theme-light [style*="color: #c084fc"],
        .stem-lab-modal.theme-light [style*="color:#c084fc"],
        .stem-lab-modal.theme-light [style*="color: #a855f7"],
        .stem-lab-modal.theme-light [style*="color:#a855f7"] {
            color: #7e22ce !important;
        }
        /* pink 200..500 → pink-700 (#be185d on white = 6.37:1) */
        .stem-lab-modal.theme-light [style*="color: #fbcfe8"],
        .stem-lab-modal.theme-light [style*="color:#fbcfe8"],
        .stem-lab-modal.theme-light [style*="color: #f9a8d4"],
        .stem-lab-modal.theme-light [style*="color:#f9a8d4"],
        .stem-lab-modal.theme-light [style*="color: #f472b6"],
        .stem-lab-modal.theme-light [style*="color:#f472b6"],
        .stem-lab-modal.theme-light [style*="color: #ec4899"],
        .stem-lab-modal.theme-light [style*="color:#ec4899"] {
            color: #be185d !important;
        }
        /* rose/red 100..500 → red-700 (#b91c1c on white = 6.18:1) */
        .stem-lab-modal.theme-light [style*="color: #fee2e2"],
        .stem-lab-modal.theme-light [style*="color:#fee2e2"],
        .stem-lab-modal.theme-light [style*="color: #fecaca"],
        .stem-lab-modal.theme-light [style*="color:#fecaca"],
        .stem-lab-modal.theme-light [style*="color: #fca5a5"],
        .stem-lab-modal.theme-light [style*="color:#fca5a5"],
        .stem-lab-modal.theme-light [style*="color: #f87171"],
        .stem-lab-modal.theme-light [style*="color:#f87171"],
        .stem-lab-modal.theme-light [style*="color: #ef4444"],
        .stem-lab-modal.theme-light [style*="color:#ef4444"] {
            color: #b91c1c !important;
        }
        /* orange 200..500 → orange-700 (#c2410c on white = 5.06:1) */
        .stem-lab-modal.theme-light [style*="color: #fed7aa"],
        .stem-lab-modal.theme-light [style*="color:#fed7aa"],
        .stem-lab-modal.theme-light [style*="color: #fdba74"],
        .stem-lab-modal.theme-light [style*="color:#fdba74"],
        .stem-lab-modal.theme-light [style*="color: #fb923c"],
        .stem-lab-modal.theme-light [style*="color:#fb923c"],
        .stem-lab-modal.theme-light [style*="color: #f97316"],
        .stem-lab-modal.theme-light [style*="color:#f97316"] {
            color: #c2410c !important;
        }
        /* Translucent dark slate card bg → light slate-100 with same alpha.
         * This is the most common Group 2 pattern (rgba(15,23,42,X) in 1300+
         * places). Without this remap, the now-dark-via-Piece-C text would
         * sit on dark cards = still invisible. With it, dark text on
         * light-slate card = readable.
         *
         * Solid dark-hex backgrounds (#0f172a, #0c1929, etc.) are NOT
         * remapped — those tend to be intentional decorative panels and
         * deserve per-tool review. */
        .stem-lab-modal.theme-light [style*="background: rgba(15,23,42"],
        .stem-lab-modal.theme-light [style*="background:rgba(15,23,42"],
        .stem-lab-modal.theme-light [style*="background: rgba(2,6,23"],
        .stem-lab-modal.theme-light [style*="background:rgba(2,6,23"],
        .stem-lab-modal.theme-light [style*="background: rgba(30,41,59"],
        .stem-lab-modal.theme-light [style*="background:rgba(30,41,59"],
        .stem-lab-modal.theme-light [style*="backgroundColor: rgba(15,23,42"],
        .stem-lab-modal.theme-light [style*="backgroundColor: rgba(30,41,59"] {
            background: rgba(241,245,249,0.85) !important;
            background-color: rgba(241,245,249,0.85) !important;
        }

        @media screen { .theme-dark .bg-white:not([data-stem-tool-surface] *) {
            background-color: #162032 !important; /* Slightly lighter than bg */
            color: #f1f5f9 !important;
            border-color: #334155 !important;
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.5), 0 2px 4px -1px rgba(0, 0, 0, 0.3) !important;
        } }
        /* Translucent white "glass" surfaces: text on them is remapped light above, so the
           surface must go dark too (grading dashboard header measured 1.41:1, WCAG 1.4.3). */
        @media screen { .theme-dark .bg-white\\/50:not([data-stem-tool-surface] *), .theme-dark .bg-white\\/60:not([data-stem-tool-surface] *),
        .theme-dark .bg-white\\/70:not([data-stem-tool-surface] *), .theme-dark .bg-white\\/80:not([data-stem-tool-surface] *),
        .theme-dark .bg-white\\/85:not([data-stem-tool-surface] *), .theme-dark .bg-white\\/90:not([data-stem-tool-surface] *),
        .theme-dark .bg-white\\/95:not([data-stem-tool-surface] *) {
            background-color: rgba(22, 32, 50, 0.94) !important;
            border-color: #334155 !important;
        } }
        @media screen { .theme-dark .bg-slate-50:not([data-stem-tool-surface] *),
        .theme-dark .bg-slate-50\\/50:not([data-stem-tool-surface] *),
        .theme-dark .bg-slate-50\\/80:not([data-stem-tool-surface] *) {
            background-color: #0f172a !important;
            color: #e2e8f0 !important;
            border-color: #1e293b !important;
        } }
        @media screen { .theme-dark .bg-slate-100:not([data-stem-tool-surface] *), .theme-dark .bg-slate-100\\/50:not([data-stem-tool-surface] *), .theme-dark .bg-slate-100\\/80:not([data-stem-tool-surface] *) { background-color: #1e293b !important; border-color: #334155 !important; } }
        @media screen { .theme-dark .bg-slate-200:not([data-stem-tool-surface] *) { background-color: #334155 !important; border-color: #475569 !important; } }
        @media screen { .theme-dark .bg-slate-300:not([data-stem-tool-surface] *) { background-color: #475569 !important; border-color: #64748b !important; } }
        @media screen { .theme-dark .bg-slate-400:not([data-stem-tool-surface] *) { background-color: #64748b !important; } }
        @media screen { .theme-dark .text-slate-900:not([data-stem-tool-surface] *),
        .theme-dark .text-slate-800:not([data-stem-tool-surface] *),
        .theme-dark .text-slate-700:not([data-stem-tool-surface] *) { color: #f8fafc !important; } }
        @media screen { .theme-dark .text-slate-600:not([data-stem-tool-surface] *) { color: #cbd5e1 !important; } } /* slate-300 — secondary text, AAA on dark bg */
        @media screen { .theme-dark .text-slate-500:not([data-stem-tool-surface] *) { color: #94a3b8 !important; } } /* slate-400 — helper/label text */
        @media screen { .theme-dark .text-slate-400:not([data-stem-tool-surface] *) { color: #94a3b8 !important; } } /* slate-400 — muted/helper text, AA on dark panels */
        @media screen { .theme-dark .border-slate-100:not([data-stem-tool-surface] *),
        .theme-dark .border-slate-200:not([data-stem-tool-surface] *),
        .theme-dark .border-slate-300:not([data-stem-tool-surface] *) { border-color: #334155 !important; } }
        @media screen { .theme-dark .text-indigo-900:not([data-stem-tool-surface] *) { color: #c7d2fe !important; } } /* Indigo-200 */
        @media screen { .theme-dark .bg-yellow-400:not([data-stem-tool-surface] *), .theme-dark .bg-yellow-400:not([data-stem-tool-surface] *) .text-indigo-900, .theme-dark .bg-yellow-400.text-indigo-900:not([data-stem-tool-surface] *) { color: #1e1b4b !important; } } /* Dark ink on yellow badge */
        @media screen { .theme-dark .text-indigo-800:not([data-stem-tool-surface] *) { color: #a5b4fc !important; } } /* Indigo-300 */
        @media screen { .theme-dark .text-indigo-700:not([data-stem-tool-surface] *) { color: #a5b4fc !important; } } /* Indigo-300 — 9:1 on dark bg */
        @media screen { .theme-dark .text-indigo-600:not([data-stem-tool-surface] *) { color: #a5b4fc !important; } } /* Indigo-300 — 9:1 on dark bg, passes WCAG AA */
        @media screen { .theme-dark .text-indigo-500:not([data-stem-tool-surface] *) { color: #a5b4fc !important; } } /* Indigo-300 — keep small modal action labels AA */
        @media screen { .theme-dark .bg-indigo-700:not([data-stem-tool-surface] *),
        .theme-dark .bg-indigo-800:not([data-stem-tool-surface] *),
        .theme-dark .bg-indigo-900:not([data-stem-tool-surface] *) { background-color: #312e81 !important; border-color: #4338ca !important; } }
        @media screen { .theme-dark .bg-indigo-50:not([data-stem-tool-surface] *) { background-color: rgba(49, 46, 129, 0.4) !important; border-color: #4338ca !important; } }
        @media screen { .theme-dark .bg-blue-50:not([data-stem-tool-surface] *) { background-color: rgba(30, 58, 138, 0.4) !important; border-color: #1e40af !important; } }
        @media screen { .theme-dark .bg-green-50:not([data-stem-tool-surface] *) { background-color: rgba(20, 83, 45, 0.4) !important; border-color: #15803d !important; } }
        @media screen { .theme-dark .bg-orange-50:not([data-stem-tool-surface] *) { background-color: rgba(124, 45, 18, 0.4) !important; border-color: #c2410c !important; } }
        @media screen { .theme-dark .bg-red-50:not([data-stem-tool-surface] *) { background-color: rgba(127, 29, 29, 0.4) !important; border-color: #b91c1c !important; } }
        @media screen { .theme-dark .bg-yellow-50:not([data-stem-tool-surface] *) { background-color: rgba(113, 63, 18, 0.4) !important; border-color: #a16207 !important; } }
        @media screen { .theme-dark .bg-purple-50:not([data-stem-tool-surface] *) { background-color: rgba(88, 28, 135, 0.4) !important; border-color: #7e22ce !important; } }
        @media screen { .theme-dark .bg-teal-50:not([data-stem-tool-surface] *) { background-color: rgba(19, 78, 74, 0.4) !important; border-color: #0f766e !important; } }
        @media screen { .theme-dark .bg-rose-50:not([data-stem-tool-surface] *), .theme-dark .bg-rose-50\\/80:not([data-stem-tool-surface] *) { background-color: rgba(136, 19, 55, 0.4) !important; border-color: #be123c !important; } }
        @media screen { .theme-dark .bg-cyan-50:not([data-stem-tool-surface] *) { background-color: rgba(22, 78, 99, 0.4) !important; border-color: #0e7490 !important; } }
        @media screen { .theme-dark .bg-indigo-100:not([data-stem-tool-surface] *) { background-color: rgba(55, 48, 163, 0.55) !important; border-color: #4338ca !important; } }
        @media screen { .theme-dark .bg-blue-100:not([data-stem-tool-surface] *) { background-color: rgba(30, 64, 175, 0.55) !important; border-color: #1e40af !important; } }
        @media screen { .theme-dark .bg-green-100:not([data-stem-tool-surface] *) { background-color: rgba(22, 101, 52, 0.55) !important; border-color: #15803d !important; } }
        @media screen { .theme-dark .bg-orange-100:not([data-stem-tool-surface] *) { background-color: rgba(154, 52, 18, 0.55) !important; border-color: #c2410c !important; } }
        @media screen { .theme-dark .bg-red-100:not([data-stem-tool-surface] *) { background-color: rgba(153, 27, 27, 0.55) !important; border-color: #b91c1c !important; } }
        @media screen { .theme-dark .bg-yellow-100:not([data-stem-tool-surface] *) { background-color: rgba(133, 77, 14, 0.55) !important; border-color: #a16207 !important; } }
        @media screen { .theme-dark .bg-amber-100:not([data-stem-tool-surface] *) { background-color: rgba(146, 64, 14, 0.55) !important; border-color: #b45309 !important; } }
        @media screen { .theme-dark .bg-purple-100:not([data-stem-tool-surface] *) { background-color: rgba(107, 33, 168, 0.55) !important; border-color: #7e22ce !important; } }
        @media screen { .theme-dark .bg-teal-100:not([data-stem-tool-surface] *) { background-color: rgba(17, 94, 89, 0.55) !important; border-color: #0f766e !important; } }
        @media screen { .theme-dark .bg-rose-100:not([data-stem-tool-surface] *) { background-color: rgba(159, 18, 57, 0.55) !important; border-color: #be123c !important; } }
        @media screen { .theme-dark .bg-cyan-100:not([data-stem-tool-surface] *) { background-color: rgba(21, 94, 117, 0.55) !important; border-color: #0e7490 !important; } }
        @media screen { .theme-dark .bg-pink-100:not([data-stem-tool-surface] *) { background-color: rgba(157, 23, 77, 0.55) !important; border-color: #be185d !important; } }
        @media screen { .theme-dark .bg-emerald-100:not([data-stem-tool-surface] *) { background-color: rgba(6, 95, 70, 0.55) !important; border-color: #059669 !important; } }
        @media screen { .theme-dark .bg-violet-100:not([data-stem-tool-surface] *) { background-color: rgba(91, 33, 182, 0.55) !important; border-color: #7c3aed !important; } }
        @media screen { .theme-dark .bg-sky-100:not([data-stem-tool-surface] *) { background-color: rgba(7, 89, 133, 0.55) !important; border-color: #0284c7 !important; } }
        @media screen { .theme-dark .bg-fuchsia-100:not([data-stem-tool-surface] *) { background-color: rgba(134, 25, 143, 0.55) !important; border-color: #a21caf !important; } }
        @media screen { .theme-dark .text-green-700:not([data-stem-tool-surface] *), .theme-dark .text-green-800:not([data-stem-tool-surface] *) { color: #86efac !important; } } /* Green-300 */
        @media screen { .theme-dark .text-red-700:not([data-stem-tool-surface] *), .theme-dark .text-red-800:not([data-stem-tool-surface] *) { color: #fca5a5 !important; } } /* Red-300 */
        @media screen { .theme-dark .text-yellow-700:not([data-stem-tool-surface] *), .theme-dark .text-yellow-800:not([data-stem-tool-surface] *) { color: #fde047 !important; } } /* Yellow-300 */
        @media screen { .theme-dark .text-blue-700:not([data-stem-tool-surface] *), .theme-dark .text-blue-800:not([data-stem-tool-surface] *) { color: #93c5fd !important; } } /* Blue-300 */
        @media screen { .theme-dark .text-purple-700:not([data-stem-tool-surface] *), .theme-dark .text-purple-800:not([data-stem-tool-surface] *) { color: #d8b4fe !important; } } /* Purple-300 */
        @media screen { .theme-dark .text-teal-700:not([data-stem-tool-surface] *), .theme-dark .text-teal-800:not([data-stem-tool-surface] *) { color: #5eead4 !important; } } /* Teal-300 */
        @media screen { .theme-dark .text-orange-700:not([data-stem-tool-surface] *), .theme-dark .text-orange-800:not([data-stem-tool-surface] *) { color: #fdba74 !important; } } /* Orange-300 */
        @media screen { .theme-dark .text-cyan-700:not([data-stem-tool-surface] *), .theme-dark .text-cyan-800:not([data-stem-tool-surface] *) { color: #67e8f9 !important; } } /* Cyan-300 */
        @media screen { .theme-dark .text-rose-700:not([data-stem-tool-surface] *), .theme-dark .text-rose-800:not([data-stem-tool-surface] *) { color: #fda4af !important; } } /* Rose-300 */
        @media screen { .theme-dark .text-green-500:not([data-stem-tool-surface] *), .theme-dark .text-green-600:not([data-stem-tool-surface] *) { color: #4ade80 !important; } } /* Green-400 */
        @media screen { .theme-dark .text-red-500:not([data-stem-tool-surface] *), .theme-dark .text-red-600:not([data-stem-tool-surface] *) { color: #fecaca !important; } } /* Red-200 */
        @media screen { .theme-dark .text-yellow-500:not([data-stem-tool-surface] *), .theme-dark .text-yellow-600:not([data-stem-tool-surface] *) { color: #facc15 !important; } } /* Yellow-400 */
        @media screen { .theme-dark .text-amber-500:not([data-stem-tool-surface] *), .theme-dark .text-amber-600:not([data-stem-tool-surface] *) { color: #fbbf24 !important; } } /* Amber-400 */
        @media screen { .theme-dark .text-blue-500:not([data-stem-tool-surface] *), .theme-dark .text-blue-600:not([data-stem-tool-surface] *) { color: #60a5fa !important; } } /* Blue-400 */
        @media screen { .theme-dark .text-purple-500:not([data-stem-tool-surface] *), .theme-dark .text-purple-600:not([data-stem-tool-surface] *) { color: #c084fc !important; } } /* Purple-400 */
        @media screen { .theme-dark .text-teal-500:not([data-stem-tool-surface] *), .theme-dark .text-teal-600:not([data-stem-tool-surface] *) { color: #2dd4bf !important; } } /* Teal-400 */
        @media screen { .theme-dark .text-orange-500:not([data-stem-tool-surface] *), .theme-dark .text-orange-600:not([data-stem-tool-surface] *) { color: #fb923c !important; } } /* Orange-400 */
        @media screen { .theme-dark .text-cyan-500:not([data-stem-tool-surface] *), .theme-dark .text-cyan-600:not([data-stem-tool-surface] *) { color: #22d3ee !important; } } /* Cyan-400 */
        @media screen { .theme-dark .text-rose-500:not([data-stem-tool-surface] *), .theme-dark .text-rose-600:not([data-stem-tool-surface] *) { color: #fb7185 !important; } } /* Rose-400 */
        @media screen { .theme-dark .text-pink-500:not([data-stem-tool-surface] *), .theme-dark .text-pink-600:not([data-stem-tool-surface] *) { color: #f472b6 !important; } } /* Pink-400 */
        @media screen { .theme-dark .text-emerald-500:not([data-stem-tool-surface] *), .theme-dark .text-emerald-600:not([data-stem-tool-surface] *) { color: #34d399 !important; } } /* Emerald-400 */
        @media screen { .theme-dark .text-violet-500:not([data-stem-tool-surface] *), .theme-dark .text-violet-600:not([data-stem-tool-surface] *) { color: #a78bfa !important; } } /* Violet-400 */
        @media screen { .theme-dark .text-sky-500:not([data-stem-tool-surface] *), .theme-dark .text-sky-600:not([data-stem-tool-surface] *) { color: #38bdf8 !important; } } /* Sky-400 */

        /* ── Theme-audit fill-ins (2026-05-19) ──
         * Newly-covered Tailwind classes used in main-app chrome that lacked
         * .theme-dark overrides. Pattern mirrors existing rules above:
         *   - Light shade (-50): rgba(<-900>, 0.4) bg + <-700> border
         *   - Light shade (-100): rgba(<-800/900>, 0.55) bg + <-600/700> border
         *   - Dark text (-700/-800/-900): light shade (<-300>) for contrast
         *   - Slate utility shades: progressively darker as the shade increases
         */
        @media screen { .theme-dark .bg-amber-50:not([data-stem-tool-surface] *)    { background-color: #451a03 !important; border-color: #a16207 !important; } }
        @media screen { .theme-dark .bg-emerald-50:not([data-stem-tool-surface] *)  { background-color: #022c22 !important; border-color: #047857 !important; } }
        @media screen { .theme-dark .bg-violet-50:not([data-stem-tool-surface] *)   { background-color: #2e1065 !important; border-color: #6d28d9 !important; } }
        @media screen { .theme-dark .bg-sky-50:not([data-stem-tool-surface] *)      { background-color: #082f49 !important; border-color: #0369a1 !important; } }
        @media screen { .theme-dark .bg-fuchsia-50:not([data-stem-tool-surface] *)  { background-color: rgba(112, 26, 117, 0.4) !important; border-color: #a21caf !important; } }
        @media screen { .theme-dark .bg-pink-50:not([data-stem-tool-surface] *)     { background-color: rgba(131, 24, 67, 0.4)  !important; border-color: #9d174d !important; } }
        @media screen { .theme-dark .bg-lime-50:not([data-stem-tool-surface] *)     { background-color: rgba(54, 83, 20, 0.4)   !important; border-color: #4d7c0f !important; } }
        @media screen { .theme-dark .bg-lime-100:not([data-stem-tool-surface] *)    { background-color: rgba(77, 124, 15, 0.55) !important; border-color: #65a30d !important; } }
        /* Slate utility shades (used as chrome panel backgrounds) */
        @media screen { .theme-dark .bg-slate-500:not([data-stem-tool-surface] *)   { background-color: #334155 !important; } }
        @media screen { .theme-dark .bg-slate-600:not([data-stem-tool-surface] *)   { background-color: #1e293b !important; } }
        @media screen { .theme-dark .bg-slate-700:not([data-stem-tool-surface] *)   { background-color: #0f172a !important; } }
        @media screen { .theme-dark .bg-slate-800:not([data-stem-tool-surface] *),
        .theme-dark .bg-slate-900:not([data-stem-tool-surface] *)   { background-color: #020617 !important; } }
        /* Dark text colors for previously-partial families (light-up to -300) */
        @media screen { .theme-dark .text-amber-700:not([data-stem-tool-surface] *),   .theme-dark .text-amber-800:not([data-stem-tool-surface] *),   .theme-dark .text-amber-900:not([data-stem-tool-surface] *)   { color: #fcd34d !important; } } /* Amber-300 */
        @media screen { .theme-dark .text-emerald-700:not([data-stem-tool-surface] *), .theme-dark .text-emerald-800:not([data-stem-tool-surface] *), .theme-dark .text-emerald-900:not([data-stem-tool-surface] *) { color: #6ee7b7 !important; } } /* Emerald-300 */
        @media screen { .theme-dark .text-violet-700:not([data-stem-tool-surface] *),  .theme-dark .text-violet-800:not([data-stem-tool-surface] *),  .theme-dark .text-violet-900:not([data-stem-tool-surface] *)  { color: #c4b5fd !important; } } /* Violet-300 */
        @media screen { .theme-dark .text-sky-700:not([data-stem-tool-surface] *),     .theme-dark .text-sky-800:not([data-stem-tool-surface] *),     .theme-dark .text-sky-900:not([data-stem-tool-surface] *)     { color: #7dd3fc !important; } } /* Sky-300 */
        @media screen { .theme-dark .text-pink-700:not([data-stem-tool-surface] *),    .theme-dark .text-pink-800:not([data-stem-tool-surface] *),    .theme-dark .text-pink-900:not([data-stem-tool-surface] *)    { color: #f9a8d4 !important; } } /* Pink-300 */
        @media screen { .theme-dark .text-fuchsia-500:not([data-stem-tool-surface] *), .theme-dark .text-fuchsia-600:not([data-stem-tool-surface] *), .theme-dark .text-fuchsia-700:not([data-stem-tool-surface] *), .theme-dark .text-fuchsia-800:not([data-stem-tool-surface] *) { color: #f0abfc !important; } } /* Fuchsia-300 */
        @media screen { .theme-dark .text-lime-500:not([data-stem-tool-surface] *),    .theme-dark .text-lime-600:not([data-stem-tool-surface] *),    .theme-dark .text-lime-700:not([data-stem-tool-surface] *),    .theme-dark .text-lime-800:not([data-stem-tool-surface] *)    { color: #bef264 !important; } } /* Lime-300 */
        @media screen { .theme-dark .text-orange-900:not([data-stem-tool-surface] *)   { color: #fdba74 !important; } } /* Orange-300, completing -700/-800/-900 */
        @media screen { .theme-dark .text-green-900:not([data-stem-tool-surface] *)    { color: #86efac !important; } } /* Green-300, completing -700/-800/-900 */
        @media screen { .theme-dark .text-red-900:not([data-stem-tool-surface] *)      { color: #fca5a5 !important; } } /* Red-300, completing */
        @media screen { .theme-dark .text-yellow-900:not([data-stem-tool-surface] *)   { color: #fde047 !important; } } /* Yellow-300, completing */
        @media screen { .theme-dark .text-blue-900:not([data-stem-tool-surface] *)     { color: #93c5fd !important; } } /* Blue-300, completing */
        @media screen { .theme-dark .text-purple-900:not([data-stem-tool-surface] *)   { color: #d8b4fe !important; } } /* Purple-300, completing */
        @media screen { .theme-dark .text-teal-900:not([data-stem-tool-surface] *)     { color: #5eead4 !important; } } /* Teal-300, completing */
        @media screen { .theme-dark .text-cyan-900:not([data-stem-tool-surface] *)     { color: #67e8f9 !important; } } /* Cyan-300, completing */
        @media screen { .theme-dark .text-rose-900:not([data-stem-tool-surface] *)     { color: #fda4af !important; } } /* Rose-300, completing */
        /* -950 text on tinted cards (Teach Live, Class Mailbox) was near-black on the dark tint; light pills keep it. */
        @media screen {
          .theme-dark .text-amber-950:not(.bg-amber-200):not(.bg-amber-300):not(.bg-amber-400):not([data-stem-tool-surface] *), .theme-dark .text-yellow-950:not(.bg-yellow-200):not(.bg-yellow-300):not(.bg-yellow-400):not([data-stem-tool-surface] *) { color: #fcd34d !important; }
          .theme-dark .text-orange-950:not(.bg-orange-200):not(.bg-orange-300):not(.bg-orange-400):not([data-stem-tool-surface] *) { color: #fdba74 !important; }
          .theme-dark .text-red-950:not(.bg-red-200):not(.bg-red-300):not(.bg-red-400):not([data-stem-tool-surface] *) { color: #fca5a5 !important; }
          .theme-dark .text-rose-950:not(.bg-rose-200):not(.bg-rose-300):not(.bg-rose-400):not([data-stem-tool-surface] *) { color: #fda4af !important; }
          .theme-dark .text-pink-950:not(.bg-pink-200):not(.bg-pink-300):not(.bg-pink-400):not([data-stem-tool-surface] *) { color: #f9a8d4 !important; }
          .theme-dark .text-fuchsia-950:not(.bg-fuchsia-200):not(.bg-fuchsia-300):not(.bg-fuchsia-400):not([data-stem-tool-surface] *) { color: #f0abfc !important; }
          .theme-dark .text-purple-950:not(.bg-purple-200):not(.bg-purple-300):not(.bg-purple-400):not([data-stem-tool-surface] *) { color: #d8b4fe !important; }
          .theme-dark .text-violet-950:not(.bg-violet-200):not(.bg-violet-300):not(.bg-violet-400):not([data-stem-tool-surface] *) { color: #c4b5fd !important; }
          .theme-dark .text-indigo-950:not(.bg-indigo-200):not(.bg-indigo-300):not(.bg-indigo-400):not([data-stem-tool-surface] *) { color: #c7d2fe !important; }
          .theme-dark .text-blue-950:not(.bg-blue-200):not(.bg-blue-300):not(.bg-blue-400):not([data-stem-tool-surface] *) { color: #93c5fd !important; }
          .theme-dark .text-sky-950:not(.bg-sky-200):not(.bg-sky-300):not(.bg-sky-400):not([data-stem-tool-surface] *) { color: #7dd3fc !important; }
          .theme-dark .text-cyan-950:not(.bg-cyan-200):not(.bg-cyan-300):not(.bg-cyan-400):not([data-stem-tool-surface] *) { color: #67e8f9 !important; }
          .theme-dark .text-teal-950:not(.bg-teal-200):not(.bg-teal-300):not(.bg-teal-400):not([data-stem-tool-surface] *) { color: #5eead4 !important; }
          .theme-dark .text-emerald-950:not(.bg-emerald-200):not(.bg-emerald-300):not(.bg-emerald-400):not([data-stem-tool-surface] *) { color: #6ee7b7 !important; }
          .theme-dark .text-green-950:not(.bg-green-200):not(.bg-green-300):not(.bg-green-400):not([data-stem-tool-surface] *) { color: #86efac !important; }
        }
        /* Translucent -50 tints (bg-indigo-50/60) turned grey over the dark page; give them the solid tint's dark value. */
        @media screen {
          .theme-dark [class*="bg-indigo-50/"]:not([data-stem-tool-surface] *) { background-color: rgba(49, 46, 129, 0.4) !important; }
          .theme-dark [class*="bg-blue-50/"]:not([data-stem-tool-surface] *) { background-color: rgba(30, 58, 138, 0.4) !important; }
          .theme-dark [class*="bg-sky-50/"]:not([data-stem-tool-surface] *) { background-color: rgba(12, 74, 110, 0.4) !important; }
          .theme-dark [class*="bg-cyan-50/"]:not([data-stem-tool-surface] *) { background-color: rgba(22, 78, 99, 0.4) !important; }
          .theme-dark [class*="bg-teal-50/"]:not([data-stem-tool-surface] *) { background-color: rgba(19, 78, 74, 0.4) !important; }
          .theme-dark [class*="bg-emerald-50/"]:not([data-stem-tool-surface] *) { background-color: rgba(6, 78, 59, 0.4) !important; }
          .theme-dark [class*="bg-green-50/"]:not([data-stem-tool-surface] *) { background-color: rgba(20, 83, 45, 0.4) !important; }
          .theme-dark [class*="bg-amber-50/"]:not([data-stem-tool-surface] *) { background-color: rgba(120, 53, 15, 0.4) !important; }
          .theme-dark [class*="bg-yellow-50/"]:not([data-stem-tool-surface] *) { background-color: rgba(113, 63, 18, 0.4) !important; }
          .theme-dark [class*="bg-orange-50/"]:not([data-stem-tool-surface] *) { background-color: rgba(124, 45, 18, 0.4) !important; }
          .theme-dark [class*="bg-red-50/"]:not([data-stem-tool-surface] *) { background-color: rgba(127, 29, 29, 0.4) !important; }
          .theme-dark [class*="bg-pink-50/"]:not([data-stem-tool-surface] *) { background-color: rgba(131, 24, 67, 0.4) !important; }
          .theme-dark [class*="bg-fuchsia-50/"]:not([data-stem-tool-surface] *) { background-color: rgba(112, 26, 117, 0.4) !important; }
          .theme-dark [class*="bg-purple-50/"]:not([data-stem-tool-surface] *) { background-color: rgba(88, 28, 135, 0.4) !important; }
          .theme-dark [class*="bg-violet-50/"]:not([data-stem-tool-surface] *) { background-color: rgba(76, 29, 149, 0.4) !important; }
          .theme-dark [class*="bg-rose-50/"]:not([data-stem-tool-surface] *) { background-color: rgba(136, 19, 55, 0.4) !important; }
          .theme-dark [class*="bg-slate-50/"]:not([data-stem-tool-surface] *) { background-color: rgba(15, 23, 42, 0.85) !important; }
          .theme-dark [class*="bg-slate-100/"]:not([data-stem-tool-surface] *) { background-color: rgba(30, 41, 59, 0.9) !important; }
          .theme-dark [class*="bg-indigo-100/"]:not([data-stem-tool-surface] *) { background-color: rgba(55, 48, 163, 0.55) !important; }
          .theme-dark [class*="bg-blue-100/"]:not([data-stem-tool-surface] *) { background-color: rgba(30, 64, 175, 0.55) !important; }
          .theme-dark [class*="bg-sky-100/"]:not([data-stem-tool-surface] *) { background-color: rgba(7, 89, 133, 0.55) !important; }
          .theme-dark [class*="bg-cyan-100/"]:not([data-stem-tool-surface] *) { background-color: rgba(21, 94, 117, 0.55) !important; }
          .theme-dark [class*="bg-emerald-100/"]:not([data-stem-tool-surface] *) { background-color: rgba(6, 95, 70, 0.55) !important; }
          .theme-dark [class*="bg-amber-100/"]:not([data-stem-tool-surface] *) { background-color: rgba(146, 64, 14, 0.55) !important; }
          .theme-dark [class*="bg-yellow-100/"]:not([data-stem-tool-surface] *) { background-color: rgba(133, 77, 14, 0.55) !important; }
          .theme-dark [class*="bg-orange-100/"]:not([data-stem-tool-surface] *) { background-color: rgba(154, 52, 18, 0.55) !important; }
          .theme-dark [class*="bg-rose-100/"]:not([data-stem-tool-surface] *) { background-color: rgba(159, 18, 57, 0.55) !important; }
          .theme-dark [class*="bg-purple-100/"]:not([data-stem-tool-surface] *) { background-color: rgba(107, 33, 168, 0.55) !important; }
          .theme-dark [class*="hover:bg-slate-50"]:not([data-stem-tool-surface] *):hover,
          .theme-dark [class*="hover:bg-slate-100"]:not([data-stem-tool-surface] *):hover,
          .theme-dark [class*="hover:bg-white"]:not([data-stem-tool-surface] *):hover { background-color: #334155 !important; }
          .theme-dark [class*="hover:bg-indigo-50"]:not([data-stem-tool-surface] *):hover,
          .theme-dark [class*="hover:bg-indigo-100"]:not([data-stem-tool-surface] *):hover { background-color: rgba(55, 48, 163, 0.65) !important; }
          .theme-dark [class*="hover:bg-blue-50"]:not([data-stem-tool-surface] *):hover,
          .theme-dark [class*="hover:bg-blue-100"]:not([data-stem-tool-surface] *):hover { background-color: rgba(30, 64, 175, 0.65) !important; }
          .theme-dark [class*="hover:bg-cyan-50"]:not([data-stem-tool-surface] *):hover,
          .theme-dark [class*="hover:bg-cyan-100"]:not([data-stem-tool-surface] *):hover { background-color: rgba(21, 94, 117, 0.65) !important; }
          .theme-dark [class*="hover:bg-yellow-50"]:not([data-stem-tool-surface] *):hover,
          .theme-dark [class*="hover:bg-yellow-100"]:not([data-stem-tool-surface] *):hover,
          .theme-dark [class*="hover:bg-amber-50"]:not([data-stem-tool-surface] *):hover,
          .theme-dark [class*="hover:bg-amber-100"]:not([data-stem-tool-surface] *):hover { background-color: rgba(146, 64, 14, 0.65) !important; }
          .theme-dark [class*="hover:bg-emerald-50"]:not([data-stem-tool-surface] *):hover,
          .theme-dark [class*="hover:bg-emerald-100"]:not([data-stem-tool-surface] *):hover,
          .theme-dark [class*="hover:bg-green-50"]:not([data-stem-tool-surface] *):hover,
          .theme-dark [class*="hover:bg-green-100"]:not([data-stem-tool-surface] *):hover { background-color: rgba(6, 95, 70, 0.65) !important; }
          .theme-dark [class*="hover:bg-rose-50"]:not([data-stem-tool-surface] *):hover,
          .theme-dark [class*="hover:bg-rose-100"]:not([data-stem-tool-surface] *):hover,
          .theme-dark [class*="hover:bg-red-50"]:not([data-stem-tool-surface] *):hover,
          .theme-dark [class*="hover:bg-red-100"]:not([data-stem-tool-surface] *):hover { background-color: rgba(153, 27, 27, 0.65) !important; }
          .theme-dark [class*="hover:bg-purple-50"]:not([data-stem-tool-surface] *):hover,
          .theme-dark [class*="hover:bg-purple-100"]:not([data-stem-tool-surface] *):hover { background-color: rgba(107, 33, 168, 0.65) !important; }
        }
        ${DARK_TINT_CSS}
        @media screen { .theme-dark { color-scheme: dark; } }
        @media screen { .theme-dark input:not([data-stem-tool-surface] *), .theme-dark textarea:not([data-stem-tool-surface] *), .theme-dark select:not([data-stem-tool-surface] *) {
            background-color: #0f172a !important;
            border-color: #475569 !important;
            color: #f8fafc !important;
        } }
        @media screen { .theme-dark select option:not([data-stem-tool-surface] *) {
            background-color: #1e293b !important;
            color: #f8fafc !important;
        } }
        @media screen { .theme-dark input:not([data-stem-tool-surface] *)::placeholder, .theme-dark textarea:not([data-stem-tool-surface] *)::placeholder { color: #94a3b8 !important; } }
        @media screen { .theme-dark input:focus:not([data-stem-tool-surface] *), .theme-dark textarea:focus:not([data-stem-tool-surface] *), .theme-dark select:focus:not([data-stem-tool-surface] *) {
            border-color: #818cf8 !important;
            --tw-ring-color: #4338ca !important;
            outline: 2px solid #818cf8 !important;
            outline-offset: 1px !important;
        } }
        @media screen { .theme-dark .border-4.bg-white:not([data-stem-tool-surface] *) { background-color: #1e293b !important; border-color: #6366f1 !important; } }
        @media screen { .theme-dark .sort-card:not([data-stem-tool-surface] *) { background-color: #1e293b !important; border-color: #475569 !important; } }
        @media screen { .theme-dark .bg-slate-300:not([data-stem-tool-surface] *) { background-color: #334155 !important; border-color: #475569 !important; } } /* Grid lines */
        @media screen { .theme-dark .ring-1.ring-slate-300:not([data-stem-tool-surface] *) { --tw-ring-color: #475569 !important; } }
        @media screen { .theme-dark .prose:not([data-stem-tool-surface] *) { color: #cbd5e1 !important; } }
        @media screen { .theme-dark .prose strong:not([data-stem-tool-surface] *) { color: #f1f5f9 !important; } }
        @media screen { .theme-dark .prose h1:not([data-stem-tool-surface] *), .theme-dark .prose h2:not([data-stem-tool-surface] *), .theme-dark .prose h3:not([data-stem-tool-surface] *), .theme-dark .prose h4:not([data-stem-tool-surface] *) { color: #f8fafc !important; } }
        @media screen { .theme-dark .prose code:not([data-stem-tool-surface] *) { color: #f1f5f9 !important; background-color: #334155 !important; } }
        @media screen { .theme-dark .prose a:not([data-stem-tool-surface] *) { color: #60a5fa !important; } }
        @media screen { .theme-contrast .prose a:not([data-stem-tool-surface] *) { color: #ffff00 !important; } }
        @media screen { .theme-contrast a[href]:not([class*="bg-"]):not([data-stem-tool-surface] *) { color: #ffff00 !important; } }
        /* The live lesson panel draws with inline light tints; flatten it to the contrast palette. */
        @media screen { .theme-contrast [data-live-lesson-run], .theme-contrast [data-live-lesson-run] *:not(svg *) { background-color: #000000 !important; background-image: none !important; color: #ffff00 !important; border-color: #ffff00 !important; } }
        @media screen { .theme-contrast { background-color: #000000 !important; color: #ffff00 !important; } }
        @media screen { .theme-contrast .bg-white, .theme-contrast .bg-slate-50, .theme-contrast .bg-slate-100,
        .theme-contrast [class*="bg-white/"]:not([data-stem-tool-surface] *), .theme-contrast [class*="bg-slate-50/"]:not([data-stem-tool-surface] *), .theme-contrast [class*="bg-slate-100/"]:not([data-stem-tool-surface] *),
        .theme-contrast .bg-amber-50, .theme-contrast .bg-amber-100, .theme-contrast [class*="bg-amber-50/"]:not([data-stem-tool-surface] *), .theme-contrast [class*="bg-amber-100/"]:not([data-stem-tool-surface] *),
        .theme-contrast .bg-rose-50, .theme-contrast [class*="bg-rose-50/"]:not([data-stem-tool-surface] *), .theme-contrast [class*="bg-rose-100/"]:not([data-stem-tool-surface] *),
        .theme-contrast .bg-sky-50, .theme-contrast [class*="bg-sky-50/"]:not([data-stem-tool-surface] *), .theme-contrast [class*="bg-sky-100/"]:not([data-stem-tool-surface] *),
        .theme-contrast .bg-emerald-50, .theme-contrast [class*="bg-emerald-50/"]:not([data-stem-tool-surface] *), .theme-contrast [class*="bg-emerald-100/"]:not([data-stem-tool-surface] *),
        .theme-contrast .bg-indigo-50, .theme-contrast [class*="bg-indigo-50/"]:not([data-stem-tool-surface] *), .theme-contrast [class*="bg-indigo-100/"]:not([data-stem-tool-surface] *),
        .theme-contrast .bg-teal-50, .theme-contrast [class*="bg-teal-50/"]:not([data-stem-tool-surface] *), .theme-contrast .bg-cyan-50, .theme-contrast [class*="bg-cyan-50/"]:not([data-stem-tool-surface] *), .theme-contrast [class*="bg-cyan-100/"]:not([data-stem-tool-surface] *),
        .theme-contrast .bg-violet-50, .theme-contrast [class*="bg-violet-50/"]:not([data-stem-tool-surface] *), .theme-contrast .bg-purple-50, .theme-contrast [class*="bg-purple-50/"]:not([data-stem-tool-surface] *), .theme-contrast [class*="bg-purple-100/"]:not([data-stem-tool-surface] *),
        .theme-contrast .bg-fuchsia-50, .theme-contrast [class*="bg-fuchsia-50/"]:not([data-stem-tool-surface] *), .theme-contrast .bg-pink-50, .theme-contrast [class*="bg-pink-50/"]:not([data-stem-tool-surface] *),
        .theme-contrast .bg-green-50, .theme-contrast [class*="bg-green-50/"]:not([data-stem-tool-surface] *), .theme-contrast .bg-yellow-50, .theme-contrast [class*="bg-yellow-50/"]:not([data-stem-tool-surface] *), .theme-contrast [class*="bg-yellow-100/"]:not([data-stem-tool-surface] *),
        .theme-contrast .bg-orange-50, .theme-contrast [class*="bg-orange-50/"]:not([data-stem-tool-surface] *), .theme-contrast [class*="bg-orange-100/"]:not([data-stem-tool-surface] *),
        .theme-contrast .bg-red-50, .theme-contrast [class*="bg-red-50/"]:not([data-stem-tool-surface] *), .theme-contrast .bg-blue-50, .theme-contrast [class*="bg-blue-50/"]:not([data-stem-tool-surface] *), .theme-contrast [class*="bg-blue-100/"]:not([data-stem-tool-surface] *) { background-color: #000000 !important; border: 2px solid #ffff00 !important; color: #ffff00 !important; } }
        @media screen { .theme-contrast :is(.bg-amber-50, .bg-amber-100, .bg-rose-50, .bg-sky-50, .bg-emerald-50, .bg-indigo-50, .bg-teal-50, .bg-cyan-50, .bg-violet-50, .bg-purple-50, .bg-fuchsia-50, .bg-pink-50, .bg-green-50, .bg-yellow-50, .bg-orange-50, .bg-red-50, .bg-blue-50):not([data-stem-tool-surface] *) * { color: #ffff00 !important; } }
        @media screen { .theme-contrast [class*="from-"][class*="-50"]:not(button):not([data-stem-tool-surface] *), .theme-contrast [class*="to-"][class*="-50"]:not(button):not([data-stem-tool-surface] *) { background-color: #000000 !important; background-image: none !important; color: #ffff00 !important; } }
        @media screen { .theme-contrast [class*="from-"][class*="-50"]:not(button):not([data-stem-tool-surface] *) *, .theme-contrast [class*="to-"][class*="-50"]:not(button):not([data-stem-tool-surface] *) * { color: #ffff00 !important; } }
        @media screen { .theme-dark :is([class~="from-slate-50"], [class*="from-slate-50/"], [class~="from-gray-50"], [class*="from-gray-50/"], [class~="from-zinc-50"], [class*="from-zinc-50/"], [class~="from-neutral-50"], [class*="from-neutral-50/"], [class~="from-stone-50"], [class*="from-stone-50/"], [class~="from-red-50"], [class*="from-red-50/"], [class~="from-orange-50"], [class*="from-orange-50/"], [class~="from-amber-50"], [class*="from-amber-50/"], [class~="from-yellow-50"], [class*="from-yellow-50/"], [class~="from-lime-50"], [class*="from-lime-50/"], [class~="from-green-50"], [class*="from-green-50/"], [class~="from-emerald-50"], [class*="from-emerald-50/"], [class~="from-teal-50"], [class*="from-teal-50/"], [class~="from-cyan-50"], [class*="from-cyan-50/"], [class~="from-sky-50"], [class*="from-sky-50/"], [class~="from-blue-50"], [class*="from-blue-50/"], [class~="from-indigo-50"], [class*="from-indigo-50/"], [class~="from-violet-50"], [class*="from-violet-50/"], [class~="from-purple-50"], [class*="from-purple-50/"], [class~="from-fuchsia-50"], [class*="from-fuchsia-50/"], [class~="from-pink-50"], [class*="from-pink-50/"], [class~="from-rose-50"], [class*="from-rose-50/"], [class~="via-slate-50"], [class*="via-slate-50/"], [class~="via-gray-50"], [class*="via-gray-50/"], [class~="via-zinc-50"], [class*="via-zinc-50/"], [class~="via-neutral-50"], [class*="via-neutral-50/"], [class~="via-stone-50"], [class*="via-stone-50/"], [class~="via-red-50"], [class*="via-red-50/"], [class~="via-orange-50"], [class*="via-orange-50/"], [class~="via-amber-50"], [class*="via-amber-50/"], [class~="via-yellow-50"], [class*="via-yellow-50/"], [class~="via-lime-50"], [class*="via-lime-50/"], [class~="via-green-50"], [class*="via-green-50/"], [class~="via-emerald-50"], [class*="via-emerald-50/"], [class~="via-teal-50"], [class*="via-teal-50/"], [class~="via-cyan-50"], [class*="via-cyan-50/"], [class~="via-sky-50"], [class*="via-sky-50/"], [class~="via-blue-50"], [class*="via-blue-50/"], [class~="via-indigo-50"], [class*="via-indigo-50/"], [class~="via-violet-50"], [class*="via-violet-50/"], [class~="via-purple-50"], [class*="via-purple-50/"], [class~="via-fuchsia-50"], [class*="via-fuchsia-50/"], [class~="via-pink-50"], [class*="via-pink-50/"], [class~="via-rose-50"], [class*="via-rose-50/"], [class~="to-slate-50"], [class*="to-slate-50/"], [class~="to-gray-50"], [class*="to-gray-50/"], [class~="to-zinc-50"], [class*="to-zinc-50/"], [class~="to-neutral-50"], [class*="to-neutral-50/"], [class~="to-stone-50"], [class*="to-stone-50/"], [class~="to-red-50"], [class*="to-red-50/"], [class~="to-orange-50"], [class*="to-orange-50/"], [class~="to-amber-50"], [class*="to-amber-50/"], [class~="to-yellow-50"], [class*="to-yellow-50/"], [class~="to-lime-50"], [class*="to-lime-50/"], [class~="to-green-50"], [class*="to-green-50/"], [class~="to-emerald-50"], [class*="to-emerald-50/"], [class~="to-teal-50"], [class*="to-teal-50/"], [class~="to-cyan-50"], [class*="to-cyan-50/"], [class~="to-sky-50"], [class*="to-sky-50/"], [class~="to-blue-50"], [class*="to-blue-50/"], [class~="to-indigo-50"], [class*="to-indigo-50/"], [class~="to-violet-50"], [class*="to-violet-50/"], [class~="to-purple-50"], [class*="to-purple-50/"], [class~="to-fuchsia-50"], [class*="to-fuchsia-50/"], [class~="to-pink-50"], [class*="to-pink-50/"], [class~="to-rose-50"], [class*="to-rose-50/"]):not(button):not([data-stem-tool-surface] *) { background-image: none !important; background-color: #1e293b !important; } }
        @media screen { .theme-contrast h1, .theme-contrast h2, .theme-contrast h3, .theme-contrast h4, .theme-contrast p, .theme-contrast span, .theme-contrast div, .theme-contrast li, .theme-contrast label, .theme-contrast h5, .theme-contrast h6, .theme-contrast summary, .theme-contrast legend, .theme-contrast strong, .theme-contrast em, .theme-contrast small, .theme-contrast td, .theme-contrast th, .theme-contrast dt, .theme-contrast dd, .theme-contrast output, .theme-contrast code, .theme-contrast kbd, .theme-contrast figcaption, .theme-contrast time, .theme-contrast blockquote, .theme-contrast caption,
        .theme-contrast [class*="text-slate-"]:not(button):not(button *):not([data-stem-tool-surface] *) {
            color: #ffff00 !important;
        } }
        @media screen { .theme-contrast button[class*="text-slate-"]:not([data-stem-tool-surface] *):not(:hover) { color: #00ff00 !important; } }
        @media screen { .theme-contrast .bg-indigo-700, .theme-contrast .bg-indigo-900 { background-color: #000000 !important; border-bottom: 4px solid #ffff00 !important; } }
        @media screen { .theme-contrast button { background-color: #000000 !important; border: 2px solid #00ff00 !important; color: #00ff00 !important; font-weight: bold !important; } }
        @media screen { .theme-contrast button[style*="gradient"], .theme-contrast button[class*="bg-gradient"] { background-image: none !important; } }
        @media screen { .theme-contrast button:hover:where(:not(:disabled):not([aria-disabled="true"])) { background-color: #00ff00 !important; color: #000000 !important; } }
        @media screen { .theme-contrast button:hover:where(:not(:disabled):not([aria-disabled="true"])) * { color: #000000 !important; } }
        /* A badge inside a hovered button gets black text from the rule above, so it cannot keep its own black background. */
        @media screen { .theme-contrast button:hover:where(:not(:disabled):not([aria-disabled="true"])) :is(span, div, p, strong, em, small)[class*="bg-"]:not(:empty):not([data-stem-tool-surface] *) { background-color: #00ff00 !important; } }
        @media screen { .theme-contrast [data-stem-tool-shell] button[aria-selected="true"], .theme-contrast [data-stem-tool-shell] button[aria-pressed="true"] { border-color: #ffff00 !important; box-shadow: inset 0 0 0 4px #ffff00 !important; } }
        @media screen { .theme-contrast [data-stem-tool-shell] button[aria-selected="true"]:hover:not(:focus-visible), .theme-contrast [data-stem-tool-shell] button[aria-pressed="true"]:hover:not(:focus-visible) { box-shadow: inset 0 0 0 2px #000000, inset 0 0 0 5px #ffff00 !important; } }
        @media screen { .theme-contrast [data-stem-tool-shell] button[aria-selected="true"]:focus-visible, .theme-contrast [data-stem-tool-shell] button[aria-pressed="true"]:focus-visible { box-shadow: inset 0 0 0 4px #ffff00, 0 0 0 6px #000000, 0 0 0 10px #ffff00 !important; } }
        @media screen { .theme-contrast [data-stem-tool-shell] button[aria-current]:not([aria-current="false"]) { border-color: #ffff00 !important; box-shadow: inset 0 0 0 4px #ffff00 !important; } }
        @media screen { .theme-contrast [data-stem-tool-shell] button[aria-current]:not([aria-current="false"]):hover:not(:focus-visible) { box-shadow: inset 0 0 0 2px #000000, inset 0 0 0 5px #ffff00 !important; } }
        @media screen { .theme-contrast [data-stem-tool-shell] button[aria-current]:not([aria-current="false"]):focus-visible { box-shadow: inset 0 0 0 4px #ffff00, 0 0 0 6px #000000, 0 0 0 10px #ffff00 !important; } }
        @media screen { .theme-contrast [data-sel-tool-shell] button:is([aria-selected="true"], [aria-pressed="true"], [aria-current]:not([aria-current="false"])) { border-color: #ffff00 !important; box-shadow: inset 0 0 0 4px #ffff00 !important; } }
        @media screen { .theme-contrast [data-sel-tool-shell] button:is([aria-selected="true"], [aria-pressed="true"], [aria-current]:not([aria-current="false"])):hover:not(:focus-visible) { box-shadow: inset 0 0 0 2px #000000, inset 0 0 0 5px #ffff00 !important; } }
        @media screen { .theme-contrast [data-sel-tool-shell] button:is([aria-selected="true"], [aria-pressed="true"], [aria-current]:not([aria-current="false"])):focus-visible { box-shadow: inset 0 0 0 4px #ffff00, 0 0 0 6px #000000, 0 0 0 10px #ffff00 !important; } }
        @media screen { .theme-contrast [data-stem-tool-shell] button:hover:not(#hc-h):not(#hc-h):not(#hc-h):not(#hc-h) { background-color: #00ff00 !important; background-image: none !important; color: #000000 !important; -webkit-text-fill-color: #000000 !important; } }
        @media screen { .theme-contrast [data-stem-tool-shell] button:hover:not(#hc-h):not(#hc-h):not(#hc-h):not(#hc-h) * { color: #000000 !important; -webkit-text-fill-color: #000000 !important; } }
        @media screen { .theme-contrast [data-stem-tool-shell] button:hover:not(#hc-h):not(#hc-h):not(#hc-h):not(#hc-h) *:not(:empty):not(svg, svg *, canvas, img, video) { background-color: #00ff00 !important; background-image: none !important; } }
        @media screen { .theme-contrast [data-stem-tool-shell] button:hover:not(#hc-h):not(#hc-h):not(#hc-h):not(#hc-h):is([aria-label], [title]):not(:has(*)) { text-shadow: 0 0 1px #000000, 0 0 1px #000000, 0 0 1px #000000 !important; } }
        @media screen { .theme-contrast [data-stem-tool-shell] .leaflet-bar a:hover:not(#hc-h):not(#hc-h):not(#hc-h):not(#hc-h) { background-color: #00ff00 !important; background-image: none !important; color: #000000 !important; -webkit-text-fill-color: #000000 !important; } }
        /* The generated .allo-docsuite hover:bg-* rule (more specific) turned hovered buttons black
           while the label rules above turned their text black: black on black. Buttons keep the
           green hover; the reading tools' own button rules below still win in their areas. */
        @media screen { .theme-contrast .allo-docsuite button[class]:hover:not(:disabled) { background-color: #00ff00 !important; background-image: none !important; color: #000000 !important; } }
        @media screen { .theme-contrast .allo-docsuite button[class]:hover:not(:disabled) * { color: #000000 !important; } }
        /* WCAG 2.4.11/2.4.3: on narrow screens, dock transient toasts at the bottom so they never cover the focused workspace tabs under the header; and while a modal dialog is open, the floating AlloBot stops catching pointer clicks that belong to the dialog (for example its Close button). */
        @media (max-width: 639px) { [data-toast-region] { top: auto !important; bottom: calc(env(safe-area-inset-bottom, 0px) + 0.75rem) !important; } }
        [data-allo-notices] { display: contents; }
        [data-lesson-resource-bar] { gap: .5rem; }
        [data-lesson-resource-bar] > :first-child:not([data-lesson-map-rail]) { min-width: 0; }
        [data-lesson-resource-bar] > :last-child { flex-shrink: 0; gap: .25rem; }
        [data-lesson-resource-bar] [data-output-documents-toggle] { min-height: 44px; min-width: 44px; justify-content: center; }
        /* The host omits this slot when voice controls are hidden. Reserve it during
           the deferred load so a wrapped resource title never moves the active field. */
        [data-lesson-voice-slot] { display: block; width: 64px; height: 48px; flex: none; }
        [data-lesson-full-page] { padding-block: .5rem; }
        [data-lesson-full-page] > :is([data-lesson-map-title], :first-child:not([data-lesson-map-rail])) > :not(#alloflow-resource-heading),
        [data-lesson-full-page] > :last-child > :not([data-lesson-voice-slot]) { display: none; }
        [data-lesson-full-page]:not(:has([data-lesson-voice-slot])),
        body:not(:has([data-allobot-control-surface])) [data-lesson-full-page] { display: none; }
        [data-lesson-tools-slot] { display: flex; align-items: center; min-width: 44px; min-height: 44px; }
        [data-lesson-tools-slot] .alloflow-student-tools-launcher {
            min-height: 44px; min-width: 44px; height: auto; padding: .5rem .625rem;
            border-radius: .75rem; justify-content: center; gap: .375rem;
            background: #4338ca; box-shadow: none; color: #fff;
        }
        [data-lesson-tools-slot] .alloflow-student-tools-launcher[data-dictation-active="true"] { background: #be123c; }
        [data-lesson-tools-slot] button:focus-visible { outline: 3px solid var(--allo-rt-focus, #4338ca); outline-offset: 2px; }
        .theme-contrast [data-lesson-tools-slot] button { color: #ff0 !important; border: 2px solid #ff0; background: #000 !important; }
        .theme-contrast [data-lesson-tools-slot] button:focus-visible { outline-color: #ff0; }
        @media (max-width: 1023px) {
            [data-lesson-tools-slot] .alloflow-student-tools-launcher { padding: .375rem; width: 44px; position: relative; }
            [data-lesson-tools-slot] button > span.text-sm { display: none; }
            [data-lesson-tools-slot] button > span:not(.text-sm) {
                position: absolute; inset-inline-end: -.125rem; inset-block-start: -.125rem;
                padding: .125rem .25rem; background: #312e81; font-size: .75rem;
            }
            [data-lesson-tools-slot] button[data-dictation-active="true"] > span:not(.text-sm) {
                background: #be123c; font-size: 0; padding: .25rem;
            }
        }
        @media (max-width: 767px) {
            [data-lesson-resource-bar] { padding: .5rem; gap: .25rem; }
            [data-lesson-resource-bar] > :first-child:not([data-lesson-map-rail]) { flex: 1; gap: .25rem; }
            [data-lesson-resource-bar] #alloflow-resource-heading {
                overflow: visible; white-space: normal; overflow-wrap: anywhere; font-size: 1rem; line-height: 1.25; gap: .375rem;
            }
            [data-lesson-resource-bar] #alloflow-resource-heading > svg { flex: none; }
        }
        @media (max-width: 370px) {
            [data-lesson-resource-bar] #alloflow-resource-heading > svg { display: none; }
        }
        /* Let the controls wrap before a large type setting leaves only a few letters
           beside them. Keep the scrollable reading pane and the measured voice slot. */
        @media screen and (max-width: 639px) {
            [data-activity-notices-inline] { container: allo-app-shell / inline-size; }
            [data-activity-notices-inline]:has([data-lesson-resource-bar]:not([data-lesson-full-page])):has([data-lesson-map-rail]) {
                container-name: allo-app-shell allo-lesson;
                container-type: inline-size;
            }
        }
        /* WCAG 1.4.10 Reflow & 1.4.4 Resize Text: on short viewports (<= 32em tall, including
           320x256 reflow, landscape phones, and browser text zoom) or narrow 200%-zoom panes
           (<= 17rem wide), unlock the 100dvh flex trap so the header, secondary toolbars, and
           resource footer scroll naturally with the page instead of crushing content into a
           tiny strip. Primary skip-links, keyboard focus, and portalled dialogs stay intact. */
        @media screen and (max-height: 32em) {
            [data-activity-notices-inline] {
                height: auto !important;
                min-height: 100dvh;
                overflow-x: clip;
                overflow-y: visible !important;
            }
            [data-activity-notices-inline] > main,
            #main-content {
                flex: 1 0 auto !important;
                height: auto !important;
                min-height: 0 !important;
                overflow: visible !important;
            }
            #workspace-preview-pane {
                flex: 1 0 auto !important;
                height: auto !important;
                min-height: 0 !important;
                overflow: visible !important;
            }
            #workspace-preview-pane > #allo-resource:not(.overflow-hidden) {
                overflow-y: visible !important;
            }
            #workspace-preview-pane > #allo-resource > .overflow-hidden:has([data-lesson-map="true"]) {
                overflow: visible !important;
            }
            header.allo-premium-header,
            #main-content :is(.sticky, [data-lesson-resource-bar], [data-lesson-map-bar], [data-resource-clarity-footer], [data-student-task-bar], [data-lesson-map-rail]) {
                position: static !important;
            }
            [data-activity-notices-inline] > [data-allo-notices] {
                max-height: none;
                overflow: visible;
            }
            #main-content :is(a, button, input, select, textarea, summary, [tabindex]):focus-visible,
            #main-content:focus,
            #allo-resource:focus {
                scroll-margin-top: 1rem;
                scroll-margin-bottom: 1rem;
            }
        }
        @container allo-app-shell (max-width: 17rem) {
            [data-activity-notices-inline] > main,
            #main-content {
                flex: 1 0 auto !important;
                height: auto !important;
                min-height: 0 !important;
                overflow: visible !important;
            }
            #workspace-preview-pane {
                flex: 1 0 auto !important;
                height: auto !important;
                min-height: 0 !important;
                overflow: visible !important;
            }
            #workspace-preview-pane > #allo-resource:not(.overflow-hidden) {
                overflow-y: visible !important;
            }
            #workspace-preview-pane > #allo-resource > .overflow-hidden:has([data-lesson-map="true"]) {
                overflow: visible !important;
            }
            header.allo-premium-header,
            #main-content :is(.sticky, [data-lesson-resource-bar], [data-lesson-map-bar], [data-resource-clarity-footer], [data-student-task-bar], [data-lesson-map-rail]) {
                position: static !important;
            }
            [data-activity-notices-inline] > [data-allo-notices] {
                max-height: none;
                overflow: visible;
            }
            #main-content :is(a, button, input, select, textarea, summary, [tabindex]):focus-visible,
            #main-content:focus,
            #allo-resource:focus {
                scroll-margin-top: 1rem;
                scroll-margin-bottom: 1rem;
            }
        }
        @container allo-lesson (max-width: 17rem) {
            header.allo-premium-header[data-header-expanded="false"] { padding-inline: 6px; }
            header.allo-premium-header[data-header-expanded="false"] .allo-premium-appbar { padding-block: 4px; gap: 4px; }
            header.allo-premium-header .allo-premium-appbar .allo-premium-compact-cluster { gap: 4px; }
            header.allo-premium-header .allo-premium-appbar .allo-premium-compact-cluster button { padding: 4px; min-height: 44px; }
            header.allo-premium-header .allo-premium-appbar :is(.allo-premium-pii-row, .allo-premium-pii-row *, .allo-premium-compact-cluster button, .allo-premium-compact-cluster span) { line-height: 1.26 !important; }

            #main-content { padding: 4px 6px; }
            #workspace-preview-pane { border-radius: 12px; }
            #workspace-preview-pane #allo-resource { padding: 6px .5rem; min-height: 0; }
            #workspace-preview-pane > [data-lesson-resource-bar]:not([data-lesson-full-page]) { flex-wrap: wrap; padding: 6px 8px; gap: 4px; }
            #workspace-preview-pane > [data-lesson-resource-bar]:not([data-lesson-full-page]) > :first-child:not([data-lesson-map-rail]) { flex: 1 1 6.25rem; }
            #workspace-preview-pane > [data-lesson-resource-bar]:not([data-lesson-full-page]) > :last-child { margin-inline-start: auto; gap: 4px; }
            #workspace-preview-pane > [data-lesson-resource-bar]:not([data-lesson-full-page]) #alloflow-resource-heading { line-height: 1.24 !important; }
            #workspace-preview-pane > [data-lesson-resource-bar]:not([data-lesson-full-page]) #alloflow-resource-heading > svg { display: none; }
            #workspace-preview-pane > [data-lesson-resource-bar]:not([data-lesson-full-page]) :is([data-output-documents-toggle], [data-lesson-tools-slot] button) { padding: 4px; width: 44px; height: 44px; }

            #allo-resource [data-lesson-map-rail] { padding: 4px; gap: 4px; margin-block-end: 8px; }
            #allo-resource [data-lesson-map-rail] :is(button, button span) { line-height: 1.25 !important; }
            #allo-resource [data-lesson-map-rail] :is([data-lesson-map-back], [data-lesson-map-rail-expand]) {
                flex-basis: calc(100% - 94px); max-width: 100%; padding: 5px 4px;
            }
            #allo-resource [data-lesson-map-rail]:has([data-rail-single]) [data-lesson-map-back] { flex: 1 1 100%; }
            #allo-resource [data-lesson-map-rail] :is([data-lesson-map-rail-prev], [data-lesson-map-rail-next], [data-lesson-map-rail-collapse], [data-lesson-map-rail-more]) {
                min-width: 44px; min-height: 44px; padding: 4px 6px;
            }
            #allo-resource [data-lesson-map-rail] .lm-rail-picker-wrap { flex: 1 0 100%; }
            #allo-resource [data-lesson-map-rail] [data-lesson-map-rail-picker] { min-height: 44px; gap: 4px; padding: 4px; justify-content: center; }
            #allo-resource [data-lesson-map-rail] [data-lesson-map-rail-picker] .truncate { min-inline-size: 0; }
            #allo-resource [data-lesson-map-rail] [data-lesson-map-rail-picker] > :first-child[aria-hidden="true"] { display: none; }

            #allo-resource [data-original-lesson] [data-reading-card] { padding: 8px 4px; margin-block-start: 0; }
            #allo-resource [data-original-lesson-heading] h3 { font-size: clamp(1rem, 10.4cqi, 1.375rem); line-height: 1.2 !important; overflow-wrap: anywhere; }
            #allo-resource [data-original-lesson-actions] { display: flex; flex-wrap: wrap; gap: 6px; }
            #allo-resource [data-original-lesson-actions] > button { flex: 1 0 min(100%, 5rem); width: auto; padding: 6px; line-height: 1.26 !important; }
            #allo-resource [data-reader-lesson-preview] [data-reader-passage-actions] > button { line-height: 1.25 !important; }

            #workspace-preview-pane > [data-resource-clarity-footer] { padding: 2px 4px; }
            [data-resource-nav-row] { gap: 2px 4px; }
            [data-resource-nav-row] > div:first-child { flex: 1 1 0; min-width: 0; gap: 0 10px; }
            [data-resource-nav-row] [data-resource-sharing-check] { max-width: 100%; min-width: 0; }
            [data-resource-nav-row] [data-resource-sharing-check] summary { padding-inline: 2px; text-wrap: balance; overflow-wrap: anywhere; }
            [data-resource-nav-row] [data-resource-nav-hide] { width: 44px; min-width: 44px; }
            [data-resource-nav-row] :is(summary, button) { min-height: 44px; line-height: 1.25 !important; }
            [data-resource-nav-row] > div:first-child > span { white-space: normal; line-height: 1.25 !important; }
        }
        /* The workspace switches from tabs to side-by-side panes at 1100px. */
        @media (max-width: 1099px) {
            [data-allo-notices] {
                --notice-inset: .75rem;
                position: fixed;
                inset-inline: 1rem;
                bottom: max(calc(env(safe-area-inset-bottom, 0px) + var(--notice-inset)), var(--alloflow-host-corner-clear, 0px));
                display: flex;
                flex-direction: column;
                gap: .5rem;
                z-index: 170;
                pointer-events: none;
            }
            body:has(.alloflow-student-tools-launcher) [data-allo-notices] { --notice-inset: max(4.75rem, 74px); }
            [data-allo-notices] > [data-toast-region] { position: static; align-self: center; transform: none; width: 100%; max-height: 42vh; max-height: 42dvh; overflow-y: auto; }
            [data-allo-notices] > [data-toast-region]:empty { display: none; }
            [data-allo-notices] > [data-toast-region] > div { flex-shrink: 0; flex-wrap: wrap; row-gap: .25rem; }
            [data-allo-notices] > [data-toast-region] > div > span { min-width: min(7rem, 100%); overflow-wrap: anywhere; }
            [data-allo-notices] [data-toast-action] { max-width: 100%; white-space: normal; overflow-wrap: anywhere; }
            [data-allo-notices] > :is([data-save-chip],[data-allo-module-loading-pill]) { position: static; align-self: flex-start; max-width: 100%; overflow-wrap: anywhere; }
            [data-toast-region]:not(:empty) + [data-save-chip="confirmed"] { display: none; }
        }
        /* Readings and quizzes use the bottom row for resource navigation.
           Give notices their own space so even the save retry stays operable. */
        @media screen {
            [data-activity-notices-inline] { min-height: 0; height: 100vh; height: 100dvh; }
            [data-activity-notices-inline] > main { flex: 1 1 0; min-height: 0 !important; }
            /* Keep the header still through unsaved, saving and saved states,
               including when the live region contains a screen-reader-only notice. */
            [data-activity-notices-inline] > [data-allo-notices] {
                display: flex; flex: none; order: 1; align-items: center; justify-content: center;
                padding-block-end: env(safe-area-inset-bottom, 0px);
                position: static; z-index: auto; pointer-events: auto; flex-flow: row wrap;
                max-height: 30vh; max-height: 30dvh; overflow-y: auto; gap: .25rem;
            }
            [data-activity-notices-inline] [data-allo-notices] > [data-toast-region],
            [data-activity-notices-inline] [data-allo-notices] > [data-save-chip] {
                position: static; z-index: auto; transform: none; max-height: none;
                overflow: visible; overflow-wrap: anywhere;
            }
            [data-activity-notices-inline] [data-allo-notices] > [data-toast-region]:empty { display: none; }
            [data-activity-notices-inline] [data-allo-notices] > [data-save-chip] {
                max-width: 100%; justify-content: center; padding: .1875rem .625rem;
                border: 0; border-radius: 0; box-shadow: none; gap: .5rem;
            }
        }
        /* Student tasks use the same escape route as the quiz. Keep tools beside
           that button so neither can sit over a sentence or the keyboard. */
        [data-student-task-bar] {
            display: flex; flex: none; align-items: center; justify-content: space-between;
            gap: .375rem; padding: .375rem .5rem; border-bottom: 1px solid var(--allo-rt-border, #e2e8f0);
            container: task-actions / inline-size;
        }
        [data-student-task-bar] [data-activity-exit-focus] {
            min-inline-size: 0; flex: 0 1 auto; margin: 0; align-self: stretch; padding-inline: .625rem;
            line-height: 1.25; white-space: normal; overflow-wrap: anywhere; justify-content: center; border-radius: .75rem;
        }
        [data-student-task-bar] [data-lesson-tools-slot] { flex: none; }
        [data-student-task-bar] button > svg { flex: none; }
        [data-student-task-bar] [data-exit-compact], [data-study-back] [data-back-compact] { display: none; }
        @container task-actions (max-width: 17rem) {
            [data-student-task-bar] [data-activity-exit-focus] { padding: 6px 10px; gap: 6px; border-radius: 12px; }
            [data-student-task-bar] [data-exit-compact] { display: inline; }
            [data-student-task-bar] [data-exit-full] { display: none; }
        }
        /* Full-page questions have a single exit action. At large type
           keep the label intact without letting the padding and pill
           consume the feedback area. */
        [data-student-activity-shell] :not([data-student-task-bar]) > [data-activity-exit-focus] {
            max-inline-size: calc(100% - 16px); margin: 8px; padding: 6px 12px;
            gap: 6px; line-height: 1.25; overflow-wrap: anywhere;
            border-radius: 12px; justify-content: center;
        }
        [data-student-activity-shell] [data-activity-exit-focus] > svg { flex: none; }
        @container task-actions (min-width: 21rem) {
            [data-student-task-bar] [data-lesson-tools-slot] { max-inline-size: 46%; }
            [data-student-task-bar] [data-lesson-tools-slot] > div { min-inline-size: 0; }
            [data-student-task-bar] [data-lesson-tools-slot] .alloflow-student-tools-launcher {
                width: auto; max-inline-size: 100%; padding-inline: .625rem;
            }
            [data-student-task-bar] [data-lesson-tools-slot] button > span.text-sm { display: block; white-space: normal; overflow-wrap: anywhere; line-height: 1.25; }
        }
        body:has(#alloflow-student-tools-panel, [data-help-key="concept_sort_game"], [data-organizer-game="timeline"])
        [data-allobot-control-surface="true"][data-allobot-control-live="false"] {
            visibility: hidden; pointer-events: none;
        }
        [data-game-help-slot] { display: inline-flex; flex: none; }
        [data-game-help-slot]:empty { display: none; }
        /* Help highlights normally use relative positioning. Keep the whole
           workspace fixed and let the banner take a row inside its dialog. */
        body.help-mode-active [role="dialog"][data-help-key="concept_sort_game"] {
            position: fixed; transform: none; transition: none; z-index: 200;
        }
        body.help-mode-active [role="dialog"][data-help-key="concept_sort_game"]:hover {
            background-color: var(--allo-rt-surface, #f8fafc) !important; box-shadow: none !important;
        }
        /* These are full screens inside a spaced lesson stack. Keep the
           device safe area, without inheriting the gap between resources. */
        #allo-resource [role="dialog"]:is([data-help-key="concept_sort_game"], [data-organizer-game="timeline"]) {
            margin: 0;
        }
        /* General mobile dialog sizing must leave room for the playing area. */
        [role="dialog"]:is([data-help-key="concept_sort_game"], [data-organizer-game="timeline"]) > [data-game-header] {
            max-height: 29vh; max-height: 29dvh; overflow: auto;
        }
        [role="dialog"][data-organizer-game="timeline"] > [data-org-bank] {
            max-height: 32vh; max-height: 32dvh;
        }
        [role="dialog"] > [data-game-header]:has(> [data-help-mode-banner]) {
            max-height: 48vh; max-height: 48dvh;
        }
        [data-help-key="concept_sort_game"]:has([data-help-mode-banner]) [data-help-key="concept_sort_deck"] {
            /* Reserve the bucket area while the banner is in the header.
               This replaces the normal inline tray height during Help. */
            max-height: 34vh !important; max-height: 34dvh !important;
        }
        [data-organizer-game="timeline"] label[data-org-score] {
            max-inline-size: 100%; flex-wrap: wrap; justify-content: center; border-radius: 1rem;
        }
        [data-organizer-game="timeline"] label[data-org-score] input { min-inline-size: 4rem; flex: 1 1 4rem; }
        [data-organizer-game="timeline"] label[data-org-score] span:last-child { inline-size: auto; white-space: nowrap; }
        /* A draggable step contains a handle, movement buttons and a separate
           text button. It is not itself a single drag handle. */
        [data-organizer-game="timeline"] [data-org-card] { display: block; min-inline-size: 0; }
        [data-organizer-game="timeline"] [data-sequence-tools] { flex-wrap: wrap; }
        [data-organizer-game="timeline"] [data-sequence-tools] [data-org-badge] { min-inline-size: 1.5rem; }
        [data-organizer-game="timeline"] [data-sequence-tools] [data-sequence-handle] { flex: 1 1 auto; }
        [data-organizer-game="timeline"] [data-org-move-pill] { margin-inline-start: auto; }
        [data-organizer-game="timeline"] div:has(> [data-org-card-btn]) { flex-wrap: wrap; }
        [data-organizer-game="timeline"] [data-org-card-btn] {
            flex-basis: min(100%, 12rem); padding-inline: 6px; unicode-bidi: plaintext;
        }
        [data-organizer-game="timeline"] [data-org-card-btn] + [data-speak-btn] {
            inline-size: max(44px, 1.5rem); block-size: max(44px, 1.5rem);
        }
        @media (max-width: 639px) {
            [data-organizer-game="timeline"] div:has(> [data-org-track]) { padding-inline-start: 16px; }
            [data-organizer-game="timeline"] [data-org-canvas] [data-org-track] {
                inset-inline: 4px auto; width: 4px; transform: none;
            }
        }
        [data-game-header] > [data-help-mode-banner] {
            position: static; transform: none; order: -1; flex: 1 0 100%; max-width: 100%;
        }
        [data-game-header] > [data-help-mode-banner] > div { padding: .25rem .5rem; box-shadow: none; }
        [data-game-header] > [data-help-mode-banner] > div > div { flex-wrap: wrap; }
        [data-game-header] [data-game-help-slot] > button {
            position: static; transform: none; animation: none; margin: 0; box-shadow: none;
            min-inline-size: 44px; min-block-size: 44px;
        }
        [data-game-header] [data-game-help-slot] > button:focus-visible { outline: 3px solid currentColor; outline-offset: 2px; }
        [data-game-header] > :has(> [data-game-help-slot]) { flex-wrap: wrap; min-width: 0; max-width: 100%; }
        @media screen and (max-width: 38rem) {
            [data-game-header]:has([data-game-help-slot]) { padding: 8px 10px; }
            [data-game-header] > :has(> [data-game-help-slot]) { gap: .375rem; justify-content: flex-end; width: 100%; }
            [data-game-header] > :has(> [data-game-help-slot]) :is([data-cs-score-pill], [data-org-score]) {
                padding-inline: .5rem; max-width: 100%; overflow-wrap: anywhere;
            }
            [data-help-key="concept_sort_game"] [data-game-header] > :has(> [data-game-help-slot]) { gap: .25rem; }
            [data-help-key="concept_sort_game"] [data-game-header] [data-cs-score-pill] { gap: .25rem; padding-inline: .375rem; }
        }
        /* At enlarged text sizes, keep Help and Close in a separate column
           while the game title, score and preferences scroll beside them. */
        @container student-window (max-width: 19rem) {
            [role="dialog"] > [data-game-header]:has([data-game-help-slot]) {
                display: grid; grid-template-columns: minmax(0, 1fr) 48px; min-block-size: 116px;
                grid-template-rows: repeat(6, max-content); gap: 6px;
                align-items: start; overflow-anchor: none;
            }
            [role="dialog"] > [data-game-header] > div:has(> [data-game-help-slot]) { display: contents; }
            [role="dialog"] > [data-game-header]:has([data-game-help-slot]) > *, [data-game-header] > div:has(> [data-game-help-slot]) > * { grid-column: 1; }
            [role="dialog"] [data-game-header] :is([data-game-help-slot], [data-game-help-slot] + button) {
                grid-column: 2; grid-row: 1 / -1; position: sticky; top: 0; justify-self: center;
                min-height: 44px; min-width: 44px; height: 44px; width: 44px;
            }
            [role="dialog"] [data-game-header] [data-game-help-slot] {
                transform: translateY(52px);
            }
            [role="dialog"] [data-game-header] [data-game-help-slot] > button {
                height: 44px; width: 44px;
            }
            [role="dialog"] [data-game-header] > [data-help-mode-banner] { inline-size: 100%; }
            [data-game-header] [data-help-mode-banner] > div > span > [aria-hidden="true"] { display: none; }
            [data-game-header] [data-help-mode-banner] > div > div { justify-content: center; }
            [data-game-header] :is([data-org-score],[data-cs-score-pill]) { justify-content: center; }
            [data-organizer-game="timeline"] [data-sequence-guide] > div {
                border-radius: 14px; max-inline-size: 100%; padding-inline: 10px;
                overflow-wrap: anywhere; text-align: center;
            }
            [data-sequence-guide] [data-org-accent-pill] > div { flex-wrap: wrap; justify-content: center; }
        }
        @media screen and (max-height: 32rem) {
            [data-student-activity-shell]:has([data-allobot-default-rest]) [data-student-task-bar] {
                padding-inline-end: max(116px, var(--student-voice-space, 88px)); min-height: 78px;
            }
        }
        /* Compact only the launch card. Keep category names, speech and the
           reasoning option available before a learner starts sorting. */
        @media screen and (max-width: 52rem), screen and (max-height: 48rem) {
            [data-student-lesson-activity="concept-sort"] [data-help-key="concept_sort_panel"]:has([data-concept-sort-launch]) { height: auto; }
            [data-student-lesson-activity] [data-help-key="concept_sort_panel"] > [data-concept-sort-launch] {
                padding: .7rem .8rem; margin-block: 0 !important; gap: .625rem;
                justify-content: flex-start; border-style: solid; overflow-wrap: anywhere;
            }
            [data-student-lesson-activity] [data-concept-sort-launch] > * { margin-block: 0 !important; max-inline-size: 100%; }
            [data-student-lesson-activity] [data-concept-sort-launch] > div:first-child:has(> svg) { display: none; }
            [data-student-lesson-activity] [data-concept-sort-launch] > h3 { font-size: 1.2rem; }
            [data-student-lesson-activity] [data-concept-sort-launch] > p { line-height: 1.45; }
            [data-student-lesson-activity] [data-concept-sort-snapshot] { gap: .375rem; }
            [data-student-lesson-activity] [data-concept-sort-snapshot] > div > span { padding-inline: .45rem; }
            [data-student-lesson-activity] [data-concept-sort-launch] > div:has(> [data-help-key="concept_sort_start_button"]) {
                width: 100%; gap: .375rem; align-items: stretch;
            }
            [data-student-lesson-activity] [data-concept-sort-launch] > div > button {
                min-height: 46px; max-width: 100%; padding: .375rem .625rem;
                box-shadow: none; font-size: 1rem; white-space: normal;
            }
            [data-student-lesson-activity] [data-concept-sort-launch] [data-help-key="concept_sort_start_button"] {
                flex: 1 1 auto; justify-content: center;
            }
            [data-student-lesson-activity] [data-help-key="concept_sort_start_button"] > svg { width: 1.25rem; height: 1.25rem; }
        }
        /* The normal corner buttons extend outside the avatar. Keep them
           inside the reserved space even when hidden or keyboard-focused. */
        [data-student-activity-shell] [data-allobot-default-rest] .allobot-satellite-control {
            margin: 18px 13px 14px;
        }
        /* Instruments around the avatar can extend 24px in either direction.
           Keep that artwork clear of both the page edge and the collapse key. */
        [data-student-activity-shell] {
            --student-voice-edge: 26px; --student-voice-space: 118px;
        }
        [data-student-activity-shell] [data-allobot-default-rest] svg[data-allobot-detail] {
            pointer-events:none;
        }
        [data-student-activity-shell] [data-allobot-default-rest][data-allobot-control-visibility="reveal"] .allobot-satellite-control {
            margin-inline: 0; min-width: 32px !important; min-height: 32px !important;
        }
        [data-student-activity-shell] [data-resource-clarity-footer] { align-content: center; }
        /* Keep both arrows in the interface direction. Only the resource name
           should truncate, at the end of its own reading direction. */
        [data-resource-clarity-footer]:has([data-resource-nav-row] > button) { container: resource-nav / inline-size; }
        [data-resource-nav-row] button.truncate { display: flex; align-items: center; gap: 4px; min-width: 44px; }
        [data-resource-nav-row] button.text-end { justify-content: flex-end; }
        [data-resource-nav-title] { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        [data-resource-nav-arrow] { flex: none; font-size: 22px; line-height: 1; }
        @media screen and (max-width: 639px) {
            /* The second column also contains the 44px collapse button. */
            [data-resource-nav-row]:has(> button) {
                grid-template-columns: minmax(0, 1fr) minmax(0, calc(50% + 22px)); gap: 2px 4px;
            }
            [data-resource-nav-row] button.truncate { padding-inline: 4px; }
            [data-resource-nav-row] [data-resource-nav-hide] { width: 44px; min-width: 44px; }
            [data-resource-nav-row] > div > span { white-space: normal; text-align: center; }
        }
        /* At large text sizes a single letter of the activity name can fill
           the button. Keep the arrows visible and the full accessible names. */
        @container resource-nav (max-width: 12rem) {
            [data-resource-nav-title] { display: none; }
            [data-study-back] [data-back-full] { display: none; }
            [data-study-back] [data-back-compact] { display: inline; }
            [data-resource-nav-row] [data-study-back] { padding-inline: 8px; }
            [data-resource-nav-row] button.truncate { justify-content: center; width: 100%; }
            [data-resource-nav-row] button { min-height: 44px; padding-block: 4px; }
        }
        /* Learner lesson controls share the existing footer and voice slot.
           Allow the middle labels to wrap when translated or enlarged. */
        [data-lesson-navigator] {
            --lesson-link: var(--allo-rt-link, #3730a3);
            --lesson-paper: var(--allo-rt-surface, #fff);
            --lesson-ink: var(--allo-rt-fg, #172554);
            --lesson-line: var(--allo-rt-border, #cbd5e1);
            font-size: .9375rem; line-height: 1.35;
        }
        :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-lesson-navigator] {
            --lesson-link:#c7d2fe; --lesson-paper:#0f172a; --lesson-ink:#f8fafc; --lesson-line:#64748b;
        }
        :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-lesson-navigator] {
            --lesson-link:#ff0; --lesson-paper:#000; --lesson-ink:#fff; --lesson-line:#fff;
        }
        [data-lesson-navigator] :where(button,input) {
            min-inline-size: 44px; min-block-size: 44px; border-radius: .75rem; padding: 6px 8px;
            overflow-wrap: anywhere; white-space: normal; color: var(--lesson-link);
        }
        [data-lesson-navigator] button {
            display:flex; gap:6px; align-items:center; justify-content:center;
            text-align:start; font-weight:700; line-height:1.3;
        }
        [data-lesson-navigator] svg { flex:none; }
        [data-lesson-navigator] svg:is([data-lesson-icon="back"],[data-lesson-icon="next"],[data-lesson-icon="return"]):dir(rtl) { transform:scaleX(-1); }
        [data-lesson-navigator] :is(button,input):focus-visible { outline:3px solid var(--lesson-link); outline-offset:1px; }
        [data-lesson-navigator] button:is(:hover,:focus-visible) { text-decoration:underline; text-underline-offset:.2em; }
        [data-lesson-navigator] [data-lesson-actions] {
            display:flex; align-items:stretch; justify-content:center; gap:6px; padding-block:2px;
            font-size:.875rem; max-inline-size:60rem; margin-inline:auto;
        }
        [data-lesson-actions] [data-lesson-menu] { flex:1 1 auto; max-inline-size:16rem; }
        [data-lesson-actions] small { display:block; font-size:.75rem; font-weight:550; }
        [data-lesson-actions] :is([data-lesson-continue],[data-lesson-back]) { flex:0 1 auto; }
        [data-lesson-navigator] button[data-lesson-continue] { justify-content:center; text-align:center; }
        [data-lesson-actions] [data-lesson-back] .lesson-bar-label {
            overflow:hidden; text-overflow:ellipsis; white-space:nowrap; max-inline-size:14rem;
        }
        [data-lesson-navigator] :is([data-lesson-continue],[data-lesson-picker] [data-lesson-next]) {
            background:var(--lesson-link); color:var(--lesson-paper); border:1px solid var(--lesson-link);
            padding-inline: .875rem;
        }
        [data-lesson-actions] [data-resource-nav-hide] { flex:0 0 44px; }
        [data-lesson-actions] .lesson-bar-short { display:none; }
        /* Lesson images are part of the reading flow. Keep UI text separate
           from the passages used for narration and word highlighting. */
        [data-reading-picture] {
            --rp-ink:var(--allo-rt-fg, #172f45);
            --rp-paper:var(--allo-rt-surface, #fff);
            --rp-link:var(--allo-rt-link, #11635f);
            --rp-edge:var(--allo-rt-border, #c4dcd9);
            min-width:0; max-width:100%; margin-block:-.15em 1.25em;
            border:1px solid var(--rp-edge); border-radius:1rem;
            color:var(--rp-ink); background:var(--rp-paper);
            font-size:max(.91em, 1rem); line-height:1.5; text-align:start;
            overflow-wrap:anywhere; word-break:normal; white-space:normal;
        }
        [data-reading-picture][data-rp-speaking] { outline:3px solid var(--rp-link); outline-offset:1px; }
        [data-reading-picture] button {
            min-inline-size:44px; min-block-size:44px; max-inline-size:100%;
            padding:.45em .75em; border:1px solid var(--rp-edge); border-radius:.75em;
            background:var(--rp-paper); color:var(--rp-link); font:inherit; font-weight:650;
            white-space:normal; overflow-wrap:anywhere; text-align:start;
        }
        [data-reading-picture] button:hover { text-decoration:underline; text-underline-offset:.2em; }
        [data-reading-picture] button:focus-visible { outline:3px solid var(--allo-rt-focus, #4338ca); outline-offset:2px; }
        [data-reading-picture] button[aria-pressed=true], [data-reading-picture] button[aria-expanded=true]:not([data-rp-toggle]) {
            border-color:currentColor; box-shadow:inset 0 0 0 1px currentColor; text-decoration:underline;
        }
        [data-reading-picture] [data-rp-toggle] {
            display:flex; width:100%; align-items:center; gap:.65em; padding:.46em .75em;
            border:0; border-radius:1rem; line-height:1.3;
            background:color-mix(in srgb, var(--rp-link) 6%, var(--rp-paper));
        }
        [data-reading-picture] [data-rp-toggle][aria-expanded=true] { border-end-start-radius:0; border-end-end-radius:0; }
        [data-rp-caption] { flex:1; min-inline-size:0; display:flex; flex-wrap:wrap; align-items:baseline; gap:.08em .6em; }
        [data-rp-caption] > span { font-size:.86em; }
        [data-rp-caption] bdi { color:var(--rp-ink); min-width:0; font-weight:750; text-wrap:pretty; }
        [data-rp-toggle] svg { flex:none; }
        [data-rp-body] { padding:clamp(.55em, 2vw, 1em); display:grid; gap:.7em; min-width:0; grid-template-columns:minmax(0,1fr); }
        [data-rp-layout], [data-rp-options] { display:flex; align-items:center; gap:.55em; flex-wrap:wrap; }
        [data-rp-layout] { align-items:flex-start; gap:1em; }
        [data-rp-text] { min-width:0; flex:1 1 15em; }
        [data-reading-picture] p { color:var(--rp-ink); margin:0 0 .6em; font:inherit; }
        [data-rp-scene] { position:relative; display:block; border-radius:.65em; margin-inline:auto; }
        [data-rp-scene="small"] { flex:none; inline-size:clamp(38px, 2.85em, 58px); }
        [data-rp-scene="large"] { flex:1 1 13em; max-width:min(100%, 22em); min-width:0; }
        [data-rp-scene] img { display:block; width:100%; height:auto; border-radius:inherit; }
        [data-rp-scene] [data-rp-point] {
            position:absolute; transform:translate(-50%,-50%); pointer-events:none;
            width:clamp(17px, 12%, 46px); aspect-ratio:1; border-radius:50%;
            border:3px solid #064e48; box-shadow:0 0 0 2px white, inset 0 0 0 2px white;
        }
        [data-rp-scene="small"] [data-rp-point] { width:12px; border-width:2px; box-shadow:0 0 0 1.5px white; }
        [data-rp-speaking] [data-rp-point] { border-color:#5a3900; background:rgba(255,206,0,.42); box-shadow:0 0 0 3px #ffe368, 0 0 0 5px #422006; }
        [data-rp-word] { border-block-start:1px solid var(--rp-edge); padding-block-start:.6em; }
        [data-rp-word] img { flex:none; width:4em; max-width:45%; border-radius:.5em; }
        [data-rp-word] [data-rp-options] { margin-block:.6em; }
        [data-rp-word] blockquote { margin:.5em 0; padding-inline-start:.8em; border-inline-start:3px solid var(--rp-link); }
        [data-reading-picture] [data-rp-guide] { justify-self:start; border:0; font-size:.92em; text-decoration:underline; }
        [data-rp-guide]::before { content:'+'; margin-inline-end:.45em; }
        [data-rp-guide][aria-pressed=true]::before { content:'✓'; }
        @media (forced-colors:active) {
            [data-rp-point] { forced-color-adjust:none; }
            [data-reading-picture] button:is([aria-expanded=true], [aria-pressed=true]) { outline:2px dashed Highlight; outline-offset:-4px; }
        }
        @media print { [data-reading-picture] { display:none !important; } }
        /* The learner's evidence stays in normal flow in each activity. */
        :is([data-evidence],[data-evidence-toggle]) {
            --ev-fg:var(--allo-rt-fg,#17374a); --ev-bg:var(--allo-rt-surface,#fff);
            --ev-link:var(--allo-rt-link,#0f635e); --ev-edge:var(--allo-rt-border,#b4cecd);
            min-inline-size:0; max-inline-size:100%; color:var(--ev-fg); text-align:start;
            font-size:1rem; line-height:1.5; font-weight:400; overflow-wrap:anywhere; white-space:normal;
        }
        [data-evidence] { margin-block:.55rem; }
        :is([data-evidence-reader],[data-evidence] [data-evidence-shelf] li,[data-evidence-picture][open]) {
            padding:.75em; border:1px solid var(--ev-edge); border-radius:.8em; background:var(--ev-bg);
        }
        [data-evidence-reader] { margin-block-end:1rem; }
        [data-evidence] :is(p,h3,ol) { padding:0; margin:0; font:inherit; }
        [data-evidence] h3 { font-weight:750; font-size:1.05em; }
        [data-evidence] [data-evidence-shelf] { display:grid; grid-template-columns:minmax(0,1fr); gap:.65em; margin-block:.4em; }
        [data-evidence] [data-evidence-shelf] ol { list-style:none; display:grid; gap:.75em; grid-template-columns:minmax(0,1fr); }
        [data-evidence] [data-evidence-shelf] li { border-inline-start:4px solid var(--ev-link); }
        [data-evidence] [data-evidence-shelf] li p + p { margin-block-start:.35em; white-space:pre-wrap; }
        [data-evidence-actions] { display:flex; flex-wrap:wrap; gap:.45em; align-items:center; margin-block-start:.55em; }
        [data-evidence-toggle], [data-evidence] :is(button,summary) {
            cursor:pointer; min-block-size:44px; min-inline-size:min(44px,100%); max-inline-size:100%;
            border-radius:.7em; padding:.5em .75em; color:var(--ev-link); background:var(--ev-bg);
            border:1px solid var(--ev-edge); line-height:1.4; font-size:.9375rem; font-weight:650;
            white-space:normal; overflow-wrap:anywhere; text-align:start;
        }
        [data-reader-passage-actions] [data-evidence-toggle] {
            display:inline-flex; justify-content:center; align-items:center; text-align:center;
            border-radius:.5rem; font-size:inherit; font-weight:600; line-height:1.4;
        }
        @media (max-width:540px) {
            [data-adapted-reader="student"] [data-reader-passage-actions]:has(> [data-evidence-toggle]) > button {
                flex:1 1 max(45%,6rem); padding:.25rem .375rem; text-wrap:balance;
            }
            [data-adapted-reader="student"]:has([data-evidence-toggle]) [data-reader-toolbar-layout] [data-reading-mode-status="read"]:not(.sr-only) {
                min-height:0; height:auto; margin-block:0;
            }
        }
        [data-evidence] summary { width:fit-content; list-style-position:inside; }
        [data-evidence][open] > summary { margin-block-end:.75em; }
        [data-evidence-toggle]:hover, [data-evidence] :is(button,summary):hover { text-decoration:underline; text-underline-offset:.21em; }
        [data-evidence-toggle]:focus-visible, [data-evidence] :is(button,summary,textarea):focus-visible {
            outline:3px solid var(--allo-rt-focus,#4338ca); outline-offset:2px;
        }
        [data-evidence-picture][open] > summary .ev-stored { display:none; }
        [data-evidence] textarea {
            display:block; margin-block:.4em; width:100%; min-height:5em; text-align:start;
            color:var(--ev-fg); background:var(--ev-bg); border:1px solid var(--ev-link);
            font:inherit; border-radius:.6em; padding:.55em; resize:vertical; scroll-margin-block:1em;
        }
        [data-evidence] [data-evidence-save] { display:block; width:100%; margin-block:.4em; }
        [data-evidence] [data-evidence-save] bdi { display:block; text-align:start; color:var(--ev-fg); font-weight:400; margin-block-start:.3em; }
        [data-evidence] [data-evidence-save][aria-pressed=true] { box-shadow:inset 0 0 0 2px currentColor; }
        [data-evidence] [data-evidence-save][aria-pressed=true] span::before { content:'✓'; margin-inline-end:.4em; }
        [data-evidence-save]:hover bdi { text-decoration:none; }
        [data-evidence] [data-evidence-save]:hover { text-decoration:none; }
        [data-evidence] [data-evidence-save]:hover > span { text-decoration:underline; }
        [data-evidence-toggle][aria-expanded=true], [data-evidence] :is([aria-expanded=true],[data-evidence-store],[data-evidence-insert],[data-evidence-writing]) {
            color:var(--ev-bg); background:var(--ev-link); border-color:var(--ev-link);
        }
        [data-evidence] button[aria-disabled=true] { color:var(--ev-fg); background:var(--ev-bg); border-style:dashed; cursor:default; }
        [data-evidence-actions] [data-evidence-remove] { border-color:transparent; text-decoration:underline; }
        [data-evidence-sentences] { margin-block:-.4em 1.25em; }
        @media (max-width:480px) {
            [data-evidence] [data-evidence-shelf] li, :is([data-evidence-reader],[data-evidence-picture][open]) { padding:.55em; }
        }
        @media print { [data-evidence], [data-evidence-toggle] { display:none !important; } }
        [data-directions-body] a[href] {
            font-weight:650; color:var(--allo-rt-link, #3730a3); overflow-wrap:anywhere;
            text-decoration:underline; text-decoration-thickness:.09em; text-underline-offset:.15em;
        }
        :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-directions-body] a[href] { color:#c7d2fe; }
        :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-directions-body] a[href] { color:#ff0; }
        [data-directions-body] a[href]:focus-visible { outline:2px solid currentColor; outline-offset:2px; }
        @media (forced-colors:active) {
          [data-directions-body] a[href] { color:LinkText; }
          [data-directions-body] li[data-lesson-resumed]:focus { outline-color:Highlight; }
        }
        [data-directions-body] li[data-lesson-resumed] { scroll-margin-block-start:.6rem; }
        [data-directions-body] li[data-lesson-resumed]:focus,
        :is([data-reading-sentence], [data-exact-sentence])[data-lesson-resumed]:focus {
            background-color:color-mix(in srgb, var(--allo-rt-focus, #4338ca) 12%, transparent);
            outline:2px solid var(--allo-rt-focus, #4338ca); outline-offset:1px;
            border-radius:.2em; box-decoration-break:clone; -webkit-box-decoration-break:clone;
        }
        @container resource-nav (max-width: 34rem) {
            [data-lesson-actions] .lesson-bar-label { display:none; }
            [data-lesson-actions] .lesson-bar-short { display:block; }
            [data-lesson-navigator] [data-lesson-actions] { gap:2px; }
            [data-lesson-navigator] [data-lesson-actions] button,
            [data-lesson-navigator] [data-lesson-actions] button[data-lesson-continue] { padding-inline:6px; gap:4px; }
        }
        @container resource-nav (max-width: 21rem) {
            [data-lesson-actions] [data-lesson-continue] { flex:1 1 auto; }
            [data-lesson-actions] [data-lesson-continue] svg, [data-lesson-menu] > svg { display:none; }
        }
        @container resource-nav (11.75rem < width <= 16rem) {
            /* Leave enough room for the lesson menu beside the destination
               when the voice controls share the bottom row. */
            [data-lesson-actions]:has([data-lesson-quiz-exit]) [data-lesson-menu] {
                flex: 0 0 auto; max-inline-size: 27%; font-size: .75rem;
            }
        }
        @container resource-nav (max-width: 16rem) {
            [data-lesson-actions] [data-lesson-menu] small { display:none; }
            [data-lesson-navigator] [data-lesson-actions] button,
            [data-lesson-navigator] [data-lesson-actions] button[data-lesson-continue] { padding-inline:2px; }
            [data-lesson-actions] [data-lesson-continue=""] .lesson-bar-short { display:none; }
            [data-lesson-actions] [data-lesson-continue=""] svg { display:block; }
        }
        @container resource-nav (max-width: 11.75rem) {
            [data-lesson-navigator] [data-lesson-actions] {
                display:grid; grid-template-columns:44px minmax(0,1fr) 44px; gap:4px;
            }
            [data-lesson-actions] [data-lesson-menu] { grid-column:2/-1; }
            [data-lesson-actions] [data-lesson-menu]:first-child { grid-column:1/-1; }
            [data-lesson-actions] [data-lesson-continue] { grid-column:1/3; }
            [data-lesson-actions] [data-resource-nav-hide] { grid-column:-2/-1; }
            [data-lesson-actions] [data-lesson-continue] .lesson-bar-short { display:block; }
            [data-lesson-actions] [data-lesson-continue] svg { display:none; }
        }
        /* Preserve the shell's 16px touch floor without capping large type
           for the learner's draft, reasoning and teacher's family topic. */
        @media (pointer:coarse) {
            [data-scaffolds-learner] [data-writing-key],
            [data-quiz-view] :is([data-assessment-thinking],[data-assessment-transfer]) textarea,
            [data-td-learning-review] input[data-td-family-topic] { font-size:max(16px,1rem) !important; }
        }
        [data-lesson-picker] {
            position:fixed; inset:0; margin:auto; inline-size:min(36rem,calc(100% - 20px));
            max-inline-size:none; max-block-size:calc(100vh - 24px); max-block-size:calc(100dvh - 24px);
            padding:0; border-radius:1.125rem; background:var(--lesson-paper); color:var(--lesson-ink);
            border:1px solid var(--lesson-line); box-shadow:0 16px 72px #0f172a33; text-align:start;
            font-size:1rem; line-height:1.45; overflow:auto; overscroll-behavior:contain; overflow-wrap:anywhere;
            scroll-padding-block: .5rem;
        }
        [data-lesson-picker]::backdrop { background:rgba(15,23,42,.54); }
        [data-lesson-picker] header {
            display:flex; align-items:center; justify-content:space-between; gap:.5rem;
            padding:8px 12px; border-bottom:1px solid var(--lesson-line);
        }
        @media screen and (min-height:32rem) {
            [data-lesson-picker] header { position:sticky; inset-block-start:0; z-index:1; background:var(--lesson-paper); }
            [data-lesson-picker] { scroll-padding-block-start: max(72px,4.5rem); }
        }
        [data-lesson-picker] h2 { margin:0; color:inherit; font-size:1.15rem; font-weight:750; }
        [data-lesson-picker] .lesson-picker-body { display:grid; grid-template-columns:minmax(0,1fr); gap:12px; padding:min(1rem,14px); }
        [data-lesson-picker] .lesson-current { font-weight:650; }
        [data-lesson-picker] .lesson-picker-body :is(button,input) {
            inline-size:100%; border:1px solid var(--lesson-line); padding:10px 12px;
            display:flex; justify-content:flex-start; align-items:center; gap:10px;
        }
        [data-lesson-picker] .lesson-picker-body input {
            background:var(--lesson-paper); color:var(--lesson-ink); font-size:1rem; margin-block:8px;
        }
        [data-lesson-picker] .lesson-picker-body button > span { min-inline-size:0; flex:1; }
        [data-lesson-picker] :is(small,bdi,strong) { display:block; color:inherit; }
        [data-lesson-picker] [data-lesson-next] bdi { font-size:.9375rem; font-weight:500; margin-block-start:.2rem; }
        [data-lesson-picker] small { font-size:.875rem; font-weight:500; }
        [data-lesson-picker] [aria-expanded=true] [data-lesson-icon="down"] { transform:rotate(180deg); }
        [data-lesson-picker] :is([data-lesson-goal],[data-lesson-resource]) {
            border:none; border-bottom:1px solid var(--lesson-line); border-radius:0;
        }
        [data-lesson-picker] [aria-current=step] { border-inline-start:4px solid var(--lesson-link); color:var(--lesson-ink); }
        /* The footer can scroll away or wrap while the keyboard is open.
           Let recovery actions take up space alongside save status. */
        [data-allo-notices] > [data-allo-module-loading-pill] {
            pointer-events: auto; max-inline-size: 100%; min-inline-size: 0;
        }
        /* The loading dialog owns Retry and announces its status. Restore the
           global retry option once the dialog closes, including other failures. */
        body:has([role="dialog"][aria-modal="true"][aria-labelledby^="allo-module-loading-"])
        [data-allo-notices] > [data-allo-module-loading-pill] { display: none; }
        [data-activity-notices-inline] [data-allo-notices] > [data-allo-module-loading-pill] {
            position: static; padding: 2px; align-self: center; box-shadow: none;
            border-radius: .875rem; font-size: .875rem; line-height: 1.25;
        }
        [data-allo-notices] [data-allo-module-loading-pill] button {
            min-block-size: 44px; min-inline-size: 0; padding-inline: .875rem; border-radius: inherit;
            white-space: normal; overflow-wrap: anywhere; background: #9f1239; color: white;
        }
        [data-allo-notices] [data-allo-module-loading-pill] button:focus-visible {
            outline: 3px solid currentColor; outline-offset: -4px;
        }
        [data-student-lesson-activity]:has([data-writing-key]:focus) [data-save-chip="confirmed"] {
            position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden;
            clip-path: inset(50%); padding: 0;
        }
        [data-student-lesson-activity]:has([data-writing-key]:focus) [data-allobot-default-rest][data-allobot-control-live="false"]:not(:focus-within):not(:hover):not([data-allobot-touch-controls="open"]) svg[data-allobot-detail] {
            visibility: hidden;
        }
        [data-student-lesson-activity]:has([data-writing-key]:focus) [data-student-task-bar] [data-exit-full] { display: none; }
        [data-student-lesson-activity]:has([data-writing-key]:focus) [data-student-task-bar] [data-exit-compact] {
            display: inline;
        }
        @media (forced-colors: active) {
            [data-allo-module-loading-pill] button { border: 1px solid ButtonText; }
        }
        @media (forced-colors: active) {
            [data-lesson-navigator] button { border:1px solid ButtonText; }
            [data-lesson-navigator] :is(button,input):focus-visible { outline-color:Highlight; }
        }
        /* With little height, let Exit, the reading controls and resource
           navigation scroll together. Keep notices and AlloBot in the flow. */
        /* Container queries also respond to AlloFlow's text size setting.
           Fixed media breakpoints alone cannot detect enlarged root text. */
        @media screen and (max-width: 860px) {
            #root:has(> [data-student-activity-shell]) { container: student-window / inline-size; }
            @container student-window (max-width: 14rem) {
                [data-student-activity-shell] { position: relative; overflow: auto; scroll-padding-block: 8px; }
                [data-student-activity-shell] > [data-allo-notices]:has([data-allo-module-loading-pill]) { order: -1; }
                [data-student-activity-shell] > #main-content,
                [data-student-activity-shell] #workspace-preview-pane,
                [data-student-activity-shell] #allo-resource { flex: 1 0 auto; height: auto; overflow: visible; }
                [data-student-activity-shell] #screenshot-target { height: auto; }
                [data-student-activity-shell] [data-reader-toolbar-layout] { position: static; }
                [data-student-activity-shell] [data-quiz-question-stem] { padding-inline: 4px; }
                [data-student-activity-shell] [data-assessment-learner-flow] [id^="assessment-question-"] > div > div:has(> div > [data-quiz-question-stem]) {
                    flex-direction: column; gap: 4px; inline-size: 100%;
                }
            }
        }
        @media screen and (max-height: 32rem) {
            [data-student-activity-shell] {
                position: relative; overflow: auto; scroll-padding-block: .5rem;
            }
            [data-student-activity-shell] > [data-allo-notices]:has([data-allo-module-loading-pill]) {
                order: -1; padding-block: 4px;
            }
            [data-student-activity-shell]:has([data-allobot-default-rest]) > [data-allo-notices]:has([data-allo-module-loading-pill]) {
                padding-inline-end: var(--student-voice-space, 118px);
            }
            [data-student-activity-shell] > #main-content,
            [data-student-activity-shell] #workspace-preview-pane,
            [data-student-activity-shell] #allo-resource {
                flex: 1 0 auto; height: auto; overflow: visible;
            }
            [data-student-activity-shell] #screenshot-target { height: auto; }
            [data-student-activity-shell] [data-reader-toolbar-layout] { position: static; }
            [data-student-activity-shell]:has([data-allobot-default-rest]) :not([data-student-task-bar]) > [data-activity-exit-focus] {
                align-self: flex-start; margin-block: .875rem; max-inline-size: calc(100% - max(6rem, var(--student-voice-space, 88px)));
            }
            [data-student-activity-shell]:has([data-allobot-default-rest]) #workspace-preview-pane:not(:has([data-activity-exit-focus])) {
                padding-top: 4.5rem;
            }
            [data-student-activity-shell] > aside [data-allobot-default-rest] {
                position: absolute !important; inset: .25rem auto auto !important;
                inset-inline-end: var(--student-voice-edge, 14px) !important;
                transition-property: transform, opacity !important;
            }
        }
        @media screen and (min-height: 32.01rem) {
            /* In portrait, keep the open controls next to AlloBot in the footer.
               On short screens the row stays by the top of the activity. */
            [data-student-activity-shell] [data-lesson-voice-row="activity"] { order: 1; }
            [data-student-activity-shell] [data-resource-clarity-footer] { order: 2; }
            [data-student-activity-shell]:has([data-allobot-default-rest]) [data-resource-clarity-footer] {
                min-height: 72px; padding-inline-end: var(--student-voice-space, 84px);
            }
            [data-student-activity-shell]:has([data-allobot-default-rest]):not(:has([data-resource-clarity-footer])) > [data-allo-notices] {
                min-height: 72px; padding-inline-end: var(--student-voice-space, 84px);
            }
            [data-student-activity-shell]:not(:has([data-resource-clarity-footer])) > aside [data-allobot-default-rest] {
                position: absolute !important; inset: .25rem auto auto !important;
                inset-inline-end: var(--student-voice-edge, 10px) !important;
                transition-property: transform, opacity !important;
            }
            [data-student-activity-shell] > aside:has([data-allobot-default-rest]) { position: relative; }
            [data-student-activity-shell]:has([data-resource-clarity-footer]) > aside [data-allobot-default-rest] {
                position: absolute !important; inset: auto auto .25rem !important;
                inset-inline-end: var(--student-voice-edge, 10px) !important;
                transition-property: transform, opacity !important;
            }
        }
        @media screen and (max-height: 44rem), screen and (max-width: 25rem) {
            [data-student-activity-shell] #allo-resource { padding: min(.5rem, 8px); }
            [data-student-activity-shell] #allo-resource [data-reader-student-focus] > [data-reading-card] {
                margin-block-start: 8px; padding: min(.75rem, 12px);
            }
            /* Let a short choice and its return button share a line. Long
               labels and enlarged type still wrap onto their own lines. */
            [data-student-activity-shell] [data-directions-return] > span { flex: 1 1 6rem; }
            [data-student-activity-shell] [data-reader-quick-tools] [data-reading-versions] { margin-block: 4px; }
            [data-student-activity-shell] [data-reader-quick-tools] [data-rp-original] { margin-block: 4px 8px; }
            [data-student-activity-shell] [data-reader-quick-tools] [data-rp-original] [data-rp-toggle] {
                padding: .4em .5em; gap: .5em; line-height: 1.3 !important;
            }
            [data-student-activity-shell] [data-reader-quick-tools] [data-rp-original] + [data-original-source] > :is(h1,h2):first-child {
                /* Keep the reader's text scale and chosen line spacing. */
                font-size: 1.2em !important; text-wrap: balance;
            }
            [data-student-activity-shell] [data-original-reading-controls] > div:first-child {
                gap: .25rem; align-items: stretch;
            }
            [data-student-activity-shell] [data-original-reading-controls] > :first-child > button {
                flex: 1 1 5rem; min-inline-size: 44px; min-block-size: 44px;
                padding: .25rem; gap: .25rem; overflow-wrap: anywhere;
                line-height: 1.35; text-wrap: balance;
            }
            [data-student-activity-shell] [data-original-reading-controls] :is([data-reader-listen], [data-reader-listen-along]) > svg {
                display: none;
            }
        }
        /* Let longer translated counts use more space before breaking a word. */
        [aria-labelledby="assessment-review-title"] { overflow-wrap: anywhere; }
        [data-assessment-review-counts] > div { min-width: 0; }
        @media screen and (max-width: 30rem) {
            [aria-labelledby="assessment-review-title"] { padding: .75rem; }
            [data-assessment-review-counts] { display: flex; gap: .375rem; }
            [data-assessment-review-counts] > div { flex: 1 1 auto; padding: .5rem .25rem; }
            [data-assessment-review-counts] > div > :last-child { text-transform: none; }
        }
        /* Review must scroll as a single dialog when the action row wraps. */
        @media screen and (max-height: 36rem), screen and (max-width: 40rem) {
            [aria-labelledby="assessment-review-title"] > .sticky { position: static; }
        }
        body:has([role="dialog"][aria-modal="true"]:not([data-stem-tool-surface])) [data-allobot-control-surface="true"] { pointer-events: none !important; }
        /* Keep compact educator dialogs clear. Live voice controls and save
           warnings stay available. Confirmations still use their live region. */
        @media screen and (max-width: 63.99rem), screen and (max-height: 32rem) {
            body:has([data-test-prep-hub-root="true"][aria-modal="true"], [aria-labelledby="assessment-review-title"][aria-modal="true"],
                     [data-teacher-surface="dashboard"][aria-modal="true"], [data-communications-studio="true"][aria-modal="true"],
                     [data-directions-composer="true"][aria-modal="true"], [data-da-host-entry], [aria-labelledby="sa-ac-title"][aria-modal="true"])
            [data-allobot-control-surface="true"][data-allobot-control-live="false"] { display: none !important; }
            body:has([data-teacher-surface="dashboard"][aria-modal="true"], [data-communications-studio="true"][aria-modal="true"],
                     [data-directions-composer="true"][aria-modal="true"], [data-da-host-entry], [aria-labelledby="sa-ac-title"][aria-modal="true"])
            [data-save-chip="confirmed"] { clip-path: inset(50%); }
        }
        /* System palettes can flatten selected and unselected tab backgrounds.
           Underline the current choice and keep its inset edge separate from
           the larger keyboard focus ring. Do not change hit areas or wrapping. */
        @media screen and (forced-colors: active) {
            :where([data-communications-studio="true"], [aria-labelledby="sa-ac-title"], .da-root,
                   [data-teacher-surface="dashboard"], [data-directions-composer="true"], [data-directions-result="true"])
            :is([role="tab"][aria-selected="true"], button[aria-pressed="true"], [role="button"][aria-pressed="true"]),
            .da-root [aria-current="step"] > span:first-child {
                text-decoration-line: underline !important;
                text-decoration-thickness: 0.14em !important;
                text-underline-offset: 0.17em !important;
            }
            :where([data-communications-studio="true"], [aria-labelledby="sa-ac-title"], .da-root,
                   [data-teacher-surface="dashboard"], [data-directions-composer="true"], [data-directions-result="true"])
            :is([role="tab"][aria-selected="true"], button[aria-pressed="true"], [role="button"][aria-pressed="true"]):not(:focus-visible) {
                outline: 1px solid ButtonText !important;
                outline-offset: -3px !important;
            }
        }
        /* Keep the entire Document Builder ribbon legible. Closing the modal restores the same avatar and its position. */
        body:has([data-export-preview="true"] .builder-dialog[aria-modal="true"]) [data-allobot-control-surface="true"] { display: none !important; }
        /* The font library also sets these touch dimensions after loading.
           Keep the editor still if it arrives while a teacher is typing. */
        @media (pointer: coarse) {
            [data-help-key="quiz_quality_panel"] button[data-ai-setup-doorway] { min-height: 48px; padding-block: 10px; }
        }
        @media screen {
            .theme-contrast .allo-docsuite [data-reading-options] button:hover:not(:disabled) {
                background-color: #00ff00 !important;
                color: #000000 !important;
            }
            .theme-contrast .allo-docsuite [data-reading-options] button:disabled,
            .theme-contrast .allo-docsuite [data-reading-options] button:disabled * {
                color: #ffff00 !important;
            }
        }
        @media screen { .theme-contrast :focus-visible,
        .theme-contrast button:focus-visible,
        .theme-contrast a:focus-visible,
        .theme-contrast [role="button"]:focus-visible {
            outline: 4px solid #ffff00 !important;
            outline-offset: 2px !important;
            box-shadow: 0 0 0 6px #000000, 0 0 0 10px #ffff00 !important;
        } }
        @media screen { .theme-contrast { color-scheme: dark; } }
        [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) .bg-white,
        [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) .bg-slate-50,
        [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) .bg-indigo-50,
        [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) .bg-blue-50,
        [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) .bg-orange-50,
        [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) .bg-green-50,
        [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) .bg-yellow-50,
        [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) .bg-purple-50,
        [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) .bg-teal-50,
        [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) .bg-rose-50,
        /* -100 light shades (2026-06-11): organizer cards (e.g. the static Venn overlap, which used
           bg-purple-100/95) + other content used -100 backgrounds that escaped the -50-only list above
           and stayed bright under reading themes while their -50 siblings went transparent. Theme-gated,
           so default/light mode is completely unaffected; reading themes just neutralize these too. */
        [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) .bg-slate-100,
        [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) .bg-gray-100,
        [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) .bg-indigo-100,
        [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) .bg-blue-100,
        [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) .bg-sky-100,
        [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) .bg-cyan-100,
        [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) .bg-teal-100,
        [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) .bg-green-100,
        [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) .bg-emerald-100,
        [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) .bg-lime-100,
        [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) .bg-yellow-100,
        [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) .bg-amber-100,
        [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) .bg-orange-100,
        [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) .bg-red-100,
        [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) .bg-rose-100,
        [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) .bg-pink-100,
        [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) .bg-fuchsia-100,
        [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) .bg-purple-100,
        [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) .bg-violet-100,
        ${READING_THEME_TINT_VARIANTS} { background-color: transparent !important; }
        /* Lesson-image captions and the panel toolbar paint inline light backgrounds; dark
           themes forced light text onto them (1.2:1). They join the reading surface. */
        [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) :where(.visual-caption, .visual-grid-controls) {
            background: var(--allo-rt-surface) !important;
            color: var(--allo-rt-fg) !important;
            border-color: var(--allo-rt-border) !important;
        }
        /* Not under the dark or high-contrast app themes: their text is light, so a white card hides it. */
        [data-reading-theme] [role="dialog"].bg-white:where(:not(:is(.theme-dark, .theme-contrast) *)),
        [data-reading-theme] .allo-popover-solid:where(:not(:is(.theme-dark, .theme-contrast) *)) {
            background-color: #ffffff !important;
        }
        [data-reading-theme="warm"], [data-reading-theme="warm"] *,
        [data-reading-theme="sepia"], [data-reading-theme="sepia"] *,
        [data-reading-theme="blue"], [data-reading-theme="blue"] *,
        [data-reading-theme="green"], [data-reading-theme="green"] *,
        [data-reading-theme="rose"], [data-reading-theme="rose"] *,
        [data-reading-theme="dyslexia"], [data-reading-theme="dyslexia"] * {
            color: inherit;
        }
        [data-reading-theme="warm"] { --allo-rt-fg: #432714; --allo-rt-bg: #fff1e6; --allo-rt-hl: #f97e1f; --allo-rt-ok: #126836; --allo-rt-err: #b21f24; --allo-rt-link: #1e4ed2; --allo-rt-surface: #fff3e8; --allo-rt-surface-raised: #fffaf5; --allo-rt-surface-muted: #f6dcc9; --allo-rt-surface-hover: #f2cfb4; --allo-rt-border: #a85b2f; --allo-rt-muted: #6f4d3a; --allo-rt-control: #fffaf5; --allo-rt-focus: #1d4ed8; color: #432714 !important; }
        [data-reading-theme="sepia"] { --allo-rt-fg: #2a1f13; --allo-rt-bg: #f3eadb; --allo-rt-hl: #b48950; --allo-rt-ok: #105b2f; --allo-rt-err: #9c1c20; --allo-rt-link: #1a44b7; --allo-rt-surface: #f3eadf; --allo-rt-surface-raised: #fffaf2; --allo-rt-surface-muted: #e5d6c0; --allo-rt-surface-hover: #e2cfb5; --allo-rt-border: #7f5e3d; --allo-rt-muted: #604c3b; --allo-rt-control: #fffaf2; --allo-rt-focus: #174ea6; color: #2a1f13 !important; }
        [data-reading-theme="blue"] { --allo-rt-fg: #16304b; --allo-rt-bg: #eef5fc; --allo-rt-hl: #4aa9ed; --allo-rt-ok: #126836; --allo-rt-err: #b62025; --allo-rt-link: #1f50d6; --allo-rt-surface: #eaf5fd; --allo-rt-surface-raised: #f8fcff; --allo-rt-surface-muted: #d7eafa; --allo-rt-surface-hover: #cce5f7; --allo-rt-border: #3b78a5; --allo-rt-muted: #3b5269; --allo-rt-control: #f8fcff; --allo-rt-focus: #174ea6; color: #16304b !important; }
        [data-reading-theme="green"] { --allo-rt-fg: #123f21; --allo-rt-bg: #eef7ec; --allo-rt-hl: #34c548; --allo-rt-ok: #15753d; --allo-rt-err: #c32228; --allo-rt-link: #295ae0; --allo-rt-surface: #eff9f0; --allo-rt-surface-raised: #fbfffb; --allo-rt-surface-muted: #dcefe0; --allo-rt-surface-hover: #d0e8d4; --allo-rt-border: #3b7f4c; --allo-rt-muted: #385742; --allo-rt-control: #fbfffb; --allo-rt-focus: #1455a5; color: #123f21 !important; }
        [data-reading-theme="rose"] { --allo-rt-fg: #561530; --allo-rt-bg: #fdf0f4; --allo-rt-hl: #f877a2; --allo-rt-ok: #126836; --allo-rt-err: #b21f24; --allo-rt-link: #1e4ed2; --allo-rt-surface: #fff0f5; --allo-rt-surface-raised: #fff9fb; --allo-rt-surface-muted: #f5dbe5; --allo-rt-surface-hover: #f3cddc; --allo-rt-border: #a7476b; --allo-rt-muted: #724557; --allo-rt-control: #fff9fb; --allo-rt-focus: #174ea6; color: #561530 !important; }
        [data-reading-theme="dyslexia"] { --allo-rt-fg: #3f3b31; --allo-rt-bg: #fcf8e4; --allo-rt-hl: #cfb017; --allo-rt-ok: #15793f; --allo-rt-err: #cc242a; --allo-rt-link: #2d5de1; --allo-rt-surface: #fffbed; --allo-rt-surface-raised: #fffef8; --allo-rt-surface-muted: #ede2ae; --allo-rt-surface-hover: #e8d991; --allo-rt-border: #8d7621; --allo-rt-muted: #5e5536; --allo-rt-control: #fffef8; --allo-rt-focus: #174ea6; color: #3f3b31 !important; }
        [data-reading-theme="dim"] { --allo-rt-fg: #000000; --allo-rt-bg: #adb3bd; --allo-rt-hl: #7486a4; --allo-rt-ok: #0e4e29; --allo-rt-err: #86181b; --allo-rt-link: #173ca1; --allo-rt-surface: #c2c8cf; --allo-rt-surface-raised: #d7dbe0; --allo-rt-surface-muted: #98a0aa; --allo-rt-surface-hover: #d0d5da; --allo-rt-border: #46505d; --allo-rt-muted: #2f3744; --allo-rt-control: #d7dbe0; --allo-rt-focus: #1d4ed8; color: #000000 !important; }
        [data-reading-theme="dark"] { --allo-rt-fg: #e2e8f0; --allo-rt-bg: #1a1a2e; --allo-rt-hl: #454589; --allo-rt-ok: #4ade80; --allo-rt-err: #fca5a5; --allo-rt-link: #93c5fd; --allo-rt-surface: #24243b; --allo-rt-surface-raised: #2f2f4a; --allo-rt-surface-muted: #30304c; --allo-rt-surface-hover: #39395a; --allo-rt-border: #7979ab; --allo-rt-muted: #bcc8d8; --allo-rt-control: #24243b; --allo-rt-focus: #fbbf24; }
        [data-reading-theme="highContrast"] { --allo-rt-fg: #ffff00; --allo-rt-bg: #000000; --allo-rt-hl: #4d4d00; --allo-rt-ok: #00ff00; --allo-rt-err: #ff6666; --allo-rt-link: #00ffff; --allo-rt-surface: #000000; --allo-rt-surface-raised: #000000; --allo-rt-surface-muted: #000000; --allo-rt-surface-hover: #ffff00; --allo-rt-border: #ffff00; --allo-rt-muted: #ffff00; --allo-rt-control: #000000; --allo-rt-focus: #ffff00; }
        /* Lesson Images (Visual Panel) colors are inline var(--allo-rt-*, light fallback); give them the app theme when no reading theme is chosen. */
        .theme-dark :is([data-reading-theme="default"], [data-reading-theme=""]) [data-visual-panel-grid], .theme-dark [data-visual-panel-grid]:not([data-reading-theme] *) { --allo-rt-fg: #e2e8f0; --allo-rt-muted: #cbd5e1; --allo-rt-link: #a5b4fc; --allo-rt-ok: #4ade80; --allo-rt-err: #fca5a5; --allo-rt-border: #475569; --allo-rt-surface: #1e293b; --allo-rt-surface-muted: #0f172a; --allo-rt-surface-raised: #273449; --allo-rt-surface-hover: #334155; }
        .theme-contrast :is([data-reading-theme="default"], [data-reading-theme=""]) [data-visual-panel-grid], .theme-contrast [data-visual-panel-grid]:not([data-reading-theme] *) { --allo-rt-fg: #ffff00; --allo-rt-muted: #ffff00; --allo-rt-link: #00ffff; --allo-rt-ok: #00ff00; --allo-rt-err: #ff6666; --allo-rt-border: #ffff00; --allo-rt-surface: #000000; --allo-rt-surface-muted: #000000; --allo-rt-surface-raised: #000000; --allo-rt-surface-hover: #1a1a1a; }
        /* The glossary term takes an isDarkBg prop that no simplified-view call
           site passes, so it always rendered indigo-600: 2.71:1 on dark, 3.34:1
           on high contrast, 2.98:1 on dim. Drive it from the theme instead. */
        [data-reading-theme] .allo-glossary-term { color: var(--allo-rt-link) !important; border-color: var(--allo-rt-link) !important; }
        /* A word support must stay visibly apart from the author's words. Its
           tinted chip was cleared with every other bg-indigo-50 and the dark
           theme recoloured it as body text, so the explanation read as part of
           the original. It becomes a surface chip in the theme's own tokens. */
        /* Reset only added explanations, even inside an emphasized source
           word. Keep learner typography and read-aloud highlighting intact. */
        span[data-reading-gloss] {
            font-weight: 400;
            font-style: normal;
            background-color: #eef2ff;
            color: #312e81;
            -webkit-box-decoration-break: clone;
            box-decoration-break: clone;
        }
        @media (forced-colors: active) {
            span[data-reading-gloss] { border: 1px solid currentColor; }
        }
        [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) span[data-reading-gloss] {
            background-color: var(--allo-rt-surface) !important;
            color: var(--allo-rt-fg) !important;
            box-shadow: inset 0 0 0 1px var(--allo-rt-border);
        }
        /* The reading card's accent bar stayed orange on every theme. */
        [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="highContrast"]) [data-reading-card] { border-left-color: var(--allo-rt-hl) !important; }
        [data-reading-theme="highContrast"] [data-reading-card] { border-left-color: var(--allo-rt-fg) !important; }
        /* Accents are themed, not fixed. Previously every theme painted the same
           hexes on its own background: yellow-200 highlight sat at 1.0:1 on warm
           and sepia (literally invisible), success ran 2.7-3.1:1 and error
           3.9-4.5:1 — all below AA. Each theme now supplies its own, solved
           against its own background. */
        [data-reading-theme="warm"] h1, [data-reading-theme="sepia"] h1, [data-reading-theme="blue"] h1, [data-reading-theme="green"] h1, [data-reading-theme="rose"] h1, [data-reading-theme="dyslexia"] h1, [data-reading-theme="dim"] h1, [data-reading-theme="warm"] h2, [data-reading-theme="sepia"] h2, [data-reading-theme="blue"] h2, [data-reading-theme="green"] h2, [data-reading-theme="rose"] h2, [data-reading-theme="dyslexia"] h2, [data-reading-theme="dim"] h2, [data-reading-theme="warm"] h3, [data-reading-theme="sepia"] h3, [data-reading-theme="blue"] h3, [data-reading-theme="green"] h3, [data-reading-theme="rose"] h3, [data-reading-theme="dyslexia"] h3, [data-reading-theme="dim"] h3, [data-reading-theme="warm"] h4, [data-reading-theme="sepia"] h4, [data-reading-theme="blue"] h4, [data-reading-theme="green"] h4, [data-reading-theme="rose"] h4, [data-reading-theme="dyslexia"] h4, [data-reading-theme="dim"] h4 { color: var(--allo-rt-fg) !important; }
        [data-reading-theme="warm"] mark, [data-reading-theme="sepia"] mark, [data-reading-theme="blue"] mark, [data-reading-theme="green"] mark, [data-reading-theme="rose"] mark, [data-reading-theme="dyslexia"] mark, [data-reading-theme="dim"] mark, [data-reading-theme="warm"] .allo-rt-highlight, [data-reading-theme="sepia"] .allo-rt-highlight, [data-reading-theme="blue"] .allo-rt-highlight, [data-reading-theme="green"] .allo-rt-highlight, [data-reading-theme="rose"] .allo-rt-highlight, [data-reading-theme="dyslexia"] .allo-rt-highlight, [data-reading-theme="dim"] .allo-rt-highlight { background-color: var(--allo-rt-hl) !important; color: var(--allo-rt-fg) !important; }
        [data-reading-theme="warm"] a, [data-reading-theme="sepia"] a, [data-reading-theme="blue"] a, [data-reading-theme="green"] a, [data-reading-theme="rose"] a, [data-reading-theme="dyslexia"] a, [data-reading-theme="dim"] a { color: var(--allo-rt-link) !important; }
        [data-reading-theme="warm"] .text-green-600, [data-reading-theme="sepia"] .text-green-600, [data-reading-theme="blue"] .text-green-600, [data-reading-theme="green"] .text-green-600, [data-reading-theme="rose"] .text-green-600, [data-reading-theme="dyslexia"] .text-green-600, [data-reading-theme="dim"] .text-green-600, [data-reading-theme="warm"] .text-green-700, [data-reading-theme="sepia"] .text-green-700, [data-reading-theme="blue"] .text-green-700, [data-reading-theme="green"] .text-green-700, [data-reading-theme="rose"] .text-green-700, [data-reading-theme="dyslexia"] .text-green-700, [data-reading-theme="dim"] .text-green-700, [data-reading-theme="warm"] .text-emerald-600, [data-reading-theme="sepia"] .text-emerald-600, [data-reading-theme="blue"] .text-emerald-600, [data-reading-theme="green"] .text-emerald-600, [data-reading-theme="rose"] .text-emerald-600, [data-reading-theme="dyslexia"] .text-emerald-600, [data-reading-theme="dim"] .text-emerald-600 { color: var(--allo-rt-ok) !important; }
        [data-reading-theme="warm"] .text-red-600, [data-reading-theme="sepia"] .text-red-600, [data-reading-theme="blue"] .text-red-600, [data-reading-theme="green"] .text-red-600, [data-reading-theme="rose"] .text-red-600, [data-reading-theme="dyslexia"] .text-red-600, [data-reading-theme="dim"] .text-red-600, [data-reading-theme="warm"] .text-red-700, [data-reading-theme="sepia"] .text-red-700, [data-reading-theme="blue"] .text-red-700, [data-reading-theme="green"] .text-red-700, [data-reading-theme="rose"] .text-red-700, [data-reading-theme="dyslexia"] .text-red-700, [data-reading-theme="dim"] .text-red-700, [data-reading-theme="warm"] .text-rose-600, [data-reading-theme="sepia"] .text-rose-600, [data-reading-theme="blue"] .text-rose-600, [data-reading-theme="green"] .text-rose-600, [data-reading-theme="rose"] .text-rose-600, [data-reading-theme="dyslexia"] .text-rose-600, [data-reading-theme="dim"] .text-rose-600 { color: var(--allo-rt-err) !important; }
        [data-reading-theme="dark"] .bg-white, [data-reading-theme="dark"] .bg-slate-50, [data-reading-theme="dark"] .bg-indigo-50, [data-reading-theme="dark"] [class~="bg-indigo-50/50"] { background-color: rgba(26,26,46,0.5) !important; color: #e2e8f0 !important; }
        [data-reading-theme="dark"] :is(h1,h2,h3,p,span,li,div,summary):where(:not(.bg-amber-200,.bg-amber-300,.bg-amber-400,.bg-yellow-200,.bg-yellow-300,.bg-yellow-400,.bg-orange-200,.bg-orange-300,.bg-orange-400,.bg-red-200,.bg-red-300,.bg-red-400,.bg-rose-200,.bg-rose-300,.bg-rose-400,.bg-pink-200,.bg-pink-300,.bg-pink-400,.bg-fuchsia-200,.bg-fuchsia-300,.bg-fuchsia-400,.bg-purple-200,.bg-purple-300,.bg-purple-400,.bg-violet-200,.bg-violet-300,.bg-violet-400,.bg-indigo-200,.bg-indigo-300,.bg-indigo-400,.bg-blue-200,.bg-blue-300,.bg-blue-400,.bg-sky-200,.bg-sky-300,.bg-sky-400,.bg-cyan-200,.bg-cyan-300,.bg-cyan-400,.bg-teal-200,.bg-teal-300,.bg-teal-400,.bg-emerald-200,.bg-emerald-300,.bg-emerald-400,.bg-green-200,.bg-green-300,.bg-green-400)) { color: #e2e8f0 !important; }
        [data-reading-theme="highContrast"] .bg-white, [data-reading-theme="highContrast"] .bg-slate-50, [data-reading-theme="highContrast"] .bg-indigo-50, [data-reading-theme="highContrast"] [class~="bg-indigo-50/50"] { background-color: #000 !important; color: #ffff00 !important; }
        [data-reading-theme="highContrast"] h1, [data-reading-theme="highContrast"] h2, [data-reading-theme="highContrast"] h3, [data-reading-theme="highContrast"] p, [data-reading-theme="highContrast"] span, [data-reading-theme="highContrast"] li, [data-reading-theme="highContrast"] summary { color: #ffff00 !important; }
        /* Reading-color interaction layer. The app theme controls the shell;
           this layer owns only the lesson/content surface. Keep every surface,
           field, focus ring, pressed state, and selection inside the same
           palette so a theme never leaves a bright island or an unreadable
           control behind. */
        [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) {
            background-color: var(--allo-rt-bg) !important;
            color: var(--allo-rt-fg) !important;
            color-scheme: light;
        }
        [data-reading-theme="dark"], [data-reading-theme="highContrast"] { color-scheme: dark; }
        [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) :where(h1, h2, h3, h4, h5, h6, p, li, td, th, label, legend, figcaption, blockquote, dt, dd, small, strong, em, code, pre, span, div):where(:not(.bg-amber-200,.bg-amber-300,.bg-amber-400,.bg-yellow-200,.bg-yellow-300,.bg-yellow-400,.bg-orange-200,.bg-orange-300,.bg-orange-400,.bg-red-200,.bg-red-300,.bg-red-400,.bg-rose-200,.bg-rose-300,.bg-rose-400,.bg-pink-200,.bg-pink-300,.bg-pink-400,.bg-fuchsia-200,.bg-fuchsia-300,.bg-fuchsia-400,.bg-purple-200,.bg-purple-300,.bg-purple-400,.bg-violet-200,.bg-violet-300,.bg-violet-400,.bg-indigo-200,.bg-indigo-300,.bg-indigo-400,.bg-blue-200,.bg-blue-300,.bg-blue-400,.bg-sky-200,.bg-sky-300,.bg-sky-400,.bg-cyan-200,.bg-cyan-300,.bg-cyan-400,.bg-teal-200,.bg-teal-300,.bg-teal-400,.bg-emerald-200,.bg-emerald-300,.bg-emerald-400,.bg-green-200,.bg-green-300,.bg-green-400)) {
            color: inherit;
        }
        [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) :where(.text-slate-400, .text-slate-500, .text-slate-600, .text-gray-400, .text-gray-500, .text-gray-600) {
            color: var(--allo-rt-muted) !important;
        }
        [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) :where(.bg-white, [class*="bg-white/"], .bg-slate-50, .bg-gray-50, .bg-stone-50, .bg-indigo-50, .bg-blue-50, .bg-sky-50, .bg-cyan-50, .bg-teal-50, .bg-green-50, .bg-emerald-50, .bg-lime-50, .bg-yellow-50, .bg-amber-50, .bg-orange-50, .bg-red-50, .bg-rose-50, .bg-pink-50, .bg-fuchsia-50, .bg-purple-50, .bg-violet-50) {
            background-color: var(--allo-rt-surface) !important;
        }
        [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) :where(.bg-slate-100, .bg-gray-100, .bg-stone-100, .bg-indigo-100, .bg-blue-100, .bg-sky-100, .bg-cyan-100, .bg-teal-100, .bg-green-100, .bg-emerald-100, .bg-lime-100, .bg-yellow-100, .bg-amber-100, .bg-orange-100, .bg-red-100, .bg-rose-100, .bg-pink-100, .bg-fuchsia-100, .bg-purple-100, .bg-violet-100) {
            background-color: var(--allo-rt-surface-muted) !important;
        }
        [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) :where([role="dialog"]:not([data-immersive-reader="true"]), dialog[open]:not([data-immersive-reader="true"]), .allo-popover-solid, [role="menu"], [role="listbox"], details) {
            background-color: var(--allo-rt-surface-raised) !important;
            color: var(--allo-rt-fg) !important;
            border-color: var(--allo-rt-border) !important;
        }
        [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) :where(.border-slate-100, .border-slate-200, .border-slate-300, .border-gray-200, .border-gray-300, .border-indigo-100, .border-indigo-200) {
            border-color: var(--allo-rt-border) !important;
        }
        [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) :where(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]), textarea, select) {
            background-color: var(--allo-rt-control) !important;
            color: var(--allo-rt-fg) !important;
            border: 1px solid var(--allo-rt-border) !important;
            accent-color: var(--allo-rt-link);
        }
        [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) :where(input[type="checkbox"], input[type="radio"], input[type="range"]) {
            accent-color: var(--allo-rt-link);
        }
        [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) :where(input, textarea)::placeholder {
            color: var(--allo-rt-muted) !important;
            opacity: 1;
        }
        [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) :where(option) {
            background-color: var(--allo-rt-control) !important;
            color: var(--allo-rt-fg) !important;
        }
        [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) :where(button, [role="button"]):where(:not([data-immersive-word], [data-karaoke-sentence], #focus-reader-stage, #perspective-crawl-stage)) {
            background-image: none !important;
            background-color: var(--allo-rt-control) !important;
            color: var(--allo-rt-fg) !important;
            border: 1px solid var(--allo-rt-border) !important;
            box-shadow: none !important;
        }
        [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) :where(button, [role="button"]).border-e-0 { border-inline-end-width: 0 !important; }
        [data-reading-theme="highContrast"] { --allo-rt-hover-ink: #000000; }
        [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) :where(button, [role="button"]):where(:not([data-immersive-word], [data-karaoke-sentence], #focus-reader-stage, #perspective-crawl-stage)):hover:not(:disabled) {
            background-color: var(--allo-rt-surface-hover) !important;
            color: var(--allo-rt-hover-ink, var(--allo-rt-fg)) !important;
        }
        /* A yellow hover surface needs dark ink, including nested labels and icons. */
        [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) :where(button, [role="button"]):where(:not([data-immersive-word], [data-karaoke-sentence], #focus-reader-stage, #perspective-crawl-stage)):hover:not(:disabled) :where(*) {
            color: inherit !important;
        }
        [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) :where(button, [role="button"]):where(:not([data-immersive-word], [data-karaoke-sentence], #focus-reader-stage, #perspective-crawl-stage))[aria-pressed="true"],
        [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) :where(button, [role="button"]):where(:not([data-immersive-word], [data-karaoke-sentence], #focus-reader-stage, #perspective-crawl-stage))[aria-checked="true"] {
            background-color: var(--allo-rt-hl) !important;
            color: var(--allo-rt-fg) !important;
            border-color: var(--allo-rt-border) !important;
        }
        [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) :where(a, button, input, textarea, select, summary, [role="button"]):focus-visible {
            outline: 3px solid var(--allo-rt-focus) !important;
            outline-offset: 2px !important;
            box-shadow: 0 0 0 2px var(--allo-rt-surface-raised) !important;
        }
        [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) :where(a) {
            color: var(--allo-rt-link) !important;
            text-decoration-thickness: 0.1em;
            text-underline-offset: 0.15em;
        }
        [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) :where(mark, .allo-rt-highlight) {
            background-color: var(--allo-rt-hl) !important;
            color: var(--allo-rt-fg) !important;
        }
        [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) :where(.allo-glossary-term) {
            color: var(--allo-rt-link) !important;
            border-color: var(--allo-rt-link) !important;
        }
        [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) :where(.text-green-600, .text-green-700, .text-emerald-600, .text-emerald-700) {
            color: var(--allo-rt-ok) !important;
        }
        [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) :where(.text-red-600, .text-red-700, .text-rose-600, .text-rose-700) {
            color: var(--allo-rt-err) !important;
        }
        [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) :where(table, th, td, hr) {
            border-color: var(--allo-rt-border) !important;
        }
        [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) :where(th) {
            background-color: var(--allo-rt-surface-muted) !important;
        }
        [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) :where(td, tr:nth-child(even)) {
            background-color: var(--allo-rt-surface) !important;
        }
        [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) :where(pre, code) {
            background-color: var(--allo-rt-surface-muted) !important;
            color: var(--allo-rt-fg) !important;
        }
        [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) ::selection {
            background-color: var(--allo-rt-hl);
            color: var(--allo-rt-fg);
        }
        [data-reading-theme="dark"] :where(button, [role="button"]) { color: #e2e8f0 !important; }
        [data-reading-theme="highContrast"] :where(button, [role="button"]) {
            background-color: #000000 !important;
            color: #ffff00 !important;
            border: 2px solid #ffff00 !important;
            box-shadow: none !important;
        }
        [data-reading-theme="highContrast"] :where(button, [role="button"]):hover:not(:disabled),
        [data-reading-theme="highContrast"] :where(button, [role="button"])[aria-pressed="true"],
        [data-reading-theme="highContrast"] :where(button, [role="button"])[aria-checked="true"] {
            background-color: #ffff00 !important;
            color: #000000 !important;
        }
        [data-reading-theme="highContrast"] :where(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]), textarea, select) {
            border-width: 2px !important;
        }
        @media (prefers-reduced-motion: reduce) {
            [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) {
                transition: none !important;
            }
        }
        @media screen { .theme-contrast input, .theme-contrast textarea, .theme-contrast select {
            background-color: #000000 !important;
            border: 2px solid #ffff00 !important;
            color: #ffff00 !important;
        } }
        @media screen { .theme-contrast select option {
            background-color: #000000 !important;
            color: #ffff00 !important;
        } }
        @media screen { .theme-contrast [class*="bg-"] { background-color: #000000 !important; } }
        @media screen { .theme-contrast .bg-yellow-200,
        .theme-contrast .bg-yellow-300,
        .theme-contrast .bg-yellow-400 {
            background-color: #FFFF00 !important;
            color: #000000 !important;
            border: 2px solid #FFFFFF !important;
        } }
        @media screen { .theme-contrast .bg-yellow-200 *, .theme-contrast .bg-yellow-300 *, .theme-contrast .bg-yellow-400 * { color: #000000 !important; } }
        @font-face {
            font-family: 'OpenDyslexic';
            src: url('https://cdn.jsdelivr.net/npm/@fontsource/opendyslexic@5.2.5/files/opendyslexic-latin-400-normal.woff') format('woff');
            font-weight: normal;
            font-style: normal;
            font-display: swap;
        }
        @font-face {
            font-family: 'OpenDyslexic';
            src: url('https://cdn.jsdelivr.net/npm/@fontsource/opendyslexic@5.2.5/files/opendyslexic-latin-700-normal.woff') format('woff');
            font-weight: bold;
            font-style: normal;
            font-display: swap;
        }
        @font-face {
            font-family: 'Lexend';
            src: url('https://cdn.jsdelivr.net/npm/@fontsource/lexend@5.2.5/files/lexend-latin-400-normal.woff2') format('woff2'),
                 url('https://cdn.jsdelivr.net/npm/@fontsource/lexend@5.2.5/files/lexend-latin-400-normal.woff') format('woff');
            font-weight: 400;
            font-style: normal;
            font-display: swap;
        }
        @font-face {
            font-family: 'Lexend';
            src: url('https://cdn.jsdelivr.net/npm/@fontsource/lexend@5.2.5/files/lexend-latin-700-normal.woff2') format('woff2'),
                 url('https://cdn.jsdelivr.net/npm/@fontsource/lexend@5.2.5/files/lexend-latin-700-normal.woff') format('woff');
            font-weight: 700;
            font-style: normal;
            font-display: swap;
        }
        @font-face {
            font-family: 'Atkinson Hyperlegible';
            src: url('https://cdn.jsdelivr.net/npm/@fontsource/atkinson-hyperlegible@5.2.5/files/atkinson-hyperlegible-latin-400-normal.woff2') format('woff2'),
                 url('https://cdn.jsdelivr.net/npm/@fontsource/atkinson-hyperlegible@5.2.5/files/atkinson-hyperlegible-latin-400-normal.woff') format('woff');
            font-weight: 400;
            font-style: normal;
            font-display: swap;
        }
        @font-face {
            font-family: 'Atkinson Hyperlegible';
            src: url('https://cdn.jsdelivr.net/npm/@fontsource/atkinson-hyperlegible@5.2.5/files/atkinson-hyperlegible-latin-700-normal.woff2') format('woff2'),
                 url('https://cdn.jsdelivr.net/npm/@fontsource/atkinson-hyperlegible@5.2.5/files/atkinson-hyperlegible-latin-700-normal.woff') format('woff');
            font-weight: 700;
            font-style: normal;
            font-display: swap;
        }
        .font-dyslexic, .font-dyslexic *:not(svg, svg *, math, math *, .katex, .katex *, .temml, .temml *, math-field, math-field *) {
            font-family: 'OpenDyslexic', sans-serif !important;
        }
        .font-andika, .font-andika *:not(svg, svg *, math, math *, .katex, .katex *, .temml, .temml *, math-field, math-field *) {
            font-family: 'Andika', sans-serif !important;
        }
        .font-gentium, .font-gentium *:not(svg, svg *, math, math *, .katex, .katex *, .temml, .temml *, math-field, math-field *) {
            font-family: 'Gentium Book Plus', serif !important;
        }
        /* Dynamic baseFontSize / lineHeight / letterSpacing rules live in AppStyles's
           dedicated <style data-allo-dynamic-typography="true"> block below so typography
           adjustments never re-parse this static stylesheet. */
        @media screen {
            [data-allo-anno-host="true"] [class~="text-[8px]"]:not(svg, svg *, math, math *, .katex, .katex *, .temml, .temml *, math-field, math-field *) { font-size: 0.5rem; }
            [data-allo-anno-host="true"] [class~="text-[9px]"]:not(svg, svg *, math, math *, .katex, .katex *, .temml, .temml *, math-field, math-field *) { font-size: 0.5625rem; }
            [data-allo-anno-host="true"] [class~="text-[10px]"]:not(svg, svg *, math, math *, .katex, .katex *, .temml, .temml *, math-field, math-field *) { font-size: 0.625rem; }
            [data-allo-anno-host="true"] [class~="text-[11px]"]:not(svg, svg *, math, math *, .katex, .katex *, .temml, .temml *, math-field, math-field *) { font-size: 0.6875rem; }
            [data-allo-anno-host="true"] [class~="text-[12px]"]:not(svg, svg *, math, math *, .katex, .katex *, .temml, .temml *, math-field, math-field *) { font-size: 0.75rem; }
            [data-allo-anno-host="true"] [class~="text-[13px]"]:not(svg, svg *, math, math *, .katex, .katex *, .temml, .temml *, math-field, math-field *) { font-size: 0.8125rem; }
            [data-allo-anno-host="true"] [class~="text-[14px]"]:not(svg, svg *, math, math *, .katex, .katex *, .temml, .temml *, math-field, math-field *) { font-size: 0.875rem; }
            [data-allo-anno-host="true"] [class~="text-[15px]"]:not(svg, svg *, math, math *, .katex, .katex *, .temml, .temml *, math-field, math-field *) { font-size: 0.9375rem; }
            [data-allo-anno-host="true"] [class~="text-[16px]"]:not(svg, svg *, math, math *, .katex, .katex *, .temml, .temml *, math-field, math-field *) { font-size: 1rem; }
            [data-allo-anno-host="true"] [class~="text-[17px]"]:not(svg, svg *, math, math *, .katex, .katex *, .temml, .temml *, math-field, math-field *) { font-size: 1.0625rem; }
            [data-allo-anno-host="true"] [class~="text-[18px]"]:not(svg, svg *, math, math *, .katex, .katex *, .temml, .temml *, math-field, math-field *) { font-size: 1.125rem; }
            [data-allo-anno-host="true"] [class~="text-[19px]"]:not(svg, svg *, math, math *, .katex, .katex *, .temml, .temml *, math-field, math-field *) { font-size: 1.1875rem; }
            [data-allo-anno-host="true"] [class~="text-[20px]"]:not(svg, svg *, math, math *, .katex, .katex *, .temml, .temml *, math-field, math-field *) { font-size: 1.25rem; }
            [data-allo-anno-host="true"] [class~="text-[21px]"]:not(svg, svg *, math, math *, .katex, .katex *, .temml, .temml *, math-field, math-field *) { font-size: 1.3125rem; }
            [data-allo-anno-host="true"] [class~="text-[22px]"]:not(svg, svg *, math, math *, .katex, .katex *, .temml, .temml *, math-field, math-field *) { font-size: 1.375rem; }
            [data-allo-anno-host="true"] [class~="text-[23px]"]:not(svg, svg *, math, math *, .katex, .katex *, .temml, .temml *, math-field, math-field *) { font-size: 1.4375rem; }
            [data-allo-anno-host="true"] [class~="text-[24px]"]:not(svg, svg *, math, math *, .katex, .katex *, .temml, .temml *, math-field, math-field *) { font-size: 1.5rem; }
            [data-allo-anno-host="true"] [class~="text-[26px]"]:not(svg, svg *, math, math *, .katex, .katex *, .temml, .temml *, math-field, math-field *) { font-size: 1.625rem; }
            [data-allo-anno-host="true"] [class~="text-[28px]"]:not(svg, svg *, math, math *, .katex, .katex *, .temml, .temml *, math-field, math-field *) { font-size: 1.75rem; }
            [data-allo-anno-host="true"] [class~="text-[30px]"]:not(svg, svg *, math, math *, .katex, .katex *, .temml, .temml *, math-field, math-field *) { font-size: 1.875rem; }
            [data-allo-anno-host="true"] [class~="text-[32px]"]:not(svg, svg *, math, math *, .katex, .katex *, .temml, .temml *, math-field, math-field *) { font-size: 2rem; }
            [data-allo-anno-host="true"] [class~="text-[36px]"]:not(svg, svg *, math, math *, .katex, .katex *, .temml, .temml *, math-field, math-field *) { font-size: 2.25rem; }
            [data-allo-anno-host="true"] [class~="text-[40px]"]:not(svg, svg *, math, math *, .katex, .katex *, .temml, .temml *, math-field, math-field *) { font-size: 2.5rem; }
            [data-allo-anno-host="true"] [class~="text-[42px]"]:not(svg, svg *, math, math *, .katex, .katex *, .temml, .temml *, math-field, math-field *) { font-size: 2.625rem; }
            [data-allo-anno-host="true"] [class~="text-[48px]"]:not(svg, svg *, math, math *, .katex, .katex *, .temml, .temml *, math-field, math-field *) { font-size: 3rem; }
            [data-allo-anno-host="true"] [class~="text-[64px]"]:not(svg, svg *, math, math *, .katex, .katex *, .temml, .temml *, math-field, math-field *) { font-size: 4rem; }
        }
        .perspective-1000 { perspective: 1000px; }
        .transform-style-3d { transform-style: preserve-3d; }
        .backface-hidden { backface-visibility: hidden; }
        .rotate-y-180 { transform: rotateY(180deg); }
        .rotate-y-0 { transform: rotateY(0deg); }
        @keyframes stamp {
          0% { opacity: 0; transform: scale(3); }
          100% { opacity: 0.8; transform: scale(1) rotate(-15deg); }
        }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          10%, 30%, 50%, 70%, 90% { transform: translateX(-2px); }
          20%, 40%, 60%, 80% { transform: translateX(2px); }
        }
        .animate-shake {
          animation: shake 0.5s cubic-bezier(.36,.07,.19,.97) both;
        }
        @keyframes dashflow {
          to { stroke-dashoffset: -20; }
        }
        @keyframes bakingBubbleRise {
          0%   { transform: translateY(0) scale(0.4); opacity: 0; }
          15%  { opacity: 0.85; }
          70%  { opacity: 0.9; }
          100% { transform: translateY(-160%) scale(1.1); opacity: 0; }
        }
        @keyframes pop {
          0% { transform: scale(0.95); }
          50% { transform: scale(1.1); }
          100% { transform: scale(1); }
        }
        .bg-dot-pattern {
            background-image: radial-gradient(#94a3b8 1px, transparent 1px);
            background-size: 24px 24px;
            opacity: 0.15;
        }
        @keyframes float-slow {
            0%, 100% { transform: translate(0, 0); }
            50% { transform: translate(20px, -20px); }
        }
        .animate-float {
            animation: float-slow 10s ease-in-out infinite;
        }
        .animate-float-delayed {
            animation: float-slow 12s ease-in-out infinite reverse;
        }
        .reduce-motion *,
        .reduce-motion *::before,
        .reduce-motion *::after {
            animation-duration: 0.001ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.001ms !important;
            scroll-behavior: auto !important;
        }
        .reduce-motion .animate-pulse,
        .reduce-motion .animate-bounce,
        .reduce-motion .animate-spin,
        .reduce-motion .animate-ping,
        .reduce-motion .animate-float,
        .reduce-motion .animate-float-delayed,
        .reduce-motion [class*="animate-"] {
            animation: none !important;
        }

        /* App-theme / reading-theme compatibility bridge.
           The app's dark and contrast modes own the surrounding chrome. Once a
           non-default reading palette is selected, the lesson canvas owns its
           descendants. This final layer intentionally follows both the generated
           docsuite overrides and the broad app-theme rules above so changing the
           shell can never turn warm/blue/sepia content into dark-mode fragments or
           high-contrast yellow-on-tint text. Default is excluded and continues to
           follow the app theme exactly as before. */
        @media screen {
            :is(.theme-dark, .theme-contrast) .allo-docsuite [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) {
                background-color: var(--allo-rt-bg) !important;
                color: var(--allo-rt-fg) !important;
                color-scheme: light;
                isolation: isolate;
                scrollbar-color: var(--allo-rt-border) var(--allo-rt-surface);
            }
            :is(.theme-dark, .theme-contrast) .allo-docsuite :is([data-reading-theme="dark"], [data-reading-theme="highContrast"]) {
                color-scheme: dark;
            }

            /* Re-establish readable ink after broad .theme-dark text utilities and
               .theme-contrast element selectors. Purposeful hierarchy and semantic
               colors are restored by the more specific rules that follow. */
            :is(.theme-dark, .theme-contrast) .allo-docsuite [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) :where(*) {
                color: inherit !important;
            }
            :is(.theme-dark, .theme-contrast) .allo-docsuite [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) :where(.text-slate-400, .text-slate-500, .text-slate-600, .text-gray-400, .text-gray-500, .text-gray-600) {
                color: var(--allo-rt-muted) !important;
            }

            /* The generated shell themes flatten utility backgrounds. Clear those
               shell colors first, then rebuild content surfaces from reading tokens. */
            :is(.theme-dark, .theme-contrast) .allo-docsuite [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) :where([class*="bg-"], [class*="from-"], [class*="via-"], [class*="to-"]) {
                background-image: none !important;
                background-color: transparent !important;
            }
            :is(.theme-dark, .theme-contrast) .allo-docsuite [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) :where(.bg-white, [class*="bg-white/"], .bg-slate-50, .bg-gray-50, .bg-stone-50, .bg-indigo-50, .bg-blue-50, .bg-sky-50, .bg-cyan-50, .bg-teal-50, .bg-green-50, .bg-emerald-50, .bg-lime-50, .bg-yellow-50, .bg-amber-50, .bg-orange-50, .bg-red-50, .bg-rose-50, .bg-pink-50, .bg-fuchsia-50, .bg-purple-50, .bg-violet-50) {
                background-color: var(--allo-rt-surface) !important;
            }
            :is(.theme-dark, .theme-contrast) .allo-docsuite [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) :where(.bg-slate-100, .bg-gray-100, .bg-stone-100, .bg-indigo-100, .bg-blue-100, .bg-sky-100, .bg-cyan-100, .bg-teal-100, .bg-green-100, .bg-emerald-100, .bg-lime-100, .bg-yellow-100, .bg-amber-100, .bg-orange-100, .bg-red-100, .bg-rose-100, .bg-pink-100, .bg-fuchsia-100, .bg-purple-100, .bg-violet-100) {
                background-color: var(--allo-rt-surface-muted) !important;
            }
            :is(.theme-dark, .theme-contrast) .allo-docsuite [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) :where([role="dialog"], .allo-popover-solid, [role="menu"], [role="listbox"], details, pre, code) {
                background-color: var(--allo-rt-surface-raised) !important;
                border-color: var(--allo-rt-border) !important;
            }
            :is(.theme-dark, .theme-contrast) .allo-docsuite [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) :where(.bg-yellow-200, .bg-yellow-300, .bg-yellow-400, mark, .allo-rt-highlight) {
                background-color: var(--allo-rt-hl) !important;
                color: var(--allo-rt-fg) !important;
            }

            :is(.theme-dark, .theme-contrast) .allo-docsuite [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) :where(.border-slate-100, .border-slate-200, .border-slate-300, .border-gray-200, .border-gray-300, .border-indigo-100, .border-indigo-200, table, th, td, hr, details, blockquote) {
                border-color: var(--allo-rt-border) !important;
            }
            :is(.theme-dark, .theme-contrast) .allo-docsuite [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) :where(th, summary) {
                background-color: var(--allo-rt-surface-muted) !important;
                color: var(--allo-rt-fg) !important;
            }
            :is(.theme-dark, .theme-contrast) .allo-docsuite [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) :where(td, tr:nth-child(even), blockquote) {
                background-color: var(--allo-rt-surface) !important;
            }

            :is(.theme-dark, .theme-contrast) .allo-docsuite [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) :is(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]), textarea, select, option) {
                background-color: var(--allo-rt-control) !important;
                color: var(--allo-rt-fg) !important;
                border-color: var(--allo-rt-border) !important;
            }
            :is(.theme-dark, .theme-contrast) .allo-docsuite [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) :is(input, textarea)::placeholder {
                color: var(--allo-rt-muted) !important;
                opacity: 1;
            }
            :is(.theme-dark, .theme-contrast) .allo-docsuite [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) :where(input, textarea, select) {
                accent-color: var(--allo-rt-link);
            }

            /* Content actions use the reading palette even when contrast mode's
               global button rule is active. The visible border preserves meaning
               without relying on a saturated fill that may clash with the tint. */
            :is(.theme-dark, .theme-contrast) .allo-docsuite [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) :where(button, [role="button"]):where(:not([data-immersive-word], [data-karaoke-sentence], #focus-reader-stage, #perspective-crawl-stage)) {
                background-image: none !important;
                background-color: var(--allo-rt-control) !important;
                color: var(--allo-rt-fg) !important;
                border-color: var(--allo-rt-border) !important;
                box-shadow: none !important;
            }
            :is(.theme-dark, .theme-contrast) .allo-docsuite [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) :where(button, [role="button"]):where(:not([data-immersive-word], [data-karaoke-sentence], #focus-reader-stage, #perspective-crawl-stage)):hover:not(:disabled) {
                background-color: var(--allo-rt-surface-hover) !important;
                color: var(--allo-rt-hover-ink, var(--allo-rt-fg)) !important;
            }
            :is(.theme-dark, .theme-contrast) .allo-docsuite [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) :where(button, [role="button"]):where(:not([data-immersive-word], [data-karaoke-sentence], #focus-reader-stage, #perspective-crawl-stage)):hover:not(:disabled) :where(*) {
                color: inherit !important;
            }
            :is(.theme-dark, .theme-contrast) .allo-docsuite [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) :where(button, [role="button"]):where(:not([data-immersive-word], [data-karaoke-sentence], #focus-reader-stage, #perspective-crawl-stage)):is([aria-pressed="true"], [aria-checked="true"], [aria-current="true"], [aria-current="page"]) {
                background-color: var(--allo-rt-hl) !important;
                color: var(--allo-rt-fg) !important;
                border-color: var(--allo-rt-border) !important;
            }
            :is(.theme-dark, .theme-contrast) .allo-docsuite [data-reading-theme="highContrast"] :where(button, [role="button"]):where(:not([data-immersive-word], [data-karaoke-sentence], #focus-reader-stage, #perspective-crawl-stage)):is(:hover:not(:disabled), [aria-pressed="true"], [aria-checked="true"], [aria-current="true"], [aria-current="page"]) {
                background-color: #ffff00 !important;
                color: #000000 !important;
            }

            :is(.theme-dark, .theme-contrast) .allo-docsuite [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) :where(a, .allo-glossary-term) {
                color: var(--allo-rt-link) !important;
                border-color: var(--allo-rt-link) !important;
            }
            :is(.theme-dark, .theme-contrast) .allo-docsuite [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) :where(.text-green-600, .text-green-700, .text-emerald-600, .text-emerald-700) {
                color: var(--allo-rt-ok) !important;
            }
            :is(.theme-dark, .theme-contrast) .allo-docsuite [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) :where(.text-red-600, .text-red-700, .text-rose-600, .text-rose-700) {
                color: var(--allo-rt-err) !important;
            }

            :is(.theme-dark, .theme-contrast) .allo-docsuite [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) :where(a, button, input, textarea, select, summary, [role="button"], [tabindex]):focus-visible {
                outline: 3px solid var(--allo-rt-focus) !important;
                outline-offset: 2px !important;
                box-shadow: 0 0 0 2px var(--allo-rt-surface-raised) !important;
            }
            .theme-contrast .allo-docsuite [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) :where(a, button, input, textarea, select, summary, [role="button"], [tabindex]):focus-visible {
                outline-width: 4px !important;
                box-shadow: 0 0 0 2px var(--allo-rt-bg), 0 0 0 6px var(--allo-rt-focus) !important;
            }

            /* A stable inset edge makes a tinted lesson feel deliberately nested
               inside dark/contrast chrome and avoids a jarring hard seam. */
            .theme-dark .allo-docsuite [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) {
                box-shadow: inset 0 0 0 2px var(--allo-rt-border), 0 14px 30px rgba(2, 6, 23, 0.24) !important;
            }
            .theme-contrast .allo-docsuite [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) {
                box-shadow: inset 0 0 0 3px var(--allo-rt-border) !important;
            }
        }

        /* Reading-theme bridge for dialogs.
           Many dialogs put data-reading-theme on their own panel, outside the reading
           area, so the bridge above never reaches them: in a dark or contrast app with
           a light reading theme, their own dark rules and the app-wide ones left white
           or yellow text on a cream panel. The :not(#allo-resource ...) both limits this
           to dialogs and gives it enough weight to outrank any dialog's dark styles.
           Generated from the bridge above; keep the two in step. */
        @media screen {
            :is(.theme-dark, .theme-contrast) [data-reading-theme]:not([data-reading-theme=""], [data-reading-theme="default"], [data-reading-theme="dark"], [data-reading-theme="highContrast"]):not(#allo-resource, #allo-resource *) {
                background-color: var(--allo-rt-bg) !important;
                color: var(--allo-rt-fg) !important;
                color-scheme: light;
                isolation: isolate;
                scrollbar-color: var(--allo-rt-border) var(--allo-rt-surface);
            }
            :is(.theme-dark, .theme-contrast) [data-reading-theme]:not([data-reading-theme=""], [data-reading-theme="default"], [data-reading-theme="dark"], [data-reading-theme="highContrast"]):not(#allo-resource, #allo-resource *) :where(:not([style*="color"], [style*="background"], [data-reading-theme] [style*="background"] *)) {
                color: inherit !important;
            }
            :is(.theme-dark, .theme-contrast) [data-reading-theme]:not([data-reading-theme=""], [data-reading-theme="default"], [data-reading-theme="dark"], [data-reading-theme="highContrast"]):not(#allo-resource, #allo-resource *) :where(.text-slate-400, .text-slate-500, .text-slate-600, .text-gray-400, .text-gray-500, .text-gray-600) {
                color: var(--allo-rt-muted) !important;
            }
            :is(.theme-dark, .theme-contrast) [data-reading-theme]:not([data-reading-theme=""], [data-reading-theme="default"], [data-reading-theme="dark"], [data-reading-theme="highContrast"]):not(#allo-resource, #allo-resource *) :where([class*="bg-"], [class*="from-"], [class*="via-"], [class*="to-"]) {
                background-image: none !important;
                background-color: transparent !important;
            }
            :is(.theme-dark, .theme-contrast) [data-reading-theme]:not([data-reading-theme=""], [data-reading-theme="default"], [data-reading-theme="dark"], [data-reading-theme="highContrast"]):not(#allo-resource, #allo-resource *) :where(.bg-white, [class*="bg-white/"], .bg-slate-50, .bg-gray-50, .bg-stone-50, .bg-indigo-50, .bg-blue-50, .bg-sky-50, .bg-cyan-50, .bg-teal-50, .bg-green-50, .bg-emerald-50, .bg-lime-50, .bg-yellow-50, .bg-amber-50, .bg-orange-50, .bg-red-50, .bg-rose-50, .bg-pink-50, .bg-fuchsia-50, .bg-purple-50, .bg-violet-50) {
                background-color: var(--allo-rt-surface) !important;
            }
            :is(.theme-dark, .theme-contrast) [data-reading-theme]:not([data-reading-theme=""], [data-reading-theme="default"], [data-reading-theme="dark"], [data-reading-theme="highContrast"]):not(#allo-resource, #allo-resource *) :where(.bg-slate-100, .bg-gray-100, .bg-stone-100, .bg-indigo-100, .bg-blue-100, .bg-sky-100, .bg-cyan-100, .bg-teal-100, .bg-green-100, .bg-emerald-100, .bg-lime-100, .bg-yellow-100, .bg-amber-100, .bg-orange-100, .bg-red-100, .bg-rose-100, .bg-pink-100, .bg-fuchsia-100, .bg-purple-100, .bg-violet-100) {
                background-color: var(--allo-rt-surface-muted) !important;
            }
            :is(.theme-dark, .theme-contrast) [data-reading-theme]:not([data-reading-theme=""], [data-reading-theme="default"], [data-reading-theme="dark"], [data-reading-theme="highContrast"]):not(#allo-resource, #allo-resource *) :where([role="dialog"], .allo-popover-solid, [role="menu"], [role="listbox"], details, pre, code) {
                background-color: var(--allo-rt-surface-raised) !important;
                border-color: var(--allo-rt-border) !important;
            }
            :is(.theme-dark, .theme-contrast) [data-reading-theme]:not([data-reading-theme=""], [data-reading-theme="default"], [data-reading-theme="dark"], [data-reading-theme="highContrast"]):not(#allo-resource, #allo-resource *) :where(.bg-yellow-200, .bg-yellow-300, .bg-yellow-400, mark, .allo-rt-highlight) {
                background-color: var(--allo-rt-hl) !important;
                color: var(--allo-rt-fg) !important;
            }
            :is(.theme-dark, .theme-contrast) [data-reading-theme]:not([data-reading-theme=""], [data-reading-theme="default"], [data-reading-theme="dark"], [data-reading-theme="highContrast"]):not(#allo-resource, #allo-resource *) :where(.border-slate-100, .border-slate-200, .border-slate-300, .border-gray-200, .border-gray-300, .border-indigo-100, .border-indigo-200, table, th, td, hr, details, blockquote) {
                border-color: var(--allo-rt-border) !important;
            }
            :is(.theme-dark, .theme-contrast) [data-reading-theme]:not([data-reading-theme=""], [data-reading-theme="default"], [data-reading-theme="dark"], [data-reading-theme="highContrast"]):not(#allo-resource, #allo-resource *) :where(th, summary) {
                background-color: var(--allo-rt-surface-muted) !important;
                color: var(--allo-rt-fg) !important;
            }
            :is(.theme-dark, .theme-contrast) [data-reading-theme]:not([data-reading-theme=""], [data-reading-theme="default"], [data-reading-theme="dark"], [data-reading-theme="highContrast"]):not(#allo-resource, #allo-resource *) :where(td, tr:nth-child(even), blockquote) {
                background-color: var(--allo-rt-surface) !important;
            }
            :is(.theme-dark, .theme-contrast) [data-reading-theme]:not([data-reading-theme=""], [data-reading-theme="default"], [data-reading-theme="dark"], [data-reading-theme="highContrast"]):not(#allo-resource, #allo-resource *) :is(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]), textarea, select, option) {
                background-color: var(--allo-rt-control) !important;
                color: var(--allo-rt-fg) !important;
                border-color: var(--allo-rt-border) !important;
            }
            :is(.theme-dark, .theme-contrast) [data-reading-theme]:not([data-reading-theme=""], [data-reading-theme="default"], [data-reading-theme="dark"], [data-reading-theme="highContrast"]):not(#allo-resource, #allo-resource *) :is(input, textarea)::placeholder {
                color: var(--allo-rt-muted) !important;
                opacity: 1;
            }
            :is(.theme-dark, .theme-contrast) [data-reading-theme]:not([data-reading-theme=""], [data-reading-theme="default"], [data-reading-theme="dark"], [data-reading-theme="highContrast"]):not(#allo-resource, #allo-resource *) :where(input, textarea, select) {
                accent-color: var(--allo-rt-link);
            }
            :is(.theme-dark, .theme-contrast) [data-reading-theme]:not([data-reading-theme=""], [data-reading-theme="default"], [data-reading-theme="dark"], [data-reading-theme="highContrast"]):not(#allo-resource, #allo-resource *) :where(button, [role="button"]):where(:not([data-immersive-word], [data-karaoke-sentence], #focus-reader-stage, #perspective-crawl-stage)) {
                background-image: none !important;
                background-color: var(--allo-rt-control) !important;
                color: var(--allo-rt-fg) !important;
                border-color: var(--allo-rt-border) !important;
                box-shadow: none !important;
            }
            :is(.theme-dark, .theme-contrast) [data-reading-theme]:not([data-reading-theme=""], [data-reading-theme="default"], [data-reading-theme="dark"], [data-reading-theme="highContrast"]):not(#allo-resource, #allo-resource *) :where(button, [role="button"]):where(:not([data-immersive-word], [data-karaoke-sentence], #focus-reader-stage, #perspective-crawl-stage)):hover:not(:disabled) {
                background-color: var(--allo-rt-surface-hover) !important;
                color: var(--allo-rt-hover-ink, var(--allo-rt-fg)) !important;
            }
            :is(.theme-dark, .theme-contrast) [data-reading-theme]:not([data-reading-theme=""], [data-reading-theme="default"], [data-reading-theme="dark"], [data-reading-theme="highContrast"]):not(#allo-resource, #allo-resource *) :where(button, [role="button"]):where(:not([data-immersive-word], [data-karaoke-sentence], #focus-reader-stage, #perspective-crawl-stage)):hover:not(:disabled) :where(:not([style*="color"], [style*="background"], [data-reading-theme] [style*="background"] *)) {
                color: inherit !important;
            }
            :is(.theme-dark, .theme-contrast) [data-reading-theme]:not([data-reading-theme=""], [data-reading-theme="default"], [data-reading-theme="dark"], [data-reading-theme="highContrast"]):not(#allo-resource, #allo-resource *) :where(button, [role="button"]):where(:not([data-immersive-word], [data-karaoke-sentence], #focus-reader-stage, #perspective-crawl-stage)):is([aria-pressed="true"], [aria-checked="true"], [aria-current="true"], [aria-current="page"]) {
                background-color: var(--allo-rt-hl) !important;
                color: var(--allo-rt-fg) !important;
                border-color: var(--allo-rt-border) !important;
            }
            :is(.theme-dark, .theme-contrast) [data-reading-theme]:not([data-reading-theme=""], [data-reading-theme="default"], [data-reading-theme="dark"], [data-reading-theme="highContrast"]):not(#allo-resource, #allo-resource *) :where(a, .allo-glossary-term) {
                color: var(--allo-rt-link) !important;
                border-color: var(--allo-rt-link) !important;
            }
            :is(.theme-dark, .theme-contrast) [data-reading-theme]:not([data-reading-theme=""], [data-reading-theme="default"], [data-reading-theme="dark"], [data-reading-theme="highContrast"]):not(#allo-resource, #allo-resource *) :where(.text-green-600, .text-green-700, .text-emerald-600, .text-emerald-700) {
                color: var(--allo-rt-ok) !important;
            }
            :is(.theme-dark, .theme-contrast) [data-reading-theme]:not([data-reading-theme=""], [data-reading-theme="default"], [data-reading-theme="dark"], [data-reading-theme="highContrast"]):not(#allo-resource, #allo-resource *) :where(.text-red-600, .text-red-700, .text-rose-600, .text-rose-700) {
                color: var(--allo-rt-err) !important;
            }
            :is(.theme-dark, .theme-contrast) [data-reading-theme]:not([data-reading-theme=""], [data-reading-theme="default"], [data-reading-theme="dark"], [data-reading-theme="highContrast"]):not(#allo-resource, #allo-resource *) :where(a, button, input, textarea, select, summary, [role="button"], [tabindex]):focus-visible {
                outline: 3px solid var(--allo-rt-focus) !important;
                outline-offset: 2px !important;
                box-shadow: 0 0 0 2px var(--allo-rt-surface-raised) !important;
            }
        }
        /* end: reading-theme bridge for dialogs */

        /* Reading-theme previews remain truthful in every app shell. Main high
           contrast intentionally restyles ordinary buttons, but these radios are
           color samples: preserving each accessible fg/bg pair is their content. */
        button.allo-reading-theme-swatch {
            background-color: var(--allo-reading-swatch-bg) !important;
            color: var(--allo-reading-swatch-fg) !important;
            border-color: var(--allo-reading-swatch-border) !important;
            min-height: 44px;
            min-width: 0;
            box-shadow: none !important;
        }
        button.allo-reading-theme-swatch > span {
            color: var(--allo-reading-swatch-fg) !important;
        }
        button.allo-reading-theme-swatch > span:last-child {
            display: block;
            max-width: 100%;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }
        button.allo-reading-theme-swatch:hover:not(:disabled) {
            background-color: var(--allo-reading-swatch-bg) !important;
            color: var(--allo-reading-swatch-fg) !important;
            border-color: var(--allo-reading-swatch-focus) !important;
        }
        button.allo-reading-theme-swatch[aria-checked="true"] {
            background-color: var(--allo-reading-swatch-bg) !important;
            color: var(--allo-reading-swatch-fg) !important;
            border-color: var(--allo-reading-swatch-focus) !important;
            box-shadow: 0 0 0 2px var(--allo-reading-swatch-bg), 0 0 0 4px var(--allo-reading-swatch-focus) !important;
        }
        button.allo-reading-theme-swatch:focus-visible {
            outline: 3px solid var(--allo-reading-swatch-focus) !important;
            outline-offset: 3px !important;
        }
        .theme-contrast button.allo-reading-theme-swatch:focus-visible {
            outline-width: 4px !important;
        }

        @media (forced-colors: active) {
            :is(a, button, input, select, textarea, summary, [tabindex], [role="button"], [role="tab"], [role="checkbox"], [role="radio"], [role="switch"], [role="menuitem"], [contenteditable="true"]):focus-visible {
                outline: 3px solid Highlight !important;
                outline-offset: 2px !important;
            }
            .bg-clip-text.text-transparent {
                color: CanvasText !important;
                -webkit-text-fill-color: CanvasText !important;
                background-image: none !important;
            }
            [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) {
                forced-color-adjust: auto;
                box-shadow: inset 0 0 0 2px CanvasText !important;
            }
            button.allo-reading-theme-swatch,
            button.allo-reading-theme-swatch:hover:not(:disabled),
            button.allo-reading-theme-swatch[aria-checked="true"] {
                forced-color-adjust: auto;
                background-color: Canvas !important;
                color: CanvasText !important;
                border-color: CanvasText !important;
                box-shadow: none !important;
            }
            button.allo-reading-theme-swatch > span { color: CanvasText !important; }
        }
        /* Adapted reading uses inline interaction targets as prose. The global
           button theme must not turn every sentence/word into a boxed control.
           These selectors follow the shell bridge and preserve native focus. */
        @media screen {
            [data-adapted-reader] {
                --adapted-ink: var(--allo-rt-fg, #1e293b);
                --adapted-paper: var(--allo-rt-bg, #ffffff);
                --adapted-surface: var(--allo-rt-surface-raised, #ffffff);
                --adapted-highlight: var(--allo-rt-hl, #fde047);
                --adapted-focus: var(--allo-rt-focus, #4338ca);
            }
            .theme-dark [data-reading-theme="default"] [data-adapted-reader] {
                --adapted-ink: #e2e8f0;
                --adapted-paper: #0f172a;
                --adapted-surface: #1e293b;
                --adapted-highlight: #454589;
                --adapted-focus: #fbbf24;
            }
            .theme-contrast [data-reading-theme="default"] [data-adapted-reader] {
                --adapted-ink: #ffff00;
                --adapted-paper: #000000;
                --adapted-surface: #000000;
                --adapted-highlight: #4d4d00;
                --adapted-focus: #ffff00;
            }
            .allo-docsuite [data-reading-theme] [data-adapted-reader] [data-reading-card].bg-orange-50 {
                background-color: var(--adapted-paper) !important;
                background-image: none !important;
                color: var(--adapted-ink) !important;
                border-color: var(--allo-rt-border, var(--adapted-focus)) !important;
                border-width: 1px;
                border-inline-start-width: 4px;
                border-radius: 16px;
            }
            /* Default theme: a white page with a hairline edge and the slim accent bar;
               the tinted themes keep their own paper. */
            .allo-docsuite:not(.theme-dark):not(.theme-contrast) [data-reading-theme="default"] [data-adapted-reader] [data-reading-card].bg-orange-50 {
                border: 1px solid #e2e8f0 !important;
                border-left: 4px solid var(--adapted-focus) !important;
                border-radius: 16px;
                box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04), 0 16px 40px -24px rgba(15, 23, 42, 0.28);
            }
            [data-adapted-reader] [data-reading-passage] { text-wrap: pretty; }
            .allo-docsuite [data-reading-theme] [data-adapted-reader] [data-reading-comparison] > .grid > section {
                background-color: var(--adapted-surface) !important;
            }
            /* Share header height so wrapped audio actions keep both passages aligned. */
            @supports (grid-template-rows: subgrid) {
                [data-adapted-reader] [data-reading-comparison] > .grid > section {
                    display: grid;
                    grid-template-rows: subgrid;
                    grid-row: span 2;
                    row-gap: 0;
                }
            }
            /* Both: the panes run full length and the page scrolls them together. Scroll
               boxes appear only for readers who turn matched scrolling on. */
            [data-adapted-reader] [data-compare-scroll="boxes"] [data-compare-version] {
                max-height: 70vh;
                overflow-y: auto;
                padding-inline-end: 0.75rem;
                scrollbar-gutter: stable;
            }
            /* Match the comparison grid's md breakpoint. Stacked passages use
               the page's scroll, so reading through one never traps a gesture. */
            @media (max-width: 767px) {
                [data-adapted-reader] [data-compare-scroll="boxes"] [data-compare-version] {
                    max-height: none;
                    overflow-y: visible;
                    padding-inline-end: 0;
                    scrollbar-gutter: auto;
                }
                [data-adapted-reader] [data-compare-scroll-setting] { display: none; }
            }
            /* The word-help card is a non-modal dialog; without it here, the white
               dialog rule above left dark-theme text on white (1.05:1). */
            .allo-docsuite [data-reading-theme] [data-adapted-reader] :is([role="dialog"][aria-modal="true"]:not([data-immersive-reader="true"]), [data-word-help-card]) {
                background-color: var(--adapted-surface) !important;
                color: var(--adapted-ink) !important;
                border-color: var(--allo-rt-border, #64748b) !important;
            }
            .allo-docsuite [data-reading-theme] [data-adapted-reader] :is([role="dialog"][aria-modal="true"]:not([data-immersive-reader="true"]), [data-word-help-card]) :where(div, span, p, section)[class*="bg-"] {
                background-color: var(--allo-rt-surface-muted, var(--adapted-surface)) !important;
                color: var(--adapted-ink) !important;
            }
            /* A sentence holding a glossary term is a titled span, not role=button; without it the themes' [class*="bg-indigo-100/"] match (hover:bg-indigo-100/30) boxed it. */
            .allo-docsuite [data-reading-theme] [data-adapted-reader] :is([data-reading-passage], [data-compare-version]) :is(:is([data-reading-sentence], [data-reading-word], [data-exact-word], [data-exact-sentence], .allo-glossary-term)[role="button"], [data-reading-sentence][title]) {
                display: inline;
                min-width: 0;
                min-height: 0;
                background: transparent !important;
                color: inherit !important;
                border: 0 !important;
                box-shadow: none !important;
                -webkit-box-decoration-break: clone;
                box-decoration-break: clone;
            }
            .allo-docsuite [data-reading-theme] [data-adapted-reader] :is([data-reading-passage], [data-compare-version]) :is(:is([data-reading-sentence], [data-reading-word], [data-exact-word], [data-exact-sentence], .allo-glossary-term)[role="button"], [data-reading-sentence][title]):is(:hover, :focus-visible, [aria-current="true"]) {
                background-color: var(--adapted-highlight) !important;
                color: var(--adapted-ink) !important;
            }
            /* Word help you select to hear is text too, not a toolbar button. */
            .allo-docsuite [data-reading-theme] [data-adapted-reader] [role="dialog"] [data-spoken-text][role="button"] {
                display: inline;
                min-width: 0;
                min-height: 0;
                background: transparent !important;
                color: inherit !important;
                border: 0 !important;
                box-shadow: none !important;
                -webkit-box-decoration-break: clone;
                box-decoration-break: clone;
            }
            .allo-docsuite [data-reading-theme] [data-adapted-reader] [role="dialog"] [data-spoken-text][role="button"]:is(:hover, :focus-visible, [aria-current="true"]) {
                background-color: var(--adapted-highlight) !important;
                color: var(--adapted-ink) !important;
            }
            /* Prepared vocabulary remains discoverable without framing each
               word as a toolbar button. The same text appears in both readers. */
            .allo-docsuite [data-reading-theme] [data-adapted-reader] :is([data-reading-passage], [data-compare-version]) .allo-glossary-term[role="button"] {
                background: transparent !important;
                border: 0 !important;
                box-shadow: none !important;
                color: var(--allo-rt-link, var(--adapted-focus)) !important;
                text-decoration: underline dotted;
                text-underline-offset: 0.18em;
            }
            .allo-docsuite [data-reading-theme] [data-adapted-reader] :is([data-reading-passage], [data-compare-version]) .allo-glossary-term[role="button"]:is(:hover, :focus-visible) {
                background-color: var(--adapted-highlight) !important;
                color: var(--adapted-ink) !important;
            }
            .allo-docsuite [data-reading-theme] [data-adapted-reader] :is([data-reading-passage], [data-compare-version]) :is(:is([data-reading-sentence], [data-reading-word], [data-exact-word], [data-exact-sentence], .allo-glossary-term)[role="button"], [data-reading-sentence][title]):is(:hover, :focus-visible, [aria-current="true"]) :where(*) {
                color: inherit !important;
            }
            .allo-docsuite [data-reading-theme] [data-adapted-reader] :is([data-reading-passage], [data-compare-version]) :is([data-reading-sentence], [data-exact-sentence])[aria-current="true"] {
                text-decoration: underline;
                text-decoration-thickness: 0.08em;
                text-underline-offset: 0.18em;
            }
            /* Read-aloud highlight chosen in Text settings. Pastel fill + near-black ink on light and dark pages
               (a deep tone on a dark page read as muddy brown); pure colors + black on high contrast. */
            html[data-karaoke-highlight="yellow"] { --allo-karaoke-bg: #fde047; --allo-karaoke-ink: #0f172a; }
            html[data-karaoke-highlight="green"] { --allo-karaoke-bg: #86efac; --allo-karaoke-ink: #0f172a; }
            html[data-karaoke-highlight="blue"] { --allo-karaoke-bg: #93c5fd; --allo-karaoke-ink: #0f172a; }
            html[data-karaoke-highlight="pink"] { --allo-karaoke-bg: #f9a8d4; --allo-karaoke-ink: #0f172a; }
            html[data-karaoke-highlight="yellow"] :is(.theme-contrast [data-reading-theme="default"], [data-reading-theme="highContrast"]) { --allo-karaoke-bg: #ffff00; --allo-karaoke-ink: #000000; }
            html[data-karaoke-highlight="green"] :is(.theme-contrast [data-reading-theme="default"], [data-reading-theme="highContrast"]) { --allo-karaoke-bg: #00ff00; --allo-karaoke-ink: #000000; }
            html[data-karaoke-highlight="blue"] :is(.theme-contrast [data-reading-theme="default"], [data-reading-theme="highContrast"]) { --allo-karaoke-bg: #00ffff; --allo-karaoke-ink: #000000; }
            html[data-karaoke-highlight="pink"] :is(.theme-contrast [data-reading-theme="default"], [data-reading-theme="highContrast"]) { --allo-karaoke-bg: #ff8cff; --allo-karaoke-ink: #000000; }
            html[data-karaoke-highlight]:not([data-karaoke-highlight="underline"]) .allo-docsuite [data-reading-theme] [data-adapted-reader] :is([data-reading-passage], [data-compare-version]) :is([data-reading-sentence], [data-exact-sentence])[aria-current="true"] {
                background-color: var(--allo-karaoke-bg) !important;
                color: var(--allo-karaoke-ink) !important;
            }
            html[data-karaoke-highlight]:not([data-karaoke-highlight="underline"]) .allo-docsuite [data-reading-theme] [data-adapted-reader] :is([data-reading-passage], [data-compare-version]) :is([data-reading-sentence], [data-exact-sentence])[aria-current="true"] :where(*) {
                color: inherit !important;
            }
            html[data-karaoke-highlight="underline"] .allo-docsuite [data-reading-theme] [data-adapted-reader] :is([data-reading-passage], [data-compare-version]) :is([data-reading-sentence], [data-exact-sentence])[aria-current="true"] {
                background-color: transparent !important;
                color: inherit !important;
                text-decoration-line: underline !important;
                text-decoration-thickness: 0.15em !important;
                text-underline-offset: 0.22em !important;
            }
            /* FAQ interactive sentences follow the same inline reading-theme + karaoke highlight rules as Adapted Text. */
            .allo-docsuite [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-faq-view] button[data-faq-sentence="true"] {
                display: inline;
                min-width: 0;
                min-height: 0;
                background: transparent !important;
                background-image: none !important;
                color: inherit !important;
                border: 0 !important;
                box-shadow: none !important;
                -webkit-box-decoration-break: clone;
                box-decoration-break: clone;
            }
            .allo-docsuite [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-faq-view] button[data-faq-sentence="true"]:is(:hover, :focus-visible, [data-faq-speaking="true"]) {
                background-color: var(--allo-rt-hl) !important;
                color: var(--allo-rt-fg) !important;
            }
            .allo-docsuite [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-faq-view] button[data-faq-sentence="true"][data-faq-speaking="true"] {
                text-decoration: underline;
                text-decoration-thickness: 0.08em;
                text-underline-offset: 0.18em;
            }
            html[data-karaoke-highlight]:not([data-karaoke-highlight="underline"]) [data-faq-view] button[data-faq-sentence="true"][data-faq-speaking="true"] {
                background-color: var(--allo-karaoke-bg) !important;
                color: var(--allo-karaoke-ink) !important;
            }
            html[data-karaoke-highlight="underline"] [data-faq-view] button[data-faq-sentence="true"][data-faq-speaking="true"] {
                background-color: transparent !important;
                color: inherit !important;
                text-decoration-line: underline !important;
                text-decoration-thickness: 0.15em !important;
                text-underline-offset: 0.22em !important;
            }
            /* Directions Quest Map pastel gradient clears cleanly under non-default Reading Themes. */
            [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-quest-map-card="true"] {
                background-image: none !important;
                background-color: var(--allo-rt-surface) !important;
            }
            .allo-docsuite [data-reading-theme] [data-adapted-reader] :is([data-reading-passage], [data-compare-version]) :is(:is([data-reading-sentence], [data-reading-word], [data-exact-word], [data-exact-sentence], .allo-glossary-term)[role="button"], [data-reading-sentence][title]):focus-visible,
            .allo-docsuite [data-reading-theme] [data-adapted-reader] [data-reading-passage]:focus-visible {
                outline: 3px solid var(--adapted-focus) !important;
                outline-offset: 2px !important;
            }
            .allo-docsuite [data-reading-theme] [data-adapted-reader] [data-reading-passage][data-paragraph-focus="true"] {
                background-color: var(--adapted-paper) !important;
            }
            .allo-docsuite [data-reading-theme] [data-adapted-reader] [data-reading-passage][data-paragraph-focus="true"] [data-reading-paragraph][data-reading-focused="true"] {
                background-color: var(--adapted-surface) !important;
                color: var(--adapted-ink) !important;
                border-inline-start: 3px solid var(--adapted-focus);
            }
            .allo-docsuite [data-reading-theme] [data-adapted-reader] [data-reading-passage][data-paragraph-focus="true"] [data-reading-paragraph][data-reading-focused="true"] :where(*) {
                color: inherit !important;
            }
        }
        /* A reading location needs a persistent cue in every palette. The inset
           bar survives monochrome displays and does not compete with answered ticks. */
        @media screen {
            [data-reading-outline] {
                --allo-outline-current-bg: var(--allo-rt-surface-muted, #eef2ff);
                --allo-outline-current-ink: var(--allo-rt-fg, #312e81);
            }
            .theme-dark [data-reading-theme="default"] [data-reading-outline] {
                --allo-outline-current-bg: #454589;
                --allo-outline-current-ink: #e2e8f0;
            }
            .theme-contrast [data-reading-theme="default"] [data-reading-outline],
            [data-reading-theme="highContrast"] [data-reading-outline] {
                --allo-outline-current-bg: #4d4d00;
                --allo-outline-current-ink: #ffff00;
            }
            .allo-docsuite [data-reading-theme] [data-adapted-reader] [data-reading-outline] > ol > li > button {
                position: relative;
                padding-inline-start: 1.25rem;
            }
            .allo-docsuite [data-reading-theme]:not([data-reading-theme=""]) [data-adapted-reader] [data-reading-outline] > ol > li > button[aria-current="location"] {
                background-color: var(--allo-outline-current-bg) !important;
                color: var(--allo-outline-current-ink) !important;
            }
            .allo-docsuite [data-reading-theme]:not([data-reading-theme=""]) [data-adapted-reader] [data-reading-outline] > ol > li > button[aria-current="location"] :where(*) {
                color: inherit !important;
            }
            [data-reading-outline] > ol > li > button[aria-current="location"]::before {
                content: "";
                position: absolute;
                inset-inline-start: 0.4rem;
                inset-block: 0.6rem;
                border-inline-start: 3px solid currentColor;
                pointer-events: none;
            }
            .allo-docsuite [data-reading-theme] [data-adapted-reader] [data-reading-outline] > ol > li > button:focus-visible {
                outline: 3px solid var(--allo-rt-focus, var(--adapted-focus, #4338ca)) !important;
                outline-offset: 2px !important;
            }
        }
        /* Toolbar groups respond to their panel width, including a narrow pane on a desktop. */
        [data-lm-plant] { display: block; width: 100%; height: auto; forced-color-adjust: none; --af-sky: #d6effa; --af-air: #f1f9eb; --af-cloud: #ffffffe8; --af-sun: #ffbe3f; --af-sun-edge: #e99821; --af-leaf: #339966; --af-leaf-dark: #086553; --af-leaf-bright: #8bc852; --af-vein: #d3ef87; --af-stem: #185e47; --af-soil: #92603d; --af-soil2: #b87a4b; --af-clay: #6b422c; --af-root: #ffe2a5; --af-mark: #21425f; --af-drop: #71e3ff; --af-land: #abcf98; --af-far: #c1dcc6; }
        .theme-dark [data-lm-plant] { --af-sky: #18364d; --af-air: #355751; --af-cloud: #7daaba60; --af-sun: #ffcf59; --af-sun-edge: #eeb54d; --af-leaf: #44b77e; --af-leaf-dark: #19765e; --af-leaf-bright: #9ad257; --af-vein: #def7a0; --af-stem: #94c969; --af-soil: #744b39; --af-soil2: #955f41; --af-clay: #40291f; --af-root: #ffdda3; --af-mark: #eff5ff; --af-drop: #75e3ff; --af-land: #447464; --af-far: #37645f; }
        [data-lesson-spread] { display: grid; grid-template-columns: minmax(0,1fr); align-items: start; gap: 1.375rem; }
        [data-lesson-spread] [data-lesson-paragraph]::before { content: ""; display: block; height: .875em; }
        [data-lesson-spread] [data-lesson-term] {
            border-radius: .22em; box-decoration-break: clone; -webkit-box-decoration-break: clone;
            color: inherit; background: color-mix(in srgb, var(--adapted-highlight) 48%, var(--adapted-paper));
        }
        [data-lesson-spread] [data-lesson-guided] { font-size: 1.25rem; line-height: 1.7; }
        [data-original-lesson-heading] [data-guide-toggle],
        [data-lesson-progress] button, [data-lesson-diagram] button {
            border: 1px solid color-mix(in srgb, var(--adapted-ink) 24%, var(--adapted-paper));
            background: var(--adapted-surface); color: var(--adapted-ink); font-weight: 650;
            font-size: .875rem; line-height: 1.35; border-radius: .6875rem;
            min-height: 44px; min-width: 44px; padding: .45rem .875rem; overflow-wrap: anywhere;
        }
        [data-original-lesson-heading] [data-guide-toggle][aria-pressed="true"] {
            color: var(--adapted-focus); box-shadow: inset 0 0 0 2px currentColor;
        }
        [data-original-lesson-heading] [data-guide-toggle]:hover,
        [data-lesson-progress] button:enabled:hover, [data-lesson-diagram] button:hover { border-color: currentColor; }
        [data-original-lesson-heading] button:focus-visible, [data-lesson-spread] button:focus-visible {
            outline: 3px solid var(--adapted-focus); outline-offset: 2px;
        }
        [data-lesson-progress] { margin-block: 0 1rem; }
        [data-lesson-progress] > div { display: flex; align-items: center; gap: .5rem; flex-wrap: wrap; }
        [data-lesson-progress] [role="status"] { margin-inline-end: auto; font-size: .875rem; font-weight: 700; color: var(--adapted-ink); }
        [data-lesson-progress] button { padding-inline: .75rem; }
        [data-lesson-progress] button:disabled { opacity: .48; }
        [data-lesson-progress]:dir(rtl) svg { transform: scaleX(-1); }
        [data-lesson-progress] > div[aria-hidden="true"] { margin-top: .5rem; gap: .3rem; }
        [data-lesson-progress] [aria-hidden="true"] > span {
            flex: 1; height: .3125rem; border-radius: 1rem; background: color-mix(in srgb, currentColor 18%, transparent);
        }
        [data-lesson-progress] [aria-hidden="true"] > [data-filled] { background: #08776c; }
        [data-diagram-panel] { container-name: lesson-figure; container-type: inline-size; width: 100%; max-width: 29rem; margin-inline: auto; }
        [data-lesson-diagram] {
            margin: 0; border-radius: 1rem; background: color-mix(in srgb, #0d9488 6%, var(--adapted-surface)); color: var(--adapted-ink);
            border: 1px solid color-mix(in srgb, var(--adapted-ink) 18%, var(--adapted-paper)); font-size: 1rem; line-height: 1.5; font-weight: 400; overflow-wrap: anywhere;
        }
        [data-lesson-diagram] [data-lm-plant] { border-radius: .9375rem .9375rem 0 0; }
        [data-lesson-diagram] figcaption { padding: .95rem 1.1rem .75rem; }
        [data-lesson-diagram] figcaption strong { display: block; font-size: 1.05rem; margin-bottom: .25rem; color: #07665d; }
        [data-lesson-diagram] figcaption p { margin-block: 0; }
        [data-lesson-diagram] [data-plant-find] { padding-inline: 0; border: none; background: transparent; text-decoration: underline; text-underline-offset: .2em; }
        [data-plant-illustration] { position: relative; }
        [data-plant-labels] { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: .4rem; padding: .7rem .7rem 0; }
        [data-lesson-diagram] [data-plant-point] {
            background: var(--adapted-paper); color: var(--adapted-ink); line-height: 1.25; font-size: .875rem;
            padding: .4rem .575rem; text-wrap: balance; min-width: 0;
        }
        [data-lesson-diagram] [data-plant-point][aria-pressed="true"] {
            color: #ffde7a; background: #142342; border-color: #ffbe3f; font-weight: 750;
        }
        .theme-dark [data-lesson-diagram] figcaption strong { color: #99f6e4; }
        .theme-dark [data-lesson-progress] [aria-hidden="true"] > [data-filled] { background: #5eead4; }
        .theme-contrast [data-lesson-diagram] figcaption strong { color: inherit; }
        .theme-contrast [data-lesson-progress] [aria-hidden="true"] > [data-filled] { background: currentColor; }
        .theme-contrast [data-lesson-spread] [data-lesson-term] { text-decoration: underline double; text-underline-offset: .14em; }
        @container reader-toolbar (min-width: 49rem) {
            [data-lesson-spread="illustrated"] { grid-template-columns: minmax(0,1.3fr) minmax(20rem,1fr); gap: clamp(1.5rem, 3vw, 2.5rem); }
        }
        @container lesson-figure (min-width: 20rem) {
            [data-plant-labels]:lang(en) { display: contents; }
            [data-plant-labels]:lang(en) [data-plant-point] {
                position: absolute; max-width: 47%; border-radius: 2rem; min-height: 44px; box-shadow: 0 2px 5px #14234220;
            }
            /* Coordinates follow the artwork, independently of the direction of the page. */
            [data-plant-labels]:lang(en) [data-plant-point="light"] { top: 26.5%; left: 4%; }
            [data-plant-labels]:lang(en) [data-plant-point="air"] { top: 4.5%; right: 4%; }
            [data-plant-labels]:lang(en) [data-plant-point="water"] { bottom: 5%; left: 4%; }
            [data-plant-labels]:lang(en) [data-plant-point="oxygen"] { top: 49%; right: 3%; }
        }
        @container lesson-figure (max-width: 14rem) { [data-plant-labels] { grid-template-columns: minmax(0,1fr); } }
        @media (forced-colors: active) {
            [data-lesson-spread] [data-lesson-term] { text-decoration: underline double; }
            [data-lesson-diagram] [data-plant-point][aria-pressed="true"] { outline: 2px solid Highlight; }
        }
        @media print {
            [data-diagram-panel], [data-lesson-progress], [data-original-lesson-actions] { display: none !important; }
            [data-lesson-spread] { display: block; }
            [data-lesson-spread] [data-original-source] span[hidden] { display: inline !important; }
        }
        [data-reader-toolbar-layout] { container-type: inline-size; container-name: reader-toolbar; }
        [data-reader-mode-buttons] { flex: 1 1 34rem; }
        [data-reader-view-buttons] { flex: 0 1 auto; }
        [data-reader-primary-tools] button { min-width: 0; overflow-wrap: anywhere; }
        [data-reader-primary-tools] button > svg { flex-shrink: 0; }
        [data-reader-metadata]:empty { display: none; }
        [data-original-lesson] [data-reading-card] { padding: clamp(.75rem, 2vw, 1.5rem); }
        [data-original-lesson] :is([data-reader-metadata], [data-original-lesson-heading]) {
            font-size: 1.125rem; line-height: 1.4; overflow-wrap: anywhere;
        }
        [data-original-lesson] [data-reader-metadata] { margin-block-end: .25rem; }
        [data-original-lesson-heading] h3 {
            margin: 0 0 .75rem; font-size: clamp(1.4375rem, 2.2vw, 1.875rem); font-weight: 750;
            color: var(--adapted-ink); line-height: 1.2; letter-spacing: -.02em; text-wrap: balance;
        }
        [data-original-lesson-actions] {
            display: flex; flex-wrap: wrap; gap: .5rem; margin-block: .375rem .75rem;
        }
        [data-original-lesson-actions] > button {
            display: inline-flex; align-items: center; justify-content: center; gap: .375rem;
            font-size: .875rem; line-height: 1.35; padding: .425rem .875rem;
            border-radius: .6875rem; min-height: 46px; max-width: 100%; overflow-wrap: anywhere;
        }
        [data-original-lesson-actions] > button > svg { flex-shrink: 0; }
        [data-original-lesson] [data-diagram-toggle] { min-height: 44px; min-width: 0; padding: .5rem .875rem; font-size: .875rem; border: 1px solid currentColor; border-radius: .625rem; font-weight: 600; }
        @media (min-width: 900px) {
            [data-original-lesson-heading] { display: flex; align-items: center; flex-wrap: wrap; justify-content: space-between; gap: .5rem 1.125rem; margin-bottom: 1rem; }
            [data-original-lesson-heading] h3, [data-original-lesson-actions] { margin-block: 0; }
        }
        @media (max-width: 899px) {
            [data-original-lesson-actions][data-reader-has-guide] { display: grid; grid-template-columns: minmax(0,.9fr) minmax(0,1.1fr) minmax(0,1fr); }
            [data-original-lesson-actions][data-reader-has-guide] > button { padding-inline: .25rem; gap: .25rem; }
        }
        @media (max-width: 21.5rem) {
            [data-original-lesson-actions][data-reader-has-guide] > button > svg { display: none; }
        }
        [data-original-lesson] [data-original-source] { color: var(--adapted-ink); font-weight: 400; line-height: 1.68; }
        /* A focus-only sentence action must stay one pixel wide at rest, even
           when the touch target rules increase ordinary buttons to 44px. */
        [data-adapted-reader] button[data-sentence-read].sr-only:not(:focus) {
            min-width: 0 !important; min-height: 0 !important; width: 1px !important; height: 1px !important;
        }
        [data-original-lesson-heading] [data-original-shortcut] {
            min-height: 44px; max-width: 100%; padding: .5rem .75rem; border: 1px solid currentColor;
            border-radius: .6875rem; font-size: .875rem; line-height: 1.3; font-weight: 650; overflow-wrap: anywhere;
        }
        [data-original-lesson-heading] [data-original-shortcut]:is([aria-pressed="true"], [aria-expanded="true"]) {
            color: #fff; background: #3730a3; box-shadow: inset 0 -3px 0 currentColor;
        }
        [data-original-shortcut-picker] {
            display: flex; flex-wrap: wrap; align-items: center; justify-content: center;
            gap: .25rem .625rem; max-width: 100%; font-size: .875rem; font-weight: 600; line-height: 1.4;
        }
        [data-original-shortcut-picker] select {
            min-width: 0; min-height: 44px; max-width: 100%; padding: .5rem; font: inherit;
            color: inherit; background-color: var(--adapted-paper, transparent); border: 1px solid currentColor; border-radius: .625rem;
        }
        [data-original-shortcut-picker] select:focus-visible { outline: 3px solid currentColor; outline-offset: 2px; }
        [data-original-lesson-actions]:has([data-original-shortcut]) {
            grid-template-columns: repeat(2, minmax(0,1fr));
        }
        /* Word tools temporarily replace Read along. Keep the pinned tool
           and the tools menu in their own row throughout the change. */
        [data-original-lesson-actions]:has([data-original-shortcut]):not(:has([data-guide-toggle], [data-original-exit-focus])) > [data-reader-listen] { grid-column: 1 / -1; }
        @media screen and (max-width: 540px) {
            #allo-resource:has([data-original-lesson], [data-lesson-map="true"]) { padding: .5rem; }
            #allo-resource:has([data-original-lesson]) [data-lesson-map-rail] { margin-block: 0 .5rem; }
            [data-original-lesson] [data-reading-card] { padding: .625rem; }
            [data-original-lesson-heading] h3 { margin-bottom: .5rem; }
            [data-original-lesson-actions] { margin-block: .25rem .5rem; }
        }
        [data-original-lesson] [data-reader-toolbar-layout] [data-reading-mode-status] {
            min-height: 2.75rem; padding-block: .375rem; margin-block: .125rem;
        }
        [data-original-lesson] [data-original-reading-controls] { width: 100%; min-width: 0; }
        [data-original-lesson] [data-reading-version-switch]:empty { display: none; }
        [data-original-lesson] [data-teacher-setup] { margin-top: 1rem; }
        [data-adapted-reader][data-original-lesson] [data-reader-toolbar-layout] [data-reading-mode-status] { min-height: 0; }
        [data-original-lesson] [data-teacher-setup-toggle] { padding: .5rem .75rem; }
        @media (max-width: 540px) {
            [data-original-lesson-actions] { display: grid; grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr); gap: .375rem; }
            [data-original-lesson-actions] > button { min-width: 0; padding-inline: .25rem; text-wrap: balance; }
            [data-original-lesson] [data-original-reading-controls] button { max-width: 100%; overflow-wrap: anywhere; }
        }
        [data-reader-lesson-preview] [data-reading-card] { padding-block: .75rem; }
        /* Emphasize the actions and the reading edge. Separate adjacent panels with a single rule. */
        .theme-contrast #workspace-preview-pane:has([data-lesson-map-rail],[data-lesson-map="true"]) { border-color: #94a3b8 !important; border-width: 1px !important; }
        .theme-contrast #workspace-preview-pane:has([data-lesson-map-rail],[data-lesson-map="true"]) > #allo-resource,
        .theme-contrast #allo-resource > [data-lesson-map-rail] { border: 0 !important; }
        .theme-contrast #workspace-preview-pane > [data-lesson-resource-bar] { border: 0 !important; border-bottom: 1px solid #94a3b8 !important; }
        .theme-contrast #workspace-preview-pane:has([data-lesson-resource-bar]) [data-resource-clarity-footer] { border: 0 !important; border-top: 1px solid #94a3b8 !important; }
        .theme-contrast #workspace-preview-pane:has([data-lesson-resource-bar]) [data-original-lesson] [data-reading-card] { border: 1px solid #94a3b8 !important; border-inline-start: 3px solid #ff0 !important; }
        .theme-contrast #allo-resource [data-lesson-map="true"] :is([data-lesson-map-step],.lm-map-header) { border-color: #94a3b8 !important; border-width: 1px !important; }
        .theme-contrast #allo-resource [data-lesson-map="true"] [data-lesson-map-box]:has([data-lesson-map-next-cue]) { border-inline-start: 4px solid #ff0 !important; }
        .theme-contrast #allo-resource [data-lesson-map-next-cue],.theme-contrast #allo-resource [data-lesson-map-next-cue] * { color:#000 !important; background:#ff0 !important; }
        /* Keep opening a menu from stretching the rail or moving the passage. */
        @media screen and (max-width: 639px) and (orientation:portrait) {
            #allo-resource:has([data-original-lesson]) [data-lesson-map-rail] [role="menu"] {
                position:absolute!important; inset-inline:0!important; inset-block-start:100%!important;
                width:100%!important; max-height:min(23rem,46dvh); overscroll-behavior:contain;
            }
        }
        /* Short, wide lesson windows have room beside the text instead of above it. */
        @media screen and (min-width: 540px) and (max-height: 540px) and (orientation:landscape) {
            #main-content:has([data-lesson-resource-bar]:not([data-lesson-full-page])):has([data-original-lesson]) {
                padding-block: .125rem;
                padding-inline: .5rem;
            }
            #workspace-preview-pane:has([data-original-lesson]) > [data-lesson-resource-bar]:not([data-lesson-full-page]) { padding-block: .25rem; padding-inline: .625rem; }
            #workspace-preview-pane:has([data-original-lesson]) > [data-resource-clarity-footer] { padding-block: .0625rem; }
            #allo-resource:has(> [data-lesson-map-rail]):has([data-original-lesson]) {
                display: grid;
                grid-template-columns: clamp(8.5rem,21vw,11rem) minmax(0,1fr);
                align-items: start;
                align-content: start;
                padding: .375rem;
                gap: .5rem;
            }
            #allo-resource:has([data-original-lesson]) > [data-lesson-map-rail] {
                align-self: start; position:relative; align-items: stretch;
                flex-wrap: wrap; gap: .25rem; padding: .25rem; margin-bottom: 0;
            }
            #allo-resource:has([data-original-lesson]) [data-lesson-map-rail] :is(.lm-rail-navigation,.lm-rail-actions) { display:contents; }
            #allo-resource:has([data-original-lesson]) [data-lesson-map-rail] [data-rail-single] { display:none; }
            #allo-resource:has([data-original-lesson]) [data-lesson-map-rail] :is([data-lesson-map-back],[data-lesson-map-rail-expand]) {
                flex: 1 0 100%; max-width:100%; min-width: 0; overflow-wrap:anywhere; white-space:normal; padding-inline:.25rem; justify-content:center;
            }
            #allo-resource:has([data-original-lesson]) [data-lesson-map-rail] .lm-rail-picker-wrap { position:static; min-width:0; max-width:100%; flex:1 0 100%; }
            #allo-resource:has([data-original-lesson]) [data-lesson-map-rail] .lm-rail-actions>div { position:static; min-width:0; max-width:100%; }
            #allo-resource:has([data-original-lesson]) [data-lesson-map-rail] [data-lesson-map-rail-more] { white-space:normal; max-width:100%; padding-inline:.375rem; overflow-wrap:anywhere; }
            /* A menu below this rail would scroll its trigger out of the reading pane. */
            #allo-resource:has([data-original-lesson]) [data-lesson-map-rail] [role="menu"] {
                position:absolute!important; inset-block-start:0!important; inset-inline-start:calc(100% + .5rem)!important; inset-inline-end:auto!important; margin-block:0;
                width:16rem!important;
                max-width:min(18rem,56vw); max-height:clamp(84px,calc(100dvh - 228px),18rem); overscroll-behavior:contain;
            }
            #allo-resource:has(> [data-lesson-map-rail]) > #screenshot-target:has([data-original-lesson]) {
                margin:0; height:auto; min-width:0; width:100%; grid-column:2;
            }
            #allo-resource [data-original-lesson] > [data-reading-card] { padding: .375rem .625rem; margin-block-start: 0; }
            #allo-resource [data-original-lesson-heading] { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:.25rem .5rem; margin: 0 0 .375rem; }
            #allo-resource [data-original-lesson-heading] h3 { margin:0; font-size:1.25rem; }
            #allo-resource [data-original-lesson-actions] { display:flex; flex-wrap:wrap; min-width:0; gap:.375rem; margin:0; }
            #allo-resource [data-original-lesson-actions] > button { padding-inline:.5rem; min-height:44px; }
            @media (max-width: 799px) {
                body:has([data-lesson-resource-bar]):has([data-original-lesson]) .allo-premium-appbar :is(.allo-premium-brand-name,.allo-compact-help-label) { position:absolute; width:1px; height:1px; clip:rect(0,0,0,0); overflow:hidden; }
            }
            @media (max-width: 639px) {
                #allo-resource [data-original-lesson-heading] h3 { font-size:1.125rem; }
                #allo-resource [data-original-lesson-actions] > button { padding-inline:.25rem; }
                #allo-resource [data-original-lesson-actions] [data-reader-listen] > svg { display:none; }
            }
        }
        /* When the header, lesson tools and footer would squeeze out the text,
           let them scroll with the passage. Use the actual shell height in rem
           so enlarged text and short landscape screens get the same treatment. */
        @media screen {
            [data-activity-notices-inline]:has(#workspace-preview-pane[role="tabpanel"] > [data-lesson-resource-bar]):has(#allo-resource [data-adapted-reader="student"]),
            [data-activity-notices-inline]:has(#workspace-preview-pane > [data-lesson-map-bar="title"][data-lesson-resource-bar]:not([data-lesson-full-page])):has(#allo-resource [data-analysis-view="true"]),
            [data-activity-notices-inline]:has([data-lesson-resource-bar]:not([data-lesson-full-page])):has([data-lesson-map-rail]):has([data-adapted-reader="teacher"]) {
                container: allo-lesson / size;
            }
        }
        /* A narrow reading column can be a wide physical screen with large
           text. Give the report the full line and let long terms wrap. */
        @container allo-lesson (max-width: 32rem) {
            #allo-resource [data-analysis-view="true"] { overflow-wrap: anywhere; }
            #allo-resource [data-analysis-view="true"] .p-5 { padding-inline: clamp(8px, 3cqi, 1.25rem); }
            #allo-resource [data-analysis-view="true"] #analysis-sec-complexity { grid-template-columns: minmax(0, 1fr); }
            #allo-resource [data-analysis-readability] > div:first-child { flex-wrap: wrap; }
        }
        /* Short teacher previews have two toolbars and a lesson footer.
           Let those scroll with questions and vocabulary just as in the reader. */
        @media screen and (max-height: 32rem) {
            [data-activity-notices-inline]:has(#workspace-preview-pane > [data-lesson-map-bar="title"][data-lesson-resource-bar]):has(#allo-resource :is([data-quiz-view="true"], [data-glossary-view="true"])) {
                container: allo-lesson / size;
            }
        }
        /* Top padding on the scrolling pane leaves a strip of moving text
           above the sticky lesson menu. Keep that edge flush with the header. */
        @container allo-lesson (min-width: 640px) {
            #workspace-preview-pane > #allo-resource:where(:has([data-adapted-reader="teacher"])) { padding-block-start: 0; }
        }
        /* At 640px the full header replaces the phone header. With enlarged
           text the resource rail can then fill the remaining reading pane. */
        @container allo-lesson (max-height: 24rem)
            or ((max-width: 17rem) and (max-height: 32rem))
            or ((max-height: 31rem) and (orientation: landscape))
            or ((min-width: 640px) and (max-width: 48rem) and (max-height: 44rem)) {
            header.allo-premium-header[data-header-expanded="false"] { flex: none; padding-inline: 8px; }
            header.allo-premium-header[data-header-expanded="false"] .allo-premium-appbar { padding-block: 4px; gap: 4px; }
            header.allo-premium-header .allo-premium-appbar .allo-premium-compact-cluster { gap: 4px; }
            header.allo-premium-header .allo-premium-appbar .allo-premium-compact-cluster button { padding: 4px 8px; min-height: 44px; }
            header.allo-premium-header .allo-premium-appbar :is(.allo-premium-pii-row, .allo-premium-pii-row *, .allo-premium-compact-cluster button, .allo-premium-compact-cluster span) { line-height: 1.25 !important; }

            [data-activity-notices-inline] > #main-content { flex: none; height: auto !important; overflow: visible; padding: 4px 8px; }
            #main-content #workspace-preview-pane { flex: 1 0 auto; height: auto; min-height: 0; max-width: 100%; min-width: 0; overflow: visible; border-radius: 12px; }
            #workspace-preview-pane > [data-lesson-resource-bar] { flex-wrap: wrap; padding: 6px 8px; gap: 4px; }
            #workspace-preview-pane > [data-lesson-resource-bar] > :first-child:not([data-lesson-map-rail]) { flex: 1 1 8rem; flex-wrap: wrap; gap: 6px; }
            #workspace-preview-pane > [data-lesson-resource-bar] :has(> [data-annotate-toggle]) { margin-inline-start: 0; padding: 2px; gap: 2px; max-width: 100%; }
            #workspace-preview-pane > [data-lesson-resource-bar] :has(> [data-annotate-toggle]) > button { flex: none; white-space: nowrap; padding: 6px; min-height: 44px; line-height: 1.25 !important; }
            #workspace-preview-pane > [data-lesson-resource-bar] > :last-child { margin-inline-start: auto; gap: 4px; }
            #workspace-preview-pane > [data-lesson-resource-bar] #alloflow-resource-heading { white-space: normal; overflow-wrap: anywhere; line-height: 1.24 !important; }
            #workspace-preview-pane > [data-lesson-resource-bar] :is([data-output-documents-toggle], [data-lesson-tools-slot] button) { min-height: 44px; padding: 5px; }
            #workspace-preview-pane > [data-resource-clarity-footer] { padding: 3px 6px; }
            #workspace-preview-pane > #allo-resource { flex: none; min-height: 0; overflow: visible; padding: 6px; }
            #workspace-preview-pane > #allo-resource > [data-lesson-map-rail] { position: relative; top: auto; gap: 6px; padding: 6px; margin-block-end: 8px; }
            #workspace-preview-pane #allo-resource [data-lesson-map-rail] :is(button, button span) { line-height: 1.25 !important; }
            #workspace-preview-pane #allo-resource [data-lesson-map-rail] :is([data-lesson-map-rail-prev], [data-lesson-map-rail-next], [data-lesson-map-rail-collapse], [data-lesson-map-rail-more], [data-lesson-map-rail-picker], [data-lesson-map-back]) {
                padding: 6px 8px; min-height: 44px; min-width: 44px; height: auto;
            }
            #workspace-preview-pane #allo-resource [data-reading-card] { margin-block-start: 0; }

            /* The student preview has its own workspace tabs above the reader. */
            #main-content > nav:has(#workspace-tab-preview) { padding: 4px; margin-block-end: 6px; }
            #main-content > nav:has(#workspace-tab-preview) [role="tablist"] { width: 100%; display: flex; flex-wrap: wrap; }
            #main-content > nav:has(#workspace-tab-preview) [role="tab"] { flex: 1 1 auto; min-height: 44px; padding: 4px 8px; line-height: 1.25 !important; overflow-wrap: anywhere; }
            #workspace-preview-pane #allo-resource [data-adapted-reader="student"] > [data-reading-card] { padding: 8px; }
            #workspace-preview-pane [data-adapted-reader="student"] [data-reader-metadata] h4 { font-size: clamp(1rem, 10.4cqi, 1.25rem); line-height: 1.25 !important; text-wrap: balance; overflow-wrap: anywhere; }

            /* The measured avatar now travels with the header, including after rotation. */
            [data-lesson-voice-slot] { --allo-voice-on-page: 1; }
            [data-allobot-lesson-rest]:not([data-allobot-stem-rest]) { position: absolute; }

            @container allo-lesson (max-width: 29rem) {
                #workspace-preview-pane > #allo-resource:has([data-original-lesson]) { display: block; }
                #workspace-preview-pane > #allo-resource [data-lesson-map-rail] :is([data-lesson-map-back], [data-lesson-map-rail-expand]) { flex: 1 1 auto; }
                #workspace-preview-pane #allo-resource [data-lesson-map-rail] :is(.lm-rail-picker-wrap, .lm-rail-actions > div) { position: static; }
                #workspace-preview-pane #allo-resource [data-lesson-map-rail] [role="menu"] {
                    position: absolute !important; inset-inline: 0 !important; inset-block-start: 100% !important;
                    width: 100% !important; max-width: 100%; max-height: 68dvh; overscroll-behavior: contain;
                }
                #workspace-preview-pane #allo-resource [data-lesson-map-rail] [role="menuitem"] .truncate { white-space: normal; overflow-wrap: anywhere; }
            }
        }
        [data-reader-lesson-preview] [data-reader-metadata] { margin-block-end: .5rem; }
        [data-reader-lesson-preview] [data-reader-metadata] > div { row-gap: .125rem; }
        [data-reader-lesson-preview] [data-teacher-setup-toggle] { padding: .375rem .625rem; gap: .5rem; }
        [data-reader-lesson-preview] [data-teacher-setup-attention] { margin-block-start: .125rem; line-height: 1.4; }
        [data-reader-lesson-preview] [data-reader-passage-actions] { margin-block: .5rem; gap: .375rem; }
        [data-reader-lesson-preview] [data-reader-passage-actions] > button { min-height: 44px; }
        [data-adapted-reader] :is([data-section-prompts-area], [data-section-prompts]) { overflow-wrap: anywhere; }
        [data-adapted-reader] :is([data-section-prompts-toggle], [data-section-prompts] button) {
            max-inline-size: 100%; white-space: normal; overflow-wrap: anywhere;
        }
        [data-adapted-reader] [data-section-prompts] select {
            white-space: normal; overflow-wrap: anywhere; text-align: start; padding-block: .25rem;
        }
        /* Wrap choices as well as the selected sentence where the browser supports it.
           Keep the native select and override the global form arrow only in that case. */
        @supports (appearance: base-select) and selector(select::picker(select)) {
            [data-adapted-reader] [data-section-prompts] select,
            [data-adapted-reader] [data-section-prompts] select::picker(select) { appearance: base-select !important; }
            [data-adapted-reader] [data-section-prompts] select {
                background-image: none !important; padding-inline: .375rem !important; align-items: center; gap: .375rem;
            }
            [data-adapted-reader] [data-section-prompts] select::picker(select) {
                inline-size: anchor-size(width); max-inline-size: calc(100vw - 16px); max-block-size: 60dvh; overflow-y: auto;
                color: inherit; background: inherit; border: 1px solid currentColor; border-radius: .375rem;
            }
            [data-adapted-reader] [data-section-prompts] option {
                white-space: normal; overflow-wrap: anywhere; padding: .375rem; min-block-size: 44px; font: inherit;
            }
            [data-adapted-reader] [data-section-prompts] option:focus-visible { outline: 2px solid currentColor; outline-offset: -4px; }
        }
        [data-reader-mode-toggle] { display: none; }
        @media (max-width: 540px) {
            [data-adapted-reader] [data-section-prompts] { padding-inline: min(.75rem, 10px); }
            :is([data-reader-lesson-preview], [data-adapted-reader="student"]) [data-reader-passage-actions] {
                margin-block: .5rem; gap: .25rem; align-items: stretch;
            }
            :is([data-reader-lesson-preview], [data-adapted-reader="student"]) [data-reader-passage-actions] > button {
                flex: 1 1 max(27%, 4.5rem); min-width: 44px; min-height: 44px; justify-content: center; padding: .25rem; gap: .25rem;
                overflow-wrap: anywhere; text-wrap: balance;
            }
            :is([data-reader-lesson-preview], [data-adapted-reader="student"]) [data-reader-passage-actions] > [data-reader-listen] {
                flex: 0 1 max-content; padding-inline: .375rem;
            }
            :is([data-reader-lesson-preview], [data-adapted-reader="student"]) [data-reader-passage-actions] > [data-reader-listen-along] { flex-grow: 2; }
            :is([data-reader-lesson-preview], [data-adapted-reader="student"]) [data-reader-passage-actions] [data-reader-listen-along] svg { display: none; }
            :is([data-reader-lesson-preview], [data-adapted-reader="student"]) [data-reader-passage-actions] [data-reader-listen] svg { flex-shrink: 0; }
            [data-adapted-reader="student"] [data-simplified-reading-body] [data-student-role-note] { margin-block: .375rem; }
        }
        /* Touch instructions omit the extra line of keyboard shortcuts. Keep
           a common reserve across modes and let longer translations grow. */
        @media (max-width: 540px) and (pointer: coarse) {
            [data-adapted-reader="student"]:has([data-reader-passage-actions]) [data-reader-toolbar-layout] [data-reading-mode-status]:not(.sr-only) {
                min-height: 5rem; padding: .25rem .375rem; line-height: 1.45;
            }
        }
        @media (max-width: 375px) {
            [data-reader-lesson-preview] [data-reading-card] {
                /* Reclaim only existing side gutters when the reader is inset. */
                margin-inline: clamp(-.5rem, 50% - 50vw, 0px); margin-block-start: .5rem; padding: .5rem;
            }
            [data-reader-lesson-preview] [data-teacher-setup-toggle] > svg:first-child,
            [data-reader-lesson-preview] [data-reader-listen] svg { display: none; }
            [data-reader-lesson-preview] [data-reader-passage-actions] { margin-block: .25rem; }
            [data-reader-lesson-preview] [data-reader-metadata] { margin-bottom: .25rem; }
            [data-reader-lesson-preview] [data-reader-metadata] > div { row-gap: 0; }
        }
        @container reader-toolbar (max-width: 48rem) {
            [data-reader-primary-tools] { flex-direction: column; }
            [data-reader-mode-buttons], [data-reader-view-buttons] { width: 100%; flex: none; }
            [data-reader-view-buttons] { justify-content: flex-end; border-top: 1px solid var(--allo-rt-border, #e2e8f0); padding-top: 0.5rem; }
        }
        @container reader-toolbar (max-width: 480px) {
            [data-adapted-reader] [data-reader-toolbar-layout] [data-reading-mode-status] { min-height: 7rem; }
            /* Use the width of the reader pane, including split and zoomed layouts.
               Preserve button order and leave every reading action in sight. */
            [data-adapted-reader]:not([data-reader-student-focus]) [data-reader-primary-tools] {
                display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); align-items: stretch;
                padding: .25rem; gap: .25rem;
            }
            [data-adapted-reader]:not([data-reader-student-focus]) :is([data-reader-mode-buttons], [data-reader-view-buttons]) { display: contents; }
            [data-adapted-reader]:not([data-reader-student-focus]) [data-reader-primary-tools] button {
                min-height: 44px; padding: .25rem .125rem; gap: .125rem; line-height: 1.25;
                white-space: normal; font-size: .8125rem; flex-wrap: wrap;
            }
            [data-adapted-reader]:not([data-reader-student-focus]) [data-reading-mode] > svg:first-child { display: none; }
            [data-adapted-reader]:not([data-reader-student-focus]) [data-reader-practice] > svg { margin-inline: 0; }
            [data-reader-view-buttons] { flex: none; width: auto; flex-wrap: nowrap; border-top: 0; padding-top: 0; }
            [data-reader-view-buttons] [data-reader-tool-label] { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
            [data-reader-primary-tools] button { justify-content: center; padding-inline: 0.5rem; }
            [data-reader-view-buttons] button { gap: 0.25rem; }
            [data-reader-view-buttons] button > [aria-hidden="true"] { flex-shrink: 0; white-space: nowrap; }
            /* Focus is the student starting view. Do not strand word help or
               the way back beyond a horizontal scroll area. */
            [data-reader-student-focus] [data-reader-primary-tools] { flex-direction: column; gap: .25rem; }
            [data-reader-student-focus] [data-reader-mode-buttons] {
                display: grid; grid-template-columns: repeat(2, minmax(0, 1fr));
                width: 100%; flex: none; overflow: visible; padding: 0; align-items: stretch;
            }
            [data-reader-student-focus] [data-reader-mode-buttons] > * { white-space: normal; }
            [data-reader-student-focus] [data-reader-view-buttons] {
                width: 100%; flex-wrap: wrap; justify-content: space-between;
            }
            [data-reader-student-focus] [data-reader-view-buttons] button { min-inline-size: 44px; }
            [data-reader-student-focus] [data-reader-focus-view] { flex: 1; }
            [data-reader-student-focus] [data-reader-focus-view] [data-reader-tool-label] {
                position: static; width: auto; height: auto; overflow: visible; clip: auto; white-space: normal;
            }
            [data-reader-student-focus] [data-reader-toolbar-layout] [data-reading-mode-status].sr-only { min-height: 0; }
        }
        @container reader-toolbar (max-width: 360px) {
            [data-reader-student-focus] [data-reader-mode-buttons] button > svg:first-child { display: none; }
        }
        /* When enlarged labels no longer fit between both icons, keep the
           two icon buttons together and give Exit a full column. */
        @container reader-toolbar (max-width: 15rem) {
            [data-reader-student-focus] [data-reader-mode-buttons] {
                grid-template-columns: repeat(auto-fit, minmax(min(100%, 6.25rem), 1fr));
            }
            [data-reader-student-focus] [data-reader-mode-buttons] button {
                min-height: 44px; padding: 6px 4px; line-height: 1.35; text-wrap: balance;
            }
            [data-reader-student-focus] [data-reader-view-buttons] {
                display: grid; grid-template-columns: max(44px, 2rem) minmax(0, 1fr); gap: 4px;
            }
            [data-reader-student-focus] [data-reader-view-buttons] button {
                padding: 6px 4px; min-height: 44px; align-self: stretch; line-height: 1.3; text-wrap: balance;
            }
            [data-reader-student-focus] [data-reader-focus-view] { grid-column: 2; grid-row: 1 / span 2; }
            [data-reader-student-focus] :is([data-reader-focus-view], [data-reader-display]) > svg { display: none; }
        }
        @container reader-toolbar (max-width: 18rem) {
            [data-adapted-reader]:not([data-reader-student-focus]) [data-reader-primary-tools] { grid-template-columns: repeat(3, minmax(0, 1fr)); }
        }
        @container reader-toolbar (max-width: 13.5rem) {
            [data-adapted-reader]:not([data-reader-student-focus]) [data-reader-primary-tools] { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        }
        /* The single-version reader opens on the text. Word modes and
           practice expand inline. Keep Listen, Exit and display controls
           available, even when the on-screen keyboard shortens the pane. */
        @container reader-toolbar (max-width: 54rem) {
            [data-reader-quick-tools] [data-reader-mode-toggle] {
                display: inline-flex; align-items: center; justify-content: center; gap: 4px;
                min-height: 44px;
            }
            [data-reader-quick-tools] [data-reader-mode-buttons] {
                display: grid; gap: 4px; width: 100%; align-items: stretch;
                grid-template-columns: repeat(auto-fit, minmax(min(100%, 6.75rem), 1fr));
            }
            [data-reader-quick-tools] [data-reader-primary-tools] {
                gap: 4px; padding: 4px; flex-direction: column;
            }
            [data-reader-quick-tools] [data-reader-primary-tools] button {
                min-height: 44px; padding: 6px 4px; text-wrap: balance;
            }
            [data-reader-quick-tools] [data-reader-toolbar-layout] [data-reading-mode-status] {
                min-height: 0; padding: 4px; margin-block: 0; line-height: 1.45;
            }
            [data-reader-quick-tools] [data-reader-modes-folded] :is([data-reader-mode-buttons], [data-reader-idle-hint]) { display: none; }
            [data-reader-quick-tools] [data-reader-modes-folded] [data-reader-primary-tools] {
                display: grid; grid-template-columns: 1fr auto 1fr auto; align-items: stretch;
            }
            [data-reader-quick-tools] [data-reader-modes-folded] [data-reader-view-buttons] { display: contents; }
            [data-reader-quick-tools] [data-reader-view-buttons] button { min-width: 44px; }
        }
        /* When text is enlarged, label width determines the icon layout
           even on a phone held sideways. Keep accessible names intact. */
        @container reader-toolbar (max-width: 44rem) {
            [data-reader-quick-tools] [data-reader-view-buttons] :is([data-reader-display], [data-help-key="simplified_immersive_reader"]) [data-reader-tool-label] {
                position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap;
            }
            [data-reader-quick-tools] [data-reader-view-buttons] button { gap: 4px; }
            [data-reader-quick-tools] [data-reader-modes-folded] [data-reader-primary-tools] {
                grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr) auto;
            }
            [data-reader-quick-tools] [data-reader-display] > svg { display: none; }
        }
        @container reader-toolbar (max-width: 22rem) {
            [data-reader-quick-tools] [data-reader-modes-folded] [data-reader-primary-tools] {
                grid-template-columns: minmax(0, 1fr) max(44px, 1.5rem);
            }
            [data-reader-quick-tools] [data-reader-modes-folded] [data-reader-focus-view] { grid-area: auto; }
        }
        @media (max-width: 880px), (max-height: 480px) {
            [data-reader-quick-tools] [data-reader-passage-actions] > button,
            [data-reader-quick-tools] [data-reader-primary-tools] button,
            [data-reader-quick-tools] [data-reader-primary-tools] button [data-reader-tool-label] { line-height: 1.3 !important; }
            [data-reader-quick-tools] [data-reader-tools-row] { margin-block-end: 6px; }
            [data-reader-quick-tools] [data-reader-passage-actions] {
                margin-block: 6px; gap: 4px; align-items: stretch;
            }
            [data-reader-quick-tools][data-adapted-reader] [data-reader-passage-actions] > button {
                flex: 1 1 max(6rem, 25% - 4px); min-width: 44px; min-height: 44px;
                gap: 4px; padding: 6px 4px; justify-content: center;
                text-wrap: balance; overflow-wrap: anywhere;
            }
            [data-reader-quick-tools] [data-reader-passage-actions] > button > svg { flex-shrink: 0; }
            [data-reader-quick-tools] [data-student-role-note] { margin-block: 4px; }
        }
        @media (max-width: 540px) {
            [data-reader-quick-tools][data-adapted-reader] [data-reader-passage-actions] > button { flex-basis: max(6rem, 50% - 4px); }
        }
        /* In a teacher's Lesson Map preview, leave the view controls directly
           available. The mode list expands in place and keeps its tab order. */
        @container reader-toolbar (max-width: 58rem) {
            [data-reader-lesson-preview] [data-reader-mode-toggle] {
                display: inline-flex; min-height: 44px; align-items: center; justify-content: center;
                grid-column: 1 / -1; flex: 1 1 100%; gap: .25rem;
            }
            [data-reader-lesson-preview] [data-reader-view-buttons] button { min-width: 44px; }
            [data-reader-lesson-preview] [data-reader-modes-folded] [data-reader-primary-tools] {
                display: flex; flex-flow: row wrap; align-items: center; padding: .25rem; gap: .25rem;
            }
            [data-reader-lesson-preview] [data-reader-modes-folded] [data-reader-mode-toggle] { flex-basis: 4rem; }
            [data-reader-lesson-preview] [data-reader-modes-folded] [data-reader-mode-buttons],
            [data-reader-lesson-preview] [data-reader-modes-folded] [data-reader-idle-hint] { display: none; }
            [data-reader-lesson-preview] [data-reader-modes-folded] [data-reader-view-buttons] { display: contents; }
        }
        /* At large text sizes give translated mode names the full row.
           Keep the icon controls together below the mode picker. */
        @container reader-toolbar (max-width: 12rem) {
            [data-reader-lesson-preview] [data-reader-modes-folded] [data-reader-mode-toggle] { flex-basis: 100%; }
            [data-reader-lesson-preview] [data-reader-mode-buttons] > button { grid-column: 1 / -1; }
            [data-reader-lesson-preview]:not([data-reader-student-focus]) [data-reader-view-buttons] {
                display: flex; grid-column: 1 / -1; width: 100%; flex-wrap: wrap; align-items: stretch;
            }
            [data-reader-lesson-preview] [data-reader-view-buttons] button { flex: 1 0 auto; }
        }
        /* Portaled glossary tooltips follow the active reading theme or app theme
           with crisp borders and WCAG AA/AAA contrast across every palette. */
        [data-glossary-tooltip="true"][data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) {
            background-color: var(--allo-rt-surface-raised, #ffffff) !important;
            color: var(--allo-rt-fg, #1e293b) !important;
            border-color: var(--allo-rt-border, #c7d2fe) !important;
            border-top-color: var(--allo-rt-link, #4f46e5) !important;
        }
        [data-glossary-tooltip="true"][data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-tooltip-title="true"] {
            color: var(--allo-rt-link, #312e81) !important;
            border-bottom-color: var(--allo-rt-border, #e0e7ff) !important;
        }
        [data-glossary-tooltip="true"][data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-tooltip-pos="true"] {
            background-color: var(--allo-rt-surface, #fff3e8) !important;
            color: var(--allo-rt-fg, #1e293b) !important;
            border-color: var(--allo-rt-border, #c7d2fe) !important;
        }
        [data-glossary-tooltip="true"][data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-tooltip-body="true"] {
            color: var(--allo-rt-fg, #1e293b) !important;
        }
        [data-glossary-tooltip="true"][data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-tooltip-example="true"] {
            color: var(--allo-rt-muted, var(--allo-rt-fg, #334155)) !important;
            border-inline-start-color: var(--allo-rt-border, #c7d2fe) !important;
        }
        [data-glossary-tooltip="true"][data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-tooltip-translation="true"] {
            color: var(--allo-rt-muted, #3730a3) !important;
            border-top-color: var(--allo-rt-border, #e0e7ff) !important;
        }
        [data-glossary-tooltip="true"][data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-tooltip-headword="true"] {
            color: var(--allo-rt-fg, #1e293b) !important;
        }
        :is(.theme-dark [data-glossary-tooltip="true"]:not([data-reading-theme]), [data-glossary-tooltip="true"][data-glossary-dark="true"]:not([data-reading-theme]), [data-glossary-tooltip="true"][data-glossary-app-theme="dark"]:not([data-reading-theme])) {
            background-color: #1e293b !important;
            color: #f8fafc !important;
            border-color: #475569 !important;
            border-top-color: #818cf8 !important;
        }
        :is(.theme-dark [data-glossary-tooltip="true"]:not([data-reading-theme]), [data-glossary-tooltip="true"][data-glossary-dark="true"]:not([data-reading-theme]), [data-glossary-tooltip="true"][data-glossary-app-theme="dark"]:not([data-reading-theme])) [data-glossary-tooltip-title="true"] {
            color: #fde047 !important;
            border-bottom-color: #475569 !important;
        }
        :is(.theme-dark [data-glossary-tooltip="true"]:not([data-reading-theme]), [data-glossary-tooltip="true"][data-glossary-dark="true"]:not([data-reading-theme]), [data-glossary-tooltip="true"][data-glossary-app-theme="dark"]:not([data-reading-theme])) [data-glossary-tooltip-pos="true"] {
            background-color: #0f172a !important;
            color: #93c5fd !important;
            border-color: #3b82f6 !important;
        }
        :is(.theme-dark [data-glossary-tooltip="true"]:not([data-reading-theme]), [data-glossary-tooltip="true"][data-glossary-dark="true"]:not([data-reading-theme]), [data-glossary-tooltip="true"][data-glossary-app-theme="dark"]:not([data-reading-theme])) [data-glossary-tooltip-body="true"] {
            color: #f8fafc !important;
        }
        :is(.theme-dark [data-glossary-tooltip="true"]:not([data-reading-theme]), [data-glossary-tooltip="true"][data-glossary-dark="true"]:not([data-reading-theme]), [data-glossary-tooltip="true"][data-glossary-app-theme="dark"]:not([data-reading-theme])) [data-glossary-tooltip-example="true"] {
            color: #e2e8f0 !important;
            border-inline-start-color: #64748b !important;
        }
        :is(.theme-dark [data-glossary-tooltip="true"]:not([data-reading-theme]), [data-glossary-tooltip="true"][data-glossary-dark="true"]:not([data-reading-theme]), [data-glossary-tooltip="true"][data-glossary-app-theme="dark"]:not([data-reading-theme])) [data-glossary-tooltip-translation="true"] {
            color: #c7d2fe !important;
            border-top-color: #475569 !important;
        }
        :is(.theme-dark [data-glossary-tooltip="true"]:not([data-reading-theme]), [data-glossary-tooltip="true"][data-glossary-dark="true"]:not([data-reading-theme]), [data-glossary-tooltip="true"][data-glossary-app-theme="dark"]:not([data-reading-theme])) [data-glossary-tooltip-headword="true"] {
            color: #f8fafc !important;
        }
        .theme-contrast [data-glossary-tooltip="true"]:not([data-reading-theme]),
        [data-glossary-tooltip="true"][data-glossary-app-theme="contrast"]:not([data-reading-theme]),
        [data-glossary-tooltip="true"][data-reading-theme="highContrast"] {
            background-color: #000000 !important;
            color: #ffffff !important;
            border-color: #ffff00 !important;
            border-top-color: #ffff00 !important;
        }
        .theme-contrast [data-glossary-tooltip="true"]:not([data-reading-theme]) [data-glossary-tooltip-title="true"],
        [data-glossary-tooltip="true"][data-glossary-app-theme="contrast"]:not([data-reading-theme]) [data-glossary-tooltip-title="true"],
        [data-glossary-tooltip="true"][data-reading-theme="highContrast"] [data-glossary-tooltip-title="true"] {
            color: #ffff00 !important;
            border-bottom-color: #ffff00 !important;
        }
        .theme-contrast [data-glossary-tooltip="true"]:not([data-reading-theme]) [data-glossary-tooltip-pos="true"],
        [data-glossary-tooltip="true"][data-glossary-app-theme="contrast"]:not([data-reading-theme]) [data-glossary-tooltip-pos="true"],
        [data-glossary-tooltip="true"][data-reading-theme="highContrast"] [data-glossary-tooltip-pos="true"] {
            background-color: #ffff00 !important;
            color: #000000 !important;
            border-color: #ffff00 !important;
        }
        .theme-contrast [data-glossary-tooltip="true"]:not([data-reading-theme]) [data-glossary-tooltip-body="true"],
        [data-glossary-tooltip="true"][data-glossary-app-theme="contrast"]:not([data-reading-theme]) [data-glossary-tooltip-body="true"],
        [data-glossary-tooltip="true"][data-reading-theme="highContrast"] [data-glossary-tooltip-body="true"],
        .theme-contrast [data-glossary-tooltip="true"]:not([data-reading-theme]) [data-glossary-tooltip-example="true"],
        [data-glossary-tooltip="true"][data-glossary-app-theme="contrast"]:not([data-reading-theme]) [data-glossary-tooltip-example="true"],
        [data-glossary-tooltip="true"][data-reading-theme="highContrast"] [data-glossary-tooltip-example="true"] {
            color: #ffffff !important;
            border-inline-start-color: #ffff00 !important;
        }
        .theme-contrast [data-glossary-tooltip="true"]:not([data-reading-theme]) [data-glossary-tooltip-translation="true"],
        [data-glossary-tooltip="true"][data-glossary-app-theme="contrast"]:not([data-reading-theme]) [data-glossary-tooltip-translation="true"],
        [data-glossary-tooltip="true"][data-reading-theme="highContrast"] [data-glossary-tooltip-translation="true"] {
            color: #00ffff !important;
            border-top-color: #ffff00 !important;
        }
        .theme-contrast [data-glossary-tooltip="true"]:not([data-reading-theme]) [data-glossary-tooltip-headword="true"],
        [data-glossary-tooltip="true"][data-glossary-app-theme="contrast"]:not([data-reading-theme]) [data-glossary-tooltip-headword="true"],
        [data-glossary-tooltip="true"][data-reading-theme="highContrast"] [data-glossary-tooltip-headword="true"] {
            color: #ffff00 !important;
        }
        /* Word-help and lookup popups opened inside Immersive Reader scale
           proportionally with the Immersive text-size slider (--allo-popup-fs). */
        [data-immersive-scaled-popup="true"] { font-size: var(--allo-popup-fs, 1rem); }
        [data-immersive-scaled-popup="true"] .text-xs { font-size: 0.78em; line-height: 1.4; }
        [data-immersive-scaled-popup="true"] .text-sm { font-size: 0.9em; line-height: 1.45; }
        [data-immersive-scaled-popup="true"] .text-base { font-size: 1em; line-height: 1.55; }
        [data-immersive-scaled-popup="true"] .text-lg { font-size: 1.18em; line-height: 1.35; }
        [data-immersive-scaled-popup="true"] .text-2xl { font-size: 1.4em; line-height: 1.25; }
        @media (forced-colors: active) {
            [data-glossary-tooltip="true"] {
                background-color: Canvas !important;
                color: CanvasText !important;
                border: 2px solid CanvasText !important;
                forced-color-adjust: none;
            }
            [data-glossary-tooltip="true"] :is([data-glossary-tooltip-title="true"], [data-glossary-tooltip-body="true"], [data-glossary-tooltip-translation="true"]) {
                color: CanvasText !important;
                border-color: CanvasText !important;
            }
        }
        /* One banner height in every mode (2 lines; 5 on phones), so switching
           Read / Word meaning / Word sounds never moves the passage. */
        [data-adapted-reader] [data-reading-mode-status] { min-height: 3.75rem; display: flex; flex-wrap: wrap; align-items: center; justify-content: center; column-gap: 0.25rem; }
        @media (max-width: 639px) { [data-adapted-reader] [data-reading-mode-status] { min-height: 7rem; } }
        [data-reader-student-focus] [data-reading-mode-status].sr-only { min-height: 0; }
        [data-reader-lesson-preview] [data-reader-toolbar-layout] [data-reading-mode-status] {
            min-height: calc(2lh + .5rem + 4px); margin-block: 0; padding: .25rem .375rem; line-height: 1.4;
        }
        @media screen and (forced-colors: active) {
            .allo-docsuite [data-reading-theme]:not([data-reading-theme=""]) [data-adapted-reader] [data-reading-outline] > ol > li > button[aria-current="location"] {
                background-color: Highlight !important;
                color: HighlightText !important;
                forced-color-adjust: none;
            }
            .allo-docsuite [data-reading-theme] [data-adapted-reader] [data-reading-outline] > ol > li > button:focus-visible {
                outline-color: Highlight !important;
            }
        }
        @media (forced-colors: active) {
            [data-adapted-reader] {
                --adapted-ink: HighlightText;
                --adapted-paper: Canvas;
                --adapted-surface: Canvas;
                --adapted-highlight: Highlight;
                --adapted-focus: Highlight;
            }
            .allo-docsuite [data-reading-theme] [data-adapted-reader] :is([data-reading-passage], [data-compare-version]) :is(:is([data-reading-sentence], [data-reading-word], [data-exact-word], [data-exact-sentence], .allo-glossary-term)[role="button"], [data-reading-sentence][title]):is(:hover, :focus-visible, [aria-current="true"]) {
                background-color: Highlight !important;
                color: HighlightText !important;
                forced-color-adjust: none;
            }
            .allo-docsuite [data-reading-theme] [data-adapted-reader] [data-reading-passage]:focus-visible,
            .allo-docsuite [data-reading-theme] [data-adapted-reader] :is([data-reading-passage], [data-compare-version]) :is(:is([data-reading-sentence], [data-reading-word], [data-exact-word], [data-exact-sentence], .allo-glossary-term)[role="button"], [data-reading-sentence][title]):focus-visible {
                outline-color: Highlight !important;
            }
            .allo-docsuite [data-reading-theme] [data-adapted-reader] [data-reading-passage][data-paragraph-focus="true"] [data-reading-paragraph][data-reading-focused="true"] {
                background-color: Canvas !important;
                color: CanvasText !important;
                border-color: Highlight !important;
            }
        }
        /* Reading tints are a screen comfort aid, not printable ink. Print uses
           a deterministic black-on-white palette so dark/high-contrast lessons
           never become solid pages and app-shell utility colors cannot reduce
           text legibility. Images, SVGs, and canvas output remain untouched. */
        @media print {
            .allo-docsuite [data-reading-theme] [data-adapted-reader] :is([data-reading-passage], [data-compare-version]) :is(:is([data-reading-sentence], [data-reading-word], [data-exact-word], [data-exact-sentence], .allo-glossary-term)[role="button"], [data-reading-sentence][title]) {
                background: transparent !important;
                color: #000000 !important;
                border: 0 !important;
                box-shadow: none !important;
            }
            [data-reading-theme] {
                --allo-rt-fg: #000000;
                --allo-rt-bg: #ffffff;
                --allo-rt-hl: #d9d9d9;
                --allo-rt-ok: #000000;
                --allo-rt-err: #000000;
                --allo-rt-link: #000000;
                --allo-rt-surface: #ffffff;
                --allo-rt-surface-raised: #ffffff;
                --allo-rt-surface-muted: #f2f2f2;
                --allo-rt-surface-hover: #f2f2f2;
                --allo-rt-border: #555555;
                --allo-rt-muted: #333333;
                --allo-rt-control: #ffffff;
                --allo-rt-focus: #000000;
                background-color: #ffffff !important;
                color: #000000 !important;
                color-scheme: light !important;
                box-shadow: none !important;
                -webkit-print-color-adjust: economy;
                print-color-adjust: economy;
            }
            [data-reading-theme] :where(*) {
                color: #000000 !important;
                text-shadow: none !important;
            }
            [data-reading-theme] :is(h1, h2, h3, h4, h5, h6, p, li, td, th, label, legend, figcaption, blockquote, dt, dd, small, strong, em, code, pre, span, div) {
                color: #000000 !important;
            }
            :is(.theme-light, .theme-dark, .theme-contrast) .allo-docsuite [data-reading-theme] :where(*) {
                color: #000000 !important;
            }
            [data-reading-theme] :where([class*="bg-"], [class*="from-"], [class*="via-"], [class*="to-"]) {
                background-color: transparent !important;
                background-image: none !important;
            }
            [data-reading-theme] :where(a, .allo-glossary-term) {
                color: #000000 !important;
                text-decoration: underline !important;
            }
            [data-reading-theme] :where(mark, .allo-rt-highlight) {
                background-color: #d9d9d9 !important;
                color: #000000 !important;
            }
            [data-reading-theme] :where(button, input, textarea, select, option, pre, code, table, th, td, blockquote, details) {
                background-color: #ffffff !important;
                color: #000000 !important;
                border-color: #555555 !important;
                box-shadow: none !important;
            }
        }
      `}</style>
      {/* Custom chart paper and inline marker surfaces are outside utility remaps. */}
      <style>{`
        @media screen {
          .theme-dark .ac-root { --allo-ac-paper: #0f172a; --allo-ac-surface: #1e293b; --allo-ac-fg: #e2e8f0; --allo-ac-border: #94a3b8; }
          .theme-contrast .ac-root { --allo-ac-paper: #000000; --allo-ac-surface: #000000; --allo-ac-fg: #ffff00; --allo-ac-border: #ffff00; }
          [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) .ac-root {
            --allo-ac-paper: var(--allo-rt-bg);
            --allo-ac-surface: var(--allo-rt-surface);
            --allo-ac-fg: var(--allo-rt-fg);
            --allo-ac-border: var(--allo-rt-border);
          }
          :is(.theme-dark .ac-root, .theme-contrast .ac-root, [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) .ac-root) .ac-paper {
            background: var(--allo-ac-paper) !important;
            color: var(--allo-ac-fg) !important;
            border-color: var(--allo-ac-border) !important;
            box-shadow: none !important;
          }
          :is(.theme-dark .ac-root, .theme-contrast .ac-root, [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) .ac-root) :is(.ac-section, .ac-icon-slot) {
            background: var(--allo-ac-surface) !important;
            color: var(--allo-ac-fg) !important;
            border-color: var(--allo-ac-border) !important;
            box-shadow: none !important;
          }
          :is(.theme-dark .ac-root, .theme-contrast .ac-root, [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) .ac-root) :is(.ac-title, .ac-section-label, .ac-bullets span, .ac-bullets input, .ac-icon-slot span) {
            color: var(--allo-ac-fg) !important;
          }
          :is(.theme-dark .ac-root, .theme-contrast .ac-root, [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) .ac-root) .ac-section .ac-marker-btn {
            background: var(--allo-ac-paper) !important;
            color: var(--allo-ac-fg) !important;
            border-color: var(--allo-ac-border) !important;
          }
          .theme-dark .allo-docsuite .text-slate-950 {
            color: #f8fafc !important;
          }
          .theme-contrast [data-allo-qr-preserve="true"],
          .theme-contrast [data-allo-qr-preserve="true"] svg {
            background: #ffffff !important;
            background-color: #ffffff !important;
            color: #000000 !important;
            filter: none !important;
            forced-color-adjust: none !important;
          }
          .theme-contrast [data-allo-qr-preserve="true"] path,
          .theme-contrast [data-allo-qr-preserve="true"] rect[fill="#000"],
          .theme-contrast [data-allo-qr-preserve="true"] rect[fill="#000000"],
          .theme-contrast [data-allo-qr-preserve="true"] rect[fill="black"] {
            fill: #000000 !important;
          }
        }
      `}</style>
      {/* RTL layout and bidi support for Arabic, Hebrew, Farsi, Dari, Urdu, and Pashto UI locales */}
      <style data-allo-rtl="v1">{`
        [dir="rtl"] .text-left {
          text-align: right;
        }
        [dir="rtl"] .text-right {
          text-align: left;
        }
        [dir="rtl"] .border-l-2:not(.border-r-2):not(.border-r-4):not(.border-r) {
          border-left-width: 0;
          border-right-width: 2px;
        }
        [dir="rtl"] .border-l-4:not(.border-r-2):not(.border-r-4):not(.border-r) {
          border-left-width: 0;
          border-right-width: 4px;
        }
        [dir="rtl"] blockquote {
          border-left: none;
          border-inline-start: 4px solid currentColor;
          padding-left: 0;
          padding-inline-start: 1rem;
        }
        [dir="rtl"] ul,
        [dir="rtl"] ol {
          padding-left: 0;
          padding-inline-start: 1.5rem;
        }
        [dir="rtl"] .prose ul,
        [dir="rtl"] .prose ol {
          padding-left: 0;
          padding-inline-start: 1.625em;
        }
        [dir="rtl"] [data-rtl-flip="true"] {
          transform: scaleX(-1);
        }
        /* High Contrast: guarantee muted slate/gray inks inside dialogs and regions stay >= 7:1 on black even outside .allo-docsuite */
        .theme-contrast :where([role="dialog"], [role="region"]):not(.allo-rt-light, .allo-rt-light *, [data-reading-theme]:not([data-reading-theme="highContrast"]):not([data-reading-theme=""]), [data-reading-theme]:not([data-reading-theme="highContrast"]):not([data-reading-theme=""]) *) :where(.text-slate-500, .text-slate-600, .text-gray-500, .text-gray-600) {
          color: #ffff00 !important;
        }
        /* Keep technical/numeric/crisis tokens readable left-to-right inside RTL copy */
        [dir="rtl"] code,
        [dir="rtl"] pre,
        [dir="rtl"] kbd,
        [dir="rtl"] .katex,
        [dir="rtl"] math,
        [dir="rtl"] a[href^="tel:"],
        [dir="rtl"] a[href^="sms:"],
        [dir="rtl"] input[type="url"],
        [dir="rtl"] input[type="email"],
        [dir="rtl"] input[type="tel"] {
          direction: ltr;
          unicode-bidi: isolate;
        }
      `}</style>
  </>
));

const AppStyles = ({ disableAnimations = false, baseFontSize = 16, lineHeight = 1.5, letterSpacing = 0 }) => (
  <>
      {disableAnimations && (
        <style>{`
          *, *::before, *::after {
            animation: none !important;
            transition: none !important;
            scroll-behavior: auto !important;
          }
        `}</style>
      )}
      <AppStylesStatic />
      <style data-allo-dynamic-typography="true">{`
        html {
            font-size: ${baseFontSize}px;
            transition: font-size 0.2s ease-out;
        }
        ${(lineHeight !== 1.5 || letterSpacing !== 0) ? `:is(body, p, h1, h2, h3, h4, h5, h6, li, a, span, button, input, textarea, select, label, legend, summary, td, th, caption, blockquote, dt, dd, figcaption, strong, em, mark, small):not(svg, svg *, math, math *, .katex, .katex *, .temml, .temml *, math-field, math-field *) {
            line-height: ${lineHeight} !important;
            letter-spacing: ${letterSpacing}em !important;
            transition: line-height 0.2s ease-out, letter-spacing 0.2s ease-out;
        }` : `body {
            line-height: 1.5;
            letter-spacing: 0em;
        }`}
        /* Resource typography follows the reader's settings even when a view
           uses prose, leading-* or fixed-pixel text utilities, including when
           line-height is set to 1.5. Keep mathematical layout and SVG
           coordinates under their renderer's control. */
        #allo-resource,
        #allo-resource :is(p, h1, h2, h3, h4, h5, h6, div, li, a, span, button, input, textarea, select, label, legend, summary, td, th, caption, blockquote, dt, dd, figcaption, output, strong, em, mark, small):not(svg, svg *, math, math *, .katex, .katex *, .temml, .temml *, math-field, math-field *),
        [data-allo-anno-host="true"],
        [data-allo-anno-host="true"] :is(p, h1, h2, h3, h4, h5, h6, div, li, a, span, button, input, textarea, select, label, legend, summary, td, th, caption, blockquote, dt, dd, figcaption, output, strong, em, mark, small):not(svg, svg *, math, math *, .katex, .katex *, .temml, .temml *, math-field, math-field *) {
            line-height: ${lineHeight} !important;
            letter-spacing: ${letterSpacing}em !important;
        }
      `}</style>
  </>
);

window.AlloModules = window.AlloModules || {};
// Only typography and motion preferences affect this stylesheet tree.
// Skip rebuilding its large dynamic CSS string on unrelated workspace updates.
window.AlloModules.AppStyles = { AppStyles: React.memo(AppStyles) };
