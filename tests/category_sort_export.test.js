// Student sorts for the Fishbone, Frayer Model, Story Map, Problem Solution, concept map,
// See-Think-Wonder, CER and outline exports (one group per branch, as the app's sort games), and
// what the Word and ePub exports make of a student sort or flow chart activity: the printed
// version, the chosen answers, and never the answer key.
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createRequire } from 'node:module';
import { JSDOM, VirtualConsole } from 'jsdom';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const { parse } = require('@babel/parser');
const ROOT = process.cwd();
const read = (file) => readFileSync(resolve(ROOT, file), 'utf8');
const mdDir = resolve(ROOT, 'desktop/web-app/node_modules');

let pipeline;
let inboxMeta;

const cardId = (text) => {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
  return 'c' + (h >>> 0).toString(36);
};

const fishbone = { type: 'outline', id: 'fb-late', title: 'Late homework', data: {
  main: 'Late homework', structureType: 'Fishbone',
  branches: [
    { title: 'People', items: ['Too many activities', 'Forgot the task'] },
    { title: 'Methods', items: ['No planner', 'Started late'] },
    { title: 'Materials', items: ['Lost worksheet'] },
    { title: 'Environment', items: ['Noisy room', { text: 'No quiet space' }] },
  ],
} };
const frayer = { type: 'outline', id: 'fr-photo', title: 'Word study', data: {
  main: 'Photosynthesis', main_en: 'Photosynthesis', structureType: 'Frayer Model',
  branches: [
    { title: 'Definition', items: ['How plants turn light into food'] },
    { title: 'Characteristics', items: ['Needs sunlight', 'Makes oxygen'] },
    { title: 'Examples', items: ['A leaf in the sun', 'Algae in a pond'] },
    { title: 'Non-Examples', items: ['A rock warming up', 'A fire burning'] },
  ],
} };
const storyMap = { type: 'outline', id: 'sm-kite', title: 'Story', data: {
  main: 'The Lost Kite', structureType: 'Story Map',
  branches: [
    { title: 'Exposition', items: ['Maya gets a red kite'] },
    { title: 'Rising Action', items: ['The wind grows stronger', 'The string slips'] },
    { title: '', items: ['The kite lands in a tall tree'] },
    { title: 'Falling Action', items: ['Neighbours bring a ladder'] },
    { title: 'Resolution', items: ['Maya flies the kite again'] },
  ],
} };
const problemSolution = { type: 'outline', id: 'ps-trash', title: 'Problem and solution', data: {
  main: 'Too much cafeteria trash', structureType: 'Problem Solution',
  branches: [
    { title: 'Compost bins', items: ['Collect food scraps', 'Students sort at the bins'] },
    { title: 'Reusable trays', items: ['Wash trays each day'] },
    { title: 'Expected Outcome', items: ['Half the trash by spring'] },
  ],
} };
const conceptMap = { type: 'outline', id: 'cm-cells', title: 'Cells', data: {
  main: 'Cells', structureType: 'Key Concept Map',
  branches: [
    { title: 'Nucleus', items: ['Holds DNA'] },
    { title: 'Membrane', items: ['Lets some things in'] },
    { title: 'Mitochondria', items: ['Releases energy'] },
  ],
} };
const seeThinkWonder = { type: 'outline', id: 'stw-photo', title: 'Photo study', data: {
  main: 'A crowded harbour', structureType: 'See-Think-Wonder',
  branches: [
    { title: '', items: ['Many small boats'] },
    { title: 'Think', items: ['It is a fishing town'] },
    { title: 'Wonder', items: ['Where do the boats go?'] },
  ],
} };
const cer = { type: 'outline', id: 'cer-ice', title: 'Argument', data: {
  main: 'Ice melts faster on metal', structureType: 'Claim-Evidence-Reasoning',
  branches: [
    { title: 'Claim', items: ['Metal melts ice faster than plastic'] },
    { title: 'Evidence', items: ['The cube on metal melted in 4 minutes'] },
    { title: 'Reasoning', items: ['Metal conducts heat to the ice'] },
  ],
} };
// An outline saved without a type is a Structured Outline, in the app and the export.
const outline = { type: 'outline', id: 'ol-water', title: 'Notes', data: {
  main: 'The water cycle',
  branches: [
    { title: 'Evaporation', items: ['Sun heats the ocean'] },
    { title: 'Condensation', items: ['Clouds form'] },
  ],
} };
const bread = { type: 'outline', id: 'pf-bread', title: 'Bread', data: {
  main: 'Making Bread', structureType: 'Process Flow / Sequence',
  branches: [
    { title: 'Mix the flour and water', items: ['Use warm water'] },
    { title: 'Knead the dough' },
    { title: 'Let it rise' },
    { title: 'Shape the loaf' },
    { title: 'Bake for 30 minutes' },
  ],
} };

const render = (item, cfg, isTeacher = false) => pipeline.generateResourceHTML(item, isTeacher, {}, cfg);
const docOf = (html) => new JSDOM(html).window.document;
const sortCards = (doc) => [...doc.querySelectorAll('.alloflow-venn-card')].map((card) => {
  const select = card.querySelector('select');
  return {
    text: card.querySelector('.alloflow-venn-card-button').textContent.trim(),
    answer: card.getAttribute('data-answer-zone'),
    key: select && select.getAttribute('data-allo-response-key'),
  };
});
const zoneTitles = (doc) => [...doc.querySelectorAll('[data-venn-place-zone]')].map((b) => b.getAttribute('data-venn-zone-label'));
const answerRuns = (answers) => answers.filter((a, i) => i === 0 || answers[i - 1] !== a).length;
const studentPack = (items, extra = {}) => pipeline.generateFullPackHTML(items, 'Pack', false, {}, {
  includeOutline: true, organizerExportMode: 'activity', includeTeacherKey: false, annotations: [], ...extra,
});

