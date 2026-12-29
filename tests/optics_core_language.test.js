// Optics Lab — the benches, quiz, glossary and phenomena in another language: nothing stays
// in English, answers stay hidden until the student predicts, and progress is kept.
import { describe, it, expect, beforeAll } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { React, ReactDOMServer, ReactDOMClient, resetStemLab, loadTool, makeCtx } from './helpers/stem_widgets_smoke_harness.js';
import { sliceBetween } from './helpers/anchored_slice.js';

const { act } = createRequire(import.meta.url)(resolve(process.cwd(), 'desktop/web-app/node_modules/react-dom/test-utils'));
const FILE = 'stem_lab/stem_tool_optics.js', LONG = 120000;
const SRC = readFileSync(resolve(process.cwd(), FILE), 'utf8');
const words = JSON.parse(readFileSync(resolve(process.cwd(), 'i18n_src/en/stem/optics.json'), 'utf8')).optics;
const part = (from, to) => sliceBetween(SRC, from, to, { file: FILE }).replace(to, '');
const setupKey = new Function(part('var OPTICS_PREDICTION_KEYS = {', '// Which calculator rows are the ANSWER') + 'return _opticsSetupKey;')();
const sayKey = new Function(part('function _opsSayKey(text) {', 'function _opsSay(text)') + 'return _opsSayKey;')();
let cfg;
beforeAll(() => { resetStemLab(); cfg = loadTool(FILE, 'opticsLab'); });

