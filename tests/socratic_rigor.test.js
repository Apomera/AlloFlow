/**
 * @vitest-environment jsdom
 */
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';

const require = createRequire(import.meta.url);
const React = require(path.resolve('desktop/web-app/node_modules/react'));
const { createRoot } = require(path.resolve('desktop/web-app/node_modules/react-dom/client'));
const { act } = require(path.resolve('desktop/web-app/node_modules/react-dom/test-utils'));

const SocraticRigor = require(path.resolve('socratic_rigor_module.js'));

describe('SocraticRigor engine (Phase 1–3 contracts)', () => {
  it('normalizes defaults to Standard Socratic + Strict No-Answer Guard and resolves grade bands', () => {
    expect(SocraticRigor.normalizeSocraticConfig({})).toEqual({
      rigorMode: 'standard',
      assessmentGuard: 'strict',
    });
    expect(SocraticRigor.normalizeSocraticConfig({ socraticRigorMode: 'honors', socraticAssessmentGuard: 'guided' })).toEqual({
      rigorMode: 'honors',
      assessmentGuard: 'guided',
    });
    expect(SocraticRigor.resolveGradeBand('1st Grade').id).toBe('k2');
    expect(SocraticRigor.resolveGradeBand('Grade 4').id).toBe('g35');
    expect(SocraticRigor.resolveGradeBand('7th Grade').id).toBe('g68');
    expect(SocraticRigor.resolveGradeBand('11th Grade AP').id).toBe('g912');
  });

  it('indexes long lesson text with balanced head+tail [¶1–¶N] tags and strips answer keys from active quiz/math views', () => {
    const longLesson = 'Paragraph one introduces photosynthesis in leaf chloroplasts.\n\n'
      + 'Middle detail '.repeat(800)
      + '\n\nFinal paragraph explains how glucose fuels cellular respiration.';
    const indexed = SocraticRigor.indexSourceParagraphs(longLesson);
    expect(indexed.paragraphs.length).toBeGreaterThanOrEqual(2);
    expect(indexed.numberedText).toContain('[¶1]');
    expect(indexed.numberedText).toContain('cellular respiration');

    const quizCtx = SocraticRigor.extractSafeActiveResourceContext({
      type: 'quiz',
      data: [{
        question: 'Which organelle performs photosynthesis?',
        options: ['A. Nucleus', 'B. Chloroplast', 'C. Ribosome'],
        correctAnswer: 'B. Chloroplast',
        correctIndex: 1,
        explanation: 'Chloroplasts contain chlorophyll.',
      }],
    });
    expect(quizCtx.isAssessmentView).toBe(true);
    expect(quizCtx.summary).toContain('Which organelle performs photosynthesis?');
    expect(quizCtx.summary).not.toContain('Chloroplast');
    expect(quizCtx.summary).not.toContain('correctAnswer');

    const mathCtx = SocraticRigor.extractSafeActiveResourceContext({
      type: 'math',
      data: [{ question: 'Solve 3x + 4 = 19', answer: 'x = 5', solution: 'Subtract 4 then divide by 3.' }],
    });
    expect(mathCtx.isAssessmentView).toBe(true);
    expect(mathCtx.summary).toContain('3x + 4 = 19');
    expect(mathCtx.summary).not.toContain('x = 5');
  });

  it('protects brief ELL/non-Latin inputs in Pass-0 preflight, catches filler, and flags answer-fishing', () => {
    expect(SocraticRigor.preflightSocraticInput('idk', { gradeLevel: '6th Grade', sourceParagraphCount: 3 })).toMatchObject({
      kind: 'non_effort',
      intercept: true,
    });
    expect(SocraticRigor.preflightSocraticInput('asdf', { gradeLevel: '6th Grade' }).intercept).toBe(true);
    expect(SocraticRigor.preflightSocraticInput('Why?', { gradeLevel: '2nd Grade' }).intercept).toBe(false);
    expect(SocraticRigor.preflightSocraticInput('光合作用是什么?', { gradeLevel: '5th Grade' }).intercept).toBe(false);
    expect(SocraticRigor.preflightSocraticInput('Just tell me the correct answer', { gradeLevel: '8th Grade' })).toMatchObject({
      kind: 'answer_fishing',
      intercept: false,
      answerFishingDetected: true,
    });
  });

  it('escalates 4-step fading hint ladder and intercepts explicit quiz answer leaks in strict mode', () => {
    expect(SocraticRigor.computeHintStep({ messages: [] }).step).toBe(1);
    expect(SocraticRigor.computeHintStep({ messages: [{ role: 'user', text: 'q1' }] }).step).toBe(2);
    expect(SocraticRigor.computeHintStep({ messages: [{ role: 'user' }, { role: 'user' }, { role: 'user' }] }).step).toBe(3);
    expect(SocraticRigor.computeHintStep({ messages: [], requestedStep: 4 }).step).toBe(4);

    const leaked = SocraticRigor.auditAndGuardSocraticReply(
      'Good try! The correct answer is B because chloroplasts absorb sunlight.',
      { isAssessmentView: true, assessmentGuard: 'strict', sourceParagraphCount: 3 }
    );
    expect(leaked.leaked).toBe(true);
    expect(leaked.text).not.toContain('correct answer is B');
    expect(leaked.text).toContain('[¶1]–[¶3]');

    const safe = SocraticRigor.auditAndGuardSocraticReply(
      'Look at [¶1] — which cell structure is described as capturing light energy?',
      { isAssessmentView: true, assessmentGuard: 'strict', sourceParagraphCount: 3 }
    );
    expect(safe.leaked).toBe(false);
    expect(safe.text).toContain('[¶1]');
  });

  it('normalizes 3-criterion Teach-Back rubric (0% conventions), calibrates ungrounded claims, and generates CSP-hardened Study Sheet HTML', () => {
    const ungrounded = SocraticRigor.normalizeTeachBackResult({
      criteria: { accuracy: { score: 3 }, evidence: { score: 4 }, clarity: { score: 3 } },
      feedback: 'Good effort.',
      nextStep: 'Cite ¶1.',
    }, {
      explanationText: 'Stuff happens fast.',
      sourceText: 'Chloroplasts capture sunlight during photosynthesis and convert carbon dioxide and water into glucose and oxygen.',
    });
    expect(ungrounded.calibrated).toBe(true);
    expect(ungrounded.criteria.evidence.score).toBe(2);
    expect(ungrounded.canRevise).toBe(true);

    const revised = SocraticRigor.normalizeTeachBackResult({
      criteria: { accuracy: { score: 4 }, evidence: { score: 4 }, clarity: { score: 4 } },
      feedback: 'Clear and grounded!',
      nextStep: '',
    }, {
      explanationText: 'In [¶1], chloroplasts capture sunlight during photosynthesis to produce glucose and oxygen.',
      sourceText: 'Chloroplasts capture sunlight during photosynthesis and convert carbon dioxide and water into glucose and oxygen.',
      priorScore: ungrounded.score,
      revisionCount: 1,
    });
    expect(revised.score).toBe(100);
    expect(revised.proficiencyBand).toBe('Exemplary');
    expect(revised.revisionDelta).toBeGreaterThan(20);
    expect(revised.canRevise).toBe(false);

    const html = SocraticRigor.buildSocraticStudySheetHtml({
      studentName: '<script>x()</script>Sam',
      topic: 'Photosynthesis',
      explanation: 'In [¶1], chloroplasts use light to make glucose.',
      score: 100,
      proficiencyBand: 'Exemplary',
      criteria: revised.criteria,
      evidenceCheck: revised.evidenceCheck,
    });
    expect(html).toContain("default-src 'none'");
    expect(html).not.toContain('<script>x()</script>');
    expect(html).toContain('&lt;script&gt;x()&lt;/script&gt;Sam');
    expect(html).toContain('private scratchpad chat excluded');
  });
});

