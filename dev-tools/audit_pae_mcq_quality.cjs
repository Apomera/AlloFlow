#!/usr/bin/env node
'use strict';

/**
 * PAE Waitlist Bridge & Test Prep Hub — 984-MCQ Quality & Audio-Stem Parity Auditor
 *
 * Zero-dependency Node CJS CLI auditing all 984 PAE multiple-choice questions:
 *   - 600 shared Test Prep Hub pilot questions (6 packs x 100: HiSET, CASAS, USCIS,
 *     Maine CNA, Maine Driver/CDL-B, ACCUPLACER)
 *   - 384 PAE-exclusive practice questions across 14 banks (ESOL/Workforce 50,
 *     Timed Maine CNA 20, Timed Maine CDL-B 20, Maine BMV Road Signs 18,
 *     Maine CNA Clinical Math 18, CASAS STEPS/GOALS Practice 40,
 *     CASAS Authentic Documents 36, Pre/Post Diagnostic 30,
 *     LESLLA Survival Numeracy 25, Domain Mini-Lessons 30,
 *     ESOL Workplace Grammar Cloze 25, Read-Along Portland Stories 24,
 *     CASAS Listening STEPS 24, HiSET Science & Social Lab 24)
 *
 * Audits every bank and every item for:
 *   1. Structural integrity (exact bank counts, unique IDs, 4 unique non-empty choices,
 *      valid 0..3 answerIndex, non-empty stem & explanation)
 *   2. Balanced A/B/C/D answer-key distributions
 *   3. Choice-length clue hygiene (`longest === correct <= 35%` per bank,
 *      mean correct/distractor length ratio within `[0.85, 1.25]`, shortest-key guard)
 *   4. Zero artificial filler padding (`test_prep_no_padded_choices` rules)
 *   5. Low/balanced absolutist distractor giveaways (`always`/`never`/`only` + extreme words)
 *   6. 100% 4-element item-specific `choiceRationales` obeying `test_prep_feedback_quality_core.cjs`
 *      and `non_eppp_warning_checks.cjs` hygiene (no scaffolding, no quoted-echo or verbatim
 *      choice/key echoes, distinct non-empty explanations)
 *   7. Zero stem/ID drift vs `pae_bridge_audio/manifest.json` and `desiredBridgeClips()`
 *
 * Safety invariants:
 *   - 100% offline, read-only against repo sources (zero mutations).
 *   - Refuses to write `--report-json` inside any deployable `site/` directory.
 *
 * Usage:
 *   node dev-tools/audit_pae_mcq_quality.cjs
 *   node dev-tools/audit_pae_mcq_quality.cjs --report-json=<scratch-path.json>
 *   node dev-tools/audit_pae_mcq_quality.cjs --bank=esol-workforce
 *   node dev-tools/audit_pae_mcq_quality.cjs --json
 *   node dev-tools/audit_pae_mcq_quality.cjs --strict-warnings
 */

const fs = require('node:fs');
const path = require('node:path');
const { canonical, raw, wordCount } = require('./test_prep_feedback_quality_core.cjs');
const { warningCodes } = require('./non_eppp_warning_checks.cjs');

const DEFAULT_ROOT = path.resolve(__dirname, '..');

const PADDING_FRAGMENTS = Object.freeze([
  'as presented',
  'for this item',
  'in context',
  'under these facts',
  'as described',
  'for the scenario',
  'in this case',
]);
const PADDING_ALT = PADDING_FRAGMENTS.map((f) => f.replace(/ /g, '\\s+')).join('|');
const PADDED_END_RE = new RegExp(`(?:\\s+(?:${PADDING_ALT}))+\\s*$`, 'i');
const CHAINED_PADDING_RE = new RegExp(`(?:${PADDING_ALT})\\s+(?:${PADDING_ALT})`, 'i');

const THREE_ABS_RE = /\b(?:always|never|only)\b/i;
const EXTREME_ABS_RE = /\b(?:always|never|only|entirely|completely|guarantees?|immediately|automatically|all students|no students)\b/i;

const SCAFFOLDING_RE = /\b(?:is not best because|does not meet the defining condition or distinction|the supported response is|does not represent the best available answer|this feedback evaluates a different response|this feedback directly evaluates the selected response|the candidate selected)\b/i;

const THRESHOLDS = Object.freeze({
  expectedTotalMcqs: 984,
  expectedSharedMcqs: 600,
  expectedPaeExclusiveMcqs: 384,
  maxLongestStrictPct: 35.0,
  maxShortestStrictPct: 40.0,
  minMeanLenRatio: 0.85,
  maxMeanLenRatio: 1.25,
  maxThreeAbsWrongRate: 0.12,
  maxThreeAbsRateGap: 0.08,
  warnThreeAbsWrongRate: 0.08,
  warnThreeAbsRateGap: 0.05,
  maxAsymmetricExtremePct: 10.0,
  warnAsymmetricExtremePct: 5.0,
  minChoiceRationaleChars: 30,
  minChoiceRationaleWords: 6,
  maxSevereLenCluePct: 6.0,
});

const SHARED_PACK_SPECS = Object.freeze([
  { id: 'hiset', label: 'HiSET Complete Pilot', file: 'test_prep/hiset_complete_foundation_pilot.json', expectedCount: 100 },
  { id: 'casas', label: 'CASAS NRS EFL Pilot', file: 'test_prep/casas_nrs_efl_foundation_pilot.json', expectedCount: 100 },
  { id: 'uscis', label: 'USCIS Citizenship Pilot', file: 'test_prep/uscis_citizenship_foundation_pilot.json', expectedCount: 100 },
  { id: 'cna', label: 'Maine CNA Pilot', file: 'test_prep/maine_cna_medical_foundation_pilot.json', expectedCount: 100 },
  { id: 'cdl', label: 'Maine Driver/CDL-B Pilot', file: 'test_prep/maine_driver_cdl_b_foundation_pilot.json', expectedCount: 100 },
  { id: 'acc', label: 'ACCUPLACER Transitions Pilot', file: 'test_prep/accuplacer_college_transitions_foundation_pilot.json', expectedCount: 100 },
]);

function readJson(root, relPath) {
  return JSON.parse(fs.readFileSync(path.join(root, relPath), 'utf8'));
}

