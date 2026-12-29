import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import vm from 'node:vm';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const React = require(resolve('desktop/web-app/node_modules/react'));
const { createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client'));
const { act } = React;

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const DummyIcon = (props) => React.createElement('span', { 'aria-hidden': 'true', className: props?.className || '' });
const PassThrough = ({ children }) => children;
const NullComp = () => null;
let SocraticChat;
let PersonaWorkspaceView;
let PersonaChatView;
let personaChatPropNames;

const mounted = [];
function mount(element) {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const root = createRoot(host);
  mounted.push({ host, root });
  act(() => {
    root.render(element);
  });
  return { host, root };
}

function key(el, k, extra = {}) {
  const ev = new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...extra });
  act(() => {
    el.dispatchEvent(ev);
  });
  return ev;
}

beforeAll(() => {
  window.React = globalThis.React = React;
  window.AlloIcons = new Proxy({}, { get: () => DummyIcon, has: () => true });
  window.AlloLanguageContext = React.createContext({ t: () => '' });
  window.AlloModules = window.AlloModules || {};
  loadAlloModule('socratic_rigor_module.js');
  loadAlloModule('view_socratic_chat_module.js');
  SocraticChat = window.AlloModules.SocraticChat.SocraticChat;

  const pwMod = readFileSync(resolve('view_persona_workspace_module.js'), 'utf8');
  vm.runInNewContext(pwMod, { window, localStorage });
  PersonaWorkspaceView = window.AlloModules.PersonaWorkspace.PersonaWorkspaceView;

  const pcSource = readFileSync(resolve('view_persona_chat_source.jsx'), 'utf8');
  personaChatPropNames = [...new Set([...pcSource.matchAll(/var \w+ = props\.(\w+)/g)].map(m => m[1]))];
  delete window.AlloModules.PersonaChatView;
  new Function(readFileSync(resolve('view_persona_chat_module.js'), 'utf8'))();
  PersonaChatView = window.AlloModules.PersonaChatView;
});

afterEach(() => {
  while (mounted.length) {
    const { host, root } = mounted.pop();
    act(() => root.unmount());
    host.remove();
  }
  delete window.AlloDictationButton;
  delete window.__alloAiUsable;
  delete window.callGemini;
  vi.restoreAllMocks();
});