function runtimeDom(html) {
  const errors = [];
  const virtualConsole = new VirtualConsole();
  virtualConsole.on('jsdomError', (error) => {
    const message = String(error?.stack || error?.message || error || '');
    if (/SyntaxError|Uncaught/i.test(message)) errors.push(message);
  });
  const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://example.test/category-sort.html?nickname=TestLearner', virtualConsole });
  return { dom, errors };
}
async function waitForRuntime(dom) {
  await new Promise((done) => {
    if (dom.window.document.readyState === 'complete') dom.window.setTimeout(done, 0);
    else dom.window.addEventListener('DOMContentLoaded', () => dom.window.setTimeout(done, 0), { once: true });
  });
}
function extractButtonCallbacks(jsxSrc) {
  const ast = parse(jsxSrc, { sourceType: 'script', plugins: ['jsx'] });
  const callbacks = [];
  (function visit(node) {
    if (!node || typeof node !== 'object') return;
    if (node.type === 'JSXElement' && node.openingElement?.name?.name === 'button') {
      const attr = node.openingElement.attributes.find((a) => a.name?.name === 'onClick');
      if (attr?.value?.expression) callbacks.push({ text: jsxSrc.slice(node.start, node.end), code: jsxSrc.slice(attr.value.expression.start, attr.value.expression.end) });
    }
    for (const [k, v] of Object.entries(node)) {
      if (k === 'start' || k === 'end' || k === 'loc') continue;
      if (Array.isArray(v)) v.forEach(visit);
      else if (v && typeof v === 'object') visit(v);
    }
  })(ast);
  return callbacks;
}
const between = (src, start, end) => {
  const a = src.indexOf(start);
  const b = src.indexOf(end, a);
  if (a < 0 || b < 0) throw new Error('markers not found: ' + start);
  return src.slice(a, b);
};

beforeAll(() => {
  const React = require(resolve(mdDir, 'react'));
  globalThis.React = window.React = React;
  globalThis.ReactDOM = window.ReactDOM = require(resolve(mdDir, 'react-dom'));
  loadAlloModule('utils_pure_module.js');
  loadAlloModule('module_scope_extras_module.js');
  loadAlloModule('doc_pipeline_module.js');
  loadAlloModule('export_module.js');
  loadAlloModule('view_submission_inbox_module.js');
  const stub = async () => '{}';
  pipeline = window.AlloModules.createDocPipeline({
    callGemini: stub, callGeminiVision: stub, callImagen: async () => null,
    addToast: () => {}, t: (k) => k, isRtlLang: () => false,
    updateExportPreview: () => {}, getDefaultTitle: () => 'Document', state: {},
  });
  inboxMeta = window.AlloModules.SubmissionInbox._meta;
}, 60000);

afterEach(() => {
  vi.restoreAllMocks();
  delete window.JSZip;
  delete window.PptxGenJS;
});