function loadAllMcqBanks(root = DEFAULT_ROOT) {
  const banks = [];

  // 1. Six shared Test Prep Hub packs (600 MCQs)
  for (const spec of SHARED_PACK_SPECS) {
    const data = readJson(root, spec.file);
    const items = (data.items || []).map((it) => ({
      id: it.id,
      prompt: it.prompt,
      choices: it.choices,
      answerIndex: it.answerIndex,
      rationale: it.rationale,
      choiceRationales: it.choiceRationales,
      difficulty: it.difficulty,
      audioClipId: `mcq-${it.id}`,
      sourceFile: spec.file,
    }));
    banks.push({
      id: spec.id,
      group: 'shared-hub',
      label: spec.label,
      sourceFile: spec.file,
      expectedCount: spec.expectedCount,
      exactKeyBalance: true,
      items,
    });
  }

  // 2. ESOL / Workforce (50 MCQs)
  const esol = readJson(root, 'dev-tools/pae-study/esol_workforce.json');
  const esolItems = [];
  for (const mod of esol.modules || []) {
    (mod.questions || []).forEach((q, idx) => {
      esolItems.push({
        id: `${mod.id}-q${idx + 1}`,
        prompt: q.prompt,
        choices: q.choices,
        answerIndex: q.answerIndex,
        rationale: q.explanation || q.rationale || '',
        choiceRationales: q.choiceRationales,
        audioClipId: `esol-q-${mod.id}-${idx + 1}`,
        sourceFile: 'dev-tools/pae-study/esol_workforce.json',
      });
    });
  }
  banks.push({
    id: 'esol-workforce',
    group: 'pae-exclusive',
    label: 'PAE ESOL & Workforce Modules',
    sourceFile: 'dev-tools/pae-study/esol_workforce.json',
    expectedCount: 50,
    exactKeyBalance: false,
    items: esolItems,
  });

  // 3. Timed Maine CNA & CDL-B exams (20 + 20 = 40 MCQs)
  const hwt = readJson(root, 'dev-tools/pae-study/hiset_workforce_tools.json');
  for (const [key, bankId, label, clipPrefix] of [
    ['maineCna', 'timed-cna', 'PAE Timed Maine CNA Exam', 'cna-exam-'],
    ['maineCdl', 'timed-cdl', 'PAE Timed Maine CDL-B Exam', 'cdl-exam-'],
  ]) {
    const rawItems = (hwt.timedCredentialExams && hwt.timedCredentialExams[key] && hwt.timedCredentialExams[key].items) || [];
    banks.push({
      id: bankId,
      group: 'pae-exclusive',
      label,
      sourceFile: 'dev-tools/pae-study/hiset_workforce_tools.json',
      expectedCount: 20,
      exactKeyBalance: false,
      items: rawItems.map((it) => ({
        id: it.id,
        prompt: it.prompt,
        choices: it.choices,
        answerIndex: it.answerIndex,
        rationale: it.rationale || it.explanation || '',
        choiceRationales: it.choiceRationales,
        audioClipId: `${clipPrefix}${it.id}`,
        sourceFile: 'dev-tools/pae-study/hiset_workforce_tools.json',
      })),
    });
  }

  // 4. Workforce Specials: Maine BMV Road Signs (18) + Maine CNA Clinical Math (18)
  const ws = readJson(root, 'dev-tools/pae-study/workforce_specials.json');
  banks.push({
    id: 'road-signs',
    group: 'pae-exclusive',
    label: 'PAE Maine BMV Road Signs',
    sourceFile: 'dev-tools/pae-study/workforce_specials.json',
    expectedCount: 18,
    exactKeyBalance: false,
    items: (ws.roadSigns || []).map((sign) => ({
      id: sign.id,
      prompt: sign.quiz ? sign.quiz.prompt : '',
      choices: sign.quiz ? sign.quiz.choices : [],
      answerIndex: sign.quiz ? (sign.quiz.answerIndex ?? sign.quiz.answer) : -1,
      rationale: sign.quiz ? (sign.quiz.explanation || sign.quiz.rationale || '') : '',
      choiceRationales: sign.quiz ? sign.quiz.choiceRationales : undefined,
      audioClipId: `bmv-${sign.id}`,
      sourceFile: 'dev-tools/pae-study/workforce_specials.json',
    })),
  });
  banks.push({
    id: 'clinical-math',
    group: 'pae-exclusive',
    label: 'PAE Maine CNA Clinical Math',
    sourceFile: 'dev-tools/pae-study/workforce_specials.json',
    expectedCount: 18,
    exactKeyBalance: false,
    items: (ws.clinicalMath || []).map((cm) => ({
      id: cm.id,
      prompt: cm.scenario ? `${cm.scenario} ${cm.prompt}` : cm.prompt,
      choices: cm.choices,
      answerIndex: cm.answerIndex ?? cm.answer,
      rationale: cm.rationale || cm.explanation || (Array.isArray(cm.workedSteps) ? cm.workedSteps.join(' ') : ''),
      choiceRationales: cm.choiceRationales,
      audioClipId: `cna-math-${cm.id}`,
      sourceFile: 'dev-tools/pae-study/workforce_specials.json',
    })),
  });

  // 5. CASAS STEPS/GOALS Practice (Form A 20 + Form B 20 = 40 MCQs)
  const csg = readJson(root, 'dev-tools/pae-study/casas_steps_goals_practice.json');
  const csgItems = [
    ...((csg.forms && csg.forms.formA && csg.forms.formA.items) || []),
    ...((csg.forms && csg.forms.formB && csg.forms.formB.items) || []),
  ];
  banks.push({
    id: 'casas-practice',
    group: 'pae-exclusive',
    label: 'PAE CASAS STEPS/GOALS Practice',
    sourceFile: 'dev-tools/pae-study/casas_steps_goals_practice.json',
    expectedCount: 40,
    exactKeyBalance: false,
    items: csgItems.map((it) => ({
      id: it.id,
      prompt: it.prompt,
      choices: it.choices,
      answerIndex: it.answerIndex,
      rationale: it.rationale || it.explanation || '',
      choiceRationales: it.choiceRationales,
      audioClipId: `casas-prac-${it.id}`,
      sourceFile: 'dev-tools/pae-study/casas_steps_goals_practice.json',
    })),
  });

  // 6. CASAS Authentic Documents (12 docs x 3 questions = 36 MCQs)
  const cad = readJson(root, 'dev-tools/pae-study/casas_authentic_docs.json');
  const cadItems = [];
  for (const doc of cad.documents || []) {
    for (const q of doc.questions || []) {
      cadItems.push({
        id: q.id,
        prompt: q.prompt,
        choices: q.choices,
        answerIndex: q.answerIndex ?? q.answer,
        rationale: q.explanation || q.rationale || '',
        choiceRationales: q.choiceRationales,
        audioClipId: `casas-doc-q-${q.id}`,
        sourceFile: 'dev-tools/pae-study/casas_authentic_docs.json',
      });
    }
  }
  banks.push({
    id: 'casas-docs',
    group: 'pae-exclusive',
    label: 'PAE CASAS Authentic Documents',
    sourceFile: 'dev-tools/pae-study/casas_authentic_docs.json',
    expectedCount: 36,
    exactKeyBalance: false,
    items: cadItems,
  });

  // 7. Pre/Post Diagnostic (Form A 15 + Form B 15 = 30 MCQs)
  const dt = readJson(root, 'dev-tools/pae-study/diagnostic_and_tvm.json');
  const dtItems = [
    ...((dt.diagnostic && dt.diagnostic.formA) || []),
    ...((dt.diagnostic && dt.diagnostic.formB) || []),
  ];
  banks.push({
    id: 'diagnostic',
    group: 'pae-exclusive',
    label: 'PAE Pre/Post Diagnostic',
    sourceFile: 'dev-tools/pae-study/diagnostic_and_tvm.json',
    expectedCount: 30,
    exactKeyBalance: false,
    items: dtItems.map((it) => ({
      id: it.id,
      prompt: it.prompt,
      choices: it.choices,
      answerIndex: it.answerIndex,
      rationale: it.explanation || it.rationale || '',
      choiceRationales: it.choiceRationales,
      audioClipId: `diag-${it.id}`,
      sourceFile: 'dev-tools/pae-study/diagnostic_and_tvm.json',
    })),
  });

  // 8. LESLLA Survival Numeracy (5 categories x 5 = 25 MCQs)
  const prelit = readJson(root, 'dev-tools/pae-study/preliterate_phonics.json');
  const numeracyItems = Array.isArray(prelit.survivalNumeracy) ? prelit.survivalNumeracy : [];
  banks.push({
    id: 'leslla-numeracy',
    group: 'pae-exclusive',
    label: 'PAE LESLLA Survival Numeracy',
    sourceFile: 'dev-tools/pae-study/preliterate_phonics.json',
    expectedCount: 25,
    exactKeyBalance: false,
    items: numeracyItems.map((it) => ({
      id: it.id,
      prompt: it.prompt,
      choices: it.choices,
      answerIndex: it.answerIndex,
      rationale: it.rationale || it.explanation || '',
      choiceRationales: it.choiceRationales,
      audioClipId: `leslla-num-${it.id}`,
      sourceFile: 'dev-tools/pae-study/preliterate_phonics.json',
    })),
  });

  // 9. Domain Mini-Lessons Guided Checks (6 tracks x 5 domains = 30 MCQs)
  const domainLessons = readJson(root, 'dev-tools/pae-study/domain_mini_lessons.json');
  const lessonItems = Array.isArray(domainLessons.lessons) ? domainLessons.lessons : [];
  banks.push({
    id: 'domain-mini-lessons',
    group: 'pae-exclusive',
    label: 'PAE Domain Mini-Lesson Guided Checks',
    sourceFile: 'dev-tools/pae-study/domain_mini_lessons.json',
    expectedCount: 30,
    exactKeyBalance: false,
    items: lessonItems.map((lesson) => ({
      id: lesson.id,
      prompt: lesson.guidedCheck ? lesson.guidedCheck.prompt : '',
      choices: lesson.guidedCheck ? lesson.guidedCheck.choices : [],
      answerIndex: lesson.guidedCheck ? lesson.guidedCheck.answerIndex : -1,
      rationale: lesson.guidedCheck ? (lesson.guidedCheck.rationale || lesson.guidedCheck.explanation || '') : '',
      choiceRationales: lesson.guidedCheck ? lesson.guidedCheck.choiceRationales : undefined,
      audioClipId: lesson.id,
      sourceFile: 'dev-tools/pae-study/domain_mini_lessons.json',
    })),
  });

  // 10. ESOL Workplace Grammar Cloze (5 categories x 5 = 25 MCQs)
  const esolPg = readJson(root, 'dev-tools/pae-study/esol_pronunciation_grammar.json');
  const grammarItems = Array.isArray(esolPg.grammarCloze) ? esolPg.grammarCloze : [];
  banks.push({
    id: 'esol-grammar-cloze',
    group: 'pae-exclusive',
    label: 'PAE ESOL Workplace Grammar Cloze',
    sourceFile: 'dev-tools/pae-study/esol_pronunciation_grammar.json',
    expectedCount: 25,
    exactKeyBalance: false,
    items: grammarItems.map((it) => ({
      id: it.id,
      prompt: it.prompt,
      choices: it.choices,
      answerIndex: it.answerIndex,
      rationale: it.rationale || it.explanation || '',
      choiceRationales: it.choiceRationales,
      audioClipId: `esol-${it.id}`,
      sourceFile: 'dev-tools/pae-study/esol_pronunciation_grammar.json',
    })),
  });

  // 11. Leveled Read-Along Portland Stories (12 stories x 2 = 24 MCQs)
  const readAlong = readJson(root, 'dev-tools/pae-study/read_along_stories.json');
  const readAlongItems = [];
  for (const story of readAlong.stories || []) {
    for (const q of story.questions || []) {
      readAlongItems.push({
        id: q.id,
        prompt: q.prompt,
        choices: q.choices,
        answerIndex: q.answerIndex,
        rationale: q.rationale || q.explanation || '',
        choiceRationales: q.choiceRationales,
        audioClipId: story.id,
        sourceFile: 'dev-tools/pae-study/read_along_stories.json',
      });
    }
  }
  banks.push({
    id: 'read-along-stories',
    group: 'pae-exclusive',
    label: 'PAE Leveled Read-Along Portland Stories',
    sourceFile: 'dev-tools/pae-study/read_along_stories.json',
    expectedCount: 24,
    exactKeyBalance: false,
    items: readAlongItems,
  });

  // 12. CASAS Listening STEPS (6 EFL levels x 4 = 24 MCQs)
  const casasListening = readJson(root, 'dev-tools/pae-study/casas_listening_steps.json');
  const casasListeningItems = Array.isArray(casasListening.items) ? casasListening.items : [];
  banks.push({
    id: 'casas-listening-steps',
    group: 'pae-exclusive',
    label: 'PAE CASAS Listening STEPS',
    sourceFile: 'dev-tools/pae-study/casas_listening_steps.json',
    expectedCount: 24,
    exactKeyBalance: false,
    items: casasListeningItems.map((it) => ({
      id: it.id,
      prompt: it.prompt,
      choices: it.choices,
      answerIndex: it.answerIndex,
      rationale: it.rationale || it.explanation || '',
      choiceRationales: it.choiceRationales,
      audioClipId: it.id,
      sourceFile: 'dev-tools/pae-study/casas_listening_steps.json',
    })),
  });

  // 13. HiSET Science & Social Studies Chart/Experiment Lab (12 labs x 2 = 24 MCQs)
  const hisetLab = readJson(root, 'dev-tools/pae-study/hiset_science_social_lab.json');
  const hisetLabItems = [];
  for (const lab of hisetLab.labs || []) {
    for (const q of lab.questions || []) {
      hisetLabItems.push({
        id: q.id,
        prompt: q.prompt,
        choices: q.choices,
        answerIndex: q.answerIndex,
        rationale: q.rationale || q.explanation || '',
        choiceRationales: q.choiceRationales,
        audioClipId: lab.id,
        sourceFile: 'dev-tools/pae-study/hiset_science_social_lab.json',
      });
    }
  }
  banks.push({
    id: 'hiset-science-social-lab',
    group: 'pae-exclusive',
    label: 'PAE HiSET Science & Social Lab',
    sourceFile: 'dev-tools/pae-study/hiset_science_social_lab.json',
    expectedCount: 24,
    exactKeyBalance: false,
    items: hisetLabItems,
  });

  return banks;
}

