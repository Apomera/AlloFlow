// Communications Studio drafting behaviour, driven through the SHIPPED module
// with real React and a mocked model (2026-09-23).
//
// Each block pins a defect found by running the tool, not by reading it:
//   - every call used JSON mode, so letters and translations came back as JSON;
//   - a 120-student grid sent 40 students and nothing said the rest were gone,
//     and a reply that skipped or renamed a student was not noticed;
//   - a Spanish translation was copied under a "Somali" heading after the
//     language changed, and a translation of an older draft was still copied;
//   - peeking at another template erased the draft, and closing discarded
//     everything with no question asked (nothing in the studio is saved).

import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { readFileSync } from 'node:fs';

// Each test drives many React commits; on a loaded shared machine one has
// taken 9 s against 0.4 s alone, so the 5 s default reads load as failure.
vi.setConfig({ testTimeout: 30000 });

const require2 = createRequire(import.meta.url);
const modulesDir = resolve(process.cwd(), 'desktop/web-app/node_modules');
let React;
let ReactDOMClient;
let act;
let Panel;
let root;
let host;
let calls;
let copied;

beforeAll(() => {
  React = require2(resolve(modulesDir, 'react'));
  ReactDOMClient = require2(resolve(modulesDir, 'react-dom/client'));
  ({ act } = require2(resolve(modulesDir, 'react-dom/test-utils')));
  global.React = window.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  window.AlloModules = window.AlloModules || {};
  delete window.AlloModules.CommunicationsStudio;
  // eslint-disable-next-line no-new-func
  new Function(readFileSync(resolve(process.cwd(), 'communications_studio_module.js'), 'utf8'))();
  Panel = window.AlloModules.CommunicationsStudio.CommunicationsStudioPanel;
});

const PROSE = 'Dear families, this week we learned fractions.';
const SPANISH = 'Estimadas familias: esta semana aprendimos fracciones.';
const BACK = 'Dear families: this week we learned fractions.';
const codenamesIn = (prompt) => Array.from(prompt.matchAll(/^(S\d+) \|/gm), (m) => m[1]);

function mockModel(respond) {
  calls = [];
  window.callGemini = vi.fn(async (prompt, jsonMode, _search, _temp, _query, signal) => { calls.push({ prompt, json: jsonMode, signal }); return respond(prompt, jsonMode, signal); });
}
const plainModel = () => mockModel((prompt, json) => {
  if (json) return JSON.stringify(codenamesIn(prompt).map((c) => ({ codename: c, comment: prompt.startsWith('Translate each') ? `${c} en español` : `${c} comment` })));
  if (prompt.includes('back into English')) return BACK;
  return prompt.startsWith('Translate') ? SPANISH : PROSE;
});
// A model call that only ends when the studio aborts it.
const hangUntilAborted = (signal) => new Promise((_, reject) => {
  signal.addEventListener('abort', () => reject(Object.assign(new Error('aborted'), { name: 'AbortError' })));
});

beforeEach(() => {
  copied = [];
  window.alloCopyText = vi.fn(async (text) => { copied.push(text); return true; });
  window.__alloAddToast = vi.fn();
  plainModel();
});

afterEach(() => {
  if (root) { act(() => root.unmount()); root = null; }
  host?.remove();
  host = null;
  window.__alloFocusTrapStack = [];
  delete window.callGemini;
  vi.restoreAllMocks();
  localStorage.clear();
});

function mount(props = {}) {
  host = document.createElement('div');
  document.body.appendChild(host);
  root = ReactDOMClient.createRoot(host);
  act(() => root.render(React.createElement(Panel, { isOpen: true, t: (k) => k, onClose: () => {}, ...props })));
}

const dialog = () => host.querySelector('[role="dialog"]');
const q = (sel) => dialog().querySelector(sel);
const control = (label) => {
  const el = Array.from(dialog().querySelectorAll('label')).find((l) => l.textContent.trim().startsWith(label));
  if (!el) throw new Error(`no field labelled ${label}`);
  return el.querySelector('textarea, select');
};
const button = (text) => {
  const el = Array.from(dialog().querySelectorAll('button')).find((b) => b.textContent.trim().startsWith(text));
  if (!el) throw new Error(`no button ${text}`);
  return el;
};
const tab = (name) => Array.from(dialog().querySelectorAll('[role="tab"]')).find((b) => b.textContent === name);
const click = (el) => act(async () => { el.click(); });
const setValue = (el, value) => act(async () => {
  const proto = { SELECT: window.HTMLSelectElement, INPUT: window.HTMLInputElement }[el.tagName] || window.HTMLTextAreaElement;
  Object.getOwnPropertyDescriptor(proto.prototype, 'value').set.call(el, value);
  el.dispatchEvent(new window.Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
});
const escape = () => act(async () => { document.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })); });
const key = (el, k) => act(async () => { el.dispatchEvent(new window.KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true })); });
const draftBox = () => q('[data-comms-output]');
const rowBoxes = () => Array.from(dialog().querySelectorAll('[data-comms-row] > textarea'));
const rowTranslations = () => Array.from(dialog().querySelectorAll('[data-comms-row-translation]'), (b) => b.value);
const rowComments = () => rowBoxes().map((b) => b.value);
const rowCodenames = () => Array.from(dialog().querySelectorAll('[data-comms-row]'), (li) => li.getAttribute('data-comms-row'));
const toasts = () => window.__alloAddToast.mock.calls.map((c) => c[0]).join(' | ');
const grid = (n) => Array.from({ length: n }, (_, i) => `S${i + 1} | reads carefully | fractions | Perseverance 3`).join('\n');

async function draftFamilyUpdate() {
  await setValue(control('What we learned'), 'Fractions on a number line.');
  await click(button('Draft from my notes'));
}

describe('JSON mode', () => {
  it('is used only for the report-card batch; letters, replies and translations ask for plain text', async () => {
    mount();
    await draftFamilyUpdate();
    expect(draftBox().value).toBe(PROSE);
    await setValue(control('Also in'), 'Spanish');
    expect(button('Draft in Spanish').disabled).toBe(true);
    await click(q('[data-comms-reviewed]'));
    await click(button('Draft in Spanish'));
    await click(tab('Recommendation letter'));
    await setValue(control('Specific examples'), 'Shows clear reasoning.');
    await click(button('Draft from my notes'));
    await click(tab('Reply to a family message'));
    await setValue(control('What I want to say'), 'Thank you for your message.');
    await click(button('Draft from my notes'));
    await click(tab('Report-card comments (batch)'));
    await setValue(control('One student per line'), 'S1 | reads | rushing | Perseverance 3');
    await click(button('Draft from my notes'));
    expect(calls.map((c) => c.json)).toEqual([false, false, false, false, true]);
    expect(rowComments()).toEqual(['S1 comment']);
  });
});

