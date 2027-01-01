'use strict';

/**
 * AlloFlow Showcase v10 — Universal Decision & IT Adoption `tools/` Pack Builder.
 *
 * Generates (or safely refreshes) the complete executive + IT + QA `tools/` suite for
 * any showcase directory:
 *   - tools/TITLE_II_EVIDENCE_BINDER.html + .manifest.json
 *   - tools/SECURITY_AND_FERPA_ARCHITECTURE.html
 *   - tools/ACCESSIBILITY_CONFORMANCE_REPORT_TEMPLATE.html
 *   - tools/HUMAN_ACTION_QUEUE.html
 *   - tools/DAY2_MONITOR_PREVIEW.html
 *   - tools/NATIVE_HTML_CMS_DROPIN_PACK/index.html + top concise *_cms_dropin.html files
 *   - tools/speech_walkthroughs/<slug>_speech_walkthrough.html (top 3 hero docs)
 *   - tools/xray_overlays/* + tools/XRAY_BEFORE_AFTER.html (top 3 hero PDFs via Wave 56 X-Ray)
 *
 * All outputs obey zero-egress CSP, zero inline on*= handlers, zero host path leaks,
 * and honest advisory-only legal framing (never claims automated legal certification).
 */

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const REPO_ROOT = path.resolve(__dirname, '..', '..');
const Xray = require(path.join(REPO_ROOT, 'dev-tools', 'build_xray_reading_order_overlay.cjs'));

function escHtml(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function decodeHtmlEntities(s) {
  return String(s == null ? '' : s)
    .replace(/&amp;/gi, '&')
    .replace(/&mdash;/gi, '—')
    .replace(/&ndash;/gi, '–')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&rsquo;/gi, '’')
    .replace(/&lsquo;/gi, '‘')
    .replace(/&ldquo;/gi, '“')
    .replace(/&rdquo;/gi, '”');
}

function humanizeDocTitle(rawTitle, slug = '') {
  let s = decodeHtmlEntities(String(rawTitle || '').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
  // Strip trailing boilerplate and raw file extensions (.pdf, .docx, .doc, .xlsx, .pptx, .html)
  s = s
    .replace(/\s*[—–|-]\s*Accessible Web Version\s*$/i, '')
    .replace(/\.(?:pdf|docx?|xlsx?|pptx?|html?)(?=\s*(?:[—–|)\]]|$))/gi, '')
    .replace(/\.(?:pdf|docx?|xlsx?|pptx?|html?)\s*$/i, '')
    .trim();

  // If title is missing or still looks like a raw filename/slug (many underscores or trailing hash), clean it up
  const looksLikeSlug = !s || (s.includes('_') && !/\s/.test(s)) || /_[0-9a-f]{6}$/i.test(s);
  if (looksLikeSlug) {
    let base = s || String(slug || '');
    base = base
      .replace(/^\d+[_-]+/, '')
      .replace(/[_-]+(?:pdf|docx?|p)?[_-]*[0-9a-f]{6}$/i, '')
      .replace(/[_-]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (base) {
      s = base.replace(/\b([a-z])([a-z]*)\b/g, (_, a, b) => a.toUpperCase() + b);
    }
  } else if (s.includes('_')) {
    s = s
      .replace(/[_-][0-9a-f]{6}$/i, '')
      .replace(/_/g, ' ');
  }

  return s
    .replace(/\s+-\s+/g, ' — ')
    .replace(/\s+/g, ' ')
    .replace(/^(Portland Public Schools\b.+?)\s*[—–|]\s*Portland Public Schools$/i, '$1')
    .replace(/^[-—–\s]+|[-—–\s]+$/g, '')
    .trim() || String(slug || 'Accessible Document');
}