describe('Fishbone, Frayer Model and Story Map student sorts in the HTML export', () => {
  it('sorts a fishbone\'s causes onto its bones, with answer keys that name cards by their text', () => {
    const doc = docOf(render(fishbone, { organizerExportMode: 'activity' }));
    const root = doc.querySelector('.alloflow-venn-activity');
    expect(root.getAttribute('data-allo-organizer-sort')).toBe('fishbone');
    expect(zoneTitles(doc)).toEqual(['People', 'Methods', 'Materials', 'Environment']);
    expect(root.querySelector('.alloflow-venn-digital-zones-c2')).toBeTruthy();
    const cards = sortCards(doc);
    const want = { 'Too many activities': 'group1', 'Forgot the task': 'group1', 'No planner': 'group2', 'Started late': 'group2', 'Lost worksheet': 'group3', 'Noisy room': 'group4', 'No quiet space': 'group4' };
    expect(Object.fromEntries(cards.map((c) => [c.text, c.answer]))).toEqual(want);
    cards.forEach((c) => expect(c.key).toBe(`fb-late:organizer:${cardId(c.text)}:placement`));
    // Dealt out of answer order, the same way every time.
    expect(answerRuns(cards.map((c) => c.answer))).toBeGreaterThan(4);
    expect(sortCards(docOf(render(fishbone, { organizerExportMode: 'activity' })))).toEqual(cards);
    expect(root.querySelector('.alloflow-venn-screen-instructions').textContent).toContain('move it into the group where it belongs');
    expect(root.querySelector('.alloflow-venn-print-directions').textContent).toBe('Cut out the cards, then place each one in the correct box.');
    const board = root.querySelector('.alloflow-org-print-boxes.alloflow-org-print-boxes-c2');
    expect([...board.querySelectorAll('.alloflow-org-print-heading')].map((h) => h.textContent)).toEqual(['People', 'Methods', 'Materials', 'Environment']);
    expect(board.getAttribute('aria-label')).toBe('Blank chart with the boxes People, Methods, Materials, Environment');
    // The completed fishbone is not in a student copy.
    expect(doc.querySelector('.fishbone-print-wrapper')).toBeNull();
    // The problem is the section title here, so it is not repeated above the sort.
    expect(root.querySelector('.alloflow-org-sort-topic')).toBeNull();
  });

  it('sorts a Frayer model into its four squares and a story map into its stages, under the word or story', () => {
    const fr = docOf(render(frayer, { organizerExportMode: 'activity' }));
    expect(fr.querySelector('[data-allo-organizer-sort]').getAttribute('data-allo-organizer-sort')).toBe('frayer');
    expect(zoneTitles(fr)).toEqual(['Definition', 'Characteristics', 'Examples', 'Non-Examples']);
    expect(fr.querySelector('.alloflow-venn-digital-zones-c2')).toBeTruthy();
    expect(fr.querySelector('.alloflow-org-sort-topic').textContent).toContain('Photosynthesis');
    expect(sortCards(fr)).toHaveLength(7);
    expect(fr.querySelector('.frayer-print-wrapper')).toBeNull();

    const sm = docOf(render(storyMap, { organizerExportMode: 'activity' }));
    expect(sm.querySelector('[data-allo-organizer-sort]').getAttribute('data-allo-organizer-sort')).toBe('story-map');
    // An untitled stage takes its place in the narrative arc as its name.
    expect(zoneTitles(sm)).toEqual(['Exposition', 'Rising Action', 'Climax', 'Falling Action', 'Resolution']);
    expect(sm.querySelector('.alloflow-venn-digital-zones-c3')).toBeTruthy();
    expect(sm.querySelector('.alloflow-org-print-boxes-c3')).toBeTruthy();
    expect(sm.querySelector('.alloflow-org-sort-topic').textContent.trim()).toBe('The Lost Kite');
    expect(sortCards(sm).find((c) => c.text === 'The kite lands in a tall tree').answer).toBe('group3');
    expect(sm.querySelector('.storymap-print-wrapper')).toBeNull();
  });

  it('keeps the completed organizer when a group is empty or there are too many groups', () => {
    const blankSquare = { type: 'outline', id: 'fr-blank', data: { ...frayer.data, branches: frayer.data.branches.map((b, i) => (i === 2 ? { title: 'Examples', items: [] } : b)) } };
    const blank = docOf(render(blankSquare, { organizerExportMode: 'activity' }));
    expect(blank.querySelector('.alloflow-venn-activity')).toBeNull();
    expect(blank.querySelector('.frayer-print-wrapper')).toBeTruthy();
    // A Frayer with a blank square is already a write-in for the student.
    expect(blank.querySelector('.frayer-print-wrapper textarea')).toBeTruthy();
    const oneBone = { type: 'outline', data: { structureType: 'Fishbone', main: 'X', branches: [{ title: 'People', items: ['A'] }] } };
    const nineBones = { type: 'outline', data: { structureType: 'Fishbone', main: 'X', branches: Array.from({ length: 9 }, (_, i) => ({ title: 'Bone ' + i, items: ['Cause ' + i] })) } };
    for (const item of [oneBone, nineBones]) {
      const doc = docOf(render(item, { organizerExportMode: 'activity' }));
      expect(doc.querySelector('.alloflow-venn-activity')).toBeNull();
      expect(doc.querySelector('.fishbone-print-wrapper')).toBeTruthy();
    }
    expect(docOf(render(fishbone, {})).querySelector('.alloflow-venn-activity')).toBeNull();
  });

  it('follows Both, assessment and teacher copies as the other organizer sorts do', () => {
    for (const [item, wrapper] of [[fishbone, '.fishbone-print-wrapper'], [frayer, '.frayer-print-wrapper'], [storyMap, '.storymap-print-wrapper']]) {
      const both = docOf(render(item, { organizerExportMode: 'both' }));
      const key = both.querySelector('.alloflow-venn-completed-reference.answer-key[data-allo-teacher-only="true"]');
      expect(key.querySelector(wrapper)).toBeTruthy();
      expect([...both.querySelectorAll(wrapper)].filter((n) => !n.closest('[data-allo-teacher-only]'))).toHaveLength(0);
      const text = [...both.querySelectorAll('details.diagram-text-fallback')].filter((n) => !n.closest('[data-allo-teacher-only]'));
      expect(text).toHaveLength(1);
      expect(text[0].textContent).toContain('Sorting activity');
      zoneTitles(both).forEach((z) => expect(text[0].textContent).toContain(z));

      const assessed = docOf(render(item, { organizerExportMode: 'completed', assessmentMode: true }));
      expect(assessed.querySelector('.alloflow-venn-activity')).toBeTruthy();
      expect(assessed.querySelectorAll('[data-answer-zone]')).toHaveLength(0);
      expect(assessed.querySelector('.alloflow-venn-check-button')).toBeNull();
      expect(assessed.querySelector(wrapper)).toBeNull();

      const teacher = docOf(render(item, { organizerExportMode: 'activity' }, true));
      expect(teacher.querySelector(wrapper)).toBeTruthy();
      expect(teacher.querySelector('.alloflow-venn-activity')).toBeNull();
    }
  });

  it('places cards from the Place bar into any of the groups and checks them', async () => {
    const { dom, errors } = runtimeDom(studentPack([fishbone]));
    await waitForRuntime(dom);
    const doc = dom.window.document;
    const root = doc.querySelector('[data-allo-organizer-sort="fishbone"]');
    const card = root.querySelector('[data-venn-bank] .alloflow-venn-card');
    card.querySelector('.alloflow-venn-card-button').click();
    expect([...card.querySelectorAll('.alloflow-venn-quickplace button')].map((b) => b.textContent.trim()))
      .toEqual(['People', 'Methods', 'Materials', 'Environment'].map((z) => 'Place selected item in ' + z));
    // Selecting the card again clears the selection.
    card.querySelector('.alloflow-venn-card-button').click();
    expect(card.querySelector('.alloflow-venn-quickplace')).toBeNull();
    const cards = [...root.querySelectorAll('.alloflow-venn-card')];
    cards.forEach((c, i) => {
      c.querySelector('.alloflow-venn-card-button').click();
      const zone = i === 0 ? (c.getAttribute('data-answer-zone') === 'group1' ? 'group2' : 'group1') : c.getAttribute('data-answer-zone');
      root.querySelector(`[data-venn-place-zone="${zone}"]`).click();
    });
    root.querySelector('.alloflow-venn-check-button').click();
    expect(root.querySelector('.alloflow-venn-status').textContent).toContain('6 of 7 correct. 0 items still in the bank.');
    // Each checked card says right or wrong in words, not only in colour.
    expect(cards[0].querySelector('.alloflow-venn-mark').textContent).toBe('Not this one');
    expect(cards.slice(1).map((c) => c.querySelector('.alloflow-venn-mark').textContent)).toEqual(Array(6).fill('Correct'));
    expect(cards[0].querySelector('.alloflow-venn-card-button').textContent.trim()).not.toContain('Not this one');
    const entries = dom.window.__alloflowSubmissionResponseContract.collectManifest().entries.filter((e) => e.responseType === 'organizer-sort');
    expect(entries).toHaveLength(7);
    root.querySelector('.alloflow-venn-reset-button').click();
    expect(root.querySelectorAll('.alloflow-venn-mark, .is-correct, .is-wrong')).toHaveLength(0);
    expect(errors).toEqual([]);
    dom.window.close();
  });
});

