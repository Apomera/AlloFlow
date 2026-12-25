// Round 26 regression & accessibility verification tests:
// 1. Test Prep Hub complete theme parity (Reading Themes, Dark Mode, High Contrast,
//    Forced Colors, prefers-reduced-motion, @media print) + PageDown clicker advance,
//    while preserving native focus indicators (zero outline-none).
// 2. Mind Map / Throughline zero sub-12px pixel-locked fonts, WCAG 2.2 AA 24px icon targets,
//    and @media print overlay hiding.
// 3. Learning Studio @media print overlay hiding across Timeline Studio, Learning Web Explorer,
//    Communications Studio, and Adventure.
// 4. Word Sounds zero remaining no-op amber/emerald hovers + reduced-motion scale guards.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const readRoot = (rel) => fs.readFileSync(path.resolve(ROOT, rel), 'utf8');

describe('Round 26: Test Prep Hub full theme parity, print hygiene & clicker ergonomics', () => {
  const src = readRoot('test_prep_hub_source.jsx');
  const mod = readRoot('test_prep_hub_module.js');

  it('adds Reading Themes, Dark Mode, High Contrast, Forced Colors, Reduced Motion, and Print CSS without outline-none', () => {
    expect(src).toContain('data-test-prep-hub="true"');
    expect(src).toContain('no-print print:hidden fixed inset-0');
    expect(src).toContain('@media (forced-colors: active)');
    expect(src).toContain('@media (prefers-reduced-motion: reduce)');
    expect(src).toContain('@media print');
    expect(src).toContain('[data-test-prep-hub="true"] { display: none !important; }');
    expect(src).toContain(':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-test-prep-hub="true"] [role="dialog"]');
    expect(src).toContain(':is(.theme-contrast, [data-reading-theme="highContrast"]) [data-test-prep-hub="true"] [role="dialog"]');
    expect(src).toContain('[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-test-prep-hub="true"] [role="dialog"]');
    expect(src).not.toContain('outline-none');

    expect(mod).toContain('data-test-prep-hub');
    expect(mod).toContain('forced-colors: active');
    expect(mod).toContain('theme-contrast');
  });

  it('supports wireless-clicker PageDown advance in practice & simulation modes', () => {
    expect(src).toContain("if (key === 'PageDown' && !event.shiftKey)");
    expect(mod).toContain('PageDown');
  });
});

describe('Round 26: Mind Map / Throughline rem-scaled unit cards & print hygiene', () => {
  const mm = readRoot('mind_map_module.js');

  it('replaces all 11 pixel-locked unit-path font sizes with rem >= 0.75rem and adds 24px icon targets + @media print', () => {
    const unitCssStart = mm.indexOf("st.id = 'allo-unit-path-theme-css'");
    const unitCssEnd = mm.indexOf('document.head.appendChild(st);', unitCssStart);
    expect(unitCssStart).toBeGreaterThan(0);
    const unitCss = mm.slice(unitCssStart, unitCssEnd);
    expect(unitCss.match(/font-size\s*:\s*\d+(?:\.\d+)?px/gi) || []).toEqual([]);
    expect(unitCss).toContain('font-size: 0.75rem');
    expect(unitCss).toContain('font-size: 0.875rem');
    expect(unitCss).toContain('font-size: 0.8125rem');
    expect(unitCss).toContain('.up-icon-btn { min-width: 24px; min-height: 24px; display: inline-flex; align-items: center; justify-content: center;');
    expect(mm).toContain("'@media print { ' + mmScopes.join(', ') + ' { display: none !important; } }'");
  });
});

describe('Round 26: Learning Studio @media print overlay hiding', () => {
  it('hides Timeline Studio, Learning Web Explorer, Communications Studio, and Adventure overlays on print', () => {
    expect(readRoot('timeline_studio_module.js')).toContain("'@media print { ' + SC + ' { display: none !important; } }'");
    expect(readRoot('learning_web_explorer_module.js')).toContain("'@media print { ' + SC + ' { display: none !important; } }'");
    expect(readRoot('communications_studio_source.jsx')).toContain('@media print{[data-communications-studio="true"]{display:none !important;}}');
    expect(readRoot('communications_studio_module.js')).toContain('@media print');
    expect(readRoot('adventure_source.jsx')).toContain("'@media print { ' + ALL + ' { display: none !important; } }'");
    expect(readRoot('adventure_module.js')).toContain('@media print');
  });
});

describe('Round 26: Word Sounds final no-op hovers & reduced-motion scale guards', () => {
  const ws = readRoot('word_sounds_module.js');

  it('eliminates all 4 remaining amber/emerald no-op hovers and guards hover/active scale under reduced motion', () => {
    expect(ws).not.toContain('bg-amber-700 hover:bg-amber-700');
    expect(ws).not.toContain('bg-emerald-700 hover:bg-emerald-700');
    expect(ws).toContain('bg-amber-700 hover:bg-amber-800 active:scale-90 motion-reduce:active:scale-100 motion-reduce:transition-none');
    expect(ws).toContain('bg-emerald-700 hover:bg-emerald-800 text-white hover:scale-105 motion-reduce:hover:scale-100');
  });
});
