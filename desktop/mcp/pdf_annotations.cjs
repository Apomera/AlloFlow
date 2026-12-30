'use strict';
// The comments a person left on the original PDF, made usable for the edit tools (2026-11-09; pdf_read_annotations).
// The page side (pipeline.readPdfAnnotations) returns each comment with its quads and the text-layer words under them.
// Here, in Node, with no model:
//   fillFromScanReading: a scan has no text layer, so the marked words come from the run's saved scan reading (word boxes,
//     top-left origin in points) under the same quads (PDF space, bottom-left origin);
//   matchToOutline: the element of the accessible HTML that holds the marked words (or, for a note, the line next to it),
//     by its outline id, so edit_accessible_html can act on it.

const keyWords = (s) => String(s || '')
  .slice(0, 20000)
  .replace(/[\u00AD\u200B\uFEFF]/g, '')
  .replace(/[\uFE70-\uFE72\uFE74\uFE76-\uFE7F]/g, '')
  .normalize('NFKC')
  .replace(/[\u0591-\u05C7\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E4\u06E7\u06E8\u06EA-\u06ED]/g, '')
  .toLowerCase()
  .split(/[^\p{L}\p{M}\p{N}]+/u)
  .filter(Boolean);

function validViewportTransform(vt) {
  return Array.isArray(vt) && vt.length === 6 && vt.every(Number.isFinite);
}

function projectPdfRectToViewport(rect, vt) {
  const [a, b, c, d, e, f] = vt;
  const xs = [rect[0], rect[2]];
  const ys = [rect[1], rect[3]];
  const vxs = [], vys = [];
  for (const x of xs) {
    for (const y of ys) {
      vxs.push(a * x + c * y + e);
      vys.push(b * x + d * y + f);
    }
  }
  return [Math.min(...vxs), Math.min(...vys), Math.max(...vxs), Math.max(...vys)];
}

