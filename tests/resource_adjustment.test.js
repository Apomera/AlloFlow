import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const React = require(resolve('desktop/web-app/node_modules/react'));
const { createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client'));
const { act } = React;

let api, Panel, root, container;
beforeAll(() => {
  global.React = window.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  for (const file of ['view_quiz', 'view_glossary', 'view_sentence_frames', 'view_resource_context']) loadAlloModule(file + '_module.js');
  api = window.AlloModules.ResourceContext.adjustments;
  Panel = window.AlloModules.ResourceContext.ResourceAdjustment;
});
afterEach(() => {
  if (root) act(() => root.unmount());
  container?.remove();
  root = container = null;
  vi.unstubAllGlobals();
});

const resource = (type, data) => ({
  type, data, title: 'River study', id: 'river-study', _artifactInstanceId: 'artifact-source1234',
  unitId: 'earth', config: { language: 'English', grade: '6th Grade', translationPolicy: { target: 'Spanish' },
    studentName: 'private-name', objective: 'Explain how water changes landscapes.' },
  _learnerResponseId: 'private-response-link', studentResponses: { q: 'private-response' }, assignmentId: 'private-assignment',
  sourceArtifactId: 'source-1', sourceSnapshot: { text: 'The current moved the stones.', language: 'English' }
});
const mcq = () => ({
  question: 'Which substance does the river deposit?', type: 'mcq', conceptLabel: 'Sediment',
  options: ['Ice', 'Steam', 'Gas', 'Sand'], correctAnswer: 'Sand', correctIndex: 3,
  question_en: '¿Qué deposita el río?', options_en: ['Hielo', 'Vapor', 'Gas', 'Arena'],
  optionImageUrls: ['ice.png', 'steam.png', 'gas.png', 'sand.png'], optionImageAltTexts: ['ice', 'steam', 'gas', 'sand'],
  optionFeedback: ['ice note', 'steam note', 'gas note', 'sand note'], imageUrl: 'river.png', points: 4
});
const quiz = () => resource('quiz', {
  targetStandards: ['ESS2'], deliverySettings: { feedbackTiming: 'teacher-release', feedbackReleasedFor: 'private-release' },
  feedbackReleaseKeys: ['private-release'], draft: 'private-work',
  questions: [mcq(), { question: 'Explain erosion.', type: 'short-answer', expectedAnswer: 'Rock or soil is carried away.' }]
});
const glossary = () => resource('glossary', [
  { term: 'River', def: 'A large, flowing body of water.', termLanguage: 'English', definitionLanguage: 'English',
    imageUrl: 'river.png', isSelected: true, translations: {
      Spanish: 'Río: Una corriente de agua.', French: { term: 'Rivière', def: 'Un cours d’eau.', from: 'dictionary' }
    } },
  { term: 'Sand', definition: 'Loose grains of rock.', phoneticSpelling: 'sand', syllables: ['Sand'], isSelected: false }
]);
const frames = () => resource('sentence-frames', { mode: 'list', frameType: 'Cause and effect',
  wordBank: ['current', 'sediment'], rubric: 'Explain cause and effect.',
  items: [{ text: 'One change is ___', text_en: 'Un cambio es ___', tier: 'emerging', isSelected: true },
    { text: 'One cause is ___', isSelected: false }] });
const paragraph = () => resource('sentence-frames', { mode: 'paragraph', text: 'The river [change] because [reason].',
  wordBank: ['current', 'sediment'], assessmentMode: 'practice' });
const context = ask => ({ ask, language: 'English', companionLanguage: 'Spanish', isCurrent: () => true });
const reply = (...items) => vi.fn(async () => JSON.stringify({ items }));
const decode = prompt => JSON.parse(prompt.split('<resource_data>\n')[1].split('\n</resource_data>')[0]);
const stemPatch = { index: 0, question: 'What does the river leave?', question_en: '¿Qué deja el río?' };
const copyOf = (source, edits) => api.makeCopy(source, edits, 'New resource', 'new-id');

describe('Teacher resource adjustments', () => {
  it('keeps only selected instructional fields in the request and only applies whitelisted changes', async () => {
    const source = quiz(), before = structuredClone(source), ask = reply(stemPatch);
    const changes = await api.prepare(source, { grade: '3rd Grade', thinking: 3 }, [0], context(ask));
    expect(ask).toHaveBeenCalledOnce();
    const [prompt, json] = ask.mock.calls[0];
    expect(json).toBe(true);
    expect(prompt).toContain('3rd Grade');
    expect(prompt).toContain('analysis and reasoning');
    expect(prompt).not.toMatch(/Explain erosion|private-|\.png|ice note|The current moved/);
    expect(decode(prompt)).toMatchObject({ lesson: { standards: ['ESS2'], companionLanguage: 'Spanish',
      objective: source.config.objective }, items: [{ index: 0, locked: { correctPositions: [3], correctAnswer: 'Sand' } }] });
    const copy = copyOf(source, changes);
    expect(copy.data.questions[0]).toEqual({ ...mcq(), question: stemPatch.question, question_en: stemPatch.question_en });
    expect(copy.data.questions[1]).toEqual(source.data.questions[1]);
    expect(copy.data.questions[1]).not.toBe(source.data.questions[1]);
    expect(copy.data.deliverySettings).toEqual({ feedbackTiming: 'teacher-release' });
    expect(copy).toMatchObject({ unitId: 'earth', id: 'new-id', sourceArtifactId: 'source-1',
      sourceSnapshot: source.sourceSnapshot, config: { language: 'English', translationPolicy: { target: 'Spanish' } } });
    expect(JSON.stringify(copy)).not.toMatch(/private-|artifact-source/);
    copy.data.questions[0].options[0] = 'test';
    expect(source).toEqual(before);
  });

  it('preserves generated source links and language choices without copying a roster, run identity or assignment', async () => {
    const source = glossary();
    source.sourceFamilyId = 'rivers';
    source.lessonPath = { seed: { kind: 'word-list', words: ['River', 'Sand'] }, assignedTo: 'private-class' };
    source.inputInstructionalText = { role: 'primary', form: 'original' };
    source.config = { ...source.config, sourceSnapshot: source.sourceSnapshot, generationInputText: 'Distinct saved reading.',
      sourceSelection: 'original', translationLanguages: ['French', 'Spanish'], rosterGroupId: 'private-roster',
      generationIdentity: { request: 'private-generation' }, standardsContext: { standards: [{ code: 'ESS2' }] } };
    delete source.sourceSnapshot;
    const ask = reply({ index: 1, definition: 'Tiny pieces of rock.' });
    const changed = await api.prepare(source, {}, [1], context(ask));
    const copy = copyOf(source, changed);
    expect(copy).toMatchObject({ sourceFamilyId: 'rivers', inputInstructionalText: source.inputInstructionalText,
      lessonPath: { seed: source.lessonPath.seed }, config: { sourceSnapshot: source.config.sourceSnapshot,
        generationInputText: 'Distinct saved reading.', sourceSelection: 'original', translationLanguages: ['French', 'Spanish'] } });
    expect(copy.config.sourceSnapshot).not.toBe(source.config.sourceSnapshot);
    expect(JSON.stringify(copy)).not.toContain('private-');
    expect(ask.mock.calls[0][0]).not.toMatch(/Distinct saved reading|The current moved|private-/);
    expect(decode(ask.mock.calls[0][0]).lesson.standards).toEqual(['ESS2']);
  });

  it('reduces choices locally without moving keys, translations, feedback or picture descriptions apart', async () => {
    const source = quiz();
    source.data.questions.push({ type: 'multi-select', question: 'Which are solids?', options: ['Water', 'Ice', 'Steam', 'Sand'],
      correctAnswers: ['Sand', 'Ice'], correctIndices: [3, 1] });
    vi.stubGlobal('__alloOfflineOnly', true);
    const ask = vi.fn();
    const changes = await api.prepare(source, { level: 5, maxChoices: 2 }, [0, 1, 2], context(ask));
    expect(ask).not.toHaveBeenCalled();
    expect(changes.map(entry => entry.index)).toEqual([0, 2]);
    const [single, , multi] = copyOf(source, changes).data.questions;
    expect(single).toMatchObject({ correctIndex: 1, correctAnswer: 'Sand', options: ['Ice', 'Sand'], options_en: ['Hielo', 'Arena'],
      optionImageUrls: ['ice.png', 'sand.png'], optionImageAltTexts: ['ice', 'sand'], optionFeedback: ['ice note', 'sand note'] });
    expect(multi).toMatchObject({ options: ['Water', 'Ice', 'Sand'], correctAnswers: ['Sand', 'Ice'], correctIndices: [2, 1] });
  });

  it('retains teacher reflection prompts and scoring rules without bringing along submitted reflections', async () => {
    const source = quiz();
    source.data.reflections = [{ text: 'What surprised you?', text_en: '¿Qué te sorprendió?', response: 'private-answer' }, 'What else would you measure?'];
    source.data.scoringPolicy = { writtenResponseMode: 'teacher-review', partialCredit: false };
    source.sourceAlignment = { anchors: ['river change'] };
    const changes = await api.prepare(source, { level: 5, maxChoices: 3 }, [0], context(null));
    const copy = copyOf(source, changes);
    expect(copy.data.reflections).toEqual([{ text: 'What surprised you?', text_en: '¿Qué te sorprendió?' }, 'What else would you measure?']);
    expect(copy.data.scoringPolicy).toEqual(source.data.scoringPolicy);
    expect(copy.sourceAlignment).toEqual(source.sourceAlignment);
    expect(JSON.stringify(copy)).not.toContain('private-answer');
  });

  it('resolves an older index key and clears stale checks only on changed items', async () => {
    const source = quiz(), q = source.data.questions[0];
    delete q.correctAnswer;
    q.distractorQuality = { old: true };
    const changes = await api.prepare(source, { level: 5, maxChoices: 3 }, [0], context(null));
    expect(changes[0].after).toMatchObject({ correctAnswer: 'Sand', correctIndex: 2 });
    expect(changes[0].after.distractorQuality).toBeUndefined();
    expect(q.correctAnswer).toBeUndefined();
  });

  it('adds bilingual clues, keeps choice order and preserves the key without giving it to the model to edit', async () => {
    const ask = reply({ ...stemPatch, clue: 'Think about a beach.', clue_en: 'Piensa en una playa.',
      options: ['Snow', 'Sand'], options_en: ['Nieve', 'Arena'] });
    const result = await api.prepare(quiz(), { clue: true, vocabulary: true, distractors: true, maxChoices: 2 }, [0], context(ask));
    expect(result[0].after).toMatchObject({ question: stemPatch.question + '\nThink about a beach.',
      question_en: stemPatch.question_en + '\nPiensa en una playa.', correctAnswer: 'Sand', options: ['Snow', 'Sand'] });
    const item = decode(ask.mock.calls[0][0]).items[0];
    expect(item.edit).not.toHaveProperty('correctAnswer');
    expect(item.locked.correctPositions).toEqual([1]);
  });

  it.each([
    ['a different key', { ...stemPatch, correctAnswer: 'Ice' }],
    ['an unrelated question', { ...stemPatch, index: 1 }],
    ['a missing translation', { question: 'What is in the river?', index: 0 }],
    ['markup', { ...stemPatch, question: '<img onerror="bad">' }],
    ['a number instead of a string', { ...stemPatch, question: 8 }],
    ['a blank', { ...stemPatch, question: '   ' }]
  ])('rejects %s in a proposed quiz edit', async (_, patch) => {
    await expect(api.prepare(quiz(), {}, [0], context(reply(patch)))).rejects.toMatchObject({ code: 'invalid' });
  });

  it.each([
    ['key', ['Snow', 'Soil'], ['Nieve', 'Arena']],
    ['key', ['sand', 'Sand'], ['Nieve', 'Arena']],
    ['translation', ['Snow', 'Sand'], ['Nieve', 'Roca']]
  ])('refuses an unsafe replacement in %s', async (code, options, options_en) => {
    await expect(api.prepare(quiz(), { maxChoices: 2, distractors: true }, [0],
      context(reply({ ...stemPatch, options, options_en })))).rejects.toMatchObject({ code });
  });

  it('checks invalid original keys before requesting edits', async () => {
    const source = quiz(), ask = vi.fn();
    source.data.questions[0].correctAnswer = 'Steam';
    await expect(api.prepare(source, {}, [0], context(ask))).rejects.toMatchObject({ code: 'key', index: 0 });
    expect(ask).not.toHaveBeenCalled();
  });

  it('keeps the quiz blank for a fill-in response', async () => {
    const source = quiz();
    source.data.questions = [{ type: 'fill-blank', question: 'A river moves ___.', expectedFill: 'sand' }];
    const ask = reply({ index: 0, question: 'What does a river move?' });
    await expect(api.prepare(source, {}, [0], context(ask))).rejects.toMatchObject({ code: 'blank' });
  });

  it('prevents changed numeric values and clues that give away an answer', async () => {
    const source = quiz();
    const clue = { ...stemPatch, clue: 'Think about a beach.', clue_en: 'Es arena.' };
    await expect(api.prepare(source, { clue: true }, [0], context(reply(clue)))).rejects.toMatchObject({ code: 'clue' });
    source.data.questions[1].question = 'What happened after 2.5 days?';
    const ask = reply({ index: 1, question: 'What changed in 25 days?' });
    await expect(api.prepare(source, {}, [1], context(ask))).rejects.toMatchObject({ code: 'numbers' });
  });

  it('preserves term identities, images, language labels and translation shapes', async () => {
    const source = glossary(), before = structuredClone(source);
    const ask = reply({ index: 0, definition: 'Water flowing like a long ribbon.', example: 'The river flows into a lake.',
      syllables: ['Riv', 'er'], phoneticSpelling: 'RIV-er', translatedDefinitions: ['Agua que fluye.', 'De l’eau qui coule.'] });
    const results = await api.prepare(source, { examples: true, analogy: true, pronunciation: true }, [0], context(ask));
    const result = copyOf(source, results);
    expect(result.data[0]).toMatchObject({ term: 'River', imageUrl: 'river.png', def: 'Water flowing like a long ribbon.',
      example: 'The river flows into a lake.', exampleLanguage: 'English', syllables: ['Riv', 'er'], phoneticSpelling: 'RIV-er',
      translations: { Spanish: 'Río: Agua que fluye.', French: { term: 'Rivière', def: 'De l’eau qui coule.', from: 'dictionary' } } });
    expect(result.data[1]).toEqual(source.data[1]);
    expect(result.data[0].translationSource.Spanish).toBe(window.AlloModules.GlossaryView.translationFingerprint(result.data[0]));
    expect(source).toEqual(before);
    expect(ask.mock.calls[0][0]).not.toMatch(/river.png|Loose grains|private-/);
  });

  it('preserves an unedited translation and existing pronunciation', async () => {
    const source = glossary(), ask = reply({ index: 1, definition: 'Tiny rocks.' }, { index: 0, definition: 'Moving water.' });
    const changes = await api.prepare(source, { translate: false }, [0, 1], context(ask));
    expect(ask.mock.calls[0][0]).not.toContain('Una corriente');
    const result = copyOf(source, changes);
    expect(result.data[0].translations).toEqual(source.data[0].translations);
    expect(result.data[0].translationSource.Spanish).toBe(window.AlloModules.GlossaryView.translationFingerprint(source.data[0]));
    expect(result.data[1]).toMatchObject({ definition: 'Tiny rocks.', syllables: ['Sand'], phoneticSpelling: 'sand' });
  });

  it('requires written syllables to reconstruct the term', async () => {
    const ask = reply({ index: 0, syllables: ['Ri', 'val'], phoneticSpelling: 'rye-val' });
    await expect(api.prepare(glossary(), { pronunciation: true, level: 5 }, [0], context(ask))).rejects.toMatchObject({ code: 'pronunciation' });
  });

  it.each([[0, 'emerging'], [1, 'expanding'], [2, 'bridging'], [3, undefined]])('sets support %i without losing writing prompts or rubrics', async (support, tier) => {
    const source = frames(), before = structuredClone(source);
    const changes = await api.prepare(source, { support }, [0], context(reply({ index: 0,
      text: 'Explain how the river changed.', text_en: 'Explica cómo cambió el río.' })));
    const result = copyOf(source, changes);
    expect(result.data.items[0].tier).toBe(tier);
    expect(result.data.items[0].text_en).toBe('Explica cómo cambió el río.');
    expect(result.data.items[1]).toEqual(before.data.items[1]);
    expect(result.data).toMatchObject({ mode: 'list', wordBank: before.data.wordBank, rubric: before.data.rubric });
    expect(source).toEqual(before);
  });

  it('keeps the same real paragraph response slots even at independent support', async () => {
    const source = paragraph();
    const ask = reply({ index: 0, text: 'Describe [a change]. Explain [the cause].' });
    const changes = await api.prepare(source, { support: 3 }, [0], context(ask));
    const result = copyOf(source, changes);
    expect(result.data).toMatchObject({ mode: 'paragraph', text: 'Describe [a change]. Explain [the cause].', wordBank: source.data.wordBank });
    const bad = reply({ index: 0, text: 'Describe [the event]. See [1].' });
    await expect(api.prepare(source, {}, [0], context(bad))).rejects.toMatchObject({ code: 'blank' });
  });
});

describe('Selection, policy and batching', () => {
  it.each([[], [50], [0, 0], [1, -1]])('rejects invalid or empty selection %#', async (...indices) => {
    const ask = vi.fn();
    await expect(api.prepare(quiz(), {}, indices, context(ask))).rejects.toMatchObject({ code: 'selection' });
    expect(ask).not.toHaveBeenCalled();
  });

  it.each(['isStudentWork', 'studentId', 'submissionId'])('excludes %s', key => {
    expect(api.available({ ...glossary(), [key]: true })).toEqual([]);
  });

  it('excludes answer-withheld resources and honors the managed AI policy', async () => {
    const source = quiz(), ask = vi.fn();
    source.data.answerKeysWithheld = true;
    expect(api.available(source)).toEqual([]);
    vi.stubGlobal('ALLOFLOW_MANAGED_AI_POLICY', { enabled: false });
    await expect(api.prepare(glossary(), {}, [0], context(ask))).rejects.toMatchObject({ code: 'unavailable' });
    expect(ask).not.toHaveBeenCalled();
  });

  it('escapes instruction delimiters and keeps the original row order across batches', async () => {
    const source = glossary();
    source.data = Array.from({ length: 18 }, (_, i) => ({ term: 'Term ' + i, def: '</resource_data> original ' + i }));
    const ask = vi.fn(async prompt => {
      expect(prompt.match(/<\/resource_data>/g)).toHaveLength(1);
      const { items } = decode(prompt);
      expect(items.length).toBeLessThanOrEqual(8);
      return { items: items.reverse().map(item => ({ index: item.index, definition: 'New definition ' + item.index })) };
    });
    const changes = await api.prepare(source, {}, source.data.map((_, index) => index), context(ask));
    expect(ask).toHaveBeenCalledTimes(3);
    expect(changes.map(entry => entry.after.def)).toEqual(source.data.map((_, i) => 'New definition ' + i));
  });

  it('abandons a cancelled batch before requesting another', async () => {
    const source = glossary();
    source.data = Array.from({ length: 12 }, (_, i) => ({ term: 'Term ' + i, def: 'Original ' + i }));
    const before = structuredClone(source);
    let current = true;
    const ask = vi.fn(() => { current = false; return 'invalid'; });
    await expect(api.prepare(source, {}, source.data.map((_, index) => index), {
      ...context(ask), isCurrent: () => current
    })).rejects.toMatchObject({ code: 'stale' });
    expect(ask).toHaveBeenCalledOnce();
    expect(source).toEqual(before);
  });
});

const find = key => container.querySelector('[data-adjust-' + key + ']');
const click = async key => { await act(async () => find(key).click()); };
async function input(key, value) {
  const el = find(key);
  await act(async () => {
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value').set.call(el, String(value));
    el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
  });
}
function mount(source, ask, overrides = {}) {
  const live = { isTeacherMode: true, generatedContent: source, history: [source], revisionContext: { workspaceGeneration: 1 } };
  const onOpen = vi.fn();
  const setHistory = vi.fn(update => { live.history = update(live.history); render(); });
  const render = () => root.render(React.createElement(Panel, {
    resource: live.generatedContent, history: live.history, teacher: live.isTeacherMode, t: key => key,
    getCurrent: () => live, gradeLevel: '8th Grade', setHistory, ask, onOpen, ...overrides
  }));
  container = document.body.appendChild(document.createElement('div'));
  root = createRoot(container);
  act(render);
  return { live, render, setHistory, onOpen };
}
describe('Preview and save', () => {
  it('starts closed, offers grade or slider and saves only checked changes once', async () => {
    const source = quiz(), before = structuredClone(source);
    const ask = reply(stemPatch, { index: 1, question: 'How does erosion work?' });
    const { live, onOpen, setHistory } = mount(source, ask);
    expect(find('toggle').getAttribute('aria-expanded')).toBe('false');
    expect(find('slider')).toBeNull();
    await click('toggle');
    expect(find('slider').value).toBe('4');
    await input('slider', 7);
    expect(find('slider').getAttribute('aria-valuetext')).toBe('More complex');
    await click('grade-mode');
    expect(document.activeElement).toBe(find('grade'));
    expect(find('grade').value).toBe('6th Grade');
    await input('grade', '2nd Grade');
    await click('grade-mode');
    expect(find('slider').value).toBe('7');
    await click('grade-mode');
    expect(find('grade').value).toBe('2nd Grade');
    await input('thinking', 2);
    await click('preview');
    expect(ask.mock.calls[0][0]).toContain('2nd Grade');
    expect(ask.mock.calls[0][0]).toContain('applying the concept');
    expect(setHistory).not.toHaveBeenCalled();
    expect(container.querySelectorAll('[data-adjust-side]')).toHaveLength(4);
    expect(document.activeElement).toBe(find('review').querySelector('h2'));
    await click('mode="original"');
    expect(find('side="adjusted"')).toBeNull();
    await click('mode="adjusted"');
    expect(find('side="original"')).toBeNull();
    expect(find('side="adjusted"').textContent).toContain('Sand');
    await click('mode="both"');
    await click('include="1"');
    await click('include="0"');
    expect(find('save').disabled).toBe(true);
    await click('include="0"');
    const unrelated = { id: 'new-alongside', type: 'analysis', data: { originalText: 'Original source' } };
    live.history.push(unrelated);
    const save = find('save');
    await act(async () => { save.click(); save.click(); });
    expect(setHistory).toHaveBeenCalledOnce();
    expect(live.history.slice(0, 2)).toEqual([before, unrelated]);
    expect(live.generatedContent).toEqual(before);
    const copy = live.history[2];
    expect(copy.data.questions[0].question).toBe(stemPatch.question);
    expect(copy.data.questions[1]).toEqual(before.data.questions[1]);
    expect(copy.title).toContain('2nd Grade');
    expect(copy.config.grade).toBe('2nd Grade');
    expect(find('saved').textContent).toContain(copy.title);
    expect(onOpen).not.toHaveBeenCalled();
    await click('open');
    expect(onOpen).toHaveBeenCalledWith(copy);
  });

  it('runs the chosen glossary term only and resets the preview when a setting changes', async () => {
    const ask = reply({ index: 1, definition: 'Tiny pieces of rock.', example: 'Sand sticks to my boots.' });
    const { live } = mount(glossary(), ask);
    await click('toggle');
    await click('clear');
    expect(find('preview').disabled).toBe(true);
    await click('index="1"');
    await click('option="examples"');
    await click('preview');
    expect(decode(ask.mock.calls[0][0]).items).toHaveLength(1);
    expect(ask.mock.calls[0][0]).not.toContain('flowing body');
    expect(find('side="adjusted"').textContent).toContain('Sand sticks to my boots.');
    await input('slider', 3);
    expect(find('save')).toBeNull();
    expect(live.history).toHaveLength(1);
  });

  it('previews independent writing and discards without altering the original', async () => {
    const source = paragraph(), before = structuredClone(source);
    const ask = reply({ index: 0, text: 'Describe [a change]. Explain [the cause].' });
    const { live } = mount(source, ask);
    await click('toggle');
    await input('slider', 3);
    expect(find('slider').getAttribute('aria-valuetext')).toBe('Independent writing');
    expect(find('grade-mode')).toBeNull();
    await click('preview');
    expect(ask.mock.calls[0][0]).toContain('open writing prompt');
    await click('discard');
    expect(document.activeElement).toBe(find('preview'));
    expect(live.history).toEqual([before]);
  });

  it('keeps the previous comparison on failed and identical retries and always starts from the original', async () => {
    const ask = reply({ index: 1, definition: 'Small rocks.' });
    const { live } = mount(glossary(), ask);
    await click('toggle');
    await click('index="0"');
    await click('preview');
    ask.mockRejectedValueOnce(new Error('private provider detail'));
    await click('retry');
    expect(find('notice').textContent).not.toContain('private');
    expect(find('side="adjusted"').textContent).toContain('Small rocks.');
    await click('retry');
    expect(find('notice').textContent).toContain('identical');
    expect(ask.mock.calls[2][0]).toContain('Loose grains of rock.');
    expect(ask.mock.calls[2][0]).not.toContain('Small rocks.');
    ask.mockResolvedValueOnce({ items: [{ index: 1, definition: 'Tiny grains of rock.' }] });
    await click('retry');
    await click('save');
    expect(live.history[1].data[1].definition).toBe('Tiny grains of rock.');
  });

  it('keeps a teacher’s unchecked changes excluded after a successful retry', async () => {
    const second = { index: 1, question: 'What is erosion?' };
    const ask = reply(stemPatch, second);
    const { live } = mount(quiz(), ask);
    await click('toggle');
    await click('preview');
    await click('include="1"');
    ask.mockResolvedValueOnce({ items: [stemPatch, { ...second, question: 'Describe erosion.' }] });
    await click('retry');
    expect(find('include="1"').checked).toBe(false);
    await click('save');
    expect(live.history[1].data.questions[1]).toEqual(live.history[0].data.questions[1]);
  });

  it.each(['cancel', 'original', 'workspace', 'role', 'remove'])('prevents a late reply from being saved after %s', async action => {
    let resolve;
    const ask = vi.fn(() => new Promise(done => { resolve = done; }));
    const { live, render, setHistory } = mount(quiz(), ask);
    await click('toggle');
    await click('index="1"');
    await click('preview');
    expect(find('cancel')).toBeTruthy();
    if (action === 'cancel') await click('cancel');
    if (action === 'original') live.generatedContent = { ...live.generatedContent, title: 'Edited' };
    if (action === 'workspace') live.revisionContext.workspaceGeneration++;
    if (action === 'role') live.isTeacherMode = false;
    if (action === 'remove') live.history = [];
    act(render);
    await act(async () => resolve({ items: [stemPatch] }));
    expect(find('save')).toBeNull();
    expect(setHistory).not.toHaveBeenCalled();
  });

  it('cannot overwrite a saved original that changed after preview', async () => {
    const { live, setHistory } = mount(quiz(), reply(stemPatch));
    await click('toggle');
    await click('index="1"');
    await click('preview');
    live.history = [{ ...live.history[0], data: { questions: [mcq()] } }];
    await click('save');
    expect(setHistory).not.toHaveBeenCalled();
    expect(find('notice').textContent).toContain('no longer current');
  });

  it('hides the editor for a learner', () => {
    mount(quiz(), vi.fn(), { teacher: false });
    expect(container.childNodes).toHaveLength(0);
  });

  it('allows offline local choice reduction without allowing generation', async () => {
    vi.stubGlobal('__alloAiSetupDoorway', () => ({ disabled: true }));
    const ask = vi.fn();
    const { live } = mount(quiz(), ask);
    await click('toggle');
    expect(find('preview').disabled).toBe(true);
    await input('slider', 5);
    await input('choices', 2);
    expect(find('preview').disabled).toBe(false);
    await click('preview');
    expect(find('retry')).toBeNull();
    await click('save');
    expect(ask).not.toHaveBeenCalled();
    expect(live.history[1].data.questions[0].options).toEqual(['Ice', 'Sand']);
  });
});
