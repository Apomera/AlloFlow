import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';
import { deliveredUI, fromPack } from './helpers/delivered_ui.js';

const require = createRequire(import.meta.url);
const React = require(resolve('desktop/web-app/node_modules/react'));
const { createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client'));
const { act } = React;
const fr = deliveredUI('french');
const ja = deliveredUI('japanese');
const ar = deliveredUI('arabic');
const icon = () => null;
const icons = Object.fromEntries('ClipboardList Copy ExternalLink Eye EyeOff FolderDown Maximize Printer Sparkles X'.split(' ').map(key => [key, icon]));
const config = { url: 'https://school.example.invalid/exec', v: 34, admin: 'example-only' };
const pending = { title: 'Example', resourceCount: 2, requiredMailboxVersion: 35 };
let host, root, mailbox, endSession;
const find = selector => host.querySelector(selector);
const button = label => Array.from(host.querySelectorAll('button')).find(el => el.textContent.trim() === label);
const click = el => act(async () => el.click());
const render = (view, props) => act(async () => root.render(React.createElement(view, props)));
const setup = (ui, props = {}) => render(mailbox, {
  ...icons, t: ui.t, mbConfig: config, mbLive: null, mbMode: 'sync', mbNow: Date.now(),
  mbResumable: [], mbRoster: {}, mbHwEvidence: {}, mbUrlInput: '', mbAdminInput: '',
  mailboxScriptState: { status: 'ready' }, ...props
});

beforeAll(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.stubGlobal('React', React);
  window.React = React;
  loadAlloModule('view_share_session_surfaces_module.js');
  loadAlloModule('view_end_session_preview_module.js');
  mailbox = window.AlloModules.ClassMailboxSetupView;
  endSession = window.AlloModules.EndSessionPreview.EndSessionPreview;
});
beforeEach(() => {
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
  window.__alloT = ar.t;
});
afterEach(async () => {
  await act(async () => root.unmount());
  host.remove();
  document.documentElement.removeAttribute('lang');
  for (const key of ['__alloT', '__alloAppLanguage', 'AlloSpeechPlayer']) delete window[key];
  vi.restoreAllMocks();
});
afterAll(() => vi.unstubAllGlobals());

describe('Class Mailbox instructions', () => {
  it('uses the visible connection action in both workflows after a language change', async () => {
    for (const ui of [fr, ja, ar]) {
      for (const share of [null, pending]) {
        const connectMailbox = vi.fn();
        await setup(ui, { pendingMailboxShare: share, connectMailbox, mailboxScriptVersion: 36 });
        const notice = find('[data-mailbox-update-notice]');
        const action = ui.pack.mailbox[share ? 'connect_and_share' : 'connect_self_test'];
        const confirm = notice.querySelector(':scope > button');
        expect(confirm.textContent.trim()).toBe(action);
        expect(notice.querySelector('li:last-child').textContent).toBe(ui.t('mailbox.reconnect_after_update', { action }));
        expect(notice.textContent).toContain(ui.t('mailbox.update_setup_notice', { version: 36 }));
        await click(confirm);
        expect(connectMailbox).toHaveBeenCalledTimes(1);
      }
    }
  });
  it('does not point to a missing button with an older cached translation', async () => {
    const stale = { ...fr.pack.mailbox, reconnect_after_update: 'Cliquez sur « ancienne action ».' };
    await setup({ t: fromPack({ mailbox: stale }) }, { pendingMailboxShare: pending });
    const step = find('[data-mailbox-update-notice] li:last-child').textContent;
    expect(step).toContain(fr.pack.mailbox.connect_and_share);
    expect(step).not.toContain('ancienne action');
  });
  it('keeps the actual editor link and project names where the language places them', async () => {
    // 2026-12-14: 4f44d6326a (2026-12-13) made Mailbox Lite the default choice. The full-mailbox steps
    // with the script.new editor link appear once the teacher chooses the full mailbox.
    const setters = { setMbAdminInput: vi.fn(), setMbUrlInput: vi.fn(), setMbStatus: vi.fn() };
    const choice = (ui, key) => Array.from(host.querySelectorAll('fieldset[data-help-key="class_mailbox_mode_choice"] button'))
      .find(el => el.querySelector('b').textContent === ui.pack.mailbox[key]);
    await setup(ar, { mbConfig: null, ...setters });
    expect(choice(ar, 'lite_option').getAttribute('aria-pressed')).toBe('true');
    expect(choice(ar, 'full_option').getAttribute('aria-pressed')).toBe('false');
    expect(find('a[href="https://script.new"][dir="ltr"]')).toBeNull();
    await click(choice(ar, 'full_option'));
    expect(setters.setMbStatus).toHaveBeenCalledWith('');
    for (const ui of [ar, ja, fr]) {
      await setup(ui, { mbConfig: null, ...setters });
      expect(choice(ui, 'full_option').getAttribute('aria-pressed')).toBe('true');
      const editor = find('a[href="https://script.new"]');
      expect(editor.dir).toBe('ltr');
      expect(editor.closest('li').textContent).toContain(ui.t('mailbox.open_script_editor', { link: 'script.new' }));
      expect(host.textContent).toContain(ui.pack.mailbox.replace_starter);
      expect(host.textContent).toContain('AlloFlow Class Mailbox');
      expect(host.textContent).toContain('setupMailboxOwner');
    }
  });
  it('keeps Lite separate from the full mailbox update and shows the live link on screen', async () => {
    const setShowSessionModal = vi.fn();
    const closeMailboxSetup = vi.fn();
    await setup(fr, {
      mbConfig: { ...config, admin: 'lite1_example' },
      mbLive: { code: 'EXAMPLE', joinUrl: 'https://school.example.invalid/join' },
      setShowSessionModal, closeMailboxSetup
    });
    expect(find('[data-mailbox-update-notice]')).toBeNull();
    await click(button(fr.pack.mailbox.project));
    expect(closeMailboxSetup).toHaveBeenCalledOnce();
    expect(setShowSessionModal).toHaveBeenCalledWith(true);
  });
});

