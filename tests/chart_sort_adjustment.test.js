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
  for (const file of ['view_resource_context','doc_pipeline','allo_commands','allo_command_context','instructional_context','text_pipeline_helpers','generate_dispatcher']) loadAlloModule(file + '_module.js');
  pipeline = window.AlloModules.createDocPipeline({ addToast() {}, t: key => key, isRtlLang: () => false, updateExportPreview() {}, getDefaultTitle: () => 'Resource', state: {} });
  commands = window.AlloModules.AlloCommands;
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
const context = ask => ({ ask, language: 'English', isCurrent: () => true });
const copy = (source, changes, settings = {}, id = 'new-id') => api.makeCopy(source, changes, 'New resource', id, settings);
const local = (source, settings, indexes = api.available(source).map(e => e.index)) =>
  api.prepare(source, settings, indexes, { ...context(vi.fn()), disabledAI: true });
let pipeline;
const print = (record, teacher = false, settings = {}) => {
  const html = pipeline.generateResourceHTML(record, teacher, {}, { isWorksheet: true, ...settings });
  return new DOMParser().parseFromString(html, 'text/html');
};

const chart = () => resource('anchor-chart', {
  title: 'Water in motion', chartType: 'comparison', interactive: { armed: true, rubric: 'private rubric' },
  studentAnswers: { water: ['private answer'] }, sections: [
    { id: 'river', label: 'River', bullets: ['The river moves 2 stones.', 'Water flows downhill.', 'Two stones stop.'],
      bulletIds: ['r0','r1','r2'], iconUrl: 'river.png', iconAlt: 'A sloping river', iconAltHash: 'ri', diagram: 'map', studentWork: 'private work' },
    { id: 'lake', label: 'Lake', bullets: ['Water is still.', 'Lake water warms.'], iconUrl: 'lake.png', iconAlt: 'Still water' }
  ]
});
const sort = () => resource('concept-sort', {
  categories: [{ id: 'low', label: 'Shallow', description: 'You can see the bottom.' },
    { id: 'high', label: 'Deep' }, { id: 'both', label: 'Both' }],
  items: ['Pool','Stream','Pond','Ocean','Lake','Bay','River','Sea','Cove'].map((content, i) => ({
    id: 'c' + i, content, categoryId: i < 3 ? 'low' : i < 5 ? 'high' : 'both', image: 'photo-' + i + '.png',
    imageAlt: 'Illustration ' + i, imageAltSource: 'author', imageDecorative: false,
    placementReason: 'private reason', currentContainer: 'private placement', score: 12,
    ...(i === 0 ? { askReason: true, explanation: 'This one has steps.' } : {})
  })),
  placementReasons: { c1: 'private reason' }, attempts: 4
});
const answer = (...items) => vi.fn(async () => ({ items }));
const decode = ask => JSON.parse(ask.mock.calls[0][0].split('<resource_data>\n')[1].split('\n</resource_data>')[0]).items;

