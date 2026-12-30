var _alloW2PropT = null;
function tr(key, fallback, params) {
  var fn = (typeof _alloW2PropT === 'function' ? _alloW2PropT : null) || (typeof window !== 'undefined' && typeof window.__alloT === 'function' ? window.__alloT : null);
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
// annotation_suite_source.jsx — extracted from AlloFlowANTI.txt as the
// foundation of the in-app annotation suite.
//
// Phase 2 (this commit): scaffold only. Houses the existing 4-emoji sticker
// overlay (StickerNode, Overlay, Toolbar, createStickerFromClick,
// buildStickerTitle) so the monolith call sites can delegate to the module.
// Behavior is identical to the inline code it replaces.
//
// Phase 3 (next): extend the annotation data shape so `type` can be
// 'highlight' or 'note' alongside the existing sticker types, and add the
// corresponding toolbar tools + overlay renderers here. The save/load and
// author-attribution plumbing fixed in Phase 1 already covers the new
// types — they ride the same {id, type, author, authorName, createdAt}
// envelope.
//
// Phase 4 (later): port the same data shape to the exported HTML via the
// doc_pipeline so annotations made in-app round-trip to the standalone
// HTML handout.

// Monotonic unique annotation ID generator (integer for full back-compat
// while eliminating same-millisecond collisions during rapid creation).
let _lastAnnoId = 0;
function nextAnnotationId() {
  const now = Date.now();
  _lastAnnoId = now > _lastAnnoId ? now : _lastAnnoId + 1;
  return _lastAnnoId;
}

// Sticker library — 12 icons spanning emotional reactions (love, party),
// evaluative marks (check, important, warning), questioning (?, thinking),
// goal-tracking (target, rocket, flag), and ideation (idea, fire).
// Order matters: pickable left→right in the toolbar.
const STICKER_ICONS = {
  star: '⭐', check: '✅', idea: '💡', love: '❤️',
  question: '❓', important: '❗', fire: '🔥', target: '🎯',
  thumbsup: '👍', party: '🎉', rocket: '🚀', flag: '🚩',
};
const STICKER_TYPES = [
  'star', 'check', 'idea', 'love',
  'question', 'important', 'fire', 'target',
  'thumbsup', 'party', 'rocket', 'flag',
];

// Annotation kinds. 'sticker' is the emoji overlay; 'note' is a click-to-
// place sticky-note bubble with editable text content; 'highlight' wraps a
// text-selection bounding box; 'voice' is a recorded audio note stored as
// base64 (local-only, never network); 'draw' is a freehand SVG stroke.
const ANNOTATION_KINDS = ['sticker', 'note', 'highlight', 'voice', 'draw'];

// ── i18n bridge ──────────────────────────────────────────────────────────────
// The host threads its translation fn in as props.t, but internal annotation
// nodes can mount before Toolbar opens (e.g. Student Mode viewing saved teacher
// notes). Always fall back through _hostT → _alloW2PropT → window.__alloT →
// built-in English labels so raw keys never leak into visible UI or ARIA.
const _ANNO_T_FALLBACKS = {
  'a11y.save_note': 'Save and close note',
  'a11y.delete_note': 'Delete note',
  'a11y.note_content': 'Note text',
  'a11y.note_template': 'Note template',
  'a11y.close_voice_note': 'Close voice note',
  'a11y.delete_voice_note': 'Delete voice note',
  'a11y.cancel_recording': 'Cancel recording',
  'a11y.stop_save_recording': 'Stop and save recording',
  'a11y.delete_highlight': 'Delete highlight',
  'a11y.delete_drawing': 'Delete drawing',
  'a11y.clear_all_annotations': 'Clear all annotations',
  'placeholders.type_note': 'Type a note…',
  'toolbar.stickers_tooltip': 'Stickers: click anywhere to place a sticker',
  'toolbar.stickers_label': 'Stickers',
  'toolbar.clear_stickers': 'Clear all annotations',
};
let _hostT = null;
const _captureHostT = (props) => { if (props && typeof props.t === 'function') _alloW2PropT = props.t; if (props && typeof props.t === 'function') _hostT = props.t; };
function t(key, vars) {
  const fn = (typeof _hostT === 'function' ? _hostT : null)
    || (typeof _alloW2PropT === 'function' ? _alloW2PropT : null)
    || (typeof window !== 'undefined' && typeof window.__alloT === 'function' ? window.__alloT : null);
  let val = null;
  if (fn) {
    try { val = vars !== undefined ? fn(key, vars) : fn(key); } catch (_) { val = null; }
  }
  if (typeof val === 'string' && val.trim() && val !== key) return val;
  return Object.prototype.hasOwnProperty.call(_ANNO_T_FALLBACKS, key) ? _ANNO_T_FALLBACKS[key] : key;
}

// Drawing palette — same 4 colors as note/highlight so the tool families
// feel paired. Width is in pixels of the SVG stroke.
const DRAW_COLORS = {
  red:    '#dc2626',
  blue:   '#2563eb',
  green:  '#16a34a',
  yellow: '#ca8a04',
  black:  '#111827',
};
const DRAW_COLOR_KEYS = ['red', 'blue', 'green', 'yellow', 'black'];
const DRAW_WIDTHS = [2, 4, 6, 10];
function safeDrawColor(color) {
  if (typeof color === 'string') {
    if (Object.prototype.hasOwnProperty.call(DRAW_COLORS, color)) return DRAW_COLORS[color];
    const trimmed = color.trim();
    if (/^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(trimmed)) return trimmed;
  }
  return '#dc2626';
}
// Drawing-tool shapes. 'free' is the original freehand pen. The rest are
// straight-line + bounded primitives, useful for diagram annotations + math.
// 'erase' is a special non-drawing mode — cursor becomes a hit-test radius
// that removes any annotation it crosses.
const DRAW_SHAPES = ['free', 'line', 'arrow', 'rect', 'circle', 'erase'];
const DRAW_SHAPE_LABELS = {
  free: 'Freehand', line: 'Line', arrow: 'Arrow',
  rect: 'Rectangle', circle: 'Circle', erase: 'Eraser',
};
const DRAW_SHAPE_ICONS = {
  free: '✏️', line: '╱', arrow: '➜', rect: '▭', circle: '○', erase: '🧽',
};

// Voice-note recording cap. Mirrors a reasonable audio-clip length for
// teacher feedback or student reflection. Enforced at recording-start
// time (auto-stop fires at this duration).
const VOICE_MAX_SECONDS = 60;

// Refuse to attach voice clips above this size (the base64 string length,
// not the raw audio bytes). Project JSON gets unwieldy past this and
// localStorage exports start hitting browser caps.
const VOICE_MAX_BYTES = 500 * 1024;
function isSafeVoiceAudio(a) {
  if (!a || typeof a.audioBase64 !== 'string' || !a.audioBase64.length || a.audioBase64.length > VOICE_MAX_BYTES) return false;
  if (!/^[A-Za-z0-9+/=]+$/.test(a.audioBase64)) return false;
  const mime = a.mimeType || 'audio/webm';
  return typeof mime === 'string' && /^audio\/[a-z0-9.+-]+(?:;codecs=[a-z0-9., -]+)?$/i.test(mime);
}

// One-shot CSS injection (Tier 2C). Keyframes were previously scoped
// inside the Sidebar's <style> tag — meaning the pulse animation only
// existed in the DOM when the sidebar was open. Moving them to a single
// <style id="..."> in <head> at module load makes them available to
// every component (Sidebar focus pulse, Undo button flash, future
// uses). Idempotent — re-running the IIFE skips if already present.
(function injectAnnotationSuiteStyles() {
  if (typeof document === 'undefined' || !document.head || typeof document.getElementById !== 'function' || typeof document.createElement !== 'function') return;
  if (document.getElementById('alloflow-anno-suite-styles')) return;
  const s = document.createElement('style');
  s.id = 'alloflow-anno-suite-styles';
  s.textContent = '@keyframes alloflow-anno-pulse { 0% { transform: scale(0.6); opacity: 1; } 100% { transform: scale(1.8); opacity: 0; } }\n' +
    '@keyframes alloflow-undo-flash { 0% { background-color: rgba(99,102,241,0.55); transform: scale(0.94); } 60% { background-color: rgba(99,102,241,0.25); } 100% { background-color: transparent; transform: scale(1); } }\n' +
    '.alloflow-undo-flash { animation: alloflow-undo-flash 0.45s ease-out; }\n' +
    '[data-annotation-suite] button,[data-annotation-suite] a,[data-annotation-suite] input,[data-annotation-suite] select,[data-annotation-suite] textarea,[data-annotation-suite] summary,[data-annotation-suite] [role="button"]{touch-action:manipulation;}\n' +
    '[data-annotation-suite] button:focus-visible,[data-annotation-suite] a:focus-visible,[data-annotation-suite] input:focus-visible,[data-annotation-suite] select:focus-visible,[data-annotation-suite] textarea:focus-visible,[data-annotation-suite] summary:focus-visible,[data-annotation-suite] [role="button"]:focus-visible{outline:2px solid #4f46e5;outline-offset:2px;}\n' +
    '@media (hover: none){.alloflow-anno-touch-reveal{opacity:0.9 !important;}}\n' +
    '@media screen {\n' +
    '  /* Wave 26A: Annotation Suite full Reading-Theme (tinted/dim), Dark & High-Contrast parity */\n' +
    '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) :where([data-anno-sidebar="true"],[data-anno-search-bar="true"],[data-allo-note-expanded="true"],[data-allo-voice-expanded="true"],[data-allo-recording="true"]){background-color:var(--allo-rt-surface-raised,#fffaf5) !important;border-color:var(--allo-rt-border,#a85b2f) !important;color:var(--allo-rt-fg,#432714) !important;}\n' +
    '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) :where([data-anno-sidebar-header="true"],[data-anno-kind-filters="true"],[data-anno-study-drawer="true"],[data-allo-note-header="true"]){background-color:var(--allo-rt-surface-muted,#f6dcc9) !important;border-color:var(--allo-rt-border,#a85b2f) !important;color:var(--allo-rt-fg,#432714) !important;}\n' +
    '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-allo-voice-header="true"]{background-color:var(--allo-rt-link,#1e4ed2) !important;color:#ffffff !important;}\n' +
    '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-allo-recording-header="true"]{background-color:var(--allo-rt-err,#b21f24) !important;color:#ffffff !important;}\n' +
    '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) :where([data-anno-sidebar="true"],[data-allo-note-expanded="true"],[data-allo-voice-expanded="true"],[data-allo-recording="true"],[data-anno-sub-bar="true"]) :where(h2,h3,p,span,label,summary,div,textarea):not([data-anno-count-badge]):not([data-anno-width-bar]){color:var(--allo-rt-fg,#432714) !important;}\n' +
    '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) :is([data-allo-voice-header="true"][data-allo-voice-header="true"],[data-allo-recording-header="true"][data-allo-recording-header="true"]) :where(span,svg){color:#ffffff !important;}\n' +
    '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-allo-note-expanded="true"] textarea{background-color:var(--allo-rt-control,#fffaf5) !important;color:var(--allo-rt-fg,#432714) !important;}\n' +
    '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-anno-sidebar="true"] :where(input,select,a,details details){background-color:var(--allo-rt-control,#fffaf5) !important;border-color:var(--allo-rt-border,#a85b2f) !important;color:var(--allo-rt-fg,#432714) !important;}\n' +
    '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-anno-sidebar="true"] [data-anno-list-item]{background-color:var(--allo-rt-control,#fffaf5) !important;border-color:var(--allo-rt-border,#a85b2f) !important;color:var(--allo-rt-fg,#432714) !important;}\n' +
    '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-anno-sidebar="true"] [data-anno-study-drawer="true"] a{color:var(--allo-rt-link,#1e4ed2) !important;}\n' +
    '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) :where([data-annotation-suite],[data-allo-anno="true"]) :where(button,select):not([data-anno-swatch="true"]){background-color:var(--allo-rt-control,#fffaf5) !important;border:1px solid var(--allo-rt-border,#a85b2f) !important;color:var(--allo-rt-fg,#432714) !important;}\n' +
    '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-annotation-suite] button[data-anno-jump-btn="true"]{background-color:transparent !important;border:0 !important;color:inherit !important;}\n' +
    '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) :where([data-annotation-suite],[data-anno-sub-bar="true"]) button:is([data-anno-toolbar-btn="true"],[data-anno-filter-pill="true"],[data-anno-kind-filter])[aria-pressed="true"]{background-color:var(--allo-rt-link,#1e4ed2) !important;border-color:var(--allo-rt-link,#1e4ed2) !important;color:#ffffff !important;}\n' +
    '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) button[data-anno-toolbar-btn="true"]:not([aria-pressed="true"]){background-color:var(--allo-rt-control,#fffaf5) !important;border:1px solid var(--allo-rt-border,#a85b2f) !important;color:var(--allo-rt-fg,#432714) !important;}\n' +
    '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-anno-count-badge="true"]{background-color:var(--allo-rt-link,#1e4ed2) !important;color:#ffffff !important;}\n' +
    '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) button[data-allo-recording-stop="true"]{background-color:var(--allo-rt-err,#b21f24) !important;border-color:var(--allo-rt-err,#b21f24) !important;color:#ffffff !important;}\n' +
    '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) button[data-allo-anno-del="true"]{background-color:var(--allo-rt-control,#fffaf5) !important;border-color:var(--allo-rt-border,#a85b2f) !important;color:var(--allo-rt-fg,#432714) !important;}\n' +
    '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-anno-width-bar="true"]{background-color:var(--allo-rt-fg,#432714) !important;}\n' +
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) :where([data-anno-sidebar="true"],[data-allo-note-expanded="true"],[data-allo-voice-expanded="true"],[data-allo-recording="true"]){color-scheme:dark;background-color:#1e293b !important;border-color:#475569 !important;color:#f8fafc !important;}\n' +
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-allo-note-expanded="true"][data-note-color="yellow"]{border-color:#eab308 !important;}\n' +
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-allo-note-expanded="true"][data-note-color="green"]{border-color:#22c55e !important;}\n' +
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-allo-note-expanded="true"][data-note-color="blue"]{border-color:#60a5fa !important;}\n' +
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-allo-note-expanded="true"][data-note-color="pink"]{border-color:#f472b6 !important;}\n' +
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) :where([data-anno-sidebar-header="true"],[data-anno-search-bar="true"],[data-anno-kind-filters="true"],[data-anno-study-drawer="true"],[data-allo-note-header="true"]){background-color:#0f172a !important;border-color:#475569 !important;color:#f8fafc !important;}\n' +
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-allo-voice-header="true"]{background-color:#312e81 !important;color:#f8fafc !important;}\n' +
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-allo-recording-header="true"]{background-color:#991b1b !important;color:#ffffff !important;}\n' +
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) :where([data-anno-sidebar="true"],[data-allo-note-expanded="true"],[data-allo-voice-expanded="true"],[data-allo-recording="true"],[data-anno-sub-bar="true"]) :where(h2,h3,p,span,label,summary,div,textarea):not([data-anno-count-badge]):not([data-anno-width-bar]){color:#f1f5f9 !important;}\n' +
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) :where([data-anno-sidebar="true"],[data-allo-note-expanded="true"]) :where(input,textarea)::placeholder{color:#94a3b8 !important;opacity:1 !important;}\n' +
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-allo-note-expanded="true"] textarea{background-color:#0f172a !important;color:#f8fafc !important;}\n' +
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-anno-sidebar="true"] :where(input,select,a,details details){background-color:#0f172a !important;border-color:#475569 !important;color:#f8fafc !important;}\n' +
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-anno-sidebar="true"] [data-anno-study-drawer="true"] a{color:#93c5fd !important;border-color:#818cf8 !important;}\n' +
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-anno-sidebar="true"] [data-anno-study-drawer="true"] [data-anno-tag-chip="true"]{background-color:#1e293b !important;border-color:#818cf8 !important;color:#e0e7ff !important;}\n' +
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-anno-sidebar="true"] [data-anno-list-item="teacher"]{background-color:#1e1b4b !important;border-color:#818cf8 !important;color:#f8fafc !important;}\n' +
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-anno-sidebar="true"] [data-anno-list-item="student"]{background-color:#3b2606 !important;border-color:#f59e0b !important;color:#fef3c7 !important;}\n' +
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) :where([data-annotation-suite],[data-allo-anno="true"]) :where(button,select):not([data-anno-swatch="true"]){background-color:#0f172a !important;border:1px solid #64748b !important;color:#f8fafc !important;}\n' +
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-annotation-suite] button[data-anno-jump-btn="true"]{background-color:transparent !important;border:0 !important;color:inherit !important;}\n' +
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) :where([data-annotation-suite],[data-anno-sub-bar="true"]) button:is([data-anno-toolbar-btn="true"],[data-anno-filter-pill="true"],[data-anno-kind-filter])[aria-pressed="true"]{background-color:#4338ca !important;border-color:#a5b4fc !important;color:#ffffff !important;}\n' +
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) button[data-anno-toolbar-btn="true"]:not([aria-pressed="true"]){background-color:#1e293b !important;border:1px solid #64748b !important;color:#f8fafc !important;}\n' +
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-anno-count-badge="true"]{background-color:#4338ca !important;color:#ffffff !important;}\n' +
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) button[data-allo-recording-stop="true"]{background-color:#b91c1c !important;border-color:#fca5a5 !important;color:#ffffff !important;}\n' +
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) button[data-allo-anno-del="true"]{background-color:#0f172a !important;border-color:#94a3b8 !important;color:#f8fafc !important;}\n' +
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-anno-width-bar="true"]{background-color:#f8fafc !important;}\n' +
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) :where([data-anno-sidebar="true"],[data-anno-search-bar="true"],[data-allo-note-expanded="true"],[data-allo-voice-expanded="true"],[data-allo-recording="true"],[data-anno-sidebar-header="true"],[data-anno-kind-filters="true"],[data-anno-study-drawer="true"],[data-allo-note-header="true"],[data-allo-voice-header="true"],[data-allo-recording-header="true"],[data-anno-list-item]){color-scheme:dark;background-color:#000000 !important;border:2px solid #ffff00 !important;color:#ffff00 !important;}\n' +
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) :where([data-anno-sidebar="true"],[data-allo-note-expanded="true"],[data-allo-voice-expanded="true"],[data-allo-recording="true"],[data-anno-sub-bar="true"]) :where(h2,h3,p,span,label,summary,div,textarea):not([data-anno-count-badge]):not([data-anno-width-bar]){color:#ffff00 !important;}\n' +
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) :where([data-anno-sidebar="true"],[data-allo-note-expanded="true"]) :where(input,textarea)::placeholder{color:#cbd5e1 !important;opacity:1 !important;}\n' +
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-allo-note-expanded="true"] textarea{background-color:#000000 !important;color:#ffff00 !important;}\n' +
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-anno-sidebar="true"] :where(input,select,a,details details,[data-anno-tag-chip="true"]){background-color:#000000 !important;border:2px solid #ffff00 !important;color:#ffff00 !important;}\n' +
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) :where([data-annotation-suite],[data-allo-anno="true"]) :where(button,select):not([data-anno-swatch="true"]){background-color:#000000 !important;border:2px solid #ffff00 !important;color:#ffff00 !important;}\n' +
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-annotation-suite] button[data-anno-jump-btn="true"]{background-color:transparent !important;border:0 !important;color:#ffff00 !important;}\n' +
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) :where([data-annotation-suite],[data-anno-sub-bar="true"]) button:is([data-anno-toolbar-btn="true"],[data-anno-filter-pill="true"],[data-anno-kind-filter])[aria-pressed="true"]{background-color:#ffff00 !important;border:2px solid #ffff00 !important;color:#000000 !important;}\n' +
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) :where([data-annotation-suite],[data-anno-sub-bar="true"]) button:is([data-anno-toolbar-btn="true"],[data-anno-filter-pill="true"],[data-anno-kind-filter])[aria-pressed="true"] :where(span,svg):not([data-anno-count-badge]){color:#000000 !important;}\n' +
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) button[data-anno-toolbar-btn="true"]:not([aria-pressed="true"]){background-color:#000000 !important;border:2px solid #ffff00 !important;color:#ffff00 !important;}\n' +
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-anno-count-badge="true"]{background-color:#ffff00 !important;color:#000000 !important;}\n' +
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) button[aria-pressed="true"] [data-anno-count-badge="true"]{background-color:#000000 !important;color:#ffff00 !important;}\n' +
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) button[data-allo-recording-stop="true"]{background-color:#ff8080 !important;border:2px solid #ff8080 !important;color:#000000 !important;}\n' +
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) button[data-allo-anno-del="true"]{background-color:#000000 !important;border:2px solid #ffff00 !important;color:#ffff00 !important;}\n' +
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-anno-width-bar="true"]{background-color:#ffff00 !important;}\n' +
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-allo-highlight-rect="true"]{background-color:rgba(255,255,0,0.22) !important;border-bottom-color:#00ffff !important;outline:1px solid #ffff00 !important;}\n' +
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) :where([data-annotation-suite],[data-allo-anno="true"]) button:is(:disabled,[aria-disabled="true"]){background-color:#1e293b !important;border:2px dashed #64748b !important;color:#cbd5e1 !important;opacity:1 !important;cursor:not-allowed !important;}\n' +
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) :where([data-annotation-suite],[data-allo-anno="true"]) button:is(:disabled,[aria-disabled="true"]),:is(.theme-contrast,[data-reading-theme="highContrast"]) :where([data-annotation-suite],[data-allo-anno="true"]) button:is(:disabled,[aria-disabled="true"]):hover{background-color:#000000 !important;background-image:none !important;border:2px dashed #94a3b8 !important;color:#e2e8f0 !important;opacity:1 !important;cursor:not-allowed !important;}\n' +
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) :where([data-annotation-suite],[data-allo-anno="true"]) button:hover:not(:disabled):not([aria-disabled="true"]):not([data-anno-swatch="true"]){background-color:#00ff00 !important;background-image:none !important;color:#000000 !important;}\n' +
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) :where([data-annotation-suite],[data-allo-anno="true"]) button:hover:not(:disabled):not([aria-disabled="true"]):not([data-anno-swatch="true"]) :where(span,svg){color:#000000 !important;}\n' +
    '}\n' +
    '[data-as-end="3"]{inset-inline-end:0.75rem;}\n' +
    '@media (forced-colors: active){[data-annotation-suite] button:focus-visible,[data-annotation-suite] a:focus-visible,[data-annotation-suite] input:focus-visible,[data-annotation-suite] select:focus-visible,[data-annotation-suite] textarea:focus-visible,[data-annotation-suite] summary:focus-visible,[data-annotation-suite] [role="button"]:focus-visible{outline:2px solid Highlight !important;outline-offset:2px;}[data-annotation-suite] button[aria-pressed="true"]{background:Highlight !important;color:HighlightText !important;border:2px solid Highlight !important;forced-color-adjust:none;}[data-allo-highlight-rect="true"]{border-bottom:3px solid Mark !important;outline:1px solid Mark !important;}}\n' +
    '@media (prefers-reduced-motion: reduce) { .alloflow-undo-flash { animation: none !important; } [data-annotation-suite],[data-annotation-suite] *,[data-annotation-suite] *::before,[data-annotation-suite] *::after{animation-duration:0.01ms !important;animation-iteration-count:1 !important;transition-duration:0.01ms !important;scroll-behavior:auto !important;} }\n' +
    '@media print { [data-anno-sidebar="true"], [data-anno-sub-bar="true"], [data-anno-search-bar="true"], [data-allo-recording="true"], [data-anno-toolbar-btn="true"] { display: none !important; } }';
  document.head.appendChild(s);
})();

// Sticky-note color palette. WCAG AAA text contrast (>= 8:1 on fill and header)
// and WCAG 1.4.11 non-text UI border contrast (>= 3:1 against light surfaces).
const NOTE_COLORS = {
  yellow: { fill: '#fef9c3', border: '#ca8a04', headerBg: '#fde047', text: '#422006' },
  green:  { fill: '#dcfce7', border: '#16a34a', headerBg: '#86efac', text: '#052e16' },
  blue:   { fill: '#dbeafe', border: '#2563eb', headerBg: '#93c5fd', text: '#172554' },
  pink:   { fill: '#fce7f3', border: '#db2777', headerBg: '#f9a8d4', text: '#500724' },
};
const NOTE_COLOR_KEYS = ['yellow', 'green', 'blue', 'pink'];

