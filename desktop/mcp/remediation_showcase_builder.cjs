'use strict';

/**
 * Reusable Organization Showcase Portal Builder for AlloFlow MCP.
 * Given an organization's metadata and list of verified remediated documents,
 * generates a turnkey, WCAG 2.1/2.2 AA static pilot portal:
 *   - index.html (searchable KPI hub with before/after badges, category filter & format pills)
 *   - BEFORE_AFTER_DEMO.html (universal Side-by-Side + full live NVDA/VoiceOver transcript viewer)
 *   - REQUEST_ACCESSIBLE_COPY.html (28 CFR § 35.160 accessible format request template)
 *   - showcase_summary.json (machine-readable audit manifest)
 */

const fs = require('fs');
const path = require('path');

function escHtml(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizePortalHref(raw) {
  const s = String(raw || '').trim();
  if (!s || /[\x00-\x1f\x7f]/.test(s)) return '';
  const compact = s.replace(/\s+/g, '');
  if (/^https:\/\//i.test(compact)) return s;
  // Block protocol schemes (javascript:, vbscript:, data:, file:, http:) and path traversal.
  if (/^[a-z][a-z0-9+.-]*:/i.test(compact) || compact.startsWith('//') || /(?:^|[/\\])\.\.(?:[/\\]|$)/.test(s)) {
    return '';
  }
  return s.replace(/\\/g, '/');
}

function sanitizeAccentColor(raw) {
  const DEFAULT = '#0f2942';
  const s = String(raw || '').trim();
  if (!/^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(s)) return DEFAULT;
  const hex = s.length === 4
    ? s.slice(1).split('').map((c) => c + c).join('')
    : s.slice(1);
  const toLin = (byte) => {
    const v = byte / 255;
    return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  const r = parseInt(hex.slice(0, 2), 16);
  const g = parseInt(hex.slice(2, 4), 16);
  const b = parseInt(hex.slice(4, 6), 16);
  const lum = 0.2126 * toLin(r) + 0.7152 * toLin(g) + 0.0722 * toLin(b);
  const contrastWhite = 1.05 / (lum + 0.05);
  return contrastWhite >= 4.5 ? s : DEFAULT;
}

function finiteNonNeg(v) {
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? n : 0;
}

function escapeJsonForHtmlScript(value) {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

function sanitizeResultEntry(r) {
  const item = r && typeof r === 'object' ? r : {};
  return {
    ...item,
    relHtml: sanitizePortalHref(item.relHtml),
    relPdf: sanitizePortalHref(item.relPdf),
    relLargePrint: sanitizePortalHref(item.relLargePrint),
    relBrf: sanitizePortalHref(item.relBrf),
    relEpub: sanitizePortalHref(item.relEpub),
    relDocx: sanitizePortalHref(item.relDocx),
    relMarkdown: sanitizePortalHref(item.relMarkdown),
    relAudio: sanitizePortalHref(item.relAudio),
    relBeforeAfter: sanitizePortalHref(item.relBeforeAfter),
    relReport: sanitizePortalHref(item.relReport),
    localOriginal: sanitizePortalHref(item.localOriginal),
    sourceUrl: sanitizePortalHref(item.sourceUrl),
  };
}

function buildOrganizationShowcasePortal(opts = {}) {
  const outputDir = opts.outputDir;
  if (!outputDir) throw new Error('buildOrganizationShowcasePortal requires outputDir.');
  const orgName = String(opts.orgName || 'Organization');
  const tagline = String(
    opts.tagline ||
      'Verified PDF/UA-2, Semantic HTML, UEB Braille (.brf), EPUB 3, and Live Side-by-Side Accessibility Pilot.'
  );
  const accentColor = sanitizeAccentColor(opts.accentColor);
  const writeIndexHtml = opts.writeIndexHtml !== false;
  const allowIndexing = opts.allowIndexing === true;
  const writeDeployHeaders = opts.writeDeployHeaders !== false;
  const robotsMeta = allowIndexing ? '' : '\n<meta name="robots" content="noindex, nofollow">';
  const referrerMeta = '\n<meta name="referrer" content="no-referrer">';
  const contactEmail = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(String(opts.contactEmail || '').trim())
    ? String(opts.contactEmail).trim()
    : '';
  const results = (Array.isArray(opts.results) ? opts.results : []).map(sanitizeResultEntry);

  fs.mkdirSync(outputDir, { recursive: true });
  const totalPassed = results.reduce((s, r) => s + finiteNonNeg(r.newPassedChecks), 0);
  const totalFailed = results.reduce((s, r) => s + finiteNonNeg(r.newFailedChecks), 0);
  const totalOrigFailed = results.reduce((s, r) => s + finiteNonNeg(r.origFailedChecks), 0);
  const categories = Array.from(new Set(results.map((r) => String(r.category || '').trim()).filter(Boolean))).sort();

  const summary = {
    schema: 'alloflow.showcase_portal.v1',
    generatedAt: new Date().toISOString(),
    orgName,
    totalDocs: results.length,
    totalOrigFailed,
    totalPassed,
    totalFailed,
    results,
  };
  const summaryPath = path.join(outputDir, 'showcase_summary.json');
  fs.writeFileSync(summaryPath, JSON.stringify(summary, null, 2), 'utf8');

  let indexPath = null;
  if (writeIndexHtml) {
    const indexHtml = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">${robotsMeta}${referrerMeta}
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<title>${escHtml(orgName)} — AlloFlow Accessibility Pilot</title>
<style>
  :root{--brand:${accentColor};--ink:#0f172a;--muted:#475569;--border:#cbd5e1;--bg:#f8fafc;--focus:#0b57d0;--focus-dark:#ffd166;}
  *{box-sizing:border-box}
  body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;margin:0;background:var(--bg);color:var(--ink);line-height:1.55}
  .sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);clip-path:inset(50%);white-space:nowrap;border:0}
  a:focus-visible,button:focus-visible,input:focus-visible,select:focus-visible,.table-wrap:focus-visible{outline:3px solid var(--focus);outline-offset:2px}
  header a:focus-visible,.skip-link:focus{outline:3px solid var(--focus-dark);outline-offset:2px}
  .skip-link{position:absolute;left:-9999px;top:0;background:var(--brand);color:#fff;padding:0.6rem 1rem;font-weight:700;z-index:10}
  .skip-link:focus{left:0.5rem;top:0.5rem}
  header{background:var(--brand);color:#fff;padding:1.75rem 1.25rem}
  .wrap{max-width:1120px;margin:0 auto}
  main{max-width:1120px;margin:1.5rem auto 3rem;padding:0 1.25rem}
  .kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:1rem;margin-bottom:1.25rem}
  .kpi{background:#fff;border:1px solid var(--border);border-radius:10px;padding:1rem}
  .kpi strong{display:block;font-size:1.5rem;color:var(--brand)}
  .kpi span{font-size:0.86rem;color:var(--muted)}
  .filter-bar{margin-bottom:1rem;display:flex;gap:0.6rem;flex-wrap:wrap;align-items:center}
  .filter-bar input,.filter-bar select{padding:0.45rem 0.7rem;border:1px solid #64748b;border-radius:8px;font-size:0.9rem;background:#fff;color:var(--ink)}
  .filter-bar input{min-width:240px}
  .table-wrap{width:100%;overflow-x:auto}
  table{width:100%;border-collapse:collapse;background:#fff;border:1px solid var(--border)}
  caption{caption-side:top;text-align:left;font-weight:700;padding:0.5rem 0;color:var(--ink)}
  th,td{padding:0.75rem;border-bottom:1px solid var(--border);text-align:left;font-size:0.92rem;vertical-align:top}
  th{background:#f1f5f9}
  tbody th[scope="row"]{background:#fff;font-weight:400}
  .pill{display:inline-block;padding:0.18rem 0.55rem;border-radius:999px;font-size:0.78rem;font-weight:700}
  .pass{background:#dcfce7;color:#166534}
  .fail{background:#fee2e2;color:#991b1b}
  .unverified{background:#fef3c7;color:#78350f;border:1px solid #d97706}
  .links a{display:inline-block;margin:0.15rem 0.35rem 0.15rem 0;padding:0.25rem 0.55rem;border-radius:6px;background:#eef2ff;color:#1e3a8a;text-decoration:none;font-weight:600;font-size:0.82rem}
  @media (prefers-reduced-motion:reduce){*,*::before,*::after{transition:none!important;animation:none!important;scroll-behavior:auto!important}}
  @media (forced-colors:active){.pill,.links a{border:1px solid CanvasText}a:focus-visible,button:focus-visible,input:focus-visible,select:focus-visible,.table-wrap:focus-visible{outline:3px solid Highlight}}
  @media print{.filter-bar,.skip-link,header nav{display:none!important}body{background:#fff}header{background:#fff;color:#000;border-bottom:2px solid #000}header p{color:#000!important}tr{break-inside:avoid}}
</style>
</head>
<body>
<a class="skip-link" href="#main-content">Skip to main content</a>
<header><div class="wrap">
  <h1>${escHtml(orgName)} — Accessible Document Pilot</h1>
  <p style="margin:0;color:#ffffff">${escHtml(tagline)}</p>
  <nav aria-label="Portal views" style="margin-top:0.85rem;display:flex;gap:0.5rem;flex-wrap:wrap">
    <a href="BEFORE_AFTER_DEMO.html" style="background:#fff;color:${accentColor};padding:0.42rem 0.85rem;border-radius:8px;font-weight:700;text-decoration:none;font-size:0.86rem">Side-by-Side &amp; Screen-Reader Viewer</a>
    <a href="REQUEST_ACCESSIBLE_COPY.html" style="background:#1e293b;color:#fff;border:1px solid rgba(255,255,255,0.65);padding:0.42rem 0.85rem;border-radius:8px;font-weight:700;text-decoration:none;font-size:0.86rem">Request Accessible Copy (28 CFR &sect; 35.160)</a>
  </nav>
</div></header>
<main id="main-content">
  <section class="kpis" aria-label="Pilot metrics">
    <div class="kpi"><strong>${results.length}</strong><span>${totalFailed > 0 ? 'Public documents audited (review flagged items)' : 'Verified public documents'}</span></div>
    <div class="kpi"><strong>${totalFailed} Failed</strong><span>veraPDF PDF/UA-2 checks (${totalPassed.toLocaleString()} passed)</span></div>
    ${totalOrigFailed > 0 ? `<div class="kpi"><strong>${totalOrigFailed.toLocaleString()} &rarr; ${totalFailed}</strong><span>Baseline PDF/UA failures resolved</span></div>` : ''}
  </section>
  <div class="filter-bar">
    <label for="docFilter"><strong>Filter documents:</strong></label>
    <input id="docFilter" type="search" placeholder="Search by title or category...">
    ${categories.length > 1 ? `<label for="catFilter"><strong>Category:</strong></label><select id="catFilter"><option value="">All categories</option>${categories.map((c) => `<option value="${escHtml(c.toLowerCase())}">${escHtml(c)}</option>`).join('')}</select>` : ''}
    <button type="button" id="resetFilter" style="padding:0.45rem 0.75rem;border:1px solid #64748b;border-radius:8px;background:#fff;color:#0f172a;font-size:0.86rem;font-weight:600;cursor:pointer" hidden>Reset filters</button>
    <span id="filterCount" role="status" aria-live="polite" style="font-size:0.86rem;color:#475569">Showing ${results.length} of ${results.length}</span>
  </div>
  <div class="table-wrap" role="region" tabindex="0" aria-label="Pilot documents and accessible formats">
  <table>
    <caption>Accessible document pilot catalog (${results.length} documents)</caption>
    <thead><tr><th scope="col">Document</th><th scope="col">Before</th><th scope="col">After</th><th scope="col">Formats</th></tr></thead>
    <tbody id="docRows">
      ${results
        .map(
          (r) => {
            const docLabel = escHtml(r.title || r.id);
            const srSuffix = `<span class="sr-only"> — ${docLabel}</span>`;
            const hasAfterFail = r.newFailedChecks != null && Number.isFinite(Number(r.newFailedChecks)) && Number(r.newFailedChecks) >= 0;
            const afterFailNum = hasAfterFail ? Number(r.newFailedChecks) : null;
            const hasAfterPass = r.newPassedChecks != null && Number.isFinite(Number(r.newPassedChecks)) && Number(r.newPassedChecks) >= 0;
            const afterPassNum = hasAfterPass ? Number(r.newPassedChecks) : null;
            const afterCls = !hasAfterFail ? 'unverified' : (afterFailNum > 0 ? 'fail' : 'pass');
            const afterText = !hasAfterFail
              ? (hasAfterPass ? `Unverified fails / ${afterPassNum.toLocaleString()} passed` : 'Validator result unavailable')
              : `${afterFailNum} failed / ${(afterPassNum || 0).toLocaleString()} passed`;
            return `<tr data-q="${escHtml(`${r.title || r.id} ${r.category || ''}`.toLowerCase())}" data-cat="${escHtml(String(r.category || '').toLowerCase())}">
        <th scope="row"><strong>${docLabel}</strong>${r.category ? `<br><span style="color:#475569;font-size:0.82rem">${escHtml(r.category)}</span>` : ''}</th>
        <td><span class="pill fail">${r.origFailedChecks != null && Number.isFinite(Number(r.origFailedChecks)) && Number(r.origFailedChecks) >= 0 ? `${Number(r.origFailedChecks).toLocaleString()} fails` : 'Original'}</span></td>
        <td><span class="pill ${afterCls}">${afterText}</span></td>
        <td class="links">
          ${r.relHtml ? `<a href="${escHtml(r.relHtml)}">HTML${srSuffix}</a>` : ''}
          ${r.relPdf ? `<a href="${escHtml(r.relPdf)}">PDF/UA-2${srSuffix}</a>` : ''}
          ${r.relLargePrint ? `<a href="${escHtml(r.relLargePrint)}">Large Print${srSuffix}</a>` : ''}
          ${r.relBrf ? `<a href="${escHtml(r.relBrf)}" download>Braille (.brf)${srSuffix}</a>` : ''}
          ${r.relEpub ? `<a href="${escHtml(r.relEpub)}" download>EPUB 3${srSuffix}</a>` : ''}
          ${r.relDocx ? `<a href="${escHtml(r.relDocx)}" download>Word (.docx)${srSuffix}</a>` : ''}
          ${r.relMarkdown ? `<a href="${escHtml(r.relMarkdown)}" download>Markdown${srSuffix}</a>` : ''}
          ${r.relAudio ? `<a href="${escHtml(r.relAudio)}" target="_blank" rel="noopener">Audio (MP3)<span class="sr-only"> — ${docLabel} (opens in new tab)</span></a>` : ''}
          ${r.relReport ? `<a href="${escHtml(r.relReport)}">Report${srSuffix}</a>` : ''}
          <a href="BEFORE_AFTER_DEMO.html?doc=${encodeURIComponent(String(r.id || ''))}">Side-by-Side${srSuffix}</a>
        </td>
      </tr>`;
          }
        )
        .join('\n      ')}
    </tbody>
  </table>
  </div>
</main>
<script>
(function () {
  var qEl = document.getElementById('docFilter');
  var cEl = document.getElementById('catFilter');
  var rEl = document.getElementById('resetFilter');
  var stEl = document.getElementById('filterCount');
  var rows = Array.prototype.slice.call(document.querySelectorAll('#docRows tr'));
  function apply() {
    var q = (qEl ? qEl.value : '').trim().toLowerCase();
    var c = cEl ? cEl.value : '';
    var shown = 0;
    rows.forEach(function (tr) {
      var okQ = !q || (tr.dataset.q || '').includes(q);
      var okC = !c || (tr.dataset.cat || '') === c;
      var vis = okQ && okC;
      tr.style.display = vis ? '' : 'none';
      if (vis) shown += 1;
    });
    if (rEl) rEl.hidden = !(q || c);
    if (stEl) stEl.textContent = 'Showing ' + shown + ' of ' + rows.length;
  }
  if (qEl) {
    qEl.addEventListener('input', apply);
    qEl.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && !ev.isComposing && qEl.value) {
        qEl.value = '';
        apply();
      }
    });
  }
  if (cEl) cEl.addEventListener('change', apply);
  if (rEl) {
    rEl.addEventListener('click', function () {
      if (qEl) qEl.value = '';
      if (cEl) cEl.value = '';
      apply();
      if (qEl) qEl.focus();
    });
  }
})();
</script>
</body>
</html>`;
    indexPath = path.join(outputDir, 'index.html');
    fs.writeFileSync(indexPath, indexHtml, 'utf8');
  }

  const backHref = opts.backHref ? sanitizePortalHref(opts.backHref) || 'index.html' : 'index.html';
  const requestHtml = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">${robotsMeta}${referrerMeta}
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<title>Request an Accessible Copy — ${escHtml(orgName)}</title>
<style>
  body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;max-width:760px;margin:2rem auto;padding:0 1.25rem;line-height:1.6;color:#0f172a;background:#f8fafc}
  a:focus-visible,button:focus-visible,input:focus-visible,select:focus-visible,textarea:focus-visible{outline:3px solid #0b57d0;outline-offset:2px}
  .skip-link{position:absolute;left:-9999px;top:0;background:${accentColor};color:#fff;padding:0.6rem 1rem;font-weight:700}
  .skip-link:focus{left:0.5rem;top:0.5rem}
  main{background:#fff;border:1px solid #cbd5e1;border-radius:10px;padding:1.5rem}
  label{display:block;font-weight:700;margin:0.85rem 0 0.25rem}
  input,select,textarea{width:100%;padding:0.5rem;border:1px solid #64748b;border-radius:6px;font-size:0.95rem;font-family:inherit;color:#0f172a;background:#fff}
  textarea{min-height:140px;margin-top:0.5rem;font-family:ui-monospace,Consolas,monospace;font-size:0.86rem}
  button,.action-link{display:inline-block;margin-top:0.9rem;margin-right:0.5rem;padding:0.6rem 1.1rem;background:${accentColor};color:#fff;border:0;border-radius:8px;font-weight:700;font-size:0.92rem;cursor:pointer;text-decoration:none}
  .secondary{background:#fff;color:${accentColor};border:1px solid ${accentColor}}
  .summary-box{margin-top:1.25rem;padding-top:1rem;border-top:1px solid #cbd5e1}
  @media (prefers-reduced-motion:reduce){*,*::before,*::after{transition:none!important;animation:none!important;scroll-behavior:auto!important}}
  @media (forced-colors:active){button,.action-link{border:2px solid ButtonText}a:focus-visible,button:focus-visible,input:focus-visible,select:focus-visible,textarea:focus-visible{outline:3px solid Highlight}}
  @media print{body{background:#fff;margin:0}.skip-link,button,.action-link{display:none!important}main{border:0;padding:0}}
</style>
</head>
<body>
<a class="skip-link" href="#main-content">Skip to main content</a>
<main id="main-content">
  <p><a href="${escHtml(backHref)}">&larr; Back to ${escHtml(orgName)} Pilot Hub</a></p>
  <h1>Request an Accessible Copy (28 CFR &sect; 35.160)</h1>
  <p>Generate a self-contained request summary for any ${escHtml(orgName)} document in Braille (.brf), PDF/UA-2, EPUB 3, Large Print, Audio, or translated HTML. Everything stays in your browser; nothing is transmitted by this page.</p>
  <form id="reqForm">
    <label for="docTitle">Document Title or URL</label>
    <input id="docTitle" type="text" required>
    <label for="reqFmt">Preferred Format</label>
    <select id="reqFmt">
      <option>Accessible Semantic HTML</option>
      <option>Tagged PDF/UA-2</option>
      <option>UEB Braille (.brf)</option>
      <option>EPUB 3 e-Book</option>
      <option>Audio Read-Along (MP3)</option>
      <option>Large Print</option>
    </select>
    <label for="reqContact">Email or Phone</label>
    <input id="reqContact" type="text" required>
    <label for="reqNotes">Additional Needs or Language (optional)</label>
    <input id="reqNotes" type="text" placeholder="e.g., Spanish, Grade 2 Braille, fillable form">
    <button type="submit">Generate Request Summary</button>
  </form>
  <section id="summaryBox" class="summary-box" hidden aria-labelledby="summaryHeading">
    <h2 id="summaryHeading" style="margin:0 0 0.35rem;font-size:1.1rem">Ready-to-Send Request Summary</h2>
    <p id="confirm" role="status" aria-live="polite" style="margin:0 0 0.5rem;color:#475569;font-size:0.9rem"></p>
    <label for="reqSummary">Copy or download this ticket text</label>
    <textarea id="reqSummary" readonly></textarea>
    <div>
      <button type="button" id="copyReqBtn" class="secondary">Copy Summary</button>
      <button type="button" id="dlReqBtn" class="secondary">Download (.txt)</button>
      ${contactEmail ? `<a id="mailtoReqLink" class="action-link" href="mailto:${escHtml(contactEmail)}">Open Email Draft</a>` : ''}
    </div>
  </section>
</main>
<script>
(function () {
  var orgName = ${escapeJsonForHtmlScript(orgName)};
  var contactEmail = ${escapeJsonForHtmlScript(contactEmail)};
  var form = document.getElementById('reqForm');
  var box = document.getElementById('summaryBox');
  var out = document.getElementById('reqSummary');
  var confirm = document.getElementById('confirm');
  var copyBtn = document.getElementById('copyReqBtn');
  var dlBtn = document.getElementById('dlReqBtn');
  var mailLink = document.getElementById('mailtoReqLink');
  if (form && box && out && confirm) {
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var docTitle = (document.getElementById('docTitle').value || '').trim();
      var fmt = document.getElementById('reqFmt').value || '';
      var contact = (document.getElementById('reqContact').value || '').trim();
      var notes = (document.getElementById('reqNotes').value || '').trim();
      var lines = [
        'Accessible Format Request (ADA Title II — 28 CFR § 35.160)',
        'Organization: ' + orgName,
        'Document: ' + docTitle,
        'Preferred Format: ' + fmt,
        'Requester Contact: ' + contact,
      ];
      if (notes) lines.push('Additional Notes / Language: ' + notes);
      lines.push('Generated: ' + new Date().toISOString());
      var text = lines.join('\\n') + '\\n';
      out.value = text;
      box.hidden = false;
      confirm.textContent = contactEmail
        ? 'Request summary generated locally. Copy, download, or open an email draft to ' + contactEmail + '.'
        : 'Request summary generated locally. Copy or download this summary and send it to your organization\\'s accessibility inbox.';
      if (mailLink && contactEmail) {
        mailLink.href = 'mailto:' + encodeURIComponent(contactEmail)
          + '?subject=' + encodeURIComponent('Accessible Format Request: ' + docTitle)
          + '&body=' + encodeURIComponent(text);
      }
      out.focus();
    });
  }
  if (copyBtn && out && confirm) {
    copyBtn.addEventListener('click', function () {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(out.value).then(function () {
          confirm.textContent = 'Request summary copied to clipboard.';
        }).catch(function () {
          out.select();
          confirm.textContent = 'Select and copy the summary text above.';
        });
      } else {
        out.select();
        confirm.textContent = 'Select and copy the summary text above.';
      }
    });
  }
  if (dlBtn && out && confirm) {
    dlBtn.addEventListener('click', function () {
      var blob = new Blob([out.value], { type: 'text/plain;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'accessible-copy-request.txt';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      confirm.textContent = 'Downloaded accessible-copy-request.txt.';
    });
  }
})();
</script>
</body>
</html>`;
  const requestPath = path.join(outputDir, 'REQUEST_ACCESSIBLE_COPY.html');
  fs.writeFileSync(requestPath, requestHtml, 'utf8');

  const compareHtml = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">${robotsMeta}${referrerMeta}
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; frame-src 'self' https:; connect-src 'self'; base-uri 'none'; form-action 'none'">
<title>Side-by-Side Viewer — ${escHtml(orgName)}</title>
<style>
  body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;margin:0;padding:1.5rem;background:#f8fafc;color:#0f172a;line-height:1.55}
  .skip-link{position:absolute;left:-9999px;top:0;background:${accentColor};color:#fff;padding:0.6rem 1rem;font-weight:700;z-index:10}
  .skip-link:focus{left:0.5rem;top:0.5rem}
  a:focus-visible,button:focus-visible,select:focus-visible{outline:3px solid #0b57d0;outline-offset:2px}
  .toolbar{display:flex;flex-wrap:wrap;gap:0.6rem;align-items:center;margin:1rem 0}
  select,button{padding:0.45rem 0.7rem;border:1px solid #64748b;border-radius:7px;background:#fff;color:#0f172a;font-size:0.9rem;cursor:pointer}
  button[aria-pressed="true"]{background:${accentColor};color:#fff;border-color:${accentColor}}
  .split{display:grid;grid-template-columns:1fr 1fr;gap:0.75rem;min-height:560px}
  .pane-head{display:flex;justify-content:space-between;align-items:center;font-size:0.86rem;margin-bottom:0.35rem}
  @media(max-width:900px){.split{grid-template-columns:1fr}}
  iframe{width:100%;height:560px;border:1px solid #cbd5e1;border-radius:8px;background:#fff}
  .badge{display:inline-block;padding:0.2rem 0.6rem;border-radius:999px;font-size:0.82rem;font-weight:700}
  .badge.pass{background:#dcfce7;color:#166534}
  .badge.fail{background:#fee2e2;color:#991b1b}
  .badge.unverified{background:#fef3c7;color:#78350f;border:1px solid #d97706}
  @media (prefers-reduced-motion:reduce){*,*::before,*::after{transition:none!important;animation:none!important;scroll-behavior:auto!important}}
  @media (forced-colors:active){.badge,iframe{border:1px solid CanvasText}a:focus-visible,button:focus-visible,select:focus-visible{outline:3px solid Highlight}}
  @media print{.skip-link,.toolbar button{display:none!important}body{background:#fff;padding:0}}
</style>
</head>
<body>
<a class="skip-link" href="#main-content">Skip to main content</a>
<main id="main-content">
  <p><a href="${escHtml(backHref)}">&larr; Back to ${escHtml(orgName)} Pilot Hub</a></p>
  <h1>Side-by-Side &amp; Full Screen-Reader Viewer — ${escHtml(orgName)}</h1>
  <div class="toolbar">
    <label for="docSel"><strong>Document:</strong></label>
    <select id="docSel"></select>
    <button type="button" id="modeHtml" aria-pressed="true">Accessible HTML</button>
    <button type="button" id="modePdf" aria-pressed="false">Tagged PDF/UA</button>
    <button type="button" id="modeSr" aria-pressed="false" hidden>Screen-Reader Transcript</button>
    <span id="scoreBadge" class="badge unverified" hidden></span>
    <span id="status" role="status" aria-live="polite">Loading showcase_summary.json...</span>
  </div>
  <div class="split">
    <div>
      <div class="pane-head"><strong>Original Document</strong><a id="leftOpen" href="#" hidden target="_blank" rel="noopener">Open directly</a></div>
      <iframe id="leftFrame" title="Original document preview" sandbox="allow-same-origin allow-downloads"></iframe>
    </div>
    <div>
      <div class="pane-head"><strong>Remediated Preview</strong><a id="rightOpen" href="#" hidden target="_blank" rel="noopener">Open directly</a></div>
      <iframe id="rightFrame" title="Remediated accessible document preview" sandbox="allow-same-origin allow-downloads"></iframe>
    </div>
  </div>
</main>
<script id="showcase-data" type="application/json">${escapeJsonForHtmlScript(summary)}</script>
<script>
function safeSrc(raw) {
  var s = String(raw || '').trim();
  if (!s || /[\\x00-\\x1f\\x7f]/.test(s)) return 'about:blank';
  var compact = s.replace(/\\s+/g, '');
  if (/^https:\\/\\//i.test(compact)) return s;
  if (/^[a-z][a-z0-9+.-]*:/i.test(compact) || compact.indexOf('//') === 0 || /(?:^|[/\\\\])\\.\\.(?:[/\\\\]|$)/.test(s)) return 'about:blank';
  return s;
}
function loadShowcaseSummary() {
  var inlineEl = document.getElementById('showcase-data');
  var fallback = null;
  if (inlineEl && inlineEl.textContent) {
    try { fallback = JSON.parse(inlineEl.textContent, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; }); } catch (_) {}
  }
  return fetch('showcase_summary.json').then(function (r) {
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return r.json();
  }).catch(function () {
    if (fallback) return fallback;
    throw new Error('Could not load showcase_summary.json');
  });
}
loadShowcaseSummary().then(function (d) {
  var docs = d.results || [];
  var sel = document.getElementById('docSel');
  var btnHtml = document.getElementById('modeHtml');
  var btnPdf = document.getElementById('modePdf');
  var btnSr = document.getElementById('modeSr');
  var badge = document.getElementById('scoreBadge');
  var mode = 'html';
  document.getElementById('status').textContent = d.totalDocs + ' documents loaded for side-by-side comparison.';
  docs.forEach(function (item) {
    var opt = document.createElement('option');
    opt.value = item.id;
    opt.textContent = item.title || item.id;
    sel.appendChild(opt);
  });
  function setMode(next) {
    mode = next;
    btnHtml.setAttribute('aria-pressed', mode === 'html' ? 'true' : 'false');
    btnPdf.setAttribute('aria-pressed', mode === 'pdf' ? 'true' : 'false');
    btnSr.setAttribute('aria-pressed', mode === 'sr' ? 'true' : 'false');
    show(sel.value);
  }
  function show(id) {
    var cur = docs.find(function (x) { return x.id === id; }) || docs[0];
    if (!cur) return;
    sel.value = cur.id;
    btnSr.hidden = !cur.relBeforeAfter;
    if (mode === 'sr' && !cur.relBeforeAfter) {
      mode = 'html';
      btnHtml.setAttribute('aria-pressed', 'true');
      btnPdf.setAttribute('aria-pressed', 'false');
      btnSr.setAttribute('aria-pressed', 'false');
    }
    var leftTarget = safeSrc(cur.localOriginal || cur.sourceUrl);
    var leftFrame = document.getElementById('leftFrame');
    var leftOpen = document.getElementById('leftOpen');
    leftFrame.src = leftTarget;
    if (leftOpen) { leftOpen.hidden = (leftTarget === 'about:blank'); leftOpen.href = leftTarget; }
    var rightTarget = safeSrc(mode === 'sr' ? cur.relBeforeAfter : (mode === 'pdf' ? (cur.relPdf || cur.relHtml) : (cur.relHtml || cur.relPdf)));
    var rightFrame = document.getElementById('rightFrame');
    var rightOpen = document.getElementById('rightOpen');
    rightFrame.src = rightTarget;
    if (rightOpen) { rightOpen.hidden = (rightTarget === 'about:blank'); rightOpen.href = rightTarget; }
    if (cur.origFailedChecks != null || cur.newPassedChecks != null || cur.newFailedChecks != null) {
      var hasFailNum = typeof cur.newFailedChecks === 'number' && isFinite(cur.newFailedChecks) && cur.newFailedChecks >= 0;
      var hasPassNum = typeof cur.newPassedChecks === 'number' && isFinite(cur.newPassedChecks) && cur.newPassedChecks >= 0;
      badge.className = 'badge ' + (!hasFailNum ? 'unverified' : (cur.newFailedChecks > 0 ? 'fail' : 'pass'));
      badge.hidden = false;
      badge.textContent = (cur.origFailedChecks != null ? (cur.origFailedChecks + ' baseline fails -> ') : '')
        + (hasFailNum ? cur.newFailedChecks + ' failed' : 'unverified failed count')
        + (hasPassNum ? ' / ' + cur.newPassedChecks + ' passed' : '');
    } else {
      badge.hidden = true;
    }
  }
  btnHtml.addEventListener('click', function () { setMode('html'); });
  btnPdf.addEventListener('click', function () { setMode('pdf'); });
  btnSr.addEventListener('click', function () { setMode('sr'); });
  sel.addEventListener('change', function () { show(sel.value); });
  show(new URLSearchParams(location.search).get('doc'));
}).catch(function () {
  var st = document.getElementById('status');
  if (st) st.textContent = 'Unable to load document catalog.';
});
</script>
</body>
</html>`;
  const comparePath = path.join(outputDir, 'BEFORE_AFTER_DEMO.html');
  fs.writeFileSync(comparePath, compareHtml, 'utf8');

  let headersPath = null;
  let robotsPath = null;
  if (writeDeployHeaders) {
    const headerLines = [
      '/*',
      ...(allowIndexing ? [] : ['  X-Robots-Tag: noindex, nofollow']),
      '  X-Content-Type-Options: nosniff',
      '  Referrer-Policy: no-referrer',
      '  X-Frame-Options: SAMEORIGIN',
      '  Permissions-Policy: camera=(), microphone=(), geolocation=()',
      '',
    ];
    headersPath = path.join(outputDir, '_headers');
    fs.writeFileSync(headersPath, headerLines.join('\n'), 'utf8');
    if (!allowIndexing) {
      robotsPath = path.join(outputDir, 'robots.txt');
      fs.writeFileSync(robotsPath, 'User-agent: *\nDisallow: /\n', 'utf8');
    }
  }

  return { indexPath, comparePath, requestPath, summaryPath, headersPath, robotsPath, totalDocs: results.length, totalOrigFailed, totalPassed, totalFailed };
}

module.exports = {
  sanitizePortalHref,
  buildOrganizationShowcasePortal,
};
