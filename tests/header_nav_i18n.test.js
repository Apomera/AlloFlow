// The header's nav buttons must be translatable.
//
// AI / Tools / Learn / Bridge / Documents rendered their visible text as bare
// string literals, so they stayed English in all 63 languages while the icons
// and surrounding chrome localized around them.
//
// Separately — and worse, because it is invisible — three keys the header
// already CALLED were never registered in ui_strings:
//   header.bridge_aria, header.bridge_tooltip, header.ai_diagnostics_canvas
// A called-but-unregistered key silently resolves to its English fallback in
// every language. ai_diagnostics_canvas is the Gemini Canvas variant, and Canvas
// is the product's primary surface, so that was the AI button's accessible name
// being English for every non-English screen-reader user on the main surface.

import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

let source, module_, ui;

const NAV_KEYS = ['nav_ai', 'nav_learn', 'nav_bridge', 'nav_documents'];
const ROLE_NAV_KEYS = ['nav_educator_tools', 'nav_home_behavior_tools'];

beforeAll(() => {
  source = readFileSync(resolve(process.cwd(), 'view_header_source.jsx'), 'utf8');
  module_ = readFileSync(resolve(process.cwd(), 'view_header_module.js'), 'utf8');
  ui = JSON.parse(readFileSync(resolve(process.cwd(), 'ui_strings.js'), 'utf8'));
});

