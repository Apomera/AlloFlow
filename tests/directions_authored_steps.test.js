import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { indexOfOrThrow, sliceBetween } from './helpers/anchored_slice.js';

const read = file => readFileSync(resolve(process.cwd(), file), 'utf8');
const host = read('AlloFlowANTI.txt');
const helpers = sliceBetween(host, 'const TEACHER_ONLY_TYPES = [', 'let globalAudioCtx', { file: 'AlloFlowANTI.txt' });
const adapterSource = sliceBetween(host, 'function _alloBuildDirectionsResultAdapter(', 'let globalMuteEnabled', { file: 'AlloFlowANTI.txt' });
// The helpers word their defaults through the host's module-level t() shim, declared earlier in
// the file: it defers to window.__alloT once the app has rendered and otherwise returns the
// string fallback (or undefined, so the caller's `|| 'English'` applies).
const shimStart = indexOfOrThrow(host, 'function t(key, paramsOrFallback, maybeParams) {', { file: 'AlloFlowANTI.txt' });
const teacherOnlyStart = indexOfOrThrow(host, 'const TEACHER_ONLY_TYPES = [', { file: 'AlloFlowANTI.txt' });
if (shimStart > teacherOnlyStart) throw new Error('Module-level t() shim not found before the directions helpers');
const shimSource = sliceBetween(host, 'function t(key, paramsOrFallback, maybeParams) {', '\nfunction _upgradeAIBackend() {', { file: 'AlloFlowANTI.txt' });
const adapter = new Function('window', 'sanitizeHtml', shimSource + '\n' + helpers + '\n' + adapterSource +'\nreturn _alloBuildDirectionsResultAdapter;')({ AlloModules: {} }, value => String(value));

function build(choices) {
  const item = { id: 'start', type: 'directions', title: 'Start here', data: { body: 'Prepare, then practice.', choiceBoard: { enabled: true, choices } } };
  const history = [item,
    { id: 'model', type: 'directions', title: 'Notice and try', data: { body: 'A short model.' } },
    { id: 'notes', type: 'note-taking', title: 'Our record', data: {} },
    { id: 'later', type: 'directions', title: 'Later practice', data: { body: 'Optional.' } },
    { id: 'teacher', type: 'lesson-plan', title: 'Teacher answers', data: {} },
  ];
  return adapter({ item, history, progress: {}, signals: {}, t: () => '', parseMarkdownToHTML: text => '<p>' + text + '</p>' });
}

describe('authored directions steps in a lesson route', () => {
  it('opens an explicitly linked model directions page and recommends it before the later notebook', () => {
    const result = build([{ resourceRef: 'model', label: 'Notice and try' }, { resourceRef: 'notes', label: 'Keep a record' }]);
    expect(result.viewProps.choiceBoardView.items.map(item => item.resourceId)).toEqual(['model', 'notes']);
    expect(result.viewProps.choiceBoardView.missingCount).toBe(0);
    expect(result.choiceById.get('model').resource.type).toBe('directions');
    expect(result.stationById.get('model').title).toBe('Notice and try');
    expect(result.viewProps.recommendationView.nextId).toBe('model');
    expect(result.viewProps.stationViews.map(item => item.id)).toEqual(['model', 'notes']);
  });

  it('keeps the current directions, teacher-only resources and missing IDs out of both navigation maps', () => {
    const result = build([
      { resourceRef: 'start', label: 'Self' },
      { resourceRef: 'teacher', label: 'Teacher answers' },
      { resourceRef: 'missing', label: 'Unavailable' },
      { resourceRef: 'model', label: 'Model' },
      { resourceRef: 'notes', label: 'Record' },
    ]);
    for (const id of ['start', 'teacher', 'missing', 'later']) {
      expect(result.stationById.has(id), id).toBe(false);
      expect(result.choiceById.has(id), id).toBe(false);
    }
    expect(result.viewProps.choiceBoardView.missingCount).toBe(3);
  });

  it('leaves unreferenced directions out of the default map and retains ordinary resource ordering', () => {
    const result = build([{ resourceRef: 'notes', label: 'Record' }, { resourceRef: 'missing', label: 'Unavailable' }]);
    expect(result.viewProps.stationViews.map(item => item.id)).toEqual(['notes']);
    expect(result.viewProps.recommendationView.nextId).toBe('notes');
  });

  it('separates lesson ordering from linked goals while filtering stale, duplicate and teacher-only references', () => {
    const item = { id:'guide', type:'directions', data:{
      body:'Read first.',
      resourceOrder:['teacher','unavailable','read','read','guide','terms','__proto__'].map(resourceRef => ({ resourceRef })),
      objectives:[{ id:'practice', kind:'game', resourceRef:'terms', gameType:'memory', label:'Play Memory' }]
    } };
    const history = [item, { id:'extra', type:'image' }, { id:'teacher', type:'lesson-plan' },
      { id:'terms', type:'glossary' }, { id:'read', type:'simplified' }];
    const props = () => adapter({ item, history, progress:{}, signals:{}, t:() => '' }).viewProps;
    expect(props().orderedIds).toEqual(['read','terms']);
    expect(props().stationViews.map(s => s.id)).toEqual(['read','terms','extra']);
    expect(props().recommendationView.nextId).toBe('terms');
    expect(props().goalViews[0]).toMatchObject({ resourceRef:'terms', gameType:'memory', done:false });
    item.data.objectives = [];
    expect(props().recommendationView.nextId).toBe('read');
    history.push({ id:'read', type:'simplified' });
    expect(props().orderedIds).toEqual(['terms']);
    item.data.resourceOrder = [{ resourceRef:'unavailable' }];
    expect(props().orderedIds).toEqual([]);
    expect(props().recommendationView.nextId).toBe('');
  });

  it('keeps all three host adapters synchronized without changing the presentation module', () => {
    for (const file of ['desktop/web-app/src/AlloFlowANTI.txt', 'desktop/web-app/src/App.jsx']) {
      const mirror = read(file);
      const mirrorAdapter = sliceBetween(mirror, 'function _alloBuildDirectionsResultAdapter(', 'let globalMuteEnabled', { file });
      expect(mirrorAdapter.replace(/\r\n/g, '\n')).toBe(adapterSource.replace(/\r\n/g, '\n'));
    }
  });
});
