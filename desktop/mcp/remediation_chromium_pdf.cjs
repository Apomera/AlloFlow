'use strict';

/**
 * In-process Chromium tagged-PDF renderer and PDF/UA finalizer for the MCP driver.
 * Delegates all shared HTML sanitization, MathML /AF instrumentation, CMap repair,
 * and PDF/UA-1 & PDF/UA-2 incremental-update finalization to remediation_pdf_core.cjs.
 */

const crypto = require('crypto');
const Core = require('./remediation_pdf_core.cjs');
const AcroFormOverlay = require('./remediation_acroform_overlay.cjs');

async function renderHtmlToTaggedPdf(browser, html, opts) {
  const o = opts || {};
  if (!browser || typeof browser.newContext !== 'function') {
    throw new Error('Chromium browser instance is unavailable.');
  }
  const signal = o.signal || null;
  if (signal && signal.aborted) {
    throw signal.reason || new Error('Chromium tagged PDF render cancelled.');
  }
  const prepared = Core.prepareHtmlForChromiumPdf(html, {
    title: o.title,
    lang: o.lang,
    layoutPreset: o.layoutPreset,
    sourcePageMeta: o.sourcePageMeta,
  });
  const attachMathMlAf = o.attachMathMlAf !== false;
  const mathInstrumented = attachMathMlAf
    ? Core.instrumentMathMlForChromiumPdf(prepared.html)
    : { html: prepared.html, fragments: [], rejectedErrorMathCount: 0 };
  const rawPdfUa = o.pdfuaId !== undefined ? o.pdfuaId : o.pdfuaPart;
  const pdfuaPart = (rawPdfUa === null || rawPdfUa === 'none' || rawPdfUa === false)
    ? null
    : (rawPdfUa === 2 || rawPdfUa === '2' || rawPdfUa === 'ua2'
      ? 2
      : (rawPdfUa === 'auto' ? 'auto' : 1));
  const htmlBytes = Buffer.byteLength(String(html || ''), 'utf8');
  const envTimeout = Number(process.env.ALLOFLOW_MCP_CHROMIUM_PDF_TIMEOUT_MS);
  const defaultTimeout = Math.min(300000, Math.max(60000, 30000 + Math.ceil(htmlBytes / (256 * 1024)) * 15000));
  const hasExplicitTimeout = o.timeoutMs !== undefined && o.timeoutMs !== null && o.timeoutMs !== '' && Number.isFinite(Number(o.timeoutMs));
  const timeout = hasExplicitTimeout
    ? Math.max(5000, Number(o.timeoutMs))
    : (Number.isFinite(envTimeout) && envTimeout >= 5000 ? Math.min(300000, envTimeout) : defaultTimeout);

  const wantsInteractiveForms = o.interactiveForms !== false && AcroFormOverlay.hasInteractiveFormControls(mathInstrumented.html);
  const scriptProbe = wantsInteractiveForms
    ? Core.detectNonLatinOrShapingScript(mathInstrumented.html, prepared.lang)
    : null;
  const acroDeps = wantsInteractiveForms
    ? AcroFormOverlay.resolveAcroFormDependencies({
      fontBytes: o.acroFormFontBytes,
      fontPath: o.acroFormFontPath,
      assetsRoot: o.assetsRoot,
      preferBroadUnicodeFont: Boolean(scriptProbe && (scriptProbe.isRtl || scriptProbe.nonWinAnsiCount > 0)),
    })
    : null;
  const acroNonce = acroDeps ? crypto.randomBytes(6).toString('hex') : null;
  let acroInstrumentation = {
    fields: [],
    skippedCount: 0,
    truncated: false,
    sourceWidgetCount: 0,
    preservedWidgetCount: 0,
    truncatedWidgetsCount: 0,
    truncationDisclosure: '',
  };
  let context;
  let blockedNetworkRequests = 0;
  let rawPdf;
  let onAbort = null;
  let abortReject = null;
  const abortPromise = signal
    ? new Promise((_res, rej) => {
      abortReject = rej;
      onAbort = () => {
        if (context) {
          try { context.close().catch(() => {}); } catch (_) {}
        }
        rej(signal.reason || new Error('Chromium tagged PDF render cancelled.'));
      };
      signal.addEventListener('abort', onAbort, { once: true });
    })
    : null;
  if (abortPromise) abortPromise.catch(() => {});

  const raceBounded = (workPromise, label) => {
    Promise.resolve(workPromise).catch(() => {});
    let timer = null;
    const timeoutPromise = new Promise((_res, rej) => {
      timer = setTimeout(() => {
        if (context) {
          try { context.close().catch(() => {}); } catch (_) {}
        }
        rej(new Error(`Chromium tagged PDF ${label} timed out after ${timeout}ms.`));
      }, timeout);
      if (timer.unref) timer.unref();
    });
    const racers = abortPromise ? [workPromise, timeoutPromise, abortPromise] : [workPromise, timeoutPromise];
    return Promise.race(racers).finally(() => {
      if (timer) clearTimeout(timer);
    });
  };

  let renderSettled = false;
  try {
    const contextPromise = browser.newContext({
      javaScriptEnabled: false,
      offline: true,
      serviceWorkers: 'block',
    }).then((ctx) => {
      if (renderSettled) {
        try { ctx.close().catch(() => {}); } catch (_) {}
      }
      return ctx;
    });
    context = await raceBounded(contextPromise, 'context creation');
    await raceBounded(context.route('**/*', async (route) => {
      const request = route.request();
      const url = request.url();
      if (url === 'about:blank' || (url.startsWith('data:') && request.resourceType() !== 'document')) {
        await route.continue();
      } else {
        blockedNetworkRequests += 1;
        await route.abort('blockedbyclient');
      }
    }), 'route setup');
    const page = await raceBounded(context.newPage(), 'page creation');
    await raceBounded(page.setContent(mathInstrumented.html, { waitUntil: 'load', timeout }), 'setContent');
    await raceBounded(page.emulateMedia({ media: 'print', colorScheme: 'light', reducedMotion: 'reduce' }), 'emulateMedia');
    // Filter before either printing or building the interactive widget layer.
    // An ARIA-hidden value can otherwise survive as an editable PDF field.
    const excludedFields = /<(?:input|textarea|select)\b/i.test(mathInstrumented.html)
      ? await raceBounded(require('./remediation_node_exporters.cjs').preparePrintableFields(page, Boolean(acroDeps && acroNonce)), 'form privacy')
      : 0;
    if (acroDeps && acroNonce) {
      acroInstrumentation = await raceBounded(
        AcroFormOverlay.instrumentFormControlsInPage(page, acroNonce, { maxWidgets: o.maxAcroFormWidgets }),
        'acroform instrumentation',
      );
    }
    acroInstrumentation.skippedCount = (acroInstrumentation.skippedCount || 0) + excludedFields;
    rawPdf = await raceBounded(
      page.pdf({
        format: 'Letter',
        printBackground: true,
        preferCSSPageSize: true,
        tagged: true,
        outline: true,
      }),
      'page.pdf',
    );
  } finally {
    renderSettled = true;
    if (signal && onAbort) {
      try { signal.removeEventListener('abort', onAbort); } catch (_) {}
    }
    void abortReject;
    if (context) {
      try { await context.close(); } catch (_) {}
    }
  }

  let markers = Core.structuralMarkersFromBuffer(rawPdf);
  if (!markers.structTreeRoot || !markers.markInfo || !markers.marked) {
    throw new Error('Chromium returned PDF bytes without the required tagged-PDF structural markers.');
  }

  const instSourceCount = Number.isFinite(acroInstrumentation.sourceWidgetCount)
    ? acroInstrumentation.sourceWidgetCount
    : (Array.isArray(acroInstrumentation.fields) ? acroInstrumentation.fields.length : 0);
  const instPreservedCount = Number.isFinite(acroInstrumentation.preservedWidgetCount)
    ? acroInstrumentation.preservedWidgetCount
    : (Array.isArray(acroInstrumentation.fields) ? acroInstrumentation.fields.length : 0);
  const instTruncatedCount = Number.isFinite(acroInstrumentation.truncatedWidgetsCount)
    ? acroInstrumentation.truncatedWidgetsCount
    : Math.max(0, instSourceCount - instPreservedCount);
  let acroFormOverlay = {
    enabled: Boolean(acroDeps),
    widgetCount: 0,
    radioGroupCount: 0,
    skippedCount: acroInstrumentation.skippedCount || 0,
    truncated: Boolean(acroInstrumentation.truncated),
    sourceWidgetCount: instSourceCount,
    preservedWidgetCount: instPreservedCount,
    truncatedWidgetsCount: instTruncatedCount,
    truncationDisclosure: typeof acroInstrumentation.truncationDisclosure === 'string'
      ? acroInstrumentation.truncationDisclosure
      : '',
    duplicateSentinelsRemoved: 0,
  };
  let preFinalizePdf = rawPdf;
  if (acroDeps && acroNonce && Array.isArray(acroInstrumentation.fields) && acroInstrumentation.fields.length) {
    const overlaid = await AcroFormOverlay.overlayAcroFormWidgets(
      rawPdf,
      acroInstrumentation.fields,
      acroNonce,
      acroDeps,
    );
    preFinalizePdf = overlaid.bytes;
    const finalTruncatedCount = Math.max(0, instSourceCount - overlaid.widgetCount);
    const isNowTruncated = Boolean(acroFormOverlay.truncated || finalTruncatedCount > 0);
    const finalDisclosure = acroFormOverlay.truncationDisclosure
      || (finalTruncatedCount > 0
        ? `Preserved ${overlaid.widgetCount} of ${instSourceCount} interactive form controls inside the PDF (${finalTruncatedCount} could not be mapped to PDF widgets — all ${instSourceCount} remain in the accessible HTML5 companion).`
        : '');
    acroFormOverlay = Object.assign(acroFormOverlay, {
      widgetCount: overlaid.widgetCount,
      radioGroupCount: overlaid.radioGroupCount,
      preservedWidgetCount: overlaid.widgetCount,
      truncated: isNowTruncated,
      truncatedWidgetsCount: finalTruncatedCount,
      truncationDisclosure: finalDisclosure,
      duplicateSentinelsRemoved: overlaid.duplicateSentinelsRemoved || 0,
      unencodableAppearanceFields: overlaid.unencodableAppearanceFields || 0,
    });
  }

  const finalized = Core.finalizeTaggedPdfBytes(preFinalizePdf, {
    title: prepared.title,
    lang: prepared.lang,
    subject: typeof o.subject === 'string' ? o.subject : '',
    pdfuaPart,
    direction: o.direction || (Core.isRtlLanguage(prepared.lang) ? 'rtl' : undefined),
    withholdPdfuaId: o.withholdPdfuaId,
    claimPdfuaId: o.claimPdfuaId,
    anchorTexts: prepared.anchorTexts,
    mathMlFragments: mathInstrumented.fragments,
    mathSentinelPrefix: mathInstrumented.sentinelPrefix,
    rejectedErrorMathCount: mathInstrumented.rejectedErrorMathCount || 0,
    skippedTrivialMathCount: mathInstrumented.skippedTrivialMathCount || 0,
    attachMathMlAf,
    ...(Array.isArray(o.wtpdfDeclarations) && o.wtpdfDeclarations.length ? { wtpdfDeclarations: o.wtpdfDeclarations } : {}),
  });
  markers = Core.structuralMarkersFromBuffer(finalized.bytes);

  return {
    bytes: finalized.bytes,
    b64: finalized.bytes.toString('base64'),
    title: prepared.title,
    lang: prepared.lang,
    layoutPreset: prepared.layoutPresetApplied || 'document',
    slideDeckDetection: prepared.slideDeckDetection || null,
    structuralMarkers: markers,
    pdfUaFinalization: Object.assign({}, finalized.summary, { acroFormOverlay }),
    acroFormOverlay,
    blockedNetworkRequests,
    networkPolicy: 'deny',
  };
}

module.exports = Object.assign({}, Core, {
  renderHtmlToTaggedPdf,
  hasInteractiveFormControls: AcroFormOverlay.hasInteractiveFormControls,
  MAX_ACROFORM_WIDGETS: AcroFormOverlay.MAX_ACROFORM_WIDGETS,
});
