// Round 27 regression & accessibility verification tests:
// 1. Seating Chart complete Reading Theme, Dark Mode, High Contrast, Forced Colors & Reduced Motion parity.
// 2. Report Writer complete Reading Theme, Dark Mode, High Contrast & Forced Colors surface parity
//    (while keeping clinical print output untouched and preserving :where(min-height: 24px)).
// 3. Reading Library Forced Colors + @media print overlay hiding.
// 4. Admin Hub, Connected Escape Room, School Rewards, and Student Interaction @media print hiding.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const readRoot = (rel) => fs.readFileSync(path.resolve(ROOT, rel), 'utf8');

describe('Round 27: Seating Chart complete theme, high-contrast & forced-colors parity', () => {
  const src = readRoot('seating_chart_source.jsx');
  const mod = readRoot('seating_chart_module.js');

  it('injects _ensureSeatingChartA11yCss with Reading Themes, Dark Mode, High Contrast, Forced Colors & Reduced Motion', () => {
    expect(src).toContain("st.id = 'allo-seating-chart-a11y-css'");
    expect(src).toContain('@media (forced-colors: active)');
    expect(src).toContain('@media (prefers-reduced-motion: reduce)');
    expect(src).toContain(':is(.theme-dark, html.dark, [data-reading-theme="dark"])');
    expect(src).toContain(':is(.theme-contrast, [data-reading-theme="highContrast"])');
    expect(src).toContain('var(--allo-rt-surface, #faf3e0)');
    expect(mod).toContain('allo-seating-chart-a11y-css');
    expect(mod).toContain('forced-colors: active');
  });
});

describe('Round 27: Report Writer complete theme, high-contrast & forced-colors surface parity', () => {
  const rw = readRoot('report_writer_module.js');

  it('adds screen-only Reading Themes, Dark Mode, High Contrast, and Forced Colors surfaces to #rw-a11y-css', () => {
    expect(rw).toContain('#rw-dialog-surface, [aria-labelledby="rw-close-title"], [aria-labelledby="rw-protected-title"]');
    expect(rw).toContain(':is(.theme-dark, html.dark, [data-reading-theme="dark"]) :is(#rw-dialog-surface');
    expect(rw).toContain(':is(.theme-contrast, [data-reading-theme="highContrast"]) :is(#rw-dialog-surface');
    expect(rw).toContain('var(--allo-rt-surface, #faf3e0)');
    expect(rw).toContain(':where(#rw-dialog-surface button, #rw-dialog-surface input:not([type="hidden"]), #rw-dialog-surface select) { min-height: 24px; }');
  });
});

describe('Round 27: Reading Library Forced Colors & Print + Studio Overlay Print Hygiene', () => {
  it('adds Forced Colors and @media print to Reading Library and hides overlays on print across 4 studios', () => {
    const rl = readRoot('reading_library_module.js');
    expect(rl).toContain("'data-reading-library': 'true'");
    expect(rl).toContain('@media (forced-colors: active){[data-reading-library="true"]');
    expect(rl).toContain('@media print{[data-reading-library="true"]{display:none !important;}}');

    expect(readRoot('admin_hub_source.jsx')).toContain('@media print { [data-admin-hub="true"] { display: none !important; } }');
    expect(readRoot('admin_hub_module.js')).toContain('@media print');

    expect(readRoot('connected_escape_room_source.jsx')).toContain('@media print{.cer-overlay,.cer-modal-backdrop{display:none!important}}');
    expect(readRoot('connected_escape_room_module.js')).toContain('@media print');

    expect(readRoot('school_rewards_source.jsx')).toContain('@media print{.sr-root{display:none !important}}');
    expect(readRoot('school_rewards_module.js')).toContain('@media print');

    expect(readRoot('student_interaction_source.jsx')).toContain('@media print { ${R} { display: none !important; } }');
    expect(readRoot('student_interaction_module.js')).toContain('@media print');
  });
});
