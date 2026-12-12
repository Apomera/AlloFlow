// "Hide translations" in Assess (2026-12-10): one view choice covers the question list, Present questions and the
// learner's view. It never changes the saved assessment, and the editing boxes always stay.
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const React = require('../desktop/web-app/node_modules/react');
const { createRoot } = require('../desktop/web-app/node_modules/react-dom/client');
const { act } = React;
const t = (key, options) => options?.defaultValue || key;

const translated = [
  { type: 'mcq', question: '¿Qué absorben las raíces?', question_en: 'COMPANION mcq question', options: ['Agua', 'Luz'], options_en: ['COMPANION water', 'COMPANION light'], correctAnswer: 'Agua' },
  { type: 'short-answer', question: 'Explica el cambio.', question_en: 'COMPANION short question', expectedAnswer: 'x' },
  { type: 'answer-evidence', question: 'Elige una respuesta.', question_en: 'COMPANION evidence question', answerOptions: ['Uno', 'Dos'], answerOptions_en: ['COMPANION one', 'COMPANION two'], correctAnswer: 'Dos', evidencePrompt: 'Elige la prueba.', evidencePrompt_en: 'COMPANION evidence prompt', evidenceOptions: ['A', 'B'], evidenceOptions_en: ['COMPANION a', 'COMPANION b'], correctEvidence: 'B' },
  { type: 'relation-mismatch', question: 'Busca el error.', pairs: [{ left: 'Frío', right: 'Calor', left_en: 'COMPANION cold' }, { left: 'Seco', right: 'Agua' }], wrongPairIndex: 0, correctPartnerForWrong: 'Hielo', candidatePartners: ['Hielo', 'Aire'], candidatePartners_en: ['COMPANION ice', 'COMPANION air'] },
];
const reflections = [{ text: '¿Qué aprendiste?', text_en: 'COMPANION reflection' }];
const base = extra => ({ t, isTeacherMode: true, isParentMode: false, isIndependentMode: false, studentProjectSettings: {}, activeSessionCode: null, sessionData: {}, isPresentationMode: false, isReviewGame: false, isEditingQuiz: false,
  escapeRoomState: { isActive: false }, presentationState: {}, reviewGameState: {}, isFactChecking: {}, showQuizAnswers: false, leveledTextLanguage: 'Spanish',
  generatedContent: { id: 'hide-translations', type: 'quiz', data: { questions: translated, reflections } }, formatInlineText: v => v, renderFormattedText: v => v, getReviewCategories: () => [], getRows: () => 1, playSound: vi.fn(), addToast: vi.fn(),
  handleToggleIsPresentationMode: vi.fn(), handleToggleIsReviewGame: vi.fn(), handlePresentationOptionClick: vi.fn(), togglePresentationAnswer: vi.fn(), togglePresentationExplanation: vi.fn(), resetPresentation: vi.fn(),
  handleQuizChange: vi.fn(), handleReflectionChange: vi.fn(), handleQuizQuestionAction: vi.fn(),
  ErrorBoundary: p => p.children, TeacherLiveQuizControls: () => null, ConfettiExplosion: () => null, Stamp: () => null, ...extra });

let root, host;
const toggles = () => [...host.querySelectorAll('[data-quiz-translation-toggle]')];
const button = text => [...host.querySelectorAll('button')].find(el => el.textContent.trim() === text);
const click = async el => { expect(el).toBeTruthy(); await act(async () => el.click()); };
async function render(props) {
  if (!root) { host = document.createElement('div'); document.body.append(host); root = createRoot(host); }
  await act(async () => root.render(React.createElement(window.AlloModules.QuizView, props)));
}
beforeAll(() => {
  global.React = window.React = React; global.IS_REACT_ACT_ENVIRONMENT = true;
  window.AlloLanguageContext = React.createContext({ t }); window.__alloT = t; window.AlloIcons = {};
  loadAlloModule('view_quiz_module.js');
});
afterEach(async () => {
  if (root) await act(async () => root.unmount());
  host?.remove(); root = host = null; localStorage.clear(); sessionStorage.clear();
});