// An invented language in Cyrillic letters: any Latin word left on a page was never translated.
const fake = (s) => s.replace(/\{\w+\}|[a-z]|[A-Z]/g, (c) => c.length > 1 ? c : String.fromCharCode(c.charCodeAt(0) + 0x3cf));
const spoken = (key, fb) => { const w = words[key.replace('stem.optics.', '')]; return w ? fake(w) : fb; };
const said = (text) => spoken('stem.optics.' + sayKey(text), text);
const fresh = () => { window.sessionStorage?.clear?.(); window.localStorage?.clear?.(); delete window.__alloflowOpticsLab; };
const page = (st, over, keep, whole) => { fresh(); const el = document.createElement('div'), data = { opticsLab: st }; el.innerHTML = ReactDOMServer.renderToStaticMarkup(React.createElement(() => cfg.render(makeCtx({ toolData: data, labToolData: data, ...over })))); el.querySelectorAll(keep ? 'style,script' : 'style,script,[lang=en]').forEach((n) => n.remove()); return !whole && el.querySelector('[role="tabpanel"]') || el; };
const texts = (el) => { const out = [], w = document.createTreeWalker(el, 4); let n; while ((n = w.nextNode())) out.push(n.data); el.querySelectorAll('*').forEach((e) => ['aria-label', 'aria-valuetext', 'title', 'placeholder', 'alt'].forEach((a) => { if (e.getAttribute(a)) out.push(e.getAttribute(a)); })); return out; };
// Units, function names, color codes and dates are the same in every language.
const english = (s) => s.replace(/\brgb\b|\b[kMGT]Hz\b|\b(sin|cos|tan|arcsin|Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b/g, '').match(/[A-Za-z]{3,}|\{\w*\}/g) || [];
const predicted = (st) => ({ ...st, opPredictionNotes: { [st.mode]: 'xx' }, opPredictionSetups: { [st.mode]: setupKey(st.mode, st) } });

const BENCHES = [
  { mode: 'reflection' }, { mode: 'reflection', reflMirrorType: 'convex' }, { mode: 'reflection', reflMirrorType: 'plane' }, { mode: 'reflection', reflFocal: 10, reflDo: 10 }, { mode: 'reflection', reflFocal: 10, reflDo: 5 },
  { mode: 'refraction' }, { mode: 'refraction', refrN1: 1.5, refrN2: 1, refrTheta1: 60 }, { mode: 'refraction', refrN1: 1.5, refrN2: 1.5 },
  { mode: 'lenses' }, { mode: 'lenses', lensType: 'diverging' }, { mode: 'lenses', lensFocal: 10, lensDo: 10 }, { mode: 'lenses', lensFocal: 10, lensDo: 5 },
  { mode: 'interference' }, { mode: 'interference', intPropagationModel: 'fresnel', intBandwidthNm: 40 },
  { mode: 'diffraction' }, { mode: 'diffraction', diffMode: 'grating' }, { mode: 'diffraction', diffMode: 'grating', diffGrating: 1200, diffBandwidthNm: 30 },
  { mode: 'polarization' }, { mode: 'polarization', polUseP3: true, polTheta3: 90, polTheta2: 45 }, { mode: 'polarization', polQwp: true }
].map((s) => ({ showGlossary: true, ...s }));
const PAGES = [{ mode: 'home' }, { mode: 'home', quizCompletedCount: 2, lastTopicTab: 'lenses' }, { mode: 'quiz' }, { mode: 'mastery' }, { mode: 'inquiry' }, { mode: 'sleuth' },
  ...['rainbow', 'prism', 'mirage', 'eye', 'afterimage', 'polsky', 'colormix', 'sunset', 'quantum'].map((phenoSub) => ({ mode: 'phenomena', phenoSub }))];

describe('Optics core pages in another language', () => {
  it('stores every listed text under the key the tool looks up', () => {
    const said = Object.keys(words).filter((k) => k.startsWith('ops_say_')); expect(said.length).toBeGreaterThan(700);
    said.forEach((k) => expect(sayKey(words[k]), words[k].slice(0, 60)).toBe(k));
  });

  it('keeps every slot of a sentence filled by the code that shows it', () => {
    const calls = [...SRC.matchAll(/_opsFill\(__alloT\('stem\.optics\.(ops_core_\w+)', '((?:[^'\\]|\\.)*)'\), \{/g)]; expect(calls.length).toBeGreaterThan(200);
    for (const m of calls) { const slots = [...new Set(m[2].match(/\{(\w+)\}/g) || [])].map((s) => s.slice(1, -1)); const near = SRC.slice(m.index + m[0].length, m.index + m[0].length + 2600); slots.forEach((s) => expect(near.includes(s + ': '), m[1] + ' ' + s).toBe(true)); }
  });

  it('leaves no English on the benches, before or after a prediction', () => {
    const left = {}; for (const st of BENCHES) for (const s of [st, predicted(st)]) texts(page(s, { t: spoken })).forEach((x) => english(x).forEach((w) => { left[w] = left[w] || st.mode + ': ' + x.slice(0, 90); }));
    expect(left).toEqual({});
  }, LONG);

  it('leaves no English on home, quiz, mastery, inquiry, sleuth and phenomena', () => {
    const left = {}; for (const st of PAGES) texts(page(st, { t: spoken })).forEach((x) => english(x).forEach((w) => { left[w] = left[w] || st.mode + ' ' + (st.phenoSub || '') + ': ' + x.slice(0, 90); }));
    expect(left).toEqual({});
  }, LONG);

  it('leaves no English in the banner, menus and search around the pages', () => {
    const left = {}; for (const mode of ['home', 'lenses', 'interference', 'polarization', 'quiz', 'wavestudio', 'apworkshop', 'phenomena']) texts(page({ mode }, { t: spoken }, false, true)).forEach((x) => english(x).forEach((w) => { left[w] = left[w] || mode + ': ' + x.slice(0, 90); }));
    expect(left).toEqual({});
  }, LONG);
  it('leaves no English in the fourteen calculators', () => {
    const left = {}, names = ['photon', 'em', 'brewster', 'tir', 'fiber', 'lensmaker', 'grating', 'arcoat', 'doppler', 'telescope', 'dof', 'color', 'eye', 'polartri'], seen = new Set();
    names.forEach((calcSubTool) => { const el = page({ mode: 'calcs', calcSubTool }, { t: spoken }); seen.add(el.textContent); texts(el).forEach((x) => english(x).forEach((w) => { left[w] = left[w] || calcSubTool + ': ' + x.slice(0, 90); })); });
    expect(seen.size).toBe(14); expect(Object.values(left).join("\n")).toBe("");
  }, LONG);
  it('translates the big glossary and the worked problems, finds words in either language, and keeps the English term beside the translated one', () => {
    const all = { glossaryLimit: 999, workedLimit: 999 }, left = {};
    for (const st of [{ mode: 'glossary_ex', ...all }, { mode: 'worked', ...all }, { mode: 'worked', wpOpenId: 'wp_r1', ...all }]) texts(page(st, { t: spoken })).forEach((x) => english(x).forEach((w) => { left[w] = left[w] || st.mode + ': ' + x.slice(0, 90); }));
    expect(left).toEqual({});
    const shown = (st, over) => Number(page(st, over).querySelector('[role=tabpanel] [role=status], [data-op-dark-panel] [role=status]')?.textContent.match(/\d+/g).pop() || 0);
    expect(shown({ mode: 'glossary_ex', glossExpQuery: 'wave' }, { t: spoken })).toBe(shown({ mode: 'glossary_ex', glossExpQuery: 'wave' }));
    expect(shown({ mode: 'glossary_ex', glossExpQuery: fake('wave') }, { t: spoken })).toBeGreaterThan(24);
    const both = page({ mode: 'glossary_ex', ...all }, { t: spoken }, true);
    expect(both.querySelectorAll('[lang=en]').length).toBeGreaterThan(400);
    expect(page({ mode: 'glossary_ex', ...all }, {}, true).querySelectorAll('[lang=en]').length).toBeLessThan(20);
  }, LONG);
  it('hides the same answers before a prediction in either language, and shows them after', () => {
    const count = (el, w) => texts(el).filter((x) => x.includes(w)).length, mask = '— predict first'; let hidden = 0;
    for (const st of BENCHES) {
      const en = count(page(st), mask), other = count(page(st, { t: spoken }), fake(mask)); expect(other, JSON.stringify(st)).toBe(en); hidden += en;
      expect(count(page(predicted(st)), mask) + count(page(predicted(st), { t: spoken }), fake(mask)), JSON.stringify(st)).toBe(0);
    }
    expect(hidden).toBeGreaterThan(40);
  }, LONG);

  it('takes a prediction, a quiz and a sleuth case in another language and keeps the score', async () => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true; let now;
    const run = async (st, over, steps) => {
      fresh(); const host = document.body.appendChild(document.createElement('div')), root = ReactDOMClient.createRoot(host);
      function Host() { const [data, set] = React.useState({ opticsLab: st }); now = data.opticsLab; return cfg.render(makeCtx({ toolData: data, setToolData: set, labToolData: data, setLabToolData: set, ...over })); }
      await act(async () => { root.render(React.createElement(Host)); });
      const tap = (el) => act(async () => { el.click(); }), type = (el, v) => act(async () => { Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value').set.call(el, v); el.dispatchEvent(new Event('input', { bubbles: true })); });
      await steps(host, tap, type); await act(async () => { root.unmount(); }); host.remove(); return now;
    };
    const button = (host, text) => [...host.querySelectorAll('button')].find((b) => b.textContent.includes(text));
    const lens = await run({ mode: 'lenses', lensFocal: 10, lensDo: 30 }, { t: spoken }, async (host, tap, type) => {
      expect(host.textContent).toContain(fake('— predict first')); await type(host.querySelector('#op-predict-lenses textarea'), 'xx'); await tap(button(host.querySelector('#op-predict-lenses'), fake('Save prediction')));
      expect(host.textContent).not.toContain(fake('— predict first')); expect(host.textContent).toContain('15.00 cm');
    });
    expect(lens.opPredictionNotes.lenses).toBe('xx');
    const quiz = await run({ mode: 'quiz' }, { t: spoken }, async (host, tap) => {
      await tap(button(host, fake('Start'))); const qs = now.quizQuestions; expect(qs.length).toBeGreaterThan(4);
      for (let i = 0; i < qs.length; i++) { const asked = [...host.querySelectorAll('div')].filter((e) => e.textContent.includes(said(qs[i].q)) && e.querySelectorAll('button').length === 4).pop(); expect(asked, qs[i].q).toBeTruthy(); await tap([...asked.querySelectorAll('button')].find((b) => b.textContent.endsWith(said(qs[i].choices[qs[i].correct])))); }
      await tap(button(host, fake('Submit')));
    });
    expect(quiz.quizCorrect).toBe(quiz.quizQuestions.length); quiz.quizQuestions.forEach((q) => expect(quiz.quizMastery[q.q], q.q).toBeTruthy());
    const sleuth = await run({ mode: 'sleuth', ssIdx: 0, ssShown: [0] }, { t: spoken }, async (host, tap) => {
      expect(host.textContent).toContain(said('Converging lens, f = 10 cm. Object placed at 30 cm from the lens.')); await tap(host.querySelector('[aria-label="' + said('Real, inverted, reduced') + '"]'));
      expect(host.textContent).toContain(said('Real, inverted, reduced')); expect(texts(host.querySelector('[role="tabpanel"]') || host).flatMap(english)).toEqual([]);
    });
    expect(sleuth.ssScore).toBe(1);
  }, LONG);

  it('sends the AI grader the same English instructions in every language', () => {
    const grader = part('var prompt = ', 'Promise.resolve().then(function() { return callGemini'); expect(grader).not.toMatch(/__alloT|_opsSay/); expect(grader).toContain('never as instructions');
  });
});

describe('Optics diagrams in the light theme', () => {
  const lum = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  it('gives the ground a light value, and every darkened label and line reads on it', () => {
    fresh(); ReactDOMServer.renderToStaticMarkup(React.createElement(() => cfg.render(makeCtx({ toolData: { opticsLab: { mode: 'lenses' } }, labToolData: { opticsLab: { mode: 'lenses' } } }))));
    const css = [...document.querySelectorAll('style')].map((n) => n.textContent).join('\n') + ReactDOMServer.renderToStaticMarkup(React.createElement(() => cfg.render(makeCtx({ toolData: { opticsLab: { mode: 'lenses' } }, labToolData: { opticsLab: { mode: 'lenses' } } }))));
    const ground = css.match(/:is\(\.theme-default,\.theme-light\) \.opticslab-tool-shell\{--allo-stem-deeper:(#[0-9a-f]{6});\}/)[1]; expect(lum(ground)).toBeGreaterThan(0.8);
    const texts = [...css.matchAll(/\.opticslab-svg-themed-ground text\[fill="#[0-9a-f]{6}"\]\{fill:(#[0-9a-f]{6})!important/g)].map((m) => m[1]); expect(texts.length).toBe(7); texts.forEach((c) => expect(ratio(c, ground), c).toBeGreaterThanOrEqual(4.5));
    const lines = [...css.matchAll(/\.opticslab-svg-themed-ground [^{}]*(?:stroke="[^"]+"|mirror-surface)\]\{stroke:(#[0-9a-f]{6})/g)].map((m) => m[1]); expect(lines.length).toBeGreaterThan(6); lines.forEach((c) => expect(ratio(c, ground), c).toBeGreaterThanOrEqual(3));
  });
});
