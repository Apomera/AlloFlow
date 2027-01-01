/**
 * AlloFlow Directions Result View
 *
 * Presentation-only renderer for a prepared assignment-directions result.
 * The host owns normalization, objective evaluation, student-safety filtering,
 * markdown rendering/sanitization, persistence, history, and navigation. Only
 * bounded display records and semantic ID callbacks cross this boundary.
 */

const directionsResultNoop = () => undefined;

function directionsResultText(value, fallback, maxLength) {
  if (typeof value !== 'string') return fallback;
  const text = value.trim();
  if (!text) return fallback;
  return text.slice(0, maxLength || 240);
}

function directionsResultTranslation(t, key, fallback, params, maxLength) {
  if (typeof t === 'function') {
    try {
      const translated = t(key, params);
      if (translated && translated !== key) return directionsResultText(translated, fallback, maxLength);
    } catch (_) {}
  }
  return fallback;
}

function directionsResultColor(value, fallback) {
  return typeof value === 'string' && /^#[0-9a-f]{3,8}$/i.test(value)
    ? value
    : fallback;
}

function directionsResultShape(shape, x, y, radius) {
  const points = values => values
    .map(point => point[0].toFixed(1) + ',' + point[1].toFixed(1))
    .join(' ');

  switch (shape) {
    case 'square':
      return {
        tag: 'rect',
        attrs: {
          x: x - radius,
          y: y - radius,
          width: radius * 2,
          height: radius * 2,
          rx: radius * 0.34,
        },
      };
    case 'capsule':
      return {
        tag: 'rect',
        attrs: {
          x: x - radius * 1.32,
          y: y - radius * 0.82,
          width: radius * 2.64,
          height: radius * 1.64,
          rx: radius * 0.82,
        },
      };
    case 'diamond':
      return {
        tag: 'polygon',
        attrs: {
          points: points([
            [x, y - radius * 1.24],
            [x + radius * 1.24, y],
            [x, y + radius * 1.24],
            [x - radius * 1.24, y],
          ]),
        },
      };
    case 'hex':
      return {
        tag: 'polygon',
        attrs: {
          points: points([0, 1, 2, 3, 4, 5].map(index => [
            x + radius * 1.12 * Math.sin(Math.PI * index / 3),
            y - radius * 1.12 * Math.cos(Math.PI * index / 3),
          ])),
        },
      };
    case 'hexflat':
      return {
        tag: 'polygon',
        attrs: {
          points: points([0, 1, 2, 3, 4, 5].map(index => [
            x + radius * 1.12 * Math.cos(Math.PI * index / 3),
            y + radius * 1.12 * Math.sin(Math.PI * index / 3),
          ])),
        },
      };
    case 'scroll':
      return {
        tag: 'path',
        attrs: {
          d: 'M ' + (x - radius * 0.92) + ' ' + (y - radius * 1.1)
            + ' h ' + (radius * 1.84)
            + ' v ' + (radius * 1.7)
            + ' q ' + (-radius * 0.92) + ' ' + (radius * 0.62)
            + ' ' + (-radius * 1.84) + ' 0 Z',
        },
      };
    default:
      return { tag: 'circle', attrs: { cx: x, cy: y, r: radius } };
  }
}

const DIRECTIONS_RESULT_A11Y_CSS_ID = 'allo-directions-result-a11y-css';
function _ensureDirectionsResultA11yCss() {
  if (typeof document === 'undefined' || !document.head || typeof document.getElementById !== 'function' || typeof document.createElement !== 'function') return;
  if (document.getElementById(DIRECTIONS_RESULT_A11Y_CSS_ID)) return;
  const style = document.createElement('style');
  style.id = DIRECTIONS_RESULT_A11Y_CSS_ID;
  style.textContent = [
    '[data-directions-heading] h1, [data-directions-station-links] { overflow-wrap: anywhere; }',
    '[data-directions-actions] button { flex: 1 1 5.25rem; min-width: 0; max-width: 100%; white-space: normal; overflow-wrap: anywhere; }',
    '[data-directions-start] { overflow-wrap: anywhere; }',
    '[data-directions-compact] h1 { text-wrap: balance; }',
    '[data-directions-start] :is(button, label, input) { scroll-margin-block: 5rem 7rem; }',
    '[data-directions-start] button { min-width: 0; max-width: 100%; white-space: normal; }',
    '@media screen and (max-width: 420px) {',
    '  [data-directions-compact] { padding: .5rem; }',
    '  [data-directions-compact] > div { padding: .75rem; }',
    '  [data-directions-compact] [data-directions-actions] button { flex-basis: 4.5rem; padding-inline: .25rem; }',
    '  [data-directions-start] button { padding-inline: .5rem; }',
    '}',
    '@media screen and (max-width: 350px) {',
    '  [data-directions-start] [data-start-task] { padding-inline: .5rem; }',
    '  [data-directions-start] button { padding-inline: .375rem; }',
    '}',
    '[data-directions-station-links] :where(li, button, [data-station-title]) { min-width: 0; max-width: 100%; white-space: normal; overflow-wrap: anywhere; }',
    '[data-directions-station-links] button > svg:dir(rtl), [data-directions-goal-jump] > span:dir(rtl) { transform:scaleX(-1); }',
    '[data-directions-station-links] button :where(svg, [aria-hidden="true"]) { flex-shrink: 0; }',
    '[data-directions-result="true"] :where(button, a, summary, input, select, textarea, label, [role="button"]) { touch-action: manipulation; box-sizing: border-box; }',
    '[data-directions-result="true"] :where(button, a, summary, input, select, textarea, [role="button"], [tabindex]):focus-visible { outline: 3px solid #4338ca; outline-offset: 2px; }',
    ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-directions-result="true"]:not(:where(.allo-rt-light *)) :focus-visible { outline: 3px solid #fbbf24 !important; outline-offset: 2px !important; }',
    '.theme-contrast [data-directions-result="true"] :focus-visible, [data-reading-theme="highContrast"] [data-directions-result="true"] :focus-visible { outline: 3px solid #ffff00 !important; outline-offset: 2px !important; }',
    '@media screen {',
    '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-directions-result="true"] :where(div, section, p)[class*="bg-"]:not([data-directions-progress-bar="true"] > div) { background-color: var(--allo-rt-surface-raised, #fffaf5) !important; background-image: none !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }',
    '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-directions-result="true"] :where([data-quest-map-card="true"], span[class*="bg-"]:not([class*="bg-indigo-600"])) { background-color: var(--allo-rt-surface-muted, #f6dcc9) !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }',
    '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-directions-result="true"] [data-directions-progress-bar="true"] { background-color: var(--allo-rt-surface-muted, #f6dcc9) !important; border: 1px solid var(--allo-rt-border, #a85b2f) !important; }',
    '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-directions-result="true"] [data-directions-progress-bar="true"] > div { background-color: var(--allo-rt-link, #1e4ed2) !important; }',
    '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-directions-result="true"] :where(h1, h2, h3, h4, p, span, strong, li, label, summary, div) { color: var(--allo-rt-fg, #432714) !important; }',
    '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-directions-result="true"] [data-quest-map-card="true"] svg text:is(.text-slate-600, .text-amber-800) { color: var(--allo-rt-fg, #432714) !important; }',
    '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-directions-result="true"] [data-quest-goal-pill="todo"] { fill: var(--allo-rt-control, #fffaf5) !important; stroke: var(--allo-rt-border, #a85b2f) !important; }',
    '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-directions-result="true"] [data-quest-goal-text="todo"] { fill: var(--allo-rt-fg, #432714) !important; }',
    '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-directions-result="true"] [data-quest-goal-pill="done"] { fill: var(--allo-rt-fg, #432714) !important; stroke: var(--allo-rt-fg, #432714) !important; }',
    '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-directions-result="true"] [data-quest-goal-text="done"] { fill: var(--allo-rt-surface-raised, #fffaf5) !important; }',
    '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-directions-result="true"] :where(button, summary) { background-color: var(--allo-rt-control, #fffaf5) !important; background-image: none !important; border: 1px solid var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }',
    '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-directions-result="true"] button:is([aria-pressed="true"]:not([aria-label*="Choose"]), [class*="bg-amber-500"], [class*="bg-indigo-600"], [class*="bg-indigo-700"]):not(:disabled) { background-color: var(--allo-rt-link, #1e4ed2) !important; border-color: var(--allo-rt-link, #1e4ed2) !important; color: #ffffff !important; }',
    '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-directions-result="true"] button:is([aria-pressed="true"]:not([aria-label*="Choose"]), [class*="bg-amber-500"], [class*="bg-indigo-600"], [class*="bg-indigo-700"]):not(:disabled) :where(span, svg) { color: inherit !important; }',
    '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-directions-result="true"] span[class*="bg-indigo-600"][class*="bg-indigo-600"] { background-color: var(--allo-rt-link, #1e4ed2) !important; color: #ffffff !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-directions-result="true"][data-directions-result="true"]:not(:where(.allo-rt-light *)) { color-scheme: dark; color: #f1f5f9; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-directions-result="true"][data-directions-result="true"]:not(:where(.allo-rt-light *)) :where(div, section, p)[class*="bg-"]:not([data-directions-progress-bar="true"] > div) { background-color: #1e293b !important; background-image: none !important; border-color: #475569 !important; color: #f1f5f9 !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-directions-result="true"][data-directions-result="true"]:not(:where(.allo-rt-light *)) :where([data-quest-map-card="true"], span[class*="bg-"]:not([class*="bg-indigo-600"])) { background-color: #0f172a !important; border-color: #64748b !important; color: #f1f5f9 !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-directions-result="true"][data-directions-result="true"]:not(:where(.allo-rt-light *)) [data-directions-progress-bar="true"] { background-color: #0f172a !important; border: 1px solid #475569 !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-directions-result="true"][data-directions-result="true"]:not(:where(.allo-rt-light *)) :where(h1, h2, h3, h4, p, span, strong, li, label, summary, div) { color: #f1f5f9 !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-directions-result="true"][data-directions-result="true"]:not(:where(.allo-rt-light *)) :where(.text-amber-700, .text-amber-800, .text-amber-900) { color: #fde68a !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-directions-result="true"][data-directions-result="true"]:not(:where(.allo-rt-light *)) :where(.text-indigo-700, .text-indigo-800, .text-indigo-900) { color: #c7d2fe !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-directions-result="true"][data-directions-result="true"]:not(:where(.allo-rt-light *)) :where(.text-emerald-700, .text-emerald-800, .text-emerald-900) { color: #a7f3d0 !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-directions-result="true"][data-directions-result="true"]:not(:where(.allo-rt-light *)) [data-quest-map-card="true"] svg text.text-slate-600 { color: #e2e8f0 !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-directions-result="true"][data-directions-result="true"]:not(:where(.allo-rt-light *)) [data-quest-map-card="true"] svg text.text-amber-800 { color: #fde68a !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-directions-result="true"][data-directions-result="true"]:not(:where(.allo-rt-light *)) [data-quest-goal-pill="todo"] { fill: #1e293b !important; stroke: #64748b !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-directions-result="true"][data-directions-result="true"]:not(:where(.allo-rt-light *)) [data-quest-goal-text="todo"] { fill: #f1f5f9 !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-directions-result="true"][data-directions-result="true"]:not(:where(.allo-rt-light *)) [data-quest-goal-pill="done"] { fill: #064e3b !important; stroke: #34d399 !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-directions-result="true"][data-directions-result="true"]:not(:where(.allo-rt-light *)) [data-quest-goal-text="done"] { fill: #a7f3d0 !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-directions-result="true"][data-directions-result="true"]:not(:where(.allo-rt-light *)) :where(button, summary) { background-color: #0f172a !important; background-image: none !important; border: 1px solid #64748b !important; color: #f8fafc !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-directions-result="true"][data-directions-result="true"]:not(:where(.allo-rt-light *)) button[class*="bg-amber-500"][class*="bg-amber-500"] { background-color: #f59e0b !important; border-color: #fbbf24 !important; color: #020617 !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-directions-result="true"][data-directions-result="true"]:not(:where(.allo-rt-light *)) button[class*="bg-amber-500"][class*="bg-amber-500"] :where(span, svg) { color: inherit !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-directions-result="true"][data-directions-result="true"]:not(:where(.allo-rt-light *)) button:is([aria-pressed="true"]:not([aria-label*="Choose"]), [class*="bg-indigo-600"], [class*="bg-indigo-700"]):not(:disabled) { background-color: #4338ca !important; border-color: #a5b4fc !important; color: #ffffff !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-directions-result="true"][data-directions-result="true"]:not(:where(.allo-rt-light *)) button:is([aria-pressed="true"]:not([aria-label*="Choose"]), [class*="bg-indigo-600"], [class*="bg-indigo-700"]):not(:disabled) :where(span, svg) { color: #ffffff !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-directions-result="true"][data-directions-result="true"]:not(:where(.allo-rt-light *)) button[data-choice-selected="true"] { background-color: #064e3b !important; border: 2px solid #34d399 !important; color: #ecfdf5 !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-directions-result="true"][data-directions-result="true"]:not(:where(.allo-rt-light *)) button:disabled { background-color: #0f172a !important; border: 1px dashed #475569 !important; color: #94a3b8 !important; opacity: 1 !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-directions-result="true"][data-directions-result="true"]:not(:where(.allo-rt-light *)) button:disabled :where(span, div, svg) { color: #94a3b8 !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-directions-result="true"][data-directions-result="true"]:not(:where(.allo-rt-light *)) { color-scheme: dark; color: #ffff00; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-directions-result="true"][data-directions-result="true"]:not(:where(.allo-rt-light *)) :where(div, section, p, span)[class*="bg-"]:not([data-directions-progress-bar="true"] > div) { background-color: #000000 !important; background-image: none !important; border-color: #ffff00 !important; color: #ffff00 !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-directions-result="true"][data-directions-result="true"]:not(:where(.allo-rt-light *)) [data-directions-progress-bar="true"] { background-color: #000000 !important; border: 2px solid #ffff00 !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-directions-result="true"][data-directions-result="true"]:not(:where(.allo-rt-light *)) [data-directions-progress-bar="true"] > div { background-color: #ffff00 !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-directions-result="true"][data-directions-result="true"]:not(:where(.allo-rt-light *)) :where(h1, h2, h3, h4, p, span, strong, li, label, summary, div, a) { color: #ffff00 !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-directions-result="true"][data-directions-result="true"]:not(:where(.allo-rt-light *)) [data-quest-map-card="true"] svg text:is(.text-slate-600, .text-amber-800) { color: #ffff00 !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-directions-result="true"][data-directions-result="true"]:not(:where(.allo-rt-light *)) [data-quest-goal-pill="todo"] { fill: #000000 !important; stroke: #ffff00 !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-directions-result="true"][data-directions-result="true"]:not(:where(.allo-rt-light *)) [data-quest-goal-text="todo"] { fill: #ffff00 !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-directions-result="true"][data-directions-result="true"]:not(:where(.allo-rt-light *)) [data-quest-goal-pill="done"] { fill: #ffff00 !important; stroke: #ffff00 !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-directions-result="true"][data-directions-result="true"]:not(:where(.allo-rt-light *)) [data-quest-goal-text="done"] { fill: #000000 !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-directions-result="true"][data-directions-result="true"]:not(:where(.allo-rt-light *)) button:not([aria-pressed="true"]):not([class*="bg-amber-500"]):not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not(:disabled), :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-directions-result="true"][data-directions-result="true"]:not(:where(.allo-rt-light *)) summary { background-color: #000000 !important; background-image: none !important; border: 2px solid #ffff00 !important; color: #ffff00 !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-directions-result="true"][data-directions-result="true"]:not(:where(.allo-rt-light *)) button:not([aria-pressed="true"]):not([class*="bg-amber-500"]):not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not(:disabled) * { color: #ffff00 !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-directions-result="true"][data-directions-result="true"]:not(:where(.allo-rt-light *)) button:is([aria-pressed="true"], [data-choice-selected="true"], [class*="bg-amber-500"], [class*="bg-indigo-600"], [class*="bg-indigo-700"]):not(:disabled) { background-color: #ffff00 !important; border: 2px solid #ffff00 !important; color: #000000 !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-directions-result="true"][data-directions-result="true"]:not(:where(.allo-rt-light *)) button:is([aria-pressed="true"], [data-choice-selected="true"], [class*="bg-amber-500"], [class*="bg-indigo-600"], [class*="bg-indigo-700"]):not(:disabled) :where(span, div, p, strong, svg) { color: inherit !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-directions-result="true"][data-directions-result="true"]:not(:where(.allo-rt-light *)) button:is([aria-pressed="true"], [data-choice-selected="true"], [class*="bg-amber-500"], [class*="bg-indigo-600"], [class*="bg-indigo-700"]):not(:disabled) svg { color: inherit !important; stroke: currentColor !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-directions-result="true"][data-directions-result="true"]:not(:where(.allo-rt-light *)) button:disabled { background-color: #000000 !important; border: 2px dashed #94a3b8 !important; color: #cbd5e1 !important; opacity: 1 !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-directions-result="true"][data-directions-result="true"]:not(:where(.allo-rt-light *)) button:disabled :where(span, div, svg) { color: #cbd5e1 !important; }',
    '}',
    '@media (forced-colors: active) {',
    '  [data-directions-result="true"] :where(button, a, summary, input, select, textarea, [role="button"], [tabindex]):focus-visible { outline: 2px solid Highlight !important; outline-offset: 2px !important; }',
    '}',
    '@media (prefers-reduced-motion: reduce) {',
    '  [data-directions-result="true"], [data-directions-result="true"] * { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; }',
    '}',
  ].join('\n');
  document.head.appendChild(style);
}
_ensureDirectionsResultA11yCss();

