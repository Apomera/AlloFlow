// @vitest-environment jsdom
import { afterAll, describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { chromium } from 'playwright';
import axe from 'axe-core';
import { setupLane, laneConfig, laneStageKeys } from './helpers/research_lane_harness.js';
import { internals as hubInternals } from './helpers/research_hub_harness.js';

const require = createRequire(import.meta.url);
const MODULES_DIR = resolve(process.cwd(), 'desktop/web-app/node_modules');
const React = require(resolve(MODULES_DIR, 'react'));
const ReactDOM = require(resolve(MODULES_DIR, 'react-dom'));
const ReactDOMClient = require(resolve(MODULES_DIR, 'react-dom/client'));
const TestUtils = require(resolve(MODULES_DIR, 'react-dom/test-utils'));
const act = React.act || TestUtils.act;

window.React = React;
window.ReactDOM = ReactDOM;
globalThis.React = React;
globalThis.ReactDOM = ReactDOM;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
if (!global.requestAnimationFrame) global.requestAnimationFrame = () => 0;
if (!global.cancelAnimationFrame) global.cancelAnimationFrame = () => {};
if (!window.requestAnimationFrame) window.requestAnimationFrame = () => 0;
if (!window.cancelAnimationFrame) window.cancelAnimationFrame = () => {};
window.useState = React.useState;
window.useEffect = React.useEffect;
window.useRef = React.useRef;
window.useMemo = React.useMemo;
window.useCallback = React.useCallback;
if (!window.matchMedia) {
  window.matchMedia = () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {}, addListener: () => {}, removeListener: () => {} });
}

const { source: CER_SOURCE, makeRoom } = require('../dev-tools/fixtures/connected_escape_room.cjs');

let browser;
afterAll(async () => {
  await browser?.close();
}, 90_000);

async function getBrowser() {
  if (!browser) browser = await chromium.launch({ headless: true });
  return browser;
}

function loadModuleOnce(check, file) {
  if (!check()) {
    const code = readFileSync(resolve(process.cwd(), file), 'utf8');
    // eslint-disable-next-line no-new-func
    new Function(code)();
  }
}

function renderToMarkup(element, afterRender = null) {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const root = ReactDOMClient.createRoot(host);
  let html = '';
  try {
    act(() => {
      root.render(element);
    });
    if (typeof afterRender === 'function') {
      act(() => {
        afterRender(host);
      });
    }
    html = host.innerHTML;
  } finally {
    try { act(() => root.unmount()); } catch (_) {}
    host.remove();
  }
  return html;
}

