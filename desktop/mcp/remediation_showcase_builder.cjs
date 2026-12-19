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
  if (!s) return '';
  if (/^https:\/\//i.test(s)) return s;
  // Block protocol schemes (javascript:, vbscript:, data:, file:, http:) and path traversal.
  if (/^[a-z][a-z0-9+.-]*:/i.test(s) || s.startsWith('//') || /(?:^|[/\\])\.\.(?:[/\\]|$)/.test(s)) {
    return '';
  }
  return s.replace(/\\/g, '/');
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
  const accentColor = /^#[0-9a-f]{3,8}$/i.test(String(opts.accentColor || '')) ? opts.accentColor : '#0f2942';
  const writeIndexHtml = opts.writeIndexHtml !== false;
  const allowIndexing = opts.allowIndexing === true;
  const writeDeployHeaders = opts.writeDeployHeaders !== false;
  const robotsMeta = allowIndexing ? '' : '\n<meta name="robots" content="noindex, nofollow">';
  const referrerMeta = '\n<meta name="referrer" content="no-referrer">';
  const results = (Array.isArray(opts.results) ? opts.results : []).map(sanitizeResultEntry);

  fs.mkdirSync(outputDir, { recursive: true });
  const totalPassed = results.reduce((s, r) => s + (Number(r.newPassedChecks) || 0), 0);
  const totalFailed = results.reduce((s, r) => s + (Number(r.newFailedChecks) || 0), 0);
  const totalOrigFailed = results.reduce((s, r) => s + (Number(r.origFailedChecks) || 0), 0);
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
<title>${escHtml(orgName)} — AlloFlow Accessibility Pilot</title>
<style>
  :root{--brand:${accentColor};--ink:#0f172a;--muted:#475569;--border:#cbd5e1;--bg:#f8fafc;}
  *{box-sizing:border-box}
  body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;margin:0;background:var(--bg);color:var(--ink);line-height:1.55}
  a:focus-visible,button:focus-visible,input:focus-visible,select:focus-visible{outline:3px solid #f59e0b;outline-offset:2px}
  .skip-link{position:absolute;left:-9999px;top:0;background:var(--brand);color:#fff;padding:0.6rem 1rem;font-weight:700}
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
  table{width:100%;border-collapse:collapse;background:#fff;border:1px solid var(--border)}
  th,td{padding:0.75rem;border-bottom:1px solid var(--border);text-align:left;font-size:0.92rem;vertical-align:top}
  th{background:#f1f5f9}
  .pill{display:inline-block;padding:0.18rem 0.55rem;border-radius:999px;font-size:0.78rem;font-weight:700}
  .pass{background:#dcfce7;color:#166534}
  .fail{background:#fee2e2;color:#991b1b}
  .links a{display:inline-block;margin:0.15rem 0.35rem 0.15rem 0;padding:0.25rem 0.55rem;border-radius:6px;background:#eef2ff;color:#1e3a8a;text-decoration:none;font-weight:600;font-size:0.82rem}
</style>
</head>
<body>
<a class="skip-link" href="#main-content">Skip to main content</a>
<header><div class="wrap">
  <h1>${escHtml(orgName)} — Accessible Document Pilot</h1>
  <p style="margin:0;color:#e2e8f0">${escHtml(tagline)}</p>
  <nav aria-label="Portal views" style="margin-top:0.85rem;display:flex;gap:0.5rem;flex-wrap:wrap">
    <a href="BEFORE_AFTER_DEMO.html" style="background:#fff;color:${accentColor};padding:0.42rem 0.85rem;border-radius:8px;font-weight:700;text-decoration:none;font-size:0.86rem">Side-by-Side &amp; Screen-Reader Viewer</a>
    <a href="REQUEST_ACCESSIBLE_COPY.html" style="background:#1e293b;color:#fff;border:1px solid rgba(255,255,255,0.5);padding:0.42rem 0.85rem;border-radius:8px;font-weight:700;text-decoration:none;font-size:0.86rem">Request Accessible Copy (28 CFR &sect; 35.160)</a>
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
  <table>
    <thead><tr><th scope="col">Document</th><th scope="col">Before</th><th scope="col">After</th><th scope="col">Formats</th></tr></thead>
    <tbody id="docRows">
      ${results
        .map(
          (r) => `<tr data-q="${escHtml(`${r.title || r.id} ${r.category || ''}`.toLowerCase())}" data-cat="${escHtml(String(r.category || '').toLowerCase())}">
        <td><strong>${escHtml(r.title || r.id)}</strong>${r.category ? `<br><span style="color:#475569;font-size:0.82rem">${escHtml(r.category)}</span>` : ''}</td>
        <td><span class="pill fail">${r.origFailedChecks != null ? `${Number(r.origFailedChecks).toLocaleString()} fails` : 'Original'}</span></td>
        <td><span class="pill ${Number(r.newFailedChecks || 0) > 0 ? 'fail' : 'pass'}">${Number(r.newFailedChecks || 0)} failed / ${Number(r.newPassedChecks || 0).toLocaleString()} passed</span></td>
        <td class="links">
          ${r.relHtml ? `<a href="${escHtml(r.relHtml)}">HTML</a>` : ''}
          ${r.relPdf ? `<a href="${escHtml(r.relPdf)}">PDF/UA-2</a>` : ''}
          ${r.relLargePrint ? `<a href="${escHtml(r.relLargePrint)}">Large Print</a>` : ''}
          ${r.relBrf ? `<a href="${escHtml(r.relBrf)}" download>Braille (.brf)</a>` : ''}
          ${r.relEpub ? `<a href="${escHtml(r.relEpub)}" download>EPUB 3</a>` : ''}
          ${r.relDocx ? `<a href="${escHtml(r.relDocx)}" download>Word (.docx)</a>` : ''}
          ${r.relMarkdown ? `<a href="${escHtml(r.relMarkdown)}" download>Markdown</a>` : ''}
          ${r.relAudio ? `<a href="${escHtml(r.relAudio)}" target="_blank" rel="noopener">Audio (MP3)</a>` : ''}
          ${r.relReport ? `<a href="${escHtml(r.relReport)}">Report</a>` : ''}
          <a href="BEFORE_AFTER_DEMO.html?doc=${encodeURIComponent(String(r.id || ''))}">Side-by-Side</a>
        </td>
      </tr>`
        )
        .join('\n      ')}
    </tbody>
  </table>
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
<title>Request an Accessible Copy — ${escHtml(orgName)}</title>
<style>
  body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;max-width:760px;margin:2rem auto;padding:0 1.25rem;line-height:1.6;color:#0f172a;background:#f8fafc}
  a:focus-visible,button:focus-visible,input:focus-visible,select:focus-visible{outline:3px solid #f59e0b;outline-offset:2px}
  main{background:#fff;border:1px solid #cbd5e1;border-radius:10px;padding:1.5rem}
  label{display:block;font-weight:700;margin:0.85rem 0 0.25rem}
  input,select{width:100%;padding:0.5rem;border:1px solid #64748b;border-radius:6px;font-size:0.95rem}
  button{margin-top:1rem;padding:0.6rem 1.15rem;background:${accentColor};color:#fff;border:0;border-radius:8px;font-weight:700;font-size:0.95rem;cursor:pointer}
</style>
</head>
<body>
<main>
  <p><a href="${escHtml(backHref)}">&larr; Back to ${escHtml(orgName)} Pilot Hub</a></p>
  <h1>Request an Accessible Copy (28 CFR &sect; 35.160)</h1>
  <p>Request any ${escHtml(orgName)} document in Braille (.brf), PDF/UA-2, EPUB 3, Large Print, Audio, or translated HTML.</p>
  <form onsubmit="event.preventDefault();document.getElementById('confirm').hidden=false;">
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
    <button type="submit">Preview Request</button>
    <p id="confirm" role="status" aria-live="polite" hidden>Connect this form to your organization&rsquo;s accessibility inbox to fulfill requests.</p>
  </form>
</main>
</body>
</html>`;
  const requestPath = path.join(outputDir, 'REQUEST_ACCESSIBLE_COPY.html');
  fs.writeFileSync(requestPath, requestHtml, 'utf8');

  const compareHtml = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">${robotsMeta}${referrerMeta}
<title>Side-by-Side Viewer — ${escHtml(orgName)}</title>
<style>
  body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;margin:0;padding:1.5rem;background:#f8fafc;color:#0f172a;line-height:1.55}
  a:focus-visible,button:focus-visible,select:focus-visible{outline:3px solid #f59e0b;outline-offset:2px}
  .toolbar{display:flex;flex-wrap:wrap;gap:0.6rem;align-items:center;margin:1rem 0}
  select,button{padding:0.45rem 0.7rem;border:1px solid #64748b;border-radius:7px;background:#fff;color:#0f172a;font-size:0.9rem;cursor:pointer}
  button[aria-pressed="true"]{background:${accentColor};color:#fff;border-color:${accentColor}}
  .split{display:grid;grid-template-columns:1fr 1fr;gap:0.75rem;min-height:560px}
  @media(max-width:900px){.split{grid-template-columns:1fr}}
  iframe{width:100%;height:560px;border:1px solid #cbd5e1;border-radius:8px;background:#fff}
  .badge{display:inline-block;padding:0.2rem 0.6rem;border-radius:999px;font-size:0.82rem;font-weight:700;background:#dcfce7;color:#166534}
</style>
</head>
<body>
<main>
  <p><a href="${escHtml(backHref)}">&larr; Back to ${escHtml(orgName)} Pilot Hub</a></p>
  <h1>Side-by-Side &amp; Full Screen-Reader Viewer — ${escHtml(orgName)}</h1>
  <div class="toolbar">
    <label for="docSel"><strong>Document:</strong></label>
    <select id="docSel"></select>
    <button type="button" id="modeHtml" aria-pressed="true">Accessible HTML</button>
    <button type="button" id="modePdf" aria-pressed="false">Tagged PDF/UA</button>
    <button type="button" id="modeSr" aria-pressed="false" hidden>Screen-Reader Transcript</button>
    <span id="scoreBadge" class="badge" hidden></span>
    <span id="status" role="status" aria-live="polite">Loading showcase_summary.json...</span>
  </div>
  <div class="split">
    <iframe id="leftFrame" title="Original document preview"></iframe>
    <iframe id="rightFrame" title="Remediated accessible document preview"></iframe>
  </div>
</main>
<script id="showcase-data" type="application/json">${escapeJsonForHtmlScript(summary)}</script>
<script>
function safeSrc(raw) {
  var s = String(raw || '').trim();
  if (!s) return 'about:blank';
  if (/^https:\\/\\//i.test(s)) return s;
  if (/^[a-z][a-z0-9+.-]*:/i.test(s) || s.indexOf('//') === 0 || /(?:^|[/\\\\])\\.\\.(?:[/\\\\]|$)/.test(s)) return 'about:blank';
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
    if (mode === 'sr' && !cur.relBeforeAfter) mode = 'html';
    document.getElementById('leftFrame').src = safeSrc(cur.localOriginal || cur.sourceUrl);
    var rightTarget = mode === 'sr' ? cur.relBeforeAfter : (mode === 'pdf' ? (cur.relPdf || cur.relHtml) : (cur.relHtml || cur.relPdf));
    document.getElementById('rightFrame').src = safeSrc(rightTarget);
    if (cur.origFailedChecks != null || cur.newPassedChecks != null) {
      badge.hidden = false;
      badge.textContent = (cur.origFailedChecks != null ? (cur.origFailedChecks + ' baseline fails -> ') : '') + (cur.newFailedChecks || 0) + ' failed / ' + (cur.newPassedChecks || 0) + ' passed';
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
