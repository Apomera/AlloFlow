import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { JSDOM } from 'jsdom';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(__dirname, '..');

describe('Sprint 25 — Balance-Scale Equations Studio, Fluency/Chain Google Form Handoffs & District Go-Live Runbook', () => {
  it('solves 1-step & 2-step linear equations, renders pure-DOM SVG balance scale, runs DI + Undo + manip_balance_scale CSV + 10-studio radar', () => {
    const bs = require(path.join(ROOT, 'packets_balance_teach_studio.js'));
    const lb = require(path.join(ROOT, 'packets_lesson_block.js'));

    const eq1 = bs.analyzeEquation('9 + x = 16');
    expect(eq1.x).toBe(7);
    expect(eq1.a).toBe(1);
    expect(eq1.b).toBe(9);

    const eq2 = bs.analyzeEquation('2x + 3 = 11');
    expect(eq2.x).toBe(4);
    expect(eq2.afterAddSub).toBe(8);
    expect(eq2.isTwoStep).toBe(true);
    expect(eq2.checkText).toContain('2(4) + 3 = 11');

    const eq3 = bs.analyzeEquation('3x - 4 = 11');
    expect(eq3.x).toBe(5);
    expect(eq3.b).toBe(-4);
    expect(eq3.afterAddSub).toBe(15);

    // Rejects non-integer solutions or out-of-range
    expect(bs.analyzeEquation('2x + 3 = 10')).toBeNull();
    expect(bs.analyzeEquation('not an equation')).toBeNull();

    const parsed = bs.parseEquationLines('x + 5 = 12\n2x + 3 = 11\n3x - 4 = 11\n2x + 3 = 11\nbad');
    expect(parsed.length).toBe(3);

    // Pure-DOM SVG Balance Scale (start vs inverse hidden vs revealed)
    const html = fs.readFileSync(path.join(ROOT, 'packets-balance-teach.html'), 'utf8');
    const dom = new JSDOM(html, { url: 'https://packets.test/packets-balance-teach.html#learners=BlueFox,RedPanda' });

    const svgStart = bs.buildBalanceScaleSvg(dom.window.document, eq2, 'start', { revealAnswer: false });
    expect(svgStart.tagName.toLowerCase()).toBe('svg');
    expect(svgStart.querySelectorAll('polygon').length).toBe(1); // fulcrum
    expect(svgStart.textContent).not.toContain('x = 4');

    const svgInvHidden = bs.buildBalanceScaleSvg(dom.window.document, eq2, 'inverse', { revealAnswer: false });
    expect(svgInvHidden.textContent).toContain('− 3 on BOTH pans');
    expect(svgInvHidden.textContent).toContain('2x = 8');
    expect(svgInvHidden.textContent).not.toContain('x = 4');

    const svgRev = bs.buildBalanceScaleSvg(dom.window.document, eq2, 'inverse', { revealAnswer: true });
    expect(svgRev.textContent).toContain('x = 4');
    expect(svgRev.textContent).toContain('2(4) + 3 = 11');

    // Full DI session + Undo (Z) + Small-Group + delayed return + 2-day firm-up
    const sess = bs.createBalanceSession(parsed, { learners: ['BlueFox', 'RedPanda'] });
    expect(sess.phase()).toBe('identify');
    expect(sess.advancePhase()).toBe('balance');
    expect(sess.inverseShown()).toBe(true);
    expect(sess.advancePhase()).toBe('check');

    sess.markGroup({ BlueFox: true, RedPanda: false });
    expect(sess.phase()).toBe('fix');
    expect(sess.totalTurns()).toBe(4);
    expect(sess.undo()).toBe(true);
    expect(sess.phase()).toBe('check');
    expect(sess.totalTurns()).toBe(3);

    sess.markGroup({ BlueFox: true, RedPanda: false });
    sess.advancePhase();
    sess.advancePhase(); sess.advancePhase(); sess.mark(true);
    sess.advancePhase(); sess.advancePhase(); sess.mark(true);
    expect(sess.current().isRecheck).toBe(true);
    sess.mark(true);
    expect(sess.done()).toBe(true);

    const sum = sess.summary();
    let store = bs.applyOutcomesToFirmUp(null, sum.outcomes, { day: '2026-12-13', moveOnDays: 2 });
    expect(bs.activeFirmUpEntries(store).map((e) => e.displayEq)).toEqual(['x + 5 = 12']);
    store = bs.applyOutcomesToFirmUp(store, [{ entry: parsed[0], firstTryCorrect: true }], { day: '2026-12-14' });
    expect(bs.activeFirmUpEntries(store).length).toBe(1);
    store = bs.applyOutcomesToFirmUp(store, [{ entry: parsed[0], firstTryCorrect: true }], { day: '2026-12-15' });
    expect(bs.activeFirmUpEntries(store).length).toBe(0);

    // CSV (manip_balance_scale) + zero-script printable mat
    const csv = bs.buildBalanceResultCsv(sum, { title: 'Equations' });
    expect(csv).toContain('alloflow-packet-result/1');
    expect(csv).toContain(',manip_balance_scale,');
    expect(csv).toContain(',BlueFox,');
    expect(csv).toContain(',RedPanda,');

    const sheet = bs.buildBalanceWorksheetHtml(parsed, { title: 'Equation Mat', learners: 'BlueFox, RedPanda' });
    expect(sheet).toContain("script-src 'none'");
    expect(sheet).not.toContain('<script');
    expect(sheet).toContain('2x + 3 = 11');
    expect(sheet).toContain('Substitution Checks');

    // Mount checks #learners= pre-fill, CSS hardening, and 10-studio Lesson Block wiring
    bs.mount(dom.window.document, dom.window);
    expect(dom.window.document.getElementById('bs-learner').value).toBe('BlueFox, RedPanda');
    const css = fs.readFileSync(path.join(ROOT, 'packets-balance-teach.css'), 'utf8');
    expect(css).toContain('prefers-color-scheme: dark');
    expect(css).toContain('forced-colors: active');
    expect(css).toContain(':focus-visible');

    expect(lb.STUDIO_CATALOG.balance.href).toBe('packets-balance-teach.html');
    expect(lb.PRESETS.some((p) => p.id === 'algebra_balance_20')).toBe(true);
    const fakeMap = new Map([[
      'alloflow-balance-teach-firmup/1',
      JSON.stringify({ kind: 'alloflow-balance-teach-firmup/1', items: { '2x+3=11': { raw: '2x + 3 = 11', equation: '2x + 3 = 11', active: true } } })
    ]]);
    const radar = lb.scanLocalFirmUpQueues({ getItem: (k) => fakeMap.get(k) || null });
    expect(radar.length).toBe(1);
    expect(radar[0].studio).toBe('balance');
    expect(radar[0].preview).toEqual(['2x + 3 = 11']);
  });

  it('generates Google Form Builder handoffs from Balance-Scale, Fluency & Word-Chaining studios parsed cleanly by packets_drive_deliver.js', () => {
    const bs = require(path.join(ROOT, 'packets_balance_teach_studio.js'));
    const ft = require(path.join(ROOT, 'packets_fluency_teach_studio.js'));
    const wc = require(path.join(ROOT, 'packets_chain_teach_studio.js'));
    const drive = require(path.join(ROOT, 'packets_drive_deliver.js'));

    // 1. Balance-Scale Form Lines (includes authentic algebra misconception distractors!)
    const eqLines = bs.buildEquationFormLines(bs.parseEquationLines('2x + 3 = 11\n3x - 4 = 11'));
    const eqItems = drive.parseFormLines(eqLines);
    expect(eqItems.length).toBe(2);
    expect(eqItems[0].type).toBe('mc');
    expect(eqItems[0].correct).toBe('x = 4');
    expect(eqItems[0].options).toContain('x = 7'); // (11 + 3)/2 added instead of subtracted!
    expect(eqItems[0].options).toContain('x = 8'); // forgot to divide by 2!
    expect(drive.parseFormDraftHash(bs.buildDriveFormHandoffHref('Algebra Quiz', eqLines).split('#')[1]).items.length).toBe(2);

    // 2. Fluency Studio Form Lines (10-word gist + preview vocab MC + flagged word sentence)
    const ftLines = ft.buildFluencyFormLines({
      title: 'Marsh Otters',
      previewWords: [
        { word: 'marsh', meaning: 'wet low land with tall grass' },
        { word: 'ripple', meaning: 'a small wave on the water' }
      ],
      flaggedWords: ['habitat', 'glide']
    });
    const ftItems = drive.parseFormLines(ftLines);
    expect(ftItems.length).toBe(4);
    expect(ftItems[0].type).toBe('short');
    expect(ftItems[0].prompt).toContain('Marsh Otters');
    expect(ftItems[1].type).toBe('mc');
    expect(ftItems[1].correct).toBe('wet low land with tall grass');
    expect(ftItems[3].prompt).toContain('habitat, glide');
    expect(ft.buildDriveFormHandoffHref('Fluency Check', ftLines)).toContain('packets-drive.html#form-title=');

    // 3. Word-Chaining Studio Form Lines (minimal-pair swap MC questions)
    const wcLines = wc.buildChainFormLines(['ship', 'chip', 'chop', 'shop']);
    const wcItems = drive.parseFormLines(wcLines);
    expect(wcItems.length).toBe(3);
    expect(wcItems[0].type).toBe('mc');
    expect(wcItems[0].correct).toBe('chip');
    expect(wcItems[0].options).toContain('ship');
    expect(wcItems[0].options.length).toBe(4);
    expect(wc.buildDriveFormHandoffHref('Word Chain Check', wcLines)).toContain('packets-drive.html#form-title=');
  });

  it('builds XSS-safe zero-script District Go-Live Runbook (Modes A/B/C) and auto-bundles docs/IT-Go-Live-Runbook.html outside site/', () => {
    const ds = require(path.join(ROOT, 'packets_district_setup.js'));
    const release = require(path.join(ROOT, 'dev-tools', 'build_district_release.cjs'));

    const resA = ds.buildDistrictConfig({ mode: 'offline', name: 'Pine <USD>' });
    const runbookA = ds.formatDistrictRunbookHtml(resA);
    expect(runbookA).toContain("script-src 'none'");
    expect(runbookA).not.toContain('<script');
    expect(runbookA).toContain('Pine &lt;USD&gt;');
    expect(runbookA).toContain('0 external requests');

    const resC = ds.buildDistrictConfig({
      mode: 'oauth',
      name: 'Oakridge USD',
      domain: 'oakridge.k12.ca.us',
      clientId: '12345-xyz.apps.googleusercontent.com',
      origins: 'https://packets.oakridge.k12.ca.us'
    });
    const runbookC = ds.formatDistrictRunbookHtml(resC);
    expect(runbookC).toContain('2 read-only Classroom scopes');
    expect(runbookC).toContain('Teachers OU only');

    // End-to-end release packager emits docs/IT-Go-Live-Runbook.html outside site/
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-sprint25-rel-'));
    try {
      const outDir = path.join(tmp, 'airgap-release');
      const built = release.buildRelease({
        out: outDir,
        offlineOnly: true,
        pages: ['packets.html', 'packets-verify.html'],
        log: () => {}
      });
      expect(built.ok).toBe(true);
      expect(fs.existsSync(built.itDocs.runbookPath)).toBe(true);
      expect(fs.existsSync(path.join(built.siteDir, 'IT-Go-Live-Runbook.html'))).toBe(false);
      const summary = fs.readFileSync(built.summaryPath, 'utf8');
      expect(summary).toContain('IT-Go-Live-Runbook.html');
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }

    const setupHtml = fs.readFileSync(path.join(ROOT, 'packets-district-setup.html'), 'utf8');
    const pageJs = fs.readFileSync(path.join(ROOT, 'packets-page.js'), 'utf8');
    expect(setupHtml).toContain('id="ds-download-runbook"');
    expect(pageJs).toContain('packets-balance-teach.html');
  });
});
