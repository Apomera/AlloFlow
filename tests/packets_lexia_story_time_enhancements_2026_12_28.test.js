import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { JSDOM } from 'jsdom';

const ROOT = path.resolve(__dirname, '..');

function loadWindowScript(win, file) {
  win.eval(fs.readFileSync(path.join(ROOT, file), 'utf8'));
}

describe('Round 17 Lexia / Story Time / Vertex AI Gemini TTS Enhancements', () => {
  it('1. packets_pathway_speech.js supports pre-baked Vertex AI narration bank + synchronized word timeline + onboundary', () => {
    const dom = new JSDOM('<!doctype html><html><body><div id="pw-speech-controls"><span id="pw-speech-status"></span></div></body></html>', {
      runScripts: 'dangerously',
      url: 'https://example.test/packets-pathway.html',
    });
    const win = dom.window;
    const audioPlayed = [];
    win.Audio = class FakeAudio {
      constructor(src) {
        this.src = src;
        this.currentTime = 0;
        this.duration = 2.0;
        this.paused = false;
        this.playbackRate = 1;
        audioPlayed.push(this);
      }
      play() {
        if (typeof this.onplaying === 'function') this.onplaying();
        return Promise.resolve();
      }
      pause() { this.paused = true; }
    };
    win.AlloPathwayNarrationAudio = {
      model: 'gemini-3.8-flash-tts',
      clips: {
        'Find the sum of 6 and 4.': {
          src: 'data:audio/mpeg;base64,SUQz',
          marks: [0, 220, 450, 700, 950, 1200, 1450],
        },
      },
    };
    loadWindowScript(win, 'packets_pathway_speech.js');

    const api = win.AlloPathwaySpeech;
    expect(typeof api.lookupNarrationClip).toBe('function');
    expect(typeof api.computeWordTimeline).toBe('function');
    const timeline = api.computeWordTimeline('Find the sum of 6 and 4.');
    expect(timeline.length).toBe(7);
    expect(api.wordIndexForProgress(timeline, 0.05)).toBe(0);
    expect(api.wordIndexForProgress(timeline, 0.99)).toBe(6);
    expect(api.wordIndexForChar(timeline, 9)).toBe(2);

    const speech = api.create('pw', { useHeart: () => false, setHeart: () => {}, stop: () => {}, preview: () => {} });
    const seenWords = [];
    let finished = false;
    const started = speech.speak('Find the sum of 6 and 4.', 0.95, () => { finished = true; }, () => {}, {
      onWordIndex: (idx) => seenWords.push(idx),
    });
    expect(started).toBe(true);
    expect(audioPlayed.length).toBe(1);
    expect(audioPlayed[0].src).toBe('data:audio/mpeg;base64,SUQz');
    expect(seenWords[0]).toBe(0);
    audioPlayed[0].onended();
    expect(finished).toBe(true);
    speech.cancel();
    dom.window.close();
  });

  it('2. packets_pathway_passage.js splits passage sentences into tap-to-hear word buttons with karaoke highlighting', () => {
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      runScripts: 'dangerously',
      url: 'https://example.test/packets-pathway.html',
    });
    const win = dom.window;
    loadWindowScript(win, 'packets_pathway_speech.js');
    loadWindowScript(win, 'packets_pathway_passage.js');

    const host = win.document.getElementById('host');
    const tappedWords = [];
    let spokenCallbacks = null;
    const item = {
      passage: {
        id: 'demo_passage',
        title: 'Cooler City Blocks',
        paragraphs: [['Summer shade lowers sidewalk heat.', 'Planted trees help every block.']],
        evidenceParagraph: 0,
        evidenceSentence: 0,
      },
    };
    const branch = { phase: 'standard', markedParagraph: 0, listenRequested: false };
    win.AlloPathwayPassage.mount(host, item, branch, {
      el: (tag, cls, txt) => {
        const n = win.document.createElement(tag);
        if (cls) n.className = cls;
        if (txt != null) n.textContent = txt;
        return n;
      },
      stop: () => {},
      slow: false,
      playWord: (word, done) => { tappedWords.push(word); done(); },
      speech: {
        cancel: () => {},
        speak: (text, rate, finished, failed, opts) => {
          spokenCallbacks = { text, finished, opts };
          if (opts && opts.onWordIndex) opts.onWordIndex(2);
          return true;
        },
      },
    });

    const wordButtons = host.querySelectorAll('.pw-passage-word');
    expect(wordButtons.length).toBe(10);
    expect(wordButtons[1].getAttribute('data-pw-word')).toBe('shade');
    wordButtons[1].click();
    expect(tappedWords).toEqual(['shade']);
    expect(branch.listenRequested).toBe(true);

    const readBtn = host.querySelector('[data-passage-action="play"]');
    expect(readBtn).toBeTruthy();
    readBtn.click();
    return new Promise((resolve) => setTimeout(resolve, 25)).then(() => {
      expect(spokenCallbacks).toBeTruthy();
      expect(spokenCallbacks.text).toBe('Summer shade lowers sidewalk heat.');
      const lit = host.querySelector('.pw-passage-word.is-speaking-word');
      expect(lit).toBeTruthy();
      expect(lit.getAttribute('data-pw-word')).toBe('lowers');
      win.AlloPathwayPassage.stop();
      dom.window.close();
    });
  });

  it('3. packets_math_pathway_engine.js schedules spaced-repetition spiral reviews and prioritizes repair items', () => {
    const mathBank = require(path.join(ROOT, 'packets_math_pathway_bank.js'));
    const mathEngine = require(path.join(ROOT, 'packets_math_pathway_engine.js'));
    const profile = mathEngine.createProfile({ learnerCode: 'Fox7', startStep: 2 });
    const ms1 = mathBank.getMilestone(1);
    const ms2 = mathBank.getMilestone(2);
    const t0 = Date.UTC(2026, 11, 1, 12, 0, 0);

    // Independent pass on Step 1 schedules 7-day spaced review
    const bs1 = mathEngine.createBranchState(ms1.items[0], 1);
    mathEngine.evaluateAttempt(profile, bs1, ms1.items[0], true, { now: t0 });
    expect(profile.skillRetention.s1).toBeTruthy();
    expect(profile.skillRetention.s1.needsRepair).toBe(false);
    expect(mathEngine.getDueReviews(profile, t0 + 3 * 86400000).length).toBe(0);
    expect(mathEngine.getDueReviews(profile, t0 + 8 * 86400000).length).toBe(1);

    // Miss on Step 2 schedules next-day repair (prioritized ahead of ordinary spaced review)
    const bs2 = mathEngine.createBranchState(ms2.items[0], 2);
    mathEngine.evaluateAttempt(profile, bs2, ms2.items[0], false, { now: t0 });
    const due = mathEngine.getDueReviews(profile, t0 + 8 * 86400000);
    expect(due.length).toBe(2);
    expect(due[0].key).toBe('s2');
    expect(due[0].needsRepair).toBe(true);

    // pickNextItem with includeSpiral surfaces the due spiral review item
    const pick = mathEngine.pickNextItem(profile, { step: 3, includeSpiral: true, now: t0 + 8 * 86400000 });
    expect(pick.isSpiralReview).toBe(true);
    expect(pick.step).toBe(2);
    expect(pick.reviewReason).toBe('repair');

    // Round-trip backpack preserves skillRetention cleanly
    const exported = mathEngine.exportBackpack(profile);
    const restored = mathEngine.importBackpack(exported);
    expect(restored.skillRetention.s1.stage).toBe(0);
    expect(restored.skillRetention.s2.needsRepair).toBe(true);
  });

  it('4. packets_story_trail.js renders SVG stop icons in Trail Map Ribbon and preserves weeklyLog activeSeconds', () => {
    const dom = new JSDOM('<!doctype html><html><body><div id="st-host"></div></body></html>', {
      runScripts: 'dangerously',
      url: 'https://example.test/packets-story-trail.html',
    });
    const win = dom.window;
    loadWindowScript(win, 'packets_story_trail.js');
    const api = win.AlloPacketStoryTrail;
    expect(api).toBeTruthy();

    const todayKey = (() => {
      const d = new Date();
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    })();
    win.localStorage.setItem('alloflow-story-trail-cottage/1', JSON.stringify({
      day: 3,
      unlockedIds: ['rug'],
      completedStories: ['book:bram'],
      activeSeconds: 420,
      weeklyLog: { [todayKey]: 420 },
    }));
    const mounted = api.mountStoryTrail(win.document.getElementById('st-host'), {
      initialConfig: { subject: 'phonics', words: ['ship', 'chip', 'shop', 'chop'] },
    });
    expect(mounted).toBeTruthy();
    const startBtn = win.document.querySelector('[data-st-action="start-trail"], [data-st-action="resume-trail"]');
    expect(startBtn).toBeTruthy();
    startBtn.click();
    const icons = win.document.querySelectorAll('.st-map-stop-icon');
    expect(icons.length).toBeGreaterThanOrEqual(4);
    expect(icons[0].tagName.toLowerCase()).toBe('svg');
    expect(icons[0].getAttribute('aria-hidden')).toBe('true');

    const stored = JSON.parse(win.localStorage.getItem('alloflow-story-trail-cottage/1'));
    expect(stored.activeSeconds).toBe(420);
    expect(stored.weeklyLog[todayKey]).toBe(420);
    dom.window.close();
  });

  it('5. packets-my-progress.js reads unified on-device snapshots across Reading, Math, and Story Trail with combined weekly minutes', () => {
    const myProg = require(path.join(ROOT, 'packets-my-progress.js'));
    const now = new Date(2026, 11, 28, 12, 0, 0);
    const dayStr = '2026-12-28';
    const fakeStore = {
      'alloflow-packets-pathway/1': JSON.stringify({
        kind: 'alloflow-reading-pathway-backpack',
        learnerCode: 'BlueOwl',
        currentStep: 5,
        activeSeconds: 900,
        weeklyLog: { [dayStr]: 600 },
        milestones: { 1: { mastered: true }, 2: { mastered: true } },
        skillRetention: { s1: { nextReviewAt: now.getTime() - 1000 } },
        needsTeacherQueue: [],
      }),
      'alloflow-math-pathway/1': JSON.stringify({
        kind: 'alloflow-math-pathway-backpack',
        learnerCode: 'BlueOwl',
        currentStep: 4,
        activeSeconds: 600,
        weeklyLog: { [dayStr]: 480 },
        milestones: { 1: { mastered: true } },
        skillRetention: { s2: { nextReviewAt: now.getTime() - 1000 } },
        needsTeacherQueue: [{ step: 4, resolved: false }],
      }),
      'alloflow-story-trail-cottage/1': JSON.stringify({
        day: 4,
        unlockedIds: ['lantern', 'rug'],
        completedStories: ['book:harbor'],
        activeSeconds: 420,
        weeklyLog: { [dayStr]: 360 },
      }),
    };
    const storage = { getItem: (k) => (Object.prototype.hasOwnProperty.call(fakeStore, k) ? fakeStore[k] : null) };
    const snap = myProg.readDevicePathwaySnapshots(storage, { now, weeklyGoalMin: 45 });
    expect(snap.hasAnySaved).toBe(true);
    expect(snap.reading.currentStep).toBe(5);
    expect(snap.reading.masteredCount).toBe(2);
    expect(snap.reading.dueReviewCount).toBe(1);
    expect(snap.math.currentStep).toBe(4);
    expect(snap.math.dueReviewCount).toBe(1);
    expect(snap.math.needsTeacherCount).toBe(1);
    expect(snap.story.day).toBe(4);
    expect(snap.story.keepsakesCount).toBe(2);
    expect(snap.story.storiesCount).toBe(1);
    // 10 min reading + 8 min math + 6 min story = 24 min combined
    expect(snap.combinedWeeklyMinutes).toBe(24);
    expect(snap.goalPct).toBe(53);
    expect(snap.goalMet).toBe(false);
  });

  it('6. Struggle -> Group -> Teach wiring is present in packets-results.js, packets-pathway.js, and packets-math-pathway.js', () => {
    const resSrc = fs.readFileSync(path.join(ROOT, 'packets-results.js'), 'utf8');
    const pwSrc = fs.readFileSync(path.join(ROOT, 'packets-pathway.js'), 'utf8');
    const mpwSrc = fs.readFileSync(path.join(ROOT, 'packets-math-pathway.js'), 'utf8');

    expect(resSrc).toContain('data-return-lesson-block');
    expect(resSrc).toContain('data-pathway-struggle-groups');
    expect(resSrc).toContain('data-cluster-lesson-block');
    expect(resSrc).toContain('data-cluster-skill-builder');

    expect(pwSrc).toContain('data-alert-lesson-block');
    expect(pwSrc).toContain('pw-print-all-builders');

    expect(mpwSrc).toContain('data-mpw-alert-lesson-block');
    expect(mpwSrc).toContain('data-mpw-alert-builder');
    expect(mpwSrc).toContain('mpw-spiral-btn');
  });

  it('7. dev-tools/upgrade_pathway_story_vertex_tts.cjs verifies 100% Vertex AI Gemini coverage for Mini-Books & Math prompts and reuses authoritative bank words', () => {
    const cli = require(path.join(ROOT, 'dev-tools', 'upgrade_pathway_story_vertex_tts.cjs'));
    const report = cli.auditAll(ROOT);
    expect(report.model).toBe('gemini-3.8-flash-tts');
    expect(report.summary.bankWordsIndexed).toBeGreaterThan(20000);
    expect(report.summary.miniBookPagesPendingVertex).toBe(0);
    expect(report.summary.miniBookWordsReusedFromBank).toBeGreaterThan(400);
    expect(report.summary.existingPathwayNarrationClips).toBeGreaterThanOrEqual(290);
    expect(cli.mathTextToSpeech('3/4 + 1/4 = 1')).toBe('3 fourths plus 1 fourth equals 1');
    const marks = cli.estimateWordMarksMs('Sam sits in the sun.', 1500);
    expect(marks.length).toBe(5);
    expect(marks[0]).toBe(0);
    expect(marks[4]).toBeGreaterThan(marks[2]);
  });

  it('8. packets.html & packets-page.js provide front-door Quick-Find, Pathway guide choices, Clear filters, and All tools search', () => {
    const html = fs.readFileSync(path.join(ROOT, 'packets.html'), 'utf8');
    const dom = new JSDOM(html, { runScripts: 'outside-only', url: 'https://packets.test/packets.html' });
    dom.window.eval(fs.readFileSync(path.join(ROOT, 'packets-page.js'), 'utf8'));
    const doc = dom.window.document;

    // Front-door quick-find works on #start
    const qfInp = doc.getElementById('home-quick-find-input');
    expect(qfInp).toBeTruthy();
    qfInp.value = 'math pathway';
    qfInp.dispatchEvent(new dom.window.Event('input'));
    const matches = doc.querySelectorAll('.home-quick-find-link');
    expect(matches.length).toBeGreaterThanOrEqual(1);
    expect(matches[0].getAttribute('href')).toBe('packets-math-pathway.html');

    // Escape clears quick-find
    qfInp.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(qfInp.value).toBe('');
    expect(doc.querySelectorAll('.home-quick-find-link').length).toBe(0);

    // Student door includes structured primary & more rows + Story Trail
    expect(doc.querySelector('.student-door-primary a[href="packets-story-trail.html"]')).toBeTruthy();
    expect(doc.querySelector('.student-door-more')).toBeTruthy();

    // Guided choices include Guided Reading Pathway, Story Trail, and Guided Math Pathway
    dom.window.location.hash = '#reading';
    dom.window.dispatchEvent(new dom.window.HashChangeEvent('hashchange'));
    const readingHrefs = Array.from(doc.querySelectorAll('.guide-next a')).map((a) => a.getAttribute('href'));
    expect(readingHrefs.some((h) => h.includes('packets-pathway.html'))).toBe(true);
    expect(readingHrefs.some((h) => h.includes('packets-story-trail.html'))).toBe(true);

    dom.window.location.hash = '#math-practice';
    dom.window.dispatchEvent(new dom.window.HashChangeEvent('hashchange'));
    const mathHrefs = Array.from(doc.querySelectorAll('.guide-next a')).map((a) => a.getAttribute('href'));
    expect(mathHrefs.some((h) => h.includes('packets-math-pathway.html'))).toBe(true);

    // All tools dropdown menu includes live filter input on a maker page
    const mkDom = new JSDOM(fs.readFileSync(path.join(ROOT, 'packets-my-progress.html'), 'utf8'), {
      runScripts: 'outside-only',
      url: 'https://packets.test/packets-my-progress.html',
    });
    mkDom.window.eval(fs.readFileSync(path.join(ROOT, 'packets-page.js'), 'utf8'));
    const menuSearch = mkDom.window.document.querySelector('.top-menu-search');
    expect(menuSearch).toBeTruthy();
    menuSearch.value = 'aac';
    menuSearch.dispatchEvent(new mkDom.window.Event('input'));
    const visibleLinks = Array.from(mkDom.window.document.querySelectorAll('details.top-menu nav a')).filter((a) => !a.hidden);
    expect(visibleLinks.length).toBe(1);
    expect(visibleLinks[0].getAttribute('href')).toBe('packets-aac.html');

    mkDom.window.close();
    dom.window.close();
  });

  it('9. Unified UDL Reading Comfort bar persists across student pathways, supports reset, and never writes before user opt-in', () => {
    const html = fs.readFileSync(path.join(ROOT, 'packets-my-progress.html'), 'utf8');
    const dom = new JSDOM(html, { runScripts: 'outside-only', url: 'https://packets.test/packets-my-progress.html' });
    dom.window.eval(fs.readFileSync(path.join(ROOT, 'packets-page.js'), 'utf8'));
    const doc = dom.window.document;

    // Must NOT write to localStorage before explicit user toggle
    expect(dom.window.localStorage.getItem('alloflow-packets-udl/1')).toBeNull();
    expect(doc.getElementById('udl-comfort-bar')).toBeTruthy();

    const spacingBtn = doc.querySelector('[data-udl-toggle="spacing"]');
    const warmBtn = doc.querySelector('[data-udl-toggle="warm"]');
    const hcBtn = doc.querySelector('[data-udl-toggle="hc"]');
    const resetBtn = doc.querySelector('[data-udl-reset="1"]');
    expect(spacingBtn && warmBtn && hcBtn && resetBtn).toBeTruthy();

    spacingBtn.click();
    warmBtn.click();
    expect(doc.documentElement.getAttribute('data-udl-spacing')).toBe('1');
    expect(doc.documentElement.getAttribute('data-udl-warm')).toBe('1');
    expect(JSON.parse(dom.window.localStorage.getItem('alloflow-packets-udl/1'))).toMatchObject({ spacing: true, warm: true, hc: false });

    // Toggling High Contrast disables Warm Paper cleanly
    hcBtn.click();
    expect(doc.documentElement.getAttribute('data-udl-hc')).toBe('1');
    expect(doc.documentElement.getAttribute('data-udl-warm')).toBeNull();

    // Reset clears both DOM attributes and localStorage
    resetBtn.click();
    expect(doc.documentElement.getAttribute('data-udl-spacing')).toBeNull();
    expect(doc.documentElement.getAttribute('data-udl-hc')).toBeNull();
    expect(dom.window.localStorage.getItem('alloflow-packets-udl/1')).toBeNull();
    dom.window.close();
  });

  it('10. packets.html Quick-Find supports / shortcut and ArrowDown/ArrowUp keyboard navigation, and packets-reading-plan.js links to Lesson Block & Story Trail', () => {
    const dom = new JSDOM(fs.readFileSync(path.join(ROOT, 'packets.html'), 'utf8'), {
      runScripts: 'outside-only',
      url: 'https://packets.test/packets.html',
    });
    dom.window.eval(fs.readFileSync(path.join(ROOT, 'packets-page.js'), 'utf8'));
    const doc = dom.window.document;
    const qfInp = doc.getElementById('home-quick-find-input');

    // Pressing '/' focuses the front-door quick-find input
    doc.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: '/', bubbles: true }));
    expect(doc.activeElement).toBe(qfInp);

    qfInp.value = 'reading';
    qfInp.dispatchEvent(new dom.window.Event('input'));
    const links = doc.querySelectorAll('.home-quick-find-link');
    expect(links.length).toBeGreaterThanOrEqual(2);
    expect(links[0].classList.contains('is-kb-active')).toBe(true);
    qfInp.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    expect(links[1].classList.contains('is-kb-active')).toBe(true);
    qfInp.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));
    expect(links[0].classList.contains('is-kb-active')).toBe(true);
    dom.window.close();

    const rpSrc = fs.readFileSync(path.join(ROOT, 'packets-reading-plan.js'), 'utf8');
    expect(rpSrc).toContain('data-rp-lesson-block');
    expect(rpSrc).toContain('packets-lesson-block.html#preset=');
    expect(rpSrc).toContain('data-rp-story-trail');
    expect(rpSrc).toContain('packets-story-trail.html#subject=');
  });

  it('11. Guided Math Pathway karaoke word highlighting, Open Bridge UDL comfort sync, and Packs Quick-Picks are wired cleanly', () => {
    // 1. packets-open.html mounts unified UDL comfort bar and packets-open.js injects UDL comfort CSS into opened packets
    const openDom = new JSDOM(fs.readFileSync(path.join(ROOT, 'packets-open.html'), 'utf8'), {
      runScripts: 'outside-only',
      url: 'https://packets.test/packets-open.html',
    });
    openDom.window.eval(fs.readFileSync(path.join(ROOT, 'packets-page.js'), 'utf8'));
    expect(openDom.window.document.getElementById('udl-comfort-bar')).toBeTruthy();
    expect(openDom.window.AlloPacketUdl).toBeTruthy();
    openDom.window.close();

    const openSrc = fs.readFileSync(path.join(ROOT, 'packets-open.js'), 'utf8');
    expect(openSrc).toContain('function withUdlComfort(');
    expect(openSrc).toContain('id="packet-udl-comfort"');

    // 2. packets-math-pathway.js has karaoke prompt tokenizer and clearPromptKaraoke
    const mpwSrc = fs.readFileSync(path.join(ROOT, 'packets-math-pathway.js'), 'utf8');
    expect(mpwSrc).toContain('function ensureKaraokeSpans(');
    expect(mpwSrc).toContain('mpw-prompt-word');
    expect(mpwSrc).toContain('data-mpw-speaking-word');
    expect(mpwSrc).toContain('data-mpw-capstone-read');

    // 3. packets-packs.js has Quick-Pick presets and ArrowDown focus jump
    const pkSrc = fs.readFileSync(path.join(ROOT, 'packets-packs.js'), 'utf8');
    expect(pkSrc).toContain('packs-quick-picks');
    expect(pkSrc).toContain('data-packs-quick-pick');
    expect(pkSrc).toContain("ev.key === 'ArrowDown'");
  });

  it('12. Math Gemini audio is split into 5 fast shards (< 6 MB each), forced-colors covers 100% of Packets CSS, and Class Kiosk / Math Routines / meta copy are updated', () => {
    const shardNames = ['common.js', 'steps_01_05.js', 'steps_06_10.js', 'steps_11_14.js', 'steps_15_18.js', 'steps_19_20.js'];
    const sb = {};
    for (const name of shardNames) {
      const full = path.join(ROOT, 'packets_math_pathway_audio', name);
      expect(fs.existsSync(full), `missing shard ${name}`).toBe(true);
      expect(fs.statSync(full).size, `shard ${name} under 6 MB`).toBeLessThan(6 * 1024 * 1024);
      new Function('window', 'module', fs.readFileSync(full, 'utf8')).call(sb, sb, undefined);
    }
    expect(Object.keys(sb.AlloPathwayNarrationAudio.clips).length).toBeGreaterThanOrEqual(331);
    expect(Object.keys(sb.AlloPathwayNarrationAudio.shards).sort()).toEqual([
      'common', 'steps_01_05', 'steps_06_10', 'steps_11_14', 'steps_15_18', 'steps_19_20',
    ]);

    // 100% of packets*.css files include forced-colors: active
    const cssFiles = fs.readdirSync(ROOT).filter((f) => /^packets.*\.css$/.test(f));
    const missingForced = cssFiles.filter((f) => !/forced-colors:\s*active/.test(fs.readFileSync(path.join(ROOT, f), 'utf8')));
    expect(missingForced).toEqual([]);

    // Stale 13-milestone copy removed from packets-math-pathway.html
    const mpHtml = fs.readFileSync(path.join(ROOT, 'packets-math-pathway.html'), 'utf8');
    expect(mpHtml).not.toMatch(/13 milestones/i);
    expect(mpHtml).toMatch(/\b(?:1[89]|2\d) milestones\b/);

    // Class-to-Kiosk handoff and Math Routines prebaked audio lookup present
    const classSrc = fs.readFileSync(path.join(ROOT, 'packets-class.js'), 'utf8');
    expect(classSrc).toContain('data-class-reading-kiosk');
    expect(classSrc).toContain('data-class-math-kiosk');
    const mrSrc = fs.readFileSync(path.join(ROOT, 'packets-math-routines.js'), 'utf8');
    expect(mrSrc).toContain('lookupPrebakedAudio');
    expect(mrSrc).toContain('AlloPathwayNarrationAudio');
  });

  it('13. Reading Comfort and My Learning Launchpad support English + all 22 bilingual home languages with RTL and zero pre-opt-in storage writes', () => {
    const bi = require(path.join(ROOT, 'packets_station_bilingual.js'));
    const expectedCodes = ['en', ...bi.listAllLanguages().map((l) => l.code)];
    expect(expectedCodes.length).toBe(23);

    const html = fs.readFileSync(path.join(ROOT, 'packets-my-progress.html'), 'utf8');
    const dom = new JSDOM(html, { url: 'http://localhost/packets-my-progress.html', runScripts: 'outside-only' });
    dom.window.eval(fs.readFileSync(path.join(ROOT, 'packets-page.js'), 'utf8'));
    dom.window.eval(fs.readFileSync(path.join(ROOT, 'packets-my-progress.js'), 'utf8'));
    dom.window.AlloPacketMyProgress.initPage(dom.window.document, dom.window);

    // Zero pre-opt-in localStorage writes
    expect(dom.window.localStorage.length).toBe(0);

    const udl = dom.window.AlloPacketUdl;
    const mp = dom.window.AlloPacketMyProgress;
    expect(udl.SUPPORTED_LANGS).toEqual(expectedCodes);
    expect(Object.keys(mp.LAUNCHPAD_I18N).sort()).toEqual([...expectedCodes].sort());

    for (const code of expectedCodes) {
      const pack = udl.getI18n(code);
      expect(pack.code).toBe(code);
      expect(pack.summary.length).toBeGreaterThan(2);
      expect(pack.large.length).toBeGreaterThan(2);
      expect(pack.reset.length).toBeGreaterThan(1);
      const lp = mp.getLaunchpadStrings(code);
      expect(lp.code).toBe(code);
      expect(lp.title.length).toBeGreaterThan(3);
      expect(lp.readTitle.length).toBeGreaterThan(3);
      expect(lp.mathTitle.length).toBeGreaterThan(3);
      expect(lp.storyTitle.length).toBeGreaterThan(3);
    }

    // Switching language via #udl-comfort-lang updates both Reading Comfort and My Learning Launchpad live (including RTL)
    const langSel = dom.window.document.getElementById('udl-comfort-lang');
    const bar = dom.window.document.getElementById('udl-comfort-bar');
    const launchpad = dom.window.document.getElementById('device-pathways-launchpad');
    expect(langSel).toBeTruthy();
    expect(bar.getAttribute('dir')).toBeNull();
    expect(launchpad.getAttribute('dir')).toBeNull();

    langSel.value = 'ar';
    langSel.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    expect(bar.getAttribute('dir')).toBe('rtl');
    expect(launchpad.getAttribute('dir')).toBe('rtl');
    expect(launchpad.getAttribute('data-launchpad-lang')).toBe('ar');
    expect(bar.querySelector('.udl-comfort-title').textContent).toBe(udl.getI18n('ar').summary);
    expect(launchpad.querySelector('#device-launchpad-title').textContent).toBe(mp.getLaunchpadStrings('ar').title);

    langSel.value = 'es';
    langSel.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    expect(bar.getAttribute('dir')).toBeNull();
    expect(launchpad.getAttribute('dir')).toBeNull();
    expect(launchpad.querySelector('#device-launchpad-title').textContent).toBe(mp.getLaunchpadStrings('es').title);

    // Reset restores English LTR and clears storage
    bar.querySelector('[data-udl-reset]').click();
    expect(udl.getLang()).toBe('en');
    expect(dom.window.localStorage.getItem(udl.STORAGE_KEY)).toBeNull();
    expect(launchpad.querySelector('#device-launchpad-title').textContent).toBe('My Learning Launchpad');
    dom.window.close();
  });

  it('14. UI/UX clarity refinements: active comfort count pill, bidirectional pathway toggle sync, Student Focus View accent, and clarified empty-guide', () => {
    // 1. Active count pill + bidirectional #pw-toggle-large / #pw-toggle-hc sync
    const pwHtml = fs.readFileSync(path.join(ROOT, 'packets-pathway.html'), 'utf8');
    expect(pwHtml).toContain('id="pw-enter-zen"');
    expect(pwHtml).toMatch(/pw-btn-focus[^>]*id="pw-enter-zen"/);
    const mpwHtml = fs.readFileSync(path.join(ROOT, 'packets-math-pathway.html'), 'utf8');
    expect(mpwHtml).toMatch(/pw-btn-focus[^>]*id="mpw-enter-zen"/);

    const dom = new JSDOM(pwHtml, { url: 'http://localhost/packets-pathway.html', runScripts: 'outside-only' });
    dom.window.eval(fs.readFileSync(path.join(ROOT, 'packets-page.js'), 'utf8'));
    const countPill = dom.window.document.querySelector('[data-udl-active-count]');
    expect(countPill.hidden).toBe(true);

    dom.window.AlloPacketUdl.setPref('large', true);
    dom.window.AlloPacketUdl.setPref('spacing', true);
    expect(countPill.hidden).toBe(false);
    expect(countPill.textContent).toBe('2');
    expect(dom.window.document.getElementById('pw-toggle-large').getAttribute('aria-pressed')).toBe('true');

    dom.window.AlloPacketUdl.setPref('hc', true);
    expect(countPill.textContent).toBe('3');
    expect(dom.window.document.getElementById('pw-toggle-hc').getAttribute('aria-pressed')).toBe('true');

    dom.window.AlloPacketUdl.reset();
    expect(countPill.hidden).toBe(true);
    expect(dom.window.document.getElementById('pw-toggle-large').getAttribute('aria-pressed')).toBe('false');
    expect(dom.window.document.getElementById('pw-toggle-hc').getAttribute('aria-pressed')).toBe('false');
    dom.window.close();

    // 2. packets-pathway.js and packets-math-pathway.js delegate large/hc/lang to AlloPacketUdl
    const pwJs = fs.readFileSync(path.join(ROOT, 'packets-pathway.js'), 'utf8');
    expect(pwJs).toContain("window.AlloPacketUdl.setPref('large'");
    expect(pwJs).toContain("window.AlloPacketUdl.setLang(profile.homeLanguage");
    const mpwJs = fs.readFileSync(path.join(ROOT, 'packets-math-pathway.js'), 'utf8');
    expect(mpwJs).toContain("window.AlloPacketUdl.setPref('large'");
    expect(mpwJs).toContain("window.AlloPacketUdl.setLang(profile.homeLanguage");

    // 3. De-duplicated #empty-guide retains all links and controls; .pw-bilingual-note uses semantic tokens
    const progHtml = fs.readFileSync(path.join(ROOT, 'packets-my-progress.html'), 'utf8');
    expect(progHtml).toContain('Middle or High School reading tracks');
    expect(progHtml).toContain('id="btn-start-placement"');
    const pwCss = fs.readFileSync(path.join(ROOT, 'packets-pathway.css'), 'utf8');
    expect(pwCss).toContain('.pw-btn-focus');
    expect(pwCss).toMatch(/\.pw-bilingual-note\s*\{[^}]*border-inline-start:/);
  });

  it('15. Pathway CSS includes dark/warm tokens for both pathways, headers group Student vs Teacher tools, and Story Trail syncs shared UDL', () => {
    const pwCss = fs.readFileSync(path.join(ROOT, 'packets-pathway.css'), 'utf8');
    expect(pwCss).toMatch(/@media screen and \(prefers-color-scheme:\s*dark\)/);
    expect(pwCss).toContain(':root[data-udl-warm="1"]');
    expect(pwCss).toContain('.pw-usage-group');
    expect(pwCss).toContain('.pw-usage-group-label');

    const pwHtml = fs.readFileSync(path.join(ROOT, 'packets-pathway.html'), 'utf8');
    expect(pwHtml).toContain('aria-label="Student tools"');
    expect(pwHtml).toContain('aria-label="Teacher tools"');
    const mpwHtml = fs.readFileSync(path.join(ROOT, 'packets-math-pathway.html'), 'utf8');
    expect(mpwHtml).toContain('aria-label="Student tools"');
    expect(mpwHtml).toContain('aria-label="Teacher tools"');

    const stPageJs = fs.readFileSync(path.join(ROOT, 'packets-story-trail.js'), 'utf8');
    expect(stPageJs).toContain("var SHARED_UDL_KEY = 'alloflow-packets-udl/1'");
    expect(stPageJs).toContain('function syncSharedPacketUdl(');
    expect(stPageJs).toContain('applySharedUdlAttrs');
  });

  it('16. packets-open.html/js supports live 22-language front-door localization, RTL direction, and in-modal Reading Comfort controls', () => {
    const openHtml = fs.readFileSync(path.join(ROOT, 'packets-open.html'), 'utf8');
    const openJs = fs.readFileSync(path.join(ROOT, 'packets-open.js'), 'utf8');
    expect(openJs).toContain('function mountRunComfortControls(');
    expect(openJs).toContain('function notifyOpenFrameUdl(');
    expect(openJs).toContain("type: 'alloflow-udl-comfort'");

    const dom = new JSDOM(openHtml, { url: 'http://localhost/packets-open.html', runScripts: 'outside-only' });
    dom.window.AlloPacketVerify = { readParts: () => null };
    dom.window.eval(fs.readFileSync(path.join(ROOT, 'packets-page.js'), 'utf8'));
    dom.window.eval(openJs);

    // Zero pre-opt-in localStorage writes
    expect(dom.window.localStorage.length).toBe(0);

    // In-modal Reading Comfort menu mounted inside #run .run-bar
    expect(dom.window.document.getElementById('run-comfort')).toBeTruthy();
    expect(dom.window.document.querySelector('[data-run-udl="warm"]')).toBeTruthy();

    // Switching language to Arabic updates student drop-zone copy and sets dir="rtl"
    const langSel = dom.window.document.getElementById('udl-comfort-lang');
    langSel.value = 'ar';
    langSel.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    expect(dom.window.document.getElementById('pick').getAttribute('dir')).toBe('rtl');
    expect(dom.window.document.getElementById('pick-title').textContent).toBe('اختر الملف');
    expect(dom.window.document.getElementById('choose').textContent).toBe('اختر ملفًا');

    // Toggling in-modal warm paper updates shared AlloPacketUdl state
    dom.window.document.querySelector('[data-run-udl="warm"]').click();
    expect(dom.window.AlloPacketUdl.getPrefs().warm).toBe(true);
    expect(dom.window.document.documentElement.getAttribute('data-udl-warm')).toBe('1');
    expect(dom.window.document.getElementById('run-comfort-apply')).toBeTruthy();
    dom.window.close();
  });

  it('17. Student Focus View (#pw-zen-tools / #mpw-zen-tools) mounts synced Reading Comfort + 22-language controls and packets-lesson.js carries UDL comfort', () => {
    for (const file of ['packets-pathway.html', 'packets-math-pathway.html']) {
      const html = fs.readFileSync(path.join(ROOT, file), 'utf8');
      const dom = new JSDOM(html, { url: `http://localhost/${file}`, runScripts: 'outside-only' });
      dom.window.eval(fs.readFileSync(path.join(ROOT, 'packets-page.js'), 'utf8'));
      expect(dom.window.localStorage.length).toBe(0);

      const zenComfort = dom.window.document.getElementById('udl-zen-comfort');
      const zenWarm = dom.window.document.querySelector('[data-udl-zen-toggle="warm"]');
      const zenLang = dom.window.document.getElementById('udl-zen-lang');
      expect(zenComfort).toBeTruthy();
      expect(zenWarm).toBeTruthy();
      expect(zenLang).toBeTruthy();

      zenWarm.click();
      expect(dom.window.document.documentElement.getAttribute('data-udl-warm')).toBe('1');
      expect(dom.window.document.querySelector('[data-udl-toggle="warm"]').getAttribute('aria-pressed')).toBe('true');
      expect(dom.window.document.querySelector('[data-udl-active-count]').textContent).toBe('1');

      zenLang.value = 'ar';
      zenLang.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
      expect(zenComfort.getAttribute('dir')).toBe('rtl');
      expect(dom.window.document.getElementById('udl-comfort-bar').getAttribute('dir')).toBe('rtl');

      dom.window.document.querySelector('[data-udl-zen-reset]').click();
      expect(dom.window.AlloPacketUdl.getLang()).toBe('en');
      expect(dom.window.document.documentElement.getAttribute('data-udl-warm')).toBeNull();
      dom.window.close();
    }

    const lessonJs = fs.readFileSync(path.join(ROOT, 'packets-lesson.js'), 'utf8');
    expect(lessonJs).toContain("localStorage.getItem('alloflow-packets-udl/1')");
    expect(lessonJs).toContain('id="packet-udl-comfort"');
  });

  it('18. 100% of Packets CSS includes @media print, packets-try.js carries UDL comfort, and Steps 1-20 Math parity holds across My Progress, Results, Hub, and Gemini TTS shards', () => {
    // 100% of packets*.css files include @media print
    const cssFiles = fs.readdirSync(ROOT).filter((f) => /^packets.*\.css$/.test(f));
    const missingPrint = cssFiles.filter((f) => !/@media\s+print/.test(fs.readFileSync(path.join(ROOT, f), 'utf8')));
    expect(missingPrint).toEqual([]);

    // packets-try.js injects packet-udl-comfort
    const tryJs = fs.readFileSync(path.join(ROOT, 'packets-try.js'), 'utf8');
    expect(tryJs).toContain("alloflow-packets-udl/1");
    expect(tryJs).toContain('id="packet-udl-comfort"');

    // Steps 1-20 Math parity in packets-my-progress.js (does not truncate Step 20 to 18)
    const mp = require(path.join(ROOT, 'packets-my-progress.js'));
    const fakeStore = {
      getItem: (k) => k === 'alloflow-math-pathway/1'
        ? JSON.stringify({ kind: 'alloflow-math-pathway-backpack', currentStep: 20, learnerCode: 'M20', milestones: {}, weeklyLog: {} })
        : null,
    };
    const snap = mp.readDevicePathwaySnapshots(fakeStore);
    expect(snap.math.currentStep).toBe(20);

    // packets-results.js supports Step 20 alerts; hub copy updated to Steps 1-20
    const resJs = fs.readFileSync(path.join(ROOT, 'packets-results.js'), 'utf8');
    expect(resJs).toContain('var maxStep = isMath ? 20 : 16;');
    const hubHtml = fs.readFileSync(path.join(ROOT, 'packets.html'), 'utf8');
    expect(hubHtml).toContain('Steps 1–20');

    // 100% Vertex AI Gemini coverage across all 20 Math milestones
    const cli = require(path.join(ROOT, 'dev-tools', 'upgrade_pathway_story_vertex_tts.cjs'));
    const rep = cli.auditAll(ROOT);
    expect(rep.summary.mathPromptsPendingVertex).toBe(0);
    expect(rep.summary.existingPathwayNarrationClips).toBeGreaterThanOrEqual(331);
  });

  it('19. 100% of animated Packets CSS includes prefers-reduced-motion, Math Pathway wires H hint shortcut, and stakeholder showcase pages are current', () => {
    const cssFiles = fs.readdirSync(ROOT).filter((f) => /^packets.*\.css$/.test(f));
    const animated = cssFiles.filter((f) => /(?:transition|animation)\s*:/.test(fs.readFileSync(path.join(ROOT, f), 'utf8')));
    const missingRM = animated.filter((f) => !/prefers-reduced-motion/.test(fs.readFileSync(path.join(ROOT, f), 'utf8')));
    expect(missingRM).toEqual([]);

    const mpwJs = fs.readFileSync(path.join(ROOT, 'packets-math-pathway.js'), 'utf8');
    expect(mpwJs).toContain("e.key === 'h' || e.key === 'H'");

    const hub = fs.readFileSync(path.join(ROOT, 'packets.html'), 'utf8');
    expect(hub).toContain('showcase-facts');
    expect(hub).toContain('Reading 1–16 · Math 1–20 · Story Trail');
    expect(hub).toContain('22 home languages + RTL');

    const about = fs.readFileSync(path.join(ROOT, 'packets-about.html'), 'utf8');
    expect(about).toContain('Guided Math Pathway');
    expect(about).toContain('Steps 1–20');
    expect(about).toContain('Sixty-seven ready-to-use packs');

    const res = fs.readFileSync(path.join(ROOT, 'packets-research.html'), 'utf8');
    expect(res).toContain('Self-paced Guided Pathways (K–12 Reading, Math &amp; Story Trail)');
    expect(res).toContain('datetime="2026-12-28"');

    const ds = fs.readFileSync(path.join(ROOT, 'packets-district-setup.html'), 'utf8');
    expect(ds).toContain('packets_math_pathway_audio/');
    expect(ds).toContain('packets_pathway_book_audio/');

    const landing = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
    expect(landing).toContain('Guided Reading (Steps 1–16), Guided Math (Steps 1–20)');
  });

  it('20. packets-it.html privacy table discloses alloflow-packets-udl/1 and audio shard dirs, and district/marketing/packs pages reflect Steps 1-20', () => {
    const itHtml = fs.readFileSync(path.join(ROOT, 'packets-it.html'), 'utf8');
    expect(itHtml).toContain('alloflow-packets-udl/1');
    expect(itHtml).toContain('packets_pathway_book_audio/');
    expect(itHtml).toContain('packets_math_pathway_audio/');

    const packsHtml = fs.readFileSync(path.join(ROOT, 'packets-packs.html'), 'utf8');
    expect(packsHtml).toContain('packs-pathway-strip');
    expect(packsHtml).toContain('Guided Math (Steps 1–20)');
    expect(packsHtml).toContain('67 ready-made');

    const distHtml = fs.readFileSync(path.join(ROOT, 'for-districts.html'), 'utf8');
    expect(distHtml).toContain('Guided Math (Steps 1–20)');
    expect(distHtml).toContain('packets-district-setup.html');

    const toolsHtml = fs.readFileSync(path.join(ROOT, 'tools.html'), 'utf8');
    expect(toolsHtml).toContain('Guided Math (Steps 1–20)');

    const waysHtml = fs.readFileSync(path.join(ROOT, 'ways-to-use.html'), 'utf8');
    expect(waysHtml).toContain('Guided Reading/Math Pathways');
  });

  it('21. Mode B domain lock covers all 7 script.google.com pages and --offline-only excludes HF runtimes & duplicate audio', () => {
    const siteBuilder = require(path.join(ROOT, 'dev-tools', 'build_packets_site.cjs'));
    const expectedLockedPages = [
      'packets-class.html',
      'packets-lesson.html',
      'packets-drive.html',
      'packets-pathway.html',
      'packets-math-pathway.html',
      'packets-story-trail.html',
      'packets-district-console.html',
    ];
    expect(siteBuilder.MAILBOX_DOMAIN_PAGES).toEqual(expectedLockedPages);
    for (const pg of expectedLockedPages) {
      const html = fs.readFileSync(path.join(ROOT, pg), 'utf8');
      expect(html, `${pg} missing alloflow-mailbox-domain meta`).toContain('<meta name="alloflow-mailbox-domain" content="">');
    }

    // Domain validation enforced in classroom turn-in & district sync modules
    const turnIn = require(path.join(ROOT, 'packets_classroom_turn_in.js'));
    expect(turnIn.validateMailboxEndpoint('https://script.google.com/macros/s/AKfycb123/exec', { allowedMailboxDomain: 'school.edu' }).ok).toBe(false);
    expect(turnIn.validateMailboxEndpoint('https://script.google.com/a/macros/school.edu/s/AKfycb123/exec', { allowedMailboxDomain: 'school.edu' }).ok).toBe(true);

    const distSync = require(path.join(ROOT, 'packets_district_sync.js'));
    expect(distSync.validateEndpoint('https://script.google.com/macros/s/AKfycb123/exec', { mode: 'apps_script', allowedMailboxDomain: 'school.edu' }).ok).toBe(false);
    expect(distSync.validateEndpoint('https://script.google.com/a/macros/school.edu/s/AKfycb123/exec', { mode: 'apps_script', allowedMailboxDomain: 'school.edu' }).ok).toBe(true);

    // Offline-only plan excludes HF-only TTS runtimes and deduplicated audio monoliths while keeping local ONNX fast voices
    const fullPlan = siteBuilder.plan({});
    const offPlan = siteBuilder.plan({ offlineOnly: true });
    for (const removed of ['packets_gram_model_audio.js', 'packets_story_trail_words_1.js', 'audio_bank/words.json']) {
      expect(fullPlan.files.has(removed), `full plan should exclude ${removed}`).toBe(false);
      expect(offPlan.files.has(removed), `offline plan should exclude ${removed}`).toBe(false);
    }
    expect(offPlan.files.has('kokoro_tts_loader.js')).toBe(false);
    expect(offPlan.files.has('piper_tts_loader.js')).toBe(false);
    expect(offPlan.files.has('kokoro_fast_tts_loader.js')).toBe(true);
    expect(offPlan.files.has('runtime_assets/tts/heart_v2g_noint8.onnx')).toBe(true);

    // stripExternalCspHosts strips localhost by default and preserves loopback when allowLoopbackHub is enabled
    const dcHtml = fs.readFileSync(path.join(ROOT, 'packets-district-console.html'), 'utf8');
    const strippedStrict = siteBuilder.stripExternalCspHosts(dcHtml);
    expect(strippedStrict).not.toContain('http://localhost:*');
    expect(strippedStrict).not.toContain('https://script.google.com');
    const strippedLoopback = siteBuilder.stripExternalCspHosts(dcHtml, { allowLoopbackHub: true });
    expect(strippedLoopback).toContain('http://localhost:*');
    expect(strippedLoopback).toContain('http://127.0.0.1:*');
    expect(strippedLoopback).not.toContain('https://script.google.com');

    // Voice engine & Read-Along fail closed in offline-only builds
    expect(fs.readFileSync(path.join(ROOT, 'packets_voice_engine.js'), 'utf8')).toContain('alloflow-offline-only');
    expect(fs.readFileSync(path.join(ROOT, 'packets-read-along.js'), 'utf8')).toContain('alloflow-offline-only');
  }, 45000);

  it('22. #zen=1 student controls, 22-language + RTL bilingual parity, Reading Comfort Reset sync, and Math karaoke/batch builders are wired', () => {
    const pwHtml = fs.readFileSync(path.join(ROOT, 'packets-pathway.html'), 'utf8');
    const mpwHtml = fs.readFileSync(path.join(ROOT, 'packets-math-pathway.html'), 'utf8');
    expect(pwHtml).toContain('id="pw-zen-step-picker"');
    expect(pwHtml).toContain('id="pw-zen-backpack"');
    expect(pwHtml).toContain('id="pw-zen-back-packets"');
    expect(pwHtml).toContain('id="pw-student-drawer"');
    expect(mpwHtml).toContain('id="mpw-zen-placement"');
    expect(mpwHtml).toContain('id="mpw-zen-step-select"');
    expect(mpwHtml).toContain('id="mpw-zen-hs-track"');
    expect(mpwHtml).toContain('id="mpw-zen-back-packets"');

    // Story Trail home language selector covers all 22 languages + empty default
    const stDom = new JSDOM(fs.readFileSync(path.join(ROOT, 'packets-story-trail.html'), 'utf8'));
    const stLangOpts = [...stDom.window.document.querySelectorAll('#st-home-lang option')].map((o) => o.value).filter(Boolean);
    expect(stLangOpts.length).toBe(22);
    for (const code of ['ar', 'fa', 'ps', 'ur', 'uk', 'hi', 'ko', 'tl']) expect(stLangOpts).toContain(code);
    stDom.window.close();

    // Reading Comfort Reset syncs pathway home language selects back to English and keeps localStorage clean
    const dom = new JSDOM(pwHtml, { url: 'http://localhost/packets-pathway.html', runScripts: 'outside-only' });
    dom.window.eval(fs.readFileSync(path.join(ROOT, 'packets-page.js'), 'utf8'));
    const pwSel = dom.window.document.getElementById('pw-home-lang');
    const arOpt = dom.window.document.createElement('option');
    arOpt.value = 'ar';
    arOpt.textContent = 'Arabic';
    pwSel.appendChild(arOpt);
    pwSel.value = 'ar';
    dom.window.AlloPacketUdl.setLang('ar');
    dom.window.AlloPacketUdl.reset();
    expect(pwSel.value).toBe('en');
    expect(dom.window.localStorage.getItem('alloflow-packets-udl/1')).toBeNull();
    dom.window.close();

    // Both pathways listen to alloflow-udl-change and support RTL bilingual notes; Math Pathway has karaoke span map & batch builders
    const pwJs = fs.readFileSync(path.join(ROOT, 'packets-pathway.js'), 'utf8');
    const mpwJs = fs.readFileSync(path.join(ROOT, 'packets-math-pathway.js'), 'utf8');
    expect(pwJs).toContain('alloflow-udl-change');
    expect(mpwJs).toContain('alloflow-udl-change');
    expect(mpwJs).toContain('buildKaraokeSpanMap');
    expect(mpwJs).toContain('mpw-print-all-builders');
  });

  it('23. Closed-loop Math Steps 1-20 parity across Results, Week Planner, Follow-Up, PLAAFP, IEP Notes, District Console & My Progress', () => {
    const resJs = fs.readFileSync(path.join(ROOT, 'packets-results.js'), 'utf8');
    expect(resJs).toContain('packets-math-pathway.html#step=');
    expect(resJs).toContain('&builder=1');
    expect(resJs).toContain('data-cluster-week-planner');
    expect(resJs).toContain('packets-week-planner.html#');

    const followup = require(path.join(ROOT, 'packets_followup.js'));
    expect(typeof followup.analyzeFollowup).toBe('function');
    const fuSrc = fs.readFileSync(path.join(ROOT, 'packets_followup.js'), 'utf8');
    expect(fuSrc).toContain('guided_math_pathway');

    const plaafpSrc = fs.readFileSync(path.join(ROOT, 'packets_plaafp.js'), 'utf8');
    expect(plaafpSrc).toContain('MATH_PATHWAY_STEPS');
    const iepSrc = fs.readFileSync(path.join(ROOT, 'packets_iep_family.js'), 'utf8');
    expect(iepSrc).toContain('MATH_TEXT');

    const dcHtml = fs.readFileSync(path.join(ROOT, 'packets-district-console.html'), 'utf8');
    const dcJs = fs.readFileSync(path.join(ROOT, 'packets-district-console.js'), 'utf8');
    expect(dcHtml).toContain('id="dc-math-step-section"');
    expect(dcHtml).not.toContain('PowerUp');
    expect(dcJs).toContain('local_drop_math');
    expect(dcJs).toContain('packets-math-pathway.html#step=');
    expect(dcJs).not.toMatch(/\(PowerUp\)|PowerUp\)/);

    const mpHtml = fs.readFileSync(path.join(ROOT, 'packets-my-progress.html'), 'utf8');
    const mpJs = fs.readFileSync(path.join(ROOT, 'packets-my-progress.js'), 'utf8');
    expect(mpHtml).toContain('id="math-pathway-snapshot"');
    expect(mpJs).not.toContain('packets_gram_model_audio.js');
  });

  it('24. Showcase HTML/Docs integrity, RTI proof bar, CSS logical properties, RTL lesson injection, and High Contrast math/progress overrides', () => {
    // for-districts.html #solution table has balanced rows with exactly 2 <td> cells per tbody row
    const distDom = new JSDOM(fs.readFileSync(path.join(ROOT, 'for-districts.html'), 'utf8'));
    const solRows = [...distDom.window.document.querySelectorAll('#solution tbody tr')];
    expect(solRows.length).toBeGreaterThanOrEqual(7);
    for (const tr of solRows) expect(tr.querySelectorAll('td').length).toBe(2);
    distDom.window.close();

    // Proof bar & docs accuracy
    expect(fs.readFileSync(path.join(ROOT, 'packets-present-export.html'), 'utf8')).toContain('twenty-one files');
    expect(fs.readFileSync(path.join(ROOT, 'docs', 'packets-file-formats.md'), 'utf8')).toContain('twenty-one builders');
    const rtiHtml = fs.readFileSync(path.join(ROOT, 'packets-rti.html'), 'utf8');
    expect(rtiHtml).toContain('<details class="proof">');
    expect(rtiHtml).toContain('twenty-two');

    // Logical CSS properties, RTL lesson injection, and High Contrast overrides
    expect(fs.readFileSync(path.join(ROOT, 'packets.css'), 'utf8')).toContain('padding-inline-start');
    expect(fs.readFileSync(path.join(ROOT, 'packets-open.css'), 'utf8')).toContain('margin-inline-start: auto');
    expect(fs.readFileSync(path.join(ROOT, 'packets-lesson.js'), 'utf8')).toContain('direction:rtl');
    const mpwCss = fs.readFileSync(path.join(ROOT, 'packets-math-pathway.css'), 'utf8');
    expect(mpwCss).toContain('[data-udl-hc="1"]');
    expect(mpwCss).toContain('.mpw-unit-pill.is-done');
    expect(mpwCss).toContain('.mpw-hs-node.is-mastered');
    const myProgCss = fs.readFileSync(path.join(ROOT, 'packets-my-progress.css'), 'utf8');
    expect(myProgCss).toMatch(/\[data-udl-hc="1"\][\s\S]*\.growth-wins-strip/);
  });

  it('25. Wave 2 P0/security: packets-try.js hoist fix, packets-open-sw.js v7 (9 files), Math Routines lazy audio, 0 live DOM sinks, strict style-src, & --slim-voices', () => {
    // 1. packets-try.js renders #try-problem on empty/invalid hash without throwing stopTrySignal TypeError
    const tryDom = new JSDOM(fs.readFileSync(path.join(ROOT, 'packets-try.html'), 'utf8'), {
      runScripts: 'outside-only',
      url: 'https://packets.test/site/packets-try.html',
    });
    expect(() => tryDom.window.eval(fs.readFileSync(path.join(ROOT, 'packets-try.js'), 'utf8'))).not.toThrow();
    expect(tryDom.window.document.getElementById('try-problem').hidden).toBe(false);
    tryDom.window.close();

    // 2. packets-open-sw.js caches 9 shell files incl. packets_studio_helpers.js at v7, matching packets-open.js & packets-it.html
    const swSrc = fs.readFileSync(path.join(ROOT, 'packets-open-sw.js'), 'utf8');
    expect(swSrc).toContain("var CACHE_NAME = 'alloflow-packets-open-shell-v7'");
    expect(swSrc).toContain("'packets_studio_helpers.js'");
    expect(fs.readFileSync(path.join(ROOT, 'packets-open.js'), 'utf8')).toContain("var shellCache = 'alloflow-packets-open-shell-v7'");
    expect(fs.readFileSync(path.join(ROOT, 'packets-it.html'), 'utf8')).toContain('9 static shell files');

    // 3. packets-math-routines.js lazy-loads packets_math_pathway_audio shards
    const mrSrc = fs.readFileSync(path.join(ROOT, 'packets-math-routines.js'), 'utf8');
    expect(mrSrc).toContain('packets_math_pathway_audio/common.js');

    // 4. Zero live innerHTML / document.write sinks in SEL, Word Practice UI, and Print Cards
    const selSrc = fs.readFileSync(path.join(ROOT, 'packets_sel_scope_sequence.js'), 'utf8');
    expect(selSrc).not.toMatch(/\b(?:board|body|node)\.innerHTML\s*=/);
    const wpUiSrc = fs.readFileSync(path.join(ROOT, 'word_practice_ui.js'), 'utf8');
    expect(wpUiSrc).not.toMatch(/\.innerHTML\s*=/);
    const pcSrc = fs.readFileSync(path.join(ROOT, 'packets-print-cards.js'), 'utf8');
    expect(pcSrc).not.toMatch(/document\.write\s*\(/);

    // 5. Strict style-src 'self' on packets-present-export.html
    const peHtml = fs.readFileSync(path.join(ROOT, 'packets-present-export.html'), 'utf8');
    expect(peHtml).toContain("style-src 'self';");
    expect(peHtml).not.toContain("'unsafe-inline'");

    // 6. --slim-voices omits the 9 optional ONNX voice models while keeping heart_v2g_noint8.onnx
    const siteBuilder = require(path.join(ROOT, 'dev-tools', 'build_packets_site.cjs'));
    const slimPlan = siteBuilder.plan({ offlineOnly: true, slimVoices: true });
    expect(slimPlan.files.has('runtime_assets/tts/heart_v2g_noint8.onnx')).toBe(true);
    expect(slimPlan.files.has('runtime_assets/tts/edwin.onnx')).toBe(false);
    expect(slimPlan.files.has('runtime_assets/tts/hadley.onnx')).toBe(false);
  });

  it('26. Wave 2 UDL/RTL/Theme: global passive UDL hydration, #lesson-comfort, Mode A outbound prune, HC feedback pills & logical RTL CSS', () => {
    // Passive UDL hydration works on non-pathway pages (e.g., packets-results.html) without writing pre-opt-in
    const resDom = new JSDOM(fs.readFileSync(path.join(ROOT, 'packets-results.html'), 'utf8'), {
      runScripts: 'outside-only',
      url: 'https://packets.test/packets-results.html',
    });
    resDom.window.localStorage.setItem('alloflow-packets-udl/1', JSON.stringify({ warm: true, large: true, hc: false, spacing: false, font: false, lang: 'en' }));
    resDom.window.eval(fs.readFileSync(path.join(ROOT, 'packets-page.js'), 'utf8'));
    expect(resDom.window.document.documentElement.getAttribute('data-udl-warm')).toBe('1');
    expect(resDom.window.document.documentElement.getAttribute('data-udl-large')).toBe('1');
    resDom.window.close();

    // Entry page packets.html mounts #udl-comfort-bar with zero pre-opt-in storage writes
    const hubDom = new JSDOM(fs.readFileSync(path.join(ROOT, 'packets.html'), 'utf8'), {
      runScripts: 'outside-only',
      url: 'https://packets.test/packets.html',
    });
    hubDom.window.eval(fs.readFileSync(path.join(ROOT, 'packets-page.js'), 'utf8'));
    expect(hubDom.window.document.getElementById('udl-comfort-bar')).toBeTruthy();
    expect(hubDom.window.localStorage.length).toBe(0);
    hubDom.window.close();

    // Mode A outbound pruning hides https://script.new and data-math-studio-download-link
    const pageSrc = fs.readFileSync(path.join(ROOT, 'packets-page.js'), 'utf8');
    expect(pageSrc).toContain('script\\.new');
    expect(pageSrc).toContain('data-math-studio-download-link');

    // Live #lesson-comfort in packets-lesson.html/.js
    expect(fs.readFileSync(path.join(ROOT, 'packets-lesson.html'), 'utf8')).toContain('id="lesson-comfort"');
    expect(fs.readFileSync(path.join(ROOT, 'packets-lesson.js'), 'utf8')).toContain('alloflow-udl-comfort');

    // High Contrast overrides for .pw-feedback.is-good/.is-pivot and Story Trail HC/Warm/Dark
    const pwCss = fs.readFileSync(path.join(ROOT, 'packets-pathway.css'), 'utf8');
    expect(pwCss).toMatch(/data-udl-hc="1"[\s\S]*\.pw-feedback\.is-good/);
    const stCss = fs.readFileSync(path.join(ROOT, 'packets-story-trail.css'), 'utf8');
    expect(stCss).toContain('[data-udl-hc="1"]');
    expect(stCss).toContain('[data-udl-warm="1"]');
    expect(stCss).toMatch(/@media\s+screen\s+and\s+\(prefers-color-scheme:\s*dark\)/);
  });

  it('27. Wave 2 Learning Depth & Audio: Reading karaoke, Read-Along wordKaraoke, Skill Refresh pills, AAC shard/ONNX audio, & opt-in Math/HS Placement deviceVoice', () => {
    // Reading Pathway karaoke + Skill Refresh + keyboard hint + lazy loading (31 files)
    const pwHtml = fs.readFileSync(path.join(ROOT, 'packets-pathway.html'), 'utf8');
    const pwJs = fs.readFileSync(path.join(ROOT, 'packets-pathway.js'), 'utf8');
    expect(pwHtml).toContain('id="pw-open-review"');
    expect(pwHtml).toContain('id="pw-zen-review"');
    expect(pwHtml).toContain('id="pw-kbd-hint"');
    expect(pwJs).toContain('ensureKaraokeSpans');
    expect(pwJs).toContain('updateDueReviewPill');
    expect(pwJs).toContain('ensureOptionalScript');

    // Math Pathway Skill Refresh pills
    const mpwHtml = fs.readFileSync(path.join(ROOT, 'packets-math-pathway.html'), 'utf8');
    const mpwJs = fs.readFileSync(path.join(ROOT, 'packets-math-pathway.js'), 'utf8');
    expect(mpwHtml).toContain('id="mpw-skill-refresh"');
    expect(mpwHtml).toContain('id="mpw-zen-skill-refresh"');
    expect(mpwJs).toContain('updateSkillRefreshPills');

    // Read-Along wordKaraoke option
    const raBuilder = require(path.join(ROOT, 'packet_read_along_builder.js'));
    expect(typeof raBuilder.computeProportionalWordTimings).toBe('function');
    expect(typeof raBuilder.attachWordKaraoke).toBe('function');

    // AAC word_audio_shards hydration + Heart Fast ONNX
    const aacHtml = fs.readFileSync(path.join(ROOT, 'packets-aac.html'), 'utf8');
    expect(aacHtml).toContain('packets_voice_engine.js');
    expect(aacHtml).toContain('id="hydrate-core-audio"');
    expect(aacHtml).toContain('id="gen-board-heart-audio"');
    const aacBuilder = require(path.join(ROOT, 'packet_aac_builder.js'));
    expect(typeof aacBuilder.hydrateTilesAudio).toBe('function');

    // Opt-in deviceVoice on Math Practice & HS Placement builders (off by default)
    const mpBuilderSrc = fs.readFileSync(path.join(ROOT, 'packet_math_practice_builder.js'), 'utf8');
    expect(mpBuilderSrc).toContain('wrapMathPracticeRender');
    const hsBuilderSrc = fs.readFileSync(path.join(ROOT, 'packet_hs_placement_builder.js'), 'utf8');
    expect(hsBuilderSrc).toContain('deviceVoice');
  });

  it('28. Wave 2 Educator Loops, 4-Schema Backpacks, 22-Language Family/IEP Parity, Results <-> RTI Handoff & Para/Sub Scripts', () => {
    // 1. Shared 4-schema normalizeBackpack adapter
    const helpers = require(path.join(ROOT, 'packets_studio_helpers.js'));
    expect(typeof helpers.normalizeBackpack).toBe('function');
    const normRead = helpers.normalizeBackpack({ kind: 'alloflow-reading-pathway-backpack', learnerCode: 'Fox7', currentStep: 6, milestones: {} });
    const normMath = helpers.normalizeBackpack({ kind: 'alloflow-math-pathway-backpack', learnerCode: 'Fox7', currentStep: 18, milestones: {} });
    const normStory = helpers.normalizeBackpack({ kind: 'alloflow-story-trail-cottage-save', learnerCode: 'Fox7', day: 4, unlockedIds: ['rug'] });
    expect(normRead && normRead.domain).toBe('reading');
    expect(normMath && normMath.domain).toBe('math');
    expect(normMath && normMath.step).toBe(18);
    expect(normStory && normStory.domain).toBe('reading');

    // 2. District Console -> Week Planner full hash & Week Planner #learners= defensive fallback
    const dcJs = fs.readFileSync(path.join(ROOT, 'packets-district-console.js'), 'utf8');
    expect(dcJs).toContain('buildWeekPlannerHrefForGroup');
    expect(dcJs).toContain('data-para-script-group');
    expect(dcJs).toContain('packets-math-pathway.html#print=cert');
    const wpJs = fs.readFileSync(path.join(ROOT, 'packets_week_planner.js'), 'utf8');
    expect(wpJs).toContain('parseIncomingWeekHash');

    // 3. 23-language IEP Family + 22-language Secondary Literacy Profile
    const iep = require(path.join(ROOT, 'packets_iep_family.js'));
    expect(iep.languages.length).toBe(23);
    const readerSrc = fs.readFileSync(path.join(ROOT, 'packets_results_reader.js'), 'utf8');
    expect(readerSrc).toContain('normalizeBackpack');

    // 4. Results -> RTI 1-click handoff + RTI PLAAFP/IEP mount + Para/Sub script button
    const resJs = fs.readFileSync(path.join(ROOT, 'packets-results.js'), 'utf8');
    expect(resJs).toContain('data-open-rti-studies');
    expect(resJs).toContain('rti-triage-handoff');
    expect(resJs).toContain('data-cluster-para-script');

    const rtiHtml = fs.readFileSync(path.join(ROOT, 'packets-rti.html'), 'utf8');
    const rtiJs = fs.readFileSync(path.join(ROOT, 'packets-rti.js'), 'utf8');
    expect(rtiHtml).toContain('packets_handoff.js');
    expect(rtiHtml).toContain('packets_plaafp.js');
    expect(rtiHtml).toContain('packets_iep_family.js');
    expect(rtiHtml).toContain('id="rti-handoff-panel"');
    expect(rtiHtml).toContain('id="rti-iep-mount"');
    expect(rtiJs).toContain('consumeResultsHandoff');
    expect(rtiJs).toContain('buildRtiPlaafpDraft');
    expect(rtiJs).toContain('renderStudentIepBridge');
  });

  it('29. Wave 3 L1 Contrastive Phonology: 22-language parity across packets_l1_phonology.js & packets_followup.js with RTL metadata', () => {
    const l1 = require(path.join(ROOT, 'packets_l1_phonology.js'));
    const followup = require(path.join(ROOT, 'packets_followup.js'));
    const sb = require(path.join(ROOT, 'packets_station_bilingual.js'));

    const all22 = sb.ALL_LANGUAGES.slice().sort();
    expect(all22.length).toBe(22);
    expect(l1.listLanguages().map((l) => l.code).sort()).toEqual(all22);
    expect(followup.listL1Languages().map((l) => l.code).sort()).toEqual(all22);

    const rtlSet = new Set(['ar', 'fa', 'ps', 'ur']);
    for (const lang of l1.listLanguages()) {
      expect(lang.dir).toBe(rtlSet.has(lang.code) ? 'rtl' : 'ltr');
    }
    for (const lang of followup.listL1Languages()) {
      expect(lang.dir).toBe(rtlSet.has(lang.code) ? 'rtl' : 'ltr');
    }

    // Pure-DOM renderL1TransferCard supports all 22 languages + RTL isolation
    const dom = new JSDOM('<div id="host"></div>', { url: 'https://packets.test/packets-results.html' });
    const host = dom.window.document.getElementById('host');
    const card = followup.renderL1TransferCard(dom.window.document, [{
      learner: 'Sky1',
      soundBridge: 'ps',
      items: [{ activity: 'isolation', word: 'van', target: 'v', responses: ['w'], firstTry: false, correct: false }],
    }]);
    expect(card).toBeTruthy();
    host.appendChild(card);
    const opts = [...host.querySelectorAll('option')].map((o) => o.value).filter(Boolean);
    expect(opts.length).toBe(22);
    const sel = host.querySelector('select');
    expect(sel.value).toBe('ps');
    sel.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    expect(host.querySelector('[data-l1-lens-output]').getAttribute('data-l1-dir')).toBe('rtl');
    dom.window.close();
  });

  it('30. Wave 3 Maker Controls: Read-Along #ra-word-karaoke, Math Practice #mp-device-voice, and Vocab local Heart Fast ONNX narration + strict CSP', () => {
    // Read-Along word-by-word karaoke toggle
    const raHtml = fs.readFileSync(path.join(ROOT, 'packets-read-along.html'), 'utf8');
    const raJs = fs.readFileSync(path.join(ROOT, 'packets-read-along.js'), 'utf8');
    expect(raHtml).toContain('id="ra-word-karaoke"');
    expect(raJs).toContain('wordKaraoke');

    // Math Fact Practice opt-in device voice toggle
    const mpHtml = fs.readFileSync(path.join(ROOT, 'packets-math-practice.html'), 'utf8');
    const mpJs = fs.readFileSync(path.join(ROOT, 'packets-math-practice.js'), 'utf8');
    expect(mpHtml).toContain('id="mp-device-voice"');
    expect(mpJs).toContain('deviceVoice');

    // Vocabulary local Heart Fast ONNX narration + strict zero-external-host CSP
    const vHtml = fs.readFileSync(path.join(ROOT, 'packets-vocab.html'), 'utf8');
    const vJs = fs.readFileSync(path.join(ROOT, 'packets-vocab.js'), 'utf8');
    expect(vHtml).toContain('src="packets_voice_engine.js"');
    expect(vHtml).toContain('id="vocab-gen-heart-audio"');
    const vCsp = (vHtml.match(/http-equiv="Content-Security-Policy"\s+content="([^"]+)"/) || [])[1] || '';
    expect(vCsp).toContain("script-src 'self' blob: 'wasm-unsafe-eval'");
    expect(vCsp).toContain("connect-src 'self' blob:");
    expect(vCsp).not.toMatch(/https?:\/\//i);
    expect(vJs).toContain('generateHeartFastMissingDefinitions');
    expect(vJs).toContain('af_heart_fast');
  });

  it('31. Wave 3 UDL Slower Voice (0.85x) & 4-Theme + Logical RTL CSS across 14 studio/maker stylesheets', () => {
    // 1. Slower Voice toggle on #udl-comfort-bar, 0 pre-opt-in writes, 0.85x rate, Reset clears
    const dom = new JSDOM(fs.readFileSync(path.join(ROOT, 'packets.html'), 'utf8'), {
      runScripts: 'outside-only',
      url: 'https://packets.test/packets.html',
    });
    dom.window.eval(fs.readFileSync(path.join(ROOT, 'packets-page.js'), 'utf8'));
    expect(dom.window.localStorage.length).toBe(0);
    expect(dom.window.AlloPacketUdl.getPlaybackRate()).toBe(1);
    const slowBtn = dom.window.document.querySelector('[data-udl-toggle="slow"]');
    expect(slowBtn).toBeTruthy();
    slowBtn.click();
    expect(dom.window.document.documentElement.getAttribute('data-udl-slow')).toBe('1');
    expect(dom.window.AlloPacketUdl.getPlaybackRate()).toBe(0.85);
    expect(JSON.parse(dom.window.localStorage.getItem('alloflow-packets-udl/1')).slow).toBe(true);
    dom.window.document.querySelector('[data-udl-reset]').click();
    expect(dom.window.document.documentElement.getAttribute('data-udl-slow')).toBeNull();
    expect(dom.window.AlloPacketUdl.getPlaybackRate()).toBe(1);
    dom.window.close();

    // 2. Speech engine, packets-open.js, and packets-lesson.js honor Slower Voice (0.85x)
    const speechSrc = fs.readFileSync(path.join(ROOT, 'packets_pathway_speech.js'), 'utf8');
    expect(speechSrc).toContain('isSlowVoiceEnabled');
    expect(speechSrc).toContain('0.85');
    expect(fs.readFileSync(path.join(ROOT, 'packets-open.js'), 'utf8')).toContain('data-run-udl');
    expect(fs.readFileSync(path.join(ROOT, 'packets-open.js'), 'utf8')).toContain('playbackRate');
    expect(fs.readFileSync(path.join(ROOT, 'packets-lesson.js'), 'utf8')).toContain('data-lesson-udl');
    expect(fs.readFileSync(path.join(ROOT, 'packets-lesson.js'), 'utf8')).toContain('playbackRate');

    // 3. All 14 Wave-3 studio/maker CSS files include Warm Paper + High Contrast overrides & balanced braces
    const wave3Css = [
      'packets-aac.css', 'packets-sel.css', 'packets-stem-lab.css', 'packets-maze.css',
      'packets-fraction-teach.css', 'packets-morphology-teach.css', 'packets-qr.css',
      'packets-vocab.css', 'packets-rti.css', 'packets-packs.css', 'packets-read-along.css',
      'packets-voice.css', 'packets-quiz-bank.css', 'packets-district-setup.css',
    ];
    for (const file of wave3Css) {
      const css = fs.readFileSync(path.join(ROOT, file), 'utf8');
      expect(css, file + ' missing warm theme').toContain('data-udl-warm="1"');
      expect(css, file + ' missing hc theme').toContain('data-udl-hc="1"');
      expect((css.match(/\{/g) || []).length, file + ' unbalanced braces').toBe((css.match(/\}/g) || []).length);
    }
  });

  it('32. Wave 4 P0 Security/Offline: _headers & build_packets_site.cjs microphone=(self) on Pathway/CBM/Story Trail + packets-open-sw.js 2.5s Lie-Fi timeout', () => {
    const hdr = fs.readFileSync(path.join(ROOT, '_headers'), 'utf8');
    for (const route of ['/packets-pathway', '/packets-pathway.html', '/packets-literacy-cbm', '/packets-literacy-cbm.html', '/packets-story-trail', '/packets-story-trail.html']) {
      const idx = hdr.indexOf('\n' + route + '\n');
      expect(idx, 'missing root _headers route ' + route).toBeGreaterThan(-1);
      expect(hdr.slice(idx, idx + 320), route + ' mic policy').toContain('microphone=(self)');
    }
    const siteBuilder = require(path.join(ROOT, 'dev-tools', 'build_packets_site.cjs'));
    expect(siteBuilder.ALLOW['packets-pathway.html']?.microphone).toBeTruthy();
    expect(siteBuilder.ALLOW['packets-literacy-cbm.html']?.microphone).toBeTruthy();
    expect(siteBuilder.ALLOW['packets-story-trail.html']?.microphone).toBeTruthy();

    const swSrc = fs.readFileSync(path.join(ROOT, 'packets-open-sw.js'), 'utf8');
    expect(swSrc).toContain('FETCH_TIMEOUT_MS = 2500');
    expect(swSrc).toContain('AbortController');
    expect(swSrc).toContain("CACHE_NAME = 'alloflow-packets-open-shell-v7'");
  });

  it('33. Wave 4 P0 Story Trail & Reading Pathway: slow:true preservation, bidirectional 0.85x, 22-language action chrome & FAMILY_TRANSLATIONS', () => {
    const stPageJs = fs.readFileSync(path.join(ROOT, 'packets-story-trail.js'), 'utf8');
    expect(stPageJs).toContain('data-udl-slow');
    expect(stPageJs).toContain('alloflow-udl-change');
    expect(stPageJs).toContain('getPlaybackRate');

    const stCoreJs = fs.readFileSync(path.join(ROOT, 'packets_story_trail.js'), 'utf8');
    expect(stCoreJs).toContain('0.85');
    expect(stCoreJs).toContain('getSharedUdlSlowRate');
    expect(stCoreJs).toContain('data-st-bi-action');

    const pwEngine = require(path.join(ROOT, 'packets_pathway_engine.js'));
    const sb = require(path.join(ROOT, 'packets_station_bilingual.js'));
    const all22 = sb.ALL_LANGUAGES.slice().sort();
    const sampleProfile = pwEngine.createProfile({ learnerCode: 'Sky1', startStep: 4 });
    const rtlSet = new Set(['ar', 'fa', 'ps', 'ur']);
    for (const code of all22) {
      const note = pwEngine.buildFamilyProgressNote(sampleProfile, code);
      expect(note, code).toBeTruthy();
      expect(note.languageCode, code).toBe(code);
      expect(note.dir, code).toBe(rtlSet.has(code) ? 'rtl' : 'ltr');
      expect(String(note.title || '').length, code).toBeGreaterThan(5);
      expect(String(note.closing || '').length, code).toBeGreaterThan(10);
    }
  });

  it('34. Wave 4 P0 Standalone Packet Runtime (Option A): snap.udlSlow boot with strict verifyPacket closed + Open/Lesson turn-off cleanup', () => {
    const loaderSrc = fs.readFileSync(path.join(ROOT, 'word_sounds_take_home_loader.js'), 'utf8');
    expect(loaderSrc).toContain('udlSlow');
    expect(loaderSrc).not.toContain('alloflow-udl-comfort');
    expect(fs.readFileSync(path.join(ROOT, 'packets-open.js'), 'utf8')).toContain('mergeSlowToolInSnapshotItems');
    expect(fs.readFileSync(path.join(ROOT, 'packets-lesson.js'), 'utf8')).toContain('delete t.audioSpeed');

    // Built packet passes verifyPacket strictly 'closed' (0 unexpected, 0 look)
    const verify = require(path.join(ROOT, 'packets_verify_core.js'));
    const loaderWin = {};
    loaderWin.window = loaderWin;
    new Function('window', loaderSrc).call(loaderWin, loaderWin);
    const mp = require(path.join(ROOT, 'packet_math_practice_builder.js'));
    const built = mp.buildMathPracticePacket({
      lesson: mp.lessonFromMathPractice({ loader: loaderWin.AlloWordSoundsTakeHome, mode: 'ccc', facts: '3 + 4, 5 + 6' }),
      loader: loaderWin.AlloWordSoundsTakeHome,
    });
    const rep = verify.verifyPacket(built.html);
    expect(rep.result).toBe('closed');
    expect(rep.counts.notExpected).toBe(0);
    expect(rep.counts.look).toBe(0);
  });

  it('35. Wave 4 Studios, 22-Language Unification & 62/62 CSS 4-Theme/RTL Parity', () => {
    // 1. Studios 0.85x + #learners= ribbon helper
    expect(fs.readFileSync(path.join(ROOT, 'packets_di_audio_refresher.js'), 'utf8')).toContain('effectiveAudioRate');
    expect(fs.readFileSync(path.join(ROOT, 'packets_math_teach_studio.js'), 'utf8')).toContain('getPlaybackRate');
    expect(fs.readFileSync(path.join(ROOT, 'packets_sound_teach_studio.js'), 'utf8')).toContain('effectiveSoundRate');
    expect(fs.readFileSync(path.join(ROOT, 'packets-symbol-runner.js'), 'utf8')).toContain('__alloPlaybackRate');

    const helpers = require(path.join(ROOT, 'packets_studio_helpers.js'));
    expect(helpers.parseLearnersHash('#learners=Fox1,Owl2,Fox1')).toEqual(['Fox1', 'Owl2']);
    expect(fs.readFileSync(path.join(ROOT, 'packets-manipulatives.js'), 'utf8')).toContain('mountLearnersRibbon');
    expect(fs.readFileSync(path.join(ROOT, 'packets-math-studio.js'), 'utf8')).toContain('mountLearnersRibbon');

    // 2. 22-language unification across Station Bilingual, Results ZIP, SEL CICO, Symbol Runner ur RTL, Starter Packs & Reading Plan deviceVoice
    const sb = require(path.join(ROOT, 'packets_station_bilingual.js'));
    expect(sb.SUPPORTED_LANGUAGES.slice().sort()).toEqual(sb.ALL_LANGUAGES.slice().sort());
    expect(sb.SUPPORTED_LANGUAGES.length).toBe(22);
    expect(sb.LANGUAGES.ur.dir).toBe('rtl');
    const cico = require(path.join(ROOT, 'packets_sel_scope_sequence.js')).CICO;
    expect(Object.keys(cico.FAMILY_NOTES).length).toBe(23);
    expect(fs.readFileSync(path.join(ROOT, 'packets-packs.html'), 'utf8')).toContain('id="packs-device-voice"');
    expect(fs.readFileSync(path.join(ROOT, 'packets-reading-plan.html'), 'utf8')).toContain('id="rp-device-voice"');

    // 3. All 62/62 packets*.css stylesheets have Warm Paper + High Contrast + balanced braces
    const allCss = fs.readdirSync(ROOT).filter((f) => /^packets.*\.css$/i.test(f));
    expect(allCss).toHaveLength(62);
    expect(allCss).toEqual(expect.arrayContaining(['packets-typing.css', 'packets-guided-reader.css']));
    for (const file of allCss) {
      const css = fs.readFileSync(path.join(ROOT, file), 'utf8');
      expect(css, file + ' missing warm theme').toContain('data-udl-warm="1"');
      expect(css, file + ' missing hc theme').toContain('data-udl-hc="1"');
      expect((css.match(/\{/g) || []).length, file + ' unbalanced braces').toBe((css.match(/\}/g) || []).length);
    }
  });

  it('36. Wave 5 Literacy CBM, Playlist & Compile: 0.85x UDL rate, 22-lang+4-RTL family notes, #learners= ribbon, Week Planner links & Escape ergonomics', () => {
    const cbmJs = fs.readFileSync(path.join(ROOT, 'packets-literacy-cbm.js'), 'utf8');
    expect(cbmJs).toContain('getUdlPlaybackRate');
    expect(cbmJs).toContain('applyUdlAudioRate');
    expect(cbmJs).toContain('lit-cbm-week-planner');
    expect(cbmJs).toContain('mountLearnersRibbon');
    expect(cbmJs).toContain('data-lang-dir');
    for (const code of ['uk', 'ru', 'hi', 'bn', 'ur', 'ne', 'ko', 'tl']) {
      expect(cbmJs, 'cbm lang ' + code).toContain("['" + code + "',");
    }

    const plJs = fs.readFileSync(path.join(ROOT, 'packets-playlist.js'), 'utf8');
    expect(plJs).toContain('parseLearnersHash');
    expect(plJs).toContain('mountLearnersRibbon');
    expect(plJs).toContain('playlist-week-planner');

    const cpJs = fs.readFileSync(path.join(ROOT, 'packets-compile.js'), 'utf8');
    expect(cpJs).toContain('parseLearnersHash');
    expect(cpJs).toContain('mountLearnersRibbon');
    expect(cpJs).toContain("'Escape'");
    expect(cpJs).toContain('reopen-choose');
  });

  it('37. Wave 5 Root Marketing Showcase Freshness: 0 PowerUp, Mode A Slim --slim-voices, 7-page Mode B Domain Lock & 22-lang+4-RTL+0.85x parity', () => {
    const pages = ['index.html', 'for-districts.html', 'features.html', 'tools.html', 'ways-to-use.html', 'manuals.html'];
    for (const file of pages) {
      const html = fs.readFileSync(path.join(ROOT, file), 'utf8');
      expect(html, file + ' should not mention PowerUp').not.toMatch(/PowerUp/);
    }
    const indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
    expect(indexHtml).toContain('Guided Reading (Steps 1–16, including Reading Studio)');
    expect(indexHtml).toContain('0.85x');

    const fdHtml = fs.readFileSync(path.join(ROOT, 'for-districts.html'), 'utf8');
    expect(fdHtml).toContain('--slim-voices');
    expect(fdHtml).toContain('alloflow-mailbox-domain');
    expect(fdHtml).toContain('0.85x');

    const featHtml = fs.readFileSync(path.join(ROOT, 'features.html'), 'utf8');
    expect(featHtml).toContain('0.85x');
    expect(featHtml).toContain('60/60');

    const toolsHtml = fs.readFileSync(path.join(ROOT, 'tools.html'), 'utf8');
    expect(toolsHtml).toContain('Reading Studio');
    expect(toolsHtml).toContain('0.85x');

    const waysHtml = fs.readFileSync(path.join(ROOT, 'ways-to-use.html'), 'utf8');
    expect(waysHtml).toContain('--slim-voices');
    expect(waysHtml).toContain('0.85x');

    const manHtml = fs.readFileSync(path.join(ROOT, 'manuals.html'), 'utf8');
    expect(manHtml).toContain('--slim-voices');
    expect(manHtml).toContain('0.85x');
  });

  it('38. Wave 6 Domain/Offline Fixes: HS Math Step 20 kiosk clamp, domain-keyed Apps Script backpacks + 49k/512KB guards, RTI csvCell, Math DI Studio UDL/0.85x/#learners=, and verifier mic/math-studio checks', () => {
    // 1. packets_mailbox_lite_turnin.js: HS Math Step 20 clamp vs Reading Step 16 clamp
    const turnIn = require(path.join(ROOT, 'packets_mailbox_lite_turnin.js'));
    const turnInOpts = {
      endpoint: 'https://script.google.com/macros/s/AKfycbTestRoom123/exec',
      code: 'ROOM101',
      roomKey: 'L1.' + 'a'.repeat(64),
    };
    const mathKiosk = turnIn.buildClassKioskTurnInUrl(
      'https://packets.local/packets-math-pathway.html',
      turnInOpts,
      [{ code: 'Alg1', step: 18 }, { code: 'Alg2', step: 25 }]
    );
    expect(mathKiosk).toContain('kiosk=Alg1:18,Alg2:20');
    const readKiosk = turnIn.buildClassKioskTurnInUrl(
      'https://packets.local/packets-pathway.html',
      turnInOpts,
      [{ code: 'Read1', step: 16 }, { code: 'Read2', step: 20 }]
    );
    expect(readKiosk).toContain('roster=Read1:16,Read2:16');

    // 2. apps_script/district_progress_hub/Code.gs: domain-keyed backpacks, separated Reading/Math dashboard & 49k/512KB guards
    const gs = fs.readFileSync(path.join(ROOT, 'apps_script', 'district_progress_hub', 'Code.gs'), 'utf8');
    expect(gs).toContain('MAX_HUB_POST_CHARS = 512 * 1024');
    expect(gs).toContain('MAX_SHEET_CELL_CHARS = 49000');
    expect(gs).toContain('function normalizeHubDomain_(');
    expect(gs).toContain('function isMathMeasure_(');
    expect(gs).toContain('function backpackRowKey_(');
    expect(gs).toContain('readingStep: s.readingStep || null');
    expect(gs).toContain('mathStep: s.mathStep || null');
    expect(gs).toContain('readingMinutes: readingMins');
    expect(gs).toContain('mathMinutes: mathMins');
    expect(gs).toContain('readingFirstTryPct:');
    expect(gs).toContain('mathFirstTryPct:');

    // 3. packets-rti.js: csvCell formula-injection neutralization on pair-save and scheduleCsv
    const rtiJs = fs.readFileSync(path.join(ROOT, 'packets-rti.js'), 'utf8');
    expect(rtiJs).toContain("pilotCsv('restricted-follow-up-' + paired.partner.measure, rows.map(r => r.map(csvCell).join(',')).join('\\r\\n'))");
    expect(rtiJs).toContain("[cols.map(csvCell).join(','), ...rows.map(r => cols.map(k => csvCell(r[k])).join(','))].join('\\r\\n')");

    // 4. dev-tools/math-di-studio/: UDL themes, 0.85x slowVoiceOn, #learners= chip strip & prefers-reduced-motion
    const diPlayer = fs.readFileSync(path.join(ROOT, 'dev-tools', 'math-di-studio', 'digital_player.js'), 'utf8');
    expect(diPlayer).toContain('slowVoiceOn');
    expect(diPlayer).toContain('slowVoiceOn()?0.85:.9');
    expect(diPlayer).toContain('v.localService===true');

    const diShell = fs.readFileSync(path.join(ROOT, 'dev-tools', 'math-di-studio', 'shell.html'), 'utf8');
    expect(diShell).toContain('alloflow-packets-udl/1');
    expect(diShell).toContain('learners=');
    expect(diShell).toContain('udl-learners-bar');
    expect(diShell).toContain('data-udl-warm="1"');
    expect(diShell).toContain('data-udl-hc="1"');
    expect(diShell).toContain('prefers-reduced-motion:reduce');

    const diCss = fs.readFileSync(path.join(ROOT, 'dev-tools', 'math-di-studio', 'digital.css'), 'utf8');
    expect(diCss).toContain(':root:not([data-udl-warm="1"]):not([data-udl-hc="1"]) body:not([data-theme])');
    expect(diCss).toContain(':root[data-udl-warm="1"] body:not([data-theme])');
    expect(diCss).toContain(':root[data-udl-hc="1"] body:not([data-theme])');
    expect(diCss).toContain('prefers-reduced-motion:reduce');

    // 5. dev-tools/verify_district_build.cjs: ALLOW microphone=(self) + math-studio/Start.html checks
    const verifier = fs.readFileSync(path.join(ROOT, 'dev-tools', 'verify_district_build.cjs'), 'utf8');
    expect(verifier).toContain('siteBuilder.ALLOW');
    expect(verifier).toContain('microphone=(self)');
    expect(verifier).toContain("path.join(siteDir, 'math-studio', 'Start.html')");
  });

  it('39. Wave 6 Reading & Story Trail Polish: HC --accent-ink:#000/#ff0 active rules, #run-comfort-status, neutral HC .pw-feedback, 375px drawer min-width:0, ps/ur RTL print & stop heading focus', () => {
    const openJs = fs.readFileSync(path.join(ROOT, 'packets-open.js'), 'utf8');
    expect(openJs).toContain('--accent-ink:#000');
    expect(openJs).toContain('.lt-slow[aria-pressed="true"],.lt-slow.is-on,button[aria-pressed="true"],.btn[aria-pressed="true"],.btn-primary,.primary{background:#ff0!important;color:#000!important;border-color:#ff0!important}');
    expect(openJs).toContain('run-comfort-status');
    expect(openJs).toContain('is-pending');

    const lessonJs = fs.readFileSync(path.join(ROOT, 'packets-lesson.js'), 'utf8');
    expect(lessonJs).toContain('--accent-ink:#000');
    expect(lessonJs).toContain('.lt-slow[aria-pressed="true"],.lt-slow.is-on,button[aria-pressed="true"],.btn[aria-pressed="true"],.btn-primary,.primary{background:#ff0!important;color:#000!important;border-color:#ff0!important}');

    const pwCss = fs.readFileSync(path.join(ROOT, 'packets-pathway.css'), 'utf8');
    expect(pwCss).toContain(':is(:root[data-udl-hc="1"], body.pw-high-contrast) .pw-feedback');
    expect(pwCss).toMatch(/\.pw-student-drawer-card\s*\{[^}]*min-width:\s*0/);
    expect(pwCss).toContain('minmax(min(16rem, 100%), 1fr)');

    const pwJs = fs.readFileSync(path.join(ROOT, 'packets-pathway.js'), 'utf8');
    expect(pwJs).toContain('/^(?:ar|fa|ps|ur)$/.test(');

    const pwEng = fs.readFileSync(path.join(ROOT, 'packets_pathway_engine.js'), 'utf8');
    expect(pwEng.slice(0, 600)).toContain('Steps 1–16');

    const stJs = fs.readFileSync(path.join(ROOT, 'packets_story_trail.js'), 'utf8');
    expect(stJs).toContain('data-st-stop-heading');
    expect(stJs).toContain('function focusActiveStop()');
    expect(stJs).toContain("stopHeading.setAttribute('data-st-stop-heading', '1')");
  });

  it('40. Wave 6 Math Family Notes & Results Follow-Up: 23-lang+4-RTL+HS Steps 11-20 family math notes, #mpw-family-lang-select, Conference .docx Guided Math milestones & logical RTL print CSS', () => {
    // 1. packets_math_pathway_engine.js: 23 languages (4 RTL: ar, fa, ps, ur) + HS Steps 11-20 family tips
    require(path.join(ROOT, 'packets_math_pathway_bank.js'));
    const mathEng = require(path.join(ROOT, 'packets_math_pathway_engine.js'));
    const langs = mathEng.listFamilyMathLanguages();
    expect(langs.length).toBe(23);
    const rtlCodes = langs.filter((l) => l.dir === 'rtl').map((l) => l.code).sort();
    expect(rtlCodes).toEqual(['ar', 'fa', 'ps', 'ur']);

    const hsProfile = mathEng.createProfile('AlgDemo1', { currentStep: 15, weeklyGoalMin: 45 });
    hsProfile.currentStep = 15;
    const arNote = mathEng.buildFamilyMathNote(hsProfile, 'ar');
    expect(arNote.lang).toBe('ar');
    expect(arNote.dir).toBe('rtl');
    expect(arNote.stepLine).toContain('15');
    expect(Array.isArray(arNote.tips) && arNote.tips.length >= 2).toBe(true);
    expect(arNote.tips.join(' ').toLowerCase()).not.toContain('analog clock');

    const esNote = mathEng.buildFamilyMathNote(hsProfile, 'es');
    expect(esNote.lang).toBe('es');
    expect(esNote.dir).toBe('ltr');
    expect(esNote.tips.join(' ').toLowerCase()).not.toContain('analog clock');

    // 2. packets-math-pathway.js: 23-option family language picker & data-mpw-family-note lang/dir stamping
    const mpwJs = fs.readFileSync(path.join(ROOT, 'packets-math-pathway.js'), 'utf8');
    expect(mpwJs).toContain("langSel.id = 'mpw-family-lang-select'");
    expect(mpwJs).toContain("box.setAttribute('data-mpw-family-note', activeLang)");

    // 3. packets-results.js + packets-results.css: Guided Math Pathway milestones in buildProgressReportModel + CSP-safe CSS sparkline rule
    const resJs = fs.readFileSync(path.join(ROOT, 'packets-results.js'), 'utf8');
    expect(resJs).toContain("'Guided Math Pathway: ' + stepPhrase");
    expect(resJs).toContain("'Guided Math Pathway next practice: Step ' + mpNextStep + ' of 20");
    expect(resJs).not.toMatch(/data-bucket-sparkline[\s\S]{0,120}\bstyle\s*:/);
    const resCss = fs.readFileSync(path.join(ROOT, 'packets-results.css'), 'utf8');
    expect(resCss).toContain('.trend-spark-wrap svg[data-bucket-sparkline="1"] { vertical-align: middle; margin-inline-end: 6px; }');

    // 4. packets_results_reader.js: logical RTL print CSS (no physical left/right border/padding/margin in print <style>)
    const readerJs = fs.readFileSync(path.join(ROOT, 'packets_results_reader.js'), 'utf8');
    expect(readerJs).toContain('border-inline-start:');
    expect(readerJs).toContain('padding-inline-start:');
    const styleBlocks = readerJs.match(/<style>[\s\S]*?<\/style>/g) || [];
    expect(styleBlocks.length).toBeGreaterThan(0);
    for (const block of styleBlocks) {
      expect(block).not.toMatch(/(?:border|padding|margin)-(?:left|right)\s*:/);
    }
  });

  it('41. Wave 7 Math DI Studio Security & 24/24 CSS Parity: 0 live innerHTML/insertAdjacentHTML sinks, setSafeDom sanitizer, and 24/24 balanced 4-theme + reduced-motion CSS', () => {
    const studioDir = path.join(ROOT, 'dev-tools', 'math-di-studio');
    const jsFiles = fs.readdirSync(studioDir).filter((f) => f.endsWith('.js'));
    expect(jsFiles.length).toBeGreaterThanOrEqual(100);
    for (const file of jsFiles) {
      const src = fs.readFileSync(path.join(studioDir, file), 'utf8');
      expect(src, file + ' live innerHTML').not.toMatch(/\.innerHTML\s*=/);
      expect(src, file + ' live outerHTML').not.toMatch(/\.outerHTML\s*=/);
      expect(src, file + ' insertAdjacentHTML').not.toContain('insertAdjacentHTML');
      expect(src, file + ' document.write').not.toContain('document.write(');
    }
    expect(fs.readFileSync(path.join(studioDir, 'visual.js'), 'utf8')).toContain('setSafeDom');
    expect(fs.readFileSync(path.join(studioDir, 'strip_model.js'), 'utf8')).toContain('setSafeDom');

    const cssFiles = fs.readdirSync(studioDir).filter((f) => f.endsWith('.css'));
    expect(cssFiles.length).toBe(24);
    for (const file of cssFiles) {
      const css = fs.readFileSync(path.join(studioDir, file), 'utf8');
      expect((css.match(/\{/g) || []).length, file + ' unbalanced braces').toBe((css.match(/\}/g) || []).length);
      expect(css, file + ' guarded dark mode').toContain(':not([data-udl-warm="1"]):not([data-udl-hc="1"])');
      expect(css, file + ' warm theme').toContain('data-udl-warm="1"');
      expect(css, file + ' hc theme').toContain('data-udl-hc="1"');
      expect(css, file + ' reduced motion').toMatch(/prefers-reduced-motion:\s*reduce/);
    }
  });

  it('42. Wave 7 Chromebook Startup Lazy-Loading & RUNTIME Subset Parity: 12/17/21 eager scripts on Reading Plan, RTI & Vocab', () => {
    const countEager = (file) => (fs.readFileSync(path.join(ROOT, file), 'utf8').match(/<script\b[^>]*\bsrc="/g) || []).length;
    expect(countEager('packets-reading-plan.html')).toBe(12);
    expect(countEager('packets-rti.html')).toBe(17);
    expect(countEager('packets-vocab.html')).toBe(22);
    expect(fs.readFileSync(path.join(ROOT, 'packets-rti.html'), 'utf8')).toContain('twenty-two');

    const siteBuilder = require(path.join(ROOT, 'dev-tools', 'build_packets_site.cjs'));
    for (const page of ['packets-reading-plan.html', 'packets-rti.html', 'packets-vocab.html']) {
      const subset = siteBuilder.plan({ pages: ['packets.html', page] });
      expect(subset.pages, page + ' subset plan').toContain(page);
    }
    const rpSubset = siteBuilder.plan({ pages: ['packets.html', 'packets-reading-plan.html'] });
    expect(rpSubset.files.has('packets_pathway_engine.js')).toBe(true);
    expect(rpSubset.files.has('word_sounds_take_home_loader.js')).toBe(true);
    const rtiSubset = siteBuilder.plan({ pages: ['packets.html', 'packets-rti.html'] });
    expect(rtiSubset.files.has('packet_maze_builder.js')).toBe(true);
    expect(rtiSubset.files.has('packets_qr_crypto.js')).toBe(true);
    const vocabSubset = siteBuilder.plan({ pages: ['packets.html', 'packets-vocab.html'] });
    expect(vocabSubset.files.has('packets-print-cards.js')).toBe(true);
    expect(vocabSubset.files.has('packets_check_directions.js')).toBe(true);
  });

  it('43. Wave 7 Live Strict-CSP Sparklines & RTI Confirm-Cancel Catch: 0 inline styles in packets-results.js + polite status on cancel in packets-rti.js', () => {
    const resJs = fs.readFileSync(path.join(ROOT, 'packets-results.js'), 'utf8');
    expect(resJs).not.toMatch(/setAttribute\(\s*['"]style['"]/);
    expect(resJs).not.toMatch(/\bstyle\s*:\s*['"][^'"]*margin-inline-end/);
    const resCss = fs.readFileSync(path.join(ROOT, 'packets-results.css'), 'utf8');
    expect((resCss.match(/\{/g) || []).length).toBe((resCss.match(/\}/g) || []).length);
    expect(resCss).toContain('.trend-spark-wrap svg[data-bucket-sparkline="1"]');

    const rtiJs = fs.readFileSync(path.join(ROOT, 'packets-rti.js'), 'utf8');
    const saveBlock = rtiJs.slice(rtiJs.indexOf("saveBtn.id = 'rti-plaafp-save'"), rtiJs.indexOf("saveBtn.id = 'rti-plaafp-save'") + 500);
    expect(saveBlock).toContain('try {');
    expect(saveBlock).toContain("Not saved. Nothing was downloaded.");
    const famBlock = rtiJs.slice(rtiJs.indexOf("famBtn.id = 'rti-iep-family-save'"), rtiJs.indexOf("famBtn.id = 'rti-iep-family-save'") + 700);
    expect(famBlock).toContain('try {');
    expect(famBlock).toContain("Not saved. Nothing was downloaded.");
  });

  it('44. Wave 8 Live Contrast Fixes: District Console HC --warn/--ok/--bad tokens, Math DI Studio worksheet_ui.css Dark/HC #refresh/small/aside p & groups.css .g-sample b', () => {
    const dcCss = fs.readFileSync(path.join(ROOT, 'packets-district-console.css'), 'utf8');
    expect((dcCss.match(/\{/g) || []).length).toBe((dcCss.match(/\}/g) || []).length);
    const dcHcIdx = dcCss.indexOf(':root[data-udl-hc="1"],');
    expect(dcHcIdx).toBeGreaterThan(-1);
    const dcHcBlock = dcCss.slice(dcHcIdx, dcHcIdx + 600);
    for (const tok of ['--warn-soft: #000000', '--warn-text: #ffff00', '--ok-soft: #000000', '--bad-soft: #000000']) {
      expect(dcHcBlock).toContain(tok);
    }

    const wsCss = fs.readFileSync(path.join(ROOT, 'dev-tools', 'math-di-studio', 'worksheet_ui.css'), 'utf8');
    expect((wsCss.match(/\{/g) || []).length).toBe((wsCss.match(/\}/g) || []).length);
    expect(wsCss).toContain(':is(small,aside p,#share,footer,#status');
    expect(wsCss).toContain(':is(button,select,aside input,textarea,#refresh,.ws-edit button){background:#1a2d2b;color:#e6f2ee');
    expect(wsCss).toContain(':root[data-udl-hc="1"] :is(button,select,aside input,textarea,.headlinks a,#refresh,.ws-edit button){background:#000;color:#ff0');

    const grpCss = fs.readFileSync(path.join(ROOT, 'dev-tools', 'math-di-studio', 'groups.css'), 'utf8');
    expect((grpCss.match(/\{/g) || []).length).toBe((grpCss.match(/\}/g) || []).length);
    expect(grpCss).toContain('.g-sample b{color:#5eead4}');
    expect(grpCss).toContain(':root[data-udl-hc="1"] .g-sample b{color:#ff0}');
  });

  it('45. Wave 8 Chromebook Startup Lazy-Loading Round 2 & RUNTIME Subset Parity: 7/16/34 eager scripts on Packs, Present & Export, and Class', () => {
    const countEager = (file) => (fs.readFileSync(path.join(ROOT, file), 'utf8').match(/<script\b[^>]*\bsrc="/g) || []).length;
    expect(countEager('packets-packs.html')).toBe(8);
    expect(fs.readFileSync(path.join(ROOT, 'packets-packs.html'), 'utf8')).toContain('fourteen');
    expect(countEager('packets-present-export.html')).toBe(16);
    expect(fs.readFileSync(path.join(ROOT, 'packets-present-export.html'), 'utf8')).toContain('twenty-one');
    expect(countEager('packets-class.html')).toBe(34);

    const siteBuilder = require(path.join(ROOT, 'dev-tools', 'build_packets_site.cjs'));
    const packsSub = siteBuilder.plan({ pages: ['packets.html', 'packets-packs.html'] });
    for (const f of ['word_sounds_take_home_loader.js', 'packet_math_practice_builder.js', 'packet_maze_builder.js', 'packet_playlist_builder.js']) {
      expect(packsSub.files.has(f), 'packets-packs subset missing ' + f).toBe(true);
    }
    const peSub = siteBuilder.plan({ pages: ['packets.html', 'packets-present-export.html'] });
    expect(peSub.files.has('word_sounds_take_home_loader.js')).toBe(true);
    expect(peSub.files.has('word_sounds_pronunciations.js')).toBe(true);
    const clsSub = siteBuilder.plan({ pages: ['packets.html', 'packets-class.html'] });
    expect(clsSub.files.has('packets_results_reader.js')).toBe(true);
    expect(clsSub.files.has('packet_vocab_builder.js')).toBe(true);
  });

  it('46. Wave 8 Global Strict-CSP style-src self Enforcement: packets-math-pathway.js CSSOM style.setProperty & 0 inline style attrs across all 65 strict HTML pages', () => {
    const mpwJs = fs.readFileSync(path.join(ROOT, 'packets-math-pathway.js'), 'utf8');
    expect(mpwJs).toContain("node.style.setProperty(prop, val, important ? 'important' : '')");
    expect(mpwJs).not.toMatch(/setAttribute\(\s*['"]style['"]/);

    const htmlFiles = fs.readdirSync(ROOT).filter((f) => /^packets.*\.html$/i.test(f));
    let strictCount = 0;
    for (const file of htmlFiles) {
      const html = fs.readFileSync(path.join(ROOT, file), 'utf8');
      const cspMatch = html.match(/http-equiv="Content-Security-Policy"[^>]*content="([^"]+)"/i);
      if (!cspMatch) continue;
      const styleDirective = (cspMatch[1].match(/style-src\s+([^;]+)/i) || ['', ''])[1];
      if (!styleDirective.includes("'unsafe-inline'")) {
        strictCount++;
        expect(html, file + ' inline style attribute').not.toMatch(/\sstyle\s*=\s*["']/i);
        expect(html, file + ' inline <style> tag').not.toMatch(/<style\b/i);
      }
    }
    expect(strictCount).toBe(65);
  });

  it('47. Wave 9 Unified Multi-Domain 23-Language Portfolio & CAST UDL 9.3 Reflection: My Progress + Reading Pathway (0 pre-opt-in storage)', () => {
    const mpHtml = fs.readFileSync(path.join(ROOT, 'packets-my-progress.html'), 'utf8');
    expect(mpHtml).toContain('id="portfolio-lang"');
    expect(mpHtml).toContain('id="udl-reflection-panel"');
    expect(mpHtml).toContain('Steps 1–20');
    expect(mpHtml).toContain('Story Trail');

    const mpJs = require(path.join(ROOT, 'packets-my-progress.js'));
    const langs = mpJs.listPortfolioLanguages();
    expect(langs.length).toBe(23);
    expect(langs.filter((l) => l.dir === 'rtl').map((l) => l.code).sort()).toEqual(['ar', 'fa', 'ps', 'ur']);

    const urHtml = mpJs.buildCertificateHtml(
      {
        learner: 'RiverFox4',
        sessions: 4,
        totalMinutes: 35,
        pathway: { currentStep: 4, milestoneName: 'Digraphs', masteredSteps: 3 },
        mathPathway: { currentStep: 15, milestoneName: 'Systems of Linear Equations', masteredSteps: 14 },
        storyTrail: { completedStops: 3, roomsUnlocked: 2 },
        udlReflection: { feeling: 'ready', focusGoal: 'worked_example' },
      },
      { lang: 'ur' }
    );
    expect(urHtml).toContain('lang="ur"');
    expect(urHtml).toContain('dir="rtl"');
    expect(urHtml).toContain('border-inline-start');
    expect(urHtml).toContain('text-align: start');
    expect(urHtml).not.toMatch(/border-left\s*:|text-align:\s*left/);
    expect(urHtml).toContain('15');

    const pwJs = fs.readFileSync(path.join(ROOT, 'packets-pathway.js'), 'utf8');
    expect(pwJs).toContain('data-udl-reflection');
    expect(pwJs).toContain('How did that feel?');
    expect(pwJs).toContain('if (rememberOn) persistIfEnabled()');
  });

  it('48. Wave 9 HS Math 2-Miss Auto Worked Example, UDL 9.3 Strip, file:// USB Guards & Math/Check Lazy-Loading (12/13 eager scripts)', () => {
    const mpwJs = fs.readFileSync(path.join(ROOT, 'packets-math-pathway.js'), 'utf8');
    expect(mpwJs).toContain('hsState.workedAutoExpanded = true');
    expect(mpwJs).toContain('data-mpw-hs-worked-cue');
    expect(mpwJs).toContain('data-udl93-strip');
    expect(mpwJs).toContain("window.location.protocol === 'file:'");

    const stLoader = fs.readFileSync(path.join(ROOT, 'packets_story_trail_shard_loader.js'), 'utf8');
    expect(stLoader).toContain("protocol === 'file:'");

    const countEager = (file) => (fs.readFileSync(path.join(ROOT, file), 'utf8').match(/<script\b[^>]*\bsrc="/g) || []).length;
    expect(countEager('packets-math-pathway.html')).toBe(13);
    expect(fs.readFileSync(path.join(ROOT, 'packets-math-pathway.html'), 'utf8')).toContain('id="file-count">nineteen<');
    expect(countEager('packets-check.html')).toBe(13);
    expect(fs.readFileSync(path.join(ROOT, 'packets-check.html'), 'utf8')).toContain('id="file-count">eighteen<');

    const siteBuilder = require(path.join(ROOT, 'dev-tools', 'build_packets_site.cjs'));
    const mpwSub = siteBuilder.plan({ pages: ['packets.html', 'packets-math-pathway.html'] });
    expect(mpwSub.files.has('word_sounds_take_home_loader.js')).toBe(true);
    expect(mpwSub.files.has('packets_results_reader.js')).toBe(true);
    const chkSub = siteBuilder.plan({ pages: ['packets.html', 'packets-check.html'] });
    expect(chkSub.files.has('word_sounds_take_home_loader.js')).toBe(true);
    expect(chkSub.files.has('packets_check_directions.js')).toBe(true);
    expect(chkSub.files.has('packets_docx.js')).toBe(true);
  });

  it('49. Wave 9 15/15 DI Studio Parity, Shared Send-to-Results, Lesson Block RTI Bridge, Math Routines Projector Mode & Discoverability Cues', () => {
    const morphJs = fs.readFileSync(path.join(ROOT, 'packets_morphology_teach_studio.js'), 'utf8');
    expect(morphJs).toContain('createFirmUpQueueHelpers');
    expect(morphJs).toContain('sendCsvToAddUpResults');

    const chainJs = fs.readFileSync(path.join(ROOT, 'packets_chain_teach_studio.js'), 'utf8');
    expect(chainJs).toContain('wc-mlt-cue');
    expect(chainJs).toContain('data-mlt-phase');

    const soundJs = fs.readFileSync(path.join(ROOT, 'packets_sound_teach_studio.js'), 'utf8');
    expect(soundJs).toContain('alloflow-packet-result/1');
    expect(soundJs).toContain('alloflow-sound-teach-firmup/1');
    expect(soundJs).toContain('data-sts-open-results');

    const coreJs = fs.readFileSync(path.join(ROOT, 'packets_teach_studio_core.js'), 'utf8');
    expect(coreJs).toContain('function sendCsvToAddUpResults(');
    expect(coreJs).toContain('data-studio-send-results');

    const lbHtml = fs.readFileSync(path.join(ROOT, 'packets-lesson-block.html'), 'utf8');
    const lbJs = fs.readFileSync(path.join(ROOT, 'packets_lesson_block.js'), 'utf8');
    expect(lbHtml).toContain('id="lb-open-rti"');
    expect(lbJs).toContain('alloflow-sound-teach-firmup/1');
    expect(lbJs).toContain('buildRtiHandoffPayload');

    const mrHtml = fs.readFileSync(path.join(ROOT, 'packets-math-routines.html'), 'utf8');
    const mrJs = fs.readFileSync(path.join(ROOT, 'packets-math-routines.js'), 'utf8');
    expect(mrHtml).toContain('id="mr-board-toggle"');
    expect(mrHtml).toContain('id="mr-text-size"');
    expect(mrJs).toContain('mr-text-lg');

    expect(fs.readFileSync(path.join(ROOT, 'packets-packs.html'), 'utf8')).toContain('22 home languages + 4 RTL');
    expect(fs.readFileSync(path.join(ROOT, 'packets-page.js'), 'utf8')).toContain('data-udl-comfort-cue');
  });

  it('50. Wave 9 District Procurement, Compliance & IT Docs Freshness: VPAT 2.5 Supports 1.4.3, WCAG 2.2 AA, 23-Lang/4-RTL, Dual-Domain Hub & Current Bundle Sizes', () => {
    const vpat = fs.readFileSync(path.join(ROOT, 'VPAT-2.5-WCAG-AlloFlow.md'), 'utf8');
    expect(vpat).toContain('December 28, 2026');
    expect(vpat).toMatch(/1\.4\.3 Contrast \(Minimum\)[^\n]*\|\s*Supports\s*\|/);
    expect(vpat).toContain('77/77');
    expect(vpat).toContain('25/25');

    const brief = fs.readFileSync(path.join(ROOT, 'accessibility_brief.md'), 'utf8');
    expect(brief).toContain('WCAG 2.2 Level AA');
    expect(brief).not.toContain('WCAG 2.1 Level AA');
    expect(brief).toContain('22 non-English');

    const hubReadme = fs.readFileSync(path.join(ROOT, 'apps_script', 'district_progress_hub', 'README.md'), 'utf8');
    expect(hubReadme).toContain('student_code:reading');
    expect(hubReadme).toContain('student_code:math');
    expect(hubReadme).toContain('readingStep');
    expect(hubReadme).toContain('mathStep');

    const hsOverview = fs.readFileSync(path.join(ROOT, 'docs', 'packets-grades-6-12-district-overview.md'), 'utf8');
    expect(hsOverview).not.toMatch(/PowerUp/i);
    expect(hsOverview).toContain('Reading Studio (Steps 11–16)');

    const itHtml = fs.readFileSync(path.join(ROOT, 'packets-it.html'), 'utf8');
    expect(itHtml).toContain('about 837 MiB');
    expect(itHtml).toContain('about 877 MiB');
    expect(itHtml).toContain('about 945 MiB');

    const setupHtml = fs.readFileSync(path.join(ROOT, 'packets-district-setup.html'), 'utf8');
    expect(setupHtml).toContain('~837 MiB');
    expect(setupHtml).toContain('microphone=(self)');
  });
});
