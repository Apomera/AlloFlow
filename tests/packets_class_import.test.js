import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { readFiles, openSelection } = require('../packets_class_import.js');
const kit = require('../packets_class.js');
const reader = require('../packets_results_reader.js');
const zip = require('../packets_zip.js');
// Fictional two-item result and its matching CSV from the Packets reader examples.
const fixture = ext => readFileSync('tests/fixtures/packets_results/sample_results.' + ext, 'utf8');
const json = fixture('json'), csv = fixture('csv'), data = JSON.parse(json);
const file = (name, text) => new File([text], name, { lastModified: 1770000000000 });
const archive = entries => {
  const output = zip.create();
  for (const [name, text] of entries) output.add(name, text);
  return file('returns.zip', Buffer.concat(output.finish()));
};
const bundle = sessions => JSON.stringify(reader.makeBundle({ sessions,
  goals: [{ learner: 'Test', measure: 'test', value: 50 }], merges: [{ from: 'One', into: 'Two' }] }));

describe('Opening teacher files together', () => {
  const roster = file('settings.json', JSON.stringify(kit.parse('Blue Heron7\nFern')));
  const bookmark = (id,code='Blue Heron7',mail='a') => file('tracker.json', JSON.stringify({
    kind:'alloflow-packets-assignment',version:1,mailboxHash:mail.repeat(64), private:'ignored',
    rows:[{packId:'PK-99999999-1111-4333-8444-' + String(id).padStart(12,'0'), expiresAt:'2026-12-25T00:00:00Z',
      focus:'isolation',total:2,code,secret:'never copied'}]}));
  const choose = files => openSelection(files,kit,reader);
  it('recognizes a saved class among mixed individual and archived results in any order', async () => {
    const opened = await choose([file('day.csv',csv),roster,archive([['answer.json',json]])]);
    expect(opened.group.students.map(s=>s.code)).toEqual(['Blue Heron7','Fern']);
    expect(opened.work.sessions.map(s=>s.integrity)).toEqual(['ok','ok']);
    expect(opened.tracking).toBeNull();
    expect((await choose([file('codes.txt','Blue Heron7'),file('day.json',json)])).work.sessions).toHaveLength(1);
  });
  it('accepts a single tracker alone and merges matching teacher bookmarks without copying secrets or duplicating lessons', async () => {
    expect((await choose([bookmark(1)])).group).toBeNull();
    const opened = await choose([bookmark(1),bookmark(1),roster,bookmark(2),file('day.csv',csv)]);
    expect(opened.tracking.assignments).toBe(2);
    expect(opened.tracking.rows).toHaveLength(2);
    expect(JSON.stringify(opened.tracking)).not.toMatch(/secret|private/);
    expect(opened.work.sessions).toHaveLength(1);
  });
  it('does not guess between classes, mailboxes, learners or incompatible tracker versions', async () => {
    for (const files of [[roster,roster], [file('codes.txt','Fern'),file('work.csv',csv)], [file('work.csv',csv)],
      [bookmark(1),bookmark(2)], [roster,bookmark(1),bookmark(1,'Fern')], [roster,bookmark(1,'Other')],
      [roster,bookmark(1),bookmark(2,'Fern','b')], [roster,file('changes.json','{"kind":"alloflow-packets-changes"}')],
      [roster,file('broken.zip','invalid')], [roster,...Array(101).fill(bookmark(1))]]) {
      await expect(choose(files)).rejects.toThrow();
    }
  });
});

