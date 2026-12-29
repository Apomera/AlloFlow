// Optics Lab — learning paths on the start page, the equation trainer, questions at exam
// pace, and the reference library in another language.
import { describe, it, expect, beforeAll, vi } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { React, ReactDOMServer, ReactDOMClient, resetStemLab, loadTool, renderTool, makeCtx } from './helpers/stem_widgets_smoke_harness.js';
import { sliceBetween } from './helpers/anchored_slice.js';

const { act } = createRequire(import.meta.url)(resolve(process.cwd(), 'desktop/web-app/node_modules/react-dom/test-utils'));
const FILE = 'stem_lab/stem_tool_optics.js', LONG = 180000, SRC = readFileSync(resolve(process.cwd(), FILE), 'utf8');
const words = JSON.parse(readFileSync(resolve(process.cwd(), 'i18n_src/en/stem/optics.json'), 'utf8')).optics;
const sayKey = new Function(sliceBetween(SRC, 'function _opsSayKey(text) {', 'function _opsSay(text)', { file: FILE }).replace('function _opsSay(text)', '') + 'return _opsSayKey;')();
let cfg, W, ST;
beforeAll(() => { resetStemLab(); cfg = loadTool(FILE, 'opticsLab'); W = window.AlloOptics.workshop; ST = window.AlloOptics.studios.stations; });

const doc = (html) => { const el = document.createElement('div'); el.innerHTML = html; return el; };
const lab = (st) => ({ opticsLab: st });
const forget = () => { window.sessionStorage?.clear?.(); window.localStorage?.clear?.(); delete window.__alloflowOpticsLab; };
const page = (st) => { forget(); return doc(renderTool('opticsLab', lab(st))); };
const lit = (codes) => { const st = { opStudio: { stations: {} }, opTank: {}, opWorkshop: { labs: {} } }; codes.forEach((c) => { const id = c.slice(2); if (c[0] === 's') st.opStudio.stations[id] = { hits: 1 }; if (c[0] === 'l') st.opWorkshop.labs[id] = { done: true }; }); return st; };
function seeded(n) { return () => { n = (n * 16807) % 2147483647; return n / 2147483647; }; }
// Like the STEM Lab shell: a new page of the tool is a newly built tool, and a state change asked
// for while drawing waits a moment.
function mount(st, over, kept) {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true; if (!kept) forget();
  const awardXP = vi.fn(), host = document.body.appendChild(document.createElement('div')), root = ReactDOMClient.createRoot(host), saved = {}, busy = { on: false }, tick = () => new Promise((done) => setTimeout(done, 5));
  function Tool({ data, set }) { busy.on = true; try { return cfg.render(makeCtx({ toolData: data, setToolData: set, labToolData: data, setLabToolData: set, awardXP, ...over })); } finally { busy.on = false; } }
  function Host() {
    const [data, setData] = React.useState(st ? lab(st) : {}), [open, setOpen] = React.useState(true), set = (x) => { if (busy.on) setTimeout(() => setData(x), 0); else setData(x); };
    Object.assign(saved, { now: data.opticsLab, set: setData, setOpen }); return open ? React.createElement(Tool, { key: 'opticsLab:' + ((data.opticsLab || {}).mode || ''), data, set }) : null;
  }
  const run = async (f) => { await act(async () => { f(); }); await act(tick); }, q = (s) => host.querySelector(s);
  return { start: () => run(() => root.render(React.createElement(Host))), end: async () => { await run(() => root.unmount()); host.remove(); }, q, all: (s) => [...host.querySelectorAll(s)], click: (s) => run(() => (typeof s === 'string' ? q(s) : s).click()), now: () => saved.now, close: () => run(() => saved.setOpen(false)), open: () => run(() => saved.setOpen(true)), awardXP, host };
}

