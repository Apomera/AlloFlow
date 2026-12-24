#!/usr/bin/env node
'use strict';

/**
 * AlloFlow Dynamic Showcase Stats Generator & Live Browser Hydrator (Wave 63).
 *
 * Prevents KPI, date, countdown, and triage-count drift across showcase pages by:
 *   1. Measuring real files on disk (`remediated_documents/`, `docs/`, `multilingual/`,
 *      `*.tts_manifest.json`, `04_HUMAN_REVIEW_COPY_UNSIGNED.html`, `*.epub`, `*.brf`)
 *      plus live table rows in `index.html` -> writes canonical `showcase_live_stats.json`.
 *   2. Injecting a tiny zero-network client hydrator (`data-allo-live-stats="1"`) into
 *      showcase pages so:
 *        - Any `[data-live-countdown="2027-04-26"]` element dynamically computes exact
 *          remaining days to the DOJ ADA Title II deadline on every page load (never stale!).
 *        - Any `[data-live-stat="<key>"]` slot automatically hydrates from `showcase_live_stats.json`
 *          or live `tbody tr` counts on disk changes!
 */

const fs = require('node:fs');
const path = require('node:path');

function computeShowcaseLiveStats(showcaseDir) {
  const stats = {
    schema: 'alloflow.showcase_live_stats.v1',
    generatedAt: new Date().toISOString(),
    generatedDate: new Date().toISOString().slice(0, 10),
    titleIIDeadline: '2027-04-26',
    totalDocs: 0,
    gates: { ready: 0, visionDraft: 0, held: 0 },
    triage: { verifyBeforePublishing: 0, standardReview: 0, archivedReference: 0, externalOrOther: 0 },
    artifacts: { reviewWorkbenches: 0, sideBySideWorkbenches: 0, epub: 0, brf: 0, multilingualEditions: 0 },
  };

  // 1. Measure actual files on disk
  function walk(d) {
    if (!fs.existsSync(d)) return;
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const fp = path.join(d, e.name);
      if (e.isDirectory()) walk(fp);
      else {
        if (e.name === '04_HUMAN_REVIEW_COPY_UNSIGNED.html') {
          stats.artifacts.reviewWorkbenches += 1;
          if (fs.readdirSync(d).some((f) => f.startsWith('01_ORIGINAL') && f.endsWith('.pdf'))) {
            stats.artifacts.sideBySideWorkbenches += 1;
          }
        } else if (e.name.endsWith('.epub')) stats.artifacts.epub += 1;
        else if (e.name.endsWith('.brf')) stats.artifacts.brf += 1;
        else if (e.name.endsWith('.tts_manifest.json')) stats.artifacts.multilingualEditions += 1;
      }
    }
  }
  walk(showcaseDir);

  // 2. Count docs & gates/tiers directly from index.html rows (or doc directories)
  const idxPath = path.join(showcaseDir, 'index.html');
  if (fs.existsSync(idxPath)) {
    const idx = fs.readFileSync(idxPath, 'utf8');
    const rowMatches = [...idx.matchAll(/<tr\b[^>]*data-gate="([^"]+)"[^>]*>/gi)];
    if (rowMatches.length) {
      stats.totalDocs = rowMatches.length;
      for (const m of rowMatches) {
        const tag = m[0];
        const gate = m[1];
        if (gate === 'READY_FOR_HUMAN_QA') stats.gates.ready += 1;
        else if (gate === 'OCR_DRAFT_NEEDS_PROOFREAD') stats.gates.visionDraft += 1;
        else stats.gates.held += 1;

        const tm = tag.match(/data-tier="([^"]+)"/i);
        const tier = tm ? tm[1] : '';
        if (tier === 'ARCHIVE_EXEMPT_35_201') stats.triage.archivedReference += 1;
        else if (tier === 'T1_ACTIVE_VITAL' || gate !== 'READY_FOR_HUMAN_QA') stats.triage.verifyBeforePublishing += 1;
        else if (tier === 'T2_ACTIVE_CORE' || tier === 'T3_ACTIVE_LONG_TAIL') stats.triage.standardReview += 1;
        else stats.triage.externalOrOther += 1;
      }
    }
  }
  if (stats.totalDocs === 0) {
    for (const sub of ['remediated_documents', 'docs']) {
      const p = path.join(showcaseDir, sub);
      if (fs.existsSync(p)) {
        stats.totalDocs += fs.readdirSync(p).filter((d) => fs.statSync(path.join(p, d)).isDirectory()).length;
      }
    }
  }
  return stats;
}

