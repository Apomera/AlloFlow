import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const read = (f) => readFileSync(f, 'utf8');

require('../word_sounds_take_home_loader.js');
const loader = globalThis.AlloWordSoundsTakeHome;
const reader = require('../packets_results_reader.js');
const bank = require('../packets_pathway_bank.js');
const engine = require('../packets_pathway_engine.js');
const windowBuilder = require('../packet_pathway_builder.js');

const EXPECTED_CSP = "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; media-src data: blob:; connect-src 'self'; form-action 'none'; base-uri 'none'";
const BRITISH = /practis|standardis|licence|colour|\bmarking\b|\bmarked\b|\btick(?:ed|s)?\b|USB stick|\bwhilst\b|\bmaths\b|favour|behaviour|\bcentre\b/i;
const PROMISES = /\b(?:safe|safely|safety|safer|unsafe|secure|securely|security|insecure|guarantee[ds]?|certifi(?:ed|cation)|compliant|compliance|tamper-?proof|trusted|bulletproof)\b/i;
const JUDGING = /at grade level|at[- ]risk|\bnormal\b|below benchmark|\bnorms?\b|\bnormed\b|\bnational(?:ly)?\b|percentile|\bproficien|\bdeficit|\bfailing\b/i;
const GRADE_LABEL = /\b(?:grade|gr\.?)\s*\d|\b\d+(?:st|nd|rd|th)\s+grade\b|\bgrades?\s+\d/i;
const UNSAFE_SINK_RE = new RegExp(
  '\\b(' + [
    ['inner', 'HTML'].join(''),
    ['outer', 'HTML'].join(''),
    ['insertAdjacent', 'HTML'].join(''),
    ['document', 'write'].join('\\.'),
    'eval\\s*\\(',
    'new\\s+Function',
  ].join('|') + ')'
);

