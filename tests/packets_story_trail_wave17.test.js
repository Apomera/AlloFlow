import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const trailEngine = require('../packets_story_trail.js');
const ROOT = process.cwd();

describe('Story Trail Wave 17 — Leg 1 (52/52 SLP Articulation Cues + Reading & Sentence Story Clue Highlighter)', () => {
  it('covers 100% of all 52 SOUND_WALL_GROUPS phonemes in ARTICULATION_CUES and exports all 35 ARTICULATION_EXT_AUDIO_LINES cleanly', () => {
    const extKeys = [
      'a', 'e', 'i', 'o', 'u', 'schwa',
      'b', 'c', 'd', 'f', 'g', 'h', 'j', 'k', 'l', 'm', 'n', 'p', 'q', 'r', 's', 't', 'v', 'w', 'y', 'z',
      'dh', 'ph', 'zh',
      'ie', 'ue', 'oo_short', 'aw',
      'air', 'ear',
    ];
    const cues = trailEngine.ARTICULATION_CUES;
    const extAudio = trailEngine.ARTICULATION_EXT_AUDIO_LINES;
    expect(cues && typeof cues === 'object').toBe(true);
    expect(extAudio && typeof extAudio === 'object').toBe(true);

    // All 52 Sound Wall phonemes have a direct entry in ARTICULATION_CUES
    const wallKeys = trailEngine.SOUND_WALL_GROUPS.flatMap((g) => g.items.map((it) => it.key));
    expect(wallKeys.length).toBe(52);
    wallKeys.forEach((k) => {
      const cue = cues[k];
      expect(cue, `Missing ARTICULATION_CUES entry for Sound Wall key ${k}`).toBeTruthy();
      expect(cue.key).toBe(k);
      expect(typeof cue.audioKey).toBe('string');
      expect(cue.audioKey.length).toBeGreaterThan(0);
      expect(typeof cue.label).toBe('string');
      expect(typeof cue.text).toBe('string');
      expect(cue.text.length).toBeGreaterThan(20);
      expect(/[.!?]$/.test(cue.text)).toBe(true);
      expect(cue.text).not.toContain('..');
    });

    // Exact 35 extended keys exported in ARTICULATION_EXT_AUDIO_LINES
    expect(Object.keys(extAudio).length).toBe(35);
    extKeys.forEach((k) => {
      const ak = `mouth:${k}`;
      expect(cues[k]).toBeTruthy();
      expect(cues[k].audioKey).toBe(k);
      expect(extAudio[ak]).toBe(cues[k].text);
    });

    // Existing 23 original ARTICULATION_CUES entries remain intact (23 + 35 = 58)
    expect(Object.keys(cues).length).toBe(58);
    expect(cues.sh.audioKey).toBe('sh');
    expect(cues.ay.audioKey).toBe('ai');
    expect(cues.ea.audioKey).toBe('ee');
    expect(cues.oy.audioKey).toBe('oi');
    expect(cues.vce.audioKey).toBe('vce');
    expect(cues.blend.audioKey).toBe('blend');

    // Live Sound Wall dialog shows SLP mouth cue on an extended phoneme (e.g. "schwa" & "m")
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });
    const doc = dom.window.document;
    const host = doc.getElementById('host');
    trailEngine.mountStoryTrail(host, {
      offlineStudent: true,
      initialConfig: { subject: 'phonics', words: ['ship', 'chip', 'chin', 'shin'], seed: 'w17-sw-cues' },
    });
    host.querySelector('[data-st-open-sound-wall="1"]').click();
    const dlg = doc.querySelector('dialog[open]');
    expect(dlg).toBeTruthy();
    const schwaTile = dlg.querySelector('.st-sound-wall-tile[data-st-sw-key="schwa"]');
    schwaTile.click();
    const detail = dlg.querySelector('[data-st-sound-wall-detail="1"]');
    expect(detail.textContent).toContain(cues.schwa.text);
    expect(detail.querySelector('[data-st-sw-mouth="1"][data-st-hear-mouth="schwa"]')).toBeTruthy();

    const src = fs.readFileSync(path.join(ROOT, 'packets_story_trail.js'), 'utf8');
    expect(src).not.toMatch(/speechSynthesis/);
  });

  it('classifies reading/sentence clue tokens and toggles Spot story clues on read & sentence stories only (omitted on math)', () => {
    // Unit assertions for classifyReadingStoryToken
    ['first', 'Next,', 'THEN.', 'later', 'before', 'after', 'finally', 'soon', 'during', 'suddenly', 'once', 'meanwhile', 'last', 'second', 'third'].forEach((w) => {
      expect(trailEngine.classifyReadingStoryToken(w), `expected seq for ${w}`).toBe('seq');
    });
    ['because', 'so', 'since', 'therefore', 'however', 'but', 'Although,', 'instead', 'while', 'unless', 'though', 'yet', 'reason', 'shows', 'suggests', 'evidence', 'result', 'effect'].forEach((w) => {
      expect(trailEngine.classifyReadingStoryToken(w), `expected link for ${w}`).toBe('link');
    });
    expect(trailEngine.classifyReadingStoryToken('lantern')).toBe('');
    expect(trailEngine.classifyReadingStoryToken('12')).toBe('');
    expect(trailEngine.classifyReadingStoryToken('__proto__')).toBe('');

    // 1. Live Listening Room on read2: seq + link tokens tagged, exact textContent preserved, toggle works
    const domRead = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });
    const docRead = domRead.window.document;
    const hostRead = docRead.getElementById('host');
    trailEngine.mountStoryTrail(hostRead, {
      offlineStudent: true,
      initialConfig: {
        subject: 'phonics',
        words: ['ship', 'chip', 'chin', 'shin'],
        listening: 'read2',
        seed: 'w17-read-clues',
      },
    });
    hostRead.querySelector('[data-st-action="listen-library"]').click();
    const dlgRead = docRead.querySelector('dialog[open]');
    expect(dlgRead).toBeTruthy();
    const r2Card = dlgRead.querySelector('[data-st-listen-card="read2"]');
    if (r2Card) r2Card.click();

    const expectedSents = trailEngine.passageSentencesOf(trailEngine.listeningTask('read2'));
    const renderedSents = [...dlgRead.querySelectorAll('.st-listen-sent-text')].map((el) => el.textContent);
    expect(renderedSents).toEqual(expectedSents.map((s) => s.trim()));

    const seqToks = [...dlgRead.querySelectorAll('[data-st-read-token="seq"]')].map((el) => el.textContent.toLowerCase());
    const linkToks = [...dlgRead.querySelectorAll('[data-st-read-token="link"]')].map((el) => el.textContent.toLowerCase());
    expect(seqToks).toContain('then');
    expect(linkToks).toContain('because');
    expect(linkToks).toContain('while');

    const rBtn = dlgRead.querySelector('.st-read-clue-btn[data-st-read-clues="1"]');
    const rLegend = dlgRead.querySelector('.st-read-clue-legend[data-st-read-clue-legend="1"]');
    expect(rBtn && rLegend).toBeTruthy();
    expect(rBtn.getAttribute('aria-pressed')).toBe('false');
    expect(rLegend.hidden).toBe(true);

    rBtn.click();
    expect(rBtn.getAttribute('aria-pressed')).toBe('true');
    expect(rLegend.hidden).toBe(false);
    expect(rLegend.textContent).toBe('Boxed = time/order \u00b7 Dashed = cause/link words');
    expect(dlgRead.querySelector('[data-st-read-clues-on="1"]')).toBeTruthy();

    // Toggling Syllable dots preserves data-st-read-token attributes
    const sylBtn = dlgRead.querySelector('[data-st-syllable-dots="1"]');
    if (sylBtn) {
      sylBtn.click();
      expect(dlgRead.querySelectorAll('[data-st-read-token="seq"]').length).toBeGreaterThan(0);
      expect(dlgRead.querySelectorAll('[data-st-read-token="link"]').length).toBeGreaterThan(0);
    }

    rBtn.click();
    expect(rBtn.getAttribute('aria-pressed')).toBe('false');
    expect(rLegend.hidden).toBe(true);
    expect(dlgRead.querySelector('[data-st-read-clues-on="1"]')).toBeNull();

    // 2. Live Listening Room on sentence1: Spot story clues button + link token + exact prompt text preserved
    const domSent = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });
    const docSent = domSent.window.document;
    const hostSent = docSent.getElementById('host');
    trailEngine.mountStoryTrail(hostSent, {
      offlineStudent: true,
      initialConfig: {
        subject: 'vocab',
        words: ['habitat', 'evaporate', 'adapt', 'observe'],
        listening: 'sentence1',
        seed: 'w17-sent-clues',
      },
    });
    hostSent.querySelector('[data-st-action="listen-library"]').click();
    const dlgSent = docSent.querySelector('dialog[open]');
    expect(dlgSent).toBeTruthy();
    const s1Card = dlgSent.querySelector('[data-st-listen-card="sentence1"]');
    if (s1Card) s1Card.click();

    const sPrompt = dlgSent.querySelector('.st-listen-prompt');
    expect(sPrompt).toBeTruthy();
    expect(sPrompt.textContent).toBe(trailEngine.LISTENING_TEXT.sentence1.replace('blank', '_____.'));
    const sLinkToks = [...sPrompt.querySelectorAll('[data-st-read-token="link"]')].map((el) => el.textContent.toLowerCase());
    expect(sLinkToks).toContain('because');

    const sBtn = dlgSent.querySelector('.st-read-clue-btn[data-st-read-clues="1"]');
    const sLegend = dlgSent.querySelector('.st-read-clue-legend[data-st-read-clue-legend="1"]');
    expect(sBtn && sLegend).toBeTruthy();
    sBtn.click();
    expect(sBtn.getAttribute('aria-pressed')).toBe('true');
    expect(sLegend.hidden).toBe(false);
    expect(dlgSent.querySelector('[data-st-read-clues-on="1"]')).toBeTruthy();

    // 3. Live Listening Room on math2: Spot story clues MUST be omitted
    const domMath = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });
    const docMath = domMath.window.document;
    const hostMath = docMath.getElementById('host');
    trailEngine.mountStoryTrail(hostMath, {
      offlineStudent: true,
      initialConfig: {
        subject: 'math',
        words: '8 + 6, 15 - 7, 14 - 9, 12 - 5',
        listening: 'math2',
        seed: 'w17-math-noreadclues',
      },
    });
    hostMath.querySelector('[data-st-action="listen-library"]').click();
    const dlgMath = docMath.querySelector('dialog[open]');
    expect(dlgMath).toBeTruthy();
    const m2Card = dlgMath.querySelector('[data-st-listen-card="math2"]');
    if (m2Card) m2Card.click();
    expect(dlgMath.querySelector('[data-st-read-clues="1"]')).toBeNull();
    expect(dlgMath.querySelector('[data-st-read-clue-legend="1"]')).toBeNull();
    expect(dlgMath.querySelector('[data-st-read-token]')).toBeNull();
  });
});

