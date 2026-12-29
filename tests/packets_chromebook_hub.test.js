import { describe, it, expect } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const require = createRequire(import.meta.url);
const setup = require('../packets_district_setup.js');
const builder = require('../dev-tools/build_packets_site.cjs');
const zip = require('../packets_zip.js');
const folder = { origin: 'https://school.test/campus/packets/', appBase: 'https://learn.test/app/' };
const hub = { mode: 'self_hosted', endpointUrl: 'https://reports.test/school', pseudonymousOnly: true };
const gas = { mode: 'apps_script', endpointUrl: 'https://script.google.com/macros/s/Demo_Deployment/exec', pseudonymousOnly: true };
const make = (p = hub, extras = {}) => setup.buildChromebookFleetPolicy({ ...folder, districtName: 'Demo & School', progressHub: p, ...extras });
const source = readFileSync('stem_lab/stem_tool_typingpractice.js', 'utf8');
const start = source.indexOf('  function typingHubDestination(');
const end = source.indexOf('  function TypingHubReturn(', start);
const helpers = new Function(source.slice(start, end) + '\nreturn { destination: typingHubDestination, request: typingHubRequest };')();
const destination = (p = hub, extra = {}) => helpers.destination({ location: new URL(make(p).managedBookmarks[1].url), ...extra });
const card = (p, code, token) => 'https://school.test/campus/packets/packets-pathway.html#student=' + code +
  '&hub=' + encodeURIComponent(p.endpointUrl) + '&syncToken=' + encodeURIComponent(token);
const drill = { date: '2026-10-21T17:00:32Z', durationSec: 83, accuracy: 94.4, wpm: 32, metricComparable: true, text: 'PRIVATE-INPUT', name: 'PRIVATE-NAME' };
const id = '1b8dbe52-2456-4639-b53b-e123456789aa';
const mock = 'st_' + 'X'.repeat(32);

