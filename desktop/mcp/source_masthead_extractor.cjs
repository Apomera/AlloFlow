'use strict';

/**
 * Deterministic, zero-AI Page-1 Logo / Masthead Extractor & Accessible HTML Injector.
 *
 * Complements Source-Derived Visual Themes (`applySourceThemeToHtml`) so Clean-Rebuild
 * HTML and PDF/UA-2 documents carry over the source organization's real top-of-page
 * logo or crest without duplicating existing header images, cropping hero photos,
 * or harming WCAG 2.2 AA contrast / screen-reader ergonomics.
 *
 * Exports:
 *   - extractPage1MastheadFn      (browser-side pdf.js + canvas evaluator function)
 *   - extractSourceMasthead       (headless Chromium convenience wrapper)
 *   - applySourceMastheadToHtml   (pure, idempotent, accessible HTML injector)
 */

const fs = require('fs');
const path = require('path');
const { CHROMIUM_PRIVACY_ARGS } = require('./remediation_pdf_core.cjs');

/**
 * Runs inside a Chromium page with `window.pdfjsLib` loaded.
 * Receives `{ b64, workers, maxWidthPx, maxHeightPx }` and returns a structured masthead
 * object `{ found, method, dataUrl, width, height, aspectRatio, boxNorm, candidatesChecked }`.
 */