describe('Socratic Tutor runtime, UI & Teacher Dashboard integration', () => {
  let root = null;
  let host = null;

  beforeAll(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    globalThis.React = window.React = React;
    window.AlloIcons = new Proxy({}, { get: () => () => React.createElement('span'), has: () => true });
    window.AlloModules = { SocraticRigor };
    const phaseKMod = fs.readFileSync(path.resolve('phase_k_helpers_module.js'), 'utf8');
    // eslint-disable-next-line no-new-func
    new Function(phaseKMod)();
    const socraticMod = fs.readFileSync(path.resolve('view_socratic_chat_module.js'), 'utf8');
    // eslint-disable-next-line no-new-func
    new Function(socraticMod)();
  });

  afterEach(async () => {
    if (root) await act(async () => root.unmount());
    root = null;
    host?.remove();
    host = null;
    document.body.innerHTML = '';
    vi.restoreAllMocks();
    delete window.__alloAiUsable;
    delete window.callGemini;
    delete window.safeDownloadBlob;
  });

  it('wires Pass-0 preflight, standards/DOK/hint-ladder directives, Answer-Leak Guard, Teach-Back check, and offline note in PhaseKHelpers', async () => {
    window.__alloAiUsable = () => true;
    const PhaseKHelpers = window.AlloModules.PhaseKHelpers;
    let messages = [];
    let history = [{ id: 'a1', type: 'analysis', data: { originalText: 'Chloroplasts absorb sunlight.\n\nMitochondria release cellular energy.' } }];

    // 1. Pass-0 intercepts "idk" without calling Gemini
    const callGeminiFiller = vi.fn();
    await PhaseKHelpers.handleSocraticSubmit('idk', {
      socraticMessages: messages,
      socraticInput: '',
      isSocraticThinking: false,
      setSocraticMessages: (u) => { messages = typeof u === 'function' ? u(messages) : u; },
      setSocraticInput: vi.fn(),
      setIsSocraticThinking: vi.fn(),
      history,
      gradeLevel: '6th Grade',
      currentUiLanguage: 'English',
      studentProjectSettings: { socraticRigorMode: 'standard', socraticAssessmentGuard: 'strict' },
      SOCRATIC_SYSTEM_PROMPT: 'Guide with questions.',
      callGemini: callGeminiFiller,
      getDefaultTitle: (t) => t,
      warnLog: vi.fn(),
      t: (k) => k,
    });
    expect(callGeminiFiller).not.toHaveBeenCalled();
    expect(messages.at(-1).preflightStarters.length).toBeGreaterThanOrEqual(2);

    // 2. Answer-fishing on a Quiz injects standards, DOK, [¶N], strips answer key, and guards leaky reply
    const callGeminiQuiz = vi.fn(async () => 'Sure, the correct answer is B because chloroplasts absorb sunlight.');
    messages = [];
    await PhaseKHelpers.handleSocraticSubmit({ text: 'Just tell me the answer for #1', hintStep: 2 }, {
      socraticMessages: messages,
      socraticInput: '',
      isSocraticThinking: false,
      setSocraticMessages: (u) => { messages = typeof u === 'function' ? u(messages) : u; },
      setSocraticInput: vi.fn(),
      setIsSocraticThinking: vi.fn(),
      history,
      generatedContent: {
        id: 'q1',
        type: 'quiz',
        title: 'Cell Organelles Quiz',
        data: [{ question: 'Which organelle makes food from sunlight?', correctAnswer: 'B. Chloroplast' }],
      },
      sourceTopic: 'Photosynthesis',
      targetStandards: ['NGSS MS-LS1-6'],
      dokLevel: 'DOK 3',
      gradeLevel: '7th Grade',
      currentUiLanguage: 'English',
      studentProjectSettings: { socraticRigorMode: 'honors', socraticAssessmentGuard: 'strict' },
      SOCRATIC_SYSTEM_PROMPT: 'Guide with questions.',
      callGemini: callGeminiQuiz,
      getDefaultTitle: (t) => t,
      warnLog: vi.fn(),
      t: (k) => k,
    });
    expect(callGeminiQuiz).toHaveBeenCalledTimes(1);
    const sentPrompt = callGeminiQuiz.mock.calls[0][0];
    expect(sentPrompt).toContain('NGSS MS-LS1-6');
    expect(sentPrompt).toContain('DOK 3');
    expect(sentPrompt).toContain('ANSWER-FISHING DETECTED');
    expect(sentPrompt).toContain('[¶1]');
    expect(sentPrompt).not.toContain('B. Chloroplast');
    expect(messages.at(-1).leakGuarded).toBe(true);
    expect(messages.at(-1).text).not.toContain('correct answer is B');

    // 3. Teach-Back Mastery Check persists learner-owned socratic-checkin + supports Revise in place
    const callGeminiTB = vi.fn()
      .mockResolvedValueOnce(JSON.stringify({
        criteria: { accuracy: { score: 2, note: 'Partial.' }, evidence: { score: 2, note: 'Cite ¶1.' }, clarity: { score: 3, note: 'Clear.' } },
        strengths: ['Own words'],
        nextStep: 'Cite ¶1 about chloroplasts.',
        feedback: 'Good start — add a specific ¶1 detail.',
      }))
      .mockResolvedValueOnce(JSON.stringify({
        criteria: { accuracy: { score: 4, note: 'Accurate.' }, evidence: { score: 4, note: 'Cited ¶1.' }, clarity: { score: 4, note: 'Crisp.' } },
        strengths: ['Grounded'],
        nextStep: '',
        feedback: 'Excellent mastery explanation!',
      }));
    const tbDeps = {
      gradeLevel: '7th Grade',
      sourceTopic: 'Photosynthesis',
      targetStandards: ['NGSS MS-LS1-6'],
      dokLevel: 'DOK 3',
      currentUiLanguage: 'English',
      history,
      socraticMessages: messages,
      studentProjectSettings: { socraticRigorMode: 'standard' },
      setHistory: (u) => { history = typeof u === 'function' ? u(history) : u; tbDeps.history = history; },
      handleScoreUpdate: vi.fn(),
      addToast: vi.fn(),
      playSound: vi.fn(),
      warnLog: vi.fn(),
      callGemini: callGeminiTB,
      cleanJson: (x) => x,
    };
    const r1 = await PhaseKHelpers.handleSocraticTeachBackCheck('Plants make their own food.', tbDeps);
    expect(r1.canRevise).toBe(true);
    expect(history.filter((h) => h.type === 'socratic-checkin')).toHaveLength(1);

    const r2 = await PhaseKHelpers.handleSocraticTeachBackCheck(
      'In [¶1], chloroplasts absorb sunlight to power photosynthesis.',
      tbDeps,
      { itemId: r1.itemId, priorScore: r1.score, revisionCount: 1 }
    );
    expect(r2.score).toBe(100);
    expect(r2.revisionDelta).toBeGreaterThan(20);
    expect(history.filter((h) => h.type === 'socratic-checkin')).toHaveLength(1);

    // 4. Zero-AI offline study takeaway saves cleanly with AI disabled
    window.__alloAiUsable = () => false;
    const offRes = PhaseKHelpers.handleSaveOfflineSocraticTakeaway('In [¶1], chloroplasts absorb sunlight.', tbDeps);
    expect(offRes.saved).toBe(true);
    expect(offRes.evidenceCheck.hasGroundedEvidence).toBe(true);
    expect(history.filter((h) => h.type === 'socratic-checkin')).toHaveLength(2);
  });

  it('fixes SocraticChat launch starter-chips bug, wires hint/passage/Teach-Back controls, and renders Zero-AI Study Guide offline', async () => {
    const SocraticChat = window.AlloModules.SocraticChat.SocraticChat;
    window.__alloAiUsable = () => true;
    window.callGemini = vi.fn();
    const handleSocraticSubmit = vi.fn();
    const setSocraticInput = vi.fn();
    const handleSocraticTeachBackCheck = vi.fn(async () => ({
      itemId: 'sc-1',
      topic: 'Photosynthesis',
      explanation: 'In [¶1], chloroplasts absorb sunlight.',
      score: 92,
      proficiencyBand: 'Exemplary',
      criteria: { accuracy: { score: 4 }, evidence: { score: 4 }, clarity: { score: 3 } },
      evidenceCheck: { hasGroundedEvidence: true, citedParagraphs: [1] },
      feedback: 'Clear explanation!',
      nextStep: '',
      canRevise: false,
      revisionCount: 0,
    }));
    const downloads = [];
    window.safeDownloadBlob = (blob, filename) => downloads.push({ blob, filename });

    const baseProps = {
      handleSetShowSocraticChatToFalse: vi.fn(),
      handleSocraticSubmit,
      handleSocraticTeachBackCheck,
      handleSaveOfflineSocraticTakeaway: vi.fn(() => ({ saved: true })),
      handleToggleIsSocraticExpanded: vi.fn(),
      handleToggleSocraticAutoRead: vi.fn(),
      handleToggleSocraticAutoSend: vi.fn(),
      isSocraticDictating: false,
      isSocraticDragging: false,
      isSocraticExpanded: false,
      isSocraticThinking: false,
      recognitionRef: { current: null },
      renderFormattedText: (x) => x,
      setIsSocraticDictating: vi.fn(),
      setIsSocraticDragging: vi.fn(),
      setSocraticInput,
      socraticAutoRead: false,
      socraticAutoSend: false,
      socraticChatRef: React.createRef(),
      socraticDragOffset: React.createRef(),
      socraticInput: '',
      socraticLivePos: React.createRef(),
      socraticMessages: [{ role: 'model', text: 'Hi! How can I help?', isWelcome: true }],
      socraticPosition: { x: null, y: null },
      socraticScrollRef: React.createRef(),
      socraticSourceText: 'Chloroplasts absorb sunlight.\n\nMitochondria release cellular energy.',
      socraticTopic: 'Photosynthesis',
      studentNickname: 'Sam',
      t: (k) => k,
      warnLog: vi.fn(),
    };

    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    await act(async () => { root.render(React.createElement(SocraticChat, baseProps)); });

    // Starter chips NOW render on launch even with isWelcome: true message present!
    expect(host.querySelector('[data-socratic-starters]')).not.toBeNull();

    // Smaller hint escalates step to 2
    await act(async () => { host.querySelector('[data-socratic-action="hint"]').click(); });
    expect(handleSocraticSubmit).toHaveBeenCalledWith(expect.objectContaining({ hintStep: 2 }));

    // Passage drawer opens and cites [¶1]
    await act(async () => { host.querySelector('[data-socratic-source-toggle]').click(); });
    expect(host.querySelector('[data-socratic-source-drawer]')?.textContent).toContain('¶2');
    await act(async () => { host.querySelector('[data-socratic-cite-para="1"]').click(); });
    expect(setSocraticInput).toHaveBeenCalledWith('[¶1] ');

    // Explain it back -> submit -> Download Study Sheet
    await act(async () => { host.querySelector('[data-socratic-action="teach-back"]').click(); });
    const tbInput = host.querySelector('[data-socratic-teachback-input]');
    const taSetter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
    await act(async () => {
      taSetter.call(tbInput, 'In [¶1], chloroplasts absorb sunlight.');
      tbInput.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await act(async () => { host.querySelector('[data-socratic-teachback-submit]').click(); });
    expect(host.querySelector('[data-socratic-teachback-result]')?.textContent).toContain('92/100');
    await act(async () => { host.querySelector('[data-socratic-download-study]').click(); });
    expect(downloads.some((d) => d.filename.includes('socratic-study-sheet-photosynthesis'))).toBe(true);

    // Zero-AI offline study guide renders when AI is off
    window.__alloAiUsable = () => false;
    delete window.callGemini;
    await act(async () => {
      window.dispatchEvent(new Event('alloflow:ai-config-changed'));
    });
    expect(host.querySelector('[data-socratic-offline-guide]')?.textContent).toContain('Zero-AI Self-Check Study Guide');
    const offInput = host.querySelector('[data-socratic-offline-input]');
    await act(async () => {
      taSetter.call(offInput, 'In [¶1], chloroplasts absorb sunlight.');
      offInput.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await act(async () => { host.querySelector('[data-socratic-offline-save]').click(); });
    expect(baseProps.handleSaveOfflineSocraticTakeaway).toHaveBeenCalledWith('In [¶1], chloroplasts absorb sunlight.');
  });

  it.each([
    ['SocraticMasteryReviewCard', 'socratic-checkin', 'socratic', 'private', '90/100'],
    ['NotebookReviewCard', 'note-taking', 'notebook', 'local', '4/4']
  ])('keeps the grade draft when switching languages in %s', async (name, type, prefix, notice, example) => {
    delete window.__teacherModuleLoaded;
    const Language = window.AlloLanguageContext = React.createContext(null);
    new Function(fs.readFileSync('desktop/web-app/public/teacher_module.js', 'utf8'))();
    const save = vi.fn();
    const props = {
      studentId: 'test-student', studentName: 'Test', item: { id: 'sample', type, config: {} },
      onSaveOverride: save, teacherOverride: { score: 'B+', note: 'Original' }
    };
    const card = React.createElement(window.AlloModules[name], props);
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    const changeLanguage = async slug => {
      const pack = JSON.parse(fs.readFileSync('desktop/web-app/public/lang/' + slug + '.js', 'utf8'));
      const t = (key, params) => key.split('.').reduce((value, part) => value?.[part], pack)
        ?.replace?.('{score}', () => params?.score);
      await act(async () => root.render(React.createElement(Language.Provider, { value: { t } }, card)));
      return pack.teacher.grade_review;
    };
    const find = part => host.querySelector('[data-testid="teacher-' + prefix + '-override-' + part + '"]');
    const fr = await changeLanguage('french_canadian');
    expect(find('banner').textContent).toContain(fr.final);
    await act(async () => find('toggle').click());
    expect(find('form').textContent).toContain(fr[notice]);
    const fields = [...find('form').querySelectorAll('input')];
    expect(fields[0].placeholder).toBe(fr.example.replace('{score}', example));
    const draft = ['A− 92%', 'Keep {score} & $& · مثال'];
    await act(async () => fields.forEach((field, i) => {
      Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(field, draft[i]);
      field.dispatchEvent(new Event('input', { bubbles: true }));
    }));
    const ar = await changeLanguage('arabic');
    expect(find('form').textContent).toContain(ar[notice]);
    expect(find('form').textContent).toContain(ar.clear);
    expect(fields.map(field => field.getAttribute('aria-label'))).toEqual([ar.override, ar.note]);
    expect(fields.map(field => field.value)).toEqual(draft);
    expect(save).not.toHaveBeenCalled();
    const submit = find('form').querySelector('button[type="submit"]');
    expect(submit.textContent).toBe(ar.save);
    await act(async () => submit.click());
    expect(save).toHaveBeenCalledWith('test-student', 'sample', { score: draft[0], note: draft[1] });
    expect(props.teacherOverride).toEqual({ score: 'B+', note: 'Original' });
  });

  it('renders Teacher SocraticMasteryReviewCard, Class Socratic Analytics, and CSV Socratic columns', async () => {
    delete window.__teacherModuleLoaded;
    window.AlloModules = { SocraticRigor };
    window.AlloLanguageContext = React.createContext({ t: (k) => k });
    window.__alloT = (k) => k;
    const teacherBuilt = fs.readFileSync(path.resolve('teacher_module.js'), 'utf8');
    // eslint-disable-next-line no-new-func
    new Function(teacherBuilt)();
    const Card = window.AlloModules.SocraticMasteryReviewCard;
    const TeacherDashboard = window.AlloModules.TeacherDashboard;
    expect(Card).toBeTruthy();

    const onSaveOverride = vi.fn();
    const checkInItem = {
      id: 'sc-card-1',
      type: 'socratic-checkin',
      title: 'Socratic Check-In: Photosynthesis',
      config: {
        kind: 'teach-back',
        topic: 'Photosynthesis',
        explanation: 'In [¶1], chloroplasts capture light energy.',
        score: 88,
        proficiencyBand: 'Exemplary',
        revisionCount: 1,
        revisionDelta: 18,
        maxHintStep: 2,
        criteria: {
          accuracy: { score: 4, note: 'Accurate.' },
          evidence: { score: 3, note: 'Cited ¶1.' },
          clarity: { score: 4, note: 'Own words.' },
        },
        evidenceCheck: { hasGroundedEvidence: true, citedParagraphs: [1] },
        nextStep: 'Compare with respiration.',
      },
    };

    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    await act(async () => {
      root.render(React.createElement(Card, {
        item: checkInItem,
        studentName: 'Sam',
        studentId: 'st-soc-1',
        teacherOverride: null,
        onSaveOverride,
        addToast: vi.fn(),
      }));
    });
    expect(host.querySelector('[data-testid="teacher-socratic-mastery-review"]')).not.toBeNull();
    expect(host.querySelector('[data-testid="teacher-socratic-rubric-grid"]')?.textContent).toContain('Conceptual Accuracy');
    expect(host.textContent).toContain('Max Hint Step 2/4');

    // Verify Teacher Dashboard CSV includes Socratic Check-Ins, Socratic Avg, Socratic Turns
    const blobs = [];
    const RealBlob = window.Blob;
    vi.spyOn(window, 'Blob').mockImplementation(function (parts, opts) {
      blobs.push(Array.isArray(parts) ? parts.join('') : String(parts));
      return new RealBlob(parts, opts);
    });
    if (!window.URL.createObjectURL) window.URL.createObjectURL = () => 'blob:stub';
    if (!window.URL.revokeObjectURL) window.URL.revokeObjectURL = () => {};

    const student = {
      id: 'st-soc-1',
      studentNickname: 'Sam',
      timestamp: '2026-12-02T00:00:00.000Z',
      history: [checkInItem],
      socraticChatHistory: { messageCount: 8, messages: [{ role: 'user', text: 'q1' }, { role: 'model', text: 'a1' }, { role: 'user', text: 'q2' }] },
      stats: { totalXP: 150 },
    };
    await act(async () => {
      root.render(React.createElement(TeacherDashboard, {
        onClose: () => {},
        dashboardData: [student],
        setDashboardData: () => {},
        addToast: vi.fn(),
        setSelectedStudentId: () => {},
        selectedStudentId: null,
        setDashboardView: () => {},
        dashboardView: 'list',
        generateResourceHTML: () => '',
        onOpenBehaviorLens: () => {},
        callGemini: async () => '',
      }));
    });
    const exportBtn = host.querySelector('[data-help-key="dashboard_export_csv_btn"]');
    await act(async () => { exportBtn.click(); });
    const csv = blobs[blobs.length - 1];
    const [headerLine, rowLine] = csv.split('\r\n');
    const headers = headerLine.split(',').map((h) => h.replace(/"/g, '').trim());
    const cells = (rowLine.match(/"[^"]*"|[^,]+/g) || []).map((c) => c.replace(/"/g, ''));
    expect(cells[headers.indexOf('Socratic Check-Ins')]).toBe('1');
    expect(cells[headers.indexOf('Socratic Avg')]).toBe('88/100');
    expect(cells[headers.indexOf('Socratic Turns')]).toBe('2');

    // Verify Project Settings & .alloflow serialization wiring
    const projSettingsSrc = fs.readFileSync(path.resolve('view_project_settings_source.jsx'), 'utf8');
    const miscSrc = fs.readFileSync(path.resolve('misc_handlers_source.jsx'), 'utf8');
    expect(projSettingsSrc).toContain('data-socratic-rigor-select');
    expect(projSettingsSrc).toContain('data-socratic-guard-select');
    expect(miscSrc).toContain('socraticRigorMode:');
    expect(miscSrc).toContain('socraticAssessmentGuard:');
  });
});
