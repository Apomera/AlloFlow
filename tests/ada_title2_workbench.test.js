import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const require2 = createRequire(import.meta.url);
const ROOT = process.cwd();
const WORKBENCH_HTML_PATH = resolve(ROOT, 'ada-title2-workbench.html');
const WORKBENCH_JS_PATH = resolve(ROOT, 'ada-title2-workbench.js');
const REMEDIATION_HTML_PATH = resolve(ROOT, 'remediation.html');

const workbenchHtmlRaw = readFileSync(WORKBENCH_HTML_PATH, 'utf8');
const workbenchJsRaw = readFileSync(WORKBENCH_JS_PATH, 'utf8');
const remediationHtmlRaw = readFileSync(REMEDIATION_HTML_PATH, 'utf8');

let wb;
let axe;

const AXE_OPTS = {
  rules: {
    // JSDOM does not compute real CSS visual contrast; color tokens are verified via WCAG AA palette rules.
    'color-contrast': { enabled: false }
  }
};

beforeAll(() => {
  wb = require2(WORKBENCH_JS_PATH);
  axe = require2('axe-core');
});

afterEach(() => {
  document.documentElement.removeAttribute('data-theme');
  document.documentElement.lang = 'en';
  document.head.innerHTML = '';
  document.body.innerHTML = '';
  try { localStorage.clear(); } catch (_) {}
});

function mountWorkbenchDom() {
  const parsed = new DOMParser().parseFromString(workbenchHtmlRaw, 'text/html');
  document.documentElement.lang = parsed.documentElement.lang || 'en';
  document.head.innerHTML = '';
  const titleEl = document.createElement('title');
  titleEl.textContent = parsed.title;
  document.head.appendChild(titleEl);
  document.body.innerHTML = parsed.body.innerHTML;
  return wb.initWorkbench(document);
}

