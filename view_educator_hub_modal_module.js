/**
 * AlloFlow EducatorHubModal Module
 * Auto-generated. Source: view_educator_hub_modal_source.jsx
 */
(function() {
  'use strict';
  if (window.AlloModules && window.AlloModules.EducatorHubModal) {
    console.log('[CDN] EducatorHubModal already loaded, skipping');
    return;
  }
  var React = window.React;
  if (!React) { console.error('[EducatorHubModal] React not found on window'); return; }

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
function EducatorIcon({ name, size = 20, fallback = "\u2022" }) {
  const Icon = typeof window !== "undefined" && window.AlloIcons?.[name];
  return /* @__PURE__ */ React.createElement("span", { className: "eh-icon", "aria-hidden": "true" }, Icon ? /* @__PURE__ */ React.createElement(Icon, { size, strokeWidth: 1.9 }) : fallback);
}
function _educatorSearchText(value) {
  return String(value || "").toLowerCase().normalize("NFD").replace(/([a-z])[\u0300-\u036f]+/g, "$1").normalize("NFC").replace(/[^\p{L}\p{M}\p{N}]+/gu, " ").trim();
}
const _educatorKeywords = {
  lesson: "lesson plan planning differentiation scaffold allobot objectives",
  lumen: "find evidence research citations references sources analyze data",
  document: "document builder create export download print handout slides worksheet pdf",
  whiteboard: "draw drawing sketch diagram graphic organizer brainstorming concept map",
  throughline: "unit planning curriculum lesson sequence map standards throughline",
  "page-designer": "allostudio design flyers posters worksheet handout layout",
  "video-studio": "screen recording video captions subtitles screencast",
  "symbol-studio": "picture cards visual schedule supports icons aac communication board",
  allosheet: "spreadsheet table chart data analysis csv excel",
  directions: "lesson directions choice board instructions checklist steps response options",
  "teaching-workspace": "present teach live rehearse projector paper responses classroom routines exit ticket",
  "polls-signups": "quick poll exit ticket word cloud survey signups signup parent conference meeting qr",
  "teacher-dashboard": "student work class results submissions feedback review progress trends dashboard grades",
  "assessment-center": "progress monitoring rti mtss cbm intervention screening curriculum based measurement probes",
  "dynamic-assessment": "test teach retest graduated prompts learning potential iep goals",
  "behavior-lens": "abc fba bip behavior behaviour observations intervention positive supports dbr",
  "report-writer": "clinical report writing assessment narrative review",
  "pdf-accessibility": "fix accessible files remediation pdf word docx powerpoint pptx saved project json audit",
  "accessibility-lab": "student preview accessibility wcag keyboard screen reader simulate contrast",
  "community-catalog": "shared resources open lessons templates library oer",
  "research-suite": "studies study irb consent instruments survey fidelity",
  "professional-development": "professional learning training pd course certificate",
  "leadership-hub": "admin principal walkthroughs meetings leadership school equity evaluation",
  "school-rewards": "recognition points rewards prize shop pbis",
  "communications-studio": "letters family parent update email newsletter report card comments draft",
  "family-bridge": "translation translate interpreter multilingual family parent conference languages"
};
function _educatorRoutines(tr) {
  return [
    {
      id: "lesson",
      icon: "Presentation",
      title: tr("educator_hub.routine_lesson", "Plan and rehearse a lesson"),
      outcome: tr("educator_hub.outcome_lesson", "Prepare a learning goal, response choices and a short rehearsal."),
      steps: [
        ["lesson", tr("educator_hub.step_lesson_goal", "Choose one idea students should understand. Ask AlloBot for a lesson with a worked example, or use a lesson you already have.")],
        ["directions", tr("educator_hub.step_lesson_choice", "Write the goal in student language. Offer two ways to show the same idea, such as a sketch with labels or a spoken explanation.")],
        ["teaching-workspace", tr("educator_hub.step_lesson_rehearse", "Rehearse the first prompt. Check what students will see and try the paper response option before you present.")]
      ]
    },
    {
      id: "check",
      icon: "ListChecks",
      title: tr("educator_hub.routine_check", "Check understanding and reteach"),
      outcome: tr("educator_hub.outcome_check", "Use a three-part exit ticket to decide what to model next."),
      steps: [
        ["teaching-workspace", tr("educator_hub.step_check_exit", "Try the exit ticket on paper or on screen. Ask for an example, a reason and a second attempt with a new example."), "exit"],
        ["teacher-dashboard", tr("educator_hub.step_check_evidence", "Compare a few responses with the goal. Use the work you collected if it is outside the dashboard. Check whether the barrier was the concept or how students could respond.")],
        ["whiteboard", tr("educator_hub.step_check_reteach", "Model one missed connection with a diagram. Use a fresh example to see whether the explanation changes.")]
      ]
    },
    {
      id: "access",
      icon: "Eye",
      title: tr("educator_hub.routine_access", "Make a handout easier to use"),
      outcome: tr("educator_hub.outcome_access", "Remove a reading barrier and check the revised handout."),
      steps: [
        ["pdf-accessibility", tr("educator_hub.step_access_audit", "Choose your file. Check the headings, reading order and text alternatives, then save the revised version.")],
        ["page-designer", tr("educator_hub.step_access_design", "If the layout is still crowded, make a simpler version. Keep the same learning goal and leave space to draw or write.")],
        [null, tr("educator_hub.step_access_verify", "Open the saved copy. Zoom in, use the keyboard and read the directions aloud. Check that someone can complete the task without relying on color alone.")]
      ]
    },
    {
      id: "visual",
      icon: "Layout",
      title: tr("educator_hub.routine_visual", "Build a visual schedule"),
      outcome: tr("educator_hub.outcome_visual", "Create a short sequence a learner can follow independently."),
      steps: [
        ["whiteboard", tr("educator_hub.step_visual_map", "Sketch the first three actions in order. Use one familiar verb for each, such as choose, read and share.")],
        ["symbol-studio", tr("educator_hub.step_visual_symbol", "Pair each verb with a familiar picture. Check that the learner recognizes the action before using the picture as a cue.")],
        ["page-designer", tr("educator_hub.step_visual_try", "Place the words and pictures side by side. Print a copy and ask the learner to show what comes next. Revise any unclear cue.")]
      ]
    },
    {
      id: "support",
      icon: "Target",
      title: tr("educator_hub.routine_support", "Review an intervention"),
      outcome: tr("educator_hub.outcome_support", "Compare evidence and choose one support to try again."),
      steps: [
        ["assessment-center", tr("educator_hub.step_support_progress", "Compare work on the same skill across dates. Check the number of opportunities and which supports were available.")],
        ["dynamic-assessment", tr("educator_hub.step_support_prompt", "Try a similar task with a small prompt, then a new one without it. Notice what the learner can do independently.")],
        ["assessment-center", tr("educator_hub.step_support_next", "Choose one adjustment. Record what you will look for and when to check again. Discuss other explanations with your team before making a decision.")]
      ]
    },
    {
      id: "family",
      icon: "MessageSquare",
      title: tr("educator_hub.routine_family", "Prepare for a family conversation"),
      outcome: tr("educator_hub.outcome_family", "Bring a strength, an example and a question for the family."),
      steps: [
        ["teacher-dashboard", tr("educator_hub.step_family_strength", "Find one example of growth in the work. Describe what the learner did and the support that helped.")],
        ["communications-studio", tr("educator_hub.step_family_draft", "Use de-identified notes to draft a short update. Explain one next step in plain language and check the facts before sharing.")],
        ["family-bridge", tr("educator_hub.step_family_listen", "Ask what works at home. If using translation, confirm the meaning together and agree on one follow-up.")]
      ]
    }
  ];
}
function _educatorQuickTools(tr) {
  return [
    {
      id: "quick-text-leveler",
      category: "differentiate",
      targetId: "lesson",
      icon: "Wand2",
      title: tr("educator_hub.quick_text_leveler_title", "Text Leveler & UDL Lesson Builder"),
      desc: tr("educator_hub.quick_text_leveler_desc", "Adapt a reading or build a differentiated lesson with worked examples and scaffolds."),
      badge: tr("educator_hub.quick_cat_differentiate", "Differentiate")
    },
    {
      id: "quick-choice-directions",
      category: "differentiate",
      targetId: "directions",
      icon: "ListOrdered",
      title: tr("educator_hub.quick_choice_directions_title", "Step-by-Step Directions & Choice Board"),
      desc: tr("educator_hub.quick_choice_directions_desc", "Turn multi-step tasks into clear student checklists with flexible response choices."),
      badge: tr("educator_hub.quick_cat_differentiate", "Differentiate")
    },
    {
      id: "quick-worksheet-designer",
      category: "differentiate",
      targetId: "page-designer",
      icon: "Palette",
      title: tr("educator_hub.quick_worksheet_designer_title", "Accessible Worksheet & Poster Designer"),
      desc: tr("educator_hub.quick_worksheet_designer_desc", "Lay out clean handouts, graphic organizers, and slides with alt text and reading order."),
      badge: tr("educator_hub.quick_cat_differentiate", "Differentiate")
    },
    {
      id: "quick-exit-ticket",
      category: "assess",
      targetId: "teaching-workspace",
      action: "exit",
      icon: "Presentation",
      title: tr("educator_hub.quick_exit_ticket_title", "3-Part Exit Ticket Generator"),
      desc: tr("educator_hub.quick_exit_ticket_desc", "Launch a ready-to-use Show, Explain, and Transfer exit ticket on paper or digital."),
      badge: tr("educator_hub.quick_cat_assess", "Assess")
    },
    {
      id: "quick-poll-qr",
      category: "assess",
      targetId: "polls-signups",
      icon: "Calendar",
      title: tr("educator_hub.quick_poll_qr_title", "Instant QR Poll & Word Cloud"),
      desc: tr("educator_hub.quick_poll_qr_desc", "Run a 30-second check-in, survey, or live word cloud by QR code without student accounts."),
      badge: tr("educator_hub.quick_cat_assess", "Assess")
    },
    {
      id: "quick-cbm-rti",
      category: "assess",
      targetId: "assessment-center",
      icon: "TrendingUp",
      title: tr("educator_hub.quick_cbm_rti_title", "CBM Probe & MTSS Progress Tracker"),
      desc: tr("educator_hub.quick_cbm_rti_desc", "Track screening benchmarks, fluency probes, and Tier 2/3 intervention logs."),
      badge: tr("educator_hub.quick_cat_assess", "Assess")
    },
    {
      id: "quick-iep-dynamic",
      category: "iep",
      targetId: "dynamic-assessment",
      icon: "Target",
      title: tr("educator_hub.quick_iep_dynamic_title", "Dynamic Assessment & IEP Goal Probe"),
      desc: tr("educator_hub.quick_iep_dynamic_desc", "Run test-teach-retest with graduated prompts to see which scaffolds lift independence."),
      badge: tr("educator_hub.quick_cat_iep", "IEP & Support")
    },
    {
      id: "quick-behavior-abc",
      category: "iep",
      targetId: "behavior-lens",
      icon: "Eye",
      title: tr("educator_hub.quick_behavior_abc_title", "ABC Observation & Positive Support Plan"),
      desc: tr("educator_hub.quick_behavior_abc_desc", "Record de-identified ABC observations and build FBA/BIP positive supports."),
      badge: tr("educator_hub.quick_cat_iep", "IEP & Support")
    },
    {
      id: "quick-visual-aac",
      category: "iep",
      targetId: "symbol-studio",
      icon: "Layout",
      title: tr("educator_hub.quick_visual_aac_title", "Visual Schedule & AAC Symbol Cards"),
      desc: tr("educator_hub.quick_visual_aac_desc", "Create picture cues, first-then boards, and accessible communication supports."),
      badge: tr("educator_hub.quick_cat_iep", "IEP & Support")
    },
    {
      id: "quick-family-update",
      category: "family",
      targetId: "communications-studio",
      icon: "MessageSquare",
      title: tr("educator_hub.quick_family_update_title", "Family Update & Report Card Comments"),
      desc: tr("educator_hub.quick_family_update_desc", "Draft warm, plain-language family letters and comments from de-identified notes."),
      badge: tr("educator_hub.quick_cat_family", "Family & Translate")
    },
    {
      id: "quick-multilingual-bridge",
      category: "family",
      targetId: "family-bridge",
      icon: "Languages",
      title: tr("educator_hub.quick_multilingual_bridge_title", "Multilingual Family Conversation Bridge"),
      desc: tr("educator_hub.quick_multilingual_bridge_desc", "Translate family updates and conference dialogue across home languages."),
      badge: tr("educator_hub.quick_cat_family", "Family & Translate")
    },
    {
      id: "quick-pdf-fixer",
      category: "accessibility",
      targetId: "pdf-accessibility",
      icon: "ShieldCheck",
      title: tr("educator_hub.quick_pdf_fixer_title", "PDF / DOCX / PPTX Accessibility Fixer"),
      desc: tr("educator_hub.quick_pdf_fixer_desc", "Audit headings, reading order, contrast, and alt text locally on your device."),
      badge: tr("educator_hub.quick_cat_accessibility", "Accessibility")
    },
    {
      id: "quick-a11y-preview",
      category: "accessibility",
      targetId: "accessibility-lab",
      icon: "MousePointerClick",
      title: tr("educator_hub.quick_a11y_preview_title", "Student Accessibility Simulator"),
      desc: tr("educator_hub.quick_a11y_preview_desc", "Preview keyboard focus, contrast themes, and screen reader announcements."),
      badge: tr("educator_hub.quick_cat_accessibility", "Accessibility")
    }
  ];
}
function _educatorExitTicket(tr, topic, evidence) {
  const step = (id, title, publicPrompt, say, lookFor, nextMove) => ({
    stepId: "exit-" + id,
    title,
    publicPrompt,
    privateCue: { say, lookFor, nextMove },
    activity: { kind: id === "show" ? "observe" : "compare-revise", allowPaper: true, allowDigital: true },
    paper: { enabled: true, responseLines: 2, includeDiagramSpace: id === "show" }
  });
  return {
    title: topic ? tr("educator_hub.ticket_topic_title", "Exit ticket \xB7 {topic}", { topic }) : tr("educator_hub.ticket_title", "Exit ticket \xB7 Show, explain, try again"),
    steps: [
      step(
        "show",
        tr("educator_hub.ticket_show", "Show an example"),
        topic ? tr("educator_hub.ticket_topic_prompt", "Think about {topic}. Draw, write or describe one example.", { topic }) : tr("educator_hub.ticket_show_prompt", "Think of the idea we worked on today. Draw, write or describe one example."),
        tr("educator_hub.ticket_show_say", "Restate the goal and offer quiet thinking time."),
        evidence || tr("educator_hub.ticket_show_look", "An example that shows the key feature of the idea."),
        tr("educator_hub.ticket_show_next", "If getting started is hard, offer a choice of two examples.")
      ),
      step(
        "why",
        tr("educator_hub.ticket_why", "Explain your thinking"),
        tr("educator_hub.ticket_why_prompt", "Which detail makes your example fit? Point to it or finish the sentence \u201CThis fits because\u2026\u201D"),
        tr("educator_hub.ticket_why_say", "Invite students to use a gesture, a label or their own words."),
        tr("educator_hub.ticket_why_look", "A connection between the detail and the idea."),
        tr("educator_hub.ticket_why_next", "Model the connection once if students only repeat the example.")
      ),
      step(
        "transfer",
        tr("educator_hub.ticket_transfer", "Try a new example"),
        tr("educator_hub.ticket_transfer_prompt", "Give a different example. What changed? What still makes it fit?"),
        tr("educator_hub.ticket_transfer_say", "Let students change how they respond. Keep the goal the same."),
        tr("educator_hub.ticket_transfer_look", "The same key feature in a new situation, with less prompting."),
        tr("educator_hub.ticket_transfer_next", "Choose a contrasting example for tomorrow if the key feature is still unclear.")
      )
    ]
  };
}
const _educatorTabProgress = /* @__PURE__ */ new Map();
function _readEducatorProgress(key, routines) {
  let raw = _educatorTabProgress.get(key);
  try {
    if (!raw) raw = JSON.parse(sessionStorage.getItem(key));
  } catch (_) {
  }
  const done = {};
  for (const routine of routines) {
    const saved = raw?.done?.[routine.id];
    if (Array.isArray(saved)) done[routine.id] = routine.steps.map((_, i) => saved[i] === true);
  }
  return { active: routines.some((r) => r.id === raw?.active) ? raw.active : "", done, resume: raw?.resume === true };
}
const _EDUCATOR_BATCH_MAX_FILES = 60;
function _educatorBatchMemoryBudget() {
  const deviceGb = typeof navigator !== "undefined" && Number.isFinite(Number(navigator.deviceMemory)) ? Math.max(1, Number(navigator.deviceMemory)) : 4;
  const totalMb = Math.max(48, Math.min(128, Math.floor(deviceGb * 24)));
  const fileMb = Math.min(64, totalMb);
  return { perFileBytes: fileMb * 1024 * 1024, totalBytes: totalMb * 1024 * 1024 };
}
let _educatorAlloSheetBridgePromise = null;
function _educatorAlloSheetBridgeUrl() {
  const fallback = "https://alloflow-cdn.pages.dev/allo_sheet/host_bridge.js?v=5";
  try {
    const loc = window.location || {};
    const host = String(loc.hostname || "");
    const pathname = String(loc.pathname || "");
    const isLocal = /^(localhost|127\.0\.0\.1|\[::1\])$/i.test(host);
    const isDesktopBundled = !!window._isDesktopBundledApp || isLocal && pathname.indexOf("/app/") === 0;
    const isAlloHosted = /^alloflow-cdn\.pages\.dev$/i.test(host) || /^(?:(?:www|app|cdn)\.)?alloflow\.org$/i.test(host);
    if (isDesktopBundled || isLocal || isAlloHosted) {
      return new URL("allo_sheet/host_bridge.js?v=5", loc.href).toString();
    }
  } catch (_) {
  }
  return fallback;
}
function _loadEducatorAlloSheetBridge() {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return Promise.reject(new Error("AlloSheet requires a browser environment."));
  }
  if (window.AlloSheetHostBridge && typeof window.AlloSheetHostBridge.open === "function") {
    return Promise.resolve(window.AlloSheetHostBridge);
  }
  if (_educatorAlloSheetBridgePromise) return _educatorAlloSheetBridgePromise;
  _educatorAlloSheetBridgePromise = new Promise((resolve, reject) => {
    const primaryUrl = _educatorAlloSheetBridgeUrl();
    const loadFrom = (url, allowFallback) => {
      const script = document.createElement("script");
      try {
        if (typeof window.__alloConfigureTrustedScript !== "function") throw new Error("Trusted script delivery is unavailable.");
        window.__alloConfigureTrustedScript(script, url);
      } catch (error) {
        reject(error);
        return;
      }
      script.async = true;
      script.dataset.alloSheetBridge = "true";
      const retryOrReject = (msg) => {
        try {
          script.remove();
        } catch (_) {
        }
        if (allowFallback && typeof window.__alloTrustedScriptFallbackUrl === "function") {
          const fb = window.__alloTrustedScriptFallbackUrl(primaryUrl);
          if (fb && fb !== url) {
            loadFrom(fb, false);
            return;
          }
        }
        reject(new Error(msg));
      };
      script.onload = () => {
        if (window.AlloSheetHostBridge && typeof window.AlloSheetHostBridge.open === "function") {
          resolve(window.AlloSheetHostBridge);
        } else {
          retryOrReject("AlloSheet loaded without its host bridge.");
        }
      };
      script.onerror = () => retryOrReject("AlloSheet could not be loaded.");
      if (document.head) document.head.appendChild(script);
      else reject(new Error("Document head unavailable."));
    };
    loadFrom(primaryUrl, true);
  }).catch((error) => {
    _educatorAlloSheetBridgePromise = null;
    throw error;
  });
  return _educatorAlloSheetBridgePromise;
}
function _educatorAlloSheetTheme() {
  if (typeof document === "undefined") return "dark";
  const root = document.documentElement;
  const body = document.body;
  if (root && root.classList.contains("theme-contrast") || body && body.classList.contains("theme-contrast")) return "contrast";
  if (root && root.classList.contains("theme-light") || body && body.classList.contains("theme-light")) return "light";
  return "dark";
}
function _ensureEducatorHubA11yCss() {
  if (typeof document === "undefined" || !document.head || typeof document.getElementById !== "function" || typeof document.createElement !== "function") return;
  if (document.getElementById("allo-educator-hub-a11y-css")) return;
  const st = document.createElement("style");
  st.id = "allo-educator-hub-a11y-css";
  st.textContent = [
    '[data-educator-hub-modal="true"] button,[data-educator-hub-modal="true"] a,[data-educator-hub-modal="true"] input,[data-educator-hub-modal="true"] select,[data-educator-hub-modal="true"] summary{touch-action:manipulation;}',
    '[data-educator-hub-modal="true"] [data-hub-id] [data-hub-launch="true"]{padding-inline-end:min(3.5rem,60px);}',
    '[data-educator-hub-modal="true"] button:focus-visible,[data-educator-hub-modal="true"] a:focus-visible,[data-educator-hub-modal="true"] input:focus-visible,[data-educator-hub-modal="true"] select:focus-visible,[data-educator-hub-modal="true"] summary:focus-visible{outline:2px solid #4f46e5;outline-offset:2px;}',
    '@media (forced-colors: active){[data-educator-hub-modal="true"]{border:2px solid CanvasText !important;}[data-educator-hub-modal="true"] button:focus-visible,[data-educator-hub-modal="true"] a:focus-visible,[data-educator-hub-modal="true"] input:focus-visible,[data-educator-hub-modal="true"] select:focus-visible,[data-educator-hub-modal="true"] summary:focus-visible{outline:2px solid Highlight;outline-offset:2px;}}',
    '@media (prefers-reduced-motion: reduce){[data-educator-hub-modal="true"],[data-educator-hub-modal="true"] *,[data-educator-hub-modal="true"] *::before,[data-educator-hub-modal="true"] *::after{animation-duration:0.01ms !important;animation-iteration-count:1 !important;transition-duration:0.01ms !important;scroll-behavior:auto !important;}}',
    '@media print{[data-educator-hub-modal="true"],div.fixed:has(>[data-educator-hub-modal="true"]){display:none !important;}}',
    "@media screen {",
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-educator-hub-modal="true"][data-educator-hub-modal="true"][role="dialog"], [data-educator-hub-modal="true"][data-educator-hub-modal="true"][data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) { background-color: var(--allo-rt-surface-raised, #fffaf5) !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-educator-hub-modal="true"] :where(div,section,article,aside,header,footer,p,code,label,span,li)[class*="bg-"]:not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]):not([class~="bg-emerald-600"]):not([class~="bg-emerald-700"]):not([class~="bg-teal-600"]):not([class~="bg-teal-700"]):not([class~="bg-purple-600"]):not([class~="bg-purple-700"]):not([class~="bg-violet-600"]):not([class~="bg-violet-700"]):not([class~="bg-blue-600"]):not([class~="bg-blue-700"]):not([class~="bg-sky-700"]):not([class~="bg-cyan-700"]):not([class~="bg-rose-600"]):not([class~="bg-rose-700"]):not([class~="bg-amber-700"]):not([class~="bg-orange-700"]):not([class~="bg-pink-700"]):not([class~="bg-green-700"]):not([class~="bg-slate-700"]):not([class~="bg-slate-800"]):not([class~="bg-slate-900"]):not([class~="from-indigo-600"]):not([class~="from-indigo-700"]), [data-educator-hub-modal="true"][data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-hub-launch="true"] { background: var(--allo-rt-surface, #fff3e8) !important; background-image: none !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-educator-hub-modal="true"] :where(h1,h2,h3,h4,p,span,strong,em,li,label,legend,summary,div) { color: var(--allo-rt-fg, #432714) !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-educator-hub-modal="true"][data-educator-hub-modal="true"][role="dialog"] button:not(:disabled):not([aria-pressed="true"]):not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]):not([class~="from-indigo-600"]):not([class~="from-indigo-700"]) { background: var(--allo-rt-control, #fffaf5) !important; background-image: none !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-educator-hub-modal="true"][data-educator-hub-modal="true"][data-educator-hub-modal="true"][data-educator-hub-modal="true"][role="dialog"] button:is([aria-pressed="true"],[class~="bg-indigo-600"],[class~="bg-indigo-700"],[class~="from-indigo-600"],[class~="from-indigo-700"]):not(:disabled) { background: var(--allo-rt-link, #1d4ed8) !important; background-image: none !important; border-color: var(--allo-rt-link, #1d4ed8) !important; color: #ffffff !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-educator-hub-modal="true"][data-educator-hub-modal="true"][data-educator-hub-modal="true"][data-educator-hub-modal="true"][role="dialog"] button:is([aria-pressed="true"],[class~="bg-indigo-600"],[class~="bg-indigo-700"],[class~="from-indigo-600"],[class~="from-indigo-700"]):not(:disabled) * { color: #ffffff !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-educator-hub-modal="true"][data-educator-hub-modal="true"][data-educator-hub-modal="true"][data-educator-hub-modal="true"][role="dialog"] button:disabled { background: var(--allo-rt-surface-muted, #f6dcc9) !important; border: 1.5px dashed var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-muted, #6b4423) !important; opacity: 1 !important; cursor: not-allowed !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-educator-hub-modal="true"][data-educator-hub-modal="true"][data-educator-hub-modal="true"][data-educator-hub-modal="true"][role="dialog"] button:disabled * { color: var(--allo-rt-muted, #6b4423) !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-educator-hub-modal="true"] :is(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),textarea,select) { background-color: var(--allo-rt-control, #fffaf5) !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-educator-hub-modal="true"][data-educator-hub-modal="true"][role="dialog"], [data-educator-hub-modal="true"][data-educator-hub-modal="true"][data-reading-theme="dark"] { background-color: #1e293b !important; border-color: #475569 !important; color: #f1f5f9 !important; color-scheme: dark; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-educator-hub-modal="true"] :where(div,section,article,aside,header,footer,p,code,label,span,li)[class*="bg-"]:not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]):not([class~="bg-emerald-600"]):not([class~="bg-emerald-700"]):not([class~="bg-teal-600"]):not([class~="bg-teal-700"]):not([class~="bg-purple-600"]):not([class~="bg-purple-700"]):not([class~="bg-violet-600"]):not([class~="bg-violet-700"]):not([class~="bg-blue-600"]):not([class~="bg-blue-700"]):not([class~="bg-sky-700"]):not([class~="bg-cyan-700"]):not([class~="bg-rose-600"]):not([class~="bg-rose-700"]):not([class~="bg-amber-700"]):not([class~="bg-orange-700"]):not([class~="bg-pink-700"]):not([class~="bg-green-700"]):not([class~="from-indigo-600"]):not([class~="from-indigo-700"]) { background-color: #0f172a !important; background-image: none !important; border-color: #475569 !important; color: #f1f5f9 !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-educator-hub-modal="true"] :where(h1,h2,h3,h4,p,span,strong,em,li,label,legend,summary,div) { color: #f1f5f9 !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-educator-hub-modal="true"][data-educator-hub-modal="true"][data-educator-hub-modal="true"][data-educator-hub-modal="true"][role="dialog"] button:is([aria-pressed="true"],[class~="bg-indigo-600"],[class~="bg-indigo-700"],[class~="from-indigo-600"],[class~="from-indigo-700"]):not(:disabled) { background-color: #4338ca !important; background-image: none !important; border-color: #a5b4fc !important; color: #ffffff !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-educator-hub-modal="true"][data-educator-hub-modal="true"][data-educator-hub-modal="true"][data-educator-hub-modal="true"][role="dialog"] button:is([aria-pressed="true"],[class~="bg-indigo-600"],[class~="bg-indigo-700"],[class~="from-indigo-600"],[class~="from-indigo-700"]):not(:disabled) * { color: #ffffff !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-educator-hub-modal="true"] :is([class~="bg-indigo-600"],[class~="bg-indigo-700"],[class~="bg-emerald-600"],[class~="bg-emerald-700"],[class~="bg-teal-600"],[class~="bg-teal-700"],[class~="bg-purple-600"],[class~="bg-purple-700"],[class~="bg-violet-600"],[class~="bg-violet-700"],[class~="bg-blue-600"],[class~="bg-blue-700"],[class~="bg-sky-700"],[class~="bg-cyan-700"],[class~="bg-rose-600"],[class~="bg-rose-700"],[class~="bg-amber-700"],[class~="bg-orange-700"],[class~="bg-pink-700"],[class~="bg-green-700"],[class~="from-indigo-600"],[class~="from-indigo-700"]) * { color: #ffffff !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-educator-hub-modal="true"][data-educator-hub-modal="true"][role="dialog"] button:not(:disabled):not([aria-pressed="true"]):not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]):not([class~="from-indigo-600"]):not([class~="from-indigo-700"]) { background-color: #0f172a !important; background-image: none !important; border-color: #64748b !important; color: #f8fafc !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-educator-hub-modal="true"][data-educator-hub-modal="true"][role="dialog"] button:not(:disabled):not([aria-pressed="true"]):not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]):not([class~="from-indigo-600"]):not([class~="from-indigo-700"]) * { color: #f8fafc !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-educator-hub-modal="true"][data-educator-hub-modal="true"][data-educator-hub-modal="true"][data-educator-hub-modal="true"][role="dialog"] button:disabled { background-color: #0f172a !important; border: 1px dashed #475569 !important; color: #94a3b8 !important; opacity: 1 !important; cursor: not-allowed !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-educator-hub-modal="true"][data-educator-hub-modal="true"][data-educator-hub-modal="true"][data-educator-hub-modal="true"][role="dialog"] button:disabled * { color: #94a3b8 !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-educator-hub-modal="true"][data-educator-hub-modal="true"][role="dialog"] :is(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),textarea,select) { background-color: #0f172a !important; border-color: #64748b !important; color: #f8fafc !important; color-scheme: dark !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-educator-hub-modal="true"][data-educator-hub-modal="true"][role="dialog"] select { appearance: auto !important; -webkit-appearance: menulist !important; background-image: none !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-educator-hub-modal="true"] :is(input,textarea)::placeholder { color: #cbd5e1 !important; opacity: 1 !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-educator-hub-modal="true"] :focus-visible { outline: 3px solid #fbbf24 !important; outline-offset: 2px !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-educator-hub-modal="true"][data-educator-hub-modal="true"][role="dialog"], [data-educator-hub-modal="true"][data-educator-hub-modal="true"][data-reading-theme="highContrast"] { background-color: #000000 !important; border: 2px solid #ffff00 !important; color: #ffffff !important; color-scheme: dark; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-educator-hub-modal="true"] :where(div,section,article,aside,header,footer,p,code,label,span,li)[class*="bg-"]:not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]):not([class~="from-indigo-600"]):not([class~="from-indigo-700"]) { background-color: #000000 !important; background-image: none !important; border: 2px solid #ffffff !important; color: #ffffff !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-educator-hub-modal="true"] :where(h1,h2,h3,h4,p,span,strong,em,li,label,legend,summary,div) { color: #ffffff !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-educator-hub-modal="true"] :where(h1,h2,h3,h4,legend) { color: #ffff00 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-educator-hub-modal="true"][data-educator-hub-modal="true"][data-educator-hub-modal="true"][data-educator-hub-modal="true"][role="dialog"] button:is([aria-pressed="true"],[class~="bg-indigo-600"],[class~="bg-indigo-700"],[class~="from-indigo-600"],[class~="from-indigo-700"]):not(:disabled) { background-color: #ffff00 !important; background-image: none !important; border: 2px solid #ffff00 !important; color: #000000 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-educator-hub-modal="true"][data-educator-hub-modal="true"][data-educator-hub-modal="true"][data-educator-hub-modal="true"][role="dialog"] button:is([aria-pressed="true"],[class~="bg-indigo-600"],[class~="bg-indigo-700"],[class~="from-indigo-600"],[class~="from-indigo-700"]):not(:disabled) * { color: #000000 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-educator-hub-modal="true"][data-educator-hub-modal="true"][role="dialog"] button:not(:disabled):not([aria-pressed="true"]):not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]):not([class~="from-indigo-600"]):not([class~="from-indigo-700"]) { background-color: #000000 !important; background-image: none !important; border: 2px solid #ffff00 !important; color: #ffff00 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-educator-hub-modal="true"][data-educator-hub-modal="true"][role="dialog"] button:not(:disabled):not([aria-pressed="true"]):not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]):not([class~="from-indigo-600"]):not([class~="from-indigo-700"]) * { color: #ffff00 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-educator-hub-modal="true"][data-educator-hub-modal="true"][data-educator-hub-modal="true"][data-educator-hub-modal="true"][role="dialog"] button:disabled { background-color: #000000 !important; border: 2px dashed #94a3b8 !important; color: #cbd5e1 !important; opacity: 1 !important; cursor: not-allowed !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-educator-hub-modal="true"][data-educator-hub-modal="true"][data-educator-hub-modal="true"][data-educator-hub-modal="true"][role="dialog"] button:disabled * { color: #cbd5e1 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-educator-hub-modal="true"] button span[class*="bg-"] { background-color: #000000 !important; border: 2px solid #ffff00 !important; color: #ffff00 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-educator-hub-modal="true"][data-educator-hub-modal="true"][role="dialog"] :is(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),textarea,select) { background-color: #000000 !important; border: 2px solid #ffffff !important; color: #ffffff !important; color-scheme: dark !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-educator-hub-modal="true"][data-educator-hub-modal="true"][role="dialog"] select { appearance: auto !important; -webkit-appearance: menulist !important; background-image: none !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-educator-hub-modal="true"] :is(input,textarea)::placeholder { color: #ffff00 !important; opacity: 1 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-educator-hub-modal="true"] :focus-visible, [data-educator-hub-modal="true"][data-reading-theme="highContrast"] :focus-visible { outline: 3px solid #ffff00 !important; outline-offset: 2px !important; }',
    "}"
  ].join("\n");
  st.textContent += `
/* The floating avatar can finish loading after focus isolation. Keep it under
   the backdrop for the lifetime of this modal, including at large text sizes. */
body:has([data-educator-hub-modal="true"]) [data-allobot-control-surface="true"]{z-index:259!important}
.eh-overlay{container:educator / inline-size}
.eh-dialog{
  --eh-text:#182641;--eh-muted:#475971;--eh-brand:#4338ca;--eh-edge:#d7dfeb;--eh-face:#fff;--eh-soft:#f5f7fc;--eh-accent:#eeedff;
  color:var(--eh-text);background:var(--eh-face);border:1px solid var(--eh-edge);width:min(100%,64rem);
  height:min(90vh,53rem);height:min(92dvh,53rem);overflow:hidden;display:flex;flex-direction:column;
  text-align:start;overflow-wrap:anywhere;line-height:1.45;font-size:1rem;
}
:is(.theme-dark,html.dark,[data-reading-theme="dark"]) .eh-dialog,.eh-dialog[data-reading-theme="dark"]{
  --eh-text:#f1f5f9;--eh-muted:#cbd5e1;--eh-brand:#c7d2fe;--eh-edge:#475569;--eh-face:#1e293b;--eh-soft:#142033;--eh-accent:#312e81;
}
:is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) .eh-dialog,
.eh-dialog[data-reading-theme]:not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]){
  --eh-text:var(--allo-rt-fg,#432714);--eh-muted:var(--allo-rt-muted,#6b4423);--eh-brand:var(--allo-rt-link,#1d4ed8);
  --eh-edge:var(--allo-rt-border,#a85b2f);--eh-face:var(--allo-rt-surface-raised,#fffaf5);--eh-soft:var(--allo-rt-surface,#fff3e8);--eh-accent:var(--allo-rt-surface-muted,#f6dcc9);
}
.theme-contrast .eh-dialog,.eh-dialog[data-reading-theme="highContrast"]{
  --eh-text:white;--eh-muted:white;--eh-brand:yellow;--eh-edge:white;--eh-face:black;--eh-accent:black;--eh-soft:black;
}
/* Reading palettes can make nested white panels transparent. This is the
   front of the dialog, so it always needs its own opaque surface. */
#educator-hub-dialog{background-color:var(--eh-face)!important}
#educator-hub-dialog .eh-count{color:var(--eh-text)!important}
:is(.theme-dark,[data-reading-theme=dark]) #educator-hub-dialog .eh-tile-icon,
#educator-hub-dialog[data-reading-theme=dark] .eh-tile-icon{background:#263d62!important;color:#e0e7ff!important}
:is(.theme-contrast,[data-reading-theme=highContrast]) #educator-hub-dialog .eh-tile-icon,
#educator-hub-dialog[data-reading-theme=highContrast] .eh-tile-icon{background:black!important;color:yellow!important}
.eh-dialog [hidden]{display:none!important}
.eh-dialog :where(button,select,input,textarea){font:inherit;color:inherit;max-width:100%}
.eh-dialog button,.eh-dialog select{min-height:44px;cursor:pointer}
.eh-dialog button{overflow-wrap:anywhere}
.eh-dialog button:disabled{opacity:.65;cursor:wait}
.eh-dialog :where(button,input,textarea,select,[tabindex]){scroll-margin-block:.6rem}
.eh-dialog :focus-visible{outline:3px solid var(--eh-brand);outline-offset:2px}
.eh-dialog .eh-icon,.eh-dialog .eh-brand,.eh-dialog .eh-tile-icon{display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;line-height:1}
.eh-dialog .eh-icon svg{flex-shrink:0}
.eh-dialog .eh-head,.eh-dialog .eh-row,.eh-dialog .eh-action,.eh-dialog .eh-search,.eh-dialog .eh-field,.eh-dialog .eh-filters,.eh-dialog .eh-progress{
  display:flex;align-items:center;gap:.625rem;
}
.eh-dialog .eh-row,.eh-dialog .eh-filters,.eh-dialog .eh-progress{flex-wrap:wrap}
.eh-dialog .eh-between{justify-content:space-between}
.eh-dialog .eh-head{padding:1.15rem 1.5rem .75rem}
.eh-dialog .eh-brand{width:2.875rem;height:2.875rem;border-radius:.875rem;background:#4338ca;color:white}
.eh-dialog .eh-brand .eh-icon{color:#fff!important}
.eh-dialog .eh-heading{flex:1;min-width:0}
.eh-dialog .eh-heading h2{font-size:1.375rem;font-weight:800;line-height:1.25;letter-spacing:-.025em;margin:0}
.eh-dialog .eh-heading p,.eh-dialog .eh-note{display:block;color:var(--eh-muted);font-size:.875rem;line-height:1.48;margin:.2rem 0 0;unicode-bidi:plaintext}
.eh-dialog .eh-note:empty{margin:0}
.eh-dialog .eh-action,.eh-dialog select{
  border:1px solid var(--eh-edge);background:var(--eh-face);border-radius:.65rem;font-size:.875rem;font-weight:650;
  gap:.45rem;padding:.5rem .85rem;justify-content:center;line-height:1.35;
}
.eh-dialog .eh-action:hover,.eh-dialog .eh-filters button:hover,.eh-dialog .eh-shortcut button:hover{background:var(--eh-soft);border-color:var(--eh-brand);color:var(--eh-brand)}
.eh-dialog .eh-square{padding:0;min-width:44px;width:44px;flex-shrink:0}
.eh-dialog .eh-close{border-color:transparent}
.eh-dialog .eh-nav{display:flex;padding:0 1.5rem;gap:1.5rem;border-bottom:1px solid var(--eh-edge)}
.eh-dialog .eh-nav button{
  display:flex;align-items:center;justify-content:center;text-align:center;gap:.45rem;padding:.625rem .25rem;
  font-weight:700;font-size:.925rem;color:var(--eh-muted);border-bottom:3px solid transparent;margin-bottom:-1px;
}
.eh-dialog .eh-nav button[aria-pressed="true"],.eh-dialog .eh-nav button:hover{border-color:var(--eh-brand);color:var(--eh-brand)}
.eh-dialog .eh-count{padding:.1rem .45rem;border-radius:1rem;background:var(--eh-soft);font-size:.75rem}
.eh-dialog .eh-nav [aria-pressed="true"] .eh-count{background:var(--eh-accent)}
.eh-dialog .eh-scroll{min-height:0;flex:1;overflow:auto;overscroll-behavior:contain;padding:1.125rem 1.5rem 1.5rem;scrollbar-gutter:stable}
.eh-dialog .eh-batch{margin:.5rem 1rem 0}
.eh-dialog .eh-field{min-width:0;flex:1;padding-inline-start:.8rem;border:1px solid #8596ae;background:var(--eh-face);color:var(--eh-muted);border-radius:.65rem}
.eh-dialog .eh-field:focus-within{outline:2px solid var(--eh-brand);outline-offset:2px}
.eh-dialog .eh-field input[type=search]{padding:.35rem 0;border:none;box-shadow:none;outline:none;background:transparent;min-height:44px;min-width:0;flex:1;font-size:1rem;color:var(--eh-text)}
#educator-hub-search:focus{outline:none!important;box-shadow:none!important;background:transparent!important}
.eh-dialog .eh-field input::placeholder{color:var(--eh-muted);opacity:1}
.eh-dialog .eh-field input::-webkit-search-cancel-button{display:none}
.eh-dialog .eh-field .eh-square{border:none}
.eh-dialog .eh-filters{gap:.375rem;padding:.6rem 0;border-bottom:1px solid var(--eh-edge)}
.eh-dialog .eh-filters button{padding:.45rem .7rem;min-width:44px;border:1px solid transparent;border-radius:.6rem;color:var(--eh-muted);font-size:.85rem;font-weight:650}
.eh-dialog .eh-filters select{display:none}
.eh-dialog .eh-action[aria-pressed="true"],.eh-dialog .eh-filters [aria-pressed="true"]{background:var(--eh-accent);border-color:var(--eh-brand);color:var(--eh-brand)}
.eh-dialog .eh-enter,.eh-dialog .eh-total,.eh-dialog .eh-recent,.eh-dialog .eh-results{font-size:.825rem;color:var(--eh-muted)}
.eh-dialog .eh-total{margin-inline-start:auto}
.eh-dialog .eh-recent,.eh-dialog .eh-results{margin-top:.75rem;gap:.5rem}
.eh-dialog .eh-results strong{font-size:.975rem;color:var(--eh-text)}
.eh-dialog .eh-recent .eh-action{font-size:.825rem}
.eh-dialog .eh-grid,.eh-dialog .eh-routines,.eh-dialog .eh-shortcuts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.8rem}
.eh-dialog [data-hub-section-heading]{grid-column:1/-1;margin-top:.65rem}
.eh-dialog [data-hub-section-heading] h3,.eh-dialog .eh-title{
  font-size:1.15rem;text-transform:none;letter-spacing:-.012em;font-weight:800;line-height:1.35;color:var(--eh-text);
}
.eh-dialog [data-hub-section-heading] p{font-size:.85rem;line-height:1.4;color:var(--eh-muted);margin-top:.22rem}
.eh-dialog [data-hub-section-heading] button{border-color:transparent}
.eh-dialog [data-hub-id]{position:relative;display:flex;flex-direction:column;min-width:0}
.eh-dialog [data-hub-launch],.eh-dialog .eh-route{
  background:var(--eh-face);border:1px solid var(--eh-edge);border-radius:.875rem;display:flex;gap:.85rem;
  text-align:start;align-items:flex-start;padding:1rem;flex:1;min-width:0;width:100%;color:var(--eh-text);
  box-shadow:0 2px 4px rgb(30 55 95 / 4%);transition:background-color .14s,border-color .14s,box-shadow .14s;
}
.eh-dialog [data-hub-launch] .font-bold,.eh-dialog .eh-route strong{font-size:1rem;font-weight:750;line-height:1.4;display:block}
.eh-dialog [data-hub-launch]:hover,.eh-dialog .eh-route:hover{border-color:var(--eh-brand);background:var(--eh-soft);box-shadow:0 3px 9px rgb(61 66 155 / 9%)}
.eh-dialog .eh-tile-icon{width:2.45rem;height:2.45rem;border-radius:.72rem;color:var(--eh-brand);background:var(--eh-accent)}
.eh-dialog :is([data-hub-section=plan],.eh-route:nth-child(2n)) .eh-tile-icon{background:#e1f6f1;color:#0f766e}
.eh-dialog :is([data-hub-section=teach],.eh-route:nth-child(3n)) .eh-tile-icon{background:#e5f1ff;color:#1d4ed8}
.eh-dialog [data-hub-section=access] .eh-tile-icon{background:#ffefe0;color:#9a4305}
.eh-dialog [data-hub-section=extend] .eh-tile-icon{background:#f5eaff;color:#7e22ce}
.eh-dialog .eh-tile-icon .eh-icon{color:inherit!important}
.eh-dialog .eh-star{display:inline-flex;justify-content:center;align-items:center;color:#5d708d;border-radius:50%;min-width:44px;flex-shrink:0}
.eh-dialog [data-hub-id]>.eh-star{position:absolute;top:.3rem;inset-inline-end:.3rem}
.eh-dialog .eh-star[aria-pressed=true],.eh-dialog .eh-star:hover{color:#92400e;background:#fff4cd}
.eh-dialog .eh-star[aria-pressed=true] svg,.eh-dialog .eh-star-filter[aria-pressed=true] svg{fill:currentColor}
.eh-dialog .eh-title{font-size:1.25rem;margin:.75rem 0 .35rem}
.eh-dialog .eh-routines{margin-top:1rem}
.eh-dialog .eh-route-match{margin-top:.75rem;justify-content:flex-start;text-align:start;background:var(--eh-soft);color:var(--eh-brand)}
.eh-dialog .eh-routines .eh-route>span:last-child{align-self:stretch;display:flex;flex-direction:column}
.eh-dialog .eh-routines .eh-route-info{margin-top:auto;padding-top:.85rem}
.eh-dialog .eh-route-info{display:flex;align-items:center;gap:.5rem;margin-top:.85rem;font-weight:700;color:var(--eh-brand);font-size:.85rem}
.eh-dialog .eh-quick-badge{display:inline-flex;align-items:center;padding:.12rem .5rem;border-radius:999px;border:1px solid var(--eh-edge);background:var(--eh-soft);color:var(--eh-brand);font-size:.75rem;font-weight:700}
.eh-dialog .eh-progress{margin:.9rem 0;font-size:.875rem;font-weight:700;color:var(--eh-brand)}
.eh-dialog progress{accent-color:var(--eh-brand);height:.8rem;max-width:100%}
.eh-dialog .eh-progress progress{width:9rem;flex:0 1 9rem;height:.55rem;border:0;border-radius:1rem;overflow:hidden;appearance:none;background:var(--eh-edge)}
.eh-dialog .eh-progress progress::-webkit-progress-bar{background:var(--eh-edge)}
.eh-dialog .eh-progress progress::-webkit-progress-value{background:var(--eh-brand);border-radius:1rem}
.eh-dialog .eh-progress progress::-moz-progress-bar{background:var(--eh-brand);border-radius:1rem}
.eh-dialog .eh-steps{display:grid;gap:.65rem;padding:0;margin:0 0 1rem;list-style:none}
.eh-dialog .eh-steps li{display:grid;grid-template-columns:minmax(0,1fr) minmax(11rem,27%);gap:1rem;align-items:center;border:1px solid var(--eh-edge);padding:1rem;border-radius:.8rem}
.eh-dialog .eh-steps label{display:flex;align-items:flex-start;gap:.75rem;cursor:pointer;min-height:44px}
.eh-dialog .eh-steps input[type=checkbox]{width:1.35rem;height:1.35rem;accent-color:var(--eh-brand);margin:0;flex-shrink:0}
.eh-dialog .eh-ticket{margin-top:.15rem}
.eh-dialog .eh-ticket summary{cursor:pointer;min-height:44px;line-height:1.4;padding:.675rem 0;font-size:.9rem;color:var(--eh-brand);font-weight:700}
.eh-dialog .eh-ticket-fields{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(15rem,100%),1fr));gap:.75rem}
.eh-dialog .eh-steps .eh-ticket-fields label{display:grid;grid-template-columns:minmax(0,1fr);min-width:0;gap:.3rem;font-size:.875rem;font-weight:650}
.eh-dialog .eh-ticket input{min-width:0;width:100%;border:1px solid #8596ae;border-radius:.6rem;min-height:44px;padding:.4rem .55rem;font-size:1rem;font-weight:400;background:var(--eh-face)}
.eh-dialog .eh-steps li[data-done=true]{background:var(--eh-soft)}
.eh-dialog .eh-steps .eh-note{font-size:.94rem}
.eh-dialog .eh-action.eh-primary{border:1px solid #4338ca;background:#4338ca;color:#fff}
.eh-dialog .eh-action.eh-primary:hover{background:#3730a3}
.eh-dialog textarea{width:100%;font-size:1rem;border:1px solid var(--eh-edge);padding:.75rem;border-radius:.75rem}
.eh-dialog .eh-label{font-size:1rem;font-weight:750;margin:1rem 0 .55rem}
.eh-dialog .eh-shortcuts{grid-template-columns:repeat(3,minmax(0,1fr));gap:.625rem;margin:.75rem 0}
.eh-dialog .eh-shortcut{display:flex;align-items:center;gap:.25rem;border:1px solid var(--eh-edge);border-radius:.7rem;padding:.25rem}
.eh-dialog .eh-shortcut button:first-child{flex:1;text-align:start;padding:.4rem .65rem;border-radius:.45rem;color:var(--eh-brand);font-weight:650;font-size:.925rem}
.eh-dialog .eh-recommendations{margin-top:1.25rem;padding-top:1rem;border-top:1px solid var(--eh-edge)}
.eh-dialog #educator-personal label{color:var(--eh-muted);font-size:.85rem}
[dir="rtl"] .eh-dialog :is(.eh-route-info,.eh-steps button,[data-educator-routines-back]) svg{transform:scaleX(-1)}
@media(min-width:960px){
  .eh-dialog .eh-routines{grid-template-columns:repeat(3,minmax(0,1fr))}
}
@media(max-width:860px){
  .eh-dialog .eh-filters button{display:none}
  .eh-dialog .eh-filters select{display:block;flex:1;min-width:0;max-width:20rem}
  .eh-dialog .eh-scroll{padding:1rem;scrollbar-gutter:auto}
  .eh-dialog .eh-shortcuts{grid-template-columns:repeat(2,minmax(0,1fr))}
  .eh-dialog .eh-nav{gap:.75rem;padding:0 1rem}
}
@media(max-width:680px){
  .eh-dialog .eh-grid,.eh-dialog .eh-routines,.eh-dialog .eh-steps li{grid-template-columns:minmax(0,1fr);gap:.6rem}
  .eh-dialog .eh-heading p,.eh-dialog .eh-nav .eh-count,.eh-dialog .eh-enter,.eh-dialog .eh-recent,.eh-dialog .eh-listen>span:last-child,.eh-dialog .eh-brand{display:none}
  .eh-dialog .eh-listen{min-width:44px;padding:.4rem}
  .eh-dialog .eh-head{gap:.25rem;padding:.65rem .75rem .3rem}
  .eh-dialog .eh-heading h2{font-size:1.125rem}
  .eh-dialog .eh-nav{padding:0 .625rem;gap:.2rem}
  .eh-dialog .eh-nav button{font-size:.84rem;flex:1;line-height:1.3;min-width:0}
  .eh-dialog .eh-scroll{padding:.825rem}
  .eh-dialog .eh-filters{gap:.4rem}
  .eh-dialog .eh-total{font-size:.78rem}
  .eh-dialog .eh-steps li{padding:.8rem}
  .eh-dialog .eh-steps .eh-action{grid-column:1/-1}
}
@media(max-width:500px){
  .eh-dialog .eh-nav .eh-icon,.eh-dialog .eh-star-filter>span:last-child,.eh-dialog [data-hub-section-heading] p{display:none}
  .eh-dialog .eh-star-filter{padding:.55rem;min-width:44px}
  .eh-dialog .eh-shortcuts{grid-template-columns:minmax(0,1fr)}
  .eh-dialog .eh-search,.eh-dialog .eh-field{gap:.4rem}
  .eh-dialog .eh-field{padding-inline-start:.5rem}
  .eh-dialog .eh-field input[type=search]{font-size:.95rem}
  .eh-dialog [data-hub-launch],.eh-dialog .eh-route{gap:.65rem;padding:.8rem}
  .eh-dialog .eh-tile-icon{width:2rem;height:2rem;border-radius:.6rem}
  .eh-dialog [data-hub-section-heading] h3{font-size:1rem;margin-block:.65rem 0}
  .eh-dialog [data-hub-section-heading]{margin-top:0}
  .eh-dialog [data-hub-launch] .font-bold{font-size:.95rem}
  .eh-dialog .eh-routine-actions{gap:.25rem}
  .eh-dialog .eh-routine-actions .eh-action{padding:.45rem .55rem}
  .eh-dialog .eh-routine-actions .eh-icon{display:none}
  .eh-dialog .eh-title{font-size:1.07rem;margin-top:.75rem}
  .eh-dialog .eh-progress{margin:.65rem 0}
  .eh-dialog .eh-progress progress{flex:1;min-width:3rem}
}
/* Container widths track enlarged reading fonts even if the viewport
   itself is unchanged. Let the header scroll away on short displays. */
@container educator (max-width:36rem){
  .eh-dialog .eh-heading p,.eh-dialog .eh-brand,.eh-dialog .eh-nav .eh-count,.eh-dialog .eh-nav .eh-icon,.eh-dialog .eh-listen>span:last-child{display:none}
  .eh-dialog .eh-head,.eh-dialog .eh-nav,.eh-dialog .eh-scroll{padding-inline:min(.8rem,14px)}
  .eh-dialog .eh-grid,.eh-dialog .eh-routines,.eh-dialog .eh-steps li,.eh-dialog .eh-shortcuts{grid-template-columns:minmax(0,1fr)}
  .eh-dialog .eh-filters button{display:none}
  .eh-dialog .eh-filters select{display:block;flex:1;min-width:0}
  .eh-dialog .eh-nav{gap:.25rem}
  .eh-dialog .eh-nav button{flex:1;min-width:0}
}
@container educator (max-width:18rem){
  .eh-dialog{overflow:auto;overscroll-behavior:contain}
  .eh-dialog .eh-scroll{flex:none;overflow:visible}
  .eh-dialog .eh-head{flex-wrap:wrap;padding-block:.25rem}
  .eh-dialog .eh-heading{flex-basis:100%}
  .eh-dialog .eh-heading h2{font-size:1rem}
  .eh-dialog .eh-listen>span:last-child{display:inline}
  .eh-dialog .eh-close{margin-inline-start:auto}
  .eh-dialog .eh-nav{display:grid;grid-template-columns:minmax(0,1fr)}
  .eh-dialog .eh-nav button{justify-content:flex-start;padding:.25rem 0}
  .eh-dialog .eh-tile-icon,.eh-dialog .eh-field>.eh-icon{display:none}
  .eh-dialog .eh-search{flex-wrap:wrap}
  .eh-dialog .eh-field{flex-basis:100%}
  .eh-dialog .eh-star-filter>span:last-child{display:inline}
  .eh-dialog .eh-steps label{flex-wrap:wrap}
  .eh-dialog .eh-filters select{flex-basis:100%}
  .eh-dialog [data-hub-id] [data-hub-launch],.eh-dialog .eh-route{padding:.45rem}
  .eh-dialog [data-hub-launch] .font-bold{padding-inline-end:46px;min-height:44px}
  .eh-dialog .eh-steps .eh-action{min-width:0}
}
@media(max-height:520px){
  .eh-dialog{height:94dvh;overflow:auto;overscroll-behavior:contain}
  .eh-dialog .eh-scroll{flex:none;overflow:visible}
}
@media(forced-colors:active){
  .eh-dialog [aria-pressed=true]{outline:2px solid Highlight;outline-offset:-3px}
  .eh-dialog .eh-field:focus-within{outline:3px solid Highlight}
  .eh-dialog .eh-progress progress{appearance:auto}
  .eh-dialog .eh-steps input{appearance:auto}
}
`;
  document.head.appendChild(st);
}
_ensureEducatorHubA11yCss();
function EducatorHubModal(props) {
  if (props && typeof props.t === "function") _alloS2PropT = props.t;
  const {
    handleFileUpload = (() => {
    }),
    openExportPreview = (() => {
    }),
    pdfAuditResult,
    pdfFixLoading,
    pdfFixResult,
    addToast = (() => {
    }),
    setIsAccessibilityLabOpen = (() => {
    }),
    setIsCommunityCatalogOpen = (() => {
    }),
    setIsSymbolStudioOpen = (() => {
    }),
    setPdfAuditResult = (() => {
    }),
    setPdfBatchMode = (() => {
    }),
    setPendingPdfBase64 = (() => {
    }),
    setPendingPdfFile = (() => {
    }),
    setShowBehaviorLens = (() => {
    }),
    openBehaviorLensPractice = null,
    setShowClassAnalytics = (() => {
    }),
    setIsResearchSuiteOpen = (() => {
    }),
    setShowEducatorHub = (() => {
    }),
    setShowMindMap = (() => {
    }),
    setShowReportWriter = (() => {
    }),
    setShowCinematicStudio = (() => {
    }),
    showEducatorHub,
    t = (() => ""),
    userRole = "",
    openTeachingWorkspace,
    openTeacherDashboard,
    openDirectionsComposer,
    // Role scoping (X7, 2026-08-17): family mode sets isTeacherMode true, so
    // without these the hub showed a parent every school-professional surface.
    // Defaults are false so an older host that passes neither behaves exactly
    // as before (the dead-gate-whose-prop-nobody-supplies class — the host
    // prop pass is pinned by tests/educator_hub_role_scope.test.js).
    isParentMode = false,
    isIndependentMode = false,
    isTeacherMode,
    setShowRecentQrShares = (() => {
    }),
    beginPdfDocumentIntake = (() => null),
    isPdfDocumentIntakeCurrent = (() => true),
    // Video Studio launcher (2026-07-02): companion-window screen recorder/editor.
    // Optional default so legacy hosts that haven't wired the setter still render.
    setIsVideoStudioOpen = (() => {
    }),
    // AlloStudio launcher (2026-07-02): flyer/worksheet/poster editor with
    // born-accessible exports + process provenance (docs/studio_design.md).
    setIsAlloStudioOpen = (() => {
    }),
    // Phase A.3 polish (May 12 2026): renamed from setPdfBatchFiles (which was
    // never defined in host scope). The real host setter is setPdfBatchQueue,
    // matching the batch-files array shape stored in `pdfBatchQueue` state.
    setPdfBatchQueue = (() => {
    }),
    setPdfBatchSummary = (() => {
    }),
    // Dynamic Assessment Studio entry — added May 2026. Optional so legacy
    // hosts that haven't wired the setter still render the rest of the hub.
    setIsDynamicAssessmentOpen = (() => {
    }),
    // Lumen launcher — opens the STEAM Lab on the Lumen tool (Lumen is plugin-only,
    // so this card is its primary UI entry point). Optional defaults so a host that
    // hasn't wired the STEAM-Lab setters still renders the rest of the hub.
    setShowStemLab = (() => {
    }),
    setStemLabTool = (() => {
    }),
    setLabToolData = (() => {
    }),
    // Lesson-builder card (2026-06-13): opens the AlloBot guided lesson flow. The host
    // passes a closure mirroring startLessonFlow({}) (show bot + trigger Auto-Fill).
    // Optional default so legacy hosts that don't pass it still render the hub.
    startLessonFlow = (() => {
    }),
    // Family Bridge launcher (2026-06-28): opens the live-translation panel so the
    // bridge feature is reachable from the hub, not only the History sidebar tab.
    // Optional default so a host that hasn't wired the setter still renders the hub.
    setBridgeSendOpen,
    // Leadership Hub launcher (2026-08-03): ONE card for the admin tool suite
    // (walkthrough, dispro analyzer, meeting docs) — the container pattern.
    // The per-tool setters below stay accepted (unused) so hosts that still
    // pass them render unchanged.
    setIsAdminHubOpen = (() => {
    }),
    // School Rewards & Store (2026-09-02): staff award points daily, so the
    // tool needs a teacher-facing door, not only the Leadership Hub card.
    openSchoolRewards = (() => {
    }),
    openCommunicationsStudio = (() => {
    }),
    setIsUdlWalkthroughOpen = (() => {
    }),
    setIsDisproAnalyzerOpen = (() => {
    }),
    // Whiteboard launcher (2026-07-06): the host owns window.open now so it can
    // retain the popup handle for two-way postMessage (Save-to-resources + future
    // AI assist). Optional default so a host that hasn't wired it still renders.
    openWhiteboard = (() => {
    })
  } = props;
  const tr = (key, fallback, params) => {
    let out = fallback;
    try {
      const value = typeof t === "function" ? t(key, params) : "";
      if (value && value !== key) out = value;
    } catch (_) {
    }
    if (params && typeof out === "string") {
      Object.keys(params).forEach((k) => {
        out = out.split("{" + k + "}").join(String(params[k]));
      });
    }
    return out;
  };
  const isOpen = showEducatorHub !== false && isTeacherMode !== false;
  const bionicHookRef = React.useRef(typeof window !== "undefined" && typeof window.__alloUseBionic === "function" ? window.__alloUseBionic : () => false);
  const bionicOn = bionicHookRef.current();
  const bt = (s) => bionicOn && typeof s === "string" && typeof window !== "undefined" && typeof window.__alloBionicReact === "function" ? window.__alloBionicReact(s) : s;
  const [readingTheme, setReadingTheme] = React.useState(() => {
    try {
      return typeof window !== "undefined" && window.__alloReadingSettings && typeof window.__alloReadingSettings.get === "function" && window.__alloReadingSettings.get()?.readingTheme || "";
    } catch (_) {
      return "";
    }
  });
  const canOpenReadingSettings = () => typeof window !== "undefined" && (typeof window.__alloOpenReadingSettings === "function" && !!(window.__alloReadingSettings && typeof window.__alloReadingSettings.get === "function") || !!(window.AlloModules && window.AlloModules.UIFontLibrary && typeof window.AlloModules.UIFontLibrary.readingSettingsAvailable === "function" && window.AlloModules.UIFontLibrary.readingSettingsAvailable()));
  const [rsReady, setRsReady] = React.useState(canOpenReadingSettings);
  const [isSpeakingHub, setIsSpeakingHub] = React.useState(false);
  const speakingHubRef = React.useRef(false);
  const spokeHubSynthRef = React.useRef(false);
  const isHubGlobalMuted = () => {
    if (typeof window === "undefined") return false;
    try {
      if (window.__alloMuted === true || window._alloGlobalMute === true || window._alloGlobalMuted === true) return true;
      if (typeof window.__alloIsGlobalMuted === "function" && window.__alloIsGlobalMuted()) return true;
    } catch (_) {
    }
    return false;
  };
  const canSpeakHub = Boolean(
    typeof window !== "undefined" && (window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.speak === "function" || window.speechSynthesis && typeof window.SpeechSynthesisUtterance === "function")
  );
  const stopHubSpeech = () => {
    speakingHubRef.current = false;
    setIsSpeakingHub(false);
    try {
      if (typeof window !== "undefined" && window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.stop === "function") window.AlloSpeechPlayer.stop();
    } catch (_) {
    }
    if (spokeHubSynthRef.current && typeof window !== "undefined" && window.speechSynthesis && typeof window.speechSynthesis.cancel === "function") {
      try {
        window.speechSynthesis.cancel();
      } catch (_) {
      }
      spokeHubSynthRef.current = false;
    }
  };
  React.useEffect(() => {
    if (!isOpen && (speakingHubRef.current || spokeHubSynthRef.current)) stopHubSpeech();
  }, [isOpen]);
  React.useEffect(() => {
    if (typeof window === "undefined") return void 0;
    const syncReading = (e) => {
      setRsReady(canOpenReadingSettings());
      try {
        const nextTheme = e && e.detail && typeof e.detail.readingTheme === "string" ? e.detail.readingTheme : window.__alloReadingSettings && typeof window.__alloReadingSettings.get === "function" && window.__alloReadingSettings.get()?.readingTheme || "";
        setReadingTheme(nextTheme || "");
      } catch (_) {
      }
    };
    const onMute = () => {
      if (isHubGlobalMuted() && speakingHubRef.current) stopHubSpeech();
    };
    const onSpeechState = (e) => {
      const d = e && e.detail;
      if (d && (d.playing === false || d.isPlaying === false || d.status === "idle" || d.status === "stopped")) {
        speakingHubRef.current = false;
        setIsSpeakingHub(false);
      }
    };
    syncReading();
    window.addEventListener("alloflow:reading-settings-changed", syncReading);
    window.addEventListener("alloflow:module-registry-changed", syncReading);
    window.addEventListener("alloflow-mute-changed", onMute);
    window.addEventListener("allo-speech-state", onSpeechState);
    return () => {
      window.removeEventListener("alloflow:reading-settings-changed", syncReading);
      window.removeEventListener("alloflow:module-registry-changed", syncReading);
      window.removeEventListener("alloflow-mute-changed", onMute);
      window.removeEventListener("allo-speech-state", onSpeechState);
      if (speakingHubRef.current || spokeHubSynthRef.current) stopHubSpeech();
    };
  }, []);
  const hideSchoolProfessional = Boolean(isParentMode || isIndependentMode);
  const hideFromFamily = Boolean(isParentMode);
  const dialogRef = React.useRef(null);
  const backdropMouseDownRef = React.useRef(false);
  const pdfBatchIntakeRef = React.useRef(null);
  const educatorHubMountedRef = React.useRef(true);
  const [pdfBatchIntakeProgress, setPdfBatchIntakeProgress] = React.useState(null);
  const _setPdfBatchIntakeProgressIfMounted = (value) => {
    if (educatorHubMountedRef.current) setPdfBatchIntakeProgress(value);
  };
  const _cancelPdfBatchIntake = (notify) => {
    const job = pdfBatchIntakeRef.current;
    if (!job) return;
    job.cancelled = true;
    if (job.reader && typeof job.reader.abort === "function") {
      try {
        job.reader.abort();
      } catch (_) {
      }
    }
    if (typeof job.cancelRead === "function") job.cancelRead();
    if (pdfBatchIntakeRef.current === job) pdfBatchIntakeRef.current = null;
    _setPdfBatchIntakeProgressIfMounted(null);
    if (notify !== false) addToast(tr("educator_hub.pdf_batch_cancelled", "PDF batch preparation cancelled."), "info");
  };
  React.useEffect(function() {
    if (!isOpen) return;
    _loadEducatorAlloSheetBridge().catch(() => {
    });
  }, [isOpen]);
  React.useEffect(function() {
    educatorHubMountedRef.current = true;
    return function() {
      educatorHubMountedRef.current = false;
      const job = pdfBatchIntakeRef.current;
      if (!job) return;
      job.cancelled = true;
      if (job.reader && typeof job.reader.abort === "function") {
        try {
          job.reader.abort();
        } catch (_) {
        }
      }
      if (typeof job.cancelRead === "function") job.cancelRead();
      if (pdfBatchIntakeRef.current === job) pdfBatchIntakeRef.current = null;
    };
  }, []);
  const requestCloseHub = () => {
    if (pdfBatchIntakeRef.current) {
      _cancelPdfBatchIntake(true);
    }
    if (typeof setShowEducatorHub === "function") setShowEducatorHub(false);
  };
  const closeHandlerRef = React.useRef(requestCloseHub);
  closeHandlerRef.current = requestCloseHub;
  React.useEffect(function() {
    if (!isOpen) {
      if (pdfBatchIntakeRef.current) _cancelPdfBatchIntake(false);
      return void 0;
    }
    const dialog = dialogRef.current;
    if (!dialog || typeof document === "undefined" || typeof window === "undefined") return void 0;
    const previousFocus = document.activeElement;
    const trapStack = window.__alloFocusTrapStack || (window.__alloFocusTrapStack = []);
    const trap = { root: dialog };
    trapStack.push(trap);
    const isolated = [];
    const seenSiblings = /* @__PURE__ */ new Set();
    let cursor = dialog;
    while (cursor && cursor.parentElement) {
      const parent = cursor.parentElement;
      Array.from(parent.children).forEach(function(sibling) {
        if (!sibling || sibling === cursor || seenSiblings.has(sibling) || !sibling.tagName || /^(SCRIPT|STYLE|LINK|TEMPLATE)$/i.test(sibling.tagName) || typeof sibling.matches === "function" && sibling.matches('[aria-live], [role="status"], [role="alert"], [data-toast-region], [data-allo-reading-settings]')) return;
        seenSiblings.add(sibling);
        const hadInert = sibling.hasAttribute("inert");
        const prevInert = sibling.inert;
        const ariaHidden = sibling.getAttribute("aria-hidden");
        isolated.push({ sibling, hadInert, prevInert, ariaHidden });
        try {
          sibling.inert = true;
        } catch (_) {
        }
        try {
          sibling.setAttribute("inert", "");
        } catch (_) {
        }
        try {
          sibling.setAttribute("aria-hidden", "true");
        } catch (_) {
        }
      });
      if (parent === document.body) break;
      cursor = parent;
    }
    const scrollLock = window.__alloScrollLockState || (window.__alloScrollLockState = { count: 0, prev: "", overflow: "" });
    let scrollLocked = false;
    try {
      if (++scrollLock.count === 1) {
        const prevOverflow = document.body.style.overflow;
        scrollLock.prev = prevOverflow;
        scrollLock.overflow = prevOverflow;
        document.body.style.overflow = "hidden";
      }
      scrollLocked = true;
    } catch (_) {
    }
    const isTopTrap = function() {
      return trapStack[trapStack.length - 1] === trap;
    };
    const getFocusable = function() {
      return Array.from(dialog.querySelectorAll(
        'button:not([disabled]), summary, [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [contenteditable="true"], [tabindex]:not([tabindex="-1"])'
      )).filter(function(element) {
        if (element.closest('[hidden], [inert], [aria-hidden="true"]')) return false;
        let node = element;
        while (node && node !== dialog) {
          if (node !== element && node.matches && node.matches("details:not([open])")) {
            const directSummary = node.querySelector(":scope > summary");
            if (element !== directSummary) return false;
          }
          const style = typeof window.getComputedStyle === "function" ? window.getComputedStyle(node) : null;
          if (style && (style.display === "none" || style.visibility === "hidden")) return false;
          node = node.parentElement;
        }
        return true;
      });
    };
    _ensureEducatorHubA11yCss();
    const first = window.matchMedia?.("(min-width: 861px) and (pointer: fine)")?.matches && !hubSearchRef.current?.closest("[hidden]") && hubSearchRef.current || getFocusable()[0];
    try {
      (first || dialog).focus();
    } catch (_) {
    }
    const onKeyDown = function(event) {
      if (event.defaultPrevented) return;
      if (event.target && typeof event.target.closest === "function" && event.target.closest("[data-allo-reading-settings]")) return;
      if (!isTopTrap()) return;
      if (!dialog.isConnected) return;
      if (event.key === "Escape") {
        if (event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
        event.preventDefault();
        event.stopPropagation();
        closeHandlerRef.current && closeHandlerRef.current();
        return;
      }
      if (event.key !== "Tab" || event.ctrlKey || event.metaKey || event.altKey) return;
      const focusable = getFocusable();
      if (focusable.length === 0) {
        event.preventDefault();
        try {
          dialog.focus();
        } catch (_) {
        }
        return;
      }
      const firstItem = focusable[0], lastItem = focusable[focusable.length - 1];
      if (!dialog.contains(document.activeElement) || document.activeElement === dialog) {
        event.preventDefault();
        try {
          (event.shiftKey ? lastItem : firstItem).focus();
        } catch (_) {
        }
      } else if (event.shiftKey && document.activeElement === firstItem) {
        event.preventDefault();
        try {
          lastItem.focus();
        } catch (_) {
        }
      } else if (!event.shiftKey && document.activeElement === lastItem) {
        event.preventDefault();
        try {
          firstItem.focus();
        } catch (_) {
        }
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return function() {
      document.removeEventListener("keydown", onKeyDown);
      try {
        if (scrollLocked) {
          scrollLock.count = Math.max(0, scrollLock.count - 1);
          if (scrollLock.count === 0) {
            document.body.style.overflow = scrollLock.prev ?? scrollLock.overflow ?? scrollLock.prevOverflow ?? scrollLock.previousOverflow ?? "";
          }
        }
      } catch (_) {
      }
      isolated.forEach(function({ sibling, hadInert, prevInert, ariaHidden }) {
        if (!sibling || !sibling.isConnected) return;
        if (!hadInert) {
          try {
            sibling.inert = false;
          } catch (_) {
          }
          try {
            sibling.removeAttribute("inert");
          } catch (_) {
          }
        } else {
        }
        if (ariaHidden == null) {
          try {
            sibling.removeAttribute("aria-hidden");
          } catch (_) {
          }
        } else {
          try {
            if (ariaHidden !== "true") sibling.setAttribute("aria-hidden", ariaHidden);
          } catch (_) {
          }
        }
      });
      const wasTopTrap = isTopTrap();
      const trapIndex = trapStack.indexOf(trap);
      if (trapIndex !== -1) trapStack.splice(trapIndex, 1);
      if (wasTopTrap && previousFocus && previousFocus !== document.body && previousFocus !== document.documentElement && previousFocus.isConnected && typeof previousFocus.focus === "function") {
        try {
          previousFocus.focus();
        } catch (_) {
        }
      }
    };
  }, [isOpen]);
  const _openAlloSheet = () => {
    const bridge = window.AlloSheetHostBridge;
    if (!bridge || typeof bridge.open !== "function") {
      _loadEducatorAlloSheetBridge().catch((error) => {
        addToast(error && error.message ? error.message : tr("educator_hub.allosheet_load_failed", "AlloSheet could not be loaded."), "error");
      });
      addToast(tr("educator_hub.allosheet_loading", "AlloSheet is loading. Select it again in a moment."), "info");
      return;
    }
    const popup = bridge.open({ theme: _educatorAlloSheetTheme() });
    if (popup) setShowEducatorHub(false);
  };
  const hubGridRef = React.useRef(null);
  const hubBodyRef = React.useRef(null);
  const hubSearchRef = React.useRef(null);
  const routineTitleRef = React.useRef(null);
  const routineCopyRef = React.useRef(null);
  const ticketTopicRef = React.useRef(null);
  const ticketEvidenceRef = React.useRef(null);
  const routines = _educatorRoutines(tr);
  const routineKey = "alloflow_hub_educator_routines_v1_" + (isParentMode ? "family" : isIndependentMode ? "independent" : "staff");
  const [routineProgress, setRoutineProgress] = React.useState(() => _readEducatorProgress(routineKey, routines));
  const [hubView, setHubView] = React.useState(() => routineProgress.active && routineProgress.resume ? "routines" : "browse");
  const [copyState, setCopyState] = React.useState("");
  const [confirmReset, setConfirmReset] = React.useState(false);
  const copyRequest = React.useRef(0);
  const previousRoutineKey = React.useRef(routineKey);
  React.useLayoutEffect(() => {
    if (previousRoutineKey.current === routineKey) return;
    previousRoutineKey.current = routineKey;
    setRoutineProgress(_readEducatorProgress(routineKey, routines));
    setHubView("browse");
    setCopyState("");
    setConfirmReset(false);
    copyRequest.current += 1;
  }, [routineKey]);
  const clearRoutineFeedback = () => {
    setCopyState("");
    setConfirmReset(false);
    copyRequest.current += 1;
  };
  const saveRoutine = (active, done = routineProgress.done, resume = true) => {
    const next = { active, done, resume: !!active && resume };
    setRoutineProgress(next);
    try {
      sessionStorage.setItem(routineKey, JSON.stringify(next));
      _educatorTabProgress.delete(routineKey);
    } catch (_) {
      _educatorTabProgress.set(routineKey, next);
    }
    clearRoutineFeedback();
  };
  const showHubView = (view) => {
    setHubView(view);
    if (routineProgress.active) saveRoutine(routineProgress.active, routineProgress.done, view === "routines");
    else clearRoutineFeedback();
    if (hubBodyRef.current) hubBodyRef.current.scrollTop = 0;
  };
  const [hubQuery, setHubQuery] = React.useState("");
  const [hubCards, setHubCards] = React.useState([]);
  const hubCardMap = new Map(hubCards.map((card) => [card.id, card]));
  const [hubFavoriteIds, setHubFavoriteIds] = React.useState(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem("alloflow_hub_educator_favorites") || "[]", function(k, v) {
        return k === "__proto__" || k === "constructor" || k === "prototype" ? void 0 : v;
      });
      return Array.isArray(parsed) ? parsed.filter((v) => typeof v === "string" && v.trim()) : [];
    } catch (_) {
      return [];
    }
  });
  const [hubRecentIds, setHubRecentIds] = React.useState(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem("alloflow_hub_educator_recent") || "[]", function(k, v) {
        return k === "__proto__" || k === "constructor" || k === "prototype" ? void 0 : v;
      });
      return Array.isArray(parsed) ? parsed.filter((v) => typeof v === "string" && v.trim()) : [];
    } catch (_) {
      return [];
    }
  });
  const [hubFavoritesOnly, setHubFavoritesOnly] = React.useState(false);
  const [hubSectionFilter, setHubSectionFilter] = React.useState("all");
  const [hubQuickCategory, setHubQuickCategory] = React.useState("all");
  const [hubManageFavorites, setHubManageFavorites] = React.useState(false);
  const [hubVisibleCount, setHubVisibleCount] = React.useState(0);
  const [hubUsageCounts, setHubUsageCounts] = React.useState(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem("alloflow_hub_educator_usage") || "{}", function(k, v) {
        return k === "__proto__" || k === "constructor" || k === "prototype" ? void 0 : v;
      });
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
      const clean = {};
      Object.keys(parsed).forEach((k) => {
        if (k === "__proto__" || k === "constructor" || k === "prototype") return;
        const n = Number(parsed[k]);
        if (Number.isFinite(n) && n >= 0) clean[k] = n;
      });
      return clean;
    } catch (_) {
      return {};
    }
  });
  const [hubCollapsedSections, setHubCollapsedSections] = React.useState(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem("alloflow_hub_educator_collapsed") || "[]", function(k, v) {
        return k === "__proto__" || k === "constructor" || k === "prototype" ? void 0 : v;
      });
      return Array.isArray(parsed) ? parsed.filter((v) => typeof v === "string" && v.trim()) : [];
    } catch (_) {
      return [];
    }
  });
  const [hubRoleOverride, setHubRoleOverride] = React.useState(() => {
    try {
      const value = localStorage.getItem("alloflow_hub_educator_role");
      return typeof value === "string" ? value : "";
    } catch (_) {
      return "";
    }
  });
  const toggleHubFavorite = (id) => {
    if (hubView === "browse" && hubFavoritesOnly && hubFavoriteIds.includes(id)) hubSearchRef.current?.focus();
    setHubFavoriteIds((current) => current.includes(id) ? current.filter((value) => value !== id) : [...current, id]);
  };
  const toggleHubSection = (id) => setHubCollapsedSections((current) => current.includes(id) ? current.filter((value) => value !== id) : [...current, id]);
  const clearHubFilters = () => {
    setHubQuery("");
    setHubFavoritesOnly(false);
    setHubSectionFilter("all");
    hubSearchRef.current?.focus();
  };
  const rememberLaunch = (id) => {
    if (!Object.prototype.hasOwnProperty.call(_educatorKeywords, id)) return;
    const recent = [id, ...hubRecentIds.filter((value) => value !== id)].slice(0, 5);
    const counts = { ...hubUsageCounts, [id]: Math.min(Number.MAX_SAFE_INTEGER, (hubUsageCounts[id] || 0) + 1) };
    setHubRecentIds(recent);
    setHubUsageCounts(counts);
    try {
      if (typeof window !== "undefined" && typeof window.__alloSafeSetItem === "function") window.__alloSafeSetItem("alloflow_hub_educator_recent", JSON.stringify(recent));
      else localStorage.setItem("alloflow_hub_educator_recent", JSON.stringify(recent));
    } catch (_) {
    }
    try {
      if (typeof window !== "undefined" && typeof window.__alloSafeSetItem === "function") window.__alloSafeSetItem("alloflow_hub_educator_usage", JSON.stringify(counts));
      else localStorage.setItem("alloflow_hub_educator_usage", JSON.stringify(counts));
    } catch (_) {
    }
  };
  const activateHubCard = (id) => {
    const grid = hubGridRef.current;
    if (!grid) return false;
    const shell = Array.from(grid.querySelectorAll("[data-hub-id]")).find((element) => element.dataset.hubId === id);
    const launch = shell && shell.querySelector("[data-hub-launch]");
    if (!launch || launch.disabled) return false;
    launch.click();
    return true;
  };
  React.useEffect(() => {
    try {
      if (typeof window !== "undefined" && typeof window.__alloSafeSetItem === "function") window.__alloSafeSetItem("alloflow_hub_educator_favorites", JSON.stringify(hubFavoriteIds));
      else localStorage.setItem("alloflow_hub_educator_favorites", JSON.stringify(hubFavoriteIds));
    } catch (_) {
    }
  }, [hubFavoriteIds]);
  React.useEffect(() => {
    try {
      if (typeof window !== "undefined" && typeof window.__alloSafeSetItem === "function") window.__alloSafeSetItem("alloflow_hub_educator_collapsed", JSON.stringify(hubCollapsedSections));
      else localStorage.setItem("alloflow_hub_educator_collapsed", JSON.stringify(hubCollapsedSections));
    } catch (_) {
    }
  }, [hubCollapsedSections]);
  React.useEffect(() => {
    try {
      if (typeof window !== "undefined" && typeof window.__alloSafeSetItem === "function") window.__alloSafeSetItem("alloflow_hub_educator_role", hubRoleOverride);
      else localStorage.setItem("alloflow_hub_educator_role", hubRoleOverride);
    } catch (_) {
    }
  }, [hubRoleOverride]);
  React.useLayoutEffect(() => {
    const grid = hubGridRef.current;
    if (!isOpen || !grid) return;
    const cards = Array.from(grid.querySelectorAll("[data-hub-id]")).map((shell) => {
      const launch = shell.querySelector("[data-hub-launch]");
      const titleEl = launch && launch.querySelector(".font-bold");
      const liveTitle = titleEl && typeof titleEl.textContent === "string" ? titleEl.textContent.trim() : "";
      const id = shell.dataset.hubId;
      const text = (shell.textContent || "").toLowerCase();
      const searchText = _educatorSearchText([text, shell.dataset.hubLabel, _educatorKeywords[id]].join(" "));
      return { id, label: liveTitle || shell.dataset.hubLabel, section: shell.dataset.hubSection, searchText };
    });
    setHubCards((prev) => prev.length === cards.length && cards.every((c, i) => c.id === prev[i].id && c.label === prev[i].label && c.searchText === prev[i].searchText) ? prev : cards);
  }, [isOpen, hideSchoolProfessional, hideFromFamily, t, openTeachingWorkspace, openDirectionsComposer, openTeacherDashboard, setBridgeSendOpen]);
  const hubFiltered = Boolean(hubQuery.trim() || hubFavoritesOnly || hubSectionFilter !== "all");
  const toolCountText = hubVisibleCount === 1 ? tr("educator_hub.one_tool", "1 tool available") : hubVisibleCount + " " + tr("hub.tools_available", "tools available");
  React.useLayoutEffect(() => {
    const grid = hubGridRef.current;
    if (!grid) return;
    const query = hubQuery.trim();
    const tokens = _educatorSearchText(query).split(" ").filter(Boolean);
    const shells = Array.from(grid.querySelectorAll("[data-hub-id]"));
    const visibleSections = /* @__PURE__ */ new Set();
    const filtered = Boolean(query || hubFavoritesOnly || hubSectionFilter !== "all");
    let count = 0;
    shells.forEach((shell) => {
      const id = shell.dataset.hubId;
      const text = hubCardMap.get(id)?.searchText || "";
      const queryMatches = !query || tokens.length > 0 && tokens.every((token) => text.includes(token));
      const sectionCollapsed = hubCollapsedSections.includes(shell.dataset.hubSection);
      const sectionMatches = hubSectionFilter === "all" || shell.dataset.hubSection === hubSectionFilter;
      const visible = sectionMatches && queryMatches && (!hubFavoritesOnly || hubFavoriteIds.includes(id)) && (!sectionCollapsed || filtered);
      shell.hidden = !visible;
      shell.setAttribute("aria-hidden", visible ? "false" : "true");
      if (visible) {
        visibleSections.add(shell.dataset.hubSection);
        count += 1;
      }
    });
    Array.from(grid.querySelectorAll("[data-hub-section-heading]")).forEach((heading) => {
      const sectionId = heading.dataset.hubSectionHeading;
      const visible = !filtered || visibleSections.has(sectionId);
      heading.hidden = !visible;
      const toggle = heading.querySelector("[data-hub-section-toggle]");
      if (toggle) {
        const collapsed = hubCollapsedSections.includes(sectionId);
        const effectiveCollapsed = collapsed && !filtered;
        toggle.hidden = filtered;
        const name = heading.querySelector("h3")?.textContent || "";
        toggle.setAttribute("aria-label", (collapsed ? tr("hub.expand_section", "Expand section") : tr("hub.collapse_section", "Collapse section")) + " \xB7 " + name);
        toggle.setAttribute("aria-expanded", effectiveCollapsed ? "false" : "true");
      }
    });
    const previousAudit = grid.querySelector("[data-educator-last-audit]");
    if (previousAudit) previousAudit.hidden = !shells.some((el) => el.dataset.hubId === "pdf-accessibility" && !el.hidden);
    setHubVisibleCount(count);
  }, [hubQuery, hubFavoritesOnly, hubSectionFilter, hubFavoriteIds, hubCards, hubCollapsedSections, pdfFixResult, pdfFixLoading, pdfAuditResult]);
  const hubSections = [
    { id: "start", label: tr("educator_hub.section_start_title", "Start here") },
    { id: "plan", label: tr("educator_hub.section_plan_title", "Plan and create") },
    { id: "teach", label: tr("educator_hub.section_teach_title", "Teach and assess") },
    { id: "access", label: tr("educator_hub.section_access_title", "Access and review") },
    { id: "extend", label: tr("educator_hub.section_extend_title", "Extend and discover") }
  ].filter((sec) => hubCards.some((card) => card.section === sec.id));
  const launchSingleVisibleHubMatch = () => {
    const grid = hubGridRef.current;
    if (!grid || !hubQuery.trim()) return;
    const visibleShells = Array.from(grid.querySelectorAll("[data-hub-id]")).filter((el) => !el.hidden);
    if (visibleShells.length === 1) {
      const launch = visibleShells[0].querySelector("[data-hub-launch]");
      if (launch) launch.click();
    } else if (visibleShells.length === 0 && relatedRoutine) {
      openRelatedRoutine();
    }
  };
  const hubRolePreference = hubRoleOverride || userRole || (isParentMode ? "family" : isIndependentMode ? "student" : "educator");
  const hubRoleRaw = String(hubRolePreference).toLowerCase();
  const hubRoleKey = hubRoleRaw.includes("specialist") ? "specialist" : hubRoleRaw.includes("clin") ? "clinician" : hubRoleRaw.includes("lead") || hubRoleRaw.includes("admin") || hubRoleRaw.includes("principal") || hubRoleRaw.includes("coach") ? "leader" : hubRoleRaw.includes("student") ? "student" : hubRoleRaw.includes("family") ? "family" : "educator";
  const hubRoleRecommendations = {
    educator: ["lesson", "teaching-workspace", "document", "assessment-center", "directions", "whiteboard", "page-designer"],
    specialist: ["assessment-center", "dynamic-assessment", "behavior-lens", "symbol-studio", "pdf-accessibility"],
    clinician: ["behavior-lens", "dynamic-assessment", "report-writer", "assessment-center", "symbol-studio"],
    leader: ["leadership-hub", "community-catalog", "professional-development", "communications-studio", "lumen"],
    student: ["lumen", "document", "whiteboard", "page-designer", "symbol-studio"],
    family: ["document", "lumen", "whiteboard", "page-designer", "symbol-studio"]
  };
  const availableCards = (ids) => Array.from(new Set(ids)).map((id) => hubCardMap.get(id)).filter(Boolean);
  const hubUsageRankedIds = Object.keys(hubUsageCounts).filter((id) => hubUsageCounts[id] > 0 && hubCardMap.has(id)).sort((a, b) => hubUsageCounts[b] - hubUsageCounts[a]);
  const roleIds = hubRoleRecommendations[hubRoleKey];
  const quickCards = availableCards([...hubFavoriteIds, ...hubRecentIds]);
  const recentCards = availableCards(hubRecentIds);
  const favoriteCards = availableCards(hubFavoriteIds);
  const recommendedCards = availableCards([...roleIds.slice(0, 2), ...hubUsageRankedIds, ...roleIds]).filter((card) => !hubFavoriteIds.includes(card.id)).slice(0, 5);
  const availableRoutines = routines.filter((routine) => routine.steps.every(([id]) => !id || hubCardMap.has(id)));
  const quickTools = _educatorQuickTools(tr);
  const availableQuickTools = quickTools.filter((item) => hubCardMap.has(item.targetId));
  const quickCategoryDefs = [
    { id: "all", label: tr("hub.section_all", "All") },
    { id: "differentiate", label: tr("educator_hub.quick_cat_differentiate", "Differentiate") },
    { id: "assess", label: tr("educator_hub.quick_cat_assess", "Assess") },
    { id: "iep", label: tr("educator_hub.quick_cat_iep", "IEP & Support") },
    { id: "family", label: tr("educator_hub.quick_cat_family", "Family & Translate") },
    { id: "accessibility", label: tr("educator_hub.quick_cat_accessibility", "Accessibility") }
  ];
  const quickCategories = quickCategoryDefs.filter((cat) => cat.id === "all" || availableQuickTools.some((item) => item.category === cat.id));
  const activeQuickCategory = quickCategories.some((cat) => cat.id === hubQuickCategory) ? hubQuickCategory : "all";
  const visibleQuickTools = activeQuickCategory === "all" ? availableQuickTools : availableQuickTools.filter((item) => item.category === activeQuickCategory);
  const openQuickTool = (item) => {
    if (!item || !hubCardMap.has(item.targetId)) return;
    if (item.action === "exit") {
      const ticket = _educatorExitTicket(tr, "", "");
      rememberLaunch(item.targetId);
      setShowEducatorHub(false);
      openTeachingWorkspace({ sequence: ticket });
    } else {
      activateHubCard(item.targetId);
    }
  };
  const routineQuery = _educatorSearchText(hubQuery);
  const matchingRoutines = !hubFavoritesOnly && hubSectionFilter === "all" && routineQuery.length >= 3 ? availableRoutines.filter((routine) => {
    const text = _educatorSearchText(routine.title + " " + routine.outcome);
    return routineQuery.split(" ").every((term) => text.includes(term));
  }) : [];
  const relatedRoutine = matchingRoutines.length === 1 ? matchingRoutines[0] : null;
  const relatedLabel = relatedRoutine && tr("educator_hub.routine_match", "Guided routine \xB7 {title}", { title: relatedRoutine.title });
  const hubCountText = relatedLabel ? toolCountText + ". " + relatedLabel : toolCountText;
  const activeRoutine = availableRoutines.find((routine) => routine.id === routineProgress.active);
  const completedSteps = (routine) => routineProgress.done[routine.id]?.filter(Boolean).length || 0;
  const routineSummary = (routine) => tr("educator_hub.routine_progress", "{done} of {total} steps complete", {
    done: completedSteps(routine),
    total: routine.steps.length
  });
  const stepLabel = ([id, , action]) => action === "exit" ? tr("educator_hub.launch_ticket", "Open a new exit ticket") : hubCardMap.get(id)?.label;
  const routineText = activeRoutine ? [
    activeRoutine.title,
    activeRoutine.outcome,
    "",
    ...activeRoutine.steps.map((step, i) => (routineProgress.done[activeRoutine.id]?.[i] ? "[x] " : "[ ] ") + (step[0] ? hubCardMap.get(step[0]).label + " \u2014 " : "") + step[1])
  ].join("\n") : "";
  const toggleRoutineStep = (i) => {
    const done = activeRoutine.steps.map((_, index) => !!routineProgress.done[activeRoutine.id]?.[index]);
    done[i] = !done[i];
    saveRoutine(activeRoutine.id, { ...routineProgress.done, [activeRoutine.id]: done });
  };
  const moveRoutineFocus = React.useRef(false);
  const selectRoutine = (id) => {
    moveRoutineFocus.current = true;
    saveRoutine(id);
    if (hubBodyRef.current) hubBodyRef.current.scrollTop = 0;
  };
  const openRelatedRoutine = () => {
    if (!relatedRoutine) return;
    setHubView("routines");
    selectRoutine(relatedRoutine.id);
  };
  React.useLayoutEffect(() => {
    if (moveRoutineFocus.current) {
      moveRoutineFocus.current = false;
      routineTitleRef.current?.focus({ preventScroll: true });
    }
  }, [routineProgress.active, hubView]);
  const copyRoutine = async () => {
    const request = ++copyRequest.current;
    let status = "copied";
    try {
      await navigator.clipboard.writeText(routineText);
    } catch (_) {
      status = "manual";
    }
    if (educatorHubMountedRef.current && request === copyRequest.current) setCopyState(status);
  };
  React.useEffect(() => {
    if (copyState === "manual") {
      routineCopyRef.current?.focus();
      routineCopyRef.current?.select();
    }
  }, [copyState]);
  const openRoutineTool = ([id, , action]) => {
    if (!hubCardMap.has(id)) return;
    if (action === "exit") {
      const ticket = _educatorExitTicket(tr, ticketTopicRef.current?.value.trim(), ticketEvidenceRef.current?.value.trim());
      rememberLaunch(id);
      setShowEducatorHub(false);
      openTeachingWorkspace({ sequence: ticket });
    } else activateHubCard(id);
  };
  const speakableTools = () => {
    if (hubView === "quick") return visibleQuickTools.map((item) => item.title).join(", ");
    if (hubView === "routines") return activeRoutine ? [activeRoutine.title, routineSummary(activeRoutine), ...activeRoutine.steps.map((step) => [stepLabel(step), step[1]].filter(Boolean).join(". "))].join(" ") : availableRoutines.map((routine) => routine.title).join(", ");
    if (hubView === "personal") {
      const cards = hubManageFavorites ? hubCards : [...quickCards, ...recommendedCards];
      return Array.from(new Set(cards.map((c) => c.label))).join(", ");
    }
    const ids = Array.from(hubGridRef.current?.querySelectorAll("[data-hub-id]:not([hidden])") || [], (el) => el.dataset.hubId);
    return [relatedLabel, ...availableCards(ids).map((c) => c.label)].filter(Boolean).join(", ") || tr("hub.no_matching_tools", "No tools match your current filters.");
  };
  React.useEffect(() => {
    if (speakingHubRef.current) stopHubSpeech();
  }, [hubView, hubQuery, hubSectionFilter, hubFavoritesOnly, hubCollapsedSections, hubRoleKey, routineProgress, hideSchoolProfessional, hideFromFamily]);
  const toggleHubSpeech = () => {
    if (speakingHubRef.current) {
      stopHubSpeech();
      return;
    }
    if (isHubGlobalMuted()) {
      stopHubSpeech();
      return;
    }
    const spoken = tr("educator_hub.title", "Educator Tools") + ". " + speakableTools();
    try {
      if (typeof window !== "undefined" && window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.speak === "function") {
        speakingHubRef.current = true;
        setIsSpeakingHub(true);
        Promise.resolve(window.AlloSpeechPlayer.speak(spoken)).catch(() => {
          if (speakingHubRef.current) {
            speakingHubRef.current = false;
            setIsSpeakingHub(false);
          }
        });
        return;
      }
      if (typeof window !== "undefined" && window.speechSynthesis && typeof window.SpeechSynthesisUtterance === "function") {
        window.speechSynthesis.cancel();
        const utter = new window.SpeechSynthesisUtterance(spoken);
        speakingHubRef.current = true;
        spokeHubSynthRef.current = true;
        setIsSpeakingHub(true);
        utter.onend = () => {
          spokeHubSynthRef.current = false;
          speakingHubRef.current = false;
          setIsSpeakingHub(false);
        };
        utter.onerror = () => {
          spokeHubSynthRef.current = false;
          speakingHubRef.current = false;
          setIsSpeakingHub(false);
        };
        (function(_u) {
          try {
            if (typeof window !== "undefined") {
              if (typeof window.__alloIsGlobalMuted === "function" && window.__alloIsGlobalMuted() || window._alloGlobalMute === true || window._alloGlobalMuted === true || window.__alloFlowMuted === true || window.__alloSoundMuted === true || typeof window.__alloIsTtsOff === "function" && window.__alloIsTtsOff() || typeof window.__alloIsTtsDisabled === "function" && window.__alloIsTtsDisabled()) {
                try {
                  if (_u && typeof _u.onend === "function") _u.onend();
                } catch (_) {
                }
                return;
              }
              try {
                var _rc = window.localStorage && window.localStorage.getItem("alloflow_ai_config");
                if (_rc) {
                  var _pc = JSON.parse(_rc, function(k, v) {
                    return k === "__proto__" || k === "constructor" || k === "prototype" ? void 0 : v;
                  });
                  if (_pc && _pc.ttsProvider === "off") {
                    try {
                      if (_u && typeof _u.onend === "function") _u.onend();
                    } catch (_) {
                    }
                    return;
                  }
                }
              } catch (_) {
              }
              if (_u) {
                if (!_u.lang || !/^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(String(_u.lang))) {
                  var _dl = typeof document !== "undefined" && document.documentElement && document.documentElement.lang || "en";
                  _u.lang = /^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(_dl) ? _dl : "en";
                }
                if (typeof window.__alloVoiceVolume === "number" && isFinite(window.__alloVoiceVolume)) _u.volume = Math.max(0, Math.min(1, window.__alloVoiceVolume));
                if (typeof window.__alloPlaybackRate === "number" && isFinite(window.__alloPlaybackRate) && window.__alloPlaybackRate > 0) _u.rate = Math.max(0.5, Math.min(2, window.__alloPlaybackRate));
              }
            }
          } catch (_) {
          }
          window.speechSynthesis.speak(_u);
        })(utter);
      }
    } catch (_) {
      spokeHubSynthRef.current = false;
      speakingHubRef.current = false;
      setIsSpeakingHub(false);
    }
  };
  const favoriteProps = (id) => {
    const marked = hubFavoriteIds.includes(id);
    const action = marked ? tr("hub.remove_favorite", "Remove from favorites") : tr("hub.add_favorite", "Add to favorites");
    return {
      className: "eh-star min-w-11 min-h-11",
      title: action,
      "aria-label": action + " \xB7 " + (hubCardMap.get(id)?.label || id),
      "aria-pressed": marked,
      children: /* @__PURE__ */ React.createElement(EducatorIcon, { name: "Star", size: 18, fallback: marked ? "\u2605" : "\u2606" })
    };
  };
  const shortcut = (card, withStar = false) => /* @__PURE__ */ React.createElement("div", { className: "eh-shortcut", key: card.id }, /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "button",
      onClick: () => activateHubCard(card.id),
      disabled: card.id === "pdf-accessibility" && !!pdfBatchIntakeProgress
    },
    card.label
  ), withStar && /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "button",
      "data-hub-favorite": "true",
      "data-help-key": "educator_hub_favorite",
      ...favoriteProps(card.id),
      onClick: () => toggleHubFavorite(card.id)
    }
  ));
  const views = [
    ["browse", "Layout", tr("educator_hub.browse", "Browse tools"), hubCards.length],
    ["quick", "Wand2", tr("educator_hub.quick_tools", "Quick tools"), availableQuickTools.length],
    ["routines", "ListChecks", tr("educator_hub.routines", "Guided routines"), activeRoutine ? completedSteps(activeRoutine) + "/" + activeRoutine.steps.length : availableRoutines.length],
    ["personal", "Star", tr("educator_hub.my_tools", "My tools"), quickCards.length]
  ];
  React.useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !isOpen) return;
    const actions = [
      ...views.map(([id, , label]) => ({ id: "view-" + id, label, run: () => {
        showHubView(id);
        dialog.querySelector('[data-educator-view="' + id + '"]')?.focus();
      } })),
      ...hubCards.map(({ id, label }) => ({ id: "tool-" + id, label, run: () => activateHubCard(id) })),
      ...availableRoutines.map(({ id, title }) => ({ id: "routine-" + id, label: title, run: () => {
        setHubView("routines");
        selectRoutine(id);
      } }))
    ];
    if (hubView === "routines" && activeRoutine?.id === "check") {
      const ticket = activeRoutine.steps.find((step) => step[2] === "exit");
      if (ticket) actions.push({ id: "new-ticket", label: stepLabel(ticket), run: () => openRoutineTool(ticket) });
    }
    dialog.__alloEducatorTools = { actions, close: requestCloseHub };
    return () => {
      delete dialog.__alloEducatorTools;
    };
  });
  if (!isOpen) return null;
  return /* @__PURE__ */ React.createElement(
    "div",
    {
      className: "no-print print:hidden eh-overlay fixed inset-0 z-[260] bg-black/40 flex items-center justify-center overflow-y-auto p-3 sm:p-4",
      style: { zIndex: 260 },
      role: "presentation",
      onMouseDown: (e) => {
        backdropMouseDownRef.current = e.target === e.currentTarget;
      },
      onClick: (e) => {
        if (e.target === e.currentTarget && backdropMouseDownRef.current) requestCloseHub();
        backdropMouseDownRef.current = false;
      }
    },
    /* @__PURE__ */ React.createElement(
      "div",
      {
        id: "educator-hub-dialog",
        ref: dialogRef,
        tabIndex: -1,
        "data-educator-hub-modal": "true",
        "data-help-key": "educator_hub_modal_panel",
        "data-reading-theme": readingTheme && readingTheme !== "default" ? readingTheme : void 0,
        className: "allo-docsuite eh-dialog bg-white rounded-2xl shadow-2xl focus:outline-none",
        role: "dialog",
        "aria-modal": "true",
        "aria-labelledby": "educator-hub-title",
        "aria-describedby": "educator-hub-subtitle"
      },
      /* @__PURE__ */ React.createElement("div", { className: "eh-head" }, /* @__PURE__ */ React.createElement("span", { className: "eh-brand" }, /* @__PURE__ */ React.createElement(EducatorIcon, { name: "GraduationCap", size: 25, fallback: "\u2726" })), /* @__PURE__ */ React.createElement("div", { className: "eh-heading" }, /* @__PURE__ */ React.createElement("h2", { id: "educator-hub-title" }, tr("educator_hub.title", "Educator Tools")), /* @__PURE__ */ React.createElement("p", { id: "educator-hub-subtitle" }, bt(tr("educator_hub.subtitle", "Find a tool, follow a classroom routine or reopen a favorite.")))), rsReady && /* @__PURE__ */ React.createElement(
        "button",
        {
          type: "button",
          className: "eh-action eh-square",
          "data-educator-hub-reading-settings": "true",
          "aria-haspopup": "dialog",
          "aria-label": tr("reading_settings.title", "Reading & Display Settings"),
          title: tr("reading_settings.title", "Reading & Display Settings"),
          onClick: (e) => {
            const opts = { opener: e.currentTarget, container: dialogRef.current, t };
            if (typeof window.__alloOpenReadingSettings === "function") window.__alloOpenReadingSettings(opts);
            else if (window.AlloModules?.UIFontLibrary?.openReadingSettings) window.AlloModules.UIFontLibrary.openReadingSettings(opts);
          }
        },
        /* @__PURE__ */ React.createElement("span", { "aria-hidden": "true" }, "Aa")
      ), canSpeakHub && /* @__PURE__ */ React.createElement(
        "button",
        {
          type: "button",
          "data-educator-hub-listen": "true",
          className: "eh-action eh-listen",
          "aria-pressed": isSpeakingHub,
          "aria-label": isSpeakingHub ? tr("common.stop", "Stop") : tr("common.listen", "Listen"),
          title: isSpeakingHub ? tr("common.stop", "Stop") : tr("common.listen", "Listen"),
          onClick: toggleHubSpeech
        },
        /* @__PURE__ */ React.createElement(EducatorIcon, { name: isSpeakingHub ? "StopCircle" : "Volume2", size: 18, fallback: isSpeakingHub ? "\u25A0" : "\u{1F50A}" }),
        /* @__PURE__ */ React.createElement("span", null, isSpeakingHub ? tr("common.stop", "Stop") : tr("common.listen", "Listen"))
      ), /* @__PURE__ */ React.createElement(
        "button",
        {
          type: "button",
          onClick: requestCloseHub,
          className: "eh-action eh-square eh-close",
          "aria-label": tr("educator_hub.close_aria", "Close educator tools")
        },
        /* @__PURE__ */ React.createElement(EducatorIcon, { name: "X", fallback: "\xD7" })
      )),
      /* @__PURE__ */ React.createElement("div", { className: "eh-nav", role: "group", "aria-labelledby": "educator-hub-title" }, views.map(([id, icon, label, count]) => /* @__PURE__ */ React.createElement(
        "button",
        {
          key: id,
          type: "button",
          "data-educator-view": id,
          "aria-pressed": hubView === id,
          "data-help-key": id === "routines" ? "educator_hub_routines" : id === "personal" ? "educator_hub_quick_access" : id === "quick" ? "educator_hub_quick_tools" : "educator_hub_search",
          "aria-controls": "educator-" + id,
          onClick: () => showHubView(id)
        },
        /* @__PURE__ */ React.createElement(EducatorIcon, { name: icon, size: 18, fallback: id === "personal" ? "\u2606" : id === "routines" ? "\u2611" : id === "quick" ? "\u26A1" : "\u25A6" }),
        label,
        !!count && /* @__PURE__ */ React.createElement("span", { className: "eh-count", "aria-hidden": "true" }, count)
      ))),
      pdfBatchIntakeProgress && /* @__PURE__ */ React.createElement("div", { className: "eh-batch rounded-xl border border-teal-300 bg-teal-50 p-3", role: "region", "aria-label": _alloS2T("educator_hub.ui.pdf_batch_preparation_progress", "PDF batch preparation progress") }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center justify-between gap-3" }, /* @__PURE__ */ React.createElement("div", { className: "min-w-0", role: "status", "aria-live": "polite" }, /* @__PURE__ */ React.createElement("p", { className: "text-sm font-bold text-teal-900" }, _alloS2T("educator_hub.ui.preparing_pdf_batch", "Preparing PDF batch:"), " ", pdfBatchIntakeProgress.completed, "/", pdfBatchIntakeProgress.total), /* @__PURE__ */ React.createElement("p", { className: "text-xs text-teal-700 truncate" }, pdfBatchIntakeProgress.currentName ? _alloS2T("educator_hub.ui.reading", "Reading") + " " + pdfBatchIntakeProgress.currentIndex + " of " + pdfBatchIntakeProgress.total + ": " + pdfBatchIntakeProgress.currentName : _alloS2T("educator_hub.ui.starting", "Starting\u2026"))), /* @__PURE__ */ React.createElement("button", { type: "button", onClick: () => _cancelPdfBatchIntake(true), className: "min-h-11 px-3 py-2 rounded-lg border border-rose-300 bg-white text-rose-700 text-xs font-bold hover:bg-rose-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600" }, _alloS2T("educator_hub.ui.cancel", "Cancel"))), /* @__PURE__ */ React.createElement("progress", { className: "w-full mt-2 accent-teal-600", max: pdfBatchIntakeProgress.total, value: pdfBatchIntakeProgress.completed, "aria-label": _alloS2T("educator_hub.ui.pdfs_prepared", "PDFs prepared") })),
      /* @__PURE__ */ React.createElement("div", { className: "eh-scroll", "data-voice-scroll-body": "true", ref: hubBodyRef }, /* @__PURE__ */ React.createElement("section", { id: "educator-quick", hidden: hubView !== "quick", "data-educator-quick-tools": "true" }, /* @__PURE__ */ React.createElement("h3", { className: "eh-title" }, tr("educator_hub.quick_tools_heading", "Teacher Quick Tools")), /* @__PURE__ */ React.createElement("p", { className: "eh-note" }, bt(tr("educator_hub.quick_tools_intro", "Launch common classroom workflows in one click\u2014differentiation, checks for understanding, IEP supports, family outreach, and accessibility checks."))), quickCategories.length >= 2 && /* @__PURE__ */ React.createElement("div", { className: "eh-filters", role: "group", "aria-label": tr("educator_hub.quick_tools_filter", "Filter quick tools by category"), "data-quick-category-bar": "true" }, quickCategories.map((cat) => /* @__PURE__ */ React.createElement(
        "button",
        {
          key: cat.id,
          type: "button",
          "data-quick-category": cat.id,
          "aria-pressed": activeQuickCategory === cat.id,
          onClick: () => setHubQuickCategory(activeQuickCategory === cat.id ? "all" : cat.id)
        },
        cat.label
      )), /* @__PURE__ */ React.createElement(
        "select",
        {
          "aria-label": tr("educator_hub.quick_tools_filter", "Filter quick tools by category"),
          value: activeQuickCategory,
          onChange: (event) => setHubQuickCategory(event.target.value)
        },
        quickCategories.map((cat) => /* @__PURE__ */ React.createElement("option", { key: cat.id, value: cat.id }, cat.label))
      )), /* @__PURE__ */ React.createElement("div", { className: "eh-routines", "data-quick-tools-grid": "true" }, visibleQuickTools.map((item) => {
        const busy = item.targetId === "pdf-accessibility" && !!pdfBatchIntakeProgress;
        return /* @__PURE__ */ React.createElement(
          "button",
          {
            key: item.id,
            type: "button",
            className: "eh-route",
            disabled: busy,
            "data-quick-tool-id": item.id,
            "data-quick-tool-target": item.targetId,
            "data-quick-tool-category": item.category,
            onClick: () => openQuickTool(item)
          },
          /* @__PURE__ */ React.createElement("span", { className: "eh-tile-icon" }, /* @__PURE__ */ React.createElement(EducatorIcon, { name: item.icon, size: 22, fallback: "\u26A1" })),
          /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("strong", null, item.title), /* @__PURE__ */ React.createElement("span", { className: "eh-note" }, bt(item.desc)), /* @__PURE__ */ React.createElement("span", { className: "eh-route-info" }, /* @__PURE__ */ React.createElement("span", { className: "eh-quick-badge" }, item.badge), /* @__PURE__ */ React.createElement(EducatorIcon, { name: "ArrowRight", size: 16, fallback: "\u2192" })))
        );
      }))), /* @__PURE__ */ React.createElement("section", { id: "educator-routines", hidden: hubView !== "routines", "data-help-key": "educator_hub_routines" }, !activeRoutine ? /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("h3", { ref: routineTitleRef, tabIndex: -1, className: "eh-title" }, tr("educator_hub.routine_choose", "What do you want to do?")), /* @__PURE__ */ React.createElement("p", { className: "eh-note" }, bt(tr("educator_hub.routine_intro", "Choose a routine to see the steps and open each tool. Check off your progress as you go."))), /* @__PURE__ */ React.createElement("div", { className: "eh-routines" }, availableRoutines.map((routine) => /* @__PURE__ */ React.createElement(
        "button",
        {
          type: "button",
          key: routine.id,
          "data-educator-routine": routine.id,
          onClick: () => selectRoutine(routine.id),
          className: "eh-route"
        },
        /* @__PURE__ */ React.createElement("span", { className: "eh-tile-icon" }, /* @__PURE__ */ React.createElement(EducatorIcon, { name: routine.icon, size: 22, fallback: "\u2713" })),
        /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("strong", null, routine.title), /* @__PURE__ */ React.createElement("span", { className: "eh-note" }, bt(routine.outcome)), /* @__PURE__ */ React.createElement("span", { className: "eh-route-info" }, /* @__PURE__ */ React.createElement("bdi", null, completedSteps(routine) ? routineSummary(routine) : tr("educator_hub.routine_steps", "{count} steps", { count: routine.steps.length })), /* @__PURE__ */ React.createElement(EducatorIcon, { name: "ArrowRight", size: 16, fallback: "\u2192" })))
      )))) : /* @__PURE__ */ React.createElement("div", { "data-active-routine": activeRoutine.id }, /* @__PURE__ */ React.createElement("div", { className: "eh-row eh-between eh-routine-actions" }, /* @__PURE__ */ React.createElement("button", { type: "button", className: "eh-action", "data-educator-routines-back": "true", onClick: () => selectRoutine("") }, /* @__PURE__ */ React.createElement(EducatorIcon, { name: "ChevronLeft", size: 17, fallback: "\u2039" }), tr("educator_hub.routine_all", "All routines")), /* @__PURE__ */ React.createElement("button", { type: "button", className: "eh-action", "data-educator-routine-copy": "true", onClick: copyRoutine }, /* @__PURE__ */ React.createElement(EducatorIcon, { name: "Copy", size: 17, fallback: "\u29C9" }), tr("educator_hub.routine_copy", "Copy checklist"))), /* @__PURE__ */ React.createElement("p", { role: "status", className: "eh-note" }, copyState === "copied" ? tr("educator_hub.routine_copied", "Checklist copied.") : copyState === "manual" ? tr("educator_hub.routine_manual", "Select and copy the checklist below.") : ""), copyState === "manual" && /* @__PURE__ */ React.createElement("textarea", { ref: routineCopyRef, dir: "auto", readOnly: true, rows: 7, value: routineText, "aria-label": activeRoutine.title }), /* @__PURE__ */ React.createElement("h3", { ref: routineTitleRef, tabIndex: -1, className: "eh-title" }, activeRoutine.title), /* @__PURE__ */ React.createElement("p", { className: "eh-note" }, bt(activeRoutine.outcome)), /* @__PURE__ */ React.createElement("div", { className: "eh-progress", role: "status" }, /* @__PURE__ */ React.createElement("span", { dir: "auto" }, routineSummary(activeRoutine)), /* @__PURE__ */ React.createElement("progress", { max: activeRoutine.steps.length, value: completedSteps(activeRoutine), "aria-label": activeRoutine.title })), /* @__PURE__ */ React.createElement("ol", { className: "eh-steps" }, activeRoutine.steps.map((step, i) => {
        const done = !!routineProgress.done[activeRoutine.id]?.[i];
        const busy = step[0] === "pdf-accessibility" && !!pdfBatchIntakeProgress;
        return /* @__PURE__ */ React.createElement("li", { key: i, "data-educator-step": i, "data-done": done }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("label", null, /* @__PURE__ */ React.createElement("input", { type: "checkbox", checked: done, onChange: () => toggleRoutineStep(i) }), /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("strong", null, tr("educator_hub.routine_step", "Step {number}", { number: i + 1 })), /* @__PURE__ */ React.createElement("span", { className: "eh-note" }, bt(step[1])))), step[2] === "exit" && /* @__PURE__ */ React.createElement("details", { className: "eh-ticket" }, /* @__PURE__ */ React.createElement("summary", null, tr("educator_hub.ticket_customize", "Tailor the exit ticket (optional)")), /* @__PURE__ */ React.createElement("div", { className: "eh-ticket-fields" }, /* @__PURE__ */ React.createElement("label", null, tr("educator_hub.ticket_topic", "Topic for students"), /* @__PURE__ */ React.createElement(
          "input",
          {
            ref: ticketTopicRef,
            "data-ticket-topic": "true",
            dir: "auto",
            maxLength: 80,
            autoComplete: "off",
            placeholder: tr("educator_hub.ticket_example", "e.g. equivalent fractions")
          }
        )), /* @__PURE__ */ React.createElement("label", null, tr("educator_hub.ticket_evidence", "What to look for (teacher only)"), /* @__PURE__ */ React.createElement(
          "input",
          {
            ref: ticketEvidenceRef,
            "data-ticket-evidence": "true",
            dir: "auto",
            maxLength: 300,
            autoComplete: "off",
            placeholder: tr("educator_hub.ticket_evidence_example", "e.g. equal parts of the same whole")
          }
        ))), /* @__PURE__ */ React.createElement("p", { className: "eh-note" }, tr("educator_hub.ticket_privacy", "Leave out names. Only the topic appears on student screens and worksheets. Save the ticket in Teaching Workspace to reuse it.")))), step[0] && /* @__PURE__ */ React.createElement(
          "button",
          {
            type: "button",
            className: "eh-action eh-primary bg-indigo-700",
            disabled: busy,
            "data-routine-launch": step[0],
            onClick: () => openRoutineTool(step)
          },
          stepLabel(step),
          /* @__PURE__ */ React.createElement(EducatorIcon, { name: "ArrowRight", size: 16, fallback: "\u2192" })
        ));
      })), /* @__PURE__ */ React.createElement("div", { className: "eh-row eh-between" }, /* @__PURE__ */ React.createElement("p", { className: "eh-note" }, bt(tr("educator_hub.routine_return", "Reopen Educator Tools in this tab to continue. Only you mark steps complete."))), completedSteps(activeRoutine) > 0 && /* @__PURE__ */ React.createElement(
        "button",
        {
          type: "button",
          className: "eh-action",
          "data-educator-reset": "true",
          onClick: () => confirmReset ? saveRoutine(activeRoutine.id, { ...routineProgress.done, [activeRoutine.id]: [] }) : setConfirmReset(true),
          onBlur: () => setConfirmReset(false)
        },
        confirmReset ? tr("educator_hub.routine_confirm", "Confirm reset") : tr("educator_hub.routine_reset", "Reset checklist")
      )))), /* @__PURE__ */ React.createElement("section", { id: "educator-personal", hidden: hubView !== "personal" }, /* @__PURE__ */ React.createElement("div", { className: "eh-row eh-between" }, /* @__PURE__ */ React.createElement("h3", { className: "eh-title" }, tr("hub.quick_access", "Quick access")), /* @__PURE__ */ React.createElement(
        "button",
        {
          type: "button",
          "data-help-key": "educator_hub_manage_favorites",
          "aria-expanded": hubManageFavorites,
          "aria-controls": "educator-favorite-list",
          className: "eh-action",
          onClick: () => setHubManageFavorites((value) => !value)
        },
        /* @__PURE__ */ React.createElement(EducatorIcon, { name: "Settings2", size: 16, fallback: "\u2699" }),
        tr("hub.manage_favorites", "Manage favorites")
      )), /* @__PURE__ */ React.createElement("div", { id: "educator-favorite-list", hidden: !hubManageFavorites, "data-help-key": "educator_hub_manage_favorites_list" }, hubManageFavorites && /* @__PURE__ */ React.createElement("div", { className: "eh-shortcuts" }, hubCards.map((card) => shortcut(card, true)))), !hubManageFavorites && /* @__PURE__ */ React.createElement("div", { "data-help-key": "educator_hub_quick_access" }, /* @__PURE__ */ React.createElement("h4", { className: "eh-label" }, tr("hub.favorites_only", "Favorites")), favoriteCards.length ? /* @__PURE__ */ React.createElement("div", { className: "eh-shortcuts" }, favoriteCards.map((card) => shortcut(card, true))) : /* @__PURE__ */ React.createElement("p", { className: "eh-note" }, bt(tr("educator_hub.empty_favorites", "Select the star on a tool to keep it here."))), recentCards.length > 0 && /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("div", { className: "eh-row eh-between" }, /* @__PURE__ */ React.createElement("h4", { className: "eh-label" }, tr("educator_hub.recent", "Recently opened")), /* @__PURE__ */ React.createElement(
        "button",
        {
          type: "button",
          "data-hub-clear-recent": "true",
          className: "eh-action",
          onClick: () => {
            setHubRecentIds([]);
            try {
              localStorage.removeItem("alloflow_hub_educator_recent");
            } catch (_) {
            }
            dialogRef.current?.querySelector('[data-educator-view="personal"]')?.focus();
          }
        },
        tr("hub.clear_recent", "Clear recent")
      )), /* @__PURE__ */ React.createElement("div", { className: "eh-shortcuts" }, recentCards.map((card) => shortcut(card))))), /* @__PURE__ */ React.createElement("div", { className: "eh-recommendations", "data-help-key": "educator_hub_recommended" }, /* @__PURE__ */ React.createElement("div", { className: "eh-row eh-between" }, /* @__PURE__ */ React.createElement("h4", { className: "eh-label" }, tr("hub.recommended", "Recommended tools")), /* @__PURE__ */ React.createElement("div", { className: "eh-row", "data-hub-more-options": "true" }, /* @__PURE__ */ React.createElement("label", { htmlFor: "educator-hub-role" }, tr("hub.role_label", "Recommendations for")), /* @__PURE__ */ React.createElement("select", { id: "educator-hub-role", "data-help-key": "educator_hub_role", value: hubRoleKey, onChange: (event) => setHubRoleOverride(event.target.value) }, /* @__PURE__ */ React.createElement("option", { value: "educator" }, tr("hub.role_educator", "Educators")), /* @__PURE__ */ React.createElement("option", { value: "specialist" }, tr("educator_hub.role_specialist", "Specialists")), /* @__PURE__ */ React.createElement("option", { value: "clinician" }, tr("hub.role_clinician", "Clinicians")), /* @__PURE__ */ React.createElement("option", { value: "leader" }, tr("hub.role_leader", "Leaders")), /* @__PURE__ */ React.createElement("option", { value: "student" }, tr("hub.role_student", "Students")), /* @__PURE__ */ React.createElement("option", { value: "family" }, tr("hub.role_family", "Families"))))), /* @__PURE__ */ React.createElement("p", { className: "eh-note" }, bt(tr("hub.recommended_hint", "Based on your role and local tool use"))), /* @__PURE__ */ React.createElement("div", { className: "eh-shortcuts" }, recommendedCards.map((card) => shortcut(card, true))), hubUsageRankedIds.length > 0 && /* @__PURE__ */ React.createElement("button", { type: "button", className: "eh-action", "data-educator-clear-usage": "true", onClick: () => {
        setHubUsageCounts({});
        try {
          localStorage.removeItem("alloflow_hub_educator_usage");
        } catch (_) {
        }
        dialogRef.current?.querySelector("#educator-hub-role")?.focus();
      } }, tr("educator_hub.reset_suggestions", "Reset usage history")))), /* @__PURE__ */ React.createElement("section", { id: "educator-browse", hidden: hubView !== "browse" }, /* @__PURE__ */ React.createElement("div", { role: "search", "aria-label": tr("hub.search_label", "Search tools"), className: "eh-search" }, /* @__PURE__ */ React.createElement("div", { className: "eh-field" }, /* @__PURE__ */ React.createElement(EducatorIcon, { name: "Search", size: 19, fallback: "\u2315" }), /* @__PURE__ */ React.createElement("label", { htmlFor: "educator-hub-search", className: "sr-only" }, tr("hub.search_label", "Search tools")), /* @__PURE__ */ React.createElement(
        "input",
        {
          ref: hubSearchRef,
          id: "educator-hub-search",
          "data-help-key": "educator_hub_search",
          dir: "auto",
          type: "search",
          value: hubQuery,
          autoComplete: "off",
          maxLength: 160,
          "aria-controls": "educator-tool-results",
          onChange: (event) => setHubQuery(event.target.value),
          onKeyDown: (event) => {
            if (event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
            if (event.key === "Escape" && hubQuery) {
              event.preventDefault();
              event.stopPropagation();
              setHubQuery("");
            } else if (event.key === "Enter") {
              event.preventDefault();
              launchSingleVisibleHubMatch();
            }
          },
          placeholder: tr("educator_hub.find", "Search by tool or task")
        }
      ), hubQuery && /* @__PURE__ */ React.createElement(
        "button",
        {
          type: "button",
          "data-help-key": "educator_hub_search_clear",
          "aria-label": tr("hub.clear_search", "Clear"),
          className: "eh-action eh-square",
          onClick: () => {
            setHubQuery("");
            hubSearchRef.current?.focus();
          }
        },
        /* @__PURE__ */ React.createElement(EducatorIcon, { name: "X", size: 17, fallback: "\xD7" })
      )), /* @__PURE__ */ React.createElement(
        "button",
        {
          type: "button",
          "data-help-key": "educator_hub_favorites_only",
          "aria-pressed": hubFavoritesOnly,
          onClick: () => setHubFavoritesOnly((value) => !value),
          className: "eh-action eh-star-filter",
          title: tr("hub.favorites_only", "Favorites"),
          "aria-label": tr("hub.favorites_only", "Favorites")
        },
        /* @__PURE__ */ React.createElement(EducatorIcon, { name: "Star", size: 17, fallback: "\u2606" }),
        /* @__PURE__ */ React.createElement("span", null, tr("hub.favorites_only", "Favorites"))
      )), hubSections.length >= 2 && /* @__PURE__ */ React.createElement(
        "div",
        {
          "data-hub-section-filter-bar": "true",
          "data-help-key": "educator_hub_category_filter",
          className: "eh-filters",
          role: "group",
          "aria-label": tr("hub.filter_by_category", "Filter tools by category")
        },
        [{ id: "all", label: tr("hub.section_all", "All") }, ...hubSections].map((sec) => /* @__PURE__ */ React.createElement(
          "button",
          {
            key: sec.id,
            type: "button",
            "data-hub-section-filter": sec.id,
            "aria-pressed": hubSectionFilter === sec.id,
            onClick: () => setHubSectionFilter(hubSectionFilter === sec.id ? "all" : sec.id)
          },
          sec.label
        )),
        /* @__PURE__ */ React.createElement(
          "select",
          {
            "aria-label": tr("hub.filter_by_category", "Filter tools by category"),
            value: hubSectionFilter,
            onChange: (event) => setHubSectionFilter(event.target.value)
          },
          /* @__PURE__ */ React.createElement("option", { value: "all" }, tr("educator_hub.all_categories", "All categories")),
          hubSections.map((sec) => /* @__PURE__ */ React.createElement("option", { key: sec.id, value: sec.id }, sec.label))
        ),
        !hubFiltered && /* @__PURE__ */ React.createElement("span", { className: "eh-total", "aria-hidden": "true", dir: "auto" }, hubCountText)
      ), /* @__PURE__ */ React.createElement("p", { className: "sr-only", "aria-live": "polite", "aria-atomic": "true" }, hubCountText), hubFiltered && /* @__PURE__ */ React.createElement("div", { className: "eh-row eh-between eh-results" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("strong", { dir: "auto" }, hubVisibleCount === 0 && relatedRoutine ? tr("educator_hub.routine_only", "One guided routine matches") : hubVisibleCount === 0 ? hubFavoritesOnly && !favoriteCards.length ? tr("educator_hub.no_favorites", "No favorites yet.") : tr("hub.no_matching_tools", "No tools match your current filters.") : tr("educator_hub.results", "Showing {count} of {total}", { count: hubVisibleCount, total: hubCards.length })), hubVisibleCount === 0 && !relatedRoutine && /* @__PURE__ */ React.createElement("p", { className: "eh-note" }, hubFavoritesOnly && !favoriteCards.length ? tr("educator_hub.empty_favorites", "Select the star on a tool to keep it here.") : tr("educator_hub.search_tip", "Try a shorter search or clear the category and favorites filters.")), hubVisibleCount === 1 && !!hubQuery.trim() && /* @__PURE__ */ React.createElement("span", { className: "eh-enter" }, " \xB7 ", tr("educator_hub.enter", "Press Enter in search to open"))), /* @__PURE__ */ React.createElement("button", { type: "button", className: "eh-action", onClick: clearHubFilters }, tr("hub.clear_filters", "Clear filters"))), relatedRoutine && /* @__PURE__ */ React.createElement(
        "button",
        {
          type: "button",
          className: "eh-action eh-route-match",
          "data-educator-match": relatedRoutine.id,
          "data-help-key": "educator_hub_routines",
          onClick: openRelatedRoutine
        },
        /* @__PURE__ */ React.createElement(EducatorIcon, { name: relatedRoutine.icon, size: 18, fallback: "\u2713" }),
        relatedLabel,
        /* @__PURE__ */ React.createElement(EducatorIcon, { name: "ArrowRight", size: 16, fallback: "\u2192" })
      ), !hubFiltered && hubCards.length > 0 && hubVisibleCount === 0 && /* @__PURE__ */ React.createElement("button", { type: "button", className: "eh-action", onClick: () => setHubCollapsedSections([]) }, tr("educator_hub.expand_all", "Expand all categories")), !hubFiltered && quickCards.length > 0 && /* @__PURE__ */ React.createElement("div", { className: "eh-row eh-recent" }, /* @__PURE__ */ React.createElement("span", null, tr("hub.quick_access", "Quick access")), quickCards.slice(0, 3).map((card) => /* @__PURE__ */ React.createElement("button", { type: "button", className: "eh-action", key: card.id, disabled: card.id === "pdf-accessibility" && !!pdfBatchIntakeProgress, onClick: () => activateHubCard(card.id) }, card.label))), /* @__PURE__ */ React.createElement(
        "div",
        {
          ref: hubGridRef,
          id: "educator-tool-results",
          className: "eh-grid",
          onClickCapture: (event) => {
            const target = event.target.closest?.("[data-hub-launch], [data-hub-behavior-lens-practice]");
            if (target && !target.disabled && !event.defaultPrevented) rememberLaunch(target.closest("[data-hub-id]")?.dataset.hubId);
          }
        },
        /* @__PURE__ */ React.createElement("div", { className: "col-span-full", "data-hub-section-heading": "start" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-start justify-between gap-3" }, /* @__PURE__ */ React.createElement("div", { className: "min-w-0" }, /* @__PURE__ */ React.createElement("h3", { className: "text-sm font-black uppercase tracking-wide text-indigo-800" }, tr("educator_hub.section_start_title", "Start here")), /* @__PURE__ */ React.createElement("p", { className: "text-xs text-slate-600 mt-1" }, bt(tr("educator_hub.section_start_desc", "Plan the next lesson, gather evidence, and prepare the materials students will use.")))), /* @__PURE__ */ React.createElement("button", { type: "button", "data-help-key": "educator_hub_section_toggle", "data-hub-section-toggle": "start", "aria-expanded": !hubCollapsedSections.includes("start"), "aria-label": hubCollapsedSections.includes("start") ? tr("hub.expand_section", "Expand section") : tr("hub.collapse_section", "Collapse section"), onClick: () => toggleHubSection("start"), className: "eh-action eh-square" }, /* @__PURE__ */ React.createElement(EducatorIcon, { name: hubCollapsedSections.includes("start") ? "ChevronDown" : "ChevronUp", size: 18, fallback: hubCollapsedSections.includes("start") ? "+" : "\u2212" })))),
        /* @__PURE__ */ React.createElement("div", { className: "relative group", "data-hub-id": "lesson", "data-hub-label": "Help me build a lesson", "data-hub-section": "start" }, /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-launch": "true", "data-help-key": "educator_hub_lesson_builder_card", onClick: () => {
          setShowEducatorHub(false);
          startLessonFlow();
        } }, /* @__PURE__ */ React.createElement("span", { className: "eh-tile-icon" }, /* @__PURE__ */ React.createElement(EducatorIcon, { name: "Wand2", fallback: "\u{1FA84}" })), /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("span", { className: "block font-bold" }, tr("educator_hub.lesson_builder_title", "Help me build a lesson")), /* @__PURE__ */ React.createElement("span", { className: "eh-note" }, bt(tr("educator_hub.lesson_builder_desc", "Plan a differentiated lesson step by step with AlloBot."))))), /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-favorite": "true", "data-help-key": "educator_hub_favorite", ...favoriteProps("lesson"), onClick: () => toggleHubFavorite("lesson") })),
        /* @__PURE__ */ React.createElement("div", { className: "relative group", "data-hub-id": "lumen", "data-hub-label": "Lumen", "data-hub-section": "start" }, /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-launch": "true", "data-help-key": "educator_hub_lumen_card", onClick: () => {
          setShowEducatorHub(false);
          setLabToolData((prev) => ({ ...prev, lumen: { ...prev && prev.lumen || {}, mode: "home" } }));
          setStemLabTool("lumen");
          setShowStemLab(true);
        } }, /* @__PURE__ */ React.createElement("span", { className: "eh-tile-icon" }, /* @__PURE__ */ React.createElement(EducatorIcon, { name: "Lightbulb", fallback: "\u{1F4A1}" })), /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("span", { className: "block font-bold" }, tr("educator_hub.lumen_title", "Lumen")), /* @__PURE__ */ React.createElement("span", { className: "eh-note" }, bt(tr("educator_hub.lumen_desc", "Find sources, cite passages and explore the evidence behind a claim."))))), /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-favorite": "true", "data-help-key": "educator_hub_favorite", ...favoriteProps("lumen"), onClick: () => toggleHubFavorite("lumen") })),
        /* @__PURE__ */ React.createElement("div", { className: "relative group", "data-hub-id": "document", "data-hub-label": "Document Hub", "data-hub-section": "start" }, /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-launch": "true", "data-help-key": "educator_hub_document_hub_card", onClick: () => {
          setShowEducatorHub(false);
          openExportPreview("print");
        } }, /* @__PURE__ */ React.createElement("span", { className: "eh-tile-icon" }, /* @__PURE__ */ React.createElement(EducatorIcon, { name: "FileText", fallback: "\u{1F4C4}" })), /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("span", { className: "block font-bold" }, tr("educator_hub.document_hub_title", "Document Hub")), /* @__PURE__ */ React.createElement("span", { className: "eh-note" }, bt(tr("educator_hub.document_hub_desc", "Edit materials, check accessibility and export a PDF, worksheet or slide deck."))))), /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-favorite": "true", "data-help-key": "educator_hub_favorite", ...favoriteProps("document"), onClick: () => toggleHubFavorite("document") })),
        /* @__PURE__ */ React.createElement("div", { className: "relative group", "data-hub-id": "whiteboard", "data-hub-label": "Whiteboard", "data-hub-section": "start" }, /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-launch": "true", "data-help-key": "educator_hub_whiteboard_card", onClick: () => {
          setShowEducatorHub(false);
          try {
            openWhiteboard();
          } catch (_e) {
          }
        } }, /* @__PURE__ */ React.createElement("span", { className: "eh-tile-icon" }, /* @__PURE__ */ React.createElement(EducatorIcon, { name: "PenTool", fallback: "\u270F\uFE0F" })), /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("span", { className: "block font-bold" }, tr("educator_hub.whiteboard_title", "Whiteboard")), /* @__PURE__ */ React.createElement("span", { className: "eh-note" }, bt(tr("educator_hub.whiteboard_desc", "Sketch a diagram, map an idea or build a graphic organizer."))))), /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-favorite": "true", "data-help-key": "educator_hub_favorite", ...favoriteProps("whiteboard"), onClick: () => toggleHubFavorite("whiteboard") })),
        /* @__PURE__ */ React.createElement("div", { className: "col-span-full", "data-hub-section-heading": "plan" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-start justify-between gap-3" }, /* @__PURE__ */ React.createElement("div", { className: "min-w-0" }, /* @__PURE__ */ React.createElement("h3", { className: "text-sm font-black uppercase tracking-wide text-indigo-800" }, tr("educator_hub.section_plan_title", "Plan and create")), /* @__PURE__ */ React.createElement("p", { className: "text-xs text-slate-600 mt-1" }, bt(tr("educator_hub.section_plan_desc", "Turn ideas and evidence into lessons, documents, and accessible learning materials.")))), /* @__PURE__ */ React.createElement("button", { type: "button", "data-help-key": "educator_hub_section_toggle", "data-hub-section-toggle": "plan", "aria-expanded": !hubCollapsedSections.includes("plan"), "aria-label": hubCollapsedSections.includes("plan") ? tr("hub.expand_section", "Expand section") : tr("hub.collapse_section", "Collapse section"), onClick: () => toggleHubSection("plan"), className: "eh-action eh-square" }, /* @__PURE__ */ React.createElement(EducatorIcon, { name: hubCollapsedSections.includes("plan") ? "ChevronDown" : "ChevronUp", size: 18, fallback: hubCollapsedSections.includes("plan") ? "+" : "\u2212" })))),
        /* @__PURE__ */ React.createElement("div", { className: "relative group", "data-hub-id": "throughline", "data-hub-label": "Learning Web: Unit Path", "data-hub-section": "plan" }, /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-launch": "true", "data-help-key": "educator_hub_throughline_card", onClick: () => {
          setShowEducatorHub(false);
          setShowMindMap(true);
        } }, /* @__PURE__ */ React.createElement("span", { className: "eh-tile-icon" }, /* @__PURE__ */ React.createElement(EducatorIcon, { name: "GitMerge", fallback: "\u{1F9F5}" })), /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("span", { className: "block font-bold" }, tr("educator_hub.throughline_title", "Learning Web: Unit Path")), /* @__PURE__ */ React.createElement("span", { className: "eh-note" }, bt(tr("educator_hub.throughline_desc", "Sequence lessons and connect them to standards and evidence."))))), /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-favorite": "true", "data-help-key": "educator_hub_favorite", ...favoriteProps("throughline"), onClick: () => toggleHubFavorite("throughline") })),
        /* @__PURE__ */ React.createElement("div", { className: "relative group", "data-hub-id": "page-designer", "data-hub-label": "Page Designer", "data-hub-section": "plan" }, /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-launch": "true", "data-help-key": "educator_hub_allo_studio_card", onClick: () => {
          setShowEducatorHub(false);
          setIsAlloStudioOpen(true);
        } }, /* @__PURE__ */ React.createElement("span", { className: "eh-tile-icon" }, /* @__PURE__ */ React.createElement(EducatorIcon, { name: "Palette", fallback: "\u{1F3A8}" })), /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("span", { className: "block font-bold" }, tr("educator_hub.allo_studio_title", "Page Designer")), /* @__PURE__ */ React.createElement("span", { className: "eh-note" }, bt(tr("educator_hub.allo_studio_desc", "Design worksheets, posters and slides with alt text and reading order."))))), /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-favorite": "true", "data-help-key": "educator_hub_favorite", ...favoriteProps("page-designer"), onClick: () => toggleHubFavorite("page-designer") })),
        /* @__PURE__ */ React.createElement("div", { className: "relative group", "data-hub-id": "video-studio", "data-hub-label": "Video Studio", "data-hub-section": "plan" }, /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-launch": "true", "data-help-key": "educator_hub_video_studio_card", onClick: () => {
          setShowEducatorHub(false);
          setIsVideoStudioOpen(true);
        } }, /* @__PURE__ */ React.createElement("span", { className: "eh-tile-icon" }, /* @__PURE__ */ React.createElement(EducatorIcon, { name: "MonitorPlay", fallback: "\u{1F3A5}" })), /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("span", { className: "block font-bold" }, tr("educator_hub.video_studio_title", "Video Studio")), /* @__PURE__ */ React.createElement("span", { className: "eh-note" }, bt(tr("educator_hub.video_studio_desc", "Record, trim and caption a video for a demonstration or review."))))), /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-favorite": "true", "data-help-key": "educator_hub_favorite", ...favoriteProps("video-studio"), onClick: () => toggleHubFavorite("video-studio") })),
        /* @__PURE__ */ React.createElement("div", { className: "relative group", "data-hub-id": "symbol-studio", "data-hub-label": "Symbol Studio", "data-hub-section": "plan" }, /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-launch": "true", "data-help-key": "educator_hub_symbol_studio_card", onClick: () => {
          setShowEducatorHub(false);
          setIsSymbolStudioOpen(true);
        } }, /* @__PURE__ */ React.createElement("span", { className: "eh-tile-icon" }, /* @__PURE__ */ React.createElement(EducatorIcon, { name: "Layout", fallback: "\u{1FAA7}" })), /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("span", { className: "block font-bold" }, tr("educator_hub.symbol_studio_title", "Symbol Studio")), /* @__PURE__ */ React.createElement("span", { className: "eh-note" }, bt(tr("educator_hub.symbol_studio_desc", "Create and edit picture cues for AAC boards, schedules and visual supports."))))), /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-favorite": "true", "data-help-key": "educator_hub_favorite", ...favoriteProps("symbol-studio"), onClick: () => toggleHubFavorite("symbol-studio") })),
        /* @__PURE__ */ React.createElement("div", { className: "relative group", "data-hub-id": "allosheet", "data-hub-label": "AlloSheet", "data-hub-section": "plan" }, /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-launch": "true", "data-help-key": "educator_hub_allosheet_card", onClick: _openAlloSheet }, /* @__PURE__ */ React.createElement("span", { className: "eh-tile-icon" }, /* @__PURE__ */ React.createElement(EducatorIcon, { name: "BarChart3", fallback: "\u{1F4CA}" })), /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("span", { className: "block font-bold" }, tr("educator_hub.allosheet_title", "AlloSheet (Pilot)")), /* @__PURE__ */ React.createElement("span", { className: "eh-note" }, bt(tr("educator_hub.allosheet_desc", "Explore a spreadsheet and review proposed changes before applying them."))))), /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-favorite": "true", "data-help-key": "educator_hub_favorite", ...favoriteProps("allosheet"), onClick: () => toggleHubFavorite("allosheet") })),
        !hideSchoolProfessional && typeof openDirectionsComposer === "function" && /* @__PURE__ */ React.createElement("div", { className: "relative group", "data-hub-id": "directions", "data-hub-label": "Lesson Directions", "data-hub-section": "plan" }, /* @__PURE__ */ React.createElement(
          "button",
          {
            type: "button",
            "data-hub-launch": "true",
            "data-help-key": "educator_hub_directions_card",
            onClick: () => {
              setShowEducatorHub(false);
              openDirectionsComposer();
            }
          },
          /* @__PURE__ */ React.createElement("span", { className: "eh-tile-icon" }, /* @__PURE__ */ React.createElement(EducatorIcon, { name: "ListOrdered", fallback: "\u2637" })),
          /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("span", { className: "block font-bold" }, tr("educator_hub.directions_title", "Lesson Directions")), /* @__PURE__ */ React.createElement("span", { className: "eh-note" }, bt(tr("educator_hub.directions_desc", "Write step-by-step instructions and offer a choice of ways to respond."))))
        ), /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-favorite": "true", "data-help-key": "educator_hub_favorite", ...favoriteProps("directions"), onClick: () => toggleHubFavorite("directions") })),
        /* @__PURE__ */ React.createElement("div", { className: "col-span-full", "data-hub-section-heading": "teach" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-start justify-between gap-3" }, /* @__PURE__ */ React.createElement("div", { className: "min-w-0" }, /* @__PURE__ */ React.createElement("h3", { className: "text-sm font-black uppercase tracking-wide text-indigo-800" }, tr("educator_hub.section_teach_title", "Teach and assess")), /* @__PURE__ */ React.createElement("p", { className: "text-xs text-slate-600 mt-1" }, bt(tr("educator_hub.section_teach_desc", "Run activities, collect evidence, and respond to learner needs.")))), /* @__PURE__ */ React.createElement("button", { type: "button", "data-help-key": "educator_hub_section_toggle", "data-hub-section-toggle": "teach", "aria-expanded": !hubCollapsedSections.includes("teach"), "aria-label": hubCollapsedSections.includes("teach") ? tr("hub.expand_section", "Expand section") : tr("hub.collapse_section", "Collapse section"), onClick: () => toggleHubSection("teach"), className: "eh-action eh-square" }, /* @__PURE__ */ React.createElement(EducatorIcon, { name: hubCollapsedSections.includes("teach") ? "ChevronDown" : "ChevronUp", size: 18, fallback: hubCollapsedSections.includes("teach") ? "+" : "\u2212" })))),
        !hideSchoolProfessional && typeof openTeachingWorkspace === "function" && /* @__PURE__ */ React.createElement("div", { className: "relative group", "data-hub-id": "teaching-workspace", "data-hub-label": "Teaching Workspace", "data-hub-section": "teach" }, /* @__PURE__ */ React.createElement(
          "button",
          {
            type: "button",
            "data-hub-launch": "true",
            "data-help-key": "educator_hub_workspace_card",
            onClick: () => {
              setShowEducatorHub(false);
              openTeachingWorkspace();
            }
          },
          /* @__PURE__ */ React.createElement("span", { className: "eh-tile-icon" }, /* @__PURE__ */ React.createElement(EducatorIcon, { name: "Presentation", fallback: "\u25A3" })),
          /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("span", { className: "block font-bold" }, tr("educator_hub.workspace_title", "Teaching Workspace")), /* @__PURE__ */ React.createElement("span", { className: "eh-note" }, bt(tr("educator_hub.workspace_desc", "Rehearse a lesson, present prompts and prepare paper or digital responses."))))
        ), /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-favorite": "true", "data-help-key": "educator_hub_favorite", ...favoriteProps("teaching-workspace"), onClick: () => toggleHubFavorite("teaching-workspace") })),
        /* @__PURE__ */ React.createElement("div", { className: "relative group", "data-hub-id": "polls-signups", "data-hub-label": "Polls & Sign-ups", "data-hub-section": "teach" }, /* @__PURE__ */ React.createElement("button", { type: "button", className: "w-full pe-14 min-h-11", "data-hub-launch": "true", "data-help-key": "educator_hub_activities_card", onClick: () => {
          setShowEducatorHub(false);
          setShowRecentQrShares(true);
        } }, /* @__PURE__ */ React.createElement("span", { className: "eh-tile-icon" }, /* @__PURE__ */ React.createElement(EducatorIcon, { name: "Calendar", fallback: "\u{1F5D3}\uFE0F" })), /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("span", { className: "block font-bold" }, tr("educator_hub.activities_title", "Polls & Sign-ups")), /* @__PURE__ */ React.createElement("span", { className: "eh-note" }, bt(tr("educator_hub.activities_desc", "Collect sign-ups, make a word cloud or run a quick poll by link or QR code."))))), /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-favorite": "true", "data-help-key": "educator_hub_favorite", ...favoriteProps("polls-signups"), onClick: () => toggleHubFavorite("polls-signups") })),
        !hideSchoolProfessional && typeof openTeacherDashboard === "function" && /* @__PURE__ */ React.createElement("div", { className: "relative group", "data-hub-id": "teacher-dashboard", "data-hub-label": "Teacher Dashboard", "data-hub-section": "teach" }, /* @__PURE__ */ React.createElement(
          "button",
          {
            type: "button",
            "data-hub-launch": "true",
            "data-help-key": "educator_hub_dashboard_card",
            onClick: () => {
              setShowEducatorHub(false);
              openTeacherDashboard();
            }
          },
          /* @__PURE__ */ React.createElement("span", { className: "eh-tile-icon" }, /* @__PURE__ */ React.createElement(EducatorIcon, { name: "Users", fallback: "\u25A5" })),
          /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("span", { className: "block font-bold" }, tr("educator_hub.dashboard_title", "Teacher Dashboard")), /* @__PURE__ */ React.createElement("span", { className: "eh-note" }, bt(tr("educator_hub.dashboard_desc", "Review class results and submitted work to plan feedback and group instruction."))))
        ), /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-favorite": "true", "data-help-key": "educator_hub_favorite", ...favoriteProps("teacher-dashboard"), onClick: () => toggleHubFavorite("teacher-dashboard") })),
        !hideFromFamily && /* @__PURE__ */ React.createElement("div", { className: "relative group", "data-hub-id": "assessment-center", "data-hub-label": "Assessment Center", "data-hub-section": "teach" }, /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-launch": "true", "data-help-key": "educator_hub_assessment_center_card", onClick: () => {
          setShowEducatorHub(false);
          setShowClassAnalytics(true);
        } }, /* @__PURE__ */ React.createElement("span", { className: "eh-tile-icon" }, /* @__PURE__ */ React.createElement(EducatorIcon, { name: "TrendingUp", fallback: "\u{1F5D2}\uFE0F" })), /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("span", { className: "block font-bold" }, tr("educator_hub.assessment_center_title", "Assessment Center")), /* @__PURE__ */ React.createElement("span", { className: "eh-note" }, bt(tr("educator_hub.assessment_center_desc", "Track progress with screening, CBM probes and RTI intervention logs."))))), /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-favorite": "true", "data-help-key": "educator_hub_favorite", ...favoriteProps("assessment-center"), onClick: () => toggleHubFavorite("assessment-center") })),
        !hideFromFamily && /* @__PURE__ */ React.createElement("div", { className: "relative group", "data-hub-id": "dynamic-assessment", "data-hub-label": "Dynamic Assessment", "data-hub-section": "teach" }, /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-launch": "true", "data-help-key": "educator_hub_dynamic_assessment_card", onClick: () => {
          setShowEducatorHub(false);
          setIsDynamicAssessmentOpen(true);
        } }, /* @__PURE__ */ React.createElement("span", { className: "eh-tile-icon" }, /* @__PURE__ */ React.createElement(EducatorIcon, { name: "Target", fallback: "\u{1FA7A}" })), /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("span", { className: "block font-bold" }, tr("educator_hub.dynamic_assessment_title", "Dynamic Assessment")), /* @__PURE__ */ React.createElement("span", { className: "eh-note" }, bt(tr("educator_hub.dynamic_assessment_desc", "Teach between two attempts and see which prompts help a learner."))))), /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-favorite": "true", "data-help-key": "educator_hub_favorite", ...favoriteProps("dynamic-assessment"), onClick: () => toggleHubFavorite("dynamic-assessment") })),
        !hideFromFamily && /* @__PURE__ */ React.createElement("div", { className: "relative group", "data-hub-id": "behavior-lens", "data-hub-label": "BehaviorLens", "data-hub-section": "teach" }, /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-launch": "true", "data-help-key": "educator_hub_behavior_lens_card", onClick: () => {
          setShowEducatorHub(false);
          setShowBehaviorLens(true);
        } }, /* @__PURE__ */ React.createElement("span", { className: "eh-tile-icon" }, /* @__PURE__ */ React.createElement(EducatorIcon, { name: "Eye", fallback: "\u{1F441}\uFE0F" })), /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("span", { className: "block font-bold" }, tr("educator_hub.behavior_lens_title", "BehaviorLens")), /* @__PURE__ */ React.createElement("span", { className: "eh-note" }, bt(tr("educator_hub.behavior_lens_desc", "Collect ABC observations and plan behavior supports with FBA and BIP tools."))))), /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-favorite": "true", "data-help-key": "educator_hub_favorite", ...favoriteProps("behavior-lens"), onClick: () => toggleHubFavorite("behavior-lens") }), typeof openBehaviorLensPractice === "function" && /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-behavior-lens-practice": "true", onClick: () => {
          setShowEducatorHub(false);
          openBehaviorLensPractice();
        }, className: "mt-1.5 w-full min-h-11 rounded-lg border border-indigo-300 bg-white px-3 py-1.5 text-xs font-bold text-indigo-900 hover:bg-indigo-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600" }, tr("educator_hub.behavior_lens_practice_btn", "Learn & Practice (No Setup \xB7 Sample Data)"))),
        !hideSchoolProfessional && /* @__PURE__ */ React.createElement("div", { className: "relative group", "data-hub-id": "report-writer", "data-hub-label": "Report Writer", "data-hub-section": "teach" }, /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-launch": "true", "data-help-key": "educator_hub_report_writer_card", onClick: () => {
          setShowEducatorHub(false);
          setShowReportWriter(true);
        } }, /* @__PURE__ */ React.createElement("span", { className: "eh-tile-icon" }, /* @__PURE__ */ React.createElement(EducatorIcon, { name: "Edit", fallback: "\u{1F4DD}" })), /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("span", { className: "block font-bold" }, tr("educator_hub.report_writer_title", "Report Writer")), /* @__PURE__ */ React.createElement("span", { className: "eh-note" }, bt(tr("educator_hub.report_writer_desc", "Draft a report from documented facts and check it for accuracy."))))), /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-favorite": "true", "data-help-key": "educator_hub_favorite", ...favoriteProps("report-writer"), onClick: () => toggleHubFavorite("report-writer") })),
        /* @__PURE__ */ React.createElement("div", { className: "col-span-full", "data-hub-section-heading": "access" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-start justify-between gap-3" }, /* @__PURE__ */ React.createElement("div", { className: "min-w-0" }, /* @__PURE__ */ React.createElement("h3", { className: "text-sm font-black uppercase tracking-wide text-indigo-800" }, tr("educator_hub.section_access_title", "Access and review")), /* @__PURE__ */ React.createElement("p", { className: "text-xs text-slate-600 mt-1" }, bt(tr("educator_hub.section_access_desc", "Verify that materials work for every learner before sharing them.")))), /* @__PURE__ */ React.createElement("button", { type: "button", "data-help-key": "educator_hub_section_toggle", "data-hub-section-toggle": "access", "aria-expanded": !hubCollapsedSections.includes("access"), "aria-label": hubCollapsedSections.includes("access") ? tr("hub.expand_section", "Expand section") : tr("hub.collapse_section", "Collapse section"), onClick: () => toggleHubSection("access"), className: "eh-action eh-square" }, /* @__PURE__ */ React.createElement(EducatorIcon, { name: hubCollapsedSections.includes("access") ? "ChevronDown" : "ChevronUp", size: 18, fallback: hubCollapsedSections.includes("access") ? "+" : "\u2212" })))),
        /* @__PURE__ */ React.createElement("div", { className: "relative group", "data-hub-id": "pdf-accessibility", "data-hub-label": "PDF Accessibility", "data-hub-section": "access" }, /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-launch": "true", disabled: !!pdfBatchIntakeProgress, "data-help-key": "educator_hub_pdf_accessibility_card", onClick: () => {
          const input = document.createElement("input");
          input.type = "file";
          input.setAttribute("aria-label", t("educator_hub.pdf_upload_or_project_label") || "Select PDF, DOCX, or PPTX files, or a saved PDF project");
          input.accept = "application/pdf,.pdf,.docx,.pptx,.json,application/json";
          input.multiple = true;
          input.addEventListener("cancel", () => {
            input.value = "";
          });
          input.onchange = async (e) => {
            const target = e && e.target;
            const files = target && target.files ? Array.from(target.files) : [];
            try {
              if (target) target.value = "";
            } catch (_) {
            }
            if (files.length === 0) return;
            const isProjectFile = (file) => /\.json$/i.test(String(file && file.name || "")) || String(file && file.type || "").toLowerCase() === "application/json";
            if (files.some(isProjectFile)) {
              if (files.length > 1) {
                addToast(t("educator_hub.pdf_project_one_at_a_time") || "Open one saved PDF project at a time, on its own.", "warning");
                return;
              }
              const openProject = typeof window !== "undefined" ? window.__alloOpenPdfProjectFile : null;
              if (typeof openProject !== "function") {
                addToast(t("educator_hub.pdf_project_open_from_create") || "To reopen saved PDF work, go to the Create tab, then Source Material, then Open PDF project.", "info");
                return;
              }
              setShowEducatorHub(false);
              openProject(files[0]);
              return;
            }
            if (files.length === 1) {
              setShowEducatorHub(false);
              const singleTarget = { files: [files[0]], value: "" };
              try {
                await Promise.resolve(handleFileUpload({ target: singleTarget, currentTarget: singleTarget }));
              } catch (error) {
                addToast(tr("educator_hub.open_file_failed", 'Could not open "{name}": {error}', { name: files[0].name || "document", error: String(error && error.message || error || "unknown error") }), "error");
              }
              return;
            }
            const pdfFiles = files.filter((file) => {
              const mime = String(file && file.type || "").toLowerCase();
              return mime === "application/pdf" || /\.pdf$/i.test(String(file && file.name || ""));
            });
            if (pdfFiles.length <= 1) {
              addToast(tr("educator_hub.batch_selection_invalid", "Select one DOCX or PPTX at a time, or select two or more PDFs for batch remediation."), "warning");
              return;
            }
            const batchBudget = _educatorBatchMemoryBudget();
            const acceptedPdfFiles = [];
            const oversizedNames = [];
            let overCount = 0;
            let overTotal = 0;
            let acceptedBytes = 0;
            for (const file of pdfFiles) {
              const size = Math.max(0, Number(file && file.size) || 0);
              if (acceptedPdfFiles.length >= _EDUCATOR_BATCH_MAX_FILES) {
                overCount += 1;
                continue;
              }
              if (size > batchBudget.perFileBytes) {
                oversizedNames.push(file.name || "PDF");
                continue;
              }
              if (acceptedBytes + size > batchBudget.totalBytes) {
                overTotal += 1;
                continue;
              }
              acceptedBytes += size;
              acceptedPdfFiles.push(file);
            }
            if (overCount) addToast(tr("educator_hub.batch_over_count", "Batch limit is 60 PDFs; {count} file(s) were not added. Run them as a second batch.", { count: overCount }), "warning");
            if (oversizedNames.length) addToast(tr("educator_hub.batch_oversized", "Skipped {count} PDF(s) over this device's {mb} MB per-file safety limit: {names}", { count: oversizedNames.length, mb: Math.round(batchBudget.perFileBytes / 1048576), names: oversizedNames.slice(0, 3).join(", ") + (oversizedNames.length > 3 ? "\u2026" : "") }), "warning");
            if (overTotal) addToast(tr("educator_hub.batch_over_budget", "This device's {mb} MB batch memory budget was reached; {count} file(s) were not added. Run them as a second batch.", { mb: Math.round(batchBudget.totalBytes / 1048576), count: overTotal }), "warning");
            if (acceptedPdfFiles.length <= 1) {
              addToast(tr("educator_hub.batch_too_few_remaining", "At least two PDFs must remain after the batch safety limits are applied."), "warning");
              return;
            }
            let intakeToken;
            try {
              intakeToken = await Promise.resolve(beginPdfDocumentIntake({
                source: "educator-hub",
                mode: "batch",
                files: acceptedPdfFiles
              }));
            } catch (error) {
              if (educatorHubMountedRef.current) addToast(tr("educator_hub.batch_start_failed", "Could not start the PDF batch: {error}", { error: String(error && error.message || error || "unknown error") }), "error");
              return;
            }
            if (!educatorHubMountedRef.current) return;
            const intakeJob = { token: intakeToken, reader: null, cancelRead: null, cancelled: false };
            pdfBatchIntakeRef.current = intakeJob;
            const intakeIsCurrent = () => {
              if (!educatorHubMountedRef.current || intakeJob.cancelled || pdfBatchIntakeRef.current !== intakeJob) return false;
              try {
                return isPdfDocumentIntakeCurrent(intakeToken);
              } catch (_) {
                return false;
              }
            };
            if (!intakeIsCurrent()) {
              if (pdfBatchIntakeRef.current === intakeJob) pdfBatchIntakeRef.current = null;
              return;
            }
            _setPdfBatchIntakeProgressIfMounted({ completed: 0, total: acceptedPdfFiles.length, currentIndex: 0, currentName: "", totalBytes: acceptedBytes });
            addToast(tr("educator_hub.batch_preparing", "Preparing {count} PDFs for batch remediation\u2026", { count: acceptedPdfFiles.length }), "info");
            const skippedCount = files.length - pdfFiles.length;
            if (skippedCount > 0) {
              addToast(tr("educator_hub.batch_skipped_non_pdf", "{count} non-PDF file(s) were skipped; PDF batch remediation accepts PDFs only.", { count: skippedCount }), "warning");
            }
            const batchFiles = new Array(acceptedPdfFiles.length);
            for (let index = 0; index < acceptedPdfFiles.length; index += 1) {
              if (!intakeIsCurrent()) {
                if (pdfBatchIntakeRef.current === intakeJob) pdfBatchIntakeRef.current = null;
                _setPdfBatchIntakeProgressIfMounted(null);
                return;
              }
              const file = acceptedPdfFiles[index];
              _setPdfBatchIntakeProgressIfMounted({ completed: index, total: acceptedPdfFiles.length, currentIndex: index + 1, currentName: file.name || "PDF", totalBytes: acceptedBytes });
              const outcome = await new Promise((resolve) => {
                if (!intakeIsCurrent()) {
                  resolve({ stale: true });
                  return;
                }
                let reader;
                let staleMonitor = null;
                let settled = false;
                const finish = (value) => {
                  if (settled) return;
                  settled = true;
                  if (staleMonitor) clearInterval(staleMonitor);
                  if (intakeJob.reader === reader) intakeJob.reader = null;
                  intakeJob.cancelRead = null;
                  resolve(value);
                };
                try {
                  reader = new FileReader();
                  intakeJob.reader = reader;
                  intakeJob.cancelRead = () => finish({ cancelled: true });
                  staleMonitor = setInterval(() => {
                    if (!intakeIsCurrent()) {
                      if (reader && typeof reader.abort === "function") {
                        try {
                          reader.abort();
                        } catch (_) {
                        }
                      }
                      finish({ stale: true });
                    }
                  }, 200);
                  reader.onload = () => {
                    if (!intakeIsCurrent()) {
                      finish({ stale: true });
                      return;
                    }
                    const result = reader.result;
                    const comma = typeof result === "string" ? result.indexOf(",") : -1;
                    const base64 = comma >= 0 ? result.slice(comma + 1) : "";
                    if (!base64) {
                      finish({ error: new Error("The file was empty or could not be decoded.") });
                      return;
                    }
                    finish({ entry: {
                      id: Date.now() + index + Math.random(),
                      fileName: file.name,
                      fileSize: file.size,
                      base64,
                      status: "pending",
                      result: null
                    } });
                  };
                  reader.onerror = () => {
                    if (!intakeIsCurrent()) {
                      finish({ stale: true });
                      return;
                    }
                    finish({ error: reader.error || new Error("The browser could not read this file.") });
                  };
                  reader.onabort = () => {
                    if (!intakeIsCurrent() || intakeJob.cancelled) {
                      finish({ cancelled: true });
                      return;
                    }
                    finish({ error: new Error("The file read was cancelled.") });
                  };
                  reader.readAsDataURL(file);
                } catch (error) {
                  if (!intakeIsCurrent()) {
                    finish({ stale: true });
                    return;
                  }
                  finish({ error });
                }
              });
              if (!intakeIsCurrent() || outcome.stale || outcome.cancelled) {
                if (pdfBatchIntakeRef.current === intakeJob) pdfBatchIntakeRef.current = null;
                _setPdfBatchIntakeProgressIfMounted(null);
                return;
              }
              if (outcome.error) {
                addToast(tr("educator_hub.batch_read_failed", 'Could not read "{name}": {error}', { name: file.name || "PDF", error: String(outcome.error && outcome.error.message || outcome.error) }), "error");
                _setPdfBatchIntakeProgressIfMounted({ completed: index + 1, total: acceptedPdfFiles.length, currentIndex: index + 1, currentName: file.name || "PDF", totalBytes: acceptedBytes });
                continue;
              }
              batchFiles[index] = outcome.entry;
              _setPdfBatchIntakeProgressIfMounted({ completed: index + 1, total: acceptedPdfFiles.length, currentIndex: index + 1, currentName: file.name || "PDF", totalBytes: acceptedBytes });
            }
            if (!intakeIsCurrent()) {
              if (pdfBatchIntakeRef.current === intakeJob) pdfBatchIntakeRef.current = null;
              _setPdfBatchIntakeProgressIfMounted(null);
              return;
            }
            const readyFiles = batchFiles.filter(Boolean);
            if (readyFiles.length === 0) {
              if (pdfBatchIntakeRef.current === intakeJob) pdfBatchIntakeRef.current = null;
              _setPdfBatchIntakeProgressIfMounted(null);
              addToast(tr("educator_hub.batch_none_read", "None of the selected PDFs could be read."), "error");
              return;
            }
            if (pdfBatchIntakeRef.current === intakeJob) pdfBatchIntakeRef.current = null;
            _setPdfBatchIntakeProgressIfMounted(null);
            setPdfBatchSummary(null);
            setPdfBatchQueue(readyFiles);
            setPdfBatchMode(true);
            setPdfAuditResult({
              _choosing: true,
              fileName: readyFiles.length + " files",
              fileSize: readyFiles.reduce((sum, file) => sum + (Number(file.fileSize) || 0), 0)
            });
            addToast(tr("educator_hub.batch_ready", "{count} PDFs are ready for batch remediation.", { count: readyFiles.length }), "success");
            setShowEducatorHub(false);
          };
          input.click();
        } }, /* @__PURE__ */ React.createElement("span", { className: "eh-tile-icon" }, /* @__PURE__ */ React.createElement(EducatorIcon, { name: "ShieldCheck", fallback: "\u267F" })), /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("span", { className: "block font-bold" }, tr("educator_hub.document_accessibility_title", "Document accessibility")), /* @__PURE__ */ React.createElement("span", { className: "eh-note" }, bt(tr("educator_hub.document_accessibility_desc", "Check and improve PDFs, Word documents (.docx) and PowerPoint slides (.pptx)."))), /* @__PURE__ */ React.createElement("span", { className: "eh-note" }, bt(tr("educator_hub.document_accessibility_resume", "Choose a saved PDF project (.json) to resume."))))), /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-favorite": "true", "data-help-key": "educator_hub_favorite", ...favoriteProps("pdf-accessibility"), onClick: () => toggleHubFavorite("pdf-accessibility") })),
        pdfFixResult && !pdfFixLoading && !pdfAuditResult && /* @__PURE__ */ React.createElement(
          "button",
          {
            type: "button",
            "data-educator-last-audit": "true",
            onClick: () => {
              setShowEducatorHub(false);
              setPdfAuditResult({ _restored: true });
            },
            className: "min-h-11 flex items-center justify-center gap-2 px-3 py-2 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-700 rounded-xl text-xs font-bold transition-all col-span-full md:col-span-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600",
            title: t("educator_hub.view_last_audit_tooltip") || "Re-open the last PDF audit \u2014 view the diff, verification, and remediated HTML without re-running the pipeline"
          },
          /* @__PURE__ */ React.createElement("span", { "aria-hidden": "true" }, "\u{1F4CA}"),
          " ",
          t("pdf_audit.view_last_audit") || "View Last Audit",
          pdfFixResult._userEditedAt && /* @__PURE__ */ React.createElement("span", { className: "text-indigo-800 text-xs" }, _alloS2T("educator_hub.ui.edited", "\xB7 edited"))
        ),
        /* @__PURE__ */ React.createElement("div", { className: "relative group", "data-hub-id": "accessibility-lab", "data-hub-label": "Accessibility Lab", "data-hub-section": "access" }, /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-launch": "true", "data-help-key": "educator_hub_accessibility_lab_card", onClick: () => {
          setShowEducatorHub(false);
          setIsAccessibilityLabOpen(true);
        } }, /* @__PURE__ */ React.createElement("span", { className: "eh-tile-icon" }, /* @__PURE__ */ React.createElement(EducatorIcon, { name: "MousePointerClick", fallback: "\u{1F50D}" })), /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("span", { className: "block font-bold" }, tr("educator_hub.accessibility_lab_title", "Accessibility Lab")), /* @__PURE__ */ React.createElement("span", { className: "eh-note" }, bt(tr("educator_hub.accessibility_lab_desc", "Preview the student experience and check keyboard access and screen reader announcements."))))), /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-favorite": "true", "data-help-key": "educator_hub_favorite", ...favoriteProps("accessibility-lab"), onClick: () => toggleHubFavorite("accessibility-lab") })),
        /* @__PURE__ */ React.createElement("div", { className: "col-span-full", "data-hub-section-heading": "extend" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-start justify-between gap-3" }, /* @__PURE__ */ React.createElement("div", { className: "min-w-0" }, /* @__PURE__ */ React.createElement("h3", { className: "text-sm font-black uppercase tracking-wide text-indigo-800" }, tr("educator_hub.section_extend_title", "Extend and discover")), /* @__PURE__ */ React.createElement("p", { className: "text-xs text-slate-600 mt-1" }, bt(tr("educator_hub.section_extend_desc", "Find community resources, professional learning, and leadership-level tools.")))), /* @__PURE__ */ React.createElement("button", { type: "button", "data-help-key": "educator_hub_section_toggle", "data-hub-section-toggle": "extend", "aria-expanded": !hubCollapsedSections.includes("extend"), "aria-label": hubCollapsedSections.includes("extend") ? tr("hub.expand_section", "Expand section") : tr("hub.collapse_section", "Collapse section"), onClick: () => toggleHubSection("extend"), className: "eh-action eh-square" }, /* @__PURE__ */ React.createElement(EducatorIcon, { name: hubCollapsedSections.includes("extend") ? "ChevronDown" : "ChevronUp", size: 18, fallback: hubCollapsedSections.includes("extend") ? "+" : "\u2212" })))),
        /* @__PURE__ */ React.createElement("div", { className: "relative group", "data-hub-id": "community-catalog", "data-hub-label": "Community Catalog", "data-hub-section": "extend" }, /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-launch": "true", "data-help-key": "educator_hub_community_catalog_card", onClick: () => {
          setShowEducatorHub(false);
          setIsCommunityCatalogOpen(true);
        } }, /* @__PURE__ */ React.createElement("span", { className: "eh-tile-icon" }, /* @__PURE__ */ React.createElement(EducatorIcon, { name: "FolderOpen", fallback: "\u{1F5C2}\uFE0F" })), /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("span", { className: "block font-bold" }, tr("educator_hub.community_catalog_title", "Community Catalog")), /* @__PURE__ */ React.createElement("span", { className: "eh-note" }, bt(tr("educator_hub.community_catalog_desc", "Find open-licensed lessons or submit one for community review."))))), /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-favorite": "true", "data-help-key": "educator_hub_favorite", ...favoriteProps("community-catalog"), onClick: () => toggleHubFavorite("community-catalog") })),
        !hideSchoolProfessional && /* @__PURE__ */ React.createElement("div", { className: "relative group", "data-hub-id": "research-suite", "data-hub-label": "Research Suite", "data-hub-section": "extend" }, /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-launch": "true", "data-help-key": "educator_hub_research_suite_card", onClick: () => {
          setShowEducatorHub(false);
          setIsResearchSuiteOpen(true);
        } }, /* @__PURE__ */ React.createElement("span", { className: "eh-tile-icon" }, /* @__PURE__ */ React.createElement(EducatorIcon, { name: "ClipboardList", fallback: "\u{1F4C7}" })), /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("span", { className: "block font-bold" }, tr("educator_hub.research_suite_title", "Research Suite")), /* @__PURE__ */ React.createElement("span", { className: "eh-note" }, bt(tr("educator_hub.research_suite_desc", "Track consent, study measures and implementation before exporting a study."))))), /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-favorite": "true", "data-help-key": "educator_hub_favorite", ...favoriteProps("research-suite"), onClick: () => toggleHubFavorite("research-suite") })),
        !hideSchoolProfessional && /* @__PURE__ */ React.createElement("div", { className: "relative group", "data-hub-id": "professional-development", "data-hub-label": "Professional Development", "data-hub-section": "extend" }, /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-launch": "true", "data-help-key": "educator_hub_professional_dev_card", onClick: () => {
          setShowEducatorHub(false);
          try {
            window.__alloPdIntent = true;
            if (typeof window.__alloSafeSetItem === "function") window.__alloSafeSetItem("alloflow_pd_intent", "1");
            else localStorage.setItem("alloflow_pd_intent", "1");
          } catch (_) {
          }
          setIsCommunityCatalogOpen(true);
        } }, /* @__PURE__ */ React.createElement("span", { className: "eh-tile-icon" }, /* @__PURE__ */ React.createElement(EducatorIcon, { name: "GraduationCap", fallback: "\u{1F393}" })), /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("span", { className: "block font-bold" }, tr("educator_hub.professional_dev_title", "Professional Development")), /* @__PURE__ */ React.createElement("span", { className: "eh-note" }, bt(tr("educator_hub.professional_dev_desc", "Take a self-paced course, check your knowledge and save a completion record."))))), /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-favorite": "true", "data-help-key": "educator_hub_favorite", ...favoriteProps("professional-development"), onClick: () => toggleHubFavorite("professional-development") })),
        !hideSchoolProfessional && /* @__PURE__ */ React.createElement("div", { className: "relative group", "data-hub-id": "leadership-hub", "data-hub-label": "Leadership Hub", "data-hub-section": "extend" }, /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-launch": "true", "data-help-key": "educator_hub_admin_hub_card", onClick: () => {
          setShowEducatorHub(false);
          setIsAdminHubOpen(true);
        } }, /* @__PURE__ */ React.createElement("span", { className: "eh-tile-icon" }, /* @__PURE__ */ React.createElement(EducatorIcon, { name: "School", fallback: "\u{1F3DB}\uFE0F" })), /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("span", { className: "block font-bold" }, tr("educator_hub.admin_hub_title", "Leadership Hub")), /* @__PURE__ */ React.createElement("span", { className: "eh-note" }, bt(tr("educator_hub.admin_hub_desc", "Plan a UDL walkthrough, review school patterns or document a meeting."))))), /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-favorite": "true", "data-help-key": "educator_hub_favorite", ...favoriteProps("leadership-hub"), onClick: () => toggleHubFavorite("leadership-hub") })),
        !hideSchoolProfessional && /* @__PURE__ */ React.createElement("div", { className: "relative group", "data-hub-id": "school-rewards", "data-hub-label": "School Rewards & Store", "data-hub-section": "extend" }, /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-launch": "true", "data-help-key": "educator_hub_school_rewards_card", onClick: () => {
          setShowEducatorHub(false);
          openSchoolRewards();
        } }, /* @__PURE__ */ React.createElement("span", { className: "eh-tile-icon" }, /* @__PURE__ */ React.createElement(EducatorIcon, { name: "Award", fallback: "\u{1F39F}\uFE0F" })), /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("span", { className: "block font-bold" }, tr("educator_hub.school_rewards_title", "School Rewards & Store")), /* @__PURE__ */ React.createElement("span", { className: "eh-note" }, bt(tr("educator_hub.school_rewards_desc", "Award recognition points and manage the school rewards store in Google Workspace."))))), /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-favorite": "true", "data-help-key": "educator_hub_favorite", ...favoriteProps("school-rewards"), onClick: () => toggleHubFavorite("school-rewards") })),
        !hideSchoolProfessional && /* @__PURE__ */ React.createElement("div", { className: "relative group", "data-hub-id": "communications-studio", "data-hub-label": "Communications Studio", "data-hub-section": "extend" }, /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-launch": "true", "data-help-key": "educator_hub_communications_studio_card", onClick: () => {
          setShowEducatorHub(false);
          openCommunicationsStudio();
        } }, /* @__PURE__ */ React.createElement("span", { className: "eh-tile-icon" }, /* @__PURE__ */ React.createElement(EducatorIcon, { name: "MessageSquare", fallback: "\u2709\uFE0F" })), /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("span", { className: "block font-bold" }, tr("educator_hub.communications_studio_title", "Communications Studio")), /* @__PURE__ */ React.createElement("span", { className: "eh-note" }, bt(tr("educator_hub.communications_studio_desc", "Draft family updates, report card comments and replies from de-identified notes. Review before sharing."))))), /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-favorite": "true", "data-help-key": "educator_hub_favorite", ...favoriteProps("communications-studio"), onClick: () => toggleHubFavorite("communications-studio") })),
        !hideSchoolProfessional && typeof setBridgeSendOpen === "function" && /* @__PURE__ */ React.createElement("div", { className: "relative group", "data-hub-id": "family-bridge", "data-hub-label": "Family Bridge", "data-hub-section": "extend" }, /* @__PURE__ */ React.createElement(
          "button",
          {
            type: "button",
            "data-hub-launch": "true",
            "data-help-key": "educator_hub_bridge_card",
            onClick: () => {
              setShowEducatorHub(false);
              setBridgeSendOpen(true);
            }
          },
          /* @__PURE__ */ React.createElement("span", { className: "eh-tile-icon" }, /* @__PURE__ */ React.createElement(EducatorIcon, { name: "Languages", fallback: "\u25CE" })),
          /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("span", { className: "block font-bold" }, tr("educator_hub.bridge_title", "Family Bridge")), /* @__PURE__ */ React.createElement("span", { className: "eh-note" }, bt(tr("educator_hub.bridge_desc", "Translate a conversation with a family or learner and review the wording together."))))
        ), /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-favorite": "true", "data-help-key": "educator_hub_favorite", ...favoriteProps("family-bridge"), onClick: () => toggleHubFavorite("family-bridge") }))
      )))
    )
  );
}

  window.AlloModules = window.AlloModules || {};
  window.AlloModules.EducatorHubModal = { EducatorHubModal: EducatorHubModal };
  console.log('[CDN] EducatorHubModal loaded');
})();
