import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { JSDOM, VirtualConsole } from 'jsdom';

const require = createRequire(import.meta.url);
const cat = require('../packet_cat_builder.js');
const V = require('../packets_verify_core.js');
const R = require('../packets_reopen.js');
const reader = require('../packets_results_reader.js');
const followup = require('../packets_followup.js');
const qr = require('../packets_qr_crypto.js');
const zipMod = require('../packets_zip.js');
const siteBuild = require('../dev-tools/build_packets_site.cjs');
const read = (f) => readFileSync(f, 'utf8');

describe('Adaptive Word Reading Check (CAT) — Pre-Loaded Mixed-Tier Pools + Offline Export', () => {
  it('provides 10 disjoint mixed-tier audio pools (960 distinct recorded words across 8 decoding tiers)', () => {
    const idx = JSON.parse(read('packets_cat_pools/index.json'));
    expect(idx.format).toBe('alloflow-cat-pool-index/1');
    expect(idx.totalPools).toBe(10);
    expect(idx.wordsPerPool).toBe(96);
    expect(idx.totalDistinctWords).toBe(960);
    expect(idx.pools).toHaveLength(10);

    const seenWords = new Set();
    const bannedWords = new Set(['one', 'what', 'from', 'friend', 'school', 'com', 'hong', 'ling']);
    for (const entry of idx.pools) {
      const pool = JSON.parse(read(`packets_cat_pools/${entry.file}`));
      expect(pool.format).toBe('alloflow-cat-pool/1');
      expect(pool.items).toHaveLength(96);
      const tierCounts = {};
      for (const it of pool.items) {
        expect(seenWords.has(it.word), `duplicate word across pools: ${it.word}`).toBe(false);
        expect(bannedWords.has(it.word), `irregular/non-word leak: ${it.word}`).toBe(false);
        seenWords.add(it.word);
        tierCounts[it.tier] = (tierCounts[it.tier] || 0) + 1;
        expect(it.choices).toHaveLength(4);
        expect(it.choices).toContain(it.word);
        expect(new Set(it.choices).size).toBe(4);
        for (const ch of it.choices) {
          expect(bannedWords.has(ch), `banned distractor ${ch} for ${it.word}`).toBe(false);
          if (ch !== it.word) {
            expect(ch === it.word + 's' || it.word === ch + 's', `plural pair ${it.word}/${ch}`).toBe(false);
          }
        }
        expect(it.audio).toMatch(/^data:audio\//);
      }
      for (let t = 1; t <= 8; t++) {
        expect(tierCounts[t], `${entry.file} tier ${t}`).toBe(12);
      }
    }
    expect(seenWords.size).toBe(960);
  });

  it('routes adaptively via 1PL Rasch EAP for high, mid, and developing readers without jumping to frustrating tiers', () => {
    const pool = JSON.parse(read('packets_cat_pools/pool-01.json'));

    const hi = cat.createCatEngine({ pool, startTier: 3, mode: 'student' });
    while (hi.currentItem()) {
      const c = hi.currentItem();
      hi.record({ correct: true, automatic: true, ms: 1100, response: c.item.word });
    }
    const hiSum = hi.summary();
    expect(hiSum.done).toBe(true);
    expect(hiSum.estimatedTier).toBeGreaterThanOrEqual(7);
    expect(hiSum.teachNext).toBeNull();

    const mid = cat.createCatEngine({ pool, startTier: 3, mode: 'student' });
    while (mid.currentItem()) {
      const c = mid.currentItem();
      const ok = c.tier <= 4;
      mid.record({ correct: ok, automatic: ok, ms: 1300, response: ok ? c.item.word : c.choices.find((w) => w !== c.item.word) });
    }
    const midSum = mid.summary();
    expect(midSum.done).toBe(true);
    expect(midSum.estimatedTier).toBeGreaterThanOrEqual(4);
    expect(midSum.estimatedTier).toBeLessThanOrEqual(5);
    expect(midSum.teachNext && midSum.teachNext.tier).toBe(5);

    const lo = cat.createCatEngine({ pool, startTier: 3, mode: 'student' });
    const loTiers = [];
    while (lo.currentItem()) {
      const c = lo.currentItem();
      loTiers.push(c.tier);
      const ok = c.tier <= 1;
      lo.record({ correct: ok, automatic: ok, ms: 1500, response: ok ? c.item.word : c.choices.find((w) => w !== c.item.word) });
    }
    const loSum = lo.summary();
    expect(loSum.done).toBe(true);
    expect(loSum.estimatedTier).toBeLessThanOrEqual(2);
    expect(Math.max(...loTiers)).toBeLessThanOrEqual(3);

    // 4-choice random guessing (25% lucky hits) stays at Tier 1 floor under c=0.25
    const guesser = cat.createCatEngine({ pool, startTier: 3, mode: 'student' });
    const wu = guesser.warmupItem();
    expect(wu && wu.item && wu.item.tier).toBe(1);
    let gi = 0;
    while (guesser.currentItem()) {
      const c = guesser.currentItem();
      expect(c.item.id).not.toBe(wu.item.id);
      const ok = (gi++ % 4) === 0;
      guesser.record({ correct: ok, automatic: false, ms: 3000, response: ok ? c.item.word : c.choices.find((w) => w !== c.item.word) });
    }
    expect(guesser.summary().estimatedTier).toBe(1);
  });

  it('builds a closed verifyPacket offline .html check, reopens via packets_reopen.js, and exports Add-up-results CSV/JSON with follow-up pool rotation', async () => {
    const pool = JSON.parse(read('packets_cat_pools/pool-02.json'));
    const off = cat.buildOfflineHtml({ pool, startTier: 4, mode: 'student' });
    expect(off.filename).toBe('Word-Reading-CAT-pool-02-student.html');
    expect(off.html).toContain("connect-src 'none'");
    expect(off.html).toContain('Runs without AI. No account.');
    expect(off.html).toContain('getTimezoneOffset');
    expect(off.html).toContain('keydown');
    expect(off.html).toContain('alloflow-packet-save');
    expect(off.html).toContain('b-slow-audio');
    expect(off.html).toContain('b-print');
    expect(off.html).toContain('preventScroll:true');
    expect(off.html).toContain('if(!activeAudio)activeAudio=new Audio()');
    expect(off.html).toContain('@media print');

    const rep = V.verifyPacket(off.html);
    expect(rep.result).toBe('closed');
    expect(rep.counts.notExpected).toBe(0);
    expect(rep.counts.look).toBe(0);

    const reopened = R.readCat(off.html, { verify: V });
    expect(reopened.ok).toBe(true);
    expect(reopened.kind).toBe('word_reading_cat');
    expect(reopened.cat.poolId).toBe('pool-02');
    expect(reopened.cat.startTier).toBe(4);
    expect(reopened.cat.mode).toBe('student');

    const eng = cat.createCatEngine({ pool, startTier: 3, mode: 'student' });
    for (let i = 0; i < 6; i++) {
      const c = eng.currentItem();
      eng.record({ correct: i % 2 === 0, automatic: i % 2 === 0, ms: 1200, response: c.item.word });
    }
    const files = cat.buildResultsFiles(eng.finishEarly(), { codeName: 'Silver Falcon' });
    expect(files.csvName).toMatch(/^Word-Reading-CAT-pool-02__Silver-Falcon__/);
    const parsed = await reader.read(files.csvText, files.csvName);
    expect(parsed.ok).toBe(true);
    expect(parsed.sessions).toHaveLength(1);
    expect(parsed.sessions[0].measureName).toBe('Adaptive word reading check');
    expect(parsed.sessions[0].unitName).toBe('decoding step (1–8)');
    expect(parsed.sessions[0].learner).toBe('Silver Falcon');
    expect(parsed.sessions[0].form).toBe('pool-02');

    // JSON export parses cleanly (value -> score, stopped -> ended_early, estimatedTier preserved)
    const parsedJson = await reader.read(files.jsonText, files.jsonName);
    expect(parsedJson.ok).toBe(true);
    expect(parsedJson.sessions[0].unitName).toBe('decoding step (1–8)');
    expect(parsedJson.sessions[0].score.estimatedTier).toBeGreaterThanOrEqual(1);

    // Printable Audio Companions reuse ONE <audio> element with preservesPitch for iOS Safari
    const pcSrc = read('packets-print-cards.js');
    expect(pcSrc).toContain('if(!curAudio)curAudio=new Audio()');
    expect(pcSrc).toContain('if (!audioEl) audioEl = new win.Audio()');

    // Follow-up recommends next pool (pool-03 after pool-02) and feeds missed words to Word Sounds
    const fu = followup.analyzeFollowup({
      scope: 'student',
      learner: { key: 'silver falcon', label: 'Silver Falcon', sessions: parsed.sessions },
    }, { reader });
    expect(fu.targets.word_reading_cat).toBeTruthy();
    expect(fu.targets.word_reading_cat.recommendedPool).toBe('pool-03');
    expect(fu.targets.word_sounds).toBeTruthy();
  });

  it('keeps packets-cat.html strict-CSP, pure-DOM JS, and registered in build_packets_site.cjs plan()', () => {
    const html = read('packets-cat.html');
    expect(html).toContain("connect-src 'self'");
    expect(html).toContain("form-action 'none'");
    expect(html).toContain('runs without AI');
    expect(html).toContain('id="cat-slow"');
    expect(html).toContain('id="cat-print-summary"');
    const catJs = read('packets-cat.js');
    expect(catJs).not.toMatch(/\b(?:innerHTML|outerHTML|insertAdjacentHTML|document\.write)\b/);
    expect(catJs).toContain('if (!activeAudio) activeAudio = new Audio()');
    expect(catJs).toContain('redirectDraft');
    expect(catJs).toContain('preventScroll: true');
    expect(read('_redirects')).toContain('/word-reading-cat /packets-cat.html 302');

    const plan = siteBuild.plan();
    expect(plan.pages).toContain('packets-cat.html');
    expect(plan.files.has('packets_cat_pools/index.json')).toBe(true);
    expect(plan.files.has('packets_cat_pools/pool-01.json')).toBe(true);
    expect(plan.files.has('packets_cat_pools/pool-10.json')).toBe(true);
  });

  it('supports Sealed QR result return, bilingual RTL/LTR directions, and Classroom Batch ZIP pool rotation', async () => {
    const kp = qr.generateKeyPair();
    const p1 = JSON.parse(read('packets_cat_pools/pool-01.json'));
    const p2 = JSON.parse(read('packets_cat_pools/pool-02.json'));
    const p3 = JSON.parse(read('packets_cat_pools/pool-03.json'));

    // Offline Arabic (RTL) + Sealed QR + pre-filled studentCode
    const offAr = cat.buildOfflineHtml({
      pool: p1, startTier: 3, mode: 'student', homeLang: 'ar', studentCode: 'Amber Fox',
      qrPublicKey: kp.publicKey, qrCrypto: qr,
    });
    expect(offAr.filename).toBe('Word-Reading-CAT-pool-01-student__Amber-Fox.html');
    expect(offAr.html).toContain('"dir":"rtl"');
    expect(offAr.html).toContain('"studentCode":"Amber Fox"');
    expect(offAr.html).toContain(kp.fingerprint);
    const repAr = V.verifyPacket(offAr.html);
    expect(repAr.result).toBe('closed');
    expect(repAr.counts.notExpected).toBe(0);
    expect(repAr.counts.look).toBe(0);

    // Reopen preserves homeLang
    const reopened = R.readCat(offAr.html, { verify: V });
    expect(reopened.ok).toBe(true);
    expect(reopened.cat.homeLang).toBe('ar');

    // End-to-end Sealed QR encrypt -> decrypt -> packets_results_reader.js
    const eng = cat.createCatEngine({ pool: p1, startTier: 3, mode: 'student' });
    while (eng.currentItem()) {
      const c = eng.currentItem();
      const ok = c.tier <= 4;
      eng.record({ correct: ok, automatic: ok, ms: 1200, response: ok ? c.item.word : c.choices.find((w) => w !== c.item.word) });
    }
    const files = cat.buildResultsFiles(eng.summary(), { codeName: 'Amber Fox' });
    const sealed = qr.sealResult(files.json, kp.publicKey);
    const unsealed = qr.unsealResult(sealed.code, kp.secretKey);
    expect(unsealed.ok).toBe(true);
    const parsedQr = await reader.read(JSON.stringify(unsealed.result), 'sealed-cat.json');
    expect(parsedQr.ok).toBe(true);
    expect(parsedQr.sessions[0].measureName).toBe('Adaptive word reading check');
    expect(parsedQr.sessions[0].unitName).toBe('decoding step (1–8)');
    expect(parsedQr.sessions[0].score.estimatedTier).toBeGreaterThanOrEqual(4);
    expect(parsedQr.sessions[0].score.teachNextTier).toBe(5);

    // Classroom Batch ZIP rotating pools 1-3 + Teacher-Pool-Key.csv
    const students = [
      { name: 'Amber Fox', pool: p1 },
      { name: 'Cobalt Otter', pool: p2 },
      { name: 'Dawn Heron', pool: p3 },
    ];
    const zip = zipMod.create();
    const csvRows = ['"student_code","pool_id","file_name"'];
    for (const s of students) {
      const b = cat.buildOfflineHtml({
        pool: s.pool, startTier: 3, mode: 'student', homeLang: 'es', studentCode: s.name,
        qrPublicKey: kp.publicKey, qrCrypto: qr,
      });
      zip.add(b.filename, b.html);
      csvRows.push(`"${s.name}","${s.pool.poolId}","${b.filename}"`);
    }
    zip.add('Teacher-Pool-Key.csv', '\uFEFF' + csvRows.join('\r\n') + '\r\n');
    const parts = zip.finish();
    const totalLen = parts.reduce((n, u) => n + u.length, 0);
    const buf = new Uint8Array(totalLen);
    let off = 0;
    for (const u of parts) { buf.set(u, off); off += u.length; }
    const entries = zipMod.readZip(buf);
    expect(entries.map((e) => e.name)).toEqual([
      'Word-Reading-CAT-pool-01-student__Amber-Fox.html',
      'Word-Reading-CAT-pool-02-student__Cobalt-Otter.html',
      'Word-Reading-CAT-pool-03-student__Dawn-Heron.html',
      'Teacher-Pool-Key.csv',
    ]);
    for (const e of entries) expect(e.crcOk, e.name).toBe(true);

    // Live page hooks
    const html = read('packets-cat.html');
    expect(html).toContain('packets_zip.js');
    expect(html).toContain('id="cat-lang"');
    expect(html).toContain('id="cat-qr-anchor"');
    expect(html).toContain('id="cat-batch-box"');
    expect(html).toContain('id="cat-batch-rotate"');
    expect(html).toContain('id="cat-batch-zip"');
    expect(siteBuild.plan().files.has('packets_zip.js')).toBe(true);
  });

  it('supports Adult-led keyboard shortcuts, Undo in live/offline CAT, and small-group skill cards in packets-results.js', () => {
    const p1 = JSON.parse(read('packets_cat_pools/pool-01.json'));
    const eng = cat.createCatEngine({ pool: p1, startTier: 3, mode: 'adult' });
    const first = eng.currentItem();
    eng.record({ correct: false, ms: 1800 });
    expect(eng.summary().itemsGiven).toBe(1);
    eng.undo();
    expect(eng.summary().itemsGiven).toBe(0);
    expect(eng.currentItem().item.id).toBe(first.item.id);

    const off = cat.buildOfflineHtml({ pool: p1, startTier: 3, mode: 'adult' });
    expect(off.html).toContain('id:"b-undo"');
    expect(off.html).toContain('Quick (< 2.5 s) [1]');
    expect(V.verifyPacket(off.html).result).toBe('closed');
    expect(read('packets-cat.html')).toContain('id="cat-undo"');
    expect(read('packets-results.js')).toContain('drawGroupAdaptiveSkillGroups');
    expect(read('packets-results.js')).toContain('data-group-cat-skills');
  });
  it('Pilot review blockers: unifies teachNext with estimatedTier, hides <3-item tier badges, fixes just item, records full telemetry, and hides timer/summary in student mode', () => {
    const p1 = JSON.parse(read('packets_cat_pools/pool-01.json'));
    const justItem = p1.items.find((it) => it.id === 'P01-T3-01');
    expect(justItem.choices).toEqual(['just', 'jug', 'jut', 'jump']);
    const eng = cat.createCatEngine({ pool: p1, startTier: 3, mode: 'student' });
    let idx = 0;
    while (eng.currentItem()) {
      const c = eng.currentItem();
      const ok = idx % 2 === 0;
      idx++;
      eng.record({ correct: ok, automatic: ok, ms: 1650, choicePositions: c.choices, correctSlot: c.choices.indexOf(c.item.word) + 1 });
    }
    const sum = eng.summary();
    for (const row of sum.tiersChecked) {
      if (row.given < 3) expect(row.status).toBe('too_few');
    }
    if (sum.teachNext) expect(sum.teachNext.tier).toBeGreaterThanOrEqual(sum.estimatedTier);
    const files = cat.buildResultsFiles(sum, {
      codeName: 'Amber Otter', replays: 3, slowAudioUsed: true, audioFailures: 1, warmupResult: 'passed', homeLanguageOn: true,
    });
    expect(files.json.score.deliveryMode).toBe('student');
    expect(files.json.score.startTier).toBe(3);
    expect(files.json.score.poolId).toBe('pool-01');
    expect(files.json.score.replays).toBe(3);
    expect(files.json.score.slowAudioUsed).toBe(true);
    expect(files.json.score.audioFailures).toBe(1);
    expect(files.json.score.warmupResult).toBe('passed');
    expect(files.json.score.homeLanguageOn).toBe(true);
    expect(files.json.items[0].choicePositions.length).toBe(4);
    expect(files.json.items[0].supports.correctSlot).toBeGreaterThanOrEqual(1);
    expect(read('packets-cat.js')).not.toContain('Math.min(2000');
    expect(read('packets-cat.js')).toContain('Audio check (practice — not scored)');
    expect(read('packets-cat.html')).toContain('<h1>Word Reading Check</h1>'); // 2026-12-09: plain wording (owner)
    expect(read('packets.html')).toContain('class="goal-btn" href="packets-cat.html"');
  });

  it('Adult-led timer starts Ready (no premature ticking), supports Start/Stop/Resume/Restart, and holds during optional Hear word again playback (live & offline)', async () => {
    const p1 = JSON.parse(read('packets_cat_pools/pool-01.json'));
    const quiet = () => { const vc = new VirtualConsole(); vc.on('jsdomError', () => {}); return vc; };
    const stageClockAndAudio = (w) => {
      const state = { now: Date.UTC(2026, 11, 5, 17, 0, 0), audios: [] };
      w.Date.now = () => state.now;
      w.setInterval = () => 0;
      w.clearInterval = () => {};
      w.Audio = class {
        constructor() { this.src = ''; this.paused = true; state.audios.push(this); }
        play() { this.paused = false; return Promise.resolve(); }
        pause() { this.paused = true; }
      };
      return state;
    };

    // 1. Offline adult-led file
    const offAdult = cat.buildOfflineHtml({ pool: p1, startTier: 3, mode: 'adult', studentCode: 'Calm Otter' });
    expect(V.verifyPacket(offAdult.html).result).toBe('closed');
    let offState;
    const domOff = new JSDOM(offAdult.html, {
      runScripts: 'dangerously',
      pretendToBeVisual: true,
      virtualConsole: quiet(),
      beforeParse(w) { offState = stageClockAndAudio(w); },
    });
    const $o = (id) => domOff.window.document.getElementById(id);
    $o('b-start').click();
    // Nothing plays automatically in adult-led oral reading mode, and timer starts Ready without ticking.
    expect(offState.audios).toHaveLength(0);
    offState.now += 5000;
    expect($o('r-timer').textContent).toBe('0.0 s · Ready');
    expect($o('b-timer-toggle').getAttribute('aria-pressed')).toBe('false');
    // Start -> Stop (Paused) -> wait -> Resume -> Stop -> Restart
    $o('b-timer-toggle').click();
    expect($o('b-timer-toggle').getAttribute('aria-pressed')).toBe('true');
    offState.now += 1300;
    $o('b-timer-toggle').click();
    expect($o('r-timer').textContent).toBe('1.3 s · Paused');
    offState.now += 4000;
    $o('b-timer-toggle').click();
    offState.now += 700;
    $o('b-timer-toggle').click();
    expect($o('r-timer').textContent).toBe('2.0 s · Paused');
    $o('b-timer-reset').click();
    expect($o('b-timer-toggle').getAttribute('aria-pressed')).toBe('true');
    expect($o('r-timer').textContent).toBe('0.0 s');
    // Optional Hear word again holds timer during playback and starts cleanly when audio ends.
    $o('b-play').click();
    expect($o('r-timer').textContent).toMatch(/0\.0 s · Listening/);
    expect($o('b-timer-toggle').getAttribute('aria-pressed')).toBe('false');
    offState.audios[offState.audios.length - 1].onended();
    expect($o('b-timer-toggle').getAttribute('aria-pressed')).toBe('true');
    expect($o('r-timer').textContent).toBe('0.0 s');
    domOff.window.close();

    // 2. Live page adult-led mode
    const domLive = new JSDOM(read('packets-cat.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://packets.test/packets-cat.html',
      virtualConsole: quiet(),
    });
    const wl = domLive.window, dl = wl.document;
    const liveState = stageClockAndAudio(wl);
    wl.fetch = (url) => Promise.resolve({
      ok: true,
      json: () => Promise.resolve(String(url).includes('index.json')
        ? { format: 'alloflow-cat-pool-index/1', pools: [{ id: 'pool-01', file: 'pool-01.json', label: 'Pool 1', words: 96 }] }
        : p1),
    });
    wl.eval(read('packet_cat_builder.js'));
    wl.eval(read('packets-cat.js'));
    for (let i = 0; i < 6; i++) await new Promise((r) => setTimeout(r, 0));
    const $l = (id) => dl.getElementById(id);
    dl.querySelector('input[name="cat-mode"][value="adult"]').checked = true;
    $l('cat-adj').value = 'Calm';
    $l('cat-animal').value = 'Otter';
    $l('cat-begin').click();
    expect(liveState.audios).toHaveLength(0);
    liveState.now += 6000;
    expect($l('cat-timer').textContent).toBe('0.0 s · Ready');
    expect($l('cat-timer-toggle').getAttribute('aria-pressed')).toBe('false');
    $l('cat-timer-toggle').click();
    liveState.now += 1400;
    $l('cat-timer-toggle').click();
    expect($l('cat-timer').textContent).toBe('1.4 s · Paused');
    $l('cat-timer-reset').click();
    expect($l('cat-timer-toggle').getAttribute('aria-pressed')).toBe('true');
    expect($l('cat-timer').textContent).toBe('0.0 s');
    domLive.window.close();

    // 3. Offline student mode hides timer & timer controls
    const offStu = cat.buildOfflineHtml({ pool: p1, startTier: 3, mode: 'student', studentCode: 'Calm Otter' });
    const domStu = new JSDOM(offStu.html, {
      runScripts: 'dangerously',
      pretendToBeVisual: true,
      virtualConsole: quiet(),
      beforeParse(w) { stageClockAndAudio(w); },
    });
    const $s = (id) => domStu.window.document.getElementById(id);
    $s('b-start').click();
    expect($s('r-timer').hidden).toBe(true);
    expect($s('b-timer-toggle').hidden).toBe(true);
    expect($s('b-timer-reset').hidden).toBe(true);
    domStu.window.close();
  });

  it('persists 0.75x Slower preference across reloads, resets on #forget, and forwards slowAudio to offline HTML', async () => {
    const p1 = JSON.parse(read('packets_cat_pools/pool-01.json'));
    const mkPoolFetch = () => (url) => Promise.resolve({
      ok: true,
      json: () => Promise.resolve(String(url).includes('index.json')
        ? { format: 'alloflow-cat-pool-index/1', pools: [{ id: 'pool-01', file: 'pool-01.json', label: 'Pool 1', words: 96 }] }
        : p1),
    });

    const dom1 = new JSDOM(read('packets-cat.html'), { runScripts: 'outside-only', url: 'https://packets.test/packets-cat.html' });
    const w1 = dom1.window;
    w1.fetch = mkPoolFetch();
    w1.eval(read('packet_cat_builder.js'));
    w1.eval(read('packets-cat.js'));
    expect(w1.document.getElementById('cat-slow').getAttribute('aria-pressed')).toBe('false');
    w1.document.getElementById('cat-slow').click();
    expect(w1.document.getElementById('cat-slow').getAttribute('aria-pressed')).toBe('true');
    const saved = w1.localStorage.getItem('alloflow_cat_prefs_v1');
    expect(JSON.parse(saved)).toEqual({ slowAudio: true });
    for (let i = 0; i < 4; i++) await new Promise((r) => setTimeout(r, 0));
    w1.close();

    // Reload restores slowAudio: true, and Reset (#forget) clears it cleanly
    const dom2 = new JSDOM(read('packets-cat.html'), { runScripts: 'outside-only', url: 'https://packets.test/packets-cat.html' });
    const w2 = dom2.window;
    w2.localStorage.setItem('alloflow_cat_prefs_v1', saved);
    w2.fetch = mkPoolFetch();
    w2.eval(read('packet_cat_builder.js'));
    w2.eval(read('packets-cat.js'));
    expect(w2.document.getElementById('cat-slow').getAttribute('aria-pressed')).toBe('true');
    const forgetBtn = w2.document.getElementById('forget');
    if (forgetBtn) {
      forgetBtn.click();
      expect(w2.document.getElementById('cat-slow').getAttribute('aria-pressed')).toBe('false');
      expect(w2.localStorage.getItem('alloflow_cat_prefs_v1')).toBeNull();
    }
    for (let i = 0; i < 4; i++) await new Promise((r) => setTimeout(r, 0));
    w2.close();

    // Offline HTML forwards slowAudio: true to initial #b-slow-audio button and Audio playbackRate
    const offSlow = cat.buildOfflineHtml({ pool: p1, startTier: 3, mode: 'adult', slowAudio: true, studentCode: 'Calm Otter' });
    expect(V.verifyPacket(offSlow.html).result).toBe('closed');
    const audios = [];
    const domOff = new JSDOM(offSlow.html, {
      runScripts: 'dangerously',
      pretendToBeVisual: true,
      beforeParse(w) {
        w.Audio = class FakeAudio {
          constructor() { this.playbackRate = 1; audios.push(this); }
          play() { return Promise.resolve(); }
          pause() {}
        };
      },
    });
    const $o = (id) => domOff.window.document.getElementById(id);
    $o('b-start').click();
    expect($o('b-slow-audio').getAttribute('aria-pressed')).toBe('true');
    $o('b-play').click();
    expect(audios.length).toBeGreaterThan(0);
    expect(audios[0].playbackRate).toBe(0.75);
    domOff.window.close();
  });
});
