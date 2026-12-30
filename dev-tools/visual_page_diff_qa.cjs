#!/usr/bin/env node
'use strict';

/**
 * Generic Visual Page-Diff & Layout-Clipping QA Harness (Wave 44).
 *
 * Rasterizes original vs. remediated PDFs into RGBA frames via Python
 * `pypdfium2` + `PIL` (`shell: false`, `python` -> `python3` fallback),
 * evaluates deterministic Rec. 709 luma MSE/PSNR/SSIM & introduced edge clipping
 * via `desktop/mcp/remediation_visual_fidelity.cjs`, and emits a clean JSON
 * summary + standalone WCAG 2.2 AA HTML report (zero innerHTML, advisoryOnly: true).
 */

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const VF = require(path.join(__dirname, '..', 'desktop', 'mcp', 'remediation_visual_fidelity.cjs'));

const RASTER_PY = [
  'import json, sys, pathlib',
  'import pypdfium2 as pdfium',
  'orig_path, rem_path, out_dir, max_pages, dpi = sys.argv[1], sys.argv[2], pathlib.Path(sys.argv[3]), int(sys.argv[4]), float(sys.argv[5])',
  'scale = dpi / 72.0',
  'def render_one(pdf_path, prefix):',
  '    doc = pdfium.PdfDocument(pdf_path)',
  '    count = min(len(doc), max_pages)',
  '    meta = []',
  '    for i in range(count):',
  '        img = doc[i].render(scale=scale).to_pil().convert("RGBA")',
  '        out = out_dir / f"{prefix}_{i+1:03d}.rgba"',
  '        out.write_bytes(img.tobytes())',
  '        meta.append({"page": i + 1, "file": str(out), "width": img.width, "height": img.height})',
  '    total = len(doc)',
  '    doc.close()',
  '    return total, meta',
  'ot, om = render_one(orig_path, "orig")',
  'rt, rm = render_one(rem_path, "rem")',
  'print(json.dumps({"origTotal": ot, "remTotal": rt, "orig": om, "rem": rm}))',
].join('\n');

