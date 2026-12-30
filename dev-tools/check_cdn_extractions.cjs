// Read-only smoke test. Use local bytes even when exercising CDN URLs.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const delivery = require('./build_browser_delivery_manifest.cjs');
const { buildFirstWaveModule } = require('../_build_first_wave_view_modules.js');
const { chromium } = require('playwright');
const { transformSync } = require('esbuild');

process.chdir(path.resolve(__dirname, '..'));
const read = f => fs.readFileSync(f, 'utf8');
const host = read('AlloFlowANTI.txt');
const manifest = delivery.readEmbeddedManifest(host);
const modules = {
  HubPluginLoader: ['hub_plugin_loader', 'create'],
  MailboxLiteCodec: ['mailbox_lite_codec', 'create'],
  MailboxTransport: ['mailbox_transport', 'request', 'withRetry', 'fetchPackParts'],
  KaraokeEncoder: ['karaoke_encoder', 'compact'],
  VoiceCommandsView: ['view_voice_commands'],
  LessonMapView: ['view_lesson_map', 'createWorkspaceActions'],
  SidebarPanels: ['view_sidebar_panels', 'OutputAnnotationTools', 'GenerationProgressView', 'EmptyWorkspaceView', 'SaveProjectForm'],
  TourRuntime: ['view_spotlight_tour', 'buildTourNavigator', 'trackTourGeometry', 'placeHelpBot', 'HelpModeBanner'],
};
// These use standalone scripts or their own build pipelines. Exercise the
// delivered files and actual loader keys, including each reader on cold open.
const featureScripts = {
  SocraticChat: ['view_socratic_chat_module.js', 'SocraticChat.DragLayer'],
  AnnotationSuiteModule: ['annotation_suite_module.js', 'AnnotationSuite.WorkspaceLayers'],
  MathFluency: ['math_fluency_module.js', 'MathFluency.formatProbeRecord', 'MathFluency.probeWarning', 'MathFluency.probeSuccess'],
  ReadingLibrary: ['reading_library_module.js', 'ReadingLibrary.createHistoryActions'],
  AlloSheetHostBridge: ['allo_sheet/host_bridge.js', 'AlloSheetHostBridge.openWithFeedback'],
  MiscComponents: ['misc_components_module.js', 'installReadingRulerInput'],
  SchoolRewards: ['school_rewards_module.js', 'SchoolRewards.SchoolRewardsPanel.buildRecognition'],
  UtilsPure: ['utils_pure_module.js', 'UtilsPure.chunkText'],
  SidebarTabsNav: ['view_sidebar_tabs_nav_module.js', 'SidebarTabsNav.WorkspacePaneTabs'],
  LinguaPractice: ['lingua_practice_module.js', 'LinguaPractice.createHistoryProps'],
  AlloBot: ['allobot_module.js'],
  AdventureModule: ['adventure_module.js', 'getD20Rotation'],
  ViewSimplifiedModule: ['view_simplified_module.js', 'SimplifiedView.parseReferenceItems', 'renderSourceReferences'],
  ViewAnalysisModule: ['view_analysis_module.js', 'AnalysisView', 'renderSourceReferences', 'renderBilingualField'],
  ViewLessonPlanModule: ['view_lesson_plan_module.js', 'LessonPlanView', 'renderBilingualField'],
  AlloStudio: ['studio_module.js', 'AlloStudio.createHostActions'],
  LiveLessonRun: ['view_live_lesson_run_module.js', 'LiveLessonRun.LessonWalkthroughStageBar.createHostProps'],
  LearningWebRegistry: ['learning_web_registry_module.js', 'LearningWebRegistry.buildExplorerPayload'],
  ReadAloudAudioServiceModule: ['read_aloud_audio_service_module.js', 'readAloudResourceHelpers.enumerate', 'readAloudResourceHelpers.prepareGlossarySegments'],
};
const files = Object.values(modules).map(([base]) => base + '_module.js')
  .concat(Object.values(featureScripts).map(([file]) => file));

