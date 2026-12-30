var _alloS2PropT = null;
function _alloS2T(key, fallback, params) {
  var fn = (typeof _alloS2PropT === 'function' ? _alloS2PropT : null) || (typeof window !== 'undefined' && typeof window.__alloT === 'function' ? window.__alloT : null);
  var val = null;
  if (fn) {
    try { val = params !== undefined ? fn(key, params) : fn(key); } catch (_) { val = null; }
  }
  var out = (typeof val === 'string' && val.trim() && val !== key) ? val : fallback;
  if (params && typeof params === 'object' && typeof out === 'string') {
    Object.keys(params).forEach(function (name) { out = out.split('{' + name + '}').join(String(params[name])); });
  }
  return out;
}
/**
 * AlloFlow — Teacher/Student History Panel Module
 *
 * The big history sidebar panel (when teacher mode is on activeSidebarTab==="history",
 * or always for students). Shows resource history with units, cloud-sync status,
 * STEM/SEL station bookmarks, drag-to-reorder, inline edit, batch save/load.
 *
 * Extracted from AlloFlowANTI.txt lines 21275-21796 (May 2026).
 * 522 lines, ~85 deps. Single biggest remaining clean extraction.
 *
 * Phase A.3 polish (May 12 2026): activeSelStation + setActiveSelStation
 * are now defined in AlloFlowANTI.txt as a real useState(null) and
 * threaded through as props from the HistoryPanel invocation. The
 * destructure defaults below stay as safety nets but are no longer the
 * real source of these values.
 */
function _hpCopy(t, key, fallback) {
  try {
    const fn = typeof t === 'function' ? t : (typeof window !== 'undefined' && typeof window.__alloT === 'function' ? window.__alloT : null);
    const v = fn ? fn(key) : '';
    return v && v !== key ? v : fallback;
  } catch (_) { return fallback; }
}
const HistoryThemeFallbackContext = (window.React && window.React.createContext)
  ? window.React.createContext({ theme: 'light' })
  : null;

