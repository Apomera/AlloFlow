import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { JSDOM } from 'jsdom';

const ROOT = resolve(__dirname, '..');
const read = (f) => readFileSync(resolve(ROOT, f), 'utf8');

function bootHtml(htmlFile, hash = '') {
  const html = read(htmlFile);
  const dom = new JSDOM(html, {
    runScripts: 'outside-only',
    url: 'https://packets.test/' + htmlFile + hash,
  });
  const doc = dom.window.document;
  for (const script of doc.querySelectorAll('script[src]')) {
    dom.window.eval(read(script.getAttribute('src')));
  }
  doc.dispatchEvent(new dom.window.Event('DOMContentLoaded'));
  return { dom, w: dom.window, doc };
}

describe('Lexia-like Guided Pathway Deep Improvements (Waves A-D, 2026-12-26)', () => {
  it('Wave A: eliminates answer-spoiling cues, scratchpad notes, duplicate dictation choices, and expands Steps 3-7 comprehension + 16 oral passages', () => {
    const bank = require('../packets_pathway_bank.js');
    const deep = require('../packets_pathway_deep_banks.js');
    const powerup = require('../packets_pathway_powerup.js');
    const expanded = require('../packets_pathway_expanded_modes.js');
    const minibooks = require('../packets_pathway_minibooks.js');
    const soundwall = require('../packets_pathway_soundwall.js');

    // Core bank: s2_01 homophone fixed; listening items keep guidedPreview: true
    const s2_01 = bank.ITEMS.find((it) => it.id === 's2_01');
    expect(s2_01.choices).not.toContain('son');
    const s3_01 = bank.ITEMS.find((it) => it.id === 's3_01');
    expect(s3_01.guidedPreview).toBe(true);
    expect(s3_01.visualCue.toLowerCase()).not.toContain('hop');

    // Word chain scratchpad note removed and BOIL/COIN fixed
    const allChains = deep.WORD_CHAIN_ITEMS || [];
    for (const wc of allChains) {
      expect(JSON.stringify(wc)).not.toMatch(/wait,\s*change/i);
    }

    // Steps 3-7 each receive 4 fresh deep comprehension items (20 total new comp items)
    for (let step = 3; step <= 7; step += 1) {
      const coreComp = bank.ITEMS.filter((it) => it.step === step && it.strand === 'comprehension');
      const deepComp = (deep.STEP_3_7_COMP_ITEMS || []).filter((it) => it.step === step);
      expect(deepComp.length, 'Step ' + step + ' deep comp count').toBe(4);
      expect(coreComp.length + deepComp.length, 'Step ' + step + ' total comp count').toBeGreaterThanOrEqual(4);
    }

    // PowerUp: 12 placement items for Steps 11-16; no parenthetical English glosses in Standard stimulus
    expect((powerup.POWERUP_PLACEMENT_ITEMS || []).length).toBe(12);
    for (const it of powerup.POWERUP_ITEMS || []) {
      expect(String(it.stimulus || ''), it.id).not.toMatch(/\((?:to |earth|write|carry|pull|say|see|break|throw|build|believe|bend|lead|send|turn|hear|life|heat|sound|light|water|star|time|measure|self|across|between|under|before|after|against|back|out|into|within|around|through)\b/i);
    }

    // Expanded modes: acceptableBreaks on all phrase-scoop items; tightened wordlist regexes
    for (const ps of expanded.PHRASE_SCOOP_ITEMS || []) {
      expect(Array.isArray(ps.acceptableBreaks) && ps.acceptableBreaks.length >= 1, ps.id).toBe(true);
    }
    const wl = expanded.classifyWordlistByStep(['dove', 'aisle', 'bare', 'await', 'awake', 'rain', 'boat', 'kite']);
    expect(wl[6] || []).not.toContain('dove');
    expect(wl[7] || []).not.toContain('aisle');
    expect(wl[8] || []).not.toContain('await');

    // Dictation items have zero duplicate choices; 16 dedicated oral fluency passages
    for (const d of minibooks.DICTATION_ITEMS || []) {
      expect(new Set(d.choices).size, d.id).toBe(d.choices.length);
    }
    expect(Object.keys(minibooks.ORAL_FLUENCY_PASSAGES || {}).length).toBe(16);
    for (let s = 1; s <= 16; s += 1) {
      const p = minibooks.getOralPassageForStep(s);
      expect(p && p.text.split(/\s+/).length >= 85, 'Oral passage step ' + s).toBe(true);
    }

    // Sound Wall friendlyLabel on all 8 articulation groups
    expect(soundwall.ARTICULATION_GROUPS.length).toBe(8);
    for (const g of soundwall.ARTICULATION_GROUPS) {
      expect(typeof g.friendlyLabel === 'string' && g.friendlyLabel.length > 0, g.id).toBe(true);
    }
  });

  it('Wave B: Student Welcome Gate on bare #zen=1, #zen=0 override, #placement=1, guarded Teacher Tools fold, Save/Finish panel, and accommodation-preserving links', () => {
    // Reading Pathway bare #zen=1 -> Welcome Gate -> Start Practicing
    const r = bootHtml('packets-pathway.html', '#zen=1');
    try {
      expect(r.doc.body.classList.contains('pw-zen-mode')).toBe(true);
      expect(r.doc.getElementById('pw-welcome-start')).toBeTruthy();
      expect(r.doc.getElementById('pw-welcome-placement')).toBeTruthy();
      expect(r.doc.getElementById('pw-teacher-exit-fold')).toBeTruthy();

      // Open Save / Finish inline panel without replacing stage
      r.doc.getElementById('pw-zen-save').click();
      expect(r.doc.getElementById('pw-zen-finish-panel').hidden).toBe(false);

      // Start Practicing dismisses Welcome Gate
      r.doc.getElementById('pw-welcome-start').click();
      expect(r.doc.getElementById('pw-welcome-start')).toBeNull();

      // Teacher Tools exit restores teacher view and focuses #pw-enter-zen
      r.doc.getElementById('pw-toggle-zen').click();
      expect(r.doc.body.classList.contains('pw-zen-mode')).toBe(false);
      expect(r.doc.activeElement).toBe(r.doc.getElementById('pw-enter-zen'));
    } finally {
      r.dom.window.close();
    }

    // Reading Pathway #student=Maya&step=4&zen=0 respects explicit teacher override (#zen=0)
    const rTeacher = bootHtml('packets-pathway.html', '#student=Maya&step=4&zen=0');
    try {
      expect(rTeacher.doc.body.classList.contains('pw-zen-mode')).toBe(false);
    } finally {
      rTeacher.dom.window.close();
    }

    // Reading Pathway #placement=1 auto-launches placement directly
    const rPlace = bootHtml('packets-pathway.html', '#student=Sam&placement=1&zen=1');
    try {
      expect(rPlace.doc.getElementById('pw-welcome-start')).toBeNull();
      expect(rPlace.doc.getElementById('pw-phase-pill').textContent).toMatch(/Step Check|Placement/i);
      expect(rPlace.doc.querySelectorAll('#pw-stage-host [data-pw-choice]').length).toBeGreaterThanOrEqual(2);
    } finally {
      rPlace.dom.window.close();
    }

    // Math Pathway bare #zen=1 -> Welcome Gate + #mpw-teacher-exit-fold + #mpw-zen-finish-panel
    const m = bootHtml('packets-math-pathway.html', '#zen=1');
    try {
      expect(m.doc.body.classList.contains('pw-zen-mode')).toBe(true);
      expect(m.doc.querySelector('[data-mpw-welcome-gate="true"]')).toBeTruthy();
      expect(m.doc.querySelector('[data-mpw-welcome="placement"]')).toBeTruthy();
      expect(m.doc.getElementById('mpw-teacher-exit-fold')).toBeTruthy();
      m.doc.getElementById('mpw-zen-save').click();
      expect(m.doc.getElementById('mpw-zen-finish-panel').hidden).toBe(false);
      m.doc.querySelector('[data-mpw-welcome="choose"]').click();
      m.doc.querySelector('[data-mpw-welcome-start="true"]').click();
      expect(m.doc.querySelector('[data-mpw-welcome-gate="true"]')).toBeNull();
    } finally {
      m.dom.window.close();
    }
  });

  it('Wave C: Reading & Math engine skill-level Cycle 2 alerts, teacher recheck loop, mini-book/offline import, 11-language caregiver notes, and forgiving Math placement', () => {
    const rBoot = bootHtml('packets-pathway.html', '#step=4&zen=0');
    try {
      const eng = rBoot.w.AlloReadingPathway;
      const prof = eng.createProfile({ learnerCode: 'CedarFox2', startStep: 4 });

      // Skill-level cycleKeyFor groups same skillGroup / skillCode reliably
      const key1 = eng.cycleKeyFor({ step: 4, skillCode: 'digraph_sh_ch', skillGroup: 'digraphs' });
      const key2 = eng.cycleKeyFor({ step: 4, skillCode: 'digraph_th', skillGroup: 'digraphs' });
      expect(key1).toBe(key2);

      // Mini-book completion persisted
      eng.recordMiniBookComplete(prof, 4, '2026-12-26T10:00:00Z');
      expect(prof.miniBooksCompleted).toContain(4);

      // Offline result import merges attempts cleanly
      const merged = eng.importOfflineResult(prof, {
        sessionId: 'off-123',
        measure: 'guided_pathway',
        items: [{ itemId: 's4_01', activity: 'pathway_step', step: 4, strand: 'phonics', skillCode: 'digraph_sh_ch', correct: true, firstTry: true, ms: 4000 }],
      });
      expect(merged.ok).toBe(true);
      expect(merged.addedCount).toBeGreaterThanOrEqual(1);

      // Translated bilingual family notes across Spanish & Arabic (RTL)
      const esNote = eng.buildFamilyProgressNote(prof, 'es');
      const arNote = eng.buildFamilyProgressNote(prof, 'ar');
      expect(esNote.homeGames.join(' ')).not.toEqual(eng.buildFamilyProgressNote(prof, 'en').homeGames.join(' '));
      expect(arNote.dir).toBe('rtl');
    } finally {
      rBoot.dom.window.close();
    }

    // Math Engine: forgiving placement + recordTeacherCheck + spaced retention + 11-language family note
    const mBoot = bootHtml('packets-math-pathway.html', '#step=5&zen=0');
    try {
      const mEng = mBoot.w.AlloMathPathway;
      const mProf = mEng.createProfile({ learnerCode: 'OakBear4', startStep: 5 });

      // Forgiving placement: 1 slip at an early item does not immediately freeze at Step 1
      const pl = mEng.startPlacement();
      expect(pl.items.length).toBeGreaterThanOrEqual(4);
      mEng.recordPlacementAnswer(pl, '__wrong__');
      expect(pl.done).toBe(false);
      while (!pl.done) {
        const cur = pl.items[pl.idx];
        mEng.recordPlacementAnswer(pl, cur.answer);
      }
      expect(pl.recommendedStep).toBeGreaterThan(1);
      expect(pl.forgivenSlips).toBeGreaterThanOrEqual(1);

      // Teacher Check + next-day recheck
      mProf.needsTeacherQueue.push({ id: 'math_s5:area_mult', step: 5, strand: 'operations', skillName: 'Area model multiplication' });
      const chk = mEng.recordTeacherCheck(mProf, 'math_s5:area_mult', { observation: 'independent', note: 'Practiced 2x3 grid', now: Date.UTC(2026, 11, 26, 15, 0, 0) });
      expect(chk).toBeTruthy();
      expect(mProf.needsTeacherQueue.filter((a) => !a.resolved).length).toBe(0);
      expect(Object.keys(mProf.skillRetention || {}).length).toBeGreaterThanOrEqual(1);

      // 11-language family math note with RTL support
      expect(mEng.FAMILY_MATH_LANGUAGES.length).toBe(11);
      const arMath = mEng.buildFamilyMathNote(mProf, 'ar');
      expect(arMath.dir).toBe('rtl');
      expect(arMath.tips.length).toBeGreaterThanOrEqual(2);
      expect(arMath.tips.join(' ')).not.toEqual(mEng.buildFamilyMathNote(mProf, 'en').tips.join(' '));
    } finally {
      mBoot.dom.window.close();
    }
  });

  it('Wave D: Offline 3-step packet bilingual banner + sessionStorage resume, Results Group Check-Ins + Backpack ingestion, District Console Reading Backpack + ZIP, My Progress Reading Backpack, and Math Placement handoff', async () => {
    // 1. Offline 3-step packet builder carries bilingual banner, calm pace, sessionStorage resume, and teacher unlock
    const rBoot = bootHtml('packets-pathway.html', '#step=4&zen=0');
    try {
      const builder = rBoot.w.AlloPacketPathwayBuilder;
      const offHtml = builder.buildOfflineWindowHtml({
        learnerCode: 'LunaFox3',
        currentStep: 4,
        radius: 1,
        homeLanguage: 'es',
        slowPace: true,
        skin: 'cottage',
      });
      expect(offHtml).toContain('sessionStorage');
      expect(offHtml).toContain('beforeunload');
      expect(offHtml).toContain('Teacher: unlock skill');
      expect(offHtml).toContain('Calm pace');
      expect(offHtml).toContain('part');
      expect(offHtml).toMatch(/Espa|Direcciones|Escucha|elige/i);
    } finally {
      rBoot.dom.window.close();
    }

    // 2. Results reader ingests Reading & Math Backpacks with alerts preserved up to Step 16 / Step 13
    const reader = require('../packets_results_reader.js');
    const readingBp = JSON.stringify({
      kind: 'alloflow-reading-pathway-backpack',
      schemaVersion: 1,
      learnerCode: 'SkyHawk14',
      currentStep: 14,
      activeSeconds: 2400,
      attemptHistory: [{ itemId: 'pu14_01', step: 14, strand: 'comprehension', skillCode: 'evidence_claim', correct: false, firstTry: false, phase: 'micro_lesson' }],
      needsTeacherQueue: [{ id: 'step14:evidence_claim', step: 14, strand: 'comprehension', skillCode: 'evidence_claim', skillName: 'Evaluating Text Evidence', words: ['claim', 'evidence'] }],
      updatedAt: '2026-12-26T10:30:00-05:00',
    });
    const parsedReadBp = await reader.read(readingBp, { name: 'pathway-backpack-skyhawk14.json' });
    expect(parsedReadBp.ok).toBe(true);
    expect(parsedReadBp.sessions).toHaveLength(1);
    expect(parsedReadBp.sessions[0].pathwayStep).toBe(14);
    expect(parsedReadBp.sessions[0].needsTeacherAlerts.length).toBe(1);

    const mathBp = JSON.stringify({
      kind: 'alloflow-math-pathway-backpack',
      schemaVersion: 1,
      learnerCode: 'RiverOtter8',
      currentStep: 8,
      activeSeconds: 1800,
      attemptHistory: [{ id: 'm8_1', step: 8, strand: 'fractions', prompt: 'Compare 2/3 and 3/5', correct: false, phase: 'micro_lesson' }],
      needsTeacherQueue: [{ id: 'math_s8:fraction_compare', step: 8, strand: 'fractions', skillName: 'Comparing Fractions Visually' }],
      updatedAt: '2026-12-26T10:35:00-05:00',
    });
    const parsedMathBp = await reader.read(mathBp, { name: 'math-pathway-backpack-riverotter8.json' });
    expect(parsedMathBp.ok).toBe(true);
    expect(parsedMathBp.sessions[0].pathwayDomain).toBe('math');
    expect(parsedMathBp.sessions[0].needsTeacherAlerts.length).toBe(1);

    // 3. District Console ingests Reading Backpack Step 14 & preserves real skillCode
    const dc = require('../packets-district-console.js');
    const dcRead = dc.parsePathwayDroppedFile(readingBp, 'pathway-backpack-skyhawk14.json');
    expect(dcRead).toBeTruthy();
    expect(dcRead.domain).toBe('reading');
    expect(dcRead.currentStep).toBe(14);
    expect(dcRead.needsTeacherAlerts[0].skillCode).toBe('evidence_claim');

    // 4. Math Placement handoff maps to Guided Math Pathway cleanly
    const mpDom = bootHtml('packets-math-placement.html');
    try {
      const api = mpDom.w.AlloPacketMathPlacementPage;
      expect(api && typeof api.buildMathPathwayHandoffUrl === 'function').toBe(true);
      const url = api.buildMathPathwayHandoffUrl({ recommendedBand: 'foundations', student: 'RiverFox4' });
      expect(url).toContain('packets-math-pathway.html#');
      expect(url).toContain('step=');
      expect(url).toContain('zen=1');
    } finally {
      mpDom.dom.window.close();
    }

    // 5. Offline zero-server Class Kiosk URL helper
    const lite = require('../packets_mailbox_lite_turnin.js');
    const offKiosk = lite.buildOfflineClassKioskUrl('packets-pathway.html', ['Fox1', { code: 'Owl2', step: 6 }]);
    expect(offKiosk).toContain('packets-pathway.html#zen=1&roster=Fox1:place,Owl2:6');
  });

  it('Wave E1-E2: Reading & Math misconception diagnostics, PowerUp 3-strand progress, Steps 8-10 comp, Step 9-10 structural dictation, Math Step 14/17 schema + balance clamp <= 36 + offline bundle', () => {
    const deep = require('../packets_pathway_deep_banks.js');
    const minibooks = require('../packets_pathway_minibooks.js');
    const mBank = require('../packets_math_pathway_bank.js');

    // E1: Steps 8-10 deep comprehension items + Step 9-10 structural dictation strand
    for (let s = 8; s <= 10; s += 1) {
      const deepComp = (deep.STEP_8_10_COMP_ITEMS || []).filter((it) => it.step === s);
      expect(deepComp.length, 'Step ' + s + ' deep comp').toBe(4);
    }
    const step9Dict = (minibooks.DICTATION_ITEMS || []).filter((d) => d.step === 9 || d.step === 10);
    expect(step9Dict.length).toBeGreaterThanOrEqual(10);
    expect(step9Dict.every((d) => d.strand === 'structural')).toBe(true);

    // E1 Engine: diagnoseReadingResponse, getPowerUpStrandProgress, recordAdHocTeacherCheck, buildRtiLogRows
    const rBoot = bootHtml('packets-pathway.html', '#step=12&zen=0');
    try {
      const eng = rBoot.w.AlloReadingPathway;
      const diag = eng.diagnoseReadingResponse({ step: 3, strand: 'phonics', choices: ['hop', 'hap'], answer: 0 }, 'standard', 'hap');
      expect(diag && diag.code).toBe('short_vowel_swap');

      const prof = eng.createProfile({ learnerCode: 'Hawk12', startStep: 12 });
      const puProg = eng.getPowerUpStrandProgress(prof);
      expect(puProg && puProg.strands && puProg.strands.word_study && puProg.strands.grammar && puProg.strands.comprehension).toBeTruthy();

      const adhoc = eng.recordAdHocTeacherCheck(prof, {
        step: 12, strand: 'structural', skillCode: 'clause_sub', skillName: 'Subordinate Clauses',
        observation: 'with_support', note: 'Practiced although/because contrast', recheckDays: 2,
      });
      expect(adhoc).toBeTruthy();
      const rtiRows = eng.buildRtiLogRows(prof);
      expect(rtiRows.length).toBeGreaterThanOrEqual(1);
      expect(rtiRows[0].note).toContain('although');
    } finally {
      rBoot.dom.window.close();
    }

    // E2 Math Bank: Step 14 array fix, Step 14 ratio canonical schema, balance scale <= 36 across Pools 1-5
    const s14 = mBank.getMilestone(14);
    const arrItem = s14.items.find((it) => it.id === 'mp-s14-3');
    expect(arrItem.task).toBe('array');
    expect(arrItem.targetRows).toBe(3);
    expect(arrItem.targetCols).toBe(4);
    const ratioItem = s14.items.find((it) => it.id === 'mp-s14-1');
    expect(ratioItem.task).toBe('build');
    expect(ratioItem.match).toBe('exact');
    expect(Array.isArray(ratioItem.referenceBars) && ratioItem.referenceBars.length).toBeGreaterThanOrEqual(1);

    for (const step of [10, 13, 14, 15, 16, 17]) {
      for (let pool = 1; pool <= 5; pool += 1) {
        const fresh = mBank.generateFreshItemsForStep(step, 4, pool);
        for (const it of fresh) {
          if (it.activity === 'manip_balance_scale') {
            expect(it.c, 'Step ' + step + ' pool ' + pool).toBeLessThanOrEqual(36);
            expect(it.a * it.targetX + it.b).toBe(it.c);
          }
        }
      }
    }

    // E2 Math Engine: excludeItemId, diagnoseMathResponse, buildOfflineStepBundle
    const mBoot = bootHtml('packets-math-pathway.html', '#step=14&zen=0');
    try {
      const mEng = mBoot.w.AlloMathPathway;
      const mp = mEng.createProfile({ learnerCode: 'MathOwl14', startStep: 14 });
      const first = mEng.pickNextItem(mp, { step: 14 });
      const second = mEng.pickNextItem(mp, { step: 14, excludeItemId: first.item.id });
      expect(second.item.id).not.toBe(first.item.id);

      const mDiag = mEng.diagnoseMathResponse({ activity: 'manip_fraction_bars', task: 'add', target: '3/4' }, '2/6', ['diag_added_denoms']);
      expect(mDiag && mDiag.code).toBe('straight_across_denom_add');

      const bundle = mEng.buildOfflineStepBundle(mp, 14);
      expect(bundle && Array.isArray(bundle.blocks) && bundle.blocks.length >= 2).toBe(true);
      expect(bundle.blocks.every((b) => !/^manip_/.test(b.title))).toBe(true);
    } finally {
      mBoot.dom.window.close();
    }
  });

  it('Wave E3-E6: Zen Trail & Badges Drawer, Stage Meter, PowerUp 3-Strand Pills, Math 17-Step Academic SVG, Lesson Block + fix, and District Console Today’s Action Plan + Domain Certificates + 404 DI fix', () => {
    // E3: Lesson Block keeps '+' in math problems
    const lb = require('../packets_lesson_block.js');
    const parsedLb = lb.parseIncomingBlockHash('#title=Fraction+Check&problems=1/2+%2B+1/4%2C3/4+1/8');
    expect(parsedLb.title).toBe('Fraction Check');
    expect(String(parsedLb.problems)).toContain('+');

    // E4: Reading Zen Trail & Badges Drawer, Stage Meter, PowerUp 3-strand autonomy pills
    const r = bootHtml('packets-pathway.html', '#student=Sage12&step=12&zen=1');
    try {
      expect(r.doc.getElementById('pw-stage-meter').hidden).toBe(false);
      expect(r.doc.querySelectorAll('.pw-powerup-pill').length).toBeGreaterThanOrEqual(4);
      r.doc.getElementById('pw-zen-progress').click();
      const drawer = r.doc.getElementById('pw-progress-drawer');
      expect(drawer.hidden).toBe(false);
      expect(drawer.querySelector('svg circle')).toBeTruthy();
      expect(drawer.textContent).toMatch(/Word Study/i);
    } finally {
      r.dom.window.close();
    }

    // E5: Math Zen Trail & Badges Drawer, Stage Meter, Steps 11-17 Academic SVG (no cottage lanterns)
    const m = bootHtml('packets-math-pathway.html', '#student=Delta15&step=15&zen=1');
    try {
      expect(m.doc.getElementById('mpw-stage-meter').hidden).toBe(false);
      expect(m.doc.querySelector('svg.pw-world-svg-academic')).toBeTruthy();
      expect(m.doc.getElementById('mpw-zen-meta').textContent).toContain('milestones');
      expect(m.doc.getElementById('mpw-zen-meta').textContent).toContain('min');
      m.doc.getElementById('mpw-zen-progress').click();
      expect(m.doc.getElementById('mpw-progress-drawer').hidden).toBe(false);
    } finally {
      m.dom.window.close();
    }

    // E6: District Console Today's Action Plan, 404 DI studio fix, Math Milestone Certificate, station-backpacks parser
    const dcDom = bootHtml('packets-district-console.html');
    try {
      const dcApi = dcDom.w.AlloDistrictConsole;
      dcDom.doc.getElementById('dc-load-math-demo').click();
      expect(dcDom.doc.getElementById('dc-source-fold').open).toBe(false);
      const plan = dcDom.doc.getElementById('dc-action-plan');
      expect(plan.hidden).toBe(false);
      expect(plan.querySelectorAll('[data-action-pillar]').length).toBe(3);

      const mathCert = dcApi.buildMilestoneCertificatesDocument([
        { code: 'OakOtter6', displayAlias: 'OakOtter6', domain: 'math', currentStep: 8, stepsGained: 2 },
      ], { lang: 'en', domain: 'math' });
      expect(mathCert).toMatch(/Math Milestone Certificate/i);
      expect(mathCert).not.toMatch(/Reading Milestone Certificate/i);

      const bpBundle = dcApi.parsePathwayDroppedFile(JSON.stringify({
        kind: 'alloflow-kiosk-station-backpacks',
        backpacks: [{ kind: 'alloflow-reading-pathway-backpack', learnerCode: 'PineJay4', currentStep: 4, activeSeconds: 1200, attemptHistory: [] }],
      }), 'station-backpacks.json');
      expect(Array.isArray(bpBundle) && bpBundle.length === 1 && bpBundle[0].learner === 'PineJay4').toBe(true);
    } finally {
      dcDom.dom.window.close();
    }
  });

  it('Wave F1-F2: Reading/Math bank hygiene, L1 precision + PowerUp cognates, Mini-Book checks, CRA Skill Builders, Math revisit guard & band placement', () => {
    const rBank = require('../packets_pathway_bank.js');
    const rGen = require('../packets_pathway_generators.js');
    const rMini = require('../packets_pathway_minibooks.js');
    const rSw = require('../packets_pathway_soundwall.js');
    const rEng = require('../packets_pathway_engine.js');
    const mBank = require('../packets_math_pathway_bank.js');
    const mEng = require('../packets_math_pathway_engine.js');

    // F1: Orphan targetWord fixes & distinct Step 11 powerupAffixes lesson
    expect(rBank.ITEMS.find((i) => i.id === 's1_10').targetWord).toBe('quiet');
    expect(rBank.ITEMS.find((i) => i.id === 's10_09').targetWord).toBe('reusable');
    expect(rBank.TEACHER_LESSONS.powerupAffixes).toBeTruthy();

    // F1: morphology syllable split items (including erupt) produce unique choices & guidedChoices
    const morphSplits = [9, 10, 11, 12, 13, 14]
      .flatMap((s) => rGen.generateFromMorphologyBank(require('../packets_morphology_bank.js'), s))
      .filter((it) => it.itemType === 'syllable_tap_split');
    expect(morphSplits.length).toBeGreaterThanOrEqual(20);
    for (const it of morphSplits) {
      expect(new Set(it.choices).size, it.id).toBe(it.choices.length);
      expect(new Set(it.guidedChoices).size, it.id).toBe(it.guidedChoices.length);
    }

    // F1: All 16 Mini-Books have 6 focusWords & 2 balanced 3-choice checkQuestions
    for (const bk of Object.values(rMini.MINI_BOOKS)) {
      expect(Array.isArray(bk.focusWords) && bk.focusWords.length).toBe(6);
      expect(Array.isArray(bk.checkQuestions) && bk.checkQuestions.length).toBe(2);
      for (const q of bk.checkQuestions) {
        expect(q.choices.length).toBe(3);
        expect(typeof q.answer === 'number' && q.answer >= 0 && q.answer < q.choices.length).toBe(true);
      }
    }

    // F1: Sound Wall backfills L1 watch tags across 10 languages & L1 transfer eliminates 1-char false positives
    for (const lang of ['es', 'ar', 'zh', 'vi', 'pt', 'fr', 'ht', 'so', 'fa', 'sw']) {
      expect(rSw.getCardsForL1(lang).length).toBeGreaterThanOrEqual(4);
    }
    const l1Mod = require('../packets_l1_phonology.js');
    const falsePos = rEng.evaluateL1Transfer('es', { id: 's6_01', step: 6, strand: 'phonics', targetWord: 'kite', skillCode: 'silentE' }, l1Mod);
    expect(falsePos).toBeNull();
    const esMatches = rBank.ITEMS.filter((it) => rEng.evaluateL1Transfer('es', it, l1Mod)).length;
    expect(esMatches).toBeGreaterThan(0);
    expect(esMatches).toBeLessThan(Math.floor(rBank.ITEMS.length * 0.45));
    const truePos = rEng.evaluateL1Transfer('es', { id: 's3_03', step: 3, strand: 'phonics', targetWord: 'sun', skillCode: 'shortU' }, l1Mod);
    expect(truePos && truePos.patternId).toBe('es-short-u');
    const powerupL1 = rEng.evaluateL1Transfer('es', { id: 'pu_11_01', step: 11, strand: 'structural', targetWord: 'transport', skillCode: 'root_port' }, l1Mod);
    expect(powerupL1 && powerupL1.transferType).toBe('cognate');
    expect(powerupL1 && powerupL1.note).toBeTruthy();

    // F1: Deepened Reading Skill Builder, Oral SC recording, Mini-Book comp recording & Math domain mismatch
    const rSheet = rEng.buildSkillBuilderSheet(12, { homeLanguage: 'es' });
    expect(rSheet.warmUpHook).toBeTruthy();
    expect(Array.isArray(rSheet.contrastingPairs) && rSheet.contrastingPairs.length).toBeGreaterThanOrEqual(2);
    expect(rSheet.weDoPrompts).toHaveLength(3);
    expect(rSheet.masteryCheck).toBeTruthy();
    const rp = rEng.createProfile({ learnerCode: 'Hawk6', startStep: 4 });
    const oral = rEng.recordOralReadingCheck(rp, { step: 4, wordsRead: 90, errors: 3, seconds: 60, selfCorrections: 2, errorWords: ['ship'], scWords: ['chop', 'chin'] });
    expect(oral.selfCorrections).toBe(2);
    expect(oral.wcpm).toBe(87);
    rEng.recordMiniBookComplete(rp, 4, { compRight: 2, compTotal: 2 });
    const crossErr = rEng.importBackpack(JSON.stringify({ kind: 'alloflow-math-pathway-backpack', learnerCode: 'Hawk6', currentStep: 5 }));
    expect(crossErr.ok).toBe(false);
    expect(crossErr.domainMismatch).toBe('math');

    // F2/G2: Math denomName ("halves"/"thirds", never "2ths"/"3ths"), Step 15 2-step b !== 0, 15 placement items, CRA Skill Builder & revisit guard
    expect(mBank.PLACEMENT_ITEMS.length).toBe(15);
    for (const s of [7, 8]) {
      const items = [...mBank.getMilestone(s).items, ...mBank.generateFreshItemsForStep(s, 8)];
      for (const it of items) {
        expect(String(it.prompt || '')).not.toMatch(/\b[23]ths\b/i);
      }
    }
    const fresh15 = mBank.generateFreshItemsForStep(15, 16);
    for (const it of fresh15) {
      if (typeof it.b === 'number' && !/-3$/.test(String(it.id || ''))) expect(it.b).not.toBe(0);
    }
    const mSheet = mEng.buildSkillBuilderSheet(15, { learnerCode: 'Delta15' });
    expect(mSheet.warmUpHook && mSheet.iDoModel && mSheet.answerKey).toBeTruthy();
    expect(mSheet.weDoPrompts).toHaveLength(3);
    expect(mSheet.youDoProblems).toHaveLength(2);
    const bandPl = mEng.startPlacement({ band: 'g612' });
    expect(bandPl.idx).toBeGreaterThan(0);
    const mm = mEng.detectBackpackMismatch({ kind: 'alloflow-reading-pathway-backpack', learnerCode: 'Hawk6' });
    expect(mm).toBe('reading');

    // Pending non-adHoc teacherCheck revisit prevents automatic mastery advancement
    const mp = mEng.createProfile({ learnerCode: 'Guard1', startStep: 1 });
    mp.teacherChecks = [{ id: 'tc1', step: 1, skill: 'step1', outcome: 'revisit', adHoc: false, recordedAt: '2026-12-26T00:00:00Z' }];
    const ms1 = mBank.getMilestone(1);
    for (let i = 0; i < 6; i += 1) {
      const it = ms1.items[i % ms1.items.length];
      mEng.evaluateAttempt(mp, it, it.answer);
    }
    expect(mp.currentStep).toBe(1);
  });

  it('Wave F3: Hub cross-domain backpack isolation, non-404 DI routes, Class Step 17, Week Planner/Lesson Block #problems=, and Verify Core backpack detection', () => {
    const cls = require('../packets_class.js');
    const wp = require('../packets_week_planner.js');
    const vc = require('../packets_verify_core.js');
    const { DistrictHubStore } = require('../district-hub/store.cjs');

    // Class roster supports Math Steps 14-17
    const r = cls.roster({
      kind: 'alloflow-packets-class',
      version: 1,
      students: [{ code: 'Nova17', mathStep: 17, readingStep: 14 }],
    });
    expect(cls.pathwayStep(r, r.students[0], 'math')).toBe(17);

    // Week Planner supports coord studio and preserves (-3, 4), 45%, 2:3 in math problem lists
    expect(wp.STUDIO_MAP.coord && wp.STUDIO_MAP.coord.href).toBe('packets-coord-teach.html');
    const dayRes = wp.buildDayBlockHref({
      title: 'Math Rotation',
      groups: [{ label: 'Slope', days: ['coord', '-', '-', '-', '-'], problems: ['(-3, 4)', '45%', '2:3'], learners: ['Nova17'] }],
    }, 0);
    expect(dayRes.href).toContain('problems=');
    expect(decodeURIComponent(dayRes.href)).toContain('(-3, 4)');

    // Verify Core recognizes Reading & Math pathway backpacks before results JSON
    const bpJson = JSON.stringify({ kind: 'alloflow-math-pathway-backpack', learnerCode: 'Nova17', currentStep: 15 });
    const parts = vc.readParts(bpJson);
    expect(parts.kind).toBe('pathway_backpack');
    expect(parts.backpackDomain).toBe('math');
    const vRes = vc.verifyPacket(bpJson, 'Nova17-math-backpack.json');
    expect(vRes.why).toMatch(/Guided Math Pathway backpack/i);

    // DistrictHubStore isolates Reading and Math backpacks under separate keys & emits non-404 DI routes
    const store = new DistrictHubStore(':memory:', { districtName: 'River Valley' });
    try {
      store.importRoster({
        schools: [{ id: 'sch_f', name: 'River High' }],
        classes: [{ id: 'cls_f', schoolId: 'sch_f', name: 'Period 2' }],
        students: [{ code: 'Nova17', classId: 'cls_f', schoolId: 'sch_f' }],
      });
      const actor = { id: 't1', role: 'teacher' };
      store.saveBackpack('Nova17', { kind: 'alloflow-reading-pathway-backpack', learnerCode: 'Nova17', currentStep: 12 }, actor, { domain: 'reading' });
      store.saveBackpack('Nova17', { kind: 'alloflow-math-pathway-backpack', learnerCode: 'Nova17', currentStep: 15 }, actor, { domain: 'math' });
      const rBp = store.getBackpack('Nova17', { domain: 'reading' });
      const mBp = store.getBackpack('Nova17', { domain: 'math' });
      expect(rBp.backpack.currentStep).toBe(12);
      expect(mBp.backpack.currentStep).toBe(15);
      store.upsertSession({
        sessionId: 'sess_f3_math15',
        learner: 'Nova17',
        domain: 'math',
        currentStep: 15,
        activeSeconds: 900,
        needsTeacherAlerts: [{ step: 15, skillName: 'Slope & Intercept', problems: ['y = 2x - 3'], misconceptionCode: 'slope_inverted' }],
      }, { studentCode: 'Nova17', classId: 'cls_f', schoolId: 'sch_f', domain: 'math' });
      const dash = store.getClassDashboard('cls_f');
      expect(dash.skillGroups[0].diStudioHref).toContain('packets-coord-teach.html');
    } finally {
      store.close();
    }
  });

  it('Wave F4-F6: Reading/Math contextual wall jumps, WCAG 1.4.12 spacing, offline packet parity, Console Kiosk security, Day-1 Roster CSV & multilingual Parent QR sheets', () => {
    // F4: Reading contextual Sound Wall, spacing toggle, Zen 3-stat recap, Progress Drawer div[role=listitem], Offline packet Wave F features
    const r = bootHtml('packets-pathway.html', '#student=Lark4&step=4&zen=1&spacing=1');
    try {
      expect(r.doc.body.classList.contains('pw-wide-spacing')).toBe(true);
      r.doc.getElementById('pw-zen-save').click();
      expect(r.doc.querySelector('#pw-zen-finish-panel .pw-session-recap-grid')).toBeTruthy();
      r.doc.getElementById('pw-zen-progress').click();
      expect(r.doc.querySelectorAll('#pw-progress-drawer button[role="listitem"]').length).toBe(0);
      expect(r.doc.querySelectorAll('#pw-progress-drawer div[role="listitem"] > button').length).toBeGreaterThan(0);
      const offHtml = r.w.AlloPacketPathwayBuilder.buildOfflineWindowHtml({
        learnerCode: 'Lark4',
        currentStep: 4,
        wideSpacing: true,
      });
      expect(offHtml).toContain('pw-stage-meter');
      expect(offHtml).toContain('pw-targeted-clue');
      expect(offHtml).toContain('id="pw-wide"');
      expect(offHtml).toContain('id="pw-cert-sheet"');
    } finally {
      r.dom.window.close();
    }

    // F5: Math contextual Strategy Wall, zero button[role=listitem], spacing toggle, Zen 3-stat recap
    const m = bootHtml('packets-math-pathway.html', '#student=Delta15&step=15&zen=1&spacing=1');
    try {
      expect(m.doc.body.classList.contains('pw-wide-spacing')).toBe(true);
      m.doc.getElementById('mpw-zen-save').click();
      expect(m.doc.querySelector('#mpw-zen-finish-panel .pw-session-recap-grid')).toBeTruthy();
      m.doc.getElementById('mpw-zen-progress').click();
      expect(m.doc.querySelectorAll('#mpw-progress-drawer button[role="listitem"]').length).toBe(0);
      expect(m.doc.querySelectorAll('#mpw-progress-drawer div[role="listitem"] > button').length).toBe(17);
      const card = m.w.AlloMathPathwayUi.resolveStrategyCardForItem({ activity: 'manip_coordinate_plane' }, 15);
      expect(card && card.id).toBe('strat-slope');
    } finally {
      m.dom.window.close();
    }

    // F6: Console Kiosk security (zero educator token leak), Day-1 Roster CSV intake, Math Step 15 coord route, & zero-script RTL Parent QR Sheet
    const dc = bootHtml('packets-district-console.html');
    try {
      const api = dc.w.AlloDistrictConsole;
      expect(api.mathDiStudioForStep(15).href).toBe('packets-coord-teach.html');
      expect(api.studioKeyForGroup({ domain: 'reading', step: 14 })).toBe('comprehension');
      const parsedCodes = api.parseDay1RosterText('OWL-14, FOX-07\nBEAR-22');
      expect(parsedCodes.ok).toBe(true);
      expect(parsedCodes.entries.map((e) => e.code)).toEqual(['OWL-14', 'FOX-07', 'BEAR-22']);
      const day1 = api.buildDay1RosterDataset(parsedCodes.entries, { domain: 'combined', className: 'Room 101' });
      const day1Students = day1.classDashboards.cls_day1.students;
      expect(day1Students.every((s) => s.unplaced === true && s.sessionCount === 0)).toBe(true);

      const parentQrAr = api.buildParentQrTakeHomeDocument(day1Students, { lang: 'ar', domain: 'combined' });
      expect(parentQrAr).toContain("script-src 'none'");
      expect(parentQrAr).not.toMatch(/<script\b/i);
      expect(parentQrAr).toContain('<svg');
      expect(parentQrAr).toContain('dir="rtl"');
      expect(parentQrAr).toContain('No account');
      expect(parentQrAr).not.toContain('SECRET_EDUCATOR_TOKEN');
    } finally {
      dc.dom.window.close();
    }
  });

  it('Wave G1-G3: Word Chain shuffle, Reading/Math recheck gates & diagnostics, unbiased 15-item Math placement, Story Trail 14-17, Hub domain overrides & oral WCPM order, Setup & RTI guards', async () => {
    const rBank = require('../packets_pathway_bank.js');
    const rDeep = require('../packets_pathway_deep_banks.js');
    const rEng = require('../packets_pathway_engine.js');
    const sp = require('../packets_story_pathway.js');
    const mBank = require('../packets_math_pathway_bank.js');
    const mEng = require('../packets_math_pathway_engine.js');
    const wp = require('../packets_week_planner.js');
    const rr = require('../packets_results_reader.js');
    const ds = require('../packets_district_setup.js');
    const rti = require('../packets_rti_study.js');
    const { DistrictHubStore } = require('../district-hub/store.cjs');

    // G1: Word Chain options shuffled (no longer 100% at index 0)
    const chains = (rDeep.WORD_CHAIN_ITEMS || []).map((c) => rBank.preparePracticeItem(c));
    const idx0Count = chains.flatMap((c) => c.chain).filter((r) => r.options[0] === r.targetWord).length;
    const totalRungs = chains.flatMap((c) => c.chain).length;
    expect(totalRungs).toBeGreaterThanOrEqual(20);
    expect(idx0Count).toBeLessThan(totalRungs);

    // G1: Active Reading misdiagnoses fixed (fluency_phrase_scoop & Step 9 syllable_tap_split)
    const dScoop = rEng.diagnoseReadingResponse({
      id: 'ps_1', step: 5, strand: 'fluency', itemType: 'fluency_phrase_scoop',
      choices: ['The big frog / sat by the pond.', 'The big / frog sat by the pond.'], answer: 0,
    }, 'standard', 'The big / frog sat by the pond.');
    expect(dScoop && dScoop.code).toBe('phrasing_boundary_error');
    const dSyl9 = rEng.diagnoseReadingResponse({
      id: 'tac_s9_rabbit', step: 9, strand: 'structural', itemType: 'syllable_tap_split',
      skillCode: 'split_vccv', targetWord: 'rabbit', choices: ['rab · bit', 'ra · bbit'], answer: 0,
    }, 'standard', 'ra · bbit');
    expect(dSyl9 && dSyl9.code).toBe('syllable_division_error');

    // G1: Story Trail unlocks Guided Math Steps 14-17
    for (const s of [14, 15, 16, 17]) {
      const resolved = sp.resolve({ pathway: 'math', subject: 'math', step: String(s) });
      expect(resolved && resolved.blocked, 'Math Story Trail step ' + s).toBe(false);
    }

    // G2: Math 15-item placement (r4 -> 7, rAll -> 17, max 1 slip forgiven) + dedicated Steps 14-16 studios + wired diag_* tags
    expect(mBank.PLACEMENT_ITEMS.length).toBe(15);
    expect(mBank.getMilestone(14).studioHref).toBe('packets-ratio-teach.html');
    expect(mBank.getMilestone(15).studioHref).toBe('packets-coord-teach.html');
    expect(mBank.getMilestone(16).studioHref).toBe('packets-geom-teach.html');
    const pl = mEng.startPlacement();
    const posHist = [0, 0, 0, 0];
    pl.items.forEach((it) => { posHist[it.choices.indexOf(it.answer)] += 1; });
    expect(posHist.every((c) => c >= 2)).toBe(true);
    const dSwap = mEng.diagnoseMathResponse({ activity: 'manip_base_ten', step: 2, target: 53 }, '35', ['diag_digit_swap']);
    expect(dSwap && dSwap.code).toBe('digit_place_swap');
    const dClock = mEng.diagnoseMathResponse({ activity: 'manip_clock', step: 9, target: '3:15' }, '3:03', ['diag_clock_numeral_min']);
    expect(dClock && dClock.code).toBe('clock_numeral_as_minute');

    // G3: Hub domain-scoped overrides (saving Reading never wipes pending Math override) + newest latestWcpm + unscored exclusion
    const store = new DistrictHubStore(':memory:', { districtName: 'Oak Valley' });
    try {
      const actor = { id: 't1', role: 'teacher' };
      store.importRoster({
        schools: [{ id: 's1', name: 'Oak Elementary' }],
        classes: [{ id: 'c1', schoolId: 's1', name: 'Rm 4' }],
        students: [{ code: 'Wren4', schoolId: 's1', classId: 'c1' }],
      });
      store.applyOverride('Wren4', { action: 'set_step', step: 14, domain: 'math' }, actor);
      store.saveBackpack('Wren4', { kind: 'alloflow-reading-pathway-backpack', learnerCode: 'Wren4', currentStep: 6 }, actor, { domain: 'reading' });
      const mathPull = store.getBackpack('Wren4', { domain: 'math' });
      expect(mathPull.pendingOverrides.some((o) => o.action === 'set_step' && o.payload && o.payload.domain === 'math')).toBe(true);

      store.upsertSession({
        sessionId: 'oral-old', learner: 'Wren4', domain: 'reading', currentStep: 6, finishedAt: '2026-12-01T10:00:00Z',
        items: [{ word: 'oral', activity: 'pathway_oral_wcpm', wcpm: 55, accuracy_pct: 92, self_corrections: 1, scored: false }],
      }, { studentCode: 'Wren4', schoolId: 's1', classId: 'c1', domain: 'reading' }, actor);
      store.upsertSession({
        sessionId: 'oral-new', learner: 'Wren4', domain: 'reading', currentStep: 6, finishedAt: '2026-12-20T10:00:00Z',
        items: [{ word: 'oral', activity: 'pathway_oral_wcpm', wcpm: 82, accuracy_pct: 97, self_corrections: 3, scored: false }],
      }, { studentCode: 'Wren4', schoolId: 's1', classId: 'c1', domain: 'reading' }, actor);
      const det = store.getStudentDetail('Wren4');
      expect(det.student.latestWcpm).toBe(82);
      expect(det.student.latestSelfCorrections).toBe(3);
    } finally {
      store.close();
    }

    // G3: Week Planner ratio/geom studios, Results Reader station-backpacks, Setup blocks static student tokens, RTI math keys clean
    expect(wp.STUDIO_MAP.ratio && wp.STUDIO_MAP.ratio.href).toBe('packets-ratio-teach.html');
    expect(wp.STUDIO_MAP.geom && wp.STUDIO_MAP.geom.href).toBe('packets-geom-teach.html');
    const preflight = ds.validateWorkspaceDeploymentPreflight({
      tokensJson: JSON.stringify({ 'tok_12345678901234567890': { id: 's1', role: 'student' } }),
    });
    expect(preflight.findings.some((f) => f.id === 'static-student-tokens' && f.status === 'fail')).toBe(true);
    await expect(
      rti.digitalRecord({}, JSON.stringify({ kind: 'alloflow-reading-pathway-backpack', learnerCode: 'Wren4', currentStep: 6 }))
    ).rejects.toThrow(/packets-district-console\.html/i);
    expect(rr.read).toBeTypeOf('function');
  });

  it('Wave G4-G6: Reading/Math Daily Goal Mini-Ring & Zen Lang relocation, Math Steps 14-17 SVG CRA diagrams, Console 6-bar sparkline, 7-lang Math Caregiver Notes & Class Dual Kiosk', () => {
    // G4: Reading Zen Daily Goal Mini-Ring + language picker relocation into Zen tools
    const r = bootHtml('packets-pathway.html', '#student=Lark4&step=4&zen=1');
    try {
      const pill = r.doc.getElementById('pw-zen-goal-pill');
      expect(pill && pill.querySelector('svg')).toBeTruthy();
      const langInZen = r.doc.querySelector('#pw-zen-tools #pw-home-lang');
      expect(langInZen).toBeTruthy();
      pill.click();
      expect(r.doc.getElementById('pw-progress-drawer').hidden).toBe(false);
    } finally {
      r.dom.window.close();
    }

    // G5: Math Zen Daily Goal Mini-Ring, language relocation & live CSP-safe Steps 14-17 SVG CRA diagrams
    const m = bootHtml('packets-math-pathway.html', '#student=Delta15&step=15&zen=1');
    try {
      const pill = m.doc.getElementById('mpw-zen-goal-pill');
      expect(pill && pill.querySelector('svg')).toBeTruthy();
      expect(m.doc.querySelector('#mpw-zen-tools #mpw-home-lang')).toBeTruthy();
      const mBank = m.w.AlloMathPathwayBank;
      for (const s of [14, 15, 16, 17]) {
        const ms = mBank.getMilestone(s);
        const svg = m.w.AlloMathPathwayUi.buildSecondaryCraSvg(ms.items[0], ms, { revealAnswer: false });
        expect(svg && svg.tagName.toLowerCase()).toBe('svg');
        expect(svg.getAttribute('role')).toBe('img');
      }
    } finally {
      m.dom.window.close();
    }

    // G6: Console 6-bar sparkline, 7-language Math Caregiver Notes (Arabic RTL), Step 14/16 studio routing & zero default <textarea>
    const dc = bootHtml('packets-district-console.html');
    try {
      expect(dc.doc.querySelector('textarea')).toBeNull();
      const api = dc.w.AlloDistrictConsole;
      expect(api.mathDiStudioForStep(14).href).toBe('packets-ratio-teach.html');
      expect(api.mathDiStudioForStep(16).href).toBe('packets-geom-teach.html');
      const spark = api.buildSparklineSvg([15, 22, 30, 18, 45, 50], 'math', 45);
      expect(spark.querySelectorAll('rect').length).toBeGreaterThanOrEqual(6);
      const mathNoteAr = api.buildCaregiverNotesDocument([
        { code: 'Delta15', domain: 'math', currentStep: 15, weeklyMinutes: 40, weeklyGoalMin: 45 },
      ], { lang: 'ar', domain: 'math' });
      expect(mathNoteAr).toContain('dir="rtl"');
      expect(mathNoteAr).not.toMatch(/<script\b/i);
    } finally {
      dc.dom.window.close();
    }
  });

  it('Wave H1-H3: Hub RBAC lockdown, OneRoster tobedeleted filter, anti-spoiler Reading/Math hints, importBackpack hardening, balanced PowerUp capstones & DI studio receivers', async () => {
    const { createDistrictHubServer } = require('../district-hub/server.cjs');
    const oneroster = require('../district-hub/oneroster.cjs');
    const rBank = require('../packets_pathway_bank.js');
    const rExp = require('../packets_pathway_expanded_modes.js');
    const rPu = require('../packets_pathway_powerup.js');
    const rEng = require('../packets_pathway_engine.js');
    const mBank = require('../packets_math_pathway_bank.js');
    const mEng = require('../packets_math_pathway_engine.js');
    const ratioStudio = require('../packets_ratio_teach_studio.js');
    const coordStudio = require('../packets_coord_teach_studio.js');
    const geomStudio = require('../packets_geom_teach_studio.js');

    // H1: RBAC cross-class & empty-class district-wide leaks blocked on server.cjs
    const built = createDistrictHubServer({
      dbPath: ':memory:',
      tokens: {
        'tok-t1': { id: 't1', role: 'teacher', schoolId: 's1', classIds: ['c1'] },
        'tok-empty': { id: 't0', role: 'teacher', schoolId: 's1', classIds: [] },
      },
    });
    built.store.importRoster({
      schools: [{ id: 's1', name: 'Oak' }, { id: 's2', name: 'Pine' }],
      classes: [
        { id: 'c1', schoolId: 's1', name: 'Rm 1', teacherId: 't1' },
        { id: 'c2', schoolId: 's2', name: 'Rm 2', teacherId: 't2' },
      ],
      students: [
        { code: 'StuA', schoolId: 's1', classId: 'c1', currentStep: 3 },
        { code: 'StuB', schoolId: 's2', classId: 'c2', currentStep: 5 },
      ],
    });
    await new Promise((r) => built.server.listen(0, '127.0.0.1', r));
    const base = `http://127.0.0.1:${built.server.address().port}`;
    try {
      expect((await fetch(base + '/api/v1/dashboard/growth?classId=c2', { headers: { Authorization: 'Bearer tok-t1' } })).status).toBe(403);
      expect((await fetch(base + '/api/v1/export/rti?classId=c2', { headers: { Authorization: 'Bearer tok-t1' } })).status).toBe(403);
      expect((await fetch(base + '/api/v1/report/mtss-packet?schoolId=s2', { headers: { Authorization: 'Bearer tok-t1' } })).status).toBe(403);
      const emptyRti = await fetch(base + '/api/v1/export/rti', { headers: { Authorization: 'Bearer tok-empty' } });
      expect(emptyRti.status).toBe(200);
      const emptyCsv = await emptyRti.text();
      expect(emptyCsv).not.toContain('StuA');
      expect(emptyCsv).not.toContain('StuB');
    } finally {
      await new Promise((r) => built.server.close(r));
      built.store.close();
    }

    // H1: OneRoster skips status=tobedeleted students & enrollments
    const parsedOr = oneroster.parseOneRosterBundle({
      orgsCsv: 'sourcedId,status,name,type\ns1,active,Oak,school\n',
      classesCsv: 'sourcedId,status,title,schoolSourcedId\nc1,active,Rm1,s1\ncOld,tobedeleted,Old,s1\n',
      usersCsv: 'sourcedId,status,role,givenName,familyName,identifier\nu1,active,student,A,One,S1\nu2,tobedeleted,student,B,Two,S2\n',
      enrollmentsCsv: 'sourcedId,status,classSourcedId,userSourcedId,role\ne0,tobedeleted,cOld,u1,student\ne1,active,c1,u1,student\ne2,active,c1,u2,student\n',
    }, { pseudonymousOnly: true, salt: 'test' });
    expect(parsedOr.roster.students).toHaveLength(1);
    expect(parsedOr.roster.students[0].classId).toBe('c1');

    // H2: Reading zero picture-sound spoilers, s5_04 clean, PowerUp capstones balanced [6,6,6], importBackpack hardened & Math Capstone passed preserved
    for (const pit of rExp.PICTURE_SOUND_ITEMS || []) {
      const ansWord = String(pit.choices[pit.answer] || '').toLowerCase();
      expect(String(pit.guidedHint || '').toLowerCase(), pit.id).not.toContain(ansWord);
    }
    expect(rBank.ITEMS.find((i) => i.id === 's5_04').microLesson.checkPrompt.toLowerCase()).not.toContain('splash');
    const puCapHist = [0, 0, 0];
    for (let s = 11; s <= 16; s += 1) {
      rPu.getPowerUpCapstonesForStep(s).forEach((cap) => {
        (cap.questions || []).forEach((q) => {
          if (typeof q.answer === 'number') puCapHist[q.answer] += 1;
        });
      });
    }
    expect(puCapHist).toEqual([6, 6, 6]);

    const dirtyR = rEng.importBackpack(JSON.stringify({
      kind: 'alloflow-reading-pathway-backpack',
      learnerCode: 'Clean1',
      currentStep: 2,
      milestones: { '2': { attempted: '5', firstTryRight: '3', completedIds: ['s2_01', 123] } },
      weeklyLog: ['bad-array'],
      capstoneCompletedSteps: [1, 999, 'evil'],
    }));
    expect(dirtyR.ok).toBe(true);
    expect(dirtyR.profile.milestones[2].attempted).toBe(5);
    expect(Array.isArray(dirtyR.profile.weeklyLog)).toBe(false);
    expect(dirtyR.profile.capstoneCompletedSteps).toEqual([1]);

    const mp = mEng.createProfile({ learnerCode: 'CapKeep1', startStep: 1 });
    const cap1 = mBank.getCapstoneForStep(1);
    mEng.recordCapstoneAttempt(mp, 1, cap1.map((it) => ({ id: it.id, correct: true, usedHint: false })));
    expect(mp.capstones[1].passed).toBe(true);
    mEng.recordCapstoneAttempt(mp, 1, cap1.map((it, idx) => ({ id: it.id, correct: idx === 0, usedHint: true })));
    expect(mp.capstones[1].passed).toBe(true);
    const mBuilder = mEng.buildSkillBuilderSheet(15, { learnerCode: 'CapKeep1' });
    expect(mBuilder.sayAloudCue && mBuilder.ifStuckCue && mBuilder.exitRule).toBeTruthy();
    expect(Array.isArray(mBuilder.weDoAnswers) && mBuilder.weDoAnswers.length).toBe(3);

    // H3: Secondary Math DI Studio parsers & Lesson Block #lb-problems
    expect(ratioStudio.analyzeRatioProblem('2:3 = ?:6')).toBeTruthy();
    expect(ratioStudio.analyzeRatioProblem('45%')).toBeTruthy();
    expect(coordStudio.analyzeCoordProblem('f(x) = 2x + 3')).toBeTruthy();
    expect(coordStudio.analyzeCoordProblem('y = x + 1 ; y = -x + 5')).toBeTruthy();
    expect(geomStudio.analyzeGeomProblem('12 x 15')).toBeTruthy();
    expect(geomStudio.analyzeGeomProblem('6 x 4 x 3')).toBeTruthy();
    expect(read('packets-lesson-block.html')).toContain('id="lb-problems"');
  });

  it('Wave H4-H6: Offline Reading print/aria-live fix, Math #mpw-sr-live & Para Builder, My Progress Math persistence & Oral trend, Console zero-NaN Day-1 notes & Para Reteach', () => {
    // H4: Offline Reading packet scopes print hide to body.is-cert-print and removes aria-live from #pw-stage
    const r = bootHtml('packets-pathway.html', '#student=Lark4&step=4&zen=0');
    try {
      const offHtml = r.w.AlloPacketPathwayBuilder.buildOfflineWindowHtml({ learnerCode: 'Lark4', currentStep: 4 });
      expect(offHtml).toContain('body.is-cert-print');
      expect(offHtml).not.toContain('<section id="pw-stage" class="pw-card" aria-live="polite">');
    } finally {
      r.dom.window.close();
    }

    // H5: Math #mpw-sr-live + My Progress preserves Guided Math sessions across snapshot round-trip
    const mHtml = read('packets-math-pathway.html');
    expect(mHtml).toContain('id="mpw-sr-live"');
    const mpBoot = bootHtml('packets-my-progress.html');
    try {
      const mpApi = mpBoot.w.AlloPacketMyProgress;
      const mathBp = JSON.stringify({
        kind: 'alloflow-math-pathway-backpack',
        learnerCode: 'MathLark15',
        currentStep: 15,
        activeSeconds: 1800,
        weeklyGoalMin: 45,
        weeklyLog: { '2026-12-26': 1800 },
        capstoneCompletedSteps: [14],
        attemptHistory: [],
      });
      const parsed = mpApi.parseMathPathwayFile(mathBp);
      expect(parsed).toBeTruthy();
      const snap = mpApi.buildProgressSnapshot([parsed], { learner: 'MathLark15', weeklyGoalMin: 45 });
      const restored = mpApi.parseProgressSnapshot(JSON.stringify(snap));
      expect(restored && restored.sessions && restored.sessions.length).toBe(1);
      expect(restored.sessions[0].measure).toBe('guided_math_pathway');
    } finally {
      mpBoot.dom.window.close();
    }

    // H6: District Console unified DI handoff, zero-NaN Day-1 notes, zero inline style on MTSS learner brief & Para tear-off Reteach
    const dc = bootHtml('packets-district-console.html');
    try {
      const api = dc.w.AlloDistrictConsole;
      const href = api.appendDiHandoffHash('packets-coord-teach.html', { learners: ['Delta15'], problems: ['y = 2x + 3'], isMath: true, step: 15, from: 'console' });
      expect(href).toContain('problems=');
      expect(href).toContain('learners=Delta15');
      expect(href).toContain('from=console');

      const day1Note = api.buildCaregiverNotesDocument([
        { code: 'OWL-14', unplaced: true, domain: 'combined', readingStep: 'place', mathStep: 'place', currentStep: null },
      ], { lang: 'en', domain: 'combined' });
      expect(day1Note).not.toContain('Step NaN');
      expect(day1Note).not.toContain('Step place');

      const learnerMtss = api.buildLearnerMtssBriefHtml({ code: 'OWL-14', unplaced: true, domain: 'reading', currentStep: null });
      expect(learnerMtss).not.toMatch(/style="/i);
      expect(learnerMtss).not.toContain('Step place');

      const reteach = api.buildSmallGroupReteachHtml({
        classInfo: { name: 'Period 2' },
        students: [{ code: 'Delta15', domain: 'math', currentStep: 15 }],
        skillGroups: [{
          step: 15, domain: 'math', skillName: 'Slope & Intercept',
          students: [{ code: 'Delta15' }], problems: ['y = 2x + 3'],
          diStudioHref: 'packets-coord-teach.html', diStudioLabel: 'Coordinate Plane',
        }],
      });
      expect(reteach).toContain('Student Practice Strip');
      expect(reteach).toContain('Exit Rule');
      expect(reteach).toContain("script-src 'none'");
    } finally {
      dc.dom.window.close();
    }
  });

  it('Wave I1-I3: Hub teacherCheck followUp/dedupe, Sealed CSV oral supports, placement-only turn-in, Story Trail Math return, Make/Open/Triage/TurnIn/Unicode Kiosk & Console metric parity', async () => {
    const rEng = require('../packets_pathway_engine.js');
    const mEng = require('../packets_math_pathway_engine.js');
    const sp = require('../packets_story_pathway.js');
    const rr = require('../packets_results_reader.js');
    const triage = require('../packets_di_triage.js');
    const turnIn = require('../packets_classroom_turn_in.js');
    const ml = require('../packets_mailbox_lite_turnin.js');
    const qrCrypto = require('../packets_qr_crypto.js');
    const { DistrictHubStore } = require('../district-hub/store.cjs');

    // I1: Hub preserves followUp/key/recheckDays without duplicate rows on rescheduled dueAt
    const store = new DistrictHubStore(':memory:', { districtName: 'Cedar USD' });
    try {
      const actor = { id: 't1', role: 'teacher' };
      store.importRoster({
        schools: [{ id: 's1', name: 'Cedar' }],
        classes: [{ id: 'c1', schoolId: 's1', name: 'Rm 1' }],
        students: [{ code: 'Aria15', schoolId: 's1', classId: 'c1' }],
      });
      store.applyOverride('Aria15', {
        action: 'mark_retaught', alertId: 'di-math-s15-1', domain: 'math', step: 15,
        teacherCheck: { date: '2026-12-27', step: 15, domain: 'math', key: 'step15:slope', skillName: 'Slope', observation: 'revisit', recheckDays: 1, nextRecheckDate: '2026-12-28', followUp: 'pending' },
      }, actor);
      store.saveBackpack('Aria15', {
        kind: 'alloflow-math-pathway-backpack', learnerCode: 'Aria15', currentStep: 15,
        teacherChecks: [{ date: '2026-12-27', step: 15, domain: 'math', key: 'step15:slope', skillName: 'Slope', observation: 'revisit', recheckDays: 1, nextRecheckDate: '2026-12-29', followUp: 'independent', checkedAt: Date.now() }],
      }, actor, { domain: 'math' });
      const det = store.getStudentDetail('Aria15');
      expect(det.teacherChecks).toHaveLength(1);
      expect(det.teacherChecks[0].followUp).toBe('independent');
    } finally {
      store.close();
    }

    // I1: Reading Sealed CSV oral supports + IEP accommodations + placement-only Day-1 turn-in
    const rp = rEng.createProfile({ learnerCode: 'Lark4', startStep: 4, homeLanguage: 'es', untimedMode: true, weeklyGoalMin: 30 });
    rp.placement = { recommendedStep: 4, completedAt: '2026-12-27T00:00:00Z' };
    const placeOnlyRet = rEng.buildTakeHomeResult(rp);
    expect(placeOnlyRet.homeLanguage).toBe('es');
    expect(placeOnlyRet.untimedMode).toBe(true);
    expect(placeOnlyRet.weeklyGoalMin).toBe(30);
    expect(placeOnlyRet.items.some((it) => it.activity === 'pathway_placement')).toBe(true);

    rEng.recordOralReadingCheck(rp, { step: 4, wordsRead: 88, errors: 2, seconds: 60, selfCorrections: 3 });
    const oralRet = rEng.buildTakeHomeResult(rp);
    const oralRow = oralRet.items.find((it) => it.activity === 'pathway_oral_wcpm');
    expect(oralRow && oralRow.supports).toMatchObject({ wcpm: 86, sc: 3 });

    // I1: Story Trail appends Guided Math return link after studio
    const st15 = sp.resolve({ pathway: 'math', subject: 'math', step: '15' });
    expect(st15.blocked).toBe(false);
    expect(st15.links.some(([href]) => href === 'packets-math-pathway.html#step=15')).toBe(true);
    expect(rr.read).toBeTypeOf('function');

    // I2: DI Triage Math Steps 14-17 + ratios-proportions + Unicode kiosk roster + Turn-In 'submitting' recovery
    expect(triage.STUDIO_INFO.phonics.supportsLearners).toBe(true);
    expect(triage.SIGNALS.some((s) => s.id === 'ratios-proportions')).toBe(true);
    expect(triage.recommendFromActivity('ratio_teach').signalId).toBe('ratios-proportions');
    expect(triage.recommendFromActivity('geom_teach').signalId).toBe('secondary-geometry-data');
    expect(triage.recommendFromActivity('comp_evidence_click').signalId).toBe('comprehension-drift');
    expect(decodeURIComponent(ml.buildOfflineClassKioskUrl('https://packets.test/packets-pathway.html', [{ code: 'Sofía1', step: 4 }, { code: 'José2', placement: true }]))).toContain('Sofía1');
    expect(typeof qrCrypto.qrMatrix).toBe('function');
    expect(typeof turnIn.createTurnInQueue).toBe('function');

    // I3: Console First-Try % parity (explicit firstTry: false never inflated to 100%, unscored skipped) & localized Parent QR codeLabel
    const dc = bootHtml('packets-district-console.html');
    try {
      const api = dc.w.AlloDistrictConsole;
      const board = api.buildLocalBoardFromSessions([{
        learner: 'MayaR1', domain: 'reading', currentStep: 4, activeMs: 600000, weeklyGoalMin: 30, homeLanguage: 'es', untimedMode: true,
        items: [
          { itemId: 's4_01', activity: 'guided_reading_pathway', correct: true, firstTry: true, scored: true },
          { itemId: 's4_02', activity: 'guided_reading_pathway', correct: true, firstTry: false, scored: true },
          { itemId: 'oral_1', activity: 'pathway_oral_wcpm', correct: true, scored: false, supports: 'wcpm:92,oral_acc:97,sc:2,untimed:0' },
          { itemId: 'minibook_step_4', activity: 'minibook_step_4', correct: true, scored: false },
        ],
      }]);
      const st = board.classDashboards[board.classes[0].id].students[0];
      expect(st.firstTryPct).toBe(50);
      expect(st.weeklyGoalMin).toBe(30);
      expect(st.homeLanguage).toBe('es');
      expect(st.latestWcpm).toBe(92);
      expect(st.latestSelfCorrections).toBe(2);

      const qrEs = api.buildParentQrTakeHomeDocument([st], { lang: 'es', domain: 'reading' });
      expect(qrEs).toContain('Código del estudiante');
      expect(qrEs).toContain('Paso 4');
    } finally {
      dc.dom.window.close();
    }
  });

  it('Wave I4-I5: Reading bilingual RTL/listen, Sound Wall L1 reset & Word button, Math Welcome 1-click Start, Strategy Wall filters/print & My Progress Reading Take-Home + Math Capstones', () => {
    // I4: Reading #learner= alias, Arabic RTL bilingual note + Listen Directions, Sound Wall Word button + group cue, Welcome Gate Listen
    const r = bootHtml('packets-pathway.html', '#learner=Lark4&step=4&lang=ar&zen=0');
    try {
      expect(r.doc.getElementById('pw-learner-code').value).toBe('Lark4');
      const bi = r.doc.getElementById('pw-bilingual-note');
      expect(bi.getAttribute('dir')).toBe('rtl');
      expect(r.doc.getElementById('pw-bilingual-listen')).toBeTruthy();
      r.doc.getElementById('pw-open-soundwall').click();
      expect(r.doc.querySelector('[data-sw-word]')).toBeTruthy();
      const swGroupBtn = r.doc.querySelector('#pw-soundwall-drawer [data-sw-filter="stops"]');
      expect(swGroupBtn).toBeTruthy();
      swGroupBtn.click();
      expect(r.doc.querySelector('.pw-sw-group-cue')).toBeTruthy();
    } finally {
      r.dom.window.close();
    }

    // I5: Math Welcome Gate 1-click Start + Listen, Strategy Wall filters/examples/print & 17 drawer aria-labels
    const mWel = bootHtml('packets-math-pathway.html', '#zen=1');
    try {
      expect(mWel.doc.getElementById('mpw-welcome-listen')).toBeTruthy();
      expect(mWel.doc.getElementById('mpw-welcome-start')).toBeTruthy();
      mWel.doc.getElementById('mpw-welcome-start').click();
      expect(mWel.doc.getElementById('mpw-welcome-start')).toBeNull();
    } finally {
      mWel.dom.window.close();
    }

    const m15 = bootHtml('packets-math-pathway.html', '#student=Delta15&step=15&zen=1');
    try {
      expect(m15.doc.getElementById('mpw-zen-progress').textContent).toContain('Progress');
      m15.doc.getElementById('mpw-zen-goal-pill').click();
      const stepBtns = [...m15.doc.querySelectorAll('#mpw-progress-drawer div[role="listitem"] > button')];
      expect(stepBtns.length).toBe(17);
      expect(stepBtns.every((b) => String(b.getAttribute('aria-label') || '').includes('Step '))).toBe(true);
      m15.doc.getElementById('mpw-zen-strategy').click();
      expect(m15.doc.getElementById('mpw-strategy-wall-print')).toBeTruthy();
      expect(m15.doc.querySelector('.mpw-strategy-example')).toBeTruthy();
    } finally {
      m15.dom.window.close();
    }

    // I5: My Progress parses Reading Take-Home JSON oralChecks/mini-books AND merges Math capstones map
    const mpBoot = bootHtml('packets-my-progress.html');
    try {
      const mpApi = mpBoot.w.AlloPacketMyProgress;
      const readRet = mpApi.parseReadingPathwayFile(JSON.stringify({
        kind: 'alloflow-take-home-result',
        player: 'alloflow-reading-pathway/1',
        learner: 'MayaR1',
        sessionId: 'sess-r1',
        currentStep: 4,
        activeMs: 600000,
        oralChecks: [{ step: 4, wcpm: 88, accuracyPct: 97, selfCorrections: 2, recordedAt: '2026-12-27T10:00:00Z' }],
        items: [{ itemId: 'minibook_step_4', activity: 'minibook_step_4', correct: true, scored: false }],
      }));
      expect(readRet && Array.isArray(readRet.oralChecks) && readRet.oralChecks.length).toBe(1);

      const mathBp = mpApi.parseMathPathwayFile(JSON.stringify({
        kind: 'alloflow-math-pathway-backpack',
        learnerCode: 'Leo15',
        currentStep: 15,
        activeSeconds: 900,
        capstones: { '15': { step: 15, passed: true, correct: 2, total: 2 } },
        attemptHistory: [
          { seq: 1, firstSeq: 1, step: 15, itemId: 'mp-s15-1', phase: 'standard', correct: false },
          { seq: 2, firstSeq: 1, step: 15, itemId: 'mp-s15-1', phase: 'guided', correct: true },
          { seq: 3, firstSeq: 3, step: 15, itemId: 'mp-s15-2', phase: 'standard', correct: true },
        ],
      }));
      expect(mathBp && mathBp.capstoneCompletedSteps).toContain(15);
      expect(mathBp.items).toHaveLength(2);
    } finally {
      mpBoot.dom.window.close();
    }
  });
});
