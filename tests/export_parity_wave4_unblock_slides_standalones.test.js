import { describe, it, expect } from 'vitest';
import { indexOfOrThrow } from './helpers/anchored_slice.js';
import fs from 'fs';
import path from 'path';
import vm from 'vm';

const React = {
  Fragment: Symbol.for('react.fragment'),
  createElement: () => null,
  useState: (v) => [typeof v === 'function' ? v() : v, () => {}],
  useEffect: () => {},
  useRef: (v) => ({ current: v }),
  useMemo: (fn) => fn(),
  useCallback: (fn) => fn,
};

const ROOT = path.resolve(__dirname, '..');

function runModuleInWindow(relPath, extraGlobals = {}) {
  const code = fs.readFileSync(path.join(ROOT, relPath), 'utf8');
  const win = {
    React,
    AlloModules: {},
    AlloIcons: {},
    location: { origin: 'http://localhost', href: 'http://localhost/' },
    console,
    URL,
    Blob,
    document: {
      documentElement: { lang: 'en', getAttribute: () => null, classList: { contains: () => false } },
      body: { classList: { contains: () => false } },
      head: { appendChild: () => {} },
      getElementById: () => null,
      createElement: () => ({ style: {}, setAttribute: () => {}, appendChild: () => {} }),
    },
    ...extraGlobals,
  };
  win.window = win;
  win.self = win;
  const ctx = vm.createContext({
    window: win,
    self: win,
    globalThis: win,
    document: win.document,
    console,
    React,
    URL,
    Blob,
    setTimeout,
    clearTimeout,
    Promise,
    Math,
    Date,
    JSON,
    Array,
    Object,
    String,
    Number,
    Boolean,
    RegExp,
    Error,
    Map,
    Set,
    WeakMap,
    Symbol,
    Intl,
    encodeURIComponent,
    decodeURIComponent,
    parseInt,
    parseFloat,
    isNaN,
    isFinite,
  });
  vm.runInContext(code, ctx, { filename: relPath });
  return { win, ctx };
}

function createPipeline() {
  const { win } = runModuleInWindow('doc_pipeline_module.js');
  const factory = win.AlloModules.createDocPipeline;
  const escapeHtml = (s) => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  return {
    win,
    pipeline: factory({
      state: {},
      escapeHtml,
      formatMath: (s) => escapeHtml(s),
      getLangDir: (l) => (/^(ar|he|fa|ur|arabic|hebrew|persian|urdu)/i.test(String(l || '')) ? 'rtl' : 'ltr'),
      t: (k) => k,
    }),
  };
}

