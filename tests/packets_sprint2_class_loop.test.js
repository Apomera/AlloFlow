// 2026-12-13: Sprint 2 verification — Make for my class Teach-first loop, math Teacher Script,
// closed-list decision & teaching logs, CSV export, separate informal checks, honest level hints,
// QR-to-Class handoff, optional sealed QR export, and Class Folder progressive enhancement.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const kit = require('../packets_class.js');
const levels = require('../packets_class_levels.js');
const review = require('../packets_class_review.js');
const qrCrypto = require('../packets_qr_crypto.js');
const tool = require('../dev-tools/make_word_sounds_packet.cjs');
const { loader } = tool.loadParts();

const read = (p) => readFileSync(p, 'utf8');
const now = new Date(2026, 11, 13, 12).getTime();
const dayMs = (n) => new Date(2026, 11, 13 - n, 10).getTime();

function makeClass(extra = {}) {
  return kit.roster({
    kind: kit.kind,
    version: 1,
    defaults: { focus: 'blending', difficulty: 'medium', count: 8 },
    students: [{ code: 'BlueFox' }, { code: 'RedPanda', profile: { focus: 'math_ccc', difficulty: 'medium' } }],
    ...extra,
  });
}

function makePractice(code, daysAgo, correct, count, focus = 'blending', level = 'medium') {
  return {
    learner: code,
    sessionId: 'prac-' + code + '-' + daysAgo,
    mode: 'practice',
    start: dayMs(daysAgo),
    finishedLocal: new Date(dayMs(daysAgo)).toISOString(),
    integrity: 'ok',
    packetVersion: 'v-p' + createHash('sha256').update(focus + '|' + levels.effective(focus, level)).digest('hex').slice(0, 8),
    items: Array.from({ length: count }, (_, i) => ({
      word: 'w' + i,
      activity: focus,
      correct: true,
      attempted: true,
      firstTry: i < correct,
    })),
  };
}

describe('Sprint 2: Teacher-only class history schema & formula-safe CSV export (Spec 2 & 3)', () => {
  it('validates teachingLog, decisions, checkPlan, and outsideChecks without leaking them into student plans', () => {
    const cls = makeClass({
      teachingLog: [
        { at: dayMs(2), date: '2026-12-11', focus: 'blending', method: 'script', codes: ['BlueFox'], itemCount: 5 },
        { at: dayMs(1), date: '2026-12-12', focus: 'invalid_focus', method: 'script', codes: ['BlueFox'], itemCount: 5 }, // dropped
      ],
      decisions: [
        {
          at: dayMs(1), date: '2026-12-12', code: 'BlueFox', action: 'change',
          before: { focus: 'blending', difficulty: 'medium' },
          after: { focus: 'blending', difficulty: 'stretch' },
          reason: 'practice_results',
        },
      ],
      checkPlan: { measure: 'orf_wcpm', everyWeeks: 2 },
      outsideChecks: [
        { at: dayMs(1), date: '2026-12-12', code: 'BlueFox', measure: 'orf_wcpm', score: 62.5 },
        { at: dayMs(1), date: '2026-12-12', code: 'Unknown', measure: 'orf_wcpm', score: 50 }, // dropped
      ],
    });
    expect(cls.teachingLog).toHaveLength(1);
    expect(cls.decisions).toHaveLength(1);
    expect(cls.checkPlan).toEqual({ measure: 'orf_wcpm', everyWeeks: 2 });
    expect(cls.outsideChecks).toHaveLength(1);

    // Student plans never receive teacher-only logs or check histories
    const planned = JSON.stringify(kit.plan(cls));
    expect(planned).not.toContain('teachingLog');
    expect(planned).not.toContain('outsideChecks');
    expect(planned).not.toContain('decisions');
    expect(planned).not.toContain('checkPlan');

    // CSV export includes honest disclaimer, interleaves events chronologically, and filters by student
    const csvAll = kit.decisionRecordCsv(cls);
    expect(csvAll.startsWith('Practice results and teacher decisions. Informal. Not a standardized test.')).toBe(true);
    expect(csvAll).toContain('teaching,BlueFox');
    expect(csvAll).toContain('decision,BlueFox');
    expect(csvAll).toContain('outside_check,BlueFox');
    expect(csvAll).toContain('62.5,WCPM');
    const csvPanda = kit.decisionRecordCsv(cls, 'RedPanda');
    expect(csvPanda).not.toContain('BlueFox');
  });

  it('neutralizes CSV formula injection characters in decisionRecordCsv', () => {
    const cls = kit.roster({
      kind: kit.kind,
      version: 1,
      students: [{ code: '-Fox1' }],
      outsideChecks: [{ at: dayMs(1), date: '2026-12-12', code: '-Fox1', measure: 'math_check_5', score: 4 }],
    });
    const csv = kit.decisionRecordCsv(cls);
    expect(csv).toContain("'-Fox1");
  });
});

