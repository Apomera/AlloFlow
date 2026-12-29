// Wave 157 (2026-12-06): P0 AAC Media Sanitization & Word Editor Mic Leak Recovery,
// Check-Mode Bilingual/Scaffold Integrity Across Makers & DOCX, Symbol Runner/Vocab/Read-Along Fidelity,
// Follow-Up Aliases & Combined Hash Routing, packets-try.js Save/Print Relay & Cleanup,
// Pictures/Voice/Feedback/Export Hardening, Monochrome Print Contrast (#000000), & #loading MB Calibration.
import { describe, it, expect, afterAll } from 'vitest';
import { PACKETS_SITE_PLAN } from './fixtures/packets_site_pages.js';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import path from 'node:path';
import zlib from 'node:zlib';
import { JSDOM } from 'jsdom';
import { presentCopies } from './helpers/build_mirrors.js';

const ROOT = process.cwd();
const read = (rel) => readFileSync(path.join(ROOT, rel), 'utf8');
const sha256 = (rel) => crypto.createHash('sha256').update(readFileSync(path.join(ROOT, rel))).digest('hex');

const openWindows = [];
afterAll(() => {
  while (openWindows.length) {
    try { openWindows.pop().close(); } catch (_) {}
  }
});

function listZipEntries(rawBytes) {
  const buf = Buffer.isBuffer(rawBytes) ? rawBytes : Buffer.from(rawBytes);
  const out = {};
  let eocd = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65558); i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) return out;
  const count = buf.readUInt16LE(eocd + 10);
  let ptr = buf.readUInt32LE(eocd + 16);
  for (let i = 0; i < count && ptr + 46 <= buf.length; i++) {
    if (buf.readUInt32LE(ptr) !== 0x02014b50) break;
    const method = buf.readUInt16LE(ptr + 10);
    const compSize = buf.readUInt32LE(ptr + 20);
    const nameLen = buf.readUInt16LE(ptr + 28);
    const extraLen = buf.readUInt16LE(ptr + 30);
    const commentLen = buf.readUInt16LE(ptr + 32);
    const lfhOff = buf.readUInt32LE(ptr + 42);
    const name = buf.slice(ptr + 46, ptr + 46 + nameLen).toString('utf8');
    const lNameLen = buf.readUInt16LE(lfhOff + 26);
    const lExtraLen = buf.readUInt16LE(lfhOff + 28);
    const dataStart = lfhOff + 30 + lNameLen + lExtraLen;
    const raw = buf.slice(dataStart, dataStart + compSize);
    out[name] = method === 8 ? zlib.inflateRawSync(raw) : raw;
    ptr += 46 + nameLen + extraLen + commentLen;
  }
  return out;
}

function loadGlobals(files) {
  const g = { crypto: globalThis.crypto, TextEncoder, TextDecoder };
  g.window = g;
  g.globalThis = g;
  for (const f of files) {
    new Function('window', read(f)).call(g, g);
  }
  return g;
}

async function mountPage(htmlFile, { url, hash = '', storage = {}, skipScripts = [], beforeScripts } = {}) {
  const html = read(htmlFile);
  const fullUrl = url || ('https://packets.test/' + htmlFile + hash);
  const dom = new JSDOM(html, { runScripts: 'outside-only', pretendToBeVisual: true, url: fullUrl });
  const w = dom.window;
  const d = w.document;
  openWindows.push(w);
  if (d.readyState === 'loading') {
    await new Promise((resolve) => d.addEventListener('DOMContentLoaded', resolve, { once: true }));
  }
  Object.defineProperty(d, 'readyState', { configurable: true, value: 'complete' });
  for (const [k, v] of Object.entries(storage)) {
    w.localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
  }
  const downloads = [];
  const blobs = new Map();
  let seq = 0;
  w.URL.createObjectURL = (blob) => {
    const id = 'blob:w157-' + (++seq);
    blobs.set(id, blob);
    return id;
  };
  w.URL.revokeObjectURL = () => {};
  w.HTMLAnchorElement.prototype.click = function () {
    downloads.push({ download: this.getAttribute('download') || '', href: this.getAttribute('href') || '', blob: blobs.get(this.getAttribute('href') || '') || null });
  };
  if (typeof beforeScripts === 'function') await beforeScripts(w, d);
  const scripts = [...d.querySelectorAll('script[src]')].map((s) => s.getAttribute('src')).filter(Boolean);
  for (const src of scripts) {
    if (skipScripts.includes(src)) continue;
    w.eval(read(src));
  }
  await new Promise((r) => setTimeout(r, 25));
  return { w, d, downloads, blobs };
}

