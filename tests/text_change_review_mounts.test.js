import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const React = require(resolve('desktop/web-app/node_modules/react'));
const { createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client'));
const { act } = React;
const before = '  My current draft.\n\tSecond line.  ';
const after = '  My <b>new</b> draft.\n\tSecond line.  ';
const t = key => key;
let el, root, originalReview;
const render = (View, props) => act(() => root.render(React.createElement(View, props)));
const click = button => act(() => button.click());

beforeAll(() => {
  global.React = window.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  loadAlloModule('view_misc_modals_module.js');
  loadAlloModule('view_sidebar_panels_module.js');
  originalReview = window.AlloModules.TextChangeReview;
});
beforeEach(() => {
  delete window.AlloModules.TextChangeReview;
  el = document.body.appendChild(document.createElement('div'));
  root = createRoot(el);
});
afterEach(() => {
  act(() => root.unmount());
  el.remove();
  if (originalReview === undefined) delete window.AlloModules.TextChangeReview;
  else window.AlloModules.TextChangeReview = originalReview;
});

describe('shared text comparison in native reviews', () => {
  it('compares only text edits, retaining structured question labels, warnings and the original Apply token', () => {
    const handleSendUDLMessage = vi.fn();
    const revision = { requestId: 'req', reviewToken: 'token', mode: 'review', warnings: ['Check the answer.'], changes: [
      { resourceTitle: 'Quiz', label: 'Question 1: expectedAnswer', before, after },
      { resourceTitle: 'Quiz', label: 'New question', before: null, after: { id: 'internal-id', question: 'What changed?' } },
    ] };
    const props = { showUDLGuide: true, canReviseLesson: true, udlInput: '', udlInputRef: { current: null }, udlScrollRef: { current: null },
      isAutoFillMode: true, hasUsedAutoFill: true, setIsConversationMode: vi.fn(), theme: 'light', t, handleSendUDLMessage, renderFormattedText: text => text,
      udlMessages: [{ role: 'model', type: 'lesson-revision', localOnly: true, operationKind: 'lesson-revision',
        operationId: 'req', operationStatus: 'review', text: 'Review the quiz.', lessonRevision: revision }] };
    const modal = window.AlloModules.UDLGuideModal;
    render(modal, props);
    const panel = el.querySelector('[data-testid="lesson-revision"]');
    expect([...panel.querySelectorAll('li:first-child pre')].map(node => node.textContent)).toEqual([before, after]);
    const review = window.AlloModules.TextChangeReview = vi.fn(() => null);
    render(modal, props);
    expect(review.mock.lastCall[0]).toMatchObject({ t: expect.any(Function),
      rows: [{ id: 'lesson-revision-0', label: 'Question 1: Expected answer', before, after }] });
    expect(panel.querySelector('li:first-child pre')).toBeNull();
    expect(panel.textContent).toContain('Question: What changed?');
    expect(panel.textContent).not.toContain('internal-id');
    expect(panel.textContent).toContain('Check the answer.');
    expect(handleSendUDLMessage).not.toHaveBeenCalled();
    click([...panel.querySelectorAll('button')].find(node => node.textContent === 'Apply edits'));
    expect(handleSendUDLMessage).toHaveBeenCalledWith({ action: 'lesson-revision-apply', requestId: 'req', reviewToken: 'token' });
  });

  it('compares the live source, preserves the stale draft warning and restores the exact reviewed text on Undo', () => {
    const view = window.AlloModules.SidebarPanels.SourceView;
    const sourceReplacement = { status: 'review', reason: 'refine', previous: 'Earlier draft', text: after };
    const props = { t, inputText: sourceReplacement.previous, sourceReplacement, history: [], aiTextAvailable: true,
      isCanvas: true, setInputText: vi.fn(), setSourceReplacement: vi.fn(), setSourceTopic: vi.fn() };
    render(view, props);
    expect(el.querySelector('[data-source-review-text]').textContent).toBe(after);
    const review = window.AlloModules.TextChangeReview = vi.fn(() => null);
    render(view, { ...props, inputText: before });
    expect(review.mock.lastCall[0]).toEqual({ t, rows: [{ id: 'source', label: 'Your source', before, after }] });
    expect(el.querySelector('[data-source-review-text]')).toBeNull();
    expect(el.querySelector('[data-source-replacement-review] [role=status]').textContent).toContain('earlier draft');
    expect(props.setInputText).not.toHaveBeenCalled();
    click(el.querySelector('[data-source-review-replace]'));
    expect(props.setInputText).toHaveBeenCalledWith(after);
    const replaced = props.setSourceReplacement.mock.lastCall[0];
    expect(replaced).toMatchObject({ status: 'replaced', previous: before });
    render(view, { ...props, inputText: after, sourceReplacement: replaced });
    expect(el.querySelector('[data-source-replacement-review]')).toBeNull();
    click(el.querySelector('[data-source-replace-undo]'));
    expect(props.setInputText).toHaveBeenLastCalledWith(before);
  });
});
