// @vitest-environment jsdom
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { loadTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const DIR = process.env.BEEHIVE_HC_DIR || path.join(process.cwd(), 'stem_lab');

// Use the sheet installed by the tool. A media query contains other rules
// and cannot be passed to Element.matches as if it were a selector.
function selectors(rules) {
  return Array.from(rules).flatMap(rule => [
    ...(rule.selectorText ? [rule.selectorText] : []),
    ...(rule.cssRules?.length ? selectors(rule.cssRules) : []),
  ]);
}

function mount(theme = 'contrast', id = 'beehive') {
  document.body.innerHTML = '<div><div data-stem-tool-shell>' +
    '<div class="bee-3d-frame-positions"><span data-selected="true">1</span><span data-selected="false">2</span></div>' +
    '<button class="bee-flight-launch"><span class="bee-flight-launch-cta" aria-hidden="true">Launch Easy</span></button>' +
    '</div></div>';
  document.body.firstElementChild.className = 'theme-' + theme;
  const shell = document.querySelector('[data-stem-tool-shell]');
  shell.dataset.stemToolShell = id;
  return [...shell.querySelectorAll('span')].map(span => getComputedStyle(span).color);
}

describe('Beehive contrast theme', () => {
  const black = 'rgb(0, 0, 0)';
  const yellow = 'rgb(255, 255, 0)';
  const base = document.createElement('style');
  let sheet;
  beforeAll(() => {
    resetStemLab();
    // The contrast host normally forces yellow text on spans.
    base.textContent = '.theme-contrast [data-stem-tool-shell] span { color: #ff0 !important }';
    document.head.appendChild(base);
    loadTool(path.join(DIR, 'stem_tool_beehive.js'), 'beehive');
    sheet = document.getElementById('allo-beehive-hc-extra-css');
  });
  afterAll(() => {
    document.body.replaceChildren();
    base.remove();
    sheet?.remove();
    resetStemLab();
  });

  it('scopes every contrast rule to the Beehive shell, including nested rules', () => {
    const rules = selectors(sheet.sheet.cssRules);
    expect(rules.length).toBeGreaterThan(0);
    for (const rule of rules) {
      for (const selector of rule.split(/,(?=\s*\.theme-contrast)/)) {
        expect(selector.trim()).toMatch(/^\.theme-contrast\s+\[data-stem-tool-shell=["']?beehive["']?\]/);
      }
    }
  });
  it('gives the selected frame number black ink, and only the selected one', () => {
    const [selected, other] = mount();
    expect(selected).toBe(black);
    expect(other).toBe(yellow);
  });
  it('gives the Drone Flight launch pill black ink', () => {
    expect(mount()[2]).toBe(black);
  });
  it('leaves other tools and themes alone', () => {
    expect(mount('contrast', 'other')).toEqual([yellow, yellow, yellow]);
    expect(mount('light')).toEqual(mount('light', 'other'));
    expect(mount('dark')).toEqual(mount('dark', 'other'));
  });
});
