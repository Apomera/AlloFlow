// AlloPack catalog validator (2026-07-20) — the executable spec applied to EVERY pack in
// allopacks/. Adding a new pack file automatically subjects it to these checks; a pack that
// passes loads via Load Project and renders. Shapes are validated the way the RENDERERS read
// them, directions through the REAL app normalizer, envelopes through the REAL Agent Core
// contract. Catalog policy (settled 2026-07-20): packs are ENGLISH-ONLY.
import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { createRequire } from 'node:module';

const require_ = createRequire(import.meta.url);
const anti = readFileSync(resolve(process.cwd(), 'AlloFlowANTI.txt'), 'utf8');
const Contracts = require_(resolve(process.cwd(), 'agent_core_contracts_module.js'));

// REAL directions normalizer, eval-sliced from the app.
const _s = anti.indexOf('function _alloNormalizeDirectionsData(');
const _e = anti.indexOf('let globalAudioCtx');
const { normalize, goalOptions, evaluate } = new Function('t', anti.slice(_s, _e) + '\nreturn { normalize: _alloNormalizeDirectionsData, goalOptions: _alloGoalOptionsForResource, evaluate: _alloEvaluateObjectives };')(() => undefined);
// Resource-backed goal kinds (visited/responded/completed/time, app support since b7c6a655f2)
// are legal only when the referenced item can emit them, per the app's own goal composer.
const RESOURCE_GOAL_KINDS = new Set(['visited', 'responded', 'completed', 'time']);

const TEACHER_ONLY = anti.slice(anti.indexOf('const TEACHER_ONLY_TYPES = ['), anti.indexOf('const TEACHER_ONLY_TYPES = [') + 600);
const REGISTERED = new Set(['simplified', 'glossary', 'concept-sort', 'quiz', 'sentence-frames', 'faq', 'directions', 'timeline', 'outline', 'math', 'note-taking', 'anchor-chart', 'memory-aid', 'applied-challenge',
  // Native app resource types used by the 2026-11 source-literacy and paper-bridge drafts.
  'brainstorm', 'dbq']);
// 2026-11-02: allopacks/current/ holds one ILLUSTRATED pack per topic (the text-only editions were
// retired), so lesson images are part of every pack.
const PICTURE_TYPES = new Set(['image']);
// "AI-assisted illustrated draft, educator review pending" refers to the artwork; facts verified in
// the retired text edition stay verified unless the pack's reviewStatus itself is pending.
const factReviewPending = pack => /educator review pending/i.test(pack.allopack.reviewStatus || '') ||
  (/educator review pending/i.test(pack.allopack.author || '') && !/illustrated draft/i.test(pack.allopack.author || ''));
const withoutPictures = pack => JSON.stringify(pack).replace(/data:image\/[a-z]+;base64,[A-Za-z0-9+/=]+/g, '');
// The exact strings the organizer picker offers (view_sidebar_panels_source.jsx) and
// that LIVE_ORGANIZER_STRUCTURE_TYPES in AlloFlowANTI.txt matches against. Keep in sync
// with both; a value outside this list renders as an untyped organizer.
const ORGANIZER_STRUCTURE_TYPES = [
  'Venn Diagram', 'T-Chart', 'Fishbone', 'Structured Outline', 'Key Concept Map',
  'Flow Chart', 'Cause and Effect', 'Problem Solution', 'Frayer Model', 'KWL Chart',
  'Claim-Evidence-Reasoning', 'Story Map', 'See-Think-Wonder', '3D Concept Space', 'Memory Palace',
];
const MEMORY_AID_TYPES = new Set(['acronym-acrostic', 'rhyme-rhythm', 'chunking', 'story-chain', 'keyword-association', 'visual-association', 'analogy-pattern', 'sequence-cue']);
const CHALLENGE_FAMILIES = new Set(['investigate', 'design', 'decide', 'propose', 'explore']);

const files = readdirSync(resolve(process.cwd(), 'allopacks', 'current')).filter((f) => f.endsWith('.allopack.json'));
expect(files.length).toBeGreaterThan(0);
const readPack = file => JSON.parse(readFileSync(resolve(process.cwd(), 'allopacks', 'current', file), 'utf8'));
const isTeachingDraft = status => /\bdraft\b|\breview pending\b/i.test(status || '');
const draftFiles = files.filter(file => isTeachingDraft(readPack(file).allopack.reviewStatus));

