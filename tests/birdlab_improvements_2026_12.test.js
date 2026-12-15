import fs from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { React, ReactDOMClient, loadTool, renderTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';
import { sliceBetween } from './helpers/anchored_slice.js';

const { act } = React;
const SOURCE = 'stem_lab/stem_tool_birdlab.js';
const birdlabSrc = fs.readFileSync(SOURCE, 'utf8');
const wildlifeSrc = fs.readFileSync('stem_lab/birdlab_3d_wildlife.js', 'utf8');
const engineSrc = fs.readFileSync('stem_lab/birdlab_3d_engine.js', 'utf8');
const miscSrc = fs.readFileSync('misc_handlers_source.jsx', 'utf8');

function renderWithCtx(toolData, extraCtx = {}) {
  loadTool(SOURCE, 'birdLab');
  const tool = window.StemLab._registry.birdLab;
  const ctx = {
    React,
    toolData,
    update: vi.fn(),
    addToast: vi.fn(),
    t: (_k, fb) => fb,
    ...extraCtx,
  };
  return {
    ctx,
    element: tool.render(ctx),
    html: renderTool('birdLab', toolData),
  };
}

describe('BirdLab 2026-12 improvements (Waves 1–3C)', () => {
  beforeEach(() => resetStemLab());
  afterEach(() => {
    delete window.BirdLab3D;
    delete window.__alloflowBirdLab;
  });

  describe('Wave 1 — P0 fixes, FERPA isolation, and AlloFlow platform wiring', () => {
    it('removes corrupted emoji placeholders, stale 15-species copy, and dead arrays', () => {
      expect(birdlabSrc).not.toMatch(/['"]\?\?/);
      expect(birdlabSrc).not.toContain('15 species available');
      expect(birdlabSrc).not.toContain('var CITIZEN_SCIENCE_PROGRAMS');
      expect(birdlabSrc).not.toContain('var SP_BANDS');
      expect(birdlabSrc).not.toContain("key: 'ph-' + Date.now()");
    });

    it('clears all 12 birdLab.*.v1 keys on FERPA shared-device reset in misc_handlers_source.jsx', () => {
      const expectedKeys = [
        'birdLab.lifeList.v1',
        'birdLab.badges.v1',
        'birdLab.progress.v1',
        'birdLab.rounds.v1',
        'birdLab.evidence.v1',
        'birdLab.reports.v1',
        'birdLab.session.v1',
        'birdLab.sessions.v1',
        'birdLab.habitatStyle.v1',
        'birdLab.fieldNotebook.v1',
        'birdLab.fieldObsTimed.v1',
        'birdLab.woodland3d.v1',
      ];
      for (const key of expectedKeys) {
        expect(miscSrc).toContain(key);
      }
      expect(birdlabSrc).toContain('birdlab-summary');
      expect(birdlabSrc).toContain('ctx.setToolSnapshots');
    });

    it('strips apostrophes in birdLinks and uses ebird.org/explore fallback plus full core eBird codes', () => {
      expect(birdlabSrc).not.toContain('ebird.org/search?q=');
      expect(birdlabSrc).toContain('ebird.org/explore?q=');
      expect(birdlabSrc).toContain("'Cooper\\'s Hawk': 'coohaw'");
      expect(birdlabSrc).toContain("'American Robin': 'amerob'");
      expect(birdlabSrc).toContain("'Red-tailed Hawk': 'rethaw'");
    });

    it('wires MaineBirdsSpotlight initial selection from maineFocusName (Today\'s Bird)', () => {
      loadTool(SOURCE, 'birdLab');
      const html = renderTool('birdLab', { birdLab: { view: 'maineBirds', maineFocusName: 'Common Loon' } });
      expect(html).toContain('Common Loon');
      expect(html).toContain('Gavia immer');
    });

    it('respects host dark theme in EncyclopediaView and EncCompareView instead of hardcoding light', () => {
      loadTool(SOURCE, 'birdLab');
      const tool = window.StemLab._registry.birdLab;
      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      globalThis.IS_REACT_ACT_ENVIRONMENT = true;
      try {
        act(() => {
          root.render(React.createElement(() => tool.render({
            React, isDark: true, theme: 'dark',
            toolData: { birdLab: { view: 'encyclopedia' } },
            update: vi.fn(), addToast: vi.fn(), t: (_k, fb) => fb,
          })));
        });
        expect(host.querySelector('.enc-root')?.getAttribute('data-theme')).toBe('dark');

        act(() => {
          root.render(React.createElement(() => tool.render({
            React, isDark: true, theme: 'dark',
            toolData: { birdLab: { view: 'encCompare', encCmpA: 'chickadee', encCmpB: 'cardinal' } },
            update: vi.fn(), addToast: vi.fn(), t: (_k, fb) => fb,
          })));
        });
        expect(host.querySelector('.enc-root')?.getAttribute('data-theme')).toBe('dark');
        expect(host.querySelector('[data-enc-cmp-field-cues]')).toBeTruthy();
      } finally {
        act(() => root.unmount());
        host.remove();
        delete globalThis.IS_REACT_ACT_ENVIRONMENT;
      }
    });

    it('renders live sibling-lab navigation buttons when ctx.setStemLabTool is provided', () => {
      loadTool(SOURCE, 'birdLab');
      const tool = window.StemLab._registry.birdLab;
      const setStemLabTool = vi.fn();
      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      globalThis.IS_REACT_ACT_ENVIRONMENT = true;
      try {
        const cases = [
          ['beakFeet', 'Open EvoLab', 'evoLab'],
          ['migration', 'Open Migration & Wind Patterns Lab', 'migration'],
          ['raptors', 'Open Raptor Hunt Lab', 'raptorHunt'],
          ['wingHunt', 'Open Raptor Hunt Lab', 'raptorHunt'],
          ['dichotomous', 'Open Organism Identifier Lab', 'organismId'],
        ];
        for (const [view, label, expectedId] of cases) {
          setStemLabTool.mockClear();
          act(() => {
            root.render(React.createElement(() => tool.render({
              React, setStemLabTool,
              toolData: { birdLab: { view } },
              update: vi.fn(), addToast: vi.fn(), t: (_k, fb) => fb,
            })));
          });
          const btn = [...host.querySelectorAll('button')].find(b => b.textContent.includes(label));
          expect(btn, `${view} should render ${label}`).toBeTruthy();
          act(() => btn.click());
          expect(setStemLabTool).toHaveBeenCalledWith(expectedId);
        }
      } finally {
        act(() => root.unmount());
        host.remove();
        delete globalThis.IS_REACT_ACT_ENVIRONMENT;
      }
    });
  });

  describe('Wave 2 — 5-track menu, BackBar standardization, unified Life List, and trainers', () => {
    it('eliminates all undersized px-3 py-1.5 inline ← Menu buttons', () => {
      const undersized = birdlabSrc
        .split(/\r?\n/)
        .filter(l => l.includes('px-3 py-1.5') && l.includes('← Menu'));
      expect(undersized).toEqual([]);
    });

    it('organizes MainMenu into 5 tracks with Reference Library collapsed by default and searchable', () => {
      loadTool(SOURCE, 'birdLab');
      const tool = window.StemLab._registry.birdLab;
      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      globalThis.IS_REACT_ACT_ENVIRONMENT = true;
      try {
        act(() => {
          root.render(React.createElement(() => tool.render({
            React,
            toolData: { birdLab: { view: 'menu' } },
            update: vi.fn(), addToast: vi.fn(), t: (_k, fb) => fb,
          })));
        });
        expect(host.querySelector('[data-birdlab-tracks]')).toBeTruthy();
        const coreCount = host.querySelectorAll('.birdlab-module-card').length;
        expect(coreCount).toBeGreaterThan(20);
        expect(coreCount).toBeLessThan(90);
        expect(host.querySelector('[data-birdlab-open-library]')).toBeTruthy();

        const libBtn = host.querySelector('[data-birdlab-track="library"]');
        act(() => libBtn.click());
        const libCount = host.querySelectorAll('.birdlab-module-card').length;
        expect(libCount).toBeGreaterThan(40);
      } finally {
        act(() => root.unmount());
        host.remove();
        delete globalThis.IS_REACT_ACT_ENVIRONMENT;
      }
    });

    it('composes Unified 177-species Almanac Life List additively without mutating Core 20 blLifeList', () => {
      loadTool(SOURCE, 'birdLab');
      const tool = window.StemLab._registry.birdLab;
      const update = vi.fn();
      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      globalThis.IS_REACT_ACT_ENVIRONMENT = true;
      try {
        act(() => {
          root.render(React.createElement(() => tool.render({
            React, update, addToast: vi.fn(), t: (_k, fb) => fb,
            toolData: {
              birdLab: {
                view: 'lifeList',
                blLifeList: { chickadee: { firstSeen: '2026-12-01T12:00:00Z', habitats: { forest: 1 } } },
                blWoodland: { list: { hermitThrush: { name: 'Hermit thrush', seasons: { summer: true } } } },
                blFieldNotebook: [{ id: 'fn1', speciesName: 'Bald Eagle', source: 'photoId', createdAt: '2026-12-02T12:00:00Z' }],
              },
            },
          })));
        });
        expect(host.querySelector('[data-lifelist-tab="core"]').textContent).toContain('1 / 20');
        expect(host.querySelector('[data-lifelist-tab="almanac"]').textContent).toContain('3 / 177');
        act(() => host.querySelector('[data-lifelist-tab="almanac"]').click());
        expect(host.querySelector('[data-lifelist-almanac]')).toBeTruthy();
        expect(host.textContent).toContain('Hermit Thrush');
        expect(host.textContent).toContain('Bald Eagle');
        expect(host.textContent).toContain('3D Woodland');
        expect(host.textContent).toContain('Photo ID');
        // Core 20 blLifeList was never mutated by viewing Almanac
        expect(update.mock.calls.filter(c => c[1] === 'blLifeList')).toEqual([]);
      } finally {
        act(() => root.unmount());
        host.remove();
        delete globalThis.IS_REACT_ACT_ENVIRONMENT;
      }
    });

    it('exposes optional Map Pin Region selector defaulting to Maine in EncyclopediaView', () => {
      loadTool(SOURCE, 'birdLab');
      const html = renderTool('birdLab', { birdLab: { view: 'encyclopedia' } });
      expect(html).toContain('data-enc-region-select="true"');
      expect(html).toContain('Maine (Northeast)');
      expect(html).toContain('Pacific Coast (OR / WA)');
    });

    it('upgrades DichotomousKeyView with Mystery Bird mode, QuizBankView with topic/self-check, and BirdCallTrainer with 0.75x + Compare Calls', () => {
      loadTool(SOURCE, 'birdLab');
      const dkHtml = renderTool('birdLab', { birdLab: { view: 'dichotomous' } });
      expect(dkHtml).toContain('Mystery Bird Challenge');

      const qbHtml = renderTool('birdLab', { birdLab: { view: 'quizBank' } });
      expect(qbHtml).toContain('data-quizbank-topics="true"');
      expect(qbHtml).toContain('data-quizbank-stats="true"');

      const callsHtml = renderTool('birdLab', { birdLab: { view: 'calls' } });
      expect(callsHtml).toContain('data-birdlab-calls-compare-tab="true"');
      expect(callsHtml).toContain('0.75× Slow');
      expect(birdlabSrc).toContain('quizChoicesRef.current = {};');
    });
  });

  describe('Wave 3A & 3C — 3D behaviorCode, Encyclopedia bridge, CER export, quality toggle, and docs', () => {
    it('emits canonical behaviorCode in birdlab_3d_wildlife.js and forwards it in birdlab_3d_engine.js', () => {
      expect(wildlifeSrc).toContain('function classifyBehaviorCode(');
      expect(wildlifeSrc).toContain('behaviorCode: classifyBehaviorCode(bird.behavior)');
      expect(engineSrc).toContain('getBehaviorCode');
      expect(engineSrc).toContain('behaviorCode:observed.behaviorCode');
    });

    it('classifies localized behavior text via behaviorCode, bridges to Encyclopedia/Compare, offers CER print, and toggles Chromebook quality', async () => {
      const componentSource = sliceBetween(birdlabSrc, '  function BirdlabResidentStudio(', '  // ── Reduced motion CSS', { file: SOURCE });
      const View = new Function('loadBirdlab3D', componentSource + '\nreturn Birdlab3DObservatory;')(() => Promise.resolve());
      const mountCalls = [];
      let publishState;
      const fakeController = Object.fromEntries(
        ['setCamera', 'setMode', 'setPaused', 'setSpeed', 'setLighting', 'setWeather', 'setSeason', 'setBinoculars', 'setCrouching', 'recordSighting', 'dispose', 'seek', 'resetView', 'restart'].map(k => [k, vi.fn()])
      );
      window.BirdLab3D = {
        mount: vi.fn((_canvas, opts) => {
          mountCalls.push(opts);
          publishState = opts.onState;
          opts.onState({
            ready: true, paused: false, camera: 'hermitThrush', mode: 'guided',
            lighting: 'daylight', weather: 'clear', season: 'summer', speed: 1,
            phase: 'gliding', label: 'Observing', altitude: 0, airspeed: 0, wingbeat: 0, time: 5,
            wildlife: [{ id: 'hermitThrush', name: 'Hermit thrush', behavior: 'Foraging' }],
            sightings: [],
          });
          return fakeController;
        }),
      };

      const onOpenSpecies = vi.fn();
      const onCompareSpecies = vi.fn();
      const saveWoodland = vi.fn();
      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      const prevMedia = window.matchMedia;
      window.matchMedia = vi.fn(() => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
      globalThis.IS_REACT_ACT_ENVIRONMENT = true;
      try {
        await act(async () => {
          root.render(React.createElement(View, {
            React,
            onBack: vi.fn(),
            onMenu: vi.fn(),
            onOpenSpecies,
            onCompareSpecies,
            progress: { woodland: {}, saveWoodland, award: vi.fn(), addLifer: vi.fn() },
          }));
        });

        // 3D -> Encyclopedia & Compare bridge in Guided mode
        const openBtn = host.querySelector('[data-birdlab-3d-open-enc="hermitThrush"]');
        const cmpBtn = host.querySelector('[data-birdlab-3d-compare="hermitThrush"]');
        expect(openBtn).toBeTruthy();
        expect(cmpBtn).toBeTruthy();
        await act(async () => openBtn.click());
        expect(onOpenSpecies).toHaveBeenCalledWith('hermitThrush');
        await act(async () => cmpBtn.click());
        expect(onCompareSpecies).toHaveBeenCalledWith('hermitThrush', 'robin');

        // Chromebook Light graphics quality toggle re-mounts with quality: 'low'
        const lightBtn = host.querySelector('[data-birdlab-quality="low"]');
        expect(lightBtn).toBeTruthy();
        await act(async () => lightBtn.click());
        expect(mountCalls.length).toBe(2);
        expect(mountCalls[1].quality).toBe('low');
        expect(saveWoodland).toHaveBeenCalled();

        // Free roam: localized non-English behavior string still maps cleanly via canonical behaviorCode!
        await act(async () => {
          publishState({
            mode: 'free', binoculars: true,
            observation: {
              id: 'hermitThrush', name: 'Hermit thrush', scientificName: 'Catharus guttatus',
              category: 'bird', identified: true, progress: 1, distance: 6.2,
              behavior: 'Buscando comida en la hojarasca',
              behaviorCode: 'foraging',
            },
            sightings: [{
              id: 'hermitThrush', name: 'Hermit thrush', scientificName: 'Catharus guttatus',
              behavior: 'Buscando comida en la hojarasca', behaviorCode: 'foraging',
              distance: 6.2, time: 18,
            }],
          });
        });
        expect(host.querySelector('[data-birdlab-log-behavior="foraging"]')).toBeTruthy();
        expect(host.querySelector('[data-birdlab-print-cer="true"]')).toBeTruthy();
      } finally {
        await act(async () => root.unmount());
        host.remove();
        window.matchMedia = prevMedia;
        delete globalThis.IS_REACT_ACT_ENVIRONMENT;
      }
    });

    it('ships updated tool-bird-lab.html, new manual-bird-lab.html, and manuals.html catalog entry', () => {
      const manualHtml = fs.readFileSync('manual-bird-lab.html', 'utf8');
      const toolHtml = fs.readFileSync('tool-bird-lab.html', 'utf8');
      const manualsCatalog = fs.readFileSync('manuals.html', 'utf8');
      expect(manualHtml).toContain('BirdLab: Teacher Manual');
      expect(manualHtml).toContain('NGSS');
      expect(manualHtml).toContain('3D Flight Observatory');
      expect(toolHtml).toContain('manual-bird-lab.html');
      expect(toolHtml).toContain('177-species');
      expect(manualsCatalog).toContain('id="manual-bird-lab"');
      expect(manualsCatalog).toContain('href="manual-bird-lab.html"');
    });
  });

  describe('Wave 4 — SVG key & contrast fixes, Adaptation Match Quiz, outdoor logger, and field upgrades', () => {
    it('eliminates duplicate ENC_P billRing/billLine keys and broken var(--allo-stem-text/panel) contrast rules', () => {
      const encHeadBlock = sliceBetween(birdlabSrc, "if (has('gullSpot'))", "if (has('billTwo'))", { file: SOURCE });
      expect((encHeadBlock.match(/key:\s*'brg'/g) || []).length).toBe(1);
      expect((encHeadBlock.match(/key:\s*'bln'/g) || []).length).toBe(1);
      expect(birdlabSrc).not.toContain("var(--allo-stem-text, #ffffff)");
      expect(birdlabSrc).not.toContain("var(--allo-stem-text, #f1f5f9)");
      expect(birdlabSrc).not.toContain("var(--allo-stem-panel, #1e293b)");
    });

    it('renders interactive Adaptation Match Quiz in BeakFeetLab covering all 8 bills and 9 feet with zero duplicate key warnings', () => {
      loadTool(SOURCE, 'birdLab');
      const tool = window.StemLab._registry.birdLab;
      const update = vi.fn();
      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      globalThis.IS_REACT_ACT_ENVIRONMENT = true;
      try {
        act(() => {
          root.render(React.createElement(() => tool.render({
            React, update, addToast: vi.fn(), t: (_k, fb) => fb,
            toolData: { birdLab: { view: 'beakFeet' } },
          })));
        });
        expect(host.querySelectorAll('[data-beak-icon]').length).toBe(8);
        expect(host.querySelectorAll('[data-foot-icon]').length).toBe(9);
        const quizTab = host.querySelector('[data-bf-tab="quiz"]');
        expect(quizTab).toBeTruthy();
        act(() => quizTab.click());
        expect(host.querySelector('[data-beakfeet-quiz="true"]')).toBeTruthy();
        expect(host.textContent).toContain('Question 1 / 17');
        const choices = host.querySelectorAll('[data-bf-choice]');
        expect(choices.length).toBe(4);
        act(() => choices[0].click());
        expect(host.querySelector('[role="status"]')).toBeTruthy();
        expect(host.textContent).toContain('Inspect');
        const dupKeyErrs = errSpy.mock.calls.filter(args => String(args[0] || '').includes('same key'));
        expect(dupKeyErrs).toEqual([]);
      } finally {
        errSpy.mockRestore();
        act(() => root.unmount());
        host.remove();
        delete globalThis.IS_REACT_ACT_ENVIRONMENT;
      }
    });

    it('supports direct outdoor sighting logging and notebook search/source filtering in FieldObservation', () => {
      loadTool(SOURCE, 'birdLab');
      const tool = window.StemLab._registry.birdLab;
      const update = vi.fn();
      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      globalThis.IS_REACT_ACT_ENVIRONMENT = true;
      try {
        act(() => {
          root.render(React.createElement(() => tool.render({
            React, update, addToast: vi.fn(), t: (_k, fb) => fb,
            toolData: {
              birdLab: {
                view: 'fieldObs',
                blFieldNotebook: [
                  { id: 'fn_sim', source: 'sim', speciesName: 'Common Loon', location: 'Moosehead Lake', date: '2026-12-01', count: 1, behaviors: ['Foraging'] },
                  { id: 'fn_out', source: 'outdoor', speciesName: 'Northern Cardinal', location: 'Schoolyard Oak', date: '2026-12-02', count: 2, behaviors: ['Calling/singing'] },
                ],
              },
            },
          })));
        });
        // Direct outdoor sighting flow skips tracking minigame
        const outdoorBtn = host.querySelector('[data-fo-outdoor-btn="true"]');
        expect(outdoorBtn).toBeTruthy();
        act(() => outdoorBtn.click());
        expect(host.querySelector('[data-fo-outdoor-picker="true"]')).toBeTruthy();
        const pickCardinal = host.querySelector('[data-fo-outdoor-species="cardinal"]');
        expect(pickCardinal).toBeTruthy();
        act(() => pickCardinal.click());
        expect(host.textContent).toContain('Real Outdoor Sighting');
        expect(host.textContent).toContain('Northern Cardinal');
      } finally {
        act(() => root.unmount());
        host.remove();
        delete globalThis.IS_REACT_ACT_ENVIRONMENT;
      }

      // Notebook search & source filter
      const host2 = document.createElement('div');
      document.body.appendChild(host2);
      const root2 = ReactDOMClient.createRoot(host2);
      globalThis.IS_REACT_ACT_ENVIRONMENT = true;
      try {
        act(() => {
          root2.render(React.createElement(() => tool.render({
            React, update, addToast: vi.fn(), t: (_k, fb) => fb,
            toolData: {
              birdLab: {
                view: 'fieldObs',
                blFieldNotebook: [
                  { id: 'fn_sim', source: 'sim', speciesName: 'Common Loon', location: 'Moosehead Lake', date: '2026-12-01', count: 1, behaviors: ['Foraging'] },
                  { id: 'fn_out', source: 'outdoor', speciesName: 'Northern Cardinal', location: 'Schoolyard Oak', date: '2026-12-02', count: 2, behaviors: ['Calling/singing'] },
                ],
              },
            },
          })));
        });
        const nbBtn = [...host2.querySelectorAll('button')].find(b => b.textContent.includes('My field notebook'));
        expect(nbBtn).toBeTruthy();
        act(() => nbBtn.click());
        expect(host2.querySelectorAll('[data-fo-entry]').length).toBe(2);
        act(() => host2.querySelector('[data-fo-nb-filter="outdoor"]').click());
        const visibleEntries = [...host2.querySelectorAll('[data-fo-entry]')];
        expect(visibleEntries.length).toBe(1);
        expect(visibleEntries[0].textContent).toContain('Northern Cardinal');
        expect(visibleEntries[0].textContent).not.toContain('Moosehead Lake');
      } finally {
        act(() => root2.unmount());
        host2.remove();
        delete globalThis.IS_REACT_ACT_ENVIRONMENT;
      }
    });

    it('enhances CompareLab with playable audio, LifeListView with CSV/print export, HabitatMatchLab with I-Spy bridge, and SilhouetteQuiz with keyboard/streak/Encyclopedia reveal', () => {
      loadTool(SOURCE, 'birdLab');
      const tool = window.StemLab._registry.birdLab;
      const update = vi.fn();
      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      globalThis.IS_REACT_ACT_ENVIRONMENT = true;
      try {
        // CompareLab audio + Swap
        act(() => {
          root.render(React.createElement(() => tool.render({
            React, update, addToast: vi.fn(), t: (_k, fb) => fb,
            toolData: { birdLab: { view: 'compare', cmpLeft: 'chickadee', cmpRight: 'robin' } },
          })));
        });
        expect(host.querySelector('[data-compare-audio="left"]')).toBeTruthy();
        expect(host.querySelector('[data-compare-audio="right"]')).toBeTruthy();
        expect(host.textContent).toContain('Swap');

        // LifeListView Export CSV & Print Checklist + zero duplicate-key warnings on Almanac plates
        act(() => {
          root.render(React.createElement(() => tool.render({
            React, update, addToast: vi.fn(), t: (_k, fb) => fb,
            toolData: {
              birdLab: {
                view: 'lifeList',
                blFieldNotebook: [{ id: 'fn_o1', source: 'outdoor', speciesName: 'Ring-billed Gull', createdAt: '2026-12-03T12:00:00Z' }],
              },
            },
          })));
        });
        expect(host.querySelector('[data-lifelist-export-csv="true"]')).toBeTruthy();
        expect(host.querySelector('[data-lifelist-print="true"]')).toBeTruthy();
        act(() => host.querySelector('[data-lifelist-tab="almanac"]').click());
        expect(host.textContent).toContain('Outdoor Log');

        // HabitatMatchLab I-Spy & Encyclopedia reveal bridge
        act(() => {
          root.render(React.createElement(() => tool.render({
            React, update, addToast: vi.fn(), t: (_k, fb) => fb,
            toolData: { birdLab: { view: 'habitatMatch' } },
          })));
        });
        const firstRadio = host.querySelector('[role="radio"]');
        act(() => firstRadio.click());
        expect(host.querySelector('[data-hm-open-ispy]')).toBeTruthy();

        // SilhouetteQuiz streak, Shuffle/Restart, keyboard 1-4 answer, and Encyclopedia reveal
        act(() => {
          root.render(React.createElement(() => tool.render({
            React, update, addToast: vi.fn(), t: (_k, fb) => fb,
            toolData: { birdLab: { view: 'silhouetteQuiz' } },
          })));
        });
        expect(host.textContent).toContain('Streak: 0');
        expect(host.textContent).toContain('Shuffle');
        act(() => { window.dispatchEvent(new KeyboardEvent('keydown', { key: '1', bubbles: true })); });
        expect(host.querySelector('[role="status"]')).toBeTruthy();
        expect(host.textContent).toContain('Inspect Bald Eagle in Encyclopedia');

        const dupKeyErrs = errSpy.mock.calls.filter(args => String(args[0] || '').includes('same key'));
        expect(dupKeyErrs).toEqual([]);
      } finally {
        errSpy.mockRestore();
        act(() => root.unmount());
        host.remove();
        delete globalThis.IS_REACT_ACT_ENVIRONMENT;
      }
    });
  });

  describe('Wave 5 — Backyard Feeder Ecology Simulator, Migration Stopover Lab, and cross-module bridges', () => {
    it('runs the Backyard Feeder Ecology Simulator with seasonal visitors, Maine bear/safety scoring, and science-track placement', () => {
      loadTool(SOURCE, 'birdLab');
      const tool = window.StemLab._registry.birdLab;
      const update = vi.fn();
      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      globalThis.IS_REACT_ACT_ENVIRONMENT = true;
      try {
        act(() => {
          root.render(React.createElement(() => tool.render({
            React, update, addToast: vi.fn(), t: (_k, fb) => fb,
            toolData: { birdLab: { view: 'feeder' } },
          })));
        });
        expect(host.querySelector('[data-feeder-sim="true"]')).toBeTruthy();
        expect(host.querySelector('[data-feeder-visitor="Black-capped Chickadee"]')).toBeTruthy();
        const initialSafety = Number(host.querySelector('[data-feeder-safety-score]')?.getAttribute('data-feeder-safety-score'));
        expect(initialSafety).toBe(50);

        // Enable window decals + indoor cats → safety score rises to 100
        act(() => host.querySelector('[data-feeder-practice="windows"]').click());
        act(() => host.querySelector('[data-feeder-practice="cats"]').click());
        expect(Number(host.querySelector('[data-feeder-safety-score]')?.getAttribute('data-feeder-safety-score'))).toBe(100);

        // Switch to Summer with seed/suet active → Maine black bear season alert triggers
        act(() => host.querySelector('[data-feeder-season="summer"]').click());
        expect(host.textContent).toContain('Maine bear season');

        // Add Nectar feeder + Nectar food → Ruby-throated Hummingbird visits!
        act(() => host.querySelector('[data-feeder-station="nectar"]').click());
        act(() => host.querySelector('[data-feeder-food="nectar"]').click());
        expect(host.querySelector('[data-feeder-visitor="Ruby-throated Hummingbird"]')).toBeTruthy();

        const dupKeyErrs = errSpy.mock.calls.filter(args => String(args[0] || '').includes('same key'));
        expect(dupKeyErrs).toEqual([]);
      } finally {
        errSpy.mockRestore();
        act(() => root.unmount());
        host.remove();
        delete globalThis.IS_REACT_ACT_ENVIRONMENT;
      }
    });

    it('runs the Migration Stopover & Lights-Out Lab with trait-specific responses for nocturnal vs diurnal migrants', () => {
      loadTool(SOURCE, 'birdLab');
      const tool = window.StemLab._registry.birdLab;
      const update = vi.fn();
      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      globalThis.IS_REACT_ACT_ENVIRONMENT = true;
      try {
        act(() => {
          root.render(React.createElement(() => tool.render({
            React, update, addToast: vi.fn(), t: (_k, fb) => fb,
            toolData: { birdLab: { view: 'migration' } },
          })));
        });
        const simTab = host.querySelector('[data-mig-tab="sim"]');
        expect(simTab).toBeTruthy();
        act(() => simTab.click());
        expect(host.querySelector('[data-migration-sim="true"]')).toBeTruthy();

        const beforeSurvival = Number(host.querySelector('[data-mig-survival]')?.getAttribute('data-mig-survival'));
        expect(host.textContent).toContain('Artificial night lighting');

        // Applying Lights Out + Restoring Stopovers dramatically improves Blackpoll Warbler survival
        act(() => host.querySelector('[data-mig-conserve="true"]').click());
        const afterSurvival = Number(host.querySelector('[data-mig-survival]')?.getAttribute('data-mig-survival'));
        expect(afterSurvival).toBeGreaterThan(beforeSurvival + 20);

        // Diurnal Broad-winged Hawk under headwinds identifies wind/storms as primary bottleneck
        act(() => host.querySelector('[data-mig-species="broadwing"]').click());
        act(() => host.querySelector('[data-mig-wind="headwind"]').click());
        expect(host.textContent).toContain('Adverse headwinds');
      } finally {
        act(() => root.unmount());
        host.remove();
        delete globalThis.IS_REACT_ACT_ENVIRONMENT;
      }
    });

    it('adds voice/Encyclopedia bridges to FieldMarksTrainer, architecture filters to NestGallery, and comparator links to PlumageView & ConfusingPairsView', () => {
      loadTool(SOURCE, 'birdLab');
      const tool = window.StemLab._registry.birdLab;
      const update = vi.fn();
      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      globalThis.IS_REACT_ACT_ENVIRONMENT = true;
      try {
        // FieldMarksTrainer voice + Encyclopedia + Compare strip
        act(() => {
          root.render(React.createElement(() => tool.render({
            React, update, addToast: vi.fn(), t: (_k, fb) => fb,
            toolData: { birdLab: { view: 'fieldMarks' } },
          })));
        });
        expect(host.querySelector('[data-birdlab-fieldmark-bridges="true"]')).toBeTruthy();
        expect(host.textContent).toContain('Hear call sketch');
        expect(host.textContent).toContain('Compare vs Tufted Titmouse');

        // NestGallery starts with all 19 nests and filters cleanly by architecture
        act(() => {
          root.render(React.createElement(() => tool.render({
            React, update, addToast: vi.fn(), t: (_k, fb) => fb,
            toolData: { birdLab: { view: 'nestGallery' } },
          })));
        });
        expect(host.querySelectorAll('[data-nest-pick]').length).toBe(19);
        act(() => host.querySelector('[data-nest-filter="cavity"]').click());
        const cavityCount = host.querySelectorAll('[data-nest-pick]').length;
        expect(cavityCount).toBeGreaterThan(0);
        expect(cavityCount).toBeLessThan(19);
        expect(host.textContent).toContain('Compare Eggs in Egg Gallery');

        // PlumageView Encyclopedia + Compare links
        act(() => {
          root.render(React.createElement(() => tool.render({
            React, update, addToast: vi.fn(), t: (_k, fb) => fb,
            toolData: { birdLab: { view: 'plumage' } },
          })));
        });
        expect(host.textContent).toContain('Compare species');

        // ConfusingPairsView 177-species comparator bridge after reveal
        act(() => {
          root.render(React.createElement(() => tool.render({
            React, update, addToast: vi.fn(), t: (_k, fb) => fb,
            toolData: { birdLab: { view: 'confusing' } },
          })));
        });
        const revealBtn = [...host.querySelectorAll('button')].find(b => b.textContent === 'Reveal identities');
        expect(revealBtn).toBeTruthy();
        act(() => revealBtn.click());
        expect(host.querySelector('[data-pair-open-compare="true"]')).toBeTruthy();
      } finally {
        act(() => root.unmount());
        host.remove();
        delete globalThis.IS_REACT_ACT_ENVIRONMENT;
      }
    });
  });

  describe('Wave 6 — 7 Simple Actions Conservation Lab, Maine Climate Explorer, Egg Detective & Feather Quiz', () => {
    it('runs the 7 Simple Actions Conservation Impact Lab with threat coverage and scale switching', () => {
      loadTool(SOURCE, 'birdLab');
      const tool = window.StemLab._registry.birdLab;
      const update = vi.fn();
      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      globalThis.IS_REACT_ACT_ENVIRONMENT = true;
      try {
        act(() => {
          root.render(React.createElement(() => tool.render({
            React, update, addToast: vi.fn(), t: (_k, fb) => fb,
            toolData: { birdLab: { view: 'conservation' } },
          })));
        });
        const actTab = host.querySelector('[data-conservation-tab="actions"]');
        expect(actTab).toBeTruthy();
        act(() => actTab.click());
        expect(host.querySelector('[data-conservation-actions="true"]')).toBeTruthy();
        const beforeCov = Number(host.querySelector('[data-conservation-coverage]')?.getAttribute('data-conservation-coverage'));
        expect(beforeCov).toBe(29);

        act(() => host.querySelector('[data-conservation-action="cats"]').click());
        act(() => host.querySelector('[data-conservation-action="natives"]').click());
        const afterCov = Number(host.querySelector('[data-conservation-coverage]')?.getAttribute('data-conservation-coverage'));
        expect(afterCov).toBe(73);

        act(() => host.querySelector('[data-conservation-scale="school"]').click());
        expect(host.textContent).toContain('4× community multiplier');
        expect(host.querySelector('[data-conservation-print="true"]')).toBeTruthy();
      } finally {
        act(() => root.unmount());
        host.remove();
        delete globalThis.IS_REACT_ACT_ENVIRONMENT;
      }
    });

    it('runs the Maine Climate & Range-Shift Explorer across warming scenarios and ecosystems', () => {
      loadTool(SOURCE, 'birdLab');
      const tool = window.StemLab._registry.birdLab;
      const update = vi.fn();
      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      globalThis.IS_REACT_ACT_ENVIRONMENT = true;
      try {
        act(() => {
          root.render(React.createElement(() => tool.render({
            React, update, addToast: vi.fn(), t: (_k, fb) => fb,
            toolData: { birdLab: { view: 'climateBirds' } },
          })));
        });
        expect(host.querySelector('[data-climate-explorer="true"]')).toBeTruthy();
        expect(host.querySelectorAll('[data-climate-species]').length).toBe(6);
        const atRiskBaseline = Number(host.querySelector('[data-climate-at-risk]')?.getAttribute('data-climate-at-risk'));
        act(() => host.querySelector('[data-climate-scenario="3.5"]').click());
        const atRiskHigh = Number(host.querySelector('[data-climate-at-risk]')?.getAttribute('data-climate-at-risk'));
        expect(atRiskHigh).toBeGreaterThan(atRiskBaseline);

        act(() => host.querySelector('[data-climate-eco="coast"]').click());
        expect(host.querySelectorAll('[data-climate-species]').length).toBe(1);
        expect(host.textContent).toContain('Atlantic Puffin');

        const dupKeyErrs = errSpy.mock.calls.filter(args => String(args[0] || '').includes('same key'));
        expect(dupKeyErrs).toEqual([]);
      } finally {
        errSpy.mockRestore();
        act(() => root.unmount());
        host.remove();
        delete globalThis.IS_REACT_ACT_ENVIRONMENT;
      }
    });

    it('adds interactive Egg Detective Quiz to EggGallery and Identify Parts Quiz to FeatherAnatomyLab without breaking browse/explore defaults', () => {
      loadTool(SOURCE, 'birdLab');
      const tool = window.StemLab._registry.birdLab;
      const update = vi.fn();
      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      globalThis.IS_REACT_ACT_ENVIRONMENT = true;
      try {
        // EggGallery defaults to browse with all egg cards visible, then switches cleanly to Egg Detective Quiz
        act(() => {
          root.render(React.createElement(() => tool.render({
            React, update, addToast: vi.fn(), t: (_k, fb) => fb,
            toolData: { birdLab: { view: 'eggGallery' } },
          })));
        });
        expect(host.querySelectorAll('[data-egg-card]').length).toBeGreaterThan(10);
        act(() => host.querySelector('[data-egg-tab="quiz"]').click());
        expect(host.querySelector('[data-egg-quiz="true"]')).toBeTruthy();
        const eggChoices = host.querySelectorAll('[data-egg-choice]');
        expect(eggChoices.length).toBe(4);
        act(() => eggChoices[0].click());
        expect(host.querySelector('[role="status"]')).toBeTruthy();

        // FeatherAnatomyLab defaults to explore with [data-feather-part] hotspots, then switches cleanly to Identify Parts Quiz
        act(() => {
          root.render(React.createElement(() => tool.render({
            React, update, addToast: vi.fn(), t: (_k, fb) => fb,
            toolData: { birdLab: { view: 'featherAnatomy' } },
          })));
        });
        expect(host.querySelectorAll('[data-feather-part]').length).toBeGreaterThan(4);
        act(() => host.querySelector('[data-feather-tab="quiz"]').click());
        expect(host.querySelector('[data-feather-quiz="true"]')).toBeTruthy();
        const fChoices = host.querySelectorAll('[data-feather-quiz-choice]');
        expect(fChoices.length).toBeGreaterThan(4);
        act(() => fChoices[0].click());
        expect(host.querySelector('[role="status"]')).toBeTruthy();
      } finally {
        act(() => root.unmount());
        host.remove();
        delete globalThis.IS_REACT_ACT_ENVIRONMENT;
      }
    });
  });

  describe('Wave 7 — Biodiversity Shannon Calculator, Owl & Raptor ID Challenges, and updated docs', () => {
    it('computes accurate Shannon H\', Pielou J\', and Simpson 1-D indices and imports Field Notebook tallies in CitizenScienceBridge', () => {
      loadTool(SOURCE, 'birdLab');
      const tool = window.StemLab._registry.birdLab;
      const update = vi.fn();
      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      globalThis.IS_REACT_ACT_ENVIRONMENT = true;
      try {
        act(() => {
          root.render(React.createElement(() => tool.render({
            React, update, addToast: vi.fn(), t: (_k, fb) => fb,
            toolData: {
              birdLab: {
                view: 'citizenScience',
                blFieldNotebook: [
                  { id: 'n1', speciesName: 'Black-capped Chickadee', count: 4 },
                  { id: 'n2', speciesName: 'Northern Cardinal', count: 4 },
                  { id: 'n3', speciesName: 'Blue Jay', count: 4 },
                ],
              },
            },
          })));
        });
        const bioTab = host.querySelector('[data-cs-tab="biodiversity"]');
        expect(bioTab).toBeTruthy();
        act(() => bioTab.click());
        expect(host.querySelector('[data-biodiversity-lab="true"]')).toBeTruthy();

        // Balanced Scarborough Marsh preset has high evenness & Shannon H'
        const marshH = Number(host.querySelector('[data-bio-shannon]')?.getAttribute('data-bio-shannon'));
        const marshJ = Number(host.querySelector('[data-bio-evenness]')?.getAttribute('data-bio-evenness'));
        expect(marshH).toBeGreaterThan(1.5);
        expect(marshJ).toBeGreaterThan(0.85);

        // Dominated urban lot preset has much lower evenness despite higher N
        act(() => host.querySelector('[data-bio-preset="urban"]').click());
        const urbanJ = Number(host.querySelector('[data-bio-evenness]')?.getAttribute('data-bio-evenness'));
        expect(urbanJ).toBeLessThan(0.7);

        // Import from Field Notebook (3 equally abundant species => J' = 1.00, H' = ln(3) ≈ 1.10)
        act(() => host.querySelector('[data-bio-import-nb="true"]').click());
        expect(host.querySelector('[data-bio-richness]')?.getAttribute('data-bio-richness')).toBe('3');
        expect(host.querySelector('[data-bio-evenness]')?.getAttribute('data-bio-evenness')).toBe('1.00');
        expect(host.querySelector('[data-bio-shannon]')?.getAttribute('data-bio-shannon')).toBe('1.10');
        expect(host.querySelector('[data-bio-export-csv="true"]')).toBeTruthy();
        expect(host.querySelector('[data-bio-print="true"]')).toBeTruthy();
      } finally {
        act(() => root.unmount());
        host.remove();
        delete globalThis.IS_REACT_ACT_ENVIRONMENT;
      }
    });

    it('adds interactive ID Challenge tabs to OwlDeepView and RaptorDeepView while preserving scale lineups in browse mode', () => {
      loadTool(SOURCE, 'birdLab');
      const tool = window.StemLab._registry.birdLab;
      const update = vi.fn();
      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      globalThis.IS_REACT_ACT_ENVIRONMENT = true;
      try {
        // OwlDeepView
        act(() => {
          root.render(React.createElement(() => tool.render({
            React, update, addToast: vi.fn(), t: (_k, fb) => fb,
            toolData: { birdLab: { view: 'owls' } },
          })));
        });
        expect(host.querySelectorAll('[data-owl]').length).toBe(8);
        act(() => host.querySelector('[data-owl-tab="quiz"]').click());
        expect(host.querySelector('[data-owl-quiz="true"]')).toBeTruthy();
        const owlChoices = host.querySelectorAll('[data-owl-choice]');
        expect(owlChoices.length).toBe(4);
        act(() => owlChoices[0].click());
        expect(host.querySelector('[role="status"]')).toBeTruthy();

        // RaptorDeepView
        act(() => {
          root.render(React.createElement(() => tool.render({
            React, update, addToast: vi.fn(), t: (_k, fb) => fb,
            toolData: { birdLab: { view: 'raptors' } },
          })));
        });
        expect(host.querySelectorAll('[data-raptor]').length).toBe(12);
        act(() => host.querySelector('[data-raptor-tab="quiz"]').click());
        expect(host.querySelector('[data-raptor-quiz="true"]')).toBeTruthy();
        const rapChoices = host.querySelectorAll('[data-raptor-choice]');
        expect(rapChoices.length).toBe(4);
        act(() => rapChoices[0].click());
        expect(host.querySelector('[role="status"]')).toBeTruthy();
      } finally {
        act(() => root.unmount());
        host.remove();
        delete globalThis.IS_REACT_ACT_ENVIRONMENT;
      }
    });

    it('documents the Waves 4–7 inquiry labs in manual-bird-lab.html and tool-bird-lab.html', () => {
      const manualHtml = fs.readFileSync('manual-bird-lab.html', 'utf8');
      const toolHtml = fs.readFileSync('tool-bird-lab.html', 'utf8');
      expect(manualHtml).toContain('Shannon Biodiversity Calculator');
      expect(manualHtml).toContain('Backyard Feeder Ecology');
      expect(manualHtml).toContain('Migration Stopover');
      expect(toolHtml).toContain('Shannon Biodiversity Calculator');
      expect(toolHtml).toContain('7 Simple Actions Conservation Planner');
    });
  });

  describe('Wave 8 — Mark-Recapture Bird Banding Lab, Warbler & Shorebird ID Challenges, and Family Bridges', () => {
    it('runs the Lincoln-Petersen & Chapman Mark-Recapture Bird Banding Lab with assumption stress-tests in ResearchTechView', () => {
      loadTool(SOURCE, 'birdLab');
      const tool = window.StemLab._registry.birdLab;
      const update = vi.fn();
      const awardXP = vi.fn();
      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      globalThis.IS_REACT_ACT_ENVIRONMENT = true;
      try {
        act(() => {
          root.render(React.createElement(() => tool.render({
            React, update, addToast: vi.fn(), awardXP, t: (_k, fb) => fb,
            toolData: { birdLab: { view: 'researchTech' } },
          })));
        });
        expect(host.querySelector('[data-mark-recapture-lab="true"]')).toBeTruthy();
        // Initial Chickadee sample: M=25, C=25, R=5 => LP = 125, Chapman = round(26*26/6 - 1) = 112
        expect(host.querySelector('[data-mr-lp]')?.getAttribute('data-mr-lp')).toBe('125');
        expect(host.querySelector('[data-mr-chapman]')?.getAttribute('data-mr-chapman')).toBe('112');

        // Run 5 trials and verify trials accumulate & XP awards
        act(() => host.querySelector('[data-mr-run5="true"]').click());
        expect(host.textContent).toContain('Mean (6 trials)');
        expect(awardXP).toHaveBeenCalled();

        // Toggle trap-shy violation and confirm ecological bias warning displays
        const shyChk = host.querySelector('#mr-chk-shy');
        expect(shyChk).toBeTruthy();
        act(() => shyChk.click());
        expect(host.textContent).toContain('Active Assumption Violation');

        // Reveal True N shows the true station population (120)
        act(() => host.querySelector('[data-mr-reveal="true"]').click());
        expect(host.querySelector('[data-mr-true-panel="true"]')?.textContent).toContain('N = 120');

        // Switch station to Tree Swallow (true N = 240) and verify export buttons
        act(() => host.querySelector('[data-mr-station="swallow"]').click());
        expect(host.textContent).toContain('Scarborough Marsh Banding Station');
        expect(host.querySelector('[data-mr-export-csv="true"]')).toBeTruthy();
        expect(host.querySelector('[data-mr-print="true"]')).toBeTruthy();
      } finally {
        act(() => root.unmount());
        host.remove();
        delete globalThis.IS_REACT_ACT_ENVIRONMENT;
      }
    });

    it('adds Warbler and Shorebird ID Challenges and Encyclopedia/Compare bridges while preserving all family E2E selectors', () => {
      loadTool(SOURCE, 'birdLab');
      const tool = window.StemLab._registry.birdLab;
      const update = vi.fn();
      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      globalThis.IS_REACT_ACT_ENVIRONMENT = true;
      try {
        // WarblerDeepView: preserves exact 15 picker chips inside div.flex.gap-2.flex-wrap.mb-3 > button
        act(() => {
          root.render(React.createElement(() => tool.render({
            React, update, addToast: vi.fn(), t: (_k, fb) => fb,
            toolData: { birdLab: { view: 'warblers' } },
          })));
        });
        expect(host.querySelectorAll('div.flex.gap-2.flex-wrap.mb-3 > button').length).toBe(15);
        expect(host.textContent).toContain('Read Encyclopedia Entry');
        act(() => host.querySelector('[data-warbler-tab="quiz"]').click());
        expect(host.querySelector('[data-warbler-quiz="true"]')).toBeTruthy();
        const wbChoices = host.querySelectorAll('[data-warbler-choice]');
        expect(wbChoices.length).toBe(4);
        act(() => host.querySelector('[data-warbler-hint="true"]').click());
        expect(host.textContent).toContain('Key Mark:');
        act(() => wbChoices[0].click());
        expect(host.textContent).toContain('Next warbler');

        // ShorebirdsView: preserves [data-shorebird-figure] in browse mode and runs Shorebird Proportions Challenge
        act(() => {
          root.render(React.createElement(() => tool.render({
            React, update, addToast: vi.fn(), t: (_k, fb) => fb,
            toolData: { birdLab: { view: 'shorebirds' } },
          })));
        });
        expect(host.querySelector('[data-shorebird-figure]')).toBeTruthy();
        expect(host.textContent).toContain('Read Encyclopedia Entry');
        act(() => host.querySelector('[data-shorebird-tab="quiz"]').click());
        expect(host.querySelector('[data-shorebird-quiz="true"]')).toBeTruthy();
        const sbChoices = host.querySelectorAll('[data-shorebird-choice]');
        expect(sbChoices.length).toBe(4);
        act(() => sbChoices[0].click());
        expect(host.textContent).toContain('Next shorebird');

        // WaterfowlView: adds Encyclopedia/Compare without leaking into button.rounded-lg.text-xs picker count
        act(() => {
          root.render(React.createElement(() => tool.render({
            React, update, addToast: vi.fn(), t: (_k, fb) => fb,
            toolData: { birdLab: { view: 'waterfowl' } },
          })));
        });
        expect(host.querySelectorAll('button.rounded-lg.text-xs').length).toBe(20);
        expect(host.textContent).toContain('Read Encyclopedia Entry');

        // SeabirdsView: adds Encyclopedia/Compare without adding extra button[aria-pressed]
        act(() => {
          root.render(React.createElement(() => tool.render({
            React, update, addToast: vi.fn(), t: (_k, fb) => fb,
            toolData: { birdLab: { view: 'seabirds' } },
          })));
        });
        expect(host.querySelectorAll('div.flex.gap-2.flex-wrap.mb-3 > button[aria-pressed]').length).toBe(12);
        const sbEncBtn = [...host.querySelectorAll('button')].find(b => b.textContent.includes('Read Encyclopedia Entry'));
        expect(sbEncBtn).toBeTruthy();
        expect(sbEncBtn.hasAttribute('aria-pressed')).toBe(false);

        // NestboxView: adds Encyclopedia link cleanly
        act(() => {
          root.render(React.createElement(() => tool.render({
            React, update, addToast: vi.fn(), t: (_k, fb) => fb,
            toolData: { birdLab: { view: 'nestbox' } },
          })));
        });
        expect(host.textContent).toContain('Read the full encyclopedia entry');
      } finally {
        act(() => root.unmount());
        host.remove();
        delete globalThis.IS_REACT_ACT_ENVIRONMENT;
      }
    });

    it('promotes researchTech to Science track and documents Wave 8 labs in manual-bird-lab.html and tool-bird-lab.html', () => {
      const src = fs.readFileSync(SOURCE, 'utf8');
      expect(src).toMatch(/science:\s*\[[^\]]*'researchTech'/);
      const manualHtml = fs.readFileSync('manual-bird-lab.html', 'utf8');
      const toolHtml = fs.readFileSync('tool-bird-lab.html', 'utf8');
      expect(manualHtml).toContain('Mark&ndash;Recapture');
      expect(manualHtml).toContain('Warblers');
      expect(toolHtml).toContain('Mark&ndash;Recapture Bird Banding');
      expect(toolHtml).toContain('Warblers, Shorebirds,');
    });
  });

  describe('Wave 9 — Universal Family ID Challenges, Gull Aging Challenge & Track/Sign Detective', () => {
    it('upgrades BirdSpeciesFamilyView across all 7 Maine families with ID Challenges, audio/Encyclopedia bridges, and preserved E2E selectors', () => {
      loadTool(SOURCE, 'birdLab');
      const tool = window.StemLab._registry.birdLab;
      const update = vi.fn();
      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      globalThis.IS_REACT_ACT_ENVIRONMENT = true;
      try {
        // Test flyvireo (10 species): preserves exact 10 chips in div.flex.gap-2.flex-wrap.mb-3 > button AND aria-pressed count
        act(() => {
          root.render(React.createElement(() => tool.render({
            React, update, addToast: vi.fn(), t: (_k, fb) => fb,
            toolData: { birdLab: { view: 'flyvireo' } },
          })));
        });
        expect(host.querySelectorAll('div.flex.gap-2.flex-wrap.mb-3 > button').length).toBe(10);
        expect(host.querySelectorAll('button[aria-pressed]').length).toBe(10);
        expect(host.textContent).toContain('Read Encyclopedia Entry');

        // Switch to Family ID Challenge in flyvireo
        act(() => host.querySelector('[data-family-tab="quiz"]').click());
        expect(host.querySelector('[data-family-quiz="flyvireo"]')).toBeTruthy();
        const fvChoices = host.querySelectorAll('[data-family-choice]');
        expect(fvChoices.length).toBe(4);
        act(() => fvChoices[0].click());
        expect(host.textContent).toContain('Next bird');

        // Test sparrows (15 species): preserves exact 15 aria-pressed chips & switches to quiz cleanly
        act(() => {
          root.render(React.createElement(() => tool.render({
            React, update, addToast: vi.fn(), t: (_k, fb) => fb,
            toolData: { birdLab: { view: 'sparrows' } },
          })));
        });
        expect(host.querySelectorAll('button[aria-pressed]').length).toBe(15);
        act(() => host.querySelector('[data-family-tab="quiz"]').click());
        expect(host.querySelector('[data-family-quiz="sparrows"]')).toBeTruthy();
        expect(host.querySelectorAll('[data-family-choice]').length).toBe(4);

        // Test hummswift (3 species): 3 choices & preserved 3 aria-pressed chips
        act(() => {
          root.render(React.createElement(() => tool.render({
            React, update, addToast: vi.fn(), t: (_k, fb) => fb,
            toolData: { birdLab: { view: 'hummswift' } },
          })));
        });
        expect(host.querySelectorAll('button[aria-pressed]').length).toBe(3);
        act(() => host.querySelector('[data-family-tab="quiz"]').click());
        expect(host.querySelectorAll('[data-family-choice]').length).toBe(3);
      } finally {
        act(() => root.unmount());
        host.remove();
        delete globalThis.IS_REACT_ACT_ENVIRONMENT;
      }
    });

    it('adds Gull Aging & ID Challenge to GullIdView and Track & Sign Detective Quiz to TracksSignView without breaking browse defaults', () => {
      loadTool(SOURCE, 'birdLab');
      const tool = window.StemLab._registry.birdLab;
      const update = vi.fn();
      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      globalThis.IS_REACT_ACT_ENVIRONMENT = true;
      try {
        // GullIdView: preserves 3 [data-gull-stage] svgs in browse mode + adds Encyclopedia/Compare + Gull Quiz
        act(() => {
          root.render(React.createElement(() => tool.render({
            React, update, addToast: vi.fn(), t: (_k, fb) => fb,
            toolData: { birdLab: { view: 'gullId' } },
          })));
        });
        expect(host.querySelectorAll('[data-gull-stage]').length).toBe(3);
        expect(host.textContent).toContain('Read Encyclopedia Entry');
        act(() => host.querySelector('[data-gull-tab="quiz"]').click());
        expect(host.querySelector('[data-gull-quiz="true"]')).toBeTruthy();
        expect(host.querySelectorAll('[data-gull-stage]').length).toBe(3);
        const gChoices = host.querySelectorAll('[data-gull-choice]');
        expect(gChoices.length).toBe(4);
        act(() => gChoices[0].click());
        expect(host.textContent).toContain('Next gull');

        // TracksSignView: preserves [data-track-figure] in browse mode + adds Encyclopedia + Track Detective Quiz with masked species names
        act(() => {
          root.render(React.createElement(() => tool.render({
            React, update, addToast: vi.fn(), t: (_k, fb) => fb,
            toolData: { birdLab: { view: 'tracksSign' } },
          })));
        });
        expect(host.querySelector('[data-track-figure]')).toBeTruthy();
        expect(host.textContent).toContain('Read the full encyclopedia entry');
        act(() => host.querySelector('[data-track-tab="quiz"]').click());
        expect(host.querySelector('[data-track-quiz="true"]')).toBeTruthy();
        // Wild Turkey is Q1 — its feeding sign mentions "turkeys" which should be masked to "[this bird]"
        expect(host.textContent).toContain('[this bird]');
        const tChoices = host.querySelectorAll('[data-track-choice]');
        expect(tChoices.length).toBe(4);
        act(() => tChoices[0].click());
        expect(host.textContent).toContain('Next evidence');
      } finally {
        act(() => root.unmount());
        host.remove();
        delete globalThis.IS_REACT_ACT_ENVIRONMENT;
      }
    });
  });

  describe('Wave 10 — DDT Biomagnification & Raptor Recovery Lab plus Waterfowl & Seabird ID Challenges', () => {
    it('runs the Biomagnification & Raptor Recovery Simulator across food chains and policy presets in RecoveryView', () => {
      loadTool(SOURCE, 'birdLab');
      const tool = window.StemLab._registry.birdLab;
      const update = vi.fn();
      const awardXP = vi.fn();
      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      globalThis.IS_REACT_ACT_ENVIRONMENT = true;
      try {
        act(() => {
          root.render(React.createElement(() => tool.render({
            React, update, addToast: vi.fn(), awardXP, t: (_k, fb) => fb,
            toolData: { birdLab: { view: 'recovery' } },
          })));
        });
        expect(host.querySelector('[data-biomagnification-lab="true"]')).toBeTruthy();
        // Default 1962 Peak DDT (0.04 ppm * 8^4 = 163.8 ppm) causes severe eggshell thinning & population decline
        const peakShell = Number(host.querySelector('[data-biomag-shell]')?.getAttribute('data-biomag-shell'));
        const peakPairs = Number(host.querySelector('[data-biomag-end-pairs]')?.getAttribute('data-biomag-end-pairs'));
        expect(peakShell).toBeLessThan(80);
        expect(peakPairs).toBeLessThan(30);

        // Apply 2025 Clean Watershed + Lead-Free preset => healthy eggshells & strong recovery
        act(() => host.querySelector('[data-biomag-preset="2025"]').click());
        const cleanShell = Number(host.querySelector('[data-biomag-shell]')?.getAttribute('data-biomag-shell'));
        const cleanPairs = Number(host.querySelector('[data-biomag-end-pairs]')?.getAttribute('data-biomag-end-pairs'));
        expect(cleanShell).toBeGreaterThanOrEqual(95);
        expect(cleanPairs).toBeGreaterThan(100);
        expect(awardXP).toHaveBeenCalled();

        // Switch food chain to Peregrine Falcon and confirm CSV/Print CER buttons exist
        act(() => host.querySelector('[data-biomag-chain="peregrine"]').click());
        expect(host.textContent).toContain('Peregrine Falcon');
        expect(host.querySelector('[data-biomag-export-csv="true"]')).toBeTruthy();
        expect(host.querySelector('[data-biomag-print="true"]')).toBeTruthy();
      } finally {
        act(() => root.unmount());
        host.remove();
        delete globalThis.IS_REACT_ACT_ENVIRONMENT;
      }
    });

    it('adds Waterfowl and Seabird ID Challenges while preserving all E2E selectors and completing 14/14 family quizzes', () => {
      loadTool(SOURCE, 'birdLab');
      const tool = window.StemLab._registry.birdLab;
      const update = vi.fn();
      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      globalThis.IS_REACT_ACT_ENVIRONMENT = true;
      try {
        // WaterfowlView: preserves exact 20 picker chips matching button.rounded-lg.text-xs, switches cleanly to quiz
        act(() => {
          root.render(React.createElement(() => tool.render({
            React, update, addToast: vi.fn(), t: (_k, fb) => fb,
            toolData: { birdLab: { view: 'waterfowl' } },
          })));
        });
        expect(host.querySelectorAll('button.rounded-lg.text-xs').length).toBe(20);
        act(() => host.querySelector('[data-waterfowl-tab="quiz"]').click());
        expect(host.querySelector('[data-waterfowl-quiz="true"]')).toBeTruthy();
        const wfChoices = host.querySelectorAll('[data-waterfowl-choice]');
        expect(wfChoices.length).toBe(4);
        act(() => wfChoices[0].click());
        expect(host.textContent).toContain('Next waterfowl');

        // SeabirdsView: preserves exact 12 picker chips in div.flex.gap-2.flex-wrap.mb-3 > button[aria-pressed], switches cleanly to quiz
        act(() => {
          root.render(React.createElement(() => tool.render({
            React, update, addToast: vi.fn(), t: (_k, fb) => fb,
            toolData: { birdLab: { view: 'seabirds' } },
          })));
        });
        expect(host.querySelectorAll('div.flex.gap-2.flex-wrap.mb-3 > button[aria-pressed]').length).toBe(12);
        act(() => host.querySelector('[data-seabird-tab="quiz"]').click());
        expect(host.querySelector('[data-seabird-quiz="true"]')).toBeTruthy();
        const seaChoices = host.querySelectorAll('[data-seabird-choice]');
        expect(seaChoices.length).toBe(4);
        act(() => seaChoices[0].click());
        expect(host.textContent).toContain('Next seabird');
      } finally {
        act(() => root.unmount());
        host.remove();
        delete globalThis.IS_REACT_ACT_ENVIRONMENT;
      }
    });

    it('promotes recovery to Science track and documents Wave 10 labs in manual-bird-lab.html and tool-bird-lab.html', () => {
      const src = fs.readFileSync(SOURCE, 'utf8');
      expect(src).toMatch(/science:\s*\[[^\]]*'recovery'/);
      const manualHtml = fs.readFileSync('manual-bird-lab.html', 'utf8');
      const toolHtml = fs.readFileSync('tool-bird-lab.html', 'utf8');
      expect(manualHtml).toContain('DDT Biomagnification');
      expect(manualHtml).toContain('all 14 Maine family deep dives');
      expect(toolHtml).toContain('DDT Biomagnification');
      expect(toolHtml).toContain('all 14 Maine bird families');
    });
  });

  describe('Wave 11 — Maine Hawkwatch Wind-Drift Forecaster & Avian Ecosystem Services Calculator', () => {
    it('runs the vector-physics Maine Hawkwatch Wind-Drift & Kettle Forecaster in HawkwatchDataView', () => {
      loadTool(SOURCE, 'birdLab');
      const tool = window.StemLab._registry.birdLab;
      const update = vi.fn();
      const awardXP = vi.fn();
      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      globalThis.IS_REACT_ACT_ENVIRONMENT = true;
      try {
        act(() => {
          root.render(React.createElement(() => tool.render({
            React, update, addToast: vi.fn(), awardXP, t: (_k, fb) => fb,
            toolData: { birdLab: { view: 'hawkData' } },
          })));
        });
        expect(host.querySelector('[data-hawkwatch-lab="true"]')).toBeTruthy();
        // Default: Fall Cadillac Mountain + NW wind + Cumulus + Post-cold-front => big flight day
        const nwCount = Number(host.querySelector('[data-hw-count]')?.getAttribute('data-hw-count'));
        expect(nwCount).toBeGreaterThan(500);

        // Rain suppresses thermals and sharply drops predicted flight
        act(() => host.querySelector('[data-hw-sky="rain"]').click());
        const rainCount = Number(host.querySelector('[data-hw-count]')?.getAttribute('data-hw-count'));
        expect(rainCount).toBeLessThan(150);

        // Switch to Spring Bradbury Mountain (auto-selects SW tailwind) & Cumulus
        act(() => host.querySelector('[data-hw-site="bradbury"]').click());
        act(() => host.querySelector('[data-hw-sky="cumulus"]').click());
        const springCount = Number(host.querySelector('[data-hw-count]')?.getAttribute('data-hw-count'));
        expect(springCount).toBeGreaterThan(500);
        expect(awardXP).toHaveBeenCalled();
        expect(host.querySelector('[data-hw-export-csv="true"]')).toBeTruthy();
        expect(host.querySelector('[data-hw-print="true"]')).toBeTruthy();
      } finally {
        act(() => root.unmount());
        host.remove();
        delete globalThis.IS_REACT_ACT_ENVIRONMENT;
      }
    });

    it('quantifies pest, rodent, seed, and pollination services with the 70% native-plant threshold in EcoServicesView', () => {
      loadTool(SOURCE, 'birdLab');
      const tool = window.StemLab._registry.birdLab;
      const update = vi.fn();
      const awardXP = vi.fn();
      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      globalThis.IS_REACT_ACT_ENVIRONMENT = true;
      try {
        act(() => {
          root.render(React.createElement(() => tool.render({
            React, update, addToast: vi.fn(), awardXP, t: (_k, fb) => fb,
            toolData: { birdLab: { view: 'ecoServices' } },
          })));
        });
        expect(host.querySelector('[data-ecoservices-lab="true"]')).toBeTruthy();
        // Default 100-acre forest at 80% native & pesticide-free meets threshold
        expect(host.querySelector('[data-eco-threshold]')?.getAttribute('data-eco-threshold')).toBe('met');
        const forestCats = Number(host.querySelector('[data-eco-caterpillars]')?.getAttribute('data-eco-caterpillars'));
        expect(forestCats).toBeGreaterThan(500000);

        // Switch to School Campus preset (35% native, pesticides on) => deficit alert & far fewer caterpillars
        act(() => host.querySelector('[data-eco-parcel="campus"]').click());
        expect(host.querySelector('[data-eco-threshold]')?.getAttribute('data-eco-threshold')).toBe('deficit');
        const campusCats = Number(host.querySelector('[data-eco-caterpillars]')?.getAttribute('data-eco-caterpillars'));
        expect(campusCats).toBeLessThan(forestCats / 5);
        expect(awardXP).toHaveBeenCalled();
        expect(host.querySelector('[data-eco-export-csv="true"]')).toBeTruthy();
        expect(host.querySelector('[data-eco-print="true"]')).toBeTruthy();
      } finally {
        act(() => root.unmount());
        host.remove();
        delete globalThis.IS_REACT_ACT_ENVIRONMENT;
      }
    });

    it('promotes hawkData and ecoServices to Science track and documents Wave 11 labs in manual-bird-lab.html and tool-bird-lab.html', () => {
      const src = fs.readFileSync(SOURCE, 'utf8');
      expect(src).toMatch(/science:\s*\[[^\]]*'hawkData'/);
      expect(src).toMatch(/science:\s*\[[^\]]*'ecoServices'/);
      const manualHtml = fs.readFileSync('manual-bird-lab.html', 'utf8');
      const toolHtml = fs.readFileSync('tool-bird-lab.html', 'utf8');
      expect(manualHtml).toContain('Maine Hawkwatch Wind-Drift');
      expect(manualHtml).toContain('Avian Ecosystem Services Calculator');
      expect(toolHtml).toContain('Maine Hawkwatch Wind-Drift');
      expect(toolHtml).toContain('Avian Ecosystem Services Calculator');
    });
  });

  describe('Wave 12 — Avian Metabolic Athlete Simulator & Bird-Safe Wind Siting Lab', () => {
    it('simulates allometric heart rate, torpor, and human-scaled energy budgets in PhysiologyView', () => {
      loadTool(SOURCE, 'birdLab');
      const tool = window.StemLab._registry.birdLab;
      const update = vi.fn();
      const awardXP = vi.fn();
      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      globalThis.IS_REACT_ACT_ENVIRONMENT = true;
      try {
        act(() => {
          root.render(React.createElement(() => tool.render({
            React, update, addToast: vi.fn(), awardXP, t: (_k, fb) => fb,
            toolData: { birdLab: { view: 'physiology' } },
          })));
        });
        expect(host.querySelector('[data-physiology-lab="true"]')).toBeTruthy();
        // Default: Ruby-throated Hummingbird in Peak Hover => >1,200 bpm & >100,000 human-scaled kcal/day
        const hoverHr = Number(host.querySelector('[data-phys-hr]')?.getAttribute('data-phys-hr'));
        const hoverKcal = Number(host.querySelector('[data-phys-human-kcal]')?.getAttribute('data-phys-human-kcal'));
        expect(hoverHr).toBeGreaterThan(1200);
        expect(hoverKcal).toBeGreaterThan(100000);

        // Switch to Cold Night Torpor => heart rate drops drastically (~50 bpm) & core temp drops to 18°C
        act(() => host.querySelector('[data-phys-state="torpor"]').click());
        const torporHr = Number(host.querySelector('[data-phys-hr]')?.getAttribute('data-phys-hr'));
        const torporTemp = Number(host.querySelector('[data-phys-temp]')?.getAttribute('data-phys-temp'));
        expect(torporHr).toBeLessThan(100);
        expect(torporTemp).toBeLessThan(25);
        expect(awardXP).toHaveBeenCalled();

        // Switch athlete to Bald Eagle in Cruise Flight => much lower mass-specific food intake than hummingbird
        act(() => host.querySelector('[data-phys-athlete="eagle"]').click());
        act(() => host.querySelector('[data-phys-state="cruise"]').click());
        const eagleFood = Number(host.querySelector('[data-phys-food]')?.getAttribute('data-phys-food'));
        expect(eagleFood).toBeLessThan(20);
        expect(host.querySelector('[data-phys-export-csv="true"]')).toBeTruthy();
        expect(host.querySelector('[data-phys-print="true"]')).toBeTruthy();
      } finally {
        act(() => root.unmount());
        host.remove();
        delete globalThis.IS_REACT_ACT_ENVIRONMENT;
      }
    });

    it('models siting zones and wildlife-safe wind engineering mitigations in WindEnergyView', () => {
      loadTool(SOURCE, 'birdLab');
      const tool = window.StemLab._registry.birdLab;
      const update = vi.fn();
      const awardXP = vi.fn();
      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      globalThis.IS_REACT_ACT_ENVIRONMENT = true;
      try {
        act(() => {
          root.render(React.createElement(() => tool.render({
            React, update, addToast: vi.fn(), awardXP, t: (_k, fb) => fb,
            toolData: { birdLab: { view: 'windEnergy' } },
          })));
        });
        expect(host.querySelector('[data-wind-siting-lab="true"]')).toBeTruthy();
        // Unmitigated ridgeline baseline has high strikes & lower safety score
        const baseStrikes = Number(host.querySelector('[data-wind-strikes]')?.getAttribute('data-wind-strikes'));
        const baseHomes = Number(host.querySelector('[data-wind-homes]')?.getAttribute('data-wind-homes'));
        expect(baseStrikes).toBeGreaterThan(80);

        // Switch to Deep Gulf of Maine Floating Offshore + Painted Black Blade + Radar Curtailment
        act(() => host.querySelector('[data-wind-zone="offshore_deep"]').click());
        act(() => host.querySelector('#wind-mit-paint').click());
        act(() => host.querySelector('#wind-mit-radar').click());
        const safeStrikes = Number(host.querySelector('[data-wind-strikes]')?.getAttribute('data-wind-strikes'));
        const safeHomes = Number(host.querySelector('[data-wind-homes]')?.getAttribute('data-wind-homes'));
        const safeScore = Number(host.querySelector('[data-wind-safety]')?.getAttribute('data-wind-safety'));
        expect(safeStrikes).toBeLessThan(25);
        expect(safeHomes).toBeGreaterThan(baseHomes);
        expect(safeScore).toBeGreaterThanOrEqual(80);
        expect(awardXP).toHaveBeenCalled();
        expect(host.querySelector('[data-wind-export-csv="true"]')).toBeTruthy();
        expect(host.querySelector('[data-wind-print="true"]')).toBeTruthy();
      } finally {
        act(() => root.unmount());
        host.remove();
        delete globalThis.IS_REACT_ACT_ENVIRONMENT;
      }
    });

    it('promotes windEnergy to Science track and documents Wave 12 labs in manual-bird-lab.html and tool-bird-lab.html', () => {
      const src = fs.readFileSync(SOURCE, 'utf8');
      expect(src).toMatch(/science:\s*\[[^\]]*'windEnergy'/);
      const manualHtml = fs.readFileSync('manual-bird-lab.html', 'utf8');
      const toolHtml = fs.readFileSync('tool-bird-lab.html', 'utf8');
      expect(manualHtml).toContain('Avian Metabolic Athlete Simulator');
      expect(manualHtml).toContain('Bird-Safe Wind Siting');
      expect(toolHtml).toContain('Avian Metabolic Athlete Scaling');
      expect(toolHtml).toContain('Bird-Safe Wind Siting');
    });
  });

  describe('Wave 13 — Dinosaur-to-Bird Cladogram Explorer & Boreal Winter Irruption Forecaster', () => {
    it('explores shared derived theropod traits on the interactive cladogram and runs the Fossil Trait Quiz in EvolutionView', () => {
      loadTool(SOURCE, 'birdLab');
      const tool = window.StemLab._registry.birdLab;
      const update = vi.fn();
      const awardXP = vi.fn();
      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      globalThis.IS_REACT_ACT_ENVIRONMENT = true;
      try {
        act(() => {
          root.render(React.createElement(() => tool.render({
            React, update, addToast: vi.fn(), awardXP, t: (_k, fb) => fb,
            toolData: { birdLab: { view: 'evolution' } },
          })));
        });
        expect(host.querySelector('[data-evolution-lab="true"]')).toBeTruthy();
        // Default highlighted trait: feathers => shared by 5/6 lineages (Maniraptorans through Modern Birds)
        expect(host.querySelector('[data-evo-trait-summary]')?.getAttribute('data-evo-trait-summary')).toBe('5');

        // Highlight hollow bones => shared by all 6/6 lineages from Early Theropods onward
        act(() => host.querySelector('[data-evo-trait="hollow"]').click());
        expect(host.querySelector('[data-evo-trait-summary]')?.getAttribute('data-evo-trait-summary')).toBe('6');
        expect(awardXP).toHaveBeenCalled();

        // Highlight deep keel => shared by 2/6 lineages (Crown Birds + Modern Birds)
        act(() => host.querySelector('[data-evo-trait="keel"]').click());
        expect(host.querySelector('[data-evo-trait-summary]')?.getAttribute('data-evo-trait-summary')).toBe('2');
        expect(host.querySelector('[data-evo-print="true"]')).toBeTruthy();

        // Switch to Fossil Trait Quiz and answer Q1 correctly
        act(() => host.querySelector('[data-evo-tab="quiz"]').click());
        expect(host.querySelector('[data-evo-quiz="true"]')).toBeTruthy();
        // 2026-12-14: the key is no longer always the first choice (the answer-position and answer-length
        // tells were removed from both BirdLab quizzes), so pick it by its text.
        const evoKey = [...host.querySelectorAll('[data-evo-choice]')].find((b) => b.textContent.includes('Feathers (for warmth & display)'));
        expect(evoKey, 'the key of question 1 is offered').toBeTruthy();
        act(() => evoKey.click());
        expect(host.textContent).toContain('Correct!');
      } finally {
        act(() => root.unmount());
        host.remove();
        delete globalThis.IS_REACT_ACT_ENVIRONMENT;
      }
    });

    it('forecasts Maine winter finch and Snowy Owl irruptions from boreal food crops and Arctic lemming cycles in IrruptionsView', () => {
      loadTool(SOURCE, 'birdLab');
      const tool = window.StemLab._registry.birdLab;
      const update = vi.fn();
      const awardXP = vi.fn();
      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      globalThis.IS_REACT_ACT_ENVIRONMENT = true;
      try {
        act(() => {
          root.render(React.createElement(() => tool.render({
            React, update, addToast: vi.fn(), awardXP, t: (_k, fb) => fb,
            toolData: { birdLab: { view: 'irruptions' } },
          })));
        });
        expect(host.querySelector('[data-irruption-lab="true"]')).toBeTruthy();
        // Default: spruce & birch fail + lemming boom => 5 of 6 species in Mega-Irruption
        const defMega = Number(host.querySelector('[data-irr-mega-count]')?.getAttribute('data-irr-mega-count'));
        expect(defMega).toBeGreaterThanOrEqual(4);

        // Bumper Boreal Mast preset => finches & owls stay north (0 species in mega-irruption)
        act(() => host.querySelector('[data-irr-preset="stay"]').click());
        const stayMega = Number(host.querySelector('[data-irr-mega-count]')?.getAttribute('data-irr-mega-count'));
        expect(stayMega).toBe(0);
        expect(awardXP).toHaveBeenCalled();

        // Snowy Owl 2013-14 preset => Lemming boom triggers Snowy Owl mega-irruption even when spruce cones are bumper
        act(() => host.querySelector('[data-irr-preset="snowy"]').click());
        const snowyMega = Number(host.querySelector('[data-irr-mega-count]')?.getAttribute('data-irr-mega-count'));
        expect(snowyMega).toBe(1);
        expect(host.querySelector('[data-irr-export-csv="true"]')).toBeTruthy();
        expect(host.querySelector('[data-irr-print="true"]')).toBeTruthy();
      } finally {
        act(() => root.unmount());
        host.remove();
        delete globalThis.IS_REACT_ACT_ENVIRONMENT;
      }
    });

    it('promotes irruptions to Science track and documents Wave 13 labs in manual-bird-lab.html and tool-bird-lab.html', () => {
      const src = fs.readFileSync(SOURCE, 'utf8');
      expect(src).toMatch(/science:\s*\[[^\]]*'irruptions'/);
      const manualHtml = fs.readFileSync('manual-bird-lab.html', 'utf8');
      const toolHtml = fs.readFileSync('tool-bird-lab.html', 'utf8');
      expect(manualHtml).toContain('Dinosaur-to-Bird Cladogram');
      expect(manualHtml).toContain('Irruption Forecaster');
      expect(toolHtml).toContain('Dinosaur-to-Bird Evolution Cladogram');
      expect(toolHtml).toContain('Irruption Forecaster');
    });
  });

  describe('Wave 14 — Chickadee Spatial Caching Memory & Bernd Heinrich Raven Cognition Lab', () => {
    it('runs the Chickadee Spatial Memory Caching Challenge and Raven Cognition Quiz in IntelligenceView', () => {
      loadTool(SOURCE, 'birdLab');
      const tool = window.StemLab._registry.birdLab;
      const update = vi.fn();
      const awardXP = vi.fn();
      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      globalThis.IS_REACT_ACT_ENVIRONMENT = true;
      try {
        act(() => {
          root.render(React.createElement(() => tool.render({
            React, update, addToast: vi.fn(), awardXP, t: (_k, fb) => fb,
            toolData: { birdLab: { view: 'intelligence' } },
          })));
        });
        expect(host.querySelector('[data-cognition-lab="true"]')).toBeTruthy();
        expect(host.querySelector('[data-cog-phase]')?.getAttribute('data-cog-phase')).toBe('memorize');
        // Switch to 4-seed difficulty and read exact cached branches
        act(() => host.querySelector('[data-cog-diff="4"]').click());
        const seededIndices = [...host.querySelectorAll('[data-cog-has-seed="true"]')]
          .map(el => el.getAttribute('data-cog-branch'));
        expect(seededIndices.length).toBe(4);

        // Hide seeds for winter and recover all 4 exact branches => phase completes & awards XP
        act(() => host.querySelector('[data-cog-hide="true"]').click());
        expect(host.querySelector('[data-cog-phase]')?.getAttribute('data-cog-phase')).toBe('retrieve');
        for (const bIdx of seededIndices) {
          act(() => host.querySelector(`[data-cog-branch="${bIdx}"]`).click());
        }
        expect(host.querySelector('[data-cog-phase]')?.getAttribute('data-cog-phase')).toBe('done');
        expect(host.querySelector('[data-cog-found]')?.getAttribute('data-cog-found')).toBe('4');
        expect(awardXP).toHaveBeenCalled();
        expect(host.querySelector('[data-cog-print="true"]')).toBeTruthy();

        // Switch to Raven & Cognition Quiz and answer Q1 correctly
        act(() => host.querySelector('[data-cog-tab="quiz"]').click());
        expect(host.querySelector('[data-cog-quiz="true"]')).toBeTruthy();
        // 2026-12-14: picked by text, as in the Fossil Trait Quiz above.
        const cogKey = [...host.querySelectorAll('[data-cog-choice]')].find((b) => b.textContent.includes('Pulling up string, stepping on the loop'));
        expect(cogKey, 'the key of question 1 is offered').toBeTruthy();
        act(() => cogKey.click());
        expect(host.textContent).toContain('Brilliant!');
      } finally {
        act(() => root.unmount());
        host.remove();
        delete globalThis.IS_REACT_ACT_ENVIRONMENT;
      }
    });

    it('promotes intelligence to Science track and documents Wave 14 in manual-bird-lab.html and tool-bird-lab.html', () => {
      const src = fs.readFileSync(SOURCE, 'utf8');
      expect(src).toMatch(/science:\s*\[[^\]]*'intelligence'/);
      const manualHtml = fs.readFileSync('manual-bird-lab.html', 'utf8');
      const toolHtml = fs.readFileSync('tool-bird-lab.html', 'utf8');
      expect(manualHtml).toContain('Chickadee Spatial Caching');
      expect(toolHtml).toContain('Chickadee Caching &amp; Raven Cognition');
    });
  });

  describe('Wave 15 — Maine Endangered Bird Recovery Budget Simulator & 12-Category Voice Synthesizer Quiz', () => {
    it('simulates $100k conservation grant triage, presets, exports, and Encyclopedia links in EndangeredView', () => {
      loadTool(SOURCE, 'birdLab');
      const tool = window.StemLab._registry.birdLab;
      const update = vi.fn();
      const awardXP = vi.fn();
      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      globalThis.IS_REACT_ACT_ENVIRONMENT = true;
      try {
        act(() => {
          root.render(React.createElement(() => tool.render({
            React, update, addToast: vi.fn(), awardXP, t: (_k, fb) => fb,
            toolData: { birdLab: { view: 'endangered' } },
          })));
        });
        expect(host.querySelector('[data-endangered-lab="true"]')).toBeTruthy();
        // Default balanced allocation ($20k each): $0k remaining, 4/5 stabilized (Saltmarsh Sparrow needs $30k)
        expect(host.querySelector('[data-end-remaining]')?.getAttribute('data-end-remaining')).toBe('0');
        expect(host.querySelector('[data-end-stabilized]')?.getAttribute('data-end-stabilized')).toBe('4');
        expect(host.querySelector('[data-end-status="saltmarsh:DECLINING"]')).toBeTruthy();

        // Optimize by moving $10k from Wood Thrush (needs $10k) to Saltmarsh Sparrow (needs $30k) => all 5/5 stabilized!
        act(() => host.querySelector('[data-end-dec="woodthrush"]').click());
        act(() => host.querySelector('[data-end-inc="saltmarsh"]').click());
        expect(host.querySelector('[data-end-stabilized]')?.getAttribute('data-end-stabilized')).toBe('5');
        expect(awardXP).toHaveBeenCalled();

        // Apply No Conservation ($0) preset => $100k remaining, 0/5 stabilized; add $20k to Piping Plover => $80k left
        act(() => host.querySelector('[data-end-preset="zero"]').click());
        expect(host.querySelector('[data-end-remaining]')?.getAttribute('data-end-remaining')).toBe('100');
        expect(host.querySelector('[data-end-stabilized]')?.getAttribute('data-end-stabilized')).toBe('0');
        act(() => host.querySelector('[data-end-inc="plover"]').click());
        act(() => host.querySelector('[data-end-inc="plover"]').click());
        expect(host.querySelector('[data-end-remaining]')?.getAttribute('data-end-remaining')).toBe('80');
        expect(host.querySelector('[data-end-stabilized]')?.getAttribute('data-end-stabilized')).toBe('1');

        expect(host.querySelector('[data-end-export-csv="true"]')).toBeTruthy();
        expect(host.querySelector('[data-end-print="true"]')).toBeTruthy();
        expect(host.textContent).toContain('Read the full encyclopedia entry');
      } finally {
        act(() => root.unmount());
        host.remove();
        delete globalThis.IS_REACT_ACT_ENVIRONMENT;
      }
    });

    it('renders 12 synthesized voice spectrogram cards and the spoiler-free Acoustic Pattern Quiz in VoiceTypesView', () => {
      loadTool(SOURCE, 'birdLab');
      const tool = window.StemLab._registry.birdLab;
      const update = vi.fn();
      const awardXP = vi.fn();
      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      globalThis.IS_REACT_ACT_ENVIRONMENT = true;
      try {
        act(() => {
          root.render(React.createElement(() => tool.render({
            React, update, addToast: vi.fn(), awardXP, t: (_k, fb) => fb,
            toolData: { birdLab: { view: 'voiceTypes' } },
          })));
        });
        expect(host.querySelector('[data-voice-types-lab="true"]')).toBeTruthy();
        expect(host.querySelectorAll('[data-voice-play]').length).toBe(12);
        expect(host.querySelectorAll('svg[role="img"]').length).toBe(12);

        // Switch to Acoustic Pattern Quiz tab
        act(() => host.querySelector('[data-voice-tab="quiz"]').click());
        expect(host.querySelector('[data-voice-quiz="true"]')).toBeTruthy();
        expect(host.querySelector('[data-voice-play-quiz="true"]')).toBeTruthy();
        expect(host.textContent).toContain('mystery pattern');
        const choices = host.querySelectorAll('[data-voice-choice]');
        expect(choices.length).toBe(4);
        act(() => choices[0].click());
        expect(host.textContent).toContain('Next pattern');
      } finally {
        act(() => root.unmount());
        host.remove();
        delete globalThis.IS_REACT_ACT_ENVIRONMENT;
      }
    });

    it('promotes voiceTypes to Trainers track and documents Wave 15 labs in manual-bird-lab.html and tool-bird-lab.html', () => {
      const src = fs.readFileSync(SOURCE, 'utf8');
      expect(src).toMatch(/trainers:\s*\[[^\]]*'voiceTypes'/);
      const manualHtml = fs.readFileSync('manual-bird-lab.html', 'utf8');
      const toolHtml = fs.readFileSync('tool-bird-lab.html', 'utf8');
      expect(manualHtml).toContain('12-Category Bird Voice Synthesizer');
      expect(manualHtml).toContain('Maine Endangered Species Recovery Budget Simulator');
      expect(toolHtml).toContain('12-Category Bird Voice Synthesizer');
      expect(toolHtml).toContain('Maine Endangered Species Recovery Budget Simulator');
    });
  });

  describe('Wave 16 — Avian Epidemiology SIR Outbreak Simulator & Birds By Color Quick-ID Quiz', () => {
    it('runs the 30-day SIR Avian Epidemiology & Feeder Outbreak Simulator across pathogens and biosecurity presets in DiseasesView', () => {
      loadTool(SOURCE, 'birdLab');
      const tool = window.StemLab._registry.birdLab;
      const update = vi.fn();
      const awardXP = vi.fn();
      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      globalThis.IS_REACT_ACT_ENVIRONMENT = true;
      try {
        act(() => {
          root.render(React.createElement(() => tool.render({
            React, update, addToast: vi.fn(), awardXP, t: (_k, fb) => fb,
            toolData: { birdLab: { view: 'diseases' } },
          })));
        });
        expect(host.querySelector('[data-epidemiology-lab="true"]')).toBeTruthy();
        // Default: High-crowding uncleaned House Finch Conjunctivitis => Re > 2.5, high peak sick, low protected
        const baseRe = Number(host.querySelector('[data-epi-re]')?.getAttribute('data-epi-re'));
        const basePeak = Number(host.querySelector('[data-epi-peak]')?.getAttribute('data-epi-peak'));
        const baseProt = Number(host.querySelector('[data-epi-protected]')?.getAttribute('data-epi-protected'));
        expect(baseRe).toBeGreaterThan(2.5);
        expect(basePeak).toBeGreaterThan(25);
        expect(baseProt).toBeLessThan(15);

        // Apply Full Cornell / Maine IFW Protocol => Re < 1.0, flock protected > 85% & awards XP
        act(() => host.querySelector('[data-epi-preset="full"]').click());
        const safeRe = Number(host.querySelector('[data-epi-re]')?.getAttribute('data-epi-re'));
        const safeProt = Number(host.querySelector('[data-epi-protected]')?.getAttribute('data-epi-protected'));
        expect(safeRe).toBeLessThan(1.0);
        expect(safeProt).toBeGreaterThan(85);
        expect(awardXP).toHaveBeenCalled();

        // Switch pathogen to HPAI H5N1 and verify CSV / Print CER actions
        act(() => host.querySelector('[data-epi-pathogen="hpai"]').click());
        expect(host.textContent).toContain('Northern Gannet');
        expect(host.querySelector('[data-epi-export-csv="true"]')).toBeTruthy();
        expect(host.querySelector('[data-epi-print="true"]')).toBeTruthy();
      } finally {
        act(() => root.unmount());
        host.remove();
        delete globalThis.IS_REACT_ACT_ENVIRONMENT;
      }
    });

    it('preserves all 21 BirdsByColor plumage figures in Browse mode and runs the same-color Quick-ID Quiz', () => {
      loadTool(SOURCE, 'birdLab');
      const tool = window.StemLab._registry.birdLab;
      const update = vi.fn();
      const awardXP = vi.fn();
      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      globalThis.IS_REACT_ACT_ENVIRONMENT = true;
      try {
        act(() => {
          root.render(React.createElement(() => tool.render({
            React, update, addToast: vi.fn(), awardXP, t: (_k, fb) => fb,
            toolData: { birdLab: { view: 'colorId' } },
          })));
        });
        expect(host.querySelector('[data-color-lab="true"]')).toBeTruthy();
        // Default Browse mode preserves every single plumage figure checked by 46-birdlab-plumage-plates.spec.ts
        expect(host.querySelectorAll('[data-plumage-figure]').length).toBe(21);
        expect(host.textContent).toContain('Northern Cardinal');

        // Switch to Color + Pattern Quick-ID Quiz
        act(() => host.querySelector('[data-color-tab="quiz"]').click());
        expect(host.querySelector('[data-color-quiz="true"]')).toBeTruthy();
        // Reveal Field-Mark Hint
        act(() => host.querySelector('[data-color-hint="true"]').click());
        expect(host.textContent).toContain('Key mark:');
        // Answer Q1 (Northern Cardinal — same-color distractors include House Finch & Scarlet Tanager)
        const choices = [...host.querySelectorAll('[data-color-choice]')];
        expect(choices.length).toBe(4);
        const choiceLabels = choices.map(c => c.getAttribute('data-color-choice'));
        expect(choiceLabels).toContain('House Finch');
        expect(choiceLabels).toContain('Scarlet Tanager');
        act(() => choices[0].click());
        expect(host.textContent).toContain('Next bird');
        expect(host.textContent).toContain('Encyclopedia');
      } finally {
        act(() => root.unmount());
        host.remove();
        delete globalThis.IS_REACT_ACT_ENVIRONMENT;
      }
    });

    it('promotes diseases to Science track and documents Wave 16 labs in manual-bird-lab.html and tool-bird-lab.html', () => {
      const src = fs.readFileSync(SOURCE, 'utf8');
      expect(src).toMatch(/science:\s*\[[^\]]*'diseases'/);
      const manualHtml = fs.readFileSync('manual-bird-lab.html', 'utf8');
      const toolHtml = fs.readFileSync('tool-bird-lab.html', 'utf8');
      expect(manualHtml).toContain('Avian Epidemiology &amp; Feeder Outbreak SIR Simulator');
      expect(manualHtml).toContain('Birds By Color + Pattern Quick-ID Quiz');
      expect(toolHtml).toContain('Avian Epidemiology &amp; Feeder Outbreak SIR Simulator');
      expect(toolHtml).toContain('Birds By Color + Pattern Quick-ID Quiz');
    });
  });

  describe('Wave 17 — Dabbler vs. Diver Guild Classifier & Maine Spring Phenology Simulator', () => {
    it('runs the 12-species Dabbler vs. Diver Classifier Quiz and Water Depth Hydrodynamics Lab while preserving DUCKID_ART in DuckIdView', () => {
      loadTool(SOURCE, 'birdLab');
      const tool = window.StemLab._registry.birdLab;
      const update = vi.fn();
      const awardXP = vi.fn();
      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      globalThis.IS_REACT_ACT_ENVIRONMENT = true;
      try {
        act(() => {
          root.render(React.createElement(() => tool.render({
            React, update, addToast: vi.fn(), awardXP, t: (_k, fb) => fb,
            toolData: { birdLab: { view: 'duckId' } },
          })));
        });
        // Preserves DUCKID_ART figure checked by 50-birdlab-duck-id.spec.ts
        expect(host.querySelector('[data-duckid-figure]')).toBeTruthy();
        expect(host.querySelector('[data-duck-id-lab="true"]')).toBeTruthy();
        expect(host.querySelector('[data-duck-quiz="true"]')).toBeTruthy();

        // Answer Q1 (Mallard => dabbler) correctly & verify feedback + Encyclopedia/Compare bridges
        act(() => host.querySelector('[data-duck-choice="dabbler"]').click());
        expect(host.textContent).toContain('Spot-on classification!');
        expect(host.textContent).toContain('Encyclopedia');
        expect(host.textContent).toContain('Next duck');

        // Switch to Water Depth & Takeoff Lab => default 2 ft tight pool favors dabbler
        act(() => host.querySelector('[data-duck-tab="physics"]').click());
        expect(host.querySelector('[data-duck-physics="true"]')).toBeTruthy();
        expect(host.querySelector('[data-duck-best-guild]')?.getAttribute('data-duck-best-guild')).toBe('dabbler');
      } finally {
        act(() => root.unmount());
        host.remove();
        delete globalThis.IS_REACT_ACT_ENVIRONMENT;
      }
    });

    it('models Maine spring temperature vs. photoperiod migration mismatch, wind surges, and month filters in SpringArrivalsView', () => {
      loadTool(SOURCE, 'birdLab');
      const tool = window.StemLab._registry.birdLab;
      const update = vi.fn();
      const awardXP = vi.fn();
      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      globalThis.IS_REACT_ACT_ENVIRONMENT = true;
      try {
        act(() => {
          root.render(React.createElement(() => tool.render({
            React, update, addToast: vi.fn(), awardXP, t: (_k, fb) => fb,
            toolData: { birdLab: { view: 'springArr' } },
          })));
        });
        expect(host.querySelector('[data-spring-phenology-lab="true"]')).toBeTruthy();
        // Default Historical Normal (0°C): Caterpillar Peak Day 80 (May 19), Blackpoll Warbler Day 81 => 1-day gap (in sync)
        expect(host.querySelector('[data-pheno-status]')?.getAttribute('data-pheno-status')).toBe('sync');
        const baseGap = Number(host.querySelector('[data-pheno-mismatch]')?.getAttribute('data-pheno-mismatch'));
        expect(baseGap).toBeLessThanOrEqual(3);

        // Apply +3°C Early Warm Spring preset => caterpillar peak jumps forward ~13d, creating severe mismatch (>= 10d)
        act(() => host.querySelector('[data-pheno-preset="warm"]').click());
        const warmGap = Number(host.querySelector('[data-pheno-mismatch]')?.getAttribute('data-pheno-mismatch'));
        expect(warmGap).toBeGreaterThanOrEqual(10);
        expect(host.querySelector('[data-pheno-status]')?.getAttribute('data-pheno-status')).toBe('mismatch');
        expect(awardXP).toHaveBeenCalled();

        // Warm SW Tailwinds (-4d) partially reduce mismatch gap
        act(() => host.querySelector('[data-pheno-wind="surge"]').click());
        const surgeGap = Number(host.querySelector('[data-pheno-mismatch]')?.getAttribute('data-pheno-mismatch'));
        expect(surgeGap).toBeLessThan(warmGap);

        // Table filter narrows from all 34 rows to Early March arrivals only
        const allRows = host.querySelectorAll('tbody tr').length;
        expect(allRows).toBeGreaterThan(30);
        act(() => host.querySelector('[data-spring-filter="march"]').click());
        const marchRows = host.querySelectorAll('tbody tr').length;
        expect(marchRows).toBeLessThan(allRows);
        expect(marchRows).toBeGreaterThanOrEqual(3);

        expect(host.querySelector('[data-pheno-export-csv="true"]')).toBeTruthy();
        expect(host.querySelector('[data-pheno-print="true"]')).toBeTruthy();
      } finally {
        act(() => root.unmount());
        host.remove();
        delete globalThis.IS_REACT_ACT_ENVIRONMENT;
      }
    });

    it('promotes springArr to Science track and documents Wave 17 labs in manual-bird-lab.html and tool-bird-lab.html', () => {
      const src = fs.readFileSync(SOURCE, 'utf8');
      expect(src).toMatch(/science:\s*\[[^\]]*'springArr'/);
      const manualHtml = fs.readFileSync('manual-bird-lab.html', 'utf8');
      const toolHtml = fs.readFileSync('tool-bird-lab.html', 'utf8');
      expect(manualHtml).toContain('Maine Spring Phenology &amp; Arrival-Wave Simulator');
      expect(manualHtml).toContain('Dabbler vs. Diver Guild Classifier');
      expect(toolHtml).toContain('Maine Spring Phenology &amp; Arrival-Wave Simulator');
      expect(toolHtml).toContain('Dabbler vs. Diver Guild Classifier');
    });
  });

  describe('Wave 18 — Aging & Sexing Plumage Detective Quiz & Extinction Vortex Allee Simulator', () => {
    it('preserves all 14 AgeSexId plumage figures in Browse mode and runs the 14-specimen Detective Quiz in AgeSexIdView', () => {
      loadTool(SOURCE, 'birdLab');
      const tool = window.StemLab._registry.birdLab;
      const update = vi.fn();
      const awardXP = vi.fn();
      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      globalThis.IS_REACT_ACT_ENVIRONMENT = true;
      try {
        act(() => {
          root.render(React.createElement(() => tool.render({
            React, update, addToast: vi.fn(), awardXP, t: (_k, fb) => fb,
            toolData: { birdLab: { view: 'agesex' } },
          })));
        });
        expect(host.querySelector('[data-agesex-lab="true"]')).toBeTruthy();
        // Default Browse mode preserves all 14 plumage figures verified by 46-birdlab-plumage-plates.spec.ts
        expect(host.querySelectorAll('[data-plumage-figure]').length).toBe(14);

        // Switch to Aging & Sexing Detective Quiz
        act(() => host.querySelector('[data-agesex-tab="quiz"]').click());
        expect(host.querySelector('[data-agesex-quiz="true"]')).toBeTruthy();
        act(() => host.querySelector('[data-agesex-hint="true"]').click());
        expect(host.textContent).toContain('Plumage clue:');
        // Answer Q1 (White-crowned Sparrow: First-fall immature) correctly
        act(() => host.querySelector('[data-agesex-choice="First-fall immature"]').click());
        expect(host.textContent).toContain('Expert aging/sexing!');
        expect(host.textContent).toContain('Next specimen');
      } finally {
        act(() => root.unmount());
        host.remove();
        delete globalThis.IS_REACT_ACT_ENVIRONMENT;
      }
    });

    it('simulates 50-year Allee-threshold extinction vortex and layered conservation safeguards while preserving TIME_ART in ExtinctView', () => {
      loadTool(SOURCE, 'birdLab');
      const tool = window.StemLab._registry.birdLab;
      const update = vi.fn();
      const awardXP = vi.fn();
      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      globalThis.IS_REACT_ACT_ENVIRONMENT = true;
      try {
        act(() => {
          root.render(React.createElement(() => tool.render({
            React, update, addToast: vi.fn(), awardXP, t: (_k, fb) => fb,
            toolData: { birdLab: { view: 'extinct' } },
          })));
        });
        // Preserves TIME_ART timeline checked by 53-birdlab-timelines.spec.ts
        expect(host.querySelector('[data-timeline="extinct"]')).toBeTruthy();
        expect(host.querySelector('[data-extinct-lab="true"]')).toBeTruthy();

        // Default unregulated 1800s Passenger Pigeon collapses to 0% (extinct)
        expect(host.querySelector('[data-ext-end-pct]')?.getAttribute('data-ext-end-pct')).toBe('0');
        expect(host.querySelector('[data-ext-outcome]')?.getAttribute('data-ext-outcome')).toBe('extinct');

        // Apply Full Modern Safeguards preset => population rebounds to viable (>= 90%) and awards XP
        act(() => host.querySelector('[data-ext-preset="modern"]').click());
        const savedPct = Number(host.querySelector('[data-ext-end-pct]')?.getAttribute('data-ext-end-pct'));
        expect(savedPct).toBeGreaterThanOrEqual(90);
        expect(host.querySelector('[data-ext-outcome]')?.getAttribute('data-ext-outcome')).toBe('viable');
        expect(awardXP).toHaveBeenCalled();

        // Switch case study to Heath Hen and verify Living Parallel + CSV/Print exports
        act(() => host.querySelector('[data-ext-case="heathhen"]').click());
        expect(host.textContent).toContain('Bald Eagle');
        expect(host.querySelector('[data-ext-export-csv="true"]')).toBeTruthy();
        expect(host.querySelector('[data-ext-print="true"]')).toBeTruthy();
      } finally {
        act(() => root.unmount());
        host.remove();
        delete globalThis.IS_REACT_ACT_ENVIRONMENT;
      }
    });

    it('promotes agesex to Trainers and extinct to Science track and documents Wave 18 labs in manual-bird-lab.html and tool-bird-lab.html', () => {
      const src = fs.readFileSync(SOURCE, 'utf8');
      expect(src).toMatch(/trainers:\s*\[[^\]]*'agesex'/);
      expect(src).toMatch(/science:\s*\[[^\]]*'extinct'/);
      const manualHtml = fs.readFileSync('manual-bird-lab.html', 'utf8');
      const toolHtml = fs.readFileSync('tool-bird-lab.html', 'utf8');
      expect(manualHtml).toContain('Aging &amp; Sexing Plumage Detective Quiz');
      expect(manualHtml).toContain('Extinction Vortex &amp; Allee-Threshold Simulator');
      expect(toolHtml).toContain('Aging &amp; Sexing Plumage Detective Quiz');
      expect(toolHtml).toContain('Extinction Vortex &amp; Allee-Threshold Simulator');
    });
  });

  describe('Wave 19 — Shape-to-Function Morphology Quiz & Window-Safe Yard Audit Simulator', () => {
    it('renders all 8 morphology guides in Browse mode and runs the 14-silhouette Shape-to-Function Quiz in ShapeDiffView', () => {
      loadTool(SOURCE, 'birdLab');
      const tool = window.StemLab._registry.birdLab;
      const update = vi.fn();
      const awardXP = vi.fn();
      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      globalThis.IS_REACT_ACT_ENVIRONMENT = true;
      try {
        act(() => {
          root.render(React.createElement(() => tool.render({
            React, update, addToast: vi.fn(), awardXP, t: (_k, fb) => fb,
            toolData: { birdLab: { view: 'shapediff' } },
          })));
        });
        expect(host.querySelector('[data-shapediff-lab="true"]')).toBeTruthy();
        expect(host.textContent).toContain('Bill Shape');
        expect(host.textContent).toContain('Wing Shape');

        // Switch to 14-silhouette Shape-to-Function Detective Quiz & answer Q1 (conical seed-cracking bill)
        act(() => host.querySelector('[data-shapediff-tab="quiz"]').click());
        expect(host.querySelector('[data-shapediff-quiz="true"]')).toBeTruthy();
        const choices = host.querySelectorAll('[data-shapediff-choice]');
        expect(choices.length).toBe(4);
        act(() => choices[0].click());
        expect(host.textContent).toContain('Form matches function!');
        expect(host.textContent).toContain('Next silhouette');
      } finally {
        act(() => root.unmount());
        host.remove();
        delete globalThis.IS_REACT_ACT_ENVIRONMENT;
      }
    });

    it('quantifies 2x2-inch window collision engineering, scattered decal myths, and sanctuary certification in BirdFriendlyView', () => {
      loadTool(SOURCE, 'birdLab');
      const tool = window.StemLab._registry.birdLab;
      const update = vi.fn();
      const awardXP = vi.fn();
      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      globalThis.IS_REACT_ACT_ENVIRONMENT = true;
      try {
        act(() => {
          root.render(React.createElement(() => tool.render({
            React, update, addToast: vi.fn(), awardXP, t: (_k, fb) => fb,
            toolData: { birdLab: { view: 'birdFriendly' } },
          })));
        });
        expect(host.querySelector('[data-bird-friendly-lab="true"]')).toBeTruthy();
        // Default Bare Reflective Glass + 5-25ft strike zone => 100% window risk, 0/100 score (hazard)
        expect(host.querySelector('[data-bf-window-risk]')?.getAttribute('data-bf-window-risk')).toBe('100');
        expect(host.querySelector('[data-bf-score]')?.getAttribute('data-bf-score')).toBe('0');
        expect(host.querySelector('[data-bf-tier]')?.getAttribute('data-bf-tier')).toBe('hazard');

        // Myth preset (1-2 hawk decals) still leaves high window hazard (85%)
        act(() => host.querySelector('[data-bf-preset="myth"]').click());
        expect(Number(host.querySelector('[data-bf-window-risk]')?.getAttribute('data-bf-window-risk'))).toBeGreaterThanOrEqual(80);
        expect(awardXP).toHaveBeenCalled();

        // Certified Sanctuary preset (2x2 exterior grid + <3ft feeder + all habitat actions) => <= 5% window risk & 100/100 certified!
        act(() => host.querySelector('[data-bf-preset="sanctuary"]').click());
        expect(Number(host.querySelector('[data-bf-window-risk]')?.getAttribute('data-bf-window-risk'))).toBeLessThanOrEqual(10);
        expect(host.querySelector('[data-bf-score]')?.getAttribute('data-bf-score')).toBe('100');
        expect(host.querySelector('[data-bf-tier]')?.getAttribute('data-bf-tier')).toBe('certified');
        expect(host.querySelector('[data-bf-export-csv="true"]')).toBeTruthy();
        expect(host.querySelector('[data-bf-print="true"]')).toBeTruthy();
      } finally {
        act(() => root.unmount());
        host.remove();
        delete globalThis.IS_REACT_ACT_ENVIRONMENT;
      }
    });

    it('promotes birdFriendly to Science track and documents Wave 19 labs in manual-bird-lab.html and tool-bird-lab.html', () => {
      const src = fs.readFileSync(SOURCE, 'utf8');
      expect(src).toMatch(/science:\s*\[[^\]]*'birdFriendly'/);
      const manualHtml = fs.readFileSync('manual-bird-lab.html', 'utf8');
      const toolHtml = fs.readFileSync('tool-bird-lab.html', 'utf8');
      expect(manualHtml).toContain('Shape-to-Function Morphology Quiz');
      expect(manualHtml).toContain('Window-Collision Engineering &amp; Bird-Safe Yard Audit');
      expect(toolHtml).toContain('Shape-to-Function Morphology Quiz');
      expect(toolHtml).toContain('Window-Collision Engineering &amp; Bird-Safe Yard Audit');
    });
  });

  describe('Wave 20 — Nocturnal Migration Radar Studio & Urban Acoustic Masking Corridor Lab', () => {
    it('simulates Maine KGYX nocturnal migration radar density, skyglow traps, and playable night voices in NightBirdingView', () => {
      loadTool(SOURCE, 'birdLab');
      const tool = window.StemLab._registry.birdLab;
      const update = vi.fn();
      const awardXP = vi.fn();
      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      globalThis.IS_REACT_ACT_ENVIRONMENT = true;
      try {
        act(() => {
          root.render(React.createElement(() => tool.render({
            React, update, addToast: vi.fn(), awardXP, t: (_k, fb) => fb,
            toolData: { birdLab: { view: 'nightBird' } },
          })));
        });
        expect(host.querySelector('[data-night-radar-lab="true"]')).toBeTruthy();
        expect(host.querySelectorAll('[data-night-play]').length).toBe(4);
        // Default: Fall clear tailwind bright skyline => >2.5M birds aloft, HIGH flight & HIGH skyglow risk
        expect(Number(host.querySelector('[data-night-birds]')?.getAttribute('data-night-birds'))).toBeGreaterThan(2500000);
        expect(host.querySelector('[data-night-tier]')?.getAttribute('data-night-tier')).toBe('high');

        // Low-Cloud Bright City Trap preset => CRITICAL skyglow risk & awards XP
        act(() => host.querySelector('[data-night-preset="skyglow"]').click());
        expect(host.querySelector('[data-night-light-risk]')?.getAttribute('data-night-light-risk')).toBe('CRITICAL');
        expect(awardXP).toHaveBeenCalled();

        // Opposing Rain (Grounded) preset => low flight & LOW light risk
        act(() => host.querySelector('[data-night-preset="grounded"]').click());
        expect(Number(host.querySelector('[data-night-birds]')?.getAttribute('data-night-birds'))).toBeLessThan(300000);
        expect(host.querySelector('[data-night-tier]')?.getAttribute('data-night-tier')).toBe('low');
        expect(host.querySelector('[data-night-light-risk]')?.getAttribute('data-night-light-risk')).toBe('LOW');
        expect(host.querySelector('[data-night-export-csv="true"]')).toBeTruthy();
        expect(host.querySelector('[data-night-print="true"]')).toBeTruthy();
      } finally {
        act(() => root.unmount());
        host.remove();
        delete globalThis.IS_REACT_ACT_ENVIRONMENT;
      }
    });

    it('models low-frequency traffic acoustic masking, Lombard shifts, and Maine riverfront green corridors in UrbanView', () => {
      loadTool(SOURCE, 'birdLab');
      const tool = window.StemLab._registry.birdLab;
      const update = vi.fn();
      const awardXP = vi.fn();
      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      globalThis.IS_REACT_ACT_ENVIRONMENT = true;
      try {
        act(() => {
          root.render(React.createElement(() => tool.render({
            React, update, addToast: vi.fn(), awardXP, t: (_k, fb) => fb,
            toolData: { birdLab: { view: 'urban' } },
          })));
        });
        expect(host.querySelector('[data-urban-ecology-lab="true"]')).toBeTruthy();
        expect(host.querySelectorAll('[data-urban-play]').length).toBe(4);
        // Default 76 dB concrete arterial => only 1/4 high-pitched guild audible, low richness ('concrete')
        expect(host.querySelector('[data-urban-audible]')?.getAttribute('data-urban-audible')).toBe('1');
        expect(host.querySelector('[data-urban-grade]')?.getAttribute('data-urban-grade')).toBe('concrete');

        // Apply Maine Riverfront Greenway preset (46 dB, 60% canopy, corridor + dark sky + bird-safe glass) => 4/4 audible & >=50 species
        act(() => host.querySelector('[data-urban-preset="greenway"]').click());
        expect(host.querySelector('[data-urban-audible]')?.getAttribute('data-urban-audible')).toBe('4');
        expect(Number(host.querySelector('[data-urban-richness]')?.getAttribute('data-urban-richness'))).toBeGreaterThanOrEqual(50);
        expect(host.querySelector('[data-urban-grade]')?.getAttribute('data-urban-grade')).toBe('corridor');
        expect(awardXP).toHaveBeenCalled();
        expect(host.querySelector('[data-urban-export-csv="true"]')).toBeTruthy();
        expect(host.querySelector('[data-urban-print="true"]')).toBeTruthy();
      } finally {
        act(() => root.unmount());
        host.remove();
        delete globalThis.IS_REACT_ACT_ENVIRONMENT;
      }
    });

    it('promotes nightBird and urban to Science track and documents Wave 20 labs in manual-bird-lab.html and tool-bird-lab.html', () => {
      const src = fs.readFileSync(SOURCE, 'utf8');
      expect(src).toMatch(/science:\s*\[[^\]]*'nightBird'/);
      expect(src).toMatch(/science:\s*\[[^\]]*'urban'/);
      const manualHtml = fs.readFileSync('manual-bird-lab.html', 'utf8');
      const toolHtml = fs.readFileSync('tool-bird-lab.html', 'utf8');
      expect(manualHtml).toContain('Maine Nocturnal Migration Radar &amp; Flight-Call Studio');
      expect(manualHtml).toContain('Urban Noise Masking &amp; City Green-Corridor Simulator');
      expect(toolHtml).toContain('Maine Nocturnal Migration Radar &amp; Flight-Call Studio');
      expect(toolHtml).toContain('Urban Noise Masking &amp; City Green-Corridor Simulator');
    });
  });

  describe('Wave 21 — Maine CBC 50-Year Effort-Normalization Lab & Ethology Posture Detective Quiz', () => {
    it('contrasts raw counts against party-hour effort normalization and weather visibility across 50 years in CbcView', () => {
      loadTool(SOURCE, 'birdLab');
      const tool = window.StemLab._registry.birdLab;
      const update = vi.fn();
      const awardXP = vi.fn();
      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      globalThis.IS_REACT_ACT_ENVIRONMENT = true;
      try {
        act(() => {
          root.render(React.createElement(() => tool.render({
            React, update, addToast: vi.fn(), awardXP, t: (_k, fb) => fb,
            toolData: { birdLab: { view: 'cbc' } },
          })));
        });
        expect(host.querySelector('[data-cbc-lab="true"]')).toBeTruthy();
        // Default Black-capped Chickadee in effort-normalized mode => stable (~+3%), no raw bias alert
        const normTrend = Number(host.querySelector('[data-cbc-trend-pct]')?.getAttribute('data-cbc-trend-pct'));
        expect(Math.abs(normTrend)).toBeLessThan(15);
        expect(host.querySelector('[data-cbc-bias-alert]')?.getAttribute('data-cbc-bias-alert')).toBe('false');
        const clearRaw = Number(host.querySelector('[data-cbc-raw-today]')?.getAttribute('data-cbc-raw-today'));

        // Switch to Raw Total Birds => 3.8x volunteer growth creates massive fake +291% boom!
        act(() => host.querySelector('[data-cbc-mode="raw"]').click());
        const rawTrend = Number(host.querySelector('[data-cbc-trend-pct]')?.getAttribute('data-cbc-trend-pct'));
        expect(rawTrend).toBeGreaterThan(200);
        expect(host.querySelector('[data-cbc-bias-alert]')?.getAttribute('data-cbc-bias-alert')).toBe('true');
        expect(awardXP).toHaveBeenCalled();

        // Switch to Evening Grosbeak (normalized) => true steep decline (-78%) & Blizzard weather cuts circle count
        act(() => host.querySelector('[data-cbc-species="grosbeak"]').click());
        act(() => host.querySelector('[data-cbc-mode="normalized"]').click());
        const grosTrend = Number(host.querySelector('[data-cbc-trend-pct]')?.getAttribute('data-cbc-trend-pct'));
        expect(grosTrend).toBeLessThan(-50);
        act(() => host.querySelector('[data-cbc-weather="blizzard"]').click());
        const blizRaw = Number(host.querySelector('[data-cbc-raw-today]')?.getAttribute('data-cbc-raw-today'));
        expect(blizRaw).toBeLessThan(clearRaw);
        expect(host.querySelector('[data-cbc-export-csv="true"]')).toBeTruthy();
        expect(host.querySelector('[data-cbc-print="true"]')).toBeTruthy();
      } finally {
        act(() => root.unmount());
        host.remove();
        delete globalThis.IS_REACT_ACT_ENVIRONMENT;
      }
    });

    it('supports searchable/illustrated filtering over 25 ethology terms and runs the 12-glyph Posture Detective Quiz in BehaviorGlossView', () => {
      loadTool(SOURCE, 'birdLab');
      const tool = window.StemLab._registry.birdLab;
      const update = vi.fn();
      const awardXP = vi.fn();
      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      globalThis.IS_REACT_ACT_ENVIRONMENT = true;
      try {
        act(() => {
          root.render(React.createElement(() => tool.render({
            React, update, addToast: vi.fn(), awardXP, t: (_k, fb) => fb,
            toolData: { birdLab: { view: 'behaviorGloss' } },
          })));
        });
        expect(host.querySelector('[data-behavior-gloss-lab="true"]')).toBeTruthy();
        expect(host.querySelectorAll('[data-bg-card]').length).toBe(25);
        // Filter to Illustrated Only (12)
        act(() => host.querySelector('[data-bg-illustrated-only="true"]').click());
        expect(host.querySelectorAll('[data-bg-card]').length).toBe(12);

        // Switch to Ethology & Posture Quiz and answer Q1 (Mantling) correctly
        act(() => host.querySelector('[data-bg-tab="quiz"]').click());
        expect(host.querySelector('[data-bg-quiz="true"]')).toBeTruthy();
        act(() => host.querySelector('[data-bg-choice="Mantling"]').click());
        expect(host.textContent).toContain('Ethologist level!');
        expect(host.textContent).toContain('Next behavior');
      } finally {
        act(() => root.unmount());
        host.remove();
        delete globalThis.IS_REACT_ACT_ENVIRONMENT;
      }
    });

    it('promotes cbc to Science and behaviorGloss to Trainers track and documents Wave 21 labs in manual-bird-lab.html and tool-bird-lab.html', () => {
      const src = fs.readFileSync(SOURCE, 'utf8');
      expect(src).toMatch(/science:\s*\[[^\]]*'cbc'/);
      expect(src).toMatch(/trainers:\s*\[[^\]]*'behaviorGloss'/);
      const manualHtml = fs.readFileSync('manual-bird-lab.html', 'utf8');
      const toolHtml = fs.readFileSync('tool-bird-lab.html', 'utf8');
      expect(manualHtml).toContain('Maine CBC 50-Year Effort-Normalization Lab');
      expect(manualHtml).toContain('Ethology &amp; Posture Detective Quiz');
      expect(toolHtml).toContain('Maine CBC 50-Year Effort-Normalization Lab');
      expect(toolHtml).toContain('Ethology &amp; Posture Detective Quiz');
    });
  });
});
