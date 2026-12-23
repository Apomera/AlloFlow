/**
 * Wave 34 Track 2: Review Hotspot Analyzer & Interactive Speech-Walkthrough Harness tests.
 * Zero Chromium launches — uses static DOM/HTML analysis + CLI run on Federal STEM_MATH_DEMO.html.
 */
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const Analyzer = require('../desktop/mcp/review_hotspot_analyzer.cjs');
const CLI_PATH = path.resolve(__dirname, '../dev-tools/screen_reader_walkthrough.cjs');
const FEDERAL_STEM_DEMO = 'C:\\Users\\cabba\\OneDrive\\Desktop\\AlloFlow-Federal-A11y-Showcase\\STEM_MATH_DEMO.html';

describe('Wave 34: review_hotspot_analyzer.cjs', () => {
  it('detects all 8 hotspot categories while sparing calendar weekday rows and Snellen eye charts', () => {
    const html = `<!DOCTYPE html>
<html lang="es">
<head><meta charset="utf-8"><title>Sample Review Doc</title></head>
<body>
  <header><a class="skip-link" href="#main">Skip</a><h1>Sample Notice</h1></header>
  <main id="main">
    <div class="allo-unsigned-banner" role="note"><p>Draft OCR Transcription (Offline Tesseract eng, mean confidence 72.5%): [TODO check table]</p></div>
    <img src="fig1.png" alt="Draft extracted visual 1 from source page 2 — human review required">
    <img src="fig2.png">
    <div class="w25-table-wrap"><table><caption>Recovered Table 1</caption><thead><tr><th scope="col">A</th></tr></thead><tbody><tr><td></td></tr></tbody></table></div>
    <p>D E E R I N G</p>
    <p>M T W T F</p>
    <p>L P E D</p>
    <p>Click here to download the form. @@MATH_12@@</p>
    <form>
      <label for="f1">Name</label><input id="f1" type="text" required>
      <input id="r1" type="radio" name="choice" value="y"><label for="r1">Yes</label>
    </form>
    <a href="http://example.org/legacy">click here</a>
    <a href="https://example.org/safe">Official Portal</a>
  </main>
  <footer><p>Footer</p></footer>
</body>
</html>`;

    const rep = Analyzer.analyzeReviewHotspots(html);
    expect(rep.schema).toBe('alloflow.review_hotspots.v1');
    expect(rep.advisoryOnly).toBe(true);
    expect(rep.complianceClaim).toBe(false);
    expect(rep.counts.DRAFT_ALT_TEXT).toBe(2);
    expect(rep.counts.RESCUED_TABLE).toBe(1);
    expect(rep.counts.LOW_CONF_OCR).toBe(1);
    expect(rep.lowConfidencePct).toBe(72.5);
    expect(rep.counts.FORM_FIELD).toBe(2);
    expect(rep.counts.UNGROUPED_RADIO_CHECKBOX).toBe(1);
    expect(rep.counts.POTENTIAL_KERNING).toBe(1); // D E E R I N G only — M T W T F & L P E D spared!
    expect(rep.counts.UNTRANSLATED_PLACEHOLDER).toBeGreaterThanOrEqual(2); // [TODO, @@MATH_12@@, English boilerplate
    expect(rep.counts.UNVERIFIED_EXTERNAL_LINK).toBe(2);
    expect(rep.reviewTier).toBe('full_at_15m');
    expect(rep.estimatedReviewMinutes).toBe(15);
  });

  it('classifies quick_pass_2m vs hotspot_pass_5m accurately', () => {
    const clean = '<!DOCTYPE html><html lang="en"><head><title>Clean</title></head><body><main><h1>Clean Policy</h1><p>Short readable text.</p></main></body></html>';
    const rClean = Analyzer.analyzeReviewHotspots(clean);
    expect(rClean.totalHotspots).toBe(0);
    expect(rClean.reviewTier).toBe('quick_pass_2m');
    expect(rClean.estimatedReviewMinutes).toBe(2);

    const mod = '<!DOCTYPE html><html lang="en"><head><title>Alt</title></head><body><main><h1>Flyer</h1><img src="x.png" alt="Draft extracted visual 1 — human review required"></main></body></html>';
    const rMod = Analyzer.analyzeReviewHotspots(mod);
    expect(rMod.reviewTier).toBe('hotspot_pass_5m');
    expect(rMod.estimatedReviewMinutes).toBe(5);
  });

  it('injects an idempotent, XSS-safe, print-hidden, heading-safe reviewer hotspot overlay', () => {
    const html = '<!DOCTYPE html><html lang="en"><head><title>T</title></head><body><header><h1>Title</h1></header><main><img src="a.png" alt="&lt;script&gt;alert(1)&lt;/script&gt; Draft extracted visual"><p>Body text.</p><h2>Section</h2></main></body></html>';
    const once = Analyzer.injectReviewHotspotOverlay(html);
    const twice = Analyzer.injectReviewHotspotOverlay(once);
    expect(twice).toBe(once);
    expect(once).toContain('data-allo-hotspot-overlay="1"');
    expect(once).toContain('@media print{[data-allo-hotspot-overlay]{display:none!important;}}');
    expect(once).toContain('outline:3px solid #0b57d0');
    const overlayOnly = once.match(/<section[^>]*data-allo-hotspot-overlay="1"[\s\S]*?<\/section>/i)?.[0] || '';
    expect(overlayOnly).not.toContain('<script>alert(1)</script>');
    expect(overlayOnly).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
    // Overlay must NOT introduce extra <h2> headings ahead of document <h2>
    const h2s = once.match(/<h2\b/gi) || [];
    expect(h2s).toHaveLength(1);
    // Words inside overlay must not pollute speech walkthrough word count
    const wtOrig = Analyzer.buildSpeechWalkthrough(html);
    const wtOverlay = Analyzer.buildSpeechWalkthrough(once);
    expect(wtOverlay.wordCount).toBe(wtOrig.wordCount);
  });

  it('builds 6-chapter speech walkthrough with 150/325 WPM math and renders safe searchable HTML', () => {
    const bodyWords = Array(300).fill('school').join(' ');
    const html = `<!DOCTYPE html><html lang="en"><head><title>Walkthrough Test</title></head><body>
      <header><a class="skip-link" href="#main">Skip</a><h1>Main Title</h1></header>
      <main id="main">
        <h3>Skipped Subheading</h3>
        <table><caption>Budget</caption><thead><tr><th scope="col">Item</th></tr></thead><tbody><tr><td>Books</td></tr></tbody></table>
        <img src="logo.png" alt="">
        <img src="chart.png" alt="Bar chart of enrollment">
        <fieldset><legend>Grade</legend><label for="g1">K-5</label><input id="g1" type="radio" name="g"></fieldset>
        <p>${bodyWords}</p>
        <a href="https://example.org/info">Read more</a>
      </main>
      <footer><p>Footer</p></footer>
    </body></html>`;

    const wt = Analyzer.buildSpeechWalkthrough(html);
    expect(wt.chapters.map((c) => c.id)).toEqual(['landmarks', 'headings', 'tables', 'images', 'forms', 'links']);
    expect(wt.readingTime.wpm150Minutes).toBeCloseTo(wt.wordCount / 150, 1);
    expect(wt.readingTime.wpm325Seconds).toBeLessThan(wt.readingTime.wpm150Seconds);
    expect(wt.chapters.find((c) => c.id === 'headings').items[1].flag).toBe('heading-skip-1-to-3');
    expect(wt.chapters.find((c) => c.id === 'images').items[0].flag).toBe('decorative');
    expect(wt.chapters.find((c) => c.id === 'forms').items[0].grouped).toBe(true);
    expect(wt.chapters.find((c) => c.id === 'links').items.some((i) => i.flag === 'generic-link-text')).toBe(true);

    const rendered = Analyzer.renderSpeechWalkthroughHtml(wt);
    expect(rendered).toContain('name="robots" content="noindex, nofollow"');
    expect(rendered).toContain("default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline';");
    expect(rendered).toContain('not a substitute for human NVDA/JAWS/VoiceOver testing');
    expect(rendered).toContain('id="wt-search"');
    expect(rendered).toContain('href="#chapter-tables"');
    expect(rendered).toContain('clip-path:inset(50%)');
    expect(rendered).toContain('prefers-reduced-motion:reduce');
    expect(rendered).toContain('<nav class="skip-nav" aria-label="Skip link"><a class="skip-link" href="#main-content">Skip to main content</a></nav>');
    expect(rendered).toContain('forced-colors:active');
  });
});

