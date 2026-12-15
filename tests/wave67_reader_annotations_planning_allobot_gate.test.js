import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const React = require('../desktop/web-app/node_modules/react');
const { createRoot } = require('../desktop/web-app/node_modules/react-dom/client');
const { act } = React;

const mounted = [];
function mount(el) {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  mounted.push({ root, container });
  act(() => root.render(el));
  return container;
}

beforeAll(() => {
  global.React = window.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  window.AlloModules = window.AlloModules || {};
  window.AlloIcons = window.AlloIcons || new Proxy({}, { get: () => () => null });
  const t = (k, opts) => (opts && opts.defaultValue) || k;
  window.AlloLanguageContext = React.createContext({ t });
  window.__alloT = t;
  window.__alloShared = window.__alloShared || {};
  loadAlloModule('word_timing_module.js');
  loadAlloModule('immersive_reader_module.js');
  loadAlloModule('annotation_suite_module.js');
  loadAlloModule('view_lesson_plan_module.js');
  loadAlloModule('view_alignment_report_module.js');
  loadAlloModule('view_lesson_teaching_script_module.js');
  loadAlloModule('generation_helpers_module.js');
});

afterEach(async () => {
  vi.restoreAllMocks();
  delete window.__alloShared.SafetyContentChecker;
  delete window.SafetyContentChecker;
  while (mounted.length) {
    const { root, container } = mounted.pop();
    await act(async () => root.unmount());
    container.remove();
  }
});

describe('Wave 67A: Immersive Reader & WordTiming CJK/Thai Karaoke + Combining-Mark (\\p{M}) Safety', () => {
  it('segments Chinese and Thai sentences into multiple word tokens in WordTiming while keeping English identical', () => {
    const WT = window.AlloModules.WordTiming;
    const en = WT.tokenWeights('Hello, world. Done');
    expect(en.parts).toEqual(['Hello,', ' ', 'world.', ' ', 'Done']);
    expect(en.weights).toEqual([6, 4, 6, 6, 4]);
    expect(en.totalWeight).toBe(26);

    const zh = WT.tokenWeights('今天天气很好，我们去公园散步。');
    expect(zh.parts.length).toBeGreaterThanOrEqual(4);
    expect(zh.parts.join('')).toBe('今天天气很好，我们去公园散步。');
    // Punctuated Chinese clause token carries pause bonus > character length
    const commaPartIdx = zh.parts.findIndex(p => p.includes('，'));
    expect(commaPartIdx).toBeGreaterThanOrEqual(0);
    expect(zh.weights[commaPartIdx]).toBeGreaterThan(zh.parts[commaPartIdx].length);

    const th = WT.tokenWeights('สวัสดีครับวันนี้เรียนเรื่องน้ำ');
    expect(th.parts.length).toBeGreaterThanOrEqual(3);
    expect(th.parts.join('')).toBe('สวัสดีครับวันนี้เรียนเรื่องน้ำ');
  });

  it('preserves NFD combining marks and skips mid-word bionic splitting for Arabic & Devanagari in ImmersiveWord', () => {
    const { ImmersiveWord } = window.AlloModules;
    expect(ImmersiveWord).toBeTruthy();

    // NFD decomposed accented word: "e\u0301le\u0301phant" (combining acute must stay glued to its base letter)
    const nfdWord = 'e\u0301le\u0301phant';
    const splitSpy = vi.fn(() => ['e\u0301', 'le\u0301', 'phant']);
    const prevSplit = window.__alloSplitSyllables;
    window.__alloSplitSyllables = splitSpy;
    try {
      const c1 = mount(React.createElement(ImmersiveWord, {
        wordData: { text: nfdWord },
        settings: { bionic: true, language: 'French' },
        isActive: false,
        onClick: vi.fn(),
      }));
      const boldEl = c1.querySelector('b');
      const restEl = c1.querySelector('[data-allo-bionic-word="1"] > span');
      expect(boldEl).toBeTruthy();
      expect(restEl).toBeTruthy();
      // Neither piece may start with a lone combining mark!
      expect(/^\p{M}/u.test(restEl.textContent)).toBe(false);
      expect(boldEl.textContent + restEl.textContent).toBe(nfdWord);

      // Syllable splitter receives the full word including combining marks (not truncated at first \p{M})
      mount(React.createElement(ImmersiveWord, {
        wordData: { text: nfdWord },
        settings: { showSyllables: true, language: 'French' },
        isActive: false,
        onClick: vi.fn(),
      }));
      expect(splitSpy).toHaveBeenCalledWith(nfdWord, 'French');
    } finally {
      if (prevSplit) window.__alloSplitSyllables = prevSplit;
      else delete window.__alloSplitSyllables;
    }

    // Arabic & Devanagari must NOT be split mid-word across <b>/<span>
    for (const complexWord of ['الْكِتَابُ', 'विद्यालय']) {
      const c2 = mount(React.createElement(ImmersiveWord, {
        wordData: { text: complexWord },
        settings: { bionic: true },
        isActive: false,
        onClick: vi.fn(),
      }));
      expect(c2.querySelector('[data-allo-bionic-word="1"]')).toBeNull();
      expect(c2.textContent).toContain(complexWord);
    }
  });

  it('splits CJK sentences cleanly in KaraokeReaderOverlay fallback when KaraokeAudioStore is absent', () => {
    const prevStore = window.AlloModules.KaraokeAudioStore;
    delete window.AlloModules.KaraokeAudioStore;
    try {
      const { KaraokeReaderOverlay } = window.AlloModules;
      const c = mount(React.createElement(KaraokeReaderOverlay, {
        isOpen: true,
        text: '太阳加热地表水。水蒸气上升并凝结成云！雨水再次落回地面。',
        language: 'Chinese',
        onClose: vi.fn(),
      }));
      const sentenceNodes = c.querySelectorAll('[data-karaoke-sentence]');
      expect(sentenceNodes.length).toBe(3);
    } finally {
      if (prevStore) window.AlloModules.KaraokeAudioStore = prevStore;
    }
  });
});

