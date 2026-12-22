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
    // The footer hides its own buttons when the teacher's lesson map shows the viewer; that map is off here.
    lessonMapMode: false, lessonMapSurface: 'viewer',
  };
  for (const key of ['handleRestoreView', 'AlloAiSetupNotice', 'setSourceTopic', 'setActiveSidebarTab',
    'setWorkspacePane', 'setShowSourceGen', 'setExpandedTools', 'addToast',
    'handleGenerate', 'setSourceVocabulary', 'seedDataSignature', 'handleCheckSeedFacts',
    // The footer saves drafted image descriptions through the host.
    'onUpdateResource', 'getArtifactInstanceId']) props[key] = vi.fn();
  props.leveledTextLanguage = 'English';
  props._alloAiSetupDoorway = () => ({});
  const code = gate + '\nfunction Surface({' + Object.keys(props).join(',') + '}) { return <>' +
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