const CONTRAST_HELPER_SOURCE = `
  function parseRgba(str) {
    if (!str) return null;
    const m = str.match(/rgba?\\(\\s*(\\d+(?:\\.\\d+)?)\\s*,\\s*(\\d+(?:\\.\\d+)?)\\s*,\\s*(\\d+(?:\\.\\d+)?)(?:\\s*,\\s*(\\d+(?:\\.\\d+)?))?\\s*\\)/i);
    if (!m) return null;
    return [Number(m[1]), Number(m[2]), Number(m[3]), m[4] === undefined ? 1 : Number(m[4])];
  }
  function blendOver(fg, bg) {
    const a = fg[3];
    return [fg[0] * a + bg[0] * (1 - a), fg[1] * a + bg[1] * (1 - a), fg[2] * a + bg[2] * (1 - a), 1];
  }
  function effectiveBg(el) {
    const layers = [];
    let cur = el;
    while (cur && cur.nodeType === 1) {
      const c = parseRgba(getComputedStyle(cur).backgroundColor);
      if (c && c[3] > 0) layers.push(c);
      if (c && c[3] >= 0.999) break;
      cur = cur.parentElement;
    }
    let acc = [255, 255, 255, 1];
    for (let i = layers.length - 1; i >= 0; i--) acc = blendOver(layers[i], acc);
    return acc;
  }
  function effectiveOpacity(el) {
    let op = 1;
    let cur = el;
    while (cur && cur.nodeType === 1) {
      op *= Number(getComputedStyle(cur).opacity || 1);
      cur = cur.parentElement;
    }
    return op;
  }
  function relLum([r, g, b]) {
    const s = [r, g, b].map(v => {
      const c = v / 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * s[0] + 0.7152 * s[1] + 0.0722 * s[2];
  }
  function contrastRatio(el) {
    const fgRaw = parseRgba(getComputedStyle(el).color) || [0, 0, 0, 1];
    const op = effectiveOpacity(el);
    const bg = effectiveBg(el);
    const fg = blendOver([fgRaw[0], fgRaw[1], fgRaw[2], fgRaw[3] * op], bg);
    const l1 = relLum(fg), l2 = relLum(bg);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  }
  function auditAllVisibleText(root) {
    const issues = [];
    let checked = 0;
    const nodes = root.querySelectorAll('h1,h2,h3,h4,h5,p,span,a,button,label,legend,summary,figcaption,li,strong,em,b,th,td,input,select,textarea,div,code,kbd,dt,dd,output,small,pre');
    for (const el of nodes) {
      if (el.closest('[hidden]') || el.classList.contains('sr-only') || el.closest('[aria-hidden="true"]')) continue;
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0) continue;
      if (el.disabled || el.getAttribute('aria-disabled') === 'true' || el.closest('[disabled],[aria-disabled="true"]')) continue;
      const rect = el.getBoundingClientRect();
      if (rect.width < 2 || rect.height < 2) continue;
      const isFormControl = el.tagName === 'INPUT' || el.tagName === 'SELECT' || el.tagName === 'TEXTAREA';
      let directText = '';
      if (isFormControl) {
        if (el.type === 'checkbox' || el.type === 'radio' || el.type === 'range' || el.type === 'file' || el.type === 'color') continue;
        directText = (el.value || el.options?.[el.selectedIndex]?.text || '').trim();
      } else {
        for (const child of el.childNodes) {
          if (child.nodeType === 3) directText += child.nodeValue;
        }
        directText = directText.trim();
      }
      if (!directText || !/[A-Za-z0-9✓✗◐●]/.test(directText)) continue;
      checked++;
      const ratio = contrastRatio(el);
      const fontSize = parseFloat(cs.fontSize) || 14;
      const fontWeight = parseInt(cs.fontWeight, 10) || 400;
      const isLarge = fontSize >= 24 || (fontSize >= 18.66 && fontWeight >= 700);
      const min = isLarge ? 3.0 : 4.5;
      if (ratio < min - 0.05) {
        issues.push({
          tag: el.tagName.toLowerCase(),
          cls: String(el.className || '').slice(0, 100),
          text: directText.slice(0, 70),
          fg: cs.color,
          bg: effectiveBg(el).map(Math.round).join(','),
          ratio: Number(ratio.toFixed(2)),
          min,
        });
      }
    }
    return { checked, issues };
  }
`;

const RT_TOKENS = readFileSync(resolve(process.cwd(), 'app_styles_source.jsx'), 'utf8')
  .split('\n')
  .filter((line) => /^\s*\[data-reading-theme="(?:warm|sepia|blue|green|rose|dyslexia|dim|dark|highContrast)"\]\s*\{.*\}\s*$/.test(line))
  .join('\n');

const UTILITY_SHIM = `
  *{box-sizing:border-box;}
  body{margin:0;padding:18px;font-family:system-ui,-apple-system,sans-serif;line-height:1.45;background:#f8fafc;color:#0f172a;}
  button,input,select,textarea{font:inherit;}
  .theme-dark{background:#0f172a;color:#f8fafc;}
  .theme-contrast{background:#000000;color:#ffffff;}
  ${RT_TOKENS}
  [data-reading-theme="warm"] body,[data-reading-theme="sepia"] body,[data-reading-theme="dim"] body{background:var(--allo-rt-bg);color:var(--allo-rt-fg);}
  [data-reading-theme="dark"] body{background:#0f172a;color:#f8fafc;}
  [data-reading-theme="highContrast"] body{background:#000000;color:#ffffff;}
  .cer-overlay,.cer-modal-backdrop{position:static !important;}
  .sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;}
`;

const THEMES = [
  { name: 'light', htmlClass: '', dataTheme: '', rt: '' },
  { name: 'dark', htmlClass: 'dark theme-dark', dataTheme: 'dark', rt: '' },
  { name: 'rtDark', htmlClass: '', dataTheme: '', rt: 'dark' },
  { name: 'highContrast', htmlClass: 'theme-contrast', dataTheme: 'high-contrast', rt: 'highContrast' },
  { name: 'warm', htmlClass: '', dataTheme: '', rt: 'warm' },
  { name: 'sepia', htmlClass: '', dataTheme: '', rt: 'sepia' },
  { name: 'dim', htmlClass: '', dataTheme: '', rt: 'dim' },
];

