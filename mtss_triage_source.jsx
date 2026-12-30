/**
 * AlloFlow — MTSS Triage (Leadership Hub capstone) — MVP, Aug 2026.
 *
 * Universal-screening triage for building teams: paste one screening
 * window's scores (student code, score), set YOUR measure's benchmark
 * cut points, and get a suggested-risk tier board, intervention grouping,
 * and window-over-window progress — plus a building-context strip that
 * reads the sibling Leadership Hub tools' local data (counts only), which
 * is what makes this the view that sits on top of the suite.
 *
 * Integrity stance (deliberate, in-UI):
 *  - Cut points are USER-ENTERED. Benchmark tables (Acadience, DIBELS 8,
 *    aimsweb...) are publisher-owned and measure/season-specific — the
 *    tool ships none and never pretends to know them.
 *  - A tier here is a SUGGESTED RISK BAND from one screener. The UI says
 *    "flagged for team review": MTSS teams decide tiers with multiple
 *    data sources; a single score never places a student.
 *  - Student codes/initials only, everything on-device, like the rest of
 *    the suite.
 */

const MTSS_DATASETS_KEY = 'allo_mtss_datasets_v1';
const MTSS_GROUPS_KEY = 'allo_mtss_groups_v1';

function mtssVaultBackend() {
  try {
    const sw = typeof window !== 'undefined' && window.AlloModules && window.AlloModules.SensitiveWorkspace;
    if (!sw || typeof sw.getStatus !== 'function') return { mode: 'local', storage: localStorage };
    const phase = sw.getStatus()?.phase;
    if (phase === 'ready') {
      const sess = typeof sw.getSession === 'function' ? sw.getSession('mtss-triage') : null;
      if (sess && sess.storage) return { mode: 'vault', storage: sess.storage, session: sess, phase: 'ready', sw };
    }
    return { mode: 'locked', storage: null, phase: phase || 'locked', setupRequired: phase === 'new', sw };
  } catch (_) {
    return { mode: 'locked', storage: null, phase: 'locked', setupRequired: false, sw: null };
  }
}

