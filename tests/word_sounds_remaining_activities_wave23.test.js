// @vitest-environment jsdom
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import axe from 'axe-core';
import { loadModal } from './helpers/word_sounds_present_harness.js';

let browser;

beforeAll(() => {
  loadModal();
});

afterAll(async () => {
  await browser?.close();
}, 60_000);

async function getBrowser() {
  if (!browser) browser = await chromium.launch({ headless: true });
  return browser;
}

const CONTRAST_HELPER_SOURCE = `
  function parseRgba(str) {
    if (!str) return null;
    const m = str.match(/rgba?\\(\\s*(\\d+(?:\\.\\d+)?)\\s*,\\s*(\\d+(?:\\.\\d+)?)\\s*,\\s*(\\d+(?:\\.\\d+)?)(?:\\s*,\\s*(\\d+(?:\\.\\d+)?))?\\s*\\)/i);
    if (!m) return null;
    return [Number(m[1]), Number(m[2]), Number(m[3]), m[4] === undefined ? 1 : Number(m[4])];
  }
  function blendOver(fg, bg) {
    const a = fg[3];
    return [fg[0] * a + bg[0] * (1 - a), fg[1] * a + bg[1] * (1 - a), fg[2] * a + bg[2] * (1 - a), 1];
  }
  function effectiveBg(el) {
    const layers = [];
    let cur = el;
    while (cur && cur.nodeType === 1) {
      const c = parseRgba(getComputedStyle(cur).backgroundColor);
      if (c && c[3] > 0) layers.push(c);
      if (c && c[3] >= 0.999) break;
      cur = cur.parentElement;
    }
    let acc = [255, 255, 255, 1];
    for (let i = layers.length - 1; i >= 0; i--) acc = blendOver(layers[i], acc);
    return acc;
  }
  function effectiveOpacity(el) {
    let op = 1;
    let cur = el;
    while (cur && cur.nodeType === 1) {
      op *= Number(getComputedStyle(cur).opacity || 1);
      cur = cur.parentElement;
    }
    return op;
  }
  function relLum([r, g, b]) {
    const s = [r, g, b].map(v => {
      const c = v / 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * s[0] + 0.7152 * s[1] + 0.722 * 0 + 0.0722 * s[2];
  }
  function contrastRatio(el) {
    const fgRaw = parseRgba(getComputedStyle(el).color) || [0, 0, 0, 1];
    const op = effectiveOpacity(el);
    const bg = effectiveBg(el);
    const fg = blendOver([fgRaw[0], fgRaw[1], fgRaw[2], fgRaw[3] * op], bg);
    const l1 = relLum(fg), l2 = relLum(bg);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  }
`;

const RT_TOKENS = readFileSync('app_styles_source.jsx', 'utf8')
  .split('\n')
  .filter(line => /^\s*\[data-reading-theme="(?:warm|dim|dark|highContrast)"\]\s*\{.*\}\s*$/.test(line))
  .join('\n');