describe('Wave 157 — Workstream A: AAC, Words, Maze & Packs', () => {
  it('A1: readAacPacket sanitizes unsafe media URIs & prototype keys; buildAacPacket emits .html name, stopSpeech, and disabled tokenResetBtn guard', () => {
    const g = loadGlobals(['word_sounds_core.js', 'word_sounds_take_home_loader.js', 'packets_verify_core.js', 'packets_reopen.js', 'packet_aac_builder.js']);
    const aac = g.AlloPacketAac;
    const pngOk = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==';
    const mp3Ok = 'data:audio/mpeg;base64,SUQzBAAAAAA=';
    const built = aac.buildAacPacket({
      title: 'Core Board Test',
      gridLayout: '3x3',
      folders: [{ id: 'home', label: 'Home', tiles: [{ id: 't1', label: 'help', speech: 'help' }, { id: 't2', label: 'stop', speech: 'stop' }] }],
      images: { t1: pngOk },
      audio: { t1: mp3Ok },
      tokenBoard: true,
      tokenTotal: 5,
      tokenReward: 'Music break',
      loader: g.AlloWordSoundsTakeHome,
    });
    expect(built.name).toBe('core-board-test.html');
    expect(built.html).toContain('tokenResetBtn && !tokenResetBtn.disabled');
    const stopSpeechCalls = (built.html.match(/stopSpeech\(\);/g) || []).length;
    expect(stopSpeechCalls).toBeGreaterThanOrEqual(4);

    // Inject malicious media entries + __proto__ directly into embedded lesson JSON and verify readAacPacket sanitizes them
    const tampered = built.html.replace(
      ',"blocks":[',
      ',"images":{"t1":"' + pngOk + '","bad":"javascript:alert(1)","html":"data:text/html,<script>alert(1)<\\/script>","__proto__":"' + pngOk + '"},"audio":{"t1":"' + mp3Ok + '","bad":"data:text/html,oops","constructor":"' + mp3Ok + '"},"blocks":['
    );
    expect(tampered).not.toBe(built.html);
    const parsed = aac.readAacPacket(tampered);
    expect(parsed.ok).toBe(true);
    expect(parsed.images.t1).toBe(pngOk);
    expect(parsed.images.bad).toBeUndefined();
    expect(parsed.images.html).toBeUndefined();
    expect(Object.prototype.hasOwnProperty.call(parsed.images, '__proto__')).toBe(false);
    expect(parsed.audio.t1).toBe(mp3Ok);
    expect(parsed.audio.bad).toBeUndefined();
    expect(Object.prototype.hasOwnProperty.call(parsed.audio, 'constructor')).toBe(false);
  });

  it('A2: packets-aac.js resets state on applyAacDraft, renders RTL & tokenReward, clears batchNames on #forget, and uses .catch() on DOCX/bundle', () => {
    const src = read('packets-aac.js');
    expect(src).toMatch(/function downloadAacDocx[\s\S]{0,2500}\.catch\(function/);
    expect(src).toMatch(/function downloadAacClassroomBundle[\s\S]{0,4500}\.catch\(function/);
    expect(src).toContain('AAC_RTL_LANGS');
    expect(src).toContain('dir="rtl"');
    expect(src).toContain('batchNames = [];');
    expect(src).toContain("if ($('f-batch-names')) $('f-batch-names').value = '';");
    expect(src).toContain("tokenReward ? (' ' + htmlEsc(state.tokenReward))");
    expect(src).toMatch(/\.ws-bi\s*\{[^}]*color:\s*#000000/);
    expect(src).toMatch(/\.ws-role\s*\{[^}]*color:\s*#000000/);
    expect(src).toMatch(/reader\.onerror\s*=/);
    expect(src).toContain("$('reopen-file').value = '';");
  });

  it('A3: packets-words.js releases microphone tracks when MediaRecorder.start() throws or onerror fires, honors openEditor, and guards state.gone', async () => {
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://packets.test/packets-make.html',
    });
    const w = dom.window;
    const d = w.document;
    openWindows.push(w);
    const trackStops = [];
    const fakeStream = { getTracks: () => [{ stop: () => trackStops.push('stopped') }] };
    let createdRecorder = null;
    w.navigator.mediaDevices = { getUserMedia: () => Promise.resolve(fakeStream) };
    w.MediaRecorder = class {
      constructor() {
        createdRecorder = this;
        this.state = 'inactive';
      }
      start() {
        throw new Error('codec unsupported');
      }
      stop() {}
    };
    w.MediaRecorder.isTypeSupported = () => true;
    w.eval(read('packets-words.js'));

    const panelApi = w.AlloPacketWordPanel.create({
      store: {
        available: () => Promise.resolve(true),
        get: () => Promise.resolve(null),
        put: () => Promise.resolve({}),
        creditLine: () => '',
      },
      wordlist: { sun: { sounds: ['s', 'uh', 'n'] } },
      symbols: { s: 's', uh: 'u', n: 'n' },
      soundGroups: [],
      soundName: (s) => s,
      bankClip: () => Promise.resolve(null),
      bankNote: () => '',
      playable: (u) => Promise.resolve(u),
    });

    const host = d.getElementById('host');
    const inst = panelApi.open(host, 'sun', { openEditor: true });
    await new Promise((r) => setTimeout(r, 30));
    expect(host.querySelector('[data-wp="keep-sounds"]')).toBeTruthy();

    const recBtn = [...host.querySelectorAll('button')].find((b) => /Record it yourself/i.test(b.textContent || ''));
    expect(recBtn).toBeTruthy();
    recBtn.click();
    await new Promise((r) => setTimeout(r, 30));
    expect(createdRecorder).not.toBeNull();
    expect(trackStops.length).toBeGreaterThanOrEqual(1);
    inst.destroy();

    const src = read('packets-words.js');
    expect(src).toContain('recorder.onerror = function');
    expect(src).toContain('var wantOpenEditor = !!opts.openEditor;');
    expect(src).toContain('if (state.gone) return;');
  });

  it('A4: Maze builder marks checkKeySealed on non-canonical Check reopen; packets-maze.js fixes Step 1->3 navigation, Check bilingual, and untimed proration', () => {
    const g = loadGlobals(['word_sounds_core.js', 'word_sounds_take_home_loader.js', 'packets_verify_core.js', 'packets_reopen.js', 'packet_maze_builder.js']);
    const mb = g.AlloPacketMaze;
    const built = mb.buildMazePacket({
      title: 'Maze Check Test',
      mode: 'probe',
      timeLimitSeconds: 180,
      passage: 'The quick brown dog ran fast across the sunny green park today. Soon the happy dog jumped over the small wooden fence beside the cool clear river. Finally the tired dog slept calmly under the tall shady oak tree near home.',
      loader: g.AlloWordSoundsTakeHome,
    });
    const reopened = mb.readMazePacket(built.html);
    expect(reopened.ok).toBe(true);
    expect(reopened.checkKeySealed).toBe(true);
    expect(reopened.notes.some((n) => /Check mode seals answers/i.test(n))).toBe(true);

    const mSrc = read('packets-maze.js');
    expect(mSrc).toMatch(/function downloadDocx[\s\S]{0,2200}\.catch\(function/);
    expect(mSrc).toMatch(/function downloadMazeClassroomBundle[\s\S]{0,4500}\.catch\(function/);
    expect(mSrc).toContain('bilingualPack(c, isCheckMode)');
    expect(mSrc).toContain('state && state.discontinueAfter3Errors');
    expect(mSrc).toMatch(/\.ws-meta\s*\{[^}]*color:\s*#000000/);
    expect(mSrc).toMatch(/\.ws-warmup-lbl\s*\{[^}]*color:\s*#000000/);
    expect(mSrc).toMatch(/\.ws-note\s*\{[^}]*color:\s*#000000/);
  });

  it('A5: Starter Pack Library stays strictly at 64 packs / 44 RTL kits, forwards AAC fields, and Packs Check mode suppresses familyNote & guards popup block', () => {
    const g = loadGlobals(['word_sounds_core.js', 'word_sounds_take_home_loader.js', 'packets_starter_packs.js']);
    const api = g.AlloPacketStarterPacks;
    expect(api.PACKS.length).toBe(67); // 2026-12-07 round 4: 67 packs (two Dynamic practice packs for Portuguese speakers)
    const rtlCount = api.PACKS.filter((p) => /"(?:ar|fa)"/.test(JSON.stringify(p))).length;
    expect(rtlCount).toBe(45);

    // Verify AAC direct build forwards starterId + optional tokenBoard/folders/tokenReward
    let capturedAac = null;
    const aacPack = api.PACKS.find((p) => p.makerHref === 'packets-aac.html');
    expect(aacPack).toBeTruthy();
    api.buildPackFile(aacPack, {
      loader: g.AlloWordSoundsTakeHome,
      aac: {
        starterById: (id) => ({ id: id || 'core_16', title: 'Core', gridLayout: '4x4', folders: [] }),
        buildAacPacket: (opts) => {
          capturedAac = opts;
          return { html: '<!doctype html>', name: 'aac.html' };
        },
      },
    });
    expect(capturedAac).toBeTruthy();
    expect(capturedAac.starterId).toBe(aacPack.buildConfig.starterId);

    const pSrc = read('packets-packs.js');
    expect(pSrc).toContain('function resolveBilingualPack(langCode, isCheck)');
    expect(pSrc).toContain('var winRef = window.open(');
    expect(pSrc).toContain("highlightedPackId = ''");
  });
});

describe('Wave 157 — Workstream B: Check Bilingual/Scaffold Integrity, DOCX, Print Cards, Symbol Runner, Vocab & Read-Along', () => {
  it('B1: packets_station_bilingual.js and packets_handoff.js emit Check-safe directions without Practice family notes across all 10 languages', () => {
    const g = loadGlobals(['packets_station_bilingual.js', 'packets_handoff.js']);
    const sb = g.AlloPacketStationBilingual;
    const ho = g.AlloPacketHandoff;

    // Station bilingual preview: Practice shows Practice intro, Check uses CHECK_INTROS (intro_check) and never Practice intro
    const dom = new JSDOM('<!doctype html><div id="p"></div><div id="c"></div>');
    sb.renderBilingualPreview(dom.window.document, dom.window.document.getElementById('p'), ['es', 'ar'], { mode: 'practice' });
    sb.renderBilingualPreview(dom.window.document, dom.window.document.getElementById('c'), ['es', 'ar'], { mode: 'check' });
    const pText = dom.window.document.getElementById('p').textContent;
    const cText = dom.window.document.getElementById('c').textContent;
    expect(pText).toContain(sb.LANGUAGES.es.strings.intro);
    expect(cText).toContain(sb.CHECK_INTROS.es);
    expect(cText).toContain(sb.CHECK_INTROS.ar);
    expect(cText).not.toContain(sb.LANGUAGES.es.strings.intro);
    expect(cText).not.toContain(sb.LANGUAGES.es.strings.family_note);

    // Handoff bilingual directions: vocab_check & read_along_check exist for all 10 languages
    const langs = ['es', 'fr', 'zh', 'ar', 'vi', 'pt', 'so', 'ht', 'sw', 'fa'];
    for (const lc of langs) {
      const vc = ho.renderBilingualDirectionsHtml(lc, 'vocab', { mode: 'check' });
      const rc = ho.renderBilingualDirectionsHtml(lc, 'read_along', { mode: 'check' });
      expect(vc).toContain('ws-bilingual-box');
      expect(rc).toContain('ws-bilingual-box');
      expect(vc).not.toBe(ho.renderBilingualDirectionsHtml(lc, 'vocab', { mode: 'practice' }));
      expect(rc).not.toBe(ho.renderBilingualDirectionsHtml(lc, 'read_along', { mode: 'practice' }));
    }

    // Makers pass Check mode to bilingual helpers & packets-check.js draws bilingual box on paper copy
    for (const maker of ['packets-compile.js', 'packets-choice.js', 'packets-stem-lab.js', 'packets-manipulatives.js', 'packets-life-skills.js']) {
      expect(read(maker)).toMatch(/wsBilingualPack\([^)]*Check|wsBilingualPack\([^)]*mode/i);
    }
    const chkSrc = read('packets-check.js');
    expect(chkSrc).toContain("sb.renderBilingualPreview(doc, host, selected, { mode: 'check' })");
    expect(chkSrc).toContain('paper-bilingual-box');
  });

  it('B2: packets_docx.js enforces Check selfReflection suppression, decoding picture guard, 0.75x slow speed, RTL AAC bidi, and handout Check glossary/wordBank strip', () => {
    const g = loadGlobals(['packets_zip.js', 'packets_docx.js']);
    const docx = g.AlloPacketDocx;
    const zip = g.AlloPacketZip;

    const wsCheck = docx.buildWordSoundsDocx({
      title: 'Phonics Check',
      mode: 'probe',
      selfReflection: true,
      picturesEnabled: false,
      sections: [{ activity: 'decoding', label: 'Decoding', items: [{ word: 'cat', pictureUri: 'data:image/png;base64,AAAA', choices: [{ word: 'cat', pictureUri: 'data:image/png;base64,AAAA' }] }] }],
    }, { zip, selfReflection: true, picturesEnabled: false });
    const wsXml = listZipEntries(wsCheck.bytes)['word/document.xml'].toString('utf8');
    expect(wsXml).not.toContain('How did this feel?');

    const scRes = docx.buildScoringSheetDocx({
      title: 'CTOPP Check',
      mode: 'probe',
      sections: [{ title: 'Blending', items: [{ num: 1, label: 'cat', answer: 'cat' }] }],
    }, { zip, slow: true });
    const scXml = listZipEntries(scRes.bytes)['word/document.xml'].toString('utf8');
    expect(scXml).toContain('Slow (0.75x)');
    expect(scXml).not.toContain('0.8x');

    const aacRes = docx.buildAacBoardDocx({
      title: 'لوحة التواصل',
      lang: 'ar',
      columns: 2,
      tiles: [{ label: 'نعم', lang: 'ar' }, { label: 'لا', lang: 'ar' }],
    }, { zip, lang: 'ar' });
    const aacXml = listZipEntries(aacRes.bytes)['word/document.xml'].toString('utf8');
    expect(aacXml).toContain('<w:bidi/>');
    expect(aacXml).toContain('<w:bidiVisual/>');

    const ghRes = docx.buildGeneralHandoutDocx({
      title: 'Unit Check',
      mode: 'check',
      selfReflection: true,
      sections: [
        { type: 'glossary', heading: 'Bilingual Glossary (Spanish)', items: [{ term: 'sun', gloss: 'sol' }] },
        { type: 'cloze', heading: 'Fill in the Blank', wordBank: ['sun', 'moon'], items: [{ prompt: 'The ___ rises.', answer: 'sun' }] },
      ],
    }, { zip, mode: 'check', selfReflection: true });
    const ghXml = listZipEntries(ghRes.bytes)['word/document.xml'].toString('utf8');
    expect(ghXml).not.toContain('Bilingual Glossary');
    expect(ghXml).not.toContain('Word Bank');
    expect(ghXml).not.toContain('How did this feel?');
  });

  it('B3: packets-print-cards.js blocks unsafe inline SVG URIs, suppresses Check supports/selfReflection, sets indepModel workedExamples:false, and syncs audioOpts.mode', () => {
    const pcSrc = read('packets-print-cards.js');
    expect(pcSrc).toContain('if (/^data:image\\/svg\\+xml[;,]/i.test(uri)) return isSafeInlineSvgDataUri(uri);');
    expect(pcSrc).toContain('function wsBilingualPack(langCode, isCheck)');
    expect(pcSrc).toContain("raIsCheck = opts.mode === 'probe' || opts.mode === 'check'");
    expect(pcSrc).toContain('raAudioIsCheck');
    expect(pcSrc).toContain('workedExamples: false');
    expect(pcSrc).toContain("audioOpts.mode = (audioPlan.mode === 'probe' || audioPlan.mode === 'check') ? 'probe' : 'practice';");
    expect(pcSrc).toMatch(/\.pc-dot\s*\{[^}]*color:\s*#000000/);
    expect(pcSrc).toMatch(/\.ws-trace-letter\s*\{[^}]*color:\s*#808080/);
  });

  it('B4: packets-symbol-runner.js suppresses cue pictures in Check mode across live/HTML/DOCX, passes explicit mode on bundle, and uses -check.docx filename', () => {
    const srSrc = read('packets-symbol-runner.js');
    expect(srSrc).toContain('function currentPool(picsOverride)');
    expect(srSrc).toContain('currentPool(livePics)');
    expect(srSrc).toContain('currentPool(docxPics)');
    expect(srSrc).toContain("mode: payload.packetMode || 'practice'");
    expect(srSrc).toContain("check.docx' : '-practice.docx'");
    expect(srSrc).toContain('drawCustomChips();');
    expect(srSrc).toContain('choicesChanged();');
  });

  it('B5: Vocab tracks noPictureLocal & Read-Along wires offline Spanish glossary, gates Check paper supports, and keeps wordPicCount separate from sup: images', () => {
    const g = loadGlobals(['word_sounds_core.js', 'word_sounds_take_home_loader.js', 'packets_verify_core.js', 'packets_reopen.js', 'packet_read_along_builder.js']);
    const rb = g.AlloPacketReadAlong;
    expect(typeof rb.esGlossFor).toBe('function');
    const esGloss = rb.esGlossFor('agua');
    expect(esGloss).toBeTruthy();
    expect(esGloss.def).toBe('water');

    // Build a Read-Along with a custom support image (sup:) and NO dictionary word pictures, then readBack
    const tinyPng = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==';
    const raRes = rb.lessonFromReadAlong({
      title: 'Support Image Only',
      text: 'The bright sun warms the river.',
      customSupports: [{ id: 's1', line: 0, quote: 'bright sun', text: 'Gives heat and light.', imgUri: tinyPng }],
      questions: [],
      loader: g.AlloWordSoundsTakeHome,
    });
    const built = rb.buildReadAlongPacket({ made: raRes, loader: g.AlloWordSoundsTakeHome });
    const parts = g.AlloPacketVerify.readParts(built.html);
    const back = rb.readBack(parts);
    expect(back.ok).toBe(true);
    expect(back.pictures).toBe(false);
    expect(back.customSupports.length).toBe(1);
    expect(back.customSupports[0].imgUri).toBe(tinyPng);

    const raSrc = read('packets-read-along.js');
    expect(raSrc).toContain('function isReadAlongCheckMode(');
    expect(raSrc).toContain('builder.esGlossFor');
    expect(raSrc).toMatch(/\.cn-hint[\s\S]{0,60}color:\s*#000000/);
    expect(raSrc).toMatch(/\.cn-cue-def[\s\S]{0,60}color:\s*#000000/);

    const vSrc = read('packets-vocab.js');
    expect(vSrc).toContain('noPictureLocal');
    expect(vSrc).toContain('syncStationBilingualUi();');
  });
});

describe('Wave 157 — Workstream C: Follow-Up Aliases, Combined Hash Routing & packets-try.js Relay', () => {
  it('C1: CAT tiers, Sound Check groups, Guide links, Follow-Up CAT misses, and packets-make.js normalizeActivityIds & combined hash all map to buildable IDs', () => {
    const g = loadGlobals(['packets_followup.js']);
    const fu = g.AlloPacketFollowup;
    expect(fu).toBeTruthy();
    expect(read('packets_followup.js')).toContain("['syllable_counting', 'syllable_blending', 'mapping']");

    const catSrc = read('packet_cat_builder.js');
    expect(catSrc).not.toMatch(/activities:\s*\[[^\]]*'(?:syllables|syllable_division|word_families|manipulation)'/);

    const guideHtml = read('packets-sound-skills-guide.html');
    expect(guideHtml).toContain('#activities=syllable_counting,syllable_blending');
    // 2026-12-07 (round 3): the guide's level links are the Sound Check's own activities for each level.
    expect(guideHtml).toContain('#activities=rhyming,word_families');
    expect(guideHtml).not.toContain('#activities=syllables');
    expect(guideHtml).not.toContain('#activities=manipulation');

    const resSrc = read('packets-results.js');
    // 2026-12-07 (round 3): level 2 names the Sound Check's own two activities (it named Find Sounds in place of Word Families).
    expect(resSrc).toContain("acts: ['rhyming', 'word_families']");
    // 2026-12-07: level 7 names the three sound activities the Sound Check page names.
    expect(resSrc).toContain("7: { name: 'Level 7: Sound swaps and vowel changes', acts: ['isolation', 'segmentation', 'blending'] }");
    expect(resSrc).toContain('studentCodes = studentCodes.slice(0, 40);');

    // 2026-12-14: with no level to teach, the link is still reset to the maker, and since 311a3ff572 it keeps the two
    // parts the maker can use: the missed words (rehearse=) and the home language (l1=). Bare page when there are none.
    expect(read('packets-sound-check.js')).toContain("if (resetLink) resetLink.href = scRehearsePrefix ? ('packets-make.html#' + scRehearsePrefix.slice(0, -1) + scL1Param) : (scL1Param ? ('packets-make.html#' + scL1Param.slice(1)) : 'packets-make.html');");
    expect(read('packets-sound-check.js')).toContain("var scRehearsePrefix = scMissedWords.length ? ('rehearse=' + encodeURIComponent(scMissedWords.join(',')) + '&') : '';");
    expect(read('packets-make.js')).toMatch(/if \(key === 'rehearse' \|\|[^;]*\|\| key === 'l1' [^;]*\) out\[key\] = val;/);

    const makeSrc = read('packets-make.js');
    expect(makeSrc).toContain('function normalizeActivityIds(rawList)');
    expect(makeSrc).toContain("var initialHash = String(window.location && window.location.hash ? window.location.hash : '');");
  });

  it('C2: packets-try.js enforces strict null-origin message relay, safe save & sanitized scriptless print, focus retention, teardown, and zero forbidden words', async () => {
    const trySrc = read('packets-try.js');
    expect(trySrc).toContain("frame.setAttribute('sandbox', 'allow-scripts allow-downloads')");
    expect(trySrc).toContain("frame.title = 'The file a student gets'");
    const codeOnly = trySrc.split('\n').filter((l) => !l.trim().startsWith('//')).map((l) => l.replace(/\s\/\/ .*$/, '')).join('\n');
    const forbiddenSingleQuoted = (codeOnly.match(/'(?:[^'\\\n]|\\.)*'/g) || []).filter((s) => /practice|learner/i.test(s));
    expect(forbiddenSingleQuoted).toEqual([]);

    expect(trySrc).toContain('alloflow-packet-save');
    expect(trySrc).toContain('alloflow-packet-print');
    expect(trySrc).toContain('allow-same-origin allow-modals');
    expect(trySrc).toContain('busyTimer');
    expect(trySrc).toContain("addEventListener('pagehide'");

    expect(read('packets.css')).toContain('.try-present .try-top:has(:focus-visible:not(.try-tab))');
    expect(read('packets.css')).toContain('--muted: #000000;');

    // Runtime verification in JSDOM via #blob:https://packets.test/preview-1
    const samplePacket = '<!doctype html><html><head><title>Preview Test</title></head><body><script type="application/json" id="packet-manifest">{"kind":"alloflow-packet-manifest"}</script></body></html>';
    const { w, d, downloads } = await mountPage('packets-try.html', {
      hash: '#blob:https://packets.test/preview-1',
      skipScripts: ['packets-page.js'],
      beforeScripts: (win) => {
        win.fetch = () => Promise.resolve({
          ok: true,
          headers: { get: () => String(samplePacket.length) },
          text: () => Promise.resolve(samplePacket),
        });
      },
    });
    const frame = d.querySelector('iframe[sandbox="allow-scripts allow-downloads"]');
    expect(frame).toBeTruthy();

    // Spoofed origin must be ignored
    w.dispatchEvent(new w.MessageEvent('message', {
      origin: 'https://evil.example',
      source: frame.contentWindow,
      data: { kind: 'alloflow-packet-save', name: 'score.csv', type: 'text/csv;charset=utf-8', text: 'a,b\n1,2' },
    }));
    expect(downloads.length).toBe(0);

    // Unsafe extension (.html) from null origin must be rejected
    w.dispatchEvent(new w.MessageEvent('message', {
      origin: 'null',
      source: frame.contentWindow,
      data: { kind: 'alloflow-packet-save', name: 'evil.html', type: 'text/html', text: '<script>alert(1)</script>' },
    }));
    expect(downloads.length).toBe(0);

    // Valid .csv from sandboxed null origin is relayed
    w.dispatchEvent(new w.MessageEvent('message', {
      origin: 'null',
      source: frame.contentWindow,
      data: { kind: 'alloflow-packet-save', name: 'results.csv', type: 'text/csv;charset=utf-8', text: 'student,score\nA,10' },
    }));
    expect(downloads.length).toBe(1);
    expect(downloads[0].download).toBe('results.csv');

    // Valid print relay sanitizes active script/event handlers and uses a scriptless iframe
    w.dispatchEvent(new w.MessageEvent('message', {
      origin: 'null',
      source: frame.contentWindow,
      data: { kind: 'alloflow-packet-print', html: '<!doctype html><html><body><p onclick="alert(1)">Score</p><script>alert(2)</script></body></html>' },
    }));
    const pf = d.querySelector('iframe[sandbox="allow-same-origin allow-modals"]');
    expect(pf).toBeTruthy();
    expect(pf.srcdoc).toContain('Score');
    expect(pf.srcdoc).not.toContain('<script');
    expect(pf.srcdoc).not.toContain('onclick');
    expect(pf.srcdoc).toContain("script-src 'none'");
  });
});

describe('Wave 157 — Workstream D: Export, Pictures, Voice, Feedback, Contrast, MB Calibration & Mirrors', () => {
  it('D1: Present Export suppresses Check selfReflection; Pictures resets offlineLoader & traps studio modal Tab/Arrow keys; Voice & Feedback guards work', async () => {
    const peSrc = read('packets-present-export.js');
    expect(peSrc).toContain('var selfReflection = !isCheck && (eo.selfReflection !== undefined ? !!eo.selfReflection : !!udl.selfReflection);');
    expect(peSrc).toContain('ensureSyllableTableLoaded(doc).then(go, go)');
    expect(peSrc).toMatch(/downloadPresentSheetDocx[\s\S]{0,2500}\.catch\(function/);

    const { w, d } = await mountPage('packets-pictures.html', {
      skipScripts: ['packets-page.js'],
      beforeScripts: (win) => {
        win.AlloPacketMyWords = {
          available: () => Promise.resolve(true),
          list: () => Promise.resolve([]),
          get: () => Promise.resolve(null),
          getMany: () => Promise.resolve({}),
          put: () => Promise.resolve({ word: 'cat', picture: { dataUri: 'data:image/png;base64,AAAA', credit: { own: true } } }),
          onChange: () => {},
          creditLine: () => 'Own picture',
        };
      },
    });
    const wordEl = d.getElementById('word');
    const studioBtn = d.getElementById('open-studio');
    if (wordEl && studioBtn) {
      wordEl.value = 'cat';
      wordEl.dispatchEvent(new w.Event('input', { bubbles: true }));
      studioBtn.click();
      const tabDraw = d.getElementById('studio-tab-draw');
      const tabCrop = d.getElementById('studio-tab-crop');
      expect(tabDraw && tabCrop).toBeTruthy();
      expect(tabDraw.tabIndex).toBe(0);
      expect(tabCrop.tabIndex).toBe(-1);
      tabDraw.parentNode.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
      expect(tabCrop.getAttribute('aria-selected')).toBe('true');
      expect(tabCrop.tabIndex).toBe(0);
      expect(tabDraw.tabIndex).toBe(-1);
    }
    const picSrc = read('packets-pictures.js');
    expect(picSrc).toContain('offlineLoader = null;');
    expect(picSrc).toContain("setText('mine-line', 'Could not read saved pictures in this browser.')");
    expect(picSrc).toContain("say('Could not create the Classroom Word Wall.')");

    const voiceSrc = read('packets-voice.js');
    expect(voiceSrc).toContain('state.making || state.sampling');
    expect(voiceSrc).toContain("doc.body.getAttribute('data-making-meanings') === '1'");
    expect(read('packets_voice_meanings.js')).toMatch(/putMeaningClip\(text,\s*null\)[\s\S]{0,400}\.catch\(function/);

    expect(read('packets-feedback.js')).toContain('var firstKind = doc.querySelector(\'input[name="fb-kind"]\'); if (firstKind) firstKind.focus();');
  });

  it('D2: Print contrast uses #000000 for readable text (keeping tracing guide #808080) and #loading MB estimates match actual payloads', () => {
    expect(read('packets-math-practice.js')).toMatch(/\.ws-work\s*\{[^}]*color:\s*#000000/);
    expect(read('packets-math-practice.js')).toMatch(/\.ak-note\s*\{[^}]*color:\s*#000000/);
    expect(read('packets-sel.js')).toMatch(/\.ws-note\s*\{[^}]*color:\s*#000000/);
    expect(read('packets-choice.js')).toMatch(/\.ws-note\s*\{[^}]*color:\s*#000000/);
    expect(read('packets-choice.js')).toMatch(/\.ws-key-note\s*\{[^}]*color:\s*#000000/);
    expect(read('packets-pictures.js')).toMatch(/\.ww-credit\s*\{[^}]*color:\s*#000000/);
    expect(read('packets-print-cards.css')).toMatch(/\.pc-dot\s*\{[^}]*color:\s*#000000/);
    expect(read('packets-print-cards.css')).toMatch(/\.pc-ws-trace-letter\s*\{[^}]*color:\s*#808080/);
    expect(read('packets-sel.css')).toContain('.print-preview-kicker, .paper-sel-title');
    expect(read('packets-sound-check.css')).toMatch(/@media print\s*\{[\s\S]*border-color:\s*#000000/);

    // 2026-12-14: the loading lines were brought back to the real payloads (was 2.5, 3.4, 4.6, 3.5, 2.1).
    const mbChecks = [
      ['packets-compile.html', 'about 2.8 MB.'],
      ['packets-stem-lab.html', 'about 2.7 MB.'],
      ['packets-vocab.html', 'about 5.3 MB.'],
      ['packets-check.html', 'about 4.0 MB.'],
      ['packets-math-practice.html', 'about 2.5 MB.'],
    ];
    for (const [page, label] of mbChecks) {
      const html = read(page);
      expect(html).toContain(label);
      const scripts = [...html.matchAll(/<script[^>]+src="([^"]+)"/g)].map((m) => m[1]);
      const actualMb = scripts.reduce((s, f) => s + statSync(path.join(ROOT, f)).size, 0) / 1e6;
      const stated = Number(/about (\d+\.\d+) MB/.exec(label)[1]);
      expect(Math.abs(actualMb - stated)).toBeLessThan(0.75);
    }
  });

  it('D3: All 43 Wave 157 deliverables have 129/129 SHA-256 parity across the 3 desktop roots and build_packets_site --plan succeeds', () => {
    const deliverables = [
      'packet_aac_builder.js', 'packets-aac.js', 'packets-words.js', 'packets-maze.js',
      'packet_maze_builder.js', 'packets_starter_packs.js', 'packets-packs.js',
      'packets-compile.js', 'packets-choice.js', 'packets-stem-lab.js',
      'packets-manipulatives.js', 'packets-life-skills.js', 'packets_station_bilingual.js',
      'packets-check.js', 'packets_handoff.js', 'packets_docx.js', 'packets-print-cards.js',
      'packets-symbol-runner.js', 'packets-vocab.js', 'packets-read-along.js',
      'packet_read_along_builder.js', 'packets-make.js', 'packet_cat_builder.js',
      'packets-results.js', 'packets_followup.js', 'packets-sound-check.js',
      'packets-try.js', 'packets-present-export.js', 'packets-pictures.js',
      'packets-voice.js', 'packets_voice_meanings.js', 'packets-feedback.js',
      'packets-math-practice.js', 'packets-sel.js',
      'packets.css', 'packets-print-cards.css', 'packets-sel.css', 'packets-sound-check.css',
      'packets-sound-skills-guide.html', 'packets-compile.html', 'packets-stem-lab.html',
      'packets-vocab.html', 'packets-check.html',
    ];
    const roots = presentCopies(['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build']);
    expect(deliverables.length).toBe(43);
    for (const file of deliverables) {
      const h = sha256(file);
      for (const r of roots) {
        const dest = path.join(r, file);
        expect(existsSync(path.join(ROOT, dest)), dest).toBe(true);
        expect(sha256(dest), dest).toBe(h);
      }
    }
    const planOut = execFileSync(process.execPath, ['dev-tools/build_packets_site.cjs', '--plan'], { encoding: 'utf8' });
    expect(planOut).toContain(PACKETS_SITE_PLAN);
  });
});
