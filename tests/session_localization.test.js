import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { sliceBetween } from './helpers/anchored_slice.js';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { deliveredUI } from './helpers/delivered_ui.js';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const modules = resolve('desktop/web-app/node_modules');
const React = require(resolve(modules, 'react'));
const { createRoot } = require(resolve(modules, 'react-dom/client'));
const act = React.act || require(resolve(modules, 'react-dom/test-utils')).act;
const fr = deliveredUI('french');
const ar = deliveredUI('arabic');
const ja = deliveredUI('japanese');
const mailboxJoinUrl = 'https://example.invalid/class#private-invitation';
let SessionModal, EndSessionPreview, root, host;
const render = async ui => act(async () => { root.render(ui); });
const click = async button => act(async () => { button.click(); });
const session = props => React.createElement(SessionModal, {
  activeSessionCode: 'AB12C', activeSessionAppId: 'test-device', sessionData: { mode: 'sync' },
  copyToClipboard: vi.fn(), handleSetShowSessionModalToFalse: vi.fn(), t: fr.t, ...props
});
const buttonWith = value => [...host.querySelectorAll('button')].find(b => b.textContent.includes(value));
const setLanguage = (lang, dir) => {
  document.documentElement.lang = lang;
  document.documentElement.dir = dir;
};

beforeAll(() => {
  global.React = window.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  loadAlloModule('view_session_modal_module.js');
  loadAlloModule('view_end_session_preview_module.js');
  SessionModal = window.AlloModules.SessionModal.SessionModal;
  EndSessionPreview = window.AlloModules.EndSessionPreview.EndSessionPreview;
});

beforeEach(() => {
  setLanguage('fr', 'ltr');
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
  window.__alloFocusTrapStack = [];
  window.__alloBuildShareUrl = ({ allo_join }) => 'https://example.invalid/?allo_join=' + allo_join;
  window.__alloMakeQrSvg = vi.fn(async () => '<svg><path d="M0 0H10V10Z"/></svg>');
});

afterEach(async () => {
  await act(async () => { root.unmount(); });
  host.remove();
  vi.restoreAllMocks();
  setLanguage('en', 'ltr');
  for (const name of ['__alloT', '_isCanvasEnv', '__alloMakeQrSvg', '__alloBuildShareUrl',
    '__alloAiSecretsLocked', 'sanitizeSvgGraph']) delete window[name];
});

