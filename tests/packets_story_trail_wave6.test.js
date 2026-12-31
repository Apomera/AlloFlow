import { describe, it, expect, vi } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const trailEngine = require('../packets_story_trail.js');
const ROOT = process.cwd();

describe('Story Trail Wave 6 — Leg 1 (Bridge-to-10 Number-Line SVG & Interactive Field Dispatch)', () => {
  it('supports commutative a < 6 bridge facts and interactive unknown-safe Bridge-to-10 number-line SVGs', () => {
    const run = trailEngine.createStoryRun({
      subject: 'math',
      words: '4 + 8, 5 + 7, 3 + 9, 14 - 6',
      stop1: 'bridge',
      stop2: 'garden',
      stop3: 'lantern',
      seed: 'w6-bridge-1',
    });
    expect(run.scenes[0].trials.length).toBe(4);
    run.scenes[0].trials.forEach((t) => {
      expect(t.activity).toBe('math_bridge');
      expect(t.bridgeInfo).toBeTruthy();
      expect(t.bridgeInfo.mid).toBe(10);
    });
    const t48 = run.scenes[0].trials.find((t) => t.word === '4 + 8');
    expect(t48.bridgeInfo.start).toBe(8);
    expect(t48.bridgeInfo.hop1).toBe(2);
    expect(t48.bridgeInfo.hop2).toBe(2);
    expect(t48.masked).toContain('8 + 2');

    // Interactive SVG in retry mode hides answer (zero leak), zero inline style=, and responds to click + keyboard
    const dom = new JSDOM('<!doctype html><html><body></body></html>');
    const doc = dom.window.document;
    const hopEvents = [];
    const svgRetry = trailEngine.buildBridgeNumberLineSvg(doc, '4 + 8', null, 'retry', {
      onHopActivate: (step, desc) => hopEvents.push({ step, desc }),
    });
    expect(svgRetry).toBeTruthy();
    expect(svgRetry.getAttribute('data-st-math-kind')).toBe('bridge-line');
    expect(svgRetry.getAttribute('data-st-math-bridge')).toBe('10');
    expect(svgRetry.outerHTML).not.toContain('style=');
    expect(svgRetry.textContent).toContain('8');
    expect(svgRetry.textContent).toContain('10');
    expect(svgRetry.textContent).toContain('?');
    expect(svgRetry.textContent).not.toMatch(/\b12\b/);
    expect(svgRetry.getAttribute('aria-label')).not.toMatch(/\b12\b/);

    const arcs = [...svgRetry.querySelectorAll('[data-st-hop-arc]')];
    expect(arcs.length).toBe(2);
    expect(arcs[0].getAttribute('role')).toBe('button');
    expect(arcs[0].getAttribute('tabindex')).toBe('0');
    arcs[0].dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true }));
    expect(arcs[0].getAttribute('data-st-hop-active')).toBe('1');
    expect(arcs[1].getAttribute('data-st-hop-active')).toBe('0');
    expect(hopEvents[0].step).toBe(1);

    arcs[1].dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(arcs[1].getAttribute('data-st-hop-active')).toBe('1');
    expect(arcs[0].getAttribute('data-st-hop-active')).toBe('0');
    expect(hopEvents[1].step).toBe(2);

    // Solved mode reveals landing value 12
    const svgSolved = trailEngine.buildBridgeNumberLineSvg(doc, '4 + 8', null, 'solved');
    expect(svgSolved.textContent).toContain('12');
    expect(svgSolved.textContent).not.toContain('?');

    // Live trail on Bridge Stop 1 wires bridge-line into Hint and Solved views
    const domLive = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });
    const host = domLive.window.document.getElementById('host');
    const ctrl = trailEngine.mountStoryTrail(host, {
      initialConfig: {
        subject: 'math',
        words: '4 + 8, 5 + 7, 3 + 9, 14 - 6',
        stop1: 'bridge',
        stop2: 'garden',
        stop3: 'lantern',
        seed: 'w6-bridge-live',
      },
    });
    host.querySelector('[data-st-action="start-trail"]').click();
    host.querySelector('[data-st-action="show-hint"]').click();
    const hintSvg = host.querySelector('.st-feedback-boxes [data-st-math-kind="bridge-line"]');
    expect(hintSvg).toBeTruthy();
    const hop1 = hintSvg.querySelector('[data-st-hop-arc="1"]');
    hop1.dispatchEvent(new domLive.window.MouseEvent('click', { bubbles: true }));
    expect(hop1.getAttribute('data-st-hop-active')).toBe('1');
    expect(host.querySelector('.st-feedback-boxes [data-st-math-counter="1"]').textContent).toContain('Hop 1:');

    const cur0 = ctrl.getCurrentRun().scenes[0].trials[0];
    const rightBtn = [...host.querySelectorAll('[data-st-choice]')].find((b) => b.getAttribute('data-st-choice') === cur0.target);
    rightBtn.click();
    const solvedSvg = host.querySelector('[data-st-post-decode="1"] [data-st-math-kind="bridge-line"]');
    expect(solvedSvg).toBeTruthy();
    expect(solvedSvg.textContent).toContain(cur0.target);
  });

  it('upgrades Field Dispatch with per-sentence Hear line, clickable word breakdown (sound boxes + syllables), and prosody self-check', () => {
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });
    const host = dom.window.document.getElementById('host');
    const spoken = [];
    const ctrl = trailEngine.mountStoryTrail(host, {
      initialConfig: {
        subject: 'phonics',
        words: ['sunset', 'picnic', 'ship', 'chip', 'chin', 'shin'],
        stop1: 'brook',
        stop2: 'garden',
        stop3: 'lantern',
        seed: 'w6-disp-live',
      },
      offlineStudent: true,
      speakFallback: (t, done) => {
        spoken.push(String(t || ''));
        if (typeof done === 'function') done();
        return true;
      },
    });
    host.querySelector('[data-st-action="start-trail"]').click();
    let si = 0;
    let ti = 0;
    for (let g = 0; g < 60; g++) {
      if (host.querySelector('[data-st-field-dispatch="1"]')) break;
      const enter = host.querySelector('[data-st-action="enter-stop"]');
      if (enter) { enter.click(); si += 1; ti = 0; continue; }
      const next = host.querySelector('[data-st-action="next-trial"]');
      if (next) { next.click(); ti += 1; continue; }
      const cur = ctrl.getCurrentRun().scenes[si]?.trials[ti];
      const right = [...host.querySelectorAll('[data-st-choice]')].find((b) => cur && b.getAttribute('data-st-choice') === cur.target) || host.querySelector('[data-st-choice]');
      right.click();
    }

    const disp = host.querySelector('[data-st-field-dispatch="1"]');
    expect(disp).toBeTruthy();
    const sentRows = [...disp.querySelectorAll('.st-dispatch-sentence')];
    expect(sentRows.length).toBeGreaterThanOrEqual(2);

    // Per-sentence Hear line button
    const lineBtn0 = disp.querySelector('[data-st-dispatch-line="0"]');
    expect(lineBtn0).toBeTruthy();
    spoken.length = 0;
    lineBtn0.click();
    expect(spoken.length).toBeGreaterThanOrEqual(1);
    trailEngine.stopKokoroVoice(dom.window);
    expect(lineBtn0.textContent).toBe('Hear line');

    // Clickable word button opens inline breakdown with Sound Boxes + syllables
    const wordBtns = [...disp.querySelectorAll('.st-dispatch-word-btn[data-st-dispatch-word]')];
    expect(wordBtns.length).toBeGreaterThanOrEqual(2);
    const multiBtn = wordBtns.find((b) => ['sunset', 'picnic'].includes(b.getAttribute('data-st-dispatch-word').toLowerCase())) || wordBtns[0];
    multiBtn.click();
    const breakdown = disp.querySelector('[data-st-dispatch-breakdown="1"]');
    expect(breakdown).toBeTruthy();
    expect(breakdown.hidden).toBe(false);
    expect(breakdown.querySelector('[data-st-sound-box]')).toBeTruthy();
    if (['sunset', 'picnic'].includes(multiBtn.getAttribute('data-st-dispatch-word').toLowerCase())) {
      expect(breakdown.querySelector('[data-st-dispatch-syllables]')).toBeTruthy();
    }

    // Calm 2-button prosody self-check
    const smoothBtn = disp.querySelector('[data-st-prosody="smooth"]');
    const trickyBtn = disp.querySelector('[data-st-prosody="tricky"]');
    const statusEl = disp.querySelector('[data-st-prosody-status="1"]');
    expect(smoothBtn).toBeTruthy();
    expect(trickyBtn).toBeTruthy();
    smoothBtn.click();
    expect(smoothBtn.getAttribute('aria-pressed')).toBe('true');
    expect(trickyBtn.getAttribute('aria-pressed')).toBe('false');
    expect(statusEl.textContent).toContain('smooth');
    trickyBtn.click();
    expect(trickyBtn.getAttribute('aria-pressed')).toBe('true');
    expect(smoothBtn.getAttribute('aria-pressed')).toBe('false');
    expect(statusEl.textContent).toContain('Tap any highlighted word');

    // M15 invariant: zero speechSynthesis tokens
    const src = fs.readFileSync(path.join(ROOT, 'packets_story_trail.js'), 'utf8');
    expect(src).not.toMatch(/speechSynthesis/);
  });
});

