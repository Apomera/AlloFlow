// The student version of a flow chart export: every step dealt out of order and lettered, each
// asking what comes next, as the app's Flow Builder does. Covers the HTML export and its modes,
// paper copies, the runtime check, the Submission Inbox grader, NotebookLM and Slides, and the
// copies of the flow plan those surfaces keep.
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

const stepId = (title) => {
  let h = 2166136261;
  for (let i = 0; i < title.length; i++) { h ^= title.charCodeAt(i); h = Math.imul(h, 16777619); }
  return 's' + (h >>> 0).toString(36);
};

// A plain sequence: no connections, so each step leads to the next.
const linear = { type: 'outline', id: 'pf-bread', title: 'Bread', data: {
  main: 'Making Bread', structureType: 'Process Flow / Sequence',
  branches: [
    { title: 'Mix the flour and water', items: ['Use warm water'] },
    { title: 'Knead the dough' },
    { title: 'Let it rise' },
    { title: 'Shape the loaf' },
    { title: 'Bake for 30 minutes' },
  ],
} };
// A labelled decision, a merge and an unlabelled fork.
const branching = { type: 'outline', id: 'fc-plant', title: 'Plant care', data: {
  main: 'Caring for a Plant', structureType: 'Flow Chart',
  branches: [
    { title: 'Is the soil dry?', items: ['Touch the soil'], connections: [{ target: 1, label: 'Yes' }, { target: 2, label: 'No' }] },
    { title: 'Water the plant', connections: [{ target: 3, label: '' }] },
    { title: 'Wait a day', connections: [{ target: 3, label: '' }] },
    { title: 'Check the leaves', connections: [{ target: 4, label: '' }, { target: 5, label: '' }] },
    { title: 'Record the height', connections: [] },
    { title: 'Take a photo', connections: [] },
  ],
} };
const titleOf = (item) => Object.fromEntries(item.data.branches.map((b) => [stepId(b.title), b.title]));

const render = (item, cfg, isTeacher = false) => pipeline.generateResourceHTML(item, isTeacher, {}, cfg);
const docOf = (html) => new JSDOM(html).window.document;
const flowSteps = (doc) => [...doc.querySelectorAll('.alloflow-flow-step')].map((li) => ({
  id: li.getAttribute('data-flow-step'),
  letter: li.querySelector('.alloflow-flow-letter').textContent.trim(),
  title: li.querySelector('.alloflow-flow-title').firstChild.textContent.trim(),
  details: [...li.querySelectorAll('.alloflow-flow-details li')].map((d) => d.textContent.trim()),
  routes: [...li.querySelectorAll('.alloflow-flow-route')].map((r) => {
    const select = r.querySelector('select');
    return {
      label: r.querySelector('.alloflow-flow-route-label').textContent.trim(),
      select,
      key: select && select.getAttribute('data-allo-response-key'),
      type: select && select.getAttribute('data-allo-response-type'),
      answer: select && select.getAttribute('data-flow-answer'),
      group: select && select.getAttribute('data-flow-group'),
      aria: select && select.getAttribute('aria-label'),
    };
  }),
}));
// Steps shown just above the step they lead to: a deal with many of these gives the order away.
const keptPairs = (steps) => steps.filter((s, i) => i > 0 && steps[i - 1].routes.some((r) => r.answer === s.id)).length;

