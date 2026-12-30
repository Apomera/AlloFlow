import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

const gate = require('../dev-tools/check_packets_consistency.cjs');

describe('Packets consistency gate & #results-vault-dialog styling (2026-12-18)', () => {
  it('passes with zero errors across all live root packets*.html pages', () => {
    const res = gate.auditRepo(ROOT);
    expect(res.pages).toBeGreaterThanOrEqual(57);
    expect(res.errors).toEqual([]);
  });

  it('flags missing CSP, inline script, inline handler, broken href, eager DI bank, and stale top-menu', () => {
    const groups = gate.loadTopMenuGroups(ROOT);
    const baseHead = '<!doctype html><html><head><meta http-equiv="Content-Security-Policy" content="default-src \'none\'"></head><body>';

    // Missing CSP
    expect(gate.auditHtml('<!doctype html><html><head></head><body></body></html>', 'packets-fake.html', { rootDir: ROOT, groups })
      .some((e) => e.includes('missing <meta http-equiv="Content-Security-Policy">'))).toBe(true);

    // Inline script
    expect(gate.auditHtml(baseHead + '<script>alert(1)</script></body></html>', 'packets-fake.html', { rootDir: ROOT, groups })
      .some((e) => e.includes('inline <script>'))).toBe(true);

    // Inline handler
    expect(gate.auditHtml(baseHead + '<button type="button" onclick="x()">Hi</button></body></html>', 'packets-fake.html', { rootDir: ROOT, groups })
      .some((e) => e.includes('inline event handler'))).toBe(true);

    // Broken href
    expect(gate.auditHtml(baseHead + '<a href="does-not-exist-xyz.html">Bad</a></body></html>', 'packets-fake.html', { rootDir: ROOT, groups })
      .some((e) => e.includes('missing local target'))).toBe(true);

    // Eager DI audio bank on a teach studio page
    expect(gate.auditHtml(baseHead + '<script src="packets_di_audio_bank.js" defer></script></body></html>', 'packets-vocab-teach.html', { rootDir: ROOT, groups })
      .some((e) => e.includes('eager <script src="packets_di_audio_bank.js">'))).toBe(true);

    // Stale static top-menu
    const staleMenu = baseHead
      + '<details class="top-menu"><summary>All tools</summary><nav aria-label="Other Packets tools">'
      + '<div class="top-menu-group" role="group" aria-labelledby="top-menu-g1"><span class="top-menu-label" id="top-menu-g1">Reading &amp; sounds</span><a href="packets-make.html">Phonics &amp; Sounds</a></div>'
      + '</nav></details></body></html>';
    expect(gate.auditHtml(staleMenu, 'packets-make.html', { rootDir: ROOT, groups })
      .some((e) => e.includes('static top-menu'))).toBe(true);

    // Clean synthetic page with canonical menu passes
    const goodMenu = baseHead
      + '<details class="top-menu"><summary>All tools</summary><nav aria-label="Other Packets tools">'
      + gate.renderCanonicalMenuInner(groups, 'packets-make.html', '      ', 0)
      + '</nav></details></body></html>';
    expect(gate.auditHtml(goodMenu, 'packets-make.html', { rootDir: ROOT, groups })).toEqual([]);
  });

  it('styles #results-vault-dialog and ::backdrop with design tokens, focus rings, and forced-colors support', () => {
    const css = read('packets-results.css');
    expect(css).toContain('#results-vault-dialog {');
    expect(css).toContain('#results-vault-dialog::backdrop');
    expect(css).toContain('var(--surface)');
    expect(css).toContain('var(--ink)');
    expect(css).toContain('var(--line-strong)');
    expect(css).toMatch(/#results-vault-input:focus-visible[\s\S]*outline:/);
    expect(css).toMatch(/@media \(forced-colors: active\)[\s\S]*#results-vault-dialog/);
  });

  it('wires check:packets-consistency into package.json and verify.yml packets-gate', () => {
    const pkg = JSON.parse(read('package.json'));
    expect(pkg.scripts['check:packets-consistency']).toBe('node dev-tools/check_packets_consistency.cjs --check');
    expect(pkg.scripts['check:packets-plan']).toContain('check_packets_consistency.cjs --check');
    const wf = read('.github/workflows/verify.yml');
    expect(wf).toContain('node dev-tools/check_packets_consistency.cjs --check');
    expect(wf).toContain('tests/packets_consistency_gate_2026_12_18.test.js');
    expect(wf).toContain('tests/packets_di_audio_lazy_shards_2026_12_18.test.js');
    expect(wf).toContain('tests/packets_teach_core_and_firmup_2026_12_18.test.js');
    expect(wf).toContain('tests/packets_planners_editors_and_chrome_2026_12_18.test.js');
    expect(wf).toContain('tests/packets_22lang_wizard_parity_2026_12_18.test.js');
    expect(wf).toContain('tests/packets_ux_quick_wins_2026_12_18.test.js');
    expect(wf).toContain('tests/packets_studio_shortcuts_and_recipes_2026_12_18.test.js');
  });
});