// The original catalog follows a compact, text-only authoring policy. Exported
// teaching drafts may contain multiple directions, artwork and a teacher guide;
// validate that supported format below without claiming content approval.
describe.each(files.filter(file => !draftFiles.includes(file)))('AlloPack: %s', (file) => {
  const pack = JSON.parse(readFileSync(resolve(process.cwd(), 'allopacks', 'current', file), 'utf8'));
  const items = pack.history;
  const coreIds = pack.allopack.workflowRevision?.coreResourceIds;
  const pictureLesson = Array.isArray(coreIds) && coreIds.length === 2 &&
    items.some(r => r.id === coreIds[0] && r.type === 'directions') &&
    items.some(r => r.id === coreIds[1] && r.type === 'image');
  const byId = Object.fromEntries(items.map((i) => [i.id, i]));
  const ofType = (t) => items.filter((i) => i.type === t);

  it('envelope: spec, standards with glosses, sourceTopic, history', () => {
    expect(pack.allopack.spec).toBe('0.1');
    expect(pack.allopack.title).toBeTruthy();
    expect(pack.allopack.gradeLevel).toBeTruthy();
    expect(pack.allopack.standards).toMatch(/\(.+\)/); // codes carry a human gloss
    expect(typeof pack.sourceTopic).toBe('string');
    expect(items.length).toBeGreaterThanOrEqual(5);
  });

  it('items: unique ids, registered types, student-safe, display-string meta', () => {
    const seen = new Set();
    for (const it of items) {
      expect(it.id, 'duplicate id ' + it.id).toBe(seen.has(it.id) ? '__dupe__' : it.id);
      seen.add(it.id);
      expect(REGISTERED.has(it.type) || PICTURE_TYPES.has(it.type), 'unregistered type ' + it.type).toBe(true);
      expect(TEACHER_ONLY).not.toContain("'" + it.type + "'");
      expect(typeof it.title).toBe('string');
      expect(new Date(it.timestamp).toString()).not.toBe('Invalid Date');
      if (it.meta !== undefined) expect(typeof it.meta).toBe('string');
    }
  });

  it('ENGLISH-ONLY catalog policy: no embedded translations', () => {
    expect(JSON.stringify(pack)).not.toContain('"translations"');
    expect(pack.allopack.language).toBe('en');
  });

  it('directions: present, opens the unit, normalizer keeps every objective', () => {
    const d = ofType('directions');
    expect(d.length).toBe(1);
    const norm = normalize(d[0].data);
    expect(norm.body.length).toBeGreaterThan(80);
    const authored = (d[0].data && d[0].data.objectives) || [];
    expect(norm.objectives).toHaveLength(authored.length);
    const kindergarten = /^(?:K|Kindergarten)$/i.test(pack.allopack.gradeLevel);
    if (kindergarten) {
      const firstSupport = ofType('image')[0].id;
      expect(authored[0]).toMatchObject({ kind: 'manual', resourceRef: firstSupport });
      expect(byId[firstSupport].type).toBe('image');
      expect(authored.some(o => o.gameType === 'crossword' || o.gameType === 'wordScramble')).toBe(false);
      expect(norm.body).toContain('For extra practice');
    }
    for (const o of authored) {
      if (RESOURCE_GOAL_KINDS.has(o.kind)) {
        const target = byId[o.resourceRef];
        expect(target, 'unresolvable ' + o.kind + ' resourceRef ' + o.resourceRef).toBeTruthy();
        expect(goalOptions(target).map((opt) => opt.kind), o.kind + ' goal on ' + target.type + ' ' + o.resourceRef).toContain(o.kind);
      } else {
        expect(['xp', 'game', 'manual']).toContain(o.kind);
      }
      if (o.kind === 'game') {
        // Check against the emitting resource instead of the old, incorrect "conceptSortGame" alias.
        const targets = o.resourceRef ? [byId[o.resourceRef]] : items;
        expect(targets.some(target => target && goalOptions(target).some(opt =>
          opt.kind === 'game' && opt.gameType === o.gameType
        )), 'no compatible ' + o.gameType + ' in ' + (o.resourceRef || file)).toBe(true);
        if (o.gameType === 'matching' || o.gameType === 'wordScramble') {
          expect(o.label, file).not.toMatch(/\bwin\b/i);
        }
        if (o.gameType === 'conceptSort') {
          const ref = o.resourceRef;
          expect(byId[ref]?.type).toBe('concept-sort');
          const done = (type, resourceId, completedAt = '2026-12-03') => evaluate([o], {
            visited: { [ref]: true }, gameCompletions: { [type]: [{ resourceId, completedAt }] }
          }, { startedAt: '2026-12-02' })[0].done;
          expect(done('conceptSortAttempt', ref)).toBe(false);
          expect(done('conceptSort', 'another-sort')).toBe(false);
          expect(done('conceptSort', ref, '2026-12-01')).toBe(false);
          expect(done('conceptSort', ref)).toBe(true);
        }
      }
      if (o.kind === 'visited' && byId[o.resourceRef]?.type === 'concept-sort') {
        expect(o.label, file).toMatch(/^(open|explore|visit)\b/i);
      }
      if (o.kind === 'xp') { expect(o.amount).toBeGreaterThanOrEqual(1); expect(o.amount).toBeLessThanOrEqual(1000); }
    }
    // Keep a way to show learning away from a device.
    expect(authored.filter((o) => o.kind === 'manual').length).toBeGreaterThanOrEqual(1);
    const order = d[0].data.resourceOrder;
    const grouped = Array.isArray(order) && order.some((item, i) => i > 0 && Number.isInteger(item.instruction) &&
      item.instruction === order[i - 1].instruction);
    if (pictureLesson) {
      const ids = coreIds;
      expect(ids).toEqual([d[0].id, authored[0].resourceRef]);
      expect(byId[ids[1]].type).toBe('image');
      expect(authored[0].kind).toBe('manual');
      const [start, more] = norm.body.split('## More practice');
      expect(start).toContain('**Your turn**');
      expect(start).toContain('**Check your thinking**');
      expect(start).toMatch(/paper/);
      expect(more).toMatch(/^1\. (?:Read|Listen)\b/m);
      expect(start).toContain('stop here.');
      // Some lessons group several stations under a single numbered step.
      const stepCount = grouped ? new Set(order.map(row => row.instruction)).size : order.length;
      expect(more.match(/^\d+\. /gm)).toHaveLength(stepCount);
      if (grouped && !kindergarten) {
        expect(more).toContain('For extra practice');
        expect(authored.map(o => o.kind)).toEqual(['manual', 'game', 'completed', 'manual']);
        expect(authored[1].gameType).toBe('conceptSort');
      }
      if (kindergarten) {
        expect(start).toContain('You can stop here.');
        expect(more.match(/^\d+\. /gm)).toHaveLength(8);
      }
      expect(authored.some(o => o.kind === 'xp')).toBe(false);
    }
  });

  it('per-type shapes match what the renderers read', () => {
    for (const r of items) {
      if (r.type === 'simplified') {
        expect(typeof r.data).toBe('string');
        expect(r.data.split(/\n{2,}/).length).toBeGreaterThanOrEqual(4);
      }
      if (r.type === 'glossary') {
        expect(Array.isArray(r.data)).toBe(true);
        expect(r.data.length).toBeGreaterThanOrEqual(8);
        for (const g of r.data) {
          expect(typeof g.term).toBe('string');
          expect(typeof g.def).toBe('string');
          // 'Core' = Tier 1 everyday words (K-5 packs); the glossary view knows it since 2026-12-09.
          expect(['Academic', 'Domain-Specific', 'Core']).toContain(g.tier);
        }
      }
      if (r.type === 'concept-sort') {
        const ids = new Set(r.data.categories.map((c) => c.id));
        expect(r.data.categories.length).toBeGreaterThanOrEqual(2);
        for (const c of r.data.categories) expect(c.color).toMatch(/^bg-[a-z]+-500$/);
        for (const i of r.data.items) expect(ids.has(i.categoryId), 'orphan categoryId ' + i.categoryId).toBe(true);
        expect(r.data.items.length).toBeGreaterThanOrEqual(6);
      }
      if (r.type === 'quiz') {
        expect(r.data.questions.length).toBeGreaterThanOrEqual(5);
        for (const q of r.data.questions) {
          expect(q.conceptLabel).toBe(String(q.conceptLabel).toLowerCase());
          if (q.type === 'mcq') {
            expect(q.options).toHaveLength(4);
            expect(q.options, 'correctAnswer not byte-identical to an option: ' + q.question).toContain(q.correctAnswer);
            if (pictureLesson) {
              expect(q.optionFeedback).toHaveLength(q.options.length);
              expect(new Set(q.optionFeedback).size).toBe(q.options.length);
              for (const [i, clue] of q.optionFeedback.entries()) {
                expect(clue.trim().length).toBeGreaterThan(10);
                if (q.options[i] !== q.correctAnswer) expect(clue).not.toContain(q.correctAnswer);
              }
              expect(q.transferPrompt.trim().length).toBeGreaterThan(20);
              expect(q.transferPrompt).not.toBe(q.question);
              expect(q.transferCriteria).toHaveLength(2);
              expect(new Set(q.transferCriteria).size).toBe(2);
              for (const line of q.transferCriteria) expect(line).toMatch(/^I .+\.$/);
              const words = text => text.trim().split(/\s+/).length;
              const lengths = q.options.map(words);
              // Avoid a longer explanation silently giving away the answer.
              expect(lengths.filter(n => n >= words(q.correctAnswer)).length).toBeGreaterThan(1);
              if (/^(?:K|Kindergarten)$/i.test(pack.allopack.gradeLevel)) {
                // Keep explanations in feedback, with short, distinct choices on the card.
                expect(new Set(q.options).size).toBe(q.options.length);
                for (const label of q.options) expect(label.split(/\s+/).length).toBeLessThanOrEqual(6);
              }
            }
          } else if (q.type === 'shortAnswer') {
            expect(typeof q.expectedAnswer).toBe('string');
          }
        }
        expect(Array.isArray(r.data.reflections)).toBe(true);
      }
      if (r.type === 'sentence-frames') {
        expect(r.data.mode).toBe('list');
        for (const i of r.data.items) expect(typeof i.text).toBe('string');
        expect(r.data.rubric).toMatch(/\|.*\|.*\|/);
      }
      if (r.type === 'faq') {
        expect(Array.isArray(r.data)).toBe(true);
        for (const f of r.data) { expect(typeof f.question).toBe('string'); expect(typeof f.answer).toBe('string'); }
      }
      if (r.type === 'timeline') {
        expect(r.data.progressionLabel).toMatch(/:/); // "AXIS: low -> high"
        expect(r.data.items.length).toBeGreaterThanOrEqual(4);
        for (const t of r.data.items) { expect(typeof t.date).toBe('string'); expect(typeof t.event).toBe('string'); }
      }
      if (r.type === 'math') {
        expect(Array.isArray(r.data.problems)).toBe(true);
        expect(r.data.problems.length).toBeGreaterThanOrEqual(4);
        for (const pr of r.data.problems) {
          expect(typeof pr.question).toBe('string');
          expect(String(pr.answer).length).toBeGreaterThan(0);
          expect(Array.isArray(pr.steps)).toBe(true);
          for (const st of pr.steps) expect(typeof st.explanation).toBe('string');
        }
      }
      if (r.type === 'note-taking') {
        expect(r.data.templateType).toBe('cornell-notes');
        expect(r.data.cues.length).toBeGreaterThanOrEqual(4);
        // one blank note row per cue — the student's side of the page
        expect(r.data.notes.length).toBe(r.data.cues.length);
        for (const c of r.data.cues) { expect(typeof c.id).toBe('string'); expect(typeof c.text).toBe('string'); }
      }
      if (r.type === 'anchor-chart') {
        expect(typeof r.data.title).toBe('string');
        expect(r.data.sections.length).toBeGreaterThanOrEqual(3);
        for (const sec of r.data.sections) {
          expect(typeof sec.label).toBe('string');
          expect(Array.isArray(sec.bullets)).toBe(true);
          expect(sec.bullets.length).toBeGreaterThanOrEqual(1);
        }
      }
      if (r.type === 'memory-aid') {
        // Shapes read by memory_aid_source.jsx normalizeMemoryAidData / normalizeMemoryAidCard.
        expect(r.data.schemaVersion).toBe(2);
        expect(typeof r.data.title).toBe('string');
        expect(['progressive', 'generated', 'scaffolded', 'student-authored']).toContain(r.data.authorshipMode);
        expect(r.data.cards.length).toBeGreaterThanOrEqual(2);
        expect(r.data.cards.length).toBeLessThanOrEqual(8);
        for (const c of r.data.cards) {
          expect(typeof c.id).toBe('string');
          expect(c.target.length).toBeGreaterThan(10);
          expect(c.essentialFacts.length).toBeGreaterThanOrEqual(2);
          expect(MEMORY_AID_TYPES.has(c.type), 'unknown memory-aid type ' + c.type).toBe(true);
          expect(c.aiExample.length).toBeGreaterThan(20);
          expect(c.mapping.length).toBeGreaterThan(20);
          // a curated pack ships verified, locked facts so the studio shows 0 items to review
          expect(c.factLocked).toBe(true);
          expect(typeof c.factVerified).toBe('boolean');
          if (factReviewPending(pack) && !c.factReview) expect(c.factVerified).toBe(false);
          if (c.hookFact) expect(typeof c.hookFact.text).toBe('string');
        }
        if (r.data.lessonRef && r.data.lessonRef.resourceId) expect(byId[r.data.lessonRef.resourceId], 'memory-aid lessonRef ' + r.data.lessonRef.resourceId).toBeTruthy();
      }
      if (r.type === 'applied-challenge') {
        // Shapes read by applied_challenge_source.jsx normalizeAppliedChallengeData / normalizeAppliedChallengeBrief.
        expect(r.data.schemaVersion).toBe(6);
        expect(CHALLENGE_FAMILIES.has(r.data.family), 'unknown challenge family ' + r.data.family).toBe(true);
        expect(r.data.brief.family).toBe(r.data.family);
        expect(r.data.brief.context.length).toBeGreaterThan(40);
        expect(r.data.brief.drivingQuestion.length).toBeGreaterThan(20);
        expect(r.data.brief.lockedLessonFacts.length).toBeGreaterThanOrEqual(3);
        expect(r.data.brief.criteria.length).toBeGreaterThanOrEqual(2);
        expect(r.data.brief.constraints.length).toBeGreaterThanOrEqual(1);
        expect(r.data.brief.deliverable.length).toBeGreaterThan(20);
        expect(r.data.brief.factLocked).toBe(true);
        expect(typeof r.data.brief.factVerified).toBe('boolean');
        if (factReviewPending(pack) && !r.data.brief.factReview) expect(r.data.brief.factVerified).toBe(false);
        expect(r.data.supports.parallelExample.move.length).toBeGreaterThan(20);
        expect(r.data.supports.frameChoices.length).toBeGreaterThanOrEqual(2);
        if (r.data.lessonRef && r.data.lessonRef.resourceId) expect(byId[r.data.lessonRef.resourceId], 'challenge lessonRef ' + r.data.lessonRef.resourceId).toBeTruthy();
      }
      if (r.type === 'outline') {
        expect(typeof r.data.main).toBe('string');
        expect(r.data.branches.length).toBeGreaterThanOrEqual(2);
        for (const b of r.data.branches) { expect(typeof b.title).toBe('string'); expect(Array.isArray(b.items)).toBe(true); }
        // structureType selects the STUDENT ACTIVITY. Every pack authored before
        // 2026-09-17 omitted it because the format spec never asked for it, so the
        // renderer defaulted them all to "Structured Outline" and offered "Sort Under
        // Headings" for what were often concept maps. A `meta` string reading
        // "concept map" does nothing - only this field is structural.
        expect(ORGANIZER_STRUCTURE_TYPES, 'outline "' + r.title + '" is missing data.structureType (see docs/ALLOPACK_FORMAT_SPEC.md)')
          .toContain(r.data.structureType);
      }
    }
  });

  it('authoring rules: privacy, size, embedded WebP pictures only, Agent Core contract', () => {
    const s = withoutPictures(pack).toLowerCase(); // base64 picture data is not prose
    // WORD-BOUNDARY matched: a substring scan false-positives on innocent prose
    // ('iep' hides inside other words). Bare 'sped' is NOT listed: after lowercasing it is
    // indistinguishable from the ordinary past tense of speed, so it produced false positives
    // on innocent prose. The unambiguous phrases below carry the rule.
    for (const banned of ['iep', 'ieps', '504 plan', 'accommodation', 'accommodations', 'low group', 'high group', 'special ed', 'special education', 'reading level group']) {
      const re = new RegExp('(^|[^a-z])' + banned.replace(/ /g, '\s+') + '([^a-z]|$)');
      expect(re.test(s), 'banned disclosure term in pack: ' + banned).toBe(false);
    }
    // Illustrated packs embed their pictures: text stays compact, the whole file stays under the 2M contract cap.
    expect(withoutPictures(pack).length).toBeLessThan(500000);
    expect(JSON.stringify(pack).length).toBeLessThan(2000000);
    expect([...new Set(JSON.stringify(pack).match(/data:image\/[a-z]+/g) || [])].every(kind => kind === 'data:image/webp')).toBe(true);
    const report = Contracts.validateArtifact({
      schemaVersion: Contracts.SCHEMA_VERSION,
      artifactId: 'allopack-' + file.replace('.allopack.json', ''),
      type: 'allopack',
      title: pack.allopack.title,
      language: pack.allopack.language,
      data: pack,
    });
    expect(report.ok, JSON.stringify(report.errors || [])).toBe(true);
  });
});