describe('Wave 67B: Annotations Persistence, Teacher Eraser & Sticky-Note Crisis Screening', () => {
  it('screens student sticky notes for crisis disclosures and calls onSafetyFlag without flagging teacher notes', () => {
    const { Overlay } = window.AlloModules.AnnotationSuite;
    const onSafetyFlag = vi.fn();
    window.__alloShared.SafetyContentChecker = {
      check: (txt) => /hurt myself/i.test(txt) ? [{ category: 'self_harm', severity: 'critical', match: 'hurt myself' }] : [],
    };
    const stuNote = { id: 'n1', kind: 'note', author: 'student', x: 50, y: 50, color: 'yellow', content: '' };
    const c = mount(React.createElement(Overlay, {
      annotations: [stuNote],
      mode: '',
      isTeacher: false,
      onNoteChange: vi.fn(),
      onSafetyFlag,
    }));
    const ta = c.querySelector('textarea');
    expect(ta).toBeTruthy();
    act(() => {
      const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set;
      setter.call(ta, 'I feel hopeless and want to hurt myself');
      ta.dispatchEvent(new Event('input', { bubbles: true }));
    });
    expect(c.querySelector('[data-allo-note-safety-notice="true"]')?.textContent).toContain('988');
    expect(onSafetyFlag).toHaveBeenCalledTimes(1);

    // Teacher note does not trigger student crisis notice
    const teacherNote = { id: 'n2', kind: 'note', author: 'teacher', x: 50, y: 50, color: 'yellow', content: '' };
    const teacherSafety = vi.fn();
    const cTeacher = mount(React.createElement(Overlay, {
      annotations: [teacherNote],
      mode: '',
      isTeacher: true,
      onNoteChange: vi.fn(),
      onSafetyFlag: teacherSafety,
    }));
    const taT = cTeacher.querySelector('textarea');
    if (taT) {
      act(() => {
        const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set;
        setter.call(taT, 'Discuss safety unit: self-harm prevention — hurt myself example');
        taT.dispatchEvent(new Event('input', { bubbles: true }));
      });
    } else {
      const collapsedBtn = cTeacher.querySelector('[role="button"]');
      if (collapsedBtn) act(() => collapsedBtn.click());
      const taT2 = cTeacher.querySelector('textarea');
      expect(taT2).toBeTruthy();
      act(() => {
        const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set;
        setter.call(taT2, 'Discuss safety unit: self-harm prevention — hurt myself example');
        taT2.dispatchEvent(new Event('input', { bubbles: true }));
      });
    }
    expect(cTeacher.querySelector('[data-allo-note-safety-notice="true"]')).toBeNull();
    expect(teacherSafety).not.toHaveBeenCalled();
  });

  it('allows teacher eraser to erase teacher annotations when isTeacher=true and bounds student serialization', () => {
    const { DrawingCapture, serializeForStudentPersistence } = window.AlloModules.AnnotationSuite;
    const onErase = vi.fn();
    const teacherStroke = { id: 'd1', kind: 'draw', author: 'teacher', shape: 'free', color: 'red', width: 4, points: [{ x: 20, y: 20 }, { x: 40, y: 20 }] };
    const c = mount(React.createElement(DrawingCapture, {
      active: true,
      color: 'red',
      width: 4,
      shape: 'erase',
      annotations: [teacherStroke],
      isTeacher: true,
      onCommit: vi.fn(),
      onErase,
    }));
    const surface = c.querySelector('[data-allo-draw-capture="true"]') || c.firstElementChild;
    expect(surface).toBeTruthy();
    surface.getBoundingClientRect = () => ({ left: 0, top: 0, width: 200, height: 200 });
    act(() => {
      surface.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 0, pointerType: 'mouse', clientX: 25, clientY: 20 }));
    });
    expect(onErase).toHaveBeenCalledWith('d1');

    // serializeForStudentPersistence keeps only student annotations, strips huge inline audio, and caps at 60
    const persisted = serializeForStudentPersistence([
      teacherStroke,
      { id: 's1', kind: 'voice', author: 'student', audioBase64: 'A'.repeat(160000) },
      { id: 's2', kind: 'note', author: 'student', content: 'Key claim' },
    ]);
    expect(persisted).toHaveLength(2);
    expect(persisted[0].audioBase64).toBeUndefined();
    expect(persisted[0].audioOmittedForSize).toBe(true);
    expect(persisted[1].content).toBe('Key claim');

    // Verify AlloFlowANTI.txt, App.jsx, and host_handlers_source.jsx wiring
    for (const hostPath of ['AlloFlowANTI.txt', 'desktop/web-app/src/App.jsx']) {
      const src = readFileSync(resolve(process.cwd(), hostPath), 'utf8');
      // 2026-12-12 (cf737513fd): the host no longer mounts DrawingCapture and Overlay itself. It hands the
      // same three values to AnnotationSuite.WorkspaceLayers, which forwards them (checked below).
      const layersAt = src.indexOf('<suite.WorkspaceLayers');
      expect(layersAt, hostPath + ' mounts suite.WorkspaceLayers').toBeGreaterThan(-1);
      const layers = src.slice(layersAt, layersAt + 400);
      expect(layers).toContain('shape={drawShape}');
      expect(layers).toContain('isTeacher={isTeacherMode}');
      expect(layers).toContain('onSafetyFlag={handleAiSafetyFlag}');
      expect(src).toContain('serializeForStudentPersistence');
    }
    const suiteSrc = readFileSync(resolve(process.cwd(), 'annotation_suite_source.jsx'), 'utf8');
    const layersFn = suiteSrc.slice(suiteSrc.indexOf('function WorkspaceLayers({'), suiteSrc.indexOf('window.AlloModules.AnnotationSuite = {'));
    expect(layersFn).toMatch(/<DrawingCapture\b[^>]*\bshape=\{shape\}[\s\S]{0,160}?isTeacher=\{isTeacher\}/);
    expect(layersFn).toMatch(/<Overlay\b[^>]*\bisTeacher=\{isTeacher\}\s+onSafetyFlag=\{onSafetyFlag\}/);
    const handlersSrc = readFileSync(resolve(process.cwd(), 'host_handlers_source.jsx'), 'utf8');
    expect(handlersSrc).toContain('serializeForStudentPersistence');
  });
});