describe('Learning paths', () => {
  it('lead only to stops that can light up, each with its own subject, and start on the home page', () => {
    expect(W.paths.length).toBe(8); const all = W.paths.flatMap((P) => P.stops); expect(new Set(all).size, 'no stop on two paths').toBe(all.length);
    for (const P of W.paths) { expect(P.question.endsWith('?')).toBe(true); expect(P.stops.length).toBeGreaterThanOrEqual(5); expect(P.stops.length).toBeLessThanOrEqual(7); for (const c of P.stops) { const item = W.item({}, c); expect(item.label.length, c).toBeGreaterThan(2); expect(item.done, c + ' starts dark').toBe(false); expect(item.icon, c).toBeTruthy(); } }
    const el = page({ mode: 'home' }); expect(el.querySelectorAll('[data-oph-path]').length).toBe(8); expect(el.querySelectorAll('[data-oph-stop]').length).toBe(all.length); expect(el.querySelector('[data-oph-continue]')).toBeNull(); expect(el.querySelectorAll('[data-oph-lit]').length).toBe(0);
    expect(el.querySelector('[data-oph]').compareDocumentPosition(el.querySelector('.opticslab-sample-card')) & 4, 'paths come before the problems').toBe(4);
    el.querySelectorAll('[data-oph-stop]').forEach((b) => { expect(b.getAttribute('aria-label').length).toBeGreaterThan(2); expect(parseFloat(b.style.width)).toBeGreaterThanOrEqual(44); });
  });

  it('count the lit stops, name the next one, and offer to go on where the student stopped', () => {
    const st = lit(['s:glow', 's:dots']), P = W.paths.find((q) => q.id === 'packets'), s = W.pathState(st, P); expect([s.done, s.next, s.total]).toEqual([2, 1, 7]);
    const el = page({ ...st, mode: 'home', opWorkshop: { path: 'packets' } }), card = el.querySelector('[data-oph-path="packets"]'); expect(card.getAttribute('data-oph-done')).toBe('2/7'); expect(card.querySelector('[data-oph-stop="s:glow"]').getAttribute('aria-label')).toMatch(/, lit$/); expect(card.querySelector('[data-oph-go]').textContent).toBe('Go on: ' + ST.kick.label);
    expect(el.querySelector('[data-oph-continue="packets"]').textContent).toContain(ST.kick.label);
    const full = page({ ...lit(P.stops), mode: 'home', opWorkshop: { path: 'packets' } }); expect(full.querySelector('[data-oph-go="packets"]').textContent).toBe('Walk it again'); expect(full.querySelector('[data-oph-continue]')).toBeNull();
  });

  it('every path can be walked from the first stop to the last, with the bar on every page', async () => {
    for (const P of W.paths) {
      const p = mount({ mode: 'home' }, { opMotionEnabled: false }); await p.start(); expect(p.q('[data-oph-bar]')).toBeNull(); await p.click('[data-oph-go="' + P.id + '"]');
      for (let i = 0; i < P.stops.length; i++) {
        expect(p.all('[data-oph-bar]').length, P.id + i).toBe(1); expect(p.q('[data-oph-bar]').getAttribute('data-oph-bar')).toBe(P.id + ':' + i); expect(p.q('#oph-bar-t').textContent).toContain('Stop ' + (i + 1) + ' of ' + P.stops.length + ': ' + W.item({}, P.stops[i]).label); expect(W.at(p.now(), W.item(p.now(), P.stops[i])), P.stops[i]).toBe(true);
        if (i < P.stops.length - 1) await p.click('[data-oph-next]');
      }
      // Nothing was predicted, so the last button leads back to the first dark stop instead of claiming the end.
      expect(p.q('[data-oph-finish]')).toBeNull(); expect(p.q('[data-oph-next]').textContent).toContain(W.item({}, P.stops[0]).label); await p.click('[data-oph-leave]'); expect(p.q('[data-oph-bar]')).toBeNull(); expect(p.now().opWorkshop.path).toBeNull(); await p.end();
    }
  }, LONG);

  it('a prediction lights the stop, wandering off keeps the way back, and the end leads home', async () => {
    const p = mount({ ...lit(['s:string', 's:rope', 's:beats', 's:doppler', 'l:tube']), mode: 'home' }); await p.start(); await p.click('[data-oph-stop="s:stand"]'); expect(p.q('[data-oph-task]').textContent).toContain('Predict one setup');
    const v = window.AlloOptics.studios.values(ST.stand, {}), right = ST.stand.outcome(ST.stand.model(v), v), options = p.all('[data-ops-predict] button'), label = ST.stand.choices(ST.stand.model(v), v).find((c) => c.id === right).label;
    await p.click(options.find((b) => b.textContent.includes(label))); expect(p.q('[data-oph-task]').textContent).toContain('This stop is lit'); expect(p.q('[data-oph-bar]').textContent).toContain('6 of 6 stops lit');
    await p.click('#op-tab-quiz'); expect(p.q('[data-oph-bar]').getAttribute('data-oph-bar')).toBe('sound:-1'); expect(p.q('[data-oph-task]').textContent).toContain('off the path'); await p.click('[data-oph-next]'); expect(p.now().mode).not.toBe('quiz');
    await p.click('#op-tab-home'); await p.click('[data-oph-stop="l:tube"]'); await p.click('[data-oph-finish]'); expect(p.now().mode).toBe('home'); expect(p.q('[data-oph-bar]')).toBeNull(); await p.end();
  }, LONG);

  it('a guided lesson and a path never talk at the same time', async () => {
    const p = mount({ mode: 'apworkshop', opWorkshop: { part: 'lessons', lesson: 'sound', path: 'sound' } }); await p.start(); expect(p.q('[data-oph-bar]')).not.toBeNull(); await p.click('[data-opw-start]'); expect(p.q('[data-oph-bar]')).toBeNull(); expect(p.q('[data-opw-bar]')).not.toBeNull(); expect(p.now().opWorkshop.path).toBeNull(); await p.end();
  }, LONG);

  it('survives hostile saves, and the quest wants one whole path', () => {
    for (const path of ['toString', '__proto__', 7, {}, ['sound'], null]) for (const mode of ['home', 'lenses']) { const html = renderTool('opticsLab', lab({ mode, opWorkshop: { path } })); expect(html).not.toMatch(/NaN|\[object|undefined/); expect(html).not.toContain('data-oph-bar'); }
    const q = cfg.questHooks.find((x) => x.id === 'op_path'), P = W.paths[0]; expect(q.check({})).toBe(false); expect(q.check(lit(P.stops.slice(1)))).toBe(false); expect(q.check(lit(P.stops))).toBe(true); expect(q.progress(lit(P.stops.slice(1)))).toBe((P.stops.length - 1) + '/' + P.stops.length);
  });
});

describe('Inside the STEM Lab, which builds the tool anew on every page change', () => {
  it('a click that opens another page keeps everything it set', async () => {
    const p = mount({ mode: 'apworkshop', opWorkshop: { part: 'lessons' } }); await p.start(); await p.click('[data-opw-start]'); const id = p.now().opWorkshop.guide.id, steps = W.lessons[id].steps, modes = new Set();
    for (let i = 0; i < steps.length; i++) { expect(p.now().opWorkshop.guide, 'step ' + (i + 1)).toEqual({ id, step: i }); expect(p.q('[data-opw-bar]'), 'step ' + (i + 1)).not.toBeNull(); modes.add(p.now().mode); if (i < steps.length - 1) await p.click('[data-opw-bar-next]'); }
    expect(modes.size, 'the lesson really changes pages').toBeGreaterThan(1); await p.end();
    const m = mount({ mode: 'home' }); await m.start(); for (const code of ['s:telescope', 's:compton', 's:doppler']) { await m.click('#op-tab-home'); await m.click('[data-oph-stop="' + code + '"]'); const mode = m.now().mode; expect(m.now().opStudio.active[mode], code).toBe(code.slice(2)); expect(m.q('[data-ops-station="' + code.slice(2) + '"], [data-ops-studio]')).not.toBeNull(); } await m.end();
  }, LONG);

  it('still brings back saved work: after closing the tool, after a reload, and from an opened project', async () => {
    const p = mount({ mode: 'home' }); await p.start(); await p.click('[data-oph-go="bend"]'); await p.close(); await p.open(); expect(p.q('[data-oph-bar]').getAttribute('data-oph-bar')).toBe('bend:0');
    // Another project is opened while the tool is closed: its copy wins over what this tool remembers.
    await p.close(); window.__alloflowOpticsLab = { quizMastery: {}, opWorkshop: { path: 'sound' }, opStudio: lit(['s:rope']).opStudio }; await p.open(); expect(p.now().opWorkshop.path).toBe('sound'); expect(p.now().opStudio.stations.rope.hits).toBe(1); await p.end();
    // A reload: the page memory is gone, only the browser's storage is left.
    delete window.__alloflowOpticsLab; const again = mount(null, {}, true); await again.start(); expect(again.now().opWorkshop.path).toBe('sound'); expect(again.now().opStudio.stations.rope.hits).toBe(1); await again.end();
  }, LONG);
});

describe('Equation trainer', () => {
  it('prints the course’s own equations, and marks those a student must remember', () => {
    // From the equation sheet of the course description, Units 13 to 15.
    const sheet = ['λ = v/f', 'n = c/v', 'n₁ sin θ₁ = n₂ sin θ₂', '1/sᵢ + 1/sₒ = 1/f', 'ΔD = mλ', 'T = 1/f', 'E = hf', 'λ = h/p', 'λ_max = b/T', 'P = AσT⁴', 'K_max = hf − φ', 'Δλ = (h/(mₑc)) (1 − cos θ)'];
    const printed = W.eqs.filter((e) => e.sheet !== false).map((e) => e.eq); sheet.forEach((s) => expect(printed, s).toContain(s)); ['snell', 'photon'].forEach((id) => expect(W.eqs.find((e) => e.id === id).sheet).not.toBe(false)); expect(W.eqs.filter((e) => e.sheet === false).map((e) => e.id).sort()).toEqual(['critical', 'film', 'fits', 'levels', 'mirror', 'stop']);
    const el = page({ mode: 'apworkshop', opWorkshop: { part: 'sheet' } }); expect(el.querySelectorAll('[data-opw-eq]').length).toBe(W.eqs.length); expect(el.querySelectorAll('[data-opw-eq] sub').length).toBeGreaterThan(5); el.querySelectorAll('[data-opw-eq] bdi').forEach((b) => expect(b.textContent, 'subscripts are real').not.toContain('_'));
  });

  it('offers four different equations with the right one in every place', () => {
    const place = [0, 0, 0, 0]; expect(W.cases.length).toBe(24); for (const c of W.cases) { const four = W.caseEqs(c); expect(new Set(four).size).toBe(4); four.forEach((e) => expect(W.eqs.some((q) => q.id === e), e).toBe(true)); place[four.indexOf(c.eqs[0])]++; expect(W.caseEqs(c)).toEqual(four); } place.forEach((n) => expect(n).toBeGreaterThan(1));
    expect(new Set(W.cases.map((c) => c.eqs[0])).size, 'nearly every situation needs another equation').toBeGreaterThanOrEqual(18);
  });

  it('gives no hint before a choice, explains a wrong one, and counts each situation once', async () => {
    const c = W.cases[0], p = mount({ mode: 'apworkshop', opWorkshop: { part: 'sheet' } }); await p.start(); const box = () => p.q('[data-opw-case]'); expect(box().textContent).toContain(c.text); expect(box().textContent).not.toContain(W.eqs.find((e) => e.id === c.eqs[0]).use);
    await p.click('[data-opw-choose="' + c.eqs[1] + '"]'); expect(p.q('[data-opw-case-verdict]').getAttribute('data-opw-case-verdict')).toBe('wrong'); expect(box().textContent).toContain(W.eqs.find((e) => e.id === c.eqs[1]).use); expect(p.awardXP).not.toHaveBeenCalled(); await p.click('[data-opw-choose="' + c.eqs[0] + '"]'); expect(p.q('[data-opw-case-verdict]').getAttribute('data-opw-case-verdict')).toBe('wrong');
    await p.click('[data-opw-case-next]'); const second = W.cases[1]; await p.click('[data-opw-choose="' + second.eqs[0] + '"]'); expect(p.q('[data-opw-chosen]').getAttribute('data-opw-chosen')).toBe('1'); expect(p.awardXP).toHaveBeenCalledTimes(1);
    for (let i = 0; i < W.cases.length - 1; i++) { await p.click('[data-opw-case-next]'); await p.click('[data-opw-choose="' + W.cases.find((x) => x.id === p.q('[data-opw-case]').getAttribute('data-opw-case')).eqs[0] + '"]'); }
    expect(p.q('[data-opw-chosen]').getAttribute('data-opw-chosen')).toBe('24'); expect(p.awardXP).toHaveBeenCalledTimes(24); await p.click('[data-opw-eq-open="s:string"]'); expect(p.now().mode).toBe('wavestudio'); await p.end();
  }, LONG);
});

describe('Questions at exam pace', () => {
  const tagsOf = (q) => W.bank[q[0]];
  it('draws ten different questions from the chosen unit, never beyond the course, never two about the same thing', () => {
    const rnd = seeded(20261226), used = new Set(); for (const unit of ['all', '13', '14', '15']) for (let i = 0; i < 60; i++) { const set = W.examSet(unit, rnd); expect(set.length).toBe(10); expect(new Set(set.map((q) => q[0])).size).toBe(10); for (const q of set) { used.add(q[0]); expect(W.beyond(tagsOf(q)), tagsOf(q).q).toBe(false); if (unit !== 'all') expect(W.unitOf(tagsOf(q))).toBe(unit); expect(q[1].slice().sort()).toEqual([0, 1, 2, 3]); } }
    expect(used.size).toBeGreaterThan(75);
  });

  it('keeps out what the course description does not mention, and says so in the quiz', () => {
    const out = W.bank.filter((q) => W.beyond(q)); expect(out.length).toBeGreaterThan(20); W.bank.filter((q) => /Malus|Brewster|rainbow|Myopia|reading glasses|after-image|afterimage/i.test(q.q)).forEach((q) => expect(W.beyond(q), q.q).toBe(true)); W.bank.filter((q) => q.tags.includes('modern')).forEach((q) => expect(W.beyond(q), q.q).toBe(false));
  });

  it('no feedback while it runs; answers, marks and time are kept; the end explains everything and counts for mastery', async () => {
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });
    try {
      const p = mount({ mode: 'apworkshop', opWorkshop: { part: 'exam' } }); await p.start(); expect(p.q('[data-opw-exam]').getAttribute('data-opw-exam')).toBe('start'); await p.click('[data-opw-set="15"]'); await p.click('[data-opw-exam-start]'); const set = p.now().opWorkshop.exam.set; expect(set.length).toBe(10);
      await act(async () => { vi.advanceTimersByTime(65000); }); expect(p.q('[data-opw-clock]').getAttribute('data-opw-clock')).toBe('65'); expect(p.q('[data-opw-clock]').textContent).toBe('Time left: 19:09');
      for (let i = 0; i < 10; i++) { const Q = W.bank[set[i][0]], right = set[i][1].indexOf(Q.correct); expect(p.q('#opw-exam-t').textContent).toBe(Q.q); await p.click('[data-opw-exam-choice="' + (i < 7 ? right : (right + 1) % 4) + '"]'); expect(p.q('[data-opw-exam]').textContent, 'no hint').not.toContain(Q.explain); expect(p.q('[data-opw-exam]').textContent).not.toMatch(/✗|Correct/); if (i === 2) await p.click('[data-opw-exam-flag]'); if (i < 9) await p.click('[data-opw-exam-next]'); }
      expect(p.q('[data-opw-exam-to="2"]').getAttribute('aria-label')).toBe('Question 3, marked for later'); expect(p.awardXP).not.toHaveBeenCalled(); await p.click('[data-opw-exam-finish]');
      expect(p.q('#opw-exam-t').textContent).toBe('Right answers: 7 of 10'); expect(p.all('[data-opw-exam-review="right"]').length).toBe(7); expect(p.all('[data-opw-exam-review="wrong"]').length).toBe(3); expect(p.now().opWorkshop.exam.best).toBe(7); expect(p.now().opWorkshop.exam.used).toBe(65); expect(p.awardXP).toHaveBeenCalledTimes(1);
      set.forEach((q, i) => { const m = p.now().quizMastery[W.bank[q[0]].q]; expect(p.q('[data-opw-exam]').textContent).toContain(W.bank[q[0]].explain); if (i < 7) expect(m.correctCount).toBeGreaterThan(0); else expect((m && m.streak) || 0).toBe(0); });
      await p.click('[data-opw-exam-again]'); expect(p.q('[data-opw-exam]').getAttribute('data-opw-exam')).toBe('on'); await p.click('[data-opw-exam-finish]'); expect(p.awardXP, 'a worse set earns nothing').toHaveBeenCalledTimes(1); expect(p.now().opWorkshop.exam.best).toBe(7); await p.end();
    } finally { vi.useRealTimers(); }
  }, LONG);

  it('a set saved with an older question bank, or a broken one, is dropped instead of shown wrongly', () => {
    const good = { bank: W.bank.length, set: W.examSet('all', seeded(5)), ans: { 0: 2 } }; expect(W.exam({ opWorkshop: { exam: good } }).set.length).toBe(10); expect(W.exam({ opWorkshop: { exam: { ...good, bank: 82 } } }).set.length).toBe(0);
    for (const exam of ['x', [], { bank: W.bank.length, set: 'x' }, { ...good, set: [[1e9, [0, 1, 2, 3]], [3, [0, 0, 1, 2]], 'q', [4]] }, { ...good, at: -7, used: 'x', ans: { 0: 9, 1: 'b' }, best: 1e9, unit: '__proto__' }]) { const html = renderTool('opticsLab', lab({ mode: 'apworkshop', opWorkshop: { part: 'exam', exam } })); expect(html).toContain('data-opw-exam'); expect(html).not.toMatch(/NaN|\[object|undefined/); }
  });
});