describe('Story Trail Wave 6 — Leg 2 (1-2 Switch Auto-Scan & Articulatory Mouth Cues)', () => {
  it('runs 1-2 Switch Auto-Scan with speed cycling, Space/Enter selection, dialog pause, cross-tab sync, and clean destroy()', () => {
    vi.useFakeTimers();
    try {
      const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
        url: 'http://localhost/packets-story-trail.html',
      });
      const { window } = dom;
      const doc = window.document;
      const host = doc.getElementById('host');
      const ctrl = trailEngine.mountStoryTrail(host, {
        initialConfig: {
          subject: 'phonics',
          words: ['ship', 'chip', 'chin', 'shin'],
          stop1: 'brook',
          stop2: 'crates',
          stop3: 'lantern',
          seed: 'w6-scan-1',
        },
      });

      const shell = host.querySelector('.st-shell');
      expect(ctrl.getUdlPrefs().switchScan).toBe(false);
      expect(ctrl.getUdlPrefs().scanSpeedMs).toBe(2500);
      expect(shell.getAttribute('data-st-switch-scan')).toBe('0');

      // Toggle Switch auto-scan ON and cycle speed 2.5s -> 3.5s -> 1.5s
      const scanBtn = host.querySelector('[data-st-udl="switchScan"]');
      const speedBtn = host.querySelector('[data-st-scan-speed]');
      expect(scanBtn).toBeTruthy();
      expect(speedBtn).toBeTruthy();
      scanBtn.click();
      expect(ctrl.getUdlPrefs().switchScan).toBe(true);
      expect(shell.getAttribute('data-st-switch-scan')).toBe('1');
      expect(host.querySelector('[data-st-scan-bar="1"]')).toBeTruthy();
      expect(host.querySelector('[data-st-action="start-trail"].st-scan-ring[data-st-scan-active="1"]')).toBeTruthy();

      speedBtn.click();
      expect(ctrl.getUdlPrefs().scanSpeedMs).toBe(3500);
      expect(speedBtn.textContent).toContain('3.5s');
      speedBtn.click();
      expect(ctrl.getUdlPrefs().scanSpeedMs).toBe(1500);
      expect(speedBtn.textContent).toContain('1.5s');

      // Press Space on cottage stage -> activates scanned "start-trail" button
      shell.dispatchEvent(new window.KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true }));
      expect(host.querySelector('.st-stage').getAttribute('data-st-view')).toBe('trail');
      const choices = [...host.querySelectorAll('.st-choice')];
      expect(choices.length).toBeGreaterThanOrEqual(2);
      expect(choices[0].classList.contains('st-scan-ring')).toBe(true);
      expect(choices[0].getAttribute('data-st-scan-active')).toBe('1');

      // Advance interval by 1500ms -> scan ring steps to choices[1]
      vi.advanceTimersByTime(1500);
      expect(choices[0].classList.contains('st-scan-ring')).toBe(false);
      expect(choices[1].classList.contains('st-scan-ring')).toBe(true);
      expect(choices[1].getAttribute('data-st-scan-active')).toBe('1');

      // Advance to the correct choice and press Enter to select it
      const curTrial = ctrl.getCurrentRun().scenes[0].trials[0];
      let safety = 0;
      while (safety < 6) {
        const activeChoice = host.querySelector('.st-choice[data-st-scan-active="1"]');
        if (activeChoice && activeChoice.getAttribute('data-st-choice') === curTrial.target) break;
        vi.advanceTimersByTime(1500);
        safety += 1;
      }
      shell.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
      expect(host.querySelector('[data-st-post-decode="1"]')).toBeTruthy();
      expect(host.querySelector('[data-st-action="next-trial"].st-scan-ring[data-st-scan-active="1"]')).toBeTruthy();

      // Cross-tab storage sync turns switchScan off and removes scan bar & ring
      const savedUdl = JSON.parse(window.localStorage.getItem(trailEngine.UDL_STORE_KEY));
      window.localStorage.setItem(trailEngine.UDL_STORE_KEY, JSON.stringify(Object.assign({}, savedUdl, { switchScan: false })));
      window.dispatchEvent(new window.StorageEvent('storage', { key: trailEngine.UDL_STORE_KEY }));
      expect(ctrl.getUdlPrefs().switchScan).toBe(false);
      expect(shell.getAttribute('data-st-switch-scan')).toBe('0');
      expect(host.querySelector('[data-st-scan-bar="1"]')).toBeNull();
      expect(host.querySelector('.st-scan-ring')).toBeNull();

      // Re-enable and verify destroy() cleans up timers cleanly
      ctrl.setUdlPrefs({ switchScan: true, scanSpeedMs: 1500 });
      expect(host.querySelector('[data-st-scan-bar="1"]')).toBeTruthy();
      ctrl.destroy();
      expect(host.querySelector('.st-scan-ring')).toBeNull();
      vi.advanceTimersByTime(5000);
    } finally {
      vi.useRealTimers();
    }
  });

  it('surfaces SLP Articulatory Mouth Cues in phonics hints and 2-miss retries with canonical mouth:<key> audio mapping', () => {
    const canonical20 = new Set([
      'sh', 'ch', 'th', 'wh', 'ng', 'ck', 'ai', 'ee', 'oa', 'oo',
      'ar', 'er', 'ir', 'or', 'ur', 'oi', 'ou', 'ow', 'vce', 'blend',
    ]);
    const extAudioKeys = new Set(Object.keys(trailEngine.ARTICULATION_EXT_AUDIO_LINES || {}).map((k) => k.replace(/^mouth:/, '')));
    const cues = trailEngine.ARTICULATION_CUES;
    expect(cues).toBeTruthy();
    expect(Object.keys(cues).length).toBeGreaterThanOrEqual(20);
    Object.keys(cues).forEach((k) => {
      const ak = cues[k].audioKey;
      expect(canonical20.has(ak) || extAudioKeys.has(ak), `Unexpected audioKey ${ak} for ${k}`).toBe(true);
      expect(typeof cues[k].text).toBe('string');
      expect(cues[k].text.length).toBeGreaterThan(15);
    });

    // Pattern lookups & alias mappings
    expect(trailEngine.lookupArticulationCue('ship').audioKey).toBe('sh');
    expect(trailEngine.lookupArticulationCue('play').audioKey).toBe('ai');
    expect(trailEngine.lookupArticulationCue('seat').audioKey).toBe('ee');
    expect(trailEngine.lookupArticulationCue('boy').audioKey).toBe('oi');
    expect(trailEngine.lookupArticulationCue('bike').audioKey).toBe('vce');
    expect(trailEngine.lookupArticulationCue('frog').audioKey).toBe('blend');

    // Live phonics trail: Hint + 2-miss coaching render .st-mouth-cue without leaking target word
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });
    const host = dom.window.document.getElementById('host');
    const spoken = [];
    const ctrl = trailEngine.mountStoryTrail(host, {
      initialConfig: {
        subject: 'phonics',
        words: ['ship', 'chip', 'shop', 'chop', 'shut', 'chat'],
        stop1: 'brook',
        stop2: 'crates',
        stop3: 'lantern',
        seed: 'w6-mouth-1',
      },
      offlineStudent: true,
      speakFallback: (t, done) => {
        spoken.push(String(t || ''));
        if (typeof done === 'function') done();
        return true;
      },
    });
    host.querySelector('[data-st-action="start-trail"]').click();
    const trial0 = ctrl.getCurrentRun().scenes[0].trials[0];

    // 1. Need a hint? shows .st-mouth-cue + Hear mouth tip button
    host.querySelector('[data-st-action="show-hint"]').click();
    const hintCue = host.querySelector('.st-feedback-boxes .st-mouth-cue');
    expect(hintCue).toBeTruthy();
    expect(hintCue.textContent.toLowerCase()).not.toContain(trial0.word.toLowerCase());
    const hearMouthBtn = hintCue.querySelector('[data-st-hear-mouth]');
    expect(hearMouthBtn).toBeTruthy();
    expect(canonical20.has(hearMouthBtn.getAttribute('data-st-hear-mouth'))).toBe(true);
    spoken.length = 0;
    hearMouthBtn.click();
    expect(spoken.length).toBeGreaterThanOrEqual(1);

    // 2. Two wrong choices open adaptive micro-model card with .st-mouth-cue
    const wrongChoices = [...host.querySelectorAll('.st-choice')].filter(
      (b) => b.getAttribute('data-st-choice') !== trial0.target
    );
    expect(wrongChoices.length).toBeGreaterThanOrEqual(2);
    wrongChoices[0].click();
    wrongChoices[1].click();
    const microMouth = host.querySelector('[data-st-micro-model-card="phonics"] .st-mouth-cue');
    expect(microMouth).toBeTruthy();
    expect(microMouth.textContent.toLowerCase()).not.toContain(trial0.word.toLowerCase());

    // M15 & M98 invariants
    const src = fs.readFileSync(path.join(ROOT, 'packets_story_trail.js'), 'utf8');
    expect(src).not.toMatch(/speechSynthesis/);
    expect((src.match(/__stDefaultAudioRate\)\s*\|\|\s*1\);/g) || []).length).toBeGreaterThanOrEqual(3);
  });
});

