#!/usr/bin/env node
'use strict';

/**
 * AlloFlow Showcase v10.5 — Real AcroForm-to-HTML5 Fillable Web-Form Twins Builder.
 *
 * Inspects real PDF AcroForm fields (`/T`, `/TU`, `/FT`, `/Opt`) via Python `pypdf`
 * across flagship fillable PDFs (City of Portland, Maine Courts, Binghamton, PPS v9),
 * emits a zero-egress WCAG 2.2 AA `03b_FILLABLE_WEB_FORM.html` twin for each,
 * injects a prominent link banner into `03_ACCESSIBLE_WEB_VERSION.html`, builds a
 * showcase-level `tools/FILLABLE_WEB_FORMS_HUB.html` index, and updates `SHA256SUMS.txt`.
 */

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { execFileSync } = require('node:child_process');

const DESKTOP = 'C:/Users/cabba/OneDrive/Desktop';

const TARGET_FORMS = [
  { sc: 'AlloFlow-City-of-Portland-Showcase', sub: 'remediated_documents', slug: '23_blind_person_tax_exemption_form', org: 'City of Portland, ME', title: 'Blind Person Property Tax Exemption Application' },
  { sc: 'AlloFlow-City-of-Portland-Showcase', sub: 'remediated_documents', slug: '13_homestead_tax_exemption_form', org: 'City of Portland, ME', title: 'Maine Resident Homestead Property Tax Exemption Application' },
  { sc: 'AlloFlow-City-of-Portland-Showcase', sub: 'remediated_documents', slug: '24_senior_tax_equity_pstep_form', org: 'City of Portland, ME', title: 'Portland Senior Tax Equity Program (P-STEP) Application' },
  { sc: 'AlloFlow-City-of-Portland-Showcase', sub: 'remediated_documents', slug: '19_abatement_application_form', org: 'City of Portland, ME', title: 'Property Tax Abatement Application' },
  { sc: 'AlloFlow-Maine-Courts-Legal-Access-Showcase', sub: 'remediated_documents', slug: 'mjb_fdp_complaint_form', org: 'Maine Judicial Branch', title: 'Family Division / Court Complaint Form' },
  { sc: 'AlloFlow-Maine-Courts-Legal-Access-Showcase', sub: 'remediated_documents', slug: 'mjb_gal_roster_application', org: 'Maine Judicial Branch', title: 'Guardian ad Litem (GAL) Roster Application' },
  { sc: 'AlloFlow-Maine-Courts-Legal-Access-Showcase', sub: 'remediated_documents', slug: 'mjb_request_records_search', org: 'Maine Judicial Branch', title: 'Maine Courts Request for Records Search' },
  { sc: 'AlloFlow-Binghamton-Psych-Showcase', sub: 'docs', slug: 'ba_01_math_ma_exam_fillable', org: 'Binghamton University (SUNY)', title: 'Mathematics & Statistics — Master’s Exam Form' },
  { sc: 'AlloFlow-Binghamton-Psych-Showcase', sub: 'docs', slug: 'ba_02_math_prereq_exception_fillable', org: 'Binghamton University (SUNY)', title: 'Prerequisite Exception Request Form' },
  { sc: 'AlloFlow-Binghamton-Psych-Showcase', sub: 'docs', slug: 'ba_03_math_497_indep_study_fillable', org: 'Binghamton University (SUNY)', title: 'MATH 497 Independent Study Contract' },
  { sc: 'AlloFlow-Binghamton-Psych-Showcase', sub: 'docs', slug: 'ba_04_math_ug_grad_course_fillable', org: 'Binghamton University (SUNY)', title: 'Undergraduate Enrollment in Graduate Course Form' },
  { sc: 'AlloFlow-Binghamton-Psych-Showcase', sub: 'docs', slug: 'ba_09_bio_advisory_meeting_checklist', org: 'Binghamton University (SUNY)', title: 'Biology Graduate Advisory Committee Meeting Checklist' },
  { sc: 'AlloFlow-PPS-Evidence-Package-UPDATED-v9', sub: 'remediated_documents', slug: '250_fda2c13b_ad98_4840_9525_7ecb5bcdb90f', org: 'Portland Public Schools (ME)', title: 'Work Permit Instructions and Application Forms' },
  { sc: 'AlloFlow-PPS-Evidence-Package-UPDATED-v9', sub: 'remediated_documents', slug: '317_eebb_r_use_of_private_vehicles_for_school_business_eda681', org: 'Portland Public Schools (ME)', title: 'Policy EEBB-R — Use of Private Vehicles for School Business & Volunteer Driver Form' },
  { sc: 'AlloFlow-PPS-Evidence-Package-UPDATED-v9', sub: 'remediated_documents', slug: '75_pae_volunteer_application_ferpa', org: 'Portland Adult Education (PPS)', title: 'PAE Confidential Volunteer Application & FERPA Agreement' },
  { sc: 'AlloFlow-PPS-Evidence-Package-UPDATED-v9', sub: 'remediated_documents', slug: '92_pae_nmrc_maine_teaching_cert_guide_form', org: 'Portland Adult Education (PPS)', title: 'NMRC Maine Teaching Certification Guide & Intake Form' },
  { sc: 'AlloFlow-PPS-Evidence-Package-UPDATED-v9', sub: 'remediated_documents', slug: '251_fb77ddf2_03c2_4ff8_a39d_6a986e7a1bfb', org: 'Portland Public Schools (ME)', title: 'Casco Bay High School Transfer Form (2026–27)' },
  { sc: 'AlloFlow-PPS-Evidence-Package-UPDATED-v9', sub: 'remediated_documents', slug: '15_sports_permission', org: 'Portland Public Schools (ME)', title: 'Athletic Permission Form & Co-Curricular Code of Conduct Agreement' },
  { sc: 'AlloFlow-PPS-Evidence-Package-UPDATED-v9', sub: 'remediated_documents', slug: '11_planned_absence', org: 'Portland Public Schools (ME)', title: 'Casco Bay High School — Planned Absence Request Form' },
  { sc: 'AlloFlow-PPS-Evidence-Package-UPDATED-v9', sub: 'remediated_documents', slug: '12_transcript_request', org: 'Portland Public Schools (ME)', title: 'Portland High School — Transcript Request Form' },
  { sc: 'AlloFlow-PPS-Evidence-Package-UPDATED-v9', sub: 'remediated_documents', slug: '13_phs_summer_bridge', org: 'Portland Public Schools (ME)', title: 'Portland High School Summer Bridge Program Application' },
  { sc: 'AlloFlow-PPS-Evidence-Package-UPDATED-v9', sub: 'remediated_documents', slug: '307_pps_computer_use_agreement', org: 'Portland Public Schools (ME)', title: 'Student & Parent Laptop/Tablet Use Agreement' },
  { sc: 'AlloFlow-PPS-Evidence-Package-UPDATED-v9', sub: 'remediated_documents', slug: '04_lunch_aide_application', org: 'Portland Public Schools (ME)', title: 'Lunch Aide Personnel Employment Application' },
  { sc: 'AlloFlow-PPS-Evidence-Package-UPDATED-v9', sub: 'remediated_documents', slug: '91_pps_custodian_transport_food_application', org: 'Portland Public Schools (ME)', title: 'Custodial, Maintenance, Transportation & Food Service Employment Application' },
];

