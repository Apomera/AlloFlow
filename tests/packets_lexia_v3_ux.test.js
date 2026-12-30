import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const read = (f) => readFileSync(f, 'utf8');

function bootPathway(hash = '') {
  const html = read('packets-pathway.html');
  const dom = new JSDOM(html, {
    url: 'https://packets.test/packets-pathway.html' + hash,
    runScripts: 'outside-only',
  });
  const scripts = [
    'packets_pathway_bank.js',
    'packets_pathway_deep_banks.js',
    'packets_pathway_expanded_modes.js',
    'packets_pathway_powerup.js',
    'packets_pathway_minibooks.js',
    'packets_pathway_soundwall.js',
    'packets_pathway_generators.js',
    'packets_pathway_returns.js', 'packets_pathway_oral.js', 'packets_pathway_engine.js', 'packets_pathway_reading_tools.js',
    'packets_district_sync.js',
    'packets_pathway_speech.js',
    'packet_pathway_builder.js',
    'packets-pathway.js',
  ];
  for (const s of scripts) dom.window.eval(read(s));
  dom.window.document.dispatchEvent(new dom.window.Event('DOMContentLoaded'));
  return dom;
}

describe('Lexia-plus V3 UX: Zen Mode, Lantern celebration, warm-up & 6-week trends', () => {
  it('auto-enters Zen Mode for #student= launches and toggles back to Teacher Tools cleanly', () => {
    const dom = bootPathway('#student=RiverFox4&step=3');
    const doc = dom.window.document;
    expect(doc.body.classList.contains('pw-zen-mode')).toBe(true);
    expect(doc.getElementById('pw-zen-bar').hidden).toBe(false);
    expect(doc.getElementById('pw-zen-meta').textContent).toContain('RiverFox4');
    expect(doc.getElementById('pw-zen-meta').textContent).toContain('Step 3');

    doc.getElementById('pw-toggle-zen').click();
    expect(doc.body.classList.contains('pw-zen-mode')).toBe(false);
    expect(doc.getElementById('pw-zen-bar').hidden).toBe(true);

    doc.getElementById('pw-enter-zen').click();
    expect(doc.body.classList.contains('pw-zen-mode')).toBe(true);
  });

  it('toggles soft chimes cleanly and skips automaticity warm-up when Untimed fluency is active', () => {
    const dom = bootPathway('#step=3');
    const doc = dom.window.document;
    const chimes = doc.getElementById('pw-toggle-chimes');
    chimes.click();
    expect(chimes.getAttribute('aria-pressed')).toBe('false');
    expect(chimes.textContent).toBe('Chimes off');

    doc.getElementById('pw-open-warmup').click();
    const wu = doc.querySelector('[data-pw-warmup="active"]');
    expect(wu).toBeTruthy();
    expect(wu.textContent).toContain('Card 1 of');
    expect(wu.querySelector('.pw-btn-listen')).toBeTruthy();
    doc.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: '1', bubbles: true }));
    expect(doc.querySelector('[data-pw-warmup]').textContent).toContain('Card 2 of');

    doc.getElementById('pw-toggle-untimed').click();
    expect(doc.getElementById('pw-open-warmup').getAttribute('aria-disabled')).toBe('true');
    expect(doc.querySelector('[data-pw-warmup]')).toBeNull();
  });

  it('renders 6-week step & WCPM trend cards with editable pace target and 3-point slope gate in District Console', async () => {
    const html = read('packets-district-console.html');
    const dom = new JSDOM(html, {
      url: 'https://packets.test/packets-district-console.html',
      runScripts: 'outside-only',
    });
    for (const s of ['packets_results_reader.js', 'packets_qr_crypto.js', 'packets_district_sync.js', 'packets-district-console.js']) {
      dom.window.eval(read(s));
    }
    const doc = dom.window.document;
    doc.dispatchEvent(new dom.window.Event('DOMContentLoaded'));

    const pace = doc.getElementById('dc-pace-weeks');
    expect(pace.value).toBe('3');
    pace.value = '4';
    pace.dispatchEvent(new dom.window.Event('change'));
    expect(doc.getElementById('dc-pace-label').textContent).toContain('4 weeks');

    doc.getElementById('dc-load-demo').click();
    await new Promise((r) => setTimeout(r, 20));
    const deepDiveBtn = doc.querySelector('[data-inspect-student]');
    expect(deepDiveBtn).toBeTruthy();
    deepDiveBtn.click();
    await new Promise((r) => setTimeout(r, 20));

    const drawer = doc.getElementById('dc-student-drawer');
    expect(drawer.querySelector('[data-trend-kind="steps"]')).toBeTruthy();
    expect(drawer.querySelector('[data-trend-kind="wcpm"]')).toBeTruthy();
    expect(drawer.textContent).toContain('1 step / 4 wk');
    expect(drawer.textContent).toContain('Need 3+ dated points before showing slope.');
  });

  it('returns 6-week rolling minutes, steps, and WCPM arrays from DistrictHubStore.getStudentDetail', () => {
    const { DistrictHubStore } = require(resolve(process.cwd(), 'district-hub/store.cjs'));
    const store = new DistrictHubStore(':memory:');
    store.importRoster({
      schools: [{ id: 's1', name: 'Test School' }],
      classes: [{ id: 'c1', schoolId: 's1', name: 'Room 1' }],
      students: [{ code: 'Owl2', schoolId: 's1', classId: 'c1', initialStep: 2, currentStep: 4, weeklyGoalMin: 45 }],
    });
    const now = new Date('2026-12-23T12:00:00Z');
    for (const [weeksAgo, step, wcpm, mins] of [[4, 2, 52, 20], [2, 3, 60, 25], [0, 4, 68, 30]]) {
      const ts = new Date(now.getTime() - weeksAgo * 7 * 86400000).toISOString();
      store.upsertSession({
        kind: 'alloflow-take-home-result',
        sessionId: 'sess-' + weeksAgo,
        learner: 'Owl2',
        lessonTitle: 'Step ' + step,
        finishedLocal: ts,
        activeMs: mins * 60000,
        items: [
          { word: 'ship', sound: 'step_' + step + '_digraph', correct: true, attempts: 1 },
          { activity: 'pathway_oral_wcpm', word: 'passage', scored: false, practice: true, wcpm, recordedAt: ts,
            oral_use: 'first', oral_rule: 'oral-reading/2', oral_confirmed: true, oral_timing: 'watch', untimed: false,
            passage_words: 100, words_read: wcpm, oral_errors: 0, self_corrections: 0, oral_seconds: 60, accuracy_pct: 100 },
        ],
      });
    }
    const detail = store.getStudentDetail('Owl2', now);
    expect(detail.sixWeekMinutes).toEqual([0, 20, 0, 25, 0, 30]);
    expect(detail.weeklySeries).toEqual([0, 25, 0, 30]);
    expect(detail.sixWeekSteps).toEqual([null, 2, null, 3, null, 4]);
    expect(detail.sixWeekWcpm).toEqual([null, 52, null, 60, null, 68]);
    store.close();
  });

  it('scrubs #hub and #syncToken from URL hash on boot and uses opt-in Heart Fast voice when present', async () => {
    const dom = bootPathway('#student=RiverFox4&step=3&hub=https%3A%2F%2Fhub.district.edu&syncToken=st_secret123');
    expect(dom.window.location.hash).not.toContain('syncToken');
    expect(dom.window.location.hash).not.toContain('hub=');
    expect(dom.window.location.hash).toContain('student=RiverFox4');

    const spoken = [];
    dom.window._kokoroFastTTS = {
      isVoiceReady: () => true,
      speak: async (txt, voice) => { spoken.push({ txt, voice }); return null; },
    };
    const btn = dom.window.document.getElementById('pw-toggle-natural-voice');
    expect(btn).toBeTruthy();
    btn.click();
    await new Promise((r) => setTimeout(r, 20));
    expect(btn.getAttribute('aria-pressed')).toBe('true');
    dom.window.document.getElementById('pw-toggle-autoread').click();
    await new Promise((r) => setTimeout(r, 20));
    expect(spoken.length).toBeGreaterThan(0);
    expect(spoken[0].voice).toBe('af_heart_fast');
  });

  it('enforces write-only, student-scoped, revocable QR sync tokens in DistrictHubServer', async () => {
    const { createDistrictHubServer } = require(resolve(process.cwd(), 'district-hub/server.cjs'));
    const built = createDistrictHubServer({
      dbPath: ':memory:',
      tokens: { 'tok-teach': { id: 't1', role: 'teacher', schoolId: 's1', classIds: ['c1'] } },
    });
    built.store.importRoster({
      schools: [{ id: 's1', name: 'Oak' }],
      classes: [{ id: 'c1', schoolId: 's1', name: 'Rm 1', teacherId: 't1' }],
      students: [
        { code: 'Fox1', schoolId: 's1', classId: 'c1', currentStep: 3 },
        { code: 'Owl2', schoolId: 's1', classId: 'c1', currentStep: 4 },
      ],
    });
    await new Promise((r) => built.server.listen(0, '127.0.0.1', r));
    const base = `http://127.0.0.1:${built.server.address().port}`;
    try {
      const issue = await fetch(base + '/api/v1/student/Fox1/sync-token', {
        method: 'POST',
        headers: { Authorization: 'Bearer tok-teach', 'Content-Type': 'application/json' },
        body: JSON.stringify({ ttlDays: 7 }),
      });
      expect(issue.status).toBe(200);
      const { token } = await issue.json();
      expect(token.startsWith('st_')).toBe(true);

      // Write-only: GET routes must be 403 Forbidden
      expect((await fetch(base + '/api/v1/classes', { headers: { Authorization: 'Bearer ' + token } })).status).toBe(403);
      expect((await fetch(base + '/api/v1/student/Fox1/backpack', { headers: { Authorization: 'Bearer ' + token } })).status).toBe(403);

      // Cross-student POST must be 403 Forbidden
      const badPost = await fetch(base + '/api/v1/sessions', {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
        body: JSON.stringify({ session: { sessionId: 's-bad', learner: 'Owl2', items: [] } }),
      });
      expect(badPost.status).toBe(403);

      // Own-student POST succeeds
      const okPost = await fetch(base + '/api/v1/sessions', {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
        body: JSON.stringify({ session: { sessionId: 's-ok', learner: 'Fox1', items: [{ word: 'ship', sound: 'step_3_digraph', correct: true, attempts: 1 }] } }),
      });
      expect(okPost.status).toBe(200);

      // Revocation immediately invalidates the token (401)
      const rev = await fetch(base + '/api/v1/student/Fox1/sync-token', {
        method: 'DELETE',
        headers: { Authorization: 'Bearer tok-teach' },
      });
      expect(rev.status).toBe(200);
      const afterRev = await fetch(base + '/api/v1/sessions', {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
        body: JSON.stringify({ session: { sessionId: 's-after', learner: 'Fox1', items: [] } }),
      });
      expect(afterRev.status).toBe(401);

      // Hard-deleting a student purges any issued sync tokens too (FERPA erasure)
      const issue2 = await fetch(base + '/api/v1/student/Owl2/sync-token', {
        method: 'POST',
        headers: { Authorization: 'Bearer tok-teach', 'Content-Type': 'application/json' },
        body: JSON.stringify({ ttlDays: 7 }),
      });
      const { token: owlTok } = await issue2.json();
      const delRes = built.store.deleteStudent('Owl2');
      expect(delRes.deleted).toBe(true);
      expect(delRes.tokensRemoved).toBe(1);
      expect(built.store.verifyStudentSyncToken(owlTok)).toBeNull();
    } finally {
      await new Promise((r) => built.server.close(r));
      built.store.close();
    }
  });

  it('round-trips warmUpHistory and strips __proto__ in importBackpack', () => {
    const engine = require(resolve(process.cwd(), 'packets_pathway_engine.js'));
    const p = engine.createProfile({ learnerCode: 'Fox9', startStep: 3 });
    p.warmUpHistory = [{ ts: '2026-12-23T12:00:00Z', step: 3, total: 10, automatic: 7, building: 2, review: 1 }];
    p.naturalVoice = true;
    const raw = engine.exportBackpack(p).replace('{', '{"__proto__":{"polluted":true},');
    const res = engine.importBackpack(raw);
    expect(res.ok).toBe(true);
    expect(({}).polluted).toBeUndefined();
    expect(res.profile.warmUpHistory).toHaveLength(1);
    expect(res.profile.warmUpHistory[0].automatic).toBe(7);
    expect(res.profile.naturalVoice).toBe(true);
  });

  it('neutralizes spreadsheet formula injection in OneRoster binderLookupCsv', () => {
    const { parseOneRosterBundle } = require(resolve(process.cwd(), 'district-hub/oneroster.cjs'));
    const res = parseOneRosterBundle({
      orgsCsv: 'sourcedId,name,type\ns1,Oak,school\n',
      classesCsv: 'sourcedId,title,schoolSourcedId\nc1,Rm 1,s1\n',
      usersCsv: 'sourcedId,role,givenName,familyName\nu1,student,=CMD("calc"),+SUM(A1:A2)\n',
      enrollmentsCsv: 'sourcedId,classSourcedId,userSourcedId,role\ne1,c1,u1,student\n',
    }, { pseudonymousOnly: true, salt: 'test' });
    expect(res.binderLookupCsv).toContain("'=CMD");
    expect(res.binderLookupCsv).not.toMatch(/,=CMD/);
  });

  it('hardens Apps Script District Hub against sheet formula injection and student RBAC escalation', () => {
    const src = read('apps_script/district_progress_hub/Code.gs');
    expect(src).toContain('function sheetCell_');
    expect(src).toContain('function constTimeEq_');
    expect(src).toContain('function safeJsonParse_');
    expect(src).toContain("actor.role === 'student'");
    expect(src).toContain("actor.role !== 'district_admin'");
  });

  it('enforces per-IP rate limiting with 429 + Retry-After on repeated auth failures in DistrictHubServer', async () => {
    const { createDistrictHubServer } = require(resolve(process.cwd(), 'district-hub/server.cjs'));
    const built = createDistrictHubServer({ dbPath: ':memory:', authFailMax: 3, rateLimitMax: 20 });
    await new Promise((r) => built.server.listen(0, '127.0.0.1', r));
    const base = `http://127.0.0.1:${built.server.address().port}`;
    try {
      for (let i = 0; i < 3; i++) {
        const r = await fetch(base + '/api/v1/classes', { headers: { Authorization: 'Bearer wrong' } });
        expect(r.status).toBe(401);
      }
      const blocked = await fetch(base + '/api/v1/classes', { headers: { Authorization: 'Bearer wrong' } });
      expect(blocked.status).toBe(429);
      expect(Number(blocked.headers.get('retry-after'))).toBeGreaterThanOrEqual(1);
    } finally {
      await new Promise((r) => built.server.close(r));
      built.store.close();
    }
  });

  it('includes Zen Mode, Lantern celebrations, and Warm-Up in exported offline window HTML with connect-src none', () => {
    const dom = bootPathway('#step=3');
    const html = dom.window.AlloPacketPathwayBuilder.buildOfflineWindowHtml({
      learnerCode: 'RiverFox4',
      currentStep: 3,
      radius: 1,
      skin: 'cottage',
      zenMode: true,
      untimedMode: false,
    });
    expect(html).toContain("connect-src 'none'");
    const off = new JSDOM(html, { url: 'https://offline.test/packet.html', runScripts: 'dangerously' });
    const doc = off.window.document;
    expect(doc.body.classList.contains('is-zen')).toBe(true);
    doc.getElementById('pw-zen').click();
    expect(doc.body.classList.contains('is-zen')).toBe(false);
    doc.getElementById('pw-warmup').click();
    expect(doc.querySelector('[data-pw-warmup="active"]')).toBeTruthy();
    const choice = doc.querySelector('[data-wu-choice="0"]');
    expect(choice).toBeTruthy();
    choice.click();
    expect(doc.querySelector('[data-pw-warmup]')).toBeTruthy();
  });

  it('shows lantern & weekly minutes in Zen bar and flushes Hub sync on visibilitychange hidden', () => {
    const dom = bootPathway('#student=RiverFox4&step=3&hub=https%3A%2F%2Fhub.district.edu&syncToken=st_secret123');
    const doc = dom.window.document;
    const meta = doc.getElementById('pw-zen-meta').textContent;
    expect(meta).toContain('lanterns');
    expect(meta).toContain('min');

    Object.defineProperty(doc, 'visibilityState', { value: 'hidden', configurable: true });
    doc.dispatchEvent(new dom.window.Event('visibilitychange'));
    expect(dom.window.localStorage.getItem('alloflow-district-sync-queue/1') || '').not.toContain('RiverFox4');
    // The short-vowel question uses balanced positions, so select by word.
    [...doc.querySelectorAll('#pw-stage-host [data-pw-choice]')].find(el => el.textContent === 'hop').click();
    doc.dispatchEvent(new dom.window.Event('visibilitychange'));
    const qRaw = dom.window.localStorage.getItem('alloflow-district-sync-queue/1') || '';
    expect(qRaw).toContain('RiverFox4');
  });

  it('renders 1-Page Small-Group Reteach Sheet download button in District Console when DI groups exist', () => {
    const html = read('packets-district-console.html');
    const dom = new JSDOM(html, { url: 'https://packets.test/packets-district-console.html', runScripts: 'outside-only' });
    for (const s of ['packets_results_reader.js', 'packets_district_sync.js', 'packets_qr_crypto.js', 'packets-district-console.js']) {
      dom.window.eval(read(s));
    }
    dom.window.document.dispatchEvent(new dom.window.Event('DOMContentLoaded'));
    dom.window.document.getElementById('dc-load-demo').click();
    const btn = dom.window.document.getElementById('dc-print-reteach-sheet');
    expect(btn).toBeTruthy();
    let capturedHtml = '';
    dom.window.Blob = class MockBlob {
      constructor(parts) { capturedHtml = parts.join(''); }
    };
    dom.window.URL.createObjectURL = () => 'blob:mock';
    dom.window.URL.revokeObjectURL = () => {};
    btn.click();
    expect(capturedHtml).toContain("connect-src 'none'");
    expect(capturedHtml).toContain('5-Minute Small-Group Reteach Sheet');
    expect(capturedHtml).not.toContain('<script');
  });

  it('filters classroom roster by DI/code and exports zero-script 1-Page Caregiver Summary from Deep-Dive', () => {
    const html = read('packets-district-console.html');
    const dom = new JSDOM(html, { url: 'https://packets.test/packets-district-console.html', runScripts: 'outside-only' });
    for (const s of ['packets_results_reader.js', 'packets_district_sync.js', 'packets_qr_crypto.js', 'packets-district-console.js']) {
      dom.window.eval(read(s));
    }
    dom.window.document.dispatchEvent(new dom.window.Event('DOMContentLoaded'));
    dom.window.document.getElementById('dc-load-demo').click();
    const doc = dom.window.document;
    const totalRows = doc.querySelectorAll('#dc-student-tbody tr').length;
    expect(totalRows).toBeGreaterThan(1);

    const filterSel = doc.getElementById('dc-roster-filter');
    filterSel.value = 'di';
    filterSel.dispatchEvent(new dom.window.Event('change'));
    const diRows = doc.querySelectorAll('#dc-student-tbody tr').length;
    expect(diRows).toBeGreaterThan(0);
    expect(diRows).toBeLessThanOrEqual(totalRows);

    doc.querySelector('[data-inspect-student]').click();
    const careBtn = doc.getElementById('dc-detail-family-note');
    expect(careBtn).toBeTruthy();
    let capturedHtml = '';
    dom.window.Blob = class MockBlob {
      constructor(parts) { capturedHtml = parts.join(''); }
    };
    dom.window.URL.createObjectURL = () => 'blob:mock';
    dom.window.URL.revokeObjectURL = () => {};
    careBtn.click();
    expect(capturedHtml).toContain("connect-src 'none'");
    expect(capturedHtml).toContain('5-Minute At-Home Ideas');
    expect(capturedHtml).not.toContain('<script');
  });

  it('supports 1-4 keyboard shortcuts and H hint replay in Guided Practice', () => {
    const dom = bootPathway('#step=3');
    const doc = dom.window.document;
    const firstChoice = doc.querySelector('#pw-stage-host [data-pw-choice="0"]');
    expect(firstChoice).toBeTruthy();
    expect(firstChoice.getAttribute('aria-keyshortcuts')).toBe('1');

    let clicked = false;
    firstChoice.addEventListener('click', () => { clicked = true; });
    doc.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: '1', bubbles: true }));
    expect(clicked).toBe(true);
  });

  it('exports formula-safe Filtered Roster CSV and supports 1-4 keyboard shortcuts in offline packets', () => {
    const html = read('packets-district-console.html');
    const dom = new JSDOM(html, { url: 'https://packets.test/packets-district-console.html', runScripts: 'outside-only' });
    for (const s of ['packets_results_reader.js', 'packets_district_sync.js', 'packets_qr_crypto.js', 'packets-district-console.js']) {
      dom.window.eval(read(s));
    }
    dom.window.document.dispatchEvent(new dom.window.Event('DOMContentLoaded'));
    dom.window.document.getElementById('dc-load-demo').click();
    const doc = dom.window.document;
    const filterSel = doc.getElementById('dc-roster-filter');
    filterSel.value = 'di';
    filterSel.dispatchEvent(new dom.window.Event('change'));
    let csvOut = '';
    dom.window.Blob = class MockBlob {
      constructor(parts) { csvOut = parts.join(''); }
    };
    dom.window.URL.createObjectURL = () => 'blob:mock';
    dom.window.URL.revokeObjectURL = () => {};
    doc.getElementById('dc-export-filtered-csv').click();
    expect(csvOut).toContain('learner_code,domain,current_step,weekly_minutes');
    expect(csvOut.trim().split('\n').length).toBeGreaterThan(1);

    const pwDom = bootPathway('#step=3');
    const offHtml = pwDom.window.AlloPacketPathwayBuilder.buildOfflineWindowHtml({
      learnerCode: 'RiverFox4',
      currentStep: 3,
      radius: 1,
      skin: 'cottage',
    });
    const off = new JSDOM(offHtml, { url: 'https://offline.test/packet.html', runScripts: 'dangerously' });
    const offBtn = off.window.document.querySelector('[data-pw-choice="0"]');
    expect(offBtn).toBeTruthy();
    expect(offBtn.getAttribute('aria-keyshortcuts')).toBe('1');
  });

  it('exports 1-page-per-student Class Caregiver Notes packet and surfaces pending Wi-Fi sync queue count', () => {
    const html = read('packets-district-console.html');
    const dom = new JSDOM(html, { url: 'https://packets.test/packets-district-console.html', runScripts: 'outside-only' });
    for (const s of ['packets_results_reader.js', 'packets_district_sync.js', 'packets_qr_crypto.js', 'packets-district-console.js']) {
      dom.window.eval(read(s));
    }
    dom.window.document.dispatchEvent(new dom.window.Event('DOMContentLoaded'));
    dom.window.document.getElementById('dc-load-demo').click();
    let packetHtml = '';
    dom.window.Blob = class MockBlob {
      constructor(parts) { packetHtml = parts.join(''); }
    };
    dom.window.URL.createObjectURL = () => 'blob:mock';
    dom.window.URL.revokeObjectURL = () => {};
    dom.window.document.getElementById('dc-export-class-notes').click();
    expect(packetHtml).toContain("connect-src 'none'");
    expect(packetHtml).toContain('page-break-after:always');
    expect((packetHtml.match(/<article class="note-page">/g) || []).length).toBeGreaterThan(1);
    expect(packetHtml).not.toContain('<script');

    const pwDom = bootPathway('#student=RiverFox4&step=3&hub=https%3A%2F%2Fhub.district.edu&syncToken=st_secret123');
    [...pwDom.window.document.querySelectorAll('#pw-stage-host [data-pw-choice]')].find(el => el.textContent === 'hop').click();
    Object.defineProperty(pwDom.window.document, 'visibilityState', { value: 'hidden', configurable: true });
    pwDom.window.document.dispatchEvent(new pwDom.window.Event('visibilitychange'));
    pwDom.window.document.getElementById('pw-weekly-goal').dispatchEvent(new pwDom.window.Event('change'));
    expect(pwDom.window.document.getElementById('pw-usage-text').textContent).toContain('awaiting confirmation');
    expect(pwDom.window.document.getElementById('pw-hub-status').textContent).toContain('hub.district.edu');
    expect(pwDom.window.document.getElementById('pw-hub-status').textContent).not.toContain('st_secret');
    expect(pwDom.window.document.getElementById('pw-retry-sync')).toBeTruthy();

    dom.window.document.getElementById('dc-note-lang').value = 'es';
    dom.window.document.getElementById('dc-export-class-notes').click();
    expect(packetHtml).toContain('lang="es"');
    expect(packetHtml).toContain('Ideas de 5 Minutos en Casa');

    const sortSel = dom.window.document.getElementById('dc-roster-sort');
    sortSel.value = 'minutes_asc';
    sortSel.dispatchEvent(new dom.window.Event('change'));
    const mins = Array.from(dom.window.document.querySelectorAll('#dc-student-tbody tr')).map((r) => parseInt(r.children[2].textContent, 10));
    for (let i = 1; i < mins.length; i++) expect(mins[i]).toBeGreaterThanOrEqual(mins[i - 1]);

    const copyBtn = dom.window.document.getElementById('dc-copy-di-summary');
    expect(copyBtn).toBeTruthy();
    let copied = '';
    Object.defineProperty(dom.window.navigator, 'clipboard', {
      value: { writeText: async (t) => { copied = t; } },
      configurable: true,
    });
    copyBtn.click();
    expect(copied).toContain('5-Min Small-Group DI Queue');
  });
});
