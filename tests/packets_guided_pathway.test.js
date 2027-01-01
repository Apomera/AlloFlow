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
const deepBanks = require('../packets_pathway_deep_banks.js');
const expandedModes = require('../packets_pathway_expanded_modes.js');
const powerUp = require('../packets_pathway_powerup.js');
const miniBooks = require('../packets_pathway_minibooks.js');
const soundWall = require('../packets_pathway_soundwall.js');
const generators = require('../packets_pathway_generators.js');
const morphBank = require('../packets_morphology_bank.js');
const grammarBank = require('../packets_grammar_bank.js');
const compBank = require('../packets_comp_passages.js');
const l1Phonology = require('../packets_l1_phonology.js');
const windowBuilder = require('../packet_pathway_builder.js');

const EXPECTED_CSP = "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; media-src data: blob:; connect-src 'self' https://script.google.com https://script.googleusercontent.com; form-action 'none'; base-uri 'none'";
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
    'packets_pathway_checks.js',
    'packets_pathway_bank.js',
    'packets_pathway_deep_banks.js',
    'packets_pathway_expanded_modes.js',
    'packets_pathway_powerup.js',
    'packets_pathway_minibooks.js',
    'packets_pathway_soundwall.js',
    'packets_pathway_generators.js',
    'packets_pathway_returns.js', 'packets_pathway_oral.js', 'packets_pathway_engine.js', 'packets_pathway_reading_tools.js',
    'packets_pathway_speech.js',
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
    expect(headChildren.slice(0, headChildren.indexOf(cspMeta)).every((el) => el.tagName === 'META')).toBe(true);

    // Product name appears once in #product-name only
    expect(htmlSrc.split('AlloFlow Packets').length - 1).toBe(1);
    expect(doc.getElementById('product-name')?.textContent).toBe('AlloFlow Packets');
    expect(cssSrc).not.toContain('AlloFlow Packets');
    for (const f of jsFiles) expect(read(f), f).not.toContain('AlloFlow Packets');

    // Exact file count = 33 (1 html + 1 icon + 3 css + 28 scripts; optional export/bank scripts lazy-loaded)
    const icons = [...doc.querySelectorAll('link[rel="icon"]')];
    const styles = [...doc.querySelectorAll('link[rel="stylesheet"]')];
    const scripts = [...doc.querySelectorAll('script[src]')];
    expect(1 + icons.length + styles.length + scripts.length).toBe(33);
    expect(scripts.map(s => s.getAttribute('src'))).toContain('packets_pathway_oral.js');
    expect(scripts.map(s => s.getAttribute('src'))).toContain('packets_pathway_reading_tools.js');
    expect(scripts.map(s => s.getAttribute('src'))).toContain('packets_pathway_checks.js');
    expect(scripts.map(s => s.getAttribute('src'))).toContain('packets_pathway_passage.js');
    expect(scripts.map(s => s.getAttribute('src'))).toContain('packets_pathway_returns.js');
    expect(scripts.map(s => s.getAttribute('src'))).toContain('packets_pathway_speech.js');
    expect(scripts.map(s => s.getAttribute('src'))).toContain('packets_zip.js');
    expect(scripts.map(s => s.getAttribute('src'))).toContain('packets_mailbox_lite_turnin.js');
    const proof = doc.querySelector('details.proof');
    expect(proof && !proof.hasAttribute('open')).toBe(true);
    expect(doc.getElementById('file-count')?.textContent.trim()).toBe('thirty-three');
    expect(scripts.map(s => s.getAttribute('src'))).toContain('packets_pathway_word_models.js');
    expect(scripts.map(s => s.getAttribute('src'))).toContain('packets_pathway_recordings.js');
    expect(scripts.map(s => s.getAttribute('src'))).toContain('packets-reading-download.js');
    expect(doc.getElementById('pw-teacher-kit').hidden).toBe(true);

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

  it('reopens the exact teaching lesson for the full set of offline school alerts', () => {
    let tasks = 0;
    for (let step = 1; step <= 16; step++) {
      const payload = windowBuilder.buildPayload({ currentStep: step, radius: 0, schoolMode: true });
      for (const item of payload.items) {
        const sheet = engine.returnedSkillSheet(step, item.id, item.skillCode);
        expect(sheet, item.id).toBeTruthy();
        expect(sheet.step).toBe(step);
        expect(sheet.lessonId).toBe(engine.buildSkillBuilderSheet(item).lessonId);
        tasks++;
      }
    }
    expect(tasks).toBeGreaterThanOrEqual(314);
    expect(engine.returnedSkillSheet(16, 'pu16_gram_1', 'pu_cross_text')).toBeNull();
    expect(engine.returnedSkillSheet(16, 'pu16_gram_1', 'arbitrary learner text')).toBeNull();
    expect(engine.returnedSkillSheet(16, '', 'pu_colon_elaboration').scopeNote).toContain('different example');
    expect(engine.returnedSkillSheet(99, '', 'pu_colon_elaboration')).toBeNull();
  });

  it('opens a private Step 16 teaching sheet from the real results link and leaves saved work alone', () => {
    for (const skill of ['pu_colon_elaboration', 'unknown_pattern']) {
      const dom = new JSDOM(read('packets-pathway.html'), {
        runScripts: 'outside-only',
        url: 'https://packets.test/packets-pathway.html#from=results&builder=1&step=16&task=pu16_gram_1&skill=' + skill
      });
      const { document: doc, localStorage: storage } = dom.window;
      try {
        const old = engine.exportBackpack(engine.createProfile({ learnerCode: 'OtherCode7', startStep: 3 }));
        storage.setItem(engine.STORAGE_KEY, old);
        storage.setItem('alloflow-packets-pathway-remember/1', '1');
        for (const script of doc.querySelectorAll('script[src]')) dom.window.eval(read(script.getAttribute('src')));
        doc.dispatchEvent(new dom.window.Event('DOMContentLoaded'));
        const sheet = doc.getElementById('pw-builder-sheet');
        expect(sheet.hidden).toBe(false);
        expect(doc.activeElement).toBe(sheet);
        expect(sheet.textContent).not.toContain('OtherCode7');
        if (skill === 'pu_colon_elaboration') {
          expect(sheet.textContent).toContain('1-Page Skill Builder: Step 16');
          const target = engine.returnedSkillSheet(16, 'pu16_gram_1', skill);
          expect(target.lessonId).toBe('colon');
          expect(sheet.textContent).toContain(target.targetPattern);
          expect(sheet.querySelector('a').getAttribute('href')).toBe(target.diStudioHref);
        } else {
          expect(sheet.textContent).toContain('could not match');
          expect(sheet.querySelector('a')).toBeNull();
        }
        expect(storage.getItem(engine.STORAGE_KEY)).toBe(old);
      } finally { dom.window.close(); }
    }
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

  it.each(['packets-pathway.html#zen=1', 'packets-pathway.html'])('opens an answerable first question via %s even if a later step is unavailable', href => {
    const home = new JSDOM(read('packets.html')).window;
    expect(home.document.querySelector('a[href="' + href + '"]')).toBeTruthy();
    home.close();
    const dom = new JSDOM(read('packets-pathway.html'), {
      runScripts: 'outside-only', url: 'https://packets.test/' + href,
    });
    const w = dom.window, doc = w.document;
    try {
      for (const script of doc.querySelectorAll('script[src]')) w.eval(read(script.getAttribute('src')));
      const pathway = w.AlloReadingPathway;
      w.AlloReadingPathway = { ...pathway, getStepGoal(profile, step) {
        if (step === 11) throw new Error('Unavailable step materials');
        return pathway.getStepGoal(profile, step);
      } };
      doc.dispatchEvent(new w.Event('DOMContentLoaded'));
      const host = doc.getElementById('pw-stage-host');
      expect(doc.querySelector('#pw-map-grid button:disabled').textContent).toMatch(/Step 11 unavailable/);
      expect(host.querySelectorAll('[data-pw-choice]')).toHaveLength(4);
      expect(host.querySelector('[data-pw-auto]').getAttribute('aria-pressed')).toBe('true');
      expect(host.querySelector('.pw-listening-tools [data-pw-listen="prompt"]')).toBeTruthy();
      expect(host.querySelector('.pw-listening-tools [aria-label="Stop audio"]')).toBeTruthy();
      expect(host.querySelectorAll('[data-pw-listen="prompt"]')).toHaveLength(1);
      expect(host.querySelector('.pw-pic-grid').nextElementSibling.classList.contains('pw-audio-row')).toBe(true);
      const cat = host.querySelector('[data-picture-word="cat"]');
      expect(cat.querySelector('[data-pw-caption]').hidden).toBe(true);
      host.querySelector('[data-pw-words]').click();
      expect(cat.querySelector('[data-pw-caption]').hidden).toBe(false);
      host.querySelector('[data-pw-auto]').click();
      cat.click();
      expect(host.querySelectorAll('[data-branch-phase="guided"] [data-pw-choice]')).toHaveLength(2);
      host.querySelector('[data-picture-word="sun"]').click();
      expect(host.querySelector('[data-branch-phase="standard"] button')).toBeTruthy();
    } finally { w.close(); }
  });

  it('keeps picture choices ahead of feedback and restores the same controls in Teacher Tools', () => {
    expect(read('packets.html')).toContain('href="packets-pathway.html#zen=1"');
    const dom = new JSDOM(read('packets-pathway.html'), {
      runScripts: 'outside-only',
      url: 'https://packets.test/packets-pathway.html#zen=1',
    });
    const { document: doc } = dom.window;
    const byId = id => doc.getElementById(id);
    try {
      for (const script of doc.querySelectorAll('script[src]')) dom.window.eval(read(script.getAttribute('src')));
      dom.window.document.dispatchEvent(new dom.window.Event('DOMContentLoaded'));
      const progress = byId('pw-picture-progress');
      const feedback = byId('pw-feedback');
      const host = byId('pw-stage-host');
      const cards = host.querySelectorAll('.pw-pic-card[data-pw-choice]');
      expect(cards).toHaveLength(4);
      expect(progress.hidden).toBe(false);
      expect(progress.open).toBe(false);
      expect(progress.contains(byId('pw-phase-pill'))).toBe(true);
      expect(host.compareDocumentPosition(feedback) & dom.window.Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
      expect(host.querySelector('[data-pw-listen="prompt"]').getAttribute('aria-label')).toBeTruthy();
      byId('pw-toggle-zen').click();
      expect(progress.hidden).toBe(true);
      expect(byId('pw-zen-bar').contains(byId('pw-zen-meta'))).toBe(true);
      expect(feedback.nextElementSibling).toBe(host);
      expect(doc.activeElement).toBe(byId('pw-enter-zen'));
      byId('pw-enter-zen').click();
      expect(progress.hidden).toBe(false);
      expect(byId('pw-zen-tools').open).toBe(false);
      expect(doc.activeElement).toBe(byId('pw-zen-tools').querySelector('summary'));
      expect(host.querySelector('.pw-pic-card')).toBe(cards[0]);
      expect(doc.querySelectorAll('#pw-feedback')).toHaveLength(1);
    } finally {
      dom.window.close();
    }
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
      'packets_station_bilingual.js',
      'packets_l1_phonology.js',
      'word_sounds_wordlist_en.js',
      'packets_morphology_bank.js',
      'packets_grammar_bank.js',
      'packets_comp_passages.js',
      'packets_pathway_bank.js',
      'packets_pathway_deep_banks.js',
      'packets_pathway_expanded_modes.js',
      'packets_pathway_generators.js',
      'packets_pathway_returns.js', 'packets_pathway_oral.js', 'packets_pathway_engine.js', 'packets_pathway_reading_tools.js',
      'packets_district_sync.js',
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

  it('Phase A (Waves 3A-3B): generates non-repeating CAT & Morphology items, runs 3 tactile item types, idle-aware weekly timer, capstones, and bilingual directions', () => {
    // 1. Real CAT pool-01 -> 96 fresh items across Steps 3-10 with embedded MP3 audio & sound-box items
    const pool1 = JSON.parse(read('packets_cat_pools/pool-01.json'));
    let totalCatGen = 0;
    let soundBoxGen = 0;
    for (let step = 3; step <= 10; step += 1) {
      const gen = generators.generateFromCatPool(pool1, step, { seed: 'RiverFox4' });
      expect(gen).toHaveLength(12);
      totalCatGen += gen.length;
      for (const it of gen) {
        expect(it.audioDataUri).toContain('data:audio/');
        if (it.itemType === 'sound_box_map') soundBoxGen += 1;
      }
    }
    expect(totalCatGen).toBe(96);
    expect(soundBoxGen).toBeGreaterThanOrEqual(6);

    // 2. Real Morphology bank -> non-repeating Step 9 & Step 10 syllable splits + meaning MC
    const m9 = generators.generateFromMorphologyBank(morphBank, 9, { limit: 20 });
    const m10 = generators.generateFromMorphologyBank(morphBank, 10, { limit: 24 });
    expect(m9.length).toBeGreaterThanOrEqual(15);
    expect(m10.length).toBeGreaterThanOrEqual(20);
    expect(m10.some((it) => it.itemType === 'syllable_tap_split')).toBe(true);
    expect(m10.some((it) => it.itemType === 'mc')).toBe(true);

    // 3. Engine tactile evaluation for sound_box_map, syllable_tap_split, and pattern_sort_2bin
    const sbItem = generators.getTactileItemsForStep(4).find((it) => it.itemType === 'sound_box_map');
    const brSb = engine.createBranchState(sbItem, 0);
    expect(engine.submitBranchChoice(brSb, sbItem, { tileValues: ['ch', 'i', 'p'] }).phase).toBe('guided');
    expect(engine.submitBranchChoice(brSb, sbItem, { tileValues: ['sh', 'i', 'p'] }).outcome).toBe('completed_guided');

    const spItem = generators.getTactileItemsForStep(10).find((it) => it.itemType === 'syllable_tap_split');
    const brSp = engine.createBranchState(spItem, 0);
    expect(engine.submitBranchChoice(brSp, spItem, { splitIndices: [2, 6] }).outcome).toBe('mastered');

    const sortItem = generators.getTactileItemsForStep(6).find((it) => it.itemType === 'pattern_sort_2bin');
    const brSort = engine.createBranchState(sortItem, 0);
    expect(engine.submitBranchChoice(brSort, sortItem, { sortCorrectCount: 4, sortTotal: 4 }).outcome).toBe('mastered');

    // 4. Idle-aware weekly active seconds & capstones
    const prof = engine.createProfile({ learnerCode: 'CedarFox8', startStep: 5, weeklyGoalMin: 30 });
    engine.recordActiveSeconds(prof, 180); // 3 min
    const usage = engine.getWeeklyUsage(prof);
    expect(usage.weeklyMinutes).toBe(3);
    expect(usage.goalMin).toBe(30);
    expect(usage.status).toBe('needs_minutes');
    expect(engine.recordCapstoneComplete(prof, 5, 2, 2)).toBe(true);
    expect(prof.capstoneCompletedSteps).toContain(5);

    // 5. JSDOM tactile UI + bilingual Spanish directions + Capstone Story Check
    const dom = new JSDOM(read('packets-pathway.html'), {
      runScripts: 'outside-only',
      url: 'https://packets.test/packets-pathway.html#step=9&student=CedarFox8',
    });
    for (const s of [
      'packets-page.js',
      'word_sounds_take_home_loader.js',
      'packets_results_reader.js',
      'packets_handoff.js',
      'packets_station_bilingual.js',
      'packets_l1_phonology.js',
      'word_sounds_wordlist_en.js',
      'packets_morphology_bank.js',
      'packets_grammar_bank.js',
      'packets_comp_passages.js',
      'packets_pathway_bank.js',
      'packets_pathway_deep_banks.js',
      'packets_pathway_expanded_modes.js',
      'packets_pathway_generators.js',
      'packets_pathway_returns.js', 'packets_pathway_oral.js', 'packets_pathway_engine.js', 'packets_pathway_reading_tools.js',
      'packets_district_sync.js',
      'packet_pathway_builder.js',
      'packets-pathway.js',
    ]) {
      dom.window.eval(read(s));
    }
    dom.window.document.dispatchEvent(new dom.window.Event('DOMContentLoaded'));
    const doc = dom.window.document;

    // Select Spanish directions -> bilingual banner renders cleanly
    const langSel = doc.getElementById('pw-home-lang');
    langSel.value = 'es';
    langSel.dispatchEvent(new dom.window.Event('change'));
    expect(doc.getElementById('pw-bilingual-note').hidden).toBe(false);
    expect(doc.getElementById('pw-bilingual-note').textContent.length).toBeGreaterThan(10);

    // Open Connected-Reading Capstone Story Check for Step 9
    doc.getElementById('pw-open-capstone').click();
    expect(doc.querySelector('[data-capstone-step="9"]')).toBeTruthy();
    expect(doc.querySelector('.pw-capstone-passage').textContent).toContain('maple');
    dom.window.close();
  });

  it('Wave 4 (Deep Banks + Lexia-Plus Mastery, Spaced Retention & L1 Scaffolding): verifies 60 audio-first items, 80 fluency, 100 vocab, 5 tactile modes, 18 capstones, Grammar/Comp adapters, 7-day retention, and Spanish L1 transfer', () => {
    // 1. Audio-first Step 1-2 bank keys match real audio_bank/phonemes.json & letters.json
    const phonemesJson = JSON.parse(read('audio_bank/phonemes.json'));
    const lettersJson = JSON.parse(read('audio_bank/letters.json'));
    expect(deepBanks.STEP_1_2_AUDIO_FIRST).toHaveLength(60);
    const letterDrills = deepBanks.STEP_1_2_AUDIO_FIRST.filter((it) => it.letterKey);
    expect(letterDrills).toHaveLength(26);
    for (const dr of letterDrills) {
      if (dr.phonemeKey) expect(phonemesJson[dr.phonemeKey], 'phoneme:' + dr.phonemeKey).toContain('data:audio/');
      expect(lettersJson[dr.letterKey], 'letter:' + dr.letterKey).toContain('data:audio/');
    }

    // 2. Fluency, vocabulary, tactile items and three Story Checks per foundational step.
    expect(deepBanks.FLUENCY_ITEMS).toHaveLength(80);
    expect(deepBanks.VOCAB_ITEMS).toHaveLength(100);
    expect(deepBanks.WORD_CHAIN_ITEMS).toHaveLength(10);
    expect(deepBanks.SENTENCE_CLOZE_ITEMS).toHaveLength(10);
    let totalTactile = 0;
    let totalCapstones = 0;
    for (let s = 1; s <= 10; s += 1) {
      const tac = generators.getTactileItemsForStep(s);
      expect(tac.length, 'tactile step ' + s).toBeGreaterThanOrEqual(1);
      totalTactile += tac.length;
      const caps = generators.getCapstonesForStep(s);
      expect(caps.length, 'capstone step ' + s).toBe(3);
      totalCapstones += caps.length;
    }
    expect(totalTactile).toBe(148);
    expect(totalCapstones).toBe(30);

    // 3. Real Grammar Bank & Comprehension Passage adapters
    const gramS9 = deepBanks.generateFromGrammarBank(grammarBank, 9, { limit: 20 });
    expect(gramS9.length).toBeGreaterThanOrEqual(18);
    expect(gramS9.some((it) => it.itemType === 'sentence_cloze')).toBe(true);
    const compS10 = deepBanks.generateFromCompBank(compBank, 10, { limit: 15 });
    expect(compS10.length).toBeGreaterThanOrEqual(10);
    expect(compS10.every((it) => it.strand === 'comprehension')).toBe(true);

    // 4. Engine scoring for word_chain_swap & sentence_cloze + fluency automaticity
    const chainItem = deepBanks.WORD_CHAIN_ITEMS[0];
    const brChain = engine.createBranchState(chainItem, 0);
    expect(engine.submitBranchChoice(brChain, chainItem, { chainCorrectCount: 3, chainTotal: 3 }).outcome).toBe('mastered');

    const clozeItem = deepBanks.SENTENCE_CLOZE_ITEMS[0];
    const brCloze = engine.createBranchState(clozeItem, 0);
    expect(engine.submitBranchChoice(brCloze, clozeItem, { choiceIndex: clozeItem.answer }).outcome).toBe('mastered');

    // 5. Step Strand Unit Checklist + 7-Day Spaced Retention + Fluency Automaticity
    const day0 = Date.parse('2026-12-01T12:00:00Z');
    const day8 = Date.parse('2026-12-09T12:00:00Z');
    const prof = engine.createProfile({ learnerCode: 'LoonSong2', startStep: 4, homeLanguage: 'es' });
    const fluItem = deepBanks.FLUENCY_ITEMS.find((it) => it.step === 4);
    const brFlu = engine.createBranchState(fluItem, 0);
    const resFlu = engine.submitBranchChoice(brFlu, fluItem, fluItem.answer);
    engine.recordOutcome(prof, fluItem, resFlu, { responseMs: 1800, now: day0 });
    expect(prof.fluencyFastCount).toBe(1);
    const checklist = engine.getStepStrandChecklist(prof, 4);
    expect(checklist.find((u) => u.strand === 'fluency').completed).toBe(1);

    // Day 0 -> no review due yet; Day 8 -> spaced retention item surfaces automatically!
    expect(engine.getDueReviews(prof, day0)).toHaveLength(0);
    expect(engine.getDueReviews(prof, day8)).toHaveLength(1);
    const nextDue = engine.selectNextItem(prof, { step: 4, now: day8, extraItems: [fluItem] });
    expect(nextDue._isSpacedReview).toBe(true);
    expect(nextDue.id).not.toBe(fluItem.id);
    expect(nextDue.skillCode).toBe(fluItem.skillCode);
    expect(nextDue.stimulus).not.toBe(fluItem.stimulus);

    // 6. L1-Aware Multilingual Scaffolding (Spanish 'es' learner missing 'ship' -> contrast clue + alert note!)
    const shipItem = {
      id: 'test_ship_l1', step: 4, strand: 'phonics', skillCode: 'digraph_sh', skillName: 'sh digraph',
      targetWord: 'ship', prompt: 'Pick SHIP', stimulus: 'ship',
      choices: ['ship', 'chip', 'sheep', 'sip'], answer: 0,
      guidedChoices: ['ship', 'chip'], guidedAnswer: 0,
      visualCue: '[sh] i p', guidedHint: 'Listen to /sh/.',
      microLesson: { ruleTitle: 'sh', ruleBody: 'sh says /sh/', workedExamples: [], checkPrompt: 'Pick', checkStimulus: 'ship', checkChoices: ['ship', 'chip'], checkAnswer: 0 },
    };
    const l1Clue = engine.evaluateL1Transfer('es', shipItem, l1Phonology);
    expect(l1Clue && l1Clue.matched).toBe(true);
    expect(l1Clue.languageName).toBe('Spanish');

    const brL1 = engine.createBranchState(shipItem, 1);
    engine.submitBranchChoice(brL1, shipItem, 1);
    engine.submitBranchChoice(brL1, shipItem, 1);
    const failL1 = engine.submitBranchChoice(brL1, shipItem, 1);
    engine.recordOutcome(prof, shipItem, failL1, { l1Module: l1Phonology });
    expect(prof.needsTeacherQueue[0].l1TransferNote).toContain('Spanish');
    const takeHome = engine.buildTakeHomeResult(prof);
    expect(takeHome.items.some((r) => String(r.l1_transfer || '').includes('Spanish'))).toBe(true);

    // 7. JSDOM Step 1 Listening Story + Step Strand Units + Untimed Fluency toggle
    const dom = new JSDOM(read('packets-pathway.html'), {
      runScripts: 'outside-only',
      url: 'https://packets.test/packets-pathway.html#step=1&student=LoonSong2',
    });
    for (const s of [
      'packets-page.js',
      'word_sounds_take_home_loader.js',
      'packets_results_reader.js',
      'packets_handoff.js',
      'packets_station_bilingual.js',
      'packets_l1_phonology.js',
      'word_sounds_wordlist_en.js',
      'packets_morphology_bank.js',
      'packets_grammar_bank.js',
      'packets_comp_passages.js',
      'packets_pathway_bank.js',
      'packets_pathway_deep_banks.js',
      'packets_pathway_expanded_modes.js',
      'packets_pathway_generators.js',
      'packets_pathway_returns.js', 'packets_pathway_oral.js', 'packets_pathway_engine.js', 'packets_pathway_reading_tools.js',
      'packets_district_sync.js',
      'packet_pathway_builder.js',
      'packets-pathway.js',
    ]) {
      dom.window.eval(read(s));
    }
    dom.window.document.dispatchEvent(new dom.window.Event('DOMContentLoaded'));
    const doc = dom.window.document;
    expect(doc.querySelectorAll('#pw-step-units [data-step-unit]').length).toBe(5);
    doc.getElementById('pw-toggle-untimed').click();
    expect(doc.getElementById('pw-toggle-untimed').getAttribute('aria-pressed')).toBe('true');
    doc.getElementById('pw-open-capstone').click();
    expect(doc.querySelector('[data-capstone-step="1"]')).toBeTruthy();
    expect(doc.querySelector('.pw-capstone-passage').textContent).toContain('Sam sat');
    dom.window.close();
  });

  it('Waves 5 & 6 (Wordlist Multiplier, Zero-Reading Audio-Picture Mode, Phrase Scoop, Form C Evidence Capstones, Error Diagnostics, Certificates & Bilingual Family Notes)', () => {
    // 1. WordSoundsWordlist generator classifies & generates real recorded US words across Steps 3-8
    const wlSandbox = { window: {} };
    wlSandbox.globalThis = wlSandbox;
    wlSandbox.self = wlSandbox;
    new Function('window', 'globalThis', 'self', read('word_sounds_wordlist_en.js'))(wlSandbox.window, wlSandbox, wlSandbox);
    const wlApi = (wlSandbox.window.AlloModules || wlSandbox.AlloModules).WordSoundsWordlist;
    const wlBuckets = expandedModes.classifyWordlistByStep(wlApi);
    let totalWlClassified = 0;
    for (let s = 3; s <= 8; s += 1) {
      expect(wlBuckets[s].length, 'wordlist bucket step ' + s).toBeGreaterThanOrEqual(40);
      totalWlClassified += wlBuckets[s].length;
      const gen = expandedModes.generateFromWordlist(wlApi, s, { limit: 24, _cachedBuckets: wlBuckets });
      expect(gen).toHaveLength(24);
    }
    expect(totalWlClassified).toBeGreaterThanOrEqual(1000);

    // 2. Picture Sound Match (16) + Phrase Scoop Fluency (16) + Engine phrase scoop scoring + Form C Evidence Capstones (10)
    expect(expandedModes.PICTURE_SOUND_ITEMS).toHaveLength(48);
    expect(expandedModes.PHRASE_SCOOP_ITEMS).toHaveLength(16);
    const scoopItem = expandedModes.PHRASE_SCOOP_ITEMS[0];
    const brScoop = engine.createBranchState(scoopItem, 0);
    expect(engine.submitBranchChoice(brScoop, scoopItem, { breakIndices: scoopItem.expectedBreaks }).outcome).toBe('mastered');
    for (let s = 1; s <= 10; s += 1) {
      const fc = expandedModes.getFormCCapstone(s);
      expect(fc && fc.form).toBe('C');
      expect(fc.questions.some((q) => q.kind === 'evidence_click')).toBe(true);
    }

    // 3. Vocab Bank adapter
    const vbItems = expandedModes.generateFromVocabBank({
      harbor: { def: 'a sheltered body of water for boats', example: 'Boats anchored in the harbor.', wrong: ['a mountain peak', 'a dry road', 'a metal pan'] },
    }, 5);
    expect(vbItems).toHaveLength(1);
    expect(vbItems[0].strand).toBe('vocabulary');

    // 4. Error-Pattern Diagnostics + Achievement Certificate + Bilingual Family Notes (es, ar, so)
    const prof = engine.createProfile({ learnerCode: 'HarborOwl7', startStep: 6, homeLanguage: 'es' });
    const shipItem = {
      id: 'diag_ship', step: 4, strand: 'phonics', skillCode: 'digraph_sh', skillName: 'sh digraph',
      targetWord: 'ship', prompt: 'Pick', stimulus: 'ship', choices: ['ship', 'chip', 'sip', 'shop'], answer: 0,
      guidedChoices: ['ship', 'chip'], guidedAnswer: 0, visualCue: '[sh]', guidedHint: 'sh',
      microLesson: { ruleTitle: 'sh', ruleBody: 'sh', workedExamples: [], checkPrompt: 'Pick', checkStimulus: 'ship', checkChoices: ['ship', 'chip'], checkAnswer: 0 },
    };
    const brMiss = engine.createBranchState(shipItem, 1);
    engine.submitBranchChoice(brMiss, shipItem, 1);
    engine.submitBranchChoice(brMiss, shipItem, 1);
    engine.recordOutcome(prof, shipItem, engine.submitBranchChoice(brMiss, shipItem, 1), { l1Module: l1Phonology });

    const diag = engine.analyzeErrorPatterns(prof);
    expect(diag.totalMisses).toBe(1);
    expect(diag.patterns.some((p) => p.code === 'l1_phonological_transfer')).toBe(true);
    expect(diag.patterns.some((p) => p.code === 'digraph_voicing_confusion')).toBe(true);

    const cert = engine.buildMilestoneCertificate(prof, 6);
    expect(cert.learnerCode).toBe('HarborOwl7');
    expect(cert.step).toBe(6);

    const famEs = engine.buildFamilyProgressNote(prof, 'es');
    expect(famEs.title).toContain('Nota Familiar');
    expect(famEs.homeGames).toHaveLength(3);
    expect(engine.buildFamilyProgressNote(prof, 'so').title).toContain('Qoyska');
    expect(engine.buildFamilyProgressNote(prof, 'ar').title.length).toBeGreaterThan(10);

    // 5. JSDOM: Print Milestone Certificate & Bilingual Family Note buttons
    const dom = new JSDOM(read('packets-pathway.html'), {
      runScripts: 'outside-only',
      url: 'https://packets.test/packets-pathway.html#step=1&student=HarborOwl7',
    });
    for (const s of [
      'packets-page.js',
      'word_sounds_take_home_loader.js',
      'packets_results_reader.js',
      'packets_handoff.js',
      'packets_station_bilingual.js',
      'packets_l1_phonology.js',
      'word_sounds_wordlist_en.js',
      'packets_morphology_bank.js',
      'packets_grammar_bank.js',
      'packets_comp_passages.js',
      'packets_pathway_bank.js',
      'packets_pathway_deep_banks.js',
      'packets_pathway_expanded_modes.js',
      'packets_pathway_powerup.js',
      'packets_pathway_generators.js',
      'packets_pathway_returns.js', 'packets_pathway_oral.js', 'packets_pathway_engine.js', 'packets_pathway_reading_tools.js',
      'packets_district_sync.js',
      'packet_pathway_builder.js',
      'packets-pathway.js',
    ]) {
      dom.window.eval(read(s));
    }
    const doc = dom.window.document;
    doc.dispatchEvent(new dom.window.Event('DOMContentLoaded'));
    expect(doc.querySelectorAll('#pw-heatmap-grid [data-hm-step]').length).toBe(16);
    expect(doc.querySelector('#pw-world-scene svg')).toBeTruthy();
    expect(doc.querySelectorAll('#pw-step-units [data-step-unit]').length).toBe(5);
    doc.getElementById('pw-print-cert').click();
    expect(doc.querySelector('[data-print-kind="certificate"]')).toBeTruthy();
    doc.getElementById('pw-print-family').click();
    expect(doc.querySelector('[data-print-kind="family_note"]')).toBeTruthy();
    dom.window.close();

    // 6. Wave 8: Enriched offline standalone window compiler embeds Fluency, Vocab, and Capstones
    const payload = windowBuilder.buildPayload({ currentStep: 5, learnerCode: 'HarborOwl7' });
    expect(payload.windowSteps).toEqual([4, 5, 6]);
    expect(payload.items.some((it) => it.source === 'deep_fluency')).toBe(true);
    expect(payload.items.some((it) => it.source === 'deep_vocab')).toBe(true);
    expect(payload.capstones.length).toBe(3);
  });

  it('V2 Leaps 1-5: PowerUp Steps 11-16, 5-Unit Mastery Gates + SVG Worlds, Audio-First K-1, Chromebook Roster Kiosk, and 1-Min Oral WCPM Check', () => {
    // 1. PowerUp Steps 11-16 milestones, built-in items, multi-bank adapter, and 6 evidence-click capstones
    expect(powerUp.POWERUP_MILESTONES).toHaveLength(6);
    expect(powerUp.POWERUP_ITEMS).toHaveLength(36);
    expect(engine.getAllMilestones(bank)).toHaveLength(16);
    for (let s = 11; s <= 16; s += 1) {
      const puItems = powerUp.generatePowerUpItemsForStep(s, { morphBank, grammarBank, compBank, seed: 'TestReader' });
      expect(puItems.length, 'PowerUp step ' + s).toBeGreaterThanOrEqual(20);
      const cap = generators.getCapstoneForStep(s, 0);
      expect(cap, 'PowerUp capstone step ' + s).toBeTruthy();
      expect(cap.questions.some((q) => q.kind === 'evidence_click')).toBe(true);
    }
    const puText = JSON.stringify({ m: powerUp.POWERUP_MILESTONES, items: powerUp.POWERUP_ITEMS, caps: powerUp.POWERUP_CAPSTONES });
    expect(puText).not.toMatch(BRITISH);
    expect(puText).not.toMatch(PROMISES);

    // 2. Strict 5-Unit Mastery Gate: holds advancement until all 4 strand units + Unit 5 Story Check complete
    const gated = engine.createProfile({ learnerCode: 'CedarHawk8', startStep: 3, strictUnitGates: true });
    const step3Items = bank.getItemsForStep(3);
    step3Items.forEach((it) => {
      const br = engine.createBranchState(it, 0);
      engine.recordOutcome(gated, it, engine.submitBranchChoice(br, it, it.answer));
    });
    // Without capstone completed, Unit 5 is incomplete -> still on Step 3!
    const uBefore = engine.getStepUnits(gated, 3);
    expect(uBefore.totalUnits).toBe(5);
    expect(uBefore.units.find((u) => u.strand === 'capstone').done).toBe(false);
    expect(gated.currentStep).toBe(3);
    // Complete capstone + all 4 required strands
    engine.recordCapstoneComplete(gated, 3, 2, 2);
    gated.strandStepMastery[3] = { phonics: 2, fluency: 2, vocabulary: 2, comprehension: 2 };
    expect(engine.getStepUnits(gated, 3).allUnitsComplete).toBe(true);

    // 3. Zero-Reading Audio-First K-1 preference selects picture_sound_match first on Step 1
    const k1Prof = engine.createProfile({ learnerCode: 'MapleCub1', startStep: 1 });
    const picItem = engine.selectNextItem(k1Prof, {
      step: 1,
      preferPictureFirst: true,
      extraItems: expandedModes.PICTURE_SOUND_ITEMS,
    });
    expect(picItem.itemType).toBe('picture_sound_match');

    // 4. Embedded 1-Minute Oral Reading Fluency WCPM calculation + export into take-home result
    const oralRec = engine.recordOralReadingCheck(gated, {
      step: 3,
      passageTitle: 'Sam at the Pond',
      wordsRead: 95,
      errors: 3,
      seconds: 60,
    });
    expect(oralRec.wcpm).toBe(92);
    expect(oralRec.accuracyPct).toBe(97);
    const resObj = engine.buildTakeHomeResult(gated);
    const oralExport = resObj.items.find((it) => it.activity === 'pathway_oral_wcpm');
    expect(oralExport).toBeTruthy();
    expect(oralExport.wcpm).toBe(92);
    expect(oralExport.accuracy_pct).toBe(97);

    // 5. JSDOM: Chromebook #roster= Kiosk Picker, Step 12 PowerUp auto-cards skin, and 1-Min Read-Aloud Check UI
    const dom = new JSDOM(read('packets-pathway.html'), {
      runScripts: 'outside-only',
      url: 'https://packets.test/packets-pathway.html#roster=RiverFox4:4,PowerReader12:12',
    });
    for (const s of [
      'packets-page.js', 'word_sounds_take_home_loader.js', 'packets_results_reader.js',
      'packets_handoff.js', 'packets_station_bilingual.js', 'packets_l1_phonology.js',
      'word_sounds_wordlist_en.js', 'packets_morphology_bank.js', 'packets_grammar_bank.js',
      'packets_comp_passages.js', 'packets_pathway_bank.js', 'packets_pathway_deep_banks.js',
      'packets_pathway_expanded_modes.js', 'packets_pathway_powerup.js', 'packets_pathway_generators.js',
      'packets_pathway_returns.js', 'packets_pathway_oral.js', 'packets_pathway_engine.js', 'packets_pathway_reading_tools.js', 'packets_district_sync.js', 'packet_pathway_builder.js', 'packets-pathway.js',
    ]) {
      dom.window.eval(read(s));
    }
    const doc = dom.window.document;
    doc.dispatchEvent(new dom.window.Event('DOMContentLoaded'));
    // Kiosk picker shows both tiles!
    expect(doc.getElementById('pw-roster-kiosk').hidden).toBe(false);
    expect(doc.querySelectorAll('[data-kiosk-code]').length).toBe(2);
    // Tap PowerReader12 (Step 12) -> jumps to Step 12 PowerUp, auto-switches to Cards skin, hides kiosk
    doc.querySelector('[data-kiosk-code="PowerReader12"]').click();
    expect(doc.getElementById('pw-roster-kiosk').hidden).toBe(true);
    expect(doc.getElementById('pw-stage-heading').textContent).toContain('Step 12');
    expect(doc.getElementById('pw-skin-cards').getAttribute('aria-pressed')).toBe('true');

    // Open embedded 1-Minute Read-Aloud Check, mark 1 misread word, save WCPM!
    doc.getElementById('pw-open-oral-check').click();
    doc.getElementById('pw-oral-begin').click();
    expect(doc.getElementById('pw-oral-save').disabled).toBe(true);
    const oralWords = doc.querySelectorAll('[data-oral-word-idx]');
    expect(oralWords.length).toBeGreaterThanOrEqual(15);
    oralWords[0].click();
    expect(doc.querySelector('[data-oral-word-idx="0"]').classList.contains('is-error')).toBe(true);
    doc.getElementById('pw-oral-finish').click();
    expect(doc.getElementById('pw-oral-save').disabled).toBe(true);
    doc.getElementById('pw-oral-watch').click();
    const seconds = doc.getElementById('pw-oral-seconds');
    seconds.value = '60';
    seconds.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
    doc.getElementById('pw-oral-confirm').click();
    expect(doc.getElementById('pw-oral-save').disabled).toBe(false);
    doc.getElementById('pw-oral-save').click();
    expect(doc.getElementById('pw-feedback').textContent).toContain('WCPM');
    dom.window.close();
  });

  it('Wave 10: Decodable Mini-Books (16 books), Sound Wall (34 articulation cards), Orthographic Dictation (#8), and PowerUp Clause Assembly (#9)', () => {
    // 1. 16 Mini-Books (4 pages each = 64 interactive pages), 30 Dictation items, 18 Clause Assembly items, 34 Sound Wall cards
    expect(Object.keys(miniBooks.MINI_BOOKS)).toHaveLength(16);
    for (let s = 1; s <= 16; s += 1) {
      const bk = miniBooks.getMiniBook(s);
      expect(bk.pages).toHaveLength(4);
    }
    expect(miniBooks.DICTATION_ITEMS).toHaveLength(68);
    expect(miniBooks.CLAUSE_ASSEMBLY_ITEMS).toHaveLength(42);
    for (const bank of [miniBooks.DICTATION_ITEMS, miniBooks.CLAUSE_ASSEMBLY_ITEMS]) {
      expect(new Set(bank.map(item => item.id)).size).toBe(bank.length);
    }
    expect(soundWall.SOUND_CARDS).toHaveLength(34);
    expect(soundWall.getCardsForL1('es').length).toBeGreaterThanOrEqual(8);

    // Copy hygiene across Mini-Books & Sound Wall
    const w10Text = JSON.stringify({ b: miniBooks.MINI_BOOKS, d: miniBooks.DICTATION_ITEMS, c: miniBooks.CLAUSE_ASSEMBLY_ITEMS, sw: soundWall.SOUND_CARDS });
    expect(w10Text).not.toMatch(BRITISH);
    expect(w10Text).not.toMatch(PROMISES);

    // Every Sound Wall card phonemeKey maps to real audio_bank/phonemes.json
    const phonemesJson = JSON.parse(read('audio_bank/phonemes.json'));
    for (const card of soundWall.SOUND_CARDS) {
      expect(phonemesJson[card.phonemeKey], 'soundwall phoneme:' + card.phonemeKey).toContain('data:audio/');
    }

    // 2. Engine scoring for Tactile Mode #8 (audio_dictation_spell) & Tactile Mode #9 (clause_assemble)
    const dItem = miniBooks.DICTATION_ITEMS[0];
    const brD = engine.createBranchState(dItem, 0);
    expect(engine.submitBranchChoice(brD, dItem, { tileValues: dItem.graphemes }).outcome).toBe('mastered');
    const brDMiss = engine.createBranchState(dItem, 0);
    expect(engine.submitBranchChoice(brDMiss, dItem, { tileValues: ['x', 'x', 'x'] }).phase).toBe('guided');

    const cItem = miniBooks.CLAUSE_ASSEMBLY_ITEMS[0];
    const brC = engine.createBranchState(cItem, 0);
    expect(engine.submitBranchChoice(brC, cItem, { chunks: cItem.expectedChunks }).outcome).toBe('mastered');

    // 3. JSDOM: Open Interactive Mini-Book, flip page, open Printable 4-Page Mini-Book, and open Sound Wall with Spanish L1 filter
    const dom = new JSDOM(read('packets-pathway.html'), {
      runScripts: 'outside-only',
      url: 'https://packets.test/packets-pathway.html#step=4&student=HarborFox5&print=cert',
    });
    for (const s of [
      'packets-page.js', 'word_sounds_take_home_loader.js', 'packets_results_reader.js',
      'packets_handoff.js', 'packets_station_bilingual.js', 'packets_l1_phonology.js',
      'word_sounds_wordlist_en.js', 'packets_morphology_bank.js', 'packets_grammar_bank.js',
      'packets_comp_passages.js', 'packets_pathway_bank.js', 'packets_pathway_deep_banks.js',
      'packets_pathway_expanded_modes.js', 'packets_pathway_powerup.js', 'packets_pathway_minibooks.js',
      'packets_pathway_soundwall.js', 'packets_pathway_generators.js', 'packets_pathway_returns.js', 'packets_pathway_oral.js', 'packets_pathway_engine.js', 'packets_pathway_reading_tools.js',
      'packets_district_sync.js', 'packet_pathway_builder.js', 'packets-pathway.js',
    ]) {
      dom.window.eval(read(s));
    }
    const doc = dom.window.document;
    doc.dispatchEvent(new dom.window.Event('DOMContentLoaded'));

    // Deep-link #print=cert immediately renders Milestone Certificate preview!
    expect(doc.querySelector('[data-print-kind="certificate"]')).toBeTruthy();

    // Click Read Mini-Book -> renders Step 4 Decodable Mini-Book with clickable words & SVG art
    doc.getElementById('pw-open-minibook').click();
    expect(doc.querySelector('[data-minibook-step="4"] svg.pw-book-svg')).toBeTruthy();
    expect(doc.querySelectorAll('.pw-book-word').length).toBeGreaterThanOrEqual(6);
    doc.getElementById('pw-print-minibook').click();
    expect(doc.querySelectorAll('.pw-minibook-print-page').length).toBe(4);

    // Click Sound Wall -> renders 34 articulation cards with pure-DOM SVGs
    doc.getElementById('pw-open-soundwall').click();
    expect(doc.getElementById('pw-soundwall-drawer').hidden).toBe(false);
    expect(doc.querySelectorAll('[data-sw-card]').length).toBe(34);
    expect(doc.querySelectorAll('.pw-sw-svg').length).toBe(34);
    dom.window.close();
  });
});