describe('Round 16 layered Escape, focus continuity, keyboard nav, and caret-aware dictation across Socratic Chat, Persona Workspace, and Persona Chat', () => {
  it('SocraticChat: layered Escape on source drawer, teach-back panel & offline passage, arrow nav on starters & scaffold bar, caret-aware Cite & Teach-Back dictation', () => {
    const rafQueue = [];
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation(cb => {
      rafQueue.push(cb);
      return rafQueue.length;
    });
    window.__alloAiUsable = () => true;
    window.callGemini = vi.fn();
    window.AlloDictationButton = ({ onTranscript, label }) =>
      React.createElement('button', {
        type: 'button',
        'data-socratic-dictate': label,
        onClick: () => onTranscript('stored'),
      }, 'Dictate');

    const closeChat = vi.fn();
    const sourceText = 'Paragraph one explains evaporation.\n\nParagraph two explains condensation.';

    function SocraticHarness() {
      const [input, setInput] = React.useState('Clouds form quickly.');
      return React.createElement(SocraticChat, {
        t: () => '',
        showSocraticChat: true,
        handleSetShowSocraticChatToFalse: closeChat,
        socraticMessages: [],
        socraticInput: input,
        setSocraticInput: setInput,
        handleSocraticSubmit: vi.fn(),
        handleSocraticTeachBackCheck: vi.fn(),
        isSocraticThinking: false,
        socraticSourceText: sourceText,
        inputText: sourceText,
        generatedContent: { id: 'soc-r16', title: 'Water Cycle', data: { text: sourceText } },
      });
    }

    const { host } = mount(React.createElement(SocraticHarness));

    // 1. Starter prompts ArrowDown / End / Home
    const starters = [...host.querySelectorAll('[data-socratic-starter]')];
    expect(starters).toHaveLength(3);
    starters[0].focus();
    key(starters[0], 'ArrowDown');
    expect(document.activeElement).toBe(starters[1]);
    key(starters[1], 'End');
    expect(document.activeElement).toBe(starters[2]);
    key(starters[2], 'Home');
    expect(document.activeElement).toBe(starters[0]);

    // 2. Scaffold bar ArrowRight / End / Home
    const scaffoldBtns = [...host.querySelectorAll('[data-socratic-scaffold-bar] button')];
    expect(scaffoldBtns.length).toBeGreaterThanOrEqual(4);
    scaffoldBtns[0].focus();
    key(scaffoldBtns[0], 'ArrowRight');
    expect(document.activeElement).toBe(scaffoldBtns[1]);
    key(scaffoldBtns[1], 'End');
    expect(document.activeElement).toBe(scaffoldBtns[scaffoldBtns.length - 1]);
    key(scaffoldBtns[scaffoldBtns.length - 1], 'Home');
    expect(document.activeElement).toBe(scaffoldBtns[0]);

    // 3. Open source drawer -> caret-aware Cite inserts [¶1] at caret, Escape closes drawer WITHOUT closing SocraticChat
    const chatInput = host.querySelector('[data-help-key="socratic_input"]');
    chatInput.focus();
    chatInput.setSelectionRange(11, 11); // "Clouds form| quickly."
    const srcToggle = host.querySelector('[data-socratic-source-toggle]');
    act(() => srcToggle.click());
    const citeBtn = host.querySelector('[data-socratic-cite-para="1"]');
    expect(citeBtn).toBeTruthy();
    act(() => citeBtn.click());
    expect(chatInput.value).toBe('Clouds form [¶1] quickly.');

    // Pressing Escape inside source drawer closes drawer back to toggle, NOT Socratic dialog
    citeBtn.focus();
    key(citeBtn, 'Escape');
    expect(host.querySelector('[data-socratic-source-drawer]')).toBeNull();
    expect(closeChat).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(srcToggle);

    // 4. Open Teach-Back panel -> caret-aware dictation + Escape closes panel back to toggle WITHOUT closing SocraticChat
    const tbToggle = host.querySelector('[data-socratic-action="teach-back"]');
    act(() => tbToggle.click());
    const tbInput = host.querySelector('[data-socratic-teachback-input]');
    expect(tbInput).toBeTruthy();
    act(() => {
      const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set;
      setter.call(tbInput, 'Carbon is underground.');
      tbInput.dispatchEvent(new Event('input', { bubbles: true }));
      tbInput.dispatchEvent(new Event('change', { bubbles: true }));
    });
    tbInput.focus();
    tbInput.setSelectionRange(10, 10); // "Carbon is |underground."
    const tbDictate = host.querySelector('[data-socratic-teachback-panel] [data-socratic-dictate]');
    expect(tbDictate).toBeTruthy();
    act(() => tbDictate.click());
    expect(tbInput.value).toBe('Carbon is stored underground.');
    while (rafQueue.length) act(() => rafQueue.shift()());
    expect(document.activeElement).toBe(tbInput);

    key(tbInput, 'Escape');
    expect(host.querySelector('[data-socratic-teachback-panel]')).toBeNull();
    expect(closeChat).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(tbToggle);
  });

  it('PersonaWorkspaceView: sources disclosure Escape + Quest and Starter Question Add/Remove focus continuity', () => {
    const rafQueue = [];
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation(cb => {
      rafQueue.push(cb);
      return rafQueue.length;
    });

    const updateSpy = vi.fn();
    function WorkspaceHarness() {
      const [editor, setEditor] = React.useState({
        characterIndex: 0,
        name: 'Ada',
        role: 'Mathematician',
        year: '1843',
        context: 'Analytical engine.',
        quests: [
          { id: 'q1', text: 'Ask about algorithms', difficulty: 20, isCompleted: false },
          { id: 'q2', text: 'Ask about Babbage', difficulty: 20, isCompleted: false },
        ],
        suggestedQuestions: ['How did the engine work?', 'What inspired your notes?'],
      });
      return React.createElement(PersonaWorkspaceView, {
        ErrorBoundary: PassThrough,
        t: () => '',
        isProcessing: false,
        isGeneratingPersona: false,
        History: DummyIcon, Sparkles: DummyIcon, MessageCircleQuestion: DummyIcon, CheckCircle2: DummyIcon, Plus: DummyIcon, RefreshCw: DummyIcon, Users: DummyIcon,
        personaState: { mode: 'single', selectedCharacters: [] },
        setPersonaState: vi.fn(),
        isTeacherMode: true,
        normalizePersonaResumeDays: () => 14,
        clearPersonaResumeSnapshots: vi.fn(async () => true),
        addToast: vi.fn(),
        generatedContent: {
          id: 'pw-r16',
          type: 'persona',
          data: [{ name: 'Ada', year: '1843', role: 'Mathematician', context: 'Computing.' }],
          config: { personaSource: { topic: 'Engines', excerpt: 'Ada wrote notes on the analytical engine.' } },
        },
        extractPersonaGroundingDisclosure: () => ({ links: [], queries: [] }),
        handleTogglePanelSelection: vi.fn(),
        openPersonaTeacherEditor: vi.fn(),
        handleSelectPersona: vi.fn(),
        handleStartPanelChat: vi.fn(),
        personaTeacherEditor: editor,
        setPersonaTeacherEditor: setEditor,
        personaTeacherEditorRef: React.createRef(),
        updatePersonaTeacherEditor: patch => { updateSpy(patch); setEditor(prev => ({ ...prev, ...patch })); },
        getPersonaVoiceOptions: () => [],
        savePersonaTeacherEditor: vi.fn(),
        onBack: vi.fn(),
      });
    }

    const { host } = mount(React.createElement(WorkspaceHarness));

    // 1. Sources disclosure Escape collapses back to summary
    const sourcesDetails = host.querySelector('[data-persona-workspace-sources="true"]');
    expect(sourcesDetails).toBeTruthy();
    sourcesDetails.open = true;
    const srcSummary = sourcesDetails.querySelector('summary');
    srcSummary.focus();
    key(srcSummary, 'Escape');
    expect(sourcesDetails.open).toBe(false);
    expect(document.activeElement).toBe(srcSummary);

    // 2. Add Quest focuses newly appended quest input; Remove Quest focuses remaining input
    const addQuestBtn = host.querySelector('[data-persona-add-quest="true"]');
    act(() => addQuestBtn.click());
    expect(updateSpy).toHaveBeenCalledTimes(1);
    while (rafQueue.length) act(() => rafQueue.shift()());
    const questInputs = [...addQuestBtn.closest('fieldset').querySelectorAll('[data-persona-quest-input]')];
    expect(questInputs).toHaveLength(3);
    expect(document.activeElement).toBe(questInputs[2]);

    const removeQuest2 = host.querySelector('[data-persona-remove-quest="2"]');
    act(() => removeQuest2.click());
    while (rafQueue.length) act(() => rafQueue.shift()());
    const remainingQuests = [...addQuestBtn.closest('fieldset').querySelectorAll('[data-persona-quest-input]')];
    expect(remainingQuests).toHaveLength(2);
    expect(document.activeElement).toBe(remainingQuests[1]);

    // 3. Add Starter Question focuses newly appended input; Remove focuses remaining input
    const addStarterBtn = host.querySelector('[data-persona-add-starter-question]');
    act(() => addStarterBtn.click());
    while (rafQueue.length) act(() => rafQueue.shift()());
    const starterInputs = [...host.querySelectorAll('[data-persona-starter-question-input]')];
    expect(starterInputs).toHaveLength(3);
    expect(document.activeElement).toBe(starterInputs[2]);

    const removeStarter2 = host.querySelector('[data-persona-remove-starter-question="2"]');
    act(() => removeStarter2.click());
    while (rafQueue.length) act(() => rafQueue.shift()());
    const remainingStarters = [...host.querySelectorAll('[data-persona-starter-question-input]')];
    expect(remainingStarters).toHaveLength(2);
    expect(document.activeElement).toBe(remainingStarters[1]);
  });

  it('PersonaChatView: Role Swap question group arrow nav + 44px source disclosure Escape, caret-aware dictation, and Clear draft focus return', () => {
    const rafQueue = [];
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation(cb => {
      rafQueue.push(cb);
      return rafQueue.length;
    });
    window.AlloDictationButton = ({ onTranscript, label }) =>
      React.createElement('button', {
        type: 'button',
        'data-pc-dictate': label,
        onClick: () => onTranscript('carefully'),
      }, 'Dictate');

    const passage = 'In 1843 Ada published extensive notes on the Analytical Engine.';
    const people = [
      {
        name: 'Ada', year: '1843', role: 'Mathematician', context: 'Computing', quests: [],
        suggestedQuestions: ['How did you design the algorithm?', 'What inspired your notes?'],
      },
    ];
    const resource = {
      id: 'pc-r16',
      type: 'persona',
      data: people,
      config: { personaSource: { kind: 'input', topic: 'Computing', fingerprint: 'fp-r16', excerpt: passage } },
    };

    const makeBaseProps = (overrides = {}) => {
      const p = {};
      for (const name of personaChatPropNames) p[name] = /^(handle|set|generate|stop)/.test(name) ? vi.fn() : /Ref$/.test(name) ? React.createRef() : false;
      Object.assign(p, {
        t: () => undefined,
        appId: 'pc-r16-app',
        studentNickname: 'learner',
        theme: 'light',
        isTeacherMode: false,
        ErrorBoundary: PassThrough,
        CharacterColumn: NullComp,
        HarmonyMeter: NullComp,
        studentProjectSettings: {},
        generatedContent: resource,
        isPersonaFreeResponse: true,
        playbackState: {},
        panelTtsPending: [],
        personaReflectionInput: '',
        formatInteractiveText: text => text,
        splitTextToSentences: text => [text],
        ...overrides,
      });
      return p;
    };

    // 1. Role Swap mode (AI off): question group ArrowRight/Home/End + source <details> Escape (44px summary)
    window.__alloAiUsable = () => false;
    const roleSwap = mount(React.createElement(PersonaChatView, makeBaseProps({
      personaInput: '',
      personaState: { mode: 'single', selectedCharacter: people[0], selectedCharacters: people, chatHistory: [{ role: 'model', text: 'Hello.', speakerName: 'Ada' }], suggestions: [], panelSuggestions: [], earnedBadges: [], isLoading: false },
    })));
    const qGroup = document.body.querySelector('[data-role-swap-question-group="true"]');
    expect(qGroup).toBeTruthy();
    const qBtns = [...qGroup.querySelectorAll('[data-role-swap-question]')];
    expect(qBtns.length).toBeGreaterThanOrEqual(2);
    qBtns[0].focus();
    key(qBtns[0], 'ArrowRight');
    expect(document.activeElement).toBe(qBtns[1]);
    key(qBtns[1], 'Home');
    expect(document.activeElement).toBe(qBtns[0]);

    const rsSource = document.body.querySelector('[data-persona-role-swap-source="true"]');
    expect(rsSource).toBeTruthy();
    expect(rsSource.querySelector('summary').className).toContain('min-h-11');
    rsSource.open = true;
    const rsSummary = rsSource.querySelector('summary');
    rsSummary.focus();
    key(rsSummary, 'Escape');
    expect(rsSource.open).toBe(false);
    expect(document.activeElement).toBe(rsSummary);
    act(() => roleSwap.root.unmount());
    roleSwap.host.remove();
    mounted.pop();

    // 2. Live interview composer (AI on): caret-aware dictation + Clear draft restores focus to composer textarea
    window.__alloAiUsable = () => true;
    window.callGemini = vi.fn();
    const draftSpy = vi.fn();
    function InterviewHarness() {
      const [draft, setDraft] = React.useState('Why did you write notes?');
      return React.createElement(PersonaChatView, makeBaseProps({
        personaInput: draft,
        setPersonaInput: v => { draftSpy(v); setDraft(v); },
        personaState: { mode: 'single', selectedCharacter: people[0], selectedCharacters: people, chatHistory: [{ role: 'model', text: 'Hello.', speakerName: 'Ada' }], suggestions: [], panelSuggestions: [], earnedBadges: [], isLoading: false },
      }));
    }
    mount(React.createElement(InterviewHarness));
    const composer = document.body.querySelector('textarea[aria-describedby*="-guide"]');
    expect(composer).toBeTruthy();
    expect(composer.value).toBe('Why did you write notes?');
    composer.focus();
    composer.setSelectionRange(18, 18); // "Why did you write |notes?"
    const dictateBtn = composer.parentElement.querySelector('[data-pc-dictate]');
    expect(dictateBtn).toBeTruthy();
    act(() => dictateBtn.click());
    expect(draftSpy).toHaveBeenCalled();
    expect(composer.value).toBe('Why did you write carefully notes?');
    while (rafQueue.length) act(() => rafQueue.shift()());
    expect(document.activeElement).toBe(composer);

    const clearBtn = document.body.querySelector('[data-persona-clear-draft]');
    expect(clearBtn).toBeTruthy();
    act(() => clearBtn.click());
    expect(composer.value).toBe('');
    expect(document.activeElement).toBe(composer);
  });
});