describe('Problem Solution, concept map, See-Think-Wonder, CER and outline student sorts', () => {
  const cases = [
    [problemSolution, 'problem-solution', ['Compost bins', 'Reusable trays'], '.ps-print-wrapper'],
    [conceptMap, 'concept-map', ['Nucleus', 'Membrane', 'Mitochondria'], '.cmap-print-wrapper'],
    [{ ...conceptMap, id: 'mm-cells', data: { ...conceptMap.data, structureType: 'Mind Map' } }, 'concept-map', ['Nucleus', 'Membrane', 'Mitochondria'], '.mindmap-print-wrapper'],
    [seeThinkWonder, 'see-think-wonder', ['See', 'Think', 'Wonder'], '.stw-print-wrapper'],
    [cer, 'cer', ['Claim', 'Evidence', 'Reasoning'], '.cer-print-wrapper'],
    [outline, 'outline', ['Evaporation', 'Condensation'], '.outline-print-wrapper'],
  ];

  it('sorts each card into its solution, branch, box or heading, as the app\'s sort games do', () => {
    for (const [item, kind, zones, wrapper] of cases) {
      const doc = docOf(render(item, { organizerExportMode: 'activity' }));
      const root = doc.querySelector('.alloflow-venn-activity');
      expect([item.id, root && root.getAttribute('data-allo-organizer-sort')]).toEqual([item.id, kind]);
      expect(zoneTitles(doc)).toEqual(zones);
      expect(doc.querySelector(wrapper)).toBeNull();
      sortCards(doc).forEach((c) => expect(c.key).toBe(`${item.id}:organizer:${cardId(c.text)}:placement`));
      // The centre shows above the sort unless it is already the section title.
      const topic = root.querySelector('.alloflow-org-sort-topic');
      expect(topic && topic.textContent.trim()).toBe(item.data.main === item.title ? null : item.data.main);
      expect(docOf(render(item, { organizerExportMode: 'activity' }, true)).querySelector(wrapper)).toBeTruthy();
      const assessed = docOf(render(item, { organizerExportMode: 'completed', assessmentMode: true }));
      expect(assessed.querySelector('.alloflow-venn-activity')).toBeTruthy();
      expect(assessed.querySelectorAll('[data-answer-zone]')).toHaveLength(0);
    }
  });

  it('leaves a Problem Solution\'s outcome out of the sort and keeps the right layouts', () => {
    const ps = docOf(render(problemSolution, { organizerExportMode: 'activity' }));
    expect(sortCards(ps).map((c) => c.text).sort()).toEqual(['Collect food scraps', 'Students sort at the bins', 'Wash trays each day']);
    // Two solutions sort as two columns; a role marks the outcome when its title does not.
    expect(ps.querySelector('.alloflow-venn-digital-zones-2')).toBeTruthy();
    const byRole = { ...problemSolution, data: { ...problemSolution.data, branches: [
      { title: 'Walk', items: ['Safer crossings'] }, { title: 'Bus', items: ['Earlier route'] }, { title: 'Bike', items: ['Bike racks'] },
      { title: 'What happens', role: 'outcome', items: ['Fewer late arrivals'] },
    ] } };
    const roleDoc = docOf(render(byRole, { organizerExportMode: 'activity' }));
    expect(zoneTitles(roleDoc)).toEqual(['Walk', 'Bus', 'Bike']);
    expect(roleDoc.querySelector('.alloflow-venn-digital-zones-c3')).toBeTruthy();
    // See-Think-Wonder names an untitled box; CER is three across.
    const stw = docOf(render(seeThinkWonder, { organizerExportMode: 'activity' }));
    expect(stw.querySelector('.alloflow-org-print-boxes-c3')).toBeTruthy();
    // A KWL chart is a reflection, not a sort, and an outline with an empty heading stays a chart.
    const kwl = { type: 'outline', id: 'kwl', data: { structureType: 'KWL Chart', main: 'Owls', branches: [{ title: 'Know', items: ['They hunt at night'] }, { title: 'Want', items: ['How do they see?'] }, { title: 'Learned', items: ['Big eyes'] }] } };
    expect(docOf(render(kwl, { organizerExportMode: 'activity' })).querySelector('.alloflow-venn-activity')).toBeNull();
    const emptyHeading = { ...outline, data: { ...outline.data, branches: [...outline.data.branches, { title: 'Precipitation', items: [] }] } };
    expect(docOf(render(emptyHeading, { organizerExportMode: 'activity' })).querySelector('.outline-print-wrapper')).toBeTruthy();
  });

  it('is graded in the Submission Inbox, including an outline saved without a type', () => {
    const items = [problemSolution, outline];
    expect(items.every((it) => inboxMeta.organizerSortPlan(it.data.structureType, it.data.branches))).toBe(true);
    const all = items.flatMap((item) => sortCards(docOf(render(item, { organizerExportMode: 'activity' }))));
    const responses = Object.fromEntries(all.map((c) => [c.key, c.answer]));
    const wrong = all.find((c) => c.text === 'Clouds form');
    responses[wrong.key] = 'group1';
    const grades = inboxMeta.exportedQuizAutoGrades({ responses }, items);
    all.forEach((c) => expect(grades[c.key]).toMatchObject({ score: c === wrong ? 0 : 100, origin: 'answer-key' }));
    expect(grades[wrong.key].feedback).toBe('Auto-scored against the organizer key (expected Condensation).');
  });
});

