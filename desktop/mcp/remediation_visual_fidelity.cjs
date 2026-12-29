'use strict';

/**
 * AlloFlow Dual-Output Visual-Fidelity Verification (Wave 42).
 *
 * Pure zero-dependency Node module comparing rendered RGBA page buffers of an
 * original PDF vs. its in-place tagged PDF/UA-2 counterpart ("Keep My Brand Flyer"
 * dual-output mode). Never certifies WCAG or PDF/UA conformance (`advisoryOnly: true`,
 * `complianceClaim: false`).
 */

const C1 = (0.01 * 255) ** 2;
const C2 = (0.03 * 255) ** 2;

function rgbaToRgbAndLuma(buf, width, height) {
  const expected = width * height * 4;
  if (!buf || typeof buf.length !== 'number' || buf.length !== expected) {
    throw new Error(`Invalid RGBA buffer length: expected ${expected}, got ${buf ? buf.length : 'null'}`);
  }
  const n = width * height;
  const luma = new Float64Array(n);
  const rgb = new Float64Array(n * 3);
  for (let i = 0, p = 0, q = 0; i < n; i += 1, p += 4, q += 3) {
    const a = buf[p + 3] / 255;
    // Composite alpha over white paper background
    const r = buf[p] * a + 255 * (1 - a);
    const g = buf[p + 1] * a + 255 * (1 - a);
    const b = buf[p + 2] * a + 255 * (1 - a);
    rgb[q] = r;
    rgb[q + 1] = g;
    rgb[q + 2] = b;
    luma[i] = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }
  return { luma, rgb };
}

function rgbaToLuma(buf, width, height) {
  return rgbaToRgbAndLuma(buf, width, height).luma;
}

function ssimStats(lumaA, lumaB, idxs) {
  const n = idxs.length;
  if (n === 0) return 1;
  let sumA = 0;
  let sumB = 0;
  for (let k = 0; k < n; k += 1) {
    const idx = idxs[k];
    sumA += lumaA[idx];
    sumB += lumaB[idx];
  }
  const muA = sumA / n;
  const muB = sumB / n;
  let varA = 0;
  let varB = 0;
  let cov = 0;
  for (let k = 0; k < n; k += 1) {
    const idx = idxs[k];
    const da = lumaA[idx] - muA;
    const db = lumaB[idx] - muB;
    varA += da * da;
    varB += db * db;
    cov += da * db;
  }
  const denom = n > 1 ? n - 1 : 1;
  varA /= denom;
  varB /= denom;
  cov /= denom;
  const num = (2 * muA * muB + C1) * (2 * cov + C2);
  const den = (muA * muA + muB * muB + C1) * (varA + varB + C2);
  if (den === 0) return 1;
  return Math.max(0, Math.min(1, num / den));
}

