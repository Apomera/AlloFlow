import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(__dirname, '..');

function loadTypingSync(initialHash = '') {
  const code = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_typingpractice.js'), 'utf8');
  const storageMap = new Map();
  const sessionMap = new Map();
  const makeStorage = (map) => ({
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
  });
  const localStorage = makeStorage(storageMap);
  const sessionStorage = makeStorage(sessionMap);
  const replacedUrls = [];
  const win = {
    localStorage,
    sessionStorage,
    location: { pathname: '/app/', search: '?tool=typingPractice', hash: initialHash },
    history: { replaceState: (_s, _t, u) => replacedUrls.push(u) },
    AlloStemTools: {},
    URL,
    URLSearchParams,
    console,
  };
  const sandbox = {
    window: win,
    self: win,
    globalThis: win,
    document: {
      head: { appendChild: () => {} },
      getElementById: () => null,
      createElement: () => ({ id: '', textContent: '', style: {}, setAttribute: () => {} }),
    },
    localStorage,
    sessionStorage,
    URL,
    URLSearchParams,
    console,
    setTimeout,
    clearTimeout,
  };
  vm.runInNewContext(code, sandbox, { filename: 'stem_tool_typingpractice.js' });
  return { sync: win.AlloTypingPracticeHubSync, win, localStorage, sessionStorage, replacedUrls };
}

