/**
 * AlloFlow Sidebar Tabs Nav Module
 * Auto-generated. Source: view_sidebar_tabs_nav_source.jsx
 */
(function() {
  'use strict';
  if (window.AlloModules && window.AlloModules.SidebarTabsNav) {
    console.log('[CDN] SidebarTabsNav already loaded, skipping');
    return;
  }
  var React = window.React;
  if (!React) { console.error('[SidebarTabsNav] React not found on window'); return; }

const _SIDEBAR_TABS_NAV_A11Y_CSS = `
[data-sidebar-tabs-nav="true"] :where(button, a, summary, input, select, textarea, label) {
  touch-action: manipulation;
}
[data-sidebar-tabs-nav="true"] :where(button, a, summary, input, select, textarea, [tabindex]):focus-visible {
  outline: 2px solid #4f46e5;
  outline-offset: 2px;
}
@media (forced-colors: active) {
  [data-sidebar-tabs-nav="true"] :focus-visible {
    outline: 2px solid Highlight !important;
    outline-offset: 2px !important;
  }
}
@media (prefers-reduced-motion: reduce) {
  [data-sidebar-tabs-nav="true"],
  [data-sidebar-tabs-nav="true"] * {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
@media screen {
  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-sidebar-tabs-nav="true"] [role="tablist"] {
    background-color: var(--allo-rt-surface-muted, #f6dcc9) !important;
    border-color: var(--allo-rt-border, #a85b2f) !important;
  }
  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-sidebar-tabs-nav="true"] [role="tab"] {
    color: var(--allo-rt-fg, #432714) !important;
  }
  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-sidebar-tabs-nav="true"] [role="tab"][aria-selected="true"] {
    background-color: var(--allo-rt-surface-raised, #fffaf5) !important;
    border-color: var(--allo-rt-border, #a85b2f) !important;
    color: var(--allo-rt-fg, #432714) !important;
  }
  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-sidebar-tabs-nav="true"] [role="tablist"] {
    background-color: #0f172a !important;
    border-color: #475569 !important;
  }
  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-sidebar-tabs-nav="true"] [role="tab"] {
    background-color: transparent !important;
    color: #e2e8f0 !important;
  }
  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-sidebar-tabs-nav="true"] [role="tab"][aria-selected="true"] {
    background-color: #4338ca !important;
    border-color: #818cf8 !important;
    color: #ffffff !important;
  }
  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-sidebar-tabs-nav="true"] [role="tab"][aria-selected="true"] * {
    color: #ffffff !important;
  }
  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-sidebar-tabs-nav="true"] [role="tab"][aria-selected="true"] [data-sidebar-tab-indicator="true"] {
    background-color: #93c5fd !important;
  }
  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-sidebar-tabs-nav="true"] [data-sidebar-tab-dot="true"] {
    background-color: #93c5fd !important;
  }
  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-sidebar-tabs-nav="true"] :focus-visible {
    outline: 3px solid #93c5fd !important;
    outline-offset: 2px !important;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-sidebar-tabs-nav="true"] [role="tablist"] {
    background-color: #000000 !important;
    border: 2px solid #ffffff !important;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-sidebar-tabs-nav="true"] [role="tab"] {
    background-color: #000000 !important;
    border: 2px solid transparent !important;
    color: #ffff00 !important;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-sidebar-tabs-nav="true"] [role="tab"]:not([aria-selected="true"]) * {
    color: #ffff00 !important;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-sidebar-tabs-nav="true"] [role="tab"][aria-selected="true"] {
    background-color: #ffff00 !important;
    border: 2px solid #ffff00 !important;
    color: #000000 !important;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-sidebar-tabs-nav="true"] [role="tab"][aria-selected="true"] * {
    color: #000000 !important;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-sidebar-tabs-nav="true"] [role="tab"][aria-selected="true"] [data-sidebar-tab-indicator="true"] {
    background-color: #000000 !important;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-sidebar-tabs-nav="true"] [role="tab"] [data-sidebar-tab-dot="true"] {
    background-color: #ffff00 !important;
    border: 2px solid #000000 !important;
    box-shadow: 0 0 0 1px #ffff00 !important;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-sidebar-tabs-nav="true"] :focus-visible {
    outline: 3px solid #ffff00 !important;
    outline-offset: 2px !important;
  }
}
`;
function _ensureSidebarTabsNavA11yCss() {
  if (typeof document === "undefined" || !document.head || typeof document.getElementById !== "function" || typeof document.createElement !== "function") return;
  if (document.getElementById("allo-sidebar-tabs-nav-a11y-css")) return;
  const s = document.createElement("style");
  s.id = "allo-sidebar-tabs-nav-a11y-css";
  s.textContent = _SIDEBAR_TABS_NAV_A11Y_CSS;
  document.head.appendChild(s);
}
_ensureSidebarTabsNavA11yCss();
function SidebarTabsNav({
  activeSidebarTab,
  handleSetActiveSidebarTabToCreate,
  isHistoryPulsing,
  isTeacherMode = true,
  isParentMode = false,
  isIndependentMode = false,
  setActiveSidebarTab,
  setIsHistoryPulsing,
  t
}) {
  const noop = () => null;
  const Sparkles = window.AlloIcons && window.AlloIcons.Sparkles || window.Sparkles || noop;
  const browserHistoryConstructor = window.history && window.history.constructor;
  const History = window.AlloIcons && window.AlloIcons.History || typeof window.History === "function" && window.History !== browserHistoryConstructor && !(window.History.prototype && typeof window.History.prototype.pushState === "function") && window.History || noop;
  const translatedLabel = (key, fallback) => {
    const value = typeof t === "function" ? t(key) : void 0;
    return value && value !== key ? value : fallback;
  };
  const createLabel = translatedLabel("sidebar.create_tab", "Create");
  const historyLabel = !isTeacherMode || isIndependentMode ? translatedLabel("sidebar.my_resources_tab", "My Resources") : isParentMode ? translatedLabel("sidebar.materials_tab", "Materials") : translatedLabel("sidebar.class_materials_tab", "Class & Materials");
  const createTabRef = React.useRef(null);
  const historyTabRef = React.useRef(null);
  React.useEffect(() => {
    _ensureSidebarTabsNavA11yCss();
  }, []);
  const isComposingEvent = (event) => Boolean(
    event && (event.isComposing || event.nativeEvent && event.nativeEvent.isComposing || event.keyCode === 229)
  );
  const focusSiblingTab = (event, targetRef) => {
    event.preventDefault();
    targetRef.current?.focus();
  };
  const hasUnreadHistoryCue = Boolean(isHistoryPulsing && activeSidebarTab !== "history");
  const newItemCueText = hasUnreadHistoryCue ? `${translatedLabel("sidebar.new_item_available_prefix", "New saved item available in")} ${historyLabel}` : "";
  return /* @__PURE__ */ React.createElement("div", { "data-sidebar-tabs-nav": "true", className: "mb-4 shrink-0" }, /* @__PURE__ */ React.createElement(
    "div",
    {
      "aria-label": translatedLabel("common.content_tabs", "Content tabs"),
      "aria-orientation": "horizontal",
      role: "tablist",
      className: "grid grid-cols-2 gap-1 rounded-xl border border-slate-200/90 bg-slate-100/90 p-1 shadow-inner shadow-slate-200/60"
    },
    /* @__PURE__ */ React.createElement(
      "button",
      {
        ref: createTabRef,
        type: "button",
        role: "tab",
        "aria-selected": activeSidebarTab === "create",
        tabIndex: activeSidebarTab === "create" ? 0 : -1,
        "aria-controls": "sidebar-create-panel",
        id: "tab-create",
        onClick: () => {
          if (typeof handleSetActiveSidebarTabToCreate === "function") handleSetActiveSidebarTabToCreate();
        },
        onKeyDown: (event) => {
          if (isComposingEvent(event) || event.altKey || event.ctrlKey || event.metaKey) return;
          if (event.key === "ArrowLeft" || event.key === "ArrowRight" || event.key === "End") focusSiblingTab(event, historyTabRef);
          else if (event.key === "Home") focusSiblingTab(event, createTabRef);
        },
        className: `relative min-h-11 min-w-0 px-3 py-2 text-sm font-bold rounded-lg border transition-[background-color,color,border-color,box-shadow] motion-reduce:transition-none flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 ${activeSidebarTab === "create" ? "bg-white text-indigo-700 border-slate-200 shadow-sm shadow-slate-900/5" : "border-transparent text-slate-600 hover:text-slate-900 hover:bg-white/70"}`,
        "data-help-key": "sidebar_tab_create"
      },
      /* @__PURE__ */ React.createElement(Sparkles, { size: 16, className: "shrink-0", "aria-hidden": "true" }),
      " ",
      /* @__PURE__ */ React.createElement("span", { className: "min-w-0 break-words leading-tight" }, createLabel),
      activeSidebarTab === "create" && /* @__PURE__ */ React.createElement("span", { "data-sidebar-tab-indicator": "true", className: "pointer-events-none absolute inset-x-3 bottom-0.5 h-0.5 rounded-full bg-indigo-600", "aria-hidden": "true" })
    ),
    /* @__PURE__ */ React.createElement(
      "button",
      {
        ref: historyTabRef,
        type: "button",
        role: "tab",
        "aria-selected": activeSidebarTab === "history",
        tabIndex: activeSidebarTab === "history" ? 0 : -1,
        "aria-controls": "sidebar-history-panel",
        id: "tab-history",
        onClick: () => {
          if (typeof setActiveSidebarTab === "function") setActiveSidebarTab("history");
          if (typeof setIsHistoryPulsing === "function") setIsHistoryPulsing(false);
        },
        onKeyDown: (event) => {
          if (isComposingEvent(event) || event.altKey || event.ctrlKey || event.metaKey) return;
          if (event.key === "ArrowLeft" || event.key === "ArrowRight" || event.key === "Home") focusSiblingTab(event, createTabRef);
          else if (event.key === "End") focusSiblingTab(event, historyTabRef);
        },
        className: `relative min-h-11 min-w-0 px-3 py-2 text-sm font-bold rounded-lg border transition-[background-color,color,border-color,box-shadow] motion-reduce:transition-none flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 ${activeSidebarTab === "history" ? "bg-white text-indigo-700 border-slate-200 shadow-sm shadow-slate-900/5" : "border-transparent text-slate-600 hover:text-slate-900 hover:bg-white/70"} ${isHistoryPulsing ? "ring-2 ring-indigo-200 ring-offset-1 ring-offset-slate-100" : ""}`,
        "data-help-key": "sidebar_tab_history"
      },
      /* @__PURE__ */ React.createElement(History, { size: 16, className: "shrink-0", "aria-hidden": "true" }),
      " ",
      /* @__PURE__ */ React.createElement("span", { className: "min-w-0 break-words leading-tight" }, historyLabel),
      activeSidebarTab === "history" && /* @__PURE__ */ React.createElement("span", { "data-sidebar-tab-indicator": "true", className: "pointer-events-none absolute inset-x-3 bottom-0.5 h-0.5 rounded-full bg-indigo-600", "aria-hidden": "true" }),
      hasUnreadHistoryCue && /* @__PURE__ */ React.createElement("span", { "data-sidebar-tab-dot": "true", style: { insetInlineEnd: "0.5rem" }, className: "absolute top-2 h-2 w-2 rounded-full bg-indigo-600 ring-2 ring-white animate-pulse motion-reduce:animate-none", "aria-hidden": "true" })
    )
  ), /* @__PURE__ */ React.createElement(
    "span",
    {
      role: "status",
      "aria-live": "polite",
      "aria-atomic": "true",
      "data-sidebar-pulse-status": "",
      className: "sr-only"
    },
    newItemCueText
  ));
}

  window.AlloModules = window.AlloModules || {};
  window.AlloModules.SidebarTabsNav = { SidebarTabsNav: SidebarTabsNav };
  console.log('[CDN] SidebarTabsNav loaded');
})();
