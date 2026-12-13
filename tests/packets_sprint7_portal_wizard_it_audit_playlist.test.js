import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { webcrypto } from 'node:crypto';
import { createRequire } from 'node:module';
import { TextDecoder, TextEncoder } from 'node:util';
import vm from 'node:vm';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const driveApi = require('../packets_drive_deliver.js');
const portalSource = require('../packets_domain_portal_source.js');
const portalBuilder = require('../dev-tools/build_domain_portal_module.cjs');
const MP = require('../packet_math_practice_builder.js');

const read = (file) => readFileSync(file, 'utf8');
const openWindows = [];
afterEach(() => {
  while (openWindows.length) {
    try { openWindows.pop().close(); } catch (_) {}
  }
});

describe('Sprint 7: In-browser DOMAIN-locked School Portal Setup Wizard', () => {
  it('keeps packets_domain_portal_source.js in exact byte-for-byte parity with apps_script/packets_domain_portal/', () => {
    expect(portalSource.codeGs).toBe(read('apps_script/packets_domain_portal/Code.gs'));
    expect(portalSource.indexHtml).toBe(read('apps_script/packets_domain_portal/Index.html'));
    expect(portalSource.manifestJson).toBe(read('apps_script/packets_domain_portal/appsscript.json'));
    expect(portalSource.readmeMd).toBe(read('apps_script/packets_domain_portal/README.md'));
    expect(read('packets_domain_portal_source.js')).toBe(portalBuilder.buildSourceModuleText());
  });

  it('copies Code.gs, Index.html, appsscript.json and downloads the setup bundle from packets-drive.html', async () => {
    const dom = new JSDOM(read('packets-drive.html'), { url: 'https://packets.school.edu/packets-drive.html', runScripts: 'outside-only' });
    const w = dom.window, d = w.document;
    openWindows.push(w);
    w.AlloDomainPortalSource = portalSource;
    const copied = [];
    Object.defineProperty(w.navigator, 'clipboard', {
      configurable: true,
      value: { writeText: vi.fn(async (t) => { copied.push(t); }) }
    });
    const blobs = [];
    w.URL.createObjectURL = (b) => { blobs.push(b); return 'blob:dp'; };
    w.URL.revokeObjectURL = () => {};
    w.HTMLAnchorElement.prototype.click = function () {};

    driveApi.mount(d, w);

    d.getElementById('dp-copy-code').click();
    d.getElementById('dp-copy-index').click();
    d.getElementById('dp-copy-manifest').click();
    await new Promise((r) => setTimeout(r, 30));

    expect(copied).toEqual([portalSource.codeGs, portalSource.indexHtml, portalSource.manifestJson]);
    expect(d.getElementById('dp-status').textContent).toContain('Copied appsscript.json');

    d.getElementById('dp-download-bundle').click();
    await new Promise((r) => setTimeout(r, 30));
    expect(blobs).toHaveLength(1);
    expect(d.getElementById('dp-status').textContent).toContain('AlloFlow-Domain-Portal-Setup.txt');
  });
});

describe('Sprint 7: School IT Batch Folder Audit & CSV Summary on packets-verify.js', () => {
  it('progressively mounts #choose-folder, audits multiple HTML packets from a folder, and copies a formula-safe batch CSV summary', async () => {
    const lender = { crypto: webcrypto };
    lender.window = lender;
    new Function('window', read('word_sounds_take_home_loader.js')).call(lender, lender);
    const loader = lender.AlloWordSoundsTakeHome;
    const goodHtml = MP.buildMathPracticePacket({ lesson: MP.lessonFromMathPractice({ loader, mode: 'ccc', factSet: 'mul-7' }), loader }).html;
    const badHtml = goodHtml.replace('</script>', '\n/* tampered */\n</script>');

    const dom = new JSDOM(read('packets-verify.html'), { url: 'https://packets.test/packets-verify.html', runScripts: 'outside-only', pretendToBeVisual: true });
    const w = dom.window, d = w.document;
    openWindows.push(w);
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    w.HTMLElement.prototype.scrollIntoView = () => {};
    const copied = [];
    Object.defineProperty(w.navigator, 'clipboard', {
      configurable: true,
      value: { writeText: vi.fn(async (t) => { copied.push(t); }) }
    });
    w.showDirectoryPicker = vi.fn(async () => ({
      async *values() {
        yield { kind: 'file', name: '.hidden.html', getFile: async () => ({ name: '.hidden.html', size: 10, arrayBuffer: async () => new TextEncoder().encode('x').buffer }) };
        yield { kind: 'file', name: '=formula-name.html', getFile: async () => ({ name: '=formula-name.html', size: goodHtml.length, arrayBuffer: async () => new TextEncoder().encode(goodHtml).buffer }) };
        yield {
          kind: 'directory',
          name: 'Review',
          async *values() {
            yield { kind: 'file', name: 'tampered.html', getFile: async () => ({ name: 'tampered.html', size: badHtml.length, arrayBuffer: async () => new TextEncoder().encode(badHtml).buffer }) };
          }
        };
      }
    }));

    for (const s of ['packets-page.js', 'packets_verify_core.js', 'packets_samples/sample_practice.js', 'packets_samples/sample_check.js', 'packets_samples/sample_changed.js', 'packets-verify.js']) {
      w.eval(read(s));
    }

    const folderBtn = d.getElementById('choose-folder');
    expect(folderBtn).toBeTruthy();
    expect(folderBtn.textContent).toBe('Audit a folder');
    folderBtn.click();

    for (let i = 0; i < 100 && d.querySelectorAll('#report-list > article').length < 2; i++) {
      await new Promise((r) => setTimeout(r, 15));
    }
    expect(d.querySelectorAll('#report-list > article')).toHaveLength(2);

    const copyBtn = d.getElementById('copy-batch-csv');
    expect(copyBtn).toBeTruthy();
    expect(copyBtn.hidden).toBe(false);
    copyBtn.click();
    await new Promise((r) => setTimeout(r, 30));

    expect(copied).toHaveLength(1);
    const csv = copied[0];
    expect(csv).toContain('"file","checked_at","kind","result","script_hash_verdict","script_sha256","not_expected","needs_look","headline"');
    // Leading = in filename is formula-escaped
    expect(csv).toContain('"\'=formula-name.html"');
    expect(csv).toContain('"closed"');
    expect(csv).toContain('"tampered.html"');
    expect(csv).toContain('"differs"');
  });
});