describe('Sprint 2: Separate informal checks & decision reason logging (Spec 3 & 4)', () => {
  it('routes probe/check sessions into row.checks without touching practice days or level suggestions', () => {
    const cls = makeClass({ checkPlan: { measure: 'maze_correct', everyWeeks: 2 } });
    const checkSession = {
      learner: 'BlueFox',
      sessionId: 'chk-1',
      mode: 'probe',
      start: dayMs(16),
      date: '2026-11-27',
      finishedLocal: new Date(dayMs(16)).toISOString(),
      integrity: 'ok',
      measure: 'maze_reading',
      measureName: 'Maze reading check',
      value: 14,
      unitName: 'correct',
      summary: { given: 18, correct: 14, done: 18 },
      items: [{ word: 'the', activity: 'maze_reading', attempted: true, correct: true }],
    };
    const res = review.analyze(cls, [checkSession, checkSession], now);
    const fox = res.rows[0];
    expect(fox.checks).toHaveLength(1);
    expect(fox.checks[0]).toMatchObject({ measure: 'maze_reading', value: 14, unit: 'correct' });
    expect(fox.days).toEqual([]);
    expect(fox.attempts).toEqual([]);
    expect(fox.proposed).toBeNull();
    expect(fox.checkDue).toMatchObject({ status: 'due', everyWeeks: 2 });
  });

  it('records closed-pick-list decision reasons in apply() while preserving checkIn, kept, and export format', () => {
    const cls = makeClass();
    const sessions = [makePractice('BlueFox', 2, 4, 4), makePractice('BlueFox', 1, 4, 4)];
    const rows = review.analyze(cls, sessions, now).rows;
    expect(rows[0].proposed).toEqual({ focus: 'blending', difficulty: 'stretch' });
    const choice = { ...review.change(rows[0], rows[0].proposed), reason: 'teacher_observation' };
    const applied = review.apply(cls, [choice], sessions, now);
    expect(applied.group.decisions).toHaveLength(1);
    expect(applied.group.decisions[0]).toMatchObject({
      code: 'BlueFox',
      action: 'change',
      reason: 'teacher_observation',
      before: { focus: 'blending', difficulty: 'medium' },
      after: { focus: 'blending', difficulty: 'stretch' },
    });
    expect(applied.file).toEqual({
      kind: 'alloflow-packets-changes',
      version: 1,
      changes: [{ code: 'BlueFox', before: { focus: 'blending', difficulty: 'medium' }, after: { focus: 'blending', difficulty: 'stretch' } }],
    });
  });
});