const UTILITY_SHIM = `
  body{margin:0;padding:18px;font-family:system-ui,-apple-system,sans-serif;line-height:1.45;}
  .theme-dark{background:#0f172a;color:#f8fafc;}
  .theme-contrast{background:#000000;color:#ffff00;}
  ${RT_TOKENS}
  .p-6{padding:1.5rem;} .p-5{padding:1.25rem;} .p-4{padding:1rem;} .p-3{padding:.75rem;} .p-2{padding:.5rem;}
  .px-8{padding-left:2rem;padding-right:2rem;} .px-6{padding-left:1.5rem;padding-right:1.5rem;} .px-5{padding-left:1.25rem;padding-right:1.25rem;} .px-4{padding-left:1rem;padding-right:1rem;} .px-3{padding-left:.75rem;padding-right:.75rem;} .px-2\\.5{padding-left:.625rem;padding-right:.625rem;}
  .py-5{padding-top:1.25rem;padding-bottom:1.25rem;} .py-3{padding-top:.75rem;padding-bottom:.75rem;} .py-2{padding-top:.5rem;padding-bottom:.5rem;} .py-1{padding-top:.25rem;padding-bottom:.25rem;}
  .mb-4{margin-bottom:1rem;} .mb-3{margin-bottom:.75rem;} .mb-2{margin-bottom:.5rem;} .mt-3{margin-top:.75rem;} .mt-2{margin-top:.5rem;} .mt-1{margin-top:.25rem;}
  .w-24{width:6rem;} .h-24{height:6rem;} .w-20{width:5rem;} .h-20{height:5rem;} .w-16{width:4rem;} .h-16{height:4rem;} .w-14{width:3.5rem;} .h-14{height:3.5rem;} .w-12{width:3rem;} .w-6{width:1.5rem;} .h-6{height:1.5rem;}
  .min-h-11{min-height:2.75rem;} .min-w-11{min-width:2.75rem;}
  .rounded-3xl{border-radius:1.5rem;} .rounded-2xl{border-radius:1rem;} .rounded-xl{border-radius:.75rem;} .rounded-lg{border-radius:.5rem;} .rounded-full{border-radius:9999px;}
  .border{border:1px solid #cbd5e1;} .border-2{border:2px solid #cbd5e1;} .border-4{border:4px solid #cbd5e1;} .border-b-4{border-bottom:4px solid #cbd5e1;} .border-dashed{border-style:dashed;}
  .flex{display:flex;} .inline-flex{display:inline-flex;} .inline-block{display:inline-block;} .grid{display:grid;} .grid-cols-2{grid-template-columns:repeat(2,minmax(0,1fr));}
  .flex-col{flex-direction:column;} .flex-wrap{flex-wrap:wrap;} .items-center{align-items:center;} .justify-center{justify-content:center;} .gap-4{gap:1rem;} .gap-3{gap:.75rem;} .gap-2{gap:.5rem;}
  .relative{position:relative;} .absolute{position:absolute;}
  .text-4xl{font-size:2.25rem;} .text-3xl{font-size:1.875rem;} .text-2xl{font-size:1.5rem;} .text-xl{font-size:1.25rem;} .text-lg{font-size:1.125rem;} .text-sm{font-size:.875rem;} .text-xs{font-size:.75rem;}
  .font-black{font-weight:900;} .font-bold{font-weight:700;} .font-semibold{font-weight:600;} .font-medium{font-weight:500;} .underline{text-decoration:underline;} .opacity-80{opacity:.8;} .opacity-50{opacity:.5;}
  .bg-gradient-to-br.from-violet-50{background-color:#f5f3ff;background-image:linear-gradient(to bottom right,#f5f3ff,#eef2ff);}
  .bg-gradient-to-br.from-slate-50{background-color:#f8fafc;background-image:linear-gradient(to bottom right,#f8fafc,#f5f3ff);}
  .bg-white{background-color:#ffffff;} .bg-white\\/60{background-color:rgba(255,255,255,.6);} .bg-white\\/80{background-color:rgba(255,255,255,.8);} .bg-white\\/50{background-color:rgba(255,255,255,.5);}
  .bg-slate-50{background-color:#f8fafc;} .bg-slate-50\\/50{background-color:rgba(248,250,252,.5);} .bg-slate-100{background-color:#f1f5f9;} .bg-slate-200{background-color:#e2e8f0;}
  .bg-indigo-600{background-color:#4f46e5;} .bg-violet-50{background-color:#f5f3ff;} .bg-violet-100{background-color:#ede9fe;} .bg-violet-200{background-color:#ddd6fe;} .bg-violet-600{background-color:#7c3aed;} .bg-violet-700{background-color:#6d28d9;}
  .bg-emerald-50{background-color:#ecfdf5;} .bg-emerald-100{background-color:#d1fae5;} .bg-emerald-700{background-color:#047857;}
  .bg-green-50{background-color:#f0fdf4;} .bg-green-100{background-color:#dcfce7;}
  .bg-red-50{background-color:#fef2f2;} .bg-red-100{background-color:#fee2e2;} .bg-rose-100{background-color:#ffe4e6;} .bg-rose-700{background-color:#be123c;}
  .bg-amber-50{background-color:#fffbeb;} .bg-amber-100{background-color:#fef3c7;} .bg-amber-200{background-color:#fde68a;} .bg-amber-700{background-color:#b45309;}
  .bg-sky-50{background-color:#f0f9ff;} .bg-sky-100{background-color:#e0f2fe;} .bg-sky-700{background-color:#0369a1;}
  .bg-orange-50{background-color:#fff7ed;} .bg-pink-100{background-color:#fce7f3;}
  .text-white{color:#ffffff;} .text-slate-800{color:#1e293b;} .text-slate-700{color:#334155;} .text-slate-600{color:#475569;} .text-slate-500{color:#64748b;}
  .text-violet-600{color:#7c3aed;} .text-violet-700{color:#6d28d9;} .text-violet-800{color:#5b21b6;}
  .text-emerald-700{color:#047857;} .text-emerald-800{color:#065f46;} .text-green-700{color:#15803d;} .text-green-500{color:#16a34a;}
  .text-rose-700{color:#be123c;} .text-red-700{color:#b91c1c;} .text-red-900{color:#7f1d1d;}
  .text-amber-700{color:#b45309;} .text-amber-800{color:#92400e;} .text-amber-900{color:#78350f;}
  .text-sky-700{color:#0369a1;} .text-pink-700{color:#be185d;}
  button,input,select,textarea{font:inherit;}
`;

