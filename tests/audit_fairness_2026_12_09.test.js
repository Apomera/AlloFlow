// Curriculum Audit: fair pacing score, fixes that reach the generator, and a re-check of the
// resources as they are now (2026-12-09: a default lesson scored 63, and the fix screen read 0 -> 0).
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { presentCopies } from './helpers/build_mirrors.js';
import { sliceBetween, indexOfOrThrow } from './helpers/anchored_slice.js';

const read = (file) => readFileSync(resolve(process.cwd(), file), 'utf8');
const dispatcher = read('generate_dispatcher_source.jsx');
const h = new Function(dispatcher.slice(0, indexOfOrThrow(dispatcher, 'const handleGenerate', { file: 'generate_dispatcher_source.jsx' })) + `
  return { computeCognitiveLoad, applyAuditPacingReview, applyAuditReviewStatus, computeReadinessScore, computeVocabularyFit, _parseMinutes,
    _auditTextAccessEvidence, harvestExistingAuditSignals, computeDifferentiationCoverage, computeContentAccuracy, selectCurriculumArtifacts, computeContentAccessibility, extractAuditArtifactText, _auditColorOnlyPhrases };`)();

const plan = (mins, extra = {}) => ({ type: 'lesson-plan', data: {
  hook: `(${mins[0]} min) x`, directInstruction: `(${mins[1]} min) x`, guidedPractice: `(${mins[2]} min) x`,
  independentPractice: `(${mins[3]} min) x`, closure: `(${mins[4]} min) x`, ...extra,
} });
const pack = [
  { id: 'q', type: 'quiz', data: { questions: Array(6).fill({}) } },
  ...['image', 'outline', 'concept-sort', 'timeline', 'sentence-frames'].map((type) => ({ id: type, type, data: {} })),
];

describe('pacing', () => {
  it.each([[3, 12, 10, 10, 5], [5, 15, 10, 10, 5], [5, 15, 15, 15, 5], [5, 20, 15, 15, 5]])('accepts an ordinary 40-60 minute lesson (%i %i %i %i %i)', (...mins) => {
    expect(h.computeCognitiveLoad([...pack, plan(mins)], 602, '7th Grade').status).toBe('Aligned');
  });

  it('marks down a plan that cannot fit, but never blocks the lesson on a rule of thumb', () => {
    const found = h.computeCognitiveLoad([...pack, plan([1, 3, 2, 2, 1])], 2000, '7th Grade');
    expect(found.status).toBe('Partially Aligned');
    expect(found.recommendations.join(' ')).toContain('under-scheduled');
    expect(h.computeCognitiveLoad([...pack, plan([40, 60, 60, 60, 40])], 100, '7th Grade').status).toBe('Partially Aligned');
  });

  it('reads the whole schedule, not just the first time in each part', () => {
    const load = (name) => {
      const lesson = JSON.parse(read(`allopacks/current/${name}.allopack.json`));
      return h.computeCognitiveLoad(lesson.history, 300, lesson.allopack.gradeLevel);
    };
    expect(load('paper_bridge_fair_test_grade5_6')).toMatchObject({ claimedTotalMinutes: 80, sessions: 2, status: 'Aligned' });
    expect(load('reading_decisions_grade6')).toMatchObject({ claimedTotalMinutes: 140, sessions: 4 });
    const bySession = plan([0, 0, 0, 0, 0], { hook: 'Session 1, 4 minutes: ask.', directInstruction: 'Session 1, 12 minutes: model.', guidedPractice: 'Session 1, 14 minutes: read. Session 2, 10 minutes: talk.', independentPractice: 'Write.', closure: 'Session2, 6 minutes: look back.' });
    expect(h.computeCognitiveLoad([bySession], 300, '7th Grade')).toMatchObject({ claimedTotalMinutes: 46, sessions: 2 });
    const opening = plan([5, 10, 10, 10, 5], { guidedPractice: '(10 min) Discuss.\n1. Pairs talk for 2 minutes.\n2. Share for 3 minutes.' });
    expect(h.computeCognitiveLoad([opening], 300, '7th Grade').claimedTotalMinutes).toBe(40);
  });

  it('counts only the activities the plan uses, and a restated activities list once', () => {
    const linked = plan([5, 15, 10, 10, 5], { guidedPractice: '(10 min) Use [Sort](resource:concept-sort).' });
    expect(h.computeCognitiveLoad([...pack, linked], 602, '7th Grade').breakdown.activities).toBe(10);
    const restated = plan([5, 15, 10, 10, 5], { activities: [{ title: 'Sort', duration: '10 min' }] });
    expect(h.computeCognitiveLoad([...pack, restated], 602, '7th Grade').claimedTotalMinutes).toBe(45);
  });

  it('reads ranges and hours, and ignores words that start with "min"', () => {
    expect(h._parseMinutes('(10-15 min) x')).toBe(13);
    expect(h._parseMinutes('1 hour')).toBe(60);
    expect(h._parseMinutes('1 hr 15 min')).toBe(75);
    expect(h._parseMinutes('(10 minutos) x')).toBe(10);
    expect(h._parseMinutes('Sort 12 minerals')).toBeNull();
  });

  it('lets the AI lower pacing one step but not fail it alone', () => {
    const dim = h.applyAuditPacingReview({ status: 'Aligned', claimedTotalMinutes: 50 }, { status: 'Not Aligned' });
    expect(dim.status).toBe('Partially Aligned');
    expect(h.applyAuditPacingReview({ status: 'Not Aligned', claimedTotalMinutes: 9 }, { status: 'Aligned' }).status).toBe('Not Aligned');
  });
});

