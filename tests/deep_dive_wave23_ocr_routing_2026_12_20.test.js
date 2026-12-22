/**
 * Wave 23: Bar 2 Messy-PDF Extraction & Non-Latin OCR Escalation Router tests.
 */
import { describe, it, expect } from 'vitest';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const require = createRequire(import.meta.url);
const R = require('../desktop/mcp/ocr_routing_policy.cjs');

const CONTAINER_LANGS = ['eng', 'spa', 'ara', 'heb', 'fas', 'urd', 'fra', 'por', 'khm', 'vie'];
const LEGACY_7_LANGS = ['eng', 'spa', 'ara', 'heb', 'urd', 'fra', 'por'];

describe('Wave 23: ocr_routing_policy.cjs', () => {
  it('routes 03_ohchr_udhr_hebrew broken /ToUnicode CMap CID stream honestly offline and in the 7-lang container', () => {
    const page = R.classifyPdfPageSignals({
      text: '\x00\x02\x01\x03\x04\x05\x00\x02abc\x00\x01',
      imageCount: 0,
      tableCount: 0,
      scriptHint: 'Hebr',
    });
    expect(page.classification).toBe('BROKEN_CMAP_CID');
    expect(page.controlRatio).toBeGreaterThan(0.05);
    expect(page.needsOcr).toBe(true);
    expect(page.recommendedExtractor).toBe('ocr_escalation');

    // Local workstation (only eng vendored, external vision off): fail closed
    const localPlan = R.planOcrEscalation(
      { docId: '03_ohchr_udhr_hebrew', language: 'he', pages: [page] },
      { availableLocalTesseractLangs: ['eng'], allowExternalVision: false, containsStudentRecords: false }
    );
    expect(localPlan.status).toBe('OCR_PENDING_MISSING_LANG_PACK');
    expect(localPlan.escalationCode).toBe('VISION_ESCALATION_APPROVAL_REQUIRED');
    expect(localPlan.tesseractLang).toBe('heb');
    expect(localPlan.containerPackInstalled).toBe(true);
    expect(localPlan.externalEgressAllowed).toBe(false);
    expect(localPlan.failClosed).toBe(true);
    expect(localPlan.qualityGate).toBe('OCR_PENDING');
    expect(localPlan.postOcrRequirements).toContain('render_pages_to_raster_before_ocr');
    expect(localPlan.postOcrRequirements).toContain('rtl_bidi_verification');

    // 7-language runner container: runs local Tesseract heb offline
    const containerPlan = R.planOcrEscalation(
      { docId: '03_ohchr_udhr_hebrew', language: 'he-IL', pages: [page] },
      { availableLocalTesseractLangs: CONTAINER_LANGS, allowExternalVision: false }
    );
    expect(containerPlan.status).toBe('READY_LOCAL_OCR');
    expect(containerPlan.route).toBe('LOCAL_TESSERACT_OCR');
    expect(containerPlan.tesseractLang).toBe('heb');
    expect(containerPlan.externalEgressAllowed).toBe(false);
    expect(containerPlan.qualityGate).toBe('NEEDS_HUMAN_QA');
    expect(containerPlan.complianceClaim).toBe(false);

    // High U+FFFD replacement chars and (cid:N) tokens also classify as BROKEN_CMAP_CID
    expect(
      R.classifyPdfPageSignals({ text: 'hello \uFFFD\uFFFD\uFFFD\uFFFD\uFFFD world' }).classification
    ).toBe('BROKEN_CMAP_CID');
    expect(
      R.classifyPdfPageSignals({ text: '(cid:1)(cid:2)(cid:3)(cid:4)(cid:5) text' }).classification
    ).toBe('BROKEN_CMAP_CID');
    // Metadata-only signals (no text sample) with controlCharCount ratio > 5%
    expect(
      R.classifyPdfPageSignals({ charCount: 100, controlCharCount: 8, imageCount: 0 }).classification
    ).toBe('BROKEN_CMAP_CID');
  });

  it('classifies 04_ohchr_udhr_persian and 05_ohchr_udhr_urdu scans and honors container pack gap for fas', () => {
    // 04 Persian: 11 images + 56 stray Latin header chars, 0 Persian codepoints
    const faPage = R.classifyPdfPageSignals({
      text: 'Universal Declaration of Human Rights OHCHR Page 1 of 12',
      imageCount: 11,
      tableCount: 0,
      scriptHint: 'Arab',
    });
    expect(faPage.classification).toBe('PURE_IMAGE_SCAN');
    expect(faPage.expectedScriptChars).toBe(0);

    // Local/legacy 7-pack environment without fas -> stays fail-closed
    const faMissing = R.planOcrEscalation(
      { docId: '04_ohchr_udhr_persian', language: 'fa', pages: [faPage] },
      { availableLocalTesseractLangs: LEGACY_7_LANGS, allowExternalVision: false }
    );
    expect(faMissing.status).toBe('OCR_PENDING_MISSING_LANG_PACK');
    expect(faMissing.tesseractLang).toBe('fas');
    expect(faMissing.externalEgressAllowed).toBe(false);
    expect(faMissing.failClosed).toBe(true);

    // Wave 26 10-pack runner container includes fas -> routes offline locally
    const faContainer = R.planOcrEscalation(
      { docId: '04_ohchr_udhr_persian', language: 'fa', pages: [faPage] },
      { availableLocalTesseractLangs: CONTAINER_LANGS, allowExternalVision: false }
    );
    expect(faContainer.status).toBe('READY_LOCAL_OCR');
    expect(faContainer.route).toBe('LOCAL_TESSERACT_OCR');
    expect(faContainer.tesseractLang).toBe('fas');
    expect(faContainer.containerPackInstalled).toBe(true);
    expect(faContainer.externalEgressAllowed).toBe(false);

    // 05 Urdu: pure scan (0 chars, 7 images)
    const urPage = R.classifyPdfPageSignals({ text: '', charCount: 0, imageCount: 7, tableCount: 0 });
    expect(urPage.classification).toBe('PURE_IMAGE_SCAN');

    const urLocal = R.planOcrEscalation(
      { docId: '05_ohchr_udhr_urdu', language: 'ur', pages: [urPage] },
      { availableLocalTesseractLangs: ['eng'] }
    );
    expect(urLocal.status).toBe('OCR_PENDING_MISSING_LANG_PACK');
    expect(urLocal.tesseractLang).toBe('urd');
    expect(urLocal.containerPackInstalled).toBe(true);
    expect(urLocal.externalEgressAllowed).toBe(false);

    const urContainer = R.planOcrEscalation(
      { docId: '05_ohchr_udhr_urdu', language: 'ur', pages: [urPage] },
      { availableLocalTesseractLangs: CONTAINER_LANGS }
    );
    expect(urContainer.status).toBe('READY_LOCAL_OCR');
    expect(urContainer.route).toBe('LOCAL_TESSERACT_OCR');
    expect(urContainer.postOcrRequirements).toContain('rtl_bidi_verification');
  });

  it('routes 11_irs_f1040_1954_scan English archival scan to local eng Tesseract with table QA hooks', () => {
    const page = R.classifyPdfPageSignals({
      text: '',
      charCount: 0,
      imageCount: 4,
      tableCount: 1,
    });
    expect(page.classification).toBe('PURE_IMAGE_SCAN');
    expect(page.needsTablePreservation).toBe(true);

    const plan = R.planOcrEscalation(
      { docId: '11_irs_f1040_1954_scan', language: 'en-US', pages: [page] },
      { availableLocalTesseractLangs: ['eng'], allowExternalVision: false }
    );
    expect(plan.status).toBe('READY_LOCAL_OCR');
    expect(plan.route).toBe('LOCAL_TESSERACT_OCR');
    expect(plan.tesseractLang).toBe('eng');
    expect(plan.externalEgressAllowed).toBe(false);
    expect(plan.postOcrRequirements).toContain('table_layout_verification');
    expect(plan.postOcrRequirements).toContain('empty_cell_guard_nbsp');
    expect(plan.needsHumanReview).toBe(true);
    expect(plan.fabricatedText).toBe(false);
  });

  it('honestly marks so, ach, ln, and rw as NO_UPSTREAM_TESSERACT_PACK and never falls back to eng', () => {
    for (const tag of ['so', 'ach', 'ln', 'rw']) {
      const resolved = R.resolveTesseractLang(tag);
      expect(resolved.status).toBe('NO_UPSTREAM_TESSERACT_PACK');
      expect(resolved.tesseract).toBeNull();
      expect(resolved.containerPackInstalled).toBe(false);

      const blocked = R.planOcrEscalation(
        { language: tag, imageCount: 2, charCount: 0 },
        { availableLocalTesseractLangs: CONTAINER_LANGS, allowExternalVision: false }
      );
      expect(blocked.status).toBe('VISION_ESCALATION_APPROVAL_REQUIRED');
      expect(blocked.escalationCode).toBe('NO_UPSTREAM_TESSERACT_PACK');
      expect(blocked.tesseractLang).toBeNull();
      expect(blocked.externalEgressAllowed).toBe(false);
      expect(blocked.failClosed).toBe(true);
      expect(blocked.qualityGate).toBe('OCR_PENDING');
    }

    // Opt-in external vision allowed ONLY when explicitly enabled AND not student records
    const approved = R.planOcrEscalation(
      { language: 'so', imageCount: 1, charCount: 0 },
      { availableLocalTesseractLangs: ['eng'], allowExternalVision: true, containsStudentRecords: false }
    );
    expect(approved.status).toBe('EXTERNAL_VISION_ELIGIBLE');
    expect(approved.route).toBe('EXTERNAL_VISION_WITH_NATIVE_REVIEW');
    expect(approved.externalEgressAllowed).toBe(true);
    expect(approved.requiresNativeLanguageReview).toBe(true);

    // Verify full 14-tag mapping table expectations
    expect(R.resolveTesseractLang('en').tesseract).toBe('eng');
    expect(R.resolveTesseractLang('es').tesseract).toBe('spa');
    expect(R.resolveTesseractLang('ar').tesseract).toBe('ara');
    expect(R.resolveTesseractLang('he').tesseract).toBe('heb');
    expect(R.resolveTesseractLang('iw').tesseract).toBe('heb');
    expect(R.resolveTesseractLang('fa').tesseract).toBe('fas');
    expect(R.resolveTesseractLang('ur').tesseract).toBe('urd');
    expect(R.resolveTesseractLang('fr').tesseract).toBe('fra');
    expect(R.resolveTesseractLang('pt-BR').tesseract).toBe('por');
    expect(R.resolveTesseractLang('km').tesseract).toBe('khm');
    expect(R.resolveTesseractLang('vi').tesseract).toBe('vie');
  });

  it('hard-blocks external vision whenever containsStudentRecords is true even with allowExternalVision: true', () => {
    for (const lang of ['he', 'fa', 'so']) {
      const plan = R.planOcrEscalation(
        { language: lang, imageCount: 1, charCount: 0 },
        { availableLocalTesseractLangs: ['eng'], allowExternalVision: true, containsStudentRecords: true }
      );
      expect(plan.externalEgressAllowed).toBe(false);
      expect(plan.studentRecordHardBlock).toBe(true);
      expect(plan.visionBlockedReason).toBe('STUDENT_RECORDS_HARD_BLOCK');
      expect(plan.status).toBe('OCR_PENDING_MISSING_LANG_PACK');
      expect(plan.qualityGate).toBe('OCR_PENDING');
      expect(plan.failClosed).toBe(true);
    }

    // Also honors doc-level containsStudentRecords flag (defense-in-depth)
    const docFlagPlan = R.planOcrEscalation(
      { language: 'fa', imageCount: 1, charCount: 0, containsStudentRecords: true },
      { availableLocalTesseractLangs: ['eng'], allowExternalVision: true, containsStudentRecords: false }
    );
    expect(docFlagPlan.externalEgressAllowed).toBe(false);
    expect(docFlagPlan.studentRecordHardBlock).toBe(true);
    expect(docFlagPlan.visionBlockedReason).toBe('STUDENT_RECORDS_HARD_BLOCK');
    expect(docFlagPlan.status).toBe('OCR_PENDING_MISSING_LANG_PACK');
  });

  it('handles kerning/faux-bold, calendar/Snellen exclusions, table-heavy digital, clean born-digital, and unknown langs', () => {
    const kern = R.classifyPdfPageSignals({
      text: 'D E E R I N G  H I G H  S C H O O L  S C H E D U L E',
      imageCount: 0,
      tableCount: 0,
    });
    expect(kern.classification).toBe('KERNING_FAUX_BOLD');
    expect(kern.needsDeKerning).toBe(true);
    expect(R.planOcrEscalation({ language: 'en', pages: [kern] }).route).toBe('LOCAL_SEMANTIC_WITH_DEKERNING');

    const fauxBold = R.classifyPdfPageSignals({
      text: 'BBBB EEEE LLLL schedule notice',
      imageCount: 0,
      tableCount: 0,
    });
    expect(fauxBold.classification).toBe('KERNING_FAUX_BOLD');

    // Calendar weekday rows and Snellen eye charts must stay BORN_DIGITAL_CLEAN
    const calendarControl = R.classifyPdfPageSignals({
      text: 'M T W T F\nL P E D\nP E C F D\nE D F C Z P\nRegular school calendar for Portland families.',
      imageCount: 0,
      tableCount: 0,
    });
    expect(calendarControl.classification).toBe('BORN_DIGITAL_CLEAN');
    expect(calendarControl.spacedKerningRuns).toBe(0);

    // Structured table grid -> TABLE_HEAVY_DIGITAL with &#160; guard
    const tablePage = R.classifyPdfPageSignals({
      text: 'FY26 Budget summary by school department with line totals.',
      imageCount: 0,
      tableCount: 2,
    });
    expect(tablePage.classification).toBe('TABLE_HEAVY_DIGITAL');
    expect(tablePage.emptyCellGuard).toBe('&#160;');
    const tablePlan = R.planOcrEscalation({ language: 'en', pages: [tablePage] });
    expect(tablePlan.route).toBe('LOCAL_TABLE_PRESERVING_EXTRACT');
    expect(tablePlan.emptyCellGuard).toBe('&#160;');
    expect(tablePlan.ocrRequired).toBe(false);

    // Clean born-digital
    const clean = R.classifyPdfPageSignals({
      text: 'This is a clean born-digital policy page with full searchable Unicode text.',
      imageCount: 0,
      tableCount: 0,
    });
    expect(clean.classification).toBe('BORN_DIGITAL_CLEAN');
    const cleanPlan = R.planOcrEscalation({ language: 'en', pages: [clean] });
    expect(cleanPlan.route).toBe('LOCAL_SEMANTIC_EXTRACT');
    expect(cleanPlan.status).toBe('READY_LOCAL_EXTRACT');
    expect(cleanPlan.ocrRequired).toBe(false);
    expect(cleanPlan.complianceClaim).toBe(false);

    // Unknown / empty / prototype-key languages fail closed on OCR pages
    for (const badTag of ['', 'zz', '__proto__', 'constructor', 'toString']) {
      const badPlan = R.planOcrEscalation(
        { language: badTag, imageCount: 1, charCount: 0 },
        { availableLocalTesseractLangs: ['eng'], allowExternalVision: true }
      );
      expect(badPlan.status).toBe('OCR_PENDING_MISSING_LANG_PACK');
      expect(badPlan.escalationCode).toBe('LANGUAGE_CONFIRMATION_REQUIRED');
      expect(badPlan.externalEgressAllowed).toBe(false);
      expect(badPlan.failClosed).toBe(true);
    }
  });

  it('probes local vendored eng.traineddata.gz safely and handles missing dirs gracefully', () => {
    const repoProbe = R.detectInstalledTesseractLangs({ probeSystem: false });
    expect(repoProbe.vendorLangs).toContain('eng');
    expect(repoProbe.langs).toContain('eng');
    expect(repoProbe.containerLangs).toEqual(CONTAINER_LANGS);
    expect(repoProbe.systemTesseractAvailable).toBe(false);
    expect(repoProbe.systemProbeError).toBe('PROBE_DISABLED');

    const emptyDir = fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-ocr-empty-'));
    try {
      const missingProbe = R.detectInstalledTesseractLangs({
        vendorDir: path.join(emptyDir, 'nonexistent'),
        tessdataDir: path.join(emptyDir, 'nonexistent-tessdata'),
        probeSystem: false,
      });
      expect(missingProbe.langs).toEqual([]);
      expect(missingProbe.vendorLangs).toEqual([]);
    } finally {
      fs.rmSync(emptyDir, { recursive: true, force: true });
    }
  });
});
