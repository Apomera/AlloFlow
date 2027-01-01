#!/usr/bin/env node
/**
 * Cultural Broker & Native Translator Sign-Off Evaluator & Promoter.
 *
 * Evaluates one or more exported `*_signoff.json` files produced by
 * `allopacks/cultural_traditions/preview.html` (Review & Redline Mode)
 * against AlloFlow's dual-role governance protocol:
 *   1. Both a Cultural Broker AND a Native Speaker / Translator must sign off
 *      (either two separate sign-off records or one verified dual-role record).
 *   2. Every one of the 5 rubric criteria (orthography, translit, cultural,
 *      visuals, ncss) must be marked `pass` with zero `edit` or missing items.
 *   3. Every pack-specific verificationChecklist item must be checked off.
 *   4. All 4 native integrity gates (schema, media, answers, concept-sort)
 *      must pass before writing.
 *
 * Default mode is dry-run (`--dry-run` or omitted `--apply`) so no pack is
 * mutated without explicit authorization.
 */
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const REQUIRED_RUBRIC = ['orthography', 'translit', 'cultural', 'visuals', 'ncss'];

function classifyRole(roleStr) {
  const r = String(roleStr || '').toLowerCase();
  const hasBroker = /broker|both|elder|rabbi|clergy|community/i.test(r);
  const hasTranslator = /translator|both|native|linguist/i.test(r);
  return { hasBroker, hasTranslator };
}

function evaluateSignoffs(pack, signoffPayloads) {
  const reasons = [];
  const list = Array.isArray(signoffPayloads) ? signoffPayloads : [signoffPayloads];
  const validRecords = list.filter(s => s && typeof s === 'object' && s.review && typeof s.review === 'object');
  if (!validRecords.length) {
    return { approved: false, reasons: ['No valid sign-off review objects supplied.'], summary: null };
  }

  let hasBroker = false;
  let hasTranslator = false;
  const reviewers = [];
  const checklistCount = Array.isArray(pack?.allopack?.reviewGate?.verificationChecklist)
    ? pack.allopack.reviewGate.verificationChecklist.length
    : 0;
  const mergedChecklist = {};
  const mergedRubric = {};
  const openRedlines = [];

  for (const entry of validRecords) {
    const rev = entry.review;
    const name = String(rev.reviewerName || '').trim();
    const role = String(rev.reviewerRole || '').trim();
    if (!name) {
      reasons.push('A sign-off record is missing reviewerName.');
      continue;
    }
    const cls = classifyRole(role);
    if (cls.hasBroker) hasBroker = true;
    if (cls.hasTranslator) hasTranslator = true;
    reviewers.push({ name, role, exportedAt: entry.exportedAt || new Date().toISOString() });

    Object.entries(rev.checklist || {}).forEach(([k, v]) => {
      if (v) mergedChecklist[k] = true;
    });
    Object.entries(rev.rubric || {}).forEach(([k, v]) => {
      if (v === 'edit') mergedRubric[k] = 'edit';
      else if (v === 'pass' && mergedRubric[k] !== 'edit') mergedRubric[k] = 'pass';
    });
    Object.entries(rev.cardNotes || {}).forEach(([idx, note]) => {
      if (String(note || '').trim()) openRedlines.push(`Card #${Number(idx) + 1}: ${String(note).trim()}`);
    });
  }

  if (!hasBroker) reasons.push('Missing Cultural Broker sign-off.');
  if (!hasTranslator) reasons.push('Missing Native Speaker / Translator sign-off.');

  for (const crit of REQUIRED_RUBRIC) {
    const val = mergedRubric[crit];
    if (val === 'edit') reasons.push(`Rubric criterion "${crit}" is flagged Needs Edit — resolve redlines before promoting.`);
    else if (val !== 'pass') reasons.push(`Rubric criterion "${crit}" has not been marked Pass.`);
  }

  for (let i = 0; i < checklistCount; i++) {
    if (!mergedChecklist[String(i)]) {
      reasons.push(`Pack verification checklist item #${i + 1} is not checked off.`);
    }
  }

  return {
    approved: reasons.length === 0,
    reasons,
    summary: {
      reviewers,
      rubric: mergedRubric,
      checklistComplete: `${Object.keys(mergedChecklist).length}/${checklistCount}`,
      redlineNoteCount: openRedlines.length,
      openRedlines
    }
  };
}

