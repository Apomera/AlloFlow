'use strict';

/**
 * AlloFlow Showcase v10 — Interactive Human QA Sign-Off & SHA-256 Attestation Workbench.
 *
 * Enhances 04_HUMAN_REVIEW_COPY_UNSIGNED.html with a zero-server, zero-egress 6-point
 * Human Verification Checklist + Reviewer Attribution + localStorage persistence +
 * SHA-256 tamper-evident JSON Attestation Export (`qa_signoff_<slug>.json`).
 *
 * Also provides `injectHubQaRollupWidget(indexHtml)` so showcase hubs can load exported
 * reviewer JSONs locally to view live `% Human Verified` progress and prepare a 1-click
 * IT Publish Bundle via `dev-tools/publish_verified_showcase_docs.cjs`.
 *
 * Security Invariants:
 * - Zero raw innerHTML sinks; zero inline on*= event handlers.
 * - Zero network egress (connect-src 'none' preserved).
 * - Advisory attestation helper: clearly marks unsigned drafts until a real human signs.
 */

const fs = require('node:fs');
const path = require('node:path');

const QA_WORKBENCH_CSS = `
#allo-v10-qa-panel{margin:14px auto;max-width:1180px;background:#ffffff;border:2px solid #0b2545;border-radius:10px;padding:14px 18px;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#0f172a;box-shadow:0 2px 10px rgba(11,37,69,.08)}
#allo-v10-qa-panel summary{cursor:pointer;font-weight:700;font-size:.98rem;color:#0b2545;display:flex;flex-wrap:wrap;align-items:center;gap:10px;list-style:none}
#allo-v10-qa-panel summary::-webkit-details-marker{display:none}
#allo-v10-qa-panel .qa-badge{display:inline-block;padding:2px 9px;border-radius:999px;font-size:.76rem;font-weight:700;background:#fef3c7;color:#92400e;border:1px solid #f59e0b}
#allo-v10-qa-panel .qa-badge.approved{background:#dcfce7;color:#166534;border-color:#16a34a}
#allo-v10-qa-panel .qa-badge.needs{background:#fee2e2;color:#991b1b;border-color:#dc2626}
#allo-v10-qa-panel .qa-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px;margin:12px 0}
#allo-v10-qa-panel .qa-check{display:flex;align-items:flex-start;gap:8px;padding:8px 10px;border:1px solid #cbd5e1;border-radius:7px;background:#f8fafc;font-size:.86rem}
#allo-v10-qa-panel .qa-check input{margin-top:3px;width:16px;height:16px;flex:0 0 auto}
#allo-v10-qa-panel .qa-fields{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px;margin:10px 0}
#allo-v10-qa-panel label.qa-field{display:flex;flex-direction:column;gap:4px;font-size:.82rem;font-weight:600;color:#1e293b}
#allo-v10-qa-panel input[type="text"],#allo-v10-qa-panel select,#allo-v10-qa-panel textarea{padding:7px 9px;border:1px solid #94a3b8;border-radius:6px;font:inherit;font-weight:400;background:#fff;color:#0f172a}
#allo-v10-qa-panel .qa-actions{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:10px}
#allo-v10-qa-panel button{appearance:none;border:1px solid #0b2545;background:#0b2545;color:#fff;padding:7px 14px;border-radius:6px;font-weight:600;font-size:.86rem;cursor:pointer}
#allo-v10-qa-panel button.secondary{background:#fff;color:#0b2545}
#allo-v10-qa-panel button:focus-visible,#allo-v10-qa-panel summary:focus-visible{outline:3px solid #f59e0b;outline-offset:2px}
#allo-v10-qa-panel .qa-live{font-size:.82rem;color:#334155}
@media print{#allo-v10-qa-panel{display:none!important}}
`;

