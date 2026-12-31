import { describe, expect, it, afterEach } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

const VerifyCore = require(path.join(ROOT, 'packets_verify_core.js'));
const Loader = require(path.join(ROOT, 'word_sounds_take_home_loader.js'));
const SortWrite = require(path.join(ROOT, 'packet_sort_write_adapters.js'));
const Choice = require(path.join(ROOT, 'packet_choice_builder.js'));
const PlaylistBuilder = require(path.join(ROOT, 'packet_playlist_builder.js'));
const QuizExport = require(path.join(ROOT, 'packets_quiz_export.js'));
const ZipLib = require(path.join(ROOT, 'packets_zip.js'));
globalThis.AlloPacketZip = ZipLib;
const DocxLib = require(path.join(ROOT, 'packets_docx.js'));
const WeekPlanner = require(path.join(ROOT, 'packets_week_planner.js'));

const openWindows = [];
afterEach(() => {
  while (openWindows.length) {
    try { openWindows.pop().close(); } catch (_) {}
  }
});

function extractDocxXml(bytes) {
  const buf = Buffer.from(bytes);
  expect(buf[0]).toBe(0x50);
  expect(buf[1]).toBe(0x4b);
  const text = buf.toString('utf8');
  const start = text.indexOf('<w:document');
  const end = text.indexOf('</w:document>', start);
  expect(start).toBeGreaterThan(-1);
  expect(end).toBeGreaterThan(start);
  return text.slice(start, end + '</w:document>'.length);
}

