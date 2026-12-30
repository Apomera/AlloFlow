import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';

const read = (name) => readFileSync(name, 'utf8');
const host = read('AlloFlowANTI.txt');
const terms = 'https://ai.google.dev/gemini-api/terms';
const safety = 'https://support.google.com/gemini/answer/16419134';

// Render the shipped modules' initial elements without firing connection, QR or
// storage effects. The isolated Packets checkout has no CRA React installation.
function render(file, visit) {
  const dom = new JSDOM('', { url: 'https://localhost/', runScripts: 'outside-only' });
  const { window } = dom;
  const { document } = window;
  window.React = {
    useRef: current => ({ current }),
    useCallback: fn => fn,
    useMemo: fn => fn(),
    useState: init => [typeof init === 'function' ? init() : init, () => {}],
    useEffect() {}, useLayoutEffect() {},
    Fragment: Symbol('Fragment'),
    createElement(tag, props, ...children) {
      if (tag === window.React.Fragment) return children;
      if (typeof tag !== 'string') return tag?.name === 'AIBackendModalBody' ? tag(props) : null;
      const el = document.createElement(tag);
      for (const [key, value] of Object.entries(props || {})) {
        if (/^(id$|href$|aria-|data-)/.test(key) && value != null) el.setAttribute(key, value);
      }
      el.append(...children.flat(Infinity).filter(c => c != null && typeof c !== 'boolean'));
      return el;
    },
  };
  try {
    window.eval(read(file));
    visit(window.AlloModules, window);
  } finally { window.close(); }
}
const t = () => '';