describe('Assess: hide translations', () => {
  it.each([
    ['arabic', false], ['french_canadian', true], ['chin_falam', false],
    ['karen', true], ['japanese', false], ['portuguese_brazil', true]
  ])('uses the %s controls without changing the saved bilingual questions', async (slug, isTeacherMode) => {
    const pack = JSON.parse(readFileSync('lang/' + slug + '.js', 'utf8'));
    const props = base({
      isTeacherMode,
      t: (key, opts) => key.split('.').reduce((value, part) => value?.[part], pack) ?? t(key, opts)
    });
    const before = JSON.stringify(props.generatedContent);
    await render(props);
    expect(toggles()[0].textContent).toBe(pack.quiz.hide_translations);
    if (!isTeacherMode) {
      expect(host.querySelector('[data-quiz-learner-portfolio] button').textContent).toContain(pack.quiz.download_my_portfolio);
    }
    await click(toggles()[0]);
    expect(toggles()[0].textContent).toBe(pack.quiz.show_translations);
    expect(host.textContent).toContain(translated[0].question);
    expect(host.textContent).not.toContain(translated[0].question_en);
    await click(toggles()[0]);
    expect(host.textContent).toContain(translated[0].question_en);
    expect(JSON.stringify(props.generatedContent)).toBe(before);
  });

  it('hides and shows every translation in the question list, starting shown, without changing the assessment', async () => {
    const props = base(), before = JSON.stringify(props.generatedContent);
    await render(props);
    expect(toggles()).toHaveLength(1);
    expect(toggles()[0].textContent).toBe('Hide translations');
    expect(host.textContent).toContain('COMPANION mcq question');
    expect(host.textContent).toContain('COMPANION water');
    expect(host.textContent).toContain('COMPANION reflection');
    await click(toggles()[0]);
    expect(host.textContent).not.toContain('COMPANION');
    expect(host.textContent).toContain('¿Qué absorben las raíces?');
    expect(toggles()[0].textContent).toBe('Show translations');
    await click(toggles()[0]);
    expect(host.textContent).toContain('COMPANION mcq question');
    expect(JSON.stringify(props.generatedContent)).toBe(before);
    expect(JSON.stringify(Object.entries(localStorage))).not.toMatch(/translation/i);
  });

  it('hides them on the presentation screen for every item type, with one button in the header', async () => {
    const props = base({ isPresentationMode: true });
    await render(props);
    await click(button('Show all questions'));
    expect(host.querySelectorAll('[data-presentation-question-type]')).toHaveLength(4);
    for (const text of ['mcq question', 'water', 'short question', 'evidence question', 'one', 'cold', 'reflection']) expect(host.textContent).toContain('COMPANION ' + text);
    expect(toggles()).toHaveLength(1);
    expect(toggles()[0].closest('[data-assessment-presentation]')).toBeTruthy();
    await click(toggles()[0]);
    expect(host.textContent).not.toContain('COMPANION');
    // The choice carries back to the question list.
    await render({ ...props, isPresentationMode: false });
    expect(host.textContent).not.toContain('COMPANION');
    expect(toggles()[0].closest('[data-assessment-facilitator-tools]')).toBeTruthy();
  });

  it('gives a learner the same button above the questions, and no description points at hidden text', async () => {
    const content = { ...base().generatedContent, data: { ...base().generatedContent.data, deliverySettings: { feedbackTiming: 'after-submit' } } };
    await render(base({ isTeacherMode: false, generatedContent: content }));
    const described = () => [...host.querySelectorAll('[aria-describedby]')].flatMap(el => el.getAttribute('aria-describedby').split(/\s+/)).filter(id => /-translation$/.test(id));
    expect(described().length).toBeGreaterThan(0);
    expect(described().every(id => document.getElementById(id))).toBe(true);
    expect(toggles()).toHaveLength(1);
    await click(toggles()[0]);
    expect(host.textContent).not.toContain('COMPANION');
    expect(described()).toEqual([]);
  });

  it('keeps the translation boxes and drops the button while editing', async () => {
    const props = base();
    await render(props);
    await click(toggles()[0]);
    await render({ ...props, isEditingQuiz: true });
    expect(toggles()).toHaveLength(0);
    expect([...host.querySelectorAll('textarea')].map(el => el.value)).toContain('COMPANION mcq question');
  });

  it('is not offered when the assessment has no translations', async () => {
    const plain = [{ type: 'mcq', question: 'One?', question_en: '', options: ['A', 'B'], options_en: ['', ''], correctAnswer: 'A' }];
    const content = { id: 'plain', type: 'quiz', data: { questions: plain, reflections: ['Why?'] } };
    for (const extra of [{}, { isPresentationMode: true }, { isTeacherMode: false }]) {
      await render(base({ generatedContent: content, ...extra }));
      expect(toggles()).toHaveLength(0);
    }
  });
});

