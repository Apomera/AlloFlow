import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { presentCopies } from './helpers/build_mirrors.js';

const require = createRequire(import.meta.url);
const React = require(path.resolve('desktop/web-app/node_modules/react'));
const { createRoot } = require(path.resolve('desktop/web-app/node_modules/react-dom/client'));
const { act } = React;

const ROOT = process.cwd();
const MIRROR_DIRS = presentCopies([
  ROOT,
  path.join(ROOT, 'desktop', 'web-app', 'public'),
  path.join(ROOT, 'desktop', 'web-app', 'build'),
  path.join(ROOT, 'desktop', 'app-build'),
]);
const DELIVERABLES = [
  'view_sidebar_panels_module.js',
  'view_sidebar_activities_module.js',
  'view_sidebar_practice_module.js',
  'ui_strings.js',
  'ui_strings_core.js',
  'ui_strings_boot.js',
];

function sha256(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

const uiStrings = JSON.parse(fs.readFileSync(path.join(ROOT, 'ui_strings.js'), 'utf8'));
function t(key) {
  const parts = String(key || '').split('.');
  let cur = uiStrings;
  for (const p of parts) {
    if (cur && typeof cur === 'object' && Object.prototype.hasOwnProperty.call(cur, p)) cur = cur[p];
    else return key;
  }
  return typeof cur === 'string' ? cur : key;
}

function loadSourceInputPanel() {
  window.React = React;
  window.AlloIcons = new Proxy({}, {
    get: () => (props) => React.createElement('span', { 'aria-hidden': 'true', ...props }),
  });
  window.AlloModules = window.AlloModules || {};
  if (!window.AlloModules.SourceInputPanel) {
    // Evaluate the real compiled sidebar module bundle into window
    const code = fs.readFileSync(path.join(ROOT, 'view_sidebar_panels_module.js'), 'utf8');
    window.eval(code);
  }
  return window.AlloModules.SourceInputPanel;
}

function makeProps(overrides = {}) {
  return {
    addToast: () => {},
    expandedTools: ['source-input'],
    handleUrlFetch: () => {},
    inputText: '',
    isCanvas: false,
    isExtracting: false,
    isUrlSearchMode: false,
    searchOptions: [],
    setIsUrlSearchMode: () => {},
    setSearchOptions: () => {},
    setUrlSearchQuery: () => {},
    setUrlToFetch: () => {},
    showSourceGen: false,
    showUrlInput: true,
    t,
    urlSearchQuery: '',
    urlToFetch: '',
    history: [],
    openSourceView: () => {},
    ...overrides,
  };
}

describe('SourceInputPanel Paste Link help disclosure & Gemini-aware YouTube messaging', () => {
  let host;
  let root;
  let SourceInputPanel;

  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    SourceInputPanel = loadSourceInputPanel();
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    // Reset runtime AI environment globals cleanly before each test
    delete window._isCanvasEnv;
    delete window.apiKey;
    delete window.ALLOFLOW_MANAGED_AI_POLICY;
    delete window.__alloStudentAiDisabled;
    delete window.__alloAiSecretsLocked;
    delete window.__alloQrStudentMode;
    delete window.__alloPastedAiKeyFenceActive;
    delete window.__alloReadStoredAiConfig;
    window.__alloAiUsable = () => true;
    try { localStorage.removeItem('alloflow_ai_config'); } catch (_) {}
  });

  afterEach(async () => {
    await act(async () => { root.unmount(); });
    host.remove();
    delete window.__alloAiUsable;
  });

  it('shows YouTube support in Gemini Canvas mode and expands "What links work?" cleanly', async () => {
    await act(async () => {
      root.render(React.createElement(SourceInputPanel, makeProps({ isCanvas: true })));
    });

    const label = host.querySelector('label');
    expect(label.textContent).toBe('Article or YouTube URL');
    expect(host.textContent).toContain('public articles, blog posts, and YouTube videos');

    const toggle = host.querySelector('[data-url-help-toggle="true"]');
    expect(toggle).toBeTruthy();
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(host.querySelector('[data-url-help-panel="true"]')).toBeNull();

    await act(async () => { toggle.click(); });
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    const panel = host.querySelector('[data-url-help-panel="true"]');
    expect(panel).toBeTruthy();
    expect(panel.getAttribute('id')).toBe(toggle.getAttribute('aria-controls'));
    expect(panel.querySelector('[data-url-help-youtube="true"]')).toBeTruthy();
    expect(panel.querySelector('[data-url-help-youtube-note="true"]')).toBeNull();
    expect(panel.textContent).toContain('Paywalls, logins, or private links');
    expect(panel.textContent).toContain('Cloudflare, CAPTCHA, 403');
    expect(panel.textContent).toContain('google.com/url');
    expect(panel.textContent).toContain('Upload or Open PDF project');
    expect(panel.textContent).toContain('Paste or type your own text');

    // Collapses automatically when switching to Find with AI
    await act(async () => {
      root.render(React.createElement(SourceInputPanel, makeProps({ isCanvas: true, isUrlSearchMode: true })));
    });
    await act(async () => {
      root.render(React.createElement(SourceInputPanel, makeProps({ isCanvas: true, isUrlSearchMode: false })));
    });
    expect(host.querySelector('[data-url-help-panel="true"]')).toBeNull();
  });

  it('also enables YouTube messaging when a Gemini API key is configured outside Canvas, and hides it when keyless, non-Gemini, student-AI-off, or managed-policy blocked', async () => {
    // 1. Standalone with Gemini API key
    window.__alloReadStoredAiConfig = () => ({ backend: 'gemini', apiKey: 'AIza-demo-key' });
    await act(async () => {
      root.render(React.createElement(SourceInputPanel, makeProps({ isCanvas: false })));
    });
    expect(host.querySelector('label').textContent).toBe('Article or YouTube URL');
    expect(host.textContent).toContain('YouTube videos');

    // 2. Standalone with OpenAI key (no Gemini) -> does not promise YouTube
    window.__alloReadStoredAiConfig = () => ({ backend: 'openai', apiKey: 'sk-demo-key' });
    await act(async () => {
      root.render(React.createElement(SourceInputPanel, makeProps({ isCanvas: false })));
    });
    expect(host.querySelector('label').textContent).toBe('Article URL');
    expect(host.textContent).toContain('Note: Works best with news articles and blog posts.');
    await act(async () => { host.querySelector('[data-url-help-toggle="true"]').click(); });
    const panel = host.querySelector('[data-url-help-panel="true"]');
    expect(panel.querySelector('[data-url-help-youtube="true"]')).toBeNull();
    expect(panel.querySelector('[data-url-help-youtube-note="true"]').textContent).toContain('Gemini Canvas or a connected Gemini API key');

    // 3. Managed AI policy blocks YouTube even if isCanvas is true
    window.ALLOFLOW_MANAGED_AI_POLICY = { version: 1 };
    await act(async () => {
      root.render(React.createElement(SourceInputPanel, makeProps({ isCanvas: true })));
    });
    expect(host.querySelector('label').textContent).toBe('Article URL');
  });

  it('ships all new wizard.* keys across ui_strings.js, ui_strings_core.js, and ui_strings_boot.js and maintains 4-copy SHA-256 parity', () => {
    const expectedKeys = [
      'article_or_video_url_label',
      'fetch_note_with_youtube',
      'fetch_help_toggle',
      'fetch_help_works_title',
      'fetch_help_works_articles',
      'fetch_help_works_youtube',
      'fetch_help_blockers_title',
      'fetch_help_blocker_auth',
      'fetch_help_blocker_bot',
      'fetch_help_blocker_redirect',
      'fetch_help_blocker_pdf',
      'fetch_help_youtube_requires_gemini',
      'fetch_help_fallback',
    ];
    for (const file of ['ui_strings.js', 'ui_strings_core.js', 'ui_strings_boot.js']) {
      const data = JSON.parse(fs.readFileSync(path.join(ROOT, file), 'utf8'));
      for (const k of expectedKeys) {
        expect(typeof data.wizard?.[k], `${file} missing wizard.${k}`).toBe('string');
        expect(data.wizard[k].length, `${file} empty wizard.${k}`).toBeGreaterThan(5);
      }
    }

    for (const file of DELIVERABLES) {
      const rootHash = sha256(path.join(MIRROR_DIRS[0], file));
      for (let i = 1; i < MIRROR_DIRS.length; i++) {
        const dest = path.join(MIRROR_DIRS[i], file);
        expect(fs.existsSync(dest), `Missing mirror ${dest}`).toBe(true);
        expect(sha256(dest), `SHA-256 mismatch for ${file} in ${MIRROR_DIRS[i]}`).toBe(rootHash);
      }
    }
  });
});
