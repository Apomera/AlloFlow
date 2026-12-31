import { describe, it, expect, vi } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const trailEngine = require('../packets_story_trail.js');
const ROOT = process.cwd();

describe('Story Trail Wave 7 — Leg 1 (5-Minute Home Coaching Routine & Living Valley Keyed Echo Audio)', () => {
  it('enhances buildFamilyCardHtml with subject-tailored 5-Minute Home Coaching Routine, homeLang cue, and strict CSP/XSS safety', () => {
    // Phonics: Mouth & Sound Cue + 3-step prompts
    const phRun = trailEngine.createStoryRun({
      subject: 'phonics',
      title: 'Harbor <script>alert(1)</script> Trail',
      words: ['ship', 'chip', 'chin', 'shin'],
      seed: 'w7-fc-ph',
    });
    const phHtml = trailEngine.buildFamilyCardHtml(phRun, { day: 2 });
    expect(phHtml).toContain("script-src 'none'");
    expect(phHtml).not.toMatch(/<script\b/i);
    expect(phHtml).not.toMatch(/\son[a-z]+\s*=/i);
    expect(phHtml).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
    expect(phHtml).toContain('data-st-fc-routine="1"');
    expect(phHtml).toContain('5-Minute Home Coaching Routine');
    expect(phHtml).toContain('data-st-fc-coach-tip="1"');
    expect(phHtml).toContain('Mouth &amp; Sound Cue');
    expect(phHtml).toContain(trailEngine.lookupArticulationCue('ship').text);
    expect(phHtml).toContain('1. Point &amp; Say');
    expect(phHtml).toContain('2. Practice Together');
    expect(phHtml).toContain('Sound swap');
    expect(phHtml).toContain('3. Retell Together');
    expect(phHtml).toContain('First · Changed · Because · Helped');

    // Math: Math Strategy Tip + strategy check step
    const mRun = trailEngine.createStoryRun({
      subject: 'math',
      words: '8 + 5, 9 + 4, 7 + 6',
      seed: 'w7-fc-math',
    });
    const mHtml = trailEngine.buildFamilyCardHtml(mRun, { day: 3 });
    expect(mHtml).toContain('data-st-fc-routine="1"');
    expect(mHtml).toContain('Math Strategy Tip (8 + 5)');
    expect(mHtml).toContain('Bridge to 10');
    expect(mHtml).toContain('Strategy check');
    expect(mHtml).toContain('First · Changed · Because · Helped');

    // Vocab + Spanish homeLang: Cognate bridge + Sentence starter + homeLang line
    const vRun = trailEngine.createStoryRun({
      subject: 'vocab',
      words: ['habitat', 'evaporate', 'adapt', 'observe'],
      homeLang: 'es',
      seed: 'w7-fc-vocab',
    });
    const vHtml = trailEngine.buildFamilyCardHtml(vRun, { day: 4 });
    expect(vHtml).toContain('data-st-fc-routine="1"');
    expect(vHtml).toContain('Cognate &amp; Sentence Starter');
    expect(vHtml).toContain('habitat ↔ hábitat');
    expect(vHtml).toContain('Sentence starter');
    expect(vHtml).toContain('Meaning in a sentence');
    expect(vHtml).toContain('data-st-fc-routine-lang="es" lang="es" dir="ltr"');

    // RTL homeLang (Arabic) sets dir="rtl" cleanly on routine encouragement line
    const arRun = trailEngine.createStoryRun({
      subject: 'phonics',
      words: ['ship', 'shop', 'shell', 'shut'],
      homeLang: 'ar',
      seed: 'w7-fc-ar',
    });
    const arHtml = trailEngine.buildFamilyCardHtml(arRun, { day: 1 });
    expect(arHtml).toContain('data-st-fc-routine-lang="ar" lang="ar" dir="rtl"');
  });

  it('keys all Living Valley continuity echoes in lookupLivingValleyContinuity and wires Hear echo on Home and Stop Arrival', () => {
    const audioMap = trailEngine.LIVING_VALLEY_AUDIO_LINES;
    expect(audioMap && typeof audioMap === 'object').toBe(true);
    expect(Object.keys(audioMap).length).toBe(35);

    // Fresh cottage returns null / empty string
    expect(trailEngine.lookupLivingValleyContinuity({}, 'cora', 'lighthouse')).toBeNull();
    expect(trailEngine.getLivingValleyContinuityLine({}, 'cora', 'lighthouse')).toBe('');

    // Cross-neighbor deterministic keys match LIVING_VALLEY_AUDIO_LINES
    const cases = [
      [{ branchHistory: ['gold-pennant'] }, 'cora', 'lighthouse', 'cora_mina_pennant'],
      [{ branchHistory: ['brass-whistle'] }, 'cora', 'lighthouse', 'cora_mina_whistle'],
      [{ branchHistory: ['harbor-bell'] }, 'cora', 'lighthouse', 'cora_bram_bell'],
      [{ branchHistory: ['meadow-chime'] }, 'oren', 'brook', 'oren_bram_chime'],
      [{ branchHistory: ['clover-crowns'] }, 'oren', 'brook', 'oren_linden'],
      [{ branchHistory: ['clover-crowns'] }, 'tessa', 'garden', 'tessa_linden'],
      [{ branchHistory: ['blackberry-jam'] }, 'tessa', 'garden', 'tessa_oren'],
      [{ branchHistory: ['moss-ribbon'] }, 'linden', 'meadow', 'linden_tessa'],
      [{ branchHistory: ['meadow-chime'] }, 'linden', 'meadow', 'linden_bram'],
      [{ branchHistory: ['three-winks'] }, 'bram', 'bridge', 'bram_cora'],
      [{ branchHistory: ['gold-pennant'] }, 'bram', 'bridge', 'bram_mina'],
      [{ branchHistory: ['three-winks'] }, 'mina', 'crates', 'mina_cora_winks'],
      [{ branchHistory: ['steady-sweep'] }, 'mina', 'crates', 'mina_cora_sweep'],
      [{ branchHistory: ['harbor-bell'] }, 'mina', 'crates', 'mina_bram'],
      [{ branchHistory: ['blackberry-jam'] }, 'cora', 'lighthouse', 'branch_blackberry_jam'],
    ];
    cases.forEach(([st, vid, sid, expectedKey]) => {
      const hit = trailEngine.lookupLivingValleyContinuity(st, vid, sid);
      expect(hit).toBeTruthy();
      expect(hit.key).toBe(expectedKey);
      expect(hit.text).toBe(audioMap[expectedKey]);
      expect(trailEngine.getLivingValleyContinuityLine(st, vid, sid)).toBe(hit.text);
    });

    // Keepsake echoes return item_* key and keep companion-personalized display text
    const keepHit = trailEngine.lookupLivingValleyContinuity({
      companion: 'bramble',
      placed: { 'porch-step': { itemId: 'porch-lantern', zone: 'porch-step', day: 2, words: ['ship'] } },
    }, 'oren', '');
    expect(keepHit).toBeTruthy();
    expect(keepHit.key).toBe('item_porch_lantern');
    expect(keepHit.text).toContain('Bramble');
    expect(audioMap.item_porch_lantern).toContain('Harbor Porch Lantern');

    // Live UI renders .st-valley-echo-row + Hear echo button on Cottage Home and Stop Arrival (trial 0)
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });
    const win = dom.window;
    win.localStorage.setItem(trailEngine.STORE_KEY, JSON.stringify({
      day: 3,
      companion: 'pip',
      branchHistory: ['gold-pennant'],
      placed: { hearth: { itemId: 'copper-kettle', zone: 'hearth', day: 1, words: ['ship'] } },
    }));
    const spoken = [];
    const host = win.document.getElementById('host');
    const ctrl = trailEngine.mountStoryTrail(host, {
      offlineStudent: true,
      speakFallback: (t, done) => {
        spoken.push(String(t || ''));
        if (typeof done === 'function') done();
        return true;
      },
      initialConfig: {
        subject: 'phonics',
        story: 'cora',
        words: ['ship', 'chip', 'chin', 'shin', 'shop', 'chop'],
        stop1: 'brook',
        stop2: 'garden',
        stop3: 'lighthouse',
        seed: 'w7-valley-audio',
      },
    });

    const homeRow = host.querySelector('.st-valley-echo-row');
    expect(homeRow).toBeTruthy();
    expect(homeRow.querySelector('.st-valley-echo[data-st-valley-echo="1"]')).toBeTruthy();
    const homeBtn = homeRow.querySelector('button.st-audio-btn.st-valley-echo-btn[data-st-hear-valley-echo="cora_mina_pennant"]');
    expect(homeBtn).toBeTruthy();
    expect(homeBtn.textContent).toBe('Hear echo');
    spoken.length = 0;
    homeBtn.click();
    expect(spoken.length).toBeGreaterThanOrEqual(1);
    expect(spoken[0]).toContain('Mina');

    // Start trail -> trial 0 shows .st-valley-echo-row + Hear echo button; trial 1 omits it
    host.querySelector('[data-st-action="start-trail"]').click();
    const trailRow = host.querySelector('.st-valley-echo-row');
    expect(trailRow).toBeTruthy();
    const trailBtn = trailRow.querySelector('[data-st-hear-valley-echo="cora_mina_pennant"]');
    expect(trailBtn).toBeTruthy();
    spoken.length = 0;
    trailBtn.click();
    expect(spoken.length).toBeGreaterThanOrEqual(1);

    // Advance to trial 1 -> echo row omitted
    const cur0 = ctrl.getCurrentRun().scenes[0].trials[0];
    const right0 = [...host.querySelectorAll('[data-st-choice]')].find((b) => b.getAttribute('data-st-choice') === cur0.target) || host.querySelector('[data-st-choice]');
    right0.click();
    host.querySelector('[data-st-action="next-trial"]').click();
    expect(host.querySelector('.st-valley-echo-row')).toBeNull();

    // M15 invariant: zero speechSynthesis tokens
    const src = fs.readFileSync(path.join(ROOT, 'packets_story_trail.js'), 'utf8');
    expect(src).not.toMatch(/speechSynthesis/);
  });
});

