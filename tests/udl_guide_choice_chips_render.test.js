// UDLGuideModal chooser rendering — a real mount, not a source grep.
//
// The guided flow now posts EVERY question as a `type: 'choices'` message, so
// the modal's chip row is on the critical path for the whole auto-fill /
// blueprint experience. These pin the three behaviors that a source-string
// guardrail can't see: the pills actually render and dispatch their value,
// a `focus-input` pill sends NOTHING and parks the cursor instead, and the
// standards panels collapse (which is what gives the transcript its room).

import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
// Host files (ANTI, its mirror, App.jsx) come back with the code moved out of them (host_handlers_source.jsx,
// allo_command_context_source.js, CDN view sources) put back; every other file reads unchanged.
import { readFileSync } from './helpers/host_source.js';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const modulesDir = resolve(process.cwd(), 'desktop/web-app/node_modules');

let React;
let ReactDOMClient;
let act;
let UDLGuideModal;
let root;
let host;

beforeAll(() => {
  React = require(resolve(modulesDir, 'react'));
  ReactDOMClient = require(resolve(modulesDir, 'react-dom/client'));
  ({ act } = require(resolve(modulesDir, 'react-dom/test-utils')));
  global.React = window.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  loadAlloModule('view_misc_modals_module.js');
  UDLGuideModal = window.AlloModules.UDLGuideModal;
});

afterEach(() => {
  if (root) { act(() => root.unmount()); root = null; }
  host?.remove();
  host = null;
  try { localStorage.clear(); } catch (_) {}
});

const chatStyles = {
  container: '', header: '', body: '', inputArea: '', userBubble: '', modelBubble: '',
  button: 'btn', secondaryButton: 'btn2', input: '', text: '', subText: '',
};

// Only the props the chooser + footer paths actually read; everything else is
// an inert stub so a prop-list change fails loudly rather than silently.
const makeProps = (overrides) => Object.assign({
  showUDLGuide: true,
  udlMessages: [],
  udlInput: '',
  udlInputRef: { current: null },
  udlScrollRef: { current: null },
  chatStyles,
  theme: 'light',
  t: (key) => key,
  renderFormattedText: (text) => text,
  handleSendUDLMessage: vi.fn(),
  setUdlInput: vi.fn(),
  setUdlMessages: vi.fn(),
  isChatProcessing: false,
  isAutoFillMode: true,
  hasUsedAutoFill: true,
  activeBlueprint: null,
  InteractiveBlueprintCard: () => null,
  suggestedStandards: [],
  aiStandardQuery: '',
  aiStandardRegion: '',
  udlStandardFramework: 'Common Core ELA',
  udlStandardGrade: '3rd Grade',
  addToast: () => {},
  handleAutoFillToggle: () => {},
  handleBlueprintUIUpdate: () => {},
  handleExecuteBlueprint: () => {},
  handleFindStandards: () => {},
  handleSetShowUDLGuideToFalse: () => {},
  handleToggleAutoSendVoice: () => {},
  handleToggleIsShowMeMode: () => {},
  handleToggleIsUDLGuideExpanded: () => {},
  saveFullChat: () => {},
  saveUDLAdvice: () => {},
  setActiveBlueprint: () => {},
  setAiStandardQuery: () => {},
  setAiStandardRegion: () => {},
  setIsBotVisible: () => {},
  setIsConversationMode: () => {},
  setIsDictationMode: () => {},
  setStandardsInput: () => {},
  setUdlStandardFramework: () => {},
  setUdlStandardGrade: () => {},
}, overrides || {});

const mount = (props) => {
  host = document.createElement('div');
  document.body.appendChild(host);
  root = ReactDOMClient.createRoot(host);
  act(() => root.render(React.createElement(UDLGuideModal, props)));
  return host;
};

