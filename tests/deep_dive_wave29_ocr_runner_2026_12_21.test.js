/**
 * Wave 29: Executable Local OCR Runner, Orientation Auto-Rescue, Runtime Probe,
 * and Fail-Closed Zero-Retention Vision Hook tests.
 */
import { describe, it, expect, vi } from 'vitest';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const R = require('../desktop/mcp/ocr_routing_policy.cjs');

describe('Wave 29: ocr_routing_policy.cjs executable runner', () => {
  it('preserves all existing exports and exposes detectTesseractRuntime, planDocumentOcrRoute, and executeOcrRoute', () => {
    for (const fn of [
      'resolveTesseractLang',
      'detectNonLatinGlyphCorruption',
      'classifyPdfPageSignals',
      'planOcrEscalation',
      'planDocumentOcrRoute',
      'detectInstalledTesseractLangs',
      'detectTesseractRuntime',
      'executeOcrRoute',
    ]) {
      expect(typeof R[fn]).toBe('function');
    }
    expect(Array.isArray(R.CONTAINER_TESSERACT_LANGS)).toBe(true);
    expect(R.CONTAINER_TESSERACT_LANGS).toHaveLength(10);
  });

  it('detectTesseractRuntime probes safely and fails gracefully on missing or invalid binary', () => {
    const missing = R.detectTesseractRuntime({
      tesseractBin: 'definitely-not-installed-alloflow-tesseract-xyz',
      timeoutMs: 1500,
    });
    expect(missing.available).toBe(false);
    expect(missing.version).toBeNull();
    expect(missing.langs).toEqual([]);
    expect(typeof missing.error).toBe('string');

    const invalid = R.detectTesseractRuntime({ tesseractBin: 'tesseract\x00evil' });
    expect(invalid.available).toBe(false);
    expect(invalid.error).toBe('INVALID_TESSERACT_BIN');

    // Real read-only probe on current host never throws
    const host = R.detectTesseractRuntime();
    expect(typeof host.available).toBe('boolean');
    expect(Array.isArray(host.langs)).toBe(true);
  });

  it('auto-rescues rotated page orientation (0 deg 26% -> 270 deg 92%) and logs orientation audit', async () => {
    const ocrPageFn = vi.fn(async ({ page, angle }) => {
      if (page === 1) return { text: 'Buildings for Our Future summary page.', conf: 95 };
      // Page 2 is rotated sideways: 0 deg gives 26%, 270 deg upright gives 92%
      if (angle === 0) return { text: 'S1S0J 193roYd TVL0L', conf: 26 };
      if (angle === 90) return { text: 'garbled 90', conf: 31 };
      if (angle === 180) return { text: 'garbled 180', conf: 88 };
      if (angle === 270) return { text: 'Impact of $61M Buildings for Our Future on Tax Rate FY2017 <script>alert(1)</script>', conf: 92 };
      return { text: '', conf: 0 };
    });

    const res = await R.executeOcrRoute({
      docId: '688_test',
      title: 'School Facilities Proposal',
      language: 'en',
      availableLocalTesseractLangs: ['eng'],
      pages: ['p1.png', 'p2.png'],
      ocrPageFn,
    });

    expect(res.ok).toBe(true);
    expect(res.qualityGate).toBe('OCR_DRAFT_NEEDS_PROOFREAD');
    expect(res.qualityGate).not.toBe('APPROVED_FOR_PUBLISH');
    expect(res.meanConf).toBe(93.5);
    expect(res.externalEgressPerformed).toBe(false);
    expect(res.fabricatedText).toBe(false);
    expect(res.complianceClaim).toBe(false);

    // Page 1 accepted initial 0 deg (no retry); Page 2 retried 90/180/270 and picked 270 deg
    expect(res.orientationAudit).toEqual([
      { page: 1, originalAngle: 0, chosenAngle: 0, beforeConf: 95, afterConf: 95, retried: false },
      { page: 2, originalAngle: 0, chosenAngle: 270, beforeConf: 26, afterConf: 92, retried: true },
    ]);
    expect(ocrPageFn).toHaveBeenCalledTimes(5);

    // Accessible draft HTML checks + XSS escaping
    expect(res.html).toContain('<meta name="robots" content="noindex, nofollow">');
    expect(res.html).toContain('<main id="main">');
    expect(res.html).toContain('class="allo-unsigned-banner"');
    expect(res.html).toContain('Per-Page OCR Confidence and Orientation Audit');
    expect(res.html).toContain('270&deg;');
    expect(res.html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
    expect(res.html).not.toContain('<script>alert(1)</script>');
    expect(res.html).not.toMatch(/<td[^>]*>\s*<\/td>/);
  });

  it('keeps low-confidence OCR output strictly in OCR_PENDING without fabricating text', async () => {
    const res = await R.executeOcrRoute({
      docId: 'noisy_map',
      language: 'en',
      availableLocalTesseractLangs: ['eng'],
      pages: ['map.png'],
      ocrPageFn: async ({ angle }) => ({ text: angle === 270 ? 'Pep 30.4%' : 'err', conf: angle === 270 ? 62 : 28 }),
    });
    expect(res.ok).toBe(false);
    expect(res.qualityGate).toBe('OCR_PENDING');
    expect(res.status).toBe('OCR_PENDING_LOW_CONFIDENCE');
    expect(res.orientationAudit[0]).toEqual({
      page: 1, originalAngle: 0, chosenAngle: 270, beforeConf: 28, afterConf: 62, retried: true,
    });
    expect(res.html).toContain('OCR_PENDING');
    expect(res.fabricatedText).toBe(false);
  });

  it('fails closed for student/FERPA/IEP/504 docs without leaving local disk or invoking visionAdapter', async () => {
    const visionAdapter = vi.fn(async () => ({ pages: [{ text: 'LEAK', conf: 99 }] }));
    for (const flag of [
      { containsStudentRecords: true },
      { containsStudentRecord: true },
      { isFerpa: true },
      { containsIep: true },
      { contains504: true },
    ]) {
      const res = await R.executeOcrRoute({
        language: 'so',
        optInZeroRetentionVision: true,
        isPublicNonFerpa: true,
        visionAdapter,
        availableLocalTesseractLangs: R.CONTAINER_TESSERACT_LANGS,
        pages: ['iep.png'],
        ...flag,
      });
      expect(res.ok).toBe(false);
      expect(res.qualityGate).toBe('OCR_PENDING');
      expect(res.route).toBe('HUMAN_TRANSCRIPTION');
      expect(res.reason).toBe('STUDENT_RECORDS_HARD_BLOCK');
      expect(res.externalEgressPerformed).toBe(false);
      expect(res.fabricatedText).toBe(false);
    }
    expect(visionAdapter).not.toHaveBeenCalled();
  });

  it('fails closed for so, ach, ln, rw (NO_UPSTREAM_TESSERACT_PACK) without executing OCR', async () => {
    const ocrPageFn = vi.fn(async () => ({ text: 'SHOULD NOT RUN', conf: 99 }));
    for (const lang of ['so', 'ach', 'ln', 'rw']) {
      const res = await R.executeOcrRoute({
        language: lang,
        availableLocalTesseractLangs: R.CONTAINER_TESSERACT_LANGS,
        pages: ['flyer.png'],
        ocrPageFn,
      });
      expect(res.ok).toBe(false);
      expect(res.qualityGate).toBe('OCR_PENDING');
      expect(res.route).toBe('HUMAN_TRANSCRIPTION');
      expect(res.reason).toBe('NO_UPSTREAM_TESSERACT_PACK');
      expect(res.fabricatedText).toBe(false);
      expect(res.externalEgressPerformed).toBe(false);
    }
    expect(ocrPageFn).not.toHaveBeenCalled();
  });

  it('enforces all 4 opt-in zero-retention vision preconditions and accepts an injected adapter when satisfied', async () => {
    const adapter = vi.fn(async () => ({
      pages: [{ page: 1, text: 'Warqad dadweyne oo rasmi ah.', conf: 91 }],
    }));

    // Missing optInZeroRetentionVision
    const noOptIn = await R.executeOcrRoute({
      language: 'so', isPublicNonFerpa: true, visionAdapter: adapter, pages: ['p1.png'],
    });
    expect(noOptIn.ok).toBe(false);
    expect(noOptIn.qualityGate).toBe('OCR_PENDING');

    // Missing isPublicNonFerpa: true
    const noPublic = await R.executeOcrRoute({
      language: 'so', optInZeroRetentionVision: true, visionAdapter: adapter, pages: ['p1.png'],
    });
    expect(noPublic.ok).toBe(false);
    expect(noPublic.qualityGate).toBe('OCR_PENDING');
    expect(noPublic.reason).toBe('PUBLIC_NON_FERPA_CONFIRMATION_REQUIRED');

    // Missing visionAdapter function
    const noAdapter = await R.executeOcrRoute({
      language: 'so', optInZeroRetentionVision: true, isPublicNonFerpa: true, pages: ['p1.png'],
    });
    expect(noAdapter.ok).toBe(false);
    expect(noAdapter.qualityGate).toBe('OCR_PENDING');
    expect(noAdapter.reason).toBe('VISION_ADAPTER_REQUIRED');
    expect(adapter).not.toHaveBeenCalled();

    // All preconditions met -> invokes adapter once, returns OCR_DRAFT_NEEDS_PROOFREAD (never APPROVED_FOR_PUBLISH)
    const okRes = await R.executeOcrRoute({
      docId: 'public_so',
      title: 'Public Somali Notice',
      language: 'so',
      optInZeroRetentionVision: true,
      isPublicNonFerpa: true,
      containsStudentRecord: false,
      visionAdapter: adapter,
      pages: ['p1.png'],
    });
    expect(adapter).toHaveBeenCalledTimes(1);
    expect(okRes.ok).toBe(true);
    expect(okRes.route).toBe('OPT_IN_ZERO_RETENTION_VISION');
    expect(okRes.qualityGate).toBe('OCR_DRAFT_NEEDS_PROOFREAD');
    expect(okRes.zeroRetentionRequired).toBe(true);
    expect(okRes.externalEgressPerformed).toBe(true);
    expect(okRes.complianceClaim).toBe(false);
    expect(okRes.html).toContain('Public Somali Notice');
    expect(okRes.html).toContain('<meta name="robots" content="noindex, nofollow">');
  });
});
