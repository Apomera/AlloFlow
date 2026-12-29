'use strict';
// A person's corrections, carried onto a scan's word boxes (2026-11-08; pdf_finalize_edited_html).
//
// The tagged PDF of a scan draws its invisible text from the run's machine reading: each word at its printed position. When a
// person corrects a misread word in the accessible version, the tags read the correction but search and copy would still find
// the misread form. carryCorrectionsOntoReading finds, page by page and in order, the stretch of the edited text each page's
// words line up with, then lets `align` (the pipeline's _alloAlignVisionOntoOcrWords, via pipeline.alignReadingOntoOcrWords)
// put that stretch onto the page's boxes under its own guards: anchors on both sides, words that resemble each other, and
// numbers kept on the review list. A page that does not line up well is left as the machine read it.
//
// Self-contained (no closure over this module): the driver sends its source into the page; tests call it with the aligner
// sliced from the pipeline source.
function carryCorrectionsOntoReading(pages, editedText, align) {
  const stats = { pagesWithBoxes: 0, pagesCorrected: 0, wordsReplaced: 0, corrections: [], skipped: [] };
  if (!Array.isArray(pages) || typeof editedText !== 'string' || typeof align !== 'function') return { pages, stats };
  const key = (t) => String(t || '').replace(/[\u00AD\u200B\u200C\u200D\uFEFF\uFE70-\uFE72\uFE74\uFE76-\uFE7F]/g, '').normalize('NFKC').replace(/[\u0591-\u05C7\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E4\u06E7\u06E8\u06EA-\u06ED]/g, '').toLowerCase().replace(/[‘’ʼ]/g, "'").replace(/[^\p{L}\p{M}\p{N}]/gu, '');
  const edited = editedText.split(/\s+/).filter((t) => key(t));
  const ek = edited.map(key);
  // LCS of two key lists; returns matched index pairs in order. Bounded by the caller.
  const lcs = (A, B) => {
    const n = A.length, m = B.length, W = m + 1, d = new Uint16Array((n + 1) * W);
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) d[i * W + j] = A[i] === B[j] ? d[(i + 1) * W + j + 1] + 1 : Math.max(d[(i + 1) * W + j], d[i * W + j + 1]);
    const pairs = [];
    for (let i = 0, j = 0; i < n && j < m;) {
      if (A[i] === B[j] && d[i * W + j] === d[(i + 1) * W + j + 1] + 1) { pairs.push([i, j]); i++; j++; } else if (d[(i + 1) * W + j] >= d[i * W + j + 1]) i++; else j++;
    }
    return pairs;
  };
  // Expand any previously merged multi-word OCR boxes ("New York") into single-word boxes
  // proportionally across [x0, x1] so Pass 1 LCS and Pass 2 align() token keys line up 1:1.
  const expandMultiWordBoxes = (wordList) => {
    const expanded = [];
    for (const w of wordList) {
      if (!w || typeof w.t !== 'string') { expanded.push(w); continue; }
      const toks = w.t.trim().split(/\s+/).filter(Boolean);
      if (toks.length <= 1) { expanded.push(w); continue; }
      const totalChars = toks.reduce((s, tk) => s + Math.max(1, tk.length), 0);
      const hasGeom = Number.isFinite(w.x0) && Number.isFinite(w.x1) && w.x1 > w.x0;
      const width = hasGeom ? (w.x1 - w.x0) : 0;
      let acc = 0;
      for (const tk of toks) {
        const len = Math.max(1, tk.length);
        const startFrac = acc / totalChars;
        acc += len;
        const endFrac = acc / totalChars;
        expanded.push(Object.assign({}, w, {
          t: tk,
          ...(hasGeom ? { x0: w.x0 + width * startFrac, x1: w.x0 + width * endFrac } : {}),
        }));
      }
    }
    return expanded;
  };
  const pageNo = (page, pi) => (page && Number.isInteger(page.pageNum) ? page.pageNum : pi + 1);
  // Pass 1: where each page's words sit in the edited text (in order; a page that does not line up is skipped).
  const placed = [];
  const expandedByPage = new Map();
  let cursor = 0;
  let skippedBudget = 0;
  pages.forEach((page, pi) => {
    if (!page || !Array.isArray(page.words) || !page.words.length) return;
    stats.pagesWithBoxes++;
    const pageWords = expandMultiWordBoxes(page.words);
    expandedByPage.set(pi, pageWords);
    const pk = pageWords.map((w) => key(w && w.t)).filter(Boolean);
    if (!pk.length) return;
    const maxSpanForDp = Math.max(0, Math.floor(12e6 / (pk.length + 1)) - 1);
    const desiredSpan = pk.length * 2 + 400 + skippedBudget * 2;
    const span = Math.min(ek.length - cursor, desiredSpan, maxSpanForDp);
    if (span <= 0 || (pk.length + 1) * (span + 1) > 12e6) {
      stats.skipped.push({ page: pageNo(page, pi), reason: span <= 0 ? 'no edited text left to match' : 'page too large to line up' });
      skippedBudget += pk.length;
      return;
    }
    const pairs = lcs(pk, ek.slice(cursor, cursor + span));
    const minPairs = Math.max(3, pk.length * 0.5);
    if (pairs.length < minPairs) {
      stats.skipped.push({ page: pageNo(page, pi), reason: 'under half of its words line up with the edited text' });
      skippedBudget += pk.length;
      return;
    }
    // Trim isolated boundary outliers (e.g. a removed page footer word matching deep inside the next page)
    // so cursor never jumps past the next page's content.
    const maxEdgeGap = Math.max(80, pk.length);
    let loIdx = 0, hiIdx = pairs.length - 1;
    while (hiIdx - loIdx + 1 > minPairs && (pairs[hiIdx][1] - pairs[hiIdx - 1][1]) > maxEdgeGap) hiIdx--;
    while (hiIdx - loIdx + 1 > minPairs && (pairs[loIdx + 1][1] - pairs[loIdx][1]) > maxEdgeGap) loIdx++;
    const first = cursor + pairs[loIdx][1], last = cursor + pairs[hiIdx][1];
    placed.push({ pi, first, last });
    cursor = last + 1;
    skippedBudget = 0;
  });
  // Pass 2: each page's stretch reaches back to where the previous page ended and on to where the next begins (at most 20
  // words each way), so a misread first or last word (often a heading at the top of a page) has its correction in reach.
  // Sentinel words on both ends give those edge words an anchor on each side, as the aligner requires; they are removed after.
  const S0 = 'qqallocarrystartqq', S1 = 'qqallocarryendqq';
  const out = pages.slice();
  placed.forEach((p, k) => {
    const page = pages[p.pi];
    const pageWords = expandedByPage.get(p.pi) || page.words;
    const lo = Math.max(k > 0 ? placed[k - 1].last + 1 : 0, p.first - 20);
    const hi = Math.min(k + 1 < placed.length ? placed[k + 1].first - 1 : ek.length - 1, p.last + 20);
    const w0 = pageWords[0], wn = pageWords[pageWords.length - 1];
    const words = [Object.assign({}, w0, { t: S0, c: 100, _carrySentinel: true })].concat(pageWords, [Object.assign({}, wn, { t: S1, c: 100, _carrySentinel: true })]);
    let res = null;
    // The aligner rewrites its "OCR text" around the boxes, so it is given the box words themselves: a saved page text is
    // often another reading (the vision transcription) whose words are not the boxes' words.
    try { res = align(words, words.map((w) => w.t).join(' '), [S0].concat(edited.slice(lo, hi + 1), [S1]).join(' ')); } catch (_) { res = null; }
    if (!res || !Array.isArray(res.words)) { stats.skipped.push({ page: pageNo(page, p.pi), reason: 'the aligner did not trust the match' }); return; }
    const newWords = res.words.filter((w) => !(w && w._carrySentinel)).map((w) => { const c = Object.assign({}, w); delete c._carrySentinel; return c; });
    const changed = newWords.length !== pageWords.length || newWords.some((w, i) => !pageWords[i] || w.t !== pageWords[i].t);
    if (!changed) return;
    const list = (res.stats && Array.isArray(res.stats.corrections)) ? res.stats.corrections : [];
    stats.pagesCorrected++;
    stats.wordsReplaced += (res.stats && Number.isInteger(res.stats.correctionCount)) ? res.stats.correctionCount : list.length;
    for (const c of list) if (stats.corrections.length < 200) stats.corrections.push({ page: pageNo(page, p.pi), from: String(c.from || ''), to: String(c.to || '') });
    // The page text stays as saved (it decides which pages hold text and which script font is embedded); only the boxes change.
    out[p.pi] = Object.assign({}, page, { words: newWords });
  });
  return { pages: out, stats };
}

module.exports = { carryCorrectionsOntoReading };
