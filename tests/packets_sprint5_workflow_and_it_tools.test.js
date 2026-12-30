import { afterAll, describe, expect, it, vi } from 'vitest';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { webcrypto } from 'node:crypto';
import { createRequire } from 'node:module';
import { TextDecoder, TextEncoder } from 'node:util';
import { JSDOM } from 'jsdom';
import { core } from './helpers/word_sounds_core.js';

const require = createRequire(import.meta.url);
const driveApi = require('../packets_drive_deliver.js');
const verifyCore = require('../packets_verify_core.js');
const mathPractice = require('../packet_math_practice_builder.js');
const districtCli = require('../dev-tools/init_district_config.cjs');
const siteBuilder = require('../dev-tools/build_packets_site.cjs');

const read = (file) => readFileSync(file, 'utf8');
const tempDirs = [];
afterAll(() => {
  for (const dir of tempDirs) {
    try { rmSync(dir, { recursive: true, force: true }); } catch (_) {}
  }
});

describe('Sprint 5: Class <-> Results <-> Drive handoff bridges', () => {
  it('wires #open-in-results and #class-script-drive in packets-class.html and packets-class.js', () => {
    const html = read('packets-class.html');
    const js = read('packets-class.js');
    const revUi = read('packets_class_review_ui.js');
    const doc = new JSDOM(html).window.document;

    expect(doc.getElementById('open-in-results')).toBeTruthy();
    expect(doc.getElementById('open-in-results').hidden).toBe(true);
    expect(doc.getElementById('class-script-drive')).toBeTruthy();

    expect(js).toContain("AlloPacketHandoff.redirect");
    expect(js).toContain("'packets-results.html'");
    expect(js).toContain("'#import-results'");
    expect(js).toContain("'packets-drive.html'");
    expect(js).toContain("'#deliver-file'");

    expect(revUi).toContain('send-decision-drive');
    expect(revUi).toContain('send-decisions-post-drive');
    expect(revUi).toContain("'packets-drive.html'");
  });

  it('adds progressive folder opener and Drive CSV/Word handoff links on packets-results.html without breaking static DOM or connect-src none', async () => {
    const html = read('packets-results.html');
    const staticDoc = new JSDOM(html).window.document;
    // Static invariants preserved
    expect([...staticDoc.querySelectorAll('#state-empty button')].map((n) => n.textContent))
      .toEqual(['Choose files', 'Try with sample results']);
    expect([...staticDoc.querySelectorAll('#take-more-exports > .take-more-body > .take-row > button')].map((n) => n.id))
      .toEqual(['save-udl-csv', 'save-bundle', 'export-mtss', 'export-docx', 'export-student-docx', 'export-all-student-docx']);
    expect(staticDoc.getElementById('send-csv-drive')?.tagName).toBe('BUTTON');
    expect(staticDoc.getElementById('send-docx-drive')?.tagName).toBe('BUTTON');
    // Zero unexpected links inside <main> (XSS-hardening invariant in packets_results_page.test.js)
    const extraLinks = staticDoc.querySelectorAll('main a:not(.nav-new-tab):not(#scan-more-qr)');
    expect([...extraLinks].map(a => [a.id, a.getAttribute('href')]))
      .toEqual([['results-reading-plan', 'packets-reading-plan.html']]);

    // Run page in jsdom with mocked showDirectoryPicker + AlloPacketHandoff.redirect
    const dom = new JSDOM(html, { runScripts: 'outside-only', pretendToBeVisual: true, url: 'https://packets.test/site/packets-results.html' });
    const w = dom.window, d = w.document;
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    Object.defineProperty(w.crypto, 'subtle', { configurable: true, value: webcrypto.subtle });
    const redirected = [];
    const sampleCsv = '"format","session_id","packet_id","packet_version","form","mode","learner","started_local","finished_local","duration_s","item_n","item_id","activity","activity_title","scored","word","target","responses","correct","first_try","tries","time_ms","supports","flag"\r\n'
      + '"alloflow-packet-result/1","folder-sess-1","ws-short-vowels","r1","","practice","BlueHeron7","2026-11-10T10:00:00-05:00","2026-11-10T10:02:00-05:00","120","1","isolation-0","isolation","Find Sounds","1","cat","k","k","1","1","1","2000","",""\r\n'
      + '"#summary","folder-sess-1","items_given=1","attempted=1","correct=1","first_try=1","accuracy_pct=100","title=Short vowels"\r\n';
    w.showDirectoryPicker = vi.fn(async () => ({
      async *values() {
        yield { kind: 'file', name: '.hidden.csv', getFile: async () => new w.File([sampleCsv], '.hidden.csv') };
        yield { kind: 'file', name: 'notes.pdf', getFile: async () => new w.File(['pdf'], 'notes.pdf') };
        yield {
          kind: 'directory',
          name: 'Period1',
          async *values() {
            yield { kind: 'file', name: 'Short-vowels__BlueHeron7__2026-11-10.csv', getFile: async () => new w.File([sampleCsv], 'Short-vowels__BlueHeron7__2026-11-10.csv', { type: 'text/csv' }) };
          }
        };
      }
    }));

    for (const s of d.querySelectorAll('script[src]')) w.eval(read(s.getAttribute('src')));
    w.AlloPacketHandoff.redirect = vi.fn(async (file, href, hash) => {
      redirected.push({ file, href, hash });
      return true;
    });

    const folderBtn = d.getElementById('choose-folder');
    expect(folderBtn).toBeTruthy();
    expect(folderBtn.textContent).toBe('Open results folder');
    expect(d.getElementById('add-more-folder')).toBeTruthy();

    folderBtn.click();
    for (let i = 0; i < 300; i++) {
      if (!d.getElementById('state-results').hidden || !d.getElementById('state-check').hidden) break;
      await new Promise((r) => setTimeout(r, 10));
    }
    if (!d.getElementById('state-check').hidden) d.getElementById('show-results').click();
    expect(d.getElementById('state-results').hidden).toBe(false);
    expect(d.getElementById('results-line').textContent).toContain('1 result from 1 student');

    // Hand off summary CSV straight to packets-drive.html#deliver-file
    d.getElementById('send-csv-drive').click();
    await new Promise((r) => setTimeout(r, 20));
    expect(redirected).toHaveLength(1);
    expect(redirected[0].href).toBe('packets-drive.html');
    expect(redirected[0].hash).toBe('#deliver-file');
    expect(redirected[0].file.name).toMatch(/^results-summary__.*\.csv$/);
    expect(new TextDecoder().decode(new Uint8Array(redirected[0].file.bytes))).toContain('BlueHeron7');
    w.close();
  });
});