// Note templates: one-click feedback stamps. Splits by role so teachers
// get warm-demand UDL scaffolds and students get Reciprocal Teaching moves.
// Stays editable after placement — these are starting points, not locks.
const TEACHER_NOTE_TEMPLATES = [
  { get label() { return tr("annotation.ui.great_work", "Great work!"); },       content: '⭐ Great work!' },
  { get label() { return tr("annotation.ui.strong_evidence", "Strong evidence"); },   content: '✅ Strong use of evidence here.' },
  { get label() { return tr("annotation.ui.clear_writing", "Clear writing"); },     content: '✅ Clear, well-organized writing.' },
  { get label() { return tr("annotation.ui.add_detail", "Add detail"); },        content: '✏️ Can you add more specific detail or an example?' },
  { get label() { return tr("annotation.ui.cite_your_source", "Cite your source"); },  content: '📚 Where did this come from? Add a citation.' },
  { get label() { return tr("annotation.ui.try_again", "Try again"); },         content: '🔁 Take another look at this — what step would you revise?' },
  { get label() { return tr("annotation.ui.show_your_work", "Show your work"); },    content: '🧮 Show the steps that got you to this answer.' },
  { get label() { return tr("annotation.ui.reflect", "Reflect"); },           content: '🤔 How would you explain this in your own words?' },
  { get label() { return tr("annotation.ui.talk_to_me", "Talk to me"); },        content: '💬 Let’s discuss this together at our next check-in.' },
  { get label() { return tr("annotation.ui.connect_to_goal", "Connect to goal"); },   content: '🎯 How does this part connect back to our learning goal?' },
  { get label() { return tr("annotation.ui.sentence_starter", "Sentence starter"); },  content: '🧩 Try starting with: “This evidence shows that… because…”' },
];
const STUDENT_NOTE_TEMPLATES = [
  { get label() { return tr("annotation.ui.question", "Question"); },          content: '❓ I have a question about this: ' },
  { get label() { return tr("annotation.ui.important", "Important"); },         content: '⭐ This part feels important because ' },
  { get label() { return tr("annotation.ui.summarize", "Summarize"); },         content: '📝 In my own words, this means ' },
  { get label() { return tr("annotation.ui.key_evidence", "Key evidence"); },      content: '🔎 Evidence for the main idea: ' },
  { get label() { return tr("annotation.ui.predict", "Predict"); },           content: '🔮 I predict that next ' },
  { get label() { return tr("annotation.ui.unclear", "Unclear"); },           content: '🤔 I want to clarify this part: ' },
  { get label() { return tr("annotation.ui.vocab_clue", "Vocab clue"); },        content: '🔤 Context clue for this word: ' },
  { get label() { return tr("annotation.ui.surprised", "Surprised"); },         content: '😯 This surprised me — I didn’t expect this.' },
  { get label() { return tr("annotation.ui.reminds_me_of", "Reminds me of"); },     content: '💡 This reminds me of…' },
  { get label() { return tr("annotation.ui.need_help", "Need help"); },         content: '🙋 Can you help me with this part?' },
];

// Highlight color palette. Semi-transparent fills with distinct bottom-edge
// styles (solid/dashed/dotted/double) so highlight categories never rely on
// hue alone (WCAG 1.4.1 Use of Color).
const HIGHLIGHT_COLORS = {
  yellow: { fill: 'rgba(250, 204, 21, 0.40)', border: 'rgba(202, 138, 4, 0.72)', underline: '2px solid rgba(161, 98, 7, 0.85)' },
  green:  { fill: 'rgba(74, 222, 128, 0.36)', border: 'rgba(22, 163, 74, 0.72)', underline: '2px dashed rgba(21, 128, 61, 0.85)' },
  blue:   { fill: 'rgba(96, 165, 250, 0.34)', border: 'rgba(37, 99, 235, 0.72)', underline: '2px dotted rgba(29, 78, 216, 0.85)' },
  pink:   { fill: 'rgba(244, 114, 182, 0.34)', border: 'rgba(219, 39, 119, 0.72)', underline: '3px double rgba(190, 24, 93, 0.85)' },
};
const HIGHLIGHT_COLOR_KEYS = ['yellow', 'green', 'blue', 'pink'];

// Research-backed study-tag highlight schemes (selectable in Highlight mode).
const HIGHLIGHT_SCHEMES = {
  close_reading: {
    label: 'Close Reading',
    tags: { yellow: 'Main Idea', green: 'Evidence', blue: 'Question', pink: 'Key Vocab' },
  },
  cer: {
    label: 'Claim · Evidence · Reasoning',
    tags: { yellow: 'Claim', green: 'Evidence', blue: 'Reasoning', pink: 'Counterpoint' },
  },
  literary: {
    label: 'Literary Analysis',
    tags: { yellow: 'Theme', green: 'Character', blue: 'Craft / Device', pink: 'Turning Point' },
  },
};
const HIGHLIGHT_SCHEME_KEYS = ['close_reading', 'cer', 'literary'];

// Legacy shape migrator: old saved annotations don't have a `kind` field
// (they're all stickers). Stamp it here so the rest of the module can
// switch on `kind` without back-compat checks scattered everywhere.
// Idempotent — running it twice produces the same result.
function migrateLegacyShape(annotations) {
  if (!Array.isArray(annotations)) return [];
  return annotations.map(function (a) {
    if (!a) return a;
    if (a.kind) return a; // already migrated
    // Pre-Phase-3 saves only had stickers; type was the icon (star/check/...).
    // If type is a STICKER_TYPES member, mark as sticker. Otherwise leave
    // untouched (defensive — unknown future kinds shouldn't be molested).
    if (STICKER_TYPES.indexOf(a.type) !== -1) {
      return Object.assign({}, a, { kind: 'sticker' });
    }
    return a;
  });
}

// Hover tooltip text: surfaces author + timestamp so a student loading a
// saved project can tell at a glance which marks came from their teacher
// and which were their own.
function buildStickerTitle(s) {
  const parts = [];
  if (s && s.author === 'teacher') parts.push('Teacher feedback');
  else if (s && s.author === 'student') parts.push(s.authorName || 'Student');
  if (s && s.createdAt) {
    try {
      const d = new Date(s.createdAt);
      if (!isNaN(d.getTime())) parts.push(d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }));
    } catch (_) { /* invalid date — skip */ }
  }
  return parts.join(' • ');
}

// Reusable drag handler. Returns an onPointerDown handler the component
// attaches when draggable. During the drag, mutates the rendered element's
// inline style directly — NO React state updates. On pointerup, fires
// onMove(id, x, y, true) exactly once with the clamped final position so
// the host can commit via setState. This deliberately avoids re-renders +
// undo-stack pollution during drag (one drag = one undo step).
//
// wasDraggedRef (optional): the component's hoisted ref. Set to true if
// the pointer moved >2px during drag so the component's onClick can
// suppress accidental click-through (e.g., not expanding the note bubble
// just because the user released the drag over it).
function makeDragHandler(s, hostFinder, onMove, wasDraggedRef) {
  return function (e) {
    if (!onMove) return;
    if (e.button !== undefined && e.button !== 0) return; // primary button only
    const host = hostFinder ? hostFinder(e.currentTarget) : null;
    if (!host) return;
    e.preventDefault();
    e.stopPropagation();
    const el = e.currentTarget;
    // Preserve whatever offset the rendered element uses relative to the
    // logical (s.x, s.y). Sticker = -15, note/voice = -14. Computing from
    // current style preserves that automatically.
    const parsedTop = parseFloat(el.style.top);
    const parsedLeft = parseFloat(el.style.left);
    const startTop = Number.isFinite(parsedTop) ? parsedTop : s.y;
    const startLeft = Number.isFinite(parsedLeft) ? parsedLeft : s.x;
    const offsetTop = startTop - s.y;
    const offsetLeft = startLeft - s.x;
    const startCX = e.clientX;
    const startCY = e.clientY;
    if (wasDraggedRef) wasDraggedRef.current = false;
    let didMove = false;
    const moveHandler = function (mv) {
      const dx = mv.clientX - startCX;
      const dy = mv.clientY - startCY;
      if (!didMove && (Math.abs(dx) > 2 || Math.abs(dy) > 2)) {
        didMove = true;
        if (wasDraggedRef) wasDraggedRef.current = true;
      }
      // Direct DOM mutation only — no React churn.
      el.style.left = (s.x + dx + offsetLeft) + 'px';
      el.style.top = (s.y + dy + offsetTop) + 'px';
    };
    const cleanup = function () {
      window.removeEventListener('pointermove', moveHandler);
      window.removeEventListener('pointerup', upHandler);
      window.removeEventListener('pointercancel', cancelHandler);
      window.removeEventListener('blur', cancelHandler);
    };
    const cancelHandler = function () {
      cleanup();
      el.style.left = startLeft + 'px';
      el.style.top = startTop + 'px';
    };
    const upHandler = function (mv) {
      cleanup();
      if (!didMove) {
        // Click-without-drag — restore exact original style (in case a
        // jitter pixel was applied) and let the component's onClick fire.
        el.style.left = startLeft + 'px';
        el.style.top = startTop + 'px';
        return;
      }
      const dx = mv.clientX - startCX;
      const dy = mv.clientY - startCY;
      // Host-bounds clamp: prevent annotations from being dragged off the
      // bottom-right. 14 matches the half-bubble offset used by the
      // note/voice render (sticker is 15 — close enough that the clamp
      // doesn't visually misbehave).
      const sw = host.scrollWidth || host.clientWidth || 999999;
      const sh = host.scrollHeight || host.clientHeight || 999999;
      const finalX = Math.max(0, Math.min(sw - 14, s.x + dx));
      const finalY = Math.max(0, Math.min(sh - 14, s.y + dy));
      // Single commit — host's onMove triggers exactly one setStickers,
      // which produces exactly one undo snapshot.
      onMove(s.id, finalX, finalY, true);
    };
    window.addEventListener('pointermove', moveHandler);
    window.addEventListener('pointerup', upHandler);
    window.addEventListener('pointercancel', cancelHandler);
    window.addEventListener('blur', cancelHandler);
  };
}

function announceAnnotationMove(message) {
  let live = document.getElementById('allo-annotation-move-status');
  if (!live) {
    live = document.createElement('div');
    live.id = 'allo-annotation-move-status';
    live.className = 'sr-only';
    // Standalone players scope their utility CSS; keep this body-level live region hidden.
    live.style.cssText = 'position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0';
    live.setAttribute('role', 'status');
    live.setAttribute('aria-live', 'polite');
    live.setAttribute('aria-atomic', 'true');
    document.body.appendChild(live);
  }
  live.textContent = '';
  window.setTimeout(function () { live.textContent = message; }, 0);
}

function makeKeyboardMoveHandler(annotation, hostFinder, onMove, onActivate) {
  return function (e) {
    if (e && (e.isComposing || (e.nativeEvent && e.nativeEvent.isComposing) || e.keyCode === 229 || (e.nativeEvent && e.nativeEvent.keyCode === 229) || e.ctrlKey || e.metaKey || e.altKey)) return;
    if ((e.key === 'Enter' || e.key === ' ') && onActivate) {
      e.preventDefault();
      onActivate();
      return;
    }
    const movement = {
      ArrowLeft: { x: -1, y: 0, label: 'left' },
      ArrowRight: { x: 1, y: 0, label: 'right' },
      ArrowUp: { x: 0, y: -1, label: 'up' },
      ArrowDown: { x: 0, y: 1, label: 'down' }
    }[e.key];
    if (!movement || !onMove) return;
    const host = hostFinder ? hostFinder(e.currentTarget) : null;
    if (!host) return;
    e.preventDefault();
    e.stopPropagation();
    const step = e.shiftKey ? 40 : 10;
    const sw = host.scrollWidth || host.clientWidth || 999999;
    const sh = host.scrollHeight || host.clientHeight || 999999;
    const nextX = Math.max(0, Math.min(sw - 14, annotation.x + movement.x * step));
    const nextY = Math.max(0, Math.min(sh - 14, annotation.y + movement.y * step));
    onMove(annotation.id, nextX, nextY, true);
    announceAnnotationMove(`Annotation moved ${movement.label}${e.shiftKey ? ' by a larger step' : ''}.`);
  };
}
// Find the absolute-positioning host of an annotation element. Walks up
// looking for `data-allo-anno-host` (set by the caller) or falls back to
// the nearest positioned ancestor. Used by drag math to convert client
// coords → host-relative coords.
function findAnnoHost(el) {
  let cur = el;
  while (cur && cur !== document.body) {
    if (cur.getAttribute && cur.getAttribute('data-allo-anno-host') === 'true') return cur;
    cur = cur.parentNode;
  }
  return null;
}

// Single sticker overlay element. Pure presentation. Pointer-events stay
// off by default so the sticker never blocks clicks on the content
// underneath — but when `draggable` is true (annotation mode is off and
// caller wired an onMove), they flip to auto so the user can grab one.
// Teacher stickers get a subtle indigo ring so they're scannable at a
// glance vs. student-placed stickers.
function _ownAnno(obj, key) {
  return typeof key === 'string' && Object.prototype.hasOwnProperty.call(obj, key) ? obj[key] : undefined;
}
function _clampedOverlayLeft(desiredLeft, boxWidth, el) {
  const host = el ? findAnnoHost(el) : null;
  const hostWidth = host ? (host.clientWidth || host.scrollWidth || 0) : 0;
  if (!hostWidth || hostWidth < boxWidth + 12) return Math.max(4, desiredLeft);
  return Math.max(4, Math.min(desiredLeft, hostWidth - boxWidth - 8));
}
function StickerNode({ s, draggable, onMove }) {
  if (!s) return null;
  const title = buildStickerTitle(s);
  const icon = _ownAnno(STICKER_ICONS, s.type) || '';
  const ringClass = s.author === 'teacher'
    ? ' ring-2 ring-indigo-400/70 rounded-full bg-white/80 p-0.5'
    : '';
  const isDraggable = !!(draggable && onMove);
  const pointerClass = isDraggable ? '' : ' pointer-events-none';
  const dragClass = isDraggable ? ' cursor-grab active:cursor-grabbing' : '';
  return (
    <div
      data-allo-anno="true"
      className={'absolute text-3xl drop-shadow-md animate-[ping_0.4s_ease-out_reverse_forwards] motion-reduce:animate-none select-none z-50 hover:scale-110 transition-transform motion-reduce:transition-none motion-reduce:transform-none' + pointerClass + dragClass + ringClass}
      style={{ top: s.y - 15, left: s.x - 15, touchAction: isDraggable ? 'none' : undefined }}
      title={title || icon}
      aria-label={(title ? (icon + ' — ' + title) : icon) + (isDraggable ? tr("annotation.ui.use_arrow_keys_to_move_hold", ". Use arrow keys to move; hold Shift for a larger step.") : '')}
      onPointerDown={isDraggable ? makeDragHandler(s, findAnnoHost, onMove) : undefined}
      onKeyDown={isDraggable ? makeKeyboardMoveHandler(s, findAnnoHost, onMove) : undefined}
      tabIndex={isDraggable ? 0 : undefined}
      role={isDraggable ? 'button' : undefined}
    >
      {icon}
    </div>
  );
}

function _annoCheckCrisisSafety(raw) {
  const s = String(raw == null ? '' : raw).normalize('NFKC').replace(/[\u200B-\u200F\u202A-\u202E\u2060\uFEFF]/g, '').trim();
  if (!s) return null;
  try {
    if (typeof window !== 'undefined') {
      const rehearse = (window.SelHub && typeof window.SelHub.safeRehearseCheck === 'function' && window.SelHub.safeRehearseCheck)
        || (typeof window.safeRehearseCheck === 'function' && window.safeRehearseCheck)
        || null;
      if (rehearse) {
        const rr = rehearse(s);
        if (rr && (rr.blocked || rr.crisis || rr.isCrisis || rr.safe === false)) return { flagged: true, category: rr.category || 'self_harm', severity: 'critical' };
      }
      if (window.SelHub && typeof window.SelHub.scanForCrisis === 'function') {
        const sr = window.SelHub.scanForCrisis(s);
        if (sr && (sr.flagged || sr.crisis || sr.isCrisis || sr.severity === 'critical')) return { flagged: true, category: sr.category || 'self_harm', severity: 'critical' };
      }
      const checker = (window.__alloShared && window.__alloShared.SafetyContentChecker)
        || window.SafetyContentChecker
        || (window.AlloModules && (window.AlloModules.SafetyChecker || window.AlloModules.SafetyContentChecker))
        || null;
      if (checker && typeof checker.check === 'function') {
        const res = checker.check(s);
        if (Array.isArray(res)) {
          const hit = res.find(function (f) { return f && (f.severity === 'critical' || f.severity === 'high' || f.category === 'self_harm' || f.category === 'abuse_disclosure' || f.category === 'harm_to_others' || f.category === 'suicide' || f.category === 'violence'); });
          if (hit) return { flagged: true, category: hit.category || 'safety', severity: hit.severity || 'critical' };
        } else if (res && (res.isUnsafe || res.flagged || res.blocked || res.crisis || res.isCrisis || res.safe === false || res.hasCritical || res.severity === 'critical')) {
          return { flagged: true, category: res.category || 'safety', severity: res.severity || 'critical' };
        }
      }
    }
  } catch (_) {}
  if (/\b(kill\s+my\s*self|suicid\w*|end\s+my\s+life|want\s+to\s+die|wanna\s+die|better\s+off\s+dead|hurt\s+my\s*self|self[\s-]*harm|cut(?:ting)?\s+my\s*self|overdos\w*\s+on|hang\s+my\s*self)\b/i.test(s)) {
    return { flagged: true, category: 'self_harm', severity: 'critical', matchedFallback: true };
  }
  if (/\b((?:my\s+(?:dad|mom|father|mother|stepdad|stepmom|uncle|aunt|brother|sister|parent|coach|teacher|babysitter|neighbor)\s+(?:hits?|beats?|hurts?|abuses?|touches?|molests?)\s+me)|(?:being\s+(?:abused|beaten|molested|hurt)\s+at\s+home)|(?:hits?\s+me\s+(?:at\s+home|every\s+day|all\s+the\s+time))|(?:touched\s+me\s+(?:inappropriately|badly|where))|(?:afraid\s+to\s+go\s+home)|(?:sexually\s+abused?))\b/i.test(s)) {
    return { flagged: true, category: 'abuse_disclosure', severity: 'critical', matchedFallback: true };
  }
  if (/\b(shoot\s+up\s+(?:the\s+)?school|bring\s+a\s+gun\s+to\s+school|kill\s+(?:my\s+)?(?:classmates|teacher|everyone|them)|bomb\s+(?:the\s+)?school|hurt\s+(?:my\s+)?(?:classmates|teacher|everyone)|stab\s+(?:someone|my\s+classmate|him|her|them))\b/i.test(s)) {
    return { flagged: true, category: 'harm_to_others', severity: 'critical', matchedFallback: true };
  }
  return null;
}

function serializeForStudentPersistence(annotations) {
  if (!Array.isArray(annotations) || annotations.length === 0) return [];
  const out = [];
  for (let i = 0; i < annotations.length && out.length < 60; i++) {
    const a = annotations[i];
    if (!a || typeof a !== 'object') continue;
    if (a.author !== 'student') continue;
    const copy = Object.assign({}, a);
    if (typeof copy.audioBase64 === 'string' && copy.audioBase64.length > 150000) {
      delete copy.audioBase64;
      copy.audioOmittedForSize = true;
    }
    out.push(copy);
  }
  return out;
}

// Sticky-note bubble. Click → expand for editing; blur → collapse.
// Has pointer-events:auto so the student can interact with it (unlike
// stickers which are pure decoration).
function NoteBubble({ a, onChange, onDelete, draggable, onMove, isTeacher, onSafetyFlag }) {
  const [expanded, setExpanded] = React.useState(!(a && a.content));
  const [draft, setDraft] = React.useState((a && a.content) || '');
  const [clampedLeft, setClampedLeft] = React.useState(null);
  const flaggedKeyRef = React.useRef('');
  const noteContent = a ? a.content : '';
  React.useEffect(function () { setDraft(noteContent || ''); }, [noteContent]);
  const taRef = React.useRef(null);
  const boxRef = React.useRef(null);
  const collapsedRef = React.useRef(null);
  const prevExpandedRef = React.useRef(expanded);
  const isStudentNote = isTeacher !== true && (!a || a.author !== 'teacher');
  const safetyHit = React.useMemo(function () {
    return isStudentNote ? _annoCheckCrisisSafety(draft) : null;
  }, [draft, isStudentNote]);
  React.useEffect(function () {
    if (!safetyHit) return;
    const key = String((a && a.id) || '') + ':' + safetyHit.category + ':' + String(draft || '').trim().slice(0, 60);
    if (flaggedKeyRef.current === key) return;
    flaggedKeyRef.current = key;
    try {
      if (typeof onSafetyFlag === 'function') {
        onSafetyFlag({ surface: 'annotation-sticky-note', category: safetyHit.category, severity: safetyHit.severity, snippet: String(draft || '').trim().slice(0, 160) });
      }
    } catch (_) {}
  }, [safetyHit, a && a.id, draft, onSafetyFlag]);
  // Drag-tracking ref hoisted to the top of the component so it's not
  // called conditionally (Rules of Hooks). Set by the drag handler when
  // movement >2px; checked by the click handler in the collapsed branch
  // to suppress the click→expand after a drag.
  const wasDraggedRef = React.useRef(false);
  React.useEffect(function () {
    if (expanded) {
      if (boxRef.current && a) {
        setClampedLeft(_clampedOverlayLeft(a.x - 14, 260, boxRef.current));
      }
      if (taRef.current) {
        try { taRef.current.focus(); } catch (_) {}
      }
    } else if (prevExpandedRef.current && collapsedRef.current) {
      try { collapsedRef.current.focus(); } catch (_) {}
    }
    prevExpandedRef.current = expanded;
  }, [expanded, a && a.x]);
  if (!a) return null;
  const palette = _ownAnno(NOTE_COLORS, a.color) || NOTE_COLORS.yellow;
  const isEditable = typeof onChange === 'function';
  const title = buildStickerTitle(a) || 'Note';
  const commit = function () {
    if (isStudentNote) {
      const hit = _annoCheckCrisisSafety(draft);
      if (hit && typeof onSafetyFlag === 'function') {
        const key = String((a && a.id) || '') + ':' + hit.category + ':' + String(draft || '').trim().slice(0, 60);
        if (flaggedKeyRef.current !== key) {
          flaggedKeyRef.current = key;
          try { onSafetyFlag({ surface: 'annotation-sticky-note', category: hit.category, severity: hit.severity, snippet: String(draft || '').trim().slice(0, 160) }); } catch (_) {}
        }
      }
    }
    setExpanded(false);
    if (draft !== a.content && typeof onChange === 'function') {
      onChange(a.id, { content: draft });
    }
  };
  // Compact collapsed view: 28×28 colored square with 📝 icon and a tooltip
  // showing the note's text + author/date. Click to expand, drag to move.
  if (!expanded) {
    const isDraggable = !!(draggable && onMove);
    const handleDown = isDraggable ? makeDragHandler(a, findAnnoHost, onMove, wasDraggedRef) : undefined;
    const handleClick = function () {
      if (wasDraggedRef.current) { wasDraggedRef.current = false; return; }
      setExpanded(true);
    };
    return (
      <div
        ref={collapsedRef}
        data-allo-anno="true"
        className={'absolute z-50 select-none transition-transform motion-reduce:transition-none motion-reduce:transform-none ' + (isDraggable ? 'cursor-grab active:cursor-grabbing hover:scale-110' : 'cursor-pointer hover:scale-110')}
        style={{ top: a.y - 14, left: a.x - 14, width: 28, height: 28, touchAction: isDraggable ? 'none' : undefined }}
        title={(a.content ? a.content + ' — ' : '') + title}
        aria-label={(tr("annotation.ui.sticky_note_from", "Sticky note from") + " ") + title + (a.content ? ': ' + a.content : '') + (isDraggable ? tr("annotation.ui.use_arrow_keys_to_move_hold", ". Use arrow keys to move; hold Shift for a larger step.") : '')}
        onPointerDown={handleDown}
        onClick={handleClick}
        onKeyDown={makeKeyboardMoveHandler(a, findAnnoHost, isDraggable ? onMove : null, function () { setExpanded(true); })}
        tabIndex={0}
        role="button"
      >
        <div
          className="w-full h-full rounded-md flex items-center justify-center text-sm shadow-md"
          style={{ background: palette.fill, border: '2px solid ' + palette.border, color: palette.text }}
        >📝</div>
      </div>
    );
  }
  // Expanded editable view. Stop click propagation so clicking inside the
  // note doesn't drop a NEW sticker/note via the host's content-click
  // handler.
  return (
    <div
      ref={boxRef}
      data-allo-note-expanded="true"
      data-note-color={a.color || 'yellow'}
      data-allo-anno="true"
      className="absolute z-50 select-text shadow-lg rounded-lg"
      style={{
        top: a.y - 14, left: clampedLeft !== null ? clampedLeft : Math.max(4, a.x - 14),
        minWidth: 180, maxWidth: 'min(260px, calc(100vw - 1.5rem))',
        background: palette.fill,
        border: '2px solid ' + palette.border,
        color: palette.text,
      }}
      onClick={function (e) { e.stopPropagation(); }}
      onKeyDown={function (e) {
        if (e && (e.isComposing || (e.nativeEvent && e.nativeEvent.isComposing) || e.keyCode === 229)) return;
        if (e.key === 'Escape' && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey) {
          e.preventDefault();
          e.stopPropagation();
          commit();
        }
      }}
    >
      <div
        data-allo-note-header="true"
        className="flex items-center justify-between gap-2 px-2 py-1 text-xs font-bold uppercase tracking-wide rounded-t-lg"
        style={{ background: palette.headerBg || palette.border, color: palette.text, borderBottom: '1px solid ' + palette.border }}
      >
        <span><span aria-hidden="true">📝 </span>{a.author === 'teacher' ? tr("annotation.ui.teacher_note", "Teacher note") : (a.authorName || tr("annotation.ui.student_note", "Student note"))}</span>
        <div data-anno-note-actions="true" onKeyDown={function (e) {
          if (e.defaultPrevented || e.isComposing || (e.nativeEvent && e.nativeEvent.isComposing) || e.keyCode === 229 || e.altKey || e.ctrlKey || e.metaKey) return;
          if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) return;
          const btns = Array.from(e.currentTarget.querySelectorAll('button:not([disabled])')).filter(b => !b.hidden && b.getAttribute('aria-hidden') !== 'true');
          const cur = btns.indexOf(e.target);
          if (cur < 0 || btns.length < 2) return;
          let rtl = false;
          try { rtl = getComputedStyle(e.currentTarget).direction === 'rtl'; } catch (_) { rtl = false; }
          let next = cur;
          if (e.key === 'Home') next = 0;
          else if (e.key === 'End') next = btns.length - 1;
          else if ((e.key === 'ArrowRight' && !rtl) || (e.key === 'ArrowLeft' && rtl)) next = (cur + 1) % btns.length;
          else next = (cur - 1 + btns.length) % btns.length;
          e.preventDefault();
          btns[next] && btns[next].focus();
        }} className="flex items-center gap-1">
          <button
            type="button"
            onClick={commit}
            className="inline-flex min-h-6 min-w-6 items-center justify-center px-1.5 py-0.5 rounded bg-white/85 hover:bg-white text-xs font-bold"
            style={{ color: palette.text }}
            aria-label={t("a11y.save_note") || 'Save note'}
            title={isEditable ? tr("annotation.ui.save_close", "Save & close") : tr("annotation.ui.close", "Close")}
          >✓</button>
          {typeof onDelete === 'function' && (
            <button
              type="button"
              // preventDefault on mousedown stops the textarea from losing focus,
              // which would otherwise fire onBlur → commit → setExpanded(false),
              // unmounting this button before its onClick can fire. Without this,
              // clicking ✕ silently saves the draft and collapses instead of
              // deleting the annotation.
              onMouseDown={function (e) { e.preventDefault(); }}
              onClick={function () { onDelete(a.id); }}
              className="inline-flex min-h-6 min-w-6 items-center justify-center px-1.5 py-0.5 rounded bg-white/85 hover:bg-red-100 text-xs font-bold"
              style={{ color: palette.text }}
              aria-label={t("a11y.delete_note") || 'Delete note'}
              title={tr("annotation.ui.delete", "Delete")}
            >✕</button>
          )}
        </div>
      </div>
      <textarea
        ref={taRef}
        value={draft}
        readOnly={!isEditable}
        onChange={function (e) { if (isEditable) setDraft(e.target.value); }}
        onBlur={function (e) {
          const box = e.currentTarget && e.currentTarget.closest && e.currentTarget.closest('[data-allo-note-expanded]');
          if (box && e.relatedTarget && box.contains(e.relatedTarget)) return;
          commit();
        }}
        onKeyDown={function (e) {
          if (e && (e.isComposing || (e.nativeEvent && e.nativeEvent.isComposing) || e.keyCode === 229)) return;
          if ((e.key === 'Escape' && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey) || ((e.ctrlKey || e.metaKey) && e.key === 'Enter')) { e.preventDefault(); e.stopPropagation(); commit(); }
        }}
        placeholder={t("placeholders.type_note")}
        rows={3}
        className="w-full p-2 text-xs resize-y bg-transparent outline-none focus:ring-2 focus:ring-inset focus:ring-indigo-600"
        style={{ color: palette.text, minHeight: 60 }}
        aria-label={t("a11y.note_content") || 'Note content'}
      />
      {safetyHit && (
        <div
          role="alert"
          data-allo-note-safety-notice="true"
          className="mx-2 mb-1.5 rounded border border-amber-500 bg-amber-50 px-2 py-1 text-xs leading-snug text-amber-950"
        >
          <strong>{tr("annotation.safety_title", "Support is available.")}</strong>{' '}
          {tr("annotation.safety_body", "If you feel unsafe or overwhelmed, talk with a trusted adult, teacher, or school counselor. In the US & Canada call or text 988 anytime.")}
        </div>
      )}
      {isEditable && (
        <div
          data-allo-note-footer="true"
          className="flex items-center justify-between gap-2 px-2 pb-1.5 text-xs"
          style={{ color: palette.text }}
        >
          <span>{tr("annotation.ui.esc_to_save", "Esc to save")}</span>
          {draft.length > 0 && <span className="tabular-nums">{draft.length} {tr("annotation.ui.chars", "chars")}</span>}
        </div>
      )}
    </div>
  );
}