function directionsEscapeHtml(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function directionsAuditChecklist(opts) {
  const cfg = (opts && typeof opts === 'object') ? opts : {};
  const goals = (Array.isArray(cfg.goals) ? cfg.goals : []).filter(g => g && typeof g === 'object' && !g.missing);
  const doneGoals = goals.filter(g => !!g.done).length;
  const totalGoals = goals.length;
  const completionPct = totalGoals > 0 ? Math.round((doneGoals / totalGoals) * 100) : 0;
  const stations = (Array.isArray(cfg.stations) ? cfg.stations : []).filter(s => s && typeof s === 'object');
  const visitedStations = stations.filter(s => !!s.visited).length;
  const choices = (cfg.choiceBoard && Array.isArray(cfg.choiceBoard.items)) ? cfg.choiceBoard.items.filter(Boolean) : [];
  return {
    title: String(cfg.title || 'Directions Checklist').trim() || 'Directions Checklist',
    bodyText: String(cfg.bodyText || '').trim(),
    goals,
    totalGoals,
    doneGoals,
    completionPct,
    stations,
    stationCount: stations.length,
    visitedStations,
    choices,
    choiceCount: choices.length,
  };
}

function directionsBuildChecklistHtml(opts) {
  const audit = directionsAuditChecklist(opts);
  const cfg = (opts && typeof opts === 'object') ? opts : {};
  const esc = directionsEscapeHtml;
  const studentName = String(cfg.studentName || '').trim();
  const exportedDate = (() => { try { return new Date().toLocaleDateString(((typeof document !== 'undefined' && document.documentElement && document.documentElement.lang) || undefined), { year: 'numeric', month: 'short', day: 'numeric' }); } catch (_) { return ''; } })();
  const goalsHtml = audit.goals.length
    ? '<section class="card"><h2>Goals &amp; Checklist (' + audit.doneGoals + '/' + audit.totalGoals + ' · ' + audit.completionPct + '%)</h2><ul class="goals">'
      + audit.goals.map(g => '<li class="' + (g.done ? 'done' : 'open') + '"><span class="box">' + (g.done ? '&#9745;' : '&#9744;') + '</span><span>' + esc(g.label || '') + (g.progressText && !g.done ? ' <em>(' + esc(g.progressText) + ')</em>' : '') + '</span></li>').join('')
      + '</ul></section>'
    : '';
  const choicesHtml = audit.choices.length
    ? '<section class="card"><h2>' + esc((cfg.choiceBoard && cfg.choiceBoard.title) || 'Activity Choices') + '</h2>'
      + (cfg.choiceBoard && cfg.choiceBoard.prompt ? '<p class="prompt">' + esc(cfg.choiceBoard.prompt) + '</p>' : '')
      + (cfg.choiceBoard?.rule ? '<p><strong>' + esc(cfg.choiceBoard.accessLabel) + '</strong> · ' + esc(cfg.choiceBoard.accessProgress)
          + '</p><p>' + esc(cfg.choiceBoard.paperNote || 'Mark the activities you used. Write, speak, draw or use paper to show your thinking.') + '</p>' : '')
      + '<ul>' + audit.choices.map(c => '<li>' + (cfg.choiceBoard?.rule ? (c.observed || c.paper || c.reported ? '&#9745; ' : '&#9744; ') : '')
        + '<strong>' + esc(c.label || '') + '</strong>' + (c.typeLabel ? ' (' + esc(c.typeLabel) + ')' : '') + (c.description ? ' &mdash; ' + esc(c.description) : '')
        + (c.observed ? ' · Opened' : '') + (c.paper ? ' · Paper self-check' : '') + (c.reported ? ' · Self-reported' : '') + '</li>').join('') + '</ul>'
      + (cfg.choiceBoard?.rule ? '<p><strong>' + esc(cfg.choiceBoard.answerTitle || 'My explanation') + '</strong></p>'
          + (cfg.choiceBoard.answerSupport ? '<p>' + esc(cfg.choiceBoard.answerSupport) + '</p>' : '')
          + '<hr><br><hr><p>' + esc(cfg.choiceBoard.reviewTitle || 'Teacher review') + ' ____________________________</p>' : '') + '</section>'
    : '';
  const stationsHtml = audit.stations.length
    ? '<section class="card"><h2>Stations (' + audit.visitedStations + '/' + audit.stationCount + ' visited)</h2><ul>'
      + audit.stations.map(s => '<li>' + (s.visited ? '&#10003; ' : '&#9675; ') + '<strong>' + esc(s.title || s.typeLabel || 'Station') + '</strong>' + (s.typeLabel ? ' &middot; ' + esc(s.typeLabel) : '') + '</li>').join('')
      + '</ul></section>'
    : '';
  const _dirInlineMd = (s) => esc(s)
    .replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*\n]+)\*/g, '<em>$1</em>')
    .replace(/`([^`\n]+)`/g, '<code>$1</code>');
  const _dirFormatBody = (raw) => {
    const lines = String(raw || '').split(/\r?\n/);
    const out = [];
    let listTag = '';
    const closeList = () => { if (listTag) { out.push('</' + listTag + '>'); listTag = ''; } };
    lines.forEach((line) => {
      const tr = line.trim();
      if (!tr) { closeList(); return; }
      const h = tr.match(/^(#{1,4})\s+(.+)$/);
      if (h) { closeList(); out.push('<h3 style="margin:10px 0 4px;font-size:15px;">' + _dirInlineMd(h[2]) + '</h3>'); return; }
      const ul = tr.match(/^[-*•]\s+(.+)$/);
      if (ul) { if (listTag !== 'ul') { closeList(); out.push('<ul style="margin:6px 0;padding-left:20px;">'); listTag = 'ul'; } out.push('<li>' + _dirInlineMd(ul[1]) + '</li>'); return; }
      const ol = tr.match(/^\d+[.)]\s+(.+)$/);
      if (ol) { if (listTag !== 'ol') { closeList(); out.push('<ol style="margin:6px 0;padding-left:20px;">'); listTag = 'ol'; } out.push('<li>' + _dirInlineMd(ol[1]) + '</li>'); return; }
      closeList();
      out.push('<p class="body" style="margin:0 0 8px;">' + _dirInlineMd(tr) + '</p>');
    });
    closeList();
    return out.join('');
  };
  const bodyHtml = audit.bodyText
    ? '<section class="card"><h2>Directions</h2>' + _dirFormatBody(audit.bodyText) + '</section>'
    : '';
  const readingTheme = String(cfg.readingTheme || 'default');
  const palettes = {
    warm:         { bg: '#fff1e6', fg: '#432714', cardBg: '#fffaf5', border: '#a85b2f', accent: '#c2410c', title: '#432714', heading: '#7c2d12', muted: '#5c3318', doneFg: '#123f21', scheme: 'light' },
    sepia:        { bg: '#f3eadb', fg: '#2a1f13', cardBg: '#fbf6ec', border: '#8c6d46', accent: '#92400e', title: '#2a1f13', heading: '#78350f', muted: '#574229', doneFg: '#123f21', scheme: 'light' },
    blue:         { bg: '#eef5fc', fg: '#16304b', cardBg: '#f8fbff', border: '#3b82f6', accent: '#1d4ed8', title: '#16304b', heading: '#1e3a8a', muted: '#2c4c6e', doneFg: '#065f46', scheme: 'light' },
    green:        { bg: '#eef7ec', fg: '#123f21', cardBg: '#f7fcf6', border: '#15803d', accent: '#15803d', title: '#123f21', heading: '#14532d', muted: '#215732', doneFg: '#123f21', scheme: 'light' },
    rose:         { bg: '#fdf0f4', fg: '#561530', cardBg: '#fff8fa', border: '#be185d', accent: '#be123c', title: '#561530', heading: '#881337', muted: '#752344', doneFg: '#065f46', scheme: 'light' },
    dyslexia:     { bg: '#faf6e8', fg: '#1c1917', cardBg: '#fffdf5', border: '#a16207', accent: '#92400e', title: '#1c1917', heading: '#78350f', muted: '#44403c', doneFg: '#065f46', scheme: 'light' },
    dim:          { bg: '#b7bec6', fg: '#0b0e14', cardBg: '#c9cfd6', border: '#475569', accent: '#1e3a8a', title: '#0b0e14', heading: '#0b0e14', muted: '#1e293b', doneFg: '#0b2919', scheme: 'light' },
    dark:         { bg: '#0f172a', fg: '#f1f5f9', cardBg: '#1e293b', border: '#475569', accent: '#fbbf24', title: '#fef3c7', heading: '#fde68a', muted: '#cbd5e1', doneFg: '#a7f3d0', scheme: 'dark' },
    highContrast: { bg: '#000000', fg: '#ffff00', cardBg: '#000000', border: '#ffff00', accent: '#ffff00', title: '#ffff00', heading: '#ffff00', muted: '#ffff00', doneFg: '#00ff00', scheme: 'dark' }
  };
  const pal = palettes[readingTheme] || { bg: '#f8fafc', fg: '#0f172a', cardBg: '#ffffff', border: '#cbd5e1', accent: '#d97706', title: '#78350f', heading: '#92400e', muted: '#475569', doneFg: '#047857', scheme: 'light' };
  const bw = readingTheme === 'highContrast' ? '2px' : '1px';
  const _dirRawLang = String(cfg.lang || cfg.language || (typeof document !== 'undefined' && document.documentElement && document.documentElement.lang) || 'en').trim();
  const _dirLangMap = { english: 'en', spanish: 'es', french: 'fr', german: 'de', italian: 'it', portuguese: 'pt', arabic: 'ar', hebrew: 'he', persian: 'fa', farsi: 'fa', urdu: 'ur', pashto: 'ps', chinese: 'zh', 'chinese (simplified)': 'zh-Hans', 'chinese (traditional)': 'zh-Hant', vietnamese: 'vi', korean: 'ko', japanese: 'ja', russian: 'ru', ukrainian: 'uk', somali: 'so', 'haitian creole': 'ht', swahili: 'sw', tagalog: 'tl', hindi: 'hi' };
  const _dirLang = _dirLangMap[_dirRawLang.toLowerCase()] || (/^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(_dirRawLang) ? _dirRawLang : (_dirRawLang.split(/[\s(]/)[0] || 'en'));
  const _dirDir = /^(?:ar|he|iw|fa|ur|ps|sd|yi|ckb|dv)(?:$|[-_])/i.test(_dirLang) ? 'rtl' : 'ltr';
  return '<!DOCTYPE html><html lang="' + esc(_dirLang) + '" dir="' + _dirDir + '"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
    + '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; base-uri \'none\'; form-action \'none\'; object-src \'none\';"><meta name="referrer" content="no-referrer">'
    + '<title>' + esc(audit.title) + '</title>'
    + '<style>:root{color-scheme:' + pal.scheme + ';-webkit-print-color-adjust:exact;print-color-adjust:exact}@page{margin:12mm}body{font-family:system-ui,-apple-system,sans-serif;max-width:780px;margin:0 auto;padding:22px 16px;color:' + pal.fg + ';line-height:1.55;background:' + pal.bg + '}header{border-bottom:3px solid ' + pal.accent + ';padding-bottom:10px;margin-bottom:16px}h1{margin:0 0 6px;font-size:20px;color:' + pal.title + '}.meta{display:flex;flex-wrap:wrap;gap:12px;font-size:12px;color:' + pal.muted + '}.card{background:' + pal.cardBg + ';border:' + bw + ' solid ' + pal.border + ';border-radius:10px;padding:14px 16px;margin-bottom:14px;page-break-inside:avoid}h2{margin:0 0 8px;font-size:12.5px;text-transform:uppercase;letter-spacing:.05em;color:' + pal.heading + '}.body{margin:0;white-space:pre-wrap;font-size:14px}.goals{list-style:none;padding:0;margin:0}.goals li{display:flex;gap:8px;align-items:flex-start;padding:4px 0;font-size:14px}.goals li.done{color:' + pal.doneFg + ';text-decoration:line-through}.box{font-size:16px;line-height:1.2}.prompt{font-size:13px;color:' + pal.muted + ';margin:0 0 8px}footer{margin-top:18px;font-size:11px;color:' + pal.muted + ';text-align:center}@media print{:root{color-scheme:light}body{background:#fff;color:#0f172a;padding:0}header{border-bottom-color:#d97706}h1{color:#78350f}h2{color:#92400e}.card{background:#fff;border:1px solid #cbd5e1}.goals li.done{color:#047857}.meta,.prompt,footer{color:#475569}}</style>'
    + '</head><body>'
    + '<header><h1>' + esc(audit.title) + '</h1><div class="meta">'
    + (studentName ? '<span><strong>Student:</strong> ' + esc(studentName) + '</span>' : '')
    + (audit.totalGoals > 0 ? '<span><strong>Progress:</strong> ' + audit.doneGoals + '/' + audit.totalGoals + ' (' + audit.completionPct + '%)</span>' : '')
    + (exportedDate ? '<span><strong>Exported:</strong> ' + esc(exportedDate) + '</span>' : '')
    + '</div></header><main>'
    + bodyHtml + goalsHtml + choicesHtml + stationsHtml
    + '</main><footer>Generated by AlloFlow Clear Directions &bull; Offline-safe CSP HTML Checklist</footer>'
    + '</body></html>';
}

function directionsBuildChecklistText(opts) {
  const audit = directionsAuditChecklist(opts);
  const cfg = (opts && typeof opts === 'object') ? opts : {};
  const lines = [audit.title];
  if (audit.totalGoals > 0) {
    lines.push('Progress: ' + audit.doneGoals + '/' + audit.totalGoals + ' (' + audit.completionPct + '%)');
  } else if (audit.stationCount > 0) {
    const pct = Math.round((audit.visitedStations / audit.stationCount) * 100);
    lines.push('Progress: ' + audit.visitedStations + '/' + audit.stationCount + ' stations (' + pct + '%)');
  }
  if (audit.bodyText) {
    lines.push('', 'DIRECTIONS');
    const rawLines = String(audit.bodyText).split(/\r?\n/).map(line => line.trim()).filter(Boolean);
    rawLines.forEach(line => {
      if (audit.totalGoals === 0 && audit.stationCount === 0 && /^(?:\d+[.)]|[-*•])\s+/.test(line)) {
        lines.push('[ ] ' + line.replace(/^(?:\d+[.)]|[-*•])\s+/, ''));
      } else {
        lines.push(line);
      }
    });
  }
  if (audit.goals.length > 0) {
    lines.push('', 'CHECKLIST');
    audit.goals.forEach(goal => {
      const box = goal.done ? '[x]' : '[ ]';
      const extra = goal.progressText && !goal.done ? ' (' + goal.progressText + ')' : '';
      lines.push(box + ' ' + String(goal.label || '').trim() + extra);
    });
  }
  if (audit.choices.length > 0) {
    lines.push('', String((cfg.choiceBoard && cfg.choiceBoard.title) || 'ACTIVITY CHOICES').toUpperCase());
    if (cfg.choiceBoard && cfg.choiceBoard.prompt) lines.push(String(cfg.choiceBoard.prompt).trim());
    audit.choices.forEach(choice => {
      const desc = choice.description ? ': ' + choice.description : '';
      lines.push('- ' + String(choice.label || '').trim() + desc);
    });
  }
  if (audit.stations.length > 0) {
    lines.push('', 'STATIONS');
    audit.stations.forEach(station => {
      const box = station.visited ? '[x]' : '[ ]';
      const label = String(station.title || station.typeLabel || 'Station').trim();
      const suffix = station.typeLabel && station.title && station.typeLabel !== station.title ? ' (' + station.typeLabel + ')' : '';
      lines.push(box + ' ' + label + suffix);
    });
  }
  return lines.join('\n').trim();
}

// A learner chooses how to demonstrate the same learning goal. Only the
// explicit save action places an answer in the teacher check-in.
function directionsBoardSupport(text, mode) {
  if (mode === 'visual') return text('directions.draw_start', 'Point to the part that matters. Show how it connects to your idea.');
  if (mode === 'spoken') return text('directions.talk_start', 'You can say or point to your answer. Start with “I think …” and share a detail that helped you decide.');
  if (mode === 'paper') return text('directions.paper_start', 'Draw or write your idea. Circle a detail and show how it helped you decide.');
  return text('directions.word_start', 'My idea is … One detail I noticed was … This helps me know because …');
}

function DirectionsBoardCheck({ board, goal, text }) {
  const rows = [
    ['observed', text('directions.observed', 'Opened on this device')],
    ['paper', text('directions.paper_evidence', 'Marked on paper')],
    ['reported', text('directions.reported', 'Self-reported in your file')],
  ].map(([key, label]) => ({ key, label, values: board.items.filter(item => item[key]) })).filter(row => row.values.length);
  const methods = {
    written: text('directions.written', 'Written explanation'),
    spoken: text('directions.spoken', 'Spoken explanation'),
    paper: text('directions.paper', 'On paper'),
    visual: text('directions.visual', 'Drawing or model')
  };
  const response = goal?.done ? goal.response : null;
  return <details data-board-check-in className="mt-2 min-w-0 rounded-lg border border-indigo-200 bg-white px-3 text-xs leading-relaxed text-slate-800">
    <summary className="min-h-11 cursor-pointer py-3 font-bold text-indigo-800">{text('directions.check_preview', 'What goes into my next activity check-in?')}</summary>
    <div className="mb-3 space-y-2 break-words" style={{ overflowWrap: 'anywhere' }}>
      <p>{text('directions.check_scope', 'Your teacher can review the activities you used and any explanation you save. This preview does not send anything.')}</p>
      {rows.length ? <dl className="space-y-1">
        {rows.map(({ key, label, values }) => <div key={key} data-check-method={key}>
          <dt className="font-bold">{label}</dt>
          <dd>{values.map((item, i) => <React.Fragment key={item.resourceId}>{i ? ' · ' : ''}<bdi>{item.label}</bdi></React.Fragment>)}</dd>
        </div>)}
      </dl> : <p>{text('directions.empty_path', 'No activities recorded yet.')}</p>}
      {response && Object.prototype.hasOwnProperty.call(methods, response.mode)
        ? <div data-check-answer><strong>{methods[response.mode]}</strong>
          <p dir="auto" className="whitespace-pre-wrap">{response.mode === 'written' ? response.answer : text('directions.only_method', 'Only the way you responded is included.')}</p></div>
        : <p data-check-pending>{text('directions.pending_response', 'No saved explanation. Your unfinished writing stays out of this check-in.')}</p>}
    </div>
  </details>;
}

function DirectionsBoardResponse({ goal, text, onUpdate, onFinish }) {
  const response = goal.response;
  const [mode, setMode] = React.useState(response.mode || '');
  const [answer, setAnswer] = React.useState(response.answer || '');
  const options = [
    ['written', text('directions.write_here', 'Write here')],
    ['spoken', text('directions.spoken', 'Spoken explanation')],
    ['visual', text('directions.visual', 'Drawing or model')],
    ['paper', text('directions.paper', 'On paper')],
  ];
  const chosen = options.find(([key]) => key === response.mode);
  const prompt = mode === 'spoken' ? text('directions.talk_instruction', 'Tell your teacher or partner how you know.')
    : mode === 'visual' ? text('directions.draw_instruction', 'Show a drawing or point to parts of your model to explain.')
    : text('directions.paper_instruction', 'Show your work on paper and keep it for your teacher.');
  return (
    <fieldset className="w-full min-w-0 rounded-xl border border-indigo-200 bg-indigo-50 p-3 text-sm text-slate-800" data-board-explanation>
      <legend className="max-w-full break-words px-1 font-bold">{goal.label}</legend>
      {goal.done ? <>
        <p role="status" className="font-bold text-emerald-800">{chosen?.[1]} · {text('directions.self_report', 'Self-checked. Your teacher can review it with you.')}</p>
        {response.answer && <p className="mt-1 whitespace-pre-wrap break-words" dir="auto">{response.answer}</p>}
        <p className="mt-2 text-xs leading-relaxed">{text('directions.reopen_hint', 'If you change your response, it stays out of new check-ins until you save again. Earlier copies may still include it.')}</p>
      </> : <>
        <label className="block text-xs font-bold">{text('directions.response_mode', 'How will you show your thinking?')}
          <select data-board-mode className="mt-1 block min-h-11 w-full rounded-lg border border-indigo-300 bg-white px-2 text-sm font-normal" value={mode}
            onChange={e => {
              const value = e.target.value;
              setMode(value);
              onUpdate({ type: 'draft', mode: value, answer: value === 'written' ? answer : '' });
            }}>
            <option value="" disabled>{text('directions.pick_mode', 'Choose a way to respond')}</option>
            {options.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
        {mode && <details className="mt-2 rounded-lg border border-indigo-200 bg-white px-3 text-xs text-slate-800" data-board-thinking>
          <summary className="min-h-11 cursor-pointer py-3 font-bold text-indigo-800">{text('directions.explanation_help', 'Need a way to start?')}</summary>
          <p key={mode} className="mb-2 leading-relaxed" dir="auto">{directionsBoardSupport(text, mode)}</p>
          <p className="mb-3 font-semibold">{text('directions.check_reason', 'Can someone tell what you think and why?')}</p>
        </details>}
        {mode === 'written' ? <label className="mt-2 block text-xs font-bold">{text('directions.my_answer', 'My explanation')}
          <textarea data-board-answer className="mt-1 block w-full rounded-lg border border-slate-300 bg-white p-2 text-sm font-normal" dir="auto"
            rows={3} maxLength={1000} value={answer} onChange={e => setAnswer(e.target.value.slice(0, 1000))}
            onBlur={e => onUpdate({ type: 'draft', mode, answer: e.target.value })} />
        </label> : mode ? <p className="mt-2">{prompt}</p> : null}
        {mode === 'written' && <p className="text-end text-xs tabular-nums text-slate-700" data-board-length>{answer.length}/1000</p>}
        {mode === 'written' && answer.length >= 1000 && <p role="status" className="text-xs font-bold text-amber-900">{text('directions.answer_limit', 'You reached the writing limit. Check the end of your answer before saving.')}</p>}
        {mode && <p className="mt-2 text-xs text-slate-700">{mode === 'written'
          ? text('directions.share_answer_hint', 'Saving includes this text in the next teacher check-in. Leave out private details.')
          : text('directions.share_mode_hint', 'Self-check after you show your work. Only your response method is recorded.')}</p>}
      </>}
      <button type="button" data-board-share className="mt-2 min-h-11 rounded-lg bg-indigo-700 px-3 py-1 text-xs font-bold text-white disabled:opacity-50"
        disabled={!goal.done && (!mode || (mode === 'written' && !answer.trim()))}
        onClick={event => {
          if (goal.done) onUpdate({ type: 'reopen' });
          else onFinish(event.currentTarget, { type: 'share', mode, answer: mode === 'written' ? answer : '' });
        }}>
        {goal.done ? text('directions.edit_answer', 'Review or change my response') : (mode === 'written'
          ? text('directions.share_answer', 'Save for teacher check-in') : text('directions.mark_shared', 'I showed my thinking'))}
      </button>
    </fieldset>
  );
}

// The focus card is a reading aid. Paging through it never marks a goal
// complete, changes a choice, or moves the original numbered link targets.
function DirectionsStepGuide({ html, guide, tr }) {
  const steps = React.useMemo(() => {
    if (typeof document === 'undefined' || typeof window.sanitizeHtml !== 'function') return [];
    const template = document.createElement('template');
    template.innerHTML = window.sanitizeHtml(html);
    const body = template.content;
    const list = Array.from(body.querySelectorAll('ol > li, ul > li')).filter(el => !el.parentElement?.closest('li'));
    const compact = s => (s || '').replace(/\s+/g, ' ').trim();
    if (list.length) return list.map(item => {
      const value = compact(item.textContent);
      const first = item.querySelector('strong, b');
      const lead = compact(first?.textContent);
      return { value, lead: lead && value.startsWith(lead) ? lead : '' };
    }).filter(item => item.value);
    body.querySelectorAll('br,p,h1,h2,h3,h4,div').forEach(n => n.append('\n'));
    return body.textContent.split(/\n/).flatMap(line => line.split(/(?<=[.!?؟。])\s+(?=\p{Lu}|[\u0600-\u06ff])/u))
      .map(compact).filter(Boolean).map(value => ({ value, lead: '' }));
  }, [html]);
  const [index, setIndex] = React.useState(0);
  const prevRef = React.useRef(null), nextRef = React.useRef(null);
  React.useEffect(() => setIndex(0), [html, guide.pace]);
  if (!steps.length) return null;
  const size = guide.pace === 2 ? 2 : 1;
  const start = Math.min(index, Math.floor((steps.length - 1) / size) * size);
  const end = Math.min(start + size, steps.length);
  const caption = end === start + 1
    ? tr('resource_nav.adjust.step_progress', 'Step {current} of {total}', { current: start + 1, total: steps.length })
    : tr('resource_nav.adjust.step_range', 'Steps {current} of {total}', {
        current: '\u2066' + (start + 1) + '–' + end + '\u2069', total: steps.length
      });
  const button = 'min-h-11 flex-1 rounded-lg border border-indigo-300 bg-white px-3 py-2 text-sm font-semibold text-indigo-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-default disabled:text-slate-500';
  const goPrev = () => {
    const nextStart = Math.max(0, start - size);
    setIndex(nextStart);
    if (nextStart === 0) requestAnimationFrame(() => nextRef.current?.focus({ preventScroll: true }));
  };
  const goNext = () => {
    setIndex(end);
    if (end + size >= steps.length) requestAnimationFrame(() => prevRef.current?.focus({ preventScroll: true }));
  };
  return <div className="no-print mb-4 min-w-0 rounded-xl border border-indigo-200 bg-indigo-50 p-3 text-start text-slate-900" data-directions-guide="">
    <div aria-live="polite" aria-atomic="true">
      <h2 className="text-sm font-bold text-indigo-900">{caption}</h2>
      {steps.slice(start, end).map(({value, lead}, i) => <p className="mt-2 text-base font-medium" dir="auto" key={start+i}>
        {lead && <strong>{lead}</strong>}{value.slice(lead.length)}
      </p>)}
    </div>
    {guide.checkpoints === true && <p className="mt-2 border-t border-indigo-200 pt-2 text-sm text-indigo-900">
      {tr('resource_nav.adjust.step_pause', 'Pause and check. What have you finished? What comes next?')}
    </p>}
    {steps.length > size && <div className="mt-3 flex flex-wrap gap-2" onKeyDown={e => {
      if (e.defaultPrevented || e.isComposing || e.nativeEvent?.isComposing || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const rtl = typeof getComputedStyle === 'function' && getComputedStyle(e.currentTarget).direction === 'rtl';
      const forward = rtl ? 'ArrowLeft' : 'ArrowRight';
      if (e.key === forward && end < steps.length) { e.preventDefault(); goNext(); }
      else if (e.key !== forward && start > 0) { e.preventDefault(); goPrev(); }
    }}>
      <button ref={prevRef} type="button" className={button} disabled={!start} data-step-prev onClick={goPrev}>
        {tr('resource_nav.adjust.step_back', 'Previous')}
      </button>
      <button ref={nextRef} type="button" className={button} disabled={end === steps.length} data-step-next onClick={goNext}>
        {tr('resource_nav.adjust.step_next', 'Next')}
      </button>
    </div>}
    <p className="mt-2 text-xs text-slate-600">{tr('resource_nav.adjust.step_all', 'The full directions and links are below.')}</p>
  </div>;
}

function directionsHandleGroupNavKey(event, selector, allowVertical) {
  if (event.defaultPrevented || event.isComposing || event.nativeEvent?.isComposing || event.altKey || event.ctrlKey || event.metaKey) return;
  const keys = allowVertical
    ? ['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp', 'Home', 'End']
    : ['ArrowRight', 'ArrowLeft', 'Home', 'End'];
  if (!keys.includes(event.key)) return;
  const items = Array.from(event.currentTarget.querySelectorAll(selector)).filter(el => !el.disabled);
  const idx = items.indexOf(event.target);
  if (idx < 0 || items.length < 2) return;
  let rtl = false;
  try { rtl = getComputedStyle(event.currentTarget).direction === 'rtl'; } catch (_) { rtl = false; }
  let nextIdx = idx;
  if (event.key === 'Home') nextIdx = 0;
  else if (event.key === 'End') nextIdx = items.length - 1;
  else if (allowVertical && event.key === 'ArrowDown') nextIdx = (idx + 1) % items.length;
  else if (allowVertical && event.key === 'ArrowUp') nextIdx = (idx - 1 + items.length) % items.length;
  else {
    const delta = (event.key === 'ArrowRight' ? 1 : -1) * (rtl ? -1 : 1);
    nextIdx = (idx + delta + items.length) % items.length;
  }
  event.preventDefault();
  items[nextIdx]?.focus();
}

// Only move the complete, authored example → task → check sequence. Unknown
// markup, missing links and other kinds of directions keep the original view.
function directionsPictureStart(clean, first, stations) {
  if (!first || first.kind !== 'manual' || first.response || first.missing || first.unavailable ||
      !first.resourceRef || typeof clean !== 'string' || typeof document === 'undefined') return null;
  const boundary = '<h2>More practice</h2>';
  const end = clean.indexOf(boundary);
  if (end < 1 || end > 2200 || end !== clean.lastIndexOf(boundary)) return null;
  const linked = stations.filter(s => s.id === first.resourceRef);
  if (linked.length !== 1 || !linked[0].isPicture) return null;
  try {
    const template = document.createElement('template');
    template.innerHTML = clean.slice(0, end);
    const nodes = Array.from(template.content.childNodes).filter(n => n.nodeType !== 3 || n.textContent.trim());
    if (nodes.map(n => n.nodeName).join(' ') !== 'H2 P P P P P P' ||
        nodes.some(n => n.querySelector(':not(strong)'))) return null;
    const lines = nodes.map(n => n.textContent.trim());
    if (lines.some(line => !line || line.length > 360) || lines[2] !== 'Your turn' ||
        lines[4] !== 'Check your thinking' || !/\bstop here\./i.test(lines[6])) return null;
    return {
      title: lines[0], example: lines[1], prompt: lines[2], task: lines[3], check: lines[4],
      question: lines[5], stop: lines[6], station: linked[0], goal: first,
      later: clean.slice(end),
    };
  } catch (_) { return null; }
}

function DirectionsResultView({
  adjustmentPanel, directionGuide,
  t,
  title,
  bodyHtml,
  showQuestMap = false,
  stationViews = [],
  orderedIds = null,
  goalViews = [],
  choiceBoardView = null,
  recommendationView = null,
  onToggleMap = directionsResultNoop,
  onTravel = directionsResultNoop,
  onChoose = directionsResultNoop,
  onPaperChoice = directionsResultNoop,
  onBoardResponse = directionsResultNoop,
  onToggleManual = directionsResultNoop,
  addToast = directionsResultNoop,
  announceToSR = directionsResultNoop,
}) {
  const bionicOn = (typeof window !== 'undefined' && typeof window.__alloUseBionic === 'function') ? window.__alloUseBionic() : false;
  const bt = s => (bionicOn && typeof s === 'string' && typeof window !== 'undefined' && typeof window.__alloBionicReact === 'function') ? window.__alloBionicReact(s) : s;
  const translationKeys = {
    mapHide: 'directions.map_hide',
    mapShow: 'directions.map_show',
    mapSummary: 'directions.map_summary',
    stationsVisited: 'directions.map_stations',
    goals: 'directions.goals',
    mapStart: 'directions.map_start',
    mapNextPin: 'directions.map_next_pin',
    mapNextLabel: 'directions.map_next_label',
    mapAlsoReady: 'directions.map_also_ready',
    mapAllVisited: 'directions.map_all_visited',
    mapJumpAny: 'directions.map_jump_any',
    mapVisitedSr: 'directions.map_visited_sr',
    // Own keys: directions.your_goals / signals_note belong to the command palette.
    yourGoals: 'directions.goals_heading',
    goalDone: 'directions.goal_done',
    goalOpen: 'directions.goal_open',
    goalMissing: 'directions.goal_not_in_pack',
    signalsNote: 'directions.goals_device_note',
    missingChoices: 'directions.missing_choices',
    choices: 'directions.choices',
    selectedPrefix: 'directions.selected_prefix',
    selectedSuffix: 'directions.selected_suffix',
    chooseActivity: 'directions.choose_activity',
    openActivity: 'directions.open_activity',
    choiceHint: 'directions.choice_hint',
    listenDirections: 'directions.listen_directions',
    listen: 'directions.listen',
    stopListening: 'directions.stop_listening',
  };
  const text = (key, fallback, maxLength, params) => directionsResultTranslation(
    t,
    Object.prototype.hasOwnProperty.call(translationKeys, key) ? translationKeys[key] : key,
    fallback,
    params,
    maxLength,
  );
  const tr = (key, fallback, params) => {
    const out = directionsResultTranslation(t, key, fallback, params);
    if (params && typeof params === 'object' && typeof out === 'string') {
      return out.replace(/\{([^{}]+)\}/g, (match, name) => (
        Object.prototype.hasOwnProperty.call(params, name) && params[name] != null ? String(params[name]) : match
      ));
    }
    return out;
  };

  // Keep the complete host-provided assignment; validate display records without
  // silently removing stations or goals.
  const stations = (Array.isArray(stationViews) ? stationViews : [])
    .filter(station => station && typeof station === 'object' && station.id)
    .map(station => ({
      id: String(station.id).slice(0, 200),
      title: directionsResultText(station.title, '', 140),
      typeLabel: directionsResultText(station.typeLabel, 'Resource', 80),
      isPicture: station.isPicture === true,
      icon: directionsResultText(station.icon, '📄', 8),
      shape: ['square', 'capsule', 'diamond', 'hex', 'hexflat', 'scroll', 'circle'].includes(station.shape)
        ? station.shape
        : 'circle',
      fill: directionsResultColor(station.fill, '#f8fafc'),
      stroke: directionsResultColor(station.stroke, '#64748b'),
      visited: station.visited === true,
    }));
  const goals = (Array.isArray(goalViews) ? goalViews : [])
    .filter(goal => goal && typeof goal === 'object' && goal.id)
    .map(goal => ({
      id: String(goal.id).slice(0, 200),
      label: directionsResultText(goal.label, 'Goal', Infinity),
      kind: directionsResultText(goal.kind, '', 24),
      done: goal.done === true,
      progressText: directionsResultText(goal.progressText, '', 80),
      unavailable: goal.unavailable === true,
      confirmed: goal.confirmed === true,
      response: goal.response && typeof goal.response === 'object' ? {
        mode: directionsResultText(goal.response.mode, '', 16),
        answer: directionsResultText(goal.response.answer, '', 1000),
      } : null,
      resourceRef: typeof goal.resourceRef === 'string' ? goal.resourceRef.slice(0, 200) : '',
      missing: goal.missing === true && goal.done !== true,
    }));
  const recommendation = recommendationView && typeof recommendationView === 'object'
    ? recommendationView
    : {};
  const nextId = typeof recommendation.nextId === 'string' ? recommendation.nextId.slice(0, 200) : '';
  const nextStation = stations.find(station => station.id === nextId) || null;
  const alternateIds = (Array.isArray(recommendation.alternateIds) ? recommendation.alternateIds : [])
    .filter(id => typeof id === 'string')
    .map(id => id.slice(0, 200))
    .slice(0, 2);
  const alternateStations = alternateIds
    .map(id => stations.find(station => station.id === id))
    .filter(Boolean);
  const nextGoalLabel = directionsResultText(recommendation.nextGoalLabel, '', 240);

  const choiceValue = choiceBoardView && typeof choiceBoardView === 'object'
    ? choiceBoardView
    : null;
  const choiceItems = choiceValue
    ? (Array.isArray(choiceValue.items) ? choiceValue.items : [])
      .filter(item => item && typeof item === 'object' && item.resourceId)
      .slice(0, 6)
      .map(item => ({
        resourceId: String(item.resourceId).slice(0, 200),
        label: directionsResultText(item.label, 'Activity', 120),
        description: directionsResultText(item.description, '', 240),
        icon: directionsResultText(item.icon, '', 8),
        typeIcon: directionsResultText(item.typeIcon, '•', 8),
        typeLabel: directionsResultText(item.typeLabel, 'Resource', 80),
        observed: item.observed === true,
        paper: item.paper === true,
        reported: item.reported === true,
      }))
    : [];
  const selectedRef = choiceValue && typeof choiceValue.selectedRef === 'string'
    ? choiceValue.selectedRef.slice(0, 200)
    : '';
  const selectedChoice = choiceItems.find(item => item.resourceId === selectedRef) || null;
  const missingChoiceCount = choiceValue
    ? Math.max(0, Math.min(6, Number(choiceValue.missingCount) || 0))
    : 0;
  const grouped = choiceValue && ['one', 'count', 'all'].includes(choiceValue.rule);
  const choiceBoard = choiceValue && (choiceItems.length >= 1 || grouped)
    ? {
      rule: grouped ? choiceValue.rule : '',
      accessLabel: directionsResultText(choiceValue.accessLabel, '', 240),
      accessProgress: directionsResultText(choiceValue.accessProgress, '', 20),
      unavailable: choiceValue.unavailable === true,
      answerTitle: text('directions.my_answer', 'My explanation'),
      answerSupport: grouped ? directionsBoardSupport(text, 'paper') : '',
      reviewTitle: text('directions.review_space', 'Teacher review'),
      paperNote: text('directions.paper_print', 'Mark the activities you used. Write, speak, draw or use paper to show your thinking.'),
      title: directionsResultText(choiceValue.title, text('directions.choice_board_title', 'Choose an activity', 120), 120),
      prompt: directionsResultText(choiceValue.prompt, text('directions.choice_board_prompt', 'Pick one activity to work on first. You can return here and choose another later.', 240), 240),
      items: choiceItems,
    }
    : null;

  const explanationGoal = grouped ? goals.find(goal => goal.response) : null;
  const accessGoal = grouped ? goals.find(goal => goal.kind === 'choice') : null;
  const counted = grouped ? choiceItems.filter(item => item.observed || item.reported || item.paper) : [];
  const boardLeft = grouped && Number.isInteger(choiceValue.required) ? Math.max(0, choiceValue.required - counted.length) : null;
  const boardNext = !grouped || choiceBoard.unavailable ? ''
    : accessGoal?.done && explanationGoal?.done ? text('directions.both_ready', 'Activity and explanation checked. See below for any other goals.')
    : accessGoal?.done ? text('directions.explain_next', 'You have enough activities. Show how you know.')
    : boardLeft === 1 ? text('directions.one_more', 'Choose one more activity.')
    : boardLeft > 1 ? tr('directions.more_activities', 'Choose {n} more activities.', { n: boardLeft })
    : text('directions.choose_next', 'Choose an activity to continue.');
  const separateGoals = item => goals.filter(goal => goal.resourceRef === item.resourceId && !goal.missing && !goal.done && ['time', 'game', 'responded', 'completed'].includes(goal.kind));
  const focusResponse = event => {
    const root = event.currentTarget.closest('[data-directions-result]');
    const control = root?.querySelector('[data-board-answer]') || root?.querySelector('[data-board-mode]');
    control?.focus();
  };

  const visitedCount = stations.filter(station => station.visited).length;
  const doneCount = goals.filter(goal => goal.done).length;
  // A goal whose resource is not in this pack can never tick, so it is not counted.
  const goalTotal = goals.filter(goal => !goal.missing).length;
  const showMap = showQuestMap === true;
  const mapWidth = Math.max(340, 100 + stations.length * 88, goals.length ? 120 + (goals.length - 1) * 92 : 0);
  const nodeX = index => 100 + index * 88;
  const nodeY = index => 50 + (index % 2) * 26;
  const goalX = index => 70 + index * 92;
  const goalResourceIndex = goal => goal.resourceRef
    ? stations.findIndex(station => station.id === goal.resourceRef)
    : -1;
  const travelTo = station => {
    if (station && station.id) onTravel(station.id);
  };

  const mapAriaLabel = text('mapSummary', 'Quest map') + ': ' + visitedCount + '/' + stations.length + ' '
    + text('stationsVisited', 'stations visited')
    + (goalTotal ? ', ' + doneCount + '/' + goalTotal + ' ' + text('goals', 'goals') : '');
  const trustedBodyHtml = typeof bodyHtml === 'string' ? bodyHtml : '';
  const cleanBody = trustedBodyHtml && typeof window !== 'undefined' && typeof window.sanitizeHtml === 'function'
    ? window.sanitizeHtml(trustedBodyHtml) : '';
  const opening = !choiceBoard && ![1, 2].includes(directionGuide?.pace)
    ? directionsPictureStart(cleanBody, goals[0], stations) : null;
  const visibleBody = opening ? window.sanitizeHtml(opening.later) : cleanBody;
  const resolvedTitle = directionsResultText(title, text('directions.title', 'Lesson Directions'), 140);
  const speakingState = typeof React.useState === 'function' ? React.useState(false) : [false, directionsResultNoop];
  const isSpeaking = speakingState[0];
  const updateSpeaking = speakingState[1];
  const [speechNotice, updateSpeechNotice] = typeof React.useState === 'function'
    ? React.useState(null) : [null, directionsResultNoop];
  const speechRun = typeof React.useRef === 'function' ? React.useRef(0) : { current: 0 };
  const goalFilterState = typeof React.useState === 'function' ? React.useState('all') : ['all', directionsResultNoop];
  const goalFilter = goalFilterState[0];
  const updateGoalFilter = goalFilterState[1];
  const copiedState = typeof React.useState === 'function' ? React.useState(false) : [false, directionsResultNoop];
  const checklistCopied = copiedState[0];
  const updateChecklistCopied = copiedState[1];
  const copyNoticeState = typeof React.useState === 'function' ? React.useState('') : ['', directionsResultNoop];
  const copyNotice = copyNoticeState[0];
  const updateCopyNotice = copyNoticeState[1];
  const copyTimerRef = typeof React.useRef === 'function' ? React.useRef(null) : { current: null };
  const openGoals = goals.filter(goal => !goal.missing && !goal.done);
  const openGoalCount = openGoals.length;
  // A shortcut to a goal can point past an earlier resource. Keep the order
  // visible and never promise that navigation earned a game, time or response.
  const linkedGoals = nextStation ? openGoals.filter(goal => goal.resourceRef === nextStation.id) : [];
  const activeCard = grouped && choiceItems.find(item => item.resourceId === nextStation?.id);
  const goalLink = !!(nextStation && (linkedGoals.length || (nextGoalLabel && !activeCard)));
  const lessonOrder = !grouped && Array.isArray(orderedIds) ? new Set(orderedIds) : null;
  const firstUnopened = !grouped && goalLink ? stations.find(station => !station.visited && (!lessonOrder || lessonOrder.has(station.id))) : null;
  const orderStation = firstUnopened && firstUnopened.id !== nextStation.id ? firstUnopened : null;
  const answerNext = grouped && accessGoal?.done && !explanationGoal?.done && !goalLink;
  const optionNext = !goalLink && activeCard && !accessGoal?.done;
  const routeLabel = goalLink ? text('directions.map_work_goal', 'Work on a goal')
    : optionNext ? text('directions.map_pick_option', 'One option') : lessonOrder
    ? text('resource_nav.continue_lesson', 'Continue lesson') : text('mapNextLabel', 'Go here next');
  const orderLabel = text('directions.map_order_action', 'First unopened in lesson order');
  const routeReason = linkedGoals.some(goal => goal.kind === 'game')
    ? text('directions.map_game_reason', 'Play the game to meet its goal. Opening it records a visit.')
    : linkedGoals.some(goal => ['time', 'responded', 'completed'].includes(goal.kind))
      ? text('directions.map_task_reason', 'Open the activity, then do the work for this goal.') : '';
  const routeGoals = linkedGoals.length ? linkedGoals.map(goal => goal.label) : nextGoalLabel ? [nextGoalLabel] : [];
  const routeNoteId = typeof React.useId === 'function' ? React.useId() : 'directions-route-note';
  const goalProgressPct = goalTotal > 0 ? Math.round((doneCount / goalTotal) * 100) : 0;
  const stationProgressPct = stations.length > 0 ? Math.round((visitedCount / stations.length) * 100) : 0;
  const canFilterGoals = goals.length >= 3 && openGoalCount > 0 && doneCount > 0;
  const effectiveGoalFilter = canFilterGoals && goalFilter === 'open' ? 'open' : 'all';
  const displayedGoals = effectiveGoalFilter === 'open' ? openGoals : goals;
  const hasManualGoals = displayedGoals.some(goal => !goal.missing && goal.kind === 'manual' && !goal.response);
  const hasAutomaticGoals = displayedGoals.some(goal => !goal.missing && goal.kind !== 'manual');
  let goalNote = '';
  if (hasManualGoals && hasAutomaticGoals) {
    goalNote = text('signalsNote', 'Check the boxes yourself. Other available goals update on this device as you work.', 500);
  } else if (hasManualGoals) {
    goalNote = text('directions.goals_manual_note', 'Check a box when you meet that goal. Select it again to uncheck it.', 500);
  } else if (hasAutomaticGoals) {
    goalNote = text('directions.goals_automatic_note', 'These goals update on this device as you work.', 500);
  }
  const pendingGoalFocus = typeof React.useRef === 'function' ? React.useRef(null) : { current: null };
  if (grouped) goalNote = text('directions.access_note', 'Activity progress records what you opened or marked on paper. Your explanation is a self-check for your teacher to review.');
  const goalControls = 'li input[type="checkbox"], [data-directions-goal-jump], [data-board-share]';
  const keepGoalFocus = box => {
    if (effectiveGoalFilter === 'open' && box && box.ownerDocument.activeElement === box) {
      const group = box.closest('[data-help-key="directions_goals"]');
      if (group) pendingGoalFocus.current = { group, box, index: Array.from(group.querySelectorAll(goalControls)).indexOf(box) };
    }
  };
  const toggleGoal = (goal, box) => {
    if (box?.checked) keepGoalFocus(box);
    onToggleManual(goal.id);
  };
  const mountedRef = typeof React.useRef === 'function' ? React.useRef(true) : { current: true };
  const speakingRef = typeof React.useRef === 'function' ? React.useRef(false) : { current: false };
  speakingRef.current = isSpeaking;
  const speechListenerRef = typeof React.useRef === 'function' ? React.useRef(null) : { current: null };
  const detachSpeechListener = () => {
    if (speechListenerRef.current && typeof window !== 'undefined') {
      window.removeEventListener('allo-speech-state', speechListenerRef.current);
    }
    speechListenerRef.current = null;
  };
  if (typeof React.useEffect === 'function') {
    // A checked row disappears from To do. Keep the learner at the same list
    // position only if that removal left focus on the document itself.
    React.useEffect(() => {
      const pending = pendingGoalFocus.current;
      if (!pending) return;
      pendingGoalFocus.current = null;
      const { group, box, index } = pending;
      if (box.isConnected || !group.isConnected || index < 0) return;
      const doc = group.ownerDocument;
      if (doc.activeElement !== doc.body) return;
      const controls = group.querySelectorAll(goalControls);
      const next = controls[Math.min(index, controls.length - 1)] || group.querySelector('[data-directions-goal-filter="open"]');
      if (next) next.focus();
    });
    React.useEffect(() => {
      _ensureDirectionsResultA11yCss();
      mountedRef.current = true;
      const clearNotice = () => updateSpeechNotice(null);
      if (typeof window !== 'undefined') window.addEventListener?.('alloflow-mute-changed', clearNotice);
      return () => {
        mountedRef.current = false;
        speechRun.current++;
        if (typeof window !== 'undefined') window.removeEventListener?.('alloflow-mute-changed', clearNotice);
        detachSpeechListener();
        if (copyTimerRef.current) {
          clearTimeout(copyTimerRef.current);
          copyTimerRef.current = null;
        }
        if (!speakingRef.current || typeof window === 'undefined') return;
        try { if (window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.stop === 'function') window.AlloSpeechPlayer.stop(); } catch (_) {}
        try { if (window.speechSynthesis && typeof window.speechSynthesis.cancel === 'function') window.speechSynthesis.cancel(); } catch (_) {}
      };
    }, []);
    React.useEffect(() => {
      updateChecklistCopied(false);
      updateCopyNotice('');
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
        copyTimerRef.current = null;
      }
    }, [resolvedTitle, trustedBodyHtml]);
  }
  const htmlToStructuredLines = (rawHtml) => {
    if (!rawHtml) return '';
    const withBreaks = String(rawHtml)
      .replace(/<\s*br\s*\/?>/gi, '\n')
      .replace(/<\/\s*(?:p|div|li|h[1-6]|tr)\s*>/gi, '\n')
      .replace(/<\s*li\b[^>]*>/gi, '- ');
    if (typeof window !== 'undefined' && typeof window.sanitizeHtml === 'function' && typeof document !== 'undefined') {
      try {
        const scratch = document.createElement('div');
        scratch.innerHTML = window.sanitizeHtml(withBreaks);
        return String(scratch.textContent || '')
          .split(/\r?\n/)
          .map(line => line.replace(/[ \t]+/g, ' ').trim())
          .filter(Boolean)
          .join('\n');
      } catch (_) {}
    }
    if (typeof DOMParser === 'function') {
      try {
        const parsedDoc = new DOMParser().parseFromString(withBreaks, 'text/html');
        parsedDoc.querySelectorAll('script,style').forEach(node => node.remove());
        return String((parsedDoc.body && parsedDoc.body.textContent) || '')
          .split(/\r?\n/)
          .map(line => line.replace(/[ \t]+/g, ' ').trim())
          .filter(Boolean)
          .join('\n');
      } catch (_) {}
    }
    return withBreaks.replace(/<[^>]+>/g, ' ').split(/\r?\n/).map(line => line.replace(/[ \t]+/g, ' ').trim()).filter(Boolean).join('\n');
  };
  const htmlToPlainText = (rawHtml) => {
    if (!rawHtml) return '';
    if (typeof window !== 'undefined' && typeof window.sanitizeHtml === 'function' && typeof document !== 'undefined') {
      try {
        const scratch = document.createElement('div');
        scratch.innerHTML = window.sanitizeHtml(rawHtml);
        return String(scratch.textContent || '').replace(/\s+/g, ' ').trim();
      } catch (_) {}
    }
    if (typeof DOMParser === 'function') {
      try {
        const parsedDoc = new DOMParser().parseFromString(String(rawHtml), 'text/html');
        parsedDoc.querySelectorAll('script,style').forEach(node => node.remove());
        return String((parsedDoc.body && parsedDoc.body.textContent) || '').replace(/\s+/g, ' ').trim();
      } catch (_) {}
    }
    return String(rawHtml).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  };
  const speakDirections = (part) => {
    const plainBody = htmlToPlainText(trustedBodyHtml);
    const goalLines = goals.filter(g => !g.missing && g.label).map(g => g.label);
    const parts = [resolvedTitle];
    if (plainBody) parts.push(plainBody);
    if (orderStation) parts.push(orderLabel + '. ' + (orderStation.title || orderStation.typeLabel));
    if (goalLink) parts.push([routeLabel, nextStation.title || nextStation.typeLabel, routeReason].filter(Boolean).join('. '));
    if (choiceBoard && choiceBoard.prompt) parts.push(choiceBoard.title + '. ' + choiceBoard.prompt);
    if (grouped) {
      if (boardNext) parts.push(boardNext);
      choiceItems.forEach(item => {
        parts.push([item.label, item.description, ...separateGoals(item).map(goal => goal.label)].filter(Boolean).join('. '));
      });
    }
    if (goalLines.length) parts.push(text('yourGoals', 'Your goals') + ': ' + goalLines.join('. '));
    const speechText = part === 'task' && opening
      ? [opening.prompt + '.', opening.task, opening.check + '.', opening.question].join(' ')
      : parts.join('. ').trim();
    if (!speechText || typeof window === 'undefined') return;
    const player = window.AlloSpeechPlayer;
    const run = ++speechRun.current;
    const current = () => mountedRef.current && run === speechRun.current;
    const done = () => {
      if (!current()) return;
      detachSpeechListener();
      updateSpeaking(false);
    };
    const notice = message => {
      if (!current()) return;
      done();
      updateSpeechNotice({ task: part === 'task', message });
    };
    const unavailable = () => notice(text('directions.audio_unavailable', 'Read-aloud is unavailable right now. Try again or read the text on screen.'));
    updateSpeechNotice(null);
    detachSpeechListener();
    if (isSpeaking) {
      try { if (player && typeof player.stop === 'function') player.stop(); } catch (_) {}
      try { if (window.speechSynthesis && typeof window.speechSynthesis.cancel === 'function') window.speechSynthesis.cancel(); } catch (_) {}
      updateSpeaking(false);
      return;
    }
    try {
      if (window.__alloMuted === true || window._alloGlobalMute === true || window._alloGlobalMuted === true ||
          window.__alloFlowMuted === true || window.__alloSoundMuted === true ||
          (typeof window.__alloIsGlobalMuted === 'function' && window.__alloIsGlobalMuted()) ||
          (typeof window.__alloIsTtsOff === 'function' && window.__alloIsTtsOff()) ||
          (typeof window.__alloIsTtsDisabled === 'function' && window.__alloIsTtsDisabled())) {
        notice(text('directions.audio_muted', 'Sound is off. Turn on read-aloud in AlloFlow to listen.'));
        return;
      }
    } catch (_) {}
    if (player && typeof player.speak === 'function') {
      if (typeof player.isPlaying === 'function' && player.isPlaying() && typeof player.stop === 'function') {
        player.stop();
      }
      let ourId = null;
      const onState = (e) => {
        const d = (e && e.detail) || {};
        if (ourId === null) { if (d.isPlaying) ourId = d.currentId; return; }
        if (!d.isPlaying || d.currentId !== ourId) done();
      };
      speechListenerRef.current = onState;
      window.addEventListener('allo-speech-state', onState);
      updateSpeaking(true);
      try {
        Promise.resolve(player.speak(speechText)).then(result => {
          // The shared player reports failures for active sessions itself.
          if (result === null && ourId === null) unavailable();
        }, unavailable);
      } catch (_) { unavailable(); }
    } else if (typeof window.speechSynthesis?.speak === 'function' && typeof window.SpeechSynthesisUtterance === 'function') {
      if (typeof window.speechSynthesis.cancel === 'function') window.speechSynthesis.cancel();
      const utterance = new window.SpeechSynthesisUtterance(speechText);
      const rawRate = Number(window.__alloPlaybackRate);
      utterance.rate = Number.isFinite(rawRate) && rawRate > 0 ? Math.max(0.5, Math.min(2, rawRate)) : 1;
      utterance.volume = Number.isFinite(window.__alloVoiceVolume) ? Math.max(0, Math.min(1, window.__alloVoiceVolume)) : 1;
      utterance.onend = done;
      utterance.onerror = event => {
        if (event?.error === 'canceled' || event?.error === 'interrupted') done();
        else unavailable();
      };
      updateSpeaking(true);
      (function(_u){try{if(typeof window!=="undefined"){if((typeof window.__alloIsGlobalMuted==="function"&&window.__alloIsGlobalMuted())||window._alloGlobalMute===true||window._alloGlobalMuted===true||window.__alloFlowMuted===true||window.__alloSoundMuted===true||(typeof window.__alloIsTtsOff==="function"&&window.__alloIsTtsOff())||(typeof window.__alloIsTtsDisabled==="function"&&window.__alloIsTtsDisabled())){try{if(_u&&typeof _u.onend==="function")_u.onend();}catch(_){}return;}if(_u){if(!_u.lang||!/^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(String(_u.lang))){var _dl=(typeof document!=="undefined"&&document.documentElement&&document.documentElement.lang)||"en";_u.lang=/^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(_dl)?_dl:"en";}if(typeof window.__alloVoiceVolume==="number"&&isFinite(window.__alloVoiceVolume))_u.volume=Math.max(0,Math.min(1,window.__alloVoiceVolume));if(typeof window.__alloPlaybackRate==="number"&&isFinite(window.__alloPlaybackRate)&&window.__alloPlaybackRate>0)_u.rate=Math.max(0.5,Math.min(2,window.__alloPlaybackRate));}}}catch(_){}window.speechSynthesis.speak(_u);})(utterance);
    } else unavailable();
  };

  const canDownloadChecklist = typeof document !== 'undefined' && typeof document.createElement === 'function' && typeof Blob === 'function' && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function';
  const downloadDirectionsChecklist = () => {
    if (!canDownloadChecklist) return;
    try {
      let activeReadingTheme = 'default';
      try {
        const rootEl = typeof document !== 'undefined' ? document.documentElement : null;
        const bodyEl = typeof document !== 'undefined' ? document.body : null;
        const rt = (typeof window !== 'undefined' && window.__alloActiveReadingTheme && window.__alloActiveReadingTheme()) || (rootEl && rootEl.getAttribute ? rootEl.getAttribute('data-reading-theme') : '');
        if (rt && rt !== 'default') activeReadingTheme = rt;
        else if ((rootEl && rootEl.classList.contains('theme-contrast')) || (bodyEl && bodyEl.classList.contains('theme-contrast'))) activeReadingTheme = 'highContrast';
        else if ((rootEl && (rootEl.classList.contains('theme-dark') || rootEl.classList.contains('dark'))) || (bodyEl && (bodyEl.classList.contains('theme-dark') || bodyEl.classList.contains('dark')))) activeReadingTheme = 'dark';
      } catch (_) {}
      const html = directionsBuildChecklistHtml({
        title: resolvedTitle,
        bodyText: htmlToPlainText(trustedBodyHtml),
        goals,
        choiceBoard,
        stations,
        readingTheme: activeReadingTheme,
      });
      const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const rawDirTitle = String(resolvedTitle || '').trim();
      const _fnvDir = (v) => { let h = 2166136261 >>> 0; for (let i = 0; i < v.length; i++) { h ^= v.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return ('00000000' + h.toString(16)).slice(-8); };
      let slug = '';
      try { slug = rawDirTitle.normalize('NFC').replace(/[^\p{L}\p{M}\p{N}]+/gu, '_').replace(/^_+|_+$/g, '').slice(0, 48); }
      catch (_) { slug = rawDirTitle.replace(/[^a-z0-9]+/gi, '_').replace(/^_+|_+$/g, '').slice(0, 48); }
      if (!slug && rawDirTitle) slug = 'directions_' + _fnvDir(rawDirTitle);
      slug = slug || 'directions';
      a.download = `${slug}_checklist.html`;
      document.body.appendChild(a);
      try { a.click(); } finally { a.remove(); setTimeout(() => { try { URL.revokeObjectURL(url); } catch (_) {} }, 1500); }
    } catch (_) {}
  };

  const copyDirectionsChecklist = () => {
    const payload = directionsBuildChecklistText({
      title: resolvedTitle,
      bodyText: htmlToStructuredLines(trustedBodyHtml),
      goals,
      choiceBoard,
      stations,
    });
    if (!payload) return;
    const onCopied = () => {
      if (!mountedRef.current) return;
      updateChecklistCopied(true);
      const msg = tr('directions_result.checklist_copied_sr', 'Directions checklist copied to clipboard.');
      updateCopyNotice(msg);
      try {
        if (typeof announceToSR === 'function' && announceToSR !== directionsResultNoop) announceToSR(msg);
        else if (typeof window !== 'undefined' && typeof window.announceToScreenReader === 'function') window.announceToScreenReader(msg);
      } catch (_) {}
      try {
        const toastFn = (typeof addToast === 'function' && addToast !== directionsResultNoop)
          ? addToast
          : (typeof window !== 'undefined' && typeof window.__alloAddToast === 'function' ? window.__alloAddToast : null);
        if (toastFn) toastFn(tr('directions_result.checklist_copied_toast', 'Copied checklist to clipboard.'), 'success');
      } catch (_) {}
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => {
        copyTimerRef.current = null;
        if (mountedRef.current) updateChecklistCopied(false);
      }, 2000);
    };
    const fallbackExecCopy = () => {
      let area = null;
      let copied = false;
      try {
        if (typeof document !== 'undefined' && document.body) {
          area = document.createElement('textarea');
          area.value = payload;
          area.readOnly = true;
          area.tabIndex = -1;
          area.ariaHidden = 'true';
          area.style.cssText = 'position:fixed;left:-9999px;top:-9999px;opacity:0;pointer-events:none';
          document.body.appendChild(area);
          area.select();
          copied = typeof document.execCommand === 'function' && !!document.execCommand('copy');
        }
      } catch (_) { copied = false; } finally {
        try { if (area && area.parentNode) area.parentNode.removeChild(area); } catch (_) {}
      }
      if (copied) onCopied();
      else if (mountedRef.current) updateCopyNotice(tr('directions_result.checklist_copy_failed', 'Could not copy checklist automatically.'));
    };
    const navCopy = () => {
      if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        Promise.resolve(navigator.clipboard.writeText(payload)).then(onCopied).catch(fallbackExecCopy);
      } else {
        fallbackExecCopy();
      }
    };
    if (typeof window !== 'undefined' && typeof window.alloCopyText === 'function') {
      Promise.resolve(window.alloCopyText(payload)).then(ok => {
        if (ok) { onCopied(); return; }
        navCopy();
      }).catch(navCopy);
    } else {
      navCopy();
    }
  };

  return (
    <div data-directions-result="true" data-directions-compact={opening ? '' : undefined} data-help-key="directions_result_panel" className="max-w-2xl mx-auto p-4">
      <div className="bg-white rounded-2xl border-2 border-amber-200 shadow-lg p-5">
        <span role="status" aria-live="polite" className="sr-only">{copyNotice}</span>
        <div data-directions-heading="true" className="flex items-start gap-2 mb-3">
          <ClipboardList size={20} className="text-amber-700 shrink-0 mt-1" aria-hidden="true" />
          <h1 className="text-lg font-bold text-slate-800 flex-1 min-w-0">{resolvedTitle}</h1>
        </div>
        {adjustmentPanel}
        <div data-directions-actions="true" className="flex flex-wrap items-stretch gap-2 mb-3">
          <button
            type="button"
            data-directions-listen="true"
            aria-pressed={isSpeaking}
            onClick={speakDirections}
            aria-label={isSpeaking ? text('stopListening', 'Stop listening') : text('listenDirections', 'Listen to directions')}
            className={`min-h-11 text-xs font-bold border rounded-lg px-2.5 py-1 transition-all motion-reduce:transition-none flex-shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700 ${isSpeaking ? 'text-rose-900 bg-rose-100 border-rose-300 hover:bg-rose-200' : 'text-amber-900 bg-amber-50 border-amber-300 hover:bg-amber-100'}`}
          >
            {isSpeaking ? '⏹️ ' + text('stopListening', 'Stop') : '🔊 ' + text('listen', 'Listen')}
          </button>
          <button
            type="button"
            data-directions-copy="true"
            onClick={copyDirectionsChecklist}
            title={tr('directions_result.copy_checklist_tip', 'Copy checklist steps for LMS or take-home instructions')}
            className={`min-h-11 text-xs font-bold border rounded-lg px-2.5 py-1 transition-all motion-reduce:transition-none flex-shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700 ${checklistCopied ? 'text-emerald-800 bg-emerald-50 border-emerald-200' : 'text-slate-700 bg-white border-slate-300 hover:bg-slate-50'}`}
          >
            <span aria-hidden="true">{checklistCopied ? '✓' : '📋'}</span>{' '}
            {checklistCopied ? tr('directions_result.copied_short', 'Copied') : tr('directions_result.copy_checklist', 'Copy checklist')}
          </button>
          {canDownloadChecklist && (
            <button
              type="button"
              data-directions-download-html="true"
              onClick={downloadDirectionsChecklist}
              title={tr('directions_result.download_offline_html_checklist_aria', 'Download offline HTML checklist')}
              className="min-h-11 text-xs font-bold border rounded-lg px-2.5 py-1 text-slate-700 bg-white border-slate-300 hover:bg-slate-50 transition-all motion-reduce:transition-none flex-shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700"
            >
              <span aria-hidden="true">📄 </span>{text('directions.save_checklist', 'Save checklist')}
              <span className="sr-only">{' ' + text('directions.offline_html', 'for offline use (HTML)')}</span>
            </button>
          )}
          <button
            type="button"
            data-directions-open-readalong="true"
            onClick={() => {
              const plainBody = htmlToPlainText(trustedBodyHtml);
              const goalLines = goals.filter(g => !g.missing && g.label).map((g, i) => `${i + 1}. ${g.label}`);
              const passage = [plainBody, goalLines.length ? ('Goals:\n' + goalLines.join('\n')) : ''].filter(Boolean).join('\n\n').trim();
              if (!passage) return;
              const base = (typeof window !== 'undefined' && /^(?:localhost|127\.0\.0\.1)$/i.test(window.location?.hostname || ''))
                ? './packets-read-along.html'
                : 'https://alloflow-cdn.pages.dev/packets-read-along.html';
              const url = base + '#title=' + encodeURIComponent(String(resolvedTitle || 'Directions').slice(0, 100))
                + '&lang=en&passage=' + encodeURIComponent(passage.slice(0, 3200)) + '&from=alloflow';
              if (typeof window !== 'undefined' && typeof window.open === 'function') window.open(url, '_blank', 'noopener,noreferrer');
            }}
            title={tr('directions_result.open_offline_readalong_title', 'Open in AlloFlow Packets to build an offline read-along audio file for these directions')}
            className="min-h-11 text-xs font-bold border rounded-lg px-2.5 py-1 text-teal-800 bg-white border-teal-300 hover:bg-teal-50 transition-all motion-reduce:transition-none flex-shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
          >
            Offline Read-Along →
          </button>
          {stations.length > 0 && (
            <button
              type="button"
              data-help-key="directions_quest_map"
              onClick={onToggleMap}
              aria-pressed={showMap}
              title={(showMap ? text('mapHide', 'Hide map') : text('mapShow', 'Quest map')) + ' (' + text('mapSummary', 'Interactive station map') + ')'}
              className={`min-h-11 text-xs font-bold border rounded-lg px-2 py-1 transition-all motion-reduce:transition-none flex-shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700 ${showMap ? 'text-white bg-indigo-600 border-indigo-600 hover:bg-indigo-700' : 'text-indigo-700 bg-indigo-50 border-indigo-200 hover:border-indigo-400'}`}
            >
              🗺️ {showMap ? text('mapHide', 'Hide map') : text('mapShow', 'Quest map')}
            </button>
          )}
        </div>

        <div role="status" className="text-sm font-medium">
          {speechNotice && !speechNotice.task && <p className="mb-3">{speechNotice.message}</p>}
        </div>
        {opening && (
          <section data-directions-start="" className="mb-4 text-start" dir="auto">
            <h2 className="text-lg font-bold">{bt(opening.title)}</h2>
            <p className="mt-1">{bt(opening.example)}</p>
            <div data-start-task="" className="mt-3 rounded-xl border border-indigo-200 bg-indigo-50 p-3 text-indigo-950">
              <h3 className="font-bold">{bt(opening.prompt)}</h3>
              <p className="mt-1">{bt(opening.task)}</p>
              <div className="flex flex-wrap gap-2 mt-3">
                <button type="button" data-start-picture="" className="min-h-11 rounded-lg px-3 py-2 bg-indigo-700 text-white text-sm font-bold"
                    onClick={() => travelTo(opening.station)}>
                  <span aria-hidden="true">{opening.station.icon} </span>
                  {text('directions.open_picture', 'Open picture')}
                  <span className="sr-only">{' ' + (opening.station.title || opening.station.typeLabel)}</span>
                </button>
                <button type="button" data-start-listen="" className="min-h-11 rounded-lg px-3 py-2 border border-indigo-300 bg-white text-indigo-800 text-sm font-bold"
                    aria-pressed={isSpeaking} onClick={() => speakDirections('task')}>
                  {isSpeaking ? text('stopListening', 'Stop listening') : text('directions.listen_to_task', 'Listen to task')}
                </button>
              </div>
              <div role="status" className="text-sm font-medium">
                {speechNotice?.task && <p className="mt-2">{speechNotice.message}</p>}
              </div>
            </div>
            <h3 className="font-bold mt-3">{bt(opening.check)}</h3>
            <p className="mt-1">{bt(opening.question)}</p>
            <label className="min-h-11 flex items-center gap-2 cursor-pointer font-semibold text-sm mt-1">
              <input type="checkbox" data-start-goal="" className="w-4 h-4 accent-emerald-600 flex-shrink-0"
                checked={opening.goal.done} onChange={() => onToggleManual(opening.goal.id)} />
              <span><span className="sr-only">{text('directions.short_goal', 'Short lesson goal') + '. '}</span>{bt(opening.goal.label)}</span>
            </label>
            <p className="text-sm">{bt(opening.stop)}</p>
          </section>
        )}

        {showMap && stations.length > 0 && (
          <div data-quest-map-card="true" className="mb-4 overflow-x-auto rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50/60 to-amber-50/40 p-2">
            <svg
              role="group"
              aria-label={mapAriaLabel}
              viewBox={'0 0 ' + mapWidth + ' ' + (goals.length ? 186 : 126)}
              style={{ minWidth: mapWidth * 0.75 + 'px' }}
              className="w-full h-auto"
              onKeyDown={event => directionsHandleGroupNavKey(event, '[data-quest-station]', false)}
            >
              <line
                x1="34"
                y1="62"
                x2={nodeX(0)}
                y2={nodeY(0)}
                stroke={stations[0] && stations[0].visited ? '#059669' : '#cbd5e1'}
                strokeWidth="2.5"
                strokeDasharray={stations[0] && stations[0].visited ? 'none' : '4 3'}
              />
              {stations.slice(0, -1).map((station, index) => (
                <line
                  key={'e' + station.id}
                  x1={nodeX(index)}
                  y1={nodeY(index)}
                  x2={nodeX(index + 1)}
                  y2={nodeY(index + 1)}
                  stroke={station.visited && stations[index + 1].visited ? '#059669' : '#cbd5e1'}
                  strokeWidth="2.5"
                  strokeDasharray={station.visited && stations[index + 1].visited ? 'none' : '4 3'}
                />
              ))}
              {goals.map((goal, index) => {
                const resourceIndex = goalResourceIndex(goal);
                const x = goalX(index);
                const y = 150;
                const targetX = resourceIndex >= 0 ? nodeX(resourceIndex) : 34;
                const targetY = resourceIndex >= 0 ? nodeY(resourceIndex) + 12 : 74;
                return (
                  <line
                    key={'ge' + goal.id}
                    x1={x}
                    y1={y - 10}
                    x2={targetX}
                    y2={targetY}
                    stroke={goal.done ? '#059669' : '#e2e8f0'}
                    strokeWidth="1.5"
                    strokeDasharray="2 3"
                  />
                );
              })}
              <circle cx="34" cy="62" r="15" fill="#fef3c7" stroke="#d97706" strokeWidth="2.5" />
              <text x="34" y="67" textAnchor="middle" fontSize="13" aria-hidden="true">🚩</text>
              <text x="34" y="93" textAnchor="middle" fontSize="9" fill="currentColor" className="text-amber-800" fontWeight="bold">{text('mapStart', 'Start here')}</text>
              {stations.map((station, index) => {
                const x = nodeX(index);
                const y = nodeY(index);
                const isNext = !answerNext && nextStation && nextStation.id === station.id;
                const shape = directionsResultShape(station.shape, x, y, 13);
                const skin = {
                  fill: station.visited ? '#d1fae5' : station.fill,
                  stroke: station.visited ? '#059669' : station.stroke,
                  strokeWidth: 2.5,
                };
                return (
                  <g key={station.id} role="button" tabIndex={0} data-quest-station={index} className="focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-700" aria-label={(station.title || station.typeLabel) + (station.visited ? ", " + text('mapVisitedSr', 'already visited') : "")} onClick={() => travelTo(station)} onKeyDown={event => { if (event.nativeEvent?.isComposing || event.isComposing || event.keyCode === 229 || event.altKey || event.ctrlKey || event.metaKey) return; if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); travelTo(station); } }} style={{ cursor: 'pointer' }}>
                    <circle cx={x} cy={y} r={22} fill="transparent" />
                    <title>{station.title || station.typeLabel}</title>
                    {isNext && <circle cx={x} cy={y} r="20" fill="none" stroke="#f59e0b" strokeWidth="2" strokeDasharray="3 3" opacity="0.9" />}
                    {React.createElement(shape.tag, { ...shape.attrs, ...skin })}
                    <text x={x} y={y + 4} textAnchor="middle" fontSize="11" fill={station.visited ? '#065f46' : '#1e293b'} fontWeight={station.visited ? 'bold' : 'normal'} aria-hidden="true">{station.visited ? '✓' : station.icon}</text>
                    <text x={x} y={y + 27} textAnchor="middle" fontSize="8.5" fill="currentColor" className="text-slate-600">{(station.title || station.typeLabel).slice(0, 14)}</text>
                    <text x={x} y={y + 37} textAnchor="middle" fontSize="7.5" fill="currentColor" className={isNext ? 'text-amber-800' : 'text-slate-600'} fontWeight={isNext ? 'bold' : 'normal'}>{isNext ? (goalLink ? text('directions.map_goal_pin', 'GOAL') : optionNext ? text('directions.map_option_pin', 'OPTION') : text('mapNextPin', 'NEXT')) : station.typeLabel.slice(0, 16)}</text>
                  </g>
                );
              })}
              {goals.map((goal, index) => (
                <g key={'g' + goal.id}>
                  <rect data-quest-goal-pill={goal.done ? 'done' : 'todo'} x={goalX(index) - 38} y={147} width="76" height="22" rx="11" fill={goal.done ? '#d1fae5' : '#ffffff'} stroke={goal.done ? '#059669' : '#cbd5e1'} strokeWidth="1.5" />
                  <text data-quest-goal-text={goal.done ? 'done' : 'todo'} x={goalX(index)} y={161} textAnchor="middle" fontSize="8.5" fill={goal.done ? '#065f46' : '#475569'} fontWeight={goal.done ? 'bold' : 'normal'}>{(goal.done ? '✓ ' : '') + goal.label.slice(0, 14)}</text>
                </g>
              ))}
            </svg>
          </div>
        )}

        {stations.length > 0 && (
          <div data-directions-station-links="true" className="mb-4">
            {goalTotal === 0 && (
              <div className="mb-3">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-xs font-bold text-amber-800" aria-live="polite">{text('stationsVisited', 'Stations visited')} · {visitedCount}/{stations.length}</span>
                  <span className="text-xs font-bold text-slate-700">{stationProgressPct}%</span>
                </div>
                <div
                  data-directions-progress="true"
                  data-directions-progress-bar="true"
                  role="progressbar"
                  aria-label={text('stationsVisited', 'Stations visited')}
                  aria-valuenow={visitedCount}
                  aria-valuemin={0}
                  aria-valuemax={stations.length}
                  aria-valuetext={tr('directions_result.station_progress_valuetext', '{done} of {total} stations ({percent}%)', { done: visitedCount, total: stations.length, percent: stationProgressPct })}
                  className="h-2 w-full overflow-hidden rounded-full bg-slate-200"
                >
                  <div
                    className={'h-full rounded-full transition-all motion-reduce:transition-none ' + (visitedCount === stations.length ? 'bg-emerald-600' : 'bg-amber-500')}
                    style={{ width: stationProgressPct + '%' }}
                  />
                </div>
              </div>
            )}
            {!!lessonOrder?.size && !stations.some(station => lessonOrder.has(station.id) && !station.visited) && (
              <p data-lesson-order-opened="" className="mb-2 text-sm font-semibold text-slate-700">
                {text('resource_nav.steps_opened', 'You’ve opened every step in this lesson.')}
              </p>
            )}
            {answerNext ? (
              <button type="button" data-map-explain onClick={focusResponse}
                className="min-h-11 px-3 py-2 bg-indigo-700 text-white rounded-xl text-sm font-bold">
                {text('directions.jump_response', 'Go to my explanation')}
              </button>
            ) : nextStation ? (
              <div className="flex flex-wrap items-start gap-2">
                {orderStation && (
                  <button type="button" onClick={() => travelTo(orderStation)}
                    className="min-h-11 flex flex-1 items-center gap-2 px-3 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded-xl text-sm shadow-sm"
                    style={{ flexBasis: '14rem' }}>
                    <span aria-hidden="true">{orderStation.icon}</span>
                    <span data-station-title="order" className="text-start">
                      {lessonOrder && <span className="block">{text('resource_nav.continue_lesson', 'Continue lesson')}</span>}
                      <span className="block text-xs">{orderLabel}</span>
                      <bdi>{orderStation.title || orderStation.typeLabel}</bdi>
                    </span>
                    <ArrowRight size={15} data-rtl-flip="true" aria-hidden="true" />
                  </button>
                )}
                <div className="min-w-0" style={orderStation ? { flex: '1 1 14rem' } : { maxWidth: '100%' }}>
                  <button
                    type="button"
                    onClick={() => travelTo(nextStation)}
                    aria-describedby={goalLink && routeGoals.length ? routeNoteId : undefined}
                    className={'min-h-11 flex items-center gap-2 px-3 py-2 font-bold rounded-xl text-sm shadow-sm transition-all motion-reduce:transition-none ' +
                      (orderStation ? 'w-full border border-indigo-300 bg-white text-indigo-800 hover:bg-indigo-50' : 'bg-amber-500 hover:bg-amber-600 text-slate-950')}
                  >
                    <span aria-hidden="true">{nextStation.icon}</span>
                    <span data-station-title="next" className="text-start">
                      <span className="block text-xs">{routeLabel}</span>
                      <bdi>{nextStation.title || nextStation.typeLabel}</bdi>
                    </span>
                    <ArrowRight size={15} data-rtl-flip="true" aria-hidden="true" />
                  </button>
                  {goalLink && routeGoals.length > 0 && (
                    <div data-goal-route id={routeNoteId} className="mt-2 text-xs leading-relaxed text-slate-700">
                      {routeGoals.slice(0, 2).map((label, i) => <p key={i} className="font-semibold" dir="auto">{label}</p>)}
                      {routeReason && <p>{routeReason}</p>}
                    </div>
                  )}
                </div>
                {!orderStation && !lessonOrder && alternateStations.map(station => (
                  <button
                    type="button"
                    key={'alt' + station.id}
                    onClick={() => travelTo(station)}
                    className="min-h-11 flex items-center gap-1 px-2 py-1 bg-white border border-amber-200 hover:border-amber-400 text-amber-800 font-semibold rounded-lg text-xs transition-all motion-reduce:transition-none"
                  >
                    <span aria-hidden="true">{station.icon}</span>
                    <span data-station-title="alternate">{text('mapAlsoReady', 'or') + ' '}<bdi>{station.title || station.typeLabel}</bdi></span>
                  </button>
                ))}
              </div>
            ) : lessonOrder ? !lessonOrder.size && (
              <p className="text-sm font-semibold text-slate-700">{text('resource_nav.steps_unavailable', 'The lesson steps are unavailable. Explore the items below.')}</p>
            ) : (
              <p className="text-xs font-bold text-emerald-700">{visitedCount === stations.length ? text('mapAllVisited', '🎉 You have been to every station on this map.') : text('directions.map_choose_station', 'Choose a station from the map or the list below to continue.')}</p>
            )}
            <details className="mt-2">
              <summary className="min-h-11 inline-flex items-center rounded-lg px-3 py-1.5 text-xs text-indigo-700 font-bold cursor-pointer">{text('mapJumpAny', 'Go to any station')}</summary>
              <ul className="flex flex-wrap gap-1.5 mt-2 list-none p-0 m-0">
                {stations.map(station => (
                  <li key={'jump' + station.id}>
                    <button
                      type="button"
                      onClick={() => travelTo(station)}
                      className={'min-h-11 flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold border transition-all motion-reduce:transition-none ' + (station.visited ? 'bg-emerald-50 border-emerald-200 text-emerald-800 hover:border-emerald-400' : 'bg-white border-slate-200 text-slate-700 hover:border-indigo-400')}
                    >
                      <span aria-hidden="true">{station.icon}</span>
                      <span data-station-title="jump" dir="auto">{station.title || station.typeLabel}</span>
                      <span className="sr-only">{', ' + station.typeLabel + (station.visited ? ', ' + text('mapVisitedSr', 'already visited') : '')}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </details>
          </div>
        )}

        {trustedBodyHtml && [1, 2].includes(directionGuide?.pace) && <DirectionsStepGuide
          html={trustedBodyHtml} guide={directionGuide} tr={tr} />}
        {trustedBodyHtml && (
          <div
            data-directions-body="" dir="auto" className="prose prose-sm max-w-none text-slate-700 mb-4 break-words text-start"
            dangerouslySetInnerHTML={{ __html: bionicOn && visibleBody && typeof window.__alloBionicHtml === 'function'
              ? window.__alloBionicHtml(visibleBody) : visibleBody }}
          />
        )}

        {missingChoiceCount > 0 && (
          <div role="alert" className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900">
            {bt(text('missingChoices', 'Some activity choices are no longer available in this assignment. Choose from the activities still listed below or ask your teacher for an updated board.', 500))}
          </div>
        )}

        {choiceBoard && (
          <section className="border-t border-indigo-100 pt-4 mb-4" aria-labelledby="directions-choice-board-title">
            <div className="flex flex-wrap items-start gap-2 mb-3">
              <div className="flex-1 min-w-0">
                <h2 id="directions-choice-board-title" className="text-base font-black text-indigo-900">{choiceBoard.title}</h2>
                <p className="text-xs text-slate-600 mt-1">{bt(choiceBoard.prompt)}</p>
              </div>
              <span className="text-xs font-bold uppercase tracking-wide rounded-full px-2 py-1 bg-indigo-50 text-indigo-700 border border-indigo-200">{choiceBoard.items.length} {choiceBoard.items.length === 1 ? text('directions.choice', 'choice') : text('choices', 'choices')}</span>
            </div>
            {grouped && <div className="mb-2 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-sm text-indigo-950">
              <p className="font-bold" role="status" data-board-progress>{choiceBoard.accessLabel} · {choiceBoard.accessProgress}</p>
              <p className="mt-1 text-xs">{text('directions.open_from_board', 'Open activities from this board or its map. If you worked on paper, mark the card here. Then explain your thinking below.')}</p>
              {boardNext && <p data-board-next className="mt-1 font-bold">{boardNext}</p>}
              {accessGoal?.done && explanationGoal && !explanationGoal.done && <button type="button" data-board-jump
                onClick={focusResponse} className="mt-2 min-h-11 rounded-lg bg-indigo-700 px-3 py-2 text-xs font-bold text-white hover:bg-indigo-800 focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2">
                {text('directions.jump_response', 'Go to my explanation')}
              </button>}
              {choiceBoard.unavailable && <p role="alert" className="mt-1 text-xs font-bold text-rose-800">{text('directions.rule_unavailable', 'There are too few available cards for this goal. Ask your teacher to update the pack.')}</p>}
            </div>}
            {selectedChoice && !grouped && (
              <p role="status" className="mb-3 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-900">
                {text('selectedPrefix', 'Selected') + ': ' + selectedChoice.label + '. ' + (choiceBoard.items.length > 1 ? text('selectedSuffix', 'You can choose another activity below.') : text('directions.single_choice_selected', 'You can return to this activity at any time.'))}
              </p>
            )}
            <div
              data-directions-choice-grid="true"
              className="grid grid-cols-1 sm:grid-cols-2 gap-3"
              onKeyDown={event => directionsHandleGroupNavKey(event, 'button[data-choice-card]', true)}
            >
              {choiceBoard.items.map(item => (
                <div key={item.resourceId} className="flex min-w-0 flex-col">
                <button
                  type="button"
                  data-choice-card={item.resourceId}
                  onClick={() => onChoose(item.resourceId)}
                  aria-label={text('chooseActivity', 'Choose activity') + ': ' + item.label}
                  aria-pressed={grouped ? undefined : selectedRef === item.resourceId}
                  data-choice-selected={selectedRef === item.resourceId ? 'true' : undefined}
                  className={'group flex min-h-24 items-start gap-3 rounded-xl border-2 p-3 text-start shadow-sm transition-all motion-reduce:transition-none motion-safe:hover:-translate-y-0.5 hover:border-indigo-400 hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700 ' + (selectedRef === item.resourceId ? 'border-emerald-400 bg-emerald-50 ring-2 ring-emerald-200' : 'border-indigo-100 bg-gradient-to-br from-indigo-50 to-white')}
                >
                  <span aria-hidden="true" className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-xl text-white shadow-sm">{item.icon || item.typeIcon}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-black text-slate-800">{bt(item.label)}</span>
                    <span className="mt-1 block text-xs font-bold uppercase tracking-wide text-indigo-700">{item.typeLabel}</span>
                    {item.description && <span className="mt-1 block text-xs leading-5 text-slate-600">{bt(item.description)}</span>}
                    <span className="mt-2 block text-xs font-bold text-indigo-700 group-hover:text-indigo-900">{text('openActivity', 'Open activity')} <ArrowRight size={12} data-rtl-flip="true" className="inline" aria-hidden="true" /></span>
                  </span>
                </button>
                {grouped && <div className="px-1 text-xs text-slate-800">
                  {separateGoals(item).map(goal => <p className="mt-2 break-words rounded-lg bg-amber-50 px-2 py-2 text-amber-950" data-board-separate key={goal.id}><strong>{text('directions.also_needed', 'Separate goal')}</strong> · <bdi>{goal.label}</bdi></p>)}
                  {(item.observed || item.reported) && <p className="mt-2 font-bold text-emerald-800">{item.observed
                    ? text('directions.observed', 'Opened on this device') : text('directions.reported', 'Self-reported in your file')}</p>}
                  <label className="flex min-h-11 cursor-pointer items-center gap-2">
                    <input type="checkbox" className="h-4 w-4 shrink-0" checked={item.paper} onChange={() => onPaperChoice(item.resourceId)} data-board-paper={item.resourceId} />
                    <span>{text('directions.paper_done', 'I used this activity on paper')}<span className="sr-only"> · {item.label}</span></span>
                  </label>
                </div>}
                </div>
              ))}
            </div>
            {grouped && <DirectionsBoardCheck board={choiceBoard} goal={explanationGoal} text={text} />}
            {!grouped && <p className="mt-2 text-xs text-slate-600">{bt(choiceBoard.items.length > 1 ? text('choiceHint', 'Choose one activity to begin. You can return here and choose another card later.', 300) : text('directions.single_choice_hint', 'Open the remaining activity, or ask your teacher for an updated board.', 300))}</p>}
          </section>
        )}

        {goals.length > 0 && (
          <div data-help-key="directions_goals" className="border-t border-amber-100 pt-3" role="group" aria-label={text('yourGoals', 'Your goals')}>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <p className="text-xs font-bold text-amber-700" aria-live="polite">{text('yourGoals', 'Your goals')}{goalTotal > 0 ? ' · ' + doneCount + '/' + goalTotal : ''}</p>
              {goalTotal > 0 && doneCount === goalTotal && (
                <span data-directions-all-goals-done="true" className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                  🎉 {text('directions.all_goals_done', 'All goals complete!')}
                </span>
              )}
              {canFilterGoals && (
                <div
                  className="no-print print:hidden flex items-center gap-1"
                  role="group"
                  aria-label={text('directions.goal_filter_group', 'Filter goals')}
                  onKeyDown={event => directionsHandleGroupNavKey(event, 'button[data-directions-goal-filter]', false)}
                >
                  <button
                    type="button"
                    data-directions-goal-filter="all"
                    aria-pressed={effectiveGoalFilter === 'all'}
                    onClick={() => updateGoalFilter('all')}
                    className={'min-h-11 rounded-lg border px-2.5 py-1 text-xs font-bold transition-colors motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700 ' + (effectiveGoalFilter === 'all' ? 'border-indigo-700 bg-indigo-700 text-white' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50')}
                  >
                    {text('directions.goal_filter_all', 'All')} ({goals.length})
                  </button>
                  <button
                    type="button"
                    data-directions-goal-filter="open"
                    aria-pressed={effectiveGoalFilter === 'open'}
                    onClick={() => updateGoalFilter('open')}
                    className={'min-h-11 rounded-lg border px-2.5 py-1 text-xs font-bold transition-colors motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700 ' + (effectiveGoalFilter === 'open' ? 'border-indigo-700 bg-indigo-700 text-white' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50')}
                  >
                    {text('directions.goal_filter_open', 'To do')} ({openGoalCount})
                  </button>
                </div>
              )}
            </div>
            {goalTotal > 0 && (
              <div
                data-directions-progress="true"
                data-directions-progress-bar="true"
                role="progressbar"
                aria-label={text('yourGoals', 'Your goals')}
                aria-valuenow={doneCount}
                aria-valuemin={0}
                aria-valuemax={goalTotal}
                aria-valuetext={tr('directions_result.goal_progress_valuetext', '{done} of {total} ({percent}%)', { done: doneCount, total: goalTotal, percent: goalProgressPct })}
                className="mb-3 h-2 w-full overflow-hidden rounded-full bg-slate-200"
              >
                <div
                  className={'h-full rounded-full transition-all motion-reduce:transition-none ' + (doneCount === goalTotal ? 'bg-emerald-600' : 'bg-amber-500')}
                  style={{ width: goalProgressPct + '%' }}
                />
              </div>
            )}
            <ul className="space-y-2 list-none p-0 m-0">
              {displayedGoals.map(goal => {
                const linkedStation = (!goal.done && !goal.missing && goal.resourceRef)
                  ? stations.find(station => station.id === goal.resourceRef) || null
                  : null;
                return goal.missing ? (
                <li key={goal.id} className="flex items-center gap-2" data-goal-missing="true">
                  <span className="w-4 h-4 rounded-full border-2 border-dashed border-slate-300 inline-block flex-shrink-0" aria-hidden="true" />
                  <span className="text-sm text-slate-600">{bt(goal.label)}<span className="sr-only">{', '}</span></span>
                  <span className="text-xs text-slate-600 font-semibold ms-auto flex-shrink-0">{text('goalMissing', 'Not in this pack')}</span>
                </li>
              ) : (
                <li key={goal.id} data-lesson-objective={goal.id} className={goal.kind === 'manual' ? 'min-h-11 flex items-center gap-2' : 'flex items-center gap-2'}>
                  {goal.response ? (
                    <DirectionsBoardResponse goal={goal} text={text} onUpdate={onBoardResponse} onFinish={(button, response) => { keepGoalFocus(button); onBoardResponse(response); }} />
                  ) : goal.kind === 'manual' ? (
                    <label className="min-h-11 flex items-center gap-2 cursor-pointer flex-1">
                      <input
                        type="checkbox"
                        checked={goal.done}
                        onChange={event => toggleGoal(goal, event.currentTarget)}
                        className="w-4 h-4 accent-emerald-600 flex-shrink-0"
                      />
                    <span dir="auto" className={'text-sm ' + (goal.done ? 'text-emerald-700 line-through decoration-emerald-300' : 'text-slate-700')}>
                        {bt(goal.label)}
                      </span>
                    </label>
                  ) : (
                    <>
                      {goal.done
                        ? <CheckCircle2 size={16} className="text-emerald-700 flex-shrink-0" aria-hidden="true" />
                        : <span className="w-4 h-4 rounded-full border-2 border-slate-300 inline-block flex-shrink-0" aria-hidden="true" />}
                    <span dir="auto" className={'text-sm ' + (goal.done ? 'text-emerald-700 line-through decoration-emerald-300' : 'text-slate-700')}>
                        {bt(goal.label)}
                        <span className="sr-only">{goal.done ? ', ' + text('goalDone', 'complete') : ', ' + text('goalOpen', 'not yet complete')}</span>
                      </span>
                    </>
                  )}
                  {goal.progressText && !goal.done && <span className="text-xs text-amber-700 font-bold ms-auto flex-shrink-0">{goal.progressText}</span>}
                  {linkedStation && (
                    <button
                      type="button"
                      data-directions-goal-jump={goal.id}
                      onClick={() => travelTo(linkedStation)}
                      aria-label={text('openActivity', 'Open activity') + ': ' + (linkedStation.title || linkedStation.typeLabel)}
                      className={(goal.progressText ? 'ms-1 ' : 'ms-auto ') + 'min-h-11 flex-shrink-0 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-700 hover:border-indigo-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700'}
                    >
                      {text('directions.goal_go', 'Go')} <span aria-hidden="true" data-rtl-flip="true" className="inline-block">→</span>
                    </button>
                  )}
                  {goal.done && <span className="text-xs text-emerald-700 font-bold ms-auto flex-shrink-0" aria-hidden="true">✓</span>}
                </li>
              );
              })}
            </ul>
            {goalNote && <p data-directions-goal-note="true" className="text-xs text-slate-600 mt-3">{bt(goalNote)}</p>}
          </div>
        )}
      </div>
    </div>
  );
}
DirectionsResultView.helpers = Object.freeze({
  directionsAuditChecklist,
  directionsBuildChecklistHtml,
  directionsBuildChecklistText,
});
