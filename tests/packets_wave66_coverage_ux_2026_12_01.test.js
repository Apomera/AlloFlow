// Wave 66 Tests (2026-12-01): Comprehensive Packets Coverage, Safety, Parity & UX Verification
// Covers Phase 1 (NWF sanitization + silent parity bugs), Phase 2 (hub/QR/results/verify/nav UX),
// Decision 1 (unified Math switch + dedicated Literacy CBM Checks page),
// Decision 2 (retire contradictory "Also in the full app" split),
// Decision 3 (Sound Skills Check & Word Reading CAT full take-home parity + attachQrKey + Station Mode + QR telemetry),
// Decision 4 (Universal Unit Playlists importing any takeHomeShell packet + 5 Wave 64 activities + live meter).
import { describe, expect, it, afterEach } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { TextDecoder, TextEncoder } from 'node:util';
import { webcrypto } from 'node:crypto';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

require(path.join(ROOT, 'word_sounds_take_home_loader.js'));
const TH = globalThis.AlloWordSoundsTakeHome;
const V = require(path.join(ROOT, 'packets_verify_core.js'));
const Q = require(path.join(ROOT, 'packets_qr_crypto.js'));
const RR = require(path.join(ROOT, 'packets_results_reader.js'));
const DOCX = require(path.join(ROOT, 'packets_docx.js'));
const ZIP = require(path.join(ROOT, 'packets_zip.js'));
const SB = require(path.join(ROOT, 'packets_station_bilingual.js'));
const HO = require(path.join(ROOT, 'packets_handoff.js'));
const SP = require(path.join(ROOT, 'packets_starter_packs.js'));
const SC = require(path.join(ROOT, 'packet_sound_check_builder.js'));
const CAT = require(path.join(ROOT, 'packet_cat_builder.js'));
const PC = require(path.join(ROOT, 'packet_check_builder.js'));
const MP = require(path.join(ROOT, 'packet_math_practice_builder.js'));
const SW = require(path.join(ROOT, 'packet_sort_write_adapters.js'));
const CH = require(path.join(ROOT, 'packet_choice_builder.js'));
const MZ = require(path.join(ROOT, 'packet_maze_builder.js'));
const MN = require(path.join(ROOT, 'packet_manipulative_builder.js'));
const SL = require(path.join(ROOT, 'packet_stem_lab_builder.js'));
const LS = require(path.join(ROOT, 'packet_life_skills_builder.js'));
const AAC = require(path.join(ROOT, 'packet_aac_builder.js'));
const SEL = require(path.join(ROOT, 'packet_sel_builder.js'));
const PL = require(path.join(ROOT, 'packet_playlist_builder.js'));
const CMP = require(path.join(ROOT, 'packets_main_app_compiler.js'));
const SITE = require(path.join(ROOT, 'dev-tools/build_packets_site.cjs'));

const ALL_BUILDERS = {
  choice: CH,
  sortWrite: SW,
  maze: MZ,
  manipulatives: MN,
  stemLab: SL,
  lifeSkills: LS,
  sel: SEL,
};

const opened = [];
afterEach(() => {
  while (opened.length) {
    try { opened.pop().close(); } catch (_) {}
  }
});

