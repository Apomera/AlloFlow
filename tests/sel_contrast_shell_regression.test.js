// SEL Hub — two contrast regressions the existing gates structurally could not see.
//
// Context. `SelHub.renderTool` pins every tool to a dark shell
// (sel_hub_module.js, `needsDarkShell`), so a tool's theme remap helper is
// always in its dark/high-contrast branch. Any colour that does NOT go through
// that helper stays at its light-mode value on a dark surface.
//
// (1) crisiscompanion — `SLATE_TEXT` (#1e293b) was read raw at ~69 call sites
//     while the card backgrounds around it went through `_ccC('#fff')`, which
//     maps to #1e293b in dark. Slate-800 text on a slate-800 card measured
//     1.00:1 — invisible — including the content-warning gate of the
//     suicide-prevention module. Ten backgrounds were also unwrapped.
//
//     Why sel_theme_reactivity.test.js missed it: that suite's static invariant
//     does `src.slice(src.indexOf(': hex); };'))`, i.e. it only scans AFTER the
//     `_xxC` helper definition. crisiscompanion draws its UI in module-scope
//     helper functions ABOVE that point (51% of the file), and all ten leaks sat
//     in that prefix. Its SURFACE_HEXES list also omits plain '#fff', which was
//     eight of the ten. This suite scans the WHOLE file and includes white.
//
// (2) sel_standards_alignment `tagStyle()` rendered tag text at full hue on a
//     `hue + '22'` tint of the same hue: #6366f1 ("CASEL") = 2.84:1 in 32 tools,
//     #a78bfa = 4.32:1 in 18. That single function produced 138 of the 287 AA
//     failures measured across the hub. The contrast here is COMPUTED, not
//     asserted against a hex, so a future palette edit that picks a low-contrast
//     ink fails this test rather than passing it silently.

import { describe, it, expect } from 'vitest';
import * as acorn from 'acorn';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';

const ROOT = process.cwd();
const read = (p) => readFileSync(resolve(ROOT, p), 'utf8');
const esc = (s) => s.replace(/[-.*+?^${}()|[\]\\]/g, '\\$&');
const Q = String.fromCharCode(39);

// Light surface hexes, INCLUDING plain white (the omission that hid 8 of the 10).
const LIGHT_SURFACES = [
  '#f0fdf4', '#ecfdf5', '#d1fae5', '#dcfce7', '#eff6ff', '#dbeafe', '#e0e7ff',
  '#fef3c7', '#fffbeb', '#fef9c3', '#fff8f0', '#fef2f2', '#fee2e2', '#faf5ff',
  '#f5f3ff', '#ede9fe', '#f8fafc', '#f1f5f9', '#fafafa', '#fff', '#ffffff',
];

// Light-base SEL tools that carry a per-tool remap helper.
const REMAPPED = [
  ['growthmindset', '_gmC'], ['friendship', '_frC'], ['compassion', '_coC'],
  ['voicedetective', '_vdC'], ['peersupport', '_peC'], ['transitions', '_trC'],
  ['sociallab', '_slC'], ['execfunction', '_efC'], ['digitalwellbeing', '_dwC'],
  ['upstander', '_upC'], ['crisiscompanion', '_ccC'],
];

describe('SEL Hub · light backgrounds route through the tool theme remap (WHOLE file)', () => {
  it.each(REMAPPED)('sel_tool_%s.js has no unwrapped light background', (id, helper) => {
    const src = read(`sel_hub/sel_tool_${id}.js`);
    const leaks = [];
    for (const hex of LIGHT_SURFACES) {
      const re = new RegExp(`background: ?(?!${esc(helper)}\\()${Q}${esc(hex)}${Q}`, 'g');
      const m = src.match(re);
      if (m) leaks.push(`${hex} x${m.length}`);
    }
    expect(
      leaks,
      `${id}: light background(s) not routed through ${helper}() — these render at their light value on the forced dark shell: ${leaks.join(', ')}`,
    ).toEqual([]);
  });

  // Guards the scan itself. If this ever passes, the regex above has gone blind
  // and every "0 leaks" result above is meaningless.
  it('the scan actually detects a known-bad sample (calibration)', () => {
    const knownBad = `h('div', { style: { background: '#fff', color: SLATE_TEXT } })`;
    const re = new RegExp(`background: ?(?!_ccC\\()${Q}${esc('#fff')}${Q}`, 'g');
    expect(knownBad.match(re)).toHaveLength(1);
    const fixed = `h('div', { style: { background: _ccC('#fff'), color: SLATE_TEXT } })`;
    expect(fixed.match(re)).toBeNull();
  });
});

