import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { JSDOM } from 'jsdom';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(__dirname, '..');

describe('Sprint 28 — 12/12 Studio Family Notes, Browser Multi-School Roster Builder & Lesson Block Chime/Directory', () => {
  it('wires packets_family_note.js and Download family practice note buttons across all 12 Literacy & Visual Math DI studios', () => {
    const allTwelve = [
      ['packets-vocab-teach.html', 'vt-done-family-note'],
      ['packets-spelling-teach.html', 'st-done-family-note'],
      ['packets-fluency-teach.html', 'ft-done-family-note'],
      ['packets-sentence-teach.html', 'se-done-family-note'],
      ['packets-chain-teach.html', 'wc-done-family-note'],
      ['packets-place-value-teach.html', 'pv-done-family-note'],
      ['packets-fraction-teach.html', 'fr-done-family-note'],
      ['packets-area-model-teach.html', 'am-done-family-note'],
      ['packets-number-line-teach.html', 'nl-done-family-note'],
      ['packets-word-problem-teach.html', 'wp-done-family-note'],
      ['packets-time-teach.html', 'tm-done-family-note'],
      ['packets-balance-teach.html', 'bs-done-family-note']
    ];
    for (const [file, btnId] of allTwelve) {
      const html = fs.readFileSync(path.join(ROOT, file), 'utf8');
      expect(html, file + ' must load packets_family_note.js').toContain('<script src="packets_family_note.js" defer></script>');
      expect(html, file + ' must have family note button').toContain('id="' + btnId + '"');
      expect(html, file + ' must keep strict CSP').toContain("style-src 'self'");
    }
  });

  it('generates valid alloflow-multi-school-roster/1 JSON in packets_district_setup.js verified end-to-end by build_multi_school_release.cjs', () => {
    const ds = require(path.join(ROOT, 'packets_district_setup.js'));
    const multi = require(path.join(ROOT, 'dev-tools', 'build_multi_school_release.cjs'));

    const base = ds.buildDistrictConfig({
      mode: 'oauth',
      name: 'Oakridge USD',
      domain: 'oakridge.k12.ca.us',
      clientId: '123456-abc.apps.googleusercontent.com',
      origins: 'https://packets.oakridge.k12.ca.us'
    });
    expect(base.ok).toBe(true);

    // Rejects secret material upfront
    const secretAttempt = ds.buildMultiSchoolRoster('Cedar Elem | offline | AFSK1.SECRET', base);
    expect(secretAttempt.ok).toBe(false);

    // Generates mixed-posture roster with automatic slug deduplication
    const built = ds.buildMultiSchoolRoster(
      'Cedar Elementary | offline\nRiver Middle | apps-script\nValley High | oauth | https://packets-hs.oakridge.k12.ca.us\nCedar Elementary | offline',
      base
    );
    expect(built.ok).toBe(true);
    expect(built.roster.schools.length).toBe(4);
    expect(built.roster.schools[0].id).toBe('cedar-elementary');
    expect(built.roster.schools[3].id).toBe('cedar-elementary-2');
    expect(built.roster.schools[2].origins).toEqual(['https://packets-hs.oakridge.k12.ca.us']);
    expect(built.command).toContain('build_multi_school_release.cjs');

    // End-to-end schema check via build_multi_school_release.cjs validateRoster!
    const checked = multi.validateRoster(built.serialized);
    expect(checked.ok).toBe(true);
    expect(checked.schools.length).toBe(4);

    // Mount packets-district-setup.html and confirm UI wiring
    const html = fs.readFileSync(path.join(ROOT, 'packets-district-setup.html'), 'utf8');
    expect(html).toContain('id="ds-multi-fold"');
    expect(html).toContain('id="ds-multi-schools"');
    expect(html).toContain('id="ds-download-roster"');
  });

  it('adds opt-in step-end chime and generates zero-script 13-studio K-8 Directory & Shortcuts Poster in Lesson Block Runner', () => {
    const lb = require(path.join(ROOT, 'packets_lesson_block.js'));

    const dirHtml = lb.buildStudioDirectoryHtml({ now: new Date('2026-12-13T15:30:00Z') });
    expect(dirHtml).toContain("script-src 'none'");
    expect(dirHtml).not.toContain('<script');
    expect(dirHtml).toContain('Universal Studio Keyboard Shortcuts');
    expect(dirHtml).toContain('packets-number-line-teach.html');
    expect(dirHtml).toContain('packets-balance-teach.html');
    expect(dirHtml).toContain('packets-time-teach.html');
    expect(dirHtml).toContain('packets-area-model-teach.html');
    expect(dirHtml).toContain('packets-chain-teach.html');

    const lbHtml = fs.readFileSync(path.join(ROOT, 'packets-lesson-block.html'), 'utf8');
    const dom = new JSDOM(lbHtml, { url: 'https://packets.test/packets-lesson-block.html' });
    lb.mount(dom.window.document, dom.window);

    const chimeBox = dom.window.document.getElementById('lb-sound-chime');
    expect(chimeBox).toBeTruthy();
    expect(chimeBox.checked).toBe(false); // opt-in by default
    expect(dom.window.document.getElementById('lb-print-directory')).toBeTruthy();
  });
});