describe('Submission Inbox grading of the new sorts', () => {
  it('grades each card against its bone, square or stage, by id or by name', () => {
    const items = [fishbone, frayer, storyMap];
    const all = items.flatMap((item) => sortCards(docOf(render(item, { organizerExportMode: 'activity' }))));
    const responses = Object.fromEntries(all.map((c) => [c.key, c.answer]));
    const wrong = all.find((c) => c.text === 'No planner');
    responses[wrong.key] = 'group1';
    const byName = all.find((c) => c.text === 'The kite lands in a tall tree');
    responses[byName.key] = 'Climax';
    const grades = inboxMeta.exportedQuizAutoGrades({ responses }, items);
    all.forEach((c) => expect(grades[c.key]).toMatchObject({ score: c === wrong ? 0 : 100, origin: 'answer-key' }));
    expect(grades[wrong.key].feedback).toBe('Auto-scored against the organizer key (expected Methods).');
    expect(grades[byName.key].feedback).toBe('Auto-scored against the organizer key (Climax).');
    expect(inboxMeta.lookupTrustedHistoryPrompt(`fr-photo:organizer:${cardId('Needs sunlight')}:placement`, items)).toBe('Organizer placement for: Needs sunlight');
  });
});

describe('NotebookLM and Slides exports of the new sorts', () => {
  const previewSrc = read('view_export_preview_source.jsx');
  const nlmCb = extractButtonCallbacks(previewSrc).find((c) => c.code.includes('NotebookLM'));
  const helpers = new Function(between(previewSrc, 'function _kwlMarkdownLines', 'function ExportPreviewView') + '\nreturn { clean: _builderCleanMarkdownRoot, kwlLines: _kwlMarkdownLines };')();
  const scope = between(previewSrc, 'function _builderSafeT(tFn, key, english, params) {', '\nfunction ExportPreviewView(props) {')
    + '\nconst builderText = (key, english, params) => _builderSafeT(t, key, english, params);\n';
  const runNlm = async (history, exportConfig) => {
    const downloaded = [];
    const fn = new Function(
      'exportPreviewRef', 'exportConfig', 'altExportBusy', 'beginAlternativeExport', 'finishAlternativeExport',
      '_builderCleanMarkdownRoot', '_builderMarkdownFromRoot', '_kwlMarkdownLines',
      'window', 'Blob', 'downloadBuilderBlob', 'addToast', 'history', 't',
      scope + 'return (' + nlmCb.code + ');'
    )(
      { current: { contentDocument: null } }, exportConfig, '', () => true, () => {},
      helpers.clean, () => ({ markdown: '', warnings: [] }), helpers.kwlLines,
      { alloCopyText: async () => false, AlloModules: window.AlloModules },
      class MockBlob { constructor(parts) { this.text = parts.join(''); } },
      (blob) => { downloaded.push(blob.text); }, () => {}, history, (k) => k
    );
    await fn();
    return downloaded[0];
  };

  it('gives NotebookLM one heading per group and the cards mixed, for a student copy only', async () => {
    const md = await runNlm([fishbone], { includeAnswerKey: false, organizerExportMode: 'activity' });
    ['People', 'Methods', 'Materials', 'Environment'].forEach((z) => expect(md).toContain(`### ${z}\n- _Sort items into this zone._`));
    const bank = md.slice(md.indexOf('### Items to Sort')).split('\n').slice(1).filter((l) => l.startsWith('- ')).map((l) => l.slice(2));
    expect(bank.slice().sort()).toEqual(['Forgot the task', 'Lost worksheet', 'No planner', 'No quiet space', 'Noisy room', 'Started late', 'Too many activities']);
    const group = { 'Too many activities': 1, 'Forgot the task': 1, 'No planner': 2, 'Started late': 2, 'Lost worksheet': 3, 'Noisy room': 4, 'No quiet space': 4 };
    expect(answerRuns(bank.map((t) => group[t]))).toBeGreaterThan(4);
    const teacher = await runNlm([fishbone], { includeAnswerKey: true, organizerExportMode: 'activity' });
    expect(teacher).not.toContain('_Sort items into this zone._');
  });

  it('gives Slides the group headings, in two rows past four groups', async () => {
    const slides = [];
    window.PptxGenJS = class MockPptxGenJS {
      constructor() { this.ShapeType = { rect: 'rect', ellipse: 'ellipse', line: 'line' }; }
      defineSlideMaster() {}
      addSlide() {
        const s = { texts: [], notes: [], shapes: [],
          addText(t) { this.texts.push(typeof t === 'string' ? t : JSON.stringify(t)); },
          addShape(type, opts) { this.shapes.push(opts); }, addTable() {}, addImage() {}, addNotes(n) { this.notes.push(String(n || '')); } };
        slides.push(s);
        return s;
      }
      writeFile({ fileName }) { return Promise.resolve(fileName); }
    };
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:category-sort');
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    const cfg = { audience: 'student', organizerExportMode: 'activity', includeAnswerKey: false };
    const exporter = window.AlloModules.createExport({
      liveRef: { current: {
        history: [fishbone, storyMap], generatedContent: fishbone, sourceTopic: 'Stories', gradeLevel: 'Grade 4', studentResponses: {},
        exportConfig: { annotations: [], ...cfg }, addToast: () => {},
        t: (k, f) => (typeof f === 'string' ? f : k), getDefaultTitle: (type) => String(type || 'Resource'),
        language: 'en', leveledTextLanguage: 'English', outputLanguage: 'English',
      } },
      warnLog: () => {}, debugLog: () => {},
      escapeXml: (v) => String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'),
      generateUUID: (() => { let n = 0; return () => 'uuid-cat-' + (++n); })(),
    });
    await exporter.handleExportSlides(cfg);
    const notes = slides.flatMap((s) => s.notes).join('\n');
    expect(notes).toContain('Sorting zones: People, Methods, Materials, Environment | Items to sort:');
    expect(notes).toContain('Sorting zones: Exposition, Rising Action, Climax, Falling Action, Resolution | Items to sort:');
    const storySlide = slides.find((s) => s.notes.some((n) => n.includes('Sorting zones: Exposition')));
    const headingRows = [...new Set(storySlide.shapes.filter((o) => o.y < 2).map((o) => o.y.toFixed(2)))];
    expect(headingRows).toEqual(['0.98', '1.48']);
    const fishSlide = slides.find((s) => s.notes.some((n) => n.includes('Sorting zones: People')));
    expect([...new Set(fishSlide.shapes.filter((o) => o.y < 2).map((o) => o.y.toFixed(2)))]).toEqual(['0.98']);
  });
});