const packCountMsg = {
  role: 'model', type: 'choices', stage: 'pack_count_selection',
  text: 'How extensive should this lesson be?',
  choices: [
    { label: 'Auto', value: 'auto', hint: 'AI picks the best fit' },
    { label: 'All', value: 'all', hint: 'Generate everything' },
    { label: '5', value: '5', tone: 'secondary' },
    { label: 'Custom...', value: 'custom', tone: 'secondary', action: 'focus-input', hint: 'Type a number (1-20)' },
  ],
};

const chips = (el) => Array.from(el.querySelectorAll('[role="group"] button'));

describe('UDLGuideModal choice chips', () => {
  it('renders a pill per choice for the pack-count question (the step that had none)', () => {
    const props = makeProps({ udlMessages: [packCountMsg] });
    const el = mount(props);
    const labels = chips(el).map(b => b.textContent);
    expect(labels).toEqual(['Auto', 'All', '5', 'Custom...']);
    // Hints ride along as tooltips rather than a second wall of text.
    expect(chips(el)[0].getAttribute('title')).toBe('AI picks the best fit');
    expect(chips(el)[2].className).toContain('btn2'); // tone: 'secondary'
    expect(chips(el)[0].className).toContain('btn');
  });

  it('dispatches the chosen value on click', () => {
    const props = makeProps({ udlMessages: [packCountMsg] });
    const el = mount(props);
    act(() => { chips(el)[1].click(); });
    expect(props.handleSendUDLMessage).toHaveBeenCalledWith('all');
  });

  it('a focus-input pill sends nothing and focuses the composer instead', () => {
    const props = makeProps({ udlMessages: [packCountMsg] });
    const el = mount(props);
    act(() => { chips(el)[3].click(); });
    expect(props.handleSendUDLMessage).not.toHaveBeenCalled();
    expect(props.setUdlInput).toHaveBeenCalledWith('');
    expect(document.activeElement).toBe(props.udlInputRef.current);
    expect(props.udlInputRef.current.tagName).toBe('INPUT');
  });

  it('disables the pills of a question that has already been answered', () => {
    const props = makeProps({
      udlMessages: [packCountMsg, { role: 'user', text: 'all' }],
    });
    const el = mount(props);
    expect(chips(el).every(b => b.disabled)).toBe(true);
  });

  it('disables the pills while a generation is in flight', () => {
    const props = makeProps({ udlMessages: [packCountMsg], isChatProcessing: true });
    const el = mount(props);
    expect(chips(el).every(b => b.disabled)).toBe(true);
  });
});

describe('UDLGuideModal composer processing gate', () => {
  const pressEnter = (input) => {
    const event = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
    act(() => { input.dispatchEvent(event); });
    return event;
  };

  it('submits a non-empty message with Enter when idle', () => {
    const props = makeProps({ udlInput: 'full pack', isChatProcessing: false });
    const el = mount(props);
    const event = pressEnter(el.querySelector('[data-help-key="chat_input"]'));
    expect(event.defaultPrevented).toBe(true);
    expect(props.handleSendUDLMessage).toHaveBeenCalledTimes(1);
  });

  it('does not let Enter bypass the disabled Send button while processing', () => {
    const props = makeProps({ udlInput: 'full pack', isChatProcessing: true });
    const el = mount(props);
    const event = pressEnter(el.querySelector('[data-help-key="chat_input"]'));
    expect(event.defaultPrevented).toBe(true);
    expect(props.handleSendUDLMessage).not.toHaveBeenCalled();
    expect(el.querySelector('[data-help-key="chat_send"]').disabled).toBe(true);
  });
});

