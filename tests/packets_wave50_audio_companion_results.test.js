// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { webcrypto } from 'node:crypto';
import { TextDecoder, TextEncoder } from 'node:util';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const read = (file) => readFileSync(file, 'utf8');
const cards = require('../packets-print-cards.js');
const resultsReader = require('../packets_results_reader.js');
const followup = require('../packets_followup.js');

const TINY_AUDIO_URI = 'data:audio/mpeg;base64,SUQzBAAAAAA=';

const doms = [];
afterEach(() => {
  while (doms.length) {
    try { doms.pop().window.close(); } catch (_) {}
  }
  vi.restoreAllMocks();
});

function openResultsPage() {
  const dom = new JSDOM(read('packets-results.html'), {
    runScripts: 'outside-only',
    pretendToBeVisual: true,
    url: 'https://packets.test/packets-results.html',
  });
  doms.push(dom);
  const w = dom.window;
  const d = w.document;
  w.TextEncoder = TextEncoder;
  w.TextDecoder = TextDecoder;
  Object.defineProperty(w.crypto, 'subtle', { configurable: true, value: webcrypto.subtle });
  w.HTMLElement.prototype.scrollIntoView = function () {};
  for (const script of d.querySelectorAll('script[src]')) {
    w.eval(read(script.getAttribute('src')));
  }
  return { w, d };
}

describe('Wave 50 Task 1: Accommodation Tool Labels Parity (packets-results.js & packets_followup.js)', () => {
  const EXPECTED_LABELS = {
    readAloud: 'Read aloud',
    slowAudio: 'Slower audio (0.75x)',
    spacingExtraWide: 'Extra-wide spacing',
    readingRuler: 'Reading ruler',
    boldStart: 'Bold word starts',
  };

  it('exposes all 5 accommodation tool labels in packets_followup.js TOOL_LABELS and analyzeUdlSupports()', () => {
    for (const [code, label] of Object.entries(EXPECTED_LABELS)) {
      expect(followup.TOOL_LABELS[code]).toBe(label);
    }

    const analysis = followup.analyzeUdlSupports([
      {
        sessionId: 'sess-tools-1',
        mode: 'probe',
        date: '2026-11-26',
        score: {
          tools: Object.keys(EXPECTED_LABELS),
        },
        items: [],
      },
    ]);
    const labels = analysis.readingTools.map((t) => t.label);
    for (const label of Object.values(EXPECTED_LABELS)) {
      expect(labels).toContain(label);
    }
  });

  it('renders all 5 accommodation tool labels cleanly in packets-results.html via TOOL_NAMES', async () => {
    const { w, d } = openResultsPage();
    const plan = cards.buildWordSoundsAudioPlan({
      title: 'Accommodation Tools Check',
      words: ['cat', 'sun'],
      activities: ['blending'],
    });
    const jsonObj = cards.buildAudioResultsJson(plan, {
      studentName: 'BlueHeron7',
      examiner: 'Ms. Rivera',
      startedAt: Date.parse('2026-11-26T14:00:00Z'),
      finishedAt: Date.parse('2026-11-26T14:02:05Z'),
      items: {
        '0': { score: 1, repeats: 0 },
        '1': { score: 1, repeats: 0 },
      },
    }, { mode: 'probe', slow: true });

    // Attach all 5 accommodation tools to verify TOOL_NAMES rendering in packets-results.js
    jsonObj.score.tools = Object.keys(EXPECTED_LABELS);

    const file = new w.File([JSON.stringify(jsonObj)], 'tools-check.json', {
      type: 'application/json',
      lastModified: Date.now(),
    });
    const input = d.getElementById('files');
    Object.defineProperty(input, 'files', { configurable: true, value: [file] });
    input.dispatchEvent(new w.Event('change', { bubbles: true }));

    for (let i = 0; i < 60 && d.getElementById('state-results').hidden; i++) {
      await new Promise((r) => setTimeout(r, 15));
    }
    expect(d.getElementById('state-results').hidden).toBe(false);

    // Switch to the learner view to inspect the "Every result" notes column
    const learnerRad = d.querySelector('input[name="view"][value="learner"]');
    learnerRad.checked = true;
    learnerRad.dispatchEvent(new w.Event('change', { bubbles: true }));
    const pick = d.getElementById('pick-learner');
    expect(pick).not.toBeNull();
    const learnerOpt = [...pick.options].find((o) => /BlueHeron7/i.test(o.textContent));
    expect(learnerOpt).toBeDefined();
    pick.value = learnerOpt.value;
    pick.dispatchEvent(new w.Event('change', { bubbles: true }));

    const bodyText = d.getElementById('view-learner').textContent;
    for (const label of Object.values(EXPECTED_LABELS)) {
      expect(bodyText).toContain(label);
    }
    expect(bodyText).toContain('Ms. Rivera');
  });
});

