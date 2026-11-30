// 2026-11-29: fixes from the live test of v1.21 (demo-videos/v1.21-test-findings.md). One describe block per fix.
import { afterEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { JSDOM, VirtualConsole } from 'jsdom';

const require = createRequire(import.meta.url);
const cat = require('../packet_cat_builder.js');
const sc = require('../packet_sound_check_builder.js');
const reader = require('../packets_results_reader.js');
const read = (f) => readFileSync(f, 'utf8');
const pool = () => JSON.parse(read('packets_cat_pools/pool-01.json'));
// merge 2026-11-29: these helpers came with the bundle's section 2 (patch 0013, not ported in this file); section 4
// needs them too.
const flush = async (n = 10) => { for (let i = 0; i < n; i++) await new Promise((r) => setTimeout(r, 0)); };
const open = [];
afterEach(() => { while (open.length) { try { open.pop().window.close(); } catch (_) { /* closed */ } } });
const quietConsole = () => { const vc = new VirtualConsole(); vc.on('jsdomError', () => {}); return vc; };
// The CSV a v1.21 check saved: no #summary / #score rows, but "summary","title" and "summary","score",{json} at the end.
// Made from today's CSV and JSON so the reader's fallback for files already saved is tested too.
const asV121Csv = (files) => files.csvText.split('\r\n').filter((line) => !/^"#(?:summary|score)"/.test(line)).filter((line) => line !== '')
  .concat(['"summary","title","' + String(files.json.title || files.json.lessonTitle || '').replace(/"/g, '""') + '"',
    '"summary","score","' + JSON.stringify(files.json.score).replace(/"/g, '""') + '"']).join('\r\n') + '\r\n';

// A reader who is right on words at or below a tier and wrong above it.
function catSession(rightUpTo) {
  const e = cat.createCatEngine({ pool: pool(), startTier: 3, mode: 'student' });
  let c;
  let guard = 0;
  while ((c = e.currentItem()) && guard++ < 40) {
    const ok = c.tier <= rightUpTo;
    e.record({ correct: ok, automatic: ok, ms: 1200, response: ok ? c.item.word : c.choices.find((w) => w !== c.item.word) });
  }
  return cat.buildResultsFiles(e.summary(), { codeName: 'Amber Fox' });
}
// A child who is right through a level and wrong above it.
function soundSession(rightUpTo, mode) {
  const e = sc.createAdaptiveEngine({ form: 'A', startLevel: 3, mode: mode || 'student' });
  let c;
  let guard = 0;
  while ((c = e.currentItem()) && guard++ < 60) {
    const ok = c.level <= rightUpTo;
    e.record({ correct: ok, automatic: ok, ms: 1100, response: ok ? c.item.answer : c.item.choices.find((w) => w !== c.item.answer) });
  }
  return sc.buildResultsFiles(e.summary(), { codeName: 'Coral Otter' });
}
const sameResult = (a, b) => {
  expect(a.ok).toBe(true);
  expect(b.ok).toBe(true);
  const x = a.sessions[0], y = b.sessions[0];
  expect(x.mode).toBe('probe');
  expect(x.measure).toBe(y.measure);
  expect(x.unit).toBe(y.unit);
  expect(x.unitName).toBe(y.unitName);
  expect(x.value).not.toBeNull();
  expect(x.value).toBe(y.value);
  expect(x.title).toBe(y.title);
  return [x, y];
};

describe('1. Save results CSV of the adaptive checks loads with its score in Add up results', () => {
  // merge 2026-11-29: the checks now write "#summary" and "#score" rows, as Maze does (the local fix for "No score").
  // The reader also still reads the "summary","score",{json} rows that a CSV saved by v1.21 ends with (bundle patch
  // 0012). Both are tested: today's CSV, and the same session written the v1.21 way.
  it('Word Reading Check: the CSV and the JSON of one session give the same score, and the same teach-next tier', async () => {
    for (const upTo of [2, 4, 6]) {
      const files = catSession(upTo);
      expect(files.csvText).toContain('"#score"');
      for (const csvText of [files.csvText, asV121Csv(files)]) {
        const [csv, json] = sameResult(await reader.read(csvText, files.csvName), await reader.read(files.jsonText, files.jsonName));
        expect(csv.measure).toBe('word_reading_cat');
        expect(csv.unit).toBe('tier_1_to_8');
        expect(csv.value).toBe(files.json.score.estimatedTier);
        expect(csv.score.estimatedTier).toBe(json.score.estimatedTier);
        // The likely range local writes (tierLow / tierHigh) reads the same from the CSV as from the JSON.
        expect(csv.score.tierLow).toBe(json.score.tierLow);
        expect(csv.score.tierHigh).toBe(json.score.tierHigh);
        // The group view puts a student under "All checked decoding tiers solid" only with no teach-next tier.
        expect(csv.score.teachNextTier).toBe(json.score.teachNextTier);
        if (upTo < 8) {
          expect(csv.score.teachNextTier).toBeGreaterThanOrEqual(1);
          expect(csv.score.teachNextTier).toBeLessThanOrEqual(8);
        }
      }
    }
  });

  it('Sound Skills Check: the CSV and the JSON of one session give the same score, and the same teach-next level', async () => {
    for (const upTo of [2, 5]) {
      const files = soundSession(upTo);
      expect(files.csvText).toContain('"#score"');
      for (const csvText of [files.csvText, asV121Csv(files)]) {
        const [csv, json] = sameResult(await reader.read(csvText, files.csvName), await reader.read(files.jsonText, files.jsonName));
        expect(csv.measure).toBe(files.json.score.measure);
        expect(csv.value).toBe(files.json.score.score);
        expect(csv.score.teachNextLevel).toBe(json.score.teachNextLevel);
      }
    }
  });

  it('a file with the score rows removed still reads, with no score; the rows count only for the result before them', async () => {
    const files = catSession(4);
    for (const csvText of [files.csvText, asV121Csv(files)]) {
      const cut = csvText.split('\r\n').filter((line) => !/^"#?(?:summary|score)"/.test(line)).join('\r\n');
      const parsed = await reader.read(cut, files.csvName);
      expect(parsed.ok).toBe(true);
      expect(parsed.sessions[0].value).toBeNull();
    }
    // A broken score cell in a v1.21 file is not read as a score.
    const broken = asV121Csv(files).replace(/"summary","score",".*"/, '"summary","score","{not json"');
    const parsedBroken = await reader.read(broken, files.csvName);
    expect(parsedBroken.ok).toBe(true);
    expect(parsedBroken.sessions[0].value).toBeNull();
  });

  it('the offline files write the same #score rows, so their CSV loads the same way', () => {
    const catHtml = cat.buildOfflineHtml({ pool: pool(), startTier: 3, mode: 'student' }).html;
    const scHtml = sc.buildOfflineHtml({ form: 'A', startLevel: 3, mode: 'student' }).html;
    for (const html of [catHtml, scHtml]) expect(html).toMatch(/["']#score["']/);
  });
});

describe('3. Vocabulary: "bonds" has a plain meaning and no blank in Meaning to word', () => {
  const vbank = require('../packets_vocab_bank_en.js');
  const vb = require('../packet_vocab_builder.js');
  if (!vbank.ready()) vbank.shards.forEach((s, i) => vbank.add(JSON.parse(read(s.url)), i + 1));

  it('the bank gives a kid-friendly meaning and an example sentence that uses the word', () => {
    const senses = vbank.senses('bonds');
    expect(senses).toHaveLength(1);
    const s = senses[0];
    expect(s.def).toBe('Ropes or chains tied around a person so that they cannot get free');
    expect(s.def).not.toMatch(/_{2,}|prisoner|enslaved/);
    expect(s.example).toMatch(/\bbonds\b/);
    // The correction is the curation file's, so a rebuild keeps it.
    const cur = JSON.parse(read('data/packets_vocab_curation_en.json')).words.bonds.senses['bonds|n|2'];
    expect(cur.def).toBe(s.def);
    expect(cur.example).toBe(s.example);
  });

  it('the Meaning to word question for "bonds" asks the meaning with no blank in it', () => {
    const rows = vb.draftRows({ words: ['bonds', 'gloves', 'boots', 'tools', 'ladders'], bank: vbank });
    const q = vb.questions(rows, ['word']);
    const item = q.items.word.find((it) => it.row.word === 'bonds');
    expect(item).toBeTruthy();
    expect(item.ask).not.toMatch(/_{2,}/);
    expect(item.answer).toBe('bonds');
    expect(item.wrong).toHaveLength(3);
  });
});

describe('4. Add up results: averages only within one kind of score', () => {
  const Docx = require('../packets_docx.js');
  const docXml = (res) => new TextDecoder().decode(require('../packets_zip.js').readZip(res.bytes).find((e) => e.name === 'word/document.xml').bytes);

  async function mountResults() {
    const html = read('packets-results.html');
    const dom = new JSDOM(html, { runScripts: 'outside-only', pretendToBeVisual: true, url: 'https://packets.test/packets-results.html', virtualConsole: quietConsole() });
    open.push(dom);
    const w = dom.window;
    w.scrollTo = () => {};
    w.HTMLElement.prototype.scrollIntoView = () => {};
    w.URL.createObjectURL = () => 'blob:test';
    w.URL.revokeObjectURL = () => {};
    for (const m of html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/gi)) w.eval(read(m[1]));
    if (w.document.readyState === 'loading') w.document.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
    await flush();
    const $ = (id) => w.document.getElementById(id);
    $('samples').click();
    for (let i = 0; i < 200 && $('state-results').hidden && $('state-check').hidden; i++) await new Promise((r) => setTimeout(r, 15));
    if (!$('state-check').hidden) $('show-results').click();
    for (let i = 0; i < 200 && $('state-results').hidden; i++) await new Promise((r) => setTimeout(r, 15));
    expect($('state-results').hidden).toBe(false);
    return w;
  }
  const check = (id, start, measure, measureName, unit, unitName, value) => ({
    sessionId: id, mode: 'probe', measure, measureName, unit, unitName, start, date: '2026-11-' + String(start).padStart(2, '0'), value, flags: [],
    score: { elapsedS: 300 }, summary: { given: 20, attempted: 20, correct: 15, accuracyPct: 75, done: 20 }, items: [],
  });

  it('a one-student handout averages each kind on its own, and leaves a result with no score out', async () => {
    const w = await mountResults();
    const learner = {
      key: 'amberfox', label: 'Amber Fox', labels: ['Amber Fox'], count: 5, lastDate: '2026-11-20',
      sessions: [
        check('c1', 10, 'word_reading_cat', 'Adaptive word reading check', 'tier_1_to_8', 'decoding tier (1–8)', 4),
        check('c2', 12, 'word_reading_cat', 'Adaptive word reading check', 'tier_1_to_8', 'decoding tier (1–8)', 3),
        check('c3', 14, 'word_reading_cat', 'Adaptive word reading check', 'tier_1_to_8', 'decoding tier (1–8)', null),
        check('m1', 16, 'maze_correct_3m', 'CBM-Maze', 'items_correct', 'items correct', 12),
        { sessionId: 'p1', mode: 'practice', title: 'Short vowels', start: 18, date: '2026-11-18', flags: [], items: [], byActivity: [], byStrand: [], wrong: [],
          summary: { given: 10, attempted: 10, correct: 9, firstTry: 8, firstTryPct: 80, done: 10 } },
      ],
    };
    const model = w.AlloPacketResultsUi.buildProgressReportModel(learner, {});
    expect(model.summary.avgPercent).toBeUndefined();
    expect(model.summary.noScore).toBe(1);
    const byLabel = Object.fromEntries(model.summary.averages.map((a) => [a.label, a]));
    expect(Object.keys(byLabel)).toEqual(['Adaptive word reading check', 'CBM-Maze', 'Practice (first try)']);
    expect(byLabel['Adaptive word reading check']).toMatchObject({ average: 3.5, results: 2, noScore: 1, students: 1 });
    expect(byLabel['CBM-Maze']).toMatchObject({ average: 12, averageText: '12 items correct', results: 1, noScore: 0 });
    expect(byLabel['Practice (first try)']).toMatchObject({ average: 80, averageText: '80%', percent: true });

    const xml = docXml(Docx.buildProgressReportDocx(model, {}));
    expect(xml).not.toContain('Average Score:');
    expect(xml).toContain('Averages, each kind of score on its own:');
    expect(xml).toContain('Adaptive word reading check: average 3.5 decoding tier (1–8) (2 results) · 1 result with no score, not averaged');
    expect(xml).toContain('CBM-Maze: average 12 items correct (1 result)');
    expect(xml).toContain('No Score: 1 (not averaged)');
  }, 30000);

  it('the class report takes each student\'s latest score of a kind, with the count of students, and never one class average', async () => {
    const w = await mountResults();
    const model = w.AlloPacketResultsUi.buildProgressReportModel(null, {});
    expect(model.summary.avgPercent).toBeUndefined();
    const avgs = model.summary.averages;
    expect(avgs.length).toBeGreaterThan(1);
    expect(new Set(avgs.map((a) => a.label)).size).toBe(avgs.length);
    for (const a of avgs) {
      expect(a.basis).toBe('latest result per student');
      if (a.average !== null) expect(a.students).toBeGreaterThan(0);
    }
    const xml = docXml(Docx.buildProgressReportDocx(model, {}));
    expect(xml).not.toContain('Class Average:');
    expect(xml).toContain('Class averages, each kind of score on its own');
    for (const a of avgs.filter((x) => x.average !== null)) expect(xml).toContain(a.label.replace(/&/g, '&amp;') + ': average ' + a.averageText);
  }, 30000);

  it('a report made from rows alone averages only rows of the same measure', () => {
    const one = docXml(Docx.buildProgressReportDocx({ rows: [
      { learner: 'A', title: 'Sort Check', percent: 80 }, { learner: 'B', title: 'Sort Check', percent: 100 }] }, {}));
    expect(one).toContain('Class Average: 90%');
    const mixed = docXml(Docx.buildProgressReportDocx({ rows: [
      { learner: 'A', title: 'Sort Check', percent: 80 }, { learner: 'B', title: 'Sort Check', percent: 100 },
      { learner: 'A', title: 'Math Fluency', percent: 40 }, { learner: 'C', title: 'Read-along' }] }, {}));
    expect(mixed).not.toContain('Class Average:');
    expect(mixed).toContain('Sort Check: average 90% (2 students)');
    expect(mixed).toContain('Math Fluency: average 40% (1 student)');
  });
});
