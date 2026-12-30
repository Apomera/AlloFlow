import { describe, it, expect } from 'vitest';
import { indexOfOrThrow } from './helpers/anchored_slice.js';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { JSDOM } from 'jsdom';

const ROOT = process.cwd();

function loadDocPipeline() {
  const dom = new JSDOM('<!doctype html><html><body></body></html>');
  const ctx = {
    window: dom.window,
    document: dom.window.document,
    DOMParser: dom.window.DOMParser,
    Node: dom.window.Node,
    HTMLElement: dom.window.HTMLElement,
    Element: dom.window.Element,
    URL,
    console,
    setTimeout,
    clearTimeout,
  };
  ctx.window.AlloModules = ctx.window.AlloModules || {};
  ctx.globalThis = ctx;
  ctx.self = ctx.window;
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'doc_pipeline_module.js'), 'utf8'), ctx);
  const pipeline = ctx.window.AlloModules.createDocPipeline({
    callGemini: async () => '{}',
    callGeminiVision: async () => '{}',
    callImagen: async () => null,
    addToast: () => {},
    t: (k) => k,
    isRtlLang: (lang) => lang === 'Arabic',
    updateExportPreview: () => {},
    getDefaultTitle: (type) => type,
    safeText: (v) => String(v == null ? '' : v),
    state: {},
  });
  return { pipeline, dom, ctx };
}

function loadAppliedChallenge() {
  const dom = new JSDOM('<!doctype html><html><body></body></html>');
  const RealReact = require(path.join(ROOT, 'desktop', 'web-app', 'node_modules', 'react'));
  const ctx = {
    window: dom.window,
    document: dom.window.document,
    DOMParser: dom.window.DOMParser,
    React: RealReact,
    URL,
    console,
    setTimeout,
    clearTimeout,
  };
  ctx.window.React = RealReact;
  ctx.window.AlloModules = {};
  ctx.globalThis = ctx;
  ctx.self = ctx.window;
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'applied_challenge_module.js'), 'utf8'), ctx);
  return { api: ctx.window.AlloModules.AppliedChallenge, helpers: ctx.window.AlloModules.AppliedChallengeView?.helpers };
}

function loadDocxSpecFn() {
  const src = fs.readFileSync(path.join(ROOT, 'remediation_modules', 'view', '02_docx_odt_pptx_exporters.js'), 'utf8');
  const start = indexOfOrThrow(src, 'function _htmlToDocxSpec(html) {');
  const end = indexOfOrThrow(src, '// end _htmlToDocxSpec', { from: start });
  // 2026-12-14: _htmlToDocxSpec numbers ordered lists through the module-level _alloListOrdinals (cf737513fd).
  // Prepend the real helper, as tests/glossary_non_html_exports_wave12.test.js:49 does.
  const ordinalsStart = indexOfOrThrow(src, 'function _alloListOrdinals(list, items) {');
  const ordinalsEnd = indexOfOrThrow(src, 'function _alloPrefixPlainListNumbers(', { from: ordinalsStart });
  if (start === -1 || end < start || ordinalsStart === -1 || ordinalsEnd < ordinalsStart) throw new Error('missing _htmlToDocxSpec or its list numbering helper');
  const dom = new JSDOM('<!doctype html><html><body></body></html>');
  const fn = new Function('DOMParser', 'Node', src.slice(ordinalsStart, ordinalsEnd) + src.slice(start, end) + '\nreturn _htmlToDocxSpec;');
  return fn(dom.window.DOMParser, dom.window.Node);
}