describe('Adjusting chart sections', () => {
  it('keeps pictures, diagrams, section identity and bullet alignment in an offline reference copy', async () => {
    const src = chart(), before = structuredClone(src);
    const opts = { detail: 1, highlight: true, pointIndices: { 0: 1 } };
    const next = copy(src, await local(src, opts, [0]), opts);
    expect(next.data.sections[0]).toMatchObject({ id: 'river', bullets: ['Water flows downhill.'], bulletIds: ['r1'],
      iconUrl: 'river.png', iconAlt: 'A sloping river', iconAltHash: 'ri', diagram: 'map' });
    expect(next.data.sections[1]).toEqual(src.data.sections[1]);
    expect(next.data.sections[0].keyTerms[0]).toBeTruthy();
    expect(next.data.sections[0].bullets[0]).toContain(next.data.sections[0].keyTerms[0]);
    expect(next.data.interactive).toBeUndefined();
    expect(next.config.retainChartArtwork).toBe(true);
    expect(JSON.stringify(next)).not.toMatch(/private/);
    expect(src).toEqual(before);
    expect(print(next).querySelector('mark')?.textContent).toBe(next.data.sections[0].keyTerms[0]);
  });
  it('projects just the selected point and allows an explicit reading target without relabeling the grade', async () => {
    const src = chart(), opts = { grade: '3rd Grade', detail: 1, worked: 'add', misconception: true, starter: true };
    const ask = answer({ index: 0, bullets: ['The river carries 2 stones.'], worked: 'Fast water rolls a pebble.',
      misconception: 'A river can move a stone even if the stone does not float.', starter: 'I notice…' });
    const next = copy(src, await api.prepare(src, opts, [0], context(ask)), opts);
    expect(decode(ask)).toEqual([{ index: 0, locked: { title: 'Water in motion', heading: 'River' },
      edit: { bullets: ['The river moves 2 stones.'], worked: '', misconception: '', starter: '' } }]);
    expect(ask.mock.calls[0][0]).not.toMatch(/private|lake|downhill|river\.png/i);
    expect(ask.mock.calls[0][0]).toContain('3rd Grade');
    expect(next.config).toMatchObject({ grade: '6th Grade', chartReadingGrade: '3rd Grade' });
    expect(next.data.sections[0].bullets).toHaveLength(4);
    const remove = { worked: 'remove' };
    const clean = copy(next, await local(next, remove), remove, 'second');
    expect(clean.data.sections[0].bullets).toHaveLength(3);
    expect(clean.data.sections[0].bullets).not.toContain('Fast water rolls a pebble.');
    expect(clean.data.sections[0].bullets).toContain('I notice…');
  });
  it('adds depth without changing the original bullets', async () => {
    const src = chart(), opts = { detail: 5 };
    const ask = answer({ index: 1, clarify: 'Less current lets sediment settle.', connect: 'Watch a muddy jar at rest.' });
    const next = copy(src, await api.prepare(src, opts, [1], context(ask)), opts);
    expect(decode(ask)[0].edit).toEqual({ clarify: '', connect: '' });
    expect(next.data.sections[1].bullets.slice(0, 2)).toEqual(src.data.sections[1].bullets);
    expect(next.data.sections[1].bullets).toHaveLength(4);
  });
  it.each([
    [{ bullets: ['The river carries 3 stones.'] }, 'facts'],
    [{ bullets: ['River 2.', 'More.'] }, 'invalid'],
    [{ bullets: ['<img onerror=bad>2'] }, 'invalid'],
    [{ bullets: ['Two 2.'], label: 'Replace chart' }, 'invalid']
  ])('rejects inconsistent replacements %#', async (change, code) => {
    await expect(api.prepare(chart(), { level: 3, detail: 1 }, [0], context(answer({ index: 0, ...change }))))
      .rejects.toMatchObject({ code });
  });
  it('never empties a section on removal or invents content when AI is disabled', async () => {
    const src = chart();
    src.data.sections[0].bullets = ['Example: a mountain stream'];
    await expect(local(src, { worked: 'remove' }, [0])).rejects.toMatchObject({ code: 'chartEmpty' });
    await expect(local(src, { detail: 4 })).rejects.toMatchObject({ code: 'unavailable' });
  });
});