// Voice-note bubble. Click → expand for playback. Audio is stored as base64
// inside the annotation so it persists with the project JSON + export HTML
// (no cloud round-trip). Render is purely local; the <audio> element is
// pointed at a validated data: URL built from audioBase64 + mimeType on the fly.
function VoiceNoteBubble({ a, onDelete, draggable, onMove }) {
  const [expanded, setExpanded] = React.useState(false);
  const [clampedLeft, setClampedLeft] = React.useState(null);
  const boxRef = React.useRef(null);
  const collapsedRef = React.useRef(null);
  const closeBtnRef = React.useRef(null);
  const prevExpandedRef = React.useRef(false);
  // Drag-tracking ref hoisted (Rules of Hooks). Same pattern as NoteBubble.
  const wasDraggedRef = React.useRef(false);
  React.useEffect(function () {
    if (expanded) {
      if (boxRef.current && a) {
        setClampedLeft(_clampedOverlayLeft(a.x - 14, 300, boxRef.current));
      }
      if (closeBtnRef.current) {
        try { closeBtnRef.current.focus(); } catch (_) {}
      }
    } else if (prevExpandedRef.current && collapsedRef.current) {
      try { collapsedRef.current.focus(); } catch (_) {}
    }
    prevExpandedRef.current = expanded;
  }, [expanded, a && a.x]);
  if (!a) return null;
  const title = buildStickerTitle(a) || 'Voice note';
  const dur = typeof a.durationSec === 'number' ? Math.round(a.durationSec) : null;
  // Validate audioBase64 & mimeType before constructing a data: URL.
  const hasAudio = isSafeVoiceAudio(a);
  // Author color: teacher = indigo accent; student = amber accent (WCAG AA >= 4.5:1 with white text).
  const isT = a.author === 'teacher';
  const accent = isT ? '#4f46e5' : '#b45309';
  if (!expanded) {
    const isDraggable = !!(draggable && onMove);
    const handleDown = isDraggable ? makeDragHandler(a, findAnnoHost, onMove, wasDraggedRef) : undefined;
    const handleClick = function () {
      if (wasDraggedRef.current) { wasDraggedRef.current = false; return; }
      setExpanded(true);
    };
    return (
      <div
        ref={collapsedRef}
        data-allo-anno="true"
        className={'absolute z-50 select-none transition-transform motion-reduce:transition-none motion-reduce:transform-none ' + (isDraggable ? 'cursor-grab active:cursor-grabbing hover:scale-110' : 'cursor-pointer hover:scale-110')}
        style={{ top: a.y - 14, left: a.x - 14, width: 28, height: 28, touchAction: isDraggable ? 'none' : undefined }}
        title={title + (dur != null ? ' • ' + dur + 's' : '')}
        aria-label={(tr("annotation.ui.voice_note_from", "Voice note from") + " ") + title + (dur != null ? ', ' + dur + (" " + tr("annotation.ui.seconds", "seconds")) : '') + (isDraggable ? tr("annotation.ui.use_arrow_keys_to_move_hold", ". Use arrow keys to move; hold Shift for a larger step.") : '')}
        onPointerDown={handleDown}
        onClick={handleClick}
        onKeyDown={makeKeyboardMoveHandler(a, findAnnoHost, isDraggable ? onMove : null, function () { setExpanded(true); })}
        tabIndex={0}
        role="button"
      >
        <div
          className="w-full h-full rounded-md flex items-center justify-center text-sm shadow-md"
          style={{ background: 'white', border: '2px solid ' + accent, color: accent }}
        >🎤</div>
      </div>
    );
  }
  // Expanded: header + audio player + delete. Stop propagation so clicks
  // inside the bubble don't bubble to host (which might drop a new note).
  return (
    <div
      ref={boxRef}
      data-allo-note-expanded="true"
      data-allo-voice-expanded="true"
      data-allo-anno="true"
      className="absolute z-50 select-text shadow-lg rounded-lg"
      style={{
        top: a.y - 14, left: clampedLeft !== null ? clampedLeft : Math.max(4, a.x - 14),
        minWidth: 240, maxWidth: 'min(320px, calc(100vw - 1.5rem))',
        background: 'white',
        border: '2px solid ' + accent,
        color: '#1e293b',
      }}
      onClick={function (e) { e.stopPropagation(); }}
      onKeyDown={function (e) {
        if (e && (e.isComposing || (e.nativeEvent && e.nativeEvent.isComposing) || e.keyCode === 229)) return;
        if (e.key === 'Escape' && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey) {
          e.preventDefault();
          e.stopPropagation();
          setExpanded(false);
        }
      }}
    >
      <div
        data-allo-voice-header="true"
        className="flex items-center justify-between gap-2 px-2 py-1 text-xs font-bold uppercase tracking-wide rounded-t-lg"
        style={{ background: accent, color: 'white' }}
      >
        <span><span aria-hidden="true">🎤 </span>{isT ? tr("annotation.ui.teacher_voice_note", "Teacher voice note") : (a.authorName || tr("annotation.ui.voice_note", "Voice note"))}{dur != null ? ' • ' + dur + 's' : ''}</span>
        <div data-anno-voice-actions="true" onKeyDown={function (e) {
          if (e.defaultPrevented || e.isComposing || (e.nativeEvent && e.nativeEvent.isComposing) || e.keyCode === 229 || e.altKey || e.ctrlKey || e.metaKey) return;
          if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) return;
          const btns = Array.from(e.currentTarget.querySelectorAll('button:not([disabled])')).filter(b => !b.hidden && b.getAttribute('aria-hidden') !== 'true');
          const cur = btns.indexOf(e.target);
          if (cur < 0 || btns.length < 2) return;
          let rtl = false;
          try { rtl = getComputedStyle(e.currentTarget).direction === 'rtl'; } catch (_) { rtl = false; }
          let next = cur;
          if (e.key === 'Home') next = 0;
          else if (e.key === 'End') next = btns.length - 1;
          else if ((e.key === 'ArrowRight' && !rtl) || (e.key === 'ArrowLeft' && rtl)) next = (cur + 1) % btns.length;
          else next = (cur - 1 + btns.length) % btns.length;
          e.preventDefault();
          btns[next] && btns[next].focus();
        }} className="flex items-center gap-1">
          <button
            ref={closeBtnRef}
            type="button"
            onClick={function () { setExpanded(false); }}
            className="inline-flex min-h-6 min-w-6 items-center justify-center px-1.5 py-0.5 rounded bg-white/90 hover:bg-white text-xs font-bold"
            style={{ color: accent }}
            aria-label={t("a11y.close_voice_note") || 'Close voice note'}
            title={tr("annotation.ui.close", "Close")}
          >✓</button>
          {typeof onDelete === 'function' && (
            <button
              type="button"
              onClick={function () { onDelete(a.id); }}
              className="inline-flex min-h-6 min-w-6 items-center justify-center px-1.5 py-0.5 rounded bg-white/90 hover:bg-red-100 text-xs font-bold"
              style={{ color: accent }}
              aria-label={t("a11y.delete_voice_note") || 'Delete voice note'}
              title={tr("annotation.ui.delete", "Delete")}
            >✕</button>
          )}
        </div>
      </div>
      <div className="p-2">
        {hasAudio ? (
          <audio
            controls
            preload="metadata"
            aria-label={(tr("annotation.ui.voice_note_playback", "Voice note playback") + ": ") + title}
            src={'data:' + (a.mimeType || 'audio/webm') + ';base64,' + a.audioBase64}
            className="w-full"
            style={{ height: 32 }}
          />
        ) : (
          <div className="text-xs text-slate-600 italic px-1 py-2">{tr("annotation.ui.no_audio_attached_recording_may_have", "No audio attached (recording may have failed).")}</div>
        )}
      </div>
    </div>
  );
}

// Recording overlay: in-place UI shown while a voice note is being
// recorded. Pinned at the placeholder's x/y. Lets the user see elapsed
// time + the auto-stop cap, then stop or cancel. The host owns the actual
// MediaRecorder lifecycle; this is just the chrome.
function RecordingOverlay({ x, y, elapsedSec, onStop, onCancel }) {
  const pct = Math.min(100, ((elapsedSec || 0) / VOICE_MAX_SECONDS) * 100);
  const boxRef = React.useRef(null);
  const stopBtnRef = React.useRef(null);
  const [clampedLeft, setClampedLeft] = React.useState(null);
  React.useEffect(function () {
    if (boxRef.current) {
      setClampedLeft(_clampedOverlayLeft((x || 0) - 14, 280, boxRef.current));
    }
    if (stopBtnRef.current) {
      try { stopBtnRef.current.focus(); } catch (_) {}
    }
    announceAnnotationMove(tr("annotation.ui.voice_recording_started_sr", "Voice note recording started."));
  }, []);
  return (
    <div
      ref={boxRef}
      data-allo-anno="true"
      data-allo-recording="true"
      data-help-key="annotation_recording_overlay"
      className="absolute z-[55] shadow-xl rounded-lg"
      role="region"
      aria-label={tr("annotation.ui.voice_note_recording_in_progress", "Voice note recording in progress")}
      style={{
        top: (y || 0) - 14, left: clampedLeft !== null ? clampedLeft : Math.max(4, (x || 0) - 14),
        minWidth: 220, maxWidth: 'min(280px, calc(100vw - 1.5rem))',
        background: 'white',
        border: '2px solid #dc2626',
      }}
      onClick={function (e) { e.stopPropagation(); }}
      onKeyDown={function (e) {
        if (e && (e.isComposing || (e.nativeEvent && e.nativeEvent.isComposing) || e.keyCode === 229)) return;
        if (e.key === 'Escape' && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey && typeof onCancel === 'function') {
          e.preventDefault();
          e.stopPropagation();
          onCancel();
        }
      }}
    >
      <div data-allo-recording-header="true" className="flex items-center gap-2 px-3 py-2 text-xs font-bold rounded-t-lg" style={{ background: '#b91c1c', color: 'white' }}>
        <span className="inline-block w-2 h-2 rounded-full bg-white animate-pulse motion-reduce:animate-none" aria-hidden="true"></span>
        <span>{tr("annotation.ui.recording", "RECORDING")}</span>
        <span className="ms-auto font-mono">{Math.floor(elapsedSec || 0)}s / {VOICE_MAX_SECONDS}s</span>
      </div>
      <div className="px-3 py-2">
        <div className="w-full h-1.5 rounded-full bg-slate-200 overflow-hidden" role="progressbar" aria-label={tr("annotation.ui.voice_note_recording_time", "Voice note recording time")} aria-valuemin={0} aria-valuemax={VOICE_MAX_SECONDS} aria-valuenow={Math.min(VOICE_MAX_SECONDS, Math.floor(elapsedSec || 0))}>
          <div className="h-full bg-red-600 transition-all motion-reduce:transition-none" style={{ width: pct + '%' }}></div>
        </div>
        <div data-allo-recording-actions="true" onKeyDown={function (e) {
          if (e.defaultPrevented || e.isComposing || (e.nativeEvent && e.nativeEvent.isComposing) || e.keyCode === 229 || e.altKey || e.ctrlKey || e.metaKey) return;
          if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) return;
          const btns = Array.from(e.currentTarget.querySelectorAll('button:not([disabled])'));
          const cur = btns.indexOf(e.target);
          if (cur < 0 || btns.length < 2) return;
          let rtl = false;
          try { rtl = getComputedStyle(e.currentTarget).direction === 'rtl'; } catch (_) { rtl = false; }
          let next = cur;
          if (e.key === 'Home') next = 0;
          else if (e.key === 'End') next = btns.length - 1;
          else if ((e.key === 'ArrowRight' && !rtl) || (e.key === 'ArrowLeft' && rtl)) next = (cur + 1) % btns.length;
          else next = (cur - 1 + btns.length) % btns.length;
          e.preventDefault();
          btns[next] && btns[next].focus();
        }} className="flex items-center justify-end gap-2 mt-2">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-11 px-3 py-1.5 rounded text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600"
            aria-label={t("a11y.cancel_recording") || 'Cancel recording'}
          >{tr("annotation.ui.cancel", "Cancel")}</button>
          <button
            ref={stopBtnRef}
            type="button"
            data-allo-recording-stop="true"
            data-help-key="annotation_recording_stop"
            onClick={onStop}
            className="min-h-11 px-3.5 py-1.5 rounded text-xs font-bold text-white bg-red-700 hover:bg-red-800 flex items-center gap-1.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600"
            aria-label={t("a11y.stop_save_recording") || 'Stop and save recording'}
          ><span className="inline-block w-2 h-2 bg-white" aria-hidden="true"></span> {tr("annotation.ui.stop", "Stop")}</button>
        </div>
      </div>
    </div>
  );
}

// HighlightOverlay: renders one annotation as a stack of semi-transparent
// colored rectangles (one per line of the original selection). Each rect
// is positioned absolutely relative to the host content area with a distinct
// bottom-edge style (solid/dashed/dotted/double) for non-color differentiation.
// Hovering ANY line-rect reveals the delete button on the first rect.
function HighlightOverlay({ a, onDelete }) {
  const [hovered, setHovered] = React.useState(false);
  if (!a || !Array.isArray(a.rects) || a.rects.length === 0) return null;
  const palette = _ownAnno(HIGHLIGHT_COLORS, a.color) || HIGHLIGHT_COLORS.yellow;
  const title = buildStickerTitle(a) || 'Highlight';
  const tagPrefix = typeof a.tag === 'string' && a.tag.trim() ? '[' + a.tag.trim() + '] ' : '';
  const titleText = tagPrefix + (a.text ? '"' + a.text.slice(0, 80) + (a.text.length > 80 ? '…' : '') + '"  ' : '') + title;
  return (
    <React.Fragment>
      {a.rects.map(function (r, idx) {
        return (
          <div role="img"
            key={a.id + ':' + idx}
            data-allo-highlight-rect="true"
            data-allo-anno="true"
            className="absolute pointer-events-none z-40"
            style={{
              top: r.y,
              left: r.x,
              width: r.w,
              height: r.h,
              background: palette.fill,
              borderRadius: 2,
              boxSizing: 'border-box',
              borderBottom: palette.underline || ('1px solid ' + palette.border),
            }}
            title={titleText}
            aria-label={(tr("annotation.ui.highlight", "Highlight:") + " ") + titleText}
          />
        );
      })}
      {/* Per-line transparent hover targets so hovering ANY line of a multi-line
          highlight reveals the delete button without blocking whitespace. */}
      {a.rects.slice(1).map(function (r, idx) {
        return (
          <div
            key={a.id + ':hit:' + idx}
            data-allo-anno="true"
            className="absolute pointer-events-auto z-30"
            style={{ top: r.y, left: r.x, width: r.w, height: r.h, background: 'transparent' }}
            onMouseEnter={function () { setHovered(true); }}
            onMouseLeave={function () { setHovered(false); }}
          />
        );
      })}
      <div
        data-allo-anno="true"
        data-help-key="annotation_highlight_overlay"
        className="group absolute pointer-events-auto z-30"
        style={{
          top: a.rects[0].y,
          left: a.rects[0].x,
          width: a.rects[0].w,
          height: a.rects[0].h,
          background: 'transparent',
        }}
        onMouseEnter={function () { setHovered(true); }}
        onMouseLeave={function () { setHovered(false); }}
      >
        {typeof onDelete === 'function' && (
          <button
            type="button"
            data-allo-anno-del="true"
            data-help-key="annotation_highlight_delete"
            onClick={function (e) { e.stopPropagation(); onDelete(a.id); }}
            className={'alloflow-anno-touch-reveal absolute pointer-events-auto group-hover:opacity-100 group-focus-within:opacity-100 hover:opacity-100 focus:opacity-100 focus-visible:opacity-100 transition-opacity motion-reduce:transition-none ' + (hovered ? 'opacity-100' : 'opacity-0')}
            style={{
              top: -12, right: -12,
              width: 24, height: 24,
              borderRadius: '50%',
              background: 'white',
              border: '1px solid ' + palette.border,
              fontSize: 12,
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#475569',
              lineHeight: 1,
              zIndex: 50,
            }}
            aria-label={t("a11y.delete_highlight") || 'Delete highlight'}
            title={tr("annotation.ui.delete_highlight", "Delete highlight")}
          >✕</button>
        )}
      </div>
    </React.Fragment>
  );
}

// DrawingOverlay: renders one committed drawing annotation as SVG.
// Branches on `shape`: 'free' (default) is a path through points; 'line'
// and 'arrow' are start→end straight strokes (arrow adds a triangle head);
// 'rect' and 'circle' use the (x,y,w,h) bounding box. All shapes share the
// stored bounding box (x,y,w,h) so the hover-revealed delete X lands in
// a predictable spot regardless of shape.
function DrawingOverlay({ a, onDelete }) {
  if (!a) return null;
  const shape = a.shape || 'free';
  const stroke = safeDrawColor(a.color);
  const w = typeof a.width === 'number' ? a.width : 4;
  // Bounding box (fall back to computing from points if not stored)
  let bbx = a.x, bby = a.y, bbw = a.w, bbh = a.h;
  if (bbx == null || bby == null || bbw == null || bbh == null) {
    if (Array.isArray(a.points) && a.points.length > 0) {
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      for (let i = 0; i < a.points.length; i++) {
        const p = a.points[i];
        if (p.x < minX) minX = p.x;
        if (p.y < minY) minY = p.y;
        if (p.x > maxX) maxX = p.x;
        if (p.y > maxY) maxY = p.y;
      }
      bbx = minX - w; bby = minY - w; bbw = (maxX - minX) + w * 2; bbh = (maxY - minY) + w * 2;
    } else {
      return null;
    }
  }
  // Pad SVG so the stroke isn't clipped
  const pad = w + 6;
  const svgX = bbx - pad, svgY = bby - pad;
  const svgW = bbw + pad * 2, svgH = bbh + pad * 2;
  // Translate world coords → SVG-local
  const localX = (worldX) => (worldX - svgX).toFixed(1);
  const localY = (worldY) => (worldY - svgY).toFixed(1);
  // Build shape geometry
  let shapeNode = null;
  if (shape === 'free') {
    if (!Array.isArray(a.points) || a.points.length < 2) return null;
    let d = '';
    for (let i = 0; i < a.points.length; i++) {
      d += (i === 0 ? 'M' : ' L') + localX(a.points[i].x) + ' ' + localY(a.points[i].y);
    }
    shapeNode = <path d={d} fill="none" stroke={stroke} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />;
  } else if (shape === 'line' || shape === 'arrow') {
    // start/end stored on the annotation
    const sx = (a.start && a.start.x != null) ? a.start.x : bbx;
    const sy = (a.start && a.start.y != null) ? a.start.y : bby;
    const ex = (a.end && a.end.x != null) ? a.end.x : (bbx + bbw);
    const ey = (a.end && a.end.y != null) ? a.end.y : (bby + bbh);
    const lineEl = <line x1={localX(sx)} y1={localY(sy)} x2={localX(ex)} y2={localY(ey)} stroke={stroke} strokeWidth={w} strokeLinecap="round" />;
    if (shape === 'arrow') {
      // Triangle arrowhead at (ex, ey) pointing along (sx,sy)→(ex,ey)
      const dx = ex - sx, dy = ey - sy;
      const len = Math.sqrt(dx * dx + dy * dy) || 1;
      const ux = dx / len, uy = dy / len;
      // Perpendicular
      const px = -uy, py = ux;
      // Arrowhead size scales with stroke width but capped
      const ah = Math.max(8, Math.min(24, w * 3));
      // Three triangle vertices
      const tipX = ex, tipY = ey;
      const baseX = ex - ux * ah, baseY = ey - uy * ah;
      const v1x = baseX + px * (ah * 0.5), v1y = baseY + py * (ah * 0.5);
      const v2x = baseX - px * (ah * 0.5), v2y = baseY - py * (ah * 0.5);
      shapeNode = (
        <React.Fragment>
          {lineEl}
          <polygon
            points={[
              localX(tipX) + ',' + localY(tipY),
              localX(v1x) + ',' + localY(v1y),
              localX(v2x) + ',' + localY(v2y),
            ].join(' ')}
            fill={stroke}
            stroke={stroke}
            strokeWidth={1}
            strokeLinejoin="round"
          />
        </React.Fragment>
      );
    } else {
      shapeNode = lineEl;
    }
  } else if (shape === 'rect') {
    shapeNode = <rect x={localX(bbx + w)} y={localY(bby + w)} width={Math.max(1, bbw - w * 2)} height={Math.max(1, bbh - w * 2)} fill="none" stroke={stroke} strokeWidth={w} strokeLinejoin="round" />;
  } else if (shape === 'circle') {
    const cx = bbx + bbw / 2, cy = bby + bbh / 2;
    const rx = Math.max(1, (bbw - w * 2) / 2);
    const ry = Math.max(1, (bbh - w * 2) / 2);
    shapeNode = <ellipse cx={localX(cx)} cy={localY(cy)} rx={rx} ry={ry} fill="none" stroke={stroke} strokeWidth={w} />;
  }
  const shapeLabel = _ownAnno(DRAW_SHAPE_LABELS, shape) || 'Drawing';
  const title = buildStickerTitle(a) || shapeLabel;
  return (
    <div role="group"
      data-allo-anno="true"
      data-help-key="annotation_drawing_overlay"
      className="absolute pointer-events-none z-40"
      style={{ top: svgY, left: svgX, width: svgW, height: svgH }}
      aria-label={shapeLabel + ': ' + title}
      title={title}
    >
      <svg width={svgW} height={svgH} style={{ display: 'block', overflow: 'visible' }} aria-hidden="true">
        {shapeNode}
      </svg>
      {typeof onDelete === 'function' && (
        <button
          type="button"
          data-allo-anno-del="true"
          data-help-key="annotation_drawing_delete"
          onClick={function (e) { e.stopPropagation(); onDelete(a.id); }}
          className="alloflow-anno-touch-reveal absolute pointer-events-auto opacity-0 hover:opacity-100 focus:opacity-100 focus-visible:opacity-100 transition-opacity motion-reduce:transition-none"
          style={{
            top: 0, right: 0,
            width: 24, height: 24,
            borderRadius: '50%',
            background: 'white',
            border: '1px solid ' + stroke,
            fontSize: 12, fontWeight: 700,
            cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#475569', lineHeight: 1,
          }}
          aria-label={t("a11y.delete_drawing") || 'Delete drawing'}
          title={tr("annotation.ui.delete_drawing", "Delete drawing")}
        >✕</button>
      )}
    </div>
  );
}

