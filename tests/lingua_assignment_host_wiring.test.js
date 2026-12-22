import { loadAlloModule } from './setup.js';
import { sliceBetween } from './helpers/anchored_slice.js';
import { beforeAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const HOST_PATHS = [
  'AlloFlowANTI.txt',
  'desktop/web-app/src/AlloFlowANTI.txt',
  'desktop/web-app/src/App.jsx',
];

function readHost(relativePath) {
  return readFileSync(resolve(process.cwd(), relativePath), 'utf8').replace(/\r\n/g, '\n');
}


beforeAll(() => {
  window.React = window.React || {};
  loadAlloModule('lingua_practice_module.js');
});

function historyProps(source, history, isTeacherMode, appendItem) {
  const helpers = sliceBetween(source, '  const linguaRecords =', '  const [pendingLinguaSource,');
  const call = sliceBetween(source, '...LinguaPractice.createHistoryProps(', '}),', { includeEnd: true }).slice(3, -1);
  const api = window.AlloModules.LinguaPractice;
  const invoke = new Function('history', 'isTeacherMode', 'studentNickname', 'setHistory', 'LinguaPractice', helpers + 'return ' + call);
  return invoke(history, isTeacherMode, 'Sky', update => appendItem(update([])[0]), api);
}

describe('Lingua teacher revision-history host wiring', () => {
  it.each(HOST_PATHS)('%s bounds teacher records and preserves save metadata', file => {
    const source = readHost(file);
    const rows = Array.from({length: 202}, (_, id) => ({id: String(id), type: 'lingua-config', data: {id}}));
    const date = new Date(1000);
    rows.push({type: 'lingua-config', data: []}, {type: 'other', data: {}},
      {type: 'lingua-submission', id: 'x'.repeat(220), data: {generatedAt: 'a'.repeat(100)}},
      {type: 'lingua-submission', id: 'b', data: {}, timestamp: date});
    const saved = [];
    const teacher = historyProps(source, rows, true, item => saved.push(item));
    expect(teacher.configRecords).toHaveLength(200);
    expect(teacher.configRecords[0]).toEqual({historyId: '2', savedAt: '', data: {id: 2}});
    expect(teacher.submissionRecords).toHaveLength(2);
    expect(teacher.submissionRecords[0].historyId).toHaveLength(180);
    expect(teacher.submissionRecords[0].savedAt).toBe('a'.repeat(80));
    expect(teacher.submissionRecords[1].savedAt).toBe(date.toISOString());
    teacher.onSaveConfig({assignment: {title: 'Practice', revision: 3}});
    expect(saved[0].title).toContain('Practice');
    expect(saved[0].meta).toContain('Revision 3');
    const student = historyProps(source, new Proxy(rows, {get(){throw Error('student read history')}}), false, item => saved.push(item));
    expect(student.configRecords).toEqual([]);
    expect(student.submissionRecords).toEqual([]);
    expect(student.onSaveConfig).toBeNull();
    student.onSaveSubmission({activity: [{count: 4}]});
    expect(saved[1].title).toContain('Sky');
    expect(saved[1].meta).toContain('4 activities');
  });
});