describe('Preparing a concept sort', () => {
  it('reserves unscored examples and keeps all original category keys in a guided six-card copy', async () => {
    const src = sort(), before = structuredClone(src), opts = api.sortPreset(src.data, 'guided');
    const result = copy(src, await local(src, opts), opts);
    expect(result.data.items).toHaveLength(6);
    expect(result.data.categories.map(c => c.sortExample)).toEqual(['Pond','Lake','Cove']);
    expect(result.data.categories[0].sortHint).toBe('You can see the bottom.');
    for (const cat of result.data.categories) {
      expect(cat.sortHint).toBeTruthy();
      expect(result.data.items.some(item => item.categoryId === cat.id)).toBe(true);
      expect(result.data.items.some(item => item.content === cat.sortExample)).toBe(false);
    }
    for (const item of result.data.items) {
      const original = src.data.items.find(i => i.id === item.id);
      expect(item).toMatchObject({ categoryId: original.categoryId, content: original.content, image: original.image, imageAlt: original.imageAlt });
    }
    expect(result.data.items[0]).toMatchObject({ askReason: true, explanation: 'This one has steps.' });
    expect(result.config.conceptItemCount).toBe(6);
    expect(JSON.stringify(result)).not.toMatch(/private|currentContainer|placementReason|attempts/);
    expect(src).toEqual(before);
    const doc = print(result);
    expect(doc.querySelectorAll('.alloflow-cs-strip')).toHaveLength(6);
    expect(doc.querySelectorAll('.alloflow-cs-example')).toHaveLength(3);
    expect(doc.querySelectorAll('.alloflow-cs-hint')).toHaveLength(3);
  });
  it('selects categories explicitly, rotates a practice subset and restores stored images', async () => {
    const src = sort(), opts = { cardCount: 4, pictures: false };
    const a = copy(src, await local(src, opts, [0, 2]), opts);
    const b = copy(src, await local(src, { ...opts, rotate: 1 }, [0, 2]), opts);
    expect(a.data.items).toHaveLength(4);
    expect(a.data.categories.map(c => c.id)).toEqual(['low', 'both']);
    expect(b.data.items.map(c => c.content)).not.toEqual(a.data.items.map(c => c.content));
    expect(print(a).querySelectorAll('.alloflow-cs-image')).toHaveLength(0);
    const shown = copy(a, await local(a, { pictures: true }), { pictures: true }, 'again');
    expect(print(shown).querySelectorAll('.alloflow-cs-image')).toHaveLength(4);
    expect(a.data.items[0].imageAlt).toBe('Illustration 0');
  });
  it('keeps ordinary requests optional and makes only explicit advanced copies require reasons', async () => {
    const src = sort(), opts = api.sortPreset(src.data, 'advanced');
    const result = copy(src, await local(src, opts), opts);
    expect(result.data.requireReasons).toBe(true);
    expect(result.data.hidePictures).toBe(true);
    expect(print(src,false,{ isWorksheet:false }).querySelectorAll('textarea[required]')).toHaveLength(0);
    expect(print(result,false,{ isWorksheet:false }).querySelectorAll('.alloflow-cs-reason textarea[required]')).toHaveLength(9);
    expect(print(result,false,{ assessmentMode:true }).querySelector('[data-category-id].alloflow-cs-strip')).toBeNull();
    expect(print(result).querySelectorAll('[data-cs-ask-reason]')).toHaveLength(9);
    expect(print(result).querySelector('.alloflow-cs-reason-line').textContent).toContain('Required');
    expect(print(result,true).querySelectorAll('.alloflow-cs-ask-reason-key')).toHaveLength(9);
    expect(print(src).querySelector('.alloflow-cs-reason-line').textContent).toContain('Teacher asked');
  });
  it('bounds new cards per category, validates the result and keeps teacher context private', async () => {
    const src = sort(), opts = api.sortPreset(src.data, 'challenging');
    const ask = answer({ index: 0, newCards: ['Puddle'] }, { index: 1, newCards: ['Trench'] });
    const next = copy(src, await api.prepare(src, opts, [0, 1], context(ask)), opts);
    expect(next.data.items).toHaveLength(7);
    expect(next.data.items.find(c => c.content === 'Puddle').categoryId).toBe('low');
    expect(next.data.items.find(c => c.content === 'Trench').categoryId).toBe('high');
    expect(ask.mock.calls[0][0]).not.toMatch(/private|photo-|Cove|This one has steps/);
    expect(new Set(next.data.items.map(c => c.id)).size).toBe(7);
    for (const reply of [['Ocean'], ['Puddle', 'Another']]) {
      await expect(api.prepare(src, opts, [0,1], context(answer({ index: 0, newCards: reply },
        { index: 1, newCards: ['Trench'] })))).rejects.toMatchObject({ code: reply.length === 1 ? 'duplicate' : 'invalid' });
    }
  });
  it('does not disclose examples as answers or drop the last playable card in a small category', async () => {
    const src = sort();
    src.data.items.splice(4,1);
    const opts = api.sortPreset(src.data, 'guided');
    await expect(local(src, opts)).rejects.toMatchObject({ code: 'unavailable' });
    const ask = answer({ index: 1, example: 'Trench' });
    const next = copy(src, await api.prepare(src, opts, [0, 1, 2], context(ask)), opts);
    expect(next.data.items.find(c => c.categoryId === 'high').content).toBe('Ocean');
    expect(next.data.categories[1].sortExample).toBe('Trench');
  });
  it('rejects stale grouping and invalid or insufficient decks', async () => {
    const src = sort();
    await expect(local(src, {}, [0])).rejects.toMatchObject({ code: 'sortCount' });
    await expect(local(src, { cardCount: 2 })).rejects.toMatchObject({ code: 'sortCount' });
    const groups = await local(src, { hints: true });
    groups[0].cards[0].original = src.data.items[3];
    expect(() => copy(src, groups, { hints: true })).toThrow('stale');
    src.data.items[0].categoryId = 'missing';
    expect(api.available(src)).toEqual([]);
    src.data.items[0].categoryId = 'low';
    src.data.items[0].id = src.data.items[1].id;
    expect(api.available(src)).toEqual([]);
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

describe('Making a second copy', () => {
  it.each([
    ['anchor-chart', 'chartReadingGrade', chart, { detail: 1 }],
    ['concept-sort', 'cardReadingGrade', sort, { hints: true }]
  ])('keeps the reading target for a non-wording adjustment to a %s', async (type, key, create, options) => {
    const src = create();
    src.config[key] = '3rd Grade';
    const changed = await local(src, options);
    const second = copy(src, changed, options);
    expect(second.config).toMatchObject({ grade: '6th Grade', [key]: '3rd Grade' });
    const relative = copy(src, changed, { ...options, level: 4 });
    expect(relative.config[key]).toBeUndefined();
    expect(relative.config.grade).toBe('6th Grade');
    expect(src.config[key]).toBe('3rd Grade');
  });
  it('keeps the saved reading target in newly requested explanations without rewriting existing points', async () => {
    const src = chart();
    src.config.chartReadingGrade = '3rd Grade';
    const ask = answer({ index: 0, clarify: 'The moving water pushes the stones.' });
    const [revision] = await api.prepare(src, { detail: 4 }, [0], context(ask));
    expect(ask.mock.calls[0][0]).toContain('Target the reading level of 3rd Grade');
    expect(revision.after.bullets.slice(0,3)).toEqual(src.data.sections[0].bullets);
  });
  it('uses complete vocabulary from the same lesson without treating withheld or unrelated cards as hints', async () => {
    const src = chart(), vocabulary = sort();
    src.data.sections[0].bullets = ['Carbon dioxide + water → sugar and oxygen'];
    vocabulary.data.items[0].content = 'Carbon dioxide';
    const highlight = async () => {
      const [change] = await api.prepare(src, { highlight: true }, [0], { ...context(null), history: [src, vocabulary] });
      return change.after.keyTerms[0];
    };
    expect(await highlight()).toBe('Carbon dioxide');
    vocabulary.data.items[0].selected = false;
    expect(await highlight()).not.toBe('Carbon dioxide');
    delete vocabulary.data.items[0].selected;
    vocabulary.sourceArtifactId = 'different';
    expect(await highlight()).not.toBe('Carbon dioxide');
    vocabulary.sourceArtifactId = src.sourceArtifactId;
    vocabulary.data.answerKeysWithheld = true;
    expect(await highlight()).not.toBe('Carbon dioxide');
  });
});

describe('Reviewing just one copy', () => {
  it('starts at the original level, changes a single chart section, and appends only on save', async () => {
    const src = chart(), { live, onOpen } = mount(src, null);
    await click('toggle');
    expect(find('slider').value).toBe('5');
    expect(find('detail').value).toBe('3');
    expect(find('preview').disabled).toBe(true);
    await input('detail', 1);
    await click('index="1"');
    await input('key-point="0"', 1);
    await click('preview');
    expect(find('review').textContent).toContain('Water flows downhill.');
    expect(live.history).toEqual([src]);
    await click('save');
    expect(live.history).toHaveLength(2);
    expect(live.history[1].data.sections[0].bullets).toEqual(['Water flows downhill.']);
    expect(live.history[1].data.sections[1]).toEqual(src.data.sections[1]);
    await click('open');
    expect(onOpen).toHaveBeenCalledWith(live.history[1]);
  });
  it('limits highlights to the point being edited and stores the reviewed term only in the copy', async () => {
    const src = chart(), { live } = mount(src, null);
    await click('toggle');
    await click('option="highlight"');
    await click('preview');
    await input('word="0-0"', 'ocean');
    expect(find('save').disabled).toBe(true);
    expect(find('word="0-0"').getAttribute('aria-invalid')).toBe('true');
    await input('word="0-0"', 'river');
    await click('save');
    expect(live.history[1].data.sections[0].keyTerms[0]).toBe('river');
    expect(live.history[0]).toEqual(chart());
  });
  it('protects an unsaved review when AlloBot suggests new settings', async () => {
    const adjustmentRef = React.createRef();
    const { live } = mount(sort(), null, { adjustmentRef });
    await click('toggle');
    await input('support', 0);
    await click('preview');
    await input('hint="0"', 'Check the depth.');
    const suggest = async () => act(async () => {
      expect(adjustmentRef.current.open({ support: 'advanced', pictures: 'hide', cards: 8 })).toBe(true);
    });
    await suggest();
    expect(find('proposal').textContent).toContain('Picture cues · Hide');
    expect(find('proposal').textContent).toContain('8 cards to sort');
    await click('keep');
    expect(find('hint="0"').value).toBe('Check the depth.');
    await suggest();
    await click('use');
    expect(find('review')).toBeNull();
    expect(find('support').value).toBe('4');
    expect(live.history).toEqual([sort()]);
  });
  it('allows hint edits and per-card exclusions without allowing empty categories', async () => {
    const src = sort(), { live } = mount(src, null);
    await click('toggle');
    expect(find('support').value).toBe('2');
    await input('support', 0);
    expect(find('plan').textContent).toContain('6 cards');
    await click('preview');
    await input('hint="0"', 'Think about depth.');
    await click('card="0-0"');
    expect(find('card="0-1"').disabled).toBe(true);
    await click('save');
    expect(live.history[1].data.items).toHaveLength(5);
    expect(live.history[1].data.categories[0].sortHint).toBe('Think about depth.');
    expect(live.history[0]).toEqual(sort());
  });
  it('does not apply a preview after changing the workspace or selecting a different source', async () => {
    const src = sort(), { live, setHistory } = mount(src, null);
    await click('toggle');
    await input('support', 1);
    await click('preview');
    live.revisionContext.workspaceGeneration++;
    await click('save');
    expect(setHistory).not.toHaveBeenCalled();
    expect(find('notice').textContent).toMatch(/no longer current/);
  });
  it('offers no controls to students or on submitted or withheld resources', async () => {
    const src = chart();
    mount(src, null, { teacher: false });
    expect(find('toggle')).toBeNull();
    for (const original of [src, sort()]) {
      expect(api.available({ ...original, isStudentWork: true })).toEqual([]);
      expect(api.available({ ...original, submissionId: 'test' })).toEqual([]);
      original.data.answerKeysWithheld = true;
      expect(api.available(original)).toEqual([]);
    }
  });
});
let commands;

const teacher = (overrides = {}) => ({
  commandAudience: 'teacher', isTeacherMode: true, hasSourceOrAnalysis: true, contentLoaded: true,
  adjustmentType: 'anchor-chart', openResourceAdjustments: vi.fn(() => true),
  generateAnchorChart: vi.fn(), generateConceptSort: vi.fn(), setGradeLevel: vi.fn(), ...overrides
});
const askCommand = (ctx, request) => commands.routeUtterance(ctx, request, { preview: true, allowAi: false });

describe('AlloBot adjusts one teacher-selected resource', () => {
  it.each([
    ['anchor-chart', 'Make this anchor chart shorter and highlight key terms', { detail: 'brief', vocabulary: 'highlight' }],
    ['anchor-chart', 'Revise this anchor chart for grade 4 with worked examples', { reading: '4th Grade', examples: 'show' }],
    ['concept-sort', 'Adjust this concept sort to 6 cards with examples', { cards: 6, examples: 'show' }],
    ['concept-sort', 'Make this concept sort guided with six cards and no pictures', { cards: 6, support: 'guided', pictures: 'hide' }],
    ['concept-sort', 'Make this sort advanced without explanations or hints', { support: 'advanced', reasons: 'optional', hints: 'hide' }],
    ['anchor-chart', 'Could you make this chart shorter without any examples?', { detail: 'brief', examples: 'hide' }],
    ['concept-sort', 'Make the concept sort advanced and require reasoning', { support: 'advanced', reasons: 'require' }]
  ])('routes %s locally for review — %s', async (type, request, expected) => {
    const ctx = teacher({ adjustmentType: type });
    const match = await askCommand(ctx, request);
    const commandId = 'adjust_' + type.replace('-', '_');
    expect(match).toMatchObject({ commandId, preview: true, params: expected });
    expect(match.params).toEqual(expected);
    expect(ctx.openResourceAdjustments).not.toHaveBeenCalled();
    expect(commands.getCommandSuggestions(ctx, request, match).map(c => c.commandId)).toEqual([commandId]);
    expect(commands.getCommandContract(commandId)).toMatchObject({ terminal: true, demoSafe: false, interaction: 'interactive' });
    const run = await commands.executeCommand(ctx, commandId, { ...match.params, answerKey: 'bad', title: 'bad', autoSave: true });
    expect(run.handled).toBe(true);
    expect(ctx.openResourceAdjustments).toHaveBeenCalledWith(type, expected);
    expect(ctx.generateAnchorChart).not.toHaveBeenCalled();
    expect(ctx.generateConceptSort).not.toHaveBeenCalled();
    expect(ctx.setGradeLevel).not.toHaveBeenCalled();
  });
  it('never reroutes editing the wrong resource as generation or an automatic plan', async () => {
    const ctx = teacher({ callGemini: vi.fn() });
    const message = 'Adjust this concept sort to 8 cards';
    expect(await askCommand(ctx, message)).toBeNull();
    expect(commands.getCommandSuggestions(ctx, message, null)).toEqual([]);
    expect(await commands.planUtterance(ctx, message)).toBeNull();
    expect(ctx.callGemini).not.toHaveBeenCalled();
    expect(ctx.openResourceAdjustments).not.toHaveBeenCalled();
    expect(ctx.generateConceptSort).not.toHaveBeenCalled();
  });
  it.each(['student', 'independent', 'parent'])('does not expose teacher controls to %s', async commandAudience => {
    const ctx = teacher({ commandAudience, isTeacherMode: commandAudience !== 'student' });
    expect(commands.buildAlloCommands(ctx).some(c => /^(?:adjust_|open_resource_adjustments)/.test(c.id))).toBe(false);
    expect(await askCommand(ctx, 'Adjust this anchor chart')).toBeNull();
    expect(ctx.openResourceAdjustments).not.toHaveBeenCalled();
  });
  it('rejects unsupported, unbounded or invented options', async () => {
    const ctx = teacher({ adjustmentType: 'concept-sort' });
    for (const params of [{ cards: 1 }, { cards: 31 }, { cards: 4.5 }, { support: 'auto assign' }, { reasons: 'yes' }]) {
      expect(await commands.executeCommand(ctx, 'adjust_concept_sort', params)).toMatchObject({ ok: false, needsInput: true });
    }
    expect(ctx.openResourceAdjustments).not.toHaveBeenCalled();
    expect(commands.validateCommandParams('generate_concept_sort', { cards: 2 }).ok).toBe(false);
  });
  it('generates only when asked for new material and applies explicit preferences only to that request', async () => {
    const ctx = teacher();
    const match = await askCommand(ctx, 'Create a guided concept sort with 6 cards without pictures');
    expect(match).toMatchObject({ commandId: 'generate_concept_sort', params: { cards: 6, pictures: 'hide', support: 'guided' } });
    expect(ctx.generateConceptSort).not.toHaveBeenCalled();
    await commands.executeCommand(ctx, match.commandId, match.params, { awaitCompletion: true });
    expect(ctx.generateConceptSort).toHaveBeenCalledWith({ cards: 6, pictures: 'hide', support: 'guided' });
    const chart = await askCommand(ctx, 'Create a brief anchor chart for 3rd grade with examples');
    expect(chart).toMatchObject({ commandId: 'generate_anchor_chart', params: { grade: '3rd Grade', detail: 'brief', examples: 'show' } });
    await commands.executeCommand(ctx, chart.commandId, chart.params, { awaitCompletion: true });
    expect(ctx.generateAnchorChart).toHaveBeenCalledWith(chart.params);
    expect(ctx.setGradeLevel).not.toHaveBeenCalled();
    expect(ctx.openResourceAdjustments).not.toHaveBeenCalled();
  });
  it('keeps agent-proposed preferences grounded in the matching step of a plan', async () => {
    const ctx = teacher({ callGemini: vi.fn(async () => JSON.stringify({
      confidence: 0.93, steps: [
        { commandId: 'generate_anchor_chart', params: { detail: 'brief', grade: '3rd Grade', examples: 'show' } },
        { commandId: 'generate_concept_sort', params: { grade: '3rd Grade', support: 'guided', cards: 6, reasons: 'require' } }
      ] })) });
    const result = await commands.planUtterance(ctx, 'Create a brief anchor chart for grade 3 then make a guided concept sort with 6 cards.');
    expect(result?.map(step => step.params)).toEqual([{ detail: 'brief', grade: '3rd Grade' }, { cards: 6, support: 'guided' }]);
    expect(ctx.generateConceptSort).not.toHaveBeenCalled();
    expect(ctx.setGradeLevel).not.toHaveBeenCalled();
  });
  it('allows opening other eligible resources with no model-supplied options', async () => {
    const ctx = teacher({ adjustmentType: 'math' });
    const cmd = commands.buildAlloCommands(ctx).find(c => c.id === 'open_resource_adjustments');
    expect(cmd).toBeTruthy();
    await commands.executeCommand(ctx, cmd, { grade: '2nd Grade', answers: true });
    expect(ctx.openResourceAdjustments).toHaveBeenCalledWith('math', {});
  });
});

const teacherDeps = (source, extras = {}) => ({
  __live: {}, _alloVoiceInputAvailable: () => false, _alloIsStudentSafeResource: () => true, _alloStudentSafeResources: () => [], _contextualSuggestionRef: {},
  _alloCmdCtxRef: { current: null }, history: [source], inputText: 'A river moves water.', generatedContent: source, activeView: source.type,
  isTeacherMode: true, isStudentLinkMode: false, isIndependentMode: false, isParentMode: false, activeSessionCode: null,
  isProcessing: false, gradeLevel: '7th Grade', targetStandards: [], hasSourceOrAnalysis: true,
  handleGenerate: vi.fn(), setGradeLevel: vi.fn(), setShowUDLGuide: vi.fn(), t: key => key,
  ...extras
});
describe('Native handoff', () => {
  it('opens only the matching mounted editor and preserves any current preview until a new proposal is accepted', async () => {
    const source = sort();
    const adjustmentRef = { current: null };
    const { live, setHistory } = mount(source, null, { adjustmentRef, disabledAI: true });
    const deps = teacherDeps(source, { _resourceAdjustmentRef: adjustmentRef, showUDLGuide: true });
    const ctx = window.AlloModules.AlloCommandContext(deps);
    expect(ctx.adjustmentType).toBe('concept-sort');
    expect(ctx.openResourceAdjustments('anchor-chart', {})).toBe(false);
    await act(async () => { await commands.executeCommand(ctx, 'adjust_concept_sort', { support: 'guided', cards: 6 }); });
    expect(find('support').value).toBe('0');
    expect(find('cards').value).toBe('6');
    expect(deps.setShowUDLGuide).toHaveBeenCalledWith(false);
    await click('preview');
    expect(find('review')).toBeTruthy();
    await act(async () => { await commands.executeCommand(ctx, 'adjust_concept_sort', { support: 'advanced' }); });
    expect(find('proposal')).toBeTruthy();
    expect(find('review')).toBeTruthy();
    await click('use');
    expect(find('review')).toBeNull();
    expect(find('support').value).toBe('4');
    expect(setHistory).not.toHaveBeenCalled();
    expect(deps.handleGenerate).not.toHaveBeenCalled();
    expect(deps.setGradeLevel).not.toHaveBeenCalled();
    live.isTeacherMode = false;
    expect(ctx.openResourceAdjustments('concept-sort', {})).toBe(false);
    expect(window.AlloModules.AlloCommandContext({ ...deps, activeSessionCode: 'room' }).adjustmentType).toBe('');
  });
  it('passes only native one-request settings to generation, preserving usual defaults on the next call', async () => {
    const deps = teacherDeps(sort());
    const ctx = window.AlloModules.AlloCommandContext(deps);
    await ctx.generateConceptSort({ cards: 6, support:'advanced', pictures:'hide', customInstructions:'untrusted' });
    expect(deps.handleGenerate.mock.calls[0][4]).toMatchObject({ rethrowErrors: true, conceptItemCount: 6, conceptImageMode: 'never', sortOptions: { support:'advanced' } });
    expect(JSON.stringify(deps.handleGenerate.mock.calls[0])).not.toContain('untrusted');
    await ctx.generateConceptSort();
    expect(deps.handleGenerate.mock.calls[1][4]).toEqual({ rethrowErrors: true });
    await ctx.generateAnchorChart({ detail: 'brief', examples:'show' });
    expect(deps.handleGenerate.mock.calls[2][4]).toMatchObject({ chartOptions: { detail:'brief', examples:'show' } });
    await ctx.generateAnchorChart();
    expect(deps.handleGenerate.mock.calls[3][4]).toEqual({ rethrowErrors: true });
    expect(deps.setGradeLevel).not.toHaveBeenCalled();
  });
});

describe('Single-request generation profiles', () => {
  function fixture(type, response, extra = {}) {
    const made = [], api = window.AlloModules.GenDispatcher;
    const noop = () => {};
    const deps = new Proxy({
      gradeLevel: '8th Grade', history: [], inputText: 'Water moves through rivers and lakes. Rivers carry sediment.',
      activeUnitId: 'water', selectedReadingSourceId: '', differentiationRange: 'None', leveledTextLanguage: 'English',
      selectedLanguages: [], studentInterests: [], guidedMode: false, guidedStep: 0, standardsInput: '',
      targetStandards: [], standardsPromptString: '', sourceTopic: '', currentUiLanguage: 'English', generatedContent: null,
      audioRef: { current: null }, alloBotRef: { current: null }, GUIDED_STEPS: [], checkAccuracyWithSearch: false,
      callGemini: vi.fn(async () => JSON.stringify(response)), callImagen: vi.fn(async () => ''), addToast: vi.fn(),
      setGeneratedContent: vi.fn(item => { if (item?.type === type) made.push(item); }),
      extractSourceTextForProcessing: text => ({ text, englishBlock: '', isBilingual: false }),
      cleanJson: String, getGroupDifferentiationContext: () => '', getDefaultTitle: kind => kind,
      t: key => key, resolveTranslationPolicy: () => ({ enabled: false, target: 'English' }),
      universalImageStyle: '', conceptSortImageStyle: '', glossaryImageStyle: '', imageGenerationStyle: '',
      glossaryTier2Count: 1, glossaryTier3Count: 0, textFormat: 'Standard Text', leveledTextLength: 'Same as Source',
      keepCitations: false, conceptImageMode: 'auto', conceptItemCount: '', selectedConcepts: [],
      conceptSortCustomInstructions: 'Include local geography.', anchorChartCustomInstructions: 'Focus on river speed.',
      anchorChartType: 'reference', chunkText: text => [text], countWords: text => text.trim().split(/\s+/).length,
      warnLog: noop, debugLog: noop, ...extra
    }, { get: (target, key) => (key in target ? target[key] : noop) });
    const run = options => api.handleGenerate(type, null, false, null, { rethrowErrors: true, ...options }, true, deps);
    return { deps, run, made };
  }
  it('keeps the teacher’s instructions and grade while adding one worked example per section', async () => {
    const src = chart();
    src.data.sections.forEach((s,i) => { s.worked = 'Example ' + i; });
    const { deps, run, made } = fixture('anchor-chart', src.data);
    await run({ chartOptions: { detail: 'key points', examples: 'show' } });
    expect(deps.callGemini.mock.calls[0][0]).toContain('Focus on river speed.');
    expect(deps.callGemini.mock.calls[0][0]).toContain('Use 1 core bullet');
    expect(made.at(-1).data.sections[0].bullets).toEqual(['The river moves 2 stones.', 'Example 0']);
    expect(made.at(-1).data.lessonRef.gradeLevel).toBe('8th Grade');
    expect(deps.gradeLevel).toBe('8th Grade');
  });
  it('preserves grade, image policy and instructions when requiring reasons on a text-only copy', async () => {
    const response = sort().data;
    response.items = response.items.slice(0,6).map(({ id, content, categoryId }) => ({ id, content, categoryId }));
    const { deps, run, made } = fixture('concept-sort', response);
    await run({ sortOptions: { cards: 6, support: 'advanced' } });
    expect(deps.callGemini.mock.calls[0][0]).toContain('Include local geography.');
    expect(deps.callGemini.mock.calls[0][0]).toContain('exactly 6');
    expect(made.at(-1).data).toMatchObject({ requireReasons: true, hidePictures: true });
    expect(deps.callImagen).not.toHaveBeenCalled();
    expect(deps.conceptImageMode).toBe('auto');
  });
  it('uses a requested grade on this chart and keeps the original grade for the next request', async () => {
    const src = chart();
    const { deps, run, made } = fixture('anchor-chart', src.data);
    await run({ grade: '3rd Grade', chartOptions: { detail: 'brief' } });
    expect(made.at(-1).data.lessonRef.gradeLevel).toBe('3rd Grade');
    expect(made.at(-1).data.sections[0].bullets).toHaveLength(2);
    expect(deps.gradeLevel).toBe('8th Grade');
    await run({});
    expect(made.at(-1).data.lessonRef.gradeLevel).toBe('8th Grade');
    expect(made.at(-1).data.sections[0].bullets).toHaveLength(3);
  });
  it('keeps guided models and recognition cues separate from the requested number of playable cards', async () => {
    const response = sort().data;
    response.items = response.items.slice(0,6).map(({ id, content, categoryId }) => ({ id, content, categoryId }));
    response.categories.forEach((c,i) => { c.sortExample = 'Model ' + i; c.sortHint = 'Use clue ' + i; });
    const { run, made } = fixture('concept-sort', response);
    await run({ sortOptions: { support: 'guided', cards: 6, pictures: 'hide' } });
    expect(made.at(-1).data.items).toHaveLength(6);
    expect(made.at(-1).data.categories.map(c => [c.sortExample,c.sortHint,c.hintOnDemand]))
      .toEqual([0,1,2].map(i => ['Model ' + i, 'Use clue ' + i, false]));
  });
  it('prevents a generated worked example from duplicating a playable item', async () => {
    const response = sort().data;
    response.categories.forEach(c => { c.sortExample = 'Ocean'; c.sortHint = 'Use the label.'; });
    const { run, made } = fixture('concept-sort', response);
    await expect(run({ sortOptions: { support: 'guided', cards: 9 } })).rejects.toThrow();
    expect(made).toHaveLength(0);
  });
});
