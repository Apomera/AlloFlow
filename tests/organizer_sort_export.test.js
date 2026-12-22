// Student sorts for the T-Chart and Cause and Effect exports, built on the Venn's sorter: answer
// keys that do not give away a card's group, Both and assessment modes, the teacher copy, the
// runtime controls, the Submission Inbox grader, the NotebookLM and Slides exports, and the
// copies of the sort plan that those surfaces keep.
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createRequire } from 'node:module';
import { JSDOM, VirtualConsole } from 'jsdom';
import { loadAlloModule } from './setup.js';
import { indexOfOrThrow } from './helpers/anchored_slice.js';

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

const tchart = { type: 'outline', id: 'tc-dams', title: 'Dams', data: {
  main: 'Pros and Cons of Dams', structureType: 'T-Chart',
  branches: [
    { title: 'Pros', items: ['Clean power', 'Flood control', { text: 'Water storage' }] },
    { title: 'Cons', items: ['Blocks fish', 'Floods valleys'] },
  ],
} };
const causeEffect = { type: 'outline', id: 'ce-flood', title: 'Flooding', data: {
  main: 'Flooding', structureType: 'Cause and Effect',
  branches: [
    { role: 'cause', title: 'Causes', items: ['Heavy rain', 'Blocked drains'] },
    { role: 'effect', title: 'Effects', items: ['Roads close', 'Schools shut'] },
    { role: 'chain', title: 'Causal Chain', items: ['Rain fills drains', 'Water spills over'] },
  ],
} };
const venn = { type: 'outline', id: 'vn-frogs', title: 'Frogs', data: {
  main: 'Frogs and Toads', structureType: 'Venn Diagram',
  branches: [
    { title: 'Frogs', items: ['Smooth skin', 'Long legs'] },
    { title: 'Toads', items: ['Bumpy skin', 'Short legs'] },
    { title: 'Both', items: ['Amphibians', 'Lay eggs'] },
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
    type: select && select.getAttribute('data-allo-response-type'),
    index: card.getAttribute('data-venn-item-index'),
  };
});
// Runs of one group in display order. As many runs as groups means the cards sit in answer order.
const answerRuns = (answers) => answers.filter((a, i) => i === 0 || answers[i - 1] !== a).length;

function runtimeDom(html, stored = []) {
  const errors = [];
  const virtualConsole = new VirtualConsole();
  virtualConsole.on('jsdomError', (error) => {
    const message = String(error?.stack || error?.message || error || '');
    if (/SyntaxError|Uncaught/i.test(message)) errors.push(message);
  });
  const dom = new JSDOM(html, {
    runScripts: 'dangerously', pretendToBeVisual: true,
    url: 'https://example.test/organizer-sort.html?nickname=TestLearner',
    virtualConsole,
    beforeParse(win) { stored.forEach(([key, value]) => win.localStorage.setItem(key, value)); },
  });
  return { dom, errors };
}
async function waitForRuntime(dom) {
  await new Promise((done) => {
    if (dom.window.document.readyState === 'complete') dom.window.setTimeout(done, 0);
    else dom.window.addEventListener('DOMContentLoaded', () => dom.window.setTimeout(done, 0), { once: true });
  });
}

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

