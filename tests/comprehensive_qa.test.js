import { describe, it, expect } from 'vitest';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const QA = require('../desktop/mcp/remediation_comprehensive_qa.cjs');

describe('remediation_comprehensive_qa 3-stage QA pass', () => {
  it('passes clean accessible HTML cleanly into clean_for_human_qa', () => {
    const html = `<!DOCTYPE html><html lang="en"><head><title>Clean Doc</title></head><body>
      <main>
        <h1>Portland Public Schools Calendar</h1>
        <h2>Key Dates</h2>
        <p>Classes begin September 2, 2026 for grades 1 through 12 across all Portland schools.</p>
        <table><caption>2026-27 Term Dates</caption><thead><tr><th scope="col">Term</th><th scope="col">Start</th></tr></thead><tbody><tr><td>Fall</td><td>Sept 2, 2026</td></tr></tbody></table>
        <p>Visit the <a href="https://www.portlandschools.org/calendars">PPS Calendar Portal</a> or call <a href="tel:2078748100">(207) 874-8100</a> for updates.</p>
      </main>
    </body></html>`;
    const res = QA.runComprehensiveQaPass(html, { sourceText: 'Classes begin September 2, 2026 for grades 1 through 12 across all Portland schools. Fall Sept 2, 2026.' });
    expect(res.overallStatus).toBe('clean_for_human_qa');
    expect(res.failCount).toBe(0);
    expect(res.warnCount).toBe(0);
  });

  it('flags all Stage 1 defects including the 6 enhanced checks', () => {
    const html = `<!DOCTYPE html><html lang="en"><head><title>Dirty Doc</title></head><body>
      <main>
        <h1>Title</h1>
        <h3>Skipped H2</h3>
        <p>THIS ENTIRE PARAGRAPH IS WRITTEN IN ALL CAPITAL LETTERS FOR NO GOOD REASON AT ALL</p>
        <img src="data:image/png;base64,AA==" alt="IMG_0042.png">
        <table><thead><tr><th>Col 1</th><th>Col 2</th></tr></thead><tbody><tr><td>Only 1 cell</td></tr></tbody></table>
        <p>See <a href="https://example.org/a">Download</a> and <a href="https://example.org/b">Download</a>.</p>
        <p>Call (207) 874-8100 about IEP, FAPE, LRE, and ESSA rights.</p>
        <p>Page 1 of 4</p>
      </main>
    </body></html>`;
    const res = QA.runComprehensiveQaPass(html, {
      sourceText: 'The FY2027 budget is $145,250,000 for 2026 and $12,400,000 for capital projects across 18 schools.',
    });
    expect(res.overallStatus).toBe('needs_fix');
    const codes = res.findings.map((f) => f.code);
    expect(codes).toContain('generic-or-filename-alt');
    expect(codes).toContain('skipped-heading-level');
    expect(codes).toContain('long-all-caps-block');
    expect(codes).toContain('table-uneven-column-count');
    expect(codes).toContain('duplicate-ambiguous-link-text');
    expect(codes).toContain('unlinked-phone-number');
    expect(codes).toContain('unexplained-district-acronyms');
    expect(codes).toContain('source-number-retention-loss');
    expect(codes).toContain('leftover-page-numbers');
  });

  it('flags missing dir="rtl" on Persian/Dari translated HTML', () => {
    const html = '<!DOCTYPE html><html lang="fa"><head><title>تقویم</title></head><body><main><h1>تقویم</h1><p>متن فارسی</p></main></body></html>';
    const res = QA.runComprehensiveQaPass(html, { lang: 'fa' });
    expect(res.pillars.multilingual_and_cultural.status).toBe('needs_fix');
    expect(res.findings.some((f) => f.code === 'missing-rtl-dir')).toBe(true);
  });

  it('runFullThreeStageQa runs Stage 3 Vision QA by default when callback is present and reports honestly when skipped', async () => {
    const html = '<!DOCTYPE html><html lang="en"><head><title>Test</title></head><body><main><h1>Test</h1><p>Hello world.</p></main></body></html>';
    const withVis = await QA.runFullThreeStageQa({
      html,
      skipSpeechDryRun: true,
      visionQaCallback: async () => ({ status: 'pass', pagesInspected: 2, totalPdfPages: 2, findings: [] }),
    });
    expect(withVis.visionQaRan).toBe(true);
    expect(withVis.stagesCompleted).toContain('stage_3_multimodal_vision_qa');

    const optOut = await QA.runFullThreeStageQa({
      html,
      skipSpeechDryRun: true,
      skipVisionQa: true,
      visionQaCallback: async () => ({ status: 'pass' }),
    });
    expect(optOut.visionQaRan).toBe(false);
    expect(optOut.visionQaReason).toBe('opted_out_via_skipVisionQa');
  });
});