const PY_EXTRACT_FIELDS = `
import json, re, sys
from pypdf import PdfReader

r = PdfReader(sys.argv[1])
fields = r.get_fields() or {}
out = []
seen = set()
for raw_name, obj in fields.items():
    ft = str(obj.get('/FT') or '/Tx')
    tu = str(obj.get('/TU') or '').strip()
    opts = []
    if obj.get('/Opt'):
        for o in obj.get('/Opt'):
            opts.append(str(o[1] if isinstance(o, (list, tuple)) and len(o) > 1 else o))
    label = tu if len(tu) >= 3 else re.sub(r'[._\\[\\]\\-]+', ' ', str(raw_name)).strip()
    label = re.sub(r'\\s+', ' ', label)
    if label.count('(') > label.count(')'):
        label = label + ')'
    label = re.sub(r'^Check Box(\\d+)$', r'Check Box \\1', label)
    if not label or label.lower() in seen:
        continue
    seen.add(label.lower())
    out.append({
        'name': str(raw_name),
        'label': label[:120],
        'type': 'checkbox' if ft == '/Btn' else ('select' if ft == '/Ch' and opts else 'text'),
        'options': opts[:20],
    })
    if len(out) >= 48:
        break
print(json.dumps({'sourceKind': 'acroform', 'totalFields': len(fields), 'extracted': out}))
`;