function checkArtifacts() {
  for (const file of delivery.HOST_FILES) assert(read(file) === host, file + ' differs from host');
  const expected = delivery.buildManifest({ assets: files });
  for (const [name, [base]] of Object.entries(modules)) {
    const file = base + '_module.js';
    const loader = base.startsWith('view_') ? 'jsx' : 'js';
    const source = read(base + '_source.' + loader);
    const built = name === 'LessonMapView' ? buildFirstWaveModule(name, source)
      : name === 'SidebarPanels' ? require('../_build_view_sidebar_panels_module.js').buildSidebarPanelsModule(source)
      : name === 'TourRuntime' ? require('../_build_view_spotlight_tour_module.js').buildSpotlightTourModule(source)
      : transformSync(source, { loader, target: 'es2020', charset: 'utf8', minify: true, legalComments: 'inline' }).code;
    assert(read(file) === built, 'Rebuild ' + file);
  }
  for (const file of files) {
    const bytes = read(file);
    for (const dir of ['desktop/web-app/build', 'desktop/app-build']) {
      if (fs.existsSync(dir)) assert(read(path.join(dir, file)) === bytes, 'Mirror drift in ' + dir + '/' + file);
    }
    assert.deepEqual(manifest.assets[file], expected.assets[file], 'Stale manifest for ' + file);
    const pin = crypto.createHash('sha256').update(bytes).digest('hex').slice(0, 8);
    assert(host.includes(file + '?v=' + pin), 'Stale host pin for ' + file);
  }
  console.log(files.length + ' modules checked for mirror, manifest and pin consistency.');
}

function section(start, end) {
  const a = host.indexOf(start);
  const b = host.indexOf(end, a + start.length);
  assert(a >= 0 && b > a, 'Review loader fixture boundary ' + start);
  return host.slice(a, b);
}

// Run the actual registry, delivery gate, retry and lazy entry points after boot.
// Supply only the surrounding environment and disable external fallback traffic.
function fixture(desktop) {
  return [
    read('browser_delivery_policy.js'),
    'const _alloBrowserDeliveryManifest=' + JSON.stringify(manifest) + ';',
    'const desktop=' + desktop + '; window.AlloModules={};',
    'const __alloBrowserDelivery=_alloCreateBrowserDeliveryPolicy(_alloBrowserDeliveryManifest, ' +
      '{baseUrl:location.href,usesLocalModuleAssets:desktop,isDesktopBundledApp:desktop});',
    'const localizeModuleUrl=url=>desktop?url.replace("https://alloflow-cdn.pages.dev/","./"):url;',
    'const pluginCdnVersion="fixture", moduleFallbackUrl=()=>null;',
    section('var __alloModuleRegistry = (window.__alloModuleRegistry', 'window.__alloModuleOwnerForKey = function'),
    section('var __alloLazyEnsurePromises =', 'window.__alloEnsureWordAudioShardClient ='),
    section('window.__alloLazyVoiceCommandsView =', 'window.__alloEnsurePacketExports ='),
    section('window.__alloLazyLessonMapView =', 'window.__alloLazyLiveShareView ='),
    section('window.__alloEnsureSidebarPanels = () =>', '\n'),
    'window.loadTour = () => { ' + section("loadModule('ViewSpotlightTourModule', 'https://", '\n') + ' };',
    ...Object.entries(featureScripts).map(([key, [file]]) => {
      const call = section("loadModule('" + key + "', 'https://alloflow-cdn.pages.dev/" + file, ');');
      return 'window.load' + key + ' = () => { ' + call + '); };';
    }),
    '__alloBootstrappingModules=false;',
  ].join('\n');
}

