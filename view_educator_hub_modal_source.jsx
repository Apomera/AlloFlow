var _alloS2PropT = null;
function _alloS2T(key, fallback, params) {
  var fn = (typeof _alloS2PropT === 'function' ? _alloS2PropT : null) || (typeof window !== 'undefined' && typeof window.__alloT === 'function' ? window.__alloT : null);
  var val = null;
  if (fn) {
    try { val = params !== undefined ? fn(key, params) : fn(key); } catch (_) { val = null; }
  }
  var out = (typeof val === 'string' && val.trim() && val !== key) ? val : fallback;
  if (params && typeof params === 'object' && typeof out === 'string') {
    Object.keys(params).forEach(function (name) { out = out.split('{' + name + '}').join(String(params[name])); });
  }
  return out;
}
/**
 * AlloFlow — Educator Hub Modal Module
 *
 * The host owns the launchers. Shortcuts and routines use only tools
 * actually available in this role and build.
 */
function EducatorIcon({ name, size = 20, fallback = '•' }) {
  const Icon = typeof window !== 'undefined' && window.AlloIcons?.[name];
  return <span className="eh-icon" aria-hidden="true">{Icon ? <Icon size={size} strokeWidth={1.9} /> : fallback}</span>;
}

// Match task words in any order, including common names missing from the
// card copy. Ignore optional Arabic vowel marks without changing the displayed query.
function _educatorSearchText(value) {
  return String(value || '').toLowerCase().normalize('NFD')
    .replace(/([a-z])[\u0300-\u036f]+/g, '$1').normalize('NFC')
    .replace(/[\u0640\u064b-\u0652\u0670]/g, '')
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim();
}
function _educatorSearchTerms(query) {
  const original = _educatorSearchText(query).split(' ').filter(Boolean);
  const trimmed = original.filter(word => !/^(a|an|the|me|my|please|can|you|to|i|how|do|could|make|create|build|give|run|find|crear|hacer|una|un|el|la|por|favor)$/.test(word));
  return trimmed.length && trimmed.length < original.length ? [original, trimmed] : [original];
}
function _educatorMatches(text, terms) {
  return terms.length > 0 && terms.every(term => /^(rti|abc|iep|pei|cbm|aac|mtss|fba|bip|pd|pdf|udl|qr)$/.test(term)
    ? (' ' + text + ' ').includes(' ' + term + ' ') : text.includes(term));
}
// Only an explicit task changes a card's destination. A partial match can
// surface the tool without changing the default for generic searches.
const _educatorTasks = {
  exit: ['exit ticket', 'exit slip', 'quick check', 'boleto de salida', 'ticket de salida', 'بطاقة خروج', 'بطاقة الخروج'],
  schedule: ['visual schedule', 'picture schedule', 'horario visual', 'agenda visual', 'جدول مصور'],
  quickboards: ['first then', 'first then board', 'firstthen', 'primero despues', 'primero luego', 'أولا ثم'],
  board: ['communication board', 'aac board', 'tablero de comunicacion', 'لوحة تواصل'],
};
function _educatorTask(query) {
  const choices = _educatorSearchTerms(query);
  const phrase = choices[choices.length - 1].join(' ');
  return Object.keys(_educatorTasks).find(key => _educatorTasks[key].includes(phrase));
}
const _educatorRoutineTerms = {
  check: _educatorTasks.exit.join(' ') + ' check understanding',
  visual: _educatorTasks.schedule.join(' '),
};
const _educatorKeywords = {
  lesson: 'lesson plan planning differentiation scaffold allobot objectives',
  lumen: 'find evidence research citations references sources analyze data',
  document: 'document builder create export download print handout slides worksheet pdf',
  whiteboard: 'draw drawing sketch diagram graphic organizer brainstorming concept map',
  throughline: 'unit planning curriculum lesson sequence map standards throughline',
  'text-adaptation': 'adapt text simplify simplified level reading passage original supports adaptar texto simplificar nivelar lectura pasaje تبسيط النص تكييف النص',
  'page-designer': 'allostudio design flyers posters worksheet handout layout',
  'video-studio': 'screen recording video captions subtitles screencast',
  'symbol-studio': ['picture cards supports icons aac', ..._educatorTasks.schedule, ..._educatorTasks.quickboards, ..._educatorTasks.board].join(' '),
  allosheet: 'spreadsheet table chart data analysis csv excel',
  directions: 'lesson directions choice board instructions checklist steps response options student choice',
  'teaching-workspace': 'present teach live rehearse projector paper responses classroom routines read aloud lesson notes vocabulary key terms ' + _educatorTasks.exit.join(' '),
  'polls-signups': 'quick live poll exit ticket word cloud survey signups signup parent conference meeting qr',
  rubrics: 'rubrics scoring guide assessment criteria levels descriptors give feedback checklist write design grade with use edit rubricas criterios de evaluacion construir escala retroalimentacion سلم تقدير معايير التقييم روبرك',
  gradebook: 'gradebook grade book saved grades export csv scores marks submission inbox grade assignments class results libro de calificaciones calificador registro notas سجل الدرجات دفتر العلامات',
  'reading-supports': 'dyslexia dyslexic reading supports help with for reader line letter spacing ruler text size fonts read aloud accommodations dislexia apoyo para con lectura espaciado leer voz alta عسر القراءة صعوبات القراءة تباعد الخط',
  'iep-planning': 'iep help write writing draft goals meeting preparation individual education plan individualized education program team supports accommodations progress monitoring pei preparar escribir ayuda plan programa de educacion individualizado metas redactar خطة البرنامج التربوية الفردية أهداف كتابة ساعدني في إعداد برنامج تربوي فردي',
  'teacher-dashboard': 'student work class quiz results submissions give feedback review progress trends dashboard grades small groups',
  'assessment-center': 'progress monitoring rti mtss cbm intervention screening curriculum based measurement probes math fluency reading seguimiento del progreso متابعة التقدم',
  'dynamic-assessment': 'test teach retest graduated prompts learning potential iep goals',
  'behavior-lens': 'abc fba bip behavior behaviour observations intervention positive supports dbr',
  'report-writer': 'clinical report writing assessment narrative review',
  'pdf-accessibility': 'fix accessible files remediation pdf word docx powerpoint pptx saved project json audit',
  'accessibility-lab': 'student preview accessibility wcag keyboard screen reader simulate contrast',
  'community-catalog': 'shared resources open lessons templates library oer',
  'research-suite': 'studies study irb consent instruments survey fidelity',
  'professional-development': 'professional learning training pd course certificate',
  'leadership-hub': 'admin principal walkthroughs meetings leadership school equity teacher evaluation',
  'school-rewards': 'recognition points rewards prize shop pbis',
  'communications-studio': 'letters family parent update email newsletter report card comments draft translate translation',
  'family-bridge': 'translation translate interpreter multilingual family parent conference languages',
};

function _educatorRoutines(tr) {
  return [
    {
      id: 'lesson', icon: 'Presentation',
      title: tr('educator_hub.routine_lesson', 'Plan and rehearse a lesson'),
      outcome: tr('educator_hub.outcome_lesson', 'Prepare a learning goal, response choices and a short rehearsal.'),
      steps: [
        ['lesson', tr('educator_hub.step_lesson_goal', 'Choose one idea students should understand. Ask AlloBot for a lesson with a worked example, or use a lesson you already have.')],
        ['directions', tr('educator_hub.step_lesson_choice', 'Write the goal in student language. Offer two ways to show the same idea, such as a sketch with labels or a spoken explanation.')],
        ['teaching-workspace', tr('educator_hub.step_lesson_rehearse', 'Rehearse the first prompt. Check what students will see and try the paper response option before you present.')],
      ],
    },
    {
      id: 'check', icon: 'ListChecks',
      title: tr('educator_hub.routine_check', 'Check understanding and reteach'),
      outcome: tr('educator_hub.outcome_check', 'Use a three-part exit ticket to decide what to model next.'),
      steps: [
        ['teaching-workspace', tr('educator_hub.step_check_exit', 'Try the exit ticket on paper or on screen. Ask for an example, a reason and a second attempt with a new example.'), 'exit'],
        ['teacher-dashboard', tr('educator_hub.step_check_evidence', 'Compare a few responses with the goal. Use the work you collected if it is outside the dashboard. Check whether the barrier was the concept or how students could respond.')],
        ['whiteboard', tr('educator_hub.step_check_reteach', 'Model one missed connection with a diagram. Use a fresh example to see whether the explanation changes.')],
      ],
    },
    {
      id: 'access', icon: 'Eye',
      title: tr('educator_hub.routine_access', 'Make a handout easier to use'),
      outcome: tr('educator_hub.outcome_access', 'Remove a reading barrier and check the revised handout.'),
      steps: [
        ['pdf-accessibility', tr('educator_hub.step_access_audit', 'Choose your file. Check the headings, reading order and text alternatives, then save the revised version.')],
        ['page-designer', tr('educator_hub.step_access_design', 'If the layout is still crowded, make a simpler version. Keep the same learning goal and leave space to draw or write.')],
        [null, tr('educator_hub.step_access_verify', 'Open the saved copy. Zoom in, use the keyboard and read the directions aloud. Check that someone can complete the task without relying on color alone.')],
      ],
    },
    {
      id: 'visual', icon: 'Layout',
      title: tr('educator_hub.routine_visual', 'Build a visual schedule'),
      outcome: tr('educator_hub.outcome_visual', 'Create a short sequence a learner can follow independently.'),
      steps: [
        ['whiteboard', tr('educator_hub.step_visual_map', 'Sketch the first three actions in order. Use one familiar verb for each, such as choose, read and share.')],
        ['symbol-studio', tr('educator_hub.step_visual_symbol', 'Pair each verb with a familiar picture. Check that the learner recognizes the action before using the picture as a cue.')],
        ['page-designer', tr('educator_hub.step_visual_try', 'Place the words and pictures side by side. Print a copy and ask the learner to show what comes next. Revise any unclear cue.')],
      ],
    },
    {
      id: 'support', icon: 'Target',
      title: tr('educator_hub.routine_support', 'Review an intervention'),
      outcome: tr('educator_hub.outcome_support', 'Compare evidence and choose one support to try again.'),
      steps: [
        ['assessment-center', tr('educator_hub.step_support_progress', 'Compare work on the same skill across dates. Check the number of opportunities and which supports were available.')],
        ['dynamic-assessment', tr('educator_hub.step_support_prompt', 'Try a similar task with a small prompt, then a new one without it. Notice what the learner can do independently.')],
        ['assessment-center', tr('educator_hub.step_support_next', 'Choose one adjustment. Record what you will look for and when to check again. Discuss other explanations with your team before making a decision.')],
      ],
    },
    {
      id: 'family', icon: 'MessageSquare',
      title: tr('educator_hub.routine_family', 'Prepare for a family conversation'),
      outcome: tr('educator_hub.outcome_family', 'Bring a strength, an example and a question for the family.'),
      steps: [
        ['teacher-dashboard', tr('educator_hub.step_family_strength', 'Find one example of growth in the work. Describe what the learner did and the support that helped.')],
        ['communications-studio', tr('educator_hub.step_family_draft', 'Use de-identified notes to draft a short update. Explain one next step in plain language and check the facts before sharing.')],
        ['family-bridge', tr('educator_hub.step_family_listen', 'Ask what works at home. If using translation, confirm the meaning together and agree on one follow-up.')],
      ],
    },
  ];
}

function _educatorQuickToolCategories(tr) {
  return [
    { id: 'all', label: tr('educator_hub.qt_cat_all', 'All') },
    { id: 'plan', label: tr('educator_hub.qt_cat_plan', 'Plan & Differentiate') },
    { id: 'assess', label: tr('educator_hub.qt_cat_assess', 'Assess & Feedback') },
    { id: 'family', label: tr('educator_hub.qt_cat_family', 'Families & Multilingual') },
    { id: 'sped', label: tr('educator_hub.qt_cat_sped', 'SpEd / IEP & Student Rooms') },
  ];
}

const _EDUCATOR_START_HERE_DEFAULTS = [
  { id: 'writing-feedback', key: 'educator_hub.qt_start_writing_feedback', fallback: 'Rubric Writing Feedback' },
  { id: 'fast-rubric', key: 'educator_hub.qt_start_fast_rubric', fallback: 'Fast Rubric Builder' },
  { id: 'family-email', key: 'educator_hub.qt_start_family_email', fallback: 'Parent / Family Email Composer' },
  { id: 'lesson', key: 'educator_hub.qt_start_lesson_builder', fallback: 'Lesson Builder' },
];

function _educatorQuickToolDefs(tr) {
  return [
    {
      id: 'family-email', kind: 'task', group: 'new', category: 'family', icon: 'Mail',
      title: tr('educator_hub.qt_family_email_title', 'Parent / Family Email Composer'),
      desc: tr('educator_hub.qt_family_email_desc', 'Draft de-identified family emails in 6 PPS languages with side-by-side English and Google Docs copy.'),
      keywords: 'parent email family email multilingual caregiver message spanish arabic somali french portuguese',
    },
    {
      id: 'accommodations-504', kind: 'task', group: 'new', category: 'sped', icon: 'ShieldCheck',
      title: tr('educator_hub.qt_504_title', '504 & IEP Accommodation Suggester'),
      desc: tr('educator_hub.qt_504_desc', 'Select access barriers to draft Presentation, Response, Setting, and Timing supports.'),
      keywords: '504 accommodation accommodations suggester udl barrier supports classroom modifications',
    },
    {
      id: 'transcript-quiz', kind: 'task', group: 'new', category: 'assess', icon: 'ListChecks',
      title: tr('educator_hub.qt_transcript_quiz_title', 'Video / Transcript → Quiz Builder'),
      desc: tr('educator_hub.qt_transcript_quiz_desc', 'Paste a video transcript or captions to generate student questions, answer key, and UDL starters.'),
      keywords: 'video quiz transcript quiz captions youtube quiz builder comprehension questions',
    },
    {
      id: 'real-world-hook', kind: 'task', group: 'new', category: 'plan', icon: 'Sparkles',
      title: tr('educator_hub.qt_hook_title', 'Real-World Hook & Multiple Explanations'),
      desc: tr('educator_hub.qt_hook_desc', 'Create a 3-minute lesson hook plus analogy, visual model, and plain-language explanations.'),
      keywords: 'real world hook multiple explanations analogy misconception lesson opener engage',
    },
    {
      id: 'fast-rubric', kind: 'task', group: 'new', category: 'assess', icon: 'Scale',
      title: tr('educator_hub.qt_fast_rubric_title', 'Fast Rubric Builder'),
      desc: tr('educator_hub.qt_fast_rubric_desc', 'Generate a 3- or 4-level standards-aligned rubric table and copy formatted for Google Docs.'),
      keywords: 'fast rubric rubric builder rubric generator 4 level rubric google docs table',
    },
    {
      id: 'writing-feedback', kind: 'task', group: 'new', category: 'assess', icon: 'Edit',
      title: tr('educator_hub.qt_writing_feedback_title', 'Writing Feedback ("Glow / Grow / Next Step")'),
      desc: tr('educator_hub.qt_writing_feedback_desc', 'Paste de-identified student writing for rubric-aligned Glow, Grow, concrete Next Steps, and bilingual caregiver summary.'),
      keywords: 'writing feedback glow grow next step rubric essay paragraph narrative argument informative lab report caregiver',
    },
    {
      id: 'standards-unpacker', kind: 'task', group: 'new', category: 'plan', icon: 'Target',
      title: tr('educator_hub.qt_standards_unpacker_title', 'Standards Unpacker & "I Can" Targets'),
      desc: tr('educator_hub.qt_standards_unpacker_desc', 'Unpack any CCSS, NGSS, or Maine MLR standard into prerequisites, I Can targets, vocabulary, misconceptions, and a 2-min check.'),
      keywords: 'standards unpacker ccss ngss maine mlr i can learning targets prerequisite skills misconceptions formative check',
    },
    {
      id: 'dok-spiraler', kind: 'task', group: 'new', category: 'assess', icon: 'Layers',
      title: tr('educator_hub.qt_dok_spiraler_title', 'DOK 1–4 Question Spiraler'),
      desc: tr('educator_hub.qt_dok_spiraler_desc', 'Turn a topic or passage into balanced DOK 1–4 questions with sentence stems and teacher answer cues.'),
      keywords: 'dok depth of knowledge question spiraler recall skill concept strategic extended thinking blooms stems',
    },
    {
      id: 'bell-ringer-review', kind: 'task', group: 'new', category: 'assess', icon: 'Sparkles',
      title: tr('educator_hub.qt_bell_ringer_title', 'Bell-Ringer / Do-Now & Jeopardy Review Builder'),
      desc: tr('educator_hub.qt_bell_ringer_desc', 'Build a 5-day Do-Now warm-up set or a 4×4 Jeopardy Classroom Review Board (100–400 pts) with answer key.'),
      keywords: 'bell ringer do now warm up jeopardy review game board trivia 100 400 classroom review',
    },
    {
      id: 'math-spiral-local', kind: 'task', group: 'new', category: 'plan', icon: 'BarChart3',
      title: tr('educator_hub.qt_math_spiral_title', 'Math Spiral & Portland/Maine Word Problems'),
      desc: tr('educator_hub.qt_math_spiral_desc', 'Generate a 6-item tiered math spiral (2 review, 2 current skill, 2 Portland/Maine real-world problems) with worked key.'),
      keywords: 'math spiral review word problems portland maine casco bay fractions ratios equations local real world',
    },
    { id: 'lesson', kind: 'card', group: 'core', category: 'plan', icon: 'Wand2', title: tr('educator_hub.lesson_builder_title', 'Help me build a lesson'), desc: tr('educator_hub.lesson_builder_desc', 'Plan a differentiated lesson step by step with AlloBot.') },
    { id: 'text-adaptation', kind: 'card', group: 'core', category: 'plan', icon: 'BookOpen', title: tr('sidebar.tool_simplified', 'Text Adaptation'), desc: tr('educator_hub.qt_adapt_desc', 'Level reading passages and create accessible companions.') },
    { id: 'directions', kind: 'card', group: 'core', category: 'plan', icon: 'ListOrdered', title: tr('educator_hub.directions_title', 'Lesson Directions'), desc: tr('educator_hub.directions_desc', 'Write step-by-step instructions and offer a choice of ways to respond.') },
    { id: 'teaching-workspace', kind: 'card', group: 'core', category: 'plan', icon: 'Presentation', title: tr('educator_hub.workspace_title', 'Teaching Workspace'), desc: tr('educator_hub.workspace_desc', 'Rehearse a lesson, present prompts and prepare paper or digital responses.') },
    { id: 'iep-planning', kind: 'card', group: 'core', category: 'sped', icon: 'UserCheck', title: tr('educator_hub.iep_title', 'IEP planning'), desc: tr('educator_hub.iep_desc', 'Practice writing a goal and plan how to check progress with the team.') },
    { id: 'reading-supports', kind: 'card', group: 'core', category: 'sped', icon: 'Type', title: tr('educator_hub.reading_title', 'Reading supports'), desc: tr('educator_hub.reading_desc', 'Try text size, spacing and read-aloud on a sample passage.') },
    { id: 'pdf-accessibility', kind: 'card', group: 'core', category: 'sped', icon: 'ShieldCheck', title: tr('educator_hub.document_accessibility_title', 'Document accessibility'), desc: tr('educator_hub.document_accessibility_desc', 'Check and improve PDFs, Word documents (.docx) and PowerPoint slides (.pptx).') },
    { id: 'symbol-studio', kind: 'card', group: 'core', category: 'sped', icon: 'Layout', title: tr('educator_hub.symbol_studio_title', 'Symbol Studio'), desc: tr('educator_hub.symbol_studio_desc', 'Create and edit picture cues for AAC boards, schedules and visual supports.') },
    { id: 'polls-signups', kind: 'card', group: 'core', category: 'family', icon: 'Calendar', title: tr('educator_hub.activities_title', 'Polls & Sign-ups'), desc: tr('educator_hub.activities_desc', 'Collect sign-ups, make a word cloud or run a quick poll by link or QR code.') },
    { id: 'gradebook', kind: 'card', group: 'core', category: 'assess', icon: 'ListChecks', title: tr('educator_hub.book_title', 'Gradebook'), desc: tr('educator_hub.book_desc', 'Find saved grades, review submissions or check quiz results.') },
    { id: 'assessment-center', kind: 'card', group: 'core', category: 'assess', icon: 'TrendingUp', title: tr('educator_hub.assessment_center_title', 'Assessment Center'), desc: tr('educator_hub.assessment_center_desc', 'Track progress with screening, CBM probes and RTI intervention logs.') },
    { id: 'communications-studio', kind: 'card', group: 'core', category: 'family', icon: 'MessageSquare', title: tr('educator_hub.communications_studio_title', 'Communications Studio'), desc: tr('educator_hub.communications_studio_desc', 'Draft family updates, report card comments and replies from de-identified notes. Review before sharing.') },
    { id: 'family-bridge', kind: 'card', group: 'core', category: 'family', icon: 'Languages', title: tr('educator_hub.bridge_title', 'Family Bridge'), desc: tr('educator_hub.bridge_desc', 'Translate a conversation with a family or learner and review the wording together.') },
  ];
}

function _educatorStudentRoomPresetMeta(tr) {
  return [
    {
      id: 'writing-coach', icon: 'Edit',
      title: tr('educator_hub.room_writing_coach', 'Writing Coach'),
      desc: tr('educator_hub.room_writing_coach_desc', 'Guides structure, evidence, and revision with questions — never writes the paragraph for the learner.'),
    },
    {
      id: 'socratic-math', icon: 'BarChart3',
      title: tr('educator_hub.room_socratic_math', 'Socratic Math Tutor'),
      desc: tr('educator_hub.room_socratic_math_desc', 'Scaffolds strategy, models, and next-step hints without handing over the final answer.'),
    },
    {
      id: 'debate-partner', icon: 'Scale',
      title: tr('educator_hub.room_debate_partner', 'Debate & Evidence Partner'),
      desc: tr('educator_hub.room_debate_partner_desc', 'Tests claims respectfully, asks for textual evidence, and prompts counterarguments.'),
    },
    {
      id: 'study-quiz-bot', icon: 'ListChecks',
      title: tr('educator_hub.room_study_quiz', 'Study Quiz Bot'),
      desc: tr('educator_hub.room_study_quiz_desc', 'Runs one-question-at-a-time retrieval practice with hints and mastery checks.'),
    },
    {
      id: 'character-chat', icon: 'BookOpen',
      title: tr('educator_hub.room_character_chat', 'Historical / Book Character Chat'),
      desc: tr('educator_hub.room_character_chat_desc', 'Stays in teacher-approved historical or literary context grounded in class readings.'),
    },
  ];
}

