// Dark mode keeps the colours of visual organizers and tool cards instead of painting them all slate (2026-12-10).
import { describe, expect, it } from 'vitest';
import { sliceBetween } from './helpers/anchored_slice.js';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const source = readFileSync(resolve(process.cwd(), 'app_styles_source.jsx'), 'utf8');
const tints = new Function(sliceBetween(source, 'const DARK_TINTS =', 'const DARK_TINT_SCOPES') + 'return DARK_TINTS;')();
const light = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  .reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);
const contrast = (a, b) => (Math.max(light(a), light(b)) + 0.05) / (Math.min(light(a), light(b)) + 0.05);

describe('dark mode tints', () => {
  it('are never lighter than the slate card they replace, so text stays as readable', () => {
    expect(Object.keys(tints).length).toBe(17);
    for (const [hue, [bg, , ink]] of Object.entries(tints)) {
      expect(light(bg), hue).toBeLessThanOrEqual(light('#1e293b') + 0.002);
      expect(contrast(bg, ink), hue).toBeGreaterThan(4.5);
    }
  });
  it('reach the tool cards in the hubs, but not ordinary buttons', () => {
    expect(source).toContain(':where(button:not([data-hub-launch]),');
    expect(source).toContain('${DARK_TINT_CSS}');
  });
});