let cachedAppCss = '';
function getAppStylesCss() {
  if (cachedAppCss) return cachedAppCss;
  loadModuleOnce(() => Boolean(window.AlloModules?.AppStyles), 'app_styles_module.js');
  const AppStylesMod = window.AlloModules.AppStyles;
  const AppStylesComp = typeof AppStylesMod === 'function' ? AppStylesMod : (AppStylesMod.AppStyles || AppStylesMod.AppStylesStatic);
  const html = renderToMarkup(React.createElement(AppStylesComp, { theme: 'light', isHighContrast: false }));
  const m = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map((x) => x[1]).join('\n');
  cachedAppCss = m;
  return cachedAppCss;
}

function collectInjectedCss(ids) {
  return ids.map((id) => document.getElementById(id)?.textContent || '').filter(Boolean).join('\n');
}

function StubPrimitive(props) {
  return React.createElement('div', { 'data-stub-primitive': 'true' }, props && props.children);
}

function buildResearchLaneMarkup(laneName, stageKey, journalOverrides = {}) {
  setupLane(laneName);
  const lane = laneConfig(laneName);
  const journal = Object.assign(
    hubInternals().emptyJournal(),
    {
      activeLane: laneName,
      activeStage: stageKey,
      topic: laneName === 'scientific'
        ? 'How urban shade trees affect afternoon pavement temperatures'
        : laneName === 'humanities'
          ? 'How 19th-century canal infrastructure reshaped neighborhood boundaries'
          : 'Designing a passive solar classroom cooling louver',
      devLevel: '6_8',
    },
    journalOverrides,
  );
  const ctx = {
    t: () => '',
    lane,
    journal,
    setJournal: () => {},
    ask: async () => ({}),
    addToast: () => {},
    primitives: {
      SuggestionBadge: StubPrimitive,
      ExemplarPair: StubPrimitive,
      VoiceNoteBlock: StubPrimitive,
      CostMeter: StubPrimitive,
    },
    constants: { MAX_AI_CALLS_PER_SESSION: 8, ANSWER_HARD_CAP: 1200, VOICE_NOTE_MAX_SECONDS: 60 },
    onExitLane: () => {},
  };
  return renderToMarkup(lane.render(ctx));
}

function makeRouteRoom() {
  const room = makeRoom();
  room.nodes.push({
    id: 'radar-route',
    areaId: 'laboratory',
    name: 'Weather Balloon Course',
    type: 'route',
    prompt: 'Plot the weather balloon path from the calibration marker to the upper-air station.',
    clue: 'Follow the barometer notes to avoid the gust zone.',
    requires: [],
    grid: { size: 4, start: [1, 1], target: [3, 3] },
    solution: [3, 3],
    hints: ['Check column 3 first.', 'Move north two steps from row 1.'],
    reward: { id: 'route-found', kind: 'clue', label: 'Course Logged', detail: 'Upper-air coordinate confirmed.' },
  });
  return room;
}

async function auditMarkupInTheme(page, title, markup, extraCss, theme) {
  const docHtml = `<!doctype html>
<html lang="en" class="${theme.htmlClass}" ${theme.dataTheme ? `data-theme="${theme.dataTheme}"` : ''} ${theme.rt ? `data-reading-theme="${theme.rt}"` : ''}>
<head>
<meta charset="utf-8" />
<title>${title}</title>
<style>${UTILITY_SHIM}</style>
<style>${getAppStylesCss()}</style>
<style>${extraCss}</style>
</head>
<body class="${theme.htmlClass}" ${theme.dataTheme ? `data-theme="${theme.dataTheme}"` : ''} ${theme.rt ? `data-reading-theme="${theme.rt}"` : ''}>
<main id="wave51-stage">${markup}</main>
</body>
</html>`;
  await page.setContent(docHtml, { waitUntil: 'load' });
  await page.addScriptTag({ content: axe.source });
  return page.evaluate(({ helperSrc }) => {
    // eslint-disable-next-line no-eval
    eval(helperSrc);
    const root = document.getElementById('wave51-stage');
    // eslint-disable-next-line no-undef
    const contrast = auditAllVisibleText(root);
    return window.axe.run(root, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa'] },
      rules: {
        region: { enabled: false },
        'page-has-heading-one': { enabled: false },
        'landmark-one-main': { enabled: false },
        'heading-order': { enabled: false },
        'nested-interactive': { enabled: false },
      },
    }).then((res) => ({
      checked: contrast.checked,
      contrastIssues: contrast.issues,
      axeViolations: res.violations.map((v) => ({
        id: v.id,
        impact: v.impact,
        nodes: v.nodes.slice(0, 4).map((n) => n.html.slice(0, 120)),
      })),
    }));
  }, { helperSrc: CONTRAST_HELPER_SOURCE });
}

