import { describe, it, expect } from 'vitest';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { JSDOM } from 'jsdom';
import { createRequire } from 'node:module';
import { indexOfOrThrow } from './helpers/anchored_slice.js';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(__dirname, '..');

describe('Sprint 44 — Multi-School DISTRICT-SHA256SUMS, Offline Checksum Auditor, Runbook v5 & Lesson Block Exit Ticket Bridge', () => {
  it('generates verifiable master DISTRICT-SHA256SUMS.txt and egress posture telemetry in multi-school rollouts', () => {
    const multi = require(path.join(ROOT, 'dev-tools', 'build_multi_school_release.cjs'));
    const setup = require(path.join(ROOT, 'packets_district_setup.js'));

    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-sprint44-multi-'));
    try {
      const rosterPath = path.join(tmp, 'pinecrest-schools.json');
      fs.writeFileSync(rosterPath, JSON.stringify({
        kind: multi.ROSTER_KIND,
        districtName: 'Pinecrest USD',
        allowedMailboxDomain: 'pinecrest.k12.org',
        schools: [
          { id: 'maple-elem', name: 'Maple Elementary', mode: 'offline' },
          { id: 'birch-mid', name: 'Birch Middle', mode: 'apps-script' }
        ]
      }, null, 2), 'utf8');

      const outDir = path.join(tmp, 'rollout');
      const res = multi.buildMultiSchoolRelease({
        rosterPath,
        out: outDir,
        pages: ['packets.html', 'packets-verify.html'],
        log: () => {}
      });

      expect(res.ok).toBe(true);
      expect(res.districtChecksumsPath).toBe(path.join(outDir, 'DISTRICT-SHA256SUMS.txt'));
      expect(fs.existsSync(res.districtChecksumsPath)).toBe(true);
      expect(res.counts).toEqual({ offline: 1, appsScript: 1, oauth: 0 });
      expect(res.schools[0].egressPosture).toBe('zero-egress-csp');
      expect(res.schools[1].egressPosture).toBe('domain-locked-apps-script');

      // Every entry in DISTRICT-SHA256SUMS.txt must resolve cleanly and match actual SHA-256 on disk
      const masterSumsText = fs.readFileSync(res.districtChecksumsPath, 'utf8');
      const lines = masterSumsText.trim().split(/\r?\n/);
      expect(lines.length).toBeGreaterThanOrEqual(7);
      expect(masterSumsText).toContain('  schools/maple-elem/site/packets-site-manifest.json');
      expect(masterSumsText).toContain('  schools/birch-mid/site/packets-site-manifest.json');
      expect(masterSumsText).toContain('  DISTRICT-ROLLOUT-INDEX.csv');

      for (const line of lines) {
        const m = /^([a-f0-9]{64})  (.+)$/.exec(line);
        expect(m, 'valid POSIX sha256sum line: ' + line).toBeTruthy();
        const target = path.join(outDir, m[2]);
        expect(fs.existsSync(target), 'exists: ' + m[2]).toBe(true);
        const actual = crypto.createHash('sha256').update(fs.readFileSync(target)).digest('hex');
        expect(actual, 'hash matches for ' + m[2]).toBe(m[1]);
      }

      // Master CSV & Summary telemetry
      const csv = fs.readFileSync(res.indexCsvPath, 'utf8');
      expect(csv).toContain(',egress_posture,checksums_path');
      expect(csv).toContain(',zero-egress-csp,schools/maple-elem/SHA256SUMS.txt');
      expect(csv).toContain(',domain-locked-apps-script,schools/birch-mid/SHA256SUMS.txt');

      const summary = fs.readFileSync(res.summaryPath, 'utf8');
      expect(summary).toContain('1 zero-egress offline (Mode A), 1 Apps Script (Mode B), 0 Internal OAuth (Mode C)');
      expect(summary).toContain('sha256sum -c DISTRICT-SHA256SUMS.txt');

      // Round-trip audit using the browser offline inspectSha256Sums() helper
      const audited = setup.inspectSha256Sums(masterSumsText);
      expect(audited.ok).toBe(true);
      expect(audited.scope).toBe('multi-school');
      expect(audited.schoolCount).toBe(2);
      expect(audited.schools).toEqual(['birch-mid', 'maple-elem']);
      expect(audited.hasManifest).toBe(true);
      expect(audited.hasIndexCsv).toBe(true);
      expect(audited.malformedLines).toEqual([]);
      expect(audited.secretPaths).toEqual([]);
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });

  it('audits SHA256SUMS files offline in District Setup, flags traversal/secrets, and updates Admin Guide & Runbook to v5 + checksums', async () => {
    const setup = require(path.join(ROOT, 'packets_district_setup.js'));

    // Rejects secret material & flags malformed/traversal/secret paths
    const secretHit = setup.inspectSha256Sums('AFSK1.PRIVATE_KEY_LEAK_1234567890');
    expect(secretHit.ok).toBe(false);
    expect(secretHit.error).toContain('secret');

    const badHash = 'a'.repeat(64);
    const badList = [
      badHash + '  ../outside.txt',
      'not-a-valid-line',
      badHash + '  site/PRIVATE-RECOVERY-KEY.txt',
      badHash + '  site/packets.html',
      badHash + '  site/packets.html'
    ].join('\n');
    const flagged = setup.inspectSha256Sums(badList);
    expect(flagged.ok).toBe(false);
    expect(flagged.malformedLines).toEqual([1, 2]);
    expect(flagged.secretPaths).toEqual(['site/PRIVATE-RECOVERY-KEY.txt']);
    expect(flagged.duplicatePaths).toEqual(['site/packets.html']);
    expect(flagged.hasManifest).toBe(false);

    // Admin Guide v5 & Runbook checksum instructions
    const cfg = setup.buildDistrictConfig({ mode: 'apps-script', name: 'Pinecrest USD', domain: 'pinecrest.k12.org' });
    const adminGuide = setup.formatGoogleAdminGuide(cfg);
    expect(adminGuide).toContain('packets_domain_portal/ v5');
    expect(adminGuide).toContain('copyable links');
    const runbook = setup.formatDistrictRunbookHtml(cfg);
    expect(runbook).toContain('sha256sum -c SHA256SUMS.txt');
    expect(runbook).toContain('DISTRICT-SHA256SUMS.txt');

    // JSDOM interaction for #ds-load-sums / #ds-sums-file
    const html = fs.readFileSync(path.join(ROOT, 'packets-district-setup.html'), 'utf8');
    const dom = new JSDOM(html, { url: 'https://packets.test/packets-district-setup.html' });
    setup.mount(dom.window.document, dom.window);

    const sumsInput = dom.window.document.getElementById('ds-sums-file');
    const reportBox = dom.window.document.getElementById('ds-manifest-report');
    const outStatus = dom.window.document.getElementById('ds-out-status');
    expect(dom.window.document.getElementById('ds-load-sums')).toBeTruthy();
    expect(sumsInput).toBeTruthy();

    const sampleSums = [
      '0'.repeat(64) + '  site/packets.html',
      '1'.repeat(64) + '  site/packets-site-manifest.json'
    ].join('\n') + '\n';
    Object.defineProperty(sumsInput, 'files', {
      configurable: true,
      value: [{ name: 'SHA256SUMS.txt', text: async () => sampleSums }]
    });
    sumsInput.dispatchEvent(new dom.window.Event('change'));
    await new Promise((r) => setTimeout(r, 15));

    expect(reportBox.hidden).toBe(false);
    expect(reportBox.textContent).toContain('POSIX SHA256SUMS Audit: PASS');
    expect(reportBox.textContent).toContain('Valid entries:   2 of 2');
    expect(outStatus.textContent).toContain('Checksum list verified (2 SHA-256 entries');
  });

  it('bridges Lesson Blocks to Offline Exit Ticket Quizzes and hides Drive handoff on air-gapped --offline-only sites', () => {
    const lb = require(path.join(ROOT, 'packets_lesson_block.js'));
    const qe = require(path.join(ROOT, 'packets_quiz_export.js'));

    // 1. Focus-word literacy block draft + pipe sanitization + round-trip via parseFormDraftHash
    const litHref = lb.buildExitTicketHref({
      title: 'Group A | Phonics & Vocab',
      learners: ['BlueFox'],
      words: ['marsh', 'ripple|wave', 'habitat'],
      steps: [{ minutes: 5, title: 'Word Meanings', studio: 'vocab', note: 'Use | partner talk' }]
    });
    expect(litHref.startsWith('packets-quiz-export.html#')).toBe(true);
    const parsedLit = qe.parseFormDraftHash(litHref.slice(indexOfOrThrow(litHref, '#')));
    expect(parsedLit).toBeTruthy();
    expect(parsedLit.title).toContain('Group A - Phonics & Vocab — Exit Ticket');
    expect(parsedLit.items.length).toBe(5); // 3 focus words + 1 step example + 1 self-check MC
    expect(parsedLit.items[0].type).toBe('short');
    expect(parsedLit.items[0].prompt).toContain('marsh');
    expect(parsedLit.items[1].prompt).toContain('ripplewave');
    expect(parsedLit.items[3].type).toBe('short');
    expect(parsedLit.items[3].prompt).toContain('Use - partner talk');
    const lastLit = parsedLit.items[parsedLit.items.length - 1];
    expect(lastLit.type).toBe('mc');
    expect(lastLit.correct).toBe('Ready to practice on my own');

    // 2. No-focus-word math block falls back to step exit checks + self-check MC
    const mathHref = lb.buildExitTicketHref({
      title: 'Place Value Block',
      learners: ['RedPanda'],
      words: [],
      steps: [
        { minutes: 5, title: 'Fact Warm-Up', studio: 'math', note: 'Make 10 strategy' },
        { minutes: 10, title: 'Base-10 Regrouping', studio: 'place_value', note: 'Trade 10 ones for 1 ten' }
      ]
    });
    const parsedMath = qe.parseFormDraftHash(mathHref.slice(indexOfOrThrow(mathHref, '#')));
    expect(parsedMath.items.length).toBe(3); // 2 steps + 1 MC
    expect(parsedMath.items[1].prompt).toContain('Base-10 Regrouping');
    expect(parsedMath.items[2].type).toBe('mc');

    // 3. JSDOM: Standard Mode keeps Drive button visible and syncs setup & completion Exit Ticket links
    const rawHtml = fs.readFileSync(path.join(ROOT, 'packets-lesson-block.html'), 'utf8');
    const stdDom = new JSDOM(rawHtml, { url: 'https://packets.test/packets-lesson-block.html' });
    lb.mount(stdDom.window.document, stdDom.window);

    expect(stdDom.window.document.getElementById('lb-send-drive').hidden).toBe(false);
    const wordsInput = stdDom.window.document.getElementById('lb-words');
    wordsInput.value = 'glacier, erosion';
    wordsInput.dispatchEvent(new stdDom.window.Event('input'));

    const setupQuizHref = stdDom.window.document.getElementById('lb-build-quiz').getAttribute('href');
    const parsedSetup = qe.parseFormDraftHash(setupQuizHref.slice(indexOfOrThrow(setupQuizHref, '#')));
    expect(parsedSetup.text).toContain('glacier');
    expect(parsedSetup.text).toContain('erosion');

    // Run & finish block early -> completion Exit Ticket link matches finished block
    stdDom.window.document.getElementById('lb-start').click();
    stdDom.window.document.getElementById('lb-finish-early').click();
    const doneQuizHref = stdDom.window.document.getElementById('lb-done-build-quiz').getAttribute('href');
    const parsedDone = qe.parseFormDraftHash(doneQuizHref.slice(indexOfOrThrow(doneQuizHref, '#')));
    expect(parsedDone.text).toContain('glacier');

    // 4. JSDOM: Air-gapped --offline-only Mode A hides #lb-send-drive and blocks Drive redirect
    const airgapHtml = rawHtml.replace('<meta name="referrer"', '<meta name="alloflow-offline-only" content="1">\n<meta name="referrer"');
    const airDom = new JSDOM(airgapHtml, { url: 'https://packets.test/packets-lesson-block.html' });
    lb.mount(airDom.window.document, airDom.window);

    const driveBtn = airDom.window.document.getElementById('lb-send-drive');
    expect(driveBtn.hidden).toBe(true);
    driveBtn.click();
    expect(airDom.window.document.getElementById('lb-done-status').textContent).toContain('disabled on this offline-only site');
    expect(airDom.window.document.getElementById('lb-build-quiz').hidden).toBe(false);
  });
});
