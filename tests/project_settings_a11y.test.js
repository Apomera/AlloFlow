import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';
import { deliveredUI } from './helpers/delivered_ui.js';

const require = createRequire(import.meta.url);
const modulesDir = resolve(process.cwd(), 'desktop/web-app/node_modules');
const source = readFileSync('view_project_settings_source.jsx', 'utf8');
let React;
let ReactDOMClient;
let act;
let ProjectSettingsView;
let root;
let host;
let opener;

const translations = {
  'project_settings.title': 'Student Project Settings',
  'project_settings.enable_dictation': 'Enable Dictation in Student Mode',
  'project_settings.dictation_desc': 'Allow students to use voice-to-text input.',
  'project_settings.enable_socratic': 'Enable Socratic Tutor',
  'project_settings.socratic_desc': 'Allow students to ask AI for hints.',
  'project_settings.socratic_instructions_label': 'Socratic Tutor Guidance',
  'project_settings.socratic_instructions_desc': 'Optional lesson guidance.',
  'project_settings.socratic_instructions_placeholder': 'Tutor guidance',
  'project_settings.enable_free_response': 'Allow Adventure Free Response',
  'project_settings.free_response_desc': 'Allow typed actions.',
  'project_settings.enable_persona_free': 'Allow Interview Free Response',
  'project_settings.persona_free_desc': 'Allow typed questions.',
  'project_settings.unlock_xp': 'Global XP to Unlock Adventure',
  'project_settings.unlock_xp_desc': 'Required XP.',
  'project_settings.base_xp': 'Base XP Per Level',
  'project_settings.base_xp_desc': 'Difficulty curve.',
  'project_settings.storybook_xp': 'Adventure XP to Unlock Storybook',
  'project_settings.storybook_xp_desc': 'Required Adventure XP.',
  'project_settings.permissions_header': 'Adventure Permissions',
  'project_settings.perm_difficulty': 'Allow Difficulty Change',
  'project_settings.perm_mode': 'Allow Mode Switching',
  'project_settings.perm_custom': 'Allow Custom Prompting',
  'project_settings.perm_visuals': 'Allow Visuals Toggle',
  'project_settings.perm_lock_all': 'Lock All Adventure Settings',
  'project_settings.portal_qr_aria': 'Educator Evaluation district portal QR code',
  'project_settings.portal_qr_label': 'Portal QR code',
  'project_settings.portal_qr_title': 'Open the district evaluation portal on another device',
  'common.close': 'Close',
  'a11y.report_problem': 'Report a problem',
};

const defaultSettings = {
  hideStudentAiFeatures: false,
  allowStudentByokAi: false,
  allowDictation: true,
  allowSocraticTutor: true,
  allowFreeResponse: true,
  allowPersonaFreeResponse: true,
  nickname: '',
  baseXP: 100,
  adventureUnlockXP: 0,
  adventureMinXP: 0,
  adventurePermissions: {
    allowDifficultySwitch: true,
    allowModeSwitch: false,
    allowCustomInstructions: false,
    allowLanguageSwitch: true,
    allowVisualsToggle: true,
    allowCloudImageStorage: false,
    lockAllSettings: false,
  },
};

beforeAll(() => {
  React = require(resolve(modulesDir, 'react'));
  ReactDOMClient = require(resolve(modulesDir, 'react-dom/client'));
  ({ act } = require(resolve(modulesDir, 'react-dom/test-utils')));
  global.React = window.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  window.AlloIcons = new Proxy({}, { get: () => () => null });
  loadAlloModule('view_project_settings_module.js');
  ProjectSettingsView = window.AlloModules.ProjectSettingsView;
});

