/**
 * Wave 44 Track 44D: Automated Wave 1 Glossary-Consistency Checker tests.
 * Zero Chromium launches, zero network calls, zero edits to live showcases.
 */
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const Checker = require('../dev-tools/check_multilingual_glossary_consistency.cjs');

describe('Wave 44: check_multilingual_glossary_consistency.cjs', () => {
  it('detects official matches, variants, partial-alignment caveats, proper-noun preservation, and strips English reference panes', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wave44-glossary-'));
    try {
      const mlDir = path.join(tmpDir, 'multilingual');
      const docDir = path.join(mlDir, 'sample_doc');
      fs.mkdirSync(docDir, { recursive: true });

      const glossaryCsv = path.join(tmpDir, 'glossary.csv');
      fs.writeFileSync(glossaryCsv, [
        'family_id,family_name,entry_type,index,alignment_confidence,source_doc_en,en,es,fr,ar',
        'fam1,Guide,table_col_header,1,exact_positional_match,sample_doc,School Name,Escuela,École,المدرسة',
        'fam1,Guide,table_col_header,2,exact_positional_match,sample_doc,Street Address,Dirección,Adresse,العنوان',
        'fam1,Guide,heading_h2,1,partial_positional_review,sample_doc,How Parents Can Help,Cómo ayudar,Comment aider,مساعدة',
        'fam1,Guide,document_title,,exact_family_title,sample_doc,PPS Guide - English,PPS Guide (Spanish),PPS Guide (French),PPS Guide (Arabic)',
      ].join('\n'), 'utf8');

      const enHtml = [
        '<!doctype html><html lang="en"><head><title>Test</title></head><body>',
        '<main><h1>Test</h1>',
        '<p>Visit Infinite Campus at portlandschools.org for Deering High School and IEP or 504 Plan details. Child Find applies.</p>',
        '<table><thead><tr><th>School Name</th><th>Street Address</th></tr></thead></table>',
        '<h2>How Parents Can Help</h2>',
        '</main></body></html>',
      ].join('\n');
      fs.writeFileSync(path.join(docDir, 'accessible_en.html'), enHtml, 'utf8');

      // Spanish edition: matches School Name ("Escuela"), variant on Street Address ("Domicilio"),
      // misses "Deering High School" & "portlandschools.org" in main body (even though present in hidden English reference pane!)
      const esHtml = [
        '<!doctype html><html lang="es"><head><title>Prueba</title></head><body>',
        '<nav class="allo-lang-switcher" data-allo-lang-switcher="1"><a href="accessible_en.html">English</a></nav>',
        '<aside id="allo-bi-en-pane" class="allo-bi-en-pane" data-allo-bi-en-pane="1"><div>Infinite Campus portlandschools.org Deering High School</div></aside>',
        '<main><p>Use Infinite Campus para su IEP y Plan 504. Búsqueda de niños.</p>',
        '<table><thead><tr><th>Escuela</th><th>Domicilio</th></tr></thead></table>',
        '<h2>Cómo pueden colaborar las familias</h2></main></body></html>',
      ].join('\n');
      fs.writeFileSync(path.join(docDir, 'accessible_es.html'), esHtml, 'utf8');

      const report = Checker.auditMultilingualGlossaryConsistency({
        multilingualDir: mlDir,
        glossaryCsvPath: glossaryCsv,
        trackerCsvPath: '',
        seedCsvPath: '',
        wave1Only: true,
      });

      expect(report.docsScanned).toBe(1);
      expect(report.translatedFilesScanned).toBe(1);
      expect(report.glossaryStats.skippedEnglishTitleWrappers).toBe(1);
      expect(report.complianceClaim).toBe(false);
      expect(report.noInventedTranslations).toBe(true);

      const byTerm = Object.fromEntries(report.findings.map((f) => [f.termEn, f]));
      expect(byTerm['Infinite Campus'].status).toBe('PROPER_NOUN_PRESERVED');
      // English reference pane MUST have been stripped so dropped DNT nouns are honestly flagged!
      expect(byTerm['Deering High School'].status).toBe('PROPER_NOUN_ALTERED_OR_DROPPED');
      expect(byTerm['portlandschools.org'].status).toBe('PROPER_NOUN_ALTERED_OR_DROPPED');
      expect(byTerm['IEP'].status).toBe('ACRONYM_PRESERVED');
      expect(byTerm['504 Plan'].status).toBe('NUMBER_ANCHOR_PRESERVED');
      expect(byTerm['Child Find'].status).toBe('LOCALIZED_NEEDS_MMC_CONSISTENCY');
      expect(byTerm['School Name'].status).toBe('MATCHES_OFFICIAL_PPS_GLOSSARY');
      expect(byTerm['Street Address'].status).toBe('VARIANT_NEEDS_MMC_REVIEW');
      expect(byTerm['How Parents Can Help'].status).toBe('VARIANT_OR_ALIGNMENT_NEEDS_MMC_REVIEW');
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('escapes formula-injection cells in UTF-8 BOM CSV and emits zero-innerHTML WCAG HTML worksheet', () => {
    expect(Checker.csvCell('=HYPERLINK("http://evil")')).toBe('"\'=HYPERLINK(""http://evil"")"');
    expect(Checker.csvCell('+SUM(A1:A2)')).toBe("'+SUM(A1:A2)");
    expect(Checker.csvCell('-10')).toBe("'-10");
    expect(Checker.csvCell('@cmd')).toBe("'@cmd");

    const syntheticReport = {
      schema: 'alloflow.glossary_consistency_audit.v1',
      generatedAt: '2026-12-21T20:30:00.000Z',
      docsScanned: 1,
      translatedFilesScanned: 1,
      glossaryStats: {
        totalCsvRows: 1,
        loadedEntries: 1,
        exactPositionalEntries: 1,
        partialPositionalEntries: 0,
        skippedNoEnAnchor: 0,
        skippedEnglishTitleWrappers: 0,
        skippedNoTranslations: 0,
        availableLangColumns: ['es'],
        missingLangColumns: ['fa', 'ln', 'rw'],
      },
      totals: {
        totalChecks: 1,
        passedOrPreserved: 0,
        needsMmcReview: 1,
        statusCounts: { VARIANT_NEEDS_MMC_REVIEW: 1 },
      },
      byLanguage: Object.fromEntries(Checker.TARGET_LANGS.map((l) => [l, {
        lang: l, name: l, docsScanned: l === 'es' ? 1 : 0, matchesOfficial: 0, variantsExact: l === 'es' ? 1 : 0,
        variantsOrAlignment: 0, noOfficialEntryForLang: 0, properNounPreserved: 0, properNounAlteredOrDropped: 0,
        acronymOrNumberPreserved: 0, acronymOrNumberMissing: 0, enAnchorRetained: 0, localizedNeedsMmcConsistency: 0,
      }])),
      termSummary: [{
        term: '=EVIL',
        category: 'official_pps_glossary',
        alignmentConfidence: 'exact_positional_match',
        enDocCount: 1,
        langChecks: 1,
        officialMatches: 0,
        properNounPreserved: 0,
        properNounMissing: 0,
        needsMmcReview: 1,
      }],
      findings: [{
        docSlug: 'doc<script>',
        langCode: 'es',
        termCategory: 'official_pps_glossary',
        termEn: '=EVIL',
        alignmentConfidence: 'exact_positional_match',
        expectedOfficialPhrase: 'Escuela',
        status: 'VARIANT_NEEDS_MMC_REVIEW',
        needsMmcReview: true,
        notes: 'Check phrase.',
      }],
    };

    const csv = Checker.buildConsistencyCsv(syntheticReport);
    expect(csv.startsWith('\uFEFF')).toBe(true);
    expect(csv).toContain("'=EVIL");

    const html = Checker.buildConsistencyHtml(syntheticReport);
    expect(html).toContain('<meta name="robots" content="noindex, nofollow">');
    expect(html).toContain('complianceClaim: false');
    expect(html).toContain('doc&lt;script&gt;');
    expect(html).not.toContain('doc<script>');
    expect(html).not.toMatch(/\binnerHTML\b|\bouterHTML\b|document\.write\b|\beval\(/i);
    expect(html).toContain('Print Worksheet');
  });
});
