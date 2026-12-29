// Every English sentence the tool can say has a key, and the English file says the same thing.
import fs from 'node:fs';
import { describe, expect, it } from 'vitest';

const SRC = fs.readFileSync('stem_lab/stem_tool_echotrainer.js', 'utf8');
const EN = JSON.parse(fs.readFileSync('i18n_src/en/stem/echotrainer.json', 'utf8')).echotrainer;
// __alloT('stem.echotrainer.key', 'English') and __alloFmtT(...), with a plain string as the fallback.
const RX = /\b(?:__alloT|__alloFmtT)\(\s*'stem\.echotrainer\.([A-Za-z0-9_]+)'\s*,\s*('(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*")\s*([,)])/g;
const calls = [...SRC.matchAll(RX)].map((m) => ({ key: m[1], en: (0, eval)(m[2]) }));

describe('words', () => {
  it('goes through __alloT or __alloFmtT everywhere, because the repo checks cannot see a shorter name', () => {
    expect([...new Set([...SRC.matchAll(/([\w$]+)\(\s*['"]stem\.echotrainer\./g)].map((m) => m[1]))].sort()).toEqual(['__alloFmtT', '__alloT']);
  });
  it('finds the calls it is meant to check', () => { expect(calls.length).toBeGreaterThan(500); });
  it('every key used in the source is in the English file, word for word', () => {
    const wrong = calls.filter((c) => EN[c.key] !== c.en).map((c) => [c.key, c.en, EN[c.key]]);
    expect(wrong).toEqual([]);
  });
  it('keys built from an id exist for every id', () => {
    const ids = (name) => { const at = SRC.indexOf('var ' + name + ' = '), list = SRC.slice(at, SRC.indexOf('\n  ];', at)); return [...list.matchAll(/\{ id: '(\w+)'/g)].map((m) => m[1]); };
    ids('ENVIRONMENTS').forEach((id) => ['_name', '_desc'].forEach((s) => expect(EN['env_' + id + s], id + s).toBeTruthy()));
    ids('DIFFICULTY').forEach((id) => ['', '_desc'].forEach((s) => expect(EN['diff_' + id + s], id + s).toBeTruthy()));
    ['school', 'grocery', 'park'].forEach((r) => ['name', 0, 1, 2, 3].forEach((s) => expect(EN['wp_' + r + '_' + s], r + s).toBeTruthy()));
    [0, 1, 2, 3].forEach((n) => ['title', 'text'].forEach((s) => expect(EN['tut_' + n + '_' + s + '_v2']).toBeTruthy()));
    expect(EN.env_custom_name).toBe('Built room');
  });
  it('one key never carries two different sentences', () => {
    const seen = {}; calls.forEach((c) => { if (c.key in seen) expect(c.en, c.key).toBe(seen[c.key]); seen[c.key] = c.en; });
  });

  // The app's shell sets overflow-wrap:anywhere on phones, which cut the headings to "Ech/o" and "Distanc/e".
  it('keeps whole words in the tables students read numbers from', () => {
    const src = fs.readFileSync('stem_lab/stem_tool_echotrainer.js', 'utf8');
    const tables = src.split("h('table', {").slice(1).map((part) => part.slice(0, 220)).filter((part) => /13(px'|,)/.test(part) || part.includes('data-echotrainer-'));
    expect(tables).toHaveLength(5);
    tables.forEach((part) => expect(part).toContain("overflowWrap: 'normal', wordBreak: 'normal'"));
    // The four panels with no scrolling box of their own: the wrapper scrolls, the keyboard can reach it, and the
    // app's phone rule for tables does not turn the table into a second box.
    const wrapped = src.split('etTable(h, h(').slice(1);
    expect(wrapped).toHaveLength(4);
    wrapped.forEach((part) => expect(part.slice(0, 120)).toContain("display: 'table'"));
    expect(src.match(/\}\)\)\), (__alloT\('stem\.echotrainer\.(trace_caption|wave_tbl)'|caption\))/g)).toHaveLength(4); // each box has a name
    expect(src).toMatch(/function etTable\(h, table, label\) \{ return h\('div', \{ role: 'group', tabIndex: 0, 'aria-label': label,/);
  });
});