const LIVE_HYDRATOR_SCRIPT = `<script data-allo-live-stats="1">(function(){
try{
  var now=new Date();
  document.querySelectorAll('[data-live-countdown]').forEach(function(el){
    var target=new Date(String(el.getAttribute('data-live-countdown')||'2027-04-26')+'T00:00:00');
    var days=Math.max(0,Math.ceil((target.getTime()-now.getTime())/86400000));
    el.textContent=days+' day'+(days===1?'':'s');
  });
  var rows=[].slice.call(document.querySelectorAll('tbody tr[data-gate]'));
  if(rows.length){
    var ready=0,vision=0,held=0,verifyFirst=0,standardRev=0,archived=0;
    rows.forEach(function(tr){
      var g=tr.getAttribute('data-gate')||'';
      var t=tr.getAttribute('data-tier')||'';
      if(g==='READY_FOR_HUMAN_QA')ready++;
      else if(g==='OCR_DRAFT_NEEDS_PROOFREAD')vision++;
      else held++;
      if(t==='ARCHIVE_EXEMPT_35_201')archived++;
      else if(t==='T1_ACTIVE_VITAL'||g!=='READY_FOR_HUMAN_QA')verifyFirst++;
      else if(t==='T2_ACTIVE_CORE'||t==='T3_ACTIVE_LONG_TAIL')standardRev++;
    });
    var map={
      totalDocs:rows.length,
      readyCount:ready,
      visionDraftCount:vision,
      heldCount:held,
      gateSummary:ready+' Ready / '+vision+' Vision-Assisted Drafts / '+held+' Held',
      verifyBeforePublishing:verifyFirst,
      standardReview:standardRev,
      archivedReference:archived
    };
    document.querySelectorAll('[data-live-stat]').forEach(function(el){
      var k=el.getAttribute('data-live-stat');
      if(k&&Object.prototype.hasOwnProperty.call(map,k))el.textContent=String(map[k]);
    });
  }
}catch(_){}
})();</script>`;

function injectLiveHydratorScript(html) {
  if (html.includes('data-allo-live-stats="1"')) {
    return html.replace(/<script\b[^>]*data-allo-live-stats="1"[^>]*>[\s\S]*?<\/script>/i, LIVE_HYDRATOR_SCRIPT);
  }
  if (/<\/body>/i.test(html)) {
    return html.replace(/<\/body>/i, `${LIVE_HYDRATOR_SCRIPT}\n</body>`);
  }
  return `${html}\n${LIVE_HYDRATOR_SCRIPT}`;
}

function syncShowcaseLiveStats(showcaseDir) {
  const stats = computeShowcaseLiveStats(showcaseDir);
  fs.writeFileSync(path.join(showcaseDir, 'showcase_live_stats.json'), JSON.stringify(stats, null, 2) + '\n', 'utf8');
  for (const fname of ['index.html', '00_START_HERE.html']) {
    const fp = path.join(showcaseDir, fname);
    if (!fs.existsSync(fp)) continue;
    const raw = fs.readFileSync(fp, 'utf8');
    // Only inject into pages whose CSP allows inline scripts (never break script-src 'none' pages)
    if (/script-src\s+'none'/i.test(raw)) continue;
    const upd = injectLiveHydratorScript(raw);
    if (upd !== raw) fs.writeFileSync(fp, upd, 'utf8');
  }
  return stats;
}

if (require.main === module) {
  const dirs = process.argv.slice(2);
  for (const d of dirs) {
    if (!fs.existsSync(d)) continue;
    const s = syncShowcaseLiveStats(d);
    console.log('SYNCED_STATS', path.basename(d), JSON.stringify(s));
  }
}

module.exports = {
  computeShowcaseLiveStats,
  injectLiveHydratorScript,
  syncShowcaseLiveStats,
};
