import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const ROOT = process.cwd();
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const sha256 = (rel) => crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, rel))).digest('hex');

describe('Round 32: Global Print-Blanking Bug Fixes, Companion/Studio Print & Motion Polish, and Public CSS Logical RTL Sweep', () => {
  it('eliminates unscoped @media print body * { visibility: hidden } across Dynamic Assessment, AlloHaven, Symbol Studio, and Games', () => {
    const targets = [
      ['dynamic_assessment_module.js', ':where(body:has(.da-print-packet, .da-family-letter, .da-teacher-handoff-print), body[data-da-print-mode]) * { visibility: hidden !important; }'],
      ['allohaven_module.js', ':where(body:has(.ah-print-packet)) * { visibility: hidden !important; }'],
      ['symbol_studio_module.js', ':where(body:has(#ss-pb,#ss-ps,#ss-py,#ss-pq,#ss-pq-calming,#ss-pq-sensory,#ss-pq-askme,#ss-pq-bodycheck,#ss-pq-transition)) *{visibility:hidden}'],
      ['games_source.jsx', ':where(body:has(#bingo-print-area)) * { visibility: hidden; }'],
      ['games_module.js', ':where(body:has(#bingo-print-area)) * { visibility: hidden; }'],
    ];
    for (const [file, scopedRule] of targets) {
      const code = read(file);
      expect(code, `${file} must not contain unscoped body * { visibility: hidden }`).not.toMatch(
        /\bbody\s*\*\s*\{\s*visibility\s*:\s*hidden/
      );
      expect(code).toContain(scopedRule);
    }

    // Symbol Studio print style injector is now idempotent via id="ss-print-a11y-css"
    const ss = read('symbol_studio_module.js');
    expect(ss).toContain("document.getElementById('ss-print-a11y-css')");
    expect(ss).toContain("style.id = 'ss-print-a11y-css'");

    // Dynamic Assessment print table & redflag use logical RTL alignment/border
    const da = read('dynamic_assessment_module.js');
    expect(da).toContain('text-align: start;');
    expect(da).toContain('border-inline-start: 2pt solid #000;');
  });

  it('adds @media print, reduced-motion, Forced Colors, and Reading Theme polish across AlloBot, Command Palette, Reading Library, and 5 fullscreen studios', () => {
    for (const f of ['allobot_source.jsx', 'allobot_module.js']) {
      const code = read(f);
      expect(code).toContain('data-allobot-assistant');
      expect(code).toContain('@media print { .allobot-speech-bubble { display: none !important; } }');
      expect(code).toContain('[data-allobot-assistant="true"]');
    }

    for (const f of ['allo_commands_source.jsx', 'allo_commands_module.js']) {
      const code = read(f);
      expect(code).toContain('@media print { [data-allo-command-palette="true"], [data-allo-command-progress="true"] { display: none !important; } }');
      expect(code).toContain('--allo-rt-surface');
    }

    const rl = read('reading_library_module.js');
    expect(rl).toContain('touch-action:manipulation');
    expect(rl).toContain('@media (prefers-reduced-motion: reduce)');
    expect(rl).toContain('forced-color-adjust:none;background:Highlight !important');

    expect(read('video_studio_module.js')).toContain('@media print { .vs-root { display: none !important; } }');
    expect(read('cinematic_studio_module.js')).toContain('@media print { .cs-root { display: none !important; } }');
    expect(read('concept_graph_3d_module.js')).toContain('@media print{[data-cg3d-root]{display:none !important;}}');
    expect(read('escape_room_module.js')).toContain('@media print { [data-escape-room-surface] { display: none !important; } }');
    expect(read('memory_palace_module.js')).toContain('@media print{[data-memory-palace-viewport]{display:none!important}}');
  });

  it('completes logical RTL conversions across the remaining 6 public CSS stylesheets', () => {
    expect(read('manuals.css')).toContain('border-inline-start: 4px solid #14b8a6;');
    const guides = read('promo-guides.css');
    expect(guides).toContain('margin-inline-end:auto');
    expect(guides).toContain('padding-inline-start:1.3em');
    expect(read('tool-page.css')).toContain('margin-inline-end: 10px;');
    expect(read('tour.css')).toContain('margin-inline-start: 4px;');
    const wave3 = read('promotion-wave3.css');
    expect(wave3).toContain('border-inline-start: 6px solid #c2410c;');
    expect(wave3).toContain('padding-inline-start: 22px;');
    const discover = read('promo-discover.css');
    expect(discover).toContain('margin-inline-end:auto');
    expect(discover).toContain('padding-inline-start:24px');
  });

  it('keeps all 16 mirrored deliverables SHA-256 synchronized in desktop/web-app/public, desktop/web-app/build, and desktop/app-build', () => {
    const mirrored = [
      'dynamic_assessment_module.js',
      'allohaven_module.js',
      'symbol_studio_module.js',
      'games_module.js',
      'allobot_module.js',
      'allo_commands_module.js',
      'reading_library_module.js',
      'video_studio_module.js',
      'cinematic_studio_module.js',
      'concept_graph_3d_module.js',
      'escape_room_module.js',
      'memory_palace_module.js',
      'manuals.css',
      'promo-guides.css',
      'tour.css',
      'promo-discover.css',
    ];
    for (const file of mirrored) {
      const rootHash = sha256(file);
      for (const dir of [
        path.join('desktop', 'web-app', 'public'),
        path.join('desktop', 'web-app', 'build'),
        path.join('desktop', 'app-build'),
      ]) {
        expect(sha256(path.join(dir, file)), `${dir}/${file} mirror drift`).toBe(rootHash);
      }
    }
  });
});