describe('Sprint 7: Unit Playlists Folder Stage Import & Google Drive/Docs Handoffs', () => {
  it('mounts #btn-import-folder, imports sorted offline packets into stages, and hands off Word passport (.docx) and playlist HTML to Drive', async () => {
    const lender = { crypto: webcrypto };
    lender.window = lender;
    new Function('window', read('word_sounds_take_home_loader.js')).call(lender, lender);
    const loader = lender.AlloWordSoundsTakeHome;
    const mathHtml = MP.buildMathPracticePacket({ lesson: MP.lessonFromMathPractice({ loader, mode: 'ccc', factSet: 'mul-7' }), loader }).html;

    const html = read('packets-playlist.html');
    const scripts = [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/gi)].map((m) => m[1]);
    const dom = new JSDOM(html, { url: 'https://packets.test/packets-playlist.html', runScripts: 'outside-only', pretendToBeVisual: true });
    const w = dom.window, d = w.document;
    openWindows.push(w);
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    Object.defineProperty(w, 'crypto', { configurable: true, value: webcrypto });
    w.HTMLElement.prototype.scrollIntoView = () => {};
    w.URL.createObjectURL = () => 'blob:pl';
    w.URL.revokeObjectURL = () => {};

    w.showDirectoryPicker = vi.fn(async () => ({
      async *values() {
        yield {
          kind: 'file',
          name: '01-math-facts.html',
          getFile: async () => ({
            name: '01-math-facts.html',
            size: mathHtml.length,
            arrayBuffer: async () => new TextEncoder().encode(mathHtml).buffer
          })
        };
      }
    }));

    const ctx = dom.getInternalVMContext();
    vm.runInContext(read('packets_docx.js'), ctx, { filename: 'packets_docx.js' });
    for (const s of scripts) {
      vm.runInContext(read(s), ctx, { filename: s });
    }
    d.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
    await new Promise((r) => setTimeout(r, 50));

    const redirected = [];
    w.AlloPacketHandoff.redirect = vi.fn(async (file, href, hash) => {
      redirected.push({ file, href, hash });
      return true;
    });

    // Move to Step 2 and import from folder
    d.getElementById('next-1').click();
    const beforeStages = d.querySelectorAll('#stage-list > li').length;
    const folderBtn = d.getElementById('btn-import-folder');
    expect(folderBtn).toBeTruthy();
    folderBtn.click();
    for (let i = 0; i < 100 && d.querySelectorAll('#stage-list > li').length <= beforeStages; i++) {
      await new Promise((r) => setTimeout(r, 15));
    }
    expect(d.querySelectorAll('#stage-list > li').length).toBe(beforeStages + 1);

    // Move to Step 3 and verify both Drive handoffs (.docx passport + .html playlist)
    d.getElementById('next-2').click();
    await new Promise((r) => setTimeout(r, 80));

    const docxDrive = d.getElementById('send-docx-drive');
    const htmlDrive = d.getElementById('send-html-drive');
    expect(docxDrive).toBeTruthy();
    expect(htmlDrive).toBeTruthy();

    docxDrive.click();
    for (let i = 0; i < 100 && redirected.length < 1; i++) await new Promise((r) => setTimeout(r, 15));
    expect(redirected[0].href).toBe('packets-drive.html');
    expect(redirected[0].hash).toBe('#deliver-file');
    expect(redirected[0].file.name).toMatch(/\.docx$/);
    expect(Array.from(new Uint8Array(redirected[0].file.bytes.slice(0, 2)))).toEqual([0x50, 0x4b]);

    htmlDrive.click();
    for (let i = 0; i < 100 && redirected.length < 2; i++) await new Promise((r) => setTimeout(r, 15));
    expect(redirected[1].href).toBe('packets-drive.html');
    expect(redirected[1].hash).toBe('#deliver-file');
    expect(redirected[1].file.name).toMatch(/\.html$/);
    expect(new TextDecoder().decode(new Uint8Array(redirected[1].file.bytes))).toContain('alloflow-packet-manifest');
  });
});
