// The readable workspace, now Rocks & Minerals' "Rock's journey" mode (the
// Rock Cycle tool's five-section page was retired 2026-11-29). Pinned here:
// translated labels survive, every control is a native, reachable control,
// the result is announced, and the panel fits a phone.
import { describe, it, expect, beforeEach } from 'vitest';
import { React, ReactDOMServer, loadTool, makeCtx, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const FILE = 'stem_lab/stem_tool_rocks.js';
function markup(rocks, t) {
  return ReactDOMServer.renderToStaticMarkup(React.createElement(() => window.StemLab._registry.rocks.render(makeCtx({ t: t || ((k, fb) => fb || k), toolData: { rocks: Object.assign({ mode: 'journey' }, rocks) } }))));
}
beforeEach(() => { resetStemLab(); loadTool(FILE, 'rocks'); document.body.innerHTML = ''; });

describe('readable Rock\'s journey workspace', () => {
  it('preserves translated family, change and rock labels', () => {
    const dict = { 'stem.rocks.igneous': 'Magmatique', 'stem.rocks.granite': 'Granit', 'stem.rocks.jr_act_melt': 'Fondre, puis refroidir', 'stem.rocks.mode_journey': 'Voyage d’une roche' };
    const h = markup({}, (k, fb) => dict[k] || fb || k);
    expect(h).toContain('Magmatique');
    expect(h).toContain('Granit');
    expect(h).toContain('Fondre, puis refroidir');
    expect(h).toContain('Voyage d’une roche');
  });

  it('uses only native buttons and inputs, each at least 44 px tall by its CSS', () => {
    document.body.innerHTML = markup({ journey: { act: 'bury' } });
    const root = document.querySelector('[data-rk-journey]');
    expect(root).toBeTruthy();
    expect(root.querySelectorAll('[role="button"]').length).toBe(0);
    expect(root.querySelectorAll('[tabindex="0"]').length).toBe(0);
    const css = root.querySelector('style').textContent;
    expect(css).toContain('[data-rk-journey] button,[data-rk-journey] input,[data-rk-journey] summary{min-height:44px}');
    expect(css).toMatch(/button:focus-visible[^{]*\{outline:3px solid/);
    const grade = root.querySelector('#rk-journey-grade');
    expect(grade.getAttribute('type')).toBe('range');
    expect(root.querySelector('label[for="rk-journey-grade"]')).toBeTruthy();
    expect(grade.getAttribute('aria-valuetext')).toMatch(/°C/);
  });

  it('keeps the picture at the top, with a text alternative stating the values', () => {
    const h = markup({ journey: { sample: 'shale', result: { from: 'shale', act: 'bury', n: 1, pred: 'metamorphic', set: { mode: 'squeeze', grade: 0.3 } } } });
    const hero = /data-rk-journey-hero="result"/.exec(h);
    expect(hero).toBeTruthy();
    expect(h.indexOf('data-rk-journey-hero')).toBeLessThan(h.indexOf('data-rk-journey-pick'));
    expect(h).toMatch(/aria-label="You hold Shale, a Sedimentary rock\. Shale became Slate\."/);
    expect(h).toMatch(/aria-live="polite" class="rkj-sr">Shale became Slate\./);
  });

  it('fits a phone: no fixed widths wider than 390 px', () => {
    const h = markup({ journey: { act: 'weather' } });
    const widths = [...h.matchAll(/(?<![-\w])width:\s*(\d+)px/g)].map((x) => Number(x[1]));
    widths.forEach((w) => expect(w).toBeLessThanOrEqual(390));
  });
});