// This starter contains no lesson data. Teaching Workspace keeps teacher
// cues separate from the student prompts on screen and on paper.
function _educatorExitTicket(tr, topic, evidence) {
  const step = (id, title, publicPrompt, say, lookFor, nextMove) => ({
    stepId: 'exit-' + id, title, publicPrompt, privateCue: { say, lookFor, nextMove },
    activity: { kind: id === 'show' ? 'observe' : 'compare-revise', allowPaper: true, allowDigital: true },
    paper: { enabled: true, responseLines: 2, includeDiagramSpace: id === 'show' },
  });
  return {
    title: topic ? tr('educator_hub.ticket_topic_title', 'Exit ticket · {topic}', { topic })
      : tr('educator_hub.ticket_title', 'Exit ticket · Show, explain, try again'),
    lessonLanguage: (typeof document !== 'undefined' && document.documentElement.lang) || 'en',
    steps: [
      step('show', tr('educator_hub.ticket_show', 'Show an example'),
        topic ? tr('educator_hub.ticket_topic_prompt', 'Think about {topic}. Draw, write or describe one example.', { topic })
          : tr('educator_hub.ticket_show_prompt', 'Think of the idea we worked on today. Draw, write or describe one example.'),
        tr('educator_hub.ticket_show_say', 'Restate the goal and offer quiet thinking time.'),
        evidence || tr('educator_hub.ticket_show_look', 'An example that shows the key feature of the idea.'),
        tr('educator_hub.ticket_show_next', 'If getting started is hard, offer a choice of two examples.')),
      step('why', tr('educator_hub.ticket_why', 'Explain your thinking'),
        tr('educator_hub.ticket_why_prompt', 'Which detail makes your example fit? Point to it or finish the sentence “This fits because…”'),
        tr('educator_hub.ticket_why_say', 'Invite students to use a gesture, a label or their own words.'),
        tr('educator_hub.ticket_why_look', 'A connection between the detail and the idea.'),
        tr('educator_hub.ticket_why_next', 'Model the connection once if students only repeat the example.')),
      step('transfer', tr('educator_hub.ticket_transfer', 'Try a new example'),
        tr('educator_hub.ticket_transfer_prompt', 'Give a different example. What changed? What still makes it fit?'),
        tr('educator_hub.ticket_transfer_say', 'Let students change how they respond. Keep the goal the same.'),
        tr('educator_hub.ticket_transfer_look', 'The same key feature in a new situation, with less prompting.'),
        tr('educator_hub.ticket_transfer_next', 'Choose a contrasting example for tomorrow if the key feature is still unclear.')),
    ],
  };
}

const _educatorTabProgress = new Map();
function _readEducatorProgress(key, routines) {
  let raw = _educatorTabProgress.get(key);
  try { if (!raw) raw = JSON.parse(sessionStorage.getItem(key), (k, v) => (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v); } catch (_) {}
  const done = {};
  for (const routine of routines) {
    const saved = raw?.done?.[routine.id];
    if (Array.isArray(saved)) done[routine.id] = routine.steps.map((_, i) => saved[i] === true);
  }
  return { active: routines.some(r => r.id === raw?.active) ? raw.active : '', done, resume: raw?.resume === true };
}

const _EDUCATOR_BATCH_MAX_FILES = 60;
function _educatorBatchMemoryBudget() {
  // Base64, hashing, and pdf.js can temporarily retain several byte copies.
  const deviceGb = typeof navigator !== 'undefined' && Number.isFinite(Number(navigator.deviceMemory))
    ? Math.max(1, Number(navigator.deviceMemory))
    : 4;
  const totalMb = Math.max(48, Math.min(128, Math.floor(deviceGb * 24)));
  const fileMb = Math.min(64, totalMb);
  return { perFileBytes: fileMb * 1024 * 1024, totalBytes: totalMb * 1024 * 1024 };
}

let _educatorAlloSheetBridgePromise = null;
function _educatorAlloSheetBridgeUrl() {
  const fallback = 'https://alloflow-cdn.pages.dev/allo_sheet/host_bridge.js?v=5';
  try {
    const loc = window.location || {};
    const host = String(loc.hostname || '');
    const pathname = String(loc.pathname || '');
    const isLocal = /^(localhost|127\.0\.0\.1|\[::1\])$/i.test(host);
    const isDesktopBundled = !!window._isDesktopBundledApp || (isLocal && pathname.indexOf('/app/') === 0);
    const isAlloHosted = /^alloflow-cdn\.pages\.dev$/i.test(host)
      || /^(?:(?:www|app|cdn)\.)?alloflow\.org$/i.test(host);
    if (isDesktopBundled || isLocal || isAlloHosted) {
      return new URL('allo_sheet/host_bridge.js?v=5', loc.href).toString();
    }
  } catch (_) {}
  return fallback;
}

function _loadEducatorAlloSheetBridge() {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return Promise.reject(new Error('AlloSheet requires a browser environment.'));
  }
  if (window.AlloSheetHostBridge && typeof window.AlloSheetHostBridge.open === 'function') {
    return Promise.resolve(window.AlloSheetHostBridge);
  }
  if (_educatorAlloSheetBridgePromise) return _educatorAlloSheetBridgePromise;
  _educatorAlloSheetBridgePromise = new Promise((resolve, reject) => {
    const primaryUrl = _educatorAlloSheetBridgeUrl();
    const loadFrom = (url, allowFallback) => {
      const script = document.createElement('script');
      try {
        if (typeof window.__alloConfigureTrustedScript !== 'function') throw new Error('Trusted script delivery is unavailable.');
        window.__alloConfigureTrustedScript(script, url);
      } catch (error) {
        reject(error);
        return;
      }
      script.async = true;
      script.dataset.alloSheetBridge = 'true';
      const retryOrReject = (msg) => {
        try { script.remove(); } catch (_) {}
        if (allowFallback && typeof window.__alloTrustedScriptFallbackUrl === 'function') {
          const fb = window.__alloTrustedScriptFallbackUrl(primaryUrl);
          if (fb && fb !== url) {
            loadFrom(fb, false);
            return;
          }
        }
        reject(new Error(msg));
      };
      script.onload = () => {
        if (window.AlloSheetHostBridge && typeof window.AlloSheetHostBridge.open === 'function') {
          resolve(window.AlloSheetHostBridge);
        } else {
          retryOrReject('AlloSheet loaded without its host bridge.');
        }
      };
      script.onerror = () => retryOrReject('AlloSheet could not be loaded.');
      if (document.head) document.head.appendChild(script);
      else reject(new Error('Document head unavailable.'));
    };
    loadFrom(primaryUrl, true);
  }).catch((error) => {
    _educatorAlloSheetBridgePromise = null;
    throw error;
  });
  return _educatorAlloSheetBridgePromise;
}

function _educatorAlloSheetTheme() {
  if (typeof document === 'undefined') return 'dark';
  const root = document.documentElement;
  const body = document.body;
  if ((root && root.classList.contains('theme-contrast')) || (body && body.classList.contains('theme-contrast'))) return 'contrast';
  if ((root && root.classList.contains('theme-light')) || (body && body.classList.contains('theme-light'))) return 'light';
  return 'dark';
}