describe('Wave 51 — Connected Escape Room & All 3 Research Lanes 7-Theme WCAG 2.1 AA Parity (84 live Chromium audits)', () => {
  it('Lane A: Connected Escape Room (Setup, Solo RoomView, Solo RouteMap SVG, Teacher Monitor) — 28 live Chromium audits', async () => {
    loadModuleOnce(() => Boolean(window.AlloModules?.ConnectedEscapeRoomModule), 'connected_escape_room_module.js');
    const api = window.AlloModules;
    const room = makeRoom();
    const routeRoom = makeRouteRoom();
    const engine = api.ConnectedEscapeRoomEngine;
    const session = engine.createSession(room, 'teacher-1');
    session.connectedRoomProgress = engine.mergeProgress(
      engine.emptyProgress(),
      engine.planRequest(room, engine.emptyProgress(), {
        attemptId: 'att-1',
        requestId: 'req-1',
        nodeId: 'lens',
        kind: 'interact',
        value: engine.solutionValue(room, room.nodes[0]),
      }, 'student-ada', { attemptId: 'att-1', active: true }),
    );
    window.__alloFirebase = { db: {}, doc: () => ({}), updateDoc: async () => {}, onSnapshot: () => () => {} };

    const views = [
      {
        name: 'ConnectedSetup',
        markup: renderToMarkup(React.createElement(api.ConnectedEscapeRoomSetup, {
          inputText: CER_SOURCE,
          language: 'English',
          appId: 'flow',
          user: { uid: 'teacher-1' },
          allowLive: true,
          activeSessionCode: 'ROOM42',
          sessionData: { escapeRoomState: session },
          t: () => '',
          onClose: () => {},
          callGemini: async () => JSON.stringify(room),
        })),
      },
      {
        name: 'ConnectedSolo — RoomView',
        markup: renderToMarkup(React.createElement(api.ConnectedEscapeRoomSolo, {
          room,
          user: { uid: 'solo-1' },
          onExit: () => {},
          t: () => '',
        })),
      },
      {
        name: 'ConnectedSolo — RouteMap SVG',
        markup: renderToMarkup(React.createElement(api.ConnectedEscapeRoomSolo, {
          room: routeRoom,
          user: { uid: 'solo-route' },
          onExit: () => {},
          t: () => '',
        }), (host) => {
          const btn = [...host.querySelectorAll('button')].find((b) => b.textContent.includes('Weather Balloon Course'));
          if (btn) btn.click();
        }),
      },
      {
        name: 'ConnectedTeacher — Live Monitor',
        markup: renderToMarkup(React.createElement(api.ConnectedEscapeRoomTeacher, {
          sessionData: { escapeRoomState: session },
          activeSessionCode: 'ROOM42',
          appId: 'flow',
          user: { uid: 'teacher-1' },
          t: () => '',
        })),
      },
    ];

    const br = await getBrowser();
    const ctx = await br.newContext({ viewport: { width: 1360, height: 1000 } });
    const page = await ctx.newPage();
    const failures = [];
    try {
      for (const v of views) {
        for (const theme of THEMES) {
          const res = await auditMarkupInTheme(page, `${v.name} [${theme.name}]`, v.markup, '', theme);
          expect(res.checked, `${v.name} [${theme.name}] rendered visible text`).toBeGreaterThan(5);
          if (res.contrastIssues.length > 0 || res.axeViolations.length > 0) {
            failures.push({ view: v.name, theme: theme.name, contrast: res.contrastIssues.slice(0, 6), axe: res.axeViolations.slice(0, 4) });
          }
        }
      }
    } finally {
      await ctx.close();
    }
    expect(failures, JSON.stringify(failures, null, 2)).toEqual([]);
  }, 120_000);

  it('Lane B: Scientific & Humanities Research Lanes (4 core stages) — 28 live Chromium audits', async () => {
    const sciStages = laneStageKeys('scientific');
    const humStages = laneStageKeys('humanities');
    const views = [
      {
        name: 'Scientific — Notice & Wonder',
        markup: buildResearchLaneMarkup('scientific', sciStages[0]),
      },
      {
        name: 'Scientific — Model & Interpret',
        markup: buildResearchLaneMarkup('scientific', sciStages[4] || sciStages[1]),
      },
      {
        name: 'Humanities — Frame & SIFT',
        markup: buildResearchLaneMarkup('humanities', humStages[1] || humStages[0]),
      },
      {
        name: 'Humanities — Warrant & Composition',
        markup: buildResearchLaneMarkup('humanities', humStages[3] || humStages[2]),
      },
    ];
    const extraCss = collectInjectedCss(['rls-a11y-css', 'allo-research-lane-humanities-a11y-css']);
    expect(extraCss).toContain('[data-research-lane="scientific"]');
    expect(extraCss).toContain('[data-research-lane="humanities"]');

    const br = await getBrowser();
    const ctx = await br.newContext({ viewport: { width: 1360, height: 1000 } });
    const page = await ctx.newPage();
    const failures = [];
    try {
      for (const v of views) {
        for (const theme of THEMES) {
          const res = await auditMarkupInTheme(page, `${v.name} [${theme.name}]`, v.markup, extraCss, theme);
          expect(res.checked, `${v.name} [${theme.name}] rendered visible text`).toBeGreaterThan(5);
          if (res.contrastIssues.length > 0 || res.axeViolations.length > 0) {
            failures.push({ view: v.name, theme: theme.name, contrast: res.contrastIssues.slice(0, 6), axe: res.axeViolations.slice(0, 4) });
          }
        }
      }
    } finally {
      await ctx.close();
    }
    expect(failures, JSON.stringify(failures, null, 2)).toEqual([]);
  }, 120_000);

  it('Lane C: Engineering Research Lane (3 core stages) & ConnectedStudent Live View — 28 live Chromium audits', async () => {
    loadModuleOnce(() => Boolean(window.AlloModules?.ConnectedEscapeRoomModule), 'connected_escape_room_module.js');
    const api = window.AlloModules;
    const room = makeRoom();
    const session = api.ConnectedEscapeRoomEngine.createSession(room, 'teacher-1');
    const engStages = laneStageKeys('engineering');
    const views = [
      {
        name: 'Engineering — Define Problem',
        markup: buildResearchLaneMarkup('engineering', engStages[0]),
      },
      {
        name: 'Engineering — Develop Candidates',
        markup: buildResearchLaneMarkup('engineering', engStages[1]),
      },
      {
        name: 'Engineering — Build & Test',
        markup: buildResearchLaneMarkup('engineering', engStages[3] || engStages[2]),
      },
      {
        name: 'ConnectedStudent — Live Room',
        markup: renderToMarkup(React.createElement(api.ConnectedEscapeRoomStudent, {
          sessionData: { escapeRoomState: session },
          user: { uid: 'student-1', displayName: 'Ada' },
          activeSessionCode: 'ROOM42',
          targetAppId: 'flow',
          t: () => '',
        })),
      },
    ];
    const extraCss = collectInjectedCss(['allo-research-lane-engineering-a11y-css']);
    expect(extraCss).toContain('[data-research-lane="engineering"]');

    const br = await getBrowser();
    const ctx = await br.newContext({ viewport: { width: 1360, height: 1000 } });
    const page = await ctx.newPage();
    const failures = [];
    try {
      for (const v of views) {
        for (const theme of THEMES) {
          const res = await auditMarkupInTheme(page, `${v.name} [${theme.name}]`, v.markup, extraCss, theme);
          expect(res.checked, `${v.name} [${theme.name}] rendered visible text`).toBeGreaterThan(5);
          if (res.contrastIssues.length > 0 || res.axeViolations.length > 0) {
            failures.push({ view: v.name, theme: theme.name, contrast: res.contrastIssues.slice(0, 6), axe: res.axeViolations.slice(0, 4) });
          }
        }
      }
    } finally {
      await ctx.close();
    }
    expect(failures, JSON.stringify(failures, null, 2)).toEqual([]);
  }, 120_000);
});