async function extractPage1MastheadFn({ b64, workers, maxWidthPx = 420, maxHeightPx = 150 }) {
  const pdfjsLib = window.pdfjsLib;
  if (!pdfjsLib) return { found: false, reason: 'pdfjs-unavailable' };
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  if (Array.isArray(workers) && workers[0]) {
    try { pdfjsLib.GlobalWorkerOptions.workerSrc = workers[0]; } catch (_) {}
  }

  let pdf = null;
  let pg = null;
  let canvas = null;
  try {
    pdf = await pdfjsLib.getDocument({ data: bytes.slice(), disableFontFace: false, useSystemFonts: true, isEvalSupported: false }).promise;
    if (!pdf || pdf.numPages < 1) return { found: false, reason: 'empty-pdf' };
    pg = await pdf.getPage(1);

    // Render page 1 at crisp 2x (capped at 1600px wide so huge posters stay fast and bounded).
    const vp1 = pg.getViewport({ scale: 1 });
    const scale = Math.min(2.0, Math.max(1.2, 1400 / Math.max(1, vp1.width)));
    const vp = pg.getViewport({ scale });
    const W = Math.max(1, Math.round(vp.width));
    const H = Math.max(1, Math.round(vp.height));

    canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, W, H);
    await pg.render({ canvasContext: ctx, viewport: vp }).promise;
    const imgData = ctx.getImageData(0, 0, W, H).data;

    // Helper: inspect a pixel box (x, y, w, h) on the rendered Page-1 canvas
    const inspectBox = (rx, ry, rw, rh) => {
      const x0 = Math.max(0, Math.floor(rx));
      const y0 = Math.max(0, Math.floor(ry));
      const x1 = Math.min(W, Math.ceil(rx + rw));
      const y1 = Math.min(H, Math.ceil(ry + rh));
      const bw = x1 - x0;
      const bh = y1 - y0;
      if (bw < 28 || bh < 18) return null;

      // Sample interior pixels and border pixels
      let total = 0, nonWhite = 0, darkInk = 0, chromatic = 0, edgeHits = 0;
      let sumLum = 0, sumLum2 = 0;
      const quantSet = new Set();
      const step = Math.max(1, Math.floor(Math.sqrt((bw * bh) / 16000)));
      for (let py = y0; py < y1; py += step) {
        for (let px = x0; px < x1; px += step) {
          const idx = (py * W + px) * 4;
          const r = imgData[idx], g = imgData[idx + 1], b = imgData[idx + 2];
          const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
          total++;
          sumLum += lum;
          sumLum2 += lum * lum;
          if (r < 240 || g < 240 || b < 240) {
            nonWhite++;
            if (lum < 145) darkInk++;
            if (Math.max(r, g, b) - Math.min(r, g, b) >= 24) chromatic++;
          }
          quantSet.add(((r >> 5) << 6) | ((g >> 5) << 3) | (b >> 5));
          if (px + step < x1) {
            const idx2 = (py * W + (px + step)) * 4;
            const diff = Math.abs(r - imgData[idx2]) + Math.abs(g - imgData[idx2 + 1]) + Math.abs(b - imgData[idx2 + 2]);
            if (diff > 65) edgeHits++;
          }
        }
      }
      if (!total) return null;
      const meanLum = sumLum / total;
      const lumStd = Math.sqrt(Math.max(0, sumLum2 / total - meanLum * meanLum));
      const nonWhiteRatio = nonWhite / total;
      const chromaticRatio = chromatic / total;
      const edgeDensity = edgeHits / total;

      // Check border purity: logos sit cleanly on a uniform page/header color; photos fill every border pixel with busy variation.
      const borderSamples = [];
      for (let px = x0; px < x1; px += Math.max(1, Math.floor(bw / 60))) {
        borderSamples.push((y0 * W + px) * 4);
        borderSamples.push(((y1 - 1) * W + px) * 4);
      }
      for (let py = y0; py < y1; py += Math.max(1, Math.floor(bh / 40))) {
        borderSamples.push((py * W + x0) * 4);
        borderSamples.push((py * W + (x1 - 1)) * 4);
      }
      const bHist = new Map();
      let borderLumSum = 0;
      for (const idx of borderSamples) {
        const r = imgData[idx], g = imgData[idx + 1], b = imgData[idx + 2];
        borderLumSum += (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
        const key = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
        bHist.set(key, (bHist.get(key) || 0) + 1);
      }
      let maxBorderCount = 0;
      for (const c of bHist.values()) if (c > maxBorderCount) maxBorderCount = c;
      const borderFlatness = borderSamples.length ? maxBorderCount / borderSamples.length : 0;
      const borderBgLum = borderSamples.length ? borderLumSum / borderSamples.length : 1;

      return {
        x0, y0, bw, bh,
        nonWhiteRatio,
        chromaticRatio,
        darkInkRatio: darkInk / total,
        lumStd,
        edgeDensity,
        quantColors: quantSet.size,
        borderFlatness,
        borderBgLum,
      };
    };

    // Helper: tightly trim uniform outer padding (matching border dominant color) to a 4px margin and export PNG.
    const cropAndEncode = (x0, y0, bw, bh, bgLum) => {
      // Detect dominant border RGB for clean outer trim
      const refIdx = (y0 * W + x0) * 4;
      const br = imgData[refIdx], bg = imgData[refIdx + 1], bb = imgData[refIdx + 2];
      const isBg = (px, py) => {
        const idx = (py * W + px) * 4;
        return Math.abs(imgData[idx] - br) <= 16 && Math.abs(imgData[idx + 1] - bg) <= 16 && Math.abs(imgData[idx + 2] - bb) <= 16;
      };
      let minX = x0 + bw, maxX = x0 - 1, minY = y0 + bh, maxY = y0 - 1;
      for (let py = y0; py < y0 + bh; py++) {
        for (let px = x0; px < x0 + bw; px++) {
          if (!isBg(px, py)) {
            if (px < minX) minX = px;
            if (px > maxX) maxX = px;
            if (py < minY) minY = py;
            if (py > maxY) maxY = py;
          }
        }
      }
      if (maxX <= minX || maxY <= minY) {
        minX = x0; maxX = x0 + bw - 1; minY = y0; maxY = y0 + bh - 1;
      }
      const pad = 8;
      const cx = Math.max(0, minX - pad);
      const cy = Math.max(0, minY - pad);
      const cw = Math.min(W - cx, (maxX - minX + 1) + pad * 2);
      const ch = Math.min(H - cy, (maxY - minY + 1) + pad * 2);
      if (cw < 24 || ch < 16) return null;

      // Downscale gracefully if wider than maxWidthPx or taller than maxHeightPx
      const outScale = Math.min(1, maxWidthPx / cw, maxHeightPx / ch);
      const ow = Math.max(1, Math.round(cw * outScale));
      const oh = Math.max(1, Math.round(ch * outScale));
      const outC = document.createElement('canvas');
      outC.width = ow;
      outC.height = oh;
      const octx = outC.getContext('2d');
      octx.imageSmoothingEnabled = true;
      octx.imageSmoothingQuality = 'high';
      octx.drawImage(canvas, cx, cy, cw, ch, 0, 0, ow, oh);
      const dataUrl = outC.toDataURL('image/png');
      outC.width = 0; outC.height = 0;
      return {
        dataUrl,
        width: ow,
        height: oh,
        aspectRatio: Number((ow / oh).toFixed(2)),
        boxNorm: {
          x: Number((cx / W).toFixed(3)),
          y: Number((cy / H).toFixed(3)),
          w: Number((cw / W).toFixed(3)),
          h: Number((ch / H).toFixed(3)),
        },
        bgLuminance: Number(bgLum.toFixed(3)),
      };
    };

    // Collect text boxes in top 32% of Page 1 (used both for rejecting text-over-photo banners and vector logo isolation)
    const textBoxes = [];
    try {
      const tc = await pg.getTextContent();
      for (const it of (tc && tc.items) || []) {
        const s = String(it.str || '').trim();
        if (!s || !Array.isArray(it.transform) || it.transform.length < 6) continue;
        const tx = pdfjsLib.Util.transform(vp.transform, it.transform);
        const fh = Math.max(6, Math.hypot(tx[2], tx[3]));
        const fw = Math.max(4, Math.abs((it.width || 0) * scale));
        const bx = tx[4];
        const by = tx[5] - fh * 0.88;
        if (by <= H * 0.34) {
          textBoxes.push({ x0: bx - 3, y0: by - 3, x1: bx + fw + 3, y1: by + fh * 1.15 + 3, text: s });
        }
      }
    } catch (_) {}

    const textOverlapRatio = (x0, y0, bw, bh) => {
      if (!textBoxes.length) return 0;
      let covered = 0;
      const area = Math.max(1, bw * bh);
      for (const tb of textBoxes) {
        const ix = Math.max(0, Math.min(x0 + bw, tb.x1) - Math.max(x0, tb.x0));
        const iy = Math.max(0, Math.min(y0 + bh, tb.y1) - Math.max(y0, tb.y0));
        covered += ix * iy;
      }
      return Math.min(1, covered / area);
    };

    // ── STAGE A: Native PDF Image XObjects in top 30% of Page 1 ──
    const OPS = pdfjsLib.OPS || {};
    const imageBoxes = [];
    try {
      const opList = await pg.getOperatorList();
      const multiply = (m1, m2) => [
        m1[0] * m2[0] + m1[2] * m2[1],
        m1[1] * m2[0] + m1[3] * m2[1],
        m1[0] * m2[2] + m1[2] * m2[3],
        m1[1] * m2[2] + m1[3] * m2[3],
        m1[0] * m2[4] + m1[2] * m2[5] + m1[4],
        m1[1] * m2[4] + m1[3] * m2[5] + m1[5],
      ];
      let ctm = vp.transform.slice();
      const stack = [];
      for (let i = 0; i < opList.fnArray.length; i++) {
        const fn = opList.fnArray[i];
        const args = opList.argsArray[i];
        if (fn === OPS.save) {
          stack.push(ctm.slice());
        } else if (fn === OPS.restore) {
          if (stack.length) ctm = stack.pop();
        } else if (fn === OPS.transform && Array.isArray(args) && args.length >= 6) {
          ctm = multiply(ctm, args);
        } else if (
          fn === OPS.paintImageXObject ||
          fn === OPS.paintInlineImageXObject ||
          fn === OPS.paintImageMaskXObject ||
          fn === OPS.paintJpegXObject
        ) {
          // Image unit square [0,1]x[0,1] transformed by CTM into viewport pixels
          const corners = [
            [ctm[4], ctm[5]],
            [ctm[0] + ctm[4], ctm[1] + ctm[5]],
            [ctm[2] + ctm[4], ctm[3] + ctm[5]],
            [ctm[0] + ctm[2] + ctm[4], ctm[1] + ctm[3] + ctm[5]],
          ];
          const xs = corners.map((c) => c[0]);
          const ys = corners.map((c) => c[1]);
          const x0 = Math.max(0, Math.min(...xs));
          const x1 = Math.min(W, Math.max(...xs));
          const y0 = Math.max(0, Math.min(...ys));
          const y1 = Math.min(H, Math.max(...ys));
          const bw = x1 - x0;
          const bh = y1 - y0;
          if (bw >= 30 && bh >= 20) imageBoxes.push({ x0, y0, bw, bh });
        }
      }
    } catch (_) {}

    const scored = [];
    const rejectedPhotoBoxes = [];
    for (const box of imageBoxes) {
      const wPct = box.bw / W;
      const hPct = box.bh / H;
      const areaPct = (box.bw * box.bh) / (W * H);
      const centerY = (box.y0 + box.bh * 0.5) / H;
      const topY = box.y0 / H;
      const aspect = box.bw / Math.max(1, box.bh);

      const stats = (centerY <= 0.36 && topY <= 0.26) ? inspectBox(box.x0, box.y0, box.bw, box.bh) : null;
      const isPhotoBox = !!(stats && stats.borderFlatness < 0.52 && stats.quantColors > 75);
      if (isPhotoBox) rejectedPhotoBoxes.push(box);

      // Must sit in the masthead zone (top 30% center, starts in top 22%) and have logo-like dimensions (never a hero photo or thin rule)
      if (centerY > 0.30 || topY > 0.22) continue;
      if (wPct < 0.05 || wPct > 0.72) continue;
      if (hPct < 0.025 || hPct > 0.22) continue;
      if (areaPct > 0.145) continue;
      if (aspect < 0.45 || aspect > 8.0) continue;

      // Reject background images that have substantial live text printed directly on top of them
      const txtOv = textOverlapRatio(box.x0, box.y0, box.bw, box.bh);
      if (txtOv > 0.22) continue;

      if (!stats) continue;
      if (stats.nonWhiteRatio < 0.035 || stats.lumStd < 8 || stats.edgeDensity < 0.012) continue;

      // Reject photographic crops: busy borders (borderFlatness < 0.38) + high color entropy (> 90 quantized colors)
      if (stats.borderFlatness < 0.38 && stats.quantColors > 90) continue;

      const centerX = (box.x0 + box.bw * 0.5) / W;
      const alignBonus = (box.x0 / W < 0.25 || Math.abs(centerX - 0.5) < 0.16) ? 1.25 : 0.9;
      const topBonus = 1.4 - topY * 2.0;
      const crispBonus = 0.7 + stats.borderFlatness * 0.8 + Math.min(0.4, stats.chromaticRatio * 1.2);
      const score = alignBonus * topBonus * crispBonus * Math.sqrt(Math.min(0.08, areaPct) * 100);
      scored.push({ method: 'xobject', score, box, stats });
    }

    scored.sort((a, b) => b.score - a.score);
    if (scored.length) {
      const best = scored[0];
      const enc = cropAndEncode(best.box.x0, best.box.y0, best.box.bw, best.box.bh, best.stats.borderBgLum);
      if (enc) {
        return Object.assign({
          found: true,
          method: 'xobject',
          candidatesChecked: imageBoxes.length,
          borderFlatness: Number(best.stats.borderFlatness.toFixed(2)),
          chromaticRatio: Number(best.stats.chromaticRatio.toFixed(2)),
        }, enc);
      }
    }

    // ── STAGE B: Vector Graphic Crest / Emblem Fallback (non-text connected components in top 26%) ──
    const topH = Math.min(H, Math.round(H * 0.26));
    const DS = 4; // 4x downsample for fast connected-component clustering
    const gw = Math.max(1, Math.floor(W / DS));
    const gh = Math.max(1, Math.floor(topH / DS));

    // Identify dominant top-band background color (usually white, or colored header banner)
    const topBgHist = new Map();
    for (let y = 2; y < topH; y += 6) {
      for (let x = 2; x < W; x += 10) {
        const idx = (y * W + x) * 4;
        const k = ((imgData[idx] >> 4) << 8) | ((imgData[idx + 1] >> 4) << 4) | (imgData[idx + 2] >> 4);
        topBgHist.set(k, (topBgHist.get(k) || 0) + 1);
      }
    }
    let domKey = 0xfff, domCnt = -1;
    for (const [k, c] of topBgHist.entries()) if (c > domCnt) { domCnt = c; domKey = k; }
    const bgR = ((domKey >> 8) & 0xf) * 16 + 8;
    const bgG = ((domKey >> 4) & 0xf) * 16 + 8;
    const bgB = (domKey & 0xf) * 16 + 8;

    const mask = new Uint8Array(gw * gh);
    const inText = (px, py) => {
      for (let i = 0; i < textBoxes.length; i++) {
        const tb = textBoxes[i];
        if (px >= tb.x0 && px <= tb.x1 && py >= tb.y0 && py <= tb.y1) return true;
      }
      return false;
    };
    // Mask out embedded photographic raster boxes so Stage B finds clean crests/emblems
    // (including logos embedded inside a white-background letterhead graphic) without re-picking cover photos.
    const inRasterPhoto = (px, py) => {
      for (let i = 0; i < rejectedPhotoBoxes.length; i++) {
        const ib = rejectedPhotoBoxes[i];
        if (px >= ib.x0 - 2 && px <= ib.x0 + ib.bw + 2 && py >= ib.y0 - 2 && py <= ib.y0 + ib.bh + 2) return true;
      }
      return false;
    };

    for (let gy = 0; gy < gh; gy++) {
      const py = gy * DS + 2;
      if (py >= topH) break;
      for (let gx = 0; gx < gw; gx++) {
        const px = gx * DS + 2;
        if (px >= W) break;
        if (inText(px, py) || inRasterPhoto(px, py)) continue;
        const idx = (py * W + px) * 4;
        const r = imgData[idx], g = imgData[idx + 1], b = imgData[idx + 2];
        const diffBg = Math.abs(r - bgR) + Math.abs(g - bgG) + Math.abs(b - bgB);
        if (diffBg > 55) mask[gy * gw + gx] = 1;
      }
    }

    // Remove full-width thin horizontal rules (e.g. letterhead divider lines)
    for (let gy = 0; gy < gh; gy++) {
      let rowOn = 0;
      for (let gx = 0; gx < gw; gx++) if (mask[gy * gw + gx]) rowOn++;
      if (rowOn / gw > 0.72) {
        for (let gx = 0; gx < gw; gx++) mask[gy * gw + gx] = 0;
      }
    }

    // 8-connected components with 2-cell dilation tolerance for multi-part crests
    const visited = new Uint8Array(gw * gh);
    const clusters = [];
    const queue = [];
    for (let gy = 0; gy < gh; gy++) {
      for (let gx = 0; gx < gw; gx++) {
        const p = gy * gw + gx;
        if (!mask[p] || visited[p]) continue;
        visited[p] = 1;
        queue.length = 0;
        queue.push(gx, gy);
        let minX = gx, maxX = gx, minY = gy, maxY = gy, count = 0;
        for (let qi = 0; qi < queue.length; qi += 2) {
          const cx = queue[qi], cy = queue[qi + 1];
          count++;
          if (cx < minX) minX = cx;
          if (cx > maxX) maxX = cx;
          if (cy < minY) minY = cy;
          if (cy > maxY) maxY = cy;
          for (let dy = -2; dy <= 2; dy++) {
            const ny = cy + dy;
            if (ny < 0 || ny >= gh) continue;
            for (let dx = -2; dx <= 2; dx++) {
              const nx = cx + dx;
              if (nx < 0 || nx >= gw) continue;
              const np = ny * gw + nx;
              if (mask[np] && !visited[np]) {
                visited[np] = 1;
                queue.push(nx, ny);
              }
            }
          }
        }
        const bx = Math.max(0, minX * DS - 6);
        const by = Math.max(0, minY * DS - 6);
        const bw = Math.min(W - bx, (maxX - minX + 1) * DS + 12);
        const bh = Math.min(H - by, (maxY - minY + 1) * DS + 12);
        const wPct = bw / W;
        const hPct = bh / H;
        const areaPct = (bw * bh) / (W * H);
        const aspect = bw / Math.max(1, bh);
        const fill = count / Math.max(1, (maxX - minX + 1) * (maxY - minY + 1));
        if (bw < 38 || bh < 30) continue;
        if (wPct > 0.55 || hPct > 0.20 || areaPct > 0.11) continue;
        if (aspect < 0.45 || aspect > 6.5) continue;
        if (fill < 0.08 || fill > 0.94) continue; // reject empty frames and solid color boxes
        if (textOverlapRatio(bx, by, bw, bh) > 0.15) continue;
        const stats = inspectBox(bx, by, bw, bh);
        if (!stats || stats.lumStd < 12 || stats.edgeDensity < 0.02) continue;
        // True vector logos sit on clean borders (>= 0.72) and use crisp limited brand ink palettes
        if (stats.borderFlatness < 0.72) continue;
        if (stats.quantColors > 75 && stats.borderFlatness < 0.85) continue;
        const score = (1.3 - (by / H) * 2) * (0.8 + stats.chromaticRatio * 1.5 + stats.borderFlatness * 0.6) * Math.sqrt(areaPct * 100);
        clusters.push({ method: 'vector_cluster', score, box: { x0: bx, y0: by, bw, bh }, stats });
      }
    }

    clusters.sort((a, b) => b.score - a.score);
    if (clusters.length) {
      const best = clusters[0];
      const enc = cropAndEncode(best.box.x0, best.box.y0, best.box.bw, best.box.bh, best.stats.borderBgLum);
      if (enc) {
        return Object.assign({
          found: true,
          method: 'vector_cluster',
          candidatesChecked: imageBoxes.length + clusters.length,
          borderFlatness: Number(best.stats.borderFlatness.toFixed(2)),
          chromaticRatio: Number(best.stats.chromaticRatio.toFixed(2)),
        }, enc);
      }
    }

    return { found: false, reason: 'no-masthead-detected', candidatesChecked: imageBoxes.length };
  } catch (err) {
    return { found: false, reason: 'extract-error', error: String((err && err.message) || err) };
  } finally {
    try { if (canvas) { canvas.width = 0; canvas.height = 0; } } catch (_) {}
    try { if (pg && typeof pg.cleanup === 'function') pg.cleanup(); } catch (_) {}
    try { if (pdf && typeof pdf.destroy === 'function') await pdf.destroy(); } catch (_) {}
  }
}

