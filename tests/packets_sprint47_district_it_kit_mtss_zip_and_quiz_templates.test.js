import { describe, it, expect, afterEach } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { JSDOM } from 'jsdom';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');

function concatParts(parts) {
  const arr = Array.isArray(parts) ? parts : [parts];
  return Buffer.concat(arr.map((p) => Buffer.from(p instanceof Uint8Array ? p : new Uint8Array(p))));
}

function readStoreZipEntries(buf) {
  const b = Buffer.from(buf);
  const out = {};
  let off = 0;
  while (off + 30 <= b.length && b.readUInt32LE(off) === 0x04034b50) {
    const compSize = b.readUInt32LE(off + 18);
    const nameLen = b.readUInt16LE(off + 26);
    const extraLen = b.readUInt16LE(off + 28);
    const name = b.slice(off + 30, off + 30 + nameLen).toString('utf8');
    const dataStart = off + 30 + nameLen + extraLen;
    out[name] = b.slice(dataStart, dataStart + compSize);
    off = dataStart + compSize;
  }
  return out;
}

describe('Sprint 47 — Complete District IT Kit ZIP, MTSS Evidence Packet ZIP, K-8 Quiz Templates & Student High-Contrast Mode', () => {
  const openWindows = [];
  afterEach(() => {
    while (openWindows.length) {
      try { openWindows.pop().close(); } catch (_) {}
    }
  });

  it('builds a 15-file zero-secret District IT Review & Rollout Kit (.zip) in packets-district-setup.html and refuses secrets fail-closed', () => {
    const Setup = require(path.join(ROOT, 'packets_district_setup.js'));
    const ZipLib = require(path.join(ROOT, 'packets_zip.js'));
    const DocxLib = require(path.join(ROOT, 'packets_docx.js'));

    const cfg = Setup.buildDistrictConfig({
      mode: 'oauth',
      name: 'Crestview USD',
      domain: 'crestview.k12.org',
      clientId: '555444333-crestview.apps.googleusercontent.com',
      origins: 'https://packets.crestview.k12.org',
      rtiPublicKey: 'AFPK1.' + 'A'.repeat(43)
    });
    expect(cfg.ok).toBe(true);

    const kit = Setup.buildDistrictItKitZip(cfg, { zipLib: ZipLib, docxLib: DocxLib });
    expect(kit).toBeTruthy();
    expect(kit.filename).toBe('crestview-usd-district-it-kit.zip');
    expect(kit.count).toBe(15);

    const entries = readStoreZipEntries(concatParts(kit.parts));
    expect(entries['crestview-usd-district-config.json']).toBeTruthy();
    expect(entries['crestview-usd-classroom-oauth-loader.json']).toBeTruthy();
    expect(entries['docs/IT-Security-Review-Brief.html']).toBeTruthy();
    expect(entries['docs/IT-Security-Review-Brief.docx']).toBeTruthy();
    expect(entries['docs/IT-Go-Live-Runbook.html']).toBeTruthy();
    expect(entries['docs/TEACHER-DAY-1-QUICK-CARD.html']).toBeTruthy();
    expect(entries['docs/TEACHER-DAY-1-QUICK-CARD.docx']).toBeTruthy();
    expect(entries['docs/GOOGLE-WORKSPACE-ADMIN-GUIDE.txt']).toBeTruthy();
    expect(entries['server-headers/alloflow-packets-nginx.conf']).toBeTruthy();
    expect(entries['server-headers/alloflow-packets.htaccess']).toBeTruthy();
    expect(entries['server-headers/web.config']).toBeTruthy();
    expect(entries['server-headers/_headers']).toBeTruthy();
    expect(entries['README-START-HERE.txt']).toBeTruthy();

    // Zero secret material anywhere in the ZIP
    for (const [name, buf] of Object.entries(entries)) {
      if (name.endsWith('.docx')) {
        const xml = readStoreZipEntries(buf)['word/document.xml'].toString('utf8');
        expect(xml).toContain('Crestview USD');
      } else {
        const txt = buf.toString('utf8');
        expect(txt).not.toMatch(/AFSK1\.|GOCSPX-|BEGIN\s+PRIVATE\s+KEY/i);
      }
    }

    // Fail-closed guards
    expect(Setup.buildDistrictItKitZip({ ok: false }, { zipLib: ZipLib })).toBeNull();
    expect(() => Setup.buildDistrictItKitZip({
      ok: true,
      mode: 'offline',
      slug: 'bad',
      configFileName: 'bad.json',
      serialized: '{"secret":"AFSK1.SHOULD_THROW_1234567890"}',
      config: {}
    }, { zipLib: ZipLib })).toThrow(/secret/i);

    // JSDOM end-to-end click + validation disable state on packets-district-setup.html
    const dom = new JSDOM(read('packets-district-setup.html'), { url: 'https://packets.school.test/packets-district-setup.html', runScripts: 'outside-only' });
    openWindows.push(dom.window);
    const downloads = [];
    dom.window.URL.createObjectURL = (blob) => {
      downloads.push({ size: blob ? blob.size : 0, type: blob ? blob.type : '' });
      return 'blob:it-kit-' + downloads.length;
    };
    dom.window.URL.revokeObjectURL = () => {};
    const ctx = dom.getInternalVMContext();
    for (const s of ['packets-page.js', 'packets_qr_crypto.js', 'packets_zip.js', 'packets_docx.js', 'packets_district_setup.js']) {
      vm.runInContext(read(s), ctx, { filename: s });
    }
    const doc = dom.window.document;
    doc.getElementById('ds-name').value = 'Crestview USD';
    doc.getElementById('ds-domain').value = 'crestview.k12.org';
    doc.getElementById('ds-download-kit-zip').click();
    expect(downloads).toHaveLength(1);
    expect(downloads[0].type).toBe('application/zip');
    expect(doc.getElementById('ds-out-status').textContent).toContain('crestview-usd-district-it-kit.zip');

    // Switching to Mode C without Client ID disables kit download cleanly
    doc.getElementById('ds-mode-c').checked = true;
    doc.getElementById('ds-mode-c').dispatchEvent(new dom.window.Event('change'));
    expect(doc.getElementById('ds-download-kit-zip').disabled).toBe(true);
  });

  it('packages a 6-file MTSS Intervention Evidence Packet (.zip) with readable Results CSV & Word DOCX in packets-lesson-block.html', async () => {
    const LessonBlock = require(path.join(ROOT, 'packets_lesson_block.js'));
    const ResultsReader = require(path.join(ROOT, 'packets_results_reader.js'));
    const ZipLib = require(path.join(ROOT, 'packets_zip.js'));
    const DocxLib = require(path.join(ROOT, 'packets_docx.js'));

    const summary = {
      title: 'Tier-2 Phonics Block',
      learners: ['BlueFox', 'RedPanda'],
      words: ['marsh', 'ripple'],
      startedAt: Date.parse('2026-12-13T14:00:00Z'),
      finishedAt: Date.parse('2026-12-13T14:15:00Z'),
      totalElapsedSec: 900,
      steps: [
        { minutes: 5, title: 'Word Chaining', studio: 'chain', note: 'Swap initial consonant', elapsedSec: 300, completed: true },
        { minutes: 10, title: 'Sound-Box Dictation', studio: 'spelling', note: 'Tap & write', elapsedSec: 600, completed: true }
      ]
    };

    const kit = LessonBlock.buildBlockEvidenceZip(summary, { zipLib: ZipLib, docxLib: DocxLib });
    expect(kit).toBeTruthy();
    expect(kit.filename).toBe('Packets-MTSS-evidence-2026-12-13.zip');
    expect(kit.count).toBe(6);

    const entries = readStoreZipEntries(concatParts(kit.parts));
    expect(Object.keys(entries).sort()).toEqual([
      '01-block-results-log.csv',
      '02-MTSS-intervention-receipt.html',
      '03-MTSS-intervention-log.docx',
      '04-sub-ready-block-plan.html',
      '05-reusable-block-plan.json',
      'README-MTSS-EVIDENCE.txt'
    ]);

    // CSV inside ZIP parses cleanly via real AlloPacketResults.read() into 2 student sessions
    const parsedCsv = await ResultsReader.read(entries['01-block-results-log.csv'].toString('utf8'), { name: '01-block-results-log.csv' });
    expect(parsedCsv.ok).toBe(true);
    expect(parsedCsv.sessions.length).toBe(2);

    // Zero-script receipts + valid Word DOCX + reusable plan JSON
    expect(entries['02-MTSS-intervention-receipt.html'].toString('utf8')).toContain("script-src 'none'");
    expect(entries['04-sub-ready-block-plan.html'].toString('utf8')).toContain("script-src 'none'");
    const docxXml = readStoreZipEntries(entries['03-MTSS-intervention-log.docx'])['word/document.xml'].toString('utf8');
    expect(docxXml).toContain('Tier-2 Phonics Block');
    const reloaded = LessonBlock.parsePlanFile(entries['05-reusable-block-plan.json'].toString('utf8'));
    expect(reloaded.ok).toBe(true);
    expect(reloaded.plan.steps.length).toBe(2);

    // JSDOM end-to-end click on packets-lesson-block.html
    const dom = new JSDOM(read('packets-lesson-block.html'), { url: 'https://packets.school.test/packets-lesson-block.html', runScripts: 'outside-only' });
    openWindows.push(dom.window);
    const downloads = [];
    dom.window.URL.createObjectURL = (blob) => {
      downloads.push({ size: blob ? blob.size : 0, type: blob ? blob.type : '' });
      return 'blob:mtss-' + downloads.length;
    };
    dom.window.URL.revokeObjectURL = () => {};
    const ctx = dom.getInternalVMContext();
    for (const s of ['packets-page.js', 'packets_handoff.js', 'packets_zip.js', 'packets_docx.js', 'packets_lesson_block.js']) {
      vm.runInContext(read(s), ctx, { filename: s });
    }
    const doc = dom.window.document;
    doc.getElementById('lb-start').click();
    doc.getElementById('lb-finish-early').click();
    doc.getElementById('lb-done-zip').click();
    expect(downloads).toHaveLength(1);
    expect(downloads[0].type).toBe('application/zip');
    expect(doc.getElementById('lb-done-status').textContent).toContain('Packets-MTSS-evidence-');
  });

  it('populates K-12 Quick-Check Starter Templates and ships a verified High-Contrast student toggle inside offline student quizzes', () => {
    const QuizExport = require(path.join(ROOT, 'packets_quiz_export.js'));
    const VerifyCore = require(path.join(ROOT, 'packets_verify_core.js'));

    const ids = QuizExport.STARTER_TEMPLATES.map((t) => t.id);
    expect(ids.length).toBe(16);
    expect(new Set(ids).size).toBe(16);
    expect(ids).toEqual(expect.arrayContaining([
      'k2_phonics', 'g35_fractions', 'g36_morphology', 'g68_equations',
      'k2_make_ten', 'g35_place_value', 'g68_unit_rates', 'g912_linear_models',
    ]));
    for (const tpl of QuizExport.STARTER_TEMPLATES) {
      const sum = QuizExport.summarizeFormDraft(tpl.text);
      expect(sum.total).toBe(4);
      expect(sum.autoGradedCount).toBe(3);
      expect(sum.shortCount).toBe(1);
      const mc = QuizExport.parseFormLines(tpl.text).slice(0, 3);
      for (const item of mc) {
        expect(new Set(item.options).size, tpl.id).toBe(item.options.length);
        expect(item.options.filter((value) => value === item.correct), tpl.id).toHaveLength(1);
      }
      const file = QuizExport.buildOfflineStudentQuizHtml(tpl.title, tpl.text, { verifyCore: VerifyCore });
      expect(VerifyCore.verifyPacket(file).result, tpl.id).toBe('closed');
    }

    // Build real student quiz from starter template and verify HEADLINE.closed + 0 warnings
    const fracTpl = QuizExport.STARTER_TEMPLATES.find((t) => t.id === 'g35_fractions');
    const studentHtml = QuizExport.buildOfflineStudentQuizHtml(fracTpl.title, fracTpl.text, { verifyCore: VerifyCore });
    const rep = VerifyCore.verifyPacket(studentHtml);
    expect(rep.headline).toBe(VerifyCore.HEADLINE.closed);
    expect(rep.script.verdict).toBe('agree');
    expect(rep.counts.notExpected).toBe(0);
    expect(rep.counts.look).toBe(0);

    // Run student quiz in JSDOM and verify High-Contrast toggle works cleanly
    const qDom = new JSDOM(studentHtml, { url: 'https://packets.school.test/quiz.html', runScripts: 'dangerously' });
    openWindows.push(qDom.window);
    const hcBtn = qDom.window.document.getElementById('q-contrast');
    expect(hcBtn).toBeTruthy();
    expect(hcBtn.getAttribute('aria-pressed')).toBe('false');
    hcBtn.click();
    expect(qDom.window.document.body.classList.contains('q-hc')).toBe(true);
    expect(hcBtn.getAttribute('aria-pressed')).toBe('true');
    expect(hcBtn.textContent).toBe('Standard contrast');
    hcBtn.click();
    expect(qDom.window.document.body.classList.contains('q-hc')).toBe(false);
    expect(hcBtn.textContent).toBe('High contrast');

    // JSDOM starter template selection on packets-quiz-export.html
    const pageDom = new JSDOM(read('packets-quiz-export.html'), { url: 'https://packets.school.test/packets-quiz-export.html', runScripts: 'outside-only' });
    openWindows.push(pageDom.window);
    const ctx = pageDom.getInternalVMContext();
    for (const s of ['packets-page.js', 'packets_verify_core.js', 'packets_station_bilingual.js', 'packets_zip.js', 'packets_docx.js', 'packets_handoff.js', 'packets_quiz_export.js']) {
      vm.runInContext(read(s), ctx, { filename: s });
    }
    const pDoc = pageDom.window.document;
    const sel = pDoc.getElementById('qe-template');
    sel.value = 'g68_equations';
    sel.dispatchEvent(new pageDom.window.Event('change'));
    expect(pDoc.getElementById('qe-title').value).toBe('Grades 6–8 Equations Quick Check');
    expect(pDoc.getElementById('qe-items').value).toContain('2x + 5 = 17');
    expect(pDoc.getElementById('qe-parse-hint').textContent).toContain('4 questions ready');
    expect(sel.querySelectorAll('optgroup')).toHaveLength(2);
    const items = pDoc.getElementById('qe-items');
    items.value = 'A question I wrote';
    items.dispatchEvent(new pageDom.window.Event('input'));
    const choose = (id) => { sel.value = id; sel.dispatchEvent(new pageDom.window.Event('change')); };
    choose('k2_sound_boxes');
    expect(items.value).toBe('A question I wrote');
    expect(pDoc.getElementById('qe-replace').hidden).toBe(false);
    pDoc.getElementById('qe-keep-draft').click();
    expect(items.value).toBe('A question I wrote');
    expect(pDoc.activeElement).toBe(sel);
    choose('g68_unit_rates');
    pDoc.getElementById('qe-use-template').click();
    expect(items.value).toContain('notebooks');
    expect(pDoc.getElementById('qe-replace').hidden).toBe(true);
    expect(pDoc.activeElement).toBe(pDoc.getElementById('qe-title'));
  });
});