function decodeBasicEntities(s) {
  return String(s == null ? '' : s)
    .replace(/&amp;/gi, '&')
    .replace(/&mdash;/gi, '—')
    .replace(/&ndash;/gi, '–')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&rsquo;/gi, '’')
    .replace(/&lsquo;/gi, '‘')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>');
}

function getAttr(tag, attrName) {
  const re = new RegExp(`\\b${attrName}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>"']+))`, 'i');
  const m = String(tag || '').match(re);
  return m ? decodeBasicEntities(m[1] ?? m[2] ?? m[3] ?? '').trim() : '';
}

function extractHtmlFormFields(html) {
  const mainM = String(html || '').match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
  let inner = mainM ? mainM[1] : String(html || '');
  inner = inner
    .replace(/<(?:script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<(?:section|div|nav|details)\b[^>]*(?:data-allo-(?:udl-bar|karaoke|v10-speech|review-chrome|low-vision-bar|v10-qa-workbench|sbs-jump)|id="allo-lv-bar"|class="[^"]*\b(?:allo-udl-bar|allo-karaoke|allo-lv-bar|skip-nav|allo-sbs-jump)\b[^"]*")[^>]*>[\s\S]*?<\/(?:section|div|nav|details)>/gi, '');

  const labelByFor = new Map();
  for (const m of inner.matchAll(/<label\b([^>]*)>([\s\S]*?)<\/label>/gi)) {
    const forId = getAttr(m[1], 'for');
    const txt = decodeBasicEntities(m[2].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()).replace(/:$/, '').trim();
    if (forId && txt) labelByFor.set(forId, txt);
  }

  const allControls = [];
  let currentLegend = '';
  const tokenRe = /<legend\b[^>]*>([\s\S]*?)<\/legend>|<input\b([^>]*)>|<textarea\b([^>]*)>[\s\S]*?<\/textarea>|<select\b([^>]*)>([\s\S]*?)<\/select>/gi;
  let m;
  let idx = 0;
  while ((m = tokenRe.exec(inner)) !== null) {
    if (m[1] !== undefined) {
      currentLegend = decodeBasicEntities(m[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());
      continue;
    }
    let tagKind = 'input';
    let attrs = '';
    let selectBody = '';
    if (m[2] !== undefined) { tagKind = 'input'; attrs = m[2]; }
    else if (m[3] !== undefined) { tagKind = 'textarea'; attrs = m[3]; }
    else if (m[4] !== undefined) { tagKind = 'select'; attrs = m[4]; selectBody = m[5] || ''; }

    const rawType = tagKind === 'input' ? (getAttr(attrs, 'type') || 'text').toLowerCase() : tagKind;
    if (['hidden', 'submit', 'reset', 'button', 'image'].includes(rawType)) continue;

    const id = getAttr(attrs, 'id');
    const name = getAttr(attrs, 'name') || id || `field_${idx + 1}`;
    const value = getAttr(attrs, 'value');
    const ariaLabel = getAttr(attrs, 'aria-label');
    const placeholder = getAttr(attrs, 'placeholder');
    let label = (id && labelByFor.get(id)) || ariaLabel || placeholder || name.replace(/[._-]+/g, ' ');
    label = label.replace(/\s+/g, ' ').trim();
    if (!label) continue;

    if (rawType === 'radio' && currentLegend && label.length <= 24) {
      label = `${currentLegend} — ${label}`;
    }

    const options = [];
    if (tagKind === 'select') {
      for (const om of selectBody.matchAll(/<option\b[^>]*>([\s\S]*?)<\/option>/gi)) {
        const ot = decodeBasicEntities(om[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());
        if (ot && !/^[-—\s]*select[-—\s]*$/i.test(ot)) options.push(ot);
      }
    }

    allControls.push({
      name: rawType === 'radio' && value ? `${name}_${value}` : name,
      label: label.slice(0, 140),
      type: rawType === 'checkbox' || rawType === 'radio' ? 'checkbox' : (tagKind === 'select' && options.length ? 'select' : (tagKind === 'textarea' ? 'textarea' : rawType)),
      options: options.slice(0, 20),
      section: currentLegend.slice(0, 90),
    });
    idx++;
  }

  const seen = new Set();
  const extracted = [];
  for (const c of allControls) {
    const key = `${c.name.toLowerCase()}::${c.label.toLowerCase()}`;
    if (seen.has(key)) continue;
    seen.add(key);
    extracted.push(c);
    if (extracted.length >= 48) break;
  }

  return {
    sourceKind: 'html-form',
    totalFields: allControls.length,
    extracted,
  };
}

function escHtml(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function guessInputType(label, explicitType) {
  if (explicitType && ['email', 'tel', 'date', 'number', 'url'].includes(explicitType)) return explicitType;
  const l = label.toLowerCase();
  if (/email|e-mail/.test(l)) return 'email';
  if (/phone|tel|fax|cell/.test(l)) return 'tel';
  if (/\bdate\b|dob|birth/.test(l)) return 'date';
  return 'text';
}

function buildWebFormHtml(spec, fieldData) {
  const list = fieldData.extracted || [];
  const groups = [];
  const hasNamedSections = list.some((f) => f.section);
  if (hasNamedSections) {
    for (const f of list) {
      const secTitle = f.section || 'Additional Form Fields';
      const last = groups[groups.length - 1];
      if (last && last.legend === secTitle && last.fields.length < 12) {
        last.fields.push(f);
      } else {
        groups.push({ legend: secTitle, fields: [f] });
      }
    }
  } else {
    const chunkSize = 10;
    for (let i = 0; i < list.length; i += chunkSize) {
      const slice = list.slice(i, i + chunkSize);
      groups.push({
        legend: `Section ${groups.length + 1} (${slice.length} fields extracted from source AcroForm)`,
        fields: slice,
      });
    }
  }

  const fieldsetsHtml = groups.map((grp, gIdx) => {
    const controls = grp.fields.map((f, fIdx) => {
      const id = `fld_${gIdx}_${fIdx}`;
      if (f.type === 'checkbox') {
        return `<label class="chk" for="${id}"><input id="${id}" name="${escHtml(f.name)}" type="checkbox"><span>${escHtml(f.label)}</span></label>`;
      }
      if (f.type === 'select' && f.options.length) {
        const optsHtml = ['<option value="">— Select —</option>']
          .concat(f.options.map((o) => `<option value="${escHtml(o)}">${escHtml(o)}</option>`)).join('');
        return `<label for="${id}">${escHtml(f.label)}<select id="${id}" name="${escHtml(f.name)}">${optsHtml}</select></label>`;
      }
      const t = guessInputType(f.label, f.type);
      const isLong = f.type === 'textarea' || /reason|explain|describe|comment|note|detail|address/i.test(f.label);
      if (isLong) {
        return `<label for="${id}">${escHtml(f.label)}<textarea id="${id}" name="${escHtml(f.name)}" rows="2"></textarea></label>`;
      }
      return `<label for="${id}">${escHtml(f.label)}<input id="${id}" name="${escHtml(f.name)}" type="${t}"></label>`;
    }).join('\n      ');
    const legendLabel = hasNamedSections ? `${grp.legend} (${grp.fields.length} fields)` : grp.legend;
    return `<fieldset><legend>${escHtml(legendLabel)}</legend><div class="grid">${controls}</div></fieldset>`;
  }).join('\n');

  const sourceSummary = fieldData.sourceKind === 'html-form'
    ? `${list.length} accessible controls digitized from ${fieldData.totalFields} flat print PDF form field(s)`
    : `${list.length} accessible controls derived from ${fieldData.totalFields} source PDF AcroForm widget(s)`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<meta name="referrer" content="no-referrer">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'none'; base-uri 'none'; form-action 'none'; object-src 'none'">
<title>${escHtml(spec.title)} — Accessible HTML5 Fillable Web-Form Twin</title>
<style>
  *,*::before,*::after{box-sizing:border-box}
  body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;color:#0f172a;background:#f1f5f9;margin:0;padding:18px;line-height:1.5}
  .skip-link{position:absolute;left:-9999px;background:#0b2545;color:#fff;padding:10px 14px;font-weight:700;text-decoration:none}
  .skip-link:focus{position:fixed;left:12px;top:12px;z-index:1000;outline:3px solid #ffd166}
  main{max-width:920px;margin:0 auto;background:#fff;border:1px solid #cbd5e1;border-radius:12px;padding:24px 28px}
  h1{color:#0b2545;margin:0 0 6px;font-size:1.45rem}
  .sub{margin:0 0 14px;font-size:.9rem;color:#334155}
  .note{background:#f0fdfa;border:1px solid #0d9488;border-inline-start:5px solid #0d6e6e;border-radius:8px;padding:10px 14px;margin:0 0 16px;font-size:.88rem;color:#134e4a}
  fieldset{border:1px solid #94a3b8;border-radius:8px;padding:14px 18px;margin:14px 0}
  legend{font-weight:700;color:#0b2545;padding:0 6px}
  .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:12px}
  label{display:flex;flex-direction:column;gap:4px;font-size:.88rem;font-weight:600;color:#1e293b}
  label.chk{flex-direction:row;align-items:flex-start;gap:8px;font-weight:400;padding-top:4px}
  label.chk input{margin-top:3px;width:16px;height:16px;flex:0 0 auto}
  input[type="text"],input[type="email"],input[type="tel"],input[type="date"],input[type="number"],input[type="url"],select,textarea{padding:7px 9px;border:1px solid #64748b;border-radius:6px;font:inherit;font-weight:400;background:#fff;color:#0f172a}
  input:focus-visible,select:focus-visible,textarea:focus-visible,button:focus-visible,a:focus-visible{outline:3px solid #f59e0b;outline-offset:2px}
  .actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px}
  .btn{appearance:none;border:1px solid #0b2545;background:#0b2545;color:#fff;padding:8px 15px;border-radius:6px;font-weight:700;font-size:.88rem;cursor:pointer;text-decoration:none;display:inline-block}
  .btn.sec{background:#fff;color:#0b2545}
  .status{font-size:.86rem;font-weight:600;color:#0d6e6e;margin-top:8px}
  @media print{body{background:#fff;padding:0}main{border:0;padding:0}.no-print{display:none!important}}
</style>
</head>
<body>
<nav aria-label="Skip link"><a class="skip-link" href="#main-content">Skip to accessible web form</a></nav>
<main id="main-content">
  <h1>${escHtml(spec.title)}</h1>
  <p class="sub">${escHtml(spec.org)} · Accessible HTML5 Fillable Web-Form Twin (${escHtml(sourceSummary)})</p>
  <div class="note" role="note"><strong>100% Local &amp; Private Form Prototype (Zero Data Egress):</strong> Nothing typed here leaves your device (<code>connect-src 'none'</code>). Complete fields via keyboard, screen reader, or mobile touch, then click <strong>Print / Save Completed Copy</strong> or <strong>Export Filled JSON</strong>. Advisory draft — confirm final submission requirements with ${escHtml(spec.org)}.</div>
  <form id="allo-webform-twin" aria-label="${escHtml(spec.title)}" novalidate>
    ${fieldsetsHtml}
    <div class="actions no-print">
      <button type="button" class="btn" id="btn-print">Print / Save Completed Copy</button>
      <button type="button" class="btn sec" id="btn-export-json">Export Filled Data (.json)</button>
      <button type="reset" class="btn sec">Clear Form</button>
      <a class="btn sec" href="03_ACCESSIBLE_WEB_VERSION.html">Back to Accessible Document</a>
      <a class="btn sec" href="04_HUMAN_REVIEW_COPY_UNSIGNED.html">Human Review Workbench</a>
    </div>
    <p id="form-status" class="status" role="status" aria-live="polite"></p>
  </form>
</main>
<script>(function(){
  try{
    var form=document.getElementById('allo-webform-twin'), st=document.getElementById('form-status');
    document.getElementById('btn-print').addEventListener('click',function(){ window.print(); });
    document.getElementById('btn-export-json').addEventListener('click',function(){
      var data={};
      [].slice.call(form.elements).forEach(function(el){
        if(!el.name)return;
        data[el.name]=el.type==='checkbox'?!!el.checked:String(el.value||'');
      });
      var blob=new Blob([JSON.stringify({schema:'alloflow.webform_twin_draft.v1',exportedAt:new Date().toISOString(),fields:data},null,2)+'\\n'],{type:'application/json;charset=utf-8'});
      var url=URL.createObjectURL(blob);
      var a=document.createElement('a');a.href=url;a.download='${escHtml(spec.slug)}_filled.json';
      document.body.appendChild(a);a.click();document.body.removeChild(a);
      setTimeout(function(){URL.revokeObjectURL(url);},2500);
      st.textContent='Saved local draft JSON (nothing transmitted over any network).';
    });
  }catch(_){}
})();</script>
</body>
</html>
`;
}

function updateShaLines(scDir, relPaths) {
  const sumsPath = path.join(scDir, 'SHA256SUMS.txt');
  if (!fs.existsSync(sumsPath)) return;
  const map = new Map();
  for (const rel of relPaths) {
    const abs = path.join(scDir, rel);
    if (fs.existsSync(abs)) {
      map.set(rel, crypto.createHash('sha256').update(fs.readFileSync(abs)).digest('hex'));
    }
  }
  const seen = new Set();
  const lines = fs.readFileSync(sumsPath, 'utf8').split(/\r?\n/).filter(Boolean).map((line) => {
    for (const [rel, h] of map.entries()) {
      if (line.endsWith('  ' + rel)) { seen.add(rel); return `${h}  ${rel}`; }
    }
    return line;
  });
  for (const [rel, h] of map.entries()) {
    if (!seen.has(rel)) lines.push(`${h}  ${rel}`);
  }
  fs.writeFileSync(sumsPath, lines.join('\n') + '\n', 'utf8');
}

function parseCliArgs(argv) {
  const out = { only: null, skipSha: false };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--only' && argv[i + 1]) {
      out.only = argv[++i];
    } else if (argv[i] === '--skip-sha') {
      out.skipSha = true;
    }
  }
  return out;
}

function main() {
  const args = parseCliArgs(process.argv.slice(2));
  const byShowcase = new Map();
  let builtCount = 0;

  for (const spec of TARGET_FORMS) {
    if (args.only && spec.sc !== args.only) continue;
    const scDir = path.join(DESKTOP, spec.sc);
    const docDir = path.join(scDir, spec.sub, spec.slug);
    if (!fs.existsSync(docDir)) continue;
    const origPdf = fs.readdirSync(docDir).find((f) => /^0[01]_ORIGINAL.*\.pdf$/i.test(f));

    let fieldData = null;
    if (origPdf) {
      try {
        const raw = execFileSync('py', ['-3', '-c', PY_EXTRACT_FIELDS, path.join(docDir, origPdf)], {
          encoding: 'utf8',
          maxBuffer: 8 * 1024 * 1024,
          stdio: ['ignore', 'pipe', 'ignore'],
        });
        const parsed = JSON.parse(raw);
        if (parsed.extracted && parsed.extracted.length >= 3) {
          fieldData = parsed;
        }
      } catch (_) {}
    }

    const webPath = path.join(docDir, '03_ACCESSIBLE_WEB_VERSION.html');
    if ((!fieldData || !fieldData.extracted || fieldData.extracted.length < 3) && fs.existsSync(webPath)) {
      const parsedHtml = extractHtmlFormFields(fs.readFileSync(webPath, 'utf8'));
      if (parsedHtml.extracted && parsedHtml.extracted.length >= 3) {
        fieldData = parsedHtml;
      }
    }

    if (!fieldData || !fieldData.extracted || fieldData.extracted.length < 3) continue;

    const twinPath = path.join(docDir, '03b_FILLABLE_WEB_FORM.html');
    fs.writeFileSync(twinPath, buildWebFormHtml(spec, fieldData), 'utf8');

    const touched = [`${spec.sub}/${spec.slug}/03b_FILLABLE_WEB_FORM.html`];
    if (fs.existsSync(webPath)) {
      let webHtml = fs.readFileSync(webPath, 'utf8');
      if (!webHtml.includes('03b_FILLABLE_WEB_FORM.html')) {
        const banner = `<p data-allo-webform-link="1" style="margin:12px 0"><a href="03b_FILLABLE_WEB_FORM.html" style="display:inline-block;padding:8px 14px;border-radius:6px;background:#0d6e6e;color:#fff;font-weight:700;text-decoration:none">Open Accessible HTML5 Fillable Web-Form Twin (${fieldData.extracted.length} WCAG 2.2 AA fields)</a></p>`;
        webHtml = webHtml.replace(/(<h1\b[^>]*>[\s\S]*?<\/h1>)/i, `$1\n${banner}`);
        fs.writeFileSync(webPath, webHtml, 'utf8');
        touched.push(`${spec.sub}/${spec.slug}/03_ACCESSIBLE_WEB_VERSION.html`);
      }
    }

    if (!byShowcase.has(spec.sc)) byShowcase.set(spec.sc, { items: [], touched: [], org: spec.org });
    byShowcase.get(spec.sc).items.push({
      ...spec,
      sourceKind: fieldData.sourceKind || 'acroform',
      fieldCount: fieldData.extracted.length,
      totalPdfFields: fieldData.totalFields,
    });
    byShowcase.get(spec.sc).touched.push(...touched);
    builtCount++;
    console.log(`[WEBFORM TWIN:${fieldData.sourceKind || 'acroform'}] ${spec.sc}/${spec.slug}: ${fieldData.extracted.length}/${fieldData.totalFields} fields`);
  }

  for (const [sc, info] of byShowcase.entries()) {
    const scDir = path.join(DESKTOP, sc);
    const hubPath = path.join(scDir, 'tools', 'FILLABLE_WEB_FORMS_HUB.html');
    const acroCount = info.items.filter((it) => it.sourceKind === 'acroform').length;
    const flatCount = info.items.length - acroCount;
    const summaryLine = flatCount > 0
      ? `${info.items.length} mobile-friendly, screen-reader-native zero-egress HTML5 form twins (${acroCount} converted from PDF AcroForms, ${flatCount} digitized from flat print PDF forms).`
      : `${info.items.length} mobile-friendly, screen-reader-native zero-egress HTML5 form twins converted directly from PDF AcroForms.`;
    const rows = info.items.map((it) => {
      const ctrlText = it.sourceKind === 'html-form'
        ? `${it.fieldCount} HTML5 controls (${it.totalPdfFields} digitized print-form fields)`
        : `${it.fieldCount} HTML5 controls (${it.totalPdfFields} PDF AcroForm widgets)`;
      return `<tr><td><strong>${escHtml(it.title)}</strong><br><code>${escHtml(it.slug)}</code></td><td>${escHtml(ctrlText)}</td><td><a class="btn" href="../${escHtml(it.sub)}/${escHtml(it.slug)}/03b_FILLABLE_WEB_FORM.html">Open Fillable Web Form</a> <a class="btn sec" href="../${escHtml(it.sub)}/${escHtml(it.slug)}/04_HUMAN_REVIEW_COPY_UNSIGNED.html">Review Workbench</a></td></tr>`;
    }).join('\n');
    const hubHtml = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex, nofollow"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; object-src 'none'"><title>Accessible HTML5 Fillable Web-Form Twins — ${escHtml(info.org || sc)}</title><style>*,*::before,*::after{box-sizing:border-box}body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#0f172a;background:#f8fafc;margin:0;padding:18px;line-height:1.5}.skip-link{position:absolute;left:-9999px;background:#0b2545;color:#fff;padding:10px 14px;font-weight:700;text-decoration:none}.skip-link:focus{position:fixed;left:12px;top:12px;z-index:1000;outline:3px solid #ffd166}a:focus-visible{outline:3px solid #f59e0b;outline-offset:2px}.wrap{max-width:1020px;margin:0 auto;background:#fff;border:1px solid #cbd5e1;border-radius:12px;padding:24px 28px}header{background:#0b2545;color:#fff;margin:-24px -28px 20px;padding:20px 28px;border-radius:12px 12px 0 0;border-bottom:4px solid #f4c44e}header a{color:#fde68a;font-weight:600}table{width:100%;border-collapse:collapse;font-size:.88rem}th,td{border:1px solid #cbd5e1;padding:8px 10px;text-align:left;vertical-align:top}thead th{background:#0b2545;color:#fff}tbody tr:nth-child(even){background:#f8fafc}code{background:#e2e8f0;color:#0b2545;padding:1px 5px;border-radius:4px;font-size:.82em}.btn{display:inline-block;padding:6px 12px;border-radius:6px;background:#0b2545;color:#fff;text-decoration:none;font-size:.84rem;font-weight:600;margin:2px 4px 2px 0}.btn.sec{background:#fff;color:#0b2545;border:1px solid #0b2545}footer{margin-top:20px;padding-top:12px;border-top:1px solid #cbd5e1;font-size:.82rem;color:#334155}</style></head><body><nav aria-label="Skip link"><a class="skip-link" href="#main-content">Skip to fillable web forms</a></nav><div class="wrap"><header><h1>Accessible HTML5 Fillable Web-Form Twins</h1><p>${escHtml(summaryLine)} <a href="../index.html">Back to Hub</a></p></header><main id="main-content"><table><thead><tr><th scope="col">Form</th><th scope="col">Controls</th><th scope="col">Actions</th></tr></thead><tbody>${rows}</tbody></table></main><footer>AlloFlow Open-Source Accessibility Suite (GNU AGPL-3.0) · 100% local zero-egress HTML5 form prototypes; advisory drafts requiring institutional confirmation before official submission.</footer></div></body></html>\n`;
    fs.writeFileSync(hubPath, hubHtml, 'utf8');
    info.touched.push('tools/FILLABLE_WEB_FORMS_HUB.html');
    if (!args.skipSha) {
      updateShaLines(scDir, info.touched);
    }
  }
  console.log(`TOTAL HTML5 WEB-FORM TWINS BUILT: ${builtCount} across ${byShowcase.size} flagships`);
}

if (require.main === module) {
  main();
}

module.exports = {
  TARGET_FORMS,
  extractHtmlFormFields,
  buildWebFormHtml,
};
