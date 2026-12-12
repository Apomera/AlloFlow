import { it, expect, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { transformSync } = require('@babel/core');
const source = readFileSync('AlloFlowANTI.txt', 'utf8');
const between = (a, b) => {
  const start = source.indexOf(a);
  const end = source.indexOf(b, start);
  expect(start).toBeGreaterThan(-1);
  expect(end).toBeGreaterThan(start);
  return source.slice(start, end);
};

it('triggers the current loaders on open and leaves functional closes alone', () => {
  const code = between('function useLazyOpenSetter(', 'function renderGatedView(');
  const win = {};
  const hook = new Function('window', 'React', code + 'return useLazyOpenSetter;')(win, { useCallback: fn => fn });
  const declarations = [...source.matchAll(/const (\w+) = useLazyOpenSetter\((\w+), ([^;]+)\);/g)];
  expect(declarations).toHaveLength(10);
  for (const [, name, raw, args] of declarations) {
    let state = false;
    const index = vi.fn();
    const set = new Function('useLazyOpenSetter', raw, 'ensureReadingLibraryIndex',
      'return useLazyOpenSetter(' + raw + ', ' + args + ');')(hook,
      value => { state = typeof value === 'function' ? value(state) : value; }, index);
    const keys = [...args.matchAll(/'(__allo\w+)'/g)].map(m => m[1]);
    const loaders = keys.filter(k => !k.endsWith('Requested'));
    for (const key of loaders) win[key] = vi.fn();
    if (loaders.length > 1) win[loaders[0]].mockImplementationOnce(() => { throw Error('unavailable'); });
    set(false);
    set(prev => prev);
    for (const key of loaders) expect(win[key]).not.toHaveBeenCalled();
    set(true);
    expect(state).toBe(true);
    set(prev => !prev);
    expect(state).toBe(false);
    set(prev => !prev);
    for (const key of loaders) expect(win[key]).toHaveBeenCalledTimes(2);
    for (const key of keys.filter(k => k.endsWith('Requested'))) expect(win[key]).toBe(true);
    expect(index).toHaveBeenCalledTimes(name === 'setIsReadingLibraryOpen' ? 2 : 0);
  }
});

it('forwards props and preserves the special loading and close options', () => {
  const wrappers = [...source.matchAll(/function (\w+)\(props\) \{\s*return renderGatedView\(props, [^;]+;\s*\}/g)];
  expect(wrappers).toHaveLength(13);
  const helper = between('function renderGatedView(', 'const CDNModuleGate =');
  const React = require('../desktop/web-app/node_modules/react');
  for (const [wrapper, name] of wrappers) {
    const code = transformSync(helper + wrapper, {
      plugins: ['@babel/plugin-transform-react-jsx'], babelrc: false, configFile: false,
    }).code;
    const render = new Function('React', 'CDNModuleGate', code + '\nreturn ' + name)(React, () => null);
    const props = { t: vi.fn(), onClose: vi.fn(), item: {} };
    const gate = render(props);
    expect(gate.props.moduleKey.split('.').pop()).toBe(name);
    expect(gate.props.t).toBe(props.t);
    expect(gate.props.children(() => null).props).toEqual(props);
    if (name === 'SharedAssignmentActivityPanel') {
      expect(gate.props.loaderName).toBe('__alloLazySharedActivity');
      expect(gate.props.size).toBe('inline');
    }
    if (name === 'VideoLibraryOverlay') expect(gate.props.onClose).toBe(props.onClose);
  }
});

it('publishes icons before paint and refreshes stale references on mount', () => {
  const code = between('function registerAlloIcons()', 'React.useEffect(registerAlloIcons, []);');
  const names = [...new Set(code.match(/\b[A-Z]\w*\b/g))].filter(name => !['React', 'ReactDOM', 'Object'].includes(name));
  const win = {};
  const icons = names.map(name => ({ name }));
  const refresh = new Function('window', 'React', 'ReactDOM', ...names, code + 'return registerAlloIcons;')(win, {}, {}, ...icons);
  expect(win.AlloIcons.Filter).toBe(win.Filter);
  const filter = win.Filter;
  expect(filter).toBeTruthy();
  win.AlloIcons = {};
  refresh();
  expect(win.AlloIcons.Filter).toBe(filter);
});