describe('Sprint 5: packets-drive.html batch delivery, capability readout & Packet-to-Form import', () => {
  it('extracts Google Form MC and math questions safely from offline Packets HTML via packets_verify_core', () => {
    const lender = { crypto: webcrypto };
    lender.window = lender;
    new Function('window', read('word_sounds_take_home_loader.js')).call(lender, lender);
    const loader = lender.AlloWordSoundsTakeHome;

    // 1. Real Math Fact Practice packet
    const mathLesson = mathPractice.lessonFromMathPractice({ loader, mode: 'ccc', factSet: 'mul-7' });
    const mathHtml = loader.buildHtml(mathLesson, { core });
    const mathOut = driveApi.extractFormFromPacket(mathHtml, verifyCore);
    expect(mathOut.ok).toBe(true);
    expect(mathOut.lines.length).toBeGreaterThanOrEqual(4);
    expect(mathOut.lines[0]).toMatch(/^Solve: /);

    // 2. Real Vocab MC packet built via loader.buildHtml
    const vocabLesson = {
      schema: 'alloflow-take-home-lesson/v2',
      lessonId: 'vocab-test-1',
      revision: 'r1',
      title: 'Plant Words',
      activityTitles: { vocab_meaning: 'Word Meaning' },
      blocks: [{
        activity: 'vocab_meaning',
        title: 'Word Meaning',
        items: [
          { id: 'v1', word: 'habitat', target: 'a natural home', choices: ['a loud noise', 'a natural home', 'a metal tool'] },
          { id: 'v2', word: 'pollen', target: 'yellow flower dust', choices: ['yellow flower dust', 'cold rain', 'tree bark'] }
        ]
      }]
    };
    const vocabHtml = loader.buildHtml(vocabLesson, { core });
    const vocabOut = driveApi.extractFormFromPacket(vocabHtml, verifyCore);
    expect(vocabOut.ok).toBe(true);
    expect(vocabOut.title).toBe('Plant Words');
    expect(vocabOut.lines).toEqual([
      'What does "habitat" mean? | a loud noise | *a natural home | a metal tool',
      'What does "pollen" mean? | *yellow flower dust | cold rain | tree bark'
    ]);
    // Verify round-trip into parseFormLines produces graded MC items
    const formItems = driveApi.parseFormLines(vocabOut.text);
    expect(formItems[0]).toEqual({
      type: 'mc',
      prompt: 'What does "habitat" mean?',
      options: ['a loud noise', 'a natural home', 'a metal tool'],
      points: 1,
      correct: 'a natural home'
    });

    // Rejects non-packet HTML cleanly
    expect(driveApi.extractFormFromPacket('<html><body>Not a packet</body></html>', verifyCore).ok).toBe(false);
  });

  it('renders capability readout on connect and executes sequential folder batch delivery with per-file Drive links', async () => {
    const html = read('packets-drive.html').replace(
      '<meta name="alloflow-mailbox-domain" content="">',
      '<meta name="alloflow-mailbox-domain" content="school.edu">'
    );
    const dom = new JSDOM(html, { url: 'https://packets.school.edu/packets-drive.html', runScripts: 'outside-only' });
    const w = dom.window, d = w.document;
    const delivered = [];
    w.fetch = vi.fn(async (_url, opts) => {
      const body = JSON.parse(opts.body);
      if (body.a === 'hello') return { ok: true, json: async () => ({ ok: true, v: 35, delivery: ['drive', 'doc', 'slides', 'sheet', 'form'] }) };
      if (body.a === 'auth') return { ok: true, json: async () => ({ ok: true, admin: true }) };
      if (body.a === 'deliver') {
        delivered.push(body);
        return { ok: true, json: async () => ({ ok: true, name: body.name, converted: true, url: 'https://docs.google.com/document/d/fake-' + delivered.length + '/edit' }) };
      }
      return { ok: true, json: async () => ({ ok: true }) };
    });
    w.showDirectoryPicker = vi.fn(async () => ({
      async *values() {
        yield { kind: 'file', name: 'report.docx', getFile: async () => ({ name: 'report.docx', size: 12, type: '', arrayBuffer: async () => new TextEncoder().encode('fake-docx-01').buffer }) };
        yield { kind: 'file', name: 'summary.csv', getFile: async () => ({ name: 'summary.csv', size: 10, type: '', arrayBuffer: async () => new TextEncoder().encode('a,b\n1,2\n').buffer }) };
        yield { kind: 'file', name: 'ignore.exe', getFile: async () => ({ name: 'ignore.exe', size: 10, type: '', arrayBuffer: async () => new ArrayBuffer(10) }) };
      }
    }));

    driveApi.mount(d, w);

    // Connect with Workspace domain URL
    d.getElementById('drive-endpoint').value = 'https://script.google.com/a/macros/school.edu/s/AKfycb123456/exec';
    d.getElementById('drive-token').value = 'T'.repeat(32);
    d.getElementById('drive-connect').click();
    await new Promise((r) => setTimeout(r, 30));

    const capCard = d.getElementById('drive-cap-card');
    expect(capCard.hidden).toBe(false);
    expect(capCard.textContent).toContain('v35');
    expect(capCard.textContent).toContain('Google Workspace (school.edu)');
    expect(capCard.textContent).toContain('Address filter · school.edu');
    expect(capCard.textContent).toContain('This does not check student sign-in');
    expect(capCard.textContent).toContain('Google Forms · Update the script to check permission');
    expect(capCard.textContent).not.toContain('Authorized');

    // Pick folder & batch send
    const folderBtn = d.getElementById('drive-pick-folder');
    expect(folderBtn.hidden).toBe(false);
    folderBtn.click();
    await new Promise((r) => setTimeout(r, 30));
    expect(d.getElementById('drive-queue-summary').textContent).toContain('2 files queued');

    d.getElementById('drive-send-file').click();
    await new Promise((r) => setTimeout(r, 40));
    expect(delivered).toHaveLength(2);
    expect(delivered.map((x) => x.name)).toEqual(['report.docx', 'summary.csv']);
    expect(d.getElementById('drive-file-status').textContent).toContain('Sent 2 of 2 file(s)');
    const links = [...d.querySelectorAll('#drive-results-list a')];
    expect(links).toHaveLength(2);
    expect(links[0].href).toBe('https://docs.google.com/document/d/fake-1/edit');
    w.close();
  });
});

