import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { createRequire } from 'node:module';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const PDFLib = require('../desktop/mcp/vendor/pdf-lib.min.js');
const PdfValidator = require('../view_pdf_validator_module.js');
const Driver = require('../desktop/mcp/remediation_headless_driver.cjs');

describe('Wave R10: Policy/Evidence parity, byte-level PDF/UA validator, and non-Gemini transports', () => {
  it('excludes unexecuted/unavailable engine counts from knownFindingCount, honors evidence wrapper in VerificationPolicy fallback, and formats WCAG 2.2 reasons', () => {
    loadAlloModule('accessibility_evidence_module.js');
    loadAlloModule('verification_policy_module.js');
    const AE = window.AlloModules.AccessibilityEvidence;
    const VP = window.AlloModules.VerificationPolicy;

    const staleUnavailableInput = {
      evidence: {
        ai: { executed: false, score: 88, issues: [{ issue: 'Stale AI finding', requiresManualReview: true }], issueCount: 3 },
        axe: { executed: false, score: 92, totalViolations: 5, totalIncomplete: 2 },
        equalAccess: { executed: false, score: 95, failViolations: 4, potentialViolations: 1, manualViolations: 1 },
      },
    };
    const ev = AE.deriveVerificationState(staleUnavailableInput);
    expect(ev.verificationState).toBe('unavailable');
    expect(ev.outcomeState).toBe('unknown');
    expect(ev.knownFindingCount).toBe(0);
    expect(ev.reviewCount).toBe(0);
    expect(ev.scoreEvidence).toEqual({ ai: null, axe: null, equalAccess: null });
    expect(ev.reasons).toEqual(expect.arrayContaining(['ai-unavailable', 'axe-unavailable', 'equal-access-unavailable']));
    expect(ev.reasons.some((r) => /confirmed|manual-review/.test(r))).toBe(false);

    // Offline fallback parity in VerificationPolicy when AccessibilityEvidence is absent
    const savedAE = window.AlloModules.AccessibilityEvidence;
    try {
      window.AlloModules.AccessibilityEvidence = null;
      const fallback = VP.deriveVerificationState(staleUnavailableInput);
      expect(fallback.verificationState).toBe('unavailable');
      expect(fallback.outcomeState).toBe('unknown');
      expect(fallback.knownFindingCount).toBe(0);
      expect(fallback.reviewCount).toBe(0);

      const withAiReview = VP.deriveVerificationState({
        evidence: {
          ai: { score: 98, issueCount: 0, reviewCount: 2 },
          axe: { score: 100, totalViolations: 0, totalIncomplete: 0 },
          equalAccess: { score: 100, failViolations: 0, potentialViolations: 0, manualViolations: 0 },
        },
      });
      expect(withAiReview.verificationCoverage.ai).toBe('complete-with-review');
      expect(withAiReview.reviewCount).toBe(2);
      expect(withAiReview.reasons).toContain('ai-manual-review:2');
    } finally {
      window.AlloModules.AccessibilityEvidence = savedAE;
    }

    // WCAG 2.2 layout failure sets testedScopeComplete=false while keeping layout-caution contract
    const layoutFail = AE.deriveVerificationState({
      ai: { score: 100, issues: [] },
      axe: {
        score: 100,
        totalViolations: 0,
        totalIncomplete: 0,
        wcag22LayoutChecks: {
          skipped: false,
          reflow320: { passed: false, overflowPx: 64 },
          textSpacing: { passed: true, clippedCount: 0 },
          targetSize: { passed: true, undersizedCount: 0 },
        },
      },
      equalAccess: { score: 100, failViolations: 0, potentialViolations: 0, manualViolations: 0 },
    });
    expect(layoutFail.testedScopeComplete).toBe(false);
    expect(layoutFail.outcomeState).toBe('pass-with-layout-caution');
    expect(layoutFail.fullyVerifiedSuccess).toBe(false);

    expect(VP.formatVerificationReason('wcag22-reflow-320px-overflow')).toContain('320px');
    expect(VP.formatVerificationReason('wcag22-text-spacing-clipping')).toContain('1.4.12');
    expect(VP.formatVerificationReason('wcag22-target-size-undersized')).toContain('24');
  });

  it('produces non-empty Unicode findingKeys and prioritizes totalViolations over violationRules in provenance', () => {
    loadAlloModule('accessibility_evidence_module.js');
    const AE = window.AlloModules.AccessibilityEvidence;

    const cjkKey = AE.findingKey({ issue: '表にキャプションがありません', wcag: '1.3.1' });
    const arKey = AE.findingKey({ issue: 'التباين غير كافٍ في العنوان', wcag: '1.4.3' });
    const ruleIdFallback = AE.findingKey({ id: 'image-alt', description: 'Image needs alt' });
    expect(cjkKey).toMatch(/^1\.3\.1\|(?:tokens|hash):/);
    expect(arKey).toMatch(/^1\.4\.3\|(?:tokens|hash):/);
    expect(ruleIdFallback).toBe('family:missing-alt');

    const prov = AE.createEvidenceProvenance({
      profile: 'document-remediation',
      evidence: {
        ai: { score: 95, totalIssues: 2 },
        axe: { score: 85, totalViolations: 7, violationRules: 3 },
      },
    });
    expect(prov.lanes.ai.findingCount).toBe(2);
    expect(prov.lanes.axe.findingCount).toBe(7);
  });

  it('validates PDF/UA-2 (UTF-16 XMP, attributed tags, direct outline /SD, dual /Dest+/SD, Lbl in Note, Form leaf, Figure ActualText, pdfuaid:rev=2024)', async () => {
    const { PDFDocument, PDFName, PDFArray, PDFDict, PDFString, PDFBool, PDFNumber, PDFRawStream } = PDFLib;
    const doc = await PDFDocument.create();
    const ctx = doc.context;
    const page = doc.addPage([612, 792]);

    const pdf2NsRef = ctx.register(ctx.obj({ Type: PDFName.of('Namespace'), NS: PDFString.of('http://iso.org/pdf2/ssn') }));
    const h1Ref = ctx.register(ctx.obj({
      Type: PDFName.of('StructElem'), S: PDFName.of('H1'), Pg: page.ref, K: PDFNumber.of(0),
    }));
    const figRef = ctx.register(ctx.obj({
      Type: PDFName.of('StructElem'), S: PDFName.of('Figure'), Pg: page.ref, K: PDFNumber.of(1), ActualText: PDFString.of('Logo mark'),
    }));
    const noteLblRef = ctx.register(ctx.obj({
      Type: PDFName.of('StructElem'), S: PDFName.of('Lbl'), Pg: page.ref, K: PDFNumber.of(2),
    }));
    const noteRef = ctx.register(ctx.obj({
      Type: PDFName.of('StructElem'), S: PDFName.of('Note'), K: PDFArray.withContext(ctx),
    }));
    ctx.lookup(noteRef).get(PDFName.of('K')).push(noteLblRef);

    // Empty /MCR dict without MCID must NOT count as linked content on a Form leaf
    const badMcr = ctx.obj({ Type: PDFName.of('MCR') });
    const orphanFormRef = ctx.register(ctx.obj({
      Type: PDFName.of('StructElem'), S: PDFName.of('Form'), K: badMcr,
    }));

    const docK = PDFArray.withContext(ctx);
    docK.push(h1Ref);
    docK.push(figRef);
    docK.push(noteRef);
    const docElemRef = ctx.register(ctx.obj({
      Type: PDFName.of('StructElem'), S: PDFName.of('Document'), NS: pdf2NsRef, K: docK,
    }));
    const nsArr = PDFArray.withContext(ctx);
    nsArr.push(pdf2NsRef);
    const stRootRef = ctx.register(ctx.obj({
      Type: PDFName.of('StructTreeRoot'),
      Namespaces: nsArr,
      K: docElemRef,
      ParentTree: ctx.register(ctx.obj({ Nums: PDFArray.withContext(ctx) })),
    }));
    doc.catalog.set(PDFName.of('StructTreeRoot'), stRootRef);
    doc.catalog.set(PDFName.of('Lang'), PDFString.of('en'));
    doc.catalog.set(PDFName.of('ViewerPreferences'), ctx.obj({ DisplayDocTitle: PDFBool.True }));
    doc.catalog.set(PDFName.of('Version'), PDFName.of('2.0'));

    // Outline with direct /SD array (PDF 2.0) AND legacy /Dest fallback
    const sdArr = PDFArray.withContext(ctx);
    sdArr.push(h1Ref);
    sdArr.push(PDFName.of('Fit'));
    const destArr = PDFArray.withContext(ctx);
    destArr.push(page.ref);
    destArr.push(PDFName.of('Fit'));
    const outlineItemRef = ctx.register(ctx.obj({
      Title: PDFString.of('Chapter 1'),
      SD: sdArr,
      Dest: destArr,
    }));
    doc.catalog.set(PDFName.of('Outlines'), ctx.register(ctx.obj({
      Type: PDFName.of('Outlines'), First: outlineItemRef, Last: outlineItemRef, Count: PDFNumber.of(1),
    })));

    // UTF-16LE BOM XMP packet with XML attributes on pdfuaid tags (no /Info /Title and no /MarkInfo /Marked!)
    const xmp = [
      '<?xpacket begin="\uFEFF" id="W5M0MpCehiHzreSzNTczkc9d"?>',
      '<x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">',
      '<rdf:Description xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:pdfuaid="http://www.aiim.org/pdfua/ns/id/">',
      '<dc:title><rdf:Alt><rdf:li xml:lang="x-default">UTF-16 PDF/UA-2 Title</rdf:li></rdf:Alt></dc:title>',
      '<pdfuaid:part rdf:datatype="http://www.w3.org/2001/XMLSchema#integer">2</pdfuaid:part>',
      '<pdfuaid:rev xml:lang="x-default">2024</pdfuaid:rev>',
      '</rdf:Description></rdf:RDF></x:xmpmeta><?xpacket end="w"?>',
    ].join('');
    const utf16LeBytes = Buffer.concat([Buffer.from([0xFF, 0xFE]), Buffer.from(xmp, 'utf16le')]);
    const metaDict = PDFDict.fromMapWithContext(new Map([
      [PDFName.of('Type'), PDFName.of('Metadata')],
      [PDFName.of('Subtype'), PDFName.of('XML')],
    ]), ctx);
    doc.catalog.set(PDFName.of('Metadata'), ctx.register(PDFRawStream.of(metaDict, new Uint8Array(utf16LeBytes))));

    const passReport = await PdfValidator.validateExportedPdfBytes(await doc.save(), { pdfLib: PDFLib });
    const passByRule = Object.fromEntries(passReport.checks.map((c) => [c.rule, c.status]));
    expect(passReport.summary.overall).toBe('PASS');
    expect(passReport.uaClaim.pdfuaPart).toBe(2);
    expect(passReport.uaClaim.pdfuaRev).toBe('2024');
    expect(passByRule['MarkInfo /Marked true']).toBe('pass');
    expect(passByRule['Document title set in metadata (/Info /Title)']).toBe('pass');
    expect(passByRule['Every Figure has /Alt']).toBe('pass');
    expect(passByRule['Table/list containment (TH/TD in TR, TR in Table, LI in L, Lbl/LBody in LI)']).toBe('pass');
    expect(passByRule['PDF/UA-2 structure destinations /SD on outlines & internal links (ISO 14289-2 8.8)']).toBe('pass');
    expect(passByRule['PDF/UA-2 revision is 2024 (pdfuaid:rev)']).toBe('pass');

    // Now attach orphanFormRef (with empty /MCR missing /MCID) and remove pdfuaid:rev -> both must FAIL
    docK.push(orphanFormRef);
    const badXmp = xmp.replace(/<pdfuaid:rev[^>]*>2024<\/pdfuaid:rev>/, '');
    const badMetaDict = PDFDict.fromMapWithContext(new Map([
      [PDFName.of('Type'), PDFName.of('Metadata')],
      [PDFName.of('Subtype'), PDFName.of('XML')],
      [PDFName.of('Filter'), PDFName.of('FlateDecode')],
    ]), ctx);
    doc.catalog.set(PDFName.of('Metadata'), ctx.register(PDFRawStream.of(badMetaDict, new Uint8Array(zlib.deflateSync(Buffer.from(badXmp, 'utf8'))))));

    const failReport = await PdfValidator.validateExportedPdfBytes(await doc.save(), { pdfLib: PDFLib });
    const failByRule = Object.fromEntries(failReport.checks.map((c) => [c.rule, c.status]));
    expect(failByRule['No orphaned semantic leaves']).toBe('fail');
    expect(failByRule['PDF/UA-2 revision is 2024 (pdfuaid:rev)']).toBe('fail');
  });

  it('rejects non-Claude inline PDF, clamps maxTokens, validates baseUrl, handles gate abort, and classifies billing exhaustion', async () => {
    expect(() => Driver.createProviderTransport({
      backend: 'openai',
      model: 'gpt-4o',
      key: 'test-key',
      baseUrl: 'javascript:alert(1)',
    })).toThrow(/Invalid AI provider baseUrl/);

    let capturedBody = null;
    const mockFetch = async (_url, init) => {
      capturedBody = JSON.parse(String(init.body || '{}'));
      const payload = { choices: [{ message: { content: '{"ok":true}' } }] };
      return {
        ok: true,
        status: 200,
        headers: { get: () => null },
        json: async () => payload,
        text: async () => JSON.stringify(payload),
      };
    };

    const transport = Driver.createProviderTransport({
      backend: 'openai',
      model: 'gpt-4o',
      key: 'test-key',
      baseUrl: 'http://127.0.0.1:18080/v1',
    }, { fetch: mockFetch });

    // Inline PDF rejected cleanly on non-Claude backend
    const pdfRes = await transport.call({
      kind: 'vision',
      prompt: 'Audit this PDF',
      parts: [{ inlineData: { mimeType: 'application/pdf', data: 'JVBERi0xLjQ=' } }],
    });
    expect(pdfRes.ok).toBe(false);
    expect(pdfRes.error.code).toBe('unsupported_modality');

    // jsonMode + temperature + clamped maxTokens forwarded on text calls
    const txtRes = await transport.call({
      kind: 'text',
      prompt: 'Return JSON',
      generationConfig: { jsonMode: true, temperature: 0.2, maxOutputTokens: 999999 },
    });
    expect(txtRes.ok).toBe(true);
    expect(capturedBody.max_tokens).toBe(65536);
    expect(capturedBody.temperature).toBe(0.2);
    expect(capturedBody.response_format).toEqual({ type: 'json_object' });

    // Clamped maxTokens forwarded on vision calls
    const imgRes = await transport.call({
      kind: 'vision',
      prompt: 'Describe image',
      parts: [{ inlineData: { mimeType: 'image/png', data: 'iVBORw0KGgo=' } }],
      generationConfig: { jsonMode: true, temperature: 0.2, maxOutputTokens: 999999 },
    });
    expect(imgRes.ok).toBe(true);
    expect(capturedBody.max_tokens).toBe(65536);

    // Billing / credit exhaustion classified as non-retryable per-day quota
    const billingTransport = Driver.createProviderTransport({
      backend: 'openai',
      model: 'gpt-4o',
      key: 'test-key',
      baseUrl: 'http://127.0.0.1:18080/v1',
    }, {
      fetch: async () => ({
        ok: false,
        status: 400,
        headers: { get: () => null },
        text: async () => JSON.stringify({ error: { message: 'Your credit balance is too low to access the Anthropic API.' } }),
      }),
    });
    const billingRes = await billingTransport.call({ kind: 'text', prompt: 'hi' });
    expect(billingRes.ok).toBe(false);
    expect(billingRes.error.code).toBe('model_quota_exhausted');
    expect(billingRes.error.classification.perDay).toBe(true);

    // Aborted while queued behind transport gate resolves to abortEnvelope instead of throwing
    const state = {
      gate: new Promise(() => {}),
      throttled: false,
      retryBudgetRemaining: 2,
    };
    const ac = new AbortController();
    const pending = transport.call({ kind: 'text', prompt: 'queued', transportState: state, signal: ac.signal });
    ac.abort(new Error('cancelled'));
    const abortRes = await pending;
    expect(abortRes.ok).toBe(false);
    expect(abortRes.error.code).toBe('request_aborted');
  });
});
