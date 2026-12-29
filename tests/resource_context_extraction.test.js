import { existsSync, readFileSync } from 'node:fs';
import { indexOfOrThrow } from './helpers/anchored_slice.js';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { transformSync } from '@babel/core';
import { afterEach, expect, it, vi } from 'vitest';
import { React, ReactDOMClient, act } from './helpers/games_live_harness.js';
import { presentCopies } from './helpers/build_mirrors.js';

const require = createRequire(import.meta.url);
const { buildFirstWaveModule } = require('../_build_first_wave_view_modules.js');
const host = readFileSync('AlloFlowANTI.txt', 'utf8');
const file = 'view_resource_context_module.js';
const moduleText = readFileSync(file, 'utf8');
const compile = code => transformSync(code, {
  plugins: ['@babel/plugin-transform-react-jsx'], configFile: false, babelrc: false,
}).code;

it('ships one pinned resource module with matching desktop copies', () => {
  expect(buildFirstWaveModule('ResourceContext') === moduleText).toBe(true);
  const pin = createHash('sha256').update(moduleText).digest('hex').slice(0, 8);
  expect(host.includes(`window.__alloLazyResourceContext = () => { loadModule('ResourceContext', 'https://alloflow-cdn.pages.dev/${file}?v=${pin}')`)).toBe(true);
  expect(host.includes('function ResourceClarityFooter(')).toBe(false);
  for (const dir of presentCopies(['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build'])) {
    if (dir !== 'desktop/web-app/public' && !existsSync(dir)) continue;
    expect(readFileSync(dir + '/' + file, 'utf8') === moduleText).toBe(true);
  }
});

afterEach(() => vi.unstubAllGlobals());

const mapCondition = host.match(/^  const isLessonMapPage = .+;$/m)[0];

it('names the visible page when Back and Home leave the resource mounted', () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  const start = indexOfOrThrow(host, '  const launchPadVisible =');
  const effect = host.slice(start, indexOfOrThrow(host, '  const setIsZenMode =', { from: start }));
  const announce = vi.fn();
  const props = {
    isTeacherMode: true, isIndependentMode: false, isParentMode: false, lessonMapMode: true,
    isCompareMode: false,
    hasSelectedRole: true, hasSelectedMode: true, liveShareStudentParams: null, error: null,
    lessonMapSurface: 'viewer', activeView: 'timeline', generatedContent: { title: '  Rivers  ' },
    t: (_, fallback) => fallback,
  };
  const Page = new Function('React', 'useEffect', 'useRef', 'alloAnnounce', 'return function Page({' + Object.keys(props).join(',') + '}) {\n' +
    mapCondition + '\n' + effect + '\nreturn null; }')(React, React.useEffect, React.useRef, announce);
  const previous = document.title;
  const root = ReactDOMClient.createRoot(document.createElement('div'));
  const render = patch => act(() => root.render(React.createElement(Page, { ...props, ...patch })));
  try {
    render({});
    expect(document.title).toBe('Rivers — AlloFlow');
    expect(announce).not.toHaveBeenCalled();
    const original = { activeView: 'simplified', generatedContent: { title: 'Rivers', instructionalText: { form: 'same-text-supported' } } };
    render(original);
    expect(announce).toHaveBeenLastCalledWith('View loaded: Original reading', 'polite');
    render({ ...original, lessonMapSurface: 'map' });
    expect(announce).toHaveBeenLastCalledWith('View loaded: Lesson Map', 'polite');
    render({ lessonMapSurface: 'map' });
    expect(announce).toHaveBeenCalledTimes(2);
    expect(document.title).toBe('Lesson Map — AlloFlow');
    render({ lessonMapSurface: 'map', t: (key, fallback) => key === 'lesson_map.title' ? 'Mapa de la lección' : fallback });
    expect(document.title).toBe('Mapa de la lección — AlloFlow');
    expect(announce).toHaveBeenLastCalledWith('View loaded: Mapa de la lección', 'polite');
    render({ lessonMapSurface: 'map', activeView: 'dashboard' });
    expect(document.title).toBe('Teacher Grading Dashboard — AlloFlow');
    expect(announce).toHaveBeenLastCalledWith('View loaded: Teacher Grading Dashboard', 'polite');
    render({ lessonMapSurface: 'map', activeView: 'dashboard', isParentMode: true });
    expect(document.title).toBe('Family Dashboard — AlloFlow');
    render({ lessonMapSurface: 'map', activeView: 'dashboard', isIndependentMode: true });
    expect(document.title).toBe('My Learning Progress — AlloFlow');
    render({ lessonMapSurface: 'map', hasSelectedRole: false });
    expect(document.title).toBe('AlloFlow | Adaptive UDL Platform');
    expect(announce).toHaveBeenLastCalledWith('View loaded: My Learning Progress', 'polite');
    render({ ...original, isTeacherMode: false, lessonMapMode: false });
    expect(announce).toHaveBeenLastCalledWith('View loaded: Original reading', 'polite');
    render({ ...original, isCompareMode: true });
    expect(announce).toHaveBeenLastCalledWith('View loaded: Adapted Reading', 'polite');
    render({ activeView: 'glossary' });
    expect(announce).toHaveBeenLastCalledWith('View loaded: Vocabulary & Visuals', 'polite');
    render({ activeView: 'quiz' });
    expect(announce).toHaveBeenLastCalledWith('View loaded: Check Understanding', 'polite');
    expect(announce.mock.calls.flat().join(' ')).not.toContain('Rivers');
    render({ lessonMapSurface: 'map', isTeacherMode: false });
    expect(document.title).toBe('Rivers — AlloFlow');
    render({ generatedContent: null });
    expect(document.title).toBe('Timeline — AlloFlow');
  } finally {
    act(() => root.unmount());
    document.title = previous;
  }
});