describe('reasons and language', () => {
  it('shows the AI reviewer\'s reason when the AI set the rating', () => {
    const dim = h.applyAuditReviewStatus({ status: 'Aligned', recommendations: ['Unrelated tip.'], llmReview: { narrative: 'The quiz tests a different topic.' } }, { status: 'Not Aligned' });
    expect(h.computeReadinessScore({ engagement: dim }).blockingIssues[0].issue).toBe('The quiz tests a different topic.');
  });

  it('checks the vocabulary of an English lesson whatever the language setting says', () => {
    const text = 'The plants take in light from the sun and use it to make food. This is how the leaves of a plant feed it, and it is why they are green. '.repeat(4);
    const items = [{ id: 'a', type: 'analysis', data: { originalText: text } }];
    expect(h.computeVocabularyFit(items, '5', 'All Selected Languages').notEvaluated).toBe(false);
    const spanish = [{ id: 'a', type: 'analysis', data: { originalText: 'Las plantas usan la luz del sol para crear su alimento y crecer cada temporada. '.repeat(6) } }];
    const skipped = h.computeVocabularyFit(spanish, '5', 'Spanish');
    expect(skipped.notApplicable).toBe(true);
    expect(h.computeReadinessScore({ vocabulary: skipped }).incompleteIssues.some((i) => i.dimension === 'Vocabulary fit')).toBe(false);
  });

  it('gives the raters a scale, except for factual accuracy', () => {
    const accuracy = sliceBetween(dispatcher, 'const accuracyTask', 'const differentiationTask', { file: 'generate_dispatcher_source.jsx' });
    expect(accuracy.length).toBeGreaterThan(500);
    expect(accuracy.includes('AUDIT_STATUS_RUBRIC')).toBe(false);
    for (const [from, to] of [['const vocabTask', 'const engagementTask'], ['const engagementTask', 'const accessTask'], ['const accessTask', 'const udlTask'],
      ['const udlTask', 'const accuracyTask'], ['const differentiationTask', 'const cognitiveLoadTask'], ['const cognitiveLoadTask', 'const culturalTask'], ['const culturalTask', 'Curriculum Readiness Score (roll-up)']]) {
      expect(sliceBetween(dispatcher, from, to, { file: 'generate_dispatcher_source.jsx' }).includes('AUDIT_STATUS_RUBRIC'), from).toBe(true);
    }
  });
});

