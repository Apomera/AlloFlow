import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import crypto from 'node:crypto';
import { JSDOM } from 'jsdom';
import { presentCopies } from './helpers/build_mirrors.js';

const ROOT = process.cwd();
const MIRROR_DIRS = presentCopies([
  ROOT,
  path.join(ROOT, 'desktop', 'web-app', 'public'),
  path.join(ROOT, 'desktop', 'web-app', 'build'),
  path.join(ROOT, 'desktop', 'app-build'),
]);

const WAVE54_FILES = [
  'packets-print-cards.js',
  'packets_sound_teach_studio.js',
  'packet_aac_builder.js',
  'packets_quiz_export.js',
];

function sha256(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

function loadScriptIntoCtx(ctx, file) {
  vm.runInContext(fs.readFileSync(path.join(ROOT, file), 'utf8'), ctx, { filename: file });
}

function makeBaseCtx() {
  const ctx = {
    console,
    Date,
    Math,
    JSON,
    Array,
    Object,
    String,
    Number,
    Boolean,
    RegExp,
    Error,
    Uint8Array,
    TextEncoder,
    TextDecoder,
    setTimeout,
    clearTimeout,
    URL,
    Blob,
    encodeURIComponent,
    decodeURIComponent,
    btoa: (s) => Buffer.from(s, 'binary').toString('base64'),
    atob: (s) => Buffer.from(s, 'base64').toString('binary'),
  };
  ctx.window = ctx;
  ctx.self = ctx;
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  return ctx;
}

describe('Wave 54: Audio, Speech & Switch-Scan pagehide/Escape Lifecycle + Quiz CSV Tab/CR Parity', () => {
  it('Offline Student Quiz with Read-Aloud cancels speech on pagehide and guarded Escape (passes verifyPacket HEADLINE.closed) and neutralizes tab/CR CSV cells', async () => {
    const ctx = makeBaseCtx();
    loadScriptIntoCtx(ctx, 'packets_verify_core.js');
    loadScriptIntoCtx(ctx, 'packets_quiz_export.js');
    const verify = ctx.AlloPacketVerify;
    const qe = ctx.AlloPacketQuizExport;

    const items = [
      { type: 'mc', prompt: 'Which fraction is larger?', options: ['3/4', '2/3'], correct: '3/4' },
    ];
    const htmlWithRa = qe.buildOfflineStudentQuizHtml('Read-Aloud Check', items, {
      readAloud: true,
      verifyCore: verify,
    });
    const audit = verify.verifyPacket(htmlWithRa);
    expect(audit.headline).toBe(verify.HEADLINE.closed);
    expect((audit.findings || []).filter((f) => f.cls !== 'expected in this kind of file')).toEqual([]);

    // Non-read-aloud quiz must stay strictly zero-speech
    const htmlNoRa = qe.buildOfflineStudentQuizHtml('Silent Check', items, {
      readAloud: false,
      verifyCore: verify,
    });
    expect(htmlNoRa).not.toContain('speechSynthesis');
    expect(verify.verifyPacket(htmlNoRa).headline).toBe(verify.HEADLINE.closed);

    // Live JSDOM test of Read-Aloud Escape guard + pagehide cancel
    const dom = new JSDOM(htmlWithRa, { url: 'file:///C:/Packets/quiz.html', runScripts: 'dangerously' });
    const w = dom.window;
    const d = w.document;
    let cancelCount = 0;
    let speaking = true;
    Object.defineProperty(w, 'speechSynthesis', {
      configurable: true,
      value: {
        get speaking() { return speaking; },
        getVoices: () => [{ localService: true, lang: 'en-US' }],
        speak: () => { speaking = true; },
        cancel: () => { cancelCount++; speaking = false; },
      },
    });
    w.SpeechSynthesisUtterance = function (t) { this.text = t; };

    // Repeat and modifier Escape must be ignored
    d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', repeat: true, cancelable: true }));
    d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', ctrlKey: true, cancelable: true }));
    d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', isComposing: true, cancelable: true }));
    expect(cancelCount).toBe(0);

    // Real Escape stops active speech
    const escEv = new w.KeyboardEvent('keydown', { key: 'Escape', cancelable: true });
    d.dispatchEvent(escEv);
    expect(escEv.defaultPrevented).toBe(true);
    expect(cancelCount).toBe(1);

    // pagehide cancels speech even when triggered on navigation
    speaking = true;
    w.dispatchEvent(new w.Event('pagehide'));
    expect(cancelCount).toBe(2);

    // Spreadsheet CSV neutralizes leading-whitespace formula and pipe cells, and both CSV guards include leading tab/CR
    const csv = qe.exportQuizAsCsv([
      { type: 'mc', prompt: ' =SUM(1,2)', options: ['|EXEC()', '+1+1', 'safe'], correct: 'safe' },
    ]);
    expect(csv.charCodeAt(0)).toBe(0xfeff);
    expect(csv).toContain("'=SUM(1,2)");
    expect(csv).toContain("'- EXEC()");
    expect(csv).toContain("'+1+1");
    expect(htmlWithRa).toContain('if(/^[ \\t\\r\\n]*[=+\\-@|]|^[\\t\\r]/.test(s))s="\'"+s;');
  });

  it('Offline AAC Communication Board stops switch scanning and cancels speechSynthesis on pagehide while remaining verifyPacket HEADLINE.closed', () => {
    const ctx = makeBaseCtx();
    loadScriptIntoCtx(ctx, 'packets_verify_core.js');
    loadScriptIntoCtx(ctx, 'word_sounds_take_home_loader.js');
    loadScriptIntoCtx(ctx, 'packet_aac_builder.js');
    const verify = ctx.AlloPacketVerify;
    const aac = ctx.AlloPacketAac;

    const st = aac.starters()[0];
    const built = aac.buildAacPacket({
      title: 'Wave 54 AAC Lifecycle Board',
      skipStartScreen: true,
      defaultScanMode: 'auto',
      defaultScanMs: 1200,
      folders: st.folders,
    });
    const html = built.html || built;
    const audit = verify.verifyPacket(html);
    expect(audit.headline).toBe(verify.HEADLINE.closed);
    expect((audit.findings || []).filter((f) => f.cls !== 'expected in this kind of file')).toEqual([]);

    let cancelCalls = 0;
    const dom = new JSDOM(html, {
      url: 'file:///C:/Packets/aac.html',
      runScripts: 'dangerously',
      beforeParse(win) {
        Object.defineProperty(win, 'speechSynthesis', {
          configurable: true,
          value: {
            getVoices: () => [{ localService: true, lang: 'en-US' }],
            speak: () => {},
            cancel: () => { cancelCalls++; },
            addEventListener: () => {},
            removeEventListener: () => {},
          },
        });
        win.SpeechSynthesisUtterance = function (t) { this.text = t; };
      },
    });
    const w = dom.window;
    const d = w.document;

    const scanBtn = Array.from(d.querySelectorAll('button')).find((b) => /switch scan|start scan/i.test(b.textContent || ''));
    expect(scanBtn).toBeTruthy();
    scanBtn.click();
    expect(scanBtn.getAttribute('aria-pressed')).toBe('true');

    const beforeCancel = cancelCalls;
    w.dispatchEvent(new w.Event('pagehide'));
    expect(scanBtn.getAttribute('aria-pressed')).toBe('false');
    expect(cancelCalls).toBeGreaterThan(beforeCancel);
  });

  it('Offline Sound Teaching Deck, Offline Audio Companion, and live Print Cards / Sound Teach studio wire pagehide audio & timer teardown', async () => {
    const studio = require(path.join(ROOT, 'packets_sound_teach_studio.js'));
    const teachLines = require(path.join(ROOT, 'packets_sound_teach_lines_en.js'));
    const pcApi = require(path.join(ROOT, 'packets-print-cards.js'));

    const fakeClip = 'data:audio/mpeg;base64,SUQzBAAAAAA=';
    const fakePhoneme = 'data:audio/wav;base64,UklGRg==';

    // 1. Exported offline Sound Teaching Deck pauses active Audio on pagehide
    const mSh = studio.buildBeatModel('sh', { confused: 'ch' });
    const teachClips = {};
    for (const k of teachLines.audioTexts()) teachClips[k] = fakeClip;
    const deckHtml = studio.buildOfflineTeachHtml([mSh], {
      teach: teachClips,
      phonemes: { sh: fakePhoneme, ch: fakePhoneme },
    }, { title: 'Wave 54 Sound Deck' });

    const deckDom = new JSDOM(deckHtml, { url: 'file:///C:/Packets/sound-deck.html', runScripts: 'dangerously' });
    const dw = deckDom.window;
    let deckPaused = 0;
    dw.Audio = function () {
      this.play = () => Promise.resolve();
      this.pause = () => { deckPaused++; };
    };
    const watchBtn = Array.from(dw.document.querySelectorAll('button')).find((b) => /watch|play/i.test(b.textContent || ''));
    expect(watchBtn).toBeTruthy();
    watchBtn.click();
    await new Promise((r) => setTimeout(r, 10));
    const deckPausedBefore = deckPaused;
    dw.dispatchEvent(new dw.Event('pagehide'));
    expect(deckPaused).toBeGreaterThan(deckPausedBefore);

    // 2. Exported offline Audio Companion stops playback & pauses Audio on pagehide
    const acHtml = pcApi.buildAudioCompanionHtml({
      title: 'Wave 54 Audio Companion',
      sections: [{ label: 'Words', count: 1 }],
      items: [{
        id: 'i1',
        numInSection: 1,
        sectionLabel: 'Words',
        label: '1',
        script: 'ship',
        promptClips: [],
        mainClips: ['w1'],
        choiceClips: [],
        scored: true,
      }],
      audio: { w1: fakeClip },
    });
    const acDom = new JSDOM(acHtml, { url: 'file:///C:/Packets/audio-companion.html', runScripts: 'dangerously' });
    const aw = acDom.window;
    let acPaused = 0;
    aw.Audio = function () {
      this.play = () => Promise.resolve();
      this.pause = () => { acPaused++; };
    };
    const playBtn = Array.from(aw.document.querySelectorAll('button')).find((b) => /play item/i.test(b.textContent || ''));
    expect(playBtn).toBeTruthy();
    playBtn.click();
    await new Promise((r) => setTimeout(r, 10));
    expect(playBtn.textContent).toBe('Playing...');
    const acPausedBefore = acPaused;
    aw.dispatchEvent(new aw.Event('pagehide'));
    expect(acPaused).toBeGreaterThan(acPausedBefore);
    expect(playBtn.textContent).toBe('Play item');

    // 3. Live studio & Print Cards source contracts for pagehide teardown
    const pcSrc = fs.readFileSync(path.join(ROOT, 'packets-print-cards.js'), 'utf8');
    expect(pcSrc).toContain("win.addEventListener('pagehide', function () {\n        stopAudioPlayback();\n        stopDiAudio();\n        stopDiTimer();\n      });");
    const stSrc = fs.readFileSync(path.join(ROOT, 'packets_sound_teach_studio.js'), 'utf8');
    expect(stSrc).toContain("wBind.addEventListener('pagehide', stopPlayback);");
    expect(stSrc).toContain("wUnbind.removeEventListener('pagehide', stopPlayback);");
  });

  it('maintains 4-copy SHA-256 mirror parity across all 4 Wave 54 deliverables', () => {
    for (const file of WAVE54_FILES) {
      const rootHash = sha256(path.join(MIRROR_DIRS[0], file));
      for (let i = 1; i < MIRROR_DIRS.length; i++) {
        const destPath = path.join(MIRROR_DIRS[i], file);
        expect(fs.existsSync(destPath), `Missing mirror ${destPath}`).toBe(true);
        expect(sha256(destPath), `SHA-256 mismatch for ${file} in ${MIRROR_DIRS[i]}`).toBe(rootHash);
      }
    }
  });
});
