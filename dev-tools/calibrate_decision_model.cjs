#!/usr/bin/env node
'use strict';

/**
 * AlloFlow Wave 36 — Decision Model Calibration Backtester.
 *
 * Evaluates DecisionModelAdapter.evaluateDecisions() against a blind benchmark
 * manifest (default: tests/fixtures/messy_pdf_benchmark/manifest.json), computing
 * Brier Score, Expected Calibration Error (ECE), per-bin reliability tables, and
 * empirical 3-zone confidence thresholds (reject / human review / accept).
 *
 * Governance: Strictly offline unless --enable-live is explicitly passed with a
 * supported API key for non-FERPA documents. Advisory only; complianceClaim: false.
 *
 * Usage:
 *   node dev-tools/calibrate_decision_model.cjs
 *     [--benchmark <manifest.json>] [--provider offline|gemini|openai]
 *     [--enable-live] [--bins 10] [--json] [--markdown] [--help]
 */

const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const MAX_CALIBRATION_TEXT_BYTES = 32 * 1024 * 1024;

function safeJsonReviver(key, value) {
  if (key === '__proto__' || key === 'constructor' || key === 'prototype') return undefined;
  return value;
}

function readBoundedUtf8NoFollow(filePath, maxBytes = MAX_CALIBRATION_TEXT_BYTES) {
  const ls = fs.lstatSync(filePath);
  if (ls.isSymbolicLink() || !ls.isFile() || ls.size > maxBytes) {
    throw new Error(`Refusing symlink, non-regular, or oversized calibration file: ${path.basename(String(filePath))}`);
  }
  const fd = fs.openSync(filePath, fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW || 0));
  try {
    const st = fs.fstatSync(fd);
    if (!st.isFile() || st.size > maxBytes) {
      throw new Error(`Refusing non-regular or oversized calibration file after open: ${path.basename(String(filePath))}`);
    }
    return fs.readFileSync(fd, 'utf8');
  } finally {
    fs.closeSync(fd);
  }
}

const REPO_ROOT = path.resolve(__dirname, '..');
const DEFAULT_BENCHMARK = path.join(REPO_ROOT, 'tests', 'fixtures', 'messy_pdf_benchmark', 'manifest.json');
const DecisionModelAdapter = require('../desktop/mcp/decision_model_adapter.cjs');

function round6(n) {
  return Number(n.toFixed(6));
}

function normalizePredList(predictions) {
  if (!Array.isArray(predictions)) return [];
  const out = [];
  for (const item of predictions) {
    if (!item || typeof item !== 'object') continue;
    const p = Number(item.probability);
    const y = item.label === true ? 1 : item.label === false ? 0 : Number(item.label);
    if (!Number.isFinite(p) || p < 0 || p > 1) continue;
    if (y !== 0 && y !== 1) continue;
    out.push({ probability: p, label: y });
  }
  return out;
}

/**
 * Computes Brier Score = mean((p_i - y_i)^2). Lower is better (0 = perfect, 0.25 = coin flip).
 */
function computeBrierScore(predictions) {
  const rows = normalizePredList(predictions);
  if (rows.length === 0) return null;
  let sum = 0;
  for (const r of rows) {
    const diff = r.probability - r.label;
    sum += diff * diff;
  }
  return round6(sum / rows.length);
}

/**
 * Computes Expected Calibration Error (ECE) and per-bin reliability statistics.
 */
function computeECE(predictions, numBins = 10) {
  const rows = normalizePredList(predictions);
  const binCount = Math.max(2, Math.min(50, Math.floor(Number(numBins) || 10)));
  const bins = [];
  for (let i = 0; i < binCount; i++) {
    bins.push({
      binIndex: i,
      lower: round6(i / binCount),
      upper: round6((i + 1) / binCount),
      count: 0,
      sumProb: 0,
      sumLabel: 0,
    });
  }
  if (rows.length === 0) {
    return {
      ece: null,
      count: 0,
      numBins: binCount,
      bins: bins.map((b) => ({
        binIndex: b.binIndex,
        lower: b.lower,
        upper: b.upper,
        count: 0,
        avgConfidence: null,
        avgAccuracy: null,
        gap: null,
      })),
    };
  }

  for (const r of rows) {
    let idx = Math.floor(r.probability * binCount);
    if (idx >= binCount) idx = binCount - 1;
    if (idx < 0) idx = 0;
    bins[idx].count += 1;
    bins[idx].sumProb += r.probability;
    bins[idx].sumLabel += r.label;
  }

  let ece = 0;
  const formatted = bins.map((b) => {
    if (b.count === 0) {
      return {
        binIndex: b.binIndex,
        lower: b.lower,
        upper: b.upper,
        count: 0,
        avgConfidence: null,
        avgAccuracy: null,
        gap: null,
      };
    }
    const avgConf = b.sumProb / b.count;
    const avgAcc = b.sumLabel / b.count;
    const gap = Math.abs(avgConf - avgAcc);
    ece += (b.count / rows.length) * gap;
    return {
      binIndex: b.binIndex,
      lower: b.lower,
      upper: b.upper,
      count: b.count,
      avgConfidence: round6(avgConf),
      avgAccuracy: round6(avgAcc),
      gap: round6(gap),
    };
  });

  return { ece: round6(ece), count: rows.length, numBins: binCount, bins: formatted };
}

