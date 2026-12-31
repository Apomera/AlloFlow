import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { sliceBetween } from './helpers/anchored_slice.js';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
let React, createRoot, act, host, root;

beforeAll(() => {
  React = require(resolve('desktop/web-app/node_modules/react'));
  ({ createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client')));
  act = React.act;
  globalThis.React = window.React = React;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  loadAlloModule('view_lesson_map_module.js');
  loadAlloModule('image_asset_editor_module.js');
  loadAlloModule('view_resource_context_module.js');
});

afterEach(() => {
  if (root) act(() => root.unmount());
  host?.remove();
  root = null;
  host = null;
  localStorage.clear();
});

function mount(Component, props) {
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
  act(() => { root.render(React.createElement(Component, props)); });
}

describe('UI Complexity D1 Stage 1 — content-first resource screen', () => {
  it('collapses LessonMapRail into one compact row with resource switcher and consolidated More menu', () => {
    const history = [
      { id: 'r1', type: 'simplified', title: 'Adapted Reading' },
      { id: 'r2', type: 'glossary', title: 'Vocabulary' },
      { id: 'r3', type: 'quiz', title: 'Check Understanding' },
      { id: 'r4', type: 'outline', title: 'Organizer' },
    ];
    const onOpenResource = vi.fn();
    const onOpenAiSettings = vi.fn();
    const onStartWalkthrough = vi.fn();
    const onOpenTeachLive = vi.fn();
    const onOpenDeliver = vi.fn();
    const onExitToFullWorkspace = vi.fn();

    mount(window.AlloModules.LessonMapRail, {
      history,
      activeResourceId: 'r1',
      aiTextAvailable: false,
      onOpenResource,
      onOpenAiSettings,
      onStartWalkthrough,
      onOpenTeachLive,
      onOpenDeliver,
      onExitToFullWorkspace,
    });

    // Only the active resource chip is rendered at top level (not 4 separate chips)
    expect(host.querySelectorAll('[data-lesson-map-rail-item]').length).toBe(1);
    expect(host.querySelector('[data-lesson-map-rail-picker="simplified"]')).toBeTruthy();
    // Secondary actions live inside the single More menu rather than cluttering the bar
    expect(host.querySelector('[data-lesson-map-rail-connect-ai]')).toBeNull();
    expect(host.querySelector('[data-lesson-map-rail-walkthrough]')).toBeNull();
    expect(host.querySelector('[data-lesson-map-rail-live]')).toBeNull();
    expect(host.querySelector('[data-lesson-map-rail-full]')).toBeNull();

    // Opening the resource switcher shows all 4 built resources and Escape closes it
    act(() => host.querySelector('[data-lesson-map-rail-picker="simplified"]').click());
    expect(host.querySelectorAll('[data-lesson-map-rail-switcher-menu] [data-lesson-map-rail-item]').length).toBe(4);
    act(() => { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); });
    expect(host.querySelector('[data-lesson-map-rail-switcher-menu]')).toBeNull();

    // Opening More exposes Connect AI, Preview Walkthrough, Teach Live, Print / Share, Full Workspace
    act(() => host.querySelector('[data-lesson-map-rail-more]').click());
    expect(host.querySelector('[data-lesson-map-rail-connect-ai]')).toBeTruthy();
    expect(host.querySelector('[data-lesson-map-rail-walkthrough]')).toBeTruthy();
    expect(host.querySelector('[data-lesson-map-rail-live]')).toBeTruthy();
    expect(host.querySelector('[data-lesson-map-rail-print]')).toBeTruthy();
    expect(host.querySelector('[data-lesson-map-rail-full]')).toBeTruthy();
  });

  it('keeps ResourceImagesPanel compact and hides AI-off note until expanded', () => {
    const prevImgGen = window.AlloImageGeneration;
    window.AlloImageGeneration = { isEnabled: () => false, subscribe: () => () => {} };
    try {
      const resource = { id: 'img-1', type: 'image', data: { panels: [{ imageUrl: 'data:image/png;base64,abc', caption: 'Plant' }] } };
      mount(window.AlloModules.ResourceImagesPanel, { resource, onUpdateResource: vi.fn() });
      expect(host.textContent).not.toContain('AI image generation is off');
      act(() => host.querySelector('[data-resource-images] button').click());
      expect(host.textContent).toContain('AI image generation is off');
    } finally {
      window.AlloImageGeneration = prevImgGen;
    }
  });

  it('omits duplicate prev/next buttons in ResourceClarityFooter when hideNavButtons is true', () => {
    const history = [{ id: 'a', title: 'First' }, { id: 'b', title: 'Second' }, { id: 'c', title: 'Third' }];
    mount(window.AlloModules.ResourceContext.ResourceClarityFooter, {
      resource: history[1],
      history,
      index: 1,
      teacher: true,
      sync: false,
      hasPrev: true,
      hasNext: true,
      hideNavButtons: true,
      onNavigate: vi.fn(),
      t: k => k,
    });
    expect(host.textContent).toContain('Resource 2 of 3');
    expect(host.querySelector('[data-resource-sharing-check]')).toBeTruthy();
    expect(host.querySelector('button[aria-label^="Previous resource"]')).toBeNull();
    expect(host.querySelector('button[aria-label^="Next resource"]')).toBeNull();
  });

  it('uses the same translated lesson titles on the shelf and the host, and hides duplicate navigation', () => {
    const anti = readFileSync(resolve('AlloFlowANTI.txt'), 'utf8');
    const english = JSON.parse(readFileSync(resolve('ui_strings.js'), 'utf8'));
    const titles = { simplified: 'Adapted Reading', glossary: 'Vocabulary & Visuals', quiz: 'Check Understanding' };
    const headingSource = sliceBetween(anti, '  const activityHeading =', '  const lessonContextLabel =', { file: 'AlloFlowANTI.txt' });
    const heading = new Function('activeView', 't', 'isTeacherMode', 'lessonMapMode', 'isCompareMode', 'generatedContent',
      headingSource + '\nreturn activityHeading;');
    const t = key => key.split('.').reduce((value, part) => value?.[part], english) ?? key;
    const history = Object.keys(titles).map(type => ({ id: type + '-1', type, title: 'Resource ' + type }));
    mount(window.AlloModules.LessonMapView, { history, t, isTeacherMode: true, aiTextAvailable: false });
    for (const [type, label] of Object.entries(titles)) {
      const key = 'lesson_map.box_teacher_' + type + '_title';
      expect(t(key)).toBe(label);
      expect(heading(type, t, true, true, false, {})).toBe(label);
      expect(heading(type, k => k === key ? 'Translated ' + label : k, true, true, false, {})).toBe('Translated ' + label);
      expect(anti.split('\n').some(line => line.includes("activeView === '" + type + "' ?") && line.includes('{activityHeading}'))).toBe(true);
      expect(host.querySelector('[data-lesson-map-shelf-open="' + type + '"]').textContent).toContain(label);
    }
    expect(anti).toContain("hideNavButtons:Boolean((isTeacherMode && lessonMapMode && lessonMapSurface === 'viewer') || isSyncMode)");
  });

  it('unifies header display dialog title with Reading settings and folds secondary groups behind disclosures (D3)', () => {
    const header = readFileSync(resolve('view_header_source.jsx'), 'utf8');
    expect(header).toContain('id="header-text-settings-title" className="font-bold text-sm">{t(\'settings.reading_settings\')');
    expect(header).toContain('data-header-reading-aids-fold open={Boolean(focusMode || syllablesOn || readingRulerOn)}');
    expect(header).toContain('data-header-theme-overlay-fold open={Boolean(readingTheme !== \'default\' || colorOverlay !== \'none\')}');
  });

  it('fixes Phase 1 browser defects #5 (SEL explainer persistence), #8 (empty-landing FAB), and #9 (STEM Cloudflare links gate)', () => {
    const selHub = readFileSync(resolve('sel_hub/sel_hub_module.js'), 'utf8');
    expect(selHub).toContain("if (!seen && selTeacherView)");
    expect(selHub).toContain("if (selTeacherView) localStorage.setItem('alloflow_sel_seen_ephemeral_explainer', '1')");

    const stemHub = readFileSync(resolve('stem_lab/stem_lab_module.js'), 'utf8');
    expect(stemHub).toContain('_stemClassAuthoring && React.createElement("button", {');

    const anti = readFileSync(resolve('AlloFlowANTI.txt'), 'utf8');
    expect(anti).toContain("{(!isTeacherMode || !!generatedContent || !!String(inputText || '').trim() || isFabExpanded");
  });

  it('exits free-form isInteractiveMap mode on student devices when an interactive organizer activity is armed', () => {
    const anti = readFileSync(resolve('AlloFlowANTI.txt'), 'utf8');
    expect(anti).toContain('if (!isChallengeActive || sessionData?.forceStatic || sessionData?.interactiveOrganizer?.type) setIsInteractiveMap(false);');
    expect(anti).toContain('if (syncedGameData) setVennGameData(syncedGameData);\n      setIsInteractiveMap(false);\n      setter(true);');
  });

  it('defaults Teach Live to Class Mailbox / Mailbox Lite while keeping P2P Live Share with relay limits', () => {
    loadAlloModule('view_cold_path_screens_module.js');
    loadAlloModule('view_share_session_surfaces_module.js');

    mount(window.AlloModules.SessionStartOptionsView, {
      X: () => null,
      onOpenLiveShare: vi.fn(),
      onOpenShareLater: vi.fn(),
      setMbPanelOpen: vi.fn(),
      setShowLiveLessonPrep: vi.fn(),
      setShowSessionStartOptions: vi.fn(),
      startClassSession: vi.fn(),
      standardRoute: 'firebase',
      t: () => '',
    });

    const cards = Array.from(host.querySelectorAll('[data-session-start-card]'));
    expect(cards[0].hasAttribute('data-session-start-mailbox')).toBe(true);
    expect(cards[0].getAttribute('data-session-start-primary')).toBe('mailbox');
    expect(cards[1].hasAttribute('data-session-start-live-share')).toBe(true);
    expect(cards[1].querySelector('[data-session-start-p2p-limits]')).toBeTruthy();

    act(() => root.unmount());
    host.remove();
    root = null;
    host = null;

    const noop = () => {};
    mount(window.AlloModules.ClassMailboxSetupView, {
      X: () => null, Copy: () => null, ExternalLink: () => null, Eye: () => null, EyeOff: () => null,
      FolderDown: () => null, Maximize: () => null, Printer: () => null, Sparkles: () => null, ClipboardList: () => null,
      mbConfig: null, mbLive: null, pendingMailboxShare: null,
      mbAdminInput: '', mbUrlInput: '', mbStatus: '', mbBusy: false,
      setMbAdminInput: noop, setMbUrlInput: noop, setMbStatus: noop, setMbPanelOpen: noop,
      t: () => '',
    });
    const liteBtn = Array.from(host.querySelectorAll('button')).find(b => b.textContent.includes('Mailbox Lite'));
    const fullBtn = Array.from(host.querySelectorAll('button')).find(b => b.textContent.includes('Full mailbox'));
    expect(liteBtn?.getAttribute('aria-pressed')).toBe('true');
    expect(fullBtn?.getAttribute('aria-pressed')).toBe('false');
  });

  it('folds secondary Hub controls behind More options (D7) and wires Packets Lite Class PIN', () => {
    const edHub = readFileSync(resolve('view_educator_hub_modal_source.jsx'), 'utf8');
    const lrnHub = readFileSync(resolve('view_learning_hub_modal_source.jsx'), 'utf8');
    expect(edHub).toContain('data-hub-more-options="true"');
    expect(lrnHub).toContain('data-hub-more-options="true"');
    const pktHtml = readFileSync(resolve('packets-class.html'), 'utf8');
    expect(pktHtml).toContain('id="lite-use-pin"');
    expect(pktHtml).toContain('id="lite-class-pin-banner"');
  });

  it('guards D2 Lesson Map resume, Header Escape & XP role gating, SEL tab folds, forge dedup, and HostHandlers AI gate', () => {
    const anti = readFileSync(resolve('AlloFlowANTI.txt'), 'utf8');
    expect(anti).toContain("options?.workspace || ((guidedMode || lessonMapMode) ? 'guided' : 'full')");
    expect(anti).toContain('{ resetGuidedProgress(); setLessonMapMode(false); setGuidedMode(true); }');
    expect(anti.match(/'stem_lab\/stem_tool_forge\.js'/g)?.length || 0).toBe(1);

    const header = readFileSync(resolve('view_header_source.jsx'), 'utf8');
    expect(header).toContain('onEscapeExpandedHeader');
    expect(header).toContain('{!isTeacherMode && (\n                  <button type="button"\n                      onClick={handleSetShowXPModalToTrue}');

    for (const selFile of ['sel_hub/sel_tool_mindfulness.js', 'sel_hub/sel_tool_emotions.js', 'sel_hub/sel_tool_advocacy.js', 'sel_hub/sel_tool_selfadvocacy.js']) {
      expect(readFileSync(resolve(selFile), 'utf8')).toContain("'data-sel-more-tabs': 'true'");
    }

    const hostHandlers = readFileSync(resolve('host_handlers_source.jsx'), 'utf8');
    expect(hostHandlers).not.toContain("conceptSortAutoRemoveWords && typeof __d.callGeminiImageEdit === 'function'");
    expect(hostHandlers).toContain("window.__alloAiUsable('image', __d.callGeminiImageEdit)");
  });

  it('keeps Live Session Dock cohesively integrated without redundant controls and preserves 44px / 320px reflow fixes', () => {
    const dock = readFileSync(resolve('view_live_session_dock_source.jsx'), 'utf8');
    expect(dock).toContain('data-live-dock-show-qr="true"');
    expect(dock).toContain('data-live-dock-open-teaching-workspace="true"');
    expect(dock).toContain('data-live-dock-run-grid="true"');
    expect(dock).toContain('data-live-dock-guide-grid="true"');
    expect(dock).toContain('data-live-dock-culture-grid="true"');
    const guideSection = sliceBetween(dock, 'data-live-dock-guide-grid="true"', 'data-live-dock-culture-grid="true"', { file: 'view_live_session_dock_source.jsx' });
    expect(guideSection).not.toContain('handleSetShowGroupModalToTrue');

    const sessionModal = readFileSync(resolve('view_session_modal_source.jsx'), 'utf8');
    expect(sessionModal).toContain('data-session-open-live-dock="true"');
    expect(sessionModal.match(/data-session-open-live-dock="true"/g)?.length || 0).toBe(1);

    const header = readFileSync(resolve('view_header_source.jsx'), 'utf8');
    expect(header).toContain("typeof onOpenLiveDock === 'function' ? onOpenLiveDock() : setShowSessionModal(true)");

    const anti = readFileSync(resolve('AlloFlowANTI.txt'), 'utf8');
    expect(anti).toContain('data-live-dock-launcher="true"');
    expect(anti).toContain('onOpenLiveDock={() => { setShowSessionModal(false); setShowLiveDock(true); }}');
    expect(anti).toContain('onOpenLiveDock={() => { if (activeSessionCode || p2pLiveAdapter?.code) { setShowLiveDock(true); } else if (p2pLiveRoomCode) { setShowLiveSharePanel(true); setP2pExpandRequestId(n => n + 1); } }}');
    expect(anti).toContain('onOpenTeachLive: () => (activeSessionCode ? setShowLiveDock(true) : setShowSessionStartOptions(true))');
    expect(anti).toContain('zIndex:45,minHeight:44');

    const testPrep = readFileSync(resolve('test_prep_hub_source.jsx'), 'utf8');
    expect(testPrep).not.toMatch(/\bmin-h-(?:8|9|10)\b/);

    expect(readFileSync(resolve('packets-qr.css'), 'utf8')).toContain('max-width: 100%;');
    expect(readFileSync(resolve('packets-qr.js'), 'utf8')).toContain("langSel.style.maxWidth = '100%'");
    expect(readFileSync(resolve('packets-literacy-cbm.js'), 'utf8')).toContain("langSel.style.maxWidth = '100%'");
  });

  it('keeps the translated Map title and resource actions in both rail layouts', () => {
    const labels = {
      'lesson_map.title': 'خريطة الدرس',
      'lesson_map.rail_back': '← خريطة الدرس',
      'common.expand': 'توسيع',
      'common.collapse': 'طي',
      'resource_nav.previous': 'المورد السابق',
      'resource_nav.next': 'المورد التالي',
    };
    mount(window.AlloModules.LessonMapRail, {
      history: [{ id: 'a', type: 'simplified' }, { id: 'b', type: 'quiz' }],
      t: key => labels[key] || key,
    });
    const q = selector => host.querySelector(selector);
    const checkPager = () => {
      expect(q('[data-lesson-map-rail-prev]').getAttribute('aria-label')).toBe(labels['resource_nav.previous']);
      expect(q('[data-lesson-map-rail-next]').getAttribute('aria-label')).toBe(labels['resource_nav.next']);
    };
    checkPager();
    expect(q('[data-lesson-map-back]').textContent.match(/[←→]/g)).toHaveLength(1);
    expect(q('[data-lesson-map-back] [data-lm-back-arrow]').getAttribute('aria-hidden')).toBe('true');
    const collapse = q('[data-lesson-map-rail-collapse]');
    expect(collapse.getAttribute('aria-label')).toBe('طي خريطة الدرس');
    act(() => collapse.click());
    checkPager();
    const expand = q('[data-lesson-map-rail-expand]');
    expect(expand.textContent).toContain(labels['lesson_map.title']);
    expect(expand.getAttribute('aria-label')).toContain('توسيع خريطة الدرس');
    act(() => expand.click());
    expect(document.activeElement).toBe(q('[data-lesson-map-rail-collapse]'));
  });

  it('minimizes LessonMapRail into a compact corner tab and remembers collapsed state', () => {
    const history = [
      { id: 'r1', type: 'simplified', title: 'Adapted Reading' },
      { id: 'r2', type: 'glossary', title: 'Vocabulary' },
    ];
    const onOpenTeachLive = vi.fn();
    const onOpenResource = vi.fn();
    mount(window.AlloModules.LessonMapRail, {
      history,
      activeResourceId: 'r1',
      activeSessionCode: 'ABCD',
      onOpenTeachLive,
      onOpenResource,
    });

    // Starts expanded with a 44px collapse toggle
    const collapseBtn = host.querySelector('[data-lesson-map-rail-collapse="true"]');
    expect(collapseBtn).toBeTruthy();
    expect(host.querySelector('[data-lesson-map-rail-collapsed="true"]')).toBeNull();

    // Collapsing switches to a compact tab, moves focus to Expand button, hides switcher/More, persists state, and keeps prev/next + Live pill visible
    act(() => collapseBtn.click());
    expect(host.querySelector('[data-lesson-map-rail-collapsed="true"]')).toBeTruthy();
    const expandBtn = host.querySelector('[data-lesson-map-rail-expand="true"]');
    expect(expandBtn).toBeTruthy();
    expect(document.activeElement).toBe(expandBtn);
    expect(host.querySelector('[data-lesson-map-rail-more]')).toBeNull();
    expect(host.querySelector('[data-lesson-map-rail-live-pill]')).toBeTruthy();
    expect(localStorage.getItem('alloflow_lesson_map_rail_collapsed')).toBe('1');

    // Can still step to the next resource while collapsed
    act(() => host.querySelector('[data-lesson-map-rail-next]').click());
    expect(onOpenResource).toHaveBeenCalledWith(history[1]);

    // Clicking Live pill while collapsed still opens Teach Live / Live Dashboard
    act(() => host.querySelector('[data-lesson-map-rail-live-pill]').click());
    expect(onOpenTeachLive).toHaveBeenCalledTimes(1);

    // Expanding restores the full 1-row rail, returns focus to Collapse button, and clears persisted collapsed flag
    act(() => expandBtn.click());
    expect(host.querySelector('[data-lesson-map-rail-collapsed="true"]')).toBeNull();
    expect(host.querySelector('[data-lesson-map-rail-more]')).toBeTruthy();
    expect(document.activeElement).toBe(host.querySelector('[data-lesson-map-rail-collapse="true"]'));
    expect(localStorage.getItem('alloflow_lesson_map_rail_collapsed')).toBe('0');
  });
});