// Executing a blueprint no longer closes the panel, so "get out of the way"
// has to be possible WITHOUT unmounting — closing would discard the thread the
// plan came out of.
describe('UDLGuideModal collapse-to-bar', () => {
  const collapseBtn = (el) => Array.from(el.querySelectorAll('button'))
    .find(b => (b.getAttribute('data-help-key') || '') === 'chat_collapse');

  it('collapses to a header bar and restores, keeping the panel mounted', () => {
    const props = makeProps({ udlMessages: [packCountMsg] });
    const el = mount(props);
    expect(chips(el).length).toBe(4);

    act(() => { collapseBtn(el).click(); });
    expect(el.querySelector('[role="group"]')).toBeNull();      // transcript is gone from view
    // The bar is still there, and it is NAMED. The title now resolves through
    // tx(), so an unresolved key yields real words instead of leaking
    // "chat_guide.header" into the UI — the collapsed dialog must never be
    // left anonymous (4.1.2), which is what this row is really guarding.
    const bar = el.querySelector('[role="dialog"]');
    expect(bar).not.toBeNull();
    const barTitle = el.querySelector('#udl-guide-title-collapsed');
    expect(barTitle).not.toBeNull();
    expect(barTitle.textContent.trim()).toBe('AI Guide & Assistant');
    expect(bar.getAttribute('aria-labelledby')).toBe('udl-guide-title-collapsed');

    const restore = Array.from(el.querySelectorAll('button'))
      .find(b => b.getAttribute('aria-label') === 'chat_guide.restore');
    act(() => { restore.click(); });
    expect(chips(el).length).toBe(4);                            // same messages, nothing lost
  });
});

describe('UDLGuideModal standards-tools disclosure', () => {
  const toggle = (el) => el.querySelector('[aria-controls="udl-standard-tools"]');
  const panel = (el) => el.querySelector('#udl-standard-tools');

  it('starts collapsed so the transcript gets the panel height', () => {
    const el = mount(makeProps());
    expect(toggle(el).getAttribute('aria-expanded')).toBe('false');
    expect(panel(el).hidden).toBe(true);
  });

  it('opens on click and remembers the choice across mounts', () => {
    const el = mount(makeProps());
    act(() => { toggle(el).click(); });
    expect(toggle(el).getAttribute('aria-expanded')).toBe('true');
    expect(panel(el).hidden).toBe(false);
    expect(localStorage.getItem('allo_udl_standard_tools_open')).toBe('1');

    act(() => root.unmount());
    root = null;
    host.remove();
    const el2 = mount(makeProps());
    expect(panel(el2).hidden).toBe(false);
  });
});

// ── Stage 4: the restored-plan mount ──
// The blueprint card normally renders from a `type:'blueprint'` chat message.
// udlMessages is ephemeral useState in no save path, so a persisted plan would
// have nowhere to appear after a reload — "persisting data without a mount is
// an invisible plan". This mounts it from STATE instead.
describe('UDLGuideModal restored-plan mount', () => {
  const PLAN = { resourcePlan: [{ tool: 'glossary', directive: 'g', uiId: 'glossary-0' }] };
  const CardMarker = () => React.createElement('div', { 'data-testid': 'bp-card' }, 'CARD');
  const cards = (el) => el.querySelectorAll('[data-testid="bp-card"]');

  it('renders a saved plan even with an empty transcript', () => {
    const el = mount(makeProps({
      udlMessages: [],
      activeBlueprint: PLAN,
      InteractiveBlueprintCard: CardMarker,
    }));
    expect(cards(el)).toHaveLength(1);
    expect(el.textContent).toContain('Current lesson plan');
  });

  it('does NOT double-render when a blueprint message is already carrying it', () => {
    const el = mount(makeProps({
      udlMessages: [{ role: 'model', type: 'blueprint', text: 'here it is' }],
      activeBlueprint: PLAN,
      InteractiveBlueprintCard: CardMarker,
    }));
    expect(cards(el)).toHaveLength(1);
  });

  it('renders nothing when there is no saved plan', () => {
    const el = mount(makeProps({
      udlMessages: [],
      activeBlueprint: null,
      InteractiveBlueprintCard: CardMarker,
    }));
    expect(cards(el)).toHaveLength(0);
  });

  it('hands the restored run record to the card', () => {
    let seenRun;
    const Probe = (p) => { seenRun = p.run; return React.createElement('div', { 'data-testid': 'bp-card' }); };
    const RUN = { rows: { 'glossary-0': { uiId: 'glossary-0', status: 'interrupted' } }, restored: true };
    mount(makeProps({
      udlMessages: [],
      activeBlueprint: PLAN,
      blueprintExecutionResult: RUN,
      InteractiveBlueprintCard: Probe,
    }));
    expect(seenRun).toBe(RUN);
  });
});

