import { describe, it, expect, beforeAll } from 'vitest';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
let Fingerprint;
let Core;

beforeAll(() => {
  Fingerprint = require('../resource_content_fingerprint_module.js');
  if (typeof globalThis !== 'undefined') {
    globalThis.AlloModules = globalThis.AlloModules || {};
    globalThis.AlloModules.ResourceContentFingerprint = Fingerprint;
  }
  Core = require('../teaching_workspace_core_module.js');
});

describe('TeachingWorkspaceCore — Collaborative Teaching Workspace Slice 1', () => {
  const sampleGlossary = {
    id: 'res-glossary-1',
    type: 'glossary',
    title: 'River Systems — Glossary',
    config: { language: 'en', bilingualLang: 'es', gradeLevel: '5' },
    data: {
      terms: [
        {
          term: 'Delta',
          definition: 'A landform created by sediment deposited where a river enters another body of water.',
        },
      ],
    },
  };

  function makeRiverSequence() {
    return Core.createTeachingSequence({
      id: 'seq-river-systems',
      title: 'River Systems',
      lessonLanguage: 'en',
      steps: [
        {
          stepId: 'step-observe',
          title: 'Observe the river mouth',
          resourceId: 'res-diagram-1',
          resourceType: 'visual',
          publicPrompt: 'Look closely at where the river meets the sea. What do you notice?',
          publicMedia: { kind: 'text', text: 'Diagram: A wide fan of sandbars where the river slows down.', caption: 'River mouth observation' },
          privateCue: { say: 'Ask students where sediment collects.', lookFor: 'Noticing slowing water and sandbars.' },
          activity: { kind: 'observe', allowPaper: true, allowDigital: false },
        },
        {
          stepId: 'step-predict',
          title: 'What is a delta?',
          resourceId: sampleGlossary.id,
          resourceType: 'glossary',
          resourceFingerprint: Fingerprint.fingerprint(sampleGlossary),
          publicPrompt: 'Suggest a definition of a river delta in your own words.',
          privateCue: { say: 'Give 90 seconds of silent thinking before collecting.', nextMove: 'Collect 1–2 examples privately.' },
          activity: { kind: 'contribute-definition', targetTerm: 'Delta', allowPaper: true, allowDigital: true },
          supports: {
            bilingualDirections: [
              { lang: 'es', label: 'Español', text: 'Escribe una definición de un delta con tus propias palabras.', reviewed: true },
            ],
          },
          paper: { enabled: true, responseLines: 6, includeDiagramSpace: true },
        },
        {
          stepId: 'step-compare',
          title: 'Compare and revise',
          resourceId: sampleGlossary.id,
          resourceType: 'glossary',
          resourceFingerprint: Fingerprint.fingerprint(sampleGlossary),
          publicPrompt: 'Compare the original definition and our class suggestion. How should we revise it?',
          privateCue: { say: 'Highlight the idea of sediment settling when water slows.' },
          activity: { kind: 'compare-revise', targetTerm: 'Delta', allowPaper: true, allowDigital: true },
        },
      ],
    });
  }

  it('rehearses a long guide without dropping choices or passing private data into prompts or device saves', () => {
    const seed = {
      id: 'seq-forest', title: 'Bosque', resourceId: 'guide-one', resourceFingerprint: 'abc', lessonLanguage: 'es-419',
      privateCue: { say: 'Private teacher note' }, directions: {
        body: 'Recorre la ruta.\n' + 'Mira el árbol. '.repeat(120) + 'Busca hojas.',
        notes: 'Private notes', objectives: [{ label: 'Nombra una hoja.', score: 'Private score' }, { label: 'Nombra una hoja.' }],
        choiceBoard: { enabled: true, prompt: 'Elige una opción.', choices: [
          { label: 'Dibuja', description: 'Usa colores.', resourceRef: 'Private reference' }, { label: 'Escribe' },
        ] },
      },
    };
    const lesson = Core.createDirectionsSequence(seed);
    expect(lesson.id).toBe('seq-forest');
    expect(lesson.lessonLanguage).toBe('es-419');
    expect(lesson.steps).toHaveLength(2);
    for (const step of lesson.steps) {
      expect(step.resourceId).toBe('guide-one');
      expect(step.resourceFingerprint).toBe('abc');
      expect(step.resourceType).toBe('directions');
      expect(step.paper.prompt).toBe(step.publicPrompt);
      expect(step.publicPrompt.length).toBeLessThanOrEqual(1200);
    }
    const prompt = lesson.steps.map(step => step.publicPrompt).join(' ');
    expect(prompt).toContain(seed.directions.body);
    expect(prompt).toContain('Elige una opción.\n• Dibuja — Usa colores.\n• Escribe');
    expect(prompt.match(/Nombra una hoja/g)).toHaveLength(1);
    expect(JSON.stringify(Core.sanitizeSequenceForStorage(lesson))).not.toContain('Private');
    expect(Core.createDirectionsSequence({ directions: { body: ' ' } })).toBeNull();
    expect(Core.createDirectionsSequence({ directions: { body: 'A'.repeat(72001) } })).toBeNull();
  });

  it('requires an explicit review before student screens, speech or print can use a translation', () => {
    const sequence = Core.createTeachingSequence({ steps: [{
      publicPrompt: 'Original', supports: { bilingualDirections: [
        { lang: 'es', text: 'Private unreviewed' }, { lang: 'ar', text: 'Private draft', reviewed: 'false' },
        { lang: 'fr', text: 'Bonjour', reviewed: true },
      ] },
    }] });
    const page = { sequence, step: sequence.steps[0], learnerSupportLang: 'es', supportLang: 'ar' };
    const stage = Core.buildPublicStagePayload(page);
    expect(stage.availableSupports.map(item => item.lang)).toEqual(['fr']);
    expect(JSON.stringify(stage) + Core.renderFullSequenceWorksheetHtml(page)).not.toContain('Private');
  });

  it('preserves legacy lessons and checks the opened version before writing inside the device lock', async () => {
    const old = { ...makeRiverSequence(), id: 'seq-lesson' };
    let contents = JSON.stringify({ [old.id]: old });
    let locked = false;
    const library = Core.createSequenceLibrary({
      localStorage: {
        getItem: () => contents,
        setItem: (key, value) => {
          expect(locked).toBe(true);
          expect(key).toBe('alloflow_teaching_sequences_v1');
          contents = value;
        },
      },
      navigator: { locks: { request(key, write) {
        expect(key).toBe('alloflow_teaching_sequences_v1');
        locked = true;
        try { return write(); } finally { locked = false; }
      } } },
    });
    const base = library.snapshot().lessons[0];
    const a = { ...base, revision: 2, title: 'Morning class', responses: ['private'] };
    const b = { ...base, revision: 2, title: 'Afternoon class' };
    expect((await library.save(a, base)).status).toBe('saved');
    expect((await library.save(b, base)).status).toBe('conflict');
    expect((await library.save(b, b)).status).toBe('conflict');
    expect((await library.save(b, null)).status).toBe('conflict');
    expect((await library.save({ ...b, id: 'seq-new' }, null)).status).toBe('saved');
    expect(JSON.parse(contents)['seq-lesson'].title).toBe('Morning class');
    expect(JSON.parse(contents)['seq-lesson'].responses).toBeUndefined();
    expect(library.snapshot().lessons).toHaveLength(2);
    contents = '{}';
    expect((await library.save(a, base)).status).toBe('conflict');
    expect(contents).toBe('{}');
  });

  it('never replaces unreadable storage or reports success for a denied or ignored save', async () => {
    const initial = makeRiverSequence();
    for (const raw of ['[', 'null', '[]', 'false']) {
      let value = raw;
      const library = Core.createSequenceLibrary({ localStorage: { getItem: () => value, setItem: (_, next) => { value = next; } } });
      expect(library.snapshot().available).toBe(false);
      expect((await library.save(initial, null)).status).toBe('error');
      expect(value).toBe(raw);
    }
    for (const setItem of [() => {}, () => { throw Error('Quota'); }]) {
      const library = Core.createSequenceLibrary({ localStorage: { getItem: () => null, setItem } });
      expect((await library.save(initial, null)).status).toBe('error');
    }
  });

  it('strips raw student responses, roster, answer keys, and unpublished drafts when saving a sequence', () => {
    const seq = makeRiverSequence();
    const dirty = {
      ...seq,
      rawResponses: [{ uid: 'stu-1', text: 'My name is Maya and a delta is...' }],
      roster: { 'stu-1': { name: 'Maya' } },
      workingDraft: 'unfinished secret draft',
      answerKey: { q1: 'B' },
    };
    const saved = Core.sanitizeSequenceForStorage(dirty);
    expect(saved.rawResponses).toBeUndefined();
    expect(saved.roster).toBeUndefined();
    expect(saved.workingDraft).toBeUndefined();
    expect(saved.answerKey).toBeUndefined();
    expect(saved.steps).toHaveLength(3);
    expect(saved.steps.every(s => s.activity.aiRequired === false)).toBe(true);
  });

  it('detects unchanged, edited, missing, and unlinked resources via content fingerprints', () => {
    const seq = makeRiverSequence();
    const editedGlossary = {
      ...sampleGlossary,
      data: { terms: [{ term: 'Delta', definition: 'Edited definition text.' }] },
    };
    const audit = Core.auditSequenceResources(seq, [editedGlossary]);
    expect(audit.hasIssues).toBe(true);
    expect(audit.missingCount).toBe(1); // res-diagram-1 missing
    expect(audit.changedCount).toBe(2); // step-predict & step-compare point to edited glossary
    expect(audit.steps.find(s => s.stepId === 'step-observe').status).toBe('missing');
    expect(audit.steps.find(s => s.stepId === 'step-predict').status).toBe('changed');

    const cleanAudit = Core.auditSequenceResources(seq, [
      { id: 'res-diagram-1', type: 'visual' },
      sampleGlossary,
    ]);
    expect(cleanAudit.hasIssues).toBe(false);
    expect(cleanAudit.steps.every(s => s.status === 'ok')).toBe(true);
  });

  it('keeps Rehearse, Present, and Teach Live aligned on identical stepIds and indices', () => {
    const seq = makeRiverSequence();
    const rehearse = Core.buildModeSteps(seq, 'rehearse');
    const present = Core.buildModeSteps(seq, 'present');
    const live = Core.buildModeSteps(seq, 'live');
    expect(rehearse.map(s => s.stepId)).toEqual(['step-observe', 'step-predict', 'step-compare']);
    expect(present.map(s => s.stepId)).toEqual(rehearse.map(s => s.stepId));
    expect(live.map(s => s.stepId)).toEqual(rehearse.map(s => s.stepId));
    expect(rehearse[1].includePrivateCue).toBe(true);
    expect(present[1].includePrivateCue).toBe(false);
    expect(live[1].includePrivateCue).toBe(true);
    expect(Core.getAdjacentStepId(seq, 'step-observe', 1)).toBe('step-predict');
    expect(Core.getAdjacentStepId(seq, 'step-predict', -1)).toBe('step-observe');
    expect(Core.getAdjacentStepId(seq, 'step-compare', 1)).toBeNull();
  });

  it.each([
    ['es-419', 'ltr', 'Usa papel', 'Nombre o seudónimo'],
    ['ar', 'rtl', 'استخدم الورقة', 'الاسم أو الاسم المستعار'],
  ])('uses the lesson language %s for the projector and both student print formats', (lang, dir, hint, name) => {
    const sequence = { ...makeRiverSequence(), lessonLanguage: lang };
    const page = { sequence, step: sequence.steps[1] };
    const stage = Core.buildPublicStagePayload(page);
    expect(stage.lessonLanguage).toBe(lang);
    expect(stage.participationHint).toContain(hint);
    expect(Core.renderPublicStageHtml(stage)).toContain('lang="' + lang + '" dir="' + dir + '"');
    for (const html of [Core.renderContributionWorksheetHtml(page), Core.renderFullSequenceWorksheetHtml(page)]) {
      expect(html).toContain('<html lang="' + lang + '" dir="' + dir + '">');
      expect(html).toContain(name);
      expect(html).not.toContain('Name / Codename');
      expect(html).not.toContain(sequence.steps[1].privateCue.say);
    }
  });

  it('keeps multiline prompts and reviewed Arabic directions readable on screen and paper', () => {
    const prompt = 'أين يبطؤ الماء؟\nارسم مثالا.';
    const sequence = Core.createTeachingSequence({
      title: 'Exit ticket · دلتا النهر', steps: [{
        stepId: 'example', title: 'Show', publicPrompt: prompt,
        privateCue: { say: 'Teacher only' },
        supports: { bilingualDirections: [{ lang: 'ar', label: 'العربية', text: 'اشرح الفكرة.', reviewed: true }] },
      }, { stepId: 'second', title: 'Explain' }, { stepId: 'third', title: 'Apply' }],
    });
    const step = sequence.steps[0];
    const page = { sequence, step, supportLang: 'ar' };
    const screen = Core.buildPublicStagePayload({ sequence, step, learnerSupportLang: 'ar' });
    expect(Core.renderPublicStageHtml(screen)).toMatch(/<bdi dir="ltr"[^>]*>1 \/ 3<\/bdi>/);
    for (const html of [Core.renderPublicStageHtml(screen), Core.renderContributionWorksheetHtml(page), Core.renderFullSequenceWorksheetHtml(page)]) {
      expect(html).toContain(prompt);
      expect(html).toMatch(/<p dir="auto" style="white-space:pre-line;[^"]+">أين/);
      expect(html).toContain('lang="ar"');
      expect(html).toContain('<bdi>اشرح الفكرة.</bdi>');
      expect(html).not.toContain('Teacher only');
    }
  });

  it('keeps erased wording private and strips the original poll ID from approved examples', () => {
    const id = 'private-poll-row';
    let tray = Core.addDigitalSuggestion(Core.createCurationSession(), 'Private first answer', id);
    tray = Core.curateSuggestion(tray, id, 'reveal', '   ');
    expect(tray.suggestions[0]).toMatchObject({ status: 'private', redactedText: '' });
    expect(Core.toPublishedStageState(tray).revealedExamples).toEqual([]);
    tray = Core.curateSuggestion(tray, id, 'use-as-starting-point', '');
    expect(tray.workingDraft).toBe('');
    tray = Core.curateSuggestion(tray, id, 'reveal', 'Reviewed class wording');
    tray = Core.curateSuggestion(tray, id, 'use-as-starting-point', 'Private next draft');
    expect(tray.workingDraft).toBe('Private next draft');
    const state = Core.toPublishedStageState(tray);
    expect(state.revealedExamples[0]).toMatchObject({ id: 'ex-1', text: 'Reviewed class wording' });
    expect(JSON.stringify(state)).not.toMatch(/private-poll-row|Private first answer|Private next draft/);
    tray = Core.curateSuggestion(tray, id, 'redact', 'Edited later');
    expect(Core.toPublishedStageState(tray).revealedExamples).toEqual([]);
    tray = Core.curateSuggestion(tray, id, 'keep-private', '');
    tray = Core.curateSuggestion(tray, id, 'reveal');
    expect(Core.toPublishedStageState(tray).revealedExamples).toEqual([]);
  });

  it.each([
    ['es-419', 'Sugerencia de la clase', 'Miremos al frente', 'Esperando a que el docente'],
    ['ar', 'اقتراح الصف', 'لننظر إلى الأمام', 'في انتظار أن يعرض المعلم'],
  ])('keeps class examples, pause, clear and close in the published language %s', (language, label, pause, wait) => {
    const tray = Core.addDigitalSuggestion(Core.createCurationSession(), 'Draft', 'private-row');
    const approved = Core.curateSuggestion(tray, 'private-row', 'reveal', 'Reviewed');
    const state = Core.toPublishedStageState(approved, language);
    expect(state.revealedExamples[0]).toMatchObject({ label, text: 'Reviewed' });
    expect(JSON.stringify(state)).not.toMatch(/private-row|"Draft"/);
    const channel = Core.createProjectorChannel('synthetic-language');
    try {
      channel.publish(Core.buildWaitingStagePayload('', Core.lessonWords(language).pause, language));
      expect(channel.getLastPayload()).toMatchObject({ lessonLanguage: language, prompt: expect.stringContaining(pause) });
      channel.resetToWaiting();
      expect(channel.getLastPayload()).toMatchObject({ lessonLanguage: language, prompt: expect.stringContaining(wait) });
    } finally { channel.close(); }
    expect(channel.getLastPayload()).toMatchObject({ lessonLanguage: language, prompt: expect.stringContaining(wait) });
  });

  it('keeps the pause message on the projector channel and strips fields outside the waiting screen', () => {
    const channel = Core.createProjectorChannel('synthetic-pause');
    try {
      channel.publish({ ...Core.buildWaitingStagePayload('Rivers', 'Eyes up front'), privateCue: 'Never sent' });
      expect(channel.getLastPayload()).toMatchObject({ kind: 'waiting', prompt: 'Eyes up front' });
      expect(JSON.stringify(channel.getLastPayload())).not.toContain('Never sent');
    } finally { channel.close(); }
  });

  it('enforces a strict allowlisted public stage payload that never leaks private cues, raw responses, or unpublished drafts', () => {
    const seq = makeRiverSequence();
    let curation = Core.createCurationSession({
      stepId: 'step-predict',
      targetTerm: 'Delta',
      originalDefinition: sampleGlossary.data.terms[0].definition,
    });
    // Single paper suggestion (works offline with < 2 candidates!)
    curation = Core.addPaperSuggestion(curation, 'Maya wrote: Land that builds up when a river slows down.');
    const sugId = curation.suggestions[0].id;
    // Unrevealed suggestion + private working draft must NEVER appear on public stage
    curation = Core.updateWorkingDraft(curation, 'SECRET UNPUBLISHED DRAFT');

    const payloadBefore = Core.buildPublicStagePayload({
      sequence: seq,
      step: seq.steps[1],
      publishedState: Core.toPublishedStageState(curation),
      learnerSupportLang: 'es',
    });
    const htmlBefore = Core.renderPublicStageHtml(payloadBefore);
    expect(payloadBefore.kind).toBe('stage');
    expect(payloadBefore.revealedExamples).toHaveLength(0);
    expect(payloadBefore.publishedDraft).toBeNull();
    expect(htmlBefore).not.toContain('Maya');
    expect(htmlBefore).not.toContain('SECRET UNPUBLISHED DRAFT');
    expect(htmlBefore).not.toContain('Give 90 seconds of silent thinking');
    expect(htmlBefore).not.toContain(sampleGlossary.data.terms[0].definition);
    expect(htmlBefore).toContain('Escribe una definición de un delta');

    // Teacher redacts identifying details, reveals just 1 suggestion, and publishes revised draft
    curation = Core.curateSuggestion(curation, sugId, 'reveal', 'Land that builds up when a river slows down and drops sand.');
    curation = Core.curateSuggestion(curation, sugId, 'use-as-starting-point');
    curation = Core.updateWorkingDraft(curation, 'Land formed when a river slows down and drops sand and mud.');
    curation = Core.publishWorkingDraft(curation);
    curation = { ...curation, revealOriginal: true };

    const payloadAfter = Core.buildPublicStagePayload({
      sequence: seq,
      step: seq.steps[1],
      publishedState: Core.toPublishedStageState(curation),
    });
    const htmlAfter = Core.renderPublicStageHtml(payloadAfter);
    expect(payloadAfter.revealedExamples).toHaveLength(1);
    expect(payloadAfter.revealedExamples[0].text).toBe('Land that builds up when a river slows down and drops sand.');
    expect(payloadAfter.publishedDraft.definition).toBe('Land formed when a river slows down and drops sand and mud.');
    expect(htmlAfter).not.toContain('Maya');
    expect(htmlAfter).toContain('Original definition');
    expect(htmlAfter).toContain('Land formed when a river slows down and drops sand and mud.');

    // Projector channel resets to neutral waiting screen on close
    const sent = [];
    const ch = Core.createProjectorChannel('test-stage', {
      sequenceTitle: 'River Systems',
      targetWindow: { postMessage: (msg) => sent.push(msg) },
    });
    ch.publish(payloadAfter);
    expect(ch.getLastPayload().kind).toBe('stage');
    ch.close();
    expect(ch.getLastPayload().kind).toBe('waiting');
    expect(sent[sent.length - 1].payload.kind).toBe('waiting');
  });

  it('saves a reversible Class Glossary version that preserves the original and its language config', () => {
    const originalCopy = JSON.stringify(sampleGlossary);
    const classVersion = Core.buildClassGlossaryVersion({
      originalResource: sampleGlossary,
      targetTerm: 'Delta',
      approvedDefinition: 'Land formed when a river slows down and drops sand and mud.',
      approvedExample: 'The Nile Delta spreads out into the Mediterranean Sea.',
    });
    // Original is untouched
    expect(JSON.stringify(sampleGlossary)).toBe(originalCopy);
    // New class version preserves config and parent relationship
    expect(classVersion.id).not.toBe(sampleGlossary.id);
    expect(classVersion.title).toBe('River Systems — Glossary · Class version');
    expect(classVersion.parentResourceId).toBe(sampleGlossary.id);
    expect(classVersion.isClassVersion).toBe(true);
    expect(classVersion.config).toEqual(sampleGlossary.config);
    expect(classVersion.data.terms[0].definition).toBe('Land formed when a river slows down and drops sand and mud.');
    expect(classVersion.data.terms[0].classAuthored).toBe(true);
  });

  it('renders a non-spoiling printable Contribution Worksheet without definitions or teacher cues', () => {
    const seq = makeRiverSequence();
    const html = Core.renderContributionWorksheetHtml({
      sequence: seq,
      step: seq.steps[1],
      supportLang: 'es',
    });
    expect(html).toContain('River Systems');
    expect(html).toContain('Key term: Delta');
    expect(html).toContain('Suggest a definition of a river delta in your own words.');
    expect(html).toContain('Escribe una definición de un delta');
    expect(html).toContain('Sketch or observation notes');
    expect(html).toContain('data-contribution-lines="true"');
    // Must NEVER spoil the glossary definition or leak private teacher cues
    expect(html).not.toContain(sampleGlossary.data.terms[0].definition);
    expect(html).not.toContain('Give 90 seconds of silent thinking');
  });

  it('renders a Private Teacher Cue Sheet with private cues, bilingual supports, and zero raw student responses', () => {
    const seq = makeRiverSequence();
    seq.rawResponses = [{ student: 'Maya', text: 'SHOULD_NEVER_APPEAR' }];
    const html = Core.renderTeacherCueSheetHtml({ sequence: seq });
    expect(html).toContain('Private Teacher Copy — Do Not Project');
    expect(html).toContain('River Systems');
    expect(html).toContain('Give 90 seconds of silent thinking');
    expect(html).toContain('Escribe una definición de un delta');
    expect(html).not.toContain('SHOULD_NEVER_APPEAR');
    expect(html).not.toContain('Maya');
  });

  it('extracts student-safe media without spoiling glossary definitions, accumulates multi-term class glossaries, and provides model-free routine templates', () => {
    // 1. Safe media extraction blocks javascript: URLs and never leaks glossary definitions
    const unsafe = Core.extractStudentSafeMedia({ type: 'image', data: { imageUrl: 'javascript:alert(1)' } });
    expect(unsafe).toBeNull();
    const safeImg = Core.extractStudentSafeMedia({
      type: 'glossary',
      data: { terms: [{ term: 'Delta', definition: 'SECRET DEF', imageUrl: 'data:image/png;base64,AAAA', altText: 'River delta diagram' }] },
    }, 'Delta');
    expect(safeImg).toEqual({ kind: 'image', src: 'data:image/png;base64,AAAA', alt: 'River delta diagram', caption: 'Delta' });
    expect(JSON.stringify(safeImg)).not.toContain('SECRET DEF');

    // 2. Multi-term class glossary accumulation preserves original & accumulates classAuthored terms
    const v1 = Core.buildClassGlossaryVersion({
      originalResource: sampleGlossary,
      targetTerm: 'Delta',
      approvedDefinition: 'Land formed where a river slows down.',
    });
    const v2 = Core.buildClassGlossaryVersion({
      originalResource: sampleGlossary,
      existingClassVersion: v1,
      targetTerm: 'Sediment',
      approvedDefinition: 'Tiny bits of rock and sand carried by water.',
    });
    expect(v2.id).toBe(v1.id);
    expect(v2.parentResourceId).toBe(sampleGlossary.id);
    expect(v2.classAuthoredCount).toBe(2);
    expect(v2.data.terms.find(t => t.term === 'Delta').definition).toBe('Land formed where a river slows down.');
    expect(v2.data.terms.find(t => t.term === 'Sediment').definition).toBe('Tiny bits of rock and sand carried by water.');

    // 3. Model-free classroom routine templates & full-lesson printable student packet
    const templates = Core.getClassroomRoutineTemplates();
    expect(templates.length).toBeGreaterThanOrEqual(3);
    const built = templates[0].build('River Routine');
    expect(built.steps).toHaveLength(3);
    expect(built.steps[0].supports.bilingualDirections[0].lang).toBe('es');
    const packetHtml = Core.renderFullSequenceWorksheetHtml({ sequence: built, supportLang: 'es' });
    expect(packetHtml).toContain('Student Lesson Packet');
    expect(packetHtml).toContain('1. Observe &amp; Notice');
    expect(packetHtml).toContain('2. Suggest a Definition');
    expect(packetHtml).toContain('3. Compare &amp; Save Class Version');
    expect(packetHtml).toContain('Observa con atención');
    expect(packetHtml).not.toContain('Give 30 seconds of quiet observation');
  });
});