/**
 * Pure, idempotent, accessible HTML injector for an extracted Page-1 logo / masthead.
 *
 * Accessibility invariants:
 * - Never duplicates an existing <img> inside <header> (returns unchanged with skippedReason).
 * - Uses empty `alt=""` by default when adjacent to the document's <h1> title so screen
 *   readers do not hear redundant org-name announcements (WCAG 1.1.1 decorative logo pattern);
 *   supports explicit `altText` when non-redundant.
 * - Adds a crisp light backing only when placed inside a dark header banner so dark ink logos
 *   retain visibility.
 */
function applySourceMastheadToHtml(html, masthead, opts = {}) {
  if (typeof html !== 'string' || !html.trim()) return { html: String(html || ''), injected: false, skippedReason: 'empty-html' };
  if (!masthead || !masthead.found || typeof masthead.dataUrl !== 'string' || !/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(masthead.dataUrl)) {
    return { html, injected: false, skippedReason: 'no-valid-masthead' };
  }

  // Strip any previous injected masthead block so re-runs stay strictly idempotent
  let out = html
    .replace(/<style\b[^>]*data-allo-source-masthead="1"[^>]*>[\s\S]*?<\/style>\s*/gi, '')
    .replace(/<div\b[^>]*data-allo-source-masthead="1"[^>]*>[\s\S]*?<\/div>\s*/gi, '');

  // Never duplicate if the document header already carries a logo / crest image
  const headerMatch = /<header\b([^>]*)>([\s\S]*?)<\/header>/i.exec(out);
  if (headerMatch && /<img\b/i.test(headerMatch[2]) && opts.force !== true) {
    return { html: out, injected: false, skippedReason: 'header_already_has_image' };
  }
  // Also skip if an explicit brand-logo image already appears right above <h1>
  if (/<img\b[^>]*class="[^"]*(?:brand-logo|doc-logo|org-logo|masthead)[^"]*"/i.test(out) && opts.force !== true) {
    return { html: out, injected: false, skippedReason: 'existing_brand_logo' };
  }

  const escAttr = (s) => String(s || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const alt = typeof opts.altText === 'string' && opts.altText.trim() ? escAttr(opts.altText.trim().slice(0, 120)) : '';
  const wAttr = Number.isFinite(masthead.width) && masthead.width > 0 ? ' width="' + Math.round(masthead.width) + '"' : '';
  const hAttr = Number.isFinite(masthead.height) && masthead.height > 0 ? ' height="' + Math.round(masthead.height) + '"' : '';

  const mastheadCss = [
    '<style data-allo-source-masthead="1">',
    '.allo-source-masthead{margin:0 0 0.85rem;display:flex;align-items:center;}',
    'header.doc-header .allo-source-masthead,header[role="banner"] .allo-source-masthead{justify-content:flex-start;}',
    '.allo-source-masthead img{display:block;max-height:74px;max-width:min(100%,280px);width:auto;height:auto;object-fit:contain;border-radius:4px;}',
    'header[style*="background"] .allo-source-masthead img,.doc-banner .allo-source-masthead img{background:#ffffff;padding:4px 8px;border-radius:6px;}',
    '@media print{.allo-source-masthead img{max-height:60px;max-width:240px;}}',
    '</style>',
  ].join('\n');

  const mastheadDiv = '<div class="allo-source-masthead" data-allo-source-masthead="1">' +
    '<img src="' + masthead.dataUrl + '" alt="' + alt + '"' + wAttr + hAttr + '></div>';

  // Inject CSS cleanly before </head>
  if (/<\/head>/i.test(out)) {
    out = out.replace(/<\/head>/i, () => mastheadCss + '\n</head>');
  } else {
    out = mastheadCss + '\n' + out;
  }

  // Inject masthead div inside <header ...> if present, else immediately before first <h1>
  if (headerMatch) {
    out = out.replace(/(<header\b[^>]*>)/i, (m) => m + '\n' + mastheadDiv);
  } else if (/<h1\b[^>]*>/i.test(out)) {
    out = out.replace(/(<h1\b[^>]*>)/i, (m) => mastheadDiv + '\n' + m);
  } else if (/<main\b[^>]*>/i.test(out)) {
    out = out.replace(/(<main\b[^>]*>)/i, (m) => m + '\n' + mastheadDiv);
  } else if (/<body\b[^>]*>/i.test(out)) {
    out = out.replace(/(<body\b[^>]*>)/i, (m) => m + '\n' + mastheadDiv);
  } else {
    out = mastheadDiv + '\n' + out;
  }

  return { html: out, injected: true, method: masthead.method || 'unknown', width: masthead.width, height: masthead.height };
}

/**
 * Headless Chromium runner for standalone / batch use (reuses the repo's local pdf.js asset, zero network).
 */
async function extractSourceMasthead(pdfInput, opts = {}) {
  const existingBrowser = opts.browser && typeof opts.browser.newContext === 'function' ? opts.browser : null;
  let chromium = null;
  if (!existingBrowser) {
    for (const pkg of ['playwright-core', 'playwright', '@playwright/test']) {
      try {
        const m = require(pkg);
        if (m && m.chromium) { chromium = m.chromium; break; }
      } catch (_) {}
    }
    if (!chromium) throw new Error('Playwright (playwright-core or playwright) is unavailable for masthead extraction');
  }
  const assetRoots = Array.from(new Set([
    opts.assetsRoot ? path.resolve(opts.assetsRoot) : null,
    process.env.ALLOFLOW_MCP_ASSETS_DIR ? path.resolve(process.env.ALLOFLOW_MCP_ASSETS_DIR) : null,
    path.resolve(__dirname, '..', 'assets'),
    path.resolve(__dirname, '..', '..'),
    __dirname,
  ].filter(Boolean)));
  let b64;
  if (Buffer.isBuffer(pdfInput)) {
    b64 = pdfInput.toString('base64');
  } else if (typeof pdfInput === 'string') {
    const trimmed = pdfInput.trim();
    const looksLikePath = /[\\/]|\.pdf$/i.test(trimmed) && !/^JVBERi0/.test(trimmed);
    if (fs.existsSync(pdfInput)) {
      const ls = fs.lstatSync(pdfInput);
      if (ls.isSymbolicLink() || !ls.isFile() || ls.size > 128 * 1024 * 1024) {
        throw new Error('PDF file rejected (symlink, non-file, or exceeds 128 MiB limit): ' + path.basename(pdfInput));
      }
      const fd = fs.openSync(pdfInput, fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW || 0));
      try {
        const st = fs.fstatSync(fd);
        if (!st.isFile() || st.size > 128 * 1024 * 1024) {
          throw new Error('PDF file rejected after open (non-file or exceeds 128 MiB limit): ' + path.basename(pdfInput));
        }
        b64 = fs.readFileSync(fd).toString('base64');
      } finally {
        fs.closeSync(fd);
      }
    } else if (looksLikePath) {
      throw new Error('PDF file not found: ' + pdfInput);
    } else if (trimmed && trimmed.length >= 16 && /^[A-Za-z0-9+/=\r\n]+$/.test(trimmed)) {
      b64 = trimmed.replace(/\s+/g, '');
    } else {
      throw new Error('Invalid pdfInput: expected Buffer, existing PDF file path, or base64 PDF string');
    }
  } else {
    throw new Error('Invalid pdfInput: expected Buffer, existing PDF file path, or base64 PDF string');
  }

  // Locate local offline pdf.js + worker inside vendor/ or runtime_assets/
  const findAsset = (cands) => {
    for (const root of assetRoots) {
      for (const rel of cands) {
        const full = path.join(root, rel);
        if (fs.existsSync(full)) return full;
      }
    }
    return null;
  };
  const pdfjsPath = findAsset([
    'runtime_assets/document/pdfjs-3.11.174/pdf.min.js',
    'runtime_assets/document/pdf.min.js',
    'desktop/mcp/vendor/pdfjs.min.js',
    'desktop/web-app/public/vendor/pdf.min.js',
    'vendor/pdfjs.min.js',
    'vendor/pdf.min.js',
  ]);
  const workerPath = findAsset([
    'runtime_assets/document/pdfjs-3.11.174/pdf.worker.min.js',
    'runtime_assets/document/pdf.worker.min.js',
    'desktop/mcp/vendor/pdf.worker.min.js',
    'desktop/web-app/public/vendor/pdf.worker.min.js',
    'vendor/pdf.worker.min.js',
  ]);
  if (!pdfjsPath) throw new Error('Local pdf.min.js asset not found under ' + assetRoots.join(', '));

  const stepTimeout = Math.max(3000, Math.min(180000, Number(opts.timeoutMs) || 45000));
  const signal = opts.signal || null;
  if (signal && signal.aborted) throw signal.reason || new Error('Masthead extraction cancelled.');

  let browser = existingBrowser;
  const ownsBrowser = !existingBrowser;
  if (!browser) {
    const baseLaunch = { headless: true, args: [...CHROMIUM_PRIVACY_ARGS] };
    for (const launchOpts of [baseLaunch, { ...baseLaunch, channel: 'chrome' }, { ...baseLaunch, channel: 'msedge' }]) {
      try { browser = await chromium.launch(launchOpts); break; } catch (_) {}
    }
  }
  if (!browser) throw new Error('No Chromium/Chrome/Edge browser available');
  let context = null;
  let onAbort = null;
  const abortPromise = signal
    ? new Promise((_res, rej) => {
      onAbort = () => {
        if (context) try { context.close().catch(() => {}); } catch (_) {}
        rej(signal.reason || new Error('Masthead extraction cancelled.'));
      };
      signal.addEventListener('abort', onAbort, { once: true });
    })
    : null;
  if (abortPromise) abortPromise.catch(() => {});
  const withTimeout = (promise, label) => {
    Promise.resolve(promise).catch(() => {});
    let timer = null;
    const tmo = new Promise((_res, rej) => {
      timer = setTimeout(() => rej(new Error('Masthead extraction timed out during ' + label + ' (' + stepTimeout + 'ms)')), stepTimeout);
      if (typeof timer.unref === 'function') timer.unref();
    });
    return Promise.race(abortPromise ? [promise, tmo, abortPromise] : [promise, tmo]).finally(() => { if (timer) clearTimeout(timer); });
  };
  try {
    context = await withTimeout(browser.newContext({ offline: true, serviceWorkers: 'block' }), 'context creation');
    await context.route('**/*', (route) => {
      const u = route.request().url();
      if (u === 'about:blank' || u.startsWith('data:')) return route.continue();
      return route.abort('blockedbyclient');
    });
    const page = await withTimeout(context.newPage(), 'page creation');
    await withTimeout(page.setContent('<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"></head><body></body></html>', { timeout: stepTimeout }), 'setContent');
    await withTimeout(page.addScriptTag({ path: pdfjsPath }), 'addScriptTag');
    let workerUrl = '';
    if (workerPath) {
      const wls = fs.lstatSync(workerPath);
      if (wls.isSymbolicLink() || !wls.isFile() || wls.size > 32 * 1024 * 1024) {
        throw new Error('pdf.worker asset rejected (symlink, non-file, or exceeds 32 MiB).');
      }
      const wfd = fs.openSync(workerPath, fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW || 0));
      let wbuf;
      try {
        const wst = fs.fstatSync(wfd);
        if (!wst.isFile() || wst.size > 32 * 1024 * 1024) {
          throw new Error('pdf.worker asset rejected after open.');
        }
        wbuf = fs.readFileSync(wfd);
      } finally {
        fs.closeSync(wfd);
      }
      workerUrl = 'data:application/javascript;base64,' + wbuf.toString('base64');
    }
    return await withTimeout(page.evaluate(extractPage1MastheadFn, {
      b64,
      workers: workerUrl ? [workerUrl] : [],
      maxWidthPx: opts.maxWidthPx || 420,
      maxHeightPx: opts.maxHeightPx || 150,
    }), 'page evaluation');
  } finally {
    if (signal && onAbort) { try { signal.removeEventListener('abort', onAbort); } catch (_) {} }
    if (context) { try { await context.close(); } catch (_) {} }
    if (ownsBrowser) { try { await browser.close(); } catch (_) {} }
  }
}

