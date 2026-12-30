import { describe, expect, it, afterEach } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

const DistrictSetup = require(path.join(ROOT, 'packets_district_setup.js'));
const { buildRelease } = require(path.join(ROOT, 'dev-tools', 'build_district_release.cjs'));
const ZipLib = require(path.join(ROOT, 'packets_zip.js'));
globalThis.AlloPacketZip = ZipLib;
const DocxLib = require(path.join(ROOT, 'packets_docx.js'));
const LessonBlock = require(path.join(ROOT, 'packets_lesson_block.js'));

const createdDirs = [];
const openWindows = [];

afterEach(() => {
  while (openWindows.length) {
    try { openWindows.pop().close(); } catch (_) {}
  }
  while (createdDirs.length) {
    try { fs.rmSync(createdDirs.pop(), { recursive: true, force: true }); } catch (_) {}
  }
});

function extractDocxXml(bytes) {
  const buf = Buffer.from(bytes);
  expect(buf[0]).toBe(0x50);
  expect(buf[1]).toBe(0x4b);
  const text = buf.toString('utf8');
  const start = text.indexOf('<w:document');
  const end = text.indexOf('</w:document>', start);
  expect(start).toBeGreaterThan(-1);
  expect(end).toBeGreaterThan(start);
  return text.slice(start, end + '</w:document>'.length);
}