function runtimeDom(html, stored = []) {
  const errors = [];
  const virtualConsole = new VirtualConsole();
  virtualConsole.on('jsdomError', (error) => {
    const message = String(error?.stack || error?.message || error || '');
    if (/SyntaxError|Uncaught/i.test(message)) errors.push(message);
  });
  const dom = new JSDOM(html, {
    runScripts: 'dangerously', pretendToBeVisual: true,
    url: 'https://example.test/flow-chart.html?nickname=TestLearner',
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
  delete window.PptxGenJS;
});

describe('flow chart student version in the HTML export', () => {
  it('deals a sequence out of order and asks what comes after each step', () => {
    const html = render(linear, { organizerExportMode: 'activity' });
    const doc = docOf(html);
    const root = doc.querySelector('.alloflow-flow-activity');
    expect(root.getAttribute('data-allo-flow-activity')).toBe('activity');
    expect(doc.querySelector('.flowchart-print-wrapper')).toBeNull();

    const steps = flowSteps(doc);
    const titles = linear.data.branches.map((b) => b.title);
    expect(steps.map((s) => s.letter)).toEqual(['A', 'B', 'C', 'D', 'E']);
    expect(steps.map((s) => s.title).sort()).toEqual(titles.slice().sort());
    expect(steps.map((s) => s.title)).not.toEqual(titles);
    expect(keptPairs(steps)).toBe(0);
    expect(steps.find((s) => s.title === 'Mix the flour and water').details).toEqual(['Use warm water']);
    steps.forEach((s) => {
      expect(s.id).toBe(stepId(s.title));
      expect(s.routes).toHaveLength(1);
      const [r] = s.routes;
      expect(r.label).toBe('Next step');
      expect(r.type).toBe('flow-next');
      expect(r.key).toBe(`pf-bread:flow:${s.id}:next:0`);
      expect(r.aria).toBe(`What comes after ${s.title}?`);
      const at = titles.indexOf(s.title);
      expect(r.answer).toBe(at === titles.length - 1 ? 'end' : stepId(titles[at + 1]));
      // Every other step, lettered, then the last-step choice; never the step itself.
      const opts = [...r.select.options].map((o) => `${o.value}|${o.textContent.trim()}`);
      expect(opts[0]).toBe('|Choose…');
      expect(opts.at(-1)).toBe('end|This is the last step');
      expect(opts.slice(1, -1)).toEqual(steps.filter((o) => o !== s).map((o) => `${o.id}|${o.letter}. ${o.title}`));
    });
    expect(render(linear, { organizerExportMode: 'activity' })).toBe(html);

    // Paper: directions and a writing line per route. View as text lists the dealt steps only.
    expect(root.querySelector('.alloflow-flow-print-only').textContent).toContain('write the letter of the step that comes next');
    expect(root.querySelectorAll('.alloflow-flow-blank')).toHaveLength(5);
    const text = doc.querySelector('details.diagram-text-fallback .diagram-text-fallback-body').textContent;
    expect(text).toContain('Flow chart activity: the steps are out of order.');
    expect(text.indexOf(`A. ${steps[0].title}`)).toBeLessThan(text.indexOf(`B. ${steps[1].title}`));
    expect(text).not.toMatch(/Step \d/);
  });

  it('gives a decision one answer per route and lets unlabelled routes come in either order', () => {
    const steps = flowSteps(docOf(render(branching, { organizerExportMode: 'activity' })));
    const by = Object.fromEntries(steps.map((s) => [s.title, s]));
    expect(by['Is the soil dry?'].routes.map((r) => [r.label, r.answer, r.aria])).toEqual([
      ['Yes: next step', stepId('Water the plant'), 'What comes after Is the soil dry? (Yes)?'],
      ['No: next step', stepId('Wait a day'), 'What comes after Is the soil dry? (No)?'],
    ]);
    expect(by['Is the soil dry?'].routes.map((r) => r.group)).toEqual([`${stepId('Is the soil dry?')}|yes`, `${stepId('Is the soil dry?')}|no`]);
    // A merge: both paths lead to the same step.
    expect(by['Water the plant'].routes[0].answer).toBe(stepId('Check the leaves'));
    expect(by['Wait a day'].routes[0].answer).toBe(stepId('Check the leaves'));
    const fork = by['Check the leaves'].routes;
    expect(fork.map((r) => r.label)).toEqual(['Path 1: next step', 'Path 2: next step']);
    expect(fork[0].group).toBe(fork[1].group);
    // As in the app's Flow Builder, a step with no route leads to the next step; only the last step ends.
    expect(by['Record the height'].routes.map((r) => r.answer)).toEqual([stepId('Take a photo')]);
    expect(by['Take a photo'].routes.map((r) => r.answer)).toEqual(['end']);
    const text = docOf(render(branching, { organizerExportMode: 'activity' })).querySelector('.diagram-text-fallback-body').textContent;
    expect(text).toContain('Is the soil dry? (Yes / No)');
    expect(text).toContain('Check the leaves (Path 1 / Path 2)');
  });

  it('keeps the completed chart when the steps cannot make an activity', () => {
    const short = { type: 'outline', id: 'fc-short', data: { structureType: 'Flow Chart', branches: [{ title: 'Start' }, { title: 'Stop' }] } };
    const untitled = { type: 'outline', id: 'fc-blank', data: { structureType: 'Flow Chart', branches: [{ title: 'Start' }, { title: '' }, { title: 'Stop' }] } };
    for (const item of [short, untitled]) {
      const doc = docOf(render(item, { organizerExportMode: 'activity' }));
      expect(doc.querySelector('.alloflow-flow-activity')).toBeNull();
      expect(doc.querySelector('.flowchart-print-wrapper')).toBeTruthy();
    }
  });

  it('reads organizerExportMode first, then the older Venn-only vennExportMode', () => {
    const cases = [[{}, null], [{ vennExportMode: 'activity' }, 'activity'], [{ organizerExportMode: 'completed', vennExportMode: 'activity' }, null], [{ organizerExportMode: 'both' }, 'both']];
    for (const [cfg, want] of cases) {
      const doc = docOf(render(linear, cfg));
      expect(doc.querySelector('.alloflow-flow-activity')?.getAttribute('data-allo-flow-activity') || null).toBe(want);
      expect(!!doc.querySelector('.flowchart-print-wrapper')).toBe(want !== 'activity');
    }
  });

  it('puts the completed chart only in the teacher-only key in Both mode', () => {
    const doc = docOf(render(branching, { organizerExportMode: 'both' }));
    const key = doc.querySelector('.alloflow-venn-completed-reference.answer-key[data-allo-teacher-only="true"]');
    expect(key.querySelector('.flowchart-print-wrapper')).toBeTruthy();
    expect(key.querySelector('details.diagram-text-fallback').textContent).toContain('Yes: → Step 2 (Water the plant)');
    expect([...doc.querySelectorAll('.flowchart-print-wrapper')].filter((n) => !n.closest('[data-allo-teacher-only]'))).toHaveLength(0);
    const outside = [...doc.querySelectorAll('details.diagram-text-fallback')].filter((n) => !n.closest('[data-allo-teacher-only]'));
    expect(outside).toHaveLength(1);
    expect(outside[0].textContent).toContain('Flow chart activity');
  });

  it('gives an assessment the activity with no answers or self-check', () => {
    const doc = docOf(render(branching, { organizerExportMode: 'completed', assessmentMode: true }));
    const root = doc.querySelector('.alloflow-flow-activity');
    expect(root).toBeTruthy();
    expect(doc.querySelectorAll('[data-flow-answer], [data-flow-group]')).toHaveLength(0);
    expect(doc.querySelector('.alloflow-flow-check, [data-allo-self-check-btn]')).toBeNull();
    expect(doc.querySelector('.flowchart-print-wrapper, .alloflow-venn-completed-reference')).toBeNull();
    expect(root.textContent).toContain('Your teacher will check your answers after you submit.');
  });

  it('keeps the completed chart for the teacher copy and the pack answer key', () => {
    expect(render(linear, { organizerExportMode: 'completed' }, true)).toBe('');
    const teacher = docOf(render(linear, { organizerExportMode: 'activity' }, true));
    expect(teacher.querySelector('.flowchart-print-wrapper')).toBeTruthy();
    expect(teacher.querySelector('.alloflow-flow-activity')).toBeNull();
    expect(render(linear, { organizerExportMode: 'both' }, true)).toBe('');
    expect(render(linear, { organizerExportMode: 'activity', assessmentMode: true }, true)).toBe('');

    const pack = docOf(pipeline.generateFullPackHTML([linear, branching], 'Pack', true, {}, {
      includeOutline: true, organizerExportMode: 'activity', includeTeacherKey: true, annotations: [],
    }));
    expect(pack.querySelectorAll('.alloflow-flow-activity')).toHaveLength(2);
    const keys = [...pack.querySelectorAll('.flowchart-print-wrapper')];
    expect(keys).toHaveLength(2);
    keys.forEach((k) => expect(k.closest('.teacher-view')).toBeTruthy());
  });

  it('prints a worksheet with writing lines and no controls', () => {
    const doc = docOf(render(branching, { organizerExportMode: 'activity', isWorksheet: true }));
    const root = doc.querySelector('.alloflow-flow-activity');
    expect(root.querySelector('select, button, .alloflow-venn-screen-instructions')).toBeNull();
    expect(root.querySelectorAll('.alloflow-print-blank')).toHaveLength(8);
    expect(root.querySelector('.alloflow-flow-directions').textContent).toContain('Write END if nothing comes next.');
    expect(doc.querySelector('script')).toBeNull();
  });

  it('checks answers, accepts either order for unlabelled routes, saves, restores and resets', async () => {
    const html = pipeline.generateFullPackHTML([branching], 'Plants', false, {}, {
      includeOutline: true, organizerExportMode: 'activity', includeTeacherKey: false, annotations: [],
    });
    const first = runtimeDom(html);
    await waitForRuntime(first.dom);
    const win = first.dom.window;
    const doc = win.document;
    const root = doc.querySelector('.alloflow-flow-activity');
    const status = root.querySelector('.alloflow-venn-status');
    const steps = flowSteps(doc);
    const routes = steps.flatMap((s) => s.routes);
    const choose = (r, value) => { r.select.value = value; r.select.dispatchEvent(new win.Event('change', { bubbles: true })); };
    const check = () => root.querySelector('.alloflow-flow-check').click();
    routes.forEach((r) => choose(r, r.answer));
    check();
    expect(status.textContent).toBe('8 of 8 correct, 0 left blank.');
    expect(routes.every((r) => r.select.closest('.alloflow-flow-route').classList.contains('is-correct'))).toBe(true);
    expect(routes[0].select.closest('.alloflow-flow-route').querySelector('.alloflow-flow-mark').textContent).toBe('Correct');

    const fork = steps.find((s) => s.title === 'Check the leaves').routes;
    choose(fork[0], fork[1].answer);
    // Changing an answer clears the marks until the next check.
    expect(root.querySelectorAll('.is-correct, .is-wrong')).toHaveLength(0);
    choose(fork[1], fork[0].answer);
    check();
    expect(status.textContent).toBe('8 of 8 correct, 0 left blank.');
    choose(fork[1], fork[0].select.value);
    const decision = steps.find((s) => s.title === 'Is the soil dry?').routes;
    choose(decision[0], decision[1].answer);
    choose(decision[1], '');
    check();
    expect(status.textContent).toBe('5 of 8 correct, 1 left blank.');
    expect(fork[1].select.closest('.alloflow-flow-route').classList.contains('is-wrong')).toBe(true);
    expect(fork[1].select.closest('.alloflow-flow-route').querySelector('.alloflow-flow-mark').textContent).toBe('Not this one');
    expect(decision[0].select.closest('.alloflow-flow-route').classList.contains('is-wrong')).toBe(true);
    routes.forEach((r) => choose(r, r.answer));

    const contract = win.__alloflowSubmissionResponseContract;
    const responses = Object.fromEntries(Object.entries(contract.collectNamedResponses()).map(([k, v]) => [k.replace(/^allo-response:/, ''), v]));
    routes.forEach((r) => expect(responses[r.key]).toBe(r.answer));
    const entries = contract.collectManifest().entries.filter((e) => e.responseType === 'flow-next');
    expect(entries).toHaveLength(8);
    const yes = entries.find((e) => e.key.endsWith(`${stepId('Is the soil dry?')}:next:0`));
    expect(yes).toMatchObject({ partLabel: 'Yes: next step', question: 'What comes after Is the soil dry? (Yes)?' });
    expect(yes.valueLabels.end).toBe('This is the last step');
    expect(Object.values(yes.valueLabels)).toContain(`${steps.find((s) => s.title === 'Water the plant').letter}. Water the plant`);
    expect(first.errors).toEqual([]);

    const stored = Array.from({ length: win.localStorage.length }, (_, i) => [win.localStorage.key(i), win.localStorage.getItem(win.localStorage.key(i))]);
    win.close();
    const second = runtimeDom(html, stored);
    await waitForRuntime(second.dom);
    const again = flowSteps(second.dom.window.document).flatMap((s) => s.routes);
    again.forEach((r) => expect(r.select.value).toBe(r.answer));
    second.dom.window.document.querySelector('.alloflow-flow-reset').click();
    again.forEach((r) => expect(r.select.value).toBe(''));
    expect(second.dom.window.document.querySelector('.alloflow-flow-activity .alloflow-venn-status').textContent).toBe('Answers cleared.');
    expect(second.errors).toEqual([]);
    second.dom.window.close();
  });
});

describe('Submission Inbox grading of flow charts', () => {
  const routesOf = (item) => flowSteps(docOf(render(item, { organizerExportMode: 'activity' }))).flatMap((s) => s.routes.map((r) => ({ ...r, step: s })));

  it('grades each route against the teacher\'s chart', () => {
    const routes = routesOf(branching);
    const responses = Object.fromEntries(routes.map((r) => [r.key, r.answer]));
    const decisionNo = routes.find((r) => r.label === 'No: next step');
    responses[decisionNo.key] = stepId('Water the plant');
    // A step title with its letter, or END, is read like the option it names.
    const water = routes.find((r) => r.step.title === 'Water the plant');
    responses[water.key] = 'C. Check the leaves';
    const last = routes.find((r) => r.step.title === 'Take a photo');
    responses[last.key] = 'END';
    const grades = inboxMeta.exportedQuizAutoGrades({ responses }, [branching]);
    routes.forEach((r) => expect(grades[r.key]).toMatchObject({ score: r === decisionNo ? 0 : 100, origin: 'answer-key' }));
    expect(grades[decisionNo.key].feedback).toBe('Auto-scored against the flow chart key (expected Wait a day).');
    expect(grades[water.key].feedback).toBe('Auto-scored against the flow chart key (Check the leaves).');
    expect(grades[last.key].feedback).toBe('Auto-scored against the flow chart key (This is the last step).');
  });

  it('grades unlabelled routes of one step in either order, each answer once', () => {
    const fork = routesOf(branching).filter((r) => r.step.title === 'Check the leaves');
    const [a, b] = fork;
    const swapped = inboxMeta.exportedQuizAutoGrades({ responses: { [a.key]: b.answer, [`allo-response:${b.key}`]: a.answer } }, [branching]);
    expect(swapped[a.key].score).toBe(100);
    expect(swapped[`allo-response:${b.key}`].score).toBe(100);
    const twice = inboxMeta.exportedQuizAutoGrades({ responses: { [`allo-response:${a.key}`]: a.answer, [b.key]: a.answer } }, [branching]);
    expect(twice[`allo-response:${a.key}`].score).toBe(100);
    twice[a.key] = twice[`allo-response:${a.key}`];
    expect([twice[a.key].score, twice[b.key].score]).toEqual([100, 0]);
    expect(twice[b.key].feedback).toBe('Auto-scored against the flow chart key (expected Record the height / Take a photo).');
  });

  it('leaves edited steps and unknown resources ungraded and resolves a chart without an id', () => {
    const edited = { [`fc-plant:flow:${stepId('Water the plant, edited')}:next:0`]: stepId('Check the leaves') };
    expect(inboxMeta.exportedQuizAutoGrades({ responses: edited }, [branching])).toEqual({});
    const routes = routesOf(branching);
    expect(inboxMeta.exportedQuizAutoGrades({ responses: { [routes[0].key]: routes[0].answer } }, [linear])).toEqual({});
    expect(inboxMeta.exportedQuizAutoGrades({ responses: { [routes[0].key.replace(/:next:\d+$/, ':next:9')]: 'end' } }, [branching])).toEqual({});

    const idless = { type: 'outline', data: linear.data };
    const idlessRoutes = routesOf(idless);
    expect(idlessRoutes[0].key.startsWith('organizer:flow:')).toBe(true);
    const responses = Object.fromEntries(idlessRoutes.map((r) => [r.key, r.answer]));
    const grades = inboxMeta.exportedQuizAutoGrades({ responses }, [idless]);
    idlessRoutes.forEach((r) => expect(grades[r.key]).toMatchObject({ score: 100 }));
    expect(inboxMeta.exportedQuizAutoGrades({ responses }, [idless, { ...idless }])).toEqual({});
  });

  it('names the step and route in the prompt and finds the resource prefix', () => {
    const key = `fc-plant:flow:${stepId('Is the soil dry?')}:next:1`;
    expect(inboxMeta.lookupTrustedHistoryPrompt(key, [branching])).toBe('Flow chart, what comes after: Is the soil dry? (No)');
    expect(inboxMeta.lookupTrustedHistoryPrompt(`pf-bread:flow:${stepId('Let it rise')}:next:0`, [linear])).toBe('Flow chart, what comes after: Let it rise');
    expect(inboxMeta.responseResourcePrefix(key)).toBe('fc-plant');
    expect(inboxMeta.responseResourcePrefix(`allo-response:a:b:flow:${stepId('x')}:next:0`)).toBe('a:b');
  });
});

// The Builder's NotebookLM button, run on its own as in organizer_sort_export.test.js.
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
  const a = src.indexOf(start);
  const b = src.indexOf(end, a);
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
  const stepLines = (md) => md.split('\n').filter((l) => /^- \*\*[A-Z]\.\*\* /.test(l));

  it('gives NotebookLM lettered steps out of order for a student or assessment copy', async () => {
    const md = await runNlm([branching], { includeAnswerKey: false, organizerExportMode: 'activity' });
    expect(md).toContain('### Steps, out of order');
    expect(md).toContain('Write END if nothing comes next.');
    const lines = stepLines(md);
    expect(lines).toHaveLength(6);
    expect(lines.map((l) => l.slice(4, 5))).toEqual(['A', 'B', 'C', 'D', 'E', 'F']);
    expect(lines.find((l) => l.includes('Is the soil dry?'))).toMatch(/— Next step: Yes: ____; No: ____$/);
    expect(lines.find((l) => l.includes('Check the leaves'))).toMatch(/— Next step: Path 1: ____; Path 2: ____$/);
    expect(lines.find((l) => l.includes('Wait a day'))).toMatch(/— Next step: ____$/);
    expect(md).toContain('  - Touch the soil');
    expect(await runNlm([branching], { includeAnswerKey: false, organizerExportMode: 'activity' })).toBe(md);

    const lin = stepLines(await runNlm([linear], { includeAnswerKey: false, organizerExportMode: 'activity' }));
    const order = lin.map((l) => linear.data.branches.findIndex((b) => l.includes(b.title)));
    expect(order.filter((n, i) => i > 0 && order[i - 1] + 1 === n)).toHaveLength(0);

    expect(stepLines(await runNlm([branching], { includeAnswerKey: true, assessmentMode: true, organizerExportMode: 'completed' }))).toHaveLength(6);
    expect(stepLines(await runNlm([branching], { includeAnswerKey: true, organizerExportMode: 'activity' }))).toHaveLength(0);
    expect(stepLines(await runNlm([branching], { includeAnswerKey: false, organizerExportMode: 'completed' }))).toHaveLength(0);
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
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:flow-chart');
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    const exporter = window.AlloModules.createExport({
      liveRef: { current: {
        history, generatedContent: history[0], sourceTopic: 'Plants', gradeLevel: 'Grade 4', studentResponses: {},
        exportConfig: { annotations: [], ...exportConfig }, addToast: () => {},
        t: (k, f) => (typeof f === 'string' ? f : k), getDefaultTitle: (type) => String(type || 'Resource'),
        language: 'en', leveledTextLanguage: 'English', outputLanguage: 'English',
      } },
      warnLog: () => {}, debugLog: () => {},
      escapeXml: (v) => String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'),
      generateUUID: (() => { let n = 0; return () => 'uuid-flow-' + (++n); })(),
    });
    return { exporter, slides };
  }

  it('gives Slides the lettered steps for a student deck and not for a teacher deck', async () => {
    const studentCfg = { audience: 'student', organizerExportMode: 'activity', includeAnswerKey: false };
    const stu = setupExporter([branching], studentCfg);
    await stu.exporter.handleExportSlides(studentCfg);
    const notes = stu.slides.flatMap((s) => s.notes).join('\n');
    expect(notes).toContain('Flow chart activity, steps out of order: A. ');
    expect(notes).toMatch(/Is the soil dry\?  —  Yes: ______   No: ______/);
    expect(notes).toMatch(/Check the leaves  —  Path 1: ______   Path 2: ______/);
    expect(notes).toMatch(/Wait a day  —  Next step: ______/);

    const teacherCfg = { audience: 'teacher', organizerExportMode: 'activity', includeTeacherKey: true, includeAnswerKey: true };
    const tch = setupExporter([branching], teacherCfg);
    await tch.exporter.handleExportSlides(teacherCfg);
    expect(tch.slides.flatMap((s) => s.notes).join('\n')).not.toContain('Flow chart activity');
  });
});