function computeRgbaVisualSimilarity(bufA, bufB, width, height, opts = {}) {
  const w = Math.floor(Number(width));
  const h = Math.floor(Number(height));
  if (!Number.isSafeInteger(w) || !Number.isSafeInteger(h) || w < 1 || h < 1) {
    throw new Error('width and height must be positive integers');
  }
  const blockSize = Math.max(2, Math.min(32, Math.floor(Number(opts.blockSize) || 8)));
  const inkThreshold = Number.isFinite(Number(opts.inkThreshold)) ? Number(opts.inkThreshold) : 200;
  const aData = rgbaToRgbAndLuma(bufA, w, h);
  const bData = rgbaToRgbAndLuma(bufB, w, h);
  const lumaA = aData.luma;
  const lumaB = bData.luma;
  const rgbA = aData.rgb;
  const rgbB = bData.rgb;

  let mseSum = 0;
  let sumA = 0;
  let sumB = 0;
  let chromaDiffSum = 0;
  let inkA = 0;
  let inkB = 0;
  const total = w * h;
  for (let i = 0, q = 0; i < total; i += 1, q += 3) {
    const diff = lumaA[i] - lumaB[i];
    mseSum += diff * diff;
    sumA += lumaA[i];
    sumB += lumaB[i];
    if (lumaA[i] < inkThreshold) inkA += 1;
    if (lumaB[i] < inkThreshold) inkB += 1;
    const dr = Math.abs(rgbA[q] - rgbB[q]);
    const dg = Math.abs(rgbA[q + 1] - rgbB[q + 1]);
    const db = Math.abs(rgbA[q + 2] - rgbB[q + 2]);
    chromaDiffSum += (dr + dg + db) / 3;
  }
  const mse = mseSum / total;
  const meanChromaDiff = +(chromaDiffSum / total).toFixed(4);
  const inkCoverageA = +(inkA / total).toFixed(6);
  const inkCoverageB = +(inkB / total).toFixed(6);
  const inkCoverageDelta = +Math.abs(inkCoverageA - inkCoverageB).toFixed(6);
  const psnr = mse === 0 ? 99 : Math.min(99, +(10 * Math.log10((255 * 255) / mse)).toFixed(4));

  // Global SSIM
  const muA = sumA / total;
  const muB = sumB / total;
  let varA = 0;
  let varB = 0;
  let cov = 0;
  for (let i = 0; i < total; i += 1) {
    const da = lumaA[i] - muA;
    const db = lumaB[i] - muB;
    varA += da * da;
    varB += db * db;
    cov += da * db;
  }
  const gDenom = total > 1 ? total - 1 : 1;
  varA /= gDenom;
  varB /= gDenom;
  cov /= gDenom;
  const gNum = (2 * muA * muB + C1) * (2 * cov + C2);
  const gDen = (muA * muA + muB * muB + C1) * (varA + varB + C2);
  const globalSsim = gDen === 0 ? 1 : Math.max(0, Math.min(1, gNum / gDen));

  // Non-overlapping windowed SSIM + per-block chroma delta (Wang-style local fidelity; catches localized overlaps/color swaps)
  let winSum = 0;
  let winCount = 0;
  let minWindowSsim = 1;
  let minWindowRect = { x: 0, y: 0, width: Math.min(blockSize, w), height: Math.min(blockSize, h) };
  let maxBlockChromaDiff = 0;
  const idxs = [];
  for (let y0 = 0; y0 < h; y0 += blockSize) {
    const yEnd = Math.min(h, y0 + blockSize);
    for (let x0 = 0; x0 < w; x0 += blockSize) {
      const xEnd = Math.min(w, x0 + blockSize);
      idxs.length = 0;
      let blkChromaSum = 0;
      for (let y = y0; y < yEnd; y += 1) {
        const row = y * w;
        for (let x = x0; x < xEnd; x += 1) {
          const idx = row + x;
          idxs.push(idx);
          const q = idx * 3;
          blkChromaSum += (Math.abs(rgbA[q] - rgbB[q]) + Math.abs(rgbA[q + 1] - rgbB[q + 1]) + Math.abs(rgbA[q + 2] - rgbB[q + 2])) / 3;
        }
      }
      const s = ssimStats(lumaA, lumaB, idxs);
      const blkChroma = idxs.length > 0 ? blkChromaSum / idxs.length : 0;
      if (blkChroma > maxBlockChromaDiff) maxBlockChromaDiff = blkChroma;
      winSum += s;
      winCount += 1;
      if (s < minWindowSsim) {
        minWindowSsim = s;
        minWindowRect = { x: x0, y: y0, width: xEnd - x0, height: yEnd - y0 };
      }
    }
  }
  const meanWindowSsim = winCount > 0 ? winSum / winCount : globalSsim;

  // Macro-region (up to 64x64) SSIM catches vanished captions/headers/figures masked by mostly-white global averages
  const macroSize = Math.max(blockSize, Math.min(64, Math.max(16, Math.floor(Math.min(w, h) / 4) || blockSize)));
  let minMacroRegionSsim = 1;
  let minMacroRegionRect = { x: 0, y: 0, width: Math.min(macroSize, w), height: Math.min(macroSize, h) };
  for (let y0 = 0; y0 < h; y0 += macroSize) {
    const yEnd = Math.min(h, y0 + macroSize);
    for (let x0 = 0; x0 < w; x0 += macroSize) {
      const xEnd = Math.min(w, x0 + macroSize);
      idxs.length = 0;
      for (let y = y0; y < yEnd; y += 1) {
        const row = y * w;
        for (let x = x0; x < xEnd; x += 1) idxs.push(row + x);
      }
      const ms = ssimStats(lumaA, lumaB, idxs);
      if (ms < minMacroRegionSsim) {
        minMacroRegionSsim = ms;
        minMacroRegionRect = { x: x0, y: y0, width: xEnd - x0, height: yEnd - y0 };
      }
    }
  }

  return {
    width: w,
    height: h,
    mse: +mse.toFixed(6),
    psnr,
    globalSsim: +globalSsim.toFixed(6),
    meanWindowSsim: +meanWindowSsim.toFixed(6),
    minWindowSsim: +minWindowSsim.toFixed(6),
    minWindowRect,
    minMacroRegionSsim: +minMacroRegionSsim.toFixed(6),
    minMacroRegionRect,
    meanChromaDiff,
    maxBlockChromaDiff: +maxBlockChromaDiff.toFixed(4),
    inkCoverageA,
    inkCoverageB,
    inkCoverageDelta,
    ssim: +Math.min(globalSsim, meanWindowSsim).toFixed(6),
  };
}