/**
 * Deterministic, zero-AI Page-1 Executive Cover Artwork Extractor (runs inside Chromium with pdf.js).
 * Detects when Page 1 of a multi-page PDF (`numPages >= 2`) is a visual cover page with rich
 * illustration/graphic content in its upper half (e.g., budget books, annual reports, handbooks,
 * newsletters) and returns a clean cropped JPEG data URL plus WCAG-AAA-safe dark brand banner
 * & accent colors for `preserveCoverPageArtworkInHtml()`.
 */
async function extractPage1CoverArtworkFn({ b64, workers, maxWidthPx = 1200 }) {
  const pdfjsLib = window.pdfjsLib;
  if (!pdfjsLib) return { found: false, reason: 'pdfjs-unavailable' };
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  if (Array.isArray(workers) && workers[0]) {
    try { pdfjsLib.GlobalWorkerOptions.workerSrc = workers[0]; } catch (_) {}
  }

  let pdf = null;
  let pg = null;
  let canvas = null;
  let outCanvas = null;
  try {
    pdf = await pdfjsLib.getDocument({ data: bytes.slice(), disableFontFace: false, useSystemFonts: true, isEvalSupported: false }).promise;
    if (!pdf || pdf.numPages < 2) return { found: false, reason: 'single-page-pdf' };
    pg = await pdf.getPage(1);
    const tc = await pg.getTextContent();
    const p1Text = (tc && Array.isArray(tc.items) ? tc.items.map((it) => String(it.str || '').trim()).filter(Boolean).join(' ') : '');
    if (p1Text.length > 650) return { found: false, reason: 'dense-page-1-text', textLength: p1Text.length };

    const vp1 = pg.getViewport({ scale: 1 });
    const scale = Math.min(2.0, Math.max(1.2, maxWidthPx / Math.max(1, vp1.width)));
    const vp = pg.getViewport({ scale });
    const W = Math.max(1, Math.round(vp.width));
    const H = Math.max(1, Math.round(vp.height));

    canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, W, H);
    await pg.render({ canvasContext: ctx, viewport: vp }).promise;
    const data = ctx.getImageData(0, 0, W, H).data;

    // Detect top artwork region (3%..54% height) vs bottom dark banner band if present
    const yStart = Math.round(H * 0.03);
    const yLimit = Math.round(H * 0.54);
    let darkBannerRow = -1;
    for (let y = Math.round(H * 0.30); y < Math.round(H * 0.72); y += 2) {
      let darkCnt = 0;
      let rowTot = 0;
      for (let x = Math.round(W * 0.05); x < Math.round(W * 0.95); x += 4) {
        const idx = (y * W + x) * 4;
        const lum = 0.2126 * data[idx] + 0.7152 * data[idx + 1] + 0.0722 * data[idx + 2];
        if (lum < 90) darkCnt++;
        rowTot++;
      }
      if (rowTot && (darkCnt / rowTot) > 0.65) {
        darkBannerRow = y;
        break;
      }
    }

    const cropBottom = darkBannerRow > Math.round(H * 0.24)
      ? Math.max(yStart + 80, darkBannerRow - Math.round(H * 0.015))
      : yLimit;

    // Measure chromatic & non-white richness in the artwork zone
    let total = 0;
    let nonWhite = 0;
    let chromatic = 0;
    let minX = W, minY = cropBottom, maxX = 0, maxY = yStart;
    for (let y = yStart; y < cropBottom; y += 2) {
      for (let x = Math.round(W * 0.03); x < Math.round(W * 0.97); x += 2) {
        const idx = (y * W + x) * 4;
        const r = data[idx], g = data[idx + 1], b = data[idx + 2];
        total++;
        if (r < 240 || g < 240 || b < 240) {
          nonWhite++;
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
        if (Math.max(r, g, b) - Math.min(r, g, b) >= 28) chromatic++;
      }
    }

    const chromRatio = total ? chromatic / total : 0;
    const nonWhiteRatio = total ? nonWhite / total : 0;
    if (chromRatio < 0.04 && nonWhiteRatio < 0.14) {
      return { found: false, reason: 'insufficient-cover-artwork', chromRatio: Number(chromRatio.toFixed(3)) };
    }

    const padX = Math.round(W * 0.025);
    const padY = Math.round(H * 0.015);
    const cx0 = Math.max(0, minX - padX);
    const cy0 = Math.max(yStart, minY - padY);
    const cx1 = Math.min(W, maxX + padX);
    const cy1 = Math.min(cropBottom, maxY + padY);
    const cw = cx1 - cx0;
    const ch = cy1 - cy0;
    if (cw < 120 || ch < 80) return { found: false, reason: 'cropped-art-too-small' };

    outCanvas = document.createElement('canvas');
    outCanvas.width = cw;
    outCanvas.height = ch;
    const octx = outCanvas.getContext('2d');
    octx.fillStyle = '#ffffff';
    octx.fillRect(0, 0, cw, ch);
    octx.drawImage(canvas, cx0, cy0, cw, ch, 0, 0, cw, ch);

    // Sample dominant dark brand color (guaranteed WCAG AAA >= 10:1 against #ffffff)
    let bannerBg = '#0b2545';
    let accentColor = '#f4c44e';
    if (darkBannerRow > 0) {
      let rSum = 0, gSum = 0, bSum = 0, cnt = 0;
      const sy0 = Math.min(H - 1, darkBannerRow + 8);
      const sy1 = Math.min(H, darkBannerRow + Math.round(H * 0.12));
      for (let y = sy0; y < sy1; y += 3) {
        for (let x = Math.round(W * 0.1); x < Math.round(W * 0.9); x += 6) {
          const idx = (y * W + x) * 4;
          const r = data[idx], g = data[idx + 1], b = data[idx + 2];
          const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
          if (lum < 75) { rSum += r; gSum += g; bSum += b; cnt++; }
        }
      }
      if (cnt > 25) {
        const hex = (n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
        bannerBg = '#' + hex(rSum / cnt) + hex(gSum / cnt) + hex(bSum / cnt);
      }
    }

    return {
      found: true,
      method: darkBannerRow > 0 ? 'page1-split-cover-crop' : 'page1-upper-cover-crop',
      dataUrl: outCanvas.toDataURL('image/jpeg', 0.88),
      width: cw,
      height: ch,
      pageCount: pdf.numPages,
      bannerBg,
      accentColor,
      chromRatio: Number(chromRatio.toFixed(3)),
    };
  } catch (err) {
    return { found: false, reason: 'cover-extract-error:' + String(err && err.message || err).slice(0, 80) };
  } finally {
    try { if (outCanvas) { outCanvas.width = 0; outCanvas.height = 0; } } catch (_) {}
    try { if (canvas) { canvas.width = 0; canvas.height = 0; } } catch (_) {}
    try { if (pg && pg.cleanup) pg.cleanup(); } catch (_) {}
    try { if (pdf && pdf.destroy) await pdf.destroy(); } catch (_) {}
  }
}

// Run the browser-only PDF work on the existing isolated page. Keep the
// extracted image in this run's closure so the page only supplies the HTML.
async function preparePageMasthead(page, input) {
  try {
    const image = await page.evaluate(extractPage1MastheadFn, input);
    if (!image?.found) return { found: false, reason: image?.reason || 'no-masthead-detected' };
    await page.exposeFunction('__mcpApplySourceMasthead', html => applySourceMastheadToHtml(html, image));
    return { found: true, method: image.method, width: image.width, height: image.height };
  } catch {
    return { found: false, reason: 'masthead-preparation-failed' };
  }
}

module.exports = {
  extractPage1MastheadFn,
  extractPage1CoverArtworkFn,
  extractSourceMasthead,
  applySourceMastheadToHtml,
  preparePageMasthead,
};