describe('Wave 67C: Lesson Plan Bilingual/RTL, Full Pack venn Parity, Alignment Report & Teaching Script', () => {
  it('preserves BCP-47 bilingual keys in Lesson Plan study guides and exports RTL HTML with logical CSS', () => {
    const src = readFileSync(resolve(process.cwd(), 'view_lesson_plan_source.jsx'), 'utf8');
    const helpers = new Function(
      src.slice(src.indexOf('function projectStudentGuideValue'), src.indexOf('function _lessonPlanHeaderMode'))
      + '\n'
      // A JSX component (LessonPlanTranslations) now sits inside this range; the plain helpers on both sides are kept.
      + src.slice(src.indexOf('function _lessonPlanBilingualText'), src.indexOf('function LessonPlanTranslations('))
      + '\n'
      + src.slice(src.indexOf('function _lessonPlanPlain'), src.indexOf('function _lessonPlanExportPalette'))
      + '\n'
      + src.slice(src.indexOf('function _lessonPlanResolveLangDir'), src.indexOf('const _LESSON_SCRIPT_PHASES'))
      + '\nconst _lessonPlanCriterionText = v => v;'
      + '\nconst _lessonPlanScriptTiming = () => ({ timed: null });'
      + '\nconst _lessonPlanPlannedTiming = () => [];'
      + '\nconst _lessonPlanExportPalette = () => ({ scheme: "light", fg: "#111", bg: "#fff", cardBg: "#fff", border: "#ccc", accent: "#4338ca", title: "#111", heading: "#111", muted: "#555", eqBg: "#eef" });'
      + '\nreturn { projectStudentGuideData, _lessonPlanText, _lessonPlanBilingualText, _lessonPlanSummaryHtml, _lessonPlanStudyHtml };'
    )();

    const projected = helpers.projectStudentGuideData({
      essentialQuestion: { en: 'How do plants make food?', es: '¿Cómo producen alimento las plantas?', teacherScript: 'PRIVATE' },
      objectives: [{ ar: 'وصف عملية البناء الضوئي' }],
    }, 'study');
    expect(projected.essentialQuestion.es).toBe('¿Cómo producen alimento las plantas?');
    expect(projected.essentialQuestion.teacherScript).toBeUndefined();
    expect(projected.objectives[0].ar).toBe('وصف عملية البناء الضوئي');
    expect(helpers._lessonPlanText({ ar: 'مرحبا' })).toBe('مرحبا');
    expect(helpers._lessonPlanText({ en: 'Fraction strips', es: 'Tiras de fracciones' })).toBe('Fraction strips');
    expect(helpers._lessonPlanBilingualText({ en: 'Hello', es: 'Hola' })).toContain('--- ENGLISH TRANSLATION ---');

    const arPlan = {
      title: 'البناء الضوئي',
      config: { language: 'Arabic', generationInputs: { mode: 'study' } },
      data: { essentialQuestion: { ar: 'كيف تصنع النباتات غذاءها؟' }, objectives: [{ ar: 'شرح دور الكلوروفيل' }] },
    };
    const sumHtml = helpers._lessonPlanSummaryHtml(arPlan, { title: 'البناء الضوئي' });
    const studyHtml = helpers._lessonPlanStudyHtml(arPlan, { title: 'البناء الضوئي' });
    expect(sumHtml).toContain('<html lang="ar" dir="rtl">');
    expect(sumHtml).toContain('border-inline-start');
    expect(studyHtml).toContain('<html lang="ar" dir="rtl">');
    expect(studyHtml).toContain('padding-inline-start');
  });

  it('keeps Full Pack plan editor options strictly aligned with GenerationHelpers (no silent-drop venn)', () => {
    const editableTypes = window.AlloModules.GenerationHelpers.getFullPackEditableResourceTypes();
    expect(editableTypes).not.toContain('venn');
    const fullPackSrc = readFileSync(resolve(process.cwd(), 'view_full_pack_run_source.jsx'), 'utf8');
    expect(fullPackSrc).not.toMatch(/concat\(\[[^\]]*'venn'/);
    expect(fullPackSrc).not.toMatch(/fallback\s*=\s*\[[^\]]*'venn'/);
  });

  it('extracts object-shaped Alignment Report recommendations, renders legacy reports[], and prints RTL dir', () => {
    const AlignmentReportView = window.AlloModules.AlignmentReportView;
    const onGeneratePreCheck = vi.fn();
    const written = [];
    vi.spyOn(window, 'open').mockReturnValue({
      opener: window,
      document: { write: (s) => written.push(s), close: vi.fn() },
      focus: vi.fn(),
      print: vi.fn(),
    });

    const c = mount(React.createElement(AlignmentReportView, {
      t: (k) => k,
      onGeneratePreCheck,
      generatedContent: {
        id: 'audit-obj',
        type: 'alignment-report',
        data: {
          comprehensive: {
            reportLanguage: 'Arabic',
            overall: { score: 72, label: 'Needs Attention' },
            udl: {
              status: 'Needs Attention',
              recommendations: [{ text: 'أضف مخططاً بصرياً لتوضيح المراحل' }],
              llmReview: { fixes: [{ fix: 'أضف مسرد مصطلحات ثنائي اللغة' }] },
            },
          },
        },
      },
    }));
    const preCheckBtn = [...c.querySelectorAll('button')].find(b => /Make a pre-check quiz/i.test(b.textContent));
    expect(preCheckBtn).toBeTruthy();
    act(() => preCheckBtn.click());
    expect(onGeneratePreCheck).toHaveBeenCalledTimes(1);
    expect(onGeneratePreCheck.mock.calls[0][0].length).toBeGreaterThanOrEqual(2);

    const printBtn = c.querySelector('[data-alignment-print-report="true"]');
    expect(printBtn).toBeTruthy();
    act(() => printBtn.click());
    expect(written[0]).toContain('dir="rtl"');

    // Legacy saved reports[] without comprehensive must render instead of "Audit details are unavailable"
    const cLegacy = mount(React.createElement(AlignmentReportView, {
      t: (k) => k,
      generatedContent: {
        id: 'audit-legacy',
        type: 'alignment-report',
        data: {
          reports: [{ standard: 'NGSS MS-LS1-6', overallDetermination: 'Pass' }],
        },
      },
    }));
    expect(cLegacy.querySelector('[data-alignment-legacy-reports="true"]')).toBeTruthy();
    expect(cLegacy.textContent).toContain('NGSS MS-LS1-6');
    expect(cLegacy.textContent).not.toContain('Audit details are unavailable');
  });

  it('interpolates Teaching Script ARIA progress tokens, uses BCP-47 utter.lang, exports RTL HTML, and flips RTL teleprompter keys', () => {
    const View = window.AlloModules.LessonTeachingScriptView;
    const spokenUtterances = [];
    const prevSynth = window.speechSynthesis;
    const prevUtter = window.SpeechSynthesisUtterance;
    const prevSpeechPlayer = window.AlloSpeechPlayer;
    delete window.AlloSpeechPlayer;
    window.speechSynthesis = { cancel: vi.fn(), speak: (u) => spokenUtterances.push(u) };
    window.SpeechSynthesisUtterance = function (txt) { this.text = txt; this.lang = ''; };

    try {
      const plan = {
        id: 'plan-rtl-1',
        type: 'lesson-plan',
        title: 'خطة الدرس',
        config: { language: 'Arabic' },
        data: {
          objectives: ['فهم البناء الضوئي'],
          teachingScripts: [{
            id: 'v1',
            title: 'نص التدريس',
            durationMinutes: 15,
            inputSnapshot: { settings: { language: 'Arabic', grade: '6th Grade', subject: 'science' } },
            steps: [
              { id: 's1', title: 'الخطوة الأولى', minutes: 5, teacherSays: 'مرحباً بكم في درس البناء الضوئي اليوم سنستكشف كيف تحول النباتات ضوء الشمس إلى طاقة.', studentDoes: 'يستمع الطلاب', checkQuestion: 'ما مصدر الطاقة؟', possibleResponse: 'ضوء الشمس', ifStruggling: 'استخدم الرسم', ifReady: 'قارن بالتنفس' },
              { id: 's2', title: 'الخطوة الثانية', minutes: 10, teacherSays: 'الآن ننظر إلى البلاستيدات الخضراء داخل أوراق النباتات ونفسر دور الكلوروفيل في امتصاص الضوء.', studentDoes: 'يلاحظ الرسم', checkQuestion: 'أين يحدث التفاعل؟', possibleResponse: 'في البلاستيدات', ifStruggling: 'أشر للورقة', ifReady: 'اربط بالمعادلة' },
            ],
          }],
        },
      };

      // Verify RTL HTML export
      const html = View.helpers.buildScriptHtml(plan.data.teachingScripts[0], { title: plan.title });
      expect(html).toContain('<html lang="ar" dir="rtl">');
      expect(html).toContain('<article class="step" dir="auto">');

      const c = mount(React.createElement(View, {
        isTeacherMode: true,
        isParentMode: false,
        isIndependentMode: false,
        generatedContent: plan,
        defaultSettings: { language: 'Arabic' },
        t: (k) => k,
      }));
      // Expand the Teaching Script panel
      const expandBtn = [...c.querySelectorAll('button')].find(b => b.getAttribute('aria-expanded') === 'false');
      if (expandBtn) act(() => expandBtn.click());

      const deliveryProgress = c.querySelector('[data-script-delivery-progress="true"]');
      expect(deliveryProgress).toBeTruthy();
      const deliveryValueText = deliveryProgress.getAttribute('aria-valuetext');
      expect(deliveryValueText).toContain('0 of 2 steps delivered');
      expect(deliveryValueText).not.toContain('{done}');
      expect(deliveryValueText).not.toContain('{minutes}');

      // Rehearse step -> utter.lang MUST be BCP-47 'ar', not 'Arabic'
      const rehearseBtn = c.querySelector('[data-script-step-listen="0"]');
      expect(rehearseBtn).toBeTruthy();
      act(() => rehearseBtn.click());
      expect(spokenUtterances.length).toBe(1);
      expect(spokenUtterances[0].lang).toBe('ar');

      // Open Spoken directions teleprompter -> check interpolated ARIA & RTL ArrowLeft advancing to step 2
      const spokenBtn = [...c.querySelectorAll('button')].find(b => /Spoken directions|Teleprompter/i.test(b.textContent));
      expect(spokenBtn).toBeTruthy();
      act(() => spokenBtn.click());
      const dialog = c.querySelector('[data-spoken-directions]');
      expect(dialog).toBeTruthy();
      const stepBar = dialog.querySelector('[data-spoken-step-progress="true"]');
      expect(stepBar.getAttribute('aria-valuetext')).toBe('Step 1 of 2 (50%)');
      expect(stepBar.getAttribute('aria-valuetext')).not.toContain('{current}');

      // In RTL Arabic teleprompter, ArrowLeft advances from step 1 -> step 2!
      act(() => {
        dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
      });
      expect(dialog.querySelector('[data-spoken-step-progress="true"]').getAttribute('aria-valuenow')).toBe('2');
    } finally {
      window.speechSynthesis = prevSynth;
      window.SpeechSynthesisUtterance = prevUtter;
      if (prevSpeechPlayer) window.AlloSpeechPlayer = prevSpeechPlayer;
    }
  });
});

describe('Wave 67D: AlloBot Role-Mode Routing & generatedContent Prop Parity', () => {
  it('wires isIndependentMode & generatedContent from host and blocks educator tips for Parents & Independent learners', () => {
    for (const hostPath of ['AlloFlowANTI.txt', 'desktop/web-app/src/App.jsx']) {
      const hostSrc = readFileSync(resolve(process.cwd(), hostPath), 'utf8');
      expect(hostSrc).toContain('generatedContent={generatedContent}');
      expect(hostSrc).toContain('isIndependentMode={isIndependentMode}');
      expect(hostSrc).toContain('isStudentMode={!isTeacherMode && !isParentMode && !isIndependentMode}');
      expect(hostSrc).toContain('isEducatorMode={isTeacherMode}');
    }
    const botSrc = readFileSync(resolve(process.cwd(), 'allobot_source.jsx'), 'utf8');
    expect(botSrc).toContain('generatedContent = null, isParentMode = false, isStudentMode = false, isIndependentMode = false, isEducatorMode = false');
    expect(botSrc).toContain('} else if (isIndependentMode) {');
    expect(botSrc).toContain('} else if (isEducatorMode && !isParentMode) {');
    expect(botSrc).toContain('} else if (envIndependent) {');
    expect(botSrc).toContain('} else if (envEducator && !envParent) {');
    expect(botSrc).not.toContain("typeof generatedContent !== 'undefined'");
  });
});