describe('Story Trail Wave 17 — Leg 2 (Sound Wall Category Filter Pills & Find-That-Sound Mini-Check)', () => {
  it('filters Sound Wall groups cleanly via category chips and runs non-punitive Find-That-Sound mini-check without speechSynthesis', () => {
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });
    const win = dom.window;
    const doc = win.document;

    const played = [];
    const phonemes = {};
    trailEngine.SOUND_WALL_GROUPS.forEach((g) => {
      g.items.forEach((it) => {
        phonemes[it.key] = `data:audio/mpeg;base64,${Buffer.from('SW_' + it.key).toString('base64')}`;
      });
    });
    win.AlloPacketStoryTrailVoices = {
      words: {},
      letters: {},
      phonemes,
      cues: {},
      companion: {},
    };
    win.Audio = class FakeAudio {
      constructor(src) {
        this.src = src;
        this.playbackRate = 1;
      }
      play() {
        played.push(this.src);
        if (typeof this.onended === 'function') this.onended();
        return Promise.resolve();
      }
      pause() {}
    };

    const host = doc.getElementById('host');
    trailEngine.mountStoryTrail(host, {
      initialConfig: { subject: 'phonics', words: ['ship', 'chip', 'chin', 'shin'], seed: 'w17-sw-filter-quiz' },
    });

    host.querySelector('[data-st-open-sound-wall="1"]').click();
    const dlg = doc.querySelector('dialog[open]');
    expect(dlg).toBeTruthy();

    // 1. Category Filter Pills
    const filterBar = dlg.querySelector('.st-sw-filter-bar[data-st-sw-filter-bar="1"]');
    expect(filterBar).toBeTruthy();
    const filterChips = [...filterBar.querySelectorAll('.st-sw-filter-chip[data-st-sw-filter]')];
    expect(filterChips.length).toBe(6);
    expect(filterBar.querySelector('[data-st-sw-filter="all"]').getAttribute('aria-pressed')).toBe('true');

    const allGroups = [...dlg.querySelectorAll('.st-sound-wall-group[data-st-sw-group]')];
    expect(allGroups.every((g) => !g.hidden)).toBe(true);

    // Filter to Digraphs & Consonant Teams -> only digraphs visible
    filterBar.querySelector('[data-st-sw-filter="digraphs"]').click();
    expect(filterBar.querySelector('[data-st-sw-filter="digraphs"]').getAttribute('aria-pressed')).toBe('true');
    expect(filterBar.querySelector('[data-st-sw-filter="all"]').getAttribute('aria-pressed')).toBe('false');
    const visibleAfterDigraph = allGroups.filter((g) => !g.hidden).map((g) => g.getAttribute('data-st-sw-group'));
    expect(visibleAfterDigraph).toEqual(['digraphs']);

    // 2. Start "Find that sound" mini-check while filtered to digraphs
    const quizBtn = dlg.querySelector('.st-sw-quiz-btn[data-st-sw-quiz="1"]');
    const quizBar = dlg.querySelector('.st-sw-quiz-bar[data-st-sw-quiz-bar="1"]');
    const quizStatus = dlg.querySelector('[data-st-sw-quiz-status="1"]');
    expect(quizBtn && quizBar && quizStatus).toBeTruthy();
    expect(quizBtn.getAttribute('aria-pressed')).toBe('false');
    expect(quizBar.hidden).toBe(true);

    played.length = 0;
    quizBtn.click();
    expect(quizBtn.getAttribute('aria-pressed')).toBe('true');
    expect(quizBar.hidden).toBe(false);

    const targetKey = quizBar.getAttribute('data-st-sw-quiz-target');
    const digraphKeys = trailEngine.SOUND_WALL_GROUPS.find((g) => g.id === 'digraphs').items.map((it) => it.key);
    expect(digraphKeys).toContain(targetKey);
    expect(played[played.length - 1]).toBe(phonemes[targetKey]);

    // Hear mystery sound replays target phoneme
    played.length = 0;
    dlg.querySelector('[data-st-sw-quiz-hear="1"]').click();
    expect(played[played.length - 1]).toBe(phonemes[targetKey]);

    // Tap a non-matching digraph tile -> data-st-sw-match="try" + gentle encouragement
    const wrongKey = digraphKeys.find((k) => k !== targetKey);
    const wrongTile = dlg.querySelector(`.st-sound-wall-tile[data-st-sw-key="${wrongKey}"]`);
    wrongTile.click();
    expect(wrongTile.getAttribute('data-st-sw-match')).toBe('try');
    expect(quizStatus.textContent).toContain('listen again or check the mouth tip');

    // Tap the matching tile -> data-st-sw-match="hit" + warm celebration
    const rightTile = dlg.querySelector(`.st-sound-wall-tile[data-st-sw-key="${targetKey}"]`);
    rightTile.click();
    expect(rightTile.getAttribute('data-st-sw-match')).toBe('hit');
    expect(wrongTile.hasAttribute('data-st-sw-match')).toBe(false);
    expect(quizStatus.textContent).toContain('Nice ears!');

    // Next sound picks a new target and clears previous hit state
    dlg.querySelector('[data-st-sw-quiz-next="1"]').click();
    const nextTargetKey = quizBar.getAttribute('data-st-sw-quiz-target');
    expect(digraphKeys).toContain(nextTargetKey);
    expect(nextTargetKey).not.toBe(targetKey);
    expect(rightTile.hasAttribute('data-st-sw-match')).toBe(false);

    // Exit mini-check -> restores free explore mode cleanly
    quizBtn.click();
    expect(quizBtn.getAttribute('aria-pressed')).toBe('false');
    expect(quizBar.hidden).toBe(true);
    expect(dlg.querySelector('[data-st-sw-match]')).toBeNull();

    // Restore All (52) filter -> all 5 groups visible again
    filterBar.querySelector('[data-st-sw-filter="all"]').click();
    expect(allGroups.every((g) => !g.hidden)).toBe(true);

    // M15 & M98 invariants
    const src = fs.readFileSync(path.join(ROOT, 'packets_story_trail.js'), 'utf8');
    expect(src).not.toMatch(/speechSynthesis/);
    expect((src.match(/__stDefaultAudioRate\)\s*\|\|\s*1\);/g) || []).length).toBeGreaterThanOrEqual(3);
  });
});

