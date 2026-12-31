(function() {
'use strict';
if (typeof window === 'undefined' || !window.React) return;
const modules = window.AlloModules;
if (!modules || !modules.SidebarPanels || modules.SidebarActivities) return;
const React = window.React;
const { useAiTextAvailable, SIDEBAR_PANEL_UI, ResourceCustomInstructions, _spAiKindUsable, AiSetupNotice, Sparkles, ArrowRight, Plus, X, RefreshCw } = modules.SidebarPanels.activityHelpers;
function DbqPanel(props) {
  const aiTextAvailable = useAiTextAvailable();
  const {
    addToast,
    callGemini,
    callGeminiVision,
    dbqCustomInstructions,
    expandedTools,
    fetchAndCleanUrl,
    handleGenerate,
    hasSourceOrAnalysis,
    isProcessing,
    setDbqCustomInstructions,
    setExpandedTools,
    t,
    embedMode = "",
    idPrefix = "",
    dbqMode,
    setDbqMode,
    dbqFocusTopic,
    setDbqFocusTopic,
    dbqTeacherLinks,
    setDbqTeacherLinks,
    dbqCustomDocs,
    setDbqCustomDocs,
    dbqCustomEssayFocus,
    setDbqCustomEssayFocus
  } = props;
  const isEmbedded = embedMode === "lesson-map";
  const tr = (key, fallback) => {
    try {
      const v = typeof t === "function" ? t(key) : "";
      if (typeof v === "string" && v && v !== key) return v;
    } catch (_) {
    }
    return fallback;
  };
  const pfx = idPrefix || (isEmbedded ? "lm-" : "");
  const [localModeTick, setLocalModeTick] = React.useState(0);
  const [activityStatusMsg, setActivityStatusMsg] = React.useState("");
  if (typeof document !== "undefined" && document.head && !document.getElementById("allo-sidebar-activities-a11y-css")) {
    try {
      const saSt = document.createElement("style");
      saSt.id = "allo-sidebar-activities-a11y-css";
      saSt.textContent = [
        "[data-sidebar-activities-panel] :is(button,input,select,textarea,summary,[tabindex]):focus-visible{outline:3px solid #6d28d9!important;outline-offset:2px!important}",
        "@media (prefers-reduced-motion: reduce){[data-sidebar-activities-panel],[data-sidebar-activities-panel] *{animation-duration:0.01ms!important;animation-iteration-count:1!important;transition-duration:0.01ms!important;scroll-behavior:auto!important}}",
        '@media (forced-colors: active){[data-sidebar-activities-panel]{color:CanvasText!important}[data-sidebar-activities-panel] :is(button,input,select,textarea,summary){border:1px solid ButtonText!important;color:ButtonText!important}[data-sidebar-activities-panel] :is(button,input,select,textarea,summary,[tabindex]):focus-visible{outline:3px solid Highlight!important;outline-offset:2px!important}[data-sidebar-activities-panel] button[aria-pressed="true"]{background:Highlight!important;color:HighlightText!important;border-color:Highlight!important;forced-color-adjust:none!important}}'
      ].join("\n");
      document.head.appendChild(saSt);
    } catch (_) {
    }
  }
  const announceActivityUpdate = (msg) => {
    const clean = String(msg || "").trim();
    if (!clean) return;
    setActivityStatusMsg(clean);
    if (typeof document !== "undefined" && document.body) {
      let region = document.getElementById("allo-sidebar-activities-status");
      if (!region) {
        region = document.createElement("div");
        region.id = "allo-sidebar-activities-status";
        region.setAttribute("role", "status");
        region.setAttribute("aria-live", "polite");
        region.setAttribute("aria-atomic", "true");
        region.className = "sr-only";
        region.style.cssText = "position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);border:0";
        document.body.appendChild(region);
      }
      region.textContent = clean;
    }
    if (typeof window !== "undefined" && typeof window.announceToSR === "function") {
      try {
        window.announceToSR(clean);
      } catch (_) {
      }
    }
  };
  if (!isEmbedded && (!expandedTools || !expandedTools.includes("dbq"))) return null;
  const activeDbqMode = dbqMode || typeof window !== "undefined" && window._dbqMode || "standard";
  const selectDbqMode = (mode) => {
    if (typeof window !== "undefined") window._dbqMode = mode;
    if (typeof setDbqMode === "function") setDbqMode(mode);
    if (typeof setExpandedTools === "function") setExpandedTools((prev) => Array.isArray(prev) ? [...prev] : prev);
    setLocalModeTick((n) => n + 1);
    announceActivityUpdate("DBQ analysis mode selected: " + mode);
  };
  const appendCustomDoc = (snippet) => {
    const docArea = document.getElementById(pfx + "dbq-custom-docs");
    const cur = typeof setDbqCustomDocs === "function" ? String(dbqCustomDocs || "") : String(docArea?.value || "");
    const separator = cur.trim() ? "\n---\n" : "";
    const nextVal = cur + separator + snippet;
    if (typeof setDbqCustomDocs === "function") setDbqCustomDocs(nextVal);
    if (docArea) docArea.value = nextVal;
  };
  return /* @__PURE__ */ React.createElement("div", { "data-sidebar-activities-panel": "true", className: isEmbedded ? "" : "animate-in motion-reduce:animate-none slide-in-from-top-2 duration-200", "data-dbq-mode-tick": localModeTick || void 0 }, /* @__PURE__ */ React.createElement("div", { role: "status", "aria-live": "polite", "aria-atomic": "true", className: "sr-only", "data-sidebar-activities-live": "dbq" }, activityStatusMsg), /* @__PURE__ */ React.createElement("div", { className: "p-3 border-b border-slate-100 bg-rose-50 space-y-3" }, /* @__PURE__ */ React.createElement("p", { className: "text-xs text-slate-600" }, t("dbq.desc") || "Generate a complete Document-Based Question activity from your source text \u2014 with primary sources, HAPP framework, sourcing questions, corroboration analysis, synthesis essay prompt, and rubric."), /* @__PURE__ */ React.createElement(
    ResourceCustomInstructions,
    {
      helpKey: "dbq_custom_instructions",
      t,
      ariaFallback: "Custom instructions for DBQ",
      value: dbqCustomInstructions,
      onChange: setDbqCustomInstructions,
      placeholderKey: "common.custom_instructions_placeholder"
    }
  ), (() => {
    const dbqModes = [
      ["standard", t("dbq.mode_standard_label") || "\u{1F4C4} Standard DBQ", t("dbq.mode_standard_desc") || "Extract documents from your source text"],
      ["perspectives", t("dbq.mode_perspectives_label") || "\u2694\uFE0F Competing Perspectives", t("dbq.mode_perspectives_desc") || "AI finds 2+ viewpoints that agree and disagree"],
      ["search", t("dbq.mode_search_label") || "\u{1F50D} Web-Enhanced", t("dbq.mode_search_desc") || "Find real primary sources from archives (LOC, NARA, etc.)"],
      ["links", t("dbq.mode_links_label") || "\u{1F517} Teacher Links", t("dbq.mode_links_desc") || "Paste URLs to articles \u2014 AI builds DBQ around them"],
      ["custom", t("dbq.mode_custom_label") || "\u270F\uFE0F Teacher Docs", t("dbq.mode_custom_desc") || "Paste your own document text directly"]
    ];
    const activeDesc = (dbqModes.find(([m]) => m === activeDbqMode) || dbqModes[0])[2];
    return /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("div", { id: pfx + "dbq-analysis-mode-label", className: "text-xs font-bold text-slate-600 uppercase mb-1.5" }, t("dbq.analysis_mode") || "Analysis Mode"), /* @__PURE__ */ React.createElement("div", { role: "group", "aria-labelledby": pfx + "dbq-analysis-mode-label", className: "grid grid-cols-2 gap-1.5" }, dbqModes.map(([mode, label]) => /* @__PURE__ */ React.createElement(
      "button",
      {
        type: "button",
        key: mode,
        "data-help-key": "dbq_mode_" + mode,
        "aria-pressed": activeDbqMode === mode,
        onClick: () => selectDbqMode(mode),
        className: `min-h-11 px-2 py-1.5 rounded-lg text-xs font-bold text-start transition-colors motion-reduce:transition-none border ${activeDbqMode === mode ? "border-rose-500 bg-rose-600 text-white shadow-sm" : "border-slate-300 bg-white text-slate-700 hover:bg-rose-50"}`
      },
      label
    ))), /* @__PURE__ */ React.createElement("p", { className: "text-xs text-slate-600 italic mt-1.5 leading-snug" }, activeDesc));
  })(), (activeDbqMode === "search" || activeDbqMode === "perspectives" || activeDbqMode === "links") && /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("label", { htmlFor: pfx + "dbq-focus-topic", className: "text-xs font-bold text-slate-600 uppercase block mb-1" }, activeDbqMode === "search" ? t("dbq.focus_label_search") || "Search Topic (optional \u2014 refines source hunting)" : activeDbqMode === "links" ? t("dbq.focus_label_links") || "Topic Context (helps AI understand the links)" : t("dbq.focus_label_perspectives") || "Perspectives to Compare (optional)"), /* @__PURE__ */ React.createElement(
    "input",
    {
      type: "text",
      placeholder: activeDbqMode === "search" ? t("dbq.focus_placeholder_search") || 'e.g. "Japanese internment primary sources"' : activeDbqMode === "links" ? t("dbq.focus_placeholder_links") || 'e.g. "Civil Rights Movement"' : t("dbq.focus_placeholder_perspectives") || 'e.g. "Federalists vs Anti-Federalists"',
      "aria-label": activeDbqMode === "search" ? t("dbq.focus_aria_search") || "Search topic for primary source hunting" : activeDbqMode === "links" ? t("dbq.focus_aria_links") || "Topic context for AI link analysis" : t("dbq.focus_aria_perspectives") || "Perspectives to compare for DBQ",
      className: "w-full text-xs border border-rose-600 rounded-lg px-3 py-2 focus:ring-2 focus:ring-rose-300 bg-white",
      value: typeof setDbqFocusTopic === "function" ? dbqFocusTopic || "" : void 0,
      onChange: typeof setDbqFocusTopic === "function" ? (e) => setDbqFocusTopic(e.target.value) : void 0,
      id: pfx + "dbq-focus-topic"
    }
  )), activeDbqMode === "links" && /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("label", { htmlFor: pfx + "dbq-teacher-links", className: "text-xs font-bold text-slate-600 uppercase block mb-1" }, t("dbq.urls_label") || "Document URLs (one per line)"), /* @__PURE__ */ React.createElement(
    "textarea",
    {
      id: pfx + "dbq-teacher-links",
      placeholder: "https://www.loc.gov/item/example-document/\nhttps://founders.archives.gov/documents/...\nhttps://www.archives.gov/milestone-documents/...",
      className: "w-full text-xs border border-rose-200 rounded-lg px-3 py-2 focus:ring-2 focus:ring-rose-300 h-20 font-mono bg-white",
      value: typeof setDbqTeacherLinks === "function" ? dbqTeacherLinks || "" : void 0,
      onChange: typeof setDbqTeacherLinks === "function" ? (e) => setDbqTeacherLinks(e.target.value) : void 0,
      "aria-label": t("dbq.urls_aria") || "Document URLs for DBQ"
    }
  ), /* @__PURE__ */ React.createElement("p", { className: "text-xs text-slate-600 mt-1" }, t("dbq.urls_help") || "Paste links to articles, primary sources, or documents. AI will build the DBQ scaffolding around them.")), activeDbqMode === "custom" && /* @__PURE__ */ React.createElement("div", { className: "space-y-2" }, /* @__PURE__ */ React.createElement("div", { className: "bg-indigo-50 border border-indigo-200 rounded-lg p-3" }, /* @__PURE__ */ React.createElement("p", { className: "text-xs text-indigo-700 mb-2" }, /* @__PURE__ */ React.createElement("strong", null, t("dbq.custom_paste_intro_strong") || "Paste each document below."), " ", t("dbq.custom_paste_intro_part1") || "Separate documents with", " ", /* @__PURE__ */ React.createElement("code", { className: "bg-indigo-100 px-1 rounded" }, "---"), " ", t("dbq.custom_paste_intro_part2") || "on its own line. Or use the import buttons to fetch from a URL or upload an image of a document."), /* @__PURE__ */ React.createElement("p", { className: "text-xs text-indigo-500" }, t("dbq.custom_title_source_hint") || "For each document, optionally include a title and source on the first lines:"), /* @__PURE__ */ React.createElement("pre", { className: "text-xs bg-white border border-indigo-100 rounded p-2 mt-1 text-indigo-600 whitespace-pre-wrap" }, "Title: Letter from Abigail Adams to John Adams", "\n", "Source: March 31, 1776", "\n", "Remember the Ladies, and be more generous and favourable to them than your ancestors...", "\n", "---", "\n", "Title: Declaration of Independence (excerpt)", "\n", "Source: Thomas Jefferson, July 4, 1776", "\n", "We hold these truths to be self-evident, that all men are created equal...")), /* @__PURE__ */ React.createElement("div", { className: "flex gap-2 flex-wrap items-end" }, /* @__PURE__ */ React.createElement("div", { className: "flex-1 min-w-[200px]" }, /* @__PURE__ */ React.createElement("label", { htmlFor: pfx + "dbq-import-url", className: "text-xs font-bold text-slate-600 uppercase block mb-1" }, t("dbq.import_from_url_label") || "Import from URL"), /* @__PURE__ */ React.createElement("div", { className: "flex gap-1" }, /* @__PURE__ */ React.createElement(
    "input",
    {
      type: "text",
      id: pfx + "dbq-import-url",
      className: "flex-1 text-xs border border-indigo-600 rounded-lg px-3 py-1.5 focus:ring-2 focus:ring-indigo-300 bg-white",
      placeholder: t("dbq.import_url_placeholder") || "https://... (article, speech, primary source)",
      "aria-label": t("dbq.import_url_aria") || "URL to import as document"
    }
  ), /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "button",
      disabled: !aiTextAvailable || typeof fetchAndCleanUrl !== "function",
      onClick: async () => {
        if (!aiTextAvailable || typeof fetchAndCleanUrl !== "function") return;
        const urlInput = document.getElementById(pfx + "dbq-import-url");
        const url = urlInput?.value?.trim();
        if (!url) return;
        addToast && addToast(t("toasts.fetching_document_url"), "info");
        try {
          const text = await fetchAndCleanUrl(url, callGemini, addToast);
          if (text) {
            appendCustomDoc("Title: (imported from URL)\nSource: " + url + "\n" + text.replace(/^Source:.*\n\n?/, ""));
            urlInput.value = "";
            addToast && addToast(t("toasts.document_imported"), "success");
          }
        } catch (e) {
          addToast && addToast(t("errors.import_failed_prefix") + e.message, "error");
        }
      },
      className: "min-h-11 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-bold rounded-lg transition-all motion-reduce:transition-none shrink-0",
      "aria-label": t("dbq.fetch_url_aria") || "Fetch URL"
    },
    t("dbq.fetch_url_button") || "\u{1F517} Fetch"
  ))), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("label", { htmlFor: pfx + "dbq-import-image", className: "text-xs font-bold text-slate-600 uppercase block mb-1" }, t("dbq.upload_image_label") || "Upload Document Image"), /* @__PURE__ */ React.createElement("div", { className: "flex gap-1" }, /* @__PURE__ */ React.createElement(
    "input",
    {
      type: "file",
      id: pfx + "dbq-import-image",
      accept: "image/*,.pdf",
      className: "hidden",
      onChange: async (e) => {
        const file = e.target.files?.[0];
        const dbqVisionOk = _spAiKindUsable("vision", callGeminiVision);
        if (!file || !aiTextAvailable || !dbqVisionOk) return;
        if (Number(file.size) > 20 * 1024 * 1024) {
          addToast && addToast(tr("dbq.ocr_file_too_large", "File is too large for OCR (max 20 MB)."), "error");
          e.target.value = "";
          return;
        }
        addToast && addToast(t("toasts.extracting_text_image"), "info");
        try {
          const reader = new FileReader();
          reader.onerror = () => {
            addToast && addToast(t("errors.file_read_failed") + (reader.error?.message || tr("dbq.unable_to_read_image", "Unable to read image")), "error");
          };
          reader.onload = async () => {
            try {
              const base64 = String(reader.result || "").split(",")[1];
              const mimeType = file.type || "image/png";
              const ocrPrompt = `You are an OCR expert. Extract ALL readable text from this document image. Preserve the original wording exactly. Maintain paragraph structure. If there are handwritten portions, do your best to transcribe them. Return ONLY the extracted text.`;
              const text = await callGeminiVision(ocrPrompt, base64, mimeType);
              if (text && text.trim().length > 10) {
                appendCustomDoc("Title: (extracted from " + file.name + ")\nSource: Uploaded document image\n" + text.trim());
                addToast && addToast(t("toasts.text_extracted_image_long"), "success");
              } else {
                addToast && addToast(t("toasts.extract_readable_failed"), "error");
              }
            } catch (err) {
              addToast && addToast(t("errors.ocr_failed_prefix") + err.message, "error");
            }
          };
          reader.readAsDataURL(file);
        } catch (err) {
          addToast && addToast(t("errors.file_read_failed") + err.message, "error");
        }
        e.target.value = "";
      }
    }
  ), /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "button",
      disabled: !aiTextAvailable || !_spAiKindUsable("vision", callGeminiVision),
      onClick: () => document.getElementById(pfx + "dbq-import-image")?.click(),
      className: "min-h-11 px-3 py-1.5 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-bold rounded-lg transition-all motion-reduce:transition-none flex items-center gap-1",
      "aria-label": t("dbq.upload_image_aria") || "Upload document image"
    },
    t("dbq.upload_image_button") || "\u{1F4F7} Upload Image"
  ), /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "button",
      disabled: !aiTextAvailable || !_spAiKindUsable("vision", callGeminiVision),
      onClick: async () => {
        if (!aiTextAvailable || !_spAiKindUsable("vision", callGeminiVision)) return;
        try {
          const items = await navigator.clipboard.read();
          for (const item of items) {
            const imageType = item.types.find((t2) => t2.startsWith("image/"));
            if (imageType) {
              addToast && addToast(t("toasts.extracting_clipboard"), "info");
              const blob = await item.getType(imageType);
              if (Number(blob.size) > 20 * 1024 * 1024) {
                addToast && addToast(tr("dbq.ocr_clipboard_too_large", "Clipboard image is too large for OCR (max 20 MB)."), "error");
                return;
              }
              const reader = new FileReader();
              reader.onerror = () => {
                addToast && addToast(t("errors.file_read_failed") + (reader.error?.message || tr("dbq.unable_to_read_clipboard_image", "Unable to read clipboard image")), "error");
              };
              reader.onload = async () => {
                try {
                  const base64 = reader.result.split(",")[1];
                  const text = await callGeminiVision("You are an OCR expert. Extract ALL readable text from this document image. Preserve original wording and paragraph structure. Return ONLY the extracted text.", base64, imageType);
                  if (text && text.trim().length > 10) {
                    appendCustomDoc("Title: (pasted from clipboard)\nSource: Clipboard image\n" + text.trim());
                    addToast && addToast(t("toasts.text_extracted_clipboard"), "success");
                  } else {
                    addToast && addToast(t("toasts.extract_clipboard_failed"), "error");
                  }
                } catch (err) {
                  addToast && addToast(t("errors.ocr_failed_prefix") + err.message, "error");
                }
              };
              reader.readAsDataURL(blob);
              return;
            }
          }
          addToast && addToast(t("toasts.no_clipboard_image"), "info");
        } catch (err) {
          addToast && addToast(t("toasts.clipboard_access_failed"), "info");
        }
      },
      className: "px-3 py-1.5 bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold rounded-lg transition-all motion-reduce:transition-none flex items-center gap-1",
      "aria-label": t("dbq.paste_clipboard_aria") || "Paste image from clipboard"
    },
    t("dbq.paste_clipboard_button") || "\u{1F4CB} Paste Image"
  )))), /* @__PURE__ */ React.createElement(
    "textarea",
    {
      id: pfx + "dbq-custom-docs",
      className: "w-full text-xs border border-rose-600 rounded-lg px-3 py-2 focus:ring-2 focus:ring-rose-300 font-mono bg-white",
      rows: isEmbedded ? 5 : 8,
      placeholder: t("dbq.custom_docs_placeholder") || "Paste your documents here, separated by --- on its own line...",
      value: typeof setDbqCustomDocs === "function" ? dbqCustomDocs || "" : void 0,
      onChange: typeof setDbqCustomDocs === "function" ? (e) => setDbqCustomDocs(e.target.value) : void 0,
      "aria-label": t("dbq.custom_docs_aria") || "Custom documents for DBQ"
    }
  ), /* @__PURE__ */ React.createElement(
    "input",
    {
      type: "text",
      id: pfx + "dbq-custom-essay-focus",
      className: "w-full text-xs border border-rose-600 rounded-lg px-3 py-2 focus:ring-2 focus:ring-rose-300 bg-white",
      value: typeof setDbqCustomEssayFocus === "function" ? dbqCustomEssayFocus || "" : void 0,
      onChange: typeof setDbqCustomEssayFocus === "function" ? (e) => setDbqCustomEssayFocus(e.target.value) : void 0,
      placeholder: t("dbq.custom_essay_placeholder") || "Essay focus question (optional) \u2014 e.g. 'How did different groups define liberty in 1776?'",
      "aria-label": t("dbq.custom_essay_aria") || "Custom essay focus question"
    }
  )), /* @__PURE__ */ React.createElement("div", { className: "bg-white rounded-lg p-2 border border-rose-100" }, /* @__PURE__ */ React.createElement("div", { className: "text-xs font-bold text-slate-600 uppercase mb-1" }, t("dbq.includes") || "DBQ Packet Includes"), /* @__PURE__ */ React.createElement("div", { className: "flex flex-wrap gap-1" }, /* @__PURE__ */ React.createElement("span", { className: "text-xs bg-rose-50 text-rose-700 px-2 py-0.5 rounded-full border border-rose-200 font-medium" }, t("dbq.badge_document_excerpts") || "\u{1F4C4} Document Excerpts"), /* @__PURE__ */ React.createElement("span", { className: "text-xs bg-rose-50 text-rose-700 px-2 py-0.5 rounded-full border border-rose-200 font-medium" }, t("dbq.badge_happ_sourcing") || "\u{1F50D} HAPP Sourcing"), /* @__PURE__ */ React.createElement("span", { className: "text-xs bg-rose-50 text-rose-700 px-2 py-0.5 rounded-full border border-rose-200 font-medium" }, t("dbq.badge_corroboration") || "\u{1F517} Corroboration"), /* @__PURE__ */ React.createElement("span", { className: "text-xs bg-rose-50 text-rose-700 px-2 py-0.5 rounded-full border border-rose-200 font-medium" }, t("dbq.badge_essay_prompt") || "\u270D\uFE0F Essay Prompt"), /* @__PURE__ */ React.createElement("span", { className: "text-xs bg-rose-50 text-rose-700 px-2 py-0.5 rounded-full border border-rose-200 font-medium" }, t("dbq.badge_rubric") || "\u{1F4CA} 4-Point Rubric"), activeDbqMode === "perspectives" && /* @__PURE__ */ React.createElement("span", { className: "text-xs bg-purple-50 text-purple-700 px-2 py-0.5 rounded-full border border-purple-200 font-medium" }, t("dbq.badge_pov_comparison") || "\u2694\uFE0F POV Comparison"), activeDbqMode === "search" && /* @__PURE__ */ React.createElement("span", { className: "text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full border border-blue-200 font-medium" }, t("dbq.badge_web_sources") || "\u{1F310} Web Sources"), activeDbqMode === "custom" && /* @__PURE__ */ React.createElement("span", { className: "text-xs bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full border border-indigo-200 font-medium" }, t("dbq.badge_teacher_docs") || "\u270F\uFE0F Teacher Docs")))), !isEmbedded && !hasSourceOrAnalysis && activeDbqMode !== "custom" && activeDbqMode !== "links" && activeDbqMode !== "search" && /* @__PURE__ */ React.createElement("div", { className: "px-3 pb-2" }, /* @__PURE__ */ React.createElement("p", { className: "text-xs text-rose-700 italic flex items-center gap-1" }, t("dbq.need_source_hint") || "\u2B06\uFE0F Paste a source text above first \u2014 or switch to Teacher Docs, Teacher Links, or Web-Enhanced mode.")), !isEmbedded && !aiTextAvailable && /* @__PURE__ */ React.createElement(AiSetupNotice, { t }), !isEmbedded && /* @__PURE__ */ React.createElement(
    "button",
    {
      "data-guided-primary": true,
      type: "button",
      "data-help-key": "dbq_generate_button",
      onClick: () => {
        if (!hasSourceOrAnalysis && activeDbqMode === "custom") {
          const customDocs = document.getElementById(pfx + "dbq-custom-docs")?.value?.trim() || "";
          if (!customDocs) {
            if (addToast) addToast(tr("dbq.need_custom_docs_hint", "Paste or import at least one document in Teacher Docs first."), "info");
            return;
          }
          handleGenerate("dbq", null, false, customDocs);
          return;
        }
        if (!hasSourceOrAnalysis && activeDbqMode === "links") {
          const teacherLinks = document.getElementById(pfx + "dbq-teacher-links")?.value?.trim() || "";
          const focusTopic = document.getElementById(pfx + "dbq-focus-topic")?.value?.trim() || "";
          if (!teacherLinks) {
            if (addToast) addToast(tr("dbq.need_teacher_links_hint", "Paste at least one article URL in Teacher Links first."), "info");
            return;
          }
          handleGenerate("dbq", null, false, focusTopic || teacherLinks);
          return;
        }
        if (!hasSourceOrAnalysis && activeDbqMode === "search") {
          const focusTopic = document.getElementById(pfx + "dbq-focus-topic")?.value?.trim() || "";
          if (!focusTopic) {
            if (addToast) addToast(tr("dbq.need_search_topic_hint", "Enter a focus topic in Web-Enhanced mode to find archive documents first."), "info");
            return;
          }
          handleGenerate("dbq", null, false, focusTopic);
          return;
        }
        handleGenerate("dbq");
      },
      disabled: !hasSourceOrAnalysis && activeDbqMode !== "custom" && activeDbqMode !== "links" && activeDbqMode !== "search" || isProcessing || !aiTextAvailable,
      "aria-busy": isProcessing,
      className: "w-full p-3 text-start hover:bg-slate-50 flex justify-between items-center group disabled:opacity-50 disabled:cursor-not-allowed"
    },
    /* @__PURE__ */ React.createElement("span", { className: "text-sm text-slate-600 group-hover:text-rose-700 transition-colors motion-reduce:transition-none flex items-center gap-2" }, t("dbq.generate") || "Generate DBQ Packet", " ", /* @__PURE__ */ React.createElement(Sparkles, { size: 14, className: "text-yellow-600" })),
    /* @__PURE__ */ React.createElement(ArrowRight, { size: 16, className: "text-slate-600 group-hover:text-rose-600" })
  ));
}
function TimelinePanel(props) {
  const aiTextAvailable = useAiTextAvailable();
  const {
    TIMELINE_MODE_DEFINITIONS = {},
    expandedTools,
    handleGenerate,
    hasSourceOrAnalysis,
    includeTimelineVisuals,
    isProcessing,
    setIncludeTimelineVisuals,
    setTimelineImageStyle,
    setTimelineItemCount,
    setTimelineMode,
    setTimelineTopic,
    t,
    timelineImageStyle,
    timelineItemCount,
    timelineMode,
    timelineTopic,
    embedMode = ""
  } = props;
  const isEmbedded = embedMode === "lesson-map";
  if (typeof document !== "undefined" && document.head && !document.getElementById("allo-sidebar-activities-a11y-css")) {
    try {
      const saSt = document.createElement("style");
      saSt.id = "allo-sidebar-activities-a11y-css";
      saSt.textContent = [
        "[data-sidebar-activities-panel] :is(button,input,select,textarea,summary,[tabindex]):focus-visible{outline:3px solid #6d28d9!important;outline-offset:2px!important}",
        "@media (prefers-reduced-motion: reduce){[data-sidebar-activities-panel],[data-sidebar-activities-panel] *{animation-duration:0.01ms!important;animation-iteration-count:1!important;transition-duration:0.01ms!important;scroll-behavior:auto!important}}",
        '@media (forced-colors: active){[data-sidebar-activities-panel]{color:CanvasText!important}[data-sidebar-activities-panel] :is(button,input,select,textarea,summary){border:1px solid ButtonText!important;color:ButtonText!important}[data-sidebar-activities-panel] :is(button,input,select,textarea,summary,[tabindex]):focus-visible{outline:3px solid Highlight!important;outline-offset:2px!important}[data-sidebar-activities-panel] button[aria-pressed="true"]{background:Highlight!important;color:HighlightText!important;border-color:Highlight!important;forced-color-adjust:none!important}}'
      ].join("\n");
      document.head.appendChild(saSt);
    } catch (_) {
    }
  }
  if (!isEmbedded && (!expandedTools || !expandedTools.includes("timeline"))) return null;
  return /* @__PURE__ */ React.createElement("div", { "data-sidebar-activities-panel": "true", className: isEmbedded ? "" : "animate-in motion-reduce:animate-none slide-in-from-top-2 duration-200" }, /* @__PURE__ */ React.createElement("div", { className: SIDEBAR_PANEL_UI.settingsSurface }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("label", { className: SIDEBAR_PANEL_UI.label }, t("timeline.topic"), " ", /* @__PURE__ */ React.createElement("span", { className: "font-normal text-slate-600" }, t("common.optional"))), /* @__PURE__ */ React.createElement(
    "input",
    {
      "aria-label": t("common.enter_timeline_topic"),
      "data-help-key": "timeline_topic",
      type: "text",
      value: timelineTopic,
      onChange: (e) => setTimelineTopic(e.target.value),
      placeholder: t("timeline.topic_placeholder"),
      className: `${SIDEBAR_PANEL_UI.control} focus-visible:border-teal-500 focus-visible:ring-teal-500/20`
    }
  )), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("label", { className: SIDEBAR_PANEL_UI.label }, t("timeline.count"), " ", /* @__PURE__ */ React.createElement("span", { className: "font-normal text-slate-600" }, t("common.optional"))), /* @__PURE__ */ React.createElement(
    "input",
    {
      "aria-label": t("common.text_field"),
      "data-help-key": "timeline_count",
      type: "number",
      min: "3",
      max: "20",
      value: timelineItemCount,
      onChange: (e) => {
        const raw = e.target.value;
        if (raw === "") {
          setTimelineItemCount("");
          return;
        }
        const n = parseInt(raw, 10);
        if (Number.isNaN(n)) {
          setTimelineItemCount("");
          return;
        }
        setTimelineItemCount(String(Math.min(20, Math.max(3, n))));
      },
      placeholder: t("timeline.placeholder_count"),
      className: SIDEBAR_PANEL_UI.control
    }
  )), /* @__PURE__ */ React.createElement("div", { "data-help-key": "timeline_mode_info" }, /* @__PURE__ */ React.createElement("label", { className: SIDEBAR_PANEL_UI.label }, t("timeline.settings.mode_label") || "Ordering Mode"), /* @__PURE__ */ React.createElement(
    "select",
    {
      "aria-label": t("timeline.settings.mode_label") || "Ordering mode",
      value: timelineMode,
      onChange: (e) => setTimelineMode(e.target.value),
      className: SIDEBAR_PANEL_UI.control
    },
    /* @__PURE__ */ React.createElement("option", { value: "auto" }, t("timeline.settings.mode_auto") || "\u2728 Auto-detect (AI picks best)"),
    /* @__PURE__ */ React.createElement("option", { value: "chronological" }, t("timeline.modes.chronological") || "Chronological \u2014 dates, events"),
    /* @__PURE__ */ React.createElement("option", { value: "procedural" }, t("timeline.modes.procedural") || "Procedural steps \u2014 how-to, experiments"),
    /* @__PURE__ */ React.createElement("option", { value: "lifecycle" }, t("timeline.modes.lifecycle") || "Life cycle / Developmental stages"),
    /* @__PURE__ */ React.createElement("option", { value: "size" }, t("timeline.modes.size") || "Size / Scale \u2014 smallest to largest"),
    /* @__PURE__ */ React.createElement("option", { value: "hierarchy" }, t("timeline.modes.hierarchy") || "Hierarchy / Taxonomy \u2014 broadest to specific"),
    /* @__PURE__ */ React.createElement("option", { value: "cause-effect" }, t("timeline.modes.cause-effect") || "Cause \u2192 Effect chain"),
    /* @__PURE__ */ React.createElement("option", { value: "intensity" }, t("timeline.modes.intensity") || "Intensity / Degree \u2014 least to most"),
    /* @__PURE__ */ React.createElement("option", { value: "narrative" }, t("timeline.modes.narrative") || "Narrative arc \u2014 exposition to resolution")
  ), /* @__PURE__ */ React.createElement("p", { className: SIDEBAR_PANEL_UI.help }, timelineMode === "auto" ? t("timeline.settings.mode_hint_auto") || "AI examines the text and topic hint to pick the best ordering axis." : TIMELINE_MODE_DEFINITIONS[timelineMode]?.description || "")), /* @__PURE__ */ React.createElement("div", { "data-help-key": "timeline_visuals_info" }, /* @__PURE__ */ React.createElement("label", { className: "flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer select-none" }, /* @__PURE__ */ React.createElement(
    "input",
    {
      type: "checkbox",
      checked: includeTimelineVisuals,
      onChange: (e) => setIncludeTimelineVisuals(e.target.checked),
      className: SIDEBAR_PANEL_UI.checkbox
    }
  ), "\u{1F3A8} ", t("timeline.settings.include_visuals") || "Include sequence visuals"), /* @__PURE__ */ React.createElement("p", { className: `${SIDEBAR_PANEL_UI.help} ms-6` }, t("timeline.settings.visuals_hint") || "Generates an AI icon for each item. Adds ~30-50 seconds."))), !isEmbedded && !aiTextAvailable && /* @__PURE__ */ React.createElement(AiSetupNotice, { t }), !isEmbedded && /* @__PURE__ */ React.createElement(
    "button",
    {
      "data-guided-primary": true,
      type: "button",
      onClick: () => handleGenerate("timeline"),
      disabled: !hasSourceOrAnalysis || isProcessing || !aiTextAvailable,
      "aria-busy": isProcessing,
      className: SIDEBAR_PANEL_UI.primaryAction,
      "data-help-key": "timeline_generate_button"
    },
    /* @__PURE__ */ React.createElement("span", { className: "text-sm font-bold text-slate-700 group-hover:text-indigo-700 transition-colors motion-reduce:transition-none flex items-center gap-2" }, /* @__PURE__ */ React.createElement(Sparkles, { size: 14, className: "text-yellow-600" }), " ", t("timeline.generate")),
    /* @__PURE__ */ React.createElement(ArrowRight, { size: 16, className: "text-slate-600 group-hover:text-indigo-600" })
  ));
}
function ConceptSortPanel(props) {
  const aiTextAvailable = useAiTextAvailable();
  const [localConceptInput, setLocalConceptInput] = React.useState("");
  const {
    addConcept: hostAddConcept,
    conceptImageMode,
    conceptInput: hostConceptInput,
    conceptItemCount,
    conceptSortCustomInstructions,
    conceptSortImageStyle,
    expandedTools,
    handleConceptKeyDown: hostConceptKeyDown,
    handleGenerate,
    setConceptSortCustomInstructions,
    hasSourceOrAnalysis,
    isProcessing,
    removeConcept: hostRemoveConcept,
    selectedConcepts = [],
    setSelectedConcepts,
    setConceptImageMode,
    setConceptInput: hostSetConceptInput,
    setConceptItemCount,
    setConceptSortImageStyle,
    t,
    embedMode = ""
  } = props;
  const isEmbedded = embedMode === "lesson-map";
  const conceptInput = typeof hostSetConceptInput === "function" ? hostConceptInput || "" : localConceptInput;
  const setConceptInput = typeof hostSetConceptInput === "function" ? hostSetConceptInput : setLocalConceptInput;
  const addConcept = typeof hostAddConcept === "function" ? hostAddConcept : () => {
    const clean = String(conceptInput || "").trim();
    if (!clean || selectedConcepts.length >= 5 || typeof setSelectedConcepts !== "function") return;
    if (!selectedConcepts.includes(clean)) setSelectedConcepts([...selectedConcepts, clean]);
    setConceptInput("");
  };
  const removeConcept = typeof hostRemoveConcept === "function" ? hostRemoveConcept : (c) => {
    if (typeof setSelectedConcepts === "function") setSelectedConcepts(selectedConcepts.filter((x) => x !== c));
  };
  const handleConceptKeyDown = typeof hostConceptKeyDown === "function" ? hostConceptKeyDown : (e) => {
    if (e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229) return;
    if (e.key === "Enter") {
      e.preventDefault();
      addConcept();
    }
  };
  if (!isEmbedded && (!expandedTools || !expandedTools.includes("concept-sort"))) return null;
  return /* @__PURE__ */ React.createElement("div", { "data-sidebar-activities-panel": "true", className: isEmbedded ? "" : "animate-in motion-reduce:animate-none slide-in-from-top-2 duration-200" }, /* @__PURE__ */ React.createElement("div", { className: SIDEBAR_PANEL_UI.settingsSurface }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("label", { className: SIDEBAR_PANEL_UI.label }, t("concept_sort.categories"), " ", t("concept_sort.max_categories"), " ", /* @__PURE__ */ React.createElement("span", { className: "font-normal text-slate-600" }, t("common.optional"))), /* @__PURE__ */ React.createElement("div", { className: "flex gap-2 mb-2" }, /* @__PURE__ */ React.createElement(
    "input",
    {
      "aria-label": t("common.enter_concept_input"),
      "data-help-key": "concept_sort_categories",
      type: "text",
      value: conceptInput,
      onChange: (e) => setConceptInput(e.target.value),
      onKeyDown: handleConceptKeyDown,
      placeholder: t("concept_sort.placeholder_categories"),
      className: `${SIDEBAR_PANEL_UI.control} min-w-0 flex-grow`
    }
  ), /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "button",
      "aria-label": t("common.add"),
      onClick: addConcept,
      disabled: !conceptInput.trim() || selectedConcepts.length >= 5,
      className: SIDEBAR_PANEL_UI.iconButton
    },
    /* @__PURE__ */ React.createElement(Plus, { size: 16 })
  )), /* @__PURE__ */ React.createElement("div", { className: "flex flex-wrap gap-2 min-h-[1.5rem]" }, selectedConcepts.map((c) => /* @__PURE__ */ React.createElement("span", { key: c, className: "inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-indigo-100 text-indigo-700 border border-indigo-200" }, c, /* @__PURE__ */ React.createElement("button", { type: "button", onClick: () => removeConcept(c), className: "hover:text-indigo-900", "aria-label": t("common.remove") }, /* @__PURE__ */ React.createElement(X, { size: 12 })))), selectedConcepts.length === 0 && /* @__PURE__ */ React.createElement("span", { className: "text-xs text-slate-600 italic" }, t("concept_sort.auto_detect")))), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("label", { className: SIDEBAR_PANEL_UI.label }, t("concept_sort.items"), " ", /* @__PURE__ */ React.createElement("span", { className: "text-amber-600 font-normal" }, t("common.optional") || "(optional)")), /* @__PURE__ */ React.createElement(
    "input",
    {
      "aria-label": t("common.text_field"),
      "data-help-key": "concept_sort_items",
      type: "number",
      min: "4",
      max: "30",
      placeholder: t("concept_sort.item_count_placeholder") || "Auto (AI decides)",
      value: conceptItemCount,
      onChange: (e) => {
        const v = e.target.value;
        setConceptItemCount(v === "" ? "" : parseInt(v, 10) || "");
      },
      title: t("concept_sort.item_count_tooltip") || "Leave blank to let AI pick the right number based on your source text. Or type 4\u201330 to force a specific count.",
      className: SIDEBAR_PANEL_UI.control
    }
  )), /* @__PURE__ */ React.createElement("div", { className: "mt-2" }, /* @__PURE__ */ React.createElement("label", { className: SIDEBAR_PANEL_UI.label }, t("concept_sort.card_visuals_label") || "Card visuals"), /* @__PURE__ */ React.createElement(
    "select",
    {
      "aria-label": t("concept_sort.card_visuals_label") || "Card visuals",
      "data-help-key": "concept_sort_image_mode",
      value: conceptImageMode,
      onChange: (e) => setConceptImageMode(e.target.value),
      className: `${SIDEBAR_PANEL_UI.control} text-xs`
    },
    /* @__PURE__ */ React.createElement("option", { value: "auto" }, t("concept_sort.card_visuals_auto") || "Auto (when image generation is on)"),
    /* @__PURE__ */ React.createElement("option", { value: "always" }, t("concept_sort.card_visuals_always") || "Always generate images"),
    /* @__PURE__ */ React.createElement("option", { value: "never" }, t("concept_sort.card_visuals_never") || "Never (text-only cards)")
  )), /* @__PURE__ */ React.createElement(
    ResourceCustomInstructions,
    {
      premium: true,
      helpKey: "concept_sort_custom_instructions",
      t,
      ariaFallback: "Custom instructions for concept sort",
      value: conceptSortCustomInstructions,
      onChange: setConceptSortCustomInstructions,
      placeholderKey: "common.custom_instructions_placeholder"
    }
  )), !isEmbedded && !aiTextAvailable && /* @__PURE__ */ React.createElement(AiSetupNotice, { t }), !isEmbedded && /* @__PURE__ */ React.createElement(
    "button",
    {
      "data-guided-primary": true,
      type: "button",
      "data-help-key": "concept_sort_generate_button",
      onClick: () => handleGenerate("concept-sort"),
      disabled: !hasSourceOrAnalysis || isProcessing || !aiTextAvailable,
      "aria-busy": isProcessing,
      className: SIDEBAR_PANEL_UI.primaryAction
    },
    /* @__PURE__ */ React.createElement("span", { className: "text-sm text-slate-600 group-hover:text-indigo-700 transition-colors motion-reduce:transition-none flex items-center gap-2" }, t("concept_sort.generate"), " ", /* @__PURE__ */ React.createElement(Sparkles, { size: 14, className: "text-yellow-600" })),
    /* @__PURE__ */ React.createElement(ArrowRight, { size: 16, className: "text-slate-600 group-hover:text-indigo-600" })
  ));
}
function BrainstormPanel(props) {
  const aiTextAvailable = useAiTextAvailable();
  const {
    BRIDGE_MODES = [{ id: "react" }, { id: "html" }, { id: "p5js" }],
    Terminal,
    brainstormCustomInstructions,
    bridgeSimType,
    bridgeStepCount,
    expandedTools,
    handleGenerate,
    hasSourceOrAnalysis,
    isProcessing,
    setBrainstormCustomInstructions,
    setBridgeSimType,
    setBridgeStepCount,
    t,
    embedMode = "",
    idPrefix = "",
    activityMode: hostActivityMode,
    setActivityMode: hostSetActivityMode,
    discussionProtocol: hostDiscussionProtocol,
    setDiscussionProtocol: hostSetDiscussionProtocol,
    jigsawGroupSize: hostJigsawGroupSize,
    setJigsawGroupSize: hostSetJigsawGroupSize
  } = props;
  const isEmbedded = embedMode === "lesson-map";
  const pfx = idPrefix || (isEmbedded ? "lm-" : "");
  const TermIcon = Terminal || (() => null);
  const [localActivityMode, setLocalActivityMode] = React.useState("ideas");
  const activityMode = typeof hostSetActivityMode === "function" ? hostActivityMode || "ideas" : localActivityMode;
  const setActivityMode = typeof hostSetActivityMode === "function" ? hostSetActivityMode : setLocalActivityMode;
  React.useEffect(() => {
    if (isEmbedded) return void 0;
    window.__alloSetBrainstormActivityMode = (mode) => {
      if (["ideas", "discussion", "jigsaw", "simulation"].includes(mode)) setActivityMode(mode);
    };
    return () => {
      try {
        delete window.__alloSetBrainstormActivityMode;
      } catch (_) {
      }
    };
  }, [isEmbedded]);
  const [localDiscussionProtocol, setLocalDiscussionProtocol] = React.useState("think-pair-share");
  const [localJigsawGroupSize, setLocalJigsawGroupSize] = React.useState(4);
  const [brainstormStatusMsg, setBrainstormStatusMsg] = React.useState("");
  const discussionProtocol = typeof hostSetDiscussionProtocol === "function" ? hostDiscussionProtocol || "think-pair-share" : localDiscussionProtocol;
  const setDiscussionProtocol = typeof hostSetDiscussionProtocol === "function" ? hostSetDiscussionProtocol : setLocalDiscussionProtocol;
  const jigsawGroupSize = typeof hostSetJigsawGroupSize === "function" ? Number(hostJigsawGroupSize) || 4 : localJigsawGroupSize;
  const setJigsawGroupSize = typeof hostSetJigsawGroupSize === "function" ? hostSetJigsawGroupSize : setLocalJigsawGroupSize;
  if (typeof document !== "undefined" && document.head && !document.getElementById("allo-sidebar-activities-a11y-css")) {
    try {
      const saSt = document.createElement("style");
      saSt.id = "allo-sidebar-activities-a11y-css";
      saSt.textContent = [
        "[data-sidebar-activities-panel] :is(button,input,select,textarea,summary,[tabindex]):focus-visible{outline:3px solid #6d28d9!important;outline-offset:2px!important}",
        "@media (prefers-reduced-motion: reduce){[data-sidebar-activities-panel],[data-sidebar-activities-panel] *{animation-duration:0.01ms!important;animation-iteration-count:1!important;transition-duration:0.01ms!important;scroll-behavior:auto!important}}",
        '@media (forced-colors: active){[data-sidebar-activities-panel]{color:CanvasText!important}[data-sidebar-activities-panel] :is(button,input,select,textarea,summary){border:1px solid ButtonText!important;color:ButtonText!important}[data-sidebar-activities-panel] :is(button,input,select,textarea,summary,[tabindex]):focus-visible{outline:3px solid Highlight!important;outline-offset:2px!important}[data-sidebar-activities-panel] button[aria-pressed="true"]{background:Highlight!important;color:HighlightText!important;border-color:Highlight!important;forced-color-adjust:none!important}}'
      ].join("\n");
      document.head.appendChild(saSt);
    } catch (_) {
    }
  }
  const announceBrainstormStatus = (msg) => {
    const clean = String(msg || "").trim();
    if (!clean) return;
    setBrainstormStatusMsg(clean);
    if (typeof document !== "undefined" && document.body) {
      let region = document.getElementById("allo-sidebar-activities-status");
      if (!region) {
        region = document.createElement("div");
        region.id = "allo-sidebar-activities-status";
        region.setAttribute("role", "status");
        region.setAttribute("aria-live", "polite");
        region.setAttribute("aria-atomic", "true");
        region.className = "sr-only";
        region.style.cssText = "position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);border:0";
        document.body.appendChild(region);
      }
      region.textContent = clean;
    }
    if (typeof window !== "undefined" && typeof window.announceToSR === "function") {
      try {
        window.announceToSR(clean);
      } catch (_) {
      }
    }
  };
  if (!isEmbedded && (!expandedTools || !expandedTools.includes("brainstorm"))) return null;
  const ACTIVITY_MODES = ["ideas", "discussion", "jigsaw", "simulation"];
  const modeLabel = (id) => t("brainstorm.mode_" + id) || { ideas: "Idea Starters", discussion: "Discussion Kit", jigsaw: "Jigsaw", simulation: "Simulation" }[id];
  const modeDesc = (id) => t("brainstorm.mode_" + id + "_desc") || {
    ideas: "Quick engagement and activity ideas from your source.",
    discussion: "A runnable class discussion: ramped questions, talk stems, and a protocol.",
    jigsaw: "Cooperative groups: expert packets, teach-back cards, and a wrap-up check.",
    simulation: "Step-by-step prompts that build an interactive app in Gemini Canvas."
  }[id];
  const PROTOCOLS = ["think-pair-share", "socratic-seminar", "fishbowl", "gallery-walk"];
  const protocolLabel = (id) => t("brainstorm.protocol_" + id.replace(/-/g, "_")) || { "think-pair-share": "Think-Pair-Share", "socratic-seminar": "Socratic Seminar", "fishbowl": "Fishbowl", "gallery-walk": "Gallery Walk" }[id];
  const generateLabel = activityMode === "discussion" ? t("brainstorm.generate_discussion") || "Generate Discussion Kit" : activityMode === "jigsaw" ? t("brainstorm.generate_jigsaw") || "Generate Jigsaw Activity" : t("brainstorm.generate");
  return /* @__PURE__ */ React.createElement("div", { "data-sidebar-activities-panel": "true", className: isEmbedded ? "" : "animate-in motion-reduce:animate-none slide-in-from-top-2 duration-200" }, /* @__PURE__ */ React.createElement("div", { role: "status", "aria-live": "polite", "aria-atomic": "true", className: "sr-only", "data-sidebar-activities-live": "brainstorm" }, brainstormStatusMsg), /* @__PURE__ */ React.createElement("div", { className: "px-3 pt-3", "data-help-key": "brainstorm_mode_picker", role: "group", "aria-label": t("brainstorm.mode_picker_label") || "Activity type" }, /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-2 gap-1.5" }, ACTIVITY_MODES.map((id) => /* @__PURE__ */ React.createElement(
    "button",
    {
      key: id,
      type: "button",
      "aria-pressed": activityMode === id,
      onClick: () => {
        setActivityMode(id);
        announceBrainstormStatus("Activity mode selected: " + modeLabel(id));
      },
      className: `min-h-11 px-2 py-1.5 rounded-lg border text-xs font-bold transition-colors motion-reduce:transition-none ${activityMode === id ? "bg-violet-600 border-violet-600 text-white shadow-sm" : "bg-white border-slate-300 text-slate-700 hover:bg-violet-50"}`
    },
    modeLabel(id)
  ))), /* @__PURE__ */ React.createElement("p", { className: "text-xs text-slate-600 italic mt-1.5 leading-tight" }, modeDesc(activityMode))), activityMode !== "simulation" && /* @__PURE__ */ React.createElement("div", { className: SIDEBAR_PANEL_UI.settingsSurface }, /* @__PURE__ */ React.createElement(
    ResourceCustomInstructions,
    {
      premium: true,
      helpKey: "brainstorm_custom_instructions",
      t,
      labelKey: "brainstorm.instructions",
      optional: false,
      ariaFallback: "Brainstorm instructions",
      value: brainstormCustomInstructions,
      onChange: setBrainstormCustomInstructions,
      placeholderKey: "brainstorm.placeholder_input"
    }
  ), activityMode === "discussion" && /* @__PURE__ */ React.createElement("div", { className: "mt-2", "data-help-key": "brainstorm_discussion_config" }, /* @__PURE__ */ React.createElement("label", { className: "block text-xs font-bold text-slate-700 mb-1" }, t("brainstorm.protocol_label") || "Discussion protocol"), /* @__PURE__ */ React.createElement(
    "select",
    {
      "aria-label": t("brainstorm.protocol_label") || "Discussion protocol",
      value: discussionProtocol,
      onChange: (e) => setDiscussionProtocol(e.target.value),
      className: "w-full text-xs border border-slate-400 rounded p-1.5 focus:ring-2 focus:ring-violet-500 text-slate-800 bg-white"
    },
    PROTOCOLS.map((id) => /* @__PURE__ */ React.createElement("option", { key: id, value: id }, protocolLabel(id)))
  )), activityMode === "jigsaw" && /* @__PURE__ */ React.createElement("div", { className: "mt-2", "data-help-key": "brainstorm_jigsaw_config" }, /* @__PURE__ */ React.createElement("label", { className: "block text-xs font-bold text-slate-700 mb-1" }, t("brainstorm.jigsaw_groups_label") || "Expert groups (= home-group size)"), /* @__PURE__ */ React.createElement(
    "select",
    {
      "aria-label": t("brainstorm.jigsaw_groups_label") || "Expert groups",
      value: jigsawGroupSize,
      onChange: (e) => setJigsawGroupSize(parseInt(e.target.value, 10)),
      className: "w-full text-xs border border-slate-400 rounded p-1.5 focus:ring-2 focus:ring-violet-500 text-slate-800 bg-white"
    },
    [2, 3, 4, 5, 6].map((n) => /* @__PURE__ */ React.createElement("option", { key: n, value: n }, n))
  ))), !isEmbedded && activityMode !== "simulation" && !aiTextAvailable && /* @__PURE__ */ React.createElement(AiSetupNotice, { t }), !isEmbedded && activityMode !== "simulation" && /* @__PURE__ */ React.createElement(
    "button",
    {
      "data-guided-primary": true,
      type: "button",
      onClick: () => handleGenerate("brainstorm", null, false, null, { activityMode, activityConfig: { protocol: discussionProtocol, groupSize: jigsawGroupSize } }),
      disabled: !hasSourceOrAnalysis || isProcessing || !aiTextAvailable,
      "aria-busy": isProcessing,
      className: SIDEBAR_PANEL_UI.primaryAction
    },
    /* @__PURE__ */ React.createElement("span", { className: "text-sm text-slate-700 group-hover:text-violet-700 transition-colors motion-reduce:transition-none flex items-center gap-2 font-semibold" }, generateLabel, " ", /* @__PURE__ */ React.createElement(Sparkles, { size: 14, className: "text-yellow-600" })),
    /* @__PURE__ */ React.createElement(ArrowRight, { size: 16, className: "text-slate-700 group-hover:text-violet-600" })
  ), activityMode === "simulation" && /* @__PURE__ */ React.createElement("div", { className: "px-3 pb-3 pt-2" }, /* @__PURE__ */ React.createElement("div", { className: "bg-violet-50 p-3 rounded-lg border border-violet-100 mb-3 space-y-3" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("label", { className: "block text-xs font-bold text-violet-900 mb-1 flex items-center gap-1" }, /* @__PURE__ */ React.createElement(TermIcon, { size: 12 }), " ", t("brainstorm.simulation_type")), /* @__PURE__ */ React.createElement(
    "select",
    {
      "aria-label": t("common.selection"),
      "data-help-key": "brainstorm_simulation_type",
      value: bridgeSimType,
      onChange: (e) => setBridgeSimType(e.target.value),
      className: "w-full text-xs border border-violet-600 rounded p-1.5 focus:ring-2 focus:ring-violet-500 text-violet-800 bg-white"
    },
    BRIDGE_MODES.map((mode) => /* @__PURE__ */ React.createElement("option", { key: mode.id, value: mode.id }, t(`bridge.modes.${mode.id}_label`)))
  ), /* @__PURE__ */ React.createElement("p", { className: "text-xs text-violet-800 mt-1 italic leading-tight" }, t(`bridge.modes.${bridgeSimType}_desc`))), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("div", { className: "flex justify-between items-center mb-1" }, /* @__PURE__ */ React.createElement("label", { htmlFor: pfx + "brainstorm-step-count", className: "block text-xs font-bold text-violet-900" }, t("bridge.iterative_steps")), /* @__PURE__ */ React.createElement("span", { className: "text-xs font-mono bg-white px-1.5 rounded border border-violet-200 text-violet-800 font-bold" }, bridgeStepCount, " ", t("bridge.prompts_count"))), /* @__PURE__ */ React.createElement(
    "input",
    {
      id: pfx + "brainstorm-step-count",
      "aria-valuetext": `${bridgeStepCount} ${t("bridge.prompts_count")}`,
      "data-help-key": "brainstorm_step_count",
      type: "range",
      min: "1",
      max: "10",
      step: "1",
      value: bridgeStepCount,
      onChange: (e) => setBridgeStepCount(parseInt(e.target.value)),
      className: "w-full h-1.5 bg-violet-200 rounded-lg appearance-none cursor-pointer accent-violet-600"
    }
  ), /* @__PURE__ */ React.createElement("p", { className: "text-xs text-slate-700 mt-1" }, t("bridge.step_desc")))), !isEmbedded && !aiTextAvailable && /* @__PURE__ */ React.createElement(AiSetupNotice, { t }), !isEmbedded && /* @__PURE__ */ React.createElement(
    "button",
    {
      "data-guided-primary": true,
      type: "button",
      "data-help-key": "brainstorm_generate_button",
      onClick: () => handleGenerate("gemini-bridge"),
      disabled: !hasSourceOrAnalysis || isProcessing || !aiTextAvailable,
      "aria-busy": isProcessing,
      title: !aiTextAvailable ? t("sidebar.needs_ai_setup") || "Needs AI setup" : void 0,
      className: "w-full bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold py-2 rounded-lg transition-colors motion-reduce:transition-none flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
    },
    isProcessing ? /* @__PURE__ */ React.createElement(RefreshCw, { size: 14, className: "animate-spin motion-reduce:animate-none" }) : /* @__PURE__ */ React.createElement(TermIcon, { size: 14 }),
    t("brainstorm.canvas_prompt")
  )));
}

modules.SidebarActivities = { DbqPanel, TimelinePanel, ConceptSortPanel, BrainstormPanel };
})();
