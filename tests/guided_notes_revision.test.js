import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const React = require(resolve('desktop/web-app/node_modules/react'));
const { createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client'));
const { act } = React;
let api, root, host;
beforeAll(() => {
  window.React = globalThis.React = React;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  loadAlloModule('studio_response_module.js');
  loadAlloModule('note_taking_templates_module.js');
  api = window.AlloModules.StudioResponse;
});
afterEach(() => {
  if (root) act(() => root.unmount());
  root = null;
  host?.remove();
  vi.restoreAllMocks();
});

const a = { id: 'first', before: 'The first season is ', answer: 'spring', after: '.' };
const b = { id: 'second', before: 'The second is ', answer: 'summer', after: '.' };
const c = { id: 'third', before: 'The third is ', answer: 'autumn', after: '.' };
const notes = blanks => ({ id: 'seasons', type: 'note-taking', data: {
  title: 'Seasons', templateType: 'guided-notes', showWordBank: true, blanks
} });
const answer = (id, studentAnswer) => ({ id, studentAnswer });
const original = { schemaVersion: 1, blanks: [answer('first', 'my first'), answer('second', 'my second')] };

function mount(resource, initial) {
  const frames = [];
  vi.spyOn(window, 'requestAnimationFrame').mockImplementation(fn => frames.push(fn));
  host = document.body.appendChild(document.createElement('div'));
  root = createRoot(host);
  let response = initial;
  const onResponseChange = vi.fn((id, next) => { response = next; render(); });
  function render() {
    root.render(React.createElement(api.Boundary, {
      View: window.AlloModules.NoteTakingView, generatedContent: resource,
      studentResponses: { seasons: { studio: response } }, activeProfileId: 'reader',
      t: () => '', isTeacherMode: false, allowRuntimeAi: false, onResponseChange
    }));
  }
  act(render);
  return {
    onResponseChange,
    revise(blanks) { resource = notes(blanks); act(render); },
    replace(next) { resource = next; act(render); },
    field(i) { return host.querySelector('[data-guided-blank-input="' + i + '"]'); },
    choose(word) {
      const button = host.querySelector('[data-guided-bank-word="' + word + '"]');
      act(() => button.click());
      act(() => { frames.splice(0).forEach(cb => cb(0)); });
    }
  };
}

describe('Guided Notes after a teacher revises the prompts', () => {
  it.each(['revised', 'replaced'])('validates a pending backup against the %s template at completion', async change => {
    const lesson = notes([a, b]);
    const m = mount(lesson);
    const contents = api.serializeBackup(lesson, original);
    let finish;
    const file = { size: contents.length, text: () => new Promise(resolve => { finish = resolve; }) };
    const input = host.querySelector('[data-studio-response-ui="recovery"] input[type=file]');
    Object.defineProperty(input, 'files', { value: [file] });
    act(() => { input.dispatchEvent(new Event('change', { bubbles: true })); });
    if (change === 'revised') m.revise([b, c]);
    else m.replace({ ...lesson, data: { templateType: 'cornell-notes', notes: [], cues: [] } });
    await act(async () => finish(contents));
    if (change === 'replaced') {
      expect(m.onResponseChange).not.toHaveBeenCalled();
      expect(host.querySelector('[data-studio-response-ui="backup-msg"]').textContent).toMatch(/not changed/i);
    } else {
      expect(m.onResponseChange.mock.lastCall[1].blanks).toEqual([answer('second', 'my second'), answer('third', '')]);
    }
  });

  it('follows current prompts and carries only the matching learner answers in their new order', () => {
    const resource = notes([c, { ...b, before: 'Revised clue ' }]);
    const projected = api.project(resource, original);
    expect(projected.data.blanks).toEqual([
      { ...c, studentAnswer: '' }, { ...b, before: 'Revised clue ', studentAnswer: 'my second' }
    ]);
    expect(original.blanks[0]).toEqual(answer('first', 'my first'));
    expect(resource.data.blanks[0]).not.toHaveProperty('studentAnswer');
    const submitted = api.toSubmission(resource, original);
    expect(submitted.data.blanks).toEqual([answer('third', ''), answer('second', 'my second')]);
    expect(JSON.stringify(submitted)).not.toMatch(/autumn|summer|Revised clue|my first/);
  });

  it('keeps the teacher prompts and correct answers even if legacy learner rows have stale copies', () => {
    const stale = { ...original, blanks: [{ ...a, before: 'Old clue', answer: 'Old key', studentAnswer: 'mine' }] };
    expect(api.project(notes([a]), stale).data.blanks).toEqual([{ ...a, studentAnswer: 'mine' }]);
    expect(api.project(notes([]), original).data.blanks).toEqual([]);
  });

  it('restores an earlier backup without erasing work for a newly added question', () => {
    const backup = JSON.parse(api.serializeBackup(notes([a, b]), original));
    const revised = notes([b, c, a]);
    const current = { schemaVersion: 1, blanks: [answer('third', 'my new answer')] };
    const restored = api.readBackup(revised, backup, current);
    expect(api.project(revised, restored).data.blanks.map(row => row.studentAnswer))
      .toEqual(['my second', 'my new answer', 'my first']);
    expect(JSON.stringify(restored)).not.toMatch(/spring|summer|autumn/);
  });

  it('retains the positional fallback for old lesson rows without ids', () => {
    const r = notes([{ before: 'Before', answer: 'sun' }]);
    expect(api.project(r, { blanks: [{ studentAnswer: 'rain' }] }).data.blanks[0])
      .toMatchObject({ before: 'Before', answer: 'sun', studentAnswer: 'rain' });
  });

  it('keeps the selected word bank target attached to its question through a reorder', () => {
    const m = mount(notes([a, b]), original);
    act(() => { m.field(1).focus(); });
    m.revise([b, c, a]);
    m.choose('summer');
    expect(m.field(0).value).toBe('summer');
    expect(m.field(1).value).toBe('');
    expect(m.field(2).value).toBe('my first');
    expect(m.onResponseChange.mock.lastCall[1].blanks)
      .toEqual([answer('second', 'summer'), answer('third', ''), answer('first', 'my first')]);
  });
  it('does not silently overwrite the first answer when every blank is full and none is selected', () => {
    const m = mount(notes([a, b]), original);
    m.choose('summer');
    expect(m.field(0).value).toBe('my first');
    expect(m.onResponseChange).not.toHaveBeenCalled();
    act(() => { m.field(0).focus(); });
    m.choose('spring');
    expect(m.field(0).value).toBe('spring');
  });
  it('fills the next empty blank on successive word picks until the learner chooses a replacement', () => {
    const m = mount(notes([a, b]));
    m.choose('spring');
    expect(document.activeElement).toBe(m.field(0));
    m.choose('summer');
    expect(m.field(0).value).toBe('spring');
    expect(m.field(1).value).toBe('summer');
    act(() => m.field(1).click());
    m.choose('spring');
    expect(m.field(1).value).toBe('spring');
  });
});