function promotePackInMemory(pack, signoffPayloads) {
  const evalRes = evaluateSignoffs(pack, signoffPayloads);
  if (!evalRes.approved) {
    return { ok: false, evaluation: evalRes, pack: null };
  }
  const cloned = JSON.parse(JSON.stringify(pack));
  const now = new Date().toISOString();
  cloned.allopack = cloned.allopack || {};
  cloned.allopack.reviewStatus = 'community-reviewed';
  cloned.allopack.reviewGate = Object.assign({}, cloned.allopack.reviewGate || {}, {
    status: 'community-reviewed',
    label: 'Community & Native Translator Reviewed',
    reviewedAt: now,
    reviewers: evalRes.summary.reviewers
  });
  cloned.allopack.updatedAt = now;
  return { ok: true, evaluation: evalRes, pack: cloned };
}

if (require.main === module) {
  const args = process.argv.slice(2);
  const apply = args.includes('--apply');
  const positional = args.filter(a => a !== '--apply' && a !== '--dry-run');
  if (positional.length < 2) {
    console.error('Usage: node dev-tools/apply_cultural_review_signoff.cjs <pack.allopack.json> <signoff1.json> [signoff2.json ...] [--apply]');
    process.exit(2);
  }
  const packPath = path.resolve(positional[0]);
  const signoffPaths = positional.slice(1).map(p => path.resolve(p));
  const pack = JSON.parse(fs.readFileSync(packPath, 'utf8'));
  const signoffs = signoffPaths.map(p => JSON.parse(fs.readFileSync(p, 'utf8')));
  const res = promotePackInMemory(pack, signoffs);
  if (!res.ok) {
    console.error('✗ Promotion blocked — review gate requirements not met:');
    for (const r of res.evaluation.reasons) console.error('  -', r);
    process.exit(1);
  }

  // Run all 4 native validation gates before writing
  const service = require(path.join(ROOT, 'agent_core_resource_pack_module.js'));
  const media = require(path.join(ROOT, 'agent_core_pack_media_module.js'));
  const ans = require(path.join(ROOT, 'dev-tools/lib/allopack_answer_integrity.cjs'));
  const { checkPackConceptSortImages } = require(path.join(ROOT, 'dev-tools/check_concept_sort_image_integrity.cjs'));

  const vPack = service.validatePack(res.pack, { profile: 'native' });
  const vMedia = media.validatePackMedia(res.pack, { profile: 'native' });
  const vAns = ans.validateAnswers(res.pack);
  const ansErrs = Array.isArray(vAns) ? vAns : (vAns?.errors || []);
  const vSort = checkPackConceptSortImages(res.pack, path.basename(packPath));
  if (!vPack.ok || !vMedia.ok || ansErrs.length || !vSort.ok) {
    console.error('✗ Validation failed:', { vPack: vPack.errors, vMedia: vMedia.errors, ansErrs, vSort: vSort.errors });
    process.exit(1);
  }

  if (apply) {
    fs.writeFileSync(packPath, JSON.stringify(res.pack, null, 2) + '\n', 'utf8');
    console.log(`✓ Promoted ${path.basename(packPath)} to community-reviewed (${res.evaluation.summary.reviewers.map(r => r.name).join(', ')}).`);
  } else {
    console.log(`✓ Dry-run PASSED for ${path.basename(packPath)} (${res.evaluation.summary.reviewers.map(r => r.name).join(', ')}). Re-run with --apply to write.`);
  }
}

module.exports = { evaluateSignoffs, promotePackInMemory, REQUIRED_RUBRIC };