function loadExportModule(liveState) {
  const dom = new JSDOM('<!doctype html><html><body></body></html>');
  const capturedZips = [];
  class FakeJSZip {
    constructor() { this.files = {}; }
    file(name, data) { this.files[name] = data; }
    async generateAsync() {
      capturedZips.push({ ...this.files });
      return new Blob([JSON.stringify(this.files)], { type: 'application/zip' });
    }
  }
  dom.window.JSZip = FakeJSZip;
  dom.window.URL.createObjectURL = () => 'blob:fake';
  dom.window.URL.revokeObjectURL = () => {};
  const ctx = {
    window: dom.window,
    document: dom.window.document,
    DOMParser: dom.window.DOMParser,
    Blob: dom.window.Blob || Blob,
    JSZip: FakeJSZip,
    URL: dom.window.URL,
    console,
    setTimeout,
    clearTimeout,
    btoa: (s) => Buffer.from(s, 'binary').toString('base64'),
  };
  ctx.window.AlloModules = {};
  ctx.globalThis = ctx;
  ctx.self = ctx.window;
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'export_module.js'), 'utf8'), ctx);
  let _uuidSeq = 1;
  const mod = ctx.window.AlloModules.createExport({
    generateUUID: () => '00000000-0000-4000-8000-' + String(_uuidSeq++).padStart(12, '0'),
    escapeXml: (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;'),
    liveRef: {
      current: {
        t: (k) => k,
        addToast: () => {},
        getDefaultTitle: (tp) => tp,
        sourceTopic: 'Ecosystems',
        gradeLevel: '6',
        history: [],
        exportConfig: {},
        studentResponses: {},
        ...liveState,
      },
    },
  });
  return { mod, capturedZips };
}