describe('header nav labels are localized', () => {
  it.each(['home', 'more'])('registers the compact %s label in the English strings', (key) => {
    expect(source).toContain(`homeToolsText('common.${key}',`);
    expect(module_).toContain(`homeToolsText("common.${key}",`);
    expect(ui.common?.[key]).toMatch(/\S/);
  });

  it('no header label renders bare text in a hidden lg:inline span', () => {
    const bare = [...source.matchAll(/hidden lg:inline">([A-Za-z][^<{]*)<\/span>/g)].map((m) => m[1]);
    expect(bare, `bare header labels found: ${bare.join(', ')}`).toEqual([]);
  });

  for (const key of NAV_KEYS) {
    it(`${key} is called by the source and registered in ui_strings`, () => {
      expect(source, `source does not call header.${key}`).toContain(`t('header.${key}')`);
      expect(typeof ui.header?.[key], `header.${key} missing from ui_strings — untranslatable`).toBe('string');
    });
  }

  for (const key of ROLE_NAV_KEYS) {
    it(`${key} uses the key-aware localized label helper and is registered`, () => {
      expect(source).toContain(`homeToolsText('header.${key}',`);
      expect(module_).toContain(`homeToolsText("header.${key}",`);
      expect(typeof ui.header?.[key]).toBe('string');
    });
  }

  it('the built module carries the same calls (source was rebuilt, not just edited)', () => {
    // A source edit that is never rebuilt DOES NOT SHIP: the CDN serves the
    // module, and every test that reads the source would still pass.
    for (const key of NAV_KEYS) {
      expect(module_, `built module missing header.${key} — run node _build_view_header_module.js`)
        .toContain(`t("header.${key}")`);
    }
  });

  it('each nav label keeps an English fallback', () => {
    for (const [key, english] of [['nav_ai', 'AI'], ['nav_learn', 'Learn'],
      ['nav_bridge', 'Bridge'], ['nav_documents', 'Documents']]) {
      expect(module_).toContain(`t("header.${key}") || "${english}"`);
    }
    expect(module_).toContain('homeToolsText("header.nav_educator_tools", "Educator tools")');
    expect(module_).toContain('homeToolsText("header.nav_home_behavior_tools", "Home behavior tools")');
  });
});

describe('header aria/title keys are registered, not just called', () => {
  it('every header.* key the source calls exists in ui_strings', () => {
    const called = [...new Set([...source.matchAll(/t\('(header\.[a-z0-9_]+)'/g)].map((m) => m[1]))];
    expect(called.length, 'expected the header to call several keys').toBeGreaterThan(10);
    const missing = called.filter((k) => typeof ui.header?.[k.split('.')[1]] !== 'string');
    expect(missing, `called but never registered, so English in all 63 packs:\n  ${missing.join('\n  ')}`).toEqual([]);
  });

  it('the Bridge button has a registered accessible name', () => {
    expect(typeof ui.header?.bridge_aria).toBe('string');
    expect(typeof ui.header?.bridge_tooltip).toBe('string');
  });

  it('the Canvas variant of the AI button label is registered', () => {
    // Canvas is the primary surface; this key being unregistered meant the AI
    // button's accessible name was English there for every language.
    expect(typeof ui.header?.ai_diagnostics_canvas).toBe('string');
  });
});

describe('dashboard navigation names the role-specific destination', () => {
  it('keeps teacher and family labels while naming learner progress accurately', () => {
    expect(source).toContain("const dashboardNavLabel = isParentMode");
    expect(source).toContain("t('parent_mode.dashboard_title')");
    expect(source).toContain(": isTeacherMode");
    expect(source).toContain("t('dashboard.title')");
    expect(source).toContain("t('common.progress') || 'My Learning Progress'");
  });

  it('ships the localized learner label in the built module', () => {
    expect(module_).toContain('t("common.progress") || "My Learning Progress"');
  });
});

describe('responsive More section labels are registered and localized', () => {
  const MORE_KEYS = ['more_reading_audio', 'more_setup_help', 'more_cloud_sync', 'more_dashboard'];
  const SHARED_MORE_KEYS = ['header.more_settings', 'header.nav_tools', 'status.language'];
  const LANG_PACKS = ['german', 'arabic', 'french', 'spanish_latin_america', 'spanish_castilian'];

  it('registers all four new header.more_* keys in source, built module, English bundles, and language packs', () => {
    const boot = JSON.parse(readFileSync(resolve(process.cwd(), 'ui_strings_boot.js'), 'utf8'));
    const core = JSON.parse(readFileSync(resolve(process.cwd(), 'ui_strings_core.js'), 'utf8'));
    const packs = Object.fromEntries(LANG_PACKS.map((slug) => [
      slug,
      JSON.parse(readFileSync(resolve(process.cwd(), `lang/${slug}.js`), 'utf8')),
    ]));
    for (const key of MORE_KEYS) {
      expect(source, `source missing header.${key}`).toContain(`homeToolsText('header.${key}',`);
      expect(module_, `module missing header.${key}`).toContain(`homeToolsText("header.${key}",`);
      expect(ui.header?.[key], `ui_strings missing header.${key}`).toMatch(/\S/);
      expect(boot.header?.[key], `ui_strings_boot missing header.${key}`).toBe(ui.header[key]);
      expect(core.header?.[key], `ui_strings_core missing header.${key}`).toBe(ui.header[key]);
      for (const slug of LANG_PACKS) {
        expect(packs[slug].header?.[key], `${slug} missing header.${key}`).toMatch(/\S/);
      }
    }
    for (const fullKey of SHARED_MORE_KEYS) {
      const [scope, id] = fullKey.split('.');
      expect(ui[scope]?.[id], `ui_strings missing ${fullKey}`).toMatch(/\S/);
      for (const slug of LANG_PACKS) {
        expect(packs[slug][scope]?.[id], `${slug} missing ${fullKey}`).toMatch(/\S/);
      }
    }
  });

  it('registers Voice & Audio engine descriptions and Piper labels across English bundles and language packs', () => {
    const VOICE_KEYS = [
      'voice_engine_auto_local_desc',
      'voice_engine_auto_desc',
      'voice_engine_whisper_desc',
      'voice_engine_webspeech_desc',
      'voice_engine_gemini_desc',
      'voice_engine_off_desc',
      'voice_manage_piper',
      'voice_piper_ready_group',
      'voice_piper_fast_hint',
    ];
    const boot = JSON.parse(readFileSync(resolve(process.cwd(), 'ui_strings_boot.js'), 'utf8'));
    const core = JSON.parse(readFileSync(resolve(process.cwd(), 'ui_strings_core.js'), 'utf8'));
    const packs = Object.fromEntries(LANG_PACKS.map((slug) => [
      slug,
      JSON.parse(readFileSync(resolve(process.cwd(), `lang/${slug}.js`), 'utf8')),
    ]));
    for (const key of VOICE_KEYS) {
      expect(source, `source missing header.${key}`).toContain(`'${key}'`);
      expect(module_, `module missing header.${key}`).toContain(`"${key}"`);
      expect(ui.header?.[key], `ui_strings missing header.${key}`).toMatch(/\S/);
      expect(boot.header?.[key], `ui_strings_boot missing header.${key}`).toBe(ui.header[key]);
      expect(core.header?.[key], `ui_strings_core missing header.${key}`).toBe(ui.header[key]);
      for (const slug of LANG_PACKS) {
        expect(packs[slug].header?.[key], `${slug} missing header.${key}`).toMatch(/\S/);
      }
    }
  });

  it('covers every literal header.* key in view_header_source.jsx and every literal key in view_misc_panels_source.jsx across English and all 5 language packs', () => {
    const flatten = (o, p = '', m = new Map()) => {
      if (!o || typeof o !== 'object' || Array.isArray(o)) return m;
      for (const [k, v] of Object.entries(o)) {
        const nk = p ? `${p}.${k}` : k;
        if (typeof v === 'string') m.set(nk, v);
        else flatten(v, nk, m);
      }
      return m;
    };
    const enFlat = flatten(ui);
    const hdrKeys = new Set();
    for (const m of source.matchAll(/(?:\bt|\btr)\(\s*['"](header\.[a-z0-9_]+)['"]/g)) hdrKeys.add(m[1]);
    for (const m of source.matchAll(/(?:\bvoiceText|\bvDesc)\(\s*['"]([a-z0-9_]+)['"]/g)) hdrKeys.add(`header.${m[1]}`);
    const mpSource = readFileSync(resolve(process.cwd(), 'view_misc_panels_source.jsx'), 'utf8');
    const mpKeys = new Set();
    for (const m of mpSource.matchAll(/(?:\bt|\btr|\b_alloS2T)\(\s*['"]([a-z0-9_.-]+)['"]/g)) {
      if (!m[1].endsWith('.') && !m[1].endsWith('_')) mpKeys.add(m[1]);
    }
    expect([...hdrKeys].filter((k) => !enFlat.has(k)), 'EN missing header.* keys').toEqual([]);
    for (const slug of LANG_PACKS) {
      const packFlat = flatten(JSON.parse(readFileSync(resolve(process.cwd(), `lang/${slug}.js`), 'utf8')));
      expect([...hdrKeys].filter((k) => !packFlat.has(k)), `${slug} missing header.* keys`).toEqual([]);
      expect([...mpKeys].filter((k) => enFlat.has(k) && !packFlat.has(k)), `${slug} missing view_misc_panels keys`).toEqual([]);
    }
  });
});