function mtssLoad(key, fallback) {
  try {
    const b = mtssVaultBackend();
    if (b.mode === 'locked') return fallback;
    let raw = b.mode === 'vault' ? b.storage.getItem(key) : localStorage.getItem(key);
    if (b.mode === 'vault') {
      if (!raw) {
        let legacyRaw = null;
        try { legacyRaw = localStorage.getItem(key); } catch (_) {}
        if (legacyRaw) {
          raw = legacyRaw;
          try { b.storage.setItem(key, legacyRaw); localStorage.removeItem(key); } catch (_) {}
        }
      } else {
        try { localStorage.removeItem(key); } catch (_) {}
      }
    }
    if (!raw) return fallback;
    const parsed = JSON.parse(raw, (k, v) => (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v);
    return parsed == null ? fallback : parsed;
  } catch (_) { return fallback; }
}

function mtssStore(key, value) {
  try {
    const b = mtssVaultBackend();
    if (b.mode === 'locked') return;
    const serialized = JSON.stringify(value);
    if (b.mode === 'vault') {
      b.storage.setItem(key, serialized);
      try { localStorage.removeItem(key); } catch (_) {}
    } else {
      localStorage.setItem(key, serialized);
    }
  } catch (_) {}
}

function mtssNextId(prefix) {
  return prefix + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
}

function mtssToday() {
  // The LOCAL calendar date. toISOString() is UTC, which in US time zones is
  // already tomorrow by late afternoon (5 pm in Portland in summer).
  // Here dates stamped in the evening were a day ahead.
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

// ── Pure seams ──────────────────────────────────────────────────────

// Paste parser: "code, score" per line (comma/tab/semicolon). Header rows
// (non-numeric score) are skipped — and an EMPTY numeric cell must be NaN,
// not 0 (the Number('')===0 header-parse bug class from the analyzer).
// Spreadsheet pastes are tab-separated and keep number formatting ("1,080"),
// so a line with a tab splits on tabs only; splitting on the comma too read
// "1,080" as 1. Otherwise ";" then ",", keeping a quoted field ("1,080") whole.
function mtssSplitRow(line) {
  if (line.indexOf('\t') !== -1) {
    return line.split('\t').map((cell) => {
      const trimmed = cell.trim();
      return trimmed.length >= 2 && trimmed[0] === '"' && trimmed[trimmed.length - 1] === '"'
        ? trimmed.slice(1, -1).replace(/""/g, '"')
        : trimmed;
    });
  }
  let hasUnquotedSemi = false;
  let inQ = false;
  for (const ch of line) {
    if (ch === '"') { inQ = !inQ; continue; }
    if (ch === ';' && !inQ) { hasUnquotedSemi = true; break; }
  }
  const sep = hasUnquotedSemi ? ';' : ',';
  const out = [];
  let cur = '';
  let quoted = false;
  for (const ch of line) {
    if (ch === '"') { quoted = !quoted; continue; }
    if (ch === sep && !quoted) { out.push(cur); cur = ''; continue; }
    cur += ch;
  }
  out.push(cur);
  return out;
}
function mtssParsePaste(text) {
  const rows = [];
  const skipped = [];
  String(text || '').split(/\r?\n/).forEach((line) => {
    const t = line.trim();
    if (!t) return;
    const parts = mtssSplitRow(t).map((p) => p.trim());
    if (parts.length < 2) { skipped.push(t); return; }
    const code = parts[0];
    const rawScore = String(parts[1]).trim().replace(/%$/, '');
    if (!/^[+-]?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?$/.test(rawScore)) { skipped.push(t); return; }
    const score = Number(rawScore.replace(/,/g, ''));
    if (!code || !Number.isFinite(score)) { skipped.push(t); return; }
    rows.push({ code, score });
  });
  return { rows, skipped };
}

// Tiering against user cut points.
// higherBetter (e.g. ORF words/min): benchmark = at/above tier2Cut -> T1;
//   at/above tier3Cut but below tier2Cut -> T2; below tier3Cut -> T3.
// !higherBetter (e.g. risk scales): at/below tier2Cut -> T1;
//   at/below tier3Cut but above tier2Cut -> T2; above tier3Cut -> T3.
// "At the cut" always lands on the LESS intensive side — a screener at
// the benchmark line should not flag a student.
// Number('') is 0 — an EMPTY cut field must be missing, not zero (the
// header-parse bug class, now on the input side).
function mtssNum(v) {
  if (v == null || typeof v === 'boolean' || typeof v === 'symbol' || String(v).trim() === '') return NaN;
  return Number(v);
}

function mtssTierOf(score, cutpoints) {
  const t2 = mtssNum(cutpoints && cutpoints.tier2Cut);
  const t3 = mtssNum(cutpoints && cutpoints.tier3Cut);
  if (!Number.isFinite(score) || !Number.isFinite(t2) || !Number.isFinite(t3)) return null;
  if (cutpoints.higherBetter) {
    if (!(t3 < t2)) return null;
    if (score >= t2) return 1;
    if (score >= t3) return 2;
    return 3;
  }
  if (!(t3 > t2)) return null;
  if (score <= t2) return 1;
  if (score <= t3) return 2;
  return 3;
}

// Cut points must be ordered sensibly for the direction; returns an error
// string or null (never throws).
function mtssValidateCuts(cutpoints) {
  const t2 = mtssNum(cutpoints && cutpoints.tier2Cut);
  const t3 = mtssNum(cutpoints && cutpoints.tier3Cut);
  if (!Number.isFinite(t2) || !Number.isFinite(t3)) return 'Enter both cut scores.';
  if (cutpoints.higherBetter && !(t3 < t2)) return 'For a higher-is-better measure, the intensive (Tier 3) cut must be BELOW the benchmark (Tier 2) cut.';
  if (!cutpoints.higherBetter && !(t3 > t2)) return 'For a lower-is-better measure, the intensive (Tier 3) cut must be ABOVE the benchmark (Tier 2) cut.';
  return null;
}

function mtssBoard(dataset) {
  const tiers = { 1: [], 2: [], 3: [] };
  const invalid = [];
  const seen = new Set();
  (dataset && Array.isArray(dataset.rows) ? dataset.rows : []).forEach((r) => {
    const code = String((r && r.code) || '').trim();
    const score = mtssNum(r && r.score);
    if (!code || !Number.isFinite(score)) { invalid.push(r); return; }
    if (seen.has(code)) { invalid.push({ ...r, duplicate: true }); return; }
    seen.add(code);
    const tier = mtssTierOf(score, dataset.cutpoints || {});
    if (tier == null) { invalid.push(r); return; }
    tiers[tier].push({ code, score, tier });
  });
  // Within a tier, most intensive need first (worst score leads).
  const dir = dataset && dataset.cutpoints && dataset.cutpoints.higherBetter ? 1 : -1;
  [1, 2, 3].forEach((tier) => tiers[tier].sort((a, b) => dir * (a.score - b.score)));
  return { tiers, invalid, total: tiers[1].length + tiers[2].length + tiers[3].length };
}

// Window-over-window join for the SAME measure: per-code delta and tier
// movement. Codes present in only one window are reported, never dropped.
function mtssProgress(datasetA, datasetB) {
  const boardA = mtssBoard(datasetA);
  const boardB = mtssBoard(datasetB);
  const byCode = (board) => {
    const map = Object.create(null);
    [1, 2, 3].forEach((tier) => board.tiers[tier].forEach((r) => { map[r.code] = r; }));
    return map;
  };
  const a = byCode(boardA), b = byCode(boardB);
  const higherBetter = !!(datasetA && datasetA.cutpoints && datasetA.cutpoints.higherBetter);
  const joined = [];
  const onlyA = [], onlyB = [];
  Object.keys(a).forEach((code) => {
    if (!b[code]) { onlyA.push(code); return; }
    const delta = Math.round((b[code].score - a[code].score) * 10000) / 10000;
    const improvedScore = higherBetter ? delta > 0 : delta < 0;
    joined.push({
      code,
      from: a[code].score, to: b[code].score, delta,
      fromTier: a[code].tier, toTier: b[code].tier,
      movement: b[code].tier < a[code].tier ? 'less_intensive' : b[code].tier > a[code].tier ? 'more_intensive' : 'same',
      improvedScore,
    });
  });
  Object.keys(b).forEach((code) => { if (!a[code]) onlyB.push(code); });
  joined.sort((x, y) => (y.fromTier - x.fromTier) || x.code.localeCompare(y.code));
  const summary = {
    joined: joined.length,
    lessIntensive: joined.filter((j) => j.movement === 'less_intensive').length,
    moreIntensive: joined.filter((j) => j.movement === 'more_intensive').length,
    same: joined.filter((j) => j.movement === 'same').length,
    improvedScore: joined.filter((j) => j.improvedScore).length,
  };
  return { joined, onlyA, onlyB, summary };
}

// Building-context strip: counts read from the sibling tools' storage.
// Read-only, junk-tolerant, and honest about being counts — codes are not
// joined across tools (they may not match).
function mtssSiblingCounts(storage, options) {
  const sw = options && options.sensitiveWorkspace !== undefined
    ? options.sensitiveWorkspace
    : (typeof window !== 'undefined' && window.AlloModules && window.AlloModules.SensitiveWorkspace) || null;
  let swPhase = null;
  if (sw) {
    try {
      const getter = typeof sw.getStatus === 'function' ? sw.getStatus : (typeof sw.getState === 'function' ? sw.getState : null);
      swPhase = getter ? (getter.call(sw) || {}).phase : 'locked';
    } catch (_) {
      swPhase = 'locked';
    }
    if (swPhase !== 'ready' && swPhase !== 'new') {
      return { walkthroughVisits: 0, disproAnalyses: 0, meetings: 0, spedOpen: 0 };
    }
  }
  const safeParse = (raw) => JSON.parse(raw, (k, v) => (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v);
  const read = (key, targetStorage) => {
    try {
      const src = targetStorage || storage;
      const raw = src && typeof src.getItem === 'function' ? src.getItem(key) : null;
      if (!raw) return 0;
      const v = safeParse(raw);
      return Array.isArray(v) ? v.length : 0;
    } catch (_) { return 0; }
  };
  const spedStorage = (sw && swPhase === 'ready' && typeof sw.getSession === 'function')
    ? ((sw.getSession('sped-timelines') || {}).storage || null)
    : (sw ? null : storage);
  const meetStorage = (sw && swPhase === 'ready' && typeof sw.getSession === 'function')
    ? ((sw.getSession('meeting-docs') || {}).storage || null)
    : (sw ? null : storage);
  return {
    walkthroughVisits: read('allo_udlwalk_sessions_v1'),
    disproAnalyses: read('allo_dispro_analyses_v1'),
    meetings: meetStorage ? read('allo_meetdocs_meetings_v1', meetStorage) : 0,
    spedOpen: (() => {
      try {
        const raw = spedStorage && typeof spedStorage.getItem === 'function' ? spedStorage.getItem('allo_sped_cases_v1') : null;
        if (!raw) return 0;
        const v = safeParse(raw);
        return Array.isArray(v) ? v.filter((c) => c && !c.completedAt).length : 0;
      } catch (_) { return 0; }
    })(),
  };
}

function mtssCsv(dataset) {
  const esc = (v) => {
    const raw = v == null ? '' : String(v);
    const s = (/^[\t\r\n]/.test(raw) || /^\s*[=+\-@|]/.test(raw)) ? "'" + raw : raw;
    return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  };
  const board = mtssBoard(dataset);
  const lines = ['student_code,score,suggested_tier'];
  [3, 2, 1].forEach((tier) => board.tiers[tier].forEach((r) => {
    lines.push([esc(r.code), r.score, tier].join(','));
  }));
  const cp = (dataset && dataset.cutpoints) || {};
  lines.push('');
  lines.push(esc('Measure: ' + ((dataset && dataset.label) || '') + ' · Window: ' + ((dataset && dataset.window) || '') + ' · Cuts: T2=' + (cp.tier2Cut ?? '') + ', T3=' + (cp.tier3Cut ?? '') + ' (' + (cp.higherBetter ? 'higher is better' : 'lower is better') + ')'));
  lines.push(esc('Suggested tiers are risk bands from ONE screener against locally entered cut scores — the MTSS team places students using multiple data sources. Computed locally in AlloFlow.'));
  return lines.join('\r\n');
}

function mtssEscHtml(v) {
  return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function mtssHtml(dataset) {
  const esc = mtssEscHtml;
  const board = mtssBoard(dataset);
  const cp = (dataset && dataset.cutpoints) || {};
  const rawLang = String((typeof document !== 'undefined' && document.documentElement && document.documentElement.lang) || 'en').trim();
  const safeLang = /^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(rawLang) ? rawLang : 'en';
  const isRtl = (typeof document !== 'undefined' && document.documentElement && document.documentElement.dir === 'rtl') || /^(?:ar|he|iw|fa|ur|ps|sd|yi|ckb|dv)(?:-|$)/i.test(safeLang);
  const tierLabels = { 3: 'Tier 3 (Intensive Risk Band)', 2: 'Tier 2 (Targeted Risk Band)', 1: 'Tier 1 (Universal / Benchmark)' };
  const sections = [3, 2, 1].map((tier) => {
    const list = board.tiers[tier] || [];
    const rows = list.map((r) => '<tr><td><strong>' + esc(r.code) + '</strong></td><td>' + esc(String(r.score)) + '</td></tr>').join('');
    return '<section class="tier"><h2>' + esc(tierLabels[tier]) + ' (' + list.length + ')</h2><table><thead><tr><th>Student Code</th><th>Score</th></tr></thead><tbody>' + (rows || '<tr><td colspan="2">None in this band</td></tr>') + '</tbody></table></section>';
  }).join('');
  return '<!DOCTYPE html><html lang="' + esc(safeLang) + '"' + (isRtl ? ' dir="rtl"' : '') + '><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; base-uri \'none\'; form-action \'none\'; object-src \'none\'; connect-src \'none\';"><meta name="referrer" content="no-referrer"><title>MTSS Screening Triage — ' + esc((dataset && dataset.label) || 'Report') + '</title><style>:root{color-scheme:light;print-color-adjust:exact;-webkit-print-color-adjust:exact}@page{margin:14mm}body{font-family:system-ui,-apple-system,"Segoe UI",sans-serif;max-width:860px;margin:20px auto;padding:0 16px;color:#1e293b;background:#ffffff;line-height:1.45}h1{font-size:1.35rem;border-bottom:2px solid #4f46e5;padding-bottom:6px;margin:0 0 6px}h2{font-size:1rem;margin:16px 0 6px;color:#1e293b}.meta{font-size:12px;color:#475569;margin-bottom:12px}.tier{break-inside:avoid;margin-bottom:14px}table{width:100%;border-collapse:collapse;font-size:12px}th,td{border:1px solid #cbd5e1;padding:6px 8px;text-align:start}th{background:#f1f5f9;font-weight:700}footer{margin-top:20px;border-top:1px solid #cbd5e1;padding-top:8px;font-size:11px;color:#475569}@media print{body{margin:0;padding:0}}</style></head><body><main><h1>MTSS Screening Triage Report</h1><p class="meta">Measure: <strong>' + esc((dataset && dataset.label) || '—') + '</strong> · Window: <strong>' + esc((dataset && dataset.window) || '—') + '</strong> · Cutpoints: T2=' + esc(cp.tier2Cut ?? '') + ', T3=' + esc(cp.tier3Cut ?? '') + ' (' + (cp.higherBetter ? 'higher is better' : 'lower is better') + ') · Total: ' + board.total + '</p>' + sections + '</main><footer>Suggested tiers are risk bands from ONE screener against locally entered cut scores — the MTSS team places students using multiple data sources. Computed locally in AlloFlow.</footer></body></html>';
}

function mtssDownload(filename, mime, content, addToast, okMsg, failMsg) {
  try {
    const safeName = String(filename || 'mtss.csv').replace(/[\\/:*?"<>|\u0000-\u001f]+/g, '-').replace(/\s+/g, '-');
    const url = URL.createObjectURL(new Blob([content], { type: mime }));
    const a = document.createElement('a');
    a.href = url;
    a.download = safeName;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(() => { try { URL.revokeObjectURL(url); } catch (_) {} }, 4000);
    addToast(okMsg, 'info');
  } catch (e) {
    addToast(failMsg + String(e && e.message), 'error');
  }
}

function mtssAnnounce(message) {
  try {
    const region = typeof document !== 'undefined' && document.getElementById('allo-live-mtss');
    if (region) {
      region.textContent = '';
      setTimeout(() => { try { if (region.isConnected) region.textContent = message; } catch (_) {} }, 0);
    }
  } catch (_) {}
}

const MTSS_TRIAGE_A11Y_CSS_ID = 'allo-mtss-triage-a11y-css';
function _ensureMtssTriageA11yCss() {
  if (typeof document === 'undefined' || !document.head || typeof document.getElementById !== 'function' || typeof document.createElement !== 'function') return;
  if (document.getElementById(MTSS_TRIAGE_A11Y_CSS_ID)) return;
  const style = document.createElement('style');
  style.id = MTSS_TRIAGE_A11Y_CSS_ID;
  const SC = '[data-mtss-triage="true"]';
  const RT = 'html[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) body';
  const DARK = ['html.dark body', 'html.theme-dark body', 'html[data-reading-theme="dark"] body', 'html body.dark', 'html body.theme-dark', 'html body[data-reading-theme="dark"]', 'html body .dark', 'html body .theme-dark', 'html body [data-reading-theme="dark"]'];
  const HC = ['html.theme-contrast body', 'html[data-reading-theme="highContrast"] body', 'html body.theme-contrast', 'html body[data-reading-theme="highContrast"]', 'html body .theme-contrast', 'html body [data-reading-theme="highContrast"]'];
  const on = (ps, suf) => ps.map((p) => `${p} ${SC}${suf}`).join(', ');
  style.textContent = [
    '[data-mtss-triage="true"] :where(button, a, summary, input, select, textarea, label) { touch-action: manipulation; }',
    '[data-mtss-triage="true"] :where(button, a, summary, input, select, textarea, [tabindex]):focus-visible { outline: 2px solid #4f46e5 !important; outline-offset: 2px !important; }',
    '.theme-contrast [data-mtss-triage="true"] :where(button, a, summary, input, select, textarea, [tabindex]):focus-visible { outline: 2px solid #ffff00 !important; outline-offset: 2px !important; }',
    '[data-mtss-triage="true"] [role="dialog"][data-reading-theme]:not([data-reading-theme="default"]) { background: var(--allo-rt-bg, #f8fafc) !important; color: var(--allo-rt-fg, #0f172a) !important; font-family: var(--allo-font-family, inherit); line-height: var(--allo-line-height, inherit); letter-spacing: var(--allo-letter-spacing, inherit); }',
    '[data-mtss-triage="true"] [role="dialog"][data-reading-theme]:not([data-reading-theme="default"]) .bg-slate-50, [data-mtss-triage="true"] [role="dialog"][data-reading-theme]:not([data-reading-theme="default"]) .bg-white { background: var(--allo-rt-surface, var(--allo-rt-bg, #ffffff)) !important; color: var(--allo-rt-fg, #0f172a) !important; border-color: var(--allo-rt-border, #cbd5e1) !important; }',
    '@media (forced-colors: active) {',
    '  [data-mtss-triage="true"] [role="dialog"] { background: Canvas !important; color: CanvasText !important; border: 2px solid CanvasText !important; }',
    '  [data-mtss-triage="true"] :where(button, input, select, textarea) { background: ButtonFace !important; color: ButtonText !important; border: 2px solid ButtonText !important; }',
    '  [data-mtss-triage="true"] :where(button, a, summary, input, select, textarea, [tabindex]):focus-visible { outline: 2px solid Highlight !important; outline-offset: 2px !important; }',
    '}',
    '@media (prefers-reduced-motion: reduce) {',
    '  [data-mtss-triage="true"], [data-mtss-triage="true"] * { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; }',
    '}',
    '@media screen {',
    `${RT} ${SC} [role="dialog"], ${RT} ${SC} :where(div, section, article, aside, header, footer, table, thead, tbody, tr, th, td, details, li):is([class*="bg-"], [style*="background"]):not([class*="bg-indigo-6"]):not([class*="bg-indigo-7"]):not([class*="bg-emerald-7"]):not([class*="bg-rose-7"]) { background: var(--allo-rt-surface, #faf5eb) !important; background-color: var(--allo-rt-surface, #faf5eb) !important; background-image: none !important; color: var(--allo-rt-fg, #1f2937) !important; border-color: var(--allo-rt-border, #cbd5e1) !important; }`,
    `${RT} ${SC} :where(h1, h2, h3, h4, p, span, label, li, strong, small, th, td, summary, div):not(.text-white) { color: var(--allo-rt-fg, #1f2937) !important; }`,
    `${RT} ${SC} :where(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]), select, textarea) { background: var(--allo-rt-control, var(--allo-rt-surface-raised, #fffdf8)) !important; color: var(--allo-rt-fg, #1f2937) !important; border-color: var(--allo-rt-border, #94a3b8) !important; }`,
    `${RT} ${SC} button:not([class*="bg-indigo-6"]):not([class*="bg-indigo-7"]):not([class*="bg-slate-9"]):not([class*="bg-rose-7"]) { background: var(--allo-rt-control, var(--allo-rt-surface-raised, #fffdf8)) !important; color: var(--allo-rt-fg, #1f2937) !important; border-color: var(--allo-rt-border, #94a3b8) !important; }`,
    `${RT} ${SC} button:is([class*="bg-indigo-6"], [class*="bg-indigo-7"], [class*="bg-slate-9"]) { background: #3730a3 !important; color: #ffffff !important; border-color: #312e81 !important; }`,
    `${on(DARK, ' [role="dialog"]')} { background: #0f172a !important; background-color: #0f172a !important; color: #f1f5f9 !important; border-color: #334155 !important; color-scheme: dark; }`,
    `${on(DARK, ' :where(div, section, article, aside, header, footer, table, thead, tbody, tr, th, td, details, li):is([class*="bg-"], [style*="background"]):not([class*="bg-indigo-6"]):not([class*="bg-indigo-7"]):not([class*="bg-emerald-7"]):not([class*="bg-rose-7"])')} { background: #1e293b !important; background-color: #1e293b !important; background-image: none !important; color: #f1f5f9 !important; border-color: #475569 !important; }`,
    `${on(DARK, ' :where(h1, h2, h3, h4, p, span, label, li, strong, small, th, td, summary, div):not(.text-white)')} { color: #f1f5f9 !important; }`,
    `${on(DARK, ' :where(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]), select, textarea)')} { background: #020617 !important; color: #f8fafc !important; border-color: #64748b !important; }`,
    `${on(DARK, ' button:not([class*="bg-indigo-6"]):not([class*="bg-indigo-7"]):not([class*="bg-rose-7"])')} { background: #1e293b !important; color: #f8fafc !important; border-color: #64748b !important; }`,
    `${on(DARK, ' button:is([class*="bg-indigo-6"], [class*="bg-indigo-7"])')} { background: #4338ca !important; color: #ffffff !important; border-color: #818cf8 !important; }`,
    `${on(HC, ' [role="dialog"]')}, ${on(HC, ' :where(div, section, article, aside, header, footer, table, thead, tbody, tr, th, td, details, li):is([class*="bg-"], [style*="background"])')} { background: #000000 !important; background-color: #000000 !important; background-image: none !important; color: #ffffff !important; border-color: #ffff00 !important; color-scheme: dark; }`,
    `${on(HC, ' :where(h1, h2, h3, h4, p, span, label, li, strong, small, th, td, summary, div)')} { color: #ffffff !important; }`,
    `${on(HC, ' :where(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]), select, textarea)')} { background: #000000 !important; color: #ffffff !important; border: 2px solid #ffff00 !important; }`,
    `${on(HC, ' button')} { background: #000000 !important; background-image: none !important; color: #ffff00 !important; border: 2px solid #ffff00 !important; }`,
    `${on(HC, ' button *')} { color: #ffff00 !important; }`,
    `${on(HC, ' :focus-visible')} { outline: 3px solid #ffff00 !important; outline-offset: 2px !important; }`,
    '}',
  ].join('\n');
  document.head.appendChild(style);
}
_ensureMtssTriageA11yCss();

const MTSS_TIER_META = {
  1: { label: 'Tier 1 — at/above benchmark', cls: 'bg-green-50 border-green-300 text-green-900' },
  2: { label: 'Tier 2 — flagged for team review', cls: 'bg-amber-50 border-amber-300 text-amber-900' },
  3: { label: 'Tier 3 — flagged for team review (intensive range)', cls: 'bg-rose-50 border-rose-300 text-rose-900' },
};

function MtssTriagePanel(props) {
  const { onClose, t, addToast = (() => {}) } = props;
  const tt = React.useCallback((key, fallback) => {
    if (typeof t === 'function') {
      try { const v = t(key); if (v) return v; } catch (_) {}
    }
    return fallback;
  }, [t]);

  const [datasets, setDatasets] = React.useState(() => {
    const v = mtssLoad(MTSS_DATASETS_KEY, []);
    return Array.isArray(v) ? v.filter((d) => d && typeof d === 'object') : [];
  });
  const [groups, setGroups] = React.useState(() => {
    const v = mtssLoad(MTSS_GROUPS_KEY, []);
    return Array.isArray(v) ? v.filter((g) => g && typeof g === 'object') : [];
  });
  const datasetsDirtyRef = React.useRef(false);
  const groupsDirtyRef = React.useRef(false);
  const [tab, setTab] = React.useState('screen');
  const [activeId, setActiveId] = React.useState(null);
  const [form, setForm] = React.useState({ label: '', window: '', higherBetter: true, tier2Cut: '', tier3Cut: '', paste: '' });
  const [checked, setChecked] = React.useState(() => Object.create(null));
  const [groupName, setGroupName] = React.useState('');
  const [groupFocus, setGroupFocus] = React.useState('');
  const [progA, setProgA] = React.useState('');
  const [progB, setProgB] = React.useState('');
  const [progFilter, setProgFilter] = React.useState('all');
  const [boardQuery, setBoardQuery] = React.useState('');
  const [armDelete, setArmDelete] = React.useState(null);
  const [vaultTick, setVaultTick] = React.useState(0);
  const dialogRef = React.useRef(null);

  React.useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const onVaultStatus = () => {
      setVaultTick((n) => n + 1);
      const b = mtssVaultBackend();
      if (b.mode === 'vault') {
        const nextDatasets = mtssLoad(MTSS_DATASETS_KEY, []);
        const nextGroups = mtssLoad(MTSS_GROUPS_KEY, []);
        datasetsDirtyRef.current = false;
        groupsDirtyRef.current = false;
        setDatasets(Array.isArray(nextDatasets) ? nextDatasets.filter((d) => d && typeof d === 'object') : []);
        setGroups(Array.isArray(nextGroups) ? nextGroups.filter((g) => g && typeof g === 'object') : []);
      }
    };
    window.addEventListener('alloflow:sensitive-workspace-status', onVaultStatus);
    return () => window.removeEventListener('alloflow:sensitive-workspace-status', onVaultStatus);
  }, []);

  React.useEffect(() => { if (datasetsDirtyRef.current) mtssStore(MTSS_DATASETS_KEY, datasets); }, [datasets]);
  React.useEffect(() => { if (groupsDirtyRef.current) mtssStore(MTSS_GROUPS_KEY, groups); }, [groups]);
  React.useEffect(() => { setArmDelete(null); }, [tab, activeId]);

  const onCloseRef = React.useRef(onClose);
  onCloseRef.current = onClose;

  React.useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || typeof document === 'undefined') return undefined;
    _ensureMtssTriageA11yCss();
    const previousFocus = document.activeElement;
    const trapStack = window.__alloFocusTrapStack || (window.__alloFocusTrapStack = []);
    const trap = { root: dialog };
    trapStack.push(trap);
    const isTopTrap = () => trapStack[trapStack.length - 1] === trap;
    const isolated = [];
    const seenSiblings = new Set();
    let cursor = dialog;
    while (cursor && cursor.parentElement) {
      const parent = cursor.parentElement;
      Array.from(parent.children).forEach((sibling) => {
        if (!sibling || sibling === cursor || seenSiblings.has(sibling) || !sibling.tagName || /^(SCRIPT|STYLE|LINK|TEMPLATE)$/i.test(sibling.tagName) || (typeof sibling.matches === 'function' && sibling.matches('[aria-live], [role="status"], [role="alert"], [data-toast-region], [data-allo-reading-settings]'))) return;
        seenSiblings.add(sibling);
        isolated.push({
          sibling,
          hadInert: sibling.hasAttribute('inert'),
          prevInert: sibling.inert,
          ariaHidden: sibling.getAttribute('aria-hidden'),
        });
        try { sibling.inert = true; } catch (_) {}
        try { sibling.setAttribute('inert', ''); } catch (_) {}
        try { sibling.setAttribute('aria-hidden', 'true'); } catch (_) {}
      });
      if (parent === document.body) break;
      cursor = parent;
    }
    const body = document.body;
    const scrollLock = window.__alloScrollLockState || (window.__alloScrollLockState = { count: 0, prev: '' });
    let scrollLocked = false;
    try {
      if (body) {
        scrollLocked = true;
        if (++scrollLock.count === 1) { scrollLock.prev = body.style.overflow; body.style.overflow = 'hidden'; }
      }
    } catch (_) {}
    const getFocusable = () => Array.from(dialog.querySelectorAll(
      'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])'
    )).filter((el) => {
      if (el.closest('[hidden], [inert], [aria-hidden="true"]')) return false;
      const closedDetails = el.closest('details:not([open])');
      if (closedDetails && !(el.tagName === 'SUMMARY' && el.parentElement === closedDetails)) return false;
      if (typeof window !== 'undefined' && typeof window.getComputedStyle === 'function') {
        for (let cur = el; cur && cur !== dialog.parentElement; cur = cur.parentElement) {
          const st = window.getComputedStyle(cur);
          if (st && (st.display === 'none' || st.visibility === 'hidden')) return false;
          if (cur === dialog) break;
        }
      }
      return true;
    });
    const first = getFocusable()[0];
    if (!dialog.contains(document.activeElement)) (first || dialog).focus();
    const onKeyDown = (event) => {
      if (event.target && typeof event.target.closest === 'function' && event.target.closest('[data-allo-reading-settings]')) return;
      if (event.defaultPrevented || !dialog.isConnected || !isTopTrap()) return;
      if ((event.nativeEvent && event.nativeEvent.isComposing) || event.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.key === 'Escape') {
        try { if (event.target && typeof event.target.matches === 'function' && event.target.matches('select:open')) return; } catch (_) {}
        event.preventDefault();
        event.stopPropagation();
        if (dialog.querySelector('[data-mtss-listen="true"][aria-pressed="true"]')) {
          if (typeof stopMtssSpeechRef.current === 'function') stopMtssSpeechRef.current();
          return;
        }
        const openDetails = event.target && typeof event.target.closest === 'function' ? event.target.closest('details[open]') : null;
        if (openDetails && dialog.contains(openDetails)) {
          openDetails.open = false;
          const sum = openDetails.querySelector(':scope > summary');
          if (sum && typeof sum.focus === 'function') sum.focus({ preventScroll: true });
          return;
        }
        if (typeof stopMtssSpeechRef.current === 'function') stopMtssSpeechRef.current();
        if (typeof onCloseRef.current === 'function') onCloseRef.current();
        return;
      }
      if (event.key !== 'Tab') return;
      const focusable = getFocusable();
      if (focusable.length === 0) { event.preventDefault(); dialog.focus(); return; }
      const firstItem = focusable[0], lastItem = focusable[focusable.length - 1];
      if (!dialog.contains(document.activeElement) || document.activeElement === dialog) { event.preventDefault(); (event.shiftKey ? lastItem : firstItem).focus(); }
      else if (event.shiftKey && document.activeElement === firstItem) { event.preventDefault(); lastItem.focus(); }
      else if (!event.shiftKey && document.activeElement === lastItem) { event.preventDefault(); firstItem.focus(); }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      try {
        if (scrollLocked && body) {
          scrollLock.count = Math.max(0, scrollLock.count - 1);
          if (scrollLock.count === 0) body.style.overflow = scrollLock.prev;
        }
      } catch (_) {}
      isolated.forEach(({ sibling, hadInert, prevInert, ariaHidden }) => {
        if (!sibling || !sibling.isConnected) return;
        if (!hadInert) {
          try { sibling.inert = false; } catch (_) {}
          try { sibling.removeAttribute('inert'); } catch (_) {}
        } else {
          /* already inert when this dialog opened: leave it as it is now */
        }
        if (ariaHidden == null) { try { sibling.removeAttribute('aria-hidden'); } catch (_) {} }
        else { try { if (ariaHidden !== 'true') sibling.setAttribute('aria-hidden', ariaHidden); } catch (_) {} }
      });
      const wasTop = isTopTrap();
      const idx = trapStack.lastIndexOf(trap);
      if (idx !== -1) trapStack.splice(idx, 1);
      if (wasTop && previousFocus && previousFocus !== document.body && previousFocus !== document.documentElement && previousFocus.isConnected && typeof previousFocus.focus === 'function') previousFocus.focus();
    };
  }, []);

  const isCheckedCode = (map, code) => Object.prototype.hasOwnProperty.call(map, code) && !!map[code];
  const vaultBackend = React.useMemo(() => mtssVaultBackend(), [vaultTick]);
  const vaultLocked = vaultBackend.mode === 'locked';
  const runProtectedExport = (format, doExport) => {
    const b = mtssVaultBackend();
    if (b.mode === 'locked') {
      addToast(tt('mtss.vault_locked_export', 'Unlock or set up Protected Workspace before exporting MTSS screening records.'), 'warning');
      return;
    }
    if (b.mode === 'vault' && b.session && typeof b.session.confirmAndAssertCanExport === 'function') {
      Promise.resolve()
        .then(() => b.session.confirmAndAssertCanExport({ format, feature: 'mtss-triage' }))
        .then((res) => {
          if (res === false || (res && res.allowed === false)) return;
          doExport();
        })
        .catch(() => {
          addToast(tt('mtss.export_blocked', 'Export cancelled or blocked by Protected Workspace policy.'), 'warning');
        });
      return;
    }
    doExport();
  };
  const active = activeId ? datasets.find((d) => d.id === activeId) : null;
  const board = React.useMemo(() => (active ? mtssBoard(active) : null), [active]);
  const context = React.useMemo(() => mtssSiblingCounts(typeof localStorage !== 'undefined' ? localStorage : { getItem: () => null }), [tab, datasets.length, vaultTick]);

  const saveDataset = () => {
    if (mtssVaultBackend().mode === 'locked') {
      addToast(tt('mtss.vault_locked', 'Unlock the Sensitive Workspace vault before saving screening windows.'), 'warning');
      return;
    }
    // Validate the RAW field values (Number('') is 0 — coercing first would
    // let an empty cut field through as zero), then store real numbers.
    const rawCuts = { higherBetter: !!form.higherBetter, tier2Cut: form.tier2Cut, tier3Cut: form.tier3Cut };
    const cutError = mtssValidateCuts(rawCuts);
    const cutpoints = { higherBetter: rawCuts.higherBetter, tier2Cut: Number(form.tier2Cut), tier3Cut: Number(form.tier3Cut) };
    if (!form.label.trim()) { addToast(tt('mtss.need_label', 'Name the measure (e.g. ORF grade 3).'), 'warning'); return; }
    if (cutError) { addToast(cutError, 'warning'); return; }
    const parsed = mtssParsePaste(form.paste);
    if (parsed.rows.length === 0) { addToast(tt('mtss.need_rows', 'Paste at least one "code, score" row.'), 'warning'); return; }
    const record = {
      id: mtssNextId('md'),
      label: form.label.trim(),
      window: form.window.trim() || mtssToday(),
      cutpoints,
      rows: parsed.rows,
      savedAt: Date.now(),
    };
    datasetsDirtyRef.current = true;
    setDatasets((list) => [record, ...list]);
    setActiveId(record.id);
    setChecked(Object.create(null));
    setForm((f) => ({ ...f, paste: '' }));
    const msg = parsed.rows.length + ' ' + tt('mtss.rows_loaded', 'scores loaded.') + (parsed.skipped.length ? (' ' + parsed.skipped.length + ' ' + tt('mtss.rows_skipped', 'lines skipped.')) : '');
    addToast(msg, parsed.skipped.length ? 'warning' : 'success');
  };

  const toggleChecked = (code) => setChecked((c) => {
    const next = Object.assign(Object.create(null), c);
    next[code] = !isCheckedCode(c, code);
    return next;
  });

  const validBoardCodes = React.useMemo(() => {
    if (!board) return new Set();
    return new Set([1, 2, 3].flatMap((tier) => (board.tiers[tier] || []).map((r) => r.code)));
  }, [board]);

  const selectedCount = Object.keys(checked).filter((k) => isCheckedCode(checked, k) && validBoardCodes.has(k)).length;

  const toggleTierSelection = (tier) => {
    if (!board || !board.tiers[tier] || board.tiers[tier].length === 0) return;
    const codes = board.tiers[tier].map((r) => r.code);
    const allSelected = codes.every((code) => isCheckedCode(checked, code));
    setChecked((prev) => {
      const next = Object.assign(Object.create(null), prev);
      codes.forEach((code) => { next[code] = !allSelected; });
      return next;
    });
  };

  const createGroup = () => {
    if (mtssVaultBackend().mode === 'locked') {
      addToast(tt('mtss.vault_locked_group', 'Unlock the Sensitive Workspace vault before saving groups.'), 'warning');
      return;
    }
    if (!active || !board) return;
    const validCodes = new Set([1, 2, 3].flatMap((tier) => (board.tiers[tier] || []).map((r) => r.code)));
    const members = Object.keys(checked).filter((k) => isCheckedCode(checked, k) && validCodes.has(k));
    if (members.length === 0) { addToast(tt('mtss.need_members', 'Check at least one student.'), 'warning'); return; }
    if (!groupName.trim()) { addToast(tt('mtss.need_group_name', 'Name the group.'), 'warning'); return; }
    groupsDirtyRef.current = true;
    setGroups((g) => [{
      id: mtssNextId('mg'),
      name: groupName.trim(),
      focus: groupFocus.trim(),
      measure: active.label,
      window: active.window,
      members,
      createdAt: mtssToday(),
    }, ...g]);
    setChecked(Object.create(null));
    setGroupName('');
    setGroupFocus('');
    setTab('groups');
    addToast(tt('mtss.group_saved', 'Group saved on this device.'), 'success');
  };

  const tabs = [
    { id: 'screen', label: tt('mtss.tab_screen', 'Screen'), icon: '🧮' },
    { id: 'groups', label: tt('mtss.tab_groups', 'Groups'), icon: '👥' },
    { id: 'progress', label: tt('mtss.tab_progress', 'Progress'), icon: '📈' },
  ];

  const dsA = datasets.find((d) => d.id === progA) || null;
  const dsB = datasets.find((d) => d.id === progB) || null;
  const progress = (dsA && dsB && dsA.id !== dsB.id) ? mtssProgress(dsA, dsB) : null;
  const normalizedBoardQuery = boardQuery.trim().toLowerCase();
  const filteredProgressJoined = progress
    ? progress.joined.filter((j) => (progFilter === 'all' ? true : j.movement === progFilter))
    : [];
  const tierPct = (tier) => {
    if (!board || board.total <= 0) return 0;
    return Math.round(((board.tiers[tier] || []).length / board.total) * 100);
  };
  const backdropDownRef = React.useRef(false);
  const mtssMountedRef = React.useRef(true);
  const bionicOn = (typeof window !== 'undefined' && typeof window.__alloUseBionic === 'function') ? window.__alloUseBionic() : false;
  const bt = (str) => (bionicOn && typeof window !== 'undefined' && typeof window.__alloBionicReact === 'function' && typeof str === 'string') ? window.__alloBionicReact(str) : str;
  const [readingTheme, setReadingTheme] = React.useState(() => {
    try {
      return (typeof window !== 'undefined' && window.__alloReadingSettings && typeof window.__alloReadingSettings.get === 'function')
        ? ((window.__alloReadingSettings.get() || {}).readingTheme || 'default')
        : 'default';
    } catch (_) { return 'default'; }
  });
  const [rsReady, setRsReady] = React.useState(() => {
    try {
      return typeof window !== 'undefined' && (
        (typeof window.__alloOpenReadingSettings === 'function' && !!(window.__alloReadingSettings && typeof window.__alloReadingSettings.get === 'function')) ||
        !!(window.AlloModules && window.AlloModules.UIFontLibrary && typeof window.AlloModules.UIFontLibrary.readingSettingsAvailable === 'function' && window.AlloModules.UIFontLibrary.readingSettingsAvailable())
      );
    } catch (_) { return false; }
  });
  const [isSpeaking, setIsSpeaking] = React.useState(false);
  const speakingRef = React.useRef(false);
  const isMtssGlobalMuted = () => {
    if (typeof window === 'undefined') return false;
    if (typeof window.__alloIsGlobalMuted === 'function') { try { if (window.__alloIsGlobalMuted()) return true; } catch (_) {} }
    return !!(window.__alloMuted || window._alloGlobalMute || window._alloGlobalMuted);
  };
  const stopMtssSpeech = React.useCallback(() => {
    speakingRef.current = false;
    if (mtssMountedRef.current) setIsSpeaking(false);
    try { if (typeof window !== 'undefined' && window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.stop === 'function') window.AlloSpeechPlayer.stop(); } catch (_) {}
    try { if (typeof window !== 'undefined' && window.speechSynthesis && typeof window.speechSynthesis.cancel === 'function') window.speechSynthesis.cancel(); } catch (_) {}
  }, []);
  const stopMtssSpeechRef = React.useRef(stopMtssSpeech);
  stopMtssSpeechRef.current = stopMtssSpeech;
  const handleMtssClose = () => {
    stopMtssSpeech();
    if (typeof onCloseRef.current === 'function') onCloseRef.current();
  };
  React.useEffect(() => {
    mtssMountedRef.current = true;
    const syncRs = () => {
      try {
        if (typeof window !== 'undefined' && window.__alloReadingSettings && typeof window.__alloReadingSettings.get === 'function') {
          setReadingTheme((window.__alloReadingSettings.get() || {}).readingTheme || 'default');
        }
        const avail = typeof window !== 'undefined' && (
          (typeof window.__alloOpenReadingSettings === 'function' && !!(window.__alloReadingSettings && typeof window.__alloReadingSettings.get === 'function')) ||
          !!(window.AlloModules && window.AlloModules.UIFontLibrary && typeof window.AlloModules.UIFontLibrary.readingSettingsAvailable === 'function' && window.AlloModules.UIFontLibrary.readingSettingsAvailable())
        );
        setRsReady(avail);
      } catch (_) {}
    };
    const onMute = () => { if (isMtssGlobalMuted()) stopMtssSpeech(); };
    const onSpeechState = (ev) => {
      if (ev && ev.detail && ev.detail.speaking === false && speakingRef.current) {
        speakingRef.current = false;
        if (mtssMountedRef.current) setIsSpeaking(false);
      }
    };
    syncRs();
    if (typeof window !== 'undefined') {
      window.addEventListener('alloflow:reading-settings-changed', syncRs);
      window.addEventListener('alloflow:module-registry-changed', syncRs);
      window.addEventListener('alloflow-mute-changed', onMute);
      window.addEventListener('allo-speech-state', onSpeechState);
    }
    return () => {
      mtssMountedRef.current = false;
      if (typeof window !== 'undefined') {
        window.removeEventListener('alloflow:reading-settings-changed', syncRs);
        window.removeEventListener('alloflow:module-registry-changed', syncRs);
        window.removeEventListener('alloflow-mute-changed', onMute);
        window.removeEventListener('allo-speech-state', onSpeechState);
      }
      if (speakingRef.current) stopMtssSpeech();
    };
  }, [stopMtssSpeech]);
  const openMtssReadingSettings = () => {
    try {
      if (typeof window !== 'undefined' && typeof window.__alloOpenReadingSettings === 'function') {
        window.__alloOpenReadingSettings();
        return;
      }
      if (typeof window !== 'undefined' && window.AlloModules && window.AlloModules.UIFontLibrary && typeof window.AlloModules.UIFontLibrary.openReadingSettings === 'function') {
        window.AlloModules.UIFontLibrary.openReadingSettings();
      }
    } catch (_) {}
  };
  const toggleMtssSpeech = () => {
    if (speakingRef.current) { stopMtssSpeech(); return; }
    if (isMtssGlobalMuted()) return;
    // Strictly static FERPA-safe guidance: never speaks student codes, scores, cut points, group names, or counts.
    const tabHint = tab === 'screen'
      ? tt('mtss.listen_screen', 'You are in the Screen tab. Paste student codes and scores with your team cut points to flag students for team review.')
      : tab === 'groups'
        ? tt('mtss.listen_groups', 'You are in the Groups tab. Review intervention groups and track check-ins locally on this device.')
        : tt('mtss.listen_progress', 'You are in the Progress tab. Compare two screening windows to see how students moved across support bands.');
    const text = [
      tt('mtss.title', 'MTSS Triage') + '.',
      tt('mtss.subtitle', 'Screening scores in, team-review flags out — your cut scores, your decisions, on this device.'),
      tabHint,
      tt('mtss.listen_privacy', 'Flags are prompts for team review, not automatic placements. No student names or scores are read aloud.'),
    ].join(' ');
    speakingRef.current = true;
    setIsSpeaking(true);
    try {
      if (typeof window !== 'undefined' && window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.speak === 'function') {
        const p = window.AlloSpeechPlayer.speak(text, {
          onEnd: () => { speakingRef.current = false; if (mtssMountedRef.current) setIsSpeaking(false); },
          onError: () => { speakingRef.current = false; if (mtssMountedRef.current) setIsSpeaking(false); },
        });
        if (p && typeof p.then === 'function') {
          p.then(() => { speakingRef.current = false; if (mtssMountedRef.current) setIsSpeaking(false); }).catch(() => { speakingRef.current = false; if (mtssMountedRef.current) setIsSpeaking(false); });
        }
        return;
      }
      if (typeof window !== 'undefined' && window.speechSynthesis && typeof window.SpeechSynthesisUtterance === 'function') {
        window.speechSynthesis.cancel();
        const u = new window.SpeechSynthesisUtterance(text);
        u.lang = (typeof document !== 'undefined' && document.documentElement && document.documentElement.lang) || 'en';
        u.onend = () => { speakingRef.current = false; if (mtssMountedRef.current) setIsSpeaking(false); };
        u.onerror = () => { speakingRef.current = false; if (mtssMountedRef.current) setIsSpeaking(false); };
        (function(_u){try{if(typeof window!=="undefined"){if((typeof window.__alloIsGlobalMuted==="function"&&window.__alloIsGlobalMuted())||window._alloGlobalMute===true||window._alloGlobalMuted===true||window.__alloFlowMuted===true||window.__alloSoundMuted===true||(typeof window.__alloIsTtsOff==="function"&&window.__alloIsTtsOff())||(typeof window.__alloIsTtsDisabled==="function"&&window.__alloIsTtsDisabled())){try{if(_u&&typeof _u.onend==="function")_u.onend();}catch(_){}return;}try{var _rc=window.localStorage&&window.localStorage.getItem("alloflow_ai_config");if(_rc){var _pc=JSON.parse(_rc,function(k,v){return(k==="__proto__"||k==="constructor"||k==="prototype")?undefined:v;});if(_pc&&_pc.ttsProvider==="off"){try{if(_u&&typeof _u.onend==="function")_u.onend();}catch(_){}return;}}}catch(_){}if(_u){if(!_u.lang||!/^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(String(_u.lang))){var _dl=(typeof document!=="undefined"&&document.documentElement&&document.documentElement.lang)||"en";_u.lang=/^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(_dl)?_dl:"en";}if(typeof window.__alloVoiceVolume==="number"&&isFinite(window.__alloVoiceVolume))_u.volume=Math.max(0,Math.min(1,window.__alloVoiceVolume));if(typeof window.__alloPlaybackRate==="number"&&isFinite(window.__alloPlaybackRate)&&window.__alloPlaybackRate>0)_u.rate=Math.max(0.5,Math.min(2,window.__alloPlaybackRate));}}}catch(_){}window.speechSynthesis.speak(_u);})(u);
        return;
      }
    } catch (_) {}
    speakingRef.current = false;
    if (mtssMountedRef.current) setIsSpeaking(false);
  };
  const canOpenMtssReadingSettings = rsReady || (typeof window !== 'undefined' && (typeof window.__alloOpenReadingSettings === 'function' || !!(window.AlloModules && window.AlloModules.UIFontLibrary && typeof window.AlloModules.UIFontLibrary.readingSettingsAvailable === 'function' && window.AlloModules.UIFontLibrary.readingSettingsAvailable())));

  return (
    <div
      data-mtss-triage="true"
      className="fixed inset-0 z-[260] bg-black/40 flex items-center justify-center overflow-y-auto p-2 sm:p-4"
      style={{ zIndex: 260 }}
      role="presentation"
      onMouseDown={(e) => { if (e.target && typeof e.target.closest === 'function' && e.target.closest('[data-allo-reading-settings]')) return; backdropDownRef.current = (e.target === e.currentTarget); }}
      onClick={(e) => { if (e.target && typeof e.target.closest === 'function' && e.target.closest('[data-allo-reading-settings]')) return; const allow = backdropDownRef.current; backdropDownRef.current = false; if (allow && e.target === e.currentTarget) handleMtssClose(); }}
    >
      <div ref={dialogRef} tabIndex={-1} data-help-key="mtss_panel" data-reading-theme={readingTheme && readingTheme !== 'default' ? readingTheme : undefined} className="allo-docsuite bg-slate-50 rounded-2xl shadow-2xl w-full max-w-3xl max-h-[92vh] overflow-y-auto focus:outline-none focus:ring-2 focus:ring-indigo-500" style={{ maxHeight: '92vh' }} role="dialog" aria-modal="true" aria-labelledby="mtss-title" aria-describedby="mtss-subtitle" onClick={(e) => e.stopPropagation()}>
        {/* Solid, not /95: the host dark theme restyles bg-slate-50 only, so a translucent header stayed light under light text. */}
        <div className="sticky top-0 z-10 bg-slate-50 border-b border-slate-200 px-4 pt-4 pb-2 rounded-t-2xl">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <h2 id="mtss-title" className="text-lg font-bold text-slate-800 flex items-center gap-2"><span aria-hidden="true">🧮</span> {tt('mtss.title', 'MTSS Triage')}</h2>
              <p id="mtss-subtitle" className="text-xs text-slate-600">{bt(tt('mtss.subtitle', 'Screening scores in, team-review flags out — your cut scores, your decisions, on this device.'))}</p>
            </div>
            <div data-mtss-header-actions="true" onKeyDown={(e) => {
              if (e.defaultPrevented || e.isComposing || (e.nativeEvent && e.nativeEvent.isComposing) || e.keyCode === 229 || e.altKey || e.ctrlKey || e.metaKey) return;
              if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) return;
              const btns = Array.from(e.currentTarget.querySelectorAll('button:not([disabled])')).filter(el => !el.hidden && el.getAttribute('aria-hidden') !== 'true' && !el.closest('[hidden], [inert]'));
              const cur = btns.indexOf(e.target);
              if (cur < 0 || btns.length < 2) return;
              let rtl = false;
              try { rtl = getComputedStyle(e.currentTarget).direction === 'rtl'; } catch (_) { rtl = false; }
              let next = cur;
              if (e.key === 'Home') next = 0;
              else if (e.key === 'End') next = btns.length - 1;
              else if ((e.key === 'ArrowRight' && !rtl) || (e.key === 'ArrowLeft' && rtl)) next = (cur + 1) % btns.length;
              else next = (cur - 1 + btns.length) % btns.length;
              e.preventDefault();
              btns[next]?.focus();
            }} className="flex items-center gap-1.5 shrink-0">
              {canOpenMtssReadingSettings && (
                <button type="button" data-mtss-reading-settings="true" data-help-key="mtss_reading_settings" aria-haspopup="dialog" onClick={openMtssReadingSettings} aria-label={tt('reading_settings.title', 'Reading settings')} title={tt('reading_settings.title', 'Reading settings')} className="min-w-11 min-h-11 px-2.5 inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white text-xs font-bold text-slate-700 hover:bg-slate-100"><span aria-hidden="true">Aa</span></button>
              )}
              <button type="button" data-mtss-listen="true" data-help-key="mtss_listen" aria-pressed={isSpeaking} onClick={toggleMtssSpeech} className={'min-h-11 px-3 inline-flex items-center justify-center rounded-lg border text-xs font-bold ' + (isSpeaking ? 'border-indigo-700 bg-indigo-600 text-white' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100')}>{isSpeaking ? tt('common.stop', 'Stop') : tt('common.listen', 'Listen')}</button>
              <button type="button" onClick={handleMtssClose} className="min-w-11 min-h-11 p-2 inline-flex items-center justify-center rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-200 text-xl" aria-label={tt('mtss.close_aria', 'Close MTSS Triage')}>✕</button>
            </div>
          </div>
          <div role="tablist" aria-label={tt('mtss.tabs_aria', 'Triage sections')} className="flex gap-1 mt-2">
            {tabs.map((tb, tbIdx) => (
              <button key={tb.id} type="button" role="tab" id={'mtss-tab-' + tb.id} aria-selected={tab === tb.id}
                aria-controls="mtss-tabpanel" tabIndex={tab === tb.id ? 0 : -1} data-help-key="mtss_tab"
                onClick={() => setTab(tb.id)}
                onKeyDown={(e) => {
                  if ((e.nativeEvent && e.nativeEvent.isComposing) || e.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return;
                  let rtl = false;
                  try { rtl = getComputedStyle(e.currentTarget).direction === 'rtl'; } catch (_) { rtl = false; }
                  let next = null;
                  if ((e.key === 'ArrowRight' && !rtl) || (e.key === 'ArrowLeft' && rtl) || e.key === 'ArrowDown') next = (tbIdx + 1) % tabs.length;
                  else if ((e.key === 'ArrowLeft' && !rtl) || (e.key === 'ArrowRight' && rtl) || e.key === 'ArrowUp') next = (tbIdx - 1 + tabs.length) % tabs.length;
                  else if (e.key === 'Home') next = 0;
                  else if (e.key === 'End') next = tabs.length - 1;
                  if (next == null) return;
                  e.preventDefault();
                  setTab(tabs[next].id);
                  const el = document.getElementById('mtss-tab-' + tabs[next].id);
                  if (el) el.focus();
                }}
                className={'min-h-11 px-3 py-1.5 rounded-t-lg text-sm font-bold border-b-2 ' + (tab === tb.id ? 'border-indigo-600 text-indigo-700 bg-white' : 'border-transparent text-slate-600 hover:text-slate-800 hover:bg-slate-100')}
              ><span aria-hidden="true">{tb.icon}</span> {tb.label}</button>
            ))}
          </div>
        </div>

        <div className="p-4" role="tabpanel" id="mtss-tabpanel" aria-labelledby={'mtss-tab-' + tab} tabIndex={-1}>
          {vaultLocked && (
            <div role="status" className="text-xs text-amber-900 bg-amber-50 border border-amber-300 rounded-lg p-3 mb-3 flex flex-wrap items-center justify-between gap-2">
              <span>
                {vaultBackend.setupRequired
                  ? tt('mtss.vault_setup_banner', 'Set up Protected Workspace before saving or editing MTSS screening windows and groups on this device.')
                  : tt('mtss.vault_locked_banner', 'Sensitive Workspace is locked. Unlock it before saving or editing MTSS windows and groups.')}
              </span>
              {vaultBackend.sw && (typeof vaultBackend.sw.openUnlock === 'function' || typeof vaultBackend.sw.ensure === 'function') && (
                <button
                  type="button"
                  onClick={() => {
                    try {
                      if (typeof vaultBackend.sw.openUnlock === 'function') vaultBackend.sw.openUnlock('mtss-triage');
                      else if (typeof vaultBackend.sw.ensure === 'function') Promise.resolve(vaultBackend.sw.ensure()).then(() => setVaultTick((n) => n + 1)).catch(() => {});
                    } catch (_) {}
                  }}
                  className="min-h-11 px-3 py-1.5 rounded-lg bg-amber-700 text-white font-bold hover:bg-amber-800"
                >
                  {vaultBackend.setupRequired ? tt('mtss.vault_setup_btn', 'Set up Protected Workspace') : tt('mtss.vault_unlock_btn', 'Unlock Protected Workspace')}
                </button>
              )}
            </div>
          )}
          <p className="text-xs text-slate-600 mb-3">
            {tt('mtss.context_strip', 'Building context (from this device’s Leadership Hub data):')}{' '}
            {context.walkthroughVisits} {tt('mtss.ctx_visits', 'walkthrough visits')} · {context.disproAnalyses} {tt('mtss.ctx_dispro', 'equity analyses')} · {context.spedOpen} {tt('mtss.ctx_sped', 'open SpEd timelines')} · {context.meetings} {tt('mtss.ctx_meetings', 'meeting records')}
          </p>

          {tab === 'screen' && (
            <div>
              <div className="bg-white border border-slate-300 rounded-xl p-3 mb-3">
                <h3 className="text-sm font-bold text-slate-700 mb-1">{tt('mtss.new_dataset', 'New screening window')}</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div>
                    <label htmlFor="mtss-label" className="block text-xs font-bold text-slate-600 mb-1">{tt('mtss.measure_label', 'Measure (e.g. ORF grade 3)')}</label>
                    <input id="mtss-label" type="text" value={form.label} onChange={(e) => setForm((f) => ({ ...f, label: e.target.value }))}
                      className="w-full min-h-11 border border-slate-300 rounded-lg px-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                  </div>
                  <div>
                    <label htmlFor="mtss-window" className="block text-xs font-bold text-slate-600 mb-1">{tt('mtss.window_label', 'Window (e.g. 2026 Fall)')}</label>
                    <input id="mtss-window" type="text" value={form.window} onChange={(e) => setForm((f) => ({ ...f, window: e.target.value }))}
                      className="w-full min-h-11 border border-slate-300 rounded-lg px-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                  </div>
                  <div className="flex items-end gap-2">
                    <button type="button" aria-pressed={form.higherBetter}
                      onClick={() => setForm((f) => ({ ...f, higherBetter: !f.higherBetter }))}
                      className={'min-h-11 px-3 py-2 rounded-lg border text-xs font-bold ' + (form.higherBetter ? 'bg-indigo-600 text-white border-indigo-700' : 'bg-white text-slate-700 border-slate-300')}
                    >{form.higherBetter ? tt('mtss.higher_better', 'Higher is better (fluency, accuracy)') : tt('mtss.lower_better', 'Lower is better (risk scales, errors)')}</button>
                  </div>
                  <div className="flex gap-2">
                    <div className="flex-1">
                      <label htmlFor="mtss-t2" className="block text-xs font-bold text-slate-600 mb-1">{tt('mtss.t2_label', 'Benchmark cut (T2 below/above)')}</label>
                      <input id="mtss-t2" type="text" inputMode="decimal" value={form.tier2Cut} onChange={(e) => setForm((f) => ({ ...f, tier2Cut: e.target.value }))}
                        className="w-full min-h-11 border border-slate-300 rounded-lg px-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                    </div>
                    <div className="flex-1">
                      <label htmlFor="mtss-t3" className="block text-xs font-bold text-slate-600 mb-1">{tt('mtss.t3_label', 'Intensive cut (T3 beyond)')}</label>
                      <input id="mtss-t3" type="text" inputMode="decimal" value={form.tier3Cut} onChange={(e) => setForm((f) => ({ ...f, tier3Cut: e.target.value }))}
                        className="w-full min-h-11 border border-slate-300 rounded-lg px-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                    </div>
                  </div>
                </div>
                <label htmlFor="mtss-paste" className="block text-xs font-bold text-slate-600 mt-2 mb-1">{tt('mtss.paste_label', 'Scores — one line per student: code, score (header rows are skipped)')}</label>
                <textarea id="mtss-paste" rows={5} value={form.paste} onChange={(e) => setForm((f) => ({ ...f, paste: e.target.value }))}
                  placeholder={'Code,Score\nJD,42\nMR,71\nAL,18'}
                  className="w-full text-xs font-mono border border-slate-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                <p className="text-xs text-slate-600 mt-1">{tt('mtss.cuts_note', 'Enter YOUR measure’s benchmark cut scores (publisher tables are measure- and season-specific — this tool ships none). "At the cut" counts as the less intensive band.')}</p>
                <button type="button" onClick={saveDataset} className="mt-2 min-h-11 px-3 py-2 rounded-lg bg-indigo-600 text-white text-sm font-bold hover:bg-indigo-700">{tt('mtss.save_dataset', 'Save window & triage')}</button>
              </div>

              {datasets.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {datasets.map((d) => (
                    <button key={d.id} type="button" aria-pressed={activeId === d.id}
                      onClick={() => { setActiveId(d.id); setChecked(Object.create(null)); setBoardQuery(''); }}
                      className={'min-h-11 px-3 py-1.5 rounded-full border text-xs font-bold ' + (activeId === d.id ? 'bg-indigo-600 text-white border-indigo-700' : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-100')}>
                      {d.label} · {d.window}
                    </button>
                  ))}
                </div>
              )}

              {active && board && (
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <p className="text-xs text-slate-600">{board.total} {tt('mtss.students', 'students')}{board.invalid.length > 0 ? (' · ' + board.invalid.length + ' ' + tt('mtss.invalid_rows', 'invalid/duplicate rows ignored')) : ''}</p>
                    <div className="flex flex-wrap items-center gap-2">
                      {board.total >= 6 && (
                        <input
                          id="mtss-board-search"
                          type="search"
                          value={boardQuery}
                          onChange={(e) => setBoardQuery(e.target.value)}
                          onKeyDown={(e) => {
                            if ((e.nativeEvent && e.nativeEvent.isComposing) || e.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return;
                            if (e.key === 'Escape' && boardQuery) { e.preventDefault(); e.stopPropagation(); setBoardQuery(''); }
                          }}
                          aria-label={tt('mtss.board_search_aria', 'Filter screening board by student code')}
                          placeholder={tt('mtss.board_search_placeholder', 'Find code…')}
                          className="min-h-11 w-36 rounded-lg border border-slate-300 bg-white px-2.5 text-xs text-slate-800 focus-visible:ring-2 focus-visible:ring-indigo-600"
                        />
                      )}
                      <button type="button" onClick={() => runProtectedExport('csv', () => mtssDownload('mtss-' + (active.window || 'window').replace(/\s+/g, '-') + '.csv', 'text/csv;charset=utf-8', '\uFEFF' + mtssCsv(active), addToast, tt('mtss.export_toast', 'Export started — check your downloads.'), tt('mtss.export_failed', 'Export failed: ')))}
                        className="min-h-11 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold text-slate-700 hover:bg-slate-100"><span aria-hidden="true">⬇️</span> {tt('mtss.export_csv', 'CSV')}</button>
                      <button type="button" data-mtss-export-html="true" onClick={() => runProtectedExport('html', () => mtssDownload('mtss-' + (active.window || 'window').replace(/\s+/g, '-') + '.html', 'text/html;charset=utf-8', mtssHtml(active), addToast, tt('mtss.export_toast', 'Export started — check your downloads.'), tt('mtss.export_failed', 'Export failed: ')))}
                        className="min-h-11 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold text-slate-700 hover:bg-slate-100"><span aria-hidden="true">🖨️</span> {tt('mtss.export_html', 'HTML')}</button>
                      <button type="button"
                        onClick={() => {
                          if (mtssVaultBackend().mode === 'locked') {
                            addToast(tt('mtss.vault_locked', 'Unlock the Sensitive Workspace vault before deleting screening windows.'), 'warning');
                            return;
                          }
                          if (armDelete === active.id) {
                            datasetsDirtyRef.current = true;
                            setDatasets((l) => l.filter((x) => x.id !== active.id));
                            if (progA === active.id) setProgA('');
                            if (progB === active.id) setProgB('');
                            setActiveId(null);
                            setChecked(Object.create(null));
                            setBoardQuery('');
                            setArmDelete(null);
                            addToast(tt('mtss.dataset_deleted', 'Window deleted.'), 'info');
                          }
                          else { setArmDelete(active.id); mtssAnnounce(tt('mtss.delete_arm_announce', 'Activate delete again to permanently remove this window.')); }
                        }}
                        className={'min-h-11 px-3 py-1.5 rounded-lg border text-xs font-bold ' + (armDelete === active.id ? 'bg-rose-600 text-white border-rose-700' : 'bg-white text-rose-700 border-rose-300 hover:bg-rose-50')}
                      >{armDelete === active.id ? tt('mtss.delete_confirm', 'Tap again to delete') : tt('mtss.delete', 'Delete')}</button>
                    </div>
                  </div>
                  {board.total > 0 && (
                    <div data-mtss-tier-distribution="true" className="mb-2.5 rounded-xl border border-slate-200 bg-white p-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-slate-700 mb-1.5 tabular-nums">
                        <span>{tt('mtss.distribution_title', 'Window distribution')}</span>
                        <span className="flex flex-wrap items-center gap-2 font-semibold">
                          <span className="text-emerald-800">T1: {tierPct(1)}% ({board.tiers[1].length})</span>
                          <span className="text-amber-800">T2: {tierPct(2)}% ({board.tiers[2].length})</span>
                          <span className="text-rose-800">T3: {tierPct(3)}% ({board.tiers[3].length})</span>
                        </span>
                      </div>
                      <div className="h-2.5 w-full rounded-full overflow-hidden bg-slate-100 flex" aria-hidden="true">
                        {board.tiers[1].length > 0 && <div className="bg-emerald-600 h-full transition-all motion-reduce:transition-none" style={{ width: ((board.tiers[1].length / board.total) * 100) + '%' }} />}
                        {board.tiers[2].length > 0 && <div className="bg-amber-500 h-full transition-all motion-reduce:transition-none" style={{ width: ((board.tiers[2].length / board.total) * 100) + '%' }} />}
                        {board.tiers[3].length > 0 && <div className="bg-rose-600 h-full transition-all motion-reduce:transition-none" style={{ width: ((board.tiers[3].length / board.total) * 100) + '%' }} />}
                      </div>
                    </div>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {[3, 2, 1].map((tier) => {
                      const tierRows = board.tiers[tier] || [];
                      const visibleRows = normalizedBoardQuery
                        ? tierRows.filter((r) => String(r.code || '').toLowerCase().indexOf(normalizedBoardQuery) !== -1)
                        : tierRows;
                      const allTierSelected = tier !== 1 && tierRows.length > 0 && tierRows.every((r) => isCheckedCode(checked, r.code));
                      return (
                        <div key={tier} className={'rounded-xl border p-2 ' + MTSS_TIER_META[tier].cls}>
                          <div className="flex items-start justify-between gap-1.5">
                            <h4 className="text-xs font-bold leading-snug">{tt('mtss.tier_' + tier, MTSS_TIER_META[tier].label)} ({visibleRows.length}{normalizedBoardQuery ? ('/' + tierRows.length) : ''})</h4>
                            {tier !== 1 && tierRows.length > 0 && (
                              <button
                                type="button"
                                data-mtss-select-tier={tier}
                                aria-pressed={allTierSelected}
                                aria-label={(allTierSelected ? tt('mtss.unselect_tier_aria', 'Unselect all Tier') : tt('mtss.select_tier_aria', 'Select all Tier')) + ' ' + tier}
                                onClick={() => toggleTierSelection(tier)}
                                className={'shrink-0 min-h-11 px-2.5 py-1 rounded-lg border text-xs font-bold transition-colors motion-reduce:transition-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-1 ' + (allTierSelected ? 'bg-indigo-600 text-white border-indigo-700' : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-100')}
                              >
                                {allTierSelected ? tt('mtss.unselect_all', 'Unselect') : tt('mtss.select_all', 'Select all')}
                              </button>
                            )}
                          </div>
                          <ul className="mt-1 space-y-0.5">
                            {visibleRows.map((r) => (
                              <li key={r.code} className="flex items-center gap-1.5 text-xs">
                                {tier !== 1 && (
                                  <label className="min-w-11 min-h-11 inline-flex items-center justify-center shrink-0 cursor-pointer -my-2 -ml-2">
                                    <input type="checkbox" checked={isCheckedCode(checked, r.code)} onChange={() => toggleChecked(r.code)}
                                      aria-label={tt('mtss.check_aria', 'Select for grouping:') + ' ' + r.code} className="w-4 h-4 shrink-0" />
                                  </label>
                                )}
                                <span className="font-bold">{r.code}</span>
                                <span className="ms-auto tabular-nums">{r.score}</span>
                              </li>
                            ))}
                            {visibleRows.length === 0 && <li className="text-xs text-slate-700 italic">{normalizedBoardQuery ? tt('mtss.no_code_match', 'no match') : tt('mtss.tier_empty', 'none')}</li>}
                          </ul>
                        </div>
                      );
                    })}
                  </div>
                  <div className="mt-2 bg-white border border-slate-300 rounded-xl p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="text-xs font-bold text-slate-700">{tt('mtss.group_title', 'Create an intervention group from checked students')}</h4>
                      {selectedCount > 0 && (
                        <div data-mtss-selected-bar="true" className="flex items-center gap-1.5">
                          <span className="rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-indigo-800 tabular-nums">
                            {selectedCount} {tt('mtss.selected_short', 'selected')}
                          </span>
                          <button
                            type="button"
                            data-mtss-clear-selected="true"
                            onClick={() => setChecked(Object.create(null))}
                            className="min-h-11 px-2.5 py-1 rounded-lg border border-slate-300 bg-white text-xs font-bold text-slate-700 hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-1 transition-colors motion-reduce:transition-none"
                          >
                            {tt('mtss.clear_selected', 'Clear')}
                          </button>
                        </div>
                      )}
                    </div>
                    <div className="mt-1.5 flex flex-wrap gap-2 items-end">
                      <div className="flex-1 min-w-40">
                        <label htmlFor="mtss-group-name" className="block text-xs font-bold text-slate-600 mb-0.5">{tt('mtss.group_name', 'Group name')}</label>
                        <input id="mtss-group-name" type="text" value={groupName} onChange={(e) => setGroupName(e.target.value)}
                          className="w-full min-h-11 border border-slate-300 rounded-lg px-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                      </div>
                      <div className="flex-1 min-w-40">
                        <label htmlFor="mtss-group-focus" className="block text-xs font-bold text-slate-600 mb-0.5">{tt('mtss.group_focus', 'Focus (e.g. decoding, fluency)')}</label>
                        <input id="mtss-group-focus" type="text" value={groupFocus} onChange={(e) => setGroupFocus(e.target.value)}
                          className="w-full min-h-11 border border-slate-300 rounded-lg px-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                      </div>
                      <button type="button" onClick={createGroup} className="min-h-11 px-3 py-2 rounded-lg bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700">{tt('mtss.create_group', 'Create group')}</button>
                    </div>
                  </div>
                  <p className="mt-2 text-xs text-slate-600">
                    {tt('mtss.integrity_note', 'Tiers here are suggested risk bands from ONE screener against the cut scores you entered — a flag for team review, never a placement. MTSS teams decide with multiple data sources (progress monitoring, classroom evidence, family input). All computation happens on this device.')}
                  </p>
                </div>
              )}
              {!active && datasets.length === 0 && <p className="text-sm text-slate-600 bg-white border border-slate-300 rounded-xl p-3">{tt('mtss.empty', 'Paste your first screening window above to build the tier board.')}</p>}
            </div>
          )}

          {tab === 'groups' && (
            <div>
              <h3 className="text-sm font-bold text-slate-700 mb-2">{tt('mtss.groups_title', 'Intervention groups')}</h3>
              {groups.length === 0 && <p className="text-sm text-slate-600 bg-white border border-slate-300 rounded-xl p-3">{tt('mtss.no_groups', 'No groups yet — check students on the Screen tab and create one.')}</p>}
              <ul className="space-y-1.5">
                {groups.map((g) => (
                  <li key={g.id} className="bg-white border border-slate-300 rounded-xl p-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <span className="block font-bold text-sm text-slate-800">{g.name}{g.focus ? <span className="font-normal text-slate-600"> — {g.focus}</span> : null}</span>
                        <span className="block text-xs text-slate-600">{g.measure} · {g.window} · {tt('mtss.started', 'created')} {g.createdAt}</span>
                      </div>
                      <button type="button"
                        aria-label={(armDelete === g.id ? tt('mtss.delete_confirm', 'Tap again to delete') : tt('mtss.delete', 'Delete')) + ' ' + String(g.name || '')}
                        onClick={() => {
                          if (mtssVaultBackend().mode === 'locked') {
                            addToast(tt('mtss.vault_locked', 'Unlock the Sensitive Workspace vault before deleting intervention groups.'), 'warning');
                            return;
                          }
                          if (armDelete === g.id) { groupsDirtyRef.current = true; setGroups((l) => l.filter((x) => x.id !== g.id)); setArmDelete(null); addToast(tt('mtss.group_deleted', 'Group deleted.'), 'info'); }
                          else { setArmDelete(g.id); mtssAnnounce(tt('mtss.delete_group_arm_announce', 'Activate delete again to permanently remove this group.')); }
                        }}
                        className={'shrink-0 min-h-11 px-3 py-1.5 rounded-lg border text-xs font-bold ' + (armDelete === g.id ? 'bg-rose-600 text-white border-rose-700' : 'bg-white text-rose-700 border-rose-300 hover:bg-rose-50')}
                      >{armDelete === g.id ? tt('mtss.delete_confirm', 'Tap again to delete') : tt('mtss.delete', 'Delete')}</button>
                    </div>
                    <ul className="mt-1.5 flex flex-wrap gap-1">
                      {(Array.isArray(g.members) ? g.members : []).map((m) => <li key={m} className="text-xs font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-800 border border-indigo-200">{m}</li>)}
                    </ul>
                  </li>
                ))}
              </ul>
              {groups.length > 0 && (
                <p className="mt-3 text-xs text-slate-600">{tt('mtss.groups_note', 'For delivering interventions, the teacher-facing side of AlloFlow (SEL Hub routines, accessible materials, Take-Home Packs) is the natural next stop — groups here are the roster, not the intervention.')}</p>
              )}
            </div>
          )}

          {tab === 'progress' && (
            <div>
              <h3 className="text-sm font-bold text-slate-700 mb-1">{tt('mtss.progress_title', 'Window over window')}</h3>
              <p className="text-xs text-slate-600 mb-2">{tt('mtss.progress_hint', 'Compare two saved windows of the SAME measure (matching student codes). Movement toward less intensive bands is the win condition.')}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-2">
                {[['A', progA, setProgA], ['B', progB, setProgB]].map(([label, val, setter]) => (
                  <div key={label}>
                    <label htmlFor={'mtss-prog-' + label} className="block text-xs font-bold text-slate-600 mb-0.5">{tt('mtss.window', 'Window')} {label}</label>
                    <select id={'mtss-prog-' + label} value={val} onChange={(e) => setter(e.target.value)}
                      className="w-full min-h-11 border border-slate-300 rounded-lg px-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500">
                      <option value="">{tt('mtss.pick_window', 'Choose…')}</option>
                      {datasets.map((d) => <option key={d.id} value={d.id}>{d.label} · {d.window}</option>)}
                    </select>
                  </div>
                ))}
              </div>
              {dsA && dsB && dsA.id !== dsB.id && dsA.label !== dsB.label && (
                <p className="text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-lg p-2 mb-2">{tt('mtss.measure_mismatch', 'These windows are different measures — deltas across different measures are not comparable.')}</p>
              )}
              {dsA && dsB && dsA.id !== dsB.id && Boolean(dsA.cutpoints && dsA.cutpoints.higherBetter) !== Boolean(dsB.cutpoints && dsB.cutpoints.higherBetter) && (
                <p className="text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-lg p-2 mb-2">{tt('mtss.direction_mismatch', 'Window A and Window B have opposite score directions (higher-is-better vs. lower-is-better) — verify your cut-score direction before interpreting deltas.')}</p>
              )}
              {progress && (
                <div>
                  <p className="text-xs font-bold text-slate-800 mb-1.5">
                    {progress.summary.joined} {tt('mtss.matched', 'matched')} · {progress.summary.lessIntensive} {tt('mtss.moved_down', 'to less intensive')} · {progress.summary.moreIntensive} {tt('mtss.moved_up', 'to more intensive')} · {progress.summary.improvedScore} {tt('mtss.improved', 'improved scores')}
                  </p>
                  {progress.joined.length >= 2 && (
                    <div data-mtss-progress-filter="true" className="flex flex-wrap items-center gap-1.5 mb-2">
                      {[
                        { id: 'all', label: tt('mtss.filter_all', 'All') + ' (' + progress.summary.joined + ')' },
                        { id: 'less_intensive', label: tt('mtss.filter_less', 'Less intensive') + ' (' + progress.summary.lessIntensive + ')' },
                        { id: 'more_intensive', label: tt('mtss.filter_more', 'More intensive') + ' (' + progress.summary.moreIntensive + ')' },
                        { id: 'same', label: tt('mtss.filter_same', 'Same band') + ' (' + progress.summary.same + ')' },
                      ].map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          data-mtss-prog-filter={opt.id}
                          aria-pressed={progFilter === opt.id}
                          onClick={() => setProgFilter(opt.id)}
                          className={'min-h-11 px-2.5 py-1 rounded-full border text-xs font-bold transition-colors motion-reduce:transition-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-1 ' + (progFilter === opt.id ? 'bg-indigo-600 text-white border-indigo-700' : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100')}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  )}
                  <div className="overflow-x-auto bg-white border border-slate-300 rounded-xl p-2">
                    <table className="w-full text-xs border-collapse">
                      <caption className="sr-only">{tt('mtss.progress_caption', 'Per-student progress between the two windows')}</caption>
                      <thead>
                        <tr>
                          <th scope="col" className="text-start p-1.5 text-slate-600">{tt('mtss.col_student', 'Student')}</th>
                          <th scope="col" className="p-1.5 text-slate-600">A</th>
                          <th scope="col" className="p-1.5 text-slate-600">B</th>
                          <th scope="col" className="p-1.5 text-slate-600"><span aria-hidden="true">Δ</span><span className="sr-only">{tt('mtss.col_change', 'Change')}</span></th>
                          <th scope="col" className="p-1.5 text-slate-600">{tt('mtss.col_band', 'Band')}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredProgressJoined.map((j) => (
                          <tr key={j.code} className="border-t border-slate-200">
                            <th scope="row" className="text-start p-1.5 font-bold text-slate-800">{j.code}</th>
                            <td className="p-1.5 text-center text-slate-700 tabular-nums">{j.from}</td>
                            <td className="p-1.5 text-center text-slate-700 tabular-nums">{j.to}</td>
                            <td className={'p-1.5 text-center font-bold tabular-nums ' + (j.improvedScore ? 'text-green-800' : j.delta === 0 ? 'text-slate-600' : 'text-rose-800')}>{j.delta > 0 ? '+' + j.delta : j.delta}</td>
                            <td className="p-1.5 text-center text-slate-700">T{j.fromTier}→T{j.toTier}{j.movement === 'less_intensive' ? ' ✓' : ''}</td>
                          </tr>
                        ))}
                        {filteredProgressJoined.length === 0 && (
                          <tr className="border-t border-slate-200">
                            <td colSpan={5} className="p-2 text-center text-slate-600">
                              {tt('mtss.no_progress_match', 'No students in this movement band.')}
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                  {(progress.onlyA.length > 0 || progress.onlyB.length > 0) && (
                    <p className="mt-1.5 text-xs text-slate-600">
                      {progress.onlyA.length > 0 && (tt('mtss.only_a', 'Only in A:') + ' ' + progress.onlyA.join(', ') + '. ')}
                      {progress.onlyB.length > 0 && (tt('mtss.only_b', 'Only in B:') + ' ' + progress.onlyB.join(', ') + '.')}
                    </p>
                  )}
                </div>
              )}
              {datasets.length < 2 && <p className="text-sm text-slate-600 bg-white border border-slate-300 rounded-xl p-3">{tt('mtss.need_two', 'Save at least two screening windows to compare progress.')}</p>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