describe('T-Chart and Cause and Effect student sorts in the HTML export', () => {
  it('exports a T-Chart as a two-column sort whose answer keys name cards by their text', () => {
    const doc = docOf(render(tchart, { organizerExportMode: 'activity' }));
    const root = doc.querySelector('[data-allo-organizer-sort="t-chart"]');
    expect(root).toBeTruthy();
    expect(root.classList.contains('alloflow-venn-activity')).toBe(true);
    expect(root.getAttribute('data-alloflow-venn-mode')).toBe('activity');
    expect([...root.querySelectorAll('[data-venn-zone-target]')].map((z) => z.getAttribute('data-venn-zone-target'))).toEqual(['columnA', 'columnB']);
    expect([...root.querySelectorAll('[data-venn-place-zone]')].map((b) => b.textContent.trim())).toEqual(['Place selected item in Pros', 'Place selected item in Cons']);

    const cards = sortCards(doc);
    expect(cards.map((c) => c.text).sort()).toEqual(['Blocks fish', 'Clean power', 'Flood control', 'Floods valleys', 'Water storage']);
    // The display order is the only index a card carries; its key is a hash of its text.
    expect(cards.map((c) => c.index)).toEqual(['0', '1', '2', '3', '4']);
    cards.forEach((c) => {
      expect(c.type).toBe('organizer-sort');
      expect(c.key).toBe(`tc-dams:organizer:${cardId(c.text)}:placement`);
      expect(c.answer).toBe(['Blocks fish', 'Floods valleys'].includes(c.text) ? 'columnB' : 'columnA');
    });
    expect(answerRuns(cards.map((c) => c.answer))).toBeGreaterThan(2);
    const select = root.querySelector('.alloflow-venn-card select');
    expect([...select.options].map((o) => `${o.value}:${o.textContent.trim()}`)).toEqual([':Not placed', 'columnA:Pros', 'columnB:Cons']);

    // Print: a blank two-column chart and cut-out cards; never the completed chart.
    expect(root.querySelector('.alloflow-org-print-columns').getAttribute('aria-label')).toBe('Blank chart with the columns Pros and Cons');
    expect(doc.querySelector('.tchart-print-wrapper')).toBeNull();
    // View as text lists the headings and the cards, not which card goes where.
    const text = doc.querySelector('details.diagram-text-fallback .diagram-text-fallback-body');
    expect(text.textContent).toContain('Sorting activity: place every item under one of these headings.');
    expect(text.innerHTML).not.toContain('<h4>Pros</h4><ul><li>Clean power');
    expect([...text.querySelectorAll('ul')[1].querySelectorAll('li')].map((li) => li.textContent)).toEqual(['Blocks fish', 'Clean power', 'Flood control', 'Floods valleys', 'Water storage']);
  });

  it('deals short sorts out of answer order, the same way every time', () => {
    const ceCards = sortCards(docOf(render(causeEffect, { organizerExportMode: 'activity' })));
    expect(answerRuns(ceCards.map((c) => c.answer))).toBeGreaterThan(2);
    expect(sortCards(docOf(render(causeEffect, { organizerExportMode: 'activity' })))).toEqual(ceCards);
    // Two cards a side hash into answer order a third of the time; the deal tries again.
    for (let n = 0; n < 24; n++) {
      const item = { type: 'outline', id: `tc-${n}`, data: { structureType: 'T-Chart', branches: [
        { title: 'A', items: [`a${n}`, `b${n}`] }, { title: 'B', items: [`c${n}`, `d${n}`] },
      ] } };
      expect(answerRuns(sortCards(docOf(render(item, { organizerExportMode: 'activity' }))).map((c) => c.answer))).toBeGreaterThan(2);
    }
  });

  it('sorts Cause and Effect cards by the app\'s branch roles and leaves the causal chain out', () => {
    const doc = docOf(render(causeEffect, { organizerExportMode: 'activity' }));
    expect(doc.querySelector('[data-allo-organizer-sort="cause-effect"]')).toBeTruthy();
    expect([...doc.querySelectorAll('[data-venn-zone-target]')].map((z) => z.getAttribute('data-venn-zone-target'))).toEqual(['cause', 'effect']);
    const cards = sortCards(doc);
    expect(Object.fromEntries(cards.map((c) => [c.text, c.answer]))).toEqual({
      'Heavy rain': 'cause', 'Blocked drains': 'cause', 'Roads close': 'effect', 'Schools shut': 'effect',
    });
    expect(doc.body.textContent).not.toContain('Rain fills drains');

    const roles = window.AlloModules.UtilsPure.organizerBranchRoles;
    const legacy = [
      [{ title: 'Effects', items: ['Flood'] }, { title: 'Causes', items: ['Rain', 'Snow melt'] }],
      [{ title: 'Causas', title_en: 'Causes', items: ['Lluvia'] }, { title: 'Efectos', title_en: 'Effects', items: ['Inundación'] }],
      [{ semanticRole: 'consequence', title: 'X', items: ['Crops fail'] }, { semanticRole: 'causes', title: 'Y', items: ['Drought'] }],
      [{ title: 'Antes', items: ['A'] }, { title: 'Después', items: ['B'] }, { title: 'Luego', items: ['C'] }],
      [{ role: 'sequence', title: 'Steps', items: ['S1'] }, { role: 'cause', title: 'Why', items: ['W'] }, { role: 'effect', title: 'What', items: ['E'] }],
    ];
    legacy.forEach((branches, n) => {
      const got = sortCards(docOf(render({ type: 'outline', id: `ce-${n}`, data: { structureType: 'Cause and Effect', branches } }, { organizerExportMode: 'activity' })));
      const r = roles('Cause and Effect', branches);
      const want = branches.flatMap((b, i) => (r[i] === 'cause' || r[i] === 'effect' ? b.items.map((t) => [t, r[i]]) : []));
      expect(got.map((c) => [c.text, c.answer]).sort()).toEqual(want.sort());
    });
  });

  it('keeps the completed organizer when one group would be empty', () => {
    const oneColumn = { type: 'outline', id: 'tc-one', data: { structureType: 'T-Chart', branches: [{ title: 'Pros', items: ['Only'] }, { title: 'Cons', items: [] }] } };
    const causesOnly = { type: 'outline', id: 'ce-one', data: { structureType: 'Cause and Effect', branches: [{ role: 'cause', title: 'Causes', items: ['Rain'] }, { role: 'chain', title: 'Chain', items: ['Step'] }] } };
    const tDoc = docOf(render(oneColumn, { organizerExportMode: 'activity' }));
    expect(tDoc.querySelector('.alloflow-venn-activity')).toBeNull();
    expect(tDoc.querySelector('.tchart-print-wrapper')).toBeTruthy();
    const cDoc = docOf(render(causesOnly, { organizerExportMode: 'activity' }));
    expect(cDoc.querySelector('.alloflow-venn-activity')).toBeNull();
    expect(cDoc.querySelector('.ce-print-wrapper')).toBeTruthy();
  });

  it('reads organizerExportMode first, then the older Venn-only vennExportMode', () => {
    const modeOf = (item, cfg) => docOf(render(item, cfg)).querySelector('.alloflow-venn-activity')?.getAttribute('data-alloflow-venn-mode') || 'completed';
    for (const item of [tchart, causeEffect, venn]) {
      expect(modeOf(item, {})).toBe('completed');
      expect(modeOf(item, { vennExportMode: 'activity' })).toBe('activity');
      expect(modeOf(item, { organizerExportMode: 'activity' })).toBe('activity');
      expect(modeOf(item, { organizerExportMode: 'completed', vennExportMode: 'activity' })).toBe('completed');
      expect(modeOf(item, { organizerExportMode: 'both', vennExportMode: 'completed' })).toBe('both');
    }
  });

  it('puts the completed organizer and its text only in the teacher-only key in Both mode', () => {
    for (const [item, wrapper] of [[tchart, '.tchart-print-wrapper'], [causeEffect, '.ce-print-wrapper']]) {
      const doc = docOf(render(item, { organizerExportMode: 'both' }));
      expect(doc.querySelector('.alloflow-venn-activity').getAttribute('data-alloflow-venn-mode')).toBe('both');
      const key = doc.querySelector('.alloflow-venn-completed-reference.answer-key[data-allo-teacher-only="true"]');
      expect(key).toBeTruthy();
      expect(key.textContent).toContain('Completed reference / answer key');
      expect(key.querySelector(wrapper)).toBeTruthy();
      expect(key.querySelector('details.diagram-text-fallback')).toBeTruthy();
      // Outside the key: the sort, and a View as text that lists the cards unsorted.
      expect([...doc.querySelectorAll(wrapper)].filter((n) => !n.closest('[data-allo-teacher-only]'))).toHaveLength(0);
      const outside = [...doc.querySelectorAll('details.diagram-text-fallback')].filter((n) => !n.closest('[data-allo-teacher-only]'));
      expect(outside).toHaveLength(1);
      expect(outside[0].textContent).toContain('Sorting activity');
    }
  });

  it('forces an answer-free sort in assessment mode', () => {
    for (const item of [tchart, causeEffect]) {
      const html = render(item, { organizerExportMode: 'completed', assessmentMode: true });
      const doc = docOf(html);
      expect(doc.querySelector('.alloflow-venn-activity')).toBeTruthy();
      expect(doc.querySelectorAll('[data-answer-zone]')).toHaveLength(0);
      expect(doc.querySelector('.alloflow-venn-check-button')).toBeNull();
      expect(doc.querySelector('.alloflow-venn-completed-reference')).toBeNull();
      expect(doc.querySelector('.tchart-print-wrapper, .ce-print-wrapper')).toBeNull();
    }
  });

  it('keeps the completed organizer for the teacher copy and the answer key of a sort', () => {
    // A teacher copy repeats only what differs from the student copy.
    expect(render(tchart, { organizerExportMode: 'completed' }, true)).toBe('');
    const teacher = docOf(render(tchart, { organizerExportMode: 'activity' }, true));
    expect(teacher.querySelector('.tchart-print-wrapper')).toBeTruthy();
    expect(teacher.querySelector('.alloflow-venn-activity')).toBeNull();
    expect(docOf(render(causeEffect, { organizerExportMode: 'activity' }, true)).querySelector('.ce-print-wrapper')).toBeTruthy();
    // Both mode already carries the key, and an assessment keeps its key out of the export.
    expect(render(tchart, { organizerExportMode: 'both' }, true)).toBe('');
    expect(render(tchart, { organizerExportMode: 'activity', assessmentMode: true }, true)).toBe('');

    const pack = docOf(pipeline.generateFullPackHTML([tchart, causeEffect], 'Pack', true, {}, {
      includeOutline: true, organizerExportMode: 'activity', includeTeacherKey: true, annotations: [],
    }));
    expect(pack.querySelectorAll('[data-allo-organizer-sort]')).toHaveLength(2);
    for (const wrapper of ['.tchart-print-wrapper', '.ce-print-wrapper']) {
      expect(pack.querySelector(wrapper)?.closest('.teacher-view')).toBeTruthy();
    }
  });

  it('places a card from its own Place bar, moves focus on, checks, and restores', async () => {
    const html = pipeline.generateFullPackHTML([tchart], 'Dams', false, {}, {
      includeOutline: true, organizerExportMode: 'activity', includeTeacherKey: false, annotations: [],
    });
    const first = runtimeDom(html);
    await waitForRuntime(first.dom);
    const doc = first.dom.window.document;
    const root = doc.querySelector('[data-allo-organizer-sort="t-chart"]');
    const bank = root.querySelector('[data-venn-bank]');
    const card = bank.querySelector('.alloflow-venn-card');
    const cardButton = card.querySelector('.alloflow-venn-card-button');
    const answer = card.getAttribute('data-answer-zone');
    const [answerTitle, otherTitle] = answer === 'columnA' ? ['Pros', 'Cons'] : ['Cons', 'Pros'];

    cardButton.focus();
    cardButton.click();
    const bar = card.querySelector('.alloflow-venn-quickplace');
    expect(bar.getAttribute('role')).toBe('group');
    expect(bar.getAttribute('aria-label')).toBe(`Place ${cardButton.textContent.trim()}`);
    expect([...bar.querySelectorAll('button')].map((b) => b.textContent.trim())).toEqual(['Place selected item in Pros', 'Place selected item in Cons']);
    [...bar.querySelectorAll('button')].find((b) => b.textContent.includes(answerTitle)).click();
    expect(card.parentElement.getAttribute('data-venn-zone-target')).toBe(answer);
    expect(card.querySelector('select').value).toBe(answer);
    expect(card.querySelector('.alloflow-venn-quickplace')).toBeNull();
    // The Place button that had focus is gone: focus goes on to the next card in the bank.
    expect(doc.activeElement).toBe(bank.querySelector('.alloflow-venn-card-button'));

    // A placed card offers the other column and the way back to the bank.
    cardButton.click();
    const placedBar = [...card.querySelectorAll('.alloflow-venn-quickplace button')];
    expect(placedBar.map((b) => b.textContent.trim())).toEqual([`Place selected item in ${otherTitle}`, 'Return selected to item bank']);
    placedBar[1].click();
    expect(card.parentElement).toBe(bank);
    expect(card.querySelector('select').value).toBe('');
    expect(doc.activeElement).toBe(cardButton);

    for (const c of [...root.querySelectorAll('.alloflow-venn-card')]) {
      c.querySelector('.alloflow-venn-card-button').click();
      root.querySelector(`[data-venn-place-zone="${c.getAttribute('data-answer-zone')}"]`).click();
    }
    root.querySelector('.alloflow-venn-check-button').click();
    expect(root.querySelector('.alloflow-venn-status').textContent).toContain('5 of 5 correct');

    const contract = first.dom.window.__alloflowSubmissionResponseContract;
    const responses = Object.fromEntries(Object.entries(contract.collectNamedResponses()).map(([k, v]) => [k.replace(/^allo-response:/, ''), v]));
    const entries = contract.collectManifest().entries.filter((e) => e.responseType === 'organizer-sort');
    expect(entries).toHaveLength(5);
    expect(entries.every((e) => e.partLabel === 'Placement')).toBe(true);
    sortCards(doc).forEach((c) => expect(responses[c.key]).toBe(c.answer));
    expect(first.errors).toEqual([]);

    const stored = Array.from({ length: first.dom.window.localStorage.length }, (_, i) => {
      const key = first.dom.window.localStorage.key(i);
      return [key, first.dom.window.localStorage.getItem(key)];
    });
    first.dom.window.close();
    const second = runtimeDom(html, stored);
    await waitForRuntime(second.dom);
    const restored = [...second.dom.window.document.querySelectorAll('[data-allo-organizer-sort] .alloflow-venn-card')];
    expect(restored).toHaveLength(5);
    restored.forEach((c) => expect(c.parentElement.getAttribute('data-venn-zone-target')).toBe(c.getAttribute('data-answer-zone')));
    expect(second.errors).toEqual([]);
    second.dom.window.close();
  });
});