// ── Template picker ──
// Templates are starting points, so the picker appears only when there is no
// plan in progress — offering it beside a live plan would invite the teacher to
// discard work they are in the middle of.
describe('UDLGuideModal template picker', () => {
  const TPLS = [
    { id: 't1', name: 'Vocabulary-first', resourcePlan: [{ tool: 'analysis' }, { tool: 'glossary' }] },
    { id: 't2', name: 'Close reading', resourcePlan: [{ tool: 'simplified' }] },
  ];
  const picker = (el) => el.querySelector('[data-testid="bp-template-picker"]');
  const applies = (el) => Array.from(el.querySelectorAll('[data-testid="bp-template-apply"]'));

  it('lists saved templates when no plan is active', () => {
    const el = mount(makeProps({ activeBlueprint: null, lessonTemplates: TPLS }));
    expect(picker(el)).toBeTruthy();
    expect(applies(el)).toHaveLength(2);
    expect(el.textContent).toContain('Vocabulary-first');
    expect(el.textContent).toContain('2'); // step count
  });

  it('hides itself while a plan is active', () => {
    const el = mount(makeProps({ activeBlueprint: { resourcePlan: [{ tool: 'quiz' }] }, lessonTemplates: TPLS }));
    expect(picker(el)).toBeNull();
  });

  it('shows nothing when the library is empty', () => {
    expect(picker(mount(makeProps({ activeBlueprint: null, lessonTemplates: [] })))).toBeNull();
  });

  it('applies the template the teacher clicked', () => {
    const handleApplyLessonTemplate = vi.fn();
    const el = mount(makeProps({ activeBlueprint: null, lessonTemplates: TPLS, handleApplyLessonTemplate }));
    act(() => { applies(el)[1].click(); });
    expect(handleApplyLessonTemplate).toHaveBeenCalledWith('t2');
  });

  it('deletes with a named control, not a bare glyph', () => {
    const handleDeleteLessonTemplate = vi.fn();
    const el = mount(makeProps({ activeBlueprint: null, lessonTemplates: TPLS, handleDeleteLessonTemplate }));
    const del = el.querySelectorAll('[data-testid="bp-template-delete"]');
    expect(del[0].getAttribute('aria-label')).toContain('Vocabulary-first');
    // 1f75aef80a: the first click arms a confirm, the second deletes.
    act(() => { del[0].click(); });
    expect(handleDeleteLessonTemplate).not.toHaveBeenCalled();
    const armed = el.querySelectorAll('[data-testid="bp-template-delete"]')[0];
    expect(armed.getAttribute('aria-label')).toContain('Confirm delete template');
    act(() => { armed.click(); });
    expect(handleDeleteLessonTemplate).toHaveBeenCalledWith('t1');
  });
});