describe('Phase 1 — NWF Sanitization & Cross-Cutting Parity Fixes', () => {
  it('sanitizes all 6 NWF pseudoword forms in JS and JSON identically (300 unique clean words, K.A.words[0]==="sig")', () => {
    const ctx = { window: {} };
    vm.runInNewContext(read('psychometric_literacy_probes.js'), ctx);
    const jsBank = ctx.window.NWF_PROBE_BANKS;
    const jsonBank = JSON.parse(read('psychometric_literacy_probes.json')).NWF_PROBE_BANKS;
    expect(jsBank).toEqual(jsonBank);
    expect(jsBank.K.A.words[0]).toBe('sig');

    const offensiveOrReal = new Set([
      'jap', 'fag', 'fap', 'cum', 'tit', 'kike', 'shag', 'slut', 'twat', 'clit', 'piss', 'jizz',
      'dyke', 'slag', 'smut', 'prat', 'plop', 'glum', 'brim', 'snug', 'flint', 'plump', 'spit', 'crap',
    ]);
    const allWords = [];
    for (const [grade, expectedLen] of [['K', 3], ['1', 4]]) {
      for (const form of ['A', 'B', 'C']) {
        const list = jsBank[grade][form].words;
        expect(list, `${grade}.${form}`).toHaveLength(50);
        expect(new Set(list).size, `${grade}.${form} unique`).toBe(50);
        for (const w of list) {
          expect(w, `${grade}.${form}:${w}`).toMatch(/^[a-z]+$/);
          expect(w.length, `${grade}.${form}:${w}`).toBe(expectedLen);
          expect(offensiveOrReal.has(w), `blocked word ${w} in ${grade}.${form}`).toBe(false);
          allWords.push(w);
        }
      }
    }
    expect(allWords).toHaveLength(300);
    expect(new Set(allWords).size).toBe(300);
  });

  it('routes real Sound Skills Check & Word Reading CAT files in packets_handoff.js, adds playlist handoff helpers, and registers Wave 64 activities across reader/followup/DOCX/starter packs', () => {
    const pool = JSON.parse(read('packets_cat_pools/pool-01.json'));
    const scBuilt = SC.buildOfflineHtml({ form: 'A', startLevel: 3, mode: 'student' });
    const catBuilt = CAT.buildOfflineHtml({ pool, startTier: 3, mode: 'student' });
    expect(HO.ownerPage(scBuilt.html, V)).toMatchObject({ kind: 'sound_check', href: 'packets-sound-check.html' });
    expect(HO.ownerPage(catBuilt.html, V)).toMatchObject({ kind: 'word_reading_cat', href: 'packets-cat.html' });
    expect(HO.PLAYLIST_HASH).toBe('#add-playlist-stage');
    expect(typeof HO.putPlaylistStage).toBe('function');
    expect(typeof HO.takePlaylistStage).toBe('function');
    expect(typeof HO.sendToPlaylist).toBe('function');
    expect(typeof HO.mountAddToPlaylistButton).toBe('function');

    // Open page exposes Look inside a file & Add to Unit Playlist
    const openHtml = read('packets-open.html');
    expect(openHtml).toContain('id="add-playlist"');
    expect(openHtml).toContain('href="packets-verify.html"');
    const openJs = read('packets-open.js');
    expect(openJs).toContain('sound_check');
    expect(openJs).toContain('word_reading_cat');

    // Results reader & follow-up cover all 5 Wave 64 activities + sound_skills_check
    const rrSrc = read('packets_results_reader.js');
    for (const key of ['manip_clock', 'manip_area_model', 'stem_forces_lever', 'life_calendar', 'sel_task_chunks', 'sound_skills_check']) {
      expect(rrSrc, key).toContain(key);
    }
    const fuSrc = read('packets_followup.js');
    for (const key of ['manip_clock', 'manip_area_model', 'stem_forces_lever', 'life_calendar', 'sel_task_chunks']) {
      expect(fuSrc, key).toContain(key);
    }

    // Bespoke Forces & Levers CER lab DOCX
    const cerDoc = DOCX.buildCerLabReportDocx({ activity: 'stem_forces_lever', title: 'Levers Lab' }, { zip: ZIP });
    const cerEntries = ZIP.readZip(cerDoc.bytes);
    const cerXml = new TextDecoder().decode(cerEntries.find((e) => e.name === 'word/document.xml').bytes);
    expect(cerXml).toMatch(/Fulcrum|Effort|Balanced Forces|Lever/i);

    // Starter packs count (60 as of 2026-12-02 Wave 84) and CAT pack subject normalized to Literacy
    // 2026-12-07: 65 packs (this pin was left at 60 when the catalog grew to 64; brought up to date with the Dynamic practice pack).
    expect(SP.PACKS).toHaveLength(67); // 2026-12-07 round 4: 67 packs (two Dynamic practice packs for Portuguese speakers)
    const catPack = SP.PACKS.find((p) => p.id === 'oer_word_reading_cat_p02_upper');
    expect(catPack && catPack.subject).toBe('Literacy');
  });

  it('supports Choice Read Aloud exports & teacherCode, Compiler Read Aloud, Math Check homeLanguages, AAC nativeSwitchScan + skipStartScreen, and Read-Along 7-file bundle', () => {
    expect(typeof CH.wrapChoiceAdapters).toBe('function');
    expect(typeof CH.READ_ALOUD_CSS).toBe('string');
    expect(read('packets-choice.html')).toContain('id="f-check-code"');

    // Main app compiler Read Aloud support
    const sample = CMP.samples()[0];
    const compiled = CMP.compileActivityPacket({
      loader: TH,
      artifact: sample.artifact,
      readAloud: true,
      readAloudAccommodation: true,
    });
    const compRep = V.verifyPacket(compiled.html);
    expect([compRep.ok, compRep.result, compRep.counts.notExpected, compRep.counts.look]).toEqual([true, 'closed', 0, 0]);
    expect(compiled.html).toContain('readAloud');

    // Math Check homeLanguages threading
    const mathCheck = PC.buildCheckPacket({
      lesson: PC.lessonFromMathProblems({ title: 'Bilingual Math Check', problems: PC.parseProblems('4+5,9-3'), timeLimitS: 60 }),
      loader: TH,
      homeLanguages: ['es', 'ar'],
      stationBilingual: SB,
    });
    const mcRep = V.verifyPacket(mathCheck.html);
    expect([mcRep.ok, mcRep.result, mcRep.counts.notExpected, mcRep.counts.look]).toEqual([true, 'closed', 0, 0]);
    expect(mathCheck.html).toContain(SB.LANGUAGES.ar.nativeName);

    // AAC nativeSwitchScan + opt-in skipStartScreen & SEL skipStartScreen
    const aacBuilt = AAC.buildAacPacket({ loader: TH, folders: AAC.starterById('core_16_first_words').folders, skipStartScreen: true });
    expect(aacBuilt.html).toContain('"nativeSwitchScan":true');
    expect(aacBuilt.html).toContain('"skipStartScreen":true');
    expect(V.verifyPacket(aacBuilt.html).result).toBe('closed');
    const selBuilt = SEL.buildSelPacket({ loader: TH, activity: 'sel_calm', skipStartScreen: true });
    expect(selBuilt.html).toContain('"skipStartScreen":true');
    expect(V.verifyPacket(selBuilt.html).result).toBe('closed');

    // Read-Along 7-file classroom bundle wiring
    const raJs = read('packets-read-along.js');
    for (const name of ['01-Interactive-Read-Along.html', '02-Student-Worksheet.html', '03-Teacher-Answer-Key.html', '04-Editable-Worksheet.docx', '05-Cornell-Notes.html', '06-Cornell-Notes.docx', '07-Worksheet-Audio-Player.html']) {
      expect(raJs, name).toContain(name);
    }
  });
});

