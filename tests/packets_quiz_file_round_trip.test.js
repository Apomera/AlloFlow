import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const quiz = require('../packets_quiz_export.js');
const zip = require('../packets_zip.js');

describe('Packet quiz files teachers can reuse', () => {
  function bank(size) {
    const last = ' | 0 | *30';
    return Array.from({ length: 60 }, (_, i) =>
      ('Question ' + (i + 1)).padEnd(size - last.length, 'x') + last).join('\n');
  }
  it.each([bank(200).replace(/x{58}/, ''), bank(239)])('reopens all 60 keys in long drafts and handoffs', text => {
    const draft = quiz.buildQuizDraftObject({ text, checkMode: true, shuffleChoices: true });
    // Older versions only read /1 and would silently truncate /1 at 12,000.
    expect(draft.kind).toBe('alloflow-quiz-draft/2');
    const saved = quiz.parseQuizDraftFile(JSON.stringify(draft));
    expect(saved.draft).toMatchObject({ text, itemsCount: 60, checkMode: true, shuffleChoices: true });
    const linked = quiz.parseFormDraftHash('#form-lines=' + encodeURIComponent(text));
    expect(linked.items).toEqual(quiz.parseFormLines(text));
    expect(linked.items.at(-1).correct).toBe('30');
    expect(linked.text).toBe(text);
  });
  it('reads original files and preserves leading space and non-English text', () => {
    const text = '  二足す三 | *五 | 四\n';
    const small = quiz.buildQuizDraftObject({ text });
    expect(small.kind).toBe('alloflow-quiz-draft/1');
    expect(quiz.parseQuizDraftFile(JSON.stringify(small)).draft.text).toBe(text);
    expect(quiz.parseQuizDraftFile(JSON.stringify({ ...small, version: 3 })).ok).toBe(false);
    expect(quiz.parseQuizDraftFile(JSON.stringify({ ...small, text: bank(239) })).draft.itemsCount).toBe(60);
  });
  it('checks encoded bytes including JSON overhead and escaping, in both directions', () => {
    for (const text of ['水'.repeat(700000), '"'.repeat(1048576), 'z'.repeat(2097151)]) {
      expect(() => quiz.buildQuizDraftObject({ text })).toThrow(/2 MB/);
      expect(quiz.parseQuizDraftFile(JSON.stringify({ kind: quiz.DRAFT_KIND, text })).ok).toBe(false);
    }
  });
  it('keeps an unfinished draft editable but does not deliver a truncated or ambiguous quiz', () => {
    for (const text of [bank(200) + '\nOne more', 'Q | *x | *y', 'Q | x | *x', 'Q | *x', 'X'.repeat(501),
      'Q | *' + 'a'.repeat(201) + ' | b', 'Q | ' + Array.from({length: 13}, (_, i) => i).join(' | ')]) {
      const result = quiz.parseQuizDraftFile(JSON.stringify(quiz.buildQuizDraftObject({ text })));
      expect(result.draft.text).toBe(text);
      expect(result.warning).toMatch(/Line/);
      expect(quiz.parseFormLines(text)).toEqual([]);
      expect(quiz.parseImportedQuizText(text).ok).toBe(false);
    }
  });
  it('distinguishes protected formula-like CSV text, literal apostrophes and letter-valued answers', () => {
    const lines = ["Q | *-3 | 3", "Q | *'-3 | 3", "Q | *''-3 | 3", "Q | B | *A", '=1+1 | @first | *+2', 'Q | *10 | -10'];
    const csv = quiz.exportQuizAsCsv(lines.join('\n'));
    expect(csv).toContain("'-3,3");
    expect(csv).toContain("''-3,3");
    expect(csv).toContain("'=1+1,'@first,'+2");
    expect(quiz.parseImportedQuizText(csv).items).toEqual(quiz.parseFormLines(lines.join('\n')));
    const other = "Question,Choice A,Choice B,Answer\nQ,'-3,3,A";
    expect(quiz.parseImportedQuizText(other).items[0].correct).toBe("'-3");
  });
  it('uses the same unique paths in the actual ZIP, file list, map and learner files', () => {
    for (const alternateForms of [true, false]) {
      const codes = ['North Star', 'Lake', 'North-Star', 'Hill', 'nORTH-sTar  ', 'Café', 'River', 'Cafè', 'Caf'];
      const kit = quiz.buildPersonalizedQuizClassZip('Water','One | *A | B', codes, { checkMode: true, alternateForms });
      const entries = zip.readZip(Buffer.concat(kit.parts));
      expect(entries.map(e => e.name)).toEqual(kit.files);
      expect(new Set(kit.files.map(f => f.toLowerCase())).size).toBe(kit.files.length);
      const content = new Map(entries.map(e => [e.name, Buffer.from(e.bytes).toString('utf8')]));
      const map = content.get('TEACHER-ASSIGNMENT-MAP.csv').trim().split(/\r?\n/).slice(1);
      expect(map).toEqual(kit.assignments.map(a => [a.code, a.form, a.fileName].join(',')));
      for (const a of kit.assignments) {
        expect(content.get(a.fileName)).toContain('"defaultLearner":' + JSON.stringify(a.code));
      }
    }
  });
});
