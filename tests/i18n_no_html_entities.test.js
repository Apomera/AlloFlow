import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

/**
 * Guard against HTML character entities (e.g., &bull;, &rarr;, &mdash;) being
 * wrapped inside JS i18n helper fallbacks (`_allo*T(...)`, `t(...)`) or UI string
 * tables. In JSX text, `&bull;` decodes to `•`; inside a JS string passed to an
 * i18n function, React escapes the ampersand and renders literal `&bull;` to the user.
 */
const ENTITY_RE = /&(bull|rarr|larr|mdash|ndash|middot|nbsp|hellip|ldquo|rdquo|times);/;
const FALLBACK_ENTITY_RE = /(?:_allo[A-Za-z0-9_]*T|\bt)\s*\([^)\n]*&(bull|rarr|larr|mdash|ndash|middot|nbsp|hellip|ldquo|rdquo|times);/;

// Pre-existing legacy keys in ui_strings_core.js (tracked so zero *new* HTML
// entities can enter, and shrinking this set to empty once those keys are cleaned).
const LEGACY_UI_CORE_BASELINE_KEYS = new Set([
  'setup_and_rarr_district_operations_center_mx93hz',
  'bull',
]);

describe('i18n HTML-entity hygiene guard', () => {
  it('forbids literal HTML entities inside i18n helper fallbacks across all view_*_source.jsx files', () => {
    const root = process.cwd();
    const viewSources = readdirSync(root).filter((f) => /^view_.*_source\.jsx$/.test(f)).sort();
    expect(viewSources.length).toBeGreaterThan(10);

    const violations = [];
    for (const file of viewSources) {
      const lines = readFileSync(resolve(root, file), 'utf8').split(/\r?\n/);
      lines.forEach((line, idx) => {
        if (FALLBACK_ENTITY_RE.test(line)) {
          violations.push(`${file}:${idx + 1}: ${line.trim().slice(0, 120)}`);
        }
      });
    }
    expect(violations).toEqual([]);
  });

  it('prevents any new HTML entities from entering ui_strings_core.js', () => {
    const corePath = resolve(process.cwd(), 'ui_strings_core.js');
    if (!existsSync(corePath)) return;
    const lines = readFileSync(corePath, 'utf8').split(/\r?\n/);
    const unaccepted = [];
    lines.forEach((line, idx) => {
      if (!ENTITY_RE.test(line)) return;
      const keyMatch = line.match(/"([^"]+)"\s*:/);
      const key = keyMatch ? keyMatch[1] : '';
      if (!LEGACY_UI_CORE_BASELINE_KEYS.has(key)) {
        unaccepted.push(`ui_strings_core.js:${idx + 1}: ${line.trim().slice(0, 120)}`);
      }
    });
    expect(unaccepted).toEqual([]);
  });
});
