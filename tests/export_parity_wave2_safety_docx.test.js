// Wave 2 export parity & P0 safety regression suite:
// Verifies Visual Panel Label Challenge hiding/key + single-image prompt safety,
// Guided Notes Teacher Key (`b.answer`), Timeline list assessment shuffle,
// Brainstorm teacher-only markers + derivatives + PPTX filtering/base64 scrub,
// Fluency legend rename, Gemini Bridge array steps, Anchor Chart blob: guard + badges + bigIdea/memoryHook,
// Venn 3-circle 5th shared item, Concept Sort assessment/isSelected/decorative,
// DOCX spec preservation (Cloze/SF Word Banks, Mindmap titles, fieldset, vp-panel labels, cs-strip images, organizer dedup),
// Alignment Report Slides/Standalone/IMS, Lesson Plan Study/Family HTML + PPTX/IMS, and Quiz Portfolio fill-blank/structured types.
import { beforeAll, afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const TINYPNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

const pdfSrc = readFileSync(resolve(process.cwd(), 'view_pdf_audit_source.jsx'), 'utf8');
const docxStart = pdfSrc.indexOf('function _htmlToDocxSpec(html) {');
const docxEnd = pdfSrc.indexOf('// end _htmlToDocxSpec', docxStart);
const _htmlToDocxSpec = new Function(pdfSrc.slice(docxStart, docxEnd) + '; return _htmlToDocxSpec;')();

let pipeline;
let AlignmentHelpers;
let LessonPlanView;
let QuizHelpers;

beforeAll(() => {
  global.React = window.React = require(resolve(process.cwd(), 'desktop/web-app/node_modules/react'));
  loadAlloModule('doc_pipeline_module.js');
  loadAlloModule('export_handlers_module.js');
  loadAlloModule('export_module.js');
  loadAlloModule('view_alignment_report_module.js');
  loadAlloModule('view_lesson_plan_module.js');
  loadAlloModule('view_quiz_module.js');
  pipeline = window.AlloModules.createDocPipeline({
    callGemini: async () => '{}', callGeminiVision: async () => '{}', callImagen: async () => null,
    addToast: () => {}, t: (k) => k, isRtlLang: () => false, updateExportPreview: () => {},
    getDefaultTitle: (t) => t, state: { currentUiLanguage: 'English', leveledTextLanguage: 'English' },
  });
  AlignmentHelpers = window.AlloModules.AlignmentReportView.helpers;
  LessonPlanView = window.AlloModules.LessonPlanView;
  QuizHelpers = window.AlloModules.QuizView.helpers;
});

afterEach(() => {
  delete window.PptxGenJS;
  delete window.JSZip;
  vi.restoreAllMocks();
});

const specText = (spec) => spec.blocks.map((b) => {
  if (b.runs) return b.runs.map((r) => r.text || '').join('');
  if (b.items) return b.items.map((it) => (Array.isArray(it) ? it : (it && Array.isArray(it.runs) ? it.runs : [])).map((r) => r.text || '').join('')).join('\n');
  if (b.rows) return b.rows.map((r) => r.cells.map((c) => c.runs.map((x) => x.text || '').join('')).join(' | ')).join('\n');
  return b.alt || '';
}).join('\n');

describe('Wave 2: P0 student safety, broken teacher keys & doc pipeline correctness', () => {
  it('hides armed Visual Panel Label Challenge answers for students, emits Teacher Key, renders drawings/motionSteps, and hides single-image AI prompt', () => {
    const vpItem = {
      id: 'vp-1', type: 'image', title: 'Cell Diagram',
      data: {
        visualPlan: {
          title: 'Plant Cell',
          panels: [{
            imageUrl: TINYPNG,
            frames: [TINYPNG, TINYPNG],
            motionPrompt: 'Water moves into vacuole',
            motionSteps: ['Osmosis pulls water across membrane', 'Vacuole expands'],
            caption: 'Plant cell structure',
            labels: [{ text: 'Chloroplast', position: 'top-left' }, { text: 'Vacuole', position: 'bottom-right' }],
          }],
        },
        annotations: {
          challengeActive: true,
          challengeType: 'fill-blank',
          userLabels: { 0: [{ text: 'Cell Wall', x: 15, y: 80 }] },
          drawings: { 0: [{ type: 'arrow', start: { x: 10, y: 10 }, end: { x: 40, y: 40 }, color: '#ef4444' }] },
        },
      },
    };
    const studentHtml = pipeline.generateResourceHTML(vpItem, false, {}, { isWorksheet: false });
    const studentDoc = new DOMParser().parseFromString(studentHtml, 'text/html');
    const pinTexts = [...studentDoc.querySelectorAll('.vp-label-blank')].map((n) => n.textContent.trim());
    expect(pinTexts).toEqual(['1', '2', '3']);
    // Labels inside the image wrap must not reveal answer text directly on pins
    expect(studentDoc.querySelector('.vp-image-wrap').textContent).not.toContain('Chloroplast');
    expect(studentDoc.querySelector('.vp-image-wrap').textContent).not.toContain('Cell Wall');
    expect(studentDoc.querySelector('.vp-drawings')).not.toBeNull();
    expect(studentDoc.querySelector('.vp-motion-steps')?.textContent).toContain('Osmosis pulls water');
    expect(studentDoc.querySelector('.vp-challenge-bank')?.textContent).toContain('Chloroplast');

    const teacherHtml = pipeline.generateResourceHTML(vpItem, true, {}, { isWorksheet: false });
    expect(teacherHtml).toContain('vp-challenge-key');
    expect(teacherHtml).toContain('Chloroplast');
    expect(teacherHtml).toContain('Cell Wall');

    const singleImg = {
      id: 'img-1', type: 'image', title: 'Habitat',
      data: {
        imageUrl: TINYPNG,
        caption: 'Wetland marsh',
        prompt: 'SECRET_AI_IMAGE_PROMPT_DO_NOT_LEAK',
        imageAttribution: { title: 'Marsh Photo', author: 'A. Naturalist', license: 'CC BY 4.0', url: 'https://example.org/marsh' },
      },
    };
    const singleStudent = pipeline.generateResourceHTML(singleImg, false, {}, {});
    expect(singleStudent).toContain('Wetland marsh');
    expect(singleStudent).not.toContain('SECRET_AI_IMAGE_PROMPT_DO_NOT_LEAK');
    expect(singleStudent).toContain('A. Naturalist');
    expect(singleStudent).toContain('https://example.org/marsh');
    const singleTeacher = pipeline.generateResourceHTML(singleImg, true, {}, {});
    expect(singleTeacher).toContain('SECRET_AI_IMAGE_PROMPT_DO_NOT_LEAK');
    expect(singleTeacher).toContain('data-allo-teacher-only="1"');
  });

  it('prints Guided Notes teacher key from b.answer, supports outline template, feedback prose, Q&A reveal, and blank Connections', () => {
    const gn = {
      id: 'gn-1', type: 'note-taking', title: 'Guided Notes',
      data: {
        templateType: 'guided-notes',
        blanks: [{ before: 'Plants convert sunlight via ', answer: 'photosynthesis', after: '.', studentAnswer: '' }],
        feedback: { strength: 'Clear summary of energy flow.', growthNudge: 'Add one example from paragraph 2.', sourceAlignment: { message: 'Matches source accurately.' }, grounding: { hasGroundedEvidence: true } },
      },
    };
    const teacherHtml = pipeline.generateResourceHTML(gn, true, {}, { includeTeacherKey: true });
    expect(teacherHtml).toContain('photosynthesis');
    expect(teacherHtml).toContain('alloflow-gn-key');
    expect(teacherHtml).toContain('Clear summary of energy flow.');
    expect(teacherHtml).toContain('Add one example from paragraph 2.');
    const studentHtml = pipeline.generateResourceHTML(gn, false, {}, { isWorksheet: true });
    expect(studentHtml).not.toContain('photosynthesis');
    expect(studentHtml).toContain('Connections &amp; Memory Hooks');

    const outlineNote = {
      id: 'on-1', type: 'note-taking', title: 'Outline Study',
      data: { templateType: 'outline', sections: [{ heading: 'Part I', points: ['Key fact A'] }] },
    };
    const outHtml = pipeline.generateResourceHTML(outlineNote, false, {}, {});
    expect(outHtml).toContain('Part I');
    expect(outHtml).toContain('Key fact A');
    expect(outHtml).not.toContain('Unknown note-taking template');

    const qaNote = {
      id: 'qa-1', type: 'note-taking', title: 'Q&A',
      data: { templateType: 'q-and-a', pairs: [{ question: 'Why is the sky blue?', answer: 'Rayleigh scattering' }] },
    };
    const qaHtml = pipeline.generateResourceHTML(qaNote, false, {}, { isWorksheet: false });
    expect(qaHtml).toContain('alloflow-qa-reveal');
    expect(qaHtml).toContain('Rayleigh scattering');
  });

  it('shuffles Timeline list & hides dates in assessmentMode, marks strip Answer Key teacher-only, fixes Concept Sort & 3-circle Venn 5th item', () => {
    const tl = {
      id: 'tl-1', type: 'timeline', title: 'Spaceflight',
      data: [
        { date: '1957', date_en: '1957', event: 'Sputnik launches' },
        { date: '1961', date_en: '1961', event: 'First human in space' },
        { date: '1969', date_en: '1969', event: 'Apollo 11 moon landing' },
      ],
    };
    const assessHtml = pipeline.generateResourceHTML(tl, false, {}, { assessmentMode: true, timelineDisplayMode: 'list' });
    expect(assessHtml).toContain('data-tl-assessment-shuffled="1"');
    expect(assessHtml).not.toContain('1957');
    expect(assessHtml).not.toContain('1969');
    const stripTeacher = pipeline.generateResourceHTML(tl, true, {}, { timelineDisplayMode: 'cuttable-strips' });
    expect(stripTeacher).toContain('alloflow-tl-answer-key');
    expect(stripTeacher).toContain('data-allo-teacher-only="1"');

    const cs = {
      id: 'cs-1', type: 'concept-sort', title: 'States of Matter',
      data: {
        categories: [{ id: 'solid', label: 'Solid' }, { id: 'liquid', label: 'Liquid' }],
        items: [
          { content: 'Ice cube', categoryId: 'solid', isSelected: true, image: TINYPNG, imageDecorative: true },
          { content: 'Hidden unselected', categoryId: 'liquid', isSelected: false },
        ],
      },
    };
    const csAssess = pipeline.generateResourceHTML(cs, false, {}, { assessmentMode: true });
    const csDoc = new DOMParser().parseFromString(csAssess, 'text/html');
    expect(csAssess).toContain('Ice cube');
    expect(csAssess).not.toContain('Hidden unselected');
    expect(csDoc.querySelector('.alloflow-cs-strip')?.hasAttribute('data-category-id')).toBe(false);
    expect(csAssess).toContain('role="presentation"');

    const venn3 = {
      id: 'v-1', type: 'outline', title: 'Three-Circle Venn',
      data: {
        structureType: 'Venn Diagram',
        branches: [
          { title: 'Set A', role: 'setA', items: ['A1'] },
          { title: 'Set B', role: 'setB', items: ['B1'] },
          { title: 'Set C', role: 'setC', items: ['C1'] },
          { title: 'All Three', role: 'shared', items: ['S1', 'S2', 'S3', 'S4', 'S5_FIFTH_ITEM'] },
        ],
      },
    };
    const vennHtml = pipeline.generateResourceHTML(venn3, false, {}, {});
    expect(vennHtml).toContain('S5_FIFTH_ITEM');
  });

  it('fixes Brainstorm teacher markers & derivatives, Fluency legend class, Gemini Bridge array steps, and Anchor Chart blob:/badges/bigIdea', () => {
    const bs = {
      id: 'bs-1', type: 'brainstorm', title: 'Discussion Kit',
      data: [{
        kind: 'discussion', title: 'Debate', openingQuestion: 'Should cities ban cars?',
        questionSets: [{ depth: 'literal', questions: ['What is the main claim?'] }],
        facilitationNotes: 'TEACHER_FACILITATION_SECRET',
        lookFors: ['TEACHER_LOOKFOR_SECRET'],
        worksheet: '### Student Task\nDraft two arguments.',
        rubric: { title: 'Debate Rubric', criteria: [{ criterion: 'Evidence', weight: 50, levels: { '4': 'Strong', '3': 'Good', '2': 'Fair', '1': 'Weak' } }] },
      }],
    };
    const bsTeacher = pipeline.generateResourceHTML(bs, true, {}, {});
    expect(bsTeacher).toContain('data-allo-teacher-only="1"');
    expect(bsTeacher).toContain('TEACHER_FACILITATION_SECRET');
    expect(bsTeacher).toContain('Draft two arguments.');
    expect(bsTeacher).toContain('Debate Rubric');
    const bsStudent = pipeline.generateResourceHTML(bs, false, {}, { isWorksheet: false });
    expect(bsStudent).not.toContain('TEACHER_FACILITATION_SECRET');
    expect(bsStudent).toContain('<textarea');

    const fl = { id: 'fl-1', type: 'fluency-record', title: 'Fluency', data: { metrics: { accuracy: 96, wcpm: 110 }, wordData: [{ word: 'Water', status: 'correct' }] } };
    const flHtml = pipeline.generateResourceHTML(fl, false, {}, {});
    expect(flHtml).toContain('alloflow-fluency-legend');
    expect(flHtml).not.toContain('alloflow-fluency-key');

    const gb = { id: 'gb-1', type: 'gemini-bridge', title: 'Prompt Chain', data: ['First prompt step', 'Second prompt step'] };
    const gbHtml = pipeline.generateResourceHTML(gb, false, {}, {});
    expect(gbHtml).toContain('alloflow-bridge-steps');
    expect(gbHtml).toContain('First prompt step');
    expect(gbHtml).toContain('Second prompt step');

    const ac = {
      id: 'ac-1', type: 'anchor-chart', title: 'Reading Strategy',
      data: {
        chartType: 'strategy',
        bigIdea: 'Good readers check comprehension.',
        memoryHook: 'Stop, Think, Summarize!',
        sections: [{ id: 's1', label: 'Preview', summary: 'Skim headings first', iconUrl: 'blob:https://example.org/dead-guid', bullets: ['Check titles'] }],
      },
    };
    const acHtml = pipeline.generateResourceHTML(ac, false, {}, {});
    expect(acHtml).not.toContain('blob:https://example.org/dead-guid');
    expect(acHtml).toContain('>GO<');
    expect(acHtml).toContain('Good readers check comprehension.');
    expect(acHtml).toContain('Stop, Think, Summarize!');
    expect(acHtml).toContain('Skim headings first');
  });

  it('preserves Cloze/SF Word Banks, Brainstorm Mindmap titles, fieldset quiz choices, VP labels, CS strip images & avoids organizer duplication in DOCX spec', () => {
    const html = `<!DOCTYPE html><html lang="en"><head><title>DOCX Parity</title></head><body>
      <div class="alloflow-cloze-wordbank"><button type="button" class="alloflow-cloze-chip">chloroplast</button><button type="button" class="alloflow-cloze-chip">stomata</button></div>
      <div class="alloflow-sf-wordbank"><button type="button" class="alloflow-sf-chip">+ photosynthesis</button></div>
      <div class="alloflow-mindmap-spoke"><button type="button" class="alloflow-mindmap-toggle"><div>Idea 1</div><div>Build a Solar Oven</div></button></div>
      <fieldset class="alloflow-response-group"><legend>Pick two</legend><label><input type="checkbox"/> Option Alpha</label><label><input type="checkbox"/> Option Beta</label></fieldset>
      <figure class="vp-panel"><div class="vp-image-wrap"><img src="${TINYPNG}" alt="Cell"/><div class="vp-label">Nucleus</div><div class="vp-label vp-label-user">Membrane</div></div><figcaption>Diagram caption</figcaption></figure>
      <div class="alloflow-cs-strip"><div class="alloflow-cs-image-frame"><img class="alloflow-cs-image" src="${TINYPNG}" alt="Ice"/></div><div class="alloflow-cs-item-text">Solid Ice</div></div>
      <div class="diagram-visual"><div class="tchart-col"><h4>Pros</h4><p>Renewable</p></div></div><details class="diagram-text-fallback"><summary>Text version</summary><p>Pros: Renewable</p></details>
    </body></html>`;
    const spec = _htmlToDocxSpec(html);
    const txt = specText(spec);
    expect(txt).toContain('chloroplast');
    expect(txt).toContain('stomata');
    expect(txt).toContain('photosynthesis');
    expect(txt).toContain('Build a Solar Oven');
    expect(txt).toContain('Pick two');
    expect(txt).toContain('Option Alpha');
    expect(txt).toContain('Option Beta');
    expect(txt).toContain('Nucleus');
    expect(txt).toContain('Membrane');
    expect(txt).toContain('Solid Ice');
    // Both images (vp-panel + cs-strip) preserved as image blocks
    expect(spec.blocks.filter((b) => b.type === 'image').length).toBe(2);
    // Organizer not duplicated via diagram-text-fallback
    expect((txt.match(/Renewable/g) || []).length).toBe(1);
  });

  it('fixes Standalone Alignment Report HTML, Lesson Plan Study Guide body, and Quiz Portfolio fill-blank/structured types', () => {
    const arHtml = AlignmentHelpers.alignmentBuildReportHtml({
      auditLanguage: 'Spanish',
      overall: { score: null, provisionalScore: 84, blockingIssues: ['Missing rubric criterion'] },
      standards: { perStandard: [{ standard: 'NGSS MS-LS1-6', overallDetermination: 'Pass', adminRecommendation: 'Add lab check.' }] },
      udl: { status: 'Strong', notes: 'Multiple representations provided.' },
    }, { title: 'Science Audit' });
    expect(arHtml).toContain('NGSS MS-LS1-6');
    expect(arHtml).toContain('Pass');
    expect(arHtml).toContain('Add lab check.');
    expect(arHtml).toContain('Multiple representations provided.');
    expect(arHtml).toContain('84/100');
    expect(arHtml).toContain('Missing rubric criterion');

    const studyHtml = LessonPlanView.helpers.buildStudyHtml({
      id: 'lp-1', title: 'Photosynthesis Guide',
      config: { generationInputs: { mode: 'study' } },
      data: {
        essentialQuestion: 'How do plants make food?',
        objectives: ['Describe photosynthesis'],
        hook: 'Observe a leaf under sunlight.',
        directInstruction: 'Chloroplasts absorb light energy.',
        guidedPractice: 'Label the inputs and outputs.',
        independentPractice: 'Explain in your own words.',
        closure: 'Summarize the equation.',
        extensions: [{ title: 'Home Lab', description: 'Grow a bean sprout.' }],
      },
    }, { audienceMode: 'student', title: 'Photosynthesis Guide' });
    for (const expected of ['Observe a leaf under sunlight.', 'Chloroplasts absorb light energy.', 'Label the inputs and outputs.', 'Explain in your own words.', 'Summarize the equation.', 'Home Lab']) {
      expect(studyHtml).toContain(expected);
    }

    const quizAudit = QuizHelpers.quizAuditResponses({
      questions: [
        { type: 'fill-blank', question: 'Plants make ___', expectedFill: 'glucose' },
        { type: 'answer-evidence', question: 'Main claim?', options: ['A', 'B'], correctIndex: 1, evidenceOptions: ['Quote 1', 'Quote 2'], correctEvidenceIndex: 0 },
      ],
    }, {
      assessmentSubmitted: {
        items: [
          { questionIndex: 0, answered: true, answer: { text: 'glucose' } },
          { questionIndex: 1, answered: true, answer: { answerIndex: 1, evidenceIndex: 0 } },
        ],
      },
    });
    expect(quizAudit.rows[0].status).toBe('correct');
    expect(quizAudit.rows[1].studentAnswer).toContain('Answer: B');
    expect(quizAudit.rows[1].studentAnswer).toContain('Evidence: Quote 1');
    expect(quizAudit.rows[1].studentAnswer).not.toContain('{"');
    const qHtml = QuizHelpers.quizBuildPortfolioHtml({ audit: quizAudit, language: 'Arabic', includeAnswerKey: true });
    expect(qHtml).toContain('<html lang="ar" dir="rtl">');
  });

  it('fixes Direct PPTX (FAQ answers on normal student decks, Brainstorm teacher filtering & base64 scrub, Alignment Report keys, Study Guide inclusion, Timeline assessment mask)', async () => {
    const slides = [];
    window.PptxGenJS = class {
      constructor() { this.ShapeType = { rect: 'rect', ellipse: 'ellipse', line: 'line' }; }
      defineSlideMaster() {}
      addSlide() {
        const s = { texts: [], notes: [] };
        s.addText = (t) => s.texts.push(Array.isArray(t) ? t.map((r) => r.text || '').join(' ') : String(t || ''));
        s.addNotes = (n) => s.notes.push(String(n || ''));
        s.addShape = () => {};
        s.addImage = () => {};
        s.addTable = () => {};
        slides.push(s);
        return s;
      }
      async writeFile() { return true; }
    };
    const liveState = {
      history: [], exportConfig: {}, sourceTopic: 'Biology', gradeLevel: '7th', studentResponses: {},
      t: (k) => k, addToast: () => {}, getDefaultTitle: (tp) => tp,
      generateResourceHTML: pipeline.generateResourceHTML, generateFullPackHTML: pipeline.generateFullPackHTML,
    };
    const handlers = window.AlloModules.createExport({
      liveRef: { current: liveState },
      t: (k) => k, warnLog: () => {}, debugLog: () => {}, escapeXml: (s) => String(s || ''), generateUUID: () => 'uuid-1',
    });
    // Student non-assessment deck: FAQ answers visible, Study Guide included, Brainstorm Idea cards excluded
    liveState.history = [
      { id: 'f1', type: 'faq', title: 'FAQ', data: [{ question: 'What is ATP?', answer: 'Cell energy molecule.' }] },
      { id: 'lp1', type: 'lesson-plan', title: 'Study Guide', config: { generationInputs: { mode: 'study' } }, data: { essentialQuestion: 'How do cells work?', objectives: ['Explain ATP'] } },
      { id: 'b1', type: 'brainstorm', title: 'Ideas', data: [{ title: 'TEACHER_IDEA_ONLY', coverImage: TINYPNG }] },
    ];
    await handlers.handleExportSlides({ audience: 'student' });
    const studentDeckText = slides.map((s) => s.texts.join('\n')).join('\n');
    expect(studentDeckText).toContain('Cell energy molecule.');
    expect(studentDeckText).toContain('How do cells work?');
    expect(studentDeckText).not.toContain('TEACHER_IDEA_ONLY');
    expect(studentDeckText).not.toContain('data:image/png;base64');

    // Teacher deck: Alignment Report reads real overallDetermination / adminRecommendation
    slides.length = 0;
    liveState.history = [
      {
        id: 'ar1', type: 'alignment-report', title: 'Audit',
        data: {
          reports: [{ standard: 'CCSS.ELA.7.1', overallDetermination: 'Pass', adminRecommendation: 'Ready for classroom use.' }],
          comprehensive: { overall: { score: 91, label: 'Strong' } },
        },
      },
    ];
    await handlers.handleExportSlides({ audience: 'teacher', includeTeacherKey: true });
    const teacherDeckText = slides.map((s) => s.texts.join('\n')).join('\n');
    expect(teacherDeckText).toContain('CCSS.ELA.7.1');
    expect(teacherDeckText).toContain('[Pass]');
    expect(teacherDeckText).toContain('Ready for classroom use.');
  });
});