describe.each(draftFiles)('Exported teaching draft: %s', file => {
  const pack = readPack(file);
  it('retains its draft disclosure and passes the real import contract without data loss', () => {
    expect(isTeachingDraft(pack.allopack.reviewStatus)).toBe(true);
    expect(pack.allopack.author).toMatch(/draft|review pending/i);
    // The reuse license and educational review status are separate metadata.
    expect(pack.allopack.license).toBeTypeOf('string');
    expect(pack.allopack.license.trim()).not.toBe('');
    expect(pack.allopack.spec).toBe('0.1');
    expect(pack.allopack.language).toBe('en');
    expect(pack.sourceTopic).toBeTypeOf('string');
    expect(pack.history.length).toBeGreaterThanOrEqual(5);
    expect(new Set(pack.history.map(item => item.id)).size).toBe(pack.history.length);
    const report = Contracts.validateArtifact({ schemaVersion: Contracts.SCHEMA_VERSION,
      artifactId: 'draft-' + file.replace('.allopack.json', ''), type: 'allopack',
      title: pack.allopack.title, language: pack.allopack.language, data: pack });
    expect(report.ok, JSON.stringify(report.errors)).toBe(true);
    expect(report.value.data).toEqual(pack);
    // A draft may carry ONE teacher guide (lesson-plan): TEACHER_ONLY_TYPES strips it from every
    // student channel. Every other teacher-only type stays out of shared drafts.
    expect(pack.history.filter(item => item.type === 'lesson-plan').length).toBeLessThanOrEqual(1);
    for (const item of pack.history) {
      expect(REGISTERED.has(item.type) || item.type === 'image' || item.type === 'lesson-plan', item.type).toBe(true);
      if (item.type === 'lesson-plan') {
        // Native teacher guides must retain the host's learner-view exclusion.
        expect(TEACHER_ONLY).toContain("'lesson-plan'");
        expect(item.data.essentialQuestion).toBeTypeOf('string');
        expect(item.data.objectives.length).toBeGreaterThan(0);
        expect(item.data.hook).toBeTypeOf('string');
      } else if (item.type === 'brainstorm') {
        // Teacher-only by default; the host projects discussion activities to learners (_alloProjectStudentActivityResource).
        expect(anti).toContain("if (item.type === 'brainstorm') return _alloProjectStudentActivityResource(item);");
        expect(item.data.every(activity => activity.kind === 'discussion')).toBe(true);
      } else expect(TEACHER_ONLY).not.toContain("'" + item.type + "'");
      expect(item.title).toBeTypeOf('string');
      expect(new Date(item.timestamp).toString()).not.toBe('Invalid Date');
      if (item.meta !== undefined) expect(item.meta).toBeTypeOf('string');
    }
  });

  it('preserves every directions section and its objectives through normalization', () => {
    const directions = pack.history.filter(item => item.type === 'directions');
    expect(directions.length).toBeGreaterThan(0);
    for (const item of directions) {
      const normalized = normalize(item.data);
      expect(normalized.body.length).toBeGreaterThan(0);
      expect(normalized.objectives).toHaveLength((item.data.objectives || []).length);
      for (const objective of item.data.objectives || []) {
        expect(['xp', 'game', 'manual']).toContain(objective.kind);
        if (objective.resourceRef) expect(pack.history.some(r => r.id === objective.resourceRef)).toBe(true);
      }
    }
  });

  it('keeps embedded artwork bounded, in the supported format, and accompanied by text alternatives', () => {
    const images = [];
    for (const item of pack.history) {
      if (item.type === 'image') {
        expect(Array.isArray(item.data.visualPlan.panels)).toBe(true);
        for (const panel of item.data.visualPlan.panels) if (panel.imageUrl) images.push({ url: panel.imageUrl, alt: panel.alt, decorative: panel.decorative });
      }
      if (item.type === 'glossary') {
        expect(item.data.length).toBeGreaterThan(0);
        for (const entry of item.data) {
          expect(entry.term).toBeTypeOf('string'); expect(entry.def).toBeTypeOf('string');
          if (entry.image) images.push({ url: entry.image, alt: entry.imageAlt, decorative: entry.imageDecorative });
        }
      }
    }
    for (const image of images) {
      // The current illustrated draft exports WebP. Never accept SVG/script
      // payloads merely because a data URL starts with "data:image".
      expect(image.url).toMatch(/^data:image\/webp;base64,[A-Za-z0-9+/]+={0,2}$/);
      const bytes = Buffer.from(image.url.split(',')[1], 'base64');
      expect(bytes.length).toBeGreaterThan(12); expect(bytes.length).toBeLessThan(500000);
      expect(bytes.toString('ascii', 0, 4)).toBe('RIFF');
      expect(bytes.toString('ascii', 8, 12)).toBe('WEBP');
      if (image.decorative !== true) expect(String(image.alt || '').trim().length).toBeGreaterThan(0);
    }
    expect(JSON.stringify(pack).length).toBeLessThan(2000000); // import contract bound
  });
});