describe('the copies of the flow plan', () => {
  const builder = new Function('window', between(read('view_export_preview_source.jsx'), 'function _builderOrganizerExportMode(cfg) {', 'function ExportPreviewView(props) {')
    + '\nreturn _builderFlowSequencePlan;');
  const exporter = new Function('window', 'function _alloW2T(key, fallback) { return fallback; }\n'
    + between(read('export_source.jsx'), 'function _exportOrganizerMode(cfg) {', 'const createExport = (deps) =>')
    + '\nreturn _exportFlowSequencePlan;');
  const fixtures = [
    linear.data.branches,
    branching.data.branches,
    // Legacy connectsTo, bad targets, a self-link, a repeated target, an empty middle step and repeated titles.
    [{ title: 'Start', connectsTo: [2, 2, 0, 9, 'x'] }, { title: 'Loop', connections: [] }, { title: 'Loop', connections: [{ to: 0, condition: 'Again' }, { target: 3 }] }, { title: 'Stop' }],
    [{ title: 'Uno', title_en: 'One', items: [{ text: 'a' }, ''] }, { title: 'Dos' }, { title: 'Tres' }],
    [{ title: 'Start' }, { title: 'Stop' }],
    [{ title: 'Start' }, { title: '  ' }, { title: 'Stop' }],
    Array.from({ length: 27 }, (_, i) => ({ title: 'Step ' + i })),
  ];

  it('gives the Inbox, NotebookLM and Slides the steps and answers the HTML export uses', () => {
    const b = builder(window);
    const e = exporter(window);
    fixtures.forEach((branches, n) => {
      for (const structureType of ['Flow Chart', 'Process Flow / Sequence']) {
        const doc = docOf(render({ type: 'outline', id: `fx-${n}`, data: { structureType, branches } }, { organizerExportMode: 'activity' }));
        const inbox = inboxMeta.flowSequencePlan(structureType, branches);
        const fromBuilder = b(structureType, branches);
        const fromExport = e(structureType, branches);
        if (!doc.querySelector('.alloflow-flow-activity')) {
          expect([inbox, fromBuilder, fromExport]).toEqual([null, null, null]);
          continue;
        }
        const html = flowSteps(doc).map((s) => `${s.id}|${s.title}|${s.routes.map((r) => `${r.group.split('|')[1]}>${r.answer}`).join(',')}`).sort();
        expect(inbox.steps.map((s) => `${s.stepId}|${s.title}|${s.slots.map((sl) => `${sl.group}>${sl.answer}`).join(',')}`).sort()).toEqual(html);
        const idOf = inbox.steps.map((s) => s.stepId);
        for (const copy of [fromBuilder, fromExport]) {
          expect(copy.steps.map((s, i) => `${idOf[i]}|${s.title}|${s.slots.map((sl) => `${sl.label.toLowerCase()}>${sl.next < 0 ? 'end' : idOf[sl.next]}`).join(',')}`).sort()).toEqual(html);
        }
      }
    });
    expect(inboxMeta.flowSequencePlan('T-Chart', linear.data.branches)).toBeNull();
  });
});

