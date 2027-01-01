import { describe, it, expect } from 'vitest';
import { JSDOM } from 'jsdom';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const ROOT = path.resolve(process.cwd());

function read(rel) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8');
}

describe('Suite-wide VPAT 2.5, Shared Display/Focus Supports, and Cross-Domain SETT AT Trial Report', () => {
  it('ships packets-vpat.html with strict zero-AI CSP, zero inline styles/scripts, and valid local links', () => {
    const html = read('packets-vpat.html');
    const dom = new JSDOM(html);
    const doc = dom.window.document;

    const csp = doc.querySelector('meta[http-equiv="Content-Security-Policy"]')?.getAttribute('content') || '';
    expect(csp).toContain("default-src 'none'");
    expect(csp).toContain("connect-src 'none'");
    expect(csp).toContain("font-src 'self'");
    expect(csp).not.toMatch(/unsafe|https?:|\*/);

    // Zero inline style/script/handler compliance
    expect(doc.querySelectorAll('style').length).toBe(0);
    for (const s of doc.querySelectorAll('script')) {
      expect(s.getAttribute('src')).toMatch(/^[\w.-]+\.js$/);
      expect(s.textContent.trim()).toBe('');
    }
    for (const el of doc.querySelectorAll('*')) {
      for (const attr of el.attributes) {
        expect(/^on|^style$/i.test(attr.name), `${el.tagName} ${attr.name}`).toBe(false);
      }
    }

    // All referenced local assets exist
    for (const node of doc.querySelectorAll('link[href], script[src]')) {
      const ref = node.getAttribute('href') || node.getAttribute('src');
      expect(fs.existsSync(path.join(ROOT, ref)), `Missing asset: ${ref}`).toBe(true);
    }

    // Core procurement content & cross-links
    expect(html).toContain('VPAT 2.5');
    expect(html).toContain('WCAG 2.1 Level A');
    expect(html).toContain('WCAG 2.1 Level AA');
    expect(html).toContain('packets-typing-vpat.html');
    expect(html).toContain('packets-it.html');
    expect(read('without-ai.html')).toContain('packets-vpat.html');
    expect(read('packets-typing-vpat.html')).toContain('packets-vpat.html');
    expect(read('packets-page.js')).toContain("'packets-vpat.html'");
  });

  it('analyzes cross-domain Packets sessions into a SETT IEP/504 AT Trial Report with empirical A/B deltas and strict XSS escaping', () => {
    const src = read('packets_at_report.js');
    // Zero network, zero innerHTML/document.write, zero standalone AI word
    expect(src).not.toMatch(/\bfetch\b|XMLHttpRequest|WebSocket|innerHTML|outerHTML|document\.write/);
    expect(src).not.toMatch(/\bAI\b/);

    const box = { window: {}, globalThis: {}, Date, Math, Object, Array, String, Number, Boolean, RegExp, JSON, isFinite, isNaN };
    box.window = box;
    box.globalThis = box;
    vm.runInNewContext(src, box, { filename: 'packets_at_report.js' });

    const api = box.AlloPacketsAtReport;
    expect(api).toBeTruthy();

    const analysis = api.analyzeLearnerSessions('MapleOwl <script>alert(1)</script>', [
      { date: '2026-11-01T10:00:00Z', measure: 'literacy_cbm_orf', value: 62, unit: 'wcpm', unitName: 'WCPM', accuracy: 84, durationSec: 180, missed: ['through', 'because'] },
      { date: '2026-11-15T10:00:00Z', measure: 'literacy_cbm_orf', value: 80, unit: 'wcpm', unitName: 'WCPM', accuracy: 96, durationSec: 180, readAloudUsed: true, missed: ['through'] },
      { date: '2026-11-02T10:00:00Z', measure: 'math_facts_mult', value: 15, unit: 'dcpm', unitName: 'digits/min', accuracy: 80, durationSec: 120, missed: ['7 x 8'] },
      { date: '2026-11-16T10:00:00Z', measure: 'math_facts_mult', value: 23, unit: 'dcpm', unitName: 'digits/min', accuracy: 95, durationSec: 120, visualScaffold: true },
      { date: '2026-11-03T10:00:00Z', measure: 'typing_practice', durationSec: 240, typingMetrics: { wpm: 18, accuracy: 88, accommodations: [], slowestKeys: [{ key: 'r', medianMs: 760 }] } },
      { date: '2026-11-17T10:00:00Z', measure: 'typing_practice', durationSec: 240, typingMetrics: { wpm: 27, accuracy: 97, accommodations: ['Lexend Font'], slowestKeys: [{ key: 'r', medianMs: 510 }] } },
    ]);

    expect(analysis.sessionCount).toBe(6);
    expect(analysis.domains.length).toBe(3);
    expect(analysis.totalMinutes).toBe(18);
    expect(analysis.abComparisons.length).toBeGreaterThanOrEqual(3);
    const readAb = analysis.abComparisons.find((r) => r.support === 'Read-Along / Device Voice');
    expect(readAb).toMatchObject({ avgAccWithout: 84, avgAccWith: 96, accDelta: 12, rateDelta: 18 });
    expect(analysis.bottlenecks.slowKeys[0]).toEqual({ key: 'R', ms: 760 });
    expect(analysis.bottlenecks.missedItems[0]).toEqual({ item: 'through', count: 2 });

    const html = api.buildCrossDomainAtReportHtml(analysis);
    expect(html).toContain('SETT Framework');
    expect(html).toContain('MapleOwl &lt;script&gt;alert(1)&lt;/script&gt;');
    expect(html).not.toContain('<script>alert(1)</script>');
    expect(html).toContain('Reading Fluency &amp; Naming (CBM)');
    expect(html).toContain('Math &amp; Fluency');
    expect(html).toContain('Accessible Typing Practice');
    expect(html).toContain('+12 pts');

    const sample = api.buildSampleReport();
    expect(sample.domains.length).toBe(3);
    expect(sample.abComparisons.length).toBeGreaterThanOrEqual(2);
  });

  it('mounts shared Display & Focus supports CSP-safely on both font-enabled and strict-CSP Packets pages', () => {
    // 1. Font-enabled page (packets-vpat.html) gets Lexend & Atkinson + Focus View + 3-line reading ruler
    const vpatDom = new JSDOM(read('packets-vpat.html'), {
      url: 'https://school.example.org/packets-vpat.html#zen=1&ruler=1&font=lexend',
      runScripts: 'outside-only',
    });
    vpatDom.window.eval(read('packets-page.js'));
    const vDoc = vpatDom.window.document;
    expect(vDoc.getElementById('packets-display-menu')).toBeTruthy();
    expect(vDoc.body.classList.contains('packets-focus-mode')).toBe(true);
    expect(vDoc.getElementById('packets-reading-ruler-top')).toBeTruthy();
    expect(vDoc.getElementById('packets-reading-ruler-top').hidden).toBe(false);
    expect(vDoc.documentElement.getAttribute('data-packets-font')).toBe('lexend');
    const vpatOpts = [...vDoc.querySelectorAll('#packets-font-select option')].map((o) => o.value);
    expect(vpatOpts).toEqual(['default', 'spaced', 'lexend', 'atkinson']);
    // Zero localStorage writes on read-only pages
    expect(vpatDom.window.localStorage.length).toBe(0);

    // 2. packets-it.html (now font-src 'self' data: enabled in Track L) supports Lexend without static packets-fonts.css,
    //    while any strict-CSP page omitting font-src 'self' gracefully falls back #font=lexend -> spaced
    const strictNoFontHtml = read('packets-it.html').replace(/font-src\s+'self'\s+data:\s*;\s*/i, '');
    const itDom = new JSDOM(strictNoFontHtml, {
      url: 'https://school.example.org/packets-it.html#font=lexend',
      runScripts: 'outside-only',
    });
    itDom.window.eval(read('packets-page.js'));
    const iDoc = itDom.window.document;
    expect(iDoc.getElementById('packets-display-menu')).toBeTruthy();
    expect(iDoc.documentElement.getAttribute('data-packets-font')).toBe('spaced');
    const itOpts = [...iDoc.querySelectorAll('#packets-font-select option')].map((o) => o.value);
    expect(itOpts).toEqual(['default', 'spaced']);
    expect(iDoc.querySelector('link[href="packets-fonts.css"]')).toBeNull();
    expect(itDom.window.localStorage.length).toBe(0);
  });

  it('wires Cross-Domain SETT AT Trial Report buttons cleanly into packets-results.html & packets-results.js', () => {
    const resHtml = read('packets-results.html');
    const resJs = read('packets-results.js');
    expect(resHtml).toContain('<script src="packets_at_report.js" defer></script>');
    expect(resJs).toContain('learner-at-trial-panel');
    expect(resJs).toContain('learner-at-report-open');
    expect(resJs).toContain('learner-at-report-download');
    // Preserve strict packets-results.js invariants
    expect(resJs).not.toMatch(/\bAI\b/);
    expect(resJs).not.toMatch(/innerHTML|outerHTML|insertAdjacentHTML|document\.write|\.cssText|setAttribute\(\s*'style'/);
  });

  it('computes District ROI, builds XSS-safe 1-page Executive Pilot Brief, and runs Live Browser IT Self-Check on packets-vpat.html', () => {
    const dom = new JSDOM(read('packets-vpat.html'), {
      url: 'https://school.example.org/packets-vpat.html',
      runScripts: 'outside-only',
    });
    const { window } = dom;
    window.eval(read('packets-page.js'));
    window.eval(read('packets_at_report.js'));
    window.eval(read('packets-vpat.js'));

    const doc = window.document;
    // Live IT self-check
    doc.getElementById('vpat-selfcheck-btn').click();
    const out = doc.getElementById('vpat-selfcheck-output');
    expect(out.hidden).toBe(false);
    expect(out.textContent).toContain('External third-party hosts contacted: 0');
    expect(out.textContent).toContain('Browser cookies set: 0');
    expect(out.textContent).toContain('PASS');

    // District ROI calculator + 1-page pilot brief
    doc.getElementById('roi-district').value = 'Portland Public Schools <img src=x>';
    doc.getElementById('roi-students').value = '45000';
    doc.getElementById('roi-typing').value = '4';
    doc.getElementById('roi-reading').value = '10';
    doc.getElementById('roi-math').value = '6';
    doc.getElementById('roi-sped').value = '0';
    doc.getElementById('roi-students').dispatchEvent(new window.Event('input', { bubbles: true }));
    expect(doc.getElementById('roi-annual').textContent).toContain('$900,000 / year');
    expect(doc.getElementById('roi-3yr').textContent).toContain('$2,700,000');

    const memoHtml = window.AlloPacketsVpatTools.buildExecutivePilotMemoHtml();
    expect(memoHtml).toContain('Portland Public Schools &lt;img src=x&gt;');
    expect(memoHtml).not.toContain('<img src=x>');
    expect(memoHtml).toContain('April 26, 2027');
    expect(memoHtml).toContain('$900,000');
  });

  it('ships zero-AI standalone Graphing Calculator, Algebra Lab, and Multi-Tool QR Desk Cards with strict CSP and zero storage leaks', () => {
    // 1. Standalone STEM pages strict CSP + local React UMD + hard zero-AI host
    for (const [file, toolId, scriptName] of [
      ['packets-graphcalc.html', 'graphCalc', 'stem_lab/stem_tool_graphcalc.js'],
      ['packets-algebra.html', 'algebraCAS', 'stem_lab/stem_tool_algebracas.js'],
      ['packets-stats.html', 'statsLab', 'stem_lab/stem_tool_statslab.js'],
      ['packets-optics.html', 'opticsLab', 'stem_lab/stem_tool_optics.js'],
      ['packets-magnetism.html', 'magnetism', 'stem_lab/stem_tool_magnetism.js'],
    ]) {
      const html = read(file);
      const dom = new JSDOM(html);
      const doc = dom.window.document;
      const csp = doc.querySelector('meta[http-equiv="Content-Security-Policy"]')?.getAttribute('content') || '';
      expect(csp, file).toContain("default-src 'none'");
      expect(csp, file).toContain("connect-src 'self' https://script.google.com https://script.googleusercontent.com");
      expect(html, file).toContain('vendor/react.production.min.js');
      expect(html, file).toContain(scriptName);
      expect(html, file).toContain('packets-stem-host.js');
      expect(doc.getElementById('stem-standalone-root')?.getAttribute('data-tool-id')).toBe(toolId);
      for (const node of doc.querySelectorAll('link[href], script[src]')) {
        const ref = node.getAttribute('href') || node.getAttribute('src');
        expect(fs.existsSync(path.join(ROOT, ref)), `${file} missing ${ref}`).toBe(true);
      }
    }

    // 2. Multi-Tool QR Desk Cards page: strict CSP, zero inline styles/scripts, BOM+CSV roster parsing, local PNG QR generation, zero localStorage writes
    const dcHtml = read('packets-desk-cards.html');
    const dcDom = new JSDOM(dcHtml, {
      url: 'https://school.example.org/packets-desk-cards.html',
      runScripts: 'outside-only',
    });
    const dcDoc = dcDom.window.document;
    const dcCsp = dcDoc.querySelector('meta[http-equiv="Content-Security-Policy"]')?.getAttribute('content') || '';
    expect(dcCsp).toContain("default-src 'none'");
    expect(dcCsp).toContain("connect-src 'none'");
    expect(dcDoc.querySelectorAll('style').length).toBe(0);
    dcDom.window.eval(read('packets-page.js'));
    dcDom.window.eval(read('packets_qr_crypto.js'));
    dcDom.window.eval(read('packets-desk-cards.js'));

    const roster = dcDoc.getElementById('dc-roster');
    roster.value = '\ufeffstudent_code,grade\nBlueFox,6\nCedarJay,6\nBlueFox,6\nPineWren,7';
    roster.dispatchEvent(new dcDom.window.Event('input', { bubbles: true }));
    dcDoc.getElementById('dc-tool-graphcalc').checked = true;
    dcDoc.getElementById('dc-tool-graphcalc').dispatchEvent(new dcDom.window.Event('change', { bubbles: true }));

    const cards = dcDoc.querySelectorAll('#dc-sheet .dc-student-card');
    expect(cards.length).toBe(3);
    const qrImgs = dcDoc.querySelectorAll('#dc-sheet .dc-qr-tile img');
    expect(qrImgs.length).toBe(12); // 3 students × 4 selected tools
    expect(qrImgs[0].src).toMatch(/^data:image\/png;base64,/);
    expect(dcDom.window.localStorage.length).toBe(0);

    // 3. Opt-in STEM Offline Service Worker v8 completeness (all cached paths exist)
    const swSrc = read('packets-stem-sw.js');
    expect(swSrc).toContain('alloflow-packets-stem-shell-v8');
    const swPaths = [...swSrc.matchAll(/'([a-zA-Z0-9_./-]+\.(?:html|css|js|svg|woff2))'/g)].map((m) => m[1]);
    expect(swPaths.length).toBeGreaterThanOrEqual(49);
    for (const rel of swPaths) {
      expect(fs.existsSync(path.join(ROOT, rel)), `Missing STEM SW asset: ${rel}`).toBe(true);
    }

    // 4. End-to-end STEM Turn-In QR (st-qr/1) & JSON (alloflow-packets-stem-session) decoding into Results & AT Report
    const readerBox = { window: {}, self: {}, console, Date, Math, Object, Array, String, Number, Boolean, RegExp, JSON, parseInt, parseFloat, isFinite, isNaN, encodeURIComponent, decodeURIComponent };
    readerBox.window = readerBox;
    readerBox.self = readerBox;
    vm.runInNewContext(read('packets_results_reader.js'), readerBox, { filename: 'packets_results_reader.js' });

    const qrRes = readerBox.AlloPacketResults.readJson({
      k: 'st-qr/1', s: 'EchoFox', t: 'graphCalc', l: 'Accessible Graphing Calculator', m: 3, tot: 4, sum: 'Plotted functions (3): y=2x+1', d: '2026-12-28',
    });
    expect(qrRes.ok).toBe(true);
    expect(qrRes.sessions[0].learner).toBe('EchoFox');
    expect(qrRes.sessions[0].stemMetrics).toMatchObject({ toolId: 'graphCalc', milestonesDone: 3, milestonesTotal: 4 });

    const jsonRes = readerBox.AlloPacketResults.readJson({
      kind: 'alloflow-packets-stem-session', schemaVersion: 1, toolId: 'magnetism', toolTitle: 'Magnetism Lab', learner: 'EchoFox', exportedAt: '2026-12-28T12:00:00Z', milestonesDone: 5, milestonesTotal: 6, summary: 'Compass field trace, DC motor spin',
    });
    expect(jsonRes.ok).toBe(true);
    expect(jsonRes.sessions[0].stemMetrics.toolId).toBe('magnetism');
    expect(read('packets-qr.js')).toContain('function parseStemTurnInQr(');
    expect(read('packets-results.js')).toContain('learner-stem-summary');
    expect(read('packets-results.js')).toContain('group-stem-summary');
    expect(read('packets-results.js')).not.toMatch(/\bAI\b/);
  });

  it('ships 7-language offline Family Privacy Letters, #task= STEM goal pinning, Student Backpack STEM banner, and air-gap build_packets_site parity', () => {
    // 1. 7-language offline Family Privacy Letter (including Arabic RTL + XSS escaping)
    const famSrc = read('packets_family_privacy.js');
    expect(famSrc).not.toMatch(/\bfetch\b|XMLHttpRequest|WebSocket|innerHTML|document\.write/);
    const famBox = { window: {}, globalThis: {}, Object, Array, String, Number, Boolean, RegExp };
    famBox.window = famBox;
    famBox.globalThis = famBox;
    vm.runInNewContext(famSrc, famBox, { filename: 'packets_family_privacy.js' });
    const langs = famBox.AlloPacketsFamilyPrivacy.getLanguages();
    expect(langs.map((l) => l.code)).toEqual(['en', 'es', 'fr', 'zh', 'vi', 'ar', 'ru']);

    const arHtml = famBox.AlloPacketsFamilyPrivacy.buildFamilyPrivacyLetterHtml({
      lang: 'ar',
      studentCode: 'BlueFox <script>x</script>',
      qrTiles: [{ label: 'Typing Practice', qrDataUrl: 'data:image/png;base64,iVBORw0KGgo=' }],
    });
    expect(arHtml).toContain('lang="ar" dir="rtl"');
    expect(arHtml).toContain('BlueFox &lt;script&gt;x&lt;/script&gt;');
    expect(arHtml).not.toContain('<script>x</script>');
    expect(arHtml).toContain('data:image/png;base64,iVBORw0KGgo=');

    // 2. #task= lab goal pinning in STEM pages & host
    expect(read('packets-graphcalc.html')).toContain('id="stem-task-banner"');
    expect(read('packets-graphcalc.html')).toContain('id="stem-b-task"');
    expect(read('packets-stem-host.js')).toContain("Today's Lab Goal");

    // 3. Student Backpack STEM banner + self-host build_packets_site & _redirects parity
    expect(read('packets-my-progress.html')).toContain('id="stem-labs-banner"');
    expect(read('packets-my-progress.js')).toContain('function renderStemLabsBanner(');
    const buildJs = read('dev-tools/build_packets_site.cjs');
    expect(buildJs).toContain("'packets-typing-sw.js'");
    expect(buildJs).toContain("'packets-stem-sw.js'");
    expect(buildJs).toContain("'packets-fonts.css'");
    const redir = read('_redirects');
    for (const route of ['/vpat /packets-vpat.html', '/desk-cards /packets-desk-cards.html', '/graphcalc /packets-graphcalc.html', '/magnetism /packets-magnetism.html', '/chemistry /packets-chemistry.html', '/genetics /packets-genetics.html', '/physics /packets-physics.html']) {
      expect(redir).toContain(route);
    }
  });

  it('ships complete 8-lab NGSS zero-AI STEM suite, machine-readable VPAT CSV/JSON compliance exports, class STEM CSV export, and IEP goal QR pinning', () => {
    // 1. Chemistry, Genetics, and Physics standalone zero-AI pages + SW v3
    for (const [file, toolId, script] of [
      ['packets-chemistry.html', 'chemBalance', 'stem_lab/stem_tool_chembalance.js'],
      ['packets-genetics.html', 'punnett', 'stem_lab/stem_tool_punnett.js'],
      ['packets-physics.html', 'physics', 'stem_lab/stem_tool_physics.js'],
    ]) {
      const html = read(file);
      expect(html).toContain("connect-src 'self' https://script.google.com https://script.googleusercontent.com");
      expect(html).toContain(`data-tool-id="${toolId}"`);
      expect(html).toContain(`<script src="${script}" defer></script>`);
      expect(html).toContain('id="stem-task-banner"');
    }
    const stemSw = read('packets-stem-sw.js');
    expect(stemSw).toContain('alloflow-packets-stem-shell-v8');
    for (const asset of ['packets-pilot-kit.html', 'packets-projector.html', 'packets_zip.js', 'packets-stem-suite.html', 'packets-chemistry.html', 'packets-genetics.html', 'packets-physics.html', 'packets-dna.html', 'packets-calculus.html', 'stem_lab/stem_tool_chembalance.js', 'stem_lab/stem_tool_punnett.js', 'stem_lab/stem_tool_physics.js', 'stem_lab/stem_tool_dna.js', 'stem_lab/stem_tool_calculus.js']) {
      expect(stemSw).toContain(asset);
    }
    expect(read('packets-desk-cards.html')).toContain('id="dc-tool-chemistry"');
    expect(read('packets-desk-cards.html')).toContain('id="dc-tool-genetics"');
    expect(read('packets-desk-cards.html')).toContain('id="dc-tool-physics"');
    expect(read('packets-my-progress.js')).toContain("id: 'chemBalance'");
    expect(read('packets-my-progress.js')).toContain("id: 'punnett'");
    expect(read('packets-my-progress.js')).toContain("id: 'physics'");

    // 2. Machine-readable VPAT 2.5 CSV + JSON Compliance Manifest exports
    const dom = new JSDOM(read('packets-vpat.html'), { url: 'http://localhost/packets-vpat.html' });
    const vpatBox = {
      window: dom.window,
      document: dom.window.document,
      URL: dom.window.URL,
      Blob: dom.window.Blob,
      Object, Array, String, Number, Boolean, RegExp, Date, JSON, Math, setTimeout,
    };
    vm.runInNewContext(read('packets-vpat.js'), vpatBox, { filename: 'packets-vpat.js' });
    const tools = dom.window.AlloPacketsVpatTools;
    const csv = tools.buildVpatCsv();
    expect(csv.startsWith('\uFEFF"WCAG 2.1 Criterion"')).toBe(true);
    expect(csv).toContain('1.4.3 Contrast (Minimum)');
    expect(csv).toContain('"Level AA"');
    const manifest = tools.buildComplianceManifest();
    expect(manifest.schema).toBe('alloflow-packets-compliance-manifest/1');
    expect(manifest.zeroAiEnforced).toBe(true);
    expect(manifest.costPerStudentUsd).toBe(0);
    expect(manifest.standaloneZeroAiRoutes.length).toBeGreaterThanOrEqual(13);
    expect(manifest.wcag21Criteria.length).toBeGreaterThanOrEqual(15);

    // 3. Class STEM CSV export + Typing IEP goal QR pinning + slowest-key drill CTA
    const resJs = read('packets-results.js');
    expect(resJs).toContain('group-stem-export-csv');
    expect(resJs).not.toMatch(/\bAI\b/);
    expect(read('packets-typing.html')).toContain('id="tp-b-wpm-goal"');
    expect(read('packets-typing.html')).toContain('id="tp-b-acc-goal"');
    expect(read('packets-typing.js')).toContain("params.get('wpmGoal')");
    expect(read('packets-typing.js')).toContain("params.get('accGoal')");
    expect(read('stem_lab/stem_tool_typingpractice.js')).toContain('Practice slowest keys (');
  });

  it('ships Typing #autoStart launch, 10-lab NGSS STEM Hub, Desk Card grade presets & CSV IEP goals, and 12-question District RFP/SDPC FAQ', () => {
    // 1. Typing #autoStart launch wiring
    expect(read('packets-typing.html')).toContain('id="tp-b-autostart"');
    expect(read('packets-typing.js')).toContain("params.get('autoStart')");
    expect(read('stem_lab/stem_tool_typingpractice.js')).toContain('state.pendingAutoStart');

    // 2. Unified 10-Lab NGSS STEM Hub + DNA & Calculus standalone labs + short routes
    const suiteHtml = read('packets-stem-suite.html');
    expect(suiteHtml).toContain("connect-src 'none'");
    expect(suiteHtml).not.toMatch(/\sstyle=/i);
    expect(read('packets-dna.html')).toContain('data-tool-id="dnaLab"');
    expect(read('packets-calculus.html')).toContain('data-tool-id="calculus"');
    const redir = read('_redirects');
    expect(redir).toContain('/stem-suite /packets-stem-suite.html');
    expect(redir).toContain('/dna /packets-dna.html');
    expect(redir).toContain('/calculus /packets-calculus.html');

    // 3. Desk Cards Grade-Band Presets + Multi-Column CSV IEP Goal embedding (zero storage)
    const dcDom = new JSDOM(read('packets-desk-cards.html'), { url: 'http://localhost/packets-desk-cards.html' });
    const dcBox = {
      window: dcDom.window,
      document: dcDom.window.document,
      localStorage: dcDom.window.localStorage,
      URL: dcDom.window.URL,
      Blob: dcDom.window.Blob,
      Object, Array, String, Number, Boolean, RegExp, Math, Date, JSON, isFinite, encodeURIComponent,
    };
    vm.runInNewContext(read('packets_qr_crypto.js'), dcBox, { filename: 'packets_qr_crypto.js' });
    dcDom.window.AlloPacketQrCrypto = dcBox.window.AlloPacketQrCrypto;
    vm.runInNewContext(read('packets-desk-cards.js'), dcBox, { filename: 'packets-desk-cards.js' });
    const api = dcDom.window.AlloPacketsDeskCards;
    const entries = api.parseRosterEntries('student,wpm,acc,preset\nBlueFox,28,94,dyslexia\nCedarJay,16,88,motor-planning');
    expect(entries).toEqual([
      { code: 'BlueFox', wpmGoal: 28, accGoal: 94, preset: 'dyslexia' },
      { code: 'CedarJay', wpmGoal: 16, accGoal: 88, preset: 'motor-planning' },
    ]);
    const url = api.buildToolUrl('typing', 'BlueFox', { preset: 'dyslexia', wpmGoal: 28, accGoal: 94, zen: true, typingAutoStart: 'picture-words' });
    expect(url).toContain('packets-typing.html#');
    expect(url).toContain('wpmGoal=28');
    expect(url).toContain('accGoal=94');
    expect(url).toContain('autoStart=picture-words');
    api.applyGradePreset('912');
    expect(dcDom.window.document.getElementById('dc-tool-dna').checked).toBe(true);
    expect(dcDom.window.document.getElementById('dc-tool-calculus').checked).toBe(true);
    expect(dcDom.window.localStorage.length).toBe(0);

    // 4. VPAT 12-question District RFP/SDPC FAQ + Printable IT Sign-Off Sheet
    const vpatDom = new JSDOM(read('packets-vpat.html'), { url: 'http://localhost/packets-vpat.html' });
    const vpatBox = {
      window: vpatDom.window,
      document: vpatDom.window.document,
      URL: vpatDom.window.URL,
      Blob: vpatDom.window.Blob,
      Object, Array, String, Number, Boolean, RegExp, Date, JSON, Math, setTimeout,
    };
    vm.runInNewContext(read('packets-vpat.js'), vpatBox, { filename: 'packets-vpat.js' });
    const vTools = vpatDom.window.AlloPacketsVpatTools;
    expect(vTools.extractRfpFaq().length).toBe(12);
    expect(vTools.buildRfpPlainText()).toContain('FERPA, COPPA, SOPIPA');
    const signOff = vTools.buildItSignOffHtml();
    expect(signOff).toContain('District IT Security &amp; ADA Title II Approval Sign-Off Sheet');
    expect(signOff).toContain('IT Security / Privacy Reviewer');

    // 5. Wave I District Pilot Closers: 15-Min ChromeVox AT QA Checklist, Synergy/Canvas Gradebook CSV, Shared-Cart Backup/Restore
    const atQa = vTools.buildAtQaChecklistHtml();
    expect(atQa).toContain('15-Minute District Assistive Technology &amp; ChromeVox QA Checklist');
    expect(atQa).toContain('Row-Column Switch Scanning');
    const resultsJs = read('packets-results.js');
    expect(resultsJs).toContain('group-typing-export-gradebook');
    expect(resultsJs).toContain('alloflow-typing-gradebook-');
    expect(resultsJs).not.toMatch(/\bAI\b/);
    expect(read('packets-typing.html')).toContain('id="tp-host-backup-btn"');
    expect(read('packets-typing.html')).toContain('id="tp-host-restore-btn"');
    expect(read('packets-typing.js')).toContain("kind: 'alloflow-typing-backup'");

    // 6. Wave J Turnkey District Pilot-in-a-Box (/pilot) & Instant #demo=1 Showcase Modes
    const pilotHtml = read('packets-pilot-kit.html');
    expect(pilotHtml).toContain("connect-src 'none'");
    expect(pilotHtml).not.toMatch(/\sstyle=/i);
    expect(read('_redirects')).toContain('/pilot /packets-pilot-kit.html');
    expect(read('packets-typing.html')).toContain('id="tp-host-demo-btn"');
    expect(read('packets-typing.js')).toContain('function buildDemoTypingState(');
    expect(resultsJs).toContain("window.location.hash === '#demo=1'");

    const pDom = new JSDOM(pilotHtml, { url: 'http://localhost/packets-pilot-kit.html' });
    const pBox = {
      window: pDom.window,
      document: pDom.window.document,
      URL: pDom.window.URL,
      Blob: pDom.window.Blob,
      Object, Array, String, Number, Boolean, RegExp, Date, JSON, Math,
    };
    vm.runInNewContext(read('packets-pilot-kit.js'), pBox, { filename: 'packets-pilot-kit.js' });
    const pApi = pDom.window.AlloPacketsPilotKit;
    const prof = pApi.readProfile();
    expect(prof.students).toBe(45000);
    expect(prof.annual).toBe(360000);
    expect(pApi.buildItEmailText(prof)).toContain('connect-src \'none\'');
    expect(pApi.buildSubQuickStartHtml(prof)).toContain('Substitute Teacher Quick-Start');
    expect(pApi.buildBoardScorecardHtml(prof)).toContain('6-Week Zero-AI District Pilot Evaluation');
    const cert = pApi.buildProofCertificateHtml(prof, pApi.runLiveProofAudit());
    expect(cert).toContain('Live Browser Zero-Network &amp; Zero-AI Verification Receipt');
    expect(cert).toContain('PASS (AI hard-disabled)');
  });

  it('ships Wave L: 1-Click District Pilot Binder ZIP, Printable NGSS CER Lab Worksheets, Classroom Projector Launch Wall, and Spanish Accents DLI track', () => {
    // 1. 1-Click Complete District Pilot Binder (.zip) on packets-pilot-kit.html
    const pilotHtml = read('packets-pilot-kit.html');
    expect(pilotHtml).toContain('id="pilot-zip-binder-btn"');
    expect(pilotHtml).toContain('<script src="packets_zip.js" defer></script>');
    expect(pilotHtml).toContain('packets-projector.html');

    const pDom = new JSDOM(pilotHtml, { url: 'https://school.example.org/packets-pilot-kit.html' });
    const pBox = {
      window: pDom.window,
      document: pDom.window.document,
      URL: pDom.window.URL,
      Blob: pDom.window.Blob,
      TextEncoder,
      Uint8Array,
      DataView,
      ArrayBuffer,
      Object, Array, String, Number, Boolean, RegExp, Date, JSON, Math,
    };
    pBox.globalThis = pDom.window;
    vm.runInNewContext(read('packets_zip.js'), pBox, { filename: 'packets_zip.js' });
    vm.runInNewContext(read('packets_family_privacy.js'), pBox, { filename: 'packets_family_privacy.js' });
    vm.runInNewContext(read('packets-pilot-kit.js'), pBox, { filename: 'packets-pilot-kit.js' });
    const builtZip = pDom.window.AlloPacketsPilotKit.buildPilotBinderZip();
    expect(builtZip).toBeTruthy();
    expect(builtZip.count).toBe(20); // 1 README + IT/Procurement docs + classroom rollout docs + 7 family privacy letters
    expect(builtZip.bytes).toBeGreaterThan(6000);

    // 2. Printable 1-Page NGSS CER Lab Worksheets across all 10 STEM labs + Hub
    const hostJs = read('packets-stem-host.js');
    expect(hostJs).toContain('var CER_LAB_COLUMNS =');
    expect(hostJs).toContain('function buildCerWorksheetHtml(');
    expect(hostJs).toContain("cerBtn.id = 'stem-host-cer-btn'");
    for (const toolKey of ['graphCalc', 'algebraCAS', 'statsLab', 'opticsLab', 'magnetism', 'chemBalance', 'punnett', 'physics', 'dnaLab', 'calculus']) {
      expect(hostJs).toContain(toolKey + ':');
    }
    expect(read('packets-stem-suite.html')).toContain('id="suite-cer-btn"');
    expect(read('packets-stem-suite.js')).toContain('NGSS Lab Investigation:');

    // 3. Fullscreen Classroom Projector / SmartBoard Launch Wall (/projector)
    const projHtml = read('packets-projector.html');
    const projDom = new JSDOM(projHtml, { url: 'https://school.example.org/packets-projector.html' });
    const projDoc = projDom.window.document;
    const projCsp = projDoc.querySelector('meta[http-equiv="Content-Security-Policy"]')?.getAttribute('content') || '';
    expect(projCsp).toContain("default-src 'none'");
    expect(projCsp).toContain("connect-src 'none'");
    expect(projCsp).toContain("style-src 'self'");
    expect(projHtml).not.toMatch(/\sstyle=/i);
    expect(projDoc.querySelectorAll('style').length).toBe(0);
    expect(read('_redirects')).toContain('/projector /packets-projector.html');
    expect(read('packets-page.js')).toContain("'packets-projector.html'");

    const projBox = {
      window: projDom.window,
      document: projDom.window.document,
      Object, Array, String, Number, Boolean, RegExp, Math, Date, JSON,
      encodeURIComponent, setInterval, clearInterval,
    };
    vm.runInNewContext(read('packets_qr_crypto.js'), projBox, { filename: 'packets_qr_crypto.js' });
    vm.runInNewContext(read('packets-projector.js'), projBox, { filename: 'packets-projector.js' });
    projDoc.getElementById('proj-station').value = 'packets-chemistry.html#zen=1';
    projDoc.getElementById('proj-goal').value = 'Balance 3 reactions and record coefficients';
    const stationUrl = projDom.window.AlloPacketsProjector.syncWall();
    expect(stationUrl).toContain('packets-chemistry.html#zen=1&task=');
    expect(projDoc.querySelector('#proj-qr-host img')?.getAttribute('src')).toMatch(/^data:image\/png;base64,/);

    // 4. Spanish Accents & Dual-Language Immersion Track on US Chromebooks (es-accents)
    const tpSrc = read('stem_lab/stem_tool_typingpractice.js');
    expect(tpSrc).toContain("'es-accents':");
    expect(tpSrc).toContain('SPANISH_US_INTL_COMBOS');
    expect(tpSrc).toContain("'data-tp-es-accents': 'true'");
    expect(read('packets-typing.html')).toContain('value="es-accents"');
    expect(read('packets-typing.js')).toContain('|es-accents|');
  });

  it('ships Wave M: Typing in-drill Quick Display & Next-Key Pill, 3-Card Quick-Start, Projector Fullscreen/Prefill/Hide-QR, STEM More menu, Desk Card grouping, and Unified Suite Nav', () => {
    // 1. Typing 3-Card Quick-Start, in-drill Quick Display & Next-Key Finger Pill, and cte filter label
    const tpSrc = read('stem_lab/stem_tool_typingpractice.js');
    expect(tpSrc).toContain("'data-tp-quickstart-row': 'true'");
    expect(tpSrc).toContain("'data-tp-quick-prefs-btn': 'true'");
    expect(tpSrc).toContain("'data-tp-quick-prefs': 'true'");
    expect(tpSrc).toContain("'data-tp-next-key-pill': 'true'");
    expect(tpSrc).toContain("cte: 'CTE, test & language drills'");

    // 2. Projector native fullscreen + Hide QR + #station/#goal/#min hash prefill + Project on SmartBoard deep-links
    const projHtml = read('packets-projector.html');
    const projDom = new JSDOM(projHtml, {
      url: 'https://school.example.org/packets-projector.html#station=packets-typing.html%23zen%3D1%26autoStart%3Des-accents&goal=Practice%20Spanish%20accents&min=10',
    });
    const projDoc = projDom.window.document;
    const projBox = {
      window: projDom.window,
      document: projDoc,
      URLSearchParams: projDom.window.URLSearchParams,
      Object, Array, String, Number, Boolean, RegExp, Math, Date, JSON,
      isFinite, encodeURIComponent, setInterval, clearInterval,
    };
    vm.runInNewContext(read('packets_qr_crypto.js'), projBox, { filename: 'packets_qr_crypto.js' });
    vm.runInNewContext(read('packets-projector.js'), projBox, { filename: 'packets-projector.js' });
    expect(projDoc.getElementById('proj-station').value).toContain('autoStart=es-accents');
    expect(projDoc.getElementById('proj-goal').value).toBe('Practice Spanish accents');
    expect(projDoc.getElementById('proj-timer-display').textContent).toBe('10:00');
    projDom.window.AlloPacketsProjector.setQrHidden(true);
    expect(projDoc.body.classList.contains('proj-qr-hidden')).toBe(true);
    expect(read('packets-typing.html')).toContain('id="tp-b-project-btn"');
    expect(read('packets-stem-suite.html')).toContain('id="suite-project-btn"');

    // 3. STEM host toolbar declutter ("More" menu) + Project on SmartBoard link
    const hostJs = read('packets-stem-host.js');
    expect(hostJs).toContain('function groupStemHostMoreMenu()');
    expect(hostJs).toContain("details.id = 'stem-host-more-menu'");
    expect(hostJs).toContain("projectLink.id = 'stem-b-project-btn'");

    // 4. Desk Cards grouped tool picker, QR density guardrail, and Typing Launch Target
    const dcDom = new JSDOM(read('packets-desk-cards.html'), { url: 'https://school.example.org/packets-desk-cards.html' });
    const dcDoc = dcDom.window.document;
    const dcBox = {
      window: dcDom.window,
      document: dcDoc,
      localStorage: dcDom.window.localStorage,
      Object, Array, String, Number, Boolean, RegExp, Math, Date, JSON, isFinite, encodeURIComponent,
    };
    vm.runInNewContext(read('packets_qr_crypto.js'), dcBox, { filename: 'packets_qr_crypto.js' });
    dcDom.window.AlloPacketQrCrypto = dcBox.window.AlloPacketQrCrypto;
    vm.runInNewContext(read('packets-desk-cards.js'), dcBox, { filename: 'packets-desk-cards.js' });
    expect(dcDoc.querySelectorAll('.dc-tool-group').length).toBe(3);
    const badge = dcDoc.getElementById('dc-tool-count-badge');
    expect(badge.textContent).toContain('3 QR codes per card');
    expect(badge.getAttribute('data-crowded')).toBe('false');
    dcDom.window.AlloPacketsDeskCards.applyGradePreset('912');
    expect(badge.getAttribute('data-crowded')).toBe('true');
    const autoSel = dcDoc.getElementById('dc-typing-autostart');
    autoSel.value = 'es-accents';
    autoSel.dispatchEvent(new dcDom.window.Event('change', { bubbles: true }));
    expect(dcDom.window.AlloPacketsDeskCards.buildToolUrl('typing', 'BlueFox', { typingAutoStart: autoSel.value })).toContain('autoStart=es-accents');

    // 5. Unified Zero-AI District & Pilot Suite navigation group in packets-page.js
    expect(read('packets-page.js')).toContain("label: 'Zero-AI District & Pilot Suite'");
  });

  it('ships Wave N: Typing Caps Lock guard + 1-Click Restart + Summary Enter hotkey, Printable Class Typing RTI Grouping Sheet, and Projector Wall Poster & Share Link', () => {
    // 1. Typing Caps Lock live guard, 1-Click Restart, and hands-free Summary Enter hotkey
    const tpSrc = read('stem_lab/stem_tool_typingpractice.js');
    expect(tpSrc).toContain("e.getModifierState('CapsLock')");
    expect(tpSrc).toContain("'data-tp-capslock-warn': 'true'");
    expect(tpSrc).toContain("'data-tp-restart-btn': 'true'");
    expect(tpSrc).toContain("'data-tp-summary-enter-hint': 'true'");

    // 2. Printable Class Typing RTI Grouping Sheet in packets_at_report.js + packets-results.js (zero AI, XSS-safe)
    const atSrc = read('packets_at_report.js');
    expect(atSrc).not.toMatch(/\bAI\b/);
    const atBox = { window: {}, globalThis: {}, Date, Math, Object, Array, String, Number, Boolean, RegExp, JSON, isFinite, isNaN };
    atBox.window = atBox;
    atBox.globalThis = atBox;
    vm.runInNewContext(atSrc, atBox, { filename: 'packets_at_report.js' });
    const rtiHtml = atBox.AlloPacketsAtReport.buildClassTypingRtiReportHtml([
      { student: 'RiverJay <script>x</script>', sessions: 8, bestWpm: 34, latestWpm: 32, avgAccuracy: 96, slowKeys: [{ key: 'p', medianMs: 520 }] },
      { student: 'CedarFox', sessions: 5, bestWpm: 10, latestWpm: 9, avgAccuracy: 81, slowKeys: [{ key: 'r', medianMs: 820 }] },
    ]);
    expect(rtiHtml).toContain('Class Typing Practice RTI Grouping Sheet');
    expect(rtiHtml).toContain('RiverJay &lt;script&gt;x&lt;/script&gt;');
    expect(rtiHtml).not.toContain('<script>x</script>');
    expect(rtiHtml).toContain('Tier 1 — Exceeding (Independent)');
    expect(rtiHtml).toContain('Tier 2/3 — Developing (Intensive Support)');
    const resJs = read('packets-results.js');
    expect(resJs).toContain("rtiSheetBtn.id = 'group-typing-print-rti'");
    expect(resJs).not.toMatch(/\bAI\b/);

    // 3. Projector 1-Page Wall Poster + Copy Projector Link
    const projHtml = read('packets-projector.html');
    expect(projHtml).toContain('id="proj-print-poster-btn"');
    expect(projHtml).toContain('id="proj-copy-link-btn"');
    expect(projHtml).not.toMatch(/\sstyle=/i);
    const projDom = new JSDOM(projHtml, { url: 'https://school.example.org/packets-projector.html' });
    const projBox = {
      window: projDom.window,
      document: projDom.window.document,
      URLSearchParams: projDom.window.URLSearchParams,
      Object, Array, String, Number, Boolean, RegExp, Math, Date, JSON,
      isFinite, encodeURIComponent, setInterval, clearInterval,
    };
    vm.runInNewContext(read('packets_qr_crypto.js'), projBox, { filename: 'packets_qr_crypto.js' });
    vm.runInNewContext(read('packets-projector.js'), projBox, { filename: 'packets-projector.js' });
    const shareUrl = projDom.window.AlloPacketsProjector.buildProjectorShareUrl();
    expect(shareUrl).toContain('packets-projector.html#station=');
    const posterHtml = projDom.window.AlloPacketsProjector.buildPosterHtml();
    expect(posterHtml).toContain('Zero-AI Classroom Station');
    expect(posterHtml).toContain('data:image/png;base64,');
  });

  it('ships Wave O: Interactive Tap-to-Type On-Screen Keyboard, Mechanical/Chime/Soft Sound Cycler, 16-File Pilot Binder + DLI/Projector Demos, and Enriched Student Backpack', () => {
    const tpSrc = read('stem_lab/stem_tool_typingpractice.js');
    expect(tpSrc).toContain("'data-tp-tap-key': tapEnabled ?");
    expect(tpSrc).toContain("'data-tp-sound-style-btn': 'true'");
    expect(tpSrc).toContain('Sound: Mechanical');

    const pilotHtml = read('packets-pilot-kit.html');
    expect(pilotHtml).toContain('42 views · 17 E2E');
    expect(pilotHtml).toContain('Launch Spanish DLI Track');
    expect(pilotHtml).toContain('Open Projector Launch Wall');
    const pilotJs = read('packets-pilot-kit.js');
    expect(pilotJs).toContain('03_Sample_Desk_Cards_Roster_Template.csv');
    expect(pilotJs).toContain('04_Classroom_Wall_Poster_Typing.html');

    const bpJs = read('packets-my-progress.js');
    expect(bpJs).toContain('proficiency: profLevel');
    expect(bpJs).toContain('Explore 10-Lab STEM Hub');
  });

  it('ships Wave P: Numpad Tap-to-Type, Timed-Test Certificate CTA, Bilingual Desk Card Footer + Sample IEP Roster, and 18-Route VPAT Manifest', () => {
    const tpSrc = read('stem_lab/stem_tool_typingpractice.js');
    expect(tpSrc).toContain("'data-tp-tap-numpad': tapEnabled ? cell.k : undefined");
    expect(tpSrc).toContain("'data-tp-summary-cert-btn': 'true'");

    const dcDom = new JSDOM(read('packets-desk-cards.html'), { url: 'https://school.example.org/packets-desk-cards.html' });
    const dcDoc = dcDom.window.document;
    const dcBox = {
      window: dcDom.window,
      document: dcDoc,
      localStorage: dcDom.window.localStorage,
      Object, Array, String, Number, Boolean, RegExp, Math, Date, JSON, isFinite, encodeURIComponent,
    };
    vm.runInNewContext(read('packets_qr_crypto.js'), dcBox, { filename: 'packets_qr_crypto.js' });
    dcDom.window.AlloPacketQrCrypto = dcBox.window.AlloPacketQrCrypto;
    vm.runInNewContext(read('packets-desk-cards.js'), dcBox, { filename: 'packets-desk-cards.js' });
    dcDoc.getElementById('dc-sample-btn').click();
    expect(dcDoc.querySelectorAll('#dc-sheet .dc-student-card').length).toBe(5);
    expect(dcDoc.querySelector('#dc-sheet .dc-card-footer')?.textContent).toContain('Escanea con la cámara');

    const vpatDom = new JSDOM(read('packets-vpat.html'), { url: 'https://school.example.org/packets-vpat.html' });
    const vpatBox = {
      window: vpatDom.window,
      document: vpatDom.window.document,
      URL: vpatDom.window.URL,
      Blob: vpatDom.window.Blob,
      Object, Array, String, Number, Boolean, RegExp, Date, JSON, Math, setTimeout,
    };
    vm.runInNewContext(read('packets-vpat.js'), vpatBox, { filename: 'packets-vpat.js' });
    const manifest = vpatDom.window.AlloPacketsVpatTools.buildComplianceManifest();
    expect(manifest.standaloneZeroAiRoutes.length).toBe(18);
    expect(manifest.standaloneZeroAiRoutes.some((r) => r.route === 'packets-projector.html')).toBe(true);
    expect(manifest.liveWcagAudit).toMatchObject({ views: 42, violations: 0, liveE2eFlows: 17, targetSizeChecks: 395 });
  });

  it('verifies Tracks A-D upgrades: WCAG 2.2 Display/Focus, Typing P0/AT fixes, 10-Lab STEM runtime, Turn-In QR/Projector/13-lang Privacy, SETT/LMS/Backpack v2, 50-criterion VPAT/SDPC, and Unified Offline SW', () => {
    // Track A: Shared Display & Focus WCAG 2.2 AA + Typing P0/AT/ChromeVox fixes
    expect(read('packets.css')).toContain('scroll-padding-block:');
    expect(read('packets-fonts.css')).toContain('font-weight: 400 700');
    const dispDom = new JSDOM(read('packets-vpat.html'), {
      url: 'https://school.example.org/packets-vpat.html#theme=contrast&ruler=1&rulerSize=1',
      runScripts: 'outside-only',
    });
    dispDom.window.eval(read('packets-page.js'));
    expect(typeof dispDom.window.AlloPacketPage.setRulerSize).toBe('function');
    expect(typeof dispDom.window.AlloPacketPage.setReadingTheme).toBe('function');
    expect(dispDom.window.document.documentElement.getAttribute('data-packets-ruler-size')).toBe('1');
    expect(dispDom.window.localStorage.length).toBe(0);

    const tpHtml = read('packets-typing.html');
    expect(tpHtml).not.toMatch(/\sstyle=/i);
    expect(tpHtml).toContain('id="tp-switch-dialog"');
    expect(tpHtml).toContain('aria-atomic="false"');
    const tpHostJs = read('packets-typing.js');
    expect(tpHostJs).toContain('packets-offline-sw.js');
    expect(tpHostJs).toContain('accommodationsUsed');
    expect(tpHostJs).not.toContain('window.prompt(');
    expect(tpHostJs).not.toContain('document.write(');
    const tpToolJs = read('stem_lab/stem_tool_typingpractice.js');
    expect(tpToolJs).toContain('tp-announcement-slot-');
    expect(tpToolJs).not.toContain("startDrill('timed-1')");
    expect(tpToolJs).not.toContain("go('curated')");

    // Track B: 10-Lab STEM runtime contract + Teacher Ops (Open Turn-In QR, Projector, 13-lang Family Privacy)
    expect(fs.existsSync(path.join(ROOT, 'packets-stem-utils.css'))).toBe(true);
    for (const file of [
      'packets-graphcalc.html', 'packets-algebra.html', 'packets-stats.html',
      'packets-calculus.html', 'packets-physics.html', 'packets-optics.html', 'packets-dna.html',
    ]) {
      const h = read(file);
      expect(h, file).toContain('packets-stem-utils.css');
      expect(h, file).toContain('stem_lab/stem_graph_access.js');
    }
    const stemHostSrc = read('packets-stem-host.js');
    expect(stemHostSrc).toContain('packets-offline-sw.js');
    expect(stemHostSrc).not.toContain('window.prompt(');

    const famBox = { window: {}, globalThis: {}, Object, Array, String, Number, Boolean, RegExp };
    famBox.window = famBox;
    famBox.globalThis = famBox;
    vm.runInNewContext(read('packets_family_privacy.js'), famBox, { filename: 'packets_family_privacy.js' });
    expect(famBox.AlloPacketsFamilyPrivacy.getLanguages().map((l) => l.code)).toEqual(['en', 'es', 'fr', 'zh', 'vi', 'ar', 'ru']);
    expect(famBox.AlloPacketsFamilyPrivacy.getAllLanguages().length).toBeGreaterThanOrEqual(13);
    const faHtml = famBox.AlloPacketsFamilyPrivacy.buildFamilyPrivacyLetterHtml({
      lang: 'fa',
      schoolName: 'Lincoln Middle <script>x</script>',
      studentCode: 'CedarFox',
      dualLang: true,
    });
    expect(faHtml).toContain('lang="fa" dir="rtl"');
    expect(faHtml).toContain('Lincoln Middle &lt;script&gt;x&lt;/script&gt;');
    expect(faHtml).not.toContain('<script>x</script>');

    expect(read('packets-qr.js')).toContain('cam-flip-btn');
    expect(read('packets-projector.js')).toContain('buildSubLaunchSheetHtml');

    // Track C: SETT canonical schema, Unified Backpack v2, 5 LMS Gradebook formats, 50-criterion VPAT & SDPC
    const atBox = { window: {}, globalThis: {}, Date, Math, Object, Array, String, Number, Boolean, RegExp, JSON, isFinite, isNaN };
    atBox.window = atBox;
    atBox.globalThis = atBox;
    vm.runInNewContext(read('packets_at_report.js'), atBox, { filename: 'packets_at_report.js' });
    expect(read('packets_at_report.js')).not.toMatch(/\bAI\b/);
    const canonicalSessions = [
      { date: '2026-12-01T10:00:00Z', measure: 'typing_practice', durationS: 180, typingMetrics: { wpm: 19, accuracyPct: 87, accommodationsUsed: [] } },
      { date: '2026-12-15T10:00:00Z', measure: 'typing_practice', durationS: 180, typingMetrics: { wpm: 28, accuracyPct: 96, accommodationsUsed: ['dyslexiaFont', 'readingRuler'] } },
    ];
    const canonicalAnalysis = atBox.AlloPacketsAtReport.analyzeLearnerSessions('SkyWren', canonicalSessions, {
      student: '5th grade learner',
      environment: 'Chromebook in general education',
      task: 'Compose 3-paragraph science claim',
    });
    expect(canonicalAnalysis.abComparisons.length).toBeGreaterThanOrEqual(1);
    const plaafp = atBox.AlloPacketsAtReport.buildPlaafpSummaryText('SkyWren', canonicalSessions, {
      student: '5th grade learner',
      environment: 'Chromebook in general education',
      task: 'Compose 3-paragraph science claim',
    });
    expect(plaafp).toContain('SkyWren');
    expect(plaafp).toContain('Chromebook in general education');

    const readerBox = { window: {}, self: {}, console, Date, Math, Object, Array, String, Number, Boolean, RegExp, JSON, parseInt, parseFloat, isFinite, isNaN, encodeURIComponent, decodeURIComponent };
    readerBox.window = readerBox;
    readerBox.self = readerBox;
    vm.runInNewContext(read('packets_results_reader.js'), readerBox, { filename: 'packets_results_reader.js' });
    const bpRead = readerBox.AlloPacketResults.readJson({
      kind: 'alloflow-student-backpack/2',
      schemaVersion: 2,
      exportedAt: '2026-12-28T12:00:00Z',
      learner: 'CedarOwl',
      typingSessions: [{ date: '2026-12-28T11:00:00Z', drillId: 'home-row', drillName: 'Home Row', wpm: 27, accuracyPct: 96, durationSec: 120 }],
      stemLabs: [{ toolId: 'graphCalc', toolTitle: 'Graphing Calculator', milestonesDone: 3, milestonesTotal: 4, summary: 'Plotted 3 functions' }],
    });
    expect(bpRead.ok).toBe(true);
    expect(bpRead.sessions.length).toBeGreaterThanOrEqual(2);
    for (const fmt of ['canvas', 'synergy', 'google_classroom', 'schoology', 'infinite_campus']) {
      const csv = readerBox.AlloPacketResults.typingGradebookCsv(bpRead.sessions, { format: fmt });
      expect(csv.length, fmt).toBeGreaterThan(20);
    }

    const vDataBox = { window: {}, globalThis: {}, Object, Array, String, Number, Boolean, RegExp, Date, JSON, Math };
    vDataBox.window = vDataBox;
    vDataBox.globalThis = vDataBox;
    vm.runInNewContext(read('packets_vpat_data.js'), vDataBox, { filename: 'packets_vpat_data.js' });
    const vData = vDataBox.AlloPacketsVpatData;
    expect(vData.WCAG_21_LEVEL_A.length).toBe(30);
    expect(vData.WCAG_21_LEVEL_AA.length).toBe(20);
    expect(vData.WCAG_22_LEVEL_AA.length).toBe(6);
    expect(vData.SDPC_SCHEDULE_B.every((row) => /No \(0\)/i.test(row[1]))).toBe(true);

    const typingVpatHtml = read('packets-typing-vpat.html');
    expect(typingVpatHtml).toContain("style-src 'self'");
    expect(typingVpatHtml).not.toContain("style-src 'self' 'unsafe-inline'");
    expect(typingVpatHtml).not.toMatch(/<style[\s>]/i);
    expect(read('packets-it.html')).not.toContain('The file has had no formal accessibility audit yet.');
    expect(read('without-ai.html')).toContain("connect-src 'none'");
    expect(read('without-ai.html')).toContain('packets-pilot-kit.html');

    // Track D: Unified Offline SW + AEAD crypto hardening
    const unifiedSw = read('packets-offline-sw.js');
    expect(unifiedSw).toContain('alloflow-packets-offline-');
    expect(unifiedSw).toContain('CACHE_PACK');
    expect(unifiedSw).toContain('packets_vpat_data.js');
    expect(unifiedSw).toContain('packets-stem-utils.css');
    expect(unifiedSw).toContain('stem_lab/stem_graph_access.js');

    const qrBox = { window: {}, self: {}, globalThis: {}, Uint8Array, Int32Array, Uint32Array, DataView, ArrayBuffer, Object, Array, String, Number, Boolean, RegExp, Math, JSON, Error, TypeError, TextEncoder, TextDecoder, crypto: globalThis.crypto };
    qrBox.window = qrBox;
    qrBox.self = qrBox;
    qrBox.globalThis = qrBox;
    vm.runInNewContext(read('packets_qr_crypto.js'), qrBox, { filename: 'packets_qr_crypto.js' });
    expect(typeof qrBox.AlloPacketQrCrypto.clearKeyCache).toBe('function');
    const png = qrBox.AlloPacketQrCrypto.qrPngDataUrl('{"k":"tp-qr/1","s":"Test","n":1,"w":25,"b":25,"a":96,"t":"Home Row","sk":[]}', 4);
    expect(png.url).toMatch(/^data:image\/png;base64,/);
  });

  it('verifies Track E Clarity & Polish: calm hero drawers, glare-resistant Turn-In QR, lazy packets_qr_crypto.js, STEM ? help & reset, and truthful Results proof', () => {
    // 1. /vpat and /pilot decluttered hero drawers + synced canonical counts
    const vpatHtml = read('packets-vpat.html');
    expect(vpatHtml).toContain('id="vpat-more-exports"');
    expect(vpatHtml).toContain('vpat-milestones-details');
    const pilotHtml = read('packets-pilot-kit.html');
    expect(pilotHtml).toContain('id="pilot-more-artifacts"');
    expect(pilotHtml).toContain('class="pilot-milestones-details"');
    expect(pilotHtml).toContain('42 views · 17 E2E');

    // 2. Typing Student-First Menu Calm + Glare-Resistant Turn-In QR + Lazy packets_qr_crypto.js
    expect(read('stem_lab/stem_tool_typingpractice.js')).toContain('data-tp-menu-stats-drawer');
    const tpHtml = read('packets-typing.html');
    expect(tpHtml).not.toMatch(/<script[^>]+packets_qr_crypto\.js/i);
    expect(tpHtml).toContain('id="tp-turnin-qr-copy"');
    expect(tpHtml).toContain('id="tp-turnin-qr-student-code"');
    const tpJs = read('packets-typing.js');
    expect(tpJs).toContain('ensureQrCrypto');
    expect(tpJs).toContain("'packets_qr_crypto.js'");

    // 3. 10 STEM shells zero eager packets_qr_crypto.js + universal ? help, Reset workspace, and Copy code fallback
    for (const stemPage of [
      'packets-graphcalc.html', 'packets-algebra.html', 'packets-stats.html', 'packets-calculus.html',
      'packets-physics.html', 'packets-optics.html', 'packets-magnetism.html', 'packets-chemistry.html',
      'packets-genetics.html', 'packets-dna.html',
    ]) {
      expect(read(stemPage), stemPage).not.toMatch(/<script[^>]+packets_qr_crypto\.js/i);
    }
    const stemHostJs = read('packets-stem-host.js');
    expect(stemHostJs).toContain('stem-host-help-btn');
    expect(stemHostJs).toContain('stem-host-reset-btn');
    expect(stemHostJs).toContain('stem-turnin-qr-copy');
    expect(stemHostJs).toContain('ensureQrCrypto');
    expect(stemHostJs).toContain("'packets_qr_crypto.js'");

    // 4. packets-results.html truthful 14-file / 10-script proof text + build_packets_site.cjs RUNTIME registration
    const resHtml = read('packets-results.html');
    expect(resHtml).toContain('fourteen files');
    expect(resHtml).toContain('ten scripts');
    expect(resHtml).toContain('packets_at_report.js');
    const buildJs = read('dev-tools/build_packets_site.cjs');
    expect(buildJs).toContain("'packets_qr_crypto.js'");
  });

  it('verifies Track F upgrades: windowed long-drill rendering, exact lesson progress, full-parity take-home HTML, and check:typing-vpat-wcag npm script', () => {
    // 1. Permanent npm script in package.json
    const pkg = JSON.parse(read('package.json'));
    expect(pkg.scripts['check:typing-vpat-wcag']).toBe('node dev-tools/check_typing_and_vpat_wcag.cjs');

    // 2. Windowed rendering, exact progress & staged lesson content in stem_tool_typingpractice.js
    const tpToolJs = read('stem_lab/stem_tool_typingpractice.js');
    expect(tpToolJs).toContain('data-tp-windowed');
    expect(tpToolJs).toContain('data-tp-lesson-stage');
    expect(tpToolJs).toContain('typingPracticeLessonName(typingPracticeActiveLesson(state))');
    expect(tpToolJs).toContain("Math.min(typedLength, targetLength) + ' / ' + targetLength");
    expect(tpToolJs).toContain("['newKeyReps', 'bigrams', 'words', 'sentence']");
    expect(tpToolJs).toContain('typingPracticeLessonStepText(lesson, step, seed, step');
    expect(tpToolJs).not.toContain('lessonPct < 65');

    // 3. Full-parity offline take-home HTML packet (Backspace, errorMode, IEP goals, tp-qr/1 copy, JSON export)
    const dom = new JSDOM(read('packets-typing.html'), {
      url: 'https://school.example.org/packets-typing.html#student=CedarOwl',
      runScripts: 'outside-only',
    });
    const { window } = dom;
    window.matchMedia = () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} });
    for (const rel of [
      'packets-page.js',
      'vendor/react.production.min.js',
      'vendor/react-dom.production.min.js',
      'packets_runtime/stem_lab/stem_tool_typingpractice.js',
      'packets-typing.js',
    ]) {
      window.eval(read(rel));
    }
    window.AlloPacketsTypingHost.boot();
    const takeHome = window.AlloPacketsTypingHost.buildStandaloneTakeHomeTypingHtml({
      student: 'CedarOwl <script>x</script>',
      preset: 'dyslexia',
      layout: 'qwerty-us',
      errorMode: 'flow',
      wpmGoal: 28,
      accGoal: 94,
      text: 'Hi ok!',
    });
    expect(takeHome).toContain("default-src 'none'");
    expect(takeHome).toContain('CedarOwl');
    expect(takeHome).not.toContain('<script>x</script>');
    expect(takeHome).toContain('tp-qr/1');
    expect(takeHome).toContain('alloflow-packets-typing-session');
    expect(takeHome).toContain('28');
    expect(takeHome).toContain('94');

    // Execute generated take-home HTML in JSDOM: mistype -> Backspace -> type correctly -> complete
    const thDom = new JSDOM(takeHome, { runScripts: 'dangerously' });
    const promptEl = thDom.window.document.getElementById('prompt');
    for (const k of ['H', 'x', 'Backspace', 'i', ' ', 'o', 'k', '!']) {
      promptEl.dispatchEvent(new thDom.window.KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }));
    }
    expect(thDom.window.document.getElementById('done').hidden).toBe(false);
    expect(thDom.window.document.getElementById('save-btn').hidden).toBe(false);
    expect(thDom.window.document.getElementById('copy-qr-btn').hidden).toBe(false);
    const qrPayload = JSON.parse(thDom.window.document.getElementById('qr-code-out').value);
    expect(qrPayload.k).toBe('tp-qr/1');
  });

  it('verifies Track G upgrades: Typing pacing sparkline & focus pill, STEM cross-lab CSV handoff, QR zero-storage roster check-off, and canonical 42/12/385 VPAT counts', () => {
    // 1. Typing post-drill WPM rhythm sparkline & focused-practice target-key pill
    const tpToolJs = read('stem_lab/stem_tool_typingpractice.js');
    expect(tpToolJs).toContain('data-tp-pacing-chart');
    expect(tpToolJs).toContain('data-tp-focus-targets');

    // 2. STEM Cross-Lab CSV handoff builder + receiving banner actions
    const stemHostJs = read('packets-stem-host.js');
    expect(stemHostJs).toContain('buildCrossLabCsv');
    expect(stemHostJs).toContain('stem-handoff-copy-csv');
    expect(stemHostJs).toContain('stem-handoff-download-csv');
    const stemDom = new JSDOM(read('packets-physics.html'), {
      url: 'https://school.example.org/packets-physics.html#student=CsvFox',
      runScripts: 'outside-only',
    });
    stemDom.window.matchMedia = () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} });
    stemDom.window.eval(read('vendor/react.production.min.js'));
    stemDom.window.eval(read('vendor/react-dom.production.min.js'));
    stemDom.window.StemLab = { tools: { physics: { render: () => null } } };
    stemDom.window.eval(read('packets-stem-host.js'));
    stemDom.window.document.dispatchEvent(new stemDom.window.Event('DOMContentLoaded'));
    stemDom.window.dispatchEvent(new stemDom.window.Event('load'));
    const csv = stemDom.window.AlloPacketsStemHost.buildCrossLabCsv('physics', 'Physics Lab', {
      runs: [{ angle: 45, velocity: 20, range: 40.8, maxHeight: 10.2, airResist: false }],
    });
    expect(csv).toContain('Trial,Launch Angle / Speed,Range / Peak Height,Effect of Gravity or Drag');
    expect(csv).toContain('45° @ 20 m/s');
    expect(csv).toContain('Range 40.8 m, Peak 10.2 m');
    const fallbackCsv = stemDom.window.AlloPacketsStemHost.buildCrossLabCsv('statsLab', 'Statistics & Data Lab', {}, 'Mean 12.4');
    expect(fallbackCsv).toContain('Mean 12.4');

    // 3. Turn-In QR Class Roster Check-Off Drawer (zero localStorage, strict CSP, zero inline style)
    const qrHtml = read('packets-qr.html');
    expect(qrHtml).toContain("style-src 'self'");
    expect(qrHtml).not.toMatch(/\sstyle=/i);
    expect(qrHtml).toContain('id="qr-roster-drawer"');
    expect(qrHtml).toContain('id="qr-roster-input"');
    expect(qrHtml).toContain('id="qr-roster-summary"');
    expect(qrHtml).toContain('id="qr-roster-missing"');
    expect(qrHtml).toContain('id="qr-roster-scanned"');
    const qrDom = new JSDOM(qrHtml, {
      url: 'https://school.example.org/packets-qr.html',
      runScripts: 'outside-only',
    });
    for (const rel of [
      'packets_studio_helpers.js',
      'packets_qr_crypto.js',
      'word_sounds_take_home_loader.js',
      'packets_zip.js',
      'packets_handoff.js',
      'packets-qr.js',
    ]) {
      qrDom.window.eval(read(rel));
    }
    qrDom.window.document.dispatchEvent(new qrDom.window.Event('DOMContentLoaded'));
    const qrTools = qrDom.window.AlloPacketQrTools;
    expect(typeof qrTools.parseRosterCheckoffList).toBe('function');
    expect(typeof qrTools.updateRosterCheckoff).toBe('function');
    expect(qrTools.parseRosterCheckoffList('\uFEFFstudent_code,period\nBlueFox,1\nCedarJay,1\nbluefox,1\nMissingOwl,2')).toEqual(['BlueFox', 'CedarJay', 'MissingOwl']);
    const rosterInput = qrDom.window.document.getElementById('qr-roster-input');
    rosterInput.value = 'BlueFox\nCedarJay\nMissingOwl';
    rosterInput.dispatchEvent(new qrDom.window.Event('input', { bubbles: true }));
    expect(qrDom.window.document.getElementById('qr-roster-summary').textContent).toContain('0 / 3');
    expect(qrDom.window.document.getElementById('qr-roster-missing').textContent).toContain('MissingOwl');
    expect(qrDom.window.localStorage.length).toBe(0);

    // 4. Canonical VPAT & Pilot metrics (42 views / 12 E2E / 385 SC 2.5.8 target checks)
    const vDataBox = { window: {}, globalThis: {}, Object, Array, String, Number, Boolean, RegExp, Date, JSON, Math };
    vDataBox.window = vDataBox;
    vDataBox.globalThis = vDataBox;
    vm.runInNewContext(read('packets_vpat_data.js'), vDataBox, { filename: 'packets_vpat_data.js' });
    expect(vDataBox.AlloPacketsVpatData.AUDIT_METRICS).toMatchObject({
      views: 42,
      violations: 0,
      pageErrors: 0,
      targetSizeChecks: 395,
      liveE2eFlows: 17,
    });
    const vpatDom = new JSDOM(read('packets-vpat.html'), { url: 'https://school.example.org/packets-vpat.html' });
    const vpatBox = {
      window: vpatDom.window,
      document: vpatDom.window.document,
      URL: vpatDom.window.URL,
      Blob: vpatDom.window.Blob,
      Object, Array, String, Number, Boolean, RegExp, Date, JSON, Math, setTimeout,
    };
    vm.runInNewContext(read('packets_vpat_data.js'), vpatBox, { filename: 'packets_vpat_data.js' });
    vm.runInNewContext(read('packets-vpat.js'), vpatBox, { filename: 'packets-vpat.js' });
    expect(vpatDom.window.AlloPacketsVpatTools.buildComplianceManifest().liveWcagAudit).toMatchObject({
      views: 42,
      violations: 0,
      pageErrors: 0,
      targetSizeChecks: 395,
      liveE2eFlows: 17,
    });
  });

  it('verifies Track H upgrades: ES/FR/DE World-Language Diacritic Bar, Printable Student Cross-Domain Growth Summary, and Projector Quick-Picks + Opt-In Calm Chime', () => {
    // 1. #81: Universal World-Language & DLI Diacritic Bar (ES / FR / DE) in stem_tool_typingpractice.js
    const tpSrc = read('stem_lab/stem_tool_typingpractice.js');
    expect(tpSrc).toContain('FRENCH_US_INTL_COMBOS');
    expect(tpSrc).toContain('GERMAN_US_INTL_COMBOS');
    expect(tpSrc).toContain('WORLD_US_INTL_COMBOS');
    expect(tpSrc).toContain('data-tp-accent-lang');
    const detectMatch = tpSrc.match(/function typingPracticeDetectAccentLang\([\s\S]*?\n  \}/);
    expect(detectMatch).not.toBeNull();
    const detectFn = vm.runInNewContext(`(${detectMatch[0]})`, {});
    expect(detectFn('Mañana es un buen día', null, '')).toBe('es');
    expect(detectFn('Les élèves étudient à la bibliothèque', null, '')).toBe('fr');
    expect(detectFn('Die Straße führt über große Brücken', null, '')).toBe('de');
    expect(detectFn('The quick brown fox jumps over the lazy dog', null, '')).toBe('');
    expect(detectFn('plain text', { id: 'es-accents' }, '')).toBe('es');

    // 2. #82: Printable Student Cross-Domain Growth Summary in packets-my-progress.html & packets-my-progress.js
    const bpHtml = read('packets-my-progress.html');
    expect(bpHtml).toContain("style-src 'self'");
    expect(bpHtml).not.toMatch(/\sstyle=/i);
    expect(bpHtml).toContain('id="print-growth-summary"');
    const bpMod = { exports: {} };
    const bpBox = {
      module: bpMod,
      exports: bpMod.exports,
      window: {},
      globalThis: {},
      Object, Array, String, Number, Boolean, RegExp, Date, JSON, Math, isFinite, isNaN,
    };
    bpBox.window = bpBox;
    bpBox.globalThis = bpBox;
    vm.runInNewContext(read('packets-my-progress.js'), bpBox, { filename: 'packets-my-progress.js' });
    const buildGrowth = bpMod.exports.buildStudentGrowthSummaryHtml;
    expect(typeof buildGrowth).toBe('function');
    const growthHtml = buildGrowth(
      {
        snapshot: { learner: 'RiverFox <script>alert(1)</script><img src=x onerror=1>', sessionCount: 5, mathSessionCount: 3, totalMinutesLabel: '42 min' },
        guidedPathway: { latestStep: 4 },
        strandList: [{ label: 'Fluency', sessions: 3, firstTryPct: 92 }],
      },
      {
        learner: 'RiverFox',
        masteryTier: 4,
        proficiency: 'Proficient',
        bestWpm: 31,
        avgAccuracy: 97,
        weekMinutes: 25,
        sessionsCount: 6,
      },
      [{ id: 'chemBalance', label: 'Chemistry Lab' }]
    );
    expect(growthHtml).toContain("default-src 'none'");
    expect(growthHtml).toContain("script-src 'none'");
    expect(growthHtml).toContain('RiverFox &lt;script&gt;alert(1)&lt;/script&gt;&lt;img src=x onerror=1&gt;');
    expect(growthHtml).not.toContain('<script>alert(1)</script>');
    expect(growthHtml).not.toContain('<img src=x onerror=1>');
    expect(growthHtml).toContain('Reading sessions completed: 5');
    expect(growthHtml).toContain('Tier 4 of 8');
    expect(growthHtml).toContain('31 WPM');
    expect(growthHtml).toContain('97%');
    expect(growthHtml).toContain('25 min');
    expect(growthHtml).toContain('Chemistry Lab');
    expect(growthHtml).toContain('no accounts');

    // 3. #84: Projector 4 Daily Quick-Pick Chips + Opt-In Singing-Bowl Chime (OFF by default)
    const projHtml = read('packets-projector.html');
    expect(projHtml).toContain("style-src 'self'");
    expect(projHtml).not.toMatch(/\sstyle=/i);
    expect(projHtml).toContain('id="proj-quick-picks"');
    expect(projHtml).toContain('id="proj-chime-opt"');
    const projDom = new JSDOM(projHtml, { url: 'https://school.example.org/packets-projector.html' });
    const projDoc = projDom.window.document;
    const projBox = {
      window: projDom.window,
      document: projDoc,
      URL: projDom.window.URL,
      Blob: projDom.window.Blob,
      URLSearchParams: projDom.window.URLSearchParams,
      Object, Array, String, Number, Boolean, RegExp, Math, Date, JSON, isFinite, encodeURIComponent, decodeURIComponent, setInterval, clearInterval, setTimeout, clearTimeout,
    };
    vm.runInNewContext(read('packets_qr_crypto.js'), projBox, { filename: 'packets_qr_crypto.js' });
    vm.runInNewContext(read('packets-projector.js'), projBox, { filename: 'packets-projector.js' });
    expect(projDoc.querySelectorAll('#proj-quick-picks .proj-quick-chip').length).toBe(4);
    expect(projDoc.getElementById('proj-chime-opt').checked).toBe(false);
    projDoc.querySelector('[data-proj-pick="dli-15"]').click();
    expect(projDoc.getElementById('proj-bilingual-btn').getAttribute('aria-pressed')).toBe('true');
    expect(projDoc.getElementById('proj-timer-display').textContent).toBe('15:00');
    projDoc.querySelector('[data-proj-pick="chem-20"]').click();
    expect(projDoc.getElementById('proj-timer-display').textContent).toBe('20:00');
    expect(projDoc.getElementById('proj-station').value).toContain('packets-chemistry.html');
    expect(typeof projDom.window.AlloPacketsProjector.playCalmChime).toBe('function');
    // Without AudioContext in JSDOM, playCalmChime must fail gracefully without throwing
    expect(() => projDom.window.AlloPacketsProjector.playCalmChime()).not.toThrow();
  });

  it('verifies Track I upgrades: Typing summary shortcuts & interactive A-Z ribbon, STEM #mode= fixes & CER dialog & lazy suite QR, QR/SETT/Deck/Desk-Cards/Backpack, and 13-lang VPAT/Pilot permalinks', () => {
    // 1. #107 Typing UX: summary N/R/M shortcuts + clickable A-Z ribbon with theme-safe palette.onAccent
    const tpSrc = read('stem_lab/stem_tool_typingpractice.js');
    expect(tpSrc).toContain('data-tp-summary-shortcuts');
    expect(tpSrc).toContain('Enter or Alt+N · Continue   Alt+R · Retry   Alt+M · Menu');
    expect(tpSrc).toContain('Enter · Progress   Alt+M · Menu');
    expect(tpSrc).toContain('continueSummary(activeSum)');
    expect(tpSrc).toContain('!activeSum.drillId || activeSum.probe');
    expect(tpSrc).toContain('data-tp-ribbon-key');
    expect(tpSrc).toContain('focusPinKey');
    expect(tpSrc).toContain('palette.onAccent');

    // 2. #109 STEM Labs: 5-lab #mode= deep-link alignment, live milestone pill, #stem-cer-dialog, lazy packets_qr_crypto.js on Suite
    const suiteHtml = read('packets-stem-suite.html');
    expect(suiteHtml).not.toMatch(/<script[^>]+packets_qr_crypto\.js/i);
    expect(suiteHtml).not.toMatch(/\sstyle=/i);
    const suiteJs = read('packets-stem-suite.js');
    expect(suiteJs).toContain('ensureQrCrypto');
    expect(suiteJs).toContain("'packets_qr_crypto.js'");
    expect(suiteJs).toContain('CCSS HSF-IF · Audio Graph');
    const stemHostJs = read('packets-stem-host.js');
    expect(stemHostJs).toContain('stem-cer-dialog');
    expect(stemHostJs).toContain('milestones');
    const stemDom = new JSDOM(read('packets-physics.html'), {
      url: 'https://school.example.org/packets-physics.html#student=ModeFox',
      runScripts: 'outside-only',
    });
    stemDom.window.matchMedia = () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} });
    stemDom.window.eval(read('vendor/react.production.min.js'));
    stemDom.window.eval(read('vendor/react-dom.production.min.js'));
    stemDom.window.StemLab = { tools: { physics: { render: () => null } } };
    stemDom.window.eval(read('packets-stem-host.js'));
    stemDom.window.document.dispatchEvent(new stemDom.window.Event('DOMContentLoaded'));
    stemDom.window.dispatchEvent(new stemDom.window.Event('load'));
    const applyOverrides = stemDom.window.AlloPacketsStemHost.applyLaunchOverrides;
    expect(typeof applyOverrides).toBe('function');
    expect(applyOverrides('statsLab', {}, { mode: 'compare' })).toMatchObject({ mode: 'test', selectedTest: 'ttest_independent' });
    expect(applyOverrides('punnett', {}, { mode: 'pedigree' })).toMatchObject({ subtool: 'pedigree' });
    expect(applyOverrides('algebraCAS', {}, { mode: 'factor' })).toMatchObject({ tab: 'solve', mode: 'factor' });
    expect(applyOverrides('physics', {}, { mode: 'missions' })).toMatchObject({ tab: 'missions' });
    expect(applyOverrides('chemBalance', {}, { mode: 'types' })).toMatchObject({ subtool: 'reactions' });

    // 3. #108 Teacher Ops: QR Roster import/Copy missing/Packets-waiting.txt, Multi-Station Deck poster, Desk-Cards 10-col CSV + supports
    const qrHtml = read('packets-qr.html');
    expect(qrHtml).toContain('id="qr-roster-import-btn"');
    expect(qrHtml).toContain('id="qr-roster-file"');
    expect(qrHtml).toContain('id="qr-roster-copy-missing"');
    const qrJs = read('packets-qr.js');
    expect(qrJs).toContain('Packets-waiting.txt');
    expect(qrJs).toContain('expectedRoster');

    const projDom = new JSDOM(read('packets-projector.html'), { url: 'https://school.example.org/packets-projector.html' });
    const projBox = {
      window: projDom.window,
      document: projDom.window.document,
      URL: projDom.window.URL,
      Blob: projDom.window.Blob,
      URLSearchParams: projDom.window.URLSearchParams,
      Object, Array, String, Number, Boolean, RegExp, Math, Date, JSON, isFinite, encodeURIComponent, decodeURIComponent, setInterval, clearInterval, setTimeout, clearTimeout,
    };
    vm.runInNewContext(read('packets_qr_crypto.js'), projBox, { filename: 'packets_qr_crypto.js' });
    vm.runInNewContext(read('packets-projector.js'), projBox, { filename: 'packets-projector.js' });
    projDom.window.document.getElementById('proj-deck-toggle').click();
    const deckPoster = projDom.window.AlloPacketsProjector.buildPosterHtml();
    expect((deckPoster.match(/data:image\/png;base64,/g) || []).length).toBeGreaterThanOrEqual(2);

    const dcHtml = read('packets-desk-cards.html');
    expect(dcHtml).toContain('id="dc-download-csv-template"');
    expect(dcHtml).not.toMatch(/\sstyle=/i);
    const dcDom = new JSDOM(dcHtml, { url: 'https://school.example.org/packets-desk-cards.html' });
    const dcBox = {
      window: dcDom.window,
      document: dcDom.window.document,
      localStorage: dcDom.window.localStorage,
      URL: dcDom.window.URL,
      Blob: dcDom.window.Blob,
      Object, Array, String, Number, Boolean, RegExp, Math, Date, JSON, isFinite, encodeURIComponent, setTimeout,
    };
    vm.runInNewContext(read('packets_qr_crypto.js'), dcBox, { filename: 'packets_qr_crypto.js' });
    dcDom.window.AlloPacketQrCrypto = dcBox.window.AlloPacketQrCrypto;
    vm.runInNewContext(read('packets-desk-cards.js'), dcBox, { filename: 'packets-desk-cards.js' });
    const tmpl = dcDom.window.AlloPacketsDeskCards.buildBlankCsvTemplate();
    expect(tmpl).toContain('code,wpm_goal,acc_goal,preset,layout,band,drill_lang,home_lang,group,supports');
    const parsed = dcDom.window.AlloPacketsDeskCards.parseRosterEntries(
      'code,wpm_goal,acc_goal,preset,layout,band,drill_lang,home_lang,group,supports\nSkyOwl,24,94,dyslexia,qwerty-us,3-5,en,es,Group A,ruler|switchScan'
    );
    expect(parsed[0].supports).toEqual(['ruler', 'switchScan']);
    expect(dcDom.window.localStorage.length).toBe(0);

    // 4. #111 Data & RTI: SETT bundle persistence, CSV + Packets-waiting.txt on Results (zero \bAI\b / unsafe sinks), Backpack More drawer + 13-lang RTL caregiver note
    const resHtml = read('packets-results.html');
    expect(resHtml).toMatch(/id="returns-file"[^>]*\.csv/);
    const resJs = read('packets-results.js');
    expect(resJs).toContain('settContextByLearner');
    expect(resJs).toContain('Packets-waiting.txt');
    expect(resJs).toContain('expectedRoster');
    expect(resJs).not.toMatch(/\bAI\b/);
    expect(resJs).not.toMatch(/innerHTML|outerHTML|insertAdjacentHTML|document\.write/);

    const bpHtml = read('packets-my-progress.html');
    expect(bpHtml).toContain('id="more-exports-menu"');
    expect(bpHtml).toContain('id="growth-summary-lang"');
    expect(bpHtml).not.toMatch(/\sstyle=/i);
    const bpMod = { exports: {} };
    const bpBox = {
      module: bpMod,
      exports: bpMod.exports,
      window: {},
      globalThis: {},
      Object, Array, String, Number, Boolean, RegExp, Date, JSON, Math, isFinite, isNaN,
    };
    bpBox.window = bpBox;
    bpBox.globalThis = bpBox;
    vm.runInNewContext(read('packets-my-progress.js'), bpBox, { filename: 'packets-my-progress.js' });
    const arGrowth = bpMod.exports.buildStudentGrowthSummaryHtml(
      { snapshot: { learner: 'CedarJay', sessionCount: 2 } },
      null,
      [],
      { lang: 'ar' }
    );
    expect(arGrowth).toContain('dir="rtl"');

    // 5. #110 District Wedge: 13-lang family picker + dual toggle, zero-storage committee permalink, synced packets-it.html (12 E2E / 389 SC 2.5.8)
    const vpatHtml = read('packets-vpat.html');
    expect(vpatHtml).toContain('id="vpat-family-dual"');
    expect(vpatHtml).toContain('value="fa"');
    expect(vpatHtml).toContain('value="uk"');
    const pilotHtml = read('packets-pilot-kit.html');
    expect(pilotHtml).toContain('id="pilot-hero-zip-btn"');
    expect(pilotHtml).toContain('id="pilot-copy-permalink-btn"');
    expect(pilotHtml).toContain('id="pilot-family-dual"');
    expect(pilotHtml).toContain('value="fa"');
    const pilotDom = new JSDOM(pilotHtml, {
      url: 'https://school.example.org/packets-pilot-kit.html#district=Cedar%20Unified&students=8000&spend=12&tier=under50k',
    });
    const pilotBox = {
      window: pilotDom.window,
      document: pilotDom.window.document,
      localStorage: pilotDom.window.localStorage,
      URL: pilotDom.window.URL,
      Blob: pilotDom.window.Blob,
      URLSearchParams: pilotDom.window.URLSearchParams,
      Object, Array, String, Number, Boolean, RegExp, Date, JSON, Math, isFinite, encodeURIComponent, decodeURIComponent, setTimeout,
    };
    vm.runInNewContext(read('packets_vpat_data.js'), pilotBox, { filename: 'packets_vpat_data.js' });
    vm.runInNewContext(read('packets-pilot-kit.js'), pilotBox, { filename: 'packets-pilot-kit.js' });
    expect(pilotDom.window.document.getElementById('pilot-district').value).toBe('Cedar Unified');
    expect(pilotDom.window.document.getElementById('pilot-students').value).toBe('8000');
    expect(pilotDom.window.localStorage.length).toBe(0);

    const itHtml = read('packets-it.html');
    expect(itHtml).toContain('17 live E2E flows');
    expect(itHtml).toContain('395');
    expect(itHtml).not.toContain('packets-fonts.css');
  });

  it('verifies Track J security, AT/WCAG 2.2, STEM CER/Console pipeline, offline SW parity, and fold polish', () => {
    // 1. #132 & #135 & #136: OWASP CSV formula-injection sanitization across STEM, Console, VPAT, and VPAT Data
    const owaspRe = '/^(?:[\\t\\r\\n\\v\\f\\u00A0\\uFEFF ]*[=+\\-@|]|[\\t\\r\\n])/';
    for (const rel of ['packets-stem-host.js', 'packets-district-console.js', 'packets-vpat.js', 'packets_vpat_data.js']) {
      expect(read(rel), rel).toContain(owaspRe);
    }
    const stemDom = new JSDOM(read('packets-physics.html'), {
      url: 'https://school.example.org/packets-physics.html#student=CsvSecFox',
      runScripts: 'outside-only',
    });
    stemDom.window.matchMedia = () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} });
    stemDom.window.eval(read('vendor/react.production.min.js'));
    stemDom.window.eval(read('vendor/react-dom.production.min.js'));
    stemDom.window.StemLab = { tools: { physics: { render: () => null } } };
    stemDom.window.eval(read('packets-stem-host.js'));
    stemDom.window.document.dispatchEvent(new stemDom.window.Event('DOMContentLoaded'));
    const safeCsv = stemDom.window.AlloPacketsStemHost.buildCrossLabCsv('statsLab', 'Stats Lab', {}, ' =HYPERLINK("http://evil")');
    expect(safeCsv).toContain("\"' =HYPERLINK");

    // 2. #136: STEM domain='stem' + stemMetrics.cer preserved through packets_results_reader.js:finish() + tp-qr/1 ac -> accommodationsUsed
    const readerBox = { window: {}, self: {}, console, Date, Math, Object, Array, String, Number, Boolean, RegExp, JSON, parseInt, parseFloat, isFinite, isNaN, encodeURIComponent, decodeURIComponent };
    readerBox.window = readerBox;
    readerBox.self = readerBox;
    vm.runInNewContext(read('packets_results_reader.js'), readerBox, { filename: 'packets_results_reader.js' });
    const stemRead = readerBox.AlloPacketResults.readJson({
      kind: 'alloflow-packets-stem-session',
      schemaVersion: 1,
      toolId: 'physics',
      toolTitle: 'Physics Lab',
      learner: 'CerFox',
      exportedAt: '2026-12-28T12:00:00Z',
      milestonesDone: 4,
      milestonesTotal: 5,
      summary: 'Launched 4 trials',
      cer: { claim: '45 degrees maximizes range.', evidence: 'Range peaked at 40.8 m.', reasoning: 'Horizontal and vertical components balance.' },
    });
    expect(stemRead.ok).toBe(true);
    expect(stemRead.sessions[0].domain).toBe('stem');
    expect(stemRead.sessions[0].stemMetrics).toMatchObject({
      toolId: 'physics',
      milestonesDone: 4,
      cer: { claim: '45 degrees maximizes range.' },
    });
    const tpQrRead = readerBox.AlloPacketResults.readJson({
      k: 'tp-qr/1', s: 'AtFox', n: 2, w: 28, b: 31, a: 96, t: 'Home Row', sk: ['r', 't'], ac: ['Lexend Font', '3-Line Reading Ruler'],
    });
    expect(tpQrRead.ok).toBe(true);
    expect(tpQrRead.sessions[0].typingMetrics.accommodationsUsed).toEqual(['Lexend Font', '3-Line Reading Ruler']);

    // 3. #136: District Console Backpack v2 unpack + STEM minutes separated from Reading + slowKeys + IEP SETT Section 5 AT
    const consoleJs = read('packets-district-console.js');
    expect(consoleJs).toContain('alloflow-student-backpack/2');
    expect(consoleJs).toContain('isStemSession');
    expect(consoleJs).toContain('slowKeys');
    expect(consoleJs).toContain('accommodationsUsed');
    const resultsJs = read('packets-results.js');
    expect(resultsJs).toContain('CER_Claim');
    expect(resultsJs).toContain('data-stem-cer');
    expect(resultsJs).not.toMatch(/\bAI\b/);
    expect(resultsJs).not.toMatch(/innerHTML|outerHTML|insertAdjacentHTML|document\.write/);
    expect(read('packets_results_reader.js')).not.toMatch(/\bAI\b/);

    // 4. #132 & #133: WCAG 2.1.4 Alt+N/R/M + locked A-Z role="img" + #tp-turnin-qr-panel doc-Escape + #stem-reset-dialog cancel & zero aria-pressed
    const tpSrc = read('stem_lab/stem_tool_typingpractice.js');
    expect(tpSrc).toContain('Alt+N Next · Alt+R Retry · Alt+M Menu');
    expect(tpSrc).toContain("role: 'img'");
    const tpHostJs = read('packets-typing.js');
    expect(tpHostJs).toContain('closeTurninQr');
    expect(tpHostJs).toContain('ac:');
    expect(read('packets-typing.css')).toContain('forced-color-adjust: none');
    const stemHostJs = read('packets-stem-host.js');
    expect(stemHostJs).toContain('stem-reset-dialog-desc');
    expect(stemHostJs).toContain('stem-host-btn-primary');
    expect(stemHostJs).not.toMatch(/#stem-cer-print-btn[\s\S]{0,80}aria-pressed/);

    // 5. #134: Projector zero --paper/--tint + no aria-live on timer card + QR semantic <ul>/<li> + collapsible #unlock-box
    const projCss = read('packets-projector.css');
    expect(projCss).not.toContain('var(--paper');
    expect(projCss).not.toContain('var(--tint');
    expect(projCss).toContain('var(--surface');
    expect(read('packets-projector.html')).not.toMatch(/class="proj-timer-card"[^>]*aria-live/);
    expect(read('packets-projector.js')).toContain('revokeObjectURL');
    const qrHtml = read('packets-qr.html');
    expect(qrHtml).toContain('<ul id="qr-roster-missing"');
    expect(qrHtml).toContain('<ul id="qr-roster-scanned"');
    expect(qrHtml).toMatch(/<details[^>]+id="unlock-box"/);
    expect(qrHtml).not.toMatch(/id="qr-roster-summary"[^>]*aria-live/);

    // 6. #135: Typing VPAT .vpat-actions placed above .vpat-meta + ensureStrictDocCsp + 390 sync
    const typingVpatHtml = read('packets-typing-vpat.html');
    expect(typingVpatHtml.indexOf('class="vpat-actions"')).toBeLessThan(typingVpatHtml.indexOf('class="vpat-meta"'));
    expect(read('packets-vpat.js')).toContain('ensureStrictDocCsp');
    expect(read('packets-pilot-kit.js')).toContain('ensureStrictDocCsp');

    // 7. #131: Offline SW precache packets_mailbox_lite_turnin.js & build_packets_site.cjs RUNTIME['packets-stem-suite.js']
    expect(read('packets-offline-sw.js')).toContain("CACHE_PREFIX + 'v3'");
    expect(read('packets-offline-sw.js')).toContain('packets_mailbox_lite_turnin.js');
    expect(read('packets-stem-sw.js')).toContain('packets-stem-utils.css');
    expect(read('packets-stem-sw.js')).toContain('packets_vpat_data.js');
    expect(read('packets-typing-sw.js')).toContain('packets_vpat_data.js');
    expect(read('dev-tools/build_packets_site.cjs')).toContain("'packets-stem-suite.js'");
  });

  it('verifies Track K upgrades: Typing Finger Mastery/Ruler/autoPrint, universal Print & Dark/HC CSS, packets-open focus/12s, Console Tablist/WCAG 2.1.4, and 6-lab STEM CER/CSV extractors', () => {
    // 1. #153 Typing UX: typingPracticeFingerMastery() unwraps { v: 1, keys } + ewmaErrRate, container-only Reading-Ruler scroll, openSafePopup autoPrint, @media print
    const tpSrc = read('stem_lab/stem_tool_typingpractice.js');
    expect(tpSrc).toContain('shell.clientHeight');
    expect(tpSrc).toContain('TYPING_PRACTICE_LESSONS.length');
    expect(read('packets-typing.js')).toContain('autoPrint');
    const tpDom = new JSDOM(read('packets-typing.html'), {
      url: 'https://school.example.org/packets-typing.html',
      runScripts: 'outside-only',
    });
    tpDom.window.matchMedia = () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} });
    tpDom.window.eval(read('vendor/react.production.min.js'));
    tpDom.window.eval(read('vendor/react-dom.production.min.js'));
    tpDom.window.eval(read('stem_lab/stem_tool_typingpractice.js'));
    const fm = tpDom.window.AlloTypingPracticeHubSync.fingerMastery({
      v: 1,
      keys: {
        a: { attempts: 20, errors: 4, ewmaMs: 180 },
        j: { attempts: 18, ewmaErrRate: 0.1667, ewmaMs: 150 },
      },
      bigrams: {},
    }, 'qwerty-us');
    expect(fm.leftHand.attempts).toBe(20);
    expect(fm.rightHand.attempts).toBe(18);
    expect(fm.leftHand.accuracyPct).toBe(80);
    expect(fm.rightHand.accuracyPct).toBe(83);

    // 2. #153-#157: Universal @media print & zero undefined --paper/--tint tokens
    for (const cssFile of [
      'packets-typing.css', 'packets-vpat.css', 'packets-pilot-kit.css',
      'packets-projector.css', 'packets-desk-cards.css', 'packets-open.css',
      'packets-stem-host.css', 'packets-district-console.css',
    ]) {
      expect(read(cssFile), cssFile).toContain('@media print');
    }
    for (const cssFile of ['packets-pilot-kit.css', 'packets-district-console.css', 'packets-projector.css', 'packets-desk-cards.css']) {
      const c = read(cssFile);
      expect(c, cssFile).not.toContain('var(--paper');
      expect(c, cssFile).not.toContain('var(--tint');
    }

    // 3. #155: packets-open.html/.js label semantics, immediate focus into #run, 12000ms close timeout, focusAfterStop
    const openHtml = read('packets-open.html');
    expect(openHtml).not.toMatch(/id="progress-opt-in"[^>]*aria-label=/);
    const openJs = read('packets-open.js');
    expect(openJs).toContain('12000');
    expect(openJs).toContain('focusAfterStop');

    // 4. #156: District Console roving-tabindex tablist, 3 keyboard-scrollable role="region" tables, labeled #dc-oral-note, zero Spacebar hijack & Alt+ WCAG 2.1.4
    const dcHtml = read('packets-district-console.html');
    expect(dcHtml).toContain('aria-controls=');
    expect((dcHtml.match(/class="dc-table-wrap"[^>]*tabindex="0"[^>]*role="region"/g) || []).length).toBeGreaterThanOrEqual(3);
    expect(dcHtml).toMatch(/id="dc-oral-note"[^>]*aria-label=/);
    const dcJs = read('packets-district-console.js');
    expect(dcJs).toContain('ArrowRight');
    expect(dcJs).toContain('ev.altKey');

    // 5. #157: STEM universal Dark/HC utilities + 6-lab CER/CSV extractors (physics, punnett, opticsLab, algebraCAS, statsLab, calculus — zero "[object Object]")
    const stemUtilsCss = read('packets-stem-utils.css');
    expect(stemUtilsCss).toContain('.theme-dark #stem-standalone-root');
    expect(stemUtilsCss).toContain('.theme-contrast #stem-standalone-root');
    expect(read('packets-stem-host.css')).toContain('[data-tool-id="dnaLab"]');
    expect(read('packets-stem-host.css')).toContain('[data-tool-id="algebraCAS"]');

    const stemDom = new JSDOM(read('packets-physics.html'), {
      url: 'https://school.example.org/packets-physics.html#student=CerCheckFox',
      runScripts: 'outside-only',
    });
    stemDom.window.matchMedia = () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} });
    stemDom.window.eval(read('vendor/react.production.min.js'));
    stemDom.window.eval(read('vendor/react-dom.production.min.js'));
    stemDom.window.StemLab = { tools: { physics: { render: () => null } } };
    stemDom.window.eval(read('packets-stem-host.js'));
    stemDom.window.document.dispatchEvent(new stemDom.window.Event('DOMContentLoaded'));
    const hostApi = stemDom.window.AlloPacketsStemHost;

    const physCsv = hostApi.buildCrossLabCsv('physics', 'Physics Lab', {
      runs: [{ angle: 45, vel: 25, range: 63.8, maxH: 15.9, drag: true }],
    });
    expect(physCsv).toContain('45° @ 25 m/s');
    expect(physCsv).toContain('Peak 15.9 m');
    expect(physCsv).toContain('Air resistance ON');

    const opticsCsv = hostApi.buildCrossLabCsv('opticsLab', 'Optics Lab', {
      opTrialRuns: { lens: [{ setup: { focal: 12, dist: 24 }, result: 'Real inverted image' }] },
    });
    expect(opticsCsv).not.toContain('[object Object]');
    expect(opticsCsv).toContain('focal=12');

    const algCsv = hostApi.buildCrossLabCsv('algebraCAS', 'Algebra Lab', {
      history: [{ expr: 'x^2 - 9', mode: 'factor', result: '(x - 3)(x + 3)' }],
    });
    expect(algCsv).toContain('factor');

    const statsCsv = hostApi.buildCrossLabCsv('statsLab', 'Stats Lab', {
      sampleId: 'plant_heights', selectedTest: 'ttest_independent', testsRun: 1,
      lastResult: { test: 'Independent t-test', t: 2.84, p: 0.012 },
    });
    expect(statsCsv).toContain('plant_heights');
    expect(statsCsv).toContain('2.84');

    const calcCsv = hostApi.buildCrossLabCsv('calculus', 'Calculus Lab', {
      a: 2, b: -3, c: 1, n: 8,
    });
    expect(calcCsv).toContain('2x^2');

    const punnettCer = hostApi.buildCerWorksheetHtml('punnett', 'Punnett Lab', 'Explain ratios', '', '', {
      freqDyn: { explanation: 'Dominant alleles mask recessive phenotypes in heterozygotes.' },
    });
    expect(punnettCer).toContain('Dominant alleles mask recessive phenotypes');
  });

  it('verifies Track L upgrades: Typing IME/Dead-Key/Tab-Wake/Speech/Switch hygiene, Stats zero-CSP jstat & Algebra zero-AI copy, Genetics/Calculus/Suite Dark Mode, core font-src CSP, and _redirects/_headers hardening', () => {
    // 1. #175 Typing UX: IME composing reset, dead-key guard, AltGraph filter, Timed-Test document.hidden guard, cancelBrowserSpeech, Switch-Scanning reset
    const tpSrc = read('stem_lab/stem_tool_typingpractice.js');
    expect(tpSrc).toContain('composingInputRef.current = false');
    expect(tpSrc).toContain('lastDeadKeyAtRef');
    expect(tpSrc).toContain("getModifierState('AltGraph')");
    expect(tpSrc).toContain('cancelBrowserSpeech');
    expect(tpSrc).toContain('initialTimedRem');
    expect(tpSrc).toContain("setScanPhase('row')");

    // 2. #179 STEM Labs: Stats zero-CSP jstat guard & dark-panel light ink, Algebra standalone zero-AI copy, Genetics/Calculus Dark Mode, STEM Suite Dark/Print/Forced-Colors
    const statsSrc = read('stem_lab/stem_tool_statslab.js');
    expect(statsSrc).toContain('ALLO_PACKETS_ZERO_AI');
    expect(statsSrc).toContain('#c7d2fe');
    const algSrc = read('stem_lab/stem_tool_algebracas.js');
    expect(algSrc).toContain('isStandaloneZeroAi');
    const stemHostCss = read('packets-stem-host.css');
    expect(stemHostCss).toContain('[data-tool-id="punnett"]');
    expect(stemHostCss).toContain('[data-tool-id="calculus"]');
    const suiteCss = read('packets-stem-suite.css');
    expect(suiteCss).not.toContain('var(--paper');
    expect(suiteCss).not.toContain('var(--tint');
    expect(suiteCss).toContain('var(--on-accent');
    expect(suiteCss).toContain('@media print');
    expect(suiteCss).toContain('forced-color-adjust: none');

    // 3. #177 & #178: Dark/HC/Forced-Colors/Print polish on packets.css, packets-desk-cards.css, packets-my-progress.css, promo-discover.css
    const packetsCss = read('packets.css');
    expect(packetsCss).toContain('.porch-teachers .porch-kicker');
    expect(packetsCss).toContain('#5eead4');
    const dcCss = read('packets-desk-cards.css');
    expect(dcCss).toContain('data-crowded="true"');
    expect(dcCss).toContain('forced-color-adjust: none');
    const mpCss = read('packets-my-progress.css');
    expect(mpCss).toContain('.growth-wins-strip');
    expect(mpCss).toContain('background: Canvas');
    expect(read('promo-discover.css')).toContain('prefers-color-scheme: dark');

    // 4. #176, #177, #178: font-src 'self' data: across 6 core pages, _redirects first-match vanity precedence, _headers /without-ai hardening
    for (const rel of [
      'packets-qr.html', 'packets-open.html', 'packets-my-progress.html',
      'packets-results.html', 'packets-district-console.html', 'packets-it.html',
    ]) {
      expect(read(rel), rel).toContain("font-src 'self' data:");
    }
    const redir = read('_redirects');
    const firstMatch = (slug) => {
      const m = redir.match(new RegExp(`^${slug}\\s+(\\S+)`, 'm'));
      return m ? m[1] : null;
    };
    expect(firstMatch('/calculus')).toBe('/packets-calculus.html');
    expect(firstMatch('/magnetism')).toBe('/packets-magnetism.html');
    expect(firstMatch('/physics')).toBe('/packets-physics.html');
    const headers = read('_headers');
    expect(headers).toContain('/without-ai\n');
    expect(headers).toContain('/without-ai.html\n');
  });

  it('verifies Track M upgrades: 3D Magnetism zero-CSP, zero-AI STEM badges, AT Report Blob/CSS hygiene, 20-file ZIP CSP & anchored qrDataUrl, Board Deck <50k date, and Typing theme-sync/demo/IEP/text-hash', () => {
    // 1. #195 STEM Labs: magLoadPostFX zero-AI CSP guard + offline zero-AI labels/badges/quests
    expect(read('stem_lab/stem_tool_magnetism.js')).toContain('ALLO_PACKETS_ZERO_AI');
    expect(read('stem_lab/stem_tool_physics.js')).toContain('offline physics coach');
    expect(read('stem_lab/stem_tool_graphcalc.js')).toContain('Ask the offline math coach 3 questions');
    expect(read('stem_lab/stem_tool_dna.js')).toContain('Explore a protein trace in the offline lab');
    expect(read('stem_lab/stem_tool_optics.js')).toContain('Score an explanation with the offline rubric');

    // 2. #196 Data & RTI: packets_at_report.js popup-blocked Blob revocation + zero inline style= in generated RTI HTML + zero \bAI\b
    const atSrc = read('packets_at_report.js');
    expect(atSrc).not.toMatch(/\bAI\b/);
    expect(atSrc).not.toMatch(/innerHTML|outerHTML|insertAdjacentHTML|document\.write/);
    const atBox = { window: {}, globalThis: {}, Date, Math, Object, Array, String, Number, Boolean, RegExp, JSON, isFinite, isNaN };
    atBox.window = atBox;
    atBox.globalThis = atBox;
    vm.runInNewContext(atSrc, atBox, { filename: 'packets_at_report.js' });
    const rtiHtml = atBox.AlloPacketsAtReport.buildClassTypingRtiReportHtml([
      { learner: 'SkyFox', wpm: 28, accuracyPct: 96, sessions: 3, slowestKeys: ['p'] },
    ]);
    expect(rtiHtml).not.toMatch(/\sstyle=/i);
    expect(rtiHtml).toContain('grp-');

    // 3. #197 District Wedge: 20-file ZIP 100% CSP/viewport/@media print + anchored qrDataUrl + Board Deck <50k April 26, 2028 + Verified Page scope + file:// placeholder
    const famBox = { window: {}, globalThis: {}, Object, Array, String, Number, Boolean, RegExp };
    famBox.window = famBox;
    famBox.globalThis = famBox;
    vm.runInNewContext(read('packets_family_privacy.js'), famBox, { filename: 'packets_family_privacy.js' });
    expect(famBox.AlloPacketsFamilyPrivacy.getLanguages().length).toBe(7);
    expect(famBox.AlloPacketsFamilyPrivacy.getAllLanguages().length).toBe(13);
    const hostileQrHtml = famBox.AlloPacketsFamilyPrivacy.buildFamilyPrivacyLetterHtml({
      lang: 'en',
      qrTiles: [{ label: 'Bad', qrDataUrl: 'data:image/png;base64,AAAA" onerror="alert(1)' }],
    });
    expect(hostileQrHtml).not.toContain('onerror=');

    const vDataBox = { window: {}, globalThis: {}, Object, Array, String, Number, Boolean, RegExp, Date, JSON, Math };
    vDataBox.window = vDataBox;
    vDataBox.globalThis = vDataBox;
    vm.runInNewContext(read('packets_vpat_data.js'), vDataBox, { filename: 'packets_vpat_data.js' });
    const smallDeck = vDataBox.AlloPacketsVpatData.buildBoardDeckHtml({ district: 'Pine Valley', students: 2400 });
    expect(smallDeck).toContain('April 26, 2028');
    expect(smallDeck).toContain('13-Language');

    const pilotDom = new JSDOM(read('packets-pilot-kit.html'), { url: 'file:///C:/usb/packets-pilot-kit.html' });
    const pilotBox = {
      window: pilotDom.window,
      document: pilotDom.window.document,
      URL: pilotDom.window.URL,
      Blob: pilotDom.window.Blob,
      URLSearchParams: pilotDom.window.URLSearchParams,
      Uint8Array, DataView, ArrayBuffer, TextEncoder,
      Object, Array, String, Number, Boolean, RegExp, Date, JSON, Math, isFinite, encodeURIComponent, decodeURIComponent, setTimeout,
    };
    vm.runInNewContext(read('packets_vpat_data.js'), pilotBox, { filename: 'packets_vpat_data.js' });
    vm.runInNewContext(read('packets_family_privacy.js'), pilotBox, { filename: 'packets_family_privacy.js' });
    vm.runInNewContext(read('packets_zip.js'), pilotBox, { filename: 'packets_zip.js' });
    vm.runInNewContext(read('packets_qr_crypto.js'), pilotBox, { filename: 'packets_qr_crypto.js' });
    vm.runInNewContext(read('packets-pilot-kit.js'), pilotBox, { filename: 'packets-pilot-kit.js' });
    const binder = pilotDom.window.AlloPacketsPilotKit.buildPilotBinderZip();
    expect(binder.count).toBe(20);
    expect(pilotDom.window.AlloPacketsPilotKit.buildItEmailText()).toContain('https://<your-district-host>/');
    expect(pilotDom.window.AlloPacketsPilotKit.buildProofCertificateHtml()).toContain('Verified Page:');
    expect(read('packets-vpat.js')).toContain('Verified Page:');

    // 4. #198 Typing UX: readHostShellTheme, demoKeyStats { v: 1, keys }, #text= alias, { opened, downloaded }, passage-setup label, IEP .no-print tip
    const tpHostJs = read('packets-typing.js');
    expect(tpHostJs).toContain('readHostShellTheme');
    expect(tpHostJs).toContain("params.get('custom') || params.get('text')");
    expect(tpHostJs).toContain('opened: true, downloaded: false');
    expect(tpHostJs).toContain('bigrams: {}');
    const tpToolJs = read('stem_lab/stem_tool_typingpractice.js');
    expect(tpToolJs).toContain("aiOn ? 'AI passage setup' : 'Curated passages'");
    expect(tpToolJs).toContain('Press Ctrl+P / Cmd+P to print or save as PDF.');
  });

  it('verifies Track N upgrades: iPad MDM Web Clip & Portal Tile Checklist, Spanish DLI Typing Chrome, CI WCAG/Mirror Workflow, and Desmos-style #state= & 1-Click Stats Lab Handoff', () => {
    // 1. #213 District Wedge: buildIpadWebClipMobileConfig XML escaping + deterministic UUIDs + buildPortalTileChecklist + 20-file ZIP README
    const vpatHtml = read('packets-vpat.html');
    expect(vpatHtml).toContain('id="vpat-ipad-webclip-btn"');
    expect(vpatHtml).toContain('id="vpat-portal-tile-btn"');
    expect(vpatHtml).not.toMatch(/\sstyle=/i);
    const vpatDom = new JSDOM(vpatHtml, { url: 'https://school.example.org/packets-vpat.html' });
    const vpatBox = {
      window: vpatDom.window,
      document: vpatDom.window.document,
      URL: vpatDom.window.URL,
      Blob: vpatDom.window.Blob,
      Object, Array, String, Number, Boolean, RegExp, Date, JSON, Math, setTimeout,
    };
    vm.runInNewContext(read('packets_vpat_data.js'), vpatBox, { filename: 'packets_vpat_data.js' });
    vm.runInNewContext(read('packets-vpat.js'), vpatBox, { filename: 'packets-vpat.js' });
    const vpatApi = vpatDom.window.AlloPacketsVpat;
    const mc1 = vpatApi.buildIpadWebClipMobileConfig({ district: 'Oak & <Pine> "USD" \'1\'', baseUrl: 'https://school.example.org/' });
    const mc2 = vpatApi.buildIpadWebClipMobileConfig({ district: 'Oak & <Pine> "USD" \'1\'', baseUrl: 'https://school.example.org/' });
    expect(mc1).toBe(mc2); // deterministic UUIDs
    expect(mc1).toContain('com.apple.webClip.managed');
    expect(mc1).toContain('Oak &amp; &lt;Pine&gt; &quot;USD&quot; &apos;1&apos;');
    expect(mc1).not.toContain('<Pine>');
    const tile = vpatApi.buildPortalTileChecklist({ district: 'Oak USD' });
    expect(tile).toMatch(/SSO:\s*None/i);
    expect(tile).toMatch(/Zero Student Accounts|No student accounts|Roster Sync:\s*None/i);
    expect(read('packets-pilot-kit.js')).toContain('.mobileconfig');
    expect(read('packets-pilot-kit.js')).toContain('Clever');

    // 2. #214 Typing UX: TYPING_ES_DICTIONARY + translateTypingChrome ES translation & verbatim EN identity + #lang=es
    const tpDom = new JSDOM(read('packets-typing.html'), {
      url: 'https://school.example.org/packets-typing.html#lang=es',
      runScripts: 'outside-only',
    });
    tpDom.window.matchMedia = () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} });
    for (const rel of ['packets-page.js', 'vendor/react.production.min.js', 'vendor/react-dom.production.min.js', 'stem_lab/stem_tool_typingpractice.js', 'packets-typing.js']) {
      tpDom.window.eval(read(rel));
    }
    const tpApi = tpDom.window.AlloPacketsTyping;
    expect(tpApi && tpApi.TYPING_ES_DICTIONARY).toBeTruthy();
    expect(Object.keys(tpApi.TYPING_ES_DICTIONARY).length).toBeGreaterThanOrEqual(25);
    expect(tpApi.translateTypingChrome('stem.typingpractice.qs_card2_title', '⏱ 2. 1-Minute Timed Test', 'es')).toBe('⏱ 2. Prueba de 1 minuto');
    expect(tpApi.translateTypingChrome('stem.typingpractice.qs_card2_title', '⏱ 2. 1-Minute Timed Test', 'en')).toBe('⏱ 2. 1-Minute Timed Test');
    expect(tpApi.translateTypingChrome('unknown.key', 'Exact Fallback', 'es')).toBe('Exact Fallback');

    // 3. #215 Offline & Security: .github/workflows/verify.yml packets-wcag-and-mirrors job
    const verifyYml = read('.github/workflows/verify.yml');
    expect(verifyYml).toContain('packets-wcag-and-mirrors:');
    expect(verifyYml).toContain('dev-tools/mirror_deliverables.cjs --check');
    expect(verifyYml).toContain('dev-tools/build_stem_deep_links.cjs --check');
    expect(verifyYml).toContain('npm run check:typing-vpat-wcag');

    // 4. #216 STEM Labs: encodeLabStateParam/decodeLabStateParam round-trip + >2048 & __proto__ rejection + extractNumericPairsForHandoff + #stem-handoff-load-stats
    const stemDom = new JSDOM(read('packets-graphcalc.html'), {
      url: 'https://school.example.org/packets-graphcalc.html',
      runScripts: 'outside-only',
    });
    stemDom.window.matchMedia = () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} });
    stemDom.window.eval(read('vendor/react.production.min.js'));
    stemDom.window.eval(read('vendor/react-dom.production.min.js'));
    stemDom.window.StemLab = { tools: { graphCalc: { render: () => null } } };
    stemDom.window.eval(read('packets-stem-host.js'));
    stemDom.window.document.dispatchEvent(new stemDom.window.Event('DOMContentLoaded'));
    const hostApi = stemDom.window.AlloPacketsStemHost;
    const encoded = hostApi.encodeLabStateParam('graphCalc', {
      funcs: [{ expr: 'x^2 - 4', color: '#2563eb', visible: true }],
      xMin: -8, xMax: 8, evilProp: 'strip-me',
    });
    expect(encoded.length).toBeGreaterThan(10);
    expect(encoded.length).toBeLessThanOrEqual(2048);
    const decoded = hostApi.decodeLabStateParam('graphCalc', encoded);
    expect(decoded.funcs[0].expr).toBe('x^2 - 4');
    expect(decoded.xMin).toBe(-8);
    expect(decoded.evilProp).toBeUndefined();
    expect(hostApi.decodeLabStateParam('graphCalc', 'A'.repeat(2049))).toBeNull();
    const protoPayload = Buffer.from('{"v":1,"t":"graphCalc","d":{"__proto__":{"polluted":true},"xMin":-5}}').toString('base64url');
    expect(hostApi.decodeLabStateParam('graphCalc', protoPayload)).toBeNull();
    expect(({}).polluted).toBeUndefined();

    const pairs = hostApi.extractNumericPairsForHandoff('physics', {
      runs: [
        { angle: 30, range: 55.2 },
        { angle: 45, range: 63.8 },
        { angle: 60, range: 55.1 },
      ],
    });
    expect(pairs).toBeTruthy();
    expect(pairs.xValues).toEqual([30, 45, 60]);
    expect(pairs.yValues).toEqual([55.2, 63.8, 55.1]);
    expect(read('packets-stem-host.js')).toContain('stem-handoff-load-stats');
  });

  it('verifies Track O upgrades: FR/DE 32-key Typing Chrome, 82-file CI mirror parity, and 42/15/392 VPAT/Pilot/IT sync', () => {
    // 1. #225 Typing UX: TYPING_FR_DICTIONARY & TYPING_DE_DICTIONARY 32/32 exact key parity, BCP-47 fallback, prototype-safe
    const tpDom = new JSDOM(read('packets-typing.html'), {
      url: 'https://school.example.org/packets-typing.html#lang=fr',
      runScripts: 'outside-only',
    });
    tpDom.window.matchMedia = () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} });
    for (const rel of ['packets-page.js', 'vendor/react.production.min.js', 'vendor/react-dom.production.min.js', 'stem_lab/stem_tool_typingpractice.js', 'packets-typing.js']) {
      tpDom.window.eval(read(rel));
    }
    const tpApi = tpDom.window.AlloPacketsTyping;
    expect(tpApi && tpApi.TYPING_ES_DICTIONARY && tpApi.TYPING_FR_DICTIONARY && tpApi.TYPING_DE_DICTIONARY).toBeTruthy();
    const esKeys = Object.keys(tpApi.TYPING_ES_DICTIONARY).sort();
    const frKeys = Object.keys(tpApi.TYPING_FR_DICTIONARY).sort();
    const deKeys = Object.keys(tpApi.TYPING_DE_DICTIONARY).sort();
    expect(esKeys.length).toBe(32);
    expect(frKeys).toEqual(esKeys);
    expect(deKeys).toEqual(esKeys);
    expect(tpApi.translateTypingChrome('stem.typingpractice.qs_card2_title', '⏱ 2. 1-Minute Timed Test', 'fr-CA')).toBe("⏱ 2. Test chrono d'1 minute");
    expect(tpApi.translateTypingChrome('stem.typingpractice.qs_card2_title', '⏱ 2. 1-Minute Timed Test', 'de-DE')).toBe('⏱ 2. 1-Minuten-Tipptest');
    expect(tpApi.translateTypingChrome('stem.typingpractice.qs_card2_title', '⏱ 2. 1-Minute Timed Test', 'ja')).toBe('⏱ 2. 1-Minute Timed Test');
    expect(tpApi.translateTypingChrome('toString', 'Safe Fallback', 'fr')).toBe('Safe Fallback');
    expect(tpApi.translateTypingChrome('constructor', 'Safe Fallback', 'de')).toBe('Safe Fallback');
    expect(tpApi.translateTypingChrome('stem.typingpractice.qs_card2_title', 'Safe Fallback', '__proto__')).toBe('Safe Fallback');

    // 2. #224 Offline & Security: .github/workflows/verify.yml 82-file mirror_deliverables.cjs --check parity
    const verifyYml = read('.github/workflows/verify.yml');
    expect(verifyYml).toContain('42 views, 17 E2E flows, 395 SC 2.5.8 target checks');
    const mirrorBlockMatch = verifyYml.match(/node dev-tools\/mirror_deliverables\.cjs --check \\\r?\n([\s\S]*?)\r?\n\s*- name:/);
    expect(mirrorBlockMatch).not.toBeNull();
    const listedFiles = mirrorBlockMatch[1]
      .replace(/\\/g, ' ')
      .split(/\s+/)
      .map((s) => s.trim())
      .filter(Boolean);
    expect(listedFiles.length).toBe(82);
    expect(new Set(listedFiles).size).toBe(82);
    expect(listedFiles).not.toContain('index.html');
    expect(listedFiles).not.toContain('_headers');

    // 3. #223 & #240 District Wedge: 42/17/392 sync across all 7 compliance & procurement files with zero stale 390 / 12 E2E / 15 E2E strings
    for (const rel of [
      'packets_vpat_data.js', 'packets-vpat.html', 'packets-vpat.js',
      'packets-typing-vpat.html', 'packets-pilot-kit.html', 'packets-pilot-kit.js', 'packets-it.html',
    ]) {
      const content = read(rel);
      expect(content, rel).not.toMatch(/\b(?:390|392)\b/);
      expect(content, rel).not.toMatch(/\b(?:12|15)\s+(?:live\s+)?E2E\b/);
      expect(content, rel).toContain('395');
    }
    expect(read('packets-pilot-kit.html')).toContain('42 views · 17 E2E');
    expect(read('packets-it.html')).toContain('17 live E2E flows');
  });

  it('verifies Track P upgrades: Typing dark/contrast @media print override, Console pure-DOM STEM Labs & CER detail card, and 42/17/392 sync', () => {
    // 1. #233 Typing UX: packets-typing.css @media print resets dark/contrast inline backgrounds to crisp white paper + dark ink
    const tpCss = read('packets-typing.css');
    const printIdx = tpCss.indexOf('@media print');
    expect(printIdx).toBeGreaterThan(-1);
    const printBlock = tpCss.slice(printIdx);
    expect(printBlock).toContain('color-scheme: light !important');
    expect(printBlock).toContain('#typing-app-root');
    expect(printBlock).toContain('#ffffff !important');
    expect(printBlock).toContain('#0f172a !important');

    // 2. #235 Data & RTI: packets-district-console.js pure-DOM [data-dc-stem-labs="true"] card inside renderStudentDetail()
    const consoleJs = read('packets-district-console.js');
    expect(consoleJs).toContain("'data-dc-stem-labs', 'true'");
    expect(consoleJs).toContain("'data-dc-stem-lab-id'");
    expect(consoleJs).toContain('Standalone STEM Labs &amp; CER'.replace('&amp;', '&'));
    const stemBlockIdx = consoleJs.indexOf("'data-dc-stem-labs', 'true'");
    const stemBlock = consoleJs.slice(Math.max(0, stemBlockIdx - 400), stemBlockIdx + 1600);
    expect(stemBlock).not.toMatch(/innerHTML|outerHTML|insertAdjacentHTML|document\.write|\.cssText|setAttribute\(\s*['"]style['"]/);

    // 3. #239-#240: 42/17/392 sync across verify.yml and all 7 VPAT/Pilot/IT files
    expect(read('.github/workflows/verify.yml')).toContain('42 views, 17 E2E flows, 395 SC 2.5.8 target checks');
    const vDataBox = { window: {}, globalThis: {}, Object, Array, String, Number, Boolean, RegExp, Date, JSON, Math };
    vDataBox.window = vDataBox;
    vDataBox.globalThis = vDataBox;
    vm.runInNewContext(read('packets_vpat_data.js'), vDataBox, { filename: 'packets_vpat_data.js' });
    expect(vDataBox.AlloPacketsVpatData.AUDIT_METRICS).toMatchObject({
      views: 42,
      violations: 0,
      pageErrors: 0,
      targetSizeChecks: 395,
      liveE2eFlows: 17,
    });
  });

  it('verifies Track Q upgrades: STEM Suite SC 1.4.12 badge wrapping, District Console 320px Reflow min(100%, ...) grid guards, and permanent Playwright guards', () => {
    // 1. #248 STEM Labs: packets-stem-suite.css .suite-badge allows wrapping under SC 1.4.12 Text Spacing
    const suiteCss = read('packets-stem-suite.css');
    const badgeBlock = suiteCss.match(/\.suite-badge\s*\{[\s\S]*?\}/);
    expect(badgeBlock).not.toBeNull();
    expect(badgeBlock[0]).toContain('white-space: normal');
    expect(badgeBlock[0]).toContain('overflow: visible');
    expect(badgeBlock[0]).toContain('overflow-wrap: anywhere');
    const badgesWrap = suiteCss.match(/\.suite-card-badges\s*\{[\s\S]*?\}/);
    expect(badgesWrap).not.toBeNull();
    expect(badgesWrap[0]).toContain('flex-wrap: wrap');

    // 2. #249 Data & RTI: packets-district-console.css has 0 unguarded minmax(Nrem|Npx, 1fr) tracks
    const dcCss = read('packets-district-console.css');
    const unguardedMinmax = dcCss.match(/minmax\(\s*\d+(?:\.\d+)?(?:rem|px)\s*,/g) || [];
    expect(unguardedMinmax).toEqual([]);
    expect(dcCss).toContain('minmax(min(100%, 20rem), 1fr)');
    expect(dcCss).toMatch(/\.dc-card\s*\{[\s\S]*?min-width:\s*0/);

    // 3. Permanent SC 1.4.12 Text Spacing + Extended 7-Page 320px Reflow guards in dev-tools/check_typing_and_vpat_wcag.cjs
    const gateJs = read('dev-tools/check_typing_and_vpat_wcag.cjs');
    expect(gateJs).toContain('sc1412TextSpacing');
    expect(gateJs).toContain('extendedReflow');
    expect(gateJs).toContain('/__wcag_sc1412__.css');
  });

  it('verifies Track R upgrades: Rail Runner Arcade, Typing & STEM lazy #lite-turnin= Mailbox Lite, Clever/SIS CSV local auto-anonymizer -> QR/Results codename extraction, SW/offline downgrade, and Mode B VPAT/IT disclosures', () => {
    // 1. #265 Typing UX: Rail Runner mode, pure helpers, opt-in Arcade pill, and lazy Mailbox Lite turn-in
    const tpTool = read('stem_lab/stem_tool_typingpractice.js');
    expect(tpTool).toContain("'rail-runner'");
    expect(tpTool).toContain('typingPracticeRailLaneCoords');
    expect(tpTool).toContain('typingPracticeCreateRailState');
    expect(tpTool).toContain('typingPracticeApplyRailInput');
    expect(tpTool).toContain('data-tp-arcade-entry');
    const tpHtml = read('packets-typing.html');
    expect(tpHtml).toContain('id="tp-host-lite-turnin-btn"');
    expect(tpHtml).toContain('id="tp-b-lite-link"');
    expect(tpHtml).not.toMatch(/<script[^>]+packets_mailbox_lite_turnin\.js/i);
    expect(tpHtml).not.toMatch(/\sstyle=/i);
    const tpJs = read('packets-typing.js');
    expect(tpJs).toContain("'packets_mailbox_lite_turnin.js'");
    expect(tpJs).toContain('ensureMailboxLite');

    // 2. #262 STEM Labs: Lazy #lite-turnin= on packets-stem-host.js & Mode B CSP across all 10 STEM shells
    const stemHostJs = read('packets-stem-host.js');
    expect(stemHostJs).toContain("'packets_mailbox_lite_turnin.js'");
    expect(stemHostJs).toContain('ensureMailboxLite');
    expect(stemHostJs).toContain('stem-host-lite-turnin-btn');
    expect(stemHostJs).toContain('stem-b-lite-link');
    const validLiteToken = Buffer.from(JSON.stringify({
      v: 1,
      u: 'https://script.google.com/macros/s/AKfycbxTrackRTestRoom123/exec',
      c: 'ROOM42',
      k: 'L1.' + 'a'.repeat(64),
    })).toString('base64url');
    const stemDom = new JSDOM(read('packets-physics.html'), {
      url: 'https://school.example.org/packets-physics.html',
      runScripts: 'outside-only',
    });
    stemDom.window.matchMedia = () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} });
    stemDom.window.eval(read('vendor/react.production.min.js'));
    stemDom.window.eval(read('vendor/react-dom.production.min.js'));
    stemDom.window.StemLab = { tools: { physics: { render: () => null } } };
    stemDom.window.eval(read('packets_mailbox_lite_turnin.js'));
    stemDom.window.eval(read('packets-stem-host.js'));
    stemDom.window.document.dispatchEvent(new stemDom.window.Event('DOMContentLoaded'));
    const parsedStemLite = stemDom.window.AlloPacketsStemHost.parseLiteTurnInHash('#lite-turnin=' + validLiteToken);
    expect(parsedStemLite).toMatchObject({ code: 'ROOM42' });
    const badHostToken = Buffer.from(JSON.stringify({
      v: 1, u: 'https://evil.example.com/exec', c: 'ROOM42', k: 'L1.' + 'a'.repeat(64),
    })).toString('base64url');
    expect(stemDom.window.AlloPacketsStemHost.parseLiteTurnInHash('#lite-turnin=' + badHostToken)).toBeNull();

    // 3. #264 & #259 Teacher Ops + Data/RTI: Clever/SIS CSV local auto-anonymizer -> Name-to-Codename Key (.csv) -> packets-qr.js & packets-results.js
    const dcDom = new JSDOM(read('packets-desk-cards.html'), { url: 'https://school.example.org/packets-desk-cards.html' });
    const dcBox = {
      window: dcDom.window,
      document: dcDom.window.document,
      localStorage: dcDom.window.localStorage,
      URL: dcDom.window.URL,
      Blob: dcDom.window.Blob,
      Object, Array, String, Number, Boolean, RegExp, Math, Date, JSON, isFinite, encodeURIComponent, setTimeout,
    };
    vm.runInNewContext(read('packets_qr_crypto.js'), dcBox, { filename: 'packets_qr_crypto.js' });
    dcDom.window.AlloPacketQrCrypto = dcBox.window.AlloPacketQrCrypto;
    vm.runInNewContext(read('packets-desk-cards.js'), dcBox, { filename: 'packets-desk-cards.js' });
    const dcApi = dcDom.window.AlloPacketsDeskCards;
    const sisCsv = 'sis_id,first_name,last_name,student_email,grade,section_name\n1001,Jordan,Rivera,jordan@school.edu,6,Period 2\n1002,=HYPERLINK("http://x"),Kim,kim@school.edu,4,Room 12';
    expect(dcApi.detectSisCsvFormat(sisCsv)).toBeTruthy();
    const anon = dcApi.anonymizeSisRosterCsv(sisCsv);
    expect(anon.entries.length).toBe(2);
    expect(anon.entries[0].code).not.toMatch(/Jordan|Rivera|1001|school\.edu/i);
    expect(anon.entries[0].band).toBe('6-8');
    expect(anon.entries[0].group).toBe('Period 2');
    const keyCsv = dcApi.buildNameKeyCsv(anon.keyRows);
    expect(keyCsv.startsWith('\uFEFFreal_name,sis_id,codename,group,band')).toBe(true);
    expect(keyCsv).toContain("'=HYPERLINK");
    expect(dcDom.window.localStorage.length).toBe(0);

    // Round-trip exported Name-to-Codename Key (.csv) into packets-qr.js (named codename column detection, zero storage)
    const qrDom = new JSDOM(read('packets-qr.html'), {
      url: 'https://school.example.org/packets-qr.html',
      runScripts: 'outside-only',
    });
    for (const rel of [
      'packets_studio_helpers.js', 'packets_qr_crypto.js', 'word_sounds_take_home_loader.js',
      'packets_zip.js', 'packets_handoff.js', 'packets-qr.js',
    ]) {
      qrDom.window.eval(read(rel));
    }
    qrDom.window.document.dispatchEvent(new qrDom.window.Event('DOMContentLoaded'));
    const qrCodes = qrDom.window.AlloPacketQrTools.parseRosterCheckoffList(keyCsv);
    expect(qrCodes).toEqual([anon.entries[0].code, anon.entries[1].code]);
    expect(qrDom.window.localStorage.length).toBe(0);

    // Round-trip exported Name-to-Codename Key (.csv) into packets-results.js extractRosterCodesFromText() + strict invariants
    const resJs = read('packets-results.js');
    expect(resJs).not.toMatch(/\bAI\b/);
    expect(resJs).not.toMatch(/innerHTML|outerHTML|insertAdjacentHTML|document\.write|\.cssText|setAttribute\(\s*'style'/);
    const fnMatch = resJs.match(/function extractRosterCodesFromText\([\s\S]*?\n  \}/);
    expect(fnMatch).not.toBeNull();
    const resReaderBox = { window: {}, self: {}, console, Date, Math, Object, Array, String, Number, Boolean, RegExp, JSON, parseInt, parseFloat, isFinite, isNaN, encodeURIComponent, decodeURIComponent };
    resReaderBox.window = resReaderBox;
    resReaderBox.self = resReaderBox;
    vm.runInNewContext(read('packets_results_reader.js'), resReaderBox, { filename: 'packets_results_reader.js' });
    const extractFn = vm.runInNewContext(`(${fnMatch[0]})`, { reader: resReaderBox.AlloPacketResults });
    expect(extractFn(keyCsv, 'name-key.csv').split('\n')).toEqual([anon.entries[0].code, anon.entries[1].code]);

    // 4. #261 & #263 Offline/Sec + District Wedge: SW precache, build_packets_site RUNTIME/ZERO_FETCH_SELF_PAGES, and truthful Mode B VPAT/IT disclosures
    expect(read('packets-offline-sw.js')).toContain('packets_mailbox_lite_turnin.js');
    expect(read('packets-stem-sw.js')).toContain('packets_mailbox_lite_turnin.js');
    expect(read('packets-typing-sw.js')).toContain('packets_mailbox_lite_turnin.js');
    expect(read('dev-tools/build_packets_site.cjs')).toContain("'packets_mailbox_lite_turnin.js'");
    expect(read('packets-vpat.html')).toContain('Mailbox Lite');
    expect(read('packets-vpat.html')).toContain('Rail Runner');
    expect(read('packets-vpat.html')).toContain('Clever');
    expect(read('packets-typing-vpat.html')).toContain('Mailbox Lite');
    expect(read('packets-it.html')).toContain('Mailbox Lite');
  });

  it('verifies Track S visual & gameplay craft: 760x400 Rail Runner scenic themes/waves/emblems, STEM Suite domain accents, and reduced-motion CSS polish across all 6 sheets', () => {
    // 1. #283 Typing UX: 760x400 scenic Rail Runner themes, wave progression, and Battle Menu SVG emblems
    const tpTool = read('stem_lab/stem_tool_typingpractice.js');
    expect(tpTool).toContain('function typingPracticeRailThemeColors(');
    expect(tpTool).toContain('0 0 760 400');
    expect(tpTool).toContain('Sky-Rail Arcade');
    expect(tpTool).toContain('SHIELD +1');
    expect(tpTool).toContain('railPhase');

    // 2. #281 STEM Labs: domain-tinted data-lab-id accents in packets-stem-suite.css
    const suiteCss = read('packets-stem-suite.css');
    for (const labId of ['graphCalc', 'algebraCAS', 'statsLab', 'calculus', 'physics', 'opticsLab', 'magnetism', 'chemBalance', 'punnett', 'dnaLab']) {
      expect(suiteCss, labId).toContain(`data-lab-id="${labId}"`);
    }

    // 3. #280-#283: prefers-reduced-motion: no-preference hover gating + zero --paper/--tint/@import/url() across all 6 Track S CSS sheets
    for (const cssFile of [
      'packets-typing.css',
      'packets-stem-suite.css',
      'packets-stem-host.css',
      'packets-vpat.css',
      'packets-pilot-kit.css',
      'packets-projector.css',
    ]) {
      const css = read(cssFile);
      expect(css, cssFile).toContain('prefers-reduced-motion: no-preference');
      expect(css, cssFile).not.toContain('var(--paper');
      expect(css, cssFile).not.toContain('var(--tint');
      expect(css, cssFile).not.toMatch(/@import\b|url\(\s*['"]?https?:/i);
    }
  });

  it('verifies Track T 5-Mode Arcade Hub: Sky Lanterns (sky-drift) & Turbo Relay (turbo-relay) pure engines, skill tags, and personal bests', () => {
    const tpSrc = read('stem_lab/stem_tool_typingpractice.js');
    for (const modeKey of ["'solo'", "'vs-bot'", "'rail-runner'", "'sky-drift'", "'turbo-relay'"]) {
      expect(tpSrc, modeKey).toContain(modeKey);
    }
    expect(tpSrc).toContain('Trains:');
    expect(tpSrc).toContain('personalBestSky');
    expect(tpSrc).toContain('personalBestRelay');
    expect(tpSrc).toContain('Sky Lanterns');
    expect(tpSrc).toContain('Turbo Relay');

    // Extract & run the pure Sky Lanterns + Turbo Relay engines deterministically in Node VM
    const skyStart = tpSrc.indexOf('function typingPracticePickRailWord(');
    const relayBuildIdx = tpSrc.indexOf('function typingPracticeBuildRelayResult(');
    const relayEnd = tpSrc.indexOf('\n  }\n', relayBuildIdx) + 5;
    expect(skyStart).toBeGreaterThan(-1);
    expect(relayEnd).toBeGreaterThan(skyStart);
    const engineSlice = tpSrc.slice(skyStart, relayEnd);
    const box = {
      Math, Number, String, Array, Object, Boolean, RegExp, isFinite,
      BATTLE_WORDBANK: { short: ['sun', 'sky', 'fox', 'owl', 'star', 'wind', 'lamp', 'glow', 'moon', 'leaf'] },
      typingPracticeGraphemes: (s) => Array.from(String(s || '')),
      typingPracticeBuildBattleResult: (fs) => ({
        cleared: Number(fs.cleared) || 0,
        durationSec: Math.max(1, Math.round(((fs.endedAt || Date.now()) - (fs.startedAt || 0)) / 1000)),
        errors: Number(fs.errors) || 0,
      }),
    };
    vm.runInNewContext(engineSlice, box, { filename: 'track_t_arcade_engines.js' });

    // 1. Sky Lanterns: auto-lock + >= 95% Golden Lantern bonus + calm completion result
    const t0 = 1700000000000;
    let skySt = box.typingPracticeCreateSkyState(t0, 'mercy', ['glow', 'star', 'moon', 'wind', 'lamp', 'leaf', 'dove', 'calm']);
    expect(skySt.isSkyDrift).toBe(true);
    expect(skySt.lanterns.length).toBeGreaterThanOrEqual(2);
    const firstWord = skySt.lanterns[0].word;
    let skyStep = null;
    for (let i = 0; i < firstWord.length; i++) {
      skyStep = box.typingPracticeApplySkyInput(skySt, firstWord[i], t0 + 200 + i * 180, ['glow', 'star', 'moon', 'wind', 'lamp', 'leaf', 'dove', 'calm'], 4);
      skySt = skyStep.state;
    }
    expect(skyStep.wordCleared).toBe(true);
    expect(skyStep.goldenLit).toBe(true);
    expect(skySt.goldenCount).toBeGreaterThanOrEqual(1);
    const skyRes = box.typingPracticeBuildSkyResult(Object.assign({}, skySt, { endedAt: t0 + 15000 }), { difficulty: 'mercy' });
    expect(skyRes.mode).toBe('sky-drift');
    expect(skyRes.outcome).toBe('sky-complete');
    expect(skyRes.accuracy).toBe(100);
    expect(skyRes.goldenCount).toBeGreaterThanOrEqual(1);

    // 2. Turbo Relay: 85%/100% goal-scaled pacers + >= 94% Turbo Draft boost + full sentence sprint
    const passage = 'the green train glides past the wide river';
    let relaySt = box.typingPracticeCreateRelayState(t0, 'standard', passage, 40);
    expect(relaySt.isTurboRelay).toBe(true);
    expect(relaySt.steadyBotWpm).toBe(34); // 85% of 40
    expect(relaySt.goalBotWpm).toBe(40);
    let relayStep = null;
    for (let i = 0; i < passage.length; i++) {
      relayStep = box.typingPracticeApplyRelayInput(relaySt, passage[i], t0 + 300 + i * 120);
      relaySt = relayStep.state;
    }
    expect(relayStep.finished).toBe(true);
    expect(relaySt.draftBoost).toBe(true);
    const relayRes = box.typingPracticeBuildRelayResult(relaySt, { difficulty: 'standard' });
    expect(relayRes.mode).toBe('turbo-relay');
    expect(relayRes.accuracy).toBe(100);
    expect(relayRes.wpm).toBeGreaterThan(20);
    expect(relayRes.place).toBe(1);
  });

  it('verifies Track U upgrades: DLI ES/FR/DE Arcade pools, non-overlapping Turbo Relay 148..712 geometry, Alto-style Sky Lanterns vista, dynamic Arcade subtitle, and truthful Typing proof line', () => {
    const tpSrc = read('stem_lab/stem_tool_typingpractice.js');
    expect(tpSrc).toContain('var ARCADE_WORLD_WORDS =');
    expect(tpSrc).toContain('var RELAY_WORLD_PASSAGES =');
    expect(tpSrc).toContain('function typingPracticeArcadeLang(');
    expect(tpSrc).toContain('tp-sky-dusk');
    expect(tpSrc).toContain('tp-lantern-aura');
    expect(tpSrc).toMatch(/startX\s*=\s*148/);
    expect(tpSrc).toMatch(/finishX\s*=\s*712/);
    expect(tpSrc).toContain(':focus-visible');

    // Verify ES/FR/DE world-language word pools & relay passages via pure slices in Node VM
    const langStart = tpSrc.indexOf('var ARCADE_WORLD_WORDS =');
    const langFnIdx = tpSrc.indexOf('function typingPracticeArcadeLang(');
    const langEnd = tpSrc.indexOf('\n  }\n', langFnIdx) + 5;
    const relayPassStart = tpSrc.indexOf('var RELAY_WORLD_PASSAGES =');
    const relayPassEnd = tpSrc.indexOf('\n  };', relayPassStart) + 5;
    expect(langStart).toBeGreaterThan(-1);
    expect(langEnd).toBeGreaterThan(langStart);
    expect(relayPassStart).toBeGreaterThan(-1);
    expect(relayPassEnd).toBeGreaterThan(relayPassStart);
    const langBox = { String, Object, Array };
    vm.runInNewContext(tpSrc.slice(langStart, langEnd) + '\n' + tpSrc.slice(relayPassStart, relayPassEnd), langBox, { filename: 'track_u_arcade_lang.js' });
    for (const code of ['es', 'fr', 'de']) {
      expect(langBox.ARCADE_WORLD_WORDS[code].length, code).toBeGreaterThanOrEqual(24);
      expect(langBox.RELAY_WORLD_PASSAGES[code].length, code).toBeGreaterThanOrEqual(3);
    }
    expect(langBox.typingPracticeArcadeLang({ drillLanguage: 'es' })).toBe('es');
    expect(langBox.typingPracticeArcadeLang({ drillLanguage: 'fr' })).toBe('fr');
    expect(langBox.typingPracticeArcadeLang({ drillLanguage: 'de' })).toBe('de');
    expect(langBox.typingPracticeArcadeLang({ keyboardLayout: 'azerty-fr' })).toBe('fr');
    expect(langBox.typingPracticeArcadeLang({ keyboardLayout: 'qwertz-de' })).toBe('de');
    expect(langBox.typingPracticeArcadeLang({})).toBe('en');

    // Truthful proof line in packets-typing.html (zero inline styles)
    const tpHtml = read('packets-typing.html');
    expect(tpHtml).toContain('Practice saves in this browser when storage is available.');
    expect(tpHtml).toContain('District Progress Hub for automatic reports');
    expect(tpHtml).toContain('Mailbox Lite room for optional turn-in');
    expect(tpHtml).toContain('The session bar shows connected services.');
    expect(tpHtml).not.toMatch(/\sstyle=/i);
  });
});
