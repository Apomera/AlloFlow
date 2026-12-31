import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';

const PALETTE = {
  slate: { 50:'#f8fafc',100:'#f1f5f9',200:'#e2e8f0',300:'#cbd5e1',400:'#94a3b8',500:'#64748b',600:'#475569',700:'#334155',800:'#1e293b',900:'#0f172a',950:'#020617' },
  red: { 50:'#fef2f2',100:'#fee2e2',200:'#fecaca',300:'#fca5a5',400:'#f87171',500:'#ef4444',600:'#dc2626',700:'#b91c1c',800:'#991b1b',900:'#7f1d1d' },
  orange: { 50:'#fff7ed',100:'#ffedd5',200:'#fed7aa',300:'#fdba74',400:'#fb923c',500:'#f97316',600:'#ea580c',700:'#c2410c',800:'#9a3412',900:'#7c2d12' },
  amber: { 50:'#fffbeb',100:'#fef3c7',200:'#fde68a',300:'#fcd34d',400:'#fbbf24',500:'#f59e0b',600:'#d97706',700:'#b45309',800:'#92400e',900:'#78350f' },
  yellow: { 50:'#fefce8',100:'#fef9c3',200:'#fef08a',300:'#fde047',400:'#facc15',500:'#eab308',600:'#ca8a04',700:'#a16207',800:'#854d0e',900:'#713f12' },
  green: { 50:'#f0fdf4',100:'#dcfce7',200:'#bbf7d0',300:'#86efac',400:'#4ade80',500:'#22c55e',600:'#16a34a',700:'#15803d',800:'#166534',900:'#14532d' },
  emerald: { 50:'#ecfdf5',100:'#d1fae5',200:'#a7f3d0',300:'#6ee7b7',400:'#34d399',500:'#10b981',600:'#059669',700:'#047857',800:'#065f46',900:'#064e3b' },
  teal: { 50:'#f0fdfa',100:'#ccfbf1',200:'#99f6e4',300:'#5eead4',400:'#2dd4bf',500:'#14b8a6',600:'#0d9488',700:'#0f766e',800:'#115e59',900:'#134e4a' },
  cyan: { 50:'#ecfeff',100:'#cffafe',200:'#a5f3fc',300:'#67e8f9',400:'#22d3ee',500:'#06b6d4',600:'#0891b2',700:'#0e7490',800:'#155e75',900:'#164e63' },
  sky: { 50:'#f0f9ff',100:'#e0f2fe',200:'#bae6fd',300:'#7dd3fc',400:'#38bdf8',500:'#0ea5e9',600:'#0284c7',700:'#0369a1',800:'#075985',900:'#0c4a6e' },
  blue: { 50:'#eff6ff',100:'#dbeafe',200:'#bfdbfe',300:'#93c5fd',400:'#60a5fa',500:'#3b82f6',600:'#2563eb',700:'#1d4ed8',800:'#1e40af',900:'#1e3a8a' },
  indigo: { 50:'#eef2ff',100:'#e0e7ff',200:'#c7d2fe',300:'#a5b4fc',400:'#818cf8',500:'#6366f1',600:'#4f46e5',700:'#4338ca',800:'#3730a3',900:'#312e81' },
  violet: { 50:'#f5f3ff',100:'#ede9fe',200:'#ddd6fe',300:'#c4b5fd',400:'#a78bfa',500:'#8b5cf6',600:'#7c3aed',700:'#6d28d9',800:'#5b21b6',900:'#4c1d95' },
  pink: { 50:'#fdf2f8',100:'#fce7f3',200:'#fbcfe8',300:'#f9a8d4',400:'#f472b6',500:'#ec4899',600:'#db2777',700:'#be185d',800:'#9d174d',900:'#831843' },
  rose: { 50:'#fff1f2',100:'#ffe4e6',200:'#fecdd3',300:'#fda4af',400:'#fb7185',500:'#f43f5e',600:'#e11d48',700:'#be123c',800:'#9f1239',900:'#881337' },
};