function buildQaWorkbenchHtml(slug, title) {
  const safeSlug = String(slug || 'document').replace(/[^a-zA-Z0-9._-]/g, '_');
  const safeTitle = String(title || slug || 'Document').replace(/[<>&"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]));
  return `<details id="allo-v10-qa-panel" data-allo-v10-qa-workbench="1" data-allo-review-chrome="1" data-doc-slug="${safeSlug}" data-doc-title="${safeTitle}">
  <summary>
    <span>Human QA Sign-Off &amp; SHA-256 Attestation Workbench</span>
    <span class="qa-badge" data-qa-badge="1">UNSIGNED DRAFT (0/6 verified)</span>
    <span style="font-size:.8rem;font-weight:400;color:#475569;margin-inline-start:auto">Click to open 6-point checklist &amp; export IT-ready sign-off JSON</span>
  </summary>
  <div class="qa-body">
    <p style="margin:10px 0 8px;font-size:.85rem;color:#334155">Complete this checklist after comparing the accessible draft against the original document. Progress auto-saves locally in this browser (zero network upload). Exporting a signed JSON creates a tamper-evident SHA-256 attestation for your IT / CMS publish queue.</p>
    <div class="qa-grid" role="group" aria-label="6-point human accessibility verification checklist">
      <label class="qa-check"><input type="checkbox" data-qa-item="readingOrder"><span><strong>1. Reading Order &amp; Lang:</strong> Logical top-to-bottom flow; no scrambled columns, leftover page numbers, or wrong language tags.</span></label>
      <label class="qa-check"><input type="checkbox" data-qa-item="headings"><span><strong>2. Headings &amp; Landmarks:</strong> Clear H1–H6 outline matching source sections; skip link and <code>&lt;main&gt;</code> work via keyboard.</span></label>
      <label class="qa-check"><input type="checkbox" data-qa-item="tables"><span><strong>3. Tables &amp; Numbers:</strong> Every figure, date, contact number, and table header/cell matches the original source accurately.</span></label>
      <label class="qa-check"><input type="checkbox" data-qa-item="altText"><span><strong>4. Alt Text &amp; Graphics:</strong> Informative images have concise accurate alt text; repeated logos/seals marked decorative (<code>alt=""</code>).</span></label>
      <label class="qa-check"><input type="checkbox" data-qa-item="linksForms"><span><strong>5. Links &amp; Forms:</strong> Descriptive link labels, working keyboard focus, and clear accessible form labels/instructions (if applicable).</span></label>
      <label class="qa-check"><input type="checkbox" data-qa-item="translation"><span><strong>6. Tone / Translation Register:</strong> Plain, faithful meaning (and native-speaker register verified if multilingual, or N/A for English-only).</span></label>
    </div>
    <div class="qa-fields">
      <label class="qa-field">Reviewer Name<input type="text" data-qa-field="reviewerName" placeholder="e.g., Jordan Lee"></label>
      <label class="qa-field">Reviewer Role<select data-qa-field="reviewerRole"><option value="staff">Content / District Staff</option><option value="at_specialist">Assistive Technology / Blind Reviewer</option><option value="braille">Braille Transcriber</option><option value="bilingual_liaison">Bilingual / Community Liaison</option><option value="faculty">Faculty / Subject Matter Expert</option></select></label>
      <label class="qa-field">Assistive Tech Tested<input type="text" data-qa-field="assistiveTech" placeholder="e.g., NVDA 2026 + Chrome / VoiceOver"></label>
      <label class="qa-field">Sign-Off Decision<select data-qa-field="decision"><option value="IN_REVIEW">In Review (Not Ready)</option><option value="APPROVED_FOR_PUBLISH">Approved for CMS Publish</option><option value="NEEDS_EDIT">Needs Content/A11y Edit</option></select></label>
    </div>
    <label class="qa-field" style="margin-bottom:8px">Reviewer Notes / Required Edits<textarea rows="2" data-qa-field="notes" placeholder="Log any specific fixes made, table notes, or caveats for IT publishing..."></textarea></label>
    <div class="qa-actions">
      <button type="button" data-qa-action="export">Export Signed QA Attestation (.json)</button>
      <button type="button" class="secondary" data-qa-action="reset">Reset Local Form</button>
      <span class="qa-live" role="status" aria-live="polite" data-qa-live="1"></span>
    </div>
  </div>
</details>`;
}

const QA_WORKBENCH_JS = `<script data-allo-v10-qa-workbench-js="1">(function(){
try{
  var panel=document.getElementById('allo-v10-qa-panel');
  if(!panel)return;
  var slug=panel.getAttribute('data-doc-slug')||'document';
  var title=panel.getAttribute('data-doc-title')||slug;
  var storeKey='alloflow_v10_qa::'+slug;
  var badge=panel.querySelector('[data-qa-badge="1"]');
  var live=panel.querySelector('[data-qa-live="1"]');
  var checks=[].slice.call(panel.querySelectorAll('input[data-qa-item]'));
  var fields=[].slice.call(panel.querySelectorAll('[data-qa-field]'));

  function fnvFallback(str){
    var h1=0x811c9dc5,h2=0x9e3779b9;
    for(var i=0;i<str.length;i++){var c=str.charCodeAt(i);h1^=c;h1=Math.imul(h1,0x01000193);h2^=c;h2=Math.imul(h2,0x85ebca6b);}
    return 'fnv64-'+(h1>>>0).toString(16).padStart(8,'0')+(h2>>>0).toString(16).padStart(8,'0');
  }
  function digestText(str){
    if(window.crypto&&window.crypto.subtle&&typeof TextEncoder!=='undefined'){
      return window.crypto.subtle.digest('SHA-256',new TextEncoder().encode(str)).then(function(buf){
        return [].slice.call(new Uint8Array(buf)).map(function(b){return b.toString(16).padStart(2,'0');}).join('');
      }).catch(function(){return fnvFallback(str);});
    }
    return Promise.resolve(fnvFallback(str));
  }
  function readState(){
    var st={checklist:{}};
    checks.forEach(function(c){st.checklist[c.getAttribute('data-qa-item')]=!!c.checked;});
    fields.forEach(function(f){st[f.getAttribute('data-qa-field')]=String(f.value||'').trim();});
    return st;
  }
  function updateBadge(st){
    var done=checks.filter(function(c){return c.checked;}).length;
    badge.classList.remove('approved','needs');
    if(st.decision==='APPROVED_FOR_PUBLISH'&&done===checks.length&&st.reviewerName){
      badge.classList.add('approved');
      badge.textContent='HUMAN VERIFIED ('+done+'/'+checks.length+') · '+st.reviewerName;
    }else if(st.decision==='NEEDS_EDIT'){
      badge.classList.add('needs');
      badge.textContent='NEEDS EDIT ('+done+'/'+checks.length+')';
    }else{
      badge.textContent='UNSIGNED DRAFT ('+done+'/'+checks.length+' checked)';
    }
  }
  function save(){
    var st=readState();
    updateBadge(st);
    try{localStorage.setItem(storeKey,JSON.stringify(st));}catch(_){}
  }
  try{
    var saved=JSON.parse(localStorage.getItem(storeKey)||'null');
    if(saved&&typeof saved==='object'){
      checks.forEach(function(c){var k=c.getAttribute('data-qa-item');if(saved.checklist&&saved.checklist[k])c.checked=true;});
      fields.forEach(function(f){var k=f.getAttribute('data-qa-field');if(typeof saved[k]==='string')f.value=saved[k];});
    }
  }catch(_){}
  updateBadge(readState());

  checks.forEach(function(c){c.addEventListener('change',save);});
  fields.forEach(function(f){f.addEventListener('input',save);f.addEventListener('change',save);});

  var expBtn=panel.querySelector('[data-qa-action="export"]');
  var rstBtn=panel.querySelector('[data-qa-action="reset"]');
  if(rstBtn)rstBtn.addEventListener('click',function(){
    checks.forEach(function(c){c.checked=false;});
    fields.forEach(function(f){f.value=f.tagName==='SELECT'?(f.options[0]?f.options[0].value:''):'';});
    try{localStorage.removeItem(storeKey);}catch(_){}
    updateBadge(readState());
    if(live)live.textContent='Local checklist cleared.';
  });
  if(expBtn)expBtn.addEventListener('click',function(){
    var st=readState();
    var done=checks.filter(function(c){return c.checked;}).length;
    if(st.decision==='APPROVED_FOR_PUBLISH'&&(done<checks.length||!st.reviewerName)){
      if(live)live.textContent='To mark APPROVED_FOR_PUBLISH, check all 6 verification boxes and enter your Reviewer Name.';
      return;
    }
    var mainEl=document.querySelector('main')||document.body;
    var prose=(mainEl.textContent||'').replace(/\\s+/g,' ').trim();
    digestText(slug+'|'+prose).then(function(hash){
      var payload={
        schema:'alloflow.human_qa_attestation.v1',
        slug:slug,
        title:title,
        reviewedAt:new Date().toISOString(),
        reviewerName:st.reviewerName,
        reviewerRole:st.reviewerRole,
        assistiveTech:st.assistiveTech,
        decision:st.decision,
        checkedCount:done,
        totalChecks:checks.length,
        checklist:st.checklist,
        notes:st.notes,
        documentContentDigest:hash,
        pagePath:window.location.pathname||'',
        note:'Human verification attestation generated locally by AlloFlow Showcase v10 Workbench.'
      };
      var blob=new Blob([JSON.stringify(payload,null,2)+'\\n'],{type:'application/json;charset=utf-8'});
      var url=URL.createObjectURL(blob);
      var a=document.createElement('a');
      a.href=url;a.download='qa_signoff_'+slug+'.json';
      document.body.appendChild(a);a.click();document.body.removeChild(a);
      setTimeout(function(){URL.revokeObjectURL(url);},2500);
      if(live)live.textContent='Exported qa_signoff_'+slug+'.json ('+st.decision+', digest '+hash.slice(0,12)+'...).';
    });
  });
}catch(_){}
})();</script>`;

function upgradeHumanQaWorkbench(docDir, opts = {}) {
  const files = fs.readdirSync(docDir);
  const wbFile = files.find((f) => /^04_(?:HUMAN|INTERACTIVE)_REVIEW.*\.html$/i.test(f));
  if (!wbFile) return { skipped: true };

  const wbPath = path.join(docDir, wbFile);
  const orig = fs.readFileSync(wbPath, 'utf8');
  if (orig.includes('data-allo-v10-qa-workbench="1"') && !opts.force) {
    return { wbFile, changed: false };
  }

  let html = orig
    .replace(/<style\b[^>]*data-allo-v10-qa-workbench-css="1"[^>]*>[\s\S]*?<\/style>\s*/gi, '')
    .replace(/<details\b[^>]*data-allo-v10-qa-workbench="1"[^>]*>[\s\S]*?<\/details>\s*/gi, '')
    .replace(/<script\b[^>]*data-allo-v10-qa-workbench-js="1"[^>]*>[\s\S]*?<\/script>\s*/gi, '');

  const slug = path.basename(docDir);
  const h1 = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i);
  const title = h1 ? h1[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim() : slug;

  const styleTag = `<style data-allo-v10-qa-workbench-css="1">${QA_WORKBENCH_CSS}</style>`;
  if (/<\/head>/i.test(html)) html = html.replace(/<\/head>/i, () => `${styleTag}\n</head>`);
  else html = `${styleTag}\n${html}`;

  const panelHtml = buildQaWorkbenchHtml(slug, title);
  if (/<body\b[^>]*>/i.test(html)) {
    html = html.replace(/<body\b[^>]*>/i, (m) => `${m}\n${panelHtml}`);
  } else {
    html = `${panelHtml}\n${html}`;
  }

  if (/<\/body>/i.test(html)) html = html.replace(/<\/body>/i, () => `${QA_WORKBENCH_JS}\n</body>`);
  else html = `${html}\n${QA_WORKBENCH_JS}`;

  const changed = html !== orig;
  if (changed && !opts.dryRun) {
    fs.writeFileSync(wbPath, html, 'utf8');
  }
  return { wbFile, changed };
}

const HUB_QA_ROLLUP_HTML = `<section id="allo-v10-hub-qa-rollup" data-allo-v10-hub-qa="1" style="margin:18px 0;padding:14px 18px;border:1px solid #cbd5e1;border-inline-start:5px solid #0d6e6e;border-radius:10px;background:#f0fdfa;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif">
  <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px">
    <div>
      <strong style="color:#0b2545;font-size:.98rem">Human QA Sign-Off Tracker &amp; 1-Click IT Publish Bridge</strong>
      <div data-qa-rollup-summary="1" style="font-size:.84rem;color:#334155;margin-top:2px">Load exported <code>qa_signoff_*.json</code> files from reviewers to track live human verification progress locally (zero server upload).</div>
    </div>
    <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center">
      <label style="display:inline-block;padding:6px 12px;border-radius:6px;background:#0b2545;color:#fff;font-size:.84rem;font-weight:600;cursor:pointer">Load Sign-Off JSONs<input type="file" data-qa-rollup-input="1" accept=".json,application/json" multiple style="position:absolute;width:1px;height:1px;opacity:0"></label>
      <a href="tools/HUMAN_ACTION_QUEUE.html" style="display:inline-block;padding:6px 12px;border-radius:6px;background:#fff;color:#0b2545;border:1px solid #0b2545;text-decoration:none;font-size:.84rem;font-weight:600">Action Queue</a>
      <a href="tools/NATIVE_HTML_CMS_DROPIN_PACK/index.html" style="display:inline-block;padding:6px 12px;border-radius:6px;background:#fff;color:#0b2545;border:1px solid #0b2545;text-decoration:none;font-size:.84rem;font-weight:600">1-Click CMS Pack</a>
      <a href="tools/XRAY_BEFORE_AFTER.html" style="display:inline-block;padding:6px 12px;border-radius:6px;background:#fff;color:#0b2545;border:1px solid #0b2545;text-decoration:none;font-size:.84rem;font-weight:600">Visual X-Ray</a>
      <a href="tools/TITLE_II_EVIDENCE_BINDER.html" style="display:inline-block;padding:6px 12px;border-radius:6px;background:#fff;color:#0b2545;border:1px solid #0b2545;text-decoration:none;font-size:.84rem;font-weight:600">Evidence Binder</a>
    </div>
  </div>
</section>`;

const HUB_QA_ROLLUP_JS = `<script data-allo-v10-hub-qa-js="1">(function(){
try{
  var box=document.getElementById('allo-v10-hub-qa-rollup');
  if(!box)return;
  var inp=box.querySelector('[data-qa-rollup-input="1"]');
  var sum=box.querySelector('[data-qa-rollup-summary="1"]');
  if(!inp||!sum)return;
  var seen={};
  function render(){
    var items=Object.keys(seen).map(function(k){return seen[k];});
    var approved=items.filter(function(x){return x.decision==='APPROVED_FOR_PUBLISH';}).length;
    var needs=items.filter(function(x){return x.decision==='NEEDS_EDIT';}).length;
    var totalRows=document.querySelectorAll('tbody tr').length||items.length;
    var pct=totalRows?Math.round((approved/totalRows)*100):0;
    sum.textContent='Loaded '+items.length+' reviewer sign-off file(s): '+approved+' Approved for CMS Publish ('+pct+'% of '+totalRows+' catalog rows), '+needs+' Needs Edit. Run publish_verified_showcase_docs.cjs with these JSONs to emit your 1-click IT publish bundle.';
  }
  inp.addEventListener('change',function(){
    var files=[].slice.call(inp.files||[]);
    if(!files.length)return;
    Promise.all(files.map(function(f){return f.text().then(function(t){return JSON.parse(t);}).catch(function(){return null;});})).then(function(list){
      list.forEach(function(item){
        if(item&&item.schema==='alloflow.human_qa_attestation.v1'&&item.slug){seen[item.slug]=item;}
      });
      render();
    });
  });
}catch(_){}
})();</script>`;

function injectHubQaRollupWidget(html, { hasXray = true, hasCmsPack = true, hasBinder = true, hasQueue = true } = {}) {
  let out = String(html || '');
  // Never inject interactive JS if page enforces strict script-src 'none'
  if (/http-equiv\s*=\s*["']Content-Security-Policy["'][^>]*script-src\s+'none'/i.test(out)) {
    return out;
  }
  out = out
    .replace(/<section\b[^>]*data-allo-v10-hub-qa="1"[^>]*>[\s\S]*?<\/section>\s*/gi, '')
    .replace(/<script\b[^>]*data-allo-v10-hub-qa-js="1"[^>]*>[\s\S]*?<\/script>\s*/gi, '');

  let widget = HUB_QA_ROLLUP_HTML;
  if (!hasXray) widget = widget.replace(/<a href="tools\/XRAY_BEFORE_AFTER\.html"[\s\S]*?<\/a>/, '');
  if (!hasCmsPack) widget = widget.replace(/<a href="tools\/NATIVE_HTML_CMS_DROPIN_PACK\/index\.html"[\s\S]*?<\/a>/, '');
  if (!hasBinder) widget = widget.replace(/<a href="tools\/TITLE_II_EVIDENCE_BINDER\.html"[\s\S]*?<\/a>/, '');
  if (!hasQueue) widget = widget.replace(/<a href="tools\/HUMAN_ACTION_QUEUE\.html"[\s\S]*?<\/a>/, '');

  const mainMatch = out.match(/<main\b[^>]*>/i);
  if (mainMatch) {
    const pos = mainMatch.index + mainMatch[0].length;
    out = out.slice(0, pos) + '\n' + widget + out.slice(pos);
  }
  if (/<\/body>/i.test(out)) {
    out = out.replace(/<\/body>/i, () => `${HUB_QA_ROLLUP_JS}\n</body>`);
  }
  return out;
}

module.exports = {
  upgradeHumanQaWorkbench,
  injectHubQaRollupWidget,
};
