'use strict';

/**
 * AlloFlow Messy-PDF Auto-Rescue (Wave 29) — Zero-Egress Deterministic Rescue.
 *
 * 1. deKernHtmlText(html, opts): collapses genuine faux-bold and spaced-letter/time
 *    kerning runs inside visible HTML text nodes ONLY, while preserving code/math/script/
 *    style/pre/svg/textarea blocks, attributes, weekday headers, short ratios/check codes,
 *    Snellen eye charts, and short acronyms.
 * 2. attemptPdfTableRescue(opts): when heuristicsReport flags expected_tables_missing_in_html
 *    (or force: true), runs offline Python pdfplumber via execFileSync (strict arg array,
 *    zero shell) with lines -> text fallback, filters out 1-row/1-col/empty pseudo-tables,
 *    and injects semantic <table> markup with <th scope="col">, &#160; empty cells, and an
 *    explicit draft human-review notice.
 * 3. runMessyPdfAutoRescue(opts): combines both cleanly with before/after reporting.
 *
 * Honesty & Scope: Draft rescue only — NEVER fabricates missing text/values or emits
 * compliance certifications.
 */

const fs = require('node:fs');
const { execFileSync } = require('node:child_process');
const MessyPdfHeuristics = require('./messy_pdf_heuristics.cjs');

const SKIP_TAGS = new Set(['script', 'style', 'math', 'code', 'pre', 'svg', 'textarea', 'noscript']);
const SHORT_CHECK_CODE_RE = /^(?:[YNyn][ \t]){2,}[YNyn]$/;
const SPACED_TIME_RE = /\b(\d)[ \t](\d)[ \t]*:[ \t]*(\d)[ \t](\d)(?:[ \t]*([APap])[ \t]*([Mm]))?\b/g;
const SPACED_SHORT_TIME_RE = /\b(\d)[ \t]*:[ \t]*(\d)[ \t](\d)[ \t]*([APap])[ \t]*([Mm])\b/g;
const SPACED_YEAR_RE = /\b([12])[ \t](\d)[ \t](\d)[ \t](\d)\b/g;
const SPACED_ALPHA_RUN_RE = /\b(?:[A-Za-z][ \t]){3,}[A-Za-z]\b/g;
const FAUX_BOLD_RUN_RE = /\b([A-Za-z])\1{3,}\b/g;
const FAUX_BOLD_TOKEN_RE = /([A-Za-z])\1{3,}/g;
const SNELLEN_CONTEXT_RE = /\b(?:snellen|eye\s*chart|visual\s*acuity)\b/i;

const PY_EXTRACT_TABLES_SCRIPT = [
  'import json, sys',
  'try:',
  '    import pdfplumber',
  'except Exception as exc:',
  '    print(json.dumps({"ok": False, "reason": "pdfplumber_unavailable", "error": str(exc)[:200]}))',
  '    sys.exit(0)',
  'pdf_path = sys.argv[1]',
  'max_tables = int(sys.argv[2]) if len(sys.argv) > 2 else 40',
  'def clean_cell(val):',
  '    if val is None:',
  '        return ""',
  '    return " ".join(str(val).replace("\\r", " ").replace("\\n", " ").split())',
  'def is_good_table(rows, strategy):',
  '    cleaned = [[clean_cell(c) for c in (r or [])] for r in (rows or [])]',
  '    cleaned = [r for r in cleaned if any(c for c in r)]',
  '    if len(cleaned) < 2:',
  '        return None',
  '    max_cols = max(len(r) for r in cleaned)',
  '    if max_cols < 2:',
  '        return None',
  '    norm = [r + [""] * (max_cols - len(r)) for r in cleaned]',
  '    non_empty = sum(1 for r in norm for c in r if c)',
  '    if non_empty < 2:',
  '        return None',
  '    if strategy == "text":',
  '        avg_len = sum(len(c) for r in norm for c in r if c) / max(1, non_empty)',
  '        if avg_len > 120:',
  '            return None',
  '        populated_cols = sum(1 for ci in range(max_cols) if sum(1 for r in norm if r[ci]) >= 2)',
  '        if populated_cols < 2:',
  '            return None',
  '    return norm',
  'out = []',
  'seen = set()',
  'strategies_used = []',
  'with pdfplumber.open(pdf_path) as pdf:',
  '    for pno, page in enumerate(pdf.pages, start=1):',
  '        if len(out) >= max_tables:',
  '            break',
  '        page_found = 0',
  '        for strat, settings in [("lines", None), ("text", {"vertical_strategy": "text", "horizontal_strategy": "text", "snap_tolerance": 3, "join_tolerance": 3})]:',
  '            if page_found > 0 and strat == "text":',
  '                break',
  '            raw_tables = page.extract_tables() if settings is None else page.extract_tables(table_settings=settings)',
  '            for raw in (raw_tables or []):',
  '                if len(out) >= max_tables:',
  '                    break',
  '                norm = is_good_table(raw, strat)',
  '                if not norm:',
  '                    continue',
  '                sig = json.dumps(norm, ensure_ascii=False)',
  '                if sig in seen:',
  '                    continue',
  '                seen.add(sig)',
  '                out.append({"page": pno, "strategy": strat, "rows": norm})',
  '                if strat not in strategies_used:',
  '                    strategies_used.append(strat)',
  '                page_found += 1',
  'print(json.dumps({"ok": True, "tables": out, "strategies": strategies_used}, ensure_ascii=False))',
].join('\n');