describe('Assess: hide translations from students', () => {
  const locked = (extra, hideTranslations = true) => base({ generatedContent: { id: 'locked', type: 'quiz', data: { questions: translated, reflections, deliverySettings: { hideTranslations } } }, ...extra });

  it.each([{ isTeacherMode: false }, { isTeacherMode: false, isIndependentMode: true }, { isTeacherMode: false, activeSessionCode: 'CLASS' }])('gives a student no translations and no button %j', async role => {
    await render(locked(role));
    expect(host.textContent).toContain('¿Qué absorben las raíces?');
    expect(host.textContent).not.toContain('COMPANION');
    expect(toggles()).toHaveLength(0);
    await render(locked(role, false));
    expect(host.textContent).toContain('COMPANION mcq question');
    expect(toggles()).toHaveLength(1);
  });

  it('starts hidden for the teacher, who can still show them; student preview stays locked', async () => {
    await render(locked());
    expect(host.textContent).not.toContain('COMPANION');
    expect(toggles()[0].textContent).toBe('Show translations');
    await click(toggles()[0]);
    expect(host.textContent).toContain('COMPANION mcq question');
    await click(host.querySelector('[data-assessment-preview-toggle]'));
    expect(host.textContent).not.toContain('COMPANION');
    expect(toggles()).toHaveLength(0);
    await click(host.querySelector('[data-assessment-preview-toggle]'));
    expect(host.textContent).toContain('COMPANION mcq question');
    // Turning the setting on again re-hides them, whatever was chosen before.
    await render(locked({}, false));
    await click(toggles()[0]);
    await render(locked());
    expect(host.textContent).not.toContain('COMPANION');
  });

  it('is an off-by-default checkbox in Access & delivery that keeps the other settings', async () => {
    const props = locked({ handleQuizQuestionAction: vi.fn() }, undefined);
    props.generatedContent.data.deliverySettings = { pacing: 'one-at-a-time', feedbackTiming: 'after-submit' };
    await render(props);
    await click(host.querySelector('[data-assessment-settings-toggle]'));
    await click(button('Customize'));
    const box = host.querySelector('[data-assessment-hide-translations-toggle]');
    expect(box.checked).toBe(false);
    expect(document.getElementById(box.getAttribute('aria-describedby')).textContent).toContain('relies on translations');
    await click(box);
    expect(props.handleQuizQuestionAction).toHaveBeenCalledWith(0, 'patch-assessment', { deliverySettings: expect.objectContaining({ hideTranslations: true, pacing: 'one-at-a-time', feedbackTiming: 'after-submit' }) });
  });

  it('offers no checkbox for an assessment without translations', async () => {
    await render(base({ generatedContent: { id: 'plain2', type: 'quiz', data: { questions: [{ type: 'mcq', question: 'One?', options: ['A', 'B'], correctAnswer: 'A' }] } } }));
    await click(host.querySelector('[data-assessment-settings-toggle]'));
    await click(button('Customize'));
    expect(host.querySelector('[data-assessment-allow-retakes-toggle]')).toBeTruthy();
    expect(host.querySelector('[data-assessment-hide-translations-toggle]')).toBeNull();
  });

  it('does not change which saved answers belong to the assessment', async () => {
    const signature = window.AlloModules.QuizView.keyQuality.feedbackSignature;
    expect(signature(locked().generatedContent.data)).toBe(signature(locked({}, false).generatedContent.data));
  });

  it('hands Concept Quest the questions without translations, leaving the assessment alone', async () => {
    window.AlloModules.ConceptQuestSolo = vi.fn(() => null);
    try {
      for (const hide of [false, true]) {
        const props = locked({ isIndependentMode: true, isTeacherMode: false }, hide), before = JSON.stringify(props.generatedContent);
        await render(props);
        await click(host.querySelector('[data-quiz-games-toggle]'));
        await click(host.querySelector('[data-open-concept-quest-solo]'));
        const given = JSON.stringify(window.AlloModules.ConceptQuestSolo.mock.calls.at(-1)[0].generatedContent);
        expect(given).toContain('¿Qué absorben las raíces?');
        expect(given.includes('COMPANION')).toBe(!hide);
        expect(JSON.stringify(props.generatedContent)).toBe(before);
        await act(async () => root.unmount()); host.remove(); root = null;
      }
    } finally { delete window.AlloModules.ConceptQuestSolo; }
  });
});