function escHtml(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function runPythonRaster(origPdf, remPdf, outDir, maxPages, dpi) {
  let lastErr = null;
  for (const bin of ['python', 'python3']) {
    try {
      const stdout = execFileSync(bin, ['-c', RASTER_PY, origPdf, remPdf, outDir, String(maxPages), String(dpi)], {
        encoding: 'utf8',
        shell: false,
        maxBuffer: 16 * 1024 * 1024,
      });
      return JSON.parse(stdout.trim());
    } catch (err) {
      lastErr = err;
    }
  }
  throw new Error(`Python pypdfium2 rasterization failed: ${lastErr && lastErr.message ? lastErr.message : String(lastErr)}`);
}

function renderVisualDiffReportHtml(summary) {
  const rows = (summary.pages || []).map((p) => {
    const status = p.ok ? 'PASS' : 'REVIEW';
    const clips = Array.isArray(p.introducedClipSides) && p.introducedClipSides.length
      ? p.introducedClipSides.join(', ')
      : 'None';
    return `      <tr>
        <th scope="row">Page ${escHtml(p.page)}</th>
        <td>${escHtml(status)}</td>
        <td>${escHtml(p.ssim != null ? p.ssim : 'N/A')}</td>
        <td>${escHtml(p.minWindowSsim != null ? p.minWindowSsim : 'N/A')}</td>
        <td>${escHtml(p.psnr != null ? p.psnr : 'N/A')} dB</td>
        <td>${escHtml(clips)}</td>
      </tr>`;
  }).join('\n');

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Visual Page-Diff QA Report</title>
<style>
  *{box-sizing:border-box}
  body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;line-height:1.5;color:#0f172a;background:#f8fafc;margin:0;padding:24px}
  main{max-width:960px;margin:0 auto;background:#fff;padding:24px;border-radius:8px;border:1px solid #cbd5e1}
  h1{margin:0 0 8px;color:#0b2545}
  .meta{color:#334155;font-size:.92rem;margin:0 0 18px}
  table{width:100%;border-collapse:collapse;margin-top:12px}
  th,td{border:1px solid #cbd5e1;padding:8px 10px;text-align:left}
  thead th{background:#0b2545;color:#fff}
  .note{background:#fffbeb;border:1px solid #d97706;border-left:4px solid #b45309;padding:10px 14px;border-radius:6px;margin-top:18px;font-size:.9rem;color:#451a03}
</style>
</head>
<body>
<main>
  <h1>Visual Page-Diff &amp; Layout-Clipping QA Report</h1>
  <p class="meta">Result: <strong>${summary.ok ? 'PASS' : 'REVIEW REQUIRED'}</strong> &middot; Pages compared: <strong>${escHtml(summary.pageCount)}</strong> &middot; Mean SSIM: <strong>${escHtml(summary.meanSsim)}</strong> &middot; Min SSIM: <strong>${escHtml(summary.minSsim)}</strong> (threshold ${escHtml(summary.thresholdSsim)})</p>
  <table>
    <caption>Per-page visual similarity and introduced edge-clipping diagnostics</caption>
    <thead>
      <tr>
        <th scope="col">Page</th>
        <th scope="col">Status</th>
        <th scope="col">SSIM</th>
        <th scope="col">Min Window SSIM</th>
        <th scope="col">PSNR</th>
        <th scope="col">Introduced Edge Clips</th>
      </tr>
    </thead>
    <tbody>
${rows}
    </tbody>
  </table>
  <p class="note"><strong>Advisory QA signal only (<code>complianceClaim: false</code>):</strong> SSIM and edge-clipping metrics highlight visual drift or clipped content between original and remediated PDFs; they never certify WCAG 2.2 AA or PDF/UA conformance.</p>
</main>
</body>
</html>
`;
}

function comparePdfVisualFidelity(opts = {}) {
  const o = opts || {};
  const origPdf = path.resolve(String(o.originalPdfPath || ''));
  const remPdf = path.resolve(String(o.remediatedPdfPath || ''));
  if (!fs.existsSync(origPdf) || !fs.existsSync(remPdf)) {
    throw new Error('Both originalPdfPath and remediatedPdfPath must exist.');
  }
  const maxPages = Math.max(1, Math.min(100, Math.floor(Number(o.maxPages) || 10)));
  const dpi = Math.max(36, Math.min(200, Number(o.dpi) || 110));
  const minSsim = Number.isFinite(Number(o.minSsim)) ? Number(o.minSsim) : 0.985;

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-vdiff-'));
  try {
    const meta = runPythonRaster(origPdf, remPdf, tmp, maxPages, dpi);
    const originalPages = meta.orig.map((m) => ({
      rgba: fs.readFileSync(m.file),
      width: m.width,
      height: m.height,
    }));
    const taggedPages = meta.rem.map((m) => ({
      rgba: fs.readFileSync(m.file),
      width: m.width,
      height: m.height,
    }));
    const evaluation = VF.evaluateDualOutputFidelity({
      originalPages,
      taggedPages,
      minSsim,
      edgePx: o.edgePx,
    });
    const summary = {
      schema: 'alloflow.visual_page_diff_qa.v1',
      originalPdfPath: origPdf,
      remediatedPdfPath: remPdf,
      originalTotalPages: meta.origTotal,
      remediatedTotalPages: meta.remTotal,
      dpi,
      ...evaluation,
      advisoryOnly: true,
      complianceClaim: false,
    };

    if (o.outJsonPath) {
      const dest = path.resolve(o.outJsonPath);
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.writeFileSync(dest, JSON.stringify(summary, null, 2) + '\n', 'utf8');
    }
    if (o.outHtmlPath) {
      const dest = path.resolve(o.outHtmlPath);
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.writeFileSync(dest, renderVisualDiffReportHtml(summary), 'utf8');
    }
    return summary;
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

function parseFlags(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--json') out.json = true;
    else if (a === '--orig' && argv[i + 1]) out.originalPdfPath = argv[++i];
    else if (a === '--rem' && argv[i + 1]) out.remediatedPdfPath = argv[++i];
    else if (a === '--max-pages' && argv[i + 1]) out.maxPages = Number(argv[++i]);
    else if (a === '--dpi' && argv[i + 1]) out.dpi = Number(argv[++i]);
    else if (a === '--min-ssim' && argv[i + 1]) out.minSsim = Number(argv[++i]);
    else if (a === '--out-json' && argv[i + 1]) out.outJsonPath = argv[++i];
    else if (a === '--out-html' && argv[i + 1]) out.outHtmlPath = argv[++i];
  }
  return out;
}

if (require.main === module) {
  try {
    const flags = parseFlags(process.argv.slice(2));
    if (!flags.originalPdfPath || !flags.remediatedPdfPath) {
      console.error('Usage: node dev-tools/visual_page_diff_qa.cjs --orig <a.pdf> --rem <b.pdf> [--max-pages 10] [--dpi 110] [--min-ssim 0.985] [--out-json out.json] [--out-html out.html] [--json]');
      process.exit(2);
    }
    const summary = comparePdfVisualFidelity(flags);
    if (flags.json) process.stdout.write(JSON.stringify(summary, null, 2) + '\n');
    else console.log(`Visual diff: ok=${summary.ok}, pages=${summary.pageCount}, meanSsim=${summary.meanSsim}, minSsim=${summary.minSsim}, clippedPages=${summary.clippedPages.length}`);
  } catch (err) {
    console.error('[visual-page-diff-qa] ERROR:', err && err.message ? err.message : String(err));
    process.exitCode = 1;
  }
}

module.exports = {
  comparePdfVisualFidelity,
  renderVisualDiffReportHtml,
};
