/**
 * AlloFlow UDL Guide Button Module
 * Auto-generated. Source: view_udl_guide_button_source.jsx
 */
(function() {
  'use strict';
  if (window.AlloModules && window.AlloModules.UDLGuideButton) {
    console.log('[CDN] UDLGuideButton already loaded, skipping');
    return;
  }
  var React = window.React;
  if (!React) { console.error('[UDLGuideButton] React not found on window'); return; }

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
@media screen {
  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-udl-guide-button="true"][aria-expanded="false"] {
    background-color: var(--allo-rt-surface-raised, #fffaf5) !important;
    border-color: var(--allo-rt-border, #a85b2f) !important;
    color: var(--allo-rt-fg, #432714) !important;
  }
  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-udl-guide-button="true"][aria-expanded="false"] :where(div,span) {
    color: var(--allo-rt-fg, #432714) !important;
  }
  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-udl-guide-button="true"][aria-expanded="false"] [class*="bg-"] {
    background-color: var(--allo-rt-surface-muted, #f6dcc9) !important;
    color: var(--allo-rt-fg, #432714) !important;
  }
  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-udl-guide-button="true"][aria-expanded="true"] {
    background-color: #3730a3 !important;
    border-color: #4338ca !important;
    color: #ffffff !important;
  }
  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-udl-guide-button="true"][aria-expanded="true"] * {
    color: #ffffff !important;
  }
  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-udl-guide-button="true"][aria-expanded="false"] {
    background-color: #1e293b !important;
    border-color: #475569 !important;
    color: #f8fafc !important;
  }
  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-udl-guide-button="true"][aria-expanded="false"] :where(div,span) {
    color: #f1f5f9 !important;
  }
  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-udl-guide-button="true"][aria-expanded="false"] [class*="bg-"] {
    background-color: #0f172a !important;
    color: #f8fafc !important;
  }
  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-udl-guide-button="true"][aria-expanded="true"] {
    background-color: #4338ca !important;
    border-color: #818cf8 !important;
    color: #ffffff !important;
  }
  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-udl-guide-button="true"][aria-expanded="true"] * {
    color: #ffffff !important;
  }
  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-udl-guide-button="true"]:focus-visible {
    outline: 3px solid #93c5fd !important;
    outline-offset: 2px !important;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-udl-guide-button="true"][aria-expanded="false"] {
    background-color: #000000 !important;
    border: 2px solid #ffff00 !important;
    color: #ffff00 !important;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-udl-guide-button="true"][aria-expanded="false"] :where(div,span) {
    color: #ffff00 !important;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-udl-guide-button="true"][aria-expanded="false"] [class*="bg-"] {
    background-color: #000000 !important;
    border: 1.5px solid #ffff00 !important;
    color: #ffff00 !important;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-udl-guide-button="true"][aria-expanded="true"] {
    background-color: #ffff00 !important;
    border: 2px solid #ffff00 !important;
    color: #000000 !important;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-udl-guide-button="true"][aria-expanded="true"] * {
    color: #000000 !important;
    background-color: transparent !important;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-udl-guide-button="true"]:focus-visible {
    outline: 3px solid #ffff00 !important;
    outline-offset: 2px !important;
  }
}
@media print {
  [data-udl-guide-button="true"] {
    display: none !important;
  }
}
`;
function _ensureUdlGuideButtonA11yCss() {
  if (typeof document === "undefined" || !document.head || typeof document.getElementById !== "function" || typeof document.createElement !== "function") return;
  if (document.getElementById("allo-udl-guide-button-a11y-css")) return;
  const s = document.createElement("style");
  s.id = "allo-udl-guide-button-a11y-css";
  s.textContent = _UDL_GUIDE_BUTTON_A11Y_CSS;
  document.head.appendChild(s);
}
_ensureUdlGuideButtonA11yCss();
function _UdlGuideButtonA11yStyle() {
  React.useEffect(() => {
    _ensureUdlGuideButtonA11yCss();
  }, []);
  return null;
}
function UDLGuideButton({ handleToggleShowUDLGuide, showUDLGuide, t: rawT, subtitle, panelId = "udl-guide-panel" } = {}) {
  if (typeof window !== "undefined" && (window.__alloQrStudentMode === true || window._alloQrBlocked === true || window.__alloStudentAiDisabled === true || window.ALLOFLOW_MANAGED_AI_POLICY && window.ALLOFLOW_MANAGED_AI_POLICY.studentAiDisabled === true)) {
    return null;
  }
  const t = typeof rawT === "function" ? rawT : (k) => k;
  const noop = () => null;
  const isComp = (c) => typeof c === "function" || c != null && typeof c === "object" && !!c.$$typeof;
  const icon = (name) => {
    if (typeof window === "undefined") return noop;
    const fromAllo = window.AlloIcons && Object.prototype.hasOwnProperty.call(window.AlloIcons, name) ? window.AlloIcons[name] : null;
    if (isComp(fromAllo)) return fromAllo;
    const fromWin = Object.prototype.hasOwnProperty.call(window, name) ? window[name] : null;
    return isComp(fromWin) ? fromWin : noop;
  };
  const MessageSquare = icon("MessageSquare");
  const ChevronDown = icon("ChevronDown");
  const ArrowRight = icon("ArrowRight");
  const prevExpandedRef = React.useRef(Boolean(showUDLGuide));
  const [liveStatus, setLiveStatus] = React.useState("");
  React.useEffect(() => {
    const next = Boolean(showUDLGuide);
    if (prevExpandedRef.current !== next) {
      prevExpandedRef.current = next;
      const label = t("sidebar.ai_guide") || "AI Guide & Assistant";
      const stateWord = next ? t("common.open") || "Open" : t("common.close") || "Closed";
      setLiveStatus(`${label}: ${stateWord}`);
    }
  }, [showUDLGuide, t]);
  return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "button",
      "data-udl-guide-button": "true",
      "aria-expanded": Boolean(showUDLGuide),
      "aria-controls": panelId || void 0,
      id: "tour-tool-udl",
      "data-help-key": "tool_udl",
      onClick: typeof handleToggleShowUDLGuide === "function" ? handleToggleShowUDLGuide : void 0,
      className: `min-h-11 w-full p-4 rounded-3xl shadow-lg shadow-indigo-500/10 flex items-center justify-between gap-2 transition-all motion-reduce:transition-none group border-2 mb-4 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 ${showUDLGuide ? "bg-indigo-800 text-white border-indigo-600 shadow-indigo-500/30" : "bg-white text-indigo-900 border-indigo-100 hover:border-indigo-300 hover:shadow-indigo-500/20"}`
    },
    /* @__PURE__ */ React.createElement(_UdlGuideButtonA11yStyle, null),
    /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-3 min-w-0 flex-1" }, /* @__PURE__ */ React.createElement("div", { className: `p-2 rounded-2xl shrink-0 ${showUDLGuide ? "bg-indigo-700" : "bg-indigo-100 text-indigo-700"}` }, /* @__PURE__ */ React.createElement(MessageSquare, { size: 20, "aria-hidden": "true" })), /* @__PURE__ */ React.createElement("div", { className: "text-start min-w-0 break-words" }, /* @__PURE__ */ React.createElement("div", { className: "font-bold text-sm leading-snug" }, t("sidebar.ai_guide")), /* @__PURE__ */ React.createElement("div", { className: `text-xs leading-snug ${showUDLGuide ? "text-indigo-100" : "text-slate-600"}` }, subtitle || t("sidebar.ai_guide_sub_plain")))),
    showUDLGuide ? /* @__PURE__ */ React.createElement(ChevronDown, { size: 20, className: "shrink-0", "aria-hidden": "true" }) : /* @__PURE__ */ React.createElement(ArrowRight, { size: 20, "aria-hidden": "true", className: "shrink-0 opacity-60 group-hover:opacity-100 transition-opacity motion-reduce:transition-none rtl:rotate-180" })
  ), /* @__PURE__ */ React.createElement("span", { role: "status", "aria-live": "polite", "aria-atomic": "true", "data-udl-guide-status": "true", className: "sr-only" }, liveStatus));
}

  window.AlloModules = window.AlloModules || {};
  window.AlloModules.UDLGuideButton = { UDLGuideButton: UDLGuideButton };
  console.log('[CDN] UDLGuideButton loaded');
})();
