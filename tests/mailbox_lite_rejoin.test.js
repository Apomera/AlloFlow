import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createRequire } from 'node:module';
import { sliceBetween } from './helpers/anchored_slice.js';

const require = createRequire(import.meta.url);
const React = require(resolve('desktop/web-app/node_modules/react'));
const { createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client'));
const act = React.act || require(resolve('desktop/web-app/node_modules/react-dom/test-utils')).act;
const file = 'AlloFlowANTI.txt';
const host = readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
const section = (a, b) => sliceBetween(host, a, b, { file });
const jsx = text => require('@babel/core').transformSync(text, {
  plugins: ['@babel/plugin-transform-react-jsx'], configFile: false, babelrc: false
}).code;
const u = 'https://script.google.com/macros/s/TEST_ROOM/exec', c = 'AB123';
const k = 'L1.' + 'c3'.repeat(32);
const link = (data = {}, fragment = k) =>
  'https://school.example/app/?allo_mb=' + Buffer.from(JSON.stringify({ u, c, lite: 1, ...data })).toString('base64url') +
  (fragment ? '#allo_mb=' + fragment : '');
const page = { location: new URL(link({}, '')) };
const helpers = new Function('window',
  section('function _alloBase64UrlDecode(', 'const ALLO_QR_PACK_PARAM') +
  section('function _alloCleanMailboxUrl(', '\n}') + '\n}' +
  section('function _alloReadMailboxEntryParam(', 'function _alloScrubLiteRoomKeyFromHash(') +
  '\nreturn { target: _alloLiteRejoinTarget, match: _alloMatchLiteLink, entry: _alloReadMailboxEntryParam };'
)(page);
const Rejoin = new Function('React', '_alloMatchLiteLink',
  jsx(section('function MailboxLiteRejoin(', 'function AppStyles(')) + '\nreturn MailboxLiteRejoin;'
)(React, helpers.match);

let root, container;
beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  page.location = new URL(link({}, ''));
});
afterEach(() => {
  if (root) act(() => root.unmount());
  root = null;
  container?.remove();
  vi.unstubAllGlobals();
});

describe('Mailbox Lite returning student', () => {
  it('keeps the learner destination on refresh without treating the scrubbed URL as a join link', () => {
    expect(helpers.entry('allo_mb')).toBeNull();
    expect(helpers.target()).toEqual({ u, c });
    page.location = new URL(link({ k }, ''));
    expect(helpers.target()).toEqual({ u, c });
    expect(helpers.entry('allo_mb')).toBeNull();
    page.location = new URL(link());
    expect(helpers.target()).toBeNull();
    expect(helpers.entry('allo_mb').k).toBe(k);
    page.location = new URL(link({ lite: 0, k: 'full' }, ''));
    expect(helpers.target()).toBeNull();
    page.location = new URL('https://school.example/');
    expect(helpers.target()).toBeNull();
  });
  it.each([
    ['different class', link({ c: 'OTHER' })],
    ['different mailbox', link({ u: u.replace('TEST_ROOM', 'OTHER_ROOM') })],
    ['incomplete link', link({}, '')],
    ['plain mailbox', link({ lite: 0, k: 'full' })],
    ['plain code', c]
  ])('does not resume with a %s', (_, pasted) => {
    expect(helpers.match(helpers.target(), pasted)).toBeNull();
  });
  it('lets a learner retry without retaining or displaying the pasted link', () => {
    const onRejoin = vi.fn();
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    act(() => root.render(React.createElement(Rejoin, { target: helpers.target(), t: key => key, onRejoin })));
    const input = container.querySelector('input');
    const send = value => {
      input.value = value;
      act(() => container.querySelector('button[type=submit]').click());
      expect(input.value).toBe('');
      expect(container.innerHTML).not.toContain(k);
    };
    expect(input.labels[0].textContent).toBe('Class link');
    send(link({ c: 'OTHER' }));
    expect(onRejoin).not.toHaveBeenCalled();
    expect(container.querySelector('[role=alert]')).toBeTruthy();
    expect(document.activeElement).toBe(input);
    send(' ' + link({ extra: 'unrelated' }) + ' ');
    expect(onRejoin).toHaveBeenCalledOnce();
    expect(onRejoin).toHaveBeenCalledWith({ u, c, k, lite: 1 });
  });
});

describe('student verification before opening a Mailbox bridge', () => {
  const flight = section('async function _alloMailboxCallNow(', 'async function _alloMailboxFetch(');
  const request = { a: 'dget', c, pt: 'lp1_fixture', uid: 'student', ps: [{ p: 's' }] };
  function setup(bridge) {
    const fetch = vi.fn(async () => ({ ok: true }));
    const exchange = vi.fn((url, payload, scope, send, current) => current() && send(payload));
    const call = new Function('_alloMbBridgeState', '_alloLiteExchange', '_alloMailboxFetch',
      flight + '\nreturn _alloMailboxCallNow;')(bridge, exchange, fetch);
    return { call, exchange, fetch };
  }
  it('passes the in-memory Lite context to the first returning-participant read only', async () => {
    const { call, exchange, fetch } = setup(null);
    const probe = { url: u, code: c, secret: k, current: () => true };
    await call(u, request, null, probe);
    expect(exchange.mock.calls[0][2]).toBe(probe);
    expect(fetch).toHaveBeenCalledWith(u, request, null);
    expect(JSON.stringify(fetch.mock.calls)).not.toContain(k);
    await call(u, { a: 'hello' });
    expect(exchange.mock.calls[1][2]).toBeNull();
  });
  it('drops a superseded retry without sending or displacing the next class', async () => {
    const probe = { url: u, code: c, secret: k, current: () => true };
    for (const bridge of [null, { code: 'OTHER' }]) {
      const { call, fetch } = setup(bridge);
      await expect(call(u, request, null, { ...probe, current: () => !!bridge })).rejects.toThrow(/session changed/);
      await expect(call(u, { ...request, a: 'send' }, null, probe)).rejects.toThrow(/session changed/);
      expect(fetch).not.toHaveBeenCalled();
    }
  });
});