describe('fix step', () => {
  let AR;
  beforeEach(() => {
    delete window.AlloModules;
    window.React = { createElement: () => null, useState: (v) => [v, () => {}], useMemo: (f) => f(), useRef: (v) => ({ current: v }), useEffect: () => {} };
    new Function(read('audit_remediator_module.js'))();
    AR = window.AlloModules.AuditRemediator._internals;
  });
  afterEach(() => { delete window.AlloModules; delete window.React; });

  const audit = {
    cognitiveLoad: { status: 'Partially Aligned', claimedTotalMinutes: 60, recommendations: [], llmReview: { specificAdjustments: ['Cut direct instruction to 10 minutes'] } },
    culturalResponsiveness: { status: 'Partially Aligned', additions: ['Add a school garden example'] },
    differentiation: { status: 'Partially Aligned', flags: { sentenceFrames: false, sameTextSupport: false }, llmReview: { priorityAdditions: [] } },
    engagement: { llmReview: { formatGaps: ['Add an exit ticket'], dokAssessment: 'Recall-heavy' } },
  };
  const history = [{ id: 'lp', type: 'lesson-plan', data: {} }, { id: 'qz', type: 'quiz', data: {} }];

  it('sends the pacing changes to the lesson plan instead of leaving them to the teacher', () => {
    const pace = AR.parseRecommendations(audit, history).filter((a) => a.dimension === 'Cognitive load / pacing');
    expect(pace).toHaveLength(1);
    expect(pace[0].configHints.auditFixInstructions).toContain('Cut direct instruction to 10 minutes');
  });

  it('has fixes for differentiation and cultural responsiveness', () => {
    const actions = AR.parseRecommendations(audit, history);
    expect(actions.find((a) => a.dimension === 'Differentiation' && a.target === 'sentence-frames')).toBeTruthy();
    expect(actions.find((a) => a.dimension === 'Cultural responsiveness').configHints.auditFixInstructions).toContain('school garden');
  });

  it('rewrites each resource once, with every fix, lesson plan last', () => {
    const merged = AR.mergeActionsByTarget(AR.parseRecommendations(audit, history));
    expect(merged.filter((a) => a.target === 'lesson-plan')).toHaveLength(1);
    expect(merged.filter((a) => a.target === 'quiz')).toHaveLength(1);
    const last = merged[merged.length - 1];
    expect(last.target).toBe('lesson-plan');
    expect(last.configHints.auditFixInstructions).toMatch(/Cut direct instruction[\s\S]*school garden/);
  });

  it('uses the one field every generator reads', () => {
    for (const action of AR.parseRecommendations({ ...audit, vocabulary: { llmReview: { recommendations: ['osmosis'] } }, accessibility: { llmReview: { fixes: ['Add alt text'] } } }, history)) {
      if (action.target !== 'manual') expect(action.configHints.auditFixInstructions, action.label).toBeTruthy();
    }
    expect(dispatcher).toMatch(/configOverride\.auditFixInstructions/);
  });

  it('gives each rewrite the current resources', async () => {
    let config;
    await AR.applyArtifactAction({ target: 'quiz', configHints: { auditFixInstructions: 'x' } }, { history, handleGenerate: async (...args) => { config = args[4]; } });
    expect(config).toEqual({ auditFixInstructions: 'x', historyOverride: history });
  });

  it('re-checks what the first audit checked, plus anything new', () => {
    const now = [...history, { id: 'new', type: 'outline' }, { id: 'old-audit', type: 'alignment-report' }];
    const scope = (s) => AR.reAuditConfig({ auditScope: s }, [...history, { id: 'old-audit', type: 'alignment-report' }], now);
    expect(scope({ selectionMode: 'explicit artifact IDs', requestedArtifactIds: ['qz'] }).artifactIds).toEqual(['qz', 'new']);
    expect(scope({ selectionMode: 'curriculum identifier', curriculumId: 7 }).curriculumId).toBe('7');
    expect(scope({ selectionMode: 'lesson scope' })).toEqual({ historyOverride: now });
  });

  it('shows a provisional score instead of 0', () => {
    expect(AR.readinessOf({ score: null, provisionalScore: 63, label: 'Incomplete' })).toMatchObject({ score: 63, provisional: true });
    expect(AR.readinessOf({ score: 0, provisionalScore: 0 })).toMatchObject({ score: 0, provisional: false });
    expect(AR.readinessOf({ score: null, provisionalScore: null })).toMatchObject({ score: null, provisional: false });
  });
});