describe('Wave 50 Task 2: Audio Companion CTOPP-2 Bridge, Integrity, Timing, Mode & Ceiling Alert', () => {
  it('exports 0.75 slow speed, real durationMs, mode=probe, examiner, and valid integrity hash with zero no_check_value warnings', async () => {
    const plan = cards.buildWordSoundsAudioPlan({
      title: 'CTOPP Blending Probe',
      words: ['cat', 'sun', 'dog', 'pig'],
      activities: ['blending'],
    });
    const startMs = Date.parse('2026-11-26T15:00:00.000Z');
    const endMs = Date.parse('2026-11-26T15:01:45.000Z');
    const exported = cards.buildAudioResultsJson(plan, {
      studentName: 'RedFox3',
      examiner: 'Dr. Patel',
      startedAt: startMs,
      finishedAt: endMs,
      items: {
        '0': { score: 1, repeats: 0, note: '' },
        '1': { score: 1, repeats: 1, note: 'replayed' },
        '2': { score: 0, repeats: 0, note: 'said dot' },
        '3': { score: 1, repeats: 0, note: '' },
      },
    }, { mode: 'probe', slow: true });

    expect(exported.playbackRate).toBe(0.75);
    expect(exported.audioSetup).toContain('Slow (0.75x)');
    expect(exported.audioSetup).toContain('Check (live assessment)');
    expect(exported.packet.mode).toBe('probe');
    expect(exported.durationMs).toBe(105000);
    expect(exported.startedAt).toBe('2026-11-26T15:00:00.000Z');
    expect(exported.finishedAt).toBe('2026-11-26T15:01:45.000Z');
    expect(exported.examiner).toBe('Dr. Patel');
    expect(exported.score.tools).toEqual(['slowAudio']);
    expect(exported.integrity).toBeDefined();
    expect(exported.integrity.method).toBe('fnv1a');
    expect(exported.integrity.value).toMatch(/^[0-9a-f]{8}$/);

    const parsed = await resultsReader.read(JSON.stringify(exported), { name: 'ctopp-probe.json' });
    expect(parsed.ok).toBe(true);
    expect(parsed.sessions).toHaveLength(1);
    const s = parsed.sessions[0];
    expect(s.mode).toBe('probe');
    expect(s.value).toBe(3);
    expect(s.unitName).toBe('items correct');
    expect(s.durationS).toBe(105);
    expect(s.examiner).toBe('Dr. Patel');
    expect(s.integrity).toBe('ok');
    expect(s.flags).not.toContain('no_check_value');
    expect(s.flags).not.toContain('not_checked');
    expect(s.flags).not.toContain('no_score_line');
    expect(s.flags).toEqual([]);
    expect(s.score.tools).toEqual(['slowAudio']);

    // Bundle round-trip preserves examiner metadata
    const bundle = resultsReader.makeBundle({ sessions: [s], savedLocal: '2026-11-26T10:05:00-05:00' });
    const reread = resultsReader.readBundle(bundle);
    expect(reread.ok).toBe(true);
    expect(reread.sessions[0].examiner).toBe('Dr. Patel');

    // Tampering with an item score flips integrity to 'changed'
    const tampered = JSON.parse(JSON.stringify(exported));
    tampered.items[2].correct = true;
    const tamperedParsed = await resultsReader.read(JSON.stringify(tampered), { name: 'tampered.json' });
    expect(tamperedParsed.ok).toBe(true);
    expect(tamperedParsed.sessions[0].integrity).toBe('changed');
    expect(tamperedParsed.sessions[0].flags).toContain('file_changed');
  });

  it('detectAudioCeiling fires on 3 consecutive 0 scores in a section and resets on a 1', () => {
    const plan = cards.buildWordSoundsAudioPlan({
      title: 'Ceiling Test',
      words: ['cat', 'sun', 'dog', 'pig', 'hat'],
      activities: ['blending', 'isolation'],
    });

    // 2 consecutive 0s -> not triggered
    const twoZeros = cards.detectAudioCeiling(plan, {
      '0': { score: 0 },
      '1': { score: 0 },
    }, 1);
    expect(twoZeros.triggered).toBe(false);
    expect(twoZeros.consecutiveZeros).toBe(2);
    expect(twoZeros.message).toBe('');

    // 3 consecutive 0s -> triggered with CTOPP-2 message
    const threeZeros = cards.detectAudioCeiling(plan, {
      '0': { score: 0 },
      '1': { score: 0 },
      '2': { score: 0 },
    }, 2);
    expect(threeZeros.triggered).toBe(true);
    expect(threeZeros.consecutiveZeros).toBe(3);
    expect(threeZeros.message).toContain('3 incorrect in a row');
    expect(threeZeros.message).toContain('CTOPP-2 ceiling rule');

    // Moving to unscored item #4 in the same section keeps the alert visible
    const stillInSection = cards.detectAudioCeiling(plan, {
      '0': { score: 0 },
      '1': { score: 0 },
      '2': { score: 0 },
    }, 3);
    expect(stillInSection.triggered).toBe(true);

    // Scoring item #4 as 1 resets the streak cleanly
    const resetOnOne = cards.detectAudioCeiling(plan, {
      '0': { score: 0 },
      '1': { score: 0 },
      '2': { score: 0 },
      '3': { score: 1 },
    }, 3);
    expect(resetOnOne.triggered).toBe(false);
    expect(resetOnOne.consecutiveZeros).toBe(0);

    // Non-consecutive 0s broken by a 1 do not trigger
    const brokenStreak = cards.detectAudioCeiling(plan, {
      '0': { score: 0 },
      '1': { score: 0 },
      '2': { score: 1 },
      '3': { score: 0 },
      '4': { score: 0 },
    }, 4);
    expect(brokenStreak.triggered).toBe(false);
    expect(brokenStreak.consecutiveZeros).toBe(2);

    // Section isolation: 3 zeros in Section 1 do NOT trigger Section 2 (items 5..9)
    const inSec2 = cards.detectAudioCeiling(plan, {
      '0': { score: 0 },
      '1': { score: 0 },
      '2': { score: 0 },
    }, 5);
    expect(inSec2.triggered).toBe(false);
    expect(inSec2.ceilingSections).toHaveLength(1);
  });

  it('standalone offline Audio Companion HTML plays at 0.75x, shows non-blocking ceiling banner, and exports verified probe JSON with real durationMs', async () => {
    const plan = cards.buildWordSoundsAudioPlan({
      title: 'Offline CTOPP Suite',
      words: ['cat', 'sun', 'dog', 'pig'],
      activities: ['blending'],
    });
    // Attach a dummy offline clip so Audio.playbackRate can be verified
    plan.audio['clip-0'] = TINY_AUDIO_URI;
    plan.items[0].mainClips = ['clip-0'];
    plan.items[0].hasAudio = true;

    const html = cards.buildAudioCompanionHtml(plan);
    expect(html).not.toMatch(/https?:\/\//i);
    expect(html).toContain('0.75x');
    expect(html).not.toContain('0.8x');

    const blobs = [];
    const playedRates = [];
    let fakeNow = Date.parse('2026-11-26T16:00:00.000Z');

    const dom = new JSDOM(html, {
      runScripts: 'dangerously',
      url: 'https://packets.test/offline-audio.html',
      beforeParse(w) {
        w.Date.now = () => fakeNow;
        w.Audio = class {
          constructor() {
            this.playbackRate = 1;
          }
          play() {
            playedRates.push(this.playbackRate);
            return Promise.resolve();
          }
          pause() {}
        };
        w.Blob = class {
          constructor(parts, opts) {
            this.body = parts.join('');
            this.type = opts && opts.type;
          }
        };
        w.URL.createObjectURL = (b) => { blobs.push(b); return 'blob:offline'; };
        w.URL.revokeObjectURL = () => {};
        w.HTMLAnchorElement.prototype.click = () => {};
      },
    });
    doms.push(dom);
    const d = dom.window.document;

    // Fill student + examiner, switch mode to Check (probe), toggle slow 0.75x
    const stu = d.querySelector('input[aria-label="Student or code name"]');
    stu.value = 'SilverJay4';
    stu.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
    const exam = d.querySelector('input[aria-label="Examiner name"]');
    exam.value = 'Mr. Lopez';
    exam.dispatchEvent(new dom.window.Event('input', { bubbles: true }));

    const modeSel = d.getElementById('mode');
    expect(modeSel).not.toBeNull();
    modeSel.value = 'probe';
    modeSel.dispatchEvent(new dom.window.Event('change', { bubbles: true }));

    const slowChk = [...d.querySelectorAll('label.chk')].find((l) => /0\.75x/.test(l.textContent)).querySelector('input');
    slowChk.checked = true;
    slowChk.dispatchEvent(new dom.window.Event('change', { bubbles: true }));

    // Play item 1 to verify 0.75 playbackRate & start session clock
    const playBtn = [...d.querySelectorAll('button')].find((b) => b.textContent === 'Play item');
    playBtn.click();
    await new Promise((r) => setTimeout(r, 15));
    expect(playedRates[0]).toBe(0.75);

    // Score 3 consecutive 0s -> ceiling banner appears and buttons stay enabled
    const ceiling = d.getElementById('ceiling-banner');
    expect(ceiling.hidden).toBe(true);
    d.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: '0', bubbles: true }));
    expect(ceiling.hidden).toBe(true);
    d.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    d.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: '0', bubbles: true }));
    expect(ceiling.hidden).toBe(true);
    d.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    d.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: '0', bubbles: true }));

    expect(ceiling.hidden).toBe(false);
    expect(ceiling.textContent).toContain('3 incorrect in a row');
    expect(ceiling.textContent).toContain('CTOPP-2 ceiling rule');
    // Non-blocking: examiner can still advance and score item 4 as 1
    d.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    d.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: '1', bubbles: true }));
    expect(ceiling.hidden).toBe(true);

    // Advance clock 42 seconds and export JSON
    fakeNow += 42000;
    d.getElementById('download-results-json').click();
    expect(blobs.length).toBe(1);
    const parsed = await resultsReader.read(blobs[0].body, { name: 'offline-ctopp-suite-results.json' });
    expect(parsed.ok).toBe(true);
    const s = parsed.sessions[0];
    expect(s.mode).toBe('probe');
    expect(s.learner).toBe('SilverJay4');
    expect(s.examiner).toBe('Mr. Lopez');
    expect(s.durationS).toBe(42);
    expect(s.value).toBe(1);
    expect(s.integrity).toBe('ok');
    expect(s.flags).toEqual([]);
    expect(s.score.tools).toEqual(['slowAudio']);
  });

  it('live Audio Companion overlay uses 0.75x playback, toggles ceiling alert non-blockingly, and exports verified probe JSON', async () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'https://packets.test/packets-make.html',
    });
    doms.push(dom);
    const w = dom.window;
    const d = w.document;
    const blobs = [];
    const playedRates = [];
    let fakeNow = Date.parse('2026-11-26T17:00:00.000Z');
    vi.spyOn(Date, 'now').mockImplementation(() => fakeNow);

    w.Audio = class {
      constructor() { this.playbackRate = 1; }
      play() { playedRates.push(this.playbackRate); return Promise.resolve(); }
      pause() {}
    };
    w.Blob = class { constructor(parts, opts) { this.body = parts.join(''); this.type = opts && opts.type; } };
    w.URL.createObjectURL = (b) => { blobs.push(b); return 'blob:live-json'; };
    w.URL.revokeObjectURL = () => {};
    w.scrollTo = () => {};
    w.HTMLAnchorElement.prototype.click = () => {};

    const inst = cards.create(d, w);
    inst.openWorksheetAudio({
      title: 'Live Overlay CTOPP',
      words: ['cat', 'sun', 'dog', 'pig'],
      activities: ['blending'],
    });

    // Enable 0.75x slow playback & Check (probe) mode
    const slowBox = d.getElementById('pc-audio-slow');
    expect(slowBox.parentElement.textContent).toContain('0.75x');
    slowBox.checked = true;
    slowBox.dispatchEvent(new w.Event('change', { bubbles: true }));

    const modeSel = d.getElementById('pc-audio-mode');
    expect(modeSel).not.toBeNull();
    modeSel.value = 'probe';
    modeSel.dispatchEvent(new w.Event('change', { bubbles: true }));

    d.getElementById('pc-audio-student').value = 'GreenOwl5';
    d.getElementById('pc-audio-student').dispatchEvent(new w.Event('input', { bubbles: true }));
    d.getElementById('pc-audio-examiner').value = 'Ms. Chen';
    d.getElementById('pc-audio-examiner').dispatchEvent(new w.Event('input', { bubbles: true }));

    // Score 3 consecutive 0s via live buttons
    const ceiling = d.getElementById('pc-audio-ceiling');
    expect(ceiling.hidden).toBe(true);
    d.getElementById('pc-audio-mark-0').click();
    const nextBtn = [...d.querySelectorAll('.pc-audio-playbar button')].find((b) => b.textContent === 'Next');
    nextBtn.click();
    d.getElementById('pc-audio-mark-0').click();
    nextBtn.click();
    d.getElementById('pc-audio-mark-0').click();

    expect(ceiling.hidden).toBe(false);
    expect(ceiling.textContent).toContain('3 incorrect in a row');
    expect(d.getElementById('pc-audio-mark-1').disabled).toBe(false);
    expect(nextBtn.disabled).toBe(false);

    // Score item 4 as 1 -> resets ceiling alert
    nextBtn.click();
    d.getElementById('pc-audio-mark-1').click();
    expect(ceiling.hidden).toBe(true);

    // Advance time 65s and export JSON
    fakeNow += 65000;
    d.getElementById('pc-audio-results-json').click();
    expect(blobs.length).toBe(1);
    const parsed = await resultsReader.read(blobs[0].body, { name: 'live-overlay-ctopp-results.json' });
    expect(parsed.ok).toBe(true);
    const s = parsed.sessions[0];
    expect(s.mode).toBe('probe');
    expect(s.learner).toBe('GreenOwl5');
    expect(s.examiner).toBe('Ms. Chen');
    expect(s.durationS).toBe(65);
    expect(s.value).toBe(1);
    expect(s.integrity).toBe('ok');
    expect(s.flags).toEqual([]);
    expect(s.score.tools).toEqual(['slowAudio']);
  });
});