describe('Graphs that go below zero, and readable topic names', () => {
  it('Planck’s line meets the vertical axis at minus the work function, and the drawing shows it there', () => {
    const L = W.labs.planck, rows = [250, 300, 350, 400, 450, 500, 550].map((x) => [x, L.exact(L.truth(), x)]), ax = (id) => L.axes.find((a) => a.id === id), fit = W.fit(rows.map((r) => [ax('f').f(...r), ax('V').f(...r)])); expect(fit.icpt).toBeCloseTo(-2.1, 3);
    const el = page({ mode: 'apworkshop', opWorkshop: { part: 'data', lab: 'planck', labs: { planck: { seed: 3, rows, h: 'f', v: 'V', line: [fit.icpt, fit.slope], route: 'a', checked: true } } } }), svg = [...el.querySelectorAll('svg')].find((s) => s.querySelector('[data-opw-point]')); expect(svg).toBeTruthy(); expect(svg.textContent).toContain('−2'); expect(el.querySelector('[data-opw-verdict]').getAttribute('data-opw-verdict')).toBe('good');
  });

  it('never prints a raw page name where a topic is meant', () => {
    for (const lastTopicTab of ['refraction', 'wavestudio', 'photonlab', 'lenses']) { const el = page({ mode: 'home', lastTopicTab, quizCompletedCount: 1 }); const go = [...el.querySelectorAll('button')].map((b) => b.textContent).filter((s) => /Continue/.test(s)); expect(go.length, lastTopicTab).toBeGreaterThan(0); go.forEach((s) => { expect(s).not.toContain(': ' + lastTopicTab); expect(s).toMatch(/Continue: .*\p{L}{4,}/u); }); }
  });
});