// Eraser radius — how close the cursor must get to an annotation's
// geometry for it to be considered "hit." Larger = easier to delete, but
// less precise. 18px is a good middle ground for finger-on-tablet.
const ERASER_RADIUS = 18;

function _distToSegmentSq(px, py, x1, y1, x2, y2) {
  const vx = x2 - x1, vy = y2 - y1;
  const lenSq = vx * vx + vy * vy;
  if (lenSq <= 0.0001) {
    const dx = px - x1, dy = py - y1;
    return dx * dx + dy * dy;
  }
  const tParam = Math.max(0, Math.min(1, ((px - x1) * vx + (py - y1) * vy) / lenSq));
  const projX = x1 + tParam * vx;
  const projY = y1 + tParam * vy;
  const dx = px - projX, dy = py - projY;
  return dx * dx + dy * dy;
}

// Pure helper: does point (px, py) sit within `radius` of annotation `a`?
// Freehand polylines and line/arrow primitives use true point-to-segment
// distance so fast strokes and long diagonals erase cleanly along their body.
function _annotationHit(a, px, py, radius) {
  if (!a) return false;
  const r = radius || ERASER_RADIUS;
  const rSq = r * r;
  if (a.kind === 'draw') {
    const shape = a.shape || 'free';
    if (shape === 'free' && Array.isArray(a.points) && a.points.length > 0) {
      if (a.points.length === 1) {
        const dx = px - a.points[0].x, dy = py - a.points[0].y;
        return dx * dx + dy * dy <= rSq;
      }
      for (let i = 0; i < a.points.length - 1; i++) {
        const p1 = a.points[i], p2 = a.points[i + 1];
        if (_distToSegmentSq(px, py, p1.x, p1.y, p2.x, p2.y) <= rSq) return true;
      }
      return false;
    }
    if ((shape === 'line' || shape === 'arrow') && a.start && a.end) {
      return _distToSegmentSq(px, py, a.start.x, a.start.y, a.end.x, a.end.y) <= rSq;
    }
  }
  // Highlights have a rects array — check each line-rect
  if (a.kind === 'highlight' && Array.isArray(a.rects)) {
    for (let i = 0; i < a.rects.length; i++) {
      const rect = a.rects[i];
      if (px >= rect.x - r && px <= rect.x + rect.w + r &&
          py >= rect.y - r && py <= rect.y + rect.h + r) return true;
    }
    return false;
  }
  // Stickers + notes + voice bubbles: 28x28 default size
  if (a.kind === 'sticker' || a.kind === 'note' || a.kind === 'voice') {
    const cx = a.x || 0, cy = a.y || 0;
    const dx = px - cx, dy = py - cy;
    return Math.sqrt(dx * dx + dy * dy) <= 18 + r;
  }
  // Drawings with bbox (rect/circle or fallback)
  if (a.kind === 'draw' && a.x != null && a.y != null && a.w != null && a.h != null) {
    return px >= a.x - r && px <= a.x + a.w + r &&
           py >= a.y - r && py <= a.y + a.h + r;
  }
  return false;
}

// DrawingCapture: invisible overlay layer that captures pointer events
// when annotation mode === 'draw'. Behavior depends on the active shape:
//
//   'free'       — original freehand pen, builds a points array
//   'line'       — straight line from start to current
//   'arrow'      — line with triangle head at the end
//   'rect'       — rectangle defined by start + current as opposite corners
//   'circle'     — ellipse inscribed in that same bounding box
//   'erase'      — no drawing; hit-tests annotations within ERASER_RADIUS
//                  of the cursor and calls onErase(id) for each. Drags
//                  continuously hit-test, so you can swipe to delete.
//
// On pointerup, drawing shapes call onCommit with the stroke; eraser
// commits nothing (deletions happen live during the drag).
function DrawingCapture({ active, color, width, shape, onCommit, onErase, annotations, isTeacher }) {
  const [stroke, setStroke] = React.useState(null); // active drawing shape | null
  const strokeRef = React.useRef(null);
  const [eraseCursor, setEraseCursor] = React.useState(null); // {x,y} | null
  const [surfaceDims, setSurfaceDims] = React.useState(null);
  const hostRef = React.useRef(null);
  const drawingRef = React.useRef(false);
  React.useEffect(function () {
    if (!active) {
      drawingRef.current = false;
      strokeRef.current = null;
      setStroke(null);
      setEraseCursor(null);
      setSurfaceDims(null);
      return undefined;
    }
    const syncDims = function () {
      const parent = hostRef.current && (findAnnoHost(hostRef.current) || hostRef.current.parentElement);
      if (!parent) return;
      const w = parent.scrollWidth || parent.clientWidth || 0;
      const h = parent.scrollHeight || parent.clientHeight || 0;
      if (w > 0 && h > 0) setSurfaceDims({ width: w, height: h });
    };
    syncDims();
    if (typeof window !== 'undefined') window.addEventListener('resize', syncDims);
    return function () { if (typeof window !== 'undefined') window.removeEventListener('resize', syncDims); };
  }, [active]);
  const sh = shape || 'free';
  const isErase = sh === 'erase';
  if (!active) return null;
  const c = safeDrawColor(color);

  function getXY(e, host) {
    const rect = host.getBoundingClientRect();
    return { x: e.clientX - rect.left + (host.scrollLeft || 0), y: e.clientY - rect.top + (host.scrollTop || 0) };
  }
  function performErase(x, y) {
    if (!Array.isArray(annotations) || typeof onErase !== 'function') return;
    for (let i = 0; i < annotations.length; i++) {
      const a = annotations[i];
      if (!a) continue;
      if (isTeacher !== true && a.author !== 'student') continue;
      if (_annotationHit(a, x, y, ERASER_RADIUS)) {
        onErase(a.id);
      }
    }
  }
  function pointerDown(e) {
    if (e.button !== 0 && e.pointerType === 'mouse') return; // left only
    e.preventDefault();
    e.stopPropagation();
    drawingRef.current = true;
    const host = e.currentTarget;
    const { x, y } = getXY(e, host);
    try { host.setPointerCapture(e.pointerId); } catch (_) {}
    if (isErase) {
      setEraseCursor({ x, y });
      performErase(x, y);
      return;
    }
    const initial = sh === 'free'
      ? { shape: 'free', points: [{ x, y }], color, width }
      : { shape: sh, start: { x, y }, end: { x, y }, color, width };
    strokeRef.current = initial;
    setStroke(initial);
  }
  function pointerMove(e) {
    if (drawingRef.current) {
      e.preventDefault();
      e.stopPropagation();
    }
    const host = e.currentTarget;
    const { x, y } = getXY(e, host);
    if (isErase) {
      setEraseCursor({ x, y });
      if (drawingRef.current) {
        e.preventDefault();
        e.stopPropagation();
        performErase(x, y);
      }
      return;
    }
    if (!drawingRef.current) return;
    const prev = strokeRef.current;
    if (!prev) return;
    let next;
    if (prev.shape === 'free') {
      const last = prev.points[prev.points.length - 1];
      if (last && Math.abs(last.x - x) < 1.2 && Math.abs(last.y - y) < 1.2) return;
      next = Object.assign({}, prev, { points: prev.points.concat([{ x, y }]) });
    } else {
      next = Object.assign({}, prev, { end: { x, y } });
    }
    strokeRef.current = next;
    setStroke(next);
  }
  function pointerUp(e) {
    if (!drawingRef.current) {
      // Eraser hover: just clear the cursor preview
      if (isErase) setEraseCursor(null);
      return;
    }
    e.preventDefault();
    e.stopPropagation();
    drawingRef.current = false;
    try { e.currentTarget.releasePointerCapture(e.pointerId); } catch (_) {}
    if (isErase) {
      // Eraser deletions happen live during pointermove — nothing to commit
      return;
    }
    // Read the finished stroke synchronously from strokeRef so fast strokes
    // that finish before React commits state are never dropped.
    const prev = strokeRef.current || stroke;
    strokeRef.current = null;
    setStroke(null);
    if (!prev || typeof onCommit !== 'function') return;
    // Reject zero-area drawings
    if (prev.shape === 'free') {
      if (prev.points.length < 2) return;
      onCommit(prev);
    } else {
      const dx = prev.end.x - prev.start.x, dy = prev.end.y - prev.start.y;
      if (Math.abs(dx) < 2 && Math.abs(dy) < 2) return;
      onCommit(prev);
    }
  }
  function pointerLeave() {
    if (isErase) setEraseCursor(null);
  }
  // Render preview of the in-progress shape
  const renderPreview = () => {
    if (!stroke) return null;
    if (stroke.shape === 'free') {
      let d = '';
      for (let i = 0; i < stroke.points.length; i++) {
        const p = stroke.points[i];
        d += (i === 0 ? 'M' : ' L') + p.x.toFixed(1) + ' ' + p.y.toFixed(1);
      }
      return <path d={d} fill="none" stroke={c} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />;
    }
    const sx = stroke.start.x, sy = stroke.start.y, ex = stroke.end.x, ey = stroke.end.y;
    if (stroke.shape === 'line') {
      return <line x1={sx} y1={sy} x2={ex} y2={ey} stroke={c} strokeWidth={width} strokeLinecap="round" />;
    }
    if (stroke.shape === 'arrow') {
      const dx = ex - sx, dy = ey - sy;
      const len = Math.sqrt(dx * dx + dy * dy) || 1;
      const ux = dx / len, uy = dy / len, qx = -uy, qy = ux;
      const ah = Math.max(8, Math.min(24, width * 3));
      const baseX = ex - ux * ah, baseY = ey - uy * ah;
      const v1x = baseX + qx * (ah * 0.5), v1y = baseY + qy * (ah * 0.5);
      const v2x = baseX - qx * (ah * 0.5), v2y = baseY - qy * (ah * 0.5);
      return (
        <React.Fragment>
          <line x1={sx} y1={sy} x2={ex} y2={ey} stroke={c} strokeWidth={width} strokeLinecap="round" />
          <polygon points={ex + ',' + ey + ' ' + v1x + ',' + v1y + ' ' + v2x + ',' + v2y} fill={c} stroke={c} strokeWidth={1} />
        </React.Fragment>
      );
    }
    if (stroke.shape === 'rect') {
      const rx = Math.min(sx, ex), ry = Math.min(sy, ey);
      const rw = Math.abs(ex - sx), rh = Math.abs(ey - sy);
      return <rect x={rx} y={ry} width={rw} height={rh} fill="none" stroke={c} strokeWidth={width} />;
    }
    if (stroke.shape === 'circle') {
      const cx = (sx + ex) / 2, cy = (sy + ey) / 2;
      const rx = Math.abs(ex - sx) / 2, ry = Math.abs(ey - sy) / 2;
      return <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke={c} strokeWidth={width} />;
    }
    return null;
  };
  const cursorStyle = isErase ? 'cell' : 'crosshair';
  return (
    <div role="group"
      ref={hostRef}
      data-allo-anno="true"
      className="absolute inset-0 z-[60]"
      style={{
        cursor: cursorStyle,
        touchAction: 'none',
        minWidth: surfaceDims ? surfaceDims.width : '100%',
        minHeight: surfaceDims ? surfaceDims.height : '100%',
      }}
      onPointerDown={pointerDown}
      onPointerMove={pointerMove}
      onPointerUp={pointerUp}
      onPointerCancel={pointerUp}
      onPointerLeave={pointerLeave}
      aria-label={isErase ? tr("annotation.ui.eraser_surface", "Eraser surface") : tr("annotation.ui.drawing_surface", "Drawing surface")}
    >
      {stroke && (
        <svg width="100%" height="100%" style={{ display: 'block', position: 'absolute', inset: 0, overflow: 'visible', pointerEvents: 'none' }} aria-hidden="true">
          {renderPreview()}
        </svg>
      )}
      {/* Eraser cursor ring — follows the pointer; visualizes the hit radius */}
      {isErase && eraseCursor ? (
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            top: eraseCursor.y - ERASER_RADIUS,
            left: eraseCursor.x - ERASER_RADIUS,
            width: ERASER_RADIUS * 2,
            height: ERASER_RADIUS * 2,
            border: '2px dashed #ef4444',
            borderRadius: '50%',
            background: 'rgba(239,68,68,0.08)',
            pointerEvents: 'none',
          }}
        />
      ) : null}
    </div>
  );
}

// Overlay layer: renders every annotation in the given array dispatched by
// `kind`. The parent content area must be position:relative so absolute
// children land in the right place. Migrates legacy shape on the fly so
// projects saved before Phase 3 still render correctly.
function Overlay({ annotations, mode, isTeacher, onNoteChange, onNoteDelete, onHighlightDelete, onVoiceDelete, onDrawDelete, onMove, onSafetyFlag, t: hostT }) { if (typeof hostT === 'function') _alloW2PropT = hostT; 
  if (typeof hostT === 'function') _captureHostT({ t: hostT });
  if (!Array.isArray(annotations) || annotations.length === 0) return null;
  const migrated = migrateLegacyShape(annotations);
  // Drag is only enabled when no annotation-creation mode is active
  // (otherwise the user is mid-create and dragging would conflict with
  // mode UX). Permission: students can drag their own; teachers can
  // drag anything.
  const dragMode = !mode || mode === 'off';
  function canModify(a) {
    if (isTeacher) return true;
    return !!(a && a.author === 'student');
  }
  function canDrag(a) {
    if (!dragMode || !onMove) return false;
    return canModify(a);
  }
  return (
    <React.Fragment>
      {migrated.map(function (a) {
        if (!a) return null;
        const allowed = canModify(a);
        if (a.kind === 'note') {
          return <NoteBubble key={a.id} a={a} isTeacher={isTeacher} onSafetyFlag={onSafetyFlag} onChange={allowed ? onNoteChange : undefined} onDelete={allowed ? onNoteDelete : undefined} draggable={canDrag(a)} onMove={onMove} />;
        }
        if (a.kind === 'highlight') {
          return <HighlightOverlay key={a.id} a={a} onDelete={allowed ? onHighlightDelete : undefined} />;
        }
        if (a.kind === 'voice') {
          // Pending voice notes (recording in progress) skip the bubble —
          // the RecordingOverlay shows in their place. Bubble appears only
          // once audio is attached.
          if (a.pending) return null;
          return <VoiceNoteBubble key={a.id} a={a} onDelete={allowed ? onVoiceDelete : undefined} draggable={canDrag(a)} onMove={onMove} />;
        }
        if (a.kind === 'draw') {
          return <DrawingOverlay key={a.id} a={a} onDelete={allowed ? onDrawDelete : undefined} />;
        }
        // Default = sticker (kind missing on legacy data is caught by migrator).
        return <StickerNode key={a.id} s={a} draggable={canDrag(a)} onMove={onMove} />;
      })}
    </React.Fragment>
  );
}

// Toolbar: annotation-mode switch (off / sticker / note) + per-tool
// sub-controls. Icons load lazily off window.AlloIcons; emoji fallbacks
// keep the toolbar functional before AlloIcons hydrates.
//
// Mode contract: `mode` is one of '' (off), 'sticker', 'note'. Callers
// pass `onSetMode(newMode)` — clicking the active mode again toggles it
// off. Back-compat: if `isStickerMode` (legacy boolean) is passed instead
// of `mode`, it's translated to mode = 'sticker' | ''.
function Toolbar(props) { if (props && typeof props.t === 'function') _alloW2PropT = props.t; 
  const Smile = (window.AlloIcons && window.AlloIcons.Smile) || null;
  const StickyNote = (window.AlloIcons && window.AlloIcons.StickyNote) || null;
  const Highlighter = (window.AlloIcons && window.AlloIcons.Highlighter) || null;
  const Mic = (window.AlloIcons && window.AlloIcons.Mic) || null;
  const Trash2 = (window.AlloIcons && window.AlloIcons.Trash2) || null;
  const tt = typeof props.t === 'function' ? props.t : (k) => t(k);
  _captureHostT(props); // populate the module-level t() that the annotation nodes' bare t(...) calls use
  // Resolve mode (new API) with fallback to isStickerMode (legacy API).
  let mode = props.mode;
  if (mode == null) mode = props.isStickerMode ? 'sticker' : '';
  const stickerType = props.stickerType || 'star';
  const noteColor = props.noteColor || 'yellow';
  const highlightColor = props.highlightColor || 'yellow';
  const highlightScheme = _ownAnno(HIGHLIGHT_SCHEMES, props.highlightScheme) ? props.highlightScheme : 'close_reading';
  const activeScheme = HIGHLIGHT_SCHEMES[highlightScheme] || HIGHLIGHT_SCHEMES.close_reading;
  const onSetMode = props.onSetMode || function () {};
  const onPickType = props.onPickType || function () {};
  const onPickNoteColor = props.onPickNoteColor || function () {};
  const onPickHighlightColor = props.onPickHighlightColor || function () {};
  const onPickHighlightScheme = props.onPickHighlightScheme || function () {};
  const onClear = props.onClear || function () {};
  const onPickTemplate = props.onPickTemplate || function () {};
  const noteTemplate = props.noteTemplate || ''; // empty = freeform
  const isTeacher = !!props.isTeacher;
  // Drawing tool props (Phase 9 freehand, Phase 9b shapes + eraser)
  const drawColor = props.drawColor || 'red';
  const drawWidth = typeof props.drawWidth === 'number' ? props.drawWidth : 4;
  const drawShape = props.drawShape || 'free';
  const onPickDrawColor = props.onPickDrawColor || function () {};
  const onPickDrawWidth = props.onPickDrawWidth || function () {};
  const onPickDrawShape = props.onPickDrawShape || function () {};
  // Pick role-appropriate templates so students see Reciprocal Teaching prompts
  // and teachers see warm-demand UDL feedback stamps.
  const templateSet = isTeacher ? TEACHER_NOTE_TEMPLATES : STUDENT_NOTE_TEMPLATES;
  // Back-compat: legacy callers wired onToggleMode which flipped the
  // boolean. Translate it to onSetMode('sticker' or '').
  const onToggleMode = props.onToggleMode;
  const toggleStickerMode = function () {
    if (onToggleMode) { onToggleMode(); return; }
    onSetMode(mode === 'sticker' ? '' : 'sticker');
  };
  const toggleNoteMode = function () {
    onSetMode(mode === 'note' ? '' : 'note');
  };
  const toggleHighlightMode = function () {
    onSetMode(mode === 'highlight' ? '' : 'highlight');
  };
  const toggleVoiceMode = function () {
    onSetMode(mode === 'voice' ? '' : 'voice');
  };
  const toggleDrawMode = function () {
    onSetMode(mode === 'draw' ? '' : 'draw');
  };
  return (
    <React.Fragment>
      {/* Sticker mode toggle */}
      <button type="button"
        data-anno-toolbar-btn="true"
        onClick={toggleStickerMode}
        className={'min-h-11 min-w-11 py-2 rounded-full transition-all motion-reduce:transition-none flex items-center justify-center gap-1 text-xs font-bold px-2.5 me-1 ' + (mode === 'sticker' ? 'bg-indigo-100 text-indigo-800 ring-2 ring-indigo-200' : 'text-slate-700 hover:bg-slate-100')}
        title={tt('toolbar.stickers_tooltip')}
        aria-pressed={mode === 'sticker'}
      >
        {Smile ? <Smile size={14} /> : <span>🙂</span>}
        {' '}
        {tt('toolbar.stickers_label')}
      </button>
      {/* Note mode toggle */}
      <button type="button"
        data-anno-toolbar-btn="true"
        onClick={toggleNoteMode}
        className={'min-h-11 min-w-11 py-2 rounded-full transition-all motion-reduce:transition-none flex items-center justify-center gap-1 text-xs font-bold px-2.5 me-1 ' + (mode === 'note' ? 'bg-amber-100 text-amber-900 ring-2 ring-amber-300' : 'text-slate-700 hover:bg-slate-100')}
        title={tr("annotation.ui.sticky_note_click_anywhere_to_leave", "Sticky note: click anywhere to leave a note")}
        aria-pressed={mode === 'note'}
      >
        {StickyNote ? <StickyNote size={14} /> : <span>📝</span>}
        {' '}{tr("annotation.ui.note", "Note")}</button>
      {/* Highlight mode toggle */}
      <button type="button"
        data-anno-toolbar-btn="true"
        onClick={toggleHighlightMode}
        className={'min-h-11 min-w-11 py-2 rounded-full transition-all motion-reduce:transition-none flex items-center justify-center gap-1 text-xs font-bold px-2.5 me-1 ' + (mode === 'highlight' ? 'bg-yellow-100 text-yellow-900 ring-2 ring-yellow-300' : 'text-slate-700 hover:bg-slate-100')}
        title={tr("annotation.ui.highlighter_select_text_to_highlight", "Highlighter: select text to highlight")}
        aria-pressed={mode === 'highlight'}
      >
        {Highlighter ? <Highlighter size={14} /> : <span>🖍</span>}
        {' '}{tr("annotation.ui.highlight_2", "Highlight")}</button>
      {/* Voice mode toggle */}
      <button type="button"
        data-anno-toolbar-btn="true"
        onClick={toggleVoiceMode}
        className={'min-h-11 min-w-11 py-2 rounded-full transition-all motion-reduce:transition-none flex items-center justify-center gap-1 text-xs font-bold px-2.5 me-1 ' + (mode === 'voice' ? 'bg-red-100 text-red-800 ring-2 ring-red-200' : 'text-slate-700 hover:bg-slate-100')}
        title={tr("annotation.ui.voice_note_click_to_start_recording", "Voice note: click to start recording (max 60s, stays local)")}
        aria-pressed={mode === 'voice'}
      >
        {Mic ? <Mic size={14} /> : <span>🎤</span>}
        {' '}{tr("annotation.ui.voice", "Voice")}</button>
      {/* Draw mode toggle */}
      <button type="button"
        data-anno-toolbar-btn="true"
        onClick={toggleDrawMode}
        className={'min-h-11 min-w-11 py-2 rounded-full transition-all motion-reduce:transition-none flex items-center justify-center gap-1 text-xs font-bold px-2.5 me-1 ' + (mode === 'draw' ? 'bg-fuchsia-100 text-fuchsia-800 ring-2 ring-fuchsia-200' : 'text-slate-700 hover:bg-slate-100')}
        title={tr("annotation.ui.drawing_freehand_pen_overlay", "Drawing: freehand pen overlay")}
        aria-pressed={mode === 'draw'}
      >
        <span>✏️</span>
        {' '}{tr("annotation.ui.draw", "Draw")}</button>
      {/* Sticker sub-controls */}
      {mode === 'sticker' && (
        <div data-anno-sub-bar="true" className="flex items-center gap-1 animate-in motion-reduce:animate-none slide-in-from-left-2 duration-200 border-s border-slate-200 ps-1">
          {STICKER_TYPES.map(function (type) {
            return (
              <button type="button"
                aria-label={type}
                aria-pressed={stickerType === type}
                key={type}
                onClick={function () { onPickType(type); }}
                className={'w-6 h-6 flex items-center justify-center rounded-full text-sm hover:scale-125 transition-transform motion-reduce:transition-none motion-reduce:transform-none ' + (stickerType === type ? 'bg-indigo-50 shadow-sm scale-110 ring-1 ring-indigo-200' : 'opacity-60 hover:opacity-100')}
              >
                {STICKER_ICONS[type]}
              </button>
            );
          })}
          <div className="w-px h-4 bg-slate-200 mx-1"></div>
          <button type="button"
            onClick={onClear}
            className="w-6 h-6 inline-flex items-center justify-center text-slate-700 hover:text-red-700 rounded-full"
            title={tt('toolbar.clear_stickers')}
            aria-label={tt('toolbar.clear_stickers')}
          >
            {Trash2 ? <Trash2 size={12} /> : <span>🗑</span>}
          </button>
        </div>
      )}
      {/* Note color + template sub-controls */}
      {mode === 'note' && (
        <div data-anno-sub-bar="true" className="flex items-center gap-1 animate-in motion-reduce:animate-none slide-in-from-left-2 duration-200 border-s border-slate-200 ps-1">
          {NOTE_COLOR_KEYS.map(function (key) {
            const palette = NOTE_COLORS[key];
            return (
              <button type="button"
                key={key}
                data-anno-swatch="true"
                aria-label={(tr("annotation.ui.note_color", "Note color") + " ") + key}
                aria-pressed={noteColor === key}
                onClick={function () { onPickNoteColor(key); }}
                className={'w-6 h-6 rounded transition-transform motion-reduce:transition-none motion-reduce:transform-none hover:scale-125 ' + (noteColor === key ? 'ring-2 ring-amber-500 scale-110' : 'opacity-70 hover:opacity-100')}
                style={{ background: palette.fill, border: '2px solid ' + palette.border }}
                title={key}
              />
            );
          })}
          <div className="w-px h-4 bg-slate-200 mx-1"></div>
          {/* Templates dropdown — one-click stamps. Stays "sticky" until
              the user picks 'Custom' so a teacher can rapid-fire the same
              feedback across many spots (e.g., grading a class set). */}
          <select
            value={noteTemplate}
            onChange={function (e) { onPickTemplate(e.target.value); }}
            className="text-xs font-bold bg-amber-50 text-amber-900 border border-amber-300 rounded px-1.5 py-0.5 cursor-pointer focus:outline-none focus:ring-2 focus:ring-amber-400 max-w-[150px]"
            aria-label={tt("a11y.note_template")}
            title={noteTemplate ? tr("annotation.ui.template_active_next_note_auto_fills", "Template active: next note auto-fills") : tr("annotation.ui.pick_a_template_to_auto_fill", "Pick a template to auto-fill the next note")}
            style={{ minHeight: 24 }}
          >
            <option value="">{tr("annotation.ui.custom_type", "Custom (type)")}</option>
            {templateSet.map(function (tmpl) {
              return <option key={tmpl.label} value={tmpl.content}>{tmpl.label}</option>;
            })}
          </select>
          <div className="w-px h-4 bg-slate-200 mx-1"></div>
          <button type="button"
            onClick={onClear}
            className="w-6 h-6 inline-flex items-center justify-center text-slate-700 hover:text-red-700 rounded-full"
            title={tr("annotation.ui.clear_all_annotations", "Clear all annotations")}
            aria-label={tt("a11y.clear_all_annotations")}
          >
            {Trash2 ? <Trash2 size={12} /> : <span>🗑</span>}
          </button>
        </div>
      )}
      {/* Highlight color + study-tag scheme sub-controls */}
      {mode === 'highlight' && (
        <div data-anno-sub-bar="true" className="flex items-center gap-1 animate-in motion-reduce:animate-none slide-in-from-left-2 duration-200 border-s border-slate-200 ps-1">
          {HIGHLIGHT_COLOR_KEYS.map(function (key) {
            const palette = HIGHLIGHT_COLORS[key];
            const tagName = activeScheme && activeScheme.tags ? activeScheme.tags[key] : '';
            return (
              <button type="button"
                key={key}
                data-anno-swatch="true"
                aria-label={(tr("annotation.ui.highlight_color", "Highlight color") + " ") + key + (tagName ? ' — ' + tagName : '')}
                aria-pressed={highlightColor === key}
                onClick={function () { onPickHighlightColor(key); }}
                className={'w-6 h-6 rounded transition-transform motion-reduce:transition-none motion-reduce:transform-none hover:scale-125 ' + (highlightColor === key ? 'ring-2 ring-yellow-500 scale-110' : 'opacity-70 hover:opacity-100')}
                style={{ background: palette.fill, border: '2px solid ' + palette.border, borderBottom: palette.underline || ('2px solid ' + palette.border) }}
                title={tagName ? (key + ': ' + tagName) : key}
              />
            );
          })}
          <select
            data-anno-highlight-scheme="true"
            value={highlightScheme}
            onChange={function (e) { onPickHighlightScheme(e.target.value); }}
            className="text-xs font-bold bg-yellow-50 text-amber-900 border border-amber-300 rounded px-1.5 py-0.5 cursor-pointer focus:outline-none focus:ring-2 focus:ring-amber-400 max-w-[140px]"
            aria-label={tr("annotation.ui.highlight_study_scheme", "Highlight study scheme")}
            title={tr("annotation.ui.highlight_study_scheme_tip", "Assign study meaning to highlight colors")}
            style={{ minHeight: 24 }}
          >
            {HIGHLIGHT_SCHEME_KEYS.map(function (sk) {
              return <option key={sk} value={sk}>{HIGHLIGHT_SCHEMES[sk].label}</option>;
            })}
          </select>
          {activeScheme && activeScheme.tags && activeScheme.tags[highlightColor] && (
            <span className="text-xs font-semibold text-slate-700 px-1" aria-live="polite">{activeScheme.tags[highlightColor]}</span>
          )}
          <div className="w-px h-4 bg-slate-200 mx-1"></div>
          <button type="button"
            onClick={onClear}
            className="w-6 h-6 inline-flex items-center justify-center text-slate-700 hover:text-red-700 rounded-full"
            title={tr("annotation.ui.clear_all_annotations", "Clear all annotations")}
            aria-label={tt("a11y.clear_all_annotations")}
          >
            {Trash2 ? <Trash2 size={12} /> : <span>🗑</span>}
          </button>
        </div>
      )}
      {/* Draw sub-controls: shape picker, then color + width (color/width
          hidden in eraser mode since eraser has no fill). */}
      {mode === 'draw' && (
        <div data-anno-sub-bar="true" className="flex items-center gap-1 animate-in motion-reduce:animate-none slide-in-from-left-2 duration-200 border-s border-slate-200 ps-1">
          {/* Shape picker */}
          {DRAW_SHAPES.map(function (sh) {
            const isErase = sh === 'erase';
            return (
              <button type="button"
                key={sh}
                aria-label={DRAW_SHAPE_LABELS[sh] || sh}
                aria-pressed={drawShape === sh}
                onClick={function () { onPickDrawShape(sh); }}
                className={'flex items-center justify-center rounded transition-transform motion-reduce:transition-none motion-reduce:transform-none hover:scale-125 ' + (drawShape === sh ? (isErase ? 'ring-2 ring-red-500 scale-110 bg-red-50' : 'ring-2 ring-fuchsia-500 scale-110 bg-fuchsia-50') : 'opacity-70 hover:opacity-100')}
                style={{ width: 24, height: 24, fontSize: 14 }}
                title={DRAW_SHAPE_LABELS[sh]}
              >
                <span aria-hidden="true">{DRAW_SHAPE_ICONS[sh]}</span>
              </button>
            );
          })}
          {/* Color + width only relevant for non-eraser shapes */}
          {drawShape !== 'erase' ? (
            <React.Fragment>
              <div className="w-px h-4 bg-slate-200 mx-1"></div>
              {DRAW_COLOR_KEYS.map(function (key) {
                const c = DRAW_COLORS[key];
                return (
                  <button type="button"
                    key={key}
                    data-anno-swatch="true"
                    aria-label={(tr("annotation.ui.draw_color", "Draw color") + " ") + key}
                    aria-pressed={drawColor === key}
                    onClick={function () { onPickDrawColor(key); }}
                    className={'w-6 h-6 rounded-full transition-transform motion-reduce:transition-none motion-reduce:transform-none hover:scale-125 ' + (drawColor === key ? 'ring-2 ring-fuchsia-500 scale-110' : 'opacity-70 hover:opacity-100')}
                    style={{ background: c, border: '2px solid ' + c }}
                    title={key}
                  />
                );
              })}
              {/* Custom color picker — native <input type="color"> opens
                  the OS color wheel. Falls back to a swatch hex if the
                  current drawColor is one of the keyed presets. */}
              {(function () {
                const isCustom = DRAW_COLOR_KEYS.indexOf(drawColor) === -1;
                const currentHex = safeDrawColor(drawColor);
                return (
                  <label
                    className={'relative w-6 h-6 rounded-full overflow-hidden transition-transform motion-reduce:transition-none motion-reduce:transform-none hover:scale-125 cursor-pointer ' + (isCustom ? 'ring-2 ring-fuchsia-500 scale-110' : 'opacity-70 hover:opacity-100')}
                    style={{
                      // Rainbow gradient hint that this swatch picks any color
                      background: 'conic-gradient(red, yellow, lime, cyan, blue, magenta, red)',
                      border: '2px solid ' + (isCustom ? currentHex : '#94a3b8'),
                    }}
                    title={tr("annotation.ui.pick_any_color", "Pick any color")}
                    aria-label={tr("annotation.ui.pick_a_custom_draw_color", "Pick a custom draw color")}
                  >
                    {isCustom ? (
                      <span
                        aria-hidden="true"
                        style={{
                          position: 'absolute',
                          inset: 0,
                          background: currentHex,
                          borderRadius: '50%',
                        }}
                      />
                    ) : null}
                    <input
                      type="color"
                      value={currentHex}
                      onChange={function (e) { onPickDrawColor(e.target.value); }}
                      className="absolute inset-0 opacity-0 cursor-pointer"
                      style={{ width: '100%', height: '100%' }}
                      aria-label={tr("annotation.ui.pick_any_color", "Pick any color")}
                    />
                  </label>
                );
              })()}
              <div className="w-px h-4 bg-slate-200 mx-1"></div>
              {DRAW_WIDTHS.map(function (w) {
                return (
                  <button type="button"
                    key={'w' + w}
                    aria-label={(tr("annotation.ui.line_width", "Line width") + " ") + w + 'px'}
                    aria-pressed={drawWidth === w}
                    onClick={function () { onPickDrawWidth(w); }}
                    className={'flex items-center justify-center rounded transition-transform motion-reduce:transition-none motion-reduce:transform-none hover:scale-125 ' + (drawWidth === w ? 'ring-2 ring-fuchsia-500 scale-110 bg-fuchsia-50' : 'opacity-70 hover:opacity-100')}
                    style={{ width: 24, height: 24 }}
                    title={w + 'px'}
                  >
                    <span data-anno-width-bar="true" style={{ display: 'inline-block', width: 12, height: w, borderRadius: w / 2, background: '#374151' }} />
                  </button>
                );
              })}
            </React.Fragment>
          ) : null}
          <div className="w-px h-4 bg-slate-200 mx-1"></div>
          <button type="button"
            onClick={onClear}
            className="w-6 h-6 inline-flex items-center justify-center text-slate-700 hover:text-red-700 rounded-full"
            title={tr("annotation.ui.clear_all_annotations", "Clear all annotations")}
            aria-label={tt("a11y.clear_all_annotations")}
          >
            {Trash2 ? <Trash2 size={12} /> : <span>🗑</span>}
          </button>
        </div>
      )}
    </React.Fragment>
  );
}