describe('SEL Hub · crisiscompanion slate constants follow the theme', () => {
  const src = read('sel_hub/sel_tool_crisiscompanion.js');

  it.each(['SLATE_TEXT', 'SLATE_MID', 'SLATE_BG'])(
    '%s is refreshed per render, not left at its light-mode literal',
    (name) => {
      // module-scope declaration still exists (the light default)
      expect(src).toMatch(new RegExp(`var\\s+${name}\\s*=`));
      // ...and is reassigned inside render(), either straight off the theme flags
      // (foregrounds, which have no map entry) or through _ccC (surfaces, which do)
      const re = new RegExp(`^\\s*${name}\\s*=\\s*(_ccCHC \\?|_ccC\\()`, 'm');
      expect(
        re.test(src),
        `${name} must be reassigned inside render() from _ccCHC/_ccCDark or via _ccC(), otherwise it keeps its light-mode value on the dark shell`,
      ).toBe(true);
    },
  );

  it('the reassignment happens before the content-warning gate renders', () => {
    const assignAt = src.search(/^\s*SLATE_TEXT\s*=\s*_ccCHC \?/m);
    const gateAt = src.indexOf('CONTENT WARNING GATE');
    expect(assignAt).toBeGreaterThan(-1);
    expect(gateAt).toBeGreaterThan(-1);
    expect(assignAt).toBeLessThan(gateAt);
  });
});