describe('Canvas and Gemini API boundaries', () => {
  it('gives a private alternative and distinguishes a school sign-in from permission before launch', () => {
    const dom = new JSDOM(read('launch.html'));
    const doc = dom.window.document;
    const launch = doc.getElementById('launch-btn');
    const note = launch.getAttribute('aria-describedby').split(' ').map(id => doc.getElementById(id).textContent).join(' ');
    expect(note).toContain('Leave out student names and records');
    expect(note).toContain('does not confirm district approval');
    expect(doc.querySelector('#canvas-approval a').getAttribute('href')).toBe('packets.html');
    const help = doc.querySelector('.ai-access-details');
    expect(help.textContent).toContain('without encryption');
    expect(help.textContent).toContain('Google Workspace for Education');
    expect(help.querySelector('a[href="https://cloud.google.com/terms/data-processing-addendum"]')).toBeTruthy();
    expect(help.textContent).toContain('unpaid US tier');
    expect(help.querySelector('a[href="' + terms + '"]')).toBeTruthy();
    dom.window.close();
  });

  it('checks which project is active, including QR transfers and district-managed Firebase', () => {
    const source = host.match(/const _alloCanvasProvisionedStorage = [^;]+;/)[0];
    const check = new Function('_isCanvasEnv', '__firebase_config', '_alloQrFirebaseHandoff',
      '_alloQrFirebaseHandoffRequiredButMissing', '_alloFirebaseIsPlaceholder', '_alloConfiguredFirebaseProject',
      'firebaseConfig', source + '\nreturn _alloCanvasProvisionedStorage;');
    const args = [true, '{}', null, false, false, '', { projectId: 'demo' }];
    expect(check(...args)).toBe(true);
    for (const [index, value] of [[0, false], [1, undefined], [2, {}], [3, true], [4, true], [5, 'demo']]) {
      expect(check(...args.map((v, i) => i === index ? value : v))).toBe(false);
    }
    expect(host).toContain('canvasProvisionedStorage: _alloCanvasProvisionedStorage');
    expect(host).toContain('canvasProvisionedStorage={_alloCanvasProvisionedStorage && !_alloLanConfig()}');
  });

  it('describes the public database on the Canvas action before class starts', () => {
    render('view_cold_path_screens_module.js', ({ SessionStartOptionsView }) => {
      const show = (standardRoute, canvasProvisionedStorage) => SessionStartOptionsView({ t, standardRoute, canvasProvisionedStorage });
      const panel = show('canvas', true);
      const action = panel.querySelector('[data-session-start-standard]');
      const notice = panel.querySelector('#' + action.getAttribute('aria-describedby'));
      expect(notice.textContent).toContain('public link');
      expect(notice.querySelector('a').href).toBe(safety);
      expect(show('canvas', false).querySelector('#session-canvas-sharing')).toBeNull();
      expect(show('lan', true).querySelector('#session-canvas-sharing')).toBeNull();
      expect(show('firebase', true).querySelector('#session-canvas-sharing')).toBeNull();
    });
  });

  it('warns before copying the class code and exempts Mailbox, preview and school storage', () => {
    render('view_session_modal_module.js', ({ SessionModal }, win) => {
      win._isCanvasEnv = true;
      const show = props => SessionModal.SessionModal({ t, activeSessionCode: 'ABCDE', sessionData: {}, canvasProvisionedStorage: true, ...props });
      const panel = show();
      const code = panel.querySelector('[data-session-copy="code"]');
      const notice = panel.querySelector('#' + code.getAttribute('aria-describedby'));
      expect(notice.textContent).toContain('view or change its shared data');
      expect(notice.textContent).toContain('Offline Packets');
      expect(notice.textContent).toContain('Apps Script Mailbox or Domain Portal');
      expect(notice.querySelector('a').href).toBe(safety);
      for (const props of [{ isMailboxSession: true }, { sessionData: { isLocalOnly: true } }, { canvasProvisionedStorage: false }]) {
        expect(show(props).querySelector('#session-canvas-sharing-live')).toBeNull();
      }
    });
  });

  it('links the Gemini warning to the active key field, including the optional cloud-services key', () => {
    render('view_misc_modals_module.js', ({ AIBackendModal }, win) => {
      win.__alloAISettingsRequestedSection = 'gemini-audio';
      for (const backend of ['gemini', 'openai']) {
        win.__alloReadStoredAiConfig = () => ({ backend });
        const panel = AIBackendModal({ t, showAIBackendModal: true, GEMINI_MODELS: {} });
        const id = backend === 'gemini' ? 'ai-backend-apikey' : 'ai-backend-gemini-services-key';
        const notice = panel.querySelector('#ai-backend-gemini-terms');
        expect(panel.querySelectorAll('#ai-backend-gemini-terms')).toHaveLength(1);
        expect(panel.querySelector('#' + id).getAttribute('aria-describedby')).toContain(notice.id);
        expect(panel.querySelector('#ai-backend-key-terms').textContent).toContain('without encryption');
        expect(notice.textContent).toContain('Google Workspace for Education');
        expect(notice.textContent).toContain('unpaid US tier');
        expect(notice.textContent).toContain('Never send identifying student information');
        expect(notice.querySelector('a').href).toBe(terms);
        if (backend === 'openai') expect(panel.querySelector('#ai-backend-apikey').getAttribute('aria-describedby')).not.toContain(notice.id);
      }
    });
  });

  it('gives the same boundaries on the setup cards that open Canvas and the key wizard', () => {
    const labels = JSON.parse(read('ui_strings_boot.js')).ai_backend;
    render('view_misc_modals_module.js', ({ AIBackendModal }) => {
      const panel = AIBackendModal({ t, showAIBackendModal: true, GEMINI_MODELS: {} });
      for (const id of ['canvas','gemini']) {
        const card = panel.querySelector('[data-help-key="ai_backend_guided_card_' + id + '"]');
        const copy = labels['guided_card_' + id + '_body'];
        expect(card.textContent).toContain(copy);
        expect(copy).toContain(id === 'canvas' ? 'district approval' : 'separate API terms');
      }
    });
  });

  it('shows the API terms before the guided key-creation link and avoids repeating them by the input', () => {
    render('view_misc_modals_module.js', ({ AIBackendModal }, win) => {
      const initial = win.React.useState;
      win.React.useState = value => initial(value === 'choose' ? 'gemini' : value);
      const panel = AIBackendModal({ t, showAIBackendModal: true, GEMINI_MODELS: {} });
      const notice = panel.querySelector('#ai-backend-gemini-terms');
      const link = panel.querySelector('a[href="https://aistudio.google.com/apikey"]');
      expect(panel.querySelectorAll('#ai-backend-gemini-terms')).toHaveLength(1);
      expect(link.getAttribute('aria-describedby')).toBe(notice.id);
      expect(notice.compareDocumentPosition(link) & win.Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
      expect(panel.querySelector('#ai-backend-apikey').getAttribute('aria-label')).toBe('Your Gemini API key');
    });
  });

  it('keeps the same guidance when the English dictionary loads', () => {
    const labels = JSON.parse(read('ui_strings_boot.js'));
    expect(labels.ai_backend.key_terms_review).not.toContain('or turn on billing');
    expect(labels.ai_backend.key_terms_education).toContain('even with billing enabled');
    expect(labels.ai_backend.key_terms_education).toContain('additional service outside');
    expect(labels.session.guide.canvas_public).toContain('multi-user Canvas app');
  });
});
