import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { JSDOM } from 'jsdom';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(__dirname, '..');

describe('Sprint 27 — Multilingual Family Practice Notes, Grade-Band Hub & MTSS Log Receipt, and Multi-School Batch Release CLI', () => {
  it('generates XSS-safe 2-up zero-script Multilingual Family Practice Notes (including RTL Arabic) and wires 6 flagship studios', () => {
    const fn = require(path.join(ROOT, 'packets_family_note.js'));
    const bi = require(path.join(ROOT, 'packets_station_bilingual.js'));

    const html = fn.buildFamilyPracticeNoteHtml({
      title: 'Two-Digit Addition <script>alert(1)</script>',
      studioLabel: 'Place Value & Regrouping',
      items: [
        { primary: '27 + 15 = 42', secondary: 'Trade 10 ones → 1 ten' },
        { primary: '38 + 24 = 62', secondary: 'Trade 10 ones → 1 ten' }
      ],
      homeTip: 'Ask your child to teach you the 10-for-1 trade!',
      homeLang: 'ar',
      stationBilingual: bi,
      date: '2026-12-13'
    });

    expect(html).toContain("script-src 'none'");
    expect(html).not.toContain('<script>');
    expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
    expect(html).toContain('dir="rtl"');
    expect(html).toContain('lang="ar"');
    expect(html).toContain('Cut along dashed line (2 slips per page)');
    expect((html.match(/<article class="slip">/g) || []).length).toBe(2);
    expect(html).toContain('27 + 15 = 42');

    // Confirm all 6 flagship studios load packets_family_note.js and expose the download button
    const studioPairs = [
      ['packets-vocab-teach.html', 'vt-done-family-note'],
      ['packets-spelling-teach.html', 'st-done-family-note'],
      ['packets-place-value-teach.html', 'pv-done-family-note'],
      ['packets-fraction-teach.html', 'fr-done-family-note'],
      ['packets-area-model-teach.html', 'am-done-family-note'],
      ['packets-number-line-teach.html', 'nl-done-family-note']
    ];
    for (const [file, btnId] of studioPairs) {
      const src = fs.readFileSync(path.join(ROOT, file), 'utf8');
      expect(src).toContain('packets_family_note.js');
      expect(src).toContain('id="' + btnId + '"');
    }
  });

  it('filters Lesson Block Launch Hub by Grade Band (K-2 / 3-5 / 6-8) and generates zero-script MTSS Intervention Log Receipts', () => {
    const lb = require(path.join(ROOT, 'packets_lesson_block.js'));

    // MTSS Intervention Log Receipt HTML
    const receipt = lb.buildBlockReceiptHtml({
      title: 'Tier-2 Math <Group>',
      learners: ['BlueFox', 'RedPanda'],
      words: ['regroup', 'fraction'],
      finishedAt: new Date('2026-12-13T15:00:00Z').getTime(),
      totalElapsedSec: 1120,
      steps: [
        { minutes: 5, title: 'Fact Warm-Up', studio: 'math', elapsedSec: 300, completed: true },
        { minutes: 10, title: 'Place Value & Regrouping', studio: 'place_value', elapsedSec: 600, completed: true },
        { minutes: 5, title: 'Quick Check', studio: 'math_check', elapsedSec: 220, completed: false }
      ]
    });
    expect(receipt).toContain("script-src 'none'");
    expect(receipt).not.toContain('<script');
    expect(receipt).toContain('MTSS / RTI Small-Group Intervention Log');
    expect(receipt).toContain('Tier-2 Math &lt;Group&gt;');
    expect(receipt).toContain('2 of 3');
    expect(receipt).toContain('Completed');
    expect(receipt).toContain('Skipped');

    // JSDOM Grade-Band Filter interaction
    const lbHtml = fs.readFileSync(path.join(ROOT, 'packets-lesson-block.html'), 'utf8');
    const dom = new JSDOM(lbHtml, { url: 'https://packets.test/packets-lesson-block.html' });
    lb.mount(dom.window.document, dom.window);

    const btn68 = dom.window.document.querySelector('button[data-lb-band="g68"]');
    const btnAll = dom.window.document.querySelector('button[data-lb-band="all"]');
    expect(btn68).toBeTruthy();

    btn68.click();
    expect(btn68.getAttribute('aria-pressed')).toBe('true');
    expect(btnAll.getAttribute('aria-pressed')).toBe('false');

    const chainLink = dom.window.document.querySelector('a[data-lb-studio="chain"]');
    const balLink = dom.window.document.querySelector('a[data-lb-studio="balance"]');
    const nlLink = dom.window.document.querySelector('a[data-lb-studio="number_line"]');
    expect(chainLink.classList.contains('lb-hub-dim')).toBe(true);
    expect(balLink.classList.contains('lb-hub-dim')).toBe(false);
    expect(nlLink.classList.contains('lb-hub-dim')).toBe(false);

    btnAll.click();
    expect(chainLink.classList.contains('lb-hub-dim')).toBe(false);
    expect(dom.window.document.getElementById('lb-done-receipt')).toBeTruthy();
  });

  it('rejects secrets in multi-school rosters and builds verified mixed-posture multi-school releases with master CSV & summary', () => {
    const multi = require(path.join(ROOT, 'dev-tools', 'build_multi_school_release.cjs'));

    // Rejects secret material upfront
    const badSecret = multi.validateRoster(JSON.stringify({
      kind: multi.ROSTER_KIND,
      districtName: 'Test USD',
      schools: [{ id: 's1', name: 'Elem', mode: 'offline', secret: 'AFSK1.SHOULD_NEVER_PASS' }]
    }));
    expect(badSecret.ok).toBe(false);
    expect(badSecret.errors[0]).toContain('secret');

    // Rejects duplicate school IDs
    const dup = multi.validateRoster(JSON.stringify({
      kind: multi.ROSTER_KIND,
      districtName: 'Test USD',
      schools: [
        { id: 'lincoln', name: 'Lincoln Elem', mode: 'offline' },
        { id: 'lincoln', name: 'Lincoln Middle', mode: 'offline' }
      ]
    }));
    expect(dup.ok).toBe(false);

    // End-to-end 2-school mixed-posture release (1 offline elementary + 1 domain-locked middle school)
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-sprint27-multi-'));
    try {
      const rosterPath = path.join(tmp, 'oakridge-schools.json');
      fs.writeFileSync(rosterPath, JSON.stringify({
        kind: multi.ROSTER_KIND,
        districtName: 'Oakridge USD',
        allowedMailboxDomain: 'oakridge.k12.ca.us',
        schools: [
          { id: 'cedar-elem', name: 'Cedar Elementary', mode: 'offline' },
          { id: 'river-middle', name: '=River Middle', mode: 'apps-script' }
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
      expect(res.schools.length).toBe(2);
      expect(res.schools[0].mode).toBe('offline');
      expect(res.schools[1].mode).toBe('apps-script');
      expect(res.schools[0].manifestSha256).toMatch(/^[a-f0-9]{64}$/);
      expect(res.schools[1].manifestSha256).toMatch(/^[a-f0-9]{64}$/);
      expect(fs.existsSync(res.summaryPath)).toBe(true);
      expect(fs.existsSync(res.indexCsvPath)).toBe(true);

      const csv = fs.readFileSync(res.indexCsvPath, 'utf8');
      expect(csv).toContain('cedar-elem,Cedar Elementary,offline');
      // Formula injection guard prefixes '=River Middle' with single quote!
      expect(csv).toContain("'=River Middle");
      expect(csv).toContain(res.schools[0].manifestSha256);

      const summary = fs.readFileSync(res.summaryPath, 'utf8');
      expect(summary).toContain('Oakridge USD');
      expect(summary).toContain('2 verified (0 failures)');
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });
});
