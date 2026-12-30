import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { webcrypto } from 'node:crypto';
import { createRequire } from 'node:module';
import { TextDecoder, TextEncoder } from 'node:util';
import vm from 'node:vm';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const setupApi = require('../packets_district_setup.js');
const mathStudio = require('../packets_math_teach_studio.js');
const resultsReader = require('../packets_results_reader.js');
const siteBuilder = require('../dev-tools/build_packets_site.cjs');

const read = (file) => readFileSync(file, 'utf8');
const openWindows = [];
afterEach(() => {
  while (openWindows.length) {
    try { openWindows.pop().close(); } catch (_) {}
  }
});

describe('Sprint 12: 5-Minute Browser District Setup Wizard (packets-district-setup)', () => {
  it('validates Mode A/B/C configs, blocks pasted secrets, generates in-browser RTI keypair, and matches build_packets_site loadDistrictConfig', async () => {
    const html = read('packets-district-setup.html');
    expect(html).toContain("connect-src 'none'");
    expect(html).toContain("style-src 'self'");

    // Reject secret leaks cleanly
    const badSecret = setupApi.buildDistrictConfig({
      mode: 'oauth',
      name: 'Oak USD',
      domain: 'oak.k12.us',
      clientId: 'GOCSPX-leakedsecret12345',
      origins: 'https://packets.oak.k12.us'
    });
    expect(badSecret.ok).toBe(false);
    expect(badSecret.errors.join(' ')).toContain('Never enter a Google OAuth client secret');

    const badRti = setupApi.buildDistrictConfig({
      mode: 'apps-script',
      domain: 'oak.k12.us',
      rtiPublicKey: 'AFSK1.SuperSecretPrivateKeyValue12345'
    });
    expect(badRti.ok).toBe(false);
    expect(badRti.errors.join(' ')).toContain('Never paste a private recovery key');

    // Mode A offline command check
    const modeA = setupApi.buildDistrictConfig({ mode: 'offline', name: 'Pine Valley' });
    expect(modeA.ok).toBe(true);
    expect(modeA.command).toContain('--offline-only');
    expect(setupApi.formatItChecklist(modeA)).toContain('air-gapped offline');

    // Full JSDOM flow with real packets_qr_crypto.js keypair generation
    const dom = new JSDOM(html, { url: 'https://packets.test/packets-district-setup.html', runScripts: 'outside-only' });
    const w = dom.window, d = w.document;
    openWindows.push(w);
    Object.defineProperty(w, 'crypto', { configurable: true, value: webcrypto });
    const downloaded = [];
    w.URL.createObjectURL = (b) => { downloaded.push(b); return 'blob:ds'; };
    w.URL.revokeObjectURL = () => {};
    w.HTMLAnchorElement.prototype.click = function () {};
    const copied = [];
    Object.defineProperty(w.navigator, 'clipboard', {
      configurable: true,
      value: { writeText: vi.fn(async (t) => { copied.push(t); }) }
    });

    const ctx = dom.getInternalVMContext();
    for (const s of ['packets-page.js', 'packets_qr_crypto.js', 'packets_district_setup.js']) {
      vm.runInContext(read(s), ctx, { filename: s });
    }

    d.getElementById('ds-mode-c').checked = true;
    d.getElementById('ds-mode-c').dispatchEvent(new w.Event('change'));
    d.getElementById('ds-name').value = 'Maple Grove USD';
    d.getElementById('ds-domain').value = 'maplegrove.k12.org';
    d.getElementById('ds-client-id').value = '555444-mg.apps.googleusercontent.com';
    d.getElementById('ds-origins').value = 'https://packets.maplegrove.k12.org';
    d.getElementById('ds-origins').dispatchEvent(new w.Event('input'));

    // Generate X25519 RTI keypair in browser memory
    d.getElementById('ds-gen-rti').click();
    expect(d.getElementById('ds-rti-pub').value).toMatch(/^AFPK[12][.:]/);
    expect(d.getElementById('ds-download-recovery').hidden).toBe(false);
    expect(d.getElementById('ds-download-config').disabled).toBe(false);

    // Download config JSON, OAuth loader, private recovery key, and IT checklist
    d.getElementById('ds-download-config').click();
    d.getElementById('ds-download-oauth').click();
    d.getElementById('ds-download-recovery').click();
    d.getElementById('ds-download-checklist').click();
    d.getElementById('ds-copy-cmd').click();
    await new Promise((r) => setTimeout(r, 20));

    expect(downloaded).toHaveLength(4);
    const configJsonText = await downloaded[0].text();
    const oauthJsonText = await downloaded[1].text();
    const recoveryTxt = await downloaded[2].text();
    const checklistTxt = await downloaded[3].text();

    // Zero secret leak in district-config.json, and 100% valid against real build_packets_site.cjs!
    expect(configJsonText).not.toContain('AFSK1.');
    const parsedConfig = JSON.parse(configJsonText);
    const validatedBySiteBuilder = siteBuilder.loadDistrictConfig(parsedConfig);
    expect(validatedBySiteBuilder.allowedMailboxDomain).toBe('maplegrove.k12.org');
    expect(validatedBySiteBuilder.rtiDistrictPublicKey).toMatch(/^AFPK[12][.:]/);
    expect(validatedBySiteBuilder.classroomOAuth.clientId).toBe('555444-mg.apps.googleusercontent.com');

    expect(JSON.parse(oauthJsonText).allowedOrigins).toEqual(['https://packets.maplegrove.k12.org']);
    expect(recoveryTxt).toContain('AFSK1.');
    expect(checklistTxt).toContain('classroom.courses.readonly');
    expect(copied[0]).toContain('build_district_release.cjs');
  });
});