// Helper: build a new sticker annotation from a click event on the host
// content area. Skips placement when the click landed on an interactive
// element (button/input/textarea) so the student can still operate quiz
// radios, text fields, etc., while sticker mode is on.
// Returns the new sticker object — caller appends to state.
function createStickerFromClick(hostEl, evt, opts) {
  if (!hostEl || !evt) return null;
  const target = evt.target;
  if (!target) return null;
  if (target.tagName === 'BUTTON' || target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') return null;
  if (target.closest && target.closest('button')) return null;
  const rect = hostEl.getBoundingClientRect();
  const x = evt.clientX - rect.left + (hostEl.scrollLeft || 0);
  const y = evt.clientY - rect.top + (hostEl.scrollTop || 0);
  const o = opts || {};
  return {
    id: nextAnnotationId(),
    kind: 'sticker',
    type: o.stickerType || 'star',
    x: x,
    y: y,
    author: o.isTeacher ? 'teacher' : 'student',
    authorName: !o.isTeacher ? (o.authorName || '') : '',
    createdAt: new Date().toISOString(),
  };
}

// Helper: build a new sticky-note annotation from a click event. Same
// safety filter as createStickerFromClick (skip interactive elements).
// Notes start empty; the user fills in content via the expanded editor.
function createNoteFromClick(hostEl, evt, opts) {
  if (!hostEl || !evt) return null;
  const target = evt.target;
  if (!target) return null;
  if (target.tagName === 'BUTTON' || target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') return null;
  if (target.closest && target.closest('button')) return null;
  // Don't drop a new note if the click landed inside an existing expanded note.
  if (target.closest && target.closest('[data-allo-note-expanded]')) return null;
  const rect = hostEl.getBoundingClientRect();
  const x = evt.clientX - rect.left + (hostEl.scrollLeft || 0);
  const y = evt.clientY - rect.top + (hostEl.scrollTop || 0);
  const o = opts || {};
  const color = _ownAnno(NOTE_COLORS, o.color) ? o.color : 'yellow';
  return {
    id: nextAnnotationId(),
    kind: 'note',
    x: x,
    y: y,
    // Template support: if caller passes a pre-filled content string
    // (from the Templates picker), use it. Otherwise start empty and let
    // the inline editor open for typing.
    content: typeof o.templateContent === 'string' ? o.templateContent : '',
    color: color,
    author: o.isTeacher ? 'teacher' : 'student',
    authorName: !o.isTeacher ? (o.authorName || '') : '',
    createdAt: new Date().toISOString(),
  };
}

// Helper: build a new drawing annotation from a DrawingCapture commit.
// Branches on `stroke.shape` to decide whether to store a points array
// (free), start+end (line/arrow), or just a bounding box (rect/circle).
// Computes the bounding box once at commit time so DrawingOverlay can
// render + hit-test without recomputing. Returns null on degenerate
// strokes (too few points or zero area).
function createDrawingFromStroke(stroke, opts) {
  if (!stroke) return null;
  const o = opts || {};
  const shape = stroke.shape || 'free';
  const w = typeof stroke.width === 'number' ? stroke.width : 4;
  const color = _ownAnno(DRAW_COLORS, stroke.color) ? stroke.color : safeDrawColor(stroke.color);
  const base = {
    id: nextAnnotationId(),
    kind: 'draw',
    shape: shape,
    color: color,
    width: w,
    author: o.isTeacher ? 'teacher' : 'student',
    authorName: !o.isTeacher ? (o.authorName || '') : '',
    createdAt: new Date().toISOString(),
  };
  if (shape === 'free') {
    if (!Array.isArray(stroke.points) || stroke.points.length < 2) return null;
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (let i = 0; i < stroke.points.length; i++) {
      const p = stroke.points[i];
      if (p.x < minX) minX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.x > maxX) maxX = p.x;
      if (p.y > maxY) maxY = p.y;
    }
    return Object.assign(base, {
      points: stroke.points.slice(),
      x: minX - w,
      y: minY - w,
      w: (maxX - minX) + w * 2,
      h: (maxY - minY) + w * 2,
    });
  }
  // Bounded primitives — line, arrow, rect, circle
  if (!stroke.start || !stroke.end) return null;
  const sx = stroke.start.x, sy = stroke.start.y;
  const ex = stroke.end.x, ey = stroke.end.y;
  if (Math.abs(ex - sx) < 2 && Math.abs(ey - sy) < 2) return null;
  const minX = Math.min(sx, ex), minY = Math.min(sy, ey);
  const maxX = Math.max(sx, ex), maxY = Math.max(sy, ey);
  return Object.assign(base, {
    start: { x: sx, y: sy },
    end: { x: ex, y: ey },
    x: minX - w,
    y: minY - w,
    w: (maxX - minX) + w * 2,
    h: (maxY - minY) + w * 2,
  });
}

function createVoicePlaceholder(hostEl, evt, opts) {
  if (!hostEl || !evt) return null;
  const target = evt.target;
  if (!target) return null;
  if (target.tagName === 'BUTTON' || target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') return null;
  if (target.closest && target.closest('button')) return null;
  if (target.closest && target.closest('[data-allo-anno]')) return null;
  const rect = hostEl.getBoundingClientRect();
  const x = evt.clientX - rect.left + (hostEl.scrollLeft || 0);
  const y = evt.clientY - rect.top + (hostEl.scrollTop || 0);
  const o = opts || {};
  return {
    id: nextAnnotationId(),
    kind: 'voice',
    x: x,
    y: y,
    audioBase64: null,     // filled by attachAudioToVoiceNote on stop
    mimeType: null,
    durationSec: null,
    pending: true,         // flag: don't render the bubble until audio attached
    author: o.isTeacher ? 'teacher' : 'student',
    authorName: !o.isTeacher ? (o.authorName || '') : '',
    createdAt: new Date().toISOString(),
  };
}

// Helper: attach recorded audio to a placeholder voice annotation. Refuses
// clips above VOICE_MAX_BYTES so the project JSON stays manageable; caller
// should surface that with a toast. Returns the updated annotations array
// (immutable). If the clip is over-size, removes the placeholder so we
// don't leave a broken bubble.
function attachAudioToVoiceNote(annotations, id, payload) {
  if (!Array.isArray(annotations)) return annotations;
  const ab = (payload && payload.audioBase64) || '';
  if (!ab) {
    return annotations.filter(function (a) { return a && a.id !== id; });
  }
  if (ab.length > VOICE_MAX_BYTES) {
    return { error: 'too-large', size: ab.length, list: annotations.filter(function (a) { return a && a.id !== id; }) };
  }
  return annotations.map(function (a) {
    if (!a || a.id !== id) return a;
    return Object.assign({}, a, {
      audioBase64: ab,
      mimeType: payload.mimeType || 'audio/webm',
      durationSec: typeof payload.durationSec === 'number' ? payload.durationSec : null,
      pending: false,
    });
  });
}

// Helper: build a highlight annotation from a text Selection on the host
// content area. Captures the selection's bounding rects (multi-line
// selections produce multiple rects) PLUS the selected text for tooltip
// + a11y. Returns null if the selection is empty, collapsed, or doesn't
// belong to the host element. Caller should clear the selection after
// appending (so the visible "blue selection" goes away in favor of the
// rendered highlight overlay).
function createHighlightFromSelection(hostEl, selection, opts) {
  if (!hostEl || !selection) return null;
  if (selection.isCollapsed) return null;
  if (selection.rangeCount === 0) return null;
  const text = (selection.toString() || '').trim();
  if (!text) return null;
  const range = selection.getRangeAt(0);
  if (!range) return null;
  // Containment check: only capture selections that started/ended inside
  // the host. Prevents stray selections in the chrome (toolbar, headers,
  // etc.) from creating highlights.
  const anchor = range.commonAncestorContainer;
  if (!anchor) return null;
  const anchorEl = anchor.nodeType === 1 ? anchor : anchor.parentNode;
  if (!anchorEl || !hostEl.contains(anchorEl)) return null;
  // getClientRects returns one rect per visible line of the selection.
  // Each rect is in viewport coordinates; convert to host-relative.
  const clientRects = range.getClientRects();
  if (!clientRects || clientRects.length === 0) return null;
  const hostRect = hostEl.getBoundingClientRect();
  const scrollLeft = hostEl.scrollLeft || 0;
  const scrollTop = hostEl.scrollTop || 0;
  const rects = [];
  for (let i = 0; i < clientRects.length; i++) {
    const cr = clientRects[i];
    // Filter zero-width/height rects (some browsers emit them for line
    // breaks between visible lines).
    if (cr.width <= 1 || cr.height <= 1) continue;
    rects.push({
      x: Math.round(cr.left - hostRect.left + scrollLeft),
      y: Math.round(cr.top - hostRect.top + scrollTop),
      w: Math.round(cr.width),
      h: Math.round(cr.height),
    });
  }
  if (rects.length === 0) return null;
  const o = opts || {};
  const color = _ownAnno(HIGHLIGHT_COLORS, o.color) ? o.color : 'yellow';
  const cleanTag = typeof o.tag === 'string'
    ? o.tag.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 40)
    : '';
  const entry = {
    id: nextAnnotationId(),
    kind: 'highlight',
    rects: rects,
    text: text.slice(0, 500), // cap to keep saved JSON manageable
    color: color,
    author: o.isTeacher ? 'teacher' : 'student',
    authorName: !o.isTeacher ? (o.authorName || '') : '',
    createdAt: new Date().toISOString(),
  };
  if (cleanTag) entry.tag = cleanTag;
  return entry;
}

// Helper: import an annotations payload (the shape produced by the
// export's "Save mine" download) into an existing annotations array.
// Validates shape, dedupes by id, optionally rebrands authors so a
// teacher loading a student's file sees them as student-authored. Returns
// { list, added, skipped, error? } so the caller can surface counts.
function importAnnotations(existing, payload, opts) {
  const o = opts || {};
  const out = { list: Array.isArray(existing) ? existing.slice() : [], added: 0, skipped: 0, error: null };
  if (!payload || typeof payload !== 'object') { out.error = 'no-payload'; return out; }
  // Accept either a raw array OR the wrapped {docTitle, annotations:[...]} shape.
  let incoming = null;
  if (Array.isArray(payload)) incoming = payload;
  else if (payload && Array.isArray(payload.annotations)) incoming = payload.annotations;
  if (!incoming || incoming.length > 1000) { out.error = 'bad-shape'; return out; }
  const point = function (v) { return !!v && typeof v === 'object' && !Array.isArray(v) && Number.isFinite(v.x) && Number.isFinite(v.y) && Math.abs(v.x) <= 100000 && Math.abs(v.y) <= 100000; };
  const rect = function (v) { return point(v) && Number.isFinite(v.w) && Number.isFinite(v.h) && v.w >= 0 && v.h >= 0 && v.w <= 100000 && v.h <= 100000; };
  const existingIds = new Set();
  out.list.forEach(function (a) { if (a && a.id != null) existingIds.add(String(a.id)); });
  const docTitle = !Array.isArray(payload) && typeof payload.docTitle === 'string' ? payload.docTitle.slice(0, 200) : '';
  incoming.forEach(function (raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) { out.skipped++; return; }
    const kind = typeof raw.kind === 'string' && raw.kind ? raw.kind : (STICKER_TYPES.includes(raw.type) ? 'sticker' : '');
    if (!ANNOTATION_KINDS.includes(kind)) { out.skipped++; return; }
    if (['content', 'text', 'authorName', 'color', 'tag', 'createdAt', 'importedFrom'].some(function (name) { return raw[name] != null && typeof raw[name] !== 'string'; })) { out.skipped++; return; }
    if (kind === 'highlight') {
      if (!Array.isArray(raw.rects) || (!raw.rects.length && !validCardAnchor(raw.anchor)) || raw.rects.length > 1000 || !raw.rects.every(rect)) { out.skipped++; return; }
    } else {
      if (!point(raw)) { out.skipped++; return; }
      if (kind === 'sticker' && !STICKER_TYPES.includes(raw.type)) { out.skipped++; return; }
      if (kind === 'voice' && (raw.pending || typeof raw.audioBase64 !== 'string' || raw.audioBase64.length > VOICE_MAX_BYTES || !/^[A-Za-z0-9+/=]+$/.test(raw.audioBase64) || !/^audio\/[a-z0-9.+-]+(?:;codecs=[a-z0-9., -]+)?$/i.test(raw.mimeType || 'audio/webm'))) { out.skipped++; return; }
      if (kind === 'draw') {
        const shape = raw.shape || 'free';
        const validDraw = rect(raw) && DRAW_SHAPES.includes(shape) && shape !== 'erase' && Number.isFinite(raw.width) && raw.width > 0 && raw.width <= 100 && (shape === 'free' ? Array.isArray(raw.points) && raw.points.length >= 2 && raw.points.length <= 20000 && raw.points.every(point) : point(raw.start) && point(raw.end));
        if (!validDraw) { out.skipped++; return; }
      }
    }
    // ID collision: regenerate so we don't overwrite an existing annotation.
    let id = (typeof raw.id === 'string' && raw.id && !/^(__proto__|constructor|prototype)$/.test(raw.id))
      ? raw.id.slice(0, 120)
      : (typeof raw.id === 'number' && Number.isFinite(raw.id) ? raw.id : null);
    if (id == null || existingIds.has(String(id))) {
      do {
        id = nextAnnotationId() + '-' + Math.random().toString(36).slice(2, 8);
      } while (existingIds.has(String(id)));
    }
    existingIds.add(String(id));
    // Author rebrand: if the importer says "treat all imported as student"
    // (e.g., teacher loading a student's file), force author='student'.
    let author = raw.author === 'teacher' || raw.author === 'student' ? raw.author : 'student';
    let authorName = typeof raw.authorName === 'string' ? raw.authorName.slice(0, 120) : '';
    if (o.forceAuthor) {
      author = o.forceAuthor === 'teacher' || o.forceAuthor === 'student' ? o.forceAuthor : 'student';
      if (o.forceAuthorName != null) authorName = String(o.forceAuthorName).slice(0, 120);
    }
    const merged = {
      id: id,
      kind: kind,
      author: author,
      authorName: authorName,
      createdAt: typeof raw.createdAt === 'string' ? raw.createdAt.slice(0, 64) : new Date().toISOString(),
      // Mark as imported so future diff tools can tell where it came from.
      importedFrom: docTitle || (typeof raw.importedFrom === 'string' ? raw.importedFrom.slice(0, 200) : '') || 'unknown',
      importedAt: new Date().toISOString(),
    };
    if (typeof raw.content === 'string') merged.content = raw.content.slice(0, 20000);
    if (typeof raw.text === 'string') merged.text = raw.text.slice(0, 20000);
    if (typeof raw.color === 'string') {
      if (kind === 'draw') merged.color = _ownAnno(DRAW_COLORS, raw.color) ? raw.color : safeDrawColor(raw.color);
      else if (kind === 'note') merged.color = _ownAnno(NOTE_COLORS, raw.color) ? raw.color : 'yellow';
      else if (kind === 'highlight') merged.color = _ownAnno(HIGHLIGHT_COLORS, raw.color) ? raw.color : 'yellow';
      else merged.color = raw.color.slice(0, 64);
    }
    if (typeof raw.tag === 'string') {
      const cleanTag = raw.tag.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 40);
      if (cleanTag) merged.tag = cleanTag;
    }
    if (kind !== 'highlight') {
      merged.x = raw.x;
      merged.y = raw.y;
    } else if (point(raw)) {
      merged.x = raw.x;
      merged.y = raw.y;
    }
    if (kind === 'sticker') merged.type = raw.type;
    if (kind === 'highlight') {
      merged.rects = raw.rects.map(function (r) { return { x: r.x, y: r.y, w: r.w, h: r.h }; });
      if (validCardAnchor(raw.anchor)) {
        merged.anchor = {
          version: 1,
          start: { field: raw.anchor.start.field, offset: raw.anchor.start.offset },
          end: { field: raw.anchor.end.field, offset: raw.anchor.end.offset },
          quote: raw.anchor.quote,
        };
      }
    }
    if (kind === 'voice') {
      merged.audioBase64 = raw.audioBase64;
      merged.mimeType = String(raw.mimeType || 'audio/webm').slice(0, 80);
      if (Number.isFinite(raw.durationSec) && raw.durationSec >= 0 && raw.durationSec <= VOICE_MAX_SECONDS * 2) {
        merged.durationSec = raw.durationSec;
      }
    }
    if (kind === 'draw') {
      const shape = raw.shape || 'free';
      merged.w = raw.w;
      merged.h = raw.h;
      merged.shape = shape;
      merged.width = raw.width;
      if (shape === 'free') {
        merged.points = raw.points.map(function (p) { return { x: p.x, y: p.y }; });
      } else {
        merged.start = { x: raw.start.x, y: raw.start.y };
        merged.end = { x: raw.end.x, y: raw.end.y };
      }
    }
    out.list.push(merged);
    out.added++;
  });
  return out;
}