describe('batch report cards', () => {
  it('drafts a 120-student grid in chunks, reports the skipped and renamed students, and retries only those', async () => {
    mockModel((prompt) => {
      const names = codenamesIn(prompt);
      const firstPass = calls.length <= 3;
      return JSON.stringify(names
        .filter((c) => !(firstPass && c === 'S57'))
        .map((c) => ({ codename: firstPass && c === 'S80' ? 'Student S80' : c, comment: `${c} comment` })));
    });
    mount();
    await click(tab('Report-card comments (batch)'));
    await setValue(control('One student per line'), grid(120));
    await click(button('Draft from my notes'));
    expect(calls.map((c) => [c.json, codenamesIn(c.prompt).length])).toEqual([[true, 40], [true, 40], [true, 40]]);
    const report = q('[data-comms-batch-report]');
    expect(report.textContent).toContain('118 of 120');
    expect(report.textContent).toContain('No comment came back for: S57, S80');
    expect(report.textContent).toContain('Student S80');
    expect(rowComments()).toHaveLength(118);
    expect(rowCodenames()).not.toContain('S57');

    await click(q('[data-comms-retry-missing]'));
    expect(calls).toHaveLength(4);
    expect(codenamesIn(calls[3].prompt)).toEqual(['S57', 'S80']);
    expect(q('[data-comms-batch-report]').textContent).toContain('120 of 120');
    expect(q('[data-comms-retry-missing]')).toBeNull();
    expect(rowCodenames()).toEqual(Array.from({ length: 120 }, (_, i) => 'S' + (i + 1)));
    expect(rowComments()[56]).toBe('S57 comment');
  });

  it('Stop keeps what came back, lists the rest as missing, and leaves them retryable', async () => {
    mockModel((prompt, json, signal) => (calls.length === 2
      ? hangUntilAborted(signal)
      : JSON.stringify(codenamesIn(prompt).map((c) => ({ codename: c, comment: `${c} comment` })))));
    mount();
    await click(tab('Report-card comments (batch)'));
    await setValue(control('One student per line'), grid(120));
    q('[data-comms-draft]').focus();
    await click(q('[data-comms-draft]'));
    expect(calls).toHaveLength(2);
    // Screen readers hear progress through the module's live region.
    expect(document.getElementById('allo-live-commstudio').textContent).toBe('Drafting comments 41 to 80 of 120.');
    const stopButton = q('[data-comms-stop]');
    expect(document.activeElement).toBe(stopButton);
    await click(stopButton);
    expect(calls).toHaveLength(2);
    expect(calls[1].signal.aborted).toBe(true);
    expect(q('[data-comms-batch-report]').textContent).toContain('40 of 120');
    expect(rowComments()).toHaveLength(40);
    expect(toasts()).toContain('Stopped. 80 students still need a comment.');
    expect(q('[data-comms-stop]')).toBeNull();
    expect(document.activeElement).toBe(q('[data-comms-draft]'));
    await click(q('[data-comms-retry-missing]'));
    expect(calls.slice(2).map((c) => codenamesIn(c.prompt).length)).toEqual([40, 40]);
    expect(rowComments()).toHaveLength(120);
  });

  it('closing the studio mid-batch cancels the request instead of leaving it running', async () => {
    mockModel((prompt, json, signal) => hangUntilAborted(signal));
    mount();
    await click(tab('Report-card comments (batch)'));
    await setValue(control('One student per line'), grid(3));
    await click(button('Draft from my notes'));
    expect(calls).toHaveLength(1);
    expect(calls[0].signal.aborted).toBe(false);
    act(() => root.unmount());
    root = null;
    expect(calls[0].signal.aborted).toBe(true);
  });

  it('shows each comment with its length, reading level and the character limit, which also reaches the prompt', async () => {
    mockModel((prompt) => JSON.stringify(codenamesIn(prompt).map((c) => ({
      codename: c,
      comment: c === 'S2' ? 'The student demonstrates considerable metacognitive sophistication, articulating interdisciplinary connections and consistently evaluating alternative representational strategies before committing.' : `${c} reads with care. Ask about fractions.`,
    }))));
    mount();
    await click(tab('Report-card comments (batch)'));
    await setValue(q('[data-comms-char-limit]'), '100');
    await setValue(control('One student per line'), grid(3));
    await click(button('Draft from my notes'));
    expect(calls[0].prompt).toContain('at most 100 characters including spaces');
    expect(q('[data-comms-row="S2"] [data-comms-row-chars]').textContent).toMatch(/^\d+\/100 characters$/);
    expect(q('[data-comms-row="S2"]').textContent).toContain('grade 12+');
    const summary = q('[data-comms-batch-summary]').textContent;
    expect(summary).toContain('3 comments.');
    expect(summary).toContain('1 over 100 characters: S2.');
    expect(summary).toContain('1 above the family reading target: S2.');
    expect(JSON.parse(localStorage.getItem('alloflow_comms_studio_prefs')).charLimit).toBe(100);
  });

  it('edits, copies and redoes one student without touching the others', async () => {
    mount();
    await click(tab('Report-card comments (batch)'));
    await setValue(control('One student per line'), grid(3));
    await click(button('Draft from my notes'));
    await setValue(rowBoxes()[1], 'S2 my own words.');
    expect(q('[data-comms-row="S2"]').textContent).toContain('edited');
    await click(q('[data-comms-row="S2"] button'));
    expect(copied.pop()).toBe('S2 my own words.');

    await click(q('[data-comms-redo="S3"]'));
    expect(calls).toHaveLength(2);
    expect(calls[1].json).toBe(true);
    expect(codenamesIn(calls[1].prompt)).toEqual(['S3']);
    expect(rowComments()).toEqual(['S1 comment', 'S2 my own words.', 'S3 comment']);

    await click(q('[data-comms-redo="S2"]'));
    expect(calls).toHaveLength(2);
    expect(q('[data-comms-confirm]').textContent).toContain('Replace your edited comment for S2?');
    await click(button('Replace it'));
    expect(calls).toHaveLength(3);
    expect(rowComments()[1]).toBe('S2 comment');
  });

  it('copies the batch as a table for a spreadsheet, which counts as sent', async () => {
    const onClose = vi.fn();
    mount({ onClose });
    await click(tab('Report-card comments (batch)'));
    await setValue(control('One student per line'), grid(2));
    await click(button('Draft from my notes'));
    await click(q('[data-comms-copy-table]'));
    expect(copied.pop()).toBe('Codename\tComment\nS1\tS1 comment\nS2\tS2 comment');
    await click(button('Close'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('a reply cut off at the output limit keeps the complete comments and leaves the rest to retry', async () => {
    mockModel((prompt) => {
      const names = codenamesIn(prompt);
      const full = JSON.stringify(names.map((c) => ({ codename: c, comment: `${c} comment` })));
      return calls.length === 1 ? full.slice(0, full.indexOf('"S3"') + 8) : full;
    });
    mount();
    await click(tab('Report-card comments (batch)'));
    await setValue(control('One student per line'), grid(4));
    await click(button('Draft from my notes'));
    expect(rowCodenames()).toEqual(['S1', 'S2']);
    expect(q('[data-comms-batch-report]').textContent).toContain('No comment came back for: S3, S4');
    await click(q('[data-comms-retry-missing]'));
    expect(codenamesIn(calls[1].prompt)).toEqual(['S3', 'S4']);
    expect(rowCodenames()).toEqual(['S1', 'S2', 'S3', 'S4']);
  });

  it('refuses a grid over the limit instead of drafting part of it', async () => {
    mount();
    await click(tab('Report-card comments (batch)'));
    await setValue(control('One student per line'), grid(251));
    await click(button('Draft from my notes'));
    expect(calls).toHaveLength(0);
    expect(window.__alloAddToast.mock.calls.map((c) => c[0]).join(' ')).toContain('251');
  });
});

describe('translations', () => {
  it('changing the language drops the old translation instead of relabelling it', async () => {
    mount();
    await draftFamilyUpdate();
    await setValue(control('Also in'), 'Spanish');
    await click(q('[data-comms-reviewed]'));
    await click(button('Draft in Spanish'));
    expect(q('[data-comms-translation]').value).toBe(SPANISH);
    await setValue(control('Also in'), 'Somali');
    expect(q('[data-comms-translation]')).toBeNull();
    await click(button('Copy all'));
    expect(copied[0]).not.toContain('Somali');
    expect(copied[0]).not.toContain(SPANISH);
  });

  it('asks before discarding a translation the teacher edited', async () => {
    mount();
    await draftFamilyUpdate();
    await setValue(control('Also in'), 'Spanish');
    await click(q('[data-comms-reviewed]'));
    await click(button('Draft in Spanish'));
    await setValue(q('[data-comms-translation]'), `${SPANISH} (revisado)`);
    await setValue(control('Also in'), 'Somali');
    expect(q('[data-comms-confirm]')).not.toBeNull();
    expect(q('[data-comms-translation]').value).toContain('(revisado)');
    await click(button('Keep editing'));
    expect(control('Also in').value).toBe('Spanish');
  });

  it('a translation of an older draft is left out of Copy until retranslated or confirmed', async () => {
    mount();
    await draftFamilyUpdate();
    await setValue(control('Also in'), 'Spanish');
    await click(q('[data-comms-reviewed]'));
    await click(button('Draft in Spanish'));
    await click(button('Copy all'));
    expect(copied[0]).toContain(`--- Spanish (machine draft; have a bilingual colleague check) ---\n${SPANISH}`);
    await setValue(draftBox(), `${PROSE} Next week: decimals.`);
    expect(q('[data-comms-translation-stale]')).not.toBeNull();
    await click(button('Copy all'));
    expect(copied[1]).not.toContain(SPANISH);
    await click(button('It still matches'));
    await click(button('Copy all'));
    expect(copied[2]).toContain(SPANISH);
  });
});

describe('work is not lost', () => {
  it('each template keeps its own draft while the studio is open', async () => {
    mount();
    await draftFamilyUpdate();
    await click(tab('Recommendation letter'));
    expect(draftBox().value).toBe('');
    await click(tab('Family update'));
    expect(draftBox().value).toBe(PROSE);
  });

  it('closing asks when something would be lost, and not after it was copied', async () => {
    const onClose = vi.fn();
    mount({ onClose });
    await setValue(control('What we learned'), 'Fractions.');
    await escape();
    expect(onClose).not.toHaveBeenCalled();
    expect(q('[data-comms-confirm]')).not.toBeNull();
    expect(document.activeElement).toBe(button('Keep editing'));
    await escape();
    expect(q('[data-comms-confirm]')).toBeNull();
    expect(onClose).not.toHaveBeenCalled();
    await click(button('Close'));
    await click(button('Discard and close'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('closes straight away once the draft was copied, but asks about a parked draft on another template', async () => {
    const onClose = vi.fn();
    mount({ onClose });
    await draftFamilyUpdate();
    await click(button('Copy all'));
    await click(button('Close'));
    expect(onClose).toHaveBeenCalledTimes(1);

    await click(tab('Recommendation letter'));
    await setValue(control('Specific examples'), 'Explains each step.');
    await click(button('Draft from my notes'));
    await click(tab('Family update'));
    await click(button('Close'));
    expect(q('[data-comms-confirm]')).not.toBeNull();
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('a prose redraft keeps the edited draft under Earlier drafts, and it can be brought back', async () => {
    mount();
    await draftFamilyUpdate();
    await setValue(draftBox(), `${PROSE} My own sentence.`);
    await click(button('Draft from my notes'));
    expect(calls).toHaveLength(2);
    expect(q('[data-comms-confirm]')).toBeNull();
    expect(draftBox().value).toBe(PROSE);
    expect(q('[data-comms-versions]').textContent).toContain('Earlier drafts (1)');
    expect(q('[data-comms-versions]').textContent).toContain('My own sentence.');
    await click(q('[data-comms-use-version="0"]'));
    expect(draftBox().value).toBe(`${PROSE} My own sentence.`);
    // The draft it replaced is kept in turn.
    expect(q('[data-comms-versions] li').textContent).toContain(PROSE);
    expect(q('[data-comms-versions] li').textContent).not.toContain('My own sentence.');
  });

  it('a report-card redraft asks before replacing comments the teacher edited', async () => {
    mount();
    await click(tab('Report-card comments (batch)'));
    await setValue(control('One student per line'), grid(2));
    await click(button('Draft from my notes'));
    await click(button('Draft from my notes'));
    expect(calls).toHaveLength(2);
    expect(q('[data-comms-confirm]')).toBeNull();
    await setValue(rowBoxes()[0], 'S1 my own words.');
    await click(button('Draft from my notes'));
    expect(calls).toHaveLength(2);
    expect(q('[data-comms-confirm]').textContent).toContain('Replace the comments you edited?');
    await click(button('Replace it'));
    expect(calls).toHaveLength(3);
    expect(rowComments()[0]).toBe('S1 comment');
  });

  it('asks before Fill from roster replaces a grid the teacher typed', async () => {
    mount({ roster: { students: { S1: '', S2: '' } } });
    await click(tab('Report-card comments (batch)'));
    const gridBox = () => control('One student per line');
    await setValue(gridBox(), 'X | typed by hand');
    await click(button('Fill from roster'));
    await click(button('Keep editing'));
    expect(gridBox().value).toBe('X | typed by hand');
    await click(button('Fill from roster'));
    await click(button('Replace it'));
    expect(gridBox().value).toMatch(/^S1 \|/);
    await click(button('Fill from roster'));
    expect(q('[data-comms-confirm]')).toBeNull();
  });
});

describe('names and sensitive messages', () => {
  it('a grid filled from the roster raises no name warning; a typed name in the first column does', async () => {
    mount({ roster: { students: { 'Brave Falcon': '', 'Calm Otter': '' } } });
    await click(tab('Report-card comments (batch)'));
    await click(button('Fill from roster'));
    expect(control('One student per line').value).toContain('Brave Falcon |');
    expect(q('[data-comms-name-warning]')).toBeNull();
    await setValue(control('One student per line'), 'Brave Falcon | x\nMaria Lopez | y');
    expect(q('[data-comms-unknown-codenames]').textContent).toContain('Maria Lopez');
  });

  it('flags first names in a pasted family message and replaces them on request, before anything is sent', async () => {
    mount();
    await click(tab('Reply to a family message'));
    await setValue(control('Their message'), "Hi, this is Jayden's mom. My daughter Maria has been upset.\nThanks,\nRosa");
    expect(q('[data-comms-name-warning]').textContent).toContain('Jayden, Maria, Rosa');
    await click(q('[data-comms-replace-names]'));
    expect(control('Their message').value).toBe("Hi, this is [Name]'s mom. My daughter [Name] has been upset.\nThanks,\n[Name]");
    expect(q('[data-comms-name-warning]')).toBeNull();
    await setValue(control('What I want to say'), 'The retest is Friday.');
    await click(button('Draft from my notes'));
    expect(calls[0].prompt).not.toMatch(/Jayden|Maria|Rosa/);
  });

  it('replacing names in the grid never turns a codename column into [Name]', async () => {
    mount();
    await click(tab('Report-card comments (batch)'));
    await setValue(control('One student per line'), 'Maria Lopez | Maria Lopez helps her group | |\nS2 | reads | |');
    await click(q('[data-comms-replace-names]'));
    expect(control('One student per line').value).toBe('Maria Lopez | [Name] helps her group | |\nS2 | reads | |');
  });

  it('warns when the draft brings in a name the teacher did not type', async () => {
    mockModel(() => 'Dear families, Marcus Hale led our fraction talk this week.');
    mount();
    await draftFamilyUpdate();
    expect(q('[data-comms-draft-names]').textContent).toContain('Marcus Hale');
  });

  it('replaces a name the model brought in, in a letter and in only the batch comment that has it', async () => {
    mockModel(() => 'Dear families, Marcus Hale led our fraction talk this week.');
    mount();
    await draftFamilyUpdate();
    await click(q('[data-comms-replace-draft-names]'));
    expect(draftBox().value).toBe('Dear families, [Name] led our fraction talk this week.');
    expect(q('[data-comms-draft-names]')).toBeNull();

    mockModel((prompt) => JSON.stringify(codenamesIn(prompt).map((c) => ({ codename: c, comment: c === 'S2' ? 'S2 helped Marcus Hale with fractions.' : `${c} reads well.` }))));
    await click(tab('Report-card comments (batch)'));
    await setValue(control('One student per line'), grid(3));
    await click(button('Draft from my notes'));
    expect(q('[data-comms-draft-names]').textContent).toContain('Marcus Hale');
    await click(q('[data-comms-replace-draft-names]'));
    expect(rowComments()).toEqual(['S1 reads well.', 'S2 helped [Name] with fractions.', 'S3 reads well.']);
    expect(q('[data-comms-row="S2"]').textContent).toContain('edited');
    expect(q('[data-comms-row="S1"]').textContent).not.toContain('edited');
    expect(q('[data-comms-draft-names]')).toBeNull();
  });

  it('does not repeat the warning in the draft for a name the teacher typed and was already warned about', async () => {
    mockModel(() => 'Dear families, Marcus Hale led our fraction talk this week.');
    mount();
    await setValue(control('What we learned'), 'Marcus Hale led the fraction talk.');
    await click(button('Draft from my notes'));
    expect(q('[data-comms-name-warning]').textContent).toContain('Marcus Hale');
    expect(q('[data-comms-draft-names]')).toBeNull();
  });

  it('flags safety and legal language in a family message without blocking the draft', async () => {
    mount();
    await click(tab('Reply to a family message'));
    await setValue(control('Their message'), 'He said he wants to hurt himself. We have also called our lawyer.');
    expect(q('[data-comms-sensitive-safety]').textContent).toContain('hurt himself');
    expect(q('[data-comms-sensitive-legal]').textContent).toContain('lawyer');
    await setValue(control('What I want to say'), 'The counselor will call today.');
    await click(button('Draft from my notes'));
    expect(calls).toHaveLength(1);
    expect(calls[0].prompt).toContain('say who at school will follow up');
  });
});

describe('back-translation check', () => {
  it('translates the translation back to English, and drops the check once the translation is edited', async () => {
    mount();
    await draftFamilyUpdate();
    await setValue(control('Also in'), 'Spanish');
    await click(q('[data-comms-reviewed]'));
    await click(button('Draft in Spanish'));
    await click(q('[data-comms-back-translate]'));
    const last = calls[calls.length - 1];
    expect(last.json).toBe(false);
    expect(last.prompt).toContain('Translate the following Spanish text back into English');
    expect(last.prompt).toContain(SPANISH);
    expect(q('[data-comms-back-check]').textContent).toContain(BACK);
    await setValue(q('[data-comms-translation]'), `${SPANISH} Gracias.`);
    expect(q('[data-comms-back-check]')).toBeNull();
  });
});

describe('template tabs follow the ARIA tabs pattern', () => {
  it('arrow keys, Home and End move between templates, and only the selected tab is in the Tab order', async () => {
    mount();
    const tabs = () => Array.from(dialog().querySelectorAll('[role="tab"]'));
    expect(tabs().map((b) => b.tabIndex)).toEqual([0, -1, -1, -1]);
    expect(tabs().every((b) => b.getAttribute('aria-controls') === 'comms-tabpanel')).toBe(true);
    expect(q('[role="tabpanel"]').getAttribute('aria-labelledby')).toBe(tabs()[0].id);
    tabs()[0].focus();
    await key(tabs()[0], 'ArrowRight');
    expect(tab('Report-card comments (batch)').getAttribute('aria-selected')).toBe('true');
    expect(document.activeElement).toBe(tab('Report-card comments (batch)'));
    expect(q('[role="tabpanel"]').getAttribute('aria-labelledby')).toBe('comms-tab-report-card');
    await key(document.activeElement, 'End');
    expect(document.activeElement).toBe(tab('Reply to a family message'));
    await key(document.activeElement, 'ArrowRight');
    expect(document.activeElement).toBe(tab('Family update'));
    await key(document.activeElement, 'ArrowLeft');
    expect(document.activeElement).toBe(tab('Reply to a family message'));
    await key(document.activeElement, 'Home');
    expect(document.activeElement).toBe(tab('Family update'));
    expect(tabs().map((b) => b.tabIndex)).toEqual([0, -1, -1, -1]);
  });
});

describe('simplify and shorten', () => {
  const HARD = 'The interdisciplinary curriculum emphasizes metacognitive strategies, collaborative inquiry, and sustained argumentation across multiple representational modalities.';
  const PLAIN = 'We practiced thinking about our thinking. We worked in groups.';

  it('rewrites a family draft above the reading target in plain text, and Undo brings back the original', async () => {
    mockModel((prompt) => (prompt.startsWith('Rewrite this') ? PLAIN : HARD));
    mount();
    await draftFamilyUpdate();
    expect(draftBox().value).toBe(HARD);
    await click(q('[data-comms-simplify]'));
    const last = calls[calls.length - 1];
    expect(last.json).toBe(false);
    expect(last.prompt).toContain('Rewrite this message to families in plainer words');
    expect(last.prompt).toContain('Keep every fact');
    expect(last.prompt).toContain(HARD);
    expect(draftBox().value).toBe(PLAIN);
    expect(q('[data-comms-simplify]')).toBeNull();
    await click(q('[data-comms-undo-simplify]'));
    expect(draftBox().value).toBe(HARD);
    // The restored text is the model's draft, not a teacher edit.
    await click(button('Draft from my notes'));
    expect(q('[data-comms-confirm]')).toBeNull();
  });

  it('shortens one comment over the character limit, with the limit in the prompt, and Undo restores it', async () => {
    const LONG = 'S2 reads with care and asks thoughtful questions about every chapter we read together in class this term.';
    mockModel((prompt, json) => (json
      ? JSON.stringify(codenamesIn(prompt).map((c) => ({ codename: c, comment: c === 'S2' ? LONG : `${c} reads well.` })))
      : 'S2 reads with care.'));
    mount();
    await click(tab('Report-card comments (batch)'));
    await setValue(q('[data-comms-char-limit]'), '60');
    await setValue(control('One student per line'), grid(2));
    await click(button('Draft from my notes'));
    expect(q('[data-comms-simplify-row="S1"]')).toBeNull();
    expect(q('[data-comms-simplify-row="S2"]').textContent).toBe('Shorten');
    await click(q('[data-comms-simplify-row="S2"]'));
    const last = calls[calls.length - 1];
    expect(last.json).toBe(false);
    expect(last.prompt).toContain('Rewrite this report-card comment');
    expect(last.prompt).toContain('At most 60 characters including spaces.');
    expect(last.prompt).toContain(LONG);
    expect(rowComments()).toEqual(['S1 reads well.', 'S2 reads with care.']);
    expect(q('[data-comms-row="S2"]').textContent).not.toContain('edited');
    await click(q('[data-comms-undo-row="S2"]'));
    expect(rowComments()[1]).toBe(LONG);
    expect(q('[data-comms-row="S2"]').textContent).not.toContain('edited');
  });
});

describe('per-student translation of a batch', () => {
  it('translates each comment under its student, copies it as a column, and retranslates only a changed comment', async () => {
    mount();
    await click(tab('Report-card comments (batch)'));
    await setValue(control('One student per line'), grid(3));
    await click(button('Draft from my notes'));
    await setValue(control('Also in'), 'Spanish');
    expect(q('[data-comms-translate-rows]').textContent).toBe('Draft in Spanish (3)');
    await click(q('[data-comms-translate-rows]'));
    const first = calls[calls.length - 1];
    expect(first.json).toBe(true);
    expect(first.prompt).toContain('Translate each report-card comment below into Spanish');
    expect(codenamesIn(first.prompt)).toEqual(['S1', 'S2', 'S3']);
    expect(rowTranslations()).toEqual(['S1 en español', 'S2 en español', 'S3 en español']);
    expect(q('[data-comms-translate-rows]')).toBeNull();
    expect(q('[data-comms-translated-count]').textContent).toContain('3 of 3 translated into Spanish');
    await click(q('[data-comms-copy-table]'));
    expect(copied.pop().split('\n').slice(0, 2)).toEqual(['Codename\tComment\tComment (Spanish)', 'S1\tS1 comment\tS1 en español']);

    await setValue(rowBoxes()[1], 'S2 new words.');
    expect(q('[data-comms-row-translation-stale="S2"]')).not.toBeNull();
    await click(q('[data-comms-copy-table]'));
    expect(copied.pop().split('\n')[2]).toBe('S2\tS2 new words.\t');
    await click(button('Copy all'));
    const all = copied.pop();
    expect(all).toContain('--- Spanish (machine draft; have a bilingual colleague check) ---\nS1: S1 en español\n\nS3: S3 en español');
    expect(all).not.toContain('S2 en español');

    expect(q('[data-comms-translate-rows]').textContent).toBe('Draft in Spanish (1)');
    await click(q('[data-comms-translate-rows]'));
    expect(codenamesIn(calls[calls.length - 1].prompt)).toEqual(['S2']);
    expect(q('[data-comms-row-translation-stale="S2"]')).toBeNull();
    expect(rowTranslations()[1]).toBe('S2 en español');
  });
});

describe('evidence check, notes and the attention filter', () => {
  const invented = (prompt) => JSON.stringify(codenamesIn(prompt).map((c) => ({
    codename: c,
    comment: c === 'S2' ? 'S2 scored 92% this term and she leads her group.' : `${c} reads well and likes math.`,
  })));

  it('flags a number and a pronoun that are not in that student\'s notes, and shows the notes', async () => {
    mockModel(invented);
    mount();
    await click(tab('Report-card comments (batch)'));
    await setValue(control('One student per line'), grid(3));
    await click(button('Draft from my notes'));
    const gaps = q('[data-comms-row-gaps="S2"]').textContent;
    expect(gaps).toContain('92%');
    expect(gaps).toContain('“she”, “her”');
    expect(q('[data-comms-row-gaps="S1"]')).toBeNull();
    const notes = q('[data-comms-row-notes="S2"]');
    expect(notes.tagName).toBe('DETAILS');
    expect(notes.textContent).toContain('Strengths: reads carefully');
    expect(notes.textContent).toContain('Habits: Perseverance 3');
  });

  it('checks pasted labels without a roster and leaves a corrected row mounted until focus moves away', async () => {
    mockModel(prompt => JSON.stringify(codenamesIn(prompt).map(codename => ({
      codename, comment:codename === 'S1' ? 'Ask S2 for a tip.' : 'I saw a good try.'
    }))));
    mount();
    await click(tab('Report-card comments (batch)'));
    await setValue(control('One student per line'), grid(3));
    await click(button('Draft from my notes'));
    expect(q('[data-comms-row="S1"] [data-comms-check-recipient]')).toBeTruthy();
    expect(q('[data-comms-row="S2"] [data-comms-check-recipient]')).toBeNull();
    await click(q('[data-comms-attention-toggle]'));
    expect(rowCodenames()).toEqual(['S1']);
    const field=rowBoxes()[0];
    await act(async()=>field.focus());
    await setValue(field, 'Ask');
    expect(document.activeElement).toBe(field);
    expect(q('[data-comms-row="S1"] [data-comms-check-recipient]')).toBeNull();
    await setValue(field, 'Ask for a tip.');
    expect(rowBoxes()[0]).toBe(field);
    await act(async()=>field.blur());
    expect(rowCodenames()).toEqual([]);
    await click(q('[data-comms-attention-toggle]'));
    expect(rowComments()[0]).toBe('Ask for a tip.');
  });

  it('includes cross-family labels and translation differences in review, also when searching by translated wording', async () => {
    mockModel(prompt => JSON.stringify(codenamesIn(prompt).map(codename => ({
      codename, comment:prompt.startsWith('Translate') ? (codename==='S2' ? 'S1 tuvo un 8%.' : 'Un buen día.') : 'A good day.'
    }))));
    mount();
    await click(tab('Report-card comments (batch)'));
    await setValue(control('One student per line'), grid(7));
    await click(button('Draft from my notes'));
    await setValue(control('Also in'), 'Spanish');
    await click(q('[data-comms-translate-rows]'));
    await click(q('[data-comms-attention-toggle]'));
    expect(rowCodenames()).toEqual(['S2']);
    expect(q('[data-comms-check-recipient]')).toBeTruthy();
    expect(q('[data-comms-check-numbers]')).toBeTruthy();
    expect(q('[data-comms-number-details]')).toBeNull();
    await setValue(q('#comms-batch-search'),'tuvo');
    expect(rowCodenames()).toEqual(['S2']);
    await click(q('[data-comms-include-row]'));
    expect(rowCodenames()).toEqual([]);
    await click(q('[data-comms-copy-all]'));
    expect(copied.at(-1)).not.toContain('tuvo');
  });

  it('routes only a changed measurement to batch review and clears the warning when the translation is omitted', async () => {
    mockModel(prompt => JSON.stringify(codenamesIn(prompt).map(codename => ({
      codename, comment: prompt.startsWith('Translate') ?
        (codename === 'S2' ? '82 dígitos correctos por minuto.' : '82 palabras correctas por minuto.') : '82 wcpm.'
    }))));
    mount();
    await click(tab('Report-card comments (batch)'));
    await setValue(control('One student per line'), grid(3).replaceAll('reads carefully', '82 wcpm'));
    await click(button('Draft from my notes'));
    await setValue(control('Also in'), 'Spanish');
    await click(q('[data-comms-translate-rows]'));
    await click(q('[data-comms-attention-toggle]'));
    expect(rowCodenames()).toEqual(['S2']);
    expect(q('[data-comms-check-units]')).not.toBeNull();
    expect(q('[data-comms-number-details]').textContent).toContain('82 dígitos correctos por minuto');
    await click(q('[data-comms-include-row]'));
    expect(rowCodenames()).toEqual([]);
    await click(q('[data-comms-copy-all]'));
    expect(copied.at(-1)).toContain('82 palabras correctas por minuto');
    expect(copied.at(-1)).not.toMatch(/dígitos|different units/);
  });

  it('can show only the comments that need a look', async () => {
    mockModel(invented);
    mount();
    await click(tab('Report-card comments (batch)'));
    await setValue(control('One student per line'), grid(3));
    await click(button('Draft from my notes'));
    const toggle = q('[data-comms-attention-toggle]');
    expect(toggle.textContent).toBe('Show only the ones to check (1)');
    expect(toggle.getAttribute('aria-pressed')).toBe('false');
    await click(toggle);
    expect(rowCodenames()).toEqual(['S2']);
    expect(q('[data-comms-attention-toggle]').getAttribute('aria-pressed')).toBe('true');
    await setValue(rowBoxes()[0], 'S2 likes math a lot.');
    expect(rowCodenames()).toEqual([]);
    expect(q('[data-comms-attention-empty]')).not.toBeNull();
    await click(q('[data-comms-attention-toggle]'));
    expect(rowCodenames()).toEqual(['S1', 'S2', 'S3']);
  });

  it('flags a number and a pronoun in a prose draft that the notes do not have', async () => {
    mockModel(() => 'Dear families, 25 students finished the unit and he helped everyone.');
    mount();
    await setValue(control('What we learned'), 'Fractions on a number line.');
    await click(button('Draft from my notes'));
    const gaps = q('[data-comms-draft-gaps]').textContent;
    expect(gaps).toContain('25');
    expect(gaps).toContain('“he”');
    await setValue(control('What we learned'), 'Fractions on a number line; 25 students finished; he helped.');
    expect(q('[data-comms-draft-gaps]')).toBeNull();
  });
});

describe('one family at a time', () => {
  const roster = { classId: 'group-one', className: 'Art', students: { Robin07: '', Pine09: '' } };
  const dashboardData = [['Robin07', 82], ['Pine09', 54]].map(([studentNickname, wcpm], i) => ({
    studentNickname, id: 'temp' + i, studentFileId: 'student-fixture-' + i,
    probeHistory: { [studentNickname]: [{ activity: 'orf', date: '2026-02-12', wcpm }] },
  }));
  const select = name => setValue(control('Codename'), name);
  const openReply = async () => { await click(tab('Reply to a family message')); await select('Robin07'); };
  const insert = () => click(q('[data-comms-insert-evidence]'));
  const refresh = (uploads, selectedRoster = roster) => act(() => root.render(React.createElement(Panel, { isOpen: true, t: k => k, roster: selectedRoster, dashboardData: uploads })));
  afterEach(() => { document.querySelectorAll('iframe[data-comms-print-frame]').forEach(f => f.remove()); });

  it('makes an editable reply from chosen teacher wording without sending the incoming message or family perspective', async () => {
    mount({ roster, dashboardData }); await openReply();
    await setValue(control('Their message'), 'Please call me privately.');
    await setValue(control('Family perspective'), 'Private home context');
    await setValue(control('A strength I noticed'), 'You explained both steps.');
    await setValue(control('What helped'), 'We used fraction strips.');
    await setValue(control('Question for the family'), 'What works at home?');
    await setValue(control('What I want to say'), 'My personal reminder');
    await setValue(draftBox(), 'Previous wording');
    expect(q('[data-comms-own-field="message"], [data-comms-own-field="familyInput"]')).toBeNull();
    const use = () => q('[data-comms-use-words]');
    expect(use().disabled).toBe(true);
    const choose = id => click(q('[data-comms-own-field="' + id + '"]'));
    await choose('familyQuestion'); await choose('strength'); await choose('support');
    await setValue(control('What helped'), 'We drew our own examples.');
    expect(q('[data-comms-own-field="support"]').checked).toBe(false);
    await click(use());
    const text = 'You explained both steps.\n\nWhat works at home?';
    expect(draftBox().value).toBe(text);
    expect(document.activeElement).toBe(draftBox());
    expect(q('[data-comms-copy-preview]').textContent).toBe(text);
    await click(q('[data-comms-copy-all]'));
    expect(copied.at(-1)).toBe(text);
    await click(q('[data-comms-print]'));
    expect(document.querySelector('iframe[data-comms-print-frame]').getAttribute('srcdoc')).not.toMatch(/AI helped|private|personal reminder|Private home/);
    expect(calls).toHaveLength(0);
    await click(q('[data-comms-use-version="0"]'));
    expect(draftBox().value).toBe('Previous wording');
    await select('Pine09');
    expect(q('[data-comms-own-field], [data-comms-copy-preview]')).toBeNull();
    await select('Robin07');
    expect(q('[data-comms-own-field="strength"]').checked).toBe(false);
    expect(JSON.stringify(localStorage)).not.toContain('Private home');
  });

  it('keeps an edited translation with the older draft, withholding it until the restored wording is checked', async () => {
    mount(); await draftFamilyUpdate();
    await setValue(control('Also in'), 'Spanish'); await click(q('[data-comms-reviewed]'));
    await click(button('Draft in Spanish'));
    await setValue(q('[data-comms-translation]'), 'Una nota revisada.');
    await click(q('[data-comms-own-field="learned"]')); await click(q('[data-comms-use-words]'));
    expect(q('[data-comms-copy-preview]').textContent).toBe('Fractions on a number line.');
    expect(q('[data-comms-translation]')).toBeNull();
    await click(q('[data-comms-use-version="0"]'));
    expect(q('[data-comms-translation]').value).toBe('Una nota revisada.');
    expect(q('[data-comms-reviewed]').checked).toBe(false);
    expect(q('[data-comms-copy-preview]').textContent).not.toContain('Una nota');
    await click(q('[data-comms-reviewed]'));
    expect(q('[data-comms-copy-preview]').textContent).toContain('Una nota revisada.');
  });

  it('spots an updated record in place, protects edits and offers one exact line replacement', async () => {
    mount({ roster, dashboardData }); await openReply();
    await setValue(control('What I want to say'), 'First line');
    await insert();
    expect(q('[data-comms-insert-evidence]').disabled).toBe(true);
    const before = control('What I want to say').value;
    await setValue(control('What I want to say'), before + '\nKeep this 82 wcpm line.');
    await setValue(draftBox(), 'Robin07 read 82 wcpm.');
    await setValue(control('Also in'), 'Spanish'); await click(q('[data-comms-reviewed]'));
    await click(button('Draft in Spanish'));
    const change = wcpm => refresh([{ ...dashboardData[0], probeHistory: { Robin07: [{ activity: 'orf', date: '2026-02-12', wcpm }] } }, dashboardData[1]]);
    await change(86);
    expect(q('[data-comms-reviewed]').checked).toBe(false);
    expect(q('[data-comms-fact-changed]').textContent).toContain('82 wcpm');
    expect(q('[data-comms-fact-preview]').textContent).toContain('86 wcpm');
    expect(q('[data-comms-copy-preview]').textContent).not.toContain(SPANISH);
    await click(q('[data-comms-replace-fact]'));
    expect(control('What I want to say').value).toBe(before.replace('82 wcpm', '86 wcpm') + '\nKeep this 82 wcpm line.');
    expect(draftBox().value).toBe('Robin07 read 82 wcpm.');
    expect(q('[data-comms-fact-changed]')).toBeNull();
    await change(87);
    await click(q('[data-comms-remove-fact]'));
    expect(control('What I want to say').value).toBe('First line\nKeep this 82 wcpm line.');
    expect(q('[data-comms-fact-changed]')).toBeNull();
  });

  it('preserves the teacher’s edits to a fact when the source later disappears', async () => {
    mount({ roster, dashboardData }); await openReply(); await insert();
    await setValue(control('What I want to say'), 'My wording about the reading');
    await refresh([{ ...dashboardData[0], probeHistory: {} }, dashboardData[1]]);
    expect(control('What I want to say').value).toBe('My wording about the reading');
    expect(q('[data-comms-replace-fact], [data-comms-remove-fact]')).toBeNull();
  });

  it('discards a draft based on superseded notes in the same learner file', async () => {
    let finish;
    mockModel(() => new Promise(resolve => { finish = resolve; }));
    mount({ roster, dashboardData }); await openReply(); await insert();
    await setValue(draftBox(), 'Original draft.');
    await click(q('[data-comms-draft]'));
    await setValue(control('What I want to say'), 'Corrected evidence');
    await act(async () => { finish('Old evidence only'); });
    expect(draftBox().value).toBe('Original draft.');
    expect(q('[data-comms-draft]').disabled).toBe(false);
    expect(toasts()).toContain('inputs changed');
  });

  it('excludes the active roster label from the number comparison but still checks matching digits in a score', async () => {
    mount({ roster, dashboardData }); await openReply();
    await setValue(draftBox(), 'Robin07 read 07 words and scored 82%.');
    await setValue(control('Also in'), 'Arabic'); await click(q('[data-comms-reviewed]'));
    mockModel(() => 'قرأ ٠٧ كلمات و ٨٢٪');
    await click(button('Draft in Arabic'));
    expect(q('[data-comms-check-message]')).toBeNull();
    await setValue(q('[data-comms-translation]'), 'قرأ ٨٢٪');
    expect(q('[data-comms-number-details] dd').textContent).toBe('07');
    await setValue(q('[data-comms-translation]'), 'Pine09 read ٨٢٪');
    expect(q('[data-comms-check-recipient]')).not.toBeNull();
    expect(q('[data-comms-number-details]')).toBeNull();
  });

  it('compares whole fractions, times, dates, negative signs and repeated values without exporting the review', async () => {
    mount({ roster, dashboardData }); await openReply();
    await setValue(draftBox(), '3/4 of the page. 09:30 on 02/04. Changes −5 and 12%, 12%.');
    await setValue(control('Also in'), 'Spanish'); await click(q('[data-comms-reviewed]'));
    mockModel(() => '4/3 de la página. 30:09 el 04/02. Cambios +5 y 12%.');
    await click(button('Draft in Spanish'));
    const diff = () => Array.from(document.querySelectorAll('[data-comms-number-details] dd')).map(n => n.textContent);
    expect(diff()).toEqual(['3/4 · 09:30 · 02/04 · -5 · 12%', '4/3 · 30:09 · 04/02 · +5']);
    expect(q('[data-comms-copy-preview]').textContent).not.toContain('3/4 · 09:30');
    await setValue(q('[data-comms-translation]'), '¾ de la página. 09:30 el 02 / 04. Cambios -5 y 12 %, 12%.');
    expect(diff()).toEqual([]);
    await setValue(q('[data-comms-translation]'), '¾ de la página. 09:30 el 02 / 04. Cambios -5 y 12 %.');
    expect(diff()).toEqual(['12%', 'None']);
    await setValue(q('[data-comms-translation]'), Array.from({length:20},(_,i)=>100+i).join(' '));
    expect(diff()[1]).toBe('100 · 101 · 102 · 103 · 104 · 105 · 106 · 107 · …');
  });

  it('matches measures by quantity, including repeated scores, without requiring a back-translation', async () => {
    mount({ roster, dashboardData }); await openReply();
    await setValue(draftBox(), 'Robin07 read 82 wcpm, 19 dcpm, 19 words correct per minute and 50%.');
    await setValue(control('Also in'), 'Spanish'); await click(q('[data-comms-reviewed]'));
    mockModel(() => '50 por ciento. 19 palabras correctas por minuto, 82 palabras por minuto y 19 dígitos por minuto.');
    await click(button('Draft in Spanish'));
    expect(q('[data-comms-check-message]')).toBeNull();
    const input = q('[data-comms-translation]');
    await setValue(input, '50%. 19 WCPM, 19 palabras por minuto, 82 dígitos correctos por minuto.');
    expect(q('[data-comms-check-units]')).not.toBeNull();
    expect(q('[data-comms-check-numbers]')).toBeNull();
    const details = () => Array.from(document.querySelectorAll('[data-comms-number-details] dd')).map(n => n.textContent);
    expect(details()).toEqual(['82 wcpm · 19 dcpm', '82 dígitos correctos por minuto · 19 palabras por minuto']);
    await setValue(input, '19 dcpm, 19 wcpm, 82 minutos y 50%.');
    expect(details()).toEqual(['82 wcpm', '82 minutos']);
    await click(q('[data-comms-copy-all]'));
    expect(copied.at(-1)).not.toMatch(/different units|82 wcpm ·/);
    await setValue(input, 'Pine09 19 dcpm, 19 wcpm, 82 minutos y 50%.');
    expect(q('[data-comms-check-recipient]')).not.toBeNull();
    expect(details()).toEqual([]);
    await setValue(input, '19 dcpm, 19 wcpm, 82 palabras por minuto y 50%.');
    expect(q('[data-comms-check-message]')).toBeNull();
  });

  it('tracks Arabic numerals, missing placeholders and a changed unit when checking meaning', async () => {
    mount({ roster, dashboardData }); await openReply();
    await setValue(draftBox(), '[Student] read 82 wcpm and 50% of the list.');
    await setValue(control('Also in'), 'Arabic'); await click(q('[data-comms-reviewed]'));
    mockModel(prompt => prompt.includes('back into English') ? '[Student] read 82% and 50%.' : '[Student] قرأ ٨٢ و ٥٠٪');
    await click(button('Draft in Arabic'));
    expect(q('[data-comms-check-message]')).toBeNull();
    expect(q('[data-comms-copy-preview] [lang="ar"]').dir).toBe('rtl');
    await click(q('[data-comms-back-translate]'));
    expect(q('[data-comms-check-back]').textContent).toContain('82%');
    await setValue(q('[data-comms-translation]'), 'قرأ ٢٨ و ٥٠٪');
    expect(q('[data-comms-check-back]')).toBeNull();
    expect(q('[data-comms-check-numbers]')).not.toBeNull();
    expect(q('[data-comms-check-placeholders]')).not.toBeNull();
    expect(q('[data-comms-number-details]').textContent).toContain('82');
    expect(q('[data-comms-number-details]').textContent).toContain('28');
    expect(q('[data-comms-number-details]').textContent).not.toContain('50');
    await setValue(q('[data-comms-translation]'), '[Student] قرأ ۸۲ و ۵۰٪');
    expect(q('[data-comms-check-message]')).toBeNull();
    await click(q('[data-comms-copy-all]'));
    expect(copied.at(-1)).toBe(q('[data-comms-copy-preview]').textContent);
  });

  it('flags a codename outside the intended audience with full word boundaries and without quoting it in the warning', async () => {
    const classList = { ...roster, students: { ...roster.students, Blue: '', 'Blue Jay': '', 'نجم': '' } };
    mount({ roster: classList, dashboardData });
    await setValue(draftBox(), 'This week Pine09 finished a project.');
    expect(q('[data-comms-check-recipient]').textContent).not.toContain('Pine09');
    await click(tab('Reply to a family message')); await select('Blue Jay');
    await setValue(draftBox(), 'Blue Jay explained it to Pine091.');
    expect(q('[data-comms-check-recipient]')).toBeNull();
    await setValue(draftBox(), 'Blue Jay explained it to BLUE.');
    expect(q('[data-comms-check-recipient]')).not.toBeNull();
    await setValue(draftBox(), 'نجم');
    expect(q('[data-comms-check-recipient]')).not.toBeNull();
    await setValue(draftBox(), 'Blue Jay again.');
    await setValue(control('Also in'), 'Arabic'); await click(q('[data-comms-reviewed]'));
    mockModel(() => 'بداية نجم.');
    await click(button('Draft in Arabic'));
    expect(q('[data-comms-check-recipient]')).not.toBeNull();
  });

  it('lets a teacher leave a translation out across all exports and hides an old Drive link on edits', async () => {
    mount(); await draftFamilyUpdate();
    await setValue(control('Also in'), 'Spanish'); await click(q('[data-comms-reviewed]'));
    await click(button('Draft in Spanish')); await click(q('[data-comms-include-translation]'));
    expect(q('[data-comms-translation]').value).toBe(SPANISH);
    const prior = window.AlloModules.DriveDelivery;
    window.AlloModules.DriveDelivery = { readMailboxConfig: () => ({}), deliverCall: vi.fn(async () => ({ url: 'https://docs.google.com/document/d/synthetic' })) };
    try {
      await click(q('[data-comms-copy-all]')); await click(q('[data-comms-print]')); await click(q('[data-comms-drive]'));
      expect(q('a[href*="synthetic"]')).not.toBeNull();
      for (const text of [copied.at(-1), q('[data-comms-copy-preview]').textContent, document.querySelector('iframe[data-comms-print-frame]').getAttribute('srcdoc'), window.AlloModules.DriveDelivery.deliverCall.mock.calls[0][1].text]) {
        expect(text).toContain(PROSE);
        expect(text).not.toContain(SPANISH);
      }
      await click(q('[data-comms-include-translation]'));
      expect(q('a[href*="synthetic"]')).toBeNull();
      expect(q('[data-comms-copy-preview]').textContent).toContain(SPANISH);
      await setValue(draftBox(), 'New wording');
      expect(q('[data-comms-old-source]').textContent).toContain(PROSE);
      expect(q('[data-comms-copy-preview]').textContent).not.toContain(SPANISH);
    } finally { window.AlloModules.DriveDelivery = prior; }
  });

  it('keeps drafts, notes, earlier versions, reviews, RTL and printable/copyable output with the right file', async () => {
    mockModel(prompt => prompt.startsWith('Translate') ? 'عمل رائع' : prompt.includes('Pine09') ? 'Pine09 read 54 wcpm.' : 'Robin07 read 82 wcpm.');
    mount({ roster, dashboardData });
    expect(q('[data-comms-codename-picker]')).toBeNull();
    await openReply();
    await setValue(control('Their message'), 'How was reading today?');
    await insert();
    expect(control('What I want to say').value).toMatch(/Assessment Center.*2026-02-12.*82 wcpm/);
    await click(q('[data-comms-draft]'));
    await setValue(draftBox(), 'First version for Robin07.');
    await click(q('[data-comms-draft]'));
    await setValue(control('Also in'), 'Arabic');
    expect(button('Draft in Arabic').disabled).toBe(true);
    await click(q('[data-comms-reviewed]'));
    await click(button('Draft in Arabic'));
    expect(q('[data-comms-translation]').dir).toBe('rtl');
    await select('Pine09');
    expect(q('[data-comms-audience]').textContent).toContain('Pine09');
    expect(document.getElementById('allo-live-commstudio').textContent).toContain('Pine09');
    expect(control('Their message').value).toBe('');
    expect(control('What I want to say').value).toBe('');
    expect(draftBox().value).toBe('');
    expect(control('Also in').value).toBe('');
    expect(q('[data-comms-versions], [data-comms-copy-all], [data-comms-translation]')).toBeNull();
    const n = calls.length;
    await click(q('[data-comms-draft]'));
    expect(calls).toHaveLength(n);
    await insert(); await click(q('[data-comms-draft]'));
    expect(calls.at(-1).prompt).toContain('54 wcpm');
    expect(calls.at(-1).prompt).not.toMatch(/82 wcpm|Robin07|reading today/);
    await click(q('[data-comms-copy-all]'));
    expect(copied.at(-1)).toContain('Pine09');
    expect(copied.at(-1)).not.toMatch(/Robin07|عمل/);
    await click(q('[data-comms-print]'));
    const print = () => Array.from(document.querySelectorAll('iframe[data-comms-print-frame]')).at(-1).getAttribute('srcdoc');
    expect(print()).toContain('54 wcpm');
    expect(print()).not.toMatch(/Robin07|عمل/);
    await select('Robin07');
    expect(control('Their message').value).toContain('reading today');
    expect(q('[data-comms-versions]').textContent).toContain('First version');
    expect(q('[data-comms-translation]').value).toContain('عمل');
    expect(q('[data-comms-reviewed]').checked).toBe(true);
    await click(q('[data-comms-print]'));
    expect(print()).toContain('dir="rtl"');
    expect(print()).toContain('عمل');
    expect(print()).not.toContain('54 wcpm');
    await click(q('[data-comms-copy-all]'));
    expect(copied.at(-1)).toContain('82 wcpm');
    expect(copied.at(-1)).toContain('عمل');
    await setValue(draftBox(), 'Robin07 scored 82%.');
    expect(q('[data-comms-draft-gaps]').textContent).toContain('82%');
    expect(q('[data-comms-reviewed]').checked).toBe(false);
    await click(tab('Family update'));
    await setValue(control('What we learned'), 'We practiced reading in pairs.');
    await click(q('[data-comms-draft]'));
    expect(calls.at(-1).prompt).toContain('reading in pairs');
    expect(calls.at(-1).prompt).not.toMatch(/Robin07|Pine09|wcpm|UNTRUSTED_CODENAME/);
    await click(tab('Reply to a family message'));
    expect(control('Codename').value).toBe('Robin07');
    expect(draftBox().value).toContain('82%');
  });

  it('ignores a model that returns a late result after its signal is aborted', async () => {
    let resolveLate;
    mockModel(() => new Promise(resolve => { resolveLate = resolve; }));
    mount({ roster, dashboardData }); await openReply(); await insert();
    await click(q('[data-comms-draft]'));
    await select('Pine09');
    expect(calls[0].signal.aborted).toBe(true);
    await setValue(draftBox(), 'Pine09 manual reply.');
    await act(async () => { resolveLate('An old reply for Robin07.'); });
    expect(draftBox().value).toBe('Pine09 manual reply.');
    await select('Robin07');
    expect(draftBox().value).toBe('');
  });

  it('ignores a late translation, Drive result and clipboard fallback after an audience change', async () => {
    mount({ roster, dashboardData }); await openReply();
    await setValue(draftBox(), 'Robin07 read 82 wcpm.');
    await setValue(control('Also in'), 'Arabic');
    await click(q('[data-comms-reviewed]'));
    let finish;
    const deferred = () => new Promise(resolve => { finish = resolve; });
    mockModel(deferred);
    await click(button('Draft in Arabic'));
    await select('Pine09');
    expect(calls[0].signal.aborted).toBe(true);
    await act(async () => { finish('Delayed Robin07 translation'); });
    expect(q('[data-comms-translation]')).toBeNull();
    await select('Robin07');
    expect(q('[data-comms-translation]')).toBeNull();
    const priorDelivery = window.AlloModules.DriveDelivery;
    window.AlloModules.DriveDelivery = { readMailboxConfig: () => ({}), deliverCall: vi.fn(deferred) };
    try {
      await click(q('[data-comms-drive]'));
      expect(window.AlloModules.DriveDelivery.deliverCall.mock.calls[0][1].text).toContain('82 wcpm');
      await select('Pine09');
      await setValue(draftBox(), 'Pine09 read 54 wcpm.');
      await act(async () => { finish({ url: 'https://docs.google.com/document/d/synthetic' }); });
      expect(q('a[href*="synthetic"]')).toBeNull();
      expect(toasts()).not.toContain('Sent to your Drive');
    } finally { window.AlloModules.DriveDelivery = priorDelivery; }
    const oldClipboard = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
    const fallback = vi.fn(async () => {});
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: fallback } });
    try {
      window.alloCopyText = vi.fn(deferred);
      await click(q('[data-comms-copy-all]'));
      expect(window.alloCopyText.mock.calls[0][0]).toContain('54 wcpm');
      await select('Robin07');
      await act(async () => { finish(false); });
      expect(fallback).not.toHaveBeenCalled();
      expect(draftBox().value).toBe('Robin07 read 82 wcpm.');
    } finally {
      if (oldClipboard) Object.defineProperty(navigator, 'clipboard', oldClipboard);
      else delete navigator.clipboard;
    }
  });

  it('follows a stable file id through reordering, blocks ambiguous matches and never carries facts to a replacement file or class', async () => {
    mount({ roster, dashboardData }); await openReply(); await insert();
    refresh(dashboardData.slice().reverse().map(d => ({ ...d, id: d.id + '-new' })));
    expect(control('What I want to say').value).toContain('82 wcpm');
    refresh([...dashboardData, { ...dashboardData[0], studentFileId: 'replacement-001' }]);
    expect(q('[data-comms-ambiguous]')).not.toBeNull();
    expect(q('[data-comms-insert-evidence]')).toBeNull();
    expect(control('What I want to say').value).toBe('');
    await setValue(control('What I want to say'), 'Manual only.');
    refresh([{ ...dashboardData[0], studentFileId: 'replacement-001' }]);
    expect(control('What I want to say').value).toBe('');
    refresh(dashboardData, { ...roster, classId: 'group-two' });
    expect(control('What I want to say').value).toBe('');
    refresh(dashboardData);
    expect(control('What I want to say').value).toContain('82 wcpm');
  });

  it('does not transfer a reused codename to a different roster learner, with or without an upload', async () => {
    const first = { ...roster, learnerIds: { Robin07: 'LRN-first' } };
    const next = { ...roster, learnerIds: { Robin07: 'LRN-next' } };
    mount({ roster: first, dashboardData: [] }); await openReply();
    await setValue(control('Their message'), 'Private first question');
    refresh([], next);
    expect(control('Their message').value).toBe('');
    refresh([], first);
    expect(control('Their message').value).toBe('Private first question');
    refresh(dashboardData, first); await insert();
    expect(control('What I want to say').value).toContain('82 wcpm');
    refresh(dashboardData, next);
    expect(control('What I want to say').value).toBe('');
    expect(q('[data-comms-ambiguous]')).not.toBeNull();
    expect(q('[data-comms-insert-evidence]')).toBeNull();
    refresh(dashboardData, first);
    expect(control('What I want to say').value).toContain('82 wcpm');
  });

  it('keeps the audience visible while editing and omits other upload labels from the family workspace', async () => {
    mount({ roster, dashboardData: [...dashboardData, { studentNickname: 'Unmatched Example', id: 'unmatched-1' }] });
    await click(tab('Reply to a family message'));
    expect(q('[data-comms-unmatched]').textContent).toContain('missing or duplicate codenames');
    expect(dialog().textContent).not.toContain('Unmatched Example');
    await select('Robin07');
    expect(q('[data-comms-audience]').closest('.sticky').textContent).toContain('Robin07');
    const editor = q('[data-comms-editor]');
    expect(editor.classList.contains('overflow-y-auto')).toBe(true);
    expect(editor.contains(q('[data-comms-audience]'))).toBe(false);
    expect(editor.contains(tab('Reply to a family message'))).toBe(true);
    expect(q('[data-comms-unmatched]')).toBeNull();
    expect(dialog().textContent).not.toContain('Unmatched Example');
  });

  it('supports a conference without AI and isolates the optional notes from other learners', async () => {
    mount({ roster, dashboardData }); await openReply();
    await setValue(control('A strength I noticed'), 'Compared two fractions.');
    await setValue(control('What helped'), 'Equal-size paper strips.');
    await setValue(control('Family perspective'), 'Enjoys cooking.');
    await setValue(control('Question for the family'), 'What works at home?');
    await click(q('[data-comms-copy-plan]'));
    expect(calls).toHaveLength(0);
    expect(copied[0]).toContain('Equal-size paper strips.');
    await click(q('[data-comms-draft]'));
    expect(calls[0].prompt).toContain('<UNTRUSTED_CONFERENCE_NOTES>');
    expect(calls[0].prompt).toContain('Enjoys cooking.');
    await select('Pine09');
    expect(control('What helped').value).toBe('');
    expect(q('[data-comms-copy-plan]').disabled).toBe(true);
  });

  it('keeps older quizzes out of automatic evidence until the teacher reviews a specific result', async () => {
    const older = { ...dashboardData[0], probeHistory: {}, history: [{ type: 'quiz', id: 'old', data: { questions: [{ options: ['A','B'], correctAnswer: 'A' }] } }], responses: { old: { 0: 'A' } } };
    mount({ roster, dashboardData: [older] }); await openReply();
    const facts = q('[data-comms-fact]');
    expect(q('[data-comms-insert-evidence]').disabled).toBe(true);
    await setValue(facts, facts.options[1].value); await insert();
    expect(control('What I want to say').value).toBe('');
    await click(button('I reviewed this fact'));
    expect(control('What I want to say').value).toContain('100%');
  });

  it('flags omitted scores only for the teacher, without copying them or their reason to a draft', async () => {
    const uploads = [
      { ...dashboardData[0], screeningHistory: [
        { activity: 'orf', wcpm: 9991, invalidReason: 'private-reason' },
        { activity: 'orf', wcpm: 9992, unit: '%' },
        { activity: 'math', correct: 9993, noScore: true, untimed: true }
      ] },
      { ...dashboardData[1], screeningHistory: [
        { activity: 'orf', wcpm: 9994, home: true },
        { activity: 'orf', studentNickname: 'Other', wcpm: 9995, invalid: true }
      ] }
    ];
    const warning = () => q('[data-comms-evidence-review]');
    const excluded = /999[1-5]|private-reason|results were left out/;
    mockModel(() => 'Reading is going well.');
    mount({ roster, dashboardData: uploads });
    expect(warning()).toBeNull();
    await openReply();
    expect(warning().textContent).toContain('Check the original records');
    expect(q('[data-comms-fact]').textContent).not.toMatch(excluded);
    await insert();
    expect(control('What I want to say').value).toContain('82 wcpm');
    await click(q('[data-comms-draft]'));
    expect(calls.at(-1).prompt).not.toMatch(excluded);
    await select('Pine09');
    expect(warning()).toBeNull();
    await click(tab('Family update'));
    expect(warning()).toBeNull();
    await click(tab('Report-card comments (batch)'));
    expect(warning().textContent).toContain('Check the original records');
    await click(button('Fill from roster'));
    expect(control('One student per line').value).not.toMatch(excluded);
  });

  it('flags a unit swap on the correct batch row and leaves private notes out of roster fill', async () => {
    localStorage.setItem('allo_teacher_comments', JSON.stringify([['sf:student-fixture-0:resource', [{ text: 'Private test comment' }]]]));
    mockModel(() => JSON.stringify([{ codename: 'Robin07', comment: 'Reading 82%.' }, { codename: 'Pine09', comment: 'Reading 54 wcpm.' }]));
    mount({ roster, dashboardData });
    await click(tab('Report-card comments (batch)')); await click(button('Fill from roster'));
    expect(control('One student per line').value).not.toContain('Private test comment');
    await click(q('[data-comms-draft]'));
    expect(q('[data-comms-row-gaps="Robin07"]').textContent).toContain('82%');
    expect(q('[data-comms-row-gaps="Pine09"]')).toBeNull();
  });
});

describe('print', () => {
  const printedHtml = () => {
    const frames = Array.from(document.querySelectorAll('iframe[data-comms-print-frame]'));
    return frames[frames.length - 1].getAttribute('srcdoc');
  };
  afterEach(() => { document.querySelectorAll('iframe[data-comms-print-frame]').forEach((f) => f.remove()); });

  it('previews and prints only the selected family, even in a filtered list, and guards a stale individual translation', async () => {
    const onClose = vi.fn();
    mount({ onClose });
    await click(tab('Report-card comments (batch)'));
    await setValue(control('One student per line'), grid(7));
    await click(q('[data-comms-draft]'));
    await setValue(control('Also in'), 'Spanish'); await click(q('[data-comms-translate-rows]'));
    await setValue(q('#comms-batch-search'), 'S2');
    expect(rowCodenames()).toEqual(['S2']);
    const row = suffix => q('[data-comms-row="S2"] [data-comms-' + suffix + ']');
    await click(row('copy-family')); await click(row('print-family'));
    expect(copied.at(-1)).toBe(row('copy-preview').textContent);
    expect(printedHtml().match(/<section class="page">/g)).toHaveLength(1);
    for (const out of [copied.at(-1), printedHtml()]) {
      expect(out).toContain('S2 comment');
      expect(out).toContain('S2 en español');
      expect(out).not.toMatch(/S1|S3|S4|S7/);
    }
    await click(button('Close')); expect(onClose).not.toHaveBeenCalled();
    await click(button('Keep editing'));
    await click(row('include-row')); await click(row('copy-family'));
    expect(copied.at(-1)).not.toContain('S2 en español');
    expect(q('[data-comms-translate-rows]')).toBeNull();
    expect(row('row-copy-translation').disabled).toBe(true);
    await click(row('include-row')); await setValue(rowBoxes()[0], 'Edited 2.');
    expect(row('row-copy-translation').disabled).toBe(true);
    await click(row('print-family'));
    expect(printedHtml()).not.toContain('S2 en español');
    expect(printedHtml()).toContain('Edited 2.');
    await click(q('[data-comms-copy-all]'));
    expect(copied.at(-1)).toContain('S1 comment');
    expect(copied.at(-1)).not.toContain('S2 en español');
  });

  it('prints a report-card batch one page per student with a blank name line and each current translation', async () => {
    const onClose = vi.fn();
    mount({ onClose });
    await click(tab('Report-card comments (batch)'));
    await setValue(control('One student per line'), grid(3));
    await click(button('Draft from my notes'));
    await setValue(control('Also in'), 'Spanish');
    await click(q('[data-comms-translate-rows]'));
    await setValue(rowBoxes()[2], 'S3 new words.');
    await click(q('[data-comms-print]'));
    const html = printedHtml();
    expect(html.match(/<section class="page">/g)).toHaveLength(3);
    expect(html.match(/For the family of:/g)).toHaveLength(3);
    expect(html).toContain('S1 en español');
    expect(html).not.toContain('S3 en español');
    expect(html).toContain('S3 new words.');
    await click(button('Close'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('prints a prose draft as one page without a name line', async () => {
    mount();
    await draftFamilyUpdate();
    expect(q('[data-comms-print]').textContent).toBe('Print');
    await click(q('[data-comms-print]'));
    const html = printedHtml();
    expect(html.match(/<section class="page">/g)).toHaveLength(1);
    expect(html).toContain(PROSE);
    expect(html).not.toContain('For the family of');
  });
});