describe('finding the audit again', () => {
  it('files it with the resources it checked', () => {
    expect(dispatcher).toContain("if (auditItemUnitId !== undefined) newItem.unitId = auditItemUnitId;");
  });

  it('is pinned above the resource list for teachers only', () => {
    const panel = read('view_history_panel_source.jsx');
    const pin = panel.indexOf('data-history-latest-audit');
    expect(pin).toBeGreaterThan(0);
    expect(pin).toBeLessThan(panel.indexOf('role={filteredHistory.length > 0 ? \'list\' : undefined}'));
    expect(panel).toMatch(/const latestAudit = isTeacherMode && !isIndependentMode && !isParentMode/);
  });

  it.each(['generate_dispatcher_module.js', 'audit_remediator_module.js', 'view_history_panel_module.js', 'view_alignment_report_module.js'])('%s matches in every copy', (file) => {
    const root = read(file);
    for (const dir of presentCopies(['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build'])) {
      expect(read(`${dir}/${file}`) === root, dir).toBe(true);
    }
  });
});

describe('vocabulary: a short list, not a long one', () => {
  const terms = (n, from = 0) => Array.from({ length: n }, (_, i) => ({ term: 'term' + 'abcdefghijklmnopqrstuvwxyz'[(i + from) % 26], def: 'a meaning' }));
  const reading = { id: 'r', type: 'simplified', data: 'The plants make food from the light of the sun and the water in the soil. '.repeat(40) };
  const fit = (n, grade = '7th Grade') => h.computeVocabularyFit([reading, { id: 'g', type: 'glossary', data: terms(n) }], grade, 'English');

  it('accepts the 10 words the app makes by default, in every grade, and no glossary at all', () => {
    for (const grade of ['Kindergarten', '3rd Grade', '7th Grade', '10th Grade', 'College']) expect(fit(10, grade).status, grade).toBe('Aligned');
    expect(h.computeVocabularyFit([reading], '7th Grade', 'English').status).toBe('Aligned');
  });

  it('flags a list that is too long to learn', () => {
    const long = fit(20);
    expect(long.status).toBe('Partially Aligned');
    expect(long.recommendations.join(' ')).toContain('20 words');
    expect(long.recommendations.join(' ')).not.toMatch(/Add \d|light/);
  });

  it('checks each glossary on its own, so a unit of several lessons is not penalized', () => {
    const unit = h.computeVocabularyFit([reading, { id: 'g1', type: 'glossary', data: terms(10) }, { id: 'g2', type: 'glossary', data: terms(10, 10) }], '7th Grade', 'English');
    expect(unit.glossaryTermsCount).toBe(20);
    expect(unit.wordsToLearn).toBe(10);
    expect(unit.status).toBe('Aligned');
  });

  describe('fixes', () => {
    let AR;
    beforeEach(() => {
      window.React = { useState() {}, useMemo() {}, useEffect() {}, useRef() {}, createElement() {} };
      window.AlloModules = {};
      new Function('window', read('audit_remediator_module.js'))(window);
      AR = window.AlloModules.AuditRemediator._internals;
    });
    afterEach(() => { delete window.AlloModules; delete window.React; });
    const actions = (n, words) => AR.parseRecommendations(
      { vocabulary: { expected: { maxWords: 12 }, longestGlossaryId: 'g', llmReview: { recommendations: words, missedTier2: ['claim', 'trace', 'reveal', 'frame'] } } },
      [{ id: 'g', type: 'glossary', data: terms(n) }],
    );

    it('adds two words at most, and only while there is room', () => {
      expect(actions(8, ['osmosis', 'membrane', 'diffusion'])[0].source).toEqual(['osmosis', 'membrane']);
      expect(actions(11, ['osmosis', 'membrane'])[0].source).toEqual(['osmosis']);
      expect(actions(12, ['osmosis'])).toEqual([]);
      expect(actions(8, ['Terma'])).toEqual([]);
    });

    it('keeps the words already there', () => {
      const add = actions(8, ['osmosis'])[0];
      expect(add.configHints.auditFixInstructions).toContain('Keep these terms: terma');
      expect(add.configHints.glossaryTier2Count + add.configHints.glossaryTier3Count).toBe(9);
    });

    it('shortens a list that is too long', () => {
      const trim = actions(20, ['osmosis']);
      expect(trim).toHaveLength(1);
      expect(trim[0].label).toBe('Shorten the glossary from 20 words to 12');
      expect(trim[0].existingItemId).toBe('g');
      expect(trim[0].configHints.glossaryTier2Count + trim[0].configHints.glossaryTier3Count).toBe(12);
    });
  });

  it('tells the AI reviewer that more is not better, and shows no expected counts', () => {
    expect(dispatcher).toContain('MORE VOCABULARY IS NOT BETTER');
    expect(dispatcher).not.toMatch(/Beck\/McKeown norms/);
    for (const f of ['view_alignment_report_source.jsx', 'doc_pipeline_source.jsx']) expect(/expectedTier3|expected && v\.expected\.tier3/.test(read(f)), f).toBe(false);
  });
});

