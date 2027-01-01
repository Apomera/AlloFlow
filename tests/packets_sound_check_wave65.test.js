import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const sc = require('../packet_sound_check_builder.js');
const reader = require('../packets_results_reader.js');
const qr = require('../packets_qr_crypto.js');
const R = require('../packets_reopen.js');
const V = require('../packets_verify_core.js');
const read = (f) => readFileSync(f, 'utf8');

describe('Item 2.9 — Adaptive Sound Skills Check & Teacher Guide', () => {
  it('defines 7 ordered developmental levels and 3 parallel forms (A, B, C) with 4 items per level', () => {
    expect(sc.LEVELS.length).toBe(7);
    expect(sc.LEVELS.map((l) => l.level)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    for (const form of ['A', 'B', 'C']) {
      for (let lvl = 1; lvl <= 7; lvl++) {
        const items = sc.formItems(form, lvl);
        expect(items.length, `${form}-L${lvl}`).toBe(4);
        for (const it of items) {
          expect(it.choices.length).toBe(4);
          expect(it.choices).toContain(it.answer);
        }
      }
    }
  });

  it('steps down on early misses, establishes floor + teaching target, and stops cleanly', () => {
    const eng = sc.createAdaptiveEngine({ form: 'A', startLevel: 4, mode: 'adult' });
    // Miss 3 on Level 4 -> steps down to Level 3
    eng.record({ correct: false, ms: 1200 });
    eng.record({ correct: false, ms: 1500 });
    let s = eng.record({ correct: false, ms: 1600 });
    expect(s.done).toBe(false);
    expect(s.current.level).toBe(3);

    // Get 4/4 quick on Level 3 -> floor established, higher level (4) already failed -> stops cleanly!
    for (let i = 0; i < 4; i++) s = eng.record({ correct: true, automatic: true, ms: 900 });
    expect(s.done).toBe(true);
    expect(s.stopReason).toBe('floor_and_target_found');
    expect(s.solid.map((x) => x.level)).toEqual([3]);
    expect(s.teachNext.level).toBe(4);
  });

  it('steps up when quick and accurate, and flags accurate-but-slow levels cleanly', () => {
    const eng = sc.createAdaptiveEngine({ form: 'B', startLevel: 5, mode: 'adult' });
    // Level 5: 4/4 accurate but slow -> steps up to Level 6
    for (let i = 0; i < 4; i++) eng.record({ correct: true, automatic: false, ms: 3200 });
    expect(eng.currentItem().level).toBe(6);
    // Level 6: 1/4 right -> stops since floor (Level 5) already found
    eng.record({ correct: true, automatic: true, ms: 1100 });
    eng.record({ correct: false, ms: 2000 });
    eng.record({ correct: false, ms: 2000 });
    const s = eng.record({ correct: false, ms: 2000 });
    expect(s.done).toBe(true);
    expect(s.buildingSpeed.map((x) => x.level)).toEqual([5]);
    expect(s.teachNext.level).toBe(6);
  });

  it('saves standard alloflow-packet-result/1 CSV and JSON that packets_results_reader.js reads cleanly across Forms A-C', async () => {
    const eng = sc.createAdaptiveEngine({ form: 'C', startLevel: 3, mode: 'student' });
    for (let i = 0; i < 4; i++) eng.record({ correct: true, automatic: true, ms: 1000 });
    for (let i = 0; i < 4; i++) eng.record({ correct: false, automatic: false, ms: 2600 });
    const sum = eng.summary();
    const files = sc.buildResultsFiles(sum, { codeName: 'Cobalt Otter' });
    expect(files.csvName).toMatch(/^Sound-Skills-Check-C__Cobalt-Otter__/);
    const parsedCsv = await reader.read(files.csvText, files.csvName);
    expect(parsedCsv.ok).toBe(true);
    expect(parsedCsv.sessions.length).toBe(1);
    const sess = parsedCsv.sessions[0];
    expect(sess.mode).toBe('probe'); // internal check mode
    expect(sess.measureName).toBe('Sound skills check');
    expect(sess.unitName).toBe('items correct');
    expect(sess.learner).toBe('Cobalt Otter');
    expect(sess.form).toBe('C');

    // JSON export parses cleanly too (including value & teachNextLevel) and follow-up rotates Form C -> Form A
    const parsedJson = await reader.read(files.jsonText, files.jsonName);
    expect(parsedJson.ok).toBe(true);
    expect(parsedJson.sessions[0].value).toBe(sum.totalRight);
    expect(parsedJson.sessions[0].unitName).toBe('items correct');
    const followup = require('../packets_followup.js');
    const fu = followup.analyzeFollowup({
      scope: 'student',
      learner: { key: 'cobalt otter', label: 'Cobalt Otter', sessions: parsedJson.sessions },
    }, { reader });
    expect(fu.targets.sound_check).toBeTruthy();
    expect(fu.targets.sound_check.recommendedForm).toBe('A');
  });

  it('keeps packets-sound-check.html and packets-sound-skills-guide.html strict-CSP and free of banned words', () => {
    const banned = /\b(test|tests|testing|assessment|assessments|probe|probes|norms?|normed|benchmarks?|at grade level|percentile|diagnos\w*|learners?)\b/i;
    for (const file of ['packets-sound-check.html', 'packets-sound-skills-guide.html']) {
      const html = read(file);
      expect(html, file).toContain("connect-src 'none'");
      expect(html, file).toContain('Runs without AI. No account.');
      // Strip script/meta tags and inspect visible text
      const visible = html.replace(/<head[\s\S]*?<\/head>/i, '').replace(/<[^>]+>/g, ' ');
      // 2026-12-07: the guide now says how much help to choose. One phrase there holds the word and is allowed, word for word:
      // the limit "It is not a standardized test." (2026-12-09: the format once named "Test, teach, retest" is now "Try, teach, try again".)
      // 2026-12-20: the shared .top-menu nav link "RTI studies and local norms" is canonical across all 44 tool pages.
      const normalized = visible.replace(/\s+/g, ' ').replace('RTI studies and local norms', ' ');
      const checked = file === 'packets-sound-skills-guide.html'
        ? normalized.replace('It is not a standardized test.', ' ')
        : normalized;
      expect(checked, file).not.toMatch(banned);
    }
  });

  it('builds a standalone offline HTML check file and links cleanly from packets.html, packets-make.html, and _redirects', () => {
    const offline = sc.buildOfflineHtml({ form: 'B', startLevel: 4, mode: 'student' });
    expect(offline.filename).toBe('Sound-Skills-Check-Form-B-student.html');
    expect(offline.html).toContain("connect-src 'none'");
    expect(offline.html).toContain('Runs without AI. No account.');
    expect(offline.html).toContain('alloflow-packet-result/1');
    expect(offline.html).toContain('"form":"B"');
    expect(offline.html).toContain('alloflow-packet-save');
    expect(offline.html).toContain('getTimezoneOffset');
    expect(offline.html).toContain('keydown');
    expect(offline.html).toContain('b-print');
    expect(offline.html).toContain('@media print');
    const V = require('../packets_verify_core.js');
    const rep = V.verifyPacket(offline.html);
    expect(rep.result).toBe('closed');
    expect(rep.counts.notExpected).toBe(0);
    expect(rep.counts.look).toBe(0);
    expect(read('packets-sound-check.html')).toContain('id="sc-run-level" tabindex="-1"');
    expect(read('packets-sound-check.html')).toContain('id="sc-done-title" tabindex="-1"');
    expect(read('packets-sound-check.html')).toContain('id="sc-print-summary"');
    const banned = /\b(test|tests|testing|assessment|assessments|probe|probes|norms?|normed|benchmarks?|at grade level|percentile|diagnos\w*|learners?)\b/i;
    const visibleOffline = offline.html.replace(/<head[\s\S]*?<\/head>/i, '').replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<[^>]+>/g, ' ');
    expect(visibleOffline).not.toMatch(banned);

    expect(read('packets.html')).toContain('href="packets-sound-check.html"');
    expect(read('packets.html')).toContain('href="packets-sound-skills-guide.html"');
    expect(read('packets-make.html')).toContain('href="packets-sound-check.html"');
    expect(read('packets-make.html')).toContain('href="packets-sound-skills-guide.html"');
    expect(read('_redirects')).toContain('/sound-check /packets-sound-check.html 302');
    expect(read('_redirects')).toContain('/sound-skills-guide /packets-sound-skills-guide.html 302');
  });

  it('maps Sound Skills Check levels to buildable Word Sounds activities, parses #activities= and keeps all maker menus in sync', async () => {
    const fs = await import('node:fs');
    const tool = require('../dev-tools/make_word_sounds_packet.cjs');
    const { builder, core, loader } = tool.loadParts();
    const buildable = builder.SUPPORTED_ACTIVITIES.filter((id) => loader.ADAPTERS[id] && core.ACTIVITY_SKILLS[id]);
    for (const lvl of sc.LEVELS) {
      expect(lvl.activities.length, `L${lvl.level}`).toBeGreaterThan(0);
      for (const act of lvl.activities) {
        expect(buildable, `L${lvl.level}:${act}`).toContain(act);
      }
    }
    expect(read('packets-make.js')).toContain('applyActivitiesHash');
    expect(read('packets-make.js')).toContain('Pre-selected from Sound Skills Check:');

    const pages = fs.readdirSync('.').filter((f) => /^packets[\w-]*\.html$/.test(f)).sort();
    let menuCount = 0;
    let expectedLinks;
    for (const p of pages) {
      const m = read(p).match(/<details class="top-menu">[\s\S]*?<\/details>/);
      if (!m) continue;
      menuCount++;
      const links = [...m[0].matchAll(/href="([^"]+)"/g)].map((hit) => hit[1]);
      expect(links, p).toHaveLength(79);
      expect(new Set(links).size, p).toBe(links.length);
      if (!expectedLinks) expectedLinks = links;
      expect(links, p).toEqual(expectedLinks);
      expect(m[0], p).toContain('packets-sound-check.html');
      expect(m[0], p).toContain('packets-cat.html');
      expect(m[0], p).toContain('>Maze Reading</a>');
      expect(m[0], p).toMatch(/>STEM [Qq]uick [Cc]hecks<\/a>/);
      expect(m[0], p).not.toContain('>STEM Labs</a>');
      expect(m[0], p).not.toContain('>CBM-Maze Reading</a>');
    }
    // 2026-11-28: packets-sound-check.html and packets-cat.html include the shared Switch maker menu (24 pages).
    // 2026-12-01 (Decision 1): packets-literacy-cbm.html also includes the shared Switch maker menu (25 pages).
    // 2026-12-13 (Wave 26): packets-rti.html synced with the shared Switch maker menu (26 pages).
    // 2026-12-30 (90-page parity merge): includes guided pathways, secondary reading/math, STEM labs, typing, and district pages (76 pages).
    expect(menuCount).toBe(80);
  });

  it('supports Sealed QR result return and bilingual RTL/LTR directions with zero banned words', async () => {
    const kp = qr.generateKeyPair();
    const offAr = sc.buildOfflineHtml({
      form: 'B', startLevel: 3, mode: 'student', homeLang: 'ar', studentCode: 'Cobalt Otter',
      qrPublicKey: kp.publicKey, qrCrypto: qr,
    });
    expect(offAr.filename).toBe('Sound-Skills-Check-Form-B-student__Cobalt-Otter.html');
    expect(offAr.html).toContain('"dir":"rtl"');
    expect(offAr.html).toContain('"studentCode":"Cobalt Otter"');
    expect(offAr.html).toContain(kp.fingerprint);
    const rep = V.verifyPacket(offAr.html);
    expect(rep.result).toBe('closed');
    expect(rep.counts.notExpected).toBe(0);
    expect(rep.counts.look).toBe(0);

    const banned = /\b(test|tests|testing|assessment|assessments|probe|probes|norms?|normed|benchmarks?|at grade level|percentile|diagnos\w*|learners?)\b/i;
    const visibleOffline = offAr.html.replace(/<head[\s\S]*?<\/head>/i, '').replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<[^>]+>/g, ' ');
    expect(visibleOffline).not.toMatch(banned);

    // Reopen preserves homeLang
    const reopened = R.readSoundCheck(offAr.html, { verify: V });
    expect(reopened.ok).toBe(true);
    expect(reopened.soundCheck.homeLang).toBe('ar');

    // End-to-end Sealed QR encrypt -> decrypt -> packets_results_reader.js
    const eng = sc.createAdaptiveEngine({ form: 'B', startLevel: 3, mode: 'student' });
    for (let i = 0; i < 4; i++) eng.record({ correct: true, automatic: true, ms: 900 });
    for (let i = 0; i < 4; i++) eng.record({ correct: false, automatic: false, ms: 2600 });
    const files = sc.buildResultsFiles(eng.summary(), { codeName: 'Cobalt Otter' });
    const sealed = qr.sealResult(files.json, kp.publicKey);
    const unsealed = qr.unsealResult(sealed.code, kp.secretKey);
    expect(unsealed.ok).toBe(true);
    const parsedQr = await reader.read(JSON.stringify(unsealed.result), 'sealed-sc.json');
    expect(parsedQr.ok).toBe(true);
    expect(parsedQr.sessions[0].measureName).toBe('Sound skills check');
    expect(parsedQr.sessions[0].value).toBe(4);
    expect(parsedQr.sessions[0].unitName).toBe('items correct');
    expect(parsedQr.sessions[0].score.teachNextLevel).toBe(4);

    // Live page hooks
    const html = read('packets-sound-check.html');
    expect(html).toContain('id="sc-lang"');
    expect(html).toContain('id="sc-qr-anchor"');
    expect(html).toContain('id="sc-bi-run"');
    expect(html).toContain('id="sc-qr-wrap"');
  });

  it('supports Adult keyboard shortcuts, Undo across level transitions, offline voice, and Form A-C Batch ZIP', () => {
    const eng = sc.createAdaptiveEngine({ form: 'A', startLevel: 4, mode: 'adult' });
    eng.record({ correct: false, ms: 1200 });
    eng.record({ correct: false, ms: 1200 });
    const third = eng.currentItem();
    eng.record({ correct: false, ms: 1200 }); // steps down to Level 3
    expect(eng.currentItem().level).toBe(3);
    eng.undo();
    expect(eng.currentItem().level).toBe(4);
    expect(eng.currentItem().item.id).toBe(third.item.id);

    const off = sc.buildOfflineHtml({ form: 'A', startLevel: 3, mode: 'adult' });
    expect(off.html).toContain('id:"b-speak"');
    expect(off.html).toContain('id:"b-undo"');
    expect(off.html).toContain('"engine":"speechSynthesis"');
    const rep = V.verifyPacket(off.html);
    expect(rep.result).toBe('closed');
    expect(rep.counts.notExpected).toBe(0);
    expect(rep.counts.look).toBe(0);

    const html = read('packets-sound-check.html');
    expect(html).toContain('packets_zip.js');
    expect(html).toContain('id="sc-batch-box"');
    expect(html).toContain('id="sc-batch-rotate"');
    expect(html).toContain('id="sc-batch-zip"');
    expect(html).toContain('id="sc-undo"');
    expect(read('packets-results.js')).toContain('data-group-sound-skills');
  });
  it('Pilot review blockers: randomizes slots, fixes Level 5/fox items, descends to Level 1 floor, strips slashes for TTS/K-2, and records pilot telemetry', () => {
    // Level 5 items no longer leak phonemes in parentheses, and C4-2 uses "bus" instead of "fox"
    for (const form of ['A', 'B', 'C']) {
      for (const it of sc.formItems(form, 5)) {
        expect(it.prompt).not.toMatch(/\(\/[^)]+\/\)/);
      }
    }
    const c4 = sc.formItems('C', 4);
    expect(c4.some((it) => it.word === 'fox')).toBe(false);
    expect(c4.some((it) => it.id === 'C4-2' && it.word === 'bus')).toBe(true);

    // Shuffled choices do not use a fixed shift cycle and preserve all 4 choices
    const slots = new Set();
    for (let i = 0; i < 40; i++) {
      const sh = sc.shuffleChoices(['a', 'b', 'c', 'd']);
      expect(sh.slice().sort()).toEqual(['a', 'b', 'c', 'd']);
      slots.add(sh.indexOf('a'));
    }
    expect(slots.size).toBeGreaterThanOrEqual(3);

    // Spoken prompt and student labels strip linguist slashes
    expect(sc.spokenPrompt('Put these sounds together: /m/ - /a/ - /p/.')).not.toContain('/');
    expect(sc.spokenPrompt('Change the first sound in "hop" to /m/.')).not.toContain('/');
    expect(sc.formatChoiceLabel('/sh/', 'student')).toBe('sh');
    expect(sc.formatChoiceLabel('/sh/', 'adult')).toBe('/sh/');

    // Floor descent: missing everything from Level 3 visits Level 2 AND Level 1 and targets Level 1
    const eng = sc.createAdaptiveEngine({ form: 'A', startLevel: 3, mode: 'student' });
    let s;
    for (let i = 0; i < 12 && !(s && s.done); i++) {
      s = eng.record({ correct: false, ms: 2400, choicePositions: ['x', 'y', 'z', 'w'], correctSlot: 2 });
    }
    expect(s.done).toBe(true);
    expect(s.levelsChecked.map((l) => l.level)).toEqual([1, 2, 3]);
    expect(s.teachNext.level).toBe(1);

    // Pilot telemetry in export
    const files = sc.buildResultsFiles(s, { codeName: 'Amber Otter', replays: 2, audioFailures: 1, homeLanguageOn: true });
    expect(files.json.score.deliveryMode).toBe('student');
    expect(files.json.score.startLevel).toBe(3);
    expect(files.json.score.replays).toBe(2);
    expect(files.json.score.audioFailures).toBe(1);
    expect(files.json.score.homeLanguageOn).toBe(true);
    expect(files.json.items[0].choicePositions).toEqual(['x', 'y', 'z', 'w']);
    expect(files.json.items[0].supports.correctSlot).toBe(2);

    // Live and offline code no longer contain modulo slot cycling or raw RT clamping
    const liveJs = read('packets-sound-check.js');
    expect(liveJs).not.toContain('cur.itemNumber % choices.length');
    expect(liveJs).not.toContain('Math.min(1900');
    const offline = sc.buildOfflineHtml({ form: 'A', startLevel: 3, mode: 'student' });
    expect(offline.html).not.toContain('c.itemNumber%ch.length');
    expect(offline.html).not.toContain('Math.min(1900');
  });
});
