import fs from 'node:fs';
import { parseExpressionAt } from 'acorn';
import { afterEach, describe, expect, it } from 'vitest';
import { React, ReactDOMClient } from './helpers/stem_widgets_smoke_harness.js';

// Quiz-bank verification for Astronomy, Nutrition Lab, and Raptor Hunt.
// Astronomy's authored bank never put a correct answer at choice 0 (0/6/8/1);
// Nutrition Lab stacked 17 of 22 correct answers file-wide on choice 1
// (labels 8/12, myths 9/10); Raptor Hunt shuffled quiz options with the
// biased `.sort(() => Math.random() - 0.5)` idiom, plus a "deterministic
// shuffle by uid" whose uid never influenced the comparison.

const astro = fs.readFileSync('stem_lab/stem_tool_astronomy.js', 'utf8');
const nut = fs.readFileSync('stem_lab/stem_tool_nutritionlab.js', 'utf8');
const rap = fs.readFileSync('stem_lab/stem_tool_raptorhunt.js', 'utf8');
const pub = (f) => fs.readFileSync('desktop/web-app/public/stem_lab/' + f, 'utf8');

function loadAstro(withRotation) {
  const start = astro.indexOf('var QUIZ_QUESTIONS = [');
  const end = astro.indexOf(withRotation ? '// Plugin registration' : '// The authored bank never put', start);
  expect(start).toBeGreaterThan(-1);
  expect(end).toBeGreaterThan(start);
  // eslint-disable-next-line no-new-func
  return new Function(astro.slice(start, end) + '\nreturn QUIZ_QUESTIONS;')();
}

function loadLabels(withRotation) {
  const start = nut.indexOf('var LABELS = [');
  expect(start).toBeGreaterThan(-1);
  const arrayStart = start + 'var LABELS = '.length;
  const end = withRotation
    ? nut.indexOf('function NutritionFactsPanel(', start)
    : parseExpressionAt(nut, arrayStart, { ecmaVersion: 'latest' }).end;
  expect(end).toBeGreaterThan(start);
  // eslint-disable-next-line no-new-func
  return new Function('__alloT', nut.slice(start, end) + ';\nreturn LABELS;')((k, fb) => fb);
}

function loadMyths(withRotation) {
  const start = nut.indexOf('var MYTHS = [');
  const end = nut.indexOf(withRotation ? 'function NutritionMythsLab(' : '// The authored myths put', start);
  expect(start).toBeGreaterThan(-1);
  expect(end).toBeGreaterThan(start);
  // eslint-disable-next-line no-new-func
  return new Function(nut.slice(start, end) + '\nreturn MYTHS;')();
}

// The same deterministic rotation the tools apply; asserting rotated banks
// match recipe(raw) proves the in-file IIFEs did exactly this and nothing else.
function rotate(choices, shift) {
  return choices.slice(shift).concat(choices.slice(0, shift));
}

describe('Astronomy quiz rotation', () => {
  const raw = loadAstro(false);
  const rotated = loadAstro(true);

  it('the authored bank never used choice 0 (the tell)', () => {
    const slots = [0, 0, 0, 0];
    raw.forEach((q) => slots[q.answer]++);
    expect(slots[0]).toBe(0);
    expect(slots[1] + slots[2]).toBeGreaterThanOrEqual(14);
    expect(raw.length).toBe(15);
  });

  it('rotation matches the deterministic recipe and preserves answer text', () => {
    raw.forEach((q, i) => {
      const shift = (i * 7 + 3) % q.choices.length;
      expect(rotated[i].choices).toEqual(rotate(q.choices, shift));
      expect(rotated[i].choices[rotated[i].answer]).toBe(q.choices[q.answer]);
    });
    expect(new Set(rotated.map((q) => q.answer)).size).toBeGreaterThanOrEqual(3);
  });

  it('key astronomy answers hold', () => {
    const correctOf = (needle) => {
      const q = rotated.find((qq) => qq.q.includes(needle));
      return q.choices[q.answer];
    };
    expect(correctOf('light from the Sun')).toBe('~8 minutes');
    expect(correctOf('closest star to Earth')).toContain('Proxima');
    expect(correctOf('largest volcano')).toBe('Mars');
    expect(correctOf('Hertzsprung')).toContain('main sequence');
    expect(correctOf('closest star system')).toContain('Alpha Centauri');
  });
});

