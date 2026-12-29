// @vitest-environment jsdom
import { describe, it, expect, beforeAll, beforeEach, afterEach, vi } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const modules = path.resolve('desktop/web-app/node_modules');
const React = require(path.join(modules, 'react'));
const { createRoot } = require(path.join(modules, 'react-dom/client'));
const act = React.act || require(path.join(modules, 'react-dom/test-utils')).act;

const EXPECTED_COUNTRIES = [
  'Somalia',
  'Democratic Republic of the Congo',
  'Angola',
  'Rwanda',
  'Burundi',
  'Haiti',
  'Iraq',
  'Afghanistan',
  'Syria',
  'Brazil',
  'Colombia',
  'El Salvador',
  'Guatemala',
  'Mexico',
  'Vietnam',
  'China',
  'Cambodia',
  'Ukraine',
  'Sudan',
  'Djibouti',
  'Portugal',
  'France',
  'Kenya',
  'United States (Maine & Wabanaki Dawnland)',
];

let root;
let host;
let synth;
let played;
let voices;

beforeAll(() => {
  global.IS_REACT_ACT_ENVIRONMENT = true;
  global.React = window.React = React;
  loadAlloModule('reading_library_module.js');
  loadAlloModule('sel_hub/sel_tool_careercompass.js');
});

beforeEach(() => {
  host = document.createElement('div');
  document.body.appendChild(host);
  played = [];
  voices = [
    { lang: 'en-US', localService: false, default: true },
    { lang: 'en-US', localService: true },
    { lang: 'fr-FR', localService: true },
    { lang: 'es-ES', localService: true },
  ];
  synth = Object.assign(new EventTarget(), {
    speak: (utterance) => played.push(utterance),
    cancel: vi.fn(),
    getVoices: () => voices,
  });
  window.SpeechSynthesisUtterance = class {
    constructor(text) {
      this.text = text;
    }
  };
  window.speechSynthesis = synth;
  window.AlloSpeechPlayer = { speak: vi.fn(), stop: vi.fn() };
  window._alloGlobalMute = false;
  window.fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ books: [] }) });
});

afterEach(async () => {
  if (root) {
    await act(async () => root.unmount());
    root = null;
  }
  host.remove();
  delete window.AlloSpeechPlayer;
  delete window.SpeechSynthesisUtterance;
  delete window.speechSynthesis;
  delete window._alloGlobalMute;
  vi.restoreAllMocks();
});