function escapeHtml(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function isShortCheckCode(run) {
  return SHORT_CHECK_CODE_RE.test(String(run || '').trim());
}

function collapseSpacedAlpha(run) {
  const letters = run.split(/[ \t]+/);
  let upperPrefix = 0;
  while (upperPrefix < letters.length && /^[A-Z]$/.test(letters[upperPrefix])) {
    upperPrefix += 1;
  }
  if (upperPrefix >= 3 && upperPrefix < letters.length && /^[a-z]$/.test(letters[upperPrefix])) {
    return letters.slice(0, upperPrefix - 1).join('') + ' ' + letters.slice(upperPrefix - 1).join('');
  }
  return letters.join('');
}

function deKernTextNode(rawText, opts) {
  const preserveEyeChart = opts.preserveEyeChart !== false;
  if (!rawText || !rawText.trim()) return { text: rawText, replacements: 0, samples: [] };
  if (opts.inEyeChart && preserveEyeChart) return { text: rawText, replacements: 0, samples: [] };

  let replacements = 0;
  const samples = [];
  const record = (before, after) => {
    if (before === after) return;
    replacements += 1;
    if (samples.length < 20) samples.push({ before, after });
  };

  const out = rawText
    .split(/(\r?\n)/)
    .map((segment) => {
      if (!segment || /^\r?\n$/.test(segment)) return segment;
      const trimmed = segment.trim();
      if (!trimmed) return segment;
      if (MessyPdfHeuristics.isCalendarWeekdayRun(trimmed)) return segment;
      if (isShortCheckCode(trimmed)) return segment;
      if (preserveEyeChart && MessyPdfHeuristics.isSnellenEyeChartLine(trimmed)) return segment;

      let line = segment;

      // 1. Spaced times ("1 2 : 2 5 P M" -> "12:25 PM", "9 : 0 0 A M" -> "9:00 AM")
      line = line.replace(SPACED_TIME_RE, (m, h1, h2, m1, m2, ap, am) => {
        const meridiem = ap && am ? ` ${(ap + am).toUpperCase()}` : '';
        const next = `${h1}${h2}:${m1}${m2}${meridiem}`;
        record(m, next);
        return next;
      });
      line = line.replace(SPACED_SHORT_TIME_RE, (m, h1, m1, m2, ap, am) => {
        const next = `${h1}:${m1}${m2} ${(ap + am).toUpperCase()}`;
        record(m, next);
        return next;
      });

      // 2. Spaced 4-digit years ("2 0 2 6" -> "2026")
      line = line.replace(SPACED_YEAR_RE, (m, d1, d2, d3, d4) => {
        const next = `${d1}${d2}${d3}${d4}`;
        record(m, next);
        return next;
      });

      // 3. Faux-bold stacked repeats ("BBBB EEEE LLLL" -> "B E L", "BBBBELLLL" -> "BELL")
      // Skip Roman numerals or valid English words (never 4 identical letters in a row).
      line = line.replace(FAUX_BOLD_RUN_RE, (m, ch) => {
        record(m, ch);
        return ch;
      });
      line = line.replace(/\S+/g, (tok) => {
        const blocks = tok.match(FAUX_BOLD_TOKEN_RE);
        if (blocks && blocks.length >= 2) {
          const next = tok.replace(FAUX_BOLD_TOKEN_RE, '$1');
          record(tok, next);
          return next;
        }
        return tok;
      });

      // 4. Spaced-letter words (4+ single letters) while preserving weekday rows,
      // Y/N check codes, Snellen lines, and short <= 3-letter acronyms (e.g. "U S A").
      line = line.replace(SPACED_ALPHA_RUN_RE, (m) => {
        if (MessyPdfHeuristics.isCalendarWeekdayRun(m)) return m;
        if (isShortCheckCode(m)) return m;
        if (preserveEyeChart && MessyPdfHeuristics.isSnellenEyeChartLine(m)) return m;
        const next = collapseSpacedAlpha(m);
        record(m, next);
        return next;
      });

      return line;
    })
    .join('');

  return { text: out, replacements, samples };
}

/**
 * Collapses faux-bold & spaced-letter/time kerning runs inside visible HTML text nodes ONLY.
 * Never mutates tag attributes or content inside <script>, <style>, <math>, <code>, <pre>,
 * <svg>, <textarea>, or <noscript>.
 */
function deKernHtmlText(html, opts = {}) {
  const src = String(html || '');
  if (!src) return { html: '', replacements: 0, samples: [] };
  const preserveEyeChart = opts.preserveEyeChart !== false;
  const globalEyeChartDoc = Boolean(opts.inEyeChart);

  const tokenRe = /(<!--[\s\S]*?-->|<\/?[a-zA-Z][a-zA-Z0-9:-]*(?:\s+(?:[^>"']+|"[^"]*"|'[^']*')*)?\s*\/?>)/g;
  const skipStack = [];
  let inFigcaption = false;
  let figcaptionBuffer = '';
  let figcaptionEyeChart = false;
  const parts = [];
  let lastIdx = 0;
  let totalReplacements = 0;
  const allSamples = [];

  const pushText = (txt) => {
    if (!txt) return;
    if (skipStack.length > 0) {
      parts.push(txt);
      return;
    }
    const res = deKernTextNode(txt, {
      preserveEyeChart,
      inEyeChart: globalEyeChartDoc || figcaptionEyeChart || (inFigcaption && SNELLEN_CONTEXT_RE.test(figcaptionBuffer + txt)),
    });
    parts.push(res.text);
    totalReplacements += res.replacements;
    for (const s of res.samples) {
      if (allSamples.length < 20) allSamples.push(s);
    }
    if (inFigcaption) figcaptionBuffer += txt;
  };

  let m;
  while ((m = tokenRe.exec(src)) !== null) {
    if (m.index > lastIdx) {
      pushText(src.slice(lastIdx, m.index));
    }
    const tag = m[0];
    parts.push(tag);
    lastIdx = m.index + tag.length;

    if (tag.startsWith('<!--')) continue;
    const closeMatch = /^<\/([a-zA-Z][a-zA-Z0-9:-]*)/.exec(tag);
    if (closeMatch) {
      const name = closeMatch[1].toLowerCase();
      if (SKIP_TAGS.has(name) && skipStack.length > 0 && skipStack[skipStack.length - 1] === name) {
        skipStack.pop();
      } else if (name === 'figcaption') {
        inFigcaption = false;
        figcaptionBuffer = '';
        figcaptionEyeChart = false;
      }
      continue;
    }
    const openMatch = /^<([a-zA-Z][a-zA-Z0-9:-]*)/.exec(tag);
    if (openMatch && !/\/>\s*$/.test(tag)) {
      const name = openMatch[1].toLowerCase();
      if (SKIP_TAGS.has(name)) {
        skipStack.push(name);
      } else if (name === 'figcaption') {
        inFigcaption = true;
        figcaptionBuffer = '';
        figcaptionEyeChart = SNELLEN_CONTEXT_RE.test(tag);
      }
    }
  }
  if (lastIdx < src.length) {
    pushText(src.slice(lastIdx));
  }

  return { html: parts.join(''), replacements: totalReplacements, samples: allSamples };
}

function countHtmlTables(html) {
  const m = String(html || '').match(/<table\b/gi);
  return m ? m.length : 0;
}

function normalizeHeuristicsReasons(heuristicsReport, htmlTables, pdfMeta) {
  const reasons = new Set();
  const hr = heuristicsReport && typeof heuristicsReport === 'object' ? heuristicsReport : {};
  if (Array.isArray(hr.reasons)) {
    for (const r of hr.reasons) if (typeof r === 'string' && r.trim()) reasons.add(r.trim());
  }
  if (Array.isArray(hr.rescueReasons)) {
    for (const r of hr.rescueReasons) if (typeof r === 'string' && r.trim()) reasons.add(r.trim());
  }
  if (hr.expectedTablesMissing === true && htmlTables === 0) {
    reasons.add('expected_tables_missing_in_html');
  }
  if (pdfMeta && pdfMeta.expectsTables === true && htmlTables === 0) {
    reasons.add('expected_tables_missing_in_html');
  }
  return [...reasons];
}

function buildRescuedTableSection(tables) {
  const blocks = tables.map((tbl, idx) => {
    const rows = tbl.rows || [];
    const headerRow = rows[0] || [];
    const bodyRows = rows.slice(1);
    const ths = headerRow
      .map((cell) => `<th scope="col">${cell ? escapeHtml(cell) : '&#160;'}</th>`)
      .join('');
    const trs = bodyRows
      .map((row) => `<tr>${row.map((cell) => `<td>${cell ? escapeHtml(cell) : '&#160;'}</td>`).join('')}</tr>`)
      .join('');
    const caption = `Recovered Table ${idx + 1} (Source Page ${tbl.page})`;
    return [
      '  <div class="table-wrap">',
      '    <table>',
      `      <caption>${escapeHtml(caption)}</caption>`,
      `      <thead><tr>${ths}</tr></thead>`,
      `      <tbody>${trs}</tbody>`,
      '    </table>',
      '  </div>',
    ].join('\n');
  });

  return [
    '<section class="allo-auto-rescued-tables" data-allo-auto-rescued="table" aria-label="Auto-rescued PDF tables (draft review required)">',
    '  <h2>Recovered Source Tables (Draft — Human Review Required)</h2>',
    '  <p class="allo-rescue-note">Draft table extraction via offline pdfplumber. Verify column headers, row associations, merged cells, and cell values against the original PDF before publication.</p>',
    ...blocks,
    '</section>',
  ].join('\n');
}

function injectBeforeClosingLandmark(html, snippet) {
  if (/<\/main>/i.test(html)) {
    return html.replace(/<\/main>/i, () => `\n${snippet}\n</main>`);
  }
  if (/<\/body>/i.test(html)) {
    return html.replace(/<\/body>/i, () => `\n${snippet}\n</body>`);
  }
  return `${html}\n${snippet}\n`;
}

function runOfflinePdfPlumber(pdfPath, pythonBin, timeoutMs, maxTables) {
  const candidates = pythonBin ? [pythonBin] : ['python', 'python3'];
  let lastErr = null;
  for (const bin of candidates) {
    try {
      const stdout = execFileSync(bin, ['-c', PY_EXTRACT_TABLES_SCRIPT, pdfPath, String(maxTables)], {
        encoding: 'utf8',
        timeout: timeoutMs,
        maxBuffer: 32 * 1024 * 1024,
        windowsHide: true,
        shell: false,
      });
      const parsed = JSON.parse(String(stdout || '').trim() || '{}', function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
      if (!parsed.ok) {
        return { ok: false, reason: parsed.reason || 'pdfplumber_error', error: parsed.error || '', pythonBin: bin };
      }
      return { ok: true, tables: parsed.tables || [], strategies: parsed.strategies || [], pythonBin: bin };
    } catch (err) {
      lastErr = err;
      if (err && (err.code === 'ENOENT' || err.code === 'EACCES') && !pythonBin) continue;
      break;
    }
  }
  return {
    ok: false,
    reason: 'python_or_pdfplumber_unavailable',
    error: String((lastErr && lastErr.message) || lastErr || 'exec_failed').slice(0, 220),
    pythonBin: candidates[0],
  };
}

/**
 * Attempts offline pdfplumber table rescue when heuristicsReport flags
 * expected_tables_missing_in_html (or opts.force === true).
 */
function attemptPdfTableRescue(opts = {}) {
  const o = opts && typeof opts === 'object' ? opts : {};
  const html = String(o.html || '');
  const pdfPath = typeof o.pdfPath === 'string' ? o.pdfPath : '';
  const pdfMeta = o.pdfMeta && typeof o.pdfMeta === 'object' ? o.pdfMeta : {};
  const heuristicsReport = o.heuristicsReport && typeof o.heuristicsReport === 'object' ? o.heuristicsReport : {};
  const timeoutMs = Number.isFinite(Number(o.timeoutMs)) && Number(o.timeoutMs) > 0 ? Number(o.timeoutMs) : 30000;
  const maxTables = Number.isFinite(Number(o.maxTables)) && Number(o.maxTables) > 0 ? Math.min(200, Number(o.maxTables)) : 40;

  const beforeTables = countHtmlTables(html);
  const reasonsBefore = normalizeHeuristicsReasons(heuristicsReport, beforeTables, pdfMeta);
  const triggered = o.force === true || reasonsBefore.includes('expected_tables_missing_in_html');

  const sampleText = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const heuristicsBefore = MessyPdfHeuristics.detectGarbledOrScannedPdf(
    sampleText,
    Number(pdfMeta.imageCount) || 0,
    Number(pdfMeta.pageCount) || 1
  );

  if (!triggered) {
    return {
      rescued: false,
      reason: 'not_applicable',
      beforeTables,
      afterTables: beforeTables,
      tablesAdded: 0,
      reasonsBefore,
      reasonsAfter: reasonsBefore,
      heuristicsBefore,
      heuristicsAfter: heuristicsBefore,
      html,
      gateStatus: 'UNCHANGED',
      advisoryOnly: true,
      complianceClaim: false,
    };
  }
  if (!pdfPath || !fs.existsSync(pdfPath)) {
    return {
      rescued: false,
      reason: 'pdf_not_found',
      beforeTables,
      afterTables: beforeTables,
      tablesAdded: 0,
      reasonsBefore,
      reasonsAfter: reasonsBefore,
      heuristicsBefore,
      heuristicsAfter: heuristicsBefore,
      html,
      gateStatus: 'UNCHANGED',
      advisoryOnly: true,
      complianceClaim: false,
    };
  }
  const maxPdfBytes = Number.isFinite(Number(o.maxPdfBytes)) && Number(o.maxPdfBytes) > 0
    ? Number(o.maxPdfBytes)
    : 128 * 1024 * 1024;
  try {
    const ls = fs.lstatSync(pdfPath);
    if (ls.isSymbolicLink() || !ls.isFile() || ls.size > maxPdfBytes) {
      return {
        rescued: false,
        reason: 'pdf_rejected_unsafe',
        beforeTables,
        afterTables: beforeTables,
        tablesAdded: 0,
        reasonsBefore,
        reasonsAfter: reasonsBefore,
        heuristicsBefore,
        heuristicsAfter: heuristicsBefore,
        html,
        gateStatus: 'UNCHANGED',
        advisoryOnly: true,
        complianceClaim: false,
      };
    }
  } catch (_) {
    return {
      rescued: false,
      reason: 'pdf_not_found',
      beforeTables,
      afterTables: beforeTables,
      tablesAdded: 0,
      reasonsBefore,
      reasonsAfter: reasonsBefore,
      heuristicsBefore,
      heuristicsAfter: heuristicsBefore,
      html,
      gateStatus: 'UNCHANGED',
      advisoryOnly: true,
      complianceClaim: false,
    };
  }

  const pyRes = runOfflinePdfPlumber(pdfPath, o.pythonBin, timeoutMs, maxTables);
  if (!pyRes.ok) {
    return {
      rescued: false,
      reason: pyRes.reason,
      error: pyRes.error,
      beforeTables,
      afterTables: beforeTables,
      tablesAdded: 0,
      reasonsBefore,
      reasonsAfter: reasonsBefore,
      heuristicsBefore,
      heuristicsAfter: heuristicsBefore,
      html,
      gateStatus: 'RESCUE_UNAVAILABLE',
      advisoryOnly: true,
      complianceClaim: false,
    };
  }

  const tables = Array.isArray(pyRes.tables) ? pyRes.tables : [];
  if (tables.length === 0) {
    return {
      rescued: false,
      reason: 'no_genuine_tables_found',
      strategies: pyRes.strategies,
      beforeTables,
      afterTables: beforeTables,
      tablesAdded: 0,
      reasonsBefore,
      reasonsAfter: reasonsBefore,
      heuristicsBefore,
      heuristicsAfter: heuristicsBefore,
      html,
      gateStatus: 'NO_GENUINE_TABLES_FOUND',
      advisoryOnly: true,
      complianceClaim: false,
    };
  }

  const sectionHtml = buildRescuedTableSection(tables);
  const nextHtml = injectBeforeClosingLandmark(html, sectionHtml);
  const afterTables = countHtmlTables(nextHtml);
  const reasonsAfter = reasonsBefore.filter((r) => !(r === 'expected_tables_missing_in_html' && afterTables > 0));
  const afterText = nextHtml.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const heuristicsAfter = MessyPdfHeuristics.detectGarbledOrScannedPdf(
    afterText,
    Number(pdfMeta.imageCount) || 0,
    Number(pdfMeta.pageCount) || 1
  );

  return {
    rescued: true,
    reason: 'tables_rescued',
    strategies: pyRes.strategies,
    pythonBin: pyRes.pythonBin,
    beforeTables,
    afterTables,
    tablesAdded: afterTables - beforeTables,
    reasonsBefore,
    reasonsAfter,
    heuristicsBefore,
    heuristicsAfter,
    html: nextHtml,
    gateStatus: 'AUTO_RESCUED_NEEDS_HUMAN_REVIEW',
    advisoryOnly: true,
    complianceClaim: false,
  };
}

/**
 * Combined zero-egress rescue: visible-text de-kerning followed by conditional
 * offline pdfplumber table recovery.
 */
function runMessyPdfAutoRescue(opts = {}) {
  const o = opts && typeof opts === 'object' ? opts : {};
  const enableDeKerning = o.enableDeKerning !== false;
  const enableTableRescue = o.enableTableRescue !== false;
  let workingHtml = String(o.html || '');

  const deKerning = enableDeKerning
    ? deKernHtmlText(workingHtml, {
        preserveEyeChart: o.preserveEyeChart !== false,
        inEyeChart: Boolean(o.inEyeChart),
      })
    : { html: workingHtml, replacements: 0, samples: [] };
  workingHtml = deKerning.html;

  const tableRescue = enableTableRescue
    ? attemptPdfTableRescue({
        pdfPath: o.pdfPath,
        html: workingHtml,
        pdfMeta: o.pdfMeta,
        heuristicsReport: o.heuristicsReport,
        pythonBin: o.pythonBin,
        timeoutMs: o.timeoutMs,
        force: Boolean(o.forceTableRescue),
        maxTables: o.maxTables,
      })
    : {
        rescued: false,
        reason: 'disabled',
        beforeTables: countHtmlTables(workingHtml),
        afterTables: countHtmlTables(workingHtml),
        tablesAdded: 0,
        html: workingHtml,
        gateStatus: 'UNCHANGED',
        advisoryOnly: true,
        complianceClaim: false,
      };
  workingHtml = tableRescue.html;

  return {
    html: workingHtml,
    rescued: Boolean(deKerning.replacements > 0 || tableRescue.rescued),
    deKerning: {
      replacements: deKerning.replacements,
      samples: deKerning.samples,
    },
    tableRescue: Object.assign({}, tableRescue, { html: undefined }),
    gateStatus: tableRescue.rescued
      ? 'AUTO_RESCUED_NEEDS_HUMAN_REVIEW'
      : (deKerning.replacements > 0 ? 'AUTO_DEKERNED_NEEDS_HUMAN_REVIEW' : 'UNCHANGED'),
    advisoryOnly: true,
    complianceClaim: false,
  };
}

module.exports = {
  deKernHtmlText,
  attemptPdfTableRescue,
  runMessyPdfAutoRescue,
};