function scoreCmsDropinCandidate(d) {
  const title = humanizeDocTitle(d.title, d.slug);
  const low = `${String(d.slug || '').replace(/_/g, ' ')} ${title}`.toLowerCase();
  const words = d.words || 0;
  let score = 0;

  // High-priority public/family/calendar/budget/enrollment/student-services topics
  if (/\b(?:district\s+calendar|school\s+year\s+202[567]|calendar\b)/i.test(low)) score += 34;
  if (/\b(?:budget\s+timeline|budget\s+summary|fy\s*202[567].*budget|budget\s+calendar)\b/i.test(low)) score += 30;
  if (/\b(?:open\s+enrollment|enrollment|kindergarten|pre-?k|registration|welcome\s+letter|application\s+process)\b/i.test(low)) score += 28;
  if (/\b(?:nutrition|meal|lunch|sun\s+summer|linq\s+connect|cep\b|allergen)\b/i.test(low)) score += 24;
  if (/\b(?:family|families|parent|guardian|title\s*i\b|health\s+center|sbhc|graduation|summer\s+bridge|transportation|bus\s+|attendance|handbook|guide|portal|compact)\b/i.test(low)) score += 20;

  // Deprioritize narrow internal administrative stubs, multi-step micro-cards, & older archive years
  if (/\b(?:personnel\s+agenda|personnel\s+update|agenda\s+items|one\s+year\s+only|probationary|rfp\s*#|rfq\s*#|legal\s+notice|custodial\s+supplies|minutes\b|draft\b|proposed\b|option\s*[12]|resoultion|resolution\s+establishing|board\s+memo|screenshot)\b/i.test(low)) score -= 45;
  if (/\bstep\s*[2-9]\b/i.test(low)) score -= 12;
  if (/\b(?:2026[-–\s]*2027|2027|fy\s*27|sy\s*26.?27|cal2627)\b/i.test(low)) score += 16;
  else if (/\b(?:2026|fy\s*26|2030|2031)\b/i.test(low)) score += 12;
  if (/\b(?:201[5-9]|202[0-3])\b/i.test(low) && !/\b(?:2025|2026|2027)\b/i.test(low)) score -= 16;
  if (/\.pdf\b|\.docx?\b/i.test(String(d.title || ''))) score -= 20;
  if (/[a-z][A-Z][a-z]+[A-Z]/.test(title) && !/\s/.test(title.slice(0, 30))) score -= 35; // smashed CamelCase OCR title
  if (/\.$/.test(title) && title.length > 55) score -= 40; // sentence-style slide headline rather than crisp document title
  if (title.length > 105) score -= 10;

  // Sweet-spot concise web page length & structure
  if (words >= 200 && words <= 1800) score += 14;
  else if (words >= 120 && words <= 2600) score += 8;
  else if (words < 120) score -= 12;
  if ((d.tables || 0) > 0) score += 6;
  if ((d.qaFails || 0) === 0) score += 4;
  if (d.gateStatus === 'OCR_DRAFT_NEEDS_PROOFREAD') score -= 25;

  return score;
}

function selectCmsDropinCandidates(docAudits, limit = 12) {
  const eligible = [...docAudits]
    .filter((d) => d.webFile && (d.words || 0) >= 40 && (d.words || 0) <= 4500)
    .map((d) => ({ ...d, cleanTitle: humanizeDocTitle(d.title, d.slug), _cmsScore: scoreCmsDropinCandidate(d) }))
    .sort((a, b) => (b._cmsScore - a._cmsScore) || ((a.words || 0) - (b.words || 0)));

  // Deduplicate near-identical topic series (e.g. multi-step LINQ guides, multiple benefits guides, duplicate calendars)
  const chosen = [];
  const seenKeys = new Set();
  const seenPrefixes = new Set();
  for (const d of eligible) {
    const baseTitle = d.cleanTitle
      .replace(/\s*[—–:\-]\s*step\s*\d+[\s\S]*$/i, '')
      .replace(/\s*\([^)]*\)\s*$/g, '');
    const normKey = baseTitle
      .toLowerCase()
      .replace(/\b(?:portland\s+public\s+schools|pps|202\d[-–]202\d|202\d|fy\s*202\d|sy\s*202\d|base|pea|paa|ed\s*tech|non-bargaining|teachers|spanish|portuguese|french|arabic|somali|khmer|vietnamese|english|step\s*\d+|desktop|mobile)\b/g, '')
      .replace(/[^a-z0-9]+/g, ' ')
      .trim()
      .slice(0, 38);
    // Also dedup by first 3 meaningful words before em-dash/colon so multi-part guides take 1 slot
    const headChunk = baseTitle.split(/\s*[—–:]\s*/)[0]
      .toLowerCase()
      .replace(/\b(?:portland\s+public\s+schools|pps|202\d[-–]202\d|202\d|fy\s*202\d|sy\s*202\d)\b/g, '')
      .replace(/[^a-z0-9]+/g, ' ')
      .trim()
      .split(' ')
      .filter(Boolean)
      .slice(0, 3)
      .join(' ');

    if (normKey && seenKeys.has(normKey)) continue;
    if (headChunk && headChunk.length >= 10 && seenPrefixes.has(headChunk)) continue;
    if (normKey) seenKeys.add(normKey);
    if (headChunk && headChunk.length >= 10) seenPrefixes.add(headChunk);
    chosen.push(d);
    if (chosen.length >= limit) break;
  }
  return chosen;
}

function inferShowcaseMeta(showcaseDir) {
  const base = path.basename(showcaseDir);
  const name = base.replace(/^AlloFlow-/, '').replace(/-Showcase$/i, '').replace(/-Evidence-Package.*$/i, '').replace(/[-_]+/g, ' ');
  const lower = base.toLowerCase();
  let sector = 'public';
  let cmsLabel = 'WordPress / Drupal / CivicPlus / Finalsite';
  let deadline = '2027-04-26';
  let deadlineLabel = 'April 26, 2027 (ADA Title II ≥50k pop)';

  if (/pps|school|k12|doe|mecdhh|fpae|fpps|adult-ed|gateway|cumberland/i.test(lower)) {
    sector = 'k12';
    cmsLabel = 'Finalsite / Apptegy / WordPress / Google Sites';
  } else if (/binghamton|usm|ums|umaine|mccs|roux|cutler|maritime/i.test(lower)) {
    sector = 'highered';
    cmsLabel = 'Modern Campus (Omni CMS) / WordPress / Drupal / Canvas';
  } else if (/municipal|rural|county|portland|civic|state-agencies|pfml/i.test(lower)) {
    sector = 'municipal';
    cmsLabel = 'CivicPlus / Revize / WordPress / Drupal';
    if (/2028|rural/i.test(lower)) {
      deadline = '2028-04-24';
      deadlineLabel = 'April 24, 2028 (ADA Title II <50k pop / small districts)';
    }
  } else if (/health|fqhc|aging|recovery/i.test(lower)) {
    sector = 'health';
    cmsLabel = 'WordPress / Drupal / Patient Portal HTML';
    deadline = '2027-05-11';
    deadlineLabel = 'May 2026 / May 2027 (HHS Section 504 & ADA Title II)';
  } else if (/court|legal/i.test(lower)) {
    sector = 'legal';
    cmsLabel = 'Drupal / WordPress / Judicial Portal HTML';
  }

  // Pull real title from index.html if present
  let displayTitle = name;
  const idxPath = path.join(showcaseDir, 'index.html');
  if (fs.existsSync(idxPath)) {
    const idx = fs.readFileSync(idxPath, 'utf8');
    const h1 = idx.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i);
    if (h1) {
      const clean = h1[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
      if (clean && clean.length >= 4 && clean.length <= 140) displayTitle = clean;
    }
  }

  return { base, displayTitle, sector, cmsLabel, deadline, deadlineLabel };
}

function pageShell({ title, kicker, subtitle, bodyHtml, backHref = '../index.html', allowScript = false, extraHead = '', extraScript = '' }) {
  const csp = allowScript
    ? "default-src 'none'; style-src 'unsafe-inline'; img-src 'self' data:; script-src 'unsafe-inline'; connect-src 'none'; base-uri 'none'; form-action 'none'; object-src 'none'"
    : "default-src 'none'; style-src 'unsafe-inline'; img-src 'self' data:; base-uri 'none'; form-action 'none'; object-src 'none'";
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<meta name="referrer" content="no-referrer">
<meta http-equiv="Content-Security-Policy" content="${csp}">
<title>${escHtml(title)}</title>
<style>
  *,*::before,*::after{box-sizing:border-box}
  body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;color:#0f172a;background:#f8fafc;margin:0;padding:18px;line-height:1.55}
  .skip-link{position:absolute;left:-9999px;background:#0b2545;color:#fff;padding:10px 14px;font-weight:700;text-decoration:none}
  .skip-link:focus{position:fixed;left:12px;top:12px;z-index:1000;outline:3px solid #ffd166}
  a:focus-visible,button:focus-visible{outline:3px solid #f59e0b;outline-offset:2px}
  .wrap{max-width:1040px;margin:0 auto;background:#fff;border:1px solid #cbd5e1;border-radius:12px;padding:24px 28px}
  header{background:#0b2545;color:#fff;margin:-24px -28px 20px;padding:20px 28px;border-radius:12px 12px 0 0;border-bottom:4px solid #f4c44e}
  .kicker{margin:0 0 4px;font-size:.76rem;text-transform:uppercase;letter-spacing:.06em;color:#fde68a;font-weight:700}
  h1{margin:0 0 6px;font-size:1.45rem;line-height:1.25}
  .sub{margin:0;font-size:.9rem;color:#e2e8f0}
  .back{display:inline-block;margin-top:10px;padding:6px 12px;border-radius:6px;background:#1e3a5f;color:#fff;text-decoration:none;font-size:.84rem;font-weight:600;border:1px solid rgba(255,255,255,.25)}
  .note{background:#fffbeb;border:1px solid #fcd34d;border-inline-start:5px solid #b45309;border-radius:8px;padding:12px 15px;font-size:.88rem;color:#78350f;margin:0 0 18px}
  .kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:10px;margin:0 0 18px}
  .kpi{background:#f8fafc;border:1px solid #cbd5e1;border-top:3px solid #005a8d;border-radius:8px;padding:10px 12px}
  .kpi strong{display:block;font-size:1.15rem;color:#0b2545}
  .kpi span{display:block;font-size:.8rem;color:#334155;margin-top:2px}
  h2{margin:22px 0 10px;font-size:1.15rem;color:#0b2545;border-inline-start:4px solid #0d6e6e;padding-inline-start:10px}
  table{width:100%;border-collapse:collapse;margin:10px 0 18px;font-size:.88rem}
  th,td{border:1px solid #cbd5e1;padding:7px 10px;text-align:left;vertical-align:top}
  thead th{background:#0b2545;color:#fff}
  tbody tr:nth-child(even){background:#f8fafc}
  .btn{appearance:none;border:1px solid #0b2545;background:#0b2545;color:#fff;padding:6px 12px;border-radius:6px;font-size:.84rem;font-weight:600;cursor:pointer;text-decoration:none;display:inline-block}
  .btn.sec{background:#fff;color:#0b2545}
  .badge{display:inline-block;padding:2px 8px;border-radius:999px;font-size:.75rem;font-weight:700;background:#e2e8f0;color:#0b2545}
  .badge.hi{background:#fef3c7;color:#92400e}
  .badge.ok{background:#dcfce7;color:#166534}
  code{background:#e2e8f0;color:#0b2545;padding:1px 5px;border-radius:4px;font-size:.86em}
  footer{margin-top:24px;padding-top:14px;border-top:1px solid #cbd5e1;font-size:.82rem;color:#334155}
  @media print{body{background:#fff;padding:0}.wrap{border:0;padding:0}.back,.skip-link{display:none}}
</style>
${extraHead}
</head>
<body>
<nav aria-label="Skip link"><a class="skip-link" href="#main-content">Skip to main content</a></nav>
<div class="wrap">
  <header>
    <p class="kicker">${escHtml(kicker)}</p>
    <h1>${escHtml(title)}</h1>
    <p class="sub">${escHtml(subtitle)}</p>
    <a class="back" href="${escHtml(backHref)}">Back to Showcase Hub</a>
  </header>
  <main id="main-content">
    ${bodyHtml}
  </main>
  <footer>AlloFlow Open-Source Accessibility Suite (GNU AGPL-3.0) · Advisory pre-remediation tooling; zero cloud egress; human verification required prior to official publication.</footer>
</div>
${extraScript}
</body>
</html>
`;
}

function stripForCmsDropin(rawHtml, title, orgName) {
  const cleanTitle = humanizeDocTitle(title);
  let s = String(rawHtml || '');
  const mainMatch = s.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
  let inner = mainMatch ? mainMatch[1] : s;
  // Remove scripts, style blocks, AlloFlow chrome bars, side-by-side jump banners, webform links, skip links
  inner = inner
    .replace(/<(?:script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<(?:section|div|nav|details|p)\b[^>]*(?:data-allo-(?:udl-bar|karaoke|v10-speech|review-chrome|low-vision-bar|v10-qa-workbench|sbs-jump|webform-link)|id="allo-lv-bar"|class="[^"]*\b(?:allo-udl-bar|allo-karaoke|allo-lv-bar|allo-sbs-jump|skip-nav)\b[^"]*")[^>]*>[\s\S]*?<\/(?:section|div|nav|details|p)>/gi, '')
    .replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*')/gi, '')
    .trim();
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src 'self' data:; base-uri 'none'; form-action 'none'; object-src 'none'">
<title>${escHtml(cleanTitle)} — Clean CMS HTML Drop-In</title>
<style>
  .allo-cms-dropin{max-width:860px;margin:0 auto;font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;color:#0f172a;line-height:1.6}
  .allo-cms-dropin h1,.allo-cms-dropin h2,.allo-cms-dropin h3{color:#0b2545;line-height:1.25}
  .allo-cms-dropin table{width:100%;border-collapse:collapse;margin:12px 0;font-size:.92rem}
  .allo-cms-dropin th,.allo-cms-dropin td{border:1px solid #cbd5e1;padding:7px 10px;text-align:left;vertical-align:top}
  .allo-cms-dropin thead th{background:#0b2545;color:#fff}
  .allo-cms-dropin img{max-width:100%;height:auto}
  .allo-cms-dropin a:focus-visible{outline:3px solid #005a8d;outline-offset:2px}
  .allo-cms-note{background:#fffbeb;border:1px solid #fcd34d;border-inline-start:4px solid #b45309;padding:8px 12px;border-radius:6px;font-size:.84rem;color:#78350f;margin-bottom:14px}
</style>
</head>
<body>
<article class="allo-cms-dropin" aria-label="${escHtml(cleanTitle)}">
  <p class="allo-cms-note"><strong>Pre-Publish CMS Drop-In Draft (${escHtml(orgName)}):</strong> Verify headings, tables, and alt text in the Human Review Workbench, then remove this yellow notice and paste this semantic HTML into your CMS.</p>
  ${inner}
</article>
</body>
</html>
`;
}

function buildSpeechWalkthroughHtml(docEntry, docDir, relDocSubdir) {
  const webPath = path.join(docDir, docEntry.webFile);
  const html = fs.readFileSync(webPath, 'utf8');
  const mainMatch = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
  const body = mainMatch ? mainMatch[1] : html;
  const cues = [];
  cues.push({ role: 'document', speech: `Page title: "${docEntry.title}". Main landmark.` });
  for (const m of body.matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi)) {
    const t = m[2].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    if (t) cues.push({ role: `heading level ${m[1]}`, speech: `"${t.slice(0, 140)}"` });
    if (cues.length >= 24) break;
  }
  const tbls = [...body.matchAll(/<table\b[^>]*>([\s\S]*?)<\/table>/gi)];
  tbls.slice(0, 4).forEach((m, idx) => {
    const rows = (m[1].match(/<tr\b/gi) || []).length;
    const ths = [...m[1].matchAll(/<th\b[^>]*>([\s\S]*?)<\/th>/gi)].slice(0, 6).map((x) => x[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()).filter(Boolean);
    cues.push({ role: `table ${idx + 1}`, speech: `Table with ${rows} row(s). Headers: ${ths.join(', ') || 'verify header cells'}.` });
  });
  const forms = (body.match(/<(?:input|select|textarea)\b/gi) || []).length;
  if (forms > 0) cues.push({ role: 'form controls', speech: `${forms} interactive form field(s) reachable via Tab key.` });

  const beforeRows = [
    'Untagged legacy PDF: screen reader announces "Warning: Empty page" or reads raw PDF stream in visual draw order.',
    'Heading navigation (H key) finds 0 headings — blind users cannot jump between sections.',
    tbls.length > 0 ? `Tables (${tbls.length}) announce as unformatted streams of numbers without column header context.` : 'Multi-column text and running page footers interleave mid-sentence.',
  ];

  const bodyHtml = `
    <div class="note" role="note"><strong>Deterministic Accessibility-Tree Speech Dry Run:</strong> Illustrates how assistive technologies (NVDA, JAWS, VoiceOver) navigate the remediated semantic HTML vs. a typical untagged source PDF. Advisory preview — does not replace testing by blind or low-vision users.</div>
    <h2>Before: Typical Untagged Source PDF Experience</h2>
    <ul>${beforeRows.map((r) => `<li>${escHtml(r)}</li>`).join('')}</ul>
    <h2>After: Remediated Semantic Accessibility-Tree Announcement Sequence</h2>
    <table>
      <thead><tr><th scope="col">Step</th><th scope="col">Accessibility Role</th><th scope="col">Expected Screen-Reader Announcement</th></tr></thead>
      <tbody>${cues.map((c, i) => `<tr><td>${i + 1}</td><td><code>${escHtml(c.role)}</code></td><td>${escHtml(c.speech)}</td></tr>`).join('')}</tbody>
    </table>
    <p><a class="btn" href="../../${escHtml(relDocSubdir)}/${escHtml(docEntry.slug)}/${escHtml(docEntry.webFile)}">Open Full Accessible Web Version</a>
    <a class="btn sec" href="../../${escHtml(relDocSubdir)}/${escHtml(docEntry.slug)}/04_HUMAN_REVIEW_COPY_UNSIGNED.html">Open Human Review Workbench</a></p>
  `;
  return pageShell({
    title: `Screen-Reader Speech Walkthrough — ${docEntry.title}`,
    kicker: 'AlloFlow Accessibility-Tree Speech Walkthrough',
    subtitle: `Document: ${docEntry.slug} · Structured heading, table, and landmark dry run`,
    bodyHtml,
    backHref: '../../index.html',
  });
}

function buildUniversalToolsPack(showcaseDir, docAudits, opts = {}) {
  const meta = inferShowcaseMeta(showcaseDir);
  const toolsDir = path.join(showcaseDir, 'tools');
  const dryRun = Boolean(opts.dryRun);
  if (!dryRun) fs.mkdirSync(toolsDir, { recursive: true });

  const docSubdir = fs.existsSync(path.join(showcaseDir, 'remediated_documents')) ? 'remediated_documents' : 'docs';
  const totalDocs = docAudits.length;
  const totalWords = docAudits.reduce((s, d) => s + (d.words || 0), 0);
  const totalTables = docAudits.reduce((s, d) => s + (d.tables || 0), 0);
  const totalForms = docAudits.reduce((s, d) => s + (d.formControls || 0), 0);
  const totalMath = docAudits.reduce((s, d) => s + (d.mathElements || 0), 0);
  const totalQaMins = docAudits.reduce((s, d) => s + (d.estimatedHumanQaMinutes || 8), 0);
  const totalQaHours = (totalQaMins / 60).toFixed(1);
  const created = [];

  function writeIfNeeded(relPath, content, forceWrite) {
    const abs = path.join(toolsDir, relPath);
    if (!forceWrite && fs.existsSync(abs)) return false;
    if (!dryRun) {
      fs.mkdirSync(path.dirname(abs), { recursive: true });
      fs.writeFileSync(abs, content, 'utf8');
    }
    created.push('tools/' + relPath.replace(/\\/g, '/'));
    return true;
  }

  // 1. TITLE_II_EVIDENCE_BINDER.html + manifest.json
  const binderHtml = pageShell({
    title: `ADA Title II Evidence Binder — ${meta.displayTitle}`,
    kicker: `AlloFlow Showcase v10 · Target Deadline: ${meta.deadlineLabel}`,
    subtitle: `${totalDocs} pre-remediated documents · ${totalWords.toLocaleString('en-US')} words · ${totalTables} tables · ${totalForms} form controls`,
    bodyHtml: `
      <div class="note" role="note"><strong>Honest Scope &amp; Governance Framing:</strong> This binder inventories automated pre-remediation artifacts produced locally at $0 software cost under GNU AGPL-3.0. It is designed to accelerate institutional human QA and grant applications — <strong>not</strong> to claim automated ADA Title II, Section 508, or WCAG 2.1/2.2 AA certification.</div>
      <div class="kpis">
        <div class="kpi"><strong>${totalDocs} Docs</strong><span>Pre-remediated multi-format drafts</span></div>
        <div class="kpi"><strong>~${totalQaHours} hrs</strong><span>Estimated human QA verification</span></div>
        <div class="kpi"><strong>${totalTables} / ${totalForms}</strong><span>Tables &amp; interactive form controls</span></div>
        <div class="kpi"><strong>$0 Software</strong><span>100% local · zero cloud PII egress</span></div>
      </div>
      <h2>Included Decision &amp; IT Adoption Artifacts</h2>
      <table>
        <thead><tr><th scope="col">Artifact</th><th scope="col">Audience</th><th scope="col">Purpose</th></tr></thead>
        <tbody>
          <tr><td><a href="HUMAN_ACTION_QUEUE.html"><strong>Prioritized Human Action Queue</strong></a></td><td>QA Leads &amp; AT Reviewers</td><td>Ranks all ${totalDocs} documents by risk (OCR, forms, complex tables, draft alt text) with estimated review minutes.</td></tr>
          <tr><td><a href="NATIVE_HTML_CMS_DROPIN_PACK/index.html"><strong>1-Click Native HTML CMS Drop-In Pack</strong></a></td><td>IT &amp; Webmasters (${escHtml(meta.cmsLabel)})</td><td>Copy clean zero-JS semantic HTML straight into your CMS after human sign-off — eliminating PDF maintenance loops.</td></tr>
          <tr><td><a href="XRAY_BEFORE_AFTER.html"><strong>Visual X-Ray Reading-Order Overlays</strong></a></td><td>Leadership &amp; Grant Reviewers</td><td>Side-by-side rendered PDF visual proof showing untagged defects vs. structured PDF/UA-2 reading order.</td></tr>
          <tr><td><a href="SECURITY_AND_FERPA_ARCHITECTURE.html"><strong>Security, Privacy &amp; FERPA Brief</strong></a></td><td>IT Security / CISO / Counsel</td><td>Documents local zero-egress execution, strict CSP, privacy screening, and AGPL-3.0 auditability.</td></tr>
          <tr><td><a href="ACCESSIBILITY_CONFORMANCE_REPORT_TEMPLATE.html"><strong>ACR / VPAT Starter Template</strong></a></td><td>Procurement &amp; Compliance</td><td>Pre-populated technical baseline ready for human assistive-technology testing results.</td></tr>
          <tr><td><a href="DAY2_MONITOR_PREVIEW.html"><strong>Day-2 Ongoing Sustainability Workflow</strong></a></td><td>Communications &amp; Staff</td><td>3-step Tuesday Morning workflow so newly created flyers/PDFs stay accessible after ${escHtml(meta.deadline)}.</td></tr>
        </tbody>
      </table>
    `,
  });
  writeIfNeeded('TITLE_II_EVIDENCE_BINDER.html', binderHtml, Boolean(opts.force));
  writeIfNeeded('TITLE_II_EVIDENCE_BINDER.manifest.json', JSON.stringify({
    schema: 'alloflow.title_ii_evidence_binder.v2',
    generatedAt: new Date().toISOString(),
    showcase: meta.base,
    displayTitle: meta.displayTitle,
    sector: meta.sector,
    deadline: meta.deadline,
    totalDocs,
    totalWords,
    totalTables,
    totalForms,
    totalMath,
    estimatedHumanQaHours: Number(totalQaHours),
    advisoryOnly: true,
    complianceClaim: false,
  }, null, 2) + '\n', Boolean(opts.force));

  // 2. SECURITY_AND_FERPA_ARCHITECTURE.html
  const secHtml = pageShell({
    title: `Security, Privacy & Zero-Egress Architecture — ${meta.displayTitle}`,
    kicker: 'IT Security, FERPA & HIPAA-Aware Review Brief',
    subtitle: 'Local-first open-source pre-remediation (GNU AGPL-3.0) with strict Content-Security-Policy and SHA-256 provenance',
    bodyHtml: `
      <h2>Core Architectural Guarantees</h2>
      <table>
        <thead><tr><th scope="col">Control Area</th><th scope="col">Implementation in This Showcase</th><th scope="col">Verification Method</th></tr></thead>
        <tbody>
          <tr><th scope="row">Zero Network Egress on Outputs</th><td>All remediated web documents, audit reports, and review workbenches declare <code>connect-src 'none'</code>, <code>form-action 'none'</code>, <code>base-uri 'none'</code>, and <code>object-src 'none'</code>.</td><td>Verified by <code>validate_showcase_package.cjs</code> &amp; browser DevTools Network tab (0 outbound calls).</td></tr>
          <tr><th scope="row">Public-Only Corpus &amp; Privacy Screening</th><td>Only publicly posted documents are processed; personal email lists, join codes, or sensitive tabs are screened and withheld/redacted prior to showcase packaging.</td><td>Full-text privacy scan + redaction disclosure ledger.</td></tr>
          <tr><th scope="row">Zero Vendor Lock-In</th><td>Open standards outputs (HTML5, PDF/UA-2, EPUB 3, UEB Braille <code>.brf</code>, RFC 4180 formula-safe CSV) under GNU AGPL-3.0.</td><td>Inspectable source + <code>SHA256SUMS.txt</code> integrity manifest.</td></tr>
          <tr><th scope="row">Search Engine Isolation</th><td><code>_headers</code> enforces <code>X-Robots-Tag: noindex, nofollow</code> and <code>X-Content-Type-Options: nosniff</code> alongside <code>robots.txt</code> (<code>Disallow: /</code>).</td><td>Automated pre-deploy header &amp; robots gate.</td></tr>
        </tbody>
      </table>
    `,
  });
  writeIfNeeded('SECURITY_AND_FERPA_ARCHITECTURE.html', secHtml, false);

  // 3. ACCESSIBILITY_CONFORMANCE_REPORT_TEMPLATE.html
  const acrHtml = pageShell({
    title: `Accessibility Conformance Report (ACR) Starter — ${meta.displayTitle}`,
    kicker: 'Pre-Populated Technical Telemetry (Human AT Testing Required)',
    subtitle: 'Structured against WCAG 2.1/2.2 AA & PDF/UA-2 (ISO 14289-2) for institutional procurement and Title II documentation',
    bodyHtml: `
      <div class="note" role="note"><strong>Draft Template Only:</strong> Replace every "Pending Human AT Verification" cell with actual NVDA, JAWS, VoiceOver, and Braille testing notes from your qualified reviewers before signing or submitting to any oversight body.</div>
      <table>
        <thead><tr><th scope="col">Standard / Criterion</th><th scope="col">Automated Pre-Screen Status</th><th scope="col">Required Human Verification</th></tr></thead>
        <tbody>
          <tr><td>WCAG 1.1.1 Non-text Content</td><td>Draft alt text &amp; figure extraction audited across ${totalDocs} docs</td><td>Pending Human AT Verification (verify meaning &amp; decorative <code>alt=""</code>)</td></tr>
          <tr><td>WCAG 1.3.1 Info &amp; Relationships</td><td>Semantic HTML5 headings, landmarks, lists, and <code>&lt;th scope&gt;</code> generated (${totalTables} tables)</td><td>Pending Human AT Verification (complex spanning tables &amp; reading order)</td></tr>
          <tr><td>WCAG 1.4.3 / 1.4.10 Contrast &amp; Reflow</td><td>High-contrast palette + Bucket-5 UDL Reading Tools Bar (Sepia, Dark, 200% zoom, Reading Ruler)</td><td>Pending Human Low-Vision Verification</td></tr>
          <tr><td>WCAG 2.1.1 / 2.4.1 Keyboard &amp; Skip Links</td><td>Keyboard-navigable hubs, skip links, zero keyboard traps</td><td>Pending Human Keyboard &amp; Switch Verification</td></tr>
          <tr><td>ISO 14289-2 (PDF/UA-2)</td><td>Tagged PDF/UA-2 + companion EPUB 3 &amp; Braille <code>.brf</code> emitted</td><td>Pending Human Screen-Reader PDF Tag Spot-Check</td></tr>
        </tbody>
      </table>
    `,
  });
  writeIfNeeded('ACCESSIBILITY_CONFORMANCE_REPORT_TEMPLATE.html', acrHtml, false);

  // 4. HUMAN_ACTION_QUEUE.html (always refresh so it reflects real v10 audit risk!)
  const ranked = [...docAudits].sort((a, b) => {
    const score = (d) => (d.gateStatus === 'OCR_DRAFT_NEEDS_PROOFREAD' ? 100 : 0)
      + (d.qaFails || 0) * 30
      + (d.draftAltImages || 0) * 5
      + (d.formControls || 0) * 3
      + (d.tables || 0) * 2
      + (d.qaWarns || 0) * 2;
    return score(b) - score(a);
  });
  const queueRows = ranked.slice(0, 200).map((d, i) => {
    const priority = (d.gateStatus === 'OCR_DRAFT_NEEDS_PROOFREAD' || d.qaFails > 0 || d.formControls > 0 || d.draftAltImages > 0) ? 'Priority 1 (Verify First)' : 'Standard Human QA';
    const badgeCls = priority.startsWith('Priority 1') ? 'hi' : 'ok';
    const wbExists = fs.existsSync(path.join(showcaseDir, d.sub || docSubdir, d.slug, '04_HUMAN_REVIEW_COPY_UNSIGNED.html'));
    const audExists = fs.existsSync(path.join(showcaseDir, d.sub || docSubdir, d.slug, '05_ACCESSIBILITY_CHECK_REPORT.html'));
    return `<tr>
      <td>${i + 1}</td>
      <td><strong>${escHtml(d.title)}</strong><br><code>${escHtml(d.slug)}</code></td>
      <td><span class="badge ${badgeCls}">${escHtml(priority)}</span></td>
      <td>${d.qaFails || 0} fail / ${d.qaWarns || 0} warn · ${d.tables || 0} tbl · ${d.draftAltImages || 0} draft alt · ${d.formControls || 0} form</td>
      <td>~${d.estimatedHumanQaMinutes || 8} min</td>
      <td>
        ${wbExists ? `<a class="btn" href="../${escHtml(d.sub || docSubdir)}/${escHtml(d.slug)}/04_HUMAN_REVIEW_COPY_UNSIGNED.html">Review Workbench</a>` : ''}
        ${audExists ? `<a class="btn sec" href="../${escHtml(d.sub || docSubdir)}/${escHtml(d.slug)}/05_ACCESSIBILITY_CHECK_REPORT.html">Audit</a>` : ''}
      </td>
    </tr>`;
  }).join('\n');
  const queueHtml = pageShell({
    title: `Prioritized Human Action Queue — ${meta.displayTitle}`,
    kicker: `Ranked Human QA Triage Queue · ${totalDocs} Documents (~${totalQaHours} Est. Total Hours)`,
    subtitle: 'Documents with OCR drafts, fillable forms, draft alt text, or dense tables are surfaced first for maximum accessibility impact per reviewer hour',
    bodyHtml: `
      <div class="kpis">
        <div class="kpi"><strong>${totalDocs} Total</strong><span>All cataloged documents</span></div>
        <div class="kpi"><strong>${ranked.filter((d) => d.gateStatus === 'OCR_DRAFT_NEEDS_PROOFREAD' || d.qaFails > 0 || d.formControls > 0 || d.draftAltImages > 0).length} Priority 1</strong><span>OCR / forms / draft alt / flagged</span></div>
        <div class="kpi"><strong>~${totalQaHours} hrs</strong><span>Estimated human QA total</span></div>
        <div class="kpi"><strong>1-Click Export</strong><span>Sign-off JSON in each Workbench</span></div>
      </div>
      <table>
        <thead><tr><th scope="col">#</th><th scope="col">Document</th><th scope="col">Triage Tier</th><th scope="col">Automated Signals</th><th scope="col">Est. QA</th><th scope="col">Actions</th></tr></thead>
        <tbody>${queueRows || '<tr><td colspan="6">No documents indexed yet.</td></tr>'}</tbody>
      </table>
      ${ranked.length > 200 ? `<p><em>Showing top 200 priority documents out of ${ranked.length}. Open the main hub catalog to search all records.</em></p>` : ''}
    `,
  });
  writeIfNeeded('HUMAN_ACTION_QUEUE.html', queueHtml, true);

  // 5. DAY2_MONITOR_PREVIEW.html
  const day2Html = pageShell({
    title: `Day-2 Ongoing Sustainability Workflow — ${meta.displayTitle}`,
    kicker: 'Preventing Future PDF Backlogs After ' + meta.deadline,
    subtitle: `3-step local intake, human spot-check, and 1-click ${meta.cmsLabel} publish workflow`,
    bodyHtml: `
      <h2>The "Tuesday Morning" 3-Step Workflow</h2>
      <ol>
        <li><strong>Drop &amp; Pre-Remediate Locally (2 min):</strong> When a department emails a new PDF flyer or policy, run it through the local AlloFlow pipeline (zero cloud PII egress). Concise 1–4 page notices automatically emit a clean <strong>Native HTML CMS Drop-In</strong> so you stop posting inaccessible PDFs altogether.</li>
        <li><strong>Targeted Human Review (5–20 min):</strong> Reviewer opens <code>04_HUMAN_REVIEW_COPY_UNSIGNED.html</code>, completes the 6-point checklist (reading order, headings, tables, alt text, links/forms, translation register), and exports a signed SHA-256 <code>qa_signoff_*.json</code> attestation.</li>
        <li><strong>Fail-Closed 1-Click Publish (1 min):</strong> Run <code>node dev-tools/publish_verified_showcase_docs.cjs</code> — it verifies SHA-256 hashes, strips unsigned-draft banners <em>only</em> on human-verified documents, and outputs ready-to-paste HTML + verified PDF/UA-2 + CMS upload manifest for ${escHtml(meta.cmsLabel)}.</li>
      </ol>
    `,
  });
  writeIfNeeded('DAY2_MONITOR_PREVIEW.html', day2Html, false);

  // 6. NATIVE_HTML_CMS_DROPIN_PACK (top 12 concise, high-value public/family docs with clean human titles!)
  const cmsResult = buildCmsDropinPack(showcaseDir, docAudits, { ...opts, meta, docSubdir });
  const cmsDir = path.join(toolsDir, 'NATIVE_HTML_CMS_DROPIN_PACK');
  const cmsCandidates = cmsResult.entries;
  if (cmsResult.written) {
    created.push('tools/NATIVE_HTML_CMS_DROPIN_PACK/index.html');
  }

  // 7. Speech Walkthroughs for top 3 hero docs (if speech_walkthroughs missing or empty)
  const swDir = path.join(toolsDir, 'speech_walkthroughs');
  const existingSw = fs.existsSync(swDir) ? fs.readdirSync(swDir).filter((f) => f.endsWith('.html')) : [];
  if (existingSw.length === 0 || opts.force) {
    const heroSw = [...docAudits]
      .filter((d) => d.webFile)
      .sort((a, b) => ((b.tables || 0) * 5 + (b.formControls || 0) * 4 + Math.min(20, (b.words || 0) / 100)) - ((a.tables || 0) * 5 + (a.formControls || 0) * 4 + Math.min(20, (a.words || 0) / 100)))
      .slice(0, 3);
    if (heroSw.length > 0 && !dryRun) fs.mkdirSync(swDir, { recursive: true });
    for (const d of heroSw) {
      const swHtml = buildSpeechWalkthroughHtml(d, path.join(showcaseDir, d.sub || docSubdir, d.slug), d.sub || docSubdir);
      const outName = `${d.slug}_speech_walkthrough.html`;
      if (!dryRun) fs.writeFileSync(path.join(swDir, outName), swHtml, 'utf8');
      created.push('tools/speech_walkthroughs/' + outName);
    }
  }

  // 8. Visual X-Ray Reading Order Overlays for top 3 hero PDFs (via Wave 56 build_xray_reading_order_overlay.cjs)
  const xrayDir = path.join(toolsDir, 'xray_overlays');
  const xrayViewerPath = path.join(toolsDir, 'XRAY_BEFORE_AFTER.html');
  let xrayPairs = [];
  if (!opts.skipXray && (!fs.existsSync(xrayViewerPath) || opts.force)) {
    const xrayCandidates = [];
    for (const d of docAudits) {
      const dir = path.join(showcaseDir, d.sub || docSubdir, d.slug);
      const fsList = fs.readdirSync(dir);
      const origPdf = fsList.find((f) => /^0[01]_ORIGINAL.*\.pdf$/i.test(f));
      const afterPdf = fsList.find((f) => /^02_.*\.pdf$/i.test(f) || /_UA2\.pdf$/i.test(f));
      if (origPdf && afterPdf) {
        xrayCandidates.push({
          slug: d.slug,
          sub: d.sub || docSubdir,
          title: d.title,
          beforePdf: path.join(dir, origPdf),
          afterPdf: path.join(dir, afterPdf),
          score: (d.tables || 0) * 6 + (d.formControls || 0) * 5 + Math.min(30, (d.words || 0) / 80),
        });
      }
    }
    xrayCandidates.sort((a, b) => b.score - a.score);
    const chosen = xrayCandidates.slice(0, opts.maxXrayDocs || 3);
    if (chosen.length > 0 && !dryRun) {
      fs.mkdirSync(xrayDir, { recursive: true });
      for (const c of chosen) {
        try {
          const pairMeta = Xray.buildXrayPair({
            slug: c.slug,
            title: c.title,
            beforePdf: c.beforePdf,
            afterPdf: c.afterPdf,
            outDir: xrayDir,
            pageIndex: 1,
          });
          pairMeta.sub = c.sub;
          xrayPairs.push(pairMeta);
        } catch (_) {
          // Non-fatal: skip corrupted/passworded source PDF
        }
      }
      if (xrayPairs.length > 0) {
        Xray.buildXrayManifest(xrayPairs, xrayDir);
      }
    }
  } else if (fs.existsSync(path.join(xrayDir, 'xray_manifest.json'))) {
    try {
      const m = JSON.parse(fs.readFileSync(path.join(xrayDir, 'xray_manifest.json'), 'utf8'));
      xrayPairs = Array.isArray(m.pairs) ? m.pairs : [];
    } catch (_) {}
  }

  if (xrayPairs.length > 0 && (!fs.existsSync(xrayViewerPath) || opts.force)) {
    const cardsHtml = xrayPairs.map((p, idx) => {
      const beforeSrc = (p.beforeImage && p.beforeImage.file) ? p.beforeImage.file : `${p.slug}/${p.beforeWebp || 'before_xray.webp'}`;
      const afterSrc = (p.afterImage && p.afterImage.file) ? p.afterImage.file : `${p.slug}/${p.afterWebp || 'after_xray.webp'}`;
      return `
      <section class="xray-card" data-xray-card="${idx}" style="margin:20px 0 28px;padding:16px;border:1px solid #cbd5e1;border-radius:10px;background:#f8fafc">
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px">
          <h2 style="margin:0">${escHtml(p.title || p.slug)}</h2>
          <div role="group" aria-label="Comparison layout mode">
            <button type="button" class="btn" data-xray-mode="curtain" data-xray-idx="${idx}" aria-pressed="true">Curtain Slider</button>
            <button type="button" class="btn sec" data-xray-mode="split" data-xray-idx="${idx}" aria-pressed="false">Side-by-Side</button>
          </div>
        </div>
        <p style="font-size:.86rem;color:#334155;margin:0 0 10px"><strong>Before:</strong> ${escHtml((p.beforePills || []).join(' · ') || 'Source PDF baseline')}<br><strong>After:</strong> ${escHtml((p.afterPills || []).join(' · ') || 'Tagged PDF/UA-2')}</p>
        <div class="xray-curtain-wrap" data-xray-curtain="${idx}">
          <div class="xray-stage">
            <img class="xray-base" src="xray_overlays/${escHtml(afterSrc)}" alt="${escHtml(p.altAfter || 'Remediated PDF/UA-2 page with numbered reading-order overlays')}">
            <div class="xray-clip" data-xray-clip="${idx}" style="clip-path:inset(0 50% 0 0)">
              <img class="xray-over" src="xray_overlays/${escHtml(beforeSrc)}" alt="${escHtml(p.altBefore || 'Original source PDF page with defect annotations')}">
            </div>
            <div class="xray-divider" data-xray-div="${idx}" style="left:50%" aria-hidden="true"></div>
            <span class="xray-tag left">BEFORE (Source)</span>
            <span class="xray-tag right">AFTER (PDF/UA-2)</span>
          </div>
          <label class="xray-slider-label">
            <span>Slide or use Left/Right Arrow keys to compare Before vs. After (<strong data-xray-pct="${idx}">50%</strong> Before):</span>
            <input type="range" min="0" max="100" value="50" data-xray-range="${idx}" aria-label="Before and After comparison curtain for ${escHtml(p.title || p.slug)}">
          </label>
        </div>
        <div class="xray-split-wrap" data-xray-split="${idx}" hidden style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:14px">
          <figure style="margin:0;background:#fff;border:2px solid #dc2626;border-radius:8px;padding:10px">
            <figcaption style="font-weight:700;color:#991b1b;margin-bottom:6px">BEFORE — Original Source PDF</figcaption>
            <img src="xray_overlays/${escHtml(beforeSrc)}" alt="${escHtml(p.altBefore || 'Original source PDF page with defect annotations')}" style="width:100%;height:auto;border-radius:4px">
          </figure>
          <figure style="margin:0;background:#fff;border:2px solid #16a34a;border-radius:8px;padding:10px">
            <figcaption style="font-weight:700;color:#166534;margin-bottom:6px">AFTER — Tagged PDF/UA-2 Reading Order</figcaption>
            <img src="xray_overlays/${escHtml(afterSrc)}" alt="${escHtml(p.altAfter || 'Remediated PDF/UA-2 page with numbered reading-order overlays')}" style="width:100%;height:auto;border-radius:4px">
          </figure>
        </div>
        <p style="margin:12px 0 0">
          <a class="btn" href="../${escHtml(p.sub || docSubdir)}/${escHtml(p.slug)}/04_HUMAN_REVIEW_COPY_UNSIGNED.html">Open Human Review Workbench</a>
          <a class="btn sec" href="../${escHtml(p.sub || docSubdir)}/${escHtml(p.slug)}/05_ACCESSIBILITY_CHECK_REPORT.html">View Comprehensive Audit</a>
        </p>
      </section>`;
    }).join('\n');

    const xrayExtraHead = `<style>
      .xray-stage{position:relative;overflow:hidden;border:2px solid #0b2545;border-radius:8px;background:#fff;max-width:760px;margin:0 auto}
      .xray-base{display:block;width:100%;height:auto}
      .xray-clip{position:absolute;inset:0;pointer-events:none}
      .xray-over{display:block;width:100%;height:100%;object-fit:cover;object-position:top left}
      .xray-divider{position:absolute;top:0;bottom:0;width:3px;background:#f59e0b;box-shadow:0 0 0 1px #0b2545;pointer-events:none}
      .xray-tag{position:absolute;top:10px;padding:3px 9px;border-radius:999px;font-size:.74rem;font-weight:700;color:#fff}
      .xray-tag.left{left:10px;background:#991b1b}
      .xray-tag.right{right:10px;background:#166534}
      .xray-slider-label{display:block;max-width:760px;margin:10px auto 0;font-size:.86rem;color:#1e293b}
      .xray-slider-label input[type="range"]{width:100%;margin-top:6px;accent-color:#0b2545;height:24px;cursor:ew-resize}
      .xray-split-wrap[hidden]{display:none!important}
      @media print{.xray-curtain-wrap{display:none!important}.xray-split-wrap{display:grid!important}}
    </style>`;

    const xrayExtraScript = `<script data-allo-xray-curtain="1">(function(){
      try{
        document.querySelectorAll('[data-xray-range]').forEach(function(rng){
          var idx=rng.getAttribute('data-xray-range');
          var clip=document.querySelector('[data-xray-clip="'+idx+'"]');
          var div=document.querySelector('[data-xray-div="'+idx+'"]');
          var pct=document.querySelector('[data-xray-pct="'+idx+'"]');
          function sync(){
            var v=Math.max(0,Math.min(100,Number(rng.value)||50));
            if(clip)clip.style.clipPath='inset(0 '+(100-v)+'% 0 0)';
            if(div)div.style.left=v+'%';
            if(pct)pct.textContent=v+'%';
          }
          rng.addEventListener('input',sync);
          rng.addEventListener('change',sync);
          sync();
        });
        document.querySelectorAll('[data-xray-mode]').forEach(function(btn){
          btn.addEventListener('click',function(){
            var idx=btn.getAttribute('data-xray-idx');
            var mode=btn.getAttribute('data-xray-mode');
            var cw=document.querySelector('[data-xray-curtain="'+idx+'"]');
            var sw=document.querySelector('[data-xray-split="'+idx+'"]');
            if(cw)cw.hidden=(mode!=='curtain');
            if(sw)sw.hidden=(mode!=='split');
            document.querySelectorAll('[data-xray-idx="'+idx+'"]').forEach(function(b){
              var active=b===btn;
              b.setAttribute('aria-pressed',active?'true':'false');
              b.classList.toggle('sec',!active);
            });
          });
        });
      }catch(_){}
    })();</script>`;

    const xrayViewerHtml = pageShell({
      title: `Visual X-Ray Before & After Reading Order — ${meta.displayTitle}`,
      kicker: 'AlloFlow Wave 56 Visual X-Ray Structural Inspector · Interactive Curtain Slider',
      subtitle: `${xrayPairs.length} hero document(s) rendered directly from original PDF vs. tagged PDF/UA-2 bytes`,
      allowScript: true,
      extraHead: xrayExtraHead,
      extraScript: xrayExtraScript,
      bodyHtml: `
        <div class="note" role="note"><strong>Interactive Keyboard-Accessible Visual Proof:</strong> Drag the curtain slider (or focus it and press Left/Right arrow keys) to peel back the original source PDF and reveal AlloFlow's numbered PDF/UA-2 reading-order structure, or switch to Side-by-Side view. Advisory inspection visual — human review remains required.</div>
        ${cardsHtml}
      `,
    });
    writeIfNeeded('XRAY_BEFORE_AFTER.html', xrayViewerHtml, true);
  }

  return {
    meta,
    toolsCreated: created.length,
    xrayCount: xrayPairs.length,
    cmsDropinCount: cmsCandidates.length,
    hasXray: fs.existsSync(xrayViewerPath) || xrayPairs.length > 0,
    hasCmsPack: fs.existsSync(path.join(cmsDir, 'index.html')) || cmsCandidates.length > 0,
  };
}

function buildCmsDropinPack(showcaseDir, docAudits, opts = {}) {
  const meta = opts.meta || inferShowcaseMeta(showcaseDir);
  const dryRun = Boolean(opts.dryRun);
  const docSubdir = opts.docSubdir || (fs.existsSync(path.join(showcaseDir, 'remediated_documents')) ? 'remediated_documents' : 'docs');
  const cmsDir = path.join(showcaseDir, 'tools', 'NATIVE_HTML_CMS_DROPIN_PACK');
  const limit = opts.limit || 12;
  const cmsCandidates = selectCmsDropinCandidates(docAudits, limit);

  let written = false;
  const dropinEntries = [];
  if (cmsCandidates.length > 0 && (!fs.existsSync(path.join(cmsDir, 'index.html')) || opts.force)) {
    if (!dryRun) fs.mkdirSync(cmsDir, { recursive: true });
    const keepFiles = new Set(['index.html']);
    for (const d of cmsCandidates) {
      const srcHtml = fs.readFileSync(path.join(showcaseDir, d.sub || docSubdir, d.slug, d.webFile), 'utf8');
      const cleanTitle = d.cleanTitle || humanizeDocTitle(d.title, d.slug);
      const dropinFile = `${d.slug}_cms_dropin.html`;
      const dropinHtml = stripForCmsDropin(srcHtml, cleanTitle, opts.orgLabel || meta.displayTitle);
      if (!dryRun) fs.writeFileSync(path.join(cmsDir, dropinFile), dropinHtml, 'utf8');
      keepFiles.add(dropinFile);
      dropinEntries.push({ ...d, title: cleanTitle, dropinFile, dropinHtml });
    }
    if (!dryRun && opts.cleanStale) {
      for (const existing of fs.readdirSync(cmsDir)) {
        if (existing.endsWith('_cms_dropin.html') && !keepFiles.has(existing)) {
          fs.unlinkSync(path.join(cmsDir, existing));
        }
      }
    }
    const cmsCards = dropinEntries.map((e, idx) => `
      <tr data-cms-idx="${idx}">
        <td><strong>${escHtml(e.title)}</strong><br><code>${escHtml(e.slug)}</code> · ${e.words} words</td>
        <td><a class="btn sec" href="${escHtml(e.dropinFile)}">Preview Clean HTML</a></td>
        <td><button type="button" class="btn" data-copy-idx="${idx}">Copy Clean CMS Snippet</button></td>
      </tr>`).join('\n');

    const snippetJson = JSON.stringify(dropinEntries.map((e) => {
      const m = e.dropinHtml.match(/<article\b[\s\S]*?<\/article>/i);
      return m ? m[0] : e.dropinHtml;
    })).replace(/<\//g, '<\\/');

    const cmsIndexHtml = pageShell({
      title: `1-Click Native HTML CMS Drop-In Pack — ${opts.orgLabel || meta.displayTitle}`,
      kicker: `Ready-to-Paste Semantic HTML (${meta.cmsLabel})`,
      subtitle: `${dropinEntries.length} high-priority public documents converted from PDF into zero-JS, mobile-responsive, WCAG-oriented HTML snippets`,
      backHref: '../../index.html',
      allowScript: true,
      bodyHtml: `
        <div class="note" role="note"><strong>1-Click IT Adoption After Human Review:</strong> Publishing concise public guides, calendars, and notices as native semantic HTML instead of PDFs eliminates recurring PDF tagging maintenance and works cleanly on phones and screen readers. Complete human review in the Workbench, click <strong>Copy Clean CMS Snippet</strong>, remove the yellow pre-publish note, and paste into ${escHtml(meta.cmsLabel)}.</div>
        <p id="cms-copy-status" role="status" aria-live="polite" style="font-weight:600;color:#0d6e6e"></p>
        <table>
          <thead><tr><th scope="col">Document</th><th scope="col">Standalone Preview</th><th scope="col">1-Click CMS Copy</th></tr></thead>
          <tbody>${cmsCards}</tbody>
        </table>
      `,
      extraScript: `<script type="application/json" id="allo-cms-snippets">${snippetJson}</script>
<script>(function(){
  try{
    var list=JSON.parse(document.getElementById('allo-cms-snippets').textContent||'[]');
    var status=document.getElementById('cms-copy-status');
    document.querySelectorAll('[data-copy-idx]').forEach(function(btn){
      btn.addEventListener('click',function(){
        var idx=Number(btn.getAttribute('data-copy-idx'));
        var html=list[idx]||'';
        if(!html)return;
        if(navigator.clipboard&&navigator.clipboard.writeText){
          navigator.clipboard.writeText(html).then(function(){
            status.textContent='Copied clean semantic HTML snippet #'+(idx+1)+' ('+html.length.toLocaleString('en-US')+' chars) to clipboard.';
          }).catch(function(){ fallback(html,idx); });
        }else{ fallback(html,idx); }
      });
    });
    function fallback(html,idx){
      var ta=document.createElement('textarea');ta.value=html;ta.style.position='fixed';ta.style.left='-9999px';
      document.body.appendChild(ta);ta.select();
      try{document.execCommand('copy');status.textContent='Copied clean HTML snippet #'+(idx+1)+' via clipboard fallback.';}
      catch(_){status.textContent='Open the Preview Clean HTML link and copy source directly.';}
      document.body.removeChild(ta);
    }
  }catch(_){}
})();</script>`,
    });
    if (!dryRun) fs.writeFileSync(path.join(cmsDir, 'index.html'), cmsIndexHtml, 'utf8');
    written = true;
  }

  return { entries: dropinEntries.length ? dropinEntries : cmsCandidates, written };
}

module.exports = {
  buildUniversalToolsPack,
  buildCmsDropinPack,
  inferShowcaseMeta,
  stripForCmsDropin,
  humanizeDocTitle,
  scoreCmsDropinCandidate,
  selectCmsDropinCandidates,
};