describe('World Cultures & Countries Explorer (CultureGrams Parity)', () => {
  it('ships all 24 PPS home-language country profiles with unique pure-vector inline SVG flags and zero-script printable HTML exports', () => {
    const RL = window.AlloModules.ReadingLibrary;
    expect(RL).toBeTruthy();
    const countries = RL._WORLD_CULTURES;
    expect(countries).toHaveLength(24);
    expect(countries.map((c) => c.name)).toEqual(EXPECTED_COUNTRIES);

    const uniqueSvgs = new Set();
    for (const c of countries) {
      expect(c.id).toMatch(/^[a-z-]+$/);
      expect(c.nativeName.length).toBeGreaterThan(1);
      expect(c.region.length).toBeGreaterThan(2);
      expect(c.capital.length).toBeGreaterThan(2);
      expect(c.languages.length).toBeGreaterThanOrEqual(2);
      expect(c.greetings.length).toBeGreaterThanOrEqual(4);
      for (const g of c.greetings) {
        expect(g.phrase.length).toBeGreaterThan(1);
        expect(g.pronunciation.length).toBeGreaterThan(1);
        expect(g.meaning.length).toBeGreaterThan(1);
      }
      expect(c.geography.length).toBeGreaterThan(80);
      expect(c.dailyLife.length).toBeGreaterThan(80);
      expect(c.foodTraditions.length).toBeGreaterThan(80);
      expect(c.artsValues.length).toBeGreaterThan(80);
      expect(c.funFacts.length).toBeGreaterThanOrEqual(3);

      const svg = RL._buildCountryFlagSvg(c);
      expect(svg).toContain('<svg ');
      expect(svg).toContain('role="img"');
      expect(svg).toContain('aria-label=');
      expect(svg).not.toMatch(/<image|<script|<foreignObject|href=|url\(/i);
      uniqueSvgs.add(svg);

      const html = RL._buildCountryFactSheetHtml(c, { year: 2026 });
      expect(html).toContain("script-src 'none'");
      expect(html).toContain("connect-src 'none'");
      expect(html).toContain(svg);
      expect(html).toContain('Accessed 2026.');
      expect(html).toContain('Greetings &amp; Common Phrases');
      expect(html).not.toMatch(/<script\b|<iframe|<img\b|<link\b/i);
    }

    expect(uniqueSvgs.size).toBe(24);
    expect(RL._buildCountryFlagSvg('__proto__')).toBe('');
    expect(() => RL._buildCountryFactSheetHtml('not-a-country')).toThrow();
  });

  it('opens alongside AlloPedia K-3 in Reading Library, filters by region/language/query, and reads aloud strictly with localService voices', async () => {
    const RL = window.AlloModules.ReadingLibrary;
    root = createRoot(host);
    await act(async () => {
      root.render(React.createElement(RL, { isOpen: true, onClose: vi.fn() }));
    });

    expect(host.querySelector('[data-testid="allopedia-k3-btn"]')).toBeTruthy();
    expect(host.querySelector('[data-testid="world-cultures-btn"]')).toBeTruthy();
    expect(host.querySelector('[data-testid="world-cultures-chooser-card"]')).toBeTruthy();

    await act(async () => {
      host.querySelector('[data-testid="world-cultures-chooser-card"]').click();
    });
    expect(host.querySelector('[data-testid="world-cultures-root"]')).toBeTruthy();
    expect(host.querySelectorAll('[data-culture-id]')).toHaveLength(24);

    // Filter by region (East Africa -> Somalia, Rwanda, Burundi, Djibouti, Kenya)
    const regionSel = host.querySelector('[data-testid="world-cultures-region-filter"]');
    await act(async () => {
      regionSel.value = 'East Africa';
      regionSel.dispatchEvent(new Event('change', { bubbles: true }));
    });
    expect(host.querySelectorAll('[data-culture-id]')).toHaveLength(5);

    // Filter by language (Somali -> Somalia, Djibouti, Kenya)
    const langSel = host.querySelector('[data-testid="world-cultures-language-filter"]');
    await act(async () => {
      langSel.value = 'Somali';
      langSel.dispatchEvent(new Event('change', { bubbles: true }));
    });
    expect(host.querySelectorAll('[data-culture-id]')).toHaveLength(3);

    // Open Somalia profile
    await act(async () => {
      host.querySelector('[data-testid="world-culture-card-somalia"]').click();
    });
    const detail = host.querySelector('[data-testid="world-cultures-detail"]');
    expect(detail).toBeTruthy();
    expect(detail.textContent).toContain('Soomaaliya');
    expect(detail.textContent).toContain('Mahadsanid');
    expect(detail.textContent).toContain('xawaash');
    expect(detail.querySelector('svg[role="img"]')).toBeTruthy();

    // On-device local read-aloud uses localService === true only
    await act(async () => {
      host.querySelector('[data-testid="world-cultures-read-aloud"]').click();
    });
    expect(played).toHaveLength(1);
    expect(played[0].voice.localService).toBe(true);
    expect(window.AlloSpeechPlayer.speak).not.toHaveBeenCalled();

    // Global mute stops read-aloud and blocks new speech
    window._alloGlobalMute = true;
    await act(async () => {
      window.dispatchEvent(new CustomEvent('alloflow-mute-changed', { detail: { muted: true } }));
    });
    expect(synth.cancel).toHaveBeenCalled();

    await act(async () => {
      host.querySelector('[data-testid="world-cultures-read-aloud"]').click();
    });
    expect(played).toHaveLength(1);

    // Escape closes World Cultures and restores focus to World Cultures button
    await act(async () => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    });
    expect(host.querySelector('[data-testid="world-cultures-detail"]')).toBeNull();
    expect(document.activeElement).toBe(host.querySelector('[data-testid="world-cultures-btn"]'));
  });
});

