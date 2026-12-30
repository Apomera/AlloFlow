/**
 * AlloFlow — Disproportionality Analyzer (admin tool) — MVP.
 *
 * Computes standard disproportionality metrics over AGGREGATE counts an
 * administrator enters or pastes (group name, enrollment, students with the
 * outcome). No student-level data, no names, nothing leaves the device.
 *
 * Metrics follow the conventional definitions used in IDEA significant-
 * disproportionality work:
 *   risk index       = students with outcome / group enrollment
 *   risk ratio (RR)  = group risk / risk of ALL OTHER students (the federal
 *                      comparison method; a specific comparison group is a
 *                      state-by-state variation this MVP does not implement)
 *   composition      = group share of outcomes vs group share of enrollment
 *
 * Integrity stance (deliberate, in-UI): the tool reports what the data says
 * and flags instability (small cells, zero-risk comparisons). It does NOT
 * declare "significant disproportionality" — thresholds and cell/n-size
 * minimums are set by each state under 34 CFR 300.647, and risk ratios
 * describe patterns, not causes. Root-cause review is the next step, not a
 * verdict.
 */

const DISPRO_ANALYSES_KEY = 'allo_dispro_analyses_v1';
const DISPRO_DRAFT_KEY = 'allo_dispro_draft_v1';
const DISPRO_SMALL_CELL = 10;

const DISPRO_OUTCOME_PRESETS = [
  'Office discipline referrals (1+)',
  'Out-of-school suspension (1+)',
  'In-school suspension (1+)',
  'Special education identification',
  'Gifted/talented identification',
  'Chronic absenteeism (10%+ days)',
];

function disproLoad(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
    return parsed == null ? fallback : parsed;
  } catch (_) { return fallback; }
}

function disproStore(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch (_) {}
}

function disproNextId() {
  return 'da_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
}

