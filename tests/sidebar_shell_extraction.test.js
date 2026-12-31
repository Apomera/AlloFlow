import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import vm from 'node:vm';
import { parse } from '@babel/parser';
import traverseModule from '@babel/traverse';
import babel from '@babel/core';
import { indexOfOrThrow } from './helpers/anchored_slice.js';
const require = createRequire(import.meta.url);
const traverse = traverseModule.default || traverseModule;
const React = require(resolve('desktop/web-app/node_modules/react'));
const { createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client'));
const { act } = require(resolve('desktop/web-app/node_modules/react-dom/test-utils'));
const { renderToStaticMarkup } = require(resolve('desktop/web-app/node_modules/react-dom/server'));
const source = readFileSync('view_sidebar_panels_source.jsx', 'utf8');
const moduleText = readFileSync(process.env.ALLO_SIDEBAR_CANDIDATE || 'view_sidebar_panels_module.js', 'utf8');
const shell = readFileSync('AlloFlowANTI.txt', 'utf8');
const ast = parse(source, { sourceType: 'script', plugins: ['jsx'] });
const names = ['GeneratorActionsView', 'SourceInputShellView'];
const functions = ast.program.body.filter(n => n.type === 'FunctionDeclaration' && names.includes(n.id.name));
// Helpers declared in this same module are valid dependencies, not missing host captures.
const moduleHelpers = new Set([
  ...ast.program.body.filter(n => n.type === 'FunctionDeclaration').map(n => n.id.name),
  ...ast.program.body.filter(n => n.type === 'VariableDeclaration').flatMap(n => n.declarations.map(d => d.id.name)),
]);
let api, Gate, root, host;
beforeAll(() => {
  global.IS_REACT_ACT_ENVIRONMENT = true;
  window.React = React; window.AlloModules = {};
  vm.runInNewContext(moduleText, { window, console, FileReader: function () { return new globalThis.FileReader(); } });
  api = window.AlloModules.SidebarPanels;
  const gateStart = indexOfOrThrow(shell, '// MODULE_GATE_WATCH_START');
  const gateEnd = indexOfOrThrow(shell, '\n})();', { from: gateStart });
  if (gateStart < 0 || gateEnd < gateStart) throw new Error('Missing host CDN gate');
  const compiled = babel.transformSync(shell.slice(gateStart, gateEnd + 6), { plugins: ['@babel/plugin-transform-react-jsx'], configFile: false, babelrc: false }).code;
  Gate = new Function('React', compiled + '\nreturn CDNModuleGate;')(React);
}, 60000);
afterEach(() => {
  if (root) act(() => root.unmount()); host?.remove(); root = host = null;
  window.AlloModules.SidebarPanels = api; window.__alloModuleRegistry = {};
  delete window.__alloEnsureSidebarPanels; delete window.AlloModules.createDocPipeline;
  vi.useRealTimers(); vi.unstubAllGlobals(); vi.restoreAllMocks();
});
function fixture(name, overrides = {}) {
  const node = functions.find(n => n.id.name === name);
  const props = {};
  const decl = node.body.body.find(st => st.type === 'VariableDeclaration' && st.declarations[0].id.type === 'ObjectPattern' && st.declarations[0].init && st.declarations[0].init.name === 'props');
  for (const prop of decl.declarations[0].id.properties) {
    const key = prop.key.name;
    props[key] = /^[A-Z]/.test(key) ? () => null : /^(set|handle|open|toggle|capture|start|isGuided|isTool)/.test(key) ? vi.fn() : undefined;
  }
  return { ...props, t: k => k, expandedTools: [], guidedMode: false, activeView: 'input',
    isTeacherMode: true, isGuidedToolVisible: () => true, isToolCatalogItemVisible: () => true,
    TOOL_CATALOG_GROUPS: { all: ['math', 'quiz'], essentials: ['math'] }, guidedActiveSteps: [], guidedStep: 0,
    toolCatalogGroup: 'all', toolCatalogQuery: '', isToolCatalogExpanded: true, isToolCatalogHidden: false,
    fileInputRef: { current: { click: vi.fn() } }, pdfProjectLoadEpochRef: { current: 0 },
    capturePdfDocumentIntakeEpoch: () => 1, isPdfDocumentIntakeCurrent: () => true,
    startNewPdfAudit: vi.fn(() => 2), addToast: vi.fn(),
    rehydrateVerificationHtmlBinding: vi.fn(async project => project),
    deriveVerificationState: () => ({ verificationState: 'complete', afterScoreVerified: true }),
    isLiveVerificationHtmlBound: () => false, attachVerificationHtmlProof: vi.fn(),
    ...overrides };
}
// The host renders these views as components (React.createElement(View, props)) and they may call hooks
// (useAiTextAvailable), so read the returned tree from inside a render instead of a bare function call.
function view(name, p) {
  let out;
  renderToStaticMarkup(React.createElement(function ViewProbe() { out = api[name](p); return null; }));
  return out;
}
function all(node) {
  if (!React.isValidElement(node)) return [];
  return [node, ...React.Children.toArray(node.props.children).flatMap(all)];
}
function sourceUpload(p) { return all(view('SourceInputShellView', p)).find(n => n.type === 'input' && n.props.accept === '.json'); }
function readers() {
  const created = [];
  vi.stubGlobal('FileReader', class { constructor() { created.push(this); } readAsText = vi.fn(); });
  return created;
}
function upload(p, size = 10) { const event = { target: { files: [{ size }], value: 'selected.json' } }; sourceUpload(p).props.onChange(event); return event; }
const unfinished = { version: 1, incomplete: true, fileName: 'lesson.pdf', docKey: 'digest', extractedText: 'Retained source', pageRange: [2, 4] };
function sanitizer() { window.AlloModules.createDocPipeline = { sanitizeRemediationProject: vi.fn(project => ({ project })) }; }

describe('sidebar shell CDN boundaries', () => {
  it('supplies every view dependency explicitly and introduces no unresolved host captures', () => {
    for (const node of functions) {
      const text = source.slice(node.start, node.end);
      const mini = parse(text, { sourceType: 'script', plugins: ['jsx'] });
      const free = new Set(); traverse(mini, { ReferencedIdentifier(p) { if (!p.scope.getBinding(p.node.name)) free.add(p.node.name); } });
      expect([...free].filter(n => !moduleHelpers.has(n) && !['React', 'window', 'document', 'String', 'Array', 'Number', 'Boolean', 'Math', 'JSON', 'Error', 'FileReader', 'CustomEvent', 'undefined'].includes(n))).toEqual([]);
      // Host state stays in the host. The host renders these views as components (checked below), so a view may
      // keep only its own small UI state; pin exactly which, so new state is a deliberate change.
      const ownState = [...text.matchAll(/const \[(\w+), set\w+\] = React\.useState\(/g)].map(m => m[1]);
      expect(ownState).toEqual({ GeneratorActionsView: [], SourceInputShellView: ['dismissedTranscriptKey', 'otherWaysOpen'] }[node.id.name]);
      expect((text.match(/useState\(/g) || []).length).toBe(ownState.length);
      // 2026-12-09: SourceInputShellView has had 0 effects in every commit since this pin was added (owner-approved re-pin from 1).
      expect((text.match(/useEffect\(/g) || []).length).toBe({ GeneratorActionsView: 0, SourceInputShellView: 0 }[node.id.name]);
    }
    for (const file of ['AlloFlowANTI.txt', 'desktop/web-app/src/App.jsx', 'desktop/web-app/src/AlloFlowANTI.txt']) {
      const s = readFileSync(file, 'utf8');
      expect(s.includes('id="tour-generator-actions"')).toBe(false);
      expect(s.includes('id="tour-input-panel"')).toBe(false);
      for (const name of names) expect(s.includes('moduleKey="SidebarPanels.' + name + '"')).toBe(true);
      for (const name of names) expect(s.slice(indexOfOrThrow(s, 'moduleKey="SidebarPanels.' + name + '"')).split('\n')[1].trim().startsWith('{(View) => React.createElement(View, {')).toBe(true);
      expect(s.includes('const pdfProjectLoadEpochRef =')).toBe(true);
      expect(s.includes('window.__alloEnsureSidebarPanels = () =>')).toBe(true);
    }
  });
  it('builds deterministically and preserves older panel exports', () => {
    const check = require('node:child_process').execFileSync(process.execPath, ['-e', "const fs=require('fs');const b=require('./_build_view_sidebar_panels_module.js');if(b.buildSidebarPanelsModule(fs.readFileSync('view_sidebar_panels_source.jsx','utf8'))!==fs.readFileSync('view_sidebar_panels_module.js','utf8'))process.exit(1);"], { cwd: process.cwd() });
    expect(check.length).toBe(0);
    expect(readFileSync('desktop/web-app/public/view_sidebar_panels_module.js', 'utf8') === moduleText).toBe(true);
    for (const name of ['SourceInputPanel', 'MathPanel', 'QuizPanel', 'ToolCatalogControls']) expect(typeof window.AlloModules[name]).toBe('function');
    expect(typeof api.GeneratorActionsView).toBe('function'); expect(typeof api.SourceInputShellView).toBe('function');
    expect(readFileSync('build.js', 'utf8').includes("buildSidebarPanelsModule(src)")).toBe(true);
  });
  it('keeps direct-child tool IDs and host toggle actions', () => {
    const p = fixture('GeneratorActionsView'); const tree = view('GeneratorActionsView', p);
    expect(tree.props.id).toBe('tour-generator-actions');
    const math = all(tree).find(n => n.props.id === 'tour-tool-math');
    expect(React.Children.toArray(tree.props.children).some(n => n.props?.id === 'tour-tool-math')).toBe(true);
    all(math).find(n => n.type === 'button').props.onClick();
    expect(p.toggleTool).toHaveBeenCalledWith('math');
    const hidden = view('GeneratorActionsView', { ...p, isGuidedToolVisible: () => false });
    expect(all(hidden).find(n => n.props.id === 'tour-tool-math').props.style.display).toBe('none');
  });
  it('keeps the source check out of the tool list: it lives in the Source view', () => {
    const inputText = 'Current pasted passage\nwith exact punctuation.';
    const p = fixture('GeneratorActionsView', { expandedTools: ['analysis'], inputText, hasSourceOrAnalysis: true, isProcessing: false });
    const nodes = all(view('GeneratorActionsView', p));
    expect(nodes.some(node => node.props.id === 'tour-tool-analysis')).toBe(false);
    expect(nodes.some(node => node.type === window.AlloModules.AnalysisPanel)).toBe(false);
    expect(typeof api.SourceView).toBe('function');
  });
  // Based on: Automatic means the source in use outside a unit (the host passes
  // effectiveReadingSourceId), and the box names that source (2026-10-30).
  it('names the source the tools will use in Based on, and opens it', () => {
    window.AlloModules.InstructionalContext || new Function('window', readFileSync('instructional_context_module.js', 'utf8'))(window);
    const choice = p => all(view('GeneratorActionsView', p)).find(node => node.type && node.type.name === 'ReadingSourceChoice');
    const inputText = 'Our town garden opened this spring.';
    const older = { id: 'a1', type: 'analysis', title: 'Older check', data: { originalText: 'An older version of the garden text.' } };
    const base = { inputText, selectedReadingSourceId: '', effectiveReadingSourceId: '__input__', activeUnitId: 'all', history: [older] };
    const draft = fixture('GeneratorActionsView', { ...base, sourceRecord: null });
    host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host);
    act(() => root.render(choice(draft)));
    const select = host.querySelector('#reading-activity-source');
    expect(select.options[0].textContent).toBe('Automatic: your source');
    expect([...select.options].some(option => option.value === '__input__')).toBe(false);
    expect(host.querySelector('[data-source-using]').textContent).toContain('Activities will use your source: Our town garden opened this spring. · Draft, used when you make a resource');
    act(() => host.querySelector('[data-source-using-open]').click());
    expect(draft.openSourceView).toHaveBeenCalledWith({ focus: false });
    const used = fixture('GeneratorActionsView', { ...base, sourceRecord: { inUse: { text: inputText, version: 2 } } });
    act(() => root.render(choice(used)));
    expect(host.querySelector('[data-source-using]').textContent).toContain('In use, version 2');
    // The panel says what it is for (it used to be labelled only "Based on").
    expect(host.querySelector('label[for="reading-activity-source"]').textContent).toBe('Make activities from');
    expect(host.querySelector('[data-reading-source-purpose]').textContent).toBe('Choose which reading your quizzes and other activities are built from.');
    expect([...host.querySelector('#reading-activity-source').options].map(option => option.textContent)).toEqual(['Automatic: your source', 'Older check · Original text']);
    const easier = { id: 's1', type: 'simplified', title: 'Garden (easier)', data: 'A simpler garden text.', unitId: 'unit-1' };
    const unit = fixture('GeneratorActionsView', { ...base, effectiveReadingSourceId: '', activeUnitId: 'unit-1', history: [easier] });
    act(() => root.render(choice(unit)));
    expect(host.querySelector('#reading-activity-source').options[0].textContent).not.toMatch(/lesson roles/);
    expect([...host.querySelector('#reading-activity-source').options].some(option => option.value === '__input__' && option.textContent === 'Your source text')).toBe(true);
    expect([...host.querySelector('#reading-activity-source').options].some(option => option.value === 's1' && /^Garden \(easier\) · /.test(option.textContent) && !/Not designated/.test(option.textContent))).toBe(true);
  });
  // With one passage there is nothing to choose, and the panel was a one-option
  // dropdown at the top of the sidebar. It appears once there is a real choice.
  it('shows the reading choice only when there is a choice to make', () => {
    window.AlloModules.InstructionalContext || new Function('window', readFileSync('instructional_context_module.js', 'utf8'))(window);
    const choice = p => all(view('GeneratorActionsView', p)).find(node => node.type && node.type.name === 'ReadingSourceChoice');
    const inputText = 'Our town garden opened this spring.';
    const base = { inputText, selectedReadingSourceId: '', effectiveReadingSourceId: '__input__', activeUnitId: 'all', sourceRecord: null };
    host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host);
    const shown = history => { act(() => root.render(choice(fixture('GeneratorActionsView', { ...base, ...history })))); return !!host.querySelector('[data-reading-source-choice]'); };
    // One pasted passage.
    expect(shown({ history: [] })).toBe(false);
    // The source analysis holds the same text as the source: still one reading.
    expect(shown({ history: [{ id: 'a1', type: 'analysis', title: 'Source check', data: { originalText: inputText } }] })).toBe(false);
    // In a lesson with only the source.
    expect(shown({ history: [], activeUnitId: 'unit-1', effectiveReadingSourceId: '' })).toBe(false);
    // An adapted version exists: now there is a choice.
    expect(shown({ history: [{ id: 's1', type: 'simplified', title: 'Easier version', data: 'A simpler garden text.' }] })).toBe(true);
    // A chosen reading that has gone missing still needs the teacher's attention.
    expect(shown({ history: [], selectedReadingSourceId: 'gone', effectiveReadingSourceId: 'gone' })).toBe(true);
    expect(host.querySelector('#reading-activity-source-help').textContent).toBe('Choose a reading from the list, or your source text.');
  });
  // The tool list was 23 rows with no grouping. It now reads in three groups under
  // the same names as the Find a tool filters, and every tool sits under its own group.
  it('groups the full tool list under the filter names, and only the full list', () => {
    const groups = {
      essentials: ['glossary', 'simplified', 'image', 'outline', 'quiz', 'lesson-plan', 'directions', 'package-deliver'],
      access: ['glossary', 'simplified', 'ui-tool-wordsounds', 'outline', 'note-taking', 'anchor-chart', 'memory-aid', 'image', 'faq', 'sentence-frames'],
      engage: ['brainstorm', 'applied-challenge', 'persona', 'timeline', 'concept-sort', 'math', 'adventure'],
      assess: ['dbq', 'quiz', 'alignment', 'lesson-plan', 'directions', 'package-deliver'],
      all: [],
    };
    groups.all = [...groups.access, ...groups.engage, ...groups.assess];
    const labels = { 'sidebar.tool_finder_group_access': 'Make accessible', 'sidebar.tool_finder_group_engage': 'Engage', 'sidebar.tool_finder_group_assess': 'Assess & deliver' };
    const tree = overrides => view('GeneratorActionsView', fixture('GeneratorActionsView', { TOOL_CATALOG_GROUPS: groups, t: k => labels[k] || k, ...overrides }));
    const headings = t => all(t).filter(n => n.type === 'h3' && n.props['data-tool-group']);
    expect(headings(tree()).map(n => [n.props['data-tool-group'], n.props.children])).toEqual([['access', 'Make accessible'], ['engage', 'Engage'], ['assess', 'Assess & deliver']]);
    // A filtered or searched list is already one group; Guided Mode shows one step.
    expect(headings(tree({ toolCatalogGroup: 'engage' }))).toHaveLength(0);
    expect(headings(tree({ toolCatalogQuery: 'quiz' }))).toHaveLength(0);
    expect(headings(tree({ guidedMode: true }))).toHaveLength(0);
    // No heading over a group with nothing visible in it.
    expect(headings(tree({ isGuidedToolVisible: id => groups.access.includes(id) })).map(n => n.props['data-tool-group'])).toEqual(['access']);
    // Each tool sits between its own heading and the next one.
    const order = React.Children.toArray(tree().props.children).map(n => (n.type === 'h3' && n.props['data-tool-group'] ? '#' + n.props['data-tool-group'] : n.props && n.props.id) || '').filter(Boolean);
    const at = id => order.indexOf(id);
    expect(at('#access')).toBeLessThan(at('ui-tool-glossary'));
    expect(at('tour-tool-scaffolds')).toBeLessThan(at('#engage'));
    for (const id of ['tour-tool-brainstorm', 'tour-tool-applied-challenge', 'tour-tool-persona', 'tour-tool-math', 'tour-tool-adventure']) {
      expect(at(id), id).toBeGreaterThan(at('#engage'));
      expect(at(id), id).toBeLessThan(at('#assess'));
    }
    for (const id of ['tour-tool-dbq', 'ui-tool-quiz', 'tour-tool-lesson-plan']) expect(at(id), id).toBeGreaterThan(at('#assess'));
  });
  it('preserves catalog callbacks and suppresses discovery in Guided Mode', () => {
    const p = fixture('GeneratorActionsView'); const tree = view('GeneratorActionsView', p);
    const controls = all(tree).find(n => n.type === window.AlloModules.ToolCatalogControls);
    controls.props.onGroupChange('essentials'); expect(p.setToolCatalogQuery).toHaveBeenCalledWith(''); expect(p.setToolCatalogGroup).toHaveBeenCalledWith('essentials');
    controls.props.onCollapse(); expect(p.setIsToolCatalogExpanded).toHaveBeenCalledWith(false);
    expect(all(view('GeneratorActionsView', { ...p, guidedMode: true })).some(n => n.type === window.AlloModules.ToolCatalogControls)).toBe(false);
  });
  it('preserves source upload guards, file ref and transcript actions', () => {
    const p = fixture('SourceInputShellView', { expandedTools: ['source-input'], videoTranscriptSourceContext: { title: 'Lesson', wordCount: 20, cueCount: 2, chapterCount: 0 } });
    const tree = view('SourceInputShellView', p); expect(tree.props.id).toBe('tour-input-panel');
    all(tree).find(n => n.props.id === 'tour-upload-source').props.onClick(); expect(p.fileInputRef.current.click).toHaveBeenCalledOnce();
    const busy = view('SourceInputShellView', { ...p, isExtracting: true });
    expect(all(busy).find(n => n.props.id === 'tour-upload-source').props.disabled).toBe(true);
    all(tree).find(n => n.props['aria-label'] === 'a11y.hide_transcript_shortcuts').props.onClick(); expect(p.handleTranscriptSourceAction).toHaveBeenCalledWith('dismiss');
  });
});

describe('source project import ownership and verification', () => {
  it('rejects oversized files before reading or changing host state', () => {
    const rs = readers(), p = fixture('SourceInputShellView'); const event = upload(p, 64 * 1024 * 1024 + 1);
    expect(rs).toHaveLength(0); expect(p.addToast).toHaveBeenCalledWith(expect.stringContaining('64 MB'), 'error'); expect(event.target.value).toBe(''); expect(p.startNewPdfAudit).not.toHaveBeenCalled();
  });
  it('ignores superseded file readers and restores only the newest valid project', async () => {
    const rs = readers(), p = fixture('SourceInputShellView'); sanitizer(); upload(p); upload(p);
    await rs[0].onload({ target: { result: JSON.stringify(unfinished) } }); expect(p.startNewPdfAudit).not.toHaveBeenCalled();
    await rs[1].onload({ target: { result: JSON.stringify(unfinished) } }); expect(p.startNewPdfAudit).toHaveBeenCalledOnce(); expect(p.setInputText).toHaveBeenCalledWith('Retained source'); expect(p.setPendingPdfFile).toHaveBeenCalledWith(expect.objectContaining({ name: 'lesson.pdf', documentDigest: 'digest' })); expect(p.setPdfPageRange).toHaveBeenCalledWith({ start: 2, end: 4 });
  });
  it('ignores late verification after the user changes document', async () => {
    let resolveImport, current = true; const rs = readers(), p = fixture('SourceInputShellView', { rehydrateVerificationHtmlBinding: () => new Promise(resolve => { resolveImport = resolve; }), isPdfDocumentIntakeCurrent: () => current });
    sanitizer(); upload(p); const pending = rs[0].onload({ target: { result: JSON.stringify(unfinished) } }); current = false; resolveImport(unfinished); await pending;
    expect(p.startNewPdfAudit).not.toHaveBeenCalled(); expect(p.setPendingPdfFile).not.toHaveBeenCalled(); expect(p.addToast).not.toHaveBeenCalled();
  });
  it('does not trust an imported complete score without a live HTML binding', async () => {
    const rs = readers(), p = fixture('SourceInputShellView'); sanitizer(); upload(p);
    await rs[0].onload({ target: { result: JSON.stringify({ version: 1, accessibleHtml: '<p>Lesson</p>', afterScoreVerified: true, verificationState: 'complete', _translation: { language: 'fr' } }) } });
    expect(p.setPdfFixResult).toHaveBeenCalledWith(expect.objectContaining({ afterScoreVerified: false, requiresManualReview: true, _translation: { language: 'fr' } })); expect(p.attachVerificationHtmlProof).not.toHaveBeenCalled();
  });
  it('reports unavailable sanitization without mutating the current document', async () => {
    const rs = readers(), p = fixture('SourceInputShellView'); upload(p); await rs[0].onload({ target: { result: JSON.stringify(unfinished) } });
    expect(p.addToast).toHaveBeenCalledWith(expect.stringContaining('security module'), 'error'); expect(p.startNewPdfAudit).not.toHaveBeenCalled();
  });
});

describe('existing CDN gate with the shared sidebar registration', () => {
  const activities = readFileSync('view_sidebar_activities_module.js', 'utf8');
  const practice = readFileSync('view_sidebar_practice_module.js', 'utf8');
  const panels = { dbq: 'DbqPanel', timeline: 'TimelinePanel', 'concept-sort': 'ConceptSortPanel', brainstorm: 'BrainstormPanel' };

  it('keeps expansion-only implementations out of startup and pins all generated files', () => {
    const rebuilt = require('node:child_process').execFileSync(process.execPath, ['-e',
      "process.stdout.write(require('./_build_view_sidebar_panels_module.js').buildSidebarActivitiesModule(require('fs').readFileSync('view_sidebar_panels_source.jsx','utf8')))"]);
    expect(activities === rebuilt.toString()).toBe(true);
    for (const name of Object.values(panels)) {
      expect(moduleText.includes('function ' + name + '(')).toBe(false);
      expect(activities.includes('function ' + name + '(')).toBe(true);
    }
    expect(shell.match(/loadModule\('SidebarActivities'/g)).toHaveLength(1);
    expect(shell).toContain('window.__alloLazySidebarActivities = () => { loadModule(\'SidebarActivities\'');
    expect(shell).toContain('window.__alloHooks.CDNModuleGate = CDNModuleGate;');
    const rebuiltPractice = require('node:child_process').execFileSync(process.execPath, ['-e',
      "process.stdout.write(require('./_build_view_sidebar_panels_module.js').buildSidebarPracticeModule(require('fs').readFileSync('view_sidebar_panels_source.jsx','utf8')))"]);
    expect(practice === rebuiltPractice.toString()).toBe(true);
    for (const name of ['QuizPanel', 'MathPanel', 'GlossaryPanel', 'CountInput', 'loadAssessmentPresets']) {
      expect(moduleText.includes('function ' + name + '(')).toBe(false);
      expect(practice.includes('function ' + name + '(')).toBe(true);
    }
    expect(shell.match(/loadModule\('SidebarPractice'/g)).toHaveLength(1);
    for (const [part, bytes] of [['panels', moduleText], ['activities', activities], ['practice', practice]]) {
      const file = 'view_sidebar_' + part + '_module.js';
      expect(shell.includes(file + '?v=' + createHash('sha256').update(bytes).digest('hex').slice(0, 8))).toBe(true);
      for (const dir of ['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build']) {
        if (dir !== 'desktop/web-app/public' && !existsSync(dir)) continue;
        expect(readFileSync(dir + '/' + file, 'utf8') === bytes).toBe(true);
      }
    }
  });

  it('loads the practice panels independently and shares them across expansions', () => {
    vi.useFakeTimers();
    vi.stubGlobal('__alloHooks', { CDNModuleGate: Gate });
    vi.stubGlobal('__alloLazySidebarPractice', vi.fn());
    vi.stubGlobal('__alloLazySidebarActivities', vi.fn());
    host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host);
    const render = (tool, panel) => {
      const props = fixture('GeneratorActionsView', { expandedTools: [tool], hasSourceOrAnalysis: true, mathInput: '', t: () => '' });
      const node = all(view('GeneratorActionsView', props)).find(el => el.type === window.AlloModules[panel]);
      expect(node, tool).toBeTruthy();
      act(() => root.render(node));
    };
    try {
      render('quiz', 'QuizPanel');
      expect(window.__alloLazySidebarPractice).toHaveBeenCalledTimes(1);
      vm.runInNewContext(practice, { window, document, console });
      act(() => window.dispatchEvent(new Event('alloflow:module-registry-changed')));
      expect(host.querySelector('[data-help-key="quiz_generate_button"]')).toBeTruthy();
      render('math', 'MathPanel');
      expect(host.querySelector('[data-help-key="math_subject"]')).toBeTruthy();
      render('glossary', 'GlossaryPanel');
      expect(host.querySelector('[data-help-key="tour-glossary-settings"]')).toBeTruthy();
      expect(window.__alloLazySidebarPractice).toHaveBeenCalledTimes(1);
      expect(window.__alloLazySidebarActivities).not.toHaveBeenCalled();
    } finally {
      delete window.AlloModules.SidebarPractice;
    }
  });

  it('requests on expansion, retries failure and reuses one module for all four panels', () => {
    vi.useFakeTimers();
    vi.stubGlobal('__alloHooks', { CDNModuleGate: Gate });
    vi.stubGlobal('__alloLazySidebarActivities', vi.fn());
    window.__alloModuleRegistry = { SidebarActivities: { status: 'failed' } };
    host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host);
    const render = tool => {
      const p = fixture('GeneratorActionsView', { expandedTools: tool ? [tool] : [], hasSourceOrAnalysis: true, t: () => '' });
      const node = all(view('GeneratorActionsView', p)).find(el => el.type === window.AlloModules[panels[tool]]);
      act(() => root.render(node || null));
    };
    render(null);
    expect(window.__alloLazySidebarActivities).not.toHaveBeenCalled();
    render('dbq');
    expect(host.textContent).toContain('could not load');
    act(() => host.querySelector('button').click());
    expect(window.__alloLazySidebarActivities).toHaveBeenCalledTimes(2);
    try {
      vm.runInNewContext(activities, { window, document, console });
      act(() => window.dispatchEvent(new Event('alloflow:module-registry-changed')));
      for (const tool of Object.keys(panels)) {
        if (tool !== 'dbq') render(tool);
        const key = tool === 'brainstorm' ? 'brainstorm_mode_picker' : tool.replace('-', '_') + '_generate_button';
        expect(host.querySelector('[data-help-key="' + key + '"]'), tool).toBeTruthy();
      }
      expect(window.__alloLazySidebarActivities).toHaveBeenCalledTimes(2);
    } finally {
      delete window.AlloModules.SidebarActivities;
    }
  });

  it.each([
    ['SidebarTabsNav.WorkspacePaneTabs', '__alloEnsureSidebarTabsNav', false, 0],
    ['SidebarPanels.SourceInputShellView', '__alloEnsureSidebarPanels', false, 0],
    ['SidebarPanels.SourceInputShellView', '__alloEnsureSidebarPanels', true, 1],
    ['LessonMapView', '__alloLazyLessonMapView', false, 1],
  ])('requests studio strings only when needed for %s via %s (student link %s)', (moduleKey, loaderName, student, expected) => {
    vi.useFakeTimers();
    const strings = vi.fn(), load = vi.fn();
    vi.stubGlobal('__alloEnsureStudioStrings', strings);
    vi.stubGlobal('__alloIsStudentLinkBoot', student);
    vi.stubGlobal(loaderName, load);
    delete window.AlloModules.SidebarPanels;
    host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host);
    act(() => root.render(React.createElement(Gate, { moduleKey, loaderName, size: 'inline' }, () => null)));
    expect(load).toHaveBeenCalledTimes(1);
    expect(strings).toHaveBeenCalledTimes(expected);
  });

  it('checks a student link for studio strings before the host installs its sidebar loader, without retrying on every poll', () => {
    vi.useFakeTimers();
    const strings = vi.fn(), load = vi.fn();
    vi.stubGlobal('__alloEnsureStudioStrings', strings);
    vi.stubGlobal('__alloIsStudentLinkBoot', undefined);
    vi.stubGlobal('_alloHasAnyStudentEntry', () => true);
    delete window.AlloModules.SidebarPanels;
    host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host);
    act(() => root.render(React.createElement(Gate, {
      moduleKey: 'SidebarPanels.SourceInputShellView', loaderName: '__alloEnsureSidebarPanels', size: 'inline',
    }, () => null)));
    expect(strings).toHaveBeenCalledTimes(1);
    act(() => vi.advanceTimersByTime(300));
    vi.stubGlobal('__alloEnsureSidebarPanels', load);
    act(() => vi.advanceTimersByTime(100));
    expect(load).toHaveBeenCalledTimes(1);
    expect(strings).toHaveBeenCalledTimes(1);
  });

  it('announces failure, retries the existing request, then renders current host props', () => {
    vi.useFakeTimers(); delete window.AlloModules.SidebarPanels;
    window.__alloModuleRegistry = { SidebarPanels: { status: 'failed' } };
    window.__alloEnsureSidebarPanels = vi.fn();
    host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host);
    const render = value => React.createElement(Gate, { moduleKey: 'SidebarPanels.GeneratorActionsView', loaderName: '__alloEnsureSidebarPanels', size: 'inline', displayName: 'Generator tools' }, View => React.createElement(View, { value }));
    act(() => root.render(render('initial')));
    expect(host.textContent).toContain('could not load');
    act(() => host.querySelector('button').click()); expect(window.__alloEnsureSidebarPanels).toHaveBeenCalledTimes(2);
    act(() => root.render(render('latest')));
    window.AlloModules.SidebarPanels = { GeneratorActionsView: ({ value }) => React.createElement('p', null, value) };
    act(() => window.dispatchEvent(new Event('alloflow:module-registry-changed')));
    expect(host.textContent).toBe('latest'); expect(vi.getTimerCount()).toBe(0);
  });
});