describe('end-of-session summary', () => {
  const preview = {
    summary: {
      participants: { 'Example-Comet': {} }, absentCodenames: ['Example-Moon'], unmatchedCodenames: [],
      organizerActivity: { type: 'Example-{count}-$&', participantCount: 1, statusCounts: { working: 1, failed: 2 } }
    },
    deliverySummary: { assigned: 8, pending: 5, opened: 3, loading: 2, failed: 3 },
    deliveryGuard: true
  };
  it('localizes the delivery breakdown and count without reinterpreting a supplied title', async () => {
    document.documentElement.lang = 'ar-EG';
    await render(endSession, { preview });
    const n = x => x.toLocaleString('ar-EG');
    const labels = ar.pack.end_session;
    expect(host.textContent).toContain(ar.t('end_session.organizer_matches', { count: n(1), type: 'Example-{count}-$&' }));
    expect(host.textContent).toContain(n(1) + ' ' + labels.status_working);
    expect(find('[role="alert"]').textContent).toContain(ar.t('end_session.delivery_summary', {
      opened: n(3), assigned: n(8), pending: n(5),
      loadingText: ' · ' + labels.status_loading + ' ' + n(2),
      failedText: ' · ' + labels.status_failed + ' ' + n(3)
    }));
    expect(host.textContent).not.toMatch(/still loading|reported a load failure/);
  });
  it('reads aggregate counts in the selected language and omits names and notes', async () => {
    document.documentElement.lang = 'ar-EG';
    window.__alloAppLanguage = 'Arabic';
    window.AlloSpeechPlayer = { speak: vi.fn(), stop: vi.fn() };
    await render(endSession, { preview, note: 'Example-Note' });
    const listen = find('[data-end-session-listen]');
    expect(listen.textContent).toBe(ar.t('common.listen'));
    await click(listen);
    expect(window.AlloSpeechPlayer.speak).toHaveBeenCalledOnce();
    const [text, options] = window.AlloSpeechPlayer.speak.mock.calls[0];
    expect(options.language).toBe('Arabic');
    expect(text).toContain(ar.t('end_session.listen_counts', { matched: '١', absent: '١', unmatched: '٠' }));
    expect(text).toContain(ar.pack.end_session.listen_privacy);
    expect(text).not.toContain('Example-');
    expect(listen.textContent).toBe(ar.t('common.stop'));
    await click(listen);
    expect(window.AlloSpeechPlayer.stop).toHaveBeenCalled();
  });
  it('keeps the localized choices for saving and discarding connected to different actions', async () => {
    const onComplete = vi.fn();
    window.__alloT = ja.t;
    await render(endSession, { preview, canSaveSummary: true, onComplete });
    await click(button(ja.pack.end_session.end_without_saving_anyway));
    await click(button(ja.pack.end_session.save_summary_end_anyway));
    expect(onComplete.mock.calls).toEqual([[false, true], [true, true]]);
  });
});
