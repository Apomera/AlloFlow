// How animals and machines do it: the wavelength is computed, and the facts stay inside what the sources say.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { beforeAll, describe, expect, it } from 'vitest';

const req = createRequire(path.resolve('desktop/web-app/package.json'));
let W, M, tool;
beforeAll(() => {
  window.StemLab = { _registry: {}, isRegistered: () => false, registerTool: (id, cfg) => { tool = cfg; } };
  (0, eval)(fs.readFileSync('stem_lab/stem_tool_echotrainer.js', 'utf8'));
  M = window.__alloEchoNavModel; W = M.wave;
});

describe('wavelength = speed / frequency', () => {
  it('matches hand calculations in air and in seawater', () => {
    expect(W.lengthM(3000, W.SPEED.air) * 100).toBeCloseTo(11.43, 2);      // a mouth click: about 11 cm
    expect(W.lengthM(60000, W.SPEED.air) * 1000).toBeCloseTo(5.72, 2);     // a bat call: under 6 mm
    expect(W.lengthM(70000, W.SPEED.water) * 100).toBeCloseTo(2.14, 2);    // a dolphin click: about 2 cm
    expect(W.SPEED.air).toBe(343); expect(W.SPEED.water).toBe(1500);
  });
  it('every example sits inside the range its source gives', () => {
    W.SOURCES.forEach((s) => { expect(s.hz).toBeGreaterThanOrEqual(s.lo); expect(s.hz).toBeLessThanOrEqual(s.hi); expect(s.hz).toBeGreaterThanOrEqual(W.MIN_HZ); expect(s.hz).toBeLessThanOrEqual(W.MAX_HZ); });
    expect(W.SOURCES.map((s) => [s.id, s.medium])).toEqual([['human', 'air'], ['sensor', 'air'], ['bat', 'air'], ['dolphin', 'water']]);
  });
  it('shows why: a small insect answers a bat and not a mouth click, and a door answers both', () => {
    const ans = (id, hz, medium) => W.answer(W.THINGS.find((x) => x.id === id).m, W.lengthM(hz, W.SPEED[medium]));
    expect(ans('insect', 3000, 'air')).toBe('tiny'); expect(ans('insect', 60000, 'air')).not.toBe('tiny'); expect(ans('insect', 100000, 'air')).toBe('clear');
    expect(ans('door', 3000, 'air')).toBe('clear'); expect(ans('door', 60000, 'air')).toBe('clear');
  });
  it('a higher frequency never makes a thing harder to find, and the slider covers the range both ways', () => {
    const rank = { tiny: 0, weak: 1, clear: 2 };
    W.THINGS.forEach((o) => ['air', 'water'].forEach((med) => { let last = -1; for (let p = 0; p <= 1.0001; p += 0.01) { const r = rank[W.answer(o.m, W.lengthM(W.hzAt(p), W.SPEED[med]))]; expect(r).toBeGreaterThanOrEqual(last); last = r; } }));
    expect(W.hzAt(0)).toBeCloseTo(1000, 6); expect(W.hzAt(1)).toBeCloseTo(200000, 3); expect(W.hzAt(-5)).toBeCloseTo(1000, 6);
    [1000, 3000, 40000, 200000].forEach((hz) => expect(W.hzAt(W.posOf(hz))).toBeCloseTo(hz, 3));
  });
});

describe('the panel', () => {
  it('prints the computed numbers and says what it leaves out', () => {
    const React = req('react'), { renderToStaticMarkup } = req('react-dom/server');
    const html = renderToStaticMarkup(React.createElement(() => tool.render({ React, toolData: { echoTrainer: { moreOpen: true, fold_wave: true } }, setToolData() {}, t: (k, fb) => fb ?? k, theme: 'light', icons: {}, update() {}, updateMulti() {}, announceToSR() {}, addToast() {}, awardXP() {}, setStemLabTool() {} })));
    const at = html.slice(html.indexOf('data-echotrainer-wave="true"'));
    expect(at).toContain('At 3 kHz each wave is 11.4 cm long'); expect(at).toContain('the door');
    expect(at).toContain('takes 58 ms to come back in air, but only 13 ms in seawater');
    expect(Math.round(M.delaySec(10) * 1000)).toBe(58); expect(Math.round(M.delaySec(10, 1500) * 1000)).toBe(13);
    expect(at).toMatch(/simplified/); expect(at).toMatch(/rooms in this tool leave wavelength out/); expect(at).toContain('Thaler and others, 2017');
  });
});