describe('The new pages and the library in another language', () => {
  // Cyrillic letters: any Latin word left on a page was never translated.
  const fake = (s) => s.replace(/\{\w+\}|[a-z]|[A-Z]/g, (c) => (c.length > 1 ? c : String.fromCharCode(c.charCodeAt(0) + 0x3cf)));
  // A few buttons use the text of the tool they open (stem.perception.…).
  const t = (key, fb) => { const w = key.startsWith('stem.optics.') ? words[key.slice(12)] : fb; return w ? fake(w) : fb; };
  const show = (st) => { forget(); const data = lab(st), el = doc(ReactDOMServer.renderToStaticMarkup(React.createElement(() => cfg.render(makeCtx({ toolData: data, labToolData: data, t }))))); el.querySelectorAll('style,script,[lang="en"],bdi').forEach((e) => e.remove()); return el; };
  const texts = (el) => { const out = [], w = document.createTreeWalker(el, 4); let n; while ((n = w.nextNode())) out.push(n.data); el.querySelectorAll('*').forEach((e) => ['aria-label', 'aria-valuetext', 'title', 'placeholder', 'alt'].forEach((a) => { if (e.getAttribute(a)) out.push(e.getAttribute(a)); })); return out; };
  const left = (states) => { const bad = {}; for (const st of states) texts(show(st)).forEach((x) => (x.replace(/\b[kMGT]Hz\b|\b(sin|cos|tan|arcsin|rgb|keV|MeV|lux|max|min|ABCD)\b/g, '').match(/[A-Za-z]{4,}|\{\w*\}/g) || []).forEach((w) => { bad[w] = bad[w] || st.mode + ': ' + x.slice(0, 90); })); return bad; };

  it('paths, path bar, equation trainer and exam practice are fully translated', () => {
    const set = W.examSet('all', seeded(9)), exam = { bank: W.bank.length, set, ans: { 0: 1, 1: 2 }, flags: { 3: true }, used: 1300 }, w = (more) => ({ mode: 'apworkshop', opWorkshop: more }), c = W.cases[3];
    const states = [{ mode: 'home' }, { ...lit(['s:glow', 's:kick', 's:string']), mode: 'home', opWorkshop: { path: 'packets', exam: { best: 6 } } }, ...W.paths.flatMap((P) => P.stops.map((s) => { const d = { opWorkshop: { path: P.id } }; return { ...d, ...W.go(d, W.item(d, s), { path: P.id }) }; })), { mode: 'quiz', opWorkshop: { path: 'bend' } },
      ...W.cases.map((x) => w({ part: 'sheet', caseAt: x.id })), w({ part: 'sheet', caseAt: c.id, cases: { [c.id]: { pick: c.eqs[1] } } }), w({ part: 'sheet', caseAt: c.id, cases: { [c.id]: { pick: c.eqs[0], done: true } } }), w({ part: 'exam', exam: { best: 4 } }), w({ part: 'exam', exam }), w({ part: 'exam', exam: { ...exam, at: 3, clock: false } }), w({ part: 'exam', exam: { ...exam, done: true } })];
    expect(left(states)).toEqual({});
  }, LONG);

  it('the reference library is translated, page by page', () => {
    const more = Object.fromEntries(['phDbLimit', 'scientistLimit', 'historyLimit', 'instrumentLimit', 'kitLimit', 'careerLimit'].map((k) => [k, 999])), modes = ['phenomena_db', 'scientists', 'history', 'instruments', 'lab_kits', 'careers', 'deep', 'reference'];
    const bad = left(modes.map((mode) => ({ mode, ...more }))); expect(Object.keys(bad).filter((w) => !NAMES.test(w)).map((w) => bad[w]), Object.keys(bad).join(' ')).toEqual([]);
  }, LONG);

  it('the Visual Library is translated with every drawing open', () => {
    const flags = Object.fromEntries([...new Set(SRC.match(/\bvizShow\w+/g))].map((k) => [k, true])); expect(Object.keys(flags).length).toBeGreaterThan(100); const bad = left([{ mode: 'viz', ...flags }]); expect(Object.keys(bad).filter((w) => !NAMES.test(w)).map((w) => bad[w]), Object.keys(bad).join(' ')).toEqual([]);
  }, LONG);
  // Names of people, makers and missions stay as they are.
  const NAMES = /^$/;

  it('every text of the library is looked up under its own key', () => {
    const calls = [...SRC.matchAll(/__alloT\('stem\.optics\.(ops_(?:lib|viz)_\w+)', '((?:[^'\\]|\\.)*)'\)/g)]; expect(calls.length).toBeGreaterThan(2500); calls.forEach(([, k, text]) => expect(words[k], k).toBe(text.replace(/\\(.)/g, '$1')));
    const said = Object.keys(words).filter((k) => k.startsWith('ops_say_')); said.forEach((k) => expect(sayKey(words[k])).toBe(k));
  });
});