describe('Static security, CSP, zero-external-URL, and remediation.html integration contracts', () => {
  it('ada-title2-workbench.html enforces strict CSP with zero inline scripts and zero external URLs', () => {
    expect(workbenchHtmlRaw).toMatch(/http-equiv="Content-Security-Policy"/i);
    expect(workbenchHtmlRaw).toContain("default-src 'none'");
    expect(workbenchHtmlRaw).toContain("script-src 'self'");
    expect(workbenchHtmlRaw).toContain("connect-src 'none'");
    expect(workbenchHtmlRaw).toContain("object-src 'none'");
    expect(workbenchHtmlRaw).toContain("base-uri 'none'");
    expect(workbenchHtmlRaw).toContain("form-action 'none'");
    expect(workbenchHtmlRaw).toContain('<meta name="referrer" content="no-referrer">');

    // Zero inline <script> blocks and zero inline event handlers
    const parsed = new DOMParser().parseFromString(workbenchHtmlRaw, 'text/html');
    const scripts = [...parsed.querySelectorAll('script')];
    expect(scripts).toHaveLength(1);
    expect(scripts[0].getAttribute('src')).toBe('./ada-title2-workbench.js');
    expect(scripts[0].textContent.trim()).toBe('');

    const allEls = [...parsed.querySelectorAll('*')];
    const inlineHandlers = allEls.flatMap((el) =>
      [...el.attributes].filter((a) => /^on[a-z]+/i.test(a.name)).map((a) => `${el.tagName}.${a.name}`)
    );
    expect(inlineHandlers).toEqual([]);

    // Zero external URLs in HTML or JS
    expect(workbenchHtmlRaw).not.toMatch(/https?:\/\//i);
    expect(workbenchJsRaw).not.toMatch(/https?:\/\//i);
    expect(workbenchJsRaw).not.toMatch(/\bfetch\s*\(|XMLHttpRequest/);
  });

  it('remediation.html adds a clean link to ./ada-title2-workbench.html without altering primary nav or CSP', () => {
    expect(remediationHtmlRaw).toContain('href="./ada-title2-workbench.html"');
    expect(remediationHtmlRaw).toContain('http-equiv="Content-Security-Policy"');
    const navMatch = remediationHtmlRaw.match(/<div class="nav-links" data-site-nav="primary">([\s\S]*?)<\/div>/);
    expect(navMatch).toBeTruthy();
    const hrefs = [...navMatch[1].matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
    expect(hrefs).toEqual([
      'tools.html', 'packets.html', 'features.html', 'remediation.html',
      'ways-to-use.html', 'for-districts.html', 'manuals.html', 'launch.html'
    ]);
  });
});

describe('Tool 1: 1-Click Finalsite HTML Drop-In Exporter & WCAG 2.1 AA Repair Linter', () => {
  it('repairs all 3 built-in PPS sample documents with 0 scripts and 0 external URLs', () => {
    expect(Object.keys(wb.SAMPLE_DOCUMENTS)).toEqual(['snow-day', 'family-enrollment', 'board-hearing']);

    for (const [key, sample] of Object.entries(wb.SAMPLE_DOCUMENTS)) {
      const res = wb.auditAndRepairHtml(sample.content, { title: sample.title, lang: sample.lang });
      expect(res.scriptCount, `${key} drop-in script count`).toBe(0);
      expect(res.externalUrlCount, `${key} drop-in external URL count`).toBe(0);
      expect(res.afterScore, `${key} post-repair score`).toBe(100);
      expect(res.repairCount, `${key} should repair sample defects`).toBeGreaterThan(0);
      expect(res.dropInHtml).not.toMatch(/<script\b/i);
      expect(res.dropInHtml).not.toMatch(/\bon[a-z]+\s*=/i);
      expect(res.dropInHtml).not.toMatch(/https?:\/\//i);

      // Printable preview must be zero-script, CSP-closed, zero external URLs
      expect(res.printableHtml).toContain("script-src 'none'");
      expect(res.printableHtml).not.toMatch(/<script\b/i);
      expect(res.printableHtml).not.toMatch(/https?:\/\//i);
    }
  });

  it('enforces single <h1>, fixes skipped heading jumps (h1 -> h4 -> h2), repairs alt, vague links, tables, and unsafe handlers', () => {
    const raw = `
      <div onclick="evil()">
        <h1>Main Title</h1>
        <script>alert(1)</script>
        <h4>Jumped Section</h4>
        <h1>Second H1</h1>
        <img src="https://cdn.example.org/banner.png">
        <img src="data:image/png;base64,AA==" alt="IMG_4021.jpg">
        <p>Visit <a href="/district/enrollment-packet">click here</a> or <a href="https://example.org/policy">read more</a>.</p>
        <table>
          <tr><td>Route</td><td>Time</td></tr>
          <tr><td>Route 4</td><td>7:30 AM</td></tr>
        </table>
      </div>
    `;
    const res = wb.auditAndRepairHtml(raw, { title: 'District Test', lang: 'en' });
    const parsed = new DOMParser().parseFromString(res.dropInHtml, 'text/html');

    expect(parsed.querySelectorAll('h1')).toHaveLength(1);
    expect(parsed.querySelectorAll('h4')).toHaveLength(0);
    expect(parsed.querySelectorAll('h2').length).toBeGreaterThanOrEqual(2);
    expect(parsed.querySelectorAll('script')).toHaveLength(0);

    // Every img has an alt attribute
    const imgs = [...parsed.querySelectorAll('img')];
    expect(imgs).toHaveLength(2);
    imgs.forEach((img) => {
      expect(img.getAttribute('alt')).toBeTruthy();
      expect(img.getAttribute('alt')).toContain('Alt text review required');
      expect(img.getAttribute('src') || '').not.toMatch(/https?:\/\//i);
    });

    // Vague link text repaired
    const links = [...parsed.querySelectorAll('a')];
    links.forEach((a) => {
      expect(a.textContent.trim().toLowerCase()).not.toBe('click here');
      expect(a.textContent.trim().toLowerCase()).not.toBe('read more');
    });

    // Table has <caption> and <th scope="col">
    const table = parsed.querySelector('table');
    expect(table.querySelector('caption')?.textContent.trim()).toBeTruthy();
    const ths = [...table.querySelectorAll('th')];
    expect(ths.length).toBe(2);
    ths.forEach((th) => expect(th.getAttribute('scope')).toBe('col'));

    // Zero scripts and zero external URLs in drop-in output
    expect(res.scriptCount).toBe(0);
    expect(res.externalUrlCount).toBe(0);
  });

  it('enforces lang="ar" and dir="rtl" for Arabic documents and inline Arabic blocks', () => {
    const arRes = wb.auditAndRepairHtml('<h1>إشعار المدرسة</h1><p>مرحبا بكم</p>', { lang: 'ar' });
    expect(arRes.lang).toBe('ar');
    expect(arRes.dir).toBe('rtl');
    expect(arRes.dropInHtml).toContain('lang="ar" dir="rtl"');
    expect(arRes.printableHtml).toContain('<html lang="ar" dir="rtl">');

    const mixedRes = wb.auditAndRepairHtml(wb.SAMPLE_DOCUMENTS['family-enrollment'].content, { lang: 'en' });
    const parsed = new DOMParser().parseFromString(mixedRes.dropInHtml, 'text/html');
    const arBlock = [...parsed.querySelectorAll('p')].find((p) => /مرحبا/.test(p.textContent));
    expect(arBlock).toBeTruthy();
    expect(arBlock.getAttribute('lang')).toBe('ar');
    expect(arBlock.getAttribute('dir')).toBe('rtl');
  });

  it('converts plain-text / Markdown notices cleanly into accessible Finalsite HTML', () => {
    const res = wb.auditAndRepairHtml(wb.SAMPLE_DOCUMENTS['board-hearing'].content, {
      title: wb.SAMPLE_DOCUMENTS['board-hearing'].title,
      lang: 'en'
    });
    expect(res.convertedFromMarkdown).toBe(true);
    const parsed = new DOMParser().parseFromString(res.dropInHtml, 'text/html');
    expect(parsed.querySelectorAll('h1')).toHaveLength(1);
    expect(parsed.querySelectorAll('h4')).toHaveLength(0);
    expect(parsed.querySelector('table caption')).toBeTruthy();
    expect(parsed.querySelectorAll('table th[scope="col"]')).toHaveLength(3);
  });
});

describe('Tool 2: 25-Vital-Docs x 12-Language Title VI MMC Sign-Off Tracker', () => {
  it('pre-loads exactly 25 canonical PPS Vital Documents x 12 PPS languages (300 cells)', () => {
    expect(wb.VITAL_DOCUMENTS).toHaveLength(25);
    expect(wb.VITAL_LANGUAGES).toHaveLength(12);
    expect(wb.VITAL_LANGUAGES.map((l) => l.code)).toEqual([
      'en', 'es', 'fr', 'pt', 'ar', 'so', 'ln', 'rw', 'vi', 'zh', 'km', 'uk'
    ]);
    expect(wb.VITAL_LANGUAGES.find((l) => l.code === 'ar').dir).toBe('rtl');

    const matrix = wb.createDefaultVitalDocsMatrix();
    const scorecard = wb.computeVitalDocsScorecard(matrix, '2026-12-28T00:00:00Z');
    expect(scorecard.totalCells).toBe(300);
    expect(scorecard.counts.draft).toBe(300);
    expect(scorecard.percentPublished).toBe(0);
    expect(scorecard.deadline).toBe('2027-04-26');
    expect(scorecard.daysUntilDeadline).toBe(119);
  });

  it('tracks all 4 workflow stages and computes live April 26, 2027 Readiness Scorecard', () => {
    expect(wb.WORKFLOW_STAGES.map((s) => s.label)).toEqual([
      'Draft', 'PDF/UA Checked', 'MMC Native-Speaker QA', 'Published on Finalsite'
    ]);
    expect(wb.getNextStageId('draft')).toBe('pdfua_checked');
    expect(wb.getNextStageId('pdfua_checked')).toBe('mmc_qa');
    expect(wb.getNextStageId('mmc_qa')).toBe('published');
    expect(wb.getNextStageId('published')).toBe('draft');

    const matrix = wb.createDefaultVitalDocsMatrix();
    // Mark all 12 languages of doc-01..doc-03 as published (36/300 = 12%)
    for (const id of ['doc-01', 'doc-02', 'doc-03']) {
      for (const lang of wb.VITAL_LANGUAGES) {
        matrix[id][lang.code].stage = 'published';
      }
    }
    matrix['doc-04'].ar.stage = 'mmc_qa';
    matrix['doc-04'].so.stage = 'pdfua_checked';

    const sc = wb.computeVitalDocsScorecard(matrix, '2026-12-28T00:00:00Z');
    expect(sc.counts.published).toBe(36);
    expect(sc.counts.mmc_qa).toBe(1);
    expect(sc.counts.pdfua_checked).toBe(1);
    expect(sc.counts.draft).toBe(262);
    expect(sc.percentPublished).toBe(12);
    expect(sc.byDocument['doc-01'].percentPublished).toBe(100);
    expect(sc.byLanguage.ar.published).toBe(3);
  });

  it('guards CSV formula injection (=, +, -, @, tab, CR) and redacts PII across export/import round-trip', () => {
    // Formula neutralization unit checks
    expect(wb.sanitizeCsvCell('=CMD|"/C calc"!A0')).toMatch(/^"'=/);
    expect(wb.sanitizeCsvCell('+SUM(A1:A2)')).toBe("'+SUM(A1:A2)");
    expect(wb.sanitizeCsvCell('-2+3')).toBe("'-2+3");
    expect(wb.sanitizeCsvCell('@HYPERLINK("x")')).toMatch(/^"'@/);
    expect(wb.sanitizeCsvCell('\tINJECT')).toBe("'\tINJECT");
    expect(wb.sanitizeCsvCell('\rINJECT')).toMatch(/^"'\rINJECT"$/);

    const matrix = wb.createDefaultVitalDocsMatrix();
    matrix['doc-01'].ar = { stage: 'published', updatedDate: '2026-12-28', reviewerRole: '=HYPERLINK("bad")' };
    matrix['doc-02'].es = { stage: 'mmc_qa', updatedDate: '2026-12-28', reviewerRole: 'teacher@portlandschools.org' };

    const csv = wb.exportVitalDocsCsv(matrix);
    // Formula value is guarded with leading apostrophe
    expect(csv).toContain('"\'=HYPERLINK(""bad"")"');
    // Email PII is redacted
    expect(csv).not.toContain('teacher@portlandschools.org');
    expect(csv).toContain('[REDACTED-PII]');

    // Import round-trip restores stages & redacts any newly introduced PII
    const imported = wb.importVitalDocsCsv(csv + '\ndoc-05,Bus Guide,Ops,uk,Ukrainian,pdfua_checked,PDF/UA Checked,2026-12-28,123-45-6789');
    expect(imported.error).toBeNull();
    expect(imported.importedCount).toBe(301);
    expect(imported.piiRedactedCount).toBe(1);
    expect(imported.matrix['doc-01'].ar.stage).toBe('published');
    expect(imported.matrix['doc-02'].es.stage).toBe('mmc_qa');
    expect(imported.matrix['doc-05'].uk.stage).toBe('pdfua_checked');
    expect(imported.matrix['doc-05'].uk.reviewerRole).toBe('[REDACTED-PII]');
  });

  it('exports a zero-script, zero-external-URL printable Board Readiness Report', () => {
    const matrix = wb.createDefaultVitalDocsMatrix();
    matrix['doc-01'].en.stage = 'published';
    const report = wb.buildPrintableBoardReadinessReport(matrix, '2026-12-28T00:00:00Z');
    expect(report).toContain("script-src 'none'");
    expect(report).not.toMatch(/<script\b/i);
    expect(report).not.toMatch(/https?:\/\//i);
    expect(report).toContain('April 26, 2027');
    expect(report).toContain('Enrollment &amp; Registration Packet');
    expect(report).toContain('Annual Family Rights / FERPA &amp; PPRA Notice');
  });
});

describe('Tool 3: Data & Tech Goal 4 (April 6, 2027) Accessible Enrollment Form QA Runner', () => {
  it('runs all 12 automated checks and catches defects in the pre-remediation PPS Enrollment Form', () => {
    const res = wb.runEnrollmentFormQa(wb.SAMPLE_ENROLLMENT_FORMS['pps-legacy'].content);
    expect(res.totalChecks).toBe(12);
    expect(res.allAutomatedPassed).toBe(false);

    const byId = Object.fromEntries(res.checks.map((c) => [c.id, c]));
    expect(byId['label-for-pairing'].passed).toBe(false);
    expect(byId['fieldset-legend-groups'].passed).toBe(false);
    expect(byId['autocomplete-attributes'].passed).toBe(false);
    expect(byId['required-and-error-association'].passed).toBe(false);
    expect(byId['button-accessible-names'].passed).toBe(false);
    expect(byId['keyboard-tabindex-sanity'].passed).toBe(false);
    expect(byId['heading-structure'].passed).toBe(false);
    expect(byId['lang-attribute'].passed).toBe(false);
    expect(byId['no-placeholder-only-labels'].passed).toBe(false);
    expect(byId['target-size-and-contrast'].passed).toBe(false);
    expect(byId['zero-pii-transmission-notice'].passed).toBe(false);
    // Unique IDs check passes on the legacy sample
    expect(byId['unique-ids-and-valid-references'].passed).toBe(true);
  });

  it('passes all 12/12 automated checks on the Goal 4 compliant reference form and catches broken/duplicate IDs', () => {
    const passRes = wb.runEnrollmentFormQa(wb.SAMPLE_ENROLLMENT_FORMS['pps-compliant'].content);
    expect(passRes.totalChecks).toBe(12);
    expect(passRes.passedCount).toBe(12);
    expect(passRes.scorePercent).toBe(100);
    expect(passRes.allAutomatedPassed).toBe(true);

    const dupHtml = '<form lang="en"><h1>Enroll</h1><label for="missing-id">Name</label><input id="dup"><input id="dup"><button type="submit">Send</button></form>';
    const dupRes = wb.runEnrollmentFormQa(dupHtml);
    const idCheck = dupRes.checks.find((c) => c.id === 'unique-ids-and-valid-references');
    expect(idCheck.passed).toBe(false);
    expect(idCheck.issues.join(' ')).toContain('Duplicate id="dup"');
    expect(idCheck.issues.join(' ')).toContain('missing-id');
  });

  it('exports a zero-script, CSP-closed Goal 4 Sign-Off Certificate gating readiness on 12/12 auto + 6/6 human AT checks', () => {
    expect(wb.HUMAN_AT_CHECKS).toHaveLength(6);
    const qaPass = wb.runEnrollmentFormQa(wb.SAMPLE_ENROLLMENT_FORMS['pps-compliant'].content);

    // Incomplete human AT checks -> HOLD
    const holdCert = wb.buildGoal4SignOffCertificate({
      formTitle: 'PPS SY27 Enrollment',
      qaResult: qaPass,
      atChecks: { nvda_jaws: true, voiceover: true },
      reviewDate: '2026-12-28'
    });
    expect(holdCert).toContain("script-src 'none'");
    expect(holdCert).not.toMatch(/<script\b/i);
    expect(holdCert).not.toMatch(/https?:\/\//i);
    expect(holdCert).toContain('April 6, 2027');
    expect(holdCert).toContain('HOLD');

    // Complete 12/12 auto + 6/6 human AT -> READY FOR SIGN-OFF
    const allAt = Object.fromEntries(wb.HUMAN_AT_CHECKS.map((c) => [c.id, true]));
    const readyCert = wb.buildGoal4SignOffCertificate({
      formTitle: 'PPS SY27 Enrollment',
      qaResult: qaPass,
      atChecks: allAt,
      reviewDate: '2026-12-28'
    });
    expect(readyCert).toContain('READY FOR GOAL 4 COMPLIANCE SIGN-OFF');
    expect(readyCert).toContain('12 / 12');
    expect(readyCert).toContain('6 / 6');
  });
});

describe('Interactive Workbench UI keyboard navigation and axe-core WCAG 2.1 AA audit', () => {
  it('supports keyboard tablist navigation (ArrowRight/ArrowLeft/Home/End), high-contrast toggle, and live cell updates', () => {
    mountWorkbenchDom();

    const tabs = [...document.querySelectorAll('[role="tab"]')];
    expect(tabs).toHaveLength(3);
    expect(tabs[0].getAttribute('aria-selected')).toBe('true');
    expect(document.getElementById('panel-finalsite').hidden).toBe(false);
    expect(document.getElementById('panel-vital-docs').hidden).toBe(true);

    // ArrowRight moves to Tab 2
    tabs[0].focus();
    tabs[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(tabs[1].getAttribute('aria-selected')).toBe('true');
    expect(document.getElementById('panel-vital-docs').hidden).toBe(false);

    // End moves to Tab 3, Home moves back to Tab 1
    tabs[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
    expect(tabs[2].getAttribute('aria-selected')).toBe('true');
    tabs[2].dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
    expect(tabs[0].getAttribute('aria-selected')).toBe('true');

    // High-contrast toggle
    const hcBtn = document.getElementById('toggle-contrast-btn');
    hcBtn.click();
    expect(document.documentElement.getAttribute('data-theme')).toBe('high-contrast');
    expect(hcBtn.getAttribute('aria-pressed')).toBe('true');

    // Clicking a Vital Docs cell advances Draft -> PDF/UA Checked
    tabs[1].click();
    const cellBtn = document.querySelector('button[data-doc-id="doc-01"][data-lang="ar"]');
    expect(cellBtn).toBeTruthy();
    expect(cellBtn.textContent).toBe('Draft');
    cellBtn.click();
    const updatedBtn = document.querySelector('button[data-doc-id="doc-01"][data-lang="ar"]');
    expect(updatedBtn.textContent).toBe('PDF/UA');
  });

  it('passes axe-core with ZERO accessibility violations across all 3 workbench tabs', async () => {
    mountWorkbenchDom();

    const tabs = [...document.querySelectorAll('[role="tab"]')];
    for (let i = 0; i < tabs.length; i++) {
      tabs[i].click();
      const results = await axe.run(document.documentElement, AXE_OPTS);
      expect(
        results.violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.html).join(' | ')}`),
        `axe-core violations on tab #${i + 1} (${tabs[i].id})`
      ).toEqual([]);
    }
  });
});
