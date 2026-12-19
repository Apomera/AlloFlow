'use strict';

/**
 * Reusable Accessible Fillable Web Form Generator for AlloFlow MCP.
 * Converts structured intake/referral/service-request form specs into
 * WCAG 2.1 AA, keyboard-friendly, privacy-preserving local HTML5 forms with:
 *   - Skip link, banner, main, contentinfo landmarks
 *   - Semantic <fieldset>/<legend>, explicit <label for>, aria-describedby hints
 *   - Accessible client-side validation with focused live error summary (role="alert")
 *   - Local-only actions: Print/Save PDF and Download Filled Summary (.txt)
 *   - Optional Low-Vision Reader Toolbar (100% / 150% / 200% XL, Yellow/White on Black, Wide Spacing)
 */

const { injectLowVisionToolbar } = require('./remediation_bundle_export.cjs');

function escHtml(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeJsonForScript(val) {
  return JSON.stringify(val)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

function safeId(raw, fallback) {
  const cleaned = String(raw || fallback || 'field')
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '');
  return cleaned || 'field';
}

function renderField(field, sectionIdx, fieldIdx) {
  const fid = safeId(field.id || field.name, `s${sectionIdx}_f${fieldIdx}`);
  const name = safeId(field.name || fid, fid);
  const type = String(field.type || 'text').toLowerCase();
  const label = escHtml(field.label || name);
  const required = Boolean(field.required);
  const reqMark = required ? ' <span class="req" aria-hidden="true">*</span><span class="sr-only"> (required)</span>' : '';
  const hintText = field.hint ? String(field.hint) : '';
  const hintId = hintText ? `${fid}_hint` : '';
  const describedBy = hintId ? ` aria-describedby="${hintId}"` : '';
  const reqAttrs = required ? ' required aria-required="true"' : '';
  const autoAttr = field.autocomplete ? ` autocomplete="${escHtml(field.autocomplete)}"` : '';
  const options = Array.isArray(field.options) ? field.options : [];
  const hintHtml = hintText ? `<p class="hint" id="${hintId}">${escHtml(hintText)}</p>` : '';

  if (type === 'checkbox-group' || type === 'radio-group') {
    const inputType = type === 'radio-group' ? 'radio' : 'checkbox';
    const itemsHtml = options
      .map((opt, oIdx) => {
        const optVal = typeof opt === 'object' ? String(opt.value ?? opt.label ?? '') : String(opt);
        const optLabel = typeof opt === 'object' ? String(opt.label ?? opt.value ?? '') : String(opt);
        const oid = `${fid}_opt_${oIdx}`;
        const optReq = inputType === 'radio' && required && oIdx === 0 ? reqAttrs : '';
        return `        <label class="choice" for="${oid}"><input id="${oid}" type="${inputType}" name="${name}" value="${escHtml(optVal)}"${optReq}> <span>${escHtml(optLabel)}</span></label>`;
      })
      .join('\n');
    return `      <fieldset class="choice-group" id="${fid}" data-label="${escHtml(field.label || name)}" data-type="${inputType}"${required ? ' data-required="true"' : ''}${describedBy}>
        <legend>${label}${reqMark}</legend>
        ${hintHtml}
        <div class="choices">
${itemsHtml}
        </div>
      </fieldset>`;
  }

  let controlHtml = '';
  if (type === 'textarea') {
    controlHtml = `<textarea id="${fid}" name="${name}" rows="${Number(field.rows) > 0 ? Number(field.rows) : 4}" data-label="${escHtml(field.label || name)}"${reqAttrs}${describedBy}></textarea>`;
  } else if (type === 'select') {
    const optHtml = [
      '<option value="">-- Select an option --</option>',
      ...options.map((opt) => {
        const optVal = typeof opt === 'object' ? String(opt.value ?? opt.label ?? '') : String(opt);
        const optLabel = typeof opt === 'object' ? String(opt.label ?? opt.value ?? '') : String(opt);
        return `<option value="${escHtml(optVal)}">${escHtml(optLabel)}</option>`;
      }),
    ].join('\n          ');
    controlHtml = `<select id="${fid}" name="${name}" data-label="${escHtml(field.label || name)}"${reqAttrs}${describedBy}>\n          ${optHtml}\n        </select>`;
  } else {
    const inputType = ['text', 'email', 'tel', 'date', 'number', 'url'].includes(type) ? type : 'text';
    controlHtml = `<input id="${fid}" name="${name}" type="${inputType}" data-label="${escHtml(field.label || name)}"${reqAttrs}${autoAttr}${describedBy}>`;
  }

  return `      <div class="field">
        <label class="field-label" for="${fid}">${label}${reqMark}</label>
        ${hintHtml}
        ${controlHtml}
      </div>`;
}

function generateAccessibleFillableFormHtml(opts = {}) {
  const title = String(opts.title || 'Accessible Fillable Form');
  const subtitle = String(opts.subtitle || 'Keyboard-friendly, screen-reader-ready HTML5 web form.');
  const orgName = String(opts.orgName || 'Organization');
  const accentColor = /^#[0-9a-f]{3,8}$/i.test(String(opts.accentColor || '')) ? opts.accentColor : '#0f2942';
  const backHref = String(opts.backHref || 'index.html');
  const backLabel = String(opts.backLabel || `Back to ${orgName} Pilot Hub`);
  const sourceUrl = opts.sourceUrl ? String(opts.sourceUrl) : '';
  const sourceFindingNote = opts.sourceFindingNote ? String(opts.sourceFindingNote) : '';
  const privacyNote = String(
    opts.privacyNote ||
      '100% Local & Private: Nothing you type is uploaded to any server. Use Print / Save PDF or Download Summary (.txt) to keep or share your completed form securely.'
  );
  const sections = Array.isArray(opts.sections) ? opts.sections : [];

  const sectionsHtml = sections
    .map((sec, sIdx) => {
      const sid = safeId(sec.id, `section_${sIdx + 1}`);
      const fields = Array.isArray(sec.fields) ? sec.fields : [];
      return `    <fieldset class="form-section" id="${sid}">
      <legend>${escHtml(sec.legend || `Section ${sIdx + 1}`)}</legend>
      ${sec.description ? `<p class="sec-desc">${escHtml(sec.description)}</p>` : ''}
${fields.map((f, fIdx) => renderField(f, sIdx + 1, fIdx + 1)).join('\n')}
    </fieldset>`;
    })
    .join('\n\n');

  let html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escHtml(title)} — ${escHtml(orgName)}</title>
<style>
  :root{--brand:${accentColor};--ink:#0f172a;--muted:#334155;--border:#cbd5e1;--input-border:#64748b;--bg:#f8fafc;--err:#991b1b;--err-bg:#fef2f2;--ok:#166534;--ok-bg:#f0fdf4;}
  *{box-sizing:border-box}
  body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;margin:0;background:var(--bg);color:var(--ink);line-height:1.6;font-size:1rem}
  .sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
  .skip-link{position:absolute;left:-9999px;top:0;background:var(--brand);color:#fff;padding:0.65rem 1rem;font-weight:700;z-index:100}
  .skip-link:focus{left:0.5rem;top:0.5rem}
  header{background:var(--brand);color:#fff;padding:1.6rem 1.25rem}
  .wrap{max-width:880px;margin:0 auto}
  .back{color:#ffffff;font-size:0.88rem;font-weight:700;text-decoration:underline;display:inline-block;margin-bottom:0.4rem}
  header h1{margin:0 0 0.3rem;font-size:1.65rem;line-height:1.25}
  header p{margin:0;color:#e2e8f0;font-size:0.95rem}
  main{max-width:880px;margin:1.5rem auto 3rem;padding:0 1.25rem}
  .notice{background:var(--ok-bg);border:1px solid #86efac;border-left:5px solid var(--ok);border-radius:8px;padding:0.85rem 1.05rem;margin-bottom:1.15rem;font-size:0.92rem;color:#14532d}
  .notice.source{background:#eff6ff;border-color:#93c5fd;border-left-color:#1e3a8a;color:#1e3a8a}
  .error-summary{background:var(--err-bg);border:2px solid var(--err);border-radius:8px;padding:0.95rem 1.15rem;margin-bottom:1.25rem;color:var(--err)}
  .error-summary h2{margin:0 0 0.45rem;font-size:1.08rem;color:var(--err)}
  .error-summary ul{margin:0;padding-left:1.25rem}
  .error-summary a{color:var(--err);font-weight:700}
  .status-banner{background:var(--ok-bg);border:2px solid var(--ok);border-radius:8px;padding:0.9rem 1.1rem;margin-top:1rem;color:#14532d;font-weight:600}
  fieldset.form-section{background:#fff;border:1px solid var(--border);border-radius:10px;padding:1.25rem 1.35rem;margin:0 0 1.25rem}
  fieldset.form-section > legend{font-size:1.18rem;font-weight:800;color:var(--brand);padding:0 0.35rem}
  .sec-desc{margin:0.15rem 0 0.9rem;color:var(--muted);font-size:0.92rem}
  .field{margin-bottom:1rem}
  .field-label{display:block;font-weight:700;margin-bottom:0.25rem;color:var(--ink)}
  .req{color:#b91c1c;font-weight:800}
  .hint{margin:0 0 0.3rem;font-size:0.86rem;color:var(--muted)}
  input[type="text"],input[type="email"],input[type="tel"],input[type="date"],input[type="number"],input[type="url"],select,textarea{width:100%;padding:0.58rem 0.7rem;border:1.5px solid var(--input-border);border-radius:7px;font-size:1rem;font-family:inherit;background:#fff;color:var(--ink)}
  input:focus,select:focus,textarea:focus,button:focus,a:focus{outline:3px solid #1d4ed8;outline-offset:2px}
  fieldset.choice-group{border:1px solid var(--border);border-radius:8px;padding:0.8rem 1rem;margin:0 0 1rem;background:#f8fafc}
  fieldset.choice-group > legend{font-weight:700;padding:0 0.3rem;color:var(--ink)}
  .choices{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:0.45rem 0.9rem;margin-top:0.35rem}
  label.choice{display:flex;align-items:flex-start;gap:0.45rem;font-size:0.95rem;color:var(--ink);cursor:pointer}
  label.choice input{width:1.1rem;height:1.1rem;margin-top:0.18rem;accent-color:var(--brand);flex-shrink:0}
  .actions{display:flex;flex-wrap:wrap;gap:0.65rem;margin-top:1.15rem}
  .btn{padding:0.65rem 1.2rem;border-radius:8px;font-weight:700;font-size:0.95rem;cursor:pointer;border:2px solid var(--brand)}
  .btn.primary{background:var(--brand);color:#fff}
  .btn.secondary{background:#fff;color:var(--brand)}
  footer{max-width:880px;margin:0 auto;padding:1rem 1.25rem 2.5rem;border-top:1px solid var(--border);font-size:0.86rem;color:var(--muted)}
  body.allo-theme-yob fieldset.form-section,body.allo-theme-yob fieldset.choice-group{background:#111!important;border-color:#ffea00!important;color:#ffea00!important}
  body.allo-theme-yob legend,body.allo-theme-yob label,body.allo-theme-yob .hint,body.allo-theme-yob .sec-desc,body.allo-theme-yob .notice{background:#111!important;color:#ffea00!important;border-color:#ffea00!important}
  body.allo-theme-yob input,body.allo-theme-yob select,body.allo-theme-yob textarea{background:#000!important;color:#ffea00!important;border-color:#ffea00!important}
  body.allo-theme-wob fieldset.form-section,body.allo-theme-wob fieldset.choice-group{background:#111827!important;border-color:#cbd5e1!important;color:#fff!important}
  body.allo-theme-wob legend,body.allo-theme-wob label,body.allo-theme-wob .hint,body.allo-theme-wob .sec-desc,body.allo-theme-wob .notice{background:#111827!important;color:#fff!important;border-color:#cbd5e1!important}
  body.allo-theme-wob input,body.allo-theme-wob select,body.allo-theme-wob textarea{background:#0b0f19!important;color:#fff!important;border-color:#cbd5e1!important}
  @media print{.skip-link,.actions,.error-summary,.status-banner,.allo-lv-bar{display:none!important}body{background:#fff!important}fieldset.form-section{break-inside:avoid;border-color:#94a3b8}}
</style>
</head>
<body>
<a class="skip-link" href="#main-content">Skip to main content</a>
<header>
  <div class="wrap">
    <a class="back" href="${escHtml(backHref)}">&larr; ${escHtml(backLabel)}</a>
    <h1>${escHtml(title)}</h1>
    <p>${escHtml(subtitle)}</p>
  </div>
</header>
<main id="main-content">
  <section class="notice" aria-label="Privacy notice">
    <p style="margin:0"><strong>Privacy-First Local Form:</strong> ${escHtml(privacyNote)}</p>
  </section>
  ${
    sourceFindingNote
      ? `<section class="notice source" aria-label="Source accessibility comparison">
    <p style="margin:0"><strong>Why This Web Form Matters:</strong> ${escHtml(sourceFindingNote)}${
          sourceUrl ? ` <a href="${escHtml(sourceUrl)}" style="color:#1e3a8a;font-weight:700">Original source</a>.` : ''
        }</p>
  </section>`
      : ''
  }
  <p class="sec-desc">Fields marked with <span class="req" aria-hidden="true">*</span><span class="sr-only">an asterisk</span> are required.</p>

  <div id="errorSummary" class="error-summary" role="alert" tabindex="-1" hidden>
    <h2>Please complete the following required fields:</h2>
    <ul id="errorList"></ul>
  </div>

  <form id="alloFillableForm" novalidate>
${sectionsHtml}

    <div class="actions">
      <button type="submit" class="btn primary">Validate &amp; Check Form</button>
      <button type="button" id="downloadTxtBtn" class="btn secondary">Download Filled Summary (.txt)</button>
      <button type="button" id="printFormBtn" class="btn secondary">Print / Save Filled Form (PDF)</button>
      <button type="reset" class="btn secondary">Clear Form</button>
    </div>
    <div id="statusBanner" class="status-banner" role="status" aria-live="polite" hidden></div>
  </form>
</main>
<footer>
  <p>Generated locally with AlloFlow&rsquo;s WCAG 2.1 AA Interactive Fillable Form Builder for ${escHtml(orgName)}. Verify final submissions and intake routing with your organization&rsquo;s staff before publishing live.</p>
</footer>
<script>
(function(){
  const form = document.getElementById('alloFillableForm');
  const errBox = document.getElementById('errorSummary');
  const errList = document.getElementById('errorList');
  const statusBanner = document.getElementById('statusBanner');
  const FORM_TITLE = ${safeJsonForScript(title)};
  const ORG_NAME = ${safeJsonForScript(orgName)};

  function validateForm() {
    const errors = [];
    form.querySelectorAll('[aria-invalid]').forEach(el => el.removeAttribute('aria-invalid'));
    form.querySelectorAll('input[required], select[required], textarea[required]').forEach(el => {
      if (el.type === 'radio') return;
      const val = String(el.value || '').trim();
      const lbl = el.dataset.label || el.name || el.id;
      if (!val) {
        el.setAttribute('aria-invalid', 'true');
        errors.push({ id: el.id, msg: lbl + ' is required.' });
      } else if (el.type === 'email' && !/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(val)) {
        el.setAttribute('aria-invalid', 'true');
        errors.push({ id: el.id, msg: lbl + ' must be a valid email address.' });
      }
    });
    form.querySelectorAll('fieldset.choice-group[data-required="true"]').forEach(fs => {
      const checked = fs.querySelectorAll('input:checked');
      if (!checked.length) {
        const first = fs.querySelector('input');
        const lbl = fs.dataset.label || 'Selection';
        errors.push({ id: first ? first.id : fs.id, msg: 'Select at least one option for ' + lbl + '.' });
      }
    });
    if (errors.length) {
      errList.innerHTML = '';
      errors.forEach(e => {
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.href = '#' + e.id;
        a.textContent = e.msg;
        a.addEventListener('click', ev => {
          ev.preventDefault();
          const t = document.getElementById(e.id);
          if (t) t.focus();
        });
        li.appendChild(a);
        errList.appendChild(li);
      });
      errBox.hidden = false;
      statusBanner.hidden = true;
      errBox.focus();
      return false;
    }
    errBox.hidden = true;
    return true;
  }

  function buildSummaryText() {
    const lines = [FORM_TITLE + ' — ' + ORG_NAME, 'Generated locally: ' + new Date().toLocaleString(), ''];
    form.querySelectorAll('fieldset.form-section').forEach(sec => {
      const leg = sec.querySelector(':scope > legend');
      lines.push('=== ' + (leg ? leg.textContent.trim() : 'Section') + ' ===');
      sec.querySelectorAll('.field, fieldset.choice-group').forEach(item => {
        if (item.matches('fieldset.choice-group')) {
          const lbl = item.dataset.label || 'Options';
          const vals = Array.from(item.querySelectorAll('input:checked')).map(i => i.value);
          lines.push(lbl + ': ' + (vals.length ? vals.join(', ') : '(none selected)'));
        } else {
          const ctrl = item.querySelector('input, select, textarea');
          if (!ctrl) return;
          const lbl = ctrl.dataset.label || ctrl.name || ctrl.id;
          lines.push(lbl + ': ' + (String(ctrl.value || '').trim() || '(blank)'));
        }
      });
      lines.push('');
    });
    return lines.join('\\n');
  }

  form.addEventListener('submit', function(ev){
    ev.preventDefault();
    if (validateForm()) {
      statusBanner.textContent = 'Form check complete: all required fields are filled! You can now download your .txt summary or Print / Save as PDF locally.';
      statusBanner.hidden = false;
    }
  });

  document.getElementById('downloadTxtBtn').addEventListener('click', function(){
    if (!validateForm()) return;
    const blob = new Blob([buildSummaryText()], { type: 'text/plain;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = FORM_TITLE.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '') + '_summary.txt';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
    statusBanner.textContent = 'Downloaded local summary (.txt). Nothing was transmitted over the network.';
    statusBanner.hidden = false;
  });

  document.getElementById('printFormBtn').addEventListener('click', function(){
    window.print();
  });
})();
</script>
</body>
</html>`;

  if (opts.includeLowVisionToolbar) {
    html = injectLowVisionToolbar(html);
  }
  return html;
}

module.exports = {
  generateAccessibleFillableFormHtml,
};
