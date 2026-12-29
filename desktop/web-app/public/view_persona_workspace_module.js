/* AlloFlow - AGPL-3.0-only. Generated from view_persona_workspace_source.jsx. */
(function() {
"use strict";
if (typeof window === "undefined") return;
if (window.AlloModules && window.AlloModules.PersonaWorkspace) return;
var React = window.React;
if (!React) return;
function PersonaWorkspaceView({
  ErrorBoundary,
  t,
  isProcessing,
  isGeneratingPersona,
  History,
  personaState,
  setPersonaState,
  isTeacherMode,
  normalizePersonaResumeDays,
  clearPersonaResumeSnapshots,
  addToast,
  generatedContent,
  extractPersonaGroundingDisclosure,
  Sparkles,
  handleTogglePanelSelection,
  openPersonaTeacherEditor,
  handleSelectPersona,
  MessageCircleQuestion,
  CheckCircle2,
  Plus,
  handleStartPanelChat,
  RefreshCw,
  Users,
  personaTeacherEditor,
  setPersonaTeacherEditor,
  personaTeacherEditorRef,
  updatePersonaTeacherEditor,
  getPersonaVoiceOptions,
  savePersonaTeacherEditor
}) {
  const safeT = (key, params) => {
    try {
      if (typeof t !== "function") return "";
      const out = t(key, params);
      return typeof out === "string" ? out : "";
    } catch (_) {
      return "";
    }
  };
  const workspaceLabel = (key, fallback, params = {}) => {
    const value = safeT("persona.workspace." + key, params);
    return value && value !== "persona.workspace." + key ? value : fallback;
  };
  const safeExternalUrl = (raw) => {
    const str = String(raw == null ? "" : raw).trim();
    if (!str || /[\u0000-\u001F\u007F]/.test(str)) return "";
    if (!/^https?:\/\/[^@\s\\/?#<>]+(?::\d{1,5})?(?:[/?#]|$)/i.test(str)) return "";
    return str;
  };
  const stripControlChars = (raw) => String(raw == null ? "" : raw).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "");
  const scrollPersonaCarousel = (event, delta) => {
    const btn = event && event.currentTarget;
    const el = btn && btn.parentElement && btn.parentElement.nextElementSibling;
    if (!el || typeof el.scrollBy !== "function") return;
    const doc = el.ownerDocument;
    const view = doc && doc.defaultView;
    const reduce = doc && !!doc.querySelector(".reduce-motion") || view && view.matchMedia && view.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: delta, behavior: reduce ? "auto" : "smooth" });
  };
  const crisisPattern = /\b(?:kill\s+myself|end\s+my\s+life|commit\s+suicide|suicid(?:e|al)|want\s+to\s+die|hurt\s+myself|self[\s-]?harm|cut\s+myself|overdose\s+on)\b/i;
  const getEditorFocusables = (dialog) => {
    if (!dialog || typeof dialog.querySelectorAll !== "function") return [];
    return Array.from(dialog.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])')).filter((el) => {
      if (el.disabled || el.hidden || el.getAttribute("aria-hidden") === "true") return false;
      if (el.closest('[hidden], [inert], [aria-hidden="true"]')) return false;
      const closedDetails = el.closest("details:not([open])");
      if (closedDetails && !(el.tagName === "SUMMARY" && el.parentElement === closedDetails)) return false;
      const view = dialog.ownerDocument && dialog.ownerDocument.defaultView;
      if (view && typeof view.getComputedStyle === "function") {
        for (let cur = el; cur && cur !== dialog; cur = cur.parentElement) {
          const st = view.getComputedStyle(cur);
          if (st && (st.display === "none" || st.visibility === "hidden")) return false;
        }
      }
      return true;
    });
  };
  const Boundary = typeof ErrorBoundary === "function" ? ErrorBoundary : (p) => p.children;
  const safePersonaState = personaState && typeof personaState === "object" ? personaState : { mode: "single", selectedCharacters: [] };
  const safeMode = safePersonaState.mode === "panel" ? "panel" : "single";
  const candidateList = Array.isArray(generatedContent?.data) ? generatedContent.data.filter((item) => item && typeof item === "object") : [];
  const selectedPanelList = Array.isArray(safePersonaState.selectedCharacters) ? safePersonaState.selectedCharacters.filter((item) => item && typeof item === "object") : [];
  const safeVoiceOptions = (() => {
    try {
      const list = typeof getPersonaVoiceOptions === "function" ? getPersonaVoiceOptions() : [];
      return Array.isArray(list) ? list : [];
    } catch (_) {
      return [];
    }
  })();
  const editorQuests = Array.isArray(personaTeacherEditor?.quests) ? personaTeacherEditor.quests.filter((q) => q && typeof q === "object") : [];
  const editorStarterQuestions = Array.isArray(personaTeacherEditor?.suggestedQuestions) ? personaTeacherEditor.suggestedQuestions.map((q) => String(q == null ? "" : q)) : [];
  const editorCrisisDetected = !!personaTeacherEditor && (crisisPattern.test(String(personaTeacherEditor.role || "")) || crisisPattern.test(String(personaTeacherEditor.context || "")) || crisisPattern.test(String(personaTeacherEditor.guardrails || "")) || editorQuests.some((q) => crisisPattern.test(String(q.text || ""))) || editorStarterQuestions.some((q) => crisisPattern.test(String(q || ""))));
  return /* @__PURE__ */ React.createElement(Boundary, { fallbackMessage: safeT("persona.error_boundary_fallback") }, /* @__PURE__ */ React.createElement("div", { className: "h-full min-h-0 min-w-0 flex flex-col relative", "data-help-key": "persona_panel", "data-persona-workspace": "true", "aria-busy": isProcessing || isGeneratingPersona }, /* @__PURE__ */ React.createElement("style", { id: "allo-persona-workspace-a11y-css" }, `
                          [data-persona-workspace="true"] :where(button, a, summary, input, select, textarea, label) { touch-action: manipulation; }
                          [data-persona-workspace="true"] :where(button, a, summary, input, select, textarea, [tabindex]):focus-visible { outline: 2px solid #4f46e5; outline-offset: 2px; }
                          @media (forced-colors: active) {
                            [data-persona-workspace="true"] [role="dialog"] { border: 2px solid CanvasText !important; }
                            [data-persona-workspace="true"] :where(button, a, summary, input, select, textarea, [tabindex]):focus-visible { outline: 2px solid Highlight !important; outline-offset: 2px !important; }
                          }
                          @media (prefers-reduced-motion: reduce) {
                            [data-persona-workspace="true"], [data-persona-workspace="true"] * { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; }
                          }
                          @media screen {
                            :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-persona-workspace="true"] :where(div,section,article,aside,details,label,span,li)[class*="bg-"]:not([role="button"]):not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]):not([class~="bg-emerald-700"]):not([class~="bg-purple-600"]):not([class~="bg-purple-700"]):not([class~="bg-amber-700"]):not([class~="from-indigo-600"]):not([class~="from-indigo-700"]) { background-color: var(--allo-rt-surface-raised, #fffaf5) !important; background-image: none !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }
                            :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-persona-workspace="true"] :where([class~="bg-yellow-50"],[class~="bg-yellow-100"],[class~="bg-amber-50"],[class~="bg-slate-50"],[class~="bg-slate-100"],[class~="bg-indigo-50"],[class~="bg-purple-50"]):not(button):not(input):not(textarea):not(select) { background-color: var(--allo-rt-surface-muted, #f6dcc9) !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }
                            :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-persona-workspace="true"] :where(h1,h2,h3,h4,p,span,strong,em,li,label,summary,div,legend) { color: var(--allo-rt-fg, #432714) !important; }
                            :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-persona-workspace="true"] button:not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]):not([class~="bg-emerald-700"]):not([class~="bg-purple-600"]):not([class~="bg-purple-700"]):not([class~="bg-amber-700"]):not([class~="from-indigo-600"]):not([class~="from-indigo-700"]) { background-color: var(--allo-rt-control, #fffaf5) !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }
                            :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-persona-workspace="true"] :is([class~="bg-indigo-600"],[class~="bg-indigo-700"],[class~="bg-emerald-700"],[class~="bg-purple-600"],[class~="bg-purple-700"],[class~="bg-amber-700"],[class~="from-indigo-600"],[class~="from-indigo-700"]), :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-persona-workspace="true"] :is([class~="bg-indigo-600"],[class~="bg-indigo-700"],[class~="bg-emerald-700"],[class~="bg-purple-600"],[class~="bg-purple-700"],[class~="bg-amber-700"],[class~="from-indigo-600"],[class~="from-indigo-700"]) * { color: #ffffff !important; }
                            :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-persona-workspace="true"] :is(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),textarea,select) { background-color: var(--allo-rt-control, #fffaf5) !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }
                            :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-persona-workspace="true"] :where(div,section,article,aside,details,label,span,li)[class*="bg-"]:not([role="button"]):not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]):not([class~="bg-emerald-700"]):not([class~="bg-purple-600"]):not([class~="bg-purple-700"]):not([class~="bg-amber-700"]):not([class~="from-indigo-600"]):not([class~="from-indigo-700"]) { background-color: #1e293b !important; background-image: none !important; border-color: #475569 !important; color: #f1f5f9 !important; }
                            :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-persona-workspace="true"] :where([class~="bg-yellow-50"],[class~="bg-yellow-100"],[class~="bg-amber-50"],[class~="bg-slate-50"],[class~="bg-slate-100"],[class~="bg-indigo-50"],[class~="bg-purple-50"]):not(button):not(input):not(textarea):not(select) { background-color: #0f172a !important; border-color: #475569 !important; color: #f1f5f9 !important; }
                            :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-persona-workspace="true"] :where(h1,h2,h3,h4,p,span,strong,em,li,label,summary,div,legend) { color: #f1f5f9 !important; }
                            :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-persona-workspace="true"] :is([class~="bg-indigo-600"],[class~="bg-indigo-700"],[class~="from-indigo-600"],[class~="from-indigo-700"]) { background-color: #4338ca !important; background-image: none !important; border-color: #818cf8 !important; color: #ffffff !important; }
                            :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-persona-workspace="true"] :is([class~="bg-indigo-600"],[class~="bg-indigo-700"],[class~="bg-emerald-700"],[class~="bg-purple-600"],[class~="bg-purple-700"],[class~="bg-amber-700"],[class~="from-indigo-600"],[class~="from-indigo-700"]) * { color: #ffffff !important; }
                            :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-persona-workspace="true"] button:not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]):not([class~="bg-emerald-700"]):not([class~="bg-purple-600"]):not([class~="bg-purple-700"]):not([class~="bg-amber-700"]):not([class~="from-indigo-600"]):not([class~="from-indigo-700"]) { background-color: #0f172a !important; border-color: #64748b !important; color: #f8fafc !important; }
                            :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-persona-workspace="true"] button:not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]):not([class~="bg-emerald-700"]):not([class~="bg-purple-600"]):not([class~="bg-purple-700"]):not([class~="bg-amber-700"]):not([class~="from-indigo-600"]):not([class~="from-indigo-700"]) * { color: #f8fafc !important; }
                            :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-persona-workspace="true"] :is(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),textarea,select) { background-color: #0f172a !important; border-color: #64748b !important; color: #f8fafc !important; }
                            :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-persona-workspace="true"] :focus-visible { outline: 3px solid #93c5fd !important; outline-offset: 2px !important; }
                            :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-persona-workspace="true"] :where(div,section,article,aside,details,label,span,li)[class*="bg-"]:not([role="button"]):not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]):not([class~="bg-emerald-700"]):not([class~="bg-purple-600"]):not([class~="bg-purple-700"]):not([class~="bg-amber-700"]):not([class~="from-indigo-600"]):not([class~="from-indigo-700"]) { background-color: #000000 !important; background-image: none !important; border: 2px solid #ffffff !important; color: #ffffff !important; }
                            :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-persona-workspace="true"] :where(h1,h2,h3,h4,p,span,strong,em,li,label,summary,div,legend) { color: #ffffff !important; }
                            :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-persona-workspace="true"] :where(h1,h2,h3,h4,summary,legend) { color: #ffff00 !important; }
                            :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-persona-workspace="true"] :is([class~="bg-indigo-600"],[class~="bg-indigo-700"],[class~="bg-emerald-700"],[class~="bg-purple-600"],[class~="bg-purple-700"],[class~="bg-amber-700"],[class~="from-indigo-600"],[class~="from-indigo-700"]) { background-color: #ffff00 !important; background-image: none !important; border: 2px solid #ffff00 !important; color: #000000 !important; }
                            :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-persona-workspace="true"] :is([class~="bg-indigo-600"],[class~="bg-indigo-700"],[class~="bg-emerald-700"],[class~="bg-purple-600"],[class~="bg-purple-700"],[class~="bg-amber-700"],[class~="from-indigo-600"],[class~="from-indigo-700"]) * { color: #000000 !important; }
                            :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-persona-workspace="true"] button:not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]):not([class~="bg-emerald-700"]):not([class~="bg-purple-600"]):not([class~="bg-purple-700"]):not([class~="bg-amber-700"]):not([class~="from-indigo-600"]):not([class~="from-indigo-700"]) { background-color: #000000 !important; border: 2px solid #ffff00 !important; color: #ffff00 !important; }
                            :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-persona-workspace="true"] button:not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]):not([class~="bg-emerald-700"]):not([class~="bg-purple-600"]):not([class~="bg-purple-700"]):not([class~="bg-amber-700"]):not([class~="from-indigo-600"]):not([class~="from-indigo-700"]) * { color: #ffff00 !important; }
                            :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-persona-workspace="true"] :is(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),textarea,select) { background-color: #000000 !important; border: 2px solid #ffffff !important; color: #ffffff !important; }
                            :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-persona-workspace="true"] :focus-visible { outline: 3px solid #ffff00 !important; outline-offset: 2px !important; }
                          }
                        `), /* @__PURE__ */ React.createElement("div", { className: "bg-yellow-50 p-3 rounded-lg border border-yellow-200 mb-2 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0 shadow-sm" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-3 w-full sm:w-auto" }, /* @__PURE__ */ React.createElement("div", { className: "w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center border-2 border-yellow-200 text-yellow-700 shrink-0", "aria-hidden": "true" }, /* @__PURE__ */ React.createElement(History, { size: 20, "aria-hidden": "true" })), /* @__PURE__ */ React.createElement("div", { className: "text-start flex-grow" }, /* @__PURE__ */ React.createElement("div", { className: "flex flex-wrap items-center gap-2" }, /* @__PURE__ */ React.createElement("h2", { className: "text-lg font-black text-slate-800 leading-tight" }, safeT("persona.setup_title")), candidateList.length > 0 && /* @__PURE__ */ React.createElement("span", { "data-persona-roster-count": true, className: "inline-flex items-center rounded-full border border-yellow-300 bg-white px-2.5 py-0.5 text-xs font-bold text-yellow-900" }, candidateList.length, " ", candidateList.length === 1 ? workspaceLabel("figure_one", "figure") : workspaceLabel("figure_many", "figures"), safeMode === "panel" ? ` \xB7 ${selectedPanelList.length}/2` : "")), /* @__PURE__ */ React.createElement("p", { "data-persona-mode-guide": true, className: "text-slate-600 text-xs leading-relaxed max-w-lg mt-1" }, safeMode === "single" ? workspaceLabel("single_guide", "Choose one figure to explore their ideas and ask follow-up questions.") : workspaceLabel("panel_guide", "Choose two figures to compare perspectives, ask both a question, and explore where their ideas differ.")))), /* @__PURE__ */ React.createElement("div", { "data-help-key": "persona_mode_toggle", className: "flex bg-white/60 p-1 rounded-lg border border-yellow-200 shrink-0" }, /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "button",
      "aria-pressed": safeMode === "single",
      "aria-label": safeT("persona.mode_single") || "Single interview",
      disabled: isProcessing || isGeneratingPersona,
      onClick: () => {
        if (isProcessing || isGeneratingPersona || typeof setPersonaState !== "function") return;
        setPersonaState((prev) => ({ ...prev || {}, mode: "single", selectedCharacters: [] }));
      },
      className: `min-h-11 px-3 py-1.5 rounded-md text-xs font-bold transition-all motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-1 ${safeMode === "single" ? "bg-white text-yellow-900 shadow-sm ring-1 ring-yellow-200" : "text-yellow-800 hover:bg-yellow-100"}`
    },
    safeT("persona.mode_single")
  ), /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "button",
      "aria-pressed": safeMode === "panel",
      "aria-label": safeT("persona.mode_panel") || "Panel interview",
      disabled: isProcessing || isGeneratingPersona,
      onClick: () => {
        if (isProcessing || isGeneratingPersona || typeof setPersonaState !== "function") return;
        setPersonaState((prev) => ({ ...prev || {}, mode: "panel" }));
      },
      className: `min-h-11 px-3 py-1.5 rounded-md text-xs font-bold transition-all motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-1 ${safeMode === "panel" ? "bg-white text-yellow-900 shadow-sm ring-1 ring-yellow-200" : "text-yellow-800 hover:bg-yellow-100"}`
    },
    safeT("persona.mode_panel")
  )), isTeacherMode && /* @__PURE__ */ React.createElement("label", { className: "min-h-11 flex items-center gap-2 rounded-lg border border-slate-200 bg-white/80 px-2 py-1 text-xs font-bold text-slate-700" }, /* @__PURE__ */ React.createElement("span", null, safeT("persona.resume_retention")), /* @__PURE__ */ React.createElement(
    "select",
    {
      "aria-label": safeT("persona.resume_retention"),
      title: workspaceLabel("resume_off_warning", "Choosing Off immediately clears saved interview snapshots on this device."),
      disabled: isProcessing || isGeneratingPersona,
      defaultValue: (() => {
        try {
          return String(typeof normalizePersonaResumeDays === "function" ? normalizePersonaResumeDays(localStorage.getItem("allo_persona_resume_days")) : 14);
        } catch (_) {
          return "14";
        }
      })(),
      onChange: async (e) => {
        const selectEl = e.currentTarget;
        const norm = (val) => typeof normalizePersonaResumeDays === "function" ? normalizePersonaResumeDays(val) : 14;
        const prevVal = (() => {
          try {
            return String(norm(localStorage.getItem("allo_persona_resume_days")));
          } catch (_) {
            return "14";
          }
        })();
        try {
          const retentionDays = norm(e.target.value);
          if (retentionDays === 0 && (typeof clearPersonaResumeSnapshots !== "function" || !await clearPersonaResumeSnapshots())) {
            throw new Error("clear failed");
          }
          localStorage.setItem("allo_persona_resume_days", String(retentionDays));
          if (typeof addToast === "function") addToast(safeT("persona.retention_updated"), "success");
        } catch (_) {
          if (selectEl) selectEl.value = prevVal;
          if (typeof addToast === "function") addToast(safeT("persona.retention_update_failed"), "error");
        }
      },
      className: "min-h-11 rounded border border-slate-300 bg-white px-2 py-1 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 disabled:cursor-not-allowed disabled:opacity-60"
    },
    /* @__PURE__ */ React.createElement("option", { value: "0" }, safeT("persona.retention_off")),
    /* @__PURE__ */ React.createElement("option", { value: "7" }, "7 ", safeT("persona.days")),
    /* @__PURE__ */ React.createElement("option", { value: "14" }, "14 ", safeT("persona.days")),
    /* @__PURE__ */ React.createElement("option", { value: "30" }, "30 ", safeT("persona.days"))
  ))), (() => {
    const sourceBinding = generatedContent?.config?.personaSource;
    const groundingMetadata = sourceBinding?.groundingMetadata ?? generatedContent?.config?.groundingMetadata;
    const rawGrounding = (() => {
      try {
        return typeof extractPersonaGroundingDisclosure === "function" ? extractPersonaGroundingDisclosure(groundingMetadata) : { links: [], queries: [] };
      } catch (_) {
        return { links: [], queries: [] };
      }
    })();
    const safeLinks = Array.isArray(rawGrounding?.links) ? rawGrounding.links.map((src) => {
      if (!src || typeof src !== "object") return null;
      const href = safeExternalUrl(src.url);
      if (!href) return null;
      return { url: href, title: String(src.title || "").trim() };
    }).filter((item) => !!item) : [];
    const safeQueries = Array.isArray(rawGrounding?.queries) ? rawGrounding.queries.map((q) => String(q == null ? "" : q).trim()).filter((item) => !!item) : [];
    const sourceTopic = String(sourceBinding?.topic || "").trim().slice(0, 300);
    const sourceFingerprint = String(sourceBinding?.fingerprint || "").trim().slice(0, 160);
    const sourceExcerpt = String(sourceBinding?.excerpt || "").trim().slice(0, 800);
    const indexedSourceParagraphs = (() => {
      try {
        const rigorApi = typeof window !== "undefined" ? window.AlloModules?.PersonaRigor : null;
        const rawSourceText = String(sourceBinding?.extendedExcerpt || sourceBinding?.excerpt || "").trim();
        if (!rawSourceText || typeof rigorApi?.indexSourceParagraphs !== "function") return [];
        return rigorApi.indexSourceParagraphs(rawSourceText).paragraphs || [];
      } catch (_) {
        return [];
      }
    })();
    if (!sourceBinding && safeLinks.length === 0 && safeQueries.length === 0) return null;
    const disclosureCount = safeLinks.length + safeQueries.length + (sourceBinding ? 1 : 0);
    return /* @__PURE__ */ React.createElement("details", { "data-persona-workspace-sources": "true", onKeyDown: (e) => {
      if (e.key !== "Escape" || e.defaultPrevented || !e.currentTarget.open || e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229) return;
      e.preventDefault();
      e.stopPropagation();
      e.currentTarget.open = false;
      e.currentTarget.querySelector("summary")?.focus();
    }, className: "mx-3 mb-2 max-h-48 shrink-0 overflow-auto rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-xs text-slate-700" }, /* @__PURE__ */ React.createElement("summary", { className: "min-h-11 flex items-center cursor-pointer font-bold text-sky-900" }, safeT("persona.verified_sources") || "Sources and search context", " (", disclosureCount, ")", indexedSourceParagraphs.length > 0 ? ` \xB7 \xB61\u2013\xB6${indexedSourceParagraphs.length}` : ""), sourceBinding && /* @__PURE__ */ React.createElement("div", { className: "mt-2 rounded-md border border-sky-100 bg-white/70 p-2" }, sourceTopic && /* @__PURE__ */ React.createElement("p", { className: "font-bold text-slate-800" }, sourceTopic), sourceFingerprint && /* @__PURE__ */ React.createElement("p", { role: "group", className: "mt-1 break-all font-mono text-xs text-slate-600", "aria-label": safeT("persona.source_fingerprint") || "Source fingerprint" }, sourceFingerprint), indexedSourceParagraphs.length > 0 ? /* @__PURE__ */ React.createElement("blockquote", { className: "mt-2 border-s-2 border-sky-200 ps-2 text-slate-600 space-y-1.5", "aria-label": safeT("persona.bound_source_excerpt") || "Bound lesson source excerpt" }, indexedSourceParagraphs.slice(0, 8).map((para) => /* @__PURE__ */ React.createElement("p", { key: para.index, "data-persona-workspace-source-para": para.index, className: "leading-relaxed" }, /* @__PURE__ */ React.createElement("span", { className: "me-1.5 inline-block rounded bg-sky-100 px-1 py-0.5 font-mono text-xs font-bold text-sky-900" }, para.tag), para.text)), indexedSourceParagraphs.length > 8 && /* @__PURE__ */ React.createElement("p", { className: "text-xs italic text-slate-600" }, "+", indexedSourceParagraphs.length - 8, " more indexed paragraphs available inside the interview Source Drawer.")) : sourceExcerpt && /* @__PURE__ */ React.createElement("blockquote", { className: "mt-2 border-s-2 border-sky-200 ps-2 text-slate-600", "aria-label": safeT("persona.bound_source_excerpt") || "Bound lesson source excerpt" }, sourceExcerpt, String(sourceBinding?.excerpt || "").trim().length > sourceExcerpt.length ? "\u2026" : "")), safeLinks.length > 0 && /* @__PURE__ */ React.createElement("ul", { className: "mt-2 list-disc space-y-1 ps-5" }, safeLinks.map((source, sourceIndex) => /* @__PURE__ */ React.createElement("li", { key: source.url + "-" + sourceIndex }, /* @__PURE__ */ React.createElement("a", { href: source.url, target: "_blank", rel: "noopener noreferrer", className: "font-semibold text-sky-800 underline decoration-sky-300 hover:text-sky-950" }, source.title || "Source " + (sourceIndex + 1))))), safeQueries.length > 0 && /* @__PURE__ */ React.createElement("div", { className: "mt-2" }, /* @__PURE__ */ React.createElement("p", { className: "font-bold text-slate-700" }, safeT("persona.source_queries") || "Search queries used"), /* @__PURE__ */ React.createElement("ul", { className: "mt-1 list-disc space-y-1 ps-5" }, safeQueries.map((query, queryIndex) => /* @__PURE__ */ React.createElement("li", { key: query + "-" + queryIndex }, query)))));
  })(), candidateList.length > 1 && /* @__PURE__ */ React.createElement("div", { className: "mx-3 mb-1.5 flex items-center justify-end gap-2 print:hidden" }, /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "button",
      "data-persona-carousel-prev": "true",
      onClick: (e) => scrollPersonaCarousel(e, -340),
      "aria-label": workspaceLabel("carousel_prev", "Previous character"),
      className: "min-h-11 min-w-11 inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-3 text-xs font-bold text-slate-700 hover:bg-slate-100 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
    },
    "\u2190 ",
    workspaceLabel("prev", "Prev")
  ), /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "button",
      "data-persona-carousel-next": "true",
      onClick: (e) => scrollPersonaCarousel(e, 340),
      "aria-label": workspaceLabel("carousel_next", "Next character"),
      className: "min-h-11 min-w-11 inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-3 text-xs font-bold text-slate-700 hover:bg-slate-100 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
    },
    workspaceLabel("next", "Next"),
    " \u2192"
  )), /* @__PURE__ */ React.createElement("div", { "data-persona-carousel-track": "true", className: "flex flex-nowrap gap-4 sm:gap-6 overflow-auto p-3 sm:p-6 custom-scrollbar flex-grow min-h-0 items-start sm:items-center snap-x snap-mandatory z-10 w-full bg-slate-50/50 relative" }, isGeneratingPersona && /* @__PURE__ */ React.createElement("div", { role: "status", "aria-live": "polite", className: "absolute inset-0 bg-white/90 backdrop-blur-sm flex flex-col items-center justify-center z-50 rounded-lg" }, /* @__PURE__ */ React.createElement("div", { className: "relative" }, /* @__PURE__ */ React.createElement("div", { className: "w-20 h-20 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin motion-reduce:animate-none" }), /* @__PURE__ */ React.createElement(Sparkles, { size: 28, "aria-hidden": "true", className: "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-purple-600 animate-pulse motion-reduce:animate-none" })), /* @__PURE__ */ React.createElement("p", { className: "mt-6 text-lg font-bold text-slate-700" }, safeT("persona.identifying")), /* @__PURE__ */ React.createElement("p", { className: "text-sm text-slate-600 mt-1" }, safeT("persona.analyzing_historical_figures") || "Analyzing content for historical figures...")), candidateList.map((persona, idx) => {
    const isSelectedInPanel = safeMode === "panel" && selectedPanelList.some((c) => c.name === persona.name);
    return /* @__PURE__ */ React.createElement(
      "div",
      {
        key: idx,
        className: `
                                        min-w-0 w-[min(320px,calc(100vw-2.5rem))] h-[440px] sm:h-[500px] max-h-[75vh] snap-center shrink-0
                                        bg-white rounded-2xl border-2 transition-all motion-reduce:transition-none p-6 flex flex-col relative group overflow-hidden shadow-md duration-300
                                        ${isProcessing || isGeneratingPersona ? "cursor-not-allowed opacity-75" : "cursor-pointer hover:shadow-xl hover:-translate-y-2 motion-reduce:hover:translate-y-0"}
                                        ${isSelectedInPanel ? "border-purple-500 ring-4 ring-purple-100" : "border-slate-100 hover:border-yellow-300"}
                                    `,
        "data-help-key": "persona_card",
        "data-disabled": isProcessing || isGeneratingPersona ? "true" : void 0,
        onClick: (event) => {
          if (isProcessing || isGeneratingPersona) return;
          if (event && event.target && event.target !== event.currentTarget && typeof event.target.closest === "function" && event.target.closest("button, a")) return;
          if (safeMode === "panel") {
            if (typeof handleTogglePanelSelection === "function") handleTogglePanelSelection(persona);
          } else if (typeof handleSelectPersona === "function") handleSelectPersona(persona);
        }
      },
      /* @__PURE__ */ React.createElement("div", { "aria-hidden": "true", className: "absolute -bottom-4 -right-4 p-4 opacity-5 group-hover:opacity-10 transition-opacity motion-reduce:transition-none transform group-hover:scale-110 motion-reduce:group-hover:scale-100 duration-500" }, /* @__PURE__ */ React.createElement(History, { size: 120, "aria-hidden": "true", className: "text-indigo-900" })),
      /* @__PURE__ */ React.createElement("div", { className: "mb-4 relative z-10" }, /* @__PURE__ */ React.createElement("div", { className: "flex justify-between items-start mb-2" }, /* @__PURE__ */ React.createElement("span", { className: "inline-block bg-yellow-100 text-yellow-900 text-xs font-black uppercase tracking-wider px-2 py-0.5 rounded border border-yellow-200" }, persona.year), isTeacherMode && /* @__PURE__ */ React.createElement("button", { type: "button", disabled: isProcessing || isGeneratingPersona, className: "min-h-11 rounded-md border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-800 hover:bg-indigo-100 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-50", onClick: (e) => {
        e.stopPropagation();
        if (isProcessing || isGeneratingPersona) return;
        if (typeof openPersonaTeacherEditor === "function") openPersonaTeacherEditor(persona, idx);
      } }, safeT("common.edit"))), /* @__PURE__ */ React.createElement("h3", { className: "font-black text-2xl text-slate-800 leading-tight mb-1 group-hover:text-indigo-900 transition-colors motion-reduce:transition-none line-clamp-2" }, persona.name), /* @__PURE__ */ React.createElement("p", { className: "text-xs font-bold text-slate-600 uppercase tracking-wider line-clamp-1" }, persona.role)),
      /* @__PURE__ */ React.createElement("div", { className: "text-sm text-slate-600 leading-relaxed mb-6 flex-grow relative z-10 border-t border-slate-100 pt-3 overflow-y-auto custom-scrollbar" }, persona.context),
      /* @__PURE__ */ React.createElement(
        "button",
        {
          type: "button",
          "aria-label": (safeMode === "single" ? safeT("persona.select") || "Select Interviewee" : isSelectedInPanel ? safeT("persona.selected") || "Selected" : safeT("persona.add_to_panel") || "Add to panel") + ": " + String(persona.name || ""),
          "aria-pressed": safeMode === "panel" ? isSelectedInPanel : void 0,
          disabled: isProcessing || isGeneratingPersona,
          "data-help-key": "persona_select_button",
          onClick: (e) => {
            e.stopPropagation();
            if (isProcessing || isGeneratingPersona) return;
            if (safeMode === "single") {
              if (typeof handleSelectPersona === "function") handleSelectPersona(persona);
            } else {
              if (typeof handleTogglePanelSelection === "function") handleTogglePanelSelection(persona);
            }
          },
          className: `min-h-11 w-full py-3 border-2 rounded-xl font-bold text-sm transition-all motion-reduce:transition-none shadow-sm relative z-10 flex items-center justify-center gap-2 group/btn focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2
                                        ${safeMode === "single" ? "bg-white border-indigo-100 text-indigo-700 hover:bg-indigo-600 hover:text-white hover:border-indigo-600" : isSelectedInPanel ? "bg-purple-600 border-purple-600 text-white" : "bg-white border-purple-100 text-purple-700 hover:bg-purple-50"}
                                        `
        },
        safeMode === "single" ? /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(MessageCircleQuestion, { size: 18, "aria-hidden": "true", className: "group-hover/btn:animate-bounce motion-reduce:animate-none" }), " ", safeT("persona.select")) : /* @__PURE__ */ React.createElement(React.Fragment, null, isSelectedInPanel ? /* @__PURE__ */ React.createElement(CheckCircle2, { size: 18, "aria-hidden": "true" }) : /* @__PURE__ */ React.createElement(Plus, { size: 18, "aria-hidden": "true" }), " ", isSelectedInPanel ? safeT("persona.selected") : safeT("persona.add_to_panel"))
      )
    );
  }), candidateList.length === 0 && /* @__PURE__ */ React.createElement("div", { className: "w-full text-center text-slate-600 py-12 italic" }, safeT("persona.no_candidates"))), safeMode === "panel" && /* @__PURE__ */ React.createElement("div", { "data-persona-panel-selection": true, className: "shrink-0 border-t border-purple-200 bg-purple-50 p-3 flex flex-col sm:flex-row items-stretch sm:items-center gap-3" }, /* @__PURE__ */ React.createElement("div", { className: "flex-1 min-w-0 text-sm text-purple-900", role: "status", "aria-live": "polite" }, /* @__PURE__ */ React.createElement("p", { className: "font-bold" }, safeT("persona.instruction_panel", { current: selectedPanelList.length })), /* @__PURE__ */ React.createElement("div", { "data-persona-panel-slots": true, className: "mt-1.5 flex flex-wrap items-center gap-1.5" }, [0, 1].map((slotIdx) => {
    const chosen = selectedPanelList[slotIdx];
    return /* @__PURE__ */ React.createElement("span", { key: slotIdx, className: `inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-bold ${chosen ? "border-purple-400 bg-white text-purple-900" : "border-dashed border-purple-300 bg-purple-100/50 text-purple-700"}` }, chosen ? `${slotIdx + 1}. ${chosen.name}` : workspaceLabel("panel_slot_empty", `Figure ${slotIdx + 1}`));
  }), selectedPanelList.length === 2 && /* @__PURE__ */ React.createElement("span", { className: "inline-flex items-center rounded-full border border-emerald-300 bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-900" }, "\u2713 ", workspaceLabel("panel_ready", "Ready")))), /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "button",
      onClick: () => {
        if (typeof handleStartPanelChat === "function") handleStartPanelChat();
      },
      disabled: selectedPanelList.length !== 2 || isProcessing || isGeneratingPersona,
      "aria-busy": isProcessing || isGeneratingPersona,
      className: "min-h-11 bg-purple-600 text-white px-5 py-3 rounded-xl font-bold text-sm shadow-sm hover:bg-purple-700 transition-all motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-600 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 active:scale-95 motion-reduce:transform-none shrink-0"
    },
    isProcessing || isGeneratingPersona ? /* @__PURE__ */ React.createElement(RefreshCw, { "aria-hidden": "true", className: "animate-spin motion-reduce:animate-none" }) : /* @__PURE__ */ React.createElement(Users, { "aria-hidden": "true", size: 24 }),
    safeT("persona.start_panel")
  )), isTeacherMode && personaTeacherEditor && /* @__PURE__ */ React.createElement(
    "div",
    {
      role: "presentation",
      className: "no-print print:hidden fixed inset-0 z-[10050] flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm",
      onMouseDown: (event) => {
        event.currentTarget.dataset.backdropDown = event.target === event.currentTarget ? "1" : "";
      },
      onClick: (event) => {
        const ok = event.currentTarget.dataset.backdropDown === "1";
        event.currentTarget.dataset.backdropDown = "";
        if (ok && event.target === event.currentTarget && typeof setPersonaTeacherEditor === "function") setPersonaTeacherEditor(null);
      }
    },
    /* @__PURE__ */ React.createElement(
      "div",
      {
        ref: personaTeacherEditorRef,
        role: "dialog",
        "aria-modal": "true",
        "aria-labelledby": "persona-teacher-editor-title",
        tabIndex: -1,
        onKeyDown: (event) => {
          if (event.nativeEvent?.isComposing || event.isComposing || event.keyCode === 229) return;
          if (event.defaultPrevented) return;
          if (event.key === "Escape" && !event.ctrlKey && !event.metaKey && !event.altKey) {
            if (typeof window !== "undefined" && window.document && window.document.querySelector("[data-allo-reading-settings]")) return;
            try {
              if (event.target && typeof event.target.matches === "function" && event.target.matches("select:open")) return;
            } catch (_) {
            }
            event.preventDefault();
            if (typeof event.stopPropagation === "function") event.stopPropagation();
            if (typeof setPersonaTeacherEditor === "function") setPersonaTeacherEditor(null);
            return;
          }
          if (event.key === "Tab" && !event.ctrlKey && !event.metaKey && !event.altKey && event.currentTarget) {
            const focusables = getEditorFocusables(event.currentTarget);
            if (focusables.length > 0) {
              const first = focusables[0];
              const last = focusables[focusables.length - 1];
              const activeEl = event.currentTarget.ownerDocument ? event.currentTarget.ownerDocument.activeElement : void 0;
              if (event.shiftKey && (activeEl === first || activeEl === event.currentTarget)) {
                event.preventDefault();
                if (last.isConnected) {
                  try {
                    last.focus();
                  } catch (_) {
                  }
                }
              } else if (!event.shiftKey && activeEl === last) {
                event.preventDefault();
                if (first.isConnected) {
                  try {
                    first.focus();
                  } catch (_) {
                  }
                }
              }
            }
          }
        },
        className: "allo-docsuite max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-indigo-200 bg-white shadow-2xl"
      },
      /* @__PURE__ */ React.createElement("div", { className: "sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-5 py-4" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h3", { id: "persona-teacher-editor-title", className: "text-lg font-black text-slate-900" }, safeT("persona.edit_title") || "Edit interview character"), /* @__PURE__ */ React.createElement("p", { className: "text-xs text-slate-600" }, personaTeacherEditor.candidateName)), /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-2" }, /* @__PURE__ */ React.createElement(
        "button",
        {
          type: "button",
          "data-persona-editor-reading-settings": "true",
          "aria-label": safeT("reading_settings.title") || "Reading settings",
          title: safeT("reading_settings.title") || "Reading settings",
          onClick: (e) => {
            const view = e && e.currentTarget && e.currentTarget.ownerDocument && e.currentTarget.ownerDocument.defaultView;
            if (view && typeof view.__alloOpenReadingSettings === "function") view.__alloOpenReadingSettings(e.currentTarget);
          },
          className: "min-h-11 min-w-11 inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-2.5 text-sm font-black text-slate-800 hover:bg-slate-100 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-1"
        },
        /* @__PURE__ */ React.createElement("span", { "aria-hidden": "true" }, "Aa")
      ), /* @__PURE__ */ React.createElement(
        "button",
        {
          type: "button",
          autoFocus: true,
          "aria-label": safeT("common.close") || "Close",
          onClick: () => {
            if (typeof setPersonaTeacherEditor === "function") setPersonaTeacherEditor(null);
          },
          className: "min-h-11 min-w-11 inline-flex items-center justify-center rounded-lg border border-slate-200 px-3 py-2 text-lg font-bold text-slate-600 hover:bg-slate-100 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-1"
        },
        "\xD7"
      ))),
      /* @__PURE__ */ React.createElement("div", { className: "space-y-5 p-5" }, editorCrisisDetected && /* @__PURE__ */ React.createElement("div", { role: "alert", className: "rounded-xl border-2 border-rose-300 bg-rose-50 p-3 text-xs leading-relaxed text-rose-900" }, /* @__PURE__ */ React.createElement("strong", null, safeT("persona.safety_notice_title") || "Safety support notice:"), " ", safeT("persona.safety_notice_intro") || "Sensitive self-harm language was detected in this prompt. If you or someone you know needs immediate support, call or text", " ", /* @__PURE__ */ React.createElement("strong", null, "988"), " ", safeT("persona.safety_notice_lifeline") || "(Suicide & Crisis Lifeline), text", " ", /* @__PURE__ */ React.createElement("strong", null, safeT("persona.safety_notice_crisis_text") || "HOME to 741741"), " ", safeT("persona.safety_notice_or_call") || "(Crisis Text Line), or call", " ", /* @__PURE__ */ React.createElement("strong", null, "911"), "."), /* @__PURE__ */ React.createElement("div", { className: "grid gap-4 md:grid-cols-2" }, /* @__PURE__ */ React.createElement("label", { className: "space-y-1 text-sm font-bold text-slate-700" }, /* @__PURE__ */ React.createElement("span", null, safeT("persona.edit_role") || "Role"), /* @__PURE__ */ React.createElement(
        "input",
        {
          value: personaTeacherEditor.role || "",
          maxLength: 200,
          onChange: (event) => {
            if (typeof updatePersonaTeacherEditor === "function") updatePersonaTeacherEditor({ role: stripControlChars(event.target.value) });
          },
          className: "min-h-11 w-full rounded-lg border border-slate-300 px-3 py-2 font-normal text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
        }
      )), /* @__PURE__ */ React.createElement("label", { className: "space-y-1 text-sm font-bold text-slate-700" }, /* @__PURE__ */ React.createElement("span", null, safeT("persona.edit_voice") || "TTS voice"), /* @__PURE__ */ React.createElement(
        "select",
        {
          value: personaTeacherEditor.voice || "",
          onChange: (event) => {
            if (typeof updatePersonaTeacherEditor === "function") updatePersonaTeacherEditor({ voice: event.target.value });
          },
          disabled: safeVoiceOptions.length === 0,
          className: "min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-normal text-slate-900 disabled:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
        },
        safeVoiceOptions.length === 0 ? /* @__PURE__ */ React.createElement("option", { value: personaTeacherEditor.voice || "" }, personaTeacherEditor.voice || safeT("persona.no_voice_available") || "Use the default voice") : safeVoiceOptions.map((voice) => /* @__PURE__ */ React.createElement("option", { key: voice, value: voice }, voice))
      ))), /* @__PURE__ */ React.createElement("label", { className: "block space-y-1 text-sm font-bold text-slate-700" }, /* @__PURE__ */ React.createElement("span", { className: "flex items-center justify-between gap-2" }, /* @__PURE__ */ React.createElement("span", null, safeT("persona.edit_context") || "Character context"), /* @__PURE__ */ React.createElement("span", { "data-persona-context-count": true, className: "text-xs font-normal text-slate-600" }, String(personaTeacherEditor.context || "").length, "/2000")), /* @__PURE__ */ React.createElement(
        "textarea",
        {
          value: personaTeacherEditor.context || "",
          maxLength: 2e3,
          rows: 4,
          onChange: (event) => {
            if (typeof updatePersonaTeacherEditor === "function") updatePersonaTeacherEditor({ context: stripControlChars(event.target.value) });
          },
          className: "w-full resize-y rounded-lg border border-slate-300 px-3 py-2 font-normal text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
        }
      )), /* @__PURE__ */ React.createElement("label", { className: "block space-y-1 text-sm font-bold text-slate-700" }, /* @__PURE__ */ React.createElement("span", { className: "flex items-center justify-between gap-2" }, /* @__PURE__ */ React.createElement("span", null, safeT("persona.edit_guardrails") || "Interview guardrails"), /* @__PURE__ */ React.createElement("span", { "data-persona-guardrails-count": true, className: "text-xs font-normal text-slate-600" }, String(personaTeacherEditor.guardrails || "").length, "/1500")), /* @__PURE__ */ React.createElement(
        "textarea",
        {
          value: personaTeacherEditor.guardrails || "",
          maxLength: 1500,
          rows: 3,
          onChange: (event) => {
            if (typeof updatePersonaTeacherEditor === "function") updatePersonaTeacherEditor({ guardrails: stripControlChars(event.target.value) });
          },
          className: "w-full resize-y rounded-lg border border-slate-300 px-3 py-2 font-normal text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
        }
      )), /* @__PURE__ */ React.createElement("fieldset", { className: "space-y-3" }, /* @__PURE__ */ React.createElement("legend", { className: "text-sm font-black text-slate-800" }, safeT("persona.edit_quests") || "Quest objectives", " ", /* @__PURE__ */ React.createElement("span", { className: "ms-1 inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-700" }, editorQuests.length, "/6")), editorQuests.map((quest, questIndex) => /* @__PURE__ */ React.createElement("div", { key: quest.id || questIndex, className: "grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 md:grid-cols-[1fr_150px_auto] md:items-end" }, /* @__PURE__ */ React.createElement("label", { className: "space-y-1 text-xs font-bold text-slate-700" }, /* @__PURE__ */ React.createElement("span", null, (safeT("persona.quest") || "Quest") + " " + (questIndex + 1)), /* @__PURE__ */ React.createElement(
        "input",
        {
          "data-persona-quest-input": questIndex,
          value: quest.text || "",
          maxLength: 500,
          onChange: (event) => {
            if (typeof updatePersonaTeacherEditor !== "function") return;
            updatePersonaTeacherEditor({
              quests: editorQuests.map((item, index) => index === questIndex ? { ...item, text: stripControlChars(event.target.value) } : item)
            });
          },
          className: "min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-normal text-slate-900"
        }
      )), /* @__PURE__ */ React.createElement("label", { className: "space-y-1 text-xs font-bold text-slate-700" }, /* @__PURE__ */ React.createElement("span", null, (() => {
        const value = safeT("persona.story_bonus_rapport");
        return value && value !== "persona.story_bonus_rapport" ? value : "Story bonus rapport (0\u2013100)";
      })()), /* @__PURE__ */ React.createElement(
        "input",
        {
          type: "number",
          min: 0,
          max: 100,
          step: 1,
          value: quest.difficulty,
          onChange: (event) => {
            if (typeof updatePersonaTeacherEditor !== "function") return;
            updatePersonaTeacherEditor({
              quests: editorQuests.map((item, index) => index === questIndex ? { ...item, difficulty: event.target.value } : item)
            });
          },
          onBlur: (event) => {
            if (typeof updatePersonaTeacherEditor !== "function") return;
            const raw = String(event.target.value == null ? "" : event.target.value).trim();
            const parsed = +raw;
            const clamped = raw === "" || parsed !== parsed ? 20 : parsed <= 0 ? 0 : parsed >= 100 ? 100 : parsed + 0.5 | 0;
            updatePersonaTeacherEditor({
              quests: editorQuests.map((item, index) => index === questIndex ? { ...item, difficulty: clamped } : item)
            });
          },
          className: "min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-normal text-slate-900"
        }
      )), /* @__PURE__ */ React.createElement(
        "button",
        {
          type: "button",
          "data-persona-remove-quest": questIndex,
          "aria-label": (safeT("persona.remove_quest") || "Remove") + " " + (safeT("persona.quest") || "Quest") + " " + (questIndex + 1),
          onClick: (e) => {
            if (typeof updatePersonaTeacherEditor !== "function") return;
            const fieldset = e.currentTarget.closest("fieldset");
            const nextQuests = editorQuests.filter((_, index) => index !== questIndex);
            updatePersonaTeacherEditor({ quests: nextQuests });
            if (typeof window !== "undefined" && typeof window.requestAnimationFrame === "function") {
              window.requestAnimationFrame(() => {
                if (!fieldset || !fieldset.isConnected) return;
                const inputs = fieldset.querySelectorAll("[data-persona-quest-input]");
                const nextIdx = questIndex < inputs.length ? questIndex : inputs.length - 1;
                const target = (nextIdx >= 0 ? inputs[nextIdx] : null) || fieldset.querySelector("[data-persona-add-quest]");
                try {
                  target && typeof target.focus === "function" && target.focus();
                } catch (_) {
                }
              });
            }
          },
          className: "min-h-11 rounded-lg border border-red-200 bg-white px-3 py-2 text-xs font-bold text-red-700 hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-50"
        },
        safeT("persona.remove_quest") || "Remove"
      ))), /* @__PURE__ */ React.createElement(
        "button",
        {
          type: "button",
          "data-persona-add-quest": "true",
          disabled: editorQuests.length >= 6,
          onClick: (e) => {
            if (typeof updatePersonaTeacherEditor !== "function") return;
            const fieldset = e.currentTarget.closest("fieldset");
            updatePersonaTeacherEditor({
              quests: [...editorQuests, {
                id: "teacher-q-" + Date.now() + "-" + (editorQuests.length + 1),
                text: "",
                difficulty: 20,
                isCompleted: false
              }]
            });
            if (typeof window !== "undefined" && typeof window.requestAnimationFrame === "function") {
              window.requestAnimationFrame(() => {
                if (!fieldset || !fieldset.isConnected) return;
                const inputs = fieldset.querySelectorAll("[data-persona-quest-input]");
                const lastInput = inputs[inputs.length - 1];
                try {
                  lastInput && typeof lastInput.focus === "function" && lastInput.focus();
                } catch (_) {
                }
              });
            }
          },
          className: "min-h-11 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-50"
        },
        "+ ",
        safeT("persona.add_quest") || "Add quest"
      )), /* @__PURE__ */ React.createElement("fieldset", { "data-persona-starter-questions-editor": true, className: "space-y-3" }, /* @__PURE__ */ React.createElement("legend", { className: "text-sm font-black text-slate-800" }, safeT("persona.edit_starter_questions") || "Starter questions (also used in Role Swap)", " ", /* @__PURE__ */ React.createElement("span", { className: "ms-1 inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-700" }, editorStarterQuestions.length, "/6")), editorStarterQuestions.map((questionText, qIdx) => /* @__PURE__ */ React.createElement("div", { key: qIdx, className: "grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 md:grid-cols-[1fr_auto] md:items-end" }, /* @__PURE__ */ React.createElement("label", { className: "space-y-1 text-xs font-bold text-slate-700" }, /* @__PURE__ */ React.createElement("span", null, "Starter question " + (qIdx + 1)), /* @__PURE__ */ React.createElement(
        "input",
        {
          "data-persona-starter-question-input": qIdx,
          value: questionText || "",
          maxLength: 500,
          placeholder: workspaceLabel("starter_question_placeholder", "e.g. Why did you take that risk in \xB62?"),
          onChange: (event) => {
            if (typeof updatePersonaTeacherEditor !== "function") return;
            updatePersonaTeacherEditor({
              suggestedQuestions: editorStarterQuestions.map((item, idx) => idx === qIdx ? stripControlChars(event.target.value) : item)
            });
          },
          className: "min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-normal text-slate-900"
        }
      )), /* @__PURE__ */ React.createElement(
        "button",
        {
          type: "button",
          "data-persona-remove-starter-question": qIdx,
          "aria-label": "Remove starter question " + (qIdx + 1),
          onClick: (e) => {
            if (typeof updatePersonaTeacherEditor !== "function") return;
            const fieldset = e.currentTarget.closest("fieldset");
            updatePersonaTeacherEditor({
              suggestedQuestions: editorStarterQuestions.filter((_, idx) => idx !== qIdx)
            });
            if (typeof window !== "undefined" && typeof window.requestAnimationFrame === "function") {
              window.requestAnimationFrame(() => {
                if (!fieldset || !fieldset.isConnected) return;
                const inputs = fieldset.querySelectorAll("[data-persona-starter-question-input]");
                const nextIdx = qIdx < inputs.length ? qIdx : inputs.length - 1;
                const target = (nextIdx >= 0 ? inputs[nextIdx] : null) || fieldset.querySelector("[data-persona-add-starter-question]");
                try {
                  target && typeof target.focus === "function" && target.focus();
                } catch (_) {
                }
              });
            }
          },
          className: "min-h-11 rounded-lg border border-red-200 bg-white px-3 py-2 text-xs font-bold text-red-700 hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-1"
        },
        safeT("persona.remove_quest") || "Remove"
      ))), /* @__PURE__ */ React.createElement(
        "button",
        {
          type: "button",
          "data-persona-add-starter-question": true,
          disabled: editorStarterQuestions.length >= 6,
          onClick: (e) => {
            if (typeof updatePersonaTeacherEditor !== "function") return;
            const fieldset = e.currentTarget.closest("fieldset");
            updatePersonaTeacherEditor({
              suggestedQuestions: [...editorStarterQuestions, ""]
            });
            if (typeof window !== "undefined" && typeof window.requestAnimationFrame === "function") {
              window.requestAnimationFrame(() => {
                if (!fieldset || !fieldset.isConnected) return;
                const inputs = fieldset.querySelectorAll("[data-persona-starter-question-input]");
                const lastInput = inputs[inputs.length - 1];
                try {
                  lastInput && typeof lastInput.focus === "function" && lastInput.focus();
                } catch (_) {
                }
              });
            }
          },
          className: "min-h-11 rounded-lg border border-teal-200 bg-teal-50 px-3 py-2 text-xs font-bold text-teal-800 hover:bg-teal-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-50"
        },
        "+ Add starter question"
      ))),
      /* @__PURE__ */ React.createElement("div", { className: "sticky bottom-0 flex justify-end gap-2 border-t border-slate-200 bg-white px-5 py-4" }, /* @__PURE__ */ React.createElement("button", { type: "button", onClick: () => {
        if (typeof setPersonaTeacherEditor === "function") setPersonaTeacherEditor(null);
      }, className: "min-h-11 rounded-lg border border-slate-300 px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-1" }, safeT("common.cancel") || "Cancel"), /* @__PURE__ */ React.createElement("button", { type: "button", onClick: () => {
        if (typeof savePersonaTeacherEditor === "function") savePersonaTeacherEditor();
      }, className: "min-h-11 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-bold text-white hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-1" }, safeT("persona.save_changes") || safeT("common.save") || "Save"))
    )
  )));
}

window.AlloModules = window.AlloModules || {};
window.AlloModules.PersonaWorkspace = { PersonaWorkspaceView };
})();