const HISTORY_PANEL_THEME_CSS = `
  #tour-history-panel.allo-premium-history {
    --rp-shell-start: #ffffff;
    --rp-shell-end: #f8fafc;
    --rp-surface: #ffffff;
    --rp-surface-translucent: rgba(255, 255, 255, 0.78);
    --rp-subtle: #f8fafc;
    --rp-hover: #f1f5f9;
    --rp-border: #e2e8f0;
    --rp-border-strong: #cbd5e1;
    --rp-text: #1e293b;
    --rp-text-strong: #020617;
    --rp-muted: #475569;
    --rp-faint: #64748b;
    --rp-accent: #4338ca;
    --rp-accent-soft: #eef2ff;
    --rp-accent-hover: #e0e7ff;
    --rp-accent-border: #c7d2fe;
    --rp-primary: #4338ca;
    --rp-primary-hover: #3730a3;
    --rp-on-primary: #ffffff;
    --rp-success: #047857;
    --rp-success-soft: #ecfdf5;
    --rp-success-border: #a7f3d0;
    --rp-warning: #92400e;
    --rp-warning-soft: #fffbeb;
    --rp-danger: #b91c1c;
    --rp-danger-soft: #fef2f2;
    --rp-violet: #6d28d9;
    --rp-violet-soft: #f5f3ff;
    --rp-violet-border: #ddd6fe;
    --rp-sel: #be185d;
    --rp-sel-soft: #fdf2f8;
    --rp-focus: #4f46e5;
    --rp-focus-offset: #ffffff;
    --rp-shadow: rgba(15, 23, 42, 0.08);
    --rp-shadow-strong: rgba(15, 23, 42, 0.16);
    color-scheme: light;
  }

  @media screen {
    :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) #tour-history-panel.allo-premium-history {
      --rp-shell-start: var(--allo-rt-bg, #fff1e6);
      --rp-shell-end: var(--allo-rt-surface, #fff3e8);
      --rp-surface: var(--allo-rt-surface-raised, #fffaf5);
      --rp-surface-translucent: var(--allo-rt-surface-raised, #fffaf5);
      --rp-subtle: var(--allo-rt-surface-muted, #f6dcc9);
      --rp-hover: var(--allo-rt-surface-hover, #f2cfb4);
      --rp-border: var(--allo-rt-border, #a85b2f);
      --rp-border-strong: var(--allo-rt-border, #a85b2f);
      --rp-text: var(--allo-rt-fg, #432714);
      --rp-text-strong: var(--allo-rt-fg, #432714);
      --rp-muted: var(--allo-rt-muted, var(--allo-rt-fg, #432714));
      --rp-faint: var(--allo-rt-muted, var(--allo-rt-fg, #432714));
      --rp-accent: var(--allo-rt-link, #1d4ed8);
      --rp-accent-soft: var(--allo-rt-surface-raised, #fffaf5);
      --rp-accent-hover: var(--allo-rt-surface-hover, #f2cfb4);
      --rp-accent-border: var(--allo-rt-border, #a85b2f);
      --rp-primary: #1d4ed8;
      --rp-primary-hover: #1e40af;
      --rp-on-primary: #ffffff;
      --rp-success: var(--allo-rt-ok, #126836);
      --rp-success-soft: var(--allo-rt-surface-raised, #fffaf5);
      --rp-success-border: var(--allo-rt-ok, #126836);
      --rp-warning: var(--allo-rt-fg, #432714);
      --rp-warning-soft: var(--allo-rt-surface-raised, #fffaf5);
      --rp-danger: var(--allo-rt-err, #b21f24);
      --rp-danger-soft: var(--allo-rt-surface-raised, #fffaf5);
      --rp-violet: var(--allo-rt-link, #1d4ed8);
      --rp-violet-soft: var(--allo-rt-surface-raised, #fffaf5);
      --rp-violet-border: var(--allo-rt-border, #a85b2f);
      --rp-sel: var(--allo-rt-err, #b21f24);
      --rp-sel-soft: var(--allo-rt-surface-raised, #fffaf5);
      --rp-focus: var(--allo-rt-focus, #1d4ed8);
      --rp-focus-offset: var(--allo-rt-surface-raised, #fffaf5);
    }
  }

  #tour-history-panel[data-history-theme="dark"],
  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) #tour-history-panel.allo-premium-history {
    --rp-shell-start: #172033;
    --rp-shell-end: #0f172a;
    --rp-surface: #162032;
    --rp-surface-translucent: rgba(22, 32, 50, 0.90);
    --rp-subtle: #111827;
    --rp-hover: #263449;
    --rp-border: #334155;
    --rp-border-strong: #475569;
    --rp-text: #e2e8f0;
    --rp-text-strong: #f8fafc;
    --rp-muted: #cbd5e1;
    --rp-faint: #94a3b8;
    --rp-accent: #a5b4fc;
    --rp-accent-soft: rgba(49, 46, 129, 0.38);
    --rp-accent-hover: rgba(67, 56, 202, 0.48);
    --rp-accent-border: #6366f1;
    --rp-primary: #4338ca;
    --rp-on-primary: #ffffff;
    --rp-primary-hover: #4f46e5;
    --rp-success: #6ee7b7;
    --rp-success-soft: rgba(6, 78, 59, 0.42);
    --rp-success-border: #047857;
    --rp-warning: #fcd34d;
    --rp-warning-soft: rgba(120, 53, 15, 0.36);
    --rp-danger: #fca5a5;
    --rp-danger-soft: rgba(127, 29, 29, 0.38);
    --rp-violet: #ddd6fe;
    --rp-violet-soft: rgba(76, 29, 149, 0.34);
    --rp-violet-border: #7c3aed;
    --rp-sel: #f9a8d4;
    --rp-sel-soft: rgba(131, 24, 67, 0.32);
    --rp-focus: #a5b4fc;
    --rp-focus-offset: #0f172a;
    --rp-shadow: rgba(2, 6, 23, 0.44);
    --rp-shadow-strong: rgba(2, 6, 23, 0.62);
    color-scheme: dark;
  }

  #tour-history-panel[data-history-theme="contrast"],
  :is(.theme-contrast,[data-reading-theme="highContrast"]) #tour-history-panel.allo-premium-history {
    --rp-shell-start: #000000;
    --rp-shell-end: #000000;
    --rp-surface: #000000;
    --rp-surface-translucent: #000000;
    --rp-subtle: #000000;
    --rp-hover: #1a1a00;
    --rp-border: #ffffff;
    --rp-border-strong: #ffff00;
    --rp-text: #ffffff;
    --rp-text-strong: #ffff00;
    --rp-muted: #ffffff;
    --rp-faint: #ffffff;
    --rp-accent: #00ffff;
    --rp-accent-soft: #001a1a;
    --rp-accent-hover: #003333;
    --rp-accent-border: #00ffff;
    --rp-primary: #ffff00;
    --rp-primary-hover: #ffffff;
    --rp-on-primary: #000000;
    --rp-success: #00ff00;
    --rp-success-soft: #001a00;
    --rp-success-border: #00ff00;
    --rp-warning: #ffff00;
    --rp-warning-soft: #1a1a00;
    --rp-danger: #ff6666;
    --rp-danger-soft: #260000;
    --rp-violet: #00ffff;
    --rp-violet-soft: #001a1a;
    --rp-violet-border: #00ffff;
    --rp-sel: #ff99ff;
    --rp-sel-soft: #260026;
    --rp-focus: #ffff00;
    --rp-focus-offset: #000000;
    --rp-shadow: transparent;
    --rp-shadow-strong: transparent;
    color-scheme: dark;
  }

  #tour-history-panel.allo-premium-history {
    background: linear-gradient(180deg, var(--rp-shell-start) 0%, var(--rp-shell-end) 100%) !important;
    border-color: var(--rp-border) !important;
    color: var(--rp-text) !important;
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.18), 0 18px 46px var(--rp-shadow) !important;
  }
  #tour-history-panel[data-history-theme="contrast"],
  :is(.theme-contrast,[data-reading-theme="highContrast"]) #tour-history-panel.allo-premium-history {
    background: #000000 !important;
    border-color: var(--rp-border-strong) !important;
    border-width: 2px !important;
    box-shadow: none !important;
  }
  :where(#tour-history-panel[data-history-theme="contrast"], :is(.theme-contrast,[data-reading-theme="highContrast"]) #tour-history-panel.allo-premium-history) :where(div, span, p, label, h3, h4, time) {
    color: inherit !important;
  }

  #tour-history-panel .bg-white { background-color: var(--rp-surface) !important; box-shadow: none !important; }
  #tour-history-panel [class~="bg-white/70"] { background-color: var(--rp-surface-translucent) !important; box-shadow: none !important; }
  #tour-history-panel [class~="bg-slate-50/90"] { background-color: var(--rp-subtle) !important; }
  #tour-history-panel .bg-slate-100 { background-color: var(--rp-hover) !important; }
  #tour-history-panel .bg-slate-200 { background-color: var(--rp-border) !important; }
  #tour-history-panel .bg-indigo-50,
  #tour-history-panel [class~="bg-indigo-50/70"],
  #tour-history-panel [class~="bg-indigo-50/80"],
  #tour-history-panel .bg-blue-50 { background-color: var(--rp-accent-soft) !important; }
  #tour-history-panel .bg-indigo-100 { background-color: var(--rp-accent-hover) !important; }
  #tour-history-panel .bg-indigo-700:not(:disabled) { background-color: var(--rp-primary) !important; }
  #tour-history-panel .bg-amber-50 { background-color: var(--rp-warning-soft) !important; }
  #tour-history-panel .bg-emerald-50,
  #tour-history-panel .bg-emerald-100 { background-color: var(--rp-success-soft) !important; }
  #tour-history-panel .bg-violet-50,
  #tour-history-panel .bg-violet-100 { background-color: var(--rp-violet-soft) !important; }
  #tour-history-panel .bg-pink-50 { background-color: var(--rp-sel-soft) !important; }

  #tour-history-panel .text-slate-950,
  #tour-history-panel .text-slate-900 { color: var(--rp-text-strong) !important; }
  #tour-history-panel .text-slate-800,
  #tour-history-panel .text-slate-700 { color: var(--rp-text) !important; }
  #tour-history-panel .text-slate-600,
  #tour-history-panel .text-slate-500 { color: var(--rp-muted) !important; }
  #tour-history-panel .text-slate-400 { color: var(--rp-faint) !important; }
  #tour-history-panel .text-indigo-600,
  #tour-history-panel .text-indigo-700,
  #tour-history-panel .text-blue-800 { color: var(--rp-accent) !important; }
  #tour-history-panel .text-emerald-700,
  #tour-history-panel .text-emerald-800 { color: var(--rp-success) !important; }
  #tour-history-panel .text-amber-700,
  #tour-history-panel .text-amber-900 { color: var(--rp-warning) !important; }
  #tour-history-panel .text-red-700 { color: var(--rp-danger) !important; }
  #tour-history-panel .text-violet-700,
  #tour-history-panel .text-violet-800 { color: var(--rp-violet) !important; }
  #tour-history-panel .text-pink-700 { color: var(--rp-sel) !important; }
  #tour-history-panel .text-white { color: var(--rp-on-primary) !important; }
  #tour-history-panel .bg-red-600 { background-color: #b91c1c !important; color: #ffffff !important; }
  #tour-history-panel [class~="hover:bg-red-700"]:hover { background-color: #991b1b !important; color: #ffffff !important; }
  #tour-history-panel[data-history-theme="contrast"] .bg-red-600,
  :is(.theme-contrast,[data-reading-theme="highContrast"]) #tour-history-panel.allo-premium-history .bg-red-600 { background-color: #ff6666 !important; color: #000000 !important; border: 2px solid #ffffff !important; }
  #tour-history-panel[data-history-theme="contrast"] [class~="hover:bg-red-700"]:hover,
  :is(.theme-contrast,[data-reading-theme="highContrast"]) #tour-history-panel.allo-premium-history [class~="hover:bg-red-700"]:hover { background-color: #ffffff !important; color: #000000 !important; }
  #tour-history-panel input::placeholder { color: var(--rp-faint) !important; opacity: 1; }

  #tour-history-panel .border-slate-200 { border-color: var(--rp-border) !important; }
  #tour-history-panel .border-slate-300 { border-color: var(--rp-border-strong) !important; }
  #tour-history-panel .border-indigo-200,
  #tour-history-panel .border-indigo-300,
  #tour-history-panel .border-blue-200 { border-color: var(--rp-accent-border) !important; }
  #tour-history-panel .border-amber-300 { border-color: var(--rp-warning) !important; }
  #tour-history-panel .border-indigo-700 { border-color: var(--rp-primary) !important; }
  #tour-history-panel .border-violet-200,
  #tour-history-panel .border-violet-300 { border-color: var(--rp-violet-border) !important; }
  #tour-history-panel .border-transparent,
  #tour-history-panel .border-l-transparent { border-color: transparent !important; }
  #tour-history-panel .border-l-indigo-600 { border-inline-start-color: var(--rp-accent) !important; }

  #tour-history-panel [class~="hover:bg-slate-50"]:hover,
  #tour-history-panel [class~="hover:bg-slate-50/70"]:hover,
  #tour-history-panel [class~="hover:bg-slate-100"]:hover { background-color: var(--rp-hover) !important; }
  #tour-history-panel [class~="hover:bg-indigo-50"]:hover,
  #tour-history-panel [class~="hover:bg-indigo-100"]:hover { background-color: var(--rp-accent-hover) !important; }
  #tour-history-panel [class~="hover:bg-indigo-800"]:hover { background-color: var(--rp-primary-hover) !important; }
  #tour-history-panel [class~="hover:bg-emerald-50"]:hover,
  #tour-history-panel [class~="hover:bg-emerald-50/60"]:hover { background-color: var(--rp-success-soft) !important; }
  #tour-history-panel [class~="hover:bg-amber-50"]:hover { background-color: var(--rp-warning-soft) !important; }
  #tour-history-panel [class~="hover:bg-red-50"]:hover { background-color: var(--rp-danger-soft) !important; }
  #tour-history-panel [class~="hover:bg-pink-50/60"]:hover { background-color: var(--rp-sel-soft) !important; }
  #tour-history-panel [class~="hover:bg-white"]:hover { background-color: var(--rp-surface) !important; }
  #tour-history-panel [class~="hover:border-slate-300"]:hover,
  #tour-history-panel [class~="hover:border-slate-400"]:hover { border-color: var(--rp-border-strong) !important; }
  #tour-history-panel [class~="hover:border-indigo-200"]:hover { border-color: var(--rp-accent-border) !important; }
  #tour-history-panel [class~="hover:border-emerald-300"]:hover { border-color: var(--rp-success-border) !important; }
  #tour-history-panel [class~="hover:border-pink-300"]:hover { border-color: var(--rp-sel) !important; }
  #tour-history-panel [class~="hover:text-slate-700"]:hover,
  #tour-history-panel [class~="hover:text-slate-800"]:hover,
  #tour-history-panel [class~="hover:text-slate-900"]:hover { color: var(--rp-text-strong) !important; }

  #tour-history-panel button[aria-expanded="true"]:not(.rp-dismiss-layer) {
    background-color: var(--rp-accent-soft) !important;
    border-color: var(--rp-accent-border) !important;
  }
  #tour-history-panel button:disabled,
  #tour-history-panel [aria-disabled="true"]:not([aria-current="page"]) { opacity: 0.58 !important; filter: saturate(0.55); }
  #tour-history-panel button.bg-indigo-700:disabled {
    background-color: var(--rp-hover) !important;
    border-color: var(--rp-border-strong) !important;
    color: var(--rp-muted) !important;
    opacity: 0.78 !important;
  }
  #tour-history-panel[data-history-theme="contrast"] button:disabled,
  :is(.theme-contrast,[data-reading-theme="highContrast"]) #tour-history-panel.allo-premium-history button:disabled {
    background-color: #000000 !important;
    border: 2px dashed #94a3b8 !important;
    color: #cbd5e1 !important;
    opacity: 1 !important;
    filter: none !important;
  }
  #tour-history-panel .shadow-sm { box-shadow: 0 1px 3px var(--rp-shadow) !important; }
  #tour-history-panel .rp-menu-surface { box-shadow: 0 18px 42px var(--rp-shadow-strong) !important; }
  #tour-history-panel .rp-dismiss-layer {
    background: transparent !important;
    border: 0 !important;
    box-shadow: none !important;
    color: transparent !important;
    padding: 0 !important;
  }

  #tour-history-panel :where(button, a, input, select, [role="menuitem"], [role="button"]) { touch-action: manipulation; }

  #tour-history-panel :where(button, a, input, select, [role="menuitem"], [role="button"]):focus-visible {
    outline: 3px solid var(--rp-focus) !important;
    outline-offset: 2px !important;
    --tw-ring-color: var(--rp-focus) !important;
    --tw-ring-offset-color: var(--rp-focus-offset) !important;
  }
  #tour-history-panel[data-history-theme="contrast"] :where(button, a, input, select, [role="menuitem"], [role="button"]):focus-visible,
  :is(.theme-contrast,[data-reading-theme="highContrast"]) #tour-history-panel.allo-premium-history :where(button, a, input, select, [role="menuitem"], [role="button"]):focus-visible {
    outline-width: 4px !important;
    box-shadow: 0 0 0 2px var(--rp-focus-offset) !important;
  }
  #tour-history-panel[data-history-theme="contrast"] .shadow-sm,
  #tour-history-panel[data-history-theme="contrast"] .shadow-xl,
  #tour-history-panel[data-history-theme="contrast"] .shadow-2xl,
  #tour-history-panel[data-history-theme="contrast"] .rp-menu-surface,
  :is(.theme-contrast,[data-reading-theme="highContrast"]) #tour-history-panel.allo-premium-history .shadow-sm,
  :is(.theme-contrast,[data-reading-theme="highContrast"]) #tour-history-panel.allo-premium-history .shadow-xl,
  :is(.theme-contrast,[data-reading-theme="highContrast"]) #tour-history-panel.allo-premium-history .shadow-2xl,
  :is(.theme-contrast,[data-reading-theme="highContrast"]) #tour-history-panel.allo-premium-history .rp-menu-surface { box-shadow: none !important; }

  @media (forced-colors: active) {
    #tour-history-panel.allo-premium-history {
      --rp-shell-start: Canvas;
      --rp-shell-end: Canvas;
      --rp-surface: Canvas;
      --rp-surface-translucent: Canvas;
      --rp-subtle: Canvas;
      --rp-hover: Highlight;
      --rp-border: CanvasText;
      --rp-border-strong: CanvasText;
      --rp-text: CanvasText;
      --rp-text-strong: CanvasText;
      --rp-muted: CanvasText;
      --rp-faint: GrayText;
      --rp-accent: LinkText;
      --rp-accent-soft: Canvas;
      --rp-accent-hover: Highlight;
      --rp-accent-border: LinkText;
      --rp-primary: Highlight;
      --rp-primary-hover: Highlight;
      --rp-on-primary: HighlightText;
      --rp-success: LinkText;
      --rp-success-soft: Canvas;
      --rp-success-border: LinkText;
      --rp-warning: CanvasText;
      --rp-warning-soft: Canvas;
      --rp-danger: Mark;
      --rp-danger-soft: Canvas;
      --rp-violet: LinkText;
      --rp-violet-soft: Canvas;
      --rp-violet-border: LinkText;
      --rp-sel: LinkText;
      --rp-sel-soft: Canvas;
      --rp-focus: Highlight;
      --rp-focus-offset: Canvas;
      background: Canvas !important;
      border: 2px solid CanvasText !important;
      box-shadow: none !important;
      forced-color-adjust: auto;
    }
    #tour-history-panel [aria-current="page"] { border-inline-start: 4px solid Highlight !important; }
    #tour-history-panel :focus-visible { outline: 3px solid Highlight !important; outline-offset: 2px !important; }
    #tour-history-panel .rp-dismiss-layer { border: 0 !important; background: transparent !important; }
  }

  @media (prefers-reduced-motion: reduce) {
    #tour-history-panel,
    #tour-history-panel * { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; }
  }

  /* Lesson parts: a thin stripe plus a labelled chip, so colour never carries meaning alone. */
  #tour-history-panel.allo-premium-history {
    --rp-phase-hook: #fb7185; --rp-phase-hook-ink: #9f1239; --rp-phase-hook-tint: #fff1f2; --rp-phase-hook-edge: #fecdd3;
    --rp-phase-directInstruction: #38bdf8; --rp-phase-directInstruction-ink: #075985; --rp-phase-directInstruction-tint: #f0f9ff; --rp-phase-directInstruction-edge: #bae6fd;
    --rp-phase-guidedPractice: #34d399; --rp-phase-guidedPractice-ink: #065f46; --rp-phase-guidedPractice-tint: #ecfdf5; --rp-phase-guidedPractice-edge: #a7f3d0;
    --rp-phase-independentPractice: #fb923c; --rp-phase-independentPractice-ink: #9a3412; --rp-phase-independentPractice-tint: #fff7ed; --rp-phase-independentPractice-edge: #fed7aa;
    --rp-phase-closure: #e879f9; --rp-phase-closure-ink: #86198f; --rp-phase-closure-tint: #fdf4ff; --rp-phase-closure-edge: #f5d0fe;
  }
  #tour-history-panel[data-history-theme="dark"],
  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) #tour-history-panel.allo-premium-history {
    --rp-phase-hook-ink: #fda4af; --rp-phase-hook-tint: rgba(136, 19, 55, 0.35); --rp-phase-hook-edge: #be123c;
    --rp-phase-directInstruction-ink: #7dd3fc; --rp-phase-directInstruction-tint: rgba(12, 74, 110, 0.40); --rp-phase-directInstruction-edge: #0369a1;
    --rp-phase-guidedPractice-ink: #6ee7b7; --rp-phase-guidedPractice-tint: rgba(6, 78, 59, 0.42); --rp-phase-guidedPractice-edge: #047857;
    --rp-phase-independentPractice-ink: #fdba74; --rp-phase-independentPractice-tint: rgba(124, 45, 18, 0.38); --rp-phase-independentPractice-edge: #c2410c;
    --rp-phase-closure-ink: #f0abfc; --rp-phase-closure-tint: rgba(112, 26, 117, 0.36); --rp-phase-closure-edge: #a21caf;
  }
  #tour-history-panel[data-history-theme="contrast"],
  :is(.theme-contrast,[data-reading-theme="highContrast"]) #tour-history-panel.allo-premium-history {
    --rp-phase-hook: #ff6699; --rp-phase-hook-ink: #ff6699; --rp-phase-hook-tint: #000000; --rp-phase-hook-edge: #ff6699;
    --rp-phase-directInstruction: #00ccff; --rp-phase-directInstruction-ink: #00ccff; --rp-phase-directInstruction-tint: #000000; --rp-phase-directInstruction-edge: #00ccff;
    --rp-phase-guidedPractice: #00ff00; --rp-phase-guidedPractice-ink: #00ff00; --rp-phase-guidedPractice-tint: #000000; --rp-phase-guidedPractice-edge: #00ff00;
    --rp-phase-independentPractice: #ffaa00; --rp-phase-independentPractice-ink: #ffaa00; --rp-phase-independentPractice-tint: #000000; --rp-phase-independentPractice-edge: #ffaa00;
    --rp-phase-closure: #ff66ff; --rp-phase-closure-ink: #ff66ff; --rp-phase-closure-tint: #000000; --rp-phase-closure-edge: #ff66ff;
  }
  #tour-history-panel [data-lesson-phase="hook"] { --rp-phase: var(--rp-phase-hook); --rp-phase-ink: var(--rp-phase-hook-ink); --rp-phase-tint: var(--rp-phase-hook-tint); --rp-phase-edge: var(--rp-phase-hook-edge); }
  #tour-history-panel [data-lesson-phase="directInstruction"] { --rp-phase: var(--rp-phase-directInstruction); --rp-phase-ink: var(--rp-phase-directInstruction-ink); --rp-phase-tint: var(--rp-phase-directInstruction-tint); --rp-phase-edge: var(--rp-phase-directInstruction-edge); }
  #tour-history-panel [data-lesson-phase="guidedPractice"] { --rp-phase: var(--rp-phase-guidedPractice); --rp-phase-ink: var(--rp-phase-guidedPractice-ink); --rp-phase-tint: var(--rp-phase-guidedPractice-tint); --rp-phase-edge: var(--rp-phase-guidedPractice-edge); }
  #tour-history-panel [data-lesson-phase="independentPractice"] { --rp-phase: var(--rp-phase-independentPractice); --rp-phase-ink: var(--rp-phase-independentPractice-ink); --rp-phase-tint: var(--rp-phase-independentPractice-tint); --rp-phase-edge: var(--rp-phase-independentPractice-edge); }
  #tour-history-panel [data-lesson-phase="closure"] { --rp-phase: var(--rp-phase-closure); --rp-phase-ink: var(--rp-phase-closure-ink); --rp-phase-tint: var(--rp-phase-closure-tint); --rp-phase-edge: var(--rp-phase-closure-edge); }
  #tour-history-panel .rp-phase-row,
  #tour-history-panel .rp-phase-row[data-lesson-phase]:hover { border-inline-start-color: var(--rp-phase) !important; }
  #tour-history-panel .rp-phase-chip { color: var(--rp-phase-ink) !important; background-color: var(--rp-phase-tint) !important; border-color: var(--rp-phase-edge) !important; }
  @media (forced-colors: active) {
    #tour-history-panel .rp-phase-row { border-inline-start-color: CanvasText !important; }
    #tour-history-panel .rp-phase-chip { color: CanvasText !important; background-color: Canvas !important; border-color: CanvasText !important; }
  }
  @media print {
    #tour-history-panel { display: none !important; }
  }
`;
function HistoryPanel(props) { if (props && typeof props.t === 'function') _alloS2PropT = props.t; 
  const noop = () => null;
  const AlertCircle = window.AlertCircle || noop;
  const ChevronDown = window.ChevronDown || noop;
  const ChevronUp = window.ChevronUp || noop;
  const Cloud = window.Cloud || noop;
  const CloudOff = window.CloudOff || noop;
  const Download = window.Download || noop;
  const Folder = window.Folder || noop;
  const FolderInput = window.FolderInput || noop;
  const FolderOpen = window.FolderOpen || noop;
  const FolderPlus = window.FolderPlus || noop;
  const GripVertical = window.GripVertical || noop;
  const FallbackHistoryIcon = ({ size = 16, ...rest }) => (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...rest}>
      <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
      <path d="M3 3v5h5" />
      <path d="M12 7v5l4 2" />
    </svg>
  );
  const _rawHistoryIcon = (window.AlloIcons && window.AlloIcons.History) || window.History;
  const _isValidHistoryIcon = _rawHistoryIcon && (
    (typeof _rawHistoryIcon === 'function' && !(_rawHistoryIcon.prototype && 'pushState' in _rawHistoryIcon.prototype)) ||
    (typeof _rawHistoryIcon === 'object' && !!_rawHistoryIcon.$$typeof)
  );
  const History = _isValidHistoryIcon ? _rawHistoryIcon : FallbackHistoryIcon;
  const Lock = window.Lock || noop;
  const Maximize = window.Maximize || noop;
  const Minimize = window.Minimize || noop;
  const Pencil = window.Pencil || noop;
  const RefreshCw = window.RefreshCw || noop;
  const Save = window.Save || noop;
  const Search = window.Search || noop;
  const Settings = window.Settings || noop;
  const Share2 = window.Share2 || noop;
  const Trash2 = window.Trash2 || noop;
  const Upload = window.Upload || noop;
  const X = window.X || noop;
  const {
    activeSidebarTab, activeStation, activeUnitId, addToast, cloudSyncStatus, editTitle,
    editingId, generatedContent, getDefaultTitle, getFilteredHistory, getIconForType,
    pendingHistoryResource = null,
    handleCancelEdit, handleClearHistory, handleCreateUnit, handleDeleteHistoryItem,
    handleDeleteUnit, handleDragEnd, handleDragEnter, handleDragStart, handleLoadProject,
    handleMoveToUnit, handleMoveAllToUnit, handleRestoreView, handleSaveEdit,
    handleSetIsProjectSettingsOpenToTrue, handleSetIsUnitModalOpenToFalse,
    handleSetIsUnitModalOpenToTrue, handleSetMovingItemIdToNull, handleStartEdit,
    handleToggleIsHistoryMaximized, history, initiateSaveStudentProject,
    initiateSaveTeacherProject, isCloudSyncEnabled, isHistoryMaximized,
    isIndependentMode, isParentMode, isSaveActionPulsing, isStorageDisabled, isSyncMode,
    isTeacherMode, isUnitModalOpen, lastSaved, moveItem, movingItemId, newUnitName,
    pendingSync, projectFileInputRef, sanitizeString, setActiveStation, setActiveUnitId,
    isCanvas = false, canvasRecoverySaveStatus = 'inactive', canvasRecoverySnapshotCount = 0,
    onOpenDeviceRecovery = (() => {}),
    setEditTitle, setIsCommunityCatalogOpen, setMovingItemId, setNewUnitName,
    setSelHubTab, setShowSelHub, setShowStemLab, setStemLabTab, t, units: rawUnits,
    onVisualizeUnit, openExportPreview = null, sourceRecord = null,
    activeSelStation = null,
    setActiveSelStation = (() => {}),
  } = props;
  const units = Array.isArray(rawUnits) ? rawUnits.filter(u => u && typeof u === 'object') : [];
  const safeSanitize = typeof sanitizeString === 'function' ? sanitizeString : (v => (v == null ? '' : String(v)));
  const historyThemeContext = React.useContext(window.AlloThemeContext || HistoryThemeFallbackContext);
  const historyTheme = historyThemeContext && (historyThemeContext.theme === 'dark' || historyThemeContext.theme === 'contrast')
    ? historyThemeContext.theme
    : 'light';
  const getInstructionalTextProfile = (item) => {
    const safeField = (value, field) => {
      try { return value && typeof value === 'object' ? value[field] : undefined; }
      catch (_) { return undefined; }
    };
    const safeText = (value, fallback = '', max = 240) => {
      try {
        const candidate = typeof value === 'string' || typeof value === 'number' ? String(value) : '';
        return (candidate || fallback).slice(0, max);
      } catch (_) { return fallback; }
    };
    const rawConfig = safeField(item, 'config');
    const config = rawConfig && typeof rawConfig === 'object' ? rawConfig : {};
    const raw = safeField(item, 'instructionalText')
      || safeField(config, 'instructionalText')
      || safeField(item, 'textProfile')
      || safeField(config, 'textProfile')
      || null;
    const itemType = safeText(safeField(item, 'type'), '', 100);
    const inferredForm = itemType === 'simplified' ? 'adapted' : 'original';
    let value = raw;
    try {
      const api = window.AlloModules && window.AlloModules.InstructionalContext;
      if (api && typeof api.getInstructionalText === 'function') value = api.getInstructionalText(item);
      else if (raw && api && typeof api.normalizeInstructionalText === 'function') {
        value = api.normalizeInstructionalText(raw, { defaultForm: inferredForm });
      }
    } catch (_) { value = raw; }
    value = value && typeof value === 'object' ? value : {};
    const rawRole = safeField(value, 'role');
    const rawForm = safeField(value, 'form');
    const role = ['primary', 'supplemental', 'unspecified'].includes(rawRole) ? rawRole : 'unspecified';
    const form = ['original', 'same-text-supported', 'adapted'].includes(rawForm)
      ? rawForm : inferredForm;
    const rawAuth = safeField(value, 'replacementAuthorization');
    const auth = rawAuth && typeof rawAuth === 'object' ? rawAuth : {};
    const authorized = safeField(auth, 'authorized') === true && safeField(auth, 'source') === 'educator';
    const rawComplexity = safeField(value, 'complexity');
    const complexity = rawComplexity && typeof rawComplexity === 'object' ? rawComplexity : {};
    const rawLocalStats = safeField(item, 'localStats');
    const localStats = rawLocalStats && typeof rawLocalStats === 'object' ? rawLocalStats : {};
    const sourceArtifactId = safeText(safeField(value, 'sourceArtifactId'), '', 240);
    const primaryArtifactId = safeText(safeField(value, 'primaryArtifactId'), '', 240);
    const measuredGrade = safeField(complexity, 'measuredGrade');
    const localMeasuredGrade = safeField(localStats, 'gradeLevel');
    return {
      schemaVersion: 1,
      role,
      form,
      sourceArtifactId: sourceArtifactId || null,
      primaryArtifactId: primaryArtifactId || null,
      designationSource: ['educator', 'workflow-default', 'legacy-inferred'].includes(safeField(value, 'designationSource'))
        ? safeField(value, 'designationSource') : 'legacy-inferred',
      replacementAuthorization: { authorized, source: authorized ? 'educator' : 'none' },
      complexity: {
        requestedGrade: safeText(safeField(complexity, 'requestedGrade')
          || safeField(item, 'targetGradeLevel') || safeField(config, 'grade'), '', 120),
        calibrationTarget: safeText(safeField(complexity, 'calibrationTarget'), '', 120),
        measuredGrade: measuredGrade != null
          ? (typeof measuredGrade === 'string' || typeof measuredGrade === 'number' ? measuredGrade : null)
          : (localMeasuredGrade != null && (typeof localMeasuredGrade === 'string' || typeof localMeasuredGrade === 'number')
              ? localMeasuredGrade : null),
        method: safeText(safeField(complexity, 'method') || (rawLocalStats ? 'flesch-kincaid' : ''), '', 80),
        status: safeText(safeField(complexity, 'status'), '', 80),
        contentFingerprint: safeText(safeField(complexity, 'contentFingerprint'), '', 240),
        measuredAt: safeText(safeField(complexity, 'measuredAt'), '', 120) || null,
        language: safeText(safeField(complexity, 'language') || safeField(config, 'language'), '', 80),
      },
      explicit: !!raw,
      authorized,
    };
  };
  const getInstructionalTextRecord = (item) => {
    const profile = getInstructionalTextProfile(item);
    const itemType = (() => {
      try { return item && typeof item === 'object' ? item.type : ''; } catch (_) { return ''; }
    })();
    const isTextArtifact = item && (itemType === 'analysis' || itemType === 'simplified' || profile.form === 'same-text-supported');
    if (!profile.explicit && !isTextArtifact) return undefined;
    return {
      schemaVersion: profile.schemaVersion,
      role: profile.role,
      form: profile.form,
      sourceArtifactId: profile.sourceArtifactId,
      primaryArtifactId: profile.primaryArtifactId,
      designationSource: profile.designationSource,
      replacementAuthorization: profile.replacementAuthorization,
      complexity: profile.complexity,
    };
  };
  const getInstructionalTextBadge = (item) => {
    const itemType = (() => {
      try { return item && typeof item === 'object' ? item.type : ''; } catch (_) { return ''; }
    })();
    // Other resources can retain their source reading's metadata without
    // becoming reading texts themselves.
    if (itemType !== 'analysis' && itemType !== 'simplified') return null;
    const profile = getInstructionalTextProfile(item);
    const contract = typeof window !== 'undefined' && window.AlloModules?.InstructionalContext;
    const formLabel = contract?.getReadingArtifactLabel?.(item)
      || (profile.form === 'adapted' ? 'Adapted text' : profile.form === 'same-text-supported' ? 'Original with supports' : 'Source text');
    const roleLabel = contract?.getReadingRoleLabel?.(item)
      || (profile.role === 'primary' ? 'Main reading' : profile.role === 'supplemental' ? 'Supporting reading' : 'Not designated');
    const needsReview = profile.role === 'primary' && profile.form === 'adapted' && !profile.authorized;
    const unavailable = profile.form === 'same-text-supported' && !contract?.isSupportedOriginal?.(item);
    return {
      label: formLabel + ' · ' + roleLabel + (needsReview ? (" " + _alloS2T("history_panel.ui.needs_educator_confirmation", "— needs educator confirmation")) : ''),
      tone: needsReview || unavailable ? 'amber' : profile.role === 'primary' ? 'blue' : profile.role === 'supplemental' ? 'violet' : 'slate',
    };
  };
  const shareResourcePackToCommunity = () => {
    let visibleItemsCandidate = history;
    try {
      if (typeof getFilteredHistory === 'function') visibleItemsCandidate = getFilteredHistory();
    } catch (_) { visibleItemsCandidate = []; }
    const visibleItems = getSafeArraySnapshot(visibleItemsCandidate);
    if (visibleItems.length === 0) {
      addToast && addToast(t('history.empty_general') || 'No resources to share yet.', 'info');
      return;
    }
    // Community publication has no complete preserved-reading contract yet.
    // Refuse this payload instead of silently losing its source or annotations.
    if (visibleItems.some(item => getSafeArtifactField(item, 'sourceSnapshot')
      || getSafeArtifactField(item, 'readingSupports')
      || getInstructionalTextProfile(item).form === 'same-text-supported')) {
      addToast && addToast(_hpCopy(t, 'history.share_preserved_unsupported', 'This pack contains preserved reading sources. Community sharing does not support them yet. Use a student resource pack or document export.'), 'warning');
      return;
    }
    const activeUnit = Array.isArray(units) ? units.find(u => u.id === activeUnitId) : null;
    const packTitle = activeUnit && activeUnitId !== 'all' && activeUnitId !== 'uncategorized'
      ? activeUnit.name
      : (isTeacherMode ? 'AlloFlow resource pack' : 'My AlloFlow resources');
    // Privacy + size gate: run the pack through the same sanitizer the cloud
    // sync uses (strips child voice audioRecording, base64 images/avatars,
    // adventure scene blobs) before it leaves the device as a community
    // submission. Fail CLOSED if the sanitizer module hasn't loaded — raw
    // history items can carry biometric-class student audio.
    const sanitizeForCloud = (typeof window !== 'undefined' && typeof window.sanitizeHistoryForCloud === 'function') ? window.sanitizeHistoryForCloud : null;
    const stripU = (typeof window !== 'undefined' && typeof window.stripUndefined === 'function') ? window.stripUndefined : (x => x);
    if (!sanitizeForCloud) {
      addToast && addToast(t('history.share_pack_not_ready') || 'Sharing is still warming up — try again in a moment.', 'info');
      return;
    }
    try {
      const shareProfiles = visibleItems.map(item => ({ item, profile: getInstructionalTextProfile(item) }));
      const validPrimaryCount = shareProfiles.filter(({ profile }) => profile.role === 'primary' && (profile.form !== 'adapted' || profile.authorized)).length;
      const supplementalCount = shareProfiles.filter(({ profile }) => profile.role === 'supplemental').length;
      const unspecifiedAdaptedCount = shareProfiles.filter(({ profile }) => profile.role === 'unspecified' && profile.form === 'adapted').length;
      const unauthorizedPrimaryAdaptationCount = shareProfiles.filter(({ profile }) => profile.role === 'primary' && profile.form === 'adapted' && !profile.authorized).length;
      const textAccessPreflight = {
        schemaVersion: 1,
        primaryCount: validPrimaryCount,
        supplementalCount,
        unspecifiedAdaptedCount,
        supplementalWithoutPrimary: supplementalCount > 0 && validPrimaryCount === 0,
        unspecifiedAdaptedWithoutPrimary: unspecifiedAdaptedCount > 0 && validPrimaryCount === 0,
        unauthorizedPrimaryAdaptationCount,
        advisoryOnly: true,
      };
      if (textAccessPreflight.supplementalWithoutPrimary) {
        addToast && addToast(_hpCopy(t, 'history.share_supplemental_no_primary', 'This pack includes a supplemental adapted text but no designated primary text. Confirm that readers will receive the primary text separately.'), 'warning');
      } else if (textAccessPreflight.unspecifiedAdaptedWithoutPrimary) {
        addToast && addToast(_hpCopy(t, 'history.share_unspecified_no_primary', 'This pack includes an adapted text whose instructional role is not set and no designated primary text. Review the relationship before publishing.'), 'warning');
      } else if (unauthorizedPrimaryAdaptationCount > 0) {
        addToast && addToast(_hpCopy(t, 'history.share_unauthorized_primary', 'An adapted text is marked primary without an explicit educator replacement decision. Review its role before publishing.'), 'warning');
      }
      const cleanedItems = stripU(sanitizeForCloud(visibleItems.map(item => {
        const rawConfig = getSafeArtifactField(item, 'config');
        const config = rawConfig && typeof rawConfig === 'object' ? rawConfig : null;
        return {
          id: getSafeArtifactField(item, 'id'),
          type: getSafeArtifactField(item, 'type'),
          title: getSafeArtifactField(item, 'title'),
          timestamp: getSafeArtifactField(item, 'timestamp'),
          data: getSafeArtifactField(item, 'data'),
          meta: getSafeArtifactField(item, 'meta'),
          // Preserve instructional metadata without publishing free-form custom
          // instructions, roster labels, interests, or other potentially
          // identifying configuration fields to the community catalog.
          config: config ? {
            grade: getSafeArtifactField(config, 'grade'),
            language: getSafeArtifactField(config, 'language'),
            standards: getSafeArtifactField(config, 'standards'),
            standardsContext: getSafeArtifactField(config, 'standardsContext'),
            instructionalContext: getSafeArtifactField(config, 'instructionalContext'),
          } : undefined,
          instructionalContext: getSafeArtifactField(item, 'instructionalContext')
            || getSafeArtifactField(config, 'instructionalContext'),
          standardsContext: getSafeArtifactField(item, 'standardsContext'),
          instructionalText: getInstructionalTextRecord(item),
          localStats: getSafeArtifactField(item, 'localStats'),
          targetGradeLevel: getSafeArtifactField(item, 'targetGradeLevel'),
        };
      })));
      (typeof window !== 'undefined' && typeof window.__alloSafeSetItem === 'function' ? window.__alloSafeSetItem : localStorage.setItem.bind(localStorage))('alloflow_pending_submission', JSON.stringify({
        title: packTitle,
        source_type: 'resource-pack',
        payload: {
          type: 'resource-pack',
          title: packTitle,
          activeUnitId,
          unitName: activeUnit ? activeUnit.name : null,
          itemCount: visibleItems.length,
          // Media/audio were stripped by the sanitizer above; catalog UIs
          // should disclose this rather than implying full-fidelity resources.
          mediaStripped: true,
          textAccessPreflight,
          items: cleanedItems
        }
      }));
      if (typeof setIsCommunityCatalogOpen === 'function') setIsCommunityCatalogOpen(true);
    } catch (err) {
      addToast && addToast(_hpCopy(t, 'history.submit_form_open_failed', 'Could not open submission form: {error}').replace('{error}', String((err && err.message) || '')), 'error');
    }
  };

  const [isOrganizing, setIsOrganizing] = React.useState(false);
  const [resourceActionsId, setResourceActionsId] = React.useState(null);
  const [, setStationListTick] = React.useState(0);
  const [confirmDeleteStationKey, setConfirmDeleteStationKey] = React.useState('');
  const resourceUiText = (key, fallback) => { const value = t(key); return value && value !== key ? value : fallback; };
  const [resourceSearch, setResourceSearch] = React.useState('');
  const [resourceTypeFilter, setResourceTypeFilter] = React.useState('all');
  const [resourceLanguageFilter, setResourceLanguageFilter] = React.useState('');
  // Lesson parts are a teacher planning aid: colours on by default, remembered per browser.
  const canShowLessonParts = !!isTeacherMode && !isIndependentMode && !isParentMode;
  const [lessonPartColors, setLessonPartColors] = React.useState(() => {
    try { return window.localStorage.getItem('alloflow_history_phase_colors') !== 'off'; } catch (_) { return true; }
  });
  const changeLessonPartColors = on => {
    setLessonPartColors(on);
    try { if (typeof window !== 'undefined' && typeof window.__alloSafeSetItem === 'function') window.__alloSafeSetItem('alloflow_history_phase_colors', on ? 'on' : 'off'); else window.localStorage.setItem('alloflow_history_phase_colors', on ? 'on' : 'off'); } catch (_) {}
  };
  const _lessonPartNames = { hook: 'Hook / Engagement', directInstruction: 'Direct Instruction',
    guidedPractice: 'Guided Practice', independentPractice: 'Independent Practice', closure: 'Closure & Assessment' };
  const lessonPartLabel = phase => resourceUiText('lesson_headers.teacher.' + phase,
    (phase && Object.prototype.hasOwnProperty.call(_lessonPartNames, phase)) ? _lessonPartNames[phase] : phase);
  const lessonPartOf = item => {
    try {
      const api = window.AlloModules && window.AlloModules.UtilsPure;
      if (api && typeof api.lessonPhaseFor === 'function') return api.lessonPhaseFor(item);
    } catch (_) {}
    return { phase: null, automatic: null, chosen: null };
  };
  const lessonPartPhases = (() => {
    try { const list = window.AlloModules.UtilsPure.LESSON_PHASES; return Array.isArray(list) ? list : []; } catch (_) { return []; }
  })();
  const canChooseLessonPart = canShowLessonParts && typeof props.onSetLessonPhase === 'function' && lessonPartPhases.length > 0;
  const [isMoreActionsOpen, setIsMoreActionsOpen] = React.useState(false);
  // Bulk filing. An older host without handleMoveAllToUnit also ignores the
  // create-unit option, so both controls stay hidden there.
  const canMoveInBulk = typeof handleMoveAllToUnit === 'function';
  const [moveAllTarget, setMoveAllTarget] = React.useState('');
  const [moveUnfiledOnCreate, setMoveUnfiledOnCreate] = React.useState(false);
  const moveAllBarRef = React.useRef(null);
  React.useEffect(() => { if (!isUnitModalOpen) setMoveUnfiledOnCreate(false); }, [isUnitModalOpen]);
  const moveUiText = (key, fallback, values) => {
    const value = t(key, values);
    if (value && value !== key) return value;
    return Object.keys(values || {}).reduce((text, name) => text.split('{' + name + '}').join(String(values[name])), fallback);
  };
  const moreActionsButtonRef = React.useRef(null);
  const moreActionsMenuRef = React.useRef(null);
  const getSafeArtifactField = (item, field) => {
    try { return item && typeof item === 'object' ? item[field] : undefined; }
    catch (_) { return undefined; }
  };
  const getSafeArraySnapshot = (value, max = 10000) => {
    try { if (!Array.isArray(value)) return []; } catch (_) { return []; }
    let declaredLength;
    try { declaredLength = value.length; } catch (_) { return []; }
    if (!Number.isSafeInteger(declaredLength) || declaredLength < 0) return [];
    const length = Math.min(declaredLength, max);
    const snapshot = new Array(length);
    for (let index = 0; index < length; index += 1) {
      try { snapshot[index] = value[index]; } catch (_) { snapshot[index] = null; }
    }
    return snapshot;
  };
  let unitFilteredHistoryCandidate = history;
  try {
    if (typeof getFilteredHistory === 'function') unitFilteredHistoryCandidate = getFilteredHistory();
  } catch (_) { unitFilteredHistoryCandidate = []; }
  const unitFilteredHistory = getSafeArraySnapshot(unitFilteredHistoryCandidate);
  const safeHistory = getSafeArraySnapshot(history);
  // HISTORY_DISPLAY_FORMAT_START
  const getSafeRowText = (value, fallback = '', max = 240) => {
    const candidate = typeof value === 'string' || typeof value === 'number' ? String(value) : '';
    const fallbackText = typeof fallback === 'string' || typeof fallback === 'number' ? String(fallback) : '';
    return (candidate || fallbackText).replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max);
  };
  const getSafeRowDate = (value) => {
    try {
      const candidate = value instanceof Date
        ? new Date(value.getTime())
        : (typeof value === 'string' || typeof value === 'number' ? new Date(value) : null);
      return candidate && Number.isFinite(candidate.getTime()) ? candidate : null;
    } catch (_) { return null; }
  };
  // Keep caches local to this render so language and title-provider changes
  // are reflected immediately, including providers whose function identity is stable.
  let historyDateFormatter = null;
  const formatHistoryDate = (date) => {
    if (!historyDateFormatter && typeof Intl === 'object' && typeof Intl.DateTimeFormat === 'function') {
      historyDateFormatter = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
    }
    return historyDateFormatter
      ? historyDateFormatter.format(date)
      : date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  };
  const resourceTypeLabelCache = new Map();
  const getResourceTypeLabel = (type) => {
    if (resourceTypeLabelCache.has(type)) return resourceTypeLabelCache.get(type);
    let localizedTitle = '';
    try { localizedTitle = getDefaultTitle(type); } catch (_) {}
    const fallback = getSafeRowText(type, 'resource', 100)
      .replace(/[-_]+/g, ' ').replace(/\b\w/g, letter => letter.toUpperCase());
    const label = getSafeRowText(localizedTitle, fallback, 160);
    resourceTypeLabelCache.set(type, label);
    return label;
  };
  const getHistoryDisplayTitle = (type, title, fallback, item) => {
    const safeTitle = getSafeRowText(title, fallback, 240);
    const translated = getSafeArtifactField(item, 'translationOf') || getSafeArtifactField(getSafeArtifactField(item, 'config'), 'translationOf');
    return !translated && ['lesson-plan', 'directions'].includes(type) && /^(?:(?:UDL\s+)?Lesson Plan|Assignment Directions)$/i.test(safeTitle)
      ? getResourceTypeLabel(type) : safeTitle;
  };
  const getHistoryDisplayMeta = (type, meta) => {
    const safeMeta = typeof meta === 'string' ? meta.trim().slice(0, 500) : '';
    return type === 'lesson-plan' ? safeMeta.replace(/(^|[|·•–—]\s*|\s+-\s+)UDL[\s-]+Aligned(?=\s*(?:[|·•–—]|$)|\s+-\s+)/gi, (_, prefix) => prefix + getResourceTypeLabel(type)) : safeMeta;
  };
  // HISTORY_DISPLAY_FORMAT_END
  // Scan each unit at most once per render, stopping as soon as a row matches.
  // Keep the first normalized ID, matching Array.find even for duplicate IDs.
  // HISTORY_UNIT_LOOKUP_START
  let historyUnitsById = null;
  let nextHistoryUnitIndex = 0;
  const getHistoryRowUnit = (unitId) => {
    if (!unitId || !Array.isArray(units)) return null;
    if (!historyUnitsById) historyUnitsById = new Map();
    if (historyUnitsById.has(unitId)) return historyUnitsById.get(unitId);
    while (nextHistoryUnitIndex < units.length) {
      const unit = units[nextHistoryUnitIndex++];
      const id = getSafeRowText(getSafeArtifactField(unit, 'id'), '', 160);
      if (!historyUnitsById.has(id)) historyUnitsById.set(id, unit);
      if (id === unitId) return unit;
    }
    return undefined;
  };
  // HISTORY_UNIT_LOOKUP_END
  const resourceTypes = Array.from(new Set(unitFilteredHistory
    .map(item => getSafeRowText(getSafeArtifactField(item, 'type'), '', 100))
    .filter(Boolean)))
    .sort((a, b) => getResourceTypeLabel(a).localeCompare(getResourceTypeLabel(b)));
  const displayedResourceTypes = resourceTypeFilter !== 'all' && !resourceTypes.includes(resourceTypeFilter)
    ? [resourceTypeFilter, ...resourceTypes]
    : resourceTypes;
  const languagePipeline = window.AlloModules?.TextPipelineHelpers;
  const uiLanguage = props.currentUiLanguage || (typeof document === 'undefined' ? 'en' : document.documentElement.lang || 'en');
  const normalizeSavedLanguage = value => {
    if (typeof value !== 'string') return '';
    const name = getSafeRowText(value, '', 80);
    if (!/\p{L}/u.test(name) || /^(all selected languages|all-selected|all \+ english|multilingual|app|auto|off|unknown|und)$/i.test(name)) return '';
    return languagePipeline?.normalizeLanguageName?.(name) || name;
  };
  const languageLabel = name => languagePipeline?.languageLabels?.(name, uiLanguage)?.inUi || name;
  const savedField = getSafeArtifactField;
  const textPresent = value => typeof value === 'string' && !!value.trim();
  const savedEntries = value => {
    try { return value && typeof value === 'object' ? Object.entries(value) : []; } catch (_) { return []; }
  };
  const glossaryTranslationPresent = value => {
    const normalize = window.AlloModules?.normalizeGlossaryTranslation;
    if (typeof normalize === 'function') {
      try { return textPresent(normalize(value)?.spoken); } catch (_) { return false; }
    }
    return textPresent(value) || ['text', 'translation', 'term', 'word', 'def', 'definition', 'meaning']
      .some(key => textPresent(savedField(value, key)));
  };
  const hasCompanionText = (data) => {
    const seen = new WeakSet();
    const pending = [data];
    let inspected = 0;
    while (pending.length && inspected++ < 4000) {
      const value = pending.pop();
      if (typeof value === 'string') {
        const marker = /---\s*(?:ENGLISH\s+)?TRANSLATION\s*---/i.exec(value);
        if (marker && value.slice(marker.index + marker[0].length).trim()) return true;
        continue;
      }
      if (!value || typeof value !== 'object' || seen.has(value)) continue;
      seen.add(value);
      for (const [key, child] of savedEntries(value)) {
        if ((/_en$/i.test(key) || key === 'translatedText') &&
            (textPresent(child) || (Array.isArray(child) && child.some(textPresent)))) return true;
        if (typeof child === 'object' || textPresent(child) && !child.startsWith('data:')) pending.push(child);
      }
    }
    return false;
  };
  const getResourceLanguages = item => {
    const type = savedField(item, 'type');
    const data = savedField(item, 'data');
    const config = savedField(item, 'config');
    const languages = new Map();
    const add = raw => {
      const name = normalizeSavedLanguage(raw);
      if (name) languages.set(name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), name);
    };
    const addNamedTranslations = (translations, hasText) => {
      for (const [name, value] of savedEntries(translations)) if (hasText(value)) add(name);
    };
    const snapshot = type === 'adventure' && savedField(data, 'snapshot');
    const savedAdventureMode = type === 'adventure' && (savedField(config, 'adventureLanguageMode')
      || savedField(savedField(snapshot, '_adventureConfig'), 'languageMode'));
    const isTranslatedAdventure = type === 'adventure' && (savedField(item, 'translationOf') || savedField(config, 'translationOf'));
    const adventureMode = !isTranslatedAdventure && savedAdventureMode;
    const isMixedAdventure = typeof adventureMode === 'string' && /^all \+ english$/i.test(adventureMode);
    if (type === 'glossary') {
      try {
        add(languagePipeline?.getGlossaryBaseLanguage?.(item)
          || savedField(item, 'baseLanguage') || savedField(config, 'baseLanguage') || 'English');
      } catch (_) {}
      const snapshotRows = getSafeArraySnapshot(data);
      const rows = snapshotRows.length ? snapshotRows : getSafeArraySnapshot(savedField(data, 'terms'));
      for (const row of rows) {
        if (textPresent(savedField(row, 'term'))) add(savedField(row, 'termLanguage') || savedField(row, 'baseLanguage'));
        if (textPresent(savedField(row, 'def'))) add(savedField(row, 'definitionLanguage'));
        addNamedTranslations(savedField(row, 'translations'), glossaryTranslationPresent);
      }
    } else if (!isMixedAdventure) {
      const gradeProfile = savedField(savedField(item, 'instructionalText') || savedField(config, 'instructionalText'), 'complexity');
      const sourceSnapshot = savedField(item, 'sourceSnapshot');
      const primaryLanguage = [type === 'analysis' && savedField(data, 'sourceLanguage'),
        type === 'analysis' && savedField(sourceSnapshot, 'language'),
        typeof adventureMode === 'string' && adventureMode.replace(/ \+ English$/i, ''),
        savedField(config, 'language'), savedField(item, 'language'), savedField(gradeProfile, 'language'),
        savedField(item, 'sourceLanguage'), savedField(data, 'sourceLanguage'), savedField(data, 'language'),
        savedField(savedField(data, 'lessonRef'), 'language'), savedField(sourceSnapshot, 'language')]
        .find(value => normalizeSavedLanguage(value));
      add(primaryLanguage);
    }
    const savedContentLanguages = isTranslatedAdventure && savedAdventureMode ? undefined : savedField(config, 'contentLanguages');
    for (const name of getSafeArraySnapshot(savedContentLanguages, 80)) add(name);
    if (type === 'analysis') {
      addNamedTranslations(savedField(data, 'sourceTranslations'), textPresent);
      addNamedTranslations(savedField(data, 'reportTranslations'), report => savedEntries(report).length > 0);
      if (textPresent(savedField(data, 'translatedText'))) add(savedField(data, 'translatedTextLanguage'));
    } else if (type === 'adventure' && !isTranslatedAdventure && savedContentLanguages === undefined) {
      const scene = savedField(snapshot, 'currentScene');
      for (const name of getSafeArraySnapshot(savedField(scene, 'contentLanguages'), 80)) add(name);
    } else if (type !== 'glossary' && (type !== 'adventure' || isTranslatedAdventure)) {
      try {
        const target = normalizeSavedLanguage(languagePipeline?.getArtifactTranslationTarget?.(item)
          || savedField(config, 'attachedTranslationTarget') || savedField(item, 'translationTarget')
          || savedField(config, 'translationTarget') || 'English');
        if (target && ![...languages.values()].some(name => name === target) && hasCompanionText(data)) add(target);
      } catch (_) {}
    }
    return { languages, isMixedAdventure };
  };
  const resourceLanguages = new Map(unitFilteredHistory.map(item => [item, getResourceLanguages(item)]));
  const languageOptions = new Map();
  for (const { languages } of resourceLanguages.values()) {
    for (const [key, name] of languages) if (!languageOptions.has(key)) languageOptions.set(key, languageLabel(name));
  }
  const canFilterResourceLanguages = languageOptions.size > 1;
  const sortedLanguageOptions = [...languageOptions].sort((a, b) => a[1].localeCompare(b[1]));
  const activeResourceLanguage = canFilterResourceLanguages && languageOptions.has(resourceLanguageFilter) ? resourceLanguageFilter : '';
  const normalizedResourceSearch = resourceSearch.trim().toLocaleLowerCase();
  const isResourceFilterActive = normalizedResourceSearch.length > 0 || resourceTypeFilter !== 'all' || !!activeResourceLanguage;
  const filteredHistory = unitFilteredHistory.filter(item => {
    if (!item) return false;
    const itemType = getSafeRowText(getSafeArtifactField(item, 'type'), '', 100);
    if (resourceTypeFilter !== 'all' && itemType !== resourceTypeFilter) return false;
    if (activeResourceLanguage && !resourceLanguages.get(item)?.languages.has(activeResourceLanguage)) return false;
    if (!normalizedResourceSearch) return true;
    let fallbackDefaultTitle = 'Resource';
    try { fallbackDefaultTitle = getDefaultTitle(itemType); } catch (_) {}
    const itemTitle = getHistoryDisplayTitle(itemType,
      getSafeArtifactField(item, 'title'),
      getSafeRowText(fallbackDefaultTitle, 'Resource', 240), item
    );
    const rawMeta = getSafeArtifactField(item, 'meta');
    const itemMeta = getHistoryDisplayMeta(itemType, rawMeta);
    return [itemTitle, itemMeta, itemType, getResourceTypeLabel(itemType)]
      .join(' ').toLocaleLowerCase().includes(normalizedResourceSearch);
  });
  // New resources join the end of a long list, so the latest audit also gets a fixed place at
  // the top, whatever unit or filter is showing.
  const latestAudit = isTeacherMode && !isIndependentMode && !isParentMode
    ? safeHistory.filter(item => item && getSafeArtifactField(item, 'type') === 'alignment-report').reduce((latest, item) => {
      const time = value => getSafeRowDate(getSafeArtifactField(value, 'timestamp'))?.getTime() || 0;
      return !latest || time(item) >= time(latest) ? item : latest;
    }, null) : null;
  const latestAuditOverall = getSafeArtifactField(getSafeArtifactField(getSafeArtifactField(latestAudit, 'data'), 'comprehensive'), 'overall');
  const latestAuditFinal = getSafeArtifactField(latestAuditOverall, 'score');
  const latestAuditProvisional = getSafeArtifactField(latestAuditOverall, 'provisionalScore');
  const latestAuditScore = Number.isFinite(latestAuditFinal) ? latestAuditFinal + '/100'
    : Number.isFinite(latestAuditProvisional) ? latestAuditProvisional + '/100*' : '';
  const legacyRowIdentityRef = React.useRef({ ids: new WeakMap(), sequence: 0 });
  const getPersistedArtifactInstanceId = (item) => {
    try {
      const value = item && typeof item === 'object' ? item._artifactInstanceId : '';
      return typeof value === 'string' && /^artifact-[A-Za-z0-9_-]{8,128}$/.test(value) ? value : '';
    } catch (_) { return ''; }
  };
  const getSafePublicArtifactId = (item) => {
    try {
      const value = getSafeArtifactField(item, 'id');
      return typeof value === 'string' || typeof value === 'number' ? String(value).slice(0, 240) : '';
    } catch (_) { return ''; }
  };
  const getHistoryRowInstanceId = (item) => {
    const persisted = getPersistedArtifactInstanceId(item);
    if (persisted) return persisted;
    if (!item || typeof item !== 'object') return 'legacy-row-empty';
    const registry = legacyRowIdentityRef.current;
    let fallback = registry.ids.get(item);
    if (!fallback) {
      registry.sequence += 1;
      fallback = 'legacy-row-' + registry.sequence;
      registry.ids.set(item, fallback);
    }
    return fallback;
  };
  const generatedArtifactInstanceId = getPersistedArtifactInstanceId(generatedContent);
  const publicHistoryIdCounts = new Map();
  safeHistory.forEach(item => {
    const publicId = getSafePublicArtifactId(item);
    if (publicId) publicHistoryIdCounts.set(publicId, (publicHistoryIdCounts.get(publicId) || 0) + 1);
  });
  const canReorderResources = isOrganizing && !isSyncMode && !isResourceFilterActive;
  const resourceSearchRef = React.useRef(null);
  const clearResourceFilters = () => {
    setResourceSearch('');
    setResourceTypeFilter('all');
    setResourceLanguageFilter('');
    if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
      window.requestAnimationFrame(() => {
        try {
          const active = document.activeElement;
          if ((!active || active === document.body || !active.isConnected) && resourceSearchRef.current && resourceSearchRef.current.isConnected) {
            resourceSearchRef.current.focus();
          }
        } catch (_) {}
      });
    }
  };
  // "Uncategorized" includes resources whose unit no longer exists, matching the host filter.
  const knownUnitIds = new Set((Array.isArray(units) ? units : [])
    .map(unit => getSafeRowText(getSafeArtifactField(unit, 'id'), '', 160)).filter(Boolean));
  const unfiledCount = safeHistory.filter(item => item && getSafeArtifactField(item, 'id') && getSafeArtifactField(item, 'type')
    && !knownUnitIds.has(getSafeRowText(getSafeArtifactField(item, 'unitId'), '', 160))).length;
  const moveAllTargetId = knownUnitIds.has(moveAllTarget) ? moveAllTarget : '';
  const showMoveAll = canMoveInBulk && isTeacherMode && !isIndependentMode && !isSyncMode
    && activeUnitId === 'uncategorized' && filteredHistory.length > 0;
  const moveAllShown = () => {
    if (!moveAllTargetId) return;
    const panel = moveAllBarRef.current?.closest('#tour-history-panel');
    const ids = filteredHistory.map(item => getPersistedArtifactInstanceId(item) || getSafePublicArtifactId(item));
    if (!handleMoveAllToUnit(ids, moveAllTargetId)) return;
    setMoveAllTarget('');
    // Every shown row leaves this view, so the bar unmounts; keep focus in the panel.
    scheduleFrame(() => panel?.querySelector('[data-help-key="history_filter_unit_select"]')?.focus());
  };
  const createUnit = () => handleCreateUnit(canMoveInBulk && moveUnfiledOnCreate && unfiledCount > 0
    ? { moveUncategorized: true } : undefined);
  const moveMenuRef = React.useRef(null);
  const moveTriggerRef = React.useRef(null);
  const movePanelRef = React.useRef(null);
  const moveMenuEdgeRef = React.useRef('first');
  const moveFocusFrameRef = React.useRef(null);
  const pendingFramesRef = React.useRef(new Set());
  const scheduleFrame = (cb) => {
    if (typeof window === 'undefined' || typeof window.requestAnimationFrame !== 'function') return;
    const id = window.requestAnimationFrame(() => {
      pendingFramesRef.current.delete(id);
      cb();
    });
    pendingFramesRef.current.add(id);
  };
  const focusMoveItem = (edge = 'first') => {
    const items = moveMenuRef.current?.querySelectorAll('[role="menuitem"]:not(:disabled)');
    (edge === 'last' ? items?.[items.length - 1] : items?.[0])?.focus();
  };
  const openMoveMenu = (event, itemId, edge = 'first') => {
    moveTriggerRef.current = event.currentTarget;
    movePanelRef.current = event.currentTarget.closest('#tour-history-panel');
    moveMenuEdgeRef.current = edge;
    if (movingItemId === itemId) focusMoveItem(edge);
    else setMovingItemId(itemId);
  };
  const closeMoveMenu = (restoreFocus = false) => {
    setMovingItemId(null);
    if (moveFocusFrameRef.current !== null) window.cancelAnimationFrame(moveFocusFrameRef.current);
    if (restoreFocus) {
      const trigger = moveTriggerRef.current;
      const panel = movePanelRef.current;
      moveFocusFrameRef.current = window.requestAnimationFrame(() => {
        moveFocusFrameRef.current = null;
        // A move can remove the row from the selected unit's results.
        (trigger?.isConnected ? trigger : panel?.querySelector('[data-help-key="history_filter_unit_select"]'))?.focus();
      });
    }
  };
  const selectMoveUnit = (itemId, unitId) => {
    handleMoveToUnit(itemId, unitId);
    closeMoveMenu(true);
  };
  const handleMoveMenuKeyDown = (event) => {
    const items = Array.from(event.currentTarget.querySelectorAll('[role="menuitem"]:not(:disabled)'));
    const current = items.indexOf(document.activeElement);
    let next;
    if (event.key === 'Escape') {
      if (event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
      event.preventDefault();
      event.stopPropagation();
      closeMoveMenu(true);
      return;
    }
    if (event.key === 'Tab') {
      // Native Tab continues from the trigger instead of traversing menu items.
      moveTriggerRef.current?.focus();
      closeMoveMenu(false);
      return;
    }
    if (!items.length) return;
    if (event.ctrlKey || event.altKey || event.metaKey) return;
    if (event.key === 'ArrowDown') next = (current + 1) % items.length;
    else if (event.key === 'ArrowUp') next = (current - 1 + items.length) % items.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = items.length - 1;
    else if (event.key.length === 1 && event.key !== ' ' && !event.ctrlKey && !event.altKey && !event.metaKey) {
      const key = event.key.toLocaleLowerCase();
      next = items.findIndex((_, offset) => items[(current + 1 + offset) % items.length].textContent.trim().toLocaleLowerCase().startsWith(key));
      if (next < 0) return;
      next = (current + 1 + next) % items.length;
    } else return;
    event.preventDefault();
    items[next]?.focus();
  };
  React.useLayoutEffect(() => {
    const menu = moveMenuRef.current;
    const trigger = moveTriggerRef.current;
    if (!movingItemId || !menu || !trigger) return undefined;
    const position = () => {
      const rect = trigger.getBoundingClientRect();
      const box = menu.getBoundingClientRect();
      menu.style.left = Math.max(8, Math.min(rect.left, window.innerWidth - box.width - 8)) + 'px';
      menu.style.top = (rect.bottom + 4 + box.height <= window.innerHeight - 8 ? rect.bottom + 4 : Math.max(8, rect.top - box.height - 4)) + 'px';
    };
    position();
    focusMoveItem(moveMenuEdgeRef.current);
    const dismiss = (event) => {
      if (!menu.contains(event.target) && !trigger.contains(event.target)) setMovingItemId(null);
    };
    document.addEventListener('pointerdown', dismiss);
    window.addEventListener('resize', position);
    document.addEventListener('scroll', position, { capture: true, passive: true });
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      window.removeEventListener('resize', position);
      document.removeEventListener('scroll', position, { capture: true });
    };
  }, [movingItemId]);
  React.useEffect(() => () => {
    if (moveFocusFrameRef.current !== null) window.cancelAnimationFrame(moveFocusFrameRef.current);
    pendingFramesRef.current.forEach(id => window.cancelAnimationFrame(id));
    pendingFramesRef.current.clear();
  }, []);

  const focusMoreAction = (edge = 'first') => {
    scheduleFrame(() => {
      const menuItems = moreActionsMenuRef.current
        ? Array.from(moreActionsMenuRef.current.querySelectorAll('[role="menuitem"]:not(:disabled)'))
        : [];
      const target = edge === 'last' ? menuItems[menuItems.length - 1] : menuItems[0];
      if (target) target.focus();
    });
  };
  const openMoreActions = (edge = 'first') => {
    setIsMoreActionsOpen(true);
    focusMoreAction(edge);
  };
  const closeMoreActions = (restoreFocus = false) => {
    setIsMoreActionsOpen(false);
    if (restoreFocus) {
      scheduleFrame(() => {
        if (moreActionsButtonRef.current) moreActionsButtonRef.current.focus();
      });
    }
  };
  const handleMoreActionsMenuKeyDown = (e) => {
    const menuItems = Array.from(e.currentTarget.querySelectorAll('[role="menuitem"]:not(:disabled)'));
    const currentIndex = menuItems.indexOf(document.activeElement);
    let nextIndex = currentIndex;
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    if (e.key === 'ArrowDown') nextIndex = currentIndex < 0 ? 0 : (currentIndex + 1) % menuItems.length;
    else if (e.key === 'ArrowUp') nextIndex = currentIndex < 0 ? menuItems.length - 1 : (currentIndex - 1 + menuItems.length) % menuItems.length;
    else if (e.key === 'Home') nextIndex = 0;
    else if (e.key === 'End') nextIndex = menuItems.length - 1;
    else if (e.key === 'Escape') {
      if (e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229) return;
      e.preventDefault();
      e.stopPropagation();
      closeMoreActions(true);
      return;
    } else if (e.key === 'Tab') {
      closeMoreActions(false);
      return;
    } else return;
    e.preventDefault();
    if (menuItems[nextIndex]) menuItems[nextIndex].focus();
  };

  React.useEffect(() => {
    clearResourceFilters();
    setIsMoreActionsOpen(false);
    setIsOrganizing(false);
    setResourceActionsId(null);
  }, [activeUnitId]);

  React.useEffect(() => {
    setResourceActionsId(null);
    if (movingItemId) setMovingItemId(null);
    if (isSyncMode) setIsOrganizing(false);
  }, [activeUnitId, resourceSearch, resourceTypeFilter, activeResourceLanguage, isSyncMode]);

  React.useEffect(() => {
    if (resourceLanguageFilter && !activeResourceLanguage) setResourceLanguageFilter('');
  }, [resourceLanguageFilter, activeResourceLanguage]);

  const finishResourceRename = (event, itemInstanceId, cancel = false) => {
    if (cancel) handleCancelEdit(event); else handleSaveEdit(event);
    scheduleFrame(() => document.getElementById('history-actions-trigger-' + itemInstanceId)?.focus());
  };
  const safeLastSaved = getSafeRowDate(lastSaved);

  // SEL tool links: a #sel-hub/<toolId> link anywhere in rendered text is handled by
  // sel_hub_module.js (window.SelHub.toolLinks), which loads at boot but only mounts
  // its component while the hub is open. This panel is mounted for every student
  // session, so it lends the open setter through one window slot. Order-independent:
  // the hub reads the slot at click time, so neither module has to load first.
  React.useEffect(() => {
    if (typeof window === 'undefined' || typeof setShowSelHub !== 'function') return undefined;
    const opener = () => {
      if (typeof setSelHubTab === 'function') setSelHubTab('explore');
      setShowSelHub(true);
    };
    window.__alloSelHubOpener = opener;
    return () => { if (window.__alloSelHubOpener === opener) window.__alloSelHubOpener = null; };
  }, [setShowSelHub, setSelHubTab]);

  return (
            <div
                id="tour-history-panel"
                data-help-key="history_panel"
                data-history-theme={historyTheme}
                onKeyDown={(e) => {
                    if (e.defaultPrevented || e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return;
                    if (e.key === 'Escape' && isHistoryMaximized && !isMoreActionsOpen && !isUnitModalOpen && !movingItemId && editingId === null && !resourceSearch && typeof handleToggleIsHistoryMaximized === 'function') {
                        e.preventDefault();
                        e.stopPropagation();
                        handleToggleIsHistoryMaximized();
                    }
                }}
                className={`allo-premium-history bg-white text-slate-900 rounded-2xl p-4 border border-slate-200 shadow-xl shadow-slate-900/5 flex flex-col shrink-0 transition-all duration-300 motion-reduce:transition-none ${isHistoryMaximized ? 'fixed inset-4 z-[190] h-auto' : (!isTeacherMode ? 'h-full' : 'flex-grow min-h-[500px]')}`}
            >
                <style>{HISTORY_PANEL_THEME_CSS}</style>
                <div className="flex flex-col gap-3 mb-3 shrink-0">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="flex min-w-0 flex-col">
                            <h3 className="font-bold text-base text-slate-950 flex items-center gap-2">
                                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-indigo-50 text-indigo-700" aria-hidden="true"><History size={16} aria-hidden="true"/></span>
                                <span className="min-w-0 truncate">{isTeacherMode ? t('sidebar.resource_pack_history') : t('sidebar.my_resources')}</span>
                                <span
                                    className="rounded-full border border-slate-200 bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-700"
                                    role="status"
                                    aria-atomic="true"
                                    aria-live="polite"
                                    aria-label={isResourceFilterActive
                                        ? t('history.resource_count_filtered', { visible: filteredHistory.length, total: unitFilteredHistory.length })
                                        : t('history.resource_count', { count: unitFilteredHistory.length })}
                                >
                                    {isResourceFilterActive ? filteredHistory.length + ' of ' + unitFilteredHistory.length : unitFilteredHistory.length}
                                </span>
                            </h3>
                        <div className="flex items-center gap-1.5 mt-1 ps-10 text-xs font-medium text-slate-500">
                            {isCanvas && canvasRecoverySaveStatus === 'inactive' ? (
                                <span className="flex min-h-11 items-center gap-1 text-slate-500">{_alloS2T("history_panel.ui.live_session_device_recovery_is_off", "Live-session device recovery is off")}</span>
                            ) : isCanvas ? (
                                <button type="button"
                                    onClick={onOpenDeviceRecovery}
                                    className={'flex min-h-11 items-center gap-1 rounded-lg px-2 text-start transition-colors hover:bg-slate-100 ' + (canvasRecoverySaveStatus === 'error' ? 'text-red-700' : (canvasRecoverySaveStatus === 'locked' || canvasRecoverySaveStatus === 'partial') ? 'text-amber-700' : (canvasRecoverySaveStatus === 'saved' ? 'text-emerald-700' : 'text-slate-500'))}
                                    title={canvasRecoverySaveStatus === 'partial' ? _alloS2T("storage.partly_saved", "Partly saved") : canvasRecoverySaveStatus === 'locked' ? _alloS2T("history_panel.ui.protected_recovery_workspaces_are_locked_in", "Protected recovery workspaces are locked in this tab. Open the manager to unlock.") : String(canvasRecoverySnapshotCount) + ' saved ' + (canvasRecoverySnapshotCount === 1 ? 'workspace' : 'workspaces') + (" " + _alloS2T("history_panel.ui.on_this_device_open_saved_work", "on this device. Open saved work manager."))}
                                    aria-label={(canvasRecoverySaveStatus === 'partial' ? _alloS2T("storage.partly_saved", "Partly saved") : canvasRecoverySaveStatus === 'error' ? _alloS2T("history_panel.ui.device_save_needs_attention", "Device save needs attention") : canvasRecoverySaveStatus === 'locked' ? (_alloS2T("history_panel.ui.protected_recovery_workspaces_locked", "Protected recovery workspaces locked,") + " ") + canvasRecoverySnapshotCount + ' workspaces' : canvasRecoverySaveStatus === 'idle' ? _alloS2T("history_panel.ui.current_workspace_is_not_saved_yet", "Current workspace is not saved yet") : (safeLastSaved ? (_alloS2T("history_panel.ui.saved_on_this_device_at", "Saved on this device at") + " ") + safeLastSaved.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : _alloS2T("history_panel.ui.on_device_saved_work", "On-device saved work"))) + _alloS2T("history_panel.ui.open_saved_work_manager", ". Open saved work manager.")}
                                    data-help-key="history_device_storage">
                                    {(canvasRecoverySaveStatus === 'checking' || canvasRecoverySaveStatus === 'saving' || canvasRecoverySaveStatus === 'restoring') ? (
                                        <RefreshCw size={10} className="animate-spin motion-reduce:animate-none" aria-hidden="true" />
                                    ) : canvasRecoverySaveStatus === 'error' || canvasRecoverySaveStatus === 'partial' ? (
                                        <AlertCircle size={10} aria-hidden="true" />
                                    ) : canvasRecoverySaveStatus === 'locked' ? (
                                        <Lock size={10} aria-hidden="true" />
                                    ) : (
                                        <Save size={10} aria-hidden="true" />
                                    )}
                                    <span>
                                        {canvasRecoverySaveStatus === 'checking'
                                            ? _alloS2T("history_panel.ui.checking_saved_work", "Checking saved work…")
                                            : canvasRecoverySaveStatus === 'saving'
                                                ? _alloS2T("history_panel.ui.saving_on_this_device", "Saving on this device…")
                                                : canvasRecoverySaveStatus === 'restoring'
                                                    ? _alloS2T("history_panel.ui.restoring_saved_work", "Restoring saved work…")
                                                    : canvasRecoverySaveStatus === 'error'
                                                        ? _alloS2T("history_panel.ui.device_save_needs_attention", "Device save needs attention")
                                                        : canvasRecoverySaveStatus === 'partial' ? _alloS2T("storage.partly_saved", "Partly saved")
                                                        : canvasRecoverySaveStatus === 'locked'
                                                            ? (_alloS2T("history_panel.ui.protected_recovery_workspaces_locked_2", "Protected recovery workspaces locked ·") + " ") + canvasRecoverySnapshotCount + (canvasRecoverySnapshotCount === 1 ? ' workspace' : ' workspaces')
                                                        : canvasRecoverySaveStatus === 'idle'
                                                            ? (canvasRecoverySnapshotCount > 0 ? _alloS2T("history_panel.ui.current_workspace_not_saved_yet", "Current workspace not saved yet") : _alloS2T("history_panel.ui.not_saved_on_this_device_yet", "Not saved on this device yet"))
                                                            : safeLastSaved
                                                            ? 'Saved on this device · ' + safeLastSaved.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})
                                                            : _alloS2T("history_panel.ui.saved_on_this_device", "Saved on this device")}
                                    </span>
                                </button>
                            ) : isStorageDisabled ? (
                                <span className="text-red-700 flex items-center gap-1">
                                    <AlertCircle size={10} aria-hidden="true" /> {t('status.storage_disabled')}
                                </span>
                            ) : isCloudSyncEnabled ? (
                                <>
                                        {cloudSyncStatus === 'syncing' && (
                                            <span className="text-slate-500 flex items-center gap-1">
                                                <RefreshCw size={10} className="animate-spin motion-reduce:animate-none" aria-hidden="true" /> {t('status.syncing')}
                                            </span>
                                        )}
                                        {cloudSyncStatus === 'error' && (
                                            <span className="text-red-700 flex items-center gap-1">
                                                <AlertCircle size={10} aria-hidden="true" /> {t('status.sync_error')}
                                            </span>
                                        )}
                                        {(cloudSyncStatus === 'saved' || cloudSyncStatus === 'idle') && (
                                            <span className="text-emerald-700 flex items-center gap-1">
                                                <Cloud size={10} aria-hidden="true" /> {t('status.cloud_saved')}
                                            </span>
                                        )}
                                    </>
                                ) : (
                                    pendingSync ? (
                                        <span className="text-amber-700 flex items-center gap-1">
                                            <CloudOff size={10} aria-hidden="true" /> {t('status.unsaved')}
                                        </span>
                                    ) : safeLastSaved ? (
                                        <span className="text-emerald-700 flex items-center gap-1">
                                            <Cloud size={10} aria-hidden="true" /> {t('status.autosaved', { time: safeLastSaved.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) })}
                                        </span>
                                    ) : (
                                        <span className="text-slate-500 flex items-center gap-1">
                                            <RefreshCw size={10} className="animate-spin motion-reduce:animate-none" aria-hidden="true" /> {t('status.syncing')}
                                        </span>
                                    )
                                )}
                            </div>
                        </div>
                        <div className="flex items-center gap-1">
                            <input aria-label={t('common.upload_file')} type="file" ref={projectFileInputRef} onChange={handleLoadProject} className="hidden" accept=".json,.html,.htm" />
                            {isHistoryMaximized && typeof handleToggleIsHistoryMaximized === 'function' && (
                                <button
                                    type="button"
                                    data-history-exit-maximize=""
                                    onClick={handleToggleIsHistoryMaximized}
                                    className="min-h-11 rounded-lg border border-indigo-200 bg-indigo-50 px-3 text-xs font-bold text-indigo-700 shadow-sm transition-colors motion-reduce:transition-none hover:bg-indigo-100 flex items-center gap-1.5"
                                    aria-label={resourceUiText('history.minimize', 'Minimize')}
                                    title={resourceUiText('history.minimize', 'Minimize')}
                                >
                                    <Minimize size={14} aria-hidden="true" />
                                    <span>{resourceUiText('history.minimize', 'Minimize')}</span>
                                </button>
                            )}
                            <div className="relative">
                                <button
                                    ref={moreActionsButtonRef}
                                    type="button"
                                    onClick={() => isMoreActionsOpen ? closeMoreActions(false) : openMoreActions('first')}
                                    onKeyDown={(e) => {
                                        if (e.ctrlKey || e.altKey || e.metaKey) return;
                                        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                                            e.preventDefault();
                                            openMoreActions(e.key === 'ArrowUp' ? 'last' : 'first');
                                        } else if (e.key === 'Escape' && isMoreActionsOpen && !(e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229)) {
                                            e.preventDefault();
                                            closeMoreActions(true);
                                        }
                                    }}
                                    className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 text-xs font-bold text-slate-700 shadow-sm transition-colors hover:border-slate-400 hover:bg-slate-50"
                                    aria-label={t('history.more_actions_aria')}
                                    aria-haspopup="menu"
                                    aria-expanded={isMoreActionsOpen}
                                    aria-controls={isMoreActionsOpen ? 'history-more-actions-menu' : undefined}
                                >
                                    <span className="flex items-center gap-1.5">{t('history.more_actions')} <ChevronDown size={14} aria-hidden="true" /></span>
                                </button>
                                {isMoreActionsOpen && (
                                    <>
                                        <button
                                            type="button"
                                            tabIndex={-1}
                                            aria-label={t('history.close_more_actions_aria')}
                                            className="rp-dismiss-layer fixed inset-0 z-[80] cursor-default bg-transparent"
                                            onClick={() => closeMoreActions(true)}
                                        />
                                        <div
                                            ref={moreActionsMenuRef}
                                            id="history-more-actions-menu"
                                            role="menu"
                                            aria-label={t('history.more_actions_aria')}
                                            onKeyDown={handleMoreActionsMenuKeyDown}
                                            className="rp-menu-surface absolute end-0 top-full z-[90] mt-1 w-72 max-w-[calc(100vw-1.5rem)] rounded-xl border border-slate-200 bg-white p-1.5 text-slate-700 shadow-2xl shadow-slate-900/15"
                                        >
                                            {!isCanvas && (
                                                <button
                                                    type="button"
                                                    role="menuitem"
                                                    onClick={() => {
                                                        closeMoreActions(false);
                                                        onOpenDeviceRecovery();
                                                    }}
                                                    className="flex min-h-11 w-full items-center gap-2 rounded-lg px-3 py-2 text-start text-xs font-semibold text-slate-700 hover:bg-slate-100"
                                                    data-help-key="history_device_storage"
                                                >
                                                    <Settings size={15} aria-hidden="true" />
                                                    <span>{_alloS2T("history_panel.ui.manage_local_storage_and_recovery", "Manage local storage and recovery")}</span>
                                                </button>
                                            )}
                                            {/* Students load and save from the Save panel above the history; teachers have no Save panel. */}
                                            {isTeacherMode && (
                                            <button
                                                type="button"
                                                role="menuitem"
                                                onClick={() => {
                                                    closeMoreActions(false);
                                                    projectFileInputRef?.current?.click();
                                                }}
                                                className="flex min-h-11 w-full items-center gap-2 rounded-lg px-3 py-2 text-start text-xs font-semibold text-slate-700 hover:bg-slate-100"
                                                data-help-key="history_load_project"
                                            >
                                                <Upload size={15} aria-hidden="true" />
                                                <span>{t('history.load_project')}</span>
                                            </button>
                                            )}
                                            <button
                                                type="button"
                                                role="menuitem"
                                                onClick={() => {
                                                    closeMoreActions(false);
                                                    handleToggleIsHistoryMaximized();
                                                }}
                                                className="flex min-h-11 w-full items-center gap-2 rounded-lg px-3 py-2 text-start text-xs font-semibold text-slate-700 hover:bg-slate-100"
                                                data-help-key="history_max_toggle"
                                            >
                                                {isHistoryMaximized ? <Minimize size={15} aria-hidden="true" /> : <Maximize size={15} aria-hidden="true" />}
                                                <span>{isHistoryMaximized ? t('history.minimize') : t('history.maximize')}</span>
                                            </button>
                                            {isTeacherMode && (
                                                <button
                                                    type="button"
                                                    role="menuitem"
                                                    onClick={() => {
                                                        closeMoreActions(false);
                                                        initiateSaveTeacherProject();
                                                    }}
                                                    disabled={safeHistory.length === 0}
                                                    className={`flex min-h-11 w-full items-center gap-2 rounded-lg px-3 py-2 text-start text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50 ${isSaveActionPulsing ? 'ring-2 ring-indigo-200' : ''}`}
                                                    data-help-key="history_save_teacher"
                                                >
                                                    <Save size={15} className="shrink-0" aria-hidden="true" />
                                                    <span className="whitespace-nowrap">{_hpCopy(t, 'history.save_project', `${_hpCopy(t, 'modals.save_project.title', 'Save Project')}…`)}</span>
                                                </button>
                                            )}
                                            {isTeacherMode && (
                                            <>
                                            <div role="separator" className="my-1 h-px bg-slate-200" />
                                            {typeof setIsCommunityCatalogOpen === 'function' && (
                                            <button
                                                type="button"
                                                role="menuitem"
                                                onClick={() => {
                                                    closeMoreActions(false);
                                                    setIsCommunityCatalogOpen(true);
                                                }}
                                                className="flex min-h-11 w-full items-center gap-2 rounded-lg px-3 py-2 text-start text-xs font-semibold text-slate-700 hover:bg-slate-100"
                                                data-help-key="history_community_catalog"
                                            >
                                                <svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>
                                                <span>{_alloS2T('history.browse_community_catalog', 'Community Catalog')}</span>
                                            </button>
                                            )}
                                            <button
                                                type="button"
                                                role="menuitem"
                                                onClick={() => {
                                                    closeMoreActions(false);
                                                    shareResourcePackToCommunity();
                                                }}
                                                disabled={safeHistory.length === 0}
                                                className="flex min-h-11 w-full items-center gap-2 rounded-lg px-3 py-2 text-start text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
                                                data-help-key="history_share_pack"
                                            >
                                                <Share2 size={15} aria-hidden="true" />
                                                <span>{t('history.share_resource_pack')}</span>
                                            </button>
                                            </>
                                            )}
                                            {isTeacherMode && (
                                                <button
                                                    type="button"
                                                    role="menuitem"
                                                    onClick={() => {
                                                        closeMoreActions(false);
                                                        handleSetIsProjectSettingsOpenToTrue();
                                                    }}
                                                    className="flex min-h-11 w-full items-center gap-2 rounded-lg px-3 py-2 text-start text-xs font-semibold text-slate-700 hover:bg-slate-100"
                                                    data-help-key="history_settings"
                                                >
                                                    <Settings size={15} aria-hidden="true" />
                                                    <span>{t('history.settings')}</span>
                                                </button>
                                            )}
                                            {(isTeacherMode || safeHistory.length > 0) && (
                                                <button
                                                    type="button"
                                                    role="menuitem"
                                                    onClick={() => {
                                                        closeMoreActions(false);
                                                        handleClearHistory();
                                                    }}
                                                    className="flex min-h-11 w-full items-center gap-2 rounded-lg px-3 py-2 text-start text-xs font-semibold text-red-700 hover:bg-red-50"
                                                    data-help-key="history_clear_button"
                                                >
                                                    <Trash2 size={15} aria-hidden="true" />
                                                    <span>{t('history.clear')}</span>
                                                </button>
                                            )}
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                    {isTeacherMode && !isIndependentMode && (
                        <div className="rounded-xl border border-slate-200 bg-slate-50/90 p-2 flex items-center gap-2">
                            <FolderOpen size={16} className="text-slate-500 shrink-0" aria-hidden="true" />
                            <select
                                value={activeUnitId}
                                data-help-key="history_filter_unit_select"
                                onChange={(e) => setActiveUnitId(e.target.value)}
                                className="min-h-11 min-w-0 flex-grow rounded-lg border border-slate-300 bg-white px-2 text-xs text-slate-700 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
                                aria-label={t('common.filter_by_unit_aria')}
                            >
                                <option value="all">{t('history.filter_all')}</option>
                                <option value="uncategorized">{t('history.uncategorized')}</option>
                                {units.map(u => (
                                    <option key={u.id} value={u.id}>{u.name}</option>
                                ))}
                            </select>
                            <button type="button"
                                data-help-key="history_create_unit_btn"
                                onClick={handleSetIsUnitModalOpenToTrue}
                                className="min-h-11 min-w-11 grid place-items-center rounded-lg border border-slate-300 bg-white text-indigo-700 transition-colors motion-reduce:transition-none hover:bg-indigo-50"
                                title={t('history.create_unit_tooltip')}
                                aria-label={t('history.create_unit_tooltip')}
                            >
                                <FolderPlus size={14} aria-hidden="true"/>
                            </button>
                            {activeUnitId !== 'all' && activeUnitId !== 'uncategorized' && typeof onVisualizeUnit === 'function' && (
                                <button type="button"
                                    onClick={() => onVisualizeUnit(activeUnitId)}
                                    className="min-h-11 min-w-11 grid place-items-center rounded-lg border border-slate-300 bg-white text-amber-700 transition-colors motion-reduce:transition-none hover:bg-amber-50"
                                    title={t('history.visualize_unit_tooltip') || 'Open this unit in Learning Web: Unit Path'}
                                    aria-label={t('history.visualize_unit_tooltip') || 'Open this unit in Learning Web: Unit Path'}
                                >
                                    <span style={{fontSize:'13px',lineHeight:1}} aria-hidden="true">🧭</span>
                                </button>
                            )}
                            {activeUnitId !== 'all' && activeUnitId !== 'uncategorized' && (
                                <button type="button"
                                    data-help-key="history_delete_unit_btn"
                                    onClick={handleDeleteUnit}
                                    className="min-h-11 min-w-11 grid place-items-center rounded-lg border border-slate-300 bg-white text-red-700 transition-colors motion-reduce:transition-none hover:bg-red-50"
                                    title={t('history.delete_unit_tooltip')}
                                    aria-label={t('history.delete_unit_tooltip')}
                                >
                                    <Trash2 size={14} aria-hidden="true"/>
                                </button>
                            )}
                        </div>
                    )}
                    {(unitFilteredHistory.length > 0 || isResourceFilterActive) && (
                        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-white p-2 shadow-sm shadow-slate-900/5" role="search" aria-label={t('history.find_resources_aria')}>
                            <div className="relative min-w-[150px] flex-1">
                                <Search size={14} aria-hidden="true" className="pointer-events-none absolute top-1/2 -translate-y-1/2 text-slate-600" style={{ insetInlineStart: '0.625rem' }} />
                                <input
                                    ref={resourceSearchRef}
                                    data-history-resource-search="true"
                                    type="search"
                                    value={resourceSearch}
                                    onChange={(e) => setResourceSearch(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return;
                                        if (e.key === 'Escape' && resourceSearch) {
                                            e.preventDefault();
                                            e.stopPropagation();
                                            setResourceSearch('');
                                        } else if (e.key === 'ArrowDown') {
                                            const panel = e.currentTarget.closest('[data-history-panel="true"]') || e.currentTarget.closest('[role="region"]') || document;
                                            const firstCardBtn = panel?.querySelector('[data-history-item-id] button:not([disabled]), [data-help-key="history_item_card"] button:not([disabled])');
                                            if (firstCardBtn) {
                                                e.preventDefault();
                                                firstCardBtn.focus();
                                            }
                                        }
                                    }}
                                    placeholder={t('history.search_resources_placeholder')}
                                    aria-label={t('history.search_resources_aria')}
                                    style={{ paddingInlineStart: '2rem', paddingInlineEnd: '2.25rem' }}
                                    className="min-h-11 w-full rounded-lg border border-slate-300 bg-white py-2 text-xs text-slate-800 placeholder:text-slate-600 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                                />
                                {resourceSearch && (
                                    <button type="button" data-history-search-clear="true" onClick={() => { setResourceSearch(''); try { resourceSearchRef.current?.focus(); } catch (_) {} }} aria-label={t('history.clear_resource_search_aria')} className="absolute end-0 top-0 min-h-11 min-w-11 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900">
                                        <X size={14} className="mx-auto" aria-hidden="true" />
                                    </button>
                                )}
                            </div>
                            <div className={canFilterResourceLanguages ? 'flex min-w-0 flex-1 basis-[248px] flex-wrap gap-2' : 'contents'}>
                                <select value={resourceTypeFilter} onChange={(e) => setResourceTypeFilter(e.target.value)} aria-label={t('history.filter_by_type_aria')} className="min-h-11 min-w-[120px] flex-1 rounded-lg border border-slate-300 bg-white px-2 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200">
                                    <option value="all">{t('history.all_types')}</option>
                                    {displayedResourceTypes.map(type => (
                                        <option key={type} value={type}>{getResourceTypeLabel(type)}</option>
                                    ))}
                                </select>
                                {canFilterResourceLanguages && (
                                    <select data-history-language-filter value={activeResourceLanguage} onChange={(e) => setResourceLanguageFilter(e.target.value)}
                                        aria-label={resourceUiText('history.filter_by_language_aria', 'Filter resources by language')}
                                        className="min-h-11 min-w-[120px] flex-1 rounded-lg border border-slate-300 bg-white px-2 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200">
                                        <option value="">{resourceUiText('history.all_languages', 'All languages')}</option>
                                        {sortedLanguageOptions.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
                                    </select>
                                )}
                            </div>
                            {canShowLessonParts && (
                                <label className="flex min-h-11 items-center gap-2 px-1 text-xs font-semibold text-slate-700">
                                    <input type="checkbox" data-history-lesson-part-colors checked={lessonPartColors} onChange={(e) => changeLessonPartColors(e.target.checked)} className="h-4 w-4" />
                                    {resourceUiText('history.lesson_part_colors', 'Lesson part colors')}
                                </label>
                            )}
                            {isResourceFilterActive && (
                                <button type="button" onClick={clearResourceFilters} className="min-h-11 rounded-lg px-3 text-xs font-bold text-indigo-700 hover:bg-indigo-50">{t('history.clear_filters')}</button>
                            )}
                            {isResourceFilterActive && (
                                <p className="w-full text-xs text-slate-500" role="status">
                                    {t('history.filtered_status', { visible: filteredHistory.length, total: unitFilteredHistory.length })}
                                </p>
                            )}
                        </div>
                    )}
                    {showMoveAll && (
                        <div ref={moveAllBarRef} data-history-move-all className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-white p-2 shadow-sm shadow-slate-900/5">
                            {units.length > 0 ? (<>
                                <label htmlFor="history-move-all-target" className="text-xs font-semibold text-slate-700">
                                    {isResourceFilterActive
                                        ? moveUiText('history.move_shown_label', 'Move the {count} shown to', { count: filteredHistory.length })
                                        : moveUiText('history.move_all_label', 'Move all {count} to', { count: filteredHistory.length })}
                                </label>
                                <select id="history-move-all-target" value={moveAllTargetId} onChange={(e) => setMoveAllTarget(e.target.value)}
                                    className="min-h-11 min-w-[120px] flex-1 rounded-lg border border-slate-300 bg-white px-2 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200">
                                    <option value="">{resourceUiText('history.move_all_choose', 'Choose a unit')}</option>
                                    {units.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                                </select>
                                <button type="button" data-history-move-all-submit disabled={!moveAllTargetId} onClick={moveAllShown}
                                    className="min-h-11 rounded-lg border border-indigo-700 bg-indigo-700 px-3 text-xs font-bold text-white hover:bg-indigo-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:border-slate-300 disabled:bg-slate-100 disabled:text-slate-600">
                                    {resourceUiText('history.move_all_button', 'Move')}
                                </button>
                            </>) : (
                                <p className="text-xs text-slate-600">{resourceUiText('history.move_all_no_units', 'Create a unit folder first, then you can move these resources into it at once.')}</p>
                            )}
                        </div>
                    )}
                    {(unitFilteredHistory.length > 1 || isOrganizing) && !isSyncMode && (
                        <div className="flex flex-wrap items-center gap-2">
                            <button type="button" data-history-organize aria-pressed={isOrganizing}
                                onClick={() => { setIsOrganizing(value => !value); setResourceActionsId(null); closeMoveMenu(false); }}
                                className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 text-xs font-bold text-slate-700 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500">
                                {isOrganizing ? resourceUiText('history.done_organizing', 'Done organizing') : resourceUiText('history.organize', 'Organize')}
                            </button>
                            {isOrganizing && <p role="status" className="text-xs text-slate-600">
                                {isResourceFilterActive ? t('history.clear_filters_to_reorder') : resourceUiText('history.organize_hint', 'Drag a handle or use the move buttons. Keyboard: Alt + Up or Down.')}
                            </p>}
                        </div>
                    )}
                    {isUnitModalOpen && (
                        <div className="rounded-xl border border-indigo-200 bg-indigo-50 p-3 animate-in motion-reduce:animate-none slide-in-from-top-2">
                            <label htmlFor="history-new-unit-input" className="block text-xs font-bold text-slate-700 mb-1">{t('history.new_unit_label')}</label>
                            <div className="flex flex-wrap gap-2">
                                <input id="history-new-unit-input" aria-label={t('common.enter_new_unit_name')}
                                    type="text"
                                    value={newUnitName}
                                    data-help-key="history_unit_name_input"
                                    style={{ flexBasis: '12rem', minWidth: 0 }}
                                    onChange={(e) => setNewUnitName(e.target.value)}
                                    placeholder={t('history.new_unit_placeholder')}
                                    className="min-h-11 flex-grow rounded-lg border border-slate-300 bg-white px-2 text-sm text-slate-800 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
                                    autoFocus
                                    onKeyDown={(e) => {
                                        if (e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return;
                                        if (e.key === 'Enter') { e.preventDefault(); createUnit(); }
                                        else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); handleSetIsUnitModalOpenToFalse(); }
                                    }}
                                />
                                <button type="button" data-help-key="history_save_unit_btn" onClick={createUnit} className="min-h-11 rounded-lg border border-indigo-700 bg-indigo-700 px-3 text-xs font-bold text-white hover:bg-indigo-800">{t('common.save')}</button>
                                <button type="button" data-help-key="history_cancel_unit_btn" onClick={handleSetIsUnitModalOpenToFalse} className="min-h-11 rounded-lg px-3 text-xs font-bold text-slate-600 hover:bg-white">{t('common.cancel')}</button>
                            </div>
                            {canMoveInBulk && unfiledCount > 0 && (
                                <label className="mt-2 flex min-h-11 cursor-pointer items-center gap-2 text-xs text-slate-700">
                                    <input type="checkbox" data-history-move-unfiled checked={moveUnfiledOnCreate}
                                        onChange={(e) => setMoveUnfiledOnCreate(e.target.checked)}
                                        className="h-4 w-4 shrink-0 rounded border-slate-400 text-indigo-700 focus:ring-2 focus:ring-indigo-300" />
                                    <span>{unfiledCount === 1
                                        ? resourceUiText('history.move_uncategorized_on_create_one', 'Also move the 1 uncategorized resource into this unit')
                                        : moveUiText('history.move_uncategorized_on_create', 'Also move the {count} uncategorized resources into this unit', { count: unfiledCount })}</span>
                                </label>
                            )}
                        </div>
                    )}
                </div>
                {/* ── Saved STEM Stations ── */}
                {(() => {
                    // Read during render: storage that is blocked or holds bad JSON must not take the panel down.
                    let stations = [];
                    try { stations = JSON.parse(localStorage.getItem('alloflow_stem_stations') || '[]', (k, v) => (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v); } catch (_) {}
                    stations = Array.isArray(stations) ? stations.filter(st => st && typeof st === 'object') : [];
                    if (stations.length === 0) return null;
                    /* Reuse component's filteredHistory snapshot; keep nested callbacks consistent throughout this render. */

  return (
                        <div className="mb-3">
                            <div className="flex items-center justify-between mb-2">
                                <h4 className="text-xs font-bold text-slate-600 uppercase tracking-wider flex items-center gap-1.5">{_alloS2T("history_panel.ui.stem_stations", "📌 STEM Stations")}<span className="rounded-full bg-emerald-50 px-1.5 py-0.5 text-xs text-emerald-700">{stations.length}</span>
                                </h4>
                            </div>
                            <div className="space-y-1.5">
                                {stations.map((st) => {
                                    const delKey = 'stem:' + st.id;
                                    const confirming = confirmDeleteStationKey === delKey;
                                    const toolList = Array.isArray(st.tools) ? st.tools : [];
                                    return (
                                    <div
                                        key={st.id}
                                        className="group flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-2 transition-colors hover:border-emerald-300 hover:bg-emerald-50/60"
                                    >
                                        <div className="p-1.5 rounded-md bg-emerald-50 text-emerald-700 shrink-0" aria-hidden="true">
                                            🔬
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setActiveStation && setActiveStation(st);
                                                setShowStemLab && setShowStemLab(true);
                                                setStemLabTab && setStemLabTab('explore');
                                            }}
                                            className="min-h-11 min-w-0 flex-grow rounded-lg text-start"
                                        >
                                            <span className="block text-sm font-bold text-slate-800 truncate">{st.name}</span>
                                            <span className="block text-xs text-slate-600">{toolList.length} tool{toolList.length !== 1 ? 's' : ''}</span>
                                        </button>
                                        {isTeacherMode && (
                                        <button type="button"
                                            onClick={() => {
                                                if (!confirming) { setConfirmDeleteStationKey(delKey); return; }
                                                setConfirmDeleteStationKey('');
                                                const updated = stations.filter(s => s.id !== st.id);
                                                try { if (typeof window !== 'undefined' && typeof window.__alloSafeSetItem === 'function') window.__alloSafeSetItem('alloflow_stem_stations', JSON.stringify(updated)); else localStorage.setItem('alloflow_stem_stations', JSON.stringify(updated)); } catch (_) {}
                                                if (activeStation && activeStation.id === st.id && typeof setActiveStation === 'function') setActiveStation(null);
                                                setStationListTick(n => n + 1);
                                                addToast && addToast(_hpCopy(t, 'history.station_removed', 'Station removed'));
                                            }}
                                            onBlur={() => { if (confirming) setConfirmDeleteStationKey(''); }}
                                            onKeyDown={(e) => {
                                                if (confirming && e.key === 'Escape' && !(e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey)) {
                                                    e.preventDefault();
                                                    e.stopPropagation();
                                                    setConfirmDeleteStationKey('');
                                                }
                                            }}
                                            className={`min-h-11 min-w-11 px-2 inline-flex items-center justify-center rounded-lg text-xs font-bold transition-colors motion-reduce:transition-none ${confirming ? 'bg-red-600 text-white hover:bg-red-700' : 'text-red-700 hover:bg-red-50'}`}
                                            aria-label={confirming ? _alloS2T("history_panel.ui.confirm_delete_station", "Confirm delete station {v1}", { v1: st.name }) : (t('history.delete_station_aria') || 'Delete station')}
                                        >
                                            {confirming ? _alloS2T("history_panel.ui.delete", "Delete?") : <X size={12} aria-hidden="true" />}
                                        </button>
                                        )}
                                    </div>
                                    );
                                })}
                            </div>
                        </div>
                    );
                })()}
                {/* ── Saved SEL Stations ── */}
                {(() => {
                    // Same guard; with storage blocked, the stations a loaded project put on the window still show.
                    let stations = [];
                    try { stations = JSON.parse(localStorage.getItem('alloflow_sel_stations') || '[]', (k, v) => (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v); } catch (_) {}
                    if ((!Array.isArray(stations) || !stations.length) && Array.isArray(window.__alloflowSelStations)) stations = window.__alloflowSelStations;
                    stations = Array.isArray(stations) ? stations.filter(st => st && typeof st === 'object') : [];
                    if (stations.length === 0) return null;
                    /* Reuse component's filteredHistory snapshot; keep nested callbacks consistent throughout this render. */

  return (
                        <div className="mb-3">
                            <div className="flex items-center justify-between mb-2">
                                <h4 className="text-xs font-bold text-slate-600 uppercase tracking-wider flex items-center gap-1.5">{_alloS2T("history_panel.ui.sel_stations", "📌 SEL Stations")}<span className="rounded-full bg-pink-50 px-1.5 py-0.5 text-xs text-pink-700">{stations.length}</span>
                                </h4>
                            </div>
                            <div className="space-y-1.5">
                                {stations.map((st) => {
                                    const delKey = 'sel:' + st.id;
                                    const confirming = confirmDeleteStationKey === delKey;
                                    const toolList = Array.isArray(st.tools) ? st.tools : [];
                                    const questList = Array.isArray(st.quests) ? st.quests : [];
                                    return (
                                    <div
                                        key={st.id}
                                        className="group flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-2 transition-colors hover:border-pink-300 hover:bg-pink-50/60"
                                    >
                                        <div className="p-1.5 rounded-md bg-pink-50 text-pink-700 shrink-0" aria-hidden="true">
                                            💖
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setActiveSelStation && setActiveSelStation(st);
                                                setShowSelHub && setShowSelHub(true);
                                                setSelHubTab && setSelHubTab('explore');
                                            }}
                                            className="min-h-11 min-w-0 flex-grow rounded-lg text-start"
                                        >
                                            <span className="block text-sm font-bold text-slate-800 truncate">{st.name}</span>
                                            <span className="block text-xs text-slate-600">{toolList.length} tool{toolList.length !== 1 ? 's' : ''}{questList.length > 0 ? (" " + _alloS2T("history_panel.ui.quest", "· {v1} quest{v2}", { v1: questList.length, v2: questList.length !== 1 ? 's' : '' })) : ''}</span>
                                        </button>
                                        {isTeacherMode && (
                                        <button type="button"
                                            onClick={() => {
                                                if (!confirming) { setConfirmDeleteStationKey(delKey); return; }
                                                setConfirmDeleteStationKey('');
                                                const updated = stations.filter(s => s.id !== st.id);
                                                try { if (typeof window !== 'undefined' && typeof window.__alloSafeSetItem === 'function') window.__alloSafeSetItem('alloflow_sel_stations', JSON.stringify(updated)); else localStorage.setItem('alloflow_sel_stations', JSON.stringify(updated)); } catch (_) {}
                                                if (typeof window !== 'undefined' && Array.isArray(window.__alloflowSelStations)) {
                                                    window.__alloflowSelStations = updated;
                                                }
                                                if (activeSelStation && activeSelStation.id === st.id && typeof setActiveSelStation === 'function') setActiveSelStation(null);
                                                setStationListTick(n => n + 1);
                                                addToast && addToast(_hpCopy(t, 'history.sel_station_removed', 'SEL Station removed'));
                                            }}
                                            onBlur={() => { if (confirming) setConfirmDeleteStationKey(''); }}
                                            onKeyDown={(e) => {
                                                if (confirming && e.key === 'Escape' && !(e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey)) {
                                                    e.preventDefault();
                                                    e.stopPropagation();
                                                    setConfirmDeleteStationKey('');
                                                }
                                            }}
                                            className={`min-h-11 min-w-11 px-2 inline-flex items-center justify-center rounded-lg text-xs font-bold transition-colors motion-reduce:transition-none ${confirming ? 'bg-red-600 text-white hover:bg-red-700' : 'text-red-700 hover:bg-red-50'}`}
                                            aria-label={confirming ? _alloS2T("history_panel.ui.confirm_delete_sel_station", "Confirm delete SEL Station {v1}", { v1: st.name }) : _alloS2T("history_panel.ui.delete_sel_station", "Delete SEL Station {v1}", { v1: st.name })}
                                        >
                                            {confirming ? _alloS2T("history_panel.ui.delete", "Delete?") : <X size={12} aria-hidden="true" />}
                                        </button>
                                        )}
                                    </div>
                                    );
                                })}
                            </div>
                        </div>
                    );
                })()}

                {latestAudit && !isSyncMode && (() => {
                    const auditTitle = getSafeRowText(getSafeArtifactField(latestAudit, 'title'), getResourceTypeLabel('alignment-report'), 240);
                    const auditDate = getSafeRowDate(getSafeArtifactField(latestAudit, 'timestamp'));
                    const auditMeta = [auditDate ? formatHistoryDate(auditDate) : '', latestAuditScore].filter(Boolean).join(' · ');
                    const auditIsOpen = !!generatedContent && getSafePublicArtifactId(generatedContent) === getSafePublicArtifactId(latestAudit);
                    return (
                            <button type="button" data-history-latest-audit aria-current={auditIsOpen ? 'true' : undefined}
                                onClick={() => { if (!auditIsOpen) handleRestoreView(latestAudit); }}
                                className="mb-3 flex min-h-11 w-full items-center gap-3 rounded-xl border border-indigo-200 bg-indigo-50 p-3 text-start hover:bg-indigo-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500">
                                <span className="shrink-0 text-indigo-700" aria-hidden="true">{getIconForType('alignment-report')}</span>
                                <span className="min-w-0 flex-1">
                                    <span className="block break-words text-sm font-bold text-slate-900">{auditTitle}</span>
                                    {auditMeta && <span className="block text-xs text-slate-700">{auditMeta}</span>}
                                </span>
                                <span className="shrink-0 text-xs font-bold text-indigo-700">{auditIsOpen ? (t('launch_pad.current_language') || 'Current') : (t('common.open') || 'Open')}</span>
                            </button>
                    );
                })()}
                <div
                    className="space-y-3 overflow-y-auto overflow-x-hidden pe-1 custom-scrollbar flex-grow pb-10"
                    role={filteredHistory.length > 0 ? 'list' : undefined}
                    aria-label={filteredHistory.length > 0 ? (t('sidebar.resource_pack_history') || 'Saved resources') : undefined}
                >
                    {filteredHistory.length === 0 && (
                        <div className="rounded-xl border border-dashed border-slate-300 bg-white/70 p-6 text-center text-sm text-slate-500">
                            {safeHistory.length === 0
                                ? t('history.empty_general')
                                : unitFilteredHistory.length === 0
                                    ? t('history.empty_unit')
                                    : t('history.no_filter_matches')}
                            {isResourceFilterActive && unitFilteredHistory.length > 0 && (
                                <button type="button" onClick={clearResourceFilters} className="mx-auto mt-3 block min-h-11 rounded-lg px-3 font-bold text-indigo-700 hover:bg-indigo-50">{t('history.clear_filters')}</button>
                            )}
                        </div>
                    )}
                    {filteredHistory.map((item, idx) => {
                        const itemInstanceId = getHistoryRowInstanceId(item);
                        const persistedItemInstanceId = getPersistedArtifactInstanceId(item);
                        const itemPublicId = getSafePublicArtifactId(item);
                        const itemType = getSafeRowText(getSafeArtifactField(item, 'type'), 'resource', 100);
                        let rawDefaultItemTitle = 'Resource';
                        try { rawDefaultItemTitle = getDefaultTitle(itemType, item); } catch (_) {}
                        const defaultItemTitle = getSafeRowText(rawDefaultItemTitle, 'Resource', 240);
                        const safeItemTitle = getHistoryDisplayTitle(itemType, getSafeArtifactField(item, 'title'), defaultItemTitle, item);
                        const itemTitle = (isTeacherMode && !isIndependentMode)
                            ? safeItemTitle
                            : safeSanitize(safeItemTitle);
                        const rawItemMeta = getSafeArtifactField(item, 'meta');
                        const itemMeta = getHistoryDisplayMeta(itemType, rawItemMeta);
                        const itemTypeLabel = getResourceTypeLabel(itemType);
                        const itemLanguageInfo = resourceLanguages.get(item);
                        const itemLanguageNames = [...(itemLanguageInfo?.languages.keys() || [])].map(key => languageOptions.get(key));
                        const itemIsMultilingual = !!itemLanguageInfo?.isMixedAdventure || itemLanguageNames.length > 2;
                        const itemLanguageBadge = itemIsMultilingual
                            ? resourceUiText('history.multilingual', 'Multilingual')
                            : canFilterResourceLanguages ? itemLanguageNames.join(' · ') : '';
                        const itemLanguageDetails = itemLanguageBadge && (itemLanguageNames.length > 1
                            ? languagePipeline?.formatLanguageList?.(itemLanguageNames, uiLanguage) || itemLanguageNames.join(', ')
                            : itemLanguageNames[0]);
                        const itemTextBadge = getInstructionalTextBadge(item);
                        const itemTextBadgeClass = itemTextBadge && itemTextBadge.tone === 'blue'
                            ? 'border-blue-200 bg-blue-50 text-blue-800'
                            : itemTextBadge && itemTextBadge.tone === 'violet'
                                ? 'border-violet-200 bg-violet-50 text-violet-800'
                                : itemTextBadge && itemTextBadge.tone === 'amber'
                                    ? 'border-amber-300 bg-amber-50 text-amber-900'
                                    : 'border-slate-200 bg-white text-slate-600';
                        // Made from an older version of the source in use (see the Source view).
                        const itemSourceVersion = getSafeArtifactField(item, 'sourceVersion');
                        const sourceInUse = getSafeArtifactField(sourceRecord, 'inUse');
                        const sourceVersionNow = getSafeArtifactField(sourceInUse, 'version');
                        // A recheck updates its report in place, so a report of the current wording is not older.
                        const itemCheckedCurrentText = getSafeArtifactField(item, 'type') === 'analysis' && getSafeArtifactField(getSafeArtifactField(item, 'data'), 'originalText') === getSafeArtifactField(sourceInUse, 'text');
                        const itemOlderSourceLabel = !itemCheckedCurrentText && Number.isSafeInteger(itemSourceVersion) && Number.isSafeInteger(sourceVersionNow) && itemSourceVersion < sourceVersionNow
                            ? (t('history.from_source_version') || 'From source version {version}').replace('{version}', String(itemSourceVersion))
                            : '';
                        const itemDate = getSafeRowDate(getSafeArtifactField(item, 'timestamp'));
                        const itemDateLabel = itemDate
                            ? formatHistoryDate(itemDate)
                            : '';
                        const itemDateTime = itemDateLabel ? itemDate.toISOString() : undefined;
                        const storedUnitId = getSafeRowText(getSafeArtifactField(item, 'unitId'), '', 160);
                        const itemUnit = getHistoryRowUnit(storedUnitId);
                        const itemUnitId = itemUnit ? storedUnitId : '';
                        const itemUnitName = getSafeRowText(getSafeArtifactField(itemUnit, 'name'), 'Unit', 160);
                        const itemData = getSafeArtifactField(item, 'data');
                        const generatedArtifactData = getSafeArtifactField(generatedContent, 'data');
                        const itemFromDA = getSafeArtifactField(item, 'fromDA') === true;
                        const rawDaItemIndex = getSafeArtifactField(item, 'daItemIndex');
                        const itemDaItemIndex = Number.isSafeInteger(rawDaItemIndex) && rawDaItemIndex >= 0
                            ? rawDaItemIndex : null;
                        const itemConfigSummary = getSafeRowText(
                            getSafeArtifactField(item, 'configSummary'), '', 500
                        );
                        const isCurrent = !!generatedContent && (
                            generatedContent === item
                            || (generatedArtifactInstanceId && persistedItemInstanceId
                                && generatedArtifactInstanceId === persistedItemInstanceId)
                            || (!generatedArtifactInstanceId && !persistedItemInstanceId
                                && generatedArtifactData && generatedArtifactData === itemData)
                            || (!generatedArtifactInstanceId && !persistedItemInstanceId
                                && itemPublicId
                                && publicHistoryIdCounts.get(itemPublicId) === 1
                                && getSafePublicArtifactId(generatedContent) === itemPublicId)
                        );
                        const itemLessonPart = canShowLessonParts ? lessonPartOf(item) : { phase: null, automatic: null, chosen: null };
                        const itemPhase = lessonPartColors ? itemLessonPart.phase : null;
                        const itemPhaseLabel = itemPhase ? lessonPartLabel(itemPhase) : '';
                        const itemSavedAudioCount = (() => {
                            try {
                                const store = getSafeArtifactField(item, 'karaokeAudio')
                                    || getSafeArtifactField(item, 'readAloudAudio')
                                    || getSafeArtifactField(itemData, 'karaokeAudio')
                                    || getSafeArtifactField(itemData, 'readAloudAudio');
                                if (store && typeof store === 'object') {
                                    const ids = store.identities && typeof store.identities === 'object' ? Object.keys(store.identities).length : 0;
                                    const sents = store.sentences && typeof store.sentences === 'object' ? Object.keys(store.sentences).length : 0;
                                    const clips = store.clips && typeof store.clips === 'object' ? Object.keys(store.clips).length : 0;
                                    if (ids + sents + clips > 0) return ids + sents + clips;
                                }
                                if (getSafeArtifactField(itemData, 'audioUrl') || getSafeArtifactField(item, 'audioUrl')) return 1;
                            } catch (_) {}
                            return 0;
                        })();
                        const isOpening = item === pendingHistoryResource;
                        const openLabel = t('common.open') || 'Open';
                        const currentLabel = t('launch_pad.current_language') || 'Current';
                        const openResource = (e) => {
                            e.stopPropagation();
                            if (isCurrent || isOpening) return;
                            if (isSyncMode) {
                                addToast && addToast(t('session.teacher_control_warning'), "info");
                                return;
                            }
                            handleRestoreView(item);
                        };
                        /* Reuse component's filteredHistory snapshot; keep nested callbacks consistent throughout this render. */

  return (
                        <div
                            key={itemInstanceId}
                            role="listitem"
                            data-lesson-phase={itemPhase || undefined}
                            onDragEnter={(e) => canReorderResources && handleDragEnter(e, itemInstanceId)}
                            onDragOver={(e) => canReorderResources && e.preventDefault()}
                            onDragEnd={handleDragEnd}
                            className={`group flex flex-col rounded-xl border border-s-4 p-3 transition-[background-color,border-color,box-shadow] ${isCurrent ? 'border-indigo-300 border-l-indigo-600 bg-indigo-50/70 text-slate-900 shadow-sm shadow-indigo-900/5' : `border-slate-200 ${itemPhase ? 'rp-phase-row' : 'border-l-transparent'} bg-white text-slate-800 hover:border-slate-300 hover:bg-slate-50/70`} ${isSyncMode ? 'cursor-not-allowed opacity-60' : 'cursor-default'}`}
                        >
                            <div className="flex flex-wrap items-stretch gap-2 w-full">
                                {isOrganizing && <button
                                    type="button"
                                    draggable={editingId === null && canReorderResources}
                                    onDragStart={(e) => {
                                        if (!canReorderResources) {
                                            e.preventDefault();
                                            return;
                                        }
                                        handleDragStart(e, itemInstanceId);
                                    }}
                                    onKeyDown={(e) => {
                                        if (!e.altKey || !canReorderResources) return;
                                        if (e.ctrlKey || e.metaKey || e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229) return;
                                        if (e.key === 'ArrowUp' && idx > 0) {
                                            e.preventDefault();
                                            moveItem(e, itemInstanceId, 'up', getHistoryRowInstanceId(filteredHistory[idx - 1]));
                                        } else if (e.key === 'ArrowDown' && idx < filteredHistory.length - 1) {
                                            e.preventDefault();
                                            moveItem(e, itemInstanceId, 'down', getHistoryRowInstanceId(filteredHistory[idx + 1]));
                                        }
                                    }}
                                    aria-keyshortcuts={canReorderResources ? "Alt+ArrowUp Alt+ArrowDown" : undefined}
                                    aria-disabled={!canReorderResources || editingId === itemInstanceId}
                                    aria-label={canReorderResources
                                        ? (t('common.reorder_list') || 'Reorder') + ': ' + itemTitle + '. ' + (t('history.position') || 'Position') + ' ' + (idx + 1) + ' ' + (t('common.of') || 'of') + ' ' + filteredHistory.length + '. ' + (t('history.keyboard_reorder') || 'Use Alt plus Up or Down Arrow to reorder.')
                                        : itemTitle + '. ' + t('history.clear_filters_to_reorder')}
                                    className={`min-h-11 min-w-11 rounded-lg flex items-center justify-center gap-0.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white ${isCurrent ? 'text-indigo-600 hover:bg-indigo-100' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-700'} ${editingId === itemInstanceId || !canReorderResources ? 'cursor-not-allowed opacity-40' : 'cursor-grab active:cursor-grabbing'}`}
                                    data-help-key="history_item_drag"
                                    title={isResourceFilterActive ? t('history.clear_filters_to_reorder') : t('common.drag_to_reorder')}
                                >
                                    <GripVertical size={14} aria-hidden="true" />
                                    <span className="text-xs font-bold" aria-hidden="true">{idx + 1}</span>
                                </button>}
                                <div className={`self-center p-2 rounded-lg shrink-0 ${isCurrent ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-600'}`}>
                                    {getIconForType(itemType)}
                                </div>
                                {editingId === itemInstanceId ? (
                                    <div className="flex min-h-11 min-w-0 flex-grow items-center gap-1">
                                        <input aria-label={t('common.enter_edit_title')}
                                            type="text"
                                            value={editTitle}
                                            onClick={(e) => e.stopPropagation()}
                                            onChange={(e) => setEditTitle(e.target.value)}
                                            onKeyDown={(e) => {
                                                if (e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return;
                                                if (e.key === 'Enter') { e.preventDefault(); finishResourceRename(e, itemInstanceId); }
                                                else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); finishResourceRename(e, itemInstanceId, true); }
                                            }}
                                            className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-2 text-sm text-slate-800 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
                                            autoFocus
                                        />
                                        <button type="button" onClick={(e) => { e.stopPropagation(); finishResourceRename(e, itemInstanceId); }} className="min-h-11 min-w-11 grid place-items-center rounded-lg text-emerald-700 hover:bg-emerald-50" aria-label={t('common.save')}><Save size={14} aria-hidden="true"/></button>
                                        <button type="button" onClick={(e) => { e.stopPropagation(); finishResourceRename(e, itemInstanceId, true); }} className="min-h-11 min-w-11 grid place-items-center rounded-lg text-red-700 hover:bg-red-50" aria-label={t('common.cancel')}><X size={14} aria-hidden="true"/></button>
                                    </div>
                                ) : (
                                    <>
                                        <button
                                            type="button"
                                            onClick={openResource}
                                            style={{ flexBasis: '10rem', flexGrow: 999 }}
                                            className={`min-h-11 min-w-0 flex-grow rounded-lg px-2 py-1.5 text-start flex flex-col items-start gap-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white ${isCurrent ? 'cursor-default bg-indigo-50/80 text-slate-900' : 'hover:bg-slate-100 text-slate-800 aria-disabled:opacity-60'}`}
                                            aria-label={[
                                                isOpening ? t('common.loading') : '',
                                                itemTitle,
                                                itemTypeLabel,
                                                itemLanguageBadge,
                                                itemIsMultilingual ? itemLanguageDetails : '',
                                                itemPhase ? itemPhaseLabel : '',
                                                itemTextBadge ? itemTextBadge.label : '',
                                                itemOlderSourceLabel,
                                                itemDateLabel,
                                                itemUnit ? itemUnitName : '',
                                                itemFromDA ? ('DA' + (itemDaItemIndex !== null ? ` · #${itemDaItemIndex + 1}` : '')) : '',
                                                itemMeta ? ((isTeacherMode && !isIndependentMode) ? itemMeta : safeSanitize(itemMeta)) : '',
                                                (itemType === 'word-sounds' && itemConfigSummary) ? itemConfigSummary : '',
                                            ].filter(Boolean).join(' ') + `. ${isCurrent ? currentLabel : openLabel}` + (itemPhaseLabel ? `. ${resourceUiText('history.lesson_part', 'Lesson part')}: ${itemPhaseLabel}` : '')}
                                            aria-current={isCurrent ? 'page' : undefined}
                                            aria-busy={isOpening || undefined}
                                            aria-disabled={isSyncMode || isCurrent}
                                        >
                                            <div className="min-w-0 w-full">
                                                {isOpening && <span role="status" className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700"><RefreshCw size={12} className="animate-spin motion-reduce:animate-none" aria-hidden="true" />{t('common.loading')}</span>}
                                                <div data-history-resource-title className="text-sm font-bold leading-snug" style={{ overflowWrap: 'anywhere' }} title={itemTitle}>
                                                    {itemTitle}
                                                </div>
                                                {' '}
                                                <div className="mt-1 flex min-w-0 flex-wrap items-center gap-1.5 text-xs text-slate-500">
                                                    <span className={`rounded-full border px-2 py-0.5 font-semibold ${isCurrent ? 'border-indigo-200 bg-white text-indigo-700' : 'border-slate-200 bg-slate-100 text-slate-600'}`}>
                                                        {itemTypeLabel}
                                                    </span>
                                                    {' '}
                                                    {itemLanguageBadge && (
                                                        <span data-history-resource-languages className="rounded-full border border-slate-200 px-2 py-0.5 font-semibold" title={itemLanguageDetails || undefined}>
                                                            {itemLanguageBadge}
                                                        </span>
                                                    )}
                                                    {itemLanguageBadge && ' '}
                                                    {itemPhase && (
                                                        <span data-history-lesson-part data-lesson-phase={itemPhase} className="rp-phase-chip rounded-full border px-2 py-0.5 font-semibold">
                                                            {itemPhaseLabel}
                                                        </span>
                                                    )}
                                                    {itemPhase && ' '}
                                                    {itemTextBadge && (
                                                        <span className={`rounded-full border px-2 py-0.5 font-semibold ${itemTextBadgeClass}`}>
                                                            {itemTextBadge.label}
                                                        </span>
                                                    )}
                                                    {itemTextBadge && ' '}
                                                    {itemOlderSourceLabel && (
                                                        <span data-history-source-version className="rounded-full border border-amber-300 bg-amber-50 px-2 py-0.5 font-semibold text-amber-900" title={t('history.from_source_version_hint') || 'Your source has changed since this was made. Open it to remake it from the current version.'}>
                                                            {itemOlderSourceLabel}
                                                        </span>
                                                    )}
                                                    {itemOlderSourceLabel && ' '}
                                                    {itemSavedAudioCount > 0 && (
                                                        <span data-history-item-has-audio="true" className="rounded-full border border-emerald-300 bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-800" title={_hpCopy(t, 'history.saved_audio_hint', 'Includes saved read-aloud audio clips')}>
                                                            <span aria-hidden="true">🔊</span> {_hpCopy(t, 'history.saved_audio_badge', 'Audio')}
                                                        </span>
                                                    )}
                                                    {itemSavedAudioCount > 0 && ' '}
                                                    {itemDateLabel && <time dateTime={itemDateTime}>{itemDateLabel}</time>}
                                                </div>
                                                {' '}
                                                {(itemUnit || itemFromDA || itemMeta) && (
                                                    <div className="mt-1 flex min-w-0 flex-wrap items-center gap-1.5 break-words text-xs text-slate-500">
                                                        {itemUnit && (
                                                            <span className="inline-flex max-w-full items-center gap-0.5 rounded border border-slate-200 bg-white px-1.5 py-0.5 text-slate-600">
                                                                <Folder size={8}/> <span className="truncate">{itemUnitName}</span>
                                                            </span>
                                                        )}
                                                        {itemUnit && ' '}
                                                        {itemFromDA && (
                                                            <span
                                                                className="shrink-0 bg-violet-100 text-violet-700 border border-violet-300 px-1 rounded font-bold"
                                                                title={itemDaItemIndex !== null
                                                                    ? _alloS2T("history_panel.ui.auto_generated_by_dynamic_assessment_for", "Auto-generated by Dynamic Assessment for item {v1}", { v1: itemDaItemIndex + 1 })
                                                                    : _alloS2T("history_panel.ui.auto_generated_by_dynamic_assessment", "Auto-generated by Dynamic Assessment")}
                                                            >
                                                                <span aria-hidden="true">🔬</span>{' DA'}{itemDaItemIndex !== null ? ` · #${itemDaItemIndex + 1}` : ''}
                                                            </span>
                                                        )}
                                                        {itemFromDA && itemMeta && ' '}
                                                        {itemMeta && <span>{(isTeacherMode && !isIndependentMode) ? itemMeta : safeSanitize(itemMeta)}</span>}
                                                    </div>
                                                )}
                                                {' '}
                                                {itemType === 'word-sounds' && itemConfigSummary && (
                                                    <div className="mt-1 flex min-w-0 flex-wrap items-center gap-1 text-xs text-slate-500" title={itemConfigSummary}>
                                                        <span className="max-w-full break-words rounded border border-violet-200 bg-violet-50 px-1.5 py-0.5 text-violet-700"><span aria-hidden="true">📋</span>{' '}{itemConfigSummary}</span>
                                                    </div>
                                                )}
                                            </div>
                                        </button>
                                        {/* The card button already says Open or Current to screen readers, so the corner
                                            label is for sight and pointer only. Beside the card text this column is one
                                            item wide, so the label drops to the bottom; on a narrow panel it is one row. */}
                                        <div className="flex flex-wrap content-between items-center justify-end gap-x-1" style={{ flex: '1 0 5.5rem' }}>
                                        {isTeacherMode && (
                                            <button type="button" id={'history-actions-trigger-' + itemInstanceId}
                                                aria-label={resourceUiText('history.resource_actions', 'Actions') + ': ' + itemTitle}
                                                aria-expanded={resourceActionsId === itemInstanceId || isOrganizing}
                                                aria-controls={'history-actions-' + itemInstanceId}
                                                onClick={() => {
                                                    if (isOrganizing) { setIsOrganizing(false); setResourceActionsId(null); }
                                                    else setResourceActionsId(resourceActionsId === itemInstanceId ? null : itemInstanceId);
                                                    closeMoveMenu(false);
                                                }}
                                                className="min-h-11 rounded-lg px-2 text-xs font-bold text-slate-600 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500">
                                                {resourceUiText('history.resource_actions', 'Actions')} <span aria-hidden="true">{resourceActionsId === itemInstanceId || isOrganizing ? '▴' : '▾'}</span>
                                            </button>
                                        )}
                                            <span
                                                aria-hidden="true"
                                                data-history-resource-status={isCurrent ? 'current' : 'open'}
                                                onClick={openResource}
                                                className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-1 text-xs font-bold ${isCurrent ? 'bg-emerald-100 text-emerald-800' : `text-indigo-700 ${isSyncMode || isOpening ? '' : 'cursor-pointer hover:underline'}`}`}
                                            >
                                                {isCurrent && <span>✓</span>}
                                                {isCurrent ? currentLabel : openLabel}
                                                {!isCurrent && <span>›</span>}
                                            </span>
                                        </div>
                                    </>
                                )}
                            </div>
                            {isTeacherMode && (isOrganizing || resourceActionsId === itemInstanceId) && (
                            <div id={'history-actions-' + itemInstanceId} className="mt-2 flex flex-wrap items-center gap-1 border-t border-slate-200 pt-2" onClick={e => e.stopPropagation()}
                                onKeyDown={event => {
                                    if (event.key === 'Escape' && !movingItemId && !(event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey)) {
                                        event.preventDefault(); event.stopPropagation();
                                        setResourceActionsId(null); setIsOrganizing(false);
                                        document.getElementById('history-actions-trigger-' + itemInstanceId)?.focus();
                                    }
                                }}>
                                <button type="button" data-help-key="history_rename_btn"
                                    onClick={event => handleStartEdit(event, item)}
                                    className="min-h-11 rounded-lg px-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-50">
                                    {t('actions.rename') || 'Rename'}
                                </button>
                                {canChooseLessonPart && (
                                    <label className="flex min-h-11 items-center gap-1 px-1 text-xs font-semibold text-slate-700">
                                        {resourceUiText('history.lesson_part', 'Lesson part')}
                                        <select data-history-lesson-part-select value={itemLessonPart.chosen || 'auto'}
                                            onChange={(e) => props.onSetLessonPhase(item, e.target.value === 'auto' ? null : e.target.value)}
                                            className="min-h-11 max-w-full rounded-lg border border-slate-300 bg-white px-2 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200">
                                            <option value="auto">{itemLessonPart.automatic
                                                ? resourceUiText('history.lesson_part_auto', 'Automatic: {part}').replace('{part}', lessonPartLabel(itemLessonPart.automatic))
                                                : resourceUiText('history.lesson_part_auto_none', 'Automatic: none')}</option>
                                            {lessonPartPhases.map(phase => <option key={phase} value={phase}>{lessonPartLabel(phase)}</option>)}
                                            <option value="none">{resourceUiText('history.lesson_part_none', 'No lesson part')}</option>
                                        </select>
                                    </label>
                                )}
                                <div className="flex flex-wrap items-center gap-1 relative">
                                    {isOrganizing && <><button
                                        type="button"
                                        aria-label={`${t('actions.move_up') || 'Move up'}: ${itemTitle}`}
                                        data-help-key="history_move_up_btn"
                                        onClick={(e) => moveItem(e, itemInstanceId, 'up', getHistoryRowInstanceId(filteredHistory[idx - 1]))}
                                        disabled={!canReorderResources || idx === 0}
                                        className="min-h-11 min-w-11 grid place-items-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 disabled:opacity-30"
                                        title={t('actions.move_up')}
                                    >
                                        <ChevronUp size={12} />
                                    </button>
                                    <button
                                        type="button"
                                        aria-label={`${t('actions.move_down') || 'Move down'}: ${itemTitle}`}
                                        data-help-key="history_move_down_btn"
                                        onClick={(e) => moveItem(e, itemInstanceId, 'down', getHistoryRowInstanceId(filteredHistory[idx + 1]))}
                                        disabled={!canReorderResources || idx === filteredHistory.length - 1}
                                        className="min-h-11 min-w-11 grid place-items-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 disabled:opacity-30"
                                        title={t('actions.move_down')}
                                    >
                                        <ChevronDown size={12} />
                                    </button></>}
                                    <div className="relative">
                                        <button
                                            type="button"
                                            data-help-key="history_move_to_unit_btn"
                                            aria-label={`${t('history.tooltips.move_to_unit') || 'Move to unit'}: ${itemTitle}`}
                                            aria-expanded={movingItemId === itemInstanceId}
                                            aria-haspopup="menu"
                                            id={`history-move-trigger-${itemInstanceId}`}
                                            aria-controls={movingItemId === itemInstanceId ? `history-move-menu-${itemInstanceId}` : undefined}
                                            onClick={(event) => movingItemId === itemInstanceId ? closeMoveMenu(true) : openMoveMenu(event, itemInstanceId)}
                                            onKeyDown={(event) => {
                                                if (event.ctrlKey || event.altKey || event.metaKey) return;
                                                if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                                                    event.preventDefault();
                                                    openMoveMenu(event, itemInstanceId, event.key === 'ArrowUp' ? 'last' : 'first');
                                                }
                                            }}
                                            className={`min-h-11 min-w-11 grid place-items-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 ${itemUnitId ? 'text-amber-700' : ''}`}
                                            title={t('history.tooltips.move_to_unit')}
                                        >
                                            <span className="px-2 text-xs font-semibold">{t('history.tooltips.move_to_unit') || 'Move to unit'}</span>
                                        </button>
                                        {movingItemId === itemInstanceId && (
                                            <div ref={moveMenuRef} id={'history-move-menu-' + itemInstanceId} role="menu"
                                                aria-labelledby={'history-move-trigger-' + itemInstanceId}
                                                onKeyDown={handleMoveMenuKeyDown}
                                                style={{ position: 'fixed', maxWidth: 'calc(100vw - 16px)', maxHeight: 'calc(100vh - 16px)', overflowY: 'auto' }}
                                                className="rp-menu-surface z-[200] w-48 rounded-xl border border-slate-200 bg-white p-1 shadow-xl shadow-slate-900/15">
                                                <div role="presentation" className="px-2 py-2 text-xs font-bold uppercase tracking-wider text-slate-500">{t('history.move_to_label')}</div>
                                                <div role="presentation" className="flex flex-col gap-0.5 max-h-32 overflow-y-auto custom-scrollbar">
                                                    <button
                                                        type="button"
                                                        role="menuitem"
                                                        tabIndex={-1}
                                                        onClick={() => selectMoveUnit(itemInstanceId, 'uncategorized')}
                                                        className={`min-h-11 w-full truncate rounded-lg px-2 py-2 text-start text-xs text-slate-700 hover:bg-indigo-50 ${!itemUnitId ? 'bg-indigo-50 font-bold text-indigo-700' : ''}`}
                                                    >
                                                        {t('history.uncategorized')}
                                                    </button>
                                                    {units.map(u => (
                                                        <button
                                                            type="button"
                                                            role="menuitem"
                                                            key={u.id}
                                                            tabIndex={-1}
                                                            onClick={() => selectMoveUnit(itemInstanceId, u.id)}
                                                            className={`min-h-11 w-full truncate rounded-lg px-2 py-2 text-start text-xs text-slate-700 hover:bg-indigo-50 ${itemUnitId === getSafeRowText(getSafeArtifactField(u, 'id'), '', 160) ? 'bg-indigo-50 font-bold text-indigo-700' : ''}`}
                                                        >
                                                            {u.name}
                                                        </button>
                                                    ))}
                                                    {units.length === 0 && (
                                                        <div className="px-2 py-2 text-xs italic text-slate-500">{t('history.no_units')}</div>
                                                    )}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                                {typeof openExportPreview === 'function' && itemPublicId != null && (
                                    <button type="button"
                                        data-history-item-export="true"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            openExportPreview('print', [itemPublicId]);
                                        }}
                                        className={`min-h-11 rounded-lg px-2 text-xs font-semibold transition-colors flex items-center gap-1 ${isCurrent ? 'text-indigo-800' : 'text-indigo-700'} hover:bg-indigo-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600`}
                                        title={_hpCopy(t, 'history.export_item_tooltip', 'Open this resource in Document Builder to print or export')}
                                        aria-label={`${_hpCopy(t, 'history.export_item_aria', 'Print or export')}: ${itemTitle}`}
                                    >
                                        <span aria-hidden="true">🖨️</span> {_hpCopy(t, 'history.export_item_btn', 'Print / Export')}
                                    </button>
                                )}
                                {itemType === 'word-sounds' && (
                                    <button type="button"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            const rtiCsvCell = (val) => {
                                                if (val == null) return '';
                                                let s = String(val);
                                                const guarded = typeof val === 'string' && (/^[\s\v\f\u00A0\uFEFF]*[=+\-@|]/.test(s) || /^[\t\r\n]/.test(s));
                                                if (guarded) s = "'" + s;
                                                return (guarded || /[",\r\n]/.test(s)) ? '"' + s.replace(/"/g, '""') + '"' : s;
                                            };
                                            const rawDate = itemDate instanceof Date ? itemDate : new Date(itemDate || Date.now());
                                            const validDate = Number.isNaN(rawDate.getTime()) ? new Date() : rawDate;
                                            const words = getSafeArraySnapshot(itemData, 10000);
                                            const lines = [
                                                'Date,Resource,Word,Activity,TotalWords',
                                                ...words.map(w => {
                                                    const word = getSafeRowText(
                                                        getSafeArtifactField(w, 'targetWord')
                                                        || getSafeArtifactField(w, 'word')
                                                        || getSafeArtifactField(w, 'displayWord'),
                                                        '',
                                                        240
                                                    );
                                                    return `${rtiCsvCell(validDate.toLocaleDateString())},${rtiCsvCell(itemTitle || 'Word Sounds')},${rtiCsvCell(word)},,${words.length}`;
                                                })
                                            ];
                                            if (itemConfigSummary) {
                                                const cleanCfg = String(itemConfigSummary).replace(/[\r\n]+/g, ' ').trim();
                                                if (cleanCfg) lines.unshift(rtiCsvCell('# Config: ' + cleanCfg));
                                            }
                                            const csv = lines.join('\r\n');
                                            const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' });
                                            const url = URL.createObjectURL(blob);
                                            const a = document.createElement('a');
                                            a.href = url;
                                            a.download = `word-sounds-${validDate.toISOString().split('T')[0]}.csv`;
                                            document.body.appendChild(a);
                                            try {
                                                a.click();
                                            } finally {
                                                document.body.removeChild(a);
                                                setTimeout(() => { try { URL.revokeObjectURL(url); } catch (_) {} }, 1500);
                                            }
                                            addToast && addToast(_hpCopy(t, 'history.rti_csv_downloaded', 'CSV downloaded for RTI progress monitoring'), 'success');
                                        }}
                                        className={`min-h-11 rounded-lg px-2 text-xs font-semibold transition-colors flex items-center gap-1 ${isCurrent ? 'text-emerald-800' : 'text-emerald-700'} hover:bg-emerald-50`}
                                        title={t('common.export_csv_for_rti')}
                                        aria-label={`${t('common.export_csv_for_rti') || 'Export CSV'}: ${itemTitle || 'Word Sounds'}`}
                                    >
                                        <Download size={12} aria-hidden="true" /> CSV
                                    </button>
                                )}
                                <button type="button"
                                    onClick={(e) => handleDeleteHistoryItem(e, itemPublicId, item)}
                                    className="min-h-11 rounded-lg px-2 text-xs font-semibold text-red-700 transition-colors hover:bg-red-50 flex items-center gap-1"
                                    title={t('history.tooltips.remove_item')}
                                    data-help-key="resource_delete_button"
                                >
                                    <Trash2 size={12} /> {t('actions.remove')}
                                </button>
                            </div>
                            )}
                        </div>
                        );
                    })}
                </div>
            </div>
  );
}