describe('Decision 1 — Unified Math Switch & Dedicated Literacy CBM Checks Page', () => {
  it('enforces strict CSP, zero banned words, site-plan & redirect registration, and live tap-to-score JSON export on packets-literacy-cbm.html', async () => {
    const html = read('packets-literacy-cbm.html');
    expect(html).toContain("default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'none'; form-action 'none'; base-uri 'none'");
    expect(html).not.toMatch(/<script(?![^>]*\bsrc=)|<style\b|\son[a-z]+\s*=|\sstyle\s*=/i);
    expect(html).not.toMatch(/https?:\/\//i);
    expect(html).not.toMatch(/practis|standardis|licence|colour|\bwhilst\b|\bmaths\b|favour|behaviour|\bcentre\b/i);
    expect(read('_redirects')).toContain('/literacy-cbm /packets-literacy-cbm.html 302');
    expect(SITE.plan().pages).toContain('packets-literacy-cbm.html');

    // Unified Math mode switch on Math Practice & Math Check
    expect(read('packets-math-practice.html')).toContain('class="math-mode-switch"');
    expect(read('packets-check.html')).toContain('class="math-mode-switch"');
    expect(read('packets-check.html')).toContain('href="packets-literacy-cbm.html"');

    // Boot packets-literacy-cbm.html in JSDOM and run live ORF tap-to-score -> JSON export -> packets_results_reader.js
    const dom = new JSDOM(html, {
      url: 'https://alloflow.local/packets-literacy-cbm.html#kind=ORF&grade=2&form=A',
      runScripts: 'outside-only',
      pretendToBeVisual: true,
    });
    opened.push(dom.window);
    const w = dom.window;
    const d = w.document;
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    Object.defineProperty(w, 'crypto', { value: webcrypto, configurable: true });
    const downloads = [];
    const blobs = new Map();
    w.URL.createObjectURL = (blob) => { const u = 'blob:lcbm-' + (blobs.size + 1); blobs.set(u, blob); return u; };
    w.URL.revokeObjectURL = () => {};
    w.HTMLAnchorElement.prototype.click = function () {
      if (this.download && blobs.has(this.href)) downloads.push({ name: this.download, blob: blobs.get(this.href) });
    };
    for (const s of [...d.querySelectorAll('script[src]')]) {
      w.eval(read(s.getAttribute('src')));
    }
    if (d.readyState === 'loading') d.dispatchEvent(new w.Event('DOMContentLoaded'));

    expect(d.getElementById('f-lit-kind').value).toBe('ORF');
    expect(d.getElementById('f-lit-grade').value).toBe('2');
    expect(d.getElementById('f-lit-form').value).toBe('A');
    // Live tap-to-score companion is open and rendered with clickable word buttons
    const tokens = [...d.querySelectorAll('#lit-cbm-live-grid button')];
    expect(tokens.length).toBeGreaterThan(20);
    d.getElementById('f-lit-learner').value = 'Cobalt Otter';
    d.getElementById('lit-cbm-timer-start').click();
    tokens[2].click(); // mark 1 miscue
    d.getElementById('f-lit-attempted').value = '30';
    d.getElementById('f-lit-attempted').dispatchEvent(new w.Event('input', { bubbles: true }));
    d.getElementById('lit-cbm-timer-stop-mark').click();
    d.getElementById('lit-cbm-export-json').click();

    const jsonDl = downloads.find((dl) => dl.name.endsWith('.json'));
    expect(jsonDl).toBeTruthy();
    const jsonText = await jsonDl.blob.text();
    const parsed = await RR.read(jsonText, { name: jsonDl.name });
    expect(parsed.ok).toBe(true);
    expect(parsed.sessions).toHaveLength(1);
    expect(parsed.sessions[0].learner).toBe('Cobalt Otter');
    expect(parsed.sessions[0].integrity).toBe('ok');
  });
});

describe('Decision 2 & Phase 2 — Hub Simplification, Canonical Nav, Inverted QR & Results Sub-Tabs', () => {
  it('hydrates canonical top-menu with Literacy CBM & QR, inverts packets-qr.html, adds Results Group sub-tabs, and retires "Also in the full app" split', () => {
    const pageJs = read('packets-page.js');
    expect(pageJs).toContain('packets-literacy-cbm.html');
    expect(pageJs).toContain('packets-qr.html');

    const packsJs = read('packets-packs.js');
    expect(packsJs).not.toContain('data-full-app-group');
    expect(packsJs).toContain('Go deeper in AlloFlow');
    expect(read('packets-packs.html')).toContain('id="packs-udl-fold"');

    // Inverted packets-qr.html: #step-collect precedes #qr-keyfile-fold (closed by default)
    const qrDoc = new JSDOM(read('packets-qr.html')).window.document;
    const collect = qrDoc.getElementById('step-collect');
    const fold = qrDoc.getElementById('qr-keyfile-fold');
    expect(collect && fold).toBeTruthy();
    expect(collect.compareDocumentPosition(fold) & 4).toBe(4);
    expect(fold.hasAttribute('open')).toBe(false);

    // Results Group sub-tabs
    const resDoc = new JSDOM(read('packets-results.html')).window.document;
    const tabs = [...resDoc.querySelectorAll('button[data-group-tab-btn]')];
    expect(tabs.map((b) => b.getAttribute('data-group-tab-btn'))).toEqual(['overview', 'skills', 'supports', 'all']);

    // Verify page links cleanly to Open a practice file or check
    expect(read('packets-verify.html')).toContain('href="packets-open.html"');
  });
});

describe('Decision 3 — Sound Skills Check & Word Reading CAT Full Take-Home Parity', () => {
  it('builds Sound Skills Check & Word Reading CAT with full Reading Tools (Aa), full verifiable manifest parity, attachQrKey, Station Mode, Copy Sealed Code fallback, and full QR telemetry round-trip', () => {
    const kp = Q.generateKeyPair('Decision 3');
    const pool = JSON.parse(read('packets_cat_pools/pool-01.json'));

    const scPlain = SC.buildOfflineHtml({ form: 'A', startLevel: 3, mode: 'student', stationMode: true });
    const catPlain = CAT.buildOfflineHtml({ pool, startTier: 3, mode: 'student', stationMode: true });

    for (const [label, built] of [['Sound Check', scPlain], ['Word Reading CAT', catPlain]]) {
      const rep = V.verifyPacket(built.html);
      expect([rep.ok, rep.result, rep.counts.notExpected, rep.counts.look], label).toEqual([true, 'closed', 0, 0]);
      // Every code-verifiable manifest claim (network, storage, saves, never-internet/mic/cam/cookies, csp, script) agrees!
      const verifiableIds = ['network', 'stores', 'saves', 'never-internet', 'never-mic', 'never-cam', 'never-cookies', 'csp', 'script'];
      for (const cid of verifiableIds) {
        const claim = rep.claims.find((c) => c.id === cid);
        if (claim) expect(claim.verdict, `${label} claim ${cid}`).toBe('agree');
      }
      expect(rep.claims.filter((c) => c.verdict === 'differs'), `${label} differs`).toEqual([]);
      expect(built.html, `${label} Aa tools`).toContain('takeHomeTools');
      expect(built.html, `${label} no-script note`).toContain('data-no-script');
      expect(built.html, `${label} open-here note`).toContain('data-open-here');
      expect(built.html, `${label} station mode`).toContain('s-station-fold');
      expect(built.html, `${label} copy fallback`).toContain('d-qr-fallback');

      // attachQrKey upgrades plain Sound Check / CAT cleanly
      const sealed = TH.attachQrKey(built.html, kp.publicKey, { qrCrypto: Q, stationMode: true });
      expect(sealed.ok, `${label} attachQrKey`).toBe(true);
      const sealedRep = V.verifyPacket(sealed.html);
      expect([sealedRep.ok, sealedRep.result, sealedRep.counts.notExpected, sealedRep.counts.look], `${label} sealed`).toEqual([true, 'closed', 0, 0]);
      const qrClaim = sealedRep.claims.find((c) => /QR/i.test(c.label));
      expect(qrClaim && qrClaim.verdict, `${label} qr claim`).toBe('agree');
    }

    // Full QR compactScore / expandResult telemetry round-trip for CAT
    const eng = CAT.createCatEngine({ pool, startTier: 3, mode: 'student' });
    while (eng.currentItem()) {
      const c = eng.currentItem();
      const ok = c.tier <= 4;
      eng.record({ correct: ok, automatic: ok, ms: 1200, response: ok ? c.item.word : c.choices.find((w) => w !== c.item.word) });
    }
    const files = CAT.buildResultsFiles(eng.summary(), {
      codeName: 'Cobalt Otter',
      replays: 4,
      audioFailures: 1,
      slowAudioUsed: true,
      warmupResult: 'passed',
      homeLanguageOn: true,
    });
    const sealedQr = Q.sealResult(files.json, kp.publicKey);
    const unsealed = Q.unsealResult(sealedQr.code, kp.secretKey);
    expect(unsealed.ok).toBe(true);
    expect(unsealed.result.score).toMatchObject({
      poolId: 'pool-01',
      deliveryMode: 'student',
      startTier: 3,
      replays: 4,
      audioFailures: 1,
      slowAudioUsed: true,
      warmupResult: 'passed',
      homeLanguageOn: true,
    });
    expect(typeof unsealed.result.score.theta).toBe('number');
    expect(typeof unsealed.result.score.se).toBe('number');
    expect(typeof unsealed.result.score.tierLow).toBe('number');
    expect(typeof unsealed.result.score.tierHigh).toBe('number');

    // Full QR compactScore / expandResult telemetry round-trip for Sound Skills Check
    const scEng = SC.createAdaptiveEngine({ form: 'B', startLevel: 3, mode: 'student' });
    for (let i = 0; i < 4; i++) scEng.record({ correct: true, automatic: true, ms: 950 });
    for (let i = 0; i < 4; i++) scEng.record({ correct: false, automatic: false, ms: 2500 });
    const scFiles = SC.buildResultsFiles(scEng.summary(), {
      codeName: 'Amber Fox',
      replays: 3,
      audioFailures: 1,
      voiceFallbacks: 2,
      choiceListens: 5,
    });
    const scSealed = Q.sealResult(scFiles.json, kp.publicKey);
    const scUnsealed = Q.unsealResult(scSealed.code, kp.secretKey);
    expect(scUnsealed.ok).toBe(true);
    expect(scUnsealed.result.score).toMatchObject({
      deliveryMode: 'student',
      startLevel: 3,
      replays: 3,
      audioFailures: 1,
      voiceFallbacks: 2,
      choiceListens: 5,
    });

    // Live pages carry take-home loader, Station Mode toggle, and About fold
    for (const [page, stId] of [['packets-sound-check.html', 'sc-station-mode'], ['packets-cat.html', 'cat-station-mode']]) {
      const src = read(page);
      expect(src, page).toContain('word_sounds_take_home_loader.js');
      expect(src, page).toContain(`id="${stId}"`);
      expect(src, page).toContain('id="about-page"');
      expect(src, page).toContain('id="forget"');
    }
  });
});

describe('Decision 4 — Universal Unit Playlists', () => {
  it('includes all 5 Wave 64 activities in STAGE_CATALOG, imports any takeHomeShell packet as a stage cleanly, verifies closed, and round-trips on reopen', async () => {
    const catalogIds = PL.STAGE_CATALOG.map((s) => s.id);
    for (const id of ['st_manip_clock_g2', 'st_manip_area_model_g4', 'st_stem_forces_lever', 'st_life_calendar', 'st_sel_task_chunks']) {
      expect(catalogIds, id).toContain(id);
    }

    // Build standalone Math Fact Practice packet and import it as a universal playlist stage
    const mathSolo = MP.buildMathPracticePacket({
      lesson: MP.lessonFromMathPractice({ loader: TH, mode: 'ccc', factSet: 'add-doubles', count: 4 }),
      loader: TH,
    });
    const imported = PL.importPacketAsStage(mathSolo.html, { verify: V, filename: 'doubles.html' });
    expect(imported.ok).toBe(true);
    expect(imported.stage.importedPacket).toBe(true);
    expect(imported.stage.activity).toBe('math_ccc');

    const playlist = PL.buildPlaylistPacket({
      loader: TH,
      builders: ALL_BUILDERS,
      title: 'Universal Multi-Maker Unit',
      stages: [
        imported.stage,
        { stageId: 'st_manip_clock_g2', maxItems: 2 },
        { stageId: 'st_stem_forces_lever', maxItems: 2 },
        { stageId: 'st_life_calendar', maxItems: 2 },
        { stageId: 'st_sel_task_chunks', maxItems: 1 },
      ],
      stationBilingual: SB,
    });

    const rep = await V.verifyPacket(playlist.html);
    expect([rep.ok, rep.result, rep.counts.notExpected, rep.counts.look]).toEqual([true, 'closed', 0, 0]);
    expect(playlist.stages).toHaveLength(5);

    const reopened = PL.readPlaylistPacket(playlist.html, V);
    expect(reopened.ok).toBe(true);
    expect(reopened.stages).toHaveLength(5);
    expect(reopened.stages[0].importedPacket).toBe(true);

    // Playlist UI exposes import controls & live size/QR meter while keeping 21 assets
    const plHtml = read('packets-playlist.html');
    expect(plHtml).toContain('id="btn-import-packet"');
    expect(plHtml).toContain('id="f-import-packet"');
    expect(plHtml).toContain('id="playlist-meter"');
    expect(plHtml).toContain('<span id="file-count">twenty-one</span>');
  });
});