function fillFromScanReading(annotations, reading) {
  const pages = reading && Array.isArray(reading.pages) ? reading.pages : [];
  let filled = 0;
  for (const a of Array.isArray(annotations) ? annotations : []) {
    if (!a || typeof a !== 'object') continue;
    const pg = pages.find((p) => p && p.pageNum === a.page);
    if (!pg || !Array.isArray(pg.words) || !pg.words.length) continue;
    const vt = validViewportTransform(pg.viewportTransform) ? pg.viewportTransform
      : (validViewportTransform(a.viewportTransform) ? a.viewportTransform : null);
    if (vt && !validViewportTransform(a.viewportTransform)) a.viewportTransform = vt;
    const rawPgW = Number(pg.pageW), rawPgH = Number(pg.pageH);
    const rawAW = Number(a.pageW), rawAH = Number(a.pageH);
    const pageW = Number.isFinite(rawPgW) && rawPgW > 0 ? rawPgW : (Number.isFinite(rawAW) && rawAW > 0 ? rawAW : 612);
    const pageH = Number.isFinite(rawPgH) && rawPgH > 0 ? rawPgH : (Number.isFinite(rawAH) && rawAH > 0 ? rawAH : 792);
    const targetW = Number.isFinite(rawAW) && rawAW > 0 ? rawAW : pageW;
    const targetH = Number.isFinite(rawAH) && rawAH > 0 ? rawAH : pageH;
    const sx = targetW / pageW, sy = targetH / pageH;
    const hasMarked = typeof a.markedText === 'string' && a.markedText.trim().length > 0;
    const hasNear = typeof a.nearText === 'string' && a.nearText.trim().length > 0;
    if (!hasMarked && Array.isArray(a.quads) && a.quads.length) {
      const vtFromPg = validViewportTransform(pg.viewportTransform);
      const vpQuads = vt
        ? a.quads.filter((q) => Array.isArray(q) && q.length >= 4 && q.slice(0, 4).every(Number.isFinite)).map((q) => projectPdfRectToViewport(q, vt))
        : null;
      const picked = [];
      pg.words.forEach((w, i) => {
        if (!w || typeof w.t !== 'string' || !Number.isFinite(w.x0) || !Number.isFinite(w.x1) || !Number.isFinite(w.y0) || !Number.isFinite(w.y1)) return;
        if (vpQuads) {
          // Compare directly in display-viewport space: if vt comes from pg, word coords are already in pg's viewport space (scale 1);
          // if vt came from annotation space (a.viewportTransform), scale words into annotation viewport space.
          const vSx = vtFromPg ? 1 : sx;
          const vSy = vtFromPg ? 1 : sy;
          const vcx = ((w.x0 + w.x1) / 2) * vSx, vcy = ((w.y0 + w.y1) / 2) * vSy;
          if (vpQuads.some((q) => vcx >= q[0] - 1 && vcx <= q[2] + 1 && vcy >= q[1] - 1 && vcy <= q[3] + 1)) picked.push({ i, t: w.t });
        } else {
          // Fallback without viewportTransform: reading box (top-left origin) -> PDF space (bottom-left origin), centre point
          const cx = ((w.x0 + w.x1) / 2) * sx, cy = (pageH - (w.y0 + w.y1) / 2) * sy;
          if (a.quads.some((q) => Array.isArray(q) && q.length >= 4
            && Number.isFinite(q[0]) && Number.isFinite(q[1]) && Number.isFinite(q[2]) && Number.isFinite(q[3])
            && cx >= Math.min(q[0], q[2]) - 1 && cx <= Math.max(q[0], q[2]) + 1
            && cy >= Math.min(q[1], q[3]) - 1 && cy <= Math.max(q[1], q[3]) + 1)) picked.push({ i, t: w.t });
        }
      });
      if (picked.length) { a.markedText = picked.sort((x, y) => x.i - y.i).map((x) => x.t).join(' ').slice(0, 1000); a.markedFrom = 'scan reading'; filled++; continue; }
    }
    // Non-markup scan annotations (sticky notes, text boxes, shapes) have no quads and no PDF text layer:
    // recover nearText from the nearest scan-reading line within 30pt of the annotation center,
    // staying inside the same column when a wide horizontal gutter separates multi-column text.
    if (!hasMarked && !hasNear && Array.isArray(a.rect) && a.rect.length === 4 && a.rect.every(Number.isFinite)) {
      const vpRect = vt ? projectPdfRectToViewport(a.rect, vt) : null;
      const rcx = vpRect ? (vpRect[0] + vpRect[2]) / 2 : (a.rect[0] + a.rect[2]) / 2;
      const rcy = vpRect ? (vpRect[1] + vpRect[3]) / 2 : (a.rect[1] + a.rect[3]) / 2;
      let best = null;
      const positioned = [];
      pg.words.forEach((w, i) => {
        if (!w || typeof w.t !== 'string' || !w.t.trim() || !Number.isFinite(w.x0) || !Number.isFinite(w.x1) || !Number.isFinite(w.y0) || !Number.isFinite(w.y1)) return;
        const x0 = Math.min(w.x0, w.x1) * sx;
        const x1 = Math.max(w.x0, w.x1) * sx;
        const cx = (x0 + x1) / 2;
        const cy = vpRect ? ((w.y0 + w.y1) / 2) * sy : (pageH - (w.y0 + w.y1) / 2) * sy;
        positioned.push({ i, x0, x1, cx, cy, t: w.t.trim() });
        const dy = Math.abs(cy - rcy);
        const dx = rcx < x0 ? (x0 - rcx) : (rcx > x1 ? (rcx - x1) : 0);
        if (dy <= 30 && (!best || dy < best.dy - 2 || (Math.abs(dy - best.dy) <= 2 && dx < best.dx))) {
          best = { dy, dx, y: cy, anchorX: cx };
        }
      });
      if (best) {
        const sameLine = positioned.filter((w) => Math.abs(w.cy - best.y) <= 6)
          .sort((x, y) => x.x0 - y.x0 || x.i - y.i);
        // Group same-line words into contiguous column segments (gutter > 45pt splits columns)
        const segments = [];
        for (const w of sameLine) {
          const prevSeg = segments[segments.length - 1];
          if (!prevSeg || (w.x0 - prevSeg.maxX) > 45) {
            segments.push({ words: [w], minX: w.x0, maxX: w.x1 });
          } else {
            prevSeg.words.push(w);
            if (w.x1 > prevSeg.maxX) prevSeg.maxX = w.x1;
          }
        }
        let chosen = segments[0] || null;
        if (segments.length > 1) {
          let bestSegDist = Infinity;
          for (const seg of segments) {
            const dist = rcx < seg.minX ? (seg.minX - rcx) : (rcx > seg.maxX ? (rcx - seg.maxX) : 0);
            if (dist < bestSegDist) { bestSegDist = dist; chosen = seg; }
          }
        }
        const line = (chosen ? chosen.words : sameLine)
          .map((w) => w.t).join(' ').replace(/\s+/g, ' ').slice(0, 300);
        if (line) { a.nearText = line; a.nearFrom = 'scan reading'; filled++; }
      }
    }
  }
  return filled;
}