// Compile the real host gates and their prop lists, substituting only the
// surrounding component state. Missing props should fail in the browser.
// Extract destructured parameter names from an object-literal prop body, handling
// inline computed values like `sidebarHasPaste: isWide && !isFullscreen`.
function paramNamesFromObjectBody(body) {
  const acorn = require('acorn');
  const ast = acorn.parse('({' + body + '})', { ecmaVersion: 'latest' });
  const obj = ast.body[0].expression;
  const names = new Set();
  const collectRefs = (node) => {
    if (!node || typeof node !== 'object') return;
    if (node.type === 'Identifier') { names.add(node.name); return; }
    if (node.type === 'MemberExpression' || node.type === 'OptionalMemberExpression') {
      collectRefs(node.object);
      if (node.computed) collectRefs(node.property);
      return;
    }
    for (const key of Object.keys(node)) {
      if (key === 'loc' || key === 'start' || key === 'end' || key === 'range') continue;
      const val = node[key];
      if (Array.isArray(val)) val.forEach(collectRefs);
      else if (val && typeof val === 'object') collectRefs(val);
    }
  };
  for (const prop of obj.properties || []) {
    if (prop.type === 'Property' && prop.shorthand && prop.key && prop.key.type === 'Identifier') {
      names.add(prop.key.name);
    } else if (prop.type === 'Property') {
      collectRefs(prop.value);
    } else if (prop.type === 'SpreadElement') {
      collectRefs(prop.argument);
    }
  }
  return Array.from(names).join(', ');
}

function workspaceFixture() {
  const code = [section('function _alloWatchModuleChanges(', '// NOTE_TAKING_HOST_READINESS_START')];
  for (const view of modules.SidebarPanels.slice(1)) {
    const end = '</CDNModuleGate>';
    const jsx = section('<CDNModuleGate moduleKey="SidebarPanels.' + view + '"', end) + end;
    const props = jsx.match(/React\.createElement\(View, \{([^}]+)\}/);
    assert(props, 'Review host prop list for ' + view);
    code.push('window.' + view + ' = ({' + paramNamesFromObjectBody(props[1]) + '}) => (' + jsx + ');');
  }
  return transformSync(code.join('\n'), { loader: 'jsx', format: 'iife' }).code;
}

async function exerciseWorkspace(page) {
  await page.addScriptTag({ content: workspaceFixture() });
  await page.evaluate(() => {
    const icon = () => null;
    window.workspace = (name, props = {}) => window.root.render(React.createElement(window[name], {
      t: key => key, FileText: icon, FolderOpen: icon, Sparkles: icon, BookOpen: icon, History: icon,
      Search: icon, SkeletonLoader: icon, Lightbulb: icon, Save: icon, Lock: icon, Loader2: icon,
      history: [], stickers: [], ...props,
    }));
    window.workspace('EmptyWorkspaceView', { _alloStudentExploring: true, setShowLearningHub: v => window.explored = v });
  });
  await page.locator('[data-allo-explore-open]').click();
  assert(await page.evaluate(() => window.explored));
  await page.evaluate(() => window.workspace('OutputAnnotationTools', {
    isTeacherMode: true, annotateOpen: true, annotationMode: 'draw', annotationUndoCount: 1,
    handleAnnotationUndo: () => window.undone = true, setAnnotationMode: v => window.mode = v,
    setAnnotateOpen: v => window.annotating = v,
  }));
  await page.locator('[data-allo-undo-btn]').click();
  await page.locator('[data-annotate-toggle]').click();
  assert.deepEqual(await page.evaluate(() => [window.undone, window.mode, window.annotating]), [true, '', false]);
  await page.evaluate(() => window.workspace('GenerationProgressView', {
    generationStep: 'Fixture', processingProgress: { current: 1, total: 4 }, helpfulHint: 'Example hint',
  }));
  assert.match(await page.locator('[data-help-key="gen_loading_hint"]').innerText(), /Example hint/);
  assert.match(await page.locator('#app').innerText(), /25%/);
  await page.evaluate(() => {
    window.showSave = invalid => window.workspace('SaveProjectForm', {
      isTeacherMode: true, saveType: 'teacher', teacherSaveScope: 'full', saveFileName: 'Sample',
      saveEncryptPassword: 'sample-test', saveEncryptPasswordConfirm: invalid ? 'mismatch' : 'sample-test',
      _saveEncryptMismatch: invalid, _saveEncryptInvalid: invalid, isProjectSaving: false,
      executeSaveFile: () => window.saved = true,
    });
    window.showSave(true);
  });
  const confirm = page.locator('#save-project-encrypt-confirm');
  await confirm.press('Enter');
  assert(await page.locator('#app button[aria-busy]').isDisabled());
  assert(!await page.evaluate(() => window.saved));
  await page.evaluate(() => window.showSave(false));
  await page.locator('#app button[aria-busy]:enabled').waitFor();
  await confirm.press('Enter');
  assert(await page.evaluate(() => window.saved));
  const progress = await page.evaluate(() => window.AlloModules.TourRuntime.buildTourNavigator({
    TOUR_SECTIONS: [{ id: 'intro', label: 'Intro', ids: ['start'] }],
    tourSteps: [{ id: 'start', title: 'Start', text: 'Start here' }], tourSection: 'intro',
    tourStep: 0, tourSkipped: [],
  }).progress);
  assert.deepEqual(progress, { current: 1, total: 1, label: 'Intro' });
}