describe('Submission Inbox grading of organizer sorts', () => {
  it('grades each exported card against the teacher\'s organizer', () => {
    const tc = sortCards(docOf(render(tchart, { organizerExportMode: 'activity' })));
    const ce = sortCards(docOf(render(causeEffect, { organizerExportMode: 'activity' })));
    const responses = {};
    [...tc, ...ce].forEach((c) => { responses[c.key] = c.answer; });
    const wrong = tc.find((c) => c.answer === 'columnA');
    responses[wrong.key] = 'columnB';
    const byTitle = ce.find((c) => c.answer === 'effect');
    responses[byTitle.key] = 'Effect';
    const grades = inboxMeta.exportedQuizAutoGrades({ responses }, [tchart, causeEffect]);
    [...tc, ...ce].forEach((c) => {
      expect(grades[c.key]).toMatchObject({ score: c === wrong ? 0 : 100, origin: 'answer-key' });
    });
    expect(grades[wrong.key].feedback).toBe('Auto-scored against the organizer key (expected Pros).');
    expect(grades[byTitle.key].feedback).toBe('Auto-scored against the organizer key (Effect).');

    // A card edited after export, or a resource that is not the teacher's, stays ungraded.
    const edited = { [`tc-dams:organizer:${cardId('Clean power, edited')}:placement`]: 'columnA' };
    expect(inboxMeta.exportedQuizAutoGrades({ responses: edited }, [tchart])).toEqual({});
    expect(inboxMeta.exportedQuizAutoGrades({ responses: { [wrong.key]: 'columnA' } }, [causeEffect])).toEqual({});
  });

  it('tells apart repeated card text and resolves an organizer without an id', () => {
    const repeated = { type: 'outline', data: { structureType: 'T-Chart', branches: [
      { title: 'Plants', items: ['Need water', 'Make food'] }, { title: 'Animals', items: ['Need water', 'Eat food'] },
    ] } };
    const cards = sortCards(docOf(render(repeated, { organizerExportMode: 'activity' })));
    const water = cards.filter((c) => c.text === 'Need water');
    expect(water.map((c) => c.key).sort()).toEqual([`organizer:organizer:${cardId('Need water')}-2:placement`, `organizer:organizer:${cardId('Need water')}:placement`].sort());
    const responses = Object.fromEntries(cards.map((c) => [c.key, c.answer]));
    const grades = inboxMeta.exportedQuizAutoGrades({ responses }, [repeated]);
    cards.forEach((c) => expect(grades[c.key]).toMatchObject({ score: 100 }));
    // Two organizers without ids: the key could belong to either, so it is not graded.
    expect(inboxMeta.exportedQuizAutoGrades({ responses }, [repeated, { ...repeated }])).toEqual({});
  });

  it('names the card in the prompt and finds the resource prefix', () => {
    const key = `tc-dams:organizer:${cardId('Clean power')}:placement`;
    expect(inboxMeta.lookupTrustedHistoryPrompt(key, [tchart])).toBe('Organizer placement for: Clean power');
    expect(inboxMeta.responseResourcePrefix(key)).toBe('tc-dams');
    expect(inboxMeta.responseResourcePrefix(`allo-response:a:b:organizer:${cardId('x')}:placement`)).toBe('a:b');
  });
});