describe('Story Trail Wave 6 — Phase 2 (24 Gemini Aoede Retell & Mouth Clips, CSS Sync & Standalone Subsetting)', () => {
  it('bundles all 24 Wave 6 Gemini Aoede clips (4 retell:* + 20 mouth:*) in companion pack (< 8 MiB) with 100% ARTICULATION_CUES coverage', () => {
    const audioRe = /^data:audio\/(?:mpeg|mp3);base64,[A-Za-z0-9+/=]+$/i;
    const companionPath = path.join(ROOT, 'packets_story_trail_companion.js');
    expect(fs.statSync(companionPath).size).toBeLessThan(8 * 1024 * 1024);

    const kokoroBank = require(path.join(ROOT, 'packets_story_trail_kokoro_bank.js'));
    const companionPack = require(companionPath);
    const wave6Src = require(path.join(ROOT, 'dev-tools', 'story_trail_wave6_cues_en.json'));

    expect(Object.keys(wave6Src.clips)).toHaveLength(24);
    // 74 companion/weather/tips + 32 biome notes + 24 Wave 6 + 38 Wave 7 + 30 Wave 14 = 198
    expect(Object.keys(companionPack.companion || {})).toHaveLength(198);
    expect(Object.keys(kokoroBank.companion || {})).toHaveLength(198);

    ['retell:first', 'retell:changed', 'retell:because', 'retell:helped'].forEach((k) => {
      expect(kokoroBank.companion[k], 'missing retell clip ' + k).toMatch(audioRe);
    });
    const expectedMouthKeys = [
      'sh', 'ch', 'th', 'wh', 'ng', 'ck', 'ai', 'ee', 'oa', 'oo',
      'ar', 'er', 'ir', 'or', 'ur', 'oi', 'ou', 'ow', 'vce', 'blend',
    ];
    expectedMouthKeys.forEach((mk) => {
      expect(kokoroBank.companion['mouth:' + mk], 'missing mouth clip mouth:' + mk).toMatch(audioRe);
    });
    Object.values(trailEngine.ARTICULATION_CUES).forEach((cue) => {
      const mk = 'mouth:' + cue.audioKey;
      const uri = (kokoroBank.companion && kokoroBank.companion[mk]) || (kokoroBank.glossary && kokoroBank.glossary[mk]);
      expect(uri, 'ARTICULATION_CUES unmapped audioKey ' + cue.audioKey).toMatch(audioRe);
    });
  });

  it('plays pre-recorded Aoede clips for Core-Word Retell chips & Mouth Cues, and subsets them cleanly in standalone offline HTML with synced Wave 6 CSS', () => {
    const kokoroBank = require(path.join(ROOT, 'packets_story_trail_kokoro_bank.js'));
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });
    const { window } = dom;
    const played = [];
    window.Audio = class FakeAudio {
      constructor(src) {
        this.src = src;
        this.playbackRate = 1;
        this.currentTime = 0;
      }
      play() {
        played.push(this.src);
        return Promise.resolve();
      }
      pause() {}
    };
    window.AlloPacketStoryTrailVoices = kokoroBank;

    const host = window.document.getElementById('host');
    const ctrl = trailEngine.mountStoryTrail(host, {
      initialConfig: {
        subject: 'phonics',
        words: ['ship', 'chip', 'rain', 'play'],
        stop1: 'brook',
        stop2: 'crates',
        stop3: 'lantern',
        seed: 'w6-audio-live',
      },
    });

    // 1. Core-Word Retell chips inside Storybook retell play bank.companion['retell:' + id]
    host.querySelector('[data-st-action="bookshelf"]').click();
    let dlg = window.document.querySelector('dialog[open]');
    dlg.querySelector('[data-st-practice="open-book"]').click();
    dlg = window.document.querySelector('dialog[open]');
    dlg.querySelector('[data-st-practice="forward"]').click();
    dlg.querySelector('[data-st-practice="forward"]').click();
    dlg.querySelector('[data-st-practice="forward"]').click();
    expect(dlg.getAttribute('data-st-phase')).toBe('retell');

    ['first', 'changed', 'because', 'helped'].forEach((id) => {
      const chip = dlg.querySelector(`[data-st-aac-chip="${id}"]`);
      expect(chip).toBeTruthy();
      played.length = 0;
      chip.click();
      expect(played[played.length - 1]).toBe(kokoroBank.companion['retell:' + id]);
    });
    dlg.querySelector('[data-st-practice="close"]').click();

    // 2. Phonics Hint Hear mouth tip plays bank.companion['mouth:' + audioKey]
    host.querySelector('[data-st-action="start-trail"]').click();
    host.querySelector('[data-st-action="show-hint"]').click();
    const hearMouthBtn = host.querySelector('.st-feedback-boxes [data-st-hear-mouth]');
    expect(hearMouthBtn).toBeTruthy();
    const expectedMouthKey = hearMouthBtn.getAttribute('data-st-hear-mouth');
    played.length = 0;
    hearMouthBtn.click();
    expect(played[played.length - 1]).toBe(kokoroBank.companion['mouth:' + expectedMouthKey]);

    // 3. Standalone offline HTML embeds 4 retell:* clips + ONLY active phonics mouth:* clips + synced Wave 6 CSS
    const standalone = trailEngine.buildStandaloneStoryTrailHtml({
      subject: 'phonics',
      words: 'ship, chip, rain, play',
      seed: 'w6-sa-audio',
    });
    expect(/speechSynthesis|SpeechSynthesisUtterance/.test(standalone)).toBe(false);
    expect(standalone).toContain('.st-scan-ring');
    expect(standalone).toContain('.st-mouth-cue');
    expect(standalone).toContain('.st-dispatch-word-btn');
    expect(standalone).toContain('.st-hop-arc');

    const m = standalone.match(/window\.AlloPacketStoryTrailVoices=(\{.*?\});/);
    expect(m).toBeTruthy();
    const emb = JSON.parse(m[1]);
    ['retell:first', 'retell:changed', 'retell:because', 'retell:helped'].forEach((k) => {
      expect(emb.companion[k]).toBe(kokoroBank.companion[k]);
    });
    expect(emb.companion['mouth:sh']).toBe(kokoroBank.companion['mouth:sh']);
    expect(emb.companion['mouth:ch']).toBe(kokoroBank.companion['mouth:ch']);
    expect(emb.companion['mouth:ai']).toBe(kokoroBank.companion['mouth:ai']);
    expect(emb.companion['mouth:ur']).toBeUndefined();
    expect(emb.companion['mouth:oi']).toBeUndefined();

    ctrl.destroy();
  });
});