describe('Local class results review', () => {
  it('reads CSV, JSON and mailbox files and leaves duplicate decisions to class review', async () => {
    const browser = {};
    new Function('window', 'module', readFileSync('packets_class_import.js', 'utf8'))(browser, undefined);
    const mail = JSON.stringify({ kind: 'alloflow-take-home-submission', takeHomeResult: data });
    const files = { 0: file('result.csv', csv), 1: file('result.json', json), 2: file('mail.json', mail), length: 3 };
    const result = await browser.AlloPacketClassImport.readFiles(files, reader);
    expect(result.skipped).toBe(0);
    expect(result.sessions).toHaveLength(3);
    for (const session of result.sessions) {
      expect(session).toMatchObject({ sessionId: data.sessionId, learner: 'Blue Heron7', summary: { done: 2 }, integrity: 'ok' });
    }
  });

  it('retallies just the bundle sessions, never trusts claimed integrity and counts invalid rows', async () => {
    const original = (await reader.read(json)).sessions[0];
    const body = JSON.parse(bundle([original]));
    body.sessions[0].integrity = 'ok';
    body.sessions[0].summary = { done: 87 };
    body.sessions.push(null, { ...original, sessionId: 'changed-1', integrity: 'changed' },
      { ...original, sessionId: 'sample-redfox3-check-2a' }, { ...original, sessionId: 'example', isDemo: true });
    const got = await readFiles([file('results-all__2026-12-12.json', JSON.stringify(body))], reader);
    expect(Object.keys(got).sort()).toEqual(['sessions', 'skipped']);
    expect(got.skipped).toBe(4);
    expect(got.sessions).toHaveLength(1);
    expect(got.sessions[0]).toMatchObject({ integrity: 'unchecked', summary: { done: 2 } });
    expect(got.sessions[0].flags).toContain('not_checked');
  });

  it('ignores altered files, samples, unrelated content and unreadable files while retaining normal results', async () => {
    const damaged = JSON.stringify({ ...data, integrity: { ...data.integrity, value: '0'.repeat(64) } });
    const badCsv = csv.replace('3ac6e55e', '1ac6e55e');
    const unreadable = { name: 'failed.json', size: 10, text: async () => { throw Error('read failure'); } };
    const drop = [file('changed.csv', badCsv), file('changed.json', damaged), file('sample-results-all.json', json),
      file('lesson.json', JSON.stringify({ ...data, demo: true })), file('demo.csv', csv),
      file('teacher.json', '{"kind":"alloflow-packets-class","students":[]}'), unreadable,
      file('broken.json', '{['), file('not-zip.zip', 'invalid'), file('normal.json', json)];
    const got = await readFiles(drop, reader);
    expect(got.sessions.map(s => s.sourceFile)).toEqual(['normal.json']);
    expect(got.skipped).toBe(drop.length - 1);
  });

  it('counts rejected entries in a mixed archive, without running HTML or opening nested archives', async () => {
    const original = (await reader.read(json)).sessions[0];
    const mixed = archive([['regular.csv', csv], ['teacher.json', bundle([original])], ['other.zip', 'nested'],
      ['page.html', '<script>throw Error()</script>'], ['demo.json', json], ['bad.csv', 'not results']]);
    const got = await readFiles([mixed], reader);
    expect(got.sessions.map(s => s.integrity)).toEqual(['ok', 'unchecked']);
    expect(got.skipped).toBe(4);
  });

  it('limits files before reading, shares the budget with ZIP contents and caps sessions', async () => {
    let opened = false;
    const huge = { name: 'huge.csv', size: reader.MAX_BYTES + 1, text: async () => { opened = true; return csv; } };
    expect(await readFiles([huge], reader)).toEqual({ sessions: [], skipped: 1 });
    expect(opened).toBe(false);
    const files = [archive([['first.csv', csv], ['second.csv', csv], ['third.csv', csv]]), file('fourth.csv', csv)];
    const limited = await readFiles(files, { ...reader, MAX_FILES: 2 });
    expect(limited.sessions).toHaveLength(2);
    expect(limited.skipped).toBe(2);
    const first = (await reader.read(json)).sessions[0];
    const many = Array.from({ length: 401 }, (_, i) => ({ ...first, sessionId: 's-' + i }));
    const result = await readFiles([file('teacher.json', bundle(many))], reader);
    expect(result.sessions).toHaveLength(400);
    expect(result.skipped).toBe(1);
  });
});