function detectEdgeClipping(rgba, width, height, opts = {}) {
  const w = Math.floor(Number(width));
  const h = Math.floor(Number(height));
  if (!Number.isSafeInteger(w) || !Number.isSafeInteger(h) || w < 1 || h < 1) {
    throw new Error('width and height must be positive integers');
  }
  const edgePx = Math.max(1, Math.min(16, Math.floor(Number(opts.edgePx) || 2)));
  const inkThreshold = Number.isFinite(Number(opts.inkThreshold)) ? Number(opts.inkThreshold) : 200;
  const minInkRatio = Number.isFinite(Number(opts.minInkRatio)) ? Number(opts.minInkRatio) : 0.02;
  const luma = rgbaToLuma(rgba, w, h);

  const countRegion = (x0, x1, y0, y1) => {
    let dark = 0;
    let total = 0;
    for (let y = y0; y < y1; y += 1) {
      const row = y * w;
      for (let x = x0; x < x1; x += 1) {
        total += 1;
        if (luma[row + x] < inkThreshold) dark += 1;
      }
    }
    return total > 0 ? +(dark / total).toFixed(4) : 0;
  };

  const eX = Math.min(edgePx, w);
  const eY = Math.min(edgePx, h);
  const edges = {
    top: countRegion(0, w, 0, eY),
    bottom: countRegion(0, w, h - eY, h),
    left: countRegion(0, eX, 0, h),
    right: countRegion(w - eX, w, 0, h),
  };
  const clippedSides = Object.entries(edges)
    .filter(([, ratio]) => ratio >= minInkRatio)
    .map(([side]) => side);
  const maxEdgeInkRatio = Math.max(edges.top, edges.bottom, edges.left, edges.right);

  return {
    clipped: clippedSides.length > 0,
    edges,
    clippedSides,
    maxEdgeInkRatio,
    edgePx,
    minInkRatio,
  };
}

function buildDualOutputPlan(opts = {}) {
  const o = opts || {};
  const minSsim = Number.isFinite(Number(o.minSsim)) ? Math.max(0.5, Math.min(1, Number(o.minSsim))) : 0.985;
  return {
    schema: 'alloflow.dual_output_plan.v1',
    mode: 'dual_output_brand_preserved_plus_web_companion',
    primaryPdfMode: o.originalLayoutAvailable === false ? 'clean_rebuild_fallback' : 'original_layout',
    includeWebCompanion: o.webCompanionAvailable !== false,
    visualGate: {
      enabled: true,
      minSsim,
      rejectEdgeClipping: true,
      actionOnFail: 'HOLD_FOR_HUMAN_VISUAL_REVIEW',
    },
    advisoryOnly: true,
    complianceClaim: false,
  };
}