describe('the copies of the sort plan for the new organizers', () => {
  const builder = new Function('window', between(read('view_export_preview_source.jsx'), 'function _builderOrganizerExportMode(cfg) {', 'function ExportPreviewView(props) {')
    + '\nreturn { plan: _builderOrganizerSortPlan };');
  const exporter = new Function('window', 'function _alloW2T(key, fallback) { return fallback; }\n'
    + between(read('export_source.jsx'), 'function _exportOrganizerMode(cfg) {', 'const createExport = (deps) =>')
    + '\nreturn { plan: _exportOrganizerSortPlan };');
  const textsOf = (b) => (b && Array.isArray(b.items) ? b.items : []).map((v) => String(v && typeof v === 'object' ? (v.text || v.label || v.content || '') : (v == null ? '' : v)).trim()).filter(Boolean);
  const fixtures = [
    ['Fishbone', fishbone.data.branches],
    ['Fishbone', [{ title: ' Tools ', items: ['Same cause', ''] }, { items: ['Same cause', { label: 'Other' }] }]],
    ['Fishbone', [{ title: 'Only', items: ['A'] }]],
    ['Fishbone', Array.from({ length: 9 }, (_, i) => ({ title: 'B' + i, items: ['C' + i] }))],
    ['Frayer Model', frayer.data.branches],
    ['Frayer Model', [{ items: ['Means this'] }, { items: ['Is like this'] }, { items: ['For example'] }, { items: ['Not this'] }]],
    ['Frayer Model', [{ title: 'Definition', items: ['x'] }, { title: 'Characteristics', items: [] }, { title: 'Examples', items: ['y'] }, { title: 'Non-Examples', items: ['z'] }]],
    ['Story Map', storyMap.data.branches],
    ['Story Map', [{ title: 'Beginning', items: ['Start'] }, { title: 'Middle', items: ['Trouble'] }, { title: 'End', items: ['Home'] }, { title: 'Extra', items: ['Later'] }, { title: 'More', items: ['Then'] }, { title: 'Last', items: ['Finally'] }]],
    ['Problem Solution', problemSolution.data.branches],
    ['Problem Solution', [{ title: 'A', items: ['x'] }, { title: 'Outcome', items: ['y'] }]],
    ['Problem Solution', [{ title: 'Walk', items: ['a'] }, { title: 'Bus', items: ['b'] }, { title: 'Then', role: 'outcome', items: ['c'] }, { title: 'Results so far', items: ['d'] }]],
    ['Key Concept Map', conceptMap.data.branches],
    ['Mind Map', [{ title: 'Roots', items: ['Hold soil'] }, { items: ['Leaves make food'] }]],
    ['See-Think-Wonder', seeThinkWonder.data.branches],
    ['Claim-Evidence-Reasoning', [{ items: ['A claim'] }, { items: ['Some evidence'] }, { items: ['The reasoning'] }]],
    ['Structured Outline', outline.data.branches],
    [undefined, outline.data.branches],
    ['KWL Chart', [{ title: 'K', items: ['a'] }, { title: 'W', items: ['b'] }, { title: 'L', items: ['c'] }]],
  ];

  it('gives the Inbox, NotebookLM and Slides the cards and groups the HTML export uses', () => {
    const b = builder(window);
    const e = exporter(window);
    fixtures.forEach(([structureType, branches], n) => {
      const doc = docOf(render({ type: 'outline', id: `cx-${n}`, data: { structureType, main: 'Topic', branches } }, { organizerExportMode: 'activity' }));
      const inbox = inboxMeta.organizerSortPlan(structureType, branches);
      const fromBuilder = b.plan(structureType, branches, textsOf, (k, en) => en);
      const fromExport = e.plan(structureType, branches);
      if (!doc.querySelector('.alloflow-venn-activity')) {
        expect([n, inbox, fromBuilder, fromExport]).toEqual([n, null, null, null]);
        return;
      }
      const html = sortCards(doc).map((c) => `${c.text}|${c.answer}|${c.key.split(':')[2]}`).sort();
      expect(inbox.cards.map((c) => `${c.text}|${c.zone}|${c.cardId}`).sort()).toEqual(html);
      const noIds = html.map((s) => s.split('|').slice(0, 2).join('|'));
      expect(fromBuilder.cards.map((c) => `${c.text}|group${c.zone + 1}`).sort()).toEqual(noIds);
      expect(fromExport.cards.map((c) => `${c.text}|group${c.zone + 1}`).sort()).toEqual(noIds);
      const titles = zoneTitles(doc);
      expect(inbox.zones.map((z) => z.title)).toEqual(titles);
      expect(fromBuilder.zones).toEqual(titles);
      expect(fromExport.zones).toEqual(titles);
    });
  });

  it('offers the Builder setting for these organizers and says so in its hint', () => {
    const src = read('view_export_preview_source.jsx');
    const list = src.match(/const hasSortableOrganizer = [^\n]*/)[0];
    expect(list).toContain('.concat(Object.keys(_BUILDER_CATEGORY_SORT_DEFAULTS))');
    expect(list).toContain("h.data.structureType || 'Structured Outline'");
    const defaults = src.slice(src.indexOf('const _BUILDER_CATEGORY_SORT_DEFAULTS'), src.indexOf('};', src.indexOf('const _BUILDER_CATEGORY_SORT_DEFAULTS')));
    ['Fishbone', 'Frayer Model', 'Story Map', 'Problem Solution', 'Key Concept Map', 'Mind Map', 'See-Think-Wonder', 'Claim-Evidence-Reasoning', 'Structured Outline'].forEach((type) => expect(defaults).toContain(`'${type}'`));
    const strings = JSON.parse(read('ui_strings.js'));
    expect(strings.export_preview.ui.organizer_mode_hint).toContain('a sorting or sequencing activity in the app');
    expect(src).toContain(strings.export_preview.ui.organizer_mode_hint);
    for (const key of ['organizer_howto_groups', 'organizer_print_directions_groups', 'organizer_blank_groups_aria']) expect(strings.export[key]).toBeTruthy();
  });
});

