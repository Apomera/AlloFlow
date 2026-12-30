/**
 * AlloFlow Teacher History Tab Module
 * Auto-generated. Source: view_teacher_history_tab_source.jsx
 */
(function() {
  'use strict';
  if (window.AlloModules && window.AlloModules.TeacherHistoryTab) {
    console.log('[CDN] TeacherHistoryTab already loaded, skipping');
    return;
  }
  var React = window.React;
  if (!React) { console.error('[TeacherHistoryTab] React not found on window'); return; }

var _alloS2PropT = null;
function _alloS2T(key, fallback, params) {
  var fn = (typeof _alloS2PropT === "function" ? _alloS2PropT : null) || (typeof window !== "undefined" && typeof window.__alloT === "function" ? window.__alloT : null);
  var val = null;
  if (fn) {
    try {
      val = params !== void 0 ? fn(key, params) : fn(key);
    } catch (_) {
      val = null;
    }
  }
  var out = typeof val === "string" && val.trim() && val !== key ? val : fallback;
  if (params && typeof params === "object" && typeof out === "string") {
    Object.keys(params).forEach(function(name) {
      out = out.split("{" + name + "}").join(String(params[name]));
    });
  }
  return out;
}
function _ensureTeacherHistoryTabA11yCss() {
  if (typeof document === "undefined" || !document.head || typeof document.getElementById !== "function" || typeof document.createElement !== "function") return;
  if (document.getElementById("allo-teacher-history-tab-a11y-css")) return;
  const style = document.createElement("style");
  style.id = "allo-teacher-history-tab-a11y-css";
  style.textContent = [
    "#ui-roster-strip :where(button, a, summary, input, select, textarea, label) { touch-action: manipulation; }",
    "#ui-roster-strip :where(button, a, summary, input, select, textarea, [tabindex]):focus-visible { outline: 2px solid #4f46e5; outline-offset: 2px; }",
    "@media (forced-colors: active) { #ui-roster-strip :focus-visible { outline: 2px solid Highlight !important; outline-offset: 2px !important; } }",
    "@media (prefers-reduced-motion: reduce) { #ui-roster-strip, #ui-roster-strip * { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; } }",
    "@media print { #ui-roster-strip { display: none !important; } }",
    "@media screen {",
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) #ui-roster-strip { background-color: var(--allo-rt-surface-raised, #fffaf5) !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) #ui-roster-strip :where(div,p,span)[class*="bg-"] { background-color: var(--allo-rt-surface-muted, #f6dcc9) !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) #ui-roster-strip :where(div,p,span,strong,label) { color: var(--allo-rt-fg, #432714) !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) #ui-roster-strip button:not([class~="bg-indigo-700"]) { background-color: var(--allo-rt-control, #fffaf5) !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) #ui-roster-strip [class~="bg-indigo-700"] { background-color: #4338ca !important; color: #ffffff !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) #ui-roster-strip :is(input,select) { background-color: var(--allo-rt-control, #fffaf5) !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) #ui-roster-strip { background-color: #1e293b !important; border-color: #475569 !important; color: #f1f5f9 !important; color-scheme: dark; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) #ui-roster-strip :where(div,p,span)[class*="bg-"] { background-color: #0f172a !important; border-color: #475569 !important; color: #f1f5f9 !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) #ui-roster-strip :where(div,p,span,strong,label) { color: #f1f5f9 !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) #ui-roster-strip button:not([class~="bg-indigo-700"]) { background-color: #0f172a !important; border-color: #64748b !important; color: #f8fafc !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) #ui-roster-strip button:not([class~="bg-indigo-700"]) * { color: #f8fafc !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) #ui-roster-strip [class~="bg-indigo-700"] { background-color: #4338ca !important; border-color: #818cf8 !important; color: #ffffff !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) #ui-roster-strip :is(input,select) { background-color: #0f172a !important; border-color: #64748b !important; color: #f8fafc !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) #ui-roster-strip :focus-visible { outline: 3px solid #93c5fd !important; outline-offset: 2px !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) #ui-roster-strip { background-color: #000000 !important; border: 2px solid #ffff00 !important; color: #ffffff !important; color-scheme: dark; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) #ui-roster-strip :where(div,p,span)[class*="bg-"] { background-color: #000000 !important; border-color: #ffffff !important; color: #ffffff !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) #ui-roster-strip :where(div,p,span,strong,label) { color: #ffffff !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) #ui-roster-strip button:not([class~="bg-indigo-700"]) { background-color: #000000 !important; border: 2px solid #ffff00 !important; color: #ffff00 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) #ui-roster-strip button:not([class~="bg-indigo-700"]) * { color: #ffff00 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) #ui-roster-strip [class~="bg-indigo-700"] { background-color: #ffff00 !important; border: 2px solid #ffff00 !important; color: #000000 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) #ui-roster-strip :is(input,select) { background-color: #000000 !important; border: 2px solid #ffffff !important; color: #ffffff !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) #ui-roster-strip :focus-visible { outline: 3px solid #ffff00 !important; outline-offset: 2px !important; }',
    "}"
  ].join("\n");
  document.head.appendChild(style);
}
_ensureTeacherHistoryTabA11yCss();
function TeacherHistoryTab({
  handleApplyRosterGroup,
  hasSourceOrAnalysis,
  rosterKey,
  setIsRosterKeyOpen,
  onDifferentiateByGroup,
  onQuickAddGroup,
  defaultGrade,
  defaultLanguage,
  gradeOptions = [],
  languageOptions = [],
  t
}) {
  if (typeof t === "function") _alloS2PropT = t;
  const label = (key, fallback) => {
    const value = t(key);
    return value && value !== key ? value : fallback;
  };
  const gradeLabel = (grade) => {
    const number = /^(\d+)(?:st|nd|rd|th) Grade$/.exec(grade);
    const key = grade === "Kindergarten" ? "k" : grade === "College" ? "college" : grade === "Graduate Level" ? "grad" : number ? "g" + number[1] : "";
    return key ? label("grades." + key, grade) : grade;
  };
  const [quickOpen, setQuickOpen] = React.useState(false);
  const [quickName, setQuickName] = React.useState("");
  const [quickGrade, setQuickGrade] = React.useState("");
  const [quickLanguage, setQuickLanguage] = React.useState("");
  const [quickMessage, setQuickMessage] = React.useState(null);
  const [quickSaving, setQuickSaving] = React.useState(false);
  const [appliedGroupId, setAppliedGroupId] = React.useState("");
  const quickSavingRef = React.useRef(false);
  const quickSaveEpochRef = React.useRef(0);
  const quickToggleRef = React.useRef(null);
  const quickNameRef = React.useRef(null);
  const groupEntries = Object.entries(rosterKey?.groups || {});
  const hasGroups = groupEntries.length > 0;
  const appliedGroupEntry = appliedGroupId ? groupEntries.find(([gid]) => String(gid) === String(appliedGroupId)) || null : null;
  const canQuickAdd = typeof onQuickAddGroup === "function" && gradeOptions.length > 0 && languageOptions.length > 0;
  const classId = rosterKey?.classId || "";
  React.useEffect(() => {
    _ensureTeacherHistoryTabA11yCss();
    setQuickOpen(false);
    setQuickName("");
    setQuickMessage(null);
    setQuickSaving(false);
    setAppliedGroupId("");
    quickSavingRef.current = false;
    return () => {
      quickSaveEpochRef.current++;
    };
  }, [classId]);
  React.useEffect(() => {
    if (quickOpen) quickNameRef.current?.focus();
  }, [quickOpen]);
  const toggleQuickGroup = () => {
    if (!quickOpen) {
      setQuickGrade(gradeOptions.includes(defaultGrade) ? defaultGrade : gradeOptions[0]);
      setQuickLanguage(languageOptions.includes(defaultLanguage) ? defaultLanguage : languageOptions[0]);
      setQuickMessage(null);
    }
    setQuickOpen((value) => !value);
  };
  const submitQuickGroup = async (event) => {
    event.preventDefault();
    if (quickSavingRef.current) return;
    const epoch = quickSaveEpochRef.current;
    quickSavingRef.current = true;
    setQuickSaving(true);
    let result = "unavailable";
    try {
      if (!quickName.trim()) result = "empty";
      else if (canQuickAdd && gradeOptions.includes(quickGrade) && languageOptions.includes(quickLanguage)) {
        result = await onQuickAddGroup(quickName.trim(), quickGrade, quickLanguage);
      }
    } catch (_) {
    }
    if (epoch !== quickSaveEpochRef.current) return;
    quickSavingRef.current = false;
    setQuickSaving(false);
    if (result === "added") {
      setQuickName("");
      setQuickOpen(false);
      setQuickMessage({ error: false, text: label("roster.quick_added", "Group added.") });
      if (quickToggleRef.current?.isConnected) quickToggleRef.current?.focus();
      return;
    }
    const errors = {
      empty: label("roster.quick_need_name", "Enter a group name."),
      duplicate: label("roster.quick_duplicate", "A group with that name already exists."),
      limit: label("roster.quick_limit", "The group limit has been reached. Manage existing groups before adding another."),
      unavailable: label("roster.quick_unavailable", "The group could not be added. Your draft is unchanged.")
    };
    setQuickMessage({ error: true, text: errors[result] || errors.unavailable });
  };
  const noop = () => null;
  const icon = (name) => window.AlloIcons && window.AlloIcons[name] || window[name] || noop;
  const ClipboardList = icon("ClipboardList");
  const Settings = icon("Settings");
  const Layers = icon("Layers");
  const Plus = icon("Plus");
  const handleRosterRovingKeyDown = (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const isRtl = typeof document !== "undefined" && (document.documentElement && document.documentElement.dir === "rtl" || event.currentTarget && typeof window !== "undefined" && typeof window.getComputedStyle === "function" && window.getComputedStyle(event.currentTarget).direction === "rtl");
    const nextKey = isRtl ? "ArrowLeft" : "ArrowRight";
    const prevKey = isRtl ? "ArrowRight" : "ArrowLeft";
    if (event.key !== nextKey && event.key !== prevKey && event.key !== "Home" && event.key !== "End") return;
    const items = Array.from(event.currentTarget.querySelectorAll("button:not([disabled])"));
    const idx = items.indexOf(document.activeElement);
    if (items.length < 2 || idx === -1) return;
    event.preventDefault();
    if (event.key === "Home") items[0].focus();
    else if (event.key === "End") items[items.length - 1].focus();
    else items[(idx + (event.key === nextKey ? 1 : -1) + items.length) % items.length].focus();
  };
  return /* @__PURE__ */ React.createElement("div", { id: "ui-roster-strip", "data-help-key": "class_groups_strip", className: "bg-white rounded-lg border border-slate-400 overflow-hidden shrink-0 text-start" }, /* @__PURE__ */ React.createElement("div", { className: "p-3 bg-indigo-50 border-b border-indigo-100 flex justify-between items-center" }, /* @__PURE__ */ React.createElement("div", { className: "text-sm font-bold text-indigo-800 flex items-center gap-2" }, /* @__PURE__ */ React.createElement(ClipboardList, { size: 16, "aria-hidden": "true" }), " ", t("roster.strip_title") || "Class Groups", hasGroups && /* @__PURE__ */ React.createElement("span", { "data-roster-group-count": "true", className: "rounded-full bg-white border border-indigo-200 px-2 py-0.5 text-xs font-black text-indigo-800" }, groupEntries.length)), /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-1" }, /* @__PURE__ */ React.createElement("button", { type: "button", onClick: () => setIsRosterKeyOpen(true), className: "min-h-11 min-w-11 p-1.5 rounded-md hover:bg-indigo-100 text-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-1", title: t("roster.title") || "Manage Roster", "aria-label": label("roster.title", "Manage Roster"), "data-help-key": "roster_manage_button" }, /* @__PURE__ */ React.createElement(Settings, { size: 14, "aria-hidden": "true" })))), /* @__PURE__ */ React.createElement("div", { className: "p-3" }, hasGroups ? /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("div", { "data-roster-group-pills": "true", onKeyDown: handleRosterRovingKeyDown, className: "flex flex-wrap gap-1.5 mb-2" }, groupEntries.map(([gid, g]) => {
    const isApplied = String(appliedGroupId) === String(gid);
    const gGrade = g.profile?.gradeLevel || g.grade || "";
    const gLang = g.profile?.leveledTextLanguage || g.language || "English";
    return /* @__PURE__ */ React.createElement(
      "button",
      {
        type: "button",
        key: gid,
        "data-roster-group-pill": String(gid),
        "aria-pressed": isApplied,
        onClick: () => {
          setAppliedGroupId(String(gid));
          handleApplyRosterGroup(gid);
        },
        className: `min-h-11 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold text-slate-800 transition-all motion-reduce:transition-none hover:scale-105 motion-reduce:hover:scale-100 border cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${isApplied ? "ring-2 ring-indigo-600/40 shadow-sm" : ""}`,
        style: { backgroundColor: (g.color || "#6366f1") + "20", borderColor: isApplied ? "#4f46e5" : g.color && g.color !== "#f5f5f5" ? g.color + "80" : "#94a3b8" },
        title: `${g.name} \xB7 ${gGrade || _alloS2T("teacher_history.ui.no_grade", "No grade")} \xB7 ${gLang}`
      },
      /* @__PURE__ */ React.createElement("span", { className: "inline-block w-2 h-2 rounded-full align-middle", "aria-hidden": "true", style: { backgroundColor: g.color || "#6366f1" } }),
      /* @__PURE__ */ React.createElement("span", null, g.name),
      isApplied && /* @__PURE__ */ React.createElement("span", { "aria-hidden": "true", className: "text-indigo-800" }, "\u2713")
    );
  })), appliedGroupEntry && (() => {
    const g = appliedGroupEntry[1] || {};
    const gGrade = g.profile?.gradeLevel || g.grade || "";
    const gLang = g.profile?.leveledTextLanguage || g.language || "English";
    const meta = [gGrade ? gradeLabel(gGrade) : "", gLang === "English" ? label("languages.english", "English") : gLang].filter(Boolean).join(" \xB7 ");
    return /* @__PURE__ */ React.createElement("p", { "data-roster-applied-status": "true", role: "status", "aria-live": "polite", className: "mb-2 rounded-lg border border-indigo-200 bg-indigo-50/70 px-2.5 py-1.5 text-xs font-semibold text-indigo-900" }, label("roster.applied_group_prefix", "Applied"), ": ", /* @__PURE__ */ React.createElement("strong", null, g.name), meta ? " \xB7 " + meta : "");
  })(), /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "button",
      onClick: onDifferentiateByGroup,
      disabled: !hasSourceOrAnalysis,
      className: "min-h-11 w-full px-3 py-1.5 bg-amber-50 text-amber-900 rounded-lg text-xs font-bold hover:bg-amber-100 transition-colors motion-reduce:transition-none flex items-center justify-center gap-1.5 disabled:opacity-50 border border-amber-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-700"
    },
    /* @__PURE__ */ React.createElement(Layers, { size: 14, "aria-hidden": "true" }),
    " ",
    t("roster.batch_generate") || "Differentiate by Group"
  )) : /* @__PURE__ */ React.createElement("p", { className: "text-xs text-slate-600" }, label("roster.strip_empty_groups", "No groups yet.")), canQuickAdd && /* @__PURE__ */ React.createElement("button", { ref: quickToggleRef, type: "button", onClick: toggleQuickGroup, disabled: quickSaving, "aria-expanded": quickOpen, "aria-controls": "roster-quick-group-form", className: "mt-2 inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-xs font-bold text-indigo-700 hover:bg-indigo-50 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600" }, /* @__PURE__ */ React.createElement(Plus, { size: 14, "aria-hidden": "true" }), " ", label("roster.quick_add", "Add group")), quickOpen && canQuickAdd && /* @__PURE__ */ React.createElement("form", { id: "roster-quick-group-form", onSubmit: submitQuickGroup, onKeyDown: (event) => {
    if (event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key === "Escape" && !quickSaving) {
      try {
        if (event.target && typeof event.target.matches === "function" && event.target.matches("select:open")) return;
      } catch (_) {
      }
      event.preventDefault();
      event.stopPropagation();
      setQuickOpen(false);
      setQuickMessage(null);
      if (quickToggleRef.current?.isConnected) quickToggleRef.current.focus();
    }
  }, className: "mt-2 grid gap-2 border-t border-slate-200 pt-3", "aria-busy": quickSaving, "aria-label": label("roster.quick_add", "Add group") }, /* @__PURE__ */ React.createElement("label", { className: "grid gap-1 text-xs font-semibold text-slate-700" }, label("roster.quick_name", "Group name"), /* @__PURE__ */ React.createElement("input", { ref: quickNameRef, value: quickName, disabled: quickSaving, onChange: (event) => {
    setQuickName(event.target.value);
    setQuickMessage(null);
  }, maxLength: 60, className: "min-h-11 min-w-0 rounded-lg border border-slate-400 bg-white px-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600" })), /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-1 gap-2 sm:grid-cols-2" }, /* @__PURE__ */ React.createElement("label", { className: "grid min-w-0 gap-1 text-xs font-semibold text-slate-700" }, label("roster.quick_grade", "Grade"), /* @__PURE__ */ React.createElement("select", { value: quickGrade, disabled: quickSaving, onChange: (event) => setQuickGrade(event.target.value), className: "min-h-11 min-w-0 w-full rounded-lg border border-slate-400 bg-white px-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600" }, gradeOptions.map((grade) => /* @__PURE__ */ React.createElement("option", { key: grade, value: grade }, gradeLabel(grade))))), /* @__PURE__ */ React.createElement("label", { className: "grid min-w-0 gap-1 text-xs font-semibold text-slate-700" }, label("roster.quick_language", "Language"), /* @__PURE__ */ React.createElement("select", { value: quickLanguage, disabled: quickSaving, onChange: (event) => setQuickLanguage(event.target.value), className: "min-h-11 min-w-0 w-full rounded-lg border border-slate-400 bg-white px-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600" }, languageOptions.map((language) => /* @__PURE__ */ React.createElement("option", { key: language, value: language }, language === "English" ? label("languages.english", "English") : language))))), /* @__PURE__ */ React.createElement("div", { "data-roster-quick-actions": "true", onKeyDown: handleRosterRovingKeyDown, className: "flex flex-wrap gap-2" }, /* @__PURE__ */ React.createElement("button", { type: "submit", disabled: quickSaving, className: "min-h-11 rounded-lg bg-indigo-700 px-3 text-xs font-bold text-white hover:bg-indigo-800 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600" }, quickSaving ? label("common.saving", "Saving...") : label("roster.quick_add", "Add group")), /* @__PURE__ */ React.createElement("button", { type: "button", disabled: quickSaving, onClick: () => {
    setQuickOpen(false);
    setQuickMessage(null);
    if (quickToggleRef.current?.isConnected) quickToggleRef.current?.focus();
  }, className: "min-h-11 rounded-lg border border-slate-400 px-3 text-xs font-bold text-slate-700 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600" }, label("common.cancel", "Cancel")))), quickMessage && /* @__PURE__ */ React.createElement("p", { role: quickMessage.error ? "alert" : "status", "aria-live": quickMessage.error ? "assertive" : "polite", className: `mt-2 text-xs font-semibold ${quickMessage.error ? "text-red-700" : "text-emerald-800"}` }, quickMessage.text)));
}

  window.AlloModules = window.AlloModules || {};
  window.AlloModules.TeacherHistoryTab = { TeacherHistoryTab: TeacherHistoryTab };
  console.log('[CDN] TeacherHistoryTab loaded');
})();