describe('Wave 3A: Fluency Record, Directions, Analysis, FAQ, Sentence Frames, DBQ, Alignment Report', () => {
  it('renders full Fluency Record diagnostics without item.meta in Teacher Copy packs', () => {
    const { pipeline } = loadDocPipeline();
    const item = {
      id: 'fr-1',
      type: 'fluency-record',
      title: 'Reading Fluency Check',
      data: {
        metrics: {
          wpm: 112, wcpm: 104, accuracy: 93, durationSec: 60,
        },
        insertions: ['very'],
        wordData: [
          { word: 'The', status: 'correct' },
          { word: 'forest', status: 'mispronounced', said: 'forrest' },
          { word: 'grows', status: 'self_corrected', said: 'grow', lowConfidence: true },
          { word: 'rapidly', status: 'missed' },
          { word: 'today', status: 'stumbled' },
        ],
        prosody: { rating: 3, expression: 3, phrasing: 3, smoothness: 2, pace: 4, note: 'Good phrasing at punctuation.' },
        descriptiveOnly: true,
        benchmarkEligible: false,
        confidence: { level: 'Medium', note: 'Background noise detected.' },
        teacherReview: { reviewedBy: 'Ms. Rivera', reviewedAt: '2026-12-01', notes: 'Verified accuracy manually.' },
      },
    };
    const pack = pipeline.generateFullPackHTML([item], 'Fluency Pack', false, {}, { includeFluencyRecord: true, includeTeacherKey: true });
    expect(pack).toContain('forrest');
    expect(pack).toContain('[SC]');
    expect(pack).toContain('Insertions');
    expect(pack).toContain('very');
    expect(pack).toContain('Instructional');
    expect(pack).toContain('Good phrasing at punctuation.');
    expect(pack).toContain('Background noise detected.');
    expect(pack).toContain('Ms. Rivera');
  });

  it('preserves Directions Choice Board links, Analysis full metrics, FAQ/SF selection + evidence + lang, and DBQ full features', () => {
    const { pipeline, ctx } = loadDocPipeline();
    ctx.window.AlloModules.InstructionalContext = {
      getInstructionalText: () => ({ role: 'primary' }),
      getReadingRoleLabel: () => 'Main Lesson Reading',
    };

    const dirHtml = pipeline.generateResourceHTML({
      id: 'dir-1',
      type: 'directions',
      title: 'Station Directions',
      data: {
        body: '# Station Overview\nRead carefully.',
        choiceBoard: { enabled: true, options: [{ title: 'Watch Diagram', description: 'Explore parts', resourceRef: 'img-1', icon: '🖼️', typeLabel: 'Visual' }] },
      },
    }, false, {}, {});
    expect(dirHtml).toContain('href="#img-1"');
    expect(dirHtml).toContain('Visual');
    expect(dirHtml).not.toContain('<h1>Station Overview</h1>');

    const analysisHtml = pipeline.generateResourceHTML({
      id: 'an-1',
      type: 'analysis',
      title: 'Text Analysis',
      data: {
        readingLevel: { range: 'Grade 5-6', explanation: 'Accessible vocabulary.' },
        localStats: { fkGrade: 5.4, readingEase: 74, words: 240, sentences: 16, syllables: 330 },
        depthOfKnowledge: { level: 3, reason: 'Requires justifying claims.', dokIdeas: ['Compare two models'] },
        levelCheck: { verdict: 'Aligned', explanation: 'Matches target band.' },
        learnerBarriers: ['Dense academic clauses'],
        accuracy: { rating: 'Verified', reason: 'Matches source.', discrepancies: ['Minor date rounding'], verificationDetails: 'Checked against NOAA.' },
        vocabulary: ['photosynthesis', 'chlorophyll'],
        grammar: ['None', 'Watch run-on sentence in paragraph 2.'],
      },
    }, true, {}, {});
    expect(analysisHtml).toContain('Main Lesson Reading');
    expect(analysisHtml).toContain('5.4');
    expect(analysisHtml).toContain('Level 3');
    expect(analysisHtml).toContain('Dense academic clauses');
    expect(analysisHtml).toContain('Minor date rounding');
    expect(analysisHtml).toContain('chlorophyll');
    expect(analysisHtml).not.toContain('<li>None</li>');

    const faqHtml = pipeline.generateResourceHTML({
      id: 'faq-1',
      type: 'faq',
      title: 'Study FAQ',
      data: [
        { question: 'Selected Q', answer: 'Selected A', question_en: 'English Q', evidence: 'Paragraph 2 states energy flows.', isSelected: true },
        { question: 'Hidden Q', answer: 'Hidden A', isSelected: false },
      ],
    }, false, {}, {});
    expect(faqHtml).toContain('Selected Q');
    expect(faqHtml).toContain('Paragraph 2 states energy flows.');
    expect(faqHtml).toContain('lang="en" dir="ltr"');
    expect(faqHtml).not.toContain('Hidden Q');

    const sfHtml = pipeline.generateResourceHTML({
      id: 'sf-1',
      type: 'sentence-frames',
      title: 'Writing Frames',
      data: {
        mode: 'list',
        conventionsPolicy: 'Focus on reasoning; spelling is not penalized.',
        items: [
          { text: 'The evidence shows [___].', text_en: 'English frame', isSelected: true },
          { text: 'Omitted frame [___].', isSelected: false },
        ],
      },
    }, false, {}, {});
    expect(sfHtml).toContain('Focus on reasoning');
    expect(sfHtml).toContain('lang="en" dir="ltr"');
    expect(sfHtml).not.toContain('Omitted frame');

    const dbqHtml = pipeline.generateResourceHTML({
      id: 'dbq-1',
      type: 'dbq',
      title: 'Waterways DBQ',
      data: {
        synthesisPrompt: 'How did rivers shape settlement?',
        essentialQuestion: 'Why do cities form near rivers?',
        sourceDisclosure: 'Excerpts adapted for Grade 6 readability.',
        conventionsPolicy: 'Ideas graded separately from spelling.',
        documents: [
          { id: 'docA', title: 'Map 1820', documentType: 'Primary Map', perspective: 'Surveyor', sourceUrl: 'https://example.org/map', guidingQuestion: 'Where are ports clustered?', excerpt: 'Ports sit at the river mouth.' },
          { id: 'docB', title: 'Diary 1825', documentType: 'Letter', perspective: 'Settler', excerpt: 'Boats brought grain weekly.' },
        ],
        corroborationClaims: [{ claim: 'Rivers enabled trade.', supportingDocs: ['docA', 'docB'], challengingDocs: [] }],
      },
    }, false, { 'dbq-1': { essay: 'Rivers provided transport and food.', _reliability_docA: { rating: 'High', bias: 'Commercial focus', reasoning: 'Official survey.' } } }, {});
    expect(dbqHtml).toContain('HAPP');
    expect(dbqHtml).toContain('Why do cities form near rivers?');
    expect(dbqHtml).toContain('Primary Map');
    expect(dbqHtml).toContain('https://example.org/map');
    expect(dbqHtml).toContain('Official survey.');
    expect(dbqHtml).toContain('Rivers enabled trade.');
    expect(dbqHtml).toContain('Rivers provided transport and food.');
  });

  it('renders all 9 Alignment Report dimensions, provisional score, and Alignment Evidence Map', () => {
    const { pipeline } = loadDocPipeline();
    const html = pipeline.generateResourceHTML({
      id: 'ar-1',
      type: 'alignment-report',
      title: 'Lesson Audit',
      data: {
        comprehensive: {
          overall: {
            label: 'Provisional Pass',
            provisionalScore: 84,
            dimensionsEvaluated: 8,
            incompleteIssues: [{ dimension: 'Audio', issue: 'Audio check pending' }],
          },
          standards: { status: 'Aligned', summary: 'Covers 6.LS.1.', perStandard: [{ standard: '6.LS.1', overallDetermination: 'Aligned', gaps: ['Add one visual non-example'] }] },
          udl: { status: 'Aligned' },
          accessibility: { status: 'Aligned', colorOnlyExamples: ['Chart legend uses shape + color'] },
          vocabulary: { status: 'Not evaluated', tier2Examples: ['analyze'], tier3Examples: ['mitosis'] },
          engagement: { status: 'Aligned', dokDistribution: { dok1: 2, dok2: 4, dok3: 2 } },
          differentiation: { status: 'Aligned', flags: { leveledReadingText: true, glossarySupport: true }, textAccess: { hasPrimary: true, supplementalArtifactIds: ['s1'] } },
          audioCoverage: { summary: '100% TTS ready' },
          cognitiveLoad: { status: 'Aligned', claimedTotalMinutes: 45, estimatedTotalMinutes: 42, ratio: 0.93, breakdown: { reading: 12, quiz: 10, activities: 20, wpmAssumption: 160 }, perSegment: [{ label: 'Warmup', claimedMinutes: 8 }] },
          culturalResponsiveness: { status: 'Aligned', narrative: 'Multiple perspectives represented.', strengths: ['Global examples'], gaps: ['Add local case'] },
          accuracy: { status: 'Aligned', sampleVerifications: ['Cell theory date confirmed'] },
          alignmentMapGraph: { nodes: [{ id: 'n1', label: '6.LS.1' }, { id: 'n2', label: 'Quiz Q1' }], edges: [{ from: 'n1', to: 'n2', relation: 'assesses' }] },
        },
      },
    }, true, {}, {});
    expect(html).toContain('84');
    expect(html).toContain('Audio check pending');
    expect(html).toContain('Not evaluated');
    expect(html).toContain('mitosis');
    expect(html).toContain('Designated primary text present.');
    expect(html).toContain('100% TTS ready');
    expect(html).toContain('42m');
    expect(html).toContain('Multiple perspectives represented.');
    expect(html).toContain('Cell theory date confirmed');
    expect(html).toContain('Add one visual non-example');
    expect(html).toContain('assesses');
  });
});