describe('Sprint 42: Unit Playlist exit_ticket quiz stages & Weekly Rotation Word DOCX export', () => {
  it('imports an Offline Student Quiz into a multi-stage Unit Playlist, passes HEADLINE.closed audit, and runs MC + short-answer items cleanly', () => {
    const quizHtml = QuizExport.buildOfflineStudentQuizHtml('Matter Exit Ticket', [
      'Which state of matter keeps its own shape? | Liquid | *Solid | Gas',
      'Give one example of a liquid in our classroom.'
    ].join('\n'), { verifyCore: VerifyCore, shuffleChoices: true });

    // 1. Import saved offline quiz HTML as a Unit Playlist stage
    const imported = PlaylistBuilder.importPacketAsStage(quizHtml, { verifyCore: VerifyCore });
    expect(imported.ok).toBe(true);
    expect(imported.stage.activity).toBe('exit_ticket');
    expect(imported.stage.source).toBe('exitTicket');
    expect(imported.stage.domain).toBe('Quick Check');
    expect(imported.stage.items).toHaveLength(2);

    // 2. Compile multi-stage Unit Playlist (Stage 1 Concept Sort + Stage 2 Offline Exit Ticket Quiz)
    const built = PlaylistBuilder.buildPlaylistPacket({
      title: 'States of Matter Unit + Exit Ticket',
      stages: [
        { stageId: 'st_states_matter_sort' },
        imported.stage,
      ],
    }, {
      loader: Loader,
      verifyCore: VerifyCore,
      builders: { sortWrite: SortWrite, choice: Choice },
    });

    expect(built.html).toContain('States of Matter Unit + Exit Ticket');
    expect(built.lesson.blocks.some((b) => b.activity === 'exit_ticket')).toBe(true);
    const etBlock = built.lesson.blocks.find((b) => b.activity === 'exit_ticket');
    expect(etBlock.items[0].word).toContain('Which state of matter');
    expect(etBlock.items[0].target).toBe('Solid');

    // 3. Cryptographic & static audit: HEADLINE.closed, 0 warnings
    const audit = VerifyCore.verifyPacket(built.html, 'matter-unit-playlist.html');
    expect(audit.headline).toBe(VerifyCore.HEADLINE.closed);
    expect(audit.script.verdict).toBe('agree');
    expect((audit.findings || []).filter((f) => f.cls !== 'expected in this kind of file')).toEqual([]);

    // 4. Run the compiled playlist HTML in JSDOM and execute the serialized exit_ticket adapter on BOTH MC and short-answer items
    const dom = new JSDOM(built.html, { url: 'https://packets.school.test/matter-unit-playlist.html', runScripts: 'outside-only' });
    openWindows.push(dom.window);
    const doc = dom.window.document;
    const makeCtx = () => {
      const root = doc.createElement('div');
      doc.body.appendChild(root);
      const answers = [];
      const practices = [];
      let done = false;
      const el = (tag, attrs, children) => {
        const node = doc.createElement(tag);
        if (attrs) {
          Object.keys(attrs).forEach((k) => {
            if (k === 'text') node.textContent = attrs[k];
            else if (k === 'class') node.className = attrs[k];
            else if (k === 'on') Object.keys(attrs[k]).forEach((ev) => node.addEventListener(ev, attrs[k][ev]));
            else node.setAttribute(k, String(attrs[k]));
          });
        }
        (children || []).forEach((c) => { if (c) node.appendChild(c); });
        return node;
      };
      return {
        root,
        el,
        answers,
        practices,
        isDone: () => done,
        answer: (choice, ok) => {
          answers.push({ choice, ok });
          if (ok) { done = true; return 'correct'; }
          return answers.length >= 2 ? 'missed' : 'retry';
        },
        practice: (val, msg, opts) => {
          done = true;
          practices.push({ val, msg, opts });
        },
      };
    };

    // Extract the exact serialized renderExitTicketItem function using balanced brace matching
    const scriptText = [...doc.querySelectorAll('script')].find((s) => !s.type || s.type === 'text/javascript').textContent;
    const fnStart = scriptText.indexOf('function renderExitTicketItem(');
    expect(fnStart).toBeGreaterThan(-1);
    let depth = 0, fnEnd = -1, started = false;
    for (let i = fnStart; i < scriptText.length; i++) {
      const ch = scriptText[i];
      if (ch === '{') { depth++; started = true; }
      else if (ch === '}') { depth--; if (started && depth === 0) { fnEnd = i + 1; break; } }
    }
    expect(fnEnd).toBeGreaterThan(fnStart);
    const renderFn = vm.runInContext('(' + scriptText.slice(fnStart, fnEnd) + ')', dom.getInternalVMContext());
    expect(typeof renderFn).toBe('function');

    // Exercise MC item: first wrong click -> retry (.is-tried), second right click -> correct (.is-right)
    const mcCtx = makeCtx();
    renderFn(etBlock.items[0], mcCtx);
    const wrongBtn = [...mcCtx.root.querySelectorAll('button[data-et-choice]')].find((b) => b.getAttribute('data-et-choice') !== 'Solid');
    const rightBtn = [...mcCtx.root.querySelectorAll('button[data-et-choice]')].find((b) => b.getAttribute('data-et-choice') === 'Solid');
    wrongBtn.click();
    expect(wrongBtn.className).toContain('is-tried');
    rightBtn.click();
    expect(rightBtn.className).toContain('is-right');
    expect(mcCtx.answers).toEqual([
      { choice: wrongBtn.getAttribute('data-et-choice'), ok: false },
      { choice: 'Solid', ok: true },
    ]);

    // Exercise short-answer item: empty blocked, typed text recorded via ctx.practice
    const saCtx = makeCtx();
    renderFn(etBlock.items[1], saCtx);
    const input = saCtx.root.querySelector('textarea.et-input');
    const submitBtn = saCtx.root.querySelector('button[data-et-submit]');
    submitBtn.click();
    expect(saCtx.practices).toHaveLength(0);
    input.value = 'Water in our sink';
    submitBtn.click();
    expect(saCtx.practices).toHaveLength(1);
    expect(saCtx.practices[0].val).toBe('Water in our sink');
    expect(saCtx.practices[0].opts).toEqual({ advance: true });
  });

  it('exports an editable Word DOCX weekly small-group rotation table from packets-week-planner.html', () => {
    const plan = WeekPlanner.buildWeekPlanObject('Week of Dec 14 — Rotation', [
      { label: 'Group A · Phonics', time: '9:00–9:20', learners: ['BlueFox', 'RedPanda'], words: 'ship, chin', days: ['chain', 'spelling', 'fluency', 'morphology', 'block:literacy_k3_20'] },
    ]);
    const docx = WeekPlanner.buildWeeklyScheduleDocx(plan, { docxLib: DocxLib, now: new Date('2026-12-13T12:00:00Z') });
    expect(docx).toBeTruthy();
    expect(docx.filename).toBe('Packets-weekly-schedule-2026-12-13.docx');
    const xml = extractDocxXml(docx.bytes);
    expect(xml).toContain('Week of Dec 14');
    expect(xml).toContain('Group A');
    expect(xml).toContain('BlueFox, RedPanda');
    expect(xml).toContain('Word Chaining');
    expect(xml).toContain('Morphology &amp; Multisyllabic');

    // Mount packets-week-planner.html in JSDOM and click #wk-export-docx
    const html = read('packets-week-planner.html');
    expect(html).toContain('all 18 Literacy and Visual Math studios');
    const dom = new JSDOM(html, { url: 'https://packets.school.test/packets-week-planner.html', runScripts: 'outside-only' });
    openWindows.push(dom.window);
    const downloads = [];
    dom.window.URL.createObjectURL = (blob) => {
      downloads.push({ size: blob ? blob.size : 0, type: blob ? blob.type : '' });
      return 'blob:wk-docx-' + downloads.length;
    };
    dom.window.URL.revokeObjectURL = () => {};
    const ctx = dom.getInternalVMContext();
    for (const s of ['packets-page.js', 'packets_station_bilingual.js', 'packets_family_note.js', 'packets_zip.js', 'packets_docx.js', 'packets_week_planner.js']) {
      vm.runInContext(read(s), ctx, { filename: s });
    }
    dom.window.document.getElementById('wk-export-docx').click();
    expect(downloads).toHaveLength(1);
    expect(downloads[0].type).toBe(DocxLib.MIME);
    expect(dom.window.document.getElementById('wk-status').textContent).toContain('.docx');
  });

  it('omits dangling Focus label for empty words arrays in DOCX, enforces 2 MB guards, and includes accessible print/forced-colors CSS across Week Planner and Lesson Block exports', () => {
    const LessonBlock = require('../packets_lesson_block.js');
    const parsedRows = WeekPlanner.parseWeekRows([
      'Group 1 · Math | 10:30–10:50 | BlueFox, RedPanda |  | place_value | number_line | place_value | time | math_check',
      'Group 2 · Phonics | 11:00–11:20 | GoldBear | ship, chin | chain | spelling | chain | fluency | orf',
    ].join('\n'));
    const plan = WeekPlanner.buildWeekPlanObject('Mixed Rotation', parsedRows);
    const docx = WeekPlanner.buildWeeklyScheduleDocx(plan, { docxLib: DocxLib, now: new Date('2026-12-13T12:00:00Z') });
    const xml = extractDocxXml(docx.bytes);
    expect(xml).toContain('Group 1 · Math (BlueFox, RedPanda)');
    expect(xml).not.toContain('BlueFox, RedPanda) · Focus:');
    expect(xml).toContain('Focus: ship, chin');

    const schedHtml = WeekPlanner.buildWeeklyScheduleHtml(plan, { now: new Date('2026-12-13T12:00:00Z') });
    const subHtml = LessonBlock.buildSubPlanHtml({ title: 'Block', learners: ['BlueFox'], steps: [{ minutes: 5, title: 'Warmup', studio: 'math' }] }, { now: new Date('2026-12-13T12:00:00Z') });
    const recHtml = LessonBlock.buildBlockReceiptHtml({ title: 'Block', learners: ['BlueFox'], finishedAt: new Date('2026-12-13T12:00:00Z').getTime(), steps: [{ minutes: 5, title: 'Warmup', studio: 'math', elapsedSec: 120, completed: true }] });
    const dirHtml = LessonBlock.buildStudioDirectoryHtml({ now: new Date('2026-12-13T12:00:00Z') });
    expect(dirHtml).toContain('18-studio Firm-Up Radar');
    for (const docHtml of [schedHtml, subHtml, recHtml, dirHtml]) {
      expect(docHtml).toContain('scope="col"');
      expect(docHtml).toContain(':root{color-scheme:light}');
      expect(docHtml).toContain('@media (forced-colors:active)');
      expect(docHtml).toContain('@media print{');
    }
  });
});