describe('Wave 23: Remaining Word Sounds activities, Mic overlays, Card inheritance & Edit Mode parity', () => {
  it('contains all Wave 23 light-mode contrast fixes, aria-labels, and semantic hooks in source', () => {
    const wsSrc = readFileSync('word_sounds_module.js', 'utf8');
    // Light-mode contrast upgrades verified in source
    expect(wsSrc).toContain('text-xs font-semibold text-amber-800 uppercase tracking-wide mb-2');
    expect(wsSrc).toContain('"text-sm text-amber-800" },\n                  ts("word_sounds.spelling_bee_subtitle")');
    expect(wsSrc).toContain('"text-sm text-emerald-700" },\n                  ts("word_sounds.missing_letter_subtitle")');
    expect(wsSrc).toContain('text-xs font-medium text-violet-700 mt-1');
    expect(wsSrc).toContain('bg-violet-100 text-violet-700 hover:bg-violet-200 transition-colors font-bold text-sm');
    expect(wsSrc).toContain('inline-flex flex-col items-center text-sm opacity-80');
    expect(wsSrc).toContain('bg-amber-100 text-amber-800');
    // Semantic hooks across all remaining activities & edit mode
    for (const hook of [
      'data-ws-mic-review',
      'data-ws-mic-btn',
      'data-ws-play-prompt',
      'data-ws-read-prompt-btn',
      'data-ws-missing-box',
      'data-ws-missing-option',
      'data-ws-syllable-card',
      'data-ws-syllable-count',
      'data-ws-syllable-btn',
      'data-ws-syllable-blend-card',
      'data-ws-syllable-pill',
      'data-ws-option-hear',
      'data-ws-manip-card',
      'data-ws-manip-badge',
      'data-ws-ortho-bank',
      'data-ws-ortho-tile',
      'data-ws-spell-clear',
      'data-ws-real-rec-btn',
      'data-ws-family-pill',
      'data-ws-family-count',
      'data-ws-family-tray',
      'data-ws-family-overlay',
      'data-ws-family-wrong',
      'data-ws-bank-hear',
      'data-ws-seg-tray',
      'data-ws-rhyme-pill',
      'data-ws-count-dropzone',
      'data-ws-decode-target',
      'data-ws-sm-slot',
      'data-ws-edit-box',
      'data-ws-edit-correct-btn',
    ]) {
      expect(wsSrc, `missing hook ${hook}`).toContain(hook);
    }
  });

  it('passes >= 4.5:1 contrast & 0 axe violations across all 7 themes for every remaining Word Sounds activity and overlay', async () => {
    const wsCss = document.getElementById('ws-a11y-css')?.textContent || '';

    const html = `
      <main>
      <div class="word-sounds-root">
        <div class="bg-white rounded-2xl p-6 flex flex-col gap-4" data-ws-task-area="true">
          <h1 class="text-xl font-black text-slate-800">Word Sounds Practice</h1>

          <!-- Shared Prompt & Word Reveal -->
          <div class="flex flex-wrap items-center gap-3">
            <button type="button" data-ws-play-prompt="true" data-test="prompt-play" class="flex flex-col items-center p-4 rounded-2xl bg-white/60">
              <span data-test="prompt-word" class="text-2xl font-bold text-violet-700">sunshine</span>
              <span data-test="prompt-tap" class="text-xs font-medium text-violet-700 mt-1">Tap to hear</span>
            </button>
            <button type="button" data-ws-read-prompt-btn="true" data-test="prompt-read" aria-label="Read instructions" class="min-h-11 min-w-11 p-2 rounded-full text-slate-600">Hear</button>
            <button type="button" data-testid="word-sounds-word-reveal" data-test="word-reveal" class="min-h-11 px-4 py-2 rounded-full border bg-white text-sm font-semibold text-slate-600">Show word</button>
            <button type="button" data-ws-real-rec-btn="true" data-test="real-rec" class="min-h-11 px-3 py-1 rounded-full bg-white text-violet-700 border text-xs font-semibold">Real recording</button>
          </div>

          <!-- Mic Review & Voice Input Overlay -->
          <section data-ws-mic-review="true" aria-label="Check what I heard" class="p-4 rounded-xl border-2 bg-violet-50 text-slate-800">
            <p data-test="mic-heard" class="font-semibold">I heard: “cat”</p>
            <div class="flex flex-wrap gap-2 mt-2">
              <button type="button" data-test="mic-use" class="min-h-11 px-4 py-2 rounded-lg bg-violet-700 text-white font-semibold">Use this answer</button>
              <button type="button" data-test="mic-retry" class="min-h-11 px-4 py-2 rounded-lg bg-white border font-semibold">Try again</button>
              <button type="button" data-test="mic-buttons" class="min-h-11 px-4 py-2 rounded-lg bg-white border font-semibold">Use buttons</button>
            </div>
          </section>
          <div class="flex flex-wrap items-center gap-3">
            <button type="button" data-ws-mic-btn="idle" data-test="mic-idle" class="w-16 h-16 rounded-full bg-white text-violet-700 border-4 font-bold">Mic</button>
            <button type="button" data-ws-mic-btn="listening" data-test="mic-listen" aria-pressed="true" class="w-16 h-16 rounded-full bg-rose-700 text-white font-bold">Stop</button>
            <span data-ws-rhyme-pill="true" data-test="rhyme-pill" class="inline-block px-4 py-2 bg-violet-100 rounded-full text-violet-800 font-bold">rhymes with "cat"</span>
          </div>

          <!-- Missing Letter -->
          <div class="flex flex-col gap-2">
            <p data-test="ml-sub" class="text-sm text-emerald-700">Fill in the missing letter</p>
            <div class="flex flex-wrap items-center gap-2">
              <button type="button" data-test="ml-hear" class="min-h-11 px-4 py-2 bg-emerald-100 rounded-full text-emerald-700 font-medium">Hear the word</button>
              <div data-ws-missing-box="given" data-test="ml-given" class="w-12 h-14 border-2 rounded-lg flex items-center justify-center text-2xl font-bold bg-white text-slate-700">C</div>
              <div data-ws-missing-box="blank" data-test="ml-blank" class="w-12 h-14 border-2 border-dashed rounded-lg flex items-center justify-center text-2xl font-bold bg-emerald-50 text-emerald-700">?</div>
              <button type="button" data-ws-missing-option="true" data-test="ml-opt-idle" aria-pressed="false" class="w-14 h-14 border-2 rounded-xl text-2xl font-bold bg-white text-slate-600">A</button>
              <button type="button" data-ws-missing-option="true" data-test="ml-opt-sel" aria-pressed="true" class="w-14 h-14 border-2 rounded-xl text-2xl font-bold bg-emerald-100 text-emerald-700">E</button>
              <button type="button" data-test="ml-check" class="min-h-11 px-6 py-2 rounded-xl font-bold bg-emerald-700 text-white">Check Answer</button>
            </div>
          </div>

          <!-- Syllable Counting & Syllable Blending -->
          <div data-ws-syllable-card="true" class="bg-amber-50 border rounded-2xl p-4 flex flex-wrap items-center gap-3">
            <p data-test="sc-prompt" class="text-xs font-semibold text-amber-800">Tap once for each syllable you hear</p>
            <button type="button" data-ws-syllable-btn="true" data-test="sc-teacher" class="min-h-11 rounded-full border px-4 py-2 font-semibold text-amber-900">Teacher has said the word</button>
            <div data-ws-syllable-count="true" data-test="sc-count" class="w-16 h-16 rounded-full bg-amber-50 border-4 text-2xl font-black text-amber-800 flex items-center justify-center">2</div>
            <button type="button" data-ws-syllable-btn="true" data-test="sc-undo" class="min-h-11 rounded-lg border px-3 py-2 text-sm text-amber-900">Undo last tap</button>
            <button type="button" data-test="sc-reset" class="min-h-11 rounded-lg px-3 py-2 text-sm text-slate-600 underline">Reset</button>
            <button type="button" data-test="sc-submit" class="min-h-11 px-6 py-2 bg-amber-700 text-white rounded-xl font-bold">Submit</button>
          </div>
          <div data-ws-syllable-blend-card="true" class="bg-sky-50 border rounded-2xl p-4 flex flex-wrap items-center gap-3">
            <span data-ws-compound-topup-badge="true" data-test="sb-badge" class="px-3 py-1 rounded-full bg-amber-50 border text-xs font-semibold text-amber-900">Compound practice</span>
            <p data-test="sb-prompt" class="font-semibold text-sky-700">Listen to the syllables</p>
            <div data-ws-syllable-pill="idle" data-test="sb-pill-idle" class="px-4 py-2 rounded-xl text-xl font-bold bg-white border-2 text-sky-700">sun</div>
            <div data-ws-syllable-pill="active" data-test="sb-pill-active" class="px-4 py-2 rounded-xl text-xl font-bold bg-sky-700 text-white">shine</div>
            <button type="button" data-test="sb-play" class="min-h-11 px-4 py-2 bg-sky-100 text-sky-700 rounded-full font-semibold">Play Syllables</button>
            <button type="button" data-ws-option-hear="true" data-test="sb-opt-hear" aria-label="Hear sunshine" class="min-h-11 min-w-11 px-3 py-1 text-sky-700 rounded-lg">Hear</button>
          </div>

          <!-- OrthographyView -->
          <div class="flex flex-col gap-3">
            <div class="flex flex-wrap items-center gap-2">
              <input data-ws-spell-input="true" data-test="ortho-input" aria-label="Spell the word" type="text" value="cat" class="px-4 py-2 text-2xl font-bold rounded-2xl border-4 bg-white text-slate-800" />
              <input data-ws-spell-input="true" data-test="ortho-ok" aria-label="Correct spelling" type="text" value="cat" class="px-4 py-2 text-2xl font-bold rounded-2xl border-4 bg-green-50 text-green-700" />
              <input data-ws-spell-input="true" data-test="ortho-err" aria-label="Incorrect spelling" type="text" value="kat" class="px-4 py-2 text-2xl font-bold rounded-2xl border-4 bg-red-50 text-red-700" />
              <button type="button" data-ws-spell-clear="true" data-test="ortho-clear" aria-label="Clear spelling" class="min-h-11 min-w-11 p-2 text-slate-600">X</button>
              <button type="button" data-ws-delete-letter="true" data-test="ortho-del" aria-label="Delete letter" class="min-h-11 min-w-11 p-2 text-slate-600">Del</button>
              <button type="button" data-test="ortho-check" class="min-h-11 px-6 py-2 rounded-full font-bold bg-indigo-600 text-white">Check Spelling</button>
            </div>
            <div data-ws-ortho-bank="true" class="bg-slate-50/50 p-4 rounded-3xl border flex flex-wrap gap-2">
              <div data-ws-ortho-tile="true" data-test="ortho-tile" role="button" tabindex="0" class="w-12 h-14 bg-white rounded-xl border-b-4 text-2xl font-bold text-slate-600 flex items-center justify-center">a</div>
              <div data-ws-ortho-tile="true" role="button" tabindex="0" class="w-12 h-14 bg-white rounded-xl border-b-4 text-2xl font-bold text-slate-600 flex items-center justify-center">b</div>
            </div>
          </div>

          <!-- WordFamiliesView / Sound Sort (includes inline style="background-color: white") -->
          <div class="flex flex-col gap-3">
            <div class="flex flex-wrap items-center gap-3">
              <div data-ws-family-pill="true" class="inline-flex items-center gap-3 bg-white px-4 py-2 rounded-full border">
                <span data-test="wf-lbl" class="text-xs font-bold text-slate-600">Sound Sort</span>
                <span data-test="wf-fam" class="text-xl font-black text-violet-600">-at</span>
              </div>
              <div data-ws-family-count="true" data-test="wf-count" class="bg-violet-100 text-violet-700 px-3 py-1 rounded-full text-sm font-bold">1 / 3 found</div>
              <span data-ws-family-wrong="true" data-test="wf-wrong" class="inline-block bg-rose-100 text-rose-700 px-4 py-2 rounded-full text-sm font-bold">“dog” doesn't match</span>
            </div>
            <div data-ws-family-tray="active" data-test="wf-tray" class="bg-white rounded-3xl border-4 p-4 relative" style="background-color: white;">
              <div class="bg-violet-700 text-white px-4 py-2 rounded-xl font-bold inline-block" data-test="wf-found">cat</div>
              <div data-ws-family-overlay="true" class="p-3 rounded-xl bg-white/50 mt-2">
                <div data-test="wf-complete" class="bg-green-100 text-green-700 px-4 py-2 rounded-2xl font-black text-xl inline-block border-4">All Matched!</div>
              </div>
            </div>
            <div class="flex flex-wrap items-center gap-2" data-ws-word-bank="true">
              <button type="button" data-test="wf-hear-all" class="min-h-11 px-4 py-2 rounded-full bg-violet-100 text-violet-700 font-bold text-sm">Hear All Words</button>
              <button type="button" data-ws-bank-hear="true" data-test="wf-hear-one" aria-label="Hear hat" class="min-w-11 min-h-11 p-2 rounded-full text-violet-700">Hear</button>
              <button type="button" data-ws-bank-pick="true" data-test="wf-pick-idle" class="min-h-11 px-4 py-2 rounded-xl text-lg font-bold border-b-4 bg-white text-slate-700">hat</button>
              <button type="button" data-ws-bank-pick="true" data-test="wf-pick-active" class="min-h-11 px-4 py-2 rounded-xl text-lg font-bold border-b-4 bg-violet-200 text-violet-800">mat</button>
              <button type="button" data-ws-bank-pick="true" data-test="wf-pick-shake" class="min-h-11 px-4 py-2 rounded-xl text-lg font-bold border-b-4 bg-red-100 text-red-700">dog</button>
            </div>
          </div>

          <!-- Segmentation, Counting Dropzone, Manipulation & .ws-card child-span inheritance -->
          <div class="flex flex-wrap items-center gap-3">
            <div data-ws-seg-tray="true" class="flex gap-2 p-3 bg-slate-50 rounded-2xl border-2 border-dashed">
              <div data-seg-box="0" role="button" tabindex="0" aria-label="Empty box 1" class="w-20 h-20 rounded-2xl flex items-center justify-center bg-white border-2 text-slate-700">
                <span data-test="seg-drop" class="inline-flex flex-col items-center text-sm opacity-80">Drop</span>
              </div>
              <div data-seg-box="1" data-test="seg-filled" class="w-20 h-20 rounded-2xl flex items-center justify-center bg-violet-50 border-2 text-slate-800 font-bold">/a/</div>
              <div data-seg-box="2" data-test="seg-err" class="w-20 h-20 rounded-2xl flex items-center justify-center bg-red-50 border-2 text-red-900 font-bold">/t/</div>
            </div>
            <div data-seg-pool="" class="flex gap-2 p-2">
              <button type="button" data-test="seg-chip" class="w-16 h-16 rounded-full bg-violet-50 border-2 text-slate-800 font-bold text-xl">/k/</button>
            </div>
            <div data-ws-count-dropzone="true" class="p-4 rounded-3xl border-4 border-dashed bg-violet-50">
              <div data-test="count-pill" class="bg-white/80 px-3 py-1 rounded-full text-sm font-bold text-violet-600 border">Drag a number here</div>
            </div>
          </div>

          <div data-ws-manip-card="true" class="bg-gradient-to-br from-violet-50 border-2 rounded-2xl p-4 flex flex-wrap items-center gap-3">
            <span data-ws-manip-badge="true" data-test="manip-badge" class="inline-flex px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800">Phoneme Substitution</span>
            <p data-test="manip-text" class="text-slate-700 font-semibold text-lg">Say cat without /k/</p>
            <button type="button" data-test="manip-listen" class="min-h-11 px-4 py-2 bg-violet-100 text-violet-700 rounded-full text-sm font-medium">Listen Again</button>
          </div>

          <!-- .ws-card inner span inheritance + Rhyme/Blend listen buttons -->
          <div class="flex flex-wrap items-center gap-3" data-ws-cards="true">
            <button type="button" class="ws-card p-4 rounded-2xl bg-white border-2" data-ws-card="true" data-ws-card-state="idle">
              <span data-test="card-idle-span" class="text-lg font-bold text-slate-700">Option 1</span>
            </button>
            <button type="button" class="ws-card p-4 rounded-2xl bg-violet-100 border-2" data-ws-card="true" data-ws-card-state="selected">
              <span data-test="card-sel-span" class="text-lg font-bold text-slate-700">Option 2</span>
            </button>
            <button type="button" class="ws-card p-4 rounded-2xl bg-emerald-50 border-2" data-ws-card="true" data-ws-card-state="correct">
              <span data-test="card-ok-span" class="text-sm text-slate-600">Sound 3</span>
            </button>
            <button type="button" data-test="rhyme-listen" aria-label="Listen rhyme" class="min-h-11 min-w-11 rounded-full bg-orange-50 text-slate-600 p-2">Hear</button>
            <button type="button" data-test="blend-listen" aria-label="Listen blend" class="min-h-11 min-w-11 rounded-xl bg-pink-100 text-pink-700 p-2">Hear</button>
          </div>

          <!-- Decoding & Sentence Match -->
          <div class="flex flex-wrap items-center gap-4">
            <div data-ws-decode-target="idle" data-test="dec-idle" class="text-3xl font-black px-5 py-2 rounded-2xl border-2 border-dashed text-slate-800">sun</div>
            <div data-ws-decode-target="over" data-test="dec-over" class="text-3xl font-black px-5 py-2 rounded-2xl border-2 border-dashed bg-violet-50 text-violet-800">hat</div>
            <p data-ws-story-card="true" data-test="sm-story" class="text-xl font-black text-slate-800 bg-gradient-to-br from-slate-50 rounded-2xl border px-4 py-3">The cat sat on the mat.</p>
            <button type="button" data-ws-sm-slot="empty" aria-label="Slot 1 empty" class="relative w-20 h-20 rounded-2xl border-2 border-dashed bg-slate-50 flex items-center justify-center">
              <span data-test="sm-badge" class="w-6 h-6 rounded-full bg-violet-600 text-white text-xs font-bold flex items-center justify-center">1</span>
              <span data-test="sm-q" class="text-2xl text-slate-600">?</span>
            </button>
          </div>

          <!-- Teacher Edit Mode -->
          <div data-ws-edit-box="true" class="bg-amber-50 p-4 rounded-2xl border-2 flex flex-wrap items-center gap-3">
            <h2 data-test="edit-title" class="font-bold text-amber-800">Edit Word Family</h2>
            <button type="button" data-ws-edit-correct-btn="true" data-test="edit-star" aria-label="Correct answer" class="min-h-11 min-w-11 p-1 rounded-full text-green-700">OK</button>
            <input data-test="edit-input" aria-label="Family word" value="cat" class="px-3 py-2 rounded-lg border font-bold text-slate-700 bg-white" />
            <button type="button" data-test="edit-add" class="min-h-11 px-4 py-2 border-2 border-dashed rounded-lg text-amber-800 text-sm font-bold">+ Add Distractor</button>
          </div>
        </div>
      </div>
      </main>
    `;

    const targets = [
      '[data-test="prompt-word"]',
      '[data-test="prompt-tap"]',
      '[data-test="prompt-read"]',
      '[data-test="word-reveal"]',
      '[data-test="real-rec"]',
      '[data-test="mic-heard"]',
      '[data-test="mic-use"]',
      '[data-test="mic-retry"]',
      '[data-test="mic-buttons"]',
      '[data-test="mic-idle"]',
      '[data-test="mic-listen"]',
      '[data-test="rhyme-pill"]',
      '[data-test="ml-sub"]',
      '[data-test="ml-hear"]',
      '[data-test="ml-given"]',
      '[data-test="ml-blank"]',
      '[data-test="ml-opt-idle"]',
      '[data-test="ml-opt-sel"]',
      '[data-test="ml-check"]',
      '[data-test="sc-prompt"]',
      '[data-test="sc-teacher"]',
      '[data-test="sc-count"]',
      '[data-test="sc-undo"]',
      '[data-test="sc-reset"]',
      '[data-test="sc-submit"]',
      '[data-test="sb-badge"]',
      '[data-test="sb-prompt"]',
      '[data-test="sb-pill-idle"]',
      '[data-test="sb-pill-active"]',
      '[data-test="sb-play"]',
      '[data-test="sb-opt-hear"]',
      '[data-test="ortho-input"]',
      '[data-test="ortho-ok"]',
      '[data-test="ortho-err"]',
      '[data-test="ortho-clear"]',
      '[data-test="ortho-del"]',
      '[data-test="ortho-check"]',
      '[data-test="ortho-tile"]',
      '[data-test="wf-lbl"]',
      '[data-test="wf-fam"]',
      '[data-test="wf-count"]',
      '[data-test="wf-wrong"]',
      '[data-test="wf-found"]',
      '[data-test="wf-complete"]',
      '[data-test="wf-hear-all"]',
      '[data-test="wf-hear-one"]',
      '[data-test="wf-pick-idle"]',
      '[data-test="wf-pick-active"]',
      '[data-test="wf-pick-shake"]',
      '[data-test="seg-drop"]',
      '[data-test="seg-filled"]',
      '[data-test="seg-err"]',
      '[data-test="seg-chip"]',
      '[data-test="count-pill"]',
      '[data-test="manip-badge"]',
      '[data-test="manip-text"]',
      '[data-test="manip-listen"]',
      '[data-test="card-idle-span"]',
      '[data-test="card-sel-span"]',
      '[data-test="card-ok-span"]',
      '[data-test="rhyme-listen"]',
      '[data-test="blend-listen"]',
      '[data-test="dec-idle"]',
      '[data-test="dec-over"]',
      '[data-test="sm-story"]',
      '[data-test="sm-badge"]',
      '[data-test="sm-q"]',
      '[data-test="edit-title"]',
      '[data-test="edit-star"]',
      '[data-test="edit-input"]',
      '[data-test="edit-add"]',
    ];

    const themes = [
      { name: 'light', htmlAttr: '', bodyClass: '' },
      { name: 'rt-warm', htmlAttr: 'data-reading-theme="warm"', bodyClass: '' },
      { name: 'rt-dim', htmlAttr: 'data-reading-theme="dim"', bodyClass: '' },
      { name: 'rt-dark', htmlAttr: 'data-reading-theme="dark"', bodyClass: '' },
      { name: 'rt-highContrast', htmlAttr: 'data-reading-theme="highContrast"', bodyClass: '' },
      { name: 'theme-dark', htmlAttr: '', bodyClass: 'theme-dark' },
      { name: 'theme-contrast', htmlAttr: '', bodyClass: 'theme-contrast' },
    ];

    const b = await getBrowser();
    const page = await b.newPage({ viewport: { width: 1280, height: 1200 } });

    try {
      for (const theme of themes) {
        await page.setContent(`<!doctype html><html lang="en" ${theme.htmlAttr}><head><meta charset="utf-8"><title>Wave 23</title><style>${UTILITY_SHIM}\n${wsCss}</style></head><body class="${theme.bodyClass}">${html}</body></html>`, { waitUntil: 'load' });
        await page.addScriptTag({ content: axe.source + '\n' + CONTRAST_HELPER_SOURCE });

        const report = await page.evaluate(async ({ selectors, themeName }) => {
          const failures = [];
          for (const sel of selectors) {
            const el = document.querySelector(sel);
            if (!el) { failures.push(`missing ${sel}`); continue; }
            const ratio = contrastRatio(el);
            if (ratio < 4.5) {
              const cs = getComputedStyle(el);
              failures.push(`${sel} contrast ${ratio.toFixed(2)}:1 (fg=${cs.color}, bg=${cs.backgroundColor}, effBg=${JSON.stringify(effectiveBg(el))})`);
            }
          }
          // Verify inline style="background-color: white" on [data-ws-family-tray] is overridden in non-light themes
          const trayBg = getComputedStyle(document.querySelector('[data-test="wf-tray"]')).backgroundColor;
          if (themeName !== 'light' && trayBg === 'rgb(255, 255, 255)') {
            failures.push(`wf-tray stayed white (${trayBg}) in ${themeName}`);
          }
          const axeRes = await window.axe.run(document, {
            runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] },
          });
          return {
            failures,
            axeViolations: axeRes.violations.map(v => `${v.id}: ${v.nodes.map(n => n.target.join(' ')).join(', ')}`),
          };
        }, { selectors: targets, themeName: theme.name });

        expect(report.failures, `${theme.name} contrast/bg failures`).toEqual([]);
        expect(report.axeViolations, `${theme.name} axe violations`).toEqual([]);
      }
    } finally {
      await page.close();
    }
  }, 60_000);
});
