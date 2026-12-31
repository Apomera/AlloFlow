import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
let React, createRoot, act, map, root, host;
const $ = selector => host.querySelector(selector);
const click = selector => act(() => $(selector).click());
const choose = tab => click('[data-lesson-map-source="' + tab + '"]');
const key = (input, name, init = {}) => act(() => {
  input.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, cancelable: true, key: name, ...init }));
});
const type = (input, value) => act(() => {
  Object.getOwnPropertyDescriptor(Object.getPrototypeOf(input), 'value').set.call(input, value);
  input.dispatchEvent(new Event('input', { bubbles: true }));
});
const article = 'The river carries soil from the mountains to the sea.';
const page = 'https://example.org/river';

beforeAll(() => {
  React = require(resolve('desktop/web-app/node_modules/react'));
  ({ createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client')));
  act = React.act;
  global.React = window.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  loadAlloModule('view_lesson_map_module.js');
  map = window.AlloModules.LessonMapView;
});
afterEach(() => {
  if (root) act(() => root.unmount());
  host?.remove();
  root = host = null;
});

function mount({ draft = '', ...props } = {}) {
  localStorage.removeItem('alloflow_lesson_map_work_draft');
  localStorage.removeItem('alloflow_lesson_map_pack_run');
  const seen = {};
  function Host() {
    const [inputText, setInputText] = React.useState(draft);
    const [urlToFetch, setUrlToFetch] = React.useState('');
    const [urlSearchQuery, setUrlSearchQuery] = React.useState('');
    const [searchOptions, setSearchOptions] = React.useState([]);
    const [isExtracting, setIsExtracting] = React.useState(false);
    Object.assign(seen, { inputText, setInputText, urlToFetch, urlSearchQuery, setSearchOptions, setIsExtracting });
    return React.createElement(map, {
      t: k => k, isTeacherMode: true, aiTextAvailable: false,
      inputText, setInputText, urlToFetch, setUrlToFetch, isExtracting,
      urlSearchQuery, setUrlSearchQuery, searchOptions, ...props,
    });
  }
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
  act(() => root.render(React.createElement(Host)));
  if (!$('[data-lesson-map-step="1"]')) click('[data-lesson-map-branch="lesson"]');
  return seen;
}

describe('Lesson Map starting material', () => {
  it('keeps the pasted link through a failed import, then accepts a successful direct retry without AI', async () => {
    const fetchUrl = vi.fn(async () => false);
    const seen = mount({ draft: page, handleUrlFetch: fetchUrl, openSourceView: vi.fn() });
    choose('paste');
    await act(async () => { $('[data-lesson-map-url-jump]').click(); });
    expect(fetchUrl).toHaveBeenCalledWith(page);
    expect(seen.inputText).toBe(page);
    expect($('[data-lesson-map-url-input]').value).toBe(page);
    expect($('[data-lesson-map-url-import]').disabled).toBe(false);
    fetchUrl.mockImplementationOnce(async () => { seen.setInputText(article); return true; });
    await act(async () => { $('[data-lesson-map-url-import]').click(); });
    expect(fetchUrl).toHaveBeenCalledTimes(2);
    expect(seen.inputText).toBe(article);
    expect($('[data-lesson-map-edit-source]')).toBeTruthy();
    expect($('[data-lesson-map-open-source-editor]')).toBeTruthy();
  });

  it('shows link help on demand and lets a direct link work with AI unavailable', () => {
    const fetchUrl = vi.fn(), search = vi.fn(), select = vi.fn();
    mount({ handleUrlFetch: fetchUrl, handleAiUrlSearch: search, handleSelectMainSearchOption: select });
    choose('url');
    const more = '[data-lesson-map-more-settings="url"]';
    expect($(more).getAttribute('aria-expanded')).toBe('false');
    expect($('[data-lesson-map-url-help]')).toBeNull();
    click(more);
    expect($('[data-lesson-map-url-help]').textContent).toContain('Public news');
    expect($('[data-lesson-map-url-find]').disabled).toBe(true);
    const input = $('[data-lesson-map-url-input]');
    type(input, page);
    key(input, 'Enter', { isComposing: true });
    key(input, 'Enter', { shiftKey: true });
    expect(fetchUrl).not.toHaveBeenCalled();
    key(input, 'Enter');
    expect(fetchUrl).toHaveBeenCalledWith(page);
    expect(search).not.toHaveBeenCalled();
    expect(select).not.toHaveBeenCalled();
  });

  it('routes AI lookup and selection through the host, hides stale matches and rejects unsafe links', () => {
    const result = { title: 'Rivers', url: page };
    const search = vi.fn(() => seen.setSearchOptions([result,
      { title: 'Private', url: 'https://reader:secret@example.org/' },
      { title: 'Other protocol', url: 'javascript:void(0)' }, null]));
    const select = vi.fn();
    const seen = mount({ aiTextAvailable: true, handleAiUrlSearch: search, handleSelectMainSearchOption: select });
    choose('url');
    click('[data-lesson-map-more-settings="url"]');
    const query = $('[data-lesson-map-url-search]');
    expect($('[data-lesson-map-url-find]').disabled).toBe(true);
    type(query, 'rivers');
    key(query, 'Enter', { isComposing: true });
    expect(search).not.toHaveBeenCalled();
    key(query, 'Enter');
    expect(search).toHaveBeenCalledOnce();
    expect(seen.urlSearchQuery).toBe('rivers');
    const results = $('[data-lesson-map-url-results]');
    expect(results.querySelectorAll('li')).toHaveLength(1);
    expect(results.querySelector('a').href).toBe(page);
    expect(results.querySelector('a').rel).toContain('noopener');
    expect(results.textContent).not.toContain('secret');
    click('[data-lesson-map-url-select]');
    expect(select).toHaveBeenCalledWith(result);
    expect($('[data-lesson-map-edit-source]')).toBeNull();
    type(query, 'new question');
    expect($('[data-lesson-map-url-results]')).toBeNull();
    act(() => seen.setIsExtracting(true));
    expect($('[data-lesson-map-url-find]').disabled).toBe(true);
    key(query, 'Enter');
    expect(search).toHaveBeenCalledOnce();
  });

  it('asks before importing over a short draft and cancels a stale request when the URL changes', () => {
    const fetchUrl = vi.fn();
    const seen = mount({ draft: 'Two words', handleUrlFetch: fetchUrl });
    choose('url');
    const input = $('[data-lesson-map-url-input]');
    type(input, page);
    key(input, 'Enter');
    expect(fetchUrl).not.toHaveBeenCalled();
    const keep = $('[data-lesson-map-intake-keep]');
    expect(document.activeElement).toBe(keep);
    key(keep, 'Escape');
    expect(document.activeElement).toBe(input);
    expect(seen.inputText).toBe('Two words');
    click('[data-lesson-map-url-import]');
    type(input, page + 's');
    expect($('[data-lesson-map-intake-confirm]')).toBeNull();
    expect(fetchUrl).not.toHaveBeenCalled();
    click('[data-lesson-map-url-import]');
    click('[data-lesson-map-intake-confirm]');
    expect(fetchUrl).toHaveBeenCalledOnce();
    expect(fetchUrl).toHaveBeenCalledWith(page + 's');
    expect(seen.inputText).toBe('Two words');
  });

  it('uses the same host intake for the picker and drops, preserving files until replacement is approved', () => {
    const upload = vi.fn();
    const seen = mount({ draft: 'Unfinished text', handleSourceFileUpload: upload });
    choose('upload');
    const picker = $('[data-lesson-map-upload-file]');
    expect(picker.accept.split(',')).toEqual(expect.arrayContaining([
      '.docx', '.pptx', '.pdf', '.txt', '.markdown', '.csv', '.tsv', '.json', '.html', '.xml',
      '.xlsx', '.xls', '.xlsb', '.ods', 'image/*', 'audio/*', 'video/*'
    ]));
    const file = new File(['a,b'], 'rows.csv', { type: 'text/csv' });
    Object.defineProperty(picker, 'files', { value: [file], configurable: true });
    act(() => { picker.dispatchEvent(new Event('change', { bubbles: true })); });
    expect(upload).not.toHaveBeenCalled();
    expect($('[data-lesson-map-intake-confirmation]').textContent).toContain('rows.csv');
    click('[data-lesson-map-intake-confirm]');
    expect(upload.mock.calls[0][0].currentTarget.files[0]).toBe(file);
    const drop = new Event('drop', { bubbles: true, cancelable: true });
    Object.defineProperty(drop, 'dataTransfer', { value: { files: [file], types: ['Files'] } });
    act(() => { $('[data-lesson-map-upload-dropzone]').dispatchEvent(drop); });
    expect(drop.defaultPrevented).toBe(true);
    click('[data-lesson-map-intake-keep]');
    expect(upload).toHaveBeenCalledOnce();
    expect(seen.inputText).toBe('Unfinished text');
  });

  it('opens the existing source editor with a draft intact and protects Clear', () => {
    const edit = vi.fn();
    const seen = mount({ draft: 'Draft', openSourceView: edit });
    choose('paste');
    click('[data-lesson-map-open-source-editor]');
    expect(edit).toHaveBeenCalledWith({ focus: true });
    click('[data-lesson-map-paste-clear]');
    click('[data-lesson-map-intake-keep]');
    expect(seen.inputText).toBe('Draft');
    click('[data-lesson-map-paste-clear]');
    click('[data-lesson-map-intake-confirm]');
    expect(seen.inputText).toBe('');
    expect(document.activeElement).toBe($('[data-lesson-map-paste-textarea]'));
  });
});