async function exerciseViews(page) {
  await page.evaluate(() => {
    const View = window.AlloModules.LessonMapView;
    window.root = ReactDOM.createRoot(document.getElementById('app'));
    window.root.render(React.createElement(View, {
      inputText: '', gradeLevel: '4th Grade', history: [], isTeacherMode: true, aiTextAvailable: false,
      ...View.createWorkspaceActions({
        gradeLevel: '4th Grade', openFluencyItem: item => window.item = item,
        setLessonMapSurface: value => window.surface = value,
      }),
    }));
  });
  await page.locator('[data-lesson-map-branch="packets"]').click();
  await page.locator('[data-lesson-map-packet="math-fluency"]').click();
  assert.deepEqual(await page.evaluate(() => [window.item?.type, window.item?.config.grade, window.surface]),
    ['math-fluency-probe', '4th Grade', 'viewer']);
  await page.evaluate(() => {
    window.root.render(React.createElement(window.AlloModules.VoiceCommandsView, {
      showDock: true, t: () => '', stopVoice: () => { window.stopped = true; },
      stopAudio: React.createElement('button'), handleVoiceQuickCommand: () => {},
    }));
  });
  await page.locator('[data-voice-dock-stop]').click();
  assert.equal(await page.evaluate(() => window.stopped), true);
}

async function exerciseAnnotationsAndReading(page) {
  const layers = section('const suite = window.AlloModules?.AnnotationSuite;', '})()}');
  const code = transformSync(`
    window.drawings = [];
    window.makeLayers = (isTeacherMode, stickers) => {
      const annotationMode = 'draw', drawColor = 'red', drawWidth = 3, drawShape = 'line';
      const studentNickname = 'Finch', voiceRecording = null, showAnnotationSidebar = false;
      const handleAiSafetyFlag = null, handleVoiceRecordingStop = null, handleVoiceRecordingCancel = null;
      const handleImportAnnotations = null, contentAreaRef = { current: null }, playSound = () => {};
      const setStickers = update => { window.drawings = update(window.drawings); };
      ${layers}
    };`, { loader: 'jsx' }).code;
  await page.addScriptTag({ content: code });
  const permissions = await page.evaluate(() => {
    const items = [{ id: 't', author: 'teacher' }, { id: 's', author: 'student' }];
    window.drawings = items;
    const student = window.makeLayers(false, items);
    student.props.onSidebarDelete('t');
    student.props.onSidebarDelete('s');
    const remaining = window.drawings.map(a => a.id);
    window.makeLayers(true, window.drawings).props.onSidebarDelete('t');
    window.root.render(window.makeLayers(false, []));
    return [remaining, window.drawings.length];
  });
  assert.deepEqual(permissions, [['t'], 0]);
  const surface = page.locator('[data-allo-anno][role="group"]').first();
  for (const [type, x] of [['pointerdown', 10], ['pointermove', 50], ['pointerup', 50]]) {
    await surface.dispatchEvent(type, { pointerId: 1, pointerType: 'mouse', button: 0, clientX: x, clientY: x });
  }
  assert.deepEqual(await page.evaluate(() => window.drawings.map(a => [a.kind, a.author])), [['draw', 'student']]);
  const result = await page.evaluate(() => {
    let items = [], opens = 0;
    const actions = window.AlloModules.ReadingLibrary.createHistoryActions({
      t: () => '', setHistory: update => { items = update(items); }, onPassageAdded: () => { opens++; }
    });
    const book = { slug: 'sample', title: 'Sample' };
    for (let i = 0; i < 2; i++) {
      actions.onSaveToLesson(book);
      actions.onSaveReadingSet({ schema: 'allo-reading-set@1', books: [book] });
    }
    actions.onOpenInDocBuilder({ text: '' });
    actions.onOpenInDocBuilder({ text: 'Passage', attribution: 'Sample credit' });
    return [items.map(item => item.type), items.at(-1).data, opens];
  });
  assert.deepEqual(result, [['readingBook', 'readingSet', 'simplified'], 'Passage\n\n\u2014 Sample credit', 1]);
}