describe('SEL Hub · standards alignment tag text meets AA on its own tint', () => {
  const src = read('sel_hub/sel_standards_alignment.js');

  const parse = (hex) => {
    let h = hex.replace('#', '');
    if (h.length === 3) h = h.split('').map((c) => c + c).join('');
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  };
  const lum = (rgb) => {
    const v = rgb.map((c) => {
      const s = c / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
  };
  const ratio = (a, b) => {
    const [l1, l2] = [lum(a), lum(b)];
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  };
  // tagStyle does `background: color + '22'`; the panel behind it is #1e293b.
  const PANEL = parse('#1e293b');
  const ALPHA = 0x22 / 255;
  const composite = (hue) => {
    const t = parse(hue);
    return t.map((c, i) => c * ALPHA + PANEL[i] * (1 - ALPHA));
  };

  it('tagStyle uses a TAG_INK lookup rather than the raw hue', () => {
    expect(src).toMatch(/var TAG_INK = \{/);
    expect(src).toMatch(/color: TAG_INK\[color\] \|\| color/);
  });

  it('every TAG_INK entry clears 4.5:1 on its own tinted background', () => {
    const block = src.slice(src.indexOf('var TAG_INK = {'), src.indexOf('function tagStyle'));
    const entries = [...block.matchAll(/'(#[0-9a-f]{6})':\s*'(#[0-9a-f]{6})'/gi)];
    expect(entries.length).toBeGreaterThanOrEqual(3);
    const failures = entries
      .map(([, hue, ink]) => ({ hue, ink, r: ratio(parse(ink), composite(hue)) }))
      .filter((e) => e.r < 4.5);
    expect(
      failures,
      `TAG_INK entries below AA: ${failures.map((f) => `${f.hue}->${f.ink} ${f.r.toFixed(2)}:1`).join(', ')}`,
    ).toEqual([]);
  });

  it('the raw hues it replaced really were below AA (calibration)', () => {
    // If these ever pass, the composite model is wrong and the test above is vacuous.
    expect(ratio(parse('#6366f1'), composite('#6366f1'))).toBeLessThan(4.5);
    expect(ratio(parse('#a78bfa'), composite('#a78bfa'))).toBeLessThan(4.5);
  });

  it('every tag call site passes a hue that TAG_INK covers', () => {
    const used = [...src.matchAll(/tagStyle\('(#[0-9a-f]{6})'\)/gi)].map((m) => m[1].toLowerCase());
    const block = src.slice(src.indexOf('var TAG_INK = {'), src.indexOf('function tagStyle'));
    const covered = [...block.matchAll(/'(#[0-9a-f]{6})':/gi)].map((m) => m[1].toLowerCase());
    const uncovered = [...new Set(used)].filter((h) => !covered.includes(h));
    expect(
      uncovered,
      `tagStyle() called with hue(s) absent from TAG_INK, so they fall back to the failing raw hue: ${uncovered.join(', ')}`,
    ).toEqual([]);
  });
});

describe('SEL Hub · a theme helper is never called above its own definition', () => {
  // These helpers are declared inside render(ctx) because they need the theme,
  // but the colour data they remap usually lives in a module-scope array ABOVE
  // that point. Routing one of those data literals through the helper looks
  // right and parses fine, yet throws ReferenceError the moment the file loads
  // and the tool drops silently out of the registry. Hit twice while routing
  // accents; check_sel_render notices only as "71 tools" quietly becoming 70.
  const NAME = /^_\w*?(?:Fg|Bg|Bd|Ink|C)$/;
  const files = readdirSync(resolve(ROOT, 'sel_hub')).filter((f) => /^sel_tool_.*\.js$/.test(f));
  const isFunction = (n) => !!n && /^(?:Function|ArrowFunction)/.test(n.type);
  // `props._x || function` counts too: a component's own copy, handed down by
  // its parent, is a definition for the code inside that component only.
  const isHelperInit = (n) => isFunction(n) || (!!n && n.type === 'LogicalExpression' && isFunction(n.right));

  const scan = (source) => {
    const ast = acorn.parse(source, { ecmaVersion: 2022, locations: true });
    const helpers = new Set();
    const calls = [];
    (function walk(node, scopes) {
      if (!node || typeof node.type !== 'string') return;
      if (node.type === 'Program' || isFunction(node)) {
        const scope = { defs: new Map(), params: new Set((node.params || []).map((p) => p.name).filter(Boolean)) };
        scopes = [scope, ...scopes];
      }
      if (node.type === 'VariableDeclarator' && NAME.test(node.id.name || '') && isHelperInit(node.init)) {
        helpers.add(node.id.name);
        const defs = scopes[0].defs;
        if (!defs.has(node.id.name)) defs.set(node.id.name, node);
      }
      if (node.type === 'CallExpression' && node.callee.type === 'Identifier' && NAME.test(node.callee.name)) calls.push({ node, scopes });
      for (const key of Object.keys(node)) {
        if (key === 'loc') continue;
        const value = node[key];
        if (Array.isArray(value)) value.forEach((child) => walk(child, scopes));
        else if (value && typeof value.type === 'string') walk(value, scopes);
      }
    })(ast, []);

    const bad = [];
    const reported = new Set();
    for (const { node, scopes } of calls) {
      const name = node.callee.name;
      if (!helpers.has(name) || reported.has(name)) continue;
      const home = scopes.find((s) => s.defs.has(name) || s.params.has(name));
      if (home && home.params.has(name)) continue;
      const def = home && home.defs.get(name);
      if (def && def.start < node.start) continue;
      reported.add(name);
      bad.push(`${name} called at line ${node.loc.start.line}, ${def ? 'defined at line ' + def.loc.start.line : 'never defined in that scope'}`);
    }
    return bad;
  };

  it.each(files)('%s', (f) => {
    const bad = scan(readFileSync(resolve(ROOT, 'sel_hub', f), 'utf8'));
    expect(bad, `${f}: theme helper used before it exists, so the module throws at load:\n  ${bad.join('\n  ')}`).toEqual([]);
  });

  it('the scan detects a known-bad shape (calibration)', () => {
    const sample = "var DATA = [{ color: _xxFg('#fff') }];\nvar _xxFg = function (h) { return h; };";
    expect(scan(sample)).toEqual(['_xxFg called at line 1, defined at line 2']);
    // A component's own copy does not excuse a module-level call above the helper.
    const shadowed = "var DATA = [_xxFg('#fff')];\nfunction Card(props) { var _xxFg = props._xxFg || function (c) { return c; }; return _xxFg('#000'); }\nvar _xxFg = function (h) { return h; };\n";
    expect(scan(shadowed)).toEqual(['_xxFg called at line 1, defined at line 3']);
    // The same copy, used only inside the component, is fine.
    expect(scan("function Card(props) { var _xxFg = props._xxFg || function (c) { return c; }; return _xxFg('#000'); }\n")).toEqual([]);
  });
});