describe('Story Trail Wave 17 — Phase 2 (35 Gemini Aoede Extended Mouth-Cue Clips in glossary.js, 52/52 Sound Wall Playback & CSS Sync)', () => {
  it('merges all 35 extended mouth:* Aoede clips into packets_story_trail_glossary.js (< 8 MiB) covering 52/52 Sound Wall phonemes', () => {
    const audioRe = /^data:audio\/(?:mpeg|mp3);base64,[A-Za-z0-9+/=]+$/i;
    const packPath = path.join(ROOT, 'packets_story_trail_glossary.js');
    expect(fs.existsSync(packPath)).toBe(true);
    expect(fs.statSync(packPath).size).toBeLessThan(8 * 1024 * 1024);

    const glossaryPack = require(packPath);
    const kokoroBank = require(path.join(ROOT, 'packets_story_trail_kokoro_bank.js'));
    const extKeys = Object.keys(trailEngine.ARTICULATION_EXT_AUDIO_LINES || {});
    expect(extKeys).toHaveLength(35);

    extKeys.forEach((k) => {
      expect(glossaryPack.glossary[k], 'missing glossary pack mouth clip ' + k).toMatch(audioRe);
      expect(kokoroBank.glossary[k], 'missing kokoroBank glossary mouth clip ' + k).toMatch(audioRe);
    });
    // Preserves 195 gl:* + 51 morph:* + 35 mouth:* + 18 syltype/fam:* = 299 total
    expect(Object.keys(glossaryPack.glossary || {})).toHaveLength(299);

    // 100% of all 52 Sound Wall phonemes have playable pre-recorded mouth:* Aoede audio across companion + glossary
    const wallKeys = trailEngine.SOUND_WALL_GROUPS.flatMap((g) => g.items.map((it) => it.key));
    expect(wallKeys).toHaveLength(52);
    wallKeys.forEach((k) => {
      const cue = trailEngine.ARTICULATION_CUES[k];
      expect(cue, 'missing ARTICULATION_CUES for ' + k).toBeTruthy();
      const mk = 'mouth:' + cue.audioKey;
      const uri = (kokoroBank.companion && kokoroBank.companion[mk]) || (kokoroBank.glossary && kokoroBank.glossary[mk]);
      expect(uri, 'missing playable mouth audio for Sound Wall key ' + k + ' (' + mk + ')').toMatch(audioRe);
    });
  });

  it('plays extended glossary mouth:* Aoede clips on Sound Wall tiles (schwa, dh, air), has zero speechSynthesis, and syncs Wave 17 CSS in standalone HTML', () => {
    const kokoroBank = require(path.join(ROOT, 'packets_story_trail_kokoro_bank.js'));
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });
    const { window } = dom;
    const doc = window.document;
    const played = [];
    window.Audio = class FakeAudio {
      constructor(src) {
        this.src = src;
        this.playbackRate = 1;
        this.currentTime = 0;
      }
      play() {
        played.push({ src: this.src, rate: this.playbackRate });
        if (typeof this.onended === 'function') this.onended();
        return Promise.resolve();
      }
      pause() {}
    };
    window.AlloPacketStoryTrailVoices = kokoroBank;

    const host = doc.getElementById('host');
    const ctrl = trailEngine.mountStoryTrail(host, {
      initialConfig: { subject: 'phonics', words: ['ship', 'chip', 'chin', 'shin'], seed: 'w17-mouth-play' },
    });

    host.querySelector('[data-st-open-sound-wall="1"]').click();
    const dlg = doc.querySelector('dialog[open]');
    expect(dlg).toBeTruthy();

    // Extended mouth keys play their exact dedicated glossary Aoede clip (including dh -> mouth:dh, NOT fallback mouth:th)
    ['schwa', 'dh', 'air'].forEach((k) => {
      const tile = dlg.querySelector(`.st-sound-wall-tile[data-st-sw-key="${k}"]`);
      expect(tile).toBeTruthy();
      tile.click();
      const mouthBtn = dlg.querySelector(`[data-st-sw-mouth="1"][data-st-hear-mouth="${k}"]`);
      expect(mouthBtn).toBeTruthy();
      played.length = 0;
      mouthBtn.click();
      expect(played.length).toBe(1);
      expect(played[0].src).toBe(kokoroBank.glossary['mouth:' + k]);
    });

    // Standalone HTML stays compact, has zero speechSynthesis, and includes synced Wave 17 CSS
    const standalone = trailEngine.buildStandaloneStoryTrailHtml({
      subject: 'phonics',
      words: 'ship, chip, chin, shin',
      listening: 'read2',
      seed: 'w17-sa-css',
    });
    expect(/speechSynthesis|SpeechSynthesisUtterance/.test(standalone)).toBe(false);
    expect(standalone).toContain('.st-read-clue-btn');
    expect(standalone).toContain('.st-read-clue-legend');
    expect(standalone).toContain('.st-sw-filter-bar');
    expect(standalone).toContain('.st-sw-quiz-btn');

    ctrl.destroy();
  });
});