describe('Guided Reading Pathway — static HTML, CSS, and JS hygiene', () => {
  const htmlSrc = read('packets-pathway.html');
  const cssSrc = read('packets-pathway.css');
  const jsFiles = [
    'packets_pathway_bank.js',
    'packets_pathway_engine.js',
    'packet_pathway_builder.js',
    'packets-pathway.js',
  ];

  it('matches Packets strict CSP, single product name, file-count, 6-group top menu, disclaimer, and footer rules', () => {
    const dom = new JSDOM(htmlSrc);
    const doc = dom.window.document;

    const cspMeta = doc.querySelector('meta[http-equiv="Content-Security-Policy"]');
    expect(cspMeta).toBeTruthy();
    expect(cspMeta.getAttribute('content')).toBe(EXPECTED_CSP);
    const headChildren = [...doc.head.children];
    expect(headChildren.slice(0, headChildren.indexOf(cspMeta)).every((el) => el.tagName === 'META')).toBe(true); // allow-raw-slice: array of DOM elements, not string slicing

    // Product name appears once in #product-name only
    expect(htmlSrc.split('AlloFlow Packets').length - 1).toBe(1);
    expect(doc.getElementById('product-name')?.textContent).toBe('AlloFlow Packets');
    expect(cssSrc).not.toContain('AlloFlow Packets');
    for (const f of jsFiles) expect(read(f), f).not.toContain('AlloFlow Packets');

    // Exact file count = 12 (1 html + 1 icon + 2 css + 8 scripts)
    const icons = [...doc.querySelectorAll('link[rel="icon"]')];
    const styles = [...doc.querySelectorAll('link[rel="stylesheet"]')];
    const scripts = [...doc.querySelectorAll('script[src]')];
    expect(1 + icons.length + styles.length + scripts.length).toBe(12);
    const proof = doc.querySelector('details.proof');
    expect(proof && !proof.hasAttribute('open')).toBe(true);
    expect(doc.getElementById('file-count')?.textContent.trim()).toBe('twelve');

    // Every local href/src resolves on disk
    for (const node of doc.querySelectorAll('[href], [src]')) {
      const raw = node.getAttribute('href') || node.getAttribute('src');
      const base = raw.replace(/#.*$/, '');
      if (!base) continue;
      expect(existsSync(base === './' ? 'index.html' : base), raw).toBe(true);
    }

    // Zero inline handlers/styles and zero unsafe DOM sinks
    expect(doc.querySelectorAll('[style], [onclick], [onchange], [oninput]')).toHaveLength(0);
    for (const f of jsFiles) expect(read(f), f).not.toMatch(UNSAFE_SINK_RE);

    // Honest disclaimer, footer links, and zero banned language
    expect(doc.getElementById('pathway-disclaimer')?.textContent.trim()).toBe(engine.DISCLAIMER);
    const footerLinks = [...doc.querySelectorAll('footer a')].map((a) => [a.textContent.trim(), a.getAttribute('href')]);
    expect(footerLinks).toContainEqual(['Look inside a file', 'packets-verify.html']);
    expect(footerLinks).toContainEqual(['Send feedback', 'packets-feedback.html#from-packets-pathway']);
    expect(footerLinks).toContainEqual(['More from AlloFlow', './']);

    // Check visible text & bank copy for American English, zero promises/judging/grade labels
    const mainText = doc.querySelector('main')?.textContent || '';
    expect(mainText).not.toMatch(BRITISH);
    expect(mainText).not.toMatch(PROMISES);
    expect(mainText).not.toMatch(JUDGING);
    expect(mainText).not.toMatch(GRADE_LABEL);

    const bankText = JSON.stringify({ milestones: bank.MILESTONES, items: bank.ITEMS, placement: bank.PLACEMENT_ITEMS });
    expect(bankText).not.toMatch(BRITISH);
    expect(bankText).not.toMatch(PROMISES);
    expect(bankText).not.toMatch(JUDGING);
    expect(bankText).not.toMatch(GRADE_LABEL);
    dom.window.close();
  });
});

describe('Guided Reading Pathway — bank & adaptive engine (Waves 2A-2C)', () => {
  it('provides 10 grade-label-free milestones, 6 strands, 100 rich 3-step items, and valid DI studio links', () => {
    expect(bank.MILESTONES).toHaveLength(10);
    expect(bank.STRANDS).toHaveLength(6);
    expect(bank.ITEMS).toHaveLength(100);
    expect(bank.PLACEMENT_ITEMS).toHaveLength(20);

    for (const ms of bank.MILESTONES) {
      const items = bank.getItemsForStep(ms.step);
      expect(items, 'step ' + ms.step).toHaveLength(10);
      expect(ms.skillBuilderWords.length).toBeGreaterThanOrEqual(8);
      expect(ms.skillBuilderSentences.length).toBeGreaterThanOrEqual(3);
      // Every mapped DI studio exists on disk
      const studioBase = ms.diStudioHref.split('#')[0];
      expect(existsSync(studioBase), studioBase).toBe(true);
      for (const it of items) {
        expect(it.choices).toHaveLength(4);
        expect(it.answer).toBeGreaterThanOrEqual(0);
        expect(it.answer).toBeLessThan(4);
        expect(it.guidedChoices).toHaveLength(2);
        expect(it.guidedAnswer).toBeGreaterThanOrEqual(0);
        expect(it.guidedAnswer).toBeLessThan(2);
        expect(it.visualCue.length).toBeGreaterThan(3);
        expect(it.guidedHint.length).toBeGreaterThan(8);
        expect(it.microLesson.ruleTitle.length).toBeGreaterThan(3);
        expect(it.microLesson.workedExamples.length).toBeGreaterThanOrEqual(1);
        expect(it.microLesson.checkChoices).toHaveLength(2);
      }
    }
  });

  it('places learners cleanly via adaptive staircase (low, mid, and high ceiling -> secondary track)', () => {
    // Low learner: misses everything -> lands at Step 1
    const low = engine.createPlacementSession(3);
    let guard = 0;
    while (!low.done && guard++ < 20) {
      const item = engine.getCurrentPlacementItem(low);
      const wrongIdx = (item.answer + 1) % item.choices.length;
      engine.answerPlacementItem(low, wrongIdx);
    }
    expect(low.done).toBe(true);
    expect(low.result.recommendedStep).toBe(1);
    expect(low.result.secondaryReady).toBe(false);

    // High learner: answers every item right -> reaches Step 10 + unlocks Secondary Track
    const high = engine.createPlacementSession(3);
    guard = 0;
    while (!high.done && guard++ < 20) {
      const item = engine.getCurrentPlacementItem(high);
      engine.answerPlacementItem(high, item.answer);
    }
    expect(high.done).toBe(true);
    expect(high.result.recommendedStep).toBe(10);
    expect(high.result.secondaryReady).toBe(true);
    expect(high.result.secondaryTrack).toBe('builder');
    expect(high.result.itemsGiven).toBeLessThanOrEqual(12);
  });

  it('auto-places from imported CAT, Sound Skills Check, and Secondary 3-Strand Placement sessions', () => {
    // CAT session: Tier 1-2 solid, Tier 3 missed -> Pathway Step 5 (3 + 2)
    const catPlace = engine.placeFromExternalSession({
      measure: 'word_reading_cat',
      items: [
        { activity: 'word_reading_cat', sound: 'tier_1', correct: true },
        { activity: 'word_reading_cat', sound: 'tier_1', correct: true },
        { activity: 'word_reading_cat', sound: 'tier_2', correct: true },
        { activity: 'word_reading_cat', sound: 'tier_2', correct: true },
        { activity: 'word_reading_cat', sound: 'tier_3', correct: false },
        { activity: 'word_reading_cat', sound: 'tier_3', correct: false },
      ],
    });
    expect(catPlace.recommendedStep).toBe(5);

    // Sound skills check < 75% -> Step 1
    const soundPlace = engine.placeFromExternalSession({
      measure: 'sound_skills_check',
      items: [
        { activity: 'sound_skills_check', correct: true },
        { activity: 'sound_skills_check', correct: false },
        { activity: 'sound_skills_check', correct: false },
        { activity: 'sound_skills_check', correct: false },
      ],
    });
    expect(soundPlace.recommendedStep).toBe(1);

    // HS placement recommending CAT -> Step 8 bridge
    const hsCatPlace = engine.placeFromExternalSession({
      measure: 'hs_reading_placement',
      items: [{ activity: 'hs_placement_summary', word: 'bridge recommend_cat' }],
    });
    expect(hsCatPlace.recommendedStep).toBe(8);
    expect(hsCatPlace.secondaryTrack).toBe('bridge');
  });

  it('enforces 3-step branching and stops looping after 2 failed micro-lesson cycles with a teacher alert + pivot', () => {
    const profile = engine.createProfile({ learnerCode: 'CedarOwl2', startStep: 4 });
    const item = bank.getItemsForStep(4)[0]; // digraph_sh_ch

    // Cycle 1: miss standard -> miss guided -> miss micro-lesson -> retry_later
    const br1 = engine.createBranchState(item, 0);
    const r1a = engine.submitBranchChoice(br1, item, (item.answer + 1) % 4);
    expect(r1a.phase).toBe('guided');
    expect(r1a.choices).toHaveLength(2);
    expect(r1a.visualCue).toBe(item.visualCue);

    const r1b = engine.submitBranchChoice(br1, item, (item.guidedAnswer + 1) % 2);
    expect(r1b.phase).toBe('micro_lesson');
    expect(r1b.microLesson.workedExamples.length).toBeGreaterThanOrEqual(1);

    const r1c = engine.submitBranchChoice(br1, item, (item.microLesson.checkAnswer + 1) % 2);
    expect(r1c.outcome).toBe('retry_later');
    engine.recordOutcome(profile, item, r1c);
    expect(profile.needsTeacherQueue).toHaveLength(0);

    // Cycle 2: miss standard -> miss guided -> miss micro-lesson -> needs_teacher_pivot!
    const key = 'step' + item.step + ':' + item.skillCode;
    const br2 = engine.createBranchState(item, profile.skillCycles[key]);
    engine.submitBranchChoice(br2, item, (item.answer + 1) % 4);
    engine.submitBranchChoice(br2, item, (item.guidedAnswer + 1) % 2);
    const r2c = engine.submitBranchChoice(br2, item, (item.microLesson.checkAnswer + 1) % 2);
    expect(r2c.outcome).toBe('needs_teacher_pivot');
    expect(r2c.teacherAlert).toBeTruthy();
    expect(r2c.teacherAlert.diStudioHref).toContain('packets-chain-teach.html');
    engine.recordOutcome(profile, item, r2c);
    expect(profile.needsTeacherQueue).toHaveLength(1);

    // Next item selector must skip the flagged skill and pivot smoothly to another strand
    const nextItem = engine.selectNextItem(profile, {
      step: 4,
      excludeItemId: item.id,
      confidencePivot: true,
      avoidStrand: item.strand,
    });
    expect(nextItem).toBeTruthy();
    expect(nextItem.skillCode).not.toBe(item.skillCode);
    expect(nextItem.strand).not.toBe(item.strand);

    // Teacher marks skill retaught -> clears queue and unlocks skill
    expect(engine.resolveTeacherAlert(profile, r2c.teacherAlert.id)).toBe(true);
    expect(profile.needsTeacherQueue).toHaveLength(0);
    expect(profile.skillCycles[key]).toBe(0);
  });

  it('auto-advances milestones at >= 80% completion, unlocks Secondary Track after Step 10, and round-trips Backpack JSON', () => {
    const profile = engine.createProfile({ learnerCode: 'PineJay7', startStep: 10 });
    const step10Items = bank.getItemsForStep(10);
    let unlockedSecondary = false;
    for (let i = 0; i < 8; i += 1) {
      const it = step10Items[i];
      const br = engine.createBranchState(it, 0);
      const sub = engine.submitBranchChoice(br, it, it.answer);
      const prog = engine.recordOutcome(profile, it, sub);
      if (prog.unlockedSecondary) unlockedSecondary = true;
    }
    expect(profile.milestones[10].mastered).toBe(true);
    expect(unlockedSecondary).toBe(true);
    expect(profile.secondaryHandoff.track).toBe('advanced');

    const raw = engine.exportBackpack(profile);
    const imported = engine.importBackpack(raw);
    expect(imported.ok).toBe(true);
    expect(imported.profile.learnerCode).toBe('PineJay7');
    expect(imported.profile.milestones[10].mastered).toBe(true);
    expect(imported.profile.secondaryHandoff.track).toBe('advanced');
  });

  it('exports sealed standard CSV/JSON ingested by packets_results_reader.js and surfaces Teacher Alerts in Results', async () => {
    const profile = engine.createProfile({ learnerCode: 'BirchFox9', startStep: 6 });
    const item = bank.getItemsForStep(6)[0];
    const br = engine.createBranchState(item, 1); // 2nd cycle -> triggers needs_teacher_pivot
    engine.submitBranchChoice(br, item, (item.answer + 1) % 4);
    engine.submitBranchChoice(br, item, (item.guidedAnswer + 1) % 2);
    const sub = engine.submitBranchChoice(br, item, (item.microLesson.checkAnswer + 1) % 2);
    engine.recordOutcome(profile, item, sub);

    const resultObj = engine.buildTakeHomeResult(profile);
    const table = loader.resultsCsv(resultObj);
    const hash = loader.sha256(table.basis).hex;
    const sealedCsv = table.text({ method: 'sha256', value: hash });

    const parsed = await reader.read(sealedCsv, { name: 'pathway-birchfox9.csv' });
    expect(parsed.ok).toBe(true);
    expect(parsed.sessions).toHaveLength(1);
    const session = parsed.sessions[0];
    expect(session.learner).toBe('BirchFox9');
    const flagged = session.items.filter((it) => it.activity === 'pathway_needs_teacher' || it.teachKind === 'needs_teacher');
    expect(flagged.length).toBeGreaterThanOrEqual(1);
    expect(flagged[0].target).toContain('step_6:');
    expect(reader.EXTENDED_ACTIVITIES.pathway_needs_teacher[1]).toBe('guided_pathway');

    // Verify Skill Builder sheet builds cleanly for the flagged step
    const sheet = engine.buildSkillBuilderSheet(profile.needsTeacherQueue[0]);
    expect(sheet.title).toContain('Step 6');
    expect(sheet.youDoWords.length).toBeGreaterThanOrEqual(8);
    expect(sheet.diStudioHref).toContain('packets-chain-teach.html');

    // Verify packets-results.js actually wires the Guided Reading Pathway Teacher Check-In alert block
    const resultsJs = read('packets-results.js');
    expect(resultsJs).toContain('data-guided-pathway-alerts');
    expect(resultsJs).toContain('Guided Reading Pathway: Needs a 5-min teacher lesson');
    expect(resultsJs).toContain('packets-pathway.html#step=');
    expect(resultsJs).toContain('&builder=1');

    // Verify packets-cat.js surfaces the Guided Reading Pathway handoff link
    const catJs = read('packets-cat.js');
    expect(catJs).toContain('data-cat-guided-pathway');
    expect(catJs).toContain('packets-pathway.html#from=cat&step=');
  });

  it('compiles a self-contained offline HTML window (current step +/- 1) with zero external URLs and working JSDOM runtime', () => {
    const html = windowBuilder.buildOfflineWindowHtml({
      learnerCode: 'MapleFinch3',
      currentStep: 5,
      radius: 1,
      skin: 'cottage',
    });
    expect(html).not.toMatch(/https?:\/\//i);
    expect(html).not.toMatch(UNSAFE_SINK_RE);
    expect(html).toContain('Steps 4 to 6');
    expect(html).toContain('MapleFinch3');

    const dom = new JSDOM(html, { runScripts: 'dangerously', url: 'https://packets.test/offline.html' });
    const doc = dom.window.document;
    expect(doc.querySelectorAll('#pw-map .pw-step')).toHaveLength(3);
    expect(doc.querySelectorAll('#pw-stage .pw-choice')).toHaveLength(4);
    dom.window.close();
  });

  it('boots packets-pathway.html in JSDOM with CAT deep link (#from=cat&step=5&student=RiverFox4) and runs interactive 3-step branching', () => {
    const dom = new JSDOM(read('packets-pathway.html'), {
      runScripts: 'outside-only',
      url: 'https://packets.test/packets-pathway.html#from=cat&step=5&student=RiverFox4&builder=1',
    });
    for (const s of [
      'packets-page.js',
      'word_sounds_take_home_loader.js',
      'packets_results_reader.js',
      'packets_handoff.js',
      'packets_pathway_bank.js',
      'packets_pathway_engine.js',
      'packet_pathway_builder.js',
      'packets-pathway.js',
    ]) {
      dom.window.eval(read(s));
    }
    dom.window.document.dispatchEvent(new dom.window.Event('DOMContentLoaded'));
    const doc = dom.window.document;
    expect(doc.getElementById('pw-learner-code').value).toBe('RiverFox4');
    expect(doc.getElementById('pw-stage-heading').textContent).toContain('Step 5');
    // builder=1 auto-opens 1-page Skill Builder preview
    expect(doc.getElementById('pw-builder-sheet').hidden).toBe(false);
    expect(doc.getElementById('pw-builder-sheet').textContent).toContain('1-Page Skill Builder: Step 5');

    // Toggle skin Cottage -> Milestone Cards
    doc.getElementById('pw-skin-cards').click();
    expect(doc.getElementById('pw-skin-cards').getAttribute('aria-pressed')).toBe('true');
    expect(doc.getElementById('pw-map-heading').textContent).toContain('Reading Milestones');

    // Click a wrong answer on Standard -> transitions to Guided (2 choices + visual clue)
    const step5Item = bank.getItemsForStep(5)[0];
    const buttons1 = [...doc.querySelectorAll('#pw-stage-host .pw-choice-btn')];
    expect(buttons1).toHaveLength(4);
    buttons1[(step5Item.answer + 1) % 4].click();
    expect(doc.querySelector('#pw-stage-host [data-branch-phase="guided"]')).toBeTruthy();
    const buttons2 = [...doc.querySelectorAll('#pw-stage-host .pw-choice-btn')];
    expect(buttons2).toHaveLength(2);

    // Click wrong answer on Guided -> transitions to 30-second Mini-Lesson
    buttons2[(step5Item.guidedAnswer + 1) % 2].click();
    expect(doc.querySelector('#pw-stage-host [data-branch-phase="micro_lesson"]')).toBeTruthy();

    // Wave 2D: verify spoken read-aloud controls on Mini-Lesson, Guided, and top bar
    expect(doc.getElementById('pw-toggle-autoread')).toBeTruthy();
    expect(doc.getElementById('pw-toggle-slow')).toBeTruthy();
    expect(doc.querySelector('#pw-stage-host [data-pw-listen="prompt"]')?.textContent).toContain('Listen to mini-lesson');
    expect(doc.querySelector('#pw-stage-host [data-pw-listen="choices"]')).toBeTruthy();

    // Verify auto-read and slow pace toggles flip aria-pressed cleanly
    doc.getElementById('pw-toggle-slow').click();
    expect(doc.getElementById('pw-toggle-slow').getAttribute('aria-pressed')).toBe('true');
    dom.window.close();
  });

  it('Wave 2D: integrates K-5 Guided Reading Pathway into My Reading Progress (unified K-12 view) and includes Listen in offline windows', async () => {
    const tracker = require('../packets-my-progress.js');

    // Offline window includes calm Listen button
    const offlineHtml = windowBuilder.buildOfflineWindowHtml({ learnerCode: 'LoonSong2', currentStep: 2, radius: 1 });
    expect(offlineHtml).toContain('id="pw-listen"');

    // Build a real sealed Guided Pathway CSV and parse it through packets_results_reader.js
    const profile = engine.createProfile({ learnerCode: 'LoonSong2', startStep: 6 });
    const items6 = bank.getItemsForStep(6);
    const brOk = engine.createBranchState(items6[0], 0);
    engine.recordOutcome(profile, items6[0], engine.submitBranchChoice(brOk, items6[0], items6[0].answer));
    const brFlag = engine.createBranchState(items6[1], 1);
    engine.submitBranchChoice(brFlag, items6[1], (items6[1].answer + 1) % 4);
    engine.submitBranchChoice(brFlag, items6[1], (items6[1].guidedAnswer + 1) % 2);
    engine.recordOutcome(profile, items6[1], engine.submitBranchChoice(brFlag, items6[1], (items6[1].microLesson.checkAnswer + 1) % 2));

    const resObj = engine.buildTakeHomeResult(profile);
    const tbl = loader.resultsCsv(resObj);
    const csv = tbl.text({ method: 'sha256', value: loader.sha256(tbl.basis).hex });
    const parsed = await reader.read(csv, { name: 'pathway-loonsong2.csv' });
    expect(parsed.ok).toBe(true);

    // summarizeSessions captures guidedPathway cleanly while keeping 4 secondary strands intact
    const sum = tracker.summarizeSessions(parsed.sessions, { weeklyGoalMin: 45 });
    expect(sum.guidedPathway).toBeTruthy();
    expect(sum.guidedPathway.highestStep).toBe(6);
    expect(sum.guidedPathway.sessions).toBe(1);
    expect(sum.guidedPathway.items).toBe(2);
    expect(sum.guidedPathway.needsTeacherAlerts).toHaveLength(1);
    expect(sum.history[0].strandLabel).toBe('Guided Reading Pathway');
    expect(sum.strandList).toHaveLength(4);

    // When no Guided Pathway sessions are present, guidedPathway stays null
    const emptySum = tracker.summarizeSessions([], { weeklyGoalMin: 45 });
    expect(emptySum.guidedPathway).toBeNull();
  });
});
