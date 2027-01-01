import { afterEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { webcrypto } from 'node:crypto';
import { Blob } from 'node:buffer';
import { TextDecoder, TextEncoder } from 'node:util';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
require('../word_sounds_take_home_loader.js');
const bank = require('../packets_math_pathway_bank.js');
const engine = require('../packets_math_pathway_engine.js');
const reader = require('../packets_results_reader.js');
const read = (file) => readFileSync(file, 'utf8');

const openWindows = [];
afterEach(() => {
  openWindows.splice(0).forEach((w) => {
    try { w.close(); } catch (_) {}
  });
});

async function openMathPathwayPage(hash = '') {
  const html = read('packets-math-pathway.html');
  const dom = new JSDOM(html, {
    url: 'https://packets.example.test/packets-math-pathway.html' + hash,
    pretendToBeVisual: true,
    runScripts: 'outside-only',
  });
  const w = dom.window;
  openWindows.push(w);
  Object.assign(w, { Blob, TextDecoder, TextEncoder, scrollTo() {}, print() {} });
  Object.defineProperty(w, 'crypto', { value: webcrypto });
  w.matchMedia = () => ({ matches: false, addEventListener() {}, addListener() {} });
  w.fetch = async () => { throw new Error('Network disabled'); };
  const downloads = [];
  const blobs = new Map();
  w.URL.createObjectURL = (blob) => {
    const url = 'blob:hs-test-' + blobs.size;
    blobs.set(url, blob);
    return url;
  };
  w.URL.revokeObjectURL = () => {};
  w.HTMLAnchorElement.prototype.click = function () {
    downloads.push({ name: this.download, blob: blobs.get(this.href) });
  };
  const d = w.document;
  const origHeadAppend = d.head.appendChild.bind(d.head);
  d.head.appendChild = (node) => {
    const out = origHeadAppend(node);
    const src = node && node.tagName === 'SCRIPT' ? String(node.getAttribute('src') || '').split('?')[0].replace(/^program\//, '') : '';
    if (src === 'word_sounds_take_home_loader.js' || src === 'packets_results_reader.js') {
      Promise.resolve().then(() => {
        try { w.eval(read(src)); } catch (err) { if (typeof node.onerror === 'function') node.onerror(err); return; }
        if (typeof node.onload === 'function') node.onload();
      });
    }
    return out;
  };
  for (const script of Array.from(d.querySelectorAll('script[src]'), (s) => s.getAttribute('src').split('?')[0])) {
    w.eval(read(script));
  }
  await new Promise((resolve) => setTimeout(resolve, 0));
  return { w, d, downloads, id: (name) => d.getElementById(name) };
}

describe('HS Math RTI Engine — 10 Core Domains & Seeded Infinite Generators', () => {
  it('defines all 10 HS RTI domains (Steps 11–20) with required CCSS/SAT standards and acyclic prerequisite graph', () => {
    expect(bank.HS_RTI_DOMAINS).toHaveLength(10);
    expect(bank.MILESTONES).toHaveLength(20);
    expect(bank.HS_RTI_DOMAINS.map((d) => d.step)).toEqual([11, 12, 13, 14, 15, 16, 17, 18, 19, 20]);

    const allStandards = new Set(bank.HS_RTI_DOMAINS.flatMap((d) => d.standards));
    const required = [
      'CCSS.7.NS.A.1', 'CCSS.7.NS.A.2',
      'CCSS.7.EE.A.1',
      'CCSS.8.EE.C.7', 'CCSS.HSA.REI.B.3',
      'CCSS.8.F.B.4', 'CCSS.HSF.IF.C.7',
      'CCSS.HSA.REI.C.6',
      'CCSS.8.EE.A.1', 'CCSS.HSN.RN.A.2',
      'CCSS.HSA.REI.B.4',
      'CCSS.8.G.B.7', 'CCSS.HSG.SRT.C.8',
    ];
    for (const std of required) {
      expect(allStandards.has(std), `missing standard ${std}`).toBe(true);
    }

    // Verify every prerequisite points to an earlier step (strictly acyclic DAG)
    for (const dom of bank.HS_RTI_DOMAINS) {
      const node = bank.HS_SKILL_TREE[dom.domainId];
      expect(node).toBeTruthy();
      for (const preId of node.prerequisites) {
        const preNode = bank.HS_SKILL_TREE[preId];
        expect(preNode, `unknown prerequisite ${preId}`).toBeTruthy();
        expect(preNode.step).toBeLessThan(node.step);
      }
    }
  });

  it('generates deterministic, reproducible, non-static solvable problems across all 8 domains (240 items)', () => {
    for (const dom of bank.HS_RTI_DOMAINS) {
      const firstRun = bank.generateHsRtiSet(dom.domainId, 1, 30);
      const secondRun = bank.generateHsRtiSet(dom.domainId, 1, 30);
      expect(firstRun).toEqual(secondRun);

      const distinctExpressions = new Set(firstRun.map((p) => p.expression));
      expect(distinctExpressions.size, `${dom.domainId} should produce varied items`).toBeGreaterThanOrEqual(8);

      for (const p of firstRun) {
        expect(p.activity).toBe('hs_rti_problem');
        expect(p.step).toBe(dom.step);
        expect(p.domainId).toBe(dom.domainId);
        expect(p.standard).toMatch(/^(?:CCSS|SAT-MATH)\./);
        expect(p.hints).toHaveLength(3);
        expect(p.workedExampleSteps.length).toBeGreaterThanOrEqual(2);
        expect(p.choices).toHaveLength(4);
        expect(new Set(p.choices).size).toBe(4);
        expect(p.choices).toContain(p.answer);
        expect(bank.checkHsRtiAnswer(p, p.answer).correct).toBe(true);
      }
    }
  });

  it('accepts mathematically equivalent student free-response formats across expressions, fractions, pairs, roots, radicals, and sci-not', () => {
    const exprProb = bank.generateHsRtiProblem('hs_expressions_distributive', 11, { subtype: 'distributive_negative' });
    // Reverse order of ax + b -> b + ax
    const m = /^(-?\d+)x\s*([+-])\s*(\d+)$/.exec(exprProb.answer);
    expect(m).toBeTruthy();
    const reversed = `${m[2] === '-' ? '-' : ''}${m[3]} ${Number(m[1]) < 0 ? '-' : '+'} ${Math.abs(Number(m[1]))}x`;
    expect(bank.checkHsRtiAnswer(exprProb, reversed).correct).toBe(true);

    const eqProb = bank.generateHsRtiProblem('hs_linear_equations', 7, { subtype: 'two_step_signed' });
    expect(bank.checkHsRtiAnswer(eqProb, `x = ${eqProb.answer}`).correct).toBe(true);

    const sysProb = bank.generateHsRtiProblem('hs_systems_equations', 5, { subtype: 'system_substitution' });
    const pm = /^\((-?\d+),\s*(-?\d+)\)$/.exec(sysProb.answer);
    expect(bank.checkHsRtiAnswer(sysProb, `x = ${pm[1]}, y = ${pm[2]}`).correct).toBe(true);

    const quadProb = bank.generateHsRtiProblem('hs_quadratics_factoring', 3, { subtype: 'quadratic_solve_by_factoring' });
    const [r1, r2] = quadProb.answer.split(',').map((s) => s.trim());
    expect(bank.checkHsRtiAnswer(quadProb, `x = ${r2}, ${r1}`).correct).toBe(true);

    const radProb = bank.generateHsRtiProblem('hs_exponents_radicals_scinot', 4, { subtype: 'radical_simplify' });
    expect(bank.checkHsRtiAnswer(radProb, radProb.answer.replace('√', 'sqrt(') + ')').correct).toBe(true);

    const sciProb = bank.generateHsRtiProblem('hs_exponents_radicals_scinot', 6, { subtype: 'scientific_notation' });
    const sm = /^([\d.]+)\s*×\s*10\^(-?\d+)$/.exec(sciProb.answer);
    expect(bank.checkHsRtiAnswer(sciProb, `${sm[1]}e${sm[2]}`).correct).toBe(true);
  });
});

describe('HS Math RTI Engine — Misconception Diagnosis & Progressive Hint Fading', () => {
  it('diagnoses targeted misconceptions across core algebra & geometry error patterns', () => {
    // 1. Added denominators instead of finding LCD
    const fracProb = bank.generateHsRtiProblem('hs_signed_rationals', 2, { subtype: 'rational_fraction_add_sub' });
    const addedDenRule = fracProb.misconceptionRules.find((r) => r.code === 'misconception_added_denominators');
    expect(addedDenRule).toBeTruthy();
    const fracDiag = bank.diagnoseHsRtiResponse(fracProb, addedDenRule.value);
    expect(fracDiag.correct).toBe(false);
    expect(fracDiag.misconception.code).toBe('misconception_added_denominators');

    // 2. Sign-distribution error
    const distProb = bank.generateHsRtiProblem('hs_expressions_distributive', 4, { subtype: 'distributive_negative' });
    const signDistRule = distProb.misconceptionRules.find((r) => r.code === 'misconception_sign_distribution');
    const distDiag = bank.diagnoseHsRtiResponse(distProb, signDistRule.value);
    expect(distDiag.misconception.code).toBe('misconception_sign_distribution');
    expect(distDiag.misconception.prerequisiteDomainId).toBe('hs_signed_rationals');

    // 3. Forgot to invert sign when moving across '='
    const linProb = bank.generateHsRtiProblem('hs_linear_equations', 9, { subtype: 'two_step_signed' });
    const invRule = linProb.misconceptionRules.find((r) => r.code === 'misconception_forgot_invert_sign');
    const linDiag = bank.diagnoseHsRtiResponse(linProb, invRule.value);
    expect(linDiag.misconception.code).toBe('misconception_forgot_invert_sign');

    // 4. Swapped rise/run
    const slopeProb = bank.generateHsRtiProblem('hs_slope_linear_graphing', 12, { subtype: 'slope_two_points' });
    const swapRule = slopeProb.misconceptionRules.find((r) => r.code === 'misconception_swapped_rise_run');
    const slopeDiag = bank.diagnoseHsRtiResponse(slopeProb, swapRule.value);
    expect(slopeDiag.misconception.code).toBe('misconception_swapped_rise_run');

    // 5. Quadratic zero-product sign flip error
    const quadProb = bank.generateHsRtiProblem('hs_quadratics_factoring', 8, { subtype: 'quadratic_solve_by_factoring' });
    const flipRule = quadProb.misconceptionRules.find((r) => r.code === 'misconception_forgot_zero_product_flip');
    const quadDiag = bank.diagnoseHsRtiResponse(quadProb, flipRule.value);
    expect(quadDiag.misconception.code).toBe('misconception_forgot_zero_product_flip');

    // 6. Right-triangle trig ratio inverted
    const trigProb = bank.generateHsRtiProblem('hs_geometry_pythag_trig', 14, { subtype: 'right_triangle_trig_ratio' });
    const trigRule = trigProb.misconceptionRules.find((r) => r.code === 'misconception_trig_ratio_inverted');
    const trigDiag = bank.diagnoseHsRtiResponse(trigProb, trigRule.value);
    expect(trigDiag.misconception.code).toBe('misconception_trig_ratio_inverted');
  });

  it('fades progressive hints 1 -> 2 -> 3 and distinguishes independent vs guided mastery', () => {
    const profile = engine.createProfile({ learnerCode: 'AlgScout1', startStep: 13, hsRtiMode: true });
    const p1 = engine.getHsRtiProblem(profile, { domainId: 'hs_linear_equations', seed: 42 });
    const h1 = engine.getHsRtiHint(p1, 1);
    const h2 = engine.getHsRtiHint(p1, 2);
    const h3 = engine.getHsRtiHint(p1, 3);
    expect([h1.supportTag, h2.supportTag, h3.supportTag]).toEqual(['hint_1', 'hint_2', 'hint_3']);
    expect(h1.text).not.toBe(h2.text);
    expect(h2.text).not.toBe(h3.text);

    // Guided solve after 2 hints -> correct, NOT firstTryCorrect
    const guidedOut = engine.evaluateHsRtiAttempt(profile, p1, p1.answer, { hintsUsed: 2 });
    expect(guidedOut.correct).toBe(true);
    expect(profile.hsRti.domains.hs_linear_equations.correct).toBe(1);
    expect(profile.hsRti.domains.hs_linear_equations.firstTryCorrect).toBe(0);

    // Independent solve -> increments firstTryCorrect
    const p2 = engine.getHsRtiProblem(profile, { domainId: 'hs_linear_equations', seed: 43 });
    const indOut = engine.evaluateHsRtiAttempt(profile, p2, p2.answer, { hintsUsed: 0 });
    expect(indOut.correct).toBe(true);
    expect(profile.hsRti.domains.hs_linear_equations.firstTryCorrect).toBe(1);
  });
});

describe('HS Math RTI Engine — Prerequisite Skill-Tree Auto-Routing', () => {
  it('auto-routes 1 rung down after 2 misses, verifies 3 correct on prerequisite, and returns to re-test target', () => {
    const profile = engine.createProfile({ learnerCode: 'Cedar11', startStep: 13, hsRtiMode: true });
    const p1 = engine.getHsRtiProblem(profile, { domainId: 'hs_linear_equations', seed: 201, subtype: 'distributive_equation' });
    const p2 = engine.getHsRtiProblem(profile, { domainId: 'hs_linear_equations', seed: 202, subtype: 'distributive_equation' });

    const r1 = engine.evaluateHsRtiAttempt(profile, p1, p1.misconceptionRules[0].value);
    expect(r1.correct).toBe(false);
    expect(r1.autoRouted).toBe(false);

    const r2 = engine.evaluateHsRtiAttempt(profile, p2, p2.misconceptionRules[0].value);
    expect(r2.correct).toBe(false);
    expect(r2.autoRouted).toBe(true);
    expect(r2.routedToDomainId).toBe('hs_expressions_distributive');
    expect(profile.hsRti.activeDomainId).toBe('hs_expressions_distributive');
    expect(profile.hsRti.routing.active).toBe(true);
    expect(profile.hsRti.routing.stack).toHaveLength(1);

    // Solve 3 problems on the blocking prerequisite to verify mastery
    for (let i = 1; i <= 3; i++) {
      const preProb = engine.getHsRtiProblem(profile, { seed: 300 + i });
      expect(preProb.domainId).toBe('hs_expressions_distributive');
      expect(preProb.routingContext).toMatchObject({
        targetDomainId: 'hs_linear_equations',
        prereqDomainId: 'hs_expressions_distributive',
        prereqCorrect: i - 1,
        masteryTarget: 3,
      });
      const out = engine.evaluateHsRtiAttempt(profile, preProb, preProb.answer);
      expect(out.correct).toBe(true);
      if (i < 3) {
        expect(out.prereqMastered).toBe(false);
        expect(profile.hsRti.activeDomainId).toBe('hs_expressions_distributive');
      } else {
        expect(out.prereqMastered).toBe(true);
        expect(out.returnedToDomainId).toBe('hs_linear_equations');
        expect(profile.hsRti.activeDomainId).toBe('hs_linear_equations');
        expect(profile.hsRti.routing.active).toBe(false);
      }
    }
  });

  it('supports 2-rung deep auto-routing (Linear Equations -> Distributive -> Signed Integers) and clean backpack round-trip', () => {
    const profile = engine.createProfile({ learnerCode: 'Pine12', startStep: 13, hsRtiMode: true });
    // Miss 2 on Linear Equations -> routes to Distributive (depth 1)
    for (let i = 0; i < 2; i++) {
      const p = engine.getHsRtiProblem(profile, { domainId: 'hs_linear_equations', seed: 410 + i, subtype: 'distributive_equation' });
      engine.evaluateHsRtiAttempt(profile, p, p.misconceptionRules[0].value);
    }
    expect(profile.hsRti.activeDomainId).toBe('hs_expressions_distributive');
    expect(profile.hsRti.routing.stack).toHaveLength(1);

    // Miss 2 on Distributive -> routes 2nd rung down to Signed Integers (depth 2)
    for (let i = 0; i < 2; i++) {
      const p = engine.getHsRtiProblem(profile, { seed: 420 + i });
      engine.evaluateHsRtiAttempt(profile, p, '99999');
    }
    expect(profile.hsRti.activeDomainId).toBe('hs_signed_rationals');
    expect(profile.hsRti.routing.stack).toHaveLength(2);

    // Persist & restore backpack mid-route
    const restored = engine.importBackpack(engine.exportBackpack(profile));
    expect(restored.hsRti.activeDomainId).toBe('hs_signed_rationals');
    expect(restored.hsRti.routing.stack).toHaveLength(2);
    expect(restored.hsRti.routing.active).toBe(true);

    // Complete 3 on Signed Integers -> pops back to Distributive
    for (let i = 0; i < 3; i++) {
      const p = engine.getHsRtiProblem(restored, { seed: 430 + i });
      engine.evaluateHsRtiAttempt(restored, p, p.answer);
    }
    expect(restored.hsRti.activeDomainId).toBe('hs_expressions_distributive');
    expect(restored.hsRti.routing.stack).toHaveLength(1);

    // Complete 3 on Distributive -> pops back to Linear Equations
    for (let i = 0; i < 3; i++) {
      const p = engine.getHsRtiProblem(restored, { seed: 440 + i });
      engine.evaluateHsRtiAttempt(restored, p, p.answer);
    }
    expect(restored.hsRti.activeDomainId).toBe('hs_linear_equations');
    expect(restored.hsRti.routing.active).toBe(false);
  });

  it('flags teacher check-in at base rung (Signed Integers) without infinite looping', () => {
    const profile = engine.createProfile({ learnerCode: 'Maple9', startStep: 11, hsRtiMode: true });
    const p1 = engine.getHsRtiProblem(profile, { domainId: 'hs_signed_rationals', seed: 501 });
    const p2 = engine.getHsRtiProblem(profile, { domainId: 'hs_signed_rationals', seed: 502 });
    engine.evaluateHsRtiAttempt(profile, p1, '99999');
    const out2 = engine.evaluateHsRtiAttempt(profile, p2, '99999');
    expect(out2.autoRouted).toBe(false);
    expect(out2.teacherAlerted).toBe(true);
    expect(profile.needsTeacherQueue.length).toBeGreaterThanOrEqual(1);
    expect(profile.hsRti.interventionQueue.some((q) => q.domainId === 'hs_signed_rationals' && q.status === 'needs_teacher')).toBe(true);
  });
});

describe('HS Math RTI Engine — 24-Column Results CSV, Heatmap/PLAAFP Round-Trip & Formula Guarding', () => {
  it('exports strict 24-column alloflow-packet-result/1 CSV with std:CCSS tags that imports cleanly into packets-results Heatmap', async () => {
    const profile = engine.createProfile({ learnerCode: 'Falcon10', startStep: 13, hsRtiMode: true });
    engine.recordActiveSeconds(profile, 900); // 15 min

    const domainsToSample = [
      'hs_signed_rationals',
      'hs_expressions_distributive',
      'hs_linear_equations',
      'hs_slope_linear_graphing',
      'hs_quadratics_factoring',
      'hs_geometry_pythag_trig',
    ];
    domainsToSample.forEach((dId, idx) => {
      const p = engine.getHsRtiProblem(profile, { domainId: dId, seed: 600 + idx });
      const ans = idx % 2 === 0 ? p.answer : '=HYPERLINK("http://evil.invalid")';
      engine.evaluateHsRtiAttempt(profile, p, ans, { allowAutoRoute: false });
    });

    const csv = engine.buildHsRtiResultsCsv(profile);
    const lines = csv.replace(/^\uFEFF/, '').trim().split(/\r?\n/);
    const headerCols = lines[0].split(',').map((c) => c.replace(/^"|"$/g, ''));
    expect(headerCols).toHaveLength(24);
    expect(headerCols).toEqual(reader.COLUMNS);

    // Formula injection must be neutralized with leading apostrophe inside CSV cell
    expect(csv).toContain(`"'=HYPERLINK(""http://evil.invalid"")"`);

    // Must parse cleanly through packets_results_reader.js with valid SHA-256 integrity
    const parsed = await reader.read(csv, { name: 'hs-math-rti-results-falcon10.csv' });
    expect(parsed.ok).toBe(true);
    expect(parsed.sessions).toHaveLength(1);
    expect(parsed.sessions[0].integrity).toBe('ok');
    expect(parsed.sessions[0].learner).toBe('Falcon10');
    expect(parsed.sessions[0].items).toHaveLength(6);

    // Every item must carry a std:CCSS.* tag and feed cleanly into Heatmap in standard mode
    for (const it of parsed.sessions[0].items) {
      expect(it.supports).toMatch(/std:CCSS\.[A-Z0-9.]+/);
    }
    const heatmap = reader.buildClassResultsHeatmap(parsed.sessions, { mode: 'standard' });
    expect(heatmap.hasData).toBe(true);
    expect(heatmap.hasStandards).toBe(true);
    expect(heatmap.mode).toBe('standard');
    expect(heatmap.rows).toHaveLength(1);
    expect(heatmap.rows[0].studentCode).toBe('Falcon10');
    expect(heatmap.columns.length).toBeGreaterThanOrEqual(5);
    expect(heatmap.columns.every((c) => /^CCSS\./.test(c.id))).toBe(true);
  });

  it('exports pseudonym-only, formula-guarded Teacher Intervention Queue CSV', () => {
    const profile = engine.createProfile({ learnerCode: 'Hawk9', startStep: 13, hsRtiMode: true });
    // Trigger 2 misses on linear equations to populate queue
    for (let i = 0; i < 2; i++) {
      const p = engine.getHsRtiProblem(profile, { domainId: 'hs_linear_equations', seed: 700 + i, subtype: 'distributive_equation' });
      engine.evaluateHsRtiAttempt(profile, p, p.misconceptionRules[0].value);
    }
    // Inject a formula-looking learnerCode directly to verify formula guard on queue export
    profile.learnerCode = '=SUM(A1:A5)';
    const queueCsv = engine.buildTeacherInterventionQueueCsv(profile);
    expect(queueCsv).toContain('learner_code');
    expect(queueCsv).toContain('std:CCSS.8.EE.C.7;std:CCSS.HSA.REI.B.3');
    expect(queueCsv).toContain('auto_routed_prereq');
    expect(queueCsv).not.toContain('"=SUM(A1:A5)"'); // cleanCode strips '=' or guard prefixes "'"
  });
});

describe('HS Math RTI UI & Strict CSP Integration (packets-math-pathway.html)', () => {
  it('keeps the answer and graph while opening help and inserts symbols at the cursor', async () => {
    const { w, d, id } = await openMathPathwayPage('#step=15&zen=1');
    const answer = id('mpw-hs-answer-input');
    answer.value = '(42,5)';
    answer.setSelectionRange(1, 2);
    d.querySelector('.mpw-hs-symbols summary').click();
    d.querySelector('.mpw-hs-symbols button').click();
    expect(answer.value).toBe('(-2,5)');
    expect(answer.selectionStart).toBe(2);
    expect(d.activeElement).toBe(answer);
    const graph = d.querySelector('[data-mpw-plotter-svg]');
    expect(graph).toBeTruthy();
    id('mpw-hs-hint-btn').click();
    expect(id('mpw-hs-answer-input')).toBe(answer);
    expect(d.querySelector('[data-mpw-plotter-svg]')).toBe(graph);
    expect(id('mpw-hs-hint-panel-1').hidden).toBe(false);
    expect(d.activeElement).toBe(id('mpw-hs-hint-stage-1'));
    expect(id('mpw-hs-hint-panel-2').hidden).toBe(true);
    id('mpw-hs-hint-stage-1').click();
    expect(id('mpw-hs-hint-panel-1').hidden).toBe(true);
    expect(id('mpw-hs-hint-drawer').textContent).not.toContain('Progressive Hints (2');
    answer.value = '9999';
    answer.dispatchEvent(new w.Event('input', { bubbles: true }));
    id('mpw-hs-check-btn').click();
    expect(id('mpw-hs-answer-input').value).toBe('9999');
    expect(d.activeElement).toBe(id('mpw-hs-answer-input'));
    d.querySelector('[data-mpw-hs-new]').click();
    expect(id('mpw-hs-answer-input').value).toBe('');
    expect(id('mpw-hs-hint-drawer').hidden).toBe(true);
    expect(d.activeElement).toBe(id('mpw-hs-question'));
  });

  it.each(['worked steps', 'graph target', 'hint', 'no help'])('preserves %s evidence through CSV even when help is closed', async (kind) => {
    const { d, id, downloads } = await openMathPathwayPage('#step=15');
    const item = bank.getMilestone(15).items.find((problem) => problem.prompt === id('mpw-hs-question').textContent);
    expect(item).toBeTruthy();
    const answer = id('mpw-hs-answer-input');
    answer.value = item.answer;
    if (kind === 'worked steps') {
      id('mpw-hs-worked-toggle').click();
      id('mpw-hs-worked-toggle').click();
      expect(id('mpw-hs-worked-box').hidden).toBe(true);
    } else if (kind === 'graph target') {
      d.querySelector('.mpw-hs-graph summary').click();
      const reveal = d.querySelector('[data-mpw-plot-reveal]');
      reveal.click();
      reveal.click();
      expect(reveal.getAttribute('aria-pressed')).toBe('false');
    } else if (kind === 'hint') {
      id('mpw-hs-hint-btn').click();
      id('mpw-hs-hint-stage-1').click();
    }
    expect(id('mpw-hs-answer-input').value).toBe(item.answer);
    id('mpw-hs-check-btn').click();
    expect(id('mpw-feedback').textContent).toContain('Correct');
    expect(d.activeElement).toBe(d.querySelector('[data-mpw-next]'));
    id('mpw-hs-export-results-csv').click();
    await new Promise((resolve) => setTimeout(resolve, 25));
    const file = downloads[0];
    const parsed = await reader.read(await file.blob.text(), { name: file.name });
    expect(parsed.ok).toBe(true);
    expect(parsed.sessions[0].integrity).toBe('ok');
    const [row] = parsed.sessions[0].items;
    expect(row.correct).toBe(true);
    if (kind === 'no help') expect(row.supports).not.toMatch(/workedExample|hint_1|plot_target/);
    else if (kind === 'hint') expect(row.supports).toContain('hint_1');
    else expect(row.supports).toContain('workedExample');
    if (kind === 'graph target') expect(row.supports).toContain('plot_target');
  });

  it('preserves strict CSP, exact script count (13) and file-count, and runs full HS RTI workflow in browser DOM', async () => {
    const html = read('packets-math-pathway.html');
    expect(html).toContain('id="file-count">nineteen<');

    const { d, id, downloads } = await openMathPathwayPage('#step=13');
    expect(d.querySelectorAll('script[src]')).toHaveLength(13);
    expect(d.querySelectorAll('script:not([src])')).toHaveLength(0);
    expect(d.querySelector('meta[http-equiv="Content-Security-Policy"]').getAttribute('content'))
      .toContain("default-src 'none'; script-src 'self'; style-src 'self';");

    // Toggle HS Math RTI mode on
    const toggleBtn = id('mpw-toggle-hs-rti');
    expect(toggleBtn).toBeTruthy();
    expect(id('mpw-hs-rti-panel').hidden).toBe(true);
    toggleBtn.click();
    expect(id('mpw-hs-rti-panel').hidden).toBe(false);
    expect(toggleBtn.getAttribute('aria-pressed')).toBe('true');

    // Skill tree shows all 10 HS RTI domains + accessible progress bars
    expect(d.querySelectorAll('[data-hs-domain]')).toHaveLength(10);
    expect(id('mpw-hs-mastery-bar').getAttribute('role')).toBe('progressbar');
    expect(id('mpw-hs-weekly-bar').getAttribute('role')).toBe('progressbar');

    // Progressive 3-step hints & optional Worked Example toggle work
    expect(id('mpw-hs-hints-box').hidden).toBe(true);
    id('mpw-hs-hint-btn').click();
    expect(id('mpw-hs-hints-box').hidden).toBe(false);
    expect(id('mpw-hs-hints-box').textContent).toContain('Progressive Hints (1 of 3)');
    id('mpw-hs-hint-btn').click();
    expect(id('mpw-hs-hints-box').textContent).toContain('Progressive Hints (2 of 3)');

    expect(id('mpw-hs-worked-box').hidden).toBe(true);
    id('mpw-hs-worked-toggle').click();
    expect(id('mpw-hs-worked-box').hidden).toBe(false);
    expect(id('mpw-hs-worked-toggle').getAttribute('aria-expanded')).toBe('true');

    // Select Linear Equations domain, miss twice -> triggers auto-routing banner in DOM
    d.querySelector('[data-hs-domain="hs_linear_equations"]').click();
    expect(id('mpw-hs-routing-banner').hidden).toBe(true);
    id('mpw-hs-answer-input').value = '999999';
    id('mpw-hs-check-btn').click();
    id('mpw-hs-answer-input').value = '888888';
    id('mpw-hs-check-btn').click();
    expect(id('mpw-hs-routing-banner').hidden).toBe(false);
    expect(id('mpw-hs-routing-banner').textContent).toContain('Prerequisite Auto-Route Active');

    // 1-click Export Results CSV downloads valid 24-column CSV with std:CCSS tags
    id('mpw-hs-export-results-csv').click();
    await new Promise((resolve) => setTimeout(resolve, 25));
    expect(downloads.length).toBeGreaterThanOrEqual(1);
    const exportedCsv = await downloads[downloads.length - 1].blob.text();
    const parsed = await reader.read(exportedCsv, { name: downloads[downloads.length - 1].name });
    expect(parsed.ok).toBe(true);
    expect(parsed.sessions[0].integrity).toBe('ok');
    expect(exportedCsv).toMatch(/std:CCSS\./);

    // 1-click Export Intervention Queue CSV downloads cleanly
    id('mpw-hs-export-queue-csv').click();
    const queueText = await downloads[downloads.length - 1].blob.text();
    expect(queueText).toContain('learner_code');
    expect(queueText).toContain('auto_routed_prereq');
  });
});
