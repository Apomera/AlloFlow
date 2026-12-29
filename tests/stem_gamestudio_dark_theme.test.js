import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import { loadTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const TOOL_FILE = 'stem_lab/stem_tool_gamestudio.js';
const source = readFileSync(resolve(process.cwd(), TOOL_FILE), 'utf8');

// Split a selector list on its top-level commas: ":is(a,b)" is one selector.
function splitSelectors(list) {
  const out = [''];
  let depth = 0;
  for (const ch of list) {
    if (ch === '(') depth += 1;
    if (ch === ')') depth -= 1;
    if (ch === ',' && depth === 0) out.push('');
    else out[out.length - 1] += ch;
  }
  return out;
}

describe('Game Studio in the dark theme', () => {
  let config;
  let css;
  beforeEach(() => {
    resetStemLab();
    config = loadTool(TOOL_FILE, 'gameStudio');
    css = document.getElementById('allo-gamestudio-dark-css').textContent;
  });

  it('paints its own dark surface instead of sitting on the white card', () => {
    expect(config.themeMode).toBe('native');
  });

  // A new light class with no dark twin would show as a white patch, or as dark ink on a dark panel.
  it('gives every light surface, dark ink and border class in the file a dark twin', () => {
    const classes = new Set(source.match(/(?<![\w:-])(?:bg|text|border|from)-(?:[a-z]+)-\d{2,3}(?![\w/])/g));
    const needsTwin = [...classes].filter((c) => {
      const [, kind, shade] = c.match(/^(bg|text|border|from)-[a-z]+-(\d+)$/);
      if (kind === 'bg') return Number(shade) <= 200;
      if (kind === 'from') return Number(shade) <= 200;
      if (kind === 'text') return Number(shade) >= 500;
      return Number(shade) >= 200 && Number(shade) <= 800;
    });
    expect(needsTwin.length).toBeGreaterThan(80);
    const missing = needsTwin.filter((c) => !new RegExp(`(\\.${c}[{,]|class~="${c}")`).test(css));
    expect(missing).toEqual([]);
    expect(css).toContain('.bg-white{');
  });

  it('gives light hover colors a dark twin too', () => {
    const hovers = [...new Set(source.match(/hover:bg-[a-z]+-(?:50|100|200)(?!\d)/g))];
    expect(hovers.length).toBeGreaterThan(5);
    expect(hovers.filter((c) => !css.includes(`.${c.replace(':', '\\:')}:hover`))).toEqual([]);
  });

  it('only applies in the dark lab, and only on screens', () => {
    expect(css.startsWith('@media screen{')).toBe(true);
    const selectors = css.slice(14, -1).split('\n').flatMap((rule) => splitSelectors(rule.slice(0, rule.indexOf('{'))));
    expect(selectors.length).toBeGreaterThan(150);
    expect(selectors.filter((s) => !s.startsWith('[data-stem-theme="dark"] #allo-game-studio '))).toEqual([]);
  });

  it('names the translator so the string checks can see every call', () => {
    expect(source.match(/[^A-Za-z_$.]T\('stem\./g)).toBeNull();
  });
});
