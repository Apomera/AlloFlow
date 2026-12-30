import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

// Lesson Map fixes, 2026-12-07. Every case mounts the built module and drives it.

const require = createRequire(import.meta.url);
let React, createRoot, act, host, root, LM;

beforeAll(() => {
  React = require(resolve('desktop/web-app/node_modules/react'));
  ({ createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client')));
  act = React.act;
  global.React = window.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  // LM_FIXES_MODULE points this file at another build (for example the pre-fix copy) as a control.
  loadAlloModule(process.env.LM_FIXES_MODULE || 'view_lesson_map_module.js');
  LM = {
    LessonMapView: window.AlloModules.LessonMapView,
    createLessonMapVoiceAdapter: window.AlloModules.createLessonMapVoiceAdapter,
  };
  if (!LM.LessonMapView) throw new Error('Lesson Map module failed to load');
});

afterEach(() => {
  if (root) act(() => root.unmount());
  host?.remove();
  root = null;
  host = null;
  delete window.safeDownloadBlob;
  if (window.AlloModules) delete window.AlloModules.BrandProfile;
});

function mount(props = {}) {
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
  act(() => { root.render(React.createElement(LM.LessonMapView, props)); });
  return host;
}
const rerender = (props) => act(() => { root.render(React.createElement(LM.LessonMapView, props)); });
function typeInto(el, value) {
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
  act(() => { setter.call(el, value); el.dispatchEvent(new Event('input', { bubbles: true })); });
}
const pressEnter = (el) => act(async () => { el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); });

const SOURCE = 'Photosynthesis is how plants turn sunlight and water into glucose and oxygen inside their leaves.';
const UNITS = [{ id: 'u-eco', name: 'Ecosystems' }, { id: 'u-civ', name: 'Civics' }];
const MIXED = [
  { id: 'eco-1', type: 'simplified', title: 'Eco Reading', unitId: 'u-eco' },
  { id: 'eco-2', type: 'glossary', title: 'Eco Vocab', unitId: 'u-eco', data: [{ term: 'producer', def: 'Makes food' }] },
  { id: 'civ-1', type: 'quiz', title: 'Civics Quiz', unitId: 'u-civ', data: [{ question: 'Who votes?' }] },
];

describe('"Clear all built" under a unit filter', () => {
  function clearWith(props) {
    const undo = vi.fn();
    const onClearBuiltResources = vi.fn(() => ({ removed: 2, undo }));
    const addToast = vi.fn();
    mount({ inputText: SOURCE, history: MIXED, units: UNITS, setActiveUnitId: vi.fn(), onClearBuiltResources, addToast, ...props });
    act(() => host.querySelector('[data-lesson-map-manage-built]').click());
    const drawer = host.querySelector('[data-lesson-map-built-drawer]');
    act(() => drawer.querySelector('[data-lesson-map-clear-built]').click());
    const prompt = drawer.textContent;
    act(() => drawer.querySelector('[data-lesson-map-clear-built-confirm]').click());
    return { onClearBuiltResources, addToast, undo, prompt };
  }

  it('hands the host only the unit that is on screen, and offers an undo', () => {
    const { onClearBuiltResources, addToast, undo, prompt } = clearWith({ activeUnitId: 'u-eco' });
    expect(prompt).toContain('Remove all resources (2)?');
    expect(onClearBuiltResources).toHaveBeenCalledOnce();
    expect(onClearBuiltResources.mock.calls[0][0]).toEqual([MIXED[0], MIXED[1]]);
    const toast = addToast.mock.calls.find(call => call[0] === 'Resources removed from this unit (2).');
    expect(toast).toBeTruthy();
    expect(toast[2].action.onClick).toBe(undo);
  });
  it('asks the host to clear everything only when every unit is showing', () => {
    const { onClearBuiltResources, prompt } = clearWith({ activeUnitId: 'all' });
    expect(prompt).toContain('Remove all resources (3)?');
    expect(onClearBuiltResources).toHaveBeenCalledOnce();
    expect(onClearBuiltResources.mock.calls[0][0]).toBeUndefined();
  });
});

describe('Blueprint focus and refine inputs', () => {
  const CRISIS = 'I want to kill myself';
  function mountBlueprint(blueprint, extra = {}) {
    const addToast = vi.fn();
    mount({ inputText: SOURCE, sourceTopic: 'Photosynthesis', aiTextAvailable: true, callGemini: vi.fn(), addToast, blueprint, ...extra });
    act(() => host.querySelector('[data-lesson-map-mode="blueprint"]').click());
    return { addToast };
  }

  it('pauses on a crisis disclosure in the focus box instead of sending it, by click or by Enter', async () => {
    const onCreateBlueprint = vi.fn(async () => ({ ok: true }));
    const { addToast } = mountBlueprint({ activeBlueprint: null, onCreateBlueprint });
    const focus = host.querySelector('[data-lesson-map-blueprint-focus]');
    typeInto(focus, CRISIS);
    await pressEnter(focus);
    await act(async () => { host.querySelector('[data-lesson-map-blueprint-create]').click(); });
    expect(onCreateBlueprint).not.toHaveBeenCalled();
    expect(addToast.mock.calls.some(call => /988/.test(String(call[0])) && call[1] === 'error')).toBe(true);

    typeInto(focus, 'emphasize visual supports');
    await pressEnter(focus);
    expect(onCreateBlueprint).toHaveBeenCalledOnce();
    expect(onCreateBlueprint.mock.calls[0][0].focus).toBe('emphasize visual supports');
  });
  it('pauses on a crisis disclosure in the refine box and sends ordinary refinements', async () => {
    const onReviseBlueprint = vi.fn(async () => ({ ok: true }));
    mountBlueprint({ activeBlueprint: { title: 'Draft', steps: [] }, onCreateBlueprint: vi.fn(), onReviseBlueprint });
    const refine = host.querySelector('[data-lesson-map-blueprint-refine-input]');
    typeInto(refine, CRISIS);
    await pressEnter(refine);
    expect(onReviseBlueprint).not.toHaveBeenCalled();
    typeInto(refine, 'swap the quiz for a timeline');
    await pressEnter(refine);
    expect(onReviseBlueprint).toHaveBeenCalledWith('swap the quiz for a timeline');
  });
  it('Enter cannot start a draft or a refinement while a Blueprint is running', async () => {
    const onCreateBlueprint = vi.fn(async () => ({ ok: true }));
    const onReviseBlueprint = vi.fn(async () => ({ ok: true }));
    mountBlueprint({ activeBlueprint: { title: 'Draft', steps: [] }, isExecutingBlueprint: true, onCreateBlueprint, onReviseBlueprint });
    const focus = host.querySelector('[data-lesson-map-blueprint-focus]');
    typeInto(focus, 'more visuals');
    await pressEnter(focus);
    const refine = host.querySelector('[data-lesson-map-blueprint-refine-input]');
    typeInto(refine, 'add a timeline');
    await pressEnter(refine);
    expect(onCreateBlueprint).not.toHaveBeenCalled();
    expect(onReviseBlueprint).not.toHaveBeenCalled();
  });
  it('Enter cannot send a refinement when no AI is connected', async () => {
    const onReviseBlueprint = vi.fn(async () => ({ ok: true }));
    mountBlueprint({ activeBlueprint: { title: 'Draft', steps: [] }, onCreateBlueprint: vi.fn(), onReviseBlueprint }, { aiTextAvailable: false });
    const refine = host.querySelector('[data-lesson-map-blueprint-refine-input]');
    typeInto(refine, 'add a timeline');
    await pressEnter(refine);
    expect(onReviseBlueprint).not.toHaveBeenCalled();
  });
});

describe('Shared Lesson Focus banner', () => {
  it('goes away after Clear even though the draft Blueprint still carries a focus', () => {
    const dna = { topic: 'Photosynthesis', concepts: ['light', 'glucose'], keyTerms: ['chlorophyll'] };
    const activeBlueprint = { title: 'Draft', steps: [], lessonDNA: { ...dna } };
    const onClearLessonDNA = vi.fn();
    const props = { inputText: SOURCE, aiTextAvailable: true, callGemini: vi.fn(), addToast: vi.fn() };
    mount({ ...props, blueprint: { activeBlueprint, persistedLessonDNA: dna, onClearLessonDNA } });
    expect(host.querySelector('[data-lesson-map-golden-thread]')).toBeTruthy();
    act(() => host.querySelector('[data-lesson-map-clear-golden-thread]').click());
    expect(onClearLessonDNA).toHaveBeenCalledOnce();
    rerender({ ...props, blueprint: { activeBlueprint, persistedLessonDNA: null, onClearLessonDNA } });
    expect(host.querySelector('[data-lesson-map-golden-thread]')).toBeNull();
    // A newly drafted Blueprint brings its own focus back.
    rerender({ ...props, blueprint: { activeBlueprint: { ...activeBlueprint, lessonDNA: { ...dna, topic: 'Cell respiration' } }, persistedLessonDNA: null, onClearLessonDNA } });
    expect(host.querySelector('[data-lesson-map-golden-thread]')).toBeTruthy();
  });
});

describe('voice actions report what actually happened', () => {
  function mountVoice(props = {}) {
    const lessonMapVoiceSurfaceRef = { current: null };
    mount({ isTeacherMode: true, inputText: SOURCE, gradeLevel: '5th Grade', addToast: vi.fn(), handleGenerate: vi.fn(async () => {}), lessonMapVoiceSurfaceRef, ...props });
    return lessonMapVoiceSurfaceRef.current;
  }
  const invoke = async (surface, action, params) => { let res; await act(async () => { res = await surface.invoke(action, params); }); return res; };

  it('does not say a resource is ready when the build could not run', async () => {
    const handleGenerate = vi.fn(async () => {});
    const surface = mountVoice({ aiTextAvailable: false, handleGenerate });
    const res = await invoke(surface, 'buildBox', { boxId: 'quiz' });
    expect(res.ok).toBe(false);
    expect(res.narration).not.toMatch(/is ready/);
    expect(handleGenerate).not.toHaveBeenCalled();
  });
  it('reports a failed example load, and still accepts a host that returns nothing', async () => {
    const failing = mountVoice({ inputText: '', onLoadFinishedExample: vi.fn(async () => ({ ok: false })) });
    const failed = await invoke(failing, 'loadSample', { kind: 'finished' });
    expect(failed.ok).toBe(false);
    expect(failed.narration).toMatch(/could not be loaded/);
    act(() => root.unmount()); host.remove(); root = null; host = null;
    const legacy = mountVoice({ inputText: '', onLoadFinishedExample: vi.fn(async () => undefined) });
    expect((await invoke(legacy, 'loadSample', { kind: 'finished' })).ok).toBe(true);
  });
  it('keeps an existing project safe when voice asks for a sample or finished lesson', async () => {
    const onLoadFinishedExample = vi.fn(), setInputText = vi.fn();
    const surface = mountVoice({ inputText: 'My draft', onLoadFinishedExample, setInputText });
    for (const kind of ['starter', 'finished']) {
      const result = await invoke(surface, 'loadSample', { kind });
      expect(result).toMatchObject({ ok: false, narration: expect.stringContaining('Your work is still here') });
    }
    expect(onLoadFinishedExample).not.toHaveBeenCalled();
    expect(setInputText).not.toHaveBeenCalled();
  });
  it('says the pop-up was blocked instead of "opened"', async () => {
    const origOpen = window.open;
    window.open = vi.fn(() => null);
    try {
      const surface = mountVoice();
      const res = await invoke(surface, 'openOfflineTool', { tool: 'offline-packet' });
      expect(res.ok).toBe(false);
      expect(res.narration).toMatch(/Pop-up was blocked/);
      window.open = vi.fn(() => ({ opener: window }));
      expect((await invoke(surface, 'openOfflineTool', { tool: 'offline-packet' })).ok).toBe(true);
    } finally {
      window.open = origOpen;
    }
  });
});

describe('plans that mix AI work with a follow-up action', () => {
  function mountPlanner(props = {}) {
    const lessonMapVoiceSurfaceRef = props.lessonMapVoiceSurfaceRef || { current: null };
    const openExportPreview = vi.fn();
    const handleGenerate = vi.fn(async () => {});
    mount({ isTeacherMode: true, inputText: SOURCE, gradeLevel: '5th Grade', history: [], addToast: vi.fn(), handleGenerate, openExportPreview, lessonMapVoiceSurfaceRef, ...props });
    return { surface: lessonMapVoiceSurfaceRef.current, openExportPreview, handleGenerate: props.handleGenerate || handleGenerate };
  }
  const invoke = async (surface, action, params) => { let res; await act(async () => { res = await surface.invoke(action, params); }); return res; };

  it('without AI, a quiz-and-print plan is not offered as "no AI needed" and is not run', async () => {
    const { surface, openExportPreview, handleGenerate } = mountPlanner({ aiTextAvailable: false });
    await invoke(surface, 'planGoal', { query: 'make a quiz about photosynthesis and print it' });
    expect(surface.getState().pendingBotPlan).toMatchObject({ boxes: ['quiz'], followUpAction: 'print-export' });
    expect(host.querySelector('[data-lesson-map-bot-apply-build]')).toBeNull();
    const res = await invoke(surface, 'approveBuild', {});
    expect(res.ok).toBe(false);
    expect(res.narration).toMatch(/AI is not connected/);
    expect(handleGenerate).not.toHaveBeenCalled();
    expect(openExportPreview).not.toHaveBeenCalled();
  });
  it('without AI, a built-in-dictionary vocabulary list and print still runs', async () => {
    const { surface, openExportPreview, handleGenerate } = mountPlanner({ aiTextAvailable: false });
    await invoke(surface, 'planGoal', { query: 'make a vocabulary list and print it' });
    expect(host.querySelector('[data-lesson-map-bot-apply-build]').textContent).toContain('no AI needed');
    expect((await invoke(surface, 'approveBuild', {})).ok).toBe(true);
    expect(handleGenerate).toHaveBeenCalledOnce();
    expect(openExportPreview).toHaveBeenCalledOnce();
  });
  it('Stop during the reading levels also stops the extra boxes and the follow-up', async () => {
    const plan = { branch: 'lesson', sourceMode: 'keep', topic: 'Photosynthesis', gradeLevel: '5th Grade', boxes: ['simplified', 'quiz', 'glossary'], packAction: 'tiered-reading', followUpAction: 'print-export', summary: 'Three levels plus a quiz and vocabulary.' };
    const ref = { current: null };
    const built = [];
    const handleGenerate = vi.fn(async (type) => { built.push(type); if (built.length === 1) await ref.current.invoke('stopBuild'); });
    const { surface, openExportPreview } = mountPlanner({ aiTextAvailable: true, callGemini: vi.fn(async () => JSON.stringify(plan)), handleGenerate, lessonMapVoiceSurfaceRef: ref });
    await invoke(surface, 'planGoal', { query: 'tiered reading with a quiz and vocabulary, then print' });
    expect(surface.getState().pendingBotPlan).toMatchObject({ packAction: 'tiered-reading', followUpAction: 'print-export' });
    await invoke(surface, 'approveBuild', {});
    expect(built.length).toBeGreaterThan(0);
    expect(built.every(type => type === 'simplified')).toBe(true);
    expect(built.length).toBeLessThan(3);
    expect(openExportPreview).not.toHaveBeenCalled();
  });
  it('the same plan left alone builds the levels, the extras and then opens the export', async () => {
    const plan = { branch: 'lesson', sourceMode: 'keep', topic: 'Photosynthesis', gradeLevel: '5th Grade', boxes: ['simplified', 'quiz', 'glossary'], packAction: 'tiered-reading', followUpAction: 'print-export', summary: 'Three levels plus a quiz and vocabulary.' };
    const built = [];
    const handleGenerate = vi.fn(async (type) => { built.push(type); });
    const { surface, openExportPreview } = mountPlanner({ aiTextAvailable: true, callGemini: vi.fn(async () => JSON.stringify(plan)), handleGenerate });
    await invoke(surface, 'planGoal', { query: 'tiered reading with a quiz and vocabulary, then print' });
    await invoke(surface, 'approveBuild', {});
    expect(built).toEqual(['simplified', 'simplified', 'simplified', 'quiz', 'glossary']);
    expect(openExportPreview).toHaveBeenCalledOnce();
  });
});

describe('Spanish voice command for standards', () => {
  it('understands "estándares" with or without the accent and keeps the accents in the query', () => {
    const scope = LM.createLessonMapVoiceAdapter({
      id: 'lesson-map-accent-test', priority: 50, isMapActive: () => true, invoke: vi.fn(),
      getState: () => ({ roleKey: 'teacher', branch: 'lesson', hasMaterial: true, builtCount: 0, latestByType: {} }),
    });
    const ctx = { isTeacherMode: true, lessonMapMode: true, lessonMapSurface: 'map', commandAudience: 'teacher' };
    for (const phrase of ['buscar estándares para fotosíntesis', 'buscar estandares para fotosíntesis']) {
      const parsed = scope.parse(phrase, ctx);
      expect(parsed, phrase).toBeTruthy();
      expect(parsed.commandId).toBe('lesson_map_find_standards');
      expect(parsed.params).toMatchObject({ query: 'fotosíntesis', es: true });
    }
  });
});

describe('printable Lesson Map overview', () => {
  async function exportHtml(props = {}) {
    let blob = null;
    window.safeDownloadBlob = (b) => { blob = b; };
    mount({ inputText: SOURCE, sourceTopic: 'دورة الماء', leveledTextLanguage: 'Arabic', gradeLevel: '5th Grade', history: [{ id: 'r1', type: 'simplified', title: 'قراءة', language: 'Arabic' }], addToast: vi.fn(), ...props });
    const button = host.querySelector('[data-lesson-map-print-html]');
    expect(button).toBeTruthy();
    act(() => button.click());
    expect(blob).toBeTruthy();
    return await new Promise((done, fail) => { const reader = new FileReader(); reader.onload = () => done(String(reader.result)); reader.onerror = fail; reader.readAsText(blob); });
  }
  const count = (html, re) => (html.match(re) || []).length;

  it('keeps its English page left-to-right and lets the lesson\'s own text pick its direction', async () => {
    const html = await exportHtml();
    expect(html).toContain('<html lang="en" dir="ltr">');
    expect(html).toContain('<span dir="auto">دورة الماء</span>');
    expect(html).toContain('<strong dir="auto">قراءة</strong>');
    expect(count(html, /<header[\s>]/g)).toBe(1);
    expect(count(html, /<footer[\s>]/g)).toBe(1);
  });
  it('with a brand profile: sizes the logo, and has one banner and one footer landmark', async () => {
    window.AlloModules.BrandProfile = {
      getActiveBrandProfile: () => ({ name: 'Test School' }),
      brandProfileToHeaderHTML: () => '<header class="brand-header" role="banner"><img alt="" src="data:image/png;base64,AAAA"></header>',
      brandProfileToFooterHTML: () => '<footer class="brand-footer" role="contentinfo">Test School</footer>',
      brandProfileToCSS: () => '.brand-header img { max-height: 48px; width: auto; }\n.x::after { content: "</style>"; }',
    };
    const html = await exportHtml();
    expect(html).toContain('.brand-header img { max-height: 48px; width: auto; }');
    expect(count(html, /<\/style>/g)).toBe(1);
    expect(count(html, /<header[\s>]/g)).toBe(1);
    expect(count(html, /<footer[\s>]/g)).toBe(1);
    expect(html).toContain('<div class="page-head">');
    expect(html).toContain('<div class="page-foot">');
  });
});