// ── Stage 6: in-place preview ──
describe('UDLGuideModal preview overlay', () => {
  const PREVIEW = { uiId: 'g-1', title: 'glossary', itemTitle: 'Water Cycle Glossary', html: '<h1>Terms</h1><p>evaporation</p>', missing: false, unsupported: false };
  const ov = (el) => el.querySelector('[data-testid="bp-preview-overlay"]');

  it('shows nothing until a preview is opened', () => {
    expect(ov(mount(makeProps({ blueprintPreview: null })))).toBeNull();
  });

  it('renders the resource HTML with its title', () => {
    // 1f75aef80a renders the body only through the host's window.sanitizeHtml.
    const sanitizeHtml = vi.fn((html) => html);
    window.sanitizeHtml = sanitizeHtml;
    try {
      const el = mount(makeProps({ blueprintPreview: PREVIEW }));
      expect(ov(el)).toBeTruthy();
      expect(sanitizeHtml).toHaveBeenCalledWith(PREVIEW.html);
      expect(el.querySelector('[data-testid="bp-preview-body"]').innerHTML).toContain('evaporation');
      expect(el.textContent).toContain('Water Cycle Glossary');
    } finally {
      delete window.sanitizeHtml;
    }
  });

  it('is a dialog scoped INSIDE the panel, not a page-level modal', () => {
    const el = mount(makeProps({ blueprintPreview: PREVIEW }));
    const o = ov(el);
    expect(o.getAttribute('role')).toBe('dialog');
    expect(o.getAttribute('aria-modal')).toBe('true');
    // absolute (panel-scoped), never fixed (page-scoped).
    expect(o.className).toContain('absolute');
    expect(o.className).not.toContain('fixed');
  });

  it('closes', () => {
    const closeBlueprintPreview = vi.fn();
    const el = mount(makeProps({ blueprintPreview: PREVIEW, closeBlueprintPreview }));
    act(() => { el.querySelector('[data-testid="bp-preview-close"]').click(); });
    expect(closeBlueprintPreview).toHaveBeenCalled();
  });

  // generateResourceHTML returns '' for types with no branch — say so rather
  // than showing an empty white box.
  it('explains an unsupported type instead of showing a blank pane', () => {
    const el = mount(makeProps({ blueprintPreview: { ...PREVIEW, html: '', unsupported: true } }));
    expect(el.querySelector('[data-testid="bp-preview-unsupported"]')).toBeTruthy();
    expect(el.querySelector('[data-testid="bp-preview-body"]')).toBeNull();
  });

  it('explains an evicted resource', () => {
    const el = mount(makeProps({ blueprintPreview: { ...PREVIEW, html: '', missing: true } }));
    expect(el.querySelector('[data-testid="bp-preview-missing"]')).toBeTruthy();
  });
});