/**
 * Recommends empirical 3-zone confidence thresholds (reject <= low < review < high <= accept)
 * targeting >= targetPrecision in accept and reject zones while minimizing unnecessary review.
 */
function recommendThresholds(predictions, targetPrecision = 0.90) {
  const rows = normalizePredList(predictions);
  const target = Number.isFinite(Number(targetPrecision))
    ? Math.max(0.5, Math.min(1.0, Number(targetPrecision)))
    : 0.90;

  if (rows.length < 5) {
    return {
      lowThreshold: 0.08,
      highThreshold: 0.95,
      targetPrecision: target,
      acceptZoneCount: 0,
      acceptZonePrecision: null,
      rejectZoneCount: 0,
      rejectZoneNpv: null,
      reviewZoneCount: rows.length,
      reviewRatePct: rows.length ? 100 : 0,
      basis: 'conservative_default_insufficient_samples',
    };
  }

  let bestHigh = 0.95;
  let bestHighStats = { count: 0, precision: null };
  for (let h = 50; h <= 98; h += 2) {
    const th = h / 100;
    const accepted = rows.filter((r) => r.probability >= th);
    if (accepted.length === 0) continue;
    const tp = accepted.filter((r) => r.label === 1).length;
    const prec = tp / accepted.length;
    if (prec >= target && accepted.length >= bestHighStats.count) {
      bestHigh = th;
      bestHighStats = { count: accepted.length, precision: round6(prec) };
      break; // lowest threshold hitting target precision maximizes auto-accept coverage
    }
  }

  let bestLow = 0.08;
  let bestLowStats = { count: 0, npv: null };
  for (let l = 50; l >= 2; l -= 2) {
    const tl = l / 100;
    if (tl >= bestHigh) continue;
    const rejected = rows.filter((r) => r.probability <= tl);
    if (rejected.length === 0) continue;
    const tn = rejected.filter((r) => r.label === 0).length;
    const npv = tn / rejected.length;
    if (npv >= target && rejected.length >= bestLowStats.count) {
      bestLow = tl;
      bestLowStats = { count: rejected.length, npv: round6(npv) };
      break; // highest low threshold hitting target NPV maximizes auto-reject coverage
    }
  }

  const acceptCount = rows.filter((r) => r.probability >= bestHigh).length;
  const rejectCount = rows.filter((r) => r.probability <= bestLow).length;
  const reviewCount = Math.max(0, rows.length - acceptCount - rejectCount);
  const acceptTp = rows.filter((r) => r.probability >= bestHigh && r.label === 1).length;
  const rejectTn = rows.filter((r) => r.probability <= bestLow && r.label === 0).length;

  return {
    lowThreshold: round6(bestLow),
    highThreshold: round6(bestHigh),
    targetPrecision: target,
    acceptZoneCount: acceptCount,
    acceptZonePrecision: acceptCount > 0 ? round6(acceptTp / acceptCount) : null,
    rejectZoneCount: rejectCount,
    rejectZoneNpv: rejectCount > 0 ? round6(rejectTn / rejectCount) : null,
    reviewZoneCount: reviewCount,
    reviewRatePct: round6((reviewCount / rows.length) * 100),
    basis: bestHighStats.count > 0 || bestLowStats.count > 0 ? 'empirical_backtest' : 'conservative_fallback_target_unmet',
  };
}

function resolveDocPath(rawPath, repoRoot) {
  if (!rawPath || typeof rawPath !== 'string') return null;
  return path.isAbsolute(rawPath) ? rawPath : path.resolve(repoRoot, rawPath);
}

