/**
 * AlloFlow — UDL Guide Button Module
 *
 * Big "AI Guide & Assistant" call-to-action button shown in teacher sidebar.
 * Toggles the AlloFlow UDL guide panel.
 *
 * Extracted from AlloFlowANTI.txt lines 20700-20719 (May 2026).
 *
 * Required props:
 *   handleToggleShowUDLGuide — toggle handler
 *   showUDLGuide             — current state for chevron + style
 *   t                        — translation function
 *   subtitle                 — optional; overrides sidebar.ai_guide_sub (Independent Learner
 *                              gets a study-coach line instead of "Pedagogy")
 *
 * Icons (from window globals): MessageSquare, ChevronDown, ArrowRight
 */
const _UDL_GUIDE_BUTTON_A11Y_CSS = `
[data-udl-guide-button="true"] {
  touch-action: manipulation;
}
[data-udl-guide-button="true"]:focus-visible {
  outline: 2px solid #4f46e5;
  outline-offset: 2px;
}
@media (forced-colors: active) {
  [data-udl-guide-button="true"]:focus-visible {
    outline: 2px solid Highlight !important;
    outline-offset: 2px !important;
  }
}
@media (prefers-reduced-motion: reduce) {
  [data-udl-guide-button="true"],
  [data-udl-guide-button="true"] * {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
`;
function _ensureUdlGuideButtonA11yCss() {
  if (typeof document === 'undefined' || !document.head || typeof document.getElementById !== 'function' || typeof document.createElement !== 'function') return;
  if (document.getElementById('allo-udl-guide-button-a11y-css')) return;
  const s = document.createElement('style');
  s.id = 'allo-udl-guide-button-a11y-css';
  s.textContent = _UDL_GUIDE_BUTTON_A11Y_CSS;
  document.head.appendChild(s);
}
function _UdlGuideButtonA11yStyle() {
  React.useEffect(() => {
    _ensureUdlGuideButtonA11yCss();
  }, []);
  return null;
}

function UDLGuideButton({ handleToggleShowUDLGuide, showUDLGuide, t: rawT, subtitle, panelId = 'udl-guide-panel' } = {}) {
  if (typeof window !== 'undefined' && (window.__alloQrStudentMode === true || window._alloQrBlocked === true || window.__alloStudentAiDisabled === true || (window.ALLOFLOW_MANAGED_AI_POLICY && window.ALLOFLOW_MANAGED_AI_POLICY.studentAiDisabled === true))) {
    return null;
  }
  const t = typeof rawT === 'function' ? rawT : (k) => k;
  const noop = () => null;
  const isComp = (c) => typeof c === 'function' || (c != null && typeof c === 'object' && !!c.$$typeof);
  const icon = (name) => {
    if (typeof window === 'undefined') return noop;
    const fromAllo = window.AlloIcons && Object.prototype.hasOwnProperty.call(window.AlloIcons, name) ? window.AlloIcons[name] : null;
    if (isComp(fromAllo)) return fromAllo;
    const fromWin = Object.prototype.hasOwnProperty.call(window, name) ? window[name] : null;
    return isComp(fromWin) ? fromWin : noop;
  };
  const MessageSquare = icon('MessageSquare');
  const ChevronDown = icon('ChevronDown');
  const ArrowRight = icon('ArrowRight');

  return (
    <button
      type="button"
      data-udl-guide-button="true"
      aria-expanded={Boolean(showUDLGuide)}
      aria-controls={panelId || undefined}
      id="tour-tool-udl"
      data-help-key="tool_udl"
      onClick={typeof handleToggleShowUDLGuide === 'function' ? handleToggleShowUDLGuide : undefined}
      className={`min-h-11 w-full p-4 rounded-3xl shadow-lg shadow-indigo-500/10 flex items-center justify-between gap-2 transition-all motion-reduce:transition-none group border-2 mb-4 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 ${showUDLGuide ? 'bg-indigo-800 text-white border-indigo-600 shadow-indigo-500/30' : 'bg-white text-indigo-900 border-indigo-100 hover:border-indigo-300 hover:shadow-indigo-500/20'}`}
    >
      <_UdlGuideButtonA11yStyle />
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <div className={`p-2 rounded-2xl shrink-0 ${showUDLGuide ? 'bg-indigo-700' : 'bg-indigo-100 text-indigo-700'}`}>
          <MessageSquare size={20} aria-hidden="true" />
        </div>
        <div className="text-start min-w-0 break-words">
          <div className="font-bold text-sm leading-snug">{t('sidebar.ai_guide')}</div>
          <div className={`text-xs leading-snug ${showUDLGuide ? 'text-indigo-100' : 'text-slate-600'}`}>{subtitle || t('sidebar.ai_guide_sub_plain')}</div>
        </div>
      </div>
      {showUDLGuide
        ? <ChevronDown size={20} className="shrink-0" aria-hidden="true"/>
        : <ArrowRight size={20} aria-hidden="true" className="shrink-0 opacity-60 group-hover:opacity-100 transition-opacity motion-reduce:transition-none"/>}
    </button>
  );
}