describe('finding and measuring the main reading', () => {
  const host = read('host_handlers_source.jsx');
  const calculateReadability = new Function(sliceBetween(host, 'const calculateReadability', '\n};', { file: 'host_handlers_source.jsx', includeEnd: true }) + ';return calculateReadability')();
  const context = () => new Function('window', 'module', read('instructional_context_module.js'))(window, undefined);
  beforeEach(() => { window.AlloModules = {}; context(); });
  afterEach(() => { delete window.AlloModules; });

  const easy = 'The cat sat on the mat. The dog ran to the park. It was a hot day and the sun was up. We had a lot of fun with the ball. '.repeat(6);
  const hard = 'The constitutional interpretation of administrative responsibilities necessitates considerable deliberation, particularly when governmental institutions simultaneously administer contradictory regulations that disproportionately influence the representation of geographically isolated communities and the accountability of the officials who are responsible for them. '.repeat(5);
  const analysis = (text) => ({ id: 'a', type: 'analysis', data: { originalText: text } });
  const access = (items, extra = {}) => h._auditTextAccessEvidence(items, { grade: '7th Grade', calculateReadability, ...extra });

  it('counts the text in the source box as the main reading, as the vocabulary check does', () => {
    const items = [{ id: 'q', type: 'quiz', data: {} }];
    expect(access(items).status).toBe('Not evaluated');
    const found = access(items, { selectedReadingSourceId: '__input__', inputText: easy });
    expect(found.hasPrimary).toBe(true);
    expect(found.primaryFromSourceBox).toBe(true);
  });

  it('does not let the source box cover for a simplified version handed out on its own', () => {
    const alone = [{ id: 's', type: 'simplified', data: easy, instructionalText: { role: 'supplemental', form: 'adapted' } }];
    expect(access(alone, { selectedReadingSourceId: '__input__', inputText: hard }).status).toBe('Not Aligned');
  });

  it('treats a lesson\'s only reading as its main reading when it suits the grade', () => {
    const found = access([{ id: 's', type: 'simplified', data: easy }], { grade: '2nd Grade' });
    expect(found).toMatchObject({ status: 'Aligned', hasPrimary: true, primaryFromOnlyReading: true, primaryArtifactIds: [] });
    expect(h.computeDifferentiationCoverage([], { textAccess: found }, 'English').flags).toMatchObject({ primaryTextAvailable: true, primaryRoleConfirmed: false });
    expect(access([{ id: 's', type: 'simplified', data: hard }], { grade: '3rd Grade' }).recommendations.join(' ')).toContain('too hard for 3rd Grade');
  });

  it('asks which reading is the main one when there are several', () => {
    const found = access([{ id: 's', type: 'simplified', data: easy }, { id: 't', type: 'simplified', data: easy + ' Two.' }]);
    expect(found).toMatchObject({ status: 'Partially Aligned', hasPrimary: false });
    expect(found.recommendations.join(' ')).toContain('not marked as the main reading');
  });

  it('still refuses a simplified version that came from another text', () => {
    const copy = { id: 's', type: 'simplified', data: easy, inputArtifactId: 'gone' };
    expect(access([copy]).primaryFromOnlyReading).toBe(false);
  });

  it('measures the reading itself, and flags only a clear mismatch', () => {
    expect(access([analysis(easy)], { grade: '2nd Grade' }).status).toBe('Aligned');
    expect(access([analysis(easy)], { grade: '10th Grade' }).recommendations.join(' ')).toContain('too easy for 10th Grade');
    expect(access([analysis(hard)], { grade: '3rd Grade' }).recommendations.join(' ')).toContain('too hard for 3rd Grade');
    const spanish = 'La planta usa la luz del sol para hacer su comida y el agua que toma de la tierra. '.repeat(15);
    expect(access([analysis(spanish)], { grade: '10th Grade' }).status).toBe('Aligned');
  });

  it('scores the sample lesson on every check that applies', () => {
    const pack = JSON.parse(read('allopacks/current/photosynthesis_grade7.allopack.json'));
    // Teacher material, so it stays out of the shared lesson; "See a finished lesson" adds it.
    expect(pack.history.some((item) => item.type === 'analysis')).toBe(false);
    expect(read('view_lesson_map_source.jsx').includes('[loadedPack.sampleSourceCheck, ...loadedPack.history]')).toBe(true);
    const items = [pack.sampleSourceCheck, ...pack.history];
    const picked = h.selectCurriculumArtifacts(items, {}).artifacts;
    expect(picked).toHaveLength(items.length);
    const harvest = h.harvestExistingAuditSignals(picked, { grade: '7th Grade', calculateReadability });
    expect(h.computeDifferentiationCoverage(picked, harvest, 'English').status).toBe('Aligned');
    expect(h.computeContentAccuracy(harvest).status).toBe('Aligned');
    expect(harvest.accuracyRatings[0].verifiedFactCount).toBe(11);
    // The teacher's analysis and the supported student copy each have a primary ID.
    const level = { measured: 5.4, grade: '7th Grade', fit: 'fits' };
    expect(harvest.textAccess.supportedPrimaryArtifactIds).toEqual(['ph-reading']);
    expect(harvest.textAccess.readingLevelChecks).toEqual([
      { id: 'ph-source-check', ...level },
      { id: 'ph-reading', ...level },
    ]);
    const shared = access(pack.history);
    expect(shared.readingLevelChecks).toEqual([{ id: 'ph-reading', ...level }]);
    expect(shared.primaryFromOnlyReading).toBe(false);
  });
});

