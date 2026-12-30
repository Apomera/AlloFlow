import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';

const reader = createRequire(import.meta.url)('../packets_results_reader.js');
const sid = 'quiz-ab12cd34-Q3wert';

function answer(over = {}) {
  const v = {
    format: reader.FORMAT, session_id: sid, packet_id: 'quiz-water', packet_version: '1',
    form: 'offline-quiz', mode: 'check', learner: '-Lake', started_local: '2026-12-22T13:12:11',
    finished_local: '2026-12-22T13:14:11', duration_s: '120', item_n: '1', item_id: 'exit_ticket-01',
    activity: 'exit_ticket', activity_title: 'Quick Check', scored: '0', word: "'How much?", target: '',
    responses: "'+x | y", correct: '1', first_try: '1', tries: '1', time_ms: '2500',
    supports: 'offline_quiz;csv_quote_v1', flag: 'review', ...over,
  };
  return reader.COLUMNS.map(name => {
    const value = v[name] ?? '';
    const escapeApostrophe = v.supports.includes('csv_quote_v1') &&
      ['word', 'target', 'responses'].includes(name) && value.startsWith("'");
    return reader.csvCell(escapeApostrophe ? "'" + value : value);
  }).join(',');
}

async function readItems(...rows) {
  const csv = [reader.COLUMNS.join(','), ...rows.map((r, i) => answer({
    item_n: String(i + 1), item_id: 'exit_ticket-0' + (i + 1), ...r,
  }))].join('\r\n');
  const result = await reader.read(csv, { name: 'example.csv' });
  expect(result.ok).toBe(true);
  return result.sessions[0];
}

describe('Offline exit tickets on the results page', () => {
  it('keeps complete prompts, answers and keys when saving and restoring a class', async () => {
    const word = 'Why? '.repeat(99) + 'FINAL';
    const responses = 'left | right, "up" '.padEnd(239, 'x') + 'Z';
    const target = '-'.padEnd(199, '9') + '3';
    const first = await readItems({ word, responses, target });
    const backup = reader.makeBundle({ sessions: [first, first] });
    const reopened = reader.readBundle(JSON.parse(JSON.stringify(backup)));
    expect(reopened.sessions).toHaveLength(1);
    for (const s of [first, reopened.sessions[0]]) {
      expect(s.sessionId).toBe(sid);
      expect(s.learner).toBe('-Lake');
      expect(s.summary).toMatchObject({ done: 1, given: 0, attempted: 0, firstTry: 0, accuracyPct: null });
      expect(s.value).toBeNull();
      expect(s.items[0]).toMatchObject({ word, target, responses: [responses] });
    }
  });

  it('does not award a point or a first try to a teacher-reviewed item, even in older returns', async () => {
    const s = await readItems({ supports: 'offline_quiz', responses: 'a | b' },
      { scored: '1', target: '-3', responses: '-3', flag: '' },
      { responses: '', tries: '0', correct: '0', first_try: '0' });
    expect(s.items[0]).toMatchObject({ practice: true, correct: false, firstTry: false, responses: ['a | b'] });
    expect(s.items[1]).toMatchObject({ practice: false, correct: true, firstTry: true });
    expect(s.items[2]).toMatchObject({ attempted: false, responses: [], tries: 0 });
    expect(s.summary).toMatchObject({ given: 1, attempted: 1, correct: 1, firstTry: 1 });
  });

  it.each(['-3', "'-3", "'+", "'word", "''-3", '=A1', '@office', '1 | 2'])(
    'preserves the literal response, prompt and key %s', async value => {
      const s = await readItems({ word: value, target: value, responses: value });
      expect(s.items[0]).toMatchObject({ word: value, target: value, responses: [value] });
    }
  );

  it('preserves legacy literal apostrophes and the attempt list of other activities', async () => {
    const s = await readItems({ supports: 'offline_quiz', responses: "''value" },
      { activity: 'isolation', responses: 'd | g', supports: '', scored: '1', tries: '2' });
    expect(s.items[0].responses).toEqual(["''value"]);
    expect(s.items[1].responses).toEqual(['d', 'g']);
  });
});