describe('Word and ePub exports of student sorts and flow chart activities', () => {
  const audit = read('view_pdf_audit_source.jsx');
  const docxSpec = new Function(
    between(audit, 'const _ALLO_TEACHER_ONLY_SEL =', 'function _audioReadyText(') + '\n'
    + between(audit, 'function _htmlToStructuredText(html, markdown) {', '\n// _buildDocxBlobFromSpec:')
    + '; return _htmlToDocxSpec;'
  )();
  const textExport = new Function(
    between(audit, 'const _ALLO_TEACHER_ONLY_SEL =', 'function _audioReadyText(') + '\n'
    + between(audit, 'function _htmlToStructuredText(html, markdown) {', '\n// _buildDocxBlobFromSpec:')
    + '; return _htmlToStructuredText;'
  )();
  const runsText = (runs) => (runs || []).map((r) => (r.br ? ' / ' : r.text)).join('');
  // The Word exporter's paragraphs, list items flattened, for a student copy.
  const wordLines = (html) => docxSpec(html, { includeTeacherOnly: false }).blocks.flatMap((b) => (b.items ? b.items.map((it) => runsText(it.runs)) : [runsText(b.runs)]))
    .map((s) => s.replace(/(\s*\/\s*)+/g, ' / ').replace(/^[\s/]+|[\s/]+$/g, '').replace(/\s+/g, ' ')).filter(Boolean);

  const view = read('view_export_preview_source.jsx');
  const vh = new Function(between(view, 'const _BUILDER_STYLE_GALLERY', 'function ExportPreviewView')
    + '\nreturn { pruneDescriptions: _builderPruneMissingDescriptions, clean: _builderCleanMarkdownRoot, markdown: _builderMarkdownFromRoot, image: _builderFetchExportImage, finalize: _builderFinalizeDocumentForExport, sync: _builderSyncLiveFormState, removeTeacher: _removeStudentPackageTeacherSections };')();
  const epubCallbacks = extractButtonCallbacks(view).filter((c) => c.text.includes('const _imageManifest'));
  // The Builder's ePub button run on a preview document; returns the book's text and its markup.
  async function epubOf(html) {
    expect(epubCallbacks).toHaveLength(1);
    const preview = document.implementation.createHTMLDocument('Pack');
    preview.documentElement.innerHTML = html.replace(/^[\s\S]*?<html[^>]*>/i, '').replace(/<\/html>\s*$/i, '');
    let zip;
    window.JSZip = class { constructor() { zip = this; this.files = {}; } file(n, b) { this.files[n] = b; return this; } async generateAsync() { return new Blob(['epub']); } };
    const env = {
      exportPreviewRef: { current: { contentDocument: preview } }, exportConfig: { includeTeacherKey: false, includeAnswerKey: false }, altExportBusy: '',
      builderText: (k, f) => String(f || k), beginAlternativeExport: () => true, finishAlternativeExport: () => {}, runBuilderPreflight: () => ({ errors: 0 }),
      _builderCleanMarkdownRoot: vh.clean, _builderMarkdownFromRoot: vh.markdown, _builderFinalizeDocumentForExport: vh.finalize,
      _builderPruneMissingDescriptions: vh.pruneDescriptions, _builderSyncLiveFormState: vh.sync, _removeStudentPackageTeacherSections: vh.removeTeacher,
      _builderStripEditorBreakMetadata() {}, _builderFetchExportImage: vh.image, window, Blob, downloadBuilderBlob: () => {}, addToast: () => {},
    };
    await new Function(...Object.keys(env), 'return (' + epubCallbacks[0].code + ');')(...Object.values(env))();
    const xhtml = String(zip.files['OEBPS/content.xhtml']);
    const doc = new JSDOM(xhtml).window.document;
    doc.querySelectorAll('style,script').forEach((n) => n.remove());
    return { xhtml, text: doc.body.textContent.replace(/\s+/g, ' ') };
  }
  const answered = (html) => {
    const doc = new JSDOM(html).window.document;
    const flowSelect = doc.querySelector('select.alloflow-flow-response');
    [...flowSelect.options].find((o) => o.textContent.endsWith('Knead the dough')).setAttribute('selected', '');
    const card = [...doc.querySelectorAll('.alloflow-venn-card')].find((c) => c.textContent.includes('Lost worksheet'));
    card.querySelector('option[value="group2"]').setAttribute('selected', '');
    return { html: '<!DOCTYPE html>' + doc.documentElement.outerHTML, flowStep: flowSelect.closest('.alloflow-flow-step').querySelector('.alloflow-flow-title').firstChild.textContent.trim() };
  };

  it('gives Word each card and step with a blank, then the chosen answers, never the key', { timeout: 30000 }, () => {
    const html = studentPack([fishbone, bread]);
    const lines = wordLines(html);
    fishbone.data.branches.flatMap((b) => b.items).map((v) => (typeof v === 'object' ? v.text : v))
      .forEach((text) => expect(lines).toContain(`${text} — ____________`));
    // A line per step: its letter and title, then the route with a blank. No list numbers.
    const steps = lines.filter((l) => /^[A-E]\. .+ — Next step: _+$/.test(l));
    expect(steps).toHaveLength(5);
    expect(steps.map((l) => l.replace(/^[A-E]\. /, '').replace(/ — .*$/, '')).sort()).toEqual(bread.data.branches.map((b) => b.title).sort());
    expect(lines.filter((l) => /^\d+\.\s+[A-E]\./.test(l))).toEqual([]);
    // A step's details stay under its line; a translated title keeps a space before its translation.
    expect(lines[lines.findIndex((l) => /^[A-E]\. Mix the flour/.test(l)) + 1]).toBe('Use warm water');
    const translated = { ...bread, data: { ...bread.data, branches: bread.data.branches.map((b, i) => (i ? b : { ...b, title_en: 'Mezcla la harina' })) } };
    expect(wordLines(studentPack([translated])).filter((l) => /^[A-E]\. Mix the flour and water \(Mezcla la harina\) — Next step: _+$/.test(l))).toHaveLength(1);
    expect(lines.join('\n')).not.toMatch(/Check my|Reset|Shuffle|Place selected|group\d/);

    const { html: done, flowStep } = answered(html);
    const after = wordLines(done);
    expect(after).toContain('Lost worksheet — Methods');
    expect(after.find((l) => l.includes(`. ${flowStep} — `))).toMatch(/ — Next step: [A-E]\. Knead the dough$/);
  });

  it('gives Word one line of directions naming the groups, and no second copy of the activity', { timeout: 30000 }, () => {
    const html = studentPack([fishbone, bread]);
    const spec = docxSpec(html, { includeTeacherOnly: false });
    const lines = wordLines(html);
    expect(lines).toContain('Write the group each item belongs in: People, Methods, Materials, Environment.');
    // The groups are not headings over empty boxes.
    const headings = spec.blocks.filter((b) => b.type === 'heading').map((b) => runsText(b.runs).trim());
    ['People', 'Methods', 'Materials', 'Environment'].forEach((z) => expect(headings).not.toContain(z));
    // The cards and steps are listed once: no "View as text" copy for a student.
    expect(lines.join('\n')).not.toMatch(/View as text|Sorting activity: place every item|Flow chart activity: the steps/);
    expect(lines.filter((l) => l.startsWith('No planner'))).toHaveLength(1);
    // The plain text and Markdown exports list them once too.
    for (const md of [false, true]) {
      const out = textExport(html, md, { includeTeacherOnly: false });
      expect(out).not.toMatch(/View as text|Sorting activity: place every item|Flow chart activity: the steps/);
      expect(out.split('No planner').length - 1).toBe(1);
    }
    // A card already placed in a box on screen stays in the document, with its group.
    const doc = new JSDOM(html).window.document;
    const card = [...doc.querySelectorAll('.alloflow-venn-card')].find((c) => c.textContent.includes('Noisy room'));
    card.querySelector('option[value="group4"]').setAttribute('selected', '');
    doc.querySelector('.alloflow-venn-zone-g4 .alloflow-venn-zone-target').appendChild(card);
    expect(wordLines('<!DOCTYPE html>' + doc.documentElement.outerHTML)).toContain('Noisy room — Environment');
    // The teacher's Both copy keeps the text version with the completed chart.
    const both = docxSpec(pipeline.generateFullPackHTML([fishbone], 'Pack', false, {}, { includeOutline: true, organizerExportMode: 'both', includeTeacherKey: true, annotations: [] }), { includeTeacherOnly: true });
    expect(both.blocks.map((b) => runsText(b.runs)).join('\n')).toContain('View as text');
  });

  it('gives ePub the printed sort and the steps with blanks, then the chosen answers, never the key', { timeout: 30000 }, async () => {
    const html = studentPack([fishbone, bread]);
    const { xhtml, text } = await epubOf(html);
    expect(text).toContain('Cut out the cards, then place each one in the correct box.');
    expect(text).toContain('Lost worksheet');
    expect(text).toMatch(/A\. \S.*Next step ?_+/);
    expect(xhtml).not.toMatch(/<select|<button|data-answer-zone|data-flow-answer|data-flow-group/);
    expect(text).not.toMatch(/Check my|Place selected|View as text|Sorting activity: place every item/);

    const { html: done } = answered(html);
    const after = await epubOf(done);
    expect(after.text).toContain('Lost worksheet — Methods');
    expect(after.text).toMatch(/Next step ?[A-E]\. Knead the dough/);
  });
});