describe('Wave 4: Unblock word-sounds, reconcile silent drops & PPTX SKIPPED_TYPES', () => {
  it('unblocks word-sounds in AlloFlowANTI.txt, Document Builder, Export IMS/Slides maps, and pipeline labels', () => {
    const appSrc = fs.readFileSync(path.join(ROOT, 'AlloFlowANTI.txt'), 'utf8');
    const nonExpMatch = appSrc.match(/const NON_EXPORTABLE_TYPES = new Set\(\[([\s\S]*?)\]\);/);
    expect(nonExpMatch).toBeTruthy();
    const nonExpBody = nonExpMatch[1];
    expect(nonExpBody).not.toContain("'word-sounds'");
    for (const expectedNonDoc of [
      'persona-reflection',
      'persona-summary',
      'readingBook',
      'readingSet',
      'math-fluency-maze',
      'manipulative-resource',
      'aac-board',
      'socratic-checkin',
      'video-transcript',
    ]) {
      expect(nonExpBody).toContain(`'${expectedNonDoc}'`);
    }

    expect(appSrc).toMatch(/DEFAULT_EXPORT_CONFIG\s*=\s*\{[\s\S]*?includeWordSounds:\s*true/);
    expect(appSrc).toMatch(/fullPack:\s*\{[\s\S]*?includeWordSounds:\s*true/);
    expect(appSrc).toMatch(/studentWorksheet:\s*\{[\s\S]*?includeWordSounds:\s*true/);
    expect(appSrc).toMatch(/quizOnly:\s*\{[\s\S]*?includeWordSounds:\s*false/);

    const builderSrc = fs.readFileSync(path.join(ROOT, 'view_export_preview_source.jsx'), 'utf8');
    expect(builderSrc).toContain("includeWordSounds");
    expect(builderSrc).toContain("'word-sounds'");

    const exportSrc = fs.readFileSync(path.join(ROOT, 'export_source.jsx'), 'utf8');
    expect(exportSrc).toMatch(/'word-sounds':\s*'includeWordSounds'/);
    expect(exportSrc).toMatch(/'word_sounds':\s*'includeWordSounds'/);
    const skipMatch = exportSrc.match(/const SKIPPED_TYPES = new Set\(\[([\s\S]*?)\]\);/);
    expect(skipMatch).toBeTruthy();
    for (const t of [
      'word-sounds',
      'word_sounds',
      'persona-summary',
      'persona-reflection',
      'poettree-config',
      'litlab-config',
      'lingua-config',
      'math-fluency-probe',
      'math-fluency-maze',
      'explore-challenge',
      'video-ref',
      'video-transcript',
      'readingBook',
      'readingSet',
      'manipulative-resource',
      'aac-board',
      'socratic-checkin',
    ]) {
      expect(skipMatch[1]).toContain(`'${t}'`);
    }
  });

  it('registers interactive memory-aid profile, explicit non-document profiles, and delegates legacy orphan types', () => {
    const { pipeline } = createPipeline();
    const getProfile = pipeline.interactiveObjectProfileFor;
    expect(typeof getProfile).toBe('function');

    const memProfile = getProfile('memory-aid');
    expect(memProfile.html).toBe('interactive');
    expect(memProfile.interactiveHtml).toBe(true);
    expect(memProfile.tracking).toBe('local-only');
    expect(memProfile.canExportHtml).toBe(true);

    const wsProfile = getProfile('word-sounds');
    expect(wsProfile.canExportHtml).toBe(true);
    expect(wsProfile.canExportIms).toBe(true);
    expect(getProfile('word_sounds').canExportHtml).toBe(true);

    // Existing persona contract untouched. 2026-12-09: adventure exports a static HTML portfolio.
    expect(getProfile('adventure').canExportHtml).toBe(true);
    expect(getProfile('adventure').status).toBe('partial');
    expect(getProfile('persona').canExportHtml).toBe(false);
    expect(getProfile('persona').status).toBe('unsupported');

    // Newly registered non-document types have explicit notes rather than generic unregistered fallback
    for (const t of [
      'persona-reflection',
      'persona-summary',
      'readingBook',
      'readingSet',
      'math-fluency-probe',
      'math-fluency-maze',
      'manipulative-resource',
      'aac-board',
      'socratic-checkin',
      'video-ref',
      'video-transcript',
      'explore-challenge',
      'poettree-config',
      'litlab-config',
      'lingua-config',
    ]) {
      const prof = getProfile(t);
      expect(prof.canExportHtml).toBe(false);
      expect(prof.canExportIms).toBe(false);
      expect(prof.notes).not.toContain('No export profile is registered');
    }

    // Legacy orphan types delegate cleanly in generateResourceHTML
    const fcHtml = pipeline.generateResourceHTML(
      {
        id: 'legacy-fc',
        type: 'flashcards',
        title: 'Legacy Flashcards',
        data: { terms: [{ term: 'Osmosis', definition: 'Diffusion of water across a membrane' }] },
      },
      false,
      {},
      {}
    );
    expect(fcHtml).toContain('Osmosis');
    expect(fcHtml).toContain('Diffusion of water across a membrane');

    const gnHtml = pipeline.generateResourceHTML(
      {
        id: 'legacy-gn',
        type: 'guided-notes',
        title: 'Legacy Guided Notes',
        data: {
          templateType: 'cornell-notes',
          cues: [{ text: 'What drives osmosis?', guidance: 'Think about solute concentration' }],
          notes: [{ text: 'Concentration gradient across the membrane' }],
          summary: 'Water moves toward higher solute.',
        },
      },
      false,
      {},
      {}
    );
    expect(gnHtml).toContain('What drives osmosis?');
    expect(gnHtml).toContain('Concentration gradient across the membrane');
  });
});

describe('Wave 4: ExportHandlers summarizeResourceText & Slides Preview parity', () => {
  it('preserves finite numbers in summarizeResourceText and aligns Slides Preview across 9 resource types', () => {
    const { win } = runModuleInWindow('export_handlers_module.js');
    const eh = win.AlloModules.ExportHandlers;
    expect(eh).toBeTruthy();

    // summarizeResourceText preserves 0 and finite numbers
    const summaryText = eh.summarizeResourceText({ type: 'math', data: { score: 0, count: 42, label: 'Units' } }).join(' ');
    expect(summaryText).toContain('0');
    expect(summaryText).toContain('42');

    const items = [
      {
        id: 'm1',
        type: 'math',
        title: 'Linear Equations',
        data: {
          problems: [{ prompt: 'Solve 2x + 3 = 11', answer: 'x = 4', steps: ['Subtract 3 from both sides', 'Divide by 2'] }],
        },
      },
      {
        id: 'o1',
        type: 'outline',
        title: 'Cell Comparison',
        data: {
          structureType: 'Venn Diagram',
          items: [
            { label: 'Chloroplasts', role: 'left', details: 'Plant cells only' },
            { label: 'Nucleus', role: 'overlap', details: 'Both plant and animal' },
            { label: 'Centrioles', role: 'right', details: 'Animal cells' },
          ],
        },
      },
      {
        id: 'o2',
        type: 'outline',
        title: 'Solar System Palace',
        data: {
          structureType: 'Memory Palace',
          branches: [
            { title: 'Entryway', items: [{ text: 'Mercury', mnemonic: 'Melting thermometer on the doorknob' }] },
          ],
        },
      },
      {
        id: 'cs1',
        type: 'concept-sort',
        title: 'Renewable vs Nonrenewable',
        data: {
          categories: ['Renewable', 'Nonrenewable'],
          items: [
            { text: 'Solar Wind', category: 'Renewable', isSelected: true },
            { text: 'Coal', category: 'Nonrenewable', isSelected: true },
            { text: 'Hidden Draft Item', category: 'Renewable', isSelected: false },
          ],
        },
      },
      {
        id: 'ma1',
        type: 'memory-aid',
        title: 'Mitosis Phases',
        data: {
          instructions: 'Recall the four phases of mitosis.',
          cards: [
            {
              target: 'Phases of Mitosis (PMAT)',
              aiExample: 'Purple Monkeys Always Tango',
              essentialFacts: ['Chromatin condenses into chromosomes during Prophase'],
            },
          ],
        },
      },
      {
        id: 'nt1',
        type: 'note-taking',
        title: 'Lab Notes',
        data: {
          templateType: 'cornell-notes',
          cues: [{ cue: 'Independent variable', guidance: 'Identify what the experimenter changed' }],
          notes: ['Temperature in Celsius'],
          summary: 'Higher temperature sped up dissolving.',
        },
      },
      {
        id: 'ac1',
        type: 'applied-challenge',
        title: 'Water Filter Design',
        data: {
          brief: {
            seedDirection: 'Build a multi-layer gravity filter',
            deliverable: 'Labeled blueprint and test log',
            criteria: ['Clear filtrate', 'Under 5 minutes'],
            constraints: ['Only recycled bottles and sand'],
            factVerified: false,
            lockedLessonFacts: ['Secret Teacher Fact: Activated carbon adsorbs organic dyes'],
          },
          workspace: { workingQuestion: 'How does pore size affect turbidity?' },
        },
      },
      {
        id: 'ar1',
        type: 'alignment-report',
        title: 'Standards Audit',
        data: {
          comprehensive: {
            overall: { provisionalScore: 88, label: 'Strong Alignment' },
            standards: {
              perStandard: [
                { standard: 'NGSS MS-LS1-2', overallDetermination: 'Aligned', adminRecommendation: 'Approve for district pacing guide' },
              ],
            },
          },
        },
      },
      {
        id: 'img1',
        type: 'image',
        title: 'Water Cycle Storyboard',
        data: {
          visualPlan: {
            panels: [
              { id: 'p1', caption: 'Evaporation heats surface water', imageUrl: 'https://example.org/evap.png' },
              { id: 'p2', caption: 'Condensation forms clouds', imageUrl: 'https://example.org/cond.png' },
            ],
          },
          annotations: {
            panelOrder: [1, 0],
            captionOverrides: { p1: 'Custom Caption: Solar Evaporation' },
          },
        },
      },
      {
        id: 'br1',
        type: 'brainstorm',
        title: 'Debate & Ideas',
        data: [
          { title: 'Teacher Prep Note', kind: 'teacher-prep', description: 'Print 30 copies before class', facilitation: 'Keep timer visible' },
          { title: 'Fishbowl Discussion', kind: 'discussion', description: 'Inner circle debates energy trade-offs', facilitation: 'Rotate groups every 5 min' },
        ],
      },
    ];

    const studentSlides = eh.getSlidesPreviewHTML({
      sourceTopic: 'Science Unit',
      getExportableHistory: () => items,
      exportConfig: {
        audience: 'student',
        includeTeacherKey: false,
        assessmentMode: true,
        memoryAidNoHints: true,
      },
    });
    const teacherSlides = eh.getSlidesPreviewHTML({
      sourceTopic: 'Science Unit',
      getExportableHistory: () => items,
      exportConfig: {
        audience: 'teacher',
        includeTeacherKey: true,
        assessmentMode: false,
        memoryAidNoHints: false,
      },
    });

    // CSP allows safe https images for storyboard panels
    expect(studentSlides).toContain("img-src data: https:;");

    // Math: student hides answer, teacher includes answer & steps
    expect(studentSlides).not.toContain('x = 4');
    expect(teacherSlides).toContain('x = 4');
    expect(teacherSlides).toContain('Subtract 3 from both sides');

    // Outline: Venn + Memory Palace mnemonic
    expect(teacherSlides).toContain('Chloroplasts');
    expect(teacherSlides).toContain('Melting thermometer on the doorknob');

    // Concept Sort: excludes isSelected === false in both modes
    expect(studentSlides).not.toContain('Hidden Draft Item');
    expect(teacherSlides).not.toContain('Hidden Draft Item');
    expect(teacherSlides).toContain('Renewable');
    expect(teacherSlides).toContain('Solar Wind');

    // Memory Aid: assessment/no-hints masks hookFact & cue/fact; teacher/study shows them
    expect(studentSlides).not.toContain('Purple Monkeys Always Tango');
    expect(studentSlides).not.toContain('Chromatin condenses into chromosomes');
    expect(teacherSlides).toContain('Purple Monkeys Always Tango');
    expect(teacherSlides).toContain('Chromatin condenses into chromosomes');

    // Note-taking Cornell pairing with guidance
    expect(teacherSlides).toContain('Independent variable');
    expect(teacherSlides).toContain('Identify what the experimenter changed');

    // Applied Challenge: shows deliverable & criteria on student slides, hides unverified lockedLessonFacts, shows workingQuestion in non-assessment teacher slides
    expect(studentSlides).toContain('Labeled blueprint and test log');
    expect(studentSlides).toContain('Clear filtrate');
    expect(studentSlides).not.toContain('Activated carbon adsorbs organic dyes');
    expect(teacherSlides).toContain('How does pore size affect turbidity?');
    expect(teacherSlides).toContain('Activated carbon adsorbs organic dyes');

    // Alignment Report
    expect(teacherSlides).toContain('88');
    expect(teacherSlides).toContain('Strong Alignment');
    expect(teacherSlides).toContain('Approve for district pacing guide');
    expect(teacherSlides).toContain('NGSS MS-LS1-2');

    // Image visualPlan.panels with panelOrder & captionOverrides
    expect(teacherSlides).toContain('https://example.org/cond.png');
    expect(teacherSlides).toContain('Custom Caption: Solar Evaporation');
    expect(teacherSlides.indexOf('Condensation forms clouds')).toBeLessThan(teacherSlides.indexOf('Custom Caption: Solar Evaporation'));

    // Brainstorm: student slides omit teacher-prep while keeping discussion
    expect(studentSlides).toContain('Fishbowl Discussion');
    expect(studentSlides).not.toContain('Print 30 copies before class');
  });
});

describe('Wave 4: Standalone HTML exports, dynamic lang/dir & Markdown fidelity', () => {
  it('Persona Interview Summary HTML & Text exports render full structured summary with RTL support and offline CSP', () => {
    const { win } = runModuleInWindow('view_persona_chat_module.js');
    const PersonaChatView = win.AlloModules.PersonaChatView;
    expect(typeof PersonaChatView.buildSummaryHtml).toBe('function');
    expect(typeof PersonaChatView.buildSummaryText).toBe('function');

    const payload = {
      title: 'Panel on Printing Press',
      participants: 'Johannes Gutenberg • Renaissance Scholar',
      overview: 'Movable type dramatically lowered the cost of reproducing books.',
      insights: [
        { text: 'Literacy rose across urban workshops', evidence: 'Direct quote from primary source', confidence: 'High' },
      ],
      sections: [
        { key: 'agreements', title: 'Areas of Agreement', items: ['Standardized texts accelerated scientific sharing'] },
        { key: 'next', title: 'Next Steps', items: ['Compare woodblock printing in East Asia'] },
      ],
      verificationNote: 'Check exact 1450 Mainz publication dates against textbook.',
      generatedAtLabel: '2026-12-05',
      language: 'Arabic',
    };

    const html = PersonaChatView.buildSummaryHtml(payload);
    expect(html).toContain('<html lang="ar" dir="rtl">');
    expect(html).toContain("Content-Security-Policy");
    expect(html).toContain("@media print");
    expect(html).toContain('Johannes Gutenberg');
    expect(html).toContain('Literacy rose across urban workshops');
    expect(html).toContain('Direct quote from primary source');
    expect(html).toContain('Areas of Agreement');
    expect(html).toContain('Check exact 1450 Mainz publication dates');

    const plain = PersonaChatView.buildSummaryText(payload);
    expect(plain).toContain('Panel on Printing Press');
    expect(plain).toContain('Evidence: Direct quote from primary source');
    expect(plain).toContain('- Compare woodblock printing in East Asia');
  });

  it('PersonaRigor single & classroom Inquiry Portfolios emit dynamic lang and dir', () => {
    const { win } = runModuleInWindow('persona_rigor_module.js');
    const rigor = win.AlloModules.PersonaRigor;
    expect(typeof rigor.buildInquiryPortfolioHtml).toBe('function');
    expect(typeof rigor.buildClassroomInquiryPortfoliosHtml).toBe('function');

    const singleAr = rigor.buildInquiryPortfolioHtml({
      studentName: 'Layla',
      subjectName: 'Ibn Battuta',
      reflectionText: 'His travels linked trade cities.',
      language: 'Arabic',
    });
    expect(singleAr).toContain('<html lang="ar" dir="rtl">');

    const classEs = rigor.buildClassroomInquiryPortfoliosHtml(
      [{ studentName: 'Mateo', subjectName: 'Sor Juana', reflectionText: 'Defended women in scholarship.' }],
      { classLabel: 'Period 3 History', language: 'Spanish' }
    );
    expect(classEs).toContain('<html lang="es" dir="ltr">');
  });

  it('AdventureOffline.buildStoryHtml exports printable branching storybook with jump links, safe data images, reflections, and RTL', () => {
    const { win } = runModuleInWindow('view_adventure_module.js');
    const offline = win.AlloModules.AdventureOffline;
    expect(typeof offline.buildStoryHtml).toBe('function');

    const safePng = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
    const html = offline.buildStoryHtml(
      {
        version: 1,
        title: 'Journey Along the Nile',
        start: 's1',
        scenes: [
          {
            id: 's1',
            text: 'You stand at the river port at dawn.',
            sceneImage: safePng,
            sceneImageAlt: 'Boats along the Nile',
            choices: [
              { label: 'Sail north to the delta', to: 's2' },
              { label: 'Visit the scribe school', to: 's3' },
            ],
          },
          { id: 's2', text: 'You reach the fertile delta.', ending: true, sceneImage: 'https://evil.example/tracker.png', choices: [] },
          { id: 's3', text: 'You learn hieroglyphic accounting.', ending: true, choices: [] },
        ],
      },
      {
        language: 'Hebrew',
        studentName: 'Noa',
        reflections: [{ endingId: 's2', text: 'River floods brought rich silt for farming.' }],
      }
    );

    expect(html).toContain('<html lang="he" dir="rtl">');
    expect(html).toContain("img-src data:;");
    expect(html).toContain('href="#scene-s2"');
    expect(html).toContain('Scene 2');
    expect(html).toContain(safePng);
    expect(html).not.toContain('https://evil.example/tracker.png');
    expect(html).toContain('River floods brought rich silt for farming.');
    expect(html).toContain('Noa');
  });

  it('LessonMapView.buildPrintableHtml exports 4-step pathway, UDL pillars, inventory table, audit summary, and English page lang/dir', () => {
    const { win } = runModuleInWindow('view_lesson_map_module.js');
    const LessonMapView = win.AlloModules.LessonMapView;
    expect(typeof LessonMapView.buildPrintableHtml).toBe('function');

    const history = [
      { id: 'r1', type: 'simplified', title: 'Ecosystems Reading', gradeLevel: 'Grade 6', language: 'Spanish', timestamp: 100 },
      { id: 'r2', type: 'glossary', title: 'Ecosystems Vocabulary', gradeLevel: 'Grade 6', language: 'Spanish', timestamp: 200 },
      {
        id: 'r3',
        type: 'alignment-report',
        title: 'Curriculum Audit',
        timestamp: 300,
        data: { comprehensive: { overall: { score: 91, label: 'Strong', summary: 'Meets all NGSS targets.' } } },
      },
    ];
    const latestByType = { simplified: history[0], glossary: history[1], 'alignment-report': history[2] };
    const roleBoxes = [
      { id: 'simplified', title: 'Adapted Reading', udl: 'Representation' },
      { id: 'glossary', title: 'Glossary', udl: 'Engagement' },
    ];

    const html = LessonMapView.buildPrintableHtml({
      roleKey: 'teacher',
      sourceTopic: 'Desert Ecosystems',
      gradeLevel: 'Grade 6',
      leveledTextLanguage: 'Spanish',
      standardsInput: 'NGSS MS-LS2-1',
      roleBoxes,
      safeHistory: history,
      latestByType,
    });

    // 2026-12-07: this page's headings are fixed English, so the page stays English, left to right;
    // the titles carry dir="auto" (an Arabic resource language used to flip the whole English page).
    expect(html).toContain('<html lang="en" dir="ltr">');
    expect(html).toContain('<span dir="auto">Desert Ecosystems</span>');
    expect(html).toContain('Content-Security-Policy');
    expect(html).toContain('4-Step Lesson Pathway');
    expect(html).toContain('NGSS MS-LS2-1');
    expect(html).toContain('Representation');
    expect(html).toContain('Engagement');
    expect(html).toContain('Score: 91/100 (Strong)');
    expect(html).toContain('Meets all NGSS targets.');
    expect(html).toContain('Ecosystems Reading');
  });

  it('Directions, FAQ, and Simplified standalone HTML exports format Markdown/charts/wordHelp and emit dynamic lang/dir', () => {
    // Evaluate pure helpers directly from the compiled modules via function extraction or source eval
    const dirSrc = fs.readFileSync(path.join(ROOT, 'view_directions_result_source.jsx'), 'utf8');
    const faqSrc = fs.readFileSync(path.join(ROOT, 'view_faq_source.jsx'), 'utf8');
    const simpSrc = fs.readFileSync(path.join(ROOT, 'view_simplified_source.jsx'), 'utf8');

    // Run directionsBuildChecklistHtml from view_directions_result_source.jsx (pure JS prefix before JSX components)
    const dirPrefix = dirSrc.slice(0, indexOfOrThrow(dirSrc, 'function DirectionsBoardCheck'));
    const dirCtx = vm.createContext({ document: { documentElement: { lang: 'en' } }, Date, Math, Array, Object, String, Number, Boolean, RegExp });
    vm.runInContext(dirPrefix, dirCtx);
    const dirHtml = dirCtx.directionsBuildChecklistHtml({
      title: 'Lab Steps',
      bodyText: '## Safety First\n- Wear **goggles** and *gloves*\n1. Measure `50 mL` water',
      goals: [{ label: 'Measure accurately', done: false }],
      language: 'Arabic',
    });
    expect(dirHtml).toContain('<html lang="ar" dir="rtl">');
    expect(dirHtml).toContain('<h3');
    expect(dirHtml).toContain('<strong>goggles</strong>');
    expect(dirHtml).toContain('<em>gloves</em>');
    expect(dirHtml).toContain('<code>50 mL</code>');
    expect(dirHtml).toContain('<ul');
    expect(dirHtml).toContain('<ol');

    // Run faqBuildStudyHtml from view_faq_source.jsx (pure JS prefix before _lazyIcon JSX)
    const faqPrefix = faqSrc.slice(0, indexOfOrThrow(faqSrc, 'var _lazyIcon'));
    const faqCtx = vm.createContext({ document: { documentElement: { lang: 'en' }, head: { appendChild: () => {} }, getElementById: () => null, createElement: () => ({}) }, Date, Math, Array, Object, String, Number, Boolean, RegExp });
    vm.runInContext(faqPrefix, faqCtx);
    const faqHtml = faqCtx.faqBuildStudyHtml({
      title: 'Gravity',
      items: [{ question: 'Why do planets orbit?', answer: 'Gravity pulls them inward.' }],
      language: 'Persian',
    });
    expect(faqHtml).toContain('<html lang="fa" dir="rtl">');
    expect(faqHtml).toContain('Gravity pulls them inward.');

    // Run simplifiedBuildReadingHtml from view_simplified_source.jsx (pure JS tail helper block)
    const simpEscStart = simpSrc.indexOf('function simplifiedEscapeHtml');
    expect(simpEscStart).toBeGreaterThan(-1);
    const simpCtx = vm.createContext({ SimplifiedView: {}, document: { documentElement: { lang: 'en' } }, Date, Math, Array, Object, String, Number, Boolean, RegExp, JSON });
    vm.runInContext(simpSrc.slice(simpEscStart), simpCtx);
    const simpHtml = simpCtx.simplifiedBuildReadingHtml({
      title: 'Water Cycle Reading',
      text: '## Water Cycle\n- **Evaporation** turns liquid into vapor.\n> Water never disappears.\n\n[[CHART:{"title":"Rainfall","xLabel":"Month","labels":["Jan","Feb"],"values":[12,18]}]]',
      language: 'Arabic',
      wordHelp: [{ word: 'Evaporation', definition: 'Liquid turning to gas' }],
    });
    expect(simpHtml).toContain('<html lang="ar" dir="rtl">');
    expect(simpHtml).toContain('<strong>Evaporation</strong>');
    expect(simpHtml).toContain('<blockquote');
    expect(simpHtml).toContain('<table class="chart-table"');
    expect(simpHtml).toContain('Rainfall');
    expect(simpHtml).toContain('Liquid turning to gas');
  });
});
