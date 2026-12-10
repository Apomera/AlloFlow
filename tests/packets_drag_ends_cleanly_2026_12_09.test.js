// 2026-12-09: a tile drag in the student file (Break it Down, and the same code in Match sounds to letters and
// Unscramble) ends however the press ends. Before, only a release heard by the tile itself removed the floating copy;
// when Safari on a Mac took the press over for its own drag, or the tile lost the press, the copy stayed on screen
// (fixed, on top) into the next activities.
import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const tool = require('../dev-tools/make_word_sounds_packet.cjs');
const { dictionary, core, loader, wordlist, builder } = tool.loadParts();
const BANKS = tool.loadBanks({ shards: false });
const fakeWav = async (uri) => 'data:audio/wav;base64,' + Buffer.concat([Buffer.from('RIFF0000WAVE'), Buffer.from(uri.slice(-48))]).toString('base64');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function openSegmentation() {
  const built = await builder.buildPacket({ seed: 1, createdAt: '2026-12-09', core, dictionary, banks: BANKS, loader, wordlist, toWav: fakeWav,
    showLetters: true, words: ['cat', 'mop', 'bus'], activities: ['segmentation'] });
  const dom = new JSDOM(built.html, { runScripts: 'dangerously', url: 'https://packets.test/file.html' });
  const w = dom.window, d = w.document;
  w.fetch = () => Promise.reject(new Error('offline'));
  w.HTMLMediaElement.prototype.play = function () { setTimeout(() => this.dispatchEvent(new w.Event('ended')), 0); return Promise.resolve(); };
  w.HTMLMediaElement.prototype.pause = function () {};
  const name = d.getElementById('learner-name');
  if (name) name.value = 'Ana';
  const adj = d.getElementById('learner-adj'), ani = d.getElementById('learner-animal');
  if (adj && ani) { adj.value = adj.options[1].value; ani.value = ani.options[1].value; adj.dispatchEvent(new w.Event('change')); }
  d.querySelector('button.primary').click();
  await sleep(60);
  return { dom, w, d };
}
const ptr = (w, type, x, y) => new w.MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0 });
function startDrag(run) {
  const tile = run.d.querySelector('[data-seg-tile]');
  tile.dispatchEvent(ptr(run.w, 'pointerdown', 10, 10));
  tile.dispatchEvent(ptr(run.w, 'pointermove', 40, 40));
  return tile;
}
const ghosts = (d) => d.querySelectorAll('[data-drag-ghost]').length;
const boxTexts = (d) => [...d.querySelectorAll('[data-seg-box]')].map((b) => b.textContent);

describe('Break it Down: a drag always ends', () => {
  it('a release the tile does not hear (heard by the page) still removes the floating copy, and nothing is placed', async () => {
    const run = await openSegmentation();
    run.d.elementFromPoint = () => null;
    const before = boxTexts(run.d);
    startDrag(run);
    expect(ghosts(run.d)).toBe(1);
    run.d.body.dispatchEvent(ptr(run.w, 'pointerup', 40, 40));
    expect(ghosts(run.d)).toBe(0);
    expect(boxTexts(run.d)).toEqual(before);
    run.dom.window.close();
  });

  it('losing the press (lostpointercapture) ends it the same way', async () => {
    const run = await openSegmentation();
    const before = boxTexts(run.d);
    const tile = startDrag(run);
    expect(ghosts(run.d)).toBe(1);
    tile.dispatchEvent(new run.w.Event('lostpointercapture', { bubbles: true }));
    expect(ghosts(run.d)).toBe(0);
    expect(boxTexts(run.d)).toEqual(before);
    run.dom.window.close();
  });

  it('the browser cannot start its own drag mid-drag, and a left-behind copy is cleared by the next drag', async () => {
    const run = await openSegmentation();
    const tile = startDrag(run);
    const nat = new run.w.Event('dragstart', { bubbles: true, cancelable: true });
    tile.dispatchEvent(nat);
    expect(nat.defaultPrevented).toBe(true);
    tile.dispatchEvent(new run.w.Event('lostpointercapture', { bubbles: true }));
    const stray = run.d.createElement('div');
    stray.setAttribute('data-drag-ghost', '');
    run.d.body.appendChild(stray);
    tile.dispatchEvent(ptr(run.w, 'pointerdown', 10, 10));
    expect(stray.isConnected).toBe(false);
    run.d.body.dispatchEvent(ptr(run.w, 'pointerup', 10, 10));
    // With no drag running, a native drag is the browser's own business again.
    const later = new run.w.Event('dragstart', { bubbles: true, cancelable: true });
    tile.dispatchEvent(later);
    expect(later.defaultPrevented).toBe(false);
    run.dom.window.close();
  });

  it('a normal drop on a box still puts the sound there', async () => {
    const run = await openSegmentation();
    const box = run.d.querySelector('[data-seg-box]');
    run.d.elementFromPoint = () => box;
    const before = boxTexts(run.d);
    const tile = startDrag(run);
    tile.dispatchEvent(ptr(run.w, 'pointerup', 40, 40));
    expect(ghosts(run.d)).toBe(0);
    expect(boxTexts(run.d)[0]).not.toBe(before[0]);
    expect(boxTexts(run.d).slice(1)).toEqual(before.slice(1));
    run.dom.window.close();
  });

  it('tiles and boxes cannot be selected or dragged by the browser itself (Safari: -webkit-user-drag)', () => {
    const src = readFileSync('word_sounds_take_home_loader.js', 'utf8');
    expect(src).toContain("[data-seg-tile],[data-seg-box],[data-map-tile],[data-map-slot],[data-ws-tile],[data-ws-box]");
    expect(src).toContain('-webkit-user-drag:none');
    // All three drags (Break it Down, Match sounds to letters, Unscramble) and every new item clear stray copies.
    expect(src.split("doc.addEventListener('pointerup', dragEnd, true);").length - 1).toBe(3);
    expect(src.split("doc.querySelectorAll('[data-drag-ghost]')").length - 1).toBe(4);
  });
});

describe('the app\'s Word Sounds: a drag that ends without a drop is forgotten', () => {
  it('clears the dragged sound on any drag end, on a new word or activity, and on a drop that does not move it', () => {
    const src = readFileSync('word_sounds_module.js', 'utf8');
    expect(src).toContain('React.useEffect(() => { setSegPicked(null); setSegSaid(""); setDraggedItem(null); }, [currentWordSoundsWord, wordSoundsActivity]);');
    expect(src).toContain('window.addEventListener("dragend", clear, true);');
    expect(src).toContain('          applySegMove(draggedItem, targetSource, targetIndex);\n          setDraggedItem(null);\n');
    expect(src).toContain('e.dataTransfer.setData("text/plain", String(source));');
  });
});