describe('Sprint 5: Turnkey District IT config generator & preflight verifier CLI', () => {
  it('generates a validated district-config.json with separate private RTI recovery key, builds a locked site, and catches secret leaks', () => {
    const workDir = mkdtempSync(join(tmpdir(), 'alloflow-sprint5-it-'));
    tempDirs.push(workDir);
    const cfgPath = join(workDir, 'springfield.json');
    const siteOut = join(workDir, 'site-out');

    const logs = [];
    const errs = [];
    const gen = districtCli.runCli([
      '--out=' + cfgPath,
      '--name=Springfield USD',
      '--domain=springfield.k12.us',
      '--client-id=99887766-abc.apps.googleusercontent.com',
      '--origin=https://packets.springfield.k12.us',
      '--generate-rti-key',
      '--emit-oauth-loader',
    ], { log: (s) => logs.push(s), error: (s) => errs.push(s) });

    expect(gen.ok).toBe(true);
    expect(errs).toEqual([]);
    expect(existsSync(cfgPath)).toBe(true);
    expect(existsSync(gen.recoveryPath)).toBe(true);
    expect(existsSync(gen.oauthLoaderPath)).toBe(true);

    const cfgText = readFileSync(cfgPath, 'utf8');
    const cfgObj = JSON.parse(cfgText);
    expect(cfgObj.allowedMailboxDomain).toBe('springfield.k12.us');
    expect(cfgObj.rtiDistrictPublicKey).toMatch(/^AFPK1\./);
    expect(cfgText).not.toContain('AFSK1.');

    const keyText = readFileSync(gen.recoveryPath, 'utf8');
    expect(keyText).toContain('AFSK1.');
    expect(keyText).toContain(cfgObj.rtiDistrictPublicKey);

    // Verify clean config passes --verify
    const verified = districtCli.verifyConfigFile(cfgPath);
    expect(verified.ok).toBe(true);
    expect(verified.errors).toEqual([]);
    expect(verified.warnings.some((w) => /allowedAccountIds/.test(w))).toBe(true);

    // Verify secret-leak guard rejects any config containing AFSK1 or GOCSPX
    const leakyPath = join(workDir, 'leaky.json');
    writeFileSync(leakyPath, JSON.stringify({ ...cfgObj, districtName: 'AFSK1.secretkey1234567890' }), 'utf8');
    const leakyCheck = districtCli.verifyConfigFile(leakyPath);
    expect(leakyCheck.ok).toBe(false);
    expect(leakyCheck.errors[0]).toMatch(/secret/i);

    // End-to-end build with build_packets_site.cjs using the generated config!
    const built = siteBuilder.build({
      out: siteOut,
      pages: ['packets.html', 'packets-class.html', 'packets-drive.html', 'packets-rti.html'],
      districtConfig: cfgPath,
      quiet: true,
    });
    expect(built.count).toBeGreaterThan(10);
    expect(readFileSync(join(siteOut, 'packets-class.html'), 'utf8'))
      .toContain('<meta name="alloflow-mailbox-domain" content="springfield.k12.us">');
    expect(readFileSync(join(siteOut, 'packets-drive.html'), 'utf8'))
      .toContain('<meta name="alloflow-mailbox-domain" content="springfield.k12.us">');
    expect(readFileSync(join(siteOut, 'packets-rti.html'), 'utf8'))
      .toContain('<meta name="alloflow-rti-district-key" content="' + cfgObj.rtiDistrictPublicKey + '">');
    expect(readFileSync(join(siteOut, 'classroom_import_config.js'), 'utf8'))
      .toContain('99887766-abc.apps.googleusercontent.com');
  }, 30000);
});