function escapeXml(str) {
  return String(str == null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function clampUnitOpen(p) {
  const eps = 1e-6;
  return Math.min(1 - eps, Math.max(eps, p));
}

function logit(p) {
  const c = clampUnitOpen(p);
  return Math.log(c / (1 - c));
}

function sigmoid(z) {
  const cz = Math.max(-30, Math.min(30, z));
  return 1 / (1 + Math.exp(-cz));
}

/**
 * Applies Platt / temperature scaling: sigmoid(logit(p) / T + b).
 * Returns uncalibrated clamped p if params are invalid or identity.
 */
function applyTemperatureScaling(prob, params) {
  const p = Number(prob);
  if (!Number.isFinite(p) || p < 0 || p > 1) return null;
  if (!params || typeof params !== 'object') return round6(p);
  const T = Number(params.temperature);
  const b = Number(params.bias);
  if (!Number.isFinite(T) || T < 0.25 || T > 4.0 || !Number.isFinite(b) || b < -2.0 || b > 2.0) {
    return round6(p);
  }
  return round6(sigmoid(logit(p) / T + b));
}

function computeBinaryNll(rows, T, b) {
  if (!rows.length) return null;
  const reg = 1e-4 * (Math.log(T) * Math.log(T) + b * b);
  let sum = 0;
  for (const r of rows) {
    const q = clampUnitOpen(sigmoid(logit(r.probability) / T + b));
    sum += -(r.label * Math.log(q) + (1 - r.label) * Math.log(1 - q));
  }
  return sum / rows.length + reg;
}

/**
 * Deterministically fits Platt / temperature scaling parameters minimizing
 * regularized binary NLL over T in [0.25, 4.0] and bias b in [-2.0, 2.0].
 */
function fitTemperatureCalibration(predictions, numBins = 10) {
  const rows = normalizePredList(predictions);
  const preBrier = computeBrierScore(rows);
  const preEceRes = computeECE(rows, numBins);
  if (rows.length < 5) {
    return {
      method: 'identity_insufficient_samples',
      temperature: 1,
      bias: 0,
      sampleCount: rows.length,
      applied: false,
      preNll: rows.length ? round6(computeBinaryNll(rows, 1, 0)) : null,
      postNll: rows.length ? round6(computeBinaryNll(rows, 1, 0)) : null,
      preBrier,
      postBrier: preBrier,
      preEce: preEceRes.ece,
      postEce: preEceRes.ece,
      calibratedBins: preEceRes.bins,
    };
  }

  let bestT = 1.0;
  let bestB = 0.0;
  let bestLoss = computeBinaryNll(rows, bestT, bestB);

  // Stage 1: deterministic coarse 2D grid over T in [0.25, 4.0] and b in [-2.0, 2.0]
  const tSteps = 25;
  const bSteps = 21;
  for (let ti = 0; ti <= tSteps; ti++) {
    const T = 0.25 + (3.75 * ti) / tSteps;
    for (let bi = 0; bi <= bSteps; bi++) {
      const b = -2.0 + (4.0 * bi) / bSteps;
      const loss = computeBinaryNll(rows, T, b);
      if (loss < bestLoss) {
        bestLoss = loss;
        bestT = T;
        bestB = b;
      }
    }
  }

  // Stage 2: two deterministic refinement passes (coordinate narrowing)
  let tSpan = 3.75 / tSteps;
  let bSpan = 4.0 / bSteps;
  for (let round = 0; round < 3; round++) {
    const tMin = Math.max(0.25, bestT - tSpan);
    const tMax = Math.min(4.0, bestT + tSpan);
    const bMin = Math.max(-2.0, bestB - bSpan);
    const bMax = Math.min(2.0, bestB + bSpan);
    for (let ti = 0; ti <= 12; ti++) {
      const T = tMin + ((tMax - tMin) * ti) / 12;
      for (let bi = 0; bi <= 12; bi++) {
        const b = bMin + ((bMax - bMin) * bi) / 12;
        const loss = computeBinaryNll(rows, T, b);
        if (loss < bestLoss) {
          bestLoss = loss;
          bestT = T;
          bestB = b;
        }
      }
    }
    tSpan = (tMax - tMin) / 4;
    bSpan = (bMax - bMin) / 4;
  }

  const params = { temperature: round6(bestT), bias: round6(bestB) };
  const calibratedRows = rows.map((r) => ({
    probability: applyTemperatureScaling(r.probability, params),
    label: r.label,
  }));
  const postBrier = computeBrierScore(calibratedRows);
  const postEceRes = computeECE(calibratedRows, numBins);
  const preNll = round6(computeBinaryNll(rows, 1.0, 0.0));
  const postNll = round6(computeBinaryNll(rows, params.temperature, params.bias));

  return {
    method: 'platt_temperature_scaling',
    temperature: params.temperature,
    bias: params.bias,
    sampleCount: rows.length,
    applied: true,
    preNll,
    postNll,
    preBrier,
    postBrier,
    preEce: preEceRes.ece,
    postEce: postEceRes.ece,
    calibratedBins: postEceRes.bins,
  };
}

/**
 * Renders an offline standalone, WCAG AA accessible SVG reliability diagram
 * comparing uncalibrated vs. Platt/temperature-scaled curves against y = x.
 */
function renderReliabilityDiagramSvg(bins, stats = {}) {
  const uncalBins = Array.isArray(bins) ? bins : [];
  const calBins = Array.isArray(stats.calibratedBins) ? stats.calibratedBins : [];
  const taskLabel = String(stats.task || 'needsRescue');
  const titleText = `Calibration Reliability Diagram: ${taskLabel}`;
  const preBrier = stats.preBrier != null ? stats.preBrier : stats.brierScore;
  const preEce = stats.preEce != null ? stats.preEce : stats.ece;
  const postBrier = stats.postBrier != null ? stats.postBrier : null;
  const postEce = stats.postEce != null ? stats.postEce : null;
  const nTotal = uncalBins.reduce((s, b) => s + (Number(b && b.count) || 0), 0);
  const maxBinCount = Math.max(1, ...uncalBins.map((b) => Number(b && b.count) || 0));

  const descParts = [
    `Reliability diagram for task ${taskLabel} across ${nTotal} samples.`,
    preBrier != null ? `Uncalibrated Brier score ${preBrier}.` : '',
    preEce != null ? `Uncalibrated ECE ${preEce}.` : '',
    postBrier != null ? `Calibrated Brier score ${postBrier}.` : '',
    postEce != null ? `Calibrated ECE ${postEce}.` : '',
    'Advisory diagnostic only; not a compliance certification.',
  ].filter(Boolean);

  const width = 680;
  const height = 430;
  const plotLeft = 72;
  const plotTop = 64;
  const plotW = 556;
  const plotH = 278;
  const plotBottom = plotTop + plotH;
  const xAt = (v) => (plotLeft + v * plotW).toFixed(2);
  const yAt = (v) => (plotBottom - v * plotH).toFixed(2);

  const gridLines = [];
  for (let i = 0; i <= 5; i++) {
    const val = i / 5;
    const x = xAt(val);
    const y = yAt(val);
    gridLines.push(`<line x1="${plotLeft}" y1="${y}" x2="${plotLeft + plotW}" y2="${y}" stroke="#cbd5e1" stroke-width="1"/>`);
    gridLines.push(`<line x1="${x}" y1="${plotTop}" x2="${x}" y2="${plotBottom}" stroke="#e2e8f0" stroke-width="1"/>`);
    gridLines.push(`<text x="${(plotLeft - 10).toFixed(1)}" y="${(Number(y) + 4).toFixed(1)}" text-anchor="end" font-size="11" fill="#334155">${val.toFixed(1)}</text>`);
    gridLines.push(`<text x="${x}" y="${(plotBottom + 18).toFixed(1)}" text-anchor="middle" font-size="11" fill="#334155">${val.toFixed(1)}</text>`);
  }

  const bars = uncalBins
    .filter((b) => b && b.count > 0)
    .map((b) => {
      const bx = plotLeft + b.lower * plotW + 1;
      const bw = Math.max(2, (b.upper - b.lower) * plotW - 2);
      const bh = (b.count / maxBinCount) * (plotH * 0.22);
      const by = plotBottom - bh;
      return `<rect x="${bx.toFixed(2)}" y="${by.toFixed(2)}" width="${bw.toFixed(2)}" height="${bh.toFixed(2)}" fill="#cbd5e1" opacity="0.55" stroke="#64748b" stroke-width="0.75"><title>Bin [${b.lower.toFixed(1)}, ${b.upper.toFixed(1)}]: n=${b.count}</title></rect>`;
    });

  const buildSeries = (seriesBins, color, markerKind) => {
    const pts = seriesBins
      .filter((b) => b && b.count > 0 && typeof b.avgConfidence === 'number' && typeof b.avgAccuracy === 'number')
      .map((b) => ({ x: Number(xAt(b.avgConfidence)), y: Number(yAt(b.avgAccuracy)), b }));
    if (!pts.length) return '';
    const poly = pts.map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(' ');
    const dash = markerKind === 'square' ? ' stroke-dasharray="6,3"' : '';
    const markers = pts.map((p) => {
      const label = `${markerKind === 'square' ? 'Calibrated' : 'Uncalibrated'} [${p.b.lower.toFixed(1)},${p.b.upper.toFixed(1)}] conf=${p.b.avgConfidence} acc=${p.b.avgAccuracy} n=${p.b.count}`;
      if (markerKind === 'square') {
        return `<rect x="${(p.x - 4.5).toFixed(2)}" y="${(p.y - 4.5).toFixed(2)}" width="9" height="9" fill="${color}" stroke="#ffffff" stroke-width="1.5"><title>${escapeXml(label)}</title></rect>`;
      }
      return `<circle cx="${p.x.toFixed(2)}" cy="${p.y.toFixed(2)}" r="4.8" fill="${color}" stroke="#ffffff" stroke-width="1.5"><title>${escapeXml(label)}</title></circle>`;
    }).join('');
    return `<polyline fill="none" stroke="${color}" stroke-width="2.25"${dash} points="${poly}"/>${markers}`;
  };

  const subtitle = [
    `N=${nTotal}`,
    preBrier != null ? `Uncal Brier=${preBrier}` : null,
    preEce != null ? `ECE=${preEce}` : null,
    postBrier != null ? `Cal Brier=${postBrier}` : null,
    postEce != null ? `ECE=${postEce}` : null,
  ].filter(Boolean).join(' · ');

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="rel-title rel-desc" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" style="font-family:system-ui,-apple-system,Segoe UI,sans-serif;background:#ffffff">`,
    `  <title id="rel-title">${escapeXml(titleText)}</title>`,
    `  <desc id="rel-desc">${escapeXml(descParts.join(' '))}</desc>`,
    `  <rect x="0" y="0" width="${width}" height="${height}" fill="#ffffff"/>`,
    `  <text x="${plotLeft}" y="28" font-size="16" font-weight="700" fill="#0f172a">${escapeXml(titleText)}</text>`,
    `  <text x="${plotLeft}" y="47" font-size="11.5" fill="#334155">${escapeXml(subtitle)}</text>`,
    `  ${gridLines.join('\n  ')}`,
    `  ${bars.join('\n  ')}`,
    `  <line x1="${plotLeft}" y1="${plotBottom}" x2="${plotLeft + plotW}" y2="${plotTop}" stroke="#475569" stroke-width="1.5" stroke-dasharray="5,5"/>`,
    `  ${buildSeries(uncalBins, '#b91c1c', 'circle')}`,
    `  ${calBins.length ? buildSeries(calBins, '#0f4c81', 'square') : ''}`,
    `  <rect x="${plotLeft}" y="${plotTop}" width="${plotW}" height="${plotH}" fill="none" stroke="#1e293b" stroke-width="1.5"/>`,
    `  <text x="${(plotLeft + plotW / 2).toFixed(1)}" y="${plotBottom + 40}" text-anchor="middle" font-size="12" font-weight="600" fill="#1e293b">Mean Predicted Probability</text>`,
    `  <text x="20" y="${(plotTop + plotH / 2).toFixed(1)}" text-anchor="middle" font-size="12" font-weight="600" fill="#1e293b" transform="rotate(-90 20 ${(plotTop + plotH / 2).toFixed(1)})">Observed Positive Frequency</text>`,
    `  <g transform="translate(${plotLeft}, ${height - 34})" font-size="11" fill="#1e293b">`,
    `    <line x1="0" y1="0" x2="22" y2="0" stroke="#475569" stroke-width="1.5" stroke-dasharray="5,5"/><text x="28" y="4">Ideal (y = x)</text>`,
    `    <circle cx="130" cy="0" r="4.5" fill="#b91c1c"/><text x="140" y="4">Uncalibrated</text>`,
    `    <rect x="232" y="-4" width="8" height="8" fill="#0f4c81"/><text x="246" y="4">Calibrated (Platt/Temp)</text>`,
    `    <text x="${plotW}" y="4" text-anchor="end" font-size="10.5" fill="#475569">Advisory only — not a compliance certification</text>`,
    `  </g>`,
    `</svg>`,
  ].join('\n') + '\n';
}

function summarizeTask(rows, numBins, targetPrecision) {
  const brierScore = computeBrierScore(rows);
  const eceRes = computeECE(rows, numBins);
  const recommendedThresholds = recommendThresholds(rows, targetPrecision);
  const calibration = fitTemperatureCalibration(rows, numBins);
  return {
    sampleCount: rows.length,
    positiveCount: rows.filter((r) => r.label === 1 || r.label === true).length,
    negativeCount: rows.filter((r) => r.label === 0 || r.label === false).length,
    brierScore,
    ece: eceRes.ece,
    bins: eceRes.bins,
    recommendedThresholds,
    calibration: {
      method: calibration.method,
      temperature: calibration.temperature,
      bias: calibration.bias,
      sampleCount: calibration.sampleCount,
      applied: calibration.applied,
      preNll: calibration.preNll,
      postNll: calibration.postNll,
      preBrier: calibration.preBrier,
      postBrier: calibration.postBrier,
      preEce: calibration.preEce,
      postEce: calibration.postEce,
    },
    calibratedBrierScore: calibration.postBrier,
    calibratedEce: calibration.postEce,
    calibratedBins: calibration.calibratedBins,
  };
}

function extractRawPdfTextsBatch(pdfPaths) {
  const uniquePaths = Array.from(new Set(pdfPaths.filter((p) => p && fs.existsSync(p))));
  if (uniquePaths.length === 0) return { available: true, results: new Map() };
  const pyCode = [
    'import json, sys',
    'from pypdf import PdfReader',
    'paths = json.loads(sys.argv[1])',
    'out = {}',
    'for p in paths:',
    '    try:',
    '        r = PdfReader(p)',
    '        chunks = []',
    '        for pg in r.pages[:5]:',
    '            chunks.append(pg.extract_text() or "")',
    '        txt = "\\n".join(chunks)[:12000]',
    '        imgs = 0',
    '        for pg in r.pages[:5]:',
    '            try:',
    '                imgs += len(pg.images)',
    '            except Exception:',
    '                pass',
    '        out[p] = {"ok": True, "pages": len(r.pages), "imagesSample": imgs, "text": txt}',
    '    except Exception as e:',
    '        out[p] = {"ok": False, "error": str(e)}',
    'print(json.dumps(out))',
  ].join('\n');

  const candidates = process.platform === 'win32' ? ['python', 'python3'] : ['python3', 'python'];
  for (const bin of candidates) {
    try {
      const stdout = execFileSync(bin, ['-c', pyCode, JSON.stringify(uniquePaths)], {
        encoding: 'utf8',
        shell: false,
        maxBuffer: 16 * 1024 * 1024,
        timeout: 60000,
      });
      const parsed = JSON.parse(stdout, safeJsonReviver);
      const map = new Map();
      for (const [k, v] of Object.entries(parsed || {})) {
        map.set(k, v);
      }
      return { available: true, results: map };
    } catch (_) {
      // try next python binary
    }
  }
  return { available: false, results: new Map() };
}

function writeFileAtomic(targetPath, content) {
  const abs = path.resolve(targetPath);
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  const buf = Buffer.isBuffer(content) ? content : Buffer.from(String(content), 'utf8');
  const tmp = `${abs}.${process.pid}.${Date.now()}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  let renamed = false;
  try {
    const fd = fs.openSync(tmp, fs.constants.O_WRONLY | fs.constants.O_CREAT | fs.constants.O_EXCL | (fs.constants.O_NOFOLLOW || 0), 0o600);
    try {
      let off = 0;
      while (off < buf.length) {
        const n = fs.writeSync(fd, buf, off, buf.length - off);
        if (n <= 0) throw new Error(`Short write while saving ${path.basename(abs)}`);
        off += n;
      }
      fs.fsyncSync(fd);
    } finally {
      fs.closeSync(fd);
    }
    fs.renameSync(tmp, abs);
    renamed = true;
  } finally {
    if (!renamed) {
      try { fs.unlinkSync(tmp); } catch (_) {}
    }
  }
  return abs;
}

/**
 * Runs a calibration backtest across a benchmark manifest JSON.
 */
async function runCalibrationBacktest(opts = {}) {
  const benchmarkPath = path.resolve(opts.benchmarkPath || DEFAULT_BENCHMARK);
  const repoRoot = opts.repoRoot ? path.resolve(opts.repoRoot) : REPO_ROOT;
  const requestedProvider = String(opts.provider || 'offline').trim().toLowerCase() || 'offline';
  const enableLive = opts.enableLive === true;
  const numBins = Math.max(2, Math.min(50, Math.floor(Number(opts.bins) || 10)));
  const targetPrecision = Number.isFinite(Number(opts.targetPrecision)) ? Number(opts.targetPrecision) : 0.90;
  const inputModeRequested = String(opts.inputMode || 'rebuilt').trim().toLowerCase() === 'raw' ? 'raw' : 'rebuilt';

  if (!fs.existsSync(benchmarkPath)) {
    throw new Error(`Benchmark manifest not found: ${benchmarkPath}`);
  }
  const manifest = JSON.parse(readBoundedUtf8NoFollow(benchmarkPath), safeJsonReviver);
  const docs = Array.isArray(manifest.documents) ? manifest.documents : [];

  let rawPdfBatch = null;
  if (inputModeRequested === 'raw') {
    const rawPdfPaths = docs
      .filter((doc) => !(doc.rawHtml && fs.existsSync(resolveDocPath(doc.rawHtml, repoRoot))))
      .map((doc) => resolveDocPath(doc.originalPdf, repoRoot));
    rawPdfBatch = extractRawPdfTextsBatch(rawPdfPaths);
  }

  const needsRescueRows = [];
  const ocrRows = [];
  const tableRows = [];
  const perDocument = [];
  const providersUsed = new Set();
  let externalEgressAttempted = false;
  let missingHtmlCount = 0;

  for (const doc of docs) {
    let html = '';
    let text = '';
    let inputMode = 'no_html_available';
    if (inputModeRequested === 'raw') {
      const rawHtmlAbs = resolveDocPath(doc.rawHtml, repoRoot);
      const origPdfAbs = resolveDocPath(doc.originalPdf, repoRoot);
      if (rawHtmlAbs && fs.existsSync(rawHtmlAbs)) {
        html = readBoundedUtf8NoFollow(rawHtmlAbs);
        inputMode = 'raw_html';
      } else if (origPdfAbs && rawPdfBatch && rawPdfBatch.available && rawPdfBatch.results.has(origPdfAbs)) {
        const entry = rawPdfBatch.results.get(origPdfAbs);
        if (entry && entry.ok) {
          text = String(entry.text || '');
          const nonWs = text.replace(/\s+/g, '').length;
          inputMode = nonWs < 40 ? 'raw_pdf_empty_scan' : 'raw_pdf_text';
          if (nonWs < 40 && !text) text = ' '; // trigger offline low-text scan cue honestly without fabricating words
        } else {
          inputMode = 'raw_pdf_error';
          missingHtmlCount++;
        }
      } else {
        inputMode = rawPdfBatch && !rawPdfBatch.available ? 'raw_pdf_unavailable' : 'no_input_available';
        missingHtmlCount++;
      }
    } else {
      const htmlAbs = resolveDocPath(doc.rebuiltHtml, repoRoot);
      if (htmlAbs && fs.existsSync(htmlAbs)) {
        html = readBoundedUtf8NoFollow(htmlAbs);
        inputMode = 'rebuilt_html';
      } else {
        missingHtmlCount++;
      }
    }

    const baseEnv = opts.env || process.env;
    const effectiveEnv = enableLive
      ? baseEnv
      : {
          ...baseEnv,
          ALLOFLOW_ENABLE_DECISION_MODEL: '0',
          ALLOFLOW_DECISION_PROVIDER: 'offline',
        };
    const res = await DecisionModelAdapter.evaluateDecisions({
      html,
      text,
      rubric: DecisionModelAdapter.DOCUMENT_TRIAGE_RUBRIC,
      provider: enableLive ? requestedProvider : 'offline',
      enableDecisionModel: enableLive,
      isPublicNonFerpa: true,
      containsStudentRecord: Boolean(doc.containsStudentRecord),
      env: effectiveEnv,
      fetchImpl: opts.fetchImpl,
    });

    providersUsed.add(res.providerUsed);
    if (res.externalEgressAttempted) externalEgressAttempted = true;

    const pOcr = res.decisions.requiresOcr ? res.decisions.requiresOcr.calibratedProbability : 0.5;
    const pTbl = res.decisions.hasComplexTables ? res.decisions.hasComplexTables.calibratedProbability : 0.5;
    const pForm = res.decisions.hasFillableForm ? res.decisions.hasFillableForm.calibratedProbability : 0.5;
    // Composite probability reflecting whether the document needs active structural/OCR rescue attention
    const pRescue = Math.max(
      typeof pOcr === 'number' ? pOcr : 0.5,
      typeof pTbl === 'number' ? pTbl : 0.5,
      typeof pForm === 'number' ? pForm * 0.5 : 0
    );

    const truthOcr = Boolean(doc.expectsOcr);
    const truthTbl = Boolean(doc.expectsTables);
    const truthRescue = Boolean(
      doc.needsRescue !== undefined
        ? doc.needsRescue
        : (truthOcr || truthTbl || (doc.archetype === 'kerning_faux_bold' && doc.id !== 'krn-02'))
    );

    ocrRows.push({ probability: typeof pOcr === 'number' ? pOcr : 0.5, label: truthOcr ? 1 : 0 });
    tableRows.push({ probability: typeof pTbl === 'number' ? pTbl : 0.5, label: truthTbl ? 1 : 0 });
    needsRescueRows.push({ probability: pRescue, label: truthRescue ? 1 : 0 });

    perDocument.push({
      id: doc.id,
      archetype: doc.archetype || 'unknown',
      inputMode,
      providerUsed: res.providerUsed,
      routingReason: res.routingReason,
      truth: { needsRescue: truthRescue, requiresOcr: truthOcr, hasComplexTables: truthTbl },
      predicted: {
        needsRescue: round6(pRescue),
        requiresOcr: typeof pOcr === 'number' ? round6(pOcr) : null,
        hasComplexTables: typeof pTbl === 'number' ? round6(pTbl) : null,
      },
    });
  }

  const metrics = {
    needsRescue: summarizeTask(needsRescueRows, numBins, targetPrecision),
    requiresOcr: summarizeTask(ocrRows, numBins, targetPrecision),
    hasComplexTables: summarizeTask(tableRows, numBins, targetPrecision),
  };

  const calibrationArtifact = {
    schema: 'alloflow.decision_calibration.v1',
    generatedAt: new Date().toISOString(),
    benchmarkPath,
    inputMode: inputModeRequested,
    providersUsed: Array.from(providersUsed),
    tasks: Object.fromEntries(
      Object.entries(metrics).map(([task, m]) => [
        task,
        {
          ...m.calibration,
          lowThreshold: m.recommendedThresholds.lowThreshold,
          highThreshold: m.recommendedThresholds.highThreshold,
        },
      ])
    ),
    advisoryOnly: true,
    complianceClaim: false,
  };

  return {
    schema: 'alloflow.decision_calibration_backtest.v1',
    generatedAt: calibrationArtifact.generatedAt,
    benchmarkPath,
    benchmarkSchema: manifest.schema || null,
    inputModeRequested,
    providerRequested: requestedProvider,
    providersUsed: Array.from(providersUsed),
    liveRequested: enableLive,
    externalEgressAttempted,
    totalDocs: docs.length,
    missingHtmlCount,
    numBins,
    targetPrecision,
    labelDefinition: 'needsRescue = expectsOcr || expectsTables || (kerning_faux_bold excluding preservation control krn-02)',
    metrics,
    calibrationArtifact,
    perDocument,
    advisoryOnly: true,
    complianceClaim: false,
    note: 'Calibration metrics reflect heuristic/model ranking on the blind benchmark manifest only; they never certify WCAG 2.2 AA or PDF/UA conformance.',
  };
}

function formatMarkdown(report) {
  const lines = [
    '# Decision Model Calibration Backtest',
    '',
    `- **Benchmark:** \`${path.basename(report.benchmarkPath)}\` (${report.totalDocs} documents, ${report.missingHtmlCount} without rebuilt HTML)`,
    `- **Provider(s) Used:** ${report.providersUsed.join(', ')} (requested: \`${report.providerRequested}\`, live opt-in: \`${report.liveRequested}\`, external egress: \`${report.externalEgressAttempted}\`)`,
    `- **Compliance Claim:** \`false\` (advisory calibration only)`,
    '',
    '## Summary Metrics',
    '',
    '| Task | N | Pos | Brier Score | ECE | Low Threshold | High Threshold | Review Rate |',
    '|---|---:|---:|---:|---:|---:|---:|---:|',
  ];
  for (const [task, m] of Object.entries(report.metrics)) {
    const th = m.recommendedThresholds;
    lines.push(
      `| \`${task}\` | ${m.sampleCount} | ${m.positiveCount} | ${m.brierScore} | ${m.ece} | ${th.lowThreshold} | ${th.highThreshold} | ${th.reviewRatePct}% |`
    );
  }
  lines.push('', '## Reliability Bins (`needsRescue`)', '', '| Bin | Count | Avg Conf | Avg Acc | Gap |', '|---|---:|---:|---:|---:|');
  for (const b of report.metrics.needsRescue.bins) {
    if (b.count === 0) continue;
    lines.push(`| [${b.lower.toFixed(1)}, ${b.upper.toFixed(1)}] | ${b.count} | ${b.avgConfidence} | ${b.avgAccuracy} | ${b.gap} |`);
  }
  return lines.join('\n') + '\n';
}