describe('Sprint 12: Math Fact Teaching Studio Small-Group Scoring, RTL Bilingual Strip & Printable Desk Script', () => {
  it('tracks individual student marks in a 3-student group, exports 3 distinct sessions readable by Add up results, and builds a safe printable desk script', async () => {
    const facts = [
      { a: 6, b: 7, op: 'add' },
      { a: 7, b: 8, op: 'add' },
      { a: 8, b: 9, op: 'add' }
    ];
    const sess = mathStudio.createTeachingSession(facts, { learners: ['BlueFox', 'RedPanda', 'GreenOwl'] });
    expect(sess.learners()).toEqual(['BlueFox', 'RedPanda', 'GreenOwl']);

    // Fact 1 (6 + 7): BlueFox & GreenOwl Got it; RedPanda Not yet -> schedules delayed return!
    sess.advancePhase(); sess.advancePhase();
    const res1 = sess.markGroup({ BlueFox: true, RedPanda: false, GreenOwl: true });
    expect(res1.action).toBe('fix');
    expect(res1.scheduledReturn).toBe(true);
    sess.advancePhase(); // leave fix -> 7 + 8

    // Fact 2 (7 + 8) & Fact 3 (8 + 9): everyone Got it
    sess.advancePhase(); sess.advancePhase();
    sess.markGroup({ BlueFox: true, RedPanda: true, GreenOwl: true });
    sess.advancePhase(); sess.advancePhase();
    sess.markGroup({ BlueFox: true, RedPanda: true, GreenOwl: true });

    // Delayed return for 6 + 7: everyone Got it!
    expect(sess.current().expr).toBe('6 + 7');
    expect(sess.current().isRecheck).toBe(true);
    sess.markGroup({ BlueFox: true, RedPanda: true, GreenOwl: true });
    expect(sess.isDone()).toBe(true);

    const sum = sess.summary();
    const csv = mathStudio.buildTeachingResultCsv(sum, { title: 'Teach Near doubles' });
    const parsed = await resultsReader.read(csv, { name: 'small-group.csv' });
    expect(parsed.ok).toBe(true);
    expect(parsed.sessions).toHaveLength(3);

    const byCode = Object.fromEntries(parsed.sessions.map((s) => [s.learner, s]));
    expect(byCode.BlueFox.items.find((i) => i.word === '6 + 7').firstTry).toBe(true);
    expect(byCode.GreenOwl.items.find((i) => i.word === '6 + 7').firstTry).toBe(true);
    const rp = byCode.RedPanda.items.find((i) => i.word === '6 + 7');
    expect(rp.firstTry).toBe(false);
    expect(rp.correct).toBe(true);
    expect(rp.tries).toBe(2);

    // Printable desk script: strict CSP, student columns, XSS escaped
    const scriptHtml = mathStudio.buildMathTeachScriptHtml(facts, {
      title: 'Near Doubles <Group>',
      learners: ['BlueFox', 'RedPanda']
    });
    expect(scriptHtml).toContain("default-src 'none'; script-src 'none'");
    expect(scriptHtml).not.toContain('<script');
    expect(scriptHtml).toContain('<th>BlueFox</th><th>RedPanda</th>');
    expect(scriptHtml).toContain('Near Doubles &lt;Group&gt;');
  });

  it('renders per-student toggle chips and RTL Arabic bilingual prompt strip in packets-math-teach.html', () => {
    const dom = new JSDOM(read('packets-math-teach.html'), { url: 'https://packets.test/packets-math-teach.html', runScripts: 'outside-only' });
    const w = dom.window, d = w.document;
    openWindows.push(w);
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    Object.defineProperty(w, 'crypto', { configurable: true, value: webcrypto });

    const ctx = dom.getInternalVMContext();
    for (const s of ['packets-page.js', 'word_sounds_take_home_loader.js', 'packet_math_practice_builder.js', 'packets_station_bilingual.js', 'packets_handoff.js', 'packets_teach_studio_core.js', 'packets_math_teach_studio.js']) {
      vm.runInContext(read(s), ctx, { filename: s });
    }

    d.getElementById('mt-facts').value = '6 + 7, 7 + 8';
    d.getElementById('mt-learner').value = 'BlueFox, RedPanda';
    d.getElementById('mt-home-lang').value = 'ar';
    d.getElementById('mt-start').click();

    const biBar = d.getElementById('mt-bilingual-bar');
    expect(biBar.hidden).toBe(false);
    expect(biBar.dir).toBe('rtl');
    expect(biBar.lang).toBe('ar');

    // Advance to Cover & ask -> per-student toggle chips appear!
    d.getElementById('mt-next-phase').click();
    d.getElementById('mt-next-phase').click();
    const chips = d.querySelectorAll('#mt-group-marks .mt-student-chip');
    expect(chips).toHaveLength(2);
    expect(chips[1].textContent).toContain('RedPanda: Got it');
    chips[1].click();
    expect(d.querySelectorAll('#mt-group-marks .mt-student-chip')[1].textContent).toContain('RedPanda: Not yet');
    d.getElementById('mt-save-group-turn').click();
    expect(d.getElementById('mt-correction').hidden).toBe(false);
  });
});