describe('localized classroom invitations', () => {
  it('offers only a real, current QR for copying to a poster and never announces a failed one as ready', async () => {
    const pending = [];
    window.__alloMakeQrSvg = vi.fn((url, label) => new Promise((resolve, reject) => {
      pending.push({ url, label, resolve, reject });
    }));
    const print = () => buttonWith(fr.t('share_collect.print_qr'));
    const ready = fr.t('session_modal.ui.ready_to_scan_the_link_stops', {
      v1: fr.t('session_modal.generation_off')
    });
    await render(session({}));
    expect(host.textContent).toContain(fr.t('session_modal.qr_loading'));
    expect(host.textContent).not.toContain(ready);
    expect(print().disabled).toBe(true);
    expect(pending[0].url).toContain('AB12C');
    expect(pending[0].label).toBe(fr.t('session_modal.ui.alloflow_student_join_qr'));
    await render(session({ activeSessionCode: 'DE34F' }));
    await act(async () => { pending[0].resolve('<svg><title>old</title></svg>'); });
    expect(host.querySelector('[data-allo-qr-preserve] svg')).toBeNull();
    expect(print().disabled).toBe(true);
    await act(async () => { pending[1].reject(new Error('test encoder failure')); });
    expect(host.textContent).toContain(fr.t('project_settings.ui.qr_unavailable'));
    expect(host.textContent).not.toContain(ready);
    expect(host.querySelector('[data-session-copy="join"]')).toBeTruthy();
    await render(session({ activeSessionCode: 'XY56Z', connectedStudentCount: 2 }));
    await act(async () => { pending[2].resolve('<svg><title>current</title></svg>'); });
    expect(host.textContent).toContain(ready);
    expect(host.textContent).toContain(fr.t('live_dock.session_count', { count: 2 }));
    expect(print().disabled).toBe(false);
    expect(host.querySelector('[data-allo-qr-preserve] [role="img"]').getAttribute('aria-label')).toBe(pending[2].label);
    await render(session({ activeSessionCode: 'XY56Z', connectedStudentCount: 1, t: key => fr.t(key) }));
    expect(pending).toHaveLength(3);
    expect(host.textContent).toContain(fr.t('live_dock.session_count', { count: 1 }));
  });

  it('switches the QR description with the language without changing the invitation or resetting projection', async () => {
    const screen = { isMailboxSession: true, mailboxJoinUrl, connectedStudentCount: 3, studentAiPolicy: 'student-byok' };
    await render(session(screen));
    await click(host.querySelector('[aria-pressed="false"]'));
    expect(host.textContent).toContain(fr.t('mailbox.personal_optional'));
    setLanguage('ar', 'rtl');
    window.__alloAiSecretsLocked = true;
    await render(session({ ...screen, t: ar.t }));
    expect(window.__alloMakeQrSvg.mock.calls).toEqual([fr, ar].map(({ t }) =>
      [mailboxJoinUrl, t('session_modal.ui.alloflow_student_join_qr')]));
    expect(host.textContent).toContain(ar.t('session_modal.ui.ready_to_scan_this_qr_uses',
      { v1: ar.t('mailbox.ai_tools_off') }));
    expect(host.querySelector('[data-session-projection-count]').textContent)
      .toContain(ar.t('session.projection_many_joined', { count: (3).toLocaleString('ar') }));
    expect(host.querySelector('input[dir="ltr"]').value).toBe(mailboxJoinUrl);
    expect(host.textContent).not.toContain(fr.t('mailbox.personal_optional'));
  });

  it('uses the full localized Canvas guidance and preserves method placement in non-English word order', async () => {
    window._isCanvasEnv = true;
    const t = key => key === 'session_modal.use_direct' ? '{method} — 用例' : ja.t(key);
    await render(session({ t }));
    expect(window.__alloMakeQrSvg).not.toHaveBeenCalled();
    expect(host.textContent).toContain(ja.t('session.guide.canvas'));
    expect(host.textContent).toContain(ja.t('live_share.title') + ' — 用例');
    expect(host.textContent).toContain(ja.t('session_modal.use_mailbox',
      { method: ja.t('session_modal.ui.class_mailbox_qr_session') }));
    expect(host.querySelector('[data-session-connection-help]').textContent).toContain(ja.t('session.guide.mailbox'));
    expect(host.textContent).not.toMatch(/\{method\}|end this session and|No student accounts/);
    await render(session({ t: key => key === 'session_modal.use_direct' ? 'Text without method' : key }));
    expect(host.textContent).toContain('End this session and open Live Class Share');
  });

  it('escapes translated poster text, preserves RTL and prints a scannable code without exposing the link as text', async () => {
    setLanguage('ar', 'rtl');
    const heading = 'الحصة <em>تعليم</em> & "جلسة"';
    const t = key => key === 'mailbox.print_live' ? heading : ar.t(key);
    const source = readFileSync('desktop/web-app/src/AlloFlowANTI.txt', 'utf8');
    const policy = sliceBetween(source, 'const _alloStaticSvgPolicy =', 'const _ALLO_UNSAFE_TAGS =', { file: 'desktop/web-app/src/AlloFlowANTI.txt' });
    window.sanitizeSvgGraph = new Function(policy + '\nreturn sanitizeSvgGraph;')();
    const qrcode = require('../qrcode.js');
    window.__alloMakeQrSvg = vi.fn(async (url, title) => {
      const qr = qrcode(0, 'M');
      qr.addData(url);
      qr.make();
      return qr.createSvgTag({ cellSize: 5, margin: 20, scalable: true, title });
    });
    const poster = { opener: {}, document: { open: vi.fn(), write: vi.fn(), close: vi.fn() }, focus: vi.fn(), print: vi.fn() };
    vi.spyOn(window, 'open').mockReturnValue(poster);
    await render(session({ t, isMailboxSession: true, mailboxJoinUrl }));
    const qr = host.querySelector('[data-allo-qr-preserve] path');
    expect(qr).toBeTruthy();
    await click(buttonWith(ar.t('share_collect.print_qr')));
    const markup = poster.document.write.mock.calls[0][0];
    const html = new DOMParser().parseFromString(markup, 'text/html');
    expect(html.documentElement.lang).toBe('ar');
    expect(html.documentElement.dir).toBe('rtl');
    expect(html.querySelector('h1').textContent).toBe(heading);
    expect(html.querySelector('em, script, a, form, iframe, object')).toBeNull();
    expect(html.querySelector('meta[http-equiv="Content-Security-Policy"]').content).toContain("default-src 'none'");
    expect(html.querySelector('.code').dir).toBe('ltr');
    expect(html.querySelector('.code').textContent).toBe('AB12C');
    expect(html.querySelector('.qr path').getAttribute('d')).toBe(qr.getAttribute('d'));
    expect(html.querySelector('.qr').getAttribute('aria-label')).toBe(ar.t('session_modal.ui.alloflow_student_join_qr'));
    expect(html.body.textContent).toContain(ar.t('session_modal.ui.class_mailbox_qr_join'));
    expect(html.body.textContent).toContain(ar.t('session_modal.poster_code'));
    expect(html.body.textContent).toContain(ar.t('session_modal.poster_invite'));
    expect(markup).not.toContain('private-invitation');
    expect(poster.opener).toBeNull();
  });

  it('uses a translated notification if both the pop-up and embedded print path fail', async () => {
    const notify = vi.fn();
    vi.spyOn(window, 'open').mockReturnValue(null);
    const original = document.createElement.bind(document);
    const url = vi.fn(() => 'blob:local-print-test');
    const oldURL = URL.createObjectURL;
    const revoke = URL.revokeObjectURL;
    const clickDownload = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    try {
      URL.createObjectURL = url;
      URL.revokeObjectURL = vi.fn();
      await render(session({ addToast: notify }));
      vi.spyOn(document, 'createElement').mockImplementation((tag, ...args) => {
        if (tag === 'iframe') throw Error('embedded print blocked');
        return original(tag, ...args);
      });
      await click(buttonWith(fr.t('share_collect.print_qr')));
      expect(url).toHaveBeenCalledOnce();
      expect(clickDownload).toHaveBeenCalledOnce();
      expect(notify).toHaveBeenCalledWith(fr.t('session_modal.poster_downloaded'), 'info');
    } finally {
      if (oldURL) URL.createObjectURL = oldURL;
      else delete URL.createObjectURL;
      if (revoke) URL.revokeObjectURL = revoke;
      else delete URL.revokeObjectURL;
    }
  });
});