describe('Sprint 2: Honest level hints (Spec 5 Phase 1), Math Teacher Script & Sealed QR build', () => {
  it('describes choice/tile support with concrete examples and distinct text per level', () => {
    expect(levels.describe('isolation', 'guided')).toContain('choice support; example:');
    expect(levels.describe('segmentation', 'guided')).toContain('0 extra tiles');
    expect(levels.describe('math_ccc', 'medium')).toContain('7 + 5 = 12');
    for (const focus of Object.keys(kit.focus)) {
      const ids = levels.levels(focus);
      if (ids.length) {
        expect(new Set(ids.map((id) => levels.describe(focus, id))).size, focus).toBe(ids.length);
      }
    }
  });

  it('builds a Direct Instruction Teacher Script for math_ccc and attaches optional sealed QR keys', () => {
    const w = {
      AlloPacketClass: kit,
      AlloPacketClassLevels: levels,
      AlloWordSoundsTakeHome: loader,
      AlloPacketBuilder: require('../word_sounds_packet_builder.js'),
      AlloPacketAudioKit: {},
      AlloPacketQrCrypto: qrCrypto,
    };
    new Function('window', read('packets_class_build.js'))(w);
    const build = w.AlloPacketClassBuild;

    const mathVariants = [{
      codes: ['RedPanda'],
      profile: { focus: 'math_ccc', difficulty: 'medium' },
      ready: {
        total: 2,
        lesson: { blocks: [{ items: [{ word: '7 + 5', target: '12' }, { word: '8 + 6', target: '14' }] }] },
      },
    }];
    expect(build.hasLiteracyScript(mathVariants)).toBe(true);
    const model = build.classTeacherScriptData(mathVariants, {});
    expect(model.groups[0].countTxt).toBe('2 facts');
    expect(model.groups[0].items[0]).toEqual({ primary: '7 + 5', secondary: '= 12' });
    const txt = build.classTeacherScriptText(mathVariants, {});
    expect(txt).toContain('7 + 5: = 12');

    // Sealed QR key attachment into individual student packet HTML
    const mathBuilder = require('../packet_math_practice_builder.js');
    const lesson = mathBuilder.lessonFromMathPractice({ loader, mode: 'ccc', facts: '2 + 3, 4 + 5' });
    const built = mathBuilder.buildMathPracticePacket({ loader, lesson });
    const pair = qrCrypto.generateKeyPair('Room 4');
    const sealed = build.individual({ codes: ['RedPanda'], ready: { html: built.html } }, 'RedPanda', { publicKey: pair.publicKey, qrCrypto });
    expect(typeof sealed).toBe('string');
    expect(sealed).toContain(pair.publicKey);
  });
});

describe('Sprint 2: HTML & UI surfaces for Teach First, QR->Class handoff, and Class Folder', () => {
  it('exposes Teach-first card, Class Folder button, sealed QR fold, and QR-to-Class button with strict CSP', () => {
    const clsDoc = new JSDOM(read('packets-class.html')).window.document;
    expect(clsDoc.getElementById('open-folder')).toBeTruthy();
    expect(clsDoc.getElementById('open-folder').hidden).toBe(true);
    expect(clsDoc.getElementById('qr-handoff-note')).toBeTruthy();
    expect(clsDoc.getElementById('class-teach-first')).toBeTruthy();
    expect(clsDoc.getElementById('class-teach-script')).toBeTruthy();
    expect(clsDoc.getElementById('class-teach-screen')).toBeTruthy();
    expect(clsDoc.getElementById('class-log-toggle')).toBeTruthy();
    expect(clsDoc.getElementById('class-log-method')).toBeTruthy();
    expect(clsDoc.getElementById('class-log-save')).toBeTruthy();
    expect(clsDoc.getElementById('class-qr-fold')).toBeTruthy();
    expect(clsDoc.getElementById('class-qr-input')).toBeTruthy();
    // Zero inline scripts or styles in packets-class.html
    expect(clsDoc.querySelectorAll('style')).toHaveLength(0);
    expect([...clsDoc.querySelectorAll('script')].every((s) => !!s.getAttribute('src') && !s.textContent.trim())).toBe(true);

    const qrDoc = new JSDOM(read('packets-qr.html')).window.document;
    const openClassBtn = qrDoc.getElementById('open-class');
    expect(openClassBtn).toBeTruthy();
    expect(openClassBtn.textContent).toBe('Open in Make for my class');
    expect(read('packets-qr.js')).toContain('#import-class-results');
    expect(read('packets-class.js')).toContain('#import-class-results');
    expect(read('packets-class.js')).toContain('class-script-practice-missed');

    const uiSrc = read('packets_class_review_ui.js');
    expect(uiSrc).toContain('These are informal checks. Do not use them alone for placement or eligibility.');
    expect(uiSrc).toContain('not tested cutoffs');
    expect(uiSrc).toContain('data-decision-reason');
    expect(uiSrc).toContain('Save decision record (.csv)');
  });
});