describe('Nutrition Lab label-reader rotation', () => {
  const raw = loadLabels(false);
  const rotated = loadLabels(true);

  it('the authored labels cluster most correct answers at choice 1 (the tell)', () => {
    const answers = raw.flatMap((L) => L.questions.map((q) => q.answer));
    expect(answers.length).toBe(12);
    expect(answers.filter((a) => a === 1).length).toBeGreaterThanOrEqual(8);
  });

  it('rotation matches the recipe per (label, question) and preserves answer text', () => {
    raw.forEach((L, li) => {
      L.questions.forEach((q, qi) => {
        const shift = (li * 5 + qi * 7 + 3) % q.choices.length;
        const rq = rotated[li].questions[qi];
        expect(rq.choices).toEqual(rotate(q.choices, shift));
        expect(rq.choices[rq.answer]).toBe(q.choices[q.answer]);
        expect(new Set(rq.choices).size).toBe(q.choices.length);
      });
    });
    const positions = rotated.flatMap((L) => L.questions.map((q) => q.answer));
    expect(new Set(positions).size).toBeGreaterThanOrEqual(3);
  });

  it('FDA label-literacy answers hold', () => {
    const granola = rotated.find((L) => L.id === 'granola');
    const correctOf = (needle) => {
      const q = granola.questions.find((qq) => qq.q.includes(needle));
      return q.choices[q.answer];
    };
    expect(correctOf('ONE bar')).toBe('90 calories');
    expect(correctOf('ADDED sugar')).toBe('6 g');
  });
});

describe('Nutrition Lab myths rotation', () => {
  const raw = loadMyths(false);
  const rotated = loadMyths(true);

  it('the authored myths put 9 of 10 correct answers at choice 1 (the tell)', () => {
    const slots = [0, 0, 0, 0];
    raw.forEach((m) => slots[m.answer]++);
    expect(slots[1]).toBe(9);
    expect(slots[0] + slots[3]).toBe(0);
  });

  it('rotation matches the recipe and preserves answer text and citations', () => {
    raw.forEach((m, mi) => {
      const shift = (mi * 7 + 3) % m.choices.length;
      expect(rotated[mi].choices).toEqual(rotate(m.choices, shift));
      expect(rotated[mi].choices[rotated[mi].answer]).toBe(m.choices[m.answer]);
      expect(rotated[mi].cite.length).toBeGreaterThan(5);
    });
    expect(new Set(rotated.map((m) => m.answer)).size).toBeGreaterThanOrEqual(3);
  });

  it('evidence-based myth answers hold', () => {
    const correctOf = (id) => {
      const m = rotated.find((mm) => mm.id === id);
      return m.choices[m.answer];
    };
    expect(correctOf('detox')).toMatch(/^False — your liver and kidneys/);
    expect(correctOf('superfood')).toContain('no FDA definition');
  });
});