async function exerciseHelpAndDragging(page) {
  // Exercise the host capture listeners and real Help Mode styles with native controls.
  assert(!host.includes('__alloInitialDisabledControlsHandled'));
  const listeners = section('const handleHelpClick = (e) => {', '}, [isHelpMode, tourSteps, _tourRuntime]);');
  await page.evaluate(code => {
    const controls = document.createElement('section');
    controls.id = 'disabled-fixture';
    controls.innerHTML = '<button disabled>Unavailable</button><input disabled><textarea disabled></textarea><select disabled></select>';
    document.body.prepend(controls);
    const button = controls.firstChild;
    window.helpChecks = { clicks: 0, described: 0 };
    button.onclick = () => window.helpChecks.clicks++;
    button.click();
    const restore = window.AlloModules.TourRuntime.installHelpStyles('light');
    const detach = new Function('describe', '_tourRuntime', code)(target => {
      if (target === button) window.helpChecks.described++;
    }, null);
    window.endHelp = () => { detach(); restore(); };
  }, listeners);
  const disabled = page.locator('#disabled-fixture :disabled');
  assert.equal(await disabled.count(), 4);
  const rect = await disabled.first().boundingBox();
  await page.mouse.click(rect.x + 5, rect.y + 5);
  assert.deepEqual(await page.evaluate(() => {
    window.endHelp();
    document.querySelector('#disabled-fixture button').click();
    return window.helpChecks;
  }), { clicks: 0, described: 1 });
  assert.equal(await disabled.count(), 4);
  await page.evaluate(() => {
    document.querySelector('#disabled-fixture').remove();
    const chat = document.createElement('div');
    chat.style.cssText = 'position:fixed;width:320px;height:448px';
    chat.id = 'drag-fixture';
    document.body.appendChild(chat);
    window.root.render(React.createElement(window.AlloModules.SocraticChat.DragLayer, {
      socraticChatRef: { current: chat }, socraticDragOffset: { current: { x: 5, y: 10 } },
      socraticLivePos: { current: {} }, setSocraticPosition: pos => { window.lastDrag = pos; },
      setIsSocraticDragging: value => { window.dragging = value; }
    }));
  });
  const layer = page.locator('#app .cursor-grabbing');
  await layer.dispatchEvent('mousemove', { clientX: 1, clientY: 2 });
  await page.waitForFunction(() => document.getElementById('drag-fixture').style.left === '8px');
  await layer.dispatchEvent('mouseup');
  assert.deepEqual(await page.evaluate(() => [window.lastDrag, window.dragging]), [{ x: 8, y: 8 }, false]);
  await layer.dispatchEvent('touchmove', { touches: [{ identifier: 1, clientX: 105, clientY: 70 }] });
  await layer.dispatchEvent('touchend');
  assert.deepEqual(await page.evaluate(() => window.lastDrag), { x: 100, y: 60 });
  await page.evaluate(() => document.getElementById('drag-fixture').remove());
}