describe('Maine Postsecondary, Trade & Apprenticeship Planner (Naviance Parity)', () => {
  function mountCareerCompass(initialState = {}, theme = { isDark: true, isContrast: false }) {
    let currentToolData = { careerCompass: initialState };
    function Harness() {
      const [td, setTd] = React.useState(currentToolData);
      currentToolData = td;
      const ctx = {
        React,
        toolData: td,
        setToolData: (updater) => {
          setTd((prev) => (typeof updater === 'function' ? updater(prev) : updater));
        },
        setSelHubTool: vi.fn(),
        addToast: vi.fn(),
        announceToSR: vi.fn(),
        theme,
      };
      return window.SelHub.renderTool('careerCompass', ctx);
    }
    return { Harness, getState: () => currentToolData.careerCompass };
  }

  it('preserves Career Compass registration and exposes curated Maine pathways, 4-year plan templates, Quick RIASEC scoring, and zero-script HTML export', () => {
    expect(window.SelHub.isRegistered('careerCompass')).toBe(true);
    const api = window.SelHub._careerCompassApi;
    expect(api).toBeTruthy();
    expect(api.ITEMS).toHaveLength(36);
    expect(api.QUICK_ITEMS).toHaveLength(6);
    expect(api.CLUSTERS).toHaveLength(16);
    expect(api.MAINE_PATHWAYS.length).toBeGreaterThanOrEqual(16);

    // Verify all 7 required Maine pathway categories are represented
    const cats = new Set(api.MAINE_PATHWAYS.map((p) => p.category));
    expect(cats.has('cc-smcc')).toBe(true);
    expect(cats.has('usm')).toBe(true);
    expect(cats.has('umaine')).toBe(true);
    expect(cats.has('paths-cte')).toBe(true);
    expect(cats.has('apprenticeships')).toBe(true);
    expect(cats.has('maine-trades')).toBe(true);
    expect(cats.has('workforce-military')).toBe(true);

    // Verify 4-year plan credit summation
    const plan = api.defaultFourYearPlan();
    const summary = api.summarizeFourYearCredits(plan);
    expect(summary.total).toBeGreaterThanOrEqual(20);
    expect(summary.byGrade[9]).toBeGreaterThan(0);
    expect(summary.byGrade[11]).toBeGreaterThan(0);
    expect(summary.requirements.find((r) => r.id === 'ela').met).toBe(true);

    // Verify Quick RIASEC local scoring maps to Maine pathways
    const qScores = api.computeQuickScores({ qr: 2, qi: 2, qa: 0, qs: 1, qe: 0, qc: 1 });
    const top3 = api.rankTypes(qScores).slice(0, 3);
    expect(top3[0]).toBe('R');
    const matched = api.matchPathwaysForCodes(top3);
    expect(matched[0].codes.some((c) => top3.includes(c))).toBe(true);

    // Verify zero-script printable Resume & 4-Year Plan HTML export + XSS escaping
    const html = api.buildMainePlanAndResumeHtml(
      {
        quickRatings: { qr: 2, qi: 2, qa: 1, qs: 0, qe: 0, qc: 1 },
        savedPathways: ['smcc-free-cc', 'paths-trades', 'maine-apprenticeship-trades'],
        readinessChecks: { 'fafsa-fsaid': true, 'app-transcript': true },
        resume: {
          displayName: 'A. Student <script>alert(1)</script>',
          gradYear: '2028',
          targetGoal: 'Registered Electrical Apprenticeship in Portland, Maine',
          languages: 'English, Somali, Arabic',
          skills: 'OSHA-10, Basic Electrical Wiring',
        },
      },
      { date: '2026-12-28' }
    );
    expect(html).toContain("script-src 'none'");
    expect(html).toContain("connect-src 'none'");
    expect(html).not.toMatch(/<script\b|<iframe|<img\b|<link\b/i);
    expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
    expect(html).toContain('Southern Maine Community College (SMCC)');
    expect(html).toContain('PATHS CTE');
    expect(html).toContain('Common App');
    expect(html).toContain('Infinite Campus');
    expect(html).toContain('2 / 12 Complete');
  });

  it('supports interactive Quick RIASEC check, 4-Year Plan editing, Maine Pathways bookmarking, and Readiness checklist across themes', async () => {
    const { Harness, getState } = mountCareerCompass({ view: 'screener', screenerMode: 'quick' }, { isDark: false, isContrast: false });
    root = createRoot(host);
    await act(async () => {
      root.render(React.createElement(Harness));
    });

    // Complete Quick RIASEC 6-item check
    for (const [id, val] of [['qr', 2], ['qi', 2], ['qa', 0], ['qs', 1], ['qe', 0], ['qc', 1]]) {
      await act(async () => {
        host.querySelector(`[data-testid="cc-quick-${id}-${val}"]`).click();
      });
    }
    expect(host.querySelector('[data-testid="cc-quick-results-banner"]').textContent).toContain('Quick Holland Code:');

    // Switch to 4-Year Plan tab & add a PATHS/Early College course
    await act(async () => {
      host.querySelector('#cc-tab-plan4yr').click();
    });
    expect(host.querySelector('[data-testid="cc-4yr-plan"]')).toBeTruthy();
    const initialTotal = window.SelHub._careerCompassApi.summarizeFourYearCredits(getState().fourYearPlan).total;

    const titleInput = host.querySelector('[data-testid="cc-add-course-title"]');
    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      setter.call(titleInput, 'SMCC Heat Pump Intro');
      titleInput.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await act(async () => {
      host.querySelector('[data-testid="cc-add-course-submit"]').click();
    });
    const afterTotal = window.SelHub._careerCompassApi.summarizeFourYearCredits(getState().fourYearPlan).total;
    expect(afterTotal).toBe(initialTotal + 1);

    // Switch to Maine Pathways tab & bookmark SMCC
    await act(async () => {
      host.querySelector('#cc-tab-pathways').click();
    });
    expect(host.querySelector('[data-testid="cc-maine-pathways"]')).toBeTruthy();
    await act(async () => {
      host.querySelector('[data-testid="cc-bookmark-smcc-free-cc"]').click();
    });
    expect(getState().savedPathways).toContain('smcc-free-cc');

    // Switch to FAFSA & Resume tab, verify honest counseling note, toggle checklist item
    await act(async () => {
      host.querySelector('#cc-tab-readiness').click();
    });
    expect(host.querySelector('[data-testid="cc-counselor-boundary-note"]').textContent).toContain('Infinite Campus');
    await act(async () => {
      host.querySelector('[data-testid="cc-check-fafsa-fsaid"]').click();
    });
    expect(getState().readinessChecks['fafsa-fsaid']).toBe(true);
    expect(host.querySelector('[data-testid="cc-readiness-count"]').textContent).toContain('1 / 12');

    // Verify High Contrast theme renders without errors
    const hc = mountCareerCompass({ view: 'pathways' }, { isDark: true, isContrast: true });
    await act(async () => {
      root.render(React.createElement(hc.Harness));
    });
    expect(host.querySelector('[data-testid="cc-maine-pathways"]')).toBeTruthy();
  });

  it('keeps browser deliverable mirrors byte-identical for owned files', () => {
    const pairs = [
      ['reading_library_module.js', 'desktop/web-app/public/reading_library_module.js'],
      ['sel_hub/sel_tool_careercompass.js', 'desktop/web-app/public/sel_hub/sel_tool_careercompass.js'],
    ];
    for (const [src, dst] of pairs) {
      if (fs.existsSync(path.resolve(dst))) {
        expect(fs.readFileSync(path.resolve(dst), 'utf8')).toBe(fs.readFileSync(path.resolve(src), 'utf8'));
      }
    }
  });
});
