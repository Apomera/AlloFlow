import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const require = createRequire(import.meta.url);
const quizExport = require('../packets_quiz_export.js');
const reader = require('../packets_results_reader.js');
const verifyCore = require('../packets_verify_core.js');

describe('Classify & Math Assessment Parity — Standards, Distractors, Tab Focus & Infinite Campus CSV', () => {
  it('parses [STD:...] tags losslessly, includes them on printable teacher key and offline student quiz CSP-verified HTML', () => {
    const raw = [
      '[STD:CCSS.MATH.6.EE.B.7] Solve for x: x + 9 = 24 | 13 | *15 | 16 | 33',
      'What is 1/2 + 1/4? [STD:CCSS.MATH.5.NF.A.1] | =3/4 | =0.75',
      '[STD:MLR.ELA.W.6.1] Explain why your strategy works.'
    ].join('\n');

    const parsed = quizExport.readFormLines(raw);
    expect(parsed.error).toBe('');
    expect(parsed.items).toHaveLength(3);
    expect(parsed.items[0].standard).toBe('CCSS.MATH.6.EE.B.7');
    expect(parsed.items[0].prompt).toBe('Solve for x: x + 9 = 24');
    expect(parsed.items[1].standard).toBe('CCSS.MATH.5.NF.A.1');
    expect(parsed.items[1].prompt).toBe('What is 1/2 + 1/4?');
    expect(parsed.items[2].standard).toBe('MLR.ELA.W.6.1');

    // Round-trip through pipe format
    const formatted = quizExport.formatItemsToPipeText(parsed.items);
    const roundTripped = quizExport.readFormLines(formatted);
    expect(roundTripped.error).toBe('');
    expect(roundTripped.items.map(i => i.standard)).toEqual([
      'CCSS.MATH.6.EE.B.7',
      'CCSS.MATH.5.NF.A.1',
      'MLR.ELA.W.6.1',
    ]);

    // Printable teacher key shows Standard column; student quiz embeds standard & Check-mode visibilitychange telemetry with valid SHA-256 CSP
    const paperHtml = quizExport.buildPrintableFormQuizHtml('Grade 6 Unit 4 Check', parsed.items, {});
    expect(paperHtml).toContain('<th>Standard</th>');
    expect(paperHtml).toContain('CCSS.MATH.6.EE.B.7');

    const offlineHtml = quizExport.buildOfflineStudentQuizHtml('Grade 6 Unit 4 Check', parsed.items, {
      checkMode: true,
      verifyCore,
    });
    expect(offlineHtml).toContain('CCSS.MATH.6.EE.B.7');
    expect(offlineHtml).toContain('visibilitychange');
    expect(offlineHtml).toContain('tab_leaves:');
    expect(offlineHtml).toContain('std:');
    const verified = verifyCore.verifyPacket(offlineHtml);
    expect(verified.ok).toBe(true);
    expect(verified.result).toBe('closed');
    expect(verified.script.verdict).toBe('agree');
  });

  it('computes p-value item difficulty, distractor frequencies, standard mastery bands, and focus notes from returned CSVs', () => {
    const csvHeader = 'format,session_id,packet_id,packet_version,form,mode,learner,started_local,finished_local,duration_s,item_n,item_id,activity,activity_title,scored,word,target,responses,correct,first_try,tries,time_ms,supports,flag';
    const makeStudentCsv = (code, sid, ans1, ok1, ans2, ok2, tabSup = '') => [
      csvHeader,
      `alloflow-packet-result/1,${sid},exit-ticket-u4,1,offline-quiz,check,${code},2026-12-27T10:00:00,2026-12-27T10:05:00,300,1,exit_ticket-01,exit_ticket,Quick Check,1,Solve: x + 9 = 24,15,${ans1},${ok1 ? 1 : 0},${ok1 ? 1 : 0},1,15000,offline_quiz;std:CCSS.MATH.6.EE.B.7${tabSup};csv_quote_v1,${ok1 ? '' : 'review'}`,
      `alloflow-packet-result/1,${sid},exit-ticket-u4,1,offline-quiz,check,${code},2026-12-27T10:00:00,2026-12-27T10:05:00,300,2,exit_ticket-02,exit_ticket,Quick Check,1,What is 1/2 + 1/4?,3/4,${ans2},${ok2 ? 1 : 0},${ok2 ? 1 : 0},1,15000,offline_quiz;std:CCSS.MATH.5.NF.A.1;csv_quote_v1,${ok2 ? '' : 'review'}`,
    ].join('\r\n');

    const s1 = reader.readCsv(makeStudentCsv('BlueOtter', 'sid-1', '15', true, '3/4', true)).sessions[0];
    const s2 = reader.readCsv(makeStudentCsv('RedFox', 'sid-2', '33', false, '3/4', true, ';tab_leaves:2;hidden_s:14')).sessions[0];
    const s3 = reader.readCsv(makeStudentCsv('=SUM(A1)', 'sid-3', '33', false, '2/6', false)).sessions[0];

    const report = reader.quizItemAnalysisReport([s1, s2, s3]);
    expect(report.hasData).toBe(true);
    expect(report.studentCount).toBe(3);
    expect(report.items).toHaveLength(2);

    // Item 1: 1/3 right -> pValue 0.33, top distractor "33" picked by 2/3 (67%)
    expect(report.items[0].standard).toBe('CCSS.MATH.6.EE.B.7');
    expect(report.items[0].pValue).toBe(0.33);
    expect(report.items[0].pctCorrect).toBe(33);
    expect(report.items[0].topDistractor).toMatchObject({ response: '33', count: 2, pct: 67, isCorrect: false });

    // Item 2: 2/3 right -> pValue 0.67
    expect(report.items[1].standard).toBe('CCSS.MATH.5.NF.A.1');
    expect(report.items[1].pValue).toBe(0.67);

    // Standards rollup sorted lowest mastery first
    expect(report.byStandard[0]).toMatchObject({
      standard: 'CCSS.MATH.6.EE.B.7',
      masteryPct: 33,
      masteryBand: 'Reteach',
      studentsMastered: 1,
      studentsTotal: 3,
    });
    expect(report.byStandard[1]).toMatchObject({
      standard: 'CCSS.MATH.5.NF.A.1',
      masteryPct: 67,
      masteryBand: 'Approaching',
      studentsMastered: 2,
      studentsTotal: 3,
    });

    // Focus alert captured non-punitively for RedFox
    expect(report.focusAlerts).toHaveLength(1);
    expect(report.focusAlerts[0]).toMatchObject({ learner: 'RedFox', tabLeaves: 2, hiddenS: 14 });

    // Infinite Campus Gradebook CSV includes standard columns & neutralizes formula injection (=SUM(A1))
    const icCsv = reader.infiniteCampusGradebookCsv([s1, s2, s3], { assignmentName: 'Unit 4 Quick Check' });
    expect(icCsv).toContain('"Student Code","Assignment","Points Earned","Points Possible","Percentage","Mastery Level","Standards Covered","Completion Date","Tab Leaves (Check Mode)","Supports / Notes","STD CCSS.MATH.5.NF.A.1 (%)","STD CCSS.MATH.6.EE.B.7 (%)"');
    expect(icCsv).toContain('"BlueOtter","Unit 4 Quick Check","2","2","100%","Mastery"');
    expect(icCsv).toContain('"RedFox","Unit 4 Quick Check","1","2","50%","Reteach"');
    expect(icCsv).toContain('Hidden 14s');
    // Leading '=' in learner code must be escaped with leading apostrophe
    expect(icCsv).toContain('"\'=SUM(A1)"');
    expect(icCsv).not.toContain('\r\n"=SUM(A1)"');
  });

  it('keeps root and desktop/web-app/public mirrors synchronized', () => {
    for (const file of ['packets_quiz_export.js', 'packets-quiz-export.html', 'packets_results_reader.js', 'packets-results.js', 'packets-results.html']) {
      const rootBuf = readFileSync(resolve(process.cwd(), file), 'utf8');
      const pubBuf = readFileSync(resolve(process.cwd(), 'desktop/web-app/public', file), 'utf8');
      expect(pubBuf, file).toBe(rootBuf);
    }
  });
});