// Helper: scroll a host content area to make an annotation visible and
// briefly pulse it for findability. Works with any annotation kind. The
// host must be scrollable (overflow: auto/scroll) for the scroll to take
// effect; if not, this is a no-op aside from the pulse.
function focusAnnotation(hostEl, a) {
  if (!hostEl || !a) return;
  // Compute focus point: stickers/notes use (x, y); highlights use the
  // first rect's center.
  let fx = a.x, fy = a.y;
  if (a.kind === 'highlight' && Array.isArray(a.rects) && a.rects.length > 0) {
    fx = a.rects[0].x + (a.rects[0].w || 0) / 2;
    fy = a.rects[0].y + (a.rects[0].h || 0) / 2;
  }
  if (typeof fy === 'number' && typeof hostEl.scrollTo === 'function') {
    // Scroll so the focus point sits ~30% from the top of the visible area.
    const targetTop = Math.max(0, fy - (hostEl.clientHeight || 0) * 0.30);
    try { hostEl.scrollTo({ top: targetTop, behavior: (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) ? 'auto' : 'smooth' }); }
    catch (_) { hostEl.scrollTop = targetTop; }
  }
  // Pulse: drop a temporary ring at the focus point that fades out.
  // Pure DOM so it works regardless of which annotation library renders.
  try {
    const reduceMotion = typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const pulse = document.createElement('div');
    pulse.setAttribute('data-allo-anno', 'true');
    pulse.setAttribute('aria-hidden', 'true');
    pulse.style.cssText = 'position:absolute;top:' + (fy - 24) + 'px;left:' + (fx - 24) + 'px;width:48px;height:48px;border-radius:50%;border:3px solid #6366f1;pointer-events:none;z-index:60;' + (reduceMotion ? '' : 'animation:alloflow-anno-pulse 1.2s ease-out forwards;');
    hostEl.appendChild(pulse);
    setTimeout(function () { try { pulse.remove(); } catch (_) {} }, 1300);
  } catch (_) {}
  try {
    const label = annotationPreview(a);
    if (label) announceAnnotationMove(tr("annotation.ui.focused_annotation_sr", "Focused annotation: {v1}", { v1: label }));
  } catch (_) {}
}

// Helper: count annotations by author for the sidebar's header badge.
// Returns { teacher: N, student: N, total: N }.
function countByAuthor(annotations) {
  const out = { teacher: 0, student: 0, total: 0 };
  if (!Array.isArray(annotations)) return out;
  const migrated = migrateLegacyShape(annotations);
  migrated.forEach(function (a) {
    if (!a) return;
    out.total++;
    if (a.author === 'teacher') out.teacher++;
    else out.student++;
  });
  return out;
}

// Helper: format a one-line preview of an annotation's content.
function annotationPreview(a) {
  if (!a) return '';
  const kind = a.kind || 'sticker';
  if (kind === 'sticker') return (_ownAnno(STICKER_ICONS, a.type) || '') + ' ' + (a.type || 'sticker');
  if (kind === 'note') {
    const c = (a.content || '').trim();
    return '📝 ' + (c ? (c.length > 60 ? c.slice(0, 60) + '…' : c) : '(empty note)');
  }
  if (kind === 'highlight') {
    const c = (a.text || '').trim();
    const tagPrefix = typeof a.tag === 'string' && a.tag.trim() ? '[' + a.tag.trim() + '] ' : '';
    return '🖍 ' + tagPrefix + (c ? '"' + (c.length > 60 ? c.slice(0, 60) + '…' : c) + '"' : '(highlight)');
  }
  if (kind === 'voice') {
    const d = typeof a.durationSec === 'number' ? Math.round(a.durationSec) + 's' : '';
    return '🎤 Voice note' + (d ? ' (' + d + ')' : '');
  }
  if (kind === 'draw') {
    return '✏️ ' + (_ownAnno(DRAW_SHAPE_LABELS, a.shape || 'free') || 'Drawing');
  }
  return '';
}

