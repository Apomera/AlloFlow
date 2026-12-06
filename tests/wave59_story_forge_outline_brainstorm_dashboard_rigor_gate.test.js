import { describe, it, expect, vi, afterEach } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const require2 = createRequire(import.meta.url);
const MODULES_DIR = resolve(process.cwd(), 'desktop/web-app/node_modules');
const React = require2(resolve(MODULES_DIR, 'react'));
const { createRoot } = require2(resolve(MODULES_DIR, 'react-dom/client'));
const act = React.act;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const ROOT = resolve(process.cwd());

function ensureLoaded(globalCheck, relPath) {
  if (!globalCheck()) {
    const code = readFileSync(resolve(ROOT, relPath), 'utf8');
    new Function(code)();
  }
}

describe('Wave 59 — Story Forge, Outline, Brainstorm, Teacher Dashboard, Solo Engine, Research Hub & Test Prep Rigor Gate', () => {
  let host = null;
  let root = null;

  afterEach(() => {
    if (root) act(() => root.unmount());
    if (host && host.parentNode) host.remove();
    root = null;
    host = null;
    try { localStorage.clear(); } catch (_) {}
  });

  it('Story Forge removes 25% Grammar & Mechanics penalty, enforces Pass-0 + anti-inflation caps, and deduplicates awardXP', () => {
    const src = readFileSync(resolve(ROOT, 'story_forge_source.jsx'), 'utf8');
    expect(src).not.toContain('| Grammar & Mechanics |');
    expect(src).toContain('| Narrative Craft & Clarity |');
    expect(src).toContain('0% penalty for spelling, punctuation, capitalization, or grammar mechanics');
    expect(src).toContain('awardedKeys.includes(dedupKey)');

    window.React = React;
    window.AlloIcons = new Proxy({}, { get: () => () => null });
    window.AlloLanguageContext = React.createContext({ t: (k) => k });
    ensureLoaded(() => window.AlloModules?.StoryForgeRigor, 'story_forge_module.js');
    const { assessStoryForgeDraftRigor, applyStoryForgeAntiInflationCaps } = window.AlloModules.StoryForgeRigor;

    // 1. Pass-0 catches minimal / non-effort drafts
    expect(assessStoryForgeDraftRigor('idk', [], []).isNonEffort).toBe(true);
    expect(assessStoryForgeDraftRigor('aaaaaaaaaaaa', [], []).isNonEffort).toBe(true);
    expect(assessStoryForgeDraftRigor('This is too short.', [], []).isNonEffort).toBe(true);

    // 2. Missing required vocabulary + brief draft caps inflated AI scores deterministically
    const briefDraft = 'Maya walked across the garden and saw bright green leaves shining under the warm afternoon sun today.';
    const briefAudit = assessStoryForgeDraftRigor(briefDraft, [{ term: 'chlorophyll' }, { term: 'stomata' }], []);
    expect(briefAudit.isNonEffort).toBe(false);
    expect(briefAudit.vocabUsedCount).toBe(0);
    const cappedBrief = applyStoryForgeAntiInflationCaps({
      scores: [
        { criteria: 'Vocabulary Usage', score: '5/5', comment: 'Great' },
        { criteria: 'Story Structure', score: '5/5', comment: 'Great' },
        { criteria: 'Creativity & Detail', score: '5/5', comment: 'Great' },
        { criteria: 'Narrative Craft & Clarity', score: '5/5', comment: 'Great' },
      ],
      totalScore: '20/20',
      feedback: { glow: 'Nice start', grow: 'Add detail' },
      vocabScores: [],
    }, briefAudit);
    expect(cappedBrief.scores[0].score).toBe('1/5');
    expect(cappedBrief.scores[1].score).toBe('2.5/5');
    expect(cappedBrief.totalScore).toBe('8.5/20');
    expect(cappedBrief.capsApplied).toContain('missing_required_vocab_cap');
    expect(cappedBrief.capsApplied).toContain('brief_draft_cap');
    expect(cappedBrief.udlMechanicsPolicy).toContain('0%');

    // 3. Verbatim source copy triggers warning + <=2/5 cap + own-words reminder
    const sourcePassage = 'Photosynthesis is the biological process by which green plants convert sunlight water and carbon dioxide into glucose and oxygen inside tiny chloroplasts.';
    const copyAudit = assessStoryForgeDraftRigor(sourcePassage, [], [sourcePassage]);
    expect(copyAudit.verbatimCopyWarning).toBe(true);
    const cappedCopy = applyStoryForgeAntiInflationCaps({
      scores: [
        { criteria: 'Vocabulary Usage', score: '5/5', comment: '' },
        { criteria: 'Story Structure', score: '4/5', comment: '' },
      ],
      totalScore: '9/10',
      feedback: { glow: 'Accurate', grow: 'Keep going' },
      vocabScores: [],
    }, copyAudit);
    expect(cappedCopy.verbatimCopyWarning).toBe(true);
    expect(cappedCopy.capsApplied).toContain('verbatim_source_copy_cap');
    expect(cappedCopy.totalScore).toBe('4/10');
    expect(cappedCopy.feedback.grow).toContain('own original words');
  });

  it('Brainstorm activityAuditResponses blocks "because idk" bypass, flags verbatim copy, and rewards genuine reasoning', () => {
    window.React = React;
    window.AlloIcons = window.AlloIcons || {};
    ensureLoaded(() => window.AlloModules?.BrainstormView?.helpers?.activityAuditResponses, 'view_brainstorm_module.js');
    const { activityAuditResponses, activityCollectPrompts } = window.AlloModules.BrainstormView.helpers;

    const items = [{
      id: 'd1',
      kind: 'discussion',
      title: 'Plant Energy Discussion',
      openingQuestion: 'How do plants make food?',
      questionSets: [{ depth: 'analysis', questions: ['Why is sunlight necessary?', 'How does water reach leaves?'] }],
    }];
    const prompts = activityCollectPrompts(items);
    const sourcePassage = 'Photosynthesis is the biological process by which green plants convert sunlight water and carbon dioxide into glucose and oxygen inside tiny chloroplasts.';

    const answers = {
      [prompts[0].key]: 'because idk',
      [prompts[1].key]: 'Because chlorophyll inside plant leaves absorbs sunlight energy to combine water and carbon dioxide into glucose.',
      [prompts[2].key]: sourcePassage,
    };
    const audit = activityAuditResponses(items, answers, sourcePassage);
    expect(audit.answeredCount).toBe(3);
    expect(audit.prompts[0].hasReasoning).toBe(false);
    expect(audit.prompts[0].isNonEffort).toBe(true);
    expect(audit.prompts[1].hasReasoning).toBe(true);
    expect(audit.prompts[1].isNonEffort).toBe(false);
    expect(audit.prompts[2].verbatimCopyWarning).toBe(true);
    expect(audit.prompts[2].hasReasoning).toBe(false);
    expect(audit.reasoningCount).toBe(1);
    expect(audit.nonEffortCount).toBe(1);
    expect(audit.verbatimCopyCount).toBe(1);
    expect(audit.verbatimCopyWarning).toBe(true);
  });

  it('OrganizerReflectionBoard enforces Pass-0 non-effort gate and flags verbatim diagram copying', async () => {
    window.React = React;
    window.AlloIcons = window.AlloIcons || {};
    ensureLoaded(() => window.AlloModules?.ViewRenderers?.OrganizerReflectionBoard, 'view_renderers_module.js');
    const { OrganizerReflectionBoard } = window.AlloModules.ViewRenderers;

    const onSubmit = vi.fn(async () => ({ ok: true }));
    const resource = {
      id: 'ol-1',
      type: 'outline',
      data: {
        structureType: 'Structured Outline',
        main: 'Photosynthesis',
        branches: [
          { title: 'Light Reactions', items: ['Chlorophyll molecules inside thylakoid membranes absorb sunlight energy to split water molecules and release oxygen gas into the atmosphere'] },
        ],
      },
    };
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    act(() => {
      root.render(React.createElement(OrganizerReflectionBoard, {
        resource,
        learnerId: 'student-1',
        sessionCode: 'ROOM1',
        isTeacherMode: false,
        onSubmit,
        t: (k) => k,
      }));
    });

    const textareas = host.querySelectorAll('textarea');
    expect(textareas.length).toBeGreaterThan(0);
    const setTa = (el, val) => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
      setter.call(el, val);
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    };

    // 1. "idk" is blocked by Pass-0 with zero submission
    act(() => setTa(textareas[0], 'idk'));
    const submitBtn = Array.from(host.querySelectorAll('button')).find(b => /submit/i.test(b.textContent));
    await act(async () => { submitBtn.click(); });
    expect(onSubmit).not.toHaveBeenCalled();
    expect(host.querySelector('[role="alert"]')?.textContent).toContain('complete thought');

    // 2. Pasting the diagram's exact bullet text submits with verbatimCopyWarning=true
    act(() => setTa(textareas[0], 'Chlorophyll molecules inside thylakoid membranes absorb sunlight energy to split water molecules and release oxygen gas into the atmosphere'));
    await act(async () => { submitBtn.click(); });
    expect(onSubmit).toHaveBeenCalledOnce();
    expect(onSubmit.mock.calls[0][0].verbatimCopyWarning).toBe(true);
  });

  it('Teacher Dashboard fixes Outline undefined Master Portfolio bug, syncs Triage & Integrity Flags, handles string Adapted Readings, and renders Outline reflection + StoryForgeReviewCard', () => {
    window.React = React;
    window.AlloIcons = window.AlloIcons || {};
    ensureLoaded(() => window.AlloModules?.TeacherAdventureWritingInternals, 'teacher_module.js');
    const internals = window.AlloModules.TeacherAdventureWritingInternals;
    const { OutlineReviewCard, StoryForgeReviewCard } = window.AlloModules;

    const copiedReading = 'Photosynthesis is the biological process by which green plants convert sunlight water and carbon dioxide into glucose and oxygen inside tiny chloroplasts.';
    const brainItem = {
      id: 'bs-1',
      type: 'brainstorm',
      title: 'Leaf Discussion',
      sourceSnapshot: { text: copiedReading },
      data: [{ id: 'd1', kind: 'discussion', title: 'Leaf Discussion', openingQuestion: 'How do plants make food?' }],
    };
    const brainKey = internals.auditActivity(brainItem.data, {}).prompts[0].key;

    const student = {
      id: 'stu-1',
      studentNickname: 'Alex',
      history: [
        {
          id: 'ol-1',
          type: 'outline',
          title: 'Photosynthesis Map',
          data: { main: 'Photosynthesis', structureType: 'Concept Map', branches: [{ title: 'Inputs', items: ['Sunlight', 'Water'], connectsTo: ['Outputs'] }, { title: 'Outputs', items: ['Glucose'] }] },
        },
        {
          id: 'simp-1',
          type: 'simplified',
          title: 'Adapted Reading',
          gradeLevel: '4th Grade',
          language: 'Spanish',
          config: { grade: '4th Grade', language: 'Spanish' },
          data: 'Las plantas usan luz solar y agua para producir glucosa y oxigeno.',
          comprehensionChecks: [{ id: 'c1', question: 'What do plants produce?' }],
        },
        brainItem,
        {
          id: 'sf-1',
          type: 'storyforge-submission',
          title: 'The Sun Catcher',
          data: {
            storyTitle: 'The Sun Catcher',
            artifactType: 'story',
            paragraphs: [{ id: 'p1', text: copiedReading }],
            analytics: { totalWords: 22, vocabUsedCount: 2, vocabTotal: 3, draftCount: 2 },
            gradingResult: {
              scores: [{ criteria: 'Vocabulary Usage', score: '2/5', comment: 'Used 2 terms' }],
              totalScore: '8/20',
              verbatimCopyWarning: true,
              capsApplied: ['verbatim_source_copy_cap'],
              udlMechanicsPolicy: '0% spelling/mechanics penalty (content-first)',
              feedback: { glow: 'Clear topic', grow: 'Retell in your own words.' },
            },
          },
        },
      ],
      responses: {
        'ol-1': { fields: [{ id: 'main', label: 'Key takeaway', text: 'Sunlight powers glucose production.' }], verbatimCopyWarning: true },
        'simp-1': { highlights: [{ text: 'luz solar' }], checkResponses: { c1: 'Glucose and oxygen' } },
        'bs-1': { [brainKey]: 'because idk' },
      },
    };

    // 1. Adapted Reading string-backed audit preserves grade, language, highlights, and check-ins
    const simpAudit = internals.auditAdaptedReading(student.history[1], student.responses);
    expect(simpAudit.readingLevel).toBe('4th Grade');
    expect(simpAudit.language).toBe('Spanish');
    expect(simpAudit.highlightCount).toBe(1);
    expect(simpAudit.answeredCheckIns).toBe(1);

    // 2. Master Portfolio HTML has ZERO "undefined sections" and renders real Brainstorm + Story Forge summaries
    const html = internals.buildStudentMasterPortfolioHtml(student);
    expect(html).not.toContain('undefined sections');
    expect(html).not.toContain('undefined points');
    expect(html).toContain('2 sections · 3 key points');
    expect(html).toContain('Reflection 4 words · Verbatim copy flagged');
    expect(html).toContain('Discussion / Activity · Answered 1/1 · 0 with reasoning');
    expect(html).toContain('Story Forge (Story · Draft #2) · 22 words · Vocab 2/3 · Score 8/20 (40%) · Verbatim copy flagged');

    // 3. Triage and Integrity Flags stay in sync
    const triage = internals.buildSupportTriage([student]);
    const flags = internals.collectStudentIntegrityFlags(student);
    expect(flags).toContain('Brainstorm non-effort');
    expect(flags).toContain('Outline verbatim copy');
    expect(flags).toContain('Story Forge verbatim copy');
    expect(triage.flagged[0].reasons).toContain('Brainstorm non-effort');
    expect(triage.flagged[0].reasons).toContain('Outline verbatim copy');
    expect(triage.flagged[0].reasons).toContain('Story Forge verbatim copy');
    expect(triage.flagged[0].reasons).toContain('Story Forge support');

    // 4. OutlineReviewCard displays student reflection + copy flag, and StoryForgeReviewCard renders cleanly
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    act(() => {
      root.render(React.createElement('div', null,
        React.createElement(OutlineReviewCard, {
          item: student.history[0],
          studentName: 'Alex',
          studentId: 'stu-1',
          studentResponses: student.responses,
        }),
        React.createElement(StoryForgeReviewCard, {
          item: student.history[3],
          studentName: 'Alex',
          studentId: 'stu-1',
        })
      ));
    });
    expect(host.querySelector('[data-testid="teacher-outline-student-reflection"]')?.textContent).toContain('Sunlight powers glucose production.');
    expect(host.querySelector('[data-testid="teacher-outline-copy-flag"]')).toBeTruthy();
    expect(host.querySelector('[data-testid="teacher-storyforge-review"]')?.textContent).toContain('0% spelling/mechanics penalty');
    expect(host.querySelector('[data-testid="teacher-storyforge-copy-flag"]')).toBeTruthy();
  });

  it('Concept Quest Solo blocks non-effort short-answer responses, Research Hub varies exemplar slots & blocks spam, and Test Prep gates workshop self-check', () => {
    ensureLoaded(() => window.AlloModules?.ConceptQuestSoloEngine, 'concept_quest_solo_engine.js');
    const solo = window.AlloModules.ConceptQuestSoloEngine;
    const item = { id: 'q1', type: 'short-answer', prompt: 'Explain photosynthesis.' };

    expect(solo.grade(item, { text: 'a', guideRevealed: true, selfReview: 'understood' }).complete).toBe(false);
    expect(solo.grade(item, { text: 'idk', guideRevealed: true, selfReview: 'understood' }).complete).toBe(false);
    expect(solo.grade(item, { text: 'Plants convert sunlight and water into glucose.', guideRevealed: true, selfReview: 'understood' }).complete).toBe(true);

    const rhSrc = readFileSync(resolve(ROOT, 'research_hub_source.jsx'), 'utf8');
    expect(rhSrc).toContain('var strongSlot = swapOrder ? \'B\' : \'A\';');
    expect(rhSrc).toContain('pickedStrong: choice === strongSlot');
    expect(rhSrc).toContain('isNonEffortReasoning');

    const tpSrc = readFileSync(resolve(ROOT, 'test_prep_hub_source.jsx'), 'utf8');
    expect(tpSrc).toContain('data-test-prep-workshop-draft-gate="true"');
    expect(tpSrc).toContain('nonEffortDraft');
  });
});
