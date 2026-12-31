// @vitest-environment jsdom
// Wave 19 Regression Suite (2026-12-31):
// Track 1: 6-Language Bilingual Core AAC Starters + Vertex Gemini 3.8 Flash TTS AAC Studio Bank
// Track 2: AlloPedia K-3 Weighted Sentence Sync, Instant Cross-Category Search, Live A+ Toggle & Dark Mode
// Track 3: Offline Visual Math Practice / Exit Checks Studio Audio + Toggle/Escape Stop & Semantic Spoken Math
// Track 4: VPAT 2.5Rev + IT Brief Audio/Offline Refresh + Math Routines Export Disclosure Fix
import { afterEach, describe, expect, it, vi } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const sha = (rel) => createHash('sha256').update(fs.readFileSync(path.join(ROOT, rel))).digest('hex');

const opened = [];
afterEach(() => {
  while (opened.length) {
    try { opened.pop().close(); } catch (_) {}
  }
  vi.restoreAllMocks();
});

const SAMPLE_MP3_URI = 'data:audio/mpeg;base64,//uQxAAAAAAAAAAAAAAAAAAAAAAAWGluZwAAAA8AAAACAAACcQCA';

describe('Wave 19 — Multilingual AAC Studio Audio, AlloPedia Deep Reader, Spoken Math & Procurement Sync', () => {
  it('Track 1: ships 9 AAC starters (5 parallel 4x4 Bilingual Core boards across EN/ES/FR/PT/AR RTL/SO) + 166-clip 6-language Gemini studio audio bank with VerifyCore closed parity', () => {
    const aac = require(path.join(ROOT, 'packet_aac_builder.js'));
    const verifyCore = require(path.join(ROOT, 'packets_verify_core.js'));
    const stationBilingual = require(path.join(ROOT, 'packets_station_bilingual.js'));
    delete globalThis.AlloWordSoundsTakeHome;
    new Function(read('word_sounds_take_home_loader.js'))();
    const loader = globalThis.AlloWordSoundsTakeHome;

    const starters = aac.starters();
    expect(starters).toHaveLength(9);
    const bilingualIds = [
      'bilingual_core_en_es',
      'bilingual_core_en_fr',
      'bilingual_core_en_pt',
      'bilingual_core_en_ar',
      'bilingual_core_en_so',
    ];
    for (const id of bilingualIds) {
      const st = aac.starterById(id);
      expect(st, `starter ${id}`).toBeTruthy();
      expect(st.gridLayout).toBe('4x4');
      expect(st.folders).toHaveLength(2);
      expect(st.folders[0].tiles).toHaveLength(12);
      expect(st.folders[1].tiles).toHaveLength(12);
    }

    // Studio AAC audio bank exists, has 166 clips across all 6 languages, zero secrets, and matches mirror
    const bankPath = path.join(ROOT, 'packets_aac_audio_bank.js');
    expect(fs.existsSync(bankPath)).toBe(true);
    const bankSrc = read('packets_aac_audio_bank.js');
    expect(bankSrc).not.toMatch(/[A-Za-z]:\\Users\\|\/Users\/|[\\/]Downloads[\\/]|gserviceaccount\.com|BEGIN PRIVATE KEY/i);
    const bankDom = new JSDOM('<!doctype html><html><body></body></html>', { runScripts: 'outside-only' });
    opened.push(bankDom.window);
    bankDom.window.eval(bankSrc);
    const bank = bankDom.window.AlloPacketAacAudioBank;
    expect(bank).toBeTruthy();
    expect(bank.clipCount).toBe(166);
    expect(bank.langs).toEqual(['ar', 'en', 'es', 'fr', 'pt', 'so']);
    expect(Object.keys(bank.clips)).toHaveLength(166);

    // Hydrate every bilingual starter with the 6-language studio bank -> 100% tile coverage & VerifyCore HEADLINE.closed
    for (const id of bilingualIds) {
      const st = aac.starterById(id);
      const folders = aac.normalizeFolders(st.folders);
      const audio = {};
      const hyd = aac.hydrateTilesAudio(folders, audio, null, { studioBank: bank });
      expect(hyd.hydratedCount, `${id} hydrated clips`).toBe(24);
      expect(hyd.studioHydratedCount, `${id} studio clips`).toBe(24);
      expect(hyd.coveredAllCount, `${id} covered all clips`).toBe(24);
      const built = aac.buildAacPacket({
        title: st.title,
        starterId: st.id,
        gridLayout: st.gridLayout,
        lang: st.lang,
        folders: hyd.folders,
        audio: hyd.audio,
        homeLanguages: st.defaultHomeLanguages,
        loader,
        stationBilingual,
      });
      const rep = verifyCore.verifyPacket(built.html);
      expect(rep.result, `${id} verifyPacket closed`).toBe('closed');
      expect(rep.counts.notExpected, `${id} unexpected`).toBe(0);
      expect(rep.counts.sounds, `${id} embedded studio clips`).toBeGreaterThanOrEqual(24);
    }

    expect(sha('packets_aac_audio_bank.js')).toBe(sha(path.join('desktop', 'web-app', 'public', 'packets_aac_audio_bank.js')));
    expect(sha('packet_aac_builder.js')).toBe(sha(path.join('desktop', 'web-app', 'public', 'packet_aac_builder.js')));
    expect(sha('packets-aac.html')).toBe(sha(path.join('desktop', 'web-app', 'public', 'packets-aac.html')));
    expect(sha('packets-aac.js')).toBe(sha(path.join('desktop', 'web-app', 'public', 'packets-aac.js')));
  });

  it('Track 2: AlloPedia K-3 supports weighted sentence spans, instant 6-language search, live A+ larger text, dark mode, and 3-way mirror parity', () => {
    const api = require(path.join(ROOT, 'allopedia_k3_articles.js'));
    expect(typeof api.searchArticles).toBe('function');
    expect(typeof api.computeSentenceSpans).toBe('function');

    // Accent-insensitive & bilingual cross-category search
    const lobsterEn = api.searchArticles('lobster', 'en');
    expect(lobsterEn.length).toBeGreaterThanOrEqual(1);
    expect(lobsterEn[0].id).toBe('american-lobster');
    const esAccented = api.searchArticles('buho', 'es');
    expect(esAccented.some((a) => a.id === 'snowy-owl')).toBe(true);
    const arHits = api.searchArticles('قلبك', 'ar');
    expect(arHits.some((a) => a.id === 'amazing-heart')).toBe(true);
    const soHits = api.searchArticles('wadnaha', 'so');
    expect(soHits.some((a) => a.id === 'amazing-heart')).toBe(true);

    // Weighted sentence spans reserve title prefix offset and scale proportionally with length
    const spans = api.computeSentenceSpans([{ text: 'Short.' }, { text: 'A considerably longer sentence, with commas, that requires significantly more reading time.' }], 'Title');
    expect(spans[0].start).toBeGreaterThan(0);
    expect(spans[1].end - spans[1].start).toBeGreaterThan((spans[0].end - spans[0].start) * 2.5);
    expect(spans[1].end).toBeCloseTo(1, 5);

    const css = read('allopedia/reader.css');
    expect(css).toContain('@media (prefers-color-scheme:dark)');
    expect(css).toContain('.ap-reader.ap-text-lg');
    expect(sha('allopedia_k3_articles.js')).toBe(sha(path.join('desktop', 'web-app', 'public', 'allopedia_k3_articles.js')));
    expect(sha('allopedia-k3.html')).toBe(sha(path.join('desktop', 'web-app', 'public', 'allopedia-k3.html')));
  });

  it('Track 3: Visual Math Practice / Secondary DI Exit Checks embed studio audio + Escape/toggle Read Aloud cleanly, and Quiz/Math Practice speak math semantically', () => {
    const vp = require(path.join(ROOT, 'packets_math_visual_practice.js'));
    const mr = require(path.join(ROOT, 'packets_math_render.js'));
    const vc = require(path.join(ROOT, 'packets_verify_core.js'));
    const sb = require(path.join(ROOT, 'packets_station_bilingual.js'));

    // 1. Visual Math Practice with embedded Gemini studio clip passes VerifyCore closed, plays embedded clip, and stops on Escape
    const vpHtml = vp.buildHtml({
      mode: 'check',
      prefix: 'sec',
      title: 'Secondary Math Exit Check',
      studioTitle: 'Ratios & Double Number Lines',
      homeLang: 'es',
      stationBilingual: sb,
      mathRender: mr,
      verifyCore: vc,
      items: [{
        id: 'sec-1',
        prompt: 'Solve: 3/4 + (-1/2) = ?',
        target: '1/4',
        answerKind: 'fraction',
        audio: SAMPLE_MP3_URI,
      }],
    });
    expect(vpHtml).toContain("media-src data:;");
    const vpRep = vc.verifyPacket(vpHtml, 'sec-exit-check.html');
    expect(vpRep.headline).toBe(vc.HEADLINE.closed);
    expect((vpRep.findings || []).filter((f) => f.cls !== 'expected in this kind of file')).toHaveLength(0);

    const playedSrcs = [];
    let pausedCount = 0;
    const dom = new JSDOM(vpHtml, {
      url: 'https://packets.local/sec-exit-check.html',
      runScripts: 'dangerously',
      pretendToBeVisual: true,
      beforeParse(w) {
        w.Audio = class MockAudio {
          constructor(src) { this.src = src; this.paused = true; this.currentTime = 0; }
          play() { this.paused = false; playedSrcs.push(this.src); return Promise.resolve(); }
          pause() { this.paused = true; pausedCount += 1; }
        };
      },
    });
    opened.push(dom.window);
    const d = dom.window.document;
    expect(d.getElementById('vp-home-banner')).not.toBeNull();
    d.getElementById('vp-start').click();
    const speakBtn = d.querySelector('button.vp-speak');
    expect(speakBtn).not.toBeNull();
    expect(speakBtn.getAttribute('aria-pressed')).toBe('false');
    speakBtn.click();
    expect(playedSrcs).toEqual([SAMPLE_MP3_URI]);
    expect(speakBtn.getAttribute('aria-pressed')).toBe('true');
    expect(d.getElementById('vp-stop-read').hidden).toBe(false);
    // Pressing Escape stops audio immediately
    d.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(pausedCount).toBeGreaterThanOrEqual(1);
    expect(speakBtn.getAttribute('aria-pressed')).toBe('false');
    expect(d.getElementById('vp-stop-read').hidden).toBe(true);

    // 2. All 4 Secondary Math DI Exit Checks forward bilingual homeLang & produce VerifyCore closed HTML
    const ratio = require(path.join(ROOT, 'packets_ratio_teach_studio.js'));
    const coord = require(path.join(ROOT, 'packets_coord_teach_studio.js'));
    const geom = require(path.join(ROOT, 'packets_geom_teach_studio.js'));
    const dataS = require(path.join(ROOT, 'packets_data_teach_studio.js'));
    const exitChecks = [
      ['ratio', ratio.buildRatioExitCheckHtml(ratio.parseRatioLines('2:3 = ?:6'), 'Ratios', { homeLang: 'es' })],
      ['coord', coord.buildCoordExitCheckHtml(coord.parseCoordLines('plot (-3, 4)'), 'Coords', { homeLang: 'es' })],
      ['geom', geom.buildGeomExitCheckHtml(geom.parseGeomLines('comp 35'), 'Geom', { homeLang: 'es' })],
      ['data', dataS.buildDataExitCheckHtml(dataS.parseDataLines('mean: 4, 6, 8'), 'Data', { homeLang: 'es' })],
    ];
    for (const [name, html] of exitChecks) {
      expect(html.length, `${name} exit check HTML`).toBeGreaterThan(2000);
      expect(html, `${name} exit check read aloud`).toContain('vp-speak');
      expect(vc.verifyPacket(html, `${name}-ec.html`).headline, `${name} closed`).toBe(vc.HEADLINE.closed);
    }

    // 3. Math Practice Read-Aloud wrapper speaks fractions, negatives, exponents, roots, inequalities & abs semantically (serialized standalone)
    const mp = require(path.join(ROOT, 'packet_math_practice_builder.js'));
    delete globalThis.AlloWordSoundsTakeHome;
    new Function(read('word_sounds_take_home_loader.js'))();
    const mpLesson = mp.lessonFromMathPractice({
      loader: globalThis.AlloWordSoundsTakeHome,
      mode: 'ccc',
      factSet: 'add-make-10',
      readAloud: true,
    });
    const mpBuilt = mp.buildMathPracticePacket({
      lesson: mpLesson,
      loader: globalThis.AlloWordSoundsTakeHome,
      readAloud: true,
    });
    expect(mpBuilt.html).toContain('the absolute value of');
    expect(mpBuilt.html).toContain('three fourths');
    expect(mpBuilt.html).toContain('is less than or equal to');
    expect(vc.verifyPacket(mpBuilt.html, 'mp-spoken.html').headline).toBe(vc.HEADLINE.closed);

    // 4. Offline Quiz Read Aloud normalizes complex math expressions while preserving plain English prose
    const qe = require(path.join(ROOT, 'packets_quiz_export.js'));
    const qHtml = qe.buildOfflineStudentQuizHtml(
      'Spoken Math Quiz',
      'Evaluate -5 + x² when x ≤ 3 and √16 = 4 | *1/2 | 2 3/4 | well-known',
      { readAloud: true, verifyCore: vc }
    );
    const qSpoken = [];
    const qDom = new JSDOM(qHtml, {
      url: 'https://packets.local/q-spoken.html',
      runScripts: 'dangerously',
      beforeParse(w) {
        w.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } };
        w.speechSynthesis = {
          getVoices: () => [{ name: 'Local', lang: 'en-US', localService: true }],
          speak: (u) => qSpoken.push(u.text),
          cancel: () => {},
        };
      },
    });
    opened.push(qDom.window);
    qDom.window.document.querySelector('button.q-speak').click();
    expect(qSpoken).toHaveLength(1);
    expect(qSpoken[0]).toContain('negative 5 plus x squared');
    expect(qSpoken[0]).toContain('is less than or equal to 3');
    expect(qSpoken[0]).toContain('square root of 16 equals 4');
    expect(qSpoken[0]).toContain('one half');
    expect(qSpoken[0]).toContain('2 and three fourths');
    expect(qSpoken[0]).toContain('well-known');
  });

  it('Track 4: VPAT, IT Brief, and Math Routines export disclosure fix are coherent and 100% mirrored', () => {
    const vpat = read('packets-vpat.html');
    const vpatData = read('packets_vpat_data.js');
    const itGuide = read('packets-it.html');
    const routines = read('packets-math-routines.js');

    expect(vpat).toContain('6,282');
    expect(vpat).toContain('166-clip');
    expect(vpat).toContain('475');
    expect(vpatData).toContain('6,282');
    expect(vpatData).toContain('166-clip');
    expect(itGuide).toContain('allopedia-offline-sw.js');
    expect(itGuide).toContain('packets_aac_audio_bank.js');
    expect(itGuide).toContain('6,282');
    expect(routines).toContain('buildDrawingDisclosure.toString(), showDrawing.toString()');

    for (const f of ['packets-vpat.html', 'packets_vpat_data.js', 'packets-it.html', 'packets-math-routines.js']) {
      expect(sha(f), `mirror mismatch: ${f}`).toBe(sha(path.join('desktop', 'web-app', 'public', f)));
    }
  });
});