describe('Raptor Hunt shuffles', () => {
  it('no biased Math.random comparator sorts remain (jitter preserved)', () => {
    const code = rap.replace(/^\s*\/\/[^\n]*$/gm, '');
    expect(code).not.toMatch(/\.sort\s*\(\s*(?:function\s*)?\([^)]*\)\s*(?:=>\s*)?(?:\{\s*return\s*)?\(?Math\.random\s*\(/);
    // Exercise both directions of the weather drift. Counting random
    // expressions also counted unrelated scenery and particle effects.
    const start = rap.indexOf('if (weather.changeTimer <= 0) {');
    const end = rap.indexOf('energyEventLog.push(', start);
    expect(start).toBeGreaterThan(0);
    expect(end).toBeGreaterThan(start);
    const drift = Function('Math', 'weather', 'mission', rap.slice(start, end) + '}');
    for (const sample of [0.25, 0.5, 0.75]) {
      const weather = { windDir: 1, windSpeed: 6, cloudCover: 0.5, changeTimer: 0 };
      drift({ min: Math.min, max: Math.max, random: () => sample }, weather, { id: 'open' });
      const offset = sample - 0.5;
      expect(weather.windDir).toBeCloseTo(1 + offset * 0.4);
      expect(weather.windSpeed).toBeCloseTo(6 + offset * 2);
      expect(weather.cloudCover).toBeCloseTo(0.5 + offset * 0.15);
      expect(weather.changeTimer).toBeCloseTo(40 + sample * 60);
    }
  });

  it('rhShuffle is a fair Fisher-Yates (element-preserving, roughly uniform)', () => {
    const start = rap.indexOf('function rhShuffle(list) {');
    const end = rap.indexOf('// ─── Three.js loader', start);
    expect(start).toBeGreaterThan(-1);
    // eslint-disable-next-line no-new-func
    const rhShuffle = new Function(rap.slice(start, end) + '\nreturn rhShuffle;')();
    const input = ['a', 'b', 'c', 'd'];
    const firstSlot = { a: 0, b: 0, c: 0, d: 0 };
    const lastSlot = { a: 0, b: 0, c: 0, d: 0 };
    for (let i = 0; i < 2400; i++) {
      const out = rhShuffle(input);
      expect(out.slice().sort()).toEqual(input);
      firstSlot[out[0]]++;
      lastSlot[out[3]]++;
    }
    expect(input).toEqual(['a', 'b', 'c', 'd']); // input not mutated
    for (const k of input) {
      expect(firstSlot[k]).toBeGreaterThan(480);
      expect(firstSlot[k]).toBeLessThan(720);
      expect(lastSlot[k]).toBeGreaterThan(480);
      expect(lastSlot[k]).toBeLessThan(720);
    }
  });

  it('bone-ID ordering is deterministic per uid and actually varies by uid', () => {
    // The old comparator localeCompared option+uid concatenations, which the
    // uid suffix never influenced — every bone got alphabetical order.
    expect(rap.includes('.localeCompare(b + activeBone.uid)')).toBe(false);
    const m = rap.match(/var rhBoneKey = function\(s\) \{[^\n]*\};/);
    expect(m).not.toBeNull();
    // eslint-disable-next-line no-new-func
    const rhBoneKey = new Function(m[0] + '\nreturn rhBoneKey;')();
    const opts = ['Snowshoe Hare', 'Rock Dove', 'Meadow Vole'];
    const orderFor = (uid) =>
      opts.slice().sort((a, b) => rhBoneKey(uid + '|' + a) - rhBoneKey(uid + '|' + b)).join('/');
    const orders = new Set();
    for (let i = 0; i < 12; i++) {
      const uid = 'bone_' + i;
      expect(orderFor(uid)).toBe(orderFor(uid)); // stable per uid
      orders.add(orderFor(uid));
    }
    expect(orders.size).toBeGreaterThanOrEqual(2);
  });

  it('the anatomy quiz grades by id and both quiz paths use rhShuffle', () => {
    expect(rap.includes('guessId === quizPart')).toBe(true);
    expect(rap.split('rhShuffle(ANATOMY.parts.filter').length - 1).toBe(2);
    expect(rap.split('rhShuffle([pick].concat(wrong))').length - 1).toBe(2);
  });
});

describe('Raptor Hunt Field ID quiz rotation (correctIdx schema)', () => {
  // This 70-question bank uses `correctIdx`, a key none of the scanner's
  // schemas matched until the deep-dive found it — the bank had 46 of 70
  // correct answers at option B.
  function loadFieldId(withRotation) {
    const start = rap.indexOf('var QUIZ_QUESTIONS = [');
    const end = rap.indexOf(withRotation ? 'PELLET LAB DATA' : '// The authored bank put 46 of 70', start);
    expect(start).toBeGreaterThan(-1);
    expect(end).toBeGreaterThan(start);
    const src = rap.slice(start, rap.lastIndexOf('\n', end)) + '\n';
    // eslint-disable-next-line no-new-func
    return new Function(src + '\nreturn QUIZ_QUESTIONS;')();
  }
  const raw = loadFieldId(false);
  const rotated = loadFieldId(true);

  it('the authored bank put 46 of 70 answers at B, only 4 at A (the tell)', () => {
    expect(raw.length).toBe(73);
    const slots = [0, 0, 0, 0];
    raw.forEach((q) => slots[q.correctIdx]++);
    expect(slots[1]).toBeGreaterThanOrEqual(46);
    expect(slots[0]).toBeLessThanOrEqual(4);
  });

  it('rotation matches the recipe and preserves answer text', () => {
    raw.forEach((q, i) => {
      const shift = (i * 7 + 3) % q.options.length;
      expect(rotated[i].options).toEqual(q.options.slice(shift).concat(q.options.slice(0, shift)));
      expect(rotated[i].options[rotated[i].correctIdx], q.id).toBe(q.options[q.correctIdx]);
    });
    expect(new Set(rotated.map((q) => q.correctIdx)).size).toBe(4);
  });

  it('field-ID answers hold', () => {
    const correctOf = (needle) => {
      const q = rotated.find((qq) => qq.q.includes(needle));
      return q.options[q.correctIdx];
    };
    expect(correctOf('paper airplane')).toBe('Falcon');
    expect(correctOf('daylight visible between the primaries')).toContain('Eagle');
  });
});

describe('Raptor Hunt wing-loading predictor classifier', () => {
  // The old loading×AR threshold tree misfiled most of the tool's own roster
  // (condor and both big eagles → "Generalist", Cooper's hawk and osprey →
  // "Owl — Silent Glide", light-loaded owls → Buteo). The classifier is now
  // nearest-neighbor against the roster with a per-species archetype label.
  const sStart = rap.indexOf('var SPECIES = [');
  const sEnd = rap.indexOf('\n  ];', sStart);
  // eslint-disable-next-line no-new-func
  const SPECIES = new Function(rap.slice(sStart, sEnd) + '\n];\nreturn SPECIES;')();
  const am = rap.match(/var ARCHETYPE = \{[\s\S]*?\};/);
  // eslint-disable-next-line no-new-func
  const ARCHETYPE = new Function(am[0] + '\nreturn ARCHETYPE;')();

  it('every roster species round-trips to its own archetype', () => {
    expect(SPECIES.length).toBe(23);
    for (const sp of SPECIES) {
      expect(ARCHETYPE[sp.id], sp.id).toBeTruthy();
      // Replicate the in-tool classifier exactly (normalized nearest-neighbor
      // with distance-weighted votes; insertion order breaks ties toward the
      // nearest species).
      const sorted = SPECIES.map((s) => ({
        s,
        d: Math.sqrt(Math.pow((sp.wingLoading - s.wingLoading) / 18, 2) + Math.pow((sp.aspectRatio - s.aspectRatio) / 12, 2)),
      })).sort((a, b) => a.d - b.d);
      const closest = sorted.slice(0, 3);
      expect(closest[0].s.id, sp.id).toBe(sp.id);
      const votes = {};
      closest.forEach((c, ci) => { const a = ARCHETYPE[c.s.id]; votes[a] = (votes[a] || 0) + (3 - ci); });
      const best = Object.keys(votes).sort((a, b) => votes[b] - votes[a])[0];
      expect(best, sp.id).toBe(ARCHETYPE[sp.id]);
    }
  });

  it('all seven archetypes carry a style card and the old threshold tree is gone', () => {
    for (const a of ['falcon', 'soaring', 'buteo', 'accipiter', 'owl', 'fisher', 'generalist']) {
      expect(rap.includes(a + ': { huntStyle:'), a).toBe(true);
    }
    expect(rap.includes('wingLoading > 7 && aspectRatio > 8')).toBe(false);
  });
});

describe('Raptor Hunt contested-science softening', () => {
  it('the kestrel UV vole-trail story is presented as debated, not fact', () => {
    // The old phrasing stated Viitala 1995 as settled fact; Lind et al. 2013
    // (cited in this file header) found vole urine reflects little UV.
    expect(rap.includes('Vole urine + dung trails reflect UV strongly, so the kestrel sees')).toBe(false);
    expect(rap.includes('Vole urine + dung trails reflect UV strongly, so the kestrel literally sees')).toBe(false);
    expect((rap.match(/Lind et al/g) || []).length).toBeGreaterThanOrEqual(4);
    expect(rap).toMatch(/debated/);
  });

  it('the outdated New World vultures near storks claim is corrected', () => {
    expect(rap.includes("closer to storks than to hawks/falcons")).toBe(false);
    expect(rap.includes('sister group to hawks (Accipitriformes)')).toBe(true);
  });

  it('the ui_strings entries carry the same softening and stay valid JSON', () => {
    const strings = JSON.parse(fs.readFileSync('ui_strings.js', 'utf8'));
    const rh = strings.stem.raptorhunt;
    expect(rh.which_family_of_raptor_can_see_ultravi).toContain('now-debated');
    expect(rap).toContain("__alloT('stem.raptorhunt.kestrel_family_evidence'");
    expect(rh.kestrel_family_evidence).toContain('common kestrels');
    expect(rh.kestrel_family_evidence).toContain('Lind et al. (2013) questioned');
    expect(rh.uv_evidence).toContain('little support');
  });

  it('the optical demo distinguishes diffraction from practical visual acuity', () => {
    // The old Snellen multiplier demo has been replaced by an aperture study.
    expect(rap).toContain('h(RaptorApertureStudy,');
    expect(rap).toContain('A first dark ring alone cannot establish a bird’s practical acuity; retinal and behavioral measurements are also needed.');
    expect(rap).toContain('We need retinal and behavioral evidence');
  });

});

describe('Raptor Hunt owl hearing lab interaction', () => {
  // The arrival study now composes the ambiguity experiment. Load both actual
  // components so this interaction test exercises the current study tree.
  const studySource = ['RaptorArrivalAmbiguityStudy', 'RaptorSoundArrivalStudy'].map(name => {
    const start = rap.indexOf('function ' + name + '(props)');
    expect(start).toBeGreaterThan(-1);
    const end = parseExpressionAt(rap, start, { ecmaVersion: 'latest' }).end;
    expect(end).toBeGreaterThan(start);
    return rap.slice(start, end);
  }).join('\n');
  // The studies compose accessible names with the module-scope {placeholder} filler.
  const fillStart = rap.indexOf('function __alloFill(template, values)');
  expect(fillStart).toBeGreaterThan(-1);
  const fillSource = rap.slice(fillStart, parseExpressionAt(rap, fillStart, { ecmaVersion: 'latest' }).end);
  const Study = new Function(fillSource + '\n' + studySource + '\nreturn RaptorSoundArrivalStudy;')();
  const mounted = [];
  afterEach(async () => {
    for (const { host, root, previousAct } of mounted.splice(0).reverse()) {
      await React.act(async () => root.unmount()); host.remove();
      globalThis.IS_REACT_ACT_ENVIRONMENT = previousAct;
    }
  });
  async function mount() {
    const previousAct = globalThis.IS_REACT_ACT_ENVIRONMENT;
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    const host = document.createElement('div'); document.body.append(host);
    const root = ReactDOMClient.createRoot(host); mounted.push({ host, root, previousAct });
    await React.act(async () => root.render(React.createElement(Study, { React, translateStudy: (_, fallback) => fallback })));
    return host;
  }
  async function click(host, selector) {
    const button = host.querySelector(selector); expect(button).toBeTruthy();
    await React.act(async () => { button.focus(); button.click(); });
  }

  it('uses the current geometry when judging successive hidden-source challenges', async () => {
    expect(rap).toContain('return h(RaptorSoundArrivalStudy, { translateStudy: __alloT, React: React });');
    const host = await mount();
    for (const answer of ['left', 'ahead', 'right']) {
      await click(host, '[data-sound-challenge]');
      expect(host.querySelector('[data-raptor-sound-study]').dataset.sourceHidden).toBe('true');
      expect(host.querySelector('[data-sound-source]')).toBeNull();
      await click(host, '[data-sound-answer="' + answer + '"]');
      expect(host.querySelector('.rh-sound-feedback[role="status"]').textContent).toContain('Your inference fits.');
      expect(host.querySelector('[data-sound-source]')).toBeTruthy();
    }
  });

  it('exposes native labelled controls and named diagrams instead of the retired canvas crosshair', async () => {
    const host = await mount();
    for (const [id, label] of [['rh-sound-bearing', 'Source bearing'], ['rh-sound-head', 'Head turn'], ['rh-sound-phase', 'Pulse travel']]) {
      const input = host.querySelector('#' + id);
      expect(input.type).toBe('range'); expect(input.disabled).toBe(false); expect(input.tabIndex).toBe(0);
      expect(host.querySelector('label[for="' + id + '"]').textContent).toContain(label);
    }
    for (const direction of ['left', 'right']) {
      await click(host, '[data-sound-preset="Source ' + direction + '"]');
      expect(host.querySelector('[data-sound-cue]').dataset.soundCue).toBe(direction);
      expect(host.querySelector('[data-sound-map]').getAttribute('aria-label')).toContain(direction[0].toUpperCase() + direction.slice(1) + ' receiver first');
    }
    expect(host.querySelector('[data-sound-map]').getAttribute('role')).toBe('img');
  });
});

describe('deployment copies', () => {
  it('public mirrors are byte-identical to the root copies', () => {
    expect(pub('stem_tool_astronomy.js')).toBe(astro);
    expect(pub('stem_tool_nutritionlab.js')).toBe(nut);
    expect(pub('stem_tool_raptorhunt.js')).toBe(rap);
    expect(fs.readFileSync('desktop/web-app/public/ui_strings.js', 'utf8')).toBe(fs.readFileSync('ui_strings.js', 'utf8'));
  });
});
