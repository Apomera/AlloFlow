'use strict';

/**
 * In-process Chromium tagged-PDF renderer and PDF/UA finalizer for the MCP driver.
 * Delegates all shared HTML sanitization, MathML /AF instrumentation, CMap repair,
 * and PDF/UA-1 & PDF/UA-2 incremental-update finalization to remediation_pdf_core.cjs.
 */

const Core = require('./remediation_pdf_core.cjs');

async function renderHtmlToTaggedPdf(browser, html, opts) {
  const o = opts || {};
  if (!browser || typeof browser.newContext !== 'function') {
    throw new Error('Chromium browser instance is unavailable.');
  }
  const signal = o.signal || null;
  if (signal && signal.aborted) {
    throw signal.reason || new Error('Chromium tagged PDF render cancelled.');
  }
  const prepared = Core.prepareHtmlForChromiumPdf(html, { title: o.title, lang: o.lang });
  const attachMathMlAf = o.attachMathMlAf !== false;
  const mathInstrumented = attachMathMlAf
    ? Core.instrumentMathMlForChromiumPdf(prepared.html)
    : { html: prepared.html, fragments: [] };
  const rawPdfUa = o.pdfuaId !== undefined ? o.pdfuaId : o.pdfuaPart;
  const pdfuaPart = (rawPdfUa === null || rawPdfUa === 'none' || rawPdfUa === false)
    ? null
    : (rawPdfUa === 2 || rawPdfUa === '2' || rawPdfUa === 'ua2'
      ? 2
      : (rawPdfUa === 'auto' ? 'auto' : 1));
  const timeout = Number.isFinite(Number(o.timeoutMs)) ? Math.max(5000, Number(o.timeoutMs)) : 30000;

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

  const raceBounded = (workPromise, label) => {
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

  const finalized = Core.finalizeTaggedPdfBytes(rawPdf, {
    title: prepared.title,
    subject: typeof o.subject === 'string' ? o.subject : '',
    pdfuaPart,
    direction: o.direction || (Core.isRtlLanguage(prepared.lang) ? 'rtl' : undefined),
    withholdPdfuaId: o.withholdPdfuaId,
    claimPdfuaId: o.claimPdfuaId,
    anchorTexts: prepared.anchorTexts,
    mathMlFragments: mathInstrumented.fragments,
    mathSentinelPrefix: mathInstrumented.sentinelPrefix,
    attachMathMlAf,
  });
  markers = Core.structuralMarkersFromBuffer(finalized.bytes);

  return {
    bytes: finalized.bytes,
    b64: finalized.bytes.toString('base64'),
    title: prepared.title,
    lang: prepared.lang,
    structuralMarkers: markers,
    pdfUaFinalization: finalized.summary,
    blockedNetworkRequests,
    networkPolicy: 'deny',
  };
}

module.exports = Object.assign({}, Core, {
  renderHtmlToTaggedPdf,
});
