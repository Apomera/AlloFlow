// Geometry World inside the real STEM Lab window: the shell scrolls the tool in a box and gives it no
// height, so the world used to run past the bottom edge. Also: tablets that call themselves computers,
// and phones that have no full screen.
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { React, ReactDOMClient, makeCtx, resetStemLab, loadTool } from './helpers/stem_widgets_smoke_harness.js';

const FILE = 'stem_lab/stem_tool_geometryworld.js', SOURCE = readFileSync(FILE, 'utf8'), ENGINE_KEY = '__geoWorldEngine';
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let cfg, fit;
beforeAll(() => { resetStemLab(); cfg = loadTool(FILE, 'geometryWorld'); fit = window.StemLab.geometryWorldAnswerCoaching.workspaceFit; }, 120000);

describe('the height of the world', () => {
  it('fills the window between its margins, to the pixel', () => {
    for (let room = 380; room < 1500; room += 7) for (const [above, below] of [[0, 0], [16, 16], [24, 12.5]]) { const f = fit(room, above, below); if (room - above - below >= 340) expect([f.height <= room - above - below && f.height > room - above - below - 1, f.top]).toEqual([true, 0]); }
  });
  it('covers the margins in a very low window, and says how far to scroll', () => { expect(fit(241, 16, 16)).toEqual({ height: 241, top: 16 }); expect(fit(371, 16, 16)).toEqual({ height: 371, top: 16 }); expect(fit(372, 16, 16)).toEqual({ height: 340, top: 0 }); expect(fit(150, 16, 16).height).toBe(220); });
  it('leaves the size alone when the window has none yet', () => [0, NaN, undefined, null, -5].forEach((room) => expect(fit(room, 16, 16)).toEqual({ height: 0, top: 0 })));
});

describe('which devices get touch controls', () => {
  const onPhone = (userAgent, maxTouchPoints, innerWidth, touch) => new Function('navigator', 'window', SOURCE.match(/  function geometryOnPhone\(\) \{.*\}\n/)[0] + 'return geometryOnPhone();')({ userAgent, maxTouchPoints }, Object.assign({ innerWidth }, touch ? { ontouchstart: null } : {}));
  const MAC = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/17.4 Safari/605.1.15', WIN = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/126.0';
  it('knows an iPad, which calls itself a Macintosh, from a real one', () => { expect([onPhone(MAC, 5, 1180, true), onPhone(MAC, 0, 1440, false)]).toEqual([true, false]); });
  it('knows phones by name, narrow touch screens, and leaves touch laptops as computers', () => { expect([onPhone('Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X)', 5, 390, true), onPhone('Mozilla/5.0 (Linux; Android 14)', 5, 412, true), onPhone(WIN, 10, 700, true), onPhone(WIN, 10, 1366, true), onPhone(WIN, 0, 1366, false)]).toEqual([true, true, true, false, false]); });
  it('is the one rule for the whole tool', () => { expect(SOURCE).toContain('var isMobile = geometryOnPhone();'); expect(SOURCE.match(/Android\|iPhone\|iPad/g)).toHaveLength(1); });
});

