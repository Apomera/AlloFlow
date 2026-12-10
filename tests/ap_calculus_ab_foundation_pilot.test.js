import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = resolve(import.meta.dirname, '..');
const packBytes = fs.readFileSync(resolve(root, 'test_prep/ap_calculus_ab_foundation_pilot.json'));
const libraryBytes = fs.readFileSync(resolve(root, 'test_prep/ap_calculus_ab_foundation_pilot_learning_library.json'));
const pack = JSON.parse(packBytes.toString('utf8'));
const library = JSON.parse(libraryBytes.toString('utf8'));
const qa = JSON.parse(fs.readFileSync(resolve(root, 'test_prep/ap_calculus_ab_foundation_pilot_qa.json'), 'utf8'));

function countBy(values, selector) {
  const result = {};
  for (const value of values) {
    const key = selector(value);
    result[key] = (result[key] || 0) + 1;
  }
  return result;
}

describe('AP Calculus AB foundation pilot', () => {
  // 7a763f7390 expanded the preview from 160 to 400 items (80 five-item sections, 50 per unit);
  // the bound QA report, routes and diagnostics were regenerated with it.
  it('stays an unreleased 400-item expanded internal preview', () => {
    expect(pack).toMatchObject({
      schemaVersion: 1,
      id: 'ap-calculus-ab-foundation-pilot',
      version: '0.2.0-internal-preview',
      status: 'preview',
      visibility: 'internal',
      released: false,
      releaseEligible: false,
      officialItem: false,
      calibrated: false,
      itemSchemaVersion: 2,
    });
    expect(pack.items).toHaveLength(400);
    expect(pack.domains).toHaveLength(8);
    expect(pack.sections).toHaveLength(80);
    expect(pack.sections.every((section) => section.itemIds.length === 5)).toBe(true);
  });

  it('declares the current May 2027 hybrid exam boundary without claiming simulation', () => {
    expect(pack.blueprint).toMatchObject({
      targetExamYear: 2027,
      examModeReference: 'hybrid-digital',
      officialUnitCount: 8,
      selectedFrameworkTopicCount: 66,
      foundationTopicRouteCount: 40,
    });
    expect(pack.blueprint.officialSectionOne).toContain('42 multiple-choice questions in 100 minutes');
    expect(pack.blueprint.officialSectionOne).toContain('29 without a calculator');
    expect(pack.blueprint.officialSectionOne).toContain('13 with a graphing calculator');
    expect(pack.blueprint.officialSectionTwo).toContain('6 free-response questions in 90 minutes');
    expect(pack.capabilities.limitations.join(' ')).toContain('not a complete AP Calculus AB exam simulation');
  });

  it('balances fifty items per unit and routes selected topic IDs at depth', () => {
    const unitCounts = countBy(pack.items, (item) => item.domainId);
    expect(Object.values(unitCounts)).toEqual([50, 50, 50, 50, 50, 50, 50, 50]);
    const selectedTopics = pack.blueprint.selectedFrameworkTopicIds;
    const topicCounts = countBy(pack.items.flatMap((item) => item.topicIds), (topicId) => topicId);
    expect(selectedTopics).toHaveLength(66);
    expect(selectedTopics.every((topicId) => topicCounts[topicId] >= 10)).toBe(true);
  });

  it('uses unique single-choice items with balanced answer positions', () => {
    expect(new Set(pack.items.map((item) => item.id)).size).toBe(400);
    expect(new Set(pack.items.map((item) => item.prompt)).size).toBe(400);
    expect(countBy(pack.items, (item) => item.answerIndex)).toEqual({ 0: 100, 1: 100, 2: 100, 3: 100 });
    for (const item of pack.items) {
      expect(item).toMatchObject({
        itemSchemaVersion: 2,
        type: 'single-choice',
        taskForm: 'multiple-choice',
        officialItem: false,
        releaseEligible: false,
        psychometricStatus: 'not-calibrated',
      });
      expect(item.choices).toHaveLength(4);
      expect(new Set(item.choices).size).toBe(4);
      expect(item.choiceRationales).toHaveLength(4);
      expect(item.rationale.length).toBeGreaterThanOrEqual(30);
    }
  });

  it('covers practices, representations, and calculator routes', () => {
    const practices = new Set(pack.items.map((item) => item.practiceId));
    const representations = new Set(pack.items.map((item) => item.representation));
    expect(practices).toEqual(new Set(['MP1', 'MP2', 'MP3', 'MP4']));
    expect(representations).toEqual(new Set(['analytical', 'tabular', 'verbal', 'graphical-text']));
    expect(countBy(pack.items, (item) => item.calculatorUse)).toEqual({
      'calculator-not-required': 280,
      'calculator-permitted-practice': 120,
    });
  });

  it('keeps item provenance, rights, and accessibility boundaries explicit', () => {
    for (const item of pack.items) {
      expect(item.provenance).toMatchObject({
        officialContentReproduced: false,
        sourceQuestionReproduced: false,
        stimulusOriginal: true,
      });
      expect(item.rights).toMatchObject({
        secureCollegeBoardContentUsed: false,
        copiedOrRephrasedCollegeBoardQuestion: false,
        sourceProseOrFiguresReproduced: false,
      });
      expect(item.accessibility).toMatchObject({
        essentialVisual: false,
        textEquivalentProvided: true,
        mathNotationPlainTextCompatible: true,
        linearReadingOrder: true,
      });
    }
  });

  it('provides eight chapters and twenty-four navigable lesson sections', () => {
    expect(library.chapters).toHaveLength(8);
    expect(library.chapters.every((chapter) => chapter.sections.length === 3)).toBe(true);
    expect(library.summary).toMatchObject({
      chapters: 8,
      sections: 24,
      knowledgeChecks: 24,
      flashcards: 40,
      memoryAids: 16,
      practiceRoutes: 24,
      diagnosticRoutes: 40,
      diagnosticSets: 120,
      remediationPlaybooks: 40,
      studyRoutes: 4,
      quickReference: 8,
      diagrams: 8,
      diagramPlacements: 8,
      constructedResponseWorkshops: 8,
      topicRoutes: 40,
      richLessonPrototypes: 8,
      releaseEligibleRecords: 0,
    });
    for (const section of library.chapters.flatMap((chapter) => chapter.sections)) {
      expect(section.blocks.length).toBeGreaterThanOrEqual(5);
      expect(section.workedExample.steps.length).toBeGreaterThanOrEqual(2);
      expect(section.misconceptionGuidance.length).toBeGreaterThanOrEqual(1);
      expect(section.releaseEligible).toBe(false);
    }
  });

  it('routes every item exactly once through section practice', () => {
    const routes = library.chapters.flatMap((chapter) => chapter.sections.map((section) => section.practiceRoute));
    const routedItemIds = routes.flatMap((route) => route.itemIds);
    expect(routes).toHaveLength(24);
    expect(routedItemIds).toHaveLength(400);
    expect(new Set(routedItemIds).size).toBe(400);
    expect(new Set(routedItemIds)).toEqual(new Set(pack.items.map((item) => item.id)));
    expect(routes.every((route) => route.unscored && route.releaseEligible === false)).toBe(true);
  });

  it('provides cumulative routes and original study aids', () => {
    expect(library.studyRoutes).toHaveLength(4);
    expect(library.studyRoutes.every((route) => route.itemIds.length >= 20 && route.unscored && route.releaseEligible === false)).toBe(true);
    expect(library.flashcards).toHaveLength(40);
    expect(library.memoryAids).toHaveLength(16);
    expect(library.quickReference).toHaveLength(8);
    for (const reference of library.quickReference) {
      expect(reference.formulas.length).toBeGreaterThanOrEqual(3);
      expect(reference.decisionRules).toHaveLength(5);
      expect(reference.cautions.length).toBeGreaterThanOrEqual(3);
      expect(reference).toMatchObject({ originalStudyAid: true, officialExamReference: false, releaseEligible: false });
    }
  });

  it('routes every topic through unscored diagnostics and a linked remediation playbook', () => {
    const routes = library.topicDiagnosticRoutes;
    const playbooks = library.topicRemediationPlaybooks;
    const playbookById = new Map(playbooks.map((playbook) => [playbook.id, playbook]));
    const diagnosticItemIds = routes.flatMap((route) => route.itemIds);
    expect(routes).toHaveLength(40);
    expect(new Set(routes.map((route) => route.id)).size).toBe(40);
    expect(playbooks).toHaveLength(40);
    expect(playbookById.size).toBe(40);
    expect(routes.flatMap((route) => route.diagnosticSets)).toHaveLength(120);
    expect(diagnosticItemIds).toHaveLength(400);
    expect(new Set(diagnosticItemIds)).toEqual(new Set(pack.items.map((item) => item.id)));
    for (const route of routes) {
      expect(route.itemIds).toHaveLength(10);
      expect(new Set(route.itemIds).size).toBe(10);
      expect(route.diagnosticSets.map((set) => set.stage)).toEqual(['foundation', 'depth', 'transfer']);
      expect(route.diagnosticSets.map((set) => set.itemIds.length)).toEqual([3, 5, 2]);
      expect(route.diagnosticSets.flatMap((set) => set.itemIds)).toEqual(route.itemIds);
      expect(route).toMatchObject({
        unscored: true,
        automatedScoring: false,
        officialScore: false,
        readinessInference: false,
        psychometricInference: false,
        releaseEligible: false,
      });
      for (const set of route.diagnosticSets) {
        expect(set).toMatchObject({
          unscored: true,
          automatedScoring: false,
          officialScore: false,
          readinessInference: false,
          releaseEligible: false,
        });
      }
      const playbook = playbookById.get(route.remediationPlaybookId);
      expect(playbook).toMatchObject({
        diagnosticRouteId: route.id,
        unscored: true,
        automatedScoring: false,
        officialScore: false,
        readinessInference: false,
        releaseEligible: false,
      });
      expect(playbook.steps.map((step) => step.phase)).toEqual([
        'recognize', 'repair', 'contrast', 'practice', 'retry-transfer-reflect',
      ]);
      for (const set of route.diagnosticSets) {
        expect(playbook.retryByStage[set.stage]).toEqual(set.itemIds);
      }
    }
  });

  it('provides optional reasoning flows with ordered text equivalents', () => {
    expect(library.diagrams).toHaveLength(8);
    expect(library.diagramPlacements).toHaveLength(8);
    for (const diagram of library.diagrams) {
      expect(diagram.spec.nodes).toHaveLength(4);
      expect(diagram.spec.edges).toHaveLength(3);
      expect(diagram.accessibility).toMatchObject({ fallbackMode: 'ordered-text-equivalent' });
      expect(diagram.accessibility.textEquivalent).toHaveLength(4);
      expect(diagram).toMatchObject({ unscored: true, officialItem: false, releaseEligible: false });
    }
  });

  it('keeps all eight response workshops original and explicitly unscored', () => {
    expect(library.constructedResponseWorkshops).toHaveLength(8);
    for (const workshop of library.constructedResponseWorkshops) {
      expect(workshop.parts).toHaveLength(4);
      expect(workshop.responsePlanning).toHaveLength(4);
      expect(workshop.selfCheck).toHaveLength(5);
      expect(workshop).toMatchObject({
        responseType: 'constructed-response-planning-workshop',
        original: true,
        officialItem: false,
        officialRubricUsed: false,
        unscored: true,
        automatedScoring: false,
        releaseEligible: false,
      });
    }
  });

  it('passes its bound native QA with zero structural findings', () => {
    expect(qa).toMatchObject({
      reportId: 'ap-calculus-ab-foundation-qa',
      version: '0.2.0-internal-preview',
      status: 'pass',
      automatedAssessment: 'pass',
      structuralFindings: [],
    });
    expect(qa.metrics).toMatchObject({
      itemCount: 400,
      unitCount: 8,
      selectedFrameworkTopicCount: 66,
      foundationTopicRouteCount: 40,
      chapterCount: 8,
      sectionCount: 24,
      diagnosticRouteCount: 40,
      diagnosticSetCount: 120,
      remediationPlaybookCount: 40,
      constructedResponseWorkshopCount: 8,
    });
    expect(qa.coverage).toEqual({
      allSelectedTopicsRepresented: true,
      allUnitsRepresented: true,
      everyItemSectionRouted: true,
      everyTopicHasDiagnosticAndRemediation: true,
    });
    expect(qa.inputs.packSha256).toBe(createHash('sha256').update(packBytes).digest('hex'));
    expect(qa.inputs.learningLibrarySha256).toBe(createHash('sha256').update(libraryBytes).digest('hex'));
    expect(qa.reviewBoundary).toMatchObject({
      subjectExpert: 'pending',
      accessibility: 'pending',
      production: 'pending',
      psychometric: 'not-started',
      releaseEligible: false,
    });
  });
});

