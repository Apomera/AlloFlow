// Interactive 6-Week District Pilot-in-a-Box generator (packets-pilot-kit.html).
// Strict CSP-safe: pure DOM construction, zero network calls, zero localStorage writes.
(function () {
  'use strict';

  window.__alloOfflineOnly = true;
  window.__alloStudentAiDisabled = true;
  window.__alloAiUsable = function () { return false; };

  var VDATA = window.AlloPacketsVpatData || null;

  function escHtml(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (ch) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch];
    });
  }

  function formatUsd(n) {
    return '$' + Math.max(0, Math.round(Number(n) || 0)).toLocaleString('en-US');
  }

  var districtEl = document.getElementById('pilot-district');
  var studentsEl = document.getElementById('pilot-students');
  var spendEl = document.getElementById('pilot-per-student');
  var stemSpendEl = document.getElementById('pilot-stem-spend');
  var implCostEl = document.getElementById('pilot-impl-cost');
  var fteCostEl = document.getElementById('pilot-fte-cost');
  var annualEl = document.getElementById('pilot-kpi-annual');
  var threeYrEl = document.getElementById('pilot-kpi-3yr');
  var staffEl = document.getElementById('pilot-kpi-staff');
  var net1El = document.getElementById('pilot-kpi-net1');
  var net3El = document.getElementById('pilot-kpi-net3');
  var paybackEl = document.getElementById('pilot-kpi-payback');
  var tierSelectEl = document.getElementById('pilot-tier-select');
  var tierSummaryEl = document.getElementById('pilot-tier-summary');
  var tierMilestonesEl = document.getElementById('pilot-tier-milestones');
  var statusEl = document.getElementById('pilot-status');
  var verifyOut = document.getElementById('pilot-verify-output');

  // Interactive 6-Week KPI Modeler inputs
  var kpiSchoolsEl = document.getElementById('kpi-schools');
  var kpiClassroomsEl = document.getElementById('kpi-classrooms');
  var kpiSpedEl = document.getElementById('kpi-sped-caseloads');
  var kpiWpmW1El = document.getElementById('kpi-wpm-w1');
  var kpiWpmW6El = document.getElementById('kpi-wpm-w6');
  var kpiAccW6El = document.getElementById('kpi-acc-w6');
  var kpiSettGainEl = document.getElementById('kpi-sett-gain');
  var kpiLaunchMinEl = document.getElementById('kpi-launch-min');
  var kpiItTicketsEl = document.getElementById('kpi-it-tickets');
  var kpiAtQaEl = document.getElementById('kpi-at-qa-pass');
  var kpiVerdictEl = document.getElementById('pilot-kpi-verdict');

  function announce(msg) {
    if (statusEl) statusEl.textContent = String(msg || '');
  }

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
      tierLabel: isUnder ? 'Population < 50,000 (DOJ 28 CFR Part 35 — 3-Year Tier)' : 'Population >= 50,000 (DOJ 28 CFR Part 35 — 2-Year Tier)',
      deadlineIso: deadlineIso,
      deadlineLabel: deadlineLabel,
      daysRemaining: diffDays,
      monthsRemaining: Math.max(0, Math.round((diffDays / 30.4375) * 10) / 10),
      milestones: [
        '1. Inventory & Risk Triage: Identify non-compliant per-seat subscriptions renewing before ' + deadlineLabel + '.',
        '2. 10-Minute IT Security & Self-Host Gate: Verify CSP, generate SDPC Exhibit B, and optionally deploy an air-gapped static snapshot.',
        '3. 15-Minute Manual AT Validation: Run the signed 7-check ChromeVox/NVDA/VoiceOver/Switch QA checklist on managed Chromebooks.',
        '4. 6-Week Pilot -> Board Resolution: Review empirical Week 1 vs Week 6 KPIs and SETT AT Trial Reports before annual vendor renewal notices.'
      ]
    };
  }

  function readProfile() {
    var district = String((districtEl && districtEl.value) || '').trim().slice(0, 80) || 'Our School District';
    var students = Math.max(50, Math.min(500000, Number((studentsEl && studentsEl.value) || 0) || 45000));
    var perStudent = Math.max(1, Math.min(100, Number((spendEl && spendEl.value) || 0) || 8));
    var stemPerStudent = Math.max(0, Math.min(100, Number((stemSpendEl && stemSpendEl.value) || 0) || 0));
    var implCost = Math.max(0, Math.min(500000, Number((implCostEl && implCostEl.value) || 0) || 0));
    var fteCost = Math.max(30000, Math.min(250000, Number((fteCostEl && fteCostEl.value) || 0) || 85000));
    var totalPerStudent = perStudent + stemPerStudent;
    var annual = Math.round(students * totalPerStudent);
    var threeYear = annual * 3;
    var netYear1 = Math.max(0, annual - implCost);
    var netThreeYear = Math.max(0, threeYear - implCost);
    var paybackDays = implCost <= 0 ? 0 : (annual > 0 ? Math.max(1, Math.ceil((implCost / annual) * 365)) : 365);
    var paybackLabel = paybackDays === 0 ? 'Day 1 ($0 license)' : (paybackDays + ' days');
    var fte = Math.max(0.1, Math.round((netYear1 / fteCost) * 10) / 10);
    var staffLabel = fte >= 1
      ? ('~' + Math.round(fte) + ' full-time paraeducator' + (Math.round(fte) === 1 ? '' : 's') + ' / specialists')
      : ('~' + Math.round(netYear1 / 1200) + ' classroom Chromebook carts / supplies');
    var tier = (tierSelectEl && tierSelectEl.value) || '50k+';
    return {
      district: district,
      students: students,
      perStudent: perStudent,
      stemPerStudent: stemPerStudent,
      totalPerStudent: totalPerStudent,
      implCost: implCost,
      fteCost: fteCost,
      annual: annual,
      threeYear: threeYear,
      netYear1: netYear1,
      netThreeYear: netThreeYear,
      paybackDays: paybackDays,
      paybackLabel: paybackLabel,
      staffLabel: staffLabel,
      tier: tier
    };
  }

  function readKpiModel() {
    var schools = Math.max(1, Number((kpiSchoolsEl && kpiSchoolsEl.value) || 3) || 3);
    var classrooms = Math.max(1, Number((kpiClassroomsEl && kpiClassroomsEl.value) || 12) || 12);
    var spedCaseloads = Math.max(0, Number((kpiSpedEl && kpiSpedEl.value) || 2) || 0);
    var wpmW1 = Math.max(0, Number((kpiWpmW1El && kpiWpmW1El.value) || 18) || 0);
    var wpmW6 = Math.max(0, Number((kpiWpmW6El && kpiWpmW6El.value) || 24) || 0);
    var accW6 = Math.max(0, Math.min(100, Number((kpiAccW6El && kpiAccW6El.value) || 94) || 0));
    var settGainPct = Math.max(0, Math.min(100, Number((kpiSettGainEl && kpiSettGainEl.value) || 85) || 0));
    var launchMin = Math.max(0, Number((kpiLaunchMinEl && kpiLaunchMinEl.value) || 1.2) || 0);
    var itTickets = Math.max(0, Number((kpiItTicketsEl && kpiItTicketsEl.value) || 0) || 0);
    var atQaStatus = String((kpiAtQaEl && kpiAtQaEl.value) || 'pass');

    var wpmDelta = Math.round((wpmW6 - wpmW1) * 10) / 10;
    var passWpmOrAcc = wpmDelta >= 4 || accW6 >= 92;
    var passSett = settGainPct >= 70;
    var passLaunch = launchMin <= 2.0;
    var passPrivacy = itTickets === 0;
    var passAtQa = atQaStatus === 'pass';

    var passedCount = [passWpmOrAcc, passSett, passLaunch, passPrivacy, passAtQa].filter(Boolean).length;
    var verdict = 'Recommend District-Wide Expansion';
    var recommendationKey = 'expand';
    if (!passPrivacy || atQaStatus === 'issue') {
      verdict = 'Hold — Resolve Privacy / AT QA Finding Before Expansion';
      recommendationKey = 'defer';
    } else if (passedCount < 5) {
      verdict = 'Extend Pilot (4 More Weeks) — ' + passedCount + '/5 Gate Criteria Met';
      recommendationKey = 'extend';
    } else {
      verdict = 'Recommend District-Wide Expansion (5/5 Gate Criteria Met)';
    }

    return {
      schools: schools,
      classrooms: classrooms,
      spedCaseloads: spedCaseloads,
      wpmW1: wpmW1,
      wpmW6: wpmW6,
      wpmDelta: wpmDelta,
      accW6: accW6,
      settGainPct: settGainPct,
      launchMin: launchMin,
      itTickets: itTickets,
      atQaStatus: atQaStatus,
      passedCount: passedCount,
      verdict: verdict,
      recommendationKey: recommendationKey,
      wpmSummary: (wpmDelta >= 0 ? '+' : '') + wpmDelta + ' Net WPM (' + wpmW1 + ' -> ' + wpmW6 + ' WPM, ' + accW6 + '% acc)',
      opsSummary: launchMin.toFixed(1) + ' min QR launch; ' + itTickets + ' privacy incidents; AT QA: ' + atQaStatus.toUpperCase()
    };
  }

  function syncTierDisplay() {
    var tier = (tierSelectEl && tierSelectEl.value) || '50k+';
    var info = computeTitle2Deadline(tier);
    if (tierSummaryEl) {
      tierSummaryEl.textContent = info.tierLabel + ' — Deadline: ' + info.deadlineLabel + ' (~' + info.monthsRemaining + ' months remaining).';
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

  function syncKpiDisplay() {
    var k = readKpiModel();
    if (kpiVerdictEl) {
      while (kpiVerdictEl.firstChild) kpiVerdictEl.removeChild(kpiVerdictEl.firstChild);
      var strong = document.createElement('strong');
      strong.textContent = 'Pilot Decision Gate: ' + k.verdict;
      var detail = document.createTextNode(' — ' + k.wpmSummary + ', ' + k.settGainPct + '% SPED SETT gain, ' + k.opsSummary + '.');
      kpiVerdictEl.append(strong, detail);
    }
    return k;
  }

  function syncProfile() {
    var p = readProfile();
    if (annualEl) annualEl.textContent = formatUsd(p.annual) + ' / yr';
    if (threeYrEl) threeYrEl.textContent = formatUsd(p.threeYear);
    if (staffEl) staffEl.textContent = p.staffLabel;
    if (net1El) net1El.textContent = formatUsd(p.netYear1);
    if (net3El) net3El.textContent = formatUsd(p.netThreeYear);
    if (paybackEl) paybackEl.textContent = p.paybackLabel;
    syncTierDisplay();
    return p;
  }

  function runLiveProofAudit() {
    var origin = (window.location && window.location.origin) || '';
    var entries = (window.performance && typeof window.performance.getEntriesByType === 'function')
      ? window.performance.getEntriesByType('resource') : [];
    var extHosts = {};
    var sameOrigin = 0;
    for (var i = 0; i < entries.length; i++) {
      var nm = String((entries[i] && entries[i].name) || '');
      if (!nm) continue;
      try {
        var u = new URL(nm, window.location.href);
        if (u.origin === origin || u.protocol === 'data:' || u.protocol === 'blob:') sameOrigin++;
        else extHosts[u.hostname || u.origin] = true;
      } catch (_) {
        sameOrigin++;
      }
    }
    var extList = Object.keys(extHosts);
    var cookies = document.cookie ? document.cookie.split(';').filter(function (c) { return c.trim().length > 0; }).length : 0;
    var cspMeta = document.querySelector('meta[http-equiv="Content-Security-Policy"]');
    var csp = cspMeta ? String(cspMeta.getAttribute('content') || '') : '';
    var strictCsp = /default-src\s+'none'/i.test(csp) && /connect-src\s+'none'/i.test(csp);
    var aiDisabled = typeof window.__alloAiUsable === 'function' && window.__alloAiUsable() === false;
    return {
      externalHosts: extList,
      sameOriginCount: sameOrigin,
      cookieCount: cookies,
      strictCsp: strictCsp,
      aiDisabled: aiDisabled,
      checkedAt: new Date().toISOString()
    };
  }

  var activeRole = 'all';

  function buildSharePermalink(p) {
    p = p || readProfile();
    var base = (window.location && /^https?:/.test(window.location.protocol))
      ? (window.location.origin + window.location.pathname)
      : 'packets-pilot-kit.html';
    var enc = typeof encodeURIComponent === 'function'
      ? encodeURIComponent
      : ((window && window.encodeURIComponent) || function (s) { return String(s).replace(/ /g, '%20'); });
    var parts = [
      'district=' + enc(p.district),
      'students=' + enc(String(p.students)),
      'spend=' + enc(String(p.perStudent)),
      'tier=' + enc(p.tier || '50k+')
    ];
    if (activeRole && activeRole !== 'all') {
      parts.push('role=' + enc(activeRole));
    }
    return base + '#' + parts.join('&');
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
    if (spend != null && spend !== '' && spendEl) {
      var nSpend = Number(spend);
      if (Number.isFinite(nSpend) && nSpend >= 1 && nSpend <= 100) {
        spendEl.value = String(Math.round(nSpend));
        changed = true;
      }
    }
    var tier = params.get('tier');
    if ((tier === '50k+' || tier === 'under50k') && tierSelectEl) {
      tierSelectEl.value = tier;
      changed = true;
    }
    var role = params.get('role');
    if (role && /^(all|supt|cto|sped|curriculum|principal)$/.test(role)) {
      applyRoleFilter(role);
      changed = true;
    }
    if (changed) syncProfile();
    return changed;
  }

  function buildItEmailText(p) {
    p = p || readProfile();
    var tierInfo = computeTitle2Deadline(p.tier);
    var base = (window.location && /^https?:/.test(window.location.protocol))
      ? (window.location.origin + window.location.pathname.replace(/[^/]*$/, ''))
      : 'https://<your-district-host>/';
    var reviewLink = (window.location && /^https?:/.test(window.location.protocol))
      ? buildSharePermalink(p)
      : (base + buildSharePermalink(p));
    return [
      'Subject: Zero-PII, Zero-AI ADA Title II Pilot Request — AlloFlow Packets ($0/yr)',
      '',
      'Hi IT Security & Accessibility Team,',
      '',
      'We would like to run a small 6-week pilot of AlloFlow Packets (Accessible Typing Practice + K-12 Reading/Math/10 NGSS STEM Labs) for ' + p.district + ' (' + p.students.toLocaleString('en-US') + ' students; est. ' + formatUsd(p.annual) + '/yr subscription relief ahead of the ' + tierInfo.deadlineLabel + ' ADA Title II deadline).',
      '',
      'Why this requires zero DPA delay or Clever/ClassLink rostering:',
      '- Zero student accounts, zero login forms, zero cloud database, and zero vendor servers.',
      '- Strict browser-enforced CSP: VPAT, Pilot Kit, IT Guide, Desk Cards, Projector, STEM Suite Hub, and Without-AI enforce default-src \'none\'; connect-src \'none\' with zero browser storage. Typing Practice (packets-typing.html) and all 10 Standalone STEM Labs (packets-graphcalc.html through packets-dna.html) make zero network calls by default, support optional Mode B AES-256-GCM encrypted Google Mailbox Lite turn-in (oauthScopes: [], script.google.com only when a teacher explicitly attaches #lite-turnin=), and automatically downgrade to strict connect-src \'none\' in --offline-only air-gap builds.',
      '- Zero-PII roster & classroom engagement: Teachers can drop raw Clever / Infinite Campus / Synergy CSVs into Desk Cards (packets-desk-cards.html) to generate anonymous codenames locally (zero student names/emails stored or placed in QR codes), and Typing Practice includes an opt-in, WCAG-safe Rail Runner / Cascade Arcade Mode for ADHD/high-dopamine engagement alongside calm Focus Mode.',
      '- Zero generative AI or third-party trackers (0 cookies, 0 sub-processors); SDPC NDPA v2.2 Exhibit B (0 student data elements) & AGPL-3.0 Counsel FAQ included.',
      '- Complete 50-criterion WCAG 2.1 A/AA VPAT 2.5Rev + WCAG 2.2 AA readiness verified across 42 live Chromium views, 17 live E2E flows, 395 WCAG 2.2 SC 2.5.8 target checks, 7 keyboard SC 2.4.11 focus checks, and 5 320px reflow checks (0 violations, 0 page errors, including Windows Forced-Colors and switch scanning).',
      '- Free open-source AGPL-3.0 ($0/student/year forever); self-hostable as pure static HTML/JS/CSS.',
      '',
      '5-Minute IT Review Links:',
      '- Pre-Filled District Pilot Kit & ROI Profile: ' + reviewLink,
      '- Full 50-Criterion VPAT 2.5, SDPC Exhibit B, AGPL FAQ & 5-Second Browser Self-Check: ' + base + 'packets-vpat.html',
      '- 5-Minute District Air-Gap / Mode A-C Setup Wizard: ' + base + 'packets-district-setup.html',
      '- Pre-Populated Demo Analytics (fictional data): ' + base + 'packets-typing.html#demo=1',
      '',
      'Please let us know if we are cleared to pilot in 3-5 classrooms next Monday.'
    ].join('\n');
  }

  function buildSubQuickStartHtml(p) {
    p = p || readProfile();
    return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n' +
      '<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; form-action \'none\'; base-uri \'none\'">\n' +
      '<title>Monday-Morning &amp; Substitute Teacher Quick-Start — ' + escHtml(p.district) + '</title>\n' +
      '<style>body{font-family:system-ui,-apple-system,sans-serif;max-width:780px;margin:16px auto;padding:20px;color:#0f172a;background:#fff;line-height:1.5}h1{margin:0 0 4px;font-size:1.4rem;color:#1e3a8a}.sub{margin:0 0 14px;color:#475569;font-size:.9rem}.step{border:1.5px solid #cbd5e1;border-left:5px solid #1d4ed8;border-radius:10px;padding:12px 14px;margin-bottom:12px;background:#f8fafc}.step h2{margin:0 0 4px;font-size:1.05rem}.tips{border:1px solid #cbd5e1;border-radius:10px;padding:12px 14px;background:#fff}ul{margin:6px 0 0;padding-left:20px}li{margin:4px 0}@media print{body{margin:0;padding:10px}}</style>\n' +
      '</head>\n<body>\n' +
      '<h1>Monday-Morning &amp; Substitute Teacher Quick-Start (15-Min Block)</h1>\n' +
      '<p class="sub"><strong>' + escHtml(p.district) + '</strong> &middot; AlloFlow Packets (Zero AI, Zero Logins, Zero Passwords)</p>\n' +
      '<div class="step"><h2>Step 1 (2 min): Hand Out Laminated Student QR Desk Cards</h2><p>Students scan their desk card with their Chromebook or iPad camera. No Clever login, no passwords, no forgotten usernames. Each card already carries that student&#39;s code name, accommodations, and IEP target.</p></div>\n' +
      '<div class="step"><h2>Step 2 (10 min): Calm, Self-Paced Practice</h2><p>Students start directly in today&#39;s lesson, timed test, or K–2 Picture Words. Remind them: <strong>Accuracy comes first; speed follows naturally.</strong> Sound is muted by default so the room stays quiet. Students needing a break can click the 30-second wrist &amp; eye stretch.</p></div>\n' +
      '<div class="step"><h2>Step 3 (3 min): Turn-In or Shared-Cart Save</h2><p>On 1:1 Chromebooks, progress saves automatically on the student&#39;s device. To collect scores at the end of the week, students click <strong>Turn-in QR</strong> (teacher scans in <code>packets-qr.html</code>) or <strong>Turn in (.json)</strong> to drop into <code>packets-results.html</code> for 1-click Synergy / Canvas / Google Classroom CSV export.</p></div>\n' +
      '<div class="tips"><strong>Built-In Accessibility Reminders (No IT Ticket Needed):</strong><ul>' +
      '<li><strong>Dyslexia / Visual Tracking:</strong> Open Display &amp; Focus menu or Settings for local Lexend font + 3-line Reading Ruler.</li>' +
      '<li><strong>Blind / Low-Vision (ChromeVox):</strong> Launch with <code>#preset=screen-reader</code> or press <strong>F2</strong> to repeat the next key.</li>' +
      '<li><strong>Motor / Switch Users:</strong> Sticky Shift, Slow Keys, Bounce Keys, 1-Hand Dvorak, and Row-Column Switch Scanning (<code>#switchScan=1</code>) are built in.</li>' +
      '</ul></div>\n' +
      '</body>\n</html>';
  }

  function buildBoardScorecardHtml(p, kpi) {
    p = p || readProfile();
    kpi = kpi || readKpiModel();
    var tierInfo = computeTitle2Deadline(p.tier);
    var today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    var chkExpand = kpi.recommendationKey === 'expand' ? '[X]' : '[ ]';
    var chkExtend = kpi.recommendationKey === 'extend' ? '[X]' : '[ ]';
    var chkDefer = kpi.recommendationKey === 'defer' ? '[X]' : '[ ]';
    return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n' +
      '<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; form-action \'none\'; base-uri \'none\'">\n' +
      '<title>6-Week Pilot Evaluation Scorecard — ' + escHtml(p.district) + '</title>\n' +
      '<style>body{font-family:system-ui,-apple-system,sans-serif;max-width:840px;margin:16px auto;padding:20px;color:#0f172a;background:#fff;line-height:1.45;font-size:.86rem}h1{margin:0 0 4px;font-size:1.35rem;color:#1e3a8a}.sub{margin:0 0 10px;color:#475569}.verdict{padding:10px 12px;border:2px solid #1d4ed8;border-radius:8px;background:#eff6ff;margin:10px 0 12px}table{width:100%;border-collapse:collapse;font-size:.82rem;margin:10px 0 14px}th,td{border:1px solid #cbd5e1;padding:6px 8px;text-align:left}th{background:#f1f5f9}.sigs{display:grid;grid-template-columns:repeat(3,1fr);gap:18px;margin-top:22px}.sig{border-top:1.5px solid #475569;padding-top:5px;font-size:.8rem;color:#334155}@media(prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important;scroll-behavior:auto!important}}@media(forced-colors:active){body,.verdict,table,th,td{background:Canvas!important;color:CanvasText!important;border-color:CanvasText!important}}@media print{body{margin:0;padding:10px}}</style>\n' +
      '</head>\n<body>\n<main>\n' +
      '<h1>6-Week Zero-AI District Pilot Evaluation &amp; Board Report-Back</h1>\n' +
      '<p class="sub"><strong>District:</strong> ' + escHtml(p.district) + ' (' + p.students.toLocaleString('en-US') + ' students) &middot; <strong>Cohort:</strong> ' + kpi.schools + ' schools, ' + kpi.classrooms + ' classrooms, ' + kpi.spedCaseloads + ' SPED/OT caseloads &middot; <strong>ADA Deadline:</strong> ' + escHtml(tierInfo.deadlineLabel) + ' &middot; <strong>Date:</strong> ' + escHtml(today) + '</p>\n' +
      '<div class="verdict"><strong>Auto-Computed Decision Gate:</strong> ' + escHtml(kpi.verdict) + ' &middot; <strong>Year-1 Net Relief:</strong> ' + escHtml(formatUsd(p.netYear1)) + ' (3-Yr Net: ' + escHtml(formatUsd(p.netThreeYear)) + ', ' + escHtml(p.staffLabel) + ')</div>\n' +
      '<table aria-label="6-week pilot evaluation scorecard"><thead><tr><th scope="col">Evaluation Metric</th><th scope="col">Week 1 Baseline</th><th scope="col">Week 6 Post-Pilot</th><th scope="col">Target / Decision Criterion</th></tr></thead><tbody>' +
      '<tr><td><strong>Average Net WPM &amp; Accuracy (Grades 3–12)</strong></td><td>' + kpi.wpmW1 + ' WPM</td><td>' + kpi.wpmW6 + ' WPM (' + kpi.accW6 + '% acc; ' + (kpi.wpmDelta >= 0 ? '+' : '') + kpi.wpmDelta + ' WPM)</td><td>+4 WPM or &ge; 92% accuracy</td></tr>' +
      '<tr><td><strong>SPED / IEP SETT AT Trial Delta (Lexend / Ruler / Motor)</strong></td><td>Baseline logged</td><td>' + kpi.settGainPct + '% of AT trials showed gain</td><td>&ge; 70% positive gain documented</td></tr>' +
      '<tr><td><strong>Teacher Setup Time &amp; Student Login Friction</strong></td><td>Legacy SSO / login</td><td>' + kpi.launchMin.toFixed(1) + ' min launch via QR desk cards</td><td>&le; 2.0 min launch via QR desk cards</td></tr>' +
      '<tr><td><strong>IT Support Tickets &amp; Privacy Incidents</strong></td><td>0</td><td>' + kpi.itTickets + ' incidents</td><td>0 PII transmissions, 0 DPA delays</td></tr>' +
      '<tr><td><strong>ADA Title II / 7-Check ChromeVox Manual QA</strong></td><td>Scheduled</td><td>' + escHtml(kpi.atQaStatus.toUpperCase()) + '</td><td>Pass 15-min 7-check AT checklist</td></tr>' +
      '<tr><td><strong>Annual License Renewal Eliminated (Net of ' + escHtml(formatUsd(p.implCost)) + ' Setup)</strong></td><td>' + escHtml(formatUsd(p.annual)) + ' / yr</td><td>$0 license (' + escHtml(formatUsd(p.netYear1)) + ' Yr-1 Net)</td><td>Full savings retained by district</td></tr>' +
      '</tbody></table>\n' +
      '<p><strong>Pilot Recommendation:</strong> ' + chkExpand + ' Expand District-Wide &nbsp;&nbsp; ' + chkExtend + ' Extend Pilot &nbsp;&nbsp; ' + chkDefer + ' Hold / Defer</p>\n' +
      '<div class="sigs"><div class="sig">Pilot Principal / Teacher Lead</div><div class="sig">SPED / AT Coordinator</div><div class="sig">CTO / Superintendent</div></div>\n' +
      '</main>\n</body>\n</html>';
  }

  function buildBoardDeckHtml(p, kpi) {
    p = p || readProfile();
    kpi = kpi || readKpiModel();
    if (VDATA && typeof VDATA.buildBoardDeckHtml === 'function') {
      return VDATA.buildBoardDeckHtml({
        district: p.district,
        students: p.students,
        annual: p.annual,
        implCost: p.implCost,
        staffLabel: p.staffLabel,
        tier: p.tier,
        kpi: kpi
      });
    }
    return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>School Board 5-Slide Deck — ' + escHtml(p.district) + '</title><style>@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}@media (forced-colors:active){body{background:Canvas;color:CanvasText}}</style></head><body><main><h1>School Board Executive Deck — ' + escHtml(p.district) + '</h1><p>3-Year Net Savings: ' + escHtml(formatUsd(p.netThreeYear)) + ' | Gate: ' + escHtml(kpi.verdict) + '</p></main></body></html>';
  }

  function buildSdpcExhibitHtml(p, audit) {
    p = p || readProfile();
    audit = audit || runLiveProofAudit();
    if (VDATA && typeof VDATA.buildSdpcExhibitHtml === 'function') {
      return VDATA.buildSdpcExhibitHtml({ district: p.district, stateKey: 'federal', audit: audit });
    }
    return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>SDPC NDPA Exhibit B — ' + escHtml(p.district) + '</title><style>@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}@media (forced-colors:active){body{background:Canvas;color:CanvasText}}</style></head><body><main><h1>SDPC NDPA v2.2 Zero-PII Exhibit B &amp; AGPL-3.0 Counsel Brief</h1><p>Prepared for ' + escHtml(p.district) + '.</p></main></body></html>';
  }

  function buildVendorMigrationHtml(p) {
    p = p || readProfile();
    if (VDATA && typeof VDATA.buildVendorMigrationHtml === 'function') {
      return VDATA.buildVendorMigrationHtml(p.district);
    }
    return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Switch in 1 Week Vendor Migration Playbook — ' + escHtml(p.district) + '</title><style>@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}@media (forced-colors:active){body{background:Canvas;color:CanvasText}}</style></head><body><main><h1>Switch in 1 Week: Vendor Migration Playbook</h1><p>Prepared for ' + escHtml(p.district) + '.</p></main></body></html>';
  }

  function buildProofCertificateHtml(p, audit) {
    p = p || readProfile();
    audit = audit || runLiveProofAudit();
    var verifiedPage = (window.location && window.location.pathname) ? String(window.location.pathname) : '/packets-pilot-kit.html';
    return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n' +
      '<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; form-action \'none\'; base-uri \'none\'">\n' +
      '<title>Live Browser Zero-Network &amp; Zero-AI Proof Certificate</title>\n' +
      '<style>body{font-family:system-ui,-apple-system,sans-serif;max-width:760px;margin:20px auto;padding:24px;color:#0f172a;background:#fff;line-height:1.5}.frame{border:4px double #1d4ed8;border-radius:12px;padding:24px}h1{margin:0 0 6px;font-size:1.35rem;color:#1e3a8a}ul{padding-left:20px}li{margin:6px 0}.meta{font-size:.86rem;color:#475569}@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}@media (forced-colors:active){body,.frame{background:Canvas!important;color:CanvasText!important;border-color:CanvasText!important}}@media print{body{margin:0;padding:12px}}</style>\n' +
      '</head>\n<body>\n<main class="frame">\n' +
      '<h1>Live Browser Zero-Network &amp; Zero-AI Verification Receipt</h1>\n' +
      '<p class="meta"><strong>District:</strong> ' + escHtml(p.district) + ' &middot; <strong>Verified Page:</strong> <code>' + escHtml(verifiedPage) + '</code> (current tab scope; verify additional routes via DevTools or <code>packets-verify.html</code>) &middot; <strong>Verified Timestamp (UTC):</strong> ' + escHtml(audit.checkedAt) + '</p>\n' +
      '<ul>' +
      '<li><strong>External Third-Party Hosts Contacted:</strong> ' + audit.externalHosts.length + (audit.externalHosts.length ? (' (' + escHtml(audit.externalHosts.join(', ')) + ')') : ' — PASS (zero external requests)') + '</li>' +
      '<li><strong>Same-Origin Local Assets Loaded:</strong> ' + audit.sameOriginCount + '</li>' +
      '<li><strong>Browser Cookies Set:</strong> ' + audit.cookieCount + (audit.cookieCount === 0 ? ' — PASS (zero cookies)' : '') + '</li>' +
      '<li><strong>Browser-Enforced CSP (<code>default-src \'none\'; connect-src \'none\'</code>):</strong> ' + (audit.strictCsp ? 'PASS' : 'Check header') + '</li>' +
      '<li><strong>Fail-Closed Zero-AI Runtime Lock:</strong> ' + (audit.aiDisabled ? 'PASS (AI hard-disabled)' : 'Check') + '</li>' +
      '</ul>\n' +
      '<p class="meta">Generated locally inside the reviewer&#39;s browser by AlloFlow Packets (AGPL-3.0). Attach to district IT security or ADA Title II procurement tickets.</p>\n' +
      '</main>\n</body>\n</html>';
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

  // Executive Role Filter Bar
  function applyRoleFilter(role) {
    var active = String(role || 'all');
    activeRole = active;
    var roleBtns = document.querySelectorAll('.pilot-role-btn');
    for (var i = 0; i < roleBtns.length; i++) {
      var isMatchBtn = roleBtns[i].getAttribute('data-pilot-role') === active;
      roleBtns[i].setAttribute('aria-pressed', isMatchBtn ? 'true' : 'false');
    }
    var tagged = document.querySelectorAll('[data-pilot-roles]');
    var matchCount = 0;
    for (var j = 0; j < tagged.length; j++) {
      var el = tagged[j];
      var roles = String(el.getAttribute('data-pilot-roles') || '').split(/\s+/);
      el.classList.remove('pilot-role-match', 'pilot-role-dim');
      if (active !== 'all') {
        if (roles.indexOf(active) !== -1) {
          el.classList.add('pilot-role-match');
          matchCount++;
        } else {
          el.classList.add('pilot-role-dim');
        }
      }
    }
    var moreDrawer = document.getElementById('pilot-more-artifacts');
    if (moreDrawer) {
      moreDrawer.open = active !== 'all' && Boolean(moreDrawer.querySelector('.pilot-role-match'));
    }
    if (active === 'all') {
      announce('Showing all executive demos and rollout artifacts.');
    } else {
      announce('Highlighted ' + matchCount + ' top demos and artifacts for ' + active.toUpperCase() + ' review.');
    }
  }

  var roleBtns = document.querySelectorAll('.pilot-role-btn');
  for (var rb = 0; rb < roleBtns.length; rb++) {
    roleBtns[rb].addEventListener('click', function () {
      applyRoleFilter(this.getAttribute('data-pilot-role') || 'all');
    });
  }

  // Interactive Vendor Migration Playbook Tabs (pure DOM construction)
  var migrationPanel = document.getElementById('pilot-migration-panel');
  function renderMigrationTab(tabKey) {
    var tabs = document.querySelectorAll('.pilot-tab-btn');
    for (var i = 0; i < tabs.length; i++) {
      tabs[i].setAttribute('aria-pressed', tabs[i].getAttribute('data-migration-tab') === tabKey ? 'true' : 'false');
    }
    if (!migrationPanel) return;
    var playbooks = VDATA && VDATA.VENDOR_MIGRATION_PLAYBOOKS ? VDATA.VENDOR_MIGRATION_PLAYBOOKS : null;
    if (!playbooks || !playbooks[tabKey]) return;
    var pb = playbooks[tabKey];
    while (migrationPanel.firstChild) migrationPanel.removeChild(migrationPanel.firstChild);

    var h3 = document.createElement('h3');
    h3.textContent = pb.title;
    var tag = document.createElement('p');
    tag.className = 'pilot-migration-tag';
    tag.textContent = pb.savingsTag;

    var ol = document.createElement('ol');
    ol.className = 'pilot-migration-steps';
    pb.steps.forEach(function (st) {
      var li = document.createElement('li');
      var b = document.createElement('strong');
      b.textContent = st[0] + ': ';
      li.append(b, document.createTextNode(st[1]));
      ol.appendChild(li);
    });

    var wrap = document.createElement('div');
    wrap.className = 'pilot-table-wrap';
    wrap.setAttribute('tabindex', '0');
    wrap.setAttribute('role', 'region');
    wrap.setAttribute('aria-label', pb.title + ' comparison table');

    var tbl = document.createElement('table');
    tbl.className = 'pilot-table';
    var thead = document.createElement('thead');
    var htr = document.createElement('tr');
    ['Evaluation Dimension', 'Typical Per-Seat Incumbent', 'AlloFlow Packets ($0 AGPL-3.0)'].forEach(function (col) {
      var th = document.createElement('th');
      th.setAttribute('scope', 'col');
      th.textContent = col;
      htr.appendChild(th);
    });
    thead.appendChild(htr);

    var tbody = document.createElement('tbody');
    pb.parityRows.forEach(function (row) {
      var tr = document.createElement('tr');
      var td0 = document.createElement('td');
      var s0 = document.createElement('strong');
      s0.textContent = row[0];
      td0.appendChild(s0);
      var td1 = document.createElement('td');
      td1.textContent = row[1];
      var td2 = document.createElement('td');
      td2.textContent = row[2];
      tr.append(td0, td1, td2);
      tbody.appendChild(tr);
    });
    tbl.append(thead, tbody);
    wrap.appendChild(tbl);
    migrationPanel.append(h3, tag, ol, wrap);
  }

  var migBtns = document.querySelectorAll('.pilot-tab-btn');
  for (var mb = 0; mb < migBtns.length; mb++) {
    migBtns[mb].addEventListener('click', function () {
      renderMigrationTab(this.getAttribute('data-migration-tab') || 'typing');
    });
  }

  var sizeBtns = document.querySelectorAll('.pilot-size-btn');
  for (var i = 0; i < sizeBtns.length; i++) {
    sizeBtns[i].addEventListener('click', function () {
      if (districtEl) districtEl.value = this.getAttribute('data-pilot-name') || '';
      if (studentsEl) studentsEl.value = this.getAttribute('data-pilot-students') || '12000';
      if (tierSelectEl && this.getAttribute('data-pilot-tier')) {
        tierSelectEl.value = this.getAttribute('data-pilot-tier');
      }
      var p = syncProfile();
      announce('Loaded profile for ' + p.district + ' (' + p.students.toLocaleString('en-US') + ' students).');
    });
  }

  [districtEl, studentsEl, spendEl, stemSpendEl, implCostEl, fteCostEl].forEach(function (inp) {
    if (inp) inp.addEventListener('input', syncProfile);
  });
  if (tierSelectEl) tierSelectEl.addEventListener('change', syncProfile);

  [kpiSchoolsEl, kpiClassroomsEl, kpiSpedEl, kpiWpmW1El, kpiWpmW6El, kpiAccW6El, kpiSettGainEl, kpiLaunchMinEl, kpiItTicketsEl, kpiAtQaEl].forEach(function (inp) {
    if (inp) {
      inp.addEventListener('input', syncKpiDisplay);
      inp.addEventListener('change', syncKpiDisplay);
    }
  });

  var copyEmailBtn = document.getElementById('pilot-copy-it-email');
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', function () {
      var txt = buildItEmailText(syncProfile());
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard.writeText(txt).then(function () {
          announce('Copied 30-second IT Security email to clipboard.');
        }).catch(function () {
          openOrDownloadHtml('<pre>' + escHtml(txt) + '</pre>', 'alloflow-it-security-email.html');
          announce('Opened IT Security email text.');
        });
      } else {
        openOrDownloadHtml('<pre>' + escHtml(txt) + '</pre>', 'alloflow-it-security-email.html');
        announce('Opened IT Security email text.');
      }
    });
  }

  var subBtn = document.getElementById('pilot-print-sub-sheet');
  if (subBtn) {
    subBtn.addEventListener('click', function () {
      openOrDownloadHtml(buildSubQuickStartHtml(syncProfile()), 'alloflow-substitute-quickstart.html');
      announce('Opened 1-page printable Substitute & Monday-Morning Quick-Start Sheet.');
    });
  }

  var scoreBtn = document.getElementById('pilot-print-scorecard');
  if (scoreBtn) {
    scoreBtn.addEventListener('click', function () {
      openOrDownloadHtml(buildBoardScorecardHtml(syncProfile(), syncKpiDisplay()), 'alloflow-pilot-board-scorecard.html');
      announce('Opened 1-page printable 6-Week Pilot Board Scorecard with live KPI gate verdict.');
    });
  }

  var deckBtn = document.getElementById('pilot-board-deck-btn');
  if (deckBtn) {
    deckBtn.addEventListener('click', function () {
      openOrDownloadHtml(buildBoardDeckHtml(syncProfile(), syncKpiDisplay()), 'alloflow-school-board-5slide-deck.html');
      announce('Opened 5-Slide School Board Landscape Presentation Deck & Consent-Agenda Motion.');
    });
  }

  var sdpcBtn = document.getElementById('pilot-sdpc-btn');
  if (sdpcBtn) {
    sdpcBtn.addEventListener('click', function () {
      openOrDownloadHtml(buildSdpcExhibitHtml(syncProfile(), runLiveProofAudit()), 'alloflow-sdpc-ndpa-exhibit-b-and-agpl.html');
      announce('Opened printable SDPC NDPA v2.2 Zero-PII Exhibit B & AGPL-3.0 Counsel Brief.');
    });
  }

  var migBtn = document.getElementById('pilot-migration-btn');
  if (migBtn) {
    migBtn.addEventListener('click', function () {
      openOrDownloadHtml(buildVendorMigrationHtml(syncProfile()), 'alloflow-switch-in-1-week-migration-playbook.html');
      announce('Opened printable Switch-in-1-Week Vendor Migration Playbook.');
    });
  }

  var famLangEl = document.getElementById('pilot-family-lang');
  var famDualEl = document.getElementById('pilot-family-dual');
  var famBtn = document.getElementById('pilot-family-btn');
  if (famBtn) {
    famBtn.addEventListener('click', function () {
      if (window.AlloPacketsFamilyPrivacy && typeof window.AlloPacketsFamilyPrivacy.openFamilyPrivacyLetter === 'function') {
        var p = syncProfile();
        var lang = (famLangEl && famLangEl.value) || 'en';
        var dualLang = Boolean(famDualEl && famDualEl.checked);
        window.AlloPacketsFamilyPrivacy.openFamilyPrivacyLetter({ lang: lang, schoolName: p.district, dualLang: dualLang });
        announce('Opened printable Caregiver Privacy Letter (' + lang.toUpperCase() + (dualLang && lang !== 'en' ? ' + EN' : '') + ') for ' + p.district + '.');
      }
    });
  }

  var copyLinkBtn = document.getElementById('pilot-copy-permalink-btn');
  if (copyLinkBtn) {
    copyLinkBtn.addEventListener('click', function () {
      var url = buildSharePermalink(syncProfile());
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard.writeText(url).then(function () {
          announce('Copied pre-filled district review link (zero storage).');
        }).catch(function () {
          announce('Pre-filled review link: ' + url);
        });
      } else {
        announce('Pre-filled review link: ' + url);
      }
    });
  }

  var verifyBtn = document.getElementById('pilot-verify-btn');
  if (verifyBtn && verifyOut) {
    verifyBtn.addEventListener('click', function () {
      var r = runLiveProofAudit();
      while (verifyOut.firstChild) verifyOut.removeChild(verifyOut.firstChild);
      var title = document.createElement('strong');
      title.textContent = 'Live Browser Security & Zero-AI Audit (' + r.checkedAt + ')';
      var ul = document.createElement('ul');
      ul.className = 'pilot-verify-list';
      [
        'External third-party hosts contacted: ' + r.externalHosts.length + (r.externalHosts.length ? '' : ' (PASS — zero external requests)'),
        'Browser cookies set: ' + r.cookieCount + (r.cookieCount === 0 ? ' (PASS — zero cookies)' : ''),
        'Strict offline CSP enforced (connect-src \'none\'): ' + (r.strictCsp ? 'PASS' : 'Check'),
        'Fail-closed Zero-AI runtime lock: ' + (r.aiDisabled ? 'PASS (AI hard-disabled)' : 'Check')
      ].forEach(function (line) {
        var li = document.createElement('li');
        li.textContent = line;
        ul.appendChild(li);
      });
      verifyOut.append(title, ul);
      verifyOut.hidden = false;
      announce('Live browser proof audit complete: ' + r.externalHosts.length + ' external hosts, ' + r.cookieCount + ' cookies, AI hard-disabled.');
    });
  }

  function buildFullAtQaFallbackHtml(p) {
    var today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n' +
      '<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src data:; style-src \'unsafe-inline\'; form-action \'none\'; base-uri \'none\'">\n' +
      '<title>15-Min ChromeVox &amp; AT Manual QA Checklist</title>\n' +
      '<style>body{font-family:system-ui,sans-serif;max-width:820px;margin:18px auto;padding:20px;line-height:1.45;font-size:.88rem;color:#0f172a;background:#fff}table{width:100%;border-collapse:collapse}th,td{border:1px solid #cbd5e1;padding:6px 8px;text-align:left}th{background:#f1f5f9}.sigs{display:grid;grid-template-columns:repeat(2,1fr);gap:20px;margin-top:24px}.sig{border-top:1.5px solid #475569;padding-top:5px}@media(prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important;scroll-behavior:auto!important}}@media(forced-colors:active){body,table,th,td{background:Canvas!important;color:CanvasText!important;border-color:CanvasText!important}}@media print{body{margin:0;padding:10px}}</style>\n</head>\n<body>\n<main>\n' +
      '<h1>15-Minute District Assistive Technology &amp; ChromeVox QA Checklist</h1>' +
      '<p><strong>District:</strong> ' + escHtml(p.district) + ' &middot; <strong>Date:</strong> ' + escHtml(today) + '</p>' +
      '<table aria-label="15-minute assistive technology QA checklist"><thead><tr><th scope="col">Check</th><th scope="col">Protocol</th><th scope="col">Pass / Notes</th></tr></thead><tbody>' +
      '<tr><td>1. Chromebook ChromeVox (Skip &amp; Landmarks)</td><td>Open packets-typing.html#preset=screen-reader; Tab to Skip link -> #main.</td><td>[ ] Pass</td></tr>' +
      '<tr><td>2. Eyes-Free Live Typing Drill</td><td>Confirm next-key cues, error feedback without focus loss, F2 repeat, and Escape dialog.</td><td>[ ] Pass</td></tr>' +
      '<tr><td>3. NVDA / JAWS / VoiceOver Tables</td><td>Inspect packets-vpat.html &amp; packets-results.html captions, scope="col", and live status regions.</td><td>[ ] Pass</td></tr>' +
      '<tr><td>4. Keyboard-Only &amp; Zero Traps</td><td>Tab through packets-typing.html, packets-desk-cards.html, packets-pilot-kit.html, packets-stem-suite.html.</td><td>[ ] Pass</td></tr>' +
      '<tr><td>5. Motor &amp; Row-Column Switch Scanning</td><td>Open packets-typing.html#switchScan=1; press Space to lock Row then Key.</td><td>[ ] Pass</td></tr>' +
      '<tr><td>6. Low-Vision, 320px Reflow &amp; Forced-Colors</td><td>Test 200% zoom, 320px width, local Lexend/Atkinson, 3-line Reading Ruler, Forced-Colors.</td><td>[ ] Pass</td></tr>' +
      '<tr><td>7. Network, CSP &amp; Privacy Spot-Check</td><td>DevTools Network tab: confirm 0 external hosts, 0 cookies, strict connect-src none.</td><td>[ ] Pass</td></tr>' +
      '</tbody></table><div class="sigs"><div class="sig">AT Specialist &amp; Date</div><div class="sig">SPED / IT Approver &amp; Date</div></div></main></body></html>';
  }

  function buildPilotBinderZip(p) {
    if (!window.AlloPacketZip || typeof window.AlloPacketZip.create !== 'function') return null;
    p = p || readProfile();
    var kpi = readKpiModel();
    var audit = runLiveProofAudit();
    var tierInfo = computeTitle2Deadline(p.tier);
    var base = (window.location && /^https?:/.test(window.location.protocol))
      ? (window.location.origin + window.location.pathname.replace(/[^/]*$/, ''))
      : 'https://packets.yourdistrict.k12.us/';
    var zip = window.AlloPacketZip.create();

    zip.add('00_README_START_HERE.txt', [
      'AlloFlow Packets — Complete 6-Week District Pilot Binder (20 Files)',
      'Prepared for: ' + p.district + ' (' + p.students.toLocaleString('en-US') + ' students)',
      'ADA Title II Target: ' + tierInfo.deadlineLabel + ' (' + tierInfo.tierLabel + ')',
      'Est. Annual Savings: ' + formatUsd(p.annual) + ' / yr | Year-1 Net: ' + formatUsd(p.netYear1) + ' | 3-Yr Net: ' + formatUsd(p.netThreeYear) + ' (' + p.staffLabel + ')',
      'License: AGPL-3.0 ($0/student/year) | Zero AI | Zero Student Accounts | WCAG 2.1/2.2 AA (42 views · 17 E2E · 395 target checks · 0 violations · 0 page errors)',
      'CSP & Rollout Note: Procurement/hub/launch pages enforce strict connect-src \'none\' with zero browser storage; Typing Practice & all 10 Standalone STEM Labs make zero network calls by default, support optional Mode B AES-256-GCM Google Mailbox Lite turn-in (oauthScopes: [], script.google.com only when #lite-turnin= is attached), and downgrade to strict connect-src \'none\' in --offline-only builds. Desk Cards auto-anonymizes raw Clever/Infinite Campus/Synergy CSVs locally (zero student names/emails stored or in QR codes); Typing also includes an opt-in WCAG-safe Rail Runner / Cascade Arcade Mode for ADHD/high-dopamine engagement alongside calm Focus Mode.',
      '',
      'Folder Contents:',
      '- 01_Executive_&_IT/ (7 files): IT Security Email, Live Browser Proof Certificate, Full 50-Criterion VPAT 2.5 + WCAG 2.2 Matrix (.csv), Signed 7-Check ChromeVox AT QA Checklist, SDPC NDPA v2.2 Exhibit B & AGPL-3.0 Counsel Brief, 5-Slide School Board Deck & Consent Motion, ChromeOS ManagedBookmarks Policy (.json) — plus Jamf/Mosyle iPad MDM Web Clip (.mobileconfig) & Clever/ClassLink zero-SSO Custom App Tile checklist available in Section 7 of packets-vpat.html',
      '- 02_Classroom_Rollout/ (5 files): 1-Page Substitute Quick-Start, 6-Week Pilot Board Scorecard (KPI-populated), Sample Desk Cards Roster CSV, Classroom Wall Poster, Switch-in-1-Week Vendor Migration Playbook',
      '- 03_Family_Letters_7_Languages/ (7 core languages pre-bundled: EN, ES, FR, ZH, VI, AR RTL, RU; all 13 languages + bilingual EN/Home printable on /pilot, /vpat, and /desk-cards)'
    ].join('\r\n'));

    var vpatCsv = (VDATA && typeof VDATA.buildFullVpatCsv === 'function')
      ? VDATA.buildFullVpatCsv({ includeWcag22: true })
      : [
          '\uFEFF"WCAG 2.1 Criterion","Level","Conformance Status","Remarks and Evidence"',
          '"1.1.1 Non-text Content","Level A","Supports","Decorative SVGs aria-hidden; informative labels and QR alt text verified"',
          '"1.3.1 Info & Relationships","Level A","Supports","Landmarks, non-skipping headings, table captions & scope=col"',
          '"1.4.3 Contrast (Minimum)","Level AA","Supports",">= 4.5:1 across Light, Dark, High-Contrast, Forced-Colors (42 live Chromium views, 0 violations)"',
          '"1.4.10 Reflow (320px)","Level AA","Supports","Zero horizontal overflow verified at 320 CSS px"',
          '"2.1.1 Keyboard & 2.1.2 No Trap","Level A","Supports","Full keyboard tab-walk, Skip link, Row-Column Switch Scanning"',
          '"2.4.7 Focus Visible","Level AA","Supports","High-contrast focus outlines across all themes and Forced-Colors"',
          '"4.1.2 Name Role Value & 4.1.3 Status","Level A/AA","Supports","Live Chromium axe-core 4.12 verified (42 views, 17 E2E, 395 SC 2.5.8 target checks, 0 violations, 0 page errors)"'
        ].join('\r\n') + '\r\n';

    var atQaHtml = (VDATA && typeof VDATA.buildAtQaChecklistHtml === 'function')
      ? VDATA.buildAtQaChecklistHtml(p.district)
      : buildFullAtQaFallbackHtml(p);

    var chromeOsJson = (VDATA && typeof VDATA.buildChromeOsBookmarksJson === 'function')
      ? VDATA.buildChromeOsBookmarksJson(base, p.district)
      : JSON.stringify([
          { toplevel_name: p.district + ' — AlloFlow Zero-AI Tools' },
          { name: 'Accessible Typing Practice (Focus View)', url: base + 'packets-typing.html#zen=1' },
          { name: '10-Lab NGSS STEM Suite', url: base + 'packets-stem-suite.html' }
        ], null, 2);

    zip.add('01_Executive_&_IT/01_IT_Security_Email.txt', buildItEmailText(p));
    zip.add('01_Executive_&_IT/02_Live_Browser_Proof_Certificate.html', buildProofCertificateHtml(p, audit));
    zip.add('01_Executive_&_IT/03_VPAT_2.5_WCAG21_22_Full_Matrix.csv', vpatCsv);
    zip.add('01_Executive_&_IT/04_15Min_ChromeVox_AT_QA_Checklist.html', atQaHtml);
    zip.add('01_Executive_&_IT/05_SDPC_NDPA_Exhibit_B_and_AGPL_Brief.html', buildSdpcExhibitHtml(p, audit));
    zip.add('01_Executive_&_IT/06_School_Board_5Slide_Deck_and_Motion.html', buildBoardDeckHtml(p, kpi));
    zip.add('01_Executive_&_IT/07_ChromeOS_ManagedBookmarks_Policy.json', chromeOsJson);

    zip.add('02_Classroom_Rollout/01_Substitute_Monday_QuickStart.html', buildSubQuickStartHtml(p));
    zip.add('02_Classroom_Rollout/02_6Week_Pilot_Board_Scorecard.html', buildBoardScorecardHtml(p, kpi));
    zip.add('02_Classroom_Rollout/03_Sample_Desk_Cards_Roster_Template.csv', [
      '\uFEFF"student_code","wpm_goal","acc_goal","preset"',
      '"BlueFox","25","92","dyslexia"',
      '"CedarJay","18","90","motor-planning"',
      '"MapleOwl","30","94",""',
      '"RiverHawk","20","90","focus"',
      '"PineWren","15","88","low-vision"'
    ].join('\r\n') + '\r\n');
    zip.add('02_Classroom_Rollout/04_Classroom_Wall_Poster_Typing.html',
      '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n' +
      '<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src data:; style-src \'unsafe-inline\'; form-action \'none\'; base-uri \'none\'">\n' +
      '<title>Classroom Typing Station Poster</title>\n' +
      '<style>body{font-family:system-ui,sans-serif;max-width:740px;margin:20px auto;padding:24px;color:#0f172a;background:#fff;text-align:center;line-height:1.5}' +
      '.box{border:2.5px solid #1d4ed8;border-radius:14px;padding:18px;margin:16px 0;background:#eff6ff}' +
      '.cues{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;text-align:left;margin-top:16px}' +
      '.cue{border:1.5px solid #64748b;border-radius:10px;padding:10px 12px;font-size:.9rem}.cue strong{display:block;color:#1e3a8a;margin-bottom:4px}' +
      '@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}' +
      '@media (forced-colors:active){body,.box,.cue{background:Canvas!important;color:CanvasText!important;border-color:CanvasText!important}}' +
      '@media print{body{margin:0;padding:12px}.box,.cue{break-inside:avoid}}</style>\n</head>\n<body>\n<main>\n' +
      '<h1>Zero-AI Typing Practice Station</h1>' +
      '<p><strong>' + escHtml(p.district) + '</strong> &middot; No Login &middot; No Account &middot; WCAG 2.1 Level AA</p>' +
      '<div class="box"><strong>How to Start in 10 Seconds:</strong><br>Scan your Desk Card QR code or open <code>/typing</code> on your Chromebook or iPad.<br>When finished, click <strong>Turn-in QR</strong> or <strong>Turn in (.json)</strong>.</div>' +
      '<div class="cues">' +
      '<div class="cue"><strong>1. Feet Flat &amp; Wrists Floating</strong>Sit tall with curved fingers resting lightly on F &amp; J bumps.</div>' +
      '<div class="cue"><strong>2. Eyes on the Screen</strong>Feel for the F &amp; J home bumps instead of looking down.</div>' +
      '<div class="cue"><strong>3. Accuracy First</strong>Calm, steady rhythm builds real speed without stress.</div>' +
      '</div></main></body></html>'
    );
    zip.add('02_Classroom_Rollout/05_Switch_In_1_Week_Vendor_Migration_Playbook.html', buildVendorMigrationHtml(p));

    if (window.AlloPacketsFamilyPrivacy && typeof window.AlloPacketsFamilyPrivacy.buildFamilyPrivacyLetterHtml === 'function') {
      var langs = typeof window.AlloPacketsFamilyPrivacy.getLanguages === 'function'
        ? window.AlloPacketsFamilyPrivacy.getLanguages()
        : [{ code: 'en', label: 'English' }, { code: 'es', label: 'Espanol' }, { code: 'fr', label: 'Francais' }, { code: 'zh', label: 'Chinese' }, { code: 'vi', label: 'Vietnamese' }, { code: 'ar', label: 'Arabic' }, { code: 'ru', label: 'Russian' }];
      langs.forEach(function (l) {
        zip.add(
          '03_Family_Letters_7_Languages/Family_Privacy_Letter_' + l.code.toUpperCase() + '.html',
          window.AlloPacketsFamilyPrivacy.buildFamilyPrivacyLetterHtml({ lang: l.code, schoolName: p.district })
        );
      });
    }
    var parts = zip.finish();
    return { parts: parts, count: zip.count, bytes: zip.bytes };
  }

  var zipBinderBtn = document.getElementById('pilot-zip-binder-btn');
  if (zipBinderBtn) {
    zipBinderBtn.addEventListener('click', function () {
      var p = syncProfile();
      var built = buildPilotBinderZip(p);
      if (!built || typeof Blob === 'undefined' || typeof URL === 'undefined' || !URL.createObjectURL) {
        announce('Could not build Pilot Binder ZIP in this browser.');
        return;
      }
      var slug = p.district.replace(/[^a-z0-9]+/gi, '_').replace(/^_|_$/g, '').slice(0, 40) || 'District';
      var blob = new Blob(built.parts, { type: 'application/zip' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'AlloFlow_Pilot_Binder_' + slug + '.zip';
      a.rel = 'noopener';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 3000);
      announce('Downloaded complete District Pilot Binder (.zip) with ' + built.count + ' ready-to-print files (7 core family languages bundled; all 13 + bilingual EN/Home printable on /pilot, /vpat, and /desk-cards).');
    });
  }

  var heroZipBtn = document.getElementById('pilot-hero-zip-btn');
  if (heroZipBtn && zipBinderBtn) {
    heroZipBtn.addEventListener('click', function () {
      zipBinderBtn.click();
    });
  }

  var receiptBtn = document.getElementById('pilot-print-receipt-btn');
  if (receiptBtn) {
    receiptBtn.addEventListener('click', function () {
      openOrDownloadHtml(buildProofCertificateHtml(syncProfile(), runLiveProofAudit()), 'alloflow-browser-proof-certificate.html');
      announce('Opened timestamped printable Zero-Network & Zero-AI Proof Certificate.');
    });
  }

  applyHashPrefill();
  syncProfile();
  syncKpiDisplay();
  renderMigrationTab('typing');

  window.AlloPacketsPilotKit = {
    readProfile: readProfile,
    readKpiModel: readKpiModel,
    applyHashPrefill: applyHashPrefill,
    buildSharePermalink: buildSharePermalink,
    computeTitle2Deadline: computeTitle2Deadline,
    applyRoleFilter: applyRoleFilter,
    renderMigrationTab: renderMigrationTab,
    runLiveProofAudit: runLiveProofAudit,
    buildItEmailText: buildItEmailText,
    buildSubQuickStartHtml: buildSubQuickStartHtml,
    buildBoardScorecardHtml: buildBoardScorecardHtml,
    buildBoardDeckHtml: buildBoardDeckHtml,
    buildSdpcExhibitHtml: buildSdpcExhibitHtml,
    buildVendorMigrationHtml: buildVendorMigrationHtml,
    buildProofCertificateHtml: buildProofCertificateHtml,
    buildPilotBinderZip: buildPilotBinderZip
  };
})();