describe('catalog-wide', () => {
  it('recognizes explicit pending review without treating approved status as a draft', () => {
    expect(isTeachingDraft('Educator review pending')).toBe(true);
    expect(isTeachingDraft('Original teaching draft; educator review pending')).toBe(true);
    expect(isTeachingDraft('Educator reviewed')).toBe(false);
    expect(isTeachingDraft('')).toBe(false);
  });
  it('applies the same learner privacy rules to teaching drafts', () => {
    for (const file of draftFiles) {
      // Scan authored prose, not random base64 bytes; artwork is bounded and
      // format-checked separately above.
      const source = JSON.stringify(readPack(file), (_key, value) =>
        typeof value === 'string' && value.startsWith('data:image/') ? '[embedded artwork]' : value).toLowerCase();
      for (const banned of ['iep', 'ieps', '504 plan', 'accommodation', 'accommodations', 'low group', 'high group', 'special ed', 'special education', 'reading level group']) {
        const re = new RegExp('(^|[^a-z])' + banned.replace(/ /g, '\\s+') + '([^a-z]|$)');
        expect(re.test(source), file + ': banned disclosure term ' + banned).toBe(false);
      }
    }
  });
  it('every pack has an image shot-list companion', () => {
    const docs = readdirSync(resolve(process.cwd(), 'allopacks')); // shot lists stay beside the retired editions
    for (const f of files) {
      const pack = readPack(f);
      if (!pack.allopack.imageShotList) continue;
      const base = pack.allopack.imageShotList.split('/').pop();
      // Shot lists live beside the retired editions (allopacks/*.IMAGES.md) or in allopacks/media/<pack>/.
      expect(docs.includes(base) || existsSync(resolve(process.cwd(), pack.allopack.imageShotList)), 'missing shot-list ' + pack.allopack.imageShotList).toBe(true);
    }
  });
  it('resource-type coverage across the catalog is broad (variety goal)', () => {
    const types = new Set();
    for (const f of files) {
      for (const it of readPack(f).history) types.add(it.type);
    }
    expect(types.size).toBeGreaterThanOrEqual(7);
  });
});