describe('Managed Chromebook deployment handoff', () => {
  it('keeps hosted subfolders and puts only a public address in the typing fragment', () => {
    const p = make();
    const list = JSON.parse(p.bookmarksJson);
    expect(list[0]).toEqual({ toplevel_name: 'AlloFlow · Demo & School' });
    expect(list.slice(1).map(v => v.name)).toEqual(['Typing Practice', 'Guided Reading', 'Guided Math', 'AlloPedia K–3', 'Focus & Calm-Down Tools', 'My Reading & Math Progress']);
    expect(list.slice(2).map(v => new URL(v.url).pathname)).toEqual(['packets-pathway.html', 'packets-math-pathway.html',
      'allopedia-k3.html', 'packets-sel.html', 'packets-my-progress.html'].map(f => '/campus/packets/' + f));
    const u = new URL(list[1].url);
    expect(u.origin + u.pathname).toBe(folder.appBase);
    expect(u.searchParams.get('tool')).toBe('typingPractice');
    expect(Object.fromEntries(new URLSearchParams(u.hash.slice(1)))).toEqual({ hub: hub.endpointUrl, hubMode: 'self_hosted' });
    expect(list.slice(2).every(v => !new URL(v.url).hash && !new URL(v.url).search)).toBe(true);
    expect(p.bookmarksJson).not.toMatch(/student=|token|district-console|password|client_id/i);
    expect(p.firewallAllowlist).toEqual(['https://school.test', 'https://learn.test', 'https://reports.test']);
    const sheet = setup.principalSheet(p);
    expect(sheet).toContain('Demo &amp; School');
    expect(sheet).toContain("script-src 'none'");
    expect(sheet).not.toMatch(/<script|<iframe|<input|onload=/i);
    expect(sheet.match(/<li>/g)).toHaveLength(6);
  });
  it('includes the deployment value, principal page and instructions in the actual uncompressed kit', () => {
    const result = setup.buildDistrictConfig({ name: 'Demo & School', progressHubMode: hub.mode, progressHubUrl: hub.endpointUrl });
    const p = make();
    expect(result.ok).toBe(true);
    expect(builder.loadDistrictConfig(JSON.parse(result.serialized)).progressHub).toEqual(hub);
    const kit = setup.buildDistrictItKitZip(result, { chromebook: folder });
    const entries = zip.readZip(Buffer.concat(kit.parts));
    expect(entries.every(f => f.crcOk)).toBe(true);
    const contents = Object.fromEntries(entries.map(f => [f.name, Buffer.from(f.bytes).toString('utf8')]));
    expect(JSON.parse(contents['chrome/ManagedBookmarks.json'])).toEqual(p.managedBookmarks);
    expect(contents['chrome/PRINCIPAL-QUICK-START.html']).toBe(setup.principalSheet(p));
    expect(contents['chrome/ADMIN-SETUP.txt']).toContain('chrome://policy');
    expect(contents['chrome/ADMIN-SETUP.txt']).toContain('https://learn.test');
    expect(entries.map(f => f.name).join(' ')).not.toMatch(/codex|outreach|\.eml|draft|private-recovery/i);
    expect(() => setup.buildDistrictItKitZip(result, { chromebook: { origin: 'http://invalid.test' } })).toThrow();
  });
  it('keeps private credentials, file URLs and unsupported endpoints out of policy and rejects a poisoned config', () => {
    for (const origin of ['http://school.test', 'file:///school', 'https://person:pw@site.test', 'https://site.test/packets.html',
      'https://site.test/#student=Q123', 'https://site.test?auth=abc', 'https://site.test/st_abcdef', 'https://site.test/%73t_x',
      'https://site.test/access_token/private', 'https://site.test/../secret', 'https://site.test/api-key/detail']) {
      expect(make(hub, { origin }).ok, origin).toBe(false);
    }
    for (const p of [{ ...hub, token: mock }, { ...hub, endpointUrl: 'https://reports.test/api/v1/sessions' },
      { ...hub, endpointUrl: gas.endpointUrl }, { ...gas, endpointUrl: 'https://script.google.com/macros/s/abc/dev' },
      { ...gas, endpointUrl: 'https://script.google.com.example.org/macros/s/abc/exec' }, { ...gas, endpointUrl: gas.endpointUrl + '?token=secret' }]) {
      expect(make(p).ok).toBe(false);
      expect(() => builder.loadDistrictConfig({ kind: 'alloflow-district-config/1', version: 1, progressHub: p })).toThrow();
    }
    expect(make(hub, { hostingPath: 'offline' }).ok).toBe(false);
    const local = make(null, { hostingPath: 'offline', appBase: 'https://school.test/app' });
    expect(local.ok).toBe(true);
    expect(local.bookmarksJson).not.toContain('#hub');
    expect(make(gas).firewallAllowlist).toContain('https://script.googleusercontent.com');
  });
  it('requires a matching private learner link, excludes text, and separates apps-script and server transports', () => {
    expect(destination(hub, { __alloOfflineOnly: true })).toBeNull();
    expect(destination(hub, { __alloQrStudentMode: true })).toBeNull();
    const good = card(hub, 'Q123', mock);
    const target = destination();
    for (const bad of ['', good + '&student=Q124', good + '&hub=elsewhere', card(gas, 'Q123', mock),
      card(hub, 'Q123', 'teacher'), card(hub, 'Q1%20x', mock)]) {
      expect(helpers.request(target, bad, drill, id)).toBeNull();
    }
    expect(helpers.request(target, good, { ...drill, isWarmup: true }, id)).toBeNull();
    const post = helpers.request(target, good, drill, id);
    expect(post.url).toBe(hub.endpointUrl + '/api/v1/sessions');
    expect(post.init).toMatchObject({ method: 'POST', credentials: 'omit', redirect: 'error', referrerPolicy: 'no-referrer' });
    expect(post.init.headers.Authorization).toBe('Bearer ' + mock);
    expect(post.init.body).not.toContain(mock);
    expect(post.init.body).not.toContain('PRIVATE');
    expect(JSON.parse(post.init.body).session.typingMetrics).toEqual({ accuracyPct: 94, metricComparable: true, wpm: 32 });
    const sheet = helpers.request(destination(gas), card(gas, 'Q123', mock), { ...drill, metricComparable: false }, id);
    expect(sheet.url).toBe(gas.endpointUrl);
    expect(sheet.init.headers.Authorization).toBeUndefined();
    expect(JSON.parse(sheet.init.body)).toMatchObject({ route: 'sessions', token: mock,
      session: { packet: { measure: 'typing_drill' }, typingMetrics: { wpm: null } } });
    expect(sheet.init.body).not.toMatch(/PRIVATE|32 WPM/);
  });
  it('round-trips a drill through the real in-memory Hub without advancing reading goals', () => {
    const { DistrictHubStore } = require('../district-hub/store.cjs');
    const store = new DistrictHubStore(':memory:');
    try {
      store.importRoster({ schools: [{ id: 'demo', name: 'Example' }], classes: [{ id: 'a', schoolId: 'demo', name: 'A' }],
        students: [{ code: 'Q123', schoolId: 'demo', classId: 'a' }] });
      const privateCard = store.issueStudentSyncToken('Q123');
      const input = helpers.request(destination(), card(hub, 'Q123', privateCard.token), drill, id);
      const body = JSON.parse(input.init.body);
      const receipt = store.upsertSession(body.session);
      expect(receipt).toMatchObject({ ok: true, sessionId: body.session.sessionId });
      store.upsertSession(body.session);
      const detail = store.getStudentDetail('Q123', new Date(drill.date));
      expect(detail.latestTyping).toEqual({ accuracyPct: 94, wpm: 32, durationSec: 83 });
      expect(detail.student.weeklyMinutes).toBe(0);
      expect(detail.recentSessions).toEqual([]);
      expect(detail.sixWeekMinutes).toEqual([0, 0, 0, 0, 0, 0]);
    } finally { store.close(); }
  });
});