describe('Typing Practice AlloTypingPracticeHubSync (District Hub WPM/Accuracy Sync)', () => {
  it('exports AlloTypingPracticeHubSync, stays strictly dormant when unconfigured, and validates hub URLs', async () => {
    const { sync, localStorage } = loadTypingSync();
    expect(sync).toBeTruthy();
    expect(sync.isConfigured()).toBe(false);

    let fetchCalls = 0;
    const res = await sync.enqueueAndFlush(
      { drillId: 'home-row', drillName: 'Home Row', wpm: 28, accuracy: 96, durationSec: 60, errors: 2, charCount: 140, date: '2026-12-27T17:00:00.000Z' },
      { studentName: 'BlueFox', masteryLevel: 3, keyboardLayout: 'qwerty' },
      { id: 'home-row', name: 'Home Row' },
      { fetchFn: async () => { fetchCalls += 1; return { ok: true }; }, storage: localStorage }
    );
    expect(res.reason).toBe('not_configured');
    expect(fetchCalls).toBe(0);

    expect(sync.validateHubUrl('').ok).toBe(false);
    expect(sync.validateHubUrl('http://evil.example.com').ok).toBe(false);
    expect(sync.validateHubUrl('https://script.google.com/macros/s/abc/dev').ok).toBe(false);
    expect(sync.validateHubUrl('https://script.google.com/macros/s/abc/exec')).toMatchObject({ ok: true, isAppsScript: true });
    expect(sync.validateHubUrl('http://localhost:8787')).toMatchObject({ ok: true, isAppsScript: false });
  });

  it('bootstraps from 1-scan QR hash, scrubs history, and posts CORS-safe Apps Script text/plain payload', async () => {
    const { sync, win, localStorage, replacedUrls } = loadTypingSync();
    win.location.hash = '#student=BlueFox&hub=https%3A%2F%2Fscript.google.com%2Fmacros%2Fs%2Fdemo%2Fexec&syncToken=st_demo123&classId=cls_9a';
    const cfg = sync.bootstrapFromEnvironment();
    expect(cfg).toMatchObject({
      mode: 'apps_script',
      token: 'st_demo123',
      studentCode: 'BlueFox',
      classId: 'cls_9a',
    });
    expect(replacedUrls).toContain('/app/?tool=typingPractice');

    const sentReqs = [];
    const out = await sync.enqueueAndFlush(
      {
        drillId: 'home-row',
        drillName: 'Home Row',
        wpm: 34,
        accuracy: 97,
        durationSec: 120,
        errors: 3,
        charCount: 340,
        newMasteryLevel: 4,
        masteryAdvanced: true,
        accommodationsUsed: ['Left Hand Only', 'High Contrast'],
        errorChars: { f: 2, j: 1 },
        date: '2026-12-27T17:15:00.000Z',
      },
      { studentName: 'BlueFox', masteryLevel: 3, keyboardLayout: 'left-hand' },
      { id: 'home-row', name: 'Home Row' },
      {
        storage: localStorage,
        fetchFn: async (url, init) => {
          sentReqs.push({ url, headers: init.headers, body: JSON.parse(init.body) });
          return { ok: true };
        },
      }
    );
    expect(out).toMatchObject({ ok: true, sent: 1, remaining: 0 });
    expect(sentReqs).toHaveLength(1);
    expect(sentReqs[0].headers['Content-Type']).toBe('text/plain;charset=utf-8');
    expect(sentReqs[0].body.route).toBe('sessions');
    expect(sentReqs[0].body.token).toBe('st_demo123');
    expect(sentReqs[0].body.session.domain).toBe('typing');
    expect(sentReqs[0].body.session.typingMetrics).toMatchObject({
      wpm: 34,
      accuracyPct: 97,
      masteryLevel: 4,
      keyboardLayout: 'left-hand',
      accommodationsUsed: ['Left Hand Only', 'High Contrast'],
    });
  });

  it('queues offline on self-hosted transport failure, retries cleanly on flush, and preserves Chromebook bookmark hub address', async () => {
    const { sync, win, localStorage } = loadTypingSync('#hub=https%3A%2F%2Freports.test%2Fschool&hubMode=self_hosted');
    // Managed Chromebook bookmark without token preserves __alloTypingHubAddress for TypingHubReturn
    expect(win.__alloTypingHubAddress).toBe('https://reports.test/school');

    sync.reset();
    sync.configure({
      endpointUrl: 'https://reports.test/school',
      mode: 'self_hosted',
      token: 'st_selfhosted_tok_12345678901234567890',
      studentCode: 'CedarOwl',
    });

    const failed = await sync.enqueueAndFlush(
      { drillId: 'top-row', drillName: 'Top Row', wpm: 31, accuracy: 95, durationSec: 90, date: '2026-12-27T18:00:00.000Z' },
      { studentName: 'CedarOwl', masteryLevel: 2, keyboardLayout: 'qwerty' },
      { id: 'top-row', name: 'Top Row' },
      { storage: localStorage, fetchFn: async () => { throw new Error('offline'); } }
    );
    expect(failed).toMatchObject({ ok: false, sent: 0, remaining: 1 });

    const reqs = [];
    const flushed = await sync.flush({
      storage: localStorage,
      fetchFn: async (url, init) => {
        reqs.push({ url, headers: init.headers, body: JSON.parse(init.body) });
        return { ok: true };
      },
    });
    expect(flushed).toMatchObject({ ok: true, sent: 1, remaining: 0 });
    expect(reqs[0].url).toBe('https://reports.test/school/api/v1/sessions');
    expect(reqs[0].headers.Authorization).toBe('Bearer st_selfhosted_tok_12345678901234567890');
    expect(reqs[0].body.session.typingMetrics).toMatchObject({ wpm: 31, accuracyPct: 95 });
  });

  it('round-trips buildHubSession through staging DistrictHubStore without advancing reading goals', () => {
    const { DistrictHubStore } = require(path.join(ROOT, 'district-hub', 'store.cjs'));
    const store = new DistrictHubStore(':memory:', { districtName: 'PPS', pseudonymousOnly: true });
    try {
      store.importRoster({
        schools: [{ id: 'pps_hs', name: 'Portland High School' }],
        classes: [{ id: 'cls_9a', schoolId: 'pps_hs', name: 'Grade 9A', teacherId: 't_1' }],
        students: [{ code: 'BlueFox', schoolId: 'pps_hs', classId: 'cls_9a', currentStep: 5 }],
      });
      const { sync } = loadTypingSync();
      const tpSess = sync.buildHubSession(
        {
          drillId: 'top-row',
          drillName: 'Top Row',
          wpm: 31,
          accuracy: 95,
          durationSec: 90,
          errors: 4,
          charCount: 230,
          newMasteryLevel: 3,
          date: '2026-12-27T18:10:00.000Z',
        },
        { studentName: 'BlueFox', masteryLevel: 3, keyboardLayout: 'qwerty' },
        { id: 'top-row', name: 'Top Row' }
      );
      const receipt = store.upsertSession(tpSess, { schoolId: 'pps_hs', classId: 'cls_9a' });
      expect(receipt).toMatchObject({ ok: true, sessionId: tpSess.sessionId });
      const detail = store.getStudentDetail('BlueFox', new Date('2026-12-27T18:10:00.000Z'));
      expect(detail.latestTyping).toEqual({ accuracyPct: 95, wpm: 31, durationSec: 90 });
      expect(detail.student.currentStep).toBe(5);
      expect(detail.student.weeklyMinutes).toBe(0);
    } finally {
      store.close();
    }
  });

  it('keeps stem_lab/stem_tool_typingpractice.js synchronized with desktop mirrors', () => {
    const rootBuf = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_typingpractice.js'));
    for (const dir of ['desktop/web-app/public', 'desktop/web-app/build']) {
      const mirrorPath = path.join(ROOT, dir, 'stem_lab', 'stem_tool_typingpractice.js');
      if (dir === 'desktop/web-app/build' && !fs.existsSync(mirrorPath)) continue;
      const mirrorBuf = fs.readFileSync(mirrorPath);
      expect(mirrorBuf.equals(rootBuf), `${dir}/stem_lab/stem_tool_typingpractice.js matches root`).toBe(true);
    }
  });
});
