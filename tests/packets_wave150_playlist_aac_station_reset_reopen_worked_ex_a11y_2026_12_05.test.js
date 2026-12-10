// @vitest-environment jsdom
// Wave 150 (2026-12-05):
// - Step 1: AAC lessonFromAac export + RTL labels.dir + per-tile/chip lang/dir + skipStartScreen reopen;
//   Playlist Maze blankNum/blankTotal + Check-stage mode reopen + CHECK_ONLY_ACTS parity + WCAG AA #595959
//   contrast + stage button aria-labels + draft glossary/station/QR/student preservation
// - Step 2: Sound Check & CAT Station Mode ltTools.reset() + slowAudio/biOn resets, RTL <bdi> isolation,
//   #live announcements, biEverOn & custom title telemetry, manifest.learner, homeLanguages[] support;
//   Reopen round-trip for Math Check, Sound Check, CAT + ownerPage sound_check regex
// - Step 3: AAC & SEL #import-draft takeDraft() support, SEL skipStartScreen & STEM/Life stretchItems reopen,
//   deduplicated workedExample support telemetry + role="status" + ctx.announce across all 5 adapter builders,
//   logical RTL CSS in Compiler, and 54/54 SHA-256 desktop mirrors
import { describe, expect, it, afterEach } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { createHash, webcrypto } from 'node:crypto';
import path from 'node:path';
import vm from 'node:vm';
import { JSDOM } from 'jsdom';
import { presentCopies } from './helpers/build_mirrors.js';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const read = (f) => readFileSync(path.join(ROOT, f), 'utf8');
const sha256 = (absPath) => createHash('sha256').update(readFileSync(absPath)).digest('hex');

const openWindows = [];
afterEach(() => {
  while (openWindows.length) {
    try { openWindows.pop().close(); } catch (_) {}
  }
});

async function until(fn, timeoutMs = 5000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const val = fn();
    if (val) return val;
    await new Promise((r) => setTimeout(r, 20));
  }
  return fn();
}