function evaluateDualOutputFidelity(opts = {}) {
  const o = opts || {};
  const originalPages = Array.isArray(o.originalPages) ? o.originalPages : [];
  const taggedPages = Array.isArray(o.taggedPages) ? o.taggedPages : [];
  const thresholdSsim = Number.isFinite(Number(o.minSsim)) ? Math.max(0, Math.min(1, Number(o.minSsim))) : 0.985;
  const maxChromaDiff = Number.isFinite(Number(o.maxChromaDiff)) ? Math.max(0, Number(o.maxChromaDiff)) : 12;
  const minMacroSsim = Number.isFinite(Number(o.minMacroRegionSsim)) ? Math.max(0, Math.min(1, Number(o.minMacroRegionSsim))) : null;
  const edgePx = Number.isFinite(Number(o.edgePx)) ? Number(o.edgePx) : 2;
  const mode = 'dual_output_brand_preserved_plus_web_companion';

  if (originalPages.length === 0 || taggedPages.length === 0) {
    return {
      ok: false,
      mode,
      reason: 'MISSING_PAGE_BUFFERS',
      pageCount: 0,
      meanSsim: 0,
      minSsim: 0,
      thresholdSsim,
      clippedPages: [],
      mismatchedPages: [],
      pages: [],
      advisoryOnly: true,
      complianceClaim: false,
    };
  }
  if (originalPages.length !== taggedPages.length) {
    return {
      ok: false,
      mode,
      reason: 'PAGE_COUNT_MISMATCH',
      originalPageCount: originalPages.length,
      taggedPageCount: taggedPages.length,
      pageCount: Math.min(originalPages.length, taggedPages.length),
      meanSsim: 0,
      minSsim: 0,
      thresholdSsim,
      clippedPages: [],
      mismatchedPages: [],
      pages: [],
      advisoryOnly: true,
      complianceClaim: false,
    };
  }

  const pages = [];
  const clippedPages = [];
  const mismatchedPages = [];
  const chromaticDriftPages = [];
  const localizedDriftPages = [];
  let ssimSum = 0;
  let observedMinSsim = 1;

  for (let i = 0; i < originalPages.length; i += 1) {
    const a = originalPages[i];
    const b = taggedPages[i];
    const pageNum = i + 1;
    if (!a || !b || !Number.isSafeInteger(a.width) || !Number.isSafeInteger(a.height) || a.width < 1 || a.height < 1 || a.width !== b.width || a.height !== b.height) {
      mismatchedPages.push({ page: pageNum, reason: 'DIMENSION_MISMATCH' });
      pages.push({ page: pageNum, ok: false, reason: 'DIMENSION_MISMATCH' });
      observedMinSsim = 0;
      continue;
    }
    const expectedLen = a.width * a.height * 4;
    if (!a.rgba || !b.rgba || a.rgba.length !== expectedLen || b.rgba.length !== expectedLen) {
      mismatchedPages.push({ page: pageNum, reason: 'INVALID_BUFFER' });
      pages.push({ page: pageNum, ok: false, reason: 'INVALID_BUFFER' });
      observedMinSsim = 0;
      continue;
    }
    const sim = computeRgbaVisualSimilarity(a.rgba, b.rgba, a.width, a.height, o);
    const clip = detectEdgeClipping(b.rgba, b.width, b.height, {
      edgePx,
      inkThreshold: o.inkThreshold,
      minInkRatio: o.minInkRatio,
    });
    const origClip = detectEdgeClipping(a.rgba, a.width, a.height, {
      edgePx,
      inkThreshold: o.inkThreshold,
      minInkRatio: o.minInkRatio,
    });
    // Flag edge clipping when tagged output introduces clipping not already present on the source page
    const introducedClipSides = clip.clippedSides.filter((s) => !origClip.clippedSides.includes(s));
    const hasNewClip = introducedClipSides.length > 0;
    const hasChromaticDrift = sim.meanChromaDiff > maxChromaDiff;
    const effectiveMacroFloor = minMacroSsim !== null ? minMacroSsim : (a.width >= 64 && a.height >= 64 ? 0.5 : 0);
    const hasLocalDrift = effectiveMacroFloor > 0 && sim.minMacroRegionSsim < effectiveMacroFloor;
    if (hasNewClip) clippedPages.push({ page: pageNum, sides: introducedClipSides, edges: clip.edges });
    if (hasChromaticDrift) chromaticDriftPages.push({ page: pageNum, meanChromaDiff: sim.meanChromaDiff, maxBlockChromaDiff: sim.maxBlockChromaDiff });
    if (hasLocalDrift) localizedDriftPages.push({ page: pageNum, minMacroRegionSsim: sim.minMacroRegionSsim, rect: sim.minMacroRegionRect });
    if (sim.ssim < thresholdSsim) mismatchedPages.push({ page: pageNum, ssim: sim.ssim, minWindowSsim: sim.minWindowSsim, minWindowRect: sim.minWindowRect });

    ssimSum += sim.ssim;
    if (sim.ssim < observedMinSsim) observedMinSsim = sim.ssim;
    pages.push({
      page: pageNum,
      ok: sim.ssim >= thresholdSsim && !hasNewClip && !hasChromaticDrift && !hasLocalDrift,
      ...sim,
      clipping: clip,
      introducedClipSides,
    });
  }

  const meanSsim = +(ssimSum / originalPages.length).toFixed(6);
  const ok = mismatchedPages.length === 0 && clippedPages.length === 0 && chromaticDriftPages.length === 0 && localizedDriftPages.length === 0 && observedMinSsim >= thresholdSsim;

  const failReason = ok
    ? null
    : (clippedPages.length > 0
      ? 'EDGE_CLIPPING_DETECTED'
      : (chromaticDriftPages.length > 0
        ? 'CHROMATIC_DRIFT_DETECTED'
        : (localizedDriftPages.length > 0 ? 'LOCALIZED_REGION_DRIFT_DETECTED' : 'VISUAL_SIMILARITY_BELOW_THRESHOLD')));

  return {
    ok,
    mode,
    reason: failReason,
    pageCount: originalPages.length,
    meanSsim,
    minSsim: +observedMinSsim.toFixed(6),
    thresholdSsim,
    clippedPages,
    mismatchedPages,
    chromaticDriftPages,
    localizedDriftPages,
    pages,
    advisoryOnly: true,
    complianceClaim: false,
  };
}

module.exports = {
  computeRgbaVisualSimilarity,
  detectEdgeClipping,
  buildDualOutputPlan,
  evaluateDualOutputFidelity,
};