// The Builder's NotebookLM button, run on its own as in main_export_pipeline_wave23_26.test.js.
function extractButtonCallbacks(jsxSrc) {
  const ast = parse(jsxSrc, { sourceType: 'script', plugins: ['jsx'] });
  const callbacks = [];
  (function visit(node) {
    if (!node || typeof node !== 'object') return;
    if (node.type === 'JSXElement' && node.openingElement?.name?.name === 'button') {
      const attr = node.openingElement.attributes.find((a) => a.name?.name === 'onClick');
      if (attr?.value?.expression) callbacks.push({ code: jsxSrc.slice(attr.value.expression.start, attr.value.expression.end) });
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
  const a = indexOfOrThrow(src, start);
  const b = indexOfOrThrow(src, end, { from: a });
  if (a < 0 || b < 0) throw new Error('markers not found: ' + start);
  return src.slice(a, b);
};

describe('NotebookLM and Slides exports', () => {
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
  const sectionOf = (md, title, next) => md.slice(indexOfOrThrow(md, '## ' + title), next ? indexOfOrThrow(md, '## ' + next) : undefined);
  const bankOf = (section) => section.slice(indexOfOrThrow(section, '### Items to Sort')).split('\n').slice(1).filter((l) => l.startsWith('- ')).map((l) => l.slice(2));

  it('gives NotebookLM the sort, not the answers, for a student or assessment copy', async () => {
    const md = await runNlm([tchart, causeEffect], { includeAnswerKey: false, organizerExportMode: 'activity' });
    const tc = sectionOf(md, 'Dams', 'Flooding');
    expect(tc).toContain('### Pros\n- _Sort items into this zone._');
    expect(tc).toContain('### Cons\n- _Sort items into this zone._');
    expect(bankOf(tc).sort()).toEqual(['Blocks fish', 'Clean power', 'Flood control', 'Floods valleys', 'Water storage']);
    const tcAnswers = bankOf(tc).map((t) => (['Blocks fish', 'Floods valleys'].includes(t) ? 'B' : 'A'));
    expect(answerRuns(tcAnswers)).toBeGreaterThan(2);
    const ce = sectionOf(md, 'Flooding');
    expect(ce).toContain('### Cause\n- _Sort items into this zone._');
    expect(ce).toContain('### Effect\n- _Sort items into this zone._');
    expect(bankOf(ce).sort()).toEqual(['Blocked drains', 'Heavy rain', 'Roads close', 'Schools shut']);
    expect(ce).not.toContain('Rain fills drains');
    expect(await runNlm([tchart, causeEffect], { includeAnswerKey: false, organizerExportMode: 'activity' })).toBe(md);

    const assessed = await runNlm([tchart], { includeAnswerKey: true, includeTeacherKey: true, assessmentMode: true, organizerExportMode: 'completed' });
    expect(assessed).toContain('### Items to Sort');
    const teacher = await runNlm([tchart], { includeAnswerKey: true, organizerExportMode: 'activity' });
    expect(teacher).not.toContain('_Sort items into this zone._');
    expect(teacher).toContain('Clean power');
    const completed = await runNlm([tchart], { includeAnswerKey: false, organizerExportMode: 'completed', vennExportMode: 'activity' });
    expect(completed).not.toContain('_Sort items into this zone._');
  });

  function setupExporter(history, exportConfig) {
    const slides = [];
    window.PptxGenJS = class MockPptxGenJS {
      constructor() { this.ShapeType = { rect: 'rect', ellipse: 'ellipse', line: 'line' }; }
      defineSlideMaster() {}
      addSlide() {
        const s = { texts: [], notes: [],
          addText(t) { this.texts.push(typeof t === 'string' ? t : JSON.stringify(t)); },
          addShape() {}, addTable() {}, addImage() {}, addNotes(n) { this.notes.push(String(n || '')); } };
        slides.push(s);
        return s;
      }
      writeFile({ fileName }) { return Promise.resolve(fileName); }
    };
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:organizer-sort');
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    const exporter = window.AlloModules.createExport({
      liveRef: { current: {
        history, generatedContent: history[0], sourceTopic: 'Water', gradeLevel: 'Grade 6', studentResponses: {},
        exportConfig: { annotations: [], ...exportConfig }, addToast: () => {},
        t: (k, f) => (typeof f === 'string' ? f : k), getDefaultTitle: (type) => String(type || 'Resource'),
        language: 'en', leveledTextLanguage: 'English', outputLanguage: 'English',
      } },
      warnLog: () => {}, debugLog: () => {},
      escapeXml: (v) => String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'),
      generateUUID: (() => { let n = 0; return () => 'uuid-org-' + (++n); })(),
    });
    return { exporter, slides };
  }

  it('gives Slides the sort for a student deck and the completed organizer for a teacher deck', async () => {
    const studentCfg = { audience: 'student', organizerExportMode: 'activity', includeAnswerKey: false };
    const stu = setupExporter([tchart, causeEffect], studentCfg);
    await stu.exporter.handleExportSlides(studentCfg);
    const notes = stu.slides.flatMap((s) => s.notes).join('\n');
    const texts = stu.slides.flatMap((s) => s.texts).join('\n');
    expect(notes).toContain('Sorting zones: Pros, Cons | Items to sort:');
    expect(notes).toContain('Sorting zones: Cause, Effect | Items to sort:');
    ['Clean power', 'Flood control', 'Water storage', 'Blocks fish', 'Floods valleys', 'Heavy rain', 'Schools shut'].forEach((t) => expect(texts).toContain(t));
    expect(texts).not.toContain('Rain fills drains');

    const teacherCfg = { audience: 'teacher', organizerExportMode: 'activity', includeTeacherKey: true, includeAnswerKey: true };
    const tch = setupExporter([tchart], teacherCfg);
    await tch.exporter.handleExportSlides(teacherCfg);
    expect(tch.slides.flatMap((s) => s.notes).join('\n')).not.toContain('Sorting zones');
    expect(tch.slides.flatMap((s) => s.texts).join('\n')).toContain('Clean power');
  });
});

describe('the copies of the sort plan', () => {
  const builder = new Function('window', between(read('view_export_preview_source.jsx'), 'function _builderOrganizerExportMode(cfg) {', 'function ExportPreviewView(props) {')
    + '\nreturn { mode: _builderOrganizerExportMode, plan: _builderOrganizerSortPlan };');
  const exporter = new Function('window', 'function _alloW2T(key, fallback) { return fallback; }\n'
    + between(read('export_source.jsx'), 'function _exportOrganizerMode(cfg) {', 'const createExport = (deps) =>')
    + '\nreturn { mode: _exportOrganizerMode, plan: _exportOrganizerSortPlan };');
  const textsOf = (b) => (b && Array.isArray(b.items) ? b.items : []).map((v) => String(v && typeof v === 'object' ? (v.text || v.label || v.content || '') : (v == null ? '' : v)).trim()).filter(Boolean);
  const fixtures = [
    ['T-Chart', [{ title: 'Pros', items: ['Clean power', { text: 'Water storage' }, ''] }, { title: 'Cons', items: [{ label: 'Blocks fish' }, 'Clean power'] }]],
    ['T-Chart', [{ title: 'Pros', items: ['Only'] }, { title: 'Cons', items: [] }]],
    ['T-Chart', [{ items: ['Untitled A'] }, { items: ['Untitled B'] }]],
    ['Cause and Effect', causeEffect.data.branches],
    ['Cause and Effect', [{ title: 'Effects', items: ['Flood'] }, { title: 'Causes', items: ['Rain', 'Snow melt'] }]],
    ['Cause and Effect', [{ title: 'Causas', title_en: 'Causes', items: ['Lluvia'] }, { title: 'Efectos', title_en: 'Effects', items: ['Inundación'] }]],
    ['Cause and Effect', [{ semanticRole: 'consequence', title: 'X', items: ['Crops fail'] }, { semanticRole: 'causes', title: 'Y', items: ['Drought'] }]],
    ['Cause and Effect', [{ title: 'Antes', items: ['A'] }, { title: 'Después', items: ['B'] }, { title: 'Luego', items: ['C'] }]],
    ['Cause and Effect', [{ role: 'cause', title: 'Causes', items: ['Only causes'] }, { role: 'chain', title: 'Chain', items: ['c'] }]],
  ];

  it('gives the Inbox, NotebookLM and Slides the cards and groups the HTML export uses', () => {
    const b = builder(window);
    const e = exporter(window);
    fixtures.forEach(([structureType, branches], n) => {
      const zoneIds = structureType === 'T-Chart' ? ['columnA', 'columnB'] : ['cause', 'effect'];
      const doc = docOf(render({ type: 'outline', id: `fx-${n}`, data: { structureType, branches } }, { organizerExportMode: 'activity' }));
      const inbox = inboxMeta.organizerSortPlan(structureType, branches);
      const fromBuilder = b.plan(structureType, branches, textsOf, (k, en) => en);
      const fromExport = e.plan(structureType, branches);
      if (!doc.querySelector('.alloflow-venn-activity')) {
        expect([inbox, fromBuilder, fromExport]).toEqual([null, null, null]);
        return;
      }
      const html = sortCards(doc).map((c) => `${c.text}|${c.answer}|${c.key.split(':')[2]}`).sort();
      expect(inbox.cards.map((c) => `${c.text}|${c.zone}|${c.cardId}`).sort()).toEqual(html);
      const noIds = html.map((s) => s.split('|').slice(0, 2).join('|'));
      expect(fromBuilder.cards.map((c) => `${c.text}|${zoneIds[c.zone]}`).sort()).toEqual(noIds);
      expect(fromExport.cards.map((c) => `${c.text}|${zoneIds[c.zone]}`).sort()).toEqual(noIds);
      const titles = [...doc.querySelectorAll('[data-venn-place-zone]')].map((x) => x.textContent.trim().replace('Place selected item in ', ''));
      expect(inbox.zones.map((z) => z.title)).toEqual(titles);
      expect(fromBuilder.zones).toEqual(titles);
      expect(fromExport.zones).toEqual(titles);
    });
  });

  it('reads the setting the same way everywhere', () => {
    const b = builder(window);
    const e = exporter(window);
    const cases = [[{}, 'completed'], [{ vennExportMode: 'activity' }, 'activity'], [{ organizerExportMode: 'both', vennExportMode: 'activity' }, 'both'],
      [{ organizerExportMode: 'bogus', vennExportMode: 'both' }, 'both'], [{ organizerExportMode: 'completed', vennExportMode: 'activity' }, 'completed']];
    for (const [cfg, want] of cases) {
      expect(b.mode(cfg)).toBe(want);
      expect(e.mode(cfg)).toBe(want);
      expect(docOf(render(tchart, cfg)).querySelector('.alloflow-venn-activity')?.getAttribute('data-alloflow-venn-mode') || 'completed').toBe(want);
    }
  });
});

describe('the Document Builder setting', () => {
  it('offers one Visual organizers choice for every organizer with a student version and writes both keys', () => {
    const src = read('view_export_preview_source.jsx');
    expect(src).toContain("['Venn Diagram', 'T-Chart', 'Cause and Effect', 'Flow Chart', 'Process Flow / Sequence'].concat(Object.keys(_BUILDER_CATEGORY_SORT_DEFAULTS)).includes(h.data.structureType || 'Structured Outline')");
    expect(src).toContain('name="organizerExportMode"');
    expect(src).toContain('setExportConfigAndRefresh(p => ({ ...p, organizerExportMode: value, vennExportMode: value }))');
    expect(src).toContain('<legend className="text-[11px] font-semibold text-slate-700 mb-1 px-1">{builderText("export_preview.ui.visual_organizers", "Visual organizers")}</legend>');
    const strings = JSON.parse(read('ui_strings.js'));
    expect(strings.export_preview.ui).toMatchObject({
      visual_organizers: 'Visual organizers', organizer_mode_completed: 'Completed organizer',
      organizer_mode_activity: 'Student activity', organizer_mode_both: 'Both (activity + completed key)',
    });
    for (const key of ['organizer_answer_key', 'organizer_blank_aria', 'organizer_howto', 'organizer_not_placed', 'organizer_placement',
      'organizer_placement_for', 'organizer_print_cards_aria', 'organizer_print_directions', 'organizer_quick_place', 'organizer_sort_text', 'organizer_zones_aria']) {
      expect(typeof strings.export[key]).toBe('string');
    }
    expect(strings.submission_inbox.ui.auto_scored_against_organizer_key_expected).toBe('Auto-scored against the organizer key (expected {zone}).');
  });

  it('renders the choice from the Builder source, labelled, and writes both keys', () => {
    const src = read('view_export_preview_source.jsx');
    let block = null;
    (function visit(node) {
      if (block || !node || typeof node !== 'object') return;
      if (node.type === 'JSXExpressionContainer' && node.expression?.type === 'LogicalExpression' && node.expression.left?.name === 'hasSortableOrganizer') {
        block = src.slice(node.expression.start, node.expression.end);
        return;
      }
      for (const [k, v] of Object.entries(node)) {
        if (k === 'start' || k === 'end' || k === 'loc') continue;
        if (Array.isArray(v)) v.forEach(visit);
        else if (v && typeof v === 'object') visit(v);
      }
    })(parse(src, { sourceType: 'script', plugins: ['jsx'] }));
    expect(block).toBeTruthy();
    const code = require('@babel/core').transformSync('(' + block + ')', { plugins: ['@babel/plugin-transform-react-jsx'], configFile: false, babelrc: false }).code;
    const React = require(resolve(mdDir, 'react'));
    const { renderToStaticMarkup } = require(resolve(mdDir, 'react-dom/server'));
    const mode = new Function(between(src, 'function _builderOrganizerExportMode(cfg) {', 'const _BUILDER_CATEGORY_SORT_DEFAULTS') + '\nreturn _builderOrganizerExportMode;')();
    const build = (exportConfig, set = () => {}) => new Function(
      'React', 'hasSortableOrganizer', 'exportConfig', 'builderText', 'effectiveOrganizerExportMode', 'setExportConfigAndRefresh', 'return ' + code
    )(React, true, exportConfig, (k, en) => en, exportConfig.assessmentMode === true ? 'activity' : mode(exportConfig), set);
    const inputs = (el, out = []) => {
      if (Array.isArray(el)) el.forEach((c) => inputs(c, out));
      else if (el && el.props) {
        if (el.type === 'input') out.push(el.props);
        inputs(el.props.children, out);
      }
      return out;
    };

    // A preset that predates the setting carries only vennExportMode.
    const legacy = build({ includeOutline: true, vennExportMode: 'activity' });
    const markup = renderToStaticMarkup(legacy);
    expect(markup).toMatch(/^<fieldset[^>]*data-builder-organizer-mode/);
    expect(markup).toContain('<legend class="text-[11px] font-semibold text-slate-700 mb-1 px-1">Visual organizers</legend>');
    expect(markup).toContain('<span aria-hidden="true">🧩</span>Student activity');
    expect(inputs(legacy).map((p) => [p.name, p.value, p.checked, p.disabled])).toEqual([
      ['organizerExportMode', 'completed', false, false], ['organizerExportMode', 'activity', true, false], ['organizerExportMode', 'both', false, false],
    ]);

    const set = vi.fn();
    inputs(build({ includeOutline: true, vennExportMode: 'activity' }, set))[2].onChange();
    expect(set.mock.calls[0][0]({ includeOutline: true, vennExportMode: 'activity', includeQuiz: true }))
      .toEqual({ includeOutline: true, vennExportMode: 'both', organizerExportMode: 'both', includeQuiz: true });

    // Assessment mode keeps only the sort, and says why.
    const assessed = build({ includeOutline: true, organizerExportMode: 'both', assessmentMode: true });
    expect(inputs(assessed).map((p) => [p.value, p.checked, p.disabled])).toEqual([['completed', false, true], ['activity', true, false], ['both', false, true]]);
    expect(renderToStaticMarkup(assessed)).toContain('Assessment mode exports the activity without its completed reference or self-check answers.');
    expect(renderToStaticMarkup(build({ includeOutline: false }))).toMatch(/^<fieldset[^>]* hidden=""/);
  });
});