function hasQuotedEcho(feedbackText, choiceText, keyText) {
  const keyCanon = canonical(keyText);
  const choiceCanon = canonical(choiceText);
  const matches = [...String(feedbackText || '').matchAll(/["“]([^"”]{20,})["”]/g)];
  for (const m of matches) {
    const innerCanon = canonical(m[1]);
    if (!innerCanon) continue;
    if (
      (choiceCanon.length >= 25 && innerCanon === choiceCanon) ||
      (keyCanon.length >= 25 && innerCanon === keyCanon) ||
      (keyCanon.length >= 25 && innerCanon.includes(keyCanon.slice(0, 32)))
    ) {
      return true;
    }
  }
  return false;
}

function checkAudioStemParity(root, banks) {
  const errors = [];
  const manifestPath = path.join(root, 'pae_bridge_audio', 'manifest.json');
  const buildPath = path.join(root, 'dev-tools', 'pae-study', 'bridge', 'build.cjs');

  const manifest = fs.existsSync(manifestPath) ? JSON.parse(fs.readFileSync(manifestPath, 'utf8')) : null;
  const manifestClips = (manifest && manifest.clips) || {};

  let desiredMap = new Map();
  let desiredCount = 0;
  if (fs.existsSync(buildPath)) {
    // Clear cached modules so audit reflects latest JSON edits on disk.
    try {
      const bridgeBuild = require(buildPath);
      const content = typeof bridgeBuild.loadBridgeContent === 'function' ? bridgeBuild.loadBridgeContent() : undefined;
      const desired = typeof bridgeBuild.desiredBridgeClips === 'function' ? bridgeBuild.desiredBridgeClips(content) : [];
      desiredCount = desired.length;
      for (const row of desired) {
        if (row && row.id) desiredMap.set(row.id, row);
      }
    } catch (err) {
      errors.push({
        code: 'bridge_catalog_load_error',
        detail: `Failed to compute desiredBridgeClips(): ${err && err.message ? err.message : String(err)}`,
      });
    }
  }

  // 1. Check every MCQ item's audioClipId exists in desiredBridgeClips()
  let mcqClipsMapped = 0;
  let manifestMatched = 0;
  let manifestPending = 0;
  const driftedClips = [];

  for (const bank of banks) {
    for (const item of bank.items) {
      const clipId = item.audioClipId;
      const liveClip = desiredMap.get(clipId);
      if (!liveClip) {
        errors.push({
          code: 'missing_audio_clip_id',
          bank: bank.id,
          itemId: item.id,
          clipId,
          detail: `MCQ ${bank.id}/${item.id} expected audio clip "${clipId}" not found in desiredBridgeClips()`,
        });
        continue;
      }
      mcqClipsMapped += 1;

      const recorded = manifestClips[clipId];
      if (recorded) {
        if (String(recorded.text || '').trim() !== String(liveClip.text || '').trim()) {
          driftedClips.push({
            bank: bank.id,
            itemId: item.id,
            clipId,
            manifestText: String(recorded.text || '').slice(0, 140),
            liveText: String(liveClip.text || '').slice(0, 140),
          });
          errors.push({
            code: 'audio_stem_drift',
            bank: bank.id,
            itemId: item.id,
            clipId,
            detail: `Audio stem drift for ${clipId}: live text differs from pae_bridge_audio/manifest.json`,
          });
        } else {
          manifestMatched += 1;
        }
      } else {
        manifestPending += 1;
      }
    }
  }

  // 2. Also scan ALL existing clips in pae_bridge_audio/manifest.json for any removed ID or text drift
  let globalManifestDrift = 0;
  for (const [clipId, recorded] of Object.entries(manifestClips)) {
    const liveClip = desiredMap.get(clipId);
    if (!liveClip) {
      globalManifestDrift += 1;
      errors.push({
        code: 'manifest_clip_removed',
        clipId,
        detail: `Existing manifest clip "${clipId}" disappeared from desiredBridgeClips()`,
      });
    } else if (String(recorded.text || '').trim() !== String(liveClip.text || '').trim()) {
      // Avoid double-reporting MCQ clips already pushed above
      if (!driftedClips.some((d) => d.clipId === clipId)) {
        globalManifestDrift += 1;
        errors.push({
          code: 'audio_stem_drift',
          clipId,
          detail: `Audio stem drift for existing manifest clip "${clipId}"`,
        });
      }
    }
  }

  return {
    manifestClipCount: Object.keys(manifestClips).length,
    desiredClipCount: desiredCount,
    mcqClipsMapped,
    manifestMatched,
    manifestPending,
    driftedClipCount: driftedClips.length + globalManifestDrift,
    driftedClips,
    errors,
  };
}

function auditBank(bank) {
  const errors = [];
  const warnings = [];
  const itemFindings = [];
  const seenIds = new Set();

  if (bank.items.length !== bank.expectedCount) {
    errors.push({
      code: 'unexpected_item_count',
      detail: `Expected ${bank.expectedCount} items in ${bank.id}, found ${bank.items.length}`,
    });
  }

  const keyDist = [0, 0, 0, 0];
  let longestStrictCount = 0;
  let longestTieCredit = 0;
  let shortestStrictCount = 0;
  let sumCorrectLen = 0;
  let sumWrongMeanLen = 0;
  let validLenItems = 0;

  let threeAbsCorrect = 0;
  let threeAbsWrong = 0;
  let extremeAbsCorrect = 0;
  let extremeAbsWrong = 0;
  let asymmetricExtremeItems = 0;
  let severeLenClueItems = 0;
  let shortRationaleItems = 0;

  let paddedEndCount = 0;
  let chainedPaddingCount = 0;
  let missingChoiceRationales = 0;
  let badChoiceRationales = 0;

  for (const item of bank.items) {
    const itemErrors = [];
    const itemWarnings = [];

    if (!item.id || typeof item.id !== 'string') {
      itemErrors.push({ code: 'missing_id', detail: 'Missing string item id' });
    } else if (seenIds.has(item.id)) {
      itemErrors.push({ code: 'duplicate_id', detail: `Duplicate item id: ${item.id}` });
    } else {
      seenIds.add(item.id);
    }

    const promptClean = raw(item.prompt);
    if (!promptClean) {
      itemErrors.push({ code: 'missing_prompt', detail: 'Empty prompt' });
    }
    if (!raw(item.rationale)) {
      itemErrors.push({ code: 'missing_rationale', detail: 'Empty main rationale/explanation' });
    }

    const choices = Array.isArray(item.choices) ? item.choices.map((c) => raw(c)) : [];
    const validKey = Number.isInteger(item.answerIndex) && item.answerIndex >= 0 && item.answerIndex < 4;
    if (choices.length !== 4 || choices.some((c) => !c)) {
      itemErrors.push({ code: 'invalid_choices', detail: `Expected 4 non-empty choices, got ${choices.length}` });
    } else if (new Set(choices.map((c) => c.toLowerCase())).size !== 4) {
      itemErrors.push({ code: 'duplicate_choices', detail: 'Duplicate choice text within item' });
    }
    if (!validKey || !choices[item.answerIndex]) {
      itemErrors.push({ code: 'invalid_answer_index', detail: `Invalid answerIndex: ${item.answerIndex}` });
    } else if (choices.length !== 4) {
      keyDist[item.answerIndex] += 1;
    }

    if (choices.length === 4 && validKey) {
      keyDist[item.answerIndex] += 1;

      // Length metrics
      const lens = choices.map((c) => c.length);
      const maxL = Math.max(...lens);
      const minL = Math.min(...lens);
      const ansL = lens[item.answerIndex];
      const maxTieCount = lens.filter((l) => l === maxL).length;
      const minTieCount = lens.filter((l) => l === minL).length;
      if (ansL === maxL && maxTieCount === 1) longestStrictCount += 1;
      if (ansL === maxL) longestTieCredit += 1 / maxTieCount;
      if (ansL === minL && minTieCount === 1) shortestStrictCount += 1;

      const wrongMean = lens.reduce((s, l, i) => s + (i === item.answerIndex ? 0 : l), 0) / 3;
      if (wrongMean > 0) {
        sumCorrectLen += ansL;
        sumWrongMeanLen += wrongMean;
        validLenItems += 1;
      }

      // Filler padding checks (exact test_prep_no_padded_choices rules)
      choices.forEach((choice, idx) => {
        if (CHAINED_PADDING_RE.test(choice)) {
          chainedPaddingCount += 1;
          itemErrors.push({
            code: 'chained_filler_padding',
            detail: `Choice [${idx}] chains filler phrases: "${choice.slice(-70)}"`,
          });
        }
        if (idx !== item.answerIndex && PADDED_END_RE.test(choice)) {
          paddedEndCount += 1;
          itemErrors.push({
            code: 'padded_wrong_choice',
            detail: `Wrong choice [${idx}] ends with unpunctuated filler phrase: "${choice.slice(-70)}"`,
          });
        }
      });

      // Absolutist word tracking
      let extremeWrongInItem = 0;
      const extremeKey = EXTREME_ABS_RE.test(choices[item.answerIndex]);
      choices.forEach((choice, idx) => {
        const hasThree = THREE_ABS_RE.test(choice);
        const hasExtreme = EXTREME_ABS_RE.test(choice);
        if (idx === item.answerIndex) {
          if (hasThree) threeAbsCorrect += 1;
          if (hasExtreme) extremeAbsCorrect += 1;
        } else {
          if (hasThree) threeAbsWrong += 1;
          if (hasExtreme) {
            extremeAbsWrong += 1;
            extremeWrongInItem += 1;
          }
        }
      });
      if (extremeWrongInItem >= 2 && !extremeKey) {
        asymmetricExtremeItems += 1;
        itemWarnings.push({
          code: 'asymmetric_extreme_distractors',
          detail: `${extremeWrongInItem} distractors contain absolutist/extreme wording while keyed choice does not`,
        });
      }

      // Feedback quality & choiceRationales hygiene
      const cr = item.choiceRationales;
      if (!Array.isArray(cr) || cr.length !== 4) {
        missingChoiceRationales += 1;
        itemErrors.push({
          code: 'missing_choice_rationales',
          detail: `Expected 4-element choiceRationales array, got ${Array.isArray(cr) ? cr.length : typeof cr}`,
        });
      } else {
        const cleanCr = cr.map((entry) => raw(entry));
        if (new Set(cleanCr.map((s) => canonical(s))).size !== 4) {
          badChoiceRationales += 1;
          itemErrors.push({
            code: 'duplicate_choice_rationales',
            detail: 'All 4 choiceRationales must be distinct',
          });
        }
        let itemHasShortCr = false;
        cleanCr.forEach((fb, idx) => {
          const wCount = wordCount(fb);
          if (fb.length < THRESHOLDS.minChoiceRationaleChars || wCount < THRESHOLDS.minChoiceRationaleWords) {
            badChoiceRationales += 1;
            itemErrors.push({
              code: 'choice_rationale_too_short',
              detail: `choiceRationales[${idx}] too brief (${fb.length} chars, ${wCount} words; min ${THRESHOLDS.minChoiceRationaleChars} chars / ${THRESHOLDS.minChoiceRationaleWords} words)`,
            });
          }
          if (SCAFFOLDING_RE.test(fb)) {
            badChoiceRationales += 1;
            itemErrors.push({
              code: 'choice_rationale_scaffolding',
              detail: `choiceRationales[${idx}] contains boilerplate scaffolding phrase`,
            });
          }
          if (idx !== item.answerIndex) {
            if (fb.length < 100 || wCount < 16) itemHasShortCr = true;
            if (hasQuotedEcho(fb, choices[idx], choices[item.answerIndex])) {
              badChoiceRationales += 1;
              itemErrors.push({
                code: 'choice_rationale_quoted_echo',
                detail: `choiceRationales[${idx}] contains quoted verbatim choice/key echo`,
              });
            }
          }
        });
        if (itemHasShortCr) shortRationaleItems += 1;

        // Run existing non_eppp_warning_checks.cjs core checks
        const coreCodes = warningCodes({
          prompt: promptClean,
          choices,
          answerIndex: item.answerIndex,
          choiceRationales: cleanCr,
          difficulty: item.difficulty,
        });
        if (coreCodes.includes('incorrect-option-choice-restatement')) {
          badChoiceRationales += 1;
          itemErrors.push({
            code: 'incorrect_option_choice_restatement',
            detail: 'Wrong-choice rationale opens by restating the choice verbatim',
          });
        }
        if (coreCodes.includes('incorrect-option-full-key-echo')) {
          badChoiceRationales += 1;
          itemErrors.push({
            code: 'incorrect_option_full_key_echo',
            detail: 'Wrong-choice rationale echoes the full keyed choice verbatim',
          });
        }
        if (coreCodes.includes('severe-answer-length-clue')) {
          severeLenClueItems += 1;
          itemWarnings.push({
            code: 'severe_answer_length_clue',
            detail: 'Keyed answer is >=20 chars and >=1.75x longer than the longest distractor',
          });
        }
      }
    }

    if (itemErrors.length > 0 || itemWarnings.length > 0) {
      itemFindings.push({
        bank: bank.id,
        id: item.id,
        errors: itemErrors,
        warnings: itemWarnings,
      });
    }
  }

  // Bank-level statistical gates
  const n = bank.items.length || 1;
  const ideal = n / 4;
  const maxKeyAllowedDev = bank.exactKeyBalance ? 0 : Math.max(1, Math.ceil(n * 0.08));
  const maxKeyDev = Math.max(...keyDist.map((c) => Math.abs(c - ideal)));
  const minKeyCount = Math.min(...keyDist);
  const maxKeyPct = (Math.max(...keyDist) / n) * 100;
  if (maxKeyDev > maxKeyAllowedDev || minKeyCount === 0 || maxKeyPct > 35.0) {
    errors.push({
      code: 'imbalanced_answer_keys',
      detail: `Answer key distribution ${JSON.stringify(keyDist)} exceeds allowed balance (ideal ~${ideal.toFixed(1)}, max dev ${maxKeyDev.toFixed(1)} > ${maxKeyAllowedDev})`,
    });
  }

  const longestStrictPct = Number(((longestStrictCount / n) * 100).toFixed(1));
  const longestTieSplitPct = Number(((longestTieCredit / n) * 100).toFixed(1));
  const shortestStrictPct = Number(((shortestStrictCount / n) * 100).toFixed(1));
  const meanLenRatio = validLenItems > 0 ? Number((sumCorrectLen / sumWrongMeanLen).toFixed(3)) : null;

  if (longestStrictPct > THRESHOLDS.maxLongestStrictPct) {
    errors.push({
      code: 'longest_choice_bias',
      detail: `Longest choice is correct in ${longestStrictPct}% of items (must be <= ${THRESHOLDS.maxLongestStrictPct}%)`,
    });
  }
  if (shortestStrictPct > THRESHOLDS.maxShortestStrictPct) {
    errors.push({
      code: 'shortest_choice_bias',
      detail: `Shortest choice is correct in ${shortestStrictPct}% of items (must be <= ${THRESHOLDS.maxShortestStrictPct}%)`,
    });
  }
  if (meanLenRatio != null && (meanLenRatio < THRESHOLDS.minMeanLenRatio || meanLenRatio > THRESHOLDS.maxMeanLenRatio)) {
    errors.push({
      code: 'mean_length_ratio_out_of_bounds',
      detail: `Mean correct/distractor length ratio is ${meanLenRatio}x (must be within [${THRESHOLDS.minMeanLenRatio}x, ${THRESHOLDS.maxMeanLenRatio}x])`,
    });
  }

  const severeLenCluePct = Number(((severeLenClueItems / n) * 100).toFixed(1));
  if (severeLenCluePct > THRESHOLDS.maxSevereLenCluePct) {
    errors.push({
      code: 'excessive_severe_length_clues',
      detail: `${severeLenClueItems}/${n} (${severeLenCluePct}%) items have severe answer-length clues (limit ${THRESHOLDS.maxSevereLenCluePct}%)`,
    });
  }

  const threeAbsWrongRate = Number((threeAbsWrong / (n * 3)).toFixed(4));
  const threeAbsCorrectRate = Number((threeAbsCorrect / n).toFixed(4));
  const threeAbsRateGap = Number((threeAbsWrongRate - threeAbsCorrectRate).toFixed(4));
  const asymmetricExtremePct = Number(((asymmetricExtremeItems / n) * 100).toFixed(1));

  if (
    (threeAbsWrongRate > THRESHOLDS.maxThreeAbsWrongRate && threeAbsRateGap > THRESHOLDS.maxThreeAbsRateGap) ||
    asymmetricExtremePct > THRESHOLDS.maxAsymmetricExtremePct
  ) {
    errors.push({
      code: 'skewed_absolutist_distractors',
      detail: `Absolutist distractors skewed: always/never/only wrong=${(threeAbsWrongRate * 100).toFixed(1)}% vs correct=${(threeAbsCorrectRate * 100).toFixed(1)}%, asymmetric extreme items=${asymmetricExtremeItems}/${n} (${asymmetricExtremePct}%)`,
    });
  } else if (
    (threeAbsWrongRate > THRESHOLDS.warnThreeAbsWrongRate && threeAbsRateGap > THRESHOLDS.warnThreeAbsRateGap) ||
    asymmetricExtremePct > THRESHOLDS.warnAsymmetricExtremePct
  ) {
    warnings.push({
      code: 'elevated_absolutist_distractors',
      detail: `Elevated absolutist distractors: always/never/only wrong=${(threeAbsWrongRate * 100).toFixed(1)}% vs correct=${(threeAbsCorrectRate * 100).toFixed(1)}%, asymmetric extreme items=${asymmetricExtremeItems}/${n} (${asymmetricExtremePct}%)`,
    });
  }

  const itemErrorCount = itemFindings.reduce((s, f) => s + f.errors.length, 0);
  const itemWarningCount = itemFindings.reduce((s, f) => s + f.warnings.length, 0);

  return {
    id: bank.id,
    group: bank.group,
    label: bank.label,
    sourceFile: bank.sourceFile,
    itemCount: bank.items.length,
    expectedCount: bank.expectedCount,
    ok: errors.length === 0 && itemErrorCount === 0,
    metrics: {
      keyDistribution: keyDist,
      longestStrictPct,
      longestTieSplitPct,
      shortestStrictPct,
      meanLenRatio,
      severeLenClueItems,
      paddedEndCount,
      chainedPaddingCount,
      threeAbsCorrect,
      threeAbsWrong,
      threeAbsCorrectRate,
      threeAbsWrongRate,
      extremeAbsCorrect,
      extremeAbsWrong,
      asymmetricExtremeItems,
      asymmetricExtremePct,
      missingChoiceRationales,
      badChoiceRationales,
      shortRationaleItems,
    },
    bankErrors: errors,
    bankWarnings: warnings,
    itemErrorCount,
    itemWarningCount,
    itemFindings,
  };
}

function auditAllMcqs({ root = DEFAULT_ROOT, bankFilter = null } = {}) {
  const startedAt = Date.now();
  const allBanks = loadAllMcqBanks(root);
  const selectedBanks = bankFilter ? allBanks.filter((b) => b.id === bankFilter) : allBanks;
  if (bankFilter && selectedBanks.length === 0) {
    throw new Error(`Unknown --bank "${bankFilter}". Valid IDs: ${allBanks.map((b) => b.id).join(', ')}`);
  }

  const bankResults = selectedBanks.map((b) => auditBank(b));
  const audioParity = checkAudioStemParity(root, selectedBanks);

  const totalMcqs = selectedBanks.reduce((s, b) => s + b.items.length, 0);
  const sharedMcqs = selectedBanks.filter((b) => b.group === 'shared-hub').reduce((s, b) => s + b.items.length, 0);
  const paeExclusiveMcqs = selectedBanks.filter((b) => b.group === 'pae-exclusive').reduce((s, b) => s + b.items.length, 0);

  const globalErrors = [];
  if (!bankFilter) {
    if (totalMcqs !== THRESHOLDS.expectedTotalMcqs) {
      globalErrors.push({ code: 'unexpected_total_mcqs', detail: `Expected ${THRESHOLDS.expectedTotalMcqs} total MCQs, found ${totalMcqs}` });
    }
    if (sharedMcqs !== THRESHOLDS.expectedSharedMcqs) {
      globalErrors.push({ code: 'unexpected_shared_mcqs', detail: `Expected ${THRESHOLDS.expectedSharedMcqs} shared Hub MCQs, found ${sharedMcqs}` });
    }
    if (paeExclusiveMcqs !== THRESHOLDS.expectedPaeExclusiveMcqs) {
      globalErrors.push({ code: 'unexpected_pae_exclusive_mcqs', detail: `Expected ${THRESHOLDS.expectedPaeExclusiveMcqs} PAE-exclusive MCQs, found ${paeExclusiveMcqs}` });
    }
  }

  const totalBankErrors = bankResults.reduce((s, r) => s + r.bankErrors.length, 0);
  const totalItemErrors = bankResults.reduce((s, r) => s + r.itemErrorCount, 0);
  const totalWarnings = bankResults.reduce((s, r) => s + r.bankWarnings.length + r.itemWarningCount, 0);
  const totalErrors = globalErrors.length + totalBankErrors + totalItemErrors + audioParity.errors.length;

  return {
    format: 'pae-mcq-quality-audit-v1',
    generatedAt: new Date().toISOString(),
    bankFilter: bankFilter || null,
    elapsedMs: Date.now() - startedAt,
    ok: totalErrors === 0,
    thresholds: THRESHOLDS,
    summary: {
      banksAudited: bankResults.length,
      banksPassed: bankResults.filter((r) => r.ok).length,
      totalMcqs,
      sharedMcqs,
      paeExclusiveMcqs,
      totalErrors,
      globalErrors: globalErrors.length,
      bankErrors: totalBankErrors,
      itemErrors: totalItemErrors,
      audioParityErrors: audioParity.errors.length,
      totalWarnings,
    },
    globalErrors,
    audioParity,
    banks: bankResults,
  };
}

function assertSafeReportPath(reportPath) {
  const normalized = path.resolve(reportPath).replace(/\\/g, '/').toLowerCase();
  if (/(?:^|\/)output\/pae-waitlist-bridge\/site(?:\/|$)/i.test(normalized) || /(?:^|\/)site\/[^/]*audit/i.test(normalized)) {
    throw new Error(`Refusing to write MCQ audit report inside deployable site/ directory: ${reportPath}`);
  }
}

function parseCliArgs(argv) {
  const opts = {
    root: DEFAULT_ROOT,
    bankFilter: null,
    reportJson: null,
    strictWarnings: false,
    json: false,
    help: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') opts.help = true;
    else if (arg === '--json') opts.json = true;
    else if (arg === '--strict-warnings') opts.strictWarnings = true;
    else if (arg.startsWith('--root=')) opts.root = path.resolve(arg.slice('--root='.length));
    else if (arg.startsWith('--bank=')) opts.bankFilter = arg.slice('--bank='.length).trim();
    else if (arg.startsWith('--report-json=')) opts.reportJson = path.resolve(arg.slice('--report-json='.length));
    else if (arg === '--bank' && argv[i + 1]) { opts.bankFilter = argv[i + 1].trim(); i += 1; }
    else if (arg === '--report-json' && argv[i + 1]) { opts.reportJson = path.resolve(argv[i + 1]); i += 1; }
    else throw new Error(`Unknown CLI argument: ${arg}`);
  }
  return opts;
}

function formatHelp() {
  return [
    'Usage: node dev-tools/audit_pae_mcq_quality.cjs [options]',
    '',
    'Options:',
    '  --bank=<id>           Audit a single bank ID (hiset, casas, uscis, cna, cdl, acc,',
    '                        esol-workforce, timed-cna, timed-cdl, road-signs, clinical-math,',
    '                        casas-practice, casas-docs, diagnostic, leslla-numeracy,',
    '                        domain-mini-lessons, esol-grammar-cloze, read-along-stories,',
    '                        casas-listening-steps, hiset-science-social-lab)',
    '  --report-json=<path>  Write full JSON audit report to <path> (never inside site/)',
    '  --strict-warnings     Exit non-zero on warnings as well as hard errors',
    '  --json                Emit compact summary JSON to stdout',
    '  --root=<dir>          Alternate workspace root (default: repo root)',
    '  --help                Show this help text',
  ].join('\n');
}

function formatHumanSummary(result) {
  const s = result.summary;
  const lines = [
    `PAE MCQ Quality Audit (${s.totalMcqs} MCQs: ${s.sharedMcqs} shared Hub + ${s.paeExclusiveMcqs} PAE-exclusive; ${result.elapsedMs}ms)`,
    `  Banks: ${s.banksPassed}/${s.banksAudited} passed · ${s.totalErrors} total errors (${s.bankErrors} bank, ${s.itemErrors} item, ${s.audioParityErrors} audio-parity) · ${s.totalWarnings} warnings`,
    `  Audio parity: ${result.audioParity.mcqClipsMapped}/${s.totalMcqs} MCQ clip IDs mapped · ${result.audioParity.manifestMatched} matched manifest (${result.audioParity.manifestPending} pending manifest rebuild) · ${result.audioParity.driftedClipCount} stem drifts`,
    '  Bank summary (bank | n | A/B/C/D | long% | ratio | abs W/C | asym% | missCR/badCR | status):',
  ];

  for (const b of result.banks) {
    const m = b.metrics;
    const status = b.ok ? 'PASS' : `FAIL (${b.bankErrors.length}b/${b.itemErrorCount}i)`;
    lines.push(
      `    ${b.id.padEnd(15)} | ${String(b.itemCount).padStart(3)} | ${JSON.stringify(m.keyDistribution).padEnd(15)} | ${String(m.longestStrictPct.toFixed(1) + '%').padStart(5)} | ${String(m.meanLenRatio != null ? m.meanLenRatio.toFixed(2) + 'x' : 'n/a').padStart(5)} | ${String(m.threeAbsWrong + '/' + m.threeAbsCorrect).padStart(6)} | ${String(m.asymmetricExtremePct.toFixed(1) + '%').padStart(5)} | ${String(m.missingChoiceRationales + '/' + m.badChoiceRationales).padStart(6)} | ${status}`
    );
  }

  if (result.globalErrors.length > 0) {
    lines.push(`  Global errors (${result.globalErrors.length}):`);
    for (const e of result.globalErrors) lines.push(`    [ERROR] ${e.code}: ${e.detail}`);
  }
  if (result.audioParity.errors.length > 0) {
    lines.push(`  Audio stem/ID parity errors (${result.audioParity.errors.length}):`);
    for (const e of result.audioParity.errors.slice(0, 20)) lines.push(`    [ERROR] ${e.code}: ${e.detail}`);
  }
  for (const b of result.banks) {
    if (b.bankErrors.length > 0) {
      for (const e of b.bankErrors) lines.push(`    [ERROR] ${b.id}: ${e.code} — ${e.detail}`);
    }
    const itemsWithErr = b.itemFindings.filter((f) => f.errors.length > 0);
    if (itemsWithErr.length > 0) {
      for (const f of itemsWithErr.slice(0, 8)) {
        lines.push(`    [ERROR] ${b.id}/${f.id}: ${f.errors.map((e) => e.code + ': ' + e.detail).join('; ')}`);
      }
      if (itemsWithErr.length > 8) {
        lines.push(`    ... and ${itemsWithErr.length - 8} more failing items in ${b.id}`);
      }
    }
  }
  return lines.join('\n');
}

function runCli(argv = process.argv.slice(2)) {
  const opts = parseCliArgs(argv);
  if (opts.help) {
    console.log(formatHelp());
    return { exitCode: 0, ok: true };
  }
  if (opts.reportJson) {
    assertSafeReportPath(opts.reportJson);
  }

  const result = auditAllMcqs({ root: opts.root, bankFilter: opts.bankFilter });
  if (opts.reportJson) {
    fs.mkdirSync(path.dirname(opts.reportJson), { recursive: true });
    fs.writeFileSync(opts.reportJson, JSON.stringify(result, null, 2) + '\n', 'utf8');
  }

  const ok = result.ok && (!opts.strictWarnings || result.summary.totalWarnings === 0);
  if (opts.json) {
    const compact = {
      ok,
      format: result.format,
      elapsedMs: result.elapsedMs,
      summary: result.summary,
      audioParity: {
        ...result.audioParity,
        errors: result.audioParity.errors.slice(0, 50),
      },
      banks: result.banks.map((b) => ({
        id: b.id,
        group: b.group,
        itemCount: b.itemCount,
        ok: b.ok,
        metrics: b.metrics,
        bankErrors: b.bankErrors,
        bankWarnings: b.bankWarnings,
        itemErrorCount: b.itemErrorCount,
        itemWarningCount: b.itemWarningCount,
      })),
      reportJson: opts.reportJson || null,
    };
    console.log(JSON.stringify(compact, null, 2));
  } else {
    console.log(formatHumanSummary(result));
    if (opts.reportJson) {
      console.log(`  Report written: ${opts.reportJson}`);
    }
  }

  return { exitCode: ok ? 0 : 1, ok, result };
}

if (require.main === module) {
  try {
    const res = runCli();
    process.exitCode = res.exitCode;
  } catch (err) {
    console.error(`audit_pae_mcq_quality error: ${err && err.message ? err.message : err}`);
    process.exitCode = 2;
  }
}

module.exports = {
  THRESHOLDS,
  SHARED_PACK_SPECS,
  PADDING_FRAGMENTS,
  loadAllMcqBanks,
  auditBank,
  checkAudioStemParity,
  auditAllMcqs,
  assertSafeReportPath,
  parseCliArgs,
  formatHumanSummary,
  runCli,
};
