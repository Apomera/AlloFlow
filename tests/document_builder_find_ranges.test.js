import { afterEach, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';

// Run the built editor callbacks with a real iframe selection and the builder's
// own tracked-change helpers, without mounting the rest of the application.
const moduleText = readFileSync('view_export_preview_module.js', 'utf8');
const helpers = moduleText.slice(moduleText.indexOf('const _BUILDER_REVIEWER_PALETTE ='), moduleText.indexOf('function _builderSyncLiveFormState('));
const callbacks = moduleText.slice(moduleText.indexOf('  const findRanges ='), moduleText.indexOf('  const getCleanBuilderDocument ='));
const create = new Function('doc', 'findQuery', 'replaceQuery', 'findOptions', 'setFindMatchState', 'addToast', `
  const React = { useCallback: fn => fn, useEffect: fn => fn() };
  const exportPreviewRef = { current: { contentDocument: doc } }, findCursorRef = { current: null };
  const builderViewFilter = 'student', exportConfig = { includeTeacherKey: true };
  const findDocumentRevision = 0, setFindDocumentRevision = () => {}, resumeTrackedEditingView = () => {};
  const refreshTrackedChanges = () => {}, builderText = (_, fallback) => fallback, _builderPrefersReducedMotion = () => true;
  ${helpers}
  ${callbacks}
  return { next: findNextInPreview, prev: findPreviousInPreview, replace: replaceCurrentInPreview, all: replaceAllInPreview,
    replay: command => _builderReplayBatch(doc, command),
    resolve: decision => _builderFinalizeTrackedChanges(doc.body.cloneNode(true), decision).textContent };
`);
function editor(html, query, replacement = '', options = {}) {
  const frame = document.createElement('iframe');
  document.body.appendChild(frame);
  const doc = frame.contentDocument;
  doc.body.innerHTML = html;
  const state = vi.fn();
  return { doc, state, ...create(doc, query, replacement, options, state, vi.fn()) };
}
afterEach(() => { document.querySelectorAll('iframe').forEach(frame => frame.remove()); });

it.each(['answer-key', 'student-only'])('keeps filtered %s text out of Find and Replace All', className => {
  const e = editor('<style>.' + className + '{display:none!important}</style><p>rain</p><div class="' + className + '"><p>rain</p></div>', 'rain', 'snow');
  expect(e.state).toHaveBeenLastCalledWith({ count: 1, current: 0 });
  e.all();
  expect(e.doc.querySelector('p').textContent).toBe('snow');
  expect(e.doc.querySelector('div p').textContent).toBe('rain');
});

it.each([false, true])('preserves spaces at both ends of the search with whole word %s', wholeWord => {
  const e = editor('<p>rain raincoat rain.</p>', 'rain ', 'snow ', { wholeWord });
  expect(e.state).toHaveBeenLastCalledWith({ count: 1, current: 0 });
  e.next();
  expect(e.doc.getSelection().toString()).toBe('rain ');
  e.all();
  expect(e.doc.body.textContent).toBe('snow raincoat rain.');
  const leading = editor('<p>train rain</p>', ' rain', ' snow', { wholeWord });
  leading.prev();
  expect(leading.doc.getSelection().toString()).toBe(' rain');
  leading.replace();
  expect(leading.doc.body.textContent).toBe('train snow');
});

it('finds literal and browser-inserted double spaces and preserves the original on undo', () => {
  const e = editor('<p>red  blue&nbsp; green&nbsp;leaf</p>', '  ', ' ', { wholeWord: true });
  const original = e.doc.body.innerHTML;
  expect(e.state).toHaveBeenLastCalledWith({ count: 2, current: 0 });
  e.all();
  expect(e.doc.body.textContent).toBe('red blue green\u00a0leaf');
  expect(e.replay('undo')).toBe(true);
  expect(e.doc.body.innerHTML).toBe(original);
});

it('navigates both ways, wraps, and replaces only the chosen formatted phrase', () => {
  const e = editor('<p>water <b>cycle</b> and <i>water</i> cycle.</p>', 'water cycle', 'rain');
  expect(e.state).toHaveBeenLastCalledWith({ count: 2, current: 0 });
  e.next();
  expect(e.doc.getSelection().toString()).toBe('water cycle');
  e.prev();
  expect(e.state).toHaveBeenLastCalledWith({ count: 2, current: 2 });
  e.replace();
  expect(e.doc.body.textContent).toBe('water cycle and rain.');
  expect(e.doc.querySelector('b').textContent).toBe('cycle');
});

it('checks word boundaries outside the bold span and keeps punctuation in multilingual text', () => {
  const e = editor('<p>İstanbul rain. <b>rain</b>fall. t<span>rain</span> <i>RA</i>IN!</p>', 'rain', 'snow', { wholeWord: true });
  e.next();
  expect(e.doc.getSelection().toString()).toBe('rain');
  e.all();
  expect(e.doc.body.textContent).toBe('İstanbul snow. rainfall. train snow!');
  expect(e.doc.querySelector('b').textContent).toBe('rain');
});

it('treats special characters literally, respects case and replaces multiple hits in one node', () => {
  const e = editor('<p>A+B a+b a+b.</p>', 'a+b', '$1', { matchCase: true });
  e.all();
  expect(e.doc.body.textContent).toBe('A+B $1 $1.');
});

it('does not cross paragraphs, hard breaks, citations, or protected text', () => {
  const html = '<p>rain</p><p>fall</p><p>rain<br>fall rain<span data-allo-citation>rainfall</span>fall</p><p data-allo-bibliography>rainfall</p><p contenteditable="false">rainfall</p>';
  const e = editor(html, 'rainfall', 'snow');
  const before = e.doc.body.innerHTML;
  expect(e.state).toHaveBeenLastCalledWith({ count: 0, current: 0 });
  e.all();
  expect(e.doc.body.innerHTML).toBe(before);
});

it('records both sides of a tracked replacement across inline formatting', () => {
  const e = editor('<p>water <b>cycle</b>.</p>', 'water cycle', 'rain');
  e.doc.body.setAttribute('data-allo-track-changes', '1');
  e.all();
  expect(e.doc.querySelector('del')?.textContent).toBe('water cycle');
  expect(e.doc.querySelector('ins')?.textContent).toBe('rain');
});

it.each([true, false])('undoes and redoes a whole batch including split phrases, tracking %s', tracking => {
  const e = editor('<p>rain rain <b>ra</b>in.</p><p>rain.</p>', 'rain', 'snow');
  if (tracking) e.doc.body.setAttribute('data-allo-track-changes', '1');
  const original = e.doc.body.innerHTML;
  e.all();
  const changed = e.doc.body.innerHTML;
  expect(e.resolve('accept')).toBe('snow snow snow.snow.');
  if (tracking) {
    expect(e.resolve('reject')).toBe('rain rain rain.rain.');
    expect(e.doc.querySelectorAll('ins')).toHaveLength(4);
    expect(e.doc.querySelectorAll('del')).toHaveLength(4);
  }
  for (let i = 0; i < 2; i++) {
    expect(e.replay('undo')).toBe(true);
    expect(e.doc.body.innerHTML).toBe(original);
    expect(e.replay('redo')).toBe(true);
    expect(e.doc.body.innerHTML).toBe(changed);
  }
});

it.each(['snow', '', 'rainfall'])('keeps individual tracked replacements reversible for "%s"', replacement => {
  const e = editor('<p>rain or rain.</p>', 'rain', replacement, { wholeWord: true });
  e.doc.body.setAttribute('data-allo-track-changes', '1');
  e.doc.execCommand = vi.fn(() => true);
  e.next();
  e.replace();
  expect(e.resolve('accept')).toBe(replacement + ' or rain.');
  expect(e.resolve('reject')).toBe('rain or rain.');
  e.replace();
  expect(e.resolve('accept')).toBe(replacement + ' or ' + replacement + '.');
  expect(e.resolve('reject')).toBe('rain or rain.');
  expect(e.replay('undo')).toBe(true);
  expect(e.resolve('accept')).toBe(replacement + ' or rain.');
  expect(e.replay('redo')).toBe(true);
  expect(e.resolve('reject')).toBe('rain or rain.');
  expect(e.doc.execCommand).not.toHaveBeenCalled();
});

it('defers to native formatting history on both sides of a replacement', () => {
  const e = editor('<p>rain rain</p>', 'rain', 'snow');
  const p = e.doc.querySelector('p');
  e.all();
  const bold = e.doc.createElement('b');
  bold.append(p.firstChild);
  p.append(bold);
  expect(e.replay('undo')).toBe(false);
  bold.replaceWith(bold.firstChild);
  expect(e.replay('undo')).toBe(true);
  expect(p.textContent).toBe('rain rain');
  p.setAttribute('style', 'text-align: center;');
  expect(e.replay('redo')).toBe(false);
  p.removeAttribute('style');
  expect(e.replay('redo')).toBe(true);
  expect(p.textContent).toBe('snow snow');
});

it('keeps separate tracked deletions and defers undo to a newer native edit', () => {
  const e = editor('<p>rain or rain and rain.</p>', 'rain');
  e.doc.body.setAttribute('data-allo-track-changes', '1');
  e.all();
  expect(e.resolve('accept')).toBe(' or  and .');
  expect(e.resolve('reject')).toBe('rain or rain and rain.');
  e.doc.querySelector('p').append('New edit');
  expect(e.replay('undo')).toBe(false);
  expect(e.doc.body.textContent).toContain('New edit');
});
