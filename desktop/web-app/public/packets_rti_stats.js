// Descriptive field-study statistics. No inferred risk threshold or placement.
(function (root) {
  'use strict';
  const mean = a => a.length ? a.reduce((s, x) => s + x, 0) / a.length : null;
  const sumSq = (a, center) => a.reduce((s, x) => s + (x - center) ** 2, 0);
  const levels = [0.10, 0.25, 0.50, 0.75, 0.90];
  function quantile(sorted, p) {
    if (!sorted.length) return null;
    return scoreAt(sorted, (sorted.length - 1) * p);
  }
  function scoreAt(sorted, at) {
    if (at < 0 || at > sorted.length - 1) return null;
    const lo = Math.floor(at);
    // Eliminate floating-point dust before matching tied scores to landmarks.
    return Number((sorted[lo] + (at - lo) * (sorted[Math.ceil(at)] - sorted[lo])).toFixed(8));
  }
  function distribution(values, lower = false) {
    if (!values.every(Number.isFinite)) throw new Error('Scores must be finite numbers.');
    const a = values.slice().sort((x, y) => lower ? y - x : x - y);
    const n = a.length, avg = mean(a);
    return { n, mean: avg, sd: n > 1 ? Math.sqrt(sumSq(a, avg) / (n - 1)) : null,
      marks: levels.map(p => quantile(a, p)), ranges: levels.map(p => quantileBounds(a, p)) };
  }
  // Show the difference between a strict and inclusive comparison at a
  // landmark. Never split tied students to force the expected percentage.
  function landmarkReview(records, sites, lower = false) {
    const sizes = new Map(sites.map(site => [site, 0]));
    for (const r of records) {
      if (!sizes.has(r.site) || !Number.isFinite(r.score)) throw new Error('Check the participating sites and scores.');
      sizes.set(r.site, sizes.get(r.site) + 1);
    }
    if (records.length < 10) return null;
    const sorted = records.slice().sort((a, b) => lower ? b.score - a.score : a.score - b.score);
    const scores = sorted.map(r => r.score);
    const rows = levels.map(p => {
      const score = quantile(scores, p);
      const weaker = scores.filter(v => lower ? v > score : v < score).length;
      const equal = scores.filter(v => v === score).length;
      return { label: 'P' + Math.round(p * 100), score, weaker, equal, inclusive: weaker + equal };
    });
    // The range only describes how the enrolled sites influence this
    // distribution. Do not identify a site or estimate a confidence limit.
    let ranges = null;
    if (sizes.size > 1 && [...sizes.values()].every(n => n >= 10 && scores.length - n >= 10)) {
      const low = levels.map(() => Infinity), high = levels.map(() => -Infinity);
      for (const site of sizes.keys()) {
        const remaining = sorted.filter(r => r.site !== site).map(r => r.score);
        levels.forEach((p, i) => {
          const mark = quantile(remaining, p);
          low[i] = Math.min(low[i], mark);
          high[i] = Math.max(high[i], mark);
        });
      }
      ranges = low.map((v, i) => [v, high[i]]);
    }
    return { n: scores.length, sites: sizes.size, rows, ranges };
  }
  // Equal-tail binomial inversion for order statistics. Relative weights
  // start at the mode to avoid underflow for large cohorts. An unobserved
  // endpoint is unbounded, never silently replaced by the sample extreme.
  function quantileBounds(sorted, p) {
    const n = sorted.length, mode = Math.floor((n + 1) * p);
    const w = new Float64Array(n + 1);
    w[mode] = 1;
    for (let k = mode; k > 0; k--) w[k - 1] = w[k] * k * (1 - p) / ((n - k + 1) * p);
    for (let k = mode; k < n; k++) w[k + 1] = w[k] * (n - k) * p / ((k + 1) * (1 - p));
    const tail = w.reduce((a, b) => a + b, 0) * 0.025;
    let l = 0, h = n, sum = 0;
    while (sum + w[l] <= tail) sum += w[l++];
    sum = 0;
    while (sum + w[h] <= tail) sum += w[h--];
    return l > 0 && h < n ? [sorted[l - 1], sorted[h]] : null;
  }
  // A finite-roster sensitivity check, separate from sampling uncertainty.
  // Place every missing student at one end of the performance order, then
  // the other. An endpoint using even one unavailable score stays unknown.
  function missingScenarios(values, eligible, lower = false) {
    if (!Number.isInteger(eligible) || eligible < values.length || !values.every(Number.isFinite)) {
      throw new Error('Check the eligible count and observed scores.');
    }
    const sorted = values.slice().sort((a, b) => lower ? b - a : a - b);
    const missing = eligible - values.length;
    const at = offset => levels.map(p => scoreAt(sorted, (eligible - 1) * p - offset));
    return { missing, weaker: at(missing), stronger: at(0) };
  }
  const referenceMinimum = size => Math.max(100, Math.ceil(size * 8 / 10));
  function planSample(size, completion, match, risk, sensitivity, specificity = 80, share = 100) {
    if (!Number.isInteger(size) || size < 1 || size > 4998 ||
        ![completion, match, risk, sensitivity, specificity, share].every(p => Number.isFinite(p) && p >= 0 && p <= 100)) {
      throw new Error('Use a roster of 1–4,998 and percentages from 0 through 100.');
    }
    const n = Math.round(size * completion / 100);
    const paired = Math.round(n * match / 100);
    const evaluated = Math.round(paired * share / 100);
    const positive = Math.round(evaluated * risk / 100), negative = evaluated - positive;
    const p = sensitivity / 100, q = specificity / 100;
    const required = (prob, prevalence) => completion && match && share && prevalence > 0 && prevalence < 100 && prob > 0 && prob < 1 ?
      [10, 5].map(margin => {
        const cases = Math.ceil(1.95996398454 ** 2 * prob * (1 - prob) / (margin / 100) ** 2);
        const matched = Math.ceil(Math.ceil(cases * 100 / prevalence) * 100 / share);
        return { margin, cases, matched, invite: Math.ceil(matched * 10000 / (completion * match)) };
      }) : [];
    return { n, paired, evaluated, positive, negative, localMinimum: referenceMinimum(size),
      targets: required(p, risk), specificityTargets: required(q, 100 - risk),
      found: proportion(Math.round(positive * p), positive), cleared: proportion(Math.round(negative * q), negative) };
  }
  function proportion(k, n) {
    if (!n) return null;
    const z = 1.95996398454, p = k / n, u = z * z / n;
    const half = z * Math.sqrt(p * (1 - p) / n + u / (4 * n));
    return { k, n, estimate: p, lo: Math.max(0, (p + u / 2 - half) / (1 + u)),
      hi: Math.min(1, (p + u / 2 + half) / (1 + u)) };
  }
  function regression(pairs) {
    const n = pairs.length;
    if (n < 2 || pairs.some(([x, y]) => !Number.isFinite(x) || !Number.isFinite(y))) return null;
    const a = pairs.map(p => p[0]), b = pairs.map(p => p[1]);
    const x = mean(a), y = mean(b), xx = sumSq(a, x), yy = sumSq(b, y);
    if (!xx) return null;
    const xy = pairs.reduce((s, [u, v]) => s + (u - x) * (v - y), 0);
    const slope = xy / xx;
    const r = yy ? Math.max(-1, Math.min(1, xy / Math.sqrt(xx * yy))) : null;
    const half = n > 3 && r !== null && Math.abs(r) < 1 ? 1.95996398454 / Math.sqrt(n - 3) : null;
    return { n, slope, intercept: y - x * slope, r,
      ci: half === null ? null : [Math.tanh(Math.atanh(r) - half), Math.tanh(Math.atanh(r) + half)],
      slopeSE: n > 2 ? Math.sqrt(Math.max(0, yy - xy * slope) / ((n - 2) * xx)) : null };
  }
  function agreement(pairs) {
    const n = pairs.length;
    if (n < 2) return null;
    const diff = pairs.map(([a, b]) => b - a);
    const x = pairs.map(p => p[0]), y = pairs.map(p => p[1]);
    const mx = mean(x), my = mean(y);
    const cov = pairs.reduce((s, [a, b]) => s + (a - mx) * (b - my), 0);
    const den = sumSq(x, mx) + sumSq(y, my) + n * (mx - my) ** 2;
    return { n, regression: regression(pairs), shift: mean(diff), mad: mean(diff.map(Math.abs)),
      exact: proportion(diff.filter(v => v === 0).length, n),
      concordance: den ? 2 * cov / den : null };
  }
  // Tied scores enter together. The trapezoid areas award half credit to ties.
  function classification(rows, cut, lower) {
    if (!Number.isFinite(cut) || !rows.every(r => Number.isFinite(r.score) && [0, 1].includes(r.risk))) {
      throw new Error('Use a prespecified numeric cut and binary outcomes.');
    }
    const counts = new Map();
    let tp = 0, tn = 0, fp = 0, fn = 0;
    for (const { score, risk } of rows) {
      const pair = counts.get(score) || [0, 0];
      pair[risk]++;
      counts.set(score, pair);
      if (lower ? score >= cut : score <= cut) { if (risk) tp++; else fp++; }
      else if (risk) fn++; else tn++;
    }
    const pos = tp + fn, neg = fp + tn;
    const roc = [{ fpr: 0, tpr: 0, cut: null }];
    const cases = [], controls = [];
    let area = 0, left = 0, above = 0;
    if (pos && neg) {
      for (const value of [...counts.keys()].sort((a, b) => lower ? b - a : a - b)) {
        const [no, yes] = counts.get(value);
        // Per-case and per-control placement values for DeLong variance.
        // Tied pairs count as half a win in both sets of placements.
        for (let i = 0; i < yes; i++) cases.push((neg - left - no / 2) / neg);
        for (let i = 0; i < no; i++) controls.push((above + yes / 2) / pos);
        area += no * (above + yes / 2);
        left += no;
        above += yes;
        roc.push({ cut: value, fpr: left / neg, tpr: above / pos });
      }
    }
    const auc = pos && neg ? area / (pos * neg) : null;
    const variance = pos > 1 && neg > 1 ? sumSq(cases, auc) / (pos * (pos - 1)) +
      sumSq(controls, auc) / (neg * (neg - 1)) : 0;
    const half = 1.95996398454 * Math.sqrt(variance);
    const aucCI = half ? [Math.max(0, auc - half), Math.min(1, auc + half)] : null;
    return { n: rows.length, tp, tn, fp, fn, auc, aucCI, roc,
      sensitivity: proportion(tp, pos), specificity: proportion(tn, neg),
      ppv: proportion(tp, tp + fp), npv: proportion(tn, tn + fn) };
  }
  const day = date => Date.parse(date + 'T00:00:00Z') / 86400000;
  function growth(rows) {
    const ordered = rows.slice().sort((a, b) => a.date.localeCompare(b.date));
    if (!ordered.length) return { n: 0, span: 0, fit: null, regular: false };
    const start = day(ordered[0].date);
    const pts = ordered.map(r => [(day(r.date) - start) / 7, r.score]);
    const span = pts[pts.length - 1][0];
    return { n: pts.length, span, fit: pts.length >= 6 && span >= 4 ? regression(pts) : null,
      regular: pts.length >= 10 && span >= 20 && pts.slice(1).every(([x], i) => x - pts[i][0] >= 0.5 && x - pts[i][0] <= 3) };
  }
  const api = { day, mean, distribution, landmarkReview, missingScenarios, referenceMinimum, planSample, proportion, regression, agreement, classification, growth };
  root.AlloRTIStats = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})(typeof window === 'object' ? window : globalThis);
