(function() {
'use strict';
if (typeof window === 'undefined' || !window.React) return;
const modules = window.AlloModules;
if (!modules || !modules.SidebarPanels || modules.SidebarPractice) return;
const React = window.React;
const { useAiTextAvailable, SIDEBAR_PANEL_UI, ResourceCustomInstructions, AiSetupNotice, Sparkles, ArrowRight, Settings2, ChevronDown, CheckCircle, BookOpen, ListOrdered, ImageIcon, FileText, useBuiltInDictionaryChoice, _spIsEnglish, Ban, BuiltInDictionaryOption, _spSafeJsonReviver } = modules.SidebarPanels.activityHelpers;
function CountInput({ value, onValue, min, max, ...rest }) {
  const [draft, setDraft] = React.useState(null);
  const lo = Number(min), hi = Number(max);
  const clamp = (n) => Math.min(Number.isFinite(hi) ? hi : n, Math.max(Number.isFinite(lo) ? lo : n, n));
  return /* @__PURE__ */ React.createElement(
    "input",
    {
      ...rest,
      min,
      max,
      value: draft !== null ? draft : String(value ?? ""),
      onChange: (e) => {
        const text = e.target.value;
        setDraft(text);
        if (/^\s*\d+\s*$/.test(text)) onValue(clamp(parseInt(text, 10)));
      },
      onBlur: (e) => {
        setDraft(null);
        if (typeof rest.onBlur === "function") rest.onBlur(e);
      }
    }
  );
}
function MathPanel(props) {
  const aiTextAvailable = useAiTextAvailable();
  const {
    Calculator,
    addToast,
    cubeAnswer,
    cubeChallenge,
    cubeDims,
    cubeDragRef,
    cubeFeedback,
    cubeNotch,
    cubeRotation,
    cubeScale,
    cubeShape,
    cubeShowLayers,
    expandedTools,
    exploreDifficulty,
    getAdaptiveDifficulty,
    gradeLevel,
    handleGenerateMath,
    handleScoreUpdate,
    hasSourceOrAnalysis,
    isMathGraphEnabled,
    autoAttachManipulatives,
    setAutoAttachManipulatives,
    isProcessing,
    mathInput,
    mathMode,
    mathQuantity,
    mathSubject,
    setActiveView,
    setCubeAnswer,
    setCubeChallenge,
    setCubeDims,
    setCubeFeedback,
    setCubeNotch,
    setCubeRotation,
    setCubeScale,
    setCubeShape,
    setCubeShowLayers,
    setExploreDifficulty,
    setGeneratedContent,
    setHistory,
    setIsMathGraphEnabled,
    setMathInput,
    setMathMode,
    setMathQuantity,
    setMathSubject,
    setUseMathSourceContext,
    storageDB,
    t,
    useMathSourceContext,
    // Primary door to Math Studio, the former STEM Lab Create tab
    // (docs/math_create_migration_plan.md).
    openMathCreate,
    // Writes a completed standardized math probe into the learner's probe
    // history, the store Assessment Center reads for RTI tier, trend series and
    // the IEP export. Before this, no math path called it and the Math DCPM
    // trend could never be populated.
    saveProbeResult,
    embedMode = "",
    idPrefix = ""
  } = props;
  const isEmbedded = embedMode === "lesson-map";
  const pfx = idPrefix || (isEmbedded ? "lm-" : "");
  const CalcIcon = Calculator || (() => null);
  if (typeof document !== "undefined" && document.head && !document.getElementById("allo-sidebar-practice-a11y-css")) {
    try {
      const spSt = document.createElement("style");
      spSt.id = "allo-sidebar-practice-a11y-css";
      spSt.textContent = [
        "[data-sidebar-practice-panel] :is(button,input,select,textarea,summary,[tabindex]):focus-visible{outline:3px solid #4338ca!important;outline-offset:2px!important}",
        "@media (prefers-reduced-motion: reduce){[data-sidebar-practice-panel],[data-sidebar-practice-panel] *{animation-duration:0.01ms!important;animation-iteration-count:1!important;transition-duration:0.01ms!important;scroll-behavior:auto!important}}",
        '@media (forced-colors: active){[data-sidebar-practice-panel]{color:CanvasText!important}[data-sidebar-practice-panel] :is(button,input,select,textarea,summary){border:1px solid ButtonText!important;color:ButtonText!important}[data-sidebar-practice-panel] :is(button,input,select,textarea,summary,[tabindex]):focus-visible{outline:3px solid Highlight!important;outline-offset:2px!important}[data-sidebar-practice-panel] :is(button[aria-pressed="true"],button[aria-expanded="true"]){border:2px solid Highlight!important}}'
      ].join("\n");
      document.head.appendChild(spSt);
    } catch (_) {
    }
  }
  if (!isEmbedded && (!expandedTools || !expandedTools.includes("math"))) return null;
  return /* @__PURE__ */ React.createElement("div", { "data-sidebar-practice-panel": "true", className: isEmbedded ? "" : "animate-in motion-reduce:animate-none slide-in-from-top-2 duration-200" }, /* @__PURE__ */ React.createElement("div", { className: SIDEBAR_PANEL_UI.settingsSurface }, /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-2 gap-3" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("label", { className: SIDEBAR_PANEL_UI.label }, t("math.subject")), /* @__PURE__ */ React.createElement("div", { className: "relative" }, /* @__PURE__ */ React.createElement("div", { className: "absolute inset-y-0 start-0 ps-2 flex items-center pointer-events-none" }, /* @__PURE__ */ React.createElement(BookOpen, { size: 12, className: "text-slate-600" })), /* @__PURE__ */ React.createElement(
    "select",
    {
      "aria-label": t("common.selection"),
      "data-help-key": "math_subject",
      value: mathSubject,
      onChange: (e) => setMathSubject(e.target.value),
      className: `${SIDEBAR_PANEL_UI.control} ps-8 focus-visible:border-blue-500 focus-visible:ring-blue-500/20`
    },
    /* @__PURE__ */ React.createElement("option", { value: "General Math" }, t("math.subjects.general")),
    /* @__PURE__ */ React.createElement("option", { value: "Algebra" }, t("math.subjects.algebra")),
    /* @__PURE__ */ React.createElement("option", { value: "Geometry" }, t("math.subjects.geometry")),
    /* @__PURE__ */ React.createElement("option", { value: "Calculus" }, t("math.subjects.calculus")),
    /* @__PURE__ */ React.createElement("option", { value: "Chemistry" }, t("math.subjects.chemistry")),
    /* @__PURE__ */ React.createElement("option", { value: "Physics" }, t("math.subjects.physics")),
    /* @__PURE__ */ React.createElement("option", { value: "Biology" }, t("math.subjects.biology")),
    /* @__PURE__ */ React.createElement("option", { value: "Earth Science" }, t("math.subjects.earth_science")),
    /* @__PURE__ */ React.createElement("option", { value: "Computer Science" }, t("math.subjects.comp_sci")),
    /* @__PURE__ */ React.createElement("option", { value: "Economics" }, t("math.subjects.economics"))
  ))), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("label", { className: SIDEBAR_PANEL_UI.label }, t("math.mode")), /* @__PURE__ */ React.createElement("div", { className: "relative" }, /* @__PURE__ */ React.createElement("div", { className: "absolute inset-y-0 start-0 ps-2 flex items-center pointer-events-none" }, /* @__PURE__ */ React.createElement(Settings2, { size: 12, className: "text-slate-600" })), /* @__PURE__ */ React.createElement(
    "select",
    {
      "aria-label": t("common.selection"),
      "data-help-key": "math_mode",
      value: mathMode,
      onChange: (e) => setMathMode(e.target.value),
      className: `${SIDEBAR_PANEL_UI.control} ps-8 focus-visible:border-blue-500 focus-visible:ring-blue-500/20`
    },
    /* @__PURE__ */ React.createElement("option", { value: "Problem Set Generator" }, t("math.modes.problem_set")),
    /* @__PURE__ */ React.createElement("option", { value: "Step-by-Step" }, t("math.modes.step_by_step")),
    /* @__PURE__ */ React.createElement("option", { value: "Conceptual" }, t("math.modes.conceptual")),
    /* @__PURE__ */ React.createElement("option", { value: "Real-World Application" }, t("math.modes.real_world")),
    /* @__PURE__ */ React.createElement("option", { value: "Spiral Review" }, "\u{1F501} ", t("math.modes.spiral_review") || "Spiral Review (mixed skills)"),
    /* @__PURE__ */ React.createElement("option", { value: "Difficulty Ladder" }, "\u{1FA9C} ", t("math.modes.difficulty_ladder") || "Difficulty Ladder (easy to hard)"),
    /* @__PURE__ */ React.createElement("option", { value: "Fluency Probes" }, "\u23F1\uFE0F ", t("math.modes.fluency_probe") || "Fluency Probe"),
    /* @__PURE__ */ React.createElement("option", { value: "Fluency Maze" }, "\u{1F3AF} ", t("math.modes.fluency_maze") || "Fluency Maze")
  )))), typeof openMathCreate === "function" && /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "button",
      "data-help-key": "math_open_studio",
      onClick: openMathCreate,
      className: "w-full mt-2 py-2 px-3 rounded-lg border-2 border-indigo-200 bg-white text-indigo-700 text-xs font-bold hover:border-indigo-400 hover:bg-indigo-50 transition-colors motion-reduce:transition-none flex items-center justify-center gap-2"
    },
    "\u{1F9EE} ",
    t("math_create.open_button") || "Math Studio: problems & assessments"
  ), mathMode === "Fluency Probes" && (() => {
    const launchFluencyProbe = () => {
      if (typeof window !== "undefined" && typeof window.__alloLazyMathFluency === "function") {
        window.__alloLazyMathFluency();
      }
      const newItem = {
        id: "math-fluency-" + Date.now(),
        type: "math-fluency-probe",
        title: t("math_fluency.history_title", { grade: gradeLevel }) || `\u23F1\uFE0F Math Fluency \xB7 ${gradeLevel}`,
        timestamp: /* @__PURE__ */ new Date(),
        data: { gradeLevel, launchedAt: Date.now() },
        config: { grade: gradeLevel }
      };
      setHistory((prev) => [...prev, newItem]);
      setGeneratedContent({ type: "math-fluency-probe", data: newItem.data, id: newItem.id, config: newItem.config });
      setActiveView("math-fluency-probe");
      if (typeof addToast === "function") addToast(t("math_fluency.opened_toast") || "\u23F1\uFE0F Math Fluency opened in main view", "success");
    };
    return /* @__PURE__ */ React.createElement("div", { className: "p-4 bg-gradient-to-br from-indigo-50 to-sky-50 rounded-xl border-2 border-indigo-200 text-center" }, /* @__PURE__ */ React.createElement("div", { className: "text-3xl mb-2", "aria-hidden": "true" }, "\u23F1\uFE0F"), /* @__PURE__ */ React.createElement("h4", { className: "text-sm font-black text-indigo-950 mb-1" }, t("math_fluency.title") || "Math Fluency"), /* @__PURE__ */ React.createElement("p", { className: "text-xs text-indigo-900 mb-3 leading-relaxed" }, t("math_fluency.sidebar_description") || "Timed CBM fact probes, untimed accuracy practice, and mastery review in the full workspace."), /* @__PURE__ */ React.createElement(
      "button",
      {
        type: "button",
        "data-math-fluency-launch": true,
        onClick: launchFluencyProbe,
        className: "w-full min-h-11 px-4 py-2.5 bg-indigo-700 hover:bg-indigo-800 text-white text-sm font-bold rounded-lg transition-colors motion-reduce:transition-none shadow-md flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2",
        "aria-label": t("math_fluency.open_aria") || "Open Math Fluency in main view"
      },
      t("math_fluency.open_button") || "\u23F1\uFE0F Open Math Fluency (full view)"
    ), /* @__PURE__ */ React.createElement("p", { className: "text-xs text-indigo-800 mt-2 italic" }, t("math_fluency.saved_note") || "Saved to history so students and teachers can re-open it in the main workspace."));
  })(), mathMode === "Fluency Maze" && (() => {
    const launchMaze = () => {
      try {
        window.__alloLazyMathFluency?.();
      } catch (_) {
      }
      const newItem = {
        id: "fluency-maze-" + Date.now(),
        type: "math-fluency-maze",
        title: t("fluency_maze.history_title", { grade: gradeLevel }) || `\u{1F3F0} Fluency Maze \xB7 ${gradeLevel}`,
        timestamp: /* @__PURE__ */ new Date(),
        data: { gradeLevel, launchedAt: Date.now() },
        config: { grade: gradeLevel }
      };
      setHistory((prev) => [...prev, newItem]);
      setGeneratedContent({ type: "math-fluency-maze", data: newItem.data, id: newItem.id, config: newItem.config });
      setActiveView("math-fluency-maze");
      if (typeof addToast === "function") addToast(t("fluency_maze.opened_toast") || "\u{1F3F0} Fluency Maze opened in main view", "success");
    };
    return /* @__PURE__ */ React.createElement("div", { className: "p-4 bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl border-2 border-amber-200 text-center" }, /* @__PURE__ */ React.createElement("div", { className: "text-3xl mb-2" }, "\u{1F3F0}"), /* @__PURE__ */ React.createElement("h4", { className: "text-sm font-black text-amber-900 mb-1" }, t("fluency_maze.title") || "Fluency Maze"), /* @__PURE__ */ React.createElement("p", { className: "text-xs text-amber-800 mb-3 leading-relaxed" }, t("fluency_maze.description") || "Navigate a torchlit dungeon. Each gate is locked by a math fact \u2014 solve it to pass. Find the golden key to unlock the exit."), /* @__PURE__ */ React.createElement(
      "button",
      {
        type: "button",
        onClick: launchMaze,
        className: "w-full px-4 py-2.5 bg-gradient-to-r from-amber-700 to-orange-700 hover:from-amber-700 hover:to-orange-700 text-white text-sm font-bold rounded-lg transition-all motion-reduce:transition-none shadow-md flex items-center justify-center gap-2",
        "aria-label": t("fluency_maze.open_aria") || "Open Fluency Maze in main view"
      },
      t("fluency_maze.open_button") || "\u{1F6AA} Open Maze (full view)"
    ), /* @__PURE__ */ React.createElement("p", { className: "text-xs text-amber-700 mt-2 italic" }, t("fluency_maze.saved_note") || "Saved to history so you can re-enter later."));
  })(), mathMode === "Volume Builder" && window.AlloModules && window.AlloModules.VolumeBuilderView && React.createElement(window.AlloModules.VolumeBuilderView, {
    cubeAnswer,
    cubeChallenge,
    cubeDims,
    cubeDragRef,
    cubeFeedback,
    cubeNotch,
    cubeRotation,
    cubeScale,
    cubeShape,
    cubeShowLayers,
    exploreDifficulty,
    getAdaptiveDifficulty,
    mathMode,
    setCubeAnswer,
    setCubeChallenge,
    setCubeDims,
    setCubeFeedback,
    setCubeNotch,
    setCubeRotation,
    setCubeScale,
    setCubeShape,
    setCubeShowLayers,
    setExploreDifficulty,
    t
  }), (mathMode === "Problem Set Generator" || mathMode === "Spiral Review" || mathMode === "Difficulty Ladder" || mathMode === "Word Problems from Source" || mathMode === "Freeform Builder") && /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("label", { htmlFor: pfx + "math-quantity-input", className: SIDEBAR_PANEL_UI.label }, t("math.quantity")), /* @__PURE__ */ React.createElement("div", { className: "relative" }, /* @__PURE__ */ React.createElement("div", { className: "absolute inset-y-0 start-0 ps-2 flex items-center pointer-events-none" }, /* @__PURE__ */ React.createElement(ListOrdered, { size: 12, className: "text-slate-600" })), /* @__PURE__ */ React.createElement(
    CountInput,
    {
      id: pfx + "math-quantity-input",
      "aria-label": t("math.quantity") || "Number of problems",
      "data-help-key": "math_quantity",
      type: "number",
      min: "1",
      max: "10",
      value: mathQuantity,
      onValue: setMathQuantity,
      className: `${SIDEBAR_PANEL_UI.control} ps-8 focus-visible:border-blue-500 focus-visible:ring-blue-500/20`
    }
  ))), mathMode !== "Fluency Maze" && mathMode !== "Fluency Probes" && /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("label", { htmlFor: pfx + "math-problem-input", className: SIDEBAR_PANEL_UI.label }, mathMode === "Problem Set Generator" || mathMode === "Spiral Review" || mathMode === "Difficulty Ladder" ? t("math.labels.topic_skill") : mathMode === "Word Problems from Source" ? t("math.labels.instructions_opt") : t("math.labels.problem_question")), /* @__PURE__ */ React.createElement("div", { className: "relative" }, /* @__PURE__ */ React.createElement("div", { className: "absolute top-2.5 start-2 pointer-events-none" }, /* @__PURE__ */ React.createElement(CalcIcon, { size: 14, className: "text-slate-600" })), /* @__PURE__ */ React.createElement(
    "textarea",
    {
      id: pfx + "math-problem-input",
      "aria-label": t("math.labels.problem_question") || "Math problem input",
      "data-help-key": "math_input",
      value: mathInput,
      onChange: (e) => setMathInput(e.target.value),
      placeholder: mathMode === "Problem Set Generator" ? t("math.placeholder_topic") : mathMode === "Spiral Review" ? t("math.placeholder_spiral") || 'Skills to mix, e.g. "adding fractions, area of rectangles, one-step equations" (10 problems)' : mathMode === "Difficulty Ladder" ? t("math.placeholder_ladder") || 'One skill to climb, e.g. "two-step equations" (8 problems, easy to hard)' : mathMode === "Word Problems from Source" ? t("math.placeholder_focus") : t("math.placeholder_eq"),
      className: `${SIDEBAR_PANEL_UI.textarea} h-24 resize-y ps-8 text-xs font-mono focus-visible:border-blue-500 focus-visible:ring-blue-500/20`
    }
  ))), /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-2", "data-help-key": "math_graph" }, /* @__PURE__ */ React.createElement(
    "input",
    {
      "aria-label": t("common.toggle_is_math_graph_enabled"),
      id: pfx + "mathGraph",
      type: "checkbox",
      checked: isMathGraphEnabled,
      onChange: (e) => setIsMathGraphEnabled(e.target.checked),
      className: SIDEBAR_PANEL_UI.checkbox
    }
  ), /* @__PURE__ */ React.createElement("label", { htmlFor: pfx + "mathGraph", className: "text-xs font-medium text-slate-700 cursor-pointer select-none flex items-center gap-1" }, /* @__PURE__ */ React.createElement(ImageIcon, { size: 12, className: "text-blue-500" }), " ", t("math.graph_label"))), /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-2", "data-help-key": "math_manipulatives" }, /* @__PURE__ */ React.createElement(
    "input",
    {
      "aria-label": t("math.attach_manipulatives_aria") || "Attach STEAM Lab manipulatives to generated problems",
      id: pfx + "mathManipulatives",
      type: "checkbox",
      checked: autoAttachManipulatives !== false,
      onChange: (e) => setAutoAttachManipulatives && setAutoAttachManipulatives(e.target.checked),
      className: SIDEBAR_PANEL_UI.checkbox
    }
  ), /* @__PURE__ */ React.createElement("label", { htmlFor: pfx + "mathManipulatives", className: "text-xs font-medium text-slate-700 cursor-pointer select-none flex items-center gap-1" }, t("math.attach_manipulatives_label") || "\u{1F9E9} Attach manipulatives")), /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-2", "data-help-key": "math_context" }, /* @__PURE__ */ React.createElement(
    "input",
    {
      "aria-label": t("common.toggle_use_math_source_context"),
      id: pfx + "mathContext",
      type: "checkbox",
      checked: useMathSourceContext,
      onChange: (e) => setUseMathSourceContext(e.target.checked),
      disabled: !hasSourceOrAnalysis,
      title: !hasSourceOrAnalysis ? t("math.no_source_context_title") || "No source text or analysis available to use as context" : t("math.use_source_context_title") || "Use source text to contextualize math problems",
      className: SIDEBAR_PANEL_UI.checkbox
    }
  ), /* @__PURE__ */ React.createElement("label", { htmlFor: pfx + "mathContext", className: "text-xs font-medium text-slate-700 cursor-pointer select-none flex items-center gap-1" }, /* @__PURE__ */ React.createElement(FileText, { size: 12, className: "text-blue-500" }), " ", t("math.customize_label"))))), !isEmbedded && mathMode !== "Fluency Maze" && mathMode !== "Fluency Probes" && !aiTextAvailable && /* @__PURE__ */ React.createElement(AiSetupNotice, { t }), !isEmbedded && /* @__PURE__ */ React.createElement(
    "button",
    {
      "data-guided-primary": true,
      type: "button",
      "data-help-key": "math_generate_button",
      onClick: handleGenerateMath,
      disabled: !mathInput.trim() || isProcessing || mathMode === "Fluency Probes" || mathMode === "Fluency Maze" || !aiTextAvailable,
      style: mathMode === "Fluency Probes" || mathMode === "Fluency Maze" ? { display: "none" } : {},
      className: SIDEBAR_PANEL_UI.primaryAction
    },
    /* @__PURE__ */ React.createElement("span", { className: "text-sm font-bold flex items-center gap-2" }, t("math.solve"), " ", /* @__PURE__ */ React.createElement(Sparkles, { size: 14, className: "text-yellow-600" })),
    /* @__PURE__ */ React.createElement(ArrowRight, { size: 16, className: "text-slate-600 group-hover:text-indigo-600" })
  ));
}
function GlossaryPanel(props) {
  const aiTextAvailable = useAiTextAvailable();
  const [dictionaryChoice, setDictionaryChoice] = useBuiltInDictionaryChoice();
  const dictionaryId = "glossary-dictionary-" + (React.useId ? React.useId().replace(/[^\w-]/g, "") : "option");
  const {
    InfoTooltip,
    autoRemoveWords,
    expandedTools,
    glossaryCustomInstructions,
    glossaryDefinitionLevel,
    glossaryTier2Count,
    glossaryTier3Count,
    gradeLevel,
    handleGenerate,
    hasSourceOrAnalysis,
    includeEtymology,
    includeExampleSentence,
    isProcessing,
    leveledTextLanguage,
    selectedLanguages,
    setAutoRemoveWords,
    setGlossaryCustomInstructions,
    setGlossaryDefinitionLevel,
    setGlossaryTier2Count,
    setGlossaryTier3Count,
    setIncludeEtymology,
    setIncludeExampleSentence,
    t,
    nativeLanguageDefaultsVersion,
    appLanguage,
    currentUiLanguage,
    translationMode,
    resolveTranslationPolicy,
    translationTargetChoices,
    analyzedGlossaryCounts,
    onStartFromWordList,
    sourceVocabulary,
    embedMode = "",
    idPrefix = "",
    glossaryBuiltInDict,
    setGlossaryBuiltInDict
  } = props;
  const isEmbedded = embedMode === "lesson-map";
  const SafeInfoTooltip = InfoTooltip || (() => null);
  const effectiveDictChoice = typeof glossaryBuiltInDict === "boolean" ? glossaryBuiltInDict : dictionaryChoice;
  const handleDictChoice = (val) => {
    setDictionaryChoice(val);
    if (typeof setGlossaryBuiltInDict === "function") setGlossaryBuiltInDict(val);
  };
  if (typeof document !== "undefined" && document.head && !document.getElementById("allo-sidebar-practice-a11y-css")) {
    try {
      const spSt = document.createElement("style");
      spSt.id = "allo-sidebar-practice-a11y-css";
      spSt.textContent = [
        "[data-sidebar-practice-panel] :is(button,input,select,textarea,summary,[tabindex]):focus-visible{outline:3px solid #4338ca!important;outline-offset:2px!important}",
        "@media (prefers-reduced-motion: reduce){[data-sidebar-practice-panel],[data-sidebar-practice-panel] *{animation-duration:0.01ms!important;animation-iteration-count:1!important;transition-duration:0.01ms!important;scroll-behavior:auto!important}}",
        '@media (forced-colors: active){[data-sidebar-practice-panel]{color:CanvasText!important}[data-sidebar-practice-panel] :is(button,input,select,textarea,summary){border:1px solid ButtonText!important;color:ButtonText!important}[data-sidebar-practice-panel] :is(button,input,select,textarea,summary,[tabindex]):focus-visible{outline:3px solid Highlight!important;outline-offset:2px!important}[data-sidebar-practice-panel] :is(button[aria-pressed="true"],button[aria-expanded="true"]){border:2px solid Highlight!important}}'
      ].join("\n");
      document.head.appendChild(spSt);
    } catch (_) {
    }
  }
  if (!isEmbedded && (!expandedTools || !expandedTools.includes("glossary"))) return null;
  const _hasAnalyzedGlossary = !!(analyzedGlossaryCounts && analyzedGlossaryCounts.total > 0);
  const _glossaryOutput = String(leveledTextLanguage || "English").replace(/\s+/g, " ").trim();
  const _glossaryBase = Number(nativeLanguageDefaultsVersion) >= 1 ? /^all selected languages$/i.test(_glossaryOutput) ? appLanguage || currentUiLanguage || "English" : _glossaryOutput : "English";
  const _dictionaryAllowed = _spIsEnglish(_glossaryBase);
  const _dictionaryOn = _dictionaryAllowed && (!aiTextAvailable || effectiveDictChoice);
  const _dictionaryTermsReady = _hasAnalyzedGlossary || !!String(sourceVocabulary || "").trim();
  const _offerWordList = typeof onStartFromWordList === "function" && hasSourceOrAnalysis && (!aiTextAvailable || _dictionaryOn && !_dictionaryTermsReady);
  const _glossaryMatchesAnalysis = _hasAnalyzedGlossary && Number(glossaryTier2Count) === analyzedGlossaryCounts.tier2 && Number(glossaryTier3Count) === analyzedGlossaryCounts.tier3;
  const _sidebarLabel = (key, fallback) => {
    try {
      const v = typeof t === "function" ? t(key) : "";
      return v && v !== key ? v : fallback;
    } catch (_) {
      return fallback;
    }
  };
  return /* @__PURE__ */ React.createElement("div", { "data-sidebar-practice-panel": "true", className: isEmbedded ? "" : "animate-in motion-reduce:animate-none slide-in-from-top-2 duration-200" }, /* @__PURE__ */ React.createElement("div", { className: `${SIDEBAR_PANEL_UI.settingsSurface} !gap-0`, "data-help-key": "tour-glossary-settings" }, _dictionaryOn && /* @__PURE__ */ React.createElement("p", { "data-builtin-dictionary-note": true, className: "mb-3 rounded-lg border border-sky-200 bg-sky-50 px-2.5 py-2 text-xs leading-snug text-sky-950" }, _sidebarLabel("glossary.builtin_dictionary_unused", "Not used with the built-in dictionary: reading level, word roots, instructions, translations and picture settings.")), _hasAnalyzedGlossary && /* @__PURE__ */ React.createElement("div", { "data-glossary-analysis-sync": _glossaryMatchesAnalysis ? "matched" : "custom", className: `mb-3 rounded-lg border px-2.5 py-2 text-xs leading-snug ${_glossaryMatchesAnalysis ? "border-teal-200 bg-teal-50 text-teal-900" : "border-slate-200 bg-slate-50 text-slate-700"}` }, _glossaryMatchesAnalysis ? /* @__PURE__ */ React.createElement("span", null, _sidebarLabel("glossary.analysis_counts_matched", `Matched to Source Analysis (${analyzedGlossaryCounts.total} terms: ${analyzedGlossaryCounts.tier2} Tier 2, ${analyzedGlossaryCounts.tier3} Tier 3). Edit below to adjust.`)) : /* @__PURE__ */ React.createElement("div", { className: "flex flex-wrap items-center justify-between gap-1.5" }, /* @__PURE__ */ React.createElement("span", null, _sidebarLabel("glossary.analysis_counts_custom", `Custom count (${(Number(glossaryTier2Count) || 0) + (Number(glossaryTier3Count) || 0)} terms). Source Analysis found ${analyzedGlossaryCounts.total}.`)), /* @__PURE__ */ React.createElement("button", { type: "button", "data-glossary-match-analysis": true, onClick: () => {
    setGlossaryTier2Count(analyzedGlossaryCounts.tier2);
    setGlossaryTier3Count(analyzedGlossaryCounts.tier3);
  }, className: "rounded border border-teal-600 bg-white px-2 py-0.5 text-xs font-semibold text-teal-800 hover:bg-teal-50" }, _sidebarLabel("glossary.match_analysis", `Use ${analyzedGlossaryCounts.tier2} / ${analyzedGlossaryCounts.tier3}`)))), /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-2 gap-2 mb-3" }, /* @__PURE__ */ React.createElement("div", { "data-help-key": "glossary_tier2_count" }, /* @__PURE__ */ React.createElement("label", { className: `${SIDEBAR_PANEL_UI.label} flex items-center` }, t("glossary.tier2"), /* @__PURE__ */ React.createElement(SafeInfoTooltip, { text: t("glossary.tier2_tooltip") })), /* @__PURE__ */ React.createElement(
    CountInput,
    {
      "aria-label": t("common.enter_glossary_tier2_count"),
      type: "number",
      min: "0",
      max: "20",
      value: glossaryTier2Count,
      onValue: setGlossaryTier2Count,
      className: `${SIDEBAR_PANEL_UI.control} focus-visible:border-sky-500 focus-visible:ring-sky-500/20`
    }
  )), /* @__PURE__ */ React.createElement("div", { "data-help-key": "glossary_tier3_count" }, /* @__PURE__ */ React.createElement("label", { className: `${SIDEBAR_PANEL_UI.label} flex items-center` }, t("glossary.tier3"), /* @__PURE__ */ React.createElement(SafeInfoTooltip, { text: t("glossary.tier3_tooltip") })), /* @__PURE__ */ React.createElement(
    CountInput,
    {
      "aria-label": t("common.enter_glossary_tier3_count"),
      type: "number",
      min: "0",
      max: "20",
      value: glossaryTier3Count,
      onValue: setGlossaryTier3Count,
      className: `${SIDEBAR_PANEL_UI.control} focus-visible:border-sky-500 focus-visible:ring-sky-500/20`
    }
  )), /* @__PURE__ */ React.createElement("div", { className: "col-span-2", "data-help-key": "glossary_definition_level", hidden: _dictionaryOn }, /* @__PURE__ */ React.createElement("label", { className: SIDEBAR_PANEL_UI.label }, t("glossary.def_level")), /* @__PURE__ */ React.createElement(
    "select",
    {
      "aria-label": t("common.selection"),
      value: glossaryDefinitionLevel,
      disabled: _dictionaryOn,
      onChange: (e) => setGlossaryDefinitionLevel(e.target.value),
      className: `${SIDEBAR_PANEL_UI.control} py-1.5 ps-2 pe-8 focus-visible:border-sky-500 focus-visible:ring-sky-500/20`
    },
    /* @__PURE__ */ React.createElement("option", { value: "Same as Source Text" }, t("glossary.def_options.source")),
    /* @__PURE__ */ React.createElement("option", { value: "Same as Global Level" }, (() => {
      const label = (key2, fallback) => {
        try {
          const value = t(key2);
          return value && value !== key2 ? value : fallback;
        } catch (_) {
          return fallback;
        }
      };
      const n = /^(\d{1,2})/.exec(String(gradeLevel || ""));
      const key = gradeLevel === "Kindergarten" ? "k" : gradeLevel === "College" ? "college" : gradeLevel === "Graduate Level" ? "grad" : n ? "g" + n[1] : "";
      return label("wizard.grade_level", t("glossary.def_options.global")) + " (" + (key ? label("grades." + key, gradeLevel) : gradeLevel) + ")";
    })()),
    /* @__PURE__ */ React.createElement("option", { value: "Kindergarten" }, t("grades.k")),
    /* @__PURE__ */ React.createElement("option", { value: "1st Grade" }, t("grades.g1")),
    /* @__PURE__ */ React.createElement("option", { value: "2nd Grade" }, t("grades.g2")),
    /* @__PURE__ */ React.createElement("option", { value: "3rd Grade" }, t("grades.g3")),
    /* @__PURE__ */ React.createElement("option", { value: "4th Grade" }, t("grades.g4")),
    /* @__PURE__ */ React.createElement("option", { value: "5th Grade" }, t("grades.g5")),
    /* @__PURE__ */ React.createElement("option", { value: "6th Grade" }, t("grades.g6")),
    /* @__PURE__ */ React.createElement("option", { value: "7th Grade" }, t("grades.g7")),
    /* @__PURE__ */ React.createElement("option", { value: "8th Grade" }, t("grades.g8")),
    /* @__PURE__ */ React.createElement("option", { value: "9th Grade" }, t("grades.g9")),
    /* @__PURE__ */ React.createElement("option", { value: "10th Grade" }, t("grades.g10")),
    /* @__PURE__ */ React.createElement("option", { value: "11th Grade" }, t("grades.g11")),
    /* @__PURE__ */ React.createElement("option", { value: "12th Grade" }, t("grades.g12")),
    /* @__PURE__ */ React.createElement("option", { value: "College" }, t("grades.college"))
  ))), /* @__PURE__ */ React.createElement("div", { hidden: _dictionaryOn }, /* @__PURE__ */ React.createElement("div", { className: "mb-3", "data-help-key": "glossary_etymology_info" }, /* @__PURE__ */ React.createElement("label", { className: "flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer select-none" }, /* @__PURE__ */ React.createElement(
    "input",
    {
      type: "checkbox",
      checked: includeEtymology,
      disabled: _dictionaryOn,
      onChange: (e) => setIncludeEtymology(e.target.checked),
      className: SIDEBAR_PANEL_UI.checkbox
    }
  ), "\u{1F4DC} ", t("glossary.settings.include_etymology") || "Include word roots / etymology"), includeEtymology && /* @__PURE__ */ React.createElement("p", { className: `${SIDEBAR_PANEL_UI.help} ms-6` }, t("glossary.settings.etymology_always_all") || "Applied to every term \u2014 shows the actual root morphemes, word history, and related English words that share the root.")), /* @__PURE__ */ React.createElement("div", { className: "mb-3", "data-help-key": "glossary_example_sentence_info" }, /* @__PURE__ */ React.createElement("label", { className: "flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer select-none" }, /* @__PURE__ */ React.createElement(
    "input",
    {
      type: "checkbox",
      checked: !!includeExampleSentence,
      disabled: _dictionaryOn,
      onChange: (e) => typeof setIncludeExampleSentence === "function" && setIncludeExampleSentence(e.target.checked),
      className: SIDEBAR_PANEL_UI.checkbox
    }
  ), "\u{1F4AC} ", t("glossary.settings.include_example_sentence") || "Include example sentence"), includeExampleSentence && /* @__PURE__ */ React.createElement("p", { className: `${SIDEBAR_PANEL_UI.help} ms-6` }, t("glossary.settings.example_sentence_help") || "Generates a grade-appropriate sentence using each word, separate from source quotes.")), /* @__PURE__ */ React.createElement(
    ResourceCustomInstructions,
    {
      premium: true,
      helpKey: "glossary_custom_instructions",
      t,
      wrapperClass: "mb-3",
      disabled: _dictionaryOn,
      ariaFallback: "Custom instructions for glossary",
      value: glossaryCustomInstructions,
      onChange: setGlossaryCustomInstructions,
      placeholderKey: "glossary.placeholder_instructions"
    }
  ), /* @__PURE__ */ React.createElement("div", { className: "mb-3 text-xs text-slate-600" + (_dictionaryOn ? " opacity-50" : ""), "data-help-key": "glossary_language_summary", "aria-disabled": _dictionaryOn || void 0 }, (() => {
    const languageApi = window.AlloModules?.TextPipelineHelpers || {};
    const normalize = languageApi.normalizeLanguageName || ((value) => String(value || "").trim());
    const same = (a, b) => normalize(a).toLowerCase() === normalize(b).toLowerCase();
    const unique = (values) => values.map(normalize).filter((value, index, list) => value && list.findIndex((candidate) => same(candidate, value)) === index);
    const output = String(leveledTextLanguage || "English").replace(/\s+/g, " ").trim();
    const app = normalize(appLanguage || currentUiLanguage) || "English";
    const nativeDefaults = Number(nativeLanguageDefaultsVersion) >= 1;
    const all = /^all selected languages$/i.test(output);
    const effectiveLanguages = typeof languageApi.allGenerationLanguages === "function" ? languageApi.allGenerationLanguages(app, selectedLanguages || []) : unique([app, ...selectedLanguages || []]);
    const base = nativeDefaults ? all ? app : normalize(output) : "English";
    const choices = typeof translationTargetChoices === "function" ? translationTargetChoices(base, app, selectedLanguages) : void 0;
    const policy = typeof resolveTranslationPolicy === "function" ? resolveTranslationPolicy(translationMode, base, app, choices) : { enabled: false, target: "" };
    const resolvePlan = window.AlloModules?.GenDispatcher?.resolveGlossaryLanguagePlan;
    const plan = typeof resolvePlan === "function" ? resolvePlan({
      outputLanguage: output,
      appLanguage: app,
      selectedLanguages,
      translationPolicy: policy,
      nativeLanguageDefaultsVersion,
      effectiveLanguageList: effectiveLanguages
    }) : null;
    const baseLanguage = plan?.baseLanguage || base;
    const columns = plan?.translationLanguages || unique([
      ...all ? nativeDefaults ? effectiveLanguages : selectedLanguages || [] : nativeDefaults ? [] : [output],
      ...policy.enabled ? [policy.target] : []
    ]).filter((language) => !same(language, baseLanguage));
    const text = (key, fallback, values = {}) => {
      const value = t(key);
      return Object.entries(values).reduce((copy, [name, replacement]) => copy.replace(`{${name}}`, replacement), value && value !== key ? value : fallback);
    };
    return /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("span", null, text("universal.glossary_next_base", "Next glossary: {language} definitions", { language: baseLanguage })), " \xB7 ", columns.length > 0 ? /* @__PURE__ */ React.createElement("span", null, text("universal.glossary_next_translations", "Translation columns: {languages}", { languages: columns.join(", ") })) : /* @__PURE__ */ React.createElement("span", null, text("universal.glossary_next_no_translations", "No translation columns.")));
  })()), /* @__PURE__ */ React.createElement("div", { className: "mt-3 pt-2 border-t border-slate-100" }, /* @__PURE__ */ React.createElement("label", { className: "flex items-center gap-2 text-xs font-medium text-slate-600 cursor-pointer select-none", "data-help-key": "glossary_auto_remove" }, /* @__PURE__ */ React.createElement(
    "input",
    {
      "aria-label": t("common.toggle_auto_remove_words"),
      type: "checkbox",
      disabled: _dictionaryOn,
      checked: autoRemoveWords,
      onChange: (e) => setAutoRemoveWords(e.target.checked),
      className: SIDEBAR_PANEL_UI.checkbox
    }
  ), /* @__PURE__ */ React.createElement("span", { className: "flex items-center gap-1" }, /* @__PURE__ */ React.createElement(Ban, { size: 12, className: "text-red-600" }), " ", t("glossary.auto_remove"), " ", /* @__PURE__ */ React.createElement("span", { className: "text-xs text-slate-600 font-normal" }, t("glossary.slower"))))))), _dictionaryAllowed && /* @__PURE__ */ React.createElement("div", { className: "mt-3" }, /* @__PURE__ */ React.createElement(BuiltInDictionaryOption, { t, id: (idPrefix || (isEmbedded ? "lm-" : "")) + dictionaryId, aiAvailable: aiTextAvailable, checked: effectiveDictChoice, disabled: isProcessing, onChange: handleDictChoice })), _dictionaryOn && hasSourceOrAnalysis && !_dictionaryTermsReady && /* @__PURE__ */ React.createElement("p", { "data-builtin-dictionary-needs-terms": true, role: "status", className: "mt-2 text-xs leading-relaxed text-amber-900" }, aiTextAvailable ? _sidebarLabel("glossary.dictionary_no_terms", "Run Analyze Source first, or start from a word list.") : _sidebarLabel("glossary.dictionary_no_terms_no_ai", "Start from a word list to use the built-in dictionary.")), !isEmbedded && !aiTextAvailable && !_dictionaryOn && /* @__PURE__ */ React.createElement(AiSetupNotice, { t }), _offerWordList && /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "button",
      "data-glossary-word-list-start": true,
      disabled: isProcessing,
      onClick: () => onStartFromWordList(),
      className: "mt-2 min-h-[24px] text-xs font-semibold text-sky-900 underline underline-offset-2 hover:text-sky-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 disabled:cursor-not-allowed disabled:opacity-60"
    },
    _sidebarLabel("glossary.start_word_list_no_ai", "Start from a word list (no AI)")
  ), !isEmbedded && /* @__PURE__ */ React.createElement(
    "button",
    {
      "data-guided-primary": true,
      type: "button",
      "data-builtin-dictionary-generate": _dictionaryOn ? "true" : void 0,
      onClick: () => _dictionaryOn ? handleGenerate("glossary", null, false, null, { builtInDictionary: true }) : handleGenerate("glossary"),
      disabled: !hasSourceOrAnalysis || isProcessing || (_dictionaryOn ? !_dictionaryTermsReady : !aiTextAvailable),
      "aria-busy": isProcessing,
      className: SIDEBAR_PANEL_UI.primaryAction
    },
    /* @__PURE__ */ React.createElement("span", { className: "text-sm text-slate-600 group-hover:text-sky-700 transition-colors motion-reduce:transition-none flex items-center gap-2" }, t("glossary.generate"), " ", /* @__PURE__ */ React.createElement(Sparkles, { size: 14, className: "text-yellow-600" })),
    /* @__PURE__ */ React.createElement(ArrowRight, { size: 16, className: "text-slate-600 group-hover:text-indigo-600" })
  ));
}
const ASSESSMENT_PRESET_STORAGE_KEY = "alloflow_assessment_custom_presets_v1";
function loadAssessmentPresets(strict = false) {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(ASSESSMENT_PRESET_STORAGE_KEY) || "[]", _spSafeJsonReviver);
    if (!Array.isArray(parsed)) throw new Error("Invalid preset list");
    return parsed.filter((preset) => preset && preset.name && preset.itemTypes);
  } catch (e) {
    if (strict) throw e;
    return [];
  }
}
function persistAssessmentPresets(update, onSaved, onFailure) {
  const commit = () => {
    const next = update(loadAssessmentPresets(true));
    if (!next) return;
    window.localStorage.setItem(ASSESSMENT_PRESET_STORAGE_KEY, JSON.stringify(next));
    onSaved(next);
    window.dispatchEvent(new Event("alloflow:assessment-presets-changed"));
  };
  try {
    const locks = window.navigator?.locks;
    if (locks?.request) return locks.request(ASSESSMENT_PRESET_STORAGE_KEY, commit).catch(onFailure);
    commit();
  } catch (_) {
    onFailure();
  }
}
function QuizPanel(props) {
  const aiTextAvailable = useAiTextAvailable();
  const {
    InfoTooltip,
    dokLevel,
    expandedTools,
    generatedContent,
    handleGenerate,
    hasSourceOrAnalysis,
    history = [],
    imageStyle,
    isProcessing,
    mcqVisualMode,
    quizCustomInstructions,
    quizMcqCount,
    quizMode,
    quizReflectionCount,
    quizItemTypeMix,
    setDokLevel,
    setImageStyle,
    setMcqVisualMode,
    setQuizCustomInstructions,
    setQuizMcqCount,
    setQuizMode,
    setQuizReflectionCount,
    setQuizItemTypeMix,
    t,
    embedMode = "",
    idPrefix = "",
    initialQuizConfig = null,
    onConfigChange = null
  } = props;
  const isEmbedded = embedMode === "lesson-map";
  const pfx = idPrefix || (isEmbedded ? "lm-" : "");
  if (typeof document !== "undefined" && document.head && !document.getElementById("allo-sidebar-practice-a11y-css")) {
    try {
      const spSt = document.createElement("style");
      spSt.id = "allo-sidebar-practice-a11y-css";
      spSt.textContent = [
        "[data-sidebar-practice-panel] :is(button,input,select,textarea,summary,[tabindex]):focus-visible{outline:3px solid #4338ca!important;outline-offset:2px!important}",
        "@media (prefers-reduced-motion: reduce){[data-sidebar-practice-panel],[data-sidebar-practice-panel] *{animation-duration:0.01ms!important;animation-iteration-count:1!important;transition-duration:0.01ms!important;scroll-behavior:auto!important}}",
        '@media (forced-colors: active){[data-sidebar-practice-panel]{color:CanvasText!important}[data-sidebar-practice-panel] :is(button,input,select,textarea,summary){border:1px solid ButtonText!important;color:ButtonText!important}[data-sidebar-practice-panel] :is(button,input,select,textarea,summary,[tabindex]):focus-visible{outline:3px solid Highlight!important;outline-offset:2px!important}[data-sidebar-practice-panel] :is(button[aria-pressed="true"],button[aria-expanded="true"]){border:2px solid Highlight!important}}'
      ].join("\n");
      document.head.appendChild(spSt);
    } catch (_) {
    }
  }
  const SafeInfoTooltip = InfoTooltip || (() => null);
  const [itemMixOpen, setItemMixOpen] = React.useState(false);
  const itemMixToggleRef = React.useRef(null);
  const [scoringOpen, setScoringOpen] = React.useState(false);
  const [presetsOpen, setPresetsOpen] = React.useState(false);
  const [savedPresets, setSavedPresets] = React.useState(loadAssessmentPresets);
  const [selectedPresetId, setSelectedPresetId] = React.useState("");
  const [presetName, setPresetName] = React.useState("");
  const [presetConflict, setPresetConflict] = React.useState(null);
  const presetNameRef = React.useRef(null);
  const [presetStatus, setPresetStatus] = React.useState("");
  React.useEffect(() => {
    const refresh = (event) => {
      if (event.type === "storage" && event.key !== null && event.key !== ASSESSMENT_PRESET_STORAGE_KEY) return;
      try {
        setSavedPresets(loadAssessmentPresets(true));
      } catch (_) {
      }
    };
    window.addEventListener("storage", refresh);
    window.addEventListener("alloflow:assessment-presets-changed", refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("alloflow:assessment-presets-changed", refresh);
    };
  }, []);
  const [durationPreset, setDurationPreset] = React.useState(() => initialQuizConfig?.durationPreset || "recommended");
  const [requestedReviewIds, setReviewSourceIds] = React.useState(() => Array.isArray(initialQuizConfig?.reviewSourceIds) ? initialQuizConfig.reviewSourceIds : []);
  const [requestedConcepts, setReviewConcepts] = React.useState(() => Array.isArray(initialQuizConfig?.reviewConcepts) ? initialQuizConfig.reviewConcepts : null);
  const [requestedCriterionIds, setCriterionIds] = React.useState(() => Array.isArray(initialQuizConfig?.criterionIds) ? initialQuizConfig.criterionIds : null);
  const [assessmentOptions, setAssessmentOptions] = React.useState(() => Object.assign(
    { fillBlankPolicy: "normalized", sequenceMode: "diagnostic", sequenceMaxSteps: 6, numericSettings: { allowEquivalentUnits: false, valueWeight: 0.5 }, requireReasoning: false },
    initialQuizConfig?.assessmentOptions || {}
  ));
  const _defaultScoringForMode = (modeKey) => {
    const mod = window.AlloModules && window.AlloModules.QuizModeStrategies;
    if (mod && typeof mod.getDefaultScoringPolicy === "function") return mod.getDefaultScoringPolicy(modeKey);
    return {
      accuracy: true,
      confidence: false,
      partialCredit: true,
      writtenResponseMode: modeKey === "summative" ? "teacher-review" : "ai-provisional",
      conventionsPolicy: "coaching_0"
    };
  };
  const [scoringPolicy, setScoringPolicy] = React.useState(() => Object.assign(_defaultScoringForMode(quizMode), initialQuizConfig?.scoringPolicy || {}));
  const _modeStrategy = window.AlloModules && window.AlloModules.QuizModeStrategies ? window.AlloModules.QuizModeStrategies.getStrategy(quizMode) : null;
  const allowedTypes = _modeStrategy && _modeStrategy.generation && _modeStrategy.generation.allowedItemTypes ? _modeStrategy.generation.allowedItemTypes : ["mcq"];
  const defaultMix = _modeStrategy && _modeStrategy.generation && _modeStrategy.generation.defaultItemTypeMix ? _modeStrategy.generation.defaultItemTypeMix : { mcq: quizMcqCount };
  const defaultReflectionCount = _modeStrategy && _modeStrategy.generation ? Number(_modeStrategy.generation.defaultReflectionCount) || 0 : 0;
  const qzText = (key, fallback, params) => {
    const fullKey = "quiz." + key;
    const raw = typeof t === "function" ? t(fullKey, params) : "";
    let s = raw && raw !== fullKey ? raw : fallback;
    if (params) Object.keys(params).forEach((p) => {
      s = s.replace("{" + p + "}", params[p]);
    });
    return s;
  };
  const CORE_TYPES = [
    { key: "mcq", label: qzText("format_mcq_label", "Multiple Choice"), emoji: "\u25C9", desc: qzText("format_mcq_desc", "Choose one best answer"), minutes: 1 },
    { key: "multi-select", label: qzText("format_multi_select_label", "Multi-Select"), emoji: "\u2611", desc: qzText("format_multi_select_desc", "Select every correct answer"), minutes: 1.5 },
    { key: "fill-blank", label: qzText("format_fill_blank_label", "Fill-in-the-Blank"), emoji: "\u270F", desc: qzText("format_fill_blank_desc", "Recall a precise word or phrase"), minutes: 1 },
    { key: "short-answer", label: qzText("format_short_answer_label", "Brief Written Response"), emoji: "\u{1F4AC}", desc: qzText("format_short_answer_desc", "Demonstrate understanding in 1\u20132 sentences"), minutes: 3 },
    { key: "self-explanation", label: qzText("format_self_explanation_label", "Explain Your Reasoning"), emoji: "\u{1F9E0}", desc: qzText("format_self_explanation_desc", "Explain a concept against a rubric"), minutes: 5 },
    { key: "numeric-response", label: qzText("format_numeric_response_label", "Numeric Response"), emoji: "#", desc: qzText("format_numeric_response_desc", "Enter a value with optional units"), minutes: 2 },
    { key: "likert", label: qzText("format_likert_label", "Rating Scale (1\u20135)"), emoji: "\u{1F4CA}", desc: qzText("format_likert_desc", "Gauge comfort, agreement, or confidence (ungraded)"), minutes: 0.5 },
    { key: "opinion-mcq", label: qzText("format_opinion_mcq_label", "Opinion Poll"), emoji: "\u{1F5E3}\uFE0F", desc: qzText("format_opinion_mcq_desc", "Gather student perspectives (no right/wrong key)"), minutes: 0.5 }
  ];
  const DIAGNOSTIC_TYPES = [
    { key: "sequence-sense", label: qzText("format_sequence_sense_label", "Sequence Sense"), emoji: "\u2195", desc: qzText("format_sequence_sense_desc", "Diagnose an order and its principle"), minutes: 2.5 },
    { key: "relation-mismatch", label: qzText("format_relation_mismatch_label", "Relation Mismatch"), emoji: "\u2194", desc: qzText("format_relation_mismatch_desc", "Find and repair an incorrect pair"), minutes: 2.5 },
    { key: "answer-evidence", label: qzText("format_answer_evidence_label", "Answer + Evidence"), emoji: "\u{1F50E}", desc: qzText("format_answer_evidence_desc", "Answer, then identify supporting evidence"), minutes: 2.5 }
  ];
  const ALL_TYPES = CORE_TYPES.concat(DIAGNOSTIC_TYPES);
  const visibleCoreTypes = CORE_TYPES.filter((item) => allowedTypes.indexOf(item.key) !== -1);
  const visibleDiagnosticTypes = DIAGNOSTIC_TYPES.filter((item) => allowedTypes.indexOf(item.key) !== -1);
  const visibleTypes = visibleCoreTypes.concat(visibleDiagnosticTypes);
  const clampCount = (value, max) => Math.max(0, Math.min(max, Number.isFinite(Number(value)) ? Math.floor(Number(value)) : 0));
  const effectiveMix = Object.assign({}, quizItemTypeMix || defaultMix, {
    mcq: clampCount(quizMcqCount, 20)
  });
  const authoring = window.AlloModules && window.AlloModules.QuizModeStrategies;
  const availableReviewSources = authoring && authoring.reviewSources ? authoring.reviewSources(history) : [];
  const reviewSelection = authoring?.resolveReviewContext ? authoring.resolveReviewContext(history, requestedReviewIds, requestedConcepts) : { sourceIds: [], sources: [], concepts: [], fallback: true };
  const reviewSourceIds = reviewSelection.sourceIds;
  const reviewConcepts = requestedConcepts === null ? null : reviewSelection.concepts;
  const availableConcepts = Array.from(new Set(reviewSelection.sources.flatMap((source) => source.concepts)));
  const conceptLimit = 30;
  const toggleReviewSource = (source, checked) => {
    const ids = checked ? reviewSourceIds.concat(source.id) : reviewSourceIds.filter((id) => id !== source.id);
    const remaining = new Set(availableReviewSources.filter((item) => ids.includes(item.id)).flatMap((item) => item.concepts));
    const retained = reviewSelection.concepts.filter((concept) => remaining.has(concept));
    const added = checked ? source.concepts.filter((concept) => !availableConcepts.includes(concept)) : [];
    setReviewSourceIds(ids);
    setReviewConcepts(ids.length ? retained.concat(added).slice(0, conceptLimit) : null);
  };
  const scopeId = generatedContent && (generatedContent.sourceFamilyId || generatedContent.config?.sourceFamilyId);
  const currentPlan = (Array.isArray(history) ? history : []).slice().reverse().find((item) => item && item.type === "lesson-plan" && Array.isArray(item.data?.successCriteria) && (!scopeId || (item.sourceFamilyId || item.config?.sourceFamilyId) === scopeId));
  const availableCriteria = currentPlan ? currentPlan.data.successCriteria.filter((criterion) => criterion && criterion.id && criterion.statement).slice(0, 20) : [];
  const applyDuration = (key) => {
    if (!authoring || !authoring.durationRecipe) return;
    const recipe = authoring.durationRecipe(quizMode, key);
    setDurationPreset(key);
    setQuizMcqCount(recipe.itemTypes.mcq || 0);
    setQuizItemTypeMix && setQuizItemTypeMix(key === "recommended" ? null : recipe.itemTypes);
    setQuizReflectionCount(recipe.reflectionCount);
  };
  const handleMixChange = (key, value) => {
    setDurationPreset("custom");
    const next = clampCount(value, key === "mcq" ? 20 : 5);
    const newMix = Object.assign({}, effectiveMix);
    if (next <= 0) delete newMix[key];
    else newMix[key] = next;
    if (key === "mcq") setQuizMcqCount(next);
    else newMix.mcq = clampCount(quizMcqCount, 20);
    setQuizItemTypeMix && setQuizItemTypeMix(newMix);
  };
  const handleReflectionCountChange = (value) => {
    const next = clampCount(value, 5);
    if (next !== reflectionTotal) setDurationPreset("custom");
    setQuizReflectionCount(next);
  };
  const handleModeChange = (nextMode) => {
    setDurationPreset("recommended");
    setCriterionIds(null);
    const strategies = window.AlloModules && window.AlloModules.QuizModeStrategies;
    const nextStrategy = strategies ? strategies.getStrategy(nextMode) : null;
    const nextMix = nextStrategy && nextStrategy.generation && nextStrategy.generation.defaultItemTypeMix ? nextStrategy.generation.defaultItemTypeMix : { mcq: 3 };
    const nextReflections = nextStrategy && nextStrategy.generation ? Number(nextStrategy.generation.defaultReflectionCount) || 0 : 0;
    setQuizMode(nextMode);
    setQuizMcqCount(clampCount(nextMix.mcq || 0, 20));
    setQuizReflectionCount(clampCount(nextReflections, 5));
    setQuizItemTypeMix && setQuizItemTypeMix(null);
    setScoringPolicy(_defaultScoringForMode(nextMode));
    setPresetStatus("");
  };
  const handleResetMix = () => {
    setDurationPreset("recommended");
    if (authoring && authoring.normalizeAssessmentOptions) setAssessmentOptions(authoring.normalizeAssessmentOptions({}));
    setQuizMcqCount(clampCount(defaultMix.mcq || 0, 20));
    setQuizReflectionCount(clampCount(defaultReflectionCount, 5));
    setQuizItemTypeMix && setQuizItemTypeMix(null);
    setScoringPolicy(_defaultScoringForMode(quizMode));
    setPresetStatus("");
    itemMixToggleRef.current?.focus();
  };
  const modeDefaultScoring = _defaultScoringForMode(quizMode);
  const assessedTotal = visibleTypes.reduce((sum, item) => sum + clampCount(effectiveMix[item.key] || 0, item.key === "mcq" ? 20 : 5), 0);
  const criterionIds = requestedCriterionIds === null ? null : availableCriteria.filter((item) => requestedCriterionIds.includes(item.id)).slice(0, assessedTotal).map((item) => item.id);
  React.useEffect(() => {
    if (quizMode !== "review" && availableCriteria.length && criterionIds && criterionIds.length < requestedCriterionIds.length) {
      setCriterionIds(criterionIds);
    }
  }, [quizMode, availableCriteria.length, requestedCriterionIds, criterionIds]);
  const reflectionTotal = clampCount(quizReflectionCount, 5);
  const estimatedMinutes = Math.max(1, Math.round(
    visibleTypes.reduce((sum, item) => sum + clampCount(effectiveMix[item.key] || 0, item.key === "mcq" ? 20 : 5) * item.minutes, 0) + reflectionTotal * 2
  ));
  const estimatedLow = Math.max(1, Math.round(estimatedMinutes * 0.8));
  const estimatedHigh = Math.max(estimatedLow, Math.round(estimatedMinutes * 1.2));
  const isCustomized = !!quizItemTypeMix || clampCount(quizMcqCount, 20) !== clampCount(defaultMix.mcq || 0, 20) || reflectionTotal !== defaultReflectionCount || scoringPolicy.accuracy === false || scoringPolicy.confidence === true || scoringPolicy.partialCredit !== true || scoringPolicy.writtenResponseMode !== modeDefaultScoring.writtenResponseMode || (scoringPolicy.conventionsPolicy || "coaching_0") !== (modeDefaultScoring.conventionsPolicy || "coaching_0") || assessmentOptions.fillBlankPolicy !== "normalized" || assessmentOptions.sequenceMode !== "diagnostic" || assessmentOptions.sequenceMaxSteps !== 6 || assessmentOptions.numericSettings.valueWeight !== 0.5 || assessmentOptions.numericSettings.allowEquivalentUnits || assessmentOptions.requireReasoning;
  const savePreset = (confirmed = null) => {
    setPresetConflict(null);
    if (assessedTotal <= 0) {
      setPresetStatus(qzText("preset_needs_questions", "Add at least one question before saving a preset."));
      return;
    }
    const name = String(presetName || "").trim().slice(0, 50);
    if (!name) {
      setPresetStatus(qzText("preset_enter_name", "Enter a name first."));
      return;
    }
    const nextPreset = {
      id: "assessment-" + (window.crypto?.randomUUID?.() || Date.now() + "-" + Math.random().toString(36).slice(2)),
      name,
      quizMode,
      itemTypes: Object.assign({}, effectiveMix),
      reflectionCount: reflectionTotal,
      dokLevel: dokLevel || "",
      scoringPolicy: Object.assign({}, scoringPolicy),
      mcqVisualMode: mcqVisualMode || "none",
      imageStyle: imageStyle || "",
      assessmentOptions
    };
    persistAssessmentPresets((current) => {
      const existing = current.find((preset) => String(preset.name).trim().toLowerCase() === name.toLowerCase());
      if (existing && JSON.stringify(existing) !== JSON.stringify(confirmed)) {
        setPresetStatus(confirmed ? qzText("preset_changed", "This preset changed while you were deciding. Check the latest settings before replacing it.") : "");
        setPresetConflict(existing);
        return null;
      }
      return [nextPreset, ...current.filter((preset) => preset !== existing)];
    }, (next) => {
      setSavedPresets(next);
      setSelectedPresetId(nextPreset.id);
      setPresetName((value) => value === presetName ? "" : value);
      setPresetStatus(qzText("preset_saved_name", "Saved \u201C{name}\u201D.", { name }));
    }, () => {
      setPresetStatus(qzText("preset_save_failed", "Could not save this preset. Check browser storage and try again."));
    });
  };
  const applyPreset = (presetId) => {
    setSelectedPresetId(presetId);
    const preset = savedPresets.find((item) => item.id === presetId);
    if (!preset) return;
    const mix = Object.assign({}, preset.itemTypes || {});
    setQuizMode(preset.quizMode || "exit-ticket");
    setQuizMcqCount(clampCount(mix.mcq || 0, 20));
    setQuizItemTypeMix && setQuizItemTypeMix(mix);
    setQuizReflectionCount(clampCount(preset.reflectionCount || 0, 5));
    if (preset.dokLevel !== void 0) setDokLevel(preset.dokLevel);
    setScoringPolicy(Object.assign(_defaultScoringForMode(preset.quizMode || quizMode), preset.scoringPolicy || {}));
    if (authoring && authoring.normalizeAssessmentOptions) setAssessmentOptions(authoring.normalizeAssessmentOptions(preset.assessmentOptions));
    setDurationPreset("custom");
    if (preset.mcqVisualMode) setMcqVisualMode(preset.mcqVisualMode);
    if (preset.imageStyle !== void 0) setImageStyle(preset.imageStyle);
    setPresetStatus(qzText("preset_loaded_name", "Loaded \u201C{name}\u201D.", { name: preset.name }));
  };
  const deleteSelectedPreset = () => {
    if (!selectedPresetId) return;
    persistAssessmentPresets((current) => current.filter((item) => item.id !== selectedPresetId), (next) => {
      setSavedPresets(next);
      setSelectedPresetId("");
      setPresetStatus(qzText("preset_deleted", "Preset deleted."));
    }, () => {
      setPresetStatus(qzText("preset_delete_failed", "Could not delete this preset. Check browser storage and try again."));
    });
  };
  const selectedPreset = savedPresets.find((item) => item.id === selectedPresetId);
  const presetMatches = selectedPreset && selectedPreset.quizMode === quizMode && selectedPreset.reflectionCount === reflectionTotal && (selectedPreset.dokLevel || "") === (dokLevel || "") && (selectedPreset.mcqVisualMode || "none") === (mcqVisualMode || "none") && (selectedPreset.imageStyle || "") === (imageStyle || "") && visibleTypes.every(({ key }) => Number(selectedPreset.itemTypes[key] || 0) === Number(effectiveMix[key] || 0)) && JSON.stringify(selectedPreset.scoringPolicy) === JSON.stringify(scoringPolicy) && JSON.stringify(selectedPreset.assessmentOptions) === JSON.stringify(assessmentOptions);
  React.useEffect(() => {
    if (selectedPresetId && !presetMatches) {
      setSelectedPresetId("");
      setPresetStatus("");
    }
  }, [selectedPresetId, presetMatches]);
  const onConfigChangeRef = React.useRef(onConfigChange);
  onConfigChangeRef.current = onConfigChange;
  const quizSnapshotKey = JSON.stringify({
    quizMode,
    itemTypes: effectiveMix,
    scoringPolicy,
    assessmentOptions,
    reviewSourceIds: quizMode === "review" ? reviewSourceIds : [],
    reviewConcepts: quizMode === "review" ? reviewConcepts : null,
    criterionIds: quizMode !== "review" ? criterionIds : [],
    durationPreset
  });
  React.useEffect(() => {
    if (typeof onConfigChangeRef.current !== "function") return;
    onConfigChangeRef.current({
      quizMode,
      quizMcqCount: clampCount(effectiveMix.mcq || 0, 20),
      quizReflectionCount: reflectionTotal,
      itemTypes: effectiveMix,
      scoringPolicy,
      mcqVisualMode,
      imageStyle,
      assessmentOptions,
      reviewSourceIds: quizMode === "review" ? reviewSourceIds : [],
      reviewConcepts: quizMode === "review" ? reviewConcepts : null,
      criterionIds: quizMode !== "review" ? criterionIds : [],
      durationPreset
    });
  }, [quizSnapshotKey, reflectionTotal, mcqVisualMode, imageStyle]);
  if (!isEmbedded && (!expandedTools || !expandedTools.includes("quiz"))) return null;
  const groups = [
    // `id` is the React key: a translated label would change identity on every
    // language switch and force a remount of the whole group.
    { id: "core", label: qzText("group_core", "Core formats"), types: visibleCoreTypes },
    { id: "diagnostic", label: qzText("group_diagnostic", "Diagnostic formats"), types: visibleDiagnosticTypes }
  ].filter((group) => group.types.length > 0);
  return /* @__PURE__ */ React.createElement("div", { "data-sidebar-practice-panel": "true", className: isEmbedded ? "" : "animate-in motion-reduce:animate-none slide-in-from-top-2 duration-200" }, /* @__PURE__ */ React.createElement("div", { className: "p-3 border-b border-slate-100 bg-teal-50/50 space-y-3" }, /* @__PURE__ */ React.createElement("div", { className: "rounded-xl border border-teal-200 bg-white p-3" }, /* @__PURE__ */ React.createElement("label", { htmlFor: pfx + "quiz-mode-select", className: "block text-xs font-black uppercase tracking-wider text-teal-700 mb-1" }, qzText("section_purpose", "1. Assessment purpose")), /* @__PURE__ */ React.createElement(
    "select",
    {
      id: pfx + "quiz-mode-select",
      value: quizMode,
      onChange: (event) => handleModeChange(event.target.value),
      disabled: isProcessing,
      "data-help-key": "quiz_pedagogical_mode_select",
      className: "w-full text-sm font-semibold px-2.5 py-2 rounded-lg border border-slate-300 bg-white hover:border-indigo-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 disabled:opacity-50",
      "aria-label": t("quiz.mode_aria") || "Assessment purpose"
    },
    /* @__PURE__ */ React.createElement("option", { value: "exit-ticket" }, t("quiz.mode_exit_ticket") || "\u{1F4DD} Exit Ticket"),
    /* @__PURE__ */ React.createElement("option", { value: "pre-check" }, t("quiz.mode_pre_check") || "\u{1F3AF} Pre-Check (Readiness)"),
    /* @__PURE__ */ React.createElement("option", { value: "formative" }, t("quiz.mode_formative") || "\u{1F321}\uFE0F Formative Check"),
    /* @__PURE__ */ React.createElement("option", { value: "summative" }, qzText("mode_summative", "\u{1F393} Summative Quiz (Graded)")),
    /* @__PURE__ */ React.createElement("option", { value: "review" }, t("quiz.mode_review") || "\u{1F501} Spaced Review"),
    /* @__PURE__ */ React.createElement("option", { value: "poll" }, qzText("mode_poll", "\u{1F5E3}\uFE0F Student-Voice Poll"))
  ), _modeStrategy && /* @__PURE__ */ React.createElement("p", { className: "text-xs leading-snug text-slate-600 mt-1.5" }, _modeStrategy.description, " ", qzText("recipe_hint", "This loads a recommended recipe that you can customize.")), /* @__PURE__ */ React.createElement("label", { htmlFor: pfx + "quiz-duration-preset", className: "block text-xs font-semibold text-slate-700 mt-3 mb-1" }, qzText("duration_label", "Time and depth")), /* @__PURE__ */ React.createElement("select", { id: pfx + "quiz-duration-preset", "data-help-key": "quiz_duration_preset", value: durationPreset, onChange: (event) => applyDuration(event.target.value), disabled: isProcessing, className: "w-full rounded-lg border-slate-300 text-sm" }, /* @__PURE__ */ React.createElement("option", { value: "recommended" }, qzText("duration_recommended", "Recommended recipe")), /* @__PURE__ */ React.createElement("option", { value: "two" }, quizMode === "poll" ? qzText("poll_duration_two", "About 2 minutes \u2014 quick poll") : qzText("duration_two", "About 2 minutes \u2014 quick recall")), /* @__PURE__ */ React.createElement("option", { value: "five" }, quizMode === "poll" ? qzText("poll_duration_five", "About 5 minutes \u2014 longer poll") : qzText("duration_five", "About 5 minutes \u2014 explain briefly")), /* @__PURE__ */ React.createElement("option", { value: "reasoning" }, quizMode === "poll" ? qzText("poll_duration_reflect", "Poll with two reflection prompts") : qzText("duration_reasoning", "Extended reasoning \u2014 evidence and explanation")), durationPreset === "custom" && /* @__PURE__ */ React.createElement("option", { value: "custom" }, qzText("duration_custom", "Custom question mix")))), quizMode === "review" && /* @__PURE__ */ React.createElement("fieldset", { className: "rounded-xl border border-indigo-200 bg-white p-3 space-y-2" }, /* @__PURE__ */ React.createElement("legend", { className: "px-1 text-xs font-bold text-indigo-900" }, qzText("review_sources", "Earlier lessons to revisit")), /* @__PURE__ */ React.createElement("p", { className: "text-xs text-slate-600" }, qzText("review_sources_help", "Select up to four analyzed lesson sources. Keep concepts checked to include them in the review.")), /* @__PURE__ */ React.createElement("div", { className: "max-h-40 overflow-auto space-y-2" }, availableReviewSources.map((source) => /* @__PURE__ */ React.createElement("label", { key: source.id, className: "flex gap-2 text-xs text-slate-800" }, /* @__PURE__ */ React.createElement(
    "input",
    {
      type: "checkbox",
      checked: reviewSourceIds.includes(source.id),
      disabled: isProcessing || !reviewSourceIds.includes(source.id) && reviewSourceIds.length >= 4,
      onChange: (event) => toggleReviewSource(source, event.target.checked)
    }
  ), /* @__PURE__ */ React.createElement("span", null, source.title, source.date && /* @__PURE__ */ React.createElement("span", { className: "block text-xs text-slate-600" }, source.date))))), availableConcepts.length > 0 && /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("p", { role: "status", className: "text-xs font-semibold text-indigo-900" }, qzText("review_concept_count", "{count} concepts selected. Select up to {limit}.", { count: reviewSelection.concepts.length, limit: conceptLimit }), availableConcepts.length > conceptLimit && reviewSelection.concepts.length >= conceptLimit && " " + qzText("review_concept_limit", "Uncheck a concept to choose another.")), /* @__PURE__ */ React.createElement("div", { className: "max-h-36 overflow-auto space-y-1" }, availableConcepts.map((concept) => {
    const selected = reviewSelection.concepts.includes(concept);
    return /* @__PURE__ */ React.createElement("label", { key: concept, className: "flex gap-2 text-xs" }, /* @__PURE__ */ React.createElement(
      "input",
      {
        type: "checkbox",
        checked: selected,
        disabled: isProcessing || !selected && reviewSelection.concepts.length >= conceptLimit,
        onChange: (event) => setReviewConcepts(event.target.checked ? reviewSelection.concepts.concat(concept) : reviewSelection.concepts.filter((value) => value !== concept))
      }
    ), concept);
  }))), /* @__PURE__ */ React.createElement("p", { role: "status", className: "text-xs font-semibold " + (reviewSelection.fallback ? "text-amber-900" : "text-indigo-900") }, reviewSelection.fallback ? qzText("review_source_fallback", "No earlier lesson selected. This will review the current source; it will not demonstrate retention over time.") : qzText("review_source_selected", "{count} earlier lesson sources selected. Choose sources students have already studied.", { count: reviewSelection.sources.length }))), availableCriteria.length > 0 && quizMode !== "review" && /* @__PURE__ */ React.createElement("fieldset", { className: "rounded-xl border border-slate-200 bg-white p-3 space-y-2" }, /* @__PURE__ */ React.createElement("legend", { className: "px-1 text-xs font-bold text-slate-800" }, qzText("criteria_sample", "Success criteria to sample")), /* @__PURE__ */ React.createElement("p", { className: "text-xs text-slate-600" }, qzText("criteria_sample_help", "A short check samples up to one criterion per question. Unselected criteria remain outside this check; the question count stays unchanged.")), availableCriteria.map((criterion, index) => {
    const selected = criterionIds || availableCriteria.slice(0, assessedTotal).map((item) => item.id);
    return /* @__PURE__ */ React.createElement("label", { key: criterion.id, className: "flex gap-2 text-xs" }, /* @__PURE__ */ React.createElement("input", { type: "checkbox", checked: selected.includes(criterion.id), disabled: isProcessing || !selected.includes(criterion.id) && selected.length >= assessedTotal, onChange: (event) => setCriterionIds(event.target.checked ? selected.concat(criterion.id) : selected.filter((id) => id !== criterion.id)) }), /* @__PURE__ */ React.createElement("span", null, criterion.statement));
  }), /* @__PURE__ */ React.createElement("p", { className: "text-xs text-slate-700" }, qzText("criteria_sample_count", "{selected} of {total} criteria selected.", { selected: Math.min(assessedTotal, (criterionIds || availableCriteria).length), total: availableCriteria.length }))), /* @__PURE__ */ React.createElement("div", { className: "rounded-xl border border-teal-200 bg-white p-3", role: "status", "aria-live": "polite" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-2 flex-wrap" }, /* @__PURE__ */ React.createElement("span", { className: "text-xs font-black uppercase tracking-wider px-2 py-0.5 rounded-full " + (isCustomized ? "bg-indigo-100 text-indigo-700" : "bg-teal-100 text-teal-700") }, isCustomized ? qzText("badge_customized", "Customized") : qzText("badge_recommended", "Recommended preset")), /* @__PURE__ */ React.createElement("span", { className: "text-xs font-semibold text-slate-700" }, (quizMode === "poll" ? qzText(
    assessedTotal === 1 ? "summary_poll_one" : "summary_poll_other",
    assessedTotal === 1 ? "{count} ungraded poll item" : "{count} ungraded poll items",
    { count: assessedTotal }
  ) : qzText(
    assessedTotal === 1 ? "summary_scored_one" : "summary_scored_other",
    assessedTotal === 1 ? "{count} scored question" : "{count} scored questions",
    { count: assessedTotal }
  )) + (reflectionTotal ? qzText(
    reflectionTotal === 1 ? "summary_reflection_one" : "summary_reflection_other",
    reflectionTotal === 1 ? " + {count} unscored reflection" : " + {count} unscored reflections",
    { count: reflectionTotal }
  ) : "")), isCustomized && /* @__PURE__ */ React.createElement("button", { type: "button", "data-help-key": "quiz_reset_mix", onClick: handleResetMix, className: "ms-auto text-xs text-indigo-600 hover:text-indigo-800 font-semibold" }, t("common.reset") || "Reset")), visibleTypes.some((item) => clampCount(effectiveMix[item.key] || 0, item.key === "mcq" ? 20 : 5) > 0) && /* @__PURE__ */ React.createElement("div", { "data-quiz-active-mix-chips": true, className: "mt-2 flex items-center gap-1.5 flex-wrap" }, visibleTypes.map((item) => {
    const count = clampCount(effectiveMix[item.key] || 0, item.key === "mcq" ? 20 : 5);
    if (count <= 0) return null;
    return /* @__PURE__ */ React.createElement("span", { key: item.key, className: "inline-flex items-center gap-1 rounded-full border border-teal-200 bg-teal-50/80 px-2 py-0.5 text-xs font-semibold text-teal-900" }, /* @__PURE__ */ React.createElement("span", { "aria-hidden": "true" }, item.emoji), /* @__PURE__ */ React.createElement("span", null, count, " ", item.label));
  })), /* @__PURE__ */ React.createElement("div", { className: "mt-2 flex items-center gap-2 flex-wrap text-xs" }, /* @__PURE__ */ React.createElement("span", { className: "rounded bg-slate-100 px-2 py-1 font-semibold text-slate-700" }, estimatedLow !== estimatedHigh ? qzText("estimate_minutes", "About {low}\u2013{high} minutes", { low: estimatedLow, high: estimatedHigh }) : estimatedLow === 1 ? qzText("estimate_one_minute", "About 1 minute") : qzText("estimate_exact_minutes", "About {count} minutes", { count: estimatedLow })), estimatedHigh > 30 && /* @__PURE__ */ React.createElement("span", { className: "rounded bg-amber-100 px-2 py-1 font-semibold text-amber-800" }, qzText("long_warning", "Long assessment\u2014consider reducing the mix.")))), /* @__PURE__ */ React.createElement("div", { className: "rounded-xl border border-slate-200 bg-white overflow-hidden" }, /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "button",
      onClick: () => setItemMixOpen(!itemMixOpen),
      ref: itemMixToggleRef,
      "aria-expanded": itemMixOpen,
      "aria-controls": pfx + "quiz-item-mix-panel",
      "data-help-key": "quiz_item_mix_toggle",
      className: "w-full px-3 py-2.5 flex items-center justify-between text-xs font-bold text-slate-700 hover:text-indigo-700 hover:bg-indigo-50/50"
    },
    /* @__PURE__ */ React.createElement("span", { className: "flex items-center gap-1.5" }, /* @__PURE__ */ React.createElement(Settings2, { size: 13 }), qzText("section_customize", "2. Customize questions")),
    /* @__PURE__ */ React.createElement(ChevronDown, { size: 14, className: "transition-transform motion-reduce:transition-none " + (itemMixOpen ? "rotate-180" : "") })
  ), itemMixOpen && (() => {
    const hasFillBlank = clampCount(effectiveMix["fill-blank"] || 0, 5) > 0;
    const hasSequence = clampCount(effectiveMix["sequence-sense"] || 0, 5) > 0;
    const hasNumeric = clampCount(effectiveMix["numeric-response"] || 0, 5) > 0;
    const hasReasoningPair = clampCount(effectiveMix["relation-mismatch"] || 0, 5) > 0 || clampCount(effectiveMix["answer-evidence"] || 0, 5) > 0;
    const hasAnyFormatRules = hasFillBlank || hasSequence || hasNumeric || hasReasoningPair;
    return /* @__PURE__ */ React.createElement("div", { id: pfx + "quiz-item-mix-panel", className: "px-3 pb-3 pt-1 space-y-3 bg-slate-50/60" }, /* @__PURE__ */ React.createElement("p", { className: "text-xs text-slate-600" }, qzText("mix_help", "Set the exact number of every scored format. No format is treated as an \u201Cextra.\u201D")), groups.map((group) => /* @__PURE__ */ React.createElement("div", { key: group.id, className: "space-y-1.5" }, /* @__PURE__ */ React.createElement("div", { className: "text-xs font-black uppercase tracking-wider text-slate-600" }, group.label), group.types.map((item) => {
      const maxVal = item.key === "mcq" ? 20 : 5;
      const count = clampCount(effectiveMix[item.key] || 0, maxVal);
      return /* @__PURE__ */ React.createElement("div", { key: item.key, className: "flex items-center gap-2 rounded-lg border p-2 transition-colors motion-reduce:transition-none " + (count > 0 ? "border-indigo-300 bg-indigo-50/40" : "border-slate-200 bg-white") }, /* @__PURE__ */ React.createElement("span", { className: "text-sm flex-shrink-0 w-5 text-center", "aria-hidden": "true" }, item.emoji), /* @__PURE__ */ React.createElement("div", { className: "flex-1 min-w-0" }, /* @__PURE__ */ React.createElement("span", { className: "text-xs font-semibold text-slate-700" }, item.label), /* @__PURE__ */ React.createElement("span", { className: "block text-xs text-slate-600 leading-tight" }, item.desc)), /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-1 shrink-0" }, /* @__PURE__ */ React.createElement(
        "button",
        {
          type: "button",
          onClick: () => handleMixChange(item.key, count - 1),
          disabled: isProcessing || count <= 0,
          "aria-label": qzText("decrease_format_aria", "Decrease {format}", { format: item.label }),
          className: "inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-300 bg-white text-sm font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-40 transition-colors motion-reduce:transition-none"
        },
        "\u2212"
      ), /* @__PURE__ */ React.createElement(
        "input",
        {
          type: "number",
          min: "0",
          max: maxVal,
          value: count,
          onChange: (event) => handleMixChange(item.key, event.target.value),
          "aria-label": qzText("format_count_aria", "{format} count", { format: item.label }),
          className: "w-11 text-center text-sm border border-slate-300 rounded-md p-1 focus:ring-indigo-200 focus:border-indigo-300 bg-white"
        }
      ), /* @__PURE__ */ React.createElement(
        "button",
        {
          type: "button",
          onClick: () => handleMixChange(item.key, count + 1),
          disabled: isProcessing || count >= maxVal,
          "aria-label": qzText("increase_format_aria", "Increase {format}", { format: item.label }),
          className: "inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-300 bg-white text-sm font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-40 transition-colors motion-reduce:transition-none"
        },
        "+"
      )));
    }))), hasAnyFormatRules && /* @__PURE__ */ React.createElement("div", { "data-quiz-context-format-options": true, className: "border-t border-slate-200 pt-3 space-y-3" }, /* @__PURE__ */ React.createElement("div", { className: "text-xs font-black uppercase tracking-wider text-slate-600" }, qzText("format_options_heading", "Options for selected formats")), hasFillBlank && /* @__PURE__ */ React.createElement("label", { className: "block text-xs font-semibold text-slate-800" }, qzText("fill_policy", "Fill-in-the-blank: what matters?"), /* @__PURE__ */ React.createElement("select", { value: assessmentOptions.fillBlankPolicy, onChange: (event) => setAssessmentOptions({ ...assessmentOptions, fillBlankPolicy: event.target.value }), className: "block w-full mt-1 text-xs rounded border-slate-300" }, /* @__PURE__ */ React.createElement("option", { value: "normalized" }, qzText("fill_normalized", "Concept recall \u2014 ignore case and surrounding spaces")), /* @__PURE__ */ React.createElement("option", { value: "exact" }, qzText("fill_exact", "Exact spelling and case")), /* @__PURE__ */ React.createElement("option", { value: "review-variants" }, qzText("fill_review", "Concept recall \u2014 send other variants for teacher review")))), hasSequence && /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("label", { className: "block text-xs font-semibold text-slate-800" }, qzText("sequence_mode", "Sequence activity"), /* @__PURE__ */ React.createElement("select", { value: assessmentOptions.sequenceMode, onChange: (event) => setAssessmentOptions({ ...assessmentOptions, sequenceMode: event.target.value }), className: "block w-full mt-1 text-xs rounded border-slate-300" }, /* @__PURE__ */ React.createElement("option", { value: "diagnostic" }, qzText("sequence_diagnostic", "Diagnose, arrange, and identify the principle")), /* @__PURE__ */ React.createElement("option", { value: "arrange-explain" }, qzText("sequence_short", "Arrange and identify the principle")))), /* @__PURE__ */ React.createElement("label", { className: "flex gap-2 text-xs text-slate-800" }, /* @__PURE__ */ React.createElement("input", { type: "checkbox", checked: assessmentOptions.sequenceMaxSteps === 3, onChange: (event) => setAssessmentOptions({ ...assessmentOptions, sequenceMaxSteps: event.target.checked ? 3 : 6 }) }), qzText("sequence_three", "Keep sequences to three steps"))), hasNumeric && /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("label", { className: "block text-xs font-semibold text-slate-800" }, qzText("numeric_weight", "Numeric partial credit: value / units"), /* @__PURE__ */ React.createElement("select", { value: assessmentOptions.numericSettings.valueWeight, onChange: (event) => setAssessmentOptions({ ...assessmentOptions, numericSettings: { ...assessmentOptions.numericSettings, valueWeight: Number(event.target.value) } }), className: "block w-full mt-1 text-xs rounded border-slate-300" }, /* @__PURE__ */ React.createElement("option", { value: "0.5" }, "50% / 50%"), /* @__PURE__ */ React.createElement("option", { value: "0.75" }, "75% / 25%"), /* @__PURE__ */ React.createElement("option", { value: "1" }, "100% / 0%"))), /* @__PURE__ */ React.createElement("label", { className: "flex gap-2 text-xs text-slate-800" }, /* @__PURE__ */ React.createElement("input", { type: "checkbox", checked: assessmentOptions.numericSettings.allowEquivalentUnits, onChange: (event) => setAssessmentOptions({ ...assessmentOptions, numericSettings: { ...assessmentOptions.numericSettings, allowEquivalentUnits: event.target.checked } }) }), qzText("numeric_convert", "Accept supported equivalent units after conversion"))), hasReasoningPair && /* @__PURE__ */ React.createElement("label", { className: "flex gap-2 text-xs text-slate-800" }, /* @__PURE__ */ React.createElement("input", { type: "checkbox", checked: assessmentOptions.requireReasoning, onChange: (event) => setAssessmentOptions({ ...assessmentOptions, requireReasoning: event.target.checked }) }), qzText("require_reasoning", "Ask for a brief explanation in Relation Mismatch and Answer + Evidence (unscored)"))));
  })()), /* @__PURE__ */ React.createElement("div", { className: "rounded-xl border border-indigo-200 bg-indigo-50/50 px-3 py-2.5" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center justify-between gap-2 flex-wrap" }, /* @__PURE__ */ React.createElement("span", { id: pfx + "quiz-reflection-label", className: "text-xs font-bold text-indigo-900 flex items-center gap-1" }, qzText("section_reflection", "3. Closing reflection"), " ", /* @__PURE__ */ React.createElement("span", { className: "font-semibold text-indigo-700" }, qzText("reflection_unscored", "(unscored)")), /* @__PURE__ */ React.createElement(SafeInfoTooltip, { text: qzText("reflection_tooltip", "Optional prompts shown after the assessment. They never affect the score.") })), /* @__PURE__ */ React.createElement("div", { id: pfx + "quiz-reflection-count", "data-help-key": "quiz_reflection_count", role: "group", "aria-labelledby": pfx + "quiz-reflection-label", className: "grid w-full min-w-0 grid-cols-3 gap-1 rounded-lg border border-indigo-200 bg-white p-0.5 shadow-sm" }, [0, 1, 2, 3, 4, 5].map((n) => {
    const active = reflectionTotal === n;
    const label = n === 0 ? t("common.none") || "None" : n === 1 ? qzText("reflection_one", "1 prompt") : n === 2 ? qzText("reflection_two", "2 prompts") : qzText("reflection_count", "{count} prompts", { count: n });
    return /* @__PURE__ */ React.createElement(
      "button",
      {
        key: n,
        type: "button",
        disabled: isProcessing,
        "aria-pressed": active,
        onClick: () => handleReflectionCountChange(n),
        className: `min-h-11 min-w-0 break-words rounded-md px-1 text-xs font-bold transition-colors motion-reduce:transition-none disabled:opacity-40 ${active ? "bg-indigo-600 text-white shadow-sm" : "text-indigo-900 hover:bg-indigo-50"}`
      },
      label
    );
  })))), /* @__PURE__ */ React.createElement("div", { className: "rounded-xl border border-slate-200 bg-white overflow-hidden" }, /* @__PURE__ */ React.createElement("button", { type: "button", "data-help-key": "quiz_scoring_section", onClick: () => setScoringOpen(!scoringOpen), "aria-expanded": scoringOpen, className: "w-full px-3 py-2.5 flex items-center justify-between text-xs font-bold text-slate-700 hover:text-indigo-700 hover:bg-indigo-50/50" }, /* @__PURE__ */ React.createElement("span", null, qzText("section_scoring", "4. Scoring and feedback")), /* @__PURE__ */ React.createElement(ChevronDown, { size: 14, className: "transition-transform motion-reduce:transition-none " + (scoringOpen ? "rotate-180" : "") })), scoringOpen && /* @__PURE__ */ React.createElement("div", { className: "px-3 pb-3 pt-1 space-y-3 bg-slate-50/60" }, /* @__PURE__ */ React.createElement("label", { className: "flex items-start gap-2 text-xs text-slate-700" }, /* @__PURE__ */ React.createElement("input", { type: "checkbox", checked: scoringPolicy.partialCredit, onChange: (event) => setScoringPolicy(Object.assign({}, scoringPolicy, { partialCredit: event.target.checked })), className: "mt-0.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-400" }), /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("strong", null, qzText("partial_credit_label", "Allow partial credit")), /* @__PURE__ */ React.createElement("span", { className: "block text-xs text-slate-600" }, qzText("partial_credit_desc", "Applies to multi-select, multi-step diagnostics, answer + evidence, and numeric value/unit checks.")))), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("label", { htmlFor: pfx + "quiz-live-response-policy", className: "block text-xs font-semibold text-slate-700 mb-1" }, qzText("live_policy_label", "Live session response policy")), /* @__PURE__ */ React.createElement(
    "select",
    {
      id: pfx + "quiz-live-response-policy",
      value: scoringPolicy.confidence ? "confidence" : "accuracy",
      onChange: (event) => setScoringPolicy(Object.assign({}, scoringPolicy, {
        accuracy: true,
        confidence: event.target.value === "confidence"
      })),
      className: "w-full text-xs border-slate-300 rounded-md p-2 bg-white"
    },
    /* @__PURE__ */ React.createElement("option", { value: "accuracy" }, qzText("policy_accuracy", "Accuracy \u2014 correctness, never speed")),
    /* @__PURE__ */ React.createElement("option", { value: "confidence" }, qzText("policy_confidence", "Confidence check \u2014 accuracy + learner certainty"))
  ), /* @__PURE__ */ React.createElement("p", { className: "text-xs text-slate-600 mt-1" }, scoringPolicy.confidence ? qzText("policy_confidence_desc", "Learners report how sure they were after answering. Confidence never changes correctness or points.") : qzText("policy_accuracy_desc", "Uses the answer key and configured partial credit. Response speed never changes points."))), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("label", { htmlFor: pfx + "quiz-written-scoring", className: "block text-xs font-semibold text-slate-700 mb-1" }, qzText("written_feedback_label", "Written-response feedback")), /* @__PURE__ */ React.createElement("select", { id: pfx + "quiz-written-scoring", value: scoringPolicy.writtenResponseMode, onChange: (event) => setScoringPolicy(Object.assign({}, scoringPolicy, { writtenResponseMode: event.target.value })), className: "w-full text-xs border-slate-300 rounded-md p-2 bg-white" }, /* @__PURE__ */ React.createElement("option", { value: "ai-provisional" }, qzText("written_ai", "Immediate AI feedback (provisional)")), /* @__PURE__ */ React.createElement("option", { value: "teacher-review" }, qzText("written_teacher", "Submit for teacher review"))), /* @__PURE__ */ React.createElement("p", { className: "text-xs text-slate-600 mt-1" }, scoringPolicy.writtenResponseMode === "ai-provisional" ? qzText("written_ai_desc", "Students receive immediate guidance; teachers can override it.") : qzText("written_teacher_desc", "Written responses are collected without an automatic correctness judgment."))), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("label", { htmlFor: pfx + "quiz-conventions-policy", className: "block text-xs font-semibold text-slate-700 mb-1" }, qzText("conventions_label", "Writing conventions weight (spelling & grammar)")), /* @__PURE__ */ React.createElement(
    "select",
    {
      id: pfx + "quiz-conventions-policy",
      value: scoringPolicy.conventionsPolicy || "coaching_0",
      onChange: (event) => setScoringPolicy(Object.assign({}, scoringPolicy, { conventionsPolicy: event.target.value })),
      className: "w-full text-xs border-slate-300 rounded-md p-2 bg-white"
    },
    /* @__PURE__ */ React.createElement("option", { value: "coaching_0" }, qzText("conventions_0", "Coaching only (0% \u2014 UDL default)")),
    /* @__PURE__ */ React.createElement("option", { value: "balanced_15" }, qzText("conventions_15", "Balanced conventions (15%)")),
    /* @__PURE__ */ React.createElement("option", { value: "strict_35" }, qzText("conventions_35", "Strict grammar & mechanics (35%)")),
    /* @__PURE__ */ React.createElement("option", { value: "language_50" }, qzText("conventions_50", "Language & grammar focus (50%)"))
  ), /* @__PURE__ */ React.createElement("p", { className: "text-xs text-slate-600 mt-1" }, (scoringPolicy.conventionsPolicy || "coaching_0") === "coaching_0" ? qzText("conventions_0_desc", "Evaluates ideas, evidence, and reasoning only. Never penalizes dictation, ELL phrasing, or spelling.") : qzText("conventions_weighted_desc", "Weights grade-level grammar and mechanics (CCSS L.1\u2013L.2) alongside ideas and evidence on written items."))))), /* @__PURE__ */ React.createElement("div", { className: "rounded-xl border border-slate-200 bg-white overflow-hidden" }, /* @__PURE__ */ React.createElement("button", { type: "button", "data-help-key": "quiz_presets_section", onClick: () => setPresetsOpen(!presetsOpen), "aria-expanded": presetsOpen, className: "w-full px-3 py-2.5 flex items-center justify-between text-xs font-bold text-slate-700 hover:text-indigo-700 hover:bg-indigo-50/50" }, /* @__PURE__ */ React.createElement("span", null, qzText("presets_title", "Save or reuse this setup")), /* @__PURE__ */ React.createElement(ChevronDown, { size: 14, className: "transition-transform motion-reduce:transition-none " + (presetsOpen ? "rotate-180" : "") })), presetsOpen && /* @__PURE__ */ React.createElement("div", { className: "px-3 pb-3 pt-1 space-y-2 bg-slate-50/60" }, savedPresets.length > 0 && /* @__PURE__ */ React.createElement("div", { className: "flex gap-2" }, /* @__PURE__ */ React.createElement("select", { "aria-label": qzText("presets_select_aria", "Saved assessment presets"), value: selectedPresetId, onChange: (event) => applyPreset(event.target.value), className: "flex-1 min-w-0 text-xs border-slate-300 rounded-md p-2 bg-white" }, /* @__PURE__ */ React.createElement("option", { value: "" }, qzText("presets_choose", "Choose a saved preset\u2026")), savedPresets.map((preset) => /* @__PURE__ */ React.createElement("option", { key: preset.id, value: preset.id }, preset.name))), /* @__PURE__ */ React.createElement("button", { type: "button", onClick: deleteSelectedPreset, disabled: !selectedPresetId, className: "px-2 text-xs font-semibold rounded border border-rose-200 text-rose-700 bg-white disabled:opacity-40" }, qzText("presets_delete", "Delete"))), /* @__PURE__ */ React.createElement("div", { className: "flex gap-2" }, /* @__PURE__ */ React.createElement("input", { ref: presetNameRef, "aria-label": qzText("preset_name_aria", "New preset name"), value: presetName, onChange: (event) => {
    setPresetConflict(null);
    setPresetName(event.target.value);
  }, onKeyDown: (event) => {
    if (event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key === "Enter") {
      event.preventDefault();
      savePreset();
    }
  }, maxLength: "50", placeholder: qzText("preset_name_placeholder", "e.g. Friday concept check"), className: "flex-1 min-w-0 text-xs border-slate-300 rounded-md p-2 bg-white" }), /* @__PURE__ */ React.createElement("button", { type: "button", onClick: () => savePreset(), disabled: assessedTotal <= 0, className: "px-3 text-xs font-bold rounded bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-40" }, qzText("preset_save", "Save"))), presetConflict && String(presetConflict.name).trim().toLowerCase() === presetName.trim().toLowerCase() && /* @__PURE__ */ React.createElement("div", { className: "space-y-2 rounded-lg border border-amber-300 bg-amber-50 p-2 text-xs text-amber-950" }, /* @__PURE__ */ React.createElement("p", { role: "alert", className: "break-words" }, qzText("preset_conflict", "A preset named \u201C{name}\u201D already exists. Replace its saved settings?", { name: presetConflict.name })), /* @__PURE__ */ React.createElement("div", { className: "flex flex-wrap gap-2" }, /* @__PURE__ */ React.createElement("button", { type: "button", className: "rounded border border-amber-700 bg-white px-2 py-2 font-semibold", onClick: () => {
    setPresetConflict(null);
    presetNameRef.current?.focus();
    presetNameRef.current?.select();
  } }, qzText("preset_rename", "Choose another name")), /* @__PURE__ */ React.createElement("button", { type: "button", className: "rounded bg-amber-900 px-2 py-2 font-semibold text-white disabled:opacity-40", disabled: assessedTotal <= 0, onClick: () => savePreset(presetConflict) }, qzText("preset_replace", "Replace existing")))), presetStatus && /* @__PURE__ */ React.createElement("p", { role: "status", className: "text-xs text-slate-600" }, presetStatus))), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement(
    ResourceCustomInstructions,
    {
      helpKey: "quiz_custom_instructions",
      t,
      ariaFallback: "Custom instructions for assessment",
      value: quizCustomInstructions,
      onChange: setQuizCustomInstructions,
      placeholderKey: "quiz.custom_placeholder"
    }
  )), (generatedContent?.data?.analysis || history.some((item) => item && item.type === "analysis")) && /* @__PURE__ */ React.createElement("div", { className: "text-xs font-bold text-teal-700 flex items-center gap-1 pt-1 border-t border-teal-100" }, /* @__PURE__ */ React.createElement(CheckCircle, { size: 12 }), " ", t("quiz.context_active"))), clampCount(effectiveMix.mcq || 0, 20) > 0 && /* @__PURE__ */ React.createElement("div", { className: "px-3 pt-2 pb-1 flex items-center gap-2" }, /* @__PURE__ */ React.createElement("label", { htmlFor: pfx + "quiz-visuals-select", className: "text-xs font-bold uppercase tracking-wider text-slate-600 flex-shrink-0" }, t("quiz.visuals_label") || "Visuals:"), /* @__PURE__ */ React.createElement("select", { id: pfx + "quiz-visuals-select", value: mcqVisualMode, onChange: (event) => setMcqVisualMode(event.target.value), disabled: isProcessing, "data-help-key": "quiz_visual_mode_select", className: "flex-1 min-w-0 text-xs font-semibold px-2 py-1 rounded border border-slate-300 bg-white disabled:opacity-50", "aria-label": t("quiz.visuals_aria") || "MCQ visual mode" }, /* @__PURE__ */ React.createElement("option", { value: "none" }, t("quiz.visuals_none") || "\u2205 None (text only)"), /* @__PURE__ */ React.createElement("option", { value: "question" }, t("quiz.visuals_question") || "Question images"), /* @__PURE__ */ React.createElement("option", { value: "options" }, t("quiz.visuals_options") || "Option images"), /* @__PURE__ */ React.createElement("option", { value: "both" }, t("quiz.visuals_both") || "Question + option images"))), !isEmbedded && !aiTextAvailable && /* @__PURE__ */ React.createElement(AiSetupNotice, { t }), !isEmbedded && /* @__PURE__ */ React.createElement(
    "button",
    {
      "data-guided-primary": true,
      type: "button",
      onClick: () => handleGenerate("quiz", null, false, null, {
        quizMode,
        quizMcqCount: clampCount(effectiveMix.mcq || 0, 20),
        quizReflectionCount: reflectionTotal,
        itemTypes: effectiveMix,
        scoringPolicy,
        mcqVisualMode,
        imageStyle,
        assessmentOptions,
        reviewSourceIds: quizMode === "review" ? reviewSourceIds : [],
        reviewConcepts: quizMode === "review" ? reviewConcepts : null,
        criterionIds: quizMode !== "review" ? criterionIds : []
      }),
      "data-help-key": "quiz_generate_button",
      disabled: !hasSourceOrAnalysis || isProcessing || assessedTotal <= 0 || !aiTextAvailable,
      "aria-busy": isProcessing,
      className: "w-full p-3 text-start hover:bg-slate-50 flex justify-between items-center group disabled:opacity-50 disabled:cursor-not-allowed"
    },
    /* @__PURE__ */ React.createElement("span", { className: "text-sm text-slate-600 group-hover:text-indigo-700 transition-colors motion-reduce:transition-none flex items-center gap-2" }, quizMode === "exit-ticket" ? t("quiz.generate") : quizMode === "pre-check" ? t("quiz.generate_pre_check") || "Generate Pre-Check" : quizMode === "formative" ? t("quiz.generate_formative") || "Generate Formative Check" : quizMode === "poll" ? qzText("generate_poll", "Generate Student-Voice Poll") : t("quiz.generate_review") || "Generate Spaced Review", " ", /* @__PURE__ */ React.createElement(Sparkles, { size: 14, className: "text-yellow-600" })),
    /* @__PURE__ */ React.createElement(ArrowRight, { size: 16, className: "text-slate-600 group-hover:text-indigo-600" })
  ));
}

modules.SidebarPractice = { QuizPanel, MathPanel, GlossaryPanel };
})();