it('keeps navigation available on failure, honors synchronization and shows teacher notes only on the matching resource', () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.stubGlobal('React', React);
  vi.stubGlobal('AlloModules', {});
  vi.stubGlobal('__alloModuleRegistry', { ResourceContext: { status: 'failed' } });
  vi.stubGlobal('__alloLazyResourceContext', vi.fn());
  const start = indexOfOrThrow(host, '// MODULE_GATE_WATCH_START');
  const gate = host.slice(start, indexOfOrThrow(host, '\n})();', { from: start }) + 6);
  const section = name => {
    const pos = indexOfOrThrow(host, 'moduleKey="ResourceContext.' + name + '"');
    const gateLine = host.lastIndexOf('\n', pos);
    return host.slice(host.lastIndexOf('\n', gateLine - 1) + 1,
      indexOfOrThrow(host, ')}', { from: indexOfOrThrow(host, '</CDNModuleGate>', { from: pos }) }) + 2);
  };
  const resource = { id: 'a', type: 'timeline', lessonPath: { seed: { kind: 'topic', text: 'Rivers' } } };
  const props = {
    generatedContent: null, activeView: 'timeline', t: () => '', inputText: '', history: [resource],
    isTeacherMode: false, aiCapability: { text: true }, isProcessing: false, seedFactCheckId: null,
    filteredHistory: [resource, { id: 'b', title: 'Next' }], currentResourceIndex: 0,
    isSyncMode: false, hasPrevResource: false, hasNextResource: true, handleNavigateResource: vi.fn(),
    studentActivityFocus: false,
    lessonStudy: null, lessonNavigation:null, allowStudy: false, studyReady: false, setStudyReady: vi.fn(),
    lessonMapMode: false, lessonMapSurface: 'viewer', error: null,
  };
  for (const key of ['handleRestoreView', 'AlloAiSetupNotice', 'setSourceTopic', 'setActiveSidebarTab',
    'setWorkspacePane', 'setShowSourceGen', 'setExpandedTools', 'addToast',
    'handleGenerate', 'setSourceVocabulary', 'seedDataSignature', 'handleCheckSeedFacts',
    // The footer saves drafted image descriptions through the host.
    'onUpdateResource', 'getArtifactInstanceId']) props[key] = vi.fn();
  props.leveledTextLanguage = 'English';
  props._alloAiSetupDoorway = () => ({});
  const singleResource = host.match(/^  const singleStudentResource = .+;$/m)[0];
  const code = gate + '\nfunction Surface({' + Object.keys(props).join(',') + '}) { ' + mapCondition + singleResource + ' return <>' +
    section('ResourceSeedNotice') + section('ResourceClarityFooter') + '</>; }';
  const Surface = new Function('React', compile(code) + '\nreturn Surface;')(React);
  const el = document.createElement('div');
  const root = ReactDOMClient.createRoot(el);
  const render = patch => act(() => root.render(React.createElement(Surface, { ...props, ...patch })));
  try {
    render({});
    expect(window.__alloLazyResourceContext).not.toHaveBeenCalled();
    props.generatedContent = resource;
    render({});
    const [prev, next, retry] = el.querySelectorAll('button');
    expect(prev.disabled).toBe(true);
    act(() => next.click());
    expect(props.handleNavigateResource).toHaveBeenCalledWith('next');
    render({ isSyncMode: true });
    expect(el.textContent).toContain("Following teacher's screen");
    expect(el.querySelectorAll('button')).toHaveLength(1);
    act(() => retry.click());
    expect(window.__alloLazyResourceContext).toHaveBeenCalledTimes(2);
    new Function(moduleText)();
    act(() => window.dispatchEvent(new Event('alloflow:module-registry-changed')));
    expect(el.querySelector('[data-resource-clarity-footer]')).toBeTruthy();
    expect(el.querySelector('[data-seed-check]')).toBeNull();
    render({ studentActivityFocus: true, filteredHistory: [resource], hasNextResource: false });
    expect(el.textContent).toContain('Resource 1 of 1');
    expect(el.querySelectorAll('[data-resource-nav-row] button')).toHaveLength(1);
    expect(el.querySelector('[data-resource-nav-hide]')).toBeTruthy();
    render({ studentActivityFocus: true });
    expect(el.querySelectorAll('[data-resource-nav-row] button')).toHaveLength(3);
    render({ isTeacherMode: true, lessonMapMode: true, lessonMapSurface: 'map' });
    expect(el.querySelector('[data-resource-clarity-footer]')).toBeNull();
    render({ isTeacherMode: true, lessonMapMode: true, lessonMapSurface: 'viewer' });
    expect(el.querySelector('[data-resource-clarity-footer]')).toBeTruthy();
    render({ isTeacherMode: false, lessonMapMode: true, lessonMapSurface: 'map' });
    expect(el.querySelector('[data-resource-clarity-footer]')).toBeTruthy();
    render({ isTeacherMode: true, activeView: 'quiz' });
    expect(el.querySelector('[data-seed-check]')).toBeNull();
    render({ isTeacherMode: true });
    expect(el.textContent).toContain('Rivers');
    act(() => el.querySelector('[data-seed-check-run]').click());
    expect(props.handleCheckSeedFacts).toHaveBeenCalledOnce();
  } finally {
    act(() => root.unmount());
  }
});