describe('Wave 34: screen_reader_walkthrough.cjs CLI', () => {
  it.skipIf(!fs.existsSync(FEDERAL_STEM_DEMO))('runs cleanly on Federal STEM_MATH_DEMO.html with --out-html, --out-json, and --nvda-probe', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'wave34-wt-'));
    try {
      const outHtml = path.join(tmp, 'walkthrough.html');
      const outJson = path.join(tmp, 'walkthrough.json');
      const stdout = execFileSync(process.execPath, [
        CLI_PATH,
        '--html', FEDERAL_STEM_DEMO,
        '--out-html', outHtml,
        '--out-json', outJson,
        '--nvda-probe',
        '--json',
      ], { encoding: 'utf8', shell: false });

      const parsed = JSON.parse(stdout);
      expect(parsed.schema).toBe('alloflow.screen_reader_walkthrough_cli.v2');
      expect(parsed.walkthrough.chapters).toHaveLength(6);
      expect(parsed.walkthrough.wordCount).toBeGreaterThan(20);
      expect(parsed.nvdaProbe).toBeDefined();
      if (!parsed.nvdaProbe.nvdaAvailable) {
        expect(parsed.nvdaProbe.fallbackUsed).toMatch(/^(?:at|nvda)_unavailable_used_axtree_or_dom$/);
      }
      expect(fs.existsSync(outHtml)).toBe(true);
      expect(fs.existsSync(outJson)).toBe(true);
      expect(fs.readFileSync(outHtml, 'utf8')).toContain('Screen-Reader Speech Walkthrough');
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });
});
