#!/usr/bin/env node
/**
 * AlloFlow Teacher Grading Calibration Benchmark (Fix 10)
 *
 * Evaluates AlloFlow's Adventure Rubric Engine, Quiz Short-Answer Grader,
 * Submission Inbox Calibrated Grader, Closed-Ended EBSR Aggregator, DBQ
 * Synthesis Essay Gates, Socratic Teach-Back & Banding, Writing Scaffolds
 * Mastery / Rubric Auto-Grader, Concept Map Challenge Gates, Persona
 * Reflections, Applied Challenges, Math Studio Work Checking, Note-Taking
 * Templates, Interactive Anchor Charts, Memory Aid Studio, Connected Escape
 * Room Reflections, Concept Sort Reasoning, Timeline Causation, Story Forge
 * Writing Rigor, Brainstorm Discussion Audits, and Concept Quest Solo
 * Self-Review, and Writing Scaffolds against a teacher-scored benchmark set (default: 85-item sample fixture).
 *
 * Usage:
 *   node dev-tools/grade_calibration_benchmark.cjs --offline [--dataset=path/to.json]
 *   node dev-tools/grade_calibration_benchmark.cjs --live --api-key-env=GEMINI_API_KEY [--model=gemini-2.5-flash] [--dataset=path/to.json] [--report=report.md]
 *
 * Metrics reported:
 *   - Deterministic gate pass rate (offline + live)
 *   - Exact band agreement (%), Adjacent agreement (±1 band, %)
 *   - AI Over-Scoring Rate (% where AI band > teacher band)
 *   - AI Under-Scoring Rate (% where AI band < teacher band)
 *   - 4x4 Confusion Matrix (not_yet | developing | proficient | exemplary)
 */
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..');
const DEFAULT_DATASET = path.join(ROOT, 'tests', 'fixtures', 'grading_calibration_sample.json');
const BAND_ORDER = ['not_yet', 'developing', 'proficient', 'exemplary'];

function parseArgs(argv) {
  const opts = {
    mode: 'offline',
    dataset: DEFAULT_DATASET,
    model: 'gemini-2.5-flash',
    apiKeyEnv: 'GEMINI_API_KEY',
    report: '',
    json: false
  };
  argv.forEach((arg) => {
    if (arg === '--live') opts.mode = 'live';
    else if (arg === '--offline') opts.mode = 'offline';
    else if (arg === '--json') opts.json = true;
    else if (arg.startsWith('--dataset=')) opts.dataset = path.resolve(process.cwd(), arg.slice('--dataset='.length));
    else if (arg.startsWith('--model=')) opts.model = arg.slice('--model='.length);
    else if (arg.startsWith('--api-key-env=')) opts.apiKeyEnv = arg.slice('--api-key-env='.length);
    else if (arg.startsWith('--report=')) opts.report = path.resolve(process.cwd(), arg.slice('--report='.length));
  });
  return opts;
}

function loadBrowserModules(opts) {
  const quiet = !!(opts && opts.json);
  const sandbox = {
    console: quiet ? { log: () => {}, warn: () => {}, error: () => {}, info: () => {} } : console,
    Math,
    Date,
    JSON,
    Number,
    String,
    Boolean,
    Array,
    Object,
    RegExp,
    Error,
    Promise,
    Set,
    Map,
    setTimeout,
    clearTimeout,
    React: {
      Fragment: Symbol('Fragment'),
      createElement: () => null,
      createContext: () => ({}),
      memo: (c) => c,
      useState: () => [undefined, () => {}],
      useEffect: () => {},
      useRef: () => ({ current: null }),
      useCallback: (fn) => fn,
      useMemo: (fn) => fn(),
      useContext: () => null
    },
    document: {
      getElementById: () => null,
      createElement: () => ({ id: '', textContent: '', className: '', style: {}, setAttribute: () => {} }),
      head: { appendChild: () => {} },
      body: { appendChild: () => {} }
    },
    AlloIcons: new Proxy({}, { get: () => () => null }),
    AlloLanguageContext: {},
    AlloModules: {}
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  const ctx = vm.createContext(sandbox);
  for (const rel of ['adventure_rubric_module.js', 'quiz_ai_helpers.js', 'quiz_live_aggregators.js', 'socratic_rigor_module.js', 'persona_rigor_module.js', 'applied_challenge_module.js', 'math_helpers_module.js', 'note_taking_templates_module.js', 'anchor_charts_module.js', 'memory_aid_module.js', 'connected_escape_room_module.js', 'view_concept_sort_module.js', 'view_timeline_module.js', 'view_dbq_module.js', 'phase_n_misc_helpers_module.js', 'story_forge_module.js', 'view_brainstorm_module.js', 'concept_quest_solo_engine.js', 'view_sentence_frames_module.js']) {
    const code = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    vm.runInContext(code, ctx, { filename: rel });
  }
  return sandbox.AlloModules;
}

function bandIdx(b) {
  const idx = BAND_ORDER.indexOf(String(b || '').toLowerCase());
  return idx >= 0 ? idx : -1;
}

function computeAgreementStats(rows) {
  const matrix = {};
  BAND_ORDER.forEach((t) => {
    matrix[t] = {};
    BAND_ORDER.forEach((p) => { matrix[t][p] = 0; });
  });
  let scored = 0;
  let exact = 0;
  let adjacent = 0;
  let over = 0;
  let under = 0;
  rows.forEach((r) => {
    const ti = bandIdx(r.teacherBand);
    const pi = bandIdx(r.predictedBand);
    if (ti < 0 || pi < 0) return;
    scored++;
    matrix[BAND_ORDER[ti]][BAND_ORDER[pi]]++;
    if (ti === pi) exact++;
    if (Math.abs(ti - pi) <= 1) adjacent++;
    if (pi > ti) over++;
    if (pi < ti) under++;
  });
  const pct = (n) => (scored > 0 ? Number(((n / scored) * 100).toFixed(1)) : 0);
  return {
    scored,
    exactCount: exact,
    exactPct: pct(exact),
    adjacentCount: adjacent,
    adjacentPct: pct(adjacent),
    overScoredCount: over,
    overScoredPct: pct(over),
    underScoredCount: under,
    underScoredPct: pct(under),
    matrix
  };
}

function renderMarkdownReport(summary, rows, mode, datasetPath) {
  const lines = [
    '# AlloFlow Grading Rigor Calibration Report',
    '',
    `- **Mode:** \`${mode}\``,
    `- **Dataset:** \`${path.basename(datasetPath)}\` (${rows.length} items)`,
    `- **Deterministic Checks:** ${summary.deterministicPassed}/${summary.deterministicTotal} passed`,
  ];
  if (summary.agreement.scored > 0) {
    lines.push(
      `- **Exact Band Agreement:** ${summary.agreement.exactCount}/${summary.agreement.scored} (${summary.agreement.exactPct}%)`,
      `- **Adjacent Agreement (±1 band):** ${summary.agreement.adjacentCount}/${summary.agreement.scored} (${summary.agreement.adjacentPct}%)`,
      `- **AI Over-Scoring Rate (AI > Teacher):** ${summary.agreement.overScoredCount}/${summary.agreement.scored} (${summary.agreement.overScoredPct}%)`,
      `- **AI Under-Scoring Rate (AI < Teacher):** ${summary.agreement.underScoredCount}/${summary.agreement.scored} (${summary.agreement.underScoredPct}%)`,
      '',
      '## Confusion Matrix (Rows = Teacher Band, Cols = Predicted Band)',
      '',
      '| Teacher \\\\ Predicted | not_yet | developing | proficient | exemplary |',
      '| --- | ---: | ---: | ---: | ---: |'
    );
    BAND_ORDER.forEach((tb) => {
      const m = summary.agreement.matrix[tb];
      lines.push(`| ${tb} | ${m.not_yet} | ${m.developing} | ${m.proficient} | ${m.exemplary} |`);
    });
  }
  lines.push(
    '',
    '## Per-Item Results',
    '',
    '| ID | Surface | Grade | Teacher | Predicted | Deterministic Gate |',
    '| --- | --- | --- | --- | --- | --- |'
  );
  rows.forEach((r) => {
    const det = r.deterministicFailures.length === 0 ? 'PASS' : `FAIL (${r.deterministicFailures.join('; ')})`;
    lines.push(`| ${r.id} | ${r.surface} | ${r.gradeLevel} | ${r.teacherBand} | ${r.predictedBand || '—'} | ${det} |`);
  });
  return lines.join('\n') + '\n';
}

function makeLiveGeminiCaller(apiKey, model) {
  return async function callGemini(prompt) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0, responseMimeType: 'application/json' }
      })
    });
    if (!res.ok) throw new Error(`Gemini HTTP ${res.status}`);
    const body = await res.json();
    return body?.candidates?.[0]?.content?.parts?.[0]?.text || '';
  };
}