describe('accessibility checks only what students read', () => {
  const check = (items, grade = '1st Grade') => h.computeContentAccessibility(items, {}, grade);
  const words = (n) => Array(n).fill('word').join(' ');

  it('ignores the instructions for drawing a picture', () => {
    const picture = { type: 'image', title: 'Sky', data: { prompt: words(300), imageUrl: 'data:x', altText: 'A night sky.', visualPlan: { panels: [{ imageUrl: 'data:x', alt: 'Stars.', caption: 'Stars at night', imagenPrompt: `Click the red box. ${words(300)}`, prompt: words(200) }] } } };
    expect(check([picture])).toMatchObject({ status: 'Aligned', colorOnlyCount: 0 });
    const text = h.extractAuditArtifactText(picture);
    expect(text).not.toContain('word');
    expect(text).toContain('Stars at night');
    expect(h.extractAuditArtifactText({ type: 'dbq', data: { prompt: 'Explain the letter.' } })).toContain('Explain the letter.');
  });

  it('counts each list item and table row separately, and skips teacher material', () => {
    const list = Array.from({ length: 8 }, (_, i) => `${i + 1}. ${words(20)}`).join('\n');
    const table = Array.from({ length: 8 }, () => `| ${words(10)} | ${words(10)} |`).join('\n');
    expect(check([{ type: 'directions', data: list }, { type: 'sentence-frames', data: table }]).longestUnbrokenPassage).toBeLessThan(25);
    expect(check([{ type: 'lesson-plan', data: { hook: words(200) } }]).status).toBe('Aligned');
    expect(check([{ type: 'simplified', data: words(130) }]).status).toBe('Partially Aligned');
    expect(check([{ type: 'simplified', data: `${words(60)}\n${words(60)}` }]).longestUnbrokenPassage).toBe(120);
  });

  it('flags a color only when students need it', () => {
    for (const fine of ['The air bounces the blue part all over the sky.', 'Land is usually shown in green or brown.', 'You can see the blue sky.', 'Click the red box labeled Start.']) expect(h._auditColorOnlyPhrases(fine), fine).toEqual([]);
    for (const bad of ['Click the red box.', 'Read the text in the green section.', 'Answers are highlighted in yellow.', 'Magma is shown in orange.', 'Circle all the blue words.']) expect(h._auditColorOnlyPhrases(bad), bad).toHaveLength(1);
  });

  it('uses the right reading-length limit for each grade', () => {
    const passes = (grade, n) => check([{ type: 'simplified', data: words(n) }], grade).status === 'Aligned';
    for (const [grade, limit] of [['Kindergarten', 100], ['K-2', 100], ['3-5', 200], ['6-8', 350], ['9th Grade', 500], ['College', 500]]) {
      expect(passes(grade, limit), grade).toBe(true);
      expect(passes(grade, limit + 1), grade).toBe(false);
    }
  });
});