function disproDateStamp() {
  // The LOCAL calendar date. toISOString() is UTC, which in US time zones is
  // already tomorrow by late afternoon (5 pm in Portland in summer).
  // Here evening saves and exports were dated a day ahead.
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

// ── Pure metric engine ──────────────────────────────────────────────

// Optional alternate comparison (34 CFR 300.647(b)(1)(iv) pattern): when the
// in-district comparison group is too small to be reliable, states compare
// the group's risk against ALL OTHER STUDENTS IN THE STATE instead. The
// admin supplies those two statewide numbers; validation mirrors group rows.
function disproNum(v) {
  if (v == null || String(v).trim() === '') return NaN;
  return Number(v);
}

function disproNormalizeAlt(altComparison) {
  if (!altComparison) return null;
  const enrollment = disproNum(altComparison.enrollment);
  const students = disproNum(altComparison.students);
  if (!Number.isFinite(enrollment) || enrollment <= 0 || Math.floor(enrollment) !== enrollment) return null;
  if (!Number.isFinite(students) || students < 0 || Math.floor(students) !== students) return null;
  if (students > enrollment) return null;
  return { label: String(altComparison.label || 'All other students statewide'), enrollment, students, risk: students / enrollment };
}

// groups: [{name, enrollment, students}] with numbers already coerced.
// Returns per-group metrics + validation errors. Never throws on junk.
function disproCompute(groups, altComparison) {
  const errors = [];
  const clean = [];
  const seenNames = new Set();
  (groups || []).forEach((g, i) => {
    const name = String((g && g.name) || '').trim();
    const rawEnroll = g && g.enrollment;
    const rawStudents = g && g.students;
    const hasEnroll = rawEnroll != null && String(rawEnroll).trim() !== '';
    const hasStudents = rawStudents != null && String(rawStudents).trim() !== '';
    if (!name && !hasEnroll && !hasStudents) return; // blank row — ignore
    const enrollment = disproNum(rawEnroll);
    const students = disproNum(rawStudents);
    if (!name) { errors.push({ row: i, message: 'Row ' + (i + 1) + ' has counts but no group name.' }); return; }
    if (!Number.isFinite(enrollment) || enrollment < 0 || Math.floor(enrollment) !== enrollment) {
      errors.push({ row: i, message: '"' + name + '": enrollment must be a whole number.' }); return;
    }
    if (!Number.isFinite(students) || students < 0 || Math.floor(students) !== students) {
      errors.push({ row: i, message: '"' + name + '": student count must be a whole number.' }); return;
    }
    if (students > enrollment) {
      errors.push({ row: i, message: '"' + name + '": ' + students + ' students with the outcome exceeds enrollment of ' + enrollment + '. Counts must be unduplicated students, not incidents.' }); return;
    }
    // A repeated group is compared against "all others" that include its own
    // other row, so every copy's ratio is wrong (and understated): two
    // "Black" rows read 3.33 and 2.97 where the combined group is 3.86.
    const key = name.toLowerCase();
    if (seenNames.has(key)) {
      errors.push({ row: i, message: '"' + name + '" appears more than once. Combine its rows into one: each group is compared with all other students, which would include itself.' }); return;
    }
    seenNames.add(key);
    clean.push({ name, enrollment, students });
  });
  const totals = clean.reduce((acc, g) => ({ enrollment: acc.enrollment + g.enrollment, students: acc.students + g.students }), { enrollment: 0, students: 0 });
  const rows = clean.map((g) => {
    const othersEnroll = totals.enrollment - g.enrollment;
    const othersStudents = totals.students - g.students;
    const risk = g.enrollment > 0 ? g.students / g.enrollment : null;
    const riskOthers = othersEnroll > 0 ? othersStudents / othersEnroll : null;
    let riskRatio = null;
    const flags = [];
    if (risk != null && riskOthers != null) {
      if (riskOthers > 0) riskRatio = risk / riskOthers;
      else if (risk > 0) flags.push('zero_comparison_risk'); // RR undefined (division by zero-risk comparison)
      else riskRatio = null; // 0/0 pattern — no outcomes anywhere
    }
    if (g.enrollment > 0 && g.enrollment < DISPRO_SMALL_CELL) flags.push('small_group');
    if (othersEnroll > 0 && othersEnroll < DISPRO_SMALL_CELL) flags.push('small_comparison');
    const enrollShare = totals.enrollment > 0 ? g.enrollment / totals.enrollment : null;
    const outcomeShare = totals.students > 0 ? g.students / totals.students : null;
    return { name: g.name, enrollment: g.enrollment, students: g.students, risk, riskOthers, riskRatio, enrollShare, outcomeShare, flags };
  });
  const alt = disproNormalizeAlt(altComparison);
  if (alt) {
    rows.forEach((r) => {
      // Alternate RR is defined for every row when alt data is present; the
      // UI surfaces it only where the in-district comparison is unstable.
      r.altRiskRatio = (r.risk != null && alt.risk > 0) ? r.risk / alt.risk : null;
    });
  }
  return { rows, totals, errors, valid: rows.length >= 2 && errors.length === 0, altComparison: alt };
}

// Multi-period trend across SAVED analyses: analyses sharing an outcome
// label, sorted by date, become x-positions; each group name (exact match,
// first-seen order) becomes a series of risk ratios. Groups beyond the
// 8-slot categorical palette are listed as omitted, never silently dropped.
function disproTrendSeries(analyses) {
  const byOutcome = {};
  (analyses || []).forEach((a) => {
    if (!a || !Array.isArray(a.groups)) return;
    const key = String(a.outcomeLabel || '').trim() || '(no outcome label)';
    (byOutcome[key] = byOutcome[key] || []).push(a);
  });
  const out = [];
  Object.keys(byOutcome).forEach((outcomeLabel) => {
    const list = byOutcome[outcomeLabel].slice().sort((x, y) => String(x.date || '').localeCompare(String(y.date || '')));
    if (list.length < 2) return;
    const groupOrder = [];
    list.forEach((a) => {
      a.groups.forEach((g) => {
        const name = String((g && g.name) || '').trim();
        if (name && groupOrder.indexOf(name) === -1) groupOrder.push(name);
      });
    });
    const groups = groupOrder.slice(0, 8);
    const omitted = groupOrder.slice(8);
    const points = list.map((a) => ({ id: a.id, date: a.date || '', title: a.title || '' }));
    const series = {};
    groups.forEach((name) => {
      series[name] = list.map((a) => {
        const res = disproCompute(a.groups, a.altComparison);
        const row = res.rows.find((r) => r.name === name);
        return row && row.riskRatio != null ? row.riskRatio : null;
      });
    });
    out.push({ outcomeLabel, points, groups, omitted, series });
  });
  return out;
}

// Paste parser: comma / tab / semicolon separated lines of
// "group, enrollment, students-with-outcome". Header rows (non-numeric
// 2nd/3rd column) are skipped, not errors.
// Spreadsheet pastes are tab-separated and keep number formatting ("1,080"),
// so a line with a tab splits on tabs only; splitting on the comma too read
// "1,080" as 1. Otherwise ";" then ",", keeping a quoted field ("1,080") whole.
function disproSplitRow(line) {
  if (line.indexOf('\t') !== -1) return line.split('\t');
  const sep = line.indexOf(';') !== -1 ? ';' : ',';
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
function disproParsePaste(text) {
  const groups = [];
  const skipped = [];
  String(text || '').split(/\r?\n/).forEach((line) => {
    const t = line.trim();
    if (!t) return;
    const parts = disproSplitRow(t).map((p) => p.trim());
    if (parts.length < 3) { skipped.push(t); return; }
    const name = parts[0];
    // Reject headers containing words alongside digits (e.g. "Enrollment (2025)" or "ODR (1+)")
    const numOf = (s) => {
      const c = String(s).trim().replace(/,/g, '');
      return /^-?\d+(?:\.\d+)?$/.test(c) ? Number(c) : NaN;
    };
    const enrollment = numOf(parts[1]);
    const students = numOf(parts[2]);
    if (!name || !Number.isFinite(enrollment) || !Number.isFinite(students)) { skipped.push(t); return; }
    groups.push({ name, enrollment, students });
  });
  return { groups, skipped };
}

function disproFmtPct(v, digits) {
  return v == null ? '—' : ((v * 100).toFixed(digits == null ? 1 : digits) + '%');
}

function disproFmtRatio(v) {
  return v == null ? '—' : v.toFixed(2);
}

function disproResultCsv(analysis, result) {
  const esc = (v) => {
    const raw = v == null ? '' : String(v);
    const s = (/^[\t\r\n]/.test(raw) || /^\s*[=+\-@|]/.test(raw)) ? "'" + raw : raw;
    return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  };
  const head = ['group', 'enrollment', 'students_with_outcome', 'risk_index', 'risk_ratio_vs_all_others', 'alternate_risk_ratio', 'enrollment_share', 'outcome_share', 'flags'];
  const lines = [head.join(',')];
  result.rows.forEach((r) => {
    lines.push([
      esc(r.name), r.enrollment, r.students,
      r.risk == null ? '' : r.risk.toFixed(4),
      r.riskRatio == null ? '' : r.riskRatio.toFixed(4),
      r.altRiskRatio == null ? '' : r.altRiskRatio.toFixed(4),
      r.enrollShare == null ? '' : r.enrollShare.toFixed(4),
      r.outcomeShare == null ? '' : r.outcomeShare.toFixed(4),
      esc(r.flags.join('|')),
    ].join(','));
  });
  lines.push(['TOTAL', result.totals.enrollment, result.totals.students, '', '', '', '', '', ''].join(','));
  if (result.altComparison) {
    lines.push('');
    lines.push(esc('Alternate comparison: ' + result.altComparison.label + ' — ' + result.altComparison.students + '/' + result.altComparison.enrollment + ' (risk ' + (result.altComparison.risk * 100).toFixed(2) + '%). Alternate risk ratio = group risk / this risk; used when the in-district comparison is too small to be reliable.'));
  }
  lines.push('');
  lines.push(esc('Outcome: ' + (analysis.outcomeLabel || '')));
  lines.push(esc('Date: ' + (analysis.date || '')));
  lines.push(esc('Method: risk ratio vs all other students (aggregate counts; computed locally in AlloFlow). Descriptive only — state-set thresholds and minimum cell/n-sizes under 34 CFR 300.647 determine any formal finding.'));
  return lines.join('\r\n');
}

function disproEscHtml(v) {
  return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function disproResultHtml(analysis, result) {
  const esc = disproEscHtml;
  const rawLang = String((typeof document !== 'undefined' && document.documentElement && document.documentElement.lang) || 'en').trim();
  const safeLang = /^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(rawLang) ? rawLang : 'en';
  const isRtl = (typeof document !== 'undefined' && document.documentElement && document.documentElement.dir === 'rtl') || /^(?:ar|he|iw|fa|ur|ps|sd|yi|ckb|dv)(?:-|$)/i.test(safeLang);
  const pct = (v) => v == null ? '—' : (v * 100).toFixed(2) + '%';
  const flagLabel = (f) => (typeof DISPRO_FLAG_TEXT !== 'undefined' && DISPRO_FLAG_TEXT[f]) ? DISPRO_FLAG_TEXT[f] : String(f || '');
  const hasSmallCell = (result.rows || []).some((r) => (r && (Number(r.enrollment) < 10 || Number(r.students) < 10 || (Array.isArray(r.flags) && (r.flags.indexOf('small_group') !== -1 || r.flags.indexOf('small_comparison') !== -1)))));
  const rowsHtml = (result.rows || []).map((r) => '<tr><td><strong>' + esc(r.name) + '</strong></td><td>' + esc(r.enrollment) + '</td><td>' + esc(r.students) + '</td><td>' + esc(pct(r.risk)) + '</td><td>' + esc(disproFmtRatio(r.riskRatio)) + '</td><td>' + esc(disproFmtRatio(r.altRiskRatio)) + '</td><td>' + esc(pct(r.enrollShare)) + '</td><td>' + esc(pct(r.outcomeShare)) + '</td><td>' + esc((r.flags || []).map(flagLabel).join('; ') || '—') + '</td></tr>').join('');
  const smallCellBanner = hasSmallCell
    ? '<div class="caution" role="note"><strong>CONFIDENTIAL / Small-Cell Privacy Notice:</strong> One or more subgroups have counts under 10. Suppress small cells before external publication under FERPA and state privacy guidance.</div>'
    : '';
  const altNote = result.altComparison
    ? '<p class="note"><strong>Alternate comparison:</strong> ' + esc(result.altComparison.label) + ' — ' + esc(result.altComparison.students) + '/' + esc(result.altComparison.enrollment) + ' (risk ' + esc((result.altComparison.risk * 100).toFixed(2)) + '%).</p>'
    : '';
  return '<!DOCTYPE html><html lang="' + esc(safeLang) + '"' + (isRtl ? ' dir="rtl"' : '') + '><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; base-uri \'none\'; form-action \'none\'; object-src \'none\'; connect-src \'none\';"><meta name="referrer" content="no-referrer"><title>' + esc((analysis && analysis.title) || 'Disproportionality Analysis') + '</title><style>:root{color-scheme:light;print-color-adjust:exact;-webkit-print-color-adjust:exact}@page{size:landscape;margin:12mm}body{font-family:system-ui,-apple-system,"Segoe UI",sans-serif;max-width:980px;margin:20px auto;padding:0 16px;color:#1e293b;background:#ffffff;line-height:1.45}h1{font-size:1.35rem;border-bottom:2px solid #4f46e5;padding-bottom:6px;margin:0 0 6px}.meta,.note{font-size:12px;color:#475569;margin:6px 0}.caution{margin:10px 0;padding:8px 12px;background:#fef2f2;border:1px solid #fca5a5;border-radius:6px;color:#991b1b;font-size:12px}table{width:100%;border-collapse:collapse;font-size:12px;margin-top:12px}th,td{border:1px solid #cbd5e1;padding:6px 8px;text-align:start}th{background:#f1f5f9;font-weight:700}tfoot td{font-weight:700;background:#f8fafc}footer{margin-top:20px;border-top:1px solid #cbd5e1;padding-top:8px;font-size:11px;color:#475569}@media print{body{margin:0;padding:0}tr{break-inside:avoid}}</style></head><body><main><h1>' + esc((analysis && analysis.title) || 'Disproportionality Risk-Ratio Report') + '</h1><p class="meta">Outcome: <strong>' + esc((analysis && analysis.outcomeLabel) || '—') + '</strong> · Date: ' + esc((analysis && analysis.date) || '—') + '</p>' + smallCellBanner + '<table><thead><tr><th>Group</th><th>Enrollment</th><th>With Outcome</th><th>Risk Index</th><th>Risk Ratio</th><th>Alt. Risk Ratio</th><th>Enrollment Share</th><th>Outcome Share</th><th>Flags</th></tr></thead><tbody>' + rowsHtml + '</tbody><tfoot><tr><td>TOTAL</td><td>' + esc(result.totals.enrollment) + '</td><td>' + esc(result.totals.students) + '</td><td colspan="6"></td></tr></tfoot></table>' + altNote + '</main><footer>Method: risk ratio vs all other students (aggregate counts; computed locally in AlloFlow). Descriptive only — state-set thresholds and minimum cell/n-sizes under 34 CFR 300.647 determine any formal finding.</footer></body></html>';
}

function disproDownload(filename, mime, content, addToast, okMsg, failMsg) {
  try {
    const raw = String(filename || 'disproportionality-report.txt').trim();
    const dot = raw.lastIndexOf('.');
    const ext = (dot > 0 && dot >= raw.length - 8) ? raw.slice(dot).replace(/[^a-zA-Z0-9.]/g, '') : '';
    const stem = (ext ? raw.slice(0, dot) : raw).replace(/[\\/:*?"<>|\x00-\x1f]+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '').slice(0, 84) || 'disproportionality-report';
    const url = URL.createObjectURL(new Blob([content], { type: mime }));
    const a = document.createElement('a');
    a.href = url;
    a.download = stem + ext;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      try { if (a.parentNode) document.body.removeChild(a); } catch (_) {}
      try { URL.revokeObjectURL(url); } catch (_) {}
    }, 1500);
    addToast(okMsg, 'info');
  } catch (e) {
    addToast(failMsg + String(e && e.message), 'error');
  }
}

function disproAnnounce(message) {
  try {
    if (typeof document === 'undefined' || typeof document.getElementById !== 'function') return;
    const region = document.getElementById('allo-live-dispro');
    if (region) { region.textContent = ''; region.textContent = message; }
  } catch (_) {}
}

const DISPRO_FLAG_TEXT = {
  small_group: 'Group enrollment under 10 — the risk ratio is unstable; interpret with caution.',
  small_comparison: 'Comparison group (all other students) under 10 — unstable.',
  zero_comparison_risk: 'No other student has the outcome, so the risk ratio is undefined (division by zero risk).',
};

// ── Risk-ratio chart (module scope, stateless) ──────────────────────
// Horizontal bars, single hue (magnitude), reference line at RR = 1.0.
// Literal hex — SVG presentation attributes can't take CSS var(). The
// results table right above is the accessible/keyboard data path.
function DisproChart({ rows, tt }) {
  const plotRows = rows.filter((r) => r.riskRatio != null);
  if (plotRows.length === 0) return null;
  const maxRR = Math.max(...plotRows.map((r) => r.riskRatio));
  const axisMax = Math.max(2, Math.ceil(maxRR * 2) / 2 + 0.5);
  const ROW_H = 26, ML = 150, MR = 56, MT = 18, MB = 22;
  const W = 560, PW = W - ML - MR;
  const H = MT + MB + plotRows.length * ROW_H;
  const x = (v) => ML + (v / axisMax) * PW;
  const ticks = [];
  const tickStep = axisMax <= 4 ? 0.5 : Math.max(1, Math.ceil(axisMax / 8));
  for (let v = 0; v <= axisMax + 0.001; v += tickStep) ticks.push(Math.round(v * 2) / 2);
  return (
    <div className="overflow-x-auto mt-2">
      <svg viewBox={'0 0 ' + W + ' ' + H} width="100%" style={{ minWidth: '480px', maxWidth: '620px' }} role="img"
        aria-label={tt('dispro.chart_aria', 'Bar chart of each group’s risk ratio versus all other students. Exact values are in the results table above.')}>
        {ticks.map((v) => (
          <g key={v}>
            <line className={v === 1 ? 'dispro-svg-parity' : 'dispro-svg-grid'} x1={x(v)} x2={x(v)} y1={MT - 4} y2={H - MB} stroke={v === 1 ? '#898781' : '#e1e0d9'} strokeWidth={v === 1 ? '1.5' : '1'} strokeDasharray={v === 1 ? '4 3' : 'none'} />
            <text className="dispro-svg-axis" x={x(v)} y={H - 8} textAnchor="middle" fontSize="12" fill="#52514e">{v}</text>
          </g>
        ))}
        {!ticks.includes(1) && <line className="dispro-svg-parity" x1={x(1)} x2={x(1)} y1={MT - 4} y2={H - MB} stroke="#898781" strokeWidth="1.5" strokeDasharray="4 3" />}
        <text className="dispro-svg-axis" x={x(1)} y={MT - 6} textAnchor="middle" fontSize="12" fill="#52514e">{tt('dispro.chart_parity', 'parity (1.0)')}</text>
        {plotRows.map((r, i) => {
          const y = MT + i * ROW_H + 5;
          const barW = Math.max(1, x(Math.min(r.riskRatio, axisMax)) - x(0));
          return (
            <g key={r.name}>
              <text className="dispro-svg-label" x={ML - 8} y={y + 11} textAnchor="end" fontSize="12" fill="#0b0b0b">{r.name.length > 22 ? r.name.slice(0, 21) + '…' : r.name}</text>
              <rect className="dispro-svg-bar" x={x(0)} y={y} width={barW} height="14" rx="4" fill="#2a78d6">
                <title>{r.name + ': RR ' + r.riskRatio.toFixed(2) + ' · risk ' + disproFmtPct(r.risk) + ' vs ' + disproFmtPct(r.riskOthers) + ' for all others'}</title>
              </rect>
              <text className="dispro-svg-axis" x={x(0) + barW + 6} y={y + 11} fontSize="12" fontWeight="600" fill="#52514e">{r.riskRatio.toFixed(2)}{r.flags.length ? ' †' : ''}</text>
            </g>
          );
        })}
        <line className="dispro-svg-grid" x1={ML} x2={ML} y1={MT - 4} y2={H - MB} stroke="#c3c2b7" strokeWidth="1" />
      </svg>
    </div>
  );
}

// ── Multi-period trend chart (module scope, stateless) ──────────────
// Validated 8-slot categorical order (adjacent-pairlist safe for lines);
// literal hex — SVG attrs can't take var(). Legend always; direct end-labels
// only up to 4 series (palette relief rule); table below is the a11y path.
const DISPRO_TREND_COLORS = ['#2a78d6', '#eb6834', '#1baf7a', '#eda100', '#e87ba4', '#008300', '#4a3aa7', '#e34948'];

function DisproTrendChart({ trend, tt }) {
  const n = trend.points.length;
  const labelable = trend.groups.length <= 4;
  const W = 630, H = 230, ML = 40, MR = labelable ? 158 : 24, MT = 12, MB = 26;
  const PW = W - ML - MR, PH = H - MT - MB;
  const allRR = trend.groups.flatMap((g) => trend.series[g]).filter((v) => v != null);
  const axisMax = Math.max(2, Math.ceil(Math.max(1, ...allRR) * 2) / 2 + 0.5);
  const px = (i) => ML + (n === 1 ? PW / 2 : (i * PW) / (n - 1));
  const py = (v) => MT + PH - (Math.min(v, axisMax) / axisMax) * PH;
  const yTicks = [];
  const yStep = axisMax <= 4 ? 0.5 : Math.max(1, Math.ceil(axisMax / 8));
  for (let v = 0; v <= axisMax + 0.001; v += yStep) yTicks.push(Math.round(v * 2) / 2);
  const ends = labelable ? trend.groups.map((g, gi) => {
    const arr = trend.series[g];
    let last = -1;
    for (let i = arr.length - 1; i >= 0; i -= 1) if (arr[i] != null) { last = i; break; }
    return last === -1 ? null : { g, gi, y: py(arr[last]), v: arr[last] };
  }).filter(Boolean).sort((a, b) => a.y - b.y) : [];
  for (let i = 1; i < ends.length; i += 1) {
    if (ends[i].y - ends[i - 1].y < 14) ends[i].y = ends[i - 1].y + 14;
  }
  return (
    <div>
      <div className="flex flex-wrap gap-3 mt-1" aria-hidden="true">
        {trend.groups.map((g, gi) => (
          <span key={g} className="inline-flex items-center gap-1.5 text-xs text-slate-600">
            <span className="inline-block w-3 h-3 rounded-sm" style={{ backgroundColor: DISPRO_TREND_COLORS[gi] }} />
            {g}
          </span>
        ))}
      </div>
      <div className="overflow-x-auto">
        <svg viewBox={'0 0 ' + W + ' ' + H} width="100%" style={{ minWidth: '480px', maxWidth: '660px' }} role="img"
          aria-label={tt('dispro.trend_aria', 'Line chart of each group’s risk ratio across saved analyses. Exact values are in the data table below.')}>
          {yTicks.map((v) => (
            <g key={v}>
              <line className={v === 1 ? 'dispro-svg-parity' : 'dispro-svg-grid'} x1={ML} x2={ML + PW} y1={py(v)} y2={py(v)} stroke={v === 1 ? '#898781' : '#e1e0d9'} strokeWidth={v === 1 ? '1.5' : '1'} strokeDasharray={v === 1 ? '4 3' : 'none'} />
              <text className="dispro-svg-axis" x={ML - 5} y={py(v) + 4} textAnchor="end" fontSize="12" fill="#52514e">{v}</text>
            </g>
          ))}
          <text className="dispro-svg-axis" x={ML + 4} y={py(1) - 4} fontSize="12" fill="#52514e">{tt('dispro.chart_parity', 'parity (1.0)')}</text>
          {trend.points.map((p, i) => (
            <text className="dispro-svg-axis" key={p.id} x={px(i)} y={H - 8} textAnchor="middle" fontSize="12" fill="#52514e">{p.date}</text>
          ))}
          {trend.groups.map((g, gi) => {
            const arr = trend.series[g];
            const color = DISPRO_TREND_COLORS[gi];
            const segments = [];
            let current = [];
            arr.forEach((v, i) => {
              if (v != null) current.push([px(i), py(v)]);
              else if (current.length) { segments.push(current); current = []; }
            });
            if (current.length) segments.push(current);
            return (
              <g key={g}>
                {segments.map((seg, si) => seg.length > 1 ? (
                  <polyline className="dispro-svg-line" key={si} points={seg.map((pt) => pt[0] + ',' + pt[1]).join(' ')} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                ) : null)}
                {arr.map((v, i) => v != null ? (
                  <circle className="dispro-svg-dot" key={i} cx={px(i)} cy={py(v)} r="4" fill={color} stroke="#ffffff" strokeWidth="2">
                    <title>{g + ' · ' + trend.points[i].date + ' · RR ' + v.toFixed(2)}</title>
                  </circle>
                ) : null)}
              </g>
            );
          })}
          {ends.map((e) => (
            <text className="dispro-svg-label" key={e.g} x={ML + PW + 8} y={e.y + 4} fontSize="12" fontWeight="600" fill="#52514e">{(e.g.length > 14 ? e.g.slice(0, 13) + '…' : e.g)} {e.v.toFixed(2)}</text>
          ))}
        </svg>
      </div>
      <details className="mt-1">
        <summary className="text-xs text-slate-600 underline decoration-dotted cursor-pointer min-h-11 inline-flex items-center">{tt('dispro.trend_table', 'Data table')}</summary>
        <div className="overflow-x-auto">
          <table className="mt-1 text-xs border-collapse">
            <thead>
              <tr>
                <th scope="col" className="text-start p-1 text-slate-600">{tt('dispro.col_group', 'Group')}</th>
                {trend.points.map((p) => <th key={p.id} scope="col" className="text-start p-1 text-slate-600">{p.date}</th>)}
              </tr>
            </thead>
            <tbody>
              {trend.groups.map((g) => (
                <tr key={g} className="border-t border-slate-200">
                  <th scope="row" className="text-start p-1 font-normal text-slate-700">{g}</th>
                  {trend.series[g].map((v, i) => <td key={i} className="p-1 text-slate-700">{v == null ? '—' : v.toFixed(2)}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
      {trend.omitted.length > 0 && (
        <p className="text-xs text-amber-800 mt-1">{tt('dispro.trend_omitted', 'Not charted (over the 8-series limit):')} {trend.omitted.join(', ')} — {tt('dispro.trend_omitted_hint', 'still present in each saved analysis.')}</p>
      )}
    </div>
  );
}

// ── Results block (shared by live analysis and saved view) ──────────
function DisproResults({ analysis, result, tt }) {
  const flagged = result.rows.filter((r) => r.flags.length > 0);
  const overallRate = result.totals.enrollment > 0
    ? disproFmtPct(result.totals.students / result.totals.enrollment)
    : '—';
  return (
    <div>
      <div data-dispro-highlights="true" className="mt-2 grid grid-cols-1 sm:grid-cols-3 gap-2">
        <div className="rounded-xl border border-slate-200 bg-white px-3 py-2">
          <span className="block text-xs font-bold uppercase tracking-wide text-slate-600">{tt('dispro.hl_enrollment', 'Total enrolled')}</span>
          <span className="block text-base font-bold text-slate-900 tabular-nums">{result.totals.enrollment.toLocaleString()}</span>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-3 py-2">
          <span className="block text-xs font-bold uppercase tracking-wide text-slate-600">{tt('dispro.hl_overall', 'Overall outcome rate')}</span>
          <span className="block text-base font-bold text-slate-900 tabular-nums">{overallRate} <span className="text-xs font-normal text-slate-600">({result.totals.students.toLocaleString()})</span></span>
        </div>
        <div className={'rounded-xl border px-3 py-2 ' + (flagged.length > 0 ? 'border-amber-300 bg-amber-50' : 'border-emerald-200 bg-emerald-50')}>
          <span className={'block text-xs font-bold uppercase tracking-wide ' + (flagged.length > 0 ? 'text-amber-900' : 'text-emerald-900')}>{tt('dispro.hl_stability', 'Cell stability')}</span>
          <span className={'block text-sm font-bold ' + (flagged.length > 0 ? 'text-amber-900' : 'text-emerald-900')}>
            {flagged.length > 0 ? (flagged.length + ' ' + tt('dispro.hl_flagged', 'group(s) with caution †')) : tt('dispro.hl_stable', 'All cells meet floor')}
          </span>
        </div>
      </div>
      <div className="overflow-x-auto bg-white border border-slate-300 rounded-xl p-2 mt-2">
        <table className="w-full text-xs border-collapse">
          <caption className="text-start text-sm font-bold text-slate-700 p-1">{(analysis.outcomeLabel || tt('dispro.results_caption', 'Results'))} — {analysis.date}</caption>
          <thead>
            <tr>
              <th scope="col" className="text-start p-1.5 text-slate-600">{tt('dispro.col_group', 'Group')}</th>
              <th scope="col" className="p-1.5 text-slate-600">{tt('dispro.col_enrollment', 'Enrollment')}</th>
              <th scope="col" className="p-1.5 text-slate-600">{tt('dispro.col_students', 'Students with outcome')}</th>
              <th scope="col" className="p-1.5 text-slate-600">{tt('dispro.col_risk', 'Risk index')}</th>
              <th scope="col" className="p-1.5 text-slate-600">{tt('dispro.col_rr', 'Risk ratio')}</th>
              <th scope="col" className="p-1.5 text-slate-600">{tt('dispro.col_composition', 'Outcome share vs enrollment share')}</th>
            </tr>
          </thead>
          <tbody>
            {result.rows.map((r) => (
              <tr key={r.name} className="border-t border-slate-200">
                <th scope="row" className="text-start p-1.5 font-normal text-slate-800">{r.name}{r.flags.length > 0 && <span aria-hidden="true"> †</span>}</th>
                <td className="p-1.5 text-center text-slate-700">{r.enrollment}</td>
                <td className="p-1.5 text-center text-slate-700">{r.students}</td>
                <td className="p-1.5 text-center text-slate-700">{disproFmtPct(r.risk)}</td>
                <td className={'p-1.5 text-center font-bold ' + (r.riskRatio != null && r.riskRatio >= 2 ? 'text-rose-800' : 'text-slate-800')}>
                  {disproFmtRatio(r.riskRatio)}
                  {r.altRiskRatio != null && (r.flags.indexOf('small_comparison') !== -1 || r.flags.indexOf('zero_comparison_risk') !== -1) && (
                    <span className="block text-xs font-normal text-slate-600">{tt('dispro.alt_short', 'alt')} {r.altRiskRatio.toFixed(2)}</span>
                  )}
                </td>
                <td className="p-1.5 text-center text-slate-700">{disproFmtPct(r.outcomeShare)} vs {disproFmtPct(r.enrollShare)}</td>
              </tr>
            ))}
            <tr className="border-t-2 border-slate-300">
              <th scope="row" className="text-start p-1.5 font-bold text-slate-700">{tt('dispro.total', 'Total')}</th>
              <td className="p-1.5 text-center font-bold text-slate-700">{result.totals.enrollment}</td>
              <td className="p-1.5 text-center font-bold text-slate-700">{result.totals.students}</td>
              <td className="p-1.5 text-center text-slate-700">{result.totals.enrollment > 0 ? disproFmtPct(result.totals.students / result.totals.enrollment) : '—'}</td>
              <td className="p-1.5" />
              <td className="p-1.5" />
            </tr>
          </tbody>
        </table>
      </div>
      <DisproChart rows={result.rows} tt={tt} />
      {result.altComparison && (
        <p className="mt-2 text-xs text-slate-600 bg-slate-100 border border-slate-200 rounded-lg p-2">
          <span className="font-bold">{tt('dispro.alt_note_title', 'Alternate comparison on file:')}</span>{' '}
          {result.altComparison.label} — {result.altComparison.students}/{result.altComparison.enrollment} ({disproFmtPct(result.altComparison.risk, 2)}).{' '}
          {tt('dispro.alt_note', 'Where the in-district comparison is flagged unstable, the table shows the alternate risk ratio (group risk ÷ this risk) beneath the standard one — the 34 CFR 300.647 pattern for small comparison groups.')}
        </p>
      )}
      {flagged.length > 0 && (
        <div className="mt-2 bg-amber-50 border border-amber-300 rounded-xl p-3">
          <h4 className="text-xs font-bold text-amber-900">{tt('dispro.flags_title', '† Stability cautions')}</h4>
          <ul className="mt-1 space-y-0.5 text-xs text-amber-900 list-disc ps-4">
            {flagged.map((r) => r.flags.map((f) => (
              <li key={r.name + f}><span className="font-bold">{r.name}:</span> {tt('dispro.flag_' + f, DISPRO_FLAG_TEXT[f])}</li>
            )))}
          </ul>
        </div>
      )}
      <p className="mt-2 text-xs text-slate-600">
        {tt('dispro.integrity_note', 'Risk ratios compare each group to all other students (the federal comparison method) and describe patterns in this data — they do not establish causes, and no threshold here constitutes a formal finding: states set their own risk-ratio thresholds and minimum cell/n-sizes under 34 CFR 300.647, typically over multiple years. Elevated numbers are a prompt for root-cause review (referral practices, policy application, climate), not a verdict. Counts must be unduplicated students. All computation happens on this device.')}
      </p>
    </div>
  );
}

function _ensureDisproAnalyzerA11yCss() {
  if (typeof document === 'undefined' || !document.head || typeof document.getElementById !== 'function' || typeof document.createElement !== 'function') return;
  if (document.getElementById('allo-dispro-analyzer-a11y-css')) return;
  const style = document.createElement('style');
  style.id = 'allo-dispro-analyzer-a11y-css';
  const SC = '[data-dispro-analyzer="true"]';
  const RT = 'html[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) body';
  const DARK = ['html.dark body', 'html.theme-dark body', 'html[data-reading-theme="dark"] body', 'html body.dark', 'html body.theme-dark', 'html body[data-reading-theme="dark"]', 'html body .dark', 'html body .theme-dark', 'html body [data-reading-theme="dark"]'];
  const HC = ['html.theme-contrast body', 'html[data-reading-theme="highContrast"] body', 'html body.theme-contrast', 'html body[data-reading-theme="highContrast"]', 'html body .theme-contrast', 'html body [data-reading-theme="highContrast"]'];
  const on = (ps, suf) => ps.map((p) => `${p} ${SC}${suf}`).join(', ');
  style.textContent =
    '[data-dispro-analyzer="true"] button,[data-dispro-analyzer="true"] a,[data-dispro-analyzer="true"] summary,[data-dispro-analyzer="true"] [role="tab"],[data-dispro-analyzer="true"] [role="button"],[data-dispro-analyzer="true"] input,[data-dispro-analyzer="true"] select,[data-dispro-analyzer="true"] textarea{touch-action:manipulation}' +
    '[data-dispro-analyzer="true"] :focus-visible{outline:2px solid #4f46e5 !important;outline-offset:2px !important}' +
    '.theme-contrast [data-dispro-analyzer="true"] :focus-visible{outline:2px solid #ffff00 !important;outline-offset:2px !important}' +
    '[data-dispro-analyzer="true"][data-reading-theme]:not([data-reading-theme="default"]){background:var(--allo-rt-bg, #f8fafc) !important;color:var(--allo-rt-fg, #0f172a) !important;font-family:var(--allo-font-family, inherit);line-height:var(--allo-line-height, inherit);letter-spacing:var(--allo-letter-spacing, inherit)}' +
    '[data-dispro-analyzer="true"][data-reading-theme]:not([data-reading-theme="default"]) .bg-slate-50,[data-dispro-analyzer="true"][data-reading-theme]:not([data-reading-theme="default"]) .bg-white{background:var(--allo-rt-surface, var(--allo-rt-bg, #ffffff)) !important;color:var(--allo-rt-fg, #0f172a) !important;border-color:var(--allo-rt-border, #cbd5e1) !important}' +
    '[data-dispro-analyzer="true"][data-reading-theme]:not([data-reading-theme="default"]) .dispro-svg-label,[data-dispro-analyzer="true"][data-reading-theme]:not([data-reading-theme="default"]) .dispro-svg-axis{fill:var(--allo-rt-fg, #0f172a) !important}' +
    '@media (forced-colors: active){[data-dispro-analyzer="true"][role="dialog"]{background:Canvas !important;color:CanvasText !important;border:2px solid CanvasText !important}[data-dispro-analyzer="true"] :where(button,input,select,textarea){background:ButtonFace !important;color:ButtonText !important;border:2px solid ButtonText !important}[data-dispro-analyzer="true"] .dispro-svg-label,[data-dispro-analyzer="true"] .dispro-svg-axis{fill:CanvasText !important}[data-dispro-analyzer="true"] .dispro-svg-grid,[data-dispro-analyzer="true"] .dispro-svg-parity{stroke:CanvasText !important}[data-dispro-analyzer="true"] :focus-visible{outline:2px solid Highlight !important;outline-offset:2px !important}}' +
    '@media (prefers-reduced-motion: reduce){[data-dispro-analyzer="true"],[data-dispro-analyzer="true"] *{animation-duration:0.001ms !important;animation-iteration-count:1 !important;transition-duration:0.001ms !important;scroll-behavior:auto !important}}' +
    '@media screen{' +
    `${RT} ${SC},${RT} ${SC} :where(div,section,article,aside,header,footer,table,thead,tbody,tr,th,td,details,li):is([class*="bg-"],[style*="background"]):not([class*="bg-indigo-6"]):not([class*="bg-indigo-7"]):not([class*="bg-rose-7"]){background:var(--allo-rt-surface,#faf5eb) !important;background-color:var(--allo-rt-surface,#faf5eb) !important;background-image:none !important;color:var(--allo-rt-fg,#1f2937) !important;border-color:var(--allo-rt-border,#cbd5e1) !important}` +
    `${RT} ${SC} :where(h1,h2,h3,h4,p,span,label,li,strong,small,th,td,summary,div):not(.text-white){color:var(--allo-rt-fg,#1f2937) !important}` +
    `${RT} ${SC} .dispro-svg-label,${RT} ${SC} .dispro-svg-axis{fill:var(--allo-rt-fg,#1f2937) !important}` +
    `${RT} ${SC} :where(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),select,textarea){background:var(--allo-rt-control,var(--allo-rt-surface-raised,#fffdf8)) !important;color:var(--allo-rt-fg,#1f2937) !important;border-color:var(--allo-rt-border,#94a3b8) !important}` +
    `${RT} ${SC} button:not([class*="bg-indigo-6"]):not([class*="bg-indigo-7"]):not([class*="bg-slate-9"]):not([class*="bg-rose-7"]){background:var(--allo-rt-control,var(--allo-rt-surface-raised,#fffdf8)) !important;color:var(--allo-rt-fg,#1f2937) !important;border-color:var(--allo-rt-border,#94a3b8) !important}` +
    `${RT} ${SC} button:is([class*="bg-indigo-6"],[class*="bg-indigo-7"],[class*="bg-slate-9"]){background:#3730a3 !important;color:#ffffff !important;border-color:#312e81 !important}` +
    `${on(DARK, '')}{background:#0f172a !important;background-color:#0f172a !important;color:#f1f5f9 !important;border-color:#334155 !important;color-scheme:dark}` +
    `${on(DARK, ' :where(div,section,article,aside,header,footer,table,thead,tbody,tr,th,td,details,li):is([class*="bg-"],[style*="background"]):not([class*="bg-indigo-6"]):not([class*="bg-indigo-7"]):not([class*="bg-rose-7"])')}{background:#1e293b !important;background-color:#1e293b !important;background-image:none !important;color:#f1f5f9 !important;border-color:#475569 !important}` +
    `${on(DARK, ' :where(h1,h2,h3,h4,p,span,label,li,strong,small,th,td,summary,div):not(.text-white)')}{color:#f1f5f9 !important}` +
    `${on(DARK, ' .dispro-svg-label')}{fill:#f1f5f9 !important}${on(DARK, ' .dispro-svg-axis')}{fill:#cbd5e1 !important}${on(DARK, ' .dispro-svg-grid')}{stroke:#334155 !important}${on(DARK, ' .dispro-svg-parity')}{stroke:#94a3b8 !important}${on(DARK, ' .dispro-svg-bar')}{fill:#60a5fa !important}${on(DARK, ' .dispro-svg-dot')}{stroke:#0f172a !important}` +
    `${on(DARK, ' :where(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),select,textarea)')}{background:#020617 !important;color:#f8fafc !important;border-color:#64748b !important}` +
    `${on(DARK, ' button:not([class*="bg-indigo-6"]):not([class*="bg-indigo-7"]):not([class*="bg-rose-7"])')}{background:#1e293b !important;color:#f8fafc !important;border-color:#64748b !important}` +
    `${on(DARK, ' button:is([class*="bg-indigo-6"],[class*="bg-indigo-7"])')}{background:#4338ca !important;color:#ffffff !important;border-color:#818cf8 !important}` +
    `${on(HC, '')},${on(HC, ' :where(div,section,article,aside,header,footer,table,thead,tbody,tr,th,td,details,li):is([class*="bg-"],[style*="background"])')}{background:#000000 !important;background-color:#000000 !important;background-image:none !important;color:#ffffff !important;border-color:#ffff00 !important;color-scheme:dark}` +
    `${on(HC, ' :where(h1,h2,h3,h4,p,span,label,li,strong,small,th,td,summary,div)')}{color:#ffffff !important}` +
    `${on(HC, ' .dispro-svg-label')},${on(HC, ' .dispro-svg-axis')}{fill:#ffff00 !important}${on(HC, ' .dispro-svg-grid')},${on(HC, ' .dispro-svg-parity')}{stroke:#ffff00 !important}${on(HC, ' .dispro-svg-bar')}{fill:#00ff00 !important}${on(HC, ' .dispro-svg-dot')}{stroke:#000000 !important}` +
    `${on(HC, ' :where(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),select,textarea)')}{background:#000000 !important;color:#ffffff !important;border:2px solid #ffff00 !important}` +
    `${on(HC, ' button')}{background:#000000 !important;background-image:none !important;color:#ffff00 !important;border:2px solid #ffff00 !important}` +
    `${on(HC, ' button *')}{color:#ffff00 !important}` +
    `${on(HC, ' :focus-visible')}{outline:3px solid #ffff00 !important;outline-offset:2px !important}` +
    `${on(DARK, ' button:is(:disabled,[aria-disabled="true"])')}{background-color:#1e293b !important;color:#cbd5e1 !important;border:2px dashed #64748b !important;opacity:1 !important;cursor:not-allowed !important}` +
    `${on(HC, ' button:is(:disabled,[aria-disabled="true"])')},${on(HC, ' button:is(:disabled,[aria-disabled="true"]):hover')}{background-color:#000000 !important;background-image:none !important;color:#e2e8f0 !important;border:2px dashed #94a3b8 !important;opacity:1 !important;cursor:not-allowed !important}` +
    '}';
  document.head.appendChild(style);
}
_ensureDisproAnalyzerA11yCss();

function DisproAnalyzerPanel(props) {
  React.useEffect(() => { _ensureDisproAnalyzerA11yCss(); }, []);
  const { onClose, t, addToast = (() => {}) } = props;
  const tt = React.useCallback((key, fallback) => {
    if (typeof t === 'function') {
      try { const v = t(key); if (v) return v; } catch (_) {}
    }
    return fallback;
  }, [t]);

  const blankDraft = () => ({
    title: '',
    outcomeLabel: DISPRO_OUTCOME_PRESETS[0],
    date: disproDateStamp(),
    groups: [
      { name: '', enrollment: '', students: '' },
      { name: '', enrollment: '', students: '' },
      { name: '', enrollment: '', students: '' },
    ],
    altComparison: { label: 'All other students statewide', enrollment: '', students: '' },
  });
  const [analyses, setAnalyses] = React.useState(() => {
    const a = disproLoad(DISPRO_ANALYSES_KEY, []);
    return Array.isArray(a) ? a.filter((x) => x && typeof x === 'object' && Array.isArray(x.groups)) : [];
  });
  const [draft, setDraft] = React.useState(() => {
    const d = disproLoad(DISPRO_DRAFT_KEY, null);
    if (d && typeof d === 'object' && Array.isArray(d.groups)) {
      return {
        ...blankDraft(),
        ...d,
        title: typeof d.title === 'string' ? d.title : '',
        outcomeLabel: typeof d.outcomeLabel === 'string' && d.outcomeLabel ? d.outcomeLabel : DISPRO_OUTCOME_PRESETS[0],
        date: typeof d.date === 'string' && d.date ? d.date : disproDateStamp(),
      };
    }
    return blankDraft();
  });
  const [tab, setTab] = React.useState('analyze');
  const [viewId, setViewId] = React.useState(null);
  const [pasteOpen, setPasteOpen] = React.useState(false);
  const [pasteText, setPasteText] = React.useState('');
  const [armDelete, setArmDelete] = React.useState(null);
  const [armClear, setArmClear] = React.useState(false);
  const backdropDownRef = React.useRef(false);
  const dialogRef = React.useRef(null);

  React.useEffect(() => { disproStore(DISPRO_ANALYSES_KEY, analyses); }, [analyses]);
  React.useEffect(() => { disproStore(DISPRO_DRAFT_KEY, draft); }, [draft]);

  const onCloseRef = React.useRef(onClose);
  onCloseRef.current = onClose;

  React.useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || typeof document === 'undefined') return undefined;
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
        if (dialog.querySelector('[data-dispro-listen="true"][aria-pressed="true"]')) {
          if (typeof stopDisproSpeechRef.current === 'function') stopDisproSpeechRef.current();
          return;
        }
        const openDetails = event.target && typeof event.target.closest === 'function' ? event.target.closest('details[open]') : null;
        if (openDetails && dialog.contains(openDetails)) {
          openDetails.open = false;
          const sum = openDetails.querySelector(':scope > summary');
          if (sum && typeof sum.focus === 'function') sum.focus({ preventScroll: true });
          return;
        }
        if (typeof stopDisproSpeechRef.current === 'function') stopDisproSpeechRef.current();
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

  const result = disproCompute(draft.groups, draft.altComparison);

  const setGroup = (i, field, value) => {
    setDraft((d) => ({ ...d, groups: d.groups.map((g, gi) => gi === i ? { ...g, [field]: value } : g) }));
  };

  const addRow = () => setDraft((d) => ({ ...d, groups: [...d.groups, { name: '', enrollment: '', students: '' }] }));
  const removeRow = (i) => setDraft((d) => ({ ...d, groups: d.groups.filter((_, gi) => gi !== i) }));

  const applyPaste = () => {
    const parsed = disproParsePaste(pasteText);
    if (parsed.groups.length === 0) { addToast(tt('dispro.paste_none', 'No usable rows found. Expected: group, enrollment, students with outcome.'), 'warning'); return; }
    setDraft((d) => ({ ...d, groups: parsed.groups.map((g) => ({ name: g.name, enrollment: String(g.enrollment), students: String(g.students) })) }));
    setPasteText('');
    setPasteOpen(false);
    const msg = parsed.groups.length + ' ' + tt('dispro.paste_applied', 'rows loaded.') + (parsed.skipped.length ? (' ' + parsed.skipped.length + ' ' + tt('dispro.paste_skipped', 'lines skipped.')) : '');
    addToast(msg, parsed.skipped.length ? 'warning' : 'success');
  };

  const saveAnalysis = () => {
    if (!result.valid) { addToast(tt('dispro.save_invalid', 'Fix the data errors and include at least two groups before saving.'), 'warning'); return; }
    const record = {
      id: disproNextId(),
      title: String(draft.title || '').trim() || ((draft.outcomeLabel || DISPRO_OUTCOME_PRESETS[0]) + ' — ' + (draft.date || disproDateStamp())),
      outcomeLabel: draft.outcomeLabel,
      date: draft.date,
      savedAt: Date.now(),
      groups: result.rows.map((r) => ({ name: r.name, enrollment: r.enrollment, students: r.students })),
      altComparison: result.altComparison ? { label: result.altComparison.label, enrollment: result.altComparison.enrollment, students: result.altComparison.students } : null,
    };
    setAnalyses((a) => [record, ...a]);
    setTab('saved');
    setViewId(record.id);
    addToast(tt('dispro.saved_toast', 'Analysis saved on this device.'), 'success');
  };

  const exportCsvFor = (analysis) => {
    const res = disproCompute(analysis.groups, analysis.altComparison);
    disproDownload(
      'disproportionality-' + (analysis.date || disproDateStamp()) + '.csv',
      'text/csv;charset=utf-8',
      '\uFEFF' + disproResultCsv(analysis, res),
      addToast,
      tt('dispro.export_toast', 'Export started — check your downloads.'),
      tt('dispro.export_failed', 'Export failed: ')
    );
  };

  const viewAnalysis = viewId ? analyses.find((a) => a.id === viewId) : null;
  const [copiedSummaryKey, setCopiedSummaryKey] = React.useState(null);
  const [savedQuery, setSavedQuery] = React.useState('');
  const copyTimerRef = React.useRef(null);
  const mountedRef = React.useRef(true);
  React.useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (copyTimerRef.current) { clearTimeout(copyTimerRef.current); copyTimerRef.current = null; }
    };
  }, []);

  const hasDraftData = (draft.groups || []).some((g) => g && (String(g.name || '').trim() || String(g.enrollment || '').trim() || String(g.students || '').trim()));

  const loadSampleCounts = () => {
    setArmClear(false);
    setDraft((d) => ({
      ...d,
      title: d.title || tt('dispro.sample_title', 'Sample — Review counts'),
      groups: [
        { name: 'Students with IEPs', enrollment: '120', students: '18' },
        { name: 'All other students', enrollment: '880', students: '44' },
      ],
    }));
    disproAnnounce(tt('dispro.sample_loaded_announce', 'Sample aggregate counts loaded. Replace with your school’s counts before saving.'));
  };

  const copySummaryFor = React.useCallback((key, analysis, res) => {
    if (!res || !res.valid) return;
    const lines = [];
    lines.push((analysis.title || analysis.outcomeLabel || tt('dispro.results_caption', 'Disproportionality analysis')) + (analysis.date ? (' (' + analysis.date + ')') : ''));
    lines.push(tt('dispro.outcome_label', 'Outcome') + ': ' + (analysis.outcomeLabel || '—'));
    lines.push('');
    res.rows.forEach((r) => {
      const rrText = disproFmtRatio(r.riskRatio);
      const altText = r.altRiskRatio != null && (r.flags.indexOf('small_comparison') !== -1 || r.flags.indexOf('zero_comparison_risk') !== -1)
        ? (' (alt ' + r.altRiskRatio.toFixed(2) + ')')
        : '';
      lines.push('- ' + r.name + (r.flags.length ? ' †' : '') + ': ' + r.students + '/' + r.enrollment + ' (' + disproFmtPct(r.risk) + '), RR ' + rrText + altText);
    });
    lines.push('Total: ' + res.totals.students + '/' + res.totals.enrollment + ' (' + (res.totals.enrollment > 0 ? disproFmtPct(res.totals.students / res.totals.enrollment) : '—') + ')');
    lines.push('');
    lines.push('Descriptive risk ratios only (34 CFR 300.647 comparison vs. all other students; unduplicated student counts). States set their own thresholds and cell minimums; verify locally.');
    const payload = lines.join('\n');
    const markCopied = () => {
      if (!mountedRef.current) return;
      setCopiedSummaryKey(key);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => { if (mountedRef.current) setCopiedSummaryKey(null); }, 2200);
      disproAnnounce(tt('dispro.copied_announce', 'Analysis summary copied.'));
    };
    const fallbackCopy = () => {
      try {
        const ta = document.createElement('textarea');
        ta.value = payload;
        ta.setAttribute('readonly', '');
        ta.setAttribute('aria-hidden', 'true');
        ta.setAttribute('aria-label', 'Clipboard copy helper');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand && document.execCommand('copy');
        document.body.removeChild(ta);
        if (ok) { markCopied(); return; }
      } catch (_) {}
      addToast(tt('dispro.copy_failed', 'Could not copy automatically — use Export results (CSV) instead.'), 'warning');
    };
    if (typeof window !== 'undefined' && typeof window.alloCopyText === 'function') {
      Promise.resolve(window.alloCopyText(payload)).then((ok) => {
        if (ok) { markCopied(); return; }
        if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          Promise.resolve(navigator.clipboard.writeText(payload)).then(markCopied, fallbackCopy);
        } else {
          fallbackCopy();
        }
      }, fallbackCopy);
    } else if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      Promise.resolve(navigator.clipboard.writeText(payload)).then(markCopied, fallbackCopy);
    } else {
      fallbackCopy();
    }
  }, [addToast, tt]);

  const normalizedSavedQuery = savedQuery.trim().toLowerCase();
  const filteredAnalyses = normalizedSavedQuery
    ? analyses.filter((a) => (String(a.title || '') + ' ' + String(a.outcomeLabel || '') + ' ' + String(a.date || '')).toLowerCase().indexOf(normalizedSavedQuery) !== -1)
    : analyses;

  const tabs = [
    { id: 'analyze', label: tt('dispro.tab_analyze', 'Analyze'), icon: '⚖️' },
    { id: 'saved', label: tt('dispro.tab_saved', 'Saved'), icon: '🗂️' },
    { id: 'trends', label: tt('dispro.tab_trends', 'Trends'), icon: '📈' },
  ];
  const disproMountedRef = React.useRef(true);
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
  const isDisproGlobalMuted = () => {
    if (typeof window === 'undefined') return false;
    if (typeof window.__alloIsGlobalMuted === 'function') { try { if (window.__alloIsGlobalMuted()) return true; } catch (_) {} }
    return !!(window.__alloMuted || window._alloGlobalMute || window._alloGlobalMuted);
  };
  const stopDisproSpeech = React.useCallback(() => {
    speakingRef.current = false;
    if (disproMountedRef.current) setIsSpeaking(false);
    try { if (typeof window !== 'undefined' && window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.stop === 'function') window.AlloSpeechPlayer.stop(); } catch (_) {}
    try { if (typeof window !== 'undefined' && window.speechSynthesis && typeof window.speechSynthesis.cancel === 'function') window.speechSynthesis.cancel(); } catch (_) {}
  }, []);
  const stopDisproSpeechRef = React.useRef(stopDisproSpeech);
  stopDisproSpeechRef.current = stopDisproSpeech;
  const handleDisproClose = () => {
    stopDisproSpeech();
    if (typeof onCloseRef.current === 'function') onCloseRef.current();
  };
  React.useEffect(() => {
    disproMountedRef.current = true;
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
    const onMute = () => { if (isDisproGlobalMuted()) stopDisproSpeech(); };
    const onSpeechState = (ev) => {
      if (ev && ev.detail && ev.detail.speaking === false && speakingRef.current) {
        speakingRef.current = false;
        if (disproMountedRef.current) setIsSpeaking(false);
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
      disproMountedRef.current = false;
      if (typeof window !== 'undefined') {
        window.removeEventListener('alloflow:reading-settings-changed', syncRs);
        window.removeEventListener('alloflow:module-registry-changed', syncRs);
        window.removeEventListener('alloflow-mute-changed', onMute);
        window.removeEventListener('allo-speech-state', onSpeechState);
      }
      if (speakingRef.current) stopDisproSpeech();
    };
  }, [stopDisproSpeech]);
  const openDisproReadingSettings = () => {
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
  const toggleDisproSpeech = () => {
    if (speakingRef.current) { stopDisproSpeech(); return; }
    if (isDisproGlobalMuted()) return;
    // Strictly static FERPA-safe guidance: never speaks group names, enrollment/outcome counts, risk ratios, or titles.
    const tabHint = tab === 'analyze'
      ? tt('dispro.listen_analyze', 'You are in the Analyze tab. Enter or paste aggregate enrollment and outcome counts to compute risk ratios locally.')
      : tab === 'saved'
        ? tt('dispro.listen_saved', 'You are in the Saved tab. Review, export, or compare saved aggregate analyses stored on this device.')
        : tt('dispro.listen_trends', 'You are in the Trends tab. Compare risk ratios across saved analyses over time.');
    const text = [
      tt('dispro.title', 'Disproportionality Analyzer') + '.',
      tt('dispro.subtitle', 'Risk ratios from aggregate counts — computed entirely on this device.'),
      tabHint,
      tt('dispro.listen_privacy', 'Metrics are descriptive only and do not declare a formal finding under 34 CFR 300.647. No subgroup labels or counts are read aloud.'),
    ].join(' ');
    speakingRef.current = true;
    setIsSpeaking(true);
    try {
      if (typeof window !== 'undefined' && window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.speak === 'function') {
        const p = window.AlloSpeechPlayer.speak(text, {
          onEnd: () => { speakingRef.current = false; if (disproMountedRef.current) setIsSpeaking(false); },
          onError: () => { speakingRef.current = false; if (disproMountedRef.current) setIsSpeaking(false); },
        });
        if (p && typeof p.then === 'function') {
          p.then(() => { speakingRef.current = false; if (disproMountedRef.current) setIsSpeaking(false); }).catch(() => { speakingRef.current = false; if (disproMountedRef.current) setIsSpeaking(false); });
        }
        return;
      }
      if (typeof window !== 'undefined' && window.speechSynthesis && typeof window.SpeechSynthesisUtterance === 'function') {
        window.speechSynthesis.cancel();
        const u = new window.SpeechSynthesisUtterance(text);
        u.lang = (typeof document !== 'undefined' && document.documentElement && document.documentElement.lang) || 'en';
        u.onend = () => { speakingRef.current = false; if (disproMountedRef.current) setIsSpeaking(false); };
        u.onerror = () => { speakingRef.current = false; if (disproMountedRef.current) setIsSpeaking(false); };
        (function(_u){try{if(typeof window!=="undefined"){if((typeof window.__alloIsGlobalMuted==="function"&&window.__alloIsGlobalMuted())||window._alloGlobalMute===true||window._alloGlobalMuted===true||window.__alloFlowMuted===true||window.__alloSoundMuted===true||(typeof window.__alloIsTtsOff==="function"&&window.__alloIsTtsOff())||(typeof window.__alloIsTtsDisabled==="function"&&window.__alloIsTtsDisabled())){try{if(_u&&typeof _u.onend==="function")_u.onend();}catch(_){}return;}try{var _rc=window.localStorage&&window.localStorage.getItem("alloflow_ai_config");if(_rc){var _pc=JSON.parse(_rc,function(k,v){return(k==="__proto__"||k==="constructor"||k==="prototype")?undefined:v;});if(_pc&&_pc.ttsProvider==="off"){try{if(_u&&typeof _u.onend==="function")_u.onend();}catch(_){}return;}}}catch(_){}if(_u){if(!_u.lang||!/^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(String(_u.lang))){var _dl=(typeof document!=="undefined"&&document.documentElement&&document.documentElement.lang)||"en";_u.lang=/^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(_dl)?_dl:"en";}if(typeof window.__alloVoiceVolume==="number"&&isFinite(window.__alloVoiceVolume))_u.volume=Math.max(0,Math.min(1,window.__alloVoiceVolume));if(typeof window.__alloPlaybackRate==="number"&&isFinite(window.__alloPlaybackRate)&&window.__alloPlaybackRate>0)_u.rate=Math.max(0.5,Math.min(2,window.__alloPlaybackRate));}}}catch(_){}window.speechSynthesis.speak(_u);})(u);
        return;
      }
    } catch (_) {}
    speakingRef.current = false;
    if (disproMountedRef.current) setIsSpeaking(false);
  };
  const canOpenDisproReadingSettings = rsReady || (typeof window !== 'undefined' && (typeof window.__alloOpenReadingSettings === 'function' || !!(window.AlloModules && window.AlloModules.UIFontLibrary && typeof window.AlloModules.UIFontLibrary.readingSettingsAvailable === 'function' && window.AlloModules.UIFontLibrary.readingSettingsAvailable())));

  return (
    <div
      className="fixed inset-0 z-[260] bg-black/40 flex items-center justify-center overflow-y-auto p-2 sm:p-4"
      style={{ zIndex: 260 }}
      role="presentation"
      onMouseDown={(e) => { if (e.target && typeof e.target.closest === 'function' && e.target.closest('[data-allo-reading-settings]')) return; backdropDownRef.current = (e.target === e.currentTarget); }}
      onClick={(e) => { if (e.target && typeof e.target.closest === 'function' && e.target.closest('[data-allo-reading-settings]')) return; const allow = backdropDownRef.current; backdropDownRef.current = false; if (allow && e.target === e.currentTarget) handleDisproClose(); }}
    >
      <div ref={dialogRef} data-dispro-analyzer="true" tabIndex={-1} data-help-key="dispro_panel" data-reading-theme={readingTheme && readingTheme !== 'default' ? readingTheme : undefined} className="allo-docsuite bg-slate-50 rounded-2xl shadow-2xl w-full max-w-3xl max-h-[92vh] overflow-y-auto focus:outline-none focus:ring-2 focus:ring-indigo-500" style={{ maxHeight: '92vh' }} role="dialog" aria-modal="true" aria-labelledby="dispro-title" aria-describedby="dispro-subtitle" onClick={(e) => e.stopPropagation()}>
        {/* Solid, not /95: the host dark theme restyles bg-slate-50 only, so a translucent header stayed light under light text. */}
        <div className="sticky top-0 z-10 bg-slate-50 border-b border-slate-200 px-4 pt-4 pb-2 rounded-t-2xl">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <h2 id="dispro-title" className="text-lg font-bold text-slate-800 flex items-center gap-2"><span aria-hidden="true">⚖️</span> {tt('dispro.title', 'Disproportionality Analyzer')}</h2>
              <p id="dispro-subtitle" className="text-xs text-slate-600">{bt(tt('dispro.subtitle', 'Risk ratios from aggregate counts — computed entirely on this device.'))}</p>
            </div>
            <div data-dispro-header-actions="true" onKeyDown={(e) => {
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
              {canOpenDisproReadingSettings && (
                <button type="button" data-dispro-reading-settings="true" data-help-key="dispro_reading_settings" aria-haspopup="dialog" onClick={openDisproReadingSettings} aria-label={tt('reading_settings.title', 'Reading settings')} title={tt('reading_settings.title', 'Reading settings')} className="min-w-11 min-h-11 px-2.5 inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white text-xs font-bold text-slate-700 hover:bg-slate-100"><span aria-hidden="true">Aa</span></button>
              )}
              <button type="button" data-dispro-listen="true" data-help-key="dispro_listen" aria-pressed={isSpeaking} onClick={toggleDisproSpeech} className={'min-h-11 px-3 inline-flex items-center justify-center rounded-lg border text-xs font-bold ' + (isSpeaking ? 'border-indigo-700 bg-indigo-600 text-white' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100')}>{isSpeaking ? tt('common.stop', 'Stop') : tt('common.listen', 'Listen')}</button>
              <button type="button" onClick={handleDisproClose} className="min-w-11 min-h-11 p-2 inline-flex items-center justify-center rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-200 text-xl" aria-label={tt('dispro.close_aria', 'Close Disproportionality Analyzer')}>✕</button>
            </div>
          </div>
          <div role="tablist" aria-label={tt('dispro.tabs_aria', 'Analyzer sections')} className="flex gap-1 mt-2">
            {tabs.map((tb, tbIdx) => (
              <button key={tb.id} type="button" role="tab" id={'dispro-tab-' + tb.id} aria-selected={tab === tb.id}
                aria-controls="dispro-tabpanel" tabIndex={tab === tb.id ? 0 : -1} data-help-key="dispro_tab"
                onClick={() => { setTab(tb.id); if (tb.id !== 'saved') setViewId(null); }}
                onKeyDown={(e) => {
                  // Full ARIA tabs contract (arrow keys + roving tabindex).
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
                  const id = tabs[next].id;
                  setTab(id);
                  if (id !== 'saved') setViewId(null);
                  const el = document.getElementById('dispro-tab-' + id);
                  if (el) el.focus();
                }}
                className={'min-h-11 px-3 py-1.5 rounded-t-lg text-sm font-bold border-b-2 ' + (tab === tb.id ? 'border-indigo-600 text-indigo-700 bg-white' : 'border-transparent text-slate-600 hover:text-slate-800 hover:bg-slate-100')}
              ><span aria-hidden="true">{tb.icon}</span> {tb.label}</button>
            ))}
          </div>
        </div>

        <div className="p-4" role="tabpanel" id="dispro-tabpanel" aria-labelledby={'dispro-tab-' + tab} tabIndex={-1}>
          {tab === 'analyze' && (
            <div>
              <div className="bg-white border border-slate-300 rounded-xl p-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2" data-help-key="dispro_outcome_setup">
                  <div>
                    <label htmlFor="dispro-outcome" className="block text-xs font-bold text-slate-600 mb-1">{tt('dispro.outcome_label', 'Outcome being analyzed')}</label>
                    <input id="dispro-outcome" type="text" list="dispro-outcome-presets" value={draft.outcomeLabel}
                      onChange={(e) => setDraft((d) => ({ ...d, outcomeLabel: e.target.value }))}
                      className="w-full min-h-11 border border-slate-300 rounded-lg px-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                    <datalist id="dispro-outcome-presets">
                      {DISPRO_OUTCOME_PRESETS.map((p) => <option key={p} value={p} />)}
                    </datalist>
                  </div>
                  <div>
                    <label htmlFor="dispro-title-input" className="block text-xs font-bold text-slate-600 mb-1">{tt('dispro.title_label', 'Title (optional)')}</label>
                    <input id="dispro-title-input" type="text" value={draft.title}
                      onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value }))}
                      placeholder={tt('dispro.title_placeholder', 'e.g. Fall semester ODRs')}
                      className="w-full min-h-11 border border-slate-300 rounded-lg px-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                  </div>
                </div>

                <div className="mt-3 overflow-x-auto" data-help-key="dispro_group_counts">
                  <table className="w-full text-xs border-collapse">
                    <caption className="sr-only">{tt('dispro.entry_caption', 'Group counts entry')}</caption>
                    <thead>
                      <tr>
                        <th scope="col" className="text-start p-1 text-slate-600">{tt('dispro.col_group', 'Group')}</th>
                        <th scope="col" className="text-start p-1 text-slate-600">{tt('dispro.col_enrollment', 'Enrollment')}</th>
                        <th scope="col" className="text-start p-1 text-slate-600">{tt('dispro.col_students_short', 'Students with outcome (unduplicated)')}</th>
                        <th scope="col" className="p-1"><span className="sr-only">{tt('dispro.col_actions', 'Row actions')}</span></th>
                      </tr>
                    </thead>
                    <tbody>
                      {draft.groups.map((g, i) => (
                        <tr key={i}>
                          <td className="p-1">
                            <input type="text" value={g.name} aria-label={tt('dispro.row_group_aria', 'Group name, row') + ' ' + (i + 1)}
                              onChange={(e) => setGroup(i, 'name', e.target.value)}
                              placeholder={tt('dispro.group_placeholder', 'e.g. Students with IEPs')}
                              className="w-full min-h-11 border border-slate-300 rounded-lg px-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                          </td>
                          <td className="p-1 w-28">
                            <input type="text" inputMode="numeric" value={g.enrollment} aria-label={tt('dispro.row_enroll_aria', 'Enrollment, row') + ' ' + (i + 1)}
                              onChange={(e) => setGroup(i, 'enrollment', e.target.value)}
                              className="w-full min-h-11 border border-slate-300 rounded-lg px-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                          </td>
                          <td className="p-1 w-32">
                            <input type="text" inputMode="numeric" value={g.students} aria-label={tt('dispro.row_students_aria', 'Students with outcome, row') + ' ' + (i + 1)}
                              onChange={(e) => setGroup(i, 'students', e.target.value)}
                              className="w-full min-h-11 border border-slate-300 rounded-lg px-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                          </td>
                          <td className="p-1 w-11">
                            <button type="button" onClick={() => removeRow(i)} aria-label={tt('dispro.remove_row_aria', 'Remove row') + ' ' + (i + 1)}
                              className="min-w-11 min-h-11 inline-flex items-center justify-center rounded-lg text-slate-600 hover:text-rose-700 hover:bg-rose-50">✕</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="mt-1.5 flex flex-wrap gap-2" data-help-key="dispro_draft_actions">
                  <button type="button" onClick={addRow} className="min-h-11 px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 text-sm font-bold hover:bg-slate-100">+ {tt('dispro.add_row', 'Add group')}</button>
                  <button type="button" aria-expanded={pasteOpen} onClick={() => setPasteOpen((v) => !v)} className="min-h-11 px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 text-sm font-bold hover:bg-slate-100"><span aria-hidden="true">📋</span> {tt('dispro.paste_toggle', 'Paste rows')}</button>
                  {!hasDraftData && (
                    <button
                      type="button"
                      data-dispro-load-sample="true"
                      onClick={loadSampleCounts}
                      className="min-h-11 px-3 py-2 rounded-lg border border-indigo-200 bg-indigo-50 text-indigo-800 text-sm font-bold hover:bg-indigo-100 focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-1 transition-colors motion-reduce:transition-none"
                    >
                      <span aria-hidden="true">✨</span> {tt('dispro.load_sample', 'Load example')}
                    </button>
                  )}
                  <button type="button" onClick={() => {
                    if (hasDraftData && !armClear) {
                      setArmClear(true);
                      disproAnnounce(tt('dispro.clear_arm_announce', 'Activate Clear again to erase all entered counts.'));
                      return;
                    }
                    setArmClear(false);
                    setDraft((d) => ({ ...blankDraft(), outcomeLabel: d.outcomeLabel }));
                  }} className={'min-h-11 px-3 py-2 rounded-lg border text-sm font-bold ' + (armClear ? 'bg-rose-600 text-white border-rose-700' : 'border-slate-300 bg-white text-slate-600 hover:bg-slate-100')}>{armClear ? tt('dispro.clear_confirm', 'Tap again to clear') : tt('dispro.clear', 'Clear')}</button>
                  <button type="button" onClick={saveAnalysis} className="min-h-11 px-3 py-2 rounded-lg bg-indigo-600 text-white text-sm font-bold hover:bg-indigo-700">{tt('dispro.save', 'Save analysis')}</button>
                </div>
                {pasteOpen && (
                  <div className="mt-2">
                    <label htmlFor="dispro-paste" className="block text-xs font-bold text-slate-600 mb-0.5">{tt('dispro.paste_label', 'One line per group: group, enrollment, students with outcome (comma, tab, or semicolon separated — a header row is skipped automatically)')}</label>
                    <textarea id="dispro-paste" rows={5} value={pasteText} onChange={(e) => setPasteText(e.target.value)}
                      placeholder={'Group,Enrollment,Students\nStudents with IEPs,120,18\nAll other students,880,44'}
                      className="w-full min-h-11 text-xs font-mono border border-slate-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                    <button type="button" onClick={applyPaste} className="mt-1 min-h-11 px-3 py-2 rounded-lg bg-indigo-600 text-white text-sm font-bold hover:bg-indigo-700">{tt('dispro.paste_apply', 'Load rows')}</button>
                  </div>
                )}
                <details className="mt-2" data-help-key="dispro_alt_comparison">
                  <summary className="text-xs text-slate-600 underline decoration-dotted cursor-pointer min-h-11 inline-flex items-center">{tt('dispro.alt_toggle', 'Alternate comparison (optional — for small comparison groups)')}</summary>
                  <div className="mt-1 flex flex-wrap gap-2 items-end">
                    <div className="flex-1 min-w-40">
                      <label htmlFor="dispro-alt-label" className="block text-xs font-bold text-slate-600 mb-0.5">{tt('dispro.alt_label', 'Comparison population')}</label>
                      <input id="dispro-alt-label" type="text" value={(draft.altComparison && draft.altComparison.label) || ''}
                        onChange={(e) => setDraft((d) => ({ ...d, altComparison: { ...(d.altComparison || {}), label: e.target.value } }))}
                        className="w-full min-h-11 border border-slate-300 rounded-lg px-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                    </div>
                    <div className="w-28">
                      <label htmlFor="dispro-alt-enroll" className="block text-xs font-bold text-slate-600 mb-0.5">{tt('dispro.col_enrollment', 'Enrollment')}</label>
                      <input id="dispro-alt-enroll" type="text" inputMode="numeric" value={(draft.altComparison && draft.altComparison.enrollment) || ''}
                        onChange={(e) => setDraft((d) => ({ ...d, altComparison: { ...(d.altComparison || {}), enrollment: e.target.value } }))}
                        className="w-full min-h-11 border border-slate-300 rounded-lg px-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                    </div>
                    <div className="w-32">
                      <label htmlFor="dispro-alt-students" className="block text-xs font-bold text-slate-600 mb-0.5">{tt('dispro.col_students_short2', 'Students with outcome')}</label>
                      <input id="dispro-alt-students" type="text" inputMode="numeric" value={(draft.altComparison && draft.altComparison.students) || ''}
                        onChange={(e) => setDraft((d) => ({ ...d, altComparison: { ...(d.altComparison || {}), students: e.target.value } }))}
                        className="w-full min-h-11 border border-slate-300 rounded-lg px-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                    </div>
                  </div>
                  <p className="text-xs text-slate-600 mt-1">{tt('dispro.alt_hint', 'When a comparison group inside the building is too small to be reliable, states compare against all other students statewide (the 34 CFR 300.647 alternate risk ratio). Enter those statewide counts here; the alternate ratio appears beneath any flagged standard ratio.')}</p>
                </details>
                {result.errors.length > 0 && (
                  <ul className="mt-2 space-y-0.5 text-xs text-rose-800 bg-rose-50 border border-rose-200 rounded-lg p-2 list-disc ps-5" role="alert">
                    {result.errors.map((e, i) => <li key={i}>{e.message}</li>)}
                  </ul>
                )}
              </div>

              {result.rows.length >= 2 && result.errors.length === 0 ? (
                <DisproResults analysis={draft} result={result} tt={tt} />
              ) : (
                <p className="mt-2 text-xs text-slate-600">{tt('dispro.need_rows', 'Enter at least two groups (e.g. the group of interest and everyone else, or every demographic group) — results appear automatically.')}</p>
              )}
              {result.valid && (
                <div className="mt-2 flex flex-wrap gap-2" data-help-key="dispro_export_actions">
                  <button
                    type="button"
                    data-dispro-copy-summary="draft"
                    onClick={() => copySummaryFor('draft', draft, result)}
                    className={'min-h-11 px-3 py-2 rounded-lg border text-sm font-bold focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-1 transition-colors motion-reduce:transition-none ' + (copiedSummaryKey === 'draft' ? 'border-emerald-400 bg-emerald-50 text-emerald-800' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100')}
                  >
                    {copiedSummaryKey === 'draft' ? ('✓ ' + tt('dispro.copied_short', 'Copied')) : ('📋 ' + tt('dispro.copy_summary', 'Copy summary'))}
                  </button>
                  <button type="button" onClick={() => exportCsvFor({ ...draft })} className="min-h-11 px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 text-sm font-bold hover:bg-slate-100"><span aria-hidden="true">⬇️</span> {tt('dispro.export_csv', 'Export results (CSV)')}</button>
                  <button type="button" data-dispro-export-html="draft" onClick={() => disproDownload('dispro-' + (draft.date || disproDateStamp()) + '.html', 'text/html;charset=utf-8', disproResultHtml(draft, result), addToast, tt('dispro.export_toast', 'Export started — check your downloads.'), tt('dispro.export_failed', 'Export failed: '))} className="min-h-11 px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 text-sm font-bold hover:bg-slate-100"><span aria-hidden="true">🖨️</span> {tt('dispro.export_html', 'Export report (HTML)')}</button>
                </div>
              )}
            </div>
          )}

          {tab === 'saved' && viewAnalysis && (() => {
            const savedRes = disproCompute(viewAnalysis.groups, viewAnalysis.altComparison);
            const savedCopyKey = 'saved:' + viewAnalysis.id;
            return (
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <button type="button" onClick={() => setViewId(null)} className="min-h-11 px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 text-sm font-bold hover:bg-slate-50"><span aria-hidden="true">←</span> {tt('dispro.back_saved', 'All analyses')}</button>
                  <div className="flex flex-wrap gap-2">
                    {savedRes.valid && (
                      <button
                        type="button"
                        data-dispro-copy-summary="saved"
                        onClick={() => copySummaryFor(savedCopyKey, viewAnalysis, savedRes)}
                        className={'min-h-11 px-3 py-2 rounded-lg border text-sm font-bold focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-1 transition-colors motion-reduce:transition-none ' + (copiedSummaryKey === savedCopyKey ? 'border-emerald-400 bg-emerald-50 text-emerald-800' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100')}
                      >
                        {copiedSummaryKey === savedCopyKey ? ('✓ ' + tt('dispro.copied_short', 'Copied')) : ('📋 ' + tt('dispro.copy_summary', 'Copy summary'))}
                      </button>
                    )}
                    <button type="button" onClick={() => exportCsvFor(viewAnalysis)} className="min-h-11 px-3 py-2 rounded-lg bg-indigo-600 text-white text-sm font-bold hover:bg-indigo-700"><span aria-hidden="true">⬇️</span> {tt('dispro.export_csv', 'Export results (CSV)')}</button>
                    <button type="button" data-dispro-export-html="saved" onClick={() => disproDownload('dispro-' + (viewAnalysis.date || disproDateStamp()) + '.html', 'text/html;charset=utf-8', disproResultHtml(viewAnalysis, savedRes), addToast, tt('dispro.export_toast', 'Export started — check your downloads.'), tt('dispro.export_failed', 'Export failed: '))} className="min-h-11 px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 text-sm font-bold hover:bg-slate-100"><span aria-hidden="true">🖨️</span> {tt('dispro.export_html', 'Export report (HTML)')}</button>
                    <button type="button"
                      onClick={() => {
                        if (armDelete === viewAnalysis.id) { setAnalyses((a) => a.filter((x) => x.id !== viewAnalysis.id)); setViewId(null); setArmDelete(null); addToast(tt('dispro.deleted_toast', 'Analysis deleted.'), 'info'); }
                        else { setArmDelete(viewAnalysis.id); disproAnnounce(tt('dispro.delete_arm_announce', 'Activate delete again to permanently remove this analysis.')); }
                      }}
                      className={'min-h-11 px-3 py-2 rounded-lg border text-sm font-bold ' + (armDelete === viewAnalysis.id ? 'bg-rose-600 text-white border-rose-700' : 'bg-white text-rose-700 border-rose-300 hover:bg-rose-50')}
                    >{armDelete === viewAnalysis.id ? tt('dispro.delete_confirm', 'Tap again to delete') : tt('dispro.delete', 'Delete')}</button>
                  </div>
                </div>
                <h3 className="text-sm font-bold text-slate-800">{viewAnalysis.title}</h3>
                <DisproResults analysis={viewAnalysis} result={savedRes} tt={tt} />
              </div>
            );
          })()}

          {tab === 'trends' && (() => {
            const trends = disproTrendSeries(analyses);
            return (
              <div data-help-key="dispro_trends_view">
                <h3 className="text-sm font-bold text-slate-700 mb-1">{tt('dispro.trends_title', 'Risk ratios over time')}</h3>
                <p className="text-xs text-slate-600 mb-2">{tt('dispro.trends_hint', 'Save analyses of the same outcome across periods (semesters, years) with matching group names — each outcome with two or more saved analyses charts here. States typically evaluate significant disproportionality over multiple years, so a single elevated point is a prompt to keep measuring, not a pattern.')}</p>
                {trends.length === 0 && <p className="text-sm text-slate-600 bg-white border border-slate-300 rounded-xl p-3">{tt('dispro.trends_empty', 'No outcome has two or more saved analyses yet. Save at least two (same outcome label, different dates) on the Analyze tab.')}</p>}
                {trends.map((trend) => (
                  <div key={trend.outcomeLabel} className="bg-white border border-slate-300 rounded-xl p-3 mb-3">
                    <h4 className="text-sm font-bold text-slate-800">{trend.outcomeLabel}</h4>
                    <DisproTrendChart trend={trend} tt={tt} />
                  </div>
                ))}
              </div>
            );
          })()}

          {tab === 'saved' && !viewAnalysis && (
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <h3 className="text-sm font-bold text-slate-700">{tt('dispro.saved_title', 'Saved analyses')} ({analyses.length})</h3>
                {analyses.length >= 4 && (
                  <input
                    id="dispro-saved-search"
                    type="search"
                    value={savedQuery}
                    onChange={(e) => setSavedQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if ((e.nativeEvent && e.nativeEvent.isComposing) || e.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return;
                      if (e.key === 'Escape' && savedQuery) { e.preventDefault(); e.stopPropagation(); setSavedQuery(''); }
                    }}
                    aria-label={tt('dispro.saved_search_aria', 'Filter saved analyses by title or outcome')}
                    placeholder={tt('dispro.saved_search_placeholder', 'Find analysis or outcome…')}
                    className="min-h-11 w-48 rounded-lg border border-slate-300 bg-white px-2.5 text-xs text-slate-800 focus-visible:ring-2 focus-visible:ring-indigo-600"
                  />
                )}
              </div>
              {analyses.length === 0 && <p className="text-sm text-slate-600 bg-white border border-slate-300 rounded-xl p-3">{tt('dispro.no_saved', 'Nothing saved yet. Build an analysis on the Analyze tab and save it.')}</p>}
              {analyses.length > 0 && filteredAnalyses.length === 0 && (
                <div className="bg-white border border-slate-300 rounded-xl p-3 mb-2 flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm text-slate-700">{tt('dispro.no_matching_saved', 'No saved analyses match your search.')}</p>
                  <button type="button" onClick={() => setSavedQuery('')} className="min-h-11 px-3 py-1.5 rounded-lg border border-slate-300 bg-slate-50 text-xs font-bold text-slate-800 hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-1 transition-colors motion-reduce:transition-none">{tt('dispro.clear_search', 'Clear')}</button>
                </div>
              )}
              <ul className="space-y-1.5">
                {filteredAnalyses.map((a) => (
                  <li key={a.id}>
                    <button type="button" onClick={() => { setViewId(a.id); setArmDelete(null); }}
                      className="w-full min-h-11 flex items-center justify-between gap-2 p-3 rounded-xl border border-slate-300 bg-white hover:bg-indigo-50 text-start">
                      <span className="min-w-0">
                        <span className="block font-bold text-sm text-slate-800">{a.title}</span>
                        <span className="block text-xs text-slate-600">{a.date} · {a.groups.length} {tt('dispro.groups_short', 'groups')}</span>
                      </span>
                      <span aria-hidden="true" className="shrink-0 text-slate-600">›</span>
                    </button>
                  </li>
                ))}
              </ul>
              {analyses.length > 0 && (
                <p className="mt-3 text-xs text-slate-600">{tt('dispro.storage_note', 'Analyses live only in this browser’s storage. Gemini Canvas may not persist storage between sessions — export the CSV for anything you need to keep.')}</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
