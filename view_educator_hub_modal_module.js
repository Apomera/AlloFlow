/**
 * AlloFlow EducatorHubModal Module
 * Auto-generated from view_educator_hub_modal_source.jsx and educator_task_panels_source.jsx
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
  return String(value || "").toLowerCase().normalize("NFD").replace(/([a-z])[\u0300-\u036f]+/g, "$1").normalize("NFC").replace(/[\u0640\u064b-\u0652\u0670]/g, "").replace(/[^\p{L}\p{M}\p{N}]+/gu, " ").trim();
}
function _educatorSearchTerms(query) {
  const original = _educatorSearchText(query).split(" ").filter(Boolean);
  const trimmed = original.filter((word) => !/^(a|an|the|me|my|please|can|you|to|i|how|do|could|make|create|build|give|run|find|crear|hacer|una|un|el|la|por|favor)$/.test(word));
  return trimmed.length && trimmed.length < original.length ? [original, trimmed] : [original];
}
function _educatorMatches(text, terms) {
  return terms.length > 0 && terms.every((term) => /^(rti|abc|iep|pei|cbm|aac|mtss|fba|bip|pd|pdf|udl|qr)$/.test(term) ? (" " + text + " ").includes(" " + term + " ") : text.includes(term));
}
const _educatorTasks = {
  exit: ["exit ticket", "exit slip", "quick check", "boleto de salida", "ticket de salida", "\u0628\u0637\u0627\u0642\u0629 \u062E\u0631\u0648\u062C", "\u0628\u0637\u0627\u0642\u0629 \u0627\u0644\u062E\u0631\u0648\u062C"],
  schedule: ["visual schedule", "picture schedule", "horario visual", "agenda visual", "\u062C\u062F\u0648\u0644 \u0645\u0635\u0648\u0631"],
  quickboards: ["first then", "first then board", "firstthen", "primero despues", "primero luego", "\u0623\u0648\u0644\u0627 \u062B\u0645"],
  board: ["communication board", "aac board", "tablero de comunicacion", "\u0644\u0648\u062D\u0629 \u062A\u0648\u0627\u0635\u0644"]
};
function _educatorTask(query) {
  const choices = _educatorSearchTerms(query);
  const phrase = choices[choices.length - 1].join(" ");
  return Object.keys(_educatorTasks).find((key) => _educatorTasks[key].includes(phrase));
}
const _educatorRoutineTerms = {
  check: _educatorTasks.exit.join(" ") + " check understanding",
  visual: _educatorTasks.schedule.join(" ")
};
const _educatorKeywords = {
  lesson: "lesson plan planning differentiation scaffold allobot objectives",
  lumen: "find evidence research citations references sources analyze data",
  document: "document builder create export download print handout slides worksheet pdf",
  whiteboard: "draw drawing sketch diagram graphic organizer brainstorming concept map",
  throughline: "unit planning curriculum lesson sequence map standards throughline",
  "text-adaptation": "adapt text simplify simplified level reading passage original supports adaptar texto simplificar nivelar lectura pasaje \u062A\u0628\u0633\u064A\u0637 \u0627\u0644\u0646\u0635 \u062A\u0643\u064A\u064A\u0641 \u0627\u0644\u0646\u0635",
  "page-designer": "allostudio design flyers posters worksheet handout layout",
  "video-studio": "screen recording video captions subtitles screencast",
  "symbol-studio": ["picture cards supports icons aac", ..._educatorTasks.schedule, ..._educatorTasks.quickboards, ..._educatorTasks.board].join(" "),
  allosheet: "spreadsheet table chart data analysis csv excel",
  directions: "lesson directions choice board instructions checklist steps response options student choice",
  "teaching-workspace": "present teach live rehearse projector paper responses classroom routines read aloud lesson notes vocabulary key terms " + _educatorTasks.exit.join(" "),
  "polls-signups": "quick live poll exit ticket word cloud survey signups signup parent conference meeting qr",
  rubrics: "rubrics scoring guide assessment criteria levels descriptors give feedback checklist write design grade with use edit rubricas criterios de evaluacion construir escala retroalimentacion \u0633\u0644\u0645 \u062A\u0642\u062F\u064A\u0631 \u0645\u0639\u0627\u064A\u064A\u0631 \u0627\u0644\u062A\u0642\u064A\u064A\u0645 \u0631\u0648\u0628\u0631\u0643",
  gradebook: "gradebook grade book saved grades export csv scores marks submission inbox grade assignments class results libro de calificaciones calificador registro notas \u0633\u062C\u0644 \u0627\u0644\u062F\u0631\u062C\u0627\u062A \u062F\u0641\u062A\u0631 \u0627\u0644\u0639\u0644\u0627\u0645\u0627\u062A",
  "reading-supports": "dyslexia dyslexic reading supports help with for reader line letter spacing ruler text size fonts read aloud accommodations dislexia apoyo para con lectura espaciado leer voz alta \u0639\u0633\u0631 \u0627\u0644\u0642\u0631\u0627\u0621\u0629 \u0635\u0639\u0648\u0628\u0627\u062A \u0627\u0644\u0642\u0631\u0627\u0621\u0629 \u062A\u0628\u0627\u0639\u062F \u0627\u0644\u062E\u0637",
  "iep-planning": "iep help write writing draft goals meeting preparation individual education plan individualized education program team supports accommodations progress monitoring pei preparar escribir ayuda plan programa de educacion individualizado metas redactar \u062E\u0637\u0629 \u0627\u0644\u0628\u0631\u0646\u0627\u0645\u062C \u0627\u0644\u062A\u0631\u0628\u0648\u064A\u0629 \u0627\u0644\u0641\u0631\u062F\u064A\u0629 \u0623\u0647\u062F\u0627\u0641 \u0643\u062A\u0627\u0628\u0629 \u0633\u0627\u0639\u062F\u0646\u064A \u0641\u064A \u0625\u0639\u062F\u0627\u062F \u0628\u0631\u0646\u0627\u0645\u062C \u062A\u0631\u0628\u0648\u064A \u0641\u0631\u062F\u064A",
  "teacher-dashboard": "student work class quiz results submissions give feedback review progress trends dashboard grades small groups",
  "assessment-center": "progress monitoring rti mtss cbm intervention screening curriculum based measurement probes math fluency reading seguimiento del progreso \u0645\u062A\u0627\u0628\u0639\u0629 \u0627\u0644\u062A\u0642\u062F\u0645",
  "dynamic-assessment": "test teach retest graduated prompts learning potential iep goals",
  "behavior-lens": "abc fba bip behavior behaviour observations intervention positive supports dbr",
  "report-writer": "clinical report writing assessment narrative review",
  "pdf-accessibility": "fix accessible files remediation pdf word docx powerpoint pptx saved project json audit",
  "accessibility-lab": "student preview accessibility wcag keyboard screen reader simulate contrast",
  "community-catalog": "shared resources open lessons templates library oer",
  "research-suite": "studies study irb consent instruments survey fidelity",
  "professional-development": "professional learning training pd course certificate",
  "leadership-hub": "admin principal walkthroughs meetings leadership school equity teacher evaluation",
  "school-rewards": "recognition points rewards prize shop pbis",
  "communications-studio": "letters family parent update email newsletter report card comments draft translate translation",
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
function _educatorQuickToolCategories(tr) {
  return [
    { id: "all", label: tr("educator_hub.qt_cat_all", "All") },
    { id: "plan", label: tr("educator_hub.qt_cat_plan", "Plan & Differentiate") },
    { id: "assess", label: tr("educator_hub.qt_cat_assess", "Assess & Feedback") },
    { id: "family", label: tr("educator_hub.qt_cat_family", "Families & Multilingual") },
    { id: "sped", label: tr("educator_hub.qt_cat_sped", "SpEd / IEP & Student Rooms") }
  ];
}
const _EDUCATOR_START_HERE_DEFAULTS = [
  { id: "writing-feedback", key: "educator_hub.qt_start_writing_feedback", fallback: "Rubric Writing Feedback" },
  { id: "fast-rubric", key: "educator_hub.qt_start_fast_rubric", fallback: "Fast Rubric Builder" },
  { id: "family-email", key: "educator_hub.qt_start_family_email", fallback: "Parent / Family Email Composer" },
  { id: "lesson", key: "educator_hub.qt_start_lesson_builder", fallback: "Lesson Builder" }
];
function _educatorQuickToolDefs(tr) {
  return [
    {
      id: "family-email",
      kind: "task",
      group: "new",
      category: "family",
      icon: "Mail",
      title: tr("educator_hub.qt_family_email_title", "Parent / Family Email Composer"),
      desc: tr("educator_hub.qt_family_email_desc", "Draft de-identified family emails in 6 PPS languages with side-by-side English and Google Docs copy."),
      keywords: "parent email family email multilingual caregiver message spanish arabic somali french portuguese"
    },
    {
      id: "accommodations-504",
      kind: "task",
      group: "new",
      category: "sped",
      icon: "ShieldCheck",
      title: tr("educator_hub.qt_504_title", "504 & IEP Accommodation Suggester"),
      desc: tr("educator_hub.qt_504_desc", "Select access barriers to draft Presentation, Response, Setting, and Timing supports."),
      keywords: "504 accommodation accommodations suggester udl barrier supports classroom modifications"
    },
    {
      id: "transcript-quiz",
      kind: "task",
      group: "new",
      category: "assess",
      icon: "ListChecks",
      title: tr("educator_hub.qt_transcript_quiz_title", "Video / Transcript \u2192 Quiz Builder"),
      desc: tr("educator_hub.qt_transcript_quiz_desc", "Paste a video transcript or captions to generate student questions, answer key, and UDL starters."),
      keywords: "video quiz transcript quiz captions youtube quiz builder comprehension questions"
    },
    {
      id: "real-world-hook",
      kind: "task",
      group: "new",
      category: "plan",
      icon: "Sparkles",
      title: tr("educator_hub.qt_hook_title", "Real-World Hook & Multiple Explanations"),
      desc: tr("educator_hub.qt_hook_desc", "Create a 3-minute lesson hook plus analogy, visual model, and plain-language explanations."),
      keywords: "real world hook multiple explanations analogy misconception lesson opener engage"
    },
    {
      id: "fast-rubric",
      kind: "task",
      group: "new",
      category: "assess",
      icon: "Scale",
      title: tr("educator_hub.qt_fast_rubric_title", "Fast Rubric Builder"),
      desc: tr("educator_hub.qt_fast_rubric_desc", "Generate a 3- or 4-level standards-aligned rubric table and copy formatted for Google Docs."),
      keywords: "fast rubric rubric builder rubric generator 4 level rubric google docs table"
    },
    {
      id: "writing-feedback",
      kind: "task",
      group: "new",
      category: "assess",
      icon: "Edit",
      title: tr("educator_hub.qt_writing_feedback_title", 'Writing Feedback ("Glow / Grow / Next Step")'),
      desc: tr("educator_hub.qt_writing_feedback_desc", "Paste de-identified student writing for rubric-aligned Glow, Grow, concrete Next Steps, and bilingual caregiver summary."),
      keywords: "writing feedback glow grow next step rubric essay paragraph narrative argument informative lab report caregiver"
    },
    {
      id: "standards-unpacker",
      kind: "task",
      group: "new",
      category: "plan",
      icon: "Target",
      title: tr("educator_hub.qt_standards_unpacker_title", 'Standards Unpacker & "I Can" Targets'),
      desc: tr("educator_hub.qt_standards_unpacker_desc", "Unpack any CCSS, NGSS, or Maine MLR standard into prerequisites, I Can targets, vocabulary, misconceptions, and a 2-min check."),
      keywords: "standards unpacker ccss ngss maine mlr i can learning targets prerequisite skills misconceptions formative check"
    },
    {
      id: "dok-spiraler",
      kind: "task",
      group: "new",
      category: "assess",
      icon: "Layers",
      title: tr("educator_hub.qt_dok_spiraler_title", "DOK 1\u20134 Question Spiraler"),
      desc: tr("educator_hub.qt_dok_spiraler_desc", "Turn a topic or passage into balanced DOK 1\u20134 questions with sentence stems and teacher answer cues."),
      keywords: "dok depth of knowledge question spiraler recall skill concept strategic extended thinking blooms stems"
    },
    {
      id: "bell-ringer-review",
      kind: "task",
      group: "new",
      category: "assess",
      icon: "Sparkles",
      title: tr("educator_hub.qt_bell_ringer_title", "Bell-Ringer / Do-Now & Jeopardy Review Builder"),
      desc: tr("educator_hub.qt_bell_ringer_desc", "Build a 5-day Do-Now warm-up set or a 4\xD74 Jeopardy Classroom Review Board (100\u2013400 pts) with answer key."),
      keywords: "bell ringer do now warm up jeopardy review game board trivia 100 400 classroom review"
    },
    {
      id: "math-spiral-local",
      kind: "task",
      group: "new",
      category: "plan",
      icon: "BarChart3",
      title: tr("educator_hub.qt_math_spiral_title", "Math Spiral & Portland/Maine Word Problems"),
      desc: tr("educator_hub.qt_math_spiral_desc", "Generate a 6-item tiered math spiral (2 review, 2 current skill, 2 Portland/Maine real-world problems) with worked key."),
      keywords: "math spiral review word problems portland maine casco bay fractions ratios equations local real world"
    },
    { id: "lesson", kind: "card", group: "core", category: "plan", icon: "Wand2", title: tr("educator_hub.lesson_builder_title", "Help me build a lesson"), desc: tr("educator_hub.lesson_builder_desc", "Plan a differentiated lesson step by step with AlloBot.") },
    { id: "text-adaptation", kind: "card", group: "core", category: "plan", icon: "BookOpen", title: tr("sidebar.tool_simplified", "Text Adaptation"), desc: tr("educator_hub.qt_adapt_desc", "Level reading passages and create accessible companions.") },
    { id: "directions", kind: "card", group: "core", category: "plan", icon: "ListOrdered", title: tr("educator_hub.directions_title", "Lesson Directions"), desc: tr("educator_hub.directions_desc", "Write step-by-step instructions and offer a choice of ways to respond.") },
    { id: "teaching-workspace", kind: "card", group: "core", category: "plan", icon: "Presentation", title: tr("educator_hub.workspace_title", "Teaching Workspace"), desc: tr("educator_hub.workspace_desc", "Rehearse a lesson, present prompts and prepare paper or digital responses.") },
    { id: "iep-planning", kind: "card", group: "core", category: "sped", icon: "UserCheck", title: tr("educator_hub.iep_title", "IEP planning"), desc: tr("educator_hub.iep_desc", "Practice writing a goal and plan how to check progress with the team.") },
    { id: "reading-supports", kind: "card", group: "core", category: "sped", icon: "Type", title: tr("educator_hub.reading_title", "Reading supports"), desc: tr("educator_hub.reading_desc", "Try text size, spacing and read-aloud on a sample passage.") },
    { id: "pdf-accessibility", kind: "card", group: "core", category: "sped", icon: "ShieldCheck", title: tr("educator_hub.document_accessibility_title", "Document accessibility"), desc: tr("educator_hub.document_accessibility_desc", "Check and improve PDFs, Word documents (.docx) and PowerPoint slides (.pptx).") },
    { id: "symbol-studio", kind: "card", group: "core", category: "sped", icon: "Layout", title: tr("educator_hub.symbol_studio_title", "Symbol Studio"), desc: tr("educator_hub.symbol_studio_desc", "Create and edit picture cues for AAC boards, schedules and visual supports.") },
    { id: "polls-signups", kind: "card", group: "core", category: "family", icon: "Calendar", title: tr("educator_hub.activities_title", "Polls & Sign-ups"), desc: tr("educator_hub.activities_desc", "Collect sign-ups, make a word cloud or run a quick poll by link or QR code.") },
    { id: "gradebook", kind: "card", group: "core", category: "assess", icon: "ListChecks", title: tr("educator_hub.book_title", "Gradebook"), desc: tr("educator_hub.book_desc", "Find saved grades, review submissions or check quiz results.") },
    { id: "assessment-center", kind: "card", group: "core", category: "assess", icon: "TrendingUp", title: tr("educator_hub.assessment_center_title", "Assessment Center"), desc: tr("educator_hub.assessment_center_desc", "Track progress with screening, CBM probes and RTI intervention logs.") },
    { id: "communications-studio", kind: "card", group: "core", category: "family", icon: "MessageSquare", title: tr("educator_hub.communications_studio_title", "Communications Studio"), desc: tr("educator_hub.communications_studio_desc", "Draft family updates, report card comments and replies from de-identified notes. Review before sharing.") },
    { id: "family-bridge", kind: "card", group: "core", category: "family", icon: "Languages", title: tr("educator_hub.bridge_title", "Family Bridge"), desc: tr("educator_hub.bridge_desc", "Translate a conversation with a family or learner and review the wording together.") }
  ];
}
function _educatorStudentRoomPresetMeta(tr) {
  return [
    {
      id: "writing-coach",
      icon: "Edit",
      title: tr("educator_hub.room_writing_coach", "Writing Coach"),
      desc: tr("educator_hub.room_writing_coach_desc", "Guides structure, evidence, and revision with questions \u2014 never writes the paragraph for the learner.")
    },
    {
      id: "socratic-math",
      icon: "BarChart3",
      title: tr("educator_hub.room_socratic_math", "Socratic Math Tutor"),
      desc: tr("educator_hub.room_socratic_math_desc", "Scaffolds strategy, models, and next-step hints without handing over the final answer.")
    },
    {
      id: "debate-partner",
      icon: "Scale",
      title: tr("educator_hub.room_debate_partner", "Debate & Evidence Partner"),
      desc: tr("educator_hub.room_debate_partner_desc", "Tests claims respectfully, asks for textual evidence, and prompts counterarguments.")
    },
    {
      id: "study-quiz-bot",
      icon: "ListChecks",
      title: tr("educator_hub.room_study_quiz", "Study Quiz Bot"),
      desc: tr("educator_hub.room_study_quiz_desc", "Runs one-question-at-a-time retrieval practice with hints and mastery checks.")
    },
    {
      id: "character-chat",
      icon: "BookOpen",
      title: tr("educator_hub.room_character_chat", "Historical / Book Character Chat"),
      desc: tr("educator_hub.room_character_chat_desc", "Stays in teacher-approved historical or literary context grounded in class readings.")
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
    lessonLanguage: typeof document !== "undefined" && document.documentElement.lang || "en",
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
    if (!raw) raw = JSON.parse(sessionStorage.getItem(key), (k, v) => k === "__proto__" || k === "constructor" || k === "prototype" ? void 0 : v);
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
.theme-contrast .eh-dialog,[data-reading-theme="highContrast"] .eh-dialog,.eh-dialog[data-reading-theme="highContrast"]{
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
.eh-dialog .eh-specialist{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,9rem),1fr));gap:.5rem;margin-bottom:.75rem}
.eh-dialog .eh-specialist .eh-action{background:var(--eh-accent);color:var(--eh-brand);border-color:var(--eh-brand);padding-inline:.45rem;min-width:0}
.eh-dialog .eh-specialist .eh-action:hover{background:var(--eh-soft)}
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
.eh-dialog .eh-qt-card{position:relative;display:flex;min-width:0}
.eh-dialog .eh-qt-card>.eh-route{padding-inline-end:min(3.5rem,60px);height:100%}
.eh-dialog .eh-qt-card>.eh-star{position:absolute;top:.35rem;inset-inline-end:.35rem}
.eh-dialog .eh-qt-box{border:1px solid var(--eh-edge);border-radius:.875rem;background:var(--eh-soft);padding:.85rem 1rem;margin:.85rem 0}
.eh-dialog .eh-qt-box h4{margin:0 0 .45rem;font-size:.98rem;font-weight:780;color:var(--eh-text)}
.eh-dialog .eh-qt-start-here{border:1px solid var(--eh-brand);border-radius:.875rem;background:var(--eh-soft);padding:.75rem .95rem;margin:.75rem 0}
.eh-dialog .eh-qt-start-head{display:flex;align-items:baseline;justify-content:space-between;flex-wrap:wrap;gap:.35rem .75rem;margin-bottom:.5rem}
.eh-dialog .eh-qt-start-head h4{margin:0;font-size:.95rem;font-weight:800;color:var(--eh-text)}
.eh-dialog .eh-qt-start-pills{display:flex;flex-wrap:wrap;gap:.45rem}
.eh-dialog .eh-qt-start-pill{display:inline-flex;align-items:center;gap:.4rem;padding:.45rem .8rem;border:1px solid var(--eh-edge);border-radius:999px;background:var(--eh-face);color:var(--eh-brand);font-size:.86rem;font-weight:700;line-height:1.25;transition:background-color .14s,border-color .14s}
.eh-dialog .eh-qt-start-pill:hover{background:var(--eh-accent);border-color:var(--eh-brand)}
.eh-dialog .eh-qt-controls{display:flex;flex-direction:column;gap:.55rem;margin:.65rem 0 .85rem}
.eh-dialog .eh-qt-pills{display:flex;flex-wrap:wrap;align-items:center;gap:.4rem;padding:.45rem 0;border-bottom:1px solid var(--eh-edge)}
.eh-dialog .eh-qt-pill{display:inline-flex;align-items:center;gap:.35rem;padding:.45rem .8rem;border:1px solid var(--eh-edge);border-radius:999px;background:var(--eh-face);color:var(--eh-muted);font-size:.85rem;font-weight:650;line-height:1.25;transition:background-color .14s,border-color .14s,color .14s}
.eh-dialog .eh-qt-pill:hover{background:var(--eh-soft);border-color:var(--eh-brand);color:var(--eh-brand)}
.eh-dialog .eh-qt-pill[aria-pressed="true"]{background:var(--eh-accent);border-color:var(--eh-brand);color:var(--eh-brand);font-weight:750}
.eh-dialog .eh-qt-pill-count{font-size:.78rem;opacity:.9}
.eh-dialog .eh-recent-list{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,14rem),1fr));gap:.5rem;margin-top:.5rem}
.eh-dialog .eh-recent-item{text-align:start;border:1px solid var(--eh-edge);border-radius:.65rem;background:var(--eh-face);padding:.55rem .7rem;display:flex;flex-direction:column;gap:.2rem;color:var(--eh-text)}
.eh-dialog .eh-recent-item:hover,.eh-dialog .eh-recent-item[aria-pressed="true"]{border-color:var(--eh-brand);background:var(--eh-accent)}
.eh-dialog .eh-recent-item strong{font-size:.88rem;line-height:1.3}
.eh-dialog .eh-recent-item span{font-size:.78rem;color:var(--eh-muted)}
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
    openSubmissionInbox,
    openDirectionsComposer,
    openSymbolStudioAt,
    openTextAdaptation,
    rehearsalGuides = [],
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
    openFamilyConversation,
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
  const staffTools = isTeacherMode === true && !hideSchoolProfessional;
  const [taskPage, setTaskPage] = React.useState("");
  const taskRef = React.useRef(null);
  const returnToTool = React.useRef(null);
  const _staffTaskPages = [
    "rubrics",
    "fast-rubric",
    "iep-planning",
    "family-email",
    "accommodations-504",
    "transcript-quiz",
    "real-world-hook",
    "writing-feedback",
    "standards-unpacker",
    "dok-spiraler",
    "bell-ringer-review",
    "math-spiral-local",
    "student-room-presets"
  ];
  const activePage = taskPage === "reading-supports" || staffTools && (taskPage === "gradebook" && typeof openSubmissionInbox === "function" || _staffTaskPages.includes(taskPage)) ? taskPage : "";
  const [roomPresetInitial, setRoomPresetInitial] = React.useState("writing-coach");
  const [quickToolPins, setQuickToolPins] = React.useState(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem("alloflow_hub_quick_tool_pins_v1") || "[]", function(k, v) {
        return k === "__proto__" || k === "constructor" || k === "prototype" ? void 0 : v;
      });
      return Array.isArray(parsed) ? parsed.filter((v) => typeof v === "string" && v.trim()) : [];
    } catch (_) {
      return [];
    }
  });
  const [quickToolsCategory, setQuickToolsCategory] = React.useState("all");
  const quickToolsSearchRef = React.useRef(null);
  const [recentOutputs, setRecentOutputs] = React.useState([]);
  const [selectedRecentId, setSelectedRecentId] = React.useState("");
  React.useLayoutEffect(() => {
    if (taskPage && (!isOpen || !activePage)) setTaskPage("");
  }, [isOpen, activePage, taskPage]);
  React.useLayoutEffect(() => {
    if (!staffTools) {
      setRecentOutputs([]);
      setSelectedRecentId("");
      setQuickToolsCategory("all");
    }
  }, [staffTools]);
  React.useEffect(() => {
    try {
      localStorage.setItem("alloflow_hub_quick_tool_pins_v1", JSON.stringify(quickToolPins));
    } catch (_) {
    }
  }, [quickToolPins]);
  const toggleQuickToolPin = (id) => {
    if (typeof id !== "string" || !id.trim()) return;
    setQuickToolPins((current) => current.includes(id) ? current.filter((v) => v !== id) : [id, ...current]);
  };
  const recordRecentOutput = React.useCallback((entry) => {
    if (!staffTools || !entry || !String(entry.text || "").trim()) return;
    const cleanText = String(entry.text).trim();
    const key = String(entry.toolId || "draft") + "::" + String(entry.name || "output");
    setRecentOutputs((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing && existing.text === cleanText && existing.title === entry.title) return prev;
      const nextItem = {
        id: existing ? existing.id : key + "::" + Date.now(),
        key,
        toolId: String(entry.toolId || ""),
        toolLabel: String(entry.toolLabel || entry.title || "Quick Tool"),
        name: String(entry.name || "draft"),
        title: String(entry.title || "Draft"),
        text: cleanText,
        html: typeof entry.html === "string" ? entry.html : "",
        updatedAt: (/* @__PURE__ */ new Date()).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      };
      return [nextItem, ...prev.filter((item) => item.key !== key)].slice(0, 8);
    });
  }, [staffTools]);
  const clearRecentOutputs = () => {
    setRecentOutputs([]);
    setSelectedRecentId("");
  };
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
  const finishCloseHub = () => {
    if (pdfBatchIntakeRef.current) {
      _cancelPdfBatchIntake(true);
    }
    if (typeof setShowEducatorHub === "function") setShowEducatorHub(false);
  };
  const requestCloseHub = () => taskRef.current ? taskRef.current.leave(finishCloseHub) : finishCloseHub();
  const closeHandlerRef = React.useRef(requestCloseHub);
  closeHandlerRef.current = () => taskRef.current ? taskRef.current.back() : requestCloseHub();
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
        if (typeof document !== "undefined" && document.querySelector("[data-allo-reading-settings]")) return;
        try {
          if (event.target && typeof event.target.matches === "function" && event.target.matches("select:open")) return;
        } catch (_) {
        }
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
  const rehearsalGuideRef = React.useRef(null);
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
  const openTask = (id) => {
    if (taskRef.current) return;
    if (speakingHubRef.current) stopHubSpeech();
    returnToTool.current = { focus: document.activeElement, scroll: hubBodyRef.current?.scrollTop || 0 };
    setTaskPage(id);
  };
  React.useLayoutEffect(() => {
    const state = returnToTool.current;
    if (!activePage && state) {
      returnToTool.current = null;
      if (!isOpen) return;
      if (hubBodyRef.current) hubBodyRef.current.scrollTop = state.scroll;
      const el = state.focus;
      const focus = dialogRef.current?.contains(el) && !el.closest("[hidden]") ? el : hubSearchRef.current;
      focus?.focus({ preventScroll: true });
    }
  }, [isOpen, activePage]);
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
    if (!grid || taskRef.current) return false;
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
      const destination = shell.querySelector("[data-hub-destination]");
      const text = destination ? shell.textContent.replace(destination.textContent, "") : shell.textContent;
      const searchText = _educatorSearchText([text, shell.dataset.hubLabel, _educatorKeywords[id]].join(" "));
      return { id, label: liveTitle || shell.dataset.hubLabel, section: shell.dataset.hubSection, searchText };
    });
    setHubCards((prev) => prev.length === cards.length && cards.every((c, i) => c.id === prev[i].id && c.label === prev[i].label && c.searchText === prev[i].searchText) ? prev : cards);
  }, [isOpen, staffTools, hideSchoolProfessional, hideFromFamily, t, openTeachingWorkspace, openDirectionsComposer, openTextAdaptation, openTeacherDashboard, openSubmissionInbox, setBridgeSendOpen]);
  const hubFiltered = Boolean(hubQuery.trim() || hubFavoritesOnly || hubSectionFilter !== "all");
  const toolCountText = hubVisibleCount === 1 ? tr("educator_hub.one_tool", "1 tool available") : hubVisibleCount + " " + tr("hub.tools_available", "tools available");
  React.useLayoutEffect(() => {
    const grid = hubGridRef.current;
    if (!grid) return;
    const query = hubQuery.trim();
    const [exact, shorter] = _educatorSearchTerms(query);
    const tokens = shorter && !hubCards.some((card) => _educatorMatches(card.searchText, exact)) ? shorter : exact;
    const shells = Array.from(grid.querySelectorAll("[data-hub-id]"));
    const visibleSections = /* @__PURE__ */ new Set();
    const filtered = Boolean(query || hubFavoritesOnly || hubSectionFilter !== "all");
    let count = 0;
    shells.forEach((shell) => {
      const id = shell.dataset.hubId;
      const text = hubCardMap.get(id)?.searchText || "";
      const queryMatches = !query || _educatorMatches(text, tokens);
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
  const specialistCards = staffTools && userRole === "specialist" ? availableCards(["behavior-lens", "report-writer"]).filter((card) => typeof (card.id === "behavior-lens" ? props.setShowBehaviorLens : props.setShowReportWriter) === "function") : [];
  const browseQuickCards = quickCards.filter((card) => !specialistCards.some((shortcut2) => shortcut2.id === card.id));
  const recentCards = availableCards(hubRecentIds);
  const favoriteCards = availableCards(hubFavoriteIds);
  const recommendedCards = availableCards([...roleIds.slice(0, 2), ...hubUsageRankedIds, ...roleIds]).filter((card) => !hubFavoriteIds.includes(card.id)).slice(0, 5);
  const availableRoutines = routines.filter((routine) => routine.steps.every(([id]) => !id || hubCardMap.has(id)));
  const quickToolDefs = _educatorQuickToolDefs(tr);
  const quickToolCategories = _educatorQuickToolCategories(tr);
  const quickToolCards = staffTools ? quickToolDefs.filter((item) => item.kind === "task" || hubCardMap.has(item.id)) : [];
  const quickToolMap = new Map(quickToolCards.map((item) => [item.id, item]));
  const studentRoomPresets = _educatorStudentRoomPresetMeta(tr);
  const studentRoomEntry = {
    id: "student-room-presets",
    kind: "task",
    group: "student-rooms",
    category: "sped",
    icon: "ShieldCheck",
    title: tr("educator_hub.student_rooms_title", "Guardrailed Student Room Launcher"),
    desc: tr("educator_hub.student_rooms_desc", "Configure 1-click teacher-locked student AI rooms with Hint-Only, On-Topic, Reading-Cap, Zero-PII guardrails, and transcript receipts."),
    keywords: "student room presets magicstudent writing coach socratic math tutor debate evidence partner study quiz bot historical book character chat guardrailed transcript receipt"
  };
  const pinnedQuickTools = quickToolPins.map((id) => quickToolMap.get(id)).filter(Boolean);
  const startHereDefaultTools = _EDUCATOR_START_HERE_DEFAULTS.map((def) => {
    const item = quickToolMap.get(def.id);
    return item ? { item, label: tr(def.key, def.fallback) } : null;
  }).filter(Boolean);
  const qtQuery = hubQuery.trim();
  const [qtExact, qtShorter] = _educatorSearchTerms(qtQuery);
  const qtSearchIndex = new Map(quickToolCards.map((item) => [
    item.id,
    _educatorSearchText([
      item.title,
      item.desc,
      item.keywords || "",
      _educatorKeywords[item.id] || "",
      hubCardMap.get(item.id)?.searchText || ""
    ].join(" "))
  ]));
  const qtTokens = qtShorter && !quickToolCards.some((item) => _educatorMatches(qtSearchIndex.get(item.id) || "", qtExact)) ? qtShorter : qtExact;
  const quickToolsMatchingQuery = qtQuery ? quickToolCards.filter((item) => _educatorMatches(qtSearchIndex.get(item.id) || "", qtTokens)) : quickToolCards;
  const quickToolCategoryCounts = quickToolCategories.reduce((acc, cat) => {
    acc[cat.id] = cat.id === "all" ? quickToolsMatchingQuery.length : quickToolsMatchingQuery.filter((item) => item.category === cat.id).length;
    return acc;
  }, {});
  const filteredQuickToolCards = quickToolsCategory === "all" ? quickToolsMatchingQuery : quickToolsMatchingQuery.filter((item) => item.category === quickToolsCategory);
  const filteredQuickGenerators = filteredQuickToolCards.filter((item) => item.group === "new");
  const filteredQuickCore = filteredQuickToolCards.filter((item) => item.group === "core");
  const showStudentRoomsCategory = quickToolsCategory === "all" || quickToolsCategory === "sped";
  const studentRoomEntryMatchesQuery = !qtQuery || _educatorMatches(
    _educatorSearchText([studentRoomEntry.title, studentRoomEntry.desc, studentRoomEntry.keywords].join(" ")),
    qtTokens
  );
  const filteredStudentRoomPresets = showStudentRoomsCategory ? !qtQuery ? studentRoomPresets : (() => {
    const matched = studentRoomPresets.filter((preset) => _educatorMatches(
      _educatorSearchText([preset.title, preset.desc, "student room preset guardrailed"].join(" ")),
      qtTokens
    ));
    return matched.length ? matched : studentRoomEntryMatchesQuery ? studentRoomPresets : [];
  })() : [];
  const showStudentRoomsBox = showStudentRoomsCategory && filteredStudentRoomPresets.length > 0;
  const activeQuickToolsCategoryMeta = quickToolCategories.find((c) => c.id === quickToolsCategory) || quickToolCategories[0];
  const quickToolsFiltered = Boolean(qtQuery || quickToolsCategory !== "all");
  const quickToolsStatusText = quickToolsCategory === "all" ? tr("educator_hub.quick_tools_showing", "Showing {count} of {total} Quick Tools", { count: filteredQuickToolCards.length, total: quickToolCards.length }) : tr("educator_hub.quick_tools_showing_cat", "Showing {count} of {total} Quick Tools in {category}", { count: filteredQuickToolCards.length, total: quickToolCards.length, category: activeQuickToolsCategoryMeta.label });
  const selectedRecentOutput = recentOutputs.find((item) => item.id === selectedRecentId) || null;
  const routineQuery = _educatorSearchText(hubQuery);
  const matchingRoutines = !hubFavoritesOnly && hubSectionFilter === "all" && routineQuery.length >= 3 ? _educatorSearchTerms(routineQuery).reduce((found, terms) => found.length ? found : availableRoutines.filter((routine) => {
    const text = _educatorSearchText([routine.title, routine.outcome, _educatorRoutineTerms[routine.id]].join(" "));
    return _educatorMatches(text, terms);
  }), []) : [];
  const relatedRoutine = matchingRoutines.length === 1 ? matchingRoutines[0] : null;
  const searchableQuickTasks = staffTools ? [...quickToolCards.filter((item) => item.kind === "task"), studentRoomEntry] : [];
  const matchingQuickTools = staffTools && !hubFavoritesOnly && hubSectionFilter === "all" && routineQuery.length >= 3 ? _educatorSearchTerms(routineQuery).reduce((found, terms) => found.length ? found : searchableQuickTasks.filter((item) => {
    const text = _educatorSearchText([item.title, item.desc, item.keywords].join(" "));
    return _educatorMatches(text, terms);
  }), []) : [];
  const relatedQuickTool = matchingQuickTools.length === 1 ? matchingQuickTools[0] : null;
  const launchQuickTool = (item) => {
    if (!item || !staffTools) return;
    if (item.kind === "task") openTask(item.id);
    else activateHubCard(item.id);
  };
  const openStudentRoomPreset = (presetId) => {
    if (!staffTools) return;
    if (presetId) setRoomPresetInitial(presetId);
    openTask("student-room-presets");
  };
  const relatedLabel = relatedRoutine && tr("educator_hub.routine_match", "Guided routine \xB7 {title}", { title: relatedRoutine.title });
  const hubCountText = relatedLabel ? toolCountText + ". " + relatedLabel : toolCountText;
  const activeRoutine = availableRoutines.find((routine) => routine.id === routineProgress.active);
  const task = hubView === "browse" && hubQuery ? _educatorTask(hubQuery) : null;
  const ticketLabel = tr("educator_hub.launch_ticket", "Open a new exit ticket");
  const studioTab = typeof openSymbolStudioAt === "function" && task && task !== "exit" ? task : null;
  const studioTabLabel = (tab) => tab === "schedule" ? tr("symbol_studio.nav_schedule", "Sequences") : tab === "quickboards" ? tr("symbol_studio.nav_quickboards", "Quick Boards") : tr("symbol_studio.nav_board", "Board Builder");
  const visualStep = (id) => id === "symbol-studio" && activeRoutine?.id === "visual" && typeof openSymbolStudioAt === "function";
  const completedSteps = (routine) => routineProgress.done[routine.id]?.filter(Boolean).length || 0;
  const routineSummary = (routine) => tr("educator_hub.routine_progress", "{done} of {total} steps complete", {
    done: completedSteps(routine),
    total: routine.steps.length
  });
  const isGuideStep = (id) => id === "teaching-workspace" && activeRoutine?.id === "lesson" && rehearsalGuides.length > 0;
  const stepLabel = ([id, , action]) => action === "exit" ? ticketLabel : visualStep(id) ? hubCardMap.get(id)?.label + " \xB7 " + studioTabLabel("schedule") : isGuideStep(id) ? tr("directions.rehearse_draft", "Rehearse these directions") : hubCardMap.get(id)?.label;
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
    let copied = false;
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        await navigator.clipboard.writeText(routineText);
        copied = true;
      }
    } catch (_) {
    }
    if (!copied && typeof window !== "undefined" && typeof window.alloCopyText === "function") {
      try {
        copied = !!await window.alloCopyText(routineText);
      } catch (_) {
      }
    }
    if (!copied && typeof document !== "undefined" && typeof document.execCommand === "function" && document.body) {
      try {
        const ta = document.createElement("textarea");
        ta.value = routineText;
        ta.setAttribute("readonly", "");
        ta.style.cssText = "position:fixed;left:-9999px;top:0;opacity:0;";
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        copied = !!document.execCommand("copy");
        ta.remove();
      } catch (_) {
      }
    }
    const status = copied ? "copied" : "manual";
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
    } else if (visualStep(id)) {
      rememberLaunch(id);
      setShowEducatorHub(false);
      openSymbolStudioAt("schedule");
    } else if (isGuideStep(id)) {
      const guideId = rehearsalGuideRef.current?.value || rehearsalGuides[0].id;
      if (!rehearsalGuides.some((guide) => guide.id === guideId)) return;
      rememberLaunch(id);
      setShowEducatorHub(false);
      openTeachingWorkspace({ guideId, source: "educator-routine" });
    } else activateHubCard(id);
  };
  const speakableTools = () => {
    if (hubView === "quick-tools") return filteredQuickToolCards.map((item) => item.title).join(", ") || tr("hub.no_matching_tools", "No tools match your current filters.");
    if (hubView === "routines") return activeRoutine ? [activeRoutine.title, routineSummary(activeRoutine), ...activeRoutine.steps.map((step) => [stepLabel(step), step[1]].filter(Boolean).join(". "))].join(" ") : availableRoutines.map((routine) => routine.title).join(", ");
    if (hubView === "personal") {
      const cards = hubManageFavorites ? hubCards : [...quickCards, ...recommendedCards];
      return Array.from(new Set(cards.map((c) => c.label))).join(", ");
    }
    const ids = Array.from(hubGridRef.current?.querySelectorAll("[data-hub-id]:not([hidden])") || [], (el) => el.dataset.hubId);
    const browseIds = hubFiltered ? ids : [...specialistCards.map((card) => card.id), ...ids];
    return [relatedLabel, ...availableCards(browseIds).map((c) => {
      if (c.id === "symbol-studio" && studioTab) return c.label + " \xB7 " + studioTabLabel(studioTab);
      if (c.id === "teaching-workspace" && task === "exit") return c.label + " \xB7 " + ticketLabel;
      return c.label;
    })].filter(Boolean).join(", ") || tr("hub.no_matching_tools", "No tools match your current filters.");
  };
  React.useEffect(() => {
    if (speakingHubRef.current) stopHubSpeech();
  }, [hubView, hubQuery, hubSectionFilter, hubFavoritesOnly, hubCollapsedSections, hubRoleKey, routineProgress, hideSchoolProfessional, hideFromFamily, quickToolsCategory]);
  const toggleHubSpeech = (sample, language) => {
    if (speakingHubRef.current) {
      stopHubSpeech();
      return;
    }
    if (isHubGlobalMuted()) {
      stopHubSpeech();
      return;
    }
    const spoken = typeof sample === "string" ? sample : tr("educator_hub.title", "Educator Tools") + ". " + speakableTools();
    try {
      if (typeof window !== "undefined" && window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.speak === "function") {
        speakingHubRef.current = true;
        setIsSpeakingHub(true);
        const playback = typeof language === "string" && language ? window.AlloSpeechPlayer.speak(spoken, { locale: language, language: language.startsWith("ar") ? "Arabic" : language.startsWith("es") ? "Spanish (Latin America)" : language }) : window.AlloSpeechPlayer.speak(spoken);
        Promise.resolve(playback).catch(() => {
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
        if (typeof language === "string" && language) utter.lang = language;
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
    ...staffTools ? [["quick-tools", "Wand2", tr("educator_hub.quick_tools", "Quick Tools"), quickToolCards.length]] : [],
    ["routines", "ListChecks", tr("educator_hub.routines", "Guided routines"), activeRoutine ? completedSteps(activeRoutine) + "/" + activeRoutine.steps.length : availableRoutines.length],
    ["personal", "Star", tr("educator_hub.my_tools", "My tools"), quickCards.length]
  ];
  React.useLayoutEffect(() => {
    if (!staffTools && hubView === "quick-tools") setHubView("browse");
  }, [staffTools, hubView]);
  React.useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !isOpen) return;
    if (activePage) {
      dialog.__alloEducatorTools = { actions: [], close: requestCloseHub };
      return () => {
        delete dialog.__alloEducatorTools;
      };
    }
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
      ), canSpeakHub && !activePage && /* @__PURE__ */ React.createElement(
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
      /* @__PURE__ */ React.createElement("div", { className: "eh-nav", role: "group", hidden: !!activePage, "aria-labelledby": "educator-hub-title", onKeyDown: (e) => {
        if (e.defaultPrevented || e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229 || e.altKey || e.ctrlKey || e.metaKey) return;
        if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(e.key)) return;
        const btns = Array.from(e.currentTarget.querySelectorAll("button:not([disabled])")).filter((b) => !b.hidden && !b.closest("[hidden], [inert]"));
        const cur = btns.indexOf(e.target);
        if (cur < 0 || btns.length < 2) return;
        let rtl = false;
        try {
          rtl = getComputedStyle(e.currentTarget).direction === "rtl";
        } catch (_) {
          rtl = false;
        }
        let nextIdx = cur;
        if (e.key === "Home") nextIdx = 0;
        else if (e.key === "End") nextIdx = btns.length - 1;
        else if (e.key === "ArrowRight" && !rtl || e.key === "ArrowLeft" && rtl) nextIdx = (cur + 1) % btns.length;
        else nextIdx = (cur - 1 + btns.length) % btns.length;
        e.preventDefault();
        btns[nextIdx]?.focus();
      } }, views.map(([id, icon, label, count]) => /* @__PURE__ */ React.createElement(
        "button",
        {
          key: id,
          type: "button",
          "data-educator-view": id,
          "aria-pressed": hubView === id,
          "data-help-key": id === "routines" ? "educator_hub_routines" : id === "personal" ? "educator_hub_quick_access" : "educator_hub_search",
          "aria-controls": "educator-" + id,
          onClick: () => showHubView(id)
        },
        /* @__PURE__ */ React.createElement(EducatorIcon, { name: icon, size: 18, fallback: id === "personal" ? "\u2606" : id === "routines" ? "\u2611" : "\u25A6" }),
        label,
        !!count && /* @__PURE__ */ React.createElement("span", { className: "eh-count", "aria-hidden": "true" }, count)
      ))),
      pdfBatchIntakeProgress && /* @__PURE__ */ React.createElement("div", { className: "eh-batch rounded-xl border border-teal-300 bg-teal-50 p-3", role: "region", "aria-label": _alloS2T("educator_hub.ui.pdf_batch_preparation_progress", "PDF batch preparation progress") }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center justify-between gap-3" }, /* @__PURE__ */ React.createElement("div", { className: "min-w-0", role: "status", "aria-live": "polite" }, /* @__PURE__ */ React.createElement("p", { className: "text-sm font-bold text-teal-900" }, _alloS2T("educator_hub.ui.preparing_pdf_batch", "Preparing PDF batch:"), " ", pdfBatchIntakeProgress.completed, "/", pdfBatchIntakeProgress.total), /* @__PURE__ */ React.createElement("p", { className: "text-xs text-teal-700 truncate" }, pdfBatchIntakeProgress.currentName ? _alloS2T("educator_hub.ui.reading", "Reading") + " " + pdfBatchIntakeProgress.currentIndex + " of " + pdfBatchIntakeProgress.total + ": " + pdfBatchIntakeProgress.currentName : _alloS2T("educator_hub.ui.starting", "Starting\u2026"))), /* @__PURE__ */ React.createElement("button", { type: "button", onClick: () => _cancelPdfBatchIntake(true), className: "min-h-11 px-3 py-2 rounded-lg border border-rose-300 bg-white text-rose-700 text-xs font-bold hover:bg-rose-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600" }, _alloS2T("educator_hub.ui.cancel", "Cancel"))), /* @__PURE__ */ React.createElement("progress", { className: "w-full mt-2 accent-teal-600", max: pdfBatchIntakeProgress.total, value: pdfBatchIntakeProgress.completed, "aria-label": _alloS2T("educator_hub.ui.pdfs_prepared", "PDFs prepared") })),
      /* @__PURE__ */ React.createElement("div", { className: "eh-scroll", "data-voice-scroll-body": "true", ref: hubBodyRef }, !activePage && specialistCards.length > 0 && (hubView === "browse" && !hubFiltered || hubView === "routines" && activeRoutine) && /* @__PURE__ */ React.createElement("div", { className: "eh-specialist", role: "group", "aria-label": tr("launch_pad.professional_tools", "Professional tools") }, specialistCards.map((card) => /* @__PURE__ */ React.createElement(
        "button",
        {
          key: card.id,
          type: "button",
          className: "eh-action",
          "data-educator-specialist-shortcut": card.id,
          onClick: () => activateHubCard(card.id)
        },
        /* @__PURE__ */ React.createElement(EducatorIcon, { name: card.id === "behavior-lens" ? "Eye" : "Edit", size: 18, fallback: card.id === "behavior-lens" ? "\u25C9" : "\u270E" }),
        /* @__PURE__ */ React.createElement("span", { dir: "auto" }, card.label)
      ))), activePage && /* @__PURE__ */ React.createElement(
        EducatorTaskPanel,
        {
          key: activePage,
          actionsRef: taskRef,
          page: activePage,
          tr,
          title: hubCardMap.get(activePage)?.label || quickToolMap.get(activePage)?.title || (activePage === "student-room-presets" ? studentRoomEntry.title : activePage),
          onBack: () => setTaskPage(""),
          onClose: finishCloseHub,
          onInbox: staffTools ? openSubmissionInbox : null,
          onDashboard: staffTools ? openTeacherDashboard : null,
          onReports: staffTools && typeof props.setShowReportWriter === "function" ? () => setShowReportWriter(true) : null,
          onAdapt: staffTools ? openTextAdaptation : null,
          onComms: staffTools && typeof openCommunicationsStudio === "function" ? openCommunicationsStudio : null,
          onBridge: staffTools && (typeof openFamilyConversation === "function" || typeof setBridgeSendOpen === "function") ? () => {
            if (typeof openFamilyConversation === "function") openFamilyConversation();
            else setBridgeSendOpen(true);
          } : null,
          onOpenIep: staffTools ? () => setTaskPage("iep-planning") : null,
          onRecordOutput: staffTools ? recordRecentOutput : null,
          initialRoomPreset: roomPresetInitial,
          settingsReady: rsReady,
          onListen: canSpeakHub ? toggleHubSpeech : null,
          speaking: isSpeakingHub,
          onStop: () => {
            if (speakingHubRef.current) stopHubSpeech();
          }
        }
      ), staffTools && /* @__PURE__ */ React.createElement("section", { id: "educator-quick-tools", hidden: !!activePage || hubView !== "quick-tools", "data-educator-quick-tools": "true" }, /* @__PURE__ */ React.createElement("h3", { className: "eh-title" }, tr("educator_hub.quick_tools_title", "Educator Quick Tools")), /* @__PURE__ */ React.createElement("p", { className: "eh-note" }, bt(tr("educator_hub.quick_tools_intro", "Fast, privacy-first teacher generators and daily classroom tools. Drafts stay temporary in this session and copy cleanly to Google Docs."))), (pinnedQuickTools.length > 0 || startHereDefaultTools.length > 0) && /* @__PURE__ */ React.createElement(
        "div",
        {
          className: "eh-qt-start-here",
          "data-quick-tools-start-here": "true",
          "data-quick-tools-pinned": pinnedQuickTools.length > 0 ? "true" : void 0,
          "data-quick-tools-default-favorites": pinnedQuickTools.length === 0 ? "true" : void 0
        },
        /* @__PURE__ */ React.createElement("div", { className: "eh-qt-start-head" }, /* @__PURE__ */ React.createElement("h4", null, pinnedQuickTools.length > 0 ? tr("educator_hub.quick_tools_pinned", "Start Here \u2014 Pinned Teacher Favorites") : tr("educator_hub.quick_tools_start_here", "Start Here \u2014 Top 4 Teacher Favorites")), /* @__PURE__ */ React.createElement("span", { className: "eh-note" }, pinnedQuickTools.length > 0 ? tr("educator_hub.quick_tools_pinned_hint", "1-click launch for your starred tools") : tr("educator_hub.quick_tools_start_here_hint", "Most-used daily tools \u2014 star any card below to customize"))),
        pinnedQuickTools.length > 0 ? /* @__PURE__ */ React.createElement("div", { className: "eh-row" }, pinnedQuickTools.map((item) => /* @__PURE__ */ React.createElement("div", { key: item.id, className: "eh-shortcut", "data-pinned-tool-id": item.id, "data-start-here-tool-id": item.id }, /* @__PURE__ */ React.createElement(
          "button",
          {
            type: "button",
            onClick: () => launchQuickTool(item),
            disabled: item.id === "pdf-accessibility" && !!pdfBatchIntakeProgress
          },
          item.title
        ), /* @__PURE__ */ React.createElement(
          "button",
          {
            type: "button",
            className: "eh-star",
            "aria-pressed": "true",
            "aria-label": tr("hub.remove_favorite", "Remove from favorites") + " \xB7 " + item.title,
            onClick: () => toggleQuickToolPin(item.id)
          },
          /* @__PURE__ */ React.createElement(EducatorIcon, { name: "Star", size: 16, fallback: "\u2605" })
        )))) : /* @__PURE__ */ React.createElement("div", { className: "eh-qt-start-pills" }, startHereDefaultTools.map(({ item, label }) => /* @__PURE__ */ React.createElement(
          "button",
          {
            type: "button",
            key: item.id,
            className: "eh-qt-start-pill",
            "data-start-here-tool-id": item.id,
            title: item.title,
            disabled: item.id === "pdf-accessibility" && !!pdfBatchIntakeProgress,
            onClick: () => launchQuickTool(item)
          },
          /* @__PURE__ */ React.createElement(EducatorIcon, { name: item.icon, size: 16, fallback: "\u2726" }),
          /* @__PURE__ */ React.createElement("span", null, label)
        )))
      ), /* @__PURE__ */ React.createElement("div", { className: "eh-qt-controls" }, /* @__PURE__ */ React.createElement("div", { role: "search", "aria-label": tr("educator_hub.quick_tools_search_label", "Search quick tools"), className: "eh-search" }, /* @__PURE__ */ React.createElement("div", { className: "eh-field" }, /* @__PURE__ */ React.createElement(EducatorIcon, { name: "Search", size: 19, fallback: "\u2315" }), /* @__PURE__ */ React.createElement("label", { htmlFor: "educator-quick-tools-search", className: "sr-only" }, tr("educator_hub.quick_tools_search_label", "Search quick tools")), /* @__PURE__ */ React.createElement(
        "input",
        {
          ref: quickToolsSearchRef,
          id: "educator-quick-tools-search",
          "data-quick-tools-search": "true",
          dir: "auto",
          type: "search",
          value: hubQuery,
          autoComplete: "off",
          maxLength: 160,
          "aria-controls": "educator-quick-tools-results",
          onChange: (event) => setHubQuery(event.target.value),
          onKeyDown: (event) => {
            if (event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
            if (event.key === "Escape" && hubQuery) {
              event.preventDefault();
              event.stopPropagation();
              if (event.nativeEvent && typeof event.nativeEvent.stopPropagation === "function") event.nativeEvent.stopPropagation();
              setHubQuery("");
            } else if (event.key === "Enter" && filteredQuickToolCards.length === 1) {
              event.preventDefault();
              launchQuickTool(filteredQuickToolCards[0]);
            }
          },
          placeholder: tr("educator_hub.quick_tools_search_placeholder", "Filter Quick Tools by keyword (e.g., rubric, IEP, family email, quiz)")
        }
      ), hubQuery && /* @__PURE__ */ React.createElement(
        "button",
        {
          type: "button",
          "data-quick-tools-search-clear": "true",
          "aria-label": tr("hub.clear_search", "Clear"),
          className: "eh-action eh-square",
          onClick: () => {
            setHubQuery("");
            quickToolsSearchRef.current?.focus();
          }
        },
        /* @__PURE__ */ React.createElement(EducatorIcon, { name: "X", size: 17, fallback: "\xD7" })
      ))), /* @__PURE__ */ React.createElement(
        "div",
        {
          className: "eh-qt-pills",
          role: "group",
          "data-quick-tools-category-bar": "true",
          "aria-label": tr("educator_hub.quick_tools_filter_aria", "Filter Quick Tools by workflow category"),
          onKeyDown: (e) => {
            if (e.defaultPrevented || e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229 || e.altKey || e.ctrlKey || e.metaKey) return;
            if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(e.key)) return;
            const btns = Array.from(e.currentTarget.querySelectorAll("button:not([disabled])")).filter((b) => !b.hidden && !b.closest("[hidden], [inert]"));
            const cur = btns.indexOf(e.target);
            if (cur < 0 || btns.length < 2) return;
            let rtl = false;
            try {
              rtl = getComputedStyle(e.currentTarget).direction === "rtl";
            } catch (_) {
              rtl = false;
            }
            let nextIdx = cur;
            if (e.key === "Home") nextIdx = 0;
            else if (e.key === "End") nextIdx = btns.length - 1;
            else if (e.key === "ArrowRight" && !rtl || e.key === "ArrowLeft" && rtl) nextIdx = (cur + 1) % btns.length;
            else nextIdx = (cur - 1 + btns.length) % btns.length;
            e.preventDefault();
            btns[nextIdx]?.focus();
          }
        },
        quickToolCategories.map((cat) => {
          const count = quickToolCategoryCounts[cat.id] || 0;
          const active = quickToolsCategory === cat.id;
          return /* @__PURE__ */ React.createElement(
            "button",
            {
              key: cat.id,
              type: "button",
              className: "eh-qt-pill",
              "data-quick-tools-category": cat.id,
              "aria-pressed": active,
              onClick: () => setQuickToolsCategory(active && cat.id !== "all" ? "all" : cat.id)
            },
            /* @__PURE__ */ React.createElement("span", null, cat.label),
            /* @__PURE__ */ React.createElement("span", { className: "eh-qt-pill-count", "data-quick-tools-category-count": cat.id }, "(", count, ")")
          );
        })
      ), /* @__PURE__ */ React.createElement("p", { className: "sr-only", role: "status", "aria-live": "polite", "aria-atomic": "true", "data-quick-tools-status": "true" }, quickToolsStatusText)), recentOutputs.length > 0 && /* @__PURE__ */ React.createElement("div", { className: "eh-qt-box", "data-recent-outputs": "true" }, /* @__PURE__ */ React.createElement("div", { className: "eh-row eh-between" }, /* @__PURE__ */ React.createElement("h4", null, tr("educator_hub.recent_outputs_title", "Recent Session Outputs ({count}/8)", { count: recentOutputs.length })), /* @__PURE__ */ React.createElement("button", { type: "button", className: "eh-action", "data-recent-outputs-clear": "true", onClick: clearRecentOutputs }, tr("educator_hub.clear_history", "Clear History"))), /* @__PURE__ */ React.createElement("p", { className: "eh-note" }, tr("educator_hub.recent_outputs_note", "Kept only in local session memory (never saved to disk). Revisit or refine any recent draft below.")), /* @__PURE__ */ React.createElement("div", { className: "eh-recent-list" }, recentOutputs.map((entry) => /* @__PURE__ */ React.createElement(
        "button",
        {
          type: "button",
          key: entry.id,
          className: "eh-recent-item",
          "data-recent-output-id": entry.id,
          "aria-pressed": selectedRecentId === entry.id,
          onClick: () => setSelectedRecentId((prev) => prev === entry.id ? "" : entry.id)
        },
        /* @__PURE__ */ React.createElement("strong", null, entry.title),
        /* @__PURE__ */ React.createElement("span", null, entry.toolLabel, " \xB7 ", entry.updatedAt)
      ))), selectedRecentOutput && /* @__PURE__ */ React.createElement("div", { style: { marginTop: ".75rem" }, "data-recent-output-preview": "true" }, /* @__PURE__ */ React.createElement(
        EducatorOutput,
        {
          tr,
          title: selectedRecentOutput.title,
          name: selectedRecentOutput.name,
          text: selectedRecentOutput.text,
          html: selectedRecentOutput.html,
          toolId: selectedRecentOutput.toolId,
          allowRefine: true
        }
      ))), /* @__PURE__ */ React.createElement("div", { id: "educator-quick-tools-results" }, filteredQuickToolCards.length === 0 && !showStudentRoomsBox && quickToolsFiltered && /* @__PURE__ */ React.createElement("div", { className: "eh-row eh-between eh-results", "data-quick-tools-empty": "true" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("strong", null, tr("hub.no_matching_tools", "No tools match your current filters.")), /* @__PURE__ */ React.createElement("p", { className: "eh-note" }, tr("educator_hub.quick_tools_empty_tip", "Try a shorter keyword or switch back to All categories."))), /* @__PURE__ */ React.createElement(
        "button",
        {
          type: "button",
          className: "eh-action",
          "data-quick-tools-clear-filters": "true",
          onClick: () => {
            setQuickToolsCategory("all");
            setHubQuery("");
            quickToolsSearchRef.current?.focus();
          }
        },
        tr("hub.clear_filters", "Clear filters")
      )), filteredQuickGenerators.length > 0 && /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("h4", { className: "eh-label" }, tr("educator_hub.quick_tools_drafts", "Instant teacher generators")), /* @__PURE__ */ React.createElement("div", { className: "eh-routines", "data-quick-tools-group": "generators" }, filteredQuickGenerators.map((item) => {
        const pinned = quickToolPins.includes(item.id);
        const pinLabel = (pinned ? tr("hub.remove_favorite", "Remove from favorites") : tr("hub.add_favorite", "Add to favorites")) + " \xB7 " + item.title;
        return /* @__PURE__ */ React.createElement("div", { key: item.id, className: "eh-qt-card", "data-quick-tool-category": item.category }, /* @__PURE__ */ React.createElement(
          "button",
          {
            type: "button",
            "data-quick-tool-id": item.id,
            onClick: () => launchQuickTool(item),
            className: "eh-route"
          },
          /* @__PURE__ */ React.createElement("span", { className: "eh-tile-icon" }, /* @__PURE__ */ React.createElement(EducatorIcon, { name: item.icon, size: 22, fallback: "\u2726" })),
          /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("strong", null, item.title), /* @__PURE__ */ React.createElement("span", { className: "eh-note" }, bt(item.desc)), /* @__PURE__ */ React.createElement("span", { className: "eh-route-info" }, /* @__PURE__ */ React.createElement("bdi", null, tr("educator_hub.quick_tool_open", "Open quick draft")), /* @__PURE__ */ React.createElement(EducatorIcon, { name: "ArrowRight", size: 16, fallback: "\u2192" })))
        ), /* @__PURE__ */ React.createElement(
          "button",
          {
            type: "button",
            className: "eh-star",
            "data-quick-tool-pin": item.id,
            "aria-pressed": pinned,
            "aria-label": pinLabel,
            title: pinLabel,
            onClick: () => toggleQuickToolPin(item.id)
          },
          /* @__PURE__ */ React.createElement(EducatorIcon, { name: "Star", size: 18, fallback: pinned ? "\u2605" : "\u2606" })
        ));
      }))), showStudentRoomsBox && /* @__PURE__ */ React.createElement("div", { className: "eh-qt-box", "data-quick-tools-group": "student-rooms", "data-quick-tool-category": "sped" }, /* @__PURE__ */ React.createElement("div", { className: "eh-row eh-between" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h4", null, tr("educator_hub.student_rooms_title", "Guardrailed Student Room Launcher")), /* @__PURE__ */ React.createElement("p", { className: "eh-note" }, bt(tr("educator_hub.student_rooms_intro", "1-click MagicStudent-style presets with teacher-locked Hint-Only, On-Topic, Reading-Cap, and Zero-PII guardrails plus printable academic integrity receipts.")))), /* @__PURE__ */ React.createElement(
        "button",
        {
          type: "button",
          className: "eh-action eh-primary bg-indigo-700",
          "data-student-room-launcher": "true",
          onClick: () => openStudentRoomPreset(roomPresetInitial)
        },
        /* @__PURE__ */ React.createElement(EducatorIcon, { name: "ShieldCheck", size: 18, fallback: "\u2713" }),
        tr("educator_hub.student_rooms_open", "Configure Student Room")
      )), /* @__PURE__ */ React.createElement("div", { className: "eh-routines", style: { marginTop: ".75rem" } }, filteredStudentRoomPresets.map((preset) => /* @__PURE__ */ React.createElement(
        "button",
        {
          type: "button",
          key: preset.id,
          "data-student-room-preset": preset.id,
          onClick: () => openStudentRoomPreset(preset.id),
          className: "eh-route"
        },
        /* @__PURE__ */ React.createElement("span", { className: "eh-tile-icon" }, /* @__PURE__ */ React.createElement(EducatorIcon, { name: preset.icon, size: 20, fallback: "\u2726" })),
        /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("strong", null, preset.title), /* @__PURE__ */ React.createElement("span", { className: "eh-note" }, bt(preset.desc)), /* @__PURE__ */ React.createElement("span", { className: "eh-route-info" }, /* @__PURE__ */ React.createElement("bdi", null, tr("educator_hub.student_room_launch_preset", "Open preset")), /* @__PURE__ */ React.createElement(EducatorIcon, { name: "ArrowRight", size: 16, fallback: "\u2192" })))
      )))), filteredQuickCore.length > 0 && /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("h4", { className: "eh-label" }, tr("educator_hub.quick_tools_core", "Core classroom quick tools")), /* @__PURE__ */ React.createElement("div", { className: "eh-routines", "data-quick-tools-group": "core" }, filteredQuickCore.map((item) => {
        const pinned = quickToolPins.includes(item.id);
        const pinLabel = (pinned ? tr("hub.remove_favorite", "Remove from favorites") : tr("hub.add_favorite", "Add to favorites")) + " \xB7 " + item.title;
        return /* @__PURE__ */ React.createElement("div", { key: item.id, className: "eh-qt-card", "data-quick-tool-category": item.category }, /* @__PURE__ */ React.createElement(
          "button",
          {
            type: "button",
            "data-quick-tool-id": item.id,
            disabled: item.id === "pdf-accessibility" && !!pdfBatchIntakeProgress,
            onClick: () => launchQuickTool(item),
            className: "eh-route"
          },
          /* @__PURE__ */ React.createElement("span", { className: "eh-tile-icon" }, /* @__PURE__ */ React.createElement(EducatorIcon, { name: item.icon, size: 22, fallback: "\u2022" })),
          /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("strong", null, item.title), /* @__PURE__ */ React.createElement("span", { className: "eh-note" }, bt(item.desc)), /* @__PURE__ */ React.createElement("span", { className: "eh-route-info" }, /* @__PURE__ */ React.createElement("bdi", null, tr("educator_hub.quick_tool_launch", "Open tool")), /* @__PURE__ */ React.createElement(EducatorIcon, { name: "ArrowRight", size: 16, fallback: "\u2192" })))
        ), /* @__PURE__ */ React.createElement(
          "button",
          {
            type: "button",
            className: "eh-star",
            "data-quick-tool-pin": item.id,
            "aria-pressed": pinned,
            "aria-label": pinLabel,
            title: pinLabel,
            onClick: () => toggleQuickToolPin(item.id)
          },
          /* @__PURE__ */ React.createElement(EducatorIcon, { name: "Star", size: 18, fallback: pinned ? "\u2605" : "\u2606" })
        ));
      }))))), /* @__PURE__ */ React.createElement("section", { id: "educator-routines", hidden: !!activePage || hubView !== "routines", "data-help-key": "educator_hub_routines" }, !activeRoutine ? /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("h3", { ref: routineTitleRef, tabIndex: -1, className: "eh-title" }, tr("educator_hub.routine_choose", "What do you want to do?")), /* @__PURE__ */ React.createElement("p", { className: "eh-note" }, bt(tr("educator_hub.routine_intro", "Choose a routine to see the steps and open each tool. Check off your progress as you go."))), /* @__PURE__ */ React.createElement("div", { className: "eh-routines" }, availableRoutines.map((routine) => /* @__PURE__ */ React.createElement(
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
        return /* @__PURE__ */ React.createElement("li", { key: i, "data-educator-step": i, "data-done": done }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("label", null, /* @__PURE__ */ React.createElement("input", { type: "checkbox", checked: done, onChange: () => toggleRoutineStep(i) }), /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("strong", null, tr("educator_hub.routine_step", "Step {number}", { number: i + 1 })), /* @__PURE__ */ React.createElement("span", { className: "eh-note" }, bt(step[1])))), isGuideStep(step[0]) && /* @__PURE__ */ React.createElement("label", { style: { display: "grid", gap: 4, marginTop: 8, minWidth: 0 } }, tr("educator_hub.rehearsal_material", "Directions to rehearse"), /* @__PURE__ */ React.createElement(
          "select",
          {
            key: rehearsalGuides[0].id,
            ref: rehearsalGuideRef,
            "data-rehearsal-guide": "",
            dir: "auto",
            style: { width: "100%", minWidth: 0, maxWidth: "100%", background: "var(--eh-face)", color: "var(--eh-text)", border: "1px solid var(--eh-edge)", borderRadius: 8, padding: "0 .5rem", minHeight: 44 }
          },
          rehearsalGuides.map((guide, index) => /* @__PURE__ */ React.createElement("option", { value: guide.id, key: guide.id }, index + 1 + ". " + guide.title))
        )), step[2] === "exit" && /* @__PURE__ */ React.createElement("details", { className: "eh-ticket", onKeyDown: (e) => {
          if (e.key !== "Escape" || e.defaultPrevented || !e.currentTarget.open || e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229) return;
          e.preventDefault();
          e.stopPropagation();
          if (e.nativeEvent && typeof e.nativeEvent.stopPropagation === "function") e.nativeEvent.stopPropagation();
          e.currentTarget.open = false;
          e.currentTarget.querySelector("summary")?.focus();
        } }, /* @__PURE__ */ React.createElement("summary", null, tr("educator_hub.ticket_customize", "Tailor the exit ticket (optional)")), /* @__PURE__ */ React.createElement("div", { className: "eh-ticket-fields" }, /* @__PURE__ */ React.createElement("label", null, tr("educator_hub.ticket_topic", "Topic for students"), /* @__PURE__ */ React.createElement(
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
          onKeyDown: (e) => {
            if (confirmReset && e.key === "Escape" && !e.defaultPrevented && !e.isComposing && !e.nativeEvent?.isComposing && e.keyCode !== 229) {
              e.preventDefault();
              e.stopPropagation();
              if (e.nativeEvent && typeof e.nativeEvent.stopPropagation === "function") e.nativeEvent.stopPropagation();
              setConfirmReset(false);
            }
          },
          onBlur: () => setConfirmReset(false)
        },
        confirmReset ? tr("educator_hub.routine_confirm", "Confirm reset") : tr("educator_hub.routine_reset", "Reset checklist")
      )))), /* @__PURE__ */ React.createElement("section", { id: "educator-personal", hidden: !!activePage || hubView !== "personal" }, /* @__PURE__ */ React.createElement("div", { className: "eh-row eh-between" }, /* @__PURE__ */ React.createElement("h3", { className: "eh-title" }, tr("hub.quick_access", "Quick access")), /* @__PURE__ */ React.createElement(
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
      } }, tr("educator_hub.reset_suggestions", "Reset usage history")))), /* @__PURE__ */ React.createElement("section", { id: "educator-browse", hidden: !!activePage || hubView !== "browse" }, /* @__PURE__ */ React.createElement("div", { role: "search", "aria-label": tr("hub.search_label", "Search tools"), className: "eh-search" }, /* @__PURE__ */ React.createElement("div", { className: "eh-field" }, /* @__PURE__ */ React.createElement(EducatorIcon, { name: "Search", size: 19, fallback: "\u2315" }), /* @__PURE__ */ React.createElement("label", { htmlFor: "educator-hub-search", className: "sr-only" }, tr("hub.search_label", "Search tools")), /* @__PURE__ */ React.createElement(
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
              if (event.nativeEvent && typeof event.nativeEvent.stopPropagation === "function") event.nativeEvent.stopPropagation();
              setHubQuery("");
            } else if (event.key === "Enter") {
              event.preventDefault();
              launchSingleVisibleHubMatch();
            } else if (event.key === "ArrowDown") {
              const firstMatch = dialogRef.current?.querySelector("#educator-browse [data-educator-match]:not([disabled]), #educator-browse [data-quick-tool-match]:not([disabled]), #educator-tool-results [data-hub-id]:not([hidden]) [data-hub-launch]:not([disabled])");
              if (firstMatch) {
                event.preventDefault();
                firstMatch.focus();
              }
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
          "aria-label": tr("hub.filter_by_category", "Filter tools by category"),
          onKeyDown: (e) => {
            if (e.defaultPrevented || e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229 || e.altKey || e.ctrlKey || e.metaKey) return;
            if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(e.key)) return;
            const btns = Array.from(e.currentTarget.querySelectorAll("button:not([disabled])")).filter((b) => !b.hidden && !b.closest("[hidden], [inert]"));
            const cur = btns.indexOf(e.target);
            if (cur < 0 || btns.length < 2) return;
            let rtl = false;
            try {
              rtl = getComputedStyle(e.currentTarget).direction === "rtl";
            } catch (_) {
              rtl = false;
            }
            let nextIdx = cur;
            if (e.key === "Home") nextIdx = 0;
            else if (e.key === "End") nextIdx = btns.length - 1;
            else if (e.key === "ArrowRight" && !rtl || e.key === "ArrowLeft" && rtl) nextIdx = (cur + 1) % btns.length;
            else nextIdx = (cur - 1 + btns.length) % btns.length;
            e.preventDefault();
            btns[nextIdx]?.focus();
          }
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
      ), /* @__PURE__ */ React.createElement("p", { className: "sr-only", "aria-live": "polite", "aria-atomic": "true" }, hubCountText), hubFiltered && /* @__PURE__ */ React.createElement("div", { className: "eh-row eh-between eh-results" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("strong", { dir: "auto" }, hubVisibleCount === 0 && relatedRoutine ? tr("educator_hub.routine_only", "One guided routine matches") : hubVisibleCount === 0 ? hubFavoritesOnly && !favoriteCards.length ? tr("educator_hub.no_favorites", "No favorites yet.") : tr("hub.no_matching_tools", "No tools match your current filters.") : tr("educator_hub.results", "Showing {count} of {total}", { count: hubVisibleCount, total: hubCards.length })), hubVisibleCount === 0 && !relatedRoutine && /* @__PURE__ */ React.createElement("p", { className: "eh-note" }, hubFavoritesOnly && !favoriteCards.length ? tr("educator_hub.empty_favorites", "Select the star on a tool to keep it here.") : tr("educator_hub.search_tip", "Try a shorter search or clear the category and favorites filters.")), hubVisibleCount === 1 && !!hubQuery.trim() && /* @__PURE__ */ React.createElement("span", { className: "eh-enter" }, " \xB7 ", tr("educator_hub.enter", "Press Enter in search to open"))), /* @__PURE__ */ React.createElement("button", { type: "button", className: "eh-action", onClick: () => {
        clearHubFilters();
        hubSearchRef.current?.focus();
      } }, tr("hub.clear_filters", "Clear filters"))), relatedRoutine && /* @__PURE__ */ React.createElement(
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
      ), relatedQuickTool && /* @__PURE__ */ React.createElement(
        "button",
        {
          type: "button",
          className: "eh-action eh-route-match",
          "data-quick-tool-match": relatedQuickTool.id,
          onClick: () => launchQuickTool(relatedQuickTool)
        },
        /* @__PURE__ */ React.createElement(EducatorIcon, { name: relatedQuickTool.icon, size: 18, fallback: "\u2726" }),
        tr("educator_hub.quick_tool_match", "Quick Tool \xB7 {title}", { title: relatedQuickTool.title }),
        /* @__PURE__ */ React.createElement(EducatorIcon, { name: "ArrowRight", size: 16, fallback: "\u2192" })
      ), !hubFiltered && hubCards.length > 0 && hubVisibleCount === 0 && /* @__PURE__ */ React.createElement("button", { type: "button", className: "eh-action", onClick: () => setHubCollapsedSections([]) }, tr("educator_hub.expand_all", "Expand all categories")), !hubFiltered && browseQuickCards.length > 0 && /* @__PURE__ */ React.createElement("div", { className: "eh-row eh-recent" }, /* @__PURE__ */ React.createElement("span", null, tr("hub.quick_access", "Quick access")), browseQuickCards.slice(0, 3).map((card) => /* @__PURE__ */ React.createElement("button", { type: "button", className: "eh-action", key: card.id, disabled: card.id === "pdf-accessibility" && !!pdfBatchIntakeProgress, onClick: () => activateHubCard(card.id) }, card.label))), /* @__PURE__ */ React.createElement(
        "div",
        {
          ref: hubGridRef,
          id: "educator-tool-results",
          className: "eh-grid",
          onClickCapture: (event) => {
            const target = event.target.closest?.("[data-hub-launch], [data-hub-behavior-lens-practice], [data-hub-bridge-send]");
            const id = target?.closest("[data-hub-id]")?.dataset.hubId;
            if (target && !target.disabled && !event.defaultPrevented && id !== "pdf-accessibility") rememberLaunch(id);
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
        !hideSchoolProfessional && typeof openTextAdaptation === "function" && /* @__PURE__ */ React.createElement("div", { className: "relative group", "data-hub-id": "text-adaptation", "data-hub-label": "Text Adaptation", "data-hub-section": "plan" }, /* @__PURE__ */ React.createElement(
          "button",
          {
            type: "button",
            "data-hub-launch": "true",
            "data-help-key": "tool_simplified",
            onClick: () => {
              setShowEducatorHub(false);
              openTextAdaptation();
            }
          },
          /* @__PURE__ */ React.createElement("span", { className: "eh-tile-icon" }, /* @__PURE__ */ React.createElement(EducatorIcon, { name: "BookOpen", fallback: "Aa" })),
          /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("span", { className: "block font-bold" }, tr("sidebar.tool_simplified", "Text Adaptation")), /* @__PURE__ */ React.createElement("span", { className: "eh-note" }, bt(tr("sidebar.read_original_with_supports", "Read original with supports")), " \xB7 ", bt(tr("sidebar.create_adapted_companion", "Create adapted companion"))))
        ), /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-favorite": "true", "data-help-key": "educator_hub_favorite", ...favoriteProps("text-adaptation"), onClick: () => toggleHubFavorite("text-adaptation") })),
        staffTools && /* @__PURE__ */ React.createElement("div", { className: "relative group", "data-hub-id": "rubrics", "data-hub-label": "Rubrics", "data-hub-section": "plan" }, /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-launch": "true", onClick: () => openTask("rubrics") }, /* @__PURE__ */ React.createElement("span", { className: "eh-tile-icon" }, /* @__PURE__ */ React.createElement(EducatorIcon, { name: "Scale", fallback: "\u2263" })), /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("span", { className: "block font-bold" }, tr("educator_hub.rubric_title", "Rubrics")), /* @__PURE__ */ React.createElement("span", { className: "eh-note" }, bt(tr("educator_hub.rubric_desc", "Write criteria or give feedback using a rubric."))))), /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-favorite": "true", "data-help-key": "educator_hub_favorite", ...favoriteProps("rubrics"), onClick: () => toggleHubFavorite("rubrics") })),
        /* @__PURE__ */ React.createElement("div", { className: "relative group", "data-hub-id": "page-designer", "data-hub-label": "Page Designer", "data-hub-section": "plan" }, /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-launch": "true", "data-help-key": "educator_hub_allo_studio_card", onClick: () => {
          setShowEducatorHub(false);
          setIsAlloStudioOpen(true);
        } }, /* @__PURE__ */ React.createElement("span", { className: "eh-tile-icon" }, /* @__PURE__ */ React.createElement(EducatorIcon, { name: "Palette", fallback: "\u{1F3A8}" })), /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("span", { className: "block font-bold" }, tr("educator_hub.allo_studio_title", "Page Designer")), /* @__PURE__ */ React.createElement("span", { className: "eh-note" }, bt(tr("educator_hub.allo_studio_desc", "Design worksheets, posters and slides with alt text and reading order."))))), /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-favorite": "true", "data-help-key": "educator_hub_favorite", ...favoriteProps("page-designer"), onClick: () => toggleHubFavorite("page-designer") })),
        /* @__PURE__ */ React.createElement("div", { className: "relative group", "data-hub-id": "video-studio", "data-hub-label": "Video Studio", "data-hub-section": "plan" }, /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-launch": "true", "data-help-key": "educator_hub_video_studio_card", onClick: () => {
          setShowEducatorHub(false);
          setIsVideoStudioOpen(true);
        } }, /* @__PURE__ */ React.createElement("span", { className: "eh-tile-icon" }, /* @__PURE__ */ React.createElement(EducatorIcon, { name: "MonitorPlay", fallback: "\u{1F3A5}" })), /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("span", { className: "block font-bold" }, tr("educator_hub.video_studio_title", "Video Studio")), /* @__PURE__ */ React.createElement("span", { className: "eh-note" }, bt(tr("educator_hub.video_studio_desc", "Record, trim and caption a video for a demonstration or review."))))), /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-favorite": "true", "data-help-key": "educator_hub_favorite", ...favoriteProps("video-studio"), onClick: () => toggleHubFavorite("video-studio") })),
        /* @__PURE__ */ React.createElement("div", { className: "relative group", "data-hub-id": "symbol-studio", "data-hub-label": "Symbol Studio", "data-hub-section": "plan" }, /* @__PURE__ */ React.createElement(
          "button",
          {
            type: "button",
            "data-hub-launch": "true",
            "data-help-key": "educator_hub_symbol_studio_card",
            onClick: () => {
              setShowEducatorHub(false);
              if (studioTab) openSymbolStudioAt(studioTab);
              else setIsSymbolStudioOpen(true);
            }
          },
          /* @__PURE__ */ React.createElement("span", { className: "eh-tile-icon" }, /* @__PURE__ */ React.createElement(EducatorIcon, { name: "Layout", fallback: "\u{1FAA7}" })),
          /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("span", { className: "block font-bold" }, tr("educator_hub.symbol_studio_title", "Symbol Studio")), studioTab && /* @__PURE__ */ React.createElement("strong", { className: "block", "data-hub-destination": studioTab }, studioTabLabel(studioTab)), /* @__PURE__ */ React.createElement("span", { className: "eh-note" }, bt(tr("educator_hub.symbol_studio_desc", "Create and edit picture cues for AAC boards, schedules and visual supports."))))
        ), /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-favorite": "true", "data-help-key": "educator_hub_favorite", ...favoriteProps("symbol-studio"), onClick: () => toggleHubFavorite("symbol-studio") })),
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
              if (task === "exit") openTeachingWorkspace({ sequence: _educatorExitTicket(tr) });
              else openTeachingWorkspace();
            }
          },
          /* @__PURE__ */ React.createElement("span", { className: "eh-tile-icon" }, /* @__PURE__ */ React.createElement(EducatorIcon, { name: "Presentation", fallback: "\u25A3" })),
          /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("span", { className: "block font-bold" }, tr("educator_hub.workspace_title", "Teaching Workspace")), task === "exit" && /* @__PURE__ */ React.createElement("strong", { className: "block", "data-hub-destination": "exit" }, ticketLabel), /* @__PURE__ */ React.createElement("span", { className: "eh-note" }, bt(tr("educator_hub.workspace_desc", "Rehearse a lesson, present prompts and prepare paper or digital responses."))))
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
        staffTools && typeof openSubmissionInbox === "function" && /* @__PURE__ */ React.createElement("div", { className: "relative group", "data-hub-id": "gradebook", "data-hub-label": "Gradebook", "data-hub-section": "teach" }, /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-launch": "true", onClick: () => openTask("gradebook") }, /* @__PURE__ */ React.createElement("span", { className: "eh-tile-icon" }, /* @__PURE__ */ React.createElement(EducatorIcon, { name: "ListChecks", fallback: "\u2713\u2261" })), /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("span", { className: "block font-bold" }, tr("educator_hub.book_title", "Gradebook")), /* @__PURE__ */ React.createElement("span", { className: "eh-note" }, bt(tr("educator_hub.book_desc", "Find saved grades, review submissions or check quiz results."))))), /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-favorite": "true", "data-help-key": "educator_hub_favorite", ...favoriteProps("gradebook"), onClick: () => toggleHubFavorite("gradebook") })),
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
        staffTools && /* @__PURE__ */ React.createElement("div", { className: "relative group", "data-hub-id": "iep-planning", "data-hub-label": "IEP planning", "data-hub-section": "teach" }, /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-launch": "true", onClick: () => openTask("iep-planning") }, /* @__PURE__ */ React.createElement("span", { className: "eh-tile-icon" }, /* @__PURE__ */ React.createElement(EducatorIcon, { name: "UserCheck", fallback: "\u25C9\u2713" })), /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("span", { className: "block font-bold" }, tr("educator_hub.iep_title", "IEP planning")), /* @__PURE__ */ React.createElement("span", { className: "eh-note" }, bt(tr("educator_hub.iep_desc", "Practice writing a goal and plan how to check progress with the team."))))), /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-favorite": "true", "data-help-key": "educator_hub_favorite", ...favoriteProps("iep-planning"), onClick: () => toggleHubFavorite("iep-planning") })),
        !hideSchoolProfessional && /* @__PURE__ */ React.createElement("div", { className: "relative group", "data-hub-id": "report-writer", "data-hub-label": "Report Writer", "data-hub-section": "teach" }, /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-launch": "true", "data-help-key": "educator_hub_report_writer_card", onClick: () => {
          setShowEducatorHub(false);
          setShowReportWriter(true);
        } }, /* @__PURE__ */ React.createElement("span", { className: "eh-tile-icon" }, /* @__PURE__ */ React.createElement(EducatorIcon, { name: "Edit", fallback: "\u{1F4DD}" })), /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("span", { className: "block font-bold" }, tr("educator_hub.report_writer_title", "Report Writer")), /* @__PURE__ */ React.createElement("span", { className: "eh-note" }, bt(tr("educator_hub.report_writer_desc", "Draft a report from documented facts and check it for accuracy."))))), /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-favorite": "true", "data-help-key": "educator_hub_favorite", ...favoriteProps("report-writer"), onClick: () => toggleHubFavorite("report-writer") })),
        /* @__PURE__ */ React.createElement("div", { className: "col-span-full", "data-hub-section-heading": "access" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-start justify-between gap-3" }, /* @__PURE__ */ React.createElement("div", { className: "min-w-0" }, /* @__PURE__ */ React.createElement("h3", { className: "text-sm font-black uppercase tracking-wide text-indigo-800" }, tr("educator_hub.section_access_title", "Access and review")), /* @__PURE__ */ React.createElement("p", { className: "text-xs text-slate-600 mt-1" }, bt(tr("educator_hub.section_access_desc", "Verify that materials work for every learner before sharing them.")))), /* @__PURE__ */ React.createElement("button", { type: "button", "data-help-key": "educator_hub_section_toggle", "data-hub-section-toggle": "access", "aria-expanded": !hubCollapsedSections.includes("access"), "aria-label": hubCollapsedSections.includes("access") ? tr("hub.expand_section", "Expand section") : tr("hub.collapse_section", "Collapse section"), onClick: () => toggleHubSection("access"), className: "eh-action eh-square" }, /* @__PURE__ */ React.createElement(EducatorIcon, { name: hubCollapsedSections.includes("access") ? "ChevronDown" : "ChevronUp", size: 18, fallback: hubCollapsedSections.includes("access") ? "+" : "\u2212" })))),
        /* @__PURE__ */ React.createElement("div", { className: "relative group", "data-hub-id": "reading-supports", "data-hub-label": "Reading supports", "data-hub-section": "access" }, /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-launch": "true", onClick: () => openTask("reading-supports") }, /* @__PURE__ */ React.createElement("span", { className: "eh-tile-icon" }, /* @__PURE__ */ React.createElement(EducatorIcon, { name: "Type", fallback: "A\u2194" })), /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("span", { className: "block font-bold" }, tr("educator_hub.reading_title", "Reading supports")), /* @__PURE__ */ React.createElement("span", { className: "eh-note" }, bt(tr("educator_hub.reading_desc", "Try text size, spacing and read-aloud on a sample passage."))))), /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-favorite": "true", "data-help-key": "educator_hub_favorite", ...favoriteProps("reading-supports"), onClick: () => toggleHubFavorite("reading-supports") })),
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
              rememberLaunch("pdf-accessibility");
              setShowEducatorHub(false);
              openProject(files[0]);
              return;
            }
            if (files.length === 1) {
              rememberLaunch("pdf-accessibility");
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
            rememberLaunch("pdf-accessibility");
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
              if (typeof openFamilyConversation === "function") openFamilyConversation();
              else setBridgeSendOpen(true);
            }
          },
          /* @__PURE__ */ React.createElement("span", { className: "eh-tile-icon" }, /* @__PURE__ */ React.createElement(EducatorIcon, { name: "Languages", fallback: "\u25CE" })),
          /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("span", { className: "block font-bold" }, tr("educator_hub.bridge_title", "Family Bridge")), /* @__PURE__ */ React.createElement("span", { className: "eh-note" }, bt(tr("educator_hub.bridge_desc", "Translate a conversation with a family or learner and review the wording together."))))
        ), /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-favorite": "true", "data-help-key": "educator_hub_favorite", ...favoriteProps("family-bridge"), onClick: () => toggleHubFavorite("family-bridge") }), typeof openFamilyConversation === "function" && /* @__PURE__ */ React.createElement(
          "button",
          {
            type: "button",
            "data-hub-bridge-send": "",
            className: "eh-action mt-1.5 w-full",
            onClick: () => {
              setShowEducatorHub(false);
              setBridgeSendOpen(true);
            }
          },
          tr("bridge.subtitle", "Send bilingual content to student devices")
        ))
      )))
    )
  );
}
function EducatorTaskPanel({
  page,
  title,
  actionsRef,
  onBack,
  onClose,
  onInbox,
  onReports,
  onDashboard,
  onAdapt,
  onComms,
  onBridge,
  onOpenIep,
  onRecordOutput,
  initialRoomPreset,
  settingsReady,
  onListen,
  onStop,
  speaking,
  tr
}) {
  const heading = React.useRef(null);
  const stay = React.useRef(null);
  const previous = React.useRef(null);
  const [confirm, setConfirm] = React.useState(null);
  const dirty = React.useRef(false);
  const changed = (edited = true) => {
    dirty.current = edited;
  };
  const ask = (message, action, accept) => {
    previous.current = document.activeElement;
    setConfirm({ message, action, accept });
  };
  const cancel = () => setConfirm(null);
  const leave = (action) => {
    if (confirm) return cancel();
    if (!dirty.current) return action();
    ask(
      tr("educator_hub.leave_note", "Edits here are temporary. Keep a copy of anything you need before leaving."),
      action,
      tr("educator_hub.discard_leave", "Discard and leave")
    );
  };
  const open = (action, transfer = false) => {
    const proceed = () => {
      onClose();
      action();
    };
    if (!transfer || !dirty.current) return leave(proceed);
    ask(
      tr("educator_hub.rubric_handoff", "Open a preview on a private screen? Only the rubric text goes to Inbox. Save a copy first if you need the editable fields or feedback."),
      proceed,
      tr("educator_hub.preview_class", "Review in Inbox")
    );
  };
  const back = () => leave(onBack);
  React.useImperativeHandle(actionsRef, () => ({ leave, back }));
  React.useLayoutEffect(() => {
    const el = heading.current;
    const scroller = el?.closest(".eh-scroll");
    if (scroller) scroller.scrollTop = 0;
    el?.focus({ preventScroll: true });
    return () => onStop();
  }, []);
  React.useLayoutEffect(() => {
    if (confirm) {
      stay.current?.focus();
      return;
    }
    const trigger = previous.current;
    previous.current = null;
    if (trigger && (trigger !== heading.current || !heading.current?.closest("[data-educator-task]")?.contains(document.activeElement))) {
      (trigger.isConnected ? trigger : heading.current)?.focus();
    }
  }, [confirm]);
  const common = { tr, changed, open, ask, toolId: page, toolLabel: title, onRecordOutput };
  return /* @__PURE__ */ React.createElement("section", { "data-educator-task": page, className: "eh-task", "aria-labelledby": "eh-task-heading" }, /* @__PURE__ */ React.createElement("style", null, educatorTaskStyles), /* @__PURE__ */ React.createElement("div", { className: "eh-row eh-between eh-task-head" }, /* @__PURE__ */ React.createElement("h3", { ref: heading, tabIndex: -1, id: "eh-task-heading" }, title), /* @__PURE__ */ React.createElement("button", { type: "button", className: "eh-action", "data-task-back": "", onClick: back, disabled: !!confirm }, /* @__PURE__ */ React.createElement(EducatorIcon, { name: "ArrowLeft", size: 16, fallback: "\u2039" }), tr("educator_hub.back_tools", "Back to tools"))), confirm && /* @__PURE__ */ React.createElement("div", { role: "group", "aria-labelledby": "eh-task-question", className: "eh-paper", "data-task-question": "" }, /* @__PURE__ */ React.createElement("p", { id: "eh-task-question", role: "alert" }, confirm.message), /* @__PURE__ */ React.createElement("div", { className: "eh-row" }, /* @__PURE__ */ React.createElement("button", { type: "button", ref: stay, "data-task-stay": "", className: "eh-action eh-main", onClick: cancel }, tr("educator_hub.keep_editing", "Keep editing")), /* @__PURE__ */ React.createElement("button", { type: "button", className: "eh-action", "data-task-accept": "", onClick: () => {
    previous.current = heading.current;
    setConfirm(null);
    confirm.action();
  } }, confirm.accept))), /* @__PURE__ */ React.createElement("div", { hidden: !!confirm }, page === "gradebook" && /* @__PURE__ */ React.createElement(EducatorGrades, { ...common, onInbox, onDashboard }), page === "reading-supports" && /* @__PURE__ */ React.createElement(EducatorReading, { ...common, settingsReady, onAdapt, onListen, speaking }), page === "rubrics" && /* @__PURE__ */ React.createElement(EducatorRubrics, { ...common, onInbox }), page === "fast-rubric" && /* @__PURE__ */ React.createElement(EducatorRubrics, { ...common, onInbox, fastStart: true }), page === "iep-planning" && /* @__PURE__ */ React.createElement(EducatorPlanning, { ...common, onReports }), page === "family-email" && /* @__PURE__ */ React.createElement(EducatorFamilyEmail, { ...common, onComms, onBridge }), page === "accommodations-504" && /* @__PURE__ */ React.createElement(EducatorAccommodations504, { ...common, onOpenIep }), page === "transcript-quiz" && /* @__PURE__ */ React.createElement(EducatorTranscriptQuiz, { ...common }), page === "real-world-hook" && /* @__PURE__ */ React.createElement(EducatorRealWorldHook, { ...common }), page === "writing-feedback" && /* @__PURE__ */ React.createElement(EducatorWritingFeedback, { ...common }), page === "standards-unpacker" && /* @__PURE__ */ React.createElement(EducatorStandardsUnpacker, { ...common }), page === "dok-spiraler" && /* @__PURE__ */ React.createElement(EducatorDokSpiraler, { ...common }), page === "bell-ringer-review" && /* @__PURE__ */ React.createElement(EducatorBellRingerReview, { ...common }), page === "math-spiral-local" && /* @__PURE__ */ React.createElement(EducatorMathSpiralLocal, { ...common }), page === "student-room-presets" && /* @__PURE__ */ React.createElement(EducatorStudentRoomPresets, { ...common, initialPreset: initialRoomPreset })));
}
function EducatorGrades({ tr, open, onInbox, onDashboard }) {
  return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("p", { className: "eh-note eh-caution" }, tr("educator_hub.private_screen", "Use a private screen before opening class records. These tools may show names, responses or scores.")), /* @__PURE__ */ React.createElement("div", { className: "eh-task-grid" }, /* @__PURE__ */ React.createElement("div", { className: "eh-paper" }, /* @__PURE__ */ React.createElement("h4", null, tr("educator_hub.saved_grades", "Saved grades")), /* @__PURE__ */ React.createElement("p", null, tr("educator_hub.saved_grades_detail", "Find work saved in this browser. Filter by class, learner or assignment, group by student, or export a CSV or printable summary.")), /* @__PURE__ */ React.createElement("button", { type: "button", className: "eh-action eh-main", "data-task-open": "gradebook", onClick: () => open(() => onInbox("gradebook")) }, tr("educator_hub.view_grades", "View saved grades"))), /* @__PURE__ */ React.createElement("div", { className: "eh-paper" }, /* @__PURE__ */ React.createElement("h4", null, tr("educator_hub.incoming_work", "Incoming work")), /* @__PURE__ */ React.createElement("p", null, tr("educator_hub.incoming_work_detail", "Import submissions, review each response and choose which grades to save. Imported work appears in the gradebook only after you save it.")), /* @__PURE__ */ React.createElement("button", { type: "button", className: "eh-action", "data-task-open": "inbox", onClick: () => open(() => onInbox("inbox")) }, tr("educator_hub.open_inbox", "Open Submission Inbox"))), typeof onDashboard === "function" && /* @__PURE__ */ React.createElement("div", { className: "eh-paper" }, /* @__PURE__ */ React.createElement("h4", null, tr("educator_hub.class_results", "Quiz results")), /* @__PURE__ */ React.createElement("p", null, tr("educator_hub.class_results_detail", "Use Teacher Dashboard to review class activity and quiz evidence. A quiz result can appear there without being a saved submission.")), /* @__PURE__ */ React.createElement("button", { type: "button", className: "eh-action", "data-task-open": "dashboard", onClick: () => open(onDashboard) }, tr("educator_hub.open_results", "Open Teacher Dashboard")))));
}
function educatorDownload(text, name, type) {
  const url = URL.createObjectURL(new Blob([text], { type: type + ";charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.appendChild(link);
  try {
    link.click();
  } finally {
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1e3);
  }
}
function _ehEscapeHtml(value) {
  return String(value == null ? "" : value).replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[ch]);
}
function _ehBuildGoogleDocsHtml(title, text) {
  const blocks = String(text || "").split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);
  const body = blocks.map((block, index) => {
    const lines = block.split("\n").map((l) => l.trim()).filter(Boolean);
    if (lines.every((l) => /^[-•*]\s+/.test(l))) {
      return '<ul style="margin:0 0 12px 20px;padding:0">' + lines.map((l) => '<li style="margin:0 0 4px">' + _ehEscapeHtml(l.replace(/^[-•*]\s+/, "")) + "</li>").join("") + "</ul>";
    }
    if (lines.length === 1 && (index === 0 || lines[0].length <= 80 && !/[.?!؟]$/.test(lines[0]))) {
      const tag = index === 0 ? "h2" : "h3";
      return "<" + tag + ' style="margin:14px 0 6px;font-weight:700;color:#111827">' + _ehEscapeHtml(lines[0]) + "</" + tag + ">";
    }
    if (lines.length > 1 && lines[0].length <= 80 && !/[.?!؟]$/.test(lines[0]) && lines.slice(1).every((l) => /^[-•*]\s+/.test(l))) {
      return '<h3 style="margin:14px 0 6px;font-weight:700;color:#111827">' + _ehEscapeHtml(lines[0]) + '</h3><ul style="margin:0 0 12px 20px;padding:0">' + lines.slice(1).map((l) => '<li style="margin:0 0 4px">' + _ehEscapeHtml(l.replace(/^[-•*]\s+/, "")) + "</li>").join("") + "</ul>";
    }
    return '<p style="margin:0 0 10px;white-space:pre-wrap">' + lines.map(_ehEscapeHtml).join("<br>") + "</p>";
  }).join("");
  return '<div style="font-family:Arial,Helvetica,sans-serif;font-size:11pt;line-height:1.5;color:#111827">' + (blocks.length ? body : '<h2 style="margin:0 0 8px">' + _ehEscapeHtml(title) + "</h2>") + "</div>";
}
function _ehStaffAiUsable() {
  if (typeof window === "undefined") return false;
  if (typeof window.__alloAiUsable === "function") {
    try {
      return !!window.__alloAiUsable("text", window.callGemini);
    } catch (_) {
      return false;
    }
  }
  return typeof window.callGemini === "function" && !window.callGemini._alloQrBlocked;
}
async function _ehEnhanceWithStaffAi(promptText, systemPrompt) {
  if (!_ehStaffAiUsable()) return "";
  const fn = window.callGemini;
  if (!fn || fn._alloQrBlocked) return "";
  const res = await fn(promptText, systemPrompt);
  if (typeof res === "string") return res.trim();
  if (res && typeof res.text === "string") return res.text.trim();
  return "";
}
const _EH_PPS_12_LANGS = {
  es: {
    name: "Espa\xF1ol (Spanish)",
    dir: "ltr",
    heading: "Resumen para la familia",
    focusLabel: "Tema de clase",
    homeTip: "Pregunta en casa (1 minuto): Pida a su estudiante que le explique una idea clave con sus propias palabras o con un dibujo.",
    supportNote: "Si desea comentar c\xF3mo apoyar este aprendizaje en casa, responda a este mensaje en su idioma preferido."
  },
  fr: {
    name: "Fran\xE7ais (French)",
    dir: "ltr",
    heading: "R\xE9sum\xE9 pour les familles",
    focusLabel: "Th\xE8me travaill\xE9 en classe",
    homeTip: "\xC0 la maison (1 minute) : Demandez \xE0 votre enfant d\u2019expliquer une id\xE9e cl\xE9 avec ses propres mots ou un dessin.",
    supportNote: "N\u2019h\xE9sitez pas \xE0 r\xE9pondre dans votre langue pr\xE9f\xE9r\xE9e si vous avez des questions sur ce travail."
  },
  pt: {
    name: "Portugu\xEAs (Portuguese)",
    dir: "ltr",
    heading: "Resumo para a fam\xEDlia",
    focusLabel: "Tema da aula",
    homeTip: "Em casa (1 minuto): Pe\xE7a ao estudante para explicar uma ideia principal com suas pr\xF3prias palavras ou um desenho.",
    supportNote: "Responda no seu idioma de prefer\xEAncia se quiser conversar sobre como apoiar essa atividade em casa."
  },
  ar: {
    name: "\u0627\u0644\u0639\u0631\u0628\u064A\u0629 (Arabic)",
    dir: "rtl",
    heading: "\u0645\u0644\u062E\u0651\u0635 \u0644\u0644\u0623\u0633\u0631\u0629",
    focusLabel: "\u0645\u0648\u0636\u0648\u0639 \u0627\u0644\u062F\u0631\u0633",
    homeTip: "\u0641\u064A \u0627\u0644\u0645\u0646\u0632\u0644 (\u062F\u0642\u064A\u0642\u0629 \u0648\u0627\u062D\u062F\u0629): \u0627\u0637\u0644\u0628\u0648\u0627 \u0645\u0646 \u0627\u0644\u0637\u0627\u0644\u0628/\u0629 \u0634\u0631\u062D \u0641\u0643\u0631\u0629 \u0631\u0626\u064A\u0633\u064A\u0629 \u0628\u0643\u0644\u0645\u0627\u062A\u0647 \u0627\u0644\u062E\u0627\u0635\u0629 \u0623\u0648 \u0639\u0628\u0631 \u0631\u0633\u0645 \u0628\u0633\u064A\u0637.",
    supportNote: "\u064A\u0633\u0639\u062F\u0646\u0627 \u062A\u0648\u0627\u0635\u0644\u0643\u0645 \u0628\u0644\u063A\u062A\u0643\u0645 \u0627\u0644\u0645\u0641\u0636\u0644\u0629 \u0644\u0623\u064A \u0633\u0624\u0627\u0644 \u062D\u0648\u0644 \u0643\u064A\u0641\u064A\u0629 \u062F\u0639\u0645 \u0647\u0630\u0627 \u0627\u0644\u062A\u0639\u0644\u0645 \u0641\u064A \u0627\u0644\u0645\u0646\u0632\u0644."
  },
  so: {
    name: "Soomaali (Somali)",
    dir: "ltr",
    heading: "Soo-koobid Qoyska",
    focusLabel: "Mawduuca fasalka",
    homeTip: "Guriga (1 daqiiqo): Weydii ardayga inuu hal fikrad muhiim ah ku sharraxo erayadiisa ama sawir.",
    supportNote: "Fadlan ku soo jawaab luqaddaada haddii aad qabto su\u2019aal ku saabsan sida loo taageero waxbarashadan."
  },
  zh: {
    name: "\u4E2D\u6587 (Chinese)",
    dir: "ltr",
    heading: "\u5BB6\u5EAD\u5B66\u4E60\u6458\u8981",
    focusLabel: "\u8BFE\u5802\u4E3B\u9898",
    homeTip: "\u5BB6\u5EAD\u4E92\u52A8\uFF081\u5206\u949F\uFF09\uFF1A\u8BF7\u5B69\u5B50\u7528\u81EA\u5DF1\u7684\u8BDD\u6216\u753B\u4E00\u5E45\u7B80\u56FE\u6765\u8BB2\u89E3\u672C\u8BFE\u7684\u4E00\u4E2A\u6838\u5FC3\u89C2\u70B9\u3002",
    supportNote: "\u5982\u679C\u60A8\u5BF9\u5982\u4F55\u5728\u5BB6\u652F\u6301\u8FD9\u9879\u5B66\u4E60\u6709\u4EFB\u4F55\u95EE\u9898\uFF0C\u6B22\u8FCE\u4F7F\u7528\u60A8\u719F\u6089\u7684\u8BED\u8A00\u56DE\u590D\u3002"
  },
  vi: {
    name: "Ti\u1EBFng Vi\u1EC7t (Vietnamese)",
    dir: "ltr",
    heading: "T\xF3m t\u1EAFt d\xE0nh cho gia \u0111\xECnh",
    focusLabel: "Ch\u1EE7 \u0111\u1EC1 tr\xEAn l\u1EDBp",
    homeTip: "\u1EDE nh\xE0 (1 ph\xFAt): H\xE3y h\u1ECFi h\u1ECDc sinh gi\u1EA3i th\xEDch m\u1ED9t \xFD ch\xEDnh b\u1EB1ng l\u1EDDi c\u1EE7a m\xECnh ho\u1EB7c b\u1EB1ng m\u1ED9t h\xECnh v\u1EBD \u0111\u01A1n gi\u1EA3n.",
    supportNote: "Qu\xFD ph\u1EE5 huynh c\xF3 th\u1EC3 tr\u1EA3 l\u1EDDi b\u1EB1ng ng\xF4n ng\u1EEF quen thu\u1ED9c n\u1EBFu mu\u1ED1n trao \u0111\u1ED5i th\xEAm c\xE1ch h\u1ED7 tr\u1EE3 t\u1EA1i nh\xE0."
  },
  ru: {
    name: "\u0420\u0443\u0441\u0441\u043A\u0438\u0439 (Russian)",
    dir: "ltr",
    heading: "\u041A\u0440\u0430\u0442\u043A\u0438\u0439 \u043E\u0431\u0437\u043E\u0440 \u0434\u043B\u044F \u0441\u0435\u043C\u044C\u0438",
    focusLabel: "\u0422\u0435\u043C\u0430 \u0443\u0440\u043E\u043A\u0430",
    homeTip: "\u0414\u043E\u043C\u0430 (1 \u043C\u0438\u043D\u0443\u0442\u0430): \u041F\u043E\u043F\u0440\u043E\u0441\u0438\u0442\u0435 \u0440\u0435\u0431\u0451\u043D\u043A\u0430 \u043E\u0431\u044A\u044F\u0441\u043D\u0438\u0442\u044C \u043E\u0434\u043D\u0443 \u0433\u043B\u0430\u0432\u043D\u0443\u044E \u0438\u0434\u0435\u044E \u0441\u0432\u043E\u0438\u043C\u0438 \u0441\u043B\u043E\u0432\u0430\u043C\u0438 \u0438\u043B\u0438 \u0441 \u043F\u043E\u043C\u043E\u0449\u044C\u044E \u0440\u0438\u0441\u0443\u043D\u043A\u0430.",
    supportNote: "\u0412\u044B \u043C\u043E\u0436\u0435\u0442\u0435 \u043E\u0442\u0432\u0435\u0442\u0438\u0442\u044C \u043D\u0430 \u0443\u0434\u043E\u0431\u043D\u043E\u043C \u0434\u043B\u044F \u0432\u0430\u0441 \u044F\u0437\u044B\u043A\u0435, \u0435\u0441\u043B\u0438 \u0445\u043E\u0442\u0438\u0442\u0435 \u043E\u0431\u0441\u0443\u0434\u0438\u0442\u044C, \u043A\u0430\u043A \u043F\u043E\u0434\u0434\u0435\u0440\u0436\u0430\u0442\u044C \u043E\u0431\u0443\u0447\u0435\u043D\u0438\u0435 \u0434\u043E\u043C\u0430."
  },
  uk: {
    name: "\u0423\u043A\u0440\u0430\u0457\u043D\u0441\u044C\u043A\u0430 (Ukrainian)",
    dir: "ltr",
    heading: "\u041A\u043E\u0440\u043E\u0442\u043A\u0438\u0439 \u043F\u0456\u0434\u0441\u0443\u043C\u043E\u043A \u0434\u043B\u044F \u0440\u043E\u0434\u0438\u043D\u0438",
    focusLabel: "\u0422\u0435\u043C\u0430 \u0443\u0440\u043E\u043A\u0443",
    homeTip: "\u0412\u0434\u043E\u043C\u0430 (1 \u0445\u0432\u0438\u043B\u0438\u043D\u0430): \u041F\u043E\u043F\u0440\u043E\u0441\u0456\u0442\u044C \u0434\u0438\u0442\u0438\u043D\u0443 \u043F\u043E\u044F\u0441\u043D\u0438\u0442\u0438 \u043E\u0434\u043D\u0443 \u0433\u043E\u043B\u043E\u0432\u043D\u0443 \u0456\u0434\u0435\u044E \u0441\u0432\u043E\u0457\u043C\u0438 \u0441\u043B\u043E\u0432\u0430\u043C\u0438 \u0430\u0431\u043E \u043F\u0440\u043E\u0441\u0442\u0438\u043C \u043C\u0430\u043B\u044E\u043D\u043A\u043E\u043C.",
    supportNote: "\u0412\u0456\u0434\u043F\u043E\u0432\u0456\u0434\u0430\u0439\u0442\u0435 \u0437\u0440\u0443\u0447\u043D\u043E\u044E \u0434\u043B\u044F \u0432\u0430\u0441 \u043C\u043E\u0432\u043E\u044E, \u044F\u043A\u0449\u043E \u043C\u0430\u0454\u0442\u0435 \u0437\u0430\u043F\u0438\u0442\u0430\u043D\u043D\u044F \u0449\u043E\u0434\u043E \u043F\u0456\u0434\u0442\u0440\u0438\u043C\u043A\u0438 \u043D\u0430\u0432\u0447\u0430\u043D\u043D\u044F \u0432\u0434\u043E\u043C\u0430."
  },
  ln: {
    name: "Ling\xE1la (Lingala)",
    dir: "ltr",
    heading: "Mokuse mpo na libota",
    focusLabel: "Liteya ya kelasi",
    homeTip: "Na ndako (miniti 1): Senga mwana alimbola likanisi moko ya ntina na maloba na ye moko to na liyemi.",
    supportNote: "Okoki koyanola na monoko oyo olingi soki ozali na motuna mpo na kosunga boyekoli na ndako."
  },
  rw: {
    name: "Kinyarwanda (Kinyarwanda)",
    dir: "ltr",
    heading: "Incamake ku muryango",
    focusLabel: "Isomo ryo mu ishuri",
    homeTip: "Mu rugo (umunota 1): Saba umunyeshuri gusobanura igitekerezo nyamukuru akoresheje amagambo ye cyangwa igishushanyo.",
    supportNote: "Ushobora gusubiza mu rurimi wumva neza niba ufite ikibazo ku buryo bwo gufasha umwana mu rugo."
  },
  km: {
    name: "\u1797\u17B6\u179F\u17B6\u1781\u17D2\u1798\u17C2\u179A (Khmer)",
    dir: "ltr",
    heading: "\u179F\u17C1\u1785\u1780\u17D2\u178F\u17B8\u179F\u1784\u17D2\u1781\u17C1\u1794\u179F\u1798\u17D2\u179A\u17B6\u1794\u17CB\u1782\u17D2\u179A\u17BD\u179F\u17B6\u179A",
    focusLabel: "\u1794\u17D2\u179A\u1792\u17B6\u1793\u1794\u1791\u1780\u17D2\u1793\u17BB\u1784\u1790\u17D2\u1793\u17B6\u1780\u17CB",
    homeTip: "\u1793\u17C5\u1795\u17D2\u1791\u17C7 (\u17E1 \u1793\u17B6\u1791\u17B8)\u17D6 \u179F\u17BC\u1798\u17B2\u17D2\u1799\u179F\u17B7\u179F\u17D2\u179F\u1796\u1793\u17D2\u1799\u179B\u17CB\u1782\u17C6\u1793\u17B7\u178F\u179F\u17C6\u1781\u17B6\u1793\u17CB\u1798\u17BD\u1799\u178A\u17C4\u1799\u1796\u17B6\u1780\u17D2\u1799\u1795\u17D2\u1791\u17B6\u179B\u17CB\u1781\u17D2\u179B\u17BD\u1793 \u17AC\u178F\u17B6\u1798\u179A\u1799\u17C8\u179A\u17BC\u1794\u1797\u17B6\u1796\u1784\u17B6\u1799\u17D7\u17D4",
    supportNote: "\u179F\u17BC\u1798\u1786\u17D2\u179B\u17BE\u1799\u178F\u1794\u1787\u17B6\u1797\u17B6\u179F\u17B6\u178A\u17C2\u179B\u17A2\u17D2\u1793\u1780\u179F\u17D2\u179A\u17BD\u179B\u1794\u17D2\u179A\u17BE \u1794\u17D2\u179A\u179F\u17B7\u1793\u1794\u17BE\u17A2\u17D2\u1793\u1780\u1798\u17B6\u1793\u179F\u17C6\u178E\u17BD\u179A\u17A2\u17C6\u1796\u17B8\u1780\u17B6\u179A\u1787\u17BD\u1799\u1782\u17B6\u17C6\u1791\u17D2\u179A\u1780\u17B6\u179A\u179F\u17B7\u1780\u17D2\u179F\u17B6\u1793\u17C5\u1795\u17D2\u1791\u17C7\u17D4"
  }
};
const _EH_SIMPLE_WORD_MAP = [
  [/\bdemonstrates?\b/gi, "shows"],
  [/\butiliz(e|es|ing)\b/gi, "use"],
  [/\banalyz(e|es|ing)\b/gi, "look closely at"],
  [/\bapproximately\b/gi, "about"],
  [/\bcomprehen(d|sion)\b/gi, "understand"],
  [/\bsynthesiz(e|es|ing)\b/gi, "put together"],
  [/\bprerequisites?\b/gi, "first steps"],
  [/\bmisconceptions?\b/gi, "common mix-ups"],
  [/\baccommodations?\b/gi, "helpful supports"],
  [/\bstrategic(ally)?\b/gi, "careful"],
  [/\bevaluat(e|es|ing)\b/gi, "check"],
  [/\bjustif(y|ies|ying)\b/gi, "explain why"],
  [/\bcollaborat(e|es|ing|ive)\b/gi, "work together"],
  [/\bsignificant(ly)?\b/gi, "big"],
  [/\bmultimodal\b/gi, "spoken, drawn, or written"],
  [/\bexemplary\b/gi, "top-level"],
  [/\bconsequently\b/gi, "so"],
  [/\bfurthermore\b/gi, "also"],
  [/\bhowever\b/gi, "but"],
  [/\bdetermine\b/gi, "find out"],
  [/\bidentify\b/gi, "name"],
  [/\bformative\b/gi, "quick"],
  [/\bmechanisms?\b/gi, "how it works"],
  [/\brepresentations?\b/gi, "models or pictures"],
  [/\binvestigat(e|es|ing)\b/gi, "explore"]
];
function _ehSimplifyText(raw) {
  let out = String(raw || "");
  for (const [re, rep] of _EH_SIMPLE_WORD_MAP) out = out.replace(re, rep);
  return out.split("\n").map((line) => {
    const trimmed = line.trim();
    if (!trimmed) return "";
    if (trimmed.split(/\s+/).length <= 18) return trimmed;
    return trimmed.replace(/;\s+/g, ".\n").replace(/,\s+(and|but|while|because|which)\s+/gi, ".\n$1 ");
  }).join("\n");
}
function _ehExtractTopicSummary(raw, fallbackTitle) {
  const lines = String(raw || "").split("\n").map((l) => l.trim()).filter(Boolean);
  const firstHeading = (lines[0] || fallbackTitle || "Class learning activity").replace(/^#+\s*/, "").slice(0, 120);
  const keyBullets = lines.slice(1).filter((l) => l.length > 18 && !/^[-=]{3,}$/.test(l)).slice(0, 3).map((l) => l.replace(/^[-•*]\s*/, ""));
  return { firstHeading, keyBullets };
}
function _ehRefineOutput(mode, rawText, title, langCode) {
  const source = String(rawText || "").trim();
  if (!source) return { text: "", html: "" };
  if (mode === "shorter") {
    const blocks = source.split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);
    const condensed = blocks.map((block, idx) => {
      const lines = block.split("\n").map((l) => l.trim()).filter(Boolean);
      if (idx === 0) return lines[0];
      if (lines.length === 1) {
        const sents = lines[0].match(/[^.!?]+[.!?]?/g) || [lines[0]];
        return sents[0].trim();
      }
      const head = lines[0];
      const kept = lines.slice(1, 3).map((l) => {
        const clean = l.replace(/^[-•*]\s*/, "");
        const sents = clean.match(/[^.!?]+[.!?]?/g) || [clean];
        return "- " + sents[0].trim();
      });
      return [head, ...kept].join("\n");
    }).slice(0, 6);
    const text = `[Refined: Shorter Summary]

` + condensed.join("\n\n");
    return { text, html: _ehBuildGoogleDocsHtml(title + " (Shorter)", text) };
  }
  if (mode === "lower-grade") {
    const simplified = _ehSimplifyText(source);
    const text = `[Refined: Lowered 2 Grade Levels \u2014 Simpler Words & Shorter Sentences]

${simplified}`;
    return { text, html: _ehBuildGoogleDocsHtml(title + " (Simpler Reading Level)", text) };
  }
  if (mode === "plain-dyslexia") {
    const simplified = _ehSimplifyText(source);
    const chunks = [];
    for (const line of simplified.split("\n")) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      const clean = trimmed.replace(/^[-•*\d.)]+\s*/, "");
      const words = clean.split(/\s+/);
      if (words.length <= 15) {
        chunks.push("\u2022 " + clean);
      } else {
        for (let i = 0; i < words.length; i += 14) {
          chunks.push("\u2022 " + words.slice(i, i + 14).join(" "));
        }
      }
    }
    const text = [
      "[Refined: Plain-Language / Dyslexia-Friendly Format]",
      "Formatting note: Short lines, one idea per bullet, plain words, extra line space.",
      chunks.slice(0, 28).join("\n\n")
    ].join("\n\n");
    const html = '<div style="font-family:Arial,Verdana,Helvetica,sans-serif;font-size:12pt;line-height:1.85;letter-spacing:0.04em;color:#111827"><h2 style="margin:0 0 10px">' + _ehEscapeHtml(title || "Plain-Language Guide") + '</h2><p style="margin:0 0 12px;color:#334155"><em>Plain-Language / Dyslexia-Friendly Format</em></p><ul style="margin:0 0 12px 20px;padding:0">' + chunks.slice(0, 28).map((c) => '<li style="margin:0 0 10px">' + _ehEscapeHtml(c.replace(/^•\s*/, "")) + "</li>").join("") + "</ul></div>";
    return { text, html };
  }
  if (mode === "exit-ticket") {
    const { firstHeading, keyBullets } = _ehExtractTopicSummary(source, title);
    const terms = Array.from(new Set((source.match(/\b[A-Za-z][A-Za-z-]{5,}\b/g) || []).filter((w) => !_EH_QUIZ_STOPWORDS.has(w.toLowerCase())))).slice(0, 4);
    const t1 = terms[0] || "the main idea";
    const t2 = terms[1] || "a key detail";
    const anchor = keyBullets[0] || firstHeading;
    const text = [
      `5-Question Exit Ticket \u2014 ${firstHeading}`,
      "Student Name / Seat (Optional): ______________________   Date: __________",
      `1. Recall: What is one important fact or rule about "${t1}" from today?
   Starter: "Today I learned that ${t1}..."`,
      `2. Explain in Your Own Words: How does "${t2}" connect to "${t1}"?
   Starter: "${t2} connects to ${t1} because..."`,
      `3. Quick Check (Circle one & explain): True or False \u2014 "${anchor.slice(0, 110)}"
   Why? ___________________________________________________`,
      `4. Apply: Sketch or describe one real-world example of ${firstHeading}.`,
      "5. Self-Check: Circle how ready you feel (1 = Need help, 2 = Getting there, 3 = Ready to teach it). Write 1 question you still have.",
      "Teacher Look-For Key\n- Q1\u2013Q2: Accurate connection using student\u2019s own words (written, drawn, or spoken).\n- Q3\u2013Q4: Concrete example matched to today\u2019s lesson goal.\n- Q5: Use scores of 1 to form tomorrow\u2019s 5-minute reteach small group."
    ].join("\n\n");
    return { text, html: _ehBuildGoogleDocsHtml("5-Question Exit Ticket \u2014 " + firstHeading, text) };
  }
  if (mode === "bilingual-summary") {
    const meta = _EH_PPS_12_LANGS[langCode] || _EH_PPS_12_LANGS.es;
    const { firstHeading, keyBullets } = _ehExtractTopicSummary(source, title);
    const plainSummary = _ehSimplifyText(keyBullets.slice(0, 2).join(" ") || firstHeading);
    const targetBlock = [
      `=== ${meta.name} ===`,
      meta.heading,
      `${meta.focusLabel}: ${firstHeading}`,
      meta.homeTip,
      meta.supportNote
    ].join("\n");
    const englishBlock = [
      "=== English ===",
      "Family Learning Summary",
      `Class Focus: ${firstHeading}`,
      `What we practiced: ${plainSummary}`,
      "At-home prompt (1 minute): Ask your learner to explain one key idea in their own words or sketch a quick example.",
      "Please reply in your preferred home language anytime with questions or ideas that help at home."
    ].join("\n");
    const text = `${targetBlock}

---

${englishBlock}`;
    const html = `<div style="font-family:Arial,Helvetica,sans-serif;font-size:11pt;line-height:1.55;color:#111827"><div lang="${_ehEscapeHtml(langCode || "es")}" dir="${meta.dir}" style="margin-bottom:14px"><h3 style="margin:0 0 6px">${_ehEscapeHtml(meta.heading)} (${_ehEscapeHtml(meta.name)})</h3><p style="margin:0 0 6px"><strong>${_ehEscapeHtml(meta.focusLabel)}:</strong> ${_ehEscapeHtml(firstHeading)}</p><p style="margin:0 0 6px">${_ehEscapeHtml(meta.homeTip)}</p><p style="margin:0">${_ehEscapeHtml(meta.supportNote)}</p></div><hr style="border:none;border-top:1px solid #cbd5e1;margin:12px 0"><div lang="en" dir="ltr"><h3 style="margin:0 0 6px">Family Learning Summary (English)</h3><p style="margin:0 0 6px"><strong>Class Focus:</strong> ${_ehEscapeHtml(firstHeading)}</p><p style="margin:0 0 6px">${_ehEscapeHtml(plainSummary)}</p><p style="margin:0">At-home prompt (1 minute): Ask your learner to explain one key idea in their own words or sketch a quick example.</p></div></div>`;
    return { text, html };
  }
  return { text: source, html: "" };
}
function EducatorOutput({ tr, title, text, html, name, preset, allowRefine = true, toolId = "", toolLabel = "", onRecordOutput = null }) {
  const [notice, setNotice] = React.useState("");
  const [manual, setManual] = React.useState(false);
  const [refineMode, setRefineMode] = React.useState("");
  const [refineLang, setRefineLang] = React.useState("es");
  const [aiDraft, setAiDraft] = React.useState("");
  const [aiBusy, setAiBusy] = React.useState(false);
  const field = React.useRef(null);
  const version = React.useRef(0);
  React.useLayoutEffect(() => {
    setManual(false);
    setNotice("");
    setRefineMode("");
    setAiDraft("");
    return () => {
      version.current++;
    };
  }, [text, name]);
  React.useLayoutEffect(() => {
    if (manual) {
      field.current?.focus();
      field.current?.select();
    }
  }, [manual]);
  const refined = refineMode && text ? _ehRefineOutput(refineMode, text, title, refineLang) : null;
  const activeText = aiDraft || refined && refined.text || text;
  const activeHtml = aiDraft ? _ehBuildGoogleDocsHtml(title, aiDraft) : refined && refined.html || html;
  const staffAiReady = _ehStaffAiUsable();
  React.useEffect(() => {
    if (typeof onRecordOutput === "function" && activeText && String(activeText).trim()) {
      onRecordOutput({
        toolId: toolId || name || "quick-tool",
        toolLabel: toolLabel || title || "Quick Tool",
        name: name || "draft",
        title: title || "Draft",
        text: activeText,
        html: activeHtml || ""
      });
    }
  }, [activeText, activeHtml, title, name, toolId, toolLabel, onRecordOutput]);
  const applyRefine = (mode) => {
    setAiDraft("");
    setRefineMode(mode);
    setManual(false);
    const labelMap = {
      shorter: tr("educator_hub.refine_shorter", "Shorter"),
      "lower-grade": tr("educator_hub.refine_lower_grade", "Lower 2 Grade Levels"),
      "plain-dyslexia": tr("educator_hub.refine_plain_dyslexia", "Plain-Language / Dyslexia-Friendly"),
      "exit-ticket": tr("educator_hub.refine_exit_ticket", "Turn into 5-Q Exit Ticket"),
      "bilingual-summary": tr("educator_hub.refine_bilingual", "Bilingual Family Summary")
    };
    setNotice(tr("educator_hub.refine_applied", "Applied refinement: {mode}.", { mode: labelMap[mode] || mode }));
  };
  const runStaffAiPolish = async () => {
    if (!activeText || aiBusy || !staffAiReady) return;
    const token = ++version.current;
    setAiBusy(true);
    setNotice(tr("educator_hub.ai_enhancing", "Enhancing draft with configured Staff AI\u2026"));
    try {
      const enhanced = await _ehEnhanceWithStaffAi(
        "Improve clarity, classroom readiness, and UDL accessibility of this de-identified teacher draft while keeping all headings and structure intact:\n\n" + activeText,
        "You are a concise K-12 UDL instructional coach. Return plain text only. Never add student names or PII."
      );
      if (token !== version.current) return;
      if (enhanced) {
        setAiDraft(enhanced);
        setNotice(tr("educator_hub.ai_enhanced_done", "Staff AI enhancement applied. Review before sharing."));
      } else {
        setNotice(tr("educator_hub.ai_enhanced_fallback", "Staff AI returned no changes; keeping local draft."));
      }
    } catch (_) {
      if (token === version.current) {
        setNotice(tr("educator_hub.ai_enhanced_error", "Staff AI unavailable right now; keeping local draft."));
      }
    } finally {
      if (token === version.current) setAiBusy(false);
    }
  };
  const copy = async () => {
    const token = ++version.current;
    setManual(false);
    let ok = false;
    try {
      if (typeof navigator.clipboard?.writeText === "function") {
        await navigator.clipboard.writeText(activeText);
        ok = true;
      }
    } catch (_) {
    }
    if (!ok && typeof window !== "undefined" && typeof window.alloCopyText === "function") {
      try {
        ok = !!await window.alloCopyText(activeText);
      } catch (_) {
      }
    }
    if (!ok && typeof document !== "undefined" && typeof document.execCommand === "function" && document.body) {
      try {
        const ta = document.createElement("textarea");
        ta.value = activeText;
        ta.setAttribute("readonly", "");
        ta.style.cssText = "position:fixed;left:-9999px;top:0;opacity:0;";
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        ok = !!document.execCommand("copy");
        ta.remove();
      } catch (_) {
      }
    }
    if (token === version.current) {
      if (ok) setNotice(tr("educator_hub.task_copied", "Copied."));
      else {
        setManual(true);
        setNotice(tr("educator_hub.manual_copy", "Copy the selected text using your device controls."));
      }
    }
  };
  const copyGoogleDocs = async () => {
    const token = ++version.current;
    setManual(false);
    const richHtml = activeHtml || _ehBuildGoogleDocsHtml(title, activeText);
    let ok = false;
    try {
      if (typeof navigator.clipboard?.write === "function" && typeof ClipboardItem === "function") {
        await navigator.clipboard.write([
          new ClipboardItem({
            "text/html": new Blob([richHtml], { type: "text/html" }),
            "text/plain": new Blob([activeText], { type: "text/plain" })
          })
        ]);
        ok = true;
      } else if (typeof navigator.clipboard?.writeText === "function") {
        await navigator.clipboard.writeText(activeText);
        ok = true;
      }
    } catch (_) {
    }
    if (!ok && typeof window !== "undefined" && typeof window.alloCopyText === "function") {
      try {
        ok = !!await window.alloCopyText(activeText);
      } catch (_) {
      }
    }
    if (!ok && typeof document !== "undefined" && typeof document.execCommand === "function" && document.body) {
      try {
        const ta = document.createElement("textarea");
        ta.value = activeText;
        ta.setAttribute("readonly", "");
        ta.style.cssText = "position:fixed;left:-9999px;top:0;opacity:0;";
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        ok = !!document.execCommand("copy");
        ta.remove();
      } catch (_) {
      }
    }
    if (token === version.current) {
      if (ok) {
        setNotice(tr("educator_hub.copied_google_docs", "Copied formatted for Google Docs. Paste directly into a Google Doc."));
      } else {
        setManual(true);
        setNotice(tr("educator_hub.manual_copy", "Copy the selected text using your device controls."));
      }
    }
  };
  const download = (isPreset) => {
    version.current++;
    setManual(false);
    try {
      if (isPreset) educatorDownload(JSON.stringify(preset(), null, 2), "alloflow-rubric.json", "application/json");
      else educatorDownload(activeText, name + ".txt", "text/plain");
      setNotice(tr("educator_hub.check_download", "Check your downloads for the file."));
    } catch (_) {
      setNotice(tr("educator_hub.download_blocked", "Download unavailable. Use Copy instead."));
    }
  };
  const print = () => {
    version.current++;
    setManual(false);
    try {
      const target = window.open("", "_blank");
      if (!target) throw new Error();
      target.opener = null;
      const doc = target.document;
      doc.title = title;
      doc.documentElement.lang = document.documentElement.lang || "en";
      doc.documentElement.dir = document.documentElement.dir || "auto";
      const sheet = doc.createElement("main");
      sheet.dir = "auto";
      sheet.style.cssText = "white-space:pre-wrap;overflow-wrap:anywhere;margin:2rem auto;max-width:42rem;font:12pt/1.6 system-ui,sans-serif;color:#111";
      sheet.textContent = activeText;
      doc.body.appendChild(sheet);
      target.focus();
      target.print();
      setNotice("");
    } catch (_) {
      setNotice(tr("educator_hub.print_blocked", "The print window could not open. Allow pop-ups or use Download."));
    }
  };
  return /* @__PURE__ */ React.createElement("section", { className: "eh-paper eh-output", "aria-label": title, "data-task-output": name }, /* @__PURE__ */ React.createElement("h4", null, title), activeText && /* @__PURE__ */ React.createElement("div", { className: "eh-row" }, /* @__PURE__ */ React.createElement("button", { type: "button", className: "eh-action eh-main", "data-task-copy": "", onClick: copy }, tr("educator_hub.task_copy", "Copy")), /* @__PURE__ */ React.createElement("button", { type: "button", className: "eh-action", "data-task-copy-docs": "", onClick: copyGoogleDocs }, tr("educator_hub.copy_google_docs", "Copy formatted for Google Docs")), /* @__PURE__ */ React.createElement("button", { type: "button", className: "eh-action", "data-task-download": "", onClick: () => download(false) }, tr("educator_hub.task_download", "Download text")), /* @__PURE__ */ React.createElement("button", { type: "button", className: "eh-action", "data-task-print": "", onClick: print }, tr("educator_hub.task_print", "Print")), preset && /* @__PURE__ */ React.createElement("button", { type: "button", className: "eh-action", "data-task-preset": "", onClick: () => download(true) }, tr("educator_hub.save_rubric", "Save rubric file"))), /* @__PURE__ */ React.createElement("div", { role: "status", className: "eh-note" }, notice), manual ? /* @__PURE__ */ React.createElement("textarea", { ref: field, readOnly: true, rows: 8, "aria-label": title, dir: "auto", value: activeText }) : /* @__PURE__ */ React.createElement("div", { "data-task-text": "", className: "eh-document", dir: "auto" }, activeText || tr("educator_hub.draft_here", "Your draft will appear here as you type.")), allowRefine && Boolean(text) && /* @__PURE__ */ React.createElement("div", { className: "eh-refine-bar", "data-refine-bar": "true", role: "group", "aria-label": tr("educator_hub.refine_bar_label", "1-Tap Refine Output") }, /* @__PURE__ */ React.createElement("span", { className: "eh-refine-label" }, tr("educator_hub.refine_heading", "1-Tap Refine Output:")), /* @__PURE__ */ React.createElement("div", { className: "eh-row" }, /* @__PURE__ */ React.createElement("button", { type: "button", className: "eh-action", "data-refine-action": "shorter", "aria-pressed": refineMode === "shorter", onClick: () => applyRefine("shorter") }, tr("educator_hub.refine_shorter", "Shorter")), /* @__PURE__ */ React.createElement("button", { type: "button", className: "eh-action", "data-refine-action": "lower-grade", "aria-pressed": refineMode === "lower-grade", onClick: () => applyRefine("lower-grade") }, tr("educator_hub.refine_lower_grade", "Lower 2 Grade Levels")), /* @__PURE__ */ React.createElement("button", { type: "button", className: "eh-action", "data-refine-action": "plain-dyslexia", "aria-pressed": refineMode === "plain-dyslexia", onClick: () => applyRefine("plain-dyslexia") }, tr("educator_hub.refine_plain_dyslexia", "Plain-Language / Dyslexia-Friendly")), /* @__PURE__ */ React.createElement("button", { type: "button", className: "eh-action", "data-refine-action": "exit-ticket", "aria-pressed": refineMode === "exit-ticket", onClick: () => applyRefine("exit-ticket") }, tr("educator_hub.refine_exit_ticket", "Turn into 5-Q Exit Ticket")), /* @__PURE__ */ React.createElement(
    "select",
    {
      className: "eh-refine-select",
      "data-refine-lang": "true",
      "aria-label": tr("educator_hub.refine_lang_label", "Family summary language (12 PPS languages)"),
      value: refineLang,
      onChange: (e) => {
        setRefineLang(e.target.value);
        if (refineMode === "bilingual-summary") setNotice(tr("educator_hub.refine_lang_updated", "Updated bilingual family summary language."));
      }
    },
    Object.entries(_EH_PPS_12_LANGS).map(([code, meta]) => /* @__PURE__ */ React.createElement("option", { key: code, value: code }, meta.name))
  ), /* @__PURE__ */ React.createElement("button", { type: "button", className: "eh-action", "data-refine-action": "bilingual-summary", "aria-pressed": refineMode === "bilingual-summary", onClick: () => applyRefine("bilingual-summary") }, tr("educator_hub.refine_bilingual", "Bilingual Family Summary (PPS 12 langs)")), staffAiReady && /* @__PURE__ */ React.createElement("button", { type: "button", className: "eh-action", "data-refine-ai": "true", disabled: aiBusy, onClick: runStaffAiPolish }, aiBusy ? tr("educator_hub.ai_enhancing_btn", "Enhancing\u2026") : tr("educator_hub.ai_enhance_btn", "Enhance with Staff AI")), (refineMode || aiDraft) && /* @__PURE__ */ React.createElement("button", { type: "button", className: "eh-action", "data-refine-reset": "true", onClick: () => {
    setRefineMode("");
    setAiDraft("");
    setNotice(tr("educator_hub.refine_reset_done", "Restored original draft."));
  } }, tr("educator_hub.refine_reset", "Reset to original")))));
}
const _ehRubricFields = ["criterion", "starting", "developing", "meets"];
function _ehBlankCriterion(key) {
  return { key, criterion: "", starting: "", developing: "", meets: "", rating: "" };
}
function _ehBlankRubric() {
  return { title: "", reference: "", rows: [_ehBlankCriterion(1)], strength: "", next: "" };
}
function _ehExampleRubric(tr) {
  return {
    ..._ehBlankRubric(),
    title: tr("educator_hub.rubric_sample_title", "Explain an idea with evidence"),
    reference: tr("educator_hub.rubric_sample_task", "Use words, a drawing or an oral explanation to show how a plant gets energy."),
    rows: [
      {
        ..._ehBlankCriterion(1),
        criterion: tr("educator_hub.rubric_c1", "Main idea"),
        starting: tr("educator_hub.rubric_c1a", "Names a plant or shows one part."),
        developing: tr("educator_hub.rubric_c1b", "Identifies light as something a plant needs."),
        meets: tr("educator_hub.rubric_c1c", "Explains that plants use light energy to make food.")
      },
      {
        ..._ehBlankCriterion(2),
        criterion: tr("educator_hub.rubric_c2", "Use of evidence"),
        starting: tr("educator_hub.rubric_c2a", "Shares an observation."),
        developing: tr("educator_hub.rubric_c2b", "Describes a difference between plants grown with and without light."),
        meets: tr("educator_hub.rubric_c2c", "Connects that difference to the explanation about light.")
      }
    ]
  };
}
function _ehRubricFile(model, text, title) {
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const key = "rubric_" + (title.normalize("NFC").toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, "_").replace(/^_+|_+$/g, "") || Date.now());
  const criteria = model.rows.map((row) => _ehRubricFields.map((field) => row[field]));
  return { kind: "alloflow-rubric-presets", schemaVersion: 1, exportedAt: now, presets: {
    [key]: {
      name: title,
      rubric: text,
      context: "",
      gradeLevel: "",
      standards: "",
      anchors: [],
      createdAt: now,
      lastUsed: now,
      educatorRubric: { title: model.title, reference: model.reference, criteria }
    }
  } };
}
function _ehReadRubrics(raw) {
  if (raw.length > 1024 * 1024) return [];
  const file = JSON.parse(raw);
  const presets = file?.presets;
  if (file?.kind !== "alloflow-rubric-presets" || file.schemaVersion !== 1 || !presets || typeof presets !== "object" || Array.isArray(presets)) return [];
  const choices = [];
  const fits = (v, limit) => typeof v === "string" && v.length <= limit;
  for (const preset of Object.values(presets)) {
    if (!fits(preset?.name, 140) || !preset.name.trim() || !fits(preset.rubric, 24e3) || !preset.rubric.trim()) continue;
    const model = _ehBlankRubric();
    const stored = preset.educatorRubric;
    if (stored) {
      if (!fits(stored.title, 140) || !fits(stored.reference, 8e3) || !Array.isArray(stored.criteria) || stored.criteria.length < 1 || stored.criteria.length > 8 || !stored.criteria.every((cells) => Array.isArray(cells) && cells.length === 4 && cells.every((value, i) => fits(value, i === 0 ? 140 : 400)))) continue;
      model.title = stored.title;
      model.reference = stored.reference;
      model.rows = stored.criteria.map(([criterion, starting, developing, meets], index) => ({ ..._ehBlankCriterion(index + 1), criterion, starting, developing, meets }));
    } else {
      if (!fits(preset.rubric, 8e3)) continue;
      model.title = preset.name;
      model.reference = preset.rubric;
    }
    choices.push({ label: preset.name, model });
  }
  return choices;
}
function _ehFastRubricBuild(kind, band, topic, scale) {
  const cleanTopic = (topic || "").trim() || "the unit concept";
  const isFour = scale === "4";
  const templates = {
    paragraph: {
      title: `Writing Rubric (${band}): ${cleanTopic}`,
      reference: `Write a clear response about ${cleanTopic} using organized ideas, supporting details, and grade-appropriate conventions.`,
      rows: [
        ["Claim & Focus", `Mentions ${cleanTopic} with limited focus.`, `States a main idea about ${cleanTopic} with some drift.`, `Clearly states and sustains a focused main idea about ${cleanTopic}.`, `Presents an insightful, sharply focused claim about ${cleanTopic} throughout.`],
        ["Evidence & Details", "Includes a general statement without specific evidence.", `Includes at least one detail connected to ${cleanTopic}.`, `Uses accurate, relevant details and examples to explain ${cleanTopic}.`, `Integrates multiple well-chosen details and clearly explains why each supports the claim.`],
        ["Organization & Clarity", "Ideas appear in random order or lack transitions.", "Groups related ideas with basic beginning and ending.", "Organizes ideas logically with clear transitions and accessible language.", "Uses purposeful structure and smooth transitions that guide the reader effortlessly."]
      ]
    },
    science: {
      title: `Science Explanation Rubric (${band}): ${cleanTopic}`,
      reference: `Explain ${cleanTopic} using scientific observations, models, or data.`,
      rows: [
        ["Scientific Accuracy", `Names parts of ${cleanTopic} with misconceptions.`, `Describes basic ideas of ${cleanTopic} mostly accurately.`, `Accurately explains how ${cleanTopic} works using key vocabulary.`, `Accurately explains cause-and-effect mechanisms of ${cleanTopic} and connects to broader systems.`],
        ["Evidence & Data", "States a guess without linking to observations.", "Cites one observation or class test.", "Connects specific observations or data directly to the explanation.", "Evaluates multiple pieces of evidence and explains how they confirm the model."],
        ["Model or Diagram", "Drawing or explanation is incomplete or unlabeled.", "Includes a sketch or model with partial labels.", "Uses clear labels, arrows, or steps so another learner can follow.", "Creates an exemplary labeled model that illustrates hidden processes clearly."]
      ]
    },
    math: {
      title: `Math Problem Solving Rubric (${band}): ${cleanTopic}`,
      reference: `Solve a problem involving ${cleanTopic}, show your strategy, and explain why your answer makes sense.`,
      rows: [
        ["Strategy & Representation", "Starts the problem without a clear plan.", `Uses a partially effective strategy for ${cleanTopic}.`, `Applies an efficient strategy with clear numbers, models, or equations for ${cleanTopic}.`, "Uses and connects multiple representations to verify the solution."],
        ["Accuracy & Precision", "Contains calculation or unit errors that change the answer.", "Shows mostly accurate steps with a minor slip.", "Computes accurately and labels units clearly.", "Computes accurately, checks reasonableness, and justifies every step."],
        ["Mathematical Explanation", "Gives an answer only without reasoning.", "Describes steps taken in general terms.", "Explains why the strategy works using math vocabulary.", "Clearly communicates reasoning and explains how the strategy applies to new problems."]
      ]
    },
    presentation: {
      title: `Presentation & Project Rubric (${band}): ${cleanTopic}`,
      reference: `Share learning about ${cleanTopic} through speaking, visuals, media, or a hands-on demonstration.`,
      rows: [
        ["Content Understanding", `Shares isolated facts about ${cleanTopic}.`, `Explains key ideas of ${cleanTopic} with minor gaps.`, `Demonstrates solid understanding of ${cleanTopic} in own words.`, `Demonstrates deep mastery of ${cleanTopic} and answers audience questions clearly.`],
        ["Accessible Visuals & Support", "Visuals are missing or difficult to read.", "Includes visuals that support part of the topic.", "Uses clear, uncluttered visuals, captions, or labels that reinforce key ideas.", "Designs highly accessible, engaging visuals that clarify complex ideas for every viewer."],
        ["Delivery & Engagement", "Reads directly with little audience awareness.", "Speaks or shares clearly for most of the presentation.", "Presents with clear pacing, organization, and respect for audience access.", "Engages the audience smoothly with clear pacing, cues, and confident explanations."]
      ]
    },
    reading: {
      title: `Reading Response Rubric (${band}): ${cleanTopic}`,
      reference: `Respond to a text about ${cleanTopic} by identifying key ideas and citing text evidence.`,
      rows: [
        ["Comprehension of Key Ideas", "Retells a small detail without the central idea.", `Identifies the topic of ${cleanTopic} with partial accuracy.`, `Accurately summarizes the central idea and key details about ${cleanTopic}.`, `Synthesizes central ideas and explains how details build meaning across the text.`],
        ["Text Evidence", "Opinions are unsupported by the text.", "Refers broadly to the passage without specifics.", "Cites specific lines, facts, or features from the text to support thinking.", "Selects precise evidence and explains clearly how it proves the interpretation."],
        ["Vocabulary & Connections", "Uses everyday words only.", "Uses at least one domain word from the text.", "Uses key domain vocabulary accurately and connects to prior learning.", "Uses domain vocabulary naturally and draws thoughtful real-world connections."]
      ]
    }
  };
  const chosen = templates[kind] || templates.paragraph;
  return {
    title: chosen.title,
    reference: chosen.reference,
    scale: isFour ? "4" : "3",
    rows: chosen.rows.map(([criterion, starting, developing, meets, exemplary], idx) => ({
      ..._ehBlankCriterion(idx + 1),
      criterion,
      starting,
      developing,
      meets,
      exemplary: isFour ? exemplary : ""
    })),
    strength: "",
    next: ""
  };
}
function EducatorRubrics({ tr, changed, ask, onInbox, open, fastStart = false, toolId = "rubrics", toolLabel = "Rubrics", onRecordOutput = null }) {
  const [model, setModel] = React.useState(_ehBlankRubric);
  const [review, setReview] = React.useState(false);
  const [files, setFiles] = React.useState([]);
  const [loadError, setLoadError] = React.useState(false);
  const [importing, setImporting] = React.useState(false);
  const [fastKind, setFastKind] = React.useState("paragraph");
  const [fastBand, setFastBand] = React.useState("3\u20135");
  const [fastScale, setFastScale] = React.useState("4");
  const [fastTopic, setFastTopic] = React.useState("");
  const input = React.useRef(null);
  const nextKey = React.useRef(9);
  const focusCriterion = React.useRef(null);
  const editor = React.useRef(null);
  const pending = React.useRef(0);
  React.useEffect(() => () => {
    pending.current++;
  }, []);
  React.useLayoutEffect(() => {
    if (focusCriterion.current) {
      editor.current?.querySelector(focusCriterion.current === "title" ? "[data-task-title]" : '[data-criterion-name="' + focusCriterion.current + '"]')?.focus();
      focusCriterion.current = null;
    }
  }, [model.rows]);
  const isFourLevel = model.scale === "4" || model.rows.some((r) => (r.exemplary || "").trim());
  const labels = isFourLevel ? {
    starting: tr("educator_hub.rating_start", "Starting"),
    developing: tr("educator_hub.rating_develop", "Developing"),
    meets: tr("educator_hub.rating_meets", "Meets the goal"),
    exemplary: tr("educator_hub.rating_exemplary", "Exemplary")
  } : {
    starting: tr("educator_hub.rating_start", "Starting"),
    developing: tr("educator_hub.rating_develop", "Developing"),
    meets: tr("educator_hub.rating_meets", "Meets the goal")
  };
  const levels = Object.keys(labels);
  const hasWords = (row) => levels.some((key) => (row[key] || "").trim()) || (row.criterion || "").trim();
  const filled = model.rows.filter(hasWords);
  const hasReview = model.strength.trim() || model.next.trim() || filled.some((row) => row.rating);
  const hasRubric = filled.length || model.reference.trim();
  const title = model.title.trim() || tr("educator_hub.rubric_singular", "Rubric");
  const rowName = (row) => row.criterion.trim() || tr("educator_hub.criterion_n", "Criterion {n}", { n: model.rows.indexOf(row) + 1 });
  const rubric = hasRubric ? [title, model.reference.trim(), ...filled.map((row) => [
    rowName(row),
    ...levels.filter((key) => (row[key] || "").trim()).map((key) => labels[key] + " \u2014 " + row[key].trim())
  ].join("\n"))].filter(Boolean).join("\n\n") : "";
  const rubricHtml = hasRubric ? '<div style="font-family:Arial,Helvetica,sans-serif;font-size:11pt;color:#111827"><h2 style="margin:0 0 6px">' + _ehEscapeHtml(title) + "</h2>" + (model.reference.trim() ? '<p style="margin:0 0 12px">' + _ehEscapeHtml(model.reference.trim()) + "</p>" : "") + (filled.length ? '<table style="border-collapse:collapse;width:100%;font-size:10pt"><thead><tr><th style="border:1px solid #94a3b8;padding:6px;background:#eef2ff;text-align:left">' + _ehEscapeHtml(tr("educator_hub.criterion_name", "Criterion")) + "</th>" + levels.map((k) => '<th style="border:1px solid #94a3b8;padding:6px;background:#eef2ff;text-align:left">' + _ehEscapeHtml(labels[k]) + "</th>").join("") + "</tr></thead><tbody>" + filled.map((row) => '<tr><td style="border:1px solid #94a3b8;padding:6px;font-weight:700;vertical-align:top">' + _ehEscapeHtml(rowName(row)) + "</td>" + levels.map((k) => '<td style="border:1px solid #94a3b8;padding:6px;vertical-align:top">' + _ehEscapeHtml((row[k] || "").trim()) + "</td>").join("") + "</tr>").join("") + "</tbody></table>" : "") + "</div>" : "";
  const strength = tr("educator_hub.feedback_strength", "What worked");
  const next = tr("educator_hub.feedback_next", "One next step");
  const feedbackTitle = tr("educator_hub.feedback_title", "Feedback");
  const feedback = hasReview ? [
    feedbackTitle + " \xB7 " + title,
    ...filled.filter((row) => row.rating).map((row) => [rowName(row), labels[row.rating], (row[row.rating] || "").trim()].filter(Boolean).join(" \u2014 ")),
    model.strength.trim() && strength + "\n" + model.strength.trim(),
    model.next.trim() && next + "\n" + model.next.trim()
  ].filter(Boolean).join("\n\n") : "";
  const update = (patch) => {
    changed();
    setModel((prev) => ({ ...prev, ...patch }));
  };
  const edit = (row, key, value) => update({ rows: model.rows.map((item) => item !== row ? item : { ...row, rating: "", [key]: value }) });
  const resetReview = () => update({ strength: "", next: "", rows: model.rows.map((row) => ({ ...row, rating: "" })) });
  const replace = (value) => {
    const apply = () => {
      pending.current++;
      changed(false);
      setFiles([]);
      setLoadError(false);
      setImporting(false);
      setReview(false);
      setModel(value);
      focusCriterion.current = "title";
    };
    if (hasRubric || model.title.trim() || hasReview) {
      ask(
        tr("educator_hub.replace_rubric_note", "Replace this rubric and clear its feedback? Keep a copy first if you need it."),
        apply,
        tr("educator_hub.replace_draft", "Replace draft")
      );
    } else apply();
  };
  const readFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const token = ++pending.current;
    setFiles([]);
    setLoadError(false);
    setImporting(true);
    try {
      const options = file.size > 1024 * 1024 ? [] : _ehReadRubrics(await file.text());
      if (token !== pending.current) return;
      setFiles(options);
      setLoadError(!options.length);
    } catch (_) {
      if (token === pending.current) setLoadError(true);
    } finally {
      if (token === pending.current) setImporting(false);
    }
  };
  const criterionLabel = tr("educator_hub.criterion_name", "Criterion");
  return /* @__PURE__ */ React.createElement("div", { ref: editor }, /* @__PURE__ */ React.createElement("p", { className: "eh-note" }, tr("educator_hub.rubric_intro", "This draft is temporary. Start with a criterion or paste a rubric. Choose levels yourself when giving feedback. Leave out names and student work.")), /* @__PURE__ */ React.createElement("details", { className: "eh-paper", open: !!fastStart, "data-fast-rubric-box": "" }, /* @__PURE__ */ React.createElement("summary", null, tr("educator_hub.fast_rubric_heading", "Fast Rubric Builder \u2014 generate a standards-aligned draft table")), /* @__PURE__ */ React.createElement("div", { className: "eh-task-grid" }, /* @__PURE__ */ React.createElement("label", null, tr("educator_hub.fast_rubric_type", "Assignment type"), /* @__PURE__ */ React.createElement("select", { "data-fast-rubric-type": "", value: fastKind, onChange: (e) => setFastKind(e.target.value) }, /* @__PURE__ */ React.createElement("option", { value: "paragraph" }, tr("educator_hub.rubric_type_paragraph", "Paragraph / Essay")), /* @__PURE__ */ React.createElement("option", { value: "science" }, tr("educator_hub.rubric_type_science", "Science Explanation / Lab")), /* @__PURE__ */ React.createElement("option", { value: "math" }, tr("educator_hub.rubric_type_math", "Math Problem Solving")), /* @__PURE__ */ React.createElement("option", { value: "presentation" }, tr("educator_hub.rubric_type_presentation", "Oral Presentation / Project")), /* @__PURE__ */ React.createElement("option", { value: "reading" }, tr("educator_hub.rubric_type_reading", "Reading Response")))), /* @__PURE__ */ React.createElement("label", null, tr("educator_hub.grade_band", "Grade band"), /* @__PURE__ */ React.createElement("select", { "data-fast-rubric-band": "", value: fastBand, onChange: (e) => setFastBand(e.target.value) }, /* @__PURE__ */ React.createElement("option", { value: "K\u20132" }, "K\u20132"), /* @__PURE__ */ React.createElement("option", { value: "3\u20135" }, "3\u20135"), /* @__PURE__ */ React.createElement("option", { value: "6\u20138" }, "6\u20138"), /* @__PURE__ */ React.createElement("option", { value: "9\u201312" }, "9\u201312"))), /* @__PURE__ */ React.createElement("label", null, tr("educator_hub.fast_rubric_scale", "Performance scale"), /* @__PURE__ */ React.createElement("select", { "data-fast-rubric-scale": "", value: fastScale, onChange: (e) => setFastScale(e.target.value) }, /* @__PURE__ */ React.createElement("option", { value: "4" }, tr("educator_hub.scale_4", "4 levels (Starting \u2192 Exemplary)")), /* @__PURE__ */ React.createElement("option", { value: "3" }, tr("educator_hub.scale_3", "3 levels (Starting \u2192 Meets)"))))), /* @__PURE__ */ React.createElement("div", { className: "eh-row" }, /* @__PURE__ */ React.createElement("label", { className: "eh-grow" }, tr("educator_hub.fast_rubric_topic", "Topic or learning target"), /* @__PURE__ */ React.createElement(
    "input",
    {
      "data-fast-rubric-topic": "",
      autoComplete: "off",
      maxLength: 140,
      dir: "auto",
      value: fastTopic,
      placeholder: tr("educator_hub.fast_rubric_placeholder", "e.g. How habitats meet animal needs"),
      onChange: (e) => setFastTopic(e.target.value)
    }
  )), /* @__PURE__ */ React.createElement("button", { type: "button", className: "eh-action eh-main", "data-fast-rubric-generate": "", onClick: () => {
    const generated = _ehFastRubricBuild(fastKind, fastBand, fastTopic, fastScale);
    replace(generated);
  } }, tr("educator_hub.fast_rubric_btn", "Generate rubric draft")))), /* @__PURE__ */ React.createElement("div", { className: "eh-row eh-task-actions" }, /* @__PURE__ */ React.createElement("button", { type: "button", className: "eh-action", "data-task-example": "", onClick: () => replace(_ehExampleRubric(tr)) }, tr("educator_hub.task_example", "Try an example")), /* @__PURE__ */ React.createElement("button", { type: "button", className: "eh-action", "data-task-load": "", disabled: importing, onClick: () => input.current?.click() }, tr("educator_hub.open_rubric", "Open rubric file")), /* @__PURE__ */ React.createElement("input", { type: "file", ref: input, hidden: true, accept: ".json,application/json", "aria-label": tr("educator_hub.open_rubric", "Open rubric file"), onChange: readFile }), /* @__PURE__ */ React.createElement("button", { type: "button", className: "eh-action", "data-task-clear": "", onClick: () => replace(_ehBlankRubric()) }, tr("educator_hub.new_rubric", "New rubric"))), loadError && /* @__PURE__ */ React.createElement("p", { role: "alert" }, tr("educator_hub.rubric_import_error", "No usable rubric found. Choose an AlloFlow rubric or preset file under 1 MB. Your draft is unchanged.")), !!files.length && /* @__PURE__ */ React.createElement("div", { className: "eh-paper" }, /* @__PURE__ */ React.createElement("label", null, tr("educator_hub.choose_preset", "Choose a rubric from this file"), /* @__PURE__ */ React.createElement("select", { "data-task-choose": "", value: "", onChange: (e) => {
    if (e.target.value) replace(files[Number(e.target.value) - 1].model);
  } }, /* @__PURE__ */ React.createElement("option", { value: "" }, tr("educator_hub.choose_one", "Choose\u2026")), files.map((entry, i) => /* @__PURE__ */ React.createElement("option", { key: i, value: i + 1 }, entry.label))))), /* @__PURE__ */ React.createElement("div", { className: "eh-row eh-switch", role: "group", "aria-label": tr("educator_hub.rubric_title", "Rubrics") }, /* @__PURE__ */ React.createElement("button", { type: "button", className: "eh-action", "data-task-mode": "write", "aria-pressed": !review, onClick: () => setReview(false) }, tr("educator_hub.rubric_write", "Write criteria")), /* @__PURE__ */ React.createElement("button", { type: "button", className: "eh-action", "data-task-mode": "review", "aria-pressed": review, onClick: () => setReview(true) }, tr("educator_hub.rubric_review", "Give feedback"))), !review ? /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("div", { className: "eh-task-grid" }, /* @__PURE__ */ React.createElement("label", null, tr("educator_hub.rubric_name", "Rubric title"), /* @__PURE__ */ React.createElement("input", { "data-task-title": "", autoComplete: "off", maxLength: 140, value: model.title, dir: "auto", onChange: (e) => update({ title: e.target.value }) })), /* @__PURE__ */ React.createElement("label", null, tr("educator_hub.rubric_reference", "Task or existing rubric"), /* @__PURE__ */ React.createElement("textarea", { "data-rubric-reference": "", rows: 3, maxLength: 8e3, value: model.reference, dir: "auto", onChange: (e) => update({ reference: e.target.value }) }))), !!hasReview && /* @__PURE__ */ React.createElement("p", { className: "eh-note", role: "status" }, tr("educator_hub.review_again", "Feedback is still attached. Check it again after editing the task or clear it before reviewing new work.")), model.rows.map((row, i) => /* @__PURE__ */ React.createElement("fieldset", { className: "eh-paper", key: row.key }, /* @__PURE__ */ React.createElement("legend", null, tr("educator_hub.criterion_n", "Criterion {n}", { n: i + 1 })), /* @__PURE__ */ React.createElement("div", { className: "eh-row" }, /* @__PURE__ */ React.createElement("label", { className: "eh-grow" }, criterionLabel, /* @__PURE__ */ React.createElement(
    "input",
    {
      "data-criterion-name": row.key,
      autoComplete: "off",
      dir: "auto",
      maxLength: 140,
      value: row.criterion,
      onChange: (e) => edit(row, "criterion", e.target.value)
    }
  )), model.rows.length > 1 && /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "button",
      className: "eh-action",
      "data-task-remove": "",
      "aria-label": tr("educator_hub.remove_criterion", "Remove criterion {n}", { n: i + 1 }),
      onClick: () => {
        const remove = () => {
          const rest = model.rows.filter((item) => item !== row);
          focusCriterion.current = rest[Math.min(i, rest.length - 1)].key;
          update({ rows: rest });
        };
        if (hasWords(row)) ask(tr("educator_hub.criterion_confirm", "Remove this criterion and its feedback level?"), remove, tr("educator_hub.task_remove", "Remove"));
        else remove();
      }
    },
    tr("educator_hub.task_remove", "Remove")
  )), /* @__PURE__ */ React.createElement("div", { className: "eh-task-grid" }, levels.map((key) => /* @__PURE__ */ React.createElement("label", { key }, labels[key], /* @__PURE__ */ React.createElement("textarea", { "data-rubric-level": key, rows: 3, maxLength: 400, dir: "auto", value: row[key] || "", onChange: (e) => edit(row, key, e.target.value) })))))), model.rows.length < 8 && /* @__PURE__ */ React.createElement("button", { type: "button", className: "eh-action", "data-task-add": "", onClick: () => {
    const key = nextKey.current++;
    focusCriterion.current = key;
    update({ rows: model.rows.concat(_ehBlankCriterion(key)) });
  } }, tr("educator_hub.add_criterion", "+ Add criterion")), /* @__PURE__ */ React.createElement("p", { className: "eh-note" }, tr("educator_hub.rubric_scope", "The rubric file includes the task and criteria only. Reopen it here or use Import in the Inbox class rubric. Feedback stays separate.")), /* @__PURE__ */ React.createElement(
    EducatorOutput,
    {
      tr,
      title: tr("educator_hub.rubric_preview", "Rubric preview"),
      name: "rubric",
      text: rubric,
      html: rubricHtml,
      toolId,
      toolLabel,
      onRecordOutput,
      preset: () => _ehRubricFile(model, rubric, title)
    }
  ), typeof onInbox === "function" && rubric && /* @__PURE__ */ React.createElement("div", { className: "eh-paper" }, /* @__PURE__ */ React.createElement("h4", null, tr("educator_hub.rubric_class_use", "Use this rubric with submissions")), /* @__PURE__ */ React.createElement("p", null, tr("educator_hub.rubric_preview_privacy", "On a private screen, review the rubric text in Inbox before you apply it. Feedback stays here. No submissions are graded by this action.")), /* @__PURE__ */ React.createElement("button", { type: "button", className: "eh-action eh-main", "data-task-transfer": "", onClick: () => open(() => onInbox("rubric", rubric), true) }, tr("educator_hub.preview_class", "Review in Inbox"))), typeof onInbox === "function" && /* @__PURE__ */ React.createElement("details", { className: "eh-paper" }, /* @__PURE__ */ React.createElement("summary", null, tr("educator_hub.inbox_preset_help", "Import a saved rubric file instead")), /* @__PURE__ */ React.createElement("p", null, tr("educator_hub.inbox_preset_steps", "Save the rubric file first. On a private screen, open Class rubric, choose Import, then load the new preset. Check any existing examples before changing the class rubric. No feedback is transferred.")), /* @__PURE__ */ React.createElement("button", { type: "button", className: "eh-action", "data-task-open": "rubric", onClick: () => open(() => onInbox("rubric")) }, tr("educator_hub.open_class_rubric", "Open Class rubric in Inbox")))) : /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("h4", null, title), model.reference.trim() && /* @__PURE__ */ React.createElement("p", { className: "eh-document", dir: "auto" }, model.reference), /* @__PURE__ */ React.createElement("p", { className: "eh-note" }, filled.length ? tr("educator_hub.review_scope", "Choose a level only for what you observed. Unmarked criteria stay out of feedback. Editing a criterion clears its level.") : tr("educator_hub.review_empty", "Write criteria to choose levels, or use the two prompts below for open feedback.")), filled.map((row) => /* @__PURE__ */ React.createElement("div", { className: "eh-paper", key: row.key }, /* @__PURE__ */ React.createElement("label", null, rowName(row), /* @__PURE__ */ React.createElement("select", { "data-task-rating": row.key, value: row.rating, onChange: (e) => edit(row, "rating", e.target.value) }, /* @__PURE__ */ React.createElement("option", { value: "" }, tr("educator_hub.unobserved", "Not observed")), levels.map((key) => /* @__PURE__ */ React.createElement("option", { key, value: key }, labels[key])))), levels.some((k) => row[k].trim()) && /* @__PURE__ */ React.createElement("ul", null, levels.filter((k) => row[k].trim()).map((k) => /* @__PURE__ */ React.createElement("li", { key: k }, /* @__PURE__ */ React.createElement("strong", null, labels[k]), " \u2014 ", /* @__PURE__ */ React.createElement("bdi", null, row[k])))))), /* @__PURE__ */ React.createElement("div", { className: "eh-task-grid" }, [[strength, "strength"], [next, "next"]].map(([label, field]) => /* @__PURE__ */ React.createElement("label", { key: field }, label, /* @__PURE__ */ React.createElement("textarea", { rows: 3, "data-feedback": field, maxLength: 1200, dir: "auto", value: model[field], onChange: (e) => update({ [field]: e.target.value }) })))), /* @__PURE__ */ React.createElement(EducatorOutput, { tr, title: feedbackTitle, name: "feedback", text: feedback }), !!hasReview && /* @__PURE__ */ React.createElement("button", { type: "button", className: "eh-action", "data-task-reset-feedback": "", onClick: () => ask(tr("educator_hub.reset_feedback_note", "Clear the feedback and levels for a new review? The rubric will stay."), resetReview, tr("educator_hub.clear_feedback", "Clear feedback")) }, tr("educator_hub.clear_feedback", "Clear feedback"))));
}
const _EH_FAMILY_LANGS = {
  en: {
    name: "English",
    dir: "ltr",
    subject: {
      positive: "Positive update from class",
      checkin: "Quick check-in and ways we can support [Student]",
      event: "Invitation: upcoming class event / conference",
      support: "Partnering on learning supports for [Student]",
      celebration: "Celebrating [Student]\u2019s growth!"
    },
    greeting: "Hello [Family / Caregiver],",
    intro: {
      positive: "I wanted to share a bright moment from our classroom this week.",
      checkin: "I am reaching out to check in and partner with you on a helpful next step for [Student].",
      event: "We would love to connect with you at our upcoming class event or family conference.",
      support: "Thank you for partnering with us to help [Student] feel confident and supported in class.",
      celebration: "We are so proud to celebrate [Student]\u2019s hard work and progress!"
    },
    toneClose: {
      warm: "Please reply with any questions, ideas, or what works best at home. We are glad to partner with you!",
      brief: "Please let me know if you have any questions or a good time to connect.",
      formal: "Thank you for your continued partnership. Please contact me if you would like to schedule a follow-up conversation."
    },
    strengthLabel: "What went well",
    nextLabel: "Next step / how to connect",
    signoff: "Warm regards,",
    reviewNote: ""
  },
  es: {
    name: "Espa\xF1ol",
    dir: "ltr",
    subject: {
      positive: "Buenas noticias desde nuestra clase",
      checkin: "Comunicaci\xF3n breve para apoyar a [Estudiante]",
      event: "Invitaci\xF3n: pr\xF3ximo evento o reuni\xF3n familiar",
      support: "Colaboraci\xF3n sobre apoyos de aprendizaje para [Estudiante]",
      celebration: "\xA1Celebrando el progreso de [Estudiante]!"
    },
    greeting: "Hola, familia de [Estudiante]:",
    intro: {
      positive: "Quer\xEDa compartir un momento muy positivo de nuestra clase esta semana.",
      checkin: "Me comunico para conversar y colaborar juntos en un pr\xF3ximo paso \xFAtil para [Estudiante].",
      event: "Nos encantar\xEDa contar con su presencia en nuestro pr\xF3ximo evento de clase o reuni\xF3n familiar.",
      support: "Gracias por colaborar con nosotros para que [Estudiante] se sienta seguro y apoyado en clase.",
      celebration: "\xA1Estamos muy orgullosos de celebrar el esfuerzo y avance de [Estudiante]!"
    },
    toneClose: {
      warm: "Por favor, responda con cualquier pregunta o idea sobre lo que funciona mejor en casa. \xA1Gracias por trabajar juntos!",
      brief: "Av\xEDseme si tiene alguna pregunta o un buen horario para conversar.",
      formal: "Agradezco mucho su colaboraci\xF3n continua. Por favor, comun\xEDquese conmigo si desea programar una conversaci\xF3n."
    },
    strengthLabel: "Aspecto positivo",
    nextLabel: "Pr\xF3ximo paso / c\xF3mo comunicarse",
    signoff: "Con aprecio,",
    reviewNote: "Nota: borrador en espa\xF1ol preparado con plantilla. Verifique las notas personalizadas con un colega biling\xFCe si es necesario."
  },
  fr: {
    name: "Fran\xE7ais",
    dir: "ltr",
    subject: {
      positive: "Nouvelles positives de la classe",
      checkin: "Petit point pour accompagner [\xC9l\xE8ve]",
      event: "Invitation : prochain \xE9v\xE9nement ou rencontre familiale",
      support: "Partenariat pour les soutiens d\u2019apprentissage de [\xC9l\xE8ve]",
      celebration: "C\xE9l\xE9brons les progr\xE8s de [\xC9l\xE8ve] !"
    },
    greeting: "Bonjour \xE0 la famille de [\xC9l\xE8ve],",
    intro: {
      positive: "Je souhaitais partager un tr\xE8s beau moment v\xE9cu en classe cette semaine.",
      checkin: "Je vous \xE9cris pour faire le point et pr\xE9parer ensemble la prochaine \xE9tape pour [\xC9l\xE8ve].",
      event: "Nous serions ravis de vous accueillir lors de notre prochain \xE9v\xE9nement ou rencontre de famille.",
      support: "Merci de collaborer avec nous afin que [\xC9l\xE8ve] se sente en confiance et bien soutenu en classe.",
      celebration: "Nous sommes tr\xE8s fiers de c\xE9l\xE9brer les efforts et les progr\xE8s de [\xC9l\xE8ve] !"
    },
    toneClose: {
      warm: "N\u2019h\xE9sitez pas \xE0 r\xE9pondre avec vos questions ou ce qui fonctionne bien \xE0 la maison. Merci pour votre partenariat !",
      brief: "Merci de me faire savoir si vous avez des questions ou un moment qui vous convient.",
      formal: "Je vous remercie pour votre collaboration continue. N\u2019h\xE9sitez pas \xE0 me contacter pour planifier un \xE9change."
    },
    strengthLabel: "Point fort observ\xE9",
    nextLabel: "Prochaine \xE9tape",
    signoff: "Bien cordialement,",
    reviewNote: "Remarque : brouillon en fran\xE7ais pr\xE9par\xE9 \xE0 partir d\u2019un mod\xE8le. Relisez vos notes personnalis\xE9es avec un coll\xE8gue bilingue au besoin."
  },
  pt: {
    name: "Portugu\xEAs",
    dir: "ltr",
    subject: {
      positive: "Not\xEDcias positivas da nossa turma",
      checkin: "Contato r\xE1pido para apoiar [Estudante]",
      event: "Convite: pr\xF3ximo evento ou reuni\xE3o com fam\xEDlias",
      support: "Parceria nos apoios de aprendizagem de [Estudante]",
      celebration: "Celebrando o progresso de [Estudante]!"
    },
    greeting: "Ol\xE1, fam\xEDlia de [Estudante],",
    intro: {
      positive: "Gostaria de compartilhar um momento muito especial da nossa sala de aula esta semana.",
      checkin: "Entro em contato para conversar e planejar juntos um pr\xF3ximo passo \xFAtil para [Estudante].",
      event: "Gostar\xEDamos muito de encontrar voc\xEA no nosso pr\xF3ximo evento da turma ou reuni\xE3o familiar.",
      support: "Obrigado pela parceria para ajudar [Estudante] a se sentir confiante e apoiado na escola.",
      celebration: "Estamos muito orgulhosos de celebrar o esfor\xE7o e a evolu\xE7\xE3o de [Estudante]!"
    },
    toneClose: {
      warm: "Fique \xE0 vontade para responder com d\xFAvidas ou contar o que funciona melhor em casa. Obrigado pela parceria!",
      brief: "Avise se tiver alguma d\xFAvida ou um bom hor\xE1rio para conversarmos.",
      formal: "Agrade\xE7o sua parceria cont\xEDnua. Por favor, entre em contato caso deseje agendar uma conversa."
    },
    strengthLabel: "Destaque positivo",
    nextLabel: "Pr\xF3ximo passo",
    signoff: "Atenciosamente,",
    reviewNote: "Observa\xE7\xE3o: rascunho em portugu\xEAs criado por modelo. Revise as notas personalizadas com um colega bil\xEDngue quando necess\xE1rio."
  },
  ar: {
    name: "\u0627\u0644\u0639\u0631\u0628\u064A\u0629",
    dir: "rtl",
    subject: {
      positive: "\u0631\u0633\u0627\u0644\u0629 \u0625\u064A\u062C\u0627\u0628\u064A\u0629 \u0645\u0646 \u0627\u0644\u0635\u0641 \u0627\u0644\u062F\u0631\u0627\u0633\u064A",
      checkin: "\u062A\u0648\u0627\u0635\u0644 \u0633\u0631\u064A\u0639 \u0644\u062F\u0639\u0645 [\u0627\u0644\u0637\u0627\u0644\u0628/\u0629]",
      event: "\u062F\u0639\u0648\u0629: \u0641\u0639\u0627\u0644\u064A\u0629 \u0635\u0641\u0651\u064A\u0629 \u0623\u0648 \u0644\u0642\u0627\u0621 \u0623\u0648\u0644\u064A\u0627\u0621 \u0627\u0644\u0623\u0645\u0648\u0631 \u0627\u0644\u0642\u0627\u062F\u0645",
      support: "\u0627\u0644\u062A\u0639\u0627\u0648\u0646 \u062D\u0648\u0644 \u0648\u0633\u0627\u0626\u0644 \u0627\u0644\u062F\u0639\u0645 \u0627\u0644\u062A\u0639\u0644\u064A\u0645\u064A \u0644\u0640 [\u0627\u0644\u0637\u0627\u0644\u0628/\u0629]",
      celebration: "\u0646\u062D\u062A\u0641\u0644 \u0628\u062A\u0642\u062F\u0651\u0645 [\u0627\u0644\u0637\u0627\u0644\u0628/\u0629]!"
    },
    greeting: "\u0645\u0631\u062D\u0628\u064B\u0627 \u0628\u0623\u0633\u0631\u0629 [\u0627\u0644\u0637\u0627\u0644\u0628/\u0629] \u0627\u0644\u0643\u0631\u064A\u0645\u0629\u060C",
    intro: {
      positive: "\u0623\u0631\u062F\u062A \u0623\u0646 \u0623\u0634\u0627\u0631\u0643\u0643\u0645 \u0644\u062D\u0638\u0629 \u062C\u0645\u064A\u0644\u0629 \u0648\u0625\u064A\u062C\u0627\u0628\u064A\u0629 \u0645\u0646 \u0635\u0641\u0651\u0646\u0627 \u0627\u0644\u062F\u0631\u0627\u0633\u064A \u0647\u0630\u0627 \u0627\u0644\u0623\u0633\u0628\u0648\u0639.",
      checkin: "\u0623\u062A\u0648\u0627\u0635\u0644 \u0645\u0639\u0643\u0645 \u0644\u0644\u0627\u0637\u0645\u0626\u0646\u0627\u0646 \u0648\u0627\u0644\u062A\u0639\u0627\u0648\u0646 \u0645\u0639\u064B\u0627 \u0639\u0644\u0649 \u062E\u0637\u0648\u0629 \u062A\u0627\u0644\u064A\u0629 \u0645\u0641\u064A\u062F\u0629 \u0644\u0640 [\u0627\u0644\u0637\u0627\u0644\u0628/\u0629].",
      event: "\u064A\u0633\u0639\u062F\u0646\u0627 \u062C\u062F\u064B\u0627 \u0644\u0642\u0627\u0624\u0643\u0645 \u0641\u064A \u0627\u0644\u0641\u0639\u0627\u0644\u064A\u0629 \u0627\u0644\u0635\u0641\u0651\u064A\u0629 \u0627\u0644\u0642\u0627\u062F\u0645\u0629 \u0623\u0648 \u0627\u062C\u062A\u0645\u0627\u0639 \u0623\u0648\u0644\u064A\u0627\u0621 \u0627\u0644\u0623\u0645\u0648\u0631.",
      support: "\u0634\u0643\u0631\u064B\u0627 \u0644\u062A\u0639\u0627\u0648\u0646\u0643\u0645 \u0645\u0639\u0646\u0627 \u0644\u0645\u0633\u0627\u0639\u062F\u0629 [\u0627\u0644\u0637\u0627\u0644\u0628/\u0629] \u0639\u0644\u0649 \u0627\u0644\u0634\u0639\u0648\u0631 \u0628\u0627\u0644\u062B\u0642\u0629 \u0648\u0627\u0644\u062F\u0639\u0645 \u0641\u064A \u0627\u0644\u0635\u0641.",
      celebration: "\u0646\u062D\u0646 \u0641\u062E\u0648\u0631\u0648\u0646 \u062C\u062F\u064B\u0627 \u0628\u0627\u0644\u0627\u062D\u062A\u0641\u0627\u0644 \u0628\u062C\u0647\u062F [\u0627\u0644\u0637\u0627\u0644\u0628/\u0629] \u0648\u062A\u0642\u062F\u0651\u0645\u0647 \u0627\u0644\u0645\u0644\u062D\u0648\u0638!"
    },
    toneClose: {
      warm: "\u064A\u0631\u062C\u0649 \u0627\u0644\u0631\u062F \u0628\u0623\u064A \u0623\u0633\u0626\u0644\u0629 \u0623\u0648 \u0623\u0641\u0643\u0627\u0631 \u062D\u0648\u0644 \u0645\u0627 \u064A\u0633\u0627\u0639\u062F \u0641\u064A \u0627\u0644\u0645\u0646\u0632\u0644. \u064A\u0633\u0639\u062F\u0646\u0627 \u062F\u0627\u0626\u0645\u064B\u0627 \u0627\u0644\u062A\u0639\u0627\u0648\u0646 \u0645\u0639\u0643\u0645!",
      brief: "\u0623\u062E\u0628\u0631\u0648\u0646\u064A \u0625\u0646 \u0643\u0627\u0646\u062A \u0644\u062F\u064A\u0643\u0645 \u0623\u064A \u0623\u0633\u0626\u0644\u0629 \u0623\u0648 \u0648\u0642\u062A \u0645\u0646\u0627\u0633\u0628 \u0644\u0644\u062A\u0648\u0627\u0635\u0644.",
      formal: "\u0634\u0643\u0631\u064B\u0627 \u0644\u062A\u0639\u0627\u0648\u0646\u0643\u0645 \u0627\u0644\u0645\u0633\u062A\u0645\u0631. \u064A\u0631\u062C\u0649 \u0627\u0644\u062A\u0648\u0627\u0635\u0644 \u0645\u0639\u064A \u0625\u0630\u0627 \u0631\u063A\u0628\u062A\u0645 \u0641\u064A \u062A\u062D\u062F\u064A\u062F \u0645\u0648\u0639\u062F \u0644\u0644\u0645\u062A\u0627\u0628\u0639\u0629."
    },
    strengthLabel: "\u0646\u0642\u0637\u0629 \u0642\u0648\u0651\u0629 \u0645\u0645\u064A\u0651\u0632\u0629",
    nextLabel: "\u0627\u0644\u062E\u0637\u0648\u0629 \u0627\u0644\u062A\u0627\u0644\u064A\u0629 / \u0627\u0644\u062A\u0648\u0627\u0635\u0644",
    signoff: "\u0645\u0639 \u062E\u0627\u0644\u0635 \u0627\u0644\u062A\u062D\u064A\u0629\u060C",
    reviewNote: "\u0645\u0644\u0627\u062D\u0638\u0629: \u0645\u0633\u0648\u0651\u062F\u0629 \u0639\u0631\u0628\u064A\u0629 \u0645\u0639\u062F\u0651\u0629 \u0628\u0642\u0627\u0644\u0628. \u064A\u0631\u062C\u0649 \u0645\u0631\u0627\u062C\u0639\u0629 \u0627\u0644\u0645\u0644\u0627\u062D\u0638\u0627\u062A \u0627\u0644\u0645\u062E\u0635\u0651\u0635\u0629 \u0645\u0639 \u0632\u0645\u064A\u0644 \u062B\u0646\u0627\u0626\u064A \u0627\u0644\u0644\u063A\u0629 \u0639\u0646\u062F \u0627\u0644\u062D\u0627\u062C\u0629."
  },
  so: {
    name: "Soomaali",
    dir: "ltr",
    subject: {
      positive: "War wanaagsan oo ka yimid fasalka",
      checkin: "La-xiriir kooban oo lagu taageerayo [Ardayga]",
      event: "Martiqaad: munaasabadda fasalka ama kulanka waalidka",
      support: "Wada-shaqayn ku saabsan taageerada waxbarasho ee [Ardayga]",
      celebration: "U dabaaldegidda horumarka [Ardayga]!"
    },
    greeting: "Salaan qoyska [Ardayga],",
    intro: {
      positive: "Waxaan jeclaa inaan idinla wadaago waqti aad u wanaagsan oo fasalkeenna ka dhacay usbuucan.",
      checkin: "Waxaan idinla soo xiriirayaa si aan uga wada tashanno tallaabada xigta ee caawinaysa [Ardayga].",
      event: "Waxaan aad ugu farxi lahayn inaan idinku aragno kulanka waalidka ama munaasabadda soo socota.",
      support: "Waad ku mahadsan tihiin wada-shaqayntiina si [Ardayga] uu ugu dareemo kalsooni iyo taageero fasalka.",
      celebration: "Waxaan aad ugu faanaynaa dedaalka iyo horumarka uu sameeyay [Ardayga]!"
    },
    toneClose: {
      warm: "Fadlan soo jawaab haddii aad qabto su\u2019aalo ama waxa guriga ku shaqeeya. Waad ku mahadsan tihiin wada-shaqaynta!",
      brief: "Fadlan ila soo socodsii haddii aad qabto su\u2019aal ama waqti ku habboon oo aan ku hadalno.",
      formal: "Waad ku mahadsan tihiin wada-shaqayntiina joogtada ah. Fadlan ila soo xiriir haddii aad jeclaan lahayd kulan."
    },
    strengthLabel: "Waxa si fiican u dhacay",
    nextLabel: "Tallaabada xigta",
    signoff: "Mahadsanid,",
    reviewNote: "Fiiro gaar ah: qabyo-qoraal Soomaali ah oo qaab-dhismeed leh. Hubi qoraallada gaarka ah iyadoo lala kaashanayo qof laba-luqadle ah haddii loo baahdo."
  }
};
function EducatorFamilyEmail({ tr, changed, onComms, onBridge, open, toolId = "family-email", toolLabel = "Parent / Family Email Composer", onRecordOutput = null }) {
  const [purpose, setPurpose] = React.useState("positive");
  const [tone, setTone] = React.useState("warm");
  const [lang, setLang] = React.useState("es");
  const [bilingual, setBilingual] = React.useState(true);
  const [course, setCourse] = React.useState("");
  const [strength, setStrength] = React.useState("");
  const [nextStep, setNextStep] = React.useState("");
  const [sender, setSender] = React.useState("");
  const buildOne = (code) => {
    const t = _EH_FAMILY_LANGS[code] || _EH_FAMILY_LANGS.en;
    const subj = t.subject[purpose] + (course.trim() ? " \u2014 " + course.trim() : "");
    const lines = [
      `${code === "ar" ? "\u0627\u0644\u0645\u0648\u0636\u0648\u0639" : code === "es" ? "Asunto" : code === "fr" ? "Objet" : code === "pt" ? "Assunto" : code === "so" ? "Mawduuca" : "Subject"}: ${subj}`,
      "",
      t.greeting,
      "",
      t.intro[purpose],
      strength.trim() ? `${t.strengthLabel}: ${strength.trim()}` : "",
      nextStep.trim() ? `${t.nextLabel}: ${nextStep.trim()}` : "",
      t.toneClose[tone],
      "",
      t.signoff,
      sender.trim() || "[Teacher Name]",
      t.reviewNote ? "\n[" + t.reviewNote + "]" : ""
    ].filter((v, i, arr) => v !== "" || i > 0 && arr[i - 1] !== "");
    return { code, dir: t.dir, name: t.name, text: lines.join("\n") };
  };
  const hasContent = Boolean(course.trim() || strength.trim() || nextStep.trim() || sender.trim());
  const parts = hasContent ? lang !== "en" && bilingual ? [buildOne(lang), buildOne("en")] : [buildOne(lang)] : [];
  const combinedText = parts.map((p) => (parts.length > 1 ? `=== ${p.name} ===

` : "") + p.text).join("\n\n---\n\n");
  const combinedHtml = parts.length ? '<div style="font-family:Arial,Helvetica,sans-serif;font-size:11pt;line-height:1.5;color:#111827">' + parts.map((p) => `<div lang="${p.code}" dir="${p.dir}" style="margin-bottom:16px">${parts.length > 1 ? `<h3 style="margin:0 0 6px">${_ehEscapeHtml(p.name)}</h3>` : ""}<p style="white-space:pre-wrap;margin:0">${_ehEscapeHtml(p.text)}</p></div>`).join('<hr style="border:none;border-top:1px solid #cbd5e1;margin:12px 0">') + "</div>" : "";
  const loadExample = () => {
    changed(true);
    setPurpose("positive");
    setTone("warm");
    setCourse("Grade 3 Science");
    setStrength("[Student] explained how magnets attract and repel using clear diagrams during group lab.");
    setNextStep("Ask [Student] to point out one magnet at home this week. Reply anytime with questions.");
    setSender("Ms. Rivera");
  };
  const clearAll = () => {
    changed(false);
    setCourse("");
    setStrength("");
    setNextStep("");
    setSender("");
  };
  return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("p", { className: "eh-note eh-caution" }, tr("educator_hub.family_email_privacy", "This draft is temporary. Use placeholders like [Student] and add real names only in your school email app outside AlloFlow.")), /* @__PURE__ */ React.createElement("div", { className: "eh-row eh-task-actions" }, /* @__PURE__ */ React.createElement("button", { type: "button", className: "eh-action", "data-task-example": "", onClick: loadExample }, tr("educator_hub.task_example", "Try an example")), /* @__PURE__ */ React.createElement("button", { type: "button", className: "eh-action", "data-task-clear": "", onClick: clearAll }, tr("educator_hub.iep_blank", "Start blank"))), /* @__PURE__ */ React.createElement("div", { className: "eh-task-grid" }, /* @__PURE__ */ React.createElement("label", null, tr("educator_hub.email_purpose", "Message purpose"), /* @__PURE__ */ React.createElement("select", { "data-email-field": "purpose", value: purpose, onChange: (e) => {
    changed();
    setPurpose(e.target.value);
  } }, /* @__PURE__ */ React.createElement("option", { value: "positive" }, tr("educator_hub.email_purpose_positive", "Positive update")), /* @__PURE__ */ React.createElement("option", { value: "checkin" }, tr("educator_hub.email_purpose_checkin", "Check-in / missing work")), /* @__PURE__ */ React.createElement("option", { value: "event" }, tr("educator_hub.email_purpose_event", "Conference / event invite")), /* @__PURE__ */ React.createElement("option", { value: "support" }, tr("educator_hub.email_purpose_support", "Learning support check-in")), /* @__PURE__ */ React.createElement("option", { value: "celebration" }, tr("educator_hub.email_purpose_celebration", "Celebration of growth")))), /* @__PURE__ */ React.createElement("label", null, tr("educator_hub.email_tone", "Tone"), /* @__PURE__ */ React.createElement("select", { "data-email-field": "tone", value: tone, onChange: (e) => {
    changed();
    setTone(e.target.value);
  } }, /* @__PURE__ */ React.createElement("option", { value: "warm" }, tr("educator_hub.tone_warm", "Warm & collaborative")), /* @__PURE__ */ React.createElement("option", { value: "brief" }, tr("educator_hub.tone_brief", "Brief & clear")), /* @__PURE__ */ React.createElement("option", { value: "formal" }, tr("educator_hub.tone_formal", "Formal")))), /* @__PURE__ */ React.createElement("label", null, tr("educator_hub.email_language", "Family home language"), /* @__PURE__ */ React.createElement("select", { "data-email-field": "lang", value: lang, onChange: (e) => {
    changed();
    setLang(e.target.value);
  } }, Object.entries(_EH_FAMILY_LANGS).map(([code, meta]) => /* @__PURE__ */ React.createElement("option", { key: code, value: code }, meta.name, " (", code, ")"))))), lang !== "en" && /* @__PURE__ */ React.createElement("label", { className: "eh-check-row" }, /* @__PURE__ */ React.createElement("input", { type: "checkbox", "data-email-field": "bilingual", checked: bilingual, onChange: (e) => {
    changed();
    setBilingual(e.target.checked);
  } }), /* @__PURE__ */ React.createElement("span", null, tr("educator_hub.email_bilingual", "Include English alongside the family language draft"))), /* @__PURE__ */ React.createElement("div", { className: "eh-task-grid eh-two" }, /* @__PURE__ */ React.createElement("label", null, tr("educator_hub.email_course", "Class or grade"), /* @__PURE__ */ React.createElement(
    "input",
    {
      "data-email-field": "course",
      autoComplete: "off",
      maxLength: 120,
      dir: "auto",
      value: course,
      placeholder: tr("educator_hub.ph_course", "e.g. Grade 4 Math"),
      onChange: (e) => {
        changed();
        setCourse(e.target.value);
      }
    }
  )), /* @__PURE__ */ React.createElement("label", null, tr("educator_hub.email_sender", "Your sign-off name"), /* @__PURE__ */ React.createElement(
    "input",
    {
      "data-email-field": "sender",
      autoComplete: "off",
      maxLength: 80,
      dir: "auto",
      value: sender,
      placeholder: tr("educator_hub.ph_sender", "e.g. Mr. Alvarez"),
      onChange: (e) => {
        changed();
        setSender(e.target.value);
      }
    }
  ))), /* @__PURE__ */ React.createElement("div", { className: "eh-task-grid eh-two" }, /* @__PURE__ */ React.createElement("label", null, tr("educator_hub.email_strength", "Strength or bright spot (de-identified)"), /* @__PURE__ */ React.createElement(
    "textarea",
    {
      "data-email-field": "strength",
      rows: 3,
      maxLength: 600,
      dir: "auto",
      value: strength,
      placeholder: tr("educator_hub.ph_student_note", "e.g. [Student] contributed thoughtful ideas during our partner discussion."),
      onChange: (e) => {
        changed();
        setStrength(e.target.value);
      }
    }
  )), /* @__PURE__ */ React.createElement("label", null, tr("educator_hub.email_next", "Main update or next step"), /* @__PURE__ */ React.createElement(
    "textarea",
    {
      "data-email-field": "nextStep",
      rows: 3,
      maxLength: 600,
      dir: "auto",
      value: nextStep,
      placeholder: tr("educator_hub.ph_family_action", "e.g. Please sign and return the reading log by Friday, or let me know if you prefer a phone call."),
      onChange: (e) => {
        changed();
        setNextStep(e.target.value);
      }
    }
  ))), /* @__PURE__ */ React.createElement(EducatorOutput, { tr, title: tr("educator_hub.email_preview", "Family email draft"), name: "family-email-draft", text: combinedText, html: combinedHtml, toolId, toolLabel, onRecordOutput }), (typeof onComms === "function" || typeof onBridge === "function") && /* @__PURE__ */ React.createElement("div", { className: "eh-row" }, typeof onComms === "function" && /* @__PURE__ */ React.createElement("button", { type: "button", className: "eh-action", "data-task-open": "comms", onClick: () => open(onComms) }, tr("educator_hub.open_comms_studio", "Open Communications Studio")), typeof onBridge === "function" && /* @__PURE__ */ React.createElement("button", { type: "button", className: "eh-action", "data-task-open": "bridge", onClick: () => open(onBridge) }, tr("educator_hub.open_family_bridge", "Open Family Bridge"))));
}
const _EH_ACCOM_BANK = {
  reading: {
    label: "Reading & decoding",
    presentation: "Provide audio read-aloud with synchronized word highlighting, enlarged spacing, and pre-taught key vocabulary.",
    response: "Allow oral or sketched comprehension checks instead of relying solely on cold timed reading.",
    setting: "Offer a quiet reading corner or headphones for on-device speech playback.",
    timing: "Provide extended reading time and chunk long passages into short numbered sections.",
    tool: "Text Adaptation + Reading Supports + AlloPedia audio mode"
  },
  writing: {
    label: "Written expression",
    presentation: "Supply a clear model example, visual graphic organizer, and word bank before drafting.",
    response: "Offer sentence frames, speech-to-text dictation, or choice of labeled diagram + short caption.",
    setting: "Seat near posted anchor charts or provide a personal desktop reference strip.",
    timing: "Break writing tasks into separate brainstorm, draft, and edit checkpoints.",
    tool: "Sentence Frames + Whiteboard Graphic Organizer + Lesson Directions"
  },
  attention: {
    label: "Attention & executive function",
    presentation: "Give one-to-two-step written and visual directions with bold action verbs.",
    response: "Use a visible checklist so the learner checks off each completed part.",
    setting: "Preferential seating away from high-traffic doorways with an optional calm reset spot.",
    timing: "Build in predictable visual timers and brief movement or stretch breaks.",
    tool: "Symbol Studio visual schedules + Study Timer + Lesson Directions"
  },
  processing: {
    label: "Processing speed & pacing",
    presentation: "Preview upcoming topics and highlight only essential problems rather than dense pages.",
    response: "Assess mastery on a focused subset of representative items rather than sheer volume.",
    setting: "Allow extra wait time (5\u201310 seconds) after questions before calling for responses.",
    timing: "Provide 1.5x time on quizzes and pause-and-check intervals during direct instruction.",
    tool: "Teaching Workspace paced prompts + Reading Ruler"
  },
  sensory: {
    label: "Visual & sensory access",
    presentation: "Use high-contrast clean layouts, sans-serif fonts, generous line height, and alt text on every visual.",
    response: "Allow dark/warm reading themes, zoom up to 200%, and keyboard-accessible controls.",
    setting: "Reduce glare and visual clutter; offer noise-reducing headphones during independent work.",
    timing: "Allow brief visual rest breaks during extended screen tasks.",
    tool: "Reading & Display Settings + PDF Accessibility + Accessibility Lab"
  },
  math: {
    label: "Math representation & computation",
    presentation: "Pair word problems with concrete/visual models, color-coded steps, and worked examples.",
    response: "Permit graph paper, reference charts, manipulatives, or calculator checks when computation is not the target skill.",
    setting: "Provide clean workspace space for sketching bar models or number lines.",
    timing: "Focus on accuracy on core practice items before timed fluency checks.",
    tool: "Visual Math manipulatives + Whiteboard + Assessment Center CBM probes"
  },
  multilingual: {
    label: "Multilingual / English learner access",
    presentation: "Offer side-by-side home-language support, picture-supported glossaries, and plain-language directions.",
    response: "Allow bilingual brainstorming, sentence starters, and oral rehearsal with a partner before writing.",
    setting: "Pair strategically with supportive peers and display cognates and visual anchors.",
    timing: "Provide additional processing time for academic vocabulary in English.",
    tool: "Family Bridge bilingual delivery + AlloPedia 6-language explorer"
  },
  testing: {
    label: "Quizzes & assessments",
    presentation: "Read directions aloud, simplify non-target wording, and format one question per visual block.",
    response: "Allow pointing, circling, typing, or dictating responses without penalizing spelling when measuring content.",
    setting: "Offer small-group or low-distraction testing space.",
    timing: "Provide extended time and flexible breaks between assessment sections.",
    tool: "Teaching Workspace paper/digital exit checks + Rubrics"
  }
};
function EducatorAccommodations504({ tr, changed, onOpenIep, toolId = "accommodations-504", toolLabel = "504 & IEP Accommodation Suggester", onRecordOutput = null }) {
  const [selected, setSelected] = React.useState([]);
  const [setting, setSetting] = React.useState("All classroom routines");
  const [band, setBand] = React.useState("3\u20135");
  const [taskNote, setTaskNote] = React.useState("");
  const toggle = (key) => {
    changed(true);
    setSelected((prev) => prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]);
  };
  const items = selected.map((k) => _EH_ACCOM_BANK[k]).filter(Boolean);
  const text = items.length ? [
    `504 & IEP Accommodation Plan Draft (${band} \xB7 ${setting})`,
    "Planning draft for team discussion only. Does not replace an official 504 plan or IEP determination.",
    taskNote.trim() ? "Task context: " + taskNote.trim() : "",
    "Presentation accommodations\n" + items.map((i) => "- [" + i.label + "] " + i.presentation).join("\n"),
    "Response accommodations\n" + items.map((i) => "- [" + i.label + "] " + i.response).join("\n"),
    "Setting accommodations\n" + items.map((i) => "- [" + i.label + "] " + i.setting).join("\n"),
    "Timing & scheduling accommodations\n" + items.map((i) => "- [" + i.label + "] " + i.timing).join("\n"),
    "Paired AlloFlow UDL tools\n" + items.map((i) => "- " + i.label + ": " + i.tool).join("\n"),
    "Team review prompt\nWhich support increased independent access most during the past two weeks, and what should we keep or adjust?"
  ].filter(Boolean).join("\n\n") : "";
  return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("p", { className: "eh-note eh-caution" }, tr("educator_hub.accom_privacy", "Planning draft for team discussion only. Use de-identified classroom needs \u2014 no student names, IDs, or confidential records.")), /* @__PURE__ */ React.createElement("div", { className: "eh-row eh-task-actions" }, /* @__PURE__ */ React.createElement("button", { type: "button", className: "eh-action", "data-task-example": "", onClick: () => {
    changed(true);
    setSelected(["reading", "attention", "multilingual"]);
    setSetting("Independent practice");
    setBand("3\u20135");
    setTaskNote("Reading a 3-paragraph nonfiction science article and answering two evidence questions.");
  } }, tr("educator_hub.task_example", "Try an example")), /* @__PURE__ */ React.createElement("button", { type: "button", className: "eh-action", "data-task-clear": "", onClick: () => {
    changed(false);
    setSelected([]);
    setTaskNote("");
  } }, tr("educator_hub.iep_blank", "Start blank"))), /* @__PURE__ */ React.createElement("fieldset", { className: "eh-paper" }, /* @__PURE__ */ React.createElement("legend", null, tr("educator_hub.accom_barriers", "Select learner access barriers to support")), /* @__PURE__ */ React.createElement("div", { className: "eh-chip-grid" }, Object.entries(_EH_ACCOM_BANK).map(([key, item]) => /* @__PURE__ */ React.createElement("label", { key, className: "eh-check-card" }, /* @__PURE__ */ React.createElement("input", { type: "checkbox", "data-accom-barrier": key, checked: selected.includes(key), onChange: () => toggle(key) }), /* @__PURE__ */ React.createElement("span", null, item.label))))), /* @__PURE__ */ React.createElement("div", { className: "eh-task-grid eh-two" }, /* @__PURE__ */ React.createElement("label", null, tr("educator_hub.accom_setting", "Instructional setting"), /* @__PURE__ */ React.createElement("select", { "data-accom-field": "setting", value: setting, onChange: (e) => {
    changed();
    setSetting(e.target.value);
  } }, /* @__PURE__ */ React.createElement("option", { value: "All classroom routines" }, "All classroom routines"), /* @__PURE__ */ React.createElement("option", { value: "Whole-class instruction" }, "Whole-class instruction"), /* @__PURE__ */ React.createElement("option", { value: "Independent practice" }, "Independent practice"), /* @__PURE__ */ React.createElement("option", { value: "Quizzes & assessments" }, "Quizzes & assessments"), /* @__PURE__ */ React.createElement("option", { value: "Chromebook / digital tasks" }, "Chromebook / digital tasks"))), /* @__PURE__ */ React.createElement("label", null, tr("educator_hub.grade_band", "Grade band"), /* @__PURE__ */ React.createElement("select", { "data-accom-field": "band", value: band, onChange: (e) => {
    changed();
    setBand(e.target.value);
  } }, /* @__PURE__ */ React.createElement("option", { value: "K\u20132" }, "K\u20132"), /* @__PURE__ */ React.createElement("option", { value: "3\u20135" }, "3\u20135"), /* @__PURE__ */ React.createElement("option", { value: "6\u20138" }, "6\u20138"), /* @__PURE__ */ React.createElement("option", { value: "9\u201312" }, "9\u201312")))), /* @__PURE__ */ React.createElement("label", null, tr("educator_hub.accom_context", "Classroom task context (optional, de-identified)"), /* @__PURE__ */ React.createElement(
    "textarea",
    {
      "data-accom-field": "context",
      rows: 2,
      maxLength: 500,
      dir: "auto",
      value: taskNote,
      placeholder: tr("educator_hub.ph_lesson_topic", "e.g. Multi-step fractions practice and exit check"),
      onChange: (e) => {
        changed();
        setTaskNote(e.target.value);
      }
    }
  )), /* @__PURE__ */ React.createElement(EducatorOutput, { tr, title: tr("educator_hub.accom_preview", "504 & IEP Accommodation Plan"), name: "504-iep-accommodations", text, toolId, toolLabel, onRecordOutput }), typeof onOpenIep === "function" && /* @__PURE__ */ React.createElement("button", { type: "button", className: "eh-action", "data-task-open": "iep-planning", onClick: onOpenIep }, tr("educator_hub.open_iep_planner", "Continue in IEP planning")));
}
const _EH_QUIZ_STOPWORDS = /* @__PURE__ */ new Set(["about", "after", "again", "because", "before", "between", "could", "every", "first", "found", "from", "great", "have", "into", "just", "large", "many", "more", "most", "other", "over", "should", "small", "some", "such", "than", "that", "their", "them", "then", "there", "these", "they", "this", "through", "under", "very", "water", "were", "what", "when", "where", "which", "while", "with", "would", "your"]);
function _ehBuildTranscriptQuiz(title, transcript, count, format, band, includeSupport) {
  const raw = String(transcript || "").replace(/\s+/g, " ").trim();
  if (!raw) return "";
  const sentences = (raw.match(/[^.!?]+[.!?]+/g) || [raw]).map((s) => s.trim()).filter((s) => s.split(/\s+/).length >= 5);
  const pool = sentences.length ? sentences : [raw];
  const terms = [];
  const seenTerms = /* @__PURE__ */ new Set();
  for (const s of pool) {
    const words = s.match(/[A-Za-z][A-Za-z-]{4,}/g) || [];
    for (const w of words) {
      const lower = w.toLowerCase();
      if (_EH_QUIZ_STOPWORDS.has(lower) || seenTerms.has(lower)) continue;
      seenTerms.add(lower);
      terms.push({ word: w, sentence: s });
    }
  }
  const total = Math.max(1, Math.min(Number(count) || 5, Math.max(pool.length, 3)));
  const distractors = ["A step that happens in the opposite direction", "An unrelated detail not mentioned in the video", "A result that occurs without any energy or change", "A rule that only applies outside this topic"];
  const questions = [];
  const answers = [];
  for (let i = 0; i < total; i++) {
    const sent = pool[i % pool.length];
    const useMc = format === "mc" || format === "mixed" && i % 2 === 0;
    const termHit = terms[i];
    if (useMc && termHit) {
      const cloze = termHit.sentence.replace(new RegExp("\\b" + termHit.word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b"), "________");
      const altWords = terms.filter((t) => t.word.toLowerCase() !== termHit.word.toLowerCase()).slice(0, 3).map((t) => t.word);
      while (altWords.length < 3) altWords.push(["energy", "pattern", "system", "habitat"][altWords.length]);
      const correctPos = i % 4;
      const choices = altWords.slice(0, 3);
      choices.splice(correctPos, 0, termHit.word);
      const letter = ["A", "B", "C", "D"][correctPos];
      questions.push(`${i + 1}. Based on the transcript, which term best completes this idea?
"${cloze}"
` + choices.map((c, idx) => `   ${["A", "B", "C", "D"][idx]}) ${c}`).join("\n"));
      answers.push(`${i + 1}. ${letter}) ${termHit.word} \u2014 Evidence: "${termHit.sentence}"`);
    } else if (useMc) {
      const correctPos = i % 4;
      const choices = distractors.slice(0, 3);
      choices.splice(correctPos, 0, sent);
      const letter = ["A", "B", "C", "D"][correctPos];
      questions.push(`${i + 1}. Which statement accurately matches the video transcript?
` + choices.map((c, idx) => `   ${["A", "B", "C", "D"][idx]}) ${c}`).join("\n"));
      answers.push(`${i + 1}. ${letter}) ${sent}`);
    } else {
      const focus = termHit ? termHit.word : "the main idea";
      questions.push(`${i + 1}. In your own words, explain how "${focus}" works based on the video.` + (includeSupport ? `
   Sentence starter: "According to the video, ${focus} helps explain..."` : ""));
      answers.push(`${i + 1}. Look for a student explanation grounded in: "${sent}"`);
    }
  }
  const heading = (title || "").trim() || "Video Transcript Check";
  return [
    `${heading} \u2014 Quiz (${band})`,
    "Student Questions",
    questions.join("\n\n"),
    includeSupport ? "UDL Support Note\nStudents may respond in writing, with a labeled sketch, or orally using the sentence starters above." : "",
    "Teacher Answer Key (Review before distributing)",
    answers.join("\n")
  ].filter(Boolean).join("\n\n");
}
function EducatorTranscriptQuiz({ tr, changed, toolId = "transcript-quiz", toolLabel = "Video / Transcript \u2192 Quiz Builder", onRecordOutput = null }) {
  const [title, setTitle] = React.useState("");
  const [band, setBand] = React.useState("3\u20135");
  const [count, setCount] = React.useState("5");
  const [format, setFormat] = React.useState("mixed");
  const [includeSupport, setIncludeSupport] = React.useState(true);
  const [transcript, setTranscript] = React.useState("");
  const quizText = _ehBuildTranscriptQuiz(title, transcript, count, format, band, includeSupport);
  const loadExample = () => {
    changed(true);
    setTitle("How Photosynthesis Powers Plants");
    setBand("3\u20135");
    setCount("5");
    setFormat("mixed");
    setTranscript("Plants make their own food through photosynthesis inside their green leaves. Chlorophyll is the green pigment that absorbs sunlight energy. Roots pull water from the soil and carry it up through the stem. Tiny openings under each leaf take in carbon dioxide gas from the air. Using sunlight, plants combine water and carbon dioxide to produce sugar and release oxygen into the atmosphere.");
  };
  return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("p", { className: "eh-note" }, tr("educator_hub.quiz_intro", "Paste a video transcript, captions, or reading excerpt below. Everything stays local in your browser \u2014 no external URLs are fetched.")), /* @__PURE__ */ React.createElement("div", { className: "eh-row eh-task-actions" }, /* @__PURE__ */ React.createElement("button", { type: "button", className: "eh-action", "data-task-example": "", onClick: loadExample }, tr("educator_hub.task_example", "Try an example")), /* @__PURE__ */ React.createElement("button", { type: "button", className: "eh-action", "data-task-clear": "", onClick: () => {
    changed(false);
    setTitle("");
    setTranscript("");
  } }, tr("educator_hub.iep_blank", "Start blank"))), /* @__PURE__ */ React.createElement("div", { className: "eh-task-grid" }, /* @__PURE__ */ React.createElement("label", null, tr("educator_hub.quiz_title", "Video or lesson title"), /* @__PURE__ */ React.createElement(
    "input",
    {
      "data-quiz-field": "title",
      autoComplete: "off",
      maxLength: 140,
      dir: "auto",
      value: title,
      placeholder: tr("educator_hub.ph_video_title", "e.g. How the Water Cycle Moves"),
      onChange: (e) => {
        changed();
        setTitle(e.target.value);
      }
    }
  )), /* @__PURE__ */ React.createElement("label", null, tr("educator_hub.grade_band", "Grade band"), /* @__PURE__ */ React.createElement("select", { "data-quiz-field": "band", value: band, onChange: (e) => {
    changed();
    setBand(e.target.value);
  } }, /* @__PURE__ */ React.createElement("option", { value: "K\u20132" }, "K\u20132"), /* @__PURE__ */ React.createElement("option", { value: "3\u20135" }, "3\u20135"), /* @__PURE__ */ React.createElement("option", { value: "6\u20138" }, "6\u20138"), /* @__PURE__ */ React.createElement("option", { value: "9\u201312" }, "9\u201312"))), /* @__PURE__ */ React.createElement("label", null, tr("educator_hub.quiz_count", "Questions"), /* @__PURE__ */ React.createElement("select", { "data-quiz-field": "count", value: count, onChange: (e) => {
    changed();
    setCount(e.target.value);
  } }, /* @__PURE__ */ React.createElement("option", { value: "3" }, "3 questions"), /* @__PURE__ */ React.createElement("option", { value: "5" }, "5 questions"), /* @__PURE__ */ React.createElement("option", { value: "8" }, "8 questions"))), /* @__PURE__ */ React.createElement("label", null, tr("educator_hub.quiz_format", "Format"), /* @__PURE__ */ React.createElement("select", { "data-quiz-field": "format", value: format, onChange: (e) => {
    changed();
    setFormat(e.target.value);
  } }, /* @__PURE__ */ React.createElement("option", { value: "mixed" }, "Mixed (MC + Short answer)"), /* @__PURE__ */ React.createElement("option", { value: "mc" }, "Multiple choice"), /* @__PURE__ */ React.createElement("option", { value: "short" }, "Short answer / exit check")))), /* @__PURE__ */ React.createElement("label", { className: "eh-check-row" }, /* @__PURE__ */ React.createElement("input", { type: "checkbox", "data-quiz-field": "support", checked: includeSupport, onChange: (e) => {
    changed();
    setIncludeSupport(e.target.checked);
  } }), /* @__PURE__ */ React.createElement("span", null, tr("educator_hub.quiz_udl", "Include UDL sentence starters and multimodal response note"))), /* @__PURE__ */ React.createElement("label", null, tr("educator_hub.quiz_transcript", "Paste video transcript or captions"), /* @__PURE__ */ React.createElement(
    "textarea",
    {
      "data-quiz-field": "transcript",
      rows: 6,
      maxLength: 12e3,
      dir: "auto",
      value: transcript,
      placeholder: tr("educator_hub.ph_transcript", "Paste transcript sentences here to generate questions and an answer key..."),
      onChange: (e) => {
        changed();
        setTranscript(e.target.value);
      }
    }
  )), /* @__PURE__ */ React.createElement(EducatorOutput, { tr, title: tr("educator_hub.quiz_preview", "Quiz & Answer Key draft"), name: "video-transcript-quiz", text: quizText, toolId, toolLabel, onRecordOutput }));
}
function EducatorRealWorldHook({ tr, changed, toolId = "real-world-hook", toolLabel = "Real-World Hook & Multiple Explanations", onRecordOutput = null }) {
  const [topic, setTopic] = React.useState("");
  const [band, setBand] = React.useState("3\u20135");
  const [interests, setInterests] = React.useState("");
  const [goal, setGoal] = React.useState("");
  const cleanTopic = topic.trim();
  const cleanInterests = interests.trim() || "sports, cooking, music, and neighborhood life";
  const outputText = cleanTopic ? [
    `Real-World Hook & Multiple Explanations (${band}): ${cleanTopic}`,
    goal.trim() ? "Learning Goal\n" + goal.trim() : "",
    "1. Three-Minute Lesson Hook",
    `- Launch Question: "Where have you already seen ${cleanTopic} show up in ${cleanInterests} \u2014 even without calling it by its textbook name?"
- Turn-and-Talk (60 sec): Ask partners to share one quick guess or sketch an example before introducing formal terms.
- Local Connection: Connect ${cleanTopic} to something students notice around Portland, Maine, or in their daily routines.`,
    "2. Multiple Explanations (Three Ways In)",
    `- Everyday Analogy: Compare ${cleanTopic} to a familiar part of ${cleanInterests}. Highlight what matches the real concept and where the analogy stops.
- Concrete / Visual Model: Sketch or act out ${cleanTopic} step by step using simple objects, arrows, or a two-column before-and-after chart.
- Plain-Language Step-by-Step: Break ${cleanTopic} into three short, jargon-free sentences, then pair each step with the academic term.`,
    "3. Common Misconception & Quick Check",
    `- Watch For: Students memorizing the definition of ${cleanTopic} without being able to spot it in a new situation.
- 30-Second Check: Show two quick scenarios (one true example of ${cleanTopic}, one non-example) and ask students to vote with thumbs or explain "Why does this one fit?"`
  ].filter(Boolean).join("\n\n") : "";
  const loadExample = () => {
    changed(true);
    setTopic("Equivalent fractions");
    setBand("3\u20135");
    setInterests("pizza slicing, basketball quarters, and Maine blueberry recipes");
    setGoal("Explain why 1/2, 2/4, and 4/8 name the same amount of the same whole.");
  };
  return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("p", { className: "eh-note" }, tr("educator_hub.hook_intro", "Generate a 3-minute real-world hook plus three accessible ways to explain the same concept (analogy, visual model, and plain-language steps).")), /* @__PURE__ */ React.createElement("div", { className: "eh-row eh-task-actions" }, /* @__PURE__ */ React.createElement("button", { type: "button", className: "eh-action", "data-task-example": "", onClick: loadExample }, tr("educator_hub.task_example", "Try an example")), /* @__PURE__ */ React.createElement("button", { type: "button", className: "eh-action", "data-task-clear": "", onClick: () => {
    changed(false);
    setTopic("");
    setInterests("");
    setGoal("");
  } }, tr("educator_hub.iep_blank", "Start blank"))), /* @__PURE__ */ React.createElement("div", { className: "eh-task-grid eh-two" }, /* @__PURE__ */ React.createElement("label", null, tr("educator_hub.hook_topic", "Topic or concept"), /* @__PURE__ */ React.createElement(
    "input",
    {
      "data-hook-field": "topic",
      autoComplete: "off",
      maxLength: 140,
      dir: "auto",
      value: topic,
      placeholder: tr("educator_hub.ph_concepts", "e.g. Equivalent fractions, gravity, persuasive evidence"),
      onChange: (e) => {
        changed();
        setTopic(e.target.value);
      }
    }
  )), /* @__PURE__ */ React.createElement("label", null, tr("educator_hub.grade_band", "Grade band"), /* @__PURE__ */ React.createElement("select", { "data-hook-field": "band", value: band, onChange: (e) => {
    changed();
    setBand(e.target.value);
  } }, /* @__PURE__ */ React.createElement("option", { value: "K\u20132" }, "K\u20132"), /* @__PURE__ */ React.createElement("option", { value: "3\u20135" }, "3\u20135"), /* @__PURE__ */ React.createElement("option", { value: "6\u20138" }, "6\u20138"), /* @__PURE__ */ React.createElement("option", { value: "9\u201312" }, "9\u201312")))), /* @__PURE__ */ React.createElement("div", { className: "eh-task-grid eh-two" }, /* @__PURE__ */ React.createElement("label", null, tr("educator_hub.hook_interests", "Student interests or local context"), /* @__PURE__ */ React.createElement(
    "input",
    {
      "data-hook-field": "interests",
      autoComplete: "off",
      maxLength: 200,
      dir: "auto",
      value: interests,
      placeholder: tr("educator_hub.ph_interests", "e.g. Soccer, baking, video games, Casco Bay tides"),
      onChange: (e) => {
        changed();
        setInterests(e.target.value);
      }
    }
  )), /* @__PURE__ */ React.createElement("label", null, tr("educator_hub.hook_goal", "Learning target (optional)"), /* @__PURE__ */ React.createElement(
    "input",
    {
      "data-hook-field": "goal",
      autoComplete: "off",
      maxLength: 240,
      dir: "auto",
      value: goal,
      placeholder: tr("educator_hub.ph_objective", "e.g. Explain cause and effect with one example"),
      onChange: (e) => {
        changed();
        setGoal(e.target.value);
      }
    }
  ))), /* @__PURE__ */ React.createElement(EducatorOutput, { tr, title: tr("educator_hub.hook_preview", "Hook & Multiple Explanations"), name: "real-world-hook", text: outputText, toolId, toolLabel, onRecordOutput }));
}
const _EH_WRITING_RUBRICS = {
  argument: {
    label: "Argument / Opinion",
    criteria: ["Claim & Position", "Evidence & Reasoning", "Organization & Transitions", "Conventions & Clarity"]
  },
  narrative: {
    label: "Narrative",
    criteria: ["Setting & Characters", "Event Sequence & Pacing", "Descriptive Details & Voice", "Conventions & Clarity"]
  },
  informative: {
    label: "Informative / Explanatory",
    criteria: ["Central Topic & Focus", "Accurate Facts & Examples", "Logical Structure & Headings", "Domain Vocabulary & Clarity"]
  },
  "lab-report": {
    label: "Science Lab Report",
    criteria: ["Testable Question & Hypothesis", "Data & Observations", "Claim\u2013Evidence\u2013Reasoning (CER)", "Scientific Vocabulary & Clarity"]
  },
  custom: {
    label: "Custom Criteria",
    criteria: ["Focus & Goal Alignment", "Supporting Details", "Clarity & Organization"]
  }
};
function _ehAnalyzeWritingFeedback(writing, band, focus, customCriteria, includeBilingual, lang) {
  const raw = String(writing || "").trim();
  if (!raw) return { text: "", html: "" };
  const words = raw.split(/\s+/).filter(Boolean);
  const sentences = (raw.match(/[^.!?]+[.!?]*/g) || [raw]).map((s) => s.trim()).filter(Boolean);
  const paragraphs = raw.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  const hasTransitions = /\b(first|next|then|however|because|therefore|for example|in addition|finally|also|although)\b/i.test(raw);
  const hasEvidence = /\b(because|according to|for example|data|observed|measured|percent|%|quote|shows that|evidence|results)\b/i.test(raw) || /\d/.test(raw);
  const hasConclusion = /\b(in conclusion|overall|this shows|therefore|in summary|finally|as a result)\b/i.test(raw) || sentences.length >= 4;
  const avgSentLen = sentences.length ? Math.round(words.length / sentences.length) : words.length;
  const meta = _EH_WRITING_RUBRICS[focus] || _EH_WRITING_RUBRICS.argument;
  const parsedCustom = String(customCriteria || "").split(/[,\n;]+/).map((c) => c.trim()).filter(Boolean);
  const criteria = focus === "custom" && parsedCustom.length ? parsedCustom.slice(0, 5) : meta.criteria;
  const criterionBlocks = criteria.map((crit, idx) => {
    let glow = `Addresses "${crit}" clearly within the draft (${words.length} words across ${sentences.length} sentence${sentences.length === 1 ? "" : "s"}).`;
    let grow = `Deepen "${crit}" by adding one specific example or explanation tied directly to the prompt.`;
    if (idx === 0) {
      glow = `Opens with a recognizable focus for ${meta.label.toLowerCase()} writing (${band}).`;
      grow = sentences.length < 3 ? "Expand the opening into a clear focus sentence plus at least two supporting sentences." : "Sharpen the opening statement so a reader immediately sees the central idea.";
    } else if (idx === 1) {
      glow = hasEvidence ? "Includes concrete evidence, reasoning cues, or observations to back up thinking." : "Begins sharing ideas connected to the topic.";
      grow = hasEvidence ? "Add one follow-up sentence explaining HOW your evidence proves your point." : 'Add 1\u20132 concrete facts, observations, or text details using "For example..." or "This shows...".';
    } else if (idx === 2) {
      glow = hasTransitions ? "Uses transition words to connect ideas smoothly from sentence to sentence." : paragraphs.length > 1 ? "Groups ideas into multiple paragraphs." : "Keeps related ideas together in one focused block.";
      grow = hasTransitions ? hasConclusion ? "Check that the closing sentence ties back to your main idea." : "Add a closing sentence that wraps up your main takeaway." : 'Insert 2 transition cues (e.g., "First,", "In addition,", "As a result,") to guide the reader.';
    } else {
      glow = avgSentLen >= 8 && avgSentLen <= 22 ? "Uses clear, readable sentence lengths that fit the grade band." : "Communicates ideas in an authentic student voice.";
      grow = avgSentLen > 24 ? "Break one long sentence into two shorter sentences for clearer pacing." : "Read the draft aloud once to check punctuation, capitalization, and domain vocabulary.";
    }
    return `${idx + 1}. ${crit}
- Glow (Strength): ${glow}
- Grow (Targeted Revision): ${grow}`;
  });
  const nextSteps = [
    hasEvidence ? 'Next Step 1: Highlight your strongest piece of evidence, then add one sentence starting with "This matters because..."' : "Next Step 1: Add one concrete detail or example from class notes, text, or lab data to support your main idea.",
    hasTransitions ? "Next Step 2: Read your draft aloud to a partner or with Read-Aloud and tighten one sentence for clarity." : 'Next Step 2: Circle two places where a transition word ("For example,", "However,", "Finally,") will connect your ideas.'
  ];
  const mainLines = [
    `Rubric-Aligned Writing Feedback (${band} \xB7 ${meta.label})`,
    "Zero-PII Reminder: De-identified writing draft only. Review and personalize before sharing.",
    `Draft Snapshot: ${words.length} words \xB7 ${sentences.length} sentences \xB7 ${paragraphs.length} paragraph(s)`,
    "Criterion-by-Criterion Glow & Grow",
    criterionBlocks.join("\n\n"),
    "Concrete Next Steps (Pick 1\u20132 for Revision)",
    nextSteps.map((s) => "- " + s).join("\n")
  ];
  let bilingualText = "";
  let bilingualHtml = "";
  if (includeBilingual) {
    const fam = _EH_FAMILY_LANGS[lang] || _EH_FAMILY_LANGS.es;
    const pps = _EH_PPS_12_LANGS[lang] || _EH_PPS_12_LANGS.es;
    const targetLines = [
      `=== ${fam.name} (${lang}) ===`,
      `${pps.heading} \u2014 ${meta.label} (${band})`,
      `${fam.strengthLabel}: [Student] shared clear ideas (${words.length} words) and is building strong ${meta.label.toLowerCase()} writing skills.`,
      `${fam.nextLabel}: ${nextSteps[0].replace(/^Next Step 1:\s*/, "")}`,
      pps.homeTip
    ].join("\n");
    const engLines = [
      "=== English Caregiver Summary ===",
      `Writing Focus: ${meta.label} (${band})`,
      `Glow: Your learner drafted ${words.length} words showing clear ideas on the topic.`,
      `Next Step: ${nextSteps[0].replace(/^Next Step 1:\s*/, "")}`,
      "At home: Invite your learner to read one favorite sentence aloud and share what they want to revise next."
    ].join("\n");
    bilingualText = lang !== "en" ? `${targetLines}

${engLines}` : engLines;
    bilingualHtml = `<hr style="border:none;border-top:1px solid #cbd5e1;margin:12px 0"><div lang="${_ehEscapeHtml(lang)}" dir="${fam.dir}" style="margin-bottom:12px"><h3 style="margin:0 0 6px">${_ehEscapeHtml(pps.heading)} (${_ehEscapeHtml(fam.name)})</h3><p style="white-space:pre-wrap;margin:0">${_ehEscapeHtml(targetLines)}</p></div>` + (lang !== "en" ? `<div lang="en" dir="ltr"><h3 style="margin:0 0 6px">English Caregiver Summary</h3><p style="white-space:pre-wrap;margin:0">${_ehEscapeHtml(engLines)}</p></div>` : "");
  }
  const fullText = [mainLines.join("\n\n"), bilingualText].filter(Boolean).join("\n\n---\n\n");
  const fullHtml = _ehBuildGoogleDocsHtml(`Writing Feedback (${band} \xB7 ${meta.label})`, mainLines.join("\n\n")) + bilingualHtml;
  return { text: fullText, html: fullHtml };
}
function EducatorWritingFeedback({ tr, changed, toolId = "writing-feedback", toolLabel = "Writing Feedback", onRecordOutput = null }) {
  const [band, setBand] = React.useState("3\u20135");
  const [focus, setFocus] = React.useState("argument");
  const [customCriteria, setCustomCriteria] = React.useState("");
  const [writing, setWriting] = React.useState("");
  const [includeBilingual, setIncludeBilingual] = React.useState(false);
  const [lang, setLang] = React.useState("es");
  const result = _ehAnalyzeWritingFeedback(writing, band, focus, customCriteria, includeBilingual, lang);
  const loadExample = () => {
    changed(true);
    setBand("3\u20135");
    setFocus("argument");
    setWriting("Our school should start a compost bin in the cafeteria. First, students throw away a lot of apple cores and banana peels every day. According to our science class, food scraps can turn into rich soil for the school garden instead of filling up trash bags. Therefore, composting helps our garden grow and cuts down waste.");
    setIncludeBilingual(true);
    setLang("es");
  };
  return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("p", { className: "eh-note eh-caution", "data-wf-pii-reminder": "true" }, tr("educator_hub.wf_pii_reminder", "Zero-PII Reminder: Remove student names before pasting. Drafts stay temporary in your browser and are never saved to disk.")), /* @__PURE__ */ React.createElement("div", { className: "eh-row eh-task-actions" }, /* @__PURE__ */ React.createElement("button", { type: "button", className: "eh-action", "data-task-example": "", onClick: loadExample }, tr("educator_hub.task_example", "Try an example")), /* @__PURE__ */ React.createElement("button", { type: "button", className: "eh-action", "data-task-clear": "", onClick: () => {
    changed(false);
    setWriting("");
    setCustomCriteria("");
  } }, tr("educator_hub.iep_blank", "Start blank"))), /* @__PURE__ */ React.createElement("div", { className: "eh-task-grid eh-two" }, /* @__PURE__ */ React.createElement("label", null, tr("educator_hub.grade_band", "Grade band"), /* @__PURE__ */ React.createElement("select", { "data-wf-field": "band", value: band, onChange: (e) => {
    changed();
    setBand(e.target.value);
  } }, /* @__PURE__ */ React.createElement("option", { value: "K\u20132" }, "K\u20132"), /* @__PURE__ */ React.createElement("option", { value: "3\u20135" }, "3\u20135"), /* @__PURE__ */ React.createElement("option", { value: "6\u20138" }, "6\u20138"), /* @__PURE__ */ React.createElement("option", { value: "9\u201312" }, "9\u201312"))), /* @__PURE__ */ React.createElement("label", null, tr("educator_hub.wf_focus", "Rubric focus"), /* @__PURE__ */ React.createElement("select", { "data-wf-field": "focus", value: focus, onChange: (e) => {
    changed();
    setFocus(e.target.value);
  } }, /* @__PURE__ */ React.createElement("option", { value: "argument" }, "Argument / Opinion"), /* @__PURE__ */ React.createElement("option", { value: "narrative" }, "Narrative"), /* @__PURE__ */ React.createElement("option", { value: "informative" }, "Informative / Explanatory"), /* @__PURE__ */ React.createElement("option", { value: "lab-report" }, "Science Lab Report"), /* @__PURE__ */ React.createElement("option", { value: "custom" }, "Custom criteria")))), focus === "custom" && /* @__PURE__ */ React.createElement("label", null, tr("educator_hub.wf_custom_criteria", "Custom rubric criteria (comma-separated)"), /* @__PURE__ */ React.createElement(
    "input",
    {
      "data-wf-field": "customCriteria",
      autoComplete: "off",
      maxLength: 240,
      dir: "auto",
      value: customCriteria,
      placeholder: tr("educator_hub.ph_criteria", "e.g. Thesis clarity, Primary source evidence, Counterclaim, Mechanics"),
      onChange: (e) => {
        changed();
        setCustomCriteria(e.target.value);
      }
    }
  )), /* @__PURE__ */ React.createElement("label", null, tr("educator_hub.wf_writing", "Paste de-identified student writing (remove names first)"), /* @__PURE__ */ React.createElement(
    "textarea",
    {
      "data-wf-field": "writing",
      rows: 6,
      maxLength: 8e3,
      dir: "auto",
      value: writing,
      placeholder: tr("educator_hub.ph_writing_sample", "Paste de-identified student writing here to draft Glow, Grow, and Concrete Next Steps..."),
      onChange: (e) => {
        changed();
        setWriting(e.target.value);
      }
    }
  )), /* @__PURE__ */ React.createElement("div", { className: "eh-row" }, /* @__PURE__ */ React.createElement("label", { className: "eh-check-row" }, /* @__PURE__ */ React.createElement("input", { type: "checkbox", "data-wf-field": "bilingual", checked: includeBilingual, onChange: (e) => {
    changed();
    setIncludeBilingual(e.target.checked);
  } }), /* @__PURE__ */ React.createElement("span", null, tr("educator_hub.wf_bilingual", "Include bilingual caregiver summary (6 PPS languages)"))), includeBilingual && /* @__PURE__ */ React.createElement("select", { "data-wf-field": "lang", "aria-label": tr("educator_hub.email_language", "Family home language"), value: lang, onChange: (e) => {
    changed();
    setLang(e.target.value);
  } }, Object.entries(_EH_FAMILY_LANGS).map(([code, meta]) => /* @__PURE__ */ React.createElement("option", { key: code, value: code }, meta.name, " (", code, ")")))), /* @__PURE__ */ React.createElement(
    EducatorOutput,
    {
      tr,
      title: tr("educator_hub.wf_preview", "Glow / Grow / Next Step Feedback"),
      name: "writing-feedback-draft",
      text: result.text,
      html: result.html,
      toolId,
      toolLabel,
      onRecordOutput
    }
  ));
}
const _EH_STD_VERBS = ["analyze", "argue", "calculate", "cite", "classify", "compare", "construct", "contrast", "create", "critique", "describe", "design", "determine", "develop", "evaluate", "explain", "graph", "identify", "interpret", "investigate", "justify", "measure", "model", "represent", "solve", "summarize", "support", "write"];
function _ehUnpackStandard(standardText, framework, band) {
  const raw = String(standardText || "").trim();
  if (!raw) return "";
  const codeMatch = raw.match(/\b((?:CCSS\.[A-Z0-9.-]+)|(?:[K0-9]+\.[A-Z]{1,4}\.[A-Z0-9.]+)|(?:(?:K|[1-5]|MS|HS)-[A-Z]{2,4}[0-9]-[0-9]+)|(?:MLR\.[A-Z0-9.-]+))\b/i);
  const detectedCode = codeMatch ? codeMatch[1] : "Custom Standard";
  const fw = framework !== "auto" ? framework : /^(?:K|[1-5]|MS|HS)-/i.test(detectedCode) || /\bngss\b/i.test(raw) ? "NGSS Science" : /\bmlr\b|maine/i.test(raw) ? "Maine MLR" : /\.(NF|OA|NBT|RP|EE|NS|SP|MD|G)\b/i.test(raw) ? "CCSS Math" : "CCSS / Standards";
  const cleanBody = raw.replace(codeMatch ? codeMatch[0] : "", "").replace(/^[:–—-\s]+/, "").trim() || raw;
  const lower = cleanBody.toLowerCase();
  const foundVerbs = _EH_STD_VERBS.filter((v) => new RegExp("\\b" + v + "(?:s|es|ed|ing)?\\b", "i").test(lower));
  const leadVerb = foundVerbs[0] || "explain";
  const secondVerb = foundVerbs[1] || "apply";
  const vocab = Array.from(new Set((cleanBody.match(/\b[A-Za-z][A-Za-z-]{5,}\b/g) || []).filter((w) => !_EH_QUIZ_STOPWORDS.has(w.toLowerCase()) && !_EH_STD_VERBS.includes(w.toLowerCase())))).slice(0, 6);
  const keyConcept = vocab.slice(0, 3).join(", ") || cleanBody.slice(0, 60);
  return [
    `Standards Unpacker & "I Can" Targets (${fw} \xB7 ${band})`,
    `Standard Reference: ${detectedCode}
Original Text: ${cleanBody}`,
    "1. Prerequisite Skills (Check Before Teaching)",
    `- Vocabulary foundation: Recognize everyday meanings connected to ${keyConcept}.
- Core skill readiness: Practice how to ${leadVerb} a familiar example before moving to grade-level (${band}) complexity.
- Access check: Verify whether students can show prior knowledge orally, visually, or in writing.`,
    '2. Student-Friendly "I Can" Learning Targets',
    `- I can ${leadVerb} the main ideas of ${vocab[0] || "this topic"} using examples from class.
- I can ${secondVerb} my thinking about ${vocab[1] || keyConcept} with clear evidence or a model.
- I can check my own work and explain why my answer fits the goal.`,
    "3. Key Academic Vocabulary",
    vocab.length ? vocab.map((v) => `- ${v}: Define in plain language + pair with a class example or sketch.`).join("\n") : "- Core concept term: Post with a picture cue and cognate/home-language connection.",
    "4. Likely Misconceptions to Anticipate",
    `- Surface recall trap: Students repeat the definition of ${vocab[0] || "the concept"} without being able to ${leadVerb} it in a new scenario.
- Missing link: Students list details or steps without connecting them back to the central goal.
- Language barrier: Academic phrasing in the standard masks conceptual understanding \u2014 offer sentence frames and visuals.`,
    "5. 2-Minute Formative Check",
    `- Quick Prompt: "Show one example that proves you can ${leadVerb} ${vocab[0] || "today\u2019s target"}. Add one sentence or label explaining why it fits."
- Look For: Accurate use of ${vocab[0] || "key terms"} + clear connection between evidence and explanation.
- UDL Response Options: 2-sentence write-up, labeled sketch, or 20-second partner explain.`
  ].join("\n\n");
}
function EducatorStandardsUnpacker({ tr, changed, toolId = "standards-unpacker", toolLabel = "Standards Unpacker", onRecordOutput = null }) {
  const [standard, setStandard] = React.useState("");
  const [framework, setFramework] = React.useState("auto");
  const [band, setBand] = React.useState("3\u20135");
  const unpacked = _ehUnpackStandard(standard, framework, band);
  const loadExample = () => {
    changed(true);
    setFramework("auto");
    setBand("3\u20135");
    setStandard("CCSS.ELA-LITERACY.RI.5.2: Determine two or more main ideas of a text and explain how they are supported by key details; summarize the text.");
  };
  return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("p", { className: "eh-note" }, tr("educator_hub.std_intro", 'Paste any CCSS, NGSS, or Maine MLR standard to unpack prerequisites, student-friendly "I Can" targets, academic vocabulary, misconceptions, and a 2-minute formative check.')), /* @__PURE__ */ React.createElement("div", { className: "eh-row eh-task-actions" }, /* @__PURE__ */ React.createElement("button", { type: "button", className: "eh-action", "data-task-example": "", onClick: loadExample }, tr("educator_hub.task_example", "Try an example")), /* @__PURE__ */ React.createElement("button", { type: "button", className: "eh-action", "data-task-clear": "", onClick: () => {
    changed(false);
    setStandard("");
  } }, tr("educator_hub.iep_blank", "Start blank"))), /* @__PURE__ */ React.createElement("div", { className: "eh-task-grid eh-two" }, /* @__PURE__ */ React.createElement("label", null, tr("educator_hub.std_framework", "Standards framework"), /* @__PURE__ */ React.createElement("select", { "data-std-field": "framework", value: framework, onChange: (e) => {
    changed();
    setFramework(e.target.value);
  } }, /* @__PURE__ */ React.createElement("option", { value: "auto" }, "Auto-detect (CCSS / NGSS / Maine MLR)"), /* @__PURE__ */ React.createElement("option", { value: "CCSS ELA" }, "CCSS ELA"), /* @__PURE__ */ React.createElement("option", { value: "CCSS Math" }, "CCSS Math"), /* @__PURE__ */ React.createElement("option", { value: "NGSS Science" }, "NGSS Science"), /* @__PURE__ */ React.createElement("option", { value: "Maine MLR" }, "Maine MLR (Maine Learning Results)"))), /* @__PURE__ */ React.createElement("label", null, tr("educator_hub.grade_band", "Grade band"), /* @__PURE__ */ React.createElement("select", { "data-std-field": "band", value: band, onChange: (e) => {
    changed();
    setBand(e.target.value);
  } }, /* @__PURE__ */ React.createElement("option", { value: "K\u20132" }, "K\u20132"), /* @__PURE__ */ React.createElement("option", { value: "3\u20135" }, "3\u20135"), /* @__PURE__ */ React.createElement("option", { value: "6\u20138" }, "6\u20138"), /* @__PURE__ */ React.createElement("option", { value: "9\u201312" }, "9\u201312")))), /* @__PURE__ */ React.createElement("label", null, tr("educator_hub.std_text", "Paste standard code and text"), /* @__PURE__ */ React.createElement(
    "textarea",
    {
      "data-std-field": "standard",
      rows: 4,
      maxLength: 2500,
      dir: "auto",
      value: standard,
      placeholder: tr("educator_hub.ph_standard", "e.g. MS-PS1-4: Develop a model that predicts and describes changes in particle motion, temperature, and state of a pure substance..."),
      onChange: (e) => {
        changed();
        setStandard(e.target.value);
      }
    }
  )), /* @__PURE__ */ React.createElement(
    EducatorOutput,
    {
      tr,
      title: tr("educator_hub.std_preview", 'Unpacked Standard & "I Can" Targets'),
      name: "standards-unpacker",
      text: unpacked,
      toolId,
      toolLabel,
      onRecordOutput
    }
  ));
}
function _ehBuildDokSpiral(topic, passage, band, subject) {
  const cleanTopic = String(topic || "").trim();
  const cleanPassage = String(passage || "").trim();
  if (!cleanTopic && !cleanPassage) return "";
  const focus = cleanTopic || (cleanPassage.split(/[.!?]/)[0] || "the lesson topic").trim().slice(0, 80);
  const terms = Array.from(new Set((`${cleanTopic} ${cleanPassage}`.match(/\b[A-Za-z][A-Za-z-]{4,}\b/g) || []).filter((w) => !_EH_QUIZ_STOPWORDS.has(w.toLowerCase())))).slice(0, 4);
  const keyA = terms[0] || focus;
  const keyB = terms[1] || "a related factor";
  return [
    `DOK 1\u20134 Question Spiral (${subject} \xB7 ${band}): ${focus}`,
    cleanPassage ? `Reference Excerpt Used: "${cleanPassage.slice(0, 180)}${cleanPassage.length > 180 ? "\u2026" : ""}"` : "",
    "DOK 1 \u2014 Recall & Reproduction (Foundational Check)",
    `- Question 1A: What is ${focus}, and what are two key parts or facts connected to ${keyA}?
  Sentence Stem: "${focus} is ___ and includes ___."
  Answer Cue: Look for an accurate definition and two concrete details directly from class notes or the passage.
- Question 1B: Identify where ${keyA} appears in our reading or class example.
  Sentence Stem: "In the text/example, ${keyA} appears when ___."
  Answer Cue: Student points to or quotes a literal detail without needing to infer.`,
    "DOK 2 \u2014 Skills & Concepts (Compare, Classify, Cause & Effect)",
    `- Question 2A: How does ${keyA} affect or connect to ${keyB} inside ${focus}?
  Sentence Stem: "When ${keyA} changes, ${keyB} ___ because ___."
  Answer Cue: Student explains a cause-and-effect or structural relationship in their own words.
- Question 2B: Compare one true example of ${focus} with a non-example. What makes them different?
  Sentence Stem: "They are similar because ___, but different because ___."
  Answer Cue: Identifies the defining feature that separates the example from the non-example.`,
    "DOK 3 \u2014 Strategic Thinking (Justify, Critique, Multi-Step Reasoning)",
    `- Question 3A: Suppose someone claims ${keyA} does not matter in ${focus}. Use two pieces of evidence to critique that claim.
  Sentence Stem: "I disagree with that claim because evidence #1 shows ___ and evidence #2 shows ___."
  Answer Cue: Synthesizes at least two pieces of evidence and explicitly counters the misconception.
- Question 3B: What would happen if one key condition of ${focus} changed? Justify your prediction.
  Sentence Stem: "If ___ changed, I predict ___ would happen because ___."
  Answer Cue: Logical prediction grounded in conceptual rules rather than a guess.`,
    "DOK 4 \u2014 Extended Thinking (Design, Transfer, Cross-Context Inquiry)",
    `- Question 4A: Design a real-world investigation, model, or community proposal applying ${focus} to a local Maine or everyday problem. Explain your criteria for success.
  Sentence Stem: "To apply ${focus} in real life, I would design ___ and test it by ___."
  Answer Cue: Transfers understanding across contexts, integrates evidence, and defines clear evaluation criteria.`,
    "UDL Access Note\nOffer choice of response mode across all 4 DOK levels: written response, labeled diagram, partner oral rehearsal, or voice dictation."
  ].filter(Boolean).join("\n\n");
}
function EducatorDokSpiraler({ tr, changed, toolId = "dok-spiraler", toolLabel = "DOK 1\u20134 Question Spiraler", onRecordOutput = null }) {
  const [topic, setTopic] = React.useState("");
  const [passage, setPassage] = React.useState("");
  const [band, setBand] = React.useState("6\u20138");
  const [subject, setSubject] = React.useState("Science");
  const spiral = _ehBuildDokSpiral(topic, passage, band, subject);
  const loadExample = () => {
    changed(true);
    setTopic("Intertidal Ecosystem Food Webs");
    setBand("6\u20138");
    setSubject("Science");
    setPassage("Along Maine\u2019s rocky coast, barnacles, mussels, rockweed, and green crabs survive twice-daily tides. Warming waters and invasive green crabs can shift predator-prey balance across tide pools.");
  };
  return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("p", { className: "eh-note" }, tr("educator_hub.dok_intro", "Enter a topic or paste a short passage to generate balanced DOK 1 (Recall) through DOK 4 (Extended Thinking) questions with sentence stems and answer cues.")), /* @__PURE__ */ React.createElement("div", { className: "eh-row eh-task-actions" }, /* @__PURE__ */ React.createElement("button", { type: "button", className: "eh-action", "data-task-example": "", onClick: loadExample }, tr("educator_hub.task_example", "Try an example")), /* @__PURE__ */ React.createElement("button", { type: "button", className: "eh-action", "data-task-clear": "", onClick: () => {
    changed(false);
    setTopic("");
    setPassage("");
  } }, tr("educator_hub.iep_blank", "Start blank"))), /* @__PURE__ */ React.createElement("div", { className: "eh-task-grid" }, /* @__PURE__ */ React.createElement("label", null, tr("educator_hub.dok_topic", "Topic or concept"), /* @__PURE__ */ React.createElement(
    "input",
    {
      "data-dok-field": "topic",
      autoComplete: "off",
      maxLength: 160,
      dir: "auto",
      value: topic,
      placeholder: tr("educator_hub.ph_dok_topic", "e.g. Civil Rights primary sources, Linear slopes, Water cycle"),
      onChange: (e) => {
        changed();
        setTopic(e.target.value);
      }
    }
  )), /* @__PURE__ */ React.createElement("label", null, tr("educator_hub.dok_subject", "Subject"), /* @__PURE__ */ React.createElement("select", { "data-dok-field": "subject", value: subject, onChange: (e) => {
    changed();
    setSubject(e.target.value);
  } }, /* @__PURE__ */ React.createElement("option", { value: "ELA" }, "ELA"), /* @__PURE__ */ React.createElement("option", { value: "Math" }, "Math"), /* @__PURE__ */ React.createElement("option", { value: "Science" }, "Science"), /* @__PURE__ */ React.createElement("option", { value: "Social Studies" }, "Social Studies"), /* @__PURE__ */ React.createElement("option", { value: "General" }, "General"))), /* @__PURE__ */ React.createElement("label", null, tr("educator_hub.grade_band", "Grade band"), /* @__PURE__ */ React.createElement("select", { "data-dok-field": "band", value: band, onChange: (e) => {
    changed();
    setBand(e.target.value);
  } }, /* @__PURE__ */ React.createElement("option", { value: "K\u20132" }, "K\u20132"), /* @__PURE__ */ React.createElement("option", { value: "3\u20135" }, "3\u20135"), /* @__PURE__ */ React.createElement("option", { value: "6\u20138" }, "6\u20138"), /* @__PURE__ */ React.createElement("option", { value: "9\u201312" }, "9\u201312")))), /* @__PURE__ */ React.createElement("label", null, tr("educator_hub.dok_passage", "Optional passage or lesson notes"), /* @__PURE__ */ React.createElement(
    "textarea",
    {
      "data-dok-field": "passage",
      rows: 4,
      maxLength: 6e3,
      dir: "auto",
      value: passage,
      placeholder: tr("educator_hub.ph_dok_excerpt", "Paste a short excerpt or key class facts to anchor the DOK 1\u20134 questions..."),
      onChange: (e) => {
        changed();
        setPassage(e.target.value);
      }
    }
  )), /* @__PURE__ */ React.createElement(
    EducatorOutput,
    {
      tr,
      title: tr("educator_hub.dok_preview", "DOK 1\u20134 Question Spiral"),
      name: "dok-question-spiral",
      text: spiral,
      toolId,
      toolLabel,
      onRecordOutput
    }
  ));
}
function _ehBuildBellRingerOrJeopardy(topic, band, termsRaw, mode) {
  const cleanTopic = String(topic || "").trim();
  if (!cleanTopic) return { text: "", html: "", board: null };
  const terms = String(termsRaw || "").split(/[,\n;]+/).map((t) => t.trim()).filter(Boolean);
  const t1 = terms[0] || cleanTopic;
  const t2 = terms[1] || "key pattern";
  const t3 = terms[2] || "evidence";
  const t4 = terms[3] || "real-world model";
  if (mode === "do-now") {
    const days = [
      { day: "Day 1 (Monday) \u2014 Activate Prior Knowledge", prompt: `Write or sketch 2 things you already know or wonder about ${cleanTopic}.`, starter: `"When I hear ${cleanTopic}, I think of..."`, key: `Look for prior connections to ${t1} and surface early misconceptions.` },
      { day: "Day 2 (Tuesday) \u2014 Vocabulary Quick Check", prompt: `Define "${t1}" in your own words and use it in a short sentence or labeled sketch.`, starter: `"${t1} means ___, for example..."`, key: `Accurate everyday meaning of ${t1} tied to ${cleanTopic}.` },
      { day: "Day 3 (Wednesday) \u2014 Spot the Mistake (Error Analysis)", prompt: `A student claimed "${t2} has nothing to do with ${cleanTopic}." Find what is missing and fix the statement.`, starter: `"The mistake is ___. A better explanation is..."`, key: `Corrects misconception by linking ${t2} back to ${cleanTopic}.` },
      { day: "Day 4 (Thursday) \u2014 3-Minute Application", prompt: `Use ${t3} to explain one example of ${cleanTopic} in everyday life or a class problem.`, starter: `"One real example is ___ because..."`, key: `Applies ${cleanTopic} accurately with at least one concrete detail.` },
      { day: "Day 5 (Friday) \u2014 Synthesis & Teach-Back", prompt: `Imagine explaining ${cleanTopic} to a younger student in 3 short steps (include "${t4}").`, starter: `"Step 1... Step 2... Step 3..."`, key: `Clear, jargon-free 3-step summary demonstrating transfer.` }
    ];
    const text2 = [
      `5-Day Bell-Ringer / Do-Now Warm-Up Set (${band}): ${cleanTopic}`,
      "Pacing: 5 minutes daily (3 min solo think/sketch + 2 min partner share).",
      ...days.map((d) => `${d.day}
- Student Prompt: ${d.prompt}
- Sentence Starter: ${d.starter}
- Teacher Answer Cue: ${d.key}`)
    ].join("\n\n");
    return { text: text2, html: _ehBuildGoogleDocsHtml(`5-Day Do-Now Set (${band}): ${cleanTopic}`, text2), board: null };
  }
  const points = [100, 200, 300, 400];
  const categories = [
    {
      name: "Key Vocabulary",
      clues: [
        { pts: 100, q: `Name one key term closely connected to ${cleanTopic}.`, a: `Accept "${t1}" or another core unit term defined accurately.` },
        { pts: 200, q: `Explain "${t1}" in plain language without reading from a glossary.`, a: `Student-friendly definition linking ${t1} to ${cleanTopic}.` },
        { pts: 300, q: `How do "${t1}" and "${t2}" work together in ${cleanTopic}?`, a: `Describes the relationship between both terms accurately.` },
        { pts: 400, q: `Give a real-world analogy that teaches "${t1}" to a newcomer.`, a: `Valid analogy plus one clear connection to ${cleanTopic}.` }
      ]
    },
    {
      name: "Explain It",
      clues: [
        { pts: 100, q: `State the main idea of ${cleanTopic} in one clear sentence.`, a: `Captures the central concept accurately for ${band}.` },
        { pts: 200, q: `Identify one example and one non-example of ${cleanTopic}.`, a: `Correctly distinguishes true example from non-example.` },
        { pts: 300, q: `Fix this misconception: "There is only one way to show ${cleanTopic}."`, a: `Explains multiple representations/strategies using ${t4}.` },
        { pts: 400, q: `Explain a cause-and-effect chain inside ${cleanTopic} using ${t3}.`, a: `Accurate multi-step explanation backed by ${t3}.` }
      ]
    },
    {
      name: "Apply & Solve",
      clues: [
        { pts: 100, q: `Solve or identify the first step when starting a task on ${cleanTopic}.`, a: `Identifies the valid opening step or setup.` },
        { pts: 200, q: `Sketch a quick diagram or model showing how ${t2} works.`, a: `Clear labeled model representing ${t2}.` },
        { pts: 300, q: `Spot and correct an error in a sample student explanation of ${cleanTopic}.`, a: `Pinpoints the flawed step and justifies the correction.` },
        { pts: 400, q: `Create a brand-new practice problem about ${cleanTopic} and show its solution.`, a: `Valid original problem + accurate worked solution.` }
      ]
    },
    {
      name: "Real-World Challenge",
      clues: [
        { pts: 100, q: `Where might someone see ${cleanTopic} outside school?`, a: `Any authentic home, neighborhood, or community example.` },
        { pts: 200, q: `Connect ${cleanTopic} to a local Maine or everyday community example.`, a: `Plausible local or daily-life connection with one detail.` },
        { pts: 300, q: `How could ${t4} help solve a practical problem using ${cleanTopic}?`, a: `Applies ${t4} logically to a practical scenario.` },
        { pts: 400, q: `Defend a claim about why ${cleanTopic} matters using two pieces of ${t3}.`, a: `Clear claim supported by two concrete pieces of evidence.` }
      ]
    }
  ];
  const text = [
    `Classroom Review Board \u2014 Jeopardy Game (${band}): ${cleanTopic}`,
    "4 Categories \xD7 4 Point Values (100\u2013400 pts)",
    ...categories.map((cat) => `Category: ${cat.name}
` + cat.clues.map((c) => `- ${c.pts} pts: ${c.q}`).join("\n")),
    "Teacher Answer Key",
    ...categories.map((cat) => `${cat.name}
` + cat.clues.map((c) => `- ${c.pts} pts Answer: ${c.a}`).join("\n"))
  ].join("\n\n");
  const html = `<div style="font-family:Arial,Helvetica,sans-serif;font-size:11pt;color:#111827"><h2 style="margin:0 0 8px">Classroom Review Board (${_ehEscapeHtml(band)}): ${_ehEscapeHtml(cleanTopic)}</h2><table style="border-collapse:collapse;width:100%;font-size:10pt;margin-bottom:14px"><thead><tr>` + categories.map((cat) => `<th style="border:1px solid #94a3b8;padding:6px;background:#eef2ff;text-align:left">${_ehEscapeHtml(cat.name)}</th>`).join("") + "</tr></thead><tbody>" + points.map((pts, rowIdx) => "<tr>" + categories.map(
    (cat) => `<td style="border:1px solid #94a3b8;padding:6px;vertical-align:top"><strong>${pts} pts</strong><br>${_ehEscapeHtml(cat.clues[rowIdx].q)}</td>`
  ).join("") + "</tr>").join("") + '</tbody></table><h3 style="margin:12px 0 6px">Teacher Answer Key</h3>' + categories.map((cat) => `<p style="margin:0 0 8px"><strong>${_ehEscapeHtml(cat.name)}:</strong><br>` + cat.clues.map((c) => `${c.pts} pts \u2014 ${_ehEscapeHtml(c.a)}`).join("<br>") + "</p>").join("") + "</div>";
  return { text, html, board: { categories, points } };
}
function EducatorBellRingerReview({ tr, changed, toolId = "bell-ringer-review", toolLabel = "Bell-Ringer & Jeopardy Builder", onRecordOutput = null }) {
  const [topic, setTopic] = React.useState("");
  const [band, setBand] = React.useState("3\u20135");
  const [terms, setTerms] = React.useState("");
  const [mode, setMode] = React.useState("do-now");
  const [activeTile, setActiveTile] = React.useState(null);
  const built = _ehBuildBellRingerOrJeopardy(topic, band, terms, mode);
  const loadExample = () => {
    changed(true);
    setTopic("Weathering, Erosion, and Deposition");
    setBand("3\u20135");
    setTerms("weathering, erosion, sediment, delta");
    setActiveTile(null);
  };
  return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("p", { className: "eh-note" }, tr("educator_hub.br_intro", "Build either a 5-day 5-minute Do-Now warm-up set OR a 4-category \xD7 4-point-value (100\u2013400 pts) Jeopardy Classroom Review Board with a teacher answer key.")), /* @__PURE__ */ React.createElement("div", { className: "eh-row eh-task-actions" }, /* @__PURE__ */ React.createElement("button", { type: "button", className: "eh-action", "data-task-example": "", onClick: loadExample }, tr("educator_hub.task_example", "Try an example")), /* @__PURE__ */ React.createElement("button", { type: "button", className: "eh-action", "data-task-clear": "", onClick: () => {
    changed(false);
    setTopic("");
    setTerms("");
    setActiveTile(null);
  } }, tr("educator_hub.iep_blank", "Start blank"))), /* @__PURE__ */ React.createElement("div", { className: "eh-row eh-switch", role: "group", "aria-label": tr("educator_hub.br_mode_group", "Warm-up or review game mode") }, /* @__PURE__ */ React.createElement("button", { type: "button", className: "eh-action", "data-br-mode": "do-now", "aria-pressed": mode === "do-now", onClick: () => {
    setMode("do-now");
    setActiveTile(null);
  } }, tr("educator_hub.br_mode_donow", "5-Day Do-Now Warm-Ups")), /* @__PURE__ */ React.createElement("button", { type: "button", className: "eh-action", "data-br-mode": "jeopardy", "aria-pressed": mode === "jeopardy", onClick: () => {
    setMode("jeopardy");
    setActiveTile(null);
  } }, tr("educator_hub.br_mode_jeopardy", "4\xD74 Jeopardy Review Board (100\u2013400)"))), /* @__PURE__ */ React.createElement("div", { className: "eh-task-grid" }, /* @__PURE__ */ React.createElement("label", null, tr("educator_hub.br_topic", "Unit or lesson topic"), /* @__PURE__ */ React.createElement(
    "input",
    {
      "data-br-field": "topic",
      autoComplete: "off",
      maxLength: 140,
      dir: "auto",
      value: topic,
      placeholder: tr("educator_hub.ph_unit_topics", "e.g. Fractions, Ecosystems, American Revolution"),
      onChange: (e) => {
        changed();
        setTopic(e.target.value);
      }
    }
  )), /* @__PURE__ */ React.createElement("label", null, tr("educator_hub.grade_band", "Grade band"), /* @__PURE__ */ React.createElement("select", { "data-br-field": "band", value: band, onChange: (e) => {
    changed();
    setBand(e.target.value);
  } }, /* @__PURE__ */ React.createElement("option", { value: "K\u20132" }, "K\u20132"), /* @__PURE__ */ React.createElement("option", { value: "3\u20135" }, "3\u20135"), /* @__PURE__ */ React.createElement("option", { value: "6\u20138" }, "6\u20138"), /* @__PURE__ */ React.createElement("option", { value: "9\u201312" }, "9\u201312"))), /* @__PURE__ */ React.createElement("label", null, tr("educator_hub.br_terms", "Key vocabulary or sub-skills (optional, comma-separated)"), /* @__PURE__ */ React.createElement(
    "input",
    {
      "data-br-field": "terms",
      autoComplete: "off",
      maxLength: 200,
      dir: "auto",
      value: terms,
      placeholder: tr("educator_hub.ph_vocab_words", "e.g. numerator, denominator, equivalent, benchmark"),
      onChange: (e) => {
        changed();
        setTerms(e.target.value);
      }
    }
  ))), mode === "jeopardy" && built.board && /* @__PURE__ */ React.createElement("div", { className: "eh-paper", "data-jeopardy-board": "true" }, /* @__PURE__ */ React.createElement("h4", null, tr("educator_hub.br_board_preview", "Interactive Review Board Preview (click any tile to show clue & answer)")), /* @__PURE__ */ React.createElement("div", { className: "eh-jeopardy-grid" }, built.board.categories.map((cat, cIdx) => /* @__PURE__ */ React.createElement("div", { key: cat.name, className: "eh-jeopardy-col" }, /* @__PURE__ */ React.createElement("div", { className: "eh-jeopardy-head" }, cat.name), cat.clues.map((clue) => {
    const selected = activeTile && activeTile.cat === cat.name && activeTile.pts === clue.pts;
    return /* @__PURE__ */ React.createElement(
      "button",
      {
        type: "button",
        key: cat.name + "-" + clue.pts,
        "data-jeopardy-tile": `${cIdx}-${clue.pts}`,
        "aria-pressed": !!selected,
        className: "eh-action eh-jeopardy-tile",
        onClick: () => setActiveTile({ cat: cat.name, pts: clue.pts, q: clue.q, a: clue.a })
      },
      clue.pts
    );
  })))), activeTile && /* @__PURE__ */ React.createElement("div", { className: "eh-paper", style: { marginTop: ".75rem" }, "data-jeopardy-clue": "true", role: "status" }, /* @__PURE__ */ React.createElement("strong", null, activeTile.cat, " \xB7 ", activeTile.pts, " pts"), /* @__PURE__ */ React.createElement("p", null, activeTile.q), /* @__PURE__ */ React.createElement("p", { className: "eh-note" }, /* @__PURE__ */ React.createElement("strong", null, "Teacher Answer Cue:"), " ", activeTile.a))), /* @__PURE__ */ React.createElement(
    EducatorOutput,
    {
      tr,
      title: mode === "jeopardy" ? tr("educator_hub.br_jeopardy_out", "Classroom Review Board & Answer Key") : tr("educator_hub.br_donow_out", "5-Day Bell-Ringer / Do-Now Set"),
      name: mode === "jeopardy" ? "jeopardy-review-board" : "bell-ringer-do-now",
      text: built.text,
      html: built.html,
      toolId,
      toolLabel,
      onRecordOutput
    }
  ));
}
const _EH_MATH_SPIRAL_BANK = {
  "K\u20132": {
    fractions: {
      focusName: "Equal Shares (Halves & Fourths)",
      review: [
        { q: "Count on to solve: 14 + 7 = ___", a: "21 (Start at 14, add 6 to make 20, then add 1 more = 21)." },
        { q: "Which number is greater: 48 or 84? Explain using tens and ones.", a: "84 is greater because 8 tens (80) is more than 4 tens (40)." }
      ],
      current: [
        { q: "Draw a rectangle and partition it into 2 equal halves. Shade 1 half.", a: "Rectangle split into 2 equal-sized parts with 1 part shaded (1/2)." },
        { q: "If 4 friends share 1 square sandwich equally, what fraction does each friend get?", a: "1 fourth (1/4) \u2014 4 equal shares make 1 whole." }
      ],
      local: [
        { q: "Portland Maine Blueberry Tart: Two classes in Portland share a rectangular Maine wild blueberry crisp cut into 4 equal pieces. If 1 piece is eaten, how many fourths remain?", a: "3 fourths (3/4) remain (4/4 \u2212 1/4 = 3/4)." },
        { q: "Casco Bay Ferry Snack: On the Casco Bay Lines ferry to Peaks Island, Maya cuts her granola bar into 2 equal halves and gives 1 half to her brother. Are the pieces fair if one is bigger? Explain.", a: "No \u2014 halves must be 2 equal-sized shares of the same whole." }
      ]
    },
    default: {
      focusName: "Addition & Subtraction Within 100",
      review: [
        { q: "Write the missing number: 9 + ___ = 15", a: "6 (9 + 1 = 10, 10 + 5 = 15, so 1 + 5 = 6)." },
        { q: "Decompose 37 into tens and ones.", a: "3 tens + 7 ones (30 + 7)." }
      ],
      current: [
        { q: "Solve using a number line or tens/ones: 34 + 28 = ___", a: "62 (30 + 20 = 50; 4 + 8 = 12; 50 + 12 = 62)." },
        { q: "Solve: 52 \u2212 19 = ___", a: "33 (52 \u2212 20 = 32, then add 1 back = 33)." }
      ],
      local: [
        { q: "Back Cove Trail Walk (Portland, ME): A second-grade class counts 26 seagulls and 18 ducks near Back Cove. How many birds did they count in all?", a: "44 birds (26 + 18 = 44)." },
        { q: "Maine Apple Orchard: A crate from a Maine orchard holds 45 apples. Students eat 17 apples for snack. How many apples are left?", a: "28 apples (45 \u2212 17 = 28)." }
      ]
    }
  },
  "3\u20135": {
    fractions: {
      focusName: "Equivalent Fractions & Fraction Addition",
      review: [
        { q: "Find the product: 7 \xD7 8 = ___ and write a related division fact.", a: "56; related facts: 56 \xF7 7 = 8 or 56 \xF7 8 = 7." },
        { q: "Round 3,482 to the nearest hundred.", a: "3,500 (tens digit is 8, so round up)." }
      ],
      current: [
        { q: "Write two fractions equivalent to 2/3 and show how you know with a bar model or multiplication.", a: "4/6 and 6/9 (multiply numerator and denominator by 2, then by 3)." },
        { q: "Add: 3/8 + 4/8 = ___ . How much more is needed to make 1 whole?", a: "7/8; 1/8 more is needed to reach 8/8 (1 whole)." }
      ],
      local: [
        { q: "Portland Wild Blueberry Muffins: A bakery in Portland uses 3/4 cup of Maine wild blueberries for one batch of muffins. How many cups are needed for 3 batches?", a: "9/4 cups = 2 1/4 cups (3 \xD7 3/4 = 9/4 = 2 1/4)." },
        { q: "Back Cove Trail Loop (Portland, ME): The Back Cove trail is 3 1/2 miles long. If a walker finishes 1 3/4 miles before stopping at a bench, how many miles remain?", a: "1 3/4 miles (3 2/4 \u2212 1 3/4 = 2 6/4 \u2212 1 3/4 = 1 3/4 miles)." }
      ]
    },
    default: {
      focusName: "Multi-Digit Multiplication & Area",
      review: [
        { q: "Compare using <, >, or = : 4,092 ___ 4,902", a: "4,092 < 4,902 (0 hundreds < 9 hundreds)." },
        { q: "Solve: 604 \u2212 258 = ___", a: "346 (regroup across tens/hundreds: 604 \u2212 258 = 346)." }
      ],
      current: [
        { q: "Use an area model to find 24 \xD7 16.", a: "384 (20\xD710=200, 20\xD76=120, 4\xD710=40, 4\xD76=24; 200+120+40+24 = 384)." },
        { q: "A rectangle has an area of 96 sq ft and a width of 6 ft. What is its length?", a: "16 ft (96 \xF7 6 = 16)." }
      ],
      local: [
        { q: "Casco Bay Lobster Traps: A Maine lobsterman hauls 18 trawls with 12 traps on each trawl. How many traps are hauled in total?", a: "216 traps (18 \xD7 12 = 18\xD710 + 18\xD72 = 180 + 36 = 216)." },
        { q: "Eastern Promenade Community Garden (Portland, ME): A rectangular garden bed measures 14 feet by 9 feet. What is its area and perimeter?", a: "Area = 126 sq ft (14 \xD7 9); Perimeter = 46 ft (2\xD714 + 2\xD79)." }
      ]
    }
  },
  "6\u20138": {
    "ratios-proportions": {
      focusName: "Ratios, Unit Rates & Proportions",
      review: [
        { q: "Evaluate: 3.6 \xF7 0.4 = ___", a: "9 (multiply both by 10 \u2192 36 \xF7 4 = 9)." },
        { q: "Simplify the expression: 4(2x + 3) \u2212 5x", a: "3x + 12 (distribute: 8x + 12 \u2212 5x = 3x + 12)." }
      ],
      current: [
        { q: "A recipe mixes 3 parts water to 2 parts concentrate. How many parts water are needed for 10 parts concentrate?", a: "15 parts water (scale factor 10 \xF7 2 = 5; 3 \xD7 5 = 15)." },
        { q: "Compare unit rates: Pack A has 6 notebooks for $9.00; Pack B has 8 notebooks for $11.20. Which is the better buy?", a: "Pack B ($1.40/notebook vs. Pack A at $1.50/notebook)." }
      ],
      local: [
        { q: "Casco Bay Ferry Speed (Portland, ME): A ferry travels 3.6 miles from Portland to Peaks Island in 18 minutes. What is its unit rate in miles per hour?", a: "12 mph (18 min = 0.3 hr; 3.6 \xF7 0.3 = 12 miles/hour)." },
        { q: "Maine Maple Syrup Ratio: It takes about 40 gallons of Maine sugar maple sap to boil down to 1 gallon of maple syrup. How many gallons of sap are needed to produce 6.5 gallons of syrup?", a: "260 gallons of sap (40 \xD7 6.5 = 260)." }
      ]
    },
    default: {
      focusName: "Linear Equations & Expressions",
      review: [
        { q: "Evaluate \u221212 + 19 \u2212 (\u22125).", a: "12 (\u221212 + 19 = 7; 7 + 5 = 12)." },
        { q: "Convert 7/20 to a decimal and a percent.", a: "0.35 and 35% (7\xD75 / 20\xD75 = 35/100)." }
      ],
      current: [
        { q: "Solve for x: 3x \u2212 7 = 20", a: "x = 9 (add 7 \u2192 3x = 27; divide by 3 \u2192 x = 9)." },
        { q: "Find the slope of the line passing through (2, 5) and (6, 17).", a: "m = 3 ((17 \u2212 5) / (6 \u2212 2) = 12 / 4 = 3)." }
      ],
      local: [
        { q: "Portland Metro Bus Pass: A monthly pass costs $30 plus $0 per ride, while single rides cost $2 each. Write and solve an equation to find how many rides make both options cost the same.", a: "2r = 30 \u2192 r = 15 rides." },
        { q: "Portland Head Light Tour Group: A van rental charges a $45 flat fee plus $12 per student ticket. If the total budget is $225, how many students can attend?", a: "15 students (45 + 12s = 225 \u2192 12s = 180 \u2192 s = 15)." }
      ]
    }
  },
  "9\u201312": {
    "linear-equations": {
      focusName: "Linear Modeling & Systems of Equations",
      review: [
        { q: "Factor completely: x\xB2 \u2212 5x \u2212 14", a: "(x \u2212 7)(x + 2) (since \u22127 + 2 = \u22125 and \u22127 \xD7 2 = \u221214)." },
        { q: "Solve the inequality and graph on a number line: \u22122x + 5 \u2264 13", a: "x \u2265 \u22124 (subtract 5 \u2192 \u22122x \u2264 8; divide by \u22122 and flip sign \u2192 x \u2265 \u22124)." }
      ],
      current: [
        { q: "Write the equation of the line perpendicular to y = (1/2)x + 3 that passes through (4, \u22121).", a: "y = \u22122x + 7 (perpendicular slope m = \u22122; \u22121 = \u22122(4) + b \u2192 b = 7)." },
        { q: "Solve the system: 2x + y = 11 and x \u2212 y = 4.", a: "(5, 1) (add equations: 3x = 15 \u2192 x = 5; 5 \u2212 y = 4 \u2192 y = 1)." }
      ],
      local: [
        { q: "Portland Sea Dogs Concession Fundraiser: A student club sells hot cocoa ($3) and Maine whoopie pies ($5). They sell 80 items total and earn $310. How many of each item did they sell?", a: "45 hot cocoas and 35 whoopie pies (c + w = 80 and 3c + 5w = 310 \u2192 2w = 70 \u2192 w = 35, c = 45)." },
        { q: "Acadia National Park Elevation & Temp: As hikers climb Cadillac Mountain (1,530 ft), air temperature drops roughly 3.5\xB0F per 1,000 ft of gain. If Bar Harbor (sea level) is 62\xB0F, write a linear model T(h) and predict the summit temperature.", a: "T(h) = 62 \u2212 0.0035h; at h = 1,530 ft, T \u2248 56.6\xB0F." }
      ]
    },
    default: {
      focusName: "Functions, Rate of Change & Data Modeling",
      review: [
        { q: "Given f(x) = 2x\xB2 \u2212 3x + 1, find f(\u22122).", a: "15 (2(4) \u2212 3(\u22122) + 1 = 8 + 6 + 1 = 15)." },
        { q: "Rewrite 3x + 4y = 24 in slope-intercept form.", a: "y = \u2212(3/4)x + 6." }
      ],
      current: [
        { q: "Find the average rate of change of g(x) = x\xB2 + 2x on the interval [1, 5].", a: "8 (g(1)=3, g(5)=35; (35 \u2212 3) / (5 \u2212 1) = 32 / 4 = 8)." },
        { q: "A town\u2019s solar output grows by 8% per year from 250 MWh. Write an exponential model P(t).", a: "P(t) = 250(1.08)^t." }
      ],
      local: [
        { q: "Casco Bay Tidal Range: Low tide at Portland Harbor is 0.4 ft at 6:00 AM and high tide reaches 9.8 ft at 12:15 PM (6.25 hrs later). Find the average rate of water-level rise in feet per hour.", a: "1.504 ft/hr ((9.8 \u2212 0.4) / 6.25 = 9.4 / 6.25 = 1.504 ft/hr)." },
        { q: "Maine Community Solar Savings: A Portland school saves $420/month after a $5,040 one-time panel setup contribution. Write a net-savings function S(m) and find the break-even month.", a: "S(m) = 420m \u2212 5040; break-even at m = 12 months." }
      ]
    }
  }
};
function _ehBuildMathSpiral(band, focus, customTopic) {
  const bandBank = _EH_MATH_SPIRAL_BANK[band] || _EH_MATH_SPIRAL_BANK["3\u20135"];
  const pack = bandBank[focus] || bandBank.default;
  const focusTitle = (customTopic || "").trim() || pack.focusName;
  const items = [
    { num: 1, tier: "Spiral Review", ...pack.review[0] },
    { num: 2, tier: "Spiral Review", ...pack.review[1] },
    { num: 3, tier: "Current Skill", ...pack.current[0] },
    { num: 4, tier: "Current Skill", ...pack.current[1] },
    { num: 5, tier: "Portland / Maine Real-World Problem", ...pack.local[0] },
    { num: 6, tier: "Portland / Maine Real-World Problem", ...pack.local[1] }
  ];
  return [
    `6-Item Tiered Math Spiral & Portland/Maine Word Problems (${band} \xB7 ${focusTitle})`,
    "Part A \u2014 Spiral Review (Items 1\u20132)",
    `1. ${items[0].q}
2. ${items[1].q}`,
    "Part B \u2014 Current Skill Practice (Items 3\u20134)",
    `3. ${items[2].q}
4. ${items[3].q}`,
    "Part C \u2014 Portland & Maine Real-World Word Problems (Items 5\u20136)",
    `5. ${items[4].q}
6. ${items[5].q}`,
    "UDL Representation Support\nEncourage students to show thinking with a number line, bar model, table, equation, or labeled sketch before writing the final answer.",
    "Worked Teacher Answer Key",
    items.map((it) => `${it.num}. [${it.tier}] ${it.a}`).join("\n")
  ].join("\n\n");
}
function EducatorMathSpiralLocal({ tr, changed, toolId = "math-spiral-local", toolLabel = "Math Spiral & Portland/Maine Word Problems", onRecordOutput = null }) {
  const [band, setBand] = React.useState("3\u20135");
  const [focus, setFocus] = React.useState("fractions");
  const [customTopic, setCustomTopic] = React.useState("");
  const spiralText = _ehBuildMathSpiral(band, focus, customTopic);
  const loadExample = () => {
    changed(true);
    setBand("3\u20135");
    setFocus("fractions");
    setCustomTopic("Fractions & Mixed Numbers");
  };
  return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("p", { className: "eh-note" }, tr("educator_hub.math_intro", "Generate a ready-to-print 6-item tiered math spiral: 2 review items, 2 current skill items, and 2 Portland/Maine real-world word problems with a worked teacher answer key.")), /* @__PURE__ */ React.createElement("div", { className: "eh-row eh-task-actions" }, /* @__PURE__ */ React.createElement("button", { type: "button", className: "eh-action", "data-task-example": "", onClick: loadExample }, tr("educator_hub.task_example", "Try an example")), /* @__PURE__ */ React.createElement("button", { type: "button", className: "eh-action", "data-task-clear": "", onClick: () => {
    changed(false);
    setCustomTopic("");
  } }, tr("educator_hub.iep_blank", "Start blank"))), /* @__PURE__ */ React.createElement("div", { className: "eh-task-grid" }, /* @__PURE__ */ React.createElement("label", null, tr("educator_hub.grade_band", "Grade band"), /* @__PURE__ */ React.createElement("select", { "data-math-field": "band", value: band, onChange: (e) => {
    changed();
    setBand(e.target.value);
  } }, /* @__PURE__ */ React.createElement("option", { value: "K\u20132" }, "K\u20132"), /* @__PURE__ */ React.createElement("option", { value: "3\u20135" }, "3\u20135"), /* @__PURE__ */ React.createElement("option", { value: "6\u20138" }, "6\u20138"), /* @__PURE__ */ React.createElement("option", { value: "9\u201312" }, "9\u201312"))), /* @__PURE__ */ React.createElement("label", null, tr("educator_hub.math_focus", "Math skill focus"), /* @__PURE__ */ React.createElement("select", { "data-math-field": "focus", value: focus, onChange: (e) => {
    changed();
    setFocus(e.target.value);
  } }, /* @__PURE__ */ React.createElement("option", { value: "fractions" }, "Fractions & Equal Shares"), /* @__PURE__ */ React.createElement("option", { value: "ratios-proportions" }, "Ratios, Rates & Proportions"), /* @__PURE__ */ React.createElement("option", { value: "linear-equations" }, "Linear Equations & Systems"), /* @__PURE__ */ React.createElement("option", { value: "default" }, "Core Operations, Area & Modeling"))), /* @__PURE__ */ React.createElement("label", null, tr("educator_hub.math_custom", "Custom unit label (optional)"), /* @__PURE__ */ React.createElement(
    "input",
    {
      "data-math-field": "customTopic",
      autoComplete: "off",
      maxLength: 120,
      dir: "auto",
      value: customTopic,
      placeholder: tr("educator_hub.ph_unit_title", "e.g. Unit 4 Equivalent Fractions"),
      onChange: (e) => {
        changed();
        setCustomTopic(e.target.value);
      }
    }
  ))), /* @__PURE__ */ React.createElement(
    EducatorOutput,
    {
      tr,
      title: tr("educator_hub.math_preview", "6-Item Math Spiral & Answer Key"),
      name: "math-spiral-portland-maine",
      text: spiralText,
      toolId,
      toolLabel,
      onRecordOutput
    }
  ));
}
const _EH_ROOM_PRESET_DETAILS = {
  "writing-coach": {
    title: "Writing Coach",
    rigor: "supportive",
    persona: "Socratic Writing Coach \u2014 ask one focused revision question at a time about claim, evidence, organization, or clarity. NEVER write or rewrite full paragraphs for the student.",
    starters: [
      'Paste one paragraph (no names!) and ask: "Which sentence needs stronger evidence?"',
      'Ask: "Does my topic sentence match the details in my paragraph?"'
    ]
  },
  "socratic-math": {
    title: "Socratic Math Tutor",
    rigor: "standard",
    persona: "Socratic Math Tutor \u2014 check the student\u2019s current step, praise valid reasoning, and offer one visual or strategy hint. NEVER reveal the final numerical answer.",
    starters: [
      'Share the step you tried first and ask: "Where should I look next?"',
      'Ask: "Can you give me a bar-model or number-line hint without giving the answer?"'
    ]
  },
  "debate-partner": {
    title: "Debate & Evidence Partner",
    rigor: "honors",
    persona: "Respectful Debate & Evidence Partner \u2014 ask the student to state a claim, request text/data evidence, and offer one age-appropriate counterargument to test their reasoning.",
    starters: [
      'State your claim + 1 piece of evidence, then ask: "What counterargument should I prepare for?"',
      'Ask: "Is my evidence strong enough, or what question might a skeptic ask?"'
    ]
  },
  "study-quiz-bot": {
    title: "Study Quiz Bot",
    rigor: "supportive",
    persona: "Adaptive Study Quiz Bot \u2014 ask ONE retrieval-practice question at a time on the approved topic, give a short hint after any missed attempt, and celebrate mastery.",
    starters: [
      'Type: "Quiz me with 1 question at a time on today\u2019s topic and give hints if I miss."',
      'Type: "Give me a true/false check and ask me to explain why."'
    ]
  },
  "character-chat": {
    title: "Historical / Book Character Chat",
    rigor: "standard",
    persona: "Historical / Book Character Roleplay \u2014 answer in character using ONLY historically accurate or text-grounded details appropriate for the grade band. Gently redirect off-topic questions back to class readings.",
    starters: [
      'Ask: "What challenge were you facing in this chapter/era, and why did you make that choice?"',
      'Ask: "Which event from our reading changed your perspective the most?"'
    ]
  }
};
const _EH_ROOM_GUARDRAILS = [
  { id: "hint-only", label: "Hint Only \u2014 Never Give Final Answer", rule: "NEVER provide the final answer or write finished student work; give at most one scaffolded hint or Socratic question per turn." },
  { id: "on-topic", label: "Stay Strictly On Topic", rule: "Stay strictly anchored to the teacher-assigned topic and class readings; politely redirect off-topic requests back to the task." },
  { id: "reading-cap", label: "Reading-Level Cap", rule: "Cap sentence length and vocabulary to the teacher-selected reading level." },
  { id: "zero-pii", label: "Zero-PII Reminder Banner", rule: "Display a permanent Zero-PII banner reminding learners never to type real names, student IDs, addresses, or personal data." }
];
function _ehReceiptChecksum(str) {
  let hash = 2166136261;
  const s = String(str || "");
  for (let i = 0; i < s.length; i++) {
    hash ^= s.charCodeAt(i);
    hash = Math.imul(hash, 16777619) >>> 0;
  }
  return "AF-" + hash.toString(16).toUpperCase().padStart(8, "0");
}
function EducatorStudentRoomPresets({ tr, changed, initialPreset = "writing-coach", toolId = "student-room-presets", toolLabel = "Guardrailed Student Room Launcher", onRecordOutput = null }) {
  const [presetId, setPresetId] = React.useState(_EH_ROOM_PRESET_DETAILS[initialPreset] ? initialPreset : "writing-coach");
  const [topic, setTopic] = React.useState("Equivalent Fractions & Visual Models");
  const [band, setBand] = React.useState("3\u20135");
  const [readingCap, setReadingCap] = React.useState("Grade 4\u20135");
  const [guardrails, setGuardrails] = React.useState(["hint-only", "on-topic", "reading-cap", "zero-pii"]);
  const [roomCode] = React.useState(() => "ROOM-" + String(Math.floor(1e3 + Math.random() * 9e3)));
  const [seatAlias, setSeatAlias] = React.useState("Learner A (De-identified)");
  const [sessionLog, setSessionLog] = React.useState("");
  const [applyStatus, setApplyStatus] = React.useState("");
  React.useEffect(() => {
    if (initialPreset && _EH_ROOM_PRESET_DETAILS[initialPreset]) setPresetId(initialPreset);
  }, [initialPreset]);
  const preset = _EH_ROOM_PRESET_DETAILS[presetId] || _EH_ROOM_PRESET_DETAILS["writing-coach"];
  const aiAvailable = _ehStaffAiUsable();
  const toggleGuardrail = (id) => {
    changed(true);
    setGuardrails((prev) => prev.includes(id) ? prev.filter((g) => g !== id) : [...prev, id]);
  };
  const activeGuardrailObjs = _EH_ROOM_GUARDRAILS.filter((g) => guardrails.includes(g.id));
  const cleanTopic = topic.trim() || "Class learning target";
  const socraticInstructions = [
    `[Teacher-Locked Preset: ${preset.title} | ${band}]`,
    `Topic Anchor: ${cleanTopic}`,
    `Role: ${preset.persona}`,
    ...activeGuardrailObjs.map((g) => `- LOCKED GUARDRAIL (${g.label}): ${g.id === "reading-cap" ? `Keep vocabulary and sentences at or below ${readingCap}.` : g.rule}`)
  ].join("\n");
  const roomConfigText = [
    `Guardrailed Student Room Instruction Slip \u2014 ${preset.title}`,
    `Room Code: ${roomCode} \xB7 Grade Band: ${band} \xB7 Reading Cap: ${guardrails.includes("reading-cap") ? readingCap : "Standard"}`,
    `Student-AI Gate Status: ${aiAvailable ? "Live Socratic AI Available (Subject to Host Student-AI Policy)" : "Offline / Guided Prompt-Slip Mode (Student AI Off \u2014 Safe Paper/Local Routine)"}`,
    guardrails.includes("zero-pii") ? "ZERO-PII STUDENT BANNER: Do NOT enter your real name, student ID, phone number, email, or personal stories. Use your class seat code only." : "",
    `Lesson Topic Anchor: ${cleanTopic}`,
    "Teacher-Locked Guardrails Active",
    activeGuardrailObjs.length ? activeGuardrailObjs.map((g) => `- [LOCKED] ${g.label}${g.id === "reading-cap" ? ` (${readingCap})` : ""}`).join("\n") : "- (Select at least one guardrail chip above before launching.)",
    "Student Starter Prompts (Pick One to Begin)",
    preset.starters.map((s, i) => `${i + 1}. ${s}`).join("\n"),
    "Socratic System Guardrail Instructions (For AlloFlow Socratic AI Room)",
    socraticInstructions
  ].filter(Boolean).join("\n\n");
  const logLines = String(sessionLog || "").split("\n").map((l) => l.trim()).filter(Boolean);
  const studentTurns = logLines.filter((l) => /^(student|learner|user)\s*:/i.test(l)).length;
  const coachTurns = logLines.filter((l) => /^(coach|tutor|ai|bot|model|character)\s*:/i.test(l)).length;
  const receiptBody = logLines.length ? [
    `AlloFlow Academic Integrity \u2014 Session Transcript Receipt`,
    `Room Code: ${roomCode} | Preset: ${preset.title} | Grade Band: ${band}`,
    `De-Identified Learner Alias: ${seatAlias.trim() || "Learner A"} (Zero-PII Verified)`,
    `Topic Anchor: ${cleanTopic}`,
    `Active Teacher-Locked Guardrails: ${activeGuardrailObjs.map((g) => g.label).join("; ") || "None selected"}`,
    `Session Metrics: ${logLines.length} total lines \xB7 ${studentTurns} learner turn(s) \xB7 ${coachTurns} coach turn(s)`,
    `Hint-Only Compliance: ${guardrails.includes("hint-only") ? "ENABLED (Scaffolded hints only \u2014 student authored final work)" : "Standard coaching mode"}`,
    "De-Identified Transcript Log",
    logLines.map((line, i) => `${i + 1}. ${line}`).join("\n"),
    "Academic Integrity Attestation",
    "Learner Reflection: I used hints to check my own thinking and wrote/solved my final work independently.",
    "Teacher Verification Initials: ________   Date: ____________"
  ].join("\n\n") : "";
  const receiptText = receiptBody ? `${receiptBody}

Verification Code: ${_ehReceiptChecksum(receiptBody)}` : "";
  const applyToSocraticRoom = () => {
    try {
      if (typeof window !== "undefined" && typeof window.dispatchEvent === "function") {
        window.dispatchEvent(new CustomEvent("alloflow:socratic-room-preset", {
          detail: {
            roomCode,
            presetId,
            presetTitle: preset.title,
            topic: cleanTopic,
            band,
            readingCap: guardrails.includes("reading-cap") ? readingCap : "",
            guardrails: [...guardrails],
            socraticRigorMode: preset.rigor,
            socraticAssessmentGuard: guardrails.includes("hint-only") ? "strict" : "guided",
            socraticCustomInstructions: socraticInstructions
          }
        }));
      }
      setApplyStatus(aiAvailable ? tr("educator_hub.room_applied_live", "Room guardrails prepared for Socratic AI Room ({code}). Host student-AI gate stays enforced.", { code: roomCode }) : tr("educator_hub.room_applied_offline", "Room slip prepared ({code}). Student AI is currently off on this device, so share or print the offline slip below.", { code: roomCode }));
    } catch (_) {
      setApplyStatus(tr("educator_hub.room_applied_fallback", "Room config ready below \u2014 copy or print the instruction slip."));
    }
  };
  const loadSampleLog = () => {
    changed(true);
    setSessionLog([
      "Learner: I think 2/4 is smaller than 1/2 because 4 is a bigger bottom number.",
      "Coach: Good noticing that the denominator is 4! Imagine cutting two identical granola bars \u2014 one into 2 equal pieces and one into 4 equal pieces. If you shade 2 of the 4 pieces, how much of the bar is shaded?",
      "Learner: Oh! Half of the bar is shaded, so 2/4 is actually equal to 1/2!",
      "Coach: You figured that out yourself! Can you test your rule on 3/6 and explain why it matches?"
    ].join("\n"));
  };
  return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("p", { className: "eh-note eh-caution", "data-room-zero-pii-note": "true" }, tr("educator_hub.room_privacy", "Zero-PII & Student-AI Safe: Teacher-configured room presets respect the host student-AI gate and never bypass Student AI-off policies. Never enter student names.")), /* @__PURE__ */ React.createElement("p", { className: "eh-note", "data-room-ai-status": aiAvailable ? "usable" : "gated" }, aiAvailable ? tr("educator_hub.room_ai_on", "Student-AI Gate Check: Configured AI detected for staff preview; student sessions still enforce host student-AI policy.") : tr("educator_hub.room_ai_off", "Student-AI Gate Check: Live AI is off or gated \u2014 this launcher generates offline-ready guardrailed prompt slips and academic integrity receipts.")), /* @__PURE__ */ React.createElement("fieldset", { className: "eh-paper" }, /* @__PURE__ */ React.createElement("legend", null, tr("educator_hub.room_choose_preset", "1. Choose 1-Click Guardrailed Room Preset")), /* @__PURE__ */ React.createElement("div", { className: "eh-chip-grid", role: "group", "aria-label": tr("educator_hub.room_choose_preset", "1. Choose 1-Click Guardrailed Room Preset") }, Object.entries(_EH_ROOM_PRESET_DETAILS).map(([id, meta]) => /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "button",
      key: id,
      className: "eh-action",
      "data-room-select-preset": id,
      "aria-pressed": presetId === id,
      onClick: () => {
        changed();
        setPresetId(id);
        setApplyStatus("");
      }
    },
    meta.title
  )))), /* @__PURE__ */ React.createElement("div", { className: "eh-task-grid" }, /* @__PURE__ */ React.createElement("label", null, tr("educator_hub.room_topic", "Lesson topic / reading anchor"), /* @__PURE__ */ React.createElement(
    "input",
    {
      "data-room-field": "topic",
      autoComplete: "off",
      maxLength: 160,
      dir: "auto",
      value: topic,
      placeholder: tr("educator_hub.ph_coach_topic", "e.g. Equivalent fractions, Harriet Tubman, Persuasive essay revision"),
      onChange: (e) => {
        changed();
        setTopic(e.target.value);
      }
    }
  )), /* @__PURE__ */ React.createElement("label", null, tr("educator_hub.grade_band", "Grade band"), /* @__PURE__ */ React.createElement("select", { "data-room-field": "band", value: band, onChange: (e) => {
    changed();
    setBand(e.target.value);
  } }, /* @__PURE__ */ React.createElement("option", { value: "K\u20132" }, "K\u20132"), /* @__PURE__ */ React.createElement("option", { value: "3\u20135" }, "3\u20135"), /* @__PURE__ */ React.createElement("option", { value: "6\u20138" }, "6\u20138"), /* @__PURE__ */ React.createElement("option", { value: "9\u201312" }, "9\u201312"))), /* @__PURE__ */ React.createElement("label", null, tr("educator_hub.room_reading_cap", "Reading-level cap"), /* @__PURE__ */ React.createElement("select", { "data-room-field": "readingCap", value: readingCap, onChange: (e) => {
    changed();
    setReadingCap(e.target.value);
  } }, /* @__PURE__ */ React.createElement("option", { value: "Grade 2\u20133" }, "Grade 2\u20133"), /* @__PURE__ */ React.createElement("option", { value: "Grade 4\u20135" }, "Grade 4\u20135"), /* @__PURE__ */ React.createElement("option", { value: "Grade 6\u20138" }, "Grade 6\u20138"), /* @__PURE__ */ React.createElement("option", { value: "Grade 9\u201312" }, "Grade 9\u201312")))), /* @__PURE__ */ React.createElement("fieldset", { className: "eh-paper" }, /* @__PURE__ */ React.createElement("legend", null, tr("educator_hub.room_guardrails_legend", "2. Teacher-Locked Guardrail Chips")), /* @__PURE__ */ React.createElement("div", { className: "eh-chip-grid" }, _EH_ROOM_GUARDRAILS.map((g) => {
    const active = guardrails.includes(g.id);
    return /* @__PURE__ */ React.createElement(
      "button",
      {
        type: "button",
        key: g.id,
        className: "eh-action eh-guardrail-chip",
        "data-room-guardrail": g.id,
        "aria-pressed": active,
        onClick: () => toggleGuardrail(g.id)
      },
      active ? "\u2713 " : "\u25CB ",
      g.label
    );
  })), /* @__PURE__ */ React.createElement("div", { className: "eh-row", style: { marginTop: ".75rem" } }, /* @__PURE__ */ React.createElement("button", { type: "button", className: "eh-action eh-main", "data-room-apply": "true", onClick: applyToSocraticRoom }, tr("educator_hub.room_apply_btn", "Prepare Guardrailed Socratic Room Config"))), applyStatus && /* @__PURE__ */ React.createElement("p", { className: "eh-note", role: "status", "data-room-apply-status": "true" }, applyStatus)), /* @__PURE__ */ React.createElement(
    EducatorOutput,
    {
      tr,
      title: tr("educator_hub.room_config_preview", "Shareable Room Config & Printable Instruction Slip"),
      name: "student-room-config",
      text: roomConfigText,
      toolId,
      toolLabel,
      onRecordOutput
    }
  ), /* @__PURE__ */ React.createElement("fieldset", { className: "eh-paper", "data-room-receipt-section": "true" }, /* @__PURE__ */ React.createElement("legend", null, tr("educator_hub.room_receipt_legend", "3. Academic Integrity \u2014 Session Transcript Receipt Generator")), /* @__PURE__ */ React.createElement("p", { className: "eh-note" }, tr("educator_hub.room_receipt_intro", "Paste a de-identified Socratic AI Room Log exchange below (no student names!) to generate a printable/downloadable Academic Integrity Receipt with turn counts and guardrail verification.")), /* @__PURE__ */ React.createElement("div", { className: "eh-row eh-task-actions" }, /* @__PURE__ */ React.createElement("button", { type: "button", className: "eh-action", "data-room-sample-log": "", onClick: loadSampleLog }, tr("educator_hub.room_sample_log", "Load sample de-identified room log")), /* @__PURE__ */ React.createElement("button", { type: "button", className: "eh-action", onClick: () => {
    setSessionLog("");
  } }, tr("educator_hub.iep_blank", "Clear log"))), /* @__PURE__ */ React.createElement("label", null, tr("educator_hub.room_alias", "De-identified learner alias / seat number"), /* @__PURE__ */ React.createElement(
    "input",
    {
      "data-room-field": "alias",
      autoComplete: "off",
      maxLength: 80,
      dir: "auto",
      value: seatAlias,
      placeholder: tr("educator_hub.ph_learner_seat", "e.g. Seat 14 or Learner A"),
      onChange: (e) => {
        changed();
        setSeatAlias(e.target.value);
      }
    }
  )), /* @__PURE__ */ React.createElement("label", null, tr("educator_hub.room_log_input", "Paste de-identified Socratic AI Room transcript"), /* @__PURE__ */ React.createElement(
    "textarea",
    {
      "data-room-field": "sessionLog",
      rows: 5,
      maxLength: 12e3,
      dir: "auto",
      value: sessionLog,
      placeholder: "Learner: ...\nCoach: ...",
      onChange: (e) => {
        changed();
        setSessionLog(e.target.value);
      }
    }
  )), /* @__PURE__ */ React.createElement(
    EducatorOutput,
    {
      tr,
      title: tr("educator_hub.room_receipt_preview", "Printable / Downloadable Session Transcript Receipt"),
      name: "session-transcript-receipt",
      text: receiptText,
      allowRefine: false,
      toolId,
      toolLabel,
      onRecordOutput
    }
  )));
}
function EducatorPlanning({ tr, onReports, ask, open, changed }) {
  const [draft, setDraft] = React.useState({});
  const [example, setExample] = React.useState(false);
  const first = React.useRef(null);
  const sections = [
    { title: tr("educator_hub.iep_begin", "Start with the learner"), fields: [
      [
        "strengths",
        tr("educator_hub.iep_strengths", "Strengths and interests"),
        tr("educator_hub.iep_strengths_ex", "Enjoys illustrated science articles and explains ideas clearly aloud.")
      ],
      [
        "voice",
        tr("educator_hub.iep_voice", "Learner and family priorities"),
        tr("educator_hub.iep_voice_ex", "The learner wants to choose articles. The family wants a simple way to notice growth.")
      ],
      [
        "baseline",
        tr("educator_hub.iep_baseline", "Current performance and evidence"),
        tr("educator_hub.iep_baseline_ex", "With a graphic organizer, the learner identified the main idea and a relevant detail in one of three short science passages this month.")
      ]
    ] },
    { title: tr("educator_hub.iep_goal", "Draft a measurable goal"), fields: [
      ["when", tr("educator_hub.iep_when", "By when?"), tr("educator_hub.iep_when_ex", "By the spring review")],
      ["support", tr("educator_hub.iep_condition", "Under what conditions or with what support?"), tr("educator_hub.iep_condition_ex", "given a new short science passage and a graphic organizer")],
      ["skill", tr("educator_hub.iep_skill", "What will the learner do?"), tr("educator_hub.iep_skill_ex", "the learner will state the main idea and identify one supporting detail orally or in writing")],
      ["target", tr("educator_hub.iep_target", "How often or how accurately?"), tr("educator_hub.iep_target_ex", "on four of five passages in each of three consecutive weekly checks.")]
    ] },
    { title: tr("educator_hub.iep_access", "Consider a support to try"), fields: [
      [
        "barrier",
        tr("educator_hub.iep_barrier", "What gets in the way during the task?"),
        tr("educator_hub.iep_barrier_ex", "The learner explains ideas aloud but has trouble organizing notes from several paragraphs.")
      ],
      [
        "strategy",
        tr("educator_hub.iep_strategy", "What could the learner try, and when?"),
        tr("educator_hub.iep_strategy_ex", "Offer a two-box organizer during science reading. Let the learner sketch or write in each box.")
      ],
      [
        "check",
        tr("educator_hub.iep_check", "How will you know whether it helps?"),
        tr("educator_hub.iep_check_ex", "Compare work samples and prompts needed. Ask the learner which format helps them connect a detail to the main idea.")
      ]
    ] },
    { title: tr("educator_hub.iep_monitor", "Plan the next review"), fields: [
      [
        "measure",
        tr("educator_hub.iep_method", "How will progress be measured?"),
        tr("educator_hub.iep_method_ex", "Use unfamiliar passages of similar length and difficulty. Record each attempt. Count it as successful only when the learner identifies both the idea and a relevant detail. Record prompts separately.")
      ],
      [
        "schedule",
        tr("educator_hub.iep_frequency", "Who will check, how often and when will the team review?"),
        tr("educator_hub.iep_frequency_ex", "The teacher checks five passages each week. Review work samples with the learner and family after six weeks.")
      ],
      [
        "question",
        tr("educator_hub.iep_team_question", "Question for the team"),
        tr("educator_hub.iep_team_ex", "Which organizer helps the learner explain the connection most independently?")
      ]
    ] }
  ];
  const content = (key) => (draft[key] || "").trim();
  const hasDraft = Object.values(draft).some((value) => value.trim());
  const setFields = (useExample) => {
    const fill = () => {
      setDraft(useExample ? Object.fromEntries(sections.flatMap((group) => group.fields.map(([id, , sample]) => [id, sample]))) : {});
      changed(false);
      setExample(useExample);
      first.current?.focus();
    };
    if (hasDraft) ask(tr("educator_hub.iep_replace", "Replace these planning notes? Keep a copy first if you need it."), fill, tr("educator_hub.replace_draft", "Replace draft"));
    else fill();
  };
  const missing = sections[1].fields.filter(([id]) => !content(id)).map(([, label2]) => label2);
  const pieces = sections[1].fields.map(([id]) => content(id));
  const separator = document.documentElement.dir === "rtl" ? "\u060C " : ", ";
  const goalText = missing.length || pieces.slice(0, 3).some((piece) => /[.?!؟]$/.test(piece)) ? pieces.filter(Boolean).join("\n") : [pieces[0], pieces[1], pieces[2] + " " + pieces[3]].map((text) => text.replace(/[,،]$/, "")).join(separator);
  const missingGoal = tr("educator_hub.iep_missing", "Still to consider") + " \xB7 " + missing.join(" ");
  const scope = tr("educator_hub.iep_scope", "Planning draft for team discussion only. This does not create an official IEP or decide eligibility or services.");
  const heading = tr("educator_hub.iep_draft", "IEP planning draft");
  const label = tr("educator_hub.iep_fiction", "Fictional example");
  const output = hasDraft ? [heading, example && label, scope, ...sections.map(({ title, fields }, i) => {
    const lines = fields.filter(([id]) => content(id)).map(([id, field]) => field + "\n" + content(id));
    if (i === 1) return [title, ...missing.length ? [...lines, missingGoal] : [goalText]].join("\n\n");
    return lines.length ? [title, ...lines].join("\n\n") : "";
  })].filter(Boolean).join("\n\n") : "";
  return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("p", { className: "eh-note eh-caution" }, tr("educator_hub.iep_privacy", "This draft is temporary. Use fictional or de-identified information only. Leave out names, IDs and records. Use your approved system for individual records.")), /* @__PURE__ */ React.createElement("p", { className: "eh-note" }, scope), /* @__PURE__ */ React.createElement("div", { className: "eh-row eh-task-actions" }, /* @__PURE__ */ React.createElement("button", { type: "button", className: "eh-action", "data-task-example": "", onClick: () => setFields(true) }, tr("educator_hub.iep_try", "Try a fictional example")), /* @__PURE__ */ React.createElement("button", { type: "button", className: "eh-action", "data-task-clear": "", onClick: () => setFields(false) }, tr("educator_hub.iep_blank", "Start blank"))), example && /* @__PURE__ */ React.createElement("p", { className: "eh-note", role: "status" }, tr("educator_hub.iep_example_notice", "This draft uses a fictional example. Start blank to create a separate draft.")), sections.map(({ title, fields }, i) => /* @__PURE__ */ React.createElement("fieldset", { key: i, className: "eh-paper" }, /* @__PURE__ */ React.createElement("legend", null, title), /* @__PURE__ */ React.createElement("div", { className: i === 1 ? "eh-task-grid eh-two" : "eh-task-grid" }, fields.map(([id, name]) => /* @__PURE__ */ React.createElement("label", { key: id }, name, /* @__PURE__ */ React.createElement(
    "textarea",
    {
      ref: id === "strengths" ? first : null,
      rows: i === 1 ? 3 : 5,
      dir: "auto",
      autoComplete: "off",
      spellCheck: false,
      value: draft[id] || "",
      maxLength: 1200,
      "data-iep-field": id,
      onChange: (e) => {
        changed();
        setDraft({ ...draft, [id]: e.target.value });
      }
    }
  )))), i === 1 && /* @__PURE__ */ React.createElement("div", { className: "eh-goal" }, /* @__PURE__ */ React.createElement("h4", null, tr("educator_hub.iep_goal_preview", "Goal preview")), goalText && /* @__PURE__ */ React.createElement("p", { "data-iep-goal": "", dir: "auto", style: { whiteSpace: "pre-wrap" } }, goalText), /* @__PURE__ */ React.createElement("div", { role: "status", className: "eh-note" }, missing.length ? missingGoal : tr("educator_hub.iep_compare", "Compare the target with the starting point. Can two observers recognize the same skill under the same conditions?"))))), /* @__PURE__ */ React.createElement("p", { className: "eh-note" }, tr("educator_hub.private_copy", "This page does not save your notes. Copies, files and printouts can remain on your device or printer. Keep them private.")), /* @__PURE__ */ React.createElement(EducatorOutput, { tr, name: "iep-planning-draft", title: heading, text: output }), typeof onReports === "function" && /* @__PURE__ */ React.createElement("details", { className: "eh-paper" }, /* @__PURE__ */ React.createElement("summary", null, tr("educator_hub.iep_report_help", "Looking for supporting reports?")), /* @__PURE__ */ React.createElement("p", null, tr("educator_hub.iep_reports_note", "Report Writer is separate. On a private screen, use its practice option or follow your existing workspace access process. These notes are not transferred.")), /* @__PURE__ */ React.createElement("button", { type: "button", className: "eh-action", "data-task-open": "reports", onClick: () => open(onReports) }, tr("educator_hub.open_report_writer", "Open Report Writer"))));
}
function _ehReadingValues() {
  let prefs;
  try {
    prefs = window.__alloReadingSettings?.get?.();
  } catch (_) {
  }
  const number = (key, low, high, fallback) => Number.isFinite(prefs?.[key]) ? Math.max(low, Math.min(high, prefs[key])) : fallback;
  return {
    baseFontSize: number("baseFontSize", 10, 48, 16),
    lineHeight: number("lineHeight", 1, 2.5, 1.6),
    letterSpacing: number("letterSpacing", 0, 0.2, 0),
    available: !!prefs && typeof window.__alloReadingSettings?.set === "function"
  };
}
function EducatorReading({ tr, onAdapt, settingsReady, open, onListen, speaking }) {
  const [original, setOriginal] = React.useState(_ehReadingValues);
  const [sample, setSample] = React.useState(original);
  const [undo, setUndo] = React.useState(null);
  const [message, setMessage] = React.useState("");
  const [line, setLine] = React.useState(-1);
  const passage = React.useRef(null);
  const size = React.useRef(null);
  const jump = (target) => {
    target.current?.focus({ preventScroll: true });
    target.current?.scrollIntoView?.({ block: "start" });
  };
  const sentences = [
    tr("educator_hub.reading_a", "A river carries sand and small stones."),
    tr("educator_hub.reading_b", "When the water slows down, some of the sand settles."),
    tr("educator_hub.reading_c", "Over time, new land can form where the river meets the sea.")
  ];
  const controls = [
    ["baseFontSize", tr("educator_hub.reading_size", "Text size"), 10, 48, 1, "px"],
    ["lineHeight", tr("educator_hub.reading_height", "Line spacing"), 1, 2.5, 0.1, ""],
    ["letterSpacing", tr("educator_hub.reading_letters", "Letter spacing"), 0, 0.2, 0.01, "em"]
  ];
  const modified = controls.map(([key]) => key).filter((key) => original[key] !== sample[key]);
  const reset = () => {
    const prefs = _ehReadingValues();
    setSample(prefs);
    setOriginal(prefs);
    setMessage("");
  };
  const adjust = (patch) => {
    setSample((prev) => ({ ...prev, ...patch }));
    setMessage("");
  };
  const apply = (restore) => {
    const live = _ehReadingValues();
    const from = restore ? undo.after : original;
    const to = restore ? undo.before : sample;
    const keys = restore ? undo.keys : modified;
    if (!live.available) {
      setMessage(tr("educator_hub.reading_unavailable", "Reading settings are unavailable. You can still try the sample."));
      return;
    }
    if (keys.some((key) => live[key] !== from[key])) {
      setMessage(tr("educator_hub.reading_changed", "These settings changed elsewhere. Use current settings to refresh this preview."));
      if (restore) setUndo(null);
      return;
    }
    const patch = Object.fromEntries(keys.map((key) => [key, to[key]]));
    try {
      window.__alloReadingSettings.set(patch);
      const after = { ...live, ...patch };
      setUndo(restore ? null : { before: live, after, keys });
      setSample(after);
      setOriginal(after);
      setMessage(restore ? tr("educator_hub.reading_undone", "Restored the previous text settings.") : tr("educator_hub.reading_applied", "Applied to AlloFlow on this device. You can undo this change here."));
    } catch (_) {
      setMessage(tr("educator_hub.reading_failed", "Could not apply settings. Check Reading & Display Settings."));
    }
  };
  return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("p", { className: "eh-note" }, tr("educator_hub.reading_intro", "Ask the reader what feels comfortable. Try one change at a time. Only the sample changes until you choose Apply.")), /* @__PURE__ */ React.createElement("div", { className: "eh-task-grid eh-two eh-read" }, /* @__PURE__ */ React.createElement("section", { className: "eh-paper" }, /* @__PURE__ */ React.createElement("h4", null, tr("educator_hub.reading_sample", "Sample passage")), /* @__PURE__ */ React.createElement("div", { "data-reading-sample": "", tabIndex: -1, ref: passage, className: "eh-passage", style: {
    fontSize: sample.baseFontSize + "px",
    lineHeight: sample.lineHeight,
    letterSpacing: sample.letterSpacing + "em"
  } }, sentences.map((sentence, n) => /* @__PURE__ */ React.createElement(React.Fragment, { key: n }, n > 0 ? " " : "", /* @__PURE__ */ React.createElement("span", { "data-current": line === n || void 0 }, sentence)))), /* @__PURE__ */ React.createElement("div", { className: "eh-row" }, /* @__PURE__ */ React.createElement("button", { type: "button", className: "eh-action eh-jump", "data-sample-settings": "", onClick: () => jump(size) }, tr("educator_hub.reading_to_controls", "Go to text controls")), onListen && /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "button",
      className: "eh-action",
      "data-sample-listen": "",
      "aria-pressed": speaking,
      onClick: () => onListen(sentences.join(" "), document.documentElement.lang)
    },
    /* @__PURE__ */ React.createElement(EducatorIcon, { name: speaking ? "StopCircle" : "Volume2", size: 17, fallback: "\u266A" }),
    speaking ? tr("common.stop", "Stop") : tr("educator_hub.read_sample", "Read sample aloud")
  ), /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "button",
      "data-sample-guide": "",
      className: "eh-action",
      "aria-pressed": line >= 0,
      onClick: () => setLine(line < 0 ? 0 : -1)
    },
    tr("educator_hub.sentence_guide", "Highlight a sentence")
  )), line >= 0 && /* @__PURE__ */ React.createElement("div", { className: "eh-row" }, /* @__PURE__ */ React.createElement("button", { type: "button", "data-sample-next": "", className: "eh-action", onClick: () => setLine((line + 1) % sentences.length) }, tr("educator_hub.sentence_next", "Next sentence")), /* @__PURE__ */ React.createElement("span", { className: "eh-note", role: "status" }, tr("educator_hub.sentence_n", "Sentence {n} of {total}", { n: line + 1, total: sentences.length })))), /* @__PURE__ */ React.createElement("section", { className: "eh-paper" }, /* @__PURE__ */ React.createElement("h4", null, tr("educator_hub.reading_adjust", "Try different spacing")), controls.map(([key, label, min, max, step, unit]) => /* @__PURE__ */ React.createElement("div", { className: "eh-slider", key }, /* @__PURE__ */ React.createElement("label", { htmlFor: "eh-" + key }, label), /* @__PURE__ */ React.createElement("span", null, sample[key], unit), /* @__PURE__ */ React.createElement(
    "input",
    {
      id: "eh-" + key,
      ref: key === "baseFontSize" ? size : null,
      "data-sample-control": key,
      type: "range",
      min,
      max,
      step,
      value: sample[key],
      "aria-valuetext": sample[key] + unit,
      onChange: (e) => adjust({ [key]: Number(e.target.value) })
    }
  ))), /* @__PURE__ */ React.createElement("div", { className: "eh-row" }, /* @__PURE__ */ React.createElement("button", { type: "button", className: "eh-action", "data-sample-room": "", onClick: () => adjust({
    baseFontSize: Math.max(sample.baseFontSize, 20),
    lineHeight: Math.max(sample.lineHeight, 1.8),
    letterSpacing: Math.max(sample.letterSpacing, 0.06)
  }) }, tr("educator_hub.reading_space", "Try more space")), /* @__PURE__ */ React.createElement("button", { type: "button", className: "eh-action", "data-sample-reset": "", onClick: reset }, tr("educator_hub.reading_current", "Use current settings")), /* @__PURE__ */ React.createElement("button", { type: "button", className: "eh-action eh-jump", "data-sample-jump": "", onClick: () => jump(passage) }, tr("educator_hub.reading_to_sample", "Check the sample"))))), /* @__PURE__ */ React.createElement("div", { className: "eh-paper" }, /* @__PURE__ */ React.createElement("p", null, original.available ? tr("educator_hub.reading_scope", "Apply only the text size and spacing you changed to AlloFlow on this device. Read-aloud and sentence highlighting are just for this sample.") : tr("educator_hub.reading_unavailable", "Reading settings are unavailable. You can still try the sample.")), original.available && /* @__PURE__ */ React.createElement("div", { className: "eh-row" }, /* @__PURE__ */ React.createElement("button", { type: "button", "data-sample-apply": "", className: "eh-action eh-main", disabled: !modified.length, onClick: () => apply(false) }, tr("educator_hub.reading_apply", "Apply to AlloFlow")), undo && /* @__PURE__ */ React.createElement("button", { type: "button", "data-sample-undo": "", className: "eh-action", onClick: () => apply(true) }, tr("educator_hub.reading_undo", "Undo last change"))), /* @__PURE__ */ React.createElement("p", { role: "status", className: "eh-note" }, message)), settingsReady && /* @__PURE__ */ React.createElement("p", { className: "eh-note" }, tr("educator_hub.reading_more", "Use the Aa button above for more reading settings, including fonts and the reading ruler. Changes in that menu apply immediately.")), typeof onAdapt === "function" && /* @__PURE__ */ React.createElement("button", { type: "button", "data-task-open": "adaptation", className: "eh-action", onClick: () => open(onAdapt) }, tr("educator_hub.reading_adapt", "Open Text Adaptation for your own passage")));
}
const educatorTaskStyles = `
.eh-dialog .eh-task{color:var(--eh-text);max-width:56rem;margin-inline:auto;font-size:1rem}
.eh-dialog .eh-task-head{padding-bottom:.75rem;margin-bottom:.75rem;border-bottom:1px solid var(--eh-edge)}
.eh-dialog .eh-task h3{font-size:1.45rem;line-height:1.22;letter-spacing:-.02em;color:var(--eh-text);font-weight:800}
.eh-dialog .eh-task :is(h4,legend){font-size:1.05rem;font-weight:760;line-height:1.35;color:var(--eh-text);margin:0}
.eh-dialog .eh-task :is(p,ul){margin:.45rem 0 .75rem}
.eh-dialog .eh-task ul{padding-inline-start:1.2rem;list-style:disc}
.eh-dialog .eh-task li+li{margin-block-start:.45rem}
.eh-dialog .eh-task .eh-note{font-size:.92rem}
.eh-dialog .eh-task .eh-caution{padding:.8rem 1rem;border-inline-start:.25rem solid var(--eh-brand);background:var(--eh-soft);color:var(--eh-text)}
.eh-dialog .eh-task .eh-row{gap:.55rem;margin-block:.55rem;min-width:0}
.eh-dialog .eh-task :is(.eh-action,select){font-size:.94rem;min-height:44px;border:1px solid var(--eh-muted);font-weight:650;white-space:normal;min-width:0}
.eh-dialog .eh-task .eh-action:not(:disabled):hover{background:var(--eh-accent);border-color:var(--eh-brand)}
.eh-dialog .eh-task button:disabled{cursor:not-allowed}
#educator-hub-dialog .eh-task :is(.eh-main,.eh-switch [aria-pressed=true]){background:var(--eh-brand);color:var(--eh-face);border-color:var(--eh-brand)}
#educator-hub-dialog .eh-task :is(.eh-main,.eh-switch [aria-pressed=true]):hover{background:var(--eh-text);color:var(--eh-face)}
.eh-dialog .eh-task .eh-switch{border-bottom:1px solid var(--eh-edge);padding-block:.55rem .85rem;margin-bottom:1rem}
.eh-dialog .eh-task-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,15rem),1fr));gap:1rem;margin:1rem 0}
.eh-dialog .eh-task-grid.eh-two{grid-template-columns:repeat(2,minmax(0,1fr))}
.eh-dialog .eh-task .eh-paper{min-width:0;border:1px solid var(--eh-edge);border-radius:.9rem;background:var(--eh-soft);padding:1rem;margin-block:1rem}
.eh-dialog .eh-task .eh-task-grid>.eh-paper{margin:0;display:flex;flex-direction:column;align-items:stretch}
.eh-dialog .eh-task-grid>.eh-paper>p{flex-grow:1}
.eh-dialog .eh-task fieldset.eh-paper{padding-top:.55rem;margin-top:1.25rem}
.eh-dialog .eh-task .eh-paper>legend{padding-inline:.25rem}
.eh-dialog .eh-task .eh-paper>.eh-task-grid:last-child{margin-bottom:0}
.eh-dialog .eh-task .eh-document{font-size:1rem;white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.55;unicode-bidi:plaintext}
.eh-dialog .eh-task .eh-output .eh-document{border-top:1px solid var(--eh-edge);padding-block-start:.8rem;margin-top:.8rem}
.eh-dialog .eh-task label{display:block;font-size:.94rem;font-weight:680;min-width:0;color:var(--eh-text);line-height:1.4}
.eh-dialog .eh-task .eh-grow{flex:1 1 15rem}
.eh-dialog .eh-task .eh-check-row{display:flex;align-items:center;gap:.55rem;margin:.6rem 0;cursor:pointer}
.eh-dialog .eh-task .eh-check-row input[type=checkbox]{width:1.25rem;height:1.25rem;min-height:0;margin:0;accent-color:var(--eh-brand);flex:none}
.eh-dialog .eh-task .eh-chip-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,13.5rem),1fr));gap:.55rem;margin-top:.65rem}
.eh-dialog .eh-task .eh-check-card{display:flex;align-items:center;gap:.55rem;padding:.55rem .7rem;border:1px solid var(--eh-edge);border-radius:.65rem;background:var(--eh-face);cursor:pointer;min-height:44px}
.eh-dialog .eh-task .eh-check-card input[type=checkbox]{width:1.2rem;height:1.2rem;min-height:0;margin:0;accent-color:var(--eh-brand);flex:none}
.eh-dialog .eh-task :is(input:not([type=range]):not([type=checkbox]),select,textarea){display:block;width:100%;min-height:44px;padding:.58rem .7rem;border:1px solid var(--eh-muted);border-radius:.5rem;background:var(--eh-face);color:var(--eh-text);margin-block-start:.35rem;font-size:1rem;font-weight:400;line-height:1.45;box-sizing:border-box}
.eh-dialog .eh-task textarea{resize:vertical;min-height:5rem}
.eh-dialog .eh-task summary{cursor:pointer;min-height:44px;padding-block:.6rem;font-weight:680;color:var(--eh-brand)}
.eh-dialog .eh-task :is(.eh-slider,.eh-goal){margin-block-start:.7rem}
.eh-dialog .eh-slider{display:grid;grid-template-columns:1fr auto;align-items:center;gap:.1rem .55rem}
.eh-dialog .eh-slider span{color:var(--eh-brand);font-variant-numeric:tabular-nums;font-weight:700}
.eh-dialog .eh-slider input{grid-column:1/-1;min-width:0;width:100%;height:44px;accent-color:var(--eh-brand)}
.eh-dialog .eh-task .eh-passage{flex:1;color:var(--eh-text);background:var(--eh-face);padding:1rem;border-radius:.5rem;border:1px solid var(--eh-edge);margin-top:1rem;overflow-wrap:anywhere}
.eh-dialog .eh-task .eh-passage span{font:inherit!important;letter-spacing:inherit!important}
.eh-dialog .eh-task .eh-passage [data-current]{background:var(--eh-accent);text-decoration:underline solid var(--eh-brand) .1em;text-underline-offset:.18em}
.eh-dialog .eh-task .eh-refine-bar{margin-top:.85rem;padding-top:.75rem;border-top:1px dashed var(--eh-edge)}
.eh-dialog .eh-task .eh-refine-label{display:block;font-size:.86rem;font-weight:750;color:var(--eh-muted);margin-bottom:.35rem}
.eh-dialog .eh-task .eh-refine-select{width:auto;max-width:15rem;display:inline-block;margin:0}
.eh-dialog .eh-task .eh-jeopardy-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:.5rem;margin-top:.6rem}
.eh-dialog .eh-task .eh-jeopardy-col{display:flex;flex-direction:column;gap:.4rem}
.eh-dialog .eh-task .eh-jeopardy-head{font-weight:780;font-size:.86rem;text-align:center;padding:.45rem .35rem;border-radius:.5rem;background:var(--eh-accent);color:var(--eh-text);border:1px solid var(--eh-edge)}
.eh-dialog .eh-task .eh-jeopardy-tile{width:100%;font-weight:800;font-variant-numeric:tabular-nums}
.eh-dialog .eh-task .eh-guardrail-chip{justify-content:flex-start;text-align:start}
@media(max-width:680px){.eh-dialog .eh-task .eh-jeopardy-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
.eh-dialog .eh-task :focus-visible{outline:3px solid var(--eh-brand);outline-offset:3px}
[dir=rtl] .eh-task [data-task-back] svg{transform:scaleX(-1)}
@media(max-width:740px){
  .eh-dialog .eh-task-grid.eh-two{grid-template-columns:minmax(0,1fr)}
  .eh-dialog .eh-task .eh-paper{padding:.8rem}
  .eh-dialog .eh-task .eh-task-head h3{font-size:1.18rem}
  .eh-dialog .eh-task .eh-row .eh-action{padding-inline:.65rem}
  .eh-dialog .eh-task .eh-switch .eh-action{flex:1 1 8rem}
}
.eh-dialog .eh-task .eh-jump{display:none}
.eh-dialog .eh-task .eh-slider{grid-template-columns:minmax(0,1fr) auto}
.eh-dialog .eh-task .eh-paper,.eh-dialog .eh-task .eh-passage{padding-inline:min(1rem,16px)}
@container educator (max-width:38rem){
  .eh-dialog .eh-task-grid.eh-two{grid-template-columns:minmax(0,1fr)}
  .eh-dialog .eh-task .eh-jump{display:inline-flex}
  .eh-dialog .eh-task .eh-row .eh-action{padding-inline:min(.65rem,10px);max-width:100%}
  .eh-dialog .eh-task .eh-read .eh-paper{padding-inline:8px}
  .eh-dialog .eh-task .eh-passage{padding:8px 5px}
}
@media(max-width:460px){
  .eh-overlay:has(.eh-task){padding:4px}
  .eh-dialog:has(.eh-task){height:97dvh;border-radius:12px}
  .eh-dialog:has(.eh-task) .eh-scroll{padding-inline:8px}
  .eh-dialog .eh-task .eh-paper,.eh-dialog .eh-task :is(textarea,select,input:not([type=range])){padding-inline:8px}
}
@media(forced-colors:active){.eh-task .eh-action[aria-pressed=true]{outline:2px solid Highlight}.eh-task .eh-passage [data-current]{text-decoration:underline}}
`;

  window.AlloModules = window.AlloModules || {};
  window.AlloModules.EducatorHubModal = { EducatorHubModal: EducatorHubModal };
  console.log('[CDN] EducatorHubModal loaded');
})();
