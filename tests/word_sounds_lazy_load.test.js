// LAZY-LOAD WIRING for the Word Sounds player.
//
// word_sounds_module.js is ~744KB — the largest CDN module in the app — and was
// loaded at boot for every user, including the majority who never open it. It is
// now registered as window.__alloLazyWordSounds and pulled in on demand.
//
// The failure mode this guards is severe and silent: if a code path can turn the
// player on WITHOUT triggering the loader, the render site falls through to its
// "Loading Word Sounds..." card forever and the student never gets an activity.
// That is the same shape as the 2026-07-12 live-session blocker.
//
// These are source-level pins rather than a live boot, because AlloFlowANTI.txt
// is the 41k-line host shell and is not mountable in jsdom. They assert the
// invariants that make the wiring safe.

import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { indexOfOrThrow, sliceBetween } from './helpers/anchored_slice.js';

let anti;

beforeAll(() => {
  anti = readFileSync(resolve(process.cwd(), 'AlloFlowANTI.txt'), 'utf8');
});

describe('Word Sounds is lazy-loaded, not booted eagerly', () => {
  it('is registered as a lazy loader, not a boot-time loadModule call', () => {
    expect(anti).toMatch(/window\.__alloLazyWordSounds = \(\) => \{ loadModule\('WordSoundsModal'/);
    // No bare boot-time load. The only loadModule('WordSoundsModal', ...) left
    // must be the one inside the lazy closure.
    const bareLoads = anti
      .split(/\r?\n/)
      .filter((l) => /loadModule\('WordSoundsModal'/.test(l))
      .filter((l) => !/__alloLazyWordSounds/.test(l));
    expect(bareLoads, `eager load(s) still present: ${bareLoads.join(' | ')}`).toEqual([]);
  });

  it.each([false, true])('deduplicates player requests and supports standalone recovery (shared core ready = %s)', ready => {
    const scripts = [];
    const host = { AlloModules: {}, addEventListener() {}, removeEventListener() {} };
    if (ready) {
      new Function('globalThis', 'module', readFileSync('word_sounds_readiness_contract.js', 'utf8'))({ window: host }, undefined);
    }
    const sharedWordSoundsSlice = sliceBetween(anti, 'const sharedWordSoundsUrl =', 'window.__alloRetryModule = function', { file: 'AlloFlowANTI.txt' });
    const lazy = anti.split(/\r?\n/).find(line => line.includes('window.__alloLazyWordSounds ='));
    new Function('window', 'document', `
      const __alloBootstrappingModules = false, __alloDeferredModuleNames = {}, __alloModuleRegistry = {};
      const __alloSetModuleStatus = (key, status) => { __alloModuleRegistry[key].status = status; };
      const __alloModuleRegistered = key => !!window.AlloModules[key];
      const __alloPromoteModuleDeps = () => {}, localizeModuleUrl = url => url;
      const _alloBrowserDeliveryManifest = { assets: { 'word_sounds_shared_module.js': { integrity: 'sha384-+/aaBBcc1234' } } };
      const __alloBrowserDelivery = { configureScript: (script, url) => { script.src = url; } };
      ${sharedWordSoundsSlice}
      ${lazy}
    `)(host, { createElement: () => ({}), head: { appendChild: script => scripts.push(script) } });
    expect(scripts).toHaveLength(0);
    host.__alloLazyWordSounds();
    host.__alloLazyWordSounds();
    expect(scripts).toHaveLength(1);
    if (ready) {
      expect(scripts[0].src).toContain('/word_sounds_shared_module.js?v=-_aaBBcc1234');
      scripts[0].onerror(new Error('Simulated unavailable shared script'));
      expect(scripts).toHaveLength(2);
    }
    expect(scripts.at(-1).src).toContain('/word_sounds_module.js?v=');
    host.AlloModules.WordSoundsModal = () => {};
    scripts.at(-1).onload();
    host.__alloLazyWordSounds();
    expect(scripts).toHaveLength(ready ? 2 : 1);
  });

  it('shares one readiness implementation across the delivered preview and session helpers', () => {
    const host = { React: { Component: class {} }, AlloModules: {} };
    function run(file) {
      new Function('window', 'globalThis', 'module', readFileSync(file, 'utf8'))(host, { window: host }, undefined);
    }
    run('view_word_sounds_preview_module.js');
    run('module_scope_extras_module.js');
    expect(host.AlloModules.WordSoundsPreviewView).toBeTypeOf('function');
    expect(host.AlloModules.ModuleScopeExtras.uploadSessionAssets).toBeTypeOf('function');
    expect(host.AlloModules.WordSoundsReadiness).toBeUndefined();
    run('host_handlers_module.js');
    expect(host.AlloModules.WordSoundsReadiness.portable).toBeTypeOf('function');
    expect(host.AlloModules.WordSoundsModal).toBeUndefined();
  });

  it('keeps the ?v= cache-buster so a deploy invalidates the module', () => {
    const line = anti.split(/\r?\n/).find((l) => /__alloLazyWordSounds/.test(l) && /loadModule/.test(l));
    expect(line).toBeTruthy();
    expect(line, 'build.js rewrites ?v= refs; losing it pins users to a stale module')
      .toMatch(/word_sounds_module\.js\?v=[a-f0-9]+/);
  });
});

describe('every path that renders the player also triggers the load', () => {
  it('the trigger watches isWordSoundsMode — the render site\'s necessary condition', () => {
    expect(anti).toMatch(/React\.useEffect\(\(\) => \{\s*if \(!isWordSoundsMode && activeView !== 'word-sounds' && activeView !== 'word-sounds-generator'\) return;\s*try \{ window\.__alloLazyWordSounds\?\.\(\); \} catch \(_\) \{\}\s*\}, \[isWordSoundsMode, activeView\]\);/);
  });

  it('the render site is still gated on isWordSoundsMode', () => {
    // If this guard ever changes so the modal can render without
    // isWordSoundsMode, the effect above stops covering every entry point.
    const render = anti.split(/\r?\n/).find((l) => /const WS = window\.AlloModules && window\.AlloModules\.WordSoundsModal/.test(l));
    expect(render, 'render site not found — re-check the lazy trigger').toBeTruthy();
    const idx = indexOfOrThrow(anti, render, { file: 'AlloFlowANTI.txt' });
    const gate = anti.slice(Math.max(0, idx - 400), idx);
    expect(gate, 'the modal must remain gated behind isWordSoundsMode').toMatch(/\{isWordSoundsMode &&/);
  });

  it('isWordSoundsMode has exactly one writer, so the effect cannot be bypassed', () => {
    const writers = anti
      .split(/\r?\n/)
      .filter((l) => /field: 'isWordSoundsMode'/.test(l));
    expect(writers.length, `expected 1 writer, found ${writers.length}`).toBe(1);
  });

  it('the render site still has a loading fallback with an escape', () => {
    // The load is async, so the modal can render one tick before the module
    // lands. Without this card (and its Close button) that tick is a blank
    // screen a child cannot get out of. Anchor on the Word Sounds card
    // specifically — several other modules have their own loading fallbacks.
    // The setup screen's own stub (WordSoundsGenerator) now uses the same
    // name, so anchor on the card at the modal's render site.
    const site = indexOfOrThrow(anti, 'const WS = window.AlloModules && window.AlloModules.WordSoundsModal', { file: 'AlloFlowANTI.txt' });
    expect(site, 'render site not found').toBeGreaterThan(0);
    const idx = indexOfOrThrow(anti, "loading_module', { name: 'Word Sounds' }", { from: site, file: 'AlloFlowANTI.txt' });
    expect(idx, 'Word Sounds loading fallback not found').toBeGreaterThan(0);
    // Same block: the modal's props sit between the two, then the failed check.
    expect(idx - site, 'the fallback must belong to the modal render site').toBeLessThan(20000);
    expect(anti.slice(site, idx)).toMatch(/const wsLoadFailed = window\.__alloModuleRegistry\?\.WordSoundsModal\?\.status === 'failed';/);
    const card = anti.slice(idx, idx + 600);
    expect(card, 'the loading card needs a Close escape').toMatch(/common\.close/);
    expect(card, 'Close must exit Word Sounds mode, not just hide the card')
      .toMatch(/setIsWordSoundsMode\(false\)/);
    // The card also has a "could not load" state. Close must show in both:
    // it may not sit behind either branch of the failed check.
    const close = card.slice(0, indexOfOrThrow(card, 'common.close', { file: 'AlloFlowANTI.txt', label: 'loading card' }));
    const button = close.slice(close.lastIndexOf('<button'));
    expect(button, 'Close is the button that exits the mode').toMatch(/setIsWordSoundsMode\(false\)/);
    expect(close.slice(close.lastIndexOf('\n')), 'Close must not depend on the load state').not.toMatch(/wsLoadFailed/);
  });
});

describe('sibling Word Sounds surfaces are unaffected', () => {
  it('the player module registers only WordSoundsModal', () => {
    const mod = readFileSync(resolve(process.cwd(), 'word_sounds_module.js'), 'utf8');
    const registered = [...new Set(mod.match(/window\.AlloModules\.[A-Za-z]+ =/g) || [])];
    // 2026-11-17: since 4e4a4bf41b (11-14) it also exposes WordSoundsLetterTrace, a helper object (strokes, layout)
    // that only tests read. Deferring is still safe as long as no other app surface depends on it.
    // 21b28ef641: the player also fills the shared WordSoundsSymbols cache on demand (get-or-create); the setup
    // module creates the same cache itself, so deferring the player still leaves it available.
    expect(registered.sort(), 'deferring this module must not defer any other component')
      .toEqual(['window.AlloModules.WordSoundsLetterTrace =', 'window.AlloModules.WordSoundsModal =', 'window.AlloModules.WordSoundsSymbols =']);
    expect(mod).toContain('sym = window.AlloModules.WordSoundsSymbols = window.createWordSoundsSymbols();');
    expect(readFileSync(resolve(process.cwd(), 'word_sounds_setup_module.js'), 'utf8'))
      .toContain('window.AlloModules.WordSoundsSymbols = window.createWordSoundsSymbols();');
    for (const file of ['AlloFlowANTI.txt', 'host_handlers_source.jsx', 'word_sounds_setup_module.js', 'view_word_sounds_preview_module.js']) {
      expect(readFileSync(resolve(process.cwd(), file), 'utf8'), file).not.toContain('WordSoundsLetterTrace');
    }
  });

  it('the generator, review panel and preview live in other modules', () => {
    const setup = readFileSync(resolve(process.cwd(), 'word_sounds_setup_module.js'), 'utf8');
    const misc = readFileSync(resolve(process.cwd(), 'misc_components_module.js'), 'utf8');
    const preview = readFileSync(resolve(process.cwd(), 'view_word_sounds_preview_module.js'), 'utf8');
    expect(setup).toMatch(/AlloModules\.WordSoundsGenerator/);
    expect(misc).toMatch(/AlloModules\.WordSoundsReviewPanel/);
    expect(preview).toMatch(/WordSoundsPreviewView/);
  });
});