describe('the Document Builder setting and strings', () => {
  it('offers the Visual organizers choice for flow charts', () => {
    const src = read('view_export_preview_source.jsx');
    expect(src).toContain("['Venn Diagram', 'T-Chart', 'Cause and Effect', 'Flow Chart', 'Process Flow / Sequence'].concat(Object.keys(_BUILDER_CATEGORY_SORT_DEFAULTS)).includes(h.data.structureType || 'Structured Outline')");
    const strings = JSON.parse(read('ui_strings.js'));
    expect(strings.export_preview.ui.organizer_mode_activity).toBe('Student activity');
    expect(strings.export_preview.ui.organizer_mode_hint).toContain('flow charts');
    for (const key of ['flow_choose', 'flow_end_option', 'flow_path', 'flow_route_next', 'flow_next', 'flow_next_for', 'flow_next_for_route', 'flow_check',
      'flow_mark_right', 'flow_mark_wrong', 'flow_score', 'flow_reset', 'flow_howto', 'flow_self_check_hint', 'flow_teacher_review_hint',
      'flow_print_directions', 'flow_steps_aria', 'flow_text']) {
      expect(typeof strings.export[key]).toBe('string');
    }
    expect(strings.submission_inbox.ui.auto_scored_against_flow_key_expected).toBe('Auto-scored against the flow chart key (expected {step}).');
  });
});
