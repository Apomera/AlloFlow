'use strict';

import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(__dirname, '..');
const QuizExport = require(path.join(ROOT, 'packets_quiz_export.js'));
const VerifyCore = require(path.join(ROOT, 'packets_verify_core.js'));
const StationBilingual = require(path.join(ROOT, 'packets_station_bilingual.js'));
const ResultsReader = require(path.join(ROOT, 'packets_results_reader.js'));
const DistrictSetup = require(path.join(ROOT, 'packets_district_setup.js'));
const SiteBuilder = require(path.join(ROOT, 'dev-tools', 'build_packets_site.cjs'));

function read(rel) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8');
}

describe('Sprint 35: Air-Gapped Offline Quiz Builder (Mode A Included), RTL Student Quiz Banner & Built-In Student A+ Toggle', () => {
  it('enforces strict air-gapped CSP on packets-quiz-export.html and includes it in --offline-only Mode A builds', () => {
    const html = read('packets-quiz-export.html');
    const js = read('packets_quiz_export.js');
    expect(html).toContain("default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'none'; form-action 'none'; base-uri 'none'");
    expect(html).toContain('<meta name="referrer" content="no-referrer">');
    expect(html).toContain('<span id="product-name">AlloFlow Packets</span>');
    expect(html).toContain('<script src="packets-page.js" defer></script>');
    expect(html).not.toMatch(/\sstyle=/i);
    expect(html).not.toMatch(/\son[a-z]+=/i);
    expect(js).not.toMatch(/\.innerHTML\b|\.outerHTML\b|insertAdjacentHTML|\beval\(|new Function\(/);

    const offlinePlan = SiteBuilder.plan({ offlineOnly: true });
    expect(offlinePlan.pages).toContain('packets-quiz-export.html');
    expect(offlinePlan.pages).not.toContain('packets-drive.html');
    expect(offlinePlan.files.has('packets_quiz_export.js')).toBe(true);
  });

  it('builds a 22-language RTL student quiz with built-in Student A+ toggle passing packets-verify.html HEADLINE.closed with 0 warnings', async () => {
    const sample = [
      'What is 1/2 + 1/4? | 1/4 | *3/4 | 2/6',
      'What does "unpredictable" mean? | *not able to be known ahead | easy to see | built again'
    ].join('\n');

    const html = QuizExport.buildOfflineStudentQuizHtml('Unit 4 Check', sample, {
      verifyCore: VerifyCore,
      homeLang: 'ar',
      stationBilingual: StationBilingual
    });

    const report = VerifyCore.verifyPacket(html, 'unit-4-offline-student-quiz.html');
    expect(report.headline).toBe(VerifyCore.HEADLINE.closed);
    expect(report.script.verdict).toBe('agree');
    expect((report.findings || []).filter((f) => f.cls !== 'expected in this kind of file')).toEqual([]);

    let capturedCsv = '';
    const dom = new JSDOM(html, {
      url: 'https://packets.example.test/unit-4-offline-student-quiz.html',
      runScripts: 'dangerously',
      beforeParse(win) {
        win.Blob = class FakeBlob {
          constructor(parts) { this._text = parts.join(''); }
        };
        win.URL.createObjectURL = (blob) => {
          capturedCsv = blob && blob._text ? blob._text : '';
          return 'blob:ar-csv';
        };
        win.URL.revokeObjectURL = () => {};
        win.HTMLAnchorElement.prototype.click = function () {};
      }
    });

    const doc = dom.window.document;
    const hb = doc.getElementById('q-home-banner');
    expect(hb).toBeTruthy();
    expect(hb.getAttribute('dir')).toBe('rtl');
    expect(hb.getAttribute('lang')).toBe('ar');
    expect(hb.textContent).toMatch(/[\u0600-\u06FF]{6,}/);

    const szBtn = doc.getElementById('q-text-size');
    expect(szBtn).toBeTruthy();
    szBtn.click();
    expect(doc.body.classList.contains('q-text-lg')).toBe(true);
    expect(szBtn.getAttribute('aria-pressed')).toBe('true');
    expect(szBtn.textContent).toBe('Normal text (A)');

    doc.getElementById('q-learner').value = 'SilverHawk';
    doc.querySelectorAll('input[name="q_0"]')[1].checked = true;
    doc.querySelectorAll('input[name="q_1"]')[0].checked = true;
    doc.getElementById('q-check').click();
    expect(doc.getElementById('q-status').textContent).toContain('Checked: 2 of 2');
    doc.getElementById('q-save').click();

    const parsed = await ResultsReader.read(capturedCsv, { name: 'SilverHawk.csv' });
    expect(parsed.ok).toBe(true);
    expect(parsed.sessions[0].learner).toBe('SilverHawk');
    expect(parsed.sessions[0].items.every((it) => it.correct)).toBe(true);

    // Spanish paper quiz with home-language directions banner
    const paperEs = QuizExport.buildPrintableFormQuizHtml('Unit 4 Check', sample, {
      homeLang: 'es',
      stationBilingual: StationBilingual
    });
    expect(paperEs).toContain("script-src 'none'");
    expect(paperEs).toContain('lang="es"');
    expect(paperEs).toContain('Instrucciones (Español)');
    expect(paperEs).toContain('Teacher Answer Key');
  });

  it('mounts packets-quiz-export.html with #form-title=&form-lines= hash scrubbing and wires navigation & Mode A Teacher Card', () => {
    const sample = 'Solve 3x = 12 | 3 | *4 | 9';
    const url = 'https://packets.example.test/packets-quiz-export.html#form-title=' +
      encodeURIComponent('Algebra Check') + '&form-lines=' + encodeURIComponent(sample);
    const dom = new JSDOM(read('packets-quiz-export.html'), { url });
    dom.window.AlloPacketVerify = VerifyCore;
    dom.window.AlloPacketStationBilingual = StationBilingual;
    let lastDownload = '';
    dom.window.URL.createObjectURL = () => 'blob:qe';
    dom.window.URL.revokeObjectURL = () => {};
    dom.window.HTMLAnchorElement.prototype.click = function () { lastDownload = this.download || ''; };

    QuizExport.mount(dom.window.document, dom.window);
    const doc = dom.window.document;
    expect(dom.window.location.hash).toBe('');
    expect(doc.getElementById('qe-title').value).toBe('Algebra Check');
    expect(doc.getElementById('qe-parse-hint').textContent).toContain('1 question ready');
    expect(doc.getElementById('qe-home-lang').options.length).toBeGreaterThan(15);

    doc.getElementById('qe-home-lang').value = 'es';
    doc.getElementById('qe-download-offline').click();
    expect(lastDownload).toBe('algebra-check-offline-student-quiz.html');

    doc.getElementById('qe-download-paper').click();
    expect(lastDownload).toBe('algebra-check-paper-quiz-and-key.html');

    expect(read('packets-page.js')).toContain('packets-quiz-export.html');
    expect(read('packets-lesson-block.html')).toContain('packets-quiz-export.html');
    expect(read('packets-week-planner.html')).toContain('packets-quiz-export.html');

    const modeA = DistrictSetup.buildDistrictConfig({ mode: 'offline', name: 'Oakridge USD' });
    expect(DistrictSetup.formatTeacherRolloutCardHtml(modeA)).toContain('packets-quiz-export.html');
  });
});