describe('facts that were not checked on the web', () => {
  const accuracy = (...ratings) => h.computeContentAccuracy({ accuracyRatings: ratings });

  it('are reported as unchecked, not as a medium rating', () => {
    const found = accuracy({ rating: 'Not web-verified', discrepancyCount: 0, verifiedFactCount: 0 });
    expect(found).toMatchObject({ status: 'Not evaluated', notEvaluated: true, accuracyRatingCounts: { high: 0, medium: 0, low: 0, unchecked: 1 } });
    expect(found.recommendations.join(' ')).toContain('have not been checked on the web');
    expect(h.computeReadinessScore({ accuracy: found, vocabulary: { status: 'Aligned' } })).toMatchObject({ provisionalScore: 100, incomplete: true, blockingIssues: [] });
  });

  it('do not hide real ratings or real errors', () => {
    expect(accuracy({ rating: 'Moderate' }).status).toBe('Partially Aligned');
    expect(accuracy({ rating: 'Low' }, { rating: 'Not web-verified' }).status).toBe('Not Aligned');
    expect(accuracy({ rating: 'Not web-verified', discrepancyCount: 2 }).status).toBe('Partially Aligned');
    expect(accuracy({ rating: 'High' }, { rating: 'Not web-verified' }).status).toBe('Aligned');
  });

  it('keeps the AI fact review on screen', () => {
    expect(read('view_alignment_report_source.jsx')).toContain('c.accuracy.notEvaluated && !(c.accuracy.totalAnalyses > 0)');
  });
});