describe('session evidence labels', () => {
  const brief = {
    activityCount: 2, submissions: 1, revisions: 0, groups: [], byKind: [], followUpCodenames: ['Test codename'],
    evidenceCohorts: [{
      code: 'absent-catch-up', label: 'Prior label', recommendedAction: 'Prior advice',
      intent: 'support', count: 1, codenames: ['Test codename']
    }],
    nextMoves: [{ code: 'absent-catch-up', label: 'Prior action', count: 1 }]
  };

  it('localizes saved messages by stable codes and keeps unknown content and private fields separate', () => {
    const { localizeSessionInsightBrief: localize } = window.AlloModules.PureHelpers;
    const translate = vi.fn(ja.t);
    const unknown = { code: 'unrecognized', label: 'A saved description' };
    const original = { ...brief, nextMoves: [...brief.nextMoves, unknown] };
    const view = localize(original, translate);
    expect(view.evidenceCohorts[0].label).toBe(ja.t('session_modal.catch_up'));
    expect(view.evidenceCohorts[0].recommendedAction).toBe(ja.t('session_modal.catch_up_help'));
    expect(view.nextMoves[0].label).toBe(ja.t('session_modal.ui.prepare_a_catch_up_resource_for'));
    expect(view.nextMoves[1]).toBe(unknown);
    expect(brief.evidenceCohorts[0].label).toBe('Prior label');
    expect(translate.mock.calls.every(([key, ...args]) => /^session_modal\.[a-z_.]+$/.test(key) && !args.length)).toBe(true);
    for (const lookup of [() => ' ', key => key, () => '{bad}', () => { throw Error('absent'); }]) {
      expect(localize(original, lookup)).toEqual(original);
    }
  });

  it('translates labels, accessible send text and copied next steps while preserving the actual audience', async () => {
    const copy = vi.fn(), send = vi.fn();
    const summary = { participants: {}, absentCodenames: ['Test codename'], unmatchedCodenames: [], insightBrief: brief };
    const preview = { summary, followUpResources: [{ id: 'r', title: 'User $& {cohort}' }], followUpResourceId: 'r' };
    const review = t => React.createElement(EndSessionPreview, {
      preview, note: 'Private note', t, canSaveSummary: true, groupNamesById: {},
      copyToClipboard: copy, getConnectedCount: codes => codes.length, onSendCohort: send,
      onFollowUpResourceChange: vi.fn(), onNoteChange: vi.fn(), onKeepOpen: vi.fn(), onComplete: vi.fn()
    });
    window.__alloT = ja.t;
    await render(review(ar.t));
    expect(host.textContent).toContain(ar.t('session_modal.catch_up'));
    await render(review(fr.t));
    expect(host.textContent).toContain(fr.t('session_modal.catch_up_help'));
    expect(host.textContent).not.toContain(ar.t('session_modal.catch_up'));
    expect(host.textContent).not.toMatch(/Prior (?:label|advice|action)/);
    const sendButton = [...host.querySelectorAll('button[aria-label]')].find(button =>
      button.getAttribute('aria-label').includes(fr.t('session_modal.catch_up')));
    expect(send).not.toHaveBeenCalled();
    await click(sendButton);
    expect(send.mock.calls[0][0]).toBe(brief.evidenceCohorts[0]);
    await click(host.querySelector('[data-end-session-copy-brief]'));
    expect(copy.mock.calls[0][0]).toContain(fr.t('session_modal.ui.prepare_a_catch_up_resource_for'));
    expect(copy.mock.calls[0][0]).not.toMatch(/Test codename|Private note|User \$&/);
    expect(brief.nextMoves[0].label).toBe('Prior action');
  });
});