describe('Wave 3B: Outline, Quiz, Math, Memory Aid, Applied Challenge & LMS Parity', () => {
  it('renders Flow Chart connections, role-based Cause & Effect, dedicated organizer layouts, and saved reflections', () => {
    const { pipeline } = loadDocPipeline();

    const fcHtml = pipeline.generateResourceHTML({
      id: 'fc-1',
      type: 'outline',
      data: {
        structureType: 'Flow Chart',
        main: 'Water Cycle',
        branches: [
          { title: 'Evaporate?', items: ['Heat rises'], connections: [{ target: 2, label: 'If cold' }, { target: 1, label: 'If warm' }] },
          { title: 'Condense', items: ['Clouds form'] },
          { title: 'Freeze', items: ['Ice forms'] },
        ],
      },
    }, false, {}, {});
    expect(fcHtml).toContain('If cold');
    expect(fcHtml).toContain('Step 3');

    const ceHtml = pipeline.generateResourceHTML({
      id: 'ce-1',
      type: 'outline',
      data: {
        structureType: 'Cause and Effect',
        main: 'Deforestation',
        branches: [
          { title: 'Logging', role: 'cause', items: ['Clears canopy', 'Disturbs soil'] },
          { title: 'Erosion', role: 'effect', items: ['Soil washes away', 'River silt rises'] },
        ],
      },
    }, false, {}, {});
    expect(ceHtml).toContain('data-ce-role="cause"');
    expect(ceHtml).toContain('data-ce-role="effect"');
    expect(ceHtml).toContain('Soil washes away');
    expect(ceHtml).toContain('River silt rises');

    for (const [stype, attr] of [
      ['Frayer Model', 'frayer-model'],
      ['Story Map', 'story-map'],
      ['Claim-Evidence-Reasoning', 'cer'],
      ['See-Think-Wonder', 'see-think-wonder'],
      ['KWL Chart', 'kwl-chart'],
    ]) {
      const h = pipeline.generateResourceHTML({
        id: 'org-' + attr,
        type: 'outline',
        data: { structureType: stype, main: 'Topic', branches: [{ title: 'B1', items: ['Item 1'] }, { title: 'B2', items: ['Item 2'] }] },
      }, false, { ['org-' + attr]: { organizerReflection: 'My reflection note.' } }, {});
      expect(h).toContain(`data-organizer-layout="${attr}"`);
      expect(h).toContain('My reflection note.');
    }
  });

  it('renders Quiz stem images, multi-select option images, fill-blank wordBank/exact policy, teacher extras, and protects student assessment copy', () => {
    const { pipeline } = loadDocPipeline();
    const quizItem = {
      id: 'qz-1',
      type: 'quiz',
      data: {
        questions: [
          {
            type: 'mcq',
            question: 'Which organelle makes ATP?',
            imageUrl: 'data:image/png;base64,AAAA',
            options: ['Mitochondria', 'Ribosome'],
            correctAnswer: 'Mitochondria',
            explanation: 'Mitochondria carry out cellular respiration.',
            optionFeedback: ['Correct! Site of ATP synthesis.', 'Ribosomes build proteins.'],
            factCheck: 'Verified in textbook ch. 3.',
            transferPrompt: 'Compare ATP production in muscle vs skin cells.',
          },
          {
            type: 'multi-select',
            question: 'Select all producers.',
            imageUrl: 'data:image/png;base64,BBBB',
            options: ['Oak tree', 'Algae', 'Wolf'],
            options_en: ['Oak', 'Algae', 'Wolf'],
            optionImageUrls: ['data:image/png;base64,CCCC', '', ''],
            correctAnswers: ['Oak tree', 'Algae'],
            explanation: 'Producers make food via photosynthesis.',
            optionFeedback: ['Trees photosynthesize.', 'Algae photosynthesize.', 'Wolves are consumers.'],
            factCheck: 'Confirmed ecological producers.',
          },
          {
            type: 'fill-blank',
            question: 'Plants absorb ____ for photosynthesis.',
            imageUrl: 'data:image/png;base64,DDDD',
            expectedFill: 'CO2',
            wordBank: ['CO2', 'Nitrogen', 'Helium'],
            fillBlankPolicy: 'exact',
            explanation: 'Carbon dioxide enters through stomata.',
          },
        ],
      },
    };
    const teacherHtml = pipeline.generateResourceHTML(quizItem, true, {}, {});
    expect((teacherHtml.match(/data:image\/png;base64,AAAA/g) || []).length).toBe(1);
    expect(teacherHtml).toContain('data:image/png;base64,BBBB');
    expect(teacherHtml).toContain('data:image/png;base64,CCCC');
    expect(teacherHtml).toContain('data:image/png;base64,DDDD');
    expect(teacherHtml).toContain('Word bank');
    expect(teacherHtml).toContain('Nitrogen');
    expect(teacherHtml).toContain('Producers make food via photosynthesis.');
    expect(teacherHtml).toContain('Ribosomes build proteins.');
    expect(teacherHtml).toContain('Confirmed ecological producers.');
    expect(teacherHtml).toContain('Compare ATP production');

    const studentPracticeHtml = pipeline.generateResourceHTML(quizItem, false, {}, { mode: 'html', assessmentMode: false });
    expect(studentPracticeHtml).toContain('data-fill-policy="exact"');
    expect(studentPracticeHtml).not.toContain('answer-key');

    const studentGradedHtml = pipeline.generateResourceHTML(quizItem, false, {}, { mode: 'html', assessmentMode: true });
    expect(studentGradedHtml).not.toContain('Mitochondria carry out cellular respiration.');
    expect(studentGradedHtml).not.toContain('Ribosomes build proteins.');
    expect(studentGradedHtml).not.toContain('answer-key');
  });

  it('renders Math expression/correct_answer/string steps, data-allo-latex OMML hook, saved responses, and problem 0 manipulativeSupport', () => {
    const { pipeline } = loadDocPipeline();
    const htmlToDocxSpec = loadDocxSpecFn();
    const mathItem = {
      id: 'm-1',
      type: 'math',
      data: {
        graphData: '<svg viewBox="0 0 10 10"><circle cx="5" cy="5" r="4"/></svg>',
        problems: [
          {
            expression: '\\frac{1}{2} + \\frac{1}{4}',
            correct_answer: '\\frac{3}{4}',
            steps: ['Find a common denominator of 4.', { explanation: 'Add numerators', expression: '\\frac{2}{4} + \\frac{1}{4} = \\frac{3}{4}' }],
            manipulativeResponse: { tool: 'fraction-bars', label: 'Fraction Bars' },
          },
        ],
      },
    };
    const teacherHtml = pipeline.generateResourceHTML(mathItem, true, {}, { mathHideSolution: false });
    expect(teacherHtml).toContain('Find a common denominator of 4.');
    expect(teacherHtml).toContain('data-allo-latex="\\frac{2}{4} + \\frac{1}{4} = \\frac{3}{4}"');
    expect(teacherHtml).toContain('Fraction Bars');

    const spec = htmlToDocxSpec(teacherHtml);
    const allRuns = spec.blocks.flatMap((b) => [
      ...(b.runs || []),
      ...((b.items || []).flatMap((it) => it.runs || [])),
    ]);
    expect(allRuns.some((r) => r.latex && r.latex.includes('\\frac{2}{4}'))).toBe(true);

    const studentHtml = pipeline.generateResourceHTML(mathItem, false, { 'm-1': { 0: { work: '2/4 + 1/4', answer: '3/4' } } }, { mode: 'html', assessmentMode: false });
    expect(studentHtml).toContain('2/4 + 1/4');
    expect(studentHtml).toContain('value="3/4"');
  });

  it('renders Memory Aid no-hints mode + check/apply fields and Applied Challenge plan/sourceLocation/needsReview/stressTest/lang', () => {
    const { pipeline } = loadDocPipeline();
    const maItem = {
      id: 'ma-1',
      type: 'memory-aid',
      data: {
        cards: [{
          target: 'Order of Operations',
          type: 'acronym-acrostic',
          mode: 'generated',
          essentialFacts: ['Parentheses first', 'Exponents second'],
          aiExample: 'PEMDAS',
          coachHint: 'Think of Aunt Sally.',
          recallQuestion: 'What does the E stand for?',
          applicationQuestion: 'Evaluate 2 + 3 * 4.',
          applicationGuidance: 'Multiply before adding.',
        }],
      },
    };
    const studyHtml = pipeline.generateResourceHTML(maItem, true, {}, {});
    expect(studyHtml).toContain('Think of Aunt Sally.');
    expect(studyHtml).toContain('What does the E stand for?');
    expect(studyHtml).toContain('Evaluate 2 + 3 * 4.');
    expect(studyHtml).toContain('Multiply before adding.');

    const noHintsHtml = pipeline.generateResourceHTML(maItem, false, {}, { memoryAidNoHints: true });
    expect(noHintsHtml).not.toContain('Think of Aunt Sally.');
    expect(noHintsHtml).not.toContain('PEMDAS');
    expect(noHintsHtml).not.toContain('Multiply before adding.');
    expect(noHintsHtml).toContain('What does the E stand for?');

    const acData = {
      title: 'Solar Microgrid',
      language: 'ar',
      plan: { learningTarget: 'Design a resilient backup power plan.', availableTime: '45 min', materials: 'Grid map, calculators' },
      brief: {
        context: 'Storms knocked out local lines.',
        lockedLessonFacts: ['Solar panels peak at noon.'],
        factSources: [{ id: 'f1', text: 'Solar panels peak at noon.', sourceLocation: 'Lab Handout p. 4' }],
        criteria: ['Keep clinic powered 24h'],
        criteriaItems: [{ id: 'c1', text: 'Keep clinic powered 24h', revision: 'rev2' }],
      },
      criteriaCheck: { c1: { rating: 'met', revision: 'rev1', needsReview: true, note: 'Battery sizing.' } },
      stressTest: { challenge: 'Three cloudy days in a row.', whyItMatters: 'Panels drop to 20% output.', question: 'How does storage hold up?' },
    };
    const acHtml = pipeline.generateResourceHTML({ id: 'ac-1', type: 'applied-challenge', data: acData }, true, {}, {});
    expect(acHtml).toContain('Design a resilient backup power plan.');
    expect(acHtml).toContain('Lab Handout p. 4');
    expect(acHtml).toContain('ace-needs-review');

    const { api: acApi, helpers: acHelpers } = loadAppliedChallenge();
    const presetHtml = acApi.renderPreset(acData, 'response');
    expect(presetHtml).toContain('Three cloudy days in a row.');
    expect(presetHtml).toContain('How does storage hold up?');
    const portfolioHtml = acHelpers.buildAppliedChallengePortfolioHtml(acData, { preset: 'response', lang: 'ar' });
    expect(portfolioHtml).toContain('<html lang="ar" dir="rtl">');
  });

  it('wires QTI/H5P quiz feedback, localized H5P Cloze glossary matching, and H5P Lab Report/Cornell fields', async () => {
    const quizContent = {
      id: 'qz-lms',
      type: 'quiz',
      title: 'Cell Quiz',
      data: {
        questions: [
          {
            type: 'mcq',
            question: 'What stores DNA?',
            options: ['Nucleus', 'Membrane'],
            correctAnswer: 'Nucleus',
            explanation: 'The nucleus houses genetic material.',
            optionFeedback: ['Right, DNA sits inside the nucleus.', 'The membrane controls entry and exit.'],
            requireReasoning: true,
            explanationPrompt: 'Explain how you know.',
          },
          {
            type: 'multi-select',
            question: 'Pick plant cell parts.',
            options: ['Cell wall', 'Chloroplast', 'Flagellum'],
            correctAnswers: ['Cell wall', 'Chloroplast'],
            explanation: 'Plant cells have cell walls and chloroplasts.',
            optionFeedback: ['Provides structure.', 'Captures sunlight.', 'Not typical of plant cells.'],
          },
        ],
      },
    };
    const { mod: qtiMod, capturedZips: qtiZips } = loadExportModule({ generatedContent: quizContent });
    await qtiMod.handleExportQTI({ shuffleChoices: false });
    const qtiXml = Object.entries(qtiZips[0] || {}).find(([k]) => k.endsWith('.xml') && k !== 'imsmanifest.xml')?.[1] || '';
    expect(qtiXml).toContain('<itemfeedback');
    expect(qtiXml).toContain('The nucleus houses genetic material.');
    expect(qtiXml).toContain('The membrane controls entry and exit.');
    expect(qtiXml).toContain('Captures sunlight.');

    const { mod: h5pMod, capturedZips: h5pZips } = loadExportModule({
      generatedContent: quizContent,
      exportConfig: { assessmentMode: false },
    });
    await h5pMod.handleExportH5P({ assessmentMode: false });
    const h5pQuiz = JSON.parse(h5pZips[0]['content/content.json']);
    const mc0 = h5pQuiz.questions.find((q) => q.library.startsWith('H5P.MultiChoice'));
    expect(mc0.params.overallFeedback[0].feedback).toContain('The nucleus houses genetic material.');
    expect(mc0.params.answers[0].tipsAndFeedback.chosenFeedback).toContain('DNA sits inside the nucleus');

    const { mod: clozeMod, capturedZips: clozeZips } = loadExportModule({
      generatedContent: {
        id: 'simp-es',
        type: 'simplified',
        config: { language: 'Spanish' },
        data: 'Las plantas usan la fotosíntesis para producir alimento.',
      },
      history: [{ id: 'g1', type: 'glossary', data: [{ term: 'photosynthesis', translations: { Spanish: { term: 'fotosíntesis' } } }] }],
    });
    await clozeMod.handleExportH5P({ mode: 'cloze' });
    const clozeJson = JSON.parse(clozeZips[0]['content/content.json']);
    expect(clozeJson.questions[0].params.questions[0]).toContain('*fotosíntesis*');

    const labLive = {
      generatedContent: {
        id: 'nt-lab',
        type: 'note-taking',
        data: {
          templateType: 'lab-report',
          question: 'Does light affect growth?',
          hypothesis: 'More light increases height.',
          materials: ['Beaker', 'Lamp'],
          procedure: ['Place seedlings under lamp', 'Measure daily'],
          data: 'Day 1: 2cm; Day 5: 7cm',
          conclusion: 'Light accelerated growth.',
        },
      },
    };
    const { mod: ntMod, capturedZips: ntZips } = loadExportModule(labLive);
    await ntMod.handleExportH5P({});
    const labJson = JSON.parse(ntZips[0]['content/content.json']);
    const labPrompts = labJson.questions.map((q) => q.params.taskDescription).join('\n');
    expect(labPrompts).toContain('Materials');
    expect(labPrompts).toContain('Procedure');
    expect(labPrompts).toContain('Data / Observations');

    const { mod: cornellMod, capturedZips: cornellZips } = loadExportModule({
      generatedContent: {
        id: 'nt-cornell',
        type: 'note-taking',
        data: {
          templateType: 'cornell',
          cues: [{ text: 'Photosynthesis', guidance: 'Focus on inputs and outputs' }],
          notes: [{ text: 'Light + CO2 + H2O -> Glucose + O2' }],
          summary: 'Plants convert sunlight into chemical energy.',
        },
      },
    });
    await cornellMod.handleExportH5P({});
    const cornellJson = JSON.parse(cornellZips[0]['content/content.json']);
    expect(cornellJson.questions[0].params.taskDescription).toContain('Focus on inputs and outputs');
  });
});