describe('Story Trail Wave 7 — Leg 2 (Enriched Word Help Deep Panel & Opt-In Calm Breath Transition)', () => {
  it('renders Enriched Word Help Deep Panel (morph parts, cognate chip, mouth cue) in Listening Room and Storybooks', () => {
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });
    const { window } = dom;
    const doc = window.document;
    const host = doc.getElementById('host');
    const spoken = [];
    trailEngine.mountStoryTrail(host, {
      offlineStudent: true,
      speakFallback: (t, done) => {
        spoken.push(String(t || ''));
        if (typeof done === 'function') done();
        return true;
      },
      initialConfig: {
        subject: 'phonics',
        words: ['ship', 'chip', 'chin', 'shin'],
        homeLang: 'es',
        listening: 'read-all',
        customPassage: {
          title: 'Pond Habitat Check',
          text: 'The unhappy frog sat near the habitat by the green ship.',
          question: 'Where did the frog sit?',
          answer: 'Near the habitat.',
          scene: 'pond',
        },
        seed: 'w7-word-deep',
      },
    });

    // 1. Listening Room (read1): Word Help shows Deep Panel with Mouth Cue + Hear mouth tip
    host.querySelector('[data-st-action="listen-library"]').click();
    let dlg = doc.querySelector('dialog[open]');
    const r1 = dlg.querySelector('[data-st-listen-card="read1"]');
    if (r1) r1.click();
    dlg.querySelector('[data-st-practice="word-help"]').click();
    const r1WordBtns = [...dlg.querySelectorAll('.st-word-help-line button')];
    const r1Target = r1WordBtns.find((b) => trailEngine.lookupArticulationCue(b.textContent));
    expect(r1Target).toBeTruthy();
    r1Target.click();
    const r1Deep = dlg.querySelector('[data-st-word-deep="1"]');
    expect(r1Deep).toBeTruthy();
    const r1MouthBtn = r1Deep.querySelector('[data-st-hear-mouth]');
    expect(r1MouthBtn).toBeTruthy();
    spoken.length = 0;
    r1MouthBtn.click();
    expect(spoken.length).toBeGreaterThanOrEqual(1);

    // 2. Custom passage inside Listening Room: verifies morphology ("unhappy"), ES cognate ("habitat"), and mouth cue ("ship") with zero duplicates
    const customCard = dlg.querySelector('[data-st-listen-card="custom-read"]');
    if (customCard) {
      customCard.click();
      const whBtn = dlg.querySelector('[data-st-practice="word-help"]');
      if (whBtn.getAttribute('aria-pressed') !== 'true') whBtn.click();
      const cBtns = [...dlg.querySelectorAll('.st-word-help-line button')];
      const unhappyBtn = cBtns.find((b) => b.textContent.toLowerCase() === 'unhappy');
      const habitatBtn = cBtns.find((b) => b.textContent.toLowerCase() === 'habitat');
      const shipBtn = cBtns.find((b) => b.textContent.toLowerCase() === 'ship');
      expect(unhappyBtn && habitatBtn && shipBtn).toBeTruthy();

      unhappyBtn.click();
      expect(dlg.querySelectorAll('[data-st-word-deep="1"]').length).toBe(1);
      expect(dlg.querySelector('[data-st-word-morph="1"]').textContent).toContain('un- + happy');

      habitatBtn.click();
      expect(dlg.querySelectorAll('[data-st-word-deep="1"]').length).toBe(1);
      const cogChip = dlg.querySelector('.st-word-cognate-chip[data-st-word-cognate="1"]');
      expect(cogChip).toBeTruthy();
      expect(cogChip.getAttribute('lang')).toBe('es');
      expect(cogChip.textContent).toContain('hábitat');

      shipBtn.click();
      expect(dlg.querySelectorAll('[data-st-word-deep="1"]').length).toBe(1);
      expect(dlg.querySelector('[data-st-word-deep="1"] [data-st-mouth-cue="sh"]')).toBeTruthy();
    }
    dlg.querySelector('[data-st-practice="close"]').click();

    // 3. Storybooks: Word Help renders Deep Panel with Mouth Cue
    host.querySelector('[data-st-action="bookshelf"]').click();
    dlg = doc.querySelector('dialog[open]');
    dlg.querySelector('[data-st-practice="open-book"]').click();
    dlg = doc.querySelector('dialog[open]');
    dlg.querySelector('[data-st-practice="word-help"]').click();
    const bookWordBtns = [...dlg.querySelectorAll('.st-word-help-line button')];
    const bookTarget = bookWordBtns.find((b) => trailEngine.lookupArticulationCue(b.textContent));
    expect(bookTarget).toBeTruthy();
    bookTarget.click();
    expect(dlg.querySelector('[data-st-word-deep="1"] .st-mouth-cue')).toBeTruthy();
  });

  it('offers an opt-in 1-tap Calm Breath transition on trail interludes with paced and reduced-motion manual modes', () => {
    vi.useFakeTimers();
    try {
      const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
        url: 'http://localhost/packets-story-trail.html',
      });
      const { window } = dom;
      const doc = window.document;
      const host = doc.getElementById('host');
      const spoken = [];
      const ctrl = trailEngine.mountStoryTrail(host, {
        offlineStudent: true,
        speakFallback: (t, done) => {
          spoken.push(String(t || ''));
          if (typeof done === 'function') done();
          return true;
        },
        initialConfig: {
          subject: 'phonics',
          words: ['ship', 'chip', 'chin', 'shin'],
          stop1: 'brook',
          stop2: 'crates',
          stop3: 'lantern',
          seed: 'w7-breath-1',
        },
      });
      ctrl.setUdlPrefs({ reducedMotion: false, calm: false, sound: true });

      // Complete Stop 1 to arrive at Stop 2 interlude
      host.querySelector('[data-st-action="start-trail"]').click();
      let ti = 0;
      for (let g = 0; g < 30; g++) {
        if (host.querySelector('[data-st-interlude="1"]')) break;
        const next = host.querySelector('[data-st-action="next-trial"]');
        if (next) { next.click(); ti += 1; continue; }
        const cur = ctrl.getCurrentRun().scenes[0].trials[ti];
        const right = [...host.querySelectorAll('[data-st-choice]')].find((b) => cur && b.getAttribute('data-st-choice') === cur.target) || host.querySelector('[data-st-choice]');
        right.click();
      }
      expect(host.querySelector('[data-st-interlude="1"]')).toBeTruthy();

      // Primary Continue button is NEVER blocked
      const enterBtn = host.querySelector('[data-st-action="enter-stop"]');
      expect(enterBtn && !enterBtn.disabled).toBe(true);

      const breathBtn = host.querySelector('[data-st-calm-breath="1"]');
      const stepsWrap = host.querySelector('[data-st-breath-steps="1"]');
      expect(breathBtn).toBeTruthy();
      expect(stepsWrap.hidden).toBe(true);

      // Tap once -> activates Breathe in, speaks cue, and gently advances to Hold -> Out
      spoken.length = 0;
      breathBtn.click();
      expect(stepsWrap.hidden).toBe(false);
      expect(host.querySelector('[data-st-breath-phase="in"]').getAttribute('data-st-breath-active')).toBe('1');
      expect(host.querySelector('[data-st-breath-status="1"]').textContent).toBe('Breathe in slowly.');
      expect(spoken.some((s) => s.includes('Breathe in'))).toBe(true);

      vi.advanceTimersByTime(2600);
      expect(host.querySelector('[data-st-breath-phase="hold"]').getAttribute('data-st-breath-active')).toBe('1');
      expect(host.querySelector('[data-st-breath-status="1"]').textContent).toBe('Hold gently.');

      vi.advanceTimersByTime(2600);
      expect(host.querySelector('[data-st-breath-phase="out"]').getAttribute('data-st-breath-active')).toBe('1');
      expect(host.querySelector('[data-st-breath-status="1"]').textContent).toBe('Breathe out slowly.');

      // Reduced-motion mode uses static manual stepping (zero timer auto-advance)
      ctrl.setUdlPrefs({ reducedMotion: true });
      breathBtn.click(); // restarts at phase 0 ("in")
      expect(host.querySelector('[data-st-breath-phase="in"]').getAttribute('data-st-breath-active')).toBe('1');
      vi.advanceTimersByTime(6000);
      expect(host.querySelector('[data-st-breath-phase="in"]').getAttribute('data-st-breath-active')).toBe('1');
      breathBtn.click(); // manual advance to "hold"
      expect(host.querySelector('[data-st-breath-phase="hold"]').getAttribute('data-st-breath-active')).toBe('1');

      // Continue to Stop 2 and destroy cleanly
      enterBtn.click();
      expect(host.querySelector('[data-st-interlude="1"]')).toBeNull();
      ctrl.destroy();
      vi.advanceTimersByTime(6000);

      // M15 & M98 invariants
      const src = fs.readFileSync(path.join(ROOT, 'packets_story_trail.js'), 'utf8');
      expect(src).not.toMatch(/speechSynthesis/);
      expect((src.match(/__stDefaultAudioRate\)\s*\|\|\s*1\);/g) || []).length).toBeGreaterThanOrEqual(3);
    } finally {
      vi.useRealTimers();
    }
  });
});