afterEach(() => {
  if (root) act(() => root.unmount());
  root = null;
  if (host) host.remove();
  host = null;
  if (opener) opener.remove();
  opener = null;
  window.__alloFocusTrapStack = [];
  delete window.__alloMakeQrSvg;
  delete window.AlloModules.ErrorReporter;
  delete window.ALLOFLOW_SUPPORT_REPORTING_POLICY;
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

async function renderDialog({ connected = false, t, settings: initial = {} } = {}) {
  opener = document.createElement('button');
  opener.textContent = 'Open Project Settings';
  document.body.appendChild(opener);
  opener.focus();
  host = document.createElement('div');
  document.body.appendChild(host);
  root = ReactDOMClient.createRoot(host);
  const close = vi.fn();
  const portalUrl = connected
    ? 'https://script.google.com/macros/s/AKfycb-example/exec'
    : '';

  function Fixture({ translate }) {
    const [open, setOpen] = React.useState(true);
    const [settings, setSettings] = React.useState({ ...defaultSettings, ...initial });
    if (!open) return null;
    return React.createElement(ProjectSettingsView, {
      t: translate || (key => translations[key] || key),
      studentProjectSettings: settings,
      setStudentProjectSettings: setSettings,
      isTeacherMode: true,
      isParentMode: false,
      isIndependentMode: false,
      handleSetIsProjectSettingsOpenToFalse: () => {
        close();
        setOpen(false);
      },
      onOpenPrincipalEvaluation: vi.fn(),
      evaluationPortalUrl: portalUrl,
      isEvaluationPortalConnected: connected,
      onSaveEvaluationPortalUrl: vi.fn(() => ({ ok: true, url: portalUrl })),
      rewardsPortalUrl: portalUrl,
      isRewardsPortalConnected: connected,
      onSaveRewardsPortalUrl: vi.fn(() => ({ ok: true, url: portalUrl })),
      onOpenSchoolRewards: vi.fn(),
    });
  }

  const language = translate => act(async () => {
    root.render(React.createElement(Fixture, { translate }));
  });
  await language(t);
  return { close, dialog: host.querySelector('[role="dialog"]'), language };
}

describe('Project Settings accessibility', () => {
  it('keeps tutor choices and reorders the setup instructions when the open dialog changes language', async () => {
    const french = deliveredUI('french').t;
    const arabic = deliveredUI('arabic').t;
    const { dialog, language } = await renderDialog({ t: french });
    const rigor = dialog.querySelector('#proj-socratic-rigor');
    const guard = dialog.querySelector('#proj-socratic-guard');
    const choose = (select, value) => act(async () => {
      select.value = value;
      select.dispatchEvent(new Event('change', { bubbles: true }));
    });
    await choose(rigor, 'honors');
    await choose(guard, 'guided');
    expect(rigor.selectedOptions[0].textContent).toBe(french('project_settings.socratic_rigor_honors'));
    await language(arabic);
    expect(dialog.querySelector('#proj-socratic-rigor')).toBe(rigor);
    expect([rigor.value, guard.value]).toEqual(['honors', 'guided']);
    expect(rigor.selectedOptions[0].textContent).toBe(arabic('project_settings.socratic_rigor_honors'));
    expect(guard.selectedOptions[0].textContent).toBe(arabic('project_settings.socratic_guard_guided'));
    const owner = arabic('project_settings.ui.execute_as_the_district_owner');
    const access = arabic('project_settings.ui.who_has_access_users_in_your');
    expect(dialog.textContent).toContain(arabic('project_settings.portal_deploy_rule', { owner, access }));
    expect(dialog.textContent).toContain(arabic('project_settings.portal_address_instruction', { suffix: '/exec' }));
    expect([...dialog.querySelectorAll('code[dir="ltr"]')].map(node => node.textContent))
      .toEqual(expect.arrayContaining(['/exec', 'apps_script/educator_evaluation/README.md']));
    expect(dialog.textContent).not.toMatch(/\{(?:access|owner|setup|file|suffix|drive|package)\}|project_settings\./);
  });

  it('translates a late copy result and a QR failure in place and keeps the underlying error private', async () => {
    const japanese = deliveredUI('japanese').t;
    const french = deliveredUI('french').t;
    window.__alloMakeQrSvg = vi.fn(async () => { throw new Error('synthetic-private-detail'); });
    let finishCopy;
    vi.stubGlobal('alloCopyText', vi.fn(() => new Promise(resolve => { finishCopy = resolve; })));
    const { dialog, language } = await renderDialog({ connected: true, t: japanese });
    const copy = [...dialog.querySelectorAll('button')].find(node =>
      node.textContent.includes(japanese('project_settings.ui.copy_portal_link')));
    expect(dialog.textContent).toContain(japanese('project_settings.portal_qr_failed'));
    await act(async () => copy.click());
    await language(french);
    await act(async () => finishCopy(true));
    expect(dialog.textContent).toContain(french('project_settings.portal_qr_failed'));
    expect(dialog.textContent).toContain(french('project_settings.portal_link_copied'));
    expect(dialog.textContent).not.toContain('synthetic-private-detail');
    expect(window.__alloMakeQrSvg).toHaveBeenCalledTimes(1);
    await language(japanese);
    expect(dialog.textContent).toContain(japanese('project_settings.portal_link_copied'));
    expect(dialog.textContent).not.toContain(french('project_settings.portal_link_copied'));
  });

  it('preserves all support contacts in translated order and falls back as a unit for an incomplete message', async () => {
    const t = deliveredUI('arabic').t;
    const { dialog, language } = await renderDialog({ t, settings: { socraticCustomInstructions: 'self-harm' } });
    const alert = dialog.querySelector('[role="alert"]');
    const contacts = { lifeline: '988', keyword: 'HOME', number: '741741', emergency: '911' };
    const field = 'project_settings.support_details';
    const labels = () => [...alert.querySelectorAll('strong[dir="ltr"]')].map(node => node.textContent);
    expect(alert.textContent).toContain(t(field, contacts));
    expect(labels().sort()).toEqual(Object.values(contacts).sort());
    await language(key => key === field ? '{emergency} {number} {keyword} {lifeline}' : t(key));
    expect(labels()).toEqual(['911', '741741', 'HOME', '988']);
    for (const partial of ['{lifeline}', '{keyword} {emergency} {number} {number} {lifeline}']) {
      await language(key => key === field ? partial : t(key));
      expect(alert.textContent).toContain(deliveredUI('en').t(field, contacts));
      expect(labels()).toEqual(Object.values(contacts));
    }
  });

  it('moves focus inside, wraps Tab, closes on Escape, and restores its opener', async () => {
    const { close, dialog } = await renderDialog();
    expect(document.activeElement).toBe(dialog);

    const focusables = Array.from(dialog.querySelectorAll(
      'button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),summary,[href],[tabindex]:not([tabindex="-1"])'
    ));
    const first = focusables[0];
    const last = focusables.at(-1);
    first.focus();
    first.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', shiftKey: true, bubbles: true }));
    expect(document.activeElement).toBe(last);
    last.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }));
    expect(document.activeElement).toBe(first);

    await act(async () => {
      first.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    expect(close).toHaveBeenCalledTimes(1);
    expect(host.querySelector('[role="dialog"]')).toBeNull();
    expect(document.activeElement).toBe(opener);
  });

  it('gives the generated QR image a valid role and keeps pending output live', async () => {
    window.__alloMakeQrSvg = vi.fn(async () => (
      '<svg viewBox="0 0 10 10"><rect width="10" height="10"/></svg>'
    ));
    const { dialog } = await renderDialog({ connected: true });
    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });
    const qr = dialog.querySelector('[role="img"]');
    expect(qr?.getAttribute('aria-label')).toBe('Educator Evaluation district portal QR code');
    expect(source).toContain("role={state.status === 'error' ? 'alert' : 'status'}");
    expect(source).toContain('aria-live="polite"');
  });

  it('uses the full visible feedback label and allows the long setup path to wrap', async () => {
    const { dialog } = await renderDialog();
    const feedback = Array.from(dialog.querySelectorAll('button'))
      .find((button) => button.textContent.includes('Report a problem or send feedback'));
    expect(feedback).toBeTruthy();
    expect(feedback.hasAttribute('aria-label')).toBe(false);
    const path = Array.from(dialog.querySelectorAll('code')).find(el =>
      el.textContent === 'apps_script/educator_evaluation/README.md');
    expect(path).toBeTruthy();
    expect(path.classList.contains('break-all')).toBe(true);
    expect(path.dir).toBe('ltr');
    expect(source).toContain('className="allo-docsuite flex max-h-[92vh]');
  });

  it.each([true, false])('opens a manual report before closing settings (manual API: %s)', async (manualApi) => {
    const openManualReport = vi.fn();
    const openPanel = vi.fn();
    window.AlloModules.ErrorReporter = manualApi ? { openManualReport, openPanel } : { openPanel };
    const { dialog, close } = await renderDialog();
    const feedback = Array.from(dialog.querySelectorAll('button'))
      .find((button) => button.textContent.includes('Report a problem or send feedback'));
    await act(async () => feedback.click());
    if (manualApi) {
      expect(openManualReport).toHaveBeenCalledOnce();
      expect(openPanel).not.toHaveBeenCalled();
    } else {
      expect(openPanel).toHaveBeenCalledExactlyOnceWith('errors');
    }
    expect(close).toHaveBeenCalledOnce();
    expect(host.querySelector('[role="dialog"]')).toBeNull();
  });

  it.each([undefined, null, false, { version: 1, enabled: false }, { version: 1, enabled: true }, { version: 99, enabled: true }])('does not bypass managed support through a form when the reporter is missing: %j', async policy => {
    window.ALLOFLOW_SUPPORT_REPORTING_POLICY = policy;
    const external = vi.spyOn(window, 'open').mockImplementation(() => null);
    const { dialog, close } = await renderDialog();
    const feedback = [...dialog.querySelectorAll('button')].find(button => button.textContent.includes('Report a problem or send feedback'));
    await act(async () => feedback.click());
    expect(external).not.toHaveBeenCalled();
    expect(close).not.toHaveBeenCalled();
    // With no addToast prop the warning shows as an on-page role="alert" notice (it replaced window.alert).
    const notice = document.getElementById('allo-project-settings-warning-toast');
    expect(notice?.getAttribute('role')).toBe('alert');
    expect(notice.textContent).toContain('support reporter is unavailable');
    clearTimeout(notice._hideTimer);
    notice.remove();
  });

  it('refuses an older reporter without policy support in a managed configuration', async () => {
    window.ALLOFLOW_SUPPORT_REPORTING_POLICY = { version: 1, enabled: false };
    const openManualReport = vi.fn();
    window.AlloModules.ErrorReporter = { openManualReport };
    const external = vi.spyOn(window, 'open').mockImplementation(() => null);
    vi.spyOn(window, 'alert').mockImplementation(() => {});
    const { dialog } = await renderDialog();
    await act(async () => [...dialog.querySelectorAll('button')].find(button => button.textContent.includes('Report a problem or send feedback')).click());
    expect(openManualReport).not.toHaveBeenCalled();
    expect(external).not.toHaveBeenCalled();
  });

  it('still opens policy-aware local diagnostics when external reporting is disabled', async () => {
    window.ALLOFLOW_SUPPORT_REPORTING_POLICY = { version: 1, enabled: false };
    const openManualReport = vi.fn();
    window.AlloModules.ErrorReporter = { getSupportReportingPolicy: () => ({ enabled: false, valid: true }), openManualReport };
    const external = vi.spyOn(window, 'open').mockImplementation(() => null);
    const { dialog, close } = await renderDialog();
    await act(async () => [...dialog.querySelectorAll('button')].find(button => button.textContent.includes('Report a problem or send feedback')).click());
    expect(openManualReport).toHaveBeenCalledOnce();
    expect(close).toHaveBeenCalledOnce();
    expect(external).not.toHaveBeenCalled();
  });

  it('retains the explicit public-form fallback when no managed support policy exists', async () => {
    const external = vi.spyOn(window, 'open').mockImplementation(() => null);
    const { dialog } = await renderDialog();
    await act(async () => [...dialog.querySelectorAll('button')].find(button => button.textContent.includes('Report a problem or send feedback')).click());
    // 2026-11-27 (Item 3.4): Google Form fallback removed; adult feedback routes to packets-feedback.html#from-app.
    expect(external).toHaveBeenCalledExactlyOnceWith('packets-feedback.html#from-app', '_blank', 'noopener,noreferrer');
  });
});
