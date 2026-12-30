// @vitest-environment jsdom
// Screen Reader Mode (srQuiet — quiet audio) in standalone exported offline student HTML packets.
import { describe, it, expect, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const read = (file) => readFileSync(file, 'utf8');

const core = new Function(read('word_sounds_core.js') + ';return createWordSoundsCore();')();
delete window.AlloWordSoundsTakeHome;
new Function(read('word_sounds_take_home_loader.js'))();
const TH = window.AlloWordSoundsTakeHome;
const verify = require('../packets_verify_core.js');
const pathwayBuilder = require('../packet_pathway_builder.js');
const mathBuilder = require('../packet_math_practice_builder.js');
const vocabBuilder = require('../packet_vocab_builder.js');

const wav = (tag) => {
  const b = Buffer.alloc(64);
  b.write('RIFF');
  b.write('WAVE', 8);
  b.write(String(tag).slice(0, 8), 44);
  return b.toString('base64');
};
const uri = (tag) => 'data:audio/wav;base64,' + wav(tag);

const BANKS = {
  isolation: { '1st': uri('q1'), '2nd': uri('q2'), '3rd': uri('q3') },
  phonemes: { k: uri('k'), a: uri('a'), t: uri('t'), m: uri('m'), p: uri('p'), s: uri('s') },
  instructions: {
    fb_great_job: uri('gj'),
    fb_try_again_listen: uri('ta'),
    inst_blending: uri('blend_inst'),
    which_word_did_you_hear: uri('which_w'),
  },
};

const makeWord = (w, position, correct, options) => ({
  word: w,
  targetWord: w,
  term: w,
  phonemes: w === 'cat' ? ['k', 'a', 't'] : ['m', 'a', 'p'],
  _ttsAssets: {
    [w]: { mime: 'audio/wav', base64: wav(w) },
    map: { mime: 'audio/wav', base64: wav('map') },
    sun: { mime: 'audio/wav', base64: wav('sun') },
  },
  activityItems: {
    isolation: { position, correctSound: correct, options },
    blending: { options: [w, 'map', 'sun'] },
  },
});

const opened = [];
afterEach(() => {
  while (opened.length) {
    try { opened.pop().close(); } catch (_) {}
  }
});

function openPacket(html, opts = {}) {
  const played = [];
  const spoken = [];
  const oscillators = [];
  let cancelCount = 0;
  const time = { t: 1000, wall: Date.UTC(2026, 11, 29, 12, 0, 0) };

  const dom = new JSDOM(html, {
    runScripts: 'dangerously',
    pretendToBeVisual: true,
    url: opts.url || 'https://packet.test/student.html',
    beforeParse(w) {
      w.Audio = class MockAudio {
        constructor(src) {
          this.src = src || '';
          this.currentTime = 1.25;
          this.paused = true;
          this.duration = 0.5;
        }
        play() {
          this.paused = false;
          played.push(this);
          return Promise.resolve();
        }
        pause() {
          this.paused = true;
        }
      };
      w.AudioContext = class MockAudioContext {
        constructor() { this.currentTime = 0; }
        createOscillator() {
          const osc = {
            type: 'sine',
            frequency: { setValueAtTime() {} },
            connect() {},
            start() { oscillators.push(osc); },
            stop() {},
          };
          return osc;
        }
        createGain() {
          return {
            gain: {
              value: 0,
              setValueAtTime() {},
              linearRampToValueAtTime() {},
              exponentialRampToValueAtTime() {},
              setTargetAtTime() {},
            },
            connect() {},
          };
        }
        close() {}
      };
      w.speechSynthesis = {
        speaking: false,
        pending: false,
        getVoices: () => [{ name: 'Local US', lang: 'en-US', localService: true, default: true }],
        speak(u) {
          this.speaking = true;
          spoken.push(u);
          if (typeof u.onstart === 'function') u.onstart();
        },
        cancel() {
          cancelCount += 1;
          this.speaking = false;
          this.pending = false;
        },
        addEventListener() {},
        removeEventListener() {},
      };
      w.SpeechSynthesisUtterance = class MockUtterance {
        constructor(text) {
          this.text = text;
          this.lang = '';
          this.rate = 1;
          this.voice = null;
          this.onstart = null;
          this.onend = null;
          this.onerror = null;
          this.onboundary = null;
        }
      };
      w.Blob = class MockBlob {
        constructor(parts, o) { this.body = parts.join(''); this.type = o && o.type; }
      };
      w.URL.createObjectURL = () => 'blob:test';
      w.URL.revokeObjectURL = () => {};
      w.HTMLAnchorElement.prototype.click = () => {};
      Object.defineProperty(w.performance, 'now', { configurable: true, value: () => time.t });
      w.Date.now = () => time.wall;
    },
  });

  const w = dom.window;
  const d = w.document;
  opened.push(w);
  const q = (sel) => d.querySelector(sel);
  const qa = (sel) => Array.from(d.querySelectorAll(sel));
  const tick = (ms) => { time.t += ms; time.wall += ms; };
  return {
    w,
    d,
    q,
    qa,
    tick,
    played,
    spoken,
    oscillators,
    getCancelCount: () => cancelCount,
    htmlEl: d.documentElement,
  };
}

function buildPhonicsPracticeHtml(extraLesson = {}) {
  const made = TH.lessonFromPack(
    [makeWord('cat', 0, 'k', ['k', 'a', 't', 'm']), makeWord('map', 2, 'p', ['m', 'a', 'p', 's'])],
    { core, banks: BANKS, activities: ['isolation'], title: 'Short a', lessonId: 'L-sr-quiet' },
  );
  const lesson = Object.assign({}, made.lesson, { createdAt: '2026-12-29T00:00:00.000Z' }, extraLesson);
  return TH.buildHtml(lesson, { core });
}

function loadPathwayRecordings() {
  const sandbox = {};
  for (const rel of ['packets_pathway_picture_audio.js', 'packets_pathway_book_audio/steps_01_04.js']) {
    runInNewContext(read(rel), { window: sandbox });
  }
  return {
    bookAudio: sandbox.AlloPathwayBookAudio,
    pictureAudio: sandbox.AlloPathwayPictureAudio,
    requireActivityAudio: true,
  };
}

describe('Offline exported student HTML packets — Screen Reader Mode (srQuiet)', () => {
  it('mounts keyboard-accessible toggle in Reading Tools, sets data-sr-quiet="1", suppresses auto audio/feedback, and still allows explicit Listen clicks', async () => {
    const html = buildPhonicsPracticeHtml();
    const t = openPacket(html);

    // Open Reading tools panel
    const aa = t.q('[data-tools-open]');
    expect(aa).not.toBeNull();
    aa.click();

    const srBtn = t.q('[data-tool-sr-quiet]');
    expect(srBtn).not.toBeNull();
    expect(srBtn.tagName).toBe('BUTTON');
    expect(srBtn.getAttribute('type')).toBe('button');
    expect(srBtn.textContent).toBe('Screen reader mode (quiet audio)');
    expect(srBtn.getAttribute('aria-pressed')).toBe('false');
    expect(t.htmlEl.getAttribute('data-sr-quiet')).toBeNull();

    // Inject an active DOM <audio> element to verify pause + reset on toggle
    const domAudio = t.d.createElement('audio');
    let domPaused = false;
    domAudio.pause = () => { domPaused = true; };
    domAudio.currentTime = 4.2;
    t.d.body.appendChild(domAudio);

    // Toggle srQuiet ON
    srBtn.click();
    expect(srBtn.getAttribute('aria-pressed')).toBe('true');
    expect(t.htmlEl.getAttribute('data-sr-quiet')).toBe('1');
    expect(domPaused).toBe(true);
    expect(domAudio.currentTime).toBe(0);

    // Start the practice — opening directions / autoHear MUST be suppressed
    const startBtn = t.qa('#app button').find((b) => /Start/i.test(b.textContent));
    expect(startBtn).toBeDefined();
    startBtn.click();
    // Skip name prompt if shown
    const skipName = t.qa('#app button').find((b) => /without a name|Continue/i.test(b.textContent));
    if (skipName) skipName.click();

    expect(t.played).toHaveLength(0);

    // Explicit click on a Listen / Hear word button STILL plays audio
    const hearWordBtn = t.qa('#app button').find((b) => /Hear the word|Listen/i.test(b.textContent));
    expect(hearWordBtn).toBeDefined();
    hearWordBtn.click();
    expect(t.played.length).toBeGreaterThanOrEqual(1);
    const afterListen = t.played.length;

    // Answer the question — automatic praise/retry audio is suppressed while aria-live feedback stays intact
    t.tick(400);
    const choiceBtns = t.qa('ul.choices li.choice button.primary');
    expect(choiceBtns.length).toBeGreaterThan(0);
    choiceBtns[0].click();
    expect(t.played.length).toBe(afterListen);
    const feedbackEl = t.q('[data-feedback]');
    expect(feedbackEl).not.toBeNull();
    expect(feedbackEl.textContent.trim().length).toBeGreaterThan(0);
  });

  it('cancels active speechSynthesis immediately on srQuiet toggle in Read Aloud packets while preserving explicit Read aloud click', () => {
    const mathLesson = mathBuilder.lessonFromMathPractice({ loader: TH, mode: 'ccc', factSet: 'mul-7', readAloud: true });
    const built = mathBuilder.buildMathPracticePacket({ lesson: mathLesson, loader: TH, readAloud: true });
    const t = openPacket(built.html);

    // Start the lesson
    const startBtn = t.qa('#app button').find((b) => /Start/i.test(b.textContent));
    startBtn.click();
    const skipName = t.qa('#app button').find((b) => /without a name|Continue/i.test(b.textContent));
    if (skipName) skipName.click();

    // Start reading aloud explicitly
    const raBtn = t.q('[data-read-aloud-btn]');
    expect(raBtn).not.toBeNull();
    raBtn.click();
    expect(t.spoken.length).toBeGreaterThanOrEqual(1);
    const cancelsBefore = t.getCancelCount();

    // Turn on Screen Reader Mode — must immediately cancel active speechSynthesis
    t.q('[data-tools-open]').click();
    const srBtn = t.q('[data-tool-sr-quiet]');
    srBtn.click();
    expect(t.htmlEl.getAttribute('data-sr-quiet')).toBe('1');
    expect(t.getCancelCount()).toBeGreaterThan(cancelsBefore);

    // Explicit click on Read aloud button still works while srQuiet is enabled
    const spokenBefore = t.spoken.length;
    raBtn.click();
    expect(t.spoken.length).toBe(spokenBefore + 1);
  });

  it('suppresses WebAudio chimes (playChime) and automatic help-ladder audio when srQuiet is enabled', () => {
    const made = TH.lessonFromPack(
      [makeWord('cat', 0, 'k', ['k', 'a', 't', 'm'])],
      { core, banks: BANKS, activities: ['isolation'], title: 'Teach Quiet', lessonId: 'L-hl-quiet', showLetters: true },
    );
    const clipId = Object.keys(made.lesson.audio)[0];
    const lesson = Object.assign({}, made.lesson, {
      createdAt: '2026-12-29T00:00:00.000Z',
      showLetters: true,
      helpPlan: { mode: 'dynamic', ladder: 'short' },
      teach: {
        sounds: {
          k: {
            sound: 'k',
            say: 'Make a quick /k/ sound.',
            key: 'cat',
            soundClip: clipId,
          },
        },
      },
    });
    const html = TH.buildHtml(lesson, { core });
    const t = openPacket(html);

    // Enable srQuiet before starting
    t.q('[data-tools-open]').click();
    t.q('[data-tool-sr-quiet]').click();
    expect(t.htmlEl.getAttribute('data-sr-quiet')).toBe('1');

    // Start
    t.qa('#app button').find((b) => /Start/i.test(b.textContent)).click();
    const skipName = t.qa('#app button').find((b) => /without a name|Continue/i.test(b.textContent));
    if (skipName) skipName.click();

    // Step through short help ladder misses until the teach moment opens
    for (let attempt = 0; attempt < 4 && !t.q('[data-teach-panel="1"]'); attempt += 1) {
      t.tick(400);
      const wrongBtn = t.qa('ul.choices li.choice button.primary').find(
        (b) => b.getAttribute('aria-disabled') !== 'true' && !/\/k\//i.test(b.textContent),
      );
      if (!wrongBtn) break;
      wrongBtn.click();
    }

    // Teach moment panel opened, zero WebAudio chime oscillators, zero auto-played clips
    expect(t.q('[data-teach-panel="1"]')).not.toBeNull();
    expect(t.oscillators).toHaveLength(0);
    expect(t.played).toHaveLength(0);

    // Explicit click on teach-panel "Play again" button STILL plays audio while srQuiet is enabled
    const replayTeachBtn = t.q('[data-teach-replay="1"]');
    expect(replayTeachBtn).not.toBeNull();
    replayTeachBtn.click();
    expect(t.played.length).toBeGreaterThanOrEqual(1);
  });

  it('suppresses synchronous adapter opening audio (blending) when srQuiet is enabled while keeping explicit option Listen clicks active', () => {
    const made = TH.lessonFromPack(
      [makeWord('cat', 0, 'k', ['k', 'a', 't', 'm'])],
      { core, banks: BANKS, activities: ['blending'], title: 'Blend Quiet', lessonId: 'L-blend-quiet' },
    );
    const html = TH.buildHtml(Object.assign({}, made.lesson, { createdAt: '2026-12-29T00:00:00.000Z' }), { core });
    const t = openPacket(html);

    t.q('[data-tools-open]').click();
    t.q('[data-tool-sr-quiet]').click();

    t.qa('#app button').find((b) => /Start/i.test(b.textContent)).click();
    const skipName = t.qa('#app button').find((b) => /without a name|Continue/i.test(b.textContent));
    if (skipName) skipName.click();

    // Synchronous blending opening sequence MUST be suppressed
    expect(t.played).toHaveLength(0);

    // Clicking an explicit option Listen button STILL plays audio
    const listenBtn = t.qa('ul.choices li.choice button').find((b) => /Listen/i.test(b.textContent) || /Listen/i.test(b.getAttribute('aria-label') || ''));
    expect(listenBtn).toBeDefined();
    listenBtn.click();
    expect(t.played.length).toBeGreaterThanOrEqual(1);
  });

  it('resets srQuiet cleanly back to false in shared-device Station Mode ("Ready for next student")', () => {
    const made = TH.lessonFromPack(
      [makeWord('cat', 0, 'k', ['k', 'a', 't', 'm'])],
      { core, banks: BANKS, activities: ['isolation'], title: 'Station Quiet', lessonId: 'L-station-quiet' },
    );
    const lesson = Object.assign({}, made.lesson, {
      createdAt: '2026-12-29T00:00:00.000Z',
      stationMode: true,
    });
    const html = TH.buildHtml(lesson, { core, stationMode: true });
    const t = openPacket(html);

    // Enable srQuiet
    t.q('[data-tools-open]').click();
    const srBtn = t.q('[data-tool-sr-quiet]');
    srBtn.click();
    expect(t.htmlEl.getAttribute('data-sr-quiet')).toBe('1');
    expect(srBtn.getAttribute('aria-pressed')).toBe('true');

    // Complete the 1-item practice
    t.qa('#app button').find((b) => /Start/i.test(b.textContent)).click();
    const skipName = t.qa('#app button').find((b) => /without a name|Continue/i.test(b.textContent));
    if (skipName) skipName.click();

    t.tick(400);
    const rightBtn = t.qa('ul.choices li.choice button.primary')[0];
    rightBtn.click();
    // If wrong, click through remaining choices until Next/Finish appears
    for (let i = 1; i < 4 && t.q('[data-next]').hidden; i += 1) {
      t.tick(400);
      const nextChoice = t.qa('ul.choices li.choice button.primary').find((b) => b.getAttribute('aria-disabled') !== 'true');
      if (nextChoice) nextChoice.click();
    }
    t.q('[data-next]').click();

    // Click "Ready for next student"
    const nextStudentBtn = t.q('[data-station-next]');
    expect(nextStudentBtn).not.toBeNull();
    nextStudentBtn.click();

    // srQuiet must be cleanly reset to false for the next learner
    expect(t.htmlEl.getAttribute('data-sr-quiet')).toBeNull();
    expect(t.q('[data-tool-sr-quiet]').getAttribute('aria-pressed')).toBe('false');
  });

  it('passes strict packets_verify_core.js closed check and hygiene across audio-only, math read-aloud, and vocab packets', () => {
    const phonicsHtml = buildPhonicsPracticeHtml({ stationMode: true });
    const mathLesson = mathBuilder.lessonFromMathPractice({ loader: TH, mode: 'ccc', factSet: 'mul-7', readAloud: true });
    const mathHtml = mathBuilder.buildMathPracticePacket({ lesson: mathLesson, loader: TH, readAloud: true }).html;
    const vocabDefs = [
      { word: 'orbit', def: 'the curved path around a star or planet', example: 'Earth travels in an orbit around the sun.' },
      { word: 'gravity', def: 'the force that pulls objects toward each other', example: 'Gravity keeps our feet on the ground.' },
      { word: 'crater', def: 'a bowl-shaped dent on a moon or planet', example: 'A crater formed when a space rock hit the moon.' },
      { word: 'solar', def: 'having to do with the sun', example: 'Solar panels collect energy from sunlight.' },
    ];
    const vocabRows = vocabDefs.map((row, idx) => ({
      word: row.word,
      key: row.word,
      base: row.word,
      def: row.def,
      example: row.example,
      wrong: vocabDefs
        .filter((_, j) => j !== idx)
        .map((other) => ({ id: other.word, word: other.word, def: other.def, from: 'own' })),
      blank: null,
    }));
    const vocabLesson = vocabBuilder.lessonFromVocab({
      title: 'Science Words',
      rows: vocabRows,
      types: ['meaning'],
      readAloud: true,
      loader: TH,
    });
    const vocabBuilt = vocabBuilder.buildVocabPacket({
      lesson: vocabLesson,
      rows: vocabRows,
      readAloud: true,
      loader: TH,
    });

    for (const [label, html] of [
      ['phonics-station', phonicsHtml],
      ['math-read-aloud', mathHtml],
      ['vocab-read-aloud', vocabBuilt.html],
    ]) {
      const report = verify.verifyPacket(html);
      expect([report.ok, report.kind, report.result, report.script.verdict], label).toEqual([true, 'packet', 'closed', 'agree']);
      expect(report.counts, label).toMatchObject({ notExpected: 0, look: 0 });
      expect(html, label).toContain("connect-src 'none'");
      expect(html, label).toContain('Screen reader mode (quiet audio)');
      expect(html, label).not.toMatch(/\binnerHTML\b|\bouterHTML\b|\binsertAdjacentHTML\b/);
    }

    // Audio-only phonics file must NEVER include speechSynthesis
    expect(phonicsHtml).not.toMatch(/\bspeechSynthesis\b/);
  });
});

describe('Standalone Guided Reading Pathway offline window (packet_pathway_builder.js) — srQuiet', () => {
  it('toggles srQuiet, cancels speech/audio, suppresses auto-clue audio, preserves explicit Listen clicks, and clears on turn end', () => {
    const recordings = loadPathwayRecordings();
    const html = pathwayBuilder.buildOfflineWindowHtml({ currentStep: 1, learnerCode: 'Demo', ...recordings });

    // Strict CSP & hygiene checks
    expect(html).toContain("connect-src 'none'");
    expect(html).not.toMatch(/\binnerHTML\b|\bouterHTML\b|\binsertAdjacentHTML\b/);
    expect(html).not.toMatch(/\sstyle="/);
    // All <svg> tags have aria-hidden="true"
    const svgs = html.match(/<svg\b[^>]*>/gi) || [];
    expect(svgs.length).toBeGreaterThan(0);
    for (const tag of svgs) {
      expect(tag).toContain('aria-hidden="true"');
    }

    const t = openPacket(html, { url: 'file:///pathway.html' });

    const srBtn = t.q('#pw-sr-quiet');
    expect(srBtn).not.toBeNull();
    expect(srBtn.textContent).toBe('Screen reader mode (quiet audio)');
    expect(srBtn.getAttribute('aria-pressed')).toBe('false');
    expect(t.htmlEl.getAttribute('data-sr-quiet')).toBeNull();

    // Start playing a picture word clip, and add an active DOM <audio>
    t.q('[data-replay-picture="cat"]').click();
    expect(t.played.length).toBeGreaterThanOrEqual(1);
    const activeClip = t.played[t.played.length - 1];
    expect(activeClip.paused).toBe(false);

    const domAudio = t.d.createElement('audio');
    let domPaused = false;
    domAudio.pause = () => { domPaused = true; };
    domAudio.currentTime = 3.5;
    t.d.body.appendChild(domAudio);

    const cancelsBefore = t.getCancelCount();
    srBtn.click();
    expect(srBtn.getAttribute('aria-pressed')).toBe('true');
    expect(t.htmlEl.getAttribute('data-sr-quiet')).toBe('1');
    expect(activeClip.paused).toBe(true);
    expect(domPaused).toBe(true);
    expect(domAudio.currentTime).toBe(0);
    expect(t.getCancelCount()).toBeGreaterThan(cancelsBefore);
    expect(t.q('#pw-audio-status').textContent).toContain('Screen reader mode on');

    // Clicking a wrong answer transitions to guided phase WITHOUT auto-playing reader.listen()
    const playedBeforeMiss = t.played.length;
    t.q('[data-picture-word="bed"]').click();
    expect(t.played.length).toBe(playedBeforeMiss);

    // Explicit click on phoneme Listen button STILL plays audio while srQuiet is enabled
    const listenPhonemeBtn = t.q('[data-pw-listen="phoneme"]');
    expect(listenPhonemeBtn).not.toBeNull();
    listenPhonemeBtn.click();
    expect(t.played.length).toBe(playedBeforeMiss + 1);

    // Clear this turn removes data-sr-quiet cleanly
    t.q('#pw-end').click();
    t.q('#pw-end-confirm').click();
    expect(t.htmlEl.getAttribute('data-sr-quiet')).toBeNull();
  });

  it('keeps mirrored desktop/web-app/public copies byte-identical to root files', () => {
    for (const file of ['word_sounds_take_home_loader.js', 'packet_pathway_builder.js']) {
      expect(read('desktop/web-app/public/' + file), file).toBe(read(file));
    }
  });
});