describe('in the scrolling box of the shell', () => {
  let root, observers;
  const RealObserver = window.ResizeObserver, fullscreen = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'requestFullscreen');
  beforeEach(() => { observers = []; window.ResizeObserver = function (cb) { this.cb = cb; this.seen = []; observers.push(this); this.observe = (n) => this.seen.push(n); this.disconnect = () => { this.gone = true; }; }; window.THREE = new Proxy({}, { get: (_t, p) => (typeof p === 'symbol' ? undefined : function () { return {}; }) }); localStorage.clear(); });
  afterEach(() => { if (root) React.act(() => root.unmount()); root = null; window.ResizeObserver = RealObserver; delete window[ENGINE_KEY]; document.body.innerHTML = ''; if (fullscreen) Object.defineProperty(HTMLElement.prototype, 'requestFullscreen', fullscreen); else delete HTMLElement.prototype.requestFullscreen; });
  function mount(height, overflow = 'auto') {
    const v = () => ({ x: 0, y: 0, z: 0, distanceTo: () => 99, set() {}, clone() { return v(); }, toArray: () => [0, 0, 0], copy() { return this; }, sub() { return this; }, normalize() { return this; }, multiplyScalar() { return this; }, applyQuaternion() { return this; } });
    window[ENGINE_KEY] = { clearWorld() {}, scene: { remove() {}, add() {}, children: [], background: { setRGB() {} }, fog: { color: { setRGB() {} } } }, renderer: { dispose() {}, setSize() {}, domElement: document.createElement('canvas') }, camera: { position: v(), quaternion: { x: 0, y: 0, z: 0, w: 1, toArray: () => [0, 0, 0, 1] }, rotation: { x: 0, y: 0, z: 0 }, getWorldDirection: (o) => o || v(), updateProjectionMatrix() {}, lookAt() {} }, blocks: {}, npcs: [], _particles: [], _dimLines: [], _selectionGlows: [], _layerGhosts: [], moveState: {}, lookState: {}, euler: { x: 0, y: 0, z: 0, setFromQuaternion() {} }, isLocked: false, isInputActive: () => false, blockUnderCrosshair: () => null, loadLesson() {}, placeBlock() {}, removeBlock() {}, releaseInput() {}, getBlocksArr: () => [] };
    const box = document.body.appendChild(document.createElement('div')), host = box.appendChild(document.createElement('div')); box.style.cssText = 'overflow-y:' + overflow + ';padding:16px'; let tall = height; Object.defineProperty(box, 'clientHeight', { get: () => tall }); box.scrollTop = 90;
    root = ReactDOMClient.createRoot(host); React.act(() => root.render(React.createElement(() => cfg.render(makeCtx({ toolData: { _threeLoaded: true, geometryWorld: { worldActive: true, activeLesson: 'volumeExplorer', _introShownOnce: true, tutorialDismissed: true, showLessonIntro: false, touchMode: false } } })))));
    const space = host.querySelector('#geoworld-fs-workspace'); return { box, space, host, size: () => [space.style.getPropertyValue('--gw-fit-height'), space.getAttribute('data-gw-fitted')], resize: (h) => { tall = h; React.act(() => observers.forEach((o) => o.gone || o.cb([]))); } };
  }
  it('takes the height of the box, scrolls back to the top, and follows when the window changes', () => {
    const m = mount(700); expect([m.size(), m.box.scrollTop]).toEqual([['668px', 'true'], 0]); m.resize(900); expect(m.size()[0]).toBe('868px'); m.resize(241); expect([m.size()[0], m.box.scrollTop]).toEqual(['241px', 16]);
  });
  it('is left alone where nothing scrolls around it', () => expect(mount(700, 'visible').size()).toEqual(['', null]));
  it('watches the box, and stops when the tool closes', () => { const m = mount(700), mine = observers.filter((o) => o.seen.includes(m.box)); expect(mine.length).toBeGreaterThan(0); React.act(() => root.unmount()); root = null; expect(mine.every((o) => o.gone)).toBe(true); });
  it('covers the page on a phone that has no full screen, and gives it back', () => {
    delete HTMLElement.prototype.requestFullscreen; const m = mount(700), button = () => [...m.host.querySelectorAll('button')].find((b) => /full ?screen/i.test(b.getAttribute('aria-label') || '')); expect(m.space.getAttribute('data-page-full')).toBeNull();
    React.act(() => button().dispatchEvent(new MouseEvent('click', { bubbles: true }))); expect([m.space.getAttribute('data-page-full'), m.space.getAttribute('data-fullscreen')]).toEqual(['true', 'true']); React.act(() => button().dispatchEvent(new MouseEvent('click', { bubbles: true }))); expect([m.space.getAttribute('data-page-full'), m.space.getAttribute('data-fullscreen')]).toEqual([null, 'false']);
    expect(SOURCE).toMatch(/\[data-page-full="true"\]\{position:fixed!important;inset:0!important/);
  });
});