describe('Story Trail Wave 7 — Phase 2 (38 Gemini Aoede Breath & Living Valley Clips, CSS Sync & Standalone Subsetting)', () => {
  it('bundles all 38 Wave 7 Gemini Aoede clips (3 breath:* + 35 valley:*) in companion pack (< 8 MiB) matching LIVING_VALLEY_AUDIO_LINES 100%', () => {
    const audioRe = /^data:audio\/(?:mpeg|mp3);base64,[A-Za-z0-9+/=]+$/i;
    const companionPath = path.join(ROOT, 'packets_story_trail_companion.js');
    expect(fs.statSync(companionPath).size).toBeLessThan(8 * 1024 * 1024);

    const kokoroBank = require(path.join(ROOT, 'packets_story_trail_kokoro_bank.js'));
    const companionPack = require(companionPath);
    const wave7Src = require(path.join(ROOT, 'dev-tools', 'story_trail_wave7_cues_en.json'));

    expect(Object.keys(wave7Src.clips)).toHaveLength(38);
    // 74 companion/weather/tips + 32 biome notes + 24 Wave 6 + 38 Wave 7 + 30 Wave 14 = 198
    expect(Object.keys(companionPack.companion || {})).toHaveLength(198);
    expect(Object.keys(kokoroBank.companion || {})).toHaveLength(198);

    ['breath:in', 'breath:hold', 'breath:out'].forEach((k) => {
      expect(kokoroBank.companion[k], 'missing breath clip ' + k).toMatch(audioRe);
    });
    const valleyKeys = Object.keys(trailEngine.LIVING_VALLEY_AUDIO_LINES || {});
    expect(valleyKeys).toHaveLength(35);
    valleyKeys.forEach((vk) => {
      expect(kokoroBank.companion['valley:' + vk], 'missing valley clip valley:' + vk).toMatch(audioRe);
    });
  });

  it('plays pre-recorded Aoede clips for Hear echo & Calm Breath, and subsets active breath/valley clips in standalone HTML with synced Wave 7 CSS', () => {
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

    // Seed cottage with a completed branch and placed keepsake so Cottage Home shows Living Valley echo
    window.localStorage.setItem(trailEngine.STORE_KEY, JSON.stringify({
      day: 3,
      companion: 'pip',
      branchHistory: ['gold-pennant'],
      placed: { 'porch-step': { itemId: 'porch-lantern', zone: 'porch-step', day: 2, words: ['ship'] } },
    }));

    const host = window.document.getElementById('host');
    const ctrl = trailEngine.mountStoryTrail(host, {
      initialConfig: {
        subject: 'phonics',
        story: 'cora',
        words: ['ship', 'chip', 'chin', 'shin'],
        stop1: 'brook',
        stop2: 'crates',
        stop3: 'lantern',
        seed: 'w7-audio-live',
      },
    });
    ctrl.setUdlPrefs({ reducedMotion: true, sound: true });

    // 1. Cottage Home Hear echo button plays exact pre-recorded valley:<key> Aoede clip
    const echoBtn = host.querySelector('[data-st-hear-valley-echo]');
    expect(echoBtn).toBeTruthy();
    const echoKey = echoBtn.getAttribute('data-st-hear-valley-echo');
    expect(echoKey).toBe('cora_mina_pennant');
    played.length = 0;
    echoBtn.click();
    expect(played[played.length - 1]).toBe(kokoroBank.companion['valley:' + echoKey]);

    // 2. Complete Stop 1 -> Interlude Calm Breath plays breath:in -> breath:hold -> breath:out
    host.querySelector('[data-st-action="start-trail"]').click();
    let ti = 0;
    for (let g = 0; g < 30; g++) {
      if (host.querySelector('[data-st-interlude="1"]')) break;
      const next = host.querySelector('[data-st-action="next-trial"]');
      if (next) { next.click(); ti += 1; continue; }
      const cur = ctrl.getCurrentRun().scenes[0].trials[ti];
      const right = [...host.querySelectorAll('[data-st-choice]')].find((b) => cur && b.getAttribute('data-st-choice') === cur.target) || host.querySelector('[data-st-choice]');
      right.click();
    }
    const breathBtn = host.querySelector('[data-st-calm-breath="1"]');
    expect(breathBtn).toBeTruthy();
    ['breath:in', 'breath:hold', 'breath:out'].forEach((bk) => {
      played.length = 0;
      breathBtn.click();
      expect(played[played.length - 1]).toBe(kokoroBank.companion[bk]);
    });

    // 3. Standalone offline HTML embeds 3 breath:* + ONLY active visitor valley:* clips + synced Wave 7 CSS
    const standalone = trailEngine.buildStandaloneStoryTrailHtml({
      subject: 'phonics',
      story: 'cora',
      words: 'ship, chip, chin, shin',
      seed: 'w7-sa-audio',
    });
    expect(/speechSynthesis|SpeechSynthesisUtterance/.test(standalone)).toBe(false);
    expect(standalone).toContain('.st-word-deep-panel');
    expect(standalone).toContain('.st-calm-breath');
    expect(standalone).toContain('.st-valley-echo-row');

    const m = standalone.match(/window\.AlloPacketStoryTrailVoices=(\{.*?\});/);
    expect(m).toBeTruthy();
    const emb = JSON.parse(m[1]);
    ['breath:in', 'breath:hold', 'breath:out'].forEach((bk) => {
      expect(emb.companion[bk]).toBe(kokoroBank.companion[bk]);
    });
    expect(emb.companion['valley:cora_mina_pennant']).toBe(kokoroBank.companion['valley:cora_mina_pennant']);
    expect(emb.companion['valley:cora_mina_whistle']).toBe(kokoroBank.companion['valley:cora_mina_whistle']);
    expect(emb.companion['valley:cora_bram_bell']).toBe(kokoroBank.companion['valley:cora_bram_bell']);
    expect(emb.companion['valley:oren_linden']).toBeUndefined();
    expect(emb.companion['valley:item_brass_lamp']).toBeUndefined();
    const embeddedValleyCount = Object.keys(emb.companion).filter((k) => k.startsWith('valley:')).length;
    expect(embeddedValleyCount).toBe(3);

    ctrl.destroy();
  });
});
