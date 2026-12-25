import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const ROOT = process.cwd();
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const sha256 = (rel) => crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, rel))).digest('hex');

describe('Round 35: Behavior Lens High Contrast/Dark/Screen-Print Fix, Symbol Studio 0 Physical RTL, and 4 Overlay Print Rules', () => {
  it('fixes Behavior Lens dead html.high-contrast selector, expands Dark Mode, scopes themes to @media screen, enhances Forced Colors, and lifts micro-fonts to 0.75rem', () => {
    const bl = read('behavior_lens_module.js');
    expect(bl).toContain(':is(html.high-contrast, html.theme-contrast, html[data-reading-theme="highContrast"]) .bl-root');
    expect(bl).toContain(':is(html.theme-dark, html.dark, html[data-reading-theme="dark"]) .bl-root');
    expect(bl).toContain('@media screen {');
    expect(bl).toContain('outline-color: CanvasText !important;');
    expect(bl).toContain('forced-color-adjust: none;');
    expect(bl).toContain('.bl-root [class*="text-\\\\[9px\\\\]"] { font-size: 0.75rem !important; }');
    expect(bl).toContain('.bl-root [class*="text-\\\\[8px\\\\]"] { font-size: 0.75rem !important; }');
    // Ensure no bare unexpanded html.high-contrast or html.theme-dark selector remains outside :is(...)
    expect(bl).not.toMatch(/(?<!:is\()html\.high-contrast\s+\.bl-root/);
    expect(bl).not.toMatch(/(?<!:is\()html\.theme-dark\s+\.bl-root/);
  });

  it('eliminates all physical inline RTL spacing/border properties from symbol_studio_module.js', () => {
    const ss = read('symbol_studio_module.js');
    expect(ss).not.toMatch(/\b(borderLeft|borderRight|paddingLeft|paddingRight|marginLeft|marginRight)\b/);
    expect(ss).toContain('borderInlineEnd');
    expect(ss).toContain('borderInlineStart');
    expect(ss).toContain('marginInlineStart');
    expect(ss).toContain('marginInlineEnd');
    expect(ss).toContain('paddingInlineEnd');
  });

  it('adds self-contained @media print hiding across Concept Quest Solo, Resource Image Controls, Word Sounds Preview, and Behavior Lens Learning', () => {
    const checks = [
      ['concept_quest_solo_source.jsx', 'concept_quest_solo_module.js', '[data-concept-quest-solo="true"]'],
      ['resource_image_controls_source.jsx', 'image_asset_editor_module.js', '[data-resource-images]'],
      ['view_word_sounds_preview_source.jsx', 'view_word_sounds_preview_module.js', '[data-word-sounds-preview="true"]'],
      ['behavior_lens_learning_module.js', 'behavior_lens_learning_module.js', '[data-behavior-lens-learning="true"]'],
    ];
    for (const [src, out, needle] of checks) {
      for (const file of new Set([src, out])) {
        const code = read(file);
        expect(code, `${file} should have @media print`).toContain('@media print');
        expect(code, `${file} should include ${needle}`).toContain(needle);
      }
    }
  });

  it('keeps all 6 mirrored deliverables SHA-256 synchronized in desktop/web-app/public, desktop/web-app/build, and desktop/app-build', () => {
    const mirrored = [
      'behavior_lens_module.js',
      'behavior_lens_learning_module.js',
      'symbol_studio_module.js',
      'concept_quest_solo_module.js',
      'image_asset_editor_module.js',
      'view_word_sounds_preview_module.js',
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
