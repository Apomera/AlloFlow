import { afterAll, describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { webcrypto } from 'node:crypto';
import { TextDecoder, TextEncoder } from 'node:util';
import { JSDOM, VirtualConsole } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');

const g = { crypto: webcrypto };
g.window = g;
new Function('window', read('word_sounds_take_home_loader.js')).call(g, g);
const TH = g.AlloWordSoundsTakeHome;

const VERIFY = require(path.join(ROOT, 'packets_verify_core.js'));
const LIFE = require(path.join(ROOT, 'packet_life_skills_builder.js'));
const MAZE = require(path.join(ROOT, 'packet_maze_builder.js'));
const PC = require(path.join(ROOT, 'packet_check_builder.js'));
const SB = require(path.join(ROOT, 'packets_station_bilingual.js'));

const openedWindows = [];
afterAll(() => {
  openedWindows.forEach((w) => {
    try { w.close(); } catch (_) {}
  });
});

function buildFixtures() {
  const lifeCheck = LIFE.buildLifeSkillsPacket({
    loader: TH,
    starterId: 'ls_community_signs',
    mode: 'probe',
    form: 'Form A',
    allowReadAloudInCheck: true,
  });

  const formD = MAZE.benchmarkBands()[1].forms.find((f) => f.form === 'D');
  const mazeCheck = MAZE.buildMazePacket({
    title: formD.title,
    passage: formD.passage,
    everyN: formD.everyN,
    mode: 'probe',
    form: formD.form,
    discontinueAfter3Errors: true,
    stationMode: true,
    homeLanguages: ['es', 'ar'],
    stationBilingual: SB,
    loader: TH,
  });

  const minimalCheck = PC.buildCheckPacket({
    lesson: PC.lessonFromMathProblems({
      title: 'Facts to 20',
      problems: PC.parseProblems('7+8,12-5,3+4'),
      timeLimitS: 60,
    }),
    loader: TH,
  });

  const olderPractice = read('tests/fixtures/packets_verify/older-practice-file.html');

  return { lifeCheck, mazeCheck, minimalCheck, olderPractice };
}

function openVerifyPage() {
  const dom = new JSDOM(read('packets-verify.html'), {
    runScripts: 'outside-only',
    pretendToBeVisual: true,
    url: 'https://packets.test/site/packets-verify.html',
  });
  const w = dom.window;
  const d = w.document;
  openedWindows.push(w);
  w.TextEncoder = TextEncoder;
  w.TextDecoder = TextDecoder;
  w.HTMLElement.prototype.scrollIntoView = function () {};
  for (const script of d.querySelectorAll('script[src]')) {
    w.eval(read(script.getAttribute('src')));
  }
  const $ = (id) => d.getElementById(id);
  return {
    w,
    d,
    $,
    drop: async (html, name) => {
      const before = d.querySelectorAll('.report').length;
      const ev = new w.Event('drop', { bubbles: true, cancelable: true });
      ev.dataTransfer = {
        types: ['Files'],
        files: [new w.File([html], name, { type: 'text/html' })],
      };
      $('main').dispatchEvent(ev);
      for (let i = 0; i < 150 && d.querySelectorAll('.report').length <= before; i++) {
        await new Promise((r) => setTimeout(r, 10));
      }
      const reports = [...d.querySelectorAll('.report')];
      return reports[reports.length - 1];
    },
    aboutItems: (reportEl) => {
      const box = [...reportEl.querySelectorAll('details')].find(
        (b) => b.querySelector('.part-title')?.textContent === 'What this file says about itself'
      );
      return box ? [...box.querySelectorAll('.part-body li')].map((li) => li.textContent) : [];
    },
  };
}

function openOpenPage() {
  const virtualConsole = new VirtualConsole();
  const dom = new JSDOM(read('packets-open.html'), {
    runScripts: 'outside-only',
    pretendToBeVisual: true,
    url: 'https://packets.test/site/packets-open.html',
    virtualConsole,
  });
  const w = dom.window;
  const d = w.document;
  openedWindows.push(w);
  w.TextEncoder = TextEncoder;
  w.TextDecoder = TextDecoder;
  Object.defineProperty(w, 'crypto', { configurable: true, value: webcrypto });
  for (const src of ['packets-page.js', 'packets_verify_core.js', 'packets_handoff.js', 'packets-open.js']) {
    w.eval(read(src));
  }
  const $ = (id) => d.getElementById(id);
  return {
    w,
    d,
    $,
    choose: async (html, name) => {
      $('found').hidden = true;
      $('problem').hidden = true;
      const input = $('file');
      Object.defineProperty(input, 'files', {
        configurable: true,
        value: [new w.File([html], name, { type: 'text/html' })],
      });
      input.dispatchEvent(new w.Event('change', { bubbles: true }));
      for (let i = 0; i < 100 && $('found').hidden && $('problem').hidden; i++) {
        await new Promise((r) => setTimeout(r, 10));
      }
    },
  };
}

describe('Wave 62 — Assessment & Accommodation Metadata in Verify Core, Verify UI, and Open Page', () => {
  const { lifeCheck, mazeCheck, minimalCheck, olderPractice } = buildFixtures();

  it('packets_verify_core.js detects read-only metadata in readParts and verifyPacket while staying closed', () => {
    // 1. Life Skills Check with allowReadAloudInCheck: true
    const lifeParts = VERIFY.readParts(lifeCheck.html);
    expect(lifeParts.ok).toBe(true);
    expect(lifeParts.about).toEqual({
      stationMode: false,
      homeLanguages: [],
      readAloudAccommodation: true,
      discontinueAfter3Errors: false,
      switchScanAvailable: true,
      // 2026-12-07: a check with no glossary and no worked examples is marked clean since 2026-12-03 (waves 113-120 pin it).
      checkIntegrityClean: true,
    });

    const lifeRep = VERIFY.verifyPacket(lifeCheck.html);
    expect([lifeRep.ok, lifeRep.result, lifeRep.counts.look, lifeRep.counts.notExpected]).toEqual([true, 'closed', 0, 0]);
    expect(lifeRep.about).toEqual(lifeParts.about);
    expect(lifeRep.plain.about).toContain('Check accommodation: Read Aloud enabled (logged in Check results).');
    expect(lifeRep.plain.about).toContain('Accessibility: Switch auto-scan available in Reading tools (Aa).');
    expect(lifeRep.plain.about.some((l) => /Shared-device station mode/i.test(l))).toBe(false);
    expect(lifeRep.plain.about.some((l) => /Offline home-language directions/i.test(l))).toBe(false);
    expect(lifeRep.plain.about.some((l) => /Ceiling rule:/i.test(l))).toBe(false);
    expect(lifeRep.plain.about[lifeRep.plain.about.length - 1]).toMatch(/^Inside the file:/);

    // 2. Maze Form D Check with discontinueAfter3Errors + stationMode + homeLanguages: ['es', 'ar']
    const mazeParts = VERIFY.readParts(mazeCheck.html);
    expect(mazeParts.ok).toBe(true);
    expect(mazeParts.about).toEqual({
      stationMode: true,
      homeLanguages: ['es', 'ar'],
      readAloudAccommodation: false,
      discontinueAfter3Errors: true,
      switchScanAvailable: true,
      // 2026-12-07: a check with no glossary and no worked examples is marked clean since 2026-12-03 (waves 113-120 pin it).
      checkIntegrityClean: true,
    });

    const mazeRep = VERIFY.verifyPacket(mazeCheck.html);
    expect([mazeRep.ok, mazeRep.result, mazeRep.counts.look, mazeRep.counts.notExpected]).toEqual([true, 'closed', 0, 0]);
    expect(mazeRep.about).toEqual(mazeParts.about);
    expect(mazeRep.plain.about.some((l) => l.includes('Offline home-language directions: Spanish, Arabic'))).toBe(true);
    expect(mazeRep.plain.about.some((l) => l.includes('Shared-device station mode: on') && l.includes('up to 15 encrypted QR codes in tab memory only, never saved to browser storage'))).toBe(true);
    expect(mazeRep.plain.about).toContain('Ceiling rule: 3 consecutive errors flagged (non-blocking).');
    expect(mazeRep.plain.about).toContain('Accessibility: Switch auto-scan available in Reading tools (Aa).');
    expect(mazeRep.plain.about.some((l) => /Check accommodation: Read Aloud/i.test(l))).toBe(false);
    expect(mazeRep.plain.about[mazeRep.plain.about.length - 1]).toMatch(/^Inside the file:/);

    // Report plain text also includes the surfaced rows
    const mazeText = VERIFY.reportText(mazeRep, { file: 'maze-form-d.html' });
    expect(mazeText).toContain('Offline home-language directions: Spanish, Arabic');
    expect(mazeText).toContain('Ceiling rule: 3 consecutive errors flagged (non-blocking).');
    expect(mazeText).toContain('Accessibility: Switch auto-scan available in Reading tools (Aa).');

    // 3. Minimal standard check (no station mode, no home languages, no read-aloud accommodation, no 3-error ceiling)
    const minParts = VERIFY.readParts(minimalCheck.html);
    expect(minParts.ok).toBe(true);
    expect(minParts.about).toEqual({
      stationMode: false,
      homeLanguages: [],
      readAloudAccommodation: false,
      discontinueAfter3Errors: false,
      switchScanAvailable: true,
      // 2026-12-07: a check with no glossary and no worked examples is marked clean since 2026-12-03 (waves 113-120 pin it).
      checkIntegrityClean: true,
    });
    const minRep = VERIFY.verifyPacket(minimalCheck.html);
    expect([minRep.ok, minRep.result, minRep.counts.look, minRep.counts.notExpected]).toEqual([true, 'closed', 0, 0]);
    expect(minRep.plain.about.some((l) => /Shared-device station mode|Offline home-language|Check accommodation|Ceiling rule/i.test(l))).toBe(false);

    // 4. Older minimal packet fixture (no switch auto-scan in shell either)
    const olderParts = VERIFY.readParts(olderPractice);
    expect(olderParts.ok).toBe(true);
    expect(olderParts.about).toEqual({
      stationMode: false,
      homeLanguages: [],
      readAloudAccommodation: false,
      discontinueAfter3Errors: false,
      switchScanAvailable: false,
    });
    const olderRep = VERIFY.verifyPacket(olderPractice);
    expect(olderRep.about).toEqual(olderParts.about);
    expect(olderRep.plain.about.some((l) => /Accessibility: Switch auto-scan/i.test(l))).toBe(false);
  });

  it('packets-verify.html / packets-verify.js surfaces metadata cleanly via textContent in the about section', async () => {
    const page = openVerifyPage();

    const lifeCard = await page.drop(lifeCheck.html, 'life-skills-check.html');
    expect(lifeCard.getAttribute('data-result')).toBe('closed');
    const lifeAbout = page.aboutItems(lifeCard);
    expect(lifeAbout).toContain('Check accommodation: Read Aloud enabled (logged in Check results).');
    expect(lifeAbout).toContain('Accessibility: Switch auto-scan available in Reading tools (Aa).');
    expect(lifeAbout.some((l) => /Ceiling rule:/i.test(l))).toBe(false);
    expect(lifeAbout[lifeAbout.length - 1]).toMatch(/^Inside the file:/);

    const mazeCard = await page.drop(mazeCheck.html, 'maze-form-d-check.html');
    expect(mazeCard.getAttribute('data-result')).toBe('closed');
    const mazeAbout = page.aboutItems(mazeCard);
    expect(mazeAbout.some((l) => l.includes('Offline home-language directions: Spanish, Arabic'))).toBe(true);
    expect(mazeAbout.some((l) => l.includes('Shared-device station mode: on') && l.includes('up to 15 encrypted QR codes in tab memory only, never saved to browser storage'))).toBe(true);
    expect(mazeAbout).toContain('Ceiling rule: 3 consecutive errors flagged (non-blocking).');
    expect(mazeAbout).toContain('Accessibility: Switch auto-scan available in Reading tools (Aa).');
    expect(mazeAbout[mazeAbout.length - 1]).toMatch(/^Inside the file:/);

    const minCard = await page.drop(minimalCheck.html, 'facts-check.html');
    expect(minCard.getAttribute('data-result')).toBe('closed');
    const minAbout = page.aboutItems(minCard);
    expect(minAbout.some((l) => /Shared-device station mode|Offline home-language|Check accommodation|Ceiling rule/i.test(l))).toBe(false);
    expect(minAbout).toContain('Accessibility: Switch auto-scan available in Reading tools (Aa).');

    // No active elements ever injected into report list
    expect(page.$('report-list').querySelectorAll('script, iframe, img, svg, a[href^="javascript:"]').length).toBe(0);
  });

  it('packets-open.html / packets-open.js surfaces accommodation, ceiling, station mode, and home languages while leaving simple packets clean', async () => {
    const page = openOpenPage();

    // Life Skills Check with Read Aloud accommodation
    await page.choose(lifeCheck.html, 'life-skills-check.html');
    expect(page.$('found').hidden).toBe(false);
    expect(page.$('found-kind').textContent).toBe('Life Skills check');
    expect(page.$('found-line').textContent).toContain('Check accommodation: Read Aloud.');
    expect(page.$('found-line').textContent).not.toContain('3-error ceiling rule.');
    expect(page.$('found-line').textContent).not.toContain('Shared device station mode.');

    // Maze Form D Check with 3-error ceiling + station mode + home languages
    await page.choose(mazeCheck.html, 'maze-form-d-check.html');
    expect(page.$('found').hidden).toBe(false);
    expect(page.$('found-kind').textContent).toBe('CBM-Maze reading check');
    const mazeLine = page.$('found-line').textContent;
    expect(mazeLine).toContain('3-error ceiling rule.');
    expect(mazeLine).toContain('Home languages: Spanish, Arabic.');
    expect(mazeLine).toContain('Shared device station mode.');
    expect(mazeLine).not.toContain('Check accommodation: Read Aloud.');

    // Minimal Check remains completely clean and unchanged
    await page.choose(minimalCheck.html, 'facts-check.html');
    expect(page.$('found').hidden).toBe(false);
    expect(page.$('found-kind').textContent).toBe('A check');
    expect(page.$('found-line').textContent).toBe('3 questions.');
  });

  it('enforces zero innerHTML, zero raw URLs, and American English across all three inspector scripts', () => {
    const allowedUrls = {
      'packets_verify_core.js': ['https://script.google.com', 'https://script.googleusercontent.com'],
      'packets-verify.js': [],
      'packets-open.js': [],
    };
    const urlRe = /\bhttps?:\/\/[^\s"'`<>)\]},;]+|(?:^|[^:\w/.\\*])(\/\/[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,}(?![a-z0-9-])[^\s"'`<>)\]},;]*)/gi;
    const britishRe = /practis|standardis|licence|colour|\bmarking\b|\bmarked\b|\btick(?:ed|s)?\b|USB stick|\bwhilst\b|\bmaths\b|favour|behaviour|\bcentre\b/i;

    for (const file of ['packets_verify_core.js', 'packets-verify.js', 'packets-open.js']) {
      const src = read(file);
      // Zero innerHTML / markup injection APIs outside packets_verify_core.js's own scan rule regexes
      if (file !== 'packets_verify_core.js') {
        expect(src, file).not.toMatch(/\binnerHTML\b|\bouterHTML\b|\binsertAdjacentHTML\b|\bdocument\s*\.\s*write/);
      } else {
        // packets_verify_core.js must never call innerHTML/document.write as code (only mentions them in rule #markup-from-text)
        expect(src, file).not.toMatch(/\.\s*(?:innerHTML|outerHTML)\s*=|\.\s*insertAdjacentHTML\s*\(/);
      }
      // Zero raw URLs beyond the two existing MAILBOX_SOURCES constants in packets_verify_core.js
      const foundUrls = [];
      let m;
      urlRe.lastIndex = 0;
      while ((m = urlRe.exec(src))) {
        foundUrls.push(m[1] || m[0]);
      }
      expect(foundUrls, file).toEqual(allowedUrls[file]);
      // American English (ignoring m.licence compatibility read in packets_verify_core.js)
      expect(britishRe.exec(src.replace(/\bm\.licence\b/g, '')), file).toBeNull();
    }
  });
});