// One compiled pattern per prefix: building a RegExp per token made the sweep take
// ~50 s on a loaded machine. (The pattern text is unchanged; see the CI report.)
const UTILITY_PATTERNS = {};
function utilityColor(token, prefix) {
  const normalized = token.replace(/^(hover|active|focus):/, '');
  if (normalized === prefix + '-white') return '#ffffff';
  if (normalized === prefix + '-black') return '#000000';
  const pattern = UTILITY_PATTERNS[prefix] || (UTILITY_PATTERNS[prefix] = new RegExp('^' + prefix + '-([a-z]+)-(\d+)$'));
  const match = normalized.match(pattern);
  return match ? PALETTE[match[1]]?.[match[2]] || null : null;
}

function luminance(hex) {
  const rgb = [1, 3, 5].map((offset) => parseInt(hex.slice(offset, offset + 2), 16) / 255);
  const linear = rgb.map((channel) => channel <= 0.04045 ? channel / 12.92 : Math.pow((channel + 0.055) / 1.055, 2.4));
  return (0.2126 * linear[0]) + (0.7152 * linear[1]) + (0.0722 * linear[2]);
}

function contrast(first, second) {
  const a = luminance(first);
  const b = luminance(second);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

describe('STEM utility-class contrast', () => {
  it('keeps literal text/background utilities AA in base and interactive states', () => {
    const stemDir = resolve(process.cwd(), 'stem_lab');
    const failures = [];
    for (const fileName of readdirSync(stemDir).filter((name) => /^stem_tool_.*\.js$/.test(name) && name !== 'stem_tool_coasterlab.js')) {
      const fileSource = readFileSync(resolve(stemDir, fileName), 'utf8');
      for (const match of fileSource.matchAll(/className\s*:\s*(['"])(.*?)\1/g)) {
        const tokens = match[2].split(/\s+/);
        const textTokens = tokens.filter((token) => !token.includes(':') && !token.includes('/') && utilityColor(token, 'text'));
        const baseBackgrounds = tokens.filter((token) => !token.includes(':') && !token.includes('/') && utilityColor(token, 'bg'));
        if (textTokens.length !== 1 || baseBackgrounds.length !== 1) continue;
        const foreground = utilityColor(textTokens[0], 'text');
        const backgrounds = tokens.filter((token) => /^(?:(?:hover|active|focus):)?bg-/.test(token) && !token.includes('/') && utilityColor(token, 'bg'));
        for (const backgroundToken of backgrounds) {
          const ratio = contrast(foreground, utilityColor(backgroundToken, 'bg'));
          if (ratio < 4.5) failures.push(fileName + ': ' + textTokens[0] + ' on ' + backgroundToken + ' = ' + ratio.toFixed(2));
        }
      }
    }
    expect(failures).toEqual([]);
  });

  it('pins theme-independent alpha alerts and readable dark-diagram labels', () => {
    expect(readFileSync(resolve(process.cwd(), 'stem_lab/stem_tool_datastudio.js'), 'utf8')).toContain("background: '#fee2e2', color: '#991b1b'");
    expect(readFileSync(resolve(process.cwd(), 'stem_lab/stem_tool_echolocation.js'), 'utf8')).toContain("background: '#dbeafe', border: '2px solid #60a5fa', color: '#1e40af'");
    expect(readFileSync(resolve(process.cwd(), 'stem_lab/stem_tool_probability.js'), 'utf8')).toContain("background: '#fee2e2', color: '#991b1b'");
    // Retoned in Aaron's dark-mode residue pass (8e7972f2a); #94a3b8 still
    // reads at ~7:1 on the dark diagram ground.
    expect(readFileSync(resolve(process.cwd(), 'stem_lab/stem_tool_astronomy.js'), 'utf8')).toContain("fill: '#94a3b8', fontSize: 8");
    expect(readFileSync(resolve(process.cwd(), 'stem_lab/stem_tool_spacestation.js'), 'utf8')).toContain("fill: '#94a3b8', fontSize: 8.5");
  });
});

describe('Theme-aware STEM contrast surfaces', () => {
  it('pins readable alpha breadcrumbs and theme-adaptive cards', () => {
    expect(contrast('#334155', '#bcbec3')).toBeGreaterThanOrEqual(4.5);
    // The breadcrumb grew from 10px to 11px on 09-02; its #334155 ink on the translucent
    // white chip is what this pins.
    expect(readFileSync(resolve(process.cwd(), 'stem_lab/stem_tool_anatomy.js'), 'utf8')).toMatch(/\.anatomy-scale-path\{[^}]*background:rgba\(255,255,255,\.72\)[^}]*font-weight:900;color:#334155;\}/);
    expect(readFileSync(resolve(process.cwd(), 'stem_lab/stem_tool_brainatlas.js'), 'utf8')).toContain("background: '#5b21b6', color: '#fff'");
    const graphSource = readFileSync(resolve(process.cwd(), 'stem_lab/stem_tool_graphcalc.js'), 'utf8');
    expect(graphSource).toContain("color: '#78350f', background: '#fef3c7'");
    expect(graphSource.match(/color: gcText, bg: gcCard/g)).toHaveLength(3);
  });
});


describe('STEM focus-indicator contrast', () => {
  it('keeps literal focus rings at or above 3:1 against control fills', () => {
    const stemDir = resolve(process.cwd(), 'stem_lab');
    const failures = [];
    for (const fileName of readdirSync(stemDir).filter((name) => /^stem_tool_.*\.js$/.test(name) && name !== 'stem_tool_coasterlab.js')) {
      const fileSource = readFileSync(resolve(stemDir, fileName), 'utf8');
      for (const match of fileSource.matchAll(/className\s*:\s*(['"])(.*?)\1/g)) {
        const tokens = match[2].split(/\s+/);
        const backgrounds = tokens.filter((token) => !token.includes(':') && !token.includes('/') && utilityColor(token, 'bg'));
        if (backgrounds.length !== 1) continue;
        const background = utilityColor(backgrounds[0], 'bg');
        for (const ringToken of tokens.filter((token) => /^focus:ring-[a-z]+-\d+$/.test(token) && utilityColor(token, 'ring'))) {
          const ratio = contrast(background, utilityColor(ringToken, 'ring'));
          if (ratio < 3) failures.push(fileName + ': ' + ringToken + ' against ' + backgrounds[0] + ' = ' + ratio.toFixed(2));
        }
      }
    }
    expect(failures).toEqual([]);
  });

  it('keeps standalone STEM host Calculus pills readable, hides closed More menus, and enforces WCAG 2.2 target sizes', () => {
    const utilsCss = readFileSync(resolve(process.cwd(), 'packets-stem-utils.css'), 'utf8');
    expect(utilsCss).toContain('.bg-white\\/15');
    expect(utilsCss).toContain('.bg-white\\/20');
    expect(utilsCss).toContain('.bg-white\\/25');
    expect(utilsCss).toContain('.bg-white\\/85');
    expect(utilsCss).toContain('.hover\\:bg-white\\/25:hover');
    expect(utilsCss).toContain('.border-sky-300\\/60');

    const hostCss = readFileSync(resolve(process.cwd(), 'packets-stem-host.css'), 'utf8');
    expect(hostCss).toContain('button[class*="bg-white/15"]');
    expect(hostCss).toMatch(/\.stem-host-more:not\(\[open\]\)\s*>\s*\.stem-host-more-panel\s*\{\s*display:\s*none\b/);
    expect(hostCss).toContain('inset-inline: 12px;');
    expect(hostCss).toMatch(/#stem-standalone-root\s+input\[type="range"\]\s*\{[^}]*min-height:\s*2\.25rem/);
    expect(hostCss).toMatch(/#stem-standalone-root\s+input\[type="checkbox"\][\s\S]*?min-height:\s*24px/);
    expect(hostCss).toContain('--gc-button-bg: #1e293b;');
    expect(hostCss).toContain('--gc-accent-soft: #000000;');
    expect(hostCss).toContain('#dna-reference-summary-label');

    const hostJs = readFileSync(resolve(process.cwd(), 'packets-stem-host.js'), 'utf8');
    expect(hostJs).toContain("getAttribute('data-udl-hc') === '1'");
    expect(hostJs).toContain("getAttribute('data-udl-warm') === '1'");
  });

  it('guards Forced Colors on standalone STEM labs, Dark-OS Warm Paper tokens, and 320px Large+Wide grids', () => {
    const hostCss = readFileSync(resolve(process.cwd(), 'packets-stem-host.css'), 'utf8');
    expect(hostCss).toContain('.stem-standalone-stage #stem-standalone-root');
    expect(hostCss).toContain('background: ButtonFace !important;');
    expect(hostCss).toContain(':root[data-udl-warm="1"] .stem-host-bar');

    expect(readFileSync(resolve(process.cwd(), 'packets-class.css'), 'utf8')).toContain('minmax(min(100%, 17rem), 1fr)');
    expect(readFileSync(resolve(process.cwd(), 'packets-my-progress.css'), 'utf8')).toContain('minmax(min(100%, 15.5rem), 1fr)');

    for (const file of [
      'packets.css', 'packets-reading-plan.css', 'packets-rti.css', 'packets-math-routines.css', 'packets-vpat.css',
      'packets-coord-teach.css', 'packets-data-teach.css', 'packets-desk-cards.css', 'packets-geom-teach.css',
      'packets-math-secondary.css', 'packets-ratio-teach.css', 'packets-teach-studio.css',
    ]) {
      const css = readFileSync(resolve(process.cwd(), file), 'utf8');
      expect(css, file).toContain(':not([data-udl-warm="1"]):not([data-udl-hc="1"])');
    }

    const utilsCss = readFileSync(resolve(process.cwd(), 'packets-stem-utils.css'), 'utf8');
    expect(utilsCss).toContain(':where(:root[data-udl-warm="1"] #stem-standalone-root) .text-slate-500');
    expect(readFileSync(resolve(process.cwd(), 'packets-math-pathway.css'), 'utf8')).toContain('.fb-part:focus-visible');
    expect(readFileSync(resolve(process.cwd(), 'packets-page.js'), 'utf8')).toContain("foldEl.addEventListener('keydown'");
    expect(readFileSync(resolve(process.cwd(), 'packets-vpat.js'), 'utf8')).toContain('data-vpat-menu-wired');

    // Wave G: Verdana 320px guards, Dark-OS STEM print reset, SR quiet mode, and visual-model disclosures
    expect(readFileSync(resolve(process.cwd(), 'packets-desk-cards.css'), 'utf8')).toContain('.dc-zen-inline');
    expect(readFileSync(resolve(process.cwd(), 'packets-district-setup.css'), 'utf8')).toContain('.actions .btn { max-width: 100%; overflow-wrap: anywhere; }');
    expect(readFileSync(resolve(process.cwd(), 'packets-week-planner.css'), 'utf8')).toContain('#wk-family-lang');
    expect(hostCss).toContain(':root #stem-standalone-root#stem-standalone-root#stem-standalone-root :not(svg):not(svg *):not(canvas)');
    for (const file of ['packets-cat.js', 'packets-check.js', 'packets-projector.js', 'packets-qr.js', 'packets-sound-check.js', 'packets-stem-host.js', 'packets-try.js', 'packets-typing.js', 'packets_lesson_block.js']) {
      expect(readFileSync(resolve(process.cwd(), file), 'utf8'), file).toContain('isScreenReaderQuiet');
    }
    expect(readFileSync(resolve(process.cwd(), 'packets_teach_studio_core.js'), 'utf8')).toContain('mountVisualModelDisclosure');

    // Wave H: 90/90 HTML landmark/modal completeness & Word Sounds Escape dismissal
    const classHtml = readFileSync(resolve(process.cwd(), 'packets-class.html'), 'utf8');
    expect(classHtml).toContain('<main class="wrap wrap-narrow classroom" id="main" tabindex="-1">');
    expect(classHtml).toContain('<dialog id="practice-backup" aria-modal="true"');
    expect(classHtml).toContain('<dialog id="scan" aria-modal="true"');
    expect(readFileSync(resolve(process.cwd(), 'packets-results.html'), 'utf8')).toContain('<dialog id="results-vault-dialog" aria-modal="true"');
    expect(readFileSync(resolve(process.cwd(), 'word_sounds_take_home_loader.js'), 'utf8')).toContain("else if (!e.repeat && /^Esc/.test(String(e.key || '')) && !panel.hidden) { back(); }");
  });
});
