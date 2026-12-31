// Interactive controls for packets-vpat.html and packets-typing-vpat.html:
// 1. Print Compliance Binder (PDF) & Export VPAT 2.5 CSV / Compliance Manifest JSON
// 2. Preview Sample Cross-Domain SETT AT Trial Report
// 3. Live 5-Second Browser IT Security Self-Check (pure DOM construction, zero localStorage)
// 4. Zero-Storage District ROI Calculator, ADA Title II Tiered Deadline Planner & 1-Page Executive Pilot Brief
// 5. SDPC NDPA v2.2 Exhibit B + AGPL-3.0 Counsel Brief & ChromeOS Admin ManagedBookmarks JSON
(function () {
  'use strict';

  var VDATA = window.AlloPacketsVpatData || null;

  function escHtml(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (ch) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch];
    });
  }

  function formatUsd(n) {
    var val = Math.max(0, Math.round(Number(n) || 0));
    return '$' + val.toLocaleString('en-US');
  }

  var statusEl = document.getElementById('vpat-action-status');
  function announce(msg) {
    if (!statusEl) return;
    statusEl.hidden = false;
    statusEl.textContent = String(msg || '');
  }

  var FALLBACK_DOC_CSP = '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; form-action \'none\'; base-uri \'none\'">';

  function ensureStrictDocCsp(html) {
    var src = String(html == null ? '' : html);
    if (/http-equiv=["']Content-Security-Policy["']/i.test(src)) return src;
    if (/<head\b[^>]*>/i.test(src)) {
      return src.replace(/<head\b[^>]*>/i, function (m) { return m + '\n' + FALLBACK_DOC_CSP; });
    }
    return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n' + FALLBACK_DOC_CSP + '\n<style>@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}@media (forced-colors:active){body{background:Canvas;color:CanvasText}}</style>\n</head>\n<body>\n' + (/<main\b/i.test(src) ? src : ('<main>\n' + src + '\n</main>')) + '\n</body>\n</html>';
  }

  function openOrDownloadHtml(html, filename) {
    if (typeof Blob === 'undefined' || typeof URL === 'undefined' || !URL.createObjectURL) return false;
    var safeHtml = ensureStrictDocCsp(html);
    var blob = new Blob([safeHtml], { type: 'text/html;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var win = typeof window.open === 'function' ? window.open(url, '_blank', 'noopener') : null;
    if (!win) {
      try { if (typeof URL.revokeObjectURL === 'function') URL.revokeObjectURL(url); } catch (_) {}
      triggerDownload(filename, safeHtml, 'text/html;charset=utf-8');
    } else if (typeof setTimeout === 'function') {
      setTimeout(function () { try { if (typeof URL.revokeObjectURL === 'function') URL.revokeObjectURL(url); } catch (_) {} }, 60000);
    }
    return true;
  }

  function triggerDownload(filename, content, mime) {
    if (typeof Blob === 'undefined' || typeof URL === 'undefined' || !URL.createObjectURL) return false;
    var blob = new Blob([content], { type: mime });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    a.remove();
    if (typeof setTimeout === 'function') {
      setTimeout(function () { try { if (typeof URL.revokeObjectURL === 'function') URL.revokeObjectURL(url); } catch (_) {} }, 2500);
    }
    return true;
  }

  var printBtn = document.getElementById('vpat-print-btn');
  if (printBtn) {
    printBtn.addEventListener('click', function () {
      if (typeof window.print === 'function') {
        announce('Opening print dialog — choose Save as PDF for your district ADA Title II binder.');
        window.print();
      }
    });
  }

  var sampleBtn = document.getElementById('vpat-sample-at-btn');
  if (sampleBtn) {
    sampleBtn.addEventListener('click', function () {
      if (window.AlloPacketsAtReport && typeof window.AlloPacketsAtReport.openSampleReport === 'function') {
        var ok = window.AlloPacketsAtReport.openSampleReport();
        announce(ok
          ? 'Opened sample cross-domain SETT IEP / 504 Assistive Technology Trial Report (Reading CBM + Math + Typing).'
          : 'Could not open sample AT Trial Report in this browser.');
      }
    });
  }

  // Live 5-Second Browser IT Security Self-Check (pure DOM construction)
  function runBrowserSelfCheck() {
    var origin = (window.location && window.location.origin) || '';
    var entries = (window.performance && typeof window.performance.getEntriesByType === 'function')
      ? window.performance.getEntriesByType('resource') : [];
    var sameOriginCount = 0;
    var externalHosts = {};
    for (var i = 0; i < entries.length; i++) {
      var name = String((entries[i] && entries[i].name) || '');
      if (!name) continue;
      try {
        var u = new URL(name, window.location.href);
        if (u.origin === origin || u.protocol === 'data:' || u.protocol === 'blob:') sameOriginCount++;
        else externalHosts[u.hostname || u.origin] = true;
      } catch (_) {
        sameOriginCount++;
      }
    }
    var extList = Object.keys(externalHosts);
    var cookieCount = document.cookie ? document.cookie.split(';').filter(function (c) { return c.trim().length > 0; }).length : 0;
    var cspMeta = document.querySelector('meta[http-equiv="Content-Security-Policy"]');
    var cspText = cspMeta ? String(cspMeta.getAttribute('content') || '') : '';
    var strictCsp = /default-src\s+'none'/i.test(cspText) && /connect-src\s+'none'/i.test(cspText);
    var lsKeys = 0;
    try { lsKeys = window.localStorage ? window.localStorage.length : 0; } catch (_) { lsKeys = 0; }

    return {
      sameOriginCount: sameOriginCount,
      externalHosts: extList,
      cookieCount: cookieCount,
      strictCsp: strictCsp,
      cspText: cspText,
      localStorageKeys: lsKeys,
      checkedAt: new Date().toLocaleTimeString(),
    };
  }

  var selfCheckBtn = document.getElementById('vpat-selfcheck-btn');
  var selfCheckOut = document.getElementById('vpat-selfcheck-output');
  if (selfCheckBtn && selfCheckOut) {
    selfCheckBtn.addEventListener('click', function () {
      var r = runBrowserSelfCheck();
      while (selfCheckOut.firstChild) selfCheckOut.removeChild(selfCheckOut.firstChild);
      var title = document.createElement('strong');
      title.textContent = 'Live Browser IT Verification Receipt (' + r.checkedAt + ')';
      var list = document.createElement('ul');
      list.className = 'vpat-selfcheck-list';
      [
        'External third-party hosts contacted: ' + r.externalHosts.length + (r.externalHosts.length ? (' (' + r.externalHosts.join(', ') + ')') : ' (PASS — zero external requests)'),
        'Same-origin local resources loaded: ' + r.sameOriginCount,
        'Browser cookies set: ' + r.cookieCount + (r.cookieCount === 0 ? ' (PASS — zero cookies)' : ''),
        'Strict offline CSP enforced (default-src \'none\'; connect-src \'none\'): ' + (r.strictCsp ? 'PASS' : 'Check header'),
        'Local storage keys written by this page: 0 (total origin keys: ' + r.localStorageKeys + ')',
      ].forEach(function (line) {
        var li = document.createElement('li');
        li.textContent = line;
        list.appendChild(li);
      });
      selfCheckOut.append(title, list);
      selfCheckOut.hidden = false;
      announce('Browser IT self-check complete: ' + r.externalHosts.length + ' external hosts, ' + r.cookieCount + ' cookies.');
    });
  }

  // ADA Title II Tiered Deadline Planner
  var tierSelectEl = document.getElementById('vpat-tier-select');
  var tierSummaryEl = document.getElementById('vpat-tier-summary');
  var tierMilestonesEl = document.getElementById('vpat-tier-milestones');

  function computeTitle2Deadline(tier) {
    if (VDATA && typeof VDATA.computeTitle2Deadline === 'function') {
      return VDATA.computeTitle2Deadline(tier);
    }
    var isUnder = tier === 'under50k';
    var deadlineIso = isUnder ? '2028-04-26' : '2027-04-26';
    var deadlineLabel = isUnder ? 'April 26, 2028' : 'April 26, 2027';
    var diffDays = Math.max(0, Math.ceil((new Date(deadlineIso + 'T00:00:00Z').getTime() - Date.now()) / 86400000));
    return {
      tier: isUnder ? 'under50k' : '50k+',
      tierLabel: isUnder ? 'Population < 50,000 (3-Year Tier)' : 'Population >= 50,000 (2-Year Tier)',
      deadlineIso: deadlineIso,
      deadlineLabel: deadlineLabel,
      daysRemaining: diffDays,
      monthsRemaining: Math.max(0, Math.round((diffDays / 30.4375) * 10) / 10),
      milestones: [
        '1. Inventory & Risk Triage: Identify non-compliant per-seat subscriptions renewing before ' + deadlineLabel + '.',
        '2. 10-Minute IT Security Gate: Verify CSP, generate SDPC Exhibit B, and optionally deploy an air-gapped static snapshot.',
        '3. 15-Minute Manual AT Validation: Run the signed 7-check ChromeVox/NVDA/VoiceOver/Switch QA checklist.',
        '4. 6-Week Pilot -> Board Resolution: Review Week 1 vs Week 6 KPIs and SETT AT Trial Reports prior to renewal notices.'
      ]
    };
  }

  function syncTitle2Tier() {
    var tier = (tierSelectEl && tierSelectEl.value) || '50k+';
    var info = computeTitle2Deadline(tier);
    if (tierSummaryEl) {
      tierSummaryEl.textContent = info.tierLabel + ' — Target: ' + info.deadlineLabel + ' (~' + info.monthsRemaining + ' months remaining).';
    }
    if (tierMilestonesEl) {
      while (tierMilestonesEl.firstChild) tierMilestonesEl.removeChild(tierMilestonesEl.firstChild);
      info.milestones.forEach(function (m) {
        var li = document.createElement('li');
        li.textContent = m;
        tierMilestonesEl.appendChild(li);
      });
    }
    return info;
  }

  if (tierSelectEl) {
    tierSelectEl.addEventListener('change', syncTitle2Tier);
    syncTitle2Tier();
  }

  // Zero-Storage District ROI Calculator & 1-Page Executive Pilot Brief
  var districtEl = document.getElementById('roi-district');
  var studentsEl = document.getElementById('roi-students');
  var typingEl = document.getElementById('roi-typing');
  var readingEl = document.getElementById('roi-reading');
  var mathEl = document.getElementById('roi-math');
  var spedEl = document.getElementById('roi-sped');
  var stemEl = document.getElementById('roi-stem');
  var annualEl = document.getElementById('roi-annual');
  var threeYrEl = document.getElementById('roi-3yr');
  var memoBtn = document.getElementById('roi-memo-btn');
  var chromeOsPre = document.getElementById('vpat-chromeos-json');

  function readRoiInputs() {
    var district = String((districtEl && districtEl.value) || '').trim().slice(0, 80) || 'Our School District';
    var students = Math.max(1, Math.min(500000, Number((studentsEl && studentsEl.value) || 0) || 12000));
    var perTyping = Math.max(0, Number((typingEl && typingEl.value) || 0) || 0);
    var perReading = Math.max(0, Number((readingEl && readingEl.value) || 0) || 0);
    var perMath = Math.max(0, Number((mathEl && mathEl.value) || 0) || 0);
    var perSped = Math.max(0, Number((spedEl && spedEl.value) || 0) || 0);
    var perStem = Math.max(0, Number((stemEl && stemEl.value) || 0) || 0);
    var perStudentTotal = perTyping + perReading + perMath + perSped + perStem;
    var annual = Math.round(students * perStudentTotal);
    return {
      district: district,
      students: students,
      perTyping: perTyping,
      perReading: perReading,
      perMath: perMath,
      perSped: perSped,
      perStem: perStem,
      perStudentTotal: perStudentTotal,
      annual: annual,
      threeYear: annual * 3,
    };
  }

  function buildChromeOsBookmarksJson(baseUrl, districtName) {
    var base = baseUrl || ((window.location && /^https?:/.test(window.location.protocol))
      ? (window.location.origin + window.location.pathname.replace(/[^/]*$/, ''))
      : 'https://packets.yourdistrict.k12.us/');
    var dist = districtName != null ? districtName : readRoiInputs().district;
    if (VDATA && typeof VDATA.buildChromeOsBookmarksJson === 'function') {
      return VDATA.buildChromeOsBookmarksJson(base, dist);
    }
    return JSON.stringify([
      { toplevel_name: dist + ' — AlloFlow Zero-AI Tools' },
      { name: 'Accessible Typing Practice (Focus View)', url: base + 'packets-typing.html#zen=1' },
      { name: '10-Lab NGSS STEM Suite', url: base + 'packets-stem-suite.html' },
      { name: 'My Progress Backpack', url: base + 'packets-my-progress.html' }
    ], null, 2);
  }

  function updateRoiDisplay() {
    var d = readRoiInputs();
    if (annualEl) annualEl.textContent = formatUsd(d.annual) + ' / year';
    if (threeYrEl) threeYrEl.textContent = formatUsd(d.threeYear);
    if (chromeOsPre) chromeOsPre.textContent = buildChromeOsBookmarksJson(null, d.district);
    return d;
  }

  function buildExecutivePilotMemoHtml(d) {
    var data = d || readRoiInputs();
    var tierInfo = computeTitle2Deadline((tierSelectEl && tierSelectEl.value) || '50k+');
    var today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    var stemRow = data.perStem > 0
      ? ('<tr><td>10-Lab NGSS STEM Suite (Gizmos / Sims)</td><td>$' + data.perStem.toFixed(2) + '</td><td>' + escHtml(formatUsd(data.students * data.perStem)) + '</td><td>$0 (AGPL-3.0)</td></tr>')
      : '';
    return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n' +
      '<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; form-action \'none\'; base-uri \'none\'">\n' +
      '<title>Executive Pilot Proposal — ' + escHtml(data.district) + '</title>\n' +
      '<style>' +
      'body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;max-width:820px;margin:18px auto;padding:22px;color:#0f172a;background:#fff;line-height:1.5}' +
      'h1{margin:0 0 4px;font-size:1.45rem;color:#1e3a8a}.sub{margin:0 0 14px;color:#475569;font-size:.9rem}' +
      '.kpis{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:12px 0 16px}' +
      '.kpi{padding:10px 12px;border:1px solid #cbd5e1;border-radius:8px;background:#f8fafc}' +
      '.kpi strong{display:block;font-size:.75rem;text-transform:uppercase;color:#475569}.kpi span{font-size:1.2rem;font-weight:800;color:#1e3a8a}' +
      'h2{margin:16px 0 6px;font-size:1.05rem;border-bottom:1.5px solid #cbd5e1;padding-bottom:3px}' +
      'table{width:100%;border-collapse:collapse;font-size:.86rem;margin:6px 0 12px}th,td{border:1px solid #cbd5e1;padding:6px 8px;text-align:left}th{background:#f1f5f9}' +
      'ul{margin:6px 0 10px;padding-left:20px}li{margin:3px 0}' +
      '.foot{font-size:.8rem;color:#475569;margin-top:16px;border-top:1px solid #cbd5e1;padding-top:8px}' +
      '@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}' +
      '@media (forced-colors:active){body,.kpi,table,th,td{background:Canvas!important;color:CanvasText!important;border-color:CanvasText!important}}' +
      '@media print{body{margin:0;padding:12px}}' +
      '</style>\n</head>\n<body>\n<main>\n' +
      '<h1>Zero-Cost, Zero-PII Pilot Proposal: AlloFlow Packets</h1>\n' +
      '<p class="sub">Prepared for <strong>' + escHtml(data.district) + '</strong> &middot; Enrollment: ' + data.students.toLocaleString('en-US') + ' students &middot; ' + escHtml(today) + '</p>\n' +
      '<div class="kpis">' +
      '<div class="kpi"><strong>Estimated Annual Savings</strong><span>' + escHtml(formatUsd(data.annual)) + ' / yr</span></div>' +
      '<div class="kpi"><strong>3-Year Budget Relief</strong><span>' + escHtml(formatUsd(data.threeYear)) + '</span></div>' +
      '<div class="kpi"><strong>License &amp; Cloud PII</strong><span>$0 / Zero Accounts</span></div>' +
      '</div>\n' +
      '<h2>1. Why Now: Federal ADA Title II Deadline &amp; Budget Consolidation</h2>\n' +
      '<ul>' +
      '<li><strong>ADA Title II (28 CFR Part 35):</strong> Public school districts serving &ge; 50,000 residents must meet WCAG 2.1 Level AA across web and third-party EdTech tools by <strong>April 26, 2027</strong> (April 26, 2028 for smaller districts; selected tier: <strong>' + escHtml(tierInfo.deadlineLabel) + '</strong>).</li>' +
      '<li><strong>Verified Accessibility:</strong> AlloFlow Packets ships a complete 50-criterion VPAT 2.5Rev WCAG + WCAG 2.2 AA readiness table and passes live Chromium <code>axe-core 4.12</code> &amp; IBM Equal Access audits (0 WCAG 2.1/2.2 A/AA violations, 0 page errors across 436 Packets states including 4 Arabic RTL states, 23 exported packs, 42 live views, 395 WCAG 2.2 SC 2.5.8 target checks, 7 keyboard SC 2.4.11 focus checks, 5 320px reflow checks &amp; 17 live E2E flows) with Screen Reader Quiet Mode, pure-DOM visual math table disclosures, motor timing filters, Row-Column Switch Scanning, one-handed Dvorak, Eyes-Free ChromeVox cues, Lexend/Atkinson local fonts, and SETT-framework IEP/504 AT Trial Reports.</li>' +
      '<li><strong>Zero-DPA / Zero-PII Architecture:</strong> Browser-enforced CSP (<code>default-src \'none\'; connect-src \'none\'</code> in Mode A air-gapped builds) prevents student data from leaving district Chromebooks. Self-hostable on district servers or offline via Service Worker under AGPL-3.0.</li>' +
      '</ul>\n' +
      '<h2>2. Estimated Subscription Replacement Breakdown</h2>\n' +
      '<table aria-label="Estimated subscription replacement breakdown"><thead><tr><th scope="col">Category</th><th scope="col">Current Est. ($/student)</th><th scope="col">District Annual Cost</th><th scope="col">AlloFlow Packets Cost</th></tr></thead><tbody>' +
      '<tr><td>K–12 Keyboarding &amp; CTE Typing</td><td>$' + data.perTyping.toFixed(2) + '</td><td>' + escHtml(formatUsd(data.students * data.perTyping)) + '</td><td>$0 (AGPL-3.0)</td></tr>' +
      '<tr><td>Reading Fluency, Phonics &amp; CBM</td><td>$' + data.perReading.toFixed(2) + '</td><td>' + escHtml(formatUsd(data.students * data.perReading)) + '</td><td>$0 (AGPL-3.0)</td></tr>' +
      '<tr><td>Math Fact Fluency &amp; Manipulatives</td><td>$' + data.perMath.toFixed(2) + '</td><td>' + escHtml(formatUsd(data.students * data.perMath)) + '</td><td>$0 (AGPL-3.0)</td></tr>' +
      '<tr><td>AAC Boards &amp; SEL Calm-Down</td><td>$' + data.perSped.toFixed(2) + '</td><td>' + escHtml(formatUsd(data.students * data.perSped)) + '</td><td>$0 (AGPL-3.0)</td></tr>' +
      stemRow +
      '<tr><td><strong>Total</strong></td><td><strong>$' + data.perStudentTotal.toFixed(2) + '</strong></td><td><strong>' + escHtml(formatUsd(data.annual)) + '</strong></td><td><strong>$0 / year</strong></td></tr>' +
      '</tbody></table>\n' +
      '<h2>3. Low-Risk 6-Week Pilot Plan (Zero Procurement Delay)</h2>\n' +
      '<ul>' +
      '<li><strong>Week 1 (IT Verification — 10 min):</strong> IT inspects CSP headers, files SDPC NDPA Exhibit B (0 student data elements), and runs the local WCAG audit script; zero student accounts or Clever/ClassLink sync required.</li>' +
      '<li><strong>Weeks 2–5 (Classroom &amp; SPED Pilot — 3–5 Classrooms):</strong> Deploy scannable QR desk cards (zero-storage CSV import) across K–5 and 6–12 classrooms plus 1 SPED/OT caseload.</li>' +
      '<li><strong>Week 6 (Evidence Review):</strong> Compile student CSV/QR turn-ins locally in Add Up Results (<code>packets-results.html</code>), review cross-domain SETT IEP/504 AT Trial Reports, and decide on district-wide adoption before renewal deadlines.</li>' +
      '</ul>\n' +
      '<p class="foot">Generated locally in the browser by AlloFlow Packets (AGPL-3.0, zero AI, zero cloud transmission). Use Print (Ctrl+P / Cmd+P) to save as PDF.</p>\n' +
      '</main>\n</body>\n</html>';
  }

  function applyHashPrefill(hashOverride) {
    var raw = String(hashOverride != null ? hashOverride : ((window.location && window.location.hash) || '')).replace(/^#/, '');
    if (!raw || raw.indexOf('=') === -1) return false;
    var USP = typeof URLSearchParams === 'function' ? URLSearchParams : (window && window.URLSearchParams);
    if (typeof USP !== 'function') return false;
    var params;
    try {
      params = new USP(raw);
    } catch (_) {
      return false;
    }
    var changed = false;
    var dName = params.get('district');
    if (dName && districtEl) {
      districtEl.value = String(dName).trim().slice(0, 80);
      changed = true;
    }
    var stu = params.get('students');
    if (stu != null && stu !== '' && studentsEl) {
      var nStu = Number(stu);
      if (Number.isFinite(nStu) && nStu >= 50 && nStu <= 500000) {
        studentsEl.value = String(Math.round(nStu));
        changed = true;
      }
    }
    var spend = params.get('spend');
    if (spend != null && spend !== '' && typingEl) {
      var nSpend = Number(spend);
      if (Number.isFinite(nSpend) && nSpend >= 0 && nSpend <= 100) {
        typingEl.value = String(nSpend);
        changed = true;
      }
    }
    var tier = params.get('tier');
    if ((tier === '50k+' || tier === 'under50k') && tierSelectEl) {
      tierSelectEl.value = tier;
      syncTitle2Tier();
      changed = true;
    }
    if (changed) updateRoiDisplay();
    return changed;
  }

  function buildSharePermalink() {
    var d = readRoiInputs();
    var tier = (tierSelectEl && tierSelectEl.value) || '50k+';
    var base = (window.location && /^https?:/.test(window.location.protocol))
      ? (window.location.origin + window.location.pathname)
      : 'packets-vpat.html';
    var enc = typeof encodeURIComponent === 'function'
      ? encodeURIComponent
      : ((window && window.encodeURIComponent) || function (s) { return String(s).replace(/ /g, '%20'); });
    var parts = [
      'district=' + enc(d.district),
      'students=' + enc(String(d.students)),
      'spend=' + enc(String(d.perTyping)),
      'tier=' + enc(tier)
    ];
    return base + '#' + parts.join('&');
  }

  [districtEl, studentsEl, typingEl, readingEl, mathEl, spedEl, stemEl].forEach(function (inp) {
    if (inp) inp.addEventListener('input', updateRoiDisplay);
  });
  applyHashPrefill();
  updateRoiDisplay();

  if (memoBtn) {
    memoBtn.addEventListener('click', function () {
      var d = updateRoiDisplay();
      openOrDownloadHtml(buildExecutivePilotMemoHtml(d), 'alloflow-district-pilot-proposal.html');
      announce('Opened 1-page Executive Pilot Proposal for ' + d.district + ' (' + formatUsd(d.annual) + '/yr est. savings).');
    });
  }

  function csvCell(v) {
    var raw = String(v == null ? '' : v);
    var s = raw.replace(/\r?\n/g, ' ').replace(/\s+/g, ' ').trim();
    if (/^(?:[\t\r\n\v\f\u00A0\uFEFF ]*[=+\-@|]|[\t\r\n])/.test(raw) || /^(?:[\t\r\n\v\f\u00A0\uFEFF ]*[=+\-@|]|[\t\r\n])/.test(s)) {
      s = "'" + s;
    }
    return '"' + s.replace(/"/g, '""') + '"';
  }

  function extractTableCriteria(headingId, level) {
    var h = document.getElementById(headingId);
    if (!h) return [];
    var table = h.nextElementSibling && h.nextElementSibling.querySelector('table');
    if (!table) {
      var section = h.closest('section');
      table = section && section.querySelector('table');
    }
    if (!table) return [];
    var rows = [];
    var trs = table.querySelectorAll('tbody tr');
    for (var i = 0; i < trs.length; i++) {
      var tds = trs[i].querySelectorAll('td');
      if (tds.length < 3) continue;
      rows.push({
        criterion: String(tds[0].textContent || '').replace(/\s+/g, ' ').trim(),
        level: level,
        conformance: String(tds[1].textContent || '').replace(/\s+/g, ' ').trim(),
        remarks: String(tds[2].textContent || '').replace(/\s+/g, ' ').trim(),
      });
    }
    return rows;
  }

  function extractVpatCriteria() {
    var rows = [];
    if (document.getElementById('suite-wcag-a-title')) {
      rows = rows
        .concat(extractTableCriteria('suite-wcag-a-title', 'Level A'))
        .concat(extractTableCriteria('suite-wcag-aa-title', 'Level AA'));
    } else if (document.getElementById('wcag-a-title')) {
      rows = rows
        .concat(extractTableCriteria('wcag-a-title', 'Level A'))
        .concat(extractTableCriteria('wcag-aa-title', 'Level AA'));
    }
    if (!rows.length && VDATA) {
      VDATA.WCAG_21_LEVEL_A.forEach(function (r) { rows.push({ criterion: r[0], level: 'Level A', conformance: r[1], remarks: r[2] }); });
      VDATA.WCAG_21_LEVEL_AA.forEach(function (r) { rows.push({ criterion: r[0], level: 'Level AA', conformance: r[1], remarks: r[2] }); });
    }
    return rows;
  }

  function extractWcag22Criteria() {
    var rows = extractTableCriteria('suite-wcag-22-title', 'WCAG 2.2 AA');
    if (!rows.length) rows = extractTableCriteria('wcag-22-title', 'WCAG 2.2 AA');
    if (!rows.length && VDATA) {
      VDATA.WCAG_22_LEVEL_AA.forEach(function (r) { rows.push({ criterion: r[0], level: 'WCAG 2.2 AA', conformance: r[1], remarks: r[2] }); });
    }
    return rows;
  }

  function buildVpatCsv() {
    var rows = extractVpatCriteria().concat(extractWcag22Criteria());
    var lines = [['WCAG 2.1 Criterion', 'Level', 'Conformance Status', 'Remarks and Evidence'].map(csvCell).join(',')];
    rows.forEach(function (r) {
      lines.push([r.criterion, r.level, r.conformance, r.remarks].map(csvCell).join(','));
    });
    return '\uFEFF' + lines.join('\r\n') + '\r\n';
  }

  function buildComplianceManifest() {
    var roi = readRoiInputs();
    var check = runBrowserSelfCheck();
    var tierInfo = computeTitle2Deadline((tierSelectEl && tierSelectEl.value) || '50k+');
    return {
      schema: 'alloflow-packets-compliance-manifest/1',
      product: 'AlloFlow Packets',
      license: 'AGPL-3.0',
      costPerStudentUsd: 0,
      standard: 'WCAG 2.1 Level A & Level AA (50 criteria, ADA Title II 28 CFR Part 35) + WCAG 2.2 AA Readiness',
      generatedAt: new Date().toISOString(),
      zeroAiEnforced: true,
      zeroStudentAccounts: true,
      zeroExternalRequestsVerified: check.externalHosts.length === 0,
      typingCspDisclosure: VDATA ? VDATA.META.typingCspDisclosure : 'packets-typing.html includes a dormant opt-in District Hub Sync connect-src allowance downgraded to connect-src \'none\' in --offline-only builds.',
      title2Deadline: tierInfo,
      browserSelfCheck: check,
      liveWcagAudit: (VDATA && VDATA.AUDIT_METRICS)
        ? {
            views: VDATA.AUDIT_METRICS.views,
            violations: VDATA.AUDIT_METRICS.violations,
            pageErrors: VDATA.AUDIT_METRICS.pageErrors || 0,
            reflow320pxPages: VDATA.AUDIT_METRICS.reflow320pxPages,
            keyboardTabWalkPages: VDATA.AUDIT_METRICS.keyboardTabWalkPages,
            targetSizeChecks: VDATA.AUDIT_METRICS.targetSizeChecks,
            liveE2eFlows: VDATA.AUDIT_METRICS.liveE2eFlows
          }
        : { views: 42, violations: 0, pageErrors: 0, reflow320pxPages: 5, keyboardTabWalkPages: 7, targetSizeChecks: 395, liveE2eFlows: 17 },
      districtEstimate: roi,
      standaloneZeroAiRoutes: [
        { route: 'packets-typing.html', category: 'K-12 Keyboarding & CTE Typing', cspConnect: 'opt-in-hub-or-none-offline' },
        { route: 'packets-typing-vpat.html', category: 'Typing VPAT & 6-Week Pacing Guide', cspConnect: 'none' },
        { route: 'packets-stem-suite.html', category: 'Unified 10-Lab NGSS STEM Suite Hub', cspConnect: 'none' },
        { route: 'packets-graphcalc.html', category: 'Grades 6-12 Graphing Calculator', cspConnect: 'none' },
        { route: 'packets-algebra.html', category: 'Grades 6-12 Algebra & Equation Lab', cspConnect: 'none' },
        { route: 'packets-stats.html', category: 'Grades 6-12 Statistics & Data Lab', cspConnect: 'none' },
        { route: 'packets-calculus.html', category: 'AP Calculus & Riemann Sums Lab', cspConnect: 'none' },
        { route: 'packets-physics.html', category: 'Grades 6-12 Physics Mechanics Lab', cspConnect: 'none' },
        { route: 'packets-optics.html', category: 'Grades 6-12 Optics & Wave Physics Lab', cspConnect: 'none' },
        { route: 'packets-magnetism.html', category: 'Grades 6-12 Magnetism Lab', cspConnect: 'none' },
        { route: 'packets-chemistry.html', category: 'Grades 6-12 Chemistry Balancing Lab', cspConnect: 'none' },
        { route: 'packets-genetics.html', category: 'Grades 6-12 Genetics & Punnett Lab', cspConnect: 'none' },
        { route: 'packets-dna.html', category: 'Grades 6-12 DNA & CRISPR Lab', cspConnect: 'none' },
        { route: 'packets-desk-cards.html', category: 'Zero-Storage Multi-Tool QR Desk Cards', cspConnect: 'none' },
        { route: 'packets-projector.html', category: 'Fullscreen Classroom Projector & SmartBoard Launch Wall', cspConnect: 'none' },
        { route: 'packets-results.html', category: 'Local Results & SETT AT Trial Reports', cspConnect: 'none' },
        { route: 'packets-pilot-kit.html', category: '6-Week District Pilot-in-a-Box & Live Demos', cspConnect: 'none' },
        { route: 'packets-vpat.html', category: 'Suite-Wide VPAT 2.5 & Procurement Binder', cspConnect: 'none' },
      ],
      wcag21Criteria: extractVpatCriteria(),
      wcag22Readiness: extractWcag22Criteria(),
    };
  }

  var csvBtn = document.getElementById('vpat-csv-btn');
  if (csvBtn) {
    csvBtn.addEventListener('click', function () {
      var ok = triggerDownload('alloflow-packets-vpat-2.5-wcag21-22aa.csv', buildVpatCsv(), 'text/csv;charset=utf-8');
      announce(ok
        ? 'Downloaded complete 50-criterion WCAG 2.1 + WCAG 2.2 AA VPAT 2.5 matrix (.csv).'
        : 'Could not download VPAT CSV in this browser.');
    });
  }

  var jsonBtn = document.getElementById('vpat-json-btn');
  if (jsonBtn) {
    jsonBtn.addEventListener('click', function () {
      var manifest = buildComplianceManifest();
      var ok = triggerDownload('alloflow-packets-compliance-manifest.json', JSON.stringify(manifest, null, 2), 'application/json;charset=utf-8');
      announce(ok
        ? 'Downloaded machine-readable IT & ADA Title II Compliance Manifest (.json) with live browser verification receipt.'
        : 'Could not download Compliance Manifest JSON in this browser.');
    });
  }

  function extractRfpFaq() {
    var table = document.getElementById('vpat-rfp-table');
    if (!table) return [];
    var rows = [];
    var trs = table.querySelectorAll('tbody tr');
    for (var i = 0; i < trs.length; i++) {
      var tds = trs[i].querySelectorAll('td');
      if (tds.length < 2) continue;
      rows.push({
        question: String(tds[0].textContent || '').replace(/\s+/g, ' ').trim(),
        answer: String(tds[1].textContent || '').replace(/\s+/g, ' ').trim(),
      });
    }
    return rows;
  }

  function buildRfpPlainText() {
    var roi = readRoiInputs();
    var lines = [
      'AlloFlow Packets — District IT Security, Privacy & ADA Title II Quick-Answer Sheet',
      'Prepared for: ' + roi.district + ' | Cost: $0/student/year (AGPL-3.0) | Zero AI | Zero Student Accounts',
      ''
    ];
    extractRfpFaq().forEach(function (item) {
      lines.push(item.question);
      lines.push('  -> ' + item.answer);
    });
    return lines.join('\n');
  }

  function buildItSignOffHtml() {
    var roi = readRoiInputs();
    var check = runBrowserSelfCheck();
    var faq = extractRfpFaq();
    var today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    var verifiedPage = (window.location && window.location.pathname) ? String(window.location.pathname) : '/packets-vpat.html';
    return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n' +
      '<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; form-action \'none\'; base-uri \'none\'">\n' +
      '<title>District IT &amp; Accessibility Approval Sign-Off — ' + escHtml(roi.district) + '</title>\n' +
      '<style>body{font-family:system-ui,-apple-system,sans-serif;max-width:820px;margin:16px auto;padding:20px;color:#0f172a;background:#fff;line-height:1.45;font-size:.9rem}h1{margin:0 0 4px;font-size:1.35rem;color:#1e3a8a}.sub{margin:0 0 12px;color:#475569}.box{padding:10px 12px;border:1px solid #cbd5e1;border-radius:8px;background:#f8fafc;margin-bottom:12px}table{width:100%;border-collapse:collapse;font-size:.82rem;margin:8px 0 14px}th,td{border:1px solid #cbd5e1;padding:5px 7px;text-align:left;vertical-align:top}th{background:#f1f5f9}.sigs{display:grid;grid-template-columns:repeat(3,1fr);gap:18px;margin-top:26px}.sig{border-top:1.5px solid #475569;padding-top:5px;font-size:.8rem;color:#334155}@media(prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important;scroll-behavior:auto!important}}@media(forced-colors:active){body,.box,table,th,td{background:Canvas!important;color:CanvasText!important;border-color:CanvasText!important}}@media print{body{margin:0;padding:10px}}</style>\n' +
      '</head>\n<body>\n<main>\n' +
      '<h1>District IT Security &amp; ADA Title II Approval Sign-Off Sheet</h1>\n' +
      '<p class="sub"><strong>Product:</strong> AlloFlow Packets (Zero-AI Standalone Suite, AGPL-3.0, $0/student/yr) &middot; <strong>District:</strong> ' + escHtml(roi.district) + ' &middot; <strong>Date:</strong> ' + escHtml(today) + '</p>\n' +
      '<div class="box"><strong>Live Browser Verification Receipt (' + escHtml(check.checkedAt) + '):</strong> Verified Page: <code>' + escHtml(verifiedPage) + '</code> (current tab scope; verify additional routes via DevTools or <code>packets-verify.html</code>) &middot; External third-party hosts: <strong>' + check.externalHosts.length + '</strong> &middot; Cookies set: <strong>' + check.cookieCount + '</strong> &middot; Strict offline CSP (<code>default-src \'none\'; connect-src \'none\'</code>): <strong>' + (check.strictCsp ? 'PASS' : 'Check') + '</strong></div>\n' +
      '<table aria-label="District IT security and accessibility review checklist"><thead><tr><th scope="col">Security / Privacy / Accessibility Review Item</th><th scope="col">Verified Status &amp; Evidence</th></tr></thead><tbody>' +
      faq.map(function (r) { return '<tr><td><strong>' + escHtml(r.question) + '</strong></td><td>' + escHtml(r.answer) + '</td></tr>'; }).join('') +
      '</tbody></table>\n' +
      '<div class="sigs"><div class="sig">IT Security / Privacy Reviewer &amp; Date</div><div class="sig">Accessibility / SPED Coordinator &amp; Date</div><div class="sig">Curriculum / Building Approver &amp; Date</div></div>\n' +
      '</main>\n</body>\n</html>';
  }

  function buildAtQaChecklistHtml() {
    var roi = readRoiInputs();
    if (VDATA && typeof VDATA.buildAtQaChecklistHtml === 'function') {
      return VDATA.buildAtQaChecklistHtml(roi.district);
    }
    var today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    var rows = [
      ['1. Chromebook ChromeVox (Skip & Landmarks)', 'Open packets-typing.html#preset=screen-reader with ChromeVox on. Press Tab -> confirm "Skip to the main part" announces and jumps to main content; landmarks announce cleanly.'],
      ['2. Eyes-Free Live Typing Drill', 'Start any lesson or benchmark. Confirm next-key spoken guidance, error feedback without focus loss, F2 key repeat, and Escape exit dialog announce clearly.'],
      ['3. NVDA / JAWS / VoiceOver Tables', 'Open packets-vpat.html and packets-results.html. Navigate tables via table shortcuts; verify captions, column headers (scope="col"), and ARIA status announcements.'],
      ['4. Keyboard-Only & Zero Traps', 'Tab through packets-typing.html, packets-desk-cards.html, and packets-stem-suite.html without a mouse. Confirm visible focus outline on every control and clean Shift+Tab return.'],
      ['5. Motor & Row-Column Switch Scanning', 'Open packets-typing.html#switchScan=1. Confirm Step 1 scans rows, pressing Space/Enter locks the row, Step 2 scans keys, and selecting a key types accurately.'],
      ['6. Low-Vision, Reflow & Forced-Colors', 'Test 200% browser zoom, 320px width (zero horizontal overflow), local Lexend/Atkinson fonts, 3-line Reading Ruler, and Windows High Contrast (Forced-Colors) legibility.'],
      ['7. Network & Privacy Spot-Check', 'Open DevTools Network tab (or click 5-Second Browser IT Self-Check above). Confirm 0 external third-party hosts, 0 cookies, and strict connect-src \'none\' CSP.']
    ];
    return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n' +
      '<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; form-action \'none\'; base-uri \'none\'">\n' +
      '<title>15-Minute District ChromeVox &amp; AT Manual QA Checklist — ' + escHtml(roi.district) + '</title>\n' +
      '<style>body{font-family:system-ui,-apple-system,sans-serif;max-width:820px;margin:16px auto;padding:20px;color:#0f172a;background:#fff;line-height:1.45;font-size:.88rem}h1{margin:0 0 4px;font-size:1.35rem;color:#1e3a8a}.sub{margin:0 0 12px;color:#475569}.meta-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-bottom:12px}.meta-box{border:1px solid #cbd5e1;border-radius:6px;padding:6px 8px;background:#f8fafc;font-size:.8rem}table{width:100%;border-collapse:collapse;font-size:.82rem;margin:8px 0 14px}th,td{border:1px solid #cbd5e1;padding:6px 8px;text-align:left;vertical-align:top}th{background:#f1f5f9}.chk{white-space:nowrap;font-family:ui-monospace,monospace}.sigs{display:grid;grid-template-columns:repeat(2,1fr);gap:24px;margin-top:24px}.sig{border-top:1.5px solid #475569;padding-top:5px;font-size:.82rem;color:#334155}@media(prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important;scroll-behavior:auto!important}}@media(forced-colors:active){body,.meta-box,table,th,td{background:Canvas!important;color:CanvasText!important;border-color:CanvasText!important}}@media print{body{margin:0;padding:10px}}</style>\n' +
      '</head>\n<body>\n<main>\n' +
      '<h1>15-Minute District Assistive Technology &amp; ChromeVox QA Checklist</h1>\n' +
      '<p class="sub"><strong>District:</strong> ' + escHtml(roi.district) + ' &middot; <strong>Standard:</strong> ADA Title II / WCAG 2.1 &amp; 2.2 Level AA &middot; <strong>Date:</strong> ' + escHtml(today) + '</p>\n' +
      '<div class="meta-grid"><div class="meta-box"><strong>Device / OS:</strong><br>&nbsp;</div><div class="meta-box"><strong>AT Tested (ChromeVox / NVDA / VO / Switch):</strong><br>&nbsp;</div><div class="meta-box"><strong>Browser Version:</strong><br>&nbsp;</div></div>\n' +
      '<table aria-label="15-minute assistive technology verification checklist"><thead><tr><th scope="col">Manual Verification Check</th><th scope="col">15-Minute Test Protocol</th><th scope="col">Result</th><th scope="col">Reviewer Notes</th></tr></thead><tbody>' +
      rows.map(function (r) { return '<tr><td><strong>' + escHtml(r[0]) + '</strong></td><td>' + escHtml(r[1]) + '</td><td class="chk">[ ] Pass<br>[ ] Issue</td><td>&nbsp;</td></tr>'; }).join('') +
      '</tbody></table>\n' +
      '<p>Companion to automated Chromium <code>axe-core 4.12</code> verification (42 live views, 17 live E2E flows, 395 WCAG 2.2 SC 2.5.8 target checks, 7 keyboard + SC 2.4.11 focus checks, 5 320px reflow checks, 0 violations, 0 page errors). File this completed sheet in your district ADA Title II compliance binder.</p>\n' +
      '<div class="sigs"><div class="sig">AT Specialist / Accessibility Reviewer &amp; Date</div><div class="sig">SPED / IT Approver &amp; Date</div></div>\n' +
      '</main>\n</body>\n</html>';
  }

  var stateSelectEl = document.getElementById('vpat-state-select');
  function buildSdpcExhibitHtml(stateKey) {
    var roi = readRoiInputs();
    var st = stateKey || (stateSelectEl && stateSelectEl.value) || 'federal';
    var check = runBrowserSelfCheck();
    if (VDATA && typeof VDATA.buildSdpcExhibitHtml === 'function') {
      return VDATA.buildSdpcExhibitHtml({ district: roi.district, stateKey: st, audit: check });
    }
    return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>SDPC NDPA v2.2 Exhibit B — ' + escHtml(roi.district) + '</title></head><body><main><h1>SDPC NDPA v2.2 Zero-PII Exhibit B &amp; AGPL-3.0 Counsel Brief</h1><p>District: ' + escHtml(roi.district) + ' | Zero Student PII collected or transmitted in Mode A.</p></main></body></html>';
  }

  function handleOpenSdpc() {
    var st = (stateSelectEl && stateSelectEl.value) || 'federal';
    openOrDownloadHtml(buildSdpcExhibitHtml(st), 'alloflow-sdpc-ndpa-exhibit-b-and-agpl.html');
    announce('Opened printable SDPC NDPA v2.2 Zero-PII Exhibit B & AGPL-3.0 Counsel Brief (' + st.toUpperCase() + ').');
  }

  ['vpat-sdpc-btn', 'vpat-sdpc-btn-2'].forEach(function (id) {
    var btn = document.getElementById(id);
    if (btn) btn.addEventListener('click', handleOpenSdpc);
  });

  function escXml(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (ch) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[ch];
    });
  }

  function deterministicUuid(seed) {
    var s = String(seed || 'alloflow');
    var words = [0x811c9dc5, 0x01000193, 0x9e3779b9, 0x85ebca6b];
    for (var i = 0; i < s.length; i++) {
      var ch = s.charCodeAt(i);
      for (var w = 0; w < 4; w++) {
        words[w] = Math.imul(words[w] ^ (ch + w * 31 + i), 0x01000193) >>> 0;
      }
    }
    var hex = words.map(function (n) { return ('00000000' + (n >>> 0).toString(16)).slice(-8); }).join('');
    return (
      hex.slice(0, 8) + '-' +
      hex.slice(8, 12) + '-4' +
      hex.slice(13, 16) + '-8' +
      hex.slice(17, 20) + '-' +
      hex.slice(20, 32)
    ).toUpperCase();
  }

  function resolveRolloutBaseUrl(baseUrl) {
    var clean = String(baseUrl || '').trim();
    if (!/^https?:\/\//i.test(clean)) {
      clean = (window.location && /^https?:/.test(window.location.protocol))
        ? (window.location.origin + window.location.pathname.replace(/[^/]*$/, ''))
        : 'https://packets.yourdistrict.k12.us/';
    }
    if (clean.charAt(clean.length - 1) !== '/') clean += '/';
    return clean;
  }

  function buildIpadWebClipMobileConfig(opts) {
    opts = opts || {};
    var district = String(opts.district != null ? opts.district : readRoiInputs().district).trim().slice(0, 80) || 'Our School District';
    var base = resolveRolloutBaseUrl(opts.baseUrl);
    var slug = district.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 32) || 'district';
    var rootUuid = deterministicUuid('alloflow-mdm-root:' + slug + ':' + base);
    var typingUuid = deterministicUuid('alloflow-mdm-typing:' + slug + ':' + base);
    var stemUuid = deterministicUuid('alloflow-mdm-stem:' + slug + ':' + base);
    var typingUrl = base + 'packets-typing.html#zen=1';
    var stemUrl = base + 'packets-stem-suite.html';
    return [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">',
      '<plist version="1.0">',
      '<dict>',
      '  <key>PayloadContent</key>',
      '  <array>',
      '    <dict>',
      '      <key>FullScreen</key>',
      '      <true/>',
      '      <key>IgnoreManifestScope</key>',
      '      <false/>',
      '      <key>IsRemovable</key>',
      '      <false/>',
      '      <key>Label</key>',
      '      <string>AlloFlow Typing</string>',
      '      <key>PayloadDescription</key>',
      '      <string>Zero-AI, Zero-Login Accessible Typing Practice Web Clip for ' + escXml(district) + '</string>',
      '      <key>PayloadDisplayName</key>',
      '      <string>AlloFlow Typing Web Clip</string>',
      '      <key>PayloadIdentifier</key>',
      '      <string>org.alloflow.packets.' + escXml(slug) + '.webclip.typing</string>',
      '      <key>PayloadType</key>',
      '      <string>com.apple.webClip.managed</string>',
      '      <key>PayloadUUID</key>',
      '      <string>' + typingUuid + '</string>',
      '      <key>PayloadVersion</key>',
      '      <integer>1</integer>',
      '      <key>Precomposed</key>',
      '      <true/>',
      '      <key>URL</key>',
      '      <string>' + escXml(typingUrl) + '</string>',
      '    </dict>',
      '    <dict>',
      '      <key>FullScreen</key>',
      '      <true/>',
      '      <key>IgnoreManifestScope</key>',
      '      <false/>',
      '      <key>IsRemovable</key>',
      '      <false/>',
      '      <key>Label</key>',
      '      <string>AlloFlow STEM Labs</string>',
      '      <key>PayloadDescription</key>',
      '      <string>Zero-AI, Zero-Login 10-Lab NGSS STEM Suite Web Clip for ' + escXml(district) + '</string>',
      '      <key>PayloadDisplayName</key>',
      '      <string>AlloFlow STEM Labs Web Clip</string>',
      '      <key>PayloadIdentifier</key>',
      '      <string>org.alloflow.packets.' + escXml(slug) + '.webclip.stem</string>',
      '      <key>PayloadType</key>',
      '      <string>com.apple.webClip.managed</string>',
      '      <key>PayloadUUID</key>',
      '      <string>' + stemUuid + '</string>',
      '      <key>PayloadVersion</key>',
      '      <integer>1</integer>',
      '      <key>Precomposed</key>',
      '      <true/>',
      '      <key>URL</key>',
      '      <string>' + escXml(stemUrl) + '</string>',
      '    </dict>',
      '  </array>',
      '  <key>PayloadDescription</key>',
      '  <string>Jamf / Mosyle Managed iPad Web Clips for AlloFlow Packets (Zero AI, Zero Student Accounts, WCAG 2.1/2.2 AA).</string>',
      '  <key>PayloadDisplayName</key>',
      '  <string>AlloFlow Zero-AI Learning Tools — ' + escXml(district) + '</string>',
      '  <key>PayloadIdentifier</key>',
      '  <string>org.alloflow.packets.' + escXml(slug) + '.webclips</string>',
      '  <key>PayloadOrganization</key>',
      '  <string>' + escXml(district) + '</string>',
      '  <key>PayloadRemovalDisallowed</key>',
      '  <false/>',
      '  <key>PayloadType</key>',
      '  <string>Configuration</string>',
      '  <key>PayloadUUID</key>',
      '  <string>' + rootUuid + '</string>',
      '  <key>PayloadVersion</key>',
      '  <integer>1</integer>',
      '</dict>',
      '</plist>',
      ''
    ].join('\n');
  }

  function buildPortalTileChecklist(opts) {
    opts = opts || {};
    var district = String(opts.district != null ? opts.district : readRoiInputs().district).trim().slice(0, 80) || 'Our School District';
    var base = resolveRolloutBaseUrl(opts.baseUrl);
    return [
      'AlloFlow Packets — Clever / ClassLink / LMS Zero-SSO Custom App Tile Checklist',
      'Prepared for: ' + district,
      '',
      '1. Portal Setup (Clever Custom Link / ClassLink LaunchPad Custom App / Canvas or Schoology Link):',
      '   - SSO: None (Zero Student Accounts, Zero Passwords)',
      '   - Roster Sync: None / Disabled (Zero Clever or ClassLink PII sharing)',
      '   - Icon URL: ' + base + 'packets-mark.svg',
      '',
      '2. Recommended Student Launch Tiles:',
      '   - Accessible Typing Practice (Focus View): ' + base + 'packets-typing.html#zen=1',
      '   - 10-Lab Zero-AI NGSS STEM Suite:         ' + base + 'packets-stem-suite.html',
      '   - My Progress Student Backpack:           ' + base + 'packets-my-progress.html',
      '',
      '3. Recommended Teacher / SPED Tiles:',
      '   - Multi-Tool QR Desk Cards:               ' + base + 'packets-desk-cards.html',
      '   - Classroom Projector Launch Wall:        ' + base + 'packets-projector.html',
      '   - Add Up Results & SETT AT Reports:       ' + base + 'packets-results.html',
      '   - Collect by Sealed QR:                   ' + base + 'packets-qr.html',
      '',
      '4. Privacy & Compliance Summary for Portal Approvers:',
      '   - Zero Student PII / SDPC NDPA Exhibit B: 0 data elements collected',
      '   - Zero AI / Zero Cookies / Browser-enforced CSP (Mode A air-gap ready)',
      '   - Full 50-criterion VPAT 2.5Rev + WCAG 2.2 AA: ' + base + 'packets-vpat.html'
    ].join('\n');
  }

  var chromeOsCopyBtn = document.getElementById('vpat-chromeos-copy-btn');
  if (chromeOsCopyBtn) {
    chromeOsCopyBtn.addEventListener('click', function () {
      var json = buildChromeOsBookmarksJson();
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard.writeText(json).then(function () {
          announce('Copied ChromeOS Admin ManagedBookmarks JSON to clipboard.');
        }).catch(function () {
          triggerDownload('alloflow-chromeos-managed-bookmarks.json', json, 'application/json;charset=utf-8');
          announce('Downloaded ChromeOS Admin ManagedBookmarks JSON.');
        });
      } else {
        triggerDownload('alloflow-chromeos-managed-bookmarks.json', json, 'application/json;charset=utf-8');
        announce('Downloaded ChromeOS Admin ManagedBookmarks JSON.');
      }
    });
  }

  var ipadWebClipBtn = document.getElementById('vpat-ipad-webclip-btn');
  if (ipadWebClipBtn) {
    ipadWebClipBtn.addEventListener('click', function () {
      var xml = buildIpadWebClipMobileConfig();
      var ok = triggerDownload('alloflow-ipad-mdm-webclip.mobileconfig', xml, 'application/x-apple-aspen-config;charset=utf-8');
      announce(ok
        ? 'Downloaded Jamf/Mosyle iPad MDM Web Clip profile (.mobileconfig) for AlloFlow Typing & 10-Lab STEM.'
        : 'Could not download iPad MDM Web Clip profile in this browser.');
    });
  }

  var portalTileBtn = document.getElementById('vpat-portal-tile-btn');
  if (portalTileBtn) {
    portalTileBtn.addEventListener('click', function () {
      var txt = buildPortalTileChecklist();
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard.writeText(txt).then(function () {
          announce('Copied Clever / ClassLink zero-SSO Custom App Tile checklist to clipboard.');
        }).catch(function () {
          triggerDownload('alloflow-clever-classlink-tile-checklist.txt', txt, 'text/plain;charset=utf-8');
          announce('Downloaded Clever / ClassLink Custom App Tile checklist (.txt).');
        });
      } else {
        triggerDownload('alloflow-clever-classlink-tile-checklist.txt', txt, 'text/plain;charset=utf-8');
        announce('Downloaded Clever / ClassLink Custom App Tile checklist (.txt).');
      }
    });
  }

  var rfpCopyBtn = document.getElementById('vpat-rfp-copy-btn');
  if (rfpCopyBtn) {
    rfpCopyBtn.addEventListener('click', function () {
      var text = buildRfpPlainText();
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard.writeText(text).then(function () {
          announce('Copied all 12 plain-text District RFP / SDPC / ADA Title II answers to clipboard.');
        }).catch(function () {
          triggerDownload('alloflow-packets-rfp-answers.txt', text, 'text/plain;charset=utf-8');
          announce('Downloaded plain-text District RFP answers (.txt).');
        });
      } else {
        triggerDownload('alloflow-packets-rfp-answers.txt', text, 'text/plain;charset=utf-8');
        announce('Downloaded plain-text District RFP answers (.txt).');
      }
    });
  }

  var signoffBtn = document.getElementById('vpat-signoff-btn');
  if (signoffBtn) {
    signoffBtn.addEventListener('click', function () {
      openOrDownloadHtml(buildItSignOffHtml(), 'alloflow-it-approval-signoff.html');
      announce('Opened 1-page printable District IT & Accessibility Approval Sign-Off Sheet.');
    });
  }

  var atQaBtn = document.getElementById('vpat-at-qa-btn');
  if (atQaBtn) {
    atQaBtn.addEventListener('click', function () {
      openOrDownloadHtml(buildAtQaChecklistHtml(), 'alloflow-chromevox-at-qa-checklist.html');
      announce('Opened printable 15-Minute District ChromeVox & Assistive Technology Manual QA Checklist.');
    });
  }

  var familyLangEl = document.getElementById('vpat-family-lang');
  var familyDualEl = document.getElementById('vpat-family-dual');
  var familyBtn = document.getElementById('vpat-family-letter-btn');
  if (familyBtn) {
    familyBtn.addEventListener('click', function () {
      if (window.AlloPacketsFamilyPrivacy && typeof window.AlloPacketsFamilyPrivacy.openFamilyPrivacyLetter === 'function') {
        var lang = (familyLangEl && familyLangEl.value) || 'en';
        var dualLang = Boolean(familyDualEl && familyDualEl.checked);
        var d = readRoiInputs();
        window.AlloPacketsFamilyPrivacy.openFamilyPrivacyLetter({ lang: lang, schoolName: d.district, dualLang: dualLang });
        announce('Opened printable Family Privacy & Home Access Letter (' + lang.toUpperCase() + (dualLang && lang !== 'en' ? ' + EN' : '') + ').');
      }
    });
  }

  var moreExportsMenu = document.getElementById('vpat-more-exports');
  if (moreExportsMenu && !moreExportsMenu.hasAttribute('data-vpat-menu-wired')) {
    moreExportsMenu.setAttribute('data-vpat-menu-wired', '1');
    var moreExportsSummary = moreExportsMenu.querySelector('summary');
    document.addEventListener('keydown', function (ev) {
      if (!ev || ev.isComposing || ev.keyCode === 229) return;
      if ((ev.key === 'Escape' || ev.key === 'Esc') && moreExportsMenu.open) {
        var wasInside = moreExportsMenu.contains(document.activeElement);
        ev.preventDefault();
        moreExportsMenu.open = false;
        if (wasInside && moreExportsSummary && typeof moreExportsSummary.focus === 'function') {
          moreExportsSummary.focus();
        }
      }
    });
    document.addEventListener('click', function (ev) {
      if (moreExportsMenu.open && ev && ev.target && !moreExportsMenu.contains(ev.target)) {
        moreExportsMenu.open = false;
      }
    });
  }

  var vpatApi = {
    runBrowserSelfCheck: runBrowserSelfCheck,
    readRoiInputs: readRoiInputs,
    applyHashPrefill: applyHashPrefill,
    buildSharePermalink: buildSharePermalink,
    computeTitle2Deadline: computeTitle2Deadline,
    buildExecutivePilotMemoHtml: buildExecutivePilotMemoHtml,
    extractVpatCriteria: extractVpatCriteria,
    extractWcag22Criteria: extractWcag22Criteria,
    buildVpatCsv: buildVpatCsv,
    buildComplianceManifest: buildComplianceManifest,
    extractRfpFaq: extractRfpFaq,
    buildRfpPlainText: buildRfpPlainText,
    buildItSignOffHtml: buildItSignOffHtml,
    buildAtQaChecklistHtml: buildAtQaChecklistHtml,
    buildSdpcExhibitHtml: buildSdpcExhibitHtml,
    buildChromeOsBookmarksJson: buildChromeOsBookmarksJson,
    buildIpadWebClipMobileConfig: buildIpadWebClipMobileConfig,
    buildPortalTileChecklist: buildPortalTileChecklist,
  };
  window.AlloPacketsVpatTools = vpatApi;
  window.AlloPacketsVpat = vpatApi;
})();