async function runBenchmark(opts) {
  const dataset = JSON.parse(fs.readFileSync(opts.dataset, 'utf8'));
  if (!dataset || !Array.isArray(dataset.items) || dataset.items.length === 0) {
    throw new Error('Dataset must include a non-empty items[] array.');
  }
  const mods = loadBrowserModules(opts);
  const Adv = mods.AdventureRubric;
  const QH = mods.QuizAIHelpers;
  const Agg = mods.QuizLiveAggregators;
  const Soc = mods.SocraticRigor;
  const Per = mods.PersonaRigor;
  const Applied = mods.AppliedChallenge && mods.AppliedChallenge._testing ? mods.AppliedChallenge._testing : null;
  const MathH = mods.MathHelpers || null;
  const NotesH = mods.NoteTakingHelpers || null;
  const AnchorH = mods.AnchorChartHelpers || null;
  const MemAidH = mods.MemoryAidHelpers || null;
  const EscapeQ = mods.ConnectedEscapeRoomQuality || null;
  const ConceptSortH = mods.ConceptSortView && mods.ConceptSortView.helpers ? mods.ConceptSortView.helpers : null;
  const TimelineH = mods.TimelineView && mods.TimelineView.helpers ? mods.TimelineView.helpers : null;
  const StoryForgeR = mods.StoryForgeRigor || null;
  const BrainstormH = mods.BrainstormView && mods.BrainstormView.helpers ? mods.BrainstormView.helpers : null;
  const SoloEngine = mods.ConceptQuestSoloEngine || null;
  const ScaffoldH = mods.SentenceFramesView && mods.SentenceFramesView.helpers ? mods.SentenceFramesView.helpers : null;
  const Dbq = mods.DbqView && mods.DbqView.helpers ? mods.DbqView.helpers : null;
  const PhaseN = mods.PhaseNHelpers || null;

  let liveCaller = null;
  if (opts.mode === 'live') {
    const apiKey = process.env[opts.apiKeyEnv] || '';
    if (!apiKey) {
      throw new Error(`Live mode requires environment variable ${opts.apiKeyEnv}. Run with --offline for deterministic checks.`);
    }
    liveCaller = makeLiveGeminiCaller(apiKey, opts.model);
  }

  let deterministicTotal = 0;
  let deterministicPassed = 0;
  const rows = [];

  for (const item of dataset.items) {
    const failures = [];
    const exp = item.expectedDeterministic || {};
    let predictedBand = '';

    if (item.surface === 'adventure') {
      const rubric = Adv.buildActiveRubric({ gradeLevel: item.gradeLevel, hasSourceText: Boolean(item.sourceText) });
      const bundle = Adv.formatNumberedSource(item.sourceText || '', 28000);
      const echo = Adv.detectSceneEchoOverlap(item.studentResponse, item.sceneText || '', item.writingTaskPrompt || '', item.sourceText || '');
      const copy = Adv.detectSourceCopyOverlap(item.studentResponse, item.sourceText || '');
      const cites = Adv.extractParagraphCitations(item.studentResponse, bundle.paragraphs.length);
      const preflight = Adv.checkPreflightEffort(item.studentResponse, { gradeLevel: item.gradeLevel, rigorMode: 'standards', sourceText: item.sourceText || '' });

      if (exp.sceneEcho !== undefined) {
        deterministicTotal++;
        if (echo.isSceneEcho === exp.sceneEcho) deterministicPassed++;
        else failures.push(`sceneEcho=${echo.isSceneEcho} expected ${exp.sceneEcho}`);
      }
      if (exp.verbatimCopy !== undefined) {
        deterministicTotal++;
        if (copy.isExcessiveCopy === exp.verbatimCopy) deterministicPassed++;
        else failures.push(`verbatimCopy=${copy.isExcessiveCopy} expected ${exp.verbatimCopy}`);
      }
      if (Array.isArray(exp.outOfRangeRefs)) {
        deterministicTotal++;
        if (JSON.stringify(cites.outOfRangeRefs) === JSON.stringify(exp.outOfRangeRefs)) deterministicPassed++;
        else failures.push(`outOfRangeRefs=${JSON.stringify(cites.outOfRangeRefs)} expected ${JSON.stringify(exp.outOfRangeRefs)}`);
      }
      if (exp.preflightOk !== undefined) {
        deterministicTotal++;
        if (preflight.ok === exp.preflightOk) deterministicPassed++;
        else failures.push(`preflightOk=${preflight.ok} expected ${exp.preflightOk}`);
      }

      // Deterministic cap verification under an intentionally lenient mock LLM (3/3/3)
      if (exp.maxXp !== undefined || exp.ultraBriefCap !== undefined) {
        const mockScored = Adv.scoreRubricEvaluation({
          relevanceStatus: 'on_task',
          rubricScores: { taskAndClaim: 3, textualEvidence: 3, reasoningAndThinking: 3 }
        }, {
          rubric,
          writingTask: { prompt: item.writingTaskPrompt || '' },
          studentResponse: item.studentResponse,
          sceneText: item.sceneText || '',
          sourceText: item.sourceText || '',
          sourceBundle: bundle,
          bypassedBriefWarning: Boolean(item.bypassedBriefWarning)
        });
        if (exp.maxXp !== undefined) {
          deterministicTotal++;
          if (mockScored.xpBase <= exp.maxXp) deterministicPassed++;
          else failures.push(`xpBase=${mockScored.xpBase} expected <=${exp.maxXp}`);
        }
        if (exp.ultraBriefCap !== undefined) {
          deterministicTotal++;
          const hasCap = mockScored.capsApplied.includes('ultra_brief_cap');
          if (hasCap === exp.ultraBriefCap) deterministicPassed++;
          else failures.push(`ultraBriefCap=${hasCap} expected ${exp.ultraBriefCap}`);
        }
        if (opts.mode === 'offline' && (exp.sceneEcho || exp.verbatimCopy || exp.ultraBriefCap)) {
          predictedBand = mockScored.band;
        }
      }

      if (liveCaller) {
        const prompt = Adv.buildPass1EvaluationPrompt({
          rubric,
          sourceBundle: bundle,
          sourceText: item.sourceText || '',
          sceneText: item.sceneText || '',
          writingTask: { prompt: item.writingTaskPrompt || '' },
          studentResponse: item.studentResponse,
          bypassedBriefWarning: Boolean(item.bypassedBriefWarning)
        });
        const raw = await liveCaller(prompt);
        const parsed = JSON.parse(raw.replace(/^```(?:json)?\s*/i, '').replace(/\s*```\s*$/i, '').trim());
        const scored = Adv.scoreRubricEvaluation(parsed, {
          rubric,
          writingTask: { prompt: item.writingTaskPrompt || '' },
          studentResponse: item.studentResponse,
          sceneText: item.sceneText || '',
          sourceText: item.sourceText || '',
          sourceBundle: bundle,
          bypassedBriefWarning: Boolean(item.bypassedBriefWarning)
        });
        predictedBand = scored.band;
      }
    } else if (item.surface === 'quiz_short_answer') {
      if (exp.instantNotYet) {
        deterministicTotal++;
        let llmCalled = false;
        const r = await QH.gradeFreeformAnswer({
          question: item.question,
          expectedAnswer: item.expectedAnswer,
          studentResponse: item.studentResponse,
          gradeLevel: item.gradeLevel,
          standards: item.standards,
          callGemini: async () => { llmCalled = true; return '{}'; }
        });
        predictedBand = r.band || 'not_yet';
        if (r.status === 'incorrect' && !llmCalled) deterministicPassed++;
        else failures.push(`instantNotYet failed (status=${r.status}, llmCalled=${llmCalled})`);
      } else if (liveCaller) {
        const r = await QH.gradeFreeformAnswer({
          question: item.question,
          expectedAnswer: item.expectedAnswer,
          exemplarAnswer: item.exemplarAnswer || '',
          studentResponse: item.studentResponse,
          gradeLevel: item.gradeLevel,
          standards: item.standards,
          sourceExcerpt: item.sourceExcerpt || '',
          callGemini: liveCaller
        });
        predictedBand = r.band || 'unclear';
      }
    } else if (item.surface === 'submission_inbox') {
      if (exp.instantZero) {
        deterministicTotal++;
        let llmCalled = false;
        const r = await QH.gradeFreeformAnswerWithCalibration({
          rubric: item.rubric,
          studentResponse: item.studentResponse,
          gradeLevel: item.gradeLevel,
          standards: item.standards,
          callGemini: async () => { llmCalled = true; return '{}'; }
        });
        predictedBand = r.band || 'not_yet';
        if (r.score === 0 && r.status === 'incorrect' && !llmCalled) deterministicPassed++;
        else failures.push(`instantZero failed (score=${r.score}, status=${r.status})`);
      } else if (exp.tangentialClampedBelow50 && !liveCaller) {
        deterministicTotal++;
        const r = await QH.gradeFreeformAnswerWithCalibration({
          rubric: item.rubric,
          studentResponse: item.studentResponse,
          gradeLevel: item.gradeLevel,
          standards: item.standards,
          sourceExcerpt: item.sourceExcerpt || '',
          callGemini: async () => JSON.stringify({ status: 'partially-correct', score: 40, feedback: 'Needs evidence.' })
        });
        predictedBand = r.band || 'not_yet';
        if (r.status === 'incorrect' && r.score === 0) deterministicPassed++;
        else failures.push(`tangential clamp failed (status=${r.status}, score=${r.score})`);
      } else if (exp.verbatimCopyCap && !liveCaller) {
        deterministicTotal++;
        const r = await QH.gradeFreeformAnswerWithCalibration({
          rubric: item.rubric,
          studentResponse: item.studentResponse,
          gradeLevel: item.gradeLevel,
          standards: item.standards,
          sourceExcerpt: item.sourceExcerpt || '',
          callGemini: async () => JSON.stringify({ status: 'correct', score: 96, feedback: 'Accurate details.' })
        });
        predictedBand = r.band || 'developing';
        if (r.verbatimCopyWarning === true && r.score <= 55 && r.status === 'partially-correct' && Array.isArray(r.capsApplied) && r.capsApplied.includes('verbatim_source_copy_cap')) deterministicPassed++;
        else failures.push(`verbatimCopyCap failed (score=${r.score}, status=${r.status}, warning=${r.verbatimCopyWarning})`);
      } else if (exp.contradictoryScoreClamp && !liveCaller) {
        deterministicTotal++;
        const r = await QH.gradeFreeformAnswerWithCalibration({
          rubric: item.rubric,
          studentResponse: item.studentResponse,
          gradeLevel: item.gradeLevel,
          standards: item.standards,
          calibrationSamples: [{ studentResponse: 'Proficient anchor response.', teacherScore: 90, teacherFeedback: 'Strong.' }],
          callGemini: async () => JSON.stringify({ status: 'incorrect', score: 88, feedback: 'Missed core concept.' })
        });
        predictedBand = r.band || 'not_yet';
        if (r.status === 'incorrect' && r.score <= 45 && Array.isArray(r.capsApplied) && r.capsApplied.includes('status_score_consistency_cap')) deterministicPassed++;
        else failures.push(`contradictoryScoreClamp failed (score=${r.score}, status=${r.status})`);
      } else if (liveCaller) {
        const r = await QH.gradeFreeformAnswerWithCalibration({
          rubric: item.rubric,
          studentResponse: item.studentResponse,
          gradeLevel: item.gradeLevel,
          standards: item.standards,
          sourceExcerpt: item.sourceExcerpt || '',
          callGemini: liveCaller
        });
        predictedBand = r.band || 'unclear';
      }
    } else if (item.surface === 'ebsr_closed') {
      const policy = Agg.normalizeLiveScoringPolicy({ partialCredit: true });
      const graded = Agg.gradePresentationResponse(
        { itemType: 'answer-evidence', answer: item.studentSelection },
        item.question,
        policy
      );
      predictedBand = graded.status === 'correct' ? 'proficient' : graded.status === 'partially-correct' ? 'developing' : 'not_yet';
      if (exp.score !== undefined) {
        deterministicTotal++;
        if (graded.score === exp.score && graded.status === exp.status) deterministicPassed++;
        else failures.push(`ebsr=${graded.score}/${graded.status} expected ${exp.score}/${exp.status}`);
      }
    } else if (item.surface === 'dbq_essay') {
      if (!Dbq) {
        deterministicTotal++;
        failures.push('DbqView.helpers not loaded from view_dbq_module.js');
      } else {
        const docs = Array.isArray(item.docs) ? item.docs : [];
        const isNonEffort = Dbq.dbqIsNonEffortResponse(item.studentResponse);
        const copyInfo = Dbq.dbqDetectExcerptCopyOverlap(item.studentResponse, docs);
        const liveQuotes = Dbq.dbqVerifyEssayQuotes(item.studentResponse, docs);
        if (exp.isNonEffort !== undefined) {
          deterministicTotal++;
          if (isNonEffort === exp.isNonEffort) deterministicPassed++;
          else failures.push(`isNonEffort=${isNonEffort} expected ${exp.isNonEffort}`);
        }
        if (exp.verbatimCopy !== undefined) {
          deterministicTotal++;
          if (copyInfo.isExcessiveCopy === exp.verbatimCopy) deterministicPassed++;
          else failures.push(`verbatimCopy=${copyInfo.isExcessiveCopy} expected ${exp.verbatimCopy}`);
        }
        if (exp.citedDocCount !== undefined) {
          deterministicTotal++;
          if (liveQuotes.citedDocIds.length === exp.citedDocCount) deterministicPassed++;
          else failures.push(`citedDocCount=${liveQuotes.citedDocIds.length} expected ${exp.citedDocCount}`);
        }
        const locked = isNonEffort
          ? { overallScore: 1, band: 'not_yet', xpAwarded: 0, capsApplied: ['non_effort_fast_path'] }
          : Dbq.dbqLockEssayEvaluation(item.mockEvaluation || { overallScore: 3 }, {
            essayText: item.studentResponse,
            docs,
            gradeLevel: item.gradeLevel,
            liveQuotes
          });
        predictedBand = locked.band || '';
        if (exp.maxScore !== undefined) {
          deterministicTotal++;
          if (locked.overallScore <= exp.maxScore) deterministicPassed++;
          else failures.push(`overallScore=${locked.overallScore} expected <=${exp.maxScore}`);
        }
        if (exp.exactScore !== undefined) {
          deterministicTotal++;
          if (locked.overallScore === exp.exactScore) deterministicPassed++;
          else failures.push(`overallScore=${locked.overallScore} expected ${exp.exactScore}`);
        }
        if (exp.maxXp !== undefined) {
          deterministicTotal++;
          if (locked.xpAwarded <= exp.maxXp) deterministicPassed++;
          else failures.push(`xpAwarded=${locked.xpAwarded} expected <=${exp.maxXp}`);
        }
        if (exp.exactXp !== undefined) {
          deterministicTotal++;
          if (locked.xpAwarded === exp.exactXp) deterministicPassed++;
          else failures.push(`xpAwarded=${locked.xpAwarded} expected ${exp.exactXp}`);
        }
        if (Array.isArray(exp.requiredCaps)) {
          deterministicTotal++;
          const missing = exp.requiredCaps.filter(c => !(locked.capsApplied || []).includes(c));
          if (missing.length === 0) deterministicPassed++;
          else failures.push(`missing caps=${JSON.stringify(missing)} got=${JSON.stringify(locked.capsApplied)}`);
        }
      }
    } else if (item.surface === 'socratic_band') {
      if (!Soc || typeof Soc.scoreToProficiencyBand !== 'function') {
        deterministicTotal++;
        failures.push('SocraticRigor.scoreToProficiencyBand not loaded');
      } else {
        const band = Soc.scoreToProficiencyBand(item.scoreInput);
        predictedBand = band === 'Exemplary' ? 'exemplary' : band === 'Proficient' ? 'proficient' : band === 'Developing' ? 'developing' : 'not_yet';
        if (exp.band !== undefined) {
          deterministicTotal++;
          if (band === exp.band) deterministicPassed++;
          else failures.push(`socraticBand=${band} expected ${exp.band}`);
        }
      }
    } else if (item.surface === 'socratic_teachback') {
      if (!Soc || typeof Soc.normalizeTeachBackResult !== 'function') {
        deterministicTotal++;
        failures.push('SocraticRigor.normalizeTeachBackResult not loaded');
      } else {
        const norm = Soc.normalizeTeachBackResult(item.mockEvaluation || {}, {
          explanationText: item.studentResponse,
          sourceText: item.sourceText || ''
        });
        predictedBand = norm.proficiencyBand === 'Exemplary' ? 'exemplary' : norm.proficiencyBand === 'Proficient' ? 'proficient' : norm.proficiencyBand === 'Developing' ? 'developing' : 'not_yet';
        if (Array.isArray(exp.outOfRangeParagraphs)) {
          deterministicTotal++;
          const got = (norm.evidenceCheck && norm.evidenceCheck.outOfRangeParagraphs) || [];
          if (JSON.stringify(got) === JSON.stringify(exp.outOfRangeParagraphs)) deterministicPassed++;
          else failures.push(`outOfRangeParagraphs=${JSON.stringify(got)} expected ${JSON.stringify(exp.outOfRangeParagraphs)}`);
        }
        if (exp.hasGroundedEvidence !== undefined) {
          deterministicTotal++;
          const got = Boolean(norm.evidenceCheck && norm.evidenceCheck.hasGroundedEvidence);
          if (got === exp.hasGroundedEvidence) deterministicPassed++;
          else failures.push(`hasGroundedEvidence=${got} expected ${exp.hasGroundedEvidence}`);
        }
        if (exp.verbatimCopy !== undefined) {
          deterministicTotal++;
          if (Boolean(norm.verbatimCopyWarning) === exp.verbatimCopy) deterministicPassed++;
          else failures.push(`verbatimCopy=${Boolean(norm.verbatimCopyWarning)} expected ${exp.verbatimCopy}`);
        }
        if (exp.maxEvidenceScore !== undefined) {
          deterministicTotal++;
          const evSc = norm.criteria && norm.criteria.evidence ? norm.criteria.evidence.score : 99;
          if (evSc <= exp.maxEvidenceScore) deterministicPassed++;
          else failures.push(`evidenceScore=${evSc} expected <=${exp.maxEvidenceScore}`);
        }
        if (exp.maxScore !== undefined) {
          deterministicTotal++;
          if (norm.score <= exp.maxScore) deterministicPassed++;
          else failures.push(`score=${norm.score} expected <=${exp.maxScore}`);
        }
        if (exp.minScore !== undefined) {
          deterministicTotal++;
          if (norm.score >= exp.minScore) deterministicPassed++;
          else failures.push(`score=${norm.score} expected >=${exp.minScore}`);
        }
        if (exp.maxXp !== undefined) {
          deterministicTotal++;
          if (norm.xpEarned <= exp.maxXp) deterministicPassed++;
          else failures.push(`xpEarned=${norm.xpEarned} expected <=${exp.maxXp}`);
        }
        if (exp.exactXp !== undefined) {
          deterministicTotal++;
          if (norm.xpEarned === exp.exactXp) deterministicPassed++;
          else failures.push(`xpEarned=${norm.xpEarned} expected ${exp.exactXp}`);
        }
        if (Array.isArray(exp.requiredCaps)) {
          deterministicTotal++;
          const missing = exp.requiredCaps.filter(c => !(norm.capsApplied || []).includes(c));
          if (missing.length === 0) deterministicPassed++;
          else failures.push(`missing caps=${JSON.stringify(missing)} got=${JSON.stringify(norm.capsApplied)}`);
        }
      }
    } else if (item.surface === 'scaffolds_mastery') {
      if (!PhaseN || typeof PhaseN.masteryLockScoreAndBreakdown !== 'function') {
        deterministicTotal++;
        failures.push('PhaseNHelpers.masteryLockScoreAndBreakdown not loaded');
      } else {
        const locked = PhaseN.masteryLockScoreAndBreakdown(item.mockEvaluation || {}, {
          draftText: item.studentResponse,
          sourceText: item.sourceText || ''
        });
        predictedBand = locked.rawScore >= 86 ? 'exemplary' : locked.rawScore >= 72 ? 'proficient' : locked.rawScore >= 52 ? 'developing' : 'not_yet';
        if (exp.status !== undefined) {
          deterministicTotal++;
          if (locked.status === exp.status) deterministicPassed++;
          else failures.push(`status=${locked.status} expected ${exp.status}`);
        }
        if (exp.maxScore !== undefined) {
          deterministicTotal++;
          if (locked.score <= exp.maxScore && locked.rawScore <= exp.maxScore) deterministicPassed++;
          else failures.push(`score=${locked.score}/${locked.rawScore} expected <=${exp.maxScore}`);
        }
        if (exp.verbatimCopyWarning !== undefined) {
          deterministicTotal++;
          if (Boolean(locked.gradingDetails && locked.gradingDetails.verbatimCopyWarning) === exp.verbatimCopyWarning) deterministicPassed++;
          else failures.push(`verbatimCopyWarning=${Boolean(locked.gradingDetails && locked.gradingDetails.verbatimCopyWarning)} expected ${exp.verbatimCopyWarning}`);
        }
        if (Array.isArray(exp.requiredCaps)) {
          deterministicTotal++;
          const missing = exp.requiredCaps.filter(c => !(locked.capsApplied || []).includes(c));
          if (missing.length === 0) deterministicPassed++;
          else failures.push(`missing caps=${JSON.stringify(missing)} got=${JSON.stringify(locked.capsApplied)}`);
        }
      }
    } else if (item.surface === 'scaffolds_autograde') {
      if (!PhaseN || typeof PhaseN.reconcileAutoGradeScores !== 'function') {
        deterministicTotal++;
        failures.push('PhaseNHelpers.reconcileAutoGradeScores not loaded');
      } else {
        const reconciled = PhaseN.reconcileAutoGradeScores(item.mockEvaluation || {}, {
          studentWork: item.studentResponse,
          sourceText: item.sourceText || ''
        });
        const m = String(reconciled.totalScore || '').match(/^(\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)$/);
        const pct = m && Number(m[2]) > 0 ? Math.round((Number(m[1]) / Number(m[2])) * 100) : 0;
        predictedBand = pct >= 88 ? 'exemplary' : pct >= 72 ? 'proficient' : pct >= 52 ? 'developing' : 'not_yet';
        if (exp.exactTotalScore !== undefined) {
          deterministicTotal++;
          if (reconciled.totalScore === exp.exactTotalScore) deterministicPassed++;
          else failures.push(`totalScore=${reconciled.totalScore} expected ${exp.exactTotalScore}`);
        }
        if (exp.totalReconciled !== undefined) {
          deterministicTotal++;
          if (Boolean(reconciled.totalReconciled) === exp.totalReconciled) deterministicPassed++;
          else failures.push(`totalReconciled=${Boolean(reconciled.totalReconciled)} expected ${exp.totalReconciled}`);
        }
      }
    } else if (item.surface === 'concept_map_challenge') {
      if (!PhaseN || typeof PhaseN.lockConceptMapEvaluation !== 'function') {
        deterministicTotal++;
        failures.push('PhaseNHelpers.lockConceptMapEvaluation not loaded');
      } else {
        const locked = PhaseN.lockConceptMapEvaluation(item.mockEvaluation || null, {
          studentEdges: item.studentEdges || [],
          teacherEdges: item.teacherEdges || [],
          nodes: item.nodes || [],
          mode: item.mode || 'ai'
        });
        predictedBand = locked.score >= 88 ? 'exemplary' : locked.score >= 70 ? 'proficient' : locked.score >= 50 ? 'developing' : 'not_yet';
        if (exp.maxScore !== undefined) {
          deterministicTotal++;
          if (locked.score <= exp.maxScore) deterministicPassed++;
          else failures.push(`score=${locked.score} expected <=${exp.maxScore}`);
        }
        if (exp.minScore !== undefined) {
          deterministicTotal++;
          if (locked.score >= exp.minScore) deterministicPassed++;
          else failures.push(`score=${locked.score} expected >=${exp.minScore}`);
        }
        if (exp.exactXp !== undefined) {
          deterministicTotal++;
          if (locked.xpAwarded === exp.exactXp) deterministicPassed++;
          else failures.push(`xpAwarded=${locked.xpAwarded} expected ${exp.exactXp}`);
        }
        if (exp.passed !== undefined) {
          deterministicTotal++;
          if (Boolean(locked.passed) === exp.passed) deterministicPassed++;
          else failures.push(`passed=${Boolean(locked.passed)} expected ${exp.passed}`);
        }
        if (Array.isArray(exp.requiredCaps)) {
          deterministicTotal++;
          const missing = exp.requiredCaps.filter(c => !(locked.capsApplied || []).includes(c));
          if (missing.length === 0) deterministicPassed++;
          else failures.push(`missing caps=${JSON.stringify(missing)} got=${JSON.stringify(locked.capsApplied)}`);
        }
      }
    } else if (item.surface === 'persona_reflection') {
      if (!Per || typeof Per.normalizeReflectionRubricResult !== 'function') {
        deterministicTotal++;
        failures.push('PersonaRigor.normalizeReflectionRubricResult not loaded');
      } else {
        const norm = Per.normalizeReflectionRubricResult(item.mockEvaluation || {}, {
          studentText: item.studentResponse,
          sourceExcerpt: item.sourceText || '',
          chatHistory: [],
          conventionsPolicy: 'content_only',
          gradeLevel: item.gradeLevel
        });
        const bandMap = { Beginning: 'not_yet', Developing: 'developing', Proficient: 'proficient', Exemplary: 'exemplary' };
        predictedBand = bandMap[norm && norm.proficiencyBand] || 'not_yet';
        if (Array.isArray(exp.outOfRangeParagraphs)) {
          deterministicTotal++;
          const got = (norm && norm.evidenceCheck && norm.evidenceCheck.outOfRangeParagraphs) || [];
          if (JSON.stringify(got) === JSON.stringify(exp.outOfRangeParagraphs)) deterministicPassed++;
          else failures.push(`outOfRangeParagraphs=${JSON.stringify(got)} expected ${JSON.stringify(exp.outOfRangeParagraphs)}`);
        }
        if (exp.hasGroundedEvidence !== undefined) {
          deterministicTotal++;
          if (Boolean(norm && norm.evidenceCheck && norm.evidenceCheck.hasGroundedEvidence) === exp.hasGroundedEvidence) deterministicPassed++;
          else failures.push(`hasGroundedEvidence=${Boolean(norm && norm.evidenceCheck && norm.evidenceCheck.hasGroundedEvidence)} expected ${exp.hasGroundedEvidence}`);
        }
        if (exp.verbatimCopy !== undefined) {
          deterministicTotal++;
          if (Boolean(norm && norm.verbatimCopyWarning) === exp.verbatimCopy) deterministicPassed++;
          else failures.push(`verbatimCopy=${Boolean(norm && norm.verbatimCopyWarning)} expected ${exp.verbatimCopy}`);
        }
        if (exp.maxEvidenceScore !== undefined) {
          deterministicTotal++;
          const evSc = norm && norm.criteria && norm.criteria.evidence ? norm.criteria.evidence.score : 99;
          if (evSc <= exp.maxEvidenceScore) deterministicPassed++;
          else failures.push(`evidenceScore=${evSc} expected <=${exp.maxEvidenceScore}`);
        }
        if (exp.maxScore !== undefined) {
          deterministicTotal++;
          if (norm && norm.score <= exp.maxScore) deterministicPassed++;
          else failures.push(`score=${norm && norm.score} expected <=${exp.maxScore}`);
        }
        if (exp.minScore !== undefined) {
          deterministicTotal++;
          if (norm && norm.score >= exp.minScore) deterministicPassed++;
          else failures.push(`score=${norm && norm.score} expected >=${exp.minScore}`);
        }
        if (exp.exactXp !== undefined) {
          deterministicTotal++;
          if (norm && norm.xpBonus === exp.exactXp) deterministicPassed++;
          else failures.push(`xpBonus=${norm && norm.xpBonus} expected ${exp.exactXp}`);
        }
        if (Array.isArray(exp.requiredCaps)) {
          deterministicTotal++;
          const missing = exp.requiredCaps.filter(c => !((norm && norm.capsApplied) || []).includes(c));
          if (missing.length === 0) deterministicPassed++;
          else failures.push(`missing caps=${JSON.stringify(missing)} got=${JSON.stringify(norm && norm.capsApplied)}`);
        }
      }
    } else if (item.surface === 'applied_challenge') {
      if (!Applied || typeof Applied.finalizeAppliedChallengeFeedback !== 'function') {
        deterministicTotal++;
        failures.push('AppliedChallenge._testing.finalizeAppliedChallengeFeedback not loaded');
      } else {
        const fb = Applied.finalizeAppliedChallengeFeedback(item.mockEvaluation || {}, item.challenge || {});
        const statusBand = { grounded: 'proficient', developing: 'developing', 'needs-check': 'not_yet' };
        predictedBand = statusBand[fb && fb.status] || 'developing';
        if (exp.status !== undefined) {
          deterministicTotal++;
          if (fb && fb.status === exp.status) deterministicPassed++;
          else failures.push(`status=${fb && fb.status} expected ${exp.status}`);
        }
        if (exp.verbatimCopy !== undefined) {
          deterministicTotal++;
          if (Boolean(fb && fb.verbatimCopyWarning) === exp.verbatimCopy) deterministicPassed++;
          else failures.push(`verbatimCopy=${Boolean(fb && fb.verbatimCopyWarning)} expected ${exp.verbatimCopy}`);
        }
        if (Array.isArray(exp.requiredCaps)) {
          deterministicTotal++;
          const missing = exp.requiredCaps.filter(c => !((fb && fb.capsApplied) || []).includes(c));
          if (missing.length === 0) deterministicPassed++;
          else failures.push(`missing caps=${JSON.stringify(missing)} got=${JSON.stringify(fb && fb.capsApplied)}`);
        }
      }
    } else if (item.surface === 'math_work') {
      if (!MathH || typeof MathH.lockMathEvaluation !== 'function') {
        deterministicTotal++;
        failures.push('MathHelpers.lockMathEvaluation not loaded');
      } else if (exp.failClosed) {
        deterministicTotal++;
        let threw = false;
        try {
          MathH.lockMathEvaluation(item.mockEvaluation, {
            studentWork: item.studentResponse,
            question: item.question,
            correctAnswer: item.correctAnswer
          });
        } catch (_) {
          threw = true;
        }
        predictedBand = threw ? 'not_yet' : 'developing';
        if (threw) deterministicPassed++;
        else failures.push('expected lockMathEvaluation to throw fail-closed error');
      } else if (exp.equivalent !== undefined) {
        const isEq = MathH.areMathAnswersEquivalent(item.studentResponse, item.correctAnswer);
        deterministicTotal++;
        if (isEq === exp.equivalent) deterministicPassed++;
        else failures.push(`equivalent=${isEq} expected ${exp.equivalent}`);
        const score = isEq ? 100 : 0;
        const verdict = isEq ? 'correct' : 'incorrect';
        predictedBand = score >= 100 ? 'exemplary' : 'not_yet';
        if (exp.verdict !== undefined) {
          deterministicTotal++;
          if (verdict === exp.verdict) deterministicPassed++;
          else failures.push(`verdict=${verdict} expected ${exp.verdict}`);
        }
        if (exp.minScore !== undefined) {
          deterministicTotal++;
          if (score >= exp.minScore) deterministicPassed++;
          else failures.push(`score=${score} expected >=${exp.minScore}`);
        }
      } else {
        const locked = MathH.lockMathEvaluation(item.mockEvaluation, {
          studentWork: item.studentResponse,
          question: item.question,
          correctAnswer: item.correctAnswer
        });
        predictedBand = locked.verdict === 'correct' ? 'exemplary' : locked.verdict === 'partial' ? 'developing' : 'not_yet';
        if (exp.verdict !== undefined) {
          deterministicTotal++;
          if (locked.verdict === exp.verdict) deterministicPassed++;
          else failures.push(`verdict=${locked.verdict} expected ${exp.verdict}`);
        }
        if (exp.maxScore !== undefined) {
          deterministicTotal++;
          if (locked.score <= exp.maxScore) deterministicPassed++;
          else failures.push(`score=${locked.score} expected <=${exp.maxScore}`);
        }
        if (Array.isArray(exp.requiredCaps)) {
          deterministicTotal++;
          const missing = exp.requiredCaps.filter(c => !(locked.capsApplied || []).includes(c));
          if (missing.length === 0) deterministicPassed++;
          else failures.push(`missing caps=${JSON.stringify(missing)} got=${JSON.stringify(locked.capsApplied)}`);
        }
      }
    } else if (item.surface === 'note_taking') {
      if (!NotesH || typeof NotesH.lockNotesFeedback !== 'function' || typeof NotesH.checkTemplateReadyForFeedback !== 'function') {
        deterministicTotal++;
        failures.push('NoteTakingHelpers.lockNotesFeedback not loaded');
      } else {
        const ready = NotesH.checkTemplateReadyForFeedback(item.templateType || 'cornell-notes', item.noteData || {});
        if (exp.readyOk !== undefined) {
          deterministicTotal++;
          if (ready.ok === exp.readyOk) deterministicPassed++;
          else failures.push(`ready.ok=${ready.ok} (reason=${ready.reason}) expected ${exp.readyOk}`);
        }
        if (exp.readyReason !== undefined) {
          deterministicTotal++;
          if (ready.reason === exp.readyReason) deterministicPassed++;
          else failures.push(`ready.reason=${ready.reason} expected ${exp.readyReason}`);
        }
        if (!ready.ok) {
          predictedBand = 'not_yet';
        } else {
          const locked = NotesH.lockNotesFeedback(item.mockEvaluation || {}, {
            templateType: item.templateType || 'cornell-notes',
            data: item.noteData || {},
            sourceText: item.sourceText || ''
          });
          const xp = locked ? NotesH.calculateNotesXPScore(locked.rubric, item.isFirstTime !== false, { verbatimCopyWarning: locked.verbatimCopyWarning }) : 0;
          const totalPts = locked ? (locked.rubric.completion + locked.rubric.quality + locked.rubric.alignment) : 0;
          predictedBand = !locked ? 'not_yet'
            : (locked.verbatimCopyWarning || totalPts <= 11) ? 'developing'
            : totalPts >= 20 ? 'exemplary'
            : totalPts >= 14 ? 'proficient'
            : 'developing';
          if (exp.verbatimCopy !== undefined) {
            deterministicTotal++;
            if (Boolean(locked && locked.verbatimCopyWarning) === exp.verbatimCopy) deterministicPassed++;
            else failures.push(`verbatimCopy=${Boolean(locked && locked.verbatimCopyWarning)} expected ${exp.verbatimCopy}`);
          }
          if (exp.hasGroundedEvidence !== undefined) {
            deterministicTotal++;
            if (Boolean(locked && locked.grounding && locked.grounding.hasGroundedEvidence) === exp.hasGroundedEvidence) deterministicPassed++;
            else failures.push(`hasGroundedEvidence=${Boolean(locked && locked.grounding && locked.grounding.hasGroundedEvidence)} expected ${exp.hasGroundedEvidence}`);
          }
          if (Array.isArray(exp.outOfRangeParagraphs)) {
            deterministicTotal++;
            const got = (locked && locked.grounding && locked.grounding.outOfRangeParagraphs) || [];
            if (JSON.stringify(got) === JSON.stringify(exp.outOfRangeParagraphs)) deterministicPassed++;
            else failures.push(`outOfRangeParagraphs=${JSON.stringify(got)} expected ${JSON.stringify(exp.outOfRangeParagraphs)}`);
          }
          if (exp.maxQuality !== undefined) {
            deterministicTotal++;
            if (locked && locked.rubric.quality <= exp.maxQuality) deterministicPassed++;
            else failures.push(`quality=${locked && locked.rubric.quality} expected <=${exp.maxQuality}`);
          }
          if (exp.minQuality !== undefined) {
            deterministicTotal++;
            if (locked && locked.rubric.quality >= exp.minQuality) deterministicPassed++;
            else failures.push(`quality=${locked && locked.rubric.quality} expected >=${exp.minQuality}`);
          }
          if (exp.maxAlignment !== undefined) {
            deterministicTotal++;
            if (locked && locked.rubric.alignment <= exp.maxAlignment) deterministicPassed++;
            else failures.push(`alignment=${locked && locked.rubric.alignment} expected <=${exp.maxAlignment}`);
          }
          if (exp.maxXp !== undefined) {
            deterministicTotal++;
            if (xp <= exp.maxXp) deterministicPassed++;
            else failures.push(`xp=${xp} expected <=${exp.maxXp}`);
          }
          if (exp.minXp !== undefined) {
            deterministicTotal++;
            if (xp >= exp.minXp) deterministicPassed++;
            else failures.push(`xp=${xp} expected >=${exp.minXp}`);
          }
          if (Array.isArray(exp.requiredCaps)) {
            deterministicTotal++;
            const missing = exp.requiredCaps.filter(c => !((locked && locked.capsApplied) || []).includes(c));
            if (missing.length === 0) deterministicPassed++;
            else failures.push(`missing caps=${JSON.stringify(missing)} got=${JSON.stringify(locked && locked.capsApplied)}`);
          }
        }
      }
    } else if (item.surface === 'anchor_chart') {
      if (!AnchorH || typeof AnchorH.lockGrading !== 'function' || typeof AnchorH.isNonEffort !== 'function') {
        deterministicTotal++;
        failures.push('AnchorChartHelpers.lockGrading not loaded');
      } else if (exp.nonEffort !== undefined) {
        const isNe = AnchorH.isNonEffort(item.answersText || '');
        deterministicTotal++;
        if (isNe === exp.nonEffort) deterministicPassed++;
        else failures.push(`isNonEffort=${isNe} expected ${exp.nonEffort}`);
        predictedBand = isNe ? 'not_yet' : 'developing';
      } else {
        const locked = AnchorH.lockGrading(item.mockEvaluation || {}, {
          totalPrompts: item.totalPrompts || 1,
          filledCount: item.filledCount || 1,
          answersText: item.answersText || '',
          sourceText: item.sourceText || ''
        });
        const xp = locked ? locked.xp : 0;
        predictedBand = !locked || xp === 0 ? 'not_yet'
          : (locked.verbatimCopyWarning || xp <= 30) ? 'developing'
          : xp >= 91 ? 'exemplary'
          : 'proficient';
        if (exp.maxXp !== undefined) {
          deterministicTotal++;
          if (xp <= exp.maxXp) deterministicPassed++;
          else failures.push(`xp=${xp} expected <=${exp.maxXp}`);
        }
        if (exp.minXp !== undefined) {
          deterministicTotal++;
          if (xp >= exp.minXp) deterministicPassed++;
          else failures.push(`xp=${xp} expected >=${exp.minXp}`);
        }
        if (exp.verbatimCopy !== undefined) {
          deterministicTotal++;
          if (Boolean(locked && locked.verbatimCopyWarning) === exp.verbatimCopy) deterministicPassed++;
          else failures.push(`verbatimCopy=${Boolean(locked && locked.verbatimCopyWarning)} expected ${exp.verbatimCopy}`);
        }
        if (Array.isArray(exp.requiredCaps)) {
          deterministicTotal++;
          const missing = exp.requiredCaps.filter(c => !((locked && locked.capsApplied) || []).includes(c));
          if (missing.length === 0) deterministicPassed++;
          else failures.push(`missing caps=${JSON.stringify(missing)} got=${JSON.stringify(locked && locked.capsApplied)}`);
        }
      }
    } else if (item.surface === 'memory_aid') {
      if (!MemAidH || typeof MemAidH.lockFeedback !== 'function' || typeof MemAidH.feedbackReady !== 'function') {
        deterministicTotal++;
        failures.push('MemoryAidHelpers.lockFeedback not loaded');
      } else {
        const ready = MemAidH.feedbackReady(item.card || {}, Boolean(item.reasoningRequired));
        if (exp.readyOk !== undefined) {
          deterministicTotal++;
          if (ready.ok === exp.readyOk) deterministicPassed++;
          else failures.push(`ready.ok=${ready.ok} (reason=${ready.reason}) expected ${exp.readyOk}`);
        }
        if (!ready.ok) {
          predictedBand = 'not_yet';
        } else {
          const locked = MemAidH.lockFeedback(item.mockEvaluation || {}, item.card || {}, {
            sourceExcerpt: item.sourceText || '',
            reasoningRequired: Boolean(item.reasoningRequired)
          });
          predictedBand = locked.status === 'aligned' ? 'proficient'
            : locked.verbatimCopyWarning ? 'developing'
            : 'not_yet';
          if (exp.status !== undefined) {
            deterministicTotal++;
            if (locked.status === exp.status) deterministicPassed++;
            else failures.push(`status=${locked.status} expected ${exp.status}`);
          }
          if (exp.verbatimCopy !== undefined) {
            deterministicTotal++;
            if (Boolean(locked.verbatimCopyWarning) === exp.verbatimCopy) deterministicPassed++;
            else failures.push(`verbatimCopy=${Boolean(locked.verbatimCopyWarning)} expected ${exp.verbatimCopy}`);
          }
          if (Array.isArray(exp.requiredCaps)) {
            deterministicTotal++;
            const missing = exp.requiredCaps.filter(c => !(locked.capsApplied || []).includes(c));
            if (missing.length === 0) deterministicPassed++;
            else failures.push(`missing caps=${JSON.stringify(missing)} got=${JSON.stringify(locked.capsApplied)}`);
          }
        }
      }
    } else if (item.surface === 'escape_reflection') {
      if (!EscapeQ || typeof EscapeQ.auditEscapeReflectionEvidence !== 'function') {
        deterministicTotal++;
        failures.push('ConnectedEscapeRoomQuality.auditEscapeReflectionEvidence not loaded');
      } else {
        const audit = EscapeQ.auditEscapeReflectionEvidence(item.reflectionText || '', item.room || {});
        predictedBand = audit.band || 'not_yet';
        if (exp.isNonEffort !== undefined) {
          deterministicTotal++;
          if (Boolean(audit.isNonEffort) === exp.isNonEffort) deterministicPassed++;
          else failures.push(`isNonEffort=${Boolean(audit.isNonEffort)} expected ${exp.isNonEffort}`);
        }
        if (exp.verbatimCopy !== undefined) {
          deterministicTotal++;
          if (Boolean(audit.verbatimCopyWarning) === exp.verbatimCopy) deterministicPassed++;
          else failures.push(`verbatimCopy=${Boolean(audit.verbatimCopyWarning)} expected ${exp.verbatimCopy}`);
        }
        if (exp.meetsTwoDiscoveryGoal !== undefined) {
          deterministicTotal++;
          if (Boolean(audit.meetsTwoDiscoveryGoal) === exp.meetsTwoDiscoveryGoal) deterministicPassed++;
          else failures.push(`meetsTwoDiscoveryGoal=${Boolean(audit.meetsTwoDiscoveryGoal)} expected ${exp.meetsTwoDiscoveryGoal}`);
        }
        if (exp.hasTransferOrReasoning !== undefined) {
          deterministicTotal++;
          if (Boolean(audit.hasTransferOrReasoning) === exp.hasTransferOrReasoning) deterministicPassed++;
          else failures.push(`hasTransferOrReasoning=${Boolean(audit.hasTransferOrReasoning)} expected ${exp.hasTransferOrReasoning}`);
        }
        if (Array.isArray(exp.requiredCaps)) {
          deterministicTotal++;
          const missing = exp.requiredCaps.filter(c => !(audit.capsApplied || []).includes(c));
          if (missing.length === 0) deterministicPassed++;
          else failures.push(`missing caps=${JSON.stringify(missing)} got=${JSON.stringify(audit.capsApplied)}`);
        }
      }
    } else if (item.surface === 'concept_sort') {
      if (!ConceptSortH || typeof ConceptSortH.conceptSortAuditReasoning !== 'function') {
        deterministicTotal++;
        failures.push('ConceptSortView.helpers.conceptSortAuditReasoning not loaded');
      } else {
        const audit = ConceptSortH.conceptSortAuditReasoning(item.reasoningText || '', item.sortData || {});
        predictedBand = audit.band || 'not_yet';
        if (exp.isNonEffort !== undefined) {
          deterministicTotal++;
          if (Boolean(audit.isNonEffort) === exp.isNonEffort) deterministicPassed++;
          else failures.push(`isNonEffort=${Boolean(audit.isNonEffort)} expected ${exp.isNonEffort}`);
        }
        if (exp.verbatimCopy !== undefined) {
          deterministicTotal++;
          if (Boolean(audit.verbatimCopyWarning) === exp.verbatimCopy) deterministicPassed++;
          else failures.push(`verbatimCopy=${Boolean(audit.verbatimCopyWarning)} expected ${exp.verbatimCopy}`);
        }
        if (exp.hasRuleOrPattern !== undefined) {
          deterministicTotal++;
          if (Boolean(audit.hasRuleOrPattern) === exp.hasRuleOrPattern) deterministicPassed++;
          else failures.push(`hasRuleOrPattern=${Boolean(audit.hasRuleOrPattern)} expected ${exp.hasRuleOrPattern}`);
        }
        if (Array.isArray(exp.requiredCaps)) {
          deterministicTotal++;
          const missing = exp.requiredCaps.filter(c => !(audit.capsApplied || []).includes(c));
          if (missing.length === 0) deterministicPassed++;
          else failures.push(`missing caps=${JSON.stringify(missing)} got=${JSON.stringify(audit.capsApplied)}`);
        }
      }
    } else if (item.surface === 'timeline') {
      if (!TimelineH || typeof TimelineH.timelineAuditReasoning !== 'function') {
        deterministicTotal++;
        failures.push('TimelineView.helpers.timelineAuditReasoning not loaded');
      } else {
        const audit = TimelineH.timelineAuditReasoning(item.reasoningText || '', item.timelineItems || []);
        predictedBand = audit.band || 'not_yet';
        if (exp.isNonEffort !== undefined) {
          deterministicTotal++;
          if (Boolean(audit.isNonEffort) === exp.isNonEffort) deterministicPassed++;
          else failures.push(`isNonEffort=${Boolean(audit.isNonEffort)} expected ${exp.isNonEffort}`);
        }
        if (exp.verbatimCopy !== undefined) {
          deterministicTotal++;
          if (Boolean(audit.verbatimCopyWarning) === exp.verbatimCopy) deterministicPassed++;
          else failures.push(`verbatimCopy=${Boolean(audit.verbatimCopyWarning)} expected ${exp.verbatimCopy}`);
        }
        if (exp.hasCausalOrOrderReasoning !== undefined) {
          deterministicTotal++;
          if (Boolean(audit.hasCausalOrOrderReasoning) === exp.hasCausalOrOrderReasoning) deterministicPassed++;
          else failures.push(`hasCausalOrOrderReasoning=${Boolean(audit.hasCausalOrOrderReasoning)} expected ${exp.hasCausalOrOrderReasoning}`);
        }
        if (Array.isArray(exp.requiredCaps)) {
          deterministicTotal++;
          const missing = exp.requiredCaps.filter(c => !(audit.capsApplied || []).includes(c));
          if (missing.length === 0) deterministicPassed++;
          else failures.push(`missing caps=${JSON.stringify(missing)} got=${JSON.stringify(audit.capsApplied)}`);
        }
      }
    } else if (item.surface === 'story_forge') {
      if (!StoryForgeR || typeof StoryForgeR.assessStoryForgeDraftRigor !== 'function' || typeof StoryForgeR.applyStoryForgeAntiInflationCaps !== 'function') {
        deterministicTotal++;
        failures.push('StoryForgeRigor helpers not loaded');
      } else {
        const draftAudit = StoryForgeR.assessStoryForgeDraftRigor(item.draftText || '', item.vocabTerms || [], item.sourceTexts || []);
        if (exp.isNonEffort !== undefined) {
          deterministicTotal++;
          if (Boolean(draftAudit.isNonEffort) === exp.isNonEffort) deterministicPassed++;
          else failures.push(`isNonEffort=${Boolean(draftAudit.isNonEffort)} expected ${exp.isNonEffort}`);
        }
        if (draftAudit.isNonEffort) {
          predictedBand = 'not_yet';
        } else {
          const capped = StoryForgeR.applyStoryForgeAntiInflationCaps(item.mockEvaluation || { scores: [], totalScore: '0/20', feedback: { glow: '', grow: '' }, vocabScores: [] }, draftAudit);
          const tm = String(capped.totalScore || '').match(/(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)/);
          const got = tm ? Number(tm[1]) : 0;
          const max = tm && Number(tm[2]) > 0 ? Number(tm[2]) : 20;
          const pct = got / max;
          predictedBand = pct < 0.30 ? 'not_yet' : (capped.verbatimCopyWarning || pct < 0.60) ? 'developing' : pct >= 0.85 ? 'exemplary' : 'proficient';
          if (exp.verbatimCopy !== undefined) {
            deterministicTotal++;
            if (Boolean(capped.verbatimCopyWarning) === exp.verbatimCopy) deterministicPassed++;
            else failures.push(`verbatimCopy=${Boolean(capped.verbatimCopyWarning)} expected ${exp.verbatimCopy}`);
          }
          if (exp.maxTotal !== undefined) {
            deterministicTotal++;
            if (got <= exp.maxTotal) deterministicPassed++;
            else failures.push(`totalScore=${got} expected <=${exp.maxTotal}`);
          }
          if (exp.minTotal !== undefined) {
            deterministicTotal++;
            if (got >= exp.minTotal) deterministicPassed++;
            else failures.push(`totalScore=${got} expected >=${exp.minTotal}`);
          }
          if (Array.isArray(exp.requiredCaps)) {
            deterministicTotal++;
            const missing = exp.requiredCaps.filter(c => !(capped.capsApplied || []).includes(c));
            if (missing.length === 0) deterministicPassed++;
            else failures.push(`missing caps=${JSON.stringify(missing)} got=${JSON.stringify(capped.capsApplied)}`);
          }
        }
      }
    } else if (item.surface === 'brainstorm') {
      if (!BrainstormH || typeof BrainstormH.activityAuditResponses !== 'function') {
        deterministicTotal++;
        failures.push('BrainstormView.helpers.activityAuditResponses not loaded');
      } else {
        const audit = BrainstormH.activityAuditResponses(item.activityItems || [], item.answers || {}, item.sourceText || '');
        predictedBand = (audit.nonEffortCount > 0 && audit.reasoningCount === 0) ? 'not_yet'
          : audit.verbatimCopyWarning ? 'developing'
          : (audit.totalPrompts > 0 && audit.reasoningCount >= audit.totalPrompts) ? 'proficient'
          : 'developing';
        if (exp.nonEffortCount !== undefined) {
          deterministicTotal++;
          if (audit.nonEffortCount === exp.nonEffortCount) deterministicPassed++;
          else failures.push(`nonEffortCount=${audit.nonEffortCount} expected ${exp.nonEffortCount}`);
        }
        if (exp.verbatimCopy !== undefined) {
          deterministicTotal++;
          if (Boolean(audit.verbatimCopyWarning) === exp.verbatimCopy) deterministicPassed++;
          else failures.push(`verbatimCopy=${Boolean(audit.verbatimCopyWarning)} expected ${exp.verbatimCopy}`);
        }
        if (exp.reasoningCount !== undefined) {
          deterministicTotal++;
          if (audit.reasoningCount === exp.reasoningCount) deterministicPassed++;
          else failures.push(`reasoningCount=${audit.reasoningCount} expected ${exp.reasoningCount}`);
        }
      }
    } else if (item.surface === 'concept_quest_solo') {
      if (!SoloEngine || typeof SoloEngine.grade !== 'function') {
        deterministicTotal++;
        failures.push('ConceptQuestSoloEngine.grade not loaded');
      } else {
        const res = SoloEngine.grade(item.item || {}, item.response || {});
        predictedBand = !res.complete ? 'not_yet'
          : res.status === 'self-reviewed' ? (res.selfReview === 'understood' ? 'proficient' : 'developing')
          : res.correct ? 'proficient' : 'not_yet';
        if (exp.complete !== undefined) {
          deterministicTotal++;
          if (Boolean(res.complete) === exp.complete) deterministicPassed++;
          else failures.push(`complete=${Boolean(res.complete)} expected ${exp.complete}`);
        }
        if (exp.status !== undefined) {
          deterministicTotal++;
          if (res.status === exp.status) deterministicPassed++;
          else failures.push(`status=${res.status} expected ${exp.status}`);
        }
      }
    } else if (item.surface === 'sentence_frames') {
      if (!ScaffoldH || typeof ScaffoldH.scaffoldAuditDraft !== 'function') {
        deterministicTotal++;
        failures.push('SentenceFramesView.helpers.scaffoldAuditDraft not loaded');
      } else {
        const audit = ScaffoldH.scaffoldAuditDraft(item.scaffoldData || {}, item.responses || {}, item.sourceText || '');
        predictedBand = (audit.answeredCount === 0 && (audit.nonEffortCount > 0 || audit.totalCount > 0)) ? 'not_yet'
          : audit.verbatimCopyWarning ? 'developing'
          : (audit.completionPct >= 100 && audit.hasReasoningOrEvidence) ? 'proficient'
          : 'developing';
        if (exp.answeredCount !== undefined) {
          deterministicTotal++;
          if (audit.answeredCount === exp.answeredCount) deterministicPassed++;
          else failures.push(`answeredCount=${audit.answeredCount} expected ${exp.answeredCount}`);
        }
        if (exp.nonEffortCount !== undefined) {
          deterministicTotal++;
          if (audit.nonEffortCount === exp.nonEffortCount) deterministicPassed++;
          else failures.push(`nonEffortCount=${audit.nonEffortCount} expected ${exp.nonEffortCount}`);
        }
        if (exp.hasReasoningOrEvidence !== undefined) {
          deterministicTotal++;
          if (Boolean(audit.hasReasoningOrEvidence) === exp.hasReasoningOrEvidence) deterministicPassed++;
          else failures.push(`hasReasoningOrEvidence=${Boolean(audit.hasReasoningOrEvidence)} expected ${exp.hasReasoningOrEvidence}`);
        }
        if (exp.verbatimCopy !== undefined) {
          deterministicTotal++;
          if (Boolean(audit.verbatimCopyWarning) === exp.verbatimCopy) deterministicPassed++;
          else failures.push(`verbatimCopy=${Boolean(audit.verbatimCopyWarning)} expected ${exp.verbatimCopy}`);
        }
        if (exp.usedWordBankCount !== undefined) {
          deterministicTotal++;
          if (audit.usedWordBankCount === exp.usedWordBankCount) deterministicPassed++;
          else failures.push(`usedWordBankCount=${audit.usedWordBankCount} expected ${exp.usedWordBankCount}`);
        }
      }
    }

    rows.push({
      id: item.id,
      surface: item.surface,
      gradeLevel: item.gradeLevel,
      teacherBand: item.teacherBand,
      predictedBand,
      deterministicFailures: failures
    });
  }

  const agreement = computeAgreementStats(rows);
  const summary = {
    mode: opts.mode,
    itemCount: rows.length,
    deterministicPassed,
    deterministicTotal,
    agreement
  };
  const markdown = renderMarkdownReport(summary, rows, opts.mode, opts.dataset);
  if (opts.report) {
    fs.writeFileSync(opts.report, markdown, 'utf8');
  }
  if (opts.json) {
    console.log(JSON.stringify({ summary, rows }, null, 2));
  } else {
    console.log(markdown);
  }
  const anyFailure = rows.some((r) => r.deterministicFailures.length > 0);
  if (anyFailure) process.exit(1);
}

runBenchmark(parseArgs(process.argv.slice(2))).catch((err) => {
  console.error('[grade_calibration_benchmark] Error:', err && err.message ? err.message : err);
  process.exit(1);
});