function loadScripts(files, extraGlobals = {}) {
  const sandbox = {
    window: null, globalThis: null, self: null,
    TextEncoder, TextDecoder, Uint8Array, Int32Array, Float32Array, ArrayBuffer, DataView,
    Math, Date, JSON, Object, Array, String, Number, Boolean, RegExp, Error, Promise, Set, Map,
    btoa: (s) => Buffer.from(String(s), 'binary').toString('base64'),
    atob: (s) => Buffer.from(String(s), 'base64').toString('binary'),
    crypto: webcrypto,
    ...extraGlobals,
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  sandbox.self = sandbox;
  vm.createContext(sandbox);
  for (const f of files) {
    vm.runInContext(read(f), sandbox, { filename: f });
  }
  return sandbox;
}

function mountPage(htmlFile, opts = {}) {
  const html = read(htmlFile);
  const scripts = [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/gi)].map((m) => m[1]);
  const dom = new JSDOM(html, {
    url: opts.url || `https://packets.test/${htmlFile}`,
    runScripts: 'outside-only',
    pretendToBeVisual: true,
  });
  const w = dom.window;
  const d = w.document;
  openWindows.push(w);
  Object.defineProperty(w, 'crypto', { configurable: true, value: webcrypto });
  w.TextEncoder = TextEncoder;
  w.TextDecoder = TextDecoder;
  w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
  w.scrollTo = () => {};
  w.HTMLElement.prototype.scrollIntoView = () => {};
  w.URL.createObjectURL = () => 'blob:w150';
  w.URL.revokeObjectURL = () => {};
  w.fetch = (url) => {
    const clean = String(url || '').replace(/^https?:\/\/[^/]+\//i, '').replace(/^\.\//, '').split('?')[0];
    const abs = path.join(ROOT, clean);
    if (clean && existsSync(abs)) {
      const txt = readFileSync(abs, 'utf8');
      return Promise.resolve({
        ok: true,
        status: 200,
        text: () => Promise.resolve(txt),
        json: () => Promise.resolve(JSON.parse(txt)),
      });
    }
    return Promise.resolve({ ok: false, status: 404, json: () => Promise.resolve({}), text: () => Promise.resolve('{}') });
  };
  if (typeof opts.beforeScripts === 'function') opts.beforeScripts(w, d);
  const ctx = dom.getInternalVMContext();
  for (const s of scripts) {
    if (!s || /^https?:/i.test(s) || /^vendor\//i.test(s)) continue;
    const clean = s.split('?')[0];
    vm.runInContext(read(clean), ctx, { filename: clean });
    if (typeof opts.afterScript === 'function') opts.afterScript(clean, w, d);
  }
  d.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
  return { w, d };
}

describe('Wave 150: Playlist & AAC Integrity, Station Mode Resets, Reopen Parity, & Worked-Example A11y', () => {
  it('Step 1: exports lessonFromAac, fixes AAC RTL + skipStartScreen reopen, fixes Playlist Maze blankNum, Check-stage reopen, WCAG contrast, ARIA labels, and draft preservation', async () => {
    const rt = loadScripts([
      'word_sounds_take_home_loader.js',
      'packets_verify_core.js',
      'packets_station_bilingual.js',
      'packet_aac_builder.js',
      'packet_maze_builder.js',
      'packet_manipulative_builder.js',
      'packet_playlist_builder.js',
    ]);
    const loader = rt.AlloWordSoundsTakeHome;
    const verify = rt.AlloPacketVerify;
    const aac = rt.AlloPacketAac;

    // 1. AAC lessonFromAac export + RTL labels.dir + per-tile/chip lang/dir + skipStartScreen reopen
    expect(typeof aac.lessonFromAac).toBe('function');
    const aacLesson = aac.lessonFromAac({ starterId: 'aac_core_3x4' });
    expect(aacLesson.blocks[0].activity).toBe('aac_board');
    expect(aacLesson.blocks[0].items.length).toBe(1);

    const rtlAac = aac.buildAacPacket({
      loader,
      title: 'Arabic Core Board',
      lang: 'ar',
      skipStartScreen: true,
      folders: [{ id: 'core', name: 'Core', kind: 'core', tiles: [{ id: 't1', label: '\u0645\u0633\u0627\u0639\u062f\u0629', category: 'verb', lang: 'ar' }] }],
    });
    expect(rtlAac.html).toContain('"dir":"rtl"');
    expect(rtlAac.html).toContain('tileRtl');
    expect(rtlAac.html).toContain('tokRtl');
    const reopenedAac = aac.readAacPacket(rtlAac.html, verify);
    expect(reopenedAac.ok).toBe(true);
    expect(reopenedAac.skipStartScreen).toBe(true);

    // 2. Playlist: catalog AAC stage builds cleanly, truncated Maze uses blankNum/blankTotal, Check-stage mode survives reopen
    const plBuilt = rt.AlloPacketPlaylist.buildPlaylistPacket({
      loader,
      builders: { aac, maze: rt.AlloPacketMaze, manipulatives: rt.AlloPacketManipulatives },
      title: 'AAC + Maze Check Unit',
      stages: [
        { source: 'aac', activity: 'aac_board', starterId: 'aac_core_3x4', label: 'Communication Warm-Up' },
        { source: 'maze', activity: 'maze_reading', starterId: rt.AlloPacketMaze.passages()[0].id, maxItems: 6, mode: 'probe', label: 'Maze Check' },
      ],
    });
    const mazeBlock = plBuilt.lesson.blocks.find((b) => b.activity === 'maze_reading');
    expect(mazeBlock.items.length).toBe(6);
    expect(mazeBlock.items[0].blankNum).toBe(1);
    expect(mazeBlock.items[0].blankTotal).toBe(6);

    const plReopen = rt.AlloPacketPlaylist.readPlaylistPacket(new TextEncoder().encode(plBuilt.html), verify);
    expect(plReopen.ok).toBe(true);
    expect(plReopen.stages[1].mode).toBe('probe');

    // 3. packets-playlist.html UI: WCAG AA #595959 contrast, CHECK_ONLY_ACTS parity, stage aria-labels, & draft preservation
    const { w: plW, d: plD } = mountPage('packets-playlist.html', {
      url: 'https://packets.test/packets-playlist.html#import-draft',
      afterScript: (name, win) => {
        if (name === 'packets_handoff.js' && win.AlloPacketHandoff) {
          win.AlloPacketHandoff.takeDraft = () => Promise.resolve({
            kind: 'playlist',
            title: 'Bilingual Science Arc',
            homeLanguages: ['es', 'ar'],
            bilingualGlossary: { orbit: { es: 'orbita', ar: '\u0645\u062f\u0627\u0631' } },
            stationMode: true,
            qrPublicKey: 'AFPK2.test-key',
            studentCodes: ['PineOwl1', 'OakFox2'],
          });
        }
      },
    });
    expect(await until(() => Boolean(plD.querySelector('[data-stage-up]')))).toBe(true);
    const upBtn = plD.querySelector('[data-stage-up]');
    const remBtn = plD.querySelector('[data-stage-remove]');
    expect(upBtn.getAttribute('aria-label')).toMatch(/^Move stage 1.*up$/);
    expect(remBtn.getAttribute('aria-label')).toMatch(/^Remove stage 1/);

    // Preserved incoming draft glossary, stationMode, qrPublicKey, and studentCodes
    const stNow = plW.AlloPlaylistPrint.getState();
    expect(stNow.glossaryText).toContain('orbit');
    expect(stNow.stationMode).toBe(true);
    expect(stNow.qrPublicKey).toBe('AFPK2.test-key');
    expect(plD.getElementById('f-batch-names').value).toContain('PineOwl1');

    // Passport HTML uses WCAG AA #595959 (no #808080) and detects CHECK_ONLY_ACTS even without explicit st.mode
    const checkOnlyHtml = plW.AlloPlaylistPrint.buildPrintablePassportHtml({
      stages: [{ activity: 'math_computation', label: 'Math Facts Check', itemCount: 10 }],
    });
    expect(checkOnlyHtml).toContain('color: #595959');
    expect(checkOnlyHtml).not.toContain('color: #808080');
    expect(checkOnlyHtml).toContain('Check mode: hints, worked examples, and bilingual glossary are omitted.');
    expect(checkOnlyHtml).not.toContain('class="paper-glossary"');
  });

  it('Step 2: fixes Station Mode resets, RTL <bdi>, #live announcements, custom title/ever-on telemetry, manifest.learner, and Math Check / Sound Check / CAT reopen parity', async () => {
    const rt = loadScripts([
      'word_sounds_take_home_loader.js',
      'packets_verify_core.js',
      'packets_station_bilingual.js',
      'packet_check_builder.js',
      'packet_sound_check_builder.js',
      'packet_cat_builder.js',
      'packets_reopen.js',
      'packets_handoff.js',
    ]);
    const loader = rt.AlloWordSoundsTakeHome;
    const verify = rt.AlloPacketVerify;
    const reopen = rt.AlloPacketReopen;

    // 1. Sound Check offline HTML: homeLanguages[] fallback, custom title, biEverOn, <bdi>, sayLive, ltTools.reset(), manifest.learner, & full reopen
    const scBuilt = rt.AlloSoundCheck.buildOfflineHtml({
      loader,
      form: 'B',
      startLevel: 4,
      mode: 'student',
      title: 'Autumn Phonemic Check',
      studentCode: 'SilverHawk9',
      homeLanguages: ['ar'],
      stationMode: true,
      autoPlayVoice: false,
      slowAudio: true,
    });
    expect(scBuilt.html).toContain('ltTools.reset()');
    expect(scBuilt.html).toContain('mk("bdi"');
    expect(scBuilt.html).toContain('sayLive(');
    expect(scBuilt.html).toContain('ttl=CFG.title||');
    expect(scBuilt.html).toContain('biOn||biEverOn');
    const scRe = reopen.readSoundCheck(scBuilt.html, { verify });
    expect(scRe.ok).toBe(true);
    expect(scRe.learner).toBe('SilverHawk9');
    expect(scRe.soundCheck).toMatchObject({
      form: 'B',
      startLevel: 4,
      mode: 'student',
      homeLang: 'ar',
      homeLanguages: ['ar'],
      autoPlayVoice: false,
      slowAudio: true,
      stationMode: true,
      learner: 'SilverHawk9',
    });

    // 2. Word Reading CAT offline HTML: homeLanguages[] fallback, <bdi> isolation, sayLive, ltTools.reset(), manifest.learner, & full reopen
    const mockPool = {
      poolId: 'pool-02',
      label: 'Pool 2',
      items: Array.from({ length: 16 }, (_, i) => ({
        id: `w${i + 1}`,
        word: `word${i + 1}`,
        tier: (i % 8) + 1,
        b: -1 + (i % 8) * 0.4,
        choices: [`word${i + 1}`, `altA${i}`, `altB${i}`, `altC${i}`],
        audio: 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=',
      })),
    };
    const catBuilt = rt.AlloPacketCat.buildOfflineHtml({
      loader,
      pool: mockPool,
      startTier: 5,
      mode: 'adult',
      studentCode: 'RiverOtter7',
      homeLanguages: ['fa'],
      stationMode: true,
      slowAudio: true,
    });
    expect(catBuilt.html).toContain('ltTools.reset()');
    expect(catBuilt.html).toContain('mk("bdi"');
    expect(catBuilt.html).toContain('sayLive(');
    expect(catBuilt.html).toContain('biOn||biEverOn');
    const catRe = reopen.readCat(catBuilt.html, { verify });
    expect(catRe.ok).toBe(true);
    expect(catRe.learner).toBe('RiverOtter7');
    expect(catRe.cat).toMatchObject({
      poolId: 'pool-02',
      startTier: 5,
      mode: 'adult',
      homeLang: 'fa',
      homeLanguages: ['fa'],
      slowAudio: true,
      stationMode: true,
      learner: 'RiverOtter7',
    });

    // 3. Math Check reopen preserves homeLanguages & stationMode
    const chkLesson = rt.AlloPacketChecks.lessonFromMathProblems({
      problems: [{ a: 3, b: 4, op: 'add' }, { a: 5, b: 6, op: 'add' }, { a: 7, b: 2, op: 'add' }],
      title: 'Addition Check',
      timeLimitS: 120,
    });
    const chkBuilt = rt.AlloPacketChecks.buildCheckPacket({
      lesson: chkLesson,
      loader,
      homeLanguages: ['es', 'ar'],
      stationMode: true,
      stationBilingual: rt.AlloPacketStationBilingual,
    });
    const chkRe = reopen.readCheck(chkBuilt.html, { verify, builder: rt.AlloPacketChecks, codeName: rt.AlloPacketChecks.codeName });
    expect(chkRe.ok).toBe(true);
    expect(chkRe.homeLanguages).toEqual(['es', 'ar']);
    expect(chkRe.stationMode).toBe(true);

    // 4. ownerPage recognizes activity:'sound_check' even without lesson.soundCheck
    const owner = rt.AlloPacketHandoff.ownerPage({
      ok: true,
      lesson: { blocks: [{ activity: 'sound_check', items: [{ id: '1' }] }] },
      manifest: {},
    });
    expect(owner && owner.href).toBe('packets-sound-check.html');
  });

  it('Step 3: wires AAC & SEL takeDraft(), preserves SEL skipStartScreen & STEM/Life stretchItems, deduplicates & announces workedExample across all 5 builders, uses logical RTL CSS, and verifies 54/54 mirrors', async () => {
    // 1. AAC & SEL #import-draft takeDraft()
    const { d: aacD } = mountPage('packets-aac.html', {
      url: 'https://packets.test/packets-aac.html#import-draft',
      afterScript: (name, win) => {
        if (name === 'packets_handoff.js' && win.AlloPacketHandoff) {
          win.AlloPacketHandoff.takeDraft = () => Promise.resolve({
            kind: 'aac',
            starterId: 'aac_core_3x4',
            title: 'Snack Time Board',
            homeLanguages: ['es'],
            stationMode: true,
            studentCodes: ['CalmBear3'],
          });
        }
      },
    });
    expect(await until(() => aacD.getElementById('f-batch-names')?.value.includes('CalmBear3'))).toBe(true);

    const { d: selD } = mountPage('packets-sel.html', {
      url: 'https://packets.test/packets-sel.html#import-draft',
      afterScript: (name, win) => {
        if (name === 'packets_handoff.js' && win.AlloPacketHandoff) {
          win.AlloPacketHandoff.takeDraft = () => Promise.resolve({
            kind: 'sel',
            activity: 'sel_calm_toolkit',
            title: 'Calm Reset Card',
            homeLanguages: ['ar'],
            stationMode: true,
            studentCodes: ['WiseOwl5'],
          });
        }
      },
    });
    expect(await until(() => selD.getElementById('f-batch-names')?.value.includes('WiseOwl5'))).toBe(true);

    // 2. SEL skipStartScreen & STEM/Life stretchItems reopen
    const rt = loadScripts([
      'word_sounds_take_home_loader.js',
      'packets_verify_core.js',
      'packet_sel_builder.js',
      'packet_stem_lab_builder.js',
      'packet_life_skills_builder.js',
      'packet_manipulative_builder.js',
      'packet_sort_write_adapters.js',
      'packets_main_app_compiler.js',
    ]);
    const loader = rt.AlloWordSoundsTakeHome;
    const verify = rt.AlloPacketVerify;

    const selBuilt = rt.AlloPacketSel.buildSelPacket({ loader, activity: 'sel_first_then', skipStartScreen: true });
    const selRe = rt.AlloPacketSel.readSelPacket(new TextEncoder().encode(selBuilt.html), verify);
    expect(selRe.ok).toBe(true);
    expect(selRe.skipStartScreen).toBe(true);

    const stemStarter = rt.AlloPacketStemLab.starters()[0];
    const stemBuilt = rt.AlloPacketStemLab.buildStemLabPacket({
      loader,
      activity: stemStarter.activity,
      title: stemStarter.title,
      items: stemStarter.items,
      stretchItems: [{ id: 'st-extra-1', prompt: 'Extra challenge question', answer: 5, tolerance: 0.1 }],
      adaptiveScaffold: true,
    });
    const stemRe = rt.AlloPacketStemLab.readStemLabPacket(new TextEncoder().encode(stemBuilt.html), verify);
    expect(stemRe.ok).toBe(true);
    expect(Array.isArray(stemRe.stretchItems)).toBe(true);
    expect(stemRe.stretchItems.length).toBe(1);

    const lifeBuilt = rt.AlloPacketLifeSkills.buildLifeSkillsPacket({
      loader,
      starterId: 'ls_money_change',
      adaptiveScaffold: true,
    });
    const lifeRe = rt.AlloPacketLifeSkills.readLifeSkillsPacket(new TextEncoder().encode(lifeBuilt.html), verify);
    expect(lifeRe.ok).toBe(true);
    expect(lifeRe.stretchItems && typeof lifeRe.stretchItems === 'object').toBe(true);

    // 3. workedExample toggle: role="status", ctx.announce, and deduplicated ctx.support('workedExample') on live adapter DOM
    const dom = new JSDOM('<!doctype html><html><body><div id="r"></div></body></html>');
    openWindows.push(dom.window);
    const doc = dom.window.document;
    const elFn = (tag, attrs, kids) => {
      const n = doc.createElement(tag);
      if (attrs) Object.keys(attrs).forEach((k) => {
        if (k === 'text') n.textContent = attrs[k];
        else if (k === 'hidden') n.hidden = !!attrs[k];
        else if (k === 'on') Object.keys(attrs[k]).forEach((ev) => n.addEventListener(ev, attrs[k][ev]));
        else n.setAttribute(k, attrs[k]);
      });
      if (Array.isArray(kids)) kids.forEach((c) => { if (c) n.appendChild(c); });
      return n;
    };
    const supCalls = [];
    const announcements = [];
    const rootEl = doc.getElementById('r');
    rt.AlloPacketSortWriteAdapters.ADAPTERS.concept_sort.render({
      id: 'cs1',
      prompt: 'Sort states of matter',
      categories: ['Solid', 'Liquid'],
      cards: [{ id: 'c1', text: 'Ice', category: 'Solid' }, { id: 'c2', text: 'Water', category: 'Liquid' }],
      workedExample: 'Ice keeps its shape, so it belongs in Solid.',
    }, {
      root: rootEl,
      doc,
      el: elFn,
      fmt: (s) => String(s || ''),
      L: {},
      check: false,
      support: (k) => supCalls.push(k),
      announce: (m) => announcements.push(m),
      answer: () => {},
    });
    const exBtn = rootEl.querySelector('[data-cs-example-btn]');
    const exBox = rootEl.querySelector('[data-cs-example]');
    expect(exBtn && exBox).toBeTruthy();
    exBtn.click(); // open #1
    exBtn.click(); // close
    exBtn.click(); // open #2
    expect(exBox.getAttribute('role')).toBe('status');
    expect(supCalls.filter((k) => k === 'workedExample').length).toBe(1);
    expect(announcements.length).toBe(3);
    expect(announcements[0]).toContain('Worked example shown');
    expect(announcements[1]).toBe('Worked example hidden.');

    // Verify all 5 builders include deduplicated _exLogged + logical RTL CSS in Compiler
    for (const f of ['packet_sort_write_adapters.js', 'packets_main_app_compiler.js', 'packet_life_skills_builder.js', 'packet_manipulative_builder.js', 'packet_stem_lab_builder.js']) {
      expect(read(f), f).toContain('_exLogged');
    }
    const cmpSrc = read('packets_main_app_compiler.js');
    expect(cmpSrc).toContain('text-align:start');
    expect(cmpSrc).toContain('border-inline-start:5px solid');
    expect(cmpSrc).toContain('padding-inline-start:20px');

    // 4. 54/54 SHA-256 desktop mirror verification across all 18 Wave 150 modified files
    const modified = [
      'packet_aac_builder.js', 'packet_playlist_builder.js', 'packets-playlist.js',
      'packet_sound_check_builder.js', 'packet_cat_builder.js', 'packets_reopen.js',
      'packets-check.js', 'packets-sound-check.js', 'packets-cat.js', 'packets_handoff.js',
      'packets-aac.js', 'packets-sel.js', 'packet_sel_builder.js',
      'packet_sort_write_adapters.js', 'packets_main_app_compiler.js',
      'packet_life_skills_builder.js', 'packet_manipulative_builder.js', 'packet_stem_lab_builder.js',
    ];
    const mirrors = presentCopies(['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build']);
    let verified = 0;
    for (const f of modified) {
      const rootHash = sha256(path.join(ROOT, f));
      for (const dir of mirrors) {
        const dest = path.join(ROOT, dir, f);
        expect(existsSync(dest), `missing mirror ${dest}`).toBe(true);
        expect(sha256(dest), `hash mismatch ${dest}`).toBe(rootHash);
        verified++;
      }
    }
    expect(verified).toBe(18 * mirrors.length);
  });
});