function _ensureEducatorHubA11yCss() {
  if (typeof document === 'undefined' || !document.head || typeof document.getElementById !== 'function' || typeof document.createElement !== 'function') return;
  if (document.getElementById('allo-educator-hub-a11y-css')) return;
  const st = document.createElement('style');
  st.id = 'allo-educator-hub-a11y-css';
  st.textContent = [
    '[data-educator-hub-modal="true"] button,[data-educator-hub-modal="true"] a,[data-educator-hub-modal="true"] input,[data-educator-hub-modal="true"] select,[data-educator-hub-modal="true"] summary{touch-action:manipulation;}',
    '[data-educator-hub-modal="true"] [data-hub-id] [data-hub-launch="true"]{padding-inline-end:min(3.5rem,60px);}',
    '[data-educator-hub-modal="true"] button:focus-visible,[data-educator-hub-modal="true"] a:focus-visible,[data-educator-hub-modal="true"] input:focus-visible,[data-educator-hub-modal="true"] select:focus-visible,[data-educator-hub-modal="true"] summary:focus-visible{outline:2px solid #4f46e5;outline-offset:2px;}',
    '@media (forced-colors: active){[data-educator-hub-modal="true"]{border:2px solid CanvasText !important;}[data-educator-hub-modal="true"] button:focus-visible,[data-educator-hub-modal="true"] a:focus-visible,[data-educator-hub-modal="true"] input:focus-visible,[data-educator-hub-modal="true"] select:focus-visible,[data-educator-hub-modal="true"] summary:focus-visible{outline:2px solid Highlight;outline-offset:2px;}}',
    '@media (prefers-reduced-motion: reduce){[data-educator-hub-modal="true"],[data-educator-hub-modal="true"] *,[data-educator-hub-modal="true"] *::before,[data-educator-hub-modal="true"] *::after{animation-duration:0.01ms !important;animation-iteration-count:1 !important;transition-duration:0.01ms !important;scroll-behavior:auto !important;}}',
    '@media print{[data-educator-hub-modal="true"],div.fixed:has(>[data-educator-hub-modal="true"]){display:none !important;}}',
    '@media screen {',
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
    '}'
  ].join('\n');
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

function EducatorHubModal(props) { if (props && typeof props.t === 'function') _alloS2PropT = props.t; 
  const {
    handleFileUpload = (() => {}), openExportPreview = (() => {}), pdfAuditResult, pdfFixLoading, pdfFixResult,
    addToast = (() => {}),
    setIsAccessibilityLabOpen = (() => {}), setIsCommunityCatalogOpen = (() => {}), setIsSymbolStudioOpen = (() => {}),
    setPdfAuditResult = (() => {}), setPdfBatchMode = (() => {}), setPendingPdfBase64 = (() => {}), setPendingPdfFile = (() => {}),
    setShowBehaviorLens = (() => {}), openBehaviorLensPractice = null, setShowClassAnalytics = (() => {}), setIsResearchSuiteOpen = (() => {}), setShowEducatorHub = (() => {}), setShowMindMap = (() => {}), setShowReportWriter = (() => {}), setShowCinematicStudio = (() => {}), showEducatorHub, t = (() => ''),
    userRole = '', openTeachingWorkspace, openTeacherDashboard, openSubmissionInbox, openDirectionsComposer, openSymbolStudioAt, openTextAdaptation, rehearsalGuides = [],
    // Role scoping (X7, 2026-08-17): family mode sets isTeacherMode true, so
    // without these the hub showed a parent every school-professional surface.
    // Defaults are false so an older host that passes neither behaves exactly
    // as before (the dead-gate-whose-prop-nobody-supplies class — the host
    // prop pass is pinned by tests/educator_hub_role_scope.test.js).
    isParentMode = false,
    isIndependentMode = false,
    isTeacherMode,
    setShowRecentQrShares = (() => {}),
    beginPdfDocumentIntake = (() => null),
    isPdfDocumentIntakeCurrent = (() => true),
    // Video Studio launcher (2026-07-02): companion-window screen recorder/editor.
    // Optional default so legacy hosts that haven't wired the setter still render.
    setIsVideoStudioOpen = (() => {}),
    // AlloStudio launcher (2026-07-02): flyer/worksheet/poster editor with
    // born-accessible exports + process provenance (docs/studio_design.md).
    setIsAlloStudioOpen = (() => {}),
    // Phase A.3 polish (May 12 2026): renamed from setPdfBatchFiles (which was
    // never defined in host scope). The real host setter is setPdfBatchQueue,
    // matching the batch-files array shape stored in `pdfBatchQueue` state.
    setPdfBatchQueue = (() => {}),
    setPdfBatchSummary = (() => {}),
    // Dynamic Assessment Studio entry — added May 2026. Optional so legacy
    // hosts that haven't wired the setter still render the rest of the hub.
    setIsDynamicAssessmentOpen = (() => {}),
    // Lumen launcher — opens the STEAM Lab on the Lumen tool (Lumen is plugin-only,
    // so this card is its primary UI entry point). Optional defaults so a host that
    // hasn't wired the STEAM-Lab setters still renders the rest of the hub.
    setShowStemLab = (() => {}),
    setStemLabTool = (() => {}),
    setLabToolData = (() => {}),
    // Lesson-builder card (2026-06-13): opens the AlloBot guided lesson flow. The host
    // passes a closure mirroring startLessonFlow({}) (show bot + trigger Auto-Fill).
    // Optional default so legacy hosts that don't pass it still render the hub.
    startLessonFlow = (() => {}),
    // Family Bridge launcher (2026-06-28): opens the live-translation panel so the
    // bridge feature is reachable from the hub, not only the History sidebar tab.
    // Optional default so a host that hasn't wired the setter still renders the hub.
    setBridgeSendOpen, openFamilyConversation,
    // Leadership Hub launcher (2026-08-03): ONE card for the admin tool suite
    // (walkthrough, dispro analyzer, meeting docs) — the container pattern.
    // The per-tool setters below stay accepted (unused) so hosts that still
    // pass them render unchanged.
    setIsAdminHubOpen = (() => {}),
    // School Rewards & Store (2026-09-02): staff award points daily, so the
    // tool needs a teacher-facing door, not only the Leadership Hub card.
    openSchoolRewards = (() => {}),
    openCommunicationsStudio = (() => {}),
    setIsUdlWalkthroughOpen = (() => {}),
    setIsDisproAnalyzerOpen = (() => {}),
    // Whiteboard launcher (2026-07-06): the host owns window.open now so it can
    // retain the popup handle for two-way postMessage (Save-to-resources + future
    // AI assist). Optional default so a host that hasn't wired it still renders.
    openWhiteboard = (() => {}),
  } = props;
  const tr = (key, fallback, params) => {
    let out = fallback;
    try {
      const value = typeof t === 'function' ? t(key, params) : '';
      if (value && value !== key) out = value;
    } catch (_) {}
    if (params && typeof out === 'string') {
      Object.keys(params).forEach((k) => { out = out.split('{' + k + '}').join(String(params[k])); });
    }
    return out;
  };
  const isOpen = showEducatorHub !== false && isTeacherMode !== false;
  const bionicHookRef = React.useRef(typeof window !== 'undefined' && typeof window.__alloUseBionic === 'function' ? window.__alloUseBionic : () => false);
  const bionicOn = bionicHookRef.current();
  const bt = (s) => (bionicOn && typeof s === 'string' && typeof window !== 'undefined' && typeof window.__alloBionicReact === 'function')
    ? window.__alloBionicReact(s)
    : s;
  const [readingTheme, setReadingTheme] = React.useState(() => {
    try { return (typeof window !== 'undefined' && window.__alloReadingSettings && typeof window.__alloReadingSettings.get === 'function' && window.__alloReadingSettings.get()?.readingTheme) || ''; } catch (_) { return ''; }
  });
  const canOpenReadingSettings = () => typeof window !== 'undefined' && (
    (typeof window.__alloOpenReadingSettings === 'function' && !!(window.__alloReadingSettings && typeof window.__alloReadingSettings.get === 'function')) ||
    !!(window.AlloModules && window.AlloModules.UIFontLibrary && typeof window.AlloModules.UIFontLibrary.readingSettingsAvailable === 'function' && window.AlloModules.UIFontLibrary.readingSettingsAvailable())
  );
  const [rsReady, setRsReady] = React.useState(canOpenReadingSettings);
  const [isSpeakingHub, setIsSpeakingHub] = React.useState(false);
  const speakingHubRef = React.useRef(false);
  const spokeHubSynthRef = React.useRef(false);
  const isHubGlobalMuted = () => {
    if (typeof window === 'undefined') return false;
    try {
      if (window.__alloMuted === true || window._alloGlobalMute === true || window._alloGlobalMuted === true) return true;
      if (typeof window.__alloIsGlobalMuted === 'function' && window.__alloIsGlobalMuted()) return true;
    } catch (_) {}
    return false;
  };
  const canSpeakHub = Boolean(
    typeof window !== 'undefined' && (
      (window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.speak === 'function') ||
      (window.speechSynthesis && typeof window.SpeechSynthesisUtterance === 'function')
    )
  );
  const stopHubSpeech = () => {
    speakingHubRef.current = false;
    setIsSpeakingHub(false);
    try { if (typeof window !== 'undefined' && window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.stop === 'function') window.AlloSpeechPlayer.stop(); } catch (_) {}
    if (spokeHubSynthRef.current && typeof window !== 'undefined' && window.speechSynthesis && typeof window.speechSynthesis.cancel === 'function') {
      try { window.speechSynthesis.cancel(); } catch (_) {}
      spokeHubSynthRef.current = false;
    }
  };
  React.useEffect(() => {
    if (!isOpen && (speakingHubRef.current || spokeHubSynthRef.current)) stopHubSpeech();
  }, [isOpen]);
  React.useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const syncReading = (e) => {
      setRsReady(canOpenReadingSettings());
      try {
        const nextTheme = (e && e.detail && typeof e.detail.readingTheme === 'string')
          ? e.detail.readingTheme
          : ((window.__alloReadingSettings && typeof window.__alloReadingSettings.get === 'function' && window.__alloReadingSettings.get()?.readingTheme) || '');
        setReadingTheme(nextTheme || '');
      } catch (_) {}
    };
    const onMute = () => { if (isHubGlobalMuted() && speakingHubRef.current) stopHubSpeech(); };
    const onSpeechState = (e) => {
      const d = e && e.detail;
      if (d && (d.playing === false || d.isPlaying === false || d.status === 'idle' || d.status === 'stopped')) {
        speakingHubRef.current = false;
        setIsSpeakingHub(false);
      }
    };
    syncReading();
    window.addEventListener('alloflow:reading-settings-changed', syncReading);
    window.addEventListener('alloflow:module-registry-changed', syncReading);
    window.addEventListener('alloflow-mute-changed', onMute);
    window.addEventListener('allo-speech-state', onSpeechState);
    return () => {
      window.removeEventListener('alloflow:reading-settings-changed', syncReading);
      window.removeEventListener('alloflow:module-registry-changed', syncReading);
      window.removeEventListener('alloflow-mute-changed', onMute);
      window.removeEventListener('allo-speech-state', onSpeechState);
      if (speakingHubRef.current || spokeHubSynthRef.current) stopHubSpeech();
    };
  }, []);
  const hideSchoolProfessional = Boolean(isParentMode || isIndependentMode);
  const hideFromFamily = Boolean(isParentMode);
  const staffTools = isTeacherMode === true && !hideSchoolProfessional;
  const [taskPage, setTaskPage] = React.useState('');
  const taskRef = React.useRef(null);
  const returnToTool = React.useRef(null);
  const _staffTaskPages = [
    'rubrics', 'fast-rubric', 'iep-planning', 'family-email', 'accommodations-504',
    'transcript-quiz', 'real-world-hook', 'writing-feedback', 'standards-unpacker',
    'dok-spiraler', 'bell-ringer-review', 'math-spiral-local', 'student-room-presets',
  ];
  const activePage = taskPage === 'reading-supports'
    || (staffTools && ((taskPage === 'gradebook' && typeof openSubmissionInbox === 'function') || _staffTaskPages.includes(taskPage)))
    ? taskPage : '';
  const [roomPresetInitial, setRoomPresetInitial] = React.useState('writing-coach');
  const [quickToolPins, setQuickToolPins] = React.useState(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem('alloflow_hub_quick_tool_pins_v1') || '[]', function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
      return Array.isArray(parsed) ? parsed.filter((v) => typeof v === 'string' && v.trim()) : [];
    } catch (_) { return []; }
  });
  const [quickToolsCategory, setQuickToolsCategory] = React.useState('all');
  const quickToolsSearchRef = React.useRef(null);
  const [recentOutputs, setRecentOutputs] = React.useState([]);
  const [selectedRecentId, setSelectedRecentId] = React.useState('');
  React.useLayoutEffect(() => {
    if (taskPage && (!isOpen || !activePage)) setTaskPage('');
  }, [isOpen, activePage, taskPage]);
  React.useLayoutEffect(() => {
    if (!staffTools) {
      setRecentOutputs([]);
      setSelectedRecentId('');
      setQuickToolsCategory('all');
    }
  }, [staffTools]);
  React.useEffect(() => {
    try { localStorage.setItem('alloflow_hub_quick_tool_pins_v1', JSON.stringify(quickToolPins)); } catch (_) {}
  }, [quickToolPins]);
  const toggleQuickToolPin = (id) => {
    if (typeof id !== 'string' || !id.trim()) return;
    setQuickToolPins((current) => current.includes(id) ? current.filter((v) => v !== id) : [id, ...current]);
  };
  const recordRecentOutput = React.useCallback((entry) => {
    if (!staffTools || !entry || !String(entry.text || '').trim()) return;
    const cleanText = String(entry.text).trim();
    const key = String(entry.toolId || 'draft') + '::' + String(entry.name || 'output');
    setRecentOutputs((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing && existing.text === cleanText && existing.title === entry.title) return prev;
      const nextItem = {
        id: existing ? existing.id : (key + '::' + Date.now()),
        key,
        toolId: String(entry.toolId || ''),
        toolLabel: String(entry.toolLabel || entry.title || 'Quick Tool'),
        name: String(entry.name || 'draft'),
        title: String(entry.title || 'Draft'),
        text: cleanText,
        html: typeof entry.html === 'string' ? entry.html : '',
        updatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      return [nextItem, ...prev.filter((item) => item.key !== key)].slice(0, 8);
    });
  }, [staffTools]);
  const clearRecentOutputs = () => {
    setRecentOutputs([]);
    setSelectedRecentId('');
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
    if (job.reader && typeof job.reader.abort === 'function') {
      try { job.reader.abort(); } catch (_) {}
    }
    if (typeof job.cancelRead === 'function') job.cancelRead();
    if (pdfBatchIntakeRef.current === job) pdfBatchIntakeRef.current = null;
    _setPdfBatchIntakeProgressIfMounted(null);
    if (notify !== false) addToast(tr('educator_hub.pdf_batch_cancelled', 'PDF batch preparation cancelled.'), 'info');
  };
  React.useEffect(function () {
    if (!isOpen) return;
    _loadEducatorAlloSheetBridge().catch(() => {});
  }, [isOpen]);
  React.useEffect(function () {
    educatorHubMountedRef.current = true;
    return function () {
      educatorHubMountedRef.current = false;
      const job = pdfBatchIntakeRef.current;
      if (!job) return;
      job.cancelled = true;
      if (job.reader && typeof job.reader.abort === 'function') {
        try { job.reader.abort(); } catch (_) {}
      }
      if (typeof job.cancelRead === 'function') job.cancelRead();
      if (pdfBatchIntakeRef.current === job) pdfBatchIntakeRef.current = null;
    };
  }, []);
  const finishCloseHub = () => {
    if (pdfBatchIntakeRef.current) {
      _cancelPdfBatchIntake(true);
    }
    if (typeof setShowEducatorHub === 'function') setShowEducatorHub(false);
  };
  const requestCloseHub = () => taskRef.current ? taskRef.current.leave(finishCloseHub) : finishCloseHub();
  const closeHandlerRef = React.useRef(requestCloseHub);
  closeHandlerRef.current = () => taskRef.current ? taskRef.current.back() : requestCloseHub();
  React.useEffect(function () {
    if (!isOpen) {
      if (pdfBatchIntakeRef.current) _cancelPdfBatchIntake(false);
      return undefined;
    }
    const dialog = dialogRef.current;
    if (!dialog || typeof document === 'undefined' || typeof window === 'undefined') return undefined;
    const previousFocus = document.activeElement;
    const trapStack = window.__alloFocusTrapStack || (window.__alloFocusTrapStack = []);
    const trap = { root: dialog };
    trapStack.push(trap);
    const isolated = [];
    const seenSiblings = new Set();
    let cursor = dialog;
    while (cursor && cursor.parentElement) {
      const parent = cursor.parentElement;
      Array.from(parent.children).forEach(function (sibling) {
        if (!sibling || sibling === cursor || seenSiblings.has(sibling) || !sibling.tagName || /^(SCRIPT|STYLE|LINK|TEMPLATE)$/i.test(sibling.tagName) || (typeof sibling.matches === 'function' && sibling.matches('[aria-live], [role="status"], [role="alert"], [data-toast-region], [data-allo-reading-settings]'))) return;
        seenSiblings.add(sibling);
        const hadInert = sibling.hasAttribute('inert');
        const prevInert = sibling.inert;
        const ariaHidden = sibling.getAttribute('aria-hidden');
        isolated.push({ sibling, hadInert, prevInert, ariaHidden });
        try { sibling.inert = true; } catch (_) {}
        try { sibling.setAttribute('inert', ''); } catch (_) {}
        try { sibling.setAttribute('aria-hidden', 'true'); } catch (_) {}
      });
      if (parent === document.body) break;
      cursor = parent;
    }
    // Ref-counted shared body scroll lock — see window.__alloScrollLockState.
    // Without it the page behind the hub scrolls under a touch drag, which on
    // a phone reads as the tiles sliding away and not coming back.
    const scrollLock = window.__alloScrollLockState || (window.__alloScrollLockState = { count: 0, prev: '', overflow: '' });
    let scrollLocked = false;
    try {
      if (++scrollLock.count === 1) {
        const prevOverflow = document.body.style.overflow;
        scrollLock.prev = prevOverflow;
        scrollLock.overflow = prevOverflow;
        document.body.style.overflow = 'hidden';
      }
      scrollLocked = true;
    } catch (_) {}
    const isTopTrap = function () { return trapStack[trapStack.length - 1] === trap; };
    const getFocusable = function () {
      return Array.from(dialog.querySelectorAll(
        'button:not([disabled]), summary, [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [contenteditable="true"], [tabindex]:not([tabindex="-1"])'
      )).filter(function (element) {
        if (element.closest('[hidden], [inert], [aria-hidden="true"]')) return false;
        let node = element;
        while (node && node !== dialog) {
          if (node !== element && node.matches && node.matches('details:not([open])')) {
            const directSummary = node.querySelector(':scope > summary');
            if (element !== directSummary) return false;
          }
          const style = typeof window.getComputedStyle === 'function' ? window.getComputedStyle(node) : null;
          if (style && (style.display === 'none' || style.visibility === 'hidden')) return false;
          node = node.parentElement;
        }
        return true;
      });
    };
    _ensureEducatorHubA11yCss();
    // Search is ready for typing on a desktop. Do not summon a software
    // keyboard over the results when the hub opens on a touch screen.
    const first = (window.matchMedia?.('(min-width: 861px) and (pointer: fine)')?.matches &&
      !hubSearchRef.current?.closest('[hidden]') && hubSearchRef.current) || getFocusable()[0];
    try { (first || dialog).focus(); } catch (_) {}
    const onKeyDown = function (event) {
      if (event.defaultPrevented) return;
      if (event.target && typeof event.target.closest === 'function' && event.target.closest('[data-allo-reading-settings]')) return;
      if (!isTopTrap()) return;
      if (!dialog.isConnected) return;
      if (event.key === 'Escape') {
        if (event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
        if (typeof document !== 'undefined' && document.querySelector('[data-allo-reading-settings]')) return;
        try { if (event.target && typeof event.target.matches === 'function' && event.target.matches('select:open')) return; } catch (_) {}
        event.preventDefault(); event.stopPropagation(); closeHandlerRef.current && closeHandlerRef.current(); return;
      }
      if (event.key !== 'Tab' || event.ctrlKey || event.metaKey || event.altKey) return;
      const focusable = getFocusable();
      if (focusable.length === 0) { event.preventDefault(); try { dialog.focus(); } catch (_) {} return; }
      const firstItem = focusable[0], lastItem = focusable[focusable.length - 1];
      if (!dialog.contains(document.activeElement) || document.activeElement === dialog) { event.preventDefault(); try { (event.shiftKey ? lastItem : firstItem).focus(); } catch (_) {} }
      else if (event.shiftKey && document.activeElement === firstItem) { event.preventDefault(); try { lastItem.focus(); } catch (_) {} }
      else if (!event.shiftKey && document.activeElement === lastItem) { event.preventDefault(); try { firstItem.focus(); } catch (_) {} }
    };
    document.addEventListener('keydown', onKeyDown);
    return function () {
      document.removeEventListener('keydown', onKeyDown);
      try {
        if (scrollLocked) {
          scrollLock.count = Math.max(0, scrollLock.count - 1);
          if (scrollLock.count === 0) {
            document.body.style.overflow = scrollLock.prev ?? scrollLock.overflow ?? scrollLock.prevOverflow ?? scrollLock.previousOverflow ?? '';
          }
        }
      } catch (_) {}
      isolated.forEach(function ({ sibling, hadInert, prevInert, ariaHidden }) {
        if (!sibling || !sibling.isConnected) return;
        if (!hadInert) {
          try { sibling.inert = false; } catch (_) {}
          try { sibling.removeAttribute('inert'); } catch (_) {}
        } else {
          /* already inert when this dialog opened: leave it as it is now */
        }
        if (ariaHidden == null) { try { sibling.removeAttribute('aria-hidden'); } catch (_) {} }
        else { try { if (ariaHidden !== 'true') sibling.setAttribute('aria-hidden', ariaHidden); } catch (_) {} }
      });
      const wasTopTrap = isTopTrap();
      const trapIndex = trapStack.indexOf(trap);
      if (trapIndex !== -1) trapStack.splice(trapIndex, 1);
      if (wasTopTrap && previousFocus && previousFocus !== document.body && previousFocus !== document.documentElement && previousFocus.isConnected && typeof previousFocus.focus === 'function') {
        try { previousFocus.focus(); } catch (_) {}
      }
    };
  }, [isOpen]);

  const _openAlloSheet = () => {
    const bridge = window.AlloSheetHostBridge;
    if (!bridge || typeof bridge.open !== 'function') {
      _loadEducatorAlloSheetBridge().catch((error) => {
        addToast(error && error.message ? error.message : tr('educator_hub.allosheet_load_failed', 'AlloSheet could not be loaded.'), 'error');
      });
      addToast(tr('educator_hub.allosheet_loading', 'AlloSheet is loading. Select it again in a moment.'), 'info');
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
  // These optional details belong only to the new lesson. The hub never
  // writes them to progress, history, read-aloud text or the clipboard.
  const ticketTopicRef = React.useRef(null);
  const rehearsalGuideRef = React.useRef(null);
  const ticketEvidenceRef = React.useRef(null);
  const routines = _educatorRoutines(tr);
  const routineKey = 'alloflow_hub_educator_routines_v1_' + (isParentMode ? 'family' : isIndependentMode ? 'independent' : 'staff');
  const [routineProgress, setRoutineProgress] = React.useState(() => _readEducatorProgress(routineKey, routines));
  const [hubView, setHubView] = React.useState(() => routineProgress.active && routineProgress.resume ? 'routines' : 'browse');
  const [copyState, setCopyState] = React.useState('');
  const [confirmReset, setConfirmReset] = React.useState(false);
  const copyRequest = React.useRef(0);
  const previousRoutineKey = React.useRef(routineKey);
  React.useLayoutEffect(() => {
    if (previousRoutineKey.current === routineKey) return;
    previousRoutineKey.current = routineKey;
    setRoutineProgress(_readEducatorProgress(routineKey, routines));
    setHubView('browse');
    setCopyState('');
    setConfirmReset(false);
    copyRequest.current += 1;
  }, [routineKey]);
  const clearRoutineFeedback = () => {
    setCopyState('');
    setConfirmReset(false);
    copyRequest.current += 1;
  };
  const saveRoutine = (active, done = routineProgress.done, resume = true) => {
    const next = { active, done, resume: !!active && resume };
    setRoutineProgress(next);
    try {
      sessionStorage.setItem(routineKey, JSON.stringify(next));
      _educatorTabProgress.delete(routineKey);
    } catch (_) { _educatorTabProgress.set(routineKey, next); }
    clearRoutineFeedback();
  };
  const showHubView = (view) => {
    setHubView(view);
    if (routineProgress.active) saveRoutine(routineProgress.active, routineProgress.done, view === 'routines');
    else clearRoutineFeedback();
    if (hubBodyRef.current) hubBodyRef.current.scrollTop = 0;
  };
  const openTask = id => {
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
      const focus = dialogRef.current?.contains(el) && !el.closest('[hidden]') ? el : hubSearchRef.current;
      focus?.focus({ preventScroll: true });
    }
  }, [isOpen, activePage]);
  const [hubQuery, setHubQuery] = React.useState('');
  const [hubCards, setHubCards] = React.useState([]);
  const hubCardMap = new Map(hubCards.map(card => [card.id, card]));
  const [hubFavoriteIds, setHubFavoriteIds] = React.useState(() => {
    try { const parsed = JSON.parse(localStorage.getItem('alloflow_hub_educator_favorites') || '[]', function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; }); return Array.isArray(parsed) ? parsed.filter((v) => typeof v === 'string' && v.trim()) : []; }
    catch (_) { return []; }
  });
  const [hubRecentIds, setHubRecentIds] = React.useState(() => {
    try { const parsed = JSON.parse(localStorage.getItem('alloflow_hub_educator_recent') || '[]', function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; }); return Array.isArray(parsed) ? parsed.filter((v) => typeof v === 'string' && v.trim()) : []; }
    catch (_) { return []; }
  });
  const [hubFavoritesOnly, setHubFavoritesOnly] = React.useState(false);
  const [hubSectionFilter, setHubSectionFilter] = React.useState('all');
  const [hubQuickCategory, setHubQuickCategory] = React.useState('all');
  const [hubManageFavorites, setHubManageFavorites] = React.useState(false);
  const [hubVisibleCount, setHubVisibleCount] = React.useState(0);
  const [hubUsageCounts, setHubUsageCounts] = React.useState(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem('alloflow_hub_educator_usage') || '{}', function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
      const clean = {};
      Object.keys(parsed).forEach((k) => {
        if (k === '__proto__' || k === 'constructor' || k === 'prototype') return;
        const n = Number(parsed[k]);
        if (Number.isFinite(n) && n >= 0) clean[k] = n;
      });
      return clean;
    } catch (_) { return {}; }
  });
  const [hubCollapsedSections, setHubCollapsedSections] = React.useState(() => {
    try { const parsed = JSON.parse(localStorage.getItem('alloflow_hub_educator_collapsed') || '[]', function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; }); return Array.isArray(parsed) ? parsed.filter((v) => typeof v === 'string' && v.trim()) : []; }
    catch (_) { return []; }
  });
  const [hubRoleOverride, setHubRoleOverride] = React.useState(() => {
    try { const value = localStorage.getItem('alloflow_hub_educator_role'); return typeof value === 'string' ? value : ''; }
    catch (_) { return ''; }
  });
  const toggleHubFavorite = (id) => {
    if (hubView === 'browse' && hubFavoritesOnly && hubFavoriteIds.includes(id)) hubSearchRef.current?.focus();
    setHubFavoriteIds((current) => current.includes(id) ? current.filter((value) => value !== id) : [...current, id]);
  };
  const toggleHubSection = (id) => setHubCollapsedSections((current) => current.includes(id) ? current.filter((value) => value !== id) : [...current, id]);
  const clearHubFilters = () => {
    setHubQuery('');
    setHubFavoritesOnly(false);
    setHubSectionFilter('all');
    hubSearchRef.current?.focus();
  };
  // The parent usually unmounts the hub in the same click. A post-render
  // storage effect for recents never runs in that case.
  const rememberLaunch = (id) => {
    if (!Object.prototype.hasOwnProperty.call(_educatorKeywords, id)) return;
    const recent = [id, ...hubRecentIds.filter(value => value !== id)].slice(0, 5);
    const counts = { ...hubUsageCounts, [id]: Math.min(Number.MAX_SAFE_INTEGER, (hubUsageCounts[id] || 0) + 1) };
    setHubRecentIds(recent);
    setHubUsageCounts(counts);
    try { if (typeof window !== 'undefined' && typeof window.__alloSafeSetItem === 'function') window.__alloSafeSetItem('alloflow_hub_educator_recent', JSON.stringify(recent)); else localStorage.setItem('alloflow_hub_educator_recent', JSON.stringify(recent)); } catch (_) {}
    try { if (typeof window !== 'undefined' && typeof window.__alloSafeSetItem === 'function') window.__alloSafeSetItem('alloflow_hub_educator_usage', JSON.stringify(counts)); else localStorage.setItem('alloflow_hub_educator_usage', JSON.stringify(counts)); } catch (_) {}
  };
  const activateHubCard = (id) => {
    const grid = hubGridRef.current;
    if (!grid || taskRef.current) return false;
    const shell = Array.from(grid.querySelectorAll('[data-hub-id]')).find((element) => element.dataset.hubId === id);
    const launch = shell && shell.querySelector('[data-hub-launch]');
    if (!launch || launch.disabled) return false;
    launch.click();
    return true;
  };
  React.useEffect(() => {
    try { if (typeof window !== 'undefined' && typeof window.__alloSafeSetItem === 'function') window.__alloSafeSetItem('alloflow_hub_educator_favorites', JSON.stringify(hubFavoriteIds)); else localStorage.setItem('alloflow_hub_educator_favorites', JSON.stringify(hubFavoriteIds)); } catch (_) {}
  }, [hubFavoriteIds]);
  React.useEffect(() => {
    try { if (typeof window !== 'undefined' && typeof window.__alloSafeSetItem === 'function') window.__alloSafeSetItem('alloflow_hub_educator_collapsed', JSON.stringify(hubCollapsedSections)); else localStorage.setItem('alloflow_hub_educator_collapsed', JSON.stringify(hubCollapsedSections)); } catch (_) {}
  }, [hubCollapsedSections]);
  React.useEffect(() => {
    try { if (typeof window !== 'undefined' && typeof window.__alloSafeSetItem === 'function') window.__alloSafeSetItem('alloflow_hub_educator_role', hubRoleOverride); else localStorage.setItem('alloflow_hub_educator_role', hubRoleOverride); } catch (_) {}
  }, [hubRoleOverride]);
  React.useLayoutEffect(() => {
    const grid = hubGridRef.current;
    if (!isOpen || !grid) return;
    const cards = Array.from(grid.querySelectorAll('[data-hub-id]')).map((shell) => {
      const launch = shell.querySelector('[data-hub-launch]');
      const titleEl = launch && launch.querySelector('.font-bold');
      const liveTitle = titleEl && typeof titleEl.textContent === 'string' ? titleEl.textContent.trim() : '';
      const id = shell.dataset.hubId;
      // A contextual destination is temporary. Don't index its label on a
      // subsequent re-render as part of the permanent tool description.
      const destination = shell.querySelector('[data-hub-destination]');
      const text = destination ? shell.textContent.replace(destination.textContent, '') : shell.textContent;
      const searchText = _educatorSearchText([text, shell.dataset.hubLabel, _educatorKeywords[id]].join(' '));
      return { id, label: liveTitle || shell.dataset.hubLabel, section: shell.dataset.hubSection, searchText };
    });
    setHubCards(prev => prev.length === cards.length && cards.every((c, i) =>
      c.id === prev[i].id && c.label === prev[i].label && c.searchText === prev[i].searchText) ? prev : cards);
  }, [isOpen, staffTools, hideSchoolProfessional, hideFromFamily, t, openTeachingWorkspace, openDirectionsComposer, openTextAdaptation, openTeacherDashboard, openSubmissionInbox, setBridgeSendOpen]);
  const hubFiltered = Boolean(hubQuery.trim() || hubFavoritesOnly || hubSectionFilter !== 'all');
  const toolCountText = hubVisibleCount === 1 ? tr('educator_hub.one_tool', '1 tool available')
    : hubVisibleCount + ' ' + tr('hub.tools_available', 'tools available');
  React.useLayoutEffect(() => {
    const grid = hubGridRef.current;
    if (!grid) return;
    const query = hubQuery.trim();
    const [exact, shorter] = _educatorSearchTerms(query);
    const tokens = shorter && !hubCards.some(card => _educatorMatches(card.searchText, exact)) ? shorter : exact;
    const shells = Array.from(grid.querySelectorAll('[data-hub-id]'));
    const visibleSections = new Set();
    const filtered = Boolean(query || hubFavoritesOnly || hubSectionFilter !== 'all');
    let count = 0;
    shells.forEach((shell) => {
      const id = shell.dataset.hubId;
      const text = hubCardMap.get(id)?.searchText || '';
      const queryMatches = !query || _educatorMatches(text, tokens);
      const sectionCollapsed = hubCollapsedSections.includes(shell.dataset.hubSection);
      const sectionMatches = hubSectionFilter === 'all' || shell.dataset.hubSection === hubSectionFilter;
      const visible = sectionMatches && queryMatches && (!hubFavoritesOnly || hubFavoriteIds.includes(id)) && (!sectionCollapsed || filtered);
      shell.hidden = !visible;
      shell.setAttribute('aria-hidden', visible ? 'false' : 'true');
      if (visible) { visibleSections.add(shell.dataset.hubSection); count += 1; }
    });
    Array.from(grid.querySelectorAll('[data-hub-section-heading]')).forEach((heading) => {
      const sectionId = heading.dataset.hubSectionHeading;
      const visible = !filtered || visibleSections.has(sectionId);
      heading.hidden = !visible;
      const toggle = heading.querySelector('[data-hub-section-toggle]');
      if (toggle) {
        const collapsed = hubCollapsedSections.includes(sectionId);
        const effectiveCollapsed = collapsed && !filtered;
        toggle.hidden = filtered;
        const name = heading.querySelector('h3')?.textContent || '';
        toggle.setAttribute('aria-label', (collapsed ? tr('hub.expand_section', 'Expand section') : tr('hub.collapse_section', 'Collapse section')) + ' · ' + name);
        toggle.setAttribute('aria-expanded', effectiveCollapsed ? 'false' : 'true');
      }
    });
    const previousAudit = grid.querySelector('[data-educator-last-audit]');
    if (previousAudit) previousAudit.hidden = !shells.some(el => el.dataset.hubId === 'pdf-accessibility' && !el.hidden);
    setHubVisibleCount(count);
  }, [hubQuery, hubFavoritesOnly, hubSectionFilter, hubFavoriteIds, hubCards, hubCollapsedSections, pdfFixResult, pdfFixLoading, pdfAuditResult]);
  const hubSections = [
    { id: 'start', label: tr('educator_hub.section_start_title', 'Start here') },
    { id: 'plan', label: tr('educator_hub.section_plan_title', 'Plan and create') },
    { id: 'teach', label: tr('educator_hub.section_teach_title', 'Teach and assess') },
    { id: 'access', label: tr('educator_hub.section_access_title', 'Access and review') },
    { id: 'extend', label: tr('educator_hub.section_extend_title', 'Extend and discover') },
  ].filter((sec) => hubCards.some((card) => card.section === sec.id));
  const launchSingleVisibleHubMatch = () => {
    const grid = hubGridRef.current;
    if (!grid || !hubQuery.trim()) return;
    const visibleShells = Array.from(grid.querySelectorAll('[data-hub-id]')).filter((el) => !el.hidden);
    if (visibleShells.length === 1) {
      const launch = visibleShells[0].querySelector('[data-hub-launch]');
      if (launch) launch.click();
    } else if (visibleShells.length === 0 && relatedRoutine) {
      openRelatedRoutine();
    }
  };
  // Role flags (hideSchoolProfessional / hideFromFamily) are derived above so effects stay in sync with role changes.
  const hubRolePreference = hubRoleOverride || userRole || (isParentMode ? 'family' : isIndependentMode ? 'student' : 'educator');
  const hubRoleRaw = String(hubRolePreference).toLowerCase();
  const hubRoleKey = hubRoleRaw.includes('specialist') ? 'specialist' : hubRoleRaw.includes('clin') ? 'clinician' : (hubRoleRaw.includes('lead') || hubRoleRaw.includes('admin') || hubRoleRaw.includes('principal') || hubRoleRaw.includes('coach')) ? 'leader' : hubRoleRaw.includes('student') ? 'student' : hubRoleRaw.includes('family') ? 'family' : 'educator';
  const hubRoleRecommendations = {
    educator: ['lesson', 'teaching-workspace', 'document', 'assessment-center', 'directions', 'whiteboard', 'page-designer'],
    specialist: ['assessment-center', 'dynamic-assessment', 'behavior-lens', 'symbol-studio', 'pdf-accessibility'],
    clinician: ['behavior-lens', 'dynamic-assessment', 'report-writer', 'assessment-center', 'symbol-studio'],
    leader: ['leadership-hub', 'community-catalog', 'professional-development', 'communications-studio', 'lumen'],
    student: ['lumen', 'document', 'whiteboard', 'page-designer', 'symbol-studio'],
    family: ['document', 'lumen', 'whiteboard', 'page-designer', 'symbol-studio'],
  };
  const availableCards = (ids) => Array.from(new Set(ids)).map(id => hubCardMap.get(id)).filter(Boolean);
  const hubUsageRankedIds = Object.keys(hubUsageCounts)
    .filter(id => hubUsageCounts[id] > 0 && hubCardMap.has(id))
    .sort((a, b) => hubUsageCounts[b] - hubUsageCounts[a]);
  const roleIds = hubRoleRecommendations[hubRoleKey];
  const quickCards = availableCards([...hubFavoriteIds, ...hubRecentIds]);
  // A saved recommendation preference is not the role chosen at launch.
  const specialistCards = staffTools && userRole === 'specialist'
    ? availableCards(['behavior-lens', 'report-writer']).filter(card =>
        typeof (card.id === 'behavior-lens' ? props.setShowBehaviorLens : props.setShowReportWriter) === 'function')
    : [];
  const browseQuickCards = quickCards.filter(card => !specialistCards.some(shortcut => shortcut.id === card.id));
  const recentCards = availableCards(hubRecentIds);
  const favoriteCards = availableCards(hubFavoriteIds);
  const recommendedCards = availableCards([...roleIds.slice(0, 2), ...hubUsageRankedIds, ...roleIds])
    .filter(card => !hubFavoriteIds.includes(card.id)).slice(0, 5);
  const availableRoutines = routines.filter(routine => routine.steps.every(([id]) => !id || hubCardMap.has(id)));
  const quickToolDefs = _educatorQuickToolDefs(tr);
  const quickToolCategories = _educatorQuickToolCategories(tr);
  const quickToolCards = staffTools
    ? quickToolDefs.filter(item => item.kind === 'task' || hubCardMap.has(item.id))
    : [];
  const quickToolMap = new Map(quickToolCards.map(item => [item.id, item]));
  const studentRoomPresets = _educatorStudentRoomPresetMeta(tr);
  const studentRoomEntry = {
    id: 'student-room-presets', kind: 'task', group: 'student-rooms', category: 'sped', icon: 'ShieldCheck',
    title: tr('educator_hub.student_rooms_title', 'Guardrailed Student Room Launcher'),
    desc: tr('educator_hub.student_rooms_desc', 'Configure 1-click teacher-locked student AI rooms with Hint-Only, On-Topic, Reading-Cap, Zero-PII guardrails, and transcript receipts.'),
    keywords: 'student room presets magicstudent writing coach socratic math tutor debate evidence partner study quiz bot historical book character chat guardrailed transcript receipt',
  };
  const pinnedQuickTools = quickToolPins.map(id => quickToolMap.get(id)).filter(Boolean);
  const startHereDefaultTools = _EDUCATOR_START_HERE_DEFAULTS
    .map(def => {
      const item = quickToolMap.get(def.id);
      return item ? { item, label: tr(def.key, def.fallback) } : null;
    })
    .filter(Boolean);
  const qtQuery = hubQuery.trim();
  const [qtExact, qtShorter] = _educatorSearchTerms(qtQuery);
  const qtSearchIndex = new Map(quickToolCards.map(item => [
    item.id,
    _educatorSearchText([
      item.title,
      item.desc,
      item.keywords || '',
      _educatorKeywords[item.id] || '',
      hubCardMap.get(item.id)?.searchText || '',
    ].join(' ')),
  ]));
  const qtTokens = qtShorter && !quickToolCards.some(item => _educatorMatches(qtSearchIndex.get(item.id) || '', qtExact))
    ? qtShorter : qtExact;
  const quickToolsMatchingQuery = qtQuery
    ? quickToolCards.filter(item => _educatorMatches(qtSearchIndex.get(item.id) || '', qtTokens))
    : quickToolCards;
  const quickToolCategoryCounts = quickToolCategories.reduce((acc, cat) => {
    acc[cat.id] = cat.id === 'all'
      ? quickToolsMatchingQuery.length
      : quickToolsMatchingQuery.filter(item => item.category === cat.id).length;
    return acc;
  }, {});
  const filteredQuickToolCards = quickToolsCategory === 'all'
    ? quickToolsMatchingQuery
    : quickToolsMatchingQuery.filter(item => item.category === quickToolsCategory);
  const filteredQuickGenerators = filteredQuickToolCards.filter(item => item.group === 'new');
  const filteredQuickCore = filteredQuickToolCards.filter(item => item.group === 'core');
  const showStudentRoomsCategory = quickToolsCategory === 'all' || quickToolsCategory === 'sped';
  const studentRoomEntryMatchesQuery = !qtQuery || _educatorMatches(
    _educatorSearchText([studentRoomEntry.title, studentRoomEntry.desc, studentRoomEntry.keywords].join(' ')),
    qtTokens
  );
  const filteredStudentRoomPresets = showStudentRoomsCategory
    ? (!qtQuery
        ? studentRoomPresets
        : (() => {
            const matched = studentRoomPresets.filter(preset => _educatorMatches(
              _educatorSearchText([preset.title, preset.desc, 'student room preset guardrailed'].join(' ')),
              qtTokens
            ));
            return matched.length ? matched : (studentRoomEntryMatchesQuery ? studentRoomPresets : []);
          })())
    : [];
  const showStudentRoomsBox = showStudentRoomsCategory && filteredStudentRoomPresets.length > 0;
  const activeQuickToolsCategoryMeta = quickToolCategories.find(c => c.id === quickToolsCategory) || quickToolCategories[0];
  const quickToolsFiltered = Boolean(qtQuery || quickToolsCategory !== 'all');
  const quickToolsStatusText = quickToolsCategory === 'all'
    ? tr('educator_hub.quick_tools_showing', 'Showing {count} of {total} Quick Tools', { count: filteredQuickToolCards.length, total: quickToolCards.length })
    : tr('educator_hub.quick_tools_showing_cat', 'Showing {count} of {total} Quick Tools in {category}', { count: filteredQuickToolCards.length, total: quickToolCards.length, category: activeQuickToolsCategoryMeta.label });
  const selectedRecentOutput = recentOutputs.find(item => item.id === selectedRecentId) || null;
  // A goal can be easier to name than its tool, e.g. "exit ticket".
  // Offer a single relevant routine without changing category or star filters.
  const routineQuery = _educatorSearchText(hubQuery);
  const matchingRoutines = !hubFavoritesOnly && hubSectionFilter === 'all' && routineQuery.length >= 3
    ? _educatorSearchTerms(routineQuery).reduce((found, terms) => found.length ? found : availableRoutines.filter(routine => {
        const text = _educatorSearchText([routine.title, routine.outcome, _educatorRoutineTerms[routine.id]].join(' '));
        return _educatorMatches(text, terms);
      }), []) : [];
  const relatedRoutine = matchingRoutines.length === 1 ? matchingRoutines[0] : null;
  const searchableQuickTasks = staffTools ? [...quickToolCards.filter(item => item.kind === 'task'), studentRoomEntry] : [];
  const matchingQuickTools = staffTools && !hubFavoritesOnly && hubSectionFilter === 'all' && routineQuery.length >= 3
    ? _educatorSearchTerms(routineQuery).reduce((found, terms) => found.length ? found : searchableQuickTasks.filter(item => {
        const text = _educatorSearchText([item.title, item.desc, item.keywords].join(' '));
        return _educatorMatches(text, terms);
      }), []) : [];
  const relatedQuickTool = matchingQuickTools.length === 1 ? matchingQuickTools[0] : null;
  const launchQuickTool = item => {
    if (!item || !staffTools) return;
    if (item.kind === 'task') openTask(item.id);
    else activateHubCard(item.id);
  };
  const openStudentRoomPreset = (presetId) => {
    if (!staffTools) return;
    if (presetId) setRoomPresetInitial(presetId);
    openTask('student-room-presets');
  };
  const relatedLabel = relatedRoutine && tr('educator_hub.routine_match', 'Guided routine · {title}', { title: relatedRoutine.title });
  const hubCountText = relatedLabel ? toolCountText + '. ' + relatedLabel : toolCountText;
  const activeRoutine = availableRoutines.find(routine => routine.id === routineProgress.active);
  const task = hubView === 'browse' && hubQuery ? _educatorTask(hubQuery) : null;
  const ticketLabel = tr('educator_hub.launch_ticket', 'Open a new exit ticket');
  const studioTab = typeof openSymbolStudioAt === 'function' && task && task !== 'exit' ? task : null;
  const studioTabLabel = tab => tab === 'schedule' ? tr('symbol_studio.nav_schedule', 'Sequences')
    : tab === 'quickboards' ? tr('symbol_studio.nav_quickboards', 'Quick Boards')
    : tr('symbol_studio.nav_board', 'Board Builder');
  const visualStep = id => id === 'symbol-studio' && activeRoutine?.id === 'visual' && typeof openSymbolStudioAt === 'function';
  const completedSteps = (routine) => routineProgress.done[routine.id]?.filter(Boolean).length || 0;
  const routineSummary = (routine) => tr('educator_hub.routine_progress', '{done} of {total} steps complete', {
    done: completedSteps(routine), total: routine.steps.length,
  });
  const isGuideStep = id => id === 'teaching-workspace' && activeRoutine?.id === 'lesson' && rehearsalGuides.length > 0;
  const stepLabel = ([id, , action]) => action === 'exit'
    ? ticketLabel
    : visualStep(id) ? hubCardMap.get(id)?.label + ' · ' + studioTabLabel('schedule')
    : isGuideStep(id) ? tr('directions.rehearse_draft', 'Rehearse these directions') : hubCardMap.get(id)?.label;
  const routineText = activeRoutine ? [
    activeRoutine.title, activeRoutine.outcome, '',
    ...activeRoutine.steps.map((step, i) =>
      (routineProgress.done[activeRoutine.id]?.[i] ? '[x] ' : '[ ] ') +
      (step[0] ? hubCardMap.get(step[0]).label + ' — ' : '') + step[1]),
  ].join('\n') : '';
  const toggleRoutineStep = i => {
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
    setHubView('routines');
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
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(routineText);
        copied = true;
      }
    } catch (_) {}
    if (!copied && typeof window !== 'undefined' && typeof window.alloCopyText === 'function') {
      try { copied = !!(await window.alloCopyText(routineText)); } catch (_) {}
    }
    if (!copied && typeof document !== 'undefined' && typeof document.execCommand === 'function' && document.body) {
      try {
        const ta = document.createElement('textarea');
        ta.value = routineText;
        ta.setAttribute('readonly', '');
        ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0;';
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        copied = !!document.execCommand('copy');
        ta.remove();
      } catch (_) {}
    }
    const status = copied ? 'copied' : 'manual';
    if (educatorHubMountedRef.current && request === copyRequest.current) setCopyState(status);
  };
  React.useEffect(() => {
    if (copyState === 'manual') {
      routineCopyRef.current?.focus();
      routineCopyRef.current?.select();
    }
  }, [copyState]);
  const openRoutineTool = ([id, , action]) => {
    if (!hubCardMap.has(id)) return;
    if (action === 'exit') {
      const ticket = _educatorExitTicket(tr, ticketTopicRef.current?.value.trim(), ticketEvidenceRef.current?.value.trim());
      rememberLaunch(id);
      setShowEducatorHub(false);
      openTeachingWorkspace({ sequence: ticket });
    } else if (visualStep(id)) {
      rememberLaunch(id);
      setShowEducatorHub(false);
      openSymbolStudioAt('schedule');
    } else if (isGuideStep(id)) {
      const guideId = rehearsalGuideRef.current?.value || rehearsalGuides[0].id;
      if (!rehearsalGuides.some(guide => guide.id === guideId)) return;
      rememberLaunch(id);
      setShowEducatorHub(false);
      openTeachingWorkspace({ guideId, source: 'educator-routine' });
    } else activateHubCard(id);
  };
  const speakableTools = () => {
    if (hubView === 'quick-tools') return filteredQuickToolCards.map(item => item.title).join(', ') || tr('hub.no_matching_tools', 'No tools match your current filters.');
    if (hubView === 'routines') return activeRoutine
      ? [activeRoutine.title, routineSummary(activeRoutine), ...activeRoutine.steps.map(step => [stepLabel(step), step[1]].filter(Boolean).join('. '))].join(' ')
      : availableRoutines.map(routine => routine.title).join(', ');
    if (hubView === 'personal') {
      const cards = hubManageFavorites ? hubCards : [...quickCards, ...recommendedCards];
      return Array.from(new Set(cards.map(c => c.label))).join(', ');
    }
    const ids = Array.from(hubGridRef.current?.querySelectorAll('[data-hub-id]:not([hidden])') || [], el => el.dataset.hubId);
    const browseIds = hubFiltered ? ids : [...specialistCards.map(card => card.id), ...ids];
    return [relatedLabel, ...availableCards(browseIds).map(c => {
      if (c.id === 'symbol-studio' && studioTab) return c.label + ' · ' + studioTabLabel(studioTab);
      if (c.id === 'teaching-workspace' && task === 'exit') return c.label + ' · ' + ticketLabel;
      return c.label;
    })].filter(Boolean).join(', ') || tr('hub.no_matching_tools', 'No tools match your current filters.');
  };
  React.useEffect(() => {
    if (speakingHubRef.current) stopHubSpeech();
  }, [hubView, hubQuery, hubSectionFilter, hubFavoritesOnly, hubCollapsedSections, hubRoleKey, routineProgress, hideSchoolProfessional, hideFromFamily, quickToolsCategory]);
  const toggleHubSpeech = (sample, language) => {
    if (speakingHubRef.current) { stopHubSpeech(); return; }
    if (isHubGlobalMuted()) { stopHubSpeech(); return; }
    const spoken = typeof sample === 'string' ? sample : tr('educator_hub.title', 'Educator Tools') + '. ' + speakableTools();
    try {
      if (typeof window !== 'undefined' && window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.speak === 'function') {
        speakingHubRef.current = true;
        setIsSpeakingHub(true);
        const playback = typeof language === 'string' && language
          ? window.AlloSpeechPlayer.speak(spoken, { locale: language, language: language.startsWith('ar') ? 'Arabic' : language.startsWith('es') ? 'Spanish (Latin America)' : language })
          : window.AlloSpeechPlayer.speak(spoken);
        Promise.resolve(playback).catch(() => {
          if (speakingHubRef.current) { speakingHubRef.current = false; setIsSpeakingHub(false); }
        });
        return;
      }
      if (typeof window !== 'undefined' && window.speechSynthesis && typeof window.SpeechSynthesisUtterance === 'function') {
        window.speechSynthesis.cancel();
        const utter = new window.SpeechSynthesisUtterance(spoken);
        if (typeof language === 'string' && language) utter.lang = language;
        speakingHubRef.current = true;
        spokeHubSynthRef.current = true;
        setIsSpeakingHub(true);
        utter.onend = () => { spokeHubSynthRef.current = false; speakingHubRef.current = false; setIsSpeakingHub(false); };
        utter.onerror = () => { spokeHubSynthRef.current = false; speakingHubRef.current = false; setIsSpeakingHub(false); };
        (function(_u){try{if(typeof window!=="undefined"){if((typeof window.__alloIsGlobalMuted==="function"&&window.__alloIsGlobalMuted())||window._alloGlobalMute===true||window._alloGlobalMuted===true||window.__alloFlowMuted===true||window.__alloSoundMuted===true||(typeof window.__alloIsTtsOff==="function"&&window.__alloIsTtsOff())||(typeof window.__alloIsTtsDisabled==="function"&&window.__alloIsTtsDisabled())){try{if(_u&&typeof _u.onend==="function")_u.onend();}catch(_){}return;}try{var _rc=window.localStorage&&window.localStorage.getItem("alloflow_ai_config");if(_rc){var _pc=JSON.parse(_rc,function(k,v){return(k==="__proto__"||k==="constructor"||k==="prototype")?undefined:v;});if(_pc&&_pc.ttsProvider==="off"){try{if(_u&&typeof _u.onend==="function")_u.onend();}catch(_){}return;}}}catch(_){}if(_u){if(!_u.lang||!/^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(String(_u.lang))){var _dl=(typeof document!=="undefined"&&document.documentElement&&document.documentElement.lang)||"en";_u.lang=/^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(_dl)?_dl:"en";}if(typeof window.__alloVoiceVolume==="number"&&isFinite(window.__alloVoiceVolume))_u.volume=Math.max(0,Math.min(1,window.__alloVoiceVolume));if(typeof window.__alloPlaybackRate==="number"&&isFinite(window.__alloPlaybackRate)&&window.__alloPlaybackRate>0)_u.rate=Math.max(0.5,Math.min(2,window.__alloPlaybackRate));}}}catch(_){}window.speechSynthesis.speak(_u);})(utter);
      }
    } catch (_) { spokeHubSynthRef.current = false; speakingHubRef.current = false; setIsSpeakingHub(false); }
  };
  const favoriteProps = id => {
    const marked = hubFavoriteIds.includes(id);
    const action = marked ? tr('hub.remove_favorite', 'Remove from favorites') : tr('hub.add_favorite', 'Add to favorites');
    return {
      className: 'eh-star min-w-11 min-h-11',
      title: action,
      'aria-label': action + ' · ' + (hubCardMap.get(id)?.label || id),
      'aria-pressed': marked,
      children: <EducatorIcon name="Star" size={18} fallback={marked ? '★' : '☆'} />,
    };
  };
  const shortcut = (card, withStar = false) => (
    <div className="eh-shortcut" key={card.id}>
      <button type="button" onClick={() => activateHubCard(card.id)}
        disabled={card.id === 'pdf-accessibility' && !!pdfBatchIntakeProgress}>{card.label}</button>
      {withStar && <button type="button" data-hub-favorite="true" data-help-key="educator_hub_favorite"
        {...favoriteProps(card.id)} onClick={() => toggleHubFavorite(card.id)} />}
    </div>
  );
  const views = [
    ['browse', 'Layout', tr('educator_hub.browse', 'Browse tools'), hubCards.length],
    ...(staffTools ? [['quick-tools', 'Wand2', tr('educator_hub.quick_tools', 'Quick Tools'), quickToolCards.length]] : []),
    ['routines', 'ListChecks', tr('educator_hub.routines', 'Guided routines'), activeRoutine ? completedSteps(activeRoutine) + '/' + activeRoutine.steps.length : availableRoutines.length],
    ['personal', 'Star', tr('educator_hub.my_tools', 'My tools'), quickCards.length],
  ];
  React.useLayoutEffect(() => {
    if (!staffTools && hubView === 'quick-tools') setHubView('browse');
  }, [staffTools, hubView]);
  // Expose only names and actions on this mounted dialog. AlloBot never
  // needs the search text, ticket inputs, checklist or response history.
  React.useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !isOpen) return;
    if (activePage) {
      dialog.__alloEducatorTools = { actions: [], close: requestCloseHub };
      return () => { delete dialog.__alloEducatorTools; };
    }
    const actions = [
      ...views.map(([id, , label]) => ({ id: 'view-' + id, label, run: () => {
        showHubView(id);
        dialog.querySelector('[data-educator-view="' + id + '"]')?.focus();
      } })),
      ...hubCards.map(({ id, label }) => ({ id: 'tool-' + id, label, run: () => activateHubCard(id) })),
      ...availableRoutines.map(({ id, title }) => ({ id: 'routine-' + id, label: title, run: () => {
        setHubView('routines');
        selectRoutine(id);
      } })),
    ];
    if (hubView === 'routines' && activeRoutine?.id === 'check') {
      const ticket = activeRoutine.steps.find(step => step[2] === 'exit');
      if (ticket) actions.push({ id: 'new-ticket', label: stepLabel(ticket), run: () => openRoutineTool(ticket) });
    }
    dialog.__alloEducatorTools = { actions, close: requestCloseHub };
    return () => { delete dialog.__alloEducatorTools; };
  });
  if (!isOpen) return null;
  return (
        <div
          className="no-print print:hidden eh-overlay fixed inset-0 z-[260] bg-black/40 flex items-center justify-center overflow-y-auto p-3 sm:p-4"
          style={{ zIndex: 260 }}
          role="presentation"
          onMouseDown={(e) => { backdropMouseDownRef.current = (e.target === e.currentTarget); }}
          onClick={(e) => { if (e.target === e.currentTarget && backdropMouseDownRef.current) requestCloseHub(); backdropMouseDownRef.current = false; }}
        >
          <div id="educator-hub-dialog" ref={dialogRef} tabIndex={-1} data-educator-hub-modal="true" data-help-key="educator_hub_modal_panel"
            data-reading-theme={readingTheme && readingTheme !== 'default' ? readingTheme : undefined}
            className="allo-docsuite eh-dialog bg-white rounded-2xl shadow-2xl focus:outline-none"
            role="dialog" aria-modal="true" aria-labelledby="educator-hub-title" aria-describedby="educator-hub-subtitle">
            <div className="eh-head">
              <span className="eh-brand"><EducatorIcon name="GraduationCap" size={25} fallback="✦" /></span>
              <div className="eh-heading">
                <h2 id="educator-hub-title">{tr('educator_hub.title', 'Educator Tools')}</h2>
                <p id="educator-hub-subtitle">{bt(tr('educator_hub.subtitle', 'Find a tool, follow a classroom routine or reopen a favorite.'))}</p>
              </div>
              {rsReady && (
                <button type="button" className="eh-action eh-square" data-educator-hub-reading-settings="true"
                  aria-haspopup="dialog" aria-label={tr('reading_settings.title', 'Reading & Display Settings')}
                  title={tr('reading_settings.title', 'Reading & Display Settings')}
                  onClick={(e) => {
                    const opts = { opener: e.currentTarget, container: dialogRef.current, t };
                    if (typeof window.__alloOpenReadingSettings === 'function') window.__alloOpenReadingSettings(opts);
                    else if (window.AlloModules?.UIFontLibrary?.openReadingSettings) window.AlloModules.UIFontLibrary.openReadingSettings(opts);
                  }}><span aria-hidden="true">Aa</span></button>
              )}
              {canSpeakHub && !activePage && (
                <button type="button" data-educator-hub-listen="true" className="eh-action eh-listen"
                  aria-pressed={isSpeakingHub}
                  aria-label={isSpeakingHub ? tr('common.stop', 'Stop') : tr('common.listen', 'Listen')}
                  title={isSpeakingHub ? tr('common.stop', 'Stop') : tr('common.listen', 'Listen')}
                  onClick={toggleHubSpeech}>
                  <EducatorIcon name={isSpeakingHub ? 'StopCircle' : 'Volume2'} size={18} fallback={isSpeakingHub ? '■' : '🔊'} />
                  <span>{isSpeakingHub ? tr('common.stop', 'Stop') : tr('common.listen', 'Listen')}</span>
                </button>
              )}
              <button type="button" onClick={requestCloseHub} className="eh-action eh-square eh-close"
                aria-label={tr('educator_hub.close_aria', 'Close educator tools')}>
                <EducatorIcon name="X" fallback="×" />
              </button>
            </div>
            <div className="eh-nav" role="group" hidden={!!activePage} aria-labelledby="educator-hub-title" onKeyDown={(e) => {
              if (e.defaultPrevented || e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229 || e.altKey || e.ctrlKey || e.metaKey) return;
              if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) return;
              const btns = Array.from(e.currentTarget.querySelectorAll('button:not([disabled])')).filter(b => !b.hidden && !b.closest('[hidden], [inert]'));
              const cur = btns.indexOf(e.target);
              if (cur < 0 || btns.length < 2) return;
              let rtl = false;
              try { rtl = getComputedStyle(e.currentTarget).direction === 'rtl'; } catch (_) { rtl = false; }
              let nextIdx = cur;
              if (e.key === 'Home') nextIdx = 0;
              else if (e.key === 'End') nextIdx = btns.length - 1;
              else if ((e.key === 'ArrowRight' && !rtl) || (e.key === 'ArrowLeft' && rtl)) nextIdx = (cur + 1) % btns.length;
              else nextIdx = (cur - 1 + btns.length) % btns.length;
              e.preventDefault();
              btns[nextIdx]?.focus();
            }}>
              {views.map(([id, icon, label, count]) => (
                <button key={id} type="button" data-educator-view={id} aria-pressed={hubView === id}
                  data-help-key={id === 'routines' ? 'educator_hub_routines' : id === 'personal' ? 'educator_hub_quick_access' : 'educator_hub_search'}
                  aria-controls={'educator-' + id} onClick={() => showHubView(id)}>
                  <EducatorIcon name={icon} size={18} fallback={id === 'personal' ? '☆' : id === 'routines' ? '☑' : '▦'} />
                  {label}
                  {!!count && <span className="eh-count" aria-hidden="true">{count}</span>}
                </button>
              ))}
            </div>
            {pdfBatchIntakeProgress && (
              <div className="eh-batch rounded-xl border border-teal-300 bg-teal-50 p-3" role="region" aria-label={_alloS2T("educator_hub.ui.pdf_batch_preparation_progress", "PDF batch preparation progress")}>
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0" role="status" aria-live="polite">
                    <p className="text-sm font-bold text-teal-900">{_alloS2T("educator_hub.ui.preparing_pdf_batch", "Preparing PDF batch:")} {pdfBatchIntakeProgress.completed}/{pdfBatchIntakeProgress.total}</p>
                    <p className="text-xs text-teal-700 truncate">{pdfBatchIntakeProgress.currentName ? ((_alloS2T("educator_hub.ui.reading", "Reading") + " ") + pdfBatchIntakeProgress.currentIndex + ' of ' + pdfBatchIntakeProgress.total + ': ' + pdfBatchIntakeProgress.currentName) : _alloS2T("educator_hub.ui.starting", "Starting…")}</p>
                  </div>
                  <button type="button" onClick={() => _cancelPdfBatchIntake(true)} className="min-h-11 px-3 py-2 rounded-lg border border-rose-300 bg-white text-rose-700 text-xs font-bold hover:bg-rose-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600">{_alloS2T("educator_hub.ui.cancel", "Cancel")}</button>
                </div>
                <progress className="w-full mt-2 accent-teal-600" max={pdfBatchIntakeProgress.total} value={pdfBatchIntakeProgress.completed} aria-label={_alloS2T("educator_hub.ui.pdfs_prepared", "PDFs prepared")} />
              </div>
            )}
            <div className="eh-scroll" data-voice-scroll-body="true" ref={hubBodyRef}>
              {!activePage && specialistCards.length > 0 && ((hubView === 'browse' && !hubFiltered) || (hubView === 'routines' && activeRoutine)) && (
                <div className="eh-specialist" role="group" aria-label={tr('launch_pad.professional_tools', 'Professional tools')}>
                  {specialistCards.map(card => (
                    <button key={card.id} type="button" className="eh-action" data-educator-specialist-shortcut={card.id}
                      onClick={() => activateHubCard(card.id)}>
                      <EducatorIcon name={card.id === 'behavior-lens' ? 'Eye' : 'Edit'} size={18} fallback={card.id === 'behavior-lens' ? '◉' : '✎'} />
                      <span dir="auto">{card.label}</span>
                    </button>
                  ))}
                </div>
              )}
              {activePage && <EducatorTaskPanel key={activePage} actionsRef={taskRef} page={activePage} tr={tr}
                title={hubCardMap.get(activePage)?.label || quickToolMap.get(activePage)?.title || (activePage === 'student-room-presets' ? studentRoomEntry.title : activePage)}
                onBack={() => setTaskPage('')} onClose={finishCloseHub}
                onInbox={staffTools ? openSubmissionInbox : null} onDashboard={staffTools ? openTeacherDashboard : null}
                onReports={staffTools && typeof props.setShowReportWriter === 'function' ? () => setShowReportWriter(true) : null}
                onAdapt={staffTools ? openTextAdaptation : null}
                onComms={staffTools && typeof openCommunicationsStudio === 'function' ? openCommunicationsStudio : null}
                onBridge={staffTools && (typeof openFamilyConversation === 'function' || typeof setBridgeSendOpen === 'function')
                  ? () => { if (typeof openFamilyConversation === 'function') openFamilyConversation(); else setBridgeSendOpen(true); } : null}
                onOpenIep={staffTools ? () => setTaskPage('iep-planning') : null}
                onRecordOutput={staffTools ? recordRecentOutput : null}
                initialRoomPreset={roomPresetInitial}
                settingsReady={rsReady} onListen={canSpeakHub ? toggleHubSpeech : null}
                speaking={isSpeakingHub} onStop={() => { if (speakingHubRef.current) stopHubSpeech(); }} />}
              {staffTools && (
              <section id="educator-quick-tools" hidden={!!activePage || hubView !== 'quick-tools'} data-educator-quick-tools="true">
                <h3 className="eh-title">{tr('educator_hub.quick_tools_title', 'Educator Quick Tools')}</h3>
                <p className="eh-note">{bt(tr('educator_hub.quick_tools_intro', 'Fast, privacy-first teacher generators and daily classroom tools. Drafts stay temporary in this session and copy cleanly to Google Docs.'))}</p>
                {(pinnedQuickTools.length > 0 || startHereDefaultTools.length > 0) && (
                  <div className="eh-qt-start-here" data-quick-tools-start-here="true"
                    data-quick-tools-pinned={pinnedQuickTools.length > 0 ? 'true' : undefined}
                    data-quick-tools-default-favorites={pinnedQuickTools.length === 0 ? 'true' : undefined}>
                    <div className="eh-qt-start-head">
                      <h4>{pinnedQuickTools.length > 0
                        ? tr('educator_hub.quick_tools_pinned', 'Start Here — Pinned Teacher Favorites')
                        : tr('educator_hub.quick_tools_start_here', 'Start Here — Top 4 Teacher Favorites')}</h4>
                      <span className="eh-note">{pinnedQuickTools.length > 0
                        ? tr('educator_hub.quick_tools_pinned_hint', '1-click launch for your starred tools')
                        : tr('educator_hub.quick_tools_start_here_hint', 'Most-used daily tools — star any card below to customize')}</span>
                    </div>
                    {pinnedQuickTools.length > 0 ? (
                      <div className="eh-row">
                        {pinnedQuickTools.map(item => (
                          <div key={item.id} className="eh-shortcut" data-pinned-tool-id={item.id} data-start-here-tool-id={item.id}>
                            <button type="button" onClick={() => launchQuickTool(item)}
                              disabled={item.id === 'pdf-accessibility' && !!pdfBatchIntakeProgress}>
                              {item.title}
                            </button>
                            <button type="button" className="eh-star" aria-pressed="true"
                              aria-label={tr('hub.remove_favorite', 'Remove from favorites') + ' · ' + item.title}
                              onClick={() => toggleQuickToolPin(item.id)}>
                              <EducatorIcon name="Star" size={16} fallback="★" />
                            </button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="eh-qt-start-pills">
                        {startHereDefaultTools.map(({ item, label }) => (
                          <button type="button" key={item.id} className="eh-qt-start-pill"
                            data-start-here-tool-id={item.id}
                            title={item.title}
                            disabled={item.id === 'pdf-accessibility' && !!pdfBatchIntakeProgress}
                            onClick={() => launchQuickTool(item)}>
                            <EducatorIcon name={item.icon} size={16} fallback="✦" />
                            <span>{label}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
                <div className="eh-qt-controls">
                  <div role="search" aria-label={tr('educator_hub.quick_tools_search_label', 'Search quick tools')} className="eh-search">
                    <div className="eh-field">
                      <EducatorIcon name="Search" size={19} fallback="⌕" />
                      <label htmlFor="educator-quick-tools-search" className="sr-only">{tr('educator_hub.quick_tools_search_label', 'Search quick tools')}</label>
                      <input ref={quickToolsSearchRef} id="educator-quick-tools-search" data-quick-tools-search="true" dir="auto"
                        type="search" value={hubQuery} autoComplete="off" maxLength={160} aria-controls="educator-quick-tools-results"
                        onChange={(event) => setHubQuery(event.target.value)}
                        onKeyDown={(event) => {
                          if (event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
                          if (event.key === 'Escape' && hubQuery) {
                            event.preventDefault();
                            event.stopPropagation();
                            if (event.nativeEvent && typeof event.nativeEvent.stopPropagation === 'function') event.nativeEvent.stopPropagation();
                            setHubQuery('');
                          } else if (event.key === 'Enter' && filteredQuickToolCards.length === 1) {
                            event.preventDefault();
                            launchQuickTool(filteredQuickToolCards[0]);
                          }
                        }}
                        placeholder={tr('educator_hub.quick_tools_search_placeholder', 'Filter Quick Tools by keyword (e.g., rubric, IEP, family email, quiz)')} />
                      {hubQuery && <button type="button" data-quick-tools-search-clear="true"
                        aria-label={tr('hub.clear_search', 'Clear')} className="eh-action eh-square"
                        onClick={() => { setHubQuery(''); quickToolsSearchRef.current?.focus(); }}>
                        <EducatorIcon name="X" size={17} fallback="×" />
                      </button>}
                    </div>
                  </div>
                  <div className="eh-qt-pills" role="group" data-quick-tools-category-bar="true"
                    aria-label={tr('educator_hub.quick_tools_filter_aria', 'Filter Quick Tools by workflow category')}
                    onKeyDown={(e) => {
                      if (e.defaultPrevented || e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229 || e.altKey || e.ctrlKey || e.metaKey) return;
                      if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) return;
                      const btns = Array.from(e.currentTarget.querySelectorAll('button:not([disabled])')).filter(b => !b.hidden && !b.closest('[hidden], [inert]'));
                      const cur = btns.indexOf(e.target);
                      if (cur < 0 || btns.length < 2) return;
                      let rtl = false;
                      try { rtl = getComputedStyle(e.currentTarget).direction === 'rtl'; } catch (_) { rtl = false; }
                      let nextIdx = cur;
                      if (e.key === 'Home') nextIdx = 0;
                      else if (e.key === 'End') nextIdx = btns.length - 1;
                      else if ((e.key === 'ArrowRight' && !rtl) || (e.key === 'ArrowLeft' && rtl)) nextIdx = (cur + 1) % btns.length;
                      else nextIdx = (cur - 1 + btns.length) % btns.length;
                      e.preventDefault();
                      btns[nextIdx]?.focus();
                    }}>
                    {quickToolCategories.map(cat => {
                      const count = quickToolCategoryCounts[cat.id] || 0;
                      const active = quickToolsCategory === cat.id;
                      return (
                        <button key={cat.id} type="button" className="eh-qt-pill"
                          data-quick-tools-category={cat.id}
                          aria-pressed={active}
                          onClick={() => setQuickToolsCategory(active && cat.id !== 'all' ? 'all' : cat.id)}>
                          <span>{cat.label}</span>
                          <span className="eh-qt-pill-count" data-quick-tools-category-count={cat.id}>({count})</span>
                        </button>
                      );
                    })}
                  </div>
                  <p className="sr-only" role="status" aria-live="polite" aria-atomic="true" data-quick-tools-status="true">{quickToolsStatusText}</p>
                </div>
                {recentOutputs.length > 0 && (
                  <div className="eh-qt-box" data-recent-outputs="true">
                    <div className="eh-row eh-between">
                      <h4>{tr('educator_hub.recent_outputs_title', 'Recent Session Outputs ({count}/8)', { count: recentOutputs.length })}</h4>
                      <button type="button" className="eh-action" data-recent-outputs-clear="true" onClick={clearRecentOutputs}>
                        {tr('educator_hub.clear_history', 'Clear History')}
                      </button>
                    </div>
                    <p className="eh-note">{tr('educator_hub.recent_outputs_note', 'Kept only in local session memory (never saved to disk). Revisit or refine any recent draft below.')}</p>
                    <div className="eh-recent-list">
                      {recentOutputs.map(entry => (
                        <button type="button" key={entry.id} className="eh-recent-item"
                          data-recent-output-id={entry.id}
                          aria-pressed={selectedRecentId === entry.id}
                          onClick={() => setSelectedRecentId(prev => prev === entry.id ? '' : entry.id)}>
                          <strong>{entry.title}</strong>
                          <span>{entry.toolLabel} · {entry.updatedAt}</span>
                        </button>
                      ))}
                    </div>
                    {selectedRecentOutput && (
                      <div style={{ marginTop: '.75rem' }} data-recent-output-preview="true">
                        <EducatorOutput tr={tr} title={selectedRecentOutput.title}
                          name={selectedRecentOutput.name} text={selectedRecentOutput.text}
                          html={selectedRecentOutput.html} toolId={selectedRecentOutput.toolId}
                          allowRefine={true} />
                      </div>
                    )}
                  </div>
                )}
                <div id="educator-quick-tools-results">
                  {filteredQuickToolCards.length === 0 && !showStudentRoomsBox && quickToolsFiltered && (
                    <div className="eh-row eh-between eh-results" data-quick-tools-empty="true">
                      <div>
                        <strong>{tr('hub.no_matching_tools', 'No tools match your current filters.')}</strong>
                        <p className="eh-note">{tr('educator_hub.quick_tools_empty_tip', 'Try a shorter keyword or switch back to All categories.')}</p>
                      </div>
                      <button type="button" className="eh-action" data-quick-tools-clear-filters="true"
                        onClick={() => { setQuickToolsCategory('all'); setHubQuery(''); quickToolsSearchRef.current?.focus(); }}>
                        {tr('hub.clear_filters', 'Clear filters')}
                      </button>
                    </div>
                  )}
                  {filteredQuickGenerators.length > 0 && (
                    <>
                      <h4 className="eh-label">{tr('educator_hub.quick_tools_drafts', 'Instant teacher generators')}</h4>
                      <div className="eh-routines" data-quick-tools-group="generators">
                        {filteredQuickGenerators.map(item => {
                          const pinned = quickToolPins.includes(item.id);
                          const pinLabel = (pinned ? tr('hub.remove_favorite', 'Remove from favorites') : tr('hub.add_favorite', 'Add to favorites')) + ' · ' + item.title;
                          return (
                            <div key={item.id} className="eh-qt-card" data-quick-tool-category={item.category}>
                              <button type="button" data-quick-tool-id={item.id}
                                onClick={() => launchQuickTool(item)} className="eh-route">
                                <span className="eh-tile-icon"><EducatorIcon name={item.icon} size={22} fallback="✦" /></span>
                                <span>
                                  <strong>{item.title}</strong>
                                  <span className="eh-note">{bt(item.desc)}</span>
                                  <span className="eh-route-info"><bdi>{tr('educator_hub.quick_tool_open', 'Open quick draft')}</bdi>
                                    <EducatorIcon name="ArrowRight" size={16} fallback="→" /></span>
                                </span>
                              </button>
                              <button type="button" className="eh-star" data-quick-tool-pin={item.id}
                                aria-pressed={pinned} aria-label={pinLabel} title={pinLabel}
                                onClick={() => toggleQuickToolPin(item.id)}>
                                <EducatorIcon name="Star" size={18} fallback={pinned ? '★' : '☆'} />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </>
                  )}
                  {showStudentRoomsBox && (
                    <div className="eh-qt-box" data-quick-tools-group="student-rooms" data-quick-tool-category="sped">
                      <div className="eh-row eh-between">
                        <div>
                          <h4>{tr('educator_hub.student_rooms_title', 'Guardrailed Student Room Launcher')}</h4>
                          <p className="eh-note">{bt(tr('educator_hub.student_rooms_intro', '1-click MagicStudent-style presets with teacher-locked Hint-Only, On-Topic, Reading-Cap, and Zero-PII guardrails plus printable academic integrity receipts.'))}</p>
                        </div>
                        <button type="button" className="eh-action eh-primary bg-indigo-700" data-student-room-launcher="true"
                          onClick={() => openStudentRoomPreset(roomPresetInitial)}>
                          <EducatorIcon name="ShieldCheck" size={18} fallback="✓" />
                          {tr('educator_hub.student_rooms_open', 'Configure Student Room')}
                        </button>
                      </div>
                      <div className="eh-routines" style={{ marginTop: '.75rem' }}>
                        {filteredStudentRoomPresets.map(preset => (
                          <button type="button" key={preset.id} data-student-room-preset={preset.id}
                            onClick={() => openStudentRoomPreset(preset.id)} className="eh-route">
                            <span className="eh-tile-icon"><EducatorIcon name={preset.icon} size={20} fallback="✦" /></span>
                            <span>
                              <strong>{preset.title}</strong>
                              <span className="eh-note">{bt(preset.desc)}</span>
                              <span className="eh-route-info"><bdi>{tr('educator_hub.student_room_launch_preset', 'Open preset')}</bdi>
                                <EducatorIcon name="ArrowRight" size={16} fallback="→" /></span>
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  {filteredQuickCore.length > 0 && (
                    <>
                      <h4 className="eh-label">{tr('educator_hub.quick_tools_core', 'Core classroom quick tools')}</h4>
                      <div className="eh-routines" data-quick-tools-group="core">
                        {filteredQuickCore.map(item => {
                          const pinned = quickToolPins.includes(item.id);
                          const pinLabel = (pinned ? tr('hub.remove_favorite', 'Remove from favorites') : tr('hub.add_favorite', 'Add to favorites')) + ' · ' + item.title;
                          return (
                            <div key={item.id} className="eh-qt-card" data-quick-tool-category={item.category}>
                              <button type="button" data-quick-tool-id={item.id}
                                disabled={item.id === 'pdf-accessibility' && !!pdfBatchIntakeProgress}
                                onClick={() => launchQuickTool(item)} className="eh-route">
                                <span className="eh-tile-icon"><EducatorIcon name={item.icon} size={22} fallback="•" /></span>
                                <span>
                                  <strong>{item.title}</strong>
                                  <span className="eh-note">{bt(item.desc)}</span>
                                  <span className="eh-route-info"><bdi>{tr('educator_hub.quick_tool_launch', 'Open tool')}</bdi>
                                    <EducatorIcon name="ArrowRight" size={16} fallback="→" /></span>
                                </span>
                              </button>
                              <button type="button" className="eh-star" data-quick-tool-pin={item.id}
                                aria-pressed={pinned} aria-label={pinLabel} title={pinLabel}
                                onClick={() => toggleQuickToolPin(item.id)}>
                                <EducatorIcon name="Star" size={18} fallback={pinned ? '★' : '☆'} />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </>
                  )}
                </div>
              </section>
              )}
              <section id="educator-routines" hidden={!!activePage || hubView !== 'routines'} data-help-key="educator_hub_routines">
                {!activeRoutine ? (
                  <>
                    <h3 ref={routineTitleRef} tabIndex={-1} className="eh-title">{tr('educator_hub.routine_choose', 'What do you want to do?')}</h3>
                    <p className="eh-note">{bt(tr('educator_hub.routine_intro', 'Choose a routine to see the steps and open each tool. Check off your progress as you go.'))}</p>
                    <div className="eh-routines">
                      {availableRoutines.map(routine => (
                        <button type="button" key={routine.id} data-educator-routine={routine.id}
                          onClick={() => selectRoutine(routine.id)} className="eh-route">
                          <span className="eh-tile-icon"><EducatorIcon name={routine.icon} size={22} fallback="✓" /></span>
                          <span>
                            <strong>{routine.title}</strong>
                            <span className="eh-note">{bt(routine.outcome)}</span>
                            <span className="eh-route-info"><bdi>{completedSteps(routine) ? routineSummary(routine) :
                              tr('educator_hub.routine_steps', '{count} steps', { count: routine.steps.length })}</bdi>
                              <EducatorIcon name="ArrowRight" size={16} fallback="→" /></span>
                          </span>
                        </button>
                      ))}
                    </div>
                  </>
                ) : (
                  <div data-active-routine={activeRoutine.id}>
                    <div className="eh-row eh-between eh-routine-actions">
                      <button type="button" className="eh-action" data-educator-routines-back="true" onClick={() => selectRoutine('')}>
                        <EducatorIcon name="ChevronLeft" size={17} fallback="‹" />{tr('educator_hub.routine_all', 'All routines')}
                      </button>
                      <button type="button" className="eh-action" data-educator-routine-copy="true" onClick={copyRoutine}>
                        <EducatorIcon name="Copy" size={17} fallback="⧉" />{tr('educator_hub.routine_copy', 'Copy checklist')}
                      </button>
                    </div>
                    <p role="status" className="eh-note">{copyState === 'copied' ? tr('educator_hub.routine_copied', 'Checklist copied.') :
                      copyState === 'manual' ? tr('educator_hub.routine_manual', 'Select and copy the checklist below.') : ''}</p>
                    {copyState === 'manual' && <textarea ref={routineCopyRef} dir="auto" readOnly rows={7} value={routineText} aria-label={activeRoutine.title} />}
                    <h3 ref={routineTitleRef} tabIndex={-1} className="eh-title">{activeRoutine.title}</h3>
                    <p className="eh-note">{bt(activeRoutine.outcome)}</p>
                    <div className="eh-progress" role="status">
                      <span dir="auto">{routineSummary(activeRoutine)}</span>
                      <progress max={activeRoutine.steps.length} value={completedSteps(activeRoutine)} aria-label={activeRoutine.title} />
                    </div>
                    <ol className="eh-steps">
                      {activeRoutine.steps.map((step, i) => {
                        const done = !!routineProgress.done[activeRoutine.id]?.[i];
                        const busy = step[0] === 'pdf-accessibility' && !!pdfBatchIntakeProgress;
                        return (
                          <li key={i} data-educator-step={i} data-done={done}>
                            <div>
                              <label>
                                <input type="checkbox" checked={done} onChange={() => toggleRoutineStep(i)} />
                                <span>
                                  <strong>{tr('educator_hub.routine_step', 'Step {number}', { number: i + 1 })}</strong>
                                  <span className="eh-note">{bt(step[1])}</span>
                                </span>
                              </label>
                              {isGuideStep(step[0]) && (
                                <label style={{ display:'grid', gap:4, marginTop:8, minWidth:0 }}>
                                  {tr('educator_hub.rehearsal_material', 'Directions to rehearse')}
                                  <select key={rehearsalGuides[0].id} ref={rehearsalGuideRef} data-rehearsal-guide="" dir="auto"
                                    style={{ width:'100%', minWidth:0, maxWidth:'100%', background:'var(--eh-face)', color:'var(--eh-text)', border:'1px solid var(--eh-edge)', borderRadius:8, padding:'0 .5rem', minHeight:44 }}>
                                    {rehearsalGuides.map((guide, index) => <option value={guide.id} key={guide.id}>{(index + 1) + '. ' + guide.title}</option>)}
                                  </select>
                                </label>
                              )}
                              {step[2] === 'exit' && (
                                <details className="eh-ticket" onKeyDown={(e) => {
                                  if (e.key !== 'Escape' || e.defaultPrevented || !e.currentTarget.open || e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229) return;
                                  e.preventDefault();
                                  e.stopPropagation();
                                  if (e.nativeEvent && typeof e.nativeEvent.stopPropagation === 'function') e.nativeEvent.stopPropagation();
                                  e.currentTarget.open = false;
                                  e.currentTarget.querySelector('summary')?.focus();
                                }}>
                                  <summary>{tr('educator_hub.ticket_customize', 'Tailor the exit ticket (optional)')}</summary>
                                  <div className="eh-ticket-fields">
                                    <label>
                                      {tr('educator_hub.ticket_topic', 'Topic for students')}
                                      <input ref={ticketTopicRef} data-ticket-topic="true" dir="auto" maxLength={80} autoComplete="off"
                                        placeholder={tr('educator_hub.ticket_example', 'e.g. equivalent fractions')} />
                                    </label>
                                    <label>
                                      {tr('educator_hub.ticket_evidence', 'What to look for (teacher only)')}
                                      <input ref={ticketEvidenceRef} data-ticket-evidence="true" dir="auto" maxLength={300} autoComplete="off"
                                        placeholder={tr('educator_hub.ticket_evidence_example', 'e.g. equal parts of the same whole')} />
                                    </label>
                                  </div>
                                  <p className="eh-note">{tr('educator_hub.ticket_privacy', 'Leave out names. Only the topic appears on student screens and worksheets. Save the ticket in Teaching Workspace to reuse it.')}</p>
                                </details>
                              )}
                            </div>
                            {step[0] && <button type="button" className="eh-action eh-primary bg-indigo-700" disabled={busy}
                              data-routine-launch={step[0]} onClick={() => openRoutineTool(step)}>
                              {stepLabel(step)}<EducatorIcon name="ArrowRight" size={16} fallback="→" />
                            </button>}
                          </li>
                        );
                      })}
                    </ol>
                    <div className="eh-row eh-between">
                      <p className="eh-note">{bt(tr('educator_hub.routine_return', 'Reopen Educator Tools in this tab to continue. Only you mark steps complete.'))}</p>
                      {completedSteps(activeRoutine) > 0 && <button type="button" className="eh-action" data-educator-reset="true"
                        onClick={() => confirmReset ? saveRoutine(activeRoutine.id, { ...routineProgress.done, [activeRoutine.id]: [] }) : setConfirmReset(true)}
                        onKeyDown={(e) => {
                          if (confirmReset && e.key === 'Escape' && !e.defaultPrevented && !e.isComposing && !e.nativeEvent?.isComposing && e.keyCode !== 229) {
                            e.preventDefault();
                            e.stopPropagation();
                            if (e.nativeEvent && typeof e.nativeEvent.stopPropagation === 'function') e.nativeEvent.stopPropagation();
                            setConfirmReset(false);
                          }
                        }}
                        onBlur={() => setConfirmReset(false)}>
                        {confirmReset ? tr('educator_hub.routine_confirm', 'Confirm reset') : tr('educator_hub.routine_reset', 'Reset checklist')}
                      </button>}
                    </div>
                  </div>
                )}
              </section>
              <section id="educator-personal" hidden={!!activePage || hubView !== 'personal'}>
                <div className="eh-row eh-between">
                  <h3 className="eh-title">{tr('hub.quick_access', 'Quick access')}</h3>
                  <button type="button" data-help-key="educator_hub_manage_favorites" aria-expanded={hubManageFavorites}
                    aria-controls="educator-favorite-list" className="eh-action" onClick={() => setHubManageFavorites(value => !value)}>
                    <EducatorIcon name="Settings2" size={16} fallback="⚙" />{tr('hub.manage_favorites', 'Manage favorites')}
                  </button>
                </div>
                <div id="educator-favorite-list" hidden={!hubManageFavorites} data-help-key="educator_hub_manage_favorites_list">
                  {hubManageFavorites && <div className="eh-shortcuts">
                    {hubCards.map(card => shortcut(card, true))}
                  </div>}
                </div>
                {!hubManageFavorites && (
                  <div data-help-key="educator_hub_quick_access">
                    <h4 className="eh-label">{tr('hub.favorites_only', 'Favorites')}</h4>
                    {favoriteCards.length ? <div className="eh-shortcuts">{favoriteCards.map(card => shortcut(card, true))}</div> :
                      <p className="eh-note">{bt(tr('educator_hub.empty_favorites', 'Select the star on a tool to keep it here.'))}</p>}
                    {recentCards.length > 0 && (
                      <>
                        <div className="eh-row eh-between">
                          <h4 className="eh-label">{tr('educator_hub.recent', 'Recently opened')}</h4>
                          <button type="button" data-hub-clear-recent="true" className="eh-action"
                            onClick={() => {
                              setHubRecentIds([]);
                              try { localStorage.removeItem('alloflow_hub_educator_recent'); } catch (_) {}
                              dialogRef.current?.querySelector('[data-educator-view="personal"]')?.focus();
                            }}>
                            {tr('hub.clear_recent', 'Clear recent')}
                          </button>
                        </div>
                        <div className="eh-shortcuts">{recentCards.map(card => shortcut(card))}</div>
                      </>
                    )}
                  </div>
                )}
                <div className="eh-recommendations" data-help-key="educator_hub_recommended">
                  <div className="eh-row eh-between">
                    <h4 className="eh-label">{tr('hub.recommended', 'Recommended tools')}</h4>
                    <div className="eh-row" data-hub-more-options="true">
                      <label htmlFor="educator-hub-role">{tr('hub.role_label', 'Recommendations for')}</label>
                      <select id="educator-hub-role" data-help-key="educator_hub_role" value={hubRoleKey} onChange={(event) => setHubRoleOverride(event.target.value)}>
                        <option value="educator">{tr('hub.role_educator', 'Educators')}</option>
                        <option value="specialist">{tr('educator_hub.role_specialist', 'Specialists')}</option>
                        <option value="clinician">{tr('hub.role_clinician', 'Clinicians')}</option>
                        <option value="leader">{tr('hub.role_leader', 'Leaders')}</option>
                        <option value="student">{tr('hub.role_student', 'Students')}</option>
                        <option value="family">{tr('hub.role_family', 'Families')}</option>
                      </select>
                    </div>
                  </div>
                  <p className="eh-note">{bt(tr('hub.recommended_hint', 'Based on your role and local tool use'))}</p>
                  <div className="eh-shortcuts">{recommendedCards.map(card => shortcut(card, true))}</div>
                  {hubUsageRankedIds.length > 0 && (
                    <button type="button" className="eh-action" data-educator-clear-usage="true" onClick={() => {
                      setHubUsageCounts({});
                      try { localStorage.removeItem('alloflow_hub_educator_usage'); } catch (_) {}
                      dialogRef.current?.querySelector('#educator-hub-role')?.focus();
                    }}>{tr('educator_hub.reset_suggestions', 'Reset usage history')}</button>
                  )}
                </div>
              </section>
              <section id="educator-browse" hidden={!!activePage || hubView !== 'browse'}>
                <div role="search" aria-label={tr('hub.search_label', 'Search tools')} className="eh-search">
                  <div className="eh-field">
                    <EducatorIcon name="Search" size={19} fallback="⌕" />
                    <label htmlFor="educator-hub-search" className="sr-only">{tr('hub.search_label', 'Search tools')}</label>
                    <input ref={hubSearchRef} id="educator-hub-search" data-help-key="educator_hub_search" dir="auto"
                      type="search" value={hubQuery} autoComplete="off" maxLength={160} aria-controls="educator-tool-results"
                      onChange={(event) => setHubQuery(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
                        if (event.key === 'Escape' && hubQuery) {
                          event.preventDefault();
                          event.stopPropagation();
                          if (event.nativeEvent && typeof event.nativeEvent.stopPropagation === 'function') event.nativeEvent.stopPropagation();
                          setHubQuery('');
                        } else if (event.key === 'Enter') {
                          event.preventDefault();
                          launchSingleVisibleHubMatch();
                        } else if (event.key === 'ArrowDown') {
                          const firstMatch = dialogRef.current?.querySelector('#educator-browse [data-educator-match]:not([disabled]), #educator-browse [data-quick-tool-match]:not([disabled]), #educator-tool-results [data-hub-id]:not([hidden]) [data-hub-launch]:not([disabled])');
                          if (firstMatch) {
                            event.preventDefault();
                            firstMatch.focus();
                          }
                        }
                      }}
                      placeholder={tr('educator_hub.find', 'Search by tool or task')} />
                    {hubQuery && <button type="button" data-help-key="educator_hub_search_clear"
                      aria-label={tr('hub.clear_search', 'Clear')} className="eh-action eh-square"
                      onClick={() => { setHubQuery(''); hubSearchRef.current?.focus(); }}>
                      <EducatorIcon name="X" size={17} fallback="×" />
                    </button>}
                  </div>
                  <button type="button" data-help-key="educator_hub_favorites_only" aria-pressed={hubFavoritesOnly}
                    onClick={() => setHubFavoritesOnly(value => !value)} className="eh-action eh-star-filter"
                    title={tr('hub.favorites_only', 'Favorites')} aria-label={tr('hub.favorites_only', 'Favorites')}>
                    <EducatorIcon name="Star" size={17} fallback="☆" /><span>{tr('hub.favorites_only', 'Favorites')}</span>
                  </button>
                </div>
                {hubSections.length >= 2 && (
                  <div data-hub-section-filter-bar="true" data-help-key="educator_hub_category_filter" className="eh-filters"
                    role="group" aria-label={tr('hub.filter_by_category', 'Filter tools by category')} onKeyDown={(e) => {
                      if (e.defaultPrevented || e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229 || e.altKey || e.ctrlKey || e.metaKey) return;
                      if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) return;
                      const btns = Array.from(e.currentTarget.querySelectorAll('button:not([disabled])')).filter(b => !b.hidden && !b.closest('[hidden], [inert]'));
                      const cur = btns.indexOf(e.target);
                      if (cur < 0 || btns.length < 2) return;
                      let rtl = false;
                      try { rtl = getComputedStyle(e.currentTarget).direction === 'rtl'; } catch (_) { rtl = false; }
                      let nextIdx = cur;
                      if (e.key === 'Home') nextIdx = 0;
                      else if (e.key === 'End') nextIdx = btns.length - 1;
                      else if ((e.key === 'ArrowRight' && !rtl) || (e.key === 'ArrowLeft' && rtl)) nextIdx = (cur + 1) % btns.length;
                      else nextIdx = (cur - 1 + btns.length) % btns.length;
                      e.preventDefault();
                      btns[nextIdx]?.focus();
                    }}>
                    {[{ id: 'all', label: tr('hub.section_all', 'All') }, ...hubSections].map(sec => (
                      <button key={sec.id} type="button" data-hub-section-filter={sec.id}
                        aria-pressed={hubSectionFilter === sec.id}
                        onClick={() => setHubSectionFilter(hubSectionFilter === sec.id ? 'all' : sec.id)}>{sec.label}</button>
                    ))}
                    <select aria-label={tr('hub.filter_by_category', 'Filter tools by category')} value={hubSectionFilter}
                      onChange={(event) => setHubSectionFilter(event.target.value)}>
                      <option value="all">{tr('educator_hub.all_categories', 'All categories')}</option>
                      {hubSections.map(sec => <option key={sec.id} value={sec.id}>{sec.label}</option>)}
                    </select>
                    {!hubFiltered && <span className="eh-total" aria-hidden="true" dir="auto">{hubCountText}</span>}
                  </div>
                )}
                <p className="sr-only" aria-live="polite" aria-atomic="true">{hubCountText}</p>
                {hubFiltered && (
                  <div className="eh-row eh-between eh-results">
                    <div>
                      <strong dir="auto">{hubVisibleCount === 0 && relatedRoutine ? tr('educator_hub.routine_only', 'One guided routine matches') : hubVisibleCount === 0 ?
                        (hubFavoritesOnly && !favoriteCards.length ? tr('educator_hub.no_favorites', 'No favorites yet.') :
                        tr('hub.no_matching_tools', 'No tools match your current filters.')) :
                        tr('educator_hub.results', 'Showing {count} of {total}', { count: hubVisibleCount, total: hubCards.length })}</strong>
                      {hubVisibleCount === 0 && !relatedRoutine && <p className="eh-note">{hubFavoritesOnly && !favoriteCards.length ?
                        tr('educator_hub.empty_favorites', 'Select the star on a tool to keep it here.') :
                        tr('educator_hub.search_tip', 'Try a shorter search or clear the category and favorites filters.')}</p>}
                      {hubVisibleCount === 1 && !!hubQuery.trim() && <span className="eh-enter"> · {tr('educator_hub.enter', 'Press Enter in search to open')}</span>}
                    </div>
                    <button type="button" className="eh-action" onClick={() => { clearHubFilters(); hubSearchRef.current?.focus(); }}>{tr('hub.clear_filters', 'Clear filters')}</button>
                  </div>
                )}
                {relatedRoutine && (
                  <button type="button" className="eh-action eh-route-match" data-educator-match={relatedRoutine.id}
                    data-help-key="educator_hub_routines" onClick={openRelatedRoutine}>
                    <EducatorIcon name={relatedRoutine.icon} size={18} fallback="✓" />
                    {relatedLabel}<EducatorIcon name="ArrowRight" size={16} fallback="→" />
                  </button>
                )}
                {relatedQuickTool && (
                  <button type="button" className="eh-action eh-route-match" data-quick-tool-match={relatedQuickTool.id}
                    onClick={() => launchQuickTool(relatedQuickTool)}>
                    <EducatorIcon name={relatedQuickTool.icon} size={18} fallback="✦" />
                    {tr('educator_hub.quick_tool_match', 'Quick Tool · {title}', { title: relatedQuickTool.title })}
                    <EducatorIcon name="ArrowRight" size={16} fallback="→" />
                  </button>
                )}
                {!hubFiltered && hubCards.length > 0 && hubVisibleCount === 0 && (
                  <button type="button" className="eh-action" onClick={() => setHubCollapsedSections([])}>
                    {tr('educator_hub.expand_all', 'Expand all categories')}
                  </button>
                )}
                {!hubFiltered && browseQuickCards.length > 0 && (
                  <div className="eh-row eh-recent">
                    <span>{tr('hub.quick_access', 'Quick access')}</span>
                    {browseQuickCards.slice(0, 3).map(card => (
                      <button type="button" className="eh-action" key={card.id} disabled={card.id === 'pdf-accessibility' && !!pdfBatchIntakeProgress} onClick={() => activateHubCard(card.id)}>{card.label}</button>
                    ))}
                  </div>
                )}
                <div ref={hubGridRef} id="educator-tool-results" className="eh-grid"
                  onClickCapture={(event) => {
                    const target = event.target.closest?.('[data-hub-launch], [data-hub-behavior-lens-practice], [data-hub-bridge-send]');
                    const id = target?.closest('[data-hub-id]')?.dataset.hubId;
                    if (target && !target.disabled && !event.defaultPrevented && id !== 'pdf-accessibility') rememberLaunch(id);
                  }}>
              <div className="col-span-full" data-hub-section-heading="start">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="text-sm font-black uppercase tracking-wide text-indigo-800">{tr('educator_hub.section_start_title', 'Start here')}</h3>
                    <p className="text-xs text-slate-600 mt-1">{bt(tr('educator_hub.section_start_desc', 'Plan the next lesson, gather evidence, and prepare the materials students will use.'))}</p>
                  </div>
                  <button type="button" data-help-key="educator_hub_section_toggle" data-hub-section-toggle="start" aria-expanded={!hubCollapsedSections.includes('start')} aria-label={hubCollapsedSections.includes('start') ? tr('hub.expand_section', 'Expand section') : tr('hub.collapse_section', 'Collapse section')} onClick={() => toggleHubSection('start')} className="eh-action eh-square"><EducatorIcon name={hubCollapsedSections.includes('start') ? 'ChevronDown' : 'ChevronUp'} size={18} fallback={hubCollapsedSections.includes('start') ? '+' : '−'} /></button>
                </div>
              </div>
              <div className="relative group" data-hub-id="lesson" data-hub-label="Help me build a lesson" data-hub-section="start">
                <button type="button" data-hub-launch="true" data-help-key="educator_hub_lesson_builder_card" onClick={() => { setShowEducatorHub(false); startLessonFlow(); }}>
                  <span className="eh-tile-icon"><EducatorIcon name="Wand2" fallback="🪄" /></span>
                  <span>
                    <span className="block font-bold">{tr('educator_hub.lesson_builder_title', 'Help me build a lesson')}</span>
                    <span className="eh-note">{bt(tr('educator_hub.lesson_builder_desc', 'Plan a differentiated lesson step by step with AlloBot.'))}</span>
                  </span>
                </button>
                <button type="button" data-hub-favorite="true" data-help-key="educator_hub_favorite" {...favoriteProps('lesson')} onClick={() => toggleHubFavorite('lesson')} />
              </div>
              <div className="relative group" data-hub-id="lumen" data-hub-label="Lumen" data-hub-section="start">
                <button type="button" data-hub-launch="true" data-help-key="educator_hub_lumen_card" onClick={() => { setShowEducatorHub(false); setLabToolData(prev => ({ ...prev, lumen: { ...((prev && prev.lumen) || {}), mode: 'home' } })); setStemLabTool('lumen'); setShowStemLab(true); }}>
                  <span className="eh-tile-icon"><EducatorIcon name="Lightbulb" fallback="💡" /></span>
                  <span>
                    <span className="block font-bold">{tr('educator_hub.lumen_title', 'Lumen')}</span>
                    <span className="eh-note">{bt(tr('educator_hub.lumen_desc', 'Find sources, cite passages and explore the evidence behind a claim.'))}</span>
                  </span>
                </button>
                <button type="button" data-hub-favorite="true" data-help-key="educator_hub_favorite" {...favoriteProps('lumen')} onClick={() => toggleHubFavorite('lumen')} />
              </div>
              <div className="relative group" data-hub-id="document" data-hub-label="Document Hub" data-hub-section="start">
                <button type="button" data-hub-launch="true" data-help-key="educator_hub_document_hub_card" onClick={() => { setShowEducatorHub(false); openExportPreview('print'); }}>
                  <span className="eh-tile-icon"><EducatorIcon name="FileText" fallback="📄" /></span>
                  <span>
                    <span className="block font-bold">{tr('educator_hub.document_hub_title', 'Document Hub')}</span>
                    <span className="eh-note">{bt(tr('educator_hub.document_hub_desc', 'Edit materials, check accessibility and export a PDF, worksheet or slide deck.'))}</span>
                  </span>
                </button>
                <button type="button" data-hub-favorite="true" data-help-key="educator_hub_favorite" {...favoriteProps('document')} onClick={() => toggleHubFavorite('document')} />
              </div>
              <div className="relative group" data-hub-id="whiteboard" data-hub-label="Whiteboard" data-hub-section="start">
                <button type="button" data-hub-launch="true" data-help-key="educator_hub_whiteboard_card" onClick={() => { setShowEducatorHub(false); try { openWhiteboard(); } catch (_e) {} }}>
                  <span className="eh-tile-icon"><EducatorIcon name="PenTool" fallback="✏️" /></span>
                  <span>
                    <span className="block font-bold">{tr('educator_hub.whiteboard_title', 'Whiteboard')}</span>
                    <span className="eh-note">{bt(tr('educator_hub.whiteboard_desc', 'Sketch a diagram, map an idea or build a graphic organizer.'))}</span>
                  </span>
                </button>
                <button type="button" data-hub-favorite="true" data-help-key="educator_hub_favorite" {...favoriteProps('whiteboard')} onClick={() => toggleHubFavorite('whiteboard')} />
              </div>
              <div className="col-span-full" data-hub-section-heading="plan">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="text-sm font-black uppercase tracking-wide text-indigo-800">{tr('educator_hub.section_plan_title', 'Plan and create')}</h3>
                    <p className="text-xs text-slate-600 mt-1">{bt(tr('educator_hub.section_plan_desc', 'Turn ideas and evidence into lessons, documents, and accessible learning materials.'))}</p>
                  </div>
                  <button type="button" data-help-key="educator_hub_section_toggle" data-hub-section-toggle="plan" aria-expanded={!hubCollapsedSections.includes('plan')} aria-label={hubCollapsedSections.includes('plan') ? tr('hub.expand_section', 'Expand section') : tr('hub.collapse_section', 'Collapse section')} onClick={() => toggleHubSection('plan')} className="eh-action eh-square"><EducatorIcon name={hubCollapsedSections.includes('plan') ? 'ChevronDown' : 'ChevronUp'} size={18} fallback={hubCollapsedSections.includes('plan') ? '+' : '−'} /></button>
                </div>
              </div>
              <div className="relative group" data-hub-id="throughline" data-hub-label="Learning Web: Unit Path" data-hub-section="plan">
                <button type="button" data-hub-launch="true" data-help-key="educator_hub_throughline_card" onClick={() => { setShowEducatorHub(false); setShowMindMap(true); }}>
                  <span className="eh-tile-icon"><EducatorIcon name="GitMerge" fallback={'\uD83E\uDDF5'} /></span>
                  <span>
                    <span className="block font-bold">{tr('educator_hub.throughline_title', 'Learning Web: Unit Path')}</span>
                    <span className="eh-note">{bt(tr('educator_hub.throughline_desc', 'Sequence lessons and connect them to standards and evidence.'))}</span>
                  </span>
                </button>
                <button type="button" data-hub-favorite="true" data-help-key="educator_hub_favorite" {...favoriteProps('throughline')} onClick={() => toggleHubFavorite('throughline')} />
              </div>
              {!hideSchoolProfessional && typeof openTextAdaptation === 'function' && (
              <div className="relative group" data-hub-id="text-adaptation" data-hub-label="Text Adaptation" data-hub-section="plan">
                <button type="button" data-hub-launch="true" data-help-key="tool_simplified"
                  onClick={() => { setShowEducatorHub(false); openTextAdaptation(); }}>
                  <span className="eh-tile-icon"><EducatorIcon name="BookOpen" fallback="Aa" /></span>
                  <span>
                    <span className="block font-bold">{tr('sidebar.tool_simplified', 'Text Adaptation')}</span>
                    <span className="eh-note">{bt(tr('sidebar.read_original_with_supports', 'Read original with supports'))} · {bt(tr('sidebar.create_adapted_companion', 'Create adapted companion'))}</span>
                  </span>
                </button>
                <button type="button" data-hub-favorite="true" data-help-key="educator_hub_favorite" {...favoriteProps('text-adaptation')} onClick={() => toggleHubFavorite('text-adaptation')} />
              </div>
              )}
              {staffTools && (
              <div className="relative group" data-hub-id="rubrics" data-hub-label="Rubrics" data-hub-section="plan">
                <button type="button" data-hub-launch="true" onClick={() => openTask('rubrics')}>
                  <span className="eh-tile-icon"><EducatorIcon name="Scale" fallback="≣" /></span>
                  <span>
                    <span className="block font-bold">{tr('educator_hub.rubric_title', 'Rubrics')}</span>
                    <span className="eh-note">{bt(tr('educator_hub.rubric_desc', 'Write criteria or give feedback using a rubric.'))}</span>
                  </span>
                </button>
                <button type="button" data-hub-favorite="true" data-help-key="educator_hub_favorite" {...favoriteProps('rubrics')} onClick={() => toggleHubFavorite('rubrics')} />
              </div>
              )}
              <div className="relative group" data-hub-id="page-designer" data-hub-label="Page Designer" data-hub-section="plan">
                <button type="button" data-hub-launch="true" data-help-key="educator_hub_allo_studio_card" onClick={() => { setShowEducatorHub(false); setIsAlloStudioOpen(true); }}>
                  <span className="eh-tile-icon"><EducatorIcon name="Palette" fallback="🎨" /></span>
                  <span>
                    <span className="block font-bold">{tr('educator_hub.allo_studio_title', 'Page Designer')}</span>
                    <span className="eh-note">{bt(tr('educator_hub.allo_studio_desc', 'Design worksheets, posters and slides with alt text and reading order.'))}</span>
                  </span>
                </button>
                <button type="button" data-hub-favorite="true" data-help-key="educator_hub_favorite" {...favoriteProps('page-designer')} onClick={() => toggleHubFavorite('page-designer')} />
              </div>
              <div className="relative group" data-hub-id="video-studio" data-hub-label="Video Studio" data-hub-section="plan">
                <button type="button" data-hub-launch="true" data-help-key="educator_hub_video_studio_card" onClick={() => { setShowEducatorHub(false); setIsVideoStudioOpen(true); }}>
                  <span className="eh-tile-icon"><EducatorIcon name="MonitorPlay" fallback="🎥" /></span>
                  <span>
                    <span className="block font-bold">{tr('educator_hub.video_studio_title', 'Video Studio')}</span>
                    <span className="eh-note">{bt(tr('educator_hub.video_studio_desc', 'Record, trim and caption a video for a demonstration or review.'))}</span>
                  </span>
                </button>
                <button type="button" data-hub-favorite="true" data-help-key="educator_hub_favorite" {...favoriteProps('video-studio')} onClick={() => toggleHubFavorite('video-studio')} />
              </div>
              <div className="relative group" data-hub-id="symbol-studio" data-hub-label="Symbol Studio" data-hub-section="plan">
                <button type="button" data-hub-launch="true" data-help-key="educator_hub_symbol_studio_card"
                  onClick={() => {
                    setShowEducatorHub(false);
                    if (studioTab) openSymbolStudioAt(studioTab);
                    else setIsSymbolStudioOpen(true);
                  }}>
                  <span className="eh-tile-icon"><EducatorIcon name="Layout" fallback={'\uD83E\uDEA7'} /></span>
                  <span>
                    <span className="block font-bold">{tr('educator_hub.symbol_studio_title', 'Symbol Studio')}</span>
                    {studioTab && <strong className="block" data-hub-destination={studioTab}>{studioTabLabel(studioTab)}</strong>}
                    <span className="eh-note">{bt(tr('educator_hub.symbol_studio_desc', 'Create and edit picture cues for AAC boards, schedules and visual supports.'))}</span>
                  </span>
                </button>
                <button type="button" data-hub-favorite="true" data-help-key="educator_hub_favorite" {...favoriteProps('symbol-studio')} onClick={() => toggleHubFavorite('symbol-studio')} />
              </div>
              <div className="relative group" data-hub-id="allosheet" data-hub-label="AlloSheet" data-hub-section="plan">
                <button type="button" data-hub-launch="true" data-help-key="educator_hub_allosheet_card" onClick={_openAlloSheet}>
                  <span className="eh-tile-icon"><EducatorIcon name="BarChart3" fallback="📊" /></span>
                  <span>
                    <span className="block font-bold">{tr('educator_hub.allosheet_title', 'AlloSheet (Pilot)')}</span>
                    <span className="eh-note">{bt(tr('educator_hub.allosheet_desc', 'Explore a spreadsheet and review proposed changes before applying them.'))}</span>
                  </span>
                </button>
                <button type="button" data-hub-favorite="true" data-help-key="educator_hub_favorite" {...favoriteProps('allosheet')} onClick={() => toggleHubFavorite('allosheet')} />
              </div>
              {!hideSchoolProfessional && typeof openDirectionsComposer === 'function' && (
              <div className="relative group" data-hub-id="directions" data-hub-label="Lesson Directions" data-hub-section="plan">
                <button type="button" data-hub-launch="true" data-help-key="educator_hub_directions_card"
                  onClick={() => { setShowEducatorHub(false); openDirectionsComposer(); }}>
                  <span className="eh-tile-icon"><EducatorIcon name="ListOrdered" fallback="☷" /></span>
                  <span>
                    <span className="block font-bold">{tr('educator_hub.directions_title', 'Lesson Directions')}</span>
                    <span className="eh-note">{bt(tr('educator_hub.directions_desc', 'Write step-by-step instructions and offer a choice of ways to respond.'))}</span>
                  </span>
                </button>
                <button type="button" data-hub-favorite="true" data-help-key="educator_hub_favorite" {...favoriteProps('directions')} onClick={() => toggleHubFavorite('directions')} />
              </div>
              )}
              <div className="col-span-full" data-hub-section-heading="teach">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="text-sm font-black uppercase tracking-wide text-indigo-800">{tr('educator_hub.section_teach_title', 'Teach and assess')}</h3>
                    <p className="text-xs text-slate-600 mt-1">{bt(tr('educator_hub.section_teach_desc', 'Run activities, collect evidence, and respond to learner needs.'))}</p>
                  </div>
                  <button type="button" data-help-key="educator_hub_section_toggle" data-hub-section-toggle="teach" aria-expanded={!hubCollapsedSections.includes('teach')} aria-label={hubCollapsedSections.includes('teach') ? tr('hub.expand_section', 'Expand section') : tr('hub.collapse_section', 'Collapse section')} onClick={() => toggleHubSection('teach')} className="eh-action eh-square"><EducatorIcon name={hubCollapsedSections.includes('teach') ? 'ChevronDown' : 'ChevronUp'} size={18} fallback={hubCollapsedSections.includes('teach') ? '+' : '−'} /></button>
                </div>
              </div>
              {!hideSchoolProfessional && typeof openTeachingWorkspace === 'function' && (
              <div className="relative group" data-hub-id="teaching-workspace" data-hub-label="Teaching Workspace" data-hub-section="teach">
                <button type="button" data-hub-launch="true" data-help-key="educator_hub_workspace_card"
                  onClick={() => {
                    setShowEducatorHub(false);
                    // Inputs from a hidden routine belong to that routine only.
                    if (task === 'exit') openTeachingWorkspace({ sequence: _educatorExitTicket(tr) });
                    else openTeachingWorkspace();
                  }}>
                  <span className="eh-tile-icon"><EducatorIcon name="Presentation" fallback="▣" /></span>
                  <span>
                    <span className="block font-bold">{tr('educator_hub.workspace_title', 'Teaching Workspace')}</span>
                    {task === 'exit' && <strong className="block" data-hub-destination="exit">{ticketLabel}</strong>}
                    <span className="eh-note">{bt(tr('educator_hub.workspace_desc', 'Rehearse a lesson, present prompts and prepare paper or digital responses.'))}</span>
                  </span>
                </button>
                <button type="button" data-hub-favorite="true" data-help-key="educator_hub_favorite" {...favoriteProps('teaching-workspace')} onClick={() => toggleHubFavorite('teaching-workspace')} />
              </div>
              )}
              <div className="relative group" data-hub-id="polls-signups" data-hub-label="Polls &amp; Sign-ups" data-hub-section="teach">
                <button type="button" className="w-full pe-14 min-h-11" data-hub-launch="true" data-help-key="educator_hub_activities_card" onClick={() => { setShowEducatorHub(false); setShowRecentQrShares(true); }}>
                  <span className="eh-tile-icon"><EducatorIcon name="Calendar" fallback="🗓️" /></span>
                  <span>
                    <span className="block font-bold">{tr('educator_hub.activities_title', 'Polls & Sign-ups')}</span>
                    <span className="eh-note">{bt(tr('educator_hub.activities_desc', 'Collect sign-ups, make a word cloud or run a quick poll by link or QR code.'))}</span>
                  </span>
                </button>
                <button type="button" data-hub-favorite="true" data-help-key="educator_hub_favorite" {...favoriteProps('polls-signups')} onClick={() => toggleHubFavorite('polls-signups')} />
              </div>
              {!hideSchoolProfessional && typeof openTeacherDashboard === 'function' && (
              <div className="relative group" data-hub-id="teacher-dashboard" data-hub-label="Teacher Dashboard" data-hub-section="teach">
                <button type="button" data-hub-launch="true" data-help-key="educator_hub_dashboard_card"
                  onClick={() => { setShowEducatorHub(false); openTeacherDashboard(); }}>
                  <span className="eh-tile-icon"><EducatorIcon name="Users" fallback="▥" /></span>
                  <span>
                    <span className="block font-bold">{tr('educator_hub.dashboard_title', 'Teacher Dashboard')}</span>
                    <span className="eh-note">{bt(tr('educator_hub.dashboard_desc', 'Review class results and submitted work to plan feedback and group instruction.'))}</span>
                  </span>
                </button>
                <button type="button" data-hub-favorite="true" data-help-key="educator_hub_favorite" {...favoriteProps('teacher-dashboard')} onClick={() => toggleHubFavorite('teacher-dashboard')} />
              </div>
              )}
              {staffTools && typeof openSubmissionInbox === 'function' && (
              <div className="relative group" data-hub-id="gradebook" data-hub-label="Gradebook" data-hub-section="teach">
                <button type="button" data-hub-launch="true" onClick={() => openTask('gradebook')}>
                  <span className="eh-tile-icon"><EducatorIcon name="ListChecks" fallback="✓≡" /></span>
                  <span>
                    <span className="block font-bold">{tr('educator_hub.book_title', 'Gradebook')}</span>
                    <span className="eh-note">{bt(tr('educator_hub.book_desc', 'Find saved grades, review submissions or check quiz results.'))}</span>
                  </span>
                </button>
                <button type="button" data-hub-favorite="true" data-help-key="educator_hub_favorite" {...favoriteProps('gradebook')} onClick={() => toggleHubFavorite('gradebook')} />
              </div>
              )}
              {!hideFromFamily && (
              <div className="relative group" data-hub-id="assessment-center" data-hub-label="Assessment Center" data-hub-section="teach">
                <button type="button" data-hub-launch="true" data-help-key="educator_hub_assessment_center_card" onClick={() => { setShowEducatorHub(false); setShowClassAnalytics(true); }}>
                  <span className="eh-tile-icon"><EducatorIcon name="TrendingUp" fallback={'\uD83D\uDDD2\uFE0F'} /></span>
                  <span>
                    <span className="block font-bold">{tr('educator_hub.assessment_center_title', 'Assessment Center')}</span>
                    <span className="eh-note">{bt(tr('educator_hub.assessment_center_desc', 'Track progress with screening, CBM probes and RTI intervention logs.'))}</span>
                  </span>
                </button>
                <button type="button" data-hub-favorite="true" data-help-key="educator_hub_favorite" {...favoriteProps('assessment-center')} onClick={() => toggleHubFavorite('assessment-center')} />
              </div>
              )}
              {!hideFromFamily && (
              <div className="relative group" data-hub-id="dynamic-assessment" data-hub-label="Dynamic Assessment" data-hub-section="teach">
                <button type="button" data-hub-launch="true" data-help-key="educator_hub_dynamic_assessment_card" onClick={() => { setShowEducatorHub(false); setIsDynamicAssessmentOpen(true); }}>
                  <span className="eh-tile-icon"><EducatorIcon name="Target" fallback={'\uD83E\uDE7A'} /></span>
                  <span>
                    <span className="block font-bold">{tr('educator_hub.dynamic_assessment_title', 'Dynamic Assessment')}</span>
                    <span className="eh-note">{bt(tr('educator_hub.dynamic_assessment_desc', 'Teach between two attempts and see which prompts help a learner.'))}</span>
                  </span>
                </button>
                <button type="button" data-hub-favorite="true" data-help-key="educator_hub_favorite" {...favoriteProps('dynamic-assessment')} onClick={() => toggleHubFavorite('dynamic-assessment')} />
              </div>
              )}
              {!hideFromFamily && (
              <div className="relative group" data-hub-id="behavior-lens" data-hub-label="BehaviorLens" data-hub-section="teach">
                <button type="button" data-hub-launch="true" data-help-key="educator_hub_behavior_lens_card" onClick={() => { setShowEducatorHub(false); setShowBehaviorLens(true); }}>
                  <span className="eh-tile-icon"><EducatorIcon name="Eye" fallback={'\uD83D\uDC41\uFE0F'} /></span>
                  <span>
                    <span className="block font-bold">{tr('educator_hub.behavior_lens_title', 'BehaviorLens')}</span>
                    <span className="eh-note">{bt(tr('educator_hub.behavior_lens_desc', 'Collect ABC observations and plan behavior supports with FBA and BIP tools.'))}</span>
                  </span>
                </button>
                <button type="button" data-hub-favorite="true" data-help-key="educator_hub_favorite" {...favoriteProps('behavior-lens')} onClick={() => toggleHubFavorite('behavior-lens')} />
                {typeof openBehaviorLensPractice === 'function' && (
                  <button type="button" data-hub-behavior-lens-practice="true" onClick={() => { setShowEducatorHub(false); openBehaviorLensPractice(); }} className="mt-1.5 w-full min-h-11 rounded-lg border border-indigo-300 bg-white px-3 py-1.5 text-xs font-bold text-indigo-900 hover:bg-indigo-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600">
                    {tr('educator_hub.behavior_lens_practice_btn', 'Learn & Practice (No Setup · Sample Data)')}
                  </button>
                )}
              </div>
              )}
              {staffTools && (
              <div className="relative group" data-hub-id="iep-planning" data-hub-label="IEP planning" data-hub-section="teach">
                <button type="button" data-hub-launch="true" onClick={() => openTask('iep-planning')}>
                  <span className="eh-tile-icon"><EducatorIcon name="UserCheck" fallback="◉✓" /></span>
                  <span>
                    <span className="block font-bold">{tr('educator_hub.iep_title', 'IEP planning')}</span>
                    <span className="eh-note">{bt(tr('educator_hub.iep_desc', 'Practice writing a goal and plan how to check progress with the team.'))}</span>
                  </span>
                </button>
                <button type="button" data-hub-favorite="true" data-help-key="educator_hub_favorite" {...favoriteProps('iep-planning')} onClick={() => toggleHubFavorite('iep-planning')} />
              </div>
              )}
              {!hideSchoolProfessional && (
              <div className="relative group" data-hub-id="report-writer" data-hub-label="Report Writer" data-hub-section="teach">
                <button type="button" data-hub-launch="true" data-help-key="educator_hub_report_writer_card" onClick={() => { setShowEducatorHub(false); setShowReportWriter(true); }}>
                  <span className="eh-tile-icon"><EducatorIcon name="Edit" fallback="📝" /></span>
                  <span>
                    <span className="block font-bold">{tr('educator_hub.report_writer_title', 'Report Writer')}</span>
                    <span className="eh-note">{bt(tr('educator_hub.report_writer_desc', 'Draft a report from documented facts and check it for accuracy.'))}</span>
                  </span>
                </button>
                <button type="button" data-hub-favorite="true" data-help-key="educator_hub_favorite" {...favoriteProps('report-writer')} onClick={() => toggleHubFavorite('report-writer')} />
              </div>
              )}
              <div className="col-span-full" data-hub-section-heading="access">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="text-sm font-black uppercase tracking-wide text-indigo-800">{tr('educator_hub.section_access_title', 'Access and review')}</h3>
                    <p className="text-xs text-slate-600 mt-1">{bt(tr('educator_hub.section_access_desc', 'Verify that materials work for every learner before sharing them.'))}</p>
                  </div>
                  <button type="button" data-help-key="educator_hub_section_toggle" data-hub-section-toggle="access" aria-expanded={!hubCollapsedSections.includes('access')} aria-label={hubCollapsedSections.includes('access') ? tr('hub.expand_section', 'Expand section') : tr('hub.collapse_section', 'Collapse section')} onClick={() => toggleHubSection('access')} className="eh-action eh-square"><EducatorIcon name={hubCollapsedSections.includes('access') ? 'ChevronDown' : 'ChevronUp'} size={18} fallback={hubCollapsedSections.includes('access') ? '+' : '−'} /></button>
                </div>
              </div>
              <div className="relative group" data-hub-id="reading-supports" data-hub-label="Reading supports" data-hub-section="access">
                <button type="button" data-hub-launch="true" onClick={() => openTask('reading-supports')}>
                  <span className="eh-tile-icon"><EducatorIcon name="Type" fallback="A↔" /></span>
                  <span>
                    <span className="block font-bold">{tr('educator_hub.reading_title', 'Reading supports')}</span>
                    <span className="eh-note">{bt(tr('educator_hub.reading_desc', 'Try text size, spacing and read-aloud on a sample passage.'))}</span>
                  </span>
                </button>
                <button type="button" data-hub-favorite="true" data-help-key="educator_hub_favorite" {...favoriteProps('reading-supports')} onClick={() => toggleHubFavorite('reading-supports')} />
              </div>
              <div className="relative group" data-hub-id="pdf-accessibility" data-hub-label="PDF Accessibility" data-hub-section="access">
                <button type="button" data-hub-launch="true" disabled={!!pdfBatchIntakeProgress} data-help-key="educator_hub_pdf_accessibility_card" onClick={() => {
                  const input = document.createElement('input');
                  input.type = 'file';
                  input.setAttribute('aria-label', t('educator_hub.pdf_upload_or_project_label') || 'Select PDF, DOCX, or PPTX files, or a saved PDF project');
                  // PDF / DOCX / PPTX only. image/* was previously offered here but a lone image
                  // fell through to handleFileUpload's image branch — which OCRs into the
                  // lesson-generator text box, NOT the remediation pipeline (this card promises
                  // "audit & remediation"). The pipeline has no client-side image->document
                  // remediation path, so don't advertise it. (To remediate a photo of a document,
                  // save it into a PDF first — scanned PDFs get the full OCR + tag treatment.)
                  // A saved PDF project (.json) reopens earlier work here too, through the
                  // same loader as Source Material's Open PDF project button.
                  input.accept = 'application/pdf,.pdf,.docx,.pptx,.json,application/json';
                  input.multiple = true;
                  input.addEventListener('cancel', () => { input.value = ''; });
                  input.onchange = async (e) => {
                      const target = e && e.target;
                      const files = target && target.files ? Array.from(target.files) : [];
                      // Capture the File objects first; clearing the picker lets the same
                      // document trigger a later change event in every supported browser.
                      try { if (target) target.value = ''; } catch (_) {}
                      if (files.length === 0) return;

                      const isProjectFile = (file) => /\.json$/i.test(String(file && file.name || '')) || String(file && file.type || '').toLowerCase() === 'application/json';
                      if (files.some(isProjectFile)) {
                          if (files.length > 1) {
                              addToast(t('educator_hub.pdf_project_one_at_a_time') || 'Open one saved PDF project at a time, on its own.', 'warning');
                              return;
                          }
                          const openProject = typeof window !== 'undefined' ? window.__alloOpenPdfProjectFile : null;
                          if (typeof openProject !== 'function') {
                              addToast(t('educator_hub.pdf_project_open_from_create') || 'To reopen saved PDF work, go to the Create tab, then Source Material, then Open PDF project.', 'info');
                              return;
                          }
                          rememberLaunch('pdf-accessibility');
                          setShowEducatorHub(false);
                          openProject(files[0]);
                          return;
                      }

                      // Single-document intake must use the host handler. It owns the shared
                      // selection epoch, hard reset, type validation, and initial audit launch.
                      if (files.length === 1) {
                          rememberLaunch('pdf-accessibility');
                          setShowEducatorHub(false);
                          const singleTarget = { files: [files[0]], value: '' };
                          try {
                              await Promise.resolve(handleFileUpload({ target: singleTarget, currentTarget: singleTarget }));
                          } catch (error) {
                              addToast(tr('educator_hub.open_file_failed', 'Could not open "{name}": {error}', { name: files[0].name || 'document', error: String((error && error.message) || error || 'unknown error') }), 'error');
                          }
                          return;
                      }

                      const pdfFiles = files.filter((file) => {
                          const mime = String(file && file.type || '').toLowerCase();
                          return mime === 'application/pdf' || /\.pdf$/i.test(String(file && file.name || ''));
                      });
                      if (pdfFiles.length <= 1) {
                          addToast(tr('educator_hub.batch_selection_invalid', 'Select one DOCX or PPTX at a time, or select two or more PDFs for batch remediation.'), 'warning');
                          return;
                      }

                      // Match the remediation view's browser-safe queue budgets before
                      // FileReader expands any bytes into base64/UTF-16 strings.
                      const batchBudget = _educatorBatchMemoryBudget();
                      const acceptedPdfFiles = [];
                      const oversizedNames = [];
                      let overCount = 0;
                      let overTotal = 0;
                      let acceptedBytes = 0;
                      for (const file of pdfFiles) {
                          const size = Math.max(0, Number(file && file.size) || 0);
                          if (acceptedPdfFiles.length >= _EDUCATOR_BATCH_MAX_FILES) { overCount += 1; continue; }
                          if (size > batchBudget.perFileBytes) { oversizedNames.push(file.name || 'PDF'); continue; }
                          if (acceptedBytes + size > batchBudget.totalBytes) { overTotal += 1; continue; }
                          acceptedBytes += size;
                          acceptedPdfFiles.push(file);
                      }
                      if (overCount) addToast(tr('educator_hub.batch_over_count', 'Batch limit is 60 PDFs; {count} file(s) were not added. Run them as a second batch.', { count: overCount }), 'warning');
                      if (oversizedNames.length) addToast(tr('educator_hub.batch_oversized', "Skipped {count} PDF(s) over this device's {mb} MB per-file safety limit: {names}", { count: oversizedNames.length, mb: Math.round(batchBudget.perFileBytes / 1048576), names: oversizedNames.slice(0, 3).join(', ') + (oversizedNames.length > 3 ? '…' : '') }), 'warning');
                      if (overTotal) addToast(tr('educator_hub.batch_over_budget', "This device's {mb} MB batch memory budget was reached; {count} file(s) were not added. Run them as a second batch.", { mb: Math.round(batchBudget.totalBytes / 1048576), count: overTotal }), 'warning');
                      if (acceptedPdfFiles.length <= 1) {
                          addToast(tr('educator_hub.batch_too_few_remaining', 'At least two PDFs must remain after the batch safety limits are applied.'), 'warning');
                          return;
                      }

                      let intakeToken;
                      try {
                          intakeToken = await Promise.resolve(beginPdfDocumentIntake({
                              source: 'educator-hub',
                              mode: 'batch',
                              files: acceptedPdfFiles
                          }));
                      } catch (error) {
                          if (educatorHubMountedRef.current) addToast(tr('educator_hub.batch_start_failed', 'Could not start the PDF batch: {error}', { error: String((error && error.message) || error || 'unknown error') }), 'error');
                          return;
                      }
                      if (!educatorHubMountedRef.current) return;
                      const intakeJob = { token: intakeToken, reader: null, cancelRead: null, cancelled: false };
                      pdfBatchIntakeRef.current = intakeJob;
                      const intakeIsCurrent = () => {
                          if (!educatorHubMountedRef.current || intakeJob.cancelled || pdfBatchIntakeRef.current !== intakeJob) return false;
                          try { return isPdfDocumentIntakeCurrent(intakeToken); }
                          catch (_) { return false; }
                      };
                      if (!intakeIsCurrent()) {
                          if (pdfBatchIntakeRef.current === intakeJob) pdfBatchIntakeRef.current = null;
                          return;
                      }
                      _setPdfBatchIntakeProgressIfMounted({ completed: 0, total: acceptedPdfFiles.length, currentIndex: 0, currentName: '', totalBytes: acceptedBytes });
                      addToast(tr('educator_hub.batch_preparing', 'Preparing {count} PDFs for batch remediation…', { count: acceptedPdfFiles.length }), 'info');

                      const skippedCount = files.length - pdfFiles.length;
                      if (skippedCount > 0) {
                          addToast(tr('educator_hub.batch_skipped_non_pdf', '{count} non-PDF file(s) were skipped; PDF batch remediation accepts PDFs only.', { count: skippedCount }), 'warning');
                      }

                      // Read sequentially so selection order is deterministic and only one
                      // large data URL is being materialized by FileReader at a time.
                      const batchFiles = new Array(acceptedPdfFiles.length);
                      for (let index = 0; index < acceptedPdfFiles.length; index += 1) {
                          if (!intakeIsCurrent()) {
                              if (pdfBatchIntakeRef.current === intakeJob) pdfBatchIntakeRef.current = null;
                              _setPdfBatchIntakeProgressIfMounted(null);
                              return;
                          }
                          const file = acceptedPdfFiles[index];
                          _setPdfBatchIntakeProgressIfMounted({ completed: index, total: acceptedPdfFiles.length, currentIndex: index + 1, currentName: file.name || 'PDF', totalBytes: acceptedBytes });
                          const outcome = await new Promise((resolve) => {
                              if (!intakeIsCurrent()) { resolve({ stale: true }); return; }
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
                                          if (reader && typeof reader.abort === 'function') {
                                              try { reader.abort(); } catch (_) {}
                                          }
                                          finish({ stale: true });
                                      }
                                  }, 200);
                                  reader.onload = () => {
                                      if (!intakeIsCurrent()) { finish({ stale: true }); return; }
                                      const result = reader.result;
                                      const comma = typeof result === 'string' ? result.indexOf(',') : -1;
                                      const base64 = comma >= 0 ? result.slice(comma + 1) : '';
                                      if (!base64) {
                                          finish({ error: new Error('The file was empty or could not be decoded.') });
                                          return;
                                      }
                                      finish({ entry: {
                                          id: Date.now() + index + Math.random(),
                                          fileName: file.name,
                                          fileSize: file.size,
                                          base64,
                                          status: 'pending',
                                          result: null
                                      } });
                                  };
                                  reader.onerror = () => {
                                      if (!intakeIsCurrent()) { finish({ stale: true }); return; }
                                      finish({ error: reader.error || new Error('The browser could not read this file.') });
                                  };
                                  reader.onabort = () => {
                                      if (!intakeIsCurrent() || intakeJob.cancelled) { finish({ cancelled: true }); return; }
                                      finish({ error: new Error('The file read was cancelled.') });
                                  };
                                  reader.readAsDataURL(file);
                              } catch (error) {
                                  if (!intakeIsCurrent()) { finish({ stale: true }); return; }
                                  finish({ error });
                              }
                          });
                          if (!intakeIsCurrent() || outcome.stale || outcome.cancelled) {
                              if (pdfBatchIntakeRef.current === intakeJob) pdfBatchIntakeRef.current = null;
                              _setPdfBatchIntakeProgressIfMounted(null);
                              return;
                          }
                          if (outcome.error) {
                              addToast(tr('educator_hub.batch_read_failed', 'Could not read "{name}": {error}', { name: file.name || 'PDF', error: String((outcome.error && outcome.error.message) || outcome.error) }), 'error');
                              _setPdfBatchIntakeProgressIfMounted({ completed: index + 1, total: acceptedPdfFiles.length, currentIndex: index + 1, currentName: file.name || 'PDF', totalBytes: acceptedBytes });
                              continue;
                          }
                          batchFiles[index] = outcome.entry;
                          _setPdfBatchIntakeProgressIfMounted({ completed: index + 1, total: acceptedPdfFiles.length, currentIndex: index + 1, currentName: file.name || 'PDF', totalBytes: acceptedBytes });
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
                          addToast(tr('educator_hub.batch_none_read', 'None of the selected PDFs could be read.'), 'error');
                          return;
                      }
                      if (pdfBatchIntakeRef.current === intakeJob) pdfBatchIntakeRef.current = null;
                      _setPdfBatchIntakeProgressIfMounted(null);
                      setPdfBatchSummary(null);
                      rememberLaunch('pdf-accessibility');
                      setPdfBatchQueue(readyFiles);
                      setPdfBatchMode(true);
                      setPdfAuditResult({
                          _choosing: true,
                          fileName: readyFiles.length + ' files',
                          fileSize: readyFiles.reduce((sum, file) => sum + (Number(file.fileSize) || 0), 0)
                      });
                      addToast(tr('educator_hub.batch_ready', '{count} PDFs are ready for batch remediation.', { count: readyFiles.length }), 'success');
                      setShowEducatorHub(false);
                  };
                  input.click();
              }}>
                  <span className="eh-tile-icon"><EducatorIcon name="ShieldCheck" fallback="♿" /></span>
                  <span>
                    <span className="block font-bold">{tr('educator_hub.document_accessibility_title', 'Document accessibility')}</span>
                    <span className="eh-note">{bt(tr('educator_hub.document_accessibility_desc', 'Check and improve PDFs, Word documents (.docx) and PowerPoint slides (.pptx).'))}</span>
                    <span className="eh-note">{bt(tr('educator_hub.document_accessibility_resume', 'Choose a saved PDF project (.json) to resume.'))}</span>
                  </span>
                </button>
                <button type="button" data-hub-favorite="true" data-help-key="educator_hub_favorite" {...favoriteProps('pdf-accessibility')} onClick={() => toggleHubFavorite('pdf-accessibility')} />
              </div>

              {pdfFixResult && !pdfFixLoading && !pdfAuditResult && (
                <button type="button" data-educator-last-audit="true"
                  onClick={() => { setShowEducatorHub(false); setPdfAuditResult({ _restored: true }); }}
                  className="min-h-11 flex items-center justify-center gap-2 px-3 py-2 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-700 rounded-xl text-xs font-bold transition-all col-span-full md:col-span-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                  title={t('educator_hub.view_last_audit_tooltip') || 'Re-open the last PDF audit — view the diff, verification, and remediated HTML without re-running the pipeline'}
                >
                  <span aria-hidden="true">📊</span> {t('pdf_audit.view_last_audit') || 'View Last Audit'}
                  {pdfFixResult._userEditedAt && <span className="text-indigo-800 text-xs">{_alloS2T("educator_hub.ui.edited", "· edited")}</span>}
                </button>
              )}

              <div className="relative group" data-hub-id="accessibility-lab" data-hub-label="Accessibility Lab" data-hub-section="access">
                <button type="button" data-hub-launch="true" data-help-key="educator_hub_accessibility_lab_card" onClick={() => { setShowEducatorHub(false); setIsAccessibilityLabOpen(true); }}>
                  <span className="eh-tile-icon"><EducatorIcon name="MousePointerClick" fallback="🔍" /></span>
                  <span>
                    <span className="block font-bold">{tr('educator_hub.accessibility_lab_title', 'Accessibility Lab')}</span>
                    <span className="eh-note">{bt(tr('educator_hub.accessibility_lab_desc', 'Preview the student experience and check keyboard access and screen reader announcements.'))}</span>
                  </span>
                </button>
                <button type="button" data-hub-favorite="true" data-help-key="educator_hub_favorite" {...favoriteProps('accessibility-lab')} onClick={() => toggleHubFavorite('accessibility-lab')} />
              </div>
              <div className="col-span-full" data-hub-section-heading="extend">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="text-sm font-black uppercase tracking-wide text-indigo-800">{tr('educator_hub.section_extend_title', 'Extend and discover')}</h3>
                    <p className="text-xs text-slate-600 mt-1">{bt(tr('educator_hub.section_extend_desc', 'Find community resources, professional learning, and leadership-level tools.'))}</p>
                  </div>
                  <button type="button" data-help-key="educator_hub_section_toggle" data-hub-section-toggle="extend" aria-expanded={!hubCollapsedSections.includes('extend')} aria-label={hubCollapsedSections.includes('extend') ? tr('hub.expand_section', 'Expand section') : tr('hub.collapse_section', 'Collapse section')} onClick={() => toggleHubSection('extend')} className="eh-action eh-square"><EducatorIcon name={hubCollapsedSections.includes('extend') ? 'ChevronDown' : 'ChevronUp'} size={18} fallback={hubCollapsedSections.includes('extend') ? '+' : '−'} /></button>
                </div>
              </div>
              <div className="relative group" data-hub-id="community-catalog" data-hub-label="Community Catalog" data-hub-section="extend">
                <button type="button" data-hub-launch="true" data-help-key="educator_hub_community_catalog_card" onClick={() => { setShowEducatorHub(false); setIsCommunityCatalogOpen(true); }}>
                  <span className="eh-tile-icon"><EducatorIcon name="FolderOpen" fallback={'\uD83D\uDDC2\uFE0F'} /></span>
                  <span>
                    <span className="block font-bold">{tr('educator_hub.community_catalog_title', 'Community Catalog')}</span>
                    <span className="eh-note">{bt(tr('educator_hub.community_catalog_desc', 'Find open-licensed lessons or submit one for community review.'))}</span>
                  </span>
                </button>
                <button type="button" data-hub-favorite="true" data-help-key="educator_hub_favorite" {...favoriteProps('community-catalog')} onClick={() => toggleHubFavorite('community-catalog')} />
              </div>
              {!hideSchoolProfessional && (
              <div className="relative group" data-hub-id="research-suite" data-hub-label="Research Suite" data-hub-section="extend">
                <button type="button" data-hub-launch="true" data-help-key="educator_hub_research_suite_card" onClick={() => { setShowEducatorHub(false); setIsResearchSuiteOpen(true); }}>
                  <span className="eh-tile-icon"><EducatorIcon name="ClipboardList" fallback={'\uD83D\uDCC7'} /></span>
                  <span>
                    <span className="block font-bold">{tr('educator_hub.research_suite_title', 'Research Suite')}</span>
                    <span className="eh-note">{bt(tr('educator_hub.research_suite_desc', 'Track consent, study measures and implementation before exporting a study.'))}</span>
                  </span>
                </button>
                <button type="button" data-hub-favorite="true" data-help-key="educator_hub_favorite" {...favoriteProps('research-suite')} onClick={() => toggleHubFavorite('research-suite')} />
              </div>
              )}
              {!hideSchoolProfessional && (
              <div className="relative group" data-hub-id="professional-development" data-hub-label="Professional Development" data-hub-section="extend">
                <button type="button" data-hub-launch="true" data-help-key="educator_hub_professional_dev_card" onClick={() => { setShowEducatorHub(false); try { window.__alloPdIntent = true; if (typeof window.__alloSafeSetItem === 'function') window.__alloSafeSetItem('alloflow_pd_intent', '1'); else localStorage.setItem('alloflow_pd_intent', '1'); } catch (_) {} setIsCommunityCatalogOpen(true); }}>
                  <span className="eh-tile-icon"><EducatorIcon name="GraduationCap" fallback="🎓" /></span>
                  <span>
                    <span className="block font-bold">{tr('educator_hub.professional_dev_title', 'Professional Development')}</span>
                    <span className="eh-note">{bt(tr('educator_hub.professional_dev_desc', 'Take a self-paced course, check your knowledge and save a completion record.'))}</span>
                  </span>
                </button>
                <button type="button" data-hub-favorite="true" data-help-key="educator_hub_favorite" {...favoriteProps('professional-development')} onClick={() => toggleHubFavorite('professional-development')} />
              </div>
              )}
              {!hideSchoolProfessional && (
              <div className="relative group" data-hub-id="leadership-hub" data-hub-label="Leadership Hub" data-hub-section="extend">
                <button type="button" data-hub-launch="true" data-help-key="educator_hub_admin_hub_card" onClick={() => { setShowEducatorHub(false); setIsAdminHubOpen(true); }}>
                  <span className="eh-tile-icon"><EducatorIcon name="School" fallback="🏛️" /></span>
                  <span>
                    <span className="block font-bold">{tr('educator_hub.admin_hub_title', 'Leadership Hub')}</span>
                    <span className="eh-note">{bt(tr('educator_hub.admin_hub_desc', 'Plan a UDL walkthrough, review school patterns or document a meeting.'))}</span>
                  </span>
                </button>
                <button type="button" data-hub-favorite="true" data-help-key="educator_hub_favorite" {...favoriteProps('leadership-hub')} onClick={() => toggleHubFavorite('leadership-hub')} />
              </div>
              )}
              {!hideSchoolProfessional && (
              <div className="relative group" data-hub-id="school-rewards" data-hub-label="School Rewards & Store" data-hub-section="extend">
                <button type="button" data-hub-launch="true" data-help-key="educator_hub_school_rewards_card" onClick={() => { setShowEducatorHub(false); openSchoolRewards(); }}>
                  <span className="eh-tile-icon"><EducatorIcon name="Award" fallback={'\uD83C\uDF9F\uFE0F'} /></span>
                  <span>
                    <span className="block font-bold">{tr('educator_hub.school_rewards_title', 'School Rewards & Store')}</span>
                    <span className="eh-note">{bt(tr('educator_hub.school_rewards_desc', 'Award recognition points and manage the school rewards store in Google Workspace.'))}</span>
                  </span>
                </button>
                <button type="button" data-hub-favorite="true" data-help-key="educator_hub_favorite" {...favoriteProps('school-rewards')} onClick={() => toggleHubFavorite('school-rewards')} />
              </div>
              )}
              {!hideSchoolProfessional && (
              <div className="relative group" data-hub-id="communications-studio" data-hub-label="Communications Studio" data-hub-section="extend">
                <button type="button" data-hub-launch="true" data-help-key="educator_hub_communications_studio_card" onClick={() => { setShowEducatorHub(false); openCommunicationsStudio(); }}>
                  <span className="eh-tile-icon"><EducatorIcon name="MessageSquare" fallback={'✉️'} /></span>
                  <span>
                    <span className="block font-bold">{tr('educator_hub.communications_studio_title', 'Communications Studio')}</span>
                    <span className="eh-note">{bt(tr('educator_hub.communications_studio_desc', 'Draft family updates, report card comments and replies from de-identified notes. Review before sharing.'))}</span>
                  </span>
                </button>
                <button type="button" data-hub-favorite="true" data-help-key="educator_hub_favorite" {...favoriteProps('communications-studio')} onClick={() => toggleHubFavorite('communications-studio')} />
              </div>
              )}
              {!hideSchoolProfessional && typeof setBridgeSendOpen === 'function' && (
              <div className="relative group" data-hub-id="family-bridge" data-hub-label="Family Bridge" data-hub-section="extend">
                <button type="button" data-hub-launch="true" data-help-key="educator_hub_bridge_card"
                  onClick={() => {
                    setShowEducatorHub(false);
                    if (typeof openFamilyConversation === 'function') openFamilyConversation();
                    else setBridgeSendOpen(true);
                  }}>
                  <span className="eh-tile-icon"><EducatorIcon name="Languages" fallback="◎" /></span>
                  <span>
                    <span className="block font-bold">{tr('educator_hub.bridge_title', 'Family Bridge')}</span>
                    <span className="eh-note">{bt(tr('educator_hub.bridge_desc', 'Translate a conversation with a family or learner and review the wording together.'))}</span>
                  </span>
                </button>
                <button type="button" data-hub-favorite="true" data-help-key="educator_hub_favorite" {...favoriteProps('family-bridge')} onClick={() => toggleHubFavorite('family-bridge')} />
                {typeof openFamilyConversation === 'function' && (
                  <button type="button" data-hub-bridge-send="" className="eh-action mt-1.5 w-full"
                    onClick={() => { setShowEducatorHub(false); setBridgeSendOpen(true); }}>
                    {tr('bridge.subtitle', 'Send bilingual content to student devices')}
                  </button>
                )}
              </div>
              )}
                </div>
              </section>
            </div>
          </div>
        </div>
  );
}