// items: outline items with { id, kind, text, full?, alt?, caption?, firstRow?, level? }. Returns the best element or null.
function matchToOutline(text, items) {
  const toks = keyWords(text);
  if (!toks.length || !Array.isArray(items)) return null;
  const phrase = ' ' + toks.join(' ') + ' ';
  const nonSpaceScript = /[\u1780-\u17FF\u0E00-\u0E7F\u0E80-\u0EFF\u3040-\u30FF\u4E00-\u9FFF]/.test(phrase);
  const compactPhrase = nonSpaceScript ? toks.join('') : '';
  const scoreItem = (it) => {
    const body = keyWords([it.full || it.text, it.alt, it.caption, it.firstRow].filter((x) => typeof x === 'string').join(' '));
    if (!body.length) return null;
    const joined = ' ' + body.join(' ') + ' ';
    if (joined.includes(phrase)) return 2 + 1 / (1 + body.length); // contains the whole phrase: the smallest such element wins
    if (compactPhrase.length >= 4 && body.join('').includes(compactPhrase)) return 2 + 1 / (1 + body.length);
    const have = new Set(body);
    // Heal PDF kerning/ligature word splits ("Estimad as" -> "estimadas", "poss í vel" -> "possível")
    // when adjacent pieces combine into an actual word in the target element.
    const healed = [];
    let matched = 0;
    for (let i = 0; i < toks.length;) {
      if (i + 2 < toks.length && (!have.has(toks[i]) || !have.has(toks[i + 1]) || !have.has(toks[i + 2]))) {
        const tri = toks[i] + toks[i + 1] + toks[i + 2];
        if (have.has(tri)) { healed.push(tri); matched += 3; i += 3; continue; }
      }
      if (i + 1 < toks.length && (!have.has(toks[i]) || !have.has(toks[i + 1]))) {
        const bi = toks[i] + toks[i + 1];
        if (have.has(bi)) { healed.push(bi); matched += 2; i += 2; continue; }
      }
      if (have.has(toks[i])) matched += 1;
      healed.push(toks[i]);
      i += 1;
    }
    if (healed.length !== toks.length && joined.includes(' ' + healed.join(' ') + ' ')) {
      return 2 + 1 / (1 + body.length);
    }
    const share = matched / toks.length;
    if (share < 0.6) return null;
    return share + 1e-4 / (1 + body.length); // prefer the smallest element on equal token share
  };
  // Score real content elements before container landmarks (<main>, <nav>, etc.) so a landmark
  // carrying the whole document's text cannot outscore the actual paragraph/heading/list item.
  const pickBest = (candidates) => {
    let best = null;
    for (const it of candidates) {
      if (!it || !it.id) continue;
      const score = scoreItem(it);
      if (score !== null && (!best || score > best.score)) best = { score, it };
    }
    return best;
  };
  const best = pickBest(items.filter((it) => it && it.kind !== 'landmark'))
    || pickBest(items.filter((it) => it && it.kind === 'landmark'));
  if (!best) return null;
  const it = best.it;
  return {
    id: it.id, kind: it.kind, ...(it.level ? { level: it.level } : {}),
    text: String(it.text || it.alt || it.caption || it.firstRow || '').slice(0, 160),
    match: best.score >= 2 ? 'contains the marked words' : 'shares most of the marked words',
  };
}

// A comment placed ON a picture: the image whose source crop (page fractions, origin top-left) holds the comment's centre
// (PDF space, origin bottom-left). The smallest such crop wins. items carry { kind: 'image', crop } from the outline.
function matchImage(a, items) {
  if (!a || !Array.isArray(a.rect) || a.rect.length < 4 || !a.rect.slice(0, 4).every(Number.isFinite)
    || !Number.isFinite(a.pageW) || !(a.pageW > 0) || !Number.isFinite(a.pageH) || !(a.pageH > 0) || !Array.isArray(items)) return null;
  let fx, fy;
  if (validViewportTransform(a.viewportTransform)) {
    const vr = projectPdfRectToViewport(a.rect, a.viewportTransform);
    fx = ((vr[0] + vr[2]) / 2) / a.pageW;
    fy = ((vr[1] + vr[3]) / 2) / a.pageH;
  } else {
    fx = ((a.rect[0] + a.rect[2]) / 2) / a.pageW;
    fy = 1 - ((a.rect[1] + a.rect[3]) / 2) / a.pageH;
  }
  let best = null;
  for (const it of items) {
    const c = it && it.kind === 'image' && it.crop;
    if (!c || c.page !== a.page || !Number.isFinite(c.x0) || !Number.isFinite(c.x1) || !Number.isFinite(c.y0) || !Number.isFinite(c.y1)
      || !(c.x1 > c.x0) || !(c.y1 > c.y0) || fx < c.x0 || fx > c.x1 || fy < c.y0 || fy > c.y1) continue;
    const area = (c.x1 - c.x0) * (c.y1 - c.y0);
    if (!best || area < best.area) best = { area, it };
  }
  if (!best) return null;
  const it = best.it;
  return { id: it.id, kind: 'image', text: String(it.alt || it.caption || it.source || '').slice(0, 160), alt: it.alt === undefined ? null : it.alt, match: 'the comment sits on this picture' };
}

module.exports = { fillFromScanReading, matchToOutline, matchImage, keyWords };