function parseArgs(argv) {
  const out = {
    benchmark: DEFAULT_BENCHMARK,
    provider: 'offline',
    enableLive: false,
    inputMode: 'rebuilt',
    bins: 10,
    outCalibration: null,
    outSvg: null,
    task: 'needsRescue',
    asJson: false,
    asMarkdown: false,
    help: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--benchmark' && argv[i + 1]) out.benchmark = argv[++i];
    else if (a === '--provider' && argv[i + 1]) out.provider = argv[++i];
    else if (a === '--input-mode' && argv[i + 1]) {
      const mode = String(argv[++i]).trim().toLowerCase();
      if (mode !== 'raw' && mode !== 'rebuilt') throw new Error(`Invalid --input-mode "${mode}" (expected raw|rebuilt)`);
      out.inputMode = mode;
    }
    else if (a === '--enable-live') out.enableLive = true;
    else if (a === '--bins' && argv[i + 1]) out.bins = Number(argv[++i]);
    else if (a === '--out-calibration' && argv[i + 1]) out.outCalibration = argv[++i];
    else if (a === '--out-svg' && argv[i + 1]) out.outSvg = argv[++i];
    else if (a === '--task' && argv[i + 1]) out.task = argv[++i];
    else if (a === '--json') out.asJson = true;
    else if (a === '--markdown') out.asMarkdown = true;
    else if (a === '--help' || a === '-h') out.help = true;
    else throw new Error(`Unknown or incomplete argument: ${a}`);
  }
  return out;
}