async function exerciseWorkspaceControls(page) {
  await page.evaluate(() => {
    const { WorkspacePaneTabs } = window.AlloModules.SidebarTabsNav;
    function Workspace() {
      const [workspacePane, setWorkspacePane] = React.useState('create');
      return React.createElement(WorkspacePaneTabs, {
        workspacePane, setWorkspacePane, t: () => '', materialsTabLabel: 'Materials',
        handleSetActiveSidebarTabToCreate() {}, setActiveSidebarTab() {}, setIsHistoryPulsing() {}
      });
    }
    window.root.render(React.createElement(Workspace));
  });
  await page.locator('#workspace-tab-create').focus();
  for (const [key, pane] of [['ArrowRight', 'preview'], ['End', 'history'], ['ArrowRight', 'create'], ['ArrowLeft', 'history'], ['Home', 'create']]) {
    await page.keyboard.press(key);
    await page.locator('#workspace-tab-' + pane + '[aria-selected="true"]:focus').waitFor();
  }
  await page.evaluate(() => {
    window.root.render(React.createElement(window.AlloModules.TourRuntime.HelpModeBanner, {
      t: () => '', theme: 'contrast', onExit() { window.exitedHelp = true; },
      setIsHelpMode() {}, setSpotlightMessage() {}, setTourStep() {}, setTourSection() {},
      setCustomTourSteps(steps) { window.studentSteps = steps; },
      setRunTour(run) { window.startedTour = run; }
    }));
  });
  await page.locator('[data-help-banner-exit]').click();
  assert(await page.evaluate(() => window.exitedHelp));
  await page.locator('[data-help-banner-tour]').click();
  assert(await page.evaluate(() => window.startedTour && window.studentSteps.length === 5));
}

