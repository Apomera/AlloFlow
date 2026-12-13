import { describe, it, expect, vi, beforeAll } from 'vitest';
import fs from 'fs';
import path from 'path';
import { createRequire } from 'node:module';
import { loadAlloModule } from './setup.js';
import { readHostSource } from './helpers/host_source.js';

const ROOT = path.resolve(__dirname, '..');
const require = createRequire(import.meta.url);
const modulesDir = path.resolve(ROOT, 'desktop/web-app/node_modules');

let React;
let ReactDOMClient;
let act;

beforeAll(() => {
  React = require(path.resolve(modulesDir, 'react'));
  ReactDOMClient = require(path.resolve(modulesDir, 'react-dom/client'));
  ({ act } = require(path.resolve(modulesDir, 'react-dom/test-utils')));
  global.React = window.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  window.AlloIcons = new Proxy({}, {
    get: (_t, name) => (props) => React.createElement('svg', {
      'data-icon': String(name),
      className: props && props.className,
    }),
  });
});

describe('Anchor Chart Unified Karaoke TTS & P2P Adventure Democracy Mode 2.0', () => {
  it('AnchorChartView removes per-section Listen buttons, plays continuously from clicked text, highlights active sentence, and supports Save/Edit Audio', async () => {
    loadAlloModule('anchor_charts_module.js');
    const AnchorChartView = window.AlloModules.AnchorChartView;
    expect(AnchorChartView).toBeTruthy();

    const handleSpeak = vi.fn();
    const prepareMock = vi.fn(async () => ({ ok: true }));
    const regenMock = vi.fn(async () => 'blob:regen');
    window.__alloPrepareReadAloud = prepareMock;
    window.__alloInspectReadAloudAudio = () => ({ status: 'ready', source: 'tts' });
    window.__alloRegenerateSentenceAudio = regenMock;

    const generatedContent = {
      id: 'ac-karaoke-1',
      type: 'anchor-chart',
      data: {
        title: 'Water Cycle',
        chartType: 'reference',
        sections: [
          { id: 's1', label: 'Evaporation', bullets: ['Sun warms water.', 'Vapor rises up.'] },
          { id: 's2', label: 'Condensation', bullets: ['Clouds form high in the sky.'] },
        ],
      },
    };

    const baseProps = {
      generatedContent,
      isTeacherMode: true,
      isProcessing: false,
      handleNoteUpdate: vi.fn(),
      handleSpeak,
      isPlaying: false,
      playingContentId: null,
      playbackState: null,
      setIsPlaying: vi.fn(),
      setPlayingContentId: vi.fn(),
      t: (k) => k,
    };

    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = ReactDOMClient.createRoot(host);
    try {
      await act(async () => { root.render(React.createElement(AnchorChartView, baseProps)); });
      // Heading itself is directly clickable (no separate "Listen" pill chrome!)
      const listenEl = host.querySelector('[data-ac-listen="0"]');
      expect(listenEl).toBeTruthy();
      expect(listenEl.textContent.trim()).toBe('Evaporation');
      // Top Play All + Save Audio present
      const playAllBtn = host.querySelector('[data-anchor-play-all]');
      const saveAudioBtn = host.querySelector('[data-anchor-prepare-audio]');
      expect(playAllBtn).toBeTruthy();
      expect(saveAudioBtn).toBeTruthy();

      // Clicking Play All starts at globalIdx 0 ("Water Cycle")
      await act(async () => { playAllBtn.click(); });
      expect(handleSpeak).toHaveBeenCalledWith('Water Cycle', 'anchor-chart-active', 0);

      // Clicking a bullet starts continuous playback from its exact globalIdx
      const sentences = Array.from(host.querySelectorAll('[data-ac-karaoke-sentence]'));
      expect(sentences.length).toBe(6); // Water Cycle, Evaporation, Sun warms water., Vapor rises up., Condensation, Clouds form high in the sky.
      handleSpeak.mockClear();
      await act(async () => { sentences[2].click(); });
      expect(handleSpeak).toHaveBeenCalledWith('Sun warms water.', 'anchor-chart-active', 2);

      // Active sentence highlight matches playbackState.currentIdx
      await act(async () => {
        root.render(React.createElement(AnchorChartView, {
          ...baseProps,
          isPlaying: true,
          playingContentId: 'anchor-chart-active',
          playbackState: { currentIdx: 2 },
        }));
      });
      expect(host.querySelector('[data-ac-karaoke-sentence="2"]').getAttribute('data-ac-karaoke-active')).toBe('true');
      expect(host.querySelector('[data-ac-karaoke-sentence="3"]').getAttribute('data-ac-karaoke-active')).toBe('false');

      // Teacher Edit mode exposes per-section Edit Audio regeneration controls
      await act(async () => {
        root.render(React.createElement(AnchorChartView, { ...baseProps, startEditing: true }));
      });
      // Click Edit toggle if needed
      const editBtn = host.querySelector('[data-help-key="anchor_chart_edit_toggle"]');
      if (editBtn && editBtn.getAttribute('aria-pressed') !== 'true') {
        await act(async () => { editBtn.click(); });
      }
      const regenBtns = host.querySelectorAll('[data-ac-audio-entry]');
      expect(regenBtns.length).toBeGreaterThan(0);
      await act(async () => { regenBtns[0].click(); });
      expect(regenMock).toHaveBeenCalledTimes(1);
    } finally {
      await act(async () => { root.unmount(); });
      host.remove();
      delete window.__alloPrepareReadAloud;
      delete window.__alloInspectReadAloudAudio;
      delete window.__alloRegenerateSentenceAudio;
    }
  });

  it('AdventureView.tallyRankedChoiceIRV resolves both Single Vote and multi-round Top-3 Ranked Choice (IRV) accurately', () => {
    loadAlloModule('view_adventure_module.js');
    const AdventureView = window.AlloModules.AdventureView;
    expect(typeof AdventureView?.tallyRankedChoiceIRV).toBe('function');

    const options = ['Cross the bridge', 'Build a raft', 'Follow the riverbank'];
    // 5 ballots:
    //   2 vote [0, 2, 1] (Bridge -> Riverbank -> Raft)
    //   2 vote [1, 2, 0] (Raft -> Riverbank -> Bridge)
    //   1 vote [2, 0, 1] (Riverbank -> Bridge -> Raft)
    // Round 1: Bridge=2, Raft=2, Riverbank=1 -> Riverbank eliminated -> transfers to Bridge -> Bridge wins 3-2!
    const irv = AdventureView.tallyRankedChoiceIRV(options, [
      [0, 2, 1],
      [0, 2, 1],
      [1, 2, 0],
      [1, 2, 0],
      [2, 0, 1],
    ]);
    expect(irv.totalBallots).toBe(5);
    expect(irv.rounds.length).toBe(2);
    expect(irv.winnerIndex).toBe(0);
    expect(irv.winnerText).toBe('Cross the bridge');
    expect(irv.firstChoiceCounts).toEqual([2, 2, 1]);

    // Single-vote majority resolves in 1 round
    const single = AdventureView.tallyRankedChoiceIRV(options, [[1], [1], [0]]);
    expect(single.rounds.length).toBe(1);
    expect(single.winnerIndex).toBe(1);
    expect(single.winnerText).toBe('Build a raft');
  });

  it('all 3 hosts and PhaseKHelpers wire anchor-chart audio retention and closed-loop P2P Adventure Democracy 2.0', () => {
    const pk = fs.readFileSync(path.join(ROOT, 'phase_k_helpers_source.jsx'), 'utf8');
    expect(pk).toContain("'anchor-chart-active'");
    const readAloudService = fs.readFileSync(path.join(ROOT, 'read_aloud_audio_service_source.jsx'), 'utf8');
    expect(readAloudService).toContain("if (resource.type === 'anchor-chart')");
    for (const rel of ['AlloFlowANTI.txt', 'desktop/web-app/src/AlloFlowANTI.txt', 'desktop/web-app/src/App.jsx']) {
      const src = readHostSource(rel);
      expect(src).toContain("kind: 'adv_proposal'");
      expect(src).toContain("kind: 'adv_ballot'");
      expect(src).toContain("kind: 'adv_ballot_vote'");
      expect(src).toContain("toggleDemocracyMode({ active: true, mode: 'democracy', silent: true })");
      expect(src).toContain('p2pAdventureProposals, p2pAdventureBallot, p2pAdventureBallotVotes');
    }
  });
});