function printHelp() {
  console.log([
    'Usage: node dev-tools/calibrate_decision_model.cjs [options]',
    '',
    'Options:',
    '  --benchmark <path>                Path to benchmark manifest.json',
    '  --provider offline|gemini|openai  Decision provider (default: offline)',
    '  --input-mode raw|rebuilt          Evaluate raw PDF/pre-rescue HTML or rebuilt HTML (default: rebuilt)',
    '  --enable-live                     Explicitly opt in to live API calls (non-FERPA only)',
    '  --bins <n>                        Reliability histogram bin count (default: 10)',
    '  --out-calibration <path>          Write fitted decision_calibration.json artifact',
    '  --out-svg <path>                  Write standalone accessible SVG reliability diagram',
    '  --task <name>                     Task to plot in SVG (default: needsRescue)',
    '  --json                            Output JSON',
    '  --markdown                        Output Markdown tables',
    '  --help                            Show this help message',
  ].join('\n'));
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    printHelp();
    return;
  }
  const report = await runCalibrationBacktest({
    benchmarkPath: args.benchmark,
    provider: args.provider,
    enableLive: args.enableLive,
    inputMode: args.inputMode,
    bins: args.bins,
  });
  if (args.outCalibration) {
    writeFileAtomic(args.outCalibration, `${JSON.stringify(report.calibrationArtifact, null, 2)}\n`);
  }
  if (args.outSvg) {
    const taskKey = Object.prototype.hasOwnProperty.call(report.metrics, args.task) ? args.task : 'needsRescue';
    const m = report.metrics[taskKey];
    const svg = renderReliabilityDiagramSvg(m.bins, {
      task: taskKey,
      preBrier: m.brierScore,
      preEce: m.ece,
      postBrier: m.calibratedBrierScore,
      postEce: m.calibratedEce,
      calibratedBins: m.calibratedBins,
    });
    writeFileAtomic(args.outSvg, svg);
  }
  if (args.asJson) {
    console.log(JSON.stringify(report, null, 2));
  } else if (args.asMarkdown) {
    process.stdout.write(formatMarkdown(report));
  } else {
    const nr = report.metrics.needsRescue;
    const oc = report.metrics.requiresOcr;
    const tb = report.metrics.hasComplexTables;
    console.log(`Calibration Backtest (${report.totalDocs} docs, mode=${report.inputModeRequested}, provider=${report.providersUsed.join(',')}, egress=${report.externalEgressAttempted})`);
    console.log(`  needsRescue:      Brier=${nr.brierScore}->${nr.calibratedBrierScore} ECE=${nr.ece}->${nr.calibratedEce} thresholds=[${nr.recommendedThresholds.lowThreshold}, ${nr.recommendedThresholds.highThreshold}] review=${nr.recommendedThresholds.reviewRatePct}%`);
    console.log(`  requiresOcr:      Brier=${oc.brierScore}->${oc.calibratedBrierScore} ECE=${oc.ece}->${oc.calibratedEce} thresholds=[${oc.recommendedThresholds.lowThreshold}, ${oc.recommendedThresholds.highThreshold}]`);
    console.log(`  hasComplexTables: Brier=${tb.brierScore}->${tb.calibratedBrierScore} ECE=${tb.ece}->${tb.calibratedEce} thresholds=[${tb.recommendedThresholds.lowThreshold}, ${tb.recommendedThresholds.highThreshold}]`);
  }
}

if (require.main === module) {
  main().catch((err) => {
    console.error(err && err.message ? err.message : String(err));
    process.exit(1);
  });
}

module.exports = {
  computeBrierScore,
  computeECE,
  recommendThresholds,
  applyTemperatureScaling,
  fitTemperatureCalibration,
  renderReliabilityDiagramSvg,
  runCalibrationBacktest,
  parseArgs,
};
