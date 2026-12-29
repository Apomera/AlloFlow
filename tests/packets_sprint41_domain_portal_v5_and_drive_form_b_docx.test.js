import { describe, expect, it, afterEach } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

const portalSource = require(path.join(ROOT, 'packets_domain_portal_source.js'));
const ZipLib = require(path.join(ROOT, 'packets_zip.js'));
globalThis.AlloPacketZip = ZipLib;
const DocxLib = require(path.join(ROOT, 'packets_docx.js'));

const openWindows = [];
afterEach(() => {
  while (openWindows.length) {
    try { openWindows.pop().close(); } catch (_) {}
  }
});

describe('Sprint 41: Mode B2 Domain Portal v5 & Drive Hub Form B / Word DOCX parity', () => {
  it('upgrades Domain Portal to v5 with copy-link URLs, owner-gated extendPortalPack, code-name submission roster, retry bar, and source parity', () => {
    const codeGs = read('apps_script/packets_domain_portal/Code.gs');
    const indexHtml = read('apps_script/packets_domain_portal/Index.html');
    const manifestJson = read('apps_script/packets_domain_portal/appsscript.json');
    const readmeMd = read('apps_script/packets_domain_portal/README.md');

    expect(portalSource.version).toBeGreaterThanOrEqual(5);
    expect(portalSource.codeGs).toBe(codeGs);
    expect(portalSource.indexHtml).toBe(indexHtml);
    expect(portalSource.manifestJson).toBe(manifestJson);
    expect(portalSource.readmeMd).toBe(readmeMd);

    // Strict iframe sandbox & accessibility hooks preserved
    expect(indexHtml).toContain('<iframe id="player-frame" title="Practice lesson" sandbox="allow-scripts" hidden></iframe>');
    expect(indexHtml).not.toContain('allow-same-origin');
    expect(indexHtml).toContain('id="turnin-retry"');
    expect(indexHtml).toContain(':focus-visible');
    expect(indexHtml).toContain('forced-colors: active');
    expect(indexHtml).toContain('Who turned in?');
    expect(indexHtml).toContain('extendPortalPack');

    // Execute Code.gs inside a mock Google Apps Script sandbox
    const packIdOpen = 'PK-11111111-1111-4111-8111-111111111111';
    const packIdClosed = 'PK-22222222-2222-4222-8222-222222222222';
    const files = [
      {
        name: 'pack-' + packIdOpen + '.json',
        content: JSON.stringify({
          packId: packIdOpen,
          title: 'Week 5 Fractions',
          k: 'secretOpenKey1234567890',
          createdAt: '2026-12-13T12:00:00.000Z',
          expiresAt: '2099-01-01T00:00:00.000Z',
          revoked: false,
        }),
      },
      {
        name: 'pack-' + packIdClosed + '.json',
        content: JSON.stringify({
          packId: packIdClosed,
          title: 'Week 4 Vowels',
          k: 'secretClosedKey12345678',
          createdAt: '2026-12-10T12:00:00.000Z',
          expiresAt: '2020-01-01T00:00:00.000Z',
          revoked: true,
        }),
      },
      {
        name: 'submission-' + packIdOpen + '-aaaa1111.csv',
        content: '\uFEFFformat,session_id,packet_id,packet_version,form,mode,learner,started_local\r\nalloflow-packet-result/1,s1,p1,1,offline-quiz,practice,BlueFox,2026-12-13T12:05:00\r\n',
      },
      {
        name: 'submission-' + packIdOpen + '-bbbb2222.json',
        content: JSON.stringify({
          kind: 'alloflow-take-home-submission',
          studentName: 'RedPanda',
          takeHomeResult: { learner: 'RedPanda' },
        }),
      },
    ];

    let activeEmail = 'student@oakridge.edu';
    const makeIter = (arr) => {
      let i = 0;
      return { hasNext: () => i < arr.length, next: () => arr[i++] };
    };
    const wrapFile = (f) => ({
      getName: () => f.name,
      getBlob: () => ({ getDataAsString: () => f.content }),
      setContent: (next) => { f.content = String(next); },
      getSize: () => Buffer.byteLength(f.content, 'utf8'),
      getDateCreated: () => new Date('2026-12-13T12:10:00.000Z'),
    });
    const fakeFolder = {
      getFiles: () => makeIter(files.map(wrapFile)),
      getFilesByName: (name) => makeIter(files.filter((f) => f.name === name).map(wrapFile)),
    };
    const sandbox = {
      PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => (k === 'ALLOWED_DOMAIN' ? 'oakridge.edu' : '') }) },
      Session: {
        getActiveUser: () => ({ getEmail: () => activeEmail }),
        getEffectiveUser: () => ({ getEmail: () => 'teacher@oakridge.edu' }),
      },
      ScriptApp: {
        getService: () => ({ getUrl: () => 'https://script.google.com/a/macros/oakridge.edu/s/PORTAL_ID/exec' }),
      },
      DriveApp: { getFoldersByName: () => makeIter([fakeFolder]) },
    };
    vm.createContext(sandbox);
    vm.runInContext(codeGs, sandbox);

    // 1. Student cannot call owner-only functions (fail-closed)
    expect(sandbox.extendPortalPack(packIdClosed, 7)).toEqual({ ok: false, e: 'not-owner' });
    expect(sandbox.listPortalSubmissions(packIdOpen)).toEqual({ ok: false, e: 'not-owner' });

    // 2. Owner sees copyable studentUrl on open pack and empty URL on closed pack
    activeEmail = 'teacher@oakridge.edu';
    const listed = sandbox.listPortalPacks();
    expect(listed.ok).toBe(true);
    const openPack = listed.packs.find((p) => p.packId === packIdOpen);
    const closedPack = listed.packs.find((p) => p.packId === packIdClosed);
    expect(openPack.studentUrl).toBe(
      'https://script.google.com/a/macros/oakridge.edu/s/PORTAL_ID/exec?id=' + packIdOpen + '&k=secretOpenKey1234567890'
    );
    expect(closedPack.studentUrl).toBe('');

    // 3. Owner extends/reopens closed pack by 7 days
    const extended = sandbox.extendPortalPack(packIdClosed, 7);
    expect(extended.ok).toBe(true);
    expect(extended.revoked).toBe(false);
    expect(Date.parse(extended.expiresAt)).toBeGreaterThan(Date.now() + 6 * 86400000);
    expect(extended.studentUrl).toContain(packIdClosed);
    const afterExtend = sandbox.listPortalPacks().packs.find((p) => p.packId === packIdClosed);
    expect(afterExtend.closed).toBe(false);
    expect(afterExtend.studentUrl).toContain('secretClosedKey12345678');

    // 4. Owner lists submitted code names cleanly without any email address
    const subs = sandbox.listPortalSubmissions(packIdOpen);
    expect(subs.ok).toBe(true);
    expect(subs.submissions.map((s) => s.codeName).sort()).toEqual(['BlueFox', 'RedPanda']);
    expect(JSON.stringify(subs)).not.toContain('@oakridge.edu');
  });

  it('wires Form B shuffle and editable Word DOCX quiz export across offline downloads and Google Forms in packets-drive.html', async () => {
    const html = read('packets-drive.html');
    const dom = new JSDOM(html, {
      url: 'https://packets.school.test/packets-drive.html',
      runScripts: 'outside-only',
    });
    openWindows.push(dom.window);

    const downloads = [];
    dom.window.URL.createObjectURL = (blob) => {
      downloads.push({ size: blob ? blob.size : 0, type: blob ? blob.type : '' });
      return 'blob:drive-test-' + downloads.length;
    };
    dom.window.URL.revokeObjectURL = () => {};

    const sentPayloads = [];
    dom.window.fetch = async (_url, init) => {
      const body = JSON.parse(String((init && init.body) || '{}'));
      sentPayloads.push(body);
      if (body.a === 'hello') {
        return { ok: true, json: async () => ({ ok: true, v: 29, delivery: ['drive', 'docs', 'forms'] }) };
      }
      if (body.a === 'auth') {
        return { ok: true, json: async () => ({ ok: true, admin: true }) };
      }
      if (body.a === 'deliverform') {
        return { ok: true, json: async () => ({ ok: true, items: body.items.length, editUrl: 'https://docs.google.com/forms/d/TEST/edit' }) };
      }
      return { ok: true, json: async () => ({ ok: true }) };
    };

    const ctx = dom.getInternalVMContext();
    for (const s of ['packets-page.js', 'packets_handoff.js', 'packets_verify_core.js', 'packets_station_bilingual.js', 'packets_zip.js', 'packets_docx.js', 'packets_quiz_export.js', 'packets_drive_deliver.js']) {
      vm.runInContext(read(s), ctx, { filename: s });
    }

    const doc = dom.window.document;
    doc.getElementById('drive-form-section').hidden = false;
    doc.getElementById('form-title').value = 'Unit 5 Check';
    doc.getElementById('form-items').value = [
      'Which fraction equals 1/2? | 1/3 | *2/4 | 3/4 | 1/5',
      'What is 9 × 6? | 45 | 52 | *54 | 63',
    ].join('\n');
    doc.getElementById('form-shuffle').checked = true;

    // 1. Offline Word .docx download (zero mailbox needed)
    doc.getElementById('form-download-docx').click();
    expect(downloads).toHaveLength(1);
    expect(downloads[0].type).toBe(DocxLib.MIME);
    expect(doc.getElementById('drive-form-status').textContent).toContain('unit-5-check-form-b-quiz-and-key.docx');

    // 2. Connect Full Class Mailbox & create Form B Google Form
    doc.getElementById('drive-endpoint').value = 'https://script.google.com/a/macros/oakridge.edu/s/FULLBOX123456/exec';
    doc.getElementById('drive-token').value = 'A'.repeat(36);
    doc.getElementById('drive-connect').click();
    await new Promise((r) => setTimeout(r, 25));

    doc.getElementById('drive-send-form').click();
    await new Promise((r) => setTimeout(r, 25));

    const formReq = sentPayloads.find((p) => p.a === 'deliverform');
    expect(formReq).toBeTruthy();
    expect(formReq.title).toBe('Unit 5 Check (Form B)');
    expect(formReq.items).toHaveLength(2);
    expect(formReq.items[0].options).not.toEqual(['1/3', '2/4', '3/4', '1/5']);
    for (const [index, correct] of ['2/4', '54'].entries()) {
      const item = formReq.items[index];
      expect(item.answer).toEqual([item.options.indexOf(correct)]);
      expect(item.options[item.answer[0]]).toBe(correct);
      expect(item.points).toBe(1);
    }
  });
});