describe('Sprint 43: Server header microphone parity, SHA256SUMS.txt district checksums & Lesson Block Word DOCX exports', () => {
  it('scopes local recording to the reader, word maker, guided pathway and civics routes across server configs', () => {
    const modeB = DistrictSetup.buildDistrictConfig({ mode: 'apps-script', name: 'Oakridge USD', domain: 'oakridge.edu' });
    const modeA = DistrictSetup.buildDistrictConfig({ mode: 'offline', name: 'Oakridge USD' });

    const nginx = DistrictSetup.formatServerHeadersConfig('nginx', modeB);
    expect(nginx.content).toContain('location = /packets-qr.html');
    expect(nginx.content).toContain('location = /packets-make.html');
    expect(nginx.content).toContain('location = /packets-read-along.html');
    expect(nginx.content.match(/microphone=\(self\)/g)).toHaveLength(12);
    // Base and both URL forms of each of the seven exceptions need full security headers.
    expect(nginx.content.match(/X-Frame-Options "DENY"/g)).toHaveLength(15);

    const apacheB = DistrictSetup.formatServerHeadersConfig('apache', modeB);
    const apacheA = DistrictSetup.formatServerHeadersConfig('apache', modeA);
    for (const config of [apacheA, apacheB]) {
      expect(config.content).toContain('^(packets-make|packets-read-along|packets-pathway|packets-literacy-cbm|packets-story-trail|pae-library)(\\.html)?$');
      expect(config.content).not.toMatch(/voice|allopedia-k3/);
    }

    const iis = DistrictSetup.formatServerHeadersConfig('iis', modeB);
    expect(iis.content).toContain('<location path="packets-qr.html">');
    expect(iis.content).toContain('<location path="packets-make.html">');
    expect(iis.content).toContain('<location path="packets-read-along.html">');
    expect(iis.content.match(/microphone=\(self\)/g)).toHaveLength(12);

    const cf = DistrictSetup.formatServerHeadersConfig('cloudflare', modeB);
    expect(cf.content).toContain('/packets-qr.html');
    expect(cf.content).toContain('/packets-make.html');
    expect(cf.content).toContain('/packets-read-along.html');
    const xml = new JSDOM(iis.content, { contentType: 'application/xml' });
    openWindows.push(xml.window);
    const expected = require('../dev-tools/build_packets_site.cjs').ALLOW;
    for (const [page, permissions] of Object.entries(expected)) {
      const policy = permissions.microphone ? 'camera=(), microphone=(self), geolocation=()' : 'camera=(self), microphone=(), geolocation=()';
      for (const route of [page, page.replace(/\.html$/, '')]) {
        const block = nginx.content.split('location = /' + route + ' {')[1].split('}')[0];
        expect(block).toContain('X-Frame-Options "DENY"');
        expect(block).toContain('Permissions-Policy "' + policy + '"');
        const selector = 'location[path="' + route + '"] add[name="Permissions-Policy"]';
        expect(xml.window.document.querySelector(selector).getAttribute('value')).toBe(policy);
        expect(cf.content).toContain('/' + route + '\n  ! Permissions-Policy\n  Permissions-Policy: ' + policy);
      }
    }
    for (const config of [cf, nginx, iis, apacheA, apacheB]) {
      expect(config.content).toContain('camera=(), microphone=(), geolocation=()');
      expect(config.content).not.toContain('camera=(self), microphone=(self)');
    }
  });

  it('writes a verifiable POSIX SHA256SUMS.txt outside site/ in turnkey build_district_release.cjs', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'allo-s43-rel-'));
    createdDirs.push(tmp);
    const outDir = path.join(tmp, 'release');
    const res = buildRelease({
      out: outDir,
      pages: ['packets.html', 'packets-verify.html', 'packets-lesson-block.html'],
      log: () => {},
    });
    expect(res.ok).toBe(true);
    expect(res.checksumsPath).toBe(path.join(outDir, 'SHA256SUMS.txt'));
    expect(fs.existsSync(res.checksumsPath)).toBe(true);
    expect(fs.existsSync(path.join(res.siteDir, 'SHA256SUMS.txt'))).toBe(false);

    const lines = fs.readFileSync(res.checksumsPath, 'utf8').trim().split('\n');
    expect(lines.length).toBeGreaterThan(10);
    expect(lines.some((ln) => ln.endsWith('  site/packets-site-manifest.json'))).toBe(true);

    // Every single entry in SHA256SUMS.txt matches actual file digest on disk
    for (const line of lines) {
      const m = /^([a-f0-9]{64})  (site\/.+)$/.exec(line);
      expect(m, line).toBeTruthy();
      const actual = crypto.createHash('sha256').update(fs.readFileSync(path.join(outDir, m[2]))).digest('hex');
      expect(actual, m[2]).toBe(m[1]);
    }

    const summary = fs.readFileSync(res.summaryPath, 'utf8');
    expect(summary).toContain('SHA256SUMS.txt');
    // 2026-12-13 (47369aed58): the portal is v6 (tests/packets_sprint51_quiz_open_bridge_csv_aiken_import_and_runbook_v6.test.js pins the same line).
    expect(summary).toContain('Student Portal v6');
  }, 30000);

  it('exports editable Word DOCX Sub-Ready Plans and MTSS Intervention Log Receipts from packets-lesson-block.html', () => {
    const plan = {
      title: 'Group B — 20-Min Structured Literacy',
      learners: ['BlueFox', 'RedPanda'],
      words: ['marsh', 'ripple'],
      steps: [
        { minutes: 5, title: 'Sound-Box Dictation', studio: 'spelling', note: 'Focus on r-controlled ar', elapsedSec: 280, completed: true },
        { minutes: 5, title: 'Echo Fluency', studio: 'fluency', note: 'Model phrasing', elapsedSec: 300, completed: true },
      ],
      totalElapsedSec: 580,
      finishedAt: '2026-12-13T18:00:00.000Z',
    };

    const planDocx = LessonBlock.buildSubPlanDocx(plan, { docxLib: DocxLib, now: new Date('2026-12-13T12:00:00Z') });
    expect(planDocx.filename).toBe('Packets-lesson-block-plan-2026-12-13.docx');
    const planXml = extractDocxXml(planDocx.bytes);
    expect(planXml).toContain('Group B — 20-Min Structured Literacy');
    expect(planXml).toContain('BlueFox, RedPanda');
    expect(planXml).toContain('marsh, ripple');
    expect(planXml).toContain('Sound-Box Dictation');

    const receiptDocx = LessonBlock.buildBlockReceiptDocx(plan, { docxLib: DocxLib });
    expect(receiptDocx.filename).toBe('Packets-MTSS-intervention-log-2026-12-13.docx');
    const recXml = extractDocxXml(receiptDocx.bytes);
    expect(recXml).toContain('MTSS / RTI Small-Group Intervention Log');
    expect(recXml).toContain('09:40');
    expect(recXml).toContain('Completed');

    // JSDOM end-to-end click test on packets-lesson-block.html
    const html = read('packets-lesson-block.html');
    const dom = new JSDOM(html, { url: 'https://packets.school.test/packets-lesson-block.html', runScripts: 'outside-only' });
    openWindows.push(dom.window);
    const downloads = [];
    dom.window.URL.createObjectURL = (blob) => {
      downloads.push({ size: blob ? blob.size : 0, type: blob ? blob.type : '' });
      return 'blob:lb-docx-' + downloads.length;
    };
    dom.window.URL.revokeObjectURL = () => {};
    const ctx = dom.getInternalVMContext();
    for (const s of ['packets-page.js', 'packets_handoff.js', 'packets_zip.js', 'packets_docx.js', 'packets_lesson_block.js']) {
      vm.runInContext(read(s), ctx, { filename: s });
    }
    const doc = dom.window.document;
    doc.getElementById('lb-learners').value = 'BlueFox, RedPanda';
    doc.getElementById('lb-print-plan-docx').click();
    expect(downloads).toHaveLength(1);
    expect(downloads[0].type).toBe(DocxLib.MIME);
    expect(doc.getElementById('lb-setup-status').textContent).toContain('.docx');

    // Run block -> finish -> download Word MTSS receipt
    doc.getElementById('lb-start').click();
    doc.getElementById('lb-finish-early').click();
    doc.getElementById('lb-done-receipt-docx').click();
    expect(downloads).toHaveLength(2);
    expect(downloads[1].type).toBe(DocxLib.MIME);
    expect(doc.getElementById('lb-done-status').textContent).toContain('MTSS');
  });
});
