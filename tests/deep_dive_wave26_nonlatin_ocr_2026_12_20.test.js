/**
 * Wave 26: Section C.2 Non-Latin Glyph Corruption Detection, 10-Pack Runner
 * Container Sync (`fas`, `khm`, `vie`), and Zero-Retention Vision-OCR Gate.
 */
import { describe, it, expect } from 'vitest';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';

const require = createRequire(import.meta.url);
const R = require('../desktop/mcp/ocr_routing_policy.cjs');

const EXPECTED_CONTAINER_LANGS = ['eng', 'spa', 'ara', 'heb', 'fas', 'urd', 'fra', 'por', 'khm', 'vie'];

describe('Wave 26: non-Latin OCR routing, Dockerfile 10-pack sync, and zero-retention vision gate', () => {
  it('syncs CONTAINER_TESSERACT_LANGS with runner Dockerfile (10 packs incl. fas, khm, vie)', () => {
    expect(R.CONTAINER_TESSERACT_LANGS).toEqual(EXPECTED_CONTAINER_LANGS);

    const dockerfile = fs.readFileSync(
      path.resolve('services/alloflow-remote-mcp/runner/Dockerfile'),
      'utf8'
    );
    for (const code of EXPECTED_CONTAINER_LANGS) {
      expect(dockerfile).toContain(`tesseract-ocr-${code}`);
    }

    // fa, km, vi are now containerPackInstalled: true and route locally inside the container
    for (const [bcp47, tess] of [['fa', 'fas'], ['km', 'khm'], ['vi', 'vie']]) {
      const info = R.resolveTesseractLang(bcp47);
      expect(info.tesseract).toBe(tess);
      expect(info.containerPackInstalled).toBe(true);

      const plan = R.planOcrEscalation(
        { language: bcp47, imageCount: 2, charCount: 0 },
        { availableLocalTesseractLangs: EXPECTED_CONTAINER_LANGS, allowExternalVision: false }
      );
      expect(plan.status).toBe('READY_LOCAL_OCR');
      expect(plan.route).toBe('LOCAL_TESSERACT_OCR');
      expect(plan.tesseractLang).toBe(tess);
      expect(plan.externalEgressAllowed).toBe(false);
    }

    // so, ach, ln, rw remain honestly NO_UPSTREAM_TESSERACT_PACK
    for (const tag of ['so', 'ach', 'ln', 'rw']) {
      expect(R.resolveTesseractLang(tag).status).toBe('NO_UPSTREAM_TESSERACT_PACK');
      expect(R.resolveTesseractLang(tag).containerPackInstalled).toBe(false);
    }
  });

  it('detects reversed Arabic RTL PDF glyph order (PPS #532 pattern) without false-positiving clean Arabic', () => {
    // Verbatim sample extracted by pdfplumber from PPS #532 (reversed RTL visual order)
    const reversedAr = 'ءيش يأ فلكي له؟ ديزملا ملعتت نيأ ةكراشملا دادعإب مق ةيلئاعلا ةباقرلا تاودأ ةيوبلأا فتاهلا عم ًاناجم :لا';
    const check = R.detectNonLatinGlyphCorruption(reversedAr, 'Arab');
    expect(check.issue).toBe('REVERSED_RTL_GLYPH_ORDER');
    expect(check.evidence.taMarbutaStart).toBeGreaterThanOrEqual(1);

    const page = R.classifyPdfPageSignals({ text: reversedAr, scriptHint: 'Arab' });
    expect(page.classification).toBe('BROKEN_CMAP_CID');
    expect(page.glyphOrderIssue).toBe('REVERSED_RTL_GLYPH_ORDER');
    expect(page.needsOcr).toBe(true);
    expect(page.recommendedExtractor).toBe('ocr_escalation');

    const localPlan = R.planOcrEscalation(
      { docId: '532_ar', language: 'ar', pages: [page] },
      { availableLocalTesseractLangs: ['eng'] }
    );
    expect(localPlan.status).toBe('OCR_PENDING_MISSING_LANG_PACK');
    expect(localPlan.glyphOrderIssue).toBe('REVERSED_RTL_GLYPH_ORDER');
    expect(localPlan.postOcrRequirements).toContain('discard_corrupted_pdf_text_layer');
    expect(localPlan.postOcrRequirements).toContain('rtl_bidi_verification');
    expect(localPlan.externalEgressAllowed).toBe(false);

    // Clean logical Arabic MUST NOT false-positive
    const cleanAr = 'هل يكلف أي شيء؟ المشاركة العائلية تساعد الأسر على إعداد أدوات الرقابة الأبوية مجاناً مع الهاتف.';
    expect(R.detectNonLatinGlyphCorruption(cleanAr, 'Arab').issue).toBeNull();
    expect(R.classifyPdfPageSignals({ text: cleanAr, scriptHint: 'Arab' }).classification).toBe('BORN_DIGITAL_CLEAN');
  });

  it('detects corrupted legacy Khmer PDF glyph order (PPS #535 pattern) without false-positiving clean Khmer', () => {
    // Verbatim sample extracted by pdfplumber from PPS #535 (coeng + vowel & space before dependent vowel)
    const corruptKm = 'កម្មវិធីនៃការបង្ាាំងនានា វាដាំណ ើរការដូចណម្េច ណរៀៃបន្ៃែម្ណ ាទីណា';
    const check = R.detectNonLatinGlyphCorruption(corruptKm, 'Khmr');
    expect(check.issue).toBe('CORRUPTED_KHMER_GLYPHS');
    expect(check.evidence.spaceBeforeDependent).toBeGreaterThanOrEqual(1);
    expect(check.evidence.coengBeforeVowel).toBeGreaterThanOrEqual(1);

    const page = R.classifyPdfPageSignals({ text: corruptKm, scriptHint: 'Khmr' });
    expect(page.classification).toBe('BROKEN_CMAP_CID');
    expect(page.glyphOrderIssue).toBe('CORRUPTED_KHMER_GLYPHS');
    expect(page.needsOcr).toBe(true);

    const plan = R.planOcrEscalation(
      { docId: '535_km', language: 'km', pages: [page] },
      { availableLocalTesseractLangs: EXPECTED_CONTAINER_LANGS }
    );
    expect(plan.status).toBe('READY_LOCAL_OCR');
    expect(plan.tesseractLang).toBe('khm');
    expect(plan.postOcrRequirements).toContain('discard_corrupted_pdf_text_layer');
    expect(plan.postOcrRequirements).toContain('native_khmer_verification');
    expect(plan.externalEgressAllowed).toBe(false);

    // Clean logical Khmer MUST NOT false-positive
    const cleanKm = 'សាលារៀនសាធារណៈផតលែន ផ្តល់ព័ត៌មានសម្រាប់ក្រុមគ្រួសារ។';
    expect(R.detectNonLatinGlyphCorruption(cleanKm, 'Khmr').issue).toBeNull();
    expect(R.classifyPdfPageSignals({ text: cleanKm, scriptHint: 'Khmr' }).classification).toBe('BORN_DIGITAL_CLEAN');
  });

  it('enforces opt-in zero-retention vision-OCR strictly for public non-FERPA docs', () => {
    // Fail-closed default (optInZeroRetentionVision omitted / false)
    const closed = R.planOcrEscalation(
      { language: 'so', imageCount: 2, charCount: 0 },
      { availableLocalTesseractLangs: EXPECTED_CONTAINER_LANGS }
    );
    expect(closed.optInZeroRetentionVision).toBe(false);
    expect(closed.externalEgressAllowed).toBe(false);
    expect(closed.zeroRetentionRequired).toBe(false);
    expect(closed.failClosed).toBe(true);

    // Public non-FERPA doc with explicit opt-in -> ZERO_RETENTION_VISION_OCR
    const optInPublic = R.planOcrEscalation(
      { docId: 'public_so_flyer', language: 'so', imageCount: 2, charCount: 0 },
      {
        availableLocalTesseractLangs: EXPECTED_CONTAINER_LANGS,
        optInZeroRetentionVision: true,
        containsStudentRecords: false,
      }
    );
    expect(optInPublic.status).toBe('ZERO_RETENTION_VISION_ELIGIBLE');
    expect(optInPublic.route).toBe('ZERO_RETENTION_VISION_OCR');
    expect(optInPublic.zeroRetentionRequired).toBe(true);
    expect(optInPublic.externalEgressAllowed).toBe(true);
    expect(optInPublic.requiresNativeLanguageReview).toBe(true);
    expect(optInPublic.complianceClaim).toBe(false);

    // FERPA hard-block overrides BOTH optInZeroRetentionVision AND allowExternalVision (opts AND doc level!)
    for (const [docFlags, optFlags] of [
      [{}, { optInZeroRetentionVision: true, allowExternalVision: true, containsStudentRecords: true }],
      [{ containsStudentRecords: true }, { optInZeroRetentionVision: true, allowExternalVision: true, containsStudentRecords: false }],
    ]) {
      const blocked = R.planOcrEscalation(
        { language: 'so', imageCount: 2, charCount: 0, ...docFlags },
        { availableLocalTesseractLangs: EXPECTED_CONTAINER_LANGS, ...optFlags }
      );
      expect(blocked.externalEgressAllowed).toBe(false);
      expect(blocked.studentRecordHardBlock).toBe(true);
      expect(blocked.visionBlockedReason).toBe('STUDENT_RECORDS_HARD_BLOCK');
      expect(blocked.status).toBe('OCR_PENDING_MISSING_LANG_PACK');
      expect(blocked.zeroRetentionRequired).toBe(false);
      expect(blocked.failClosed).toBe(true);
    }

    // Even when opted into zero-retention vision, if a local Tesseract pack IS installed, stay local offline!
    const preferLocal = R.planOcrEscalation(
      { language: 'fa', imageCount: 1, charCount: 0 },
      { availableLocalTesseractLangs: EXPECTED_CONTAINER_LANGS, optInZeroRetentionVision: true, containsStudentRecords: false }
    );
    expect(preferLocal.route).toBe('LOCAL_TESSERACT_OCR');
    expect(preferLocal.externalEgressAllowed).toBe(false);
    expect(preferLocal.zeroRetentionRequired).toBe(false);
  });
});