describe('preview wiring guardrails', () => {
  const rd = (f) => readFileSync(resolve(process.cwd(), f), 'utf8');
  it.each(['AlloFlowANTI.txt', 'desktop/web-app/src/AlloFlowANTI.txt', 'desktop/web-app/src/App.jsx'])(
    '%s passes an EXPLICIT render config', (file) => {
      const src = rd(file);
      // generateResourceHTML does `cfg = config || exportConfig`; omitting it
      // inherits the Document Hub's last settings, incl. isWorksheet, which
      // would render ruled handwriting lines instead of the resource.
      expect(src).toContain('{ isWorksheet: false }');
      // Exactly one definition per host — a duplicate is a SyntaxError.
      expect((src.match(/const handlePreviewBlueprintStep/g) || []).length).toBe(1);
      expect((src.match(/const \[blueprintPreview/g) || []).length).toBe(1);
    });

  it.each(['view_misc_modals_source.jsx', 'view_misc_modals_module.js',
           'desktop/web-app/public/view_misc_modals_module.js'])('%s wires the single live card mount', (file) => {
    const src = rd(file);
    expect((src.match(/onPreviewStep/g) || []).length).toBe(1);
    expect(src).toContain('bp-preview-overlay');
  });
});

describe('persistent Allobot work controls', () => {
  it('keeps Stop available after progress messages, including while processing', () => {
    const props = makeProps({ isChatProcessing: true, udlMessages: [
      { role: 'model', type: 'choices', operationKind: 'command-plan', operationId: 'p', operationStatus: 'running', text: 'Running', choices: [{ label: 'Stop after current step', value: '__allo_plan_stop' }] },
      { role: 'model', text: 'Step 1/3 started...' },
    ] });
    const el = mount(props); const stop = el.querySelector('[data-testid="active-command-workflow"] button');
    expect(stop.disabled).toBe(false);
    act(() => stop.click());
    expect(props.handleSendUDLMessage).toHaveBeenCalledWith('__allo_plan_stop');
  });
  it('renders one live lesson card with two historical Blueprint messages', () => {
    const el = mount(makeProps({ activeBlueprint: { topic: 'Current topic' },
      InteractiveBlueprintCard: ({ config }) => React.createElement('div', { 'data-testid': 'live-card' }, config.topic),
      udlMessages: [{ role: 'model', type: 'blueprint', text: 'First plan', blueprintSummary: 'quiz' }, { role: 'model', type: 'blueprint', text: 'Second plan', blueprintSummary: 'glossary' }] }));
    expect(el.querySelectorAll('[data-testid="live-card"]')).toHaveLength(1);
    expect(Array.from(el.querySelectorAll('[data-testid="blueprint-history"]')).map(e => e.textContent)).toEqual(['First planquiz','Second planglossary']);
  });
  it('hides controls after the operation is closed', () => {
    const el = mount(makeProps({ udlMessages: [
      { role: 'model', type: 'choices', operationKind: 'command-plan', operationId: 'p', operationStatus: 'review', text: 'Draft', choices: [{ label: 'Run', value: '__allo_plan_run' }] },
      { role: 'model', operationKind: 'command-plan', operationId: 'p', operationStatus: 'closed', text: 'Closed' },
    ] }));
    expect(el.querySelector('[data-testid="active-command-workflow"]')).toBeNull();
    expect(chips(el)).toHaveLength(0);
  });
  it('submits labeled command parameter fields without running the command', () => {
    const props = makeProps({ udlMessages: [{ role: 'model', type: 'choices', operationKind: 'command', operationId: 'r', operationStatus: 'review', text: 'Choose a step', choices: [],
      commandReview: { requestId: 'r', params: { step: 2 }, fields: { step: { label: 'Step number', type: 'integer', min: 1, required: true } } } }] });
    const el = mount(props); const field = el.querySelector('input[name="step"]');
    // A required field says so in TEXT (3.3.2): `required` alone is enforced
    // by the browser but never shown, so the rule was invisible until submit
    // failed. The label still leads with the field's own name.
    expect(field.closest('label').textContent).toBe('Step number (required)');
    expect(field.type).toBe('number'); expect(field.required).toBe(true);
    expect(field.getAttribute('aria-required')).toBe('true');
    act(() => field.form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })));
    expect(props.handleSendUDLMessage).toHaveBeenCalledWith({ action: 'command-params', requestId: 'r', params: { step: 2 } });
  });
  it('reorders a workflow through stable ids and disables boundary moves', () => {
    const props = makeProps({ udlMessages: [{ role: 'model', type: 'choices', operationKind: 'command-plan', operationId: 'p', operationStatus: 'review', workflowId: 'w', workflowMode: 'edit', text: 'Edit', choices: [],
      workflowSteps: [{ stepId: 'a', label: 'Quiz', fields: {} }, { stepId: 'b', label: 'Glossary', fields: {} }] }] });
    const el = mount(props); const rows = el.querySelectorAll('[data-testid="workflow-step-editor"]');
    expect(rows[0].querySelector('button').disabled).toBe(true);
    act(() => rows[0].querySelectorAll('button')[1].click());
    expect(props.handleSendUDLMessage).toHaveBeenCalledWith({ action: 'workflow-move', workflowId: 'w', stepId: 'a', toIndex: 1 });
  });
  it('allows a failed response to be retried independently of transcript recency', () => {
    const props = makeProps({ udlMessages: [{ role: 'model', type: 'chat-error', text: 'Could not respond', retryText: 'Why a quiz?' }, { role: 'model', text: 'The plan is unchanged.' }] });
    const el = mount(props); const button = el.querySelector('[role="alert"] button');
    expect(button.disabled).toBe(false); act(() => button.click());
    expect(props.handleSendUDLMessage).toHaveBeenCalledWith({ action: 'retry-chat', text: 'Why a quiz?' });
  });
});