function _annoCreatedAtMs(value) {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string' && value.trim()) {
    const parsed = Date.parse(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return 0;
}

function _annoVerticalPos(a) {
  if (!a) return Infinity;
  if (a.kind === 'highlight' && Array.isArray(a.rects) && a.rects.length > 0 && Number.isFinite(a.rects[0].y)) {
    return a.rects[0].y;
  }
  return Number.isFinite(a.y) ? a.y : Infinity;
}

function _buildStudyGuideMarkdown(list) {
  const ordered = list.slice().sort(function (a, b) {
    return (_annoVerticalPos(a) - _annoVerticalPos(b)) || (_annoCreatedAtMs(a.createdAt) - _annoCreatedAtMs(b.createdAt));
  });
  const lines = ['# Study Notes & Highlights', ''];
  const highlights = ordered.filter(function (a) { return a && a.kind === 'highlight' && (a.text || '').trim(); });
  const notes = ordered.filter(function (a) { return a && a.kind === 'note' && (a.content || '').trim(); });
  if (highlights.length) {
    lines.push('## Key Highlights');
    highlights.forEach(function (h) {
      const tag = typeof h.tag === 'string' && h.tag.trim() ? '**[' + h.tag.trim() + ']** ' : '';
      lines.push('- ' + tag + '"' + String(h.text || '').replace(/\s+/g, ' ').trim() + '"');
    });
    lines.push('');
  }
  if (notes.length) {
    lines.push('## Reflections & Notes');
    notes.forEach(function (n) {
      const who = n.author === 'teacher' ? 'Teacher' : (n.authorName || 'Student');
      lines.push('- **' + who + ':** ' + String(n.content || '').replace(/\s+/g, ' ').trim());
    });
    lines.push('');
  }
  if (!highlights.length && !notes.length) {
    lines.push('_Add highlights or notes to build your study guide._');
  }
  return lines.join('\n');
}

// Sidebar component: lists every annotation grouped by author or reading order,
// with filter pills, search, click-to-focus, per-item delete (gated by
// permission), and a collapsible Study Synthesis & Active Recall drawer.
function Sidebar(props) { if (props && typeof props.t === 'function') _alloW2PropT = props.t; 
  _captureHostT(props);
  const ChevronRight = (window.AlloIcons && window.AlloIcons.ChevronRight) || null;
  const X = (window.AlloIcons && window.AlloIcons.X) || null;
  const annotations = Array.isArray(props.annotations) ? migrateLegacyShape(props.annotations) : [];
  const isTeacher = !!props.isTeacher;
  const onFocus = props.onFocus || function () {};
  const onDelete = props.onDelete || function () {};
  const onClose = props.onClose || function () {};
  const onImport = typeof props.onImport === 'function' ? props.onImport : null;
  const [filter, setFilter] = React.useState('all'); // 'all' | 'teacher' | 'mine' | 'student'
  const [kindFilter, setKindFilter] = React.useState('all'); // 'all' | 'note' | 'highlight' | 'sticker' | 'voice' | 'draw'
  const [sortBy, setSortBy] = React.useState('author'); // 'author' | 'reading' | 'newest'
  const [searchQuery, setSearchQuery] = React.useState('');
  const [recalledIds, setRecalledIds] = React.useState({});
  const [studyStatus, setStudyStatus] = React.useState('');
  const [isSpeaking, setIsSpeaking] = React.useState(false);
  const prevFocusRef = React.useRef(null);
  React.useEffect(function () {
    prevFocusRef.current = typeof document !== 'undefined' ? document.activeElement : null;
    return function () {
      try {
        if (typeof window !== 'undefined' && window.speechSynthesis) window.speechSynthesis.cancel();
      } catch (_) {}
      try {
        if (prevFocusRef.current && typeof prevFocusRef.current.focus === 'function' && document.contains(prevFocusRef.current)) {
          prevFocusRef.current.focus();
        }
      } catch (_) {}
    };
  }, []);
  const counts = countByAuthor(annotations);
  const kindCounts = { note: 0, highlight: 0, sticker: 0, voice: 0, draw: 0 };
  annotations.forEach(function (a) {
    if (!a) return;
    const k = a.kind || 'sticker';
    if (Object.prototype.hasOwnProperty.call(kindCounts, k)) kindCounts[k] += 1;
  });
  const activeKinds = ANNOTATION_KINDS.filter(function (k) { return kindCounts[k] > 0; });
  const kindMeta = {
    note: { icon: '📝', label: tr("annotation.ui.notes", "Notes") },
    highlight: { icon: '🖍', label: tr("annotation.ui.highlights", "Highlights") },
    sticker: { icon: '⭐', label: tr("annotation.ui.stickers", "Stickers") },
    voice: { icon: '🎤', label: tr("annotation.ui.voice", "Voice") },
    draw: { icon: '✏️', label: tr("annotation.ui.drawings", "Drawings") },
  };
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const visible = annotations.filter(function (a) {
    if (!a) return false;
    if (filter === 'teacher' && a.author !== 'teacher') return false;
    if (filter === 'student' && a.author !== 'student') return false;
    if (filter === 'mine' && (isTeacher ? a.author !== 'teacher' : a.author !== 'student')) return false;
    const k = a.kind || 'sticker';
    if (kindFilter !== 'all' && k !== kindFilter) return false;
    if (normalizedQuery) {
      const hay = [
        annotationPreview(a),
        buildStickerTitle(a),
        a.content || '',
        a.text || '',
        a.tag || '',
        k,
      ].join(' ').toLowerCase();
      if (hay.indexOf(normalizedQuery) === -1) return false;
    }
    return true;
  });
  // Sort safely across string ISO dates, numeric timestamps, and reading order.
  visible.sort(function (a, b) {
    if (sortBy === 'reading') {
      const dy = _annoVerticalPos(a) - _annoVerticalPos(b);
      if (dy !== 0 && Number.isFinite(dy)) return dy;
      return _annoCreatedAtMs(a.createdAt) - _annoCreatedAtMs(b.createdAt);
    }
    if (sortBy === 'newest') {
      return _annoCreatedAtMs(b.createdAt) - _annoCreatedAtMs(a.createdAt);
    }
    if ((a.author === 'teacher') !== (b.author === 'teacher')) {
      return a.author === 'teacher' ? -1 : 1;
    }
    const dt = _annoCreatedAtMs(b.createdAt) - _annoCreatedAtMs(a.createdAt);
    if (dt !== 0) return dt;
    return String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
  });
  const studyItems = React.useMemo(function () {
    return annotations.filter(function (a) {
      return a && ((a.kind === 'highlight' && (a.text || '').trim()) || (a.kind === 'note' && (a.content || '').trim()));
    });
  }, [annotations]);
  const studyMarkdown = React.useMemo(function () {
    return _buildStudyGuideMarkdown(studyItems);
  }, [studyItems]);
  const [studyBlobUrl, setStudyBlobUrl] = React.useState('');
  React.useEffect(function () {
    if (!studyItems.length || typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function' || typeof Blob === 'undefined') {
      setStudyBlobUrl('');
      return undefined;
    }
    let url = '';
    try {
      url = URL.createObjectURL(new Blob([studyMarkdown], { type: 'text/markdown;charset=utf-8' }));
      setStudyBlobUrl(url);
    } catch (_) {
      setStudyBlobUrl('');
    }
    return function () {
      if (url) { try { URL.revokeObjectURL(url); } catch (_) {} }
    };
  }, [studyItems.length, studyMarkdown]);
  const strategyBalance = React.useMemo(function () {
    const tagMap = Object.create(null);
    let hlCount = 0;
    let noteCount = 0;
    studyItems.forEach(function (a) {
      if (a.kind === 'highlight') {
        hlCount += 1;
        const label = (typeof a.tag === 'string' && a.tag.trim()) || (HIGHLIGHT_SCHEMES.close_reading.tags[a.color] || 'Highlight');
        tagMap[label] = (tagMap[label] || 0) + 1;
      } else if (a.kind === 'note') {
        noteCount += 1;
      }
    });
    const nudge = hlCount >= 3 && noteCount === 0
      ? tr("annotation.ui.study_nudge_add_note", "Tip: You have several highlights — add a summary or question note in your own words to lock in recall.")
      : studyItems.length >= 2
        ? tr("annotation.ui.study_nudge_self_check", "Use the self-check cards below to test your memory before peeking.")
        : '';
    return { hlCount, noteCount, tags: Object.keys(tagMap).map(function (k) { return { label: k, count: tagMap[k] }; }), nudge };
  }, [studyItems]);
  const handleStudyAction = function (action) {
    if (!action) return;
    if (action === 'copy') {
      (async function () {
        var copied = false;
        try {
          if (typeof window !== 'undefined' && typeof window.alloCopyText === 'function') {
            try { copied = !!(await window.alloCopyText(studyMarkdown)); } catch (_) { copied = false; }
          }
          if (!copied) {
            try {
              if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
                await navigator.clipboard.writeText(studyMarkdown);
                copied = true;
              }
            } catch (_) {}
          }
          if (!copied && typeof document !== 'undefined' && document.body) {
            var ta = document.createElement('textarea');
            ta.value = studyMarkdown;
            ta.setAttribute('readonly', '');
            ta.setAttribute('aria-hidden', 'true');
            ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0;pointer-events:none';
            document.body.appendChild(ta);
            try {
              ta.select();
              copied = !!(typeof document.execCommand === 'function' && document.execCommand('copy'));
            } finally {
              ta.remove();
            }
          }
        } catch (_) { copied = false; }
        if (copied) {
          setStudyStatus(tr("annotation.ui.study_notes_copied", "Study notes copied to clipboard."));
          announceAnnotationMove(tr("annotation.ui.study_notes_copied", "Study notes copied to clipboard."));
        } else {
          setStudyStatus(tr("annotation.ui.study_copy_failed", "Could not copy automatically — use Export study guide instead."));
        }
      })();
      return;
    }
    if (action === 'tts') {
      try {
        const _annoMuted = typeof window !== 'undefined' && (
          (typeof window.__alloIsGlobalMuted === 'function' ? !!window.__alloIsGlobalMuted() : !!(window._alloGlobalMute || window.__alloGlobalMute || window.__alloGlobalMuted))
          || (typeof window.__alloIsTtsOff === 'function' && window.__alloIsTtsOff())
          || (() => { try { return JSON.parse(window.localStorage.getItem('alloflow_ai_config') || '{}').ttsProvider === 'off'; } catch (_) { return false; } })()
        );
        if (_annoMuted) {
          setIsSpeaking(false);
          setStudyStatus(tr("annotation.ui.study_tts_muted", "Read-aloud is muted or turned off in settings."));
          return;
        }
        if (typeof window === 'undefined' || !window.speechSynthesis || typeof window.SpeechSynthesisUtterance !== 'function') {
          setStudyStatus(tr("annotation.ui.study_tts_unavailable", "Read-aloud is not available in this browser."));
          return;
        }
        window.speechSynthesis.cancel();
        const plain = studyItems.map(function (a) {
          return a.kind === 'highlight' ? (a.tag ? a.tag + ': ' : '') + a.text : a.content;
        }).join('. ');
        const utt = new window.SpeechSynthesisUtterance(plain);
        utt.lang = String((typeof document !== 'undefined' && document.documentElement && document.documentElement.lang) || 'en').trim() || 'en';
        if (typeof window.__alloVoiceVolume === 'number' && isFinite(window.__alloVoiceVolume)) utt.volume = Math.max(0, Math.min(1, window.__alloVoiceVolume));
        if (typeof window.__alloPlaybackRate === 'number' && isFinite(window.__alloPlaybackRate)) utt.rate = Math.max(0.5, Math.min(2, window.__alloPlaybackRate));
        utt.onend = function () { setIsSpeaking(false); };
        utt.onerror = function () { setIsSpeaking(false); };
        setIsSpeaking(true);
        setStudyStatus(tr("annotation.ui.study_reading_aloud", "Reading your study notes aloud."));
        window.speechSynthesis.speak(utt);
      } catch (_) {
        setIsSpeaking(false);
      }
      return;
    }
    if (action === 'stop_tts') {
      try { if (typeof window !== 'undefined' && window.speechSynthesis) window.speechSynthesis.cancel(); } catch (_) {}
      setIsSpeaking(false);
      setStudyStatus(tr("annotation.ui.study_read_aloud_stopped", "Read-aloud stopped."));
    }
  };
  const hasSidebarFilters = filter !== 'all' || kindFilter !== 'all' || !!normalizedQuery;
  const resetSidebarFilters = function () {
    setFilter('all');
    setKindFilter('all');
    setSearchQuery('');
  };
  const Pill = function (key, label, count) {
    const active = filter === key;
    return (
      <button
        key={key}
        type="button"
        data-anno-filter-pill="true"
        onClick={function () { setFilter(key); }}
        className={'min-h-6 px-2 py-0.5 rounded-full text-xs font-bold transition-colors motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-indigo-600 ' + (active ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200')}
        aria-pressed={active}
      >
        {label} {count > 0 ? '(' + count + ')' : ''}
      </button>
    );
  };
  const mineCount = isTeacher ? counts.teacher : counts.student;
  return (
    <div
      data-annotation-suite="true"
      data-anno-sidebar="true"
      data-as-end="3" className="fixed top-16 end-3 z-[60] bg-white border border-slate-300 rounded-xl shadow-2xl flex flex-col"
      style={{ width: 300, maxWidth: 'calc(100vw - 1.5rem)', maxHeight: 'calc(100vh - 120px)' }}
      role="region"
      aria-labelledby="annotation-list-title"
      onKeyDown={function (e) {
        if (!e || e.defaultPrevented || e.isComposing || (e.nativeEvent && e.nativeEvent.isComposing) || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
        if (e.key === 'Escape') {
          try { if (e.target && typeof e.target.matches === 'function' && e.target.matches('select:open')) return; } catch (_) {}
          const openDetails = e.target && typeof e.target.closest === 'function' ? e.target.closest('details[open]') : null;
          if (openDetails && e.currentTarget.contains(openDetails)) {
            e.preventDefault();
            e.stopPropagation();
            openDetails.open = false;
            const sum = openDetails.querySelector(':scope > summary');
            if (sum && typeof sum.focus === 'function') sum.focus({ preventScroll: true });
            return;
          }
          e.preventDefault();
          e.stopPropagation();
          if (searchQuery) setSearchQuery('');
          else onClose();
        }
      }}
    >
      <div data-anno-sidebar-header="true" className="flex items-center justify-between gap-2 px-3 py-2 border-b border-slate-200 bg-slate-50 rounded-t-xl">
        <h2 id="annotation-list-title" className="text-xs font-bold text-slate-800">
          <span aria-hidden="true">📋 </span>{tr("annotation.ui.annotations", "Annotations")} <span className="text-slate-600 font-normal">({hasSidebarFilters ? visible.length + '/' + counts.total : counts.total})</span>
        </h2>
        <div data-anno-sidebar-actions="true" onKeyDown={function (e) {
          if (e.defaultPrevented || e.isComposing || (e.nativeEvent && e.nativeEvent.isComposing) || e.keyCode === 229 || e.altKey || e.ctrlKey || e.metaKey) return;
          if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) return;
          const btns = Array.from(e.currentTarget.querySelectorAll('button:not([disabled])')).filter(b => !b.hidden && b.getAttribute('aria-hidden') !== 'true');
          const cur = btns.indexOf(e.target);
          if (cur < 0 || btns.length < 2) return;
          let rtl = false;
          try { rtl = getComputedStyle(e.currentTarget).direction === 'rtl'; } catch (_) { rtl = false; }
          let next = cur;
          if (e.key === 'Home') next = 0;
          else if (e.key === 'End') next = btns.length - 1;
          else if ((e.key === 'ArrowRight' && !rtl) || (e.key === 'ArrowLeft' && rtl)) next = (cur + 1) % btns.length;
          else next = (cur - 1 + btns.length) % btns.length;
          e.preventDefault();
          btns[next] && btns[next].focus();
        }} className="flex items-center gap-1">
          {onImport && (
            <button
              type="button"
              onClick={onImport}
              className="min-h-6 px-2 py-0.5 text-xs font-bold text-slate-700 hover:text-indigo-700 rounded hover:bg-white border border-slate-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600"
              aria-label={tr("annotation.ui.import_annotations_from_a_saved_file", "Import annotations from a saved file")}
              title={tr("annotation.ui.import_annotations_from_a_file_e", "Import annotations from a file (e.g., a student's downloaded annotations)")}
            ><span aria-hidden="true">📂 </span>{tr("annotation.ui.import", "Import")}</button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-6 min-w-6 items-center justify-center p-1 text-slate-700 hover:text-red-700 rounded-full hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600"
            aria-label={tr("annotation.ui.close_annotation_list", "Close annotation list")}
            title={tr("annotation.ui.close", "Close")}
          >{X ? <X size={14} aria-hidden="true" /> : <span aria-hidden="true">✕</span>}</button>
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-1 px-3 py-2 border-b border-slate-200">
        <div className="flex flex-wrap items-center gap-1" role="group" aria-label={tr("annotation.ui.filter_annotations", "Filter annotations")}>
          {Pill('all', 'All', counts.total)}
          {Pill('teacher', 'Teacher', counts.teacher)}
          {isTeacher ? Pill('student', 'Students', counts.student) : Pill('mine', 'Mine', mineCount)}
        </div>
        {annotations.length >= 2 && (
          <select
            data-anno-sidebar-sort="true"
            value={sortBy}
            onChange={function (e) { setSortBy(e.target.value); }}
            aria-label={tr("annotation.ui.sort_annotations", "Sort annotations")}
            className="min-h-6 rounded border border-slate-300 bg-white px-1.5 py-0.5 text-xs font-semibold text-slate-700"
          >
            <option value="author">{tr("annotation.ui.sort_teacher_first", "Teacher first")}</option>
            <option value="reading">{tr("annotation.ui.sort_reading_order", "Reading order")}</option>
            <option value="newest">{tr("annotation.ui.sort_newest", "Newest")}</option>
          </select>
        )}
      </div>
      {activeKinds.length >= 2 && (
        <div className="flex flex-wrap items-center gap-1 px-3 py-1.5 border-b border-slate-200 bg-slate-50/70" role="group" aria-label={tr("annotation.ui.filter_by_annotation_type", "Filter by annotation type")} data-anno-kind-filters="true">
          {activeKinds.map(function (k) {
            const info = kindMeta[k];
            const active = kindFilter === k;
            return (
              <button
                key={k}
                type="button"
                data-anno-kind-filter={k}
                onClick={function () { setKindFilter(active ? 'all' : k); }}
                aria-pressed={active}
                className={'min-h-6 px-2 py-0.5 rounded-full text-xs font-semibold transition-colors motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600 ' + (active ? 'bg-indigo-100 text-indigo-800 border border-indigo-300' : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100')}
              >
                <span aria-hidden="true">{info.icon} </span>{info.label} ({kindCounts[k]})
              </button>
            );
          })}
        </div>
      )}
      {annotations.length >= 4 && (
        <div data-anno-search-bar="true" className="px-3 py-2 border-b border-slate-200 bg-white">
          <div className="relative flex items-center">
            <input
              type="search"
              data-anno-sidebar-search="true"
              value={searchQuery}
              onChange={function (e) { setSearchQuery(e.target.value); }}
              onKeyDown={function (e) {
                if (e.isComposing || (e.nativeEvent && e.nativeEvent.isComposing) || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return;
                if (e.key === 'Escape' && searchQuery) {
                  e.preventDefault();
                  e.stopPropagation();
                  if (e.nativeEvent && typeof e.nativeEvent.stopPropagation === 'function') e.nativeEvent.stopPropagation();
                  setSearchQuery('');
                }
              }}
              placeholder={tr("annotation.ui.find_annotation", "Find annotation…")}
              aria-label={tr("annotation.ui.search_annotations", "Search annotations")}
              className="w-full min-h-11 rounded-lg border border-slate-300 bg-white px-2.5 pe-8 text-xs text-slate-800 placeholder:text-slate-600 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
            />
            {searchQuery && (
              <button
                type="button"
                data-anno-sidebar-search-clear="true"
                onClick={function (e) { var prev = e.currentTarget.previousElementSibling; setSearchQuery(''); try { prev && typeof prev.focus === 'function' && prev.focus(); } catch (_) {} }}
                aria-label={tr("annotation.ui.clear_annotation_search", "Clear annotation search")}
                className="absolute end-1 inline-flex min-h-6 min-w-6 items-center justify-center rounded text-slate-600 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600"
              >
                {X ? <X size={12} aria-hidden="true" /> : <span aria-hidden="true">✕</span>}
              </button>
            )}
          </div>
        </div>
      )}
      {studyItems.length > 0 && (
        <details data-anno-study-drawer="true" className="border-b border-slate-200 bg-indigo-50/40 px-3 py-1.5 text-xs text-slate-800">
          <summary className="min-h-11 content-center cursor-pointer font-bold text-indigo-900 py-0.5">
            {tr("annotation.ui.study_tools_summary", "Study guide & self-check ({v1})", { v1: studyItems.length })}
          </summary>
          <div className="mt-2 space-y-2 pb-1">
            {strategyBalance.tags.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {strategyBalance.tags.map(function (entry) {
                  return <span key={entry.label} data-anno-tag-chip="true" className="rounded-full bg-white border border-indigo-200 px-2 py-0.5 text-xs font-semibold text-indigo-900">{entry.label}: {entry.count}</span>;
                })}
              </div>
            )}
            {strategyBalance.nudge && (
              <p className="text-xs text-slate-700 leading-snug">{strategyBalance.nudge}</p>
            )}
            <div className="space-y-1 max-h-36 overflow-y-auto">
              {studyItems.slice(0, 6).map(function (item, idx) {
                const key = String(item.id != null ? item.id : idx);
                const checked = !!recalledIds[key];
                const promptText = item.kind === 'highlight'
                  ? tr("annotation.ui.recall_highlight_prompt", "Why did you mark {v1}?", { v1: item.tag || tr("annotation.ui.this_passage", "this passage") })
                  : tr("annotation.ui.recall_note_prompt", "Recall your note #{v1}", { v1: idx + 1 });
                const answerText = item.kind === 'highlight' ? item.text : item.content;
                return (
                  <details key={key} data-anno-recall-item={key} className="rounded border border-slate-200 bg-white px-2 py-1">
                    <summary className="min-h-11 content-center cursor-pointer font-semibold text-slate-800">{promptText}</summary>
                    <p className="mt-1 text-xs text-slate-700 break-words">{answerText}</p>
                    <label className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-900 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={function (e) {
                          const nextVal = e.target.checked;
                          setRecalledIds(function (prev) { return Object.assign({}, prev, { [key]: nextVal }); });
                        }}
                      />
                      <span>{tr("annotation.ui.got_it_recall", "Got it")}</span>
                    </label>
                  </details>
                );
              })}
            </div>
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              {studyBlobUrl && (
                <a
                  href={studyBlobUrl}
                  download="study-notes.md"
                  className="inline-flex min-h-6 items-center rounded border border-indigo-300 bg-white px-2 py-0.5 text-xs font-bold text-indigo-800 hover:bg-indigo-50"
                >
                  {tr("annotation.ui.export_study_guide_md", "Export study guide (.md)")}
                </a>
              )}
              <select
                data-anno-study-action="true"
                value=""
                onChange={function (e) { const val = e.target.value; e.target.value = ''; handleStudyAction(val); }}
                aria-label={tr("annotation.ui.study_guide_actions", "Study guide actions")}
                className="min-h-6 rounded border border-slate-300 bg-white px-1.5 py-0.5 text-xs font-semibold text-slate-800"
              >
                <option value="">{tr("annotation.ui.more_study_actions", "More actions…")}</option>
                <option value="copy">{tr("annotation.ui.copy_study_notes", "Copy study notes")}</option>
                {!isSpeaking
                  ? <option value="tts">{tr("annotation.ui.read_notes_aloud", "Read notes aloud")}</option>
                  : <option value="stop_tts">{tr("annotation.ui.stop_reading_aloud", "Stop reading aloud")}</option>}
              </select>
            </div>
            {studyStatus && <p role="status" aria-atomic="true" className="text-xs font-semibold text-indigo-900">{studyStatus}</p>}
          </div>
        </details>
      )}
      <div className="overflow-y-auto flex-1 px-1 py-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-indigo-600" style={{ minHeight: 100 }} role="list" aria-label={tr("annotation.ui.annotations", "Annotations")} tabIndex={0}>
        {visible.length === 0 && (
          <div role="listitem" className="px-3 py-6 text-center text-xs text-slate-600 italic">
            <div>{tr("annotation.ui.no_annotations_match_this_filter", "No annotations match this filter.")}</div>
            {hasSidebarFilters && (
              <button
                type="button"
                data-anno-sidebar-reset="true"
                onClick={resetSidebarFilters}
                className="mt-2 inline-flex min-h-11 items-center justify-center rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-bold not-italic text-indigo-700 hover:bg-indigo-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600"
              >{tr("annotation.ui.reset_filters", "Reset filters")}</button>
            )}
          </div>
        )}
        {visible.map(function (a) {
          const isTeacherAnno = a.author === 'teacher';
          const canDelete = isTeacher || a.author === 'student';
          const title = buildStickerTitle(a);
          return (
            <div
              key={a.id}
              role="listitem"
              data-anno-list-item={isTeacherAnno ? 'teacher' : 'student'}
              className={'group px-2 py-1.5 mb-0.5 rounded-md text-xs transition-colors motion-reduce:transition-none ' + (isTeacherAnno ? 'bg-indigo-50/60 hover:bg-indigo-100 border-s-2 border-indigo-400' : 'bg-amber-50/40 hover:bg-amber-100 border-s-2 border-amber-300')}
            >
              <div className="flex items-start justify-between gap-2">
                <button
                  type="button"
                  data-anno-jump-btn="true"
                  onClick={function () { onFocus(a.id); }}
                  className="min-h-6 flex-1 min-w-0 rounded text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                  aria-label={(tr("annotation.ui.jump_to", "Jump to") + " ") + annotationPreview(a) + (" " + tr("annotation.ui.from", "from") + " ") + title}
                >
                  <div className="font-medium text-slate-800 truncate">{annotationPreview(a)}</div>
                  <div className="text-xs text-slate-600 mt-0.5 truncate">{title || (isTeacherAnno ? tr("annotation.ui.teacher", "Teacher") : tr("annotation.ui.student", "Student"))}</div>
                </button>
                {canDelete && (
                  <button
                    type="button"
                    onClick={function (e) { e.stopPropagation(); onDelete(a.id); }}
                    className="inline-flex min-h-6 min-w-6 items-center justify-center p-0.5 text-slate-700 hover:text-red-700 rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600"
                    aria-label={(tr("annotation.ui.delete", "Delete") + " ") + annotationPreview(a)}
                    title={tr("annotation.ui.delete", "Delete")}
                  >{X ? <X size={12} aria-hidden="true" /> : <span aria-hidden="true">✕</span>}</button>
                )}
              </div>
            </div>
          );
        })}
      </div>
      {/* Pulse keyframe moved to module-level CSS injection (2C). */}
    </div>
  );
}

// Helper: update a single annotation by id with a partial patch. Returns
// the new array (immutable — caller can pass directly to setStickers).
function updateAnnotation(annotations, id, patch) {
  if (!Array.isArray(annotations)) return annotations;
  return annotations.map(function (a) {
    if (!a || a.id !== id) return a;
    return Object.assign({}, a, patch || {});
  });
}

// Helper: remove a single annotation by id.
function removeAnnotation(annotations, id) {
  if (!Array.isArray(annotations)) return annotations;
  return annotations.filter(function (a) { return a && a.id !== id; });
}

// Card highlights use text offsets inside named passages. The rendered DOM can
// split a word into several nodes for Bionic Reading without changing its text.
const CARD_TEXT_FIELD = '$card';
function _isExcludedAnnoTextNode(node, content) {
  for (let el = node && node.parentElement; el && el !== content; el = el.parentElement) {
    const tag = el.tagName;
    if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT') return true;
    if (el.hasAttribute && (el.hasAttribute('data-allo-anno') || el.hasAttribute('data-allo-note-expanded') || el.hasAttribute('data-annotation-suite'))) return true;
  }
  return false;
}
function cardTextIndex(content) {
  const doc = content.ownerDocument;
  const nodes = [], fields = new Map(), parts = [];
  // Identify duplicate field names before indexing so they cannot silently
  // select the wrong element. Text offsets are counted once for the whole card.
  for (const el of content.querySelectorAll('[data-allo-highlight-field]')) {
    const key = el.getAttribute('data-allo-highlight-field');
    if (key && key !== CARD_TEXT_FIELD && key.length <= 160) fields.set(key, fields.has(key) ? null : { el, start: null, end: null });
  }
  const walker = doc.createTreeWalker(content, 4 /* SHOW_TEXT */);
  let node, length = 0;
  while ((node = walker.nextNode())) {
    if (!node.length || _isExcludedAnnoTextNode(node, content)) continue;
    let nearestField = CARD_TEXT_FIELD;
    const end = length + node.length;
    for (let el = node.parentElement; el && el !== content; el = el.parentElement) {
      const key = el.getAttribute('data-allo-highlight-field'), field = fields.get(key);
      if (!field || field.el !== el) continue;
      if (nearestField === CARD_TEXT_FIELD) nearestField = key;
      if (field.start === null) field.start = length;
      field.end = end;
    }
    nodes.push({ node, start: length, end, field: nearestField });
    parts.push(node.data);
    length = end;
  }
  fields.set(CARD_TEXT_FIELD, { start: 0, end: length });
  const offsetAt = (container, offset) => {
    if (container && container.nodeType === 3) {
      const hit = nodes.find(n => n.node === container);
      if (hit) return hit.start + Math.max(0, Math.min(offset, hit.node.length));
    }
    const boundary = doc.createRange();
    boundary.selectNodeContents(content);
    boundary.setEnd(container, offset);
    let acc = 0;
    for (let i = 0; i < nodes.length; i++) {
      const run = nodes[i];
      if (boundary.comparePoint(run.node, run.node.length) <= 0) {
        acc = run.end;
      } else {
        break;
      }
    }
    return acc;
  };
  const endpoint = (offset, endPoint) => {
    const run = nodes.find(n => endPoint ? n.start < offset && offset <= n.end : n.start <= offset && offset < n.end);
    return run ? { field: run.field, offset: offset - fields.get(run.field).start } : null;
  };
  return { text: parts.join(''), nodes, fields, offsetAt, endpoint };
}

function validCardAnchor(anchor) {
  const point = p => p && typeof p.field === 'string' && p.field.length > 0 && p.field.length <= 160 && Number.isInteger(p.offset) && p.offset >= 0 && p.offset <= 200000;
  return anchor && anchor.version === 1 && point(anchor.start) && point(anchor.end) && typeof anchor.quote === 'string' && anchor.quote.length <= 65536 && !!anchor.quote.trim();
}

function captureCardAnchor(content, range, index) {
  if (!content.contains(range.startContainer) || !content.contains(range.endContainer)) return null;
  const first = index.offsetAt(range.startContainer, range.startOffset);
  const last = index.offsetAt(range.endContainer, range.endOffset);
  const anchor = { version: 1, start: index.endpoint(first, false), end: index.endpoint(last, true), quote: index.text.slice(first, last) };
  return validCardAnchor(anchor) ? anchor : null;
}

function anchoredTextOffsets(index, anchor) {
  const first = index.fields.get(anchor.start.field), last = index.fields.get(anchor.end.field);
  if (!first || !last || first.start === null || last.start === null) return null; // Hidden on this face.
  const start = first.start + anchor.start.offset, end = last.start + anchor.end.offset;
  const inFields = (s, e) => s >= first.start && s < first.end && e > last.start && e <= last.end && s < e;
  if (inFields(start, end) && index.text.slice(start, end) === anchor.quote) return { start, end };
  // If text was inserted or its whitespace changed, recover only an unambiguous
  // match in the original fields. Never substitute a different nearby phrase.
  return uniqueCardQuote(index.text, anchor.quote, first.start, last.end, inFields);
}

// A legacy highlight only stored a display label. Count every occurrence,
// including overlapping and whitespace-equivalent matches. Ambiguity leaves
// the existing geometry alone rather than attaching it to an arbitrary word.
function uniqueCardQuote(text, quote, start, end, accepts) {
  if (end <= start || !quote.trim()) return null;
  const canonical = [], rawOffsets = [];
  for (let i = start; i < end; i++) {
    const ch = /\s/u.test(text[i]) ? ' ' : text[i];
    if (ch === ' ' && canonical[canonical.length - 1] === ' ') continue;
    rawOffsets.push(i);
    canonical.push(ch);
  }
  rawOffsets.push(end);
  const haystack = canonical.join(''), needle = quote.replace(/\s+/gu, ' ');
  let result = null;
  for (let i = haystack.indexOf(needle); i >= 0; i = haystack.indexOf(needle, i + 1)) {
    const s = rawOffsets[i], e = rawOffsets[i + needle.length];
    if (accepts && !accepts(s, e)) continue;
    if (result) return null;
    result = { start: s, end: e };
  }
  return result;
}

function cardHighlightRects(host, index, anchor) {
  const selection = anchoredTextOffsets(index, anchor);
  if (!selection) return [];
  const hostBox = host.getBoundingClientRect();
  const left = hostBox.left + host.clientLeft - host.scrollLeft;
  const top = hostBox.top + host.clientTop - host.scrollTop;
  const range = host.ownerDocument.createRange(), boxes = [];
  // Ask for text-node rects only. A Range enclosing inline markup also emits
  // element boxes that can paint a duplicate, darker highlight over the text.
  for (const run of index.nodes) {
    if (run.end <= selection.start) continue;
    if (run.start >= selection.end) break;
    range.setStart(run.node, Math.max(selection.start, run.start) - run.start);
    range.setEnd(run.node, Math.min(selection.end, run.end) - run.start);
    for (const r of range.getClientRects()) {
      if (r.width > 0 && r.height > 0) boxes.push({ x: r.left - left, y: r.top - top, w: r.width, h: r.height });
    }
  }
  boxes.sort((a, b) => Math.abs(a.y - b.y) < 1 ? a.x - b.x : a.y - b.y);
  const lines = [];
  for (const box of boxes) {
    const prev = lines[lines.length - 1];
    if (prev && Math.abs(prev.y - box.y) < 1 && Math.abs(prev.h - box.h) < 1 && box.x <= prev.x + prev.w + 1 && box.x >= prev.x - 1) {
      prev.w = Math.max(prev.w, box.x + box.w - prev.x);
    } else lines.push(box);
  }
  return lines;
}

function recoverableLegacyHighlight(a) {
  // At 500 characters the suite may have truncated its display label, so this
  // is not evidence of the complete original quote. Do not guess from prefixes.
  return a && a.kind === 'highlight' && !a.anchor && typeof a.text === 'string' && a.text.length < 500 && !!a.text.trim() && Array.isArray(a.rects) && a.rects.length > 0;
}
function cardHighlightCandidate(a) {
  return a && a.kind === 'highlight' && (validCardAnchor(a.anchor) || recoverableLegacyHighlight(a));
}
function sameHighlightBounds(oldRects, currentRects) {
  if (!oldRects.length || !currentRects.length) return false;
  const bounds = rects => rects.reduce((b, r) => [Math.min(b[0], r.x), Math.min(b[1], r.y), Math.max(b[2], r.x + r.w), Math.max(b[3], r.y + r.h)], [Infinity, Infinity, -Infinity, -Infinity]);
  const oldBox = bounds(oldRects), nextBox = bounds(currentRects);
  // Legacy rectangles were rounded and measured from the border, so allow
  // a few pixels. A merely nearby word on an incomplete face is insufficient.
  return oldBox.every((edge, i) => Math.abs(edge - nextBox[i]) <= 3);
}
function legacyCardAnchor(content, host, index, a, cache) {
  if (cache.has(a)) return cache.get(a);
  const match = uniqueCardQuote(index.text, a.text, 0, index.text.length);
  if (!match) return null;
  const anchor = { version: 1, start: index.endpoint(match.start, false), end: index.endpoint(match.end, true), quote: index.text.slice(match.start, match.end) };
  if (!validCardAnchor(anchor)) return null;
  const rects = cardHighlightRects(host, index, anchor);
  if (!rects.length) return null;
  if (content.dataset.alloHighlightComplete !== 'true' && !sameHighlightBounds(a.rects, rects)) return null;
  cache.set(a, anchor);
  return anchor;
}

function measureCardHighlights(content, host, annotations, snapshot, recoveryCache) {
  if (!content || !host || !annotations.some(cardHighlightCandidate)) return annotations;
  const index = cardTextIndex(content);
  const measured = annotations.map(a => {
    if (!cardHighlightCandidate(a)) return a;
    const anchor = validCardAnchor(a.anchor) ? a.anchor : legacyCardAnchor(content, host, index, a, recoveryCache);
    if (!anchor) return a;
    const rects = cardHighlightRects(host, index, anchor);
    if (!rects.length && snapshot) return a.anchor ? a : { ...a, anchor }; // Keep the last known export geometry for hidden phrases.
    if (a.anchor === anchor && Array.isArray(a.rects) && a.rects.length === rects.length && rects.every((r, i) => a.rects[i] && ['x', 'y', 'w', 'h'].every(k => Math.abs(a.rects[i][k] - r[k]) < 0.1))) return a;
    return { ...a, anchor, rects };
  });
  return measured.every((a, i) => a === annotations[i]) ? annotations : measured;
}

function useCardHighlightLayout(content, host, annotations, recoveryCache) {
  const [display, setDisplay] = React.useState(null);
  React.useLayoutEffect(() => {
    if (!content || !host || !annotations.some(cardHighlightCandidate)) { setDisplay(null); return; }
    const doc = content.ownerDocument, win = doc.defaultView;
    let disposed = false, frame = 0;
    const measure = () => {
      frame = 0;
      if (!disposed) setDisplay(measureCardHighlights(content, host, annotations, false, recoveryCache));
    };
    const schedule = () => { if (!disposed && !frame) frame = win.requestAnimationFrame(measure); };
    measure();
    const resize = win.ResizeObserver ? new win.ResizeObserver(schedule) : null;
    if (resize) { resize.observe(content); resize.observe(host); }
    const mutations = new win.MutationObserver(schedule);
    mutations.observe(content, { subtree: true, childList: true, characterData: true, attributes: true });
    // Font, spacing and Bionic settings can change on the stage or an ancestor
    // without changing the card's outer dimensions. Exclude the overlay itself.
    for (let el = host; el; el = el.parentElement) mutations.observe(el, { attributes: true, attributeFilter: ['class', 'style', 'dir', 'lang', 'data-awp-reading-theme'] });
    win.addEventListener('resize', schedule);
    content.addEventListener('load', schedule, true); // Images can move text without changing the stage size.
    if (doc.fonts) { doc.fonts.ready.then(schedule); doc.fonts.addEventListener('loadingdone', schedule); }
    return () => {
      disposed = true;
      if (frame) win.cancelAnimationFrame(frame);
      resize?.disconnect(); mutations.disconnect();
      win.removeEventListener('resize', schedule); content.removeEventListener('load', schedule, true);
      doc.fonts?.removeEventListener('loadingdone', schedule);
    };
  }, [content, host, annotations, recoveryCache]);
  return display || annotations;
}

// The whole suite for a surface outside the main resource view (Present &
// Export): the same toolbar, overlay, drawing, voice notes, list and undo, with
// its own tool state. The caller keeps the annotations (`annotations` +
// `onChange`); `layerEl` holds the overlay inside `hostEl`, the element the
// coordinates are measured against.
function Workspace(props) { if (props && typeof props.t === 'function') _alloW2PropT = props.t; 
  const hostEl = props.hostEl || null;
  const layerEl = props.layerEl || hostEl;
  const annotations = Array.isArray(props.annotations) ? props.annotations : [];
  const contentEl = props.contentEl || null;
  const localRecovery = React.useRef(null);
  if (!localRecovery.current) localRecovery.current = new WeakMap();
  const recoveryCache = props.recoveryCache || localRecovery.current;
  const displayAnnotations = useCardHighlightLayout(contentEl, hostEl, annotations, recoveryCache);
  const isTeacher = props.isTeacher !== false;
  const authorName = props.authorName || '';
  _captureHostT(props);
  const tt = typeof props.t === 'function' ? props.t : function (k) { return t(k); };
  const toast = typeof props.onToast === 'function' ? props.onToast : function () {};
  const [mode, setMode] = React.useState('');
  const [stickerType, setStickerType] = React.useState('star');
  const [noteColor, setNoteColor] = React.useState('yellow');
  const [highlightColor, setHighlightColor] = React.useState('yellow');
  const [highlightScheme, setHighlightScheme] = React.useState('close_reading');
  const [noteTemplate, setNoteTemplate] = React.useState('');
  const [drawColor, setDrawColor] = React.useState('red');
  const [drawWidth, setDrawWidth] = React.useState(4);
  const [drawShape, setDrawShape] = React.useState('free');
  const [showList, setShowList] = React.useState(false);
  const [recording, setRecording] = React.useState(null);
  const fallbackHistoryRef = React.useRef(null);
  if (!fallbackHistoryRef.current) fallbackHistoryRef.current = new Map();
  const history = props.historyStore || fallbackHistoryRef.current;
  if (!history.has(props.documentKey)) history.set(props.documentKey, []);
  const undoRef = React.useRef(history.get(props.documentKey));
  const [undoCount, setUndoCount] = React.useState(undoRef.current.length);
  const onChangeRef = React.useRef(props.onChange);
  onChangeRef.current = props.onChange;
  const documentKeyRef = React.useRef(props.documentKey);
  documentKeyRef.current = props.documentKey;
  const prevDocRef = React.useRef({ key: props.documentKey, list: annotations });
  const latest = React.useRef(annotations);
  latest.current = annotations;
  const aliveRef = React.useRef(true);
  const recorderRef = React.useRef(null);
  const requestRef = React.useRef(null);
  const inputRef = React.useRef(null);
  const timersRef = React.useRef({ tick: null, cap: null });
  // The key travels with every update, including asynchronous microphone cleanup.
  const emit = function (next, targetKey) {
    const key = arguments.length > 1 ? targetKey : documentKeyRef.current;
    if (key === documentKeyRef.current) latest.current = next;
    if (typeof onChangeRef.current === 'function') onChangeRef.current(next, key);
  };
  const canEdit = function (a) { return !!a && (isTeacher || a.author === 'student'); };
  const commit = function (next, srMessage) {
    if (next === latest.current || (next.length === latest.current.length && next.every(function (a, i) { return a === latest.current[i]; }))) return;
    undoRef.current.push(latest.current);
    if (undoRef.current.length > 50) undoRef.current.shift();
    setUndoCount(undoRef.current.length);
    emit(next);
    if (srMessage) announceAnnotationMove(srMessage);
  };
  const undo = function () {
    if (recorderRef.current || requestRef.current) { toast(tr('toasts.cancel_active_recording_before_undoing', 'Stop or cancel the recording before undoing.'), 'warning'); return; }
    const prev = undoRef.current.pop();
    setUndoCount(undoRef.current.length);
    if (prev) {
      emit(prev);
      announceAnnotationMove(tr('annotation.ui.undo_complete_sr', 'Undid last annotation change.'));
    }
  };
  const clearTimers = function () {
    if (timersRef.current.tick) clearInterval(timersRef.current.tick);
    if (timersRef.current.cap) clearTimeout(timersRef.current.cap);
    timersRef.current = { tick: null, cap: null };
  };
  const stopTracks = function (stream) { if (stream) stream.getTracks().forEach(function (track) { track.stop(); }); };
  const dropVoice = function (cur) {
    const withoutPending = function (list) { return list.filter(function (a) { return a && a.id !== cur.id; }); };
    const bucket = cur.undoBucket || undoRef.current;
    for (let i = 0; i < bucket.length; i++) bucket[i] = withoutPending(bucket[i]);
    const isSameDoc = !('documentKey' in cur) || documentKeyRef.current === cur.documentKey;
    let restored = null;
    if (isSameDoc) {
      restored = latest.current;
      if (latest.current.some(function (a) { return a && a.id === cur.id; })) {
        restored = withoutPending(latest.current);
        emit(restored, cur.documentKey);
      }
    } else if (prevDocRef.current && prevDocRef.current.key === cur.documentKey && Array.isArray(prevDocRef.current.list)) {
      restored = prevDocRef.current.list;
      if (prevDocRef.current.list.some(function (a) { return a && a.id === cur.id; })) {
        restored = withoutPending(prevDocRef.current.list);
        emit(restored, cur.documentKey);
      }
    }
    if (restored && bucket.length > 0) {
      const top = bucket[bucket.length - 1];
      if (Array.isArray(top) && top.length === restored.length && top.every(function (a, i) { return a === restored[i]; })) {
        bucket.pop();
      }
    }
    if (bucket === undoRef.current && aliveRef.current) setUndoCount(undoRef.current.length);
  };
  const stopVoice = function (cancel) {
    requestRef.current = null; // invalidate a pending permission request, too
    const cur = recorderRef.current;
    clearTimers();
    if (aliveRef.current) setRecording(null);
    if (!cur) return;
    if (cancel) { cur.cancelled = true; dropVoice(cur); recorderRef.current = null; }
    if (!cur.stopping) {
      cur.stopping = true;
      cur.elapsed = Math.min(VOICE_MAX_SECONDS, (Date.now() - cur.started) / 1000);
      try { cur.recorder.stop(); }
      catch (_) { cur.cancelled = true; dropVoice(cur); recorderRef.current = null; }
    }
    stopTracks(cur.stream);
  };
  React.useEffect(function () {
    return function () { stopVoice(true); };
  }, [props.documentKey]);
  React.useEffect(function () {
    const store = props.historyStore || fallbackHistoryRef.current;
    if (!store.has(props.documentKey)) store.set(props.documentKey, []);
    const bucket = store.get(props.documentKey);
    undoRef.current = bucket;
    setUndoCount(bucket.length);
  }, [props.documentKey, props.historyStore]);
  React.useEffect(function () {
    prevDocRef.current = { key: props.documentKey, list: annotations };
  }, [props.documentKey, annotations]);
  const startVoice = async function (placeholder) {
    if (recorderRef.current || requestRef.current) return;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === 'undefined') { toast(tr('errors.microphone_access_denied', 'The microphone is not available.'), 'error'); return; }
    const request = {};
    requestRef.current = request;
    let stream;
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
    catch (_) { if (aliveRef.current && requestRef.current === request) { requestRef.current = null; toast(tr('errors.microphone_access_denied', 'The microphone is not available.'), 'error'); } return; }
    if (!aliveRef.current || requestRef.current !== request) { stopTracks(stream); return; }
    requestRef.current = null;
    let recorder;
    try { recorder = new MediaRecorder(stream); }
    catch (_) { stopTracks(stream); toast(tr('errors.microphone_access_denied', 'The microphone is not available.'), 'error'); return; }
    const cur = { recorder: recorder, stream: stream, chunks: [], id: placeholder.id, started: Date.now(), cancelled: false, stopping: false, documentKey: documentKeyRef.current, undoBucket: undoRef.current };
    recorderRef.current = cur;
    recorder.ondataavailable = function (event) { if (!cur.cancelled && event.data && event.data.size > 0) cur.chunks.push(event.data); };
    recorder.onerror = function () { stopVoice(true); toast(tr('toasts.voice_recording_failed_audio_captured', 'The recording failed: no audio was captured.'), 'error'); };
    recorder.onstop = function () {
      stopTracks(stream);
      if (cur.cancelled || !aliveRef.current || documentKeyRef.current !== cur.documentKey) return;
      const mimeType = recorder.mimeType || (cur.chunks[0] && cur.chunks[0].type) || 'audio/webm';
      const reader = new FileReader();
      reader.onloadend = function () {
        if (cur.cancelled || !aliveRef.current || documentKeyRef.current !== cur.documentKey) return;
        recorderRef.current = null;
        const base64 = String(reader.result || '').split(',')[1];
        if (!base64) { dropVoice(cur); toast(tr('toasts.voice_recording_failed_audio_captured', 'The recording failed: no audio was captured.'), 'error'); return; }
        const payload = { audioBase64: base64, mimeType: mimeType, durationSec: cur.elapsed };
        const next = attachAudioToVoiceNote(latest.current, cur.id, payload);
        if (next && next.error === 'too-large') { dropVoice(cur); toast(tr('toasts.voice_note_too_long_save', 'That voice note is too long to save.'), 'warning'); return; }
        // Undoing later edits must never restore an unplayable pending voice note.
        const bucket = cur.undoBucket || undoRef.current;
        for (let i = 0; i < bucket.length; i++) bucket[i] = attachAudioToVoiceNote(bucket[i], cur.id, payload);
        emit(next, cur.documentKey);
        announceAnnotationMove(tr('annotation.ui.voice_note_saved_sr', 'Voice note saved.'));
      };
      reader.readAsDataURL(new Blob(cur.chunks, { type: mimeType }));
    };
    try { recorder.start(); }
    catch (_) { recorderRef.current = null; stopTracks(stream); toast(tr('errors.microphone_access_denied', 'The microphone is not available.'), 'error'); return; }
    commit(latest.current.concat([placeholder]));
    setRecording({ id: placeholder.id, x: placeholder.x, y: placeholder.y, elapsedSec: 0 });
    timersRef.current.tick = setInterval(function () { setRecording(function (r) { return r ? Object.assign({}, r, { elapsedSec: (Date.now() - cur.started) / 1000 }) : r; }); }, 250);
    timersRef.current.cap = setTimeout(function () { stopVoice(false); }, VOICE_MAX_SECONDS * 1000);
  };
  React.useEffect(function () { aliveRef.current = true; return function () { aliveRef.current = false; stopVoice(true); }; }, []);
  React.useEffect(function () { if (!props.showTools) { setMode(''); setShowList(false); stopVoice(true); } }, [props.showTools]);
  React.useEffect(function () { if (typeof props.onModeChange === 'function') props.onModeChange(mode); }, [mode]);
  const changeMode = function (next) { if (mode === 'voice' && next !== 'voice') stopVoice(true); setMode(next); };
  const importFile = async function (event) {
    const file = event.target.files && event.target.files[0];
    event.target.value = '';
    if (!file) return;
    try {
      if (file.size > 10 * 1024 * 1024) throw new Error('size');
      const payload = JSON.parse(await file.text(), function (k, v) {
        return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;
      });
      if (!aliveRef.current) return;
      const incoming = Array.isArray(payload) ? payload : payload && payload.annotations;
      if (!Array.isArray(incoming) || incoming.length > 1000) throw new Error('shape');
      const point = function (v) { return v && Number.isFinite(v.x) && Number.isFinite(v.y) && Math.abs(v.x) <= 100000 && Math.abs(v.y) <= 100000; };
      const rect = function (v) { return point(v) && Number.isFinite(v.w) && Number.isFinite(v.h) && v.w >= 0 && v.h >= 0 && v.w <= 100000 && v.h <= 100000; };
      const clean = incoming.filter(function (a) {
        if (!a || typeof a !== 'object' || Array.isArray(a)) return false;
        const kind = a.kind || (STICKER_TYPES.includes(a.type) ? 'sticker' : '');
        if (!ANNOTATION_KINDS.includes(kind)) return false;
        if (['content', 'text', 'authorName', 'color', 'tag'].some(function (name) { return a[name] != null && typeof a[name] !== 'string'; })) return false;
        if (kind === 'highlight') return Array.isArray(a.rects) && (a.rects.length > 0 || validCardAnchor(a.anchor)) && a.rects.length <= 1000 && a.rects.every(rect);
        if (!point(a)) return false;
        if (kind === 'sticker') return STICKER_TYPES.includes(a.type);
        if (kind === 'voice') return !a.pending && typeof a.audioBase64 === 'string' && a.audioBase64.length <= VOICE_MAX_BYTES && /^[A-Za-z0-9+/=]+$/.test(a.audioBase64) && /^audio\/[a-z0-9.+-]+(?:;codecs=[a-z0-9., -]+)?$/i.test(a.mimeType || 'audio/webm');
        if (kind === 'draw') return rect(a) && DRAW_SHAPES.includes(a.shape || 'free') && a.shape !== 'erase' && Number.isFinite(a.width) && a.width > 0 && a.width <= 100 && ((a.shape || 'free') === 'free' ? Array.isArray(a.points) && a.points.length >= 2 && a.points.length <= 20000 && a.points.every(point) : point(a.start) && point(a.end));
        return true;
      });
      if (incoming.length && !clean.length) throw new Error('shape');
      const result = importAnnotations(latest.current, { docTitle: typeof payload.docTitle === 'string' ? payload.docTitle : '', annotations: clean }, isTeacher ? {} : { forceAuthor: 'student', forceAuthorName: authorName });
      if (result.error) throw new Error(result.error);
      commit(result.list, tr('annotation.ui.imported_annotations_sr', 'Imported {v1} annotations.', { v1: result.added }));
    } catch (_) { if (aliveRef.current) toast(tr('annotation.import_error', 'Choose a saved annotations JSON file under 10 MB.'), 'error'); }
  };
  const saveAnnotations = function () {
    let url;
    try {
      const visible = measureCardHighlights(contentEl, hostEl, latest.current, true, recoveryCache);
      const payload = { docTitle: props.title || String(props.documentKey || 'Card'), documentKey: props.documentKey, annotations: visible.filter(function (a) { return a && !a.pending; }) };
      if (typeof props.onExport === 'function') { props.onExport(payload); return; }
      const slug = String(props.title || props.documentKey || 'card').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'card';
      url = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' }));
      const link = document.createElement('a'); link.href = url; link.download = slug + '-annotations.json';
      document.body.appendChild(link);
      try { link.click(); } finally { link.remove(); setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 1500); }
    } catch (_) { if (url) URL.revokeObjectURL(url); toast(tr('toasts.could_not_save_annotations', 'Could not save annotations. Try a different browser.'), 'error'); }
  };
  // Clicks place stickers, notes and voice notes; finished selections highlight;
  // Alt+Shift+H (highlight selection) and Alt+Shift+N (drop note) support full
  // keyboard annotation without requiring a pointer.
  React.useEffect(function () {
    if (!hostEl) return undefined;
    const opts = { isTeacher: isTeacher, authorName: authorName };
    const activeSchemeObj = _ownAnno(HIGHLIGHT_SCHEMES, highlightScheme) || HIGHLIGHT_SCHEMES.close_reading;
    const activeHighlightTag = activeSchemeObj && activeSchemeObj.tags ? activeSchemeObj.tags[highlightColor] : '';
    const commitSelectionHighlight = function () {
      const selection = window.getSelection && window.getSelection();
      if (!selection || selection.isCollapsed) return false;
      const next = createHighlightFromSelection(hostEl, selection, Object.assign({ color: highlightColor, tag: activeHighlightTag || undefined }, opts));
      if (!next) return false;
      if (contentEl) {
        const index = cardTextIndex(contentEl);
        const anchor = captureCardAnchor(contentEl, selection.getRangeAt(0), index);
        if (!anchor) return false;
        next.anchor = anchor;
        next.rects = cardHighlightRects(hostEl, index, anchor);
        if (!next.rects.length) return false;
      }
      commit(latest.current.concat([next]), tr('annotation.ui.highlight_added_sr', 'Highlight added.'));
      try { selection.removeAllRanges(); } catch (_) {}
      return true;
    };
    const click = function (event) {
      if (!mode || mode === 'draw' || mode === 'highlight') return;
      if (event.target && event.target.closest && event.target.closest('button,input,textarea,select,a,[contenteditable],audio,[data-allo-note-expanded]')) return;
      if (layerEl && layerEl !== hostEl && layerEl.contains(event.target)) return;
      let next = null;
      if (mode === 'sticker') next = createStickerFromClick(hostEl, event, Object.assign({ stickerType: stickerType }, opts));
      else if (mode === 'note') next = createNoteFromClick(hostEl, event, Object.assign({ color: noteColor, templateContent: noteTemplate || undefined }, opts));
      else if (mode === 'voice') {
        if (recorderRef.current) return;
        const placeholder = createVoicePlaceholder(hostEl, event, opts);
        if (placeholder) startVoice(placeholder);
        return;
      }
      if (next) commit(latest.current.concat([next]), mode === 'note' ? tr('annotation.ui.note_added_sr', 'Note added.') : tr('annotation.ui.sticker_added_sr', 'Sticker added.'));
    };
    const pointerUp = function () {
      if (mode !== 'highlight') return;
      commitSelectionHighlight();
    };
    const keyUp = function (event) {
      if (mode !== 'highlight') return;
      // Wait for Shift release while extending a Shift+Arrow selection so
      // keyboard users can select full words/sentences instead of 1 char!
      if (event && event.shiftKey && event.key !== 'Shift') return;
      commitSelectionHighlight();
    };
    const keyDown = function (event) {
      if (!props.showTools || !event || event.isComposing || event.keyCode === 229) return;
      if (!event.altKey || !event.shiftKey || event.ctrlKey || event.metaKey) return;
      const target = event.target;
      if (target && target.closest && target.closest('input,textarea,select,[contenteditable]')) return;
      const k = String(event.key || '').toLowerCase();
      if (k === 'h') {
        if (commitSelectionHighlight()) {
          event.preventDefault();
          event.stopPropagation();
        }
      } else if (k === 'n') {
        event.preventDefault();
        event.stopPropagation();
        const hostRect = hostEl.getBoundingClientRect();
        let x = Math.max(24, (hostEl.clientWidth || 240) / 2) + (hostEl.scrollLeft || 0);
        let y = 40 + (hostEl.scrollTop || 0);
        try {
          const sel = window.getSelection && window.getSelection();
          if (sel && sel.rangeCount > 0) {
            const box = sel.getRangeAt(0).getBoundingClientRect();
            if (box && (box.width > 0 || box.height > 0)) {
              x = Math.max(16, box.left - hostRect.left + (hostEl.scrollLeft || 0));
              y = Math.max(16, box.top - hostRect.top + (hostEl.scrollTop || 0));
            }
          }
        } catch (_) {}
        const created = {
          id: nextAnnotationId(),
          kind: 'note',
          x: x,
          y: y,
          content: typeof noteTemplate === 'string' && noteTemplate ? noteTemplate : '',
          color: _ownAnno(NOTE_COLORS, noteColor) ? noteColor : 'yellow',
          author: isTeacher ? 'teacher' : 'student',
          authorName: !isTeacher ? (authorName || '') : '',
          createdAt: new Date().toISOString(),
        };
        commit(latest.current.concat([created]), tr('annotation.ui.note_added_sr', 'Note added.'));
      }
    };
    hostEl.addEventListener('click', click);
    hostEl.addEventListener('pointerup', pointerUp);
    hostEl.addEventListener('keyup', keyUp);
    hostEl.addEventListener('keydown', keyDown);
    return function () {
      hostEl.removeEventListener('click', click);
      hostEl.removeEventListener('pointerup', pointerUp);
      hostEl.removeEventListener('keyup', keyUp);
      hostEl.removeEventListener('keydown', keyDown);
    };
  }, [hostEl, layerEl, contentEl, props.showTools, mode, stickerType, noteColor, noteTemplate, highlightColor, highlightScheme, isTeacher, authorName]);
  const ReactDOMRef = window.ReactDOM;
  const portal = function (node, target) { return target && ReactDOMRef && ReactDOMRef.createPortal ? ReactDOMRef.createPortal(node, target) : null; };
  const remove = function (id) { const item = latest.current.find(function (a) { return a && a.id === id; }); if (canEdit(item)) { if (recorderRef.current && recorderRef.current.id === id) stopVoice(true); else commit(removeAnnotation(latest.current, id), tr('annotation.ui.annotation_deleted_sr', 'Annotation deleted.')); } };
  const total = annotations.length;
  return (
    <React.Fragment>
      {props.showTools && (
        <div data-annotation-suite="true" data-allo-anno-workspace className="flex flex-wrap items-center gap-1">
          <Toolbar mode={mode} stickerType={stickerType} noteColor={noteColor} highlightColor={highlightColor} highlightScheme={highlightScheme} noteTemplate={noteTemplate}
            drawColor={drawColor} drawWidth={drawWidth} drawShape={drawShape} isTeacher={isTeacher}
            onSetMode={changeMode} onPickType={setStickerType} onPickNoteColor={setNoteColor} onPickHighlightColor={setHighlightColor} onPickHighlightScheme={setHighlightScheme}
            onPickTemplate={setNoteTemplate} onPickDrawColor={setDrawColor} onPickDrawWidth={setDrawWidth} onPickDrawShape={setDrawShape}
            onClear={function () { stopVoice(true); commit(latest.current.filter(function (a) { return !canEdit(a); }), tr('annotation.ui.annotations_cleared_sr', 'Cleared annotations.')); }} t={tt} />
          <button type="button" data-allo-undo-btn="true" onClick={undoCount ? undo : undefined} disabled={!undoCount}
            className={'min-h-11 min-w-11 py-2 rounded-full flex items-center justify-center gap-1 text-xs font-bold px-2.5 ' + (undoCount ? 'text-slate-700 hover:bg-slate-100' : 'text-slate-600 cursor-not-allowed')}
            aria-label={tr('annotation.undo_aria', 'Undo last annotation')}>{tr('annotation.undo_button', '↩ Undo')}</button>
          <button type="button" data-anno-toolbar-btn="true" aria-pressed={showList} onClick={function () { setShowList(function (v) { return !v; }); }}
            className={'min-h-11 min-w-11 py-2 rounded-full flex items-center justify-center gap-1 text-xs font-bold px-2.5 ' + (showList ? 'bg-slate-200 text-slate-800' : 'text-slate-700 hover:bg-slate-100')}
            aria-label={tr('annotation.toggle_list_aria', 'Toggle annotation list')}>
            {tr('annotation.list_button', '📋 List')}
            {total > 0 && <span data-anno-count-badge="true" className="ms-0.5 bg-indigo-600 text-white text-xs font-bold rounded-full px-1.5 py-0.5 leading-none">{total}</span>}
          </button>
          <button type="button" onClick={saveAnnotations} className="min-h-11 min-w-11 px-3 py-2 text-xs font-bold text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 rounded inline-flex items-center justify-center" aria-label={tr('annotation.save_aria', 'Save annotations')}>{tr('annotation.save_button', 'Save annotations')}</button>
          <button type="button" onClick={function () { if (inputRef.current) inputRef.current.click(); }} className="min-h-11 min-w-11 px-3 py-2 text-xs font-bold text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 rounded inline-flex items-center justify-center" aria-label={tr('annotation.import_aria', 'Import annotations')}>{tr('annotation.import_button', 'Import')}</button>
          <input ref={inputRef} type="file" accept=".json,application/json" hidden onChange={importFile} aria-label={tr('annotation.import_aria', 'Import annotations')} />
        </div>
      )}
      {portal(
        <React.Fragment>
          <Overlay annotations={displayAnnotations} mode={mode} isTeacher={isTeacher} onSafetyFlag={props.onSafetyFlag} t={tt}
            onMove={function (id, x, y) { if (canEdit(latest.current.find(function (a) { return a && a.id === id; }))) commit(updateAnnotation(latest.current, id, { x: Math.max(0, x), y: Math.max(0, y) })); }}
            onNoteChange={function (id, patch) { if (canEdit(latest.current.find(function (a) { return a && a.id === id; }))) commit(updateAnnotation(latest.current, id, patch)); }}
            onNoteDelete={remove} onHighlightDelete={remove} onVoiceDelete={remove} onDrawDelete={remove} />
          {mode === 'draw' && (
            <DrawingCapture active={true} color={drawColor} width={drawWidth} shape={drawShape} annotations={displayAnnotations} isTeacher={isTeacher}
              onCommit={function (stroke) { const next = createDrawingFromStroke(stroke, { isTeacher: isTeacher, authorName: authorName }); if (next) commit(latest.current.concat([next]), tr('annotation.ui.drawing_added_sr', 'Drawing added.')); }}
              onErase={remove} />
          )}
          {recording && <RecordingOverlay x={recording.x} y={recording.y} elapsedSec={recording.elapsedSec} onStop={function () { stopVoice(false); }} onCancel={function () { stopVoice(true); }} />}
        </React.Fragment>,
        layerEl
      )}
      {showList && portal(
        <Sidebar annotations={annotations} isTeacher={isTeacher} t={tt} onClose={function () { setShowList(false); }}
          onFocus={function (id) { const target = displayAnnotations.find(function (a) { return a && a.id === id; }); if (target && hostEl && (target.kind !== 'highlight' || target.rects?.length)) focusAnnotation(hostEl, target); }}
          onImport={function () { if (inputRef.current) inputRef.current.click(); }} onDelete={remove} />,
        props.sidebarEl || layerEl
      )}
    </React.Fragment>
  );
}

// Mounts a Workspace from code that is not React (the word presenter).
// Returns { update(patch), snapshotAnnotations(), destroy() }, or null when React is unavailable.
function mountWorkspace(container, options) {
  const RD = window.ReactDOM;
  if (!container || !RD || !window.React) return null;
  const root = RD.createRoot ? RD.createRoot(container) : null;
  let current = Object.assign({}, options || {});
  const historyStore = new Map();
  const cardRecoveries = new Map();
  const recoveryForCard = () => {
    if (!cardRecoveries.has(current.documentKey)) cardRecoveries.set(current.documentKey, new WeakMap());
    return cardRecoveries.get(current.documentKey);
  };
  let destroyed = false;
  const render = function (synchronous) {
    if (destroyed) return;
    const element = React.createElement(Workspace, Object.assign({}, current, { key: String(current.documentKey || ''), historyStore: historyStore, recoveryCache: recoveryForCard() }));
    if (root && synchronous && RD.flushSync) RD.flushSync(function () { root.render(element); });
    else if (root) root.render(element); else RD.render(element, container);
  };
  render();
  return {
    snapshotAnnotations: function () { return measureCardHighlights(current.contentEl, current.hostEl, Array.isArray(current.annotations) ? current.annotations : [], true, recoveryForCard()); },
    update: function (patch) { const next = Object.assign({}, current, patch || {}); const boundary = next.documentKey !== current.documentKey || (current.showTools && !next.showTools); current = next; render(boundary); },
    destroy: function () { if (destroyed) return; destroyed = true; try { if (root) root.unmount(); else RD.unmountComponentAtNode(container); } catch (_) {} historyStore.clear(); cardRecoveries.clear(); },
  };
}

// Module surface area. Phase 3b will add: createHighlightFromSelection,
// HighlightOverlay. Phase 4 will add: renderAnnotationToHTML(annotation),
// serializeForExport(annotations) for the doc_pipeline.
window.AlloModules = window.AlloModules || {};
// The host owns annotation state, sidebar permissions and recording lifecycle.
function WorkspaceLayers({
  annotations, mode, isTeacher, onSafetyFlag, setAnnotations,
  color, width, shape, authorName, playSound, recording, onStop, onCancel,
  showSidebar, onClose, onImport, contentAreaRef, onSidebarDelete,
}) {
  const remove = id => setAnnotations(prev => removeAnnotation(prev, id));
  const update = (id, patch) => setAnnotations(prev => updateAnnotation(prev, id, patch));
  const commit = stroke => {
    const next = createDrawingFromStroke(stroke, { isTeacher, authorName });
    if (!next) return;
    setAnnotations(prev => [...prev, next]);
    playSound('click');
  };
  const focus = id => {
    const target = (annotations || []).find(a => a && a.id === id);
    if (target && contentAreaRef.current) focusAnnotation(contentAreaRef.current, target);
  };
  return (
    <>
      <Overlay annotations={annotations} mode={mode} isTeacher={isTeacher} onSafetyFlag={onSafetyFlag}
        onMove={(id, x, y) => update(id, { x: Math.max(0, x), y: Math.max(0, y) })}
        onNoteChange={update} onNoteDelete={remove} onHighlightDelete={remove}
        onVoiceDelete={remove} onDrawDelete={remove} />
      {mode === 'draw' && <DrawingCapture active color={color} width={width} shape={shape}
        annotations={annotations} isTeacher={isTeacher} onCommit={commit} onErase={remove} />}
      {recording && <RecordingOverlay x={recording.x} y={recording.y}
        elapsedSec={recording.elapsedSec} onStop={onStop} onCancel={onCancel} />}
      {showSidebar && <Sidebar annotations={annotations} isTeacher={isTeacher}
        onClose={onClose} onImport={onImport} onFocus={focus} onDelete={onSidebarDelete} />}
    </>
  );
}

window.AlloModules.AnnotationSuite = {
  WorkspaceLayers,
  InquiryBridge: window.AlloFlowAnnotationInquiryBridge || null,
  STICKER_ICONS: STICKER_ICONS,
  STICKER_TYPES: STICKER_TYPES,
  ANNOTATION_KINDS: ANNOTATION_KINDS,
  NOTE_COLORS: NOTE_COLORS,
  NOTE_COLOR_KEYS: NOTE_COLOR_KEYS,
  HIGHLIGHT_COLORS: HIGHLIGHT_COLORS,
  HIGHLIGHT_COLOR_KEYS: HIGHLIGHT_COLOR_KEYS,
  HIGHLIGHT_SCHEMES: HIGHLIGHT_SCHEMES,
  HIGHLIGHT_SCHEME_KEYS: HIGHLIGHT_SCHEME_KEYS,
  DRAW_COLORS: DRAW_COLORS,
  DRAW_COLOR_KEYS: DRAW_COLOR_KEYS,
  DRAW_WIDTHS: DRAW_WIDTHS,
  DRAW_SHAPES: DRAW_SHAPES,
  DRAW_SHAPE_LABELS: DRAW_SHAPE_LABELS,
  DRAW_SHAPE_ICONS: DRAW_SHAPE_ICONS,
  ERASER_RADIUS: ERASER_RADIUS,
  TEACHER_NOTE_TEMPLATES: TEACHER_NOTE_TEMPLATES,
  STUDENT_NOTE_TEMPLATES: STUDENT_NOTE_TEMPLATES,
  VOICE_MAX_SECONDS: VOICE_MAX_SECONDS,
  VOICE_MAX_BYTES: VOICE_MAX_BYTES,
  StickerNode: StickerNode,
  NoteBubble: NoteBubble,
  HighlightOverlay: HighlightOverlay,
  VoiceNoteBubble: VoiceNoteBubble,
  RecordingOverlay: RecordingOverlay,
  DrawingOverlay: DrawingOverlay,
  DrawingCapture: DrawingCapture,
  Overlay: Overlay,
  Toolbar: Toolbar,
  Sidebar: Sidebar,
  Workspace: Workspace,
  mountWorkspace: mountWorkspace,
  createStickerFromClick: createStickerFromClick,
  createNoteFromClick: createNoteFromClick,
  createHighlightFromSelection: createHighlightFromSelection,
  createVoicePlaceholder: createVoicePlaceholder,
  createDrawingFromStroke: createDrawingFromStroke,
  attachAudioToVoiceNote: attachAudioToVoiceNote,
  importAnnotations: importAnnotations,
  updateAnnotation: updateAnnotation,
  removeAnnotation: removeAnnotation,
  buildStickerTitle: buildStickerTitle,
  migrateLegacyShape: migrateLegacyShape,
  focusAnnotation: focusAnnotation,
  countByAuthor: countByAuthor,
  annotationPreview: annotationPreview,
  serializeForStudentPersistence: serializeForStudentPersistence,
};
