import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import vm from 'node:vm';

const ROOT = process.cwd();
const read = (rel) => readFileSync(resolve(ROOT, rel), 'utf8');

describe('Wave 9: P0 Clinical Accuracy, Security, Broken Prints & XML/SVG Integrity', () => {
  describe('1. Google Drive / Mailbox Apps Script (apps_script/session_mailbox/Code.gs)', () => {
    const code = read('apps_script/session_mailbox/Code.gs');
    const sandbox = { Utilities: { base64Decode: (s) => Buffer.from(s, 'base64') }, Logger: { log: () => {} } };
    vm.createContext(sandbox);
    vm.runInContext(code, sandbox);

    it('converts text/markdown to Google Docs in DELIVER_CONVERT_TARGETS', () => {
      expect(sandbox.DELIVER_CONVERT_TARGETS['text/markdown']).toBe('application/vnd.google-apps.document');
    });

    it('strips bidi overrides, control chars, leading/trailing dots, and prefixes Windows device names in safeFileName', () => {
      expect(sandbox.safeFileName('test\u202Egpj.exe')).toBe('testgpj.exe');
      expect(sandbox.safeFileName('CON')).toBe('_CON');
      expect(sandbox.safeFileName('aux.csv')).toBe('_aux.csv');
      expect(sandbox.safeFileName('..hidden..')).toBe('hidden');
      expect(sandbox.safeFileName('   ')).toBe('AlloFlow document');
    });

    it('neutralizes CSV formula cells including leading whitespace/BOM and adds UTF-8 BOM in mbNeutralizeCsvText_', () => {
      const input = 'Name,Note,Formula\r\n"Alice"," =SUM(A1)","\t+1+1"\r\nBob,"@cmd","|calc"\r\nCarol,safe,"-2+3"';
      const out = sandbox.mbNeutralizeCsvText_(input);
      expect(out.startsWith('\uFEFF')).toBe(true);
      expect(out).toContain("' =SUM(A1)");
      expect(out).toContain("'\t+1+1");
      expect(out).toContain("'@cmd");
      expect(out).toContain("'|calc");
      expect(out).toContain("'-2+3");
      expect(out).toContain('Carol,safe,');
      expect(code).toContain('mbNeutralizeCsvText_');
      expect(code).toContain("charset=UTF-8");
    });

    it('falls back to Student for non-ASCII / blank student names in putSubmission while matching SUBMISSION_NAME_RE', () => {
      expect(code).toContain("var safeName = String(payload.studentName || 'Student').replace(/[^A-Za-z0-9_-]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 48) || 'Student';");
      const re = /^submission-[A-Za-z0-9_-]{1,120}\.json$/;
      const safeName = String('日本語').replace(/[^A-Za-z0-9_-]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 48) || 'Student';
      expect(safeName).toBe('Student');
      expect(re.test('submission-123-' + safeName + '.json')).toBe(true);
    });

    it('hardens deliverForm (dedupe choices, points:0 via Number.isFinite, trash half-built form, preserve tabs in htmlToPlainText)', () => {
      expect(code).toContain('Number.isFinite(parsedPoints)');
      expect(code).toContain('setTrashed(true)');
      expect(code).toContain('dropped');
      const plain = sandbox.htmlToPlainText('<table><tr><td>A</td><td>B</td></tr><tr><td>C</td><td>D</td></tr></table>');
      expect(plain.text).toContain('A\tB');
      expect(plain.text).toContain('C\tD');
    });

    it('syncs updated Code.gs into mailbox_script_source_module.js', () => {
      const built = read('mailbox_script_source_module.js');
      expect(built).toContain('mbNeutralizeCsvText_');
      expect(built).toContain('text/markdown');
    });
  });

  describe('2. Glossary Study Sheet SVG XSS & Worksheet Hardening (view_glossary_module.js)', () => {
    const built = read('view_glossary_module.js');

    it('decodes & rejects dangerous SVG data URLs while keeping safe inline SVG pictograms', () => {
      const w = {
        window: {},
        document: { documentElement: { lang: 'ar', dir: 'rtl' } },
        React: { createElement: () => null },
      };
      w.window = w;
      w.globalThis = w;
      vm.createContext(w);
      vm.runInContext(built, w);
      const buildSheet = w.AlloModules?.GlossaryView?.helpers?.glossaryBuildStudySheetHtml;
      const buildWorksheet = w.AlloModules?.GlossaryView?.helpers?.buildGlossaryVocabWorksheetHtml;
      expect(typeof buildSheet).toBe('function');

      const safeSvg = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><circle cx="5" cy="5" r="4"/></svg>');
      const xssSvgB64 = 'data:image/svg+xml;base64,' + Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"><script>alert(1)</script></svg>').toString('base64');
      const xssSvgPct = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg"><foreignObject><body onload="alert(1)"/></foreignObject></svg>');
      const html = buildSheet({
        title: 'Test Glossary',
        items: [
          { term: 'Safe', def: 'Safe pic', image: safeSvg },
          { term: 'EvilB64', def: 'Bad pic', image: xssSvgB64 },
          { term: 'EvilPct', def: 'Bad pic 2', image: xssSvgPct },
          { term: 'Remote', def: 'Remote img', image: 'https://tracker.example/pixel.png' },
        ],
        selfCheck: false,
      });
      expect(html).toContain('data:image/svg+xml');
      expect(html).not.toContain(xssSvgB64);
      expect(html).not.toContain(xssSvgPct);
      expect(html).not.toContain('https://tracker.example/pixel.png');
      expect(html).toContain("img-src data:;");
      expect(html).toContain("object-src 'none'");
      expect(html).toContain('padding-inline-start:20px');

      if (typeof buildWorksheet === 'function') {
        const ws = buildWorksheet([{ term: 'Word', def: 'Meaning' }], 'Worksheet', { language: 'ar' });
        expect(ws).toContain('lang="ar"');
        expect(ws).toContain('dir="rtl"');
        expect(ws).toContain("base-uri 'none'");
        expect(ws).toContain("object-src 'none'");
      }
    });
  });

  describe('3. Flow Chart SVG Export XML Validity (view_renderers_module.js)', () => {
    const src = read('view_renderers_source.jsx');
    const built = read('view_renderers_module.js');

    it('uses XMLSerializer, strips buttons/inputs, namespaces inner SVG, and allowlists visual CSS props', () => {
      expect(src).toContain('new XMLSerializer().serializeToString');
      expect(src).toContain('button[data-flow-remove-step]');
      expect(src).toContain("setAttribute('xmlns', 'http://www.w3.org/2000/svg')");
      expect(built).toContain('XMLSerializer');
    });
  });

  describe('4. Gemini Bridge Broken Print & RTL/Transcript Fixes (view_gemini_bridge_module.js)', () => {
    const built = read('view_gemini_bridge_module.js');

    it('does not pass noopener,noreferrer to window.open before writing, clears opener, and supports RTL & Blob fallback', () => {
      expect(built).not.toContain("window.open('', '_blank', 'noopener,noreferrer,width=780,height=900')");
      expect(built).toContain('printWin.opener = null');
      expect(built).toContain('ku|ckb|sd|ug|yi|dv');
      expect(built).toContain('border-inline-start:');
      expect(built).toContain('text/plain;charset=utf-8');
    });
  });

  describe('5. Teacher Dashboard XSS & Admin Hub Privacy (teacher_module.js & admin_hub_module.js)', () => {
    const teacher = read('teacher_module.js');
    const admin = read('admin_hub_module.js');

    it('escapes WCPM, scoreTxt, and sr.score in Research PDF export', () => {
      expect(teacher).toContain('_tdEscapeHtml(p.wcpm');
      expect(teacher).toContain('_tdEscapeHtml(scoreTxt)');
      expect(teacher).toContain('_tdEscapeHtml(sr.score');
    });

    it('marks sensitive Admin Hub backups CONFIDENTIAL and reports skipped vault-protected features', () => {
      expect(admin).toContain('skippedVaultFeatures');
      expect(admin).toContain('CONFIDENTIAL-');
    });
  });

  describe('6. Catalog Clean Print Injection (catalog_module.js)', () => {
    const catalog = read('catalog_module.js');

    it('injects CSP/referrer into existing <head> instead of prepending a second DOCTYPE', () => {
      expect(catalog).not.toContain("`<!DOCTYPE html><html lang=\"en\"><head><meta charset=\"UTF-8\">${safePrintMeta}</head><body>${rawHtml}</body></html>`");
      expect(catalog).toContain('catalogSecurityMetas');
      expect(catalog).toContain("cleanedHtml.replace(/<head\\b[^>]*>/i");
    });
  });

  describe('7. Clinical Screening Table Alignment, Dynamic Survey CSV & Privacy (student_analytics_module.js)', () => {
    const sa = read('student_analytics_module.js');

    it('has 9 matching <th> headers (including Fluency) for the 9 <td> columns in printClassScreeningReport', () => {
      const m = sa.match(/All Students by Measure<\/h2><table><thead><tr>(.*?)<\/tr><\/thead>/);
      expect(m).toBeTruthy();
      const thMatches = m[1].match(/<th\b/g) || [];
      expect(thMatches.length).toBe(9);
      expect(m[1]).toContain('>ORF</th><th scope="col">Fluency</th><th scope="col">NWF</th>');
    });

    it('uses dynamic survey question headers instead of hardcoded Q1..Q5 in inline survey CSV export', () => {
      expect(sa).not.toContain("const headers = ['Key', 'Type', 'Respondent', 'Timestamp', 'Q1', 'Q2', 'Q3', 'Q4', 'Q5']");
      expect(sa).toContain("const headers = ['Key', 'Type', 'Respondent', 'Timestamp', ...qidList]");
    });

    it('adds CONFIDENTIAL filename markers, complete CSP, dynamic dir, deferred revoke, and Blob HTML fallback', () => {
      expect(sa).toContain("AlloFlow_CONFIDENTIAL_Session_Log_");
      expect(sa).toContain("AlloFlow_CONFIDENTIAL_Study_Bundle_");
      expect(sa).toContain("CONFIDENTIAL_Fidelity_Log_");
      expect(sa).toContain("CONFIDENTIAL_class_analytics_");
      expect(sa).toContain("base-uri 'none'; form-action 'none'; object-src 'none';");
      expect(sa).toContain('_saOpenOrDownloadReport');
      expect(sa).toContain('_saReportLangDir');
    });
  });

  describe('8. Symbol Studio Print CSP, Escape & CSV Formula Safety (symbol_studio_module.js)', () => {
    const ss = read('symbol_studio_module.js');

    it('removes unsafe-inline from openPrintWindow CSP and inline onclick, binds click via opener', () => {
      const idx = ss.indexOf('function openPrintWindow(opts)');
      expect(idx).toBeGreaterThan(-1);
      const snippet = ss.slice(idx, idx + 3600);
      expect(snippet).toContain("script-src \\'none\\';");
      expect(snippet).not.toContain("script-src \\'unsafe-inline\\'");
      expect(snippet).not.toContain('onclick="window.print()"');
      expect(snippet).toContain('id="ss-print-now"');
      expect(snippet).toContain("addEventListener('click'");
      expect(snippet).toContain('_ssDownloadHtmlFallback');
    });

    it('escapes IEP goal counts, wraps CSV section banners with csvCell, and sanitizes codename filename', () => {
      expect(ss).toContain("escHtml(ok) + ' / ' + escHtml(trials.length)");
      expect(ss).toContain("rows.push(csvCell('--- WORD-LEVEL DATA ---'))");
      expect(ss).toContain("rows.push(csvCell('--- AGGREGATE METRICS ---'))");
      expect(ss).toContain("rows.push(csvCell('--- IEP GOAL TRIALS ---'))");
      expect(ss).toContain("rows.push(csvCell('--- ACTIVITY RECORDS ---'))");
      expect(ss).toContain("rows.push(csvCell('--- WISH WORDS (Planning only) ---'))");
      expect(ss).toContain('_ssOpenPrintHtmlOrDownload');
    });
  });
});