async function smoke(browser, desktop) {
  const page = await browser.newPage({ serviceWorkers: 'block' });
  page.setDefaultTimeout(7000);
  const errors = [], requests = [];
  page.on('pageerror', e => { errors.push(e.message); console.error(e.message); });
  const base = desktop ? 'http://127.0.0.1:3333/app/index.html' : 'https://classroom.example/';
  const prefix = desktop ? new URL('.', base).href : 'https://alloflow-cdn.pages.dev/';
  let corrupt = true;
  await page.context().route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.href === base) return route.fulfill({ contentType: 'text/html', body: '<meta charset="utf-8"><div id="app"></div>' });
    const file = files.find(f => prefix + f === url.origin + url.pathname);
    if (!file) {
      errors.push('Unexpected URL ' + url.href);
      return route.abort();
    }
    requests.push(file);
    const bytes = read((desktop ? 'desktop/web-app/public/' : '') + file);
    return route.fulfill({ contentType: 'application/javascript', headers: { 'Access-Control-Allow-Origin': '*' },
      body: bytes + (corrupt ? '\nwindow.tampered=true;' : '') });
  });
  await page.goto(base);
  for (const name of ['react', 'react-dom']) {
    await page.addScriptTag({ path: 'desktop/web-app/node_modules/' + name + '/umd/' + name + '.production.min.js' });
  }
  await page.addScriptTag({ content: fixture(desktop) });
  assert.deepEqual(errors, []);
  assert.deepEqual(requests, []);
  await page.evaluate(() => window.__alloLazyLessonMapView());
  await page.waitForFunction(() => window.__alloModuleRegistry.LessonMapView?.status === 'failed');
  assert(await page.evaluate(() => !window.tampered && !window.AlloModules.LessonMapView));
  assert.deepEqual(requests, ['view_lesson_map_module.js']);
  corrupt = false;
  await page.evaluate(() => window.__alloRetryModule('LessonMapView'));
  await page.evaluate(() => window.__alloLazyVoiceCommandsView());
  await page.waitForFunction(() => window.AlloModules.LessonMapView && window.AlloModules.VoiceCommandsView);
  await exerciseViews(page);
  await page.evaluate(() => window.loadTour());
  await page.waitForFunction(() => !!window.AlloModules.TourRuntime);
  await exerciseWorkspace(page);
  for (const [name, [, ...methods]] of Object.entries(modules)) {
    const ok = await page.evaluate(async ({ name, methods }) => {
      const ensure = window['__alloEnsure' + name];
      if (name === 'SidebarPanels' || name === 'TourRuntime') {
        if (!window.AlloModules[name]) return false;
      } else if (ensure) {
        const [a, b] = await Promise.all([ensure(), ensure()]);
        if (a !== b || a !== window.AlloModules[name]) return false;
      } else if (typeof window.AlloModules[name] !== 'function') return false;
      return methods.every(key => typeof window.AlloModules[name][key] === 'function');
    }, { name, methods });
    assert(ok, name + ' registration or API mismatch');
  }
  await page.evaluate(() => { window.AlloLanguageContext = React.createContext({ t: key => key }); });
  for (const [key, [, ...methods]] of Object.entries(featureScripts)) {
    await page.evaluate(({ key, methods }) => {
      // An earlier view must not mask a missing shared renderer.
      for (const name of methods) if (name.startsWith('render')) delete window.AlloModules[name];
      window['load' + key]();
    }, { key, methods });
    await page.waitForFunction(name => !!window.AlloModules[name], key);
    const missing = await page.evaluate(names => names.filter(name =>
      typeof name.split('.').reduce((value, part) => value?.[part], window.AlloModules) !== 'function'
    ), methods);
    assert.deepEqual(missing, [], key + ' export mismatch');
  }
  assert(await page.evaluate(() => typeof window.AlloModules.SidebarPanels.GeneratorActionsView.createToolCatalog === 'function'));
  const rewards = await page.evaluate(() => {
    const build = window.AlloModules.SchoolRewards.SchoolRewardsPanel.buildRecognition;
    const reward = { id: 'one', reasonId: 'practice', at: 100 };
    const past = { rows: { Finch: { ids: ['previous'], reasons: { Practice: 1 }, lastAt: 50 } } };
    return build([{ name: 'Finch', havenRewards: [reward, reward] }], 'current',
      { sessions: { current: past, earlier: past } }, value => value, [{ id: 'practice', label: 'Practice' }]);
  });
  assert.equal(rewards.sessionCount, 2);
  assert.deepEqual(rewards.rows, [{ codename: 'Finch', total: 2, sessions: 2, lastAt: 100,
    reasons: [{ label: 'Practice', count: 2 }] }]);
  await exerciseAnnotationsAndReading(page);
  await exerciseHelpAndDragging(page);
  await exerciseWorkspaceControls(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.evaluate(() => window.root.render(React.createElement(window.AlloModules.AlloBot, {
    accessoryFromView: true, activeView: 'output', generatedContent: { type: 'word-sounds' },
    hasSeenBotIntro: true, canPlayIntro: false, disableAnimations: true, soundEnabled: false
  })));
  await page.locator('[data-accessory-name="Phoneme Phones"]').first().waitFor({ state: 'attached' });
  await page.evaluate(() => window.root.render(React.createElement(window.AlloModules.DiceOverlay, {
    result: 18, onComplete: () => {}
  })));
  const faces = page.locator('[data-adventure-dice] .face');
  await faces.first().waitFor({ state: 'attached' });
  assert.equal(await faces.count(), 20);
  assert.deepEqual(await faces.last().evaluate(face => [
    getComputedStyle(face).position, getComputedStyle(face.closest('.dice')).transformStyle,
    getComputedStyle(face.closest('.dice-container')).perspective
  ]), ['absolute', 'preserve-3d', '1200px']);
  await page.evaluate(() => window.root.render(null));
  await page.locator('#dice-3d-styles').waitFor({ state: 'detached' });
  assert.deepEqual(errors, []);
  assert.deepEqual(requests.slice(1).sort(), [...files].sort());
  await page.close();
  console.log((desktop ? 'Desktop' : 'Hosted') + ' fixture passed registration, deduplication, integrity, retry, fluency, voice, workspace and tour checks.');
}

async function main() {
  checkArtifacts();
  const browser = await chromium.launch();
  try {
    for (const desktop of [false, true]) await smoke(browser, desktop);
  } finally { await browser.close(); }
  checkArtifacts();
}
main().catch(error => { console.error(error); process.exitCode = 1; });
