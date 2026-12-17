// Regression cases for the 2026-12 security audit of the desktop LAN runtime:
//   1. student-written data has its own budget and never blocks teacher writes
//   2. one student keeps only a few live-update streams
//   3. teacher-side LAN routes on the private API need a token once one is set
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import http from 'node:http';
import { startLanHarness } from './helpers/desktop_lan_harness.js';

const CODE = 'AUDIT1';
let lan;

beforeAll(async () => { lan = await startLanHarness({ code: CODE, students: ['A', 'B'] }); });
afterAll(async () => { if (lan) await lan.stop(); });

const teacherPatch = (updates, headers = {}) => fetch(lan.privateUrl + '/api/lan-sessions/' + CODE, {
  method: 'PATCH',
  headers: { 'Content-Type': 'application/json', ...headers },
  body: JSON.stringify({ updates }),
}).then((response) => response.status);

function openStream(baseUrl, headers) {
  return new Promise((resolve, reject) => {
    const req = http.get(baseUrl + '/api/lan-sessions/' + CODE + '/events', { headers }, (res) => {
      const stream = { status: res.statusCode, ended: false, close: () => req.destroy() };
      res.on('data', () => {});
      res.on('end', () => { stream.ended = true; });
      res.on('close', () => { stream.ended = true; });
      resolve(stream);
    });
    req.on('error', reject);
  });
}

describe('student storage budget', () => {
  it('stops one device that keeps joining, and leaves teacher writes working', async () => {
    await lan.seed({ mode: 'sync', roster: {}, lessonPayload: 'x'.repeat(1900 * 1024) });
    const big = { answer: 'y'.repeat(30000) };
    let refused = null;
    let accepted = 0;
    for (let i = 0; i < 40 && !refused; i++) {
      const grant = await lan.auth();
      const first = await lan.patchWithToken(grant.token, { ['quizState.allResponses.' + grant.uid]: big });
      const second = first.status === 200
        ? await lan.patchWithToken(grant.token, { ['quizState.responses.' + grant.uid]: big })
        : first;
      if (second.status === 200) accepted++;
      else refused = second;
    }
    expect(refused && refused.status).toBe(413);
    expect(accepted).toBeGreaterThan(2);
    expect(accepted).toBeLessThan(12);
    expect(await teacherPatch({ teacherNote: 'still writable' })).toBe(200);
    const data = await lan.stored();
    expect(data.teacherNote).toBe('still writable');
    // A classmate on the same address is refused; the teacher can clear entries.
    expect(await teacherPatch({ 'quizState.allResponses': {}, 'quizState.responses': {} })).toBe(200);
    const again = await lan.studentPatch('A', { ['quizState.responses.' + lan.uids.A]: { answer: 1 } });
    expect(again.status).toBe(200);
  });
});

describe('live-update streams', () => {
  it('keeps only the newest few streams per student', async () => {
    const headers = { Authorization: 'Bearer ' + lan.tokens.A };
    const streams = [];
    for (let i = 0; i < 7; i++) streams.push(await openStream(lan.shareUrl, headers));
    await new Promise((resolve) => setTimeout(resolve, 150));
    expect(streams.every((stream) => stream.status === 200)).toBe(true);
    expect(streams.filter((stream) => !stream.ended).length).toBe(4);
    expect(streams.slice(0, 3).every((stream) => stream.ended)).toBe(true);
    const other = await openStream(lan.shareUrl, { Authorization: 'Bearer ' + lan.tokens.B });
    const teacher = await openStream(lan.privateUrl, {});
    expect(other.status).toBe(200);
    expect(teacher.status).toBe(200);
    [...streams, other, teacher].forEach((stream) => stream.close());
  });
});

describe('teacher-side LAN routes on the private API', () => {
  it('need the launch token or the embedded app token once a launch token is set', async () => {
    const launch = 'audit-launch-token-0123456789abcdefghij';
    const embedded = 'audit-embedded-token-0123456789abcdefgh';
    lan.runtime.configurePrivateApiToken(launch);
    lan.runtime.configureEmbeddedAppToken(embedded);
    try {
      const get = (path, headers = {}) => fetch(lan.privateUrl + path, { headers }).then((response) => response.status);
      expect(await get('/api/lan-sessions/' + CODE)).toBe(401);
      expect(await teacherPatch({ teacherNote: 'no token' })).toBe(401);
      expect(await get('/api/lan-docs/asset_audit_1')).toBe(401);
      expect(await get('/api/lan-sessions/' + CODE, { 'X-Allo-Embedded-Token': 'wrong-token-0123456789abcdefghijklmnop' })).toBe(401);
      expect(await get('/api/lan-sessions/' + CODE, { 'X-Allo-Embedded-Token': embedded })).toBe(200);
      expect(await get('/api/lan-sessions/' + CODE, { 'X-Allo-Desktop-Token': launch })).toBe(200);
      expect(await teacherPatch({ teacherNote: 'embedded' }, { 'X-Allo-Embedded-Token': embedded })).toBe(200);
      expect(await get('/api/config', { 'X-Allo-Embedded-Token': embedded })).toBe(401);
      expect(await get('/api/health')).toBe(200);
    } finally {
      lan.runtime.configurePrivateApiToken('');
      lan.runtime.configureEmbeddedAppToken('');
    }
    expect(await fetch(lan.privateUrl + '/api/lan-sessions/' + CODE).then((response) => response.status)).toBe(200);
  });
});
