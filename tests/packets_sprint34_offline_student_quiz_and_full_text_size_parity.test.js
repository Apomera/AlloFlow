'use strict';

import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(__dirname, '..');
const DriveDeliver = require(path.join(ROOT, 'packets_drive_deliver.js'));
const VerifyCore = require(path.join(ROOT, 'packets_verify_core.js'));
const ResultsReader = require(path.join(ROOT, 'packets_results_reader.js'));

function read(rel) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8');
}

describe('Sprint 34: Offline Self-Grading Student Quiz (.html) & 100% Studio Larger-Text (A+) Parity', () => {
  it('builds a SHA-256 CSP offline student quiz verified by packets_verify_core, runs in JSDOM, and exports CSV parsed by packets_results_reader', async () => {
    const sample = [
      'What is 3/4 equivalent to? | 1/2 | *6/8 | 2/3',
      'Which fraction is greater? | 2/5 | *3/5 | 1/5',
      'Explain why 1/2 equals 2/4. </script><script>alert(1)</script>'
    ].join('\n');

    const html = DriveDeliver.buildOfflineStudentQuizHtml('Fractions </script><script>x</script>', sample, {
      verifyCore: VerifyCore
    });

    // 1. Audit generated student file with real AlloPacketVerify ("Look inside a file")
    const report = VerifyCore.verifyPacket(html, 'fractions-offline-student-quiz.html');
    expect(report.headline).toBe(VerifyCore.HEADLINE.closed);
    expect(report.policy.found).toBe(true);
    expect(report.policy.text).toContain("connect-src 'none'");
    expect(report.policy.text).toMatch(/script-src 'sha256-[A-Za-z0-9+/=]+'/);
    expect(report.script.count).toBe(1);
    expect(report.script.verdict).toBe('agree');
    expect(report.script.sha256).toMatch(/^[a-f0-9]{64}$/);
    expect(report.script.sha256).toBe(report.script.inPolicy);
    expect((report.findings || []).filter((f) => f.cls !== 'expected in this kind of file')).toEqual([]);
    expect(report.data.items).toBe(3);

    // Confirm extractFormFromPacket can re-open the saved offline student quiz back into Form lines!
    const reExtracted = DriveDeliver.extractFormFromPacket(html, VerifyCore);
    expect(reExtracted.ok).toBe(true);
    expect(reExtracted.lines.length).toBe(3);
    expect(reExtracted.lines[0]).toContain('*6/8');
    expect(html).not.toContain('</script><script>alert(1)</script>');
    expect(html).not.toContain('</script><script>x</script>');

    // 2. Execute the offline student quiz inside JSDOM as a real student
    let capturedCsv = '';
    const dom = new JSDOM(html, {
      url: 'https://packets.example.test/fractions-offline-student-quiz.html',
      runScripts: 'dangerously',
      beforeParse(win) {
        win.Blob = class FakeBlob {
          constructor(parts) { this._text = parts.join(''); }
        };
        win.URL.createObjectURL = (blob) => {
          capturedCsv = blob && blob._text ? blob._text : '';
          return 'blob:student-csv';
        };
        win.URL.revokeObjectURL = () => {};
        win.HTMLAnchorElement.prototype.click = function () {};
      }
    });

    const doc = dom.window.document;
    doc.getElementById('q-learner').value = 'BlueFox';
    const radios0 = doc.querySelectorAll('input[name="q_0"]');
    expect(radios0.length).toBe(3);
    radios0[1].checked = true; // 6/8
    const radios1 = doc.querySelectorAll('input[name="q_1"]');
    radios1[1].checked = true; // 3/5
    doc.querySelector('.q-text').value = 'Half equals two fourths';

    doc.getElementById('q-check').click();
    expect(doc.getElementById('q-status').textContent).toContain('Checked: 2 of 2 auto-graded question(s) right (3 of 3 answered).');
    expect(doc.getElementById('q-save').disabled).toBe(false);

    doc.getElementById('q-save').click();
    expect(capturedCsv).toContain('alloflow-packet-result/1');
    expect(capturedCsv).toContain('BlueFox');

    // 3. Parse student's exported CSV through real AlloPacketResults.read()
    const parsed = await ResultsReader.read(capturedCsv, { name: 'Packets-quiz-BlueFox.csv' });
    expect(parsed.ok).toBe(true);
    expect(parsed.sessions.length).toBe(1);
    expect(parsed.sessions[0].learner).toBe('BlueFox');
    expect(parsed.sessions[0].items.length).toBe(3);
    expect(parsed.sessions[0].items[0].correct).toBe(true);
    expect(parsed.sessions[0].items[1].correct).toBe(true);
  });

  it('downloads the offline student quiz from packets-drive.html with zero Class Mailbox connected', () => {
    const sample = 'What is 5 + 7? | 11 | *12 | 13';
    const url = 'https://packets.example.test/packets-drive.html#form-title=' +
      encodeURIComponent('Quick Math') + '&form-lines=' + encodeURIComponent(sample);
    const dom = new JSDOM(read('packets-drive.html'), { url });
    dom.window.AlloPacketVerify = VerifyCore;
    let downloadedName = '';
    dom.window.URL.createObjectURL = () => 'blob:offline-quiz';
    dom.window.URL.revokeObjectURL = () => {};
    dom.window.HTMLAnchorElement.prototype.click = function () { downloadedName = this.download || ''; };

    DriveDeliver.mount(dom.window.document, dom.window);
    const doc = dom.window.document;
    doc.getElementById('form-download-offline-quiz').click();
    expect(downloadedName).toBe('quick-math-offline-student-quiz.html');
    expect(doc.getElementById('drive-form-status').textContent).toContain('SHA-256 CSP');
    expect(doc.getElementById('drive-form-status').textContent).toContain('zero mailbox needed');
  });

  it('toggles Larger text (A+) cleanly across all 7 remaining Literacy & Math studios', () => {
    const specs = [
      { html: 'packets-vocab-teach.html', js: 'packets_vocab_teach_studio.js', prefix: 'vt' },
      { html: 'packets-fluency-teach.html', js: 'packets_fluency_teach_studio.js', prefix: 'ft' },
      { html: 'packets-spelling-teach.html', js: 'packets_spelling_teach_studio.js', prefix: 'st' },
      { html: 'packets-sentence-teach.html', js: 'packets_sentence_teach_studio.js', prefix: 'se' },
      { html: 'packets-chain-teach.html', js: 'packets_chain_teach_studio.js', prefix: 'wc' },
      { html: 'packets-word-problem-teach.html', js: 'packets_word_problem_teach_studio.js', prefix: 'wp' },
      { html: 'packets-fraction-teach.html', js: 'packets_fraction_teach_studio.js', prefix: 'fr' }
    ];

    for (const s of specs) {
      const api = require(path.join(ROOT, s.js));
      const dom = new JSDOM(read(s.html), { url: 'https://packets.example.test/' + s.html });
      api.mount(dom.window.document, dom.window);
      const doc = dom.window.document;
      const btn = doc.getElementById(s.prefix + '-text-size');
      expect(btn, s.prefix + ' A+ button').toBeTruthy();
      btn.click();
      expect(doc.body.classList.contains(s.prefix + '-text-lg'), s.prefix + ' text-lg on').toBe(true);
      expect(btn.getAttribute('aria-pressed')).toBe('true');
      expect(btn.textContent).toBe('Normal text (A)');
      btn.click();
      expect(doc.body.classList.contains(s.prefix + '-text-lg'), s.prefix + ' text-lg off').toBe(false);
      expect(btn.textContent).toBe('Larger text (A+)');
    }
  });
});
