import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const React = require(resolve('desktop/web-app/node_modules/react'));
const { createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client'));
const { act } = React;
let root, host;
beforeAll(() => {
  window.React = globalThis.React = React;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  loadAlloModule('view_timeline_module.js');
});
afterEach(() => {
  if (root) act(() => root.unmount());
  root = null;
  host?.remove();
  vi.unstubAllGlobals();
});

const firstImage = 'data:image/png;base64,AAAA';
const secondImage = 'data:image/png;base64,BBBB';
function timeline(legacy = false) {
  const readers = [];
  vi.stubGlobal('FileReader', class {
    readAsDataURL() { readers.push(this); }
    abort = vi.fn();
  });
  const change = vi.fn(), addToast = vi.fn();
  const steps = [{ id: 'a', date: '1', event: 'Plant' }, { id: 'b', date: '2', event: 'Water' }];
  host = document.body.appendChild(document.createElement('div'));
  root = createRoot(host);
  function render(rows, props = {}) {
    act(() => root.render(React.createElement(window.AlloModules.TimelineView, {
      generatedContent: { id: 'garden', type: 'timeline', data: legacy ? rows : { items: rows } },
      t: key => key, addToast, handleTimelineChange: change,
      isTeacherMode: true, isEditingTimeline: true, ...props
    })));
  }
  function select(index, file) {
    const input = host.querySelectorAll('[data-timeline-row] input[type=file]')[index];
    Object.defineProperty(input, 'files', { configurable: true, value: [file] });
    act(() => { input.dispatchEvent(new Event('change', { bubbles: true })); });
  }
  function choose(index) {
    select(index, { size: 120, type: 'image/png' });
    const reader = readers.at(-1);
    const { onload, onerror } = reader;
    return {
      reader, fail: () => act(() => { onerror(); }),
      finish: data => act(() => { reader.result = data; onload(); })
    };
  }
  render(steps);
  return { steps, render, select, choose, change, addToast, readers };
}

describe('Timeline pictures stay attached to their own steps', () => {
  it.each([false, true])('uses the current handler and allows unrelated edits (legacy array=%s)', legacy => {
    const f = timeline(legacy);
    const change = vi.fn();
    const a = f.choose(0);
    f.render([f.steps[0], { ...f.steps[1], event: 'Water daily' }], { handleTimelineChange: change });
    a.finish(firstImage);
    expect(f.change).not.toHaveBeenCalled();
    expect(change).toHaveBeenCalledExactlyOnceWith(0, expect.objectContaining({ image: firstImage }));
  });
  it.each(['moved', 'removed', 'edited', 'closed', 'unmounted'])('ignores a read after the target was %s', action => {
    const f = timeline();
    const a = f.choose(0);
    if (action === 'moved') f.render([...f.steps].reverse());
    if (action === 'removed') f.render(f.steps.slice(1));
    if (action === 'edited') f.render([{ ...f.steps[0], image: secondImage }, f.steps[1]]);
    if (action === 'closed') f.render(f.steps, { isEditingTimeline: false });
    if (action === 'unmounted') { act(() => root.unmount()); root = null; }
    a.finish(firstImage);
    expect(f.change).not.toHaveBeenCalled();
  });
  it('keeps the latest selection per step, without cancelling another step', () => {
    const f = timeline();
    const first = f.choose(0), other = f.choose(1), latest = f.choose(0);
    latest.finish(secondImage);
    first.finish(firstImage);
    other.finish(firstImage);
    expect(f.change.mock.calls.map(([row, patch]) => [row, patch.image])).toEqual([[0, secondImage], [1, firstImage]]);
  });
  it('reports a current file read error without reverting to an earlier selection', () => {
    const f = timeline();
    const earlier = f.choose(0), latest = f.choose(0);
    latest.fail();
    earlier.finish(firstImage);
    expect(f.change).not.toHaveBeenCalled();
    expect(f.addToast).toHaveBeenCalledExactlyOnceWith(expect.stringMatching(/read image/i), 'error');
    f.choose(0).finish(secondImage);
    expect(f.change).toHaveBeenCalledExactlyOnceWith(0, expect.objectContaining({ image: secondImage }));
  });

  it.each([
    { type: 'image/png', size: 4 * 1024 * 1024 + 1 },
    { type: 'text/plain', size: 1024 }
  ])('reports an invalid $type selection and cancels the old read', file => {
    const f = timeline();
    const previous = f.choose(0);
    f.select(0, file);
    expect(f.readers).toHaveLength(1);
    expect(previous.reader.abort).toHaveBeenCalledTimes(1);
    previous.finish(firstImage);
    expect(f.change).not.toHaveBeenCalled();
    expect(f.addToast).toHaveBeenCalledExactlyOnceWith(expect.stringMatching(/4 MB/), 'error');
    expect(host.textContent).toMatch(/4 MB/);
  });

  it('recovers from a synchronous file error without marking the row as changed', () => {
    const f = timeline();
    vi.stubGlobal('FileReader', class { readAsDataURL() { throw new Error('Unavailable'); } });
    f.select(0, { type: 'image/jpeg', size: 1024 });
    expect(f.change).not.toHaveBeenCalled();
    expect(f.addToast).toHaveBeenCalledExactlyOnceWith(expect.stringMatching(/read image/i), 'error');
  });
});
